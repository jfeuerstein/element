import { fbm, lerp, noise2, ridged, segDist, smooth } from '../core/math';
import type { GroundData, Stamp } from './contract';
import { LAYERS, raw, rim, type Raw } from './delta';
import { CELL, HALF, N, type Site } from './layout';

/** What the ground is at one place. */
export interface Point { h: number; sand: number; field: number; path: number; wood: number; fresh: number }
export type Lay = (x: number, z: number, o: Point) => void;
/**
 * The bases: how the land of a sheet lies before rivers and roads are cut into it, by the name in `GroundData.base`. A region adds its own (package 8).
 * A base looks at one place and at nothing round it, so a tile can be made alone, in any order. It is asked beyond its own sheet too, as far as it is mixed with the next (`BAND`). It writes the height and what is painted; water comes from rivers alone.
 */
export const BASES: Record<string, (g: GroundData) => Lay> = {
  /** Made up for the crossing test, and for the loading test before it: a valley along the first river, with ridges of up to 700 m on both sides, and hills where there is no river. */
  hills: g => {
    const R = g.rivers[0]?.pts ?? [[0, 0, 40, 0]], S = g.seed, along = (z: number, c: number) => { if (z >= R[0][1]) return R[0][c]; for (let i = 1; i < R.length; i++) if (z >= R[i][1]) return lerp(R[i - 1][c], R[i][c], (z - R[i - 1][1]) / (R[i][1] - R[i - 1][1])); return R[R.length - 1][c]; }; let rowZ = NaN, lvl = 0, mid = 0;
    return (x, z, o) => {
      if (z !== rowZ) { rowZ = z; lvl = along(z, 2); mid = along(z, 0); } const side = Math.abs(x - mid), far = Math.max(Math.abs(x), Math.abs(z)) - HALF, big = fbm(x * 0.0021 + S, z * 0.0021 - S, 5), rg = ridged(x * 0.0026 + 9 + S, z * 0.0026, 4), up = smooth(90, 620, side + big * 160);
      o.h = lvl + 3 + smooth(10, 120, side) * 6 + up * (60 + 500 * smooth(100, 1150, far)) * (0.42 + 0.62 * rg) + up * big * 60 + fbm(x * 0.03, z * 0.03, 3) * (1.6 + 5 * up) + fbm(x * 0.009 - 9, z * 0.009 + 4, 3) * 9 * smooth(20, 90, side);
      o.wood = smooth(0.05, 0.3, fbm(x * 0.006 + 40, z * 0.006 + 7, 3) + 0.06) * (1 - smooth(260, 420, o.h));
    };
  },
  /** The land of a region as it stands in its plan: heights read off a grid (`GroundData.relief`), with small ups and downs on it. All that has an edge is cut in afterwards: rivers, basins, quarries, places, roads. */
  relief: g => {
    const R = g.relief; if (!R || R.h.length % R.n) throw new Error('the base relief needs its grid'); const S = g.seed, n = R.n, m = R.h.length / n, H = R.h, k = R.rough ?? 1, row = (i: number, j: number, t: number) => { const o = Math.min(m - 1, Math.max(0, j)) * n, a = H[o + Math.max(0, i - 1)], b = H[o + i], c = H[o + Math.min(n - 1, i + 1)], d = H[o + Math.min(n - 1, i + 2)]; return round(a, b, c, d, t); };
    return (x, z, o) => {
      const u = Math.min(n - 1, Math.max(0, (x - R.x) / R.step)), v = Math.min(m - 1, Math.max(0, (z - R.z) / R.step)), i = Math.floor(u), j = Math.floor(v), t = u - i;
      o.h = round(row(i, j - 1, t), row(i, j, t), row(i, j + 1, t), row(i, j + 2, t), v - j) + k * (fbm(x * 0.03 + S, z * 0.03, 3) * 1.8 + fbm(x * 0.009 - 9 + S, z * 0.009 + 4, 3) * 7); o.wood = smooth(0.05, 0.3, fbm(x * 0.006 + 40 + S, z * 0.006 + 7, 3) + 0.06) * (1 - smooth(260, 420, o.h));
    };
  },
};
/** A round line through b and c, with a before and d behind them. */
const round = (a: number, b: number, c: number, d: number, t: number) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));

