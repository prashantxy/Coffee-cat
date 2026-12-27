import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { seeded } from "./stage";

export const POWDER = "#e9c987";

/** A fine, even speckle. `tones` go from most to least common. */
function speckleTexture(base: string, tones: string[], maxSize: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const random = seeded(7);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const pick = random();
    ctx.fillStyle = tones[pick > 0.97 ? 4 : pick > 0.93 ? 3 : Math.floor(random() * 3)];
    const size = 1 + random() * maxSize;
    ctx.fillRect(random() * 512, random() * 512, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/** Flour with dark flecks, like the blend seen through the jar. */
export function powderMaterial(repeatX = 1, repeatY = 1) {
  const map = speckleTexture("#eccf94", ["#f8e5b8", "#d9b571", "#f3dba6", "#8a6532", "#4a3318"], 3);
  map.repeat.set(repeatX, repeatY);
  return new THREE.MeshStandardMaterial({ map, roughness: 1, envMapIntensity: 0.6 });
}

/** Soft round shadow that sits on the platform under an object. */
export function createShadow(radius: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, "rgba(58,40,20,0.75)");
  gradient.addColorStop(0.55, "rgba(58,40,20,0.5)");
  gradient.addColorStop(1, "rgba(58,40,20,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const material = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false });
  return new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2).rotateX(-Math.PI / 2), material);
}

export type Jar = {
  group: THREE.Group;
  lid: THREE.Mesh;
  /** 0 = empty, 1 = full. */
  setFill: (amount: number) => void;
  /** 0 = bare glass, 1 = label fully wrapped round. */
  setLabel: (amount: number) => void;
};

/** Height of the lid's base when it is closed. */
export const LID_Y = 2.39;

/** The real jar, 2.75 units tall, with its base at y = 0 and its label facing +z. Sizes are measured from the photo. */
export async function createJar(): Promise<Jar> {
  const labelMap = await new THREE.TextureLoader().loadAsync("/assets/jar-label.webp");
  labelMap.colorSpace = THREE.SRGBColorSpace;
  labelMap.anisotropy = 8;

  const group = new THREE.Group();
  const lathe = (points: number[][]) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 96);

  const powder = new THREE.Mesh(
    lathe([[0, 0], [0.42, 0], [0.54, 0.06], [0.6, 0.18], [0.6, 2.1], [0.55, 2.24], [0, 2.24]]),
    powderMaterial(3, 1.5),
  );
  (powder.material as THREE.Material).side = THREE.DoubleSide;
  // Map the texture by height. Lathe spaces it per outline point, which would smear it.
  const { position: at, uv } = powder.geometry.attributes;
  for (let i = 0; i < at.count; i++) uv.setY(i, at.getY(i) / 2.24);
  group.add(powder);

  const glass = new THREE.Mesh(
    lathe([[0, 0], [0.43, 0], [0.55, 0.05], [0.615, 0.13], [0.634, 0.24], [0.634, 2.2], [0.61, 2.31], [0.55, 2.38], [0.53, 2.42], [0.53, 2.68]]),
    new THREE.MeshPhysicalMaterial({
      color: "#ffffff", transparent: true, opacity: 0.2, roughness: 0.06, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false,
    }),
  );
  glass.renderOrder = 2;
  group.add(glass);

  const SEGMENTS = 96;
  const labelGeometry = new THREE.CylinderGeometry(0.642, 0.642, 1.776, SEGMENTS, 1, true);
  const label = new THREE.Mesh(labelGeometry, new THREE.MeshStandardMaterial({ map: labelMap, roughness: 0.5, side: THREE.DoubleSide }));
  label.position.y = 1.285;
  label.rotation.y = Math.PI; // Texture centre to the front.
  group.add(label);

  // Clear lid with raised rings.
  const lid = new THREE.Mesh(
    lathe([
      [0.6, 0], [0.6, 0.05], [0.58, 0.06], [0.58, 0.1], [0.597, 0.115], [0.597, 0.135], [0.58, 0.15], [0.58, 0.17],
      [0.597, 0.185], [0.597, 0.205], [0.58, 0.22], [0.58, 0.31], [0.56, 0.35], [0.52, 0.36], [0, 0.36],
    ]),
    new THREE.MeshPhysicalMaterial({
      color: "#dbe6e8", transparent: true, opacity: 0.5, roughness: 0.12, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false,
    }),
  );
  lid.position.y = LID_Y;
  lid.renderOrder = 3;
  group.add(lid);

  return {
    group,
    lid,
    setFill(amount) {
      powder.visible = amount > 0.005;
      powder.scale.y = Math.max(amount, 0.001);
      powder.position.y = 0.03;
    },
    setLabel(amount) {
      label.visible = amount > 0;
      labelGeometry.setDrawRange(0, Math.round(amount * SEGMENTS) * 6);
    },
  };
}

