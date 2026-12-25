import { gableOver, hipOver, type Over } from '../models/rooftop';
import type { Solid, Solids, Squares } from './contract';
import type { Col } from './physics';

/** The side of a square of the grid that solids are looked up by, and how many numbers a solid has: x, z, y0, y1, hw, hd, s, c, r, ramp, and which row of `kind` it is (contract.ts). */
export const G = 12, W = 11;
export type Kind = Solids['kind'][number];
/** What a solid is like, in one byte: put out of the way for now, stood on but no wall, a hewn stone, a roof. */
export const OFF = 1, SOFT = 2, HULL = 4, ROOF = 8;
const grow = <T extends Float64Array | Int32Array | Uint8Array>(a: T, n: number): T => { if (a.length >= n) return a; const b = new (a.constructor as new (n: number) => T)(Math.max(n, a.length * 2, 64)); b.set(a as never); return b; };

/** Who lies in which square, in the order in which they were put down: a chain for every square, all of them in three arrays. Squares are counted from 0, 0 of the world. */
class Chains implements Squares {
  head: Int32Array = new Int32Array(0); tail: Int32Array = new Int32Array(0); next: Int32Array = new Int32Array(0); item: Int32Array = new Int32Array(0); i0 = 0; j0 = 0; ni = 0; nj = 0; n = 0; /** links that were given back */ free = -1;
  /** Makes sure these squares are there. The world may grow by pieces, so it takes a few more than it is asked for. */
  room(i0: number, j0: number, i1: number, j1: number, more = 8) {
    if (i0 >= this.i0 && j0 >= this.j0 && i1 < this.i0 + this.ni && j1 < this.j0 + this.nj) return; const e = this.ni > 0; if (e) { i0 = Math.min(i0 - (i0 < this.i0 ? more : 0), this.i0); j0 = Math.min(j0 - (j0 < this.j0 ? more : 0), this.j0); i1 = Math.max(i1 + (i1 >= this.i0 + this.ni ? more : 0), this.i0 + this.ni - 1); j1 = Math.max(j1 + (j1 >= this.j0 + this.nj ? more : 0), this.j0 + this.nj - 1); }
    const ni = i1 - i0 + 1, nj = j1 - j0 + 1, h = new Int32Array(ni * nj).fill(-1), t = new Int32Array(ni * nj).fill(-1); for (let j = 0; j < this.nj; j++) { const to = (j + this.j0 - j0) * ni + this.i0 - i0; h.set(this.head.subarray(j * this.ni, (j + 1) * this.ni), to); t.set(this.tail.subarray(j * this.ni, (j + 1) * this.ni), to); } this.head = h; this.tail = t; this.i0 = i0; this.j0 = j0; this.ni = ni; this.nj = nj;
  }
  put(i: number, j: number, who: number) { let l = this.free; if (l >= 0) this.free = this.next[l]; else { l = this.n++; if (l >= this.next.length) { this.next = grow(this.next, l + 1); this.item = grow(this.item, l + 1); } } this.item[l] = who; this.next[l] = -1; const k = (j - this.j0) * this.ni + i - this.i0; if (this.head[k] < 0) this.head[k] = l; else this.next[this.tail[k]] = l; this.tail[k] = l; }
  take(i: number, j: number, who: number) { const k = (j - this.j0) * this.ni + i - this.i0; for (let l = this.head[k], p = -1; l >= 0; p = l, l = this.next[l]) if (this.item[l] === who) { if (p < 0) this.head[k] = this.next[l]; else this.next[p] = this.next[l]; if (this.tail[k] === l) this.tail[k] = p; this.next[l] = this.free; this.free = l; return; } }
  first(i: number, j: number) { i -= this.i0; j -= this.j0; return i < 0 || j < 0 || i >= this.ni || j >= this.nj ? -1 : this.head[j * this.ni + i]; }
}

