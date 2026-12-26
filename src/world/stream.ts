import { shared } from '../models/parts';
import { Builder, type Built } from './builder';
import type { GroundData, Job, Region, River, Tile } from './contract';
import Inline from './ground.worker?worker&inline';
import { Clock } from './jobs';
import { MADE, ROUND } from './made'; import type { Reply } from './ground.worker';
import { type Raw } from './delta';
import { N } from './layout'; import type { Sketch } from './sketch';
import type { Terrain } from './terrain';
import { Maker } from './tile';
import { ACROSS, away, sheetOf, TILE, tileOf, Tiles, within } from './tiles';

/** How near a tile is asked for, how far away it is let go (a tile's length apart from the next one that wants its place in the window: `Tiles.make`), and how many are asked for at once. */
export const LOAD = 680, LEAVE = 760, MOST = 2, EARLY = 960;
/** How long a worker has to answer for the first time before the page does the work itself. */
const PATIENCE = 8000;
/** What there is beside the delta: a made-up land by its name (`made.ts`, for tests), or the ground of every sheet of every region (`RegionHead.sheets`). */
export type Beside = { land: 'north' | 'round' } | { sheets: Record<string, GroundData>; early?: Record<string, number> };
/** The test flags: `?land=north` lays a made-up sheet beside the delta, `?land=round` eight of them; `&noworker` makes everything in the page. */
export const flag = (): { land: 'north' | 'round' | null; worker: boolean } => { const q = typeof location === 'undefined' ? null : new URLSearchParams(location.search), l = q?.get('land'); return { land: l === 'north' || l === 'round' ? l : null, worker: !q?.has('noworker') }; };

/**
 * Brings ground in and lets it go, as somebody moves. Tiles are made in a worker and handed over; where none can be started, or where it stops answering, the page makes them itself, a millisecond at a time.
 * All that happens in the page goes through one clock (`clock`), and whoever has something to build for a tile (`Tiles.hear`) puts it there too. The places of a region are built in the same worker (`bring`, `build`, `leave`).
 */
export class Stream {
  clock = new Clock(); tiles: Tiles; private asked = new Map<string, { a: number; b: number; at: number }>(); private worker: Worker | null = null; private maker: Maker | null = null; private builder: Builder | null = null; private sheets: Set<string>; private open = false;
  /** 'worker' once it has answered, or why there is none */ state = 'starting'; private heard = 0; private hired = 0; /** for each tile that came: how long it took to make, and how long from asking to standing on it */ log: { tile: string; ms: number; wait: number }[] = []; /** a tile that could not be made is not asked for again */ failed = new Map<string, string>();
  /** Whether a sheet may be laid down yet: not before its region is there, and never if that is broken */ may: (sheet: string) => boolean = () => true; /** while this says so, nothing is let go */ hold: () => boolean = () => false; /** how many tiles are wanted here and have not come */ missing = 0;
  constructor(private t: Terrain, private beside: Beside = { land: 'north' }, worker = true) {
    this.sheets = new Set(Object.keys('sheets' in beside ? beside.sheets : beside.land === 'round' ? ROUND : MADE)); this.tiles = new Tiles(t, false); const me = this;
    this.clock.add('window', (function* (): Job { yield* me.tiles.opening(); t.open(me.tiles); me.open = true; })(), -1); if (worker) this.hire(); else this.alone('switched off');
  }
  /** All rivers beside the delta, each once, however many sheets name it. */
  get rivers(): River[] { return this.once(g => g.rivers); }
  /** And all round lakes. */
  get lakes(): GroundData['lakes'] { return this.once(g => g.lakes); }
  private once<T extends { id: string }>(of: (g: GroundData) => T[]): T[] { const B = this.beside, M = new Map<string, T>(); for (const g of 'sheets' in B ? Object.values(B.sheets) : Object.values(B.land === 'round' ? ROUND : MADE).map(k => k.ground)) for (const r of of(g)) if (!M.has(r.id)) M.set(r.id, r); return [...M.values()]; }
  private hire() {
    try { const w = (this.worker = new Inline()); this.hired = performance.now(); w.onmessage = (e: MessageEvent<Reply>) => { if (this.worker !== w) return; this.heard = performance.now(); this.state = 'worker'; const m = e.data; if ('tile' in m) this.come(m.tile); else if ('sketch' in m) this.drew(m.sketch); else if ('built' in m) this.settle(`${m.built.region}/${m.built.place}`, m.built); else if ('opened' in m) this.settle(m.opened, null); else if ('error' in m) { if (m.of === 'map') this.drew(null); else if (m.of && this.waits.has(m.of)) this.settle(m.of, null, m.error); else this.fail(m.error); } }; w.onerror = e => { e.preventDefault?.(); if (this.worker === w) this.alone('stopped: ' + (e.message || 'no reason given')); }; w.onmessageerror = () => { if (this.worker === w) this.alone('could not be read'); }; w.postMessage('sheets' in this.beside ? { tell: this.beside.sheets, parts: shared() } : { know: this.beside.land }); } catch (e) { this.alone(String(e)); }
  }
  /** The way back: from now on tiles are made here. Those that were asked for are asked for again. */
  private alone(why: string) {
    this.worker?.terminate(); this.worker = null; this.state = 'no worker: ' + why; this.asked.clear(); const t = this.t, whole: Raw = { i0: 0, j0: 0, ni: N, nj: N, h: t.h, sand: t.sand, field: t.field, path: t.path, wood: t.wood, fresh: t.riverLevel }, B = this.beside, M = (this.maker = new Maker()); this.builder = new Builder(M, false);
    this.clock.add('maker', (function* (): Job { yield* M.warm(whole); yield; if ('sheets' in B) for (const k in B.sheets) M.tell(k, B.sheets[k]); else { const L = B.land === 'round' ? ROUND : MADE; for (const k in L) { M.know(k, L[k]); yield; } } })(), 0); for (const w of [...this.waits.values()]) w.again();
  }

