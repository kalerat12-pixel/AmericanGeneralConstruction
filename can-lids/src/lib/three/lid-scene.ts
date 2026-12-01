/**
 * Shared three.js scene for the lid: used by the interactive 3D viewer and by
 * scripts/render-images.mjs to render the placeholder product photos.
 * Units are millimetres; Y is up.
 */
import * as THREE from "three";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { LID } from "../../config/lid";
import { isDarkPaint, type LidPaint } from "../logo";

/** Height of the top of a 12 oz can's double seam. */
export const CAN_SEAM_TOP = 122.2;

export interface LidModel {
  /** Two groups: 0 = lid body, 1 = edge chamfer + thumb recess (same color, slightly shaded). */
  geometry: THREE.BufferGeometry;
  /** Y of the flat top face. */
  topY: number;
  /** Centre of the logo area on the top face (model space). */
  logoCenter: THREE.Vector3;
  /** Where the can's axis passes through, in model space (x/z). */
  canAxis: THREE.Vector2;
  /** Y of the underside plane that rests on the can's seam. */
  seatY: number;
}

/**
 * Loads the STL (printed top-face-down, Z up) and converts it to display
 * space: Y up with the top face on top, keyring tab pointing to -Z (away
 * from a camera on +Z), logo reading left-to-right along +X.
 * Mapping: X = -y, Y = height - z, Z = x.
 */
export async function loadLidModel(url: string): Promise<LidModel> {
  const raw = await new STLLoader().loadAsync(url);
  const src = raw.getAttribute("position");
  const H = LID.heightMm;
  const accentY = H - LID.accentDepthMm;
  const body: number[] = [];
  const accent: number[] = [];
  for (let i = 0; i < src.count; i += 3) {
    const tri: number[] = [];
    let minY = Infinity;
    let allTop = true;
    for (let k = 0; k < 3; k++) {
      const x = src.getX(i + k), y = src.getY(i + k), z = src.getZ(i + k);
      const Y = H - z;
      tri.push(-y, Y, x);
      minY = Math.min(minY, Y);
      if (Y < H - 0.01) allTop = false;
    }
    (minY >= accentY && !allTop ? accent : body).push(...tri);
  }
  raw.dispose();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute([...body, ...accent], 3));
  geometry.addGroup(0, body.length / 3, 0);
  geometry.addGroup(body.length / 3, accent.length / 3, 1);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();

  const [lx, ly] = LID.logoCenterStl;
  const [ax, ay] = LID.canAxisStl;
  return {
    geometry,
    topY: H,
    logoCenter: new THREE.Vector3(-ly, H, lx),
    canAxis: new THREE.Vector2(-ay, ax),
    seatY: H - LID.seatZ,
  };
}

export function lidMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.55,
    metalness: 0,
    clearcoat: 0.12,
    clearcoatRoughness: 0.6,
    envMapIntensity: 0.55,
    side: THREE.DoubleSide,
  });
}

/**
 * Writes per-vertex colors: a solid color, or a diagonal blend for two-tone
 * color-shift filaments. The edge chamfer / thumb recess group is shaded
 * slightly (darker on light lids, lighter on dark ones) because it sits lower.
 */
function applyPaint(geometry: THREE.BufferGeometry, paint: LidPaint) {
  const pos = geometry.getAttribute("position");
  const box = geometry.boundingBox ?? (geometry.computeBoundingBox(), geometry.boundingBox!);
  const a = new THREE.Color(paint.hex);
  const b = new THREE.Color(paint.hex2 ?? paint.hex);
  const dark = isDarkPaint(paint);
  const accent = geometry.groups[1];
  const out = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const w = box.max.x - box.min.x || 1;
  const d = box.max.z - box.min.z || 1;
  for (let i = 0; i < pos.count; i++) {
    const t = ((pos.getX(i) - box.min.x) / w + (pos.getZ(i) - box.min.z) / d) / 2;
    const k = THREE.MathUtils.smoothstep(t, 0.12, 0.88);
    c.copy(a).lerp(b, k);
    if (accent && i >= accent.start && i < accent.start + accent.count) {
      if (dark) c.lerp(new THREE.Color(1, 1, 1), 0.06);
      else c.multiplyScalar(0.82);
    }
    out[i * 3] = c.r;
    out[i * 3 + 1] = c.g;
    out[i * 3 + 2] = c.b;
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(out, 3));
}

export interface LidObject {
  /** Lid in model space; place this group. */
  group: THREE.Group;
  setPaint(paint: LidPaint): void;
  /** An engraved logo canvas (see engraveLogo, 33 × 12 mm), or null to clear. */
  setLogo(canvas: HTMLCanvasElement | null): void;
  dispose(): void;
}

