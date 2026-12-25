import type { Tile, Tint } from './contract';
import { CELL, HALF } from './layout';
import type { Terrain } from './terrain';

/** The side of a tile in metres, and how many are on the side of a sheet. The one place where this is said: 320 and 4 would do as well. `OWN` points belong to a tile, and it brings one row before them and two after, so that it can answer for its whole edge, slopes too, without its neighbour. */
export const TILE = 640, ACROSS = (HALF * 2) / TILE, OWN = TILE / CELL, ROW = OWN + 3;
/** Tiles are counted from the delta's north-west corner: 0 to ACROSS - 1 are the delta's own, -1 lies north or west of it. */
export const sheetOf = (a: number, b: number) => `${6 + Math.floor(a / ACROSS)},${5 + Math.floor(b / ACROSS)}`;
export const within = (a: number) => a - Math.floor(a / ACROSS) * ACROSS;
export const tileOf = (sheet: string, i: number, j: number): [number, number] => { const [u, v] = sheet.split(',').map(Number); return [(u - 6) * ACROSS + i, (v - 5) * ACROSS + j]; };
/** Which row or column of tiles a place lies in, and where that begins. */
export const tileAt = (v: number) => Math.floor((v + HALF) / TILE), edgeOf = (a: number) => a * TILE - HALF;
/** How far a place lies from a sheet; 0 on it. */
export const toSheet = (id: string, x: number, z: number) => { const [a, b] = tileOf(id, 0, 0).map(edgeOf), S = TILE * ACROSS, out = (v: number, o: number) => Math.max(0, o - v, v - o - S); return Math.hypot(out(x, a), out(z, b)); };
export const ownerOf = (t: { sheet: string; i: number; j: number }) => `${t.sheet}/${t.i},${t.j}`;
/** How far a place is from a tile, as the larger of the two ways: 0 inside. */
export const away = (a: number, b: number, x: number, z: number) => Math.max(Math.abs(x + HALF - (a + 0.5) * TILE), Math.abs(z + HALF - (b + 0.5) * TILE), TILE / 2) - TILE / 2;
const CH = { sand: 0, field: 1, path: 2, wood: 3 }, M = 63, at = (a: number, b: number) => ((b & M) << 6) | (a & M);

/** A tile that is there, and which it is. */
export interface Held { a: number; b: number; t: Tile; owner: string }
/** Whoever lives on the ground hears of every tile that comes and goes: what stands in the way, what is drawn, the look-ups of the picture. A new listener hears of those that are there already. */
export type Hear = (h: Held, here: boolean) => void;
/** The window: so many points on a side, 4 km of ground, and a point has the same place in it wherever the window lies. No two tiles that are more than `SPREAD` apart may be there at once, or they would want the same place. */
const WIN = 2048, BITS = 11, SPREAD = Math.floor(WIN / OWN) - 1, BIAS = 32768;

/**
 * All ground that is loaded at the moment, beside the delta and (as a copy) of the delta itself. `Terrain` sends every question for a height here once there is such ground.
 * Heights are read from one window, so an answer costs the same everywhere and no seam is noticed. What the window does not know (far away, or at the edge of what is loaded) is NaN there and asked of whoever has it: `far`.
 * Where nothing is loaded, `height` gives the nearest edge that is, so nobody falls out of the world, but nobody may stand there either: `ready` says so, and `Physics.resolve` keeps whoever goes there on the ground that is loaded.
 */
export class Tiles {
  private tab: (Held | undefined)[] = new Array((M + 1) * (M + 1)).fill(undefined); held: Held[] = []; private ears: Hear[] = []; private win = new Float32Array(WIN * WIN); private i0 = 0; private j0 = 0; /** quarters of the delta that are in the window */ lent: [number, number][] = [];
  /** Without steps this takes 10 ms. `opening` does the same in pieces. */
  constructor(private t: Terrain, whole = true) { if (whole) for (const _ of this.opening()) void _; }
  *opening(): Generator<void> { for (let i = 0; i < 64; i++) { this.win.fill(NaN, i * (WIN * WIN / 64), (i + 1) * (WIN * WIN / 64)); yield; } for (let b = 0; b < ACROSS; b++) for (let a = 0; a < ACROSS; a++) { this.lend(a, b); yield; } }
  hear(f: Hear) { this.ears.push(f); for (const h of this.held) f(h, true); }
  has(a: number, b: number) { return !!this.tab[at(a, b)]; }
  private own(a: number, b: number) { return a >= 0 && b >= 0 && a < ACROSS && b < ACROSS; }
  /** Is there ground, the delta's or a tile's? */
  private there(a: number, b: number) { return this.own(a, b) || !!this.tab[at(a, b)]; }

