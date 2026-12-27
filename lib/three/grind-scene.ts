import * as THREE from "three";
import { createGrains, createJar, createMortar, createShadow, LID_Y, POWDER } from "./models";
import { createStage, seeded } from "./stage";

/** Every value runs from 0 to 1. GSAP scrubs them with the scroll and the scene reads them. */
export type GrindState = {
  fall: number; // grains drop into the mortar
  pestle: number; // pestle comes in
  grind: number; // grains become powder
  jar: number; // jar grows on the platform
  tip: number; // mortar lifts and tips
  pour: number; // powder moves from mortar to jar
  exit: number; // mortar leaves, jar takes the centre
  finish: number; // label wraps round, lid goes on
};

export const GRIND_START: GrindState = { fall: 0, pestle: 0, grind: 0, jar: 0, tip: 0, pour: 0, exit: 0, finish: 0 };
export const GRIND_END: GrindState = { fall: 1, pestle: 0, grind: 1, jar: 1, tip: 1, pour: 1, exit: 1, finish: 1 };
// Listed from here because GSAP adds a field of its own to the state object.
const KEYS = Object.keys(GRIND_START) as (keyof GrindState)[];

const FLOOR = -1.55;
const STREAM = 420;
const PITCH = 0.2;
const { clamp, lerp } = THREE.MathUtils;
const RADIUS = 1.95;
// The part of the scene that must fit inside the anchor, in scene units.
const FIT_WIDTH = 4.2;
const FIT_HEIGHT = 4.3;

