import { fbm, lerp, noise2, ridged, segDist, smooth } from '../core/math';
import type { GroundData } from '../world/contract';
import { delta, raw, type Raw } from './delta';

/**
 * Ground that is made from data and never from what lies around it: `lay` gives the height and the paint of one point, and nothing it reads depends on which tile asks. So a tile can be made alone, in any order, and two tiles agree along their edge without having to be compared.
 * World coordinates in, metres. 'hills' is made up for the spike: a valley that climbs from the delta along its river, with ridges of up to 700 m on both sides.
 */
export interface Point { h: number; sand: number; field: number; path: number; wood: number; fresh: number }
interface Seg { a: number[]; b: number[]; w: number; far: number; road: boolean; depth: number; grade: number }
const B = 64; // the side of a bin of river and road pieces

/** The last rows of the delta, for whoever goes on from there: heights, how they climb northward, and the paint; each four times, every time smoother, so that the small bumps of the edge are not drawn out into furrows. */
export interface Edge { h: Float32Array[]; up: Float32Array[]; tint: Float32Array[]; fresh: Float32Array; /** the delta's first two rows as they are */ raw: Raw }
let north: Edge | null = null;
export function edge(): Edge {
  if (north) return north; const r = delta(0, 0, 641, 2), n = 641, blur = (a: Float32Array, w: number) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, q = 0; for (let d = -w; d <= w; d++) { const k = Math.min(n - 1, Math.max(0, i + d)), e = 1 - Math.abs(d) / (w + 1); s += a[k] * e; q += e; } o[i] = s / q; } return o; };
  const h0 = r.h.slice(0, n), u0 = new Float32Array(n); for (let i = 0; i < n; i++) u0[i] = (r.h[i] - r.h[n + i]) / 2; const pile = (a: Float32Array) => [a, blur(a, 3), blur(a, 8), blur(a, 20)];
  return (north = { h: pile(h0), up: pile(u0), tint: [r.sand, r.field, r.path, r.wood].map(a => a.slice(0, n)), fresh: r.fresh.slice(0, n), raw: r });
}

