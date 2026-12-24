// Figures modelled in Blender. Their data is packed by tools/blender/hero; here it becomes the same kind of mesh that `Skin.build` makes,
// with the same joints, so everything that moves, dresses and draws the people of the game works on it unchanged.
import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import { HERO } from './hero.data';
export type Pack = typeof HERO & { /** the nose as measured by tools/blender/cast/muzzle.py, see lips.ts */ m?: number[] };
/** `?hero=old` in the address shows the hero built in code instead, to compare the two. */
export const MADE = { off: typeof location !== 'undefined' && /[?&]hero=old/.test(location.search) };
/** `kind` is what a point belongs to: 0 cloth, 1 skin, 2 the face and skull, 3 hair. */
interface Raw { n: number; t: number; p: Float32Array; no: Float32Array; hu: Float32Array; col: Uint8Array; sh: Uint8Array; kind: Uint8Array; fold: Float32Array; si: Uint16Array; sw: Float32Array; ix: Uint32Array }
let raw: Raw | null = null;
export function unpack(h: Pack): Raw {
  const z = Uint8Array.from(atob(h.z), c => c.charCodeAt(0)), b = unzlibSync(z), n = h.n; let at = 0;
  /** like bytes were stored together: this deals them out again */
  const take = (rows: number, bytes: number) => { const o = new Uint8Array(rows * bytes); for (let k = 0; k < bytes; k++) for (let i = 0; i < rows; i++) o[i * bytes + k] = b[at++]; return o; };
  const u16 = (rows: number, cols: number, delta: boolean) => { const a = new Uint16Array(take(rows, cols * 2).buffer); if (delta) for (let i = cols; i < a.length; i++) a[i] += a[i - cols]; return a; };
  const P = u16(n, 3, true), p = new Float32Array(n * 3); for (let i = 0; i < p.length; i++) p[i] = h.lo[i % 3] + (P[i] / 65535) * (h.hi[i % 3] - h.lo[i % 3]);
  const dir = () => { const a = u16(n, 2, false), o = new Float32Array(n * 3); for (let i = 0; i < n; i++) { let x = a[i * 2] / 2047.5 - 1, y = a[i * 2 + 1] / 2047.5 - 1; const w = 1 - Math.abs(x) - Math.abs(y); if (w < 0) { const u = x; x = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(u)) * (y < 0 ? -1 : 1); } const l = Math.hypot(x, y, w) || 1; o[i * 3] = x / l; o[i * 3 + 1] = y / l; o[i * 3 + 2] = w / l; } return o; };
  const no = dir(), hu = dir(), col = take(n, 1), lw = take(n, 1), sh = take(n, 1), kind = take(n, 1), fold = new Float32Array(take(n, 16).buffer), j3 = take(n, 3), w3 = take(n, 3), ix = new Uint32Array(take(h.t * 3, 4).buffer), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 1; i < ix.length; i++) ix[i] += ix[i - 1];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { si[i * 4 + k] = j3[i * 3 + k]; sw[i * 4 + k] = w3[i * 3 + k] / 255; }
  return { n, t: h.t, p, no, hu: hu.map((v, i) => v * Math.max(0.01, lw[(i / 3) | 0] / 100)), col, sh, kind, fold, si, sw, ix };
}
/** The hero's nose, as measured on the mesh. */
export const heroNose = () => (HERO as Pack).m;
/** The hero, in the colours of a look. `pal` lists the colours in the order of `PAL` in tools/blender/hero/common.py; `head` is where the head joint rests and how large the head is. */
export function heroGeo(pal: number[], head: THREE.Matrix4) {
  const r = (raw ??= unpack(HERO)), n = r.n, g = new THREE.BufferGeometry(), c = new Float32Array(n * 3), f = new Float32Array(n * 4), C = pal.map(h => new THREE.Color(h)), inv = head.clone().invert(), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const q = C[r.col[i]] ?? C[0], k = r.kind[i], s = r.sh[i] / 255; c[i * 3] = q.r; c[i * 3 + 1] = q.g; c[i * 3 + 2] = q.b;
    if (k === 2 || k === 3) { v.set(r.p[i * 3], r.p[i * 3 + 1], r.p[i * 3 + 2]).applyMatrix4(inv); f[i * 4] = v.x; f[i * 4 + 1] = k === 3 ? v.y - Math.max(0, -v.z) * 0.12 : v.y; f[i * 4 + 2] = k === 3 ? 0.5 + v.z * 0.3 : 1 + v.z; }
    f[i * 4 + 3] = s + (k === 1 || k === 2 ? 2 : 0);
  }
  const F = (name: string, a: Float32Array | Uint16Array, size: number) => g.setAttribute(name, new THREE.BufferAttribute(a, size)); F('position', r.p, 3); F('normal', r.no, 3); F('aHull', r.hu, 3); F('color', c, 3); F('aFace', f, 4); F('aFold', r.fold, 4); F('skinIndex', r.si, 4); F('skinWeight', r.sw, 4); g.setIndex(new THREE.BufferAttribute(r.ix, 1)); return g;
}
