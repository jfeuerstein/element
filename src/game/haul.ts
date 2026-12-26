/** Hauling: many people on one rope, a barge on the end of it, and you in one of the loops. Only the rule and the weights are here, no picture and no sound; `events` says what is to be seen and heard.
 *
 *  One key, the one that walks: lean on the knock, let go in the quiet. Three ways were tried in grey (tools/haul): this one; two feet in turn, which takes two keys that nobody finds; and the rope alone without a knock, where whoever follows with the eyes is always a quarter of a second behind. What was good in the other two is still here: wet stone asks for the feet, and where the falls are louder than the knock one follows the shoulders in front.
 *  Whoever does it badly is slower and is carried by the others, and the barge never stands because of it. Between the first knock and the last nobody is told how well he does it: one hears it, when seventeen feet become one sound. */
export interface Keys { /** the key that walks */ lean: boolean; /** over to the rock, over to the water */ rock: boolean; river: boolean }
export const NONE: Keys = { lean: false, rock: false, river: false };
export interface Team { loops: number; /** metres from one loop to the next */ gap: number; /** your loop, and those of the others, counted from the front */ mine: number; walks: number[]; /** from the last loop to the middle of the barge */ tow: number }
/** Fifty-four loops in the Gullet: thirty-seven belong to the dead, one to somebody who went home, and that one is yours. */
export const TEAM: Team = { loops: 54, gap: 1.25, mine: 17, walks: [1, 4, 7, 8, 11, 14, 19, 23, 26, 29, 33, 38, 42, 46, 49, 54], tow: 36 };
export interface Path { /** how fast the water runs against you, where the barge is */ water(s: number): number; /** which half of the path is wet there: -1 the one by the rock, 1 the one by the water, 0 none */ wet(s: number): number; /** 0 the knock is clear, 1 one does not hear it */ loud(s: number): number }
export const DRY: Path = { water: () => 0.4, wet: () => 0, loud: () => 0 };

/** One person leaning in full, newtons; what a person weighs; the barge with its barley; how the water holds it; the rope. */
const FORCE = 330, BODY = 70, BARGE = 16000, DRAG = 1150, STIFF = 4200, DAMP = 1500;
/** How near the knock is good, and how near nobody minds, seconds. */
export const IN = 0.15, NEAR = 0.28;
export type Grade = 'in' | 'near' | 'early' | 'late' | 'carried' | 'held' | 'slip';
export interface Walker { loop: number; lean: number; /** how late this one leans, seconds: people are not clocks */ late: number; /** steps taken; on every knock all of them put down the same foot */ steps: number; /** -1 by the rock, 1 by the water */ side: number; on: boolean }
const near = (a: number, b: number, k: number) => a + (b - a) * k;

