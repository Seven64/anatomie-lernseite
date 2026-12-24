import * as THREE from "three";

/** Ebene der Einzelmeshes, die gerade gesammelt gezeichnet werden (nur für Raycasts sichtbar). */
export const BATCHED_LAYER = 1;
/** Größere Pakete werden nach Körperhöhe geteilt, damit beim Zoomen Unsichtbares wegfällt. */
const MAX_BATCH_INDICES = 450_000;

/**
 * Rechnet die Knotentransformationen in die Geometrien ein; danach stehen alle Knoten auf
 * Identität. Die Modelle bewegen sich nie, und so lassen sich Meshes zusammenfassen.
 */
export function bakeTransforms(root: THREE.Object3D): void {
  root.updateMatrixWorld(true);
  const normalMatrix = new THREE.Matrix3();
  const vector = new THREE.Vector3();
  const sources = new Set<THREE.BufferGeometry>();

  root.traverse(child => {
    if (!(child instanceof THREE.Mesh)) return;
    const source = child.geometry as THREE.BufferGeometry;
    sources.add(source);
    const baked = new THREE.BufferGeometry();
    normalMatrix.getNormalMatrix(child.matrixWorld);
    for (const [name, attribute] of Object.entries(source.attributes)) {
      if (name !== "position" && name !== "normal") {
        baked.setAttribute(name, attribute);
        continue;
      }
      const values = new Float32Array(attribute.count * 3);
      for (let i = 0; i < attribute.count; i++) {
        vector.fromBufferAttribute(attribute, i);
        if (name === "position") vector.applyMatrix4(child.matrixWorld);
        else vector.applyMatrix3(normalMatrix).normalize();
        vector.toArray(values, i * 3);
      }
      baked.setAttribute(name, new THREE.BufferAttribute(values, 3));
    }
    baked.setIndex(bakedIndex(source, child.matrixWorld.determinant() < 0));
    baked.groups = source.groups;
    child.geometry = baked;
  });

  sources.forEach(source => source.dispose());
  root.traverse(child => {
    child.position.set(0, 0, 0);
    child.quaternion.identity();
    child.scale.set(1, 1, 1);
  });
  root.updateMatrixWorld(true);
}

/** Gespiegelte Knoten kehren die Umlaufrichtung um – hier in den Dreiecken statt im Renderer. */
function bakedIndex(source: THREE.BufferGeometry, mirrored: boolean): THREE.BufferAttribute {
  const count = source.index?.count ?? source.getAttribute("position").count;
  // Eigene Kopie: Die BVH sortiert die Indexliste um, geteilte Listen würden die Trefferprüfung anderer Meshes stören.
  if (source.index && !mirrored) return source.index.clone();
  const values = source.getAttribute("position").count > 65535 ? new Uint32Array(count) : new Uint16Array(count);
  for (let i = 0; i < count; i++) {
    const from = mirrored ? i - (i % 3) + (2 - (i % 3)) : i;
    values[i] = source.index ? source.index.getX(from) : from;
  }
  return new THREE.BufferAttribute(values, 1);
}

interface Entry {
  mesh: THREE.Mesh;
  vertexOffset: number;
  drawn: boolean;
}

interface Batch {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  entries: Entry[];
}

/**
 * Zeichnet alle deckenden Meshes mit gleichem Material in einem Aufruf statt einzeln.
 * Es fehlt kein Dreieck: Die Indexliste enthält genau die sichtbaren Strukturen. Meshes mit
 * abweichendem Material (Auswahl, abgetragene Schicht) oder Transparenz zeichnet Three.js
 * weiter einzeln, damit deren Tiefensortierung stimmt.
 */
export class StaticBatches {
  private readonly batches: Batch[] = [];

  /** `meshes` müssen eingerechnete Transformationen haben (siehe {@link bakeTransforms}). */
  constructor(private readonly parent: THREE.Object3D, meshes: THREE.Mesh[]) {
    const byMaterial = new Map<THREE.Material, THREE.Mesh[]>();
    for (const mesh of meshes) {
      const material = mesh.userData.originalMaterial as THREE.Material | THREE.Material[];
      if (!canBatch(mesh, material)) continue;
      const list = byMaterial.get(material);
      if (list) list.push(mesh);
      else byMaterial.set(material, [mesh]);
    }
    byMaterial.forEach((list, material) => splitByHeight(list).forEach(part => {
      if (part.length > 1) this.batches.push(this.build(material, part));
    }));
  }

