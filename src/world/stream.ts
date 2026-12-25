import type { Job, Tile } from './contract';
import Inline from './ground.worker?worker&inline';
import { Clock } from './jobs';
import { MADE, ROUND } from './made';
import { type Raw } from './delta';
import { N } from './layout';
import type { Terrain } from './terrain';
import { Maker } from './tile';
import { ACROSS, away, sheetOf, TILE, Tiles, within } from './tiles';

/** How near a tile is asked for, how far away it is let go (a tile's length apart from the next one that wants its place in the window: `Tiles.make`), and how many are asked for at once. */
export const LOAD = 680, LEAVE = 760, MOST = 2;
/** How long a worker has to answer for the first time before the page does the work itself. */
const PATIENCE = 8000;
/** The test flag: `?land=north` lays a made-up sheet beside the delta, `?land=round` eight of them; `&noworker` makes them in the page. Without it nothing of all this is started. */
export const flag = (): { land: 'north' | 'round'; worker: boolean } | null => { const q = typeof location === 'undefined' ? null : new URLSearchParams(location.search), l = q?.get('land'); return l === 'north' || l === 'round' ? { land: l, worker: !q!.has('noworker') } : null; };

/**
 * Brings ground in and lets it go, as somebody moves. Tiles are made in a worker and handed over; where none can be started, or where it stops answering, the page makes them itself, a millisecond at a time.
 * All that happens in the page goes through one clock (`clock`), and whoever has something to build for a tile (`Tiles.hear`) puts it there too.
 */
export class Stream {
  clock = new Clock(); tiles: Tiles; private asked = new Map<string, { a: number; b: number; at: number }>(); private worker: Worker | null = null; private maker: Maker | null = null; private sheets: Set<string>; private open = false;
  /** 'worker' once it has answered, or why there is none */ state = 'starting'; private heard = 0; private hired = 0; /** for each tile that came: how long it took to make, and how long from asking to standing on it */ log: { tile: string; ms: number; wait: number }[] = []; /** a tile that could not be made is not asked for again */ failed = new Map<string, string>();
  constructor(private t: Terrain, private land: 'north' | 'round' = 'north', worker = true) {
    this.sheets = new Set(Object.keys(land === 'round' ? ROUND : MADE)); this.tiles = new Tiles(t, false); const me = this;
    this.clock.add('window', (function* (): Job { yield* me.tiles.opening(); t.open(me.tiles); me.open = true; })(), -1); if (worker) this.hire(); else this.alone('switched off');
  }
  private hire() {
    try { const w = (this.worker = new Inline()); this.hired = performance.now(); w.onmessage = e => { if (this.worker !== w) return; this.heard = performance.now(); this.state = 'worker'; const m = e.data; if (m.tile) this.come(m.tile); else if (m.error) this.fail(m.error); }; w.onerror = e => { e.preventDefault?.(); if (this.worker === w) this.alone('stopped: ' + (e.message || 'no reason given')); }; w.onmessageerror = () => { if (this.worker === w) this.alone('could not be read'); }; w.postMessage({ know: this.land }); } catch (e) { this.alone(String(e)); }
  }
  /** The way back: from now on tiles are made here. Those that were asked for are asked for again. */
  private alone(why: string) { this.worker?.terminate(); this.worker = null; this.state = 'no worker: ' + why; this.asked.clear(); const t = this.t, whole: Raw = { i0: 0, j0: 0, ni: N, nj: N, h: t.h, sand: t.sand, field: t.field, path: t.path, wood: t.wood, fresh: t.riverLevel }, L = this.land === 'round' ? ROUND : MADE, M = (this.maker = new Maker()); this.clock.add('maker', (function* (): Job { yield* M.warm(whole); yield; for (const k in L) { M.know(k, L[k]); yield; } })(), 0); }
  private fail(why: string) { const [k] = this.asked.keys(); if (k) { this.failed.set(k, why); this.asked.delete(k); } console.warn('ground: ' + why); } // they come in the order they were asked for
  private *near(x: number, z: number, r: number): Generator<[number, number]> { const g = (v: number) => Math.floor(v / TILE + ACROSS / 2); for (let b = g(z - r); b <= g(z + r); b++) for (let a = g(x - r); a <= g(x + r); a++) if (away(a, b, x, z) <= r) yield [a, b]; }
  private mine(a: number, b: number) { return a >= 0 && b >= 0 && a < ACROSS && b < ACROSS; }

  /** Once a frame, with the place of whoever is played. `ms` is what loading may take of this frame. */
  update(x: number, z: number, ms?: number) {
    const T = this.tiles; if (this.open) {
      for (const h of [...T.held]) if (away(h.a, h.b, x, z) > LEAVE) { this.clock.drop(h.owner); T.letGo(h.a, h.b); } for (const [a, b] of [...T.lent]) if (away(a, b, x, z) > LEAVE) T.back(a, b);
      if (this.worker && this.state === 'starting' && performance.now() - this.hired > PATIENCE) this.alone('no answer');
      const want: { a: number; b: number; d: number; k: string }[] = []; for (const [a, b] of this.near(x, z, LOAD)) { const k = a + ',' + b; if (this.mine(a, b)) { if (!T.lent.some(q => q[0] === a && q[1] === b) && !this.clock.has('lend')) this.clock.add('lend', (function* (): Job { T.lend(a, b); })(), 0); } else if (this.sheets.has(sheetOf(a, b)) && !T.has(a, b) && !this.asked.has(k) && !this.failed.has(k)) want.push({ a, b, k, d: away(a, b, x, z) }); }
      want.sort((p, q) => p.d - q.d); for (const q of want) { if (this.asked.size >= MOST) break; this.ask(q.a, q.b, q.k, q.d); }
    }
    return this.clock.run(ms);
  }
  private ask(a: number, b: number, k: string, far: number) {
    this.asked.set(k, { a, b, at: performance.now() }); const sheet = sheetOf(a, b), i = within(a), j = within(b); if (this.worker) { this.worker.postMessage({ sheet, i, j }); return; }
    const M = this.maker!, me = this; this.clock.add(k, (function* (): Job { let r: Tile; try { r = yield* M.make(sheet, i, j); } catch (e) { me.fail(String(e)); return; } me.come(r); })(), 1 + far, 'make');
  }
  private come(t: Tile) { const T = this.tiles, me = this; this.clock.add(`${t.sheet}/${t.i},${t.j}`, (function* (): Job { const h = yield* T.taking(t), q = me.asked.get(h.a + ',' + h.b); me.asked.delete(h.a + ',' + h.b); me.log.push({ tile: h.owner, ms: t.ms, wait: performance.now() - (q?.at ?? performance.now()) }); if (me.log.length > 200) me.log.shift(); })(), 0, 'take'); }
  stop() { this.worker?.terminate(); this.worker = null; for (const h of [...this.tiles.held]) this.tiles.letGo(h.a, h.b); }
}
