/** One hour, rung by hand: a bucket on twenty-nine metres of rope, a stair, a copper lip on the rim of the bell, and all of it three times. Only the rule and the weights are here, no picture and no sound; `events` says what is to be seen and heard.
 *
 *  One key, the one that walks, and it is always your weight: at the rope it brakes and leans, on the stair it climbs, at the rim it tips. Nobody sets the beat. Whoever pulls evenly, as fast or as slowly as he likes, gets further with each pull, and the bucket hangs still.
 *  The third time is harder than the first, and nothing has been made harder: he is tired, his steps have become slow, and slow steps fall in with the swing of a bucket. Whoever stands still for a moment, or goes a little faster, is out of it again.
 *  What is spilled is not lost to anybody but the hour: it strikes some minutes late. */
export interface Keys { /** the key that walks */ lean: boolean; run: boolean }
export const NONE: Keys = { lean: false, run: false };
export type Phase = 'start' | 'down' | 'fill' | 'up' | 'lift' | 'stair' | 'tip' | 'back' | 'hang' | 'ring' | 'sleep' | 'end';
/** Metres of rope until the bucket is in the water; how many buckets the lip holds, and with how much of that the bell goes over; strokes, and seconds from one to the next. */
export const DROP = 29, FULL = 3, OVER = 2.5, STROKES = 4, BETWEEN = 5;
/** The way up, in steps: along the landing, round the corner, a flight, a corner, a flight, a corner, a flight. A corner lies in the middle of its two flat steps. */
export const WAY = [11, 2, 16, 2, 16, 2, 16], TOP = WAY.reduce((a, b) => a + b), CORNERS = [12, 30, 48];
/** Where each round is seen to begin: the first at the rope, the second in the middle of the way, where the view is new, the third before the first corner. */
export const FROM = [0, 31, 7];
/** Steps in a second, the first time, the second and the third. */
export const PACE = [1.85, 1.62, 1.3];
/** Seconds that this takes somebody who does not dawdle. After that the hour is late. */
const PAR = 244;
const to = (a: number, b: number, dt: number, s: number) => a + (b - a) * (1 - Math.exp(-dt / s)), clip = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** A bucket on an arm: how fast it swings by itself, how soon it is still while he walks and while he stands and holds it. */
const SWING = 4.07, LOOSE = 0.085, HELD = 0.5;

export class Bucket {
  t = 0; phase: Phase = 'start'; /** seconds in this part */ pt = 0; round = 0;
  /** rope that is out, and how fast it runs; how full the bucket is */ rope = 0.4; v = 0; water = 0; /** on its side in the gutter */ lies = 0;
  /** where the bucket hangs from the plumb line, and how fast it goes there (radians) */ swing = 0; spin = 0;
  /** how far he leans, 0 to 1 */ lean = 0; /** the pull that is just going on: 0 to 1, or none */ heave = -1; pulls = 0; /** the beat he has given himself, and how even it is, 0 to 1 */ len = 1.25; even = 0.4;
  /** steps on the way up, and how fast */ s = 0; vs = 0; tilt = 0; /** what is in the lip, in buckets, and how far the bell leans with it */ dish = 0; bell = 0; bellV = 0; pour = 0; strokes = 0; /** minutes past the hour */ late = 0; spilt = 0; push = 0;
  events: { what: string; v: number }[] = []; private was = false; private last = -9; private got = 0; private far = 0; private drip = 0; private r = 7; private loose = 0; /** a hand has let go of the rope: the one that shows it, at the beginning */ open = 0; /** the first bucket went wrong, and the next ones run slower; nobody says so */ gentle = false; private slapped = false;
  /** `quiet`: for whoever wants no beat of any kind. Holding the key does everything, and nothing is spilled. `done`: buckets that are in the dish already. */
  constructor(public quiet = false, done = 0) { this.round = Math.min(2, done); this.dish = done * 0.95; this.t = (done * PAR) / 3.4; /* all three are in it: whoever was called away while it struck */ if (done > 2) this.phase = 'hang'; }
  private say(what: string, v = 1) { this.events.push({ what, v }); }
  private go(p: Phase) { this.phase = p; this.pt = 0; }
  private rnd() { return ((this.r = (this.r * 16807) % 2147483647) / 2147483647) * 2 - 1; }
  /** How fast the rope runs when nobody holds it. */ private get top() { return this.gentle ? [5.4, 4.6, 5.4][this.round] : [5.4, 6, 6.4][this.round]; }
  /** What time it is in there, in minutes past three. */ get clock() { const u = 45 + (15 * this.t) / PAR; return this.phase === 'ring' || this.phase === 'sleep' || this.phase === 'end' ? 60 + this.late : Math.min(u, 59.6 + Math.max(0, u - 60) * 0.94); }
  private lose(n: number) { n = Math.min(n, this.water); if (n <= 0) return; this.water -= n; this.spilt += n; this.drip += n; if (this.drip > 0.012) { this.say('spill', clip(this.drip * 12)); this.drip = 0; } }
  /** The bucket on its rope or on his arm. `push`: what drives it to the side. */
  private hang(dt: number, w: number, d: number, push: number) { this.spin += (-w * w * this.swing - 2 * d * w * this.spin + push) * dt; this.swing = clip(this.swing + this.spin * dt, -0.8, 0.8); }

