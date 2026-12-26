import { clamp } from '../core/math';
import type { Solid, Solids } from './contract';
import { G, HULL, Live, Lot, loose, OFF, SOFT, W } from './solids';
import type { Terrain } from './terrain';
/** Yawed box or cylinder. `ramp` slopes the top from y1 at -z to ramp at +z (local). */
export interface Col { x: number; z: number; y0: number; y1: number; hw: number; hd: number; s: number; c: number; r?: number; ramp?: number; climb?: boolean; solid?: boolean; off?: boolean; tag?: string; surf?: 'wood' | 'grass' | 'stone' | 'metal' | 'ice' | 'cloth'; dyn?: boolean; /** what it is a part of, if that moves: a gate, a boat (movers.ts) */ of?: unknown; group?: string; /** a roof: how high its tiles lie over y0 at a place on it */ over?: (x: number, z: number) => number;
  /** A stone with sloping sides (stones.ts): what is left when all that lies outside these cuts is taken away, a, b, c, d each, inside where a*x + b*y + c*z < d. The first `heads` of them are what one stands on, the rest are walls. The box round it is only there to be quick. */ cut?: Float64Array; heads?: number }
/** Out of the nearest wall of a stone, answered by `off`: how far (less than nothing: inside), which way, and how far that wall leans back. */
const B = { d: 0, x: 0, z: 0, up: 0 };
/** A stone of a lot, for something that reaches from `lo` to `hi`: a wall that leans back is met at its foot, one that hangs over at its head. */
function off(L: Lot, i: number, x: number, z: number, lo: number, hi: number) { const q = L.cuts, k = L.kind[L.n[i * W + 10]], from = L.at[i] + k.heads! * 4, to = L.at[i] + k.planes! * 4; B.d = -1e9; for (let i = from; i < to; i += 4) { const l = Math.hypot(q[i], q[i + 2]); if (l < 0.05) continue; const d = (q[i] * x + q[i + 1] * (q[i + 1] > 0 ? lo : hi) + q[i + 2] * z - q[i + 3]) / l; if (d > B.d) { B.d = d; B.x = q[i] / l; B.z = q[i + 2] / l; B.up = q[i + 1]; } }
  if (B.d > 0) { const n = B.x, m = B.z, X = x - n * B.d, Z = z - m * B.d; let far = 1e-3, a = 0, b = 0; for (let i = from; i < to; i += 4) { const l = Math.hypot(q[i], q[i + 2]); if (l < 0.05) continue; const d = (q[i] * X + q[i + 1] * (q[i + 1] > 0 ? lo : hi) + q[i + 2] * Z - q[i + 3]) / l; if (d > far) { far = d; a = q[i] / l; b = q[i + 2] / l; } } if (far > 1e-3) { const k = far / (a * -m + b * n), u = X + m * k - x, v = Z - n * k - z, D = Math.hypot(u, v); if (D > B.d && D < 9) { B.d = D; B.x = -u / D; B.z = -v / D; } } } // beside a corner it is the corner that is nearest, not either wall
  return B; }