/** Stone mortar with its base at y = 0 and its rim at y = 1.35. */
export function createMortar() {
  const map = speckleTexture("#a3a5a0", ["#b4b6b0", "#979a95", "#acaea8", "#7f827e", "#6c6f6c"], 2);
  map.repeat.set(4, 2);
  const stone = new THREE.MeshStandardMaterial({ map, roughness: 0.88, envMapIntensity: 0.7 });
  const curve = (points: number[][], steps: number) =>
    new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(steps);
  // Foot, waist and bowl flow into each other; the rim stays crisp.
  const outline = [
    new THREE.Vector2(0, 0),
    ...curve([[0.68, 0], [0.76, 0.05], [0.72, 0.16], [0.52, 0.3], [0.56, 0.44], [0.84, 0.68], [1.02, 1], [1.1, 1.3]], 48),
    ...curve([[1.1, 1.3], [1.05, 1.36], [0.98, 1.31]], 8),
    ...curve([[0.98, 1.31], [0.9, 1], [0.7, 0.74], [0.38, 0.6], [0, 0.56]], 28),
  ];
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.LatheGeometry(outline, 96), stone));

  const mound = new THREE.Mesh(
    new THREE.LatheGeometry([[0.9, 0], [0.62, 0.14], [0.32, 0.34], [0.1, 0.46], [0, 0.48]].map(([x, y]) => new THREE.Vector2(x, y)), 40),
    powderMaterial(3, 1),
  );
  (mound.material as THREE.Material).side = THREE.DoubleSide;
  mound.position.y = 0.98;
  group.add(mound);

  const pestle = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 1.9, 8, 24), stone);
  return { group, mound, pestle };
}

/** Bends a sphere into a seed: pointed at the top and flattened front to back. */
function seedGeometry(length: number, width: number, depth: number, point: number) {
  const geometry = new THREE.SphereGeometry(1, 18, 14);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    const taper = 1 - point * Math.pow((y + 1) / 2, 2);
    position.setXYZ(i, position.getX(i) * width * taper, y * length, position.getZ(i) * depth * taper);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Split bengal gram (chana dal): a dome with a flat face. */
function splitGramGeometry() {
  const dome = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const face = new THREE.CircleGeometry(1, 20).rotateX(Math.PI / 2);
  return mergeGeometries([dome, face]).scale(1, 0.72, 0.88);
}

// Only things that are really in the blend, with gram the most common as on the label.
const KINDS = [
  { share: 0.5, size: 0.13, color: "#efb83a", geometry: splitGramGeometry },
  { share: 0.18, size: 0.135, color: "#c98f45", geometry: () => seedGeometry(1.08, 0.95, 0.95, 0.25) }, // whole gram
  { share: 0.1, size: 0.19, color: "#95522a", geometry: () => seedGeometry(1.15, 0.72, 0.42, 0.55) }, // almond
  { share: 0.12, size: 0.15, color: "#7f9a4a", geometry: () => seedGeometry(1.1, 0.62, 0.22, 0.6) }, // pumpkin seed
  { share: 0.1, size: 0.13, color: "#a9bd62", geometry: () => seedGeometry(1.15, 0.7, 0.66, 0.3) }, // pistachio
];

export type Grain = { set: (position: THREE.Vector3, rotation: THREE.Euler, scale: number) => void };

/** Many grains drawn in one call per kind. Call `commit` after moving them. */
export function createGrains(count: number) {
  const group = new THREE.Group();
  const random = seeded(21);
  const grains: Grain[] = [];
  const meshes: THREE.InstancedMesh[] = [];
  const matrix = new THREE.Matrix4();
  const quaternion = new THREE.Quaternion();
  const size = new THREE.Vector3();

  for (const kind of KINDS) {
    const total = Math.round(count * kind.share);
    const mesh = new THREE.InstancedMesh(kind.geometry(), new THREE.MeshStandardMaterial({ roughness: 0.62 }), total);
    mesh.frustumCulled = false;
    for (let i = 0; i < total; i++) {
      mesh.setColorAt(i, new THREE.Color(kind.color).offsetHSL((random() - 0.5) * 0.02, 0, (random() - 0.5) * 0.1));
      grains.push({
        set(position, rotation, scale) {
          matrix.compose(position, quaternion.setFromEuler(rotation), size.setScalar(kind.size * scale));
          mesh.setMatrixAt(i, matrix);
        },
      });
    }
    meshes.push(mesh);
    group.add(mesh);
  }
  // Mix the kinds, so neighbours in the list are not all the same.
  for (let i = grains.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [grains[i], grains[j]] = [grains[j], grains[i]];
  }
  return { group, grains, commit: () => meshes.forEach((mesh) => (mesh.instanceMatrix.needsUpdate = true)) };
}