  private rows(a: number, b: number, d: number, f: (to: number, j: number) => void) { for (let j = 0; j < d; j++) f((((b * OWN + j) & (WIN - 1)) << BITS) | ((a * OWN) & (WIN - 1)), j); }
  /** Writes a row of heights into the window: it may run over the window's own edge. */
  private write(to: number, from: Float32Array, at: number, n: number) { const c = to & (WIN - 1), k = Math.min(n, WIN - c); this.win.set(from.subarray(at, at + k), to); if (k < n) this.win.set(from.subarray(at + k, at + n), to - c); }
  private wipe(a: number, b: number) { this.rows(a, b, OWN, to => { const c = to & (WIN - 1), k = Math.min(OWN, WIN - c); this.win.fill(NaN, to, to + k); if (k < OWN) this.win.fill(NaN, to - c, to - c + OWN - k); }); }
  /** Copies a quarter of the delta into the window, its last row and column too where it is the outermost. */
  lend(a: number, b: number) { const n = ACROSS * OWN + 1, w = OWN + +(a === ACROSS - 1), d = OWN + +(b === ACROSS - 1); this.make(a, b); this.rows(a, b, d, (to, j) => this.write(to, this.t.h, (b * OWN + j) * n + a * OWN, w)); if (!this.lent.some(q => q[0] === a && q[1] === b)) this.lent.push([a, b]); this.range(); }
  back(a: number, b: number) { const i = this.lent.findIndex(q => q[0] === a && q[1] === b); if (i >= 0) { this.lent.splice(i, 1); this.wipe(a, b); this.range(); } }
  /** Whatever is too far from a new one to be in the window with it has to go. */
  private make(a: number, b: number) { for (const [p, q] of [...this.lent]) if (Math.abs(p - a) > SPREAD || Math.abs(q - b) > SPREAD) this.back(p, q); for (const h of [...this.held]) if (Math.abs(h.a - a) > SPREAD || Math.abs(h.b - b) > SPREAD) this.letGo(h.a, h.b); }
  private range() { let i = 1e9, j = 1e9; for (const [a, b] of [...this.lent, ...this.held.map(h => [h.a, h.b])]) { i = Math.min(i, a); j = Math.min(j, b); } if (i < 1e9) { this.i0 = i * OWN; this.j0 = j * OWN; } }