/** How high a bank stands `c` metres from the water: a slope that gets steeper, or with `S` rock in steps, a shelf at the water and then a wall and a ledge in turn, a ledge every `S` metres of height. */
const bank = (c: number, S: number) => { if (!S) return 0.4 + c * 0.3 + Math.max(0, c - 3) ** 1.35 * 0.5; if (c < 6) return 0.4 + c * 0.35; const t = (c - 6) / 6.5, k = Math.floor(t); return 2.5 + S * (k + smooth(0, 0.5, t - k)); };
type Lake = GroundData['lakes'][number];
/** How far beyond its banks a town is drawn into the land. */
const FADE = 40, deg = 180 / Math.PI;
/** How far a stamp reaches from its middle. */
const reach = (s: Stamp) => (s[0] === 'terrace' ? Math.hypot(s[4] + 4, s[5] + Math.max(s[6], s[7])) + FADE : s[0] === 'quarry' ? s[3] + 90 : s[6]);
/** Cuts all stamps that reach a place into it. Of the towns the nearest decides how high the ground lies behind it, and where two of them meet the lower ground under them counts. */
function stamped(L: { s: Stamp }[], x: number, z: number, h: number): number {
  let near = FADE, top = 0, under = Infinity, bed = NaN; for (const { s } of L) {
    if (s[0] === 'terrace') { const [, X, Z, ry, long, wide, left, right, low, foot, tl, tr] = s, c = Math.cos(ry), q = Math.sin(ry), u = (x - X) * c - (z - Z) * q, v = (x - X) * q + (z - Z) * c, a = Math.abs(u), b = Math.abs(v), w = wide + (u < 0 ? left : right), d = Math.hypot(Math.max(0, a - w), Math.max(0, b - long - 4)); if (d < near) { near = d; top = u < 0 ? tl : tr; } if (b < long + 9 && a < w - 2) under = Math.min(under, foot); if (a < wide && b < long) bed = low; }
    else if (s[0] === 'quarry') { const [, X, Z, r, floor, rim, steps, ring, open, half] = s, dx = x - X, dz = z - Z, e = Math.hypot(dx, dz); if (e > r + 90) continue; const a = Math.abs(((Math.atan2(dx, dz) - open + Math.PI * 5) % (Math.PI * 2)) - Math.PI), wall = smooth(half - 0.2, half + 0.2, a) * (rim - floor), t = Math.min(steps, Math.max(0, ((e - r + ring) / ring) * steps)), k = Math.floor(t), y = floor + (wall * (k + smooth(0, 0.5, t - k))) / steps; h = lerp(y, h, smooth(0, 90, e - r)); }
    else { const [, X, Z, y, a0, a1, r, fall] = s, dx = x - X, dz = Z - z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz) * deg, k = smooth(a0 - 10, a0 + 10, a) * (1 - smooth(a1 - 10, a1 + 10, a)); if (d > 14 && d < r && k > 0) h = lerp(h, Math.min(h, y - (d - 14) * (fall - fall * 0.74 * smooth(r / 3, r, d))), k * (1 - smooth(r * 0.85, r, d))); }
  }
  if (near < FADE) h = lerp(top - 0.3, h, smooth(2, FADE, near)); if (under < Infinity) h = under; return bed === bed ? bed : h;
}