export class Haul {
  t = 0; /** the front end of the rope along the path, how fast it goes, and the same for the barge */ x: number; v = 0; b: number; vb = 0; /** newtons on the rope */ pull = 0;
  folk: Walker[]; beat = { n: 0, at: -9, len: 1.75 }; /** when the next knock comes */ next: number;
  me = { lean: 0, was: false, press: -9, steps: 0, /** air left, 0 to 1 */ air: 1, /** seconds of stumbling left */ trip: 0, side: 0, grade: undefined as Grade | undefined, err: 0, /** in step so often without a miss */ run: 0, /** how much of somebody else's weight */ share: 0 };
  /** 0 every foot falls by itself, 1 seventeen feet are one sound */ one = 0.35;
  /** Nobody knocks any more: they lean when you lean. */ lead = false; /** Whoever walks in this loop walks, and does not pull. */ out = 0;
  /** The barge hangs on a rock. The others hold; nothing moves until it is free. */ stuck = false;
  /** You have fallen: the rope runs back, and you with it for as long as you hold on. */ fall: { t: number; back: number; let: boolean } | null = null;
  /** Where the barge has to be; then they stop. */ stop = Infinity; done = false;
  events: { what: string; v: number }[] = []; /** every beat, in order */ order: Grade[] = []; tally: Partial<Record<Grade, number>> = {};
  private judged = 0;
  constructor(at: number, public path: Path = DRY, public team: Team = TEAM) { this.b = at; this.x = at + team.tow + (team.loops - 0.5) * team.gap; this.next = 1.4; this.folk = team.walks.map((loop, i) => ({ loop, lean: 0, late: 0.02 + 0.05 * Math.abs(Math.sin(i * 7.3)), steps: 0, side: 0, on: false })); }
  /** Where on the path a loop is, counted from the front. */
  at(loop: number) { return this.x - (loop - 0.5) * this.team.gap; }
  get here() { return this.at(this.team.mine); }
  /** Somebody else takes the first step if you do not, so slowly that one hears that they waited. */ private get patience() { return this.beat.len * 1.6; }
  private say(what: string, v = 1) { this.events.push({ what, v }); }
  private grade(g: Grade, err = 0) {
    const m = this.me; m.grade = g; m.err = err; this.tally[g] = (this.tally[g] ?? 0) + 1; this.order.push(g); this.judged = this.beat.n;
    if (g === 'in') { m.run++; this.one = Math.min(1, this.one + 0.07); this.say('in', this.one); } else if (g === 'near') { m.run = 0; this.one += (0.5 - this.one) * 0.12; this.say('in', this.one * 0.4); }
    else { m.run = 0; this.one = Math.max(0, this.one - (g === 'carried' ? 0.1 : 0.16)); this.say(g, Math.min(1, 0.5 + Math.abs(err))); m.trip = Math.max(m.trip, g === 'slip' ? 0.7 : g === 'late' ? 0.35 : 0); }
  }
  step(dt: number, k: Keys) {
    if (this.done) return; this.t += dt; const m = this.me, B = this.beat, T = this.team; if (this.fall) return this.falling(dt, k);
    const hit = k.lean && !m.was; m.was = k.lean; if (hit) m.press = this.t; m.trip = Math.max(0, m.trip - dt);
    if (this.stuck) { /* they lie in the rope and hold, and breathe in turns */ for (const w of this.folk) w.lean = near(w.lean, 0.82 + 0.18 * Math.sin(this.t * 1.3 + w.loop * 1.9), 1 - Math.exp(-dt / 0.5)); this.v = this.vb = 0; this.pull = 3600; m.lean = near(m.lean, 0, 1 - Math.exp(-dt / 0.2)); this.next = this.t + 1.6; return; }
    // the knock, or, in the last stretch, you
    if (this.lead ? (hit && this.t - B.at > B.len * 0.45) || this.t - B.at > this.patience : this.t >= this.next) {
      const mine = this.lead && hit, was = this.t - B.at; if (!this.lead && B.n && this.judged < B.n) this.grade(m.was && m.press < B.at - 0.4 ? 'held' : 'carried'); B.n++; B.at = this.lead ? this.t : this.next;
      if (this.lead) { this.grade(!mine ? 'carried' : was < B.len * 0.78 ? 'early' : 'in'); if (mine) { /* whoever is in a hurry gets it back in feet */ this.one = Math.max(0, this.one - 0.5 * Math.max(0, 1.5 - B.len)); m.steps++; B.len = near(B.len, Math.min(2, Math.max(1.3, was)), 0.35); } }
      else /* she knocks slower for somebody who stumbles, and faster when it goes by itself */ B.len += Math.max(-0.05, Math.min(0.05, 2 - 0.55 * this.one - B.len));
      this.next = B.at + B.len; this.say('knock', this.lead ? 0 : 1 - 0.95 * this.path.loud(this.here));
    }
    if (hit && !this.lead) this.pressed();
    // the others: they lean when it reaches them, and stand when it is quiet. Whoever walks out of step beside them spoils it for the next few.
    let sum = 0; for (const w of this.folk) { const upset = w.loop > T.mine && w.loop < T.mine + 10 ? (1 - this.one) * 0.2 : 0, q = this.t - B.at - (w.late + (this.lead ? 0.05 : 0)) * (2.6 - 2 * this.one) - upset, on = B.n > 0 && q > 0 && q < B.len * 0.5; if (on && !w.on) w.steps++; w.on = on; w.lean = near(w.lean, on && w.loop !== this.out ? 1 : 0, 1 - Math.exp(-dt / 0.1)); sum += w.lean * (1 - upset); const wet = this.path.wet(this.at(w.loop) + 1.1); w.side = near(w.side, wet ? -wet : 0.25 * Math.sin(w.loop * 5), 1 - Math.exp(-dt / 0.3)); }
    // you
    const go = (k.river ? 1 : 0) - (k.rock ? 1 : 0); if (go) m.side = Math.max(-1, Math.min(1, m.side + go * dt * 3.2)); const full = Math.min(1, 0.35 + m.air * 1.3) * (m.trip > 0 ? 0.25 : 1); m.lean = near(m.lean, k.lean ? full : 0, 1 - Math.exp(-dt / 0.1)); m.air = Math.min(1, Math.max(0, m.air + dt * (k.lean ? -0.2 * m.lean * (1 + 1.6 * m.share) : 0.34))); sum += m.lean * (1 + m.share);
    // the line: bodies on one end, barley on the other, rope between
    const c = this.path.water(this.b) + this.vb; this.pull = Math.max(0, STIFF * (this.x - (T.loops - 0.5) * T.gap - T.tow - this.b) + DAMP * (this.v - this.vb)); const a = (sum * FORCE * (0.72 + 0.4 * this.one) - this.pull) / (BODY * (T.walks.length + 1)); this.v = Math.max(0, this.v + a * dt - this.v * 0.3 * dt); this.x += this.v * dt; this.vb += ((this.pull - DRAG * c * Math.abs(c)) / BARGE) * dt; this.b += this.vb * dt;
    if (this.b >= this.stop) { this.done = true; this.say('there'); }
  }
  /** On the knock: how near was it? A press a little before the next knock belongs to that one. */
  private pressed() {
    const B = this.beat, m = this.me, ahead = this.t - B.at > B.len * 0.6, err = ahead ? this.t - this.next : this.t - B.at, n = B.n; if (!n || this.judged >= n + (ahead ? 1 : 0)) return; m.steps++; if (ahead) B.n++;
    const wet = this.path.wet(this.here + 0.5); this.grade(wet && wet * m.side > -0.25 ? 'slip' : Math.abs(err) < IN ? 'in' : Math.abs(err) < NEAR ? 'near' : err < 0 ? 'early' : 'late', err); B.n = n;
  }
  /** The barge takes the stream across its side, and the whole rope runs back. Everybody stands against it but you, who were just putting a foot down. */
  trip() { if (this.fall || this.stuck || this.done) return; this.fall = { t: 0, back: 0, let: false }; this.me.trip = 0; this.me.lean = 0; this.say('fall'); }
  private falling(dt: number, k: Keys) {
    const F = this.fall!, m = this.me; F.t += dt; const v = -2.4 * Math.max(0, 1 - F.t / (F.let ? 1.1 : 2.6)); this.x += v * dt; this.b += v * dt; this.v = this.vb = 0; this.pull = 4400; for (const w of this.folk) w.lean = near(w.lean, 1, 1 - Math.exp(-dt / 0.12)); m.side = near(m.side, 0.6, 1 - Math.exp(-dt / 0.8));
    if (!F.let) { F.back -= v * dt; if ((!k.lean && F.t > 0.25) || F.t > 2.6) { F.let = true; this.say(F.t > 2.6 ? 'caught' : 'let', F.back); F.t = Math.max(F.t, 0.3); } } m.was = k.lean;
  }
  /** Up again and back in the loop. */
  up() { this.fall = null; this.me.air = 1; this.me.trip = 0; this.next = this.t + 1.2; this.judged = this.beat.n; this.one = Math.min(this.one, 0.5); }
  free() { this.stuck = false; this.next = this.t + 1.6; this.judged = this.beat.n; this.say('free'); }
}
/** For whoever wants no beat (`rhythm` in the settings): he holds the key, and this leans with the others, lets go in the quiet, walks where it is dry, lets go of the rope when he falls, and knocks when there is nobody left who does. It is as good as somebody who can do it. Not holding the key is still not pulling. */
export function helped(h: Haul, held: boolean): Keys { const B = h.beat, q = h.t - B.at, wet = h.path.wet(h.here + 1.4), lean = held && !h.fall && B.n > 0 && (q < B.len * 0.46 || (h.lead && q >= B.len)); return { lean, rock: wet > 0 && h.me.side > -0.7, river: wet < 0 && h.me.side < 0.7 }; }
