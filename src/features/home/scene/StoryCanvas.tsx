"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createAssets, type Assets } from "./assets";
import { clamp, ease, overshoot, stageAt } from "./timeline";

type Props = {
  progress: MutableRefObject<number>;
  active: boolean;
  paused: boolean;
  onReady: () => void;
  onTooSlow: () => void;
};

const MAX_DPR = 1.5;
const BAR_HEIGHTS = [0.55, 0.85, 1.15, 1.6, 2.1];
const WALLS = [
  { size: "front", position: [0, 0, 0.7] },
  { size: "front", position: [0, 0, -0.7] },
  { size: "side", position: [-1, 0, 0] },
  { size: "side", position: [1, 0, 0] },
] as const;
const PEOPLE = [
  { x: -0.55, z: 0, s: 1, tone: "teal" },
  { x: 0.2, z: 0, s: 0.93, tone: "aqua" },
  { x: -0.2, z: 0.4, s: 0.6, tone: "gold" },
  { x: 0.68, z: 0.2, s: 0.55, tone: "teal" },
] as const;
const ORBITERS = 9;

/** Frame-rate independent approach towards a target. */
const damp = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt));

function Rupee({ assets }: { assets: Assets }) {
  const { coin, rim, symbol, gold, goldLight } = assets;
  return (
    <>
      <mesh geometry={coin} material={gold} rotation-x={Math.PI / 2} />
      {[1, -1].map((side) => (
        <group key={side} rotation-y={side === 1 ? 0 : Math.PI}>
          <mesh geometry={rim} material={goldLight} position-z={0.09} />
          <mesh geometry={symbol} material={goldLight} position-z={0.08} />
        </group>
      ))}
    </>
  );
}