  step(dt: number, k: Keys) {
    if (this.phase === 'end') return; this.t += dt; this.pt += dt; const hit = k.lean && !this.was; this.was = k.lean; const Q = this.quiet;
    if (this.phase !== 'up') this.lean = to(this.lean, k.lean && this.phase !== 'back' && this.phase !== 'ring' && this.phase !== 'sleep' ? 1 : 0, dt, 0.12);
    switch (this.phase) {
      case 'start': { /* a hand shows it once: open, and it runs; shut, and it stands */ const was = this.open; this.open = this.pt > 1 && this.pt < 1.55 ? 1 : 0; if (this.open !== was) this.say(this.open ? 'opens' : 'shuts'); this.v = this.open ? this.v + 5 * dt : to(this.v, 0, dt, 0.05); this.rope += this.v * dt; if (this.pt > 2.9) { this.go('down'); this.say('off'); } break; }
      case 'down': {
        /* left alone the rope runs, the wheel sings, and it only stops in the water. A hand on it brakes, and nobody can hold a wet rope quite still. */
        const left = DROP - this.rope, slow = Q ? this.v > Math.sqrt(2 * 5 * Math.max(0.1, left)) * 0.9 + 0.8 : k.lean; this.v += (slow ? -(this.v - 1.9) * 4.2 : 5.6 * (1 - this.v / this.top)) * dt; this.rope += this.v * dt; this.hang(dt, 1.3, 0.12, slow && !this.got ? this.rnd() * 3 : 0); this.got = slow ? 1 : 0;
        if (this.rope >= DROP) { this.rope = DROP; this.swing = this.spin = 0; const v = this.v; this.v = 0; const hard = v < 3 ? 0 : v < 4.2 ? 1 : 2; this.lies = [0, 0.7, 2.1][hard]; if (hard > 1) this.slapped = true; this.say(['gulp', 'plunge', 'slap'][hard], clip(v / 6)); this.go('fill'); } break; }
      case 'fill':
        if (this.lies > 0) { this.lies -= dt; if (hit) { /* a tug, and it stands up */ this.lies = Math.min(this.lies, 0.15); this.say('tug'); } } else if (this.water < 1) { /* too soon: it dips once more, and is full the sooner */ const tug = hit && this.water < 0.85; if (tug) this.say('tug'); this.water = Math.min(1, this.water + dt / 2.1 + (tug ? 0.1 : 0)); if (this.water >= 1) this.say('full'); }
        /* one hears that it is full. Whoever never let go leans when it is time. */ if ((hit && this.water > 0.95) || (this.water >= 1 && (k.lean || Q) && this.pt > 0.5)) { this.go('up'); this.last = -9; this.pulls = 0; this.len = 1.25; this.even = 0.4; this.heave = -1; if (hit) this.take(); } break;
      case 'up': {
        const since = this.t - this.last, own = hit && since > 0.6, held = k.lean && since > (Q ? 1.3 : 1.65); if (this.heave < 0 && (own || held)) this.take(!own);
        if (this.heave >= 0) { const a = this.heave; this.heave = Math.min(1, a + dt / 0.62); /* let go too soon, and the pull ends there */ const cut = !Q && !k.lean && this.heave > 0.42 && this.heave < 0.7; const e = (u: number) => u * u * (3 - 2 * u), d = (e(this.heave) - e(a)) * this.far; this.rope = Math.max(0, this.rope - d); this.v = -d / dt; if (this.heave >= 1 || cut) { this.heave = -1; this.v = 0; this.rope = Math.min(DROP, this.rope + 0.05); this.say('pawl', cut ? 0.5 : 1); } }
        this.lean = to(this.lean, this.heave >= 0 ? 1 : 0, dt, this.heave >= 0 ? 0.11 : 0.2); const w = Math.sqrt(9.8 / (this.rope + 2.2)); this.hang(dt, w, 0.05 + 0.5 * this.even, 0); if (!Q) this.lose(Math.max(0, Math.abs(this.swing) - 0.21) * 0.16 * dt); if (this.rope <= 0) { this.v = 0; this.say('there'); this.go('lift'); } break; }
      case 'lift': this.swing = to(this.swing, 0, dt, 0.25); this.spin = 0; if (this.pt > 1.15) { this.s = FROM[this.round]; this.vs = 0; this.go('stair'); } break;
      case 'stair': {
        this.loose = k.lean ? 0 : this.loose + dt; const was = this.s, run = k.run ? 1.36 : 1, walks = this.loose < 0.13; this.vs = to(this.vs, walks ? PACE[this.round] * run : 0, dt, walks ? 0.28 : 0.12); this.s = Math.min(TOP, this.s + this.vs * dt); const n = Math.floor(this.s), side = n % 2 ? 1 : -1; if (n !== Math.floor(was)) this.say(this.s < 13 || CORNERS.some(c => Math.abs(this.s - c) <= 1) ? 'step:flat' : 'step', this.round);
        /* every step throws it to the other side; at a corner it goes on straight ahead while he does not */ const turn = CORNERS.some(c => Math.abs(this.s - c) < 0.75) ? this.vs * 1.05 : 0; this.hang(dt, SWING, walks ? LOOSE : HELD, (side * 0.88 * this.vs) / 1.4 + turn * 1.15); if (!Q) this.lose(Math.max(0, Math.abs(this.swing) - (0.24 + 0.46 * (1 - this.water))) * 0.8 * dt); else { this.swing *= 0.995; }
        for (const c of CORNERS) if (was < c && this.s >= c) this.say('corner', this.vs); if (this.s >= TOP) { this.tilt = 0; this.say('top', this.round); this.go('tip'); } break; }
      case 'tip': {
        this.hang(dt, SWING, HELD, 0); const lip = 0.24 + 0.56 * (1 - this.water), over = this.tilt - lip, down = Q ? over < 0.17 : k.lean; if (this.pt > 0.7) this.tilt = clip(this.tilt + (down ? 0.62 : -0.55) * dt); const q = Math.min(this.water, Math.max(0, over) * 1.25 * dt), side = Q ? 0 : clip((over - 0.24) * 1.7, 0, 0.7); this.pour = to(this.pour, q / dt, dt, 0.06);
        if (q > 0) { if (side > 0.02) { this.spilt += q * side; this.drip += q * side; if (this.drip > 0.02) { this.say('beside', side); this.drip = 0; } } this.water -= q; this.dish = Math.min(FULL, this.dish + q * (1 - side)); } if (this.water < 0.02) { this.water = 0; this.pour = 0; this.say('empty', this.round); this.round === 2 ? this.go('hang') : this.go('back'); } break; }
      case 'back': this.tilt = to(this.tilt, 0, dt, 0.3); if (this.pt > 2.2) { this.gentle ||= this.slapped || this.spilt > 0.35 * (this.round + 1); this.round++; /* one sees it when it is on its way already */ this.rope = 6; this.v = this.top * 0.8; this.swing = this.spin = 0; this.go('down'); this.say('off'); } break;
      case 'hang': {
        /* it leans, and the whole river holds its breath. If something is missing it takes longer, unless somebody leans on it. */ this.tilt = to(this.tilt, 0, dt, 0.3); const miss = Math.max(0, OVER - this.dish); this.push += (dt * (k.lean || Q ? 1 : 0.3)) / (0.05 + miss * 5); if (this.pt > 1.9 && this.push >= 1) { this.late = Math.round(clip(Math.max(0, (this.t - PAR) / 16) + miss * 4.5, 0, 7)); this.go('ring'); this.strokes = 0; this.say('over', this.late); } break; }
      case 'ring': { const n = Math.floor((this.pt - 0.9) / BETWEEN) + 1; if (n > this.strokes && n <= STROKES) { this.strokes = n; this.say('stroke', n); } if (this.pt > 0.9 + STROKES * BETWEEN) this.go('sleep'); break; }
      case 'sleep': if (this.pt > 6.5) { this.go('end'); this.say('end', this.late); } break;
    }
    // the bell on its pins, its mouth to the sky: the lip pulls it over a little further each time. When it goes, it leans out to the river by half a radian, and comes back
    const rest = this.phase === 'ring' || this.phase === 'sleep' ? 0 : 0.01 + (this.dish / FULL) * 0.09 + (this.phase === 'hang' ? 0.05 * Math.min(1, this.push) : 0); if (this.phase !== 'ring') { this.bellV += (-(this.bell - rest) * 6 - this.bellV * 1.1) * dt; this.bell += this.bellV * dt; } else { const u = this.pt - 0.9; this.bell = u < 0 ? 0.15 + 0.35 * Math.sin((this.pt / 0.9) * Math.PI * 0.5) : (0.17 + 0.33 * Math.cos((u / BETWEEN) * Math.PI * 2)) * Math.exp(-u * 0.02); }
  }
  /** One pull. The time since the last one is held against his own beat, and against nothing else. */
  private take(given = false) {
    const iv = this.t - this.last; this.last = this.t; this.heave = 0; this.pulls++; if (this.pulls > 1 && !given && iv < 3) { const err = Math.abs(iv / this.len - 1); this.even = clip(this.even + (err < 0.12 ? 0.2 : err < 0.22 ? 0.05 : -0.24)); this.len += (iv - this.len) * (this.pulls < 4 ? 0.7 : 0.35); } else if (given) this.even = to(this.even, 0.35, 1, 3); else if (iv >= 3) this.even = Math.max(this.even, 0.35);
    this.far = 1.7 + 0.8 * this.even; if (!this.quiet) this.spin += (1 - this.even) * 0.17 * (this.rnd() > 0 ? 1 : -1); this.say('heave', this.even);
  }
}
