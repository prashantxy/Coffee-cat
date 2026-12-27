import * as THREE from "three";
import { createGrains, createJar } from "./models";
import { createStage, seeded } from "./stage";

/** Values that GSAP animates and the scene reads on every frame. */
export type HeroState = { intro: number; scroll: number };

export async function mountHeroScene(host: HTMLElement, state: HeroState, still: boolean) {
  const stage = createStage(host, still);
  try {
    const jar = await createJar();
    jar.setFill(0.97);
    jar.setLabel(1);
    jar.group.position.y = -1.38;
    const pivot = new THREE.Group();
    pivot.add(jar.group);
    stage.scene.add(pivot);

    const { group, grains, commit } = createGrains(110);
    stage.scene.add(group);
    const random = seeded(3);
    const paths = grains.map(() => ({
      angle: random() * Math.PI * 2,
      radius: 1.25 + random() * 1.1,
      height: (random() - 0.5) * 3.6,
      speed: 0.12 + random() * 0.16,
      drop: 2 + random() * 5,
      spin: 0.3 + random() * 0.9,
      size: 0.75 + random() * 0.6,
    }));
    const position = new THREE.Vector3();
    const rotation = new THREE.Euler();

    await stage.prepare();
    stage.start(
      (time) => {
        const { intro, scroll } = state;
        pivot.rotation.set(0.1 - stage.pointer.y * 0.12 + scroll * 0.35, (1 - intro) * -3 + stage.pointer.x * 0.45 + scroll * Math.PI * 2, scroll * -0.25);
        pivot.position.y = Math.sin(time * 0.9) * 0.05;
        pivot.scale.setScalar(0.9 + 0.38 * intro);
        paths.forEach((path, i) => {
          // Grains circle the jar, then spin outward and rain down as the page scrolls.
          const angle = path.angle + time * path.speed + scroll * 3;
          const radius = path.radius * intro * (1 + scroll * 0.9);
          // Grains passing in front of the jar swing over or under it, so the label stays readable.
          const inFront = THREE.MathUtils.smoothstep(Math.sin(angle) - Math.abs(Math.cos(angle)) * 0.6, -0.35, 0.3);
          const away = Math.sign(path.height) * Math.max(Math.abs(path.height), 1.95);
          const height = THREE.MathUtils.lerp(path.height, away, inFront);
          position.set(
            Math.cos(angle) * radius,
            height * intro + Math.sin(time * 0.8 + path.angle * 3) * 0.08 - scroll * scroll * path.drop,
            Math.sin(angle) * radius,
          );
          rotation.set(time * path.spin + scroll * 6, path.angle + time * path.spin * 0.6, path.angle * 2);
          grains[i].set(position, rotation, path.size * intro);
        });
        commit();
      },
      (width, height) => {
        const aspect = width / height;
        stage.camera.position.set(0, 0, aspect < 0.9 ? 10.4 / aspect : 11.6);
      },
    );
    return stage.dispose;
  } catch (error) {
    stage.dispose();
    throw error;
  }
}
