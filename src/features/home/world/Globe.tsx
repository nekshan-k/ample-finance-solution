import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import type { Atmosphere } from "./atmosphere";
import type { Clock } from "./clock";
import { range, smooth } from "./clock";

const vert = /* glsl */ `
varying vec3 vPos;
varying vec3 vNrm;
varying vec3 vView;

void main() {
  vPos  = position;
  vNrm  = normalize(normalMatrix * normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vView = cameraPosition - wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const frag = /* glsl */ `
uniform float uTime;
uniform float uStage;
uniform vec3 uGold;
varying vec3 vPos;
varying vec3 vNrm;
varying vec3 vView;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  v += noise(p * 2.0) * 0.5;
  v += noise(p * 4.0) * 0.25;
  v += noise(p * 8.0) * 0.125;
  v += noise(p * 16.0) * 0.0625;
  return v;
}

void main() {
  vec3 p = normalize(vPos);
  float lat = asin(p.y);
  float lon = atan(p.x, -p.z);
  vec2 uv = vec2(lon / 6.2832 + 0.5, lat / 3.14159 + 0.5);

  // terrain: more detailed landmass
  float land = smoothstep(0.35, 0.44, fbm(uv * 6.0 + vec2(1.2, 0.8)));
  float landDetail = smoothstep(0.3, 0.5, fbm(uv * 12.0 + vec2(3.0, 1.5))) * 0.4;
  land = max(land, landDetail);

  // latitude / longitude grid — finer
  float latL = 1.0 - smoothstep(0.008, 0.014, abs(fract(lat * 2.865) - 0.5));
  float lonL = 1.0 - smoothstep(0.008, 0.014, abs(fract(lon * 2.865) - 0.5));
  float grid = max(latL, lonL) * 0.14;

  // city lights on land (night side)
  vec3 sunDir = normalize(vec3(0.5, 0.3, -0.8));
  float daylight = dot(p, sunDir);
  float nightMask = smoothstep(0.1, -0.25, daylight);

  // denser city lights
  float cities = step(0.58, hash(floor(uv * 100.0))) * land * nightMask;
  float bigCities = step(0.82, hash(floor(uv * 40.0))) * land * nightMask * 1.5;

  // India glow — larger, brighter
  float dIndia = length(vec2(lat - 0.38, lon - 1.4));
  float india  = smoothstep(0.4, 0.08, dIndia);
  float indiaCore = smoothstep(0.15, 0.0, dIndia);
  float pulse = 0.8 + 0.2 * sin(uTime * 1.4);

  // animated rings radiating from India
  float ring1 = abs(dIndia - mod(uTime * 0.15, 0.6));
  float rings = smoothstep(0.02, 0.0, ring1) * 0.4;

  // cloud layer
  float clouds = smoothstep(0.4, 0.55, fbm(uv * 5.0 + vec2(uTime * 0.01, uTime * 0.005)));

  // base ocean: dark navy
  vec3 ocean = vec3(0.012, 0.03, 0.065);
  vec3 landColor = vec3(0.025, 0.055, 0.09);
  vec3 color = mix(ocean, landColor, land);

  // grid overlay
  color += vec3(0.015, 0.03, 0.06) * grid;

  // city lights
  color += uGold * 0.5 * cities;
  color += uGold * 0.8 * bigCities;

  // India: bright golden glow with ring pulses
  color += uGold * india * 1.2 * pulse;
  color += vec3(1.0, 0.95, 0.85) * indiaCore * 0.3 * pulse;
  color += uGold * rings;

  // cloud cover
  color = mix(color, vec3(0.05, 0.07, 0.13), clouds * 0.3);

  // daylight illumination
  float dayGlow = max(0.0, daylight) * 0.1;
  color += vec3(0.04, 0.06, 0.1) * dayGlow;

  // atmospheric rim — stronger
  vec3 viewDir = normalize(vView);
  float rim = pow(1.0 - max(0.0, dot(normalize(vNrm), viewDir)), 3.0);
  color += vec3(0.3, 0.5, 0.95) * 0.18 * rim;
  color += uGold * 0.2 * rim;

  gl_FragColor = vec4(color, 0.95);
  #include <colorspace_fragment>
}`;

/* connection beam from globe to India — a dramatic arc */
const beamVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const beamFrag = /* glsl */ `
uniform float uTime;
uniform vec3 uGold;

varying vec2 vUv;

void main() {
  float flow = fract(vUv.x * 3.0 - uTime * 0.4);
  float glow = smoothstep(0.0, 0.15, flow) * smoothstep(1.0, 0.85, flow);
  float edge = 1.0 - abs(vUv.y - 0.5) * 2.0;
  edge = edge * edge;

  vec3 color = uGold * (1.0 + glow * 1.5);
  float alpha = edge * (0.3 + glow * 0.7) * 0.6;

  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}`;

export function Globe({ clock, atmosphere }: { clock: Clock; atmosphere: Atmosphere }) {
  const group = useRef<THREE.Group>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: atmosphere as never,
        transparent: true,
        depthWrite: false,
      }),
    [atmosphere],
  );

  const beamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: beamVert,
        fragmentShader: beamFrag,
        uniforms: atmosphere as never,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    [atmosphere],
  );

  const beamGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const x = -3 + t * 6;
      const y = Math.sin(t * Math.PI) * 2.5;
      const z = -t * 2;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 60, 0.04, 6, false);
  }, []);

  useFrame(() => {
    if (!group.current) return;
    const vis = smooth(range(clock.s, 0.3, 1.2));
    const fadeOut = 1 - smooth(range(clock.s, 2.0, 2.6));
    const v = vis * fadeOut;
    group.current.scale.setScalar(v * 3.5);
    group.current.visible = v > 0.01;
    group.current.rotation.y = clock.t * 0.05;
  });

  return (
    <group ref={group} position={[0, 7, -6]}>
      <mesh material={material}>
        <sphereGeometry args={[1, 64, 32]} />
      </mesh>
      {/* connection beam arc */}
      <mesh geometry={beamGeo} material={beamMat} position={[0, 0.5, 0]} />
      {/* atmospheric blue halo */}
      <mesh scale={1.08}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshBasicMaterial color="#4080ff" transparent opacity={0.06} side={THREE.BackSide} depthWrite={false} />
      </mesh>
      {/* outer golden glow */}
      <mesh scale={1.15}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshBasicMaterial color="#D6B77B" transparent opacity={0.05} side={THREE.BackSide} depthWrite={false} />
      </mesh>
      {/* bright outer halo */}
      <mesh scale={1.25}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshBasicMaterial color="#D6B77B" transparent opacity={0.025} side={THREE.BackSide} depthWrite={false} />
      </mesh>
    </group>
  );
}