/** How high a solid reaches at a place. */
function top(L: Lot, i: number, x: number, z: number) {
  const n = L.n, o = i * W; if (L.flag[i] & HULL) { const q = L.cuts, a = L.at[i], e = a + L.kind[n[o + 10]].heads! * 4; let y = n[o + 3]; for (let k = a; k < e; k += 4) y = Math.min(y, (q[k + 3] - q[k] * x - q[k + 2] * z) / q[k + 1]); return y; }
  const f = L.over[i], ramp = n[o + 9]; if (!f && ramp !== ramp) return n[o + 3]; const dx = x - n[o], dz = z - n[o + 1], s = n[o + 6], c = n[o + 7], lz = dx * s + dz * c; if (f) return n[o + 2] + f(dx * c - dz * s, lz); const hd = n[o + 5]; return n[o + 3] + (ramp - n[o + 3]) * clamp((lz + hd) / (2 * hd));
}
/** Is a place in a solid, or no farther from it than `pad`? A stone's walls lean, so there it also says how high up. */
function within(L: Lot, i: number, x: number, z: number, pad: number, y?: number) {
  const n = L.n, o = i * W, r = n[o + 8]; if (r === r) return Math.hypot(x - n[o], z - n[o + 1]) < r + pad; const dx = x - n[o], dz = z - n[o + 1], s = n[o + 6], c = n[o + 7]; if (!(Math.abs(dx * c - dz * s) < n[o + 4] + pad && Math.abs(dx * s + dz * c) < n[o + 5] + pad)) return false;
  if (!(L.flag[i] & HULL)) return true; y ??= top(L, i, x, z); return off(L, i, x, z, y, y).d < pad;
}
/** What lies in one square of the grid, of whomever it is. Looked up once and kept until somebody comes or goes. */
interface Here { i: number; j: number; age: number; lot: Lot[]; at: number[]; roof: Lot[]; ra: number[]; cols: Col[] | null }
const KEEP = 1024;
/** What somebody runs into where the ground is not loaded yet. */
const EDGE: Col = Object.freeze({ x: 0, z: 0, y0: -1e4, y1: 1e4, hw: 0, hd: 0, s: 0, c: 1, climb: false, tag: 'edge' });
/**
 * What stands in the way. Every solid belongs to somebody (`owner`): the towns and plants of a sheet, a tile that was loaded, a house that comes and goes. `add` puts down one, `put` a whole tile full that came as numbers, `drop` takes away all that somebody owns.
 * Inside there are only numbers (solids.ts). Whoever is handed a solid gets it with its names, and an object that was put down with `add` is one of those from then on: what is written to it later, `off` or a new height, holds. Two of them may stand for the same solid, so they are not compared.
 */
export class Physics {
  private lots: Lot[] = []; private moving = new Lot('', true); private kept: Here[] = Array.from({ length: KEEP }, () => ({ i: 1e9, j: 0, age: -1, lot: [], at: [], roof: [], ra: [], cols: null })); private age = 0; indoor = false; /** a group a ray goes through for the moment */ through = ''; /** whose it is that is put down now */ owner = 'delta';
  /** Whatever stands on a tile comes and goes with it. */
  constructor(public t: Terrain) { t.hear?.((h, on) => { if (on) this.put(h.owner, h.t.solids); else this.drop(h.owner); }); }
  private lot(owner: string) { let L = this.lots.find(l => l.owner === owner); if (!L) { this.lots.push((L = new Lot(owner))); L.moved = () => { this.age++; }; } return L; }
  add(c: Col & Pick<Solid, 'roof' | 'lean'>, owner = this.owner): Col { if (c instanceof Live) this.remove(c); const L = c.dyn ? this.moving : this.lot(owner), i = L.add(c); L.adopt(c, i); if (!c.dyn) this.age++; return L.col(i); }
  /** Everything a tile brings along, as it came out of the worker. */
  put(owner: string, s: Solids) { this.drop(owner); const L = Lot.from(owner, s); L.moved = () => { this.age++; }; this.lots.push(L); this.age++; return L.size; }
  /** Takes away all that one owner has put down. */
  drop(owner: string) { const n = this.lots.length; this.lots = this.lots.filter(l => l.owner !== owner); if (this.lots.length !== n) this.age++; }
  /** Takes one away. Whoever keeps it can put it down again. */
  remove(c: Col) { if (!(c instanceof Live)) return; const { lot, i } = c; if (lot === this.moving) { lot.remove(i); return; } if (!this.lots.includes(lot)) { loose(c); return; } lot.remove(i); if (!lot.size) this.lots = this.lots.filter(l => l !== lot); this.age++; }
  /** Who owns how many. */
  get owners(): Record<string, number> { return Object.fromEntries(this.lots.map(l => [l.owner, l.size])); }
  /** Everything that stands still and is no roof, as plain copies: to look at, not to change. */
  get all(): Col[] { return this.lots.flatMap(l => [...l.each()].map(i => l.plain(i))); }
  get dyn(): Col[] { return this.moving.order!.map(i => this.moving.col(i)); }
  /** Which solids lie in which square, for the fingerprint (tools/world/golden.mjs). */
  private squares(roofs: boolean) { const M = new Map<number, Col[]>(); for (const L of this.lots) { const c = roofs ? L.roofs : L.walls; for (let j = c.j0; j < c.j0 + c.nj; j++) for (let i = c.i0; i < c.i0 + c.ni; i++) for (let l = c.first(i, j); l >= 0; l = c.next[l]) { const k = (i + 512) * 1024 + j + 512, a = M.get(k), q = L.col(c.item[l]); a ? a.push(q) : M.set(k, [q]); } } return M; }
  get grid() { return this.squares(false); } get tops() { return this.squares(true); }

