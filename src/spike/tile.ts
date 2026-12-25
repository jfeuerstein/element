import { noise2 } from '../core/math';
import type { GroundData, Solids, Tile } from '../world/contract';
import { delta, survey, type Raw } from './delta';
import { edge, fill, lay } from './ground';

export const OWN = 320, ROW = 323, CELL = 2, SIDE = 640, PIECE = 64, PLOTS = 16;
/** The middle of the sheet in the atlas is 0, 0 of the world for '6,5'. Gives the first point of tile i, j of a sheet, counted in points from the world's 0, 0. */
export const first = (sheet: string, i: number, j: number) => { const [a, b] = sheet.split(',').map(Number); return [(a - 6) * 640 - 320 + i * OWN, (b - 5) * 640 - 320 + j * OWN]; };
export const DELTA = '6,5', NORTH = '6,4';

const F = new Float32Array(1), I32 = new Int32Array(F.buffer);
/** A number as a half float, cut off and not rounded, so what is missing is never less than nothing. */
export const half = (v: number) => { F[0] = v; const b = I32[0], s = (b >>> 16) & 0x8000, e = ((b >>> 23) & 255) - 112, m = b & 0x7fffff; if (e >= 31) return s | 0x7bff; if (e <= 0) return e < -10 ? s : s | ((m | 0x800000) >> (14 - e)); return s | (e << 10) | (m >> 13); };
export const whole = (v: number) => { const s = v & 0x8000 ? -1 : 1, e = (v >> 10) & 31, m = v & 1023; return s * (e ? 2 ** (e - 15) * (1 + m / 1024) : (2 ** -14 * m) / 1024); };

