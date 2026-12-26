/** The rope in the Gullet: fifty-four loops, sixteen people, and you in the seventeenth. A barge of barley hangs on the end of it.
 *  Only the rule and the weights are here, no picture and no sound: `events` says what is to be heard. Three ways of pulling were tried (`Way`), see docs/world/haul-tried.md. */
export type Way = 'knock' | 'feet' | 'line';
export interface Keys { lean: boolean; left: boolean; right: boolean; brace: boolean; /** pressed in this very step */ use: boolean }
export const NONE: Keys = { lean: false, left: false, right: false, brace: false, use: false };

export const LOOPS = 54, GAP = 1.15, MINE = 17;
/** Who walks, by loop. Two, nine, twelve, eighteen, twenty and all the others hang empty: Veck knows whose they were. */
export const WALKS = [1, 4, 6, 10, 11, 15, 19, 22, 24, 27, 33, 38, 39, 45, 48, 50];
/** From the last loop to the bow of the barge. */
export const TOW = 14;
/** One person leaning in full, newtons; what a person weighs; the barge with its barley; how the water holds it. */
const FORCE = 330, BODY = 70, BARGE = 16000, DRAG = 1500, STIFF = 4200, DAMP = 1500;

export interface Path { long: number; /** how fast the water runs against you */ water(s: number): number; /** is this slab wet? One slab is `SLAB` long. */ wet(s: number): boolean; /** 0 the knock is clear, 1 the falls drown it */ loud(s: number): number }
export const SLAB = 0.9;
export const TRIAL: Path = { long: 80, water: s => 0.4 + 0.08 * Math.sin(s * 0.21), wet: s => { const n = Math.floor(s / SLAB); return s > 20 && s < 50 && [1, 0, 0, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1][n % 13] === 1; }, loud: s => (s > 52 && s < 68 ? 1 : 0) };

export interface Walker { loop: number; lean: number; /** how late this one leans, seconds: people are not clocks */ late: number; /** steps taken; odd ones are left */ steps: number; /** 0 on their feet, 1 on their knees */ down: number; want: number }
export type Grade = 'in' | /** good enough: a little behind, and nobody minds */ 'near' | 'early' | 'late' | 'carried' | 'held' | 'foot' | 'long' | 'short';