export function createLid(model: LidModel, paint: LidPaint, logo: HTMLCanvasElement | null = null): LidObject {
  const group = new THREE.Group();
  const geometry = model.geometry.clone(); // own copy: vertex colors differ per lid
  geometry.computeBoundingBox();
  applyPaint(geometry, paint);
  const material = lidMaterial();
  const body = new THREE.Mesh(geometry, material);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // The engraving is a translucent overlay (see engraveLogo), so it suits any color.
  const decalMat = new THREE.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
  });
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(LID.logoSizeMm.w, LID.logoSizeMm.h), decalMat);
  decal.rotation.x = -Math.PI / 2;
  decal.position.copy(model.logoCenter).add(new THREE.Vector3(0, 0.03, 0));
  decal.visible = false;
  group.add(decal);

  let texture: THREE.CanvasTexture | null = null;
  const setLogo = (canvas: HTMLCanvasElement | null) => {
    texture?.dispose();
    texture = null;
    if (!canvas) {
      decal.visible = false;
      return;
    }
    texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    decalMat.map = texture;
    decalMat.needsUpdate = true;
    decal.visible = true;
  };
  setLogo(logo);

  return {
    group,
    setPaint: (p) => applyPaint(geometry, p),
    setLogo,
    dispose() {
      texture?.dispose();
      geometry.dispose();
      material.dispose();
      decalMat.dispose();
      decal.geometry.dispose();
    },
  };
}

/** A procedural 12 oz can (bottom at y = 0). */
export function createCan(bodyHex = "#1c2430"): THREE.Group {
  const v = (r: number, y: number) => new THREE.Vector2(r, y);
  const lower = [
    v(0, 4.5), v(12, 3.8), v(20, 2.2), v(23.5, 0.4), v(25, 0), v(27, 0.6), v(30.5, 3.4),
    v(32.6, 7.4), v(33, 10), v(33, 108),
  ];
  const upper = [
    v(33, 108), v(32.4, 111), v(30.5, 114.5), v(28.2, 117.2), v(26.6, 118.6), v(26.9, 119.0),
    v(27.45, 119.6), v(27.45, 121.6), v(27.1, 122.2), v(26.3, 122.2), v(25.9, 121.2), v(23.6, 116.2),
    v(23.0, 115.6), v(22.2, 115.6), v(21.6, 116.3), v(21.3, 117.4), v(0, 117.6),
  ];
  const seg = 128;
  const paint = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(bodyHex),
    metalness: 0.55,
    roughness: 0.32,
    clearcoat: 0.8,
    clearcoatRoughness: 0.2,
    side: THREE.DoubleSide,
  });
  const alu = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#d9dde2"),
    metalness: 1,
    roughness: 0.28,
    side: THREE.DoubleSide,
  });
  const g = new THREE.Group();
  for (const [pts, mat] of [[lower, paint], [upper, alu]] as const) {
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts, seg), mat);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

/**
 * Wraps the lid in a pivot on the can's axis and seats it: the plate rests on
 * the seam and the hook rib drops into the rim groove. Rotate the returned
 * pivot around Y to turn the lid around the can.
 */
export function seatLidOnCan(lid: THREE.Object3D, model: LidModel, can: THREE.Object3D, rotationY = 0): THREE.Group {
  const pivot = new THREE.Group();
  pivot.position.set(can.position.x, can.position.y + CAN_SEAM_TOP - model.seatY, can.position.z);
  pivot.rotation.y = rotationY;
  lid.position.set(-model.canAxis.x, 0, -model.canAxis.y);
  pivot.add(lid);
  return pivot;
}

export interface Stage {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  ground: THREE.Mesh;
  key: THREE.DirectionalLight;
  render(): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

export function createStage(
  canvas: HTMLCanvasElement,
  opts: { background?: string | null; preserveDrawingBuffer?: boolean; pixelRatio?: number } = {},
): Stage {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: !opts.background,
    preserveDrawingBuffer: opts.preserveDrawingBuffer ?? false,
  });
  renderer.setPixelRatio(opts.pixelRatio ?? Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  if (opts.background) scene.background = new THREE.Color(opts.background);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(30, 1, 1, 5000);

  const hemi = new THREE.HemisphereLight(0xffffff, 0xd8d4cc, 0.6);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-160, 320, 220);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -260;
  key.shadow.camera.right = 260;
  key.shadow.camera.top = 260;
  key.shadow.camera.bottom = -260;
  key.shadow.camera.near = 10;
  key.shadow.camera.far = 1200;
  key.shadow.radius = 6;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const rimLight = new THREE.DirectionalLight(0xffffff, 0.8);
  rimLight.position.set(200, 160, -240);
  scene.add(rimLight);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(4000, 4000),
    new THREE.ShadowMaterial({ opacity: 0.2 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  return {
    scene,
    camera,
    renderer,
    ground,
    key,
    render: () => renderer.render(scene, camera),
    resize(width, height) {
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
    },
    dispose() {
      envTex.dispose();
      pmrem.dispose();
      scene.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          const m = o as THREE.Mesh;
          if (m.geometry !== undefined) m.geometry.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