function World({ progress, paused, onReady, onTooSlow }: Omit<Props, "active">) {
  const { gl, scene, camera, size, setDpr } = useThree();
  const assets = useMemo(() => createAssets(), []);

  const hero = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const orbiters = useRef<THREE.InstancedMesh>(null);
  const house = useRef<THREE.Group>(null);
  const walls = useRef<(THREE.Group | null)[]>([]);
  const details = useRef<THREE.Group>(null);
  const roof = useRef<THREE.Group>(null);
  const chart = useRef<THREE.Group>(null);
  const bars = useRef<(THREE.Group | null)[]>([]);
  const cover = useRef<THREE.Group>(null);
  const people = useRef<(THREE.Group | null)[]>([]);
  const shield = useRef<(THREE.Group | null)[]>([]);

  const state = useRef({ progress: progress.current, time: 0, angle: 0, frames: 0, slow: 0, dpr: Math.min(window.devicePixelRatio, MAX_DPR) });
  const scratch = useMemo(
    () => ({ object: new THREE.Object3D(), point: new THREE.Vector3(), from: new THREE.Vector3(), to: new THREE.Vector3() }),
    [],
  );

  // Reflections for the metals, generated in code so there is no HDR download.
  useLayoutEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = 0.7;
    return () => {
      scene.environment = null;
      target.dispose();
      generator.dispose();
      room.dispose();
    };
  }, [gl, scene]);

  // Compile every shader before the canvas is shown, so scrolling never stalls on one.
  useEffect(() => {
    let live = true;
    gl.compileAsync(scene, camera).then(() => live && onReady());
    return () => {
      live = false;
    };
  }, [gl, scene, camera, onReady]);

  useEffect(() => () => assets.dispose(), [assets]);

  // Fit the whole composition into whatever box the layout gives the canvas.
  useLayoutEffect(() => {
    const perspective = camera as THREE.PerspectiveCamera;
    const half = Math.tan(THREE.MathUtils.degToRad(perspective.fov / 2));
    const distance = Math.max(2 / half, 2.4 / (half * (size.width / size.height)));
    perspective.position.set(0, distance * 0.14, distance);
    perspective.lookAt(0, -0.05, 0);
  }, [camera, size]);

  useFrame((_, delta) => {
    const s = state.current;
    const dt = Math.min(delta, 0.05);
    if (!paused) s.time += dt;
    s.progress = damp(s.progress, progress.current, 7, dt);
    /** Raw scroll position in chapters (0..4): keeps things turning even while a scene holds. */
    const scroll = s.progress * 4;
    const stage = stageAt(s.progress);
    const finale = clamp(stage - 3);
    const t = s.time;

    // Lower the resolution if frames are consistently slow; if that is not enough, keep the poster.
    s.frames += 1;
    s.slow += delta > 1 / 45 ? 1 : 0;
    if (s.frames === 60) {
      if (s.slow > 30 && s.dpr > 0.75) setDpr((s.dpr -= 0.25));
      else if (s.slow > 45) onTooSlow();
      s.frames = 0;
      s.slow = 0;
    }

    /** Where model k sits: building in the middle, leaving, or orbiting in the finale. */
    const place = (group: THREE.Group | null, k: 1 | 2 | 3) => {
      if (!group) return 0;
      const build = clamp((stage - (k - 1) - 0.2) / 0.8);
      const leave = k < 3 ? clamp((stage - k) * 2) : 0;
      const around = -Math.PI / 2 + ((k - 1) * Math.PI * 2) / 3 + t * 0.18 + Math.PI / 3;
      const orbit = scratch.to.set(Math.cos(around) * 1.75, Math.sin(around) * 1.15, Math.sin(around) * 0.4);
      let scale = build > 0 ? 1 - leave : 0;
      group.position.set(0, -leave * 1.2, 0);
      if (k < 3 && finale > 0) {
        scale = finale * 0.38;
        group.position.copy(orbit);
      } else if (k === 3 && finale > 0) {
        scale = 1 - finale * 0.62;
        group.position.lerp(orbit, finale);
      }
      group.scale.setScalar(Math.max(scale, 0.0001));
      group.rotation.y = (scroll - k) * 0.7 * (1 - finale);
      group.visible = scale > 0.001;
      return finale > 0 ? 1 : build;
    };

    // Loans: walls rise one by one, then the roof drops into place.
    const home = place(house.current, 1);
    walls.current.forEach((wall, i) => wall?.scale.setY(Math.max(0.001, ease(clamp(home * 2.4 - i * 0.22)))));
    details.current?.scale.setScalar(Math.max(0.001, overshoot(clamp((home - 0.55) / 0.2))));
    if (roof.current) {
      const drop = clamp((home - 0.55) / 0.45);
      roof.current.visible = drop > 0;
      roof.current.position.y = (1 - overshoot(drop)) * 2.2;
    }

    // Investments: bars grow one by one, then the gold line draws itself.
    const growth = place(chart.current, 2);
    bars.current.forEach((bar, i) => bar?.scale.setY(Math.max(0.001, ease(clamp(growth * 2 - i * 0.22)))));
    const line = clamp((growth - 0.35) / 0.65);
    assets.line.setDrawRange(0, Math.floor(line * assets.lineSegments) * assets.lineStride);

    // Insurance: the family appears, then the shield closes over them.
    const family = place(cover.current, 3);
    people.current.forEach((person, i) => {
      if (person) person.scale.setScalar(Math.max(0.001, overshoot(clamp(family * 2.4 - i * 0.25)) * PEOPLE[i].s));
    });
    const close = ease(clamp((family - 0.45) / 0.55));
    shield.current.forEach((half, i) => {
      if (!half) return;
      const side = i === 0 ? -1 : 1;
      half.visible = close > 0;
      half.position.x = side * (1 - close) * 2.4;
      half.rotation.y = side * (1 - close) * 1.1;
    });

    // The one rupee travels from scene to scene.
    const i = Math.min(3, Math.floor(stage));
    const f = stage - i;
    const spot = (index: number, into: THREE.Vector3) => {
      switch (index) {
        case 1:
          return into.set(1.45, -0.75, 1.2);
        case 2:
          return assets.curve.getPointAt(line, into).add(scratch.point.set(0, 0.12, 0.1));
        case 3:
          return into.set(0, 0.92, 1.05);
        default:
          return into.set(0, 0, 0);
      }
    };
    const scales = [1.2, 0.36, 0.3, 0.34, 0.72];
    if (hero.current) {
      spot(i, scratch.from);
      spot(i + 1, scratch.to);
      hero.current.position.lerpVectors(scratch.from, scratch.to, f);
      hero.current.position.y += Math.sin(f * Math.PI) * 0.7 + Math.sin(t * 1.3) * 0.04;
      hero.current.scale.setScalar(THREE.MathUtils.lerp(scales[i], scales[i + 1], f));
    }
    const centre = Math.max(clamp(1 - stage), finale);
    if (spin.current) {
      // Idles at the start and the finale, and flips once on every move between scenes.
      if (centre > 0.5) s.angle += (paused ? 0 : dt) * 0.9 * centre;
      else s.angle = damp(s.angle, Math.round(s.angle / (Math.PI * 2)) * Math.PI * 2, 5, dt);
      spin.current.rotation.y = s.angle + stage * Math.PI * 2 + Math.sin(t * 1.1) * 0.25 * (1 - centre);
    }

    const ring = orbiters.current;
    if (ring) {
      ring.visible = centre > 0.01;
      for (let n = 0; n < ORBITERS; n++) {
        const a = (n / ORBITERS) * Math.PI * 2 + t * 0.35 + scroll * 1.6;
        const radius = 1.75 + (n % 3) * 0.16;
        const o = scratch.object;
        o.position.set(Math.cos(a) * radius, Math.sin(a) * radius * 0.34 + Math.cos(a) * 0.28, Math.sin(a) * radius * 0.7);
        o.rotation.set(Math.PI / 2, 0, a + t);
        o.scale.setScalar((0.1 + (n % 3) * 0.035) * centre);
        o.updateMatrix();
        ring.setMatrixAt(n, o.matrix);
      }
      ring.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} color="#ffe6b0" />
      <directionalLight position={[-4, 1, -2]} intensity={1.2} color="#3fd8c8" />

      <group ref={hero}>
        <group ref={spin}>
          <Rupee assets={assets} />
        </group>
      </group>
      <instancedMesh ref={orbiters} args={[assets.coin, assets.gold, ORBITERS]} frustumCulled={false} />

      <group ref={house}>
        <group rotation-y={-0.5}>
          <mesh geometry={assets.plinth} material={assets.teal} position-y={-1.17} />
          {WALLS.map((wall, i) => (
            <group key={i} position={[wall.position[0], -1.1, wall.position[2]]} ref={(el) => void (walls.current[i] = el)}>
              <mesh geometry={assets.wall[wall.size]} material={assets.glass} position-y={0.6} />
              <lineSegments geometry={assets.wallEdges[wall.size]} material={assets.edge} position-y={0.6} />
            </group>
          ))}
          <group ref={details} position={[0, -0.75, 0.74]}>
            <mesh geometry={assets.door} material={assets.gold} position-x={-0.42} />
            <mesh geometry={assets.window} material={assets.glow} position={[0.22, 0.35, 0]} />
            <mesh geometry={assets.window} material={assets.glow} position={[0.68, 0.35, 0]} />
          </group>
          <group ref={roof}>
            <mesh geometry={assets.roof} material={assets.tealGlossy} position-y={0.52} rotation-y={Math.PI / 4} />
            <lineSegments geometry={assets.roofEdges} material={assets.goldEdge} position-y={0.52} rotation-y={Math.PI / 4} />
          </group>
        </group>
      </group>

      <group ref={chart}>
        <mesh geometry={assets.plinth} material={assets.teal} position-y={-1.17} scale={[1.2, 0.6, 0.5]} />
        {BAR_HEIGHTS.map((h, i) => (
          <group key={h} position={[-1.2 + i * 0.6, -1.1, 0]} ref={(el) => void (bars.current[i] = el)}>
            <mesh geometry={assets.bar} material={i % 2 ? assets.aqua : assets.tealGlossy} scale-y={h} />
          </group>
        ))}
        <mesh geometry={assets.line} material={assets.goldGlow} />
      </group>

      <group ref={cover}>
        <mesh geometry={assets.plinth} material={assets.teal} position-y={-1.17} scale={[0.85, 0.7, 0.8]} />
        {PEOPLE.map((p, i) => (
          <group key={i} position={[p.x, -1.1, p.z]} ref={(el) => void (people.current[i] = el)}>
            <mesh geometry={assets.body} material={p.tone === "gold" ? assets.gold : p.tone === "aqua" ? assets.aqua : assets.tealGlossy} position-y={0.48} />
            <mesh geometry={assets.head} material={assets.goldLight} position-y={1.04} />
          </group>
        ))}
        {[-1, 1].map((side, i) => (
          <group key={side} ref={(el) => void (shield.current[i] = el)}>
            <group position={[0, -0.05, 0.78]} scale-x={side}>
              <mesh geometry={assets.shield} material={assets.shieldGlass} />
              <lineLoop geometry={assets.shieldOutline} material={assets.goldEdge} />
            </group>
          </group>
        ))}
      </group>
    </>
  );
}

export default function StoryCanvas({ active, ...props }: Props) {
  return (
    <Canvas
      dpr={[1, MAX_DPR]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 32, position: [0, 1, 8] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <World {...props} />
    </Canvas>
  );
}
