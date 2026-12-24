"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { loadOpening, loadWorld, type WorldAssets } from "./assets";
import { blendAtmosphere, createAtmosphere, type Atmosphere } from "./atmosphere";
import { clamp, range, smooth, stageAt, type Clock } from "./clock";
import { Coin } from "./Coin";
import { Family } from "./Family";
import { House } from "./House";
import { Island } from "./Island";
import { Lanterns } from "./Lanterns";
import { createMaterials } from "./materials";
import { Plants } from "./Plants";
import { LampLight, Props as Things } from "./Props";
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
  { from: [0, 2.3, 9.5], to: [0, 1.85, 0] },
  { from: [3.8, 3.6, 11.5], to: [-0.9, 1.15, 0] },
  { from: [-4.6, 4.6, 14.5], to: [0, 1.35, 0] },
  { from: [1.5, 4.8, 21], to: [0, 2.5, 0] },
  { from: [7.5, 5, 17], to: [0, 1.8, 0] },
] as const;
const froms = SHOTS.map((s) => new THREE.Vector3(...s.from));
const tos = SHOTS.map((s) => new THREE.Vector3(...s.to));
const UP = new THREE.Vector3(0, 1, 0);

/**
 * Draws one throwaway pixel with everything switched on, so shaders, shadows and textures are all
 * prepared while loading rather than the first time each thing scrolls into the story.
 */
function rehearse(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
  const hidden: THREE.Object3D[] = [];
  const culled: THREE.Object3D[] = [];
  scene.traverse((object) => {
    if (!object.visible) {
      hidden.push(object);
      object.visible = true;
    }
    if (object.frustumCulled) {
      culled.push(object);
      object.frustumCulled = false;
    }
  });
  gl.setScissorTest(true);
  gl.setScissor(0, 0, 1, 1);
  gl.shadowMap.needsUpdate = true;
  gl.render(scene, camera);
  gl.setScissorTest(false);
  hidden.forEach((object) => (object.visible = false));
  culled.forEach((object) => (object.frustumCulled = true));
}

