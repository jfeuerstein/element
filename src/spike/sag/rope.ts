import { ROPE, sag } from './rule';
/** How far the feet hang under the rope: arms up, strap, block. The top of a horn stands as high over the ground. */
export const HANG = 2.3;
export interface P3 { x: number; y: number; z: number }
/** Where a rope is tied. On a horn one arrives standing; over a lip one has to pull oneself up. `legs`: one's own three-legged horn. */
export interface Tie extends P3 { lip?: boolean; legs?: boolean }
/** Somebody on a rope: `x` metres from its first end, `v` along it. `w` is what the rope feels of him just now. */
export interface Rider { kg: number; w: number; x: number; v: number; /** which way he pushes, along the line */ push: number; brake: boolean; coat: boolean; /** goes hand over hand */ hand: boolean; grip: number; /** how far he swings from under the rope, and how fast */ a: number; av: number; t: number; top: number; /** where he first stood still on the way */ turned: number; s: number; steps: number; line: Line; who?: unknown }
export const rider = (line: Line, kg: number, x: number, v: number, w = kg): Rider => ({ kg, w, x, v, push: 0, brake: false, coat: false, hand: false, grip: 0, a: 0, av: 0, t: 0, top: 0, turned: -1, s: 0, steps: 0, line });
let count = 0;
const C = 60 /* how fast a shiver runs along a rope, m/s */, DAMP = 1.5, STIFF = 2.6;
export class Line {
  id = ++count; L = 1; drop = 0; ux = 0; uz = 1; way = 0; on: Rider[] = []; n = 8; dx = 1; d = new Float32Array(9); private q = new Float32Array(9); /** it is still moving */ awake = 0; /** drawn tight by somebody who is about to go: 0 to 1 */ tight = 0; /** ours: it can be shaken out */ mine = false; t0 = 0; used = 0; name = ''; /** drawn again since it last changed */ drawn = false; thick = 0.021;
  constructor(public a: Tie, public b: Tie) { this.set(); }
  /** After an end has moved. */
  set() { const { a, b } = this, x = b.x - a.x, z = b.z - a.z, L = (this.L = Math.hypot(x, z)); this.drop = a.y - b.y; this.ux = x / L; this.uz = z / L; this.way = Math.atan2(x, z); const n = Math.max(6, Math.min(48, Math.round(L / 1.25))); if (n !== this.n) { this.n = n; this.d = new Float32Array(n + 1); this.q = new Float32Array(n + 1); } this.dx = L / n; this.drawn = false; }
  get long() { return Math.hypot(this.L, this.drop); }
  /** The height of the rope at a share of its span, with everybody who hangs on it. */
  y(u: number, still = false) {
    const { L, on } = this; let y = this.a.y - this.drop * u - 4 * u * (1 - u) * L * ROPE.own * (1 - 0.55 * this.tight); for (const r of on) { const q = r.x / L, p = u * (1 - q), o = q * (1 - u), e = 0.3 / L /* the block has two wheels: no kink, a bend */; y -= 2 * L * ROPE.kg * r.w * (p + o - Math.sqrt((p - o) ** 2 + e * e)); }
    if (!still && this.awake > 0) { const f = u * this.n, i = Math.min(this.n - 1, Math.floor(f)); y += this.d[i] + (this.d[i + 1] - this.d[i]) * (f - i); } return y;
  }
  /** Metres down for each metre along, for one of those who hang on it. */
  slope(r: Rider) { const { L } = this, u = r.x / L; let s = this.drop / L + 4 * (ROPE.own + ROPE.kg * r.w) * (1 - 2 * u); for (const o of this.on) if (o !== r) { const q = o.x / L; s += 4 * ROPE.kg * o.w * (u < q ? 1 - q : -q); } return s; }
  at(x: number, o: P3) { o.x = this.a.x + this.ux * x; o.y = this.y(x / this.L); o.z = this.a.z + this.uz * x; return o; }
  /** Somebody hangs on, or is gone: when he goes, the rope is where he left it, and springs. */
  take(r: Rider) { this.on.push(r); this.used++; this.drawn = false; }
  leave(r: Rider) { const i = this.on.indexOf(r); if (i < 0) return; const { L, n, d } = this, q = r.x / L; for (let k = 1; k < n; k++) { const u = k / n; d[k] -= 4 * L * ROPE.kg * r.w * Math.min(u * (1 - q), q * (1 - u)); } this.on.splice(i, 1); this.awake = Math.max(this.awake, 7); this.drawn = false; }
  /** As if somebody had thrown it into place: it starts straight and falls into its own belly. */
  fresh() { for (let k = 1; k < this.n; k++) { const u = k / this.n; this.d[k] = sag(this.L, 0, u) * 1.5 + 0.16 * Math.sin(u * 9.42); } this.awake = 7; this.drawn = false; }
  pluck(u: number, m: number) { for (let k = 1; k < this.n; k++) { const w = Math.min((k / this.n) / u, (1 - k / this.n) / (1 - u)); this.d[k] += m * w; } this.awake = 7; this.drawn = false; }
  /** The shiver: a wave that runs to the ends and comes back. Under a hand it is still. */
  step(dt: number) {
    if (this.awake <= 0) return; this.awake -= dt; this.drawn = false; const { d, q, n, dx } = this, c = (C * C) / (dx * dx) * dt, s = (STIFF / (dx * dx)) * dt; let l = 0, most = 0; for (let i = 1; i < n; i++) { const v = q[i]; q[i] = v + c * (d[i + 1] - 2 * d[i] + d[i - 1]) + s * (q[i + 1] - 2 * v + l) - v * DAMP * dt; l = v; }
    for (const r of this.on) { const f = r.x / dx, i = Math.floor(f); for (const [k, w] of [[i, 1 - (f - i)], [i + 1, f - i]]) if (k > 0 && k < n) { const m = Math.max(0, 1 - 1.6 * w); q[k] *= m; d[k] *= m; } }
    for (let i = 1; i < n; i++) { d[i] += q[i] * dt; const m = Math.abs(d[i]) + Math.abs(q[i]) * 0.02; if (m > most) most = m; } if (most < 0.004) { this.awake = 0; d.fill(0); q.fill(0); }
  }
  /** How much it trembles, 0 to 1: for the eye and the ear. */
  get shiver() { if (this.awake <= 0) return 0; let m = 0; for (let i = 1; i < this.n; i++) m = Math.max(m, Math.abs(this.d[i])); return Math.min(1, m); }
}
