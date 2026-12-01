/**
 * Shared three.js scene for the lid: used by the interactive 3D viewer and by
 * scripts/render-images.mjs to render the placeholder product photos.
 * Units are millimetres; Y is up.
 */
import * as THREE from "three";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/** Height of the top of a 12 oz can's double seam. */
export const CAN_SEAM_TOP = 122.2;

export interface LidModel {
  geometry: THREE.BufferGeometry;
  /** Y of the flat top surface at the centre (where the logo goes). */
  topY: number;
  /** Y of the underside of the top plate at the centre (rests on the seam). */
  undersideY: number;
  radius: number;
}

/** Loads the STL, converts Z-up → Y-up, centres it and finds the top surface. */
export async function loadLidModel(url: string): Promise<LidModel> {
  const geometry = await new STLLoader().loadAsync(url);
  geometry.rotateX(-Math.PI / 2);
  geometry.computeBoundingBox();
  const bb = geometry.boundingBox!;
  geometry.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
  geometry.computeBoundingBox();
  geometry.computeVertexNormals();
  const box = geometry.boundingBox!;

  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const ray = new THREE.Raycaster();
  ray.set(new THREE.Vector3(0, box.max.y + 50, 0), new THREE.Vector3(0, -1, 0));
  const top = ray.intersectObject(mesh)[0]?.point.y ?? box.max.y;
  ray.set(new THREE.Vector3(0, -50, 0), new THREE.Vector3(0, 1, 0));
  const under = ray.intersectObject(mesh)[0]?.point.y ?? 0;
  mesh.material.dispose();

  return {
    geometry,
    topY: top,
    undersideY: under,
    radius: Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2,
  };
}

export function lidMaterial(hex: string): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    roughness: 0.55,
    metalness: 0,
    clearcoat: 0.12,
    clearcoatRoughness: 0.6,
    envMapIntensity: 0.55,
  });
}

export interface LidObject {
  group: THREE.Group;
  setColor(hex: string): void;
  /** A tinted logo canvas (33 × 12 mm), or null to clear. */
  setLogo(canvas: HTMLCanvasElement | null): void;
  dispose(): void;
}

export function createLid(model: LidModel, lidHex: string, logo: HTMLCanvasElement | null = null): LidObject {
  const group = new THREE.Group();
  const material = lidMaterial(lidHex);
  const body = new THREE.Mesh(model.geometry, material);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const decalMat = new THREE.MeshPhysicalMaterial({
    transparent: true,
    alphaTest: 0.35,
    roughness: 0.55,
    envMapIntensity: 0.55,
    polygonOffset: true,
    polygonOffsetFactor: -4,
  });
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(33, 12), decalMat);
  decal.rotation.x = -Math.PI / 2;
  decal.position.y = model.topY + 0.03;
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
    setColor: (hex) => material.color.set(hex),
    setLogo,
    dispose() {
      texture?.dispose();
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
    v(27.45, 119.6), v(27.45, 121.6), v(27.1, 122.2), v(26.2, 122.2), v(25.6, 120), v(0, 120),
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

/** Positions a lid so its underside rests on a can's seam. */
export function seatLidOnCan(lid: THREE.Object3D, model: LidModel, can: THREE.Object3D) {
  lid.position.set(can.position.x, can.position.y + CAN_SEAM_TOP - model.undersideY, can.position.z);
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
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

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
