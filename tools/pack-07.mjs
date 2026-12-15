// Packs the first mesh of a .glb into a tiny binary for effect 07:
// header (Uint32 vertexCount, Uint32 indexCount, Float32 min[3], Float32 max[3])
// then Int16 positions (quantised to the bounding box) and Uint16 indices.
// Normals, UVs and textures are dropped; the page recomputes normals.
// Usage: node tools/pack-07.mjs in.glb out.bin
import fs from 'node:fs';

const [, , src, out] = process.argv;
const buf = fs.readFileSync(src);
const jsonLen = buf.readUInt32LE(12);
const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString());
const binStart = 20 + jsonLen + 8;
const bin = buf.subarray(binStart);

function read(accIndex) {
  const acc = gltf.accessors[accIndex];
  const view = gltf.bufferViews[acc.bufferView];
  const n = { VEC3: 3, SCALAR: 1 }[acc.type];
  const off = (view.byteOffset || 0) + (acc.byteOffset || 0);
  const T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[acc.componentType];
  const stride = view.byteStride ? view.byteStride / T.BYTES_PER_ELEMENT : n;
  const src = new T(bin.buffer.slice(bin.byteOffset + off, bin.byteOffset + off + (acc.count - 1) * stride * T.BYTES_PER_ELEMENT + n * T.BYTES_PER_ELEMENT));
  const outArr = new (T === Float32Array ? Float32Array : Uint32Array)(acc.count * n);
  for (let i = 0; i < acc.count; i++) for (let k = 0; k < n; k++) outArr[i * n + k] = src[i * stride + k];
  return outArr;
}

const prim = gltf.meshes[0].primitives[0];
const pos = read(prim.attributes.POSITION);
const idx = read(prim.indices);
const vc = pos.length / 3;
if (vc > 65535) throw new Error('too many vertices for Uint16 indices');
const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < vc; i++) for (let k = 0; k < 3; k++) {
  min[k] = Math.min(min[k], pos[i * 3 + k]);
  max[k] = Math.max(max[k], pos[i * 3 + k]);
}
const q = new Int16Array(vc * 3);
for (let i = 0; i < vc; i++) for (let k = 0; k < 3; k++) {
  const t = (pos[i * 3 + k] - min[k]) / (max[k] - min[k] || 1);
  q[i * 3 + k] = Math.round(t * 65535 - 32768);
}
const head = new ArrayBuffer(32);
const dv = new DataView(head);
dv.setUint32(0, vc, true);
dv.setUint32(4, idx.length, true);
for (let k = 0; k < 3; k++) {
  dv.setFloat32(8 + k * 4, min[k], true);
  dv.setFloat32(20 + k * 4, max[k], true);
}
const pad = (q.byteLength % 4) ? 2 : 0; // keep the index block 2-byte aligned (it already is)
fs.writeFileSync(out, Buffer.concat([
  Buffer.from(head), Buffer.from(q.buffer), Buffer.alloc(pad), Buffer.from(Uint16Array.from(idx).buffer),
]));
console.log(out, 'verts', vc, 'tris', idx.length / 3, 'bytes', fs.statSync(out).size, 'pad', pad);
