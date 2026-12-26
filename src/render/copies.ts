import * as THREE from 'three';
import type { Sight } from './field';

/** One thing that stands in many places, as plain arrays (crosses): sixteen numbers a copy in `at`, a colour each if they have one, put in order so that the copies of one `cell` lie one behind the other. A cell is a stretch of ground: x, y, z and radius of a ball round it, its first copy and the one after its last. */
export interface Rows { at: Float32Array; tint?: Float32Array; cells: Float64Array }
/** How it is drawn up to `to` metres from the edge of a cell. The last form has no end. */
export interface Form { to: number; bits: { geo: THREE.BufferGeometry; mat: THREE.Material }[] }
/** What throws the shadow, how far off it still does, and nothing for what lies flat. */
export interface Dark { geo: THREE.BufferGeometry; mat: THREE.Material; to: number }
export interface Many { rows: Rows; forms: Form[]; dark?: Dark | null; /** the last form is not a list but a part of this mesh, in which the first copy is number `from`. That form then has no `bits` */ joint?: { of: Joint; from: number } }
/** The last form of many kinds of small things, all in one mesh and set down where they stand: twenty kinds are one call and not twenty. `ends[i]` to `ends[i + 1]` are the corners of copy i. Which ones are drawn stands in an index, written again when one comes or goes. */
export class Joint {
  group = new THREE.Group(); private on: Uint8Array; private stale = true; private of: { m: THREE.Mesh; ends: Uint32Array }[];
  constructor(bits: { geo: THREE.BufferGeometry; mat: THREE.Material; ends: Uint32Array }[]) { this.on = new Uint8Array(bits[0].ends.length - 1); this.of = bits.map(({ geo, mat, ends }) => { const i = new THREE.BufferAttribute(new Uint32Array(ends[ends.length - 1]), 1); i.setUsage(THREE.DynamicDrawUsage); geo.setIndex(i); const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.receiveShadow = true; m.matrixAutoUpdate = false; this.group.add(m); return { m, ends }; }); }
  set(i: number, on: boolean) { if (this.on[i] !== +on) { this.on[i] = +on; this.stale = true; } }
  flush() { if (!this.stale) return; this.stale = false; for (const { m, ends } of this.of) { const x = m.geometry.index!, a = x.array as Uint32Array; let n = 0; for (let i = 0; i < this.on.length; i++) if (this.on[i]) for (let v = ends[i]; v < ends[i + 1]; v++) a[n++] = v; m.geometry.setDrawRange(0, n); m.visible = n > 0; if (n) { x.clearUpdateRanges(); x.addUpdateRange(0, n); x.needsUpdate = true; } } }
}

/** Puts a list of places in order. `ball`: round one copy, in its own measure. `size`: how wide a cell is (in height three quarters of that); 0 makes every copy a cell of its own, for houses. `from`: a place that is taken off all of them, so that what is drawn far out keeps its digits. */
export function rows(at: ArrayLike<number>, [bx, by, bz, br]: readonly number[], size = 16, tint?: ArrayLike<number>, from = { x: 0, z: 0 }): Rows {
  const n = at.length / 16, X = new Float64Array(n * 4), by_ = new Map<string, number[]>(), key = (v: number, s: number) => Math.floor(v / s);
  for (let i = 0; i < n; i++) { const e = i * 16, g = (k: number) => at[e + k] * bx + at[e + 4 + k] * by + at[e + 8 + k] * bz + at[e + 12 + k], len = (k: number) => Math.hypot(at[e + k], at[e + k + 1], at[e + k + 2]); X[i * 4] = g(0) - from.x; X[i * 4 + 1] = g(1); X[i * 4 + 2] = g(2) - from.z; X[i * 4 + 3] = br * Math.max(len(0), len(4), len(8)); const k = size ? `${key(X[i * 4], size)},${key(X[i * 4 + 2], size)},${key(X[i * 4 + 1], size * 0.75)}` : String(i), q = by_.get(k); if (q) q.push(i); else by_.set(k, [i]); }
  const out = new Float32Array(n * 16), rgb = tint && new Float32Array(n * 3), cells = new Float64Array(by_.size * 6); let to = 0, c = 0;
  for (const L of by_.values()) { const first = to, o = c++ * 6; let x = 0, y = 0, z = 0, r = 0; for (const i of L) { x += X[i * 4]; y += X[i * 4 + 1]; z += X[i * 4 + 2]; } x /= L.length; y /= L.length; z /= L.length; for (const i of L) { r = Math.max(r, Math.hypot(X[i * 4] - x, X[i * 4 + 1] - y, X[i * 4 + 2] - z) + X[i * 4 + 3]); for (let k = 0; k < 16; k++) out[to * 16 + k] = at[i * 16 + k] - (k === 12 ? from.x : k === 14 ? from.z : 0); if (rgb) for (let k = 0; k < 3; k++) rgb[to * 3 + k] = tint![i * 3 + k]; to++; } cells.set([x, y, z, r, first, to], o); }
  return { at: out, tint: rgb, cells };
}

