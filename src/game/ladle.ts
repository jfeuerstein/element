/** A hand of water. It lies in the bowl of a ladle; whoever holds the key lifts it out, the longer the higher. Up to a hand it stands there by itself and may be carried. Beyond that it draws out, trembles, and comes apart. Only the rule is here, no picture and no sound; `events` says what is to be seen and heard. Lengths are in hands above the rim of the bowl, what leans and what falls in metres (x to the left, y up from the rim, z ahead). */
export const HANDS = { /** below this it falls back into the bowl when one lets go */ least: 0.3, /** up to here it still comes down to a hand again */ back: 1.9, /** here it cannot hold together any longer */ most: 3.4, drops: 30 } as const;
/** How fast it rises when it is so high. `even`: always the same. `light`: quick at first, then slower. `clings`: it does not want to leave the bowl, comes free, waits a little where a hand is, and once past that it runs away from whoever lifts it. */
export const CURVES = {
  even: (_h: number) => 1.15,
  light: (h: number) => 0.45 + 1.9 * Math.exp(-0.75 * h),
  clings: (h: number) => 0.34 + 0.75 * step(0.12, 0.4, h) - 0.62 * step(0.78, 1.0, h) * (1 - step(1.08, 1.35, h)) + 1.5 * step(1.2, 2.8, h),
} as const;
export type Curve = keyof typeof CURVES;
function step(a: number, b: number, v: number) { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); }
export type Phase = /** nothing in it */ 'empty' | /** it lies in the bowl */ 'bowl' | /** it is being lifted */ 'lift' | /** it stands, and nobody has to hold it */ 'stands';
export type What = 'free' | /** it stands */ 'stands' | 'back' | 'apart' | /** half of it goes over */ 'half' | /** the rest too */ 'gone' | /** out of the open bowl, while one walks with it */ 'slops' | /** poured out where it was wanted */ 'given';
export interface Bead { x: number; y: number; z: number; vx: number; vy: number; vz: number; r: number }
export interface Now { /** somebody lifts */ hold?: boolean; /** it goes no higher than a hand, and stays */ sure?: boolean; /** by how much the bowl has just become faster, metres a second: to the left, ahead */ push?: [number, number]; /** how fast one walks, and whether one runs */ pace?: number; runs?: boolean }
/** Stiff enough that it comes back within a step, soft enough that one sees it. */ const SPRING = 46, CALM = 3.4, SHARE = 0.3, FAR = 0.085;
export class Hand {
  phase: Phase = 'empty'; h = 0; /** where it settles once it has been let go */ rest = 1; full = 0; /** how much it trembles, 0 to 1 */ shake = 0; lean: [number, number] = [0, 0]; private lv: [number, number] = [0, 0]; private vh = 0; private ran = 0; t = 0; events: What[] = [];
  /** what fell when it came apart, counted from where the bowl was */ rain: Bead[] = [];
  constructor(public curve: Curve = 'clings') {}
  /** The ladle comes up out of the trough. */ fill() { this.phase = 'bowl'; this.full = 1; this.h = this.vh = this.ran = 0; this.shake = 0.5; this.lean = [0, 0]; this.lv = [0, 0]; }
  empty() { this.phase = 'empty'; this.full = this.h = this.vh = this.shake = 0; }
  /** How far it is drawn out, 0 to 1. */ get drawn() { return Math.max(0, Math.min(1, (this.h - 1.15) / (HANDS.most - 1.15))); }
  step(dt: number, o: Now = {}) {
    this.t += dt; const lifts = this.phase === 'lift';
    if (this.phase === 'empty') return; if (o.push) for (const i of [0, 1] as const) this.lv[i] -= o.push[i] * SHARE;
    for (const i of [0, 1] as const) { this.lv[i] += (-SPRING * this.lean[i] - CALM * this.lv[i]) * dt; this.lean[i] += this.lv[i] * dt; } { const L = Math.hypot(...this.lean); if (L > FAR) { const k = FAR / L; this.lean = [this.lean[0] * k, this.lean[1] * k]; } }
    if ((this.phase === 'bowl' || lifts || this.phase === 'stands') && o.hold && (this.phase !== 'stands' || !o.sure)) {
      this.phase = 'lift'; const was = this.h; if (o.sure) this.h = Math.min(1, this.h + CURVES[this.curve](Math.min(this.h, 0.9)) * dt * Math.min(1, (1.02 - this.h) * 6)); else this.h += CURVES[this.curve](this.h) * dt; if (was < 0.42 && this.h >= 0.42) this.say('free'); const D = this.drawn; this.shake += ((o.sure ? 0.1 : 0.12 + 0.9 * D * D) - this.shake) * Math.min(1, dt * 7); if (this.h >= HANDS.most) this.apart(); else if (o.sure && this.h > 0.97) this.stand(1); return;
    }
    if (lifts) { if (this.h < HANDS.least) { this.phase = 'bowl'; this.say('back'); this.shake = 0.6; } else if (this.h <= HANDS.back) this.stand(Math.min(1, Math.max(0.6, this.h))); else return this.apart(); }
    if (this.phase === 'bowl') { this.h = Math.max(0, this.h - 2.4 * dt); if ((o.pace ?? 0) > 0.25) { const f = this.full; this.full -= dt * 0.42 * (o.pace ?? 0); this.shake = 1; if (Math.floor(f * 5) !== Math.floor(this.full * 5)) this.say('slops'); if (this.full < 0.12) { this.empty(); this.say('gone'); return; } } }
    if (this.phase === 'stands') { /* it comes to rest at its height like something that hangs on a spring */ this.vh += ((this.rest - this.h) * 60 - 7 * this.vh) * dt; this.h += this.vh * dt; if (o.runs && (o.pace ?? 0) > 0.8) { const r = this.ran; this.ran += dt; this.shake = Math.min(1, this.shake + dt * 4); if (r < 0.35 && this.ran >= 0.35 && this.full > 0.6) { this.full = 0.5; this.say('half'); } if (this.ran > 1.9) { this.empty(); this.say('gone'); return; } } else this.ran = Math.max(0, this.ran - dt * (this.full > 0.6 ? 1 : 0.6)); }
    this.shake += ((this.phase === 'stands' ? 0.1 : 0.06) - this.shake) * Math.min(1, dt * 1.9);
  }
  private stand(at: number) { this.phase = 'stands'; this.rest = at; this.vh = 0; this.ran = 0; this.shake = Math.max(this.shake, 0.55); this.say('stands'); }
  private say(e: What) { this.events.push(e); }
  /** It goes where it was wanted. Gives back how much there was. */ give() { const f = this.full; if (this.phase === 'empty') return 0; this.empty(); this.say('given'); return f; }
  /** Everything of it goes, wherever it is. */ lose() { if (this.phase === 'empty') return; if (this.phase === 'bowl') { this.empty(); this.say('gone'); } else this.apart(); }
  /** Thirty drops of three sizes. Most of them come down where he stands, for he has it before him. */
  private apart() { let n = 7; const r = () => (n = (n * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) r(); const tall = 0.13 + 0.115 * 2.2 * this.drawn, y0 = this.h * 0.06; let v = 0; this.rain = Array.from({ length: HANDS.drops }, (_, i) => { const a = i * 2.39996 + r(), s = 0.35 + 0.95 * r(), u = (i + 0.5) / HANDS.drops, R = [1, 0.66, 0.42][i % 3] * (0.85 + 0.3 * r()); v += R ** 3; return { x: 0.05 * Math.sin(a) + this.lean[0], y: y0 + tall * u, z: 0.05 * Math.cos(a) + this.lean[1], vx: s * Math.sin(a), vy: 0.35 + 1.25 * r() * u, vz: s * Math.cos(a) - 0.62, r: R }; }); /* as much as there was */ const k = 0.066 * Math.cbrt(this.full / v); for (const d of this.rain) d.r *= k; this.empty(); this.say('apart'); }
}
