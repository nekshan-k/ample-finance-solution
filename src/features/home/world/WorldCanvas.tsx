"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { blendAtmosphere, createAtmosphere, type Atmosphere } from "./atmosphere";
import { range, stageAt, type Clock } from "./clock";
import { Coin } from "./Coin";
import { Details } from "./Details";
import { Family } from "./Family";
import { Growth } from "./Growth";
import { House } from "./House";
import { Island } from "./Island";
import { Lanterns } from "./Lanterns";
import { createMaterials } from "./materials";
import { Sky } from "./Sky";
import { Water } from "./Water";
import { Weather } from "./Weather";

type Props = {
  progress: MutableRefObject<number>;
  active: boolean;
  paused: boolean;
  onReady: () => void;
  onTooSlow: () => void;
};

const MAX_DPR = 1.5;

/* One camera position and target per beat; the journey between them is continuous. */
const SHOTS = [
  { from: [0, 2.3, 9.5], to: [0, 1.75, 0] },
  { from: [3.4, 4.6, 11.5], to: [-0.9, 0.7, 0] },
  { from: [-3.6, 6.4, 13], to: [0.2, 0.9, 0] },
  { from: [1.5, 6.2, 21], to: [0, 2.4, 0] },
  { from: [8.5, 8.2, 17], to: [0, 1.7, 0] },
] as const;
const froms = SHOTS.map((s) => new THREE.Vector3(...s.from));
const tos = SHOTS.map((s) => new THREE.Vector3(...s.to));
const UP = new THREE.Vector3(0, 1, 0);

/** Drives the clock, camera, light and weather from the scroll position, once per frame. */
function Rig({ clock, atmosphere, progress, paused, onTooSlow }: { clock: Clock; atmosphere: Atmosphere } & Pick<Props, "progress" | "paused" | "onTooSlow">) {
  const { camera, size, setDpr } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemisphere = useRef<THREE.HemisphereLight>(null);
  const pointer = useRef(0);
  const touch = useRef({ x: 0, y: 0, moved: false, slot: 0 });
  const water = useMemo(() => ({ ray: new THREE.Raycaster(), plane: new THREE.Plane(UP, 0), ndc: new THREE.Vector2(), hit: new THREE.Vector3(), last: new THREE.Vector3() }), []);
  const health = useRef({ frames: 0, slow: 0, dpr: Math.min(window.devicePixelRatio, MAX_DPR) });
  const scratch = useMemo(() => ({ eye: new THREE.Vector3(), look: new THREE.Vector3(), yaw: 0 }), []);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current = e.clientX / window.innerWidth - 0.5;
      Object.assign(touch.current, { x: e.clientX, y: e.clientY, moved: true });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // Keep the subject clear of the words: to the right on wide screens, above them on tall ones.
  useLayoutEffect(() => {
    const view = camera as THREE.PerspectiveCamera;
    const { width, height } = size;
    const wide = width > height * 1.05;
    view.fov = wide ? 36 : 50;
    view.setViewOffset(width, height, wide ? -width * 0.17 : 0, wide ? 0 : height * 0.17, width, height);
  }, [camera, size]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    clock.dt = paused ? 0 : dt;
    clock.t += clock.dt;
    // frame-rate independent smoothing, so wheel steps become one glide
    clock.progress += (progress.current - clock.progress) * (1 - Math.exp(-5.5 * dt));
    clock.s = stageAt(clock.progress);

    blendAtmosphere(atmosphere, clock.s);
    atmosphere.uTime.value = clock.t;
    atmosphere.uRipple.value = range(clock.s, 0.33, 0.95);
    atmosphere.uLand.value = range(clock.s, 0.45, 0.92);
    const storm = atmosphere.uStorm.value;
    const strike = Math.max(0, Math.sin(clock.t * 1.7) * Math.sin(clock.t * 2.9) - 0.88) * 8;
    atmosphere.uFlash.value = storm > 0.7 ? strike * (0.5 + 0.5 * Math.sin(clock.t * 47)) : 0;

    if (sun.current) {
      sun.current.position.copy(atmosphere.uSunDir.value).multiplyScalar(20).add(UP);
      sun.current.position.z += 14; // light the faces we can see
      sun.current.color.copy(atmosphere.uSunColor.value);
      sun.current.intensity = atmosphere.uLight.value + atmosphere.uFlash.value * 3;
    }
    if (hemisphere.current) {
      hemisphere.current.color.copy(atmosphere.uHorizon.value);
      hemisphere.current.intensity = atmosphere.uSkylight.value;
    }

    const i = Math.min(SHOTS.length - 2, Math.floor(clock.s));
    const f = clock.s - i;
    scratch.eye.lerpVectors(froms[i], froms[i + 1], f);
    scratch.look.lerpVectors(tos[i], tos[i + 1], f);
    // portrait screens step back so the island fits
    const aspect = size.width / size.height;
    const distance = THREE.MathUtils.clamp(1.2 / aspect, 1, 1.9);
    scratch.eye.sub(scratch.look).multiplyScalar(distance);
    // every bit of scroll turns the world a little, even while a beat rests
    const yaw = (clock.progress * 4 - clock.s) * 0.22 + pointer.current * 0.08 + Math.sin(clock.t * 0.12) * 0.03;
    scratch.yaw += (yaw - scratch.yaw) * (1 - Math.exp(-4 * dt));
    scratch.eye.applyAxisAngle(UP, scratch.yaw);
    camera.position.copy(scratch.look).add(scratch.eye);
    camera.lookAt(scratch.look);

    // drop a ripple where the mouse crosses the water
    const m = touch.current;
    if (m.moved && !paused) {
      m.moved = false;
      camera.updateMatrixWorld();
      water.ray.setFromCamera(water.ndc.set((m.x / size.width) * 2 - 1, 1 - (m.y / size.height) * 2), camera);
      if (water.ray.ray.intersectPlane(water.plane, water.hit) && water.hit.distanceTo(water.last) > 0.7) {
        water.last.copy(water.hit);
        atmosphere.uWake.value[m.slot].set(water.hit.x, water.hit.z, clock.t);
        m.slot = (m.slot + 1) % atmosphere.uWake.value.length;
      }
    }

    // lower the resolution if frames are consistently slow; if that is not enough, keep the stills
    const h = health.current;
    h.frames += 1;
    h.slow += delta > 1 / 45 ? 1 : 0;
    if (h.frames === 60) {
      if (h.slow > 30 && h.dpr > 0.75) setDpr((h.dpr -= 0.25));
      else if (h.slow > 45) onTooSlow();
      h.frames = 0;
      h.slow = 0;
    }
  }, -1);

  return (
    <>
      <hemisphereLight ref={hemisphere} groundColor="#12332e" />
      <directionalLight ref={sun} />
    </>
  );
}

