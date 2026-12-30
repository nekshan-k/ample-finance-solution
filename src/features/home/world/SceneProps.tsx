import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Atmosphere } from "./atmosphere";
import type { Clock } from "./clock";
import { range, seeded, smooth } from "./clock";

/* ═══════════════════════════════════════════
   INVESTMENT SCENE: holographic data panels
   ═══════════════════════════════════════════ */

const panelVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const panelFrag = /* glsl */ `
uniform float uTime;
uniform vec3 uGold;
uniform float uVis;
varying vec2 vUv;

float hash(float n) { return fract(sin(n) * 43758.5453); }

void main() {
  if (uVis < 0.01) discard;

  // panel border
  float bx = smoothstep(0.0, 0.02, vUv.x) * smoothstep(1.0, 0.98, vUv.x);
  float by = smoothstep(0.0, 0.02, vUv.y) * smoothstep(1.0, 0.98, vUv.y);
  float border = 1.0 - bx * by;

  // scan line
  float scan = smoothstep(0.0, 0.02, abs(fract(vUv.y * 30.0 - uTime * 0.3) - 0.5));

  // animated chart line
  float chartY = 0.3 + 0.2 * sin(vUv.x * 12.0 + uTime * 0.5) + 0.1 * sin(vUv.x * 24.0 - uTime * 0.8);
  float chart = smoothstep(0.015, 0.0, abs(vUv.y - chartY));
  // chart fill below line
  float fill = smoothstep(chartY, chartY - 0.1, vUv.y) * 0.15;

  // bar chart
  float barX = floor(vUv.x * 8.0);
  float barH = 0.15 + hash(barX * 7.1) * 0.4 + sin(uTime * 0.4 + barX) * 0.05;
  float bar = step(vUv.y, barH + 0.6) * step(0.6, vUv.y);
  float barFrame = step(0.1, fract(vUv.x * 8.0)) * step(fract(vUv.x * 8.0), 0.9);
  bar *= barFrame * 0.2;

  // grid background
  float gridX = smoothstep(0.48, 0.5, fract(vUv.x * 20.0));
  float gridY = smoothstep(0.48, 0.5, fract(vUv.y * 20.0));
  float grid = max(gridX, gridY) * 0.08;

  float content = max(max(border * 0.4, chart + fill), max(bar, grid)) + scan * 0.03;
  vec3 color = uGold;
  float alpha = content * uVis * 0.55;

  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}`;

const PANELS = [
  { pos: [-8, 8, -36] as const, rot: 0.3, w: 4, h: 3 },
  { pos: [9, 10, -38] as const, rot: -0.25, w: 3.5, h: 2.5 },
  { pos: [-3, 12, -42] as const, rot: 0.1, w: 3, h: 2 },
  { pos: [5, 6, -34] as const, rot: -0.15, w: 2.5, h: 3.5 },
];

function DataPanel({ pos, rot, w, h, atmosphere }: (typeof PANELS)[0] & { atmosphere: Atmosphere }) {
  const ref = useRef<THREE.Mesh>(null);
  const vis = useRef({ value: 0 });

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: panelVert,
        fragmentShader: panelFrag,
        uniforms: {
          ...atmosphere,
          uVis: vis.current,
        } as never,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    [atmosphere],
  );

  return (
    <mesh ref={ref} position={[...pos]} rotation-y={rot} material={material}>
      <planeGeometry args={[w, h]} />
    </mesh>
  );
}

function DataPanels({ atmosphere, clock }: { atmosphere: Atmosphere; clock: Clock }) {
  const groupRef = useRef<THREE.Group>(null);
  const visRefs = useRef<{ value: number }[]>(PANELS.map(() => ({ value: 0 })));

  useFrame(() => {
    const vis = smooth(range(clock.s, 2.6, 3.4)) * (1 - smooth(range(clock.s, 4.0, 4.5)));
    if (groupRef.current) groupRef.current.visible = vis > 0.01;
    visRefs.current.forEach((v) => { v.value = vis; });
  });

  return (
    <group ref={groupRef}>
      {PANELS.map((p, i) => (
        <DataPanel key={i} {...p} atmosphere={atmosphere} />
      ))}
    </group>
  );
}

/* ═══════════════════════════════════════════
   INSURANCE SCENE: warm floating orbs
   ═══════════════════════════════════════════ */

const ORB_COUNT = 24;