/** All solids of one owner: a sheet, one of its tiles, a place that comes and goes, or what moves about for a moment. Their numbers lie in one array, and that is all `Physics` reads. They go as they came: all at once, without anybody having to look for them. */
export class Lot {
  n: Float64Array = new Float64Array(0); cuts: Float64Array = new Float64Array(0); kind: Kind[] = []; flag: Uint8Array = new Uint8Array(0); /** where a stone's cuts begin */ at: Int32Array = new Int32Array(0); over: (Over | undefined)[] = []; private live: (Live | undefined)[] = []; private own: (Live | undefined)[] = []; /** what each belongs to, if anybody said so: a gate, a boat (movers.ts) */ who: unknown[] = []; private rows = new Map<string, number>(); /** how many numbers of `cuts` are taken */ used = 0;
  /** places in `n` that have been used, and how many solids there are */ top = 0; size = 0; private free: number[] = []; walls = new Chains(); roofs = new Chains(); /** solids that move are in no square: they are few, and whoever asks looks at each */ order: number[] | null = null; /** called when one of them has changed its squares */ moved: (() => void) | null = null;
  constructor(public owner: string, moving = false) { if (moving) this.order = []; }

  private row(k: Kind) { const s = JSON.stringify([k.climb ?? 0, k.solid ?? 0, k.tag, k.surf, k.group, k.heads, k.planes, k.roof, k.lean]); let i = this.rows.get(s); if (i === undefined) { this.rows.set(s, (i = this.kind.length)); this.kind.push(k); } return i; }
  private squares(i: number, f: (c: Chains, i: number, j: number) => void) { const o = i * W, n = this.n, x = n[o], z = n[o + 1], r = n[o + 8], R = r === r ? r : Math.hypot(n[o + 4], n[o + 5]), c = this.flag[i] & ROOF ? this.roofs : this.walls, i0 = Math.floor((x - R) / G), i1 = Math.floor((x + R) / G), j0 = Math.floor((z - R) / G), j1 = Math.floor((z + R) / G); c.room(i0, j0, i1, j1); for (let u = i0; u <= i1; u++) for (let v = j0; v <= j1; v++) f(c, u, v); }
  link(i: number) { if (!this.order) this.squares(i, (c, u, v) => c.put(u, v, i)); }
  unlink(i: number) { if (!this.order) this.squares(i, (c, u, v) => c.take(u, v, i)); }
  /** Takes one more and gives its number. */
  add(c: Col & Solid): number {
    const i = this.free.pop() ?? this.top++; this.size++; this.n = grow(this.n, (i + 1) * W); this.flag = grow(this.flag, i + 1); this.at = grow(this.at, i + 1); this.write(i, c); if (this.order) this.order.push(i); else this.link(i); return i;
  }
  private write(i: number, c: Col & Solid) {
    const o = i * W, n = this.n; n[o] = c.x; n[o + 1] = c.z; n[o + 2] = c.y0; n[o + 3] = c.y1; n[o + 4] = c.hw; n[o + 5] = c.hd; n[o + 6] = c.s; n[o + 7] = c.c; n[o + 8] = c.r ?? NaN; n[o + 9] = c.ramp ?? NaN; this.over[i] = c.over; this.at[i] = 0; if (c.of !== undefined || this.who.length) this.who[i] = c.of;
    if (c.cut) { this.at[i] = this.used; this.cuts = grow(this.cuts, this.used + c.cut.length); this.cuts.set(c.cut, this.used); this.used += c.cut.length; }
    n[o + 10] = this.row({ climb: c.climb, solid: c.solid, tag: c.tag, surf: c.surf, group: c.group, heads: c.heads, planes: c.cut ? c.cut.length / 4 : undefined, roof: c.roof, lean: c.lean }); this.flag[i] = (c.off ? OFF : 0) | (c.solid === false ? SOFT : 0) | (c.cut ? HULL : 0) | (c.over || c.roof ? ROOF : 0);
  }
  /** Another kind for one of them: only `solid` ever changes. */
  soft(i: number, solid: boolean | undefined) { this.n[i * W + 10] = this.row({ ...this.kind[this.n[i * W + 10]], solid }); this.flag[i] = (this.flag[i] & ~SOFT) | (solid === false ? SOFT : 0); }
  /** Takes one away. Whoever still holds it keeps an ordinary object with what it was last: its number will soon be somebody else's. */
  remove(i: number) { for (const c of [this.live[i], this.own[i]]) if (c) loose(c); this.own[i] = undefined; if (this.order) this.order.splice(this.order.indexOf(i), 1); else this.unlink(i); this.over[i] = undefined; if (this.who.length) this.who[i] = undefined; this.live[i] = undefined; this.flag[i] = OFF; this.n[i * W] = NaN; this.free.push(i); if (--this.size === 0) { this.free.length = this.top = this.used = 0; } }
  /** Solids that came as numbers. Nothing is copied. */
  static from(owner: string, s: Solids) {
    const L = new Lot(owner), m = s.n.length / W, g = s.grid, roofs = s.kind.map(shape), roofed = roofs.some(r => r); L.n = s.n; L.cuts = s.cuts; L.used = s.cuts.length; L.top = L.size = m; L.kind = s.kind.slice();
    if (g) { L.flag = g.flag; L.at = g.at; Object.assign(L.walls, g.walls); Object.assign(L.roofs, g.roofs); } else { L.flag = new Uint8Array(m); L.at = new Int32Array(m); }
    if (!g) { const base = s.kind.map(k => (k.solid === false ? SOFT : 0) | (k.planes ? HULL : 0) | (k.roof ? ROOF : 0)); let c = 0; for (let i = 0; i < m; i++) { const k = s.n[i * W + 10]; L.flag[i] = base[k]; if (base[k] & HULL) { L.at[i] = c; c += s.kind[k].planes! * 4; } L.link(i); } }
    if (roofed) for (let i = 0; i < m; i++) if (L.flag[i] & ROOF) L.over[i] = roofs[s.n[i * W + 10]]; return L;
  }
  /** The solid as something with names, for whoever is handed one. What is written to it holds. */
  col(i: number): Col { return (this.live[i] ??= new Live(this, i)); }
  /** Makes an object that somebody keeps into a second one with the names. It is slow to read ever after (it has been emptied), so `col` never hands it out. */
  adopt(c: Col, i: number) { const k = Object.keys(c) as (keyof Col)[]; for (let q = k.length; q--; ) delete c[k[q]]; Object.setPrototypeOf(c, Live.prototype); (c as Live).lot = this; (c as Live).i = i; this.own[i] = c as Live; }
  /** A plain copy, with only what is there. */
  plain(i: number): Col {
    const o = i * W, n = this.n, k = this.kind[n[o + 10]], f = this.flag[i], c: Col = { x: n[o], z: n[o + 1], y0: n[o + 2], y1: n[o + 3], hw: n[o + 4], hd: n[o + 5], s: n[o + 6], c: n[o + 7] }; if (n[o + 8] === n[o + 8]) c.r = n[o + 8]; if (n[o + 9] === n[o + 9]) c.ramp = n[o + 9]; if (k.climb !== undefined) c.climb = k.climb; if (k.solid !== undefined) c.solid = k.solid; if (k.tag !== undefined) c.tag = k.tag; if (k.surf !== undefined) c.surf = k.surf; if (k.group !== undefined) c.group = k.group;
    if (f & OFF) c.off = true; if (f & HULL) { c.cut = this.cuts.slice(this.at[i], this.at[i] + k.planes! * 4); c.heads = k.heads; } if (f & ROOF) { c.over = this.over[i]; if (k.roof) Object.assign(c, { roof: k.roof, lean: k.lean }); } if (this.order) c.dyn = true; if (this.who[i] !== undefined) c.of = this.who[i]; return c;
  }
  *each(roofs = false): Generator<number> { if (this.order) yield* this.order; else for (let i = 0; i < this.top; i++) if (this.n[i * W] === this.n[i * W] && !!(this.flag[i] & ROOF) === roofs) yield i; }
}
/** Roofs by their name: the two every house of the delta has, and those a region brings along (`Region.roofs`). A roof crosses as a name and numbers. */
export const ROOFS: Record<string, (...n: number[]) => Over> = { hip: hipOver, gable: gableOver };
const shape = (k: Kind): Over | undefined => { if (!k.roof) return undefined; const [name, ...n] = k.roof, make = ROOFS[name]; if (!make) throw new Error('no roof called ' + name); const f = make(...(n as number[])), l = k.lean; return l ? (x, z) => f(x, z) * l[1] + x * l[0] + z * l[2] : f; };