/** The canvas fills the section, and the scene centres itself on `anchor`. */
export async function mountGrindScene(host: HTMLElement, anchor: HTMLElement, state: GrindState, still: boolean) {
  const stage = createStage(host, still);
  try {
    const world = new THREE.Group();
    stage.scene.add(world);

    // Round cream platform, as on the label.
    const platform = new THREE.Mesh(
      new THREE.LatheGeometry(
        [[0, 0], [RADIUS - 0.04, 0], [RADIUS, -0.04], [RADIUS, -0.2], [RADIUS - 0.04, -0.24], [0, -0.24]].map(([x, y]) => new THREE.Vector2(x, y)),
        160,
      ),
      new THREE.MeshStandardMaterial({ color: "#fbeabf", roughness: 0.9, envMapIntensity: 0.7, side: THREE.DoubleSide }),
    );
    platform.position.y = FLOOR;
    const mortarShadow = createShadow(1.25);
    const jarShadow = createShadow(1);
    mortarShadow.position.y = jarShadow.position.y = FLOOR + 0.01;
    world.add(platform, mortarShadow, jarShadow);

    const { group: mortar, mound, pestle } = createMortar();
    world.add(mortar, pestle);
    const jar = await createJar();
    world.add(jar.group);

    const { group: grainGroup, grains, commit } = createGrains(170);
    mortar.add(grainGroup);
    const random = seeded(11);
    const places = grains.map((_, i) => {
      const layer = i / grains.length;
      const radius = Math.sqrt(random()) * (0.5 + layer * 0.32);
      const angle = random() * Math.PI * 2;
      return {
        rest: new THREE.Vector3(Math.cos(angle) * radius, 0.72 + layer * 0.62 - radius * 0.12, Math.sin(angle) * radius),
        delay: layer * 0.7,
        drift: (random() - 0.5) * 1.6,
        turn: new THREE.Euler(random() * 6, random() * 6, random() * 6),
        spin: 3 + random() * 6,
        crushAt: random() * 0.6,
      };
    });

    const streamPositions = new Float32Array(STREAM * 3);
    const streamGeometry = new THREE.BufferGeometry();
    streamGeometry.setAttribute("position", new THREE.BufferAttribute(streamPositions, 3));
    const stream = new THREE.Points(streamGeometry, new THREE.PointsMaterial({ color: POWDER, size: 0.07 }));
    stream.frustumCulled = false;
    world.add(stream);
    const drops = Array.from({ length: STREAM }, () => ({ phase: random(), x: (random() - 0.5) * 0.24, z: (random() - 0.5) * 0.24 }));

    const position = new THREE.Vector3();
    const rotation = new THREE.Euler();
    const spout = new THREE.Vector3();

    await stage.prepare();
    let last = "";
    stage.start(
      (time) => {
        const s = state;
        const pouring = s.pour > 0.01 && s.pour < 0.99;
        const now = [...KEYS.map((key) => s[key]), stage.pointer.x].map((value) => value.toFixed(4)).join();
        if (now === last && !pouring) return false;
        last = now;
        // Only turn about the upright axis, so the round platform never looks tilted.
        world.rotation.set(PITCH, stage.pointer.x * 0.14, 0);
        // Shrink a little while the mortar is up in the air, keeping the platform on the floor line.
        const shrink = 0.2 * s.tip * (1 - s.exit);
        world.scale.setScalar(1 - shrink);
        world.position.set(0, shrink * FLOOR * Math.cos(PITCH), shrink * FLOOR * Math.sin(PITCH));

        mortar.position.set(-0.85 * s.tip, FLOOR + 3.75 * s.tip + 4 * s.exit, 0);
        mortar.rotation.z = -1.75 * s.tip;

        // The pestle pounds up and down while it circles.
        const beat = Math.abs(Math.cos(s.grind * Math.PI * 7));
        pestle.position.set(0.22 * Math.cos(s.grind * 9), lerp(5.5, FLOOR + 1.95 + beat * 0.5, s.pestle), 0.16 * Math.sin(s.grind * 9));
        pestle.rotation.set(0, 0, -0.24 + 0.1 * Math.sin(s.grind * 9));

        places.forEach((place, i) => {
          const t = clamp((s.fall - place.delay) / 0.3, 0, 1);
          const height = (1 - t * t) * 5.5;
          position.copy(place.rest);
          position.x += place.drift * (1 - t);
          position.y += height;
          rotation.copy(place.turn);
          rotation.x += (1 - t) * place.spin;
          const crushed = clamp((s.grind - place.crushAt) / 0.4, 0, 1);
          if (s.grind < 1) position.y += beat * 0.05 * s.pestle - crushed * 0.15;
          grains[i].set(position, rotation, t > 0 ? 1 - crushed : 0);
        });
        commit();

        const heap = s.grind * (1 - s.pour);
        mound.visible = heap > 0.01;
        mound.scale.set(0.55 + 0.42 * heap, heap * 1.1, 0.55 + 0.42 * heap);
        mound.position.y = 0.72 + 0.4 * heap;

        const size = lerp(0.85, 1.25, s.exit) * Math.max(s.jar, 0.001);
        jar.group.visible = s.jar > 0;
        jar.group.position.set(lerp(0.62, 0, s.exit), FLOOR + 0.04, 0); // Just clear of its shadow.
        jar.group.scale.setScalar(size);
        jar.group.rotation.y = (1 - s.finish) * -Math.PI * 1.6;
        jar.setFill(s.pour * 0.97);
        jar.setLabel(s.finish);
        jar.lid.position.y = lerp(5, LID_Y, clamp(s.finish * 1.6 - 0.6, 0, 1));
        jar.lid.visible = s.finish > 0.38;

        mortarShadow.material.opacity = 1 - clamp(s.tip * 3, 0, 1);
        jarShadow.material.opacity = clamp(s.jar * 3 - 2, 0, 1);
        jarShadow.position.x = jar.group.position.x;
        jarShadow.scale.setScalar(size);

        stream.visible = pouring;
        if (pouring) {
          mortar.updateMatrix();
          spout.set(1.02, 1.33, 0).applyMatrix4(mortar.matrix);
          const bottom = FLOOR + 0.1 + s.pour * 2.1 * size;
          drops.forEach((drop, i) => {
            const t = (drop.phase + time * 0.9 + s.pour * 5) % 1;
            streamPositions[i * 3] = lerp(spout.x, 0.62, Math.min(1, t * 1.6)) + drop.x * (0.5 + t * 0.5);
            streamPositions[i * 3 + 1] = lerp(spout.y, bottom, t * t);
            streamPositions[i * 3 + 2] = drop.z;
          });
          streamGeometry.attributes.position.needsUpdate = true;
        }
      },
      (width, height) => {
        const canvas = host.getBoundingClientRect();
        const box = anchor.getBoundingClientRect();
        const pixelsPerUnit = Math.min(box.width / FIT_WIDTH, box.height / FIT_HEIGHT);
        const { camera } = stage;
        camera.position.set(0, 0, height / pixelsPerUnit / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))));
        // Slide the picture instead of moving the scene. Off-centre objects would look skewed.
        const x = box.left + box.width / 2 - canvas.left - width / 2;
        const y = box.top + box.height / 2 - canvas.top - height / 2;
        camera.setViewOffset(width, height, -x, -y, width, height);
        host.style.setProperty("--top", `${box.top - canvas.top}px`);
        // The floor line behind the platform runs through its exact middle.
        camera.updateMatrixWorld();
        const middle = new THREE.Vector3(0, FLOOR * Math.cos(PITCH), FLOOR * Math.sin(PITCH)).project(camera);
        host.style.setProperty("--floor", `${((1 - middle.y) / 2) * height}px`);
      },
      anchor,
    );
    return stage.dispose;
  } catch (error) {
    stage.dispose();
    throw error;
  }
}
