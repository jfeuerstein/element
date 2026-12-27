import { type Buf, type Cut, Kit } from '../models/kit';
import { addPack, dropPack, type Pack, share } from '../models/parts';
import { CELL, HALF } from './layout';
import type { Place, Region, Solid, Solids } from './contract';
import { type Col, Physics } from './physics';
import { Live, packing, ROOFS } from './solids';
import type { Terrain } from './terrain';
import { type Maker, spot } from './tile';
import { TILE, within, sheetOf } from './tiles';

/** A place as it comes out of the worker (crosses): its kits as buffers, their solids packed, each under its kit's name, those of what moves (`loose`) one by one, and what `Place.build` returned. */
export interface Built { region: string; place: string; ms: number; cuts: Cut[]; solids: [kit: string, s: Solids][]; loose: Record<string, Solid[]>; data: unknown }

/** Looks up the ground for whoever builds in the worker: the same heights as in the page, out of the tiles that were made. */
class Under {
  /** `Terrain` is asked for its paint by handing it its own array: this stands for that of the paths, the only paint that is kept here */ path = new Float32Array(0);
  constructor(private m: Maker) {}
  private at(what: 'h' | 'path' | 'fresh', x: number, z: number) { const g = (v: number) => Math.floor((v + HALF) / TILE), a = g(x), b = g(z), r = this.m.ground(sheetOf(a, b), within(a), within(b)); if (what !== 'fresh') return spot(r)(r[what], x, z); const i = Math.round((x + HALF) / CELL) - r.i0, j = Math.round((z + HALF) / CELL) - r.j0; return r.fresh[Math.min(r.nj - 1, Math.max(0, j)) * r.ni + Math.min(r.ni - 1, Math.max(0, i))]; }
  height(x: number, z: number) { return this.at('h', x, z); }
  fresh(x: number, z: number) { return this.at('fresh', x, z); }
  sample(a: Float32Array, x: number, z: number) { if (a !== this.path) throw new Error('of what is painted on the ground only the paths are known here'); return this.at('path', x, z); }
  normal(x: number, z: number, e = 1.2): [number, number, number] { const dx = (this.height(x - e, z) - this.height(x + e, z)) / (2 * e), dz = (this.height(x, z - e) - this.height(x, z + e)) / (2 * e), l = 1 / Math.hypot(dx, 1, dz); return [dx * l, l, dz * l]; }
}
/** The middle of the sheet a place lies on: its buffers are built round that. */
export const middle = ([x, z]: readonly number[]) => ({ x: Math.round(x / (HALF * 2)) * HALF * 2, z: Math.round(z / (HALF * 2)) * HALF * 2 });

