// The ground of the stage: the hills round Twelvelock as docs/world/stair-country.md gives them in figures, good enough to stand and look at until the engine's own ground is there. The place code never asks for it.
import { clamp, fbm, lerp, segDist, smooth } from '../../src/core/math';
import { backOf, FRAMES, QUAY, RISE } from '../../src/regions/stair/places/plan';
import { HALF } from '../../src/world/layout';
import { CELL, N } from '../../src/world/terrain';
export const MID = { x: 600, z: -1790 };
export const RACE: number[][] = [[925, -2540, 181], [1109, -2379, 170], [1039, -2226, 158], [951, -2064, 141], [856, -1793, 118], [718, -1622, 101], [609, -1371, 80], [424, -1360, 74]];
export const RIVER: number[][] = [[424, -1360, 74, 22], [350, -1200, 71, 10], [240, -1050, 66, 8], [120, -900, 61, 8], [100, -770, 59, 9]];
const ROADS: number[][][] = [[[60, -640, 62], [70, -800, 76], [120, -960, 94], [210, -1090, 108], [300, -1180, 118], [250, -1270, 107], [330, -1300, 98], [290, -1380, 88], [355, -1400, 84]], [[445, -1770, 108], [100, -1750, 112], [-260, -1640, 120]]];
const near = (L: number[][], x: number, z: number) => { let d = 1e9, y = 0, w = 0; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], [q, t] = segDist(x, z, a[0], a[1], b[0], b[1]); if (q < d) { d = q; y = lerp(a[2], b[2], t); w = lerp(a[3] ?? 3, b[3] ?? 3, t); } } return [d, y, w]; };
/** How high the ground lies at a place in true metres. */
export function ground(x: number, z: number): number {
  // which step of the city is it beside, and how far from the middle of the river
  let best = 1e9, u = 0, top = 0, foot = false, floor = 0; for (const f of FRAMES) { const [lx, lz] = f.into(x, z), over = Math.max(0, Math.abs(lz) - f.b.len / 2 - 4), d = Math.hypot(over, Math.max(0, Math.abs(lx) - f.b.wide / 2 - backOf(f.b.n, lx) + 2)); if (d < best) { best = d; u = lx; top = f.b.n === 12 ? 180 : f.b.level + QUAY + RISE * 2; } if (Math.abs(lz) < f.b.len / 2 + 9 && Math.abs(lx) < f.b.wide / 2 + backOf(f.b.n, lx) - 2) { foot = true; floor = Math.min(floor || 1e9, f.b.level - 16); } }
  const hill = fbm(x * 0.006 + 3, z * 0.006 - 8, 4), rough = fbm(x * 0.03, z * 0.03, 3) * 1.6, gorge = near(RIVER, x, z), west = 109 + hill * 20 + smooth(-1300, -1000, z) * 6, east = 186 + hill * 26 - smooth(-1500, -1150, z) * 72;
  let h = lerp(top - 0.3, (u < 0 ? west : east) + rough, smooth(2, u < 0 ? 150 : 210, best)); if (u < 0 && z < -1950) h = Math.max(h, lerp(h, 128 + hill * 30 + (-1950 - z) * 0.09, smooth(20, 200, best)));
  h = lerp(h, 119 + hill * 14 + rough, (1 - smooth(260, 420, gorge[0])) * smooth(-1400, -1300, z)); { const [d, y, w] = gorge; if (d < 60 && z > -1420) h = Math.min(h, d < w ? y - 3 : y + 0.6 + (d - w) * 0.35 + Math.max(0, d - w - 5) * 2.6); }
  { const [d, y] = near(RACE, x, z); if (d < 60) h = Math.min(h, d < 3 ? y - 1.6 : y + 0.4 + (d - 3) * 3.4 + (d > 9 ? (d - 9) * 2 : 0)); }
  for (const r of ROADS) { const [d, y] = near(r, x, z); if (d < 14) h = lerp(y, h, smooth(2.8, 14, d)); }
  { /* from the Bench the whole city is seen: the ground falls away before it */ const dx = x - 300, dz = -1180 - z, d = Math.hypot(dx, dz), a = (Math.atan2(dx, dz) * 180) / Math.PI, k = smooth(-6, 14, a) * (1 - smooth(48, 66, a)); if (d > 14 && d < 620 && k > 0) h = lerp(h, Math.min(h, 117.6 - (d - 14) * (0.135 - 0.1 * smooth(200, 600, d))), k); }
  { const d = Math.hypot(x - 300, z + 1180); h = lerp(118, h, smooth(8, 22, d)); } if (foot) h = floor; return h;
}
/** The same in the form the picture and the simulation want: heights and paint every two metres round `MID`. */
export class Land {
  h = new Float32Array(N * N); sand = new Float32Array(N * N); field = new Float32Array(N * N); path = new Float32Array(N * N); wood = new Float32Array(N * N); course: any = { head: [[0, -600, -60, 1], [0, -500, -60, 1]], run: [[0, -500, -60, 1], [0, -490, -60, 1]], rest: [[0, -490, -60, 1], [0, -400, -60, 1]] }; level = (_x: number, _z: number) => -99;
  constructor(paint = true) { if (paint) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = MID.x - HALF + i * CELL, z = MID.z - HALF + j * CELL, k = j * N + i; this.h[k] = ground(x, z); for (const r of ROADS) { const d = near(r, x, z)[0]; this.path[k] = Math.max(this.path[k], 1 - smooth(1.6, 3.4, d)); } this.wood[k] = this.path[k] > 0.1 ? 0 : clamp(smooth(0.02, 0.3, fbm(x * 0.008 + 40, z * 0.008 + 7, 3))); } }
  private at(x: number, z: number) { return ground(x, z); }
  height(x: number, z: number) { const u = (x - MID.x + HALF) / CELL, v = (z - MID.z + HALF) / CELL, i = Math.floor(u), j = Math.floor(v); if (!this.h[0] || i < 0 || j < 0 || i >= N - 1 || j >= N - 1) return this.at(x, z); const a = u - i, b = v - j, k = j * N + i, H = this.h; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + N] * (1 - a) + H[k + N + 1] * a) * b; }
  normal(x: number, z: number, e = 1): [number, number, number] { const a = this.height(x - e, z) - this.height(x + e, z), b = this.height(x, z - e) - this.height(x, z + e), l = Math.hypot(a, 2 * e, b); return [a / l, (2 * e) / l, b / l]; }
  fresh(x: number, z: number) { return this.level(x, z); } sample(A: Float32Array, x: number, z: number) { const i = Math.round((x - MID.x + HALF) / CELL), j = Math.round((z - MID.z + HALF) / CELL); return i < 0 || j < 0 || i >= N || j >= N ? 0 : A[j * N + i]; }
  tint() { return 0; } ready() { return true; } clear() { return true; }
}
