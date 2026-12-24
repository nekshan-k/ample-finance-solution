import * as THREE from "three";
import type { WorldAssets } from "./assets";

const std = (params: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...params });

/** A rock that is textured from three sides, so it never needs unwrapping. */
function triplanar(map: THREE.Texture, color: string) {
  const material = std({ map, color, roughness: 0.92 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vTri;\nvarying vec3 vTriN;")
      .replace(
        "#include <fog_vertex>",
        "#include <fog_vertex>\nvec4 tri = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\ntri = instanceMatrix * tri;\n#endif\nvTri = (modelMatrix * tri).xyz;\nvTriN = normalize(position);",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vTri;\nvarying vec3 vTriN;")
      .replace(
        "#include <map_fragment>",
        "vec3 w = pow(abs(vTriN), vec3(4.0)); w /= dot(w, vec3(1.0));\ndiffuseColor *= texture2D(map, vTri.zy * 0.8) * w.x + texture2D(map, vTri.xz * 0.8) * w.y + texture2D(map, vTri.xy * 0.8) * w.z;",
      );
  };
  return material;
}

/** Sand at the shore and turf inland, both photographed, blended by distance from the water. */
function ground(a: WorldAssets) {
  const material = std({ map: a.sand, roughness: 0.96 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { grassMap: { value: a.grass }, grassNor: { value: a.grassN }, sandNor: { value: a.sandN } });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vGround;")
      .replace("#include <fog_vertex>", "#include <fog_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vGround;\nuniform sampler2D grassMap, grassNor, sandNor;")
      .replace(
        "#include <map_fragment>",
        /* glsl */ `
vec2 w = vGround.xz;
float an = atan(w.y, w.x);
float q = length(w) / (6.0 * (1.0 + 0.1 * sin(3.0 * an + 0.6) + 0.06 * sin(5.0 * an + 2.0)));
float patchy = texture2D(grassMap, w * 0.061).g;
float turf = smoothstep(0.76, 0.64, q + (patchy - 0.12) * 0.45);
vec3 sandC = texture2D(map, w * 0.42).rgb * vec3(2.5, 2.25, 1.8) * mix(0.55, 1.0, smoothstep(0.0, 0.1, vGround.y));
vec3 grassC = texture2D(grassMap, w * 0.33).rgb * vec3(1.05, 1.35, 0.75) * (0.85 + patchy);
diffuseColor.rgb *= mix(sandC, grassC, turf);`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        /* glsl */ `
vec3 bump = mix(texture2D(sandNor, vGround.xz * 0.42).xyz, texture2D(grassNor, vGround.xz * 0.33).xyz, turf) * 2.0 - 1.0;
normal = normalize(normal + (viewMatrix * vec4(bump.x, 0.0, -bump.y, 0.0)).xyz * 0.9);`,
      );
  };
  return material;
}

/** Surfaces shared by everything on the island. */
export function createMaterials(a: WorldAssets) {
  return {
    ground: ground(a),
    rock: triplanar(a.rock, "#a9a49b"),
    stone: std({ map: a.rock, normalMap: a.rockN, color: "#c9c1b2" }),
    plaster: std({ map: a.plaster, color: "#f3dfb6", roughness: 0.93 }),
    trim: std({ color: "#f4efe4", roughness: 0.7 }),
    roof: std({ map: a.roof, normalMap: a.roofN, color: "#ffffff", roughness: 0.72, side: THREE.DoubleSide }),
    ridge: std({ color: "#8e4630", roughness: 0.7 }),
    wood: std({ map: a.wood, normalMap: a.woodN, color: "#d9b089", roughness: 0.8 }),
    darkWood: std({ map: a.wood, normalMap: a.woodN, color: "#8a5c3c", roughness: 0.6 }),
    hull: std({ map: a.wood, normalMap: a.woodN, color: "#b46a46", roughness: 0.55, side: THREE.DoubleSide }),
    glass: std({ color: "#24343d", metalness: 0.85, roughness: 0.08, emissive: "#ffae4e", emissiveIntensity: 0 }),
    brass: std({ color: "#d9a94a", metalness: 1, roughness: 0.3 }),
    iron: std({ color: "#26292a", metalness: 0.6, roughness: 0.55 }),
    lamp: std({ color: "#ffe1a8", emissive: "#ffb24a", emissiveIntensity: 0.6, roughness: 0.3 }),
  };
}

export type Materials = ReturnType<typeof createMaterials>;

/** Lays a texture onto a box-like shape by its size, so bricks and boards keep their scale. */
export function boxUv<T extends THREE.BufferGeometry>(geometry: T, scale = 0.6): T {
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const uv = geometry.getAttribute("uv");
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const nx = Math.abs(normal.getX(i));
    const ny = Math.abs(normal.getY(i));
    if (ny > 0.6) uv.setXY(i, x * scale, z * scale);
    else if (nx > 0.6) uv.setXY(i, z * scale, y * scale);
    else uv.setXY(i, x * scale, y * scale);
  }
  uv.needsUpdate = true;
  return geometry;
}
