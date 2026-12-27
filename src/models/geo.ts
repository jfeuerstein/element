import * as THREE from 'three';
import { RNG, TAU, lerp } from '../core/math';
import { stamp, stampPlain } from './parts';
import { isWood, mark, Marks } from './grain';
import { around, curved } from './round';

type V3 = [number, number, number];
const clamp1 = (v: number) => Math.max(-1, Math.min(1, v));
const tmp = new THREE.Vector3(), nt = new THREE.Vector3(), C = new THREE.Color(), VC = new THREE.Color(); let vc = -1;
/** How many sides a round thing needs so that nothing is missed by more than about a finger's width. */ const sides = (r: number, most: number, err = 0.02) => Math.min(most, Math.max(3, Math.ceil(Math.PI / Math.acos(Math.max(0, 1 - (err * 2) / Math.max(r, 1e-4)))))), swell = (n: number) => 2 / (1 + Math.cos(Math.PI / n));
/** Which points of a line can go without missing it by more than `err`. */ const keepLine = (q: number[][], err: number, must: (i: number) => boolean = () => false) => { const on = [0]; const go = (a: number, b: number) => { let at = -1, far = err; const d = q[a].map((v, k) => q[b][k] - v), L = d.reduce((s, v) => s + v * v, 0) || 1e-9; for (let i = a + 1; i < b; i++) { const t = Math.max(0, Math.min(1, q[i].reduce((s, v, k) => s + (v - q[a][k]) * d[k], 0) / L)), e = must(i) ? 1e9 : Math.hypot(...q[i].map((v, k) => v - q[a][k] - d[k] * t)); if (e > far) { far = e; at = i; } } if (at > 0) { go(a, at); on.push(at); go(at, b); } }; go(0, q.length - 1); on.push(q.length - 1); return on; };
const HS = { h: 0, s: 0, l: 0 };
/** The side of a square of ground that is drawn, or left out, as one. */ export const SQUARE = 34; export const squareOf = (x: number, z: number) => Math.floor(x / SQUARE) + ',' + Math.floor(z / SQUARE);
/** A box in as few sides as it takes: a board has two, a post four, a block all but the one it stands on. */
export const FRONT = 1, REAR = 2, RIGHT = 4, LEFT = 8, OVER = 16;
function plainBox(g: Geo, B: V3[], T: V3[], w: number, h: number, d: number, col: number, top: number, ks: number[], j: number, only: number) {
  const lo = Math.min(w, h, d), hi = Math.max(w, h, d), mid = w + h + d - lo - hi; if (hi < 0.1) return; const u = [j, j, j, j], dn = [0.7, 0.7, 0.7, 0.7], front = () => g.quad(B[3], B[2], T[2], T[3], col, undefined, ks), rear = () => g.quad(B[1], B[0], T[0], T[1], col, undefined, ks), right = () => g.quad(B[2], B[1], T[1], T[2], col, undefined, ks), left = () => g.quad(B[0], B[3], T[3], T[0], col, undefined, ks), over = () => g.quad(T[3], T[2], T[1], T[0], top, undefined, u), under = () => g.quad(B[0], B[1], B[2], B[3], col, undefined, dn);
  if (only) { if (only & FRONT) front(); if (only & REAR) rear(); if (only & RIGHT) right(); if (only & LEFT) left(); if (only & OVER) over(); return; }
  const flat = lo < 0.06 && mid > lo * 2, stick = !flat && (mid < 0.2 || lo < 0.13) /* a thick board keeps its long edges, or a low sun shines through a deck between the boards */, a = w === lo ? 0 : h === lo ? 1 : 2, b = w === hi ? 0 : h === hi ? 1 : 2, on = (k: number) => (flat ? k === a : !stick || k !== b);
  if (on(0)) { left(); right(); } if (on(2)) { front(); rear(); } if (on(1)) { over(); under(); /* the shadow map draws what looks away from the sun: a house on stilts would throw no shadow without its floor */ }
}
/** A list of numbers that grows as it is written to, three or nine at a time. A town is thirty million of them: a plain list takes twice the room and most of the time. */
export class Nums { a = new Float32Array(144); length = 0;
  private room(n: number) { if (this.length + n > this.a.length) { const b = new Float32Array(Math.max(this.a.length * 2, this.length + n)); b.set(this.a.subarray(0, this.length)); this.a = b; } }
  push(x: number, y: number, z: number) { this.room(3); const a = this.a, i = this.length; a[i] = x; a[i + 1] = y; a[i + 2] = z; this.length = i + 3; }
  /** three corners out of a list */ take(q: ArrayLike<number>, u: number, v: number, w: number) { this.room(9); const a = this.a, i = this.length; a[i] = q[u]; a[i + 1] = q[u + 1]; a[i + 2] = q[u + 2]; a[i + 3] = q[v]; a[i + 4] = q[v + 1]; a[i + 5] = q[v + 2]; a[i + 6] = q[w]; a[i + 7] = q[w + 1]; a[i + 8] = q[w + 2]; this.length = i + 9; }
  get done() { return this.a.slice(0, this.length); }
}
/** Tiny mesh builder: everything ends up in one vertex-coloured buffer. */
export class Geo {
  p = new Nums(); n = new Nums(); c = new Nums(); /** which way the wood runs, by corner (grain.ts) */ w = new Marks(); private grain = 0; private nth = 0;
  /** What is made next is one piece of wood that lies along this axis: 0 x, 1 y, 2 z, -1 none. */ private along(k: number, col: number) { if (k < 0 || !isWood(col)) return (this.grain = 0); const e = this.m.elements; return (this.grain = mark(e[k * 4], e[k * 4 + 1], e[k * 4 + 2], ++this.nth)); }
  m = new THREE.Matrix4(); private st: THREE.Matrix4[] = []; nm = new THREE.Matrix3(); rng = new RNG(11); shade = 0.1;
  /** `round`: what is turned, bent or blown here is looked at from close by and gets its curves drawn out (round.ts), 1 as finely as its size asks for, less as if it were that much smaller; from afar and in the shadow it stays as it was. */ constructor(public round = 0) {}
  private size() { const e = this.m.elements; return Math.hypot(e[0], e[1], e[2]); }
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s: number | V3 = 1) {
    this.st.push(this.m.clone()); const sc = typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s);
    this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), sc)); this.nm.getNormalMatrix(this.m); return this;
  }
  /** where small things go that are left out from afar; a Kit gives one */ fine: (() => Geo) | null = null;
  private small() { const t = this.fine?.() ?? this; if (t !== this) { t.m.copy(this.m); t.nm.copy(this.nm); } return t; }
  /** A part modelled in Blender, all of one surface. */
  /** A part in as few triangles as miss its shape by no more than `err` metres; `one`: for a shadow, where colours do not matter. */ few(name: string, err: number, one = false) { stampPlain(this, name, this.m, this.nm, [], err, one); return this; }
  part(name: string, x = 0, y = 0, z = 0, ry = 0, s: number | V3 = 1, tint: number[] = [], rx = 0, rz = 0) { this.push(x, y, z, ry, rx, rz, s); this.open(); stamp([this, null, null, null], name, this.m, this.nm, tint); if (this.thin) stampPlain(this.thin, name, this.m, this.nm, tint); this.shut(); return this.pop(); }
  /** A second, plainer builder that gets everything again in a third of the triangles: it throws the shadows and stands in for the first one from afar. A Kit gives one. What goes into it misses the real thing by a finger's width or two, and nothing that can be told apart from forty metres away is left out. */ thin: Geo | null = null;
  /** Which square of ground each stretch of triangles belongs to, for this builder and the plain one: number in `p` where it starts, name of the square. Only a Kit keeps count. */ runs: [number, string][] | null = null; thinRuns: [number, string][] = []; /** while set, only these sides of a box go into the plain builder (FRONT, REAR..): what is laid against a wall shows no other from afar */ only = 0; /** while set, everything belongs to this square: a house is never cut in two */ unit = ''; private deep = 0; private r0 = 0; private r1 = 0; private r2: Geo | null = null;
  open() { if (this.runs && !this.deep++) { this.r0 = this.p.length; this.r2 = this.thin; this.r1 = this.thin?.p.length ?? 0; } }
  shut() { if (!this.runs || --this.deep) return; const a = this.r0, b = this.p.length, t = this.r2, of = b > a ? this.p : t?.p ?? this.p, one = of.a, o = b > a ? a : this.r1, n = b > a ? b : of.length; if (n <= o) return; const e = n - 3, k = this.unit || squareOf((one[o] + one[e] + one[o + 3]) / 3, (one[o + 2] + one[e + 2] + one[o + 5]) / 3); if (b > a && this.runs[this.runs.length - 1]?.[1] !== k) this.runs.push([a, k]); if (t && t.p.length > this.r1 && this.thinRuns[this.thinRuns.length - 1]?.[1] !== k) this.thinRuns.push([this.r1, k]); }
  /** Takes the plain builder aside, so that what follows does not go into it as it is. */
  private aside() { this.open(); const t = this.thin; this.thin = null; if (t) { t.m = this.m; t.nm = this.nm; } return t; }
  private back(t: Geo | null) { this.thin = t; this.shut(); return this; }
  pop() { this.m = this.st.pop()!; this.nm.getNormalMatrix(this.m); return this; }
  private v(a: V3, nn: V3, col: number, k: number) {
    tmp.set(a[0], a[1], a[2]).applyMatrix4(this.m); this.p.push(tmp.x, tmp.y, tmp.z); nt.set(nn[0], nn[1], nn[2]).applyMatrix3(this.nm).normalize(); this.n.push(nt.x, nt.y, nt.z);
    if (col !== vc) VC.setHex(vc = col); const r = VC.r * k, g = VC.g * k, b = VC.b * k, t = this.thin; this.c.push(r, g, b); this.w.push(this.grain); if (t) { t.p.push(tmp.x, tmp.y, tmp.z); t.n.push(nt.x, nt.y, nt.z); t.c.push(r, g, b); t.w.push(this.grain); }
  }
  tri(a: V3, b: V3, c: V3, col: number, ns?: [V3, V3, V3], ks: V3 = [1, 1, 1]) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], f: V3 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    if (f[0] * f[0] + f[1] * f[1] + f[2] * f[2] < 1e-14) return this;
    this.open(); this.v(a, ns ? ns[0] : f, col, ks[0]); this.v(b, ns ? ns[1] : f, col, ks[1]); this.v(c, ns ? ns[2] : f, col, ks[2]); this.shut(); return this;
  }
  quad(a: V3, b: V3, c: V3, d: V3, col: number, ns?: V3[], ks = [1, 1, 1, 1]) { this.open(); this.tri(a, b, c, col, ns && [ns[0], ns[1], ns[2]], [ks[0], ks[1], ks[2]]); this.tri(a, c, d, col, ns && [ns[0], ns[2], ns[3]], [ks[0], ks[2], ks[3]]); this.shut(); return this; }
  /** One large level face to walk on, whose surface is drawn and not modelled: `of` says what is drawn on it (the region's own surface knows, 1 to 127), 0 is plain. The number goes where a board's goes, below nothing, so for every other surface it is no wood and no more. */
  ground(of: number, x0: number, x1: number, z0: number, z1: number, y: number, col: number) { this.grain = of ? (256 - of) << 16 : 0; this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], col); this.grain = 0; return this; }
  /** Box standing on y=0. taper scales the top. */
  box(w: number, h: number, d: number, col: number, x = 0, y = 0, z = 0, taper = 1, top?: number) {
    const a = w / 2, b = d / 2, t = taper, lo = 1 - this.shade, j = 1 + (this.rng.next() - 0.5) * 0.06;
    const B: V3[] = [[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b]], T: V3[] = [[x - a * t, y + h, z - b * t], [x + a * t, y + h, z - b * t], [x + a * t, y + h, z + b * t], [x - a * t, y + h, z + b * t]];
    const ks = [lo * j, lo * j, j, j], q = this.aside(), long = Math.max(w, h, d), mid = w + h + d - long - Math.min(w, h, d); this.along(/* wider than any tree: a wall */ mid < 1.15 && long > mid * 1.3 ? (long === h ? 1 : long === w ? 0 : 2) : -1, col); if (q) q.grain = this.grain;
    this.quad(B[3], B[2], T[2], T[3], col, undefined, ks); this.quad(B[1], B[0], T[0], T[1], col, undefined, ks); this.quad(B[2], B[1], T[1], T[2], col, undefined, ks); this.quad(B[0], B[3], T[3], T[0], col, undefined, ks);
    this.quad(T[3], T[2], T[1], T[0], top ?? col, undefined, [j, j, j, j]); this.quad(B[0], B[1], B[2], B[3], col, undefined, [0.7, 0.7, 0.7, 0.7]); if (q) { plainBox(q, B, T, w, h, d, col, top ?? col, ks, j, this.only); q.grain = 0; } this.grain = 0; return this.back(q);
  }
  /** Beam between two points. */
  beam(a: V3, b: V3, w: number, col: number, h = w) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); d.normalize();
    this.push(a[0], a[1], a[2], Math.atan2(d.x, d.z), -Math.asin(d.y)); this.box(w, h, L, col, 0, -h / 2, L / 2); return this.pop();
  }
  cyl(r0: number, r1: number, h: number, seg: number, col: number, x = 0, y = 0, z = 0, cap = true, ks = [1 - this.shade, 1]) {
    const sl = (r0 - r1) / h, pl = this.aside(); this.along(h > r0 * 3 ? 1 : -1, col); if (pl) pl.grain = this.grain;
    const R = this.round && seg > 6 && seg < 30 ? Math.max(r0, r1) * this.size() * this.round : 0, was = seg; if (R > 0.025 && R < 7) seg = around(seg, R);
    /* a disc or a post that one could put a hand on has its edge taken off */ const e = R > 0.08 && R < 7 && cap && r1 > 0.05 && ks[0] === 1 - this.shade ? Math.min(0.014 / this.size(), h * 0.3, r1 * 0.2) : 0; if (e) this.lathe([...(r0 >= 0.45 ? [[0, 0]] : []), [r0 - e, 0], [r0, e], [r1, h - e], [r1 - e, h], [0, h]] as [number, number][], was, col, x, y, z);
    else for (let i = 0; i < seg; i++) {
      const a = (i / seg) * TAU, b = ((i + 1) / seg) * TAU, A: V3 = [Math.sin(a), 0, Math.cos(a)], B: V3 = [Math.sin(b), 0, Math.cos(b)], na: V3 = [A[0], sl, A[2]], nb: V3 = [B[0], sl, B[2]];
      this.quad([x + A[0] * r0, y, z + A[2] * r0], [x + B[0] * r0, y, z + B[2] * r0], [x + B[0] * r1, y + h, z + B[2] * r1], [x + A[0] * r1, y + h, z + A[2] * r1], col, seg > 6 ? [na, nb, nb, na] : undefined, [ks[0], ks[0], ks[1], ks[1]]);
      if (cap && r0 >= 0.45) this.tri([x, y, z], [x + B[0] * r0, y, z + B[2] * r0], [x + A[0] * r0, y, z + A[2] * r0], col, undefined, [0.7, 0.7, 0.7]); // a disc is seen from below too
      if (cap && r1 > 0.01) this.tri([x, y + h, z], [x + A[0] * r1, y + h, z + A[2] * r1], [x + B[0] * r1, y + h, z + B[2] * r1], col);
    }
    if (pl) { seg = was; const n = sides(Math.max(r0, r1), seg), f = n < seg ? swell(n) : 1, a0 = r0 * f, a1 = r1 * f; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, A: V3 = [Math.sin(a), 0, Math.cos(a)], B: V3 = [Math.sin(b), 0, Math.cos(b)], na: V3 = [A[0], sl, A[2]], nb: V3 = [B[0], sl, B[2]]; pl.quad([x + A[0] * a0, y, z + A[2] * a0], [x + B[0] * a0, y, z + B[2] * a0], [x + B[0] * a1, y + h, z + B[2] * a1], [x + A[0] * a1, y + h, z + A[2] * a1], col, seg > 6 ? [na, nb, nb, na] : undefined, [ks[0], ks[0], ks[1], ks[1]]); if (cap && a1 >= 0.09 && i && i < n - 1) { const o: V3 = [x, y + h, z + a1]; pl.tri(o, [x + A[0] * a1, y + h, z + A[2] * a1], [x + B[0] * a1, y + h, z + B[2] * a1], col); } if (cap && a0 >= 0.45) pl.tri([x, y, z], [x + B[0] * a0, y, z + B[2] * a0], [x + A[0] * a0, y, z + A[2] * a0], col, undefined, [0.7, 0.7, 0.7]); } pl.grain = 0; }
    this.grain = 0; return this.back(pl);
  }
  lathe(pts: [number, number][], seg: number, col: number | number[], x = 0, y = 0, z = 0, sx = 1, sz = 1, arc = TAU, a0 = 0) {
    const slopes = (): [number, number][] => pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; }); let N = slopes();
    const pl = this.aside(); const ring = (g: Geo, k: number, k1: number, seg: number, f: number) => { for (let i = 0; i < seg; i++) {
      const a = a0 + (i / seg) * arc, b = a0 + ((i + 1) / seg) * arc, P = (q: number, an: number): V3 => [x + Math.sin(an) * pts[q][0] * f * sx, y + pts[q][1], z + Math.cos(an) * pts[q][0] * f * sz], M = (q: number, an: number): V3 => [Math.sin(an) * N[q][0] / sx, N[q][1], Math.cos(an) * N[q][0] / sz];
      const cc = Array.isArray(col) ? col[Math.min(k, col.length - 1)] : col; g.quad(P(k, a), P(k, b), P(k1, b), P(k1, a), cc, [M(k, a), M(k, b), M(k1, b), M(k1, a)], [0.92, 0.92, 1, 1]);
    } };
    const R = this.round && seg > 4 && seg < 30 ? Math.max(...pts.map(q => q[0])) * Math.max(Math.abs(sx), Math.abs(sz)) * this.size() * this.round : 0;
    if (R > 0.025 && R < 7) { const n = around(seg, R); for (const q of curved(pts, 58)) { const cc = Array.isArray(col) ? col[Math.min(q.of, col.length - 1)] : col, lo = lerp(0.92, 1, q.s), hi = lerp(0.92, 1, q.t); for (let i = 0; i < n; i++) { const an = a0 + (i / n) * arc, bn = a0 + ((i + 1) / n) * arc, P = (p: number[], w: number): V3 => [x + Math.sin(w) * Math.max(0, p[0]) * sx, y + p[1], z + Math.cos(w) * Math.max(0, p[0]) * sz], M = (u: number[], w: number): V3 => [(Math.sin(w) * u[1]) / sx, -u[0], (Math.cos(w) * u[1]) / sz]; this.quad(P(q.a, an), P(q.a, bn), P(q.b, bn), P(q.b, an), cc, [M(q.u, an), M(q.u, bn), M(q.v, bn), M(q.v, an)], [lo, lo, hi, hi]); } } }
    else for (let k = 0; k < pts.length - 1; k++) ring(this, k, k + 1, seg, 1);
    /* what throws the shadow of something large follows the finer line too: where that is hollow, the old one would stand out of it and lay teeth of shadow on it */ const big = R > 0.8 && R < 7; if (pl && big) { const L = curved(pts, 58), c = col; pts = [L[0].a, ...L.map(q => q.b)].map(q => [Math.max(0, q[0]), q[1]]); if (Array.isArray(c)) col = L.map(q => c[Math.min(q.of, c.length - 1)]); N = slopes(); }
    if (pl) { const r = Math.max(...pts.map(q => q[0])) * Math.max(sx, sz), n = Math.max(arc < TAU ? 2 : 3, Math.min(seg, Math.ceil((sides(r, 99) * arc) / TAU))), on = keepLine(pts, 0.02, Array.isArray(col) ? i => col[Math.min(i, col.length - 1)] !== col[Math.min(i - 1, col.length - 1)] : undefined); for (let i = 1; i < on.length; i++) ring(pl, on[i - 1], on[i], n, big ? 1 : n < seg ? swell(n) : 1); }
    return this.back(pl);
  }
  /** Lumpy ball; good for canopies, rocks and heads. */
  blob(r: number, col: number, x = 0, y = 0, z = 0, sy = 1, jit = 0, det = 1, dark = 0.3, flat = false) {
    const g = ICO[det], pl = this.aside(); const js = new Map<string, number>(), R = this.round && !flat ? r * Math.max(1, sy) * this.size() * this.round : 0, more = R < 0.045 ? 0 : R < 0.5 ? (det < 2 ? 1 : 0) : det < 2 ? 2 : det < 3 ? 1 : 0;
    for (let i = 0; i < g.length; i += 3) {
      const q = [g[i], g[i + 1], g[i + 2]].map(v => { const key = v.join(); let j = js.get(key); if (j === undefined) { j = 1 + (this.rng.next() - 0.5) * 2 * jit; js.set(key, j); } return [v[0] * r * j + x, v[1] * r * j * sy + y, v[2] * r * j + z] as V3; }), k = [0, 1, 2].map(o => 1 - dark + dark * (g[i + o][1] * 0.5 + 0.5)) as V3;
      if (!more) this.tri(q[0], q[1], q[2], col, flat ? undefined : [0, 1, 2].map(o => [g[i + o][0], g[i + o][1] / sy, g[i + o][2]]) as [V3, V3, V3], k);
      else { /* each of its sides cut in four, or in four and four: the lumps stay where they are, with nothing sharp between them */ const cut = (a: number[], b: number[], c: number[], n: number) => { if (n) { const mid = (u: number[], v: number[]) => { const l = 2 / Math.hypot(u[0] + v[0], u[1] + v[1], u[2] + v[2]); return [((u[0] + v[0]) / 2) * l, ((u[1] + v[1]) / 2) * l, ((u[2] + v[2]) / 2) * l, (u[3] + v[3]) / 2]; }, d = mid(a, b), e = mid(b, c), f = mid(c, a); cut(a, d, f, n - 1); cut(d, b, e, n - 1); cut(f, e, c, n - 1); cut(d, e, f, n - 1); return; } const w = [a, b, c]; this.tri(...w.map(v => [v[0] * r * v[3] + x, v[1] * r * v[3] * sy + y, v[2] * r * v[3] + z]) as [V3, V3, V3], col, w.map(v => [v[0], v[1] / sy, v[2]]) as [V3, V3, V3], w.map(v => 1 - dark + dark * (v[1] * 0.5 + 0.5)) as V3); }; const o = [0, 1, 2].map(o => [...g[i + o], js.get(g[i + o].join())!]); cut(o[0], o[1], o[2], more); }
    }
    if (pl) { const e = r * Math.max(1, sy), want = Math.min(det, flat ? (r < 0.3 ? 1 : det) : e < 0.16 ? 0 : e < 0.6 ? 1 : det), d = jit > 0.1 && want ? det : want, q = ICO[d], f = d < det ? [1.12, 1.03, 1, 1][d] : 1; for (let i = 0; i < q.length; i += 3) { const v = [q[i], q[i + 1], q[i + 2]].map(v => { const j = (js.get(v.join()) ?? 1) * f; return [v[0] * r * j + x, v[1] * r * j * sy + y, v[2] * r * j + z] as V3; }), k = [0, 1, 2].map(o => 1 - dark + dark * (q[i + o][1] * 0.5 + 0.5)) as V3; pl.tri(v[0], v[1], v[2], col, flat ? undefined : [0, 1, 2].map(o => [q[i + o][0], q[i + o][1] / sy, q[i + o][2]]) as [V3, V3, V3], k); } }
    return this.back(pl);
  }
  tube(pts: V3[], r0: number, r1: number, seg: number, col: number, dark = 1) {
    const all = pts, was = seg, R = this.round ? Math.max(r0, r1) * this.size() * this.round : 0; let T: number[] | null = null; if (R > 0.012 && pts.length < 60) { if (R > 0.03) seg = Math.max(seg, Math.min(seg * 2, R < 0.08 ? 8 : R < 0.2 ? 11 : 16)); if (pts.length > 2) { const q = curved(pts, 62, 10), n = pts.length - 1; pts = [q[0].a, ...q.map(v => v.b)] as V3[]; T = [0, ...q.map(v => (v.of + v.t) / n)]; } }
    const pl = this.aside(); let ps: THREE.Vector3 | null = null; /* the ring's frame is carried along the path: chosen afresh at each point it would flip where the path turns steep, and pinch the tube */
    const rings = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), s: THREE.Vector3 = ps ? (ps as THREE.Vector3).clone().addScaledVector(d, -d.dot(ps)).normalize() : new THREE.Vector3().crossVectors(d, u).normalize(), t = new THREE.Vector3().crossVectors(s, d), r = lerp(r0, r1, T ? T[i] : i / (pts.length - 1)); ps = s; return Array.from({ length: seg }, (_, k) => { const an = (k / seg) * TAU, n = s.clone().multiplyScalar(Math.cos(an)).addScaledVector(t, Math.sin(an)); return { p: [p[0] + n.x * r, p[1] + n.y * r, p[2] + n.z * r] as V3, n: [n.x, n.y, n.z] as V3 }; }); });
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < seg; k++) { const a = rings[i][k], b = rings[i][(k + 1) % seg], c = rings[i + 1][(k + 1) % seg], d = rings[i + 1][k], q = lerp(dark, 1, i / rings.length); this.quad(a.p, d.p, c.p, b.p, col, [a.n, d.n, c.n, b.n], [q, q, q, q]); }
    if (pl) { pts = all; seg = was; const n = sides(Math.max(r0, r1), seg), on = pts.length > 2 ? keepLine(pts, Math.max(0.02, Math.max(r0, r1) * 0.12)) : [0, pts.length - 1], f = n < seg ? swell(n) : 1; if (n < seg || on.length < pts.length) pl.tube(on.map(i => pts[i]), r0 * f, r1 * f, n, col, dark); else pl.tube(pts, r0, r1, seg, col, dark); }
    return this.back(pl);
  }
  /** Fired clay is duller than paint: roofs take the asked-for hue and weather it. */
  /** Fired and weathered: every roof leans to its own colour but sits in one dusty family. */
  private clay(col: number, k = 0.4) { C.setHex(col); const l = C.r * 0.3 + C.g * 0.55 + C.b * 0.15; C.r = lerp(C.r, l * 1.06 + 0.012, k); C.g = lerp(C.g, l + 0.01, k); C.b = lerp(C.b, l * 0.92 + 0.01, k); C.getHSL(HS); C.setHSL(HS.h, HS.s * 0.72, Math.min(HS.l * 0.86, 0.3)); return C.multiplyScalar(0.92).getHex(); }
  /** One course of rounded cover tiles running down a slope, each tile lapping the next, ending in a round face. */
  private tiles(pts: V3[], side: V3, up: V3, w: number, h: number, col: number, face: number) {
    const det = this.small(), pl = this.aside();
    const sN = new THREE.Vector3(...side), uN = new THREE.Vector3(...up), nl: V3 = [uN.x * 0.5 - sN.x, uN.y * 0.5 - sN.y, uN.z * 0.5 - sN.z], nr: V3 = [uN.x * 0.5 + sN.x, uN.y * 0.5 + sN.y, uN.z * 0.5 + sN.z], j = 0.9 + this.rng.next() * 0.16;
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], lo = 1.12, L: V3 = [a[0] - side[0] * w * lo, a[1] - side[1] * w * lo, a[2] - side[2] * w * lo], R: V3 = [a[0] + side[0] * w * lo, a[1] + side[1] * w * lo, a[2] + side[2] * w * lo], T: V3 = [a[0] + up[0] * h * lo, a[1] + up[1] * h * lo, a[2] + up[2] * h * lo], L2: V3 = [b[0] - side[0] * w, b[1] - side[1] * w, b[2] - side[2] * w], R2: V3 = [b[0] + side[0] * w, b[1] + side[1] * w, b[2] + side[2] * w], T2: V3 = [b[0] + up[0] * h * 0.86, b[1] + up[1] * h * 0.86, b[2] + up[2] * h * 0.86], k = [j * 1.06, j * 1.06, j * 0.74, j * 0.74];
      this.quad(L, T, T2, L2, col, [nl, up, up, nl], k); this.quad(T, R, R2, T2, col, [up, nr, nr, up], k); if (!i) det.quad(R, L, L2, R2, col, undefined, [0.55, 0.55, 0.55, 0.55]); }
    const a = pts[0], b = pts[1], o: V3 = [a[0] - b[0], 0, a[2] - b[2]], l = Math.hypot(o[0], o[2]) || 1, c: V3 = [a[0] + (o[0] / l) * 0.062, a[1] + h * 0.1, a[2] + (o[2] / l) * 0.062]; /* the round face, clear of the board under the eaves: a disc, and near by a rim before it with a step down to the stamped middle */ const N = 10, f: V3 = [(o[0] / l) * 0.012, 0, (o[2] / l) * 0.012], q = (k: number, r: number, out = 0): V3 => { const an = (k / N) * TAU; return [c[0] + side[0] * Math.cos(an) * w * r + f[0] * out, c[1] + Math.sin(an) * h * r * 1.03, c[2] + side[2] * Math.cos(an) * w * r + f[2] * out]; }; for (let i = 0; i < N; i++) { if (i > 1) { this.tri(q(0, 1.12), q(i - 1, 1.12), q(i, 1.12), face); det.tri(q(0, 1.12), q(i, 1.12), q(i - 1, 1.12), face); } det.quad(q(i, 1.12), q(i + 1, 1.12), q(i + 1, 0.86, 1), q(i, 0.86, 1), face); det.quad(q(i, 0.86, 1), q(i + 1, 0.86, 1), q(i + 1, 0.7, 0.1), q(i, 0.7, 0.1), face, undefined, [0.62, 0.62, 0.62, 0.62]); }
    if (pl) { const on = pts.length > 2 ? keepLine(pts, 0.035) : [0, 1]; for (let i = 1; i < on.length; i++) { const A = pts[on[i - 1]], B = pts[on[i]], e = (p: V3, v: V3, k: number): V3 => [p[0] + v[0] * k, p[1] + v[1] * k, p[2] + v[2] * k], T = e(A, up, h), T2 = e(B, up, h * 0.93), k = [j * 0.9, j * 0.9, j * 0.9, j * 0.9]; pl.quad(e(A, side, -w * 1.06), T, T2, e(B, side, -w * 1.06), col, [nl, up, up, nl], k); pl.quad(T, e(A, side, w * 1.06), e(B, side, w * 1.06), T2, col, [up, nr, nr, up], k); }
      const q = (u: number, v: number): V3 => [c[0] + side[0] * u * w * 1.25, c[1] + v * h * 1.3, c[2] + side[2] * u * w * 1.25]; pl.quad(q(1, 0), q(0, 1), q(-1, 0), q(0, -1), face); }
    this.back(pl);
  }
  /** Sweeping hip roof with lifted corners. Ridge runs along x. */
  roof(w: number, d: number, h: number, colour: number, y: number, ridge = 0.5, lift = 0.35, trim = 0x6d5a48) {
    this.open(); const S = 6, a = w / 2, b = d / 2, R = (w * ridge) / 2, col = this.clay(colour), bed = this.clay(colour, 0.5), face = this.clay(0xcdb78c, 0.2), at = (sx: number, sz: number, t: number, u: number): V3 => {
      // t: 0 eave → 1 ridge; u: -1..1 along the eave
      const k = 1 - t, crv = t * t * 0.45 + t * 0.55; const ex = lerp(a, R, t), ez = lerp(b, 0, t); return [sx === 0 ? u * ex : sx * ex, y + h * crv + lift * k * k * Math.pow(Math.abs(u), 3), sz === 0 ? u * ez : sz * ez];
    };
    for (let i = 0; i < 4; i++) for (let j = 0; j < S; j++) {
      const t0 = i / 4, t1 = (i + 1) / 4, u0 = (j / S) * 2 - 1, u1 = ((j + 1) / S) * 2 - 1, sh = 0.6 + 0.08 * t0;
      this.quad(at(0, 1, t0, u0), at(0, 1, t0, u1), at(0, 1, t1, u1), at(0, 1, t1, u0), bed, undefined, [sh, sh, sh, sh]); this.quad(at(0, -1, t0, u1), at(0, -1, t0, u0), at(0, -1, t1, u0), at(0, -1, t1, u1), bed, undefined, [sh, sh, sh, sh]);
      this.quad(at(1, 0, t0, u1), at(1, 0, t0, u0), at(1, 0, t1, u0), at(1, 0, t1, u1), bed, undefined, [sh, sh, sh, sh]); this.quad(at(-1, 0, t0, u0), at(-1, 0, t0, u1), at(-1, 0, t1, u1), at(-1, 0, t1, u0), bed, undefined, [sh, sh, sh, sh]);
    }
    // tile courses, straight down the slope and cut off at the hips
    const small = w < 4.8, gap = small ? 0.26 : 0.37, tw = gap * 0.27, th = gap * 0.34;
    for (const [sx, sz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const half = sx ? b : a, top = sx ? 0 : R, n = Math.max(3, Math.round((half * 2) / gap)), run = Math.hypot(sx ? a - R : b, h), up = new THREE.Vector3(sx * h, sx ? a - R : b, sz * h).normalize(), side: V3 = sx ? [0, 0, 1] : [1, 0, 0]; for (let i = 0; i < n; i++) { const q = ((i + 0.5) / n) * 2 * half - half, te = Math.min(1, (half - Math.abs(q)) / Math.max(half - top, 0.01)); if (te < 0.06) continue; const m = Math.max(1, Math.round((te * run) / 0.55)), P: V3[] = []; for (let k = 0; k <= m; k++) { const t = -0.015 + (te + 0.015) * (k / m), e = lerp(half, top, Math.max(0, t)); P.push(at(sx, sz, t, clamp1(q / Math.max(e, 0.01)))); } this.tiles(P, side, [up.x, up.y, up.z], tw, th, col, face); } }
    // hips and ridge are heavier, with a turned-up toe
    const beamC = this.clay(colour, 0.62), br = small ? 0.09 : 0.14; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const P: V3[] = []; for (let i = 0; i <= 5; i++) { const t = i / 5, q = at(0, sz, t, sx); P.push([q[0], q[1] + br * 0.7, q[2]]); } const e = P[0], f = P[1], l = Math.hypot(e[0] - f[0], e[2] - f[2]) || 1; P.unshift([e[0] + ((e[0] - f[0]) / l) * br * 2.6, e[1] + br * 1.9, e[2] + ((e[2] - f[2]) / l) * br * 2.6]); const o = P[0]; this.tube(P.slice(1), br, br * 0.95, 6, beamC); this.part('toe', (o[0] + e[0]) / 2 - (o[0] - e[0]) * 0.6, e[1] - br * 0.1, (o[2] + e[2]) / 2 - (o[2] - e[2]) * 0.6, Math.atan2(o[0] - e[0], o[2] - e[2]), br / 0.118, [this.clay(colour, 0.7)]); }
    // the edge of the eave stands out as far as the tiles do, and is as thick as a hand; below it the boards follow the roof up, on rafters whose ends show
    const th0 = small ? 0.1 : 0.15, out = (p: V3): V3 => [p[0] * (1 + 0.05 / a), p[1], p[2] * (1 + 0.05 / b)], dn = (p: V3, k = 1): V3 => [p[0], p[1] - th0 * k, p[2]], wood = 0x6b5341, lining = 0x6a5646; for (let j = 0; j < S; j++) { const u0 = (j / S) * 2 - 1, u1 = ((j + 1) / S) * 2 - 1; for (const [sx, sz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const f = sx ? -sx : sz, U = f > 0 ? [u0, u1] : [u1, u0], p = at(sx, sz, 0, U[0]), q = at(sx, sz, 0, U[1]), P = out(p), Q = out(q); this.quad(P, Q, q, p, bed, undefined, [0.8, 0.8, 0.8, 0.8]); this.quad(dn(P), dn(Q), Q, P, trim); let v = [dn(P), dn(Q)]; for (const [t, k] of small ? [[1, 0.6]] : [[0.3, 0.8], [1, 0.6]]) { const n = [dn(at(sx, sz, t, U[0]), 1.2), dn(at(sx, sz, t, U[1]), 1.2)]; this.quad(n[0], n[1], v[1], v[0], lining, undefined, [k * 0.7, k * 0.7, k, k]); v = n; } } }
    const det = this.small(); if (!small) for (const [n, L, sx] of [[Math.round(w / 0.62), a, 0], [Math.round(d / 0.62), b, 1]] as [number, number, number][]) for (let i = 1; i < n; i++) for (const s of [-1, 1]) { const u = (i / n) * 2 - 1, P = at(sx ? s : 0, sx ? 0 : s, 0.012, u * 0.985), t = 0.62 / (sx ? a - R : b), Q = at(sx ? s : 0, sx ? 0 : s, t, clamp1((u * 0.985 * L) / lerp(L, sx ? 0 : R, t))); det.beam([P[0], P[1] - th0 - 0.03, P[2]], [Q[0], Q[1] - th0 * 1.2 - 0.02, Q[2]], 0.1, wood, 0.1); }
    if (R > 0.2) { const L = R * 2 + 0.36; this.box(L, 0.2, 0.34, beamC, 0, y + h - 0.06, 0); this.box(L * 0.99, 0.12, 0.24, face, 0, y + h + 0.13, 0); this.box(L + 0.1, 0.1, 0.32, beamC, 0, y + h + 0.24, 0); for (const s of [-1, 1]) this.part('ridgeA', s * (R + 0.16), y + h + 0.05, 0, s > 0 ? 0 : Math.PI, small ? 0.72 : 1, [this.clay(colour, 0.7)]); } else { this.lathe([[0.3, 0], [0.34, 0.12], [0.16, 0.2], [0.12, 0.36], [0.24, 0.5], [0.2, 0.68], [0.05, 0.86], [0, 1.05]], 8, [beamC, beamC, beamC, face, face, face], 0, y + h - 0.12, 0); }
    this.shut(); return this;
  }
  /** Gabled roof: two slopes, ridge along x, timber showing in the ends. */
  gable(w: number, d: number, h: number, colour: number, y: number, wall: number, over = 0.7) {
    this.open(); const a = w / 2 + over, b = d / 2 + over, col = this.clay(colour), bed = this.clay(colour, 0.5), face = this.clay(0xcdb78c, 0.2), wood = 0x6b5341, at = (sz: number, t: number, x: number): V3 => [x, y + h * (t * t * 0.3 + t * 0.7) + 0.16 * (1 - t) ** 2, sz * b * (1 - t)], up = (sz: number): V3 => { const u = new THREE.Vector3(0, b, sz * h).normalize(); return [u.x, u.y, u.z]; };
    for (const sz of [1, -1]) { for (let i = 0; i < 4; i++) { const A = at(sz, i / 4, -a), B = at(sz, i / 4, a), D = at(sz, (i + 1) / 4, a), E = at(sz, (i + 1) / 4, -a), k = [0.62, 0.62, 0.66, 0.66]; sz > 0 ? this.quad(A, B, D, E, bed, undefined, k) : this.quad(B, A, E, D, bed, undefined, k); const u = (p: V3): V3 => [p[0], p[1] - 0.12, p[2]]; sz > 0 ? this.quad(u(E), u(D), u(B), u(A), 0x4a3c34) : this.quad(u(D), u(E), u(A), u(B), 0x4a3c34); }
      const n = Math.round((a * 2) / 0.37), m = Math.round(Math.hypot(b, h) / 0.55); for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * 2 * a - a, P: V3[] = []; for (let k = 0; k <= m; k++) P.push(at(sz, k / m - (k ? 0 : 0.015), x)); this.tiles(P, [1, 0, 0], up(sz), 0.1, 0.126, col, face); }
      this.box(a * 2, 0.16, 0.08, wood, 0, y + 0.02, sz * (b - 0.04)); for (const sx of [-1, 1]) { const P: V3[] = []; for (let k = 0; k <= 4; k++) { const q = at(sz, k / 4, sx * (a - 0.02)); P.push([q[0], q[1] - 0.02, q[2]]); } for (let k = 0; k < 4; k++) this.beam(P[k], P[k + 1], 0.1, wood, 0.24); } }
    for (const sx of [-1, 1]) { const x = (sx * w) / 2, z = d / 2, t = (v: number) => y + h * (v * v * 0.3 + v * 0.7) * 0.98, H = t(1 - z / b) - y, T: V3 = [x, y + h * 0.97, 0], A: V3 = [x, y - 0.02, z], B: V3 = [x, y - 0.02, -z], A2: V3 = [x, y + H, z], B2: V3 = [x, y + H, -z]; sx > 0 ? (this.quad(A, B, B2, A2, wall), this.tri(A2, B2, T, wall)) : (this.quad(B, A, A2, B2, wall), this.tri(B2, A2, T, wall)); this.box(0.14, 0.2, d + 0.1, wood, x + sx * 0.03, y - 0.02, 0); this.box(0.14, h * 0.86, 0.18, wood, x + sx * 0.03, y, 0); this.box(0.12, 0.16, d * 0.56, wood, x + sx * 0.03, y + h * 0.42, 0); for (const s of [-1, 1]) this.beam([x + sx * 0.04, y + 0.1, s * d * 0.1], [x + sx * 0.04, y + h * 0.42, s * d * 0.26], 0.12, wood); }
    { const det = this.small(), t = 1 - d / 2 / b, H = h * (t * t * 0.3 + t * 0.7) + 0.16 * (1 - t) ** 2; for (const s of [-1, 1]) { this.box(w - 0.1, H - 0.1, 0.1, wall, 0, y - 0.02, s * (d / 2 - 0.05)); this.box(w + 0.2, 0.14, 0.2, wood, 0, y + H - 0.3, s * (d / 2 - 0.02)); const n = Math.round((a * 2) / 0.62); for (let i = 0; i <= n; i++) { const x = ((i / n) * 2 - 1) * (a - 0.12), P = at(s, 0.012, x), Q = at(s, t + 0.05, x); det.beam([x, P[1] - 0.17, P[2]], [x, Q[1] - 0.17, Q[2]], 0.1, wood, 0.1); } } } // the wall is carried up to the rafters, whose ends show
    this.box(a * 2 + 0.1, 0.24, 0.3, this.clay(colour, 0.62), 0, y + h - 0.02, 0); this.box(a * 2, 0.1, 0.2, face, 0, y + h + 0.2, 0); for (const s of [-1, 1]) { this.part('ridgeA', s * (a - 0.02), y + h + 0.06, 0, s > 0 ? 0 : Math.PI, 0.95, [this.clay(colour, 0.7)]); this.part('pendant', s * (a + 0.05), y + h - 0.12, 0, (s * Math.PI) / 2); }
    this.shut(); return this;
  }
  get empty() { return this.p.length === 0; }
  build() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p.done, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.n.done, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c.done, 3)); { const n = this.p.length / 3, a = this.w.a; let any = false; for (let i = 0; i < n && !any; i++) any = a[i] > 0; if (any) { const w = new Float32Array(n * 2); for (let i = 0; i < n; i++) { w[i * 2] = (a[i] >>> 16) / 127; w[i * 2 + 1] = (a[i] & 65535) / 65535; } const b = new THREE.InterleavedBuffer(w, 2); g.setAttribute('aBoard', new THREE.InterleavedBufferAttribute(b, 1, 0)); g.setAttribute('aRuns', new THREE.InterleavedBufferAttribute(b, 1, 1)); } } g.computeBoundingSphere(); return g;
  }
}
const ICO: V3[][] = [0, 1, 2, 4].map(d => { const a = new THREE.IcosahedronGeometry(1, d).attributes.position, o: V3[] = []; for (let i = 0; i < a.count; i++) o.push([+a.getX(i).toFixed(4), +a.getY(i).toFixed(4), +a.getZ(i).toFixed(4)]); return o; });