/** Drives the clock, camera, light and weather from the scroll position, once per frame. */
function Rig({ clock, atmosphere, progress, paused, loaded, onTooSlow }: { clock: Clock; atmosphere: Atmosphere; loaded: boolean } & Pick<Props, "progress" | "paused" | "onTooSlow">) {
  const { gl, scene, camera, size, setDpr } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.HemisphereLight>(null);
  const pointer = useRef(0);
  const touch = useRef({ x: 0, y: 0, moved: false, slot: 0 });
  const water = useMemo(() => ({ ray: new THREE.Raycaster(), plane: new THREE.Plane(UP, 0), ndc: new THREE.Vector2(), hit: new THREE.Vector3(), last: new THREE.Vector3() }), []);
  const health = useRef({ frames: 0, slow: 0, dpr: Math.min(window.devicePixelRatio, MAX_DPR) });
  const scratch = useMemo(() => ({ eye: new THREE.Vector3(), look: new THREE.Vector3(), yaw: 0 }), []);
  // reflections and fill light come from the same skies you see
  const environments = useRef(new Map<THREE.Texture, THREE.Texture>());
  const generator = useMemo(() => new THREE.PMREMGenerator(gl), [gl]);
  const environmentFor = (sky: THREE.Texture) => {
    let environment = environments.current.get(sky);
    if (!environment) {
      environment = generator.fromEquirectangular(sky).texture;
      environments.current.set(sky, environment);
    }
    return environment;
  };
  const warmed = useRef(0);
  const shadow = useRef({ stage: -1, frames: 0 });

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current = e.clientX / window.innerWidth - 0.5;
      Object.assign(touch.current, { x: e.clientX, y: e.clientY, moved: true });
    };
    window.addEventListener("pointermove", move, { passive: true });
    gl.shadowMap.autoUpdate = false;
    const made = environments.current;
    return () => {
      window.removeEventListener("pointermove", move);
      made.forEach((t) => t.dispose());
      made.clear();
      generator.dispose();
      scene.environment = null;
    };
  }, [generator, gl, scene]);

  // Keep the subject clear of the words: to the right on wide screens, above them on tall ones.
  useEffect(() => {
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
    clock.progress += (progress.current - clock.progress) * (1 - Math.exp(-4.2 * dt));
    clock.s = stageAt(clock.progress);

    blendAtmosphere(atmosphere, clock.s);
    atmosphere.uTime.value = clock.t;
    atmosphere.uRipple.value = range(clock.s, 0.33, 0.95);
    atmosphere.uLand.value = range(clock.s, 0.45, 0.92);
    const storm = atmosphere.uStorm.value;
    const strike = Math.max(0, Math.sin(clock.t * 1.7) * Math.sin(clock.t * 2.9) - 0.88) * 8;
    atmosphere.uFlash.value = storm > 0.7 ? strike * (0.5 + 0.5 * Math.sin(clock.t * 47)) : 0;

    // the reflections switch sky halfway between beats: fade them out to the sky light and back
    const swap = smooth(clamp(Math.abs((clock.s % 1) - 0.5) * 3));
    const reflections = 0.15 + 0.85 * swap;
    const source = atmosphere.skies[atmosphere.lightSky] ?? atmosphere.skies[0];
    if (source) {
      scene.environment = environmentFor(source);
      scene.environmentRotation.y = -atmosphere.lightOffset * Math.PI * 2 + Math.PI / 2;
      scene.environmentIntensity = atmosphere.envPower * reflections + atmosphere.uFlash.value;
    }
    gl.toneMappingExposure = atmosphere.exposure;

    if (sun.current) {
      sun.current.position.copy(atmosphere.uSunDir.value).multiplyScalar(22);
      sun.current.color.copy(atmosphere.uSunColor.value);
      sun.current.intensity = atmosphere.sunPower + atmosphere.uFlash.value * 4;
    }

    // skylight from above, warm bounce from the sand
    if (fill.current) fill.current.intensity = 1.5 - atmosphere.uNight.value * 1.05 + atmosphere.envPower * (1 - reflections) * 1.6;

    const i = Math.min(SHOTS.length - 2, Math.floor(clock.s));
    const f = clock.s - i;
    scratch.eye.lerpVectors(froms[i], froms[i + 1], f);
    scratch.look.lerpVectors(tos[i], tos[i + 1], f);
    // portrait screens step back so the island fits
    const distance = THREE.MathUtils.clamp(1.2 / (size.width / size.height), 1, 1.9);
    scratch.eye.sub(scratch.look).multiplyScalar(distance);
    // every bit of scroll turns the world a little, even while a beat rests
    const yaw = (clock.progress * 4 - clock.s) * 0.22 + pointer.current * 0.08 + Math.sin(clock.t * 0.12) * 0.03;
    scratch.yaw += (yaw - scratch.yaw) * (1 - Math.exp(-4 * dt));
    scratch.eye.applyAxisAngle(UP, scratch.yaw);
    camera.position.copy(scratch.look).add(scratch.eye);
    camera.lookAt(scratch.look);

    // one sky per frame while loading, then a rehearsal of the whole scene
    if (loaded && warmed.current <= atmosphere.skies.length) {
      const next = atmosphere.skies[warmed.current];
      if (next) {
        gl.initTexture(next);
        environmentFor(next);
      } else rehearse(gl, scene, camera);
      warmed.current += 1;
    }

    // shadows are costly: redraw them when the story moves, and now and then for the breeze
    const sh = shadow.current;
    sh.frames += 1;
    if (Math.abs(clock.s - sh.stage) > 0.001 || sh.frames > 20) {
      gl.shadowMap.needsUpdate = true;
      sh.stage = clock.s;
      sh.frames = 0;
    }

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

  const map = size.width < 800 ? 1024 : 2048;
  return (
    <>
      <hemisphereLight ref={fill} color="#cfe0ff" groundColor="#8a6a48" />
      <directionalLight
      ref={sun}
      castShadow
      shadow-mapSize={[map, map]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.035}
      shadow-radius={4}
      shadow-camera-left={-9}
      shadow-camera-right={9}
      shadow-camera-top={9}
      shadow-camera-bottom={-9}
      shadow-camera-near={6}
      shadow-camera-far={42}
    />
    </>
  );
}

/** The island and everything on it, added once its pictures have arrived and its shaders are built. */
function Land({ assets, clock, atmosphere }: { assets: WorldAssets; clock: Clock; atmosphere: Atmosphere }) {
  const materials = useMemo(() => createMaterials(assets), [assets]);
  const sparse = useThree((state) => state.size.width < 800);

  useEffect(() => () => Object.values(materials).forEach((m) => m.dispose()), [materials]);

  useFrame(() => {
    const night = atmosphere.uNight.value;
    materials.lamp.emissiveIntensity = 0.3 + night * 2.6;
    materials.glass.emissiveIntensity = night * 1.6;
  });

  return (
    <Island clock={clock} materials={materials}>
      <House clock={clock} materials={materials} />
      <Things clock={clock} materials={materials} />
      <Plants clock={clock} atmosphere={atmosphere} atlas={assets.plants} sparse={sparse} />
      <Family clock={clock} map={assets.family} />
    </Island>
  );
}

function World({ progress, paused, onReady, onTooSlow }: Omit<Props, "active">) {
  const { gl, scene, camera } = useThree();
  const atmosphere = useMemo(createAtmosphere, []);
  const clock = useMemo<Clock>(() => ({ progress: progress.current, s: stageAt(progress.current), t: 0, dt: 0 }), [progress]);
  const [open, setOpen] = useState(false);
  const [assets, setAssets] = useState<WorldAssets | null>(null);

  // the sky and sea first, then the rest
  useEffect(() => {
    let live = true;
    const textures: THREE.Texture[] = [];
    (async () => {
      const first = await loadOpening();
      if (!live) return;
      textures.push(first.dawn, first.sea);
      atmosphere.skies = [first.dawn];
      atmosphere.uSea.value = first.sea;
      setOpen(true);
      const rest = await loadWorld();
      if (!live) return;
      textures.push(...Object.values(rest));
      atmosphere.skies = [first.dawn, rest.day, rest.gold, rest.storm];
      setAssets(rest);
    })().catch(() => live && onTooSlow());
    return () => {
      live = false;
      textures.forEach((t) => t.dispose());
    };
  }, [atmosphere, onTooSlow]);

  // Compile every shader before it is first seen, so scrolling never stalls on one.
  useEffect(() => {
    if (!open) return;
    let live = true;
    blendAtmosphere(atmosphere, clock.s);
    gl.compileAsync(scene, camera).then(() => live && onReady());
    return () => {
      live = false;
    };
  }, [open, assets, atmosphere, clock, gl, scene, camera, onReady]);

  return (
    <>
      <Rig clock={clock} atmosphere={atmosphere} progress={progress} paused={paused} loaded={assets !== null} onTooSlow={onTooSlow} />
      {open && (
        <>
          <Sky atmosphere={atmosphere} />
          <Water atmosphere={atmosphere} />
          <Coin clock={clock} atmosphere={atmosphere} landed={assets !== null} />
          <LampLight clock={clock} atmosphere={atmosphere} />
          <Weather clock={clock} atmosphere={atmosphere} />
          <Lanterns clock={clock} atmosphere={atmosphere} />
        </>
      )}
      {assets && <Land assets={assets} clock={clock} atmosphere={atmosphere} />}
    </>
  );
}

export default function WorldCanvas({ active, ...props }: Props) {
  return (
    <Canvas
      shadows="soft"
      dpr={[1, MAX_DPR]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 36, near: 0.1, far: 900, position: [0, 2.3, 9.5] }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
    >
      <World {...props} />
    </Canvas>
  );
}