function World({ progress, paused, onReady, onTooSlow }: Omit<Props, "active">) {
  const { gl, scene, camera } = useThree();
  const atmosphere = useMemo(createAtmosphere, []);
  const materials = useMemo(createMaterials, []);
  const clock = useMemo<Clock>(() => ({ progress: progress.current, s: stageAt(progress.current), t: 0, dt: 0 }), [progress]);

  // Reflections for the gold, generated in code so there is no HDR download.
  useLayoutEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.04);
    for (const material of [materials.gold, materials.paleGold]) material.envMap = target.texture;
    return () => {
      target.dispose();
      generator.dispose();
      room.dispose();
    };
  }, [gl, materials]);

  // Compile every shader before the canvas is shown, so scrolling never stalls on one.
  useEffect(() => {
    let live = true;
    gl.compileAsync(scene, camera).then(() => live && onReady());
    return () => {
      live = false;
    };
  }, [gl, scene, camera, onReady]);

  useEffect(() => () => Object.values(materials).forEach((m) => m.dispose()), [materials]);

  const glow = materials.glow;
  useFrame(() => {
    glow.emissiveIntensity = 0.35 + atmosphere.uNight.value * 1.9;
  });

  return (
    <>
      <Rig clock={clock} atmosphere={atmosphere} progress={progress} paused={paused} onTooSlow={onTooSlow} />
      <Sky atmosphere={atmosphere} />
      <Water atmosphere={atmosphere} />
      <Island clock={clock} materials={materials}>
        <House clock={clock} materials={materials} />
        <Details clock={clock} materials={materials} />
        <Growth clock={clock} materials={materials} />
        <Family clock={clock} materials={materials} />
      </Island>
      <Weather clock={clock} atmosphere={atmosphere} />
      <Coin clock={clock} materials={materials} atmosphere={atmosphere} />
      <Lanterns clock={clock} atmosphere={atmosphere} />
    </>
  );
}

export default function WorldCanvas({ active, ...props }: Props) {
  return (
    <Canvas
      dpr={[1, MAX_DPR]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 36, near: 0.1, far: 900, position: [0, 2.3, 9.5] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <World {...props} />
    </Canvas>
  );
}
