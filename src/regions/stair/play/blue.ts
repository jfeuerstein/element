/** Four blues. A cloth is as blue as the time it has been in the water, and nobody here has a clock: they listen. For the palest pool the dyers sing one breath, for the next one line, then two, and for the darkest the whole song. As long as one holds the rope the cloth stays down; whoever lets go gets it back up, and sees beside it the strip that says how blue it should have been. Paler than that, it can go in again; darker, it stays.
 *  Only the rule is here. No cloth is wrong: four of them hang on the line in the end, and one sees the time in them. */
/** Seconds to a beat, and how many beats they sing for each pool, from the darkest to the palest. */
export const BEAT = 0.65, SONG = [32, 16, 8, 4] as const;
/** Rows of a cloth, from its foot to its head; its size; how far it goes down, and how high its foot hangs over the water before that. */
export const ROWS = 12, TALL = 1.5, WIDE = 1.2, DROP = 2.2, CLEAR = 0.48;
/** One hears the end first, and then one lets go: so much is allowed for. */ const HAND = 0.6;
/** As long as a pool needs for its own blue. */ export const need = (pool: number) => SONG[pool] * BEAT + HAND;
export type Tone = [r: number, g: number, b: number];
const RAW = 0xe9e2cd, NIGHT = 0x101f40, rgb = (c: number): Tone => [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255], mix = (a: Tone, b: Tone, k: number): Tone => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k) as Tone;
/** How blue: `u` is the time in the water, 1 what this pool needs; beyond that it goes on towards the next darker one. */
export const tone = (blues: readonly number[], pool: number, u: number): Tone => (u <= 1 ? mix(rgb(RAW), rgb(blues[pool]), Math.max(0, u) ** 0.75) : mix(rgb(blues[pool]), rgb(pool ? blues[pool - 1] : NIGHT), Math.min(1, (u - 1) / 1.4)));

export class Blue {
  /** how long each row has been in the water, in what this pool needs */ rows = new Array<number>(ROWS).fill(0); /** 0 up, 1 under */ down = 0; v = 0; t = 0; /** seconds since it has hung up here again */ up = 0; dips = 0; /** how far they are in their song, in seconds. Null: they are silent */ song: number | null = null; /** the song has been sung to its end */ sung = false; private hold = false; private under = false; private wet = false;
  events: ('in' | 'song' | 'end' | 'broken' | 'out' | 'rope')[] = [];
  /** `slow`: how much slower they sing, when the city is late. `quiet`: one press lets it down, and it comes up by itself when they stop. */
  constructor(public pool: number, public slow = 1, public quiet = false) {}
  /** How high a row is over the water. */ over(r: number) { return CLEAR + ((r + 0.5) / ROWS) * TALL - DROP * this.down; }
  get long() { return SONG[this.pool] * BEAT * this.slow; }
  step(dt: number, key: boolean, hit = false) {
    this.t += dt; if (this.quiet) { if (hit) this.hold = !this.hold; } else this.hold = key; const was = this.down, to = this.hold ? 1 : -1; if (this.hold && was === 0) this.events.push('rope');
    this.v += Math.max(-dt * 6, Math.min(dt * 6, to * (this.hold ? 1.35 : 1.2) - this.v)); /* it slows down before it gets there */ const left = this.hold ? 1 - was : was; if (Math.sign(this.v) === to) this.v = to * Math.min(Math.abs(this.v), 0.12 + left * 5); this.down = Math.min(1, Math.max(0, was + this.v * dt)); if (this.down === was) this.v = 0;
    for (let r = 0; r < ROWS; r++) if (this.over(r) < 0) this.rows[r] += dt / need(this.pool);
    const foot = this.over(-0.5) < 0, mid = this.over(ROWS / 2) < 0; if (foot && !this.wet) this.events.push('in'); if (!foot && this.wet) { this.events.push('out'); this.up = 0; } this.wet = foot; if (!foot) this.up += dt;
    if (mid && !this.under) { this.dips++; this.song = 0; this.events.push('song'); } else if (this.song !== null) { this.song += dt; if (this.song >= this.long) { this.song = null; this.sung = true; this.events.push('end'); if (this.quiet) this.hold = false; } else if (!mid) { this.song = null; this.events.push('broken'); } } this.under = mid;
  }
  /** Hanging over the water, and one can go on. */ get rests() { return this.down === 0 && !this.hold; }
  /** Its middle. */ get blue() { return this.rows.reduce((a, b) => a + b, 0) / ROWS; }
}
/** Four cloths in a word for the save, the darkest pool first: how blue each is at its foot and at its head. */
export const write = (cloths: (readonly number[])[]) => cloths.map(q => [q[0], q[ROWS - 1]].map(v => v.toFixed(2)).join(' ')).join(', ');
export function read(word: unknown): number[][] | null { const L = String(word ?? '').split(',').map(q => q.trim().split(' ').map(Number)); if (L.length !== SONG.length || L.some(q => q.length !== 2 || q.some(v => !Number.isFinite(v) || v < 0))) return null; return L.map(([a, b]) => Array.from({ length: ROWS }, (_, r) => a + (b - a) * (r / (ROWS - 1)))); }
