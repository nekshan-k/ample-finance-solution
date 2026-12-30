"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { createAtmosphere, type Atmosphere } from "./atmosphere";
import { clamp, stageAt, type Clock } from "./clock";
import { Globe } from "./Globe";
import { GroundFog } from "./GroundFog";
import { LightBeams } from "./LightBeams";
import { Pathway } from "./Pathway";
import { Particles } from "./Particles";
import { Sky } from "./Sky";

type Props = {
  progress: MutableRefObject<number>;
  active: boolean;
  paused: boolean;
  onReady: () => void;
  onTooSlow: () => void;
};

const MAX_DPR = 1.5;
const UP = new THREE.Vector3(0, 1, 0);

const SHOTS = [
  { from: [0, 16, 32], to: [0, 6, 0] },        // wide aerial city approach
  { from: [8, 9, 6], to: [-2, 5, -6] },          // globe reveal — higher, more dramatic
  { from: [-10, 7, -14], to: [4, 2.5, -22] },    // residential (loans) — sweeping
  { from: [14, 14, -30], to: [0, 4, -40] },       // financial district — high aerial
  { from: [-8, 5, -46], to: [2, 2, -52] },        // home (insurance) — intimate
  { from: [0, 42, -22], to: [0, 0, -22] },        // aerial overview — higher for panorama
] as const;

const froms = SHOTS.map((s) => new THREE.Vector3(...s.from));
const tos = SHOTS.map((s) => new THREE.Vector3(...s.to));

function Rig({ clock, atmosphere, progress, paused, onTooSlow }: { clock: Clock; atmosphere: Atmosphere } & Pick<Props, "progress" | "paused" | "onTooSlow">) {
  const { camera, size, setDpr } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const scratch = useMemo(() => ({ eye: new THREE.Vector3(), look: new THREE.Vector3(), yaw: 0, pitch: 0 }), []);
  const health = useRef({ frames: 0, slow: 0, dpr: Math.min(window.devicePixelRatio, MAX_DPR) });

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current.x = e.clientX / window.innerWidth - 0.5;
      pointer.current.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    const view = camera as THREE.PerspectiveCamera;
    const { width, height } = size;
    const wide = width > height * 1.05;
    view.fov = wide ? 34 : 48;
    view.setViewOffset(width, height, wide ? -width * 0.17 : 0, wide ? 0 : height * 0.17, width, height);
  }, [camera, size]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    clock.dt = paused ? 0 : dt;
    clock.t += clock.dt;
    clock.progress += (progress.current - clock.progress) * (1 - Math.exp(-4.2 * dt));
    clock.s = stageAt(clock.progress);

    atmosphere.uTime.value = clock.t;
    atmosphere.uStage.value = clock.s;

    const i = Math.min(SHOTS.length - 2, Math.floor(clock.s));
    const f = clock.s - i;
    scratch.eye.lerpVectors(froms[i], froms[i + 1], f);
    scratch.look.lerpVectors(tos[i], tos[i + 1], f);
    const distance = THREE.MathUtils.clamp(1.2 / (size.width / size.height), 1, 1.9);
    scratch.eye.sub(scratch.look).multiplyScalar(distance);

    // pointer-driven parallax: subtle yaw and pitch
    const targetYaw = (clock.progress * 5 - clock.s) * 0.16 + pointer.current.x * 0.08 + Math.sin(clock.t * 0.08) * 0.025;
    const targetPitch = pointer.current.y * 0.03;
    scratch.yaw += (targetYaw - scratch.yaw) * (1 - Math.exp(-3.5 * dt));
    scratch.pitch += (targetPitch - scratch.pitch) * (1 - Math.exp(-3.5 * dt));
    scratch.eye.applyAxisAngle(UP, scratch.yaw);
    scratch.eye.y += scratch.pitch * 2;

    camera.position.copy(scratch.look).add(scratch.eye);
    camera.lookAt(scratch.look);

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
      <ambientLight intensity={0.12} color="#8095c0" />
      <directionalLight position={[10, 24, 8]} intensity={0.4} color="#D6B77B" />
      <directionalLight position={[-8, 16, -20]} intensity={0.15} color="#4060a0" />
      <pointLight position={[0, 3, -52]} intensity={0.6} color="#D6B77B" distance={20} decay={2} />
    </>
  );
}

function World({ progress, paused, onReady, onTooSlow }: Omit<Props, "active">) {
  const { gl, scene, camera } = useThree();
  const atmosphere = useMemo(createAtmosphere, []);
  const clock = useMemo<Clock>(() => ({ progress: progress.current, s: stageAt(progress.current), t: 0, dt: 0 }), [progress]);

  useEffect(() => {
    let live = true;
    gl.compileAsync(scene, camera).then(() => live && onReady());
    return () => { live = false; };
  }, [gl, scene, camera, onReady]);

  return (
    <>
      <Rig clock={clock} atmosphere={atmosphere} progress={progress} paused={paused} onTooSlow={onTooSlow} />
      <Sky atmosphere={atmosphere} />
      <GroundFog atmosphere={atmosphere} />
      <Globe clock={clock} atmosphere={atmosphere} />
      <Pathway clock={clock} atmosphere={atmosphere} />
      <LightBeams atmosphere={atmosphere} clock={clock} />
      <Particles clock={clock} atmosphere={atmosphere} />
    </>
  );
}

export default function WorldCanvas({ active, ...props }: Props) {
  return (
    <Canvas
      dpr={[1, MAX_DPR]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 34, near: 0.1, far: 600, position: [0, 16, 32] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
    >
      <World {...props} />
    </Canvas>
  );
}
