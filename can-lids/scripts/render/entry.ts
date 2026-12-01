// Bundled by scripts/render-images.mjs and run inside headless Chromium.
import * as THREE from "three";
import { createCan, createLid, createStage, loadLidModel, seatLidOnCan, type LidModel } from "../../src/lib/three/lid-scene";
import { buildLogoMask, engraveLogo, loadImage, suggestSettings } from "../../src/lib/logo";

interface CanSpec {
  x: number;
  z: number;
  rotY?: number;
  body: string;
  lid: string;
  /** Second color for color-shift filaments. */
  lid2?: string;
  /** Unused (lids are one color; the logo is engraved). Kept so old shot lists still parse. */
  logoColor?: string;
  logo: string;
  /** Render a loose lid lying on the ground instead of a can. */
  looseLid?: boolean;
  tilt?: number;
}

interface Shot {
  width: number;
  height: number;
  background: string;
  cans: CanSpec[];
  camera: { pos: [number, number, number]; target: [number, number, number]; fov?: number };
  /** Draw the social-share text panel on top (used for og.png). */
  overlay?: { eyebrow: string; title: string; subtitle: string };
}

let model: LidModel | null = null;

async function logoCanvas(url: string, paint: { hex: string; hex2?: string }) {
  const img = await loadImage(url);
  const mask = buildLogoMask(img, suggestSettings(img), 30);
  return engraveLogo(mask.canvas, paint);
}

async function renderShot(shot: Shot): Promise<string> {
  model ??= await loadLidModel("/models/can-lid.stl");
  const canvas = document.createElement("canvas");
  const stage = createStage(canvas, { background: shot.background, preserveDrawingBuffer: true, pixelRatio: 1 });
  stage.resize(shot.width, shot.height);

  for (const c of shot.cans) {
    const paint = { hex: c.lid, hex2: c.lid2 };
    const lid = createLid(model, paint, await logoCanvas(c.logo, paint));
    if (c.looseLid) {
      lid.group.position.set(c.x, 0, c.z);
      lid.group.rotation.set(c.tilt ?? 0, c.rotY ?? 0, 0);
      stage.scene.add(lid.group);
      continue;
    }
    const can = createCan(c.body);
    can.position.set(c.x, 0, c.z);
    stage.scene.add(can);
    stage.scene.add(seatLidOnCan(lid.group, model, can, c.rotY ?? 0));
  }

  stage.camera.fov = shot.camera.fov ?? 30;
  stage.camera.position.set(...shot.camera.pos);
  stage.camera.lookAt(new THREE.Vector3(...shot.camera.target));
  stage.camera.updateProjectionMatrix();
  stage.render();
  let url: string;
  if (shot.overlay) {
    const c2 = document.createElement("canvas");
    c2.width = shot.width;
    c2.height = shot.height;
    const ctx = c2.getContext("2d")!;
    ctx.drawImage(canvas, 0, 0);
    const o = shot.overlay;
    ctx.fillStyle = "#D6361C";
    ctx.beginPath();
    ctx.arc(84, 98, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0E0F11";
    ctx.font = "700 30px Inter, sans-serif";
    ctx.fillText(o.eyebrow, 104, 109);
    ctx.font = "800 76px Inter, sans-serif";
    o.title.split("\n").forEach((line, i) => ctx.fillText(line, 72, 250 + i * 84));
    ctx.fillStyle = "#4A4E55";
    ctx.font = "500 28px Inter, sans-serif";
    o.subtitle.split("\n").forEach((line, i) => ctx.fillText(line, 74, 460 + i * 40));
    url = c2.toDataURL("image/png");
  } else {
    url = canvas.toDataURL("image/webp", 0.9);
  }
  stage.dispose();
  return url;
}

(window as unknown as { renderShot: typeof renderShot }).renderShot = renderShot;
(window as unknown as { ready: boolean }).ready = true;
