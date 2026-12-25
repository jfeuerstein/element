// Animals modelled in Blender. Their data is packed by tools/blender/beasts: one half of the body, turned over here for the other side, then whatever is not the same on both.
import { byDistance, thinned, within } from './far';
import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import { BeastPack, BEASTS } from './beasts.data';
import type { Beast } from './animals';
import { beastHull } from './beastline';
import { celMat } from './skin';
import type { Foot } from './beastmove';
/** `?beasts=old` in the address shows the animals built in code instead, to compare. */
const OFF = typeof location !== 'undefined' && /[?&]beasts=old/.test(location.search);
export const isMade = (kind: string) => !OFF && kind in BEASTS;
/** The second letter of a joint's name is its side: f1l and f2l are the two lower forelegs. */
const other = (n: string) => n.replace(/^(.)([12])/, (_, a, c) => a + (c === '1' ? '2' : '1'));
function geo(h: BeastPack) {
  const b = unzlibSync(Uint8Array.from(atob(h.z), c => c.charCodeAt(0))), n = h.n, H = h.h, N = n + H, g = new THREE.BufferGeometry(); let at = 0;
  const take = (rows: number, bytes: number) => { const o = new Uint8Array(rows * bytes); for (let k = 0; k < bytes; k++) for (let i = 0; i < rows; i++) o[i * bytes + k] = b[at++]; return o; };
  const P = new Uint16Array(take(n, 6).buffer); const un = (v: number) => (v & 1 ? -((v + 1) >> 1) : v >> 1); for (let i = 0; i < P.length; i++) P[i] = un(P[i]) + (i > 2 ? P[i - 3] : 0);
  const p = new Float32Array(N * 3), no = new Float32Array(N * 3), hu = new Float32Array(N * 3), c = new Float32Array(N * 3), f = new Float32Array(N * 4), fo = new Float32Array(N * 4), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4);
  for (let i = 0; i < n * 3; i++) p[i] = h.lo[i % 3] + (P[i] / 8191) * (h.hi[i % 3] - h.lo[i % 3]);
  const dir = (a: Uint8Array, m: number, o: Float32Array) => { for (let i = 0; i < n; i++) { let x = (a[i * 2] / m) * 2 - 1, y = (a[i * 2 + 1] / m) * 2 - 1; const w = 1 - Math.abs(x) - Math.abs(y); if (w < 0) { const u = x; x = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(u)) * (y < 0 ? -1 : 1); } const l = Math.hypot(x, y, w) || 1; o[i * 3] = x / l; o[i * 3 + 1] = y / l; o[i * 3 + 2] = w / l; } };
  const Q = take(n, 2), H2 = take(n, 2); for (let i = 0; i < Q.length; i++) { Q[i] = (un(Q[i]) + (i > 1 ? Q[i - 2] : 0)) & 127; H2[i] += Q[i]; } dir(Q, 127, no); dir(H2, 127, hu); const col = take(n, 1), lw = take(n, 1), j = take(n, 3), w = take(n, 2), d = new Uint16Array(take(h.t * 3, 2).buffer), C = h.pal.map(x => new THREE.Color(x)), ix = new Uint32Array((h.t + h.ht) * 3), J = h.bones.map(q => q[0]), flip = J.map(q => Math.max(0, J.indexOf(J.includes(other(q)) ? other(q) : q)));
  for (let i = 0, v = 0; i < d.length; i++) { v += un(d[i]); ix[i] = v; }
  const small = h.meta.small ? 9 : 0, lit = (h.meta.lit ?? []) as number[]; /* how strongly each colour shines by itself */
  for (let i = 0; i < n; i++) { const q = C[col[i]], k = lw[i] / 50, e = i * 3, e4 = i * 4; hu[e] *= Math.max(0.01, k); hu[e + 1] *= Math.max(0.01, k); hu[e + 2] *= Math.max(0.01, k); c[e] = q.r; c[e + 1] = q.g; c[e + 2] = q.b; if (!lw[i]) f[e4] = 99; if (small) { fo[e4 + 1] = 100; fo[e4 + 2] = small; } if (lit[col[i]]) f[e4 + 1] = lit[col[i]]; const a = w[i * 2], s = w[i * 2 + 1]; si[e4] = j[e]; si[e4 + 1] = j[e + 1]; si[e4 + 2] = j[e + 2]; sw[e4] = (255 - a - s) / 255; sw[e4 + 1] = a / 255; sw[e4 + 2] = s / 255; }
  for (let i = 0; i < H; i++) { const a = i, o = n + i; for (const v of [p, no, hu]) { v[o * 3] = -v[a * 3]; v[o * 3 + 1] = v[a * 3 + 1]; v[o * 3 + 2] = v[a * 3 + 2]; } for (let k = 0; k < 3; k++) c[o * 3 + k] = c[a * 3 + k]; for (let k = 0; k < 4; k++) { f[o * 4 + k] = f[a * 4 + k]; fo[o * 4 + k] = fo[a * 4 + k]; si[o * 4 + k] = flip[si[a * 4 + k]]; sw[o * 4 + k] = sw[a * 4 + k]; } }
  for (let t = 0; t < h.ht; t++) { const o = (h.t + t) * 3; ix[o] = ix[t * 3] + n; ix[o + 1] = ix[t * 3 + 2] + n; ix[o + 2] = ix[t * 3 + 1] + n; }
  const F = (name: string, a: Float32Array | Uint16Array, size: number) => g.setAttribute(name, new THREE.BufferAttribute(a, size)); F('position', p, 3); F('normal', no, 3); F('aHull', hu, 3); F('color', c, 3); F('aFace', f, 4); F('aFold', fo, 4); F('skinIndex', si, 4); F('skinWeight', sw, 4); g.setIndex(new THREE.BufferAttribute(ix, 1));
  if (lit.length) { /* what shines is drawn last, with a paint of its own */ const a: number[] = [], z: number[] = []; for (let t = 0; t < ix.length; t += 3) (f[ix[t] * 4 + 1] > 0 ? z : a).push(ix[t], ix[t + 1], ix[t + 2]); ix.set(a); ix.set(z, a.length); g.addGroup(0, a.length, 0); g.addGroup(a.length, z.length, 1); } return g;
}
/** One leg: its joints from the top, and where each one and the sole rest. */
export interface Limb { b: THREE.Object3D[]; at: [y: number, z: number][]; front: boolean; side: number; hip: THREE.Object3D; /** how far out the sole and the top joint are */ x: number; x1: number; /** how far it can be folded, as a share of how it rests */ fold: number; /** where the top joint sits, and how far it may glide */ p0: THREE.Vector3; slide: number }
export interface Rigged extends Beast { rest: Map<string, THREE.Vector3>; j: Map<string, THREE.Object3D>; limbs: Limb[]; meta: Record<string, any>; phase: number; last: number; seed: number; /** set by the game for a mount: seconds off the ground, speed upwards, somebody in the saddle */ air: number; vy: number; ridden: boolean; tt: number; yaw0: number; yr: number; at0: THREE.Vector3; feet: Foot[]; still: number; lie: number; nap: number; lt: number; land: number; down: number; wa: number }
const cache = new Map<string, { g: THREE.BufferGeometry; m: THREE.Material; lit?: THREE.Material }>();
export function madeBeast(kind: string): Rigged {
  const h = BEASTS[kind], root = new THREE.Group(), bones: THREE.Bone[] = [], ix = new Map<string, number>(), rest = new Map<string, THREE.Vector3>(), at = h.bones.map(q => new THREE.Vector3(...(q[2] as [number, number, number])));
  h.bones.forEach(([n]) => { const b = new THREE.Bone(); b.name = n; ix.set(n, bones.length); bones.push(b); }); h.bones.forEach(([n, p], i) => { const k = p ? ix.get(p)! : -1; bones[i].position.copy(at[i]); if (k >= 0) bones[i].position.sub(at[k]); (k < 0 ? root : bones[k]).add(bones[i]); rest.set(n, at[i]); }); root.updateMatrixWorld(true);
  let c = cache.get(kind); if (!c) { const m = celMat(null); cache.set(kind, c = { g: thinned(geo(h)), m, lit: h.meta.lit ? celMat(null, { glow: 1.25, share: m.userData.u }) : undefined }); }
  const mesh = new THREE.SkinnedMesh(c.g, c.lit ? [c.m, c.lit] : c.m), hull = new THREE.SkinnedMesh(c.g, beastHull), sk = new THREE.Skeleton(bones); mesh.bind(sk, new THREE.Matrix4()); hull.bind(sk, new THREE.Matrix4()); for (const n in h.meta.big ?? {}) bones[ix.get(n)!].scale.setScalar(h.meta.big[n]); /* drawn larger than it was sculpted */ mesh.castShadow = true; byDistance(mesh, hull); c.g.computeBoundingSphere(); { const q = c.g.boundingSphere!; within(q.center.y, q.radius * 1.4 + Math.abs(q.center.z) + 0.4, mesh, hull); } root.add(mesh, hull);
  const j = new Map<string, THREE.Object3D>(h.bones.map(([n], i) => [n, bones[i]])), B = (n: string) => j.get(n) ?? new THREE.Object3D(), list = (r: RegExp) => h.bones.filter(q => r.test(q[0])).map(q => j.get(q[0])!), limbs: Limb[] = [];
  for (const n of ['f1', 'f2', 'b1', 'b2']) if (j.has(n)) { const names = [n, n + 'l', n + 'm', n + 'p'].filter(q => j.has(q)), P = names.map(q => rest.get(q)!), sole = (h.meta.sole as Record<string, number[]>)?.[n[0]] ?? [0.0, P[P.length - 1].z]; const top = B(n); top.rotation.order = 'ZXY'; limbs.push({ p0: top.position.clone(), slide: P[0].y * (n[0] === 'f' ? 0.085 : 0.05), fold: h.meta.fold ?? 0.34, x: P[P.length - 1].x, x1: P[0].x, b: names.map(B), at: [...P.map(q => [q.y, q.z] as [number, number]), sole as [number, number]], front: n[0] === 'f', side: n[1] === '1' ? 1 : -1, hip: B(h.bones[ix.get(n)!][1]) }); }
  return { root, body: B('body'), neck: B('neck'), head: B('head'), legs: [], tail: list(/^t[a-z]$/), wings: list(/^w/), kind, u: (c.m as any).userData.u, hull, y0: B('body').position.y, rest, j, limbs, meta: h.meta, phase: 0, last: NaN, seed: 0, air: 0, vy: 0, ridden: false, tt: NaN, yaw0: NaN, yr: 0, at0: new THREE.Vector3(), feet: limbs.map(() => ({ on: false, w: new THREE.Vector3(), x: NaN, z: 0, up: 0, x0: 0, z0: 0, s: 0, step: -1 })), still: 0, lie: 0, nap: 0, lt: -1, land: 0, down: 0, wa: 0 };
}
