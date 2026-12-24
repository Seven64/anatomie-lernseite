import { readdirSync, readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { restoreLostColors } from "../src/utils/modelMaterials";

interface GltfMaterial { name: string; emissiveFactor?: number[]; pbrMetallicRoughness?: { baseColorFactor?: number[] } }

/** Materialien einer GLB-Datei (nur der JSON-Teil, ohne Geometrie). */
function readMaterials(system: string): GltfMaterial[] {
  const file = readFileSync(`public/models/${system}/${system}.glb`);
  return JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString("utf8")).materials;
}

function meshWith(definition: GltfMaterial): THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> {
  const material = new THREE.MeshStandardMaterial({ name: definition.name });
  if (definition.pbrMetallicRoughness?.baseColorFactor) material.color.fromArray(definition.pbrMetallicRoughness.baseColorFactor);
  if (definition.emissiveFactor) material.emissive.fromArray(definition.emissiveFactor);
  return new THREE.Mesh(new THREE.BufferGeometry(), material);
}

describe("restoreLostColors", () => {
  it.each(readdirSync("public/models"))("%s: kein Material leuchtet weiß oder ist farblos", system => {
    const meshes = readMaterials(system).map(meshWith);
    const root = new THREE.Group().add(...meshes);
    restoreLostColors(root);
    const broken = meshes.filter(({ material }) => material.emissive.getHex() !== 0 || material.color.getHex() === 0xffffff);
    expect(broken.map(mesh => mesh.material.name)).toEqual([]);
  });

  it("färbt Arterien rot und Venen blau", () => {
    const [artery, vein] = ["Artery", "Vein"].map(name => meshWith({ name, emissiveFactor: [1, 1, 1] }));
    restoreLostColors(new THREE.Group().add(artery, vein));
    expect(artery.material.color.r).toBeGreaterThan(artery.material.color.b * 2);
    expect(vein.material.color.b).toBeGreaterThan(vein.material.color.r * 2);
  });

  it("gibt Meshes ohne Material das Material ihres Systems", () => {
    const lymph = meshWith({ name: "Lymph-1__gltf", pbrMetallicRoughness: { baseColorFactor: [0.12, 1, 0.02, 1] } });
    const bare = meshWith({ name: "" });
    restoreLostColors(new THREE.Group().add(bare, lymph));
    expect(bare.material).toBe(lymph.material);
  });

  it("lässt richtig exportierte Farben unverändert", () => {
    const bone = meshWith({ name: "Bone__gltf", pbrMetallicRoughness: { baseColorFactor: [0.8, 0.54, 0.31, 1] } });
    restoreLostColors(new THREE.Group().add(bone));
    expect(bone.material.color.toArray()).toEqual([0.8, 0.54, 0.31]);
  });
});
