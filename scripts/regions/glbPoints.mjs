// Liest aus den GLB-Modellen je Knoten eine Stichprobe von Oberflächenpunkten (Weltkoordinaten).
// Nutzt den mitgelieferten Draco-Decoder, keine zusätzliche Abhängigkeit.
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const COMPONENT_SIZE = 4; // POSITION ist immer FLOAT

async function loadDraco(root) {
  const source = readFileSync(join(root, "public/vendor/draco/draco_decoder.js"), "utf8");
  const module = { exports: {} };
  // Der Decoder ist CommonJS, das Projekt ESM.
  new Function("module", "exports", "require", "__dirname", source)(module, module.exports, createRequire(import.meta.url), root);
  return module.exports({});
}

function multiply(a, b) {
  const out = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) out[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return out;
}

function localMatrix(node) {
  if (node.matrix) return node.matrix;
  const [x, y, z, w] = node.rotation ?? [0, 0, 0, 1];
  const [sx, sy, sz] = node.scale ?? [1, 1, 1];
  const [tx, ty, tz] = node.translation ?? [0, 0, 0];
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    tx, ty, tz, 1,
  ];
}

function readDraco(draco, decoder, gltf, bin, primitive, samples) {
  const extension = primitive.extensions.KHR_draco_mesh_compression;
  const view = gltf.bufferViews[extension.bufferView];
  const bytes = new Int8Array(bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength));
  const buffer = new draco.DecoderBuffer();
  buffer.Init(bytes, bytes.length);
  const mesh = new draco.Mesh();
  if (!decoder.DecodeBufferToMesh(buffer, mesh).ok()) throw new Error("Draco-Geometrie nicht lesbar");
  const attribute = decoder.GetAttributeByUniqueId(mesh, extension.attributes.POSITION);
  const value = new draco.DracoFloat32Array();
  const points = [];
  const step = Math.max(1, Math.floor(mesh.num_points() / samples));
  for (let i = 0; i < mesh.num_points(); i += step) {
    decoder.GetAttributeFloat(attribute, i, value);
    points.push([value.GetValue(0), value.GetValue(1), value.GetValue(2)]);
  }
  [value, mesh, buffer].forEach(object => draco.destroy(object));
  return points;
}

function readPlain(gltf, bin, primitive, samples) {
  const accessor = gltf.accessors[primitive.attributes.POSITION];
  const view = gltf.bufferViews[accessor.bufferView];
  const stride = view.byteStride ?? 3 * COMPONENT_SIZE;
  const start = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  const points = [];
  for (let i = 0; i < accessor.count; i += Math.max(1, Math.floor(accessor.count / samples))) {
    points.push([0, 1, 2].map(k => bin.readFloatLE(start + i * stride + k * COMPONENT_SIZE)));
  }
  return points;
}

/** @returns {Promise<Map<string, number[][]>>} Schlüssel: „system/Objektname“ */
export async function readModelPoints(root, samples = 40) {
  const draco = await loadDraco(root);
  const decoder = new draco.Decoder();
  const result = new Map();
  for (const system of readdirSync(join(root, "public/models"))) {
    const file = readFileSync(join(root, "public/models", system, `${system}.glb`));
    const jsonLength = file.readUInt32LE(12);
    const gltf = JSON.parse(file.toString("utf8", 20, 20 + jsonLength));
    const bin = file.subarray(20 + jsonLength + 8);
    const cache = new Map();
    const pointsOf = index => {
      if (!cache.has(index)) {
        cache.set(index, gltf.meshes[index].primitives.flatMap(primitive =>
          primitive.extensions?.KHR_draco_mesh_compression
            ? readDraco(draco, decoder, gltf, bin, primitive, samples)
            : readPlain(gltf, bin, primitive, samples)));
      }
      return cache.get(index);
    };
    const visit = (index, parentMatrix) => {
      const node = gltf.nodes[index];
      const m = multiply(parentMatrix, localMatrix(node));
      if (node.mesh !== undefined) {
        const key = `${system}/${node.extras?.atlasObjectName ?? node.name}`;
        const points = pointsOf(node.mesh).map(([x, y, z]) => [0, 1, 2].map(r => m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]));
        result.set(key, (result.get(key) ?? []).concat(points));
      }
      (node.children ?? []).forEach(child => visit(child, m));
    };
    gltf.scenes[gltf.scene ?? 0].nodes.forEach(index => visit(index, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
  }
  return result;
}
