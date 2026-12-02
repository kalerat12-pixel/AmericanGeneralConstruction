// Bundled + run in headless Chromium by cad/render-preview.mjs
import * as THREE from "three";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { createCan, createStage } from "../src/lib/three/lid-scene";

const COL: Record<string, string> = {
  A_cap: "#1D4ED8", A_gasket: "#202124", A_flap: "#D02A1E",
  B_cap: "#7A7F87", B_gasket: "#202124", B_seal: "#202124", B_cover: "#F4B71E",
};
const SEAM = 122.2;
const loader = new STLLoader();
const cache: Record<string, THREE.BufferGeometry> = {};
async function part(name: string) {
  cache[name] ??= await loader.loadAsync(`/preview/${name}.stl`);
  const g = cache[name].clone(); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: COL[name], roughness: 0.5, clearcoat: 0.15, side: THREE.DoubleSide }));
  m.castShadow = true; m.receiveShadow = true;
  m.rotation.x = -Math.PI / 2; // STL z-up → Y-up
  return m;
}

interface Shot { model: "A" | "B"; mode: "on" | "explode" | "section"; cam: [number, number, number]; target: [number, number, number]; open?: boolean }
(window as any).shot = async (s: Shot) => {
  const canvas = document.createElement("canvas");
  const st = createStage(canvas, { background: "#EFEDE7", preserveDrawingBuffer: true, pixelRatio: 1 });
  st.resize(900, 700);
  const names = s.model === "A" ? ["A_cap", "A_gasket", "A_flap"] : ["B_cap", "B_gasket", "B_seal", "B_cover"];
  const grp = new THREE.Group();
  const spread: Record<string, number> = { A_gasket: -14, A_flap: 16, B_gasket: -14, B_seal: 10, B_cover: 20 };
  for (const n of names) {
    const m = await part(n);
    if (s.mode === "explode") m.position.y += spread[n] ?? 0;
    if (s.open && n === "B_cover") m.rotation.z = 0;
    if (!s.open && n === "B_cover" && s.mode !== "explode") m.rotateZ(THREE.MathUtils.degToRad(70));
    grp.add(m);
  }
  grp.position.y = SEAM;
  st.scene.add(grp);
  if (s.mode !== "explode") { const can = createCan("#1c2430"); st.scene.add(can); }
  if (s.mode === "section") {
    st.renderer.localClippingEnabled = true;
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
    st.scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[]; if (m) (Array.isArray(m) ? m : [m]).forEach((mm) => { mm.clippingPlanes = [plane]; mm.side = THREE.DoubleSide; }); });
  }
  if (s.mode === "explode") st.ground.position.y = SEAM - 40;
  st.camera.fov = 28; st.camera.position.set(...s.cam); st.camera.lookAt(new THREE.Vector3(...s.target)); st.camera.updateProjectionMatrix();
  st.render();
  const url = canvas.toDataURL("image/png"); st.dispose(); return url;
};
(window as any).ready = true;