  /** Takes a tile in. */
  take(t: Tile): Held { const it = this.taking(t); let r; do r = it.next(); while (!r.done); return r.value; }
  /** The same in steps, for the clock: after the first one its ground is there and can be stood on. Its neighbours take their rows from it after that, one a step; the window does without them. */
  *taking(t: Tile): Generator<void, Held> {
    const [a, b] = tileOf(t.sheet, t.i, t.j); if (this.has(a, b)) this.letGo(a, b); this.make(a, b); const h = { a, b, t, owner: ownerOf(t) }; this.tab[at(a, b)] = h; this.held.push(h); this.rows(a, b, OWN, (to, j) => this.write(to, t.h, (j + 1) * ROW + 1, OWN)); this.rim(h); this.range(); yield;
    this.knit(h); yield; for (let q = b - 1; q <= b + 1; q++) for (let p = a - 1; p <= a + 1; p++) { const o = this.tab[at(p, q)]; if (o && o !== h) { this.knit(o); yield; } }
    if (this.tab[at(a, b)] === h) for (const f of this.ears) { f(h, true); yield; } return h;
  }
  /** The row between the delta and what lies south or east of it is the delta's: it is written over what the tile thought of it. */
  private rim(h: Held) { const { a, b, t } = h, n = ACROSS * OWN + 1; if (a === ACROSS && b >= 0 && b < ACROSS) for (let k = 0; k < OWN; k++) this.set(a, b, 0, k, t, this.t.h[(b * OWN + k) * n + n - 1]); if (b === ACROSS && a >= 0 && a < ACROSS) for (let k = 0; k < OWN; k++) this.set(a, b, k, 0, t, this.t.h[(n - 1) * n + a * OWN + k]); if (a === ACROSS && b === ACROSS) this.set(a, b, 0, 0, t, this.t.h[n * n - 1]); }
  private set(a: number, b: number, i: number, j: number, t: Tile, h: number) { t.h[(j + 1) * ROW + i + 1] = h; this.win[(((b * OWN + j) & (WIN - 1)) << BITS) | ((a * OWN + i) & (WIN - 1))] = h; }
  letGo(a: number, b: number) { const h = this.tab[at(a, b)]; if (!h) return; this.tab[at(a, b)] = undefined; this.held.splice(this.held.indexOf(h), 1); this.wipe(a, b); for (const [p, q] of [...this.lent]) if (Math.abs(p - a) < 2 && Math.abs(q - b) < 2) this.lend(p, q); /* the delta's last row lies in the first of its neighbour */ this.range(); for (const f of this.ears) f(h, false); }
  drop(sheet: string) { for (const h of [...this.held]) if (h.t.sheet === sheet) this.letGo(h.a, h.b); }
  /** The rows a tile has beyond its own edge belong to its neighbours: it takes them from whoever is there. So every seam is closed, in whatever order tiles come and whatever their recipes thought of each other. */
  private knit({ a, b, t }: Held) {
    const put = (i: number, j: number) => { const x = a * OWN + i - 1, z = b * OWN + j - 1, u = a * OWN + Math.min(OWN - 1, Math.max(0, i - 1)), v = b * OWN + Math.min(OWN - 1, Math.max(0, j - 1)); t.h[j * ROW + i] = this.point(x, z) ?? this.point(u, z) ?? this.point(x, v) ?? this.point(u, v)!; /* where nobody is, level on from the edge, and two tiles that meet there say the same */ };
    for (let j = 0; j < ROW; j++) if (j === 0 || j > OWN) for (let i = 0; i < ROW; i++) put(i, j); else { put(0, j); put(OWN + 1, j); put(OWN + 2, j); }
  }

