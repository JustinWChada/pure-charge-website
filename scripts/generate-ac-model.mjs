// Generates public/models/purecharge-ac.glb and .gltf — a simple, true-scale
// split-unit wall air conditioner (0.9m wide) built from boxes.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.resolve(__dirname, "../public/models");

function boxGeometry(min, max) {
  const [x0, y0, z0] = min;
  const [x1, y1, z1] = max;
  const verts = [];
  const norms = [];
  const idx = [];
  const faces = [
    { n: [0, 0, 1], v: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]] },
    { n: [0, 0, -1], v: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]] },
    { n: [1, 0, 0], v: [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]] },
    { n: [-1, 0, 0], v: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]] },
    { n: [0, 1, 0], v: [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]] },
    { n: [0, -1, 0], v: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]] },
  ];
  for (const face of faces) {
    const base = verts.length / 3;
    for (const v of face.v) {
      verts.push(...v);
      norms.push(...face.n);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  return { verts, norms, idx };
}

const materials = [
  { name: "Body", color: [0.94, 0.95, 0.97, 1], roughness: 0.45, metallic: 0.08 },
  { name: "Panel", color: [0.82, 0.85, 0.9, 1], roughness: 0.6, metallic: 0.05 },
  { name: "Vent", color: [0.2, 0.25, 0.31, 1], roughness: 0.7, metallic: 0.1 },
  { name: "Accent", color: [0.13, 0.42, 0.82, 1], roughness: 0.35, metallic: 0.2 },
];

const boxes = [
  { min: [-0.45, -0.14, -0.11], max: [0.45, 0.14, 0.11], material: 0 },
  { min: [-0.38, -0.1, -0.13], max: [0.38, 0.1, -0.11], material: 1 },
  { min: [-0.41, -0.115, 0.11], max: [0.41, 0.115, 0.128], material: 1 },
  { min: [-0.41, -0.115, 0.128], max: [0.41, -0.093, 0.133], material: 3 },
  { min: [0.24, 0.035, 0.128], max: [0.36, 0.075, 0.132], material: 3 },
];

// Horizontal vent slats across the front panel.
for (let i = 0; i < 6; i += 1) {
  const y = -0.07 + i * 0.028;
  boxes.push({ min: [-0.34, y, 0.128], max: [0.34, y + 0.012, 0.134], material: 2 });
}

const positions = [];
const normals = [];
const materialIndices = materials.map(() => []);

for (const item of boxes) {
  const geo = boxGeometry(item.min, item.max);
  const base = positions.length / 3;
  positions.push(...geo.verts);
  normals.push(...geo.norms);
  for (const index of geo.idx) materialIndices[item.material].push(base + index);
}

const positionArray = new Float32Array(positions);
const normalArray = new Float32Array(normals);
const indexArrays = materialIndices.map((indices) => new Uint16Array(indices));

const chunks = [Buffer.from(positionArray.buffer), Buffer.from(normalArray.buffer)];
const indexViews = [];
let offset = chunks[0].length + chunks[1].length;
for (const arr of indexArrays) {
  const buf = Buffer.from(arr.buffer);
  indexViews.push({ offset, length: buf.length });
  chunks.push(buf);
  offset += buf.length;
}

const binary = Buffer.concat(chunks);

const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < positionArray.length; i += 3) {
  for (let axis = 0; axis < 3; axis += 1) {
    min[axis] = Math.min(min[axis], positionArray[i + axis]);
    max[axis] = Math.max(max[axis], positionArray[i + axis]);
  }
}

const gltf = {
  asset: { version: "2.0", generator: "PureCharge model builder" },
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ mesh: 0, name: "PureCharge split unit" }],
  meshes: [
    {
      primitives: materials.map((_, i) => ({
        attributes: { POSITION: 0, NORMAL: 1 },
        indices: 2 + i,
        material: i,
      })),
    },
  ],
  materials: materials.map((m) => ({
    name: m.name,
    doubleSided: true,
    pbrMetallicRoughness: {
      baseColorFactor: m.color,
      metallicFactor: m.metallic,
      roughnessFactor: m.roughness,
    },
  })),
  accessors: [
    {
      bufferView: 0,
      componentType: 5126,
      count: positionArray.length / 3,
      type: "VEC3",
      min,
      max,
    },
    { bufferView: 1, componentType: 5126, count: normalArray.length / 3, type: "VEC3" },
    ...indexArrays.map((arr, i) => ({
      bufferView: 2 + i,
      componentType: 5123,
      count: arr.length,
      type: "SCALAR",
    })),
  ],
  bufferViews: [
    { buffer: 0, byteOffset: 0, byteLength: chunks[0].length, target: 34962 },
    { buffer: 0, byteOffset: chunks[0].length, byteLength: chunks[1].length, target: 34962 },
    ...indexViews.map((view, i) => ({
      buffer: 0,
      byteOffset: view.offset,
      byteLength: view.length,
      target: 34963,
    })),
  ],
  buffers: [
    {
      byteLength: binary.length,
      uri: `data:application/octet-stream;base64,${binary.toString("base64")}`,
    },
  ],
};

mkdirSync(outputDir, { recursive: true });
const gltfFile = path.join(outputDir, "purecharge-ac.gltf");
writeFileSync(gltfFile, JSON.stringify(gltf));

// GLB: Scene Viewer and AR Quick Look are far more reliable with a binary glTF.
const glbGltf = { ...gltf, buffers: [{ byteLength: binary.length }] };
const jsonBuffer = Buffer.from(JSON.stringify(glbGltf), "utf8");
const jsonChunk = Buffer.concat([jsonBuffer, Buffer.alloc((4 - (jsonBuffer.length % 4)) % 4, 0x20)]);
const binChunk = Buffer.concat([binary, Buffer.alloc((4 - (binary.length % 4)) % 4, 0)]);

const glbHeader = Buffer.alloc(12);
glbHeader.writeUInt32LE(0x46546c67, 0); // "glTF"
glbHeader.writeUInt32LE(2, 4);
glbHeader.writeUInt32LE(12 + 8 + jsonChunk.length + 8 + binChunk.length, 8);

const jsonHeader = Buffer.alloc(8);
jsonHeader.writeUInt32LE(jsonChunk.length, 0);
jsonHeader.writeUInt32LE(0x4e4f534a, 4); // "JSON"

const binHeader = Buffer.alloc(8);
binHeader.writeUInt32LE(binChunk.length, 0);
binHeader.writeUInt32LE(0x004e4942, 4); // "BIN\0"

const glbFile = path.join(outputDir, "purecharge-ac.glb");
writeFileSync(glbFile, Buffer.concat([glbHeader, jsonHeader, jsonChunk, binHeader, binChunk]));

console.log(`Wrote ${gltfFile} and ${glbFile} (${binary.length} bytes binary)`);
