/** Twelve tubs up a flight of steps, a board between each and the next, and fish that swim against whatever runs down. Only the rule is here, no picture and no sound; `events` says what is to be seen and heard.
 *
 *  A board is up as long as somebody holds it. Then water runs from the tub above into the one below, and the fish in the lower one go up against it, all in about four seconds, and Pim a second and a half after the others. Shut it behind them, or the tub they are in runs dry at its edge.
 *  The fish want a stream, not a flood: into a tub that is full to the brim water comes from every side, and they turn round in it. The sixth and the ninth are big and fall deep, so first one makes room below them. Nobody says so the second time.
 *  Nothing can be lost. No tub runs out further than the lower edge of its slot, no fish ever goes down, and the pipe brings back to the eleventh what has run out at the bottom. */
export const TUBS = 12, /** the last one that has water */ TOP = 10;
/** How much each holds. They grow from one to the next, and two of them more than that. */
export const HOLDS: readonly number[] = [0.10, 0.12, 0.137, 0.155, 0.16, 0.335, 0.27, 0.27, 0.55, 0.42, 0.42, 0];
/** Tubs that are much larger than the one below. */ export const BIG: readonly number[] = [5, 8];
/** How full they are when somebody has just filled them for the evening. The fifth and the eighth are filled to the brim. */
export const START: readonly number[] = [0.42, 0.74, 0.76, 0.78, 0.98, 0.84, 0.80, 0.98, 0.84, 0.78, 0.76, 0];
/** Below this nothing runs any more; below this forty children breathe in; from here on it runs over; a flooded tub is a tub again. */
export const SILL = 0.17, LOW = 0.25, BRIM = 1, ROOM = 0.93;
/** How much of itself a full tub gives away in a second. */ const RUNS = [0, 0.092, 0.092, 0.092, 0.1, 0.082, 0.092, 0.1, 0.082, 0.092, 0.092];
/** What the pipe brings, in shares of the eleventh. */ const PIPE = 0.045, FILLED = 0.8; /** The first has a hole in its rim, over the gutter: there it runs out by itself, or whoever lifted too often would never get them out of it. */ const HOLE = 0.7, LEAKS = 0.05;
/** Seconds: until the first one has found the gap, for all the others to be through, and what Pim needs after that. */
export const FIRST = 0.35, SWARM = 3.6, PIM = { waits: 0.6, swims: 0.9 } as const;
export type What = /** a board: goes up, falls */ 'up' | 'down' | /** the first of them goes through */ 'go' | /** all of them are in this one */ 'all' | /** shut too early: he alone is still in that one */ 'pim' | /** some of them stayed below */ 'left' | /** the one they are in is dry at its edge */ 'low' | /** runs over */ 'over' | /** they are in it, and it runs over: they turn round */ 'flood' | 'end';
export class Tubs {
  t = 0; level = Float64Array.from(START); /** how far each board is up; board k lies between k and k - 1 */ board = new Float64Array(TUBS); /** how fast it runs there, 0 to 1 */ run = new Float64Array(TUBS);
  /** which part of the others is in each tub, and in which one Pim is; how far he is through the gap */ fish = new Float64Array(TUBS); pim = 0; through = 0;
  events: { what: What; i: number }[] = []; /** since when each board has had a stream worth swimming against */ private open = new Float64Array(TUBS); private waits = 0; private dry = false; private flows = new Uint8Array(TUBS); private wet = new Uint8Array(TUBS); private was = 0; done = false;
  /** `at`: in which tub they were left. */
  constructor(at = 0) { at = Math.max(0, Math.min(TOP, Math.floor(at) || 0)); this.pim = this.was = at; this.fish[at] = 1; /* whoever comes back later finds what he made behind him, and all in order above */ for (let i = 0; i < at; i++) this.level[i] = 0.72; if (at) this.level[at] = Math.max(0.42, START[at] - 0.36); this.done = at === TOP; }
  private say(what: What, i: number) { this.events.push({ what, i }); }
  /** The lowest tub in which there are any, and the highest. */
  get low() { let i = 0; while (i < this.pim && this.fish[i] < 0.004) i++; return i; }
  get high() { let i = TOP; while (i > this.pim && this.fish[i] < 0.004) i--; return i; }
  /** All of them are in one. */ get whole() { return this.low === this.high && this.through === 0; }
  /** `holds(k)`: somebody holds up the board of tub k, 1 to 10. */
  step(dt: number, holds: (k: number) => boolean) {
    this.t += dt; const L = this.level, B = this.board;
    for (let k = 1; k <= TOP; k++) { const h = holds(k), was = B[k]; B[k] = h ? Math.min(1, was + dt / 0.35) : Math.max(0, was - dt / 0.12); if (h && was === 0) this.say('up', k); if (!h && was > 0 && B[k] === 0) { this.say('down', k); this.left(k); } }
    /* the water */ for (let k = 1; k <= TOP; k++) { const f = B[k] * Math.sqrt(Math.max(0, (L[k] - SILL) / (1 - SILL))), out = Math.min(L[k] - SILL, RUNS[k] * f * dt); this.run[k] = f; if (out > 0) { L[k] -= out; L[k - 1] += (out * HOLDS[k]) / HOLDS[k - 1]; } this.open[k] = f > 0.12 ? this.open[k] + dt : 0; }
    if (L[TOP] < FILLED) L[TOP] = Math.min(FILLED, L[TOP] + PIPE * dt); if (L[0] > HOLE) L[0] = Math.max(HOLE, L[0] - LEAKS * dt); for (let i = 0; i <= TOP; i++) { if (L[i] > BRIM) { if (!this.flows[i]) { this.flows[i] = 1; this.say('over', i); if (this.in(i)) this.say('flood', i); } L[i] = Math.max(BRIM, L[i] - 0.6 * dt); this.wet[i] = 1; } else if (L[i] < BRIM - 0.004) this.flows[i] = 0; if (L[i] < ROOM) this.wet[i] = 0; }
    /* the others, from the top down, so that nobody is taken along two boards at once */ for (let k = TOP; k >= 1; k--) if (this.open[k] > FIRST && this.fish[k - 1] > 0 && !this.wet[k - 1]) { if (this.fish[k - 1] > 0.999) this.say('go', k); const n = Math.min(this.fish[k - 1], dt / SWARM); this.fish[k - 1] -= n; this.fish[k] += n; if (this.fish[k - 1] < 1e-6) { this.fish[k] += this.fish[k - 1]; this.fish[k - 1] = 0; } }
    /* and he */ { const k = this.pim + 1; if (k <= TOP && this.open[k] > FIRST && !this.wet[this.pim] && this.fish[this.pim] === 0) { this.waits += dt; if (this.waits > PIM.waits) { this.through += dt / PIM.swims; if (this.through >= 1) { this.pim = k; this.through = this.waits = 0; } } } else { /* the board falls: in front of his nose or behind him */ if (this.through > 0.5) this.pim = k; this.through = this.waits = 0; } }
    if (this.whole && this.low !== this.was) { this.was = this.low; this.say('all', this.was); if (this.was === TOP && !this.done) { this.done = true; this.say('end', TOP); } }
    { const d = L[this.low] < LOW || (!this.whole && L[this.high] < LOW); if (d && !this.dry) this.say('low', L[this.low] < LOW ? this.low : this.high); this.dry = d ? true : this.dry && L[this.low] < LOW + 0.05; }
  }
  private in(i: number) { return this.fish[i] > 0.004 || this.pim === i; }
  /** Whom it has shut out. */ private left(k: number) { if (this.fish[k] < 0.004) return; if (this.fish[k - 1] > 0) this.say('left', k - 1); else if (this.pim === k - 1) this.say('pim', k - 1); }
  /** Which boards are worth lifting next: where the next step of the fish is, and whether one has to make room first. For whoever plays it without looking, in the tests and in the tools. */
  get next(): { k: number; why: 'fish' | 'room' | 'fill' | 'none' } {
    const i = this.low; if (i >= TOP) return { k: 0, why: 'none' }; const k = i + 1, L = this.level; /* what will come from above has to fit */ const want = Math.min(L[k] - LOW, 0.45) * (HOLDS[k] / HOLDS[i]); if (i && (this.wet[i] || (BIG.includes(k) && L[i] + want > 1.12)) && L[i] > LOW + 0.03) return { k: i, why: 'room' };
    /* and from further up what is missing there */ if (L[k] < 0.5 && k < TOP) { for (let j = k; j < TOP; j++) if (L[j] < 0.5 && L[j + 1] > 0.45 && (j + 1 === TOP || L[j + 1] >= 0.5)) return { k: j + 1, why: 'fill' }; } if (L[k] < 0.3) return { k: 0, why: 'none' }; return { k, why: 'fish' };
  }
}