const orbVert = /* glsl */ `
uniform float uTime;
uniform float uVis;
attribute float aPhase;
attribute float aSize;
varying float vAlpha;

void main() {
  vec3 p = position;
  p.y += sin(uTime * 0.2 + aPhase * 6.28) * 0.8;
  p.x += sin(uTime * 0.15 + aPhase * 4.0) * 0.4;
  p.z += cos(uTime * 0.12 + aPhase * 5.0) * 0.3;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float dist = -mv.z;
  vAlpha = smoothstep(50.0, 5.0, dist) * uVis;
  gl_PointSize = max(2.0, aSize * (80.0 / max(1.0, dist)));
  gl_Position = projectionMatrix * mv;
}`;

const orbFrag = /* glsl */ `
uniform vec3 uGold;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float glow = exp(-d * d * 3.0);
  vec3 warmGold = uGold * 1.6 + vec3(0.1, 0.05, 0.0);
  gl_FragColor = vec4(warmGold, glow * vAlpha * 0.7);
  #include <colorspace_fragment>
}`;

function WarmOrbs({ atmosphere, clock }: { atmosphere: Atmosphere; clock: Clock }) {
  const ref = useRef<THREE.Points>(null);
  const visUniform = useRef({ value: 0 });

  const { geometry, material } = useMemo(() => {
    const rng = seeded(555);
    const pos = new Float32Array(ORB_COUNT * 3);
    const phase = new Float32Array(ORB_COUNT);
    const size = new Float32Array(ORB_COUNT);
    for (let i = 0; i < ORB_COUNT; i++) {
      pos[i * 3] = (rng() - 0.5) * 18 + 0;
      pos[i * 3 + 1] = rng() * 8 + 1;
      pos[i * 3 + 2] = rng() * -12 - 46;
      phase[i] = rng();
      size[i] = 3 + rng() * 6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: orbVert,
      fragmentShader: orbFrag,
      uniforms: {
        ...atmosphere,
        uVis: visUniform.current,
      } as never,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: geo, material: mat };
  }, [atmosphere]);

  useFrame(() => {
    const vis = smooth(range(clock.s, 3.5, 4.3)) * (1 - smooth(range(clock.s, 5.0, 5.3)));
    visUniform.current.value = vis;
    if (ref.current) ref.current.visible = vis > 0.01;
  });

  return <points ref={ref} geometry={geometry} material={material} />;
}

/* ═══════════════════════════════════════════
   INTERNATIONAL CITY: window light spill on streets
   ═══════════════════════════════════════════ */

const STREET_LIGHT_COUNT = 40;

const streetVert = /* glsl */ `
uniform float uTime;
uniform float uVis;
attribute float aPhase;
varying float vAlpha;

void main() {
  vec3 p = position;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float dist = -mv.z;
  vAlpha = smoothstep(60.0, 8.0, dist) * uVis;
  gl_PointSize = max(2.0, 4.0 * (50.0 / max(1.0, dist)));
  gl_Position = projectionMatrix * mv;
}`;

const streetFrag = /* glsl */ `
uniform vec3 uGold;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float glow = exp(-d * d * 2.5);
  gl_FragColor = vec4(uGold * 1.3, glow * vAlpha * 0.5);
  #include <colorspace_fragment>
}`;

function StreetLights({ atmosphere, clock }: { atmosphere: Atmosphere; clock: Clock }) {
  const ref = useRef<THREE.Points>(null);
  const visUniform = useRef({ value: 0 });

  const { geometry, material } = useMemo(() => {
    const rng = seeded(888);
    const pos = new Float32Array(STREET_LIGHT_COUNT * 3);
    const phase = new Float32Array(STREET_LIGHT_COUNT);
    for (let i = 0; i < STREET_LIGHT_COUNT; i++) {
      pos[i * 3] = (rng() - 0.5) * 36;
      pos[i * 3 + 1] = 0.3 + rng() * 0.2;
      pos[i * 3 + 2] = rng() * -60 + 8;
      phase[i] = rng();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: streetVert,
      fragmentShader: streetFrag,
      uniforms: {
        ...atmosphere,
        uVis: visUniform.current,
      } as never,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: geo, material: mat };
  }, [atmosphere]);

  useFrame(() => {
    visUniform.current.value = 1;
    if (ref.current) ref.current.visible = clock.s < 5.0;
  });

  return <points ref={ref} geometry={geometry} material={material} />;
}

export function SceneProps({ atmosphere, clock }: { atmosphere: Atmosphere; clock: Clock }) {
  return (
    <group>
      <DataPanels atmosphere={atmosphere} clock={clock} />
      <WarmOrbs atmosphere={atmosphere} clock={clock} />
      <StreetLights atmosphere={atmosphere} clock={clock} />
    </group>
  );
}
