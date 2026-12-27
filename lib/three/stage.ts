import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Stage = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** Smoothed pointer position, -1 to 1 on both axes. */
  pointer: THREE.Vector2;
  /** `anchor` is an element whose size also matters to the layout, besides the canvas itself. */
  /** Return false from `onFrame` when nothing moved, to skip drawing. */
  start: (onFrame: (seconds: number) => boolean | void, onResize: (width: number, height: number) => void, anchor?: Element) => void;
  /** Prepares everything in the scene, hidden parts too, so nothing stalls when it first appears. */
  prepare: () => Promise<void>;
  dispose: () => void;
};

/** A frame slower than this, on average, makes the scene drop to a lower resolution. */
const SLOW_MS = 24;

/** Renderer, lights and loop shared by the 3D scenes. Draws only while on screen. Throws without WebGL. */
export function createStage(host: HTMLElement, still: boolean): Stage {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  const touch = window.matchMedia("(pointer: coarse)").matches;
  let ratio = Math.min(window.devicePixelRatio || 1, touch ? 1.5 : 1.75);
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.domElement.className = "absolute inset-0 block size-full";
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 60);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.55;
  const sun = new THREE.DirectionalLight("#fff1cf", 2.4);
  sun.position.set(-4, 6, 6);
  scene.add(sun);

  const pointer = new THREE.Vector2();
  const target = new THREE.Vector2();
  // A finger dragging the page is scrolling, not pointing.
  const onMove = (event: PointerEvent) =>
    event.pointerType === "mouse" &&
    target.set((event.clientX / window.innerWidth) * 2 - 1, -((event.clientY / window.innerHeight) * 2 - 1));

  let frame = 0;
  let visible = false;
  let draw: (force?: boolean) => void = () => {};
  let frames = 0;
  let since = 0;
  const loop = (now: number) => {
    // Every 45 frames, check the speed and lower the resolution if this device cannot keep up.
    if (frames === 0) since = now;
    if (frames++ === 45) {
      if ((now - since) / 45 > SLOW_MS && ratio > 1) {
        ratio = Math.max(1, ratio - 0.25);
        renderer.setPixelRatio(ratio);
        draw(true);
      }
      frames = 0;
    }
    draw();
    if (visible && !still) frame = requestAnimationFrame(loop);
  };
  const cleanups: (() => void)[] = [];

  return {
    scene,
    camera,
    pointer,
    start(onFrame, onResize, anchor) {
      const began = performance.now();
      draw = (force) => {
        pointer.lerp(target, 0.06);
        const moved = onFrame(still ? 0 : (performance.now() - began) / 1000);
        if (force || moved !== false) renderer.render(scene, camera);
      };
      const resize = () => {
        const { width, height } = host.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        onResize(width, height);
        camera.updateProjectionMatrix();
        draw(true);
      };
      const sizes = new ResizeObserver(resize);
      sizes.observe(host);
      if (anchor) sizes.observe(anchor);
      const views = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        visible = entry.isIntersecting;
        frames = 0;
        if (visible) frame = requestAnimationFrame(loop);
      });
      views.observe(host);
      // Phones can take the graphics away from a page in the background, then give them back.
      renderer.domElement.addEventListener("webglcontextrestored", () => draw(true));
      if (!still) window.addEventListener("pointermove", onMove, { passive: true });
      cleanups.push(() => sizes.disconnect(), () => views.disconnect(), () => window.removeEventListener("pointermove", onMove));
    },
    async prepare() {
      const hidden: THREE.Object3D[] = [];
      scene.traverse((object) => {
        if (!object.visible) hidden.push(object);
        object.visible = true;
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Points)) return;
        for (const material of [object.material].flat()) if (material.map) renderer.initTexture(material.map);
      });
      await renderer.compileAsync(scene, camera);
      hidden.forEach((object) => (object.visible = false));
    },
    dispose() {
      visible = false;
      cancelAnimationFrame(frame);
      cleanups.forEach((cleanup) => cleanup());
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Points)) return;
        object.geometry.dispose();
        for (const material of [object.material].flat()) {
          material.map?.dispose();
          material.dispose();
        }
      });
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

/** Small seeded random generator, so every visit gets the same arrangement. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