  // ── the map ──
  /** Whether there is, or can be, ground of this sheet. */ lies(sheet: string) { return this.sheets.has(sheet); } /** all of them */ get all(): Iterable<string> { return this.sheets; }
  private drew: (s: Sketch | null) => void = () => {};
  /** Has one tile drawn as the map shows it. One at a time: ground somebody walks towards must not wait for it. */
  sketch(sheet: string, i: number, j: number, then: (s: Sketch | null) => void) { this.drew = s => { this.drew = () => {}; then(s); }; if (this.worker) this.worker.postMessage({ sketch: [sheet, i, j] }); else { let r: Sketch | null = null; try { r = this.maker!.sketch(sheet, i, j); } catch { /* it stays a blank sheet */ } this.drew(r); } }

  // ── regions ──
  private waits = new Map<string, { done: (v: Built | null) => void; no: (why: Error) => void; again: () => void }>(); private settle(k: string, v: Built | null, why?: string) { const w = this.waits.get(k); this.waits.delete(k); if (why !== undefined) w?.no(new Error(why)); else w?.done(v); }
  private wait(k: string, again: () => void) { return new Promise<Built | null>((done, no) => { this.waits.set(k, { done, no, again }); again(); }); }
  private brought = new Map<string, { r: Region; text: string; sheets: string[] }>();
  /** Tells whoever makes the ground about a region that has come: as text, because functions cannot cross. */
  bring(r: Region, text: string, sheets: string[], url?: string) { this.brought.set(r.id, { r, text, sheets }); return this.wait(r.id, () => { if (this.worker) this.worker.postMessage({ open: r.id, text, sheets, url }); else { this.builder!.bring(r, sheets); this.settle(r.id, null); } }); }
  /** Has one of its places built. */
  build(region: string, place: string) { const k = `${region}/${place}`; return this.wait(k, () => { if (this.worker) { this.worker.postMessage({ build: [region, place] }); return; } const me = this, { r, sheets } = this.brought.get(region)!; this.builder!.bring(r, sheets); this.clock.add(k, (function* (): Job { let b: Built; try { b = yield* me.builder!.build(region, place); } catch (e) { me.settle(k, null, String(e)); return; } me.settle(k, b); })(), 1, 'build'); }) as Promise<Built>; }
  /** A region has gone. Its tiles go by themselves once they are far away, or now. */
  leave(id: string) { const q = this.brought.get(id); if (!q) return; this.brought.delete(id); for (const k of [...this.waits.keys()]) if (k === id || k.startsWith(id + '/')) this.settle(k, null, 'gone'); if (this.worker) this.worker.postMessage({ close: id, sheets: q.sheets }); else this.builder!.leave(id, q.sheets); for (const k of [...this.asked.keys()]) { const [a, b] = k.split(',').map(Number); if (q.sheets.includes(sheetOf(a, b))) this.halt(a, b); } for (const s of q.sheets) { for (const h of [...this.tiles.held]) if (h.t.sheet === s) this.halt(h.a, h.b); this.tiles.drop(s); } }
  /** Stops whatever is being done for a tile. One that was just being taken in counts as not asked for again, or it would be waited for for ever. */
  private halt(a: number, b: number) { const o = `${sheetOf(a, b)}/${within(a)},${within(b)}`; if (!this.clock.has(o)) return; this.clock.drop(o); this.asked.delete(a + ',' + b); }

