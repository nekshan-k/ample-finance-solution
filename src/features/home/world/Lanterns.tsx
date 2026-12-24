import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Atmosphere } from "./atmosphere";
import { range, seeded, type Clock } from "./clock";

const vertex = /* glsl */ `
uniform float uTime;
attribute float aSeed;
void main() {
  vec3 p = position;
  p.y = mod(p.y + uTime * (0.25 + aSeed * 0.3), 9.0) + 0.6;
  p.x += sin(uTime * 0.6 + aSeed * 40.0) * 0.35;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (60.0 + aSeed * 90.0) / -mv.z;
}`;

const fragment = /* glsl */ `
uniform float uAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(1.0, 0.78, 0.38, pow(1.0 - d * 2.0, 1.6) * uAlpha);
  #include <colorspace_fragment>
}`;

/** Finale: points of gold light rise from the island. */
export function Lanterns({ clock, atmosphere }: { clock: Clock; atmosphere: Atmosphere }) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const random = seeded(41);
    const position: number[] = [];
    const seed: number[] = [];
    for (let i = 0; i < 130; i++) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 6;
      position.push(Math.cos(angle) * radius, random() * 9, Math.sin(angle) * radius);
      seed.push(random());
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
    g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
    return g;
  }, []);
  const uniforms = useMemo(() => ({ uTime: atmosphere.uTime, uAlpha: { value: 0 } }), [atmosphere]);
  const material = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    [uniforms],
  );

  useFrame(() => {
    uniforms.uAlpha.value = range(clock.s, 3.4, 3.95) * 0.9;
    if (points.current) points.current.visible = uniforms.uAlpha.value > 0;
  });

  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} />;
}
