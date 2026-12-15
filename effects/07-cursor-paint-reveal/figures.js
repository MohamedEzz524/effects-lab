import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Loads a mesh packed by tools/pack-07.mjs into a BufferGeometry. */
export async function loadPacked(url) {
  const buf = await (await fetch(url)).arrayBuffer();
  const dv = new DataView(buf);
  const vc = dv.getUint32(0, true);
  const ic = dv.getUint32(4, true);
  const min = [0, 1, 2].map((k) => dv.getFloat32(8 + k * 4, true));
  const max = [0, 1, 2].map((k) => dv.getFloat32(20 + k * 4, true));
  const q = new Int16Array(buf, 32, vc * 3);
  const pad = (vc * 6) % 4 ? 2 : 0;
  const idx = new Uint16Array(buf, 32 + vc * 6 + pad, ic);
  const pos = new Float32Array(vc * 3);
  for (let i = 0; i < vc * 3; i++) {
    const k = i % 3;
    pos[i] = min[k] + ((q[i] + 32768) / 65535) * (max[k] - min[k]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(new THREE.BufferAttribute(Uint16Array.from(idx), 1));
  return g;
}

const only = (g) => {
  // Keep position + normal so different sources can be merged.
  for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
  if (!g.index) g = toIndexed(g);
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
};
function toIndexed(g) {
  const n = g.attributes.position.count;
  g.setIndex([...Array(n).keys()]);
  return g;
}

/** Centre a geometry on its bounding box and scale its height to `h`. */
function fitHeight(g, h) {
  g.computeBoundingBox();
  const b = g.boundingBox;
  const c = b.getCenter(new THREE.Vector3());
  g.translate(-c.x, -c.y, -c.z);
  const s = h / (b.max.y - b.min.y);
  g.scale(s, s, s);
  return g;
}

// Units: the bust (Lee Perry-Smith scan, head and shoulders) is 1 tall,
// centred on its bounding box, facing +z. Shoulders are cut flat at y = -0.5,
// the chin sits near y = -0.06 and the top of the head at y = 0.5.

export function bustGeometry(headRaw) {
  const g = fitHeight(headRaw.clone(), 1.0);
  g.computeVertexNormals();
  return only(g);
}

export function skeletonGeometry(skullRaw, { skullYaw = 0, skullPitch = 0, skullH = 0.44, skullY = 0.215, skullZ = -0.01 } = {}) {
  const skull = skullRaw.clone();
  skull.rotateY(skullYaw);
  skull.rotateX(skullPitch);
  fitHeight(skull, skullH);
  skull.translate(0, skullY, skullZ);
  skull.computeVertexNormals();
  const parts = [skull];
  const tube = (pts, r, seg = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 8, false);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // Neck and upper back: rounded vertebrae with a spur pointing back.
  for (let i = 0; i < 10; i++) {
    const y = -0.02 - i * 0.05;
    const z = -0.07 - Math.max(0, i - 5) * 0.012;
    const v = new THREE.CylinderGeometry(0.034, 0.037, 0.034, 14);
    v.translate(0, y, z);
    parts.push(v);
    const spur = new THREE.BoxGeometry(0.022, 0.022, 0.06);
    spur.translate(0, y - 0.006, z - 0.05);
    parts.push(spur);
  }

  // Clavicles: an S-curve from the top of the sternum out to each shoulder.
  for (const s of [-1, 1]) {
    parts.push(tube([V(0.025 * s, -0.285, 0.085), V(0.15 * s, -0.27, 0.085), V(0.28 * s, -0.26, 0.02), V(0.39 * s, -0.275, -0.04)], 0.014));
  }

  // Sternum.
  const st = new THREE.BoxGeometry(0.045, 0.2, 0.02);
  st.translate(0, -0.39, 0.1);
  parts.push(st);

  // Ribs: arcs from the spine round the side to the front, below the clavicles.
  for (let i = 0; i < 5; i++) {
    const y = -0.31 - i * 0.045;
    const w = 0.2 + Math.sin(((i + 1) / 6) * Math.PI) * 0.1;
    for (const s of [-1, 1]) {
      parts.push(tube([V(0.03 * s, y + 0.01, -0.12), V(w * 0.75 * s, y + 0.015, -0.14), V(w * s, y - 0.03, -0.02), V(w * 0.7 * s, y - 0.065, 0.075), V(0.04 * s, y - 0.075, 0.1)], 0.01));
    }
  }

  return mergeGeometries(parts.map(only));
}