  private fail(why: string) { const [k] = this.asked.keys(); if (k) { this.failed.set(k, why); this.asked.delete(k); } console.warn('ground: ' + why); } // they come in the order they were asked for
  private *near(x: number, z: number, r: number): Generator<[number, number]> { const g = (v: number) => Math.floor(v / TILE + ACROSS / 2); for (let b = g(z - r); b <= g(z + r); b++) for (let a = g(x - r); a <= g(x + r); a++) if (away(a, b, x, z) <= r) yield [a, b]; }
  /** How much further off than others this tile is asked for and let go (`RegionHead.early`). */
  private more(a: number, b: number) { const e = 'sheets' in this.beside ? this.beside.early?.[`${sheetOf(a, b)}/${within(a)},${within(b)}`] : undefined; return e ? Math.max(0, Math.min(e, EARLY) - LOAD) : 0; }
  private mine(a: number, b: number) { return a >= 0 && b >= 0 && a < ACROSS && b < ACROSS; }

  /** Once a frame, with the place of whoever is played. `ms` is what loading may take of this frame. */
  update(x: number, z: number, ms?: number) {
    const T = this.tiles; if (this.open) {
      for (const h of [...T.held]) if (away(h.a, h.b, x, z) > LEAVE + this.more(h.a, h.b) && !this.hold()) { this.halt(h.a, h.b); T.letGo(h.a, h.b); } for (const [a, b] of [...T.lent]) if (away(a, b, x, z) > LEAVE) T.back(a, b);
      if (this.worker && this.state === 'starting' && performance.now() - this.hired > PATIENCE) this.alone('no answer');
      const want: { a: number; b: number; d: number; k: string }[] = []; for (const [a, b] of this.near(x, z, 'sheets' in this.beside && this.beside.early ? EARLY : LOAD)) { if (away(a, b, x, z) > LOAD + this.more(a, b)) continue; const k = a + ',' + b; if (this.mine(a, b)) { if (!T.lent.some(q => q[0] === a && q[1] === b) && !this.clock.has('lend')) this.clock.add('lend', (function* (): Job { T.lend(a, b); })(), 0); } else if (this.sheets.has(sheetOf(a, b)) && this.may(sheetOf(a, b)) && !T.has(a, b) && !this.asked.has(k) && !this.failed.has(k)) want.push({ a, b, k, d: away(a, b, x, z) }); }
      this.missing = want.length + this.asked.size; want.sort((p, q) => p.d - q.d); for (const q of want) { if (this.asked.size >= MOST) break; this.ask(q.a, q.b, q.k, q.d); }
    }
    return this.clock.run(ms);
  }
  private ask(a: number, b: number, k: string, far: number) {
    this.asked.set(k, { a, b, at: performance.now() }); const sheet = sheetOf(a, b), i = within(a), j = within(b); if (this.worker) { this.worker.postMessage({ sheet, i, j }); return; }
    const M = this.maker!, me = this; this.clock.add(k, (function* (): Job { let r: Tile; try { r = yield* M.make(sheet, i, j); } catch (e) { me.fail(String(e)); return; } me.come(r); })(), 1 + far, 'make');
  }
  private come(t: Tile) { if (!this.may(t.sheet)) /* its region has gone while it was made */ { this.asked.delete(tileOf(t.sheet, t.i, t.j).join()); return; } const T = this.tiles, me = this; this.clock.add(`${t.sheet}/${t.i},${t.j}`, (function* (): Job { const h = yield* T.taking(t), q = me.asked.get(h.a + ',' + h.b); me.asked.delete(h.a + ',' + h.b); me.log.push({ tile: h.owner, ms: t.ms, wait: performance.now() - (q?.at ?? performance.now()) }); if (me.log.length > 200) me.log.shift(); })(), 0, 'take'); }
  stop() { this.worker?.terminate(); this.worker = null; for (const h of [...this.tiles.held]) this.tiles.letGo(h.a, h.b); }
}
