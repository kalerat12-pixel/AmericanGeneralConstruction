"use client";

import { useEffect, useRef, useState } from "react";
import type { LidPaint } from "@/lib/logo";

export interface LidViewerProps {
  paint: LidPaint;
  /** Engraved logo canvas (see engraveLogo, 33 × 12 mm). */
  logo: HTMLCanvasElement | null;
  showCan?: boolean;
  autoRotate?: boolean;
  className?: string;
  label?: string;
}

type SceneApi = {
  setPaint(p: LidPaint): void;
  setLogo(c: HTMLCanvasElement | null): void;
  setShowCan(v: boolean): void;
};

/**
 * Interactive 3D lid (drag to rotate, scroll/pinch to zoom). three.js and the
 * STL are only downloaded when this component mounts.
 */
export function LidViewer({ paint, logo, showCan = false, autoRotate = true, className = "", label }: LidViewerProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  // Latest props, read once the async scene setup finishes.
  const latest = useRef({ paint, logo, showCan });
  useEffect(() => {
    latest.current = { paint, logo, showCan };
  });

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      try {
        const [{ OrbitControls }, lib] = await Promise.all([
          import("three/addons/controls/OrbitControls.js"),
          import("@/lib/three/lid-scene"),
        ]);
        const canvas = canvasRef.current;
        const wrap = wrapRef.current;
        if (!canvas || !wrap || disposed) return;

        const model = await lib.loadLidModel("/models/can-lid.stl");
        if (disposed) return;
        const stage = lib.createStage(canvas, { background: null });
        stage.ground.position.y = 0;
        const lid = lib.createLid(model, latest.current.paint, latest.current.logo);
        const can = lib.createCan("#22262d");
        can.visible = false;
        stage.scene.add(can);

        const controls = new OrbitControls(stage.camera, canvas);
        controls.enableDamping = true;
        controls.enablePan = false;
        controls.minPolarAngle = 0.05;
        controls.maxPolarAngle = Math.PI / 2 - 0.05;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        controls.autoRotate = autoRotate && !reduceMotion;
        controls.autoRotateSpeed = 1.2;
        controls.addEventListener("start", () => (controls.autoRotate = false));

        let pivot: import("three").Group | null = null;
        const frame = (onCan: boolean) => {
          pivot?.removeFromParent();
          if (onCan) {
            pivot = lib.seatLidOnCan(lid.group, model, can);
            stage.scene.add(pivot);
            controls.target.set(0, 112, -6);
            stage.camera.position.set(0, 215, 150);
            controls.minDistance = 70;
            controls.maxDistance = 480;
          } else {
            pivot = null;
            lid.group.position.set(0, 0, 0);
            stage.scene.add(lid.group);
            controls.target.set(0, 3, 0);
            stage.camera.position.set(0, 82, 60);
            controls.minDistance = 40;
            controls.maxDistance = 220;
          }
          can.visible = onCan;
          controls.update();
        };
        frame(latest.current.showCan);

        const resize = () => {
          const r = wrap.getBoundingClientRect();
          stage.resize(Math.max(1, r.width), Math.max(1, r.height));
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(wrap);

        let raf = 0;
        let visible = true;
        const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
        io.observe(wrap);
        const loop = () => {
          raf = requestAnimationFrame(loop);
          if (!visible) return;
          controls.update();
          stage.render();
        };
        loop();

        apiRef.current = {
          setPaint: (p) => lid.setPaint(p),
          setLogo: (c) => lid.setLogo(c),
          setShowCan: (v) => frame(v),
        };
        setStatus("ready");

        cleanup = () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          io.disconnect();
          controls.dispose();
          lid.dispose();
          stage.dispose();
        };
      } catch (err) {
        console.error(err);
        if (!disposed) setStatus("error");
      }
    })();

    return () => {
      disposed = true;
      apiRef.current = null;
      cleanup?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const paintKey = `${paint.hex}${paint.hex2 ?? ""}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { apiRef.current?.setPaint(paint); }, [paintKey, status]);
  useEffect(() => { apiRef.current?.setLogo(logo); }, [logo, status]);
  useEffect(() => { apiRef.current?.setShowCan(showCan); }, [showCan, status]);

  return (
    <div ref={wrapRef} className={/\b(absolute|fixed)\b/.test(className) ? className : `relative ${className}`}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full cursor-grab touch-none active:cursor-grabbing"
        role="img"
        aria-label={label ?? "Interactive 3D model of the lid. Drag to rotate, scroll to zoom."}
      />
      {status === "loading" && (
        <div className="absolute inset-0 grid place-items-center text-sm text-muted" aria-live="polite">
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-line-strong border-t-ink" />
            Loading 3D model…
          </span>
        </div>
      )}
      {status === "error" && (
        <div className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-muted" role="alert">
          3D preview isn&apos;t available in this browser. The 2D preview shows exactly what we&apos;ll print.
        </div>
      )}
    </div>
  );
}
