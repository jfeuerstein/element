/** The Haggle: a basket on a long pole, swung over the water to somebody else's deck, and the line that comes back. Only the rule and the weights are here, no picture and no sound; `said` tells what is to be seen and heard.
 *
 *  Two keys turn the pole, one lets it down. The pole is heavy and starts slowly; the basket hangs on a cord and comes after it, swings through, and calms down. Nothing is ever lost and nothing can be failed: beside a deck it dips into the water and comes up again with the coin in it. */
export interface Turn { left: boolean; right: boolean; /** let it down */ down: boolean }
export const POLE = { /** from the post to the end of the pole */ out: 12, /** from the post to the hands */ in: 1.0, /** from the pole down to the rim of the basket */ cord: 0.75, deep: 0.42, /** the post, over the floor */ post: 1.15 };
/** Radians a second and a second: how hard one pushes, how the weight brakes while one pushes and when one stops. The cord: how fast the basket swings, how soon it calms down, how much of the turning it feels. */
export const FEEL = { push: 0.86, run: 1.5, stop: 2.7, cord: 2.9, calm: 1.0, lag: 0.55 };
/** What happens when, in seconds: the basket runs out along the pole, the end comes up, it goes down, it lies in the water. */
const RUN = 0.7, LIFT = 0.5, FALL = 0.62, DIP = 0.55;
export type Phase = /** it hangs at the post */ 'near' | /** it runs out */ 'out' | /** it is up, and one can turn it */ 'up' | /** on its way down */ 'down' | /** it is in the water */ 'dip' | /** somebody has it */ 'held' | /** it runs back to the post */ 'back' | /** he has pushed it away for good: it swings aside, the basket runs home, and it comes to lie with its end in the water */ 'off';
const soft = (u: number) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, near = (a: number, b: number, k: number) => a + (b - a) * k;

export class Swing {
  phase: Phase = 'near'; t = 0; /** which way the pole points, and how fast it turns; plus is to the left */ w = 0; /** the basket beside the end of the pole, metres along the way it goes, and its speed */ x = 0; v = 0; /** 0 at the post, 1 at the end */ slide = 0; /** 0 the tail lies down and the end points up, 1 carried level over the heads */ hold = 0; /** 0 up, 1 as low as a deck */ low = 0; push = 0; wet = 0; said: string[] = [];
  /** `over`: whether there is a deck under the basket when the pole points there, and where it would come down on it; null over the water */
  /** 0 in hand, 1 it lies: slid out through its post, its end in the water */ lay = 0; private from = 0; private goal = 0; /** a key pressed a moment too early still counts */ private asked = 0;
  /** `ends`: as far as one can walk round with it, smallest and greatest angle; `skill`: 1 for whoever does it for the first time, more for whoever knows it */
  constructor(public a: number, private over: (a: number) => { a: number } | null, private ends?: readonly [number, number], private skill = 1) {}
  private to(p: Phase) { this.phase = p; this.t = 0; this.said.push(p); }
  /** The coin lies in it: off it goes. */ go() { if (this.phase === 'near') this.to('out'); }
  /** They have put it back, or taken it out and let go. `home`: all the way to the post */ free(home: boolean) { if (this.phase === 'held') { this.from = this.goal = this.a; this.to(home ? 'back' : 'up'); } }
  /** Away with it, to where it lies pointing along `goal`. */ leave(goal: number) { if (this.phase === 'held') { this.from = this.a; this.goal = goal; this.to('off'); } }
  /** He thinks better of it: the basket comes home with what is in it, and the pole goes back to where it waited. */ home(goal: number) { if (this.phase === 'up') { this.from = this.a; this.goal = goal; this.to('back'); } }
  /** Where the middle of the basket is over the ground: which way from the post, and how far. */ get at() { return this.a + this.x / POLE.out; }
  step(dt: number, k: Turn) {
    this.t += dt; this.asked = k.down ? 0.35 : this.asked - dt; const free = this.phase === 'up' || this.phase === 'dip', u = free ? +k.left - +k.right : 0, was = this.w;
    this.push = near(this.push, u, 1 - Math.exp(-dt / 0.12)); const heavy = this.phase === 'dip' ? 0.25 : 1; this.w += (FEEL.push * this.skill * heavy * u - (u ? FEEL.run : this.phase === 'up' ? FEEL.stop : 7) * this.w) * dt; this.a += this.w * dt; if (this.ends && free) { const [lo, hi] = this.ends, a = Math.max(lo, Math.min(hi, this.a)); if (a !== this.a) { this.a = a; this.w = 0; } }
    /* the basket is pulled along by the end of the pole, and hangs behind it */ const pull = (this.w - was) / dt; this.v += (-FEEL.cord * FEEL.cord * this.x - (this.phase === 'up' ? FEEL.calm : 3.2) * this.v - FEEL.lag * POLE.out * this.slide * pull) * dt; this.x += this.v * dt;
    this.wet = Math.max(0, this.wet - dt / 2.5);
    if (this.phase === 'out') { this.slide = soft(this.t / RUN); this.hold = near(this.hold, this.t < RUN * 0.8 ? /* the end goes right down, and it runs */ 2.1 : 1, 1 - Math.exp(-dt / 0.12)); if (this.t > RUN) { this.slide = 1; if (this.t > RUN + LIFT * 0.4) this.to('up'); } }
    else if (this.phase === 'up') { this.hold = near(this.hold, 1, 1 - Math.exp(-dt / 0.15)); this.low = near(this.low, 0, 1 - Math.exp(-dt / 0.18)); if (this.asked > 0 && this.t > 0.2) { this.asked = 0; this.to('down'); } }
    else if (this.phase === 'down') { this.low = soft(this.t / FALL); const d = this.over(this.at); if (d) /* it is taken a little to where there is room for it */ this.a += (d.a - this.at) * (1 - Math.exp(-dt / 0.14)); if (this.t >= FALL) { if (d) { this.low = 1; this.to('held'); } else { this.wet = 1; this.to('dip'); } } }
    else if (this.phase === 'dip') { this.low = 1 + 0.8 * Math.sin((Math.min(1, this.t / DIP) * Math.PI)); if (this.t >= DIP) this.to('up'); }
    else if (this.phase === 'off') { this.w = 0; this.hold = 1; this.low = near(this.low, 0, 1 - Math.exp(-dt / 0.16)); this.a = near(this.from, this.goal, soft((this.t - 0.3) / 1.5)); this.slide = 1 - soft((this.t - 0.6) / 0.9); const was = this.lay; this.lay = soft((this.t - 1.35) / 0.9); if (was < 1 && this.lay >= 1) this.said.push('lies'); }
    else if (this.phase === 'back') { this.w = 0; this.a = near(this.from, this.goal, soft(this.t / 1.2)); this.low = near(this.low, 0, 1 - Math.exp(-dt / 0.12)); this.hold = near(this.hold, 0, 1 - Math.exp(-dt / 0.3)); this.slide = 1 - soft((this.t - 0.35) / 0.8); if (this.t > 1.3) { this.slide = 0; this.to('near'); } }
  }
}

