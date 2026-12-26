/** Who is heard in the middle of work, and what the hands have to know. One line at a time stands under the picture: each of them once, never two within five seconds, and never over a key help that nobody has had the time to read. No drawing in here: tests/lock.test.mjs asks it alone. */
import type { Event } from '../story';
/** Shows a line and says how many seconds it wants; 0 when nobody has anything to say. `i`: which of several, when they are told apart by where or for whom. */
export type Say = (e: Event, i: number) => number;
/** How long somebody needs who reads while their hands are busy. */
export const reading = (text: string) => 1.6 + text.length / 17;
const GAP = 5, /** the one that says what has to be done: it is heard whatever was said before */ MUST = new Set<Event>(['rope_swing']);
export class Voice {
  /** how much longer the words stand there */ left = 0; /** how much longer a key help has to be left alone */ read = 0; private t = 0; private last = -99; private had = new Set<string>(); private later: { e: Event; i: number; at: number }[] = [];
  constructor(private out: Say, private write: (text: string) => void) {}
  tick(dt: number) { this.t += dt; this.read = Math.max(0, this.read - dt); if (this.left > 0 && (this.left -= dt) <= 0) this.write(''); const q = this.later[0]; if (q && this.t >= q.at) { this.later.shift(); this.say(q.e, q.i); } }
  /** True when it is heard. What comes too soon after something else is lost, but may be tried again. */
  say(e: Event, i = 0): boolean { const id = e + i; if (this.had.has(id) || (!MUST.has(e) && (this.read > 0 || this.t - this.last < GAP))) return false; const sec = this.out(e, i); if (!sec) return false; this.had.add(id); this.last = this.t; this.left = sec; this.read = 0; return true; }
  /** In a moment, when the hands have done what they are doing. */ soon(e: Event, wait: number, i = 0) { this.later.push({ e, i, at: this.t + wait }); }
  help(text: string) { this.write(text); this.left = 6; this.read = reading(text); }
  /** Whoever does it has understood it. */ done() { this.read = 0; }
}