  height(x: number, z: number): number {
    const fx = (x + HALF) / CELL, fz = (z + HALF) / CELL, i = ((fx + BIAS) | 0) - BIAS, j = ((fz + BIAS) | 0) - BIAS; if ((i - this.i0) >>> 0 >= WIN || (j - this.j0) >>> 0 >= WIN) return this.far(x, z);
    const u = fx - i, v = fz - j, w = this.win, a = (j & (WIN - 1)) << BITS, b = ((j + 1) & (WIN - 1)) << BITS, p = i & (WIN - 1), q = (i + 1) & (WIN - 1), A = w[a | p], B = w[a | q], C = w[b | p], D = w[b | q], h = u + v <= 1 ? A + (B - A) * u + (C - A) * v : D + (C - D) * (1 - u) + (B - D) * (1 - v); /* the split of the mesh, as in the delta */ return h === h ? h : this.far(x, z);
  }
  private far(x: number, z: number): number {
    if (x >= -HALF && x <= HALF && z >= -HALF && z <= HALF) return this.t.bed(this.t.h, x, z); const fx = (x + HALF) / CELL, fz = (z + HALF) / CELL, a = Math.floor(fx / OWN), b = Math.floor(fz / OWN), q = this.tab[at(a, b)]; if (q) return this.of(q.t.h, fx - a * OWN + 1, fz - b * OWN + 1);
    const p = this.nearest(x, z), h = p.h; return h ? this.of(h.t.h, (p.x + HALF) / CELL - h.a * OWN + 1, (p.z + HALF) / CELL - h.b * OWN + 1) : this.t.bed(this.t.h, p.x, p.z);
  }
  /** A place in the heights of one tile, counted from its first point. */
  private of(h: Float32Array, gx: number, gz: number) { const i = gx | 0, j = gz | 0, u = gx - i, v = gz - j, k = j * ROW + i, B = h[k + 1], C = h[k + ROW]; if (u + v <= 1) { const A = h[k]; return A + (B - A) * u + (C - A) * v; } const D = h[k + ROW + 1]; return D + (C - D) * (1 - u) + (B - D) * (1 - v); }
  /** The nearest place that has ground, and whose it is (null: the delta's). */
  nearest(x: number, z: number): { x: number; z: number; h: Held | null } {
    const X = (a: number, n: number) => Math.min(Math.max(x, a * TILE - HALF), (a + n) * TILE - HALF), Z = (b: number, n: number) => Math.min(Math.max(z, b * TILE - HALF), (b + n) * TILE - HALF); let p = { x: X(0, ACROSS), z: Z(0, ACROSS), h: null as Held | null }, d = (p.x - x) ** 2 + (p.z - z) ** 2;
    for (const h of this.held) { const u = X(h.a, 1), v = Z(h.b, 1), e = (u - x) ** 2 + (v - z) ** 2; if (e < d) { d = e; p = { x: u, z: v, h }; } } return p;
  }
  /** The point i, j of the whole world, counted from the delta's north-west corner, or null where nothing is loaded. The row between the delta and a neighbour is the delta's. */
  point(i: number, j: number): number | null { const n = ACROSS * OWN; if (i >= 0 && j >= 0 && i <= n && j <= n) return this.t.h[j * (n + 1) + i]; const a = Math.floor(i / OWN), b = Math.floor(j / OWN), q = this.tab[at(a, b)]; return q ? q.t.h[(j - b * OWN + 1) * ROW + i - a * OWN + 1] : null; }
  tint(what: Tint, x: number, z: number): number {
    const fx = (x + HALF) / CELL, fz = (z + HALF) / CELL, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, n = ACROSS * OWN, f = this.t[what], c = CH[what], p = (i: number, j: number) => { if (i >= 0 && j >= 0 && i <= n && j <= n) return f[j * (n + 1) + i]; const a = Math.floor(i / OWN), b = Math.floor(j / OWN), q = this.tab[at(a, b)]; return q ? q.t.paint[((j - b * OWN) * OWN + i - a * OWN) * 4 + c] / 255 : NaN; };
    if (!this.there(Math.floor(i / OWN), Math.floor(j / OWN))) { const e = this.nearest(x, z), h = e.h; if (!h) return this.t.bed(f, e.x, e.z); return h.t.paint[(Math.min(OWN - 1, Math.round((e.z + HALF) / CELL) - h.b * OWN) * OWN + Math.min(OWN - 1, Math.round((e.x + HALF) / CELL) - h.a * OWN)) * 4 + c] / 255; }
    const some = (v: number, w: number) => (v === v ? v : w), A = p(i, j), B = some(p(i + 1, j), A), C = some(p(i, j + 1), A), D = some(p(i + 1, j + 1), B); return u + v <= 1 ? A + (B - A) * u + (C - A) * v : D + (C - D) * (1 - u) + (B - D) * (1 - v);
  }
  fresh(x: number, z: number): number { const i = Math.round((x + HALF) / CELL), j = Math.round((z + HALF) / CELL), a = Math.floor(i / OWN), b = Math.floor(j / OWN), q = this.tab[at(a, b)]; return q && q.t.fresh.length ? q.t.fresh[(j - b * OWN + 1) * ROW + i - a * OWN + 1] : -99; }
  /** Is all ground there within `r` of a place? */
  ready(x: number, z: number, r = 0): boolean { for (let b = Math.floor((z - r + HALF) / TILE); b <= Math.floor((z + r + HALF) / TILE); b++) for (let a = Math.floor((x - r + HALF) / TILE); a <= Math.floor((x + r + HALF) / TILE); a++) if (!this.there(a, b) && !(x + r <= HALF && z + r <= HALF && x - r >= -HALF && z - r >= -HALF)) return false; return true; }
}
