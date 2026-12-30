import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Atmosphere } from "./atmosphere";
import type { Clock } from "./clock";
import { seeded } from "./clock";

const COUNT = 800;

const vert = /* glsl */ `
uniform float uTime;
attribute float aPhase;
attribute float aSize;
attribute float aSpeed;
varying float vAlpha;
varying float vWarm;

void main() {
  vec3 p = position;
  float speed = aSpeed;
  p.y += sin(uTime * 0.12 * speed + aPhase * 6.28) * 0.8;
  p.x += sin(uTime * 0.08 * speed + aPhase * 4.0) * 0.4;
  p.z += cos(uTime * 0.06 * speed + aPhase * 3.0) * 0.2;

  // slowly rise
  p.y += mod(uTime * 0.03 * speed + aPhase * 10.0, 30.0);
  p.y = mod(p.y, 35.0);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float dist = -mv.z;
  vAlpha = smoothstep(100.0, 15.0, dist) * 0.8;
  vWarm = step(0.6, aPhase); // some particles are warmer
  gl_PointSize = max(1.0, aSize * (60.0 / max(1.0, dist)));
  gl_Position = projectionMatrix * mv;
}`;

const frag = /* glsl */ `
uniform vec3 uGold;
varying float vAlpha;
varying float vWarm;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float glow = exp(-d * d * 2.5);
  vec3 cool = vec3(0.4, 0.55, 0.9);
  vec3 color = mix(cool, uGold * 1.4, vWarm);
  float alpha = glow * vAlpha;
  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}`;

export function Particles({ clock, atmosphere }: { clock: Clock; atmosphere: Atmosphere }) {
  const ref = useRef<THREE.Points>(null);

  const { geometry, material } = useMemo(() => {
    const rng = seeded(777);
    const pos = new Float32Array(COUNT * 3);
    const phase = new Float32Array(COUNT);
    const size = new Float32Array(COUNT);
    const speed = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3] = (rng() - 0.5) * 70;
      pos[i * 3 + 1] = rng() * 32 + 0.5;
      pos[i * 3 + 2] = rng() * -72 + 12;
      phase[i] = rng();
      size[i] = 1.5 + rng() * 4;
      speed[i] = 0.5 + rng() * 1.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: atmosphere as never,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: geo, material: mat };
  }, [atmosphere]);

  useFrame(() => {
    if (ref.current) ref.current.visible = clock.s > 0.05;
  });

  return <points ref={ref} geometry={geometry} material={material} />;
}
