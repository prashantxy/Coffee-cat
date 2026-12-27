import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Stage = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** Smoothed pointer position, -1 to 1 on both axes. */
  pointer: THREE.Vector2;
  /** `anchor` is an element whose size also matters to the layout, besides the canvas itself. */
  start: (onFrame: (seconds: number) => void, onResize: (width: number, height: number) => void, anchor?: Element) => void;
  dispose: () => void;
};

/** Renderer, lights and loop shared by the 3D scenes. Draws only while on screen. Throws without WebGL. */
export function createStage(host: HTMLElement, still: boolean): Stage {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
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
  const onMove = (event: PointerEvent) =>
    target.set((event.clientX / window.innerWidth) * 2 - 1, -((event.clientY / window.innerHeight) * 2 - 1));

  let frame = 0;
  let visible = false;
  let draw = () => {};
  const loop = () => {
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
      draw = () => {
        pointer.lerp(target, 0.06);
        onFrame(still ? 0 : (performance.now() - began) / 1000);
        renderer.render(scene, camera);
      };
      const resize = () => {
        const { width, height } = host.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        onResize(width, height);
        camera.updateProjectionMatrix();
        draw();
      };
      const sizes = new ResizeObserver(resize);
      sizes.observe(host);
      if (anchor) sizes.observe(anchor);
      const views = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        visible = entry.isIntersecting;
        if (visible) frame = requestAnimationFrame(loop);
      });
      views.observe(host);
      if (!still) window.addEventListener("pointermove", onMove, { passive: true });
      cleanups.push(() => sizes.disconnect(), () => views.disconnect(), () => window.removeEventListener("pointermove", onMove));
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
