import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { NOISE, type Atmosphere } from "./atmosphere";
import { range, seeded, smooth, type Clock } from "./clock";

const RADIUS = 7.6;

const shellVertex = /* glsl */ `
varying vec3 vPos;
varying vec3 vNormal;
varying vec3 vView;
varying vec2 vUv;
void main() {
  vPos = position;
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

const shellFragment = /* glsl */ `
uniform float uTime, uStorm, uClose, uOpacity;
varying vec3 vPos;
varying vec3 vNormal;
varying vec3 vView;
varying vec2 vUv;
${NOISE}
float hexEdge(vec2 p) {
  vec2 r = vec2(1.0, 1.732);
  vec2 a = mod(p, r) - r * 0.5;
  vec2 b = mod(p - r * 0.5, r) - r * 0.5;
  vec2 g = abs(dot(a, a) < dot(b, b) ? a : b);
  return 0.5 - max(dot(g, normalize(r)), g.x);
}
void main() {
  float front = mix(${(RADIUS + 0.4).toFixed(1)}, -0.4, uClose);
  if (vPos.y < front) discard;
  float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.2);
  float lines = 1.0 - smoothstep(0.0, 0.05, hexEdge(vUv * vec2(56.0, 17.0)));
  float edge = exp(-(vPos.y - front) * 2.2) * step(uClose, 0.995);
  // raindrops flash where they strike
  vec2 grid = vUv * vec2(46.0, 15.0);
  float seed = hash(floor(grid));
  float phase = fract(uTime * 1.3 + seed * 7.0);
  float ring = 1.0 - smoothstep(0.0, 0.07, abs(length(fract(grid) - 0.5) - phase * 0.45));
  float hit = ring * (1.0 - phase) * step(0.86, seed) * uStorm;
  vec3 col = mix(vec3(0.05, 0.7, 0.62), vec3(1.0, 0.76, 0.32), clamp(rim + edge, 0.0, 1.0));
  float alpha = rim * 0.55 + lines * (0.07 + rim * 0.25) + edge * 0.8 + hit * 0.7;
  gl_FragColor = vec4(col, alpha * uOpacity);
  #include <colorspace_fragment>
}`;

const rainVertex = /* glsl */ `
uniform float uTime, uClose;
attribute float aEnd;
void main() {
  vec3 p = position;
  p.y = mod(p.y - uTime * 15.0, 15.0) + aEnd * 0.55;
  p.x += aEnd * 0.07;
  // nothing falls inside the closed shield
  if (uClose > 0.6 && length(p) < ${RADIUS.toFixed(1)}) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  else gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const rainFragment = /* glsl */ `
uniform float uStorm;
void main() {
  gl_FragColor = vec4(0.62, 0.8, 0.9, 0.42 * uStorm);
  #include <colorspace_fragment>
}`;

function rainGeometry() {
  const random = seeded(23);
  const position: number[] = [];
  const end: number[] = [];
  for (let i = 0; i < 1500; i++) {
    const x = (random() - 0.5) * 36;
    const y = random() * 15;
    const z = (random() - 0.5) * 36;
    position.push(x, y, z, x, y, z);
    end.push(0, 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("aEnd", new THREE.Float32BufferAttribute(end, 1));
  return geometry;
}

/** Insurance: the storm arrives and a shield closes over the island; rain stops at its surface. */
export function Weather({ clock, atmosphere }: { clock: Clock; atmosphere: Atmosphere }) {
  const shell = useRef<THREE.Mesh>(null);
  const rain = useRef<THREE.LineSegments>(null);
  const rainGeo = useMemo(rainGeometry, []);
  const uniforms = useMemo(() => ({ uTime: atmosphere.uTime, uStorm: atmosphere.uStorm, uClose: { value: 0 }, uOpacity: { value: 1 } }), [atmosphere]);
  const materials = useMemo(
    () => ({
      shell: new THREE.ShaderMaterial({ vertexShader: shellVertex, fragmentShader: shellFragment, uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
      rain: new THREE.ShaderMaterial({ vertexShader: rainVertex, fragmentShader: rainFragment, uniforms, transparent: true, depthWrite: false }),
    }),
    [uniforms],
  );

  useFrame(() => {
    const close = smooth(range(clock.s, 2.42, 2.98));
    uniforms.uClose.value = close;
    // after the storm only a faint ring of the shield remains
    uniforms.uOpacity.value = 1 - range(clock.s, 3.2, 3.85) * 0.88;
    if (shell.current) shell.current.visible = close > 0;
    if (rain.current) rain.current.visible = atmosphere.uStorm.value > 0.02;
  });

  return (
    <>
      <mesh ref={shell} material={materials.shell}>
        <sphereGeometry args={[RADIUS, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <lineSegments ref={rain} geometry={rainGeo} material={materials.rain} frustumCulled={false} />
    </>
  );
}