/** Even dice for a square of ground: the same whichever tile asks, so nothing moves when tiles are made in another order or cut in another size. */
const dice = (x: number, z: number, n: number) => { let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(n + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const KINDS = ['pine', 'broad', 'bush', 'rock', 'tuft'] as const;

/** Makes a tile. Every `yield` is a place where whoever has no worker may stop for this frame; a worker runs through. `done` is told how long each part took. */
export function* cook(ground: GroundData, sheet: string, i: number, j: number, done?: (what: string, ms: number) => void): Generator<void, Tile> {
  const T0 = performance.now(); let t = T0; const lap = (w: string) => { const n = performance.now(); done?.(w, n - t); t = n; };
  const [gi, gj] = first(sheet, i, j), i0 = gi - 1, j0 = gj - 1; let r: Raw, f: ReturnType<typeof lay>;
  if (sheet === DELTA) { // its own points as they are; the row beyond its edge is asked of the neighbour
    const a = Math.max(0, i0 + 320), b = Math.max(0, j0 + 320), ni = Math.min(641, i0 + 320 + ROW) - a, nj = Math.min(641, j0 + 320 + ROW) - b, d = delta(a, b, ni, nj); lap('ground'); yield; f = lay(ground, edge());
    if (ni === ROW && nj === ROW) r = d; else { r = { i0, j0, ni: ROW, nj: ROW, h: new Float32Array(ROW * ROW), sand: new Float32Array(ROW * ROW), field: new Float32Array(ROW * ROW), path: new Float32Array(ROW * ROW), wood: new Float32Array(ROW * ROW), fresh: new Float32Array(ROW * ROW) }; const oi = a - i0 - 320, oj = b - j0 - 320, o = { h: 0, sand: 0, field: 0, path: 0, wood: 0, fresh: -99 }; for (let v = 0, k = 0; v < ROW; v++) for (let u = 0; u < ROW; u++, k++) { const x = u - oi, z = v - oj, on = x >= 0 && z >= 0 && x < ni && z < nj; if (on) { const q = z * ni + x; r.h[k] = d.h[q]; r.sand[k] = d.sand[q]; r.field[k] = d.field[q]; r.path[k] = d.path[q]; r.wood[k] = d.wood[q]; r.fresh[k] = d.fresh[q]; } else if (z < 0) { f((i0 + u) * 2, (j0 + v) * 2, o); r.h[k] = o.h; r.sand[k] = o.sand; r.field[k] = o.field; r.path[k] = o.path; r.wood[k] = o.wood; r.fresh[k] = o.fresh; } else { const q = Math.min(nj - 1, Math.max(0, z)) * ni + Math.min(ni - 1, Math.max(0, x)); r.h[k] = d.h[q]; r.fresh[k] = d.fresh[q]; } } /* west, east and south of the delta there is no neighbour yet: flat, as today */ lap('edge'); }
  } else {
    const seam = sheet === NORTH; f = lay(ground, seam ? edge() : null); lap('edge'); r = yield* fill(f, i0, j0, ROW, ROW); lap('ground');
    if (seam && j === 1) { const a = Math.max(0, i0 + 320), n = Math.min(641, i0 + 320 + ROW) - a, d = edge().raw, oi = a - i0 - 320; for (let v = 0; v < 2; v++) for (let u = 0; u < n; u++) { const k = (v + ROW - 2) * ROW + u + oi, q = v * 641 + a + u; r.h[k] = d.h[q]; r.sand[k] = d.sand[q]; r.field[k] = d.field[q]; r.path[k] = d.path[q]; r.wood[k] = d.wood[q]; r.fresh[k] = d.fresh[q]; } lap('edge'); } // the row between two sheets and the one beyond it belong to the delta
  }
  yield; const h = r.h, look = new Uint16Array(OWN * OWN * 4), paint = new Uint8Array(OWN * OWN * 4), span = new Float32Array(50);
  for (let v = 0, o = 0; v < OWN; v++) { for (let u = 0; u < OWN; u++, o += 4) { const k = (v + 1) * ROW + u + 1, y = h[k], a = half(y); let nx = (h[k - 1] - h[k + 1]) / 4, nz = (h[k - ROW] - h[k + ROW]) / 4; const q = 1 / Math.hypot(nx, 1, nz); nx *= q; nz *= q; look[o] = a; look[o + 1] = half(nx); look[o + 2] = half(nz); look[o + 3] = half(y - whole(a)); paint[o] = r.sand[k] * 255 + 0.5; paint[o + 1] = r.field[k] * 255 + 0.5; paint[o + 2] = r.path[k] * 255 + 0.5; paint[o + 3] = r.wood[k] * 255 + 0.5; } if (v % 4 === 3) yield; }
  for (let b = 0; b < 5; b++) for (let a = 0; a < 5; a++) { let lo = 1e9, hi = -1e9; for (let v = 0; v <= PIECE; v++) for (let u = 0; u <= PIECE; u++) { const y = h[(b * PIECE + v + 1) * ROW + a * PIECE + u + 1]; if (y < lo) lo = y; if (y > hi) hi = y; } span[(b * 5 + a) * 2] = lo; span[(b * 5 + a) * 2 + 1] = hi; } lap('card'); yield;

  // what grows: one throw for every square of five metres, dealt out in plots of 40 m so the page never has to sort
  const Q = 5, W = SIDE / Q, lists: Record<string, number[][][]> = {}, X0 = gi * 2, Z0 = gj * 2, sol: number[] = [], cuts: number[] = []; for (const k of KINDS) lists[k] = Array.from({ length: PLOTS * PLOTS }, () => []);
  const at = (a: Float32Array, x: number, z: number) => { const fx = (x - X0) / 2 + 1, fz = (z - Z0) / 2 + 1, i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * ROW + i; return u + v <= 1 ? a[k] + (a[k + 1] - a[k]) * u + (a[k + ROW] - a[k]) * v : a[k + ROW + 1] + (a[k + ROW] - a[k + ROW + 1]) * (1 - u) + (a[k + 1] - a[k + ROW + 1]) * (1 - v); };
  for (let v = 0; v < W; v++) { for (let u = 0; u < W; u++) {
    const cx = Math.round(X0 / Q) + u, cz = Math.round(Z0 / Q) + v, x = X0 + (u + 0.05 + dice(cx, cz, 0) * 0.9) * Q, z = Z0 + (v + 0.05 + dice(cx, cz, 1) * 0.9) * Q, y = at(h, x, z), w = at(r.wood, x, z), n = dice(cx, cz, 2); if (y < 0.9 || at(r.path, x, z) > 0.15 || at(r.sand, x, z) > 0.4 || at(r.field, x, z) > 0.2 || at(r.fresh, x, z) > y - 0.3) continue;
    const e = 1.4, dx = (at(h, Math.max(X0, x - e), z) - at(h, Math.min(X0 + SIDE, x + e), z)) / (2 * e), dz = (at(h, x, Math.max(Z0, z - e)) - at(h, x, Math.min(Z0 + SIDE, z + e))) / (2 * e), ny = 1 / Math.hypot(dx, 1, dz), clump = noise2(x * 0.03, z * 0.03); let kind: (typeof KINDS)[number] | null = null;
    if (ny < 0.72) kind = n < 0.05 ? 'rock' : null; else if (n < 0.06 + w * 0.42 + clump * 0.12) kind = y > 90 || w > 0.7 ? 'pine' : 'broad'; else if (n < 0.24 + w * 0.36) kind = 'bush'; else if (n < 0.27 + w * 0.36) kind = 'rock'; else if (n < 0.78) kind = 'tuft'; if (!kind) continue;
    const s = 0.75 + dice(cx, cz, 3) * 0.7, yaw = dice(cx, cz, 4) * 6.283, c = Math.cos(yaw) * s, d = Math.sin(yaw) * s, sy = s * (0.85 + dice(cx, cz, 5) * 0.4); lists[kind][Math.floor(v / 8) * PLOTS + Math.floor(u / 8)].push([c, 0, -d, 0, 0, sy, 0, 0, d, 0, c, 0, x, y - 0.12, z, 1]);
    if (kind === 'pine' || kind === 'broad') sol.push(x, z, y - 1, y + 5 * s, 0.28 * s, 0.28 * s, 0, 1, 0.28 * s, NaN, 0); else if (kind === 'rock') { sol.push(x, z, y - 1, y + 0.8 * s, s, s, d / s, c / s, NaN, NaN, 1); const top = [0.12, 0.985, 0.12]; for (const [a, b, q] of [top, [1, 0.2, 0], [-1, 0.2, 0], [0, 0.2, 1], [0, 0.2, -1]]) { const l = Math.hypot(a, b, q), A = (a * c + q * d) / s / l, B = b / l, C = (-a * d + q * c) / s / l; cuts.push(A, B, C, A * x + B * y + C * z + 0.72 * s); } }
  } if (v % 4 === 3) yield; }
  const plants: Record<string, Float32Array> = {}, starts: Record<string, Uint32Array> = {}; for (const k of KINDS) { const L = lists[k], n = L.reduce((s, q) => s + q.length, 0), a = new Float32Array(n * 16), b = new Uint32Array(L.length + 1); let c = 0; L.forEach((q, p) => { b[p] = c; for (const m of q) a.set(m, c++ * 16); }); b[L.length] = c; plants[k] = a; starts[k] = b; }
  const solids: Solids = { n: Float64Array.from(sol), cuts: Float64Array.from(cuts), kind: [{ tag: 'tree' }, { tag: 'rock', climb: true, surf: 'stone', heads: 1, planes: 5 }] }; lap('plants');
  let wet = false; for (const q of r.fresh) if (q > -50) { wet = true; break; }
  return { sheet, i, j, ms: performance.now() - T0, h, paint, look, fresh: wet ? r.fresh : new Float32Array(0), span, plants, starts, solids };
}
/** Everything in a tile that is handed over instead of copied. */
export const hands = (t: Tile) => [t.h.buffer, t.paint.buffer, t.look.buffer, t.fresh.buffer, t.span.buffer, t.solids.n.buffer, t.solids.cuts.buffer, ...Object.values(t.plants).map(a => a.buffer), ...Object.values(t.starts).map(a => a.buffer)] as ArrayBuffer[];
export { survey };