/** Four pulls, five for somebody who is in a hurry: arms out, lean back, let go, breathe. A boat is heavy and glides; whoever pulls before the arms are out again pulls with half of what they have. */
export const PULLS = 3.25;
const HEAVE = 0.72, REACH = 0.62, GLIDE = 0.7;
export class Line {
  /** 0 where it lay, 1 beside you */ x = 0; /** the same, a second */ v = 0; /** 0 arms out, 1 all of it at the chest */ arm = 0; /** the strength of this pull */ now = 0; pulls = 0; /** pulls that were half ones */ weak = 0; done = false; said: string[] = []; private was = false; private ready = 1; private left = 0; private calm = 0;
  /** `heavy` 1 for one alone; `even`: whoever wants no beat holds the key, and this does the rest */
  constructor(private even = false, /** more than one alone can well do, until somebody helps */ public heavy = 1) {}
  /** The arms are out, and it is time. */ get due() { return this.ready >= 1 && this.left <= 0; }
  step(dt: number, held: boolean) {
    if (this.done) return; const lean = this.even ? held && (this.left > 0 || this.due) : held;
    if (lean && !this.was && this.left <= 0) { this.now = this.ready >= 0.85 ? 1 : 0.5; if (this.now < 1) this.weak++; this.left = HEAVE; this.pulls++; this.said.push(this.now < 1 ? 'half' : 'pull'); }
    this.was = lean; if (this.left > 0) { const k = this.left / HEAVE, f = (Math.sin((1 - k) * Math.PI) * Math.PI) / 2 /* its sum over the pull is one */; this.v += (((this.now / PULLS) * GLIDE) / this.heavy) * f * (dt / HEAVE); this.left -= dt; this.ready = 0; this.calm = 0; this.arm = near(this.arm, this.now < 1 ? 0.7 : 1, 1 - Math.exp(-dt / 0.13)); }
    else { this.calm += dt; if (!lean) { const r = this.ready; this.ready = Math.min(1, this.ready + dt / REACH); if (r < 1 && this.ready >= 1) this.said.push('due'); this.arm = near(this.arm, 0, 1 - Math.exp(-dt / 0.17)); } }
    this.v -= this.v * GLIDE * dt; this.x += this.v * dt; if (this.x >= 1) { this.x = 1; this.done = true; this.said.push('bump'); }
  }
}
