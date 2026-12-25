import { CELL, N, Terrain } from '../world/terrain';
import { HALF, ROADS } from '../world/layout';
import { spline } from '../core/math';

/**
 * A part of the delta's ground without the rest of it: the very code of `Terrain`, run only at the points that are asked for.
 * That gives the same numbers to the last digit, because nearly every step of it looks at one point alone. Two do not: a road is levelled along its whole length, so it reads the ground under it far outside the part, and the upper river is laid down from the plateau. What these two read is worked out once (`plan`, only at the points under roads and river) and read back from then on.
 */
export interface Raw { i0: number; j0: number; ni: number; nj: number; h: Float32Array; sand: Float32Array; field: Float32Array; path: Float32Array; wood: Float32Array; fresh: Float32Array }
export const raw = (i0: number, j0: number, ni: number, nj: number): Raw => { const a = () => new Float32Array(ni * nj); return { i0, j0, ni, nj, h: a(), sand: a(), field: a(), path: a(), wood: a(), fresh: a().fill(-99) }; };

let LINES: Int32Array | null = null;
function lines() {
  if (LINES) return LINES; const S = new Set<number>(), at = (x: number, z: number) => { const i = Math.min(N - 2, Math.max(0, Math.floor((x + HALF) / CELL))), j = Math.min(N - 2, Math.max(0, Math.floor((z + HALF) / CELL))); for (const k of [0, 1, N, N + 1]) S.add(j * N + i + k); };
  for (const r of ROADS) for (const p of spline(r.pts, 4)) at(p[0], p[1]);
  for (let z = -HALF; z < -500; z += CELL) for (let x = 54; x < 106; x += CELL) at(x, z); // the river from the edge to the lip of its fall, with the five metres on either side that decide its level (river.ts)
  return (LINES = Int32Array.from(S));
}

const need = new Uint8Array(N * N), from = new Int16Array(N), to = new Int16Array(N); // which points, and between which two in every row
type Each = (x: number, z: number, k: number) => void;
/** Every height that was asked for while the ground was being made, in the order it was asked for. */
let plan: Float64Array | null = null, asked = 0, note: number[] | null = null, round = false;
class Part extends (Terrain as unknown as new () => object) {
  each(f: Each) { for (let j = 0; j < N; j++) for (let i = from[j], k = j * N + i; i <= to[j]; i++, k++) if (need[k]) f(-HALF + i * CELL, -HALF + j * CELL, k); }
  height(x: number, z: number): number { if (plan) return plan[asked++]; const h = Terrain.prototype.height.call(this, x, z); note!.push(h); return h; }
  near(x: number, z: number, r: number, f: Each) {
    const i0 = Math.max(0, Math.floor((x - r + HALF) / CELL)), i1 = Math.min(N - 1, Math.ceil((x + r + HALF) / CELL)), j0 = Math.max(0, Math.floor((z - r + HALF) / CELL)), j1 = Math.min(N - 1, Math.ceil((z + r + HALF) / CELL));
    for (let j = j0; j <= j1; j++) { let a = Math.max(i0, from[j]), e = Math.min(i1, to[j]); if (round) { const dz = j * CELL - HALF - z, w = r * r - dz * dz; if (w <= 0) continue; const q = Math.sqrt(w); a = Math.max(a, Math.ceil((x - q + HALF) / CELL)); e = Math.min(e, Math.floor((x + q + HALF) / CELL)); }
      for (let i = a, k = j * N + i; i <= e; i++, k++) if (need[k]) f(-HALF + i * CELL, -HALF + j * CELL, k); }
  }
  /** Of the square round a piece of river only the circle counts: the pieces are six metres long and the square has six metres to spare, so its corners always turned out to be too far away. */
  rivers_() { round = true; (Terrain.prototype as unknown as { rivers_(): void }).rivers_.call(this); round = false; }
}
const only = (f: (on: (i: number, j: number) => void) => void) => { need.fill(0); from.fill(N); to.fill(-1); f((i, j) => { need[j * N + i] = 1; if (i < from[j]) from[j] = i; if (i > to[j]) to[j] = i; }); };
/** Has to be done once before the first part. Takes about an eighth of the whole delta. */
export function survey() { if (plan) return; only(on => { for (const k of lines()) on(k % N, Math.floor(k / N)); }); note = []; new Part(); plan = Float64Array.from(note); note = null; }
/** The delta from point i0, j0 on (0, 0 is its north-west corner, 640 its last), ni by nj points. */
export function delta(i0: number, j0: number, ni: number, nj: number): Raw {
  survey(); only(on => { for (let j = j0; j < j0 + nj; j++) for (let i = i0; i < i0 + ni; i++) on(i, j); });
  asked = 0; const t = new Part() as unknown as Terrain, o = raw(i0, j0, ni, nj); if (asked !== plan!.length) throw new Error('the delta is made in another order than it was surveyed in');
  for (const [a, b] of [[t.h, o.h], [t.sand, o.sand], [t.field, o.field], [t.path, o.path], [t.wood, o.wood], [t.riverLevel, o.fresh]]) for (let j = 0; j < nj; j++) b.set(a.subarray((j + j0) * N + i0, (j + j0) * N + i0 + ni), j * ni);
  return o;
}