interface List { m: THREE.InstancedMesh[]; at: THREE.InstancedBufferAttribute; rgb: THREE.InstancedBufferAttribute | null; bit: number }
interface Row { q: Many; how: Uint8Array; lists: List[]; stale: number }
/**
 * What is set down so often that one mesh of it all would be too heavy: the stones of a quay, the houses of a town. The places are kept once; what is drawn are lists of them, one for each form and one for the shadow, and a list is written again only when a cell enters or leaves it.
 * It hangs in a group that stands at `base`, and `rows` are counted from there.
 */
export class Copies {
  group = new THREE.Group(); private all: Row[] = []; /** how many copies there are, how many of them are drawn now, and how many bytes the last look has written */ count = 0; drawn = 0; wrote = 0;
  constructor(private base: { x: number; z: number }, /** how much of a distance has to be walked back before the finer form returns */ private back = 0.07) { this.group.name = 'copies'; } private joints = new Set<Joint>();
  add(q: Many) {
    const n = q.rows.at.length / 16; if (!n) return; if (q.forms.length > 6) throw new Error('at most six forms'); this.count += n; const list = (bits: { geo: THREE.BufferGeometry; mat: THREE.Material }[], bit: number): List => { const at = new THREE.InstancedBufferAttribute(new Float32Array(n * 16), 16), rgb = q.rows.tint ? new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3) : null; at.setUsage(THREE.DynamicDrawUsage); rgb?.setUsage(THREE.DynamicDrawUsage); return { at, rgb, bit, m: bits.map(b => { const m = new THREE.InstancedMesh(b.geo, b.mat, 0); /* all kinds of surface of one form read the same list */ m.instanceMatrix = at; m.instanceColor = rgb; m.count = 0; m.visible = false; m.frustumCulled = false; m.receiveShadow = true; m.matrixAutoUpdate = false; this.group.add(m); return m; }) }; };
    const L = q.forms.map((f, i) => list(f.bits, i + 1)); if (q.dark) L.push(list([q.dark], 0)); if (q.joint && !this.joints.has(q.joint.of)) { this.joints.add(q.joint.of); this.group.add(q.joint.of.group); } this.all.push({ q, how: new Uint8Array(q.rows.cells.length / 6), lists: L, stale: 0 });
  }
  /** What throws the shadows: whoever keeps the shadow map has to know them. */
  get darks() { return this.all.flatMap(r => r.lists.filter(l => !l.bit).flatMap(l => l.m)); }
  /** Chooses for this eye which cells are in the picture and how finely. `off`: nothing throws a shadow now. */
  look(E: Sight, sun: THREE.Vector3, off = false) {
    const { x: X, z: Z } = this.base; this.drawn = this.wrote = 0;
    for (const r of this.all) {
      const { forms: F, dark: D, rows: { cells: C } } = r.q, H = r.how; for (let i = 0, o = 0; i < H.length; i++, o += 6) {
        const x = C[o] + X, y = C[o + 1], z = C[o + 2] + Z, R = C[o + 3], d = Math.hypot(x - E.x, y - E.y, z - E.z) - R, was = H[i] & 7; let f = 1; while (f < F.length && d >= F[f - 1].to * (was > f || !was ? 1 - this.back : 1)) f++;
        const now = (E.sees(x, y, z, R) > 0 ? f : 0) | (D && !off && d < D.to && E.shaded(x, y, z, R, sun) > 0 ? 8 : 0), old = H[i]; if (now === old) continue; if ((now & 7) !== was) { r.stale |= (1 << (now & 7)) | (1 << was); r.q.joint?.of.set(r.q.joint.from + C[o + 4], (now & 7) === F.length); } if ((now ^ old) & 8) r.stale |= 128; H[i] = now; }
      for (const l of r.lists) { if (l.bit && !l.m.length) continue; if (r.stale & (l.bit ? 1 << l.bit : 128)) this.fill(r, l); if (l.bit) this.drawn += l.m[0].count; } r.stale = 0;
    }
    for (const j of this.joints) j.flush();
  }
  private fill(r: Row, l: List) {
    const { at, tint, cells: C } = r.q.rows, a = l.at.array as Float32Array, H = r.how; let n = 0;
    for (let i = 0, o = 0; i < H.length; i++, o += 6) { if (l.bit ? (H[i] & 7) !== l.bit : !(H[i] & 8)) continue; /* neighbours in the list that are both wanted go in one piece */ const from = C[o + 4]; let to = C[o + 5]; while (i + 1 < H.length && (l.bit ? (H[i + 1] & 7) === l.bit : H[i + 1] & 8)) { i++; o += 6; to = C[o + 5]; } a.set(at.subarray(from * 16, to * 16), n * 16); if (l.rgb) (l.rgb.array as Float32Array).set(tint!.subarray(from * 3, to * 3), n * 3); n += to - from; }
    if (n) for (const [b, k] of [[l.at, 16], [l.rgb, 3]] as const) if (b) { b.clearUpdateRanges(); b.addUpdateRange(0, n * k); b.needsUpdate = true; this.wrote += n * k * 4; } for (const m of l.m) { m.count = n; if (l.bit) m.visible = n > 0; else m.castShadow = n > 0; }
  }
}
