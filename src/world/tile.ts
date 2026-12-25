import type { GroundData, Solids, Tile } from './contract';
import { delta, survey, type Raw } from './delta';
import { CELL, HALF, N } from './layout';
import { wild } from './growth';
import { edging, fill, Lie } from './lay';
import { pack } from './solids';
import { type Sketch, sketch } from './sketch'; import { ACROSS, OWN, ROW, tileOf } from './tiles';

/** The side of a piece that is drawn or left out as a whole, in points, and how many there are on the side of a tile. */
export const PIECES = 5, PIECE = OWN / PIECES;
export const DELTA = '6,5';
const F = new Float32Array(1), I32 = new Int32Array(F.buffer);
/** A number as a half float, cut off and not rounded, so what is missing is never less than nothing. */
export const half = (v: number) => { F[0] = v; const b = I32[0], s = (b >>> 16) & 0x8000, e = ((b >>> 23) & 255) - 112, m = b & 0x7fffff; if (e >= 31) return s | 0x7bff; if (e <= 0) return e < -10 ? s : s | ((m | 0x800000) >> (14 - e)); return s | (e << 10) | (m >> 13); };
export const whole = (v: number) => { const s = v & 0x8000 ? -1 : 1, e = (v >> 10) & 31, m = v & 1023; return s * (e ? 2 ** (e - 15) * (1 + m / 1024) : (2 ** -14 * m) / 1024); };

/** What stands and grows on a tile. The region says it (package 6); it runs where the tile is made and may stop at every `yield`. */
export type Grow = (r: Raw, a: number, b: number, sheet: string) => Generator<void, Pick<Tile, 'plants' | 'starts' | 'solids' | 'shade'>>;
export const nothing: Grow = function* () { return { plants: {}, starts: {}, solids: pack([]) as Solids }; };
/** Each sheet as whoever makes tiles knows it. */
export interface Known { ground: GroundData; /** without it: what `ground.wild` says (growth.ts) */ grow?: Grow }

/** What somebody who builds asks of the ground: heights, water and paths. */
const NO = new Float32Array(0), keep = (r: Raw): Raw => ({ ...r, sand: NO, field: NO, wood: NO });