/** The rim of the delta as one ring of points, clockwise from its north-west corner: heights, how they climb outward, and what is painted. Heights and slopes four times, every time smoother, so that the small bumps of the edge are not drawn out into furrows. */
interface Ring { h: Float32Array[]; up: Float32Array[]; tint: Float32Array[]; fresh: Float32Array; raw: Raw }
let ring: Ring | null = null;
/** `from`: the whole delta, if whoever asks has it; otherwise its rim is made here. */
export function edge(from?: Raw): Ring { const it = edging(from); let r; do r = it.next(); while (!r.done); return r.value; }
/** The same in steps, for a page without a worker. */
export function* edging(from?: Raw): Generator<void, Ring> {
  if (ring) return ring; const r = from ?? rim(), S = N - 1, n = S * 4, k = (i: number, j: number) => j * N + i, at = (s: number): [number, number, number, number] => (s < S ? [s, 0, 0, 1] : s < 2 * S ? [S, s - S, -1, 0] : s < 3 * S ? [3 * S - s, S, 0, -1] : [0, 4 * S - s, 1, 0]); yield;
  const take = (a: Float32Array) => { const o = new Float32Array(n); for (let s = 0; s < n; s++) { const [i, j] = at(s); o[s] = a[k(i, j)]; } return o; }, h = take(r.h), up = new Float32Array(n); for (let s = 0; s < n; s++) { const [i, j, u, v] = at(s); up[s] = s % S ? (r.h[k(i, j)] - r.h[k(i + u, j + v)]) / CELL : 0; } for (let s = 0; s < n; s += S) up[s] = (up[(s + 1) % n] + up[(s + n - 1) % n]) / 2; yield;
  const pile = function* (a: Float32Array): Generator<void, Float32Array[]> { const P = [a]; for (const w of [3, 8, 20]) { const o = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, q = 0; for (let d = -w; d <= w; d++) { const e = 1 - Math.abs(d) / (w + 1); s += a[(i + d + n) % n] * e; q += e; } o[i] = s / q; if (i % 640 === 639) yield; } P.push(o); } return P; };
  const H = yield* pile(h), U = yield* pile(up), tint: Float32Array[] = []; for (const l of [r.sand, r.field, r.path, r.wood]) tint.push(take(l)); return (ring = { h: H, up: U, tint, fresh: take(r.fresh), raw: r });
}

/** `n`: its place in the order in which things are laid. */
interface Seg { a: number[]; b: number[]; w: number; far: number; road: boolean; depth: number; grade: number; wall: number; n: number }
interface Pad { s: Site; n: number }
const B = 64, key = (i: number, j: number) => (i + 4096) * 8192 + j + 4096; // the side of a bin of river and road pieces, and its number
/** How far a neighbour takes over the heights of the delta's edge, and how far from it a road or a river may cut in full. */
const OVER = 160, CUT = 26;

/** How far into each of two sheets their made-up ground is mixed with the other's. From 80 to 480 m the edge came out no steeper than the sheets themselves (six pairs of seeds), so it is as wide as what goes over from the delta: a wider one only costs time in the worker. */
export const BAND = 160;
const SIDE = HALF * 2;

/**
 * The ground of all sheets that have been told, as one. The made-up part (`BASES`) is each sheet's own; along an edge that two of them share it goes over from one into the other, half and half on the edge itself, and round a corner all of them have a part in it. So the seeds may differ, and the bases too. Two sheets with the same base, seed and river have nothing to mix and lose nothing by it.
 * What was laid by hand belongs to nobody alone: rivers, then sites, then roads are cut in wherever they lie, whichever sheet names them, in full and not mixed. Beside the delta all of it goes on from the delta's edge.
 * A place gets the same answer whoever asks, so two tiles agree along their edge without having to be compared. But it needs to know the sheets round it: tell it all of them before the first tile is made (`Maker.tell`).
 */
