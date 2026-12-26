/** "Colour tells where it has been." Five mouths, five pipes under the floor, four tubs at the other end; one of the tubs is fed twice, and as long as it is full it holds a hatch shut. Two pots of dye with two ladles in each, and two lumps of clay: what they have shut stays shut, for clay that the water has had is mud. So one looks first, and then shuts. When the water has been here once, everything is as it was. The rule alone, without a picture: who stands where is the page's business. */
export type Dye = 'blue' | 'yellow'; export const DYE: readonly Dye[] = ['blue', 'yellow'];
export interface Pipe { /** the tub it runs into */ to: number; /** seconds that the water is under way in it */ long: number; /** what ran in it a hundred years ago: it stands on its lip, and as a ring in its tub */ old?: Dye | 'red' }
/** From the left. Two were blue once, and only one of them feeds the hatch: the old colours alone do not tell it, but half of it. */ export const PIPES: readonly Pipe[] = [{ to: 1, long: 7, old: 'blue' }, { to: 2, long: 9.5, old: 'blue' }, { to: 0, long: 8 }, { to: 2, long: 6, old: 'yellow' }, { to: 3, long: 11, old: 'red' }];
export const TUBS = 4, HATCH = 2, LADLES = 2, CLAY = 2;
/** Seconds that a ladle takes to run in; until half of a colour is washed out of a tub; until a tub is empty. */ export const RUN = 2.2, /* long enough for the second colour to meet the first, though the pots stand far apart; short enough that the next try finds clear water */ HALF = 14, EMPTY = 6;
export type Tint = Record<Dye, number>; const none = (): Tint => ({ blue: 0, yellow: 0 });
export class Pipes {
  t = 0; days = 1; pots!: Tint; clay!: number; hand!: Dye | null; shut!: boolean[]; /** what has been poured over each lip */ lips!: Tint[];
  /** colour on its way: which pipe, which dye, how much, how long it has been in there */ way!: { pipe: number; dye: Dye; much: number; t: number; /** the first of a ladle */ first: boolean }[]; /** how much is in the water of each tub, and the ring it has left on the lime: nobody has to be there in time */ tubs!: Tint[]; rings!: Tint[]; /** how full each of them is */ full!: number[];
  open = false; events: { what: string; n: number }[] = []; private running!: { pipe: number; dye: Dye; left: number }[];
  constructor() { this.fresh(); }
  private fresh() { this.pots = { blue: LADLES, yellow: LADLES }; this.clay = CLAY; this.hand = null; this.shut = PIPES.map(() => false); this.lips = PIPES.map(none); this.way = []; this.running = []; this.tubs = Array.from({ length: TUBS }, none); this.rings = Array.from({ length: TUBS }, none); this.full = Array.from({ length: TUBS }, () => 1); }
  private say(what: string, n = 0) { this.events.push({ what, n }); }
  /** how many pipes run into a tub just now: one sees it, for it runs over the more */ feeds(tub: number) { return PIPES.reduce((n, p, i) => n + +(p.to === tub && !this.shut[i]), 0); }
  scoop(dye: Dye) { if (this.hand === dye) { this.hand = null; this.pots[dye]++; return true; } if (this.hand || this.pots[dye] < 1) return false; this.pots[dye]--; this.hand = dye; this.say('scoop'); return true; }
  /** Into a mouth that is shut nothing goes: he keeps it. */ pour(pipe: number) { if (!this.hand || this.shut[pipe]) return false; this.running.push({ pipe, dye: this.hand, left: 1 }); this.lips[pipe][this.hand] = 1; this.say('pour', pipe); this.hand = null; return true; }
  plug(pipe: number) { if (this.shut[pipe] || this.clay < 1) return false; this.clay--; this.shut[pipe] = true; this.say('plug', pipe); return true; }
  /** The water has been here, and has gone again: new clay, new dye, white tubs. What one knows one still knows. */ again() { if (this.open) return; this.days++; this.fresh(); this.say('again'); }
  step(dt: number) {
    this.t += dt; for (const r of this.running) { const q = Math.min(r.left, dt / RUN), first = r.left === 1; r.left -= q; if (!this.shut[r.pipe]) this.way.push({ pipe: r.pipe, dye: r.dye, much: q, t: 0, first }); } this.running = this.running.filter(r => r.left > 1e-6);
    for (const w of this.way) { /* behind the clay the water runs on until the pipe is empty */ w.t += dt; const p = PIPES[w.pipe]; if (w.t >= p.long) { const c = this.tubs[p.to]; if (w.first) this.say('comes', p.to); c[w.dye] = Math.min(1, c[w.dye] + w.much); w.much = 0; } } this.way = this.way.filter(w => w.much > 0);
    for (let i = 0; i < TUBS; i++) { const n = this.feeds(i), c = this.tubs[i], was = this.full[i]; this.full[i] = Math.max(0, Math.min(1, was + (n ? n * 0.25 : -1 / EMPTY) * dt)); for (const d of DYE) { this.rings[i][d] = Math.max(this.rings[i][d], Math.min(1, c[d] * 1.4)); c[d] *= Math.pow(0.5, dt / HALF); if (c[d] < 1e-4) c[d] = 0; /* far less than what one step brings, at any rate */ } if (was > 0 && !this.full[i]) this.say('dry', i); }
    if (!this.open && !this.full[HATCH]) { this.open = true; this.say('hatch'); }
  }
}
