import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Atmosphere } from "./atmosphere";
import { range, seeded, smooth, type Clock } from "./clock";
import type { Materials } from "./materials";

/** The rupee sign, built from strokes. */
function rupeeSign() {
  const poly = (points: [number, number][]) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const bar = (y: number) => poly([[-0.42, y], [0.42, y], [0.42, y + 0.13], [-0.42, y + 0.13]]);
  const bowl = new THREE.Shape();
  bowl.absarc(-0.08, 0.3, 0.33, Math.PI / 2, -Math.PI / 2, true);
  bowl.lineTo(-0.38, -0.03);
  bowl.lineTo(-0.38, 0.1);
  bowl.absarc(-0.08, 0.3, 0.2, -Math.PI / 2, Math.PI / 2, false);
  const leg = poly([[-0.32, 0.03], [-0.12, 0.03], [0.34, -0.62], [0.13, -0.62]]);
  return new THREE.ExtrudeGeometry([bar(0.5), bar(0.25), bowl, leg], { depth: 0.06, bevelEnabled: false, curveSegments: 18 });
}

/* Where the coin is at each beat after it resurfaces: above the island, keeping watch. */
const PERCH = [
  [1.8, 3.1, 0.6, 0.55],
  [1.6, 3.7, 0.5, 0.55],
  [0, 4.3, 0.2, 0.62],
  [0, 5.1, 0, 0.95],
] as const;

const splashVertex = /* glsl */ `
uniform float uSplash;
attribute vec3 aVelocity;
void main() {
  vec3 p = aVelocity * uSplash * 2.2;
  p.y -= uSplash * uSplash * 6.0;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (1.0 - uSplash) * 90.0 / -mv.z;
}`;

const dot = /* glsl */ `
uniform float uAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(1.0, 0.82, 0.45, smoothstep(0.5, 0.1, d) * uAlpha);
  #include <colorspace_fragment>
}`;

function burst() {
  const random = seeded(31);
  const velocity: number[] = [];
  for (let i = 0; i < 90; i++) {
    const angle = random() * Math.PI * 2;
    const spread = 0.3 + random() * 1.1;
    velocity.push(Math.cos(angle) * spread, 0.8 + random() * 2.4, Math.sin(angle) * spread);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(velocity.length), 3));
  geometry.setAttribute("aVelocity", new THREE.Float32BufferAttribute(velocity, 3));
  return geometry;
}

/** The protagonist: hovers over still water, drops in, and returns to watch over what it built. */
export function Coin({ clock, materials, atmosphere }: { clock: Clock; materials: Materials; atmosphere: Atmosphere }) {
  const body = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const splash = useRef<THREE.Points>(null);
  const sign = useMemo(rupeeSign, []);
  const splashGeometry = useMemo(burst, []);
  const uniforms = useMemo(() => ({ uSplash: { value: 0 }, uAlpha: { value: 0 } }), []);
  const splashMaterial = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: splashVertex, fragmentShader: dot, uniforms, transparent: true, depthWrite: false }),
    [uniforms],
  );

  useFrame(() => {
    const { s, t } = clock;
    const group = body.current;
    if (!group) return;

    const fall = range(s, 0.08, 0.42);
    if (s < 0.6) {
      group.position.set(0, THREE.MathUtils.lerp(2.15 + Math.sin(t * 1.3) * 0.1, -1.6, fall * fall), 0);
      group.scale.setScalar(1.15);
      group.visible = group.position.y > -1.2;
    } else {
      const i = Math.min(PERCH.length - 2, Math.floor(Math.max(0, s - 1)));
      const f = smooth(range(s, i + 1, i + 2));
      const rise = smooth(range(s, 0.6, 0.98));
      const at = (k: number) => THREE.MathUtils.lerp(PERCH[i][k], PERCH[i + 1][k], f);
      group.position.set(at(0), at(1) - (1 - rise) * 3.4 + Math.sin(t * 1.3) * 0.08, at(2));
      group.scale.setScalar(at(3) * rise + 0.001);
      group.visible = true;
    }
    if (spin.current) spin.current.rotation.y = Math.sin(t * 0.7) * 0.45 + s * Math.PI * 2;
    if (lamp.current) lamp.current.intensity = 4 + atmosphere.uNight.value * 26;

    const k = range(s, 0.34, 0.66);
    uniforms.uSplash.value = k;
    uniforms.uAlpha.value = 1 - k;
    if (splash.current) splash.current.visible = k > 0 && k < 1;
  });

  return (
    <>
      <group ref={body}>
        <group ref={spin}>
          <mesh material={materials.gold} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[1, 1, 0.17, 56]} />
          </mesh>
          {[0, Math.PI].map((turn) => (
            <group key={turn} rotation-y={turn}>
              <mesh material={materials.paleGold} position-z={0.09}>
                <torusGeometry args={[0.88, 0.05, 10, 64]} />
              </mesh>
              <mesh geometry={sign} material={materials.paleGold} position={[0, 0.02, 0.07]} />
            </group>
          ))}
        </group>
        <pointLight ref={lamp} color="#ffc869" distance={18} decay={1.6} />
      </group>
      <points ref={splash} geometry={splashGeometry} material={splashMaterial} frustumCulled={false} />
    </>
  );
}
