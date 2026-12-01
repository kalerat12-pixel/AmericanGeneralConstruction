"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { drawLidTop } from "@/lib/logo";

export interface LidPreviewHandle {
  /** PNG data URL of the preview (without guides), for the order record. */
  snapshot(size?: number): string | null;
}

/** Top-down 2D preview of the lid with the engraved logo. */
export const LidPreview2D = forwardRef<LidPreviewHandle, {
  lidHex: string;
  logoHex: string;
  logo: HTMLCanvasElement | null;
  guides?: boolean;
  className?: string;
  label: string;
}>(function LidPreview2D({ lidHex, logoHex, logo, guides = false, className = "", label }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const draw = () => {
      const size = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
      if (!size) return;
      canvas.width = size;
      canvas.height = size;
      drawLidTop(canvas.getContext("2d")!, size, lidHex, logoHex, logo, { guides });
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [lidHex, logoHex, logo, guides]);

  useImperativeHandle(ref, () => ({
    snapshot(size = 640) {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      drawLidTop(c.getContext("2d")!, size, lidHex, logoHex, logo, { background: "#EFEDE7" });
      try {
        return c.toDataURL("image/png");
      } catch {
        return null;
      }
    },
  }), [lidHex, logoHex, logo]);

  return <canvas ref={canvasRef} className={`aspect-square w-full ${className}`} role="img" aria-label={label} />;
});
