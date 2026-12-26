// The water of Twelvelock: how high it stands in each basin and in each lock chamber, and who may change that. Pure numbers; `city` (index.ts) steps them and tells the engine every level.
import { BASINS, basin } from './plan';
/** What is painted on the gauge posts, for people who cannot read: fish, hand, bird. */
export type Mark = 0 | 1 | 2; export const MARK = [-4, 0, 1.6] as const, SPEED = 0.25, FILL = 0.5;
/** The basins whose water can be set, in the order a save has them. */
export const WORKS = BASINS.filter(b => b.works).map(b => b.n);
export type Way = 'basin' | 'low' | 'high' | 'on low' | 'on high';
/** The chamber of a lock: it stands in basin `n` and reaches down to the one below. `y` its water, `open` how far its two gates stand open, 0 to 1. */
export interface Chamber { n: number; y: number; want: 0 | 1; low: number; high: number; /** seconds it has stood up there with nobody in it */ idle: number; /** somebody stands at the pegs: so fast the water moves, metres a second, and not by itself (play/lock.ts) */ hand?: number }
/**
 * Only the mark is ever set and saved, never a level half way. `busy` says whether somebody is in the way (in a culvert, or in a gate that is closing, or `on low`, `on high`: walking over a gate that is about to open): the water waits for him.
 * What leaves a basin raises the next one below by one mark, if that one works and does not stand at bird; otherwise it runs into the Race.
 */
export class Locks {
  mark: Mark[] = [1, ...BASINS.map(() => 1 as Mark)]; y = [74, ...BASINS.map(b => b.level)]; chambers: Chamber[] = BASINS.map(b => ({ n: b.n, y: b.n > 1 ? basin(b.n - 1).level : 74, want: 0, low: 1, high: 0, idle: 0 })); /** how much water runs out of a basin or into it just now, -1 to 1 */ flow = BASINS.map(() => 0).concat(0);
  /** whoever knows a gate or a chamber says whether somebody is in the way there, and whether anybody is in it: each basin that stands puts its own here and takes it away again */ watch = new Set<{ busy(n: number, what: Way): boolean; inside(n: number): boolean }>();
  busy(n: number, what: Way) { for (const w of this.watch) if (w.busy(n, what)) return true; return false; }
  inside(n: number) { for (const w of this.watch) if (w.inside(n)) return true; return false; }
  /** What a save remembers: the marks of the six basins that work, never a level half way. */
  get kept() { return WORKS.map(n => this.mark[n]); }
  /** As it stood when it was saved: every level is where it wants to be, every chamber down. */
  put(marks: readonly number[] | undefined) { WORKS.forEach((n, i) => { const m = marks?.[i]; this.mark[n] = m === 0 || m === 2 ? m : 1; }); for (const b of BASINS) this.y[b.n] = this.target(b.n); for (const c of this.chambers) { c.want = 0; c.low = 1; c.high = c.idle = 0; c.y = this.y[c.n - 1]; } return this; }
  level(n: number) { return this.y[n]; } chamber(n: number) { return this.chambers.find(c => c.n === n)!; }
  target(n: number) { return basin(n).level + MARK[this.mark[n]]; }
  /** The windle on a peg: arrow up lets the Race in, arrow down lets water out below. One mark for each turn. False: it does not move any further, or this basin has none. */
  peg(n: number, up: boolean) { const b = basin(n), m = this.mark[n] + (up ? 1 : -1); if (!b?.works || m < 0 || m > 2) return false; this.mark[n] = m as Mark; const below = basin(n - 1); if (!up && below?.works && this.mark[n - 1] < 2) this.mark[n - 1]++; return true; }
  /** The bell on the gauge post: the keeper sets this basin to Standing. */
  bell(n: number) { this.mark[n] = 1; }
  sleep() { this.mark.fill(1); for (const c of this.chambers) c.want = 0; }
  /** The two pegs of a chamber: up, or down. */
  lift(n: number, up: boolean) { const c = this.chamber(n); if (c.want === (up ? 1 : 0)) return false; c.want = up ? 1 : 0; c.idle = 0; return true; }
  step(dt: number) {
    for (const b of BASINS) { const n = b.n, to = this.target(n), d = to - this.y[n]; this.flow[n] = 0; if (Math.abs(d) < 1e-6 || this.busy(n, 'basin')) continue; const k = Math.min(Math.abs(d), SPEED * dt) * Math.sign(d); this.y[n] += k; this.flow[n] = Math.sign(d) * Math.min(1, Math.abs(d) * 4 + 0.15); }
    for (const c of this.chambers) {
      const lo = this.y[c.n - 1], hi = this.y[c.n], to = c.want ? hi : lo, there = Math.abs(to - c.y) < 0.015, shut = (g: 'low' | 'high') => { if (c[g] > 0 && !this.busy(c.n, g)) c[g] = Math.max(0, c[g] - dt / 4); }, open = (g: 'low' | 'high') => { if (c[g] > 0 || !this.busy(c.n, `on ${g}`)) c[g] = Math.min(1, c[g] + dt / 4); };
      if (c.want) shut('low'); else shut('high'); if (c.want ? c.low > 0 : c.high > 0) { /* the gate on the side it leaves is still open: the water there comes along */ c.y = c.want ? lo : hi; continue; }
      if (there) { c.y = to; open(c.want ? 'high' : 'low'); } else if (c.hand !== undefined) c.y = c.want ? Math.min(to, c.y + Math.max(0, c.hand) * dt) : Math.max(to, c.y + Math.min(0, c.hand) * dt); else c.y += Math.min(Math.abs(to - c.y), FILL * dt) * Math.sign(to - c.y);
      if (c.want && c.high === 1 && c.hand === undefined) { c.idle = this.inside(c.n) ? 0 : c.idle + dt; if (c.idle > 45) c.want = 0; }
    }
  }
}