export class Lie {
  private lands = new Map<number, Lay>(); private cuts = new Map<number, Seg[]>(); private pads = new Map<number, Pad[]>(); private big = new Map<number, { s: Stamp; n: number }[]>(); private wet = new Map<number, { l: Lake; n: number }[]>(); private told = new Set<string>(); private stamps: { s: Stamp; n: number }[] | undefined; private lakes: { l: Lake; n: number }[] | undefined; private p: Point = { h: 0, sand: 0, field: 0, path: 0, wood: 0, fresh: -99 }; private bi = 1e9; private bj = 1e9; private bin: Seg[] | undefined; private pad: Pad[] | undefined;
  tell(sheet: string, g: GroundData) {
    const base = BASES[g.base]; if (!base) throw new Error('no such base: ' + g.base); const [a, b] = sheet.split(',').map(Number); this.lands.set(a * 4096 + b, base(g)); let n = a * 1e9 + b * 1e6; this.bi = 1e9;
    const lay = <T extends { n: number }>(to: Map<number, T[]>, s: T, x0: number, z0: number, x1: number, z1: number) => { for (let u = Math.floor(x0 / B); u <= Math.floor(x1 / B); u++) for (let v = Math.floor(z0 / B); v <= Math.floor(z1 / B); v++) { const k = key(u, v), l = to.get(k) ?? []; let i = l.length; while (i && l[i - 1].n > s.n) i--; l.splice(i, 0, s); to.set(k, l); } }; // always in the order of the sheets, however they were told
    const cut = (P: number[][], w: (p: number[]) => number, far: number, rest: Partial<Seg>) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], s = { a, b, w: Math.max(w(a), w(b)), far, road: false, depth: 0, grade: 0, wall: 0, n: n++, ...rest } as Seg, r = s.w + far; lay(this.cuts, s, Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r); } };
    /* the sheets of one region may all name the same things: each is laid once */ const once = (q: unknown) => { const k = JSON.stringify(q); return this.told.has(k) ? false : !!this.told.add(k); }, disc = <T extends { n: number }>(to: Map<number, T[]>, t: T, x: number, z: number, r: number) => lay(to, t, x - r, z - r, x + r, z + r);
    for (const s of g.stamps) if (once(s)) disc(this.big, { s, n: n++ }, s[1], s[2], reach(s)); for (const l of g.lakes) if (once(l)) disc(this.wet, { l, n: n++ }, l.x, l.z, l.r + 34);
    for (const r of g.rivers) if (once(r)) cut(r.pts, p => p[3], r.bank ?? 34, { depth: r.depth, wall: r.wall ?? 0 }); for (const r of g.roads) if (once(r)) cut(r.pts, () => r.w, r.grade ?? 5, { road: true, grade: r.grade ?? 5 }); for (const s of g.sites) { const r = s.r + Math.max(s.f, 8) + 2; if (!(this.pads.get(key(Math.floor(s.x / B), Math.floor(s.z / B))) ?? []).some(q => q.s.id === s.id && q.s.x === s.x && q.s.z === s.z)) lay(this.pads, { s, n: n++ }, s.x - r, s.z - r, s.x + r, s.z + r); } // two sheets may both name a site that lies on their edge
  }
  has(a: number, b: number) { return this.lands.has(a * 4096 + b); }
  /** The made-up ground, before anything is laid on it. */
  private land(x: number, z: number, o: Point) {
    const a = Math.floor((x + HALF) / SIDE), b = Math.floor((z + HALF) / SIDE), u = x + HALF - a * SIDE, v = z + HALF - b * SIDE, p = this.p, own = this.lands.get((a + 6) * 4096 + b + 5), du = Math.min(u, SIDE - u), dv = Math.min(v, SIDE - v), wu = 1 - smooth(-BAND, BAND, du), wv = 1 - smooth(-BAND, BAND, dv), A = a + 6 + (u < HALF ? -1 : 1), C = b + 5 + (v < HALF ? -1 : 1);
    o.h = o.sand = o.field = o.path = o.wood = 0; o.fresh = -99; let sum = 0; if (own) { own(x, z, o); sum = (1 - wu) * (1 - wv); } let first = true;
    for (let k = 1; k < 4; k++) { const w = (k & 1 ? wu : 1 - wu) * (k & 2 ? wv : 1 - wv); if (w <= 0) continue; const l = this.lands.get((k & 1 ? A : a + 6) * 4096 + (k & 2 ? C : b + 5)); if (!l) continue; if (first) { o.h *= sum; o.sand *= sum; o.field *= sum; o.path *= sum; o.wood *= sum; first = false; } p.h = p.sand = p.field = p.path = p.wood = 0; l(x, z, p); o.h += p.h * w; o.sand += p.sand * w; o.field += p.field * w; o.path += p.path * w; o.wood += p.wood * w; sum += w; }
    if (!first) { o.h /= sum; o.sand /= sum; o.field /= sum; o.path /= sum; o.wood /= sum; }
  }
  at: Lay = (x, z, o) => {
    this.land(x, z, o); const E = edge(), S = N - 1, mix = (A: Float32Array, i: number, j: number, u: number) => A[i] + (A[j] - A[i]) * u; let h = o.h, k = 1;
    const qx = Math.min(HALF, Math.max(-HALF, x)), qz = Math.min(HALF, Math.max(-HALF, z)), d = Math.hypot(x - qx, z - qz);
    if (d < OVER) { // on from the edge: its height and its slope, the farther out the smoother
      const s = (qz === -HALF ? qx + HALF : qx === HALF ? HALF * 3 + qz : qz === HALF ? HALF * 5 - qx : HALF * 7 - qz) / CELL, f = s % (S * 4), i = f | 0, j = (i + 1) % (S * 4), u = f - i, q = Math.min(2.999, Math.log2(1 + Math.max(0, d - 5) / 7)), a = q | 0, e = (L: Float32Array[]) => lerp(mix(L[a], i, j, u), mix(L[a + 1], i, j, u), q - a), w = smooth(0, 40, d);
      h = lerp(e(E.h) + e(E.up) * 34 * (1 - Math.exp(-d / 34)), h, smooth(0, OVER, d)); k = smooth(1, CUT, d); o.sand = lerp(mix(E.tint[0], i, j, u), o.sand, w); o.field = lerp(mix(E.tint[1], i, j, u), o.field, w); o.path = lerp(mix(E.tint[2], i, j, u), o.path, w); o.wood = lerp(mix(E.tint[3], i, j, u), o.wood, w); if (d < 14) o.fresh = E.fresh[u < 0.5 ? i : j];
    }
    const I = Math.floor(x / B), J = Math.floor(z / B); if (I !== this.bi || J !== this.bj) { this.bi = I; this.bj = J; this.bin = this.cuts.get(key(I, J)); this.pad = this.pads.get(key(I, J)); this.stamps = this.big.get(key(I, J)); this.lakes = this.wet.get(key(I, J)); }
    if (this.stamps) h = lerp(h, stamped(this.stamps, x, z, h), k);
    let r0: Seg | null = null, rb = 1e9, rt = 0; if (this.bin) { // the river first, the road last, each by the piece of it that is nearest
      let best = 1e9, s0: Seg | null = null, t0 = 0; for (const s of this.bin) { const [e, t] = segDist(x, z, s.a[0], s.a[1], s.b[0], s.b[1]); if (s.road) { if (e < rb) { rb = e; r0 = s; rt = t; } } else if (e < best) { best = e; s0 = s; t0 = t; } }
      if (s0) { const lv = lerp(s0.a[2], s0.b[2], t0), w = lerp(s0.a[3], s0.b[3], t0); if (best < w) h = lerp(h, Math.min(h, lv - s0.depth * (1 - (best / w) ** 2.6)), k); else if (best < w + s0.far) { const c = best - w; h = lerp(h, Math.min(h, lv + bank(s0.wall ? Math.max(0, c + Math.min(1, c / 4) * 1.6 * noise2(x * 0.06, z * 0.06)) : c, s0.wall)), k); } if (best < w + 3) { o.fresh = lv; o.sand = Math.max(o.sand, (1 - smooth(w - 1, w + 2.4, best)) * k); o.wood = 0; } else o.wood *= smooth(w + 3, w + 9, best); }
    }
    if (this.lakes) for (const { l } of this.lakes) { const e = Math.hypot(x - l.x, z - l.z) + 2.4 * noise2(x * 0.05, z * 0.05), c = e - l.r; if (c < 0) h = lerp(h, Math.min(h, l.level - l.depth * (1 - (Math.max(0, e) / l.r) ** 2.6)), k); else if (c < 34) h = lerp(h, Math.min(h, l.level + bank(c, 0)), k); if (c < 3) { o.fresh = l.level; o.sand = Math.max(o.sand, (1 - smooth(-1, 2.4, c)) * k); o.wood = 0; } }
    if (this.pad) for (const { s } of this.pad) { const e = Math.hypot(x - s.x, z - s.z), w = (1 - smooth(s.r, s.r + s.f, e + 2 * noise2(x * 0.08, z * 0.08))) * k; if (w > 0) h = lerp(h, s.h, w); o.wood *= smooth(s.r - 2, s.r + 8, e); }
    if (r0 && rb < r0.w + r0.grade) { const y = lerp(r0.a[2], r0.b[2], rt); h = lerp(h, y, (1 - smooth(r0.w, r0.w + r0.grade, rb)) * k); o.path = Math.max(o.path, (1 - smooth(r0.w * 0.55, r0.w + 0.9, rb)) * k); if (o.path > 0.2) o.wood = 0; }
    o.h = h;
  };
}
/** Whose recipe makes the point i, j (counted from the delta's north-west corner)? null where nobody has said how the ground is. */
export type Whose = (i: number, j: number) => Lay | 'delta' | null;
/** Fills a rectangle of points, a row at a step. A point always comes from the sheet it belongs to, so the rows a tile has beyond its own edge are its neighbour's. `have` is a part of it that is made already. */
export function* fill(whose: Whose, i0: number, j0: number, ni: number, nj: number, have: Raw | null = null): Generator<void, Raw> {
  const r = raw(i0, j0, ni, nj), p: Point = { h: 0, sand: 0, field: 0, path: 0, wood: 0, fresh: -99 }, E = edge().raw, copy = (k: number, o: Raw, i: number, j: number) => { const q = (j - o.j0) * o.ni + i - o.i0; for (const l of LAYERS) r[l][k] = o[l][q]; }, lost: number[] = [];
  for (let j = 0, k = 0; j < nj; j++) { const v = j0 + j; for (let i = 0; i < ni; i++, k++) {
    const u = i0 + i; if (have && u >= have.i0 && v >= have.j0 && u < have.i0 + have.ni && v < have.j0 + have.nj) { copy(k, have, u, v); continue; } const f = whose(u, v); if (f === 'delta') copy(k, E, u, v); else if (!f) lost.push(k); else { f(u * CELL - HALF, v * CELL - HALF, p); r.h[k] = p.h; r.sand[k] = p.sand; r.field[k] = p.field; r.path[k] = p.path; r.wood[k] = p.wood; r.fresh[k] = p.fresh; } } yield; }
  if (lost.length) { const L = new Set(lost), c = (v: number, n: number) => Math.min(n - 3, Math.max(1, v)); for (const k of lost) { const i = k % ni, j = (k - i) / ni; let q = c(j, nj) * ni + c(i, ni); if (!L.has(j * ni + c(i, ni))) q = j * ni + c(i, ni); else if (!L.has(c(j, nj) * ni + i)) q = c(j, nj) * ni + i; r.h[k] = r.h[q]; } } // beyond that edge nobody has said how the ground is: flat, until a neighbour comes (Tiles.knit)
  return r;
}