/** One solid of a lot by its names. It holds no numbers itself. */
export class Live implements Col {
  constructor(public lot: Lot, public i: number) {}
  private get k() { return this.lot.kind[this.lot.n[this.i * W + 10]]; } private get(o: number) { return this.lot.n[this.i * W + o]; } private maybe(o: number) { const v = this.lot.n[this.i * W + o]; return v === v ? v : undefined; } private move(o: number, v: number) { const { lot, i } = this; if (lot.order) { lot.n[i * W + o] = v; return; } lot.unlink(i); lot.n[i * W + o] = v; lot.link(i); lot.moved?.(); }
  get x() { return this.get(0); } set x(v) { this.move(0, v); } get z() { return this.get(1); } set z(v) { this.move(1, v); } get y0() { return this.get(2); } set y0(v) { this.lot.n[this.i * W + 2] = v; } get y1() { return this.get(3); } set y1(v) { this.lot.n[this.i * W + 3] = v; } get hw() { return this.get(4); } set hw(v) { this.move(4, v); } get hd() { return this.get(5); } set hd(v) { this.move(5, v); } /** Its squares are chosen for the circle round it, so turning it changes none of them. */ get s() { return this.get(6); } set s(v) { this.lot.n[this.i * W + 6] = v; } get c() { return this.get(7); } set c(v) { this.lot.n[this.i * W + 7] = v; } get of() { return this.lot.who[this.i]; } set of(v) { this.lot.who[this.i] = v; }
  get r() { return this.maybe(8); } get ramp() { return this.maybe(9); } get climb() { return this.k.climb; } get solid() { return this.k.solid; } set solid(v) { this.lot.soft(this.i, v); } get tag() { return this.k.tag; } get surf() { return this.k.surf; } get group() { return this.k.group; } get dyn() { return !!this.lot.order; } get off() { return !!(this.lot.flag[this.i] & OFF); } set off(v) { if (v) this.lot.flag[this.i] |= OFF; else this.lot.flag[this.i] &= ~OFF; }
  get over() { return this.lot.over[this.i]; } get heads() { return this.k.heads; } get cut() { const a = this.lot.at[this.i]; return this.lot.flag[this.i] & HULL ? this.lot.cuts.subarray(a, a + this.k.planes! * 4) : undefined; }
}
/** Makes an ordinary object again of one with the names, so that whoever keeps it can put it down once more. */
export function loose(c: Live): Col { const p = c.lot.plain(c.i), o = c as unknown as Partial<Live>; Object.setPrototypeOf(c, Object.prototype); delete o.i; delete o.lot; return Object.assign(c, p) as Col; }
/** Many solids as numbers, to hand them over (`Physics.put` takes them in), with their squares. A roof is named by its shape, because a function does not cross. */
export function pack(list: Solid[]): Solids { const it = packing(list); let r; do r = it.next(); while (!r.done); return r.value; }
/** The same in steps, for a page without a worker: a tile full of trees takes several milliseconds. */
export function* packing(list: Solid[]): Generator<void, Solids> {
  const L = new Lot(''); for (let i = 0; i < list.length; i++) { L.add(list[i]); if (i % 128 === 127) yield; } const q = (c: Chains): Squares => ({ i0: c.i0, j0: c.j0, ni: c.ni, nj: c.nj, n: c.n, head: c.head, tail: c.tail, next: c.next.slice(0, c.n), item: c.item.slice(0, c.n) });
  return { n: L.n.slice(0, L.top * W), cuts: L.cuts.slice(0, L.used), kind: L.kind, grid: { flag: L.flag.slice(0, L.top), at: L.at.slice(0, L.top), walls: q(L.walls), roofs: q(L.roofs) } };
}
