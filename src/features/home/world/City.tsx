import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { Atmosphere } from "./atmosphere";
import { seeded } from "./clock";

type Def = { x: number; z: number; w: number; d: number; h: number; cluster: number; taper: number };

function generateBuildings(): Def[] {
  const rng = seeded(42);
  const r = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const out: Def[] = [];

  // cluster 0 — international city skyline (28 buildings)
  for (let i = 0; i < 32; i++) {
    const h = r(4, 30);
    out.push({ x: r(-20, 20), z: r(-10, 10), w: r(1, 3.5), d: r(1, 3.5), h, cluster: 0, taper: h > 18 ? r(0.3, 0.7) : 1.0 });
  }
  // cluster 1 — residential area (loans) — wider, shorter
  for (let i = 0; i < 22; i++) {
    out.push({ x: r(-14, 14), z: r(-16, -30), w: r(2, 5), d: r(2, 5), h: r(3, 12), cluster: 1, taper: 1.0 });
  }
  // cluster 2 — financial district — tall, dense
  for (let i = 0; i < 28; i++) {
    const h = r(5, 24);
    out.push({ x: r(-16, 16), z: r(-32, -46), w: r(1.2, 3.2), d: r(1.2, 3.2), h, cluster: 2, taper: h > 14 ? r(0.4, 0.8) : 1.0 });
  }
  // cluster 3 — insurance home
  out.push({ x: 0, z: -52, w: 6, d: 6, h: 5.5, cluster: 3, taper: 1.0 });
  for (let i = 0; i < 9; i++) {
    out.push({ x: r(-10, 10), z: r(-48, -58), w: r(1.5, 3.5), d: r(1.5, 3.5), h: r(2.5, 7), cluster: 3, taper: 1.0 });
  }
  return out;
}

const vert = /* glsl */ `
uniform float uStage;
attribute float aCluster;
attribute float aDelay;
attribute float aTaper;
varying vec2 vUv;
varying vec3 vNrm;
varying vec3 vIC;
varying float vDist;
varying float vEdge;
varying float vY;

float reveal(float cluster) {
  float stage = uStage;
  float target;
  if (cluster < 0.5) target = -0.3;
  else if (cluster < 1.5) target = 1.6;
  else if (cluster < 2.5) target = 2.6;
  else target = 3.6;
  return clamp((stage - target + 1.0) * 1.3 - aDelay, 0.0, 1.0);
}

void main() {
  float r = reveal(aCluster);
  float rise = r * r * (3.0 - 2.0 * r);
  vUv = uv;
  vY = position.y;
  #ifdef USE_INSTANCING
    vec4 wp = instanceMatrix * vec4(position, 1.0);
    // taper: narrow at top
    float topFactor = mix(1.0, aTaper, step(0.3, position.y));
    wp.x *= mix(1.0, topFactor, smoothstep(0.0, 0.5, position.y));
    wp.z *= mix(1.0, topFactor, smoothstep(0.0, 0.5, position.y));
    // rise from ground
    wp.y *= rise;
    vNrm = normalize(mat3(instanceMatrix) * normal);
  #else
    vec4 wp = vec4(position, 1.0);
    vNrm = normal;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vIC = instanceColor;
  #else
    vIC = vec3(0.0);
  #endif

  // edge detection: near face edges
  float ex = abs(position.x) - 0.48;
  float ez = abs(position.z) - 0.48;
  vEdge = step(0.0, max(ex, ez));

  vec4 mv = modelViewMatrix * wp;
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const frag = /* glsl */ `
uniform float uTime;
uniform float uStage;
uniform vec3 uGold;
uniform vec3 uFog;
varying vec2 vUv;
varying vec3 vNrm;
varying vec3 vIC;
varying float vDist;
varying float vEdge;
varying float vY;