/** Makes tiles: one of these lives in the worker, or in the page where there is no worker. */
export class Maker {
  private lie = new Lie(); private told = new Map<string, GroundData>(); private grows = new Map<string, Grow>(); private made = new Set<string>();
  /** Tells it how a sheet's ground is made. It is only numbers, so tell it all sheets of the world at the start: ground is mixed with the sheets round it, and one that is told when tiles beside it are there already would meet them in a cliff. The delta needs no telling. */
  tell(sheet: string, g: GroundData) {
    if (this.told.has(sheet)) { if (JSON.stringify(this.told.get(sheet)) !== JSON.stringify(g)) throw new Error('the ground of ' + sheet + ' was told before, and it was another'); return; } const [a, b] = sheet.split(',').map(Number); for (let q = b - 1; q <= b + 1; q++) for (let p = a - 1; p <= a + 1; p++) if (this.made.has(p + ',' + q)) throw new Error('the ground of ' + sheet + ' is told too late: tiles of ' + p + ',' + q + ' were made without it'); this.lie.tell(sheet, g); this.told.set(sheet, g);
  }
  /** The ground, if it was not told yet, and what stands on it. */
  know(sheet: string, k: Known) { this.tell(sheet, k.ground); if (k.grow) this.grows.set(sheet, k.grow); }
  /** What grows where no region says anything of its own. */
  private wild = wild(s => this.told.get(s));
  /** What grows and stands on a sheet that was told before. */
  plant(sheet: string, g: Grow) { this.grows.set(sheet, g); }
  /** What stands on a sheet goes with its region. The ground stays known, but not its heights. */
  forget(sheet: string) { this.grows.delete(sheet); for (const k of this.lands.keys()) if (k.startsWith(sheet + '/')) this.lands.delete(k); }
  private lands = new Map<string, Raw>();
  /** The ground under one tile, for whoever builds there. It is kept until its region goes: a place asks for thousands of heights. */
  ground(sheet: string, i: number, j: number): Raw { const k = `${sheet}/${i},${j}`; let r = this.lands.get(k); if (!r) { const it = this.raw(sheet, i, j); let q; do q = it.next(); while (!q.done); this.lands.set(k, (r = keep(q.value))); } return r; }
  /** The ground under one tile as the map draws it. Nothing of it is kept. */
  sketch(sheet: string, i: number, j: number): Sketch { let r = this.lands.get(`${sheet}/${i},${j}`); if (!r) { const it = this.raw(sheet, i, j); let q; do q = it.next(); while (!q.done); r = q.value; } return sketch(r, sheet, i, j); }
  /** Heights and paint of a tile, with a row more all round. */
  private *raw(sheet: string, i: number, j: number, lap: (what: string) => void = () => {}): Generator<void, Raw> {
    const [a, b] = tileOf(sheet, i, j), i0 = a * OWN - 1, j0 = b * OWN - 1; if (!this.told.has(sheet) && sheet !== DELTA) throw new Error('nobody has said how the ground of ' + sheet + ' is made');
    const L = this.lie, whose = (i: number, j: number) => (i >= 0 && j >= 0 && i < N && j < N ? 'delta' : L.has(Math.floor(i / (OWN * ACROSS)) + 6, Math.floor(j / (OWN * ACROSS)) + 5) ? L.at : null); if (sheet !== DELTA) this.made.add(sheet);
    if (sheet !== DELTA) { const r = yield* fill(whose, i0, j0, ROW, ROW); lap('ground'); return r; }
    const u = Math.max(0, i0), v = Math.max(0, j0), ni = Math.min(N, i0 + ROW) - u, nj = Math.min(N, j0 + ROW) - v, d = delta(u, v, ni, nj); lap('ground'); yield; const r = ni === ROW && nj === ROW ? d : yield* fill(whose, i0, j0, ROW, ROW, d); lap('edge'); return r;
  }
  /** What every tile needs and only the first would have to wait for. */
  *warm(delta?: Raw): Generator<void> { if (!delta) survey(); yield* edging(delta); }
  /** Every `yield` is a place where whoever has no worker may stop for this frame; a worker runs through. */
  *make(sheet: string, i: number, j: number, lap: (what: string) => void = () => {}): Generator<void, Tile> {
    const t0 = performance.now(), [a, b] = tileOf(sheet, i, j), r = yield* this.raw(sheet, i, j, lap);
    if (this.grows.has(sheet)) /* somebody may build here: the arrays themselves are handed over */ this.lands.set(`${sheet}/${i},${j}`, keep({ ...r, h: r.h.slice(), fresh: r.fresh.slice() }));
    yield; const h = r.h, look = new Uint16Array(OWN * OWN * 4), paint = new Uint8Array(OWN * OWN * 4), span = new Float32Array(PIECES * PIECES * 2);
    for (let v = 0, o = 0; v < OWN; v++) { for (let u = 0; u < OWN; u++, o += 4) { const k = (v + 1) * ROW + u + 1, y = h[k], c = half(y); let nx = (h[k - 1] - h[k + 1]) / (2 * CELL), nz = (h[k - ROW] - h[k + ROW]) / (2 * CELL); const q = 1 / Math.hypot(nx, 1, nz); nx *= q; nz *= q; look[o] = c; look[o + 1] = half(nx); look[o + 2] = half(nz); look[o + 3] = half(y - whole(c)); paint[o] = r.sand[k] * 255 + 0.5; paint[o + 1] = r.field[k] * 255 + 0.5; paint[o + 2] = r.path[k] * 255 + 0.5; paint[o + 3] = r.wood[k] * 255 + 0.5; } if (v % 4 === 3) yield; }
    for (let q = 0; q < PIECES; q++) for (let p = 0; p < PIECES; p++) { let lo = 1e9, hi = -1e9; for (let v = 0; v <= PIECE; v++) for (let u = 0; u <= PIECE; u++) { const y = h[(q * PIECE + v + 1) * ROW + p * PIECE + u + 1]; if (y < lo) lo = y; if (y > hi) hi = y; } span[(q * PIECES + p) * 2] = lo; span[(q * PIECES + p) * 2 + 1] = hi; if (p % 2) yield; }
    let wet = false; for (let k = 0; k < r.fresh.length && !wet; k++) { wet = r.fresh[k] > -50; if (k % 16384 === 16383) yield; } lap('card'); yield;
    const g = yield* (this.grows.get(sheet) ?? (sheet === DELTA ? nothing : this.wild))(r, a, b, sheet); lap('plants'); 
    return { sheet, i, j, ms: performance.now() - t0, h, paint, look, fresh: wet ? r.fresh : new Float32Array(0), span, ...g };
  }
}
/** Everything in a tile that is handed over instead of copied. */
export const hands = (t: Tile) => { const g = t.solids.grid, S = g ? [g.flag, g.at, ...[g.walls, g.roofs].flatMap(q => [q.head, q.tail, q.next, q.item])] : []; return [...new Set([t.h, t.paint, t.look, t.fresh, t.span, t.solids.n, t.solids.cuts, ...(t.shade ? [t.shade] : []), ...S, ...Object.values(t.plants), ...Object.values(t.starts)].map(a => a.buffer as ArrayBuffer))]; };
/** A place in the arrays of the ground a tile is made from. */
export const spot = (r: Raw) => { const X0 = r.i0 * CELL - HALF, Z0 = r.j0 * CELL - HALF, n = r.ni; return (a: Float32Array, x: number, z: number) => { const fx = Math.min(n - 1.001, Math.max(0, (x - X0) / CELL)), fz = Math.min(n - 1.001, Math.max(0, (z - Z0) / CELL)), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * n + i; return u + v <= 1 ? a[k] + (a[k + 1] - a[k]) * u + (a[k + n] - a[k]) * v : a[k + n + 1] + (a[k + n] - a[k + n + 1]) * (1 - u) + (a[k + 1] - a[k + n + 1]) * (1 - v); }; };
