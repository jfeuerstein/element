// The building kit of the Stair Country, modelled in tools/blender/props/stair. Rows: how the houses are put together, and how high one stands on their roofs. What fits on what is written in docs/world/stair-kit.md.
import * as THREE from 'three';
import { Geo } from '../../models/geo';
import type { Kit } from '../../models/kit';
import { addPack, dropPack, stamp } from '../../models/parts';
import type { Over } from '../../models/rooftop';
/** Nothing of it is in the game before this is called, and nothing after `leaveStair`. */
export const loadStair = async () => addPack('stair', await import('./parts.data')), leaveStair = () => dropPack('stair');

/** The upper floors of each house from below, one letter each: A three windows, B a loft with a loading door, C the long window. The far forms are modelled from this same row. */
export const UPPER = { A: ['', 'A', 'CA', 'ACA', 'CAAC'], B: ['', 'B', 'BB', 'BAB', 'BBAB'], C: ['', 'C', 'CA', 'AAC', 'ACAA'], K: ['CD'] } as Record<string, string[]>;
/** Paint on shutters, doors and galleries, one for each stamp: strong colour is kept for people. */
const PAINT: Record<string, number> = { A1: 0x768272, A2: 0x72818a, A3: 0x86705f, A4: 0x768272, A5: 0x72818a, B1: 0x7d7460, B2: 0x86705f, B3: 0x72818a, B4: 0x7d7460, B5: 0x86705f, C1: 0x72818a, C2: 0x958764, C3: 0x768272, C4: 0x86705f, C5: 0x958764, K3: 0x72818a };
/** Five limes. A house is stamped in plain lime and each copy is multiplied by one of these, so timber and roof turn a shade with the wall. */
export const LIMES = [[1.03, 1, 0.93], [1.02, 0.9, 0.68], [0.8, 0.92, 0.96], [1.02, 0.82, 0.71], [0.86, 0.94, 0.76]] as const, LIME = 0xe2dccb;
export const STAMPS = Object.keys(PAINT); export type Form = 'near' | 'middle' | 'far';
/** Metres: a quay floor, an upper floor, how far the first of them stands out, the front of the lowest floor from the middle of the house, and the two roofs: half their width, their height, where their middle lies. */
export const Q = 3.2, UP = 2.6, JETTY = 0.45, FRONT = 4.5, ROOF_G = { half: 3.32, h: 2.3, z: 0 }, ROOF_E = { half: 5.45, h: 2.3, z: 0.225 };
export const floors = (id: string) => UPPER[id[0]].find(u => u.length === +id[1] - 1)!, wallTop = (id: string) => Q + UP * (+id[1] - 1), keelAlong = (id: string) => id[0] !== 'C';
export type Row = [part: string, x: number, y: number, z: number, ry: number, /** how much wider than it was modelled */ wide?: number];
/** What a house is made of. Its origin is the middle of its 6 x 9 m at the height of the street; it looks along +z. The far form is one part. */
export function rows(id: string, form: Form): Row[] {
  if (form === 'far') return [['far' + id, 0, 0, 0, 0]];
  const M = form === 'middle' ? 'M' : '', up = floors(id), kind = id[0], top = wallTop(id), P = Math.PI, H = P / 2, F = FRONT + JETTY, mid = JETTY / 2, K = kind === 'K', cx = K ? mid : 0, wide = K ? 1 + JETTY / 6 : 1, R: Row[] = [['quay' + (K ? 'C' : kind) + M, 0, 0, FRONT, 0], ['backQ' + M, 0, 0, -FRONT, P]], put = (n: string, x: number, y: number, z: number, ry = 0, w = 1) => { R.push([n + M, x, y, z, ry, w]); };
  for (const s of K ? [-1] : [-1, 1]) put('sideQ', s * 3, 0, 0, s * H);
  [...up].forEach((u, i) => { const y = Q + i * UP; put('up' + u, cx, y, F, 0, wide); put('backU', cx, y, -FRONT, P, wide); for (const s of K ? [-1] : [-1, 1]) put('sideU', s * 3, y, mid, s * H); });
  put(keelAlong(id) ? 'roofG' : 'roofE', cx, top, 0, 0, wide); if (keelAlong(id) && !M) R.push(['ridge', cx, top + ROOF_G.h + 0.15, 5.75, 0]);
  if (kind === 'B') put('hoist', 0, top + 1.42, F);
  if (kind === 'C') { put('chimney', id === 'C3' ? 1.7 : -1.7, top + 1.62, -0.9); if (up.length > 2) put('gallery', 0, top - UP, F); }
  if (kind === 'A' && up.length) put('chimney', up.length % 2 ? 1.5 : -1.5, top + 1.2, -2.4, H);
  if (K) { put('quayA', 3, 0, 1.5, H); put('sideK', 3, 0, -3, H); put('underK', 3, Q, FRONT); [...up].forEach((u, i) => { const y = Q + i * UP; put(u === 'C' ? 'upA' : 'up' + u, 3 + JETTY, y, F - 3, H); put('sideKU', 3 + JETTY, y, F - 6 - 1.725, H); }); put('bay', 3 + JETTY, top - UP, F); }
  return R;
}
/** One stamp in one form, poured into as many geometries as it has surfaces: walls and roof, and the panes that light up at night. For InstancedMesh with MATS.solid and MATS.win. */
export function houseGeo(id: string, form: Form) {
  const to = [new Geo(), new Geo(), new Geo(), new Geo()], M = new THREE.Matrix4(), N = new THREE.Matrix3(), T = [LIME, PAINT[id]]; for (const [n, x, y, z, ry, w = 1] of rows(id, form)) { M.makeRotationY(ry).scale(new THREE.Vector3(w, 1, 1)).setPosition(x, y, z); N.getNormalMatrix(M); stamp(to, n, M, N, T); }
  const pour = (g: Geo) => { const n = g.p.length / 3, P = g.p.done, S = new Int8Array(n * 4), C = new Uint16Array(n * 4), a = g.n.a, c = g.c.a; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { S[i * 4 + k] = Math.round(a[i * 3 + k] * 127); C[i * 4 + k] = Math.min(65535, c[i * 3 + k] * 65535); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(S, 4), 3, 0, true)); o.setAttribute('color', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(C, 4), 3, 0, true)); return o; };
  return { solid: pour(to[0]), win: pour(to[2]) };
}
/** The line of the roofs from keel (0) to eave (1), as in m_house.py. */
const KEEL = [[0, 1], [0.05, 0.875], [0.13, 0.765], [0.26, 0.68], [0.42, 0.605], [0.58, 0.495], [0.72, 0.35], [0.84, 0.19], [0.93, 0.07], [1, 0.01]];
export const hullOver = (half: number, h: number, alongX = false): Over => (x, z) => { const s = Math.min(1, Math.abs(alongX ? z : x) / half); for (let i = 1; i < KEEL.length; i++) if (s <= KEEL[i][0]) { const [a, u] = KEEL[i - 1], [b, v] = KEEL[i]; return h * (u + ((v - u) * (s - a)) / (b - a)) + 0.05; } return 0.05; };
/** What one runs into and stands on: walls to climb, a roof that carries over its whole width, the gallery's floor. Call after `k.at`; x, y, z, ry as for the stamp. */
export function houseCols(k: Kit, id: string, x = 0, y = 0, z = 0, ry = 0) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx: number, lz: number): [number, number] => [x + lx * c + lz * s, z - lx * s + lz * c], top = wallTop(id), n = +id[1], G = keelAlong(id), r = G ? ROOF_G : ROOF_E, box = (w: number, h: number, d: number, lx: number, ly: number, lz: number, o = {}) => { const [px, pz] = at(lx, lz); k.col(w, h, d, px, y + ly, pz, o, ry); }, K = id[0] === 'K' ? JETTY : 0;
  box(6, Q, 9, 0, 0, 0); if (n > 1) box(6 + K, top - Q, 9 + JETTY, K / 2, Q, JETTY / 2);
  { const [w, d] = G ? [r.half * 2 + K, 10.8] : [6.3, r.half * 2], [px, pz] = at(G ? K / 2 : 0, G ? 0.45 : r.z), [wx, wz] = k.w(px, pz), a = k.ry + ry; k.cols.push(k.ph.add({ x: wx, z: wz, y0: k.y + y + top, y1: k.y + y + top + r.h, hw: w / 2, hd: d / 2, s: Math.sin(a), c: Math.cos(a), solid: false, surf: 'wood', group: k.name, over: hullOver(w > 7 ? w / 2 : r.half, r.h, !G) })); }
  if (id[0] === 'C' && n > 3) { box(5.8, 0.06, 0.9, 0, top - UP - 0.03, FRONT + JETTY + 0.45, { climb: false }); box(5.8, 0.9, 0.08, 0, top - UP, FRONT + JETTY + 0.9); }
  if (K) { const [bx, bz] = at(3 + JETTY - 0.22, FRONT + JETTY - 0.22); k.colCyl(1.15, UP + 0.4, bx, y + top - UP, bz); } // the bay
  return k;
}