float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  // darker base for more contrast
  vec3 base = vec3(0.015, 0.03, 0.065);

  float side = step(0.3, abs(vNrm.x) + abs(vNrm.z));

  // window grid: different densities for variety
  float seed = vIC.r;
  float gridScale = 4.0 + floor(seed * 4.0);
  vec2 grid = vec2(gridScale, gridScale * 2.0);
  vec2 cell = fract(vUv * grid);
  vec2 id   = floor(vUv * grid);

  // window frame with rounded corners
  float fx = smoothstep(0.06, 0.12, cell.x) * smoothstep(0.94, 0.88, cell.x);
  float fy = smoothstep(0.04, 0.10, cell.y) * smoothstep(0.96, 0.90, cell.y);
  float frame = fx * fy;

  // varied window lighting: some floors dark, some bright, random
  float floorLit = step(0.3, h(vec2(id.y, seed * 71.0)));
  float windowLit = step(0.38, h(id + seed * 97.0)) * floorLit;

  // warm flickering
  float warm = 0.75 + 0.25 * sin(uTime * 0.18 + h(id * 3.1 + seed * 51.0) * 6.28);
  // some windows are cooler/bluer
  float coolWin = step(0.7, h(id + seed * 37.0));
  vec3 winColor = mix(uGold * 1.6, vec3(0.4, 0.55, 0.9), coolWin * 0.6) * warm;

  vec3 color = mix(base, winColor * windowLit, frame * side);

  // rooftop glow on top face
  float isTop = step(0.9, vNrm.y);
  color += uGold * 0.08 * isTop;

  // edge highlight: golden outline on building edges
  color += uGold * 0.06 * vEdge * side;
  // top edge crown glow
  float crown = step(0.47, vUv.y) * isTop;
  color += uGold * 0.12 * crown;

  // glass reflection: subtle vertical streaks
  float streak = smoothstep(0.48, 0.5, fract(vUv.x * 16.0)) * 0.04;
  color += vec3(0.02, 0.03, 0.06) * streak * side;

  // fresnel rim
  float fresnel = pow(1.0 - max(0.0, abs(vNrm.z)), 4.0);
  color += vec3(0.02, 0.03, 0.06) * fresnel * side;
  color += uGold * 0.02 * fresnel * side;

  // fog
  float fog = smoothstep(16.0, 100.0, vDist);
  color = mix(color, uFog, fog);

  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}`;

/* protective glass dome around insurance home */
const shieldVert = /* glsl */ `
varying vec3 vNrm;
varying vec3 vWorldPos;
void main() {
  vNrm = normalize(normalMatrix * normal);
  vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const shieldFrag = /* glsl */ `
uniform float uTime;
uniform float uStage;
uniform vec3 uGold;
varying vec3 vNrm;
varying vec3 vWorldPos;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  float vis = smoothstep(3.5, 4.5, uStage) * (1.0 - smoothstep(5.0, 5.5, uStage));
  if (vis < 0.001) discard;

  float fresnel = pow(1.0 - max(0.0, abs(dot(vNrm, vec3(0.0, 0.0, 1.0)))), 2.5);
  float edge = fresnel * 0.5;

  // hex grid pattern
  vec2 p = vWorldPos.xz * 1.5;
  vec2 g = vec2(p.x + p.y * 0.577, p.y * 1.155);
  vec2 gi = floor(g);
  vec2 gf = fract(g) - 0.5;
  float hexDist = max(abs(gf.x), abs(gf.y * 0.866 + gf.x * 0.5));
  float hex = smoothstep(0.42, 0.46, hexDist);
  float pattern = hex * 0.2;

  // scanning ring
  float ring = abs(length(vWorldPos.xz - vec2(0.0, -52.0)) - mod(uTime * 2.0, 20.0));
  float scan = smoothstep(0.3, 0.0, ring) * 0.15;

  float pulse = 0.85 + 0.15 * sin(uTime * 0.6);
  float alpha = (edge + pattern + scan) * vis * pulse;

  vec3 color = mix(vec3(0.4, 0.55, 0.85), uGold, fresnel * 0.6);
  gl_FragColor = vec4(color, alpha);
}`;

/* rooftop beacon lights */
const BEACON_COUNT = 20;
const beaconVert = /* glsl */ `
uniform float uTime;
varying float vAlpha;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float dist = -mv.z;
  vAlpha = smoothstep(80.0, 10.0, dist);
  float pulse = 0.6 + 0.4 * sin(uTime * 2.0 + position.x * 3.0 + position.z * 5.0);
  gl_PointSize = max(2.0, pulse * 6.0 * (40.0 / max(1.0, dist)));
  gl_Position = projectionMatrix * mv;
}`;

const beaconFrag = /* glsl */ `
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float glow = exp(-d * d * 2.0);
  // red aviation light
  gl_FragColor = vec4(0.9, 0.15, 0.1, glow * vAlpha * 0.8);
  #include <colorspace_fragment>
}`;

export function City({ atmosphere }: { atmosphere: Atmosphere }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const defs = useMemo(generateBuildings, []);

  const { material, clusterAttr, delayAttr, taperAttr } = useMemo(() => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: { ...atmosphere, uStage: { value: 0 } } as never,
    });
    const clusters = new Float32Array(defs.length);
    const delays = new Float32Array(defs.length);
    const tapers = new Float32Array(defs.length);
    const rng = seeded(123);
    defs.forEach((b, i) => {
      clusters[i] = b.cluster;
      delays[i] = rng() * 0.5;
      tapers[i] = b.taper;
    });
    return {
      material: mat,
      clusterAttr: new THREE.InstancedBufferAttribute(clusters, 1),
      delayAttr: new THREE.InstancedBufferAttribute(delays, 1),
      taperAttr: new THREE.InstancedBufferAttribute(tapers, 1),
    };
  }, [atmosphere, defs]);

  const shieldMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: shieldVert,
        fragmentShader: shieldFrag,
        uniforms: atmosphere as never,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [atmosphere],
  );

  const { beaconGeo, beaconMat } = useMemo(() => {
    const rng = seeded(333);
    const pos = new Float32Array(BEACON_COUNT * 3);
    let idx = 0;
    for (const b of defs) {
      if (b.h > 14 && idx < BEACON_COUNT) {
        pos[idx * 3] = b.x;
        pos[idx * 3 + 1] = b.h + 0.3;
        pos[idx * 3 + 2] = b.z;
        idx++;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos.slice(0, idx * 3), 3));
    const mat = new THREE.ShaderMaterial({
      vertexShader: beaconVert,
      fragmentShader: beaconFrag,
      uniforms: atmosphere as never,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { beaconGeo: geo, beaconMat: mat };
  }, [atmosphere, defs]);

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const geo = mesh.geometry;
    geo.setAttribute("aCluster", clusterAttr);
    geo.setAttribute("aDelay", delayAttr);
    geo.setAttribute("aTaper", taperAttr);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const rng = seeded(99);
    defs.forEach((b, i) => {
      dummy.position.set(b.x, b.h / 2, b.z);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.setScalar(rng()));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [defs, clusterAttr, delayAttr, taperAttr]);

  useFrame(() => {
    const stage = (atmosphere.uStage as { value: number }).value;
    (material.uniforms as Record<string, { value: number }>).uStage.value = stage;
  });

  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, defs.length]} material={material}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      {/* protective glass dome around insurance home */}
      <mesh material={shieldMaterial} position={[0, 0.5, -52]}>
        <sphereGeometry args={[10, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* rooftop beacon lights */}
      <points geometry={beaconGeo} material={beaconMat} />
    </group>
  );
}
