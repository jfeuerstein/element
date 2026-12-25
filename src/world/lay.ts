import { fbm, lerp, ridged, segDist, smooth } from '../core/math';
import type { GroundData } from './contract';
import { LAYERS, raw, rim, type Raw } from './delta';
import { CELL, HALF, N } from './layout';

/** What the ground is at one place. */
export interface Point { h: number; sand: number; field: number; path: number; wood: number; fresh: number }
export type Lay = (x: number, z: number, o: Point) => void;
/**
 * The bases: how the land of a sheet lies before rivers and roads are cut into it, by the name in `GroundData.base`. A region adds its own (package 8).
 * A base looks at one place and at nothing round it, so a tile can be made alone, in any order. It writes the height and what is painted.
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
};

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

interface Seg { a: number[]; b: number[]; w: number; far: number; road: boolean; depth: number; grade: number }
const B = 64; // the side of a bin of river and road pieces
/** How far a neighbour takes over the heights of the delta's edge, and how far from it a road or a river may cut in full. */
const OVER = 160, CUT = 26;

/** Ground from data. Nothing it reads depends on which tile asks, so two tiles agree along their edge without having to be compared. Beside the delta it goes on from the delta's edge. */
export function lay(g: GroundData): Lay {
  if (g.sites.length || g.lakes.length || g.stamps.length) throw new Error('sites, lakes and stamps are not laid yet (package 8)'); const base = BASES[g.base]; if (!base) throw new Error('no such base: ' + g.base); const land = base(g), E = edge(), S = N - 1;
  const bins = new Map<number, Seg[]>(), key = (i: number, j: number) => (i + 4096) * 8192 + j + 4096;
  const cut = (P: number[][], w: (p: number[]) => number, far: number, rest: Partial<Seg>) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], s = { a, b, w: Math.max(w(a), w(b)), far, road: false, depth: 0, grade: 0, ...rest } as Seg, r = s.w + far; for (let u = Math.floor((Math.min(a[0], b[0]) - r) / B); u <= Math.floor((Math.max(a[0], b[0]) + r) / B); u++) for (let v = Math.floor((Math.min(a[1], b[1]) - r) / B); v <= Math.floor((Math.max(a[1], b[1]) + r) / B); v++) { const k = key(u, v), l = bins.get(k); l ? l.push(s) : bins.set(k, [s]); } } };
  for (const r of g.rivers) cut(r.pts, p => p[3], r.bank ?? 34, { depth: r.depth }); for (const r of g.roads) cut(r.pts, () => r.w, r.grade ?? 5, { road: true, grade: r.grade ?? 5 });
  let bi = 1e9, bj = 1e9, bin: Seg[] = []; const mix = (A: Float32Array, i: number, j: number, u: number) => A[i] + (A[j] - A[i]) * u;
  return (x, z, o) => {
    o.h = o.sand = o.field = o.path = o.wood = 0; o.fresh = -99; land(x, z, o); let h = o.h, k = 1;
    const qx = Math.min(HALF, Math.max(-HALF, x)), qz = Math.min(HALF, Math.max(-HALF, z)), d = Math.hypot(x - qx, z - qz);
    if (d < OVER) { // on from the edge: its height and its slope, the farther out the smoother
      const s = (qz === -HALF ? qx + HALF : qx === HALF ? HALF * 3 + qz : qz === HALF ? HALF * 5 - qx : HALF * 7 - qz) / CELL, f = s % (S * 4), i = f | 0, j = (i + 1) % (S * 4), u = f - i, q = Math.min(2.999, Math.log2(1 + Math.max(0, d - 5) / 7)), a = q | 0, e = (L: Float32Array[]) => lerp(mix(L[a], i, j, u), mix(L[a + 1], i, j, u), q - a), w = smooth(0, 40, d);
      h = lerp(e(E.h) + e(E.up) * 34 * (1 - Math.exp(-d / 34)), h, smooth(0, OVER, d)); k = smooth(1, CUT, d); o.sand = lerp(mix(E.tint[0], i, j, u), o.sand, w); o.field = lerp(mix(E.tint[1], i, j, u), o.field, w); o.path = lerp(mix(E.tint[2], i, j, u), o.path, w); o.wood = lerp(mix(E.tint[3], i, j, u), o.wood, w); if (d < 14) o.fresh = E.fresh[u < 0.5 ? i : j];
    }
    const I = Math.floor(x / B), J = Math.floor(z / B); if (I !== bi || J !== bj) { bi = I; bj = J; bin = bins.get(key(I, J)) ?? []; }
    if (bin.length) { // the river first, then the roads, each by the piece of it that is nearest
      let best = 1e9, s0: Seg | null = null, t0 = 0, rb = 1e9, r0: Seg | null = null, rt = 0; for (const s of bin) { const [e, t] = segDist(x, z, s.a[0], s.a[1], s.b[0], s.b[1]); if (s.road) { if (e < rb) { rb = e; r0 = s; rt = t; } } else if (e < best) { best = e; s0 = s; t0 = t; } }
      if (s0) { const lv = lerp(s0.a[2], s0.b[2], t0), w = lerp(s0.a[3], s0.b[3], t0); if (best < w) h = lerp(h, Math.min(h, lv - s0.depth * (1 - (best / w) ** 2.6)), k); else if (best < w + s0.far) { const c = best - w; h = lerp(h, Math.min(h, lv + 0.4 + c * 0.3 + Math.max(0, c - 3) ** 1.35 * 0.5), k); } if (best < w + 3) { o.fresh = lv; o.sand = Math.max(o.sand, (1 - smooth(w - 1, w + 2.4, best)) * k); o.wood = 0; } else o.wood *= smooth(w + 3, w + 9, best); }
      if (r0 && rb < r0.w + r0.grade) { const y = lerp(r0.a[2], r0.b[2], rt); h = lerp(h, y, (1 - smooth(r0.w, r0.w + r0.grade, rb)) * k); o.path = Math.max(o.path, (1 - smooth(r0.w * 0.55, r0.w + 0.9, rb)) * k); if (o.path > 0.2) o.wood = 0; }
    }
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