export function lay(g: GroundData, seam: Edge | null): (x: number, z: number, o: Point) => void {
  const segs: Seg[] = [], bins = new Map<number, Seg[]>(), key = (i: number, j: number) => (i + 4096) * 8192 + j + 4096;
  const cut = (P: number[][], w: (p: number[]) => number, far: number, rest: Partial<Seg>) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], s = { a, b, w: Math.max(w(a), w(b)), far, road: false, depth: 0, grade: 0, ...rest } as Seg, r = s.w + far; segs.push(s); for (let u = Math.floor((Math.min(a[0], b[0]) - r) / B); u <= Math.floor((Math.max(a[0], b[0]) + r) / B); u++) for (let v = Math.floor((Math.min(a[1], b[1]) - r) / B); v <= Math.floor((Math.max(a[1], b[1]) + r) / B); v++) { const k = key(u, v); bins.has(k) ? bins.get(k)!.push(s) : bins.set(k, [s]); } } };
  for (const r of g.rivers) cut(r.pts, p => p[3], r.bank ?? 34, { depth: r.depth }); for (const r of g.roads) cut(r.pts, () => r.w, r.grade ?? 5, { road: true, grade: r.grade ?? 5 });
  // how high the valley lies: the level of its river, by how far north one is
  const R = g.rivers[0]?.pts ?? [[0, 0, 40, 0]], floor = (z: number) => { if (z >= R[0][1]) return R[0][2]; for (let i = 1; i < R.length; i++) if (z >= R[i][1]) return lerp(R[i - 1][2], R[i][2], (z - R[i - 1][1]) / (R[i][1] - R[i - 1][1])); return R[R.length - 1][2]; }, mid = (z: number) => { if (z >= R[0][1]) return R[0][0]; for (let i = 1; i < R.length; i++) if (z >= R[i][1]) return lerp(R[i - 1][0], R[i][0], (z - R[i - 1][1]) / (R[i][1] - R[i - 1][1])); return R[R.length - 1][0]; };
  let bi = 1e9, bj = 1e9, bin: Seg[] = [], rowZ = NaN, lvl = 0, cx = 0; const S = g.seed;
  return (x, z, o) => {
    if (z !== rowZ) { rowZ = z; lvl = floor(z); cx = mid(z); } const d = -640 - z, side = Math.abs(x - cx);
    // the same number of noise look-ups a point as the delta's own first pass, so its time says something
    const big = fbm(x * 0.0021 + S, z * 0.0021 - S, 5), rg = ridged(x * 0.0026 + 9 + S, z * 0.0026, 4), up = smooth(90, 620, side + big * 160); let h = lvl + 3 + smooth(10, 120, side) * 6 + up * (60 + 500 * smooth(100, 1150, Math.abs(d))) * (0.42 + 0.62 * rg) + up * big * 60;
    h += fbm(x * 0.03, z * 0.03, 3) * (1.6 + 5 * up) + fbm(x * 0.009 - 9, z * 0.009 + 4, 3) * 9 * smooth(20, 90, side);
    o.sand = o.field = o.path = 0; o.fresh = -99; o.wood = smooth(0.05, 0.3, fbm(x * 0.006 + 40, z * 0.006 + 7, 3) + 0.06) * (1 - smooth(260, 420, h)); let k = 1; if (seam && d < 26) k = smooth(1, 26, d);
    if (seam && d < 160) { const E = seam, f = Math.min(639.999, Math.max(0, (x + 640) / 2)), i = f | 0, u = f - i, q = Math.max(0, Math.min(2.999, Math.log2(1 + Math.max(0, d - 5) / 7))), a = q | 0, v = q - a, e = (L: Float32Array[]) => { const A = L[a], C = L[a + 1]; return lerp(A[i] + (A[i + 1] - A[i]) * u, C[i] + (C[i + 1] - C[i]) * u, v); }; h = lerp(e(E.h) + e(E.up) * 34 * (1 - Math.exp(-Math.max(0, d) / 34)), h, smooth(0, 160, d)); const w = smooth(0, 40, d), p = (n: number) => { const A = E.tint[n]; return A[i] + (A[i + 1] - A[i]) * u; }; o.sand = lerp(p(0), 0, w); o.field = lerp(p(1), 0, w); o.path = lerp(p(2), 0, w); o.wood = lerp(p(3), o.wood, w); if (d < 14) o.fresh = E.fresh[u < 0.5 ? i : i + 1]; }
    const I = Math.floor(x / B), J = Math.floor(z / B); if (I !== bi || J !== bj) { bi = I; bj = J; bin = bins.get(key(I, J)) ?? []; }
    if (bin.length) { // the river first, then the roads, each by the piece of it that is nearest
      let best = 1e9, s0: Seg | null = null, t0 = 0, rb = 1e9, r0: Seg | null = null, rt = 0; for (const s of bin) { const [e, t] = segDist(x, z, s.a[0], s.a[1], s.b[0], s.b[1]); if (s.road ? e < rb : e < best) { if (s.road) { rb = e; r0 = s; rt = t; } else { best = e; s0 = s; t0 = t; } } }
      if (s0) { const lv = lerp(s0.a[2], s0.b[2], t0), w = lerp(s0.a[3], s0.b[3], t0); if (best < w) h = lerp(h, Math.min(h, lv - s0.depth * (1 - (best / w) ** 2.6)), k); else if (best < w + s0.far) { const c = best - w; h = lerp(h, Math.min(h, lv + 0.4 + c * 0.3 + Math.max(0, c - 3) ** 1.35 * 0.5), k); } if (best < w + 3) { o.fresh = lv; o.sand = Math.max(o.sand, (1 - smooth(w - 1, w + 2.4, best)) * k); o.wood = 0; } else o.wood *= smooth(w + 3, w + 9, best); }
      if (r0 && rb < r0.w + r0.grade) { const y = lerp(r0.a[2], r0.b[2], rt); h = lerp(h, y, (1 - smooth(r0.w, r0.w + r0.grade, rb)) * k); o.path = Math.max(o.path, (1 - smooth(r0.w * 0.55, r0.w + 0.9, rb)) * k); if (o.path > 0.2) o.wood = 0; }
    }
    o.h = h;
  };
}
/** Fills a rectangle of points, a row at a step: i0, j0 count from the world's own point 0, 0, two metres apart. */
export function* fill(f: (x: number, z: number, o: Point) => void, i0: number, j0: number, ni: number, nj: number): Generator<void, Raw> {
  const r = raw(i0, j0, ni, nj), p: Point = { h: 0, sand: 0, field: 0, path: 0, wood: 0, fresh: -99 };
  for (let j = 0, k = 0; j < nj; j++) { for (let i = 0; i < ni; i++, k++) { f((i0 + i) * 2, (j0 + j) * 2, p); r.h[k] = p.h; r.sand[k] = p.sand; r.field[k] = p.field; r.path[k] = p.path; r.wood[k] = p.wood; r.fresh[k] = p.fresh; } yield; }
  return r;
}
