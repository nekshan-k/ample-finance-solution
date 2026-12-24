import * as THREE from "three";

const solid = (color: string, extra?: THREE.MeshStandardMaterialParameters) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, flatShading: true, ...extra });

/** Surfaces shared by everything on the island. */
export function createMaterials() {
  return {
    ground: solid("#ffffff", { vertexColors: true }),
    rock: solid("#5d736c"),
    cream: solid("#f4ead6"),
    teal: solid("#0e766c"),
    deepTeal: solid("#0a4f4a"),
    leaf: solid("#ffffff"),
    trunk: solid("#6e4f35"),
    gold: solid("#c99430", { metalness: 0.8, roughness: 0.3, emissive: "#2e1f04", flatShading: false, envMapIntensity: 1.35 }),
    paleGold: solid("#fff0c4", { metalness: 0.75, roughness: 0.18, emissive: "#7a5a18", flatShading: false, envMapIntensity: 1.5 }),
    tuft: solid("#4f9a5c"),
    bush: solid("#236f52"),
    path: solid("#d8cdb4"),
    wood: solid("#a9794e"),
    coral: solid("#d9674a"),
    skin: solid("#f0c9a0"),
    /** windows and lamps: brighter as night falls */
    glow: solid("#ffd98a", { emissive: "#ffbf52", emissiveIntensity: 0.5 }),
  };
}

export type Materials = ReturnType<typeof createMaterials>;
