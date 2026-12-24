import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { bakeTransforms, BATCHED_LAYER, StaticBatches } from "../src/modules/atlas/StaticBatches";

function createModel() {
  const material = new THREE.MeshStandardMaterial();
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const root = new THREE.Group();
  const meshes = [0, 1, 2].map(i => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(i * 3, 0, 0);
    if (i === 1) mesh.scale.x = -1; // gespiegelt wie viele linke Strukturen
    mesh.userData.originalMaterial = material;
    root.add(mesh);
    return mesh;
  });
  return { root, meshes, material, geometry };
}

const batchesOf = (root: THREE.Object3D) =>
  root.children.filter((child): child is THREE.Mesh => Boolean(child.userData.isBatch));

describe("bakeTransforms", () => {
  it("behält Weltlage und nach außen zeigende Flächen, auch bei Spiegelung", () => {
    const { root, meshes } = createModel();
    const before = meshes.map(mesh => new THREE.Box3().setFromObject(mesh));
    bakeTransforms(root);
    meshes.forEach((mesh, i) => {
      const after = new THREE.Box3().setFromObject(mesh);
      expect(after.min.distanceTo(before[i].min)).toBeLessThan(1e-6);
      expect(after.max.distanceTo(before[i].max)).toBeLessThan(1e-6);
      expect(mesh.matrixWorld.equals(new THREE.Matrix4())).toBe(true);

      const position = mesh.geometry.getAttribute("position");
      const normal = mesh.geometry.getAttribute("normal");
      const index = mesh.geometry.index!;
      const corner = (n: number) => new THREE.Vector3().fromBufferAttribute(position, index.getX(n));
      for (let t = 0; t < index.count; t += 3) {
        const face = new THREE.Triangle(corner(t), corner(t + 1), corner(t + 2)).getNormal(new THREE.Vector3());
        expect(face.dot(new THREE.Vector3().fromBufferAttribute(normal, index.getX(t)))).toBeCloseTo(1);
      }
    });
  });
});

describe("Trefferprüfung", () => {
  it("bleibt richtig, wenn mehrere Meshes dieselbe Ausgangsgeometrie hatten", () => {
    const { root, meshes } = createModel();
    bakeTransforms(root);
    // Die BVH sortiert die Indexliste um – jedes Mesh braucht deshalb seine eigene.
    expect(new Set(meshes.map(mesh => mesh.geometry.index)).size).toBe(meshes.length);
    expect(new Set(meshes.map(mesh => mesh.geometry.index!.array)).size).toBe(meshes.length);
  });
});

describe("StaticBatches", () => {
  function setup() {
    const model = createModel();
    bakeTransforms(model.root);
    return { ...model, batches: new StaticBatches(model.root, model.meshes) };
  }

  it("zeichnet alle sichtbaren Dreiecke in einem Aufruf", () => {
    const { root, meshes, batches } = setup();
    batches.sync();
    const [batch, ...others] = batchesOf(root);
    expect(others).toHaveLength(0);
    expect(batch.geometry.drawRange.count).toBe(meshes.reduce((sum, mesh) => sum + mesh.geometry.index!.count, 0));
    expect(meshes.every(mesh => mesh.layers.isEnabled(BATCHED_LAYER) && !mesh.layers.isEnabled(0))).toBe(true);
    expect(new THREE.Box3().setFromObject(batch).max.x).toBeCloseTo(6.5);
  });

  it("lässt ausgeblendete und hervorgehobene Strukturen aus dem Paket", () => {
    const { root, meshes, batches } = setup();
    meshes[0].visible = false;
    meshes[1].material = new THREE.MeshStandardMaterial();
    batches.sync();
    expect(batchesOf(root)[0].geometry.drawRange.count).toBe(meshes[2].geometry.index!.count);
    expect(meshes[1].layers.isEnabled(0)).toBe(true);
  });

  it("zeichnet durchscheinende Systeme wieder einzeln (Tiefensortierung)", () => {
    const { root, meshes, material, batches } = setup();
    batches.sync();
    material.transparent = true;
    batches.sync();
    expect(batchesOf(root)[0].visible).toBe(false);
    expect(meshes.every(mesh => mesh.layers.isEnabled(0))).toBe(true);
  });
});