  /** Nach jeder Änderung von Sichtbarkeit, Material oder Deckkraft aufrufen. */
  sync(): void {
    for (const batch of this.batches) {
      const material = batch.mesh.material;
      const opaque = !material.transparent;
      let changed = false;
      for (const entry of batch.entries) {
        const { mesh } = entry;
        const drawn = opaque && mesh.visible && mesh.material === material;
        if (drawn === entry.drawn) continue;
        entry.drawn = drawn;
        mesh.layers.set(drawn ? BATCHED_LAYER : 0);
        changed = true;
      }
      if (changed) this.rebuildIndex(batch);
    }
  }

  private build(material: THREE.Material, meshes: THREE.Mesh[]): Batch {
    const vertexCount = meshes.reduce((sum, mesh) => sum + mesh.geometry.getAttribute("position").count, 0);
    const indexCount = meshes.reduce((sum, mesh) => sum + mesh.geometry.index!.count, 0);
    const position = new Float32Array(vertexCount * 3);
    const normal = new Float32Array(vertexCount * 3);
    const entries: Entry[] = [];
    let vertexOffset = 0;
    for (const mesh of meshes) {
      // Einzelgeometrien zeigen auf Ausschnitte der gemeinsamen Puffer – kein doppelter Speicher.
      for (const [name, target] of [["position", position], ["normal", normal]] as const) {
        const source = mesh.geometry.getAttribute(name);
        const view = target.subarray(vertexOffset * 3, (vertexOffset + source.count) * 3);
        view.set(source.array as Float32Array);
        mesh.geometry.setAttribute(name, new THREE.BufferAttribute(view, 3));
      }
      entries.push({ mesh, vertexOffset, drawn: false });
      vertexOffset += mesh.geometry.getAttribute("position").count;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
    geometry.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
    geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(indexCount), 1).setUsage(THREE.DynamicDrawUsage));
    geometry.computeBoundingSphere();
    geometry.setDrawRange(0, 0);

    const mesh = new THREE.Mesh(geometry, material);
    mesh.visible = false;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.isBatch = true;
    mesh.raycast = () => undefined; // Treffer liefern die Einzelmeshes.
    this.parent.add(mesh);
    return { mesh, entries };
  }

  private rebuildIndex(batch: Batch): void {
    const { geometry } = batch.mesh;
    const index = geometry.index!;
    const target = index.array as Uint32Array;
    let count = 0;
    for (const { mesh, vertexOffset, drawn } of batch.entries) {
      if (!drawn) continue;
      const source = mesh.geometry.index!.array;
      for (let i = 0; i < source.length; i++) target[count++] = source[i] + vertexOffset;
    }
    geometry.setDrawRange(0, count);
    batch.mesh.visible = count > 0;
    index.needsUpdate = true;
  }
}

function canBatch(mesh: THREE.Mesh, material: THREE.Material | THREE.Material[]): material is THREE.Material {
  if (Array.isArray(material) || material.transparent) return false;
  const standard = material as THREE.MeshStandardMaterial;
  if (standard.vertexColors || standard.map || standard.normalMap || standard.roughnessMap || standard.metalnessMap) return false;
  return Boolean(mesh.geometry.getAttribute("normal") && mesh.geometry.index);
}

/** Teilt sehr große Gruppen in übereinanderliegende Pakete. */
function splitByHeight(meshes: THREE.Mesh[]): THREE.Mesh[][] {
  const heightOf = (mesh: THREE.Mesh) => {
    if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
    return mesh.geometry.boundingSphere!.center.y;
  };
  const parts: THREE.Mesh[][] = [[]];
  let indices = 0;
  for (const mesh of [...meshes].sort((a, b) => heightOf(a) - heightOf(b))) {
    const count = mesh.geometry.index!.count;
    if (indices > 0 && indices + count > MAX_BATCH_INDICES) {
      parts.push([]);
      indices = 0;
    }
    parts[parts.length - 1].push(mesh);
    indices += count;
  }
  return parts;
}