const near = (a: number, b: number, k: number) => a + (b - a) * k;
export class Haul {
  t = 0; /** where the front of the rope is, how fast it goes, and the same for the barge */ x = 0; v = 0; b = 0; vb = 0; /** newtons on the rope */ pull = 0;
  folk: Walker[] = WALKS.map((loop, i) => ({ loop, lean: 0, late: 0.02 + 0.05 * Math.abs(Math.sin(i * 7.3)), steps: 0, down: 0, want: 0 }));
  beat = { n: 0, at: 0, len: 1.6 }; private next = 1.2;
  me = { lean: 0, press: -9, let: -9, was: false, foot: 0 as 0 | 1 | 2, steps: 0, /** air left, 0 to 1 */ air: 1, /** how far the loop has run away from you, metres */ slack: 0, /** seconds of stumbling left */ trip: 0, grade: undefined as Grade | undefined, err: 0, run: 0, wetNow: false, share: 0 };
  /** 0 every foot falls by itself, 1 seventeen feet are one sound */ one = 0.35;
  done = false; events: { what: string; v: number }[] = []; tally: Partial<Record<Grade, number>> = {}; errs: number[] = []; /** every beat, in order */ order: Grade[] = [];
  private judged = 0; private due = 0; private told = 0; private stride: 'l' | 'r' | '' = ''; private match = 0; private matched = 0;
  constructor(public way: Way, public path: Path = TRIAL) { this.b = -LOOPS * GAP - TOW; if (way === 'line') { this.beat.len = 2.7; } }
  /** Where on the path a loop hangs. */
  at(loop: number) { return this.x - loop * GAP; }
  get here() { return this.x; }
  private say(what: string, v = 1) { this.events.push({ what, v }); }
  private grade(g: Grade, err = 0) {
    const m = this.me; m.grade = g; m.err = err; this.tally[g] = (this.tally[g] ?? 0) + 1; this.judged = this.beat.n; this.order.push(g); if (g === 'in') { m.run++; this.one = Math.min(1, this.one + 0.07); this.say('in', this.one); } else if (g === 'near') { m.run = 0; this.one += (0.5 - this.one) * 0.12; this.say('in', this.one * 0.4); } else { m.run = 0; this.one = Math.max(0, this.one - (g === 'carried' ? 0.1 : 0.16)); if (g === 'early') this.say('scrape', 0.6); if (g === 'late') { this.say('tug', Math.min(1, 0.4 + err)); m.trip = Math.max(m.trip, 0.35); } if (g === 'foot' || g === 'long') { this.say('slip'); m.trip = Math.max(m.trip, 0.6); } if (g === 'carried') this.say('drag', 0.5); if (g === 'held') this.say('gasp', 0.6); }
  }
  /** The next slab my foot comes down on. */
  slab(ahead = 0) { return this.path.wet(this.at(MINE) + 0.35 + ahead * SLAB); }
  step(dt: number, k: Keys) {
    if (this.done) return; this.t += dt; const m = this.me, B = this.beat, line = this.way === 'line', loud = this.path.loud(this.at(MINE));
    if (this.t >= this.next) { if (B.n && this.judged < B.n && !line) this.grade(m.was && m.press < B.at - 0.4 ? 'held' : 'carried'); B.n++; B.at = this.next; if (line) B.len = 2 + 1 * Math.abs(Math.sin(B.n * 2.39)); else /* she knocks slower for somebody who stumbles, and faster when it goes by itself */ B.len += Math.max(-0.05, Math.min(0.05, 2 - 0.55 * this.one - B.len)); this.next += B.len; if (!line) this.say('knock', 1 - loud * 0.93); }
    const p = (this.t - B.at) / B.len;
    // the others: they lean when it reaches them, and stand when it is quiet. Whoever walks out of step beside them spoils it for the next two.
    let sum = 0; for (const w of this.folk) { const wave = line ? w.loop * 0.03 : 0, upset = (w.loop > MINE && w.loop < MINE + 8 ? (1 - this.one) * 0.22 : 0), q = p - (w.late * (2.6 - 2 * this.one) + upset + wave) / B.len, on = B.n > 0 && q > 0 && q < 0.5 ? 1 : 0; if (on > w.want) w.steps++; w.want = on; w.lean = near(w.lean, on, 1 - Math.exp(-dt / (line ? 0.22 : 0.09))); sum += w.lean * (1 - upset); }
    // you
    const held = this.way === 'feet' ? k.left || k.right : k.lean, hit = held && !m.was, off = !held && m.was; if (hit) m.press = this.t; if (off) m.let = this.t; m.was = held; m.trip = Math.max(0, m.trip - dt);
    if (!line && hit) this.pressed(k, p);
    if (this.way === 'feet' && off && this.stride) { const long = this.t - m.press; this.stride = ''; if (m.wetNow && long > 0.32) this.wrong('long'); else if (!m.wetNow && long < 0.32 && m.grade === 'in') this.wrong('short'); }
    const full = Math.min(1, 0.35 + m.air * 1.3) * (m.trip > 0 ? 0.25 : 1); m.lean = near(m.lean, held ? full : 0, 1 - Math.exp(-dt / (line ? 0.26 : 0.09)));
    m.air = Math.min(1, Math.max(0, m.air + dt * (held ? -0.2 * m.lean * (1 + m.share) : 0.34)));
    if (line) this.draw(dt, p); sum += m.lean * (1 + m.share);
    // the line: seventeen bodies on one end, barley on the other, rope between
    const drag = this.path.water(this.b) + this.vb; this.pull = Math.max(0, STIFF * (this.x - LOOPS * GAP - TOW - this.b) + DAMP * (this.v - this.vb)); let a = (sum * FORCE * (0.72 + 0.4 * this.one) - this.pull) / (BODY * 17); if (this.v <= 0 && a < 0) { a = 0; this.v = 0; } this.v = Math.max(0, this.v + a * dt - this.v * 0.3 * dt); this.x += this.v * dt; this.vb += (this.pull - DRAG * drag * Math.abs(drag)) / BARGE * dt; this.b += this.vb * dt;
    // your loop: it goes with the rope, and you with it or not
    m.slack = near(m.slack, m.lean > 0.3 ? 0 : Math.min(0.5, this.v * 0.6), 1 - Math.exp(-dt / 0.15)); if (this.x > this.path.long) { this.done = true; this.say('there'); }
  }
  private wrong(g: Grade) { this.tally.in = (this.tally.in ?? 1) - 1; this.one = Math.max(0, this.one - 0.07); this.grade(g); }
  /** On the knock: how near was it? A press a little before the next knock belongs to that one. */
  private pressed(k: Keys, p: number) {
    const B = this.beat, m = this.me, ahead = p > 0.6, err = ahead ? this.t - this.next : this.t - B.at; if (!B.n) return; if (this.judged >= B.n + (ahead ? 1 : 0)) return; this.errs.push(err); m.steps++; const n = this.beat.n; if (ahead) this.beat.n++;
    if (this.way === 'feet') { const f = k.left ? 'l' : 'r', ok = m.foot === 0 || (m.foot === 1 ? 'r' : 'l') === f; m.foot = f === 'l' ? 1 : 2; this.stride = f; m.wetNow = this.slab(); if (!ok) { this.grade('foot'); this.beat.n = n; return; } }
    this.grade(Math.abs(err) < 0.15 ? 'in' : Math.abs(err) < 0.28 ? 'near' : err < 0 ? 'early' : 'late', err); this.beat.n = n;
  }
  /** Without a knock: the pull comes down the line from the front, and you give your weight as it reaches you. What counts is how much your back differs from the one in front. */
  private draw(dt: number, p: number) {
    this.match += Math.abs(this.folk[5].lean - this.me.lean) * dt; this.matched += dt;
    const B = this.beat; if (B.n && this.due < B.at) this.due = B.at + MINE * 0.03 + B.len * 0.5 + 0.55; void p; if (B.n && this.t >= this.due && this.due > 0 && this.told !== this.due) { this.told = this.due; const off = this.match / this.matched; this.match = this.matched = 0; this.grade(this.me.was ? 'held' : off < 0.26 ? 'in' : off > 0.36 ? 'carried' : 'late', off); }
  }
}
