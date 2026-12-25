// The building kit of the Stair Country, modelled in tools/blender/props/stair. Rows: how the houses are put together, and how high one stands on their roofs. What fits on what is written in docs/world/stair-kit.md.
import * as THREE from 'three';
import { Geo } from '../../models/geo';
import type { Kit } from '../../models/kit';
import { addPack, dropPack, stamp } from '../../models/parts';
import type { Over } from '../../models/rooftop';
import { inkMat } from '../../render/ink';
/** Nothing of it is in the game before this is called, and nothing after `leaveStair`. */
export const loadStair = async () => addPack('stair', await import('./parts.data')), leaveStair = () => dropPack('stair');

/** The upper floors of each house from below, one letter each: A an open gallery, B a store with a loading door, C the long window. The far forms are modelled from this same row. */
export const UPPER = { A: ['', 'A', 'CA', 'ACA', 'CAAC'], B: ['', 'B', 'BB', 'BAB', 'BBAB'], C: ['', 'C', 'CA', 'AAC', 'ACAA'], K: ['CD'] } as Record<string, string[]>;
/** Every basin has one glaze: the first on ridges and the ends of the tiles, the second on doors, shutters and cloth. Everything else on a house keeps to stone and timber. */
export const GLAZES = { /** honey and crust */ fourth: [0xb0862c, 0x8d5c36] } as const, /** what hangs over the counters and rails, one for each stamp in turn */ CLOTHS = [0xb9543a, 0x3f6272, 0xe3cf9c, 0x9c7a2e, 0x5f7f5a] as const, LIME = 0xe6e0cf;
/** Five limes. A house is stamped in plain lime and each copy is multiplied by one of these, so timber and roof turn a shade with the wall. */
export const LIMES = [[1.02, 1, 0.94], [1.02, 0.93, 0.78], [0.86, 0.93, 0.95], [1.02, 0.88, 0.8], [0.9, 0.95, 0.83]] as const;
export const STAMPS = Object.entries(UPPER).flatMap(([k, u]) => u.map(f => k + (f.length + 1))); export type Form = 'near' | 'middle' | 'far';
/** Metres: a quay floor, an upper floor, how far the first of them stands out, the front of the lowest floor from the middle of the house. */
export const Q = 3.2, UP = 2.6, JETTY = 0.45, FRONT = 4.5;
/** The two roofs as in m_house.py: half their width and depth, where their middle lies, their height, the foot of their tiles, how far their corners are lifted. G is sloped on all four sides: V half the length of its upper part, G where its small gables stand. */
export const ROOF_E = { W: 3.3, D: 5.55, z: 0.3, h: 2.55, y: -0.24, L: 0.44 }, ROOF_G = { W: 3.42, D: 5.55, z: 0.3, h: 2.55, y: -0.24, L: 0.62, V: 2.15, G: 1.95 };
const rise = (t: number) => 0.6 * t + 0.4 * t * t, BACK = 0.09;
/** How high the tiles lie over the top of the wall; x, z from the middle of the roof. */
export const overE: Over = (x, z) => { const r = ROOF_E, t = Math.max(0, 1 - Math.abs(z) / r.D); return r.y + r.h * rise(t) + r.L * Math.abs(x / r.W) ** 2.5 * (1 - 0.22 * t) + BACK; };
export const overG: Over = (x, z) => { const r = ROOF_G, ax = Math.abs(x), az = Math.abs(z), dz = r.D - az, dx = r.W - ax, d = Math.max(0, ax > r.V ? Math.min(dz, dx) : dz), u = dz <= dx || ax <= r.V ? ax / Math.max(r.W - d, 0.01) : az / Math.max(r.D - d, 0.01), k = Math.max(0, 1 - d / 1.9); return r.y + r.h * rise(d / r.D) + r.L * k * k * Math.min(1, u) ** 4 + 0.2 * (ax / r.V) ** 2.5 * (1 - k) + BACK; };
export const floors = (id: string) => UPPER[id[0]].find(u => u.length === +id[1] - 1)!, wallTop = (id: string) => Q + UP * (+id[1] - 1), /** sloped on all four sides, or only to the water and the alley */ hipped = (id: string) => 'AK'.includes(id[0]);
export type Row = [part: string, x: number, y: number, z: number, ry: number, /** how much wider than it was modelled */ wide?: number];
/** What a house is made of. Its origin is the middle of its 6 x 9 m at the height of the street; it looks along +z. The far form is one part. */
export function rows(id: string, form: Form): Row[] {
  if (form === 'far') return [['far' + id, 0, 0, 0, 0]];
  const M = form === 'middle' ? 'M' : '', up = floors(id), kind = id[0], top = wallTop(id), P = Math.PI, H = P / 2, F = FRONT + JETTY, mid = JETTY / 2, K = kind === 'K', cx = K ? mid : 0, wide = K ? 1 + JETTY / 6 : 1, R: Row[] = [['quay' + (K ? 'C' : kind) + M, 0, 0, FRONT, 0], ['backQ' + M, 0, 0, -FRONT, P]], put = (n: string, x: number, y: number, z: number, ry = 0, w = 1) => { R.push([n + M, x, y, z, ry, w]); };
  for (const s of K ? [-1] : [-1, 1]) put('sideQ', s * 3, 0, 0, s * H);
  [...up].forEach((u, i) => { const y = Q + i * UP; put('up' + u, cx, y, F, 0, wide); put(K ? 'skirtK' : 'skirt', cx, y, F, 0); put('backU', cx, y, -FRONT, P, wide); for (const s of K ? [-1] : [-1, 1]) put((i + (s > 0 ? 1 : 0)) % 2 ? 'sideW' : 'sideU', s * 3, y, mid, s * H); });
  put(hipped(id) ? 'roofG' : 'roofE', cx, top, 0, 0, wide);
  if (!M) for (const s of [-1, 1]) { const r = hipped(id) ? ROOF_G.G * 1.09 : ROOF_E.W, y = (hipped(id) ? overG(r, 0) : overE(r, 0)) - BACK; R.push(['ridge', cx + s * r * wide, top + y + 0.1, ROOF_E.z, s * H]); }
  if (kind === 'B') put('hoist', 0, top - 0.5, F);
  if (kind === 'C') put('chimney', id === 'C3' ? 1.7 : -1.7, top + 1.9, -1.7);
  if (kind === 'A' && up.length) put('chimney', up.length % 2 ? 1.2 : -1.2, top + 1.7, -2.2);
  if (K) { put('quayA', 3, 0, 1.5, H); put('sideK', 3, 0, -3, H); [...up].forEach((u, i) => { const y = Q + i * UP; put(u === 'C' ? 'upA' : 'up' + u, 3 + JETTY, y, F - 3, H); put('sideKU', 3 + JETTY, y, F - 6 - 1.725, H); }); put('bay', 3 + JETTY, top - UP, F); }
  return R;
}
/** One stamp in one form, poured into as many geometries as it has surfaces: walls and roof, and the panes that light up at night. For InstancedMesh with WALLS and MATS.win. */
export function houseGeo(id: string, form: Form, glaze: readonly number[] = GLAZES.fourth) {
  const to = [new Geo(), new Geo(), new Geo(), new Geo()], M = new THREE.Matrix4(), N = new THREE.Matrix3(), T = [LIME, ...glaze, CLOTHS[(id.charCodeAt(0) + +id[1]) % 5]]; for (const [n, x, y, z, ry, w = 1] of rows(id, form)) { M.makeRotationY(ry).scale(new THREE.Vector3(w, 1, 1)).setPosition(x, y, z); N.getNormalMatrix(M); stamp(to, n, M, N, T); }
  const pour = (g: Geo) => { const n = g.p.length / 3, P = g.p.done, S = new Int8Array(n * 4), C = new Uint16Array(n * 4), a = g.n.a, c = g.c.a; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { S[i * 4 + k] = Math.round(a[i * 3 + k] * 127); C[i * 4 + k] = Math.min(65535, c[i * 3 + k] * 65535); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(S, 4), 3, 0, true)); o.setAttribute('color', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(C, 4), 3, 0, true)); return o; };
  return { solid: pour(to[0]), win: pour(to[2]) };
}
/** The surface of these houses: large lime walls keep a few broad stains and no specks. Shared by all of them; made at the first call. */
let walls: THREE.Material | null = null; export const wallMat = () => (walls ??= inkMat({ vertexColors: true, key: 'solid', calm: true }));
/** What one runs into and stands on: walls to climb, a roof that carries over its whole width. Call after `k.at`; x, y, z, ry as for the stamp. */
export function houseCols(k: Kit, id: string, x = 0, y = 0, z = 0, ry = 0) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx: number, lz: number): [number, number] => [x + lx * c + lz * s, z - lx * s + lz * c], top = wallTop(id), n = +id[1], r = hipped(id) ? ROOF_G : ROOF_E, over = hipped(id) ? overG : overE, box = (w: number, h: number, d: number, lx: number, ly: number, lz: number, o = {}) => { const [px, pz] = at(lx, lz); k.col(w, h, d, px, y + ly, pz, o, ry); }, K = id[0] === 'K' ? JETTY : 0, wide = 1 + K / 6;
  box(6, Q, 9, 0, 0, 0); if (n > 1) box(6 + K, top - Q, 9 + JETTY, K / 2, Q, JETTY / 2);
  { const [px, pz] = at(K / 2, r.z), [wx, wz] = k.w(px, pz), a = k.ry + ry; k.cols.push(k.ph.add({ x: wx, z: wz, y0: k.y + y + top, y1: k.y + y + top + r.h, hw: r.W * wide, hd: r.D, s: Math.sin(a), c: Math.cos(a), solid: false, surf: 'wood', group: k.name, over: K ? (u, v) => over(u / wide, v) : over })); }
  if (K) { const [bx, bz] = at(3 + JETTY - 0.22, FRONT + JETTY - 0.22); k.colCyl(1.15, UP + 0.4, bx, y + top - UP, bz); } // the bay
  return k;
}