/** Builds the places of regions, in the worker or, where there is none, in the page, a house at a time. */
export class Builder {
  private here = new Map<string, Region>(); private t: Terrain;
  /** `own`: it has models and roofs to itself, as in the worker. In the page whoever opens the region puts them where everybody finds them */
  constructor(private m: Maker, private own = true) { this.t = new Under(m) as unknown as Terrain; }
  bring(r: Region, sheets: string[]) { if (this.own) { for (const [n, p] of Object.entries(r.packs ?? {})) addPack(n, p); Object.assign(ROOFS, r.roofs); } this.here.set(r.id, r); if (r.grow) for (const s of sheets) this.m.plant(s, r.grow); }
  leave(id: string, sheets: string[]) { const r = this.here.get(id); if (!r) return; this.here.delete(id); if (this.own) { for (const n in r.packs) dropPack(n); for (const n in r.roofs) delete ROOFS[n]; } for (const s of sheets) this.m.forget(s); }
  *build(region: string, place: string): Generator<void, Built> {
    const t0 = performance.now(), p: Place | undefined = this.here.get(region)?.places.find(q => q.id === place); if (!p) throw new Error(`${region} has no place called ${place}`); const round = +!!this.here.get(region)?.round; const kits = new Map<string, Kit>(), ph = new Physics(this.t), mid = middle(p.at), out: Built = { region, place, ms: 0, cuts: [], solids: [], loose: {}, data: null };
    if (p.build) { const r = p.build(name => { let k = kits.get(name); if (!k) { kits.set(name, (k = new Kit(this.t, ph, name))); k.mid = mid; for (const g of [k.g, k.lit, k.win, k.cloth]) g.round = round; } return k; }, { t: this.t, ph }); out.data = r && typeof (r as Generator).next === 'function' ? yield* r as Generator<void, unknown> : r ?? null; }
    for (const [name, k] of kits) { yield; const list = k.cols.map(plain); for (const c of list as Partial<Col & Solid>[]) if (c.over) { if (!c.roof) throw new Error(`a roof of ${region}/${name} has no name, so it cannot be handed over: see Region.roofs`); delete c.over; } if (k.loose) out.loose[name] = list; else if (list.length) out.solids.push([name, yield* packing(list)]); const cut = yield* k.cutting(); if (k.loose && cut.many.length) throw new Error(`${region}/${name} moves: many is for what stands still`); out.cuts.push(cut); }
    out.ms = performance.now() - t0; return out;
  }
}
/** A solid with nothing in it but what it is made of. */
const plain = (c: Col): Solid => { const o = c instanceof Live ? c.lot.plain(c.i) : { ...c }; if (o.off) throw new Error('a solid that is out of the way cannot be handed over'); return o as Solid; };
/** Everything in a place that is handed over instead of copied. */
export const parcels = (b: Built) => { const S = new Set<ArrayBufferLike>(), take = (a?: ArrayBufferView) => { if (a) S.add(a.buffer); }; for (const c of b.cuts) for (const q of c.bufs as Buf[]) { take(q.p); take(q.n); take(q.c); take(q.f); } for (const c of b.cuts) for (const q of c.many) { take(q.rows.at); take(q.rows.cells); } for (const [, s] of b.solids) { take(s.n); take(s.cuts); if (s.grid) { take(s.grid.flag); take(s.grid.at); for (const g of [s.grid.walls, s.grid.roofs]) for (const a of [g.head, g.tail, g.next, g.item]) take(a); } } /* and every array of numbers in what the place returned, however deep */ const seen = new Set<object>(), dig = (o: unknown) => { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o); if (ArrayBuffer.isView(o)) take(o); else for (const q of Array.isArray(o) ? o : Object.values(o)) dig(q); }; dig(b.data); return [...S] as ArrayBuffer[]; };
/** Runs a region's script as it is written by the build (`tools/pack.mjs`), and gives back what it hands over. In the page `engine` holds what the game has; in the worker only what can be used there. */
export function evaluate(text: string, engine: unknown, /** where the same script lies as a file, if it does */ url?: string): Region {
  let r: Region | null = null; const atlas = { region(_: string, make: (e: unknown) => Region) { r = make(engine); } };
  try { new Function('atlas', text)(atlas); } catch (x) { /* a page with strict rules (Content-Security-Policy) runs no text: then as a script with an address, its own or the file's */ const G = globalThis as unknown as { atlas?: unknown; importScripts?: (u: string) => void }; if (!(x instanceof EvalError) || !G.importScripts) throw x;
    const was = G.atlas, own = URL.createObjectURL(new Blob([text], { type: 'text/javascript' })); G.atlas = atlas; try { try { G.importScripts(own); } catch (y) { if (!url) throw y; G.importScripts(url); } } finally { URL.revokeObjectURL(own); G.atlas = was; } }
  if (!r) throw new Error('the script gave no region'); return r;
}
/** The builder as the worker holds it. */
export class Yard extends Builder { share(p: Pack) { share(p); } open(text: string, engine: unknown, sheets: string[], url?: string) { this.bring(evaluate(text, engine, url), sheets); } parcels(b: Built) { return parcels(b); } }
