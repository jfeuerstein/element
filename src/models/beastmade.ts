// Animals modelled in Blender. Their data is packed by tools/blender/beasts: one half of the body, turned over here for the other side, then whatever is not the same on both.
import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import { BeastPack, BEASTS } from './beasts.data';
import type { Beast } from './animals';
import { celMat, hullMat } from './skin';
/** `?beasts=old` in the address shows the animals built in code instead, to compare. */
const OFF = typeof location !== 'undefined' && /[?&]beasts=old/.test(location.search);
export const isMade = (kind: string) => !OFF && kind in BEASTS;
/** The second letter of a joint's name is its side: f1l and f2l are the two lower forelegs. */
const other = (n: string) => n.replace(/^(.)([12])/, (_, a, c) => a + (c === '1' ? '2' : '1'));
function geo(h: BeastPack) {
  const b = unzlibSync(Uint8Array.from(atob(h.z), c => c.charCodeAt(0))), n = h.n, H = h.h, N = n + H, g = new THREE.BufferGeometry(); let at = 0;
  const take = (rows: number, bytes: number) => { const o = new Uint8Array(rows * bytes); for (let k = 0; k < bytes; k++) for (let i = 0; i < rows; i++) o[i * bytes + k] = b[at++]; return o; };
  const P = new Uint16Array(take(n, 6).buffer); for (let i = 3; i < P.length; i++) P[i] += P[i - 3];
  const p = new Float32Array(N * 3), no = new Float32Array(N * 3), hu = new Float32Array(N * 3), c = new Float32Array(N * 3), f = new Float32Array(N * 4), fo = new Float32Array(N * 4), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4);
  for (let i = 0; i < n * 3; i++) p[i] = h.lo[i % 3] + (P[i] / 8191) * (h.hi[i % 3] - h.lo[i % 3]);
  const dir = (a: Uint16Array | Uint8Array, m: number, o: Float32Array) => { for (let i = 0; i < n; i++) { let x = (a[i * 2] / m) * 2 - 1, y = (a[i * 2 + 1] / m) * 2 - 1; const w = 1 - Math.abs(x) - Math.abs(y); if (w < 0) { const u = x; x = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(u)) * (y < 0 ? -1 : 1); } const l = Math.hypot(x, y, w) || 1; o[i * 3] = x / l; o[i * 3 + 1] = y / l; o[i * 3 + 2] = w / l; } };
  dir(new Uint16Array(take(n, 4).buffer), 511, no); dir(take(n, 2), 255, hu); const col = take(n, 1), lw = take(n, 1), j = take(n, 3), w = take(n, 2), d = new Uint16Array(take(h.t * 3, 2).buffer), C = h.pal.map(x => new THREE.Color(x)), ix = new Uint32Array((h.t + h.ht) * 3), J = h.bones.map(q => q[0]), flip = J.map(q => Math.max(0, J.indexOf(J.includes(other(q)) ? other(q) : q)));
  for (let i = 0, v = 0; i < d.length; i++) { v += d[i] & 1 ? -((d[i] + 1) >> 1) : d[i] >> 1; ix[i] = v; }
  const small = h.meta.small ? 9 : 0;
  for (let i = 0; i < n; i++) { const q = C[col[i]], k = lw[i] / 50, e = i * 3, e4 = i * 4; hu[e] *= Math.max(0.01, k); hu[e + 1] *= Math.max(0.01, k); hu[e + 2] *= Math.max(0.01, k); c[e] = q.r; c[e + 1] = q.g; c[e + 2] = q.b; if (!lw[i]) f[e4] = 99; if (small) { fo[e4 + 1] = 100; fo[e4 + 2] = small; } const a = w[i * 2], s = w[i * 2 + 1]; si[e4] = j[e]; si[e4 + 1] = j[e + 1]; si[e4 + 2] = j[e + 2]; sw[e4] = (255 - a - s) / 255; sw[e4 + 1] = a / 255; sw[e4 + 2] = s / 255; }
  for (let i = 0; i < H; i++) { const a = i, o = n + i; for (const v of [p, no, hu]) { v[o * 3] = -v[a * 3]; v[o * 3 + 1] = v[a * 3 + 1]; v[o * 3 + 2] = v[a * 3 + 2]; } for (let k = 0; k < 3; k++) c[o * 3 + k] = c[a * 3 + k]; for (let k = 0; k < 4; k++) { f[o * 4 + k] = f[a * 4 + k]; fo[o * 4 + k] = fo[a * 4 + k]; si[o * 4 + k] = flip[si[a * 4 + k]]; sw[o * 4 + k] = sw[a * 4 + k]; } }
  for (let t = 0; t < h.ht; t++) { const o = (h.t + t) * 3; ix[o] = ix[t * 3] + n; ix[o + 1] = ix[t * 3 + 2] + n; ix[o + 2] = ix[t * 3 + 1] + n; }
  const F = (name: string, a: Float32Array | Uint16Array, size: number) => g.setAttribute(name, new THREE.BufferAttribute(a, size)); F('position', p, 3); F('normal', no, 3); F('aHull', hu, 3); F('color', c, 3); F('aFace', f, 4); F('aFold', fo, 4); F('skinIndex', si, 4); F('skinWeight', sw, 4); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g;
}
/** One leg: its joints from the top, and where each one and the sole rest. */
export interface Limb { b: THREE.Object3D[]; at: [y: number, z: number][]; front: boolean; side: number; hip: THREE.Object3D }
export interface Rigged extends Beast { rest: Map<string, THREE.Vector3>; j: Map<string, THREE.Object3D>; limbs: Limb[]; meta: Record<string, any>; phase: number; last: number; seed: number }
const cache = new Map<string, { g: THREE.BufferGeometry; m: THREE.Material }>();
export function madeBeast(kind: string): Rigged {
  const h = BEASTS[kind], root = new THREE.Group(), bones: THREE.Bone[] = [], ix = new Map<string, number>(), rest = new Map<string, THREE.Vector3>(), at = h.bones.map(q => new THREE.Vector3(...(q[2] as [number, number, number])));
  h.bones.forEach(([n]) => { const b = new THREE.Bone(); b.name = n; ix.set(n, bones.length); bones.push(b); }); h.bones.forEach(([n, p], i) => { const k = p ? ix.get(p)! : -1; bones[i].position.copy(at[i]); if (k >= 0) bones[i].position.sub(at[k]); (k < 0 ? root : bones[k]).add(bones[i]); rest.set(n, at[i]); }); root.updateMatrixWorld(true);
  let c = cache.get(kind); if (!c) cache.set(kind, c = { g: geo(h), m: celMat(null) });
  const mesh = new THREE.SkinnedMesh(c.g, c.m), hull = new THREE.SkinnedMesh(c.g, hullMat), sk = new THREE.Skeleton(bones); mesh.bind(sk, new THREE.Matrix4()); hull.bind(sk, new THREE.Matrix4()); mesh.castShadow = true; mesh.frustumCulled = hull.frustumCulled = false; root.add(mesh, hull);
  const j = new Map<string, THREE.Object3D>(h.bones.map(([n], i) => [n, bones[i]])), B = (n: string) => j.get(n) ?? new THREE.Object3D(), list = (r: RegExp) => h.bones.filter(q => r.test(q[0])).map(q => j.get(q[0])!), limbs: Limb[] = [];
  for (const n of ['f1', 'f2', 'b1', 'b2']) if (j.has(n)) { const names = [n, n + 'l', n + 'm', n + 'p'].filter(q => j.has(q)), P = names.map(q => rest.get(q)!), sole = (h.meta.sole as Record<string, number[]>)?.[n[0]] ?? [0.0, P[P.length - 1].z]; limbs.push({ b: names.map(B), at: [...P.map(q => [q.y, q.z] as [number, number]), sole as [number, number]], front: n[0] === 'f', side: n[1] === '1' ? 1 : -1, hip: B(h.bones[ix.get(n)!][1]) }); }
  return { root, body: B('body'), neck: B('neck'), head: B('head'), legs: [], tail: list(/^t[a-z]$/), wings: list(/^w/), kind, u: (c.m as any).userData.u, hull, y0: B('body').position.y, rest, j, limbs, meta: h.meta, phase: 0, last: NaN, seed: 0 };
}