  private here(x: number, z: number): Here {
    const i = Math.floor(x / G), j = Math.floor(z / G), q = this.kept[(i * 31 + j * 577) & (KEEP - 1)]; if (q.i === i && q.j === j && q.age === this.age) return q; q.i = i; q.j = j; q.age = this.age; q.cols = null; q.lot.length = q.at.length = q.roof.length = q.ra.length = 0;
    for (const L of this.lots) { for (let c = L.walls, l = c.first(i, j); l >= 0; l = c.next[l]) { q.lot.push(L); q.at.push(c.item[l]); } for (let c = L.roofs, l = c.first(i, j); l >= 0; l = c.next[l]) { q.roof.push(L); q.ra.push(c.item[l]); } } return q;
  }
  near(x: number, z: number): Col[] { const q = this.here(x, z), a = (q.cols ??= q.at.map((i, k) => q.lot[k].col(i))); return this.moving.size ? a.concat(this.dyn) : a; }
  local(c: Col, x: number, z: number): [number, number] { const dx = x - c.x, dz = z - c.z; return [dx * c.c - dz * c.s, dx * c.s + dz * c.c]; }
  private spot = new Lot('', true); /** where a solid that is not ours lies while it is asked about */ private of<T>(c: Col, f: (L: Lot, i: number) => T): T { if (c instanceof Live) return f(c.lot, c.i); const i = this.spot.add(c), r = f(this.spot, i); this.spot.remove(i); return r; }
  topAt(c: Col, x: number, z: number): number { return c instanceof Live ? top(c.lot, c.i, x, z) : this.of(c, (L, i) => top(L, i, x, z)); }
  inside(c: Col, x: number, z: number, pad: number, /** where up the stone, if its walls lean */ y?: number): boolean { return this.of(c, (L, i) => within(L, i, x, z, pad, y)); }
  /** Highest surface at or below `y + step`. Without `roofs` when something is set down from above: what belongs under a roof is not put on it. */
  ground(x: number, z: number, y: number, step = 0.55, roofs = true): { y: number; col: Col | null } {
    let best = this.indoor ? -999 : this.t.height(x, z), who: Lot | null = null, at = 0; const q = this.here(x, z), M = this.moving, still = q.at.length, all = still + M.size;
    for (let k = 0; k < all; k++) { const L = k < still ? q.lot[k] : M, i = k < still ? q.at[k] : M.order![k - still]; if (L.flag[i] & OFF || !within(L, i, x, z, 0.12)) continue; const t = top(L, i, x, z); if (t <= y + step && t > best) { best = t; who = L; at = i; } }
    if (roofs) for (let k = 0; k < q.ra.length; k++) { const L = q.roof[k], i = q.ra[k], n = L.n, o = i * W; if (L.flag[i] & OFF) continue; const dx = x - n[o], dz = z - n[o + 1], lx = dx * n[o + 7] - dz * n[o + 6], lz = dx * n[o + 6] + dz * n[o + 7]; if (Math.abs(lx) > n[o + 4] || Math.abs(lz) > n[o + 5]) continue; const t = n[o + 2] + L.over[i]!(lx, lz); if (t <= y + step && t > best) { best = t; who = L; at = i; } }
    return { y: best, col: who ? who.col(at) : null };
  }
  /** The lowest roof over a place whose eaves lie between two heights: a copy of it. */
  above(x: number, z: number, lo: number, hi: number): Col | null {
    let best: Lot | null = null, at = 0, low = 0; const q = this.here(x, z); for (let k = 0; k < q.ra.length; k++) { const L = q.roof[k], i = q.ra[k], n = L.n, o = i * W, y = n[o + 2]; if (L.flag[i] & OFF || y < lo || y > hi || (best && low < y)) continue; const dx = x - n[o], dz = z - n[o + 1]; if (Math.abs(dx * n[o + 7] - dz * n[o + 6]) < n[o + 4] && Math.abs(dx * n[o + 6] + dz * n[o + 7]) < n[o + 5]) { best = L; at = i; low = y; } } return best && best.plain(at);
  }
  /** Pushes a vertical capsule out of walls. Returns the strongest wall normal hit. Where the ground is not loaded there is a wall too: it goes away when the tile comes. `only` hewn stones, for whoever looks into those. */
  resolve(p: { x: number; y: number; z: number }, r: number, h: number, step = 0.55, only = 0): { nx: number; nz: number; col: Col; /** how far the wall leans back: the height of its normal */ up?: number } | null {
    let who: Lot | null = null, at = 0, nX = 0, nZ = 0, lean: number | undefined, held = false; const M = this.moving, T = this.t.tiles;
    if (T && !this.indoor && !T.ready(p.x, p.z)) { const q = T.nearest(p.x, p.z), x = q.x - p.x, z = q.z - p.z, l = Math.hypot(x, z) || 1; nX = x / l; nZ = z / l; p.x = q.x + Math.sign(x) * 1e-3; p.z = q.z + Math.sign(z) * 1e-3; /* a hair inside, so that he stands on ground that is there */ held = true; }
    /* a gate that pushes somebody against a wall: the wall has the last word, so he is asked once more to come out of what stands still */ let pushed = false; for (let it = 0; it < (pushed ? 3 : 2); it++) { const q = this.here(p.x, p.z), still = q.at.length, all = it > 1 ? still : still + M.size; for (let k = 0; k < all; k++) {
      const L = k < still ? q.lot[k] : M, i = k < still ? q.at[k] : M.order![k - still], n = L.n, o = i * W, f = L.flag[i]; if (only && !(f & only)) continue;
      if (f & HULL) { if (f & OFF || p.y + h < n[o + 2] || p.y + step > n[o + 3]) continue; const dx = p.x - n[o], dz = p.z - n[o + 1]; if (Math.abs(dx * n[o + 7] - dz * n[o + 6]) > n[o + 4] + r || Math.abs(dx * n[o + 6] + dz * n[o + 7]) > n[o + 5] + r) continue; const lo = p.y + step; let hi = Math.min(p.y + Math.min(h, 1.5) /* the same for who walks and who climbs, or he is let in under an overhang as he changes over */, n[o + 3]), u = 0, t = 0;
        for (let k = 0; k < 2; k++) { off(L, i, p.x, p.z, lo, hi); u = r - B.d; if (u <= 0) break; const e = Math.max(B.d, 0) + 0.02; t = top(L, i, p.x - B.x * e, p.z - B.z * e); if (t <= lo || t >= hi) break; hi = t; } // what hangs over does so no higher than the stone goes just there
        if (u <= 0 || t <= lo) continue; p.x += B.x * u; p.z += B.z * u; who = L; at = i; nX = B.x; nZ = B.z; lean = B.up; continue; }
      if (f & (OFF | SOFT) || p.y + h < n[o + 2] || top(L, i, p.x, p.z) <= p.y + step) continue; const dx = p.x - n[o], dz = p.z - n[o + 1], R = n[o + 8];
      if (R === R) { const d = Math.hypot(dx, dz) || 1e-4, u = R + r - d; if (u > 0) { p.x += (dx / d) * u; p.z += (dz / d) * u; who = L; at = i; nX = dx / d; nZ = dz / d; lean = undefined; } continue; }
      const s = n[o + 6], c = n[o + 7], lx = dx * c - dz * s, lz = dx * s + dz * c, ox = n[o + 4] + r - Math.abs(lx), oz = n[o + 5] + r - Math.abs(lz); if (ox <= 0 || oz <= 0) continue;
      let nx = 0, nz = 0; if (ox < oz) nx = Math.sign(lx) || 1; else nz = Math.sign(lz) || 1; let u = Math.min(ox, oz); /* a boat that has come down on somebody eases him out from under it: nobody runs that deep into anything by himself */ if (L.who[i] !== undefined) { pushed = true; if (u > 0.12) u = 0.02; } const wx = nx * c + nz * s, wz = -nx * s + nz * c; p.x += wx * u; p.z += wz * u; who = L; at = i; nX = wx; nZ = wz; lean = undefined;
    } }
    if (!who) return held ? { nx: nX, nz: nZ, col: EDGE } : null; return (lean === undefined ? { nx: nX, nz: nZ, col: who.col(at) } : { nx: nX, nz: nZ, col: who.col(at), up: lean });
  }
  /** The first solid a point lies in. */
  private hit(x: number, y: number, z: number, pad: number, through: string): { L: Lot; i: number } | null {
    const q = this.here(x, z), M = this.moving, still = q.at.length, all = still + M.size; for (let k = 0; k < all; k++) { const L = k < still ? q.lot[k] : M, i = k < still ? q.at[k] : M.order![k - still]; if (!(L.flag[i] & (OFF | SOFT)) && y > L.n[i * W + 2] && y < top(L, i, x, z) && within(L, i, x, z, pad, y) && !(through && L.kind[L.n[i * W + 10]].group === through)) return { L, i }; } return null;
  }
  /** Marching ray against terrain and solids. Returns distance or max. */
  ray(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number, step = 0.4, pad = 0): number {
    for (let d = step; d < max; d += step) { const x = ox + dx * d, y = oy + dy * d, z = oz + dz * d; if (!this.indoor && y < this.t.height(x, z)) return d; if (this.hit(x, y, z, pad, this.through)) return d; if (d > 30) step = 1; }
    return max;
  }
  /** Where a straight line first meets ground or something solid: the point on its surface, and which way that surface faces there. */
  strike(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number): { x: number; y: number; z: number; n: [number, number, number]; col: Col | null } | null {
    const at = (d: number): Col | true | null => { const x = ox + dx * d, y = oy + dy * d, z = oz + dz * d; if (!this.indoor && y < this.t.height(x, z)) return true; const h = this.hit(x, y, z, 0, ''); return h && h.L.col(h.i); };
    let a = 0, b = 0, hit = at(0); while (!hit) { if (b >= max) return null; a = b; b = Math.min(max, b + 0.08); hit = at(b); }
    for (let i = 0; i < 10 && b > a; i++) { const m = (a + b) / 2, h = at(m); if (h) { b = m; hit = h; } else a = m; }
    const x = ox + dx * b, y = oy + dy * b, z = oz + dz * b; if (hit === true) return { x, y, z, n: this.t.normal(x, z, 0.7), col: null };
    if (hit.cut) { const q = hit.cut; let n: [number, number, number] = [-dx, -dy, -dz], best = -1e9; for (let i = 0; i < q.length; i += 4) { const e = q[i] * x + q[i + 1] * y + q[i + 2] * z - q[i + 3]; if (e > best && q[i] * dx + q[i + 1] * dy + q[i + 2] * dz < 0) { best = e; n = [q[i], q[i + 1], q[i + 2]]; } } return { x, y, z, n, col: hit }; }
    const c = hit, up = c.ramp === undefined ? 0 : (c.y1 - c.ramp) / (2 * c.hd), top = Math.hypot(1, up), sides: [number, [number, number, number]][] = [[(y - this.topAt(c, x, z)) / top, [up * c.s / top, 1 / top, up * c.c / top]], [c.y0 - y, [0, -1, 0]]];
    if (c.r !== undefined) { const l = Math.hypot(x - c.x, z - c.z) || 1; sides.push([l - c.r, [(x - c.x) / l, 0, (z - c.z) / l]]); } else { const [lx, lz] = this.local(c, x, z), sx = Math.sign(lx) || 1, sz = Math.sign(lz) || 1; sides.push([Math.abs(lx) - c.hw, [sx * c.c, 0, -sx * c.s]], [Math.abs(lz) - c.hd, [sz * c.s, 0, sz * c.c]]); }
    let n: [number, number, number] = [-dx, -dy, -dz], best = -1e9; for (const [q, m] of sides) if (q > best && m[0] * dx + m[1] * dy + m[2] * dz < 0) { best = q; n = m; } /* the side it lies nearest to, of those that face the throw */ return { x, y, z, n, col: c };
  }
}
