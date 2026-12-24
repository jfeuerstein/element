import { clamp, lerp } from '../core/math';
import type { V3 } from './sdf';
import { between, hh, mh, mirror, type Draw, type Foot, type Hand } from './moves';

/** Drawings for getting about: off the ground, down again, over in a roll, up a wall, under the sail, in the water, on a back. Same terms as moves.ts. They are drawn with the left leg leading and turned over when the right one does. */
const S = Math.sin, C = Math.cos, ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
const FL = (at: [number, number], y: number, heel: number, yaw: number, knee?: number): Foot => ({ at, y, heel, yaw, knee });
const memo = new Map<Draw, Draw>(), way = (d: Draw, lead: number) => { if (lead > 0) return d; let m = memo.get(d); if (!m) memo.set(d, (m = mirror(d))); return m; };
/** Mix along a row of drawings, each held for a moment before it goes on to the next. */
function along(K: [number, Draw][], v: number): Draw { let i = 0; while (i < K.length - 2 && v < K[i + 1][0]) i++; const [a, A] = K[i], [b, B] = K[i + 1], t = clamp((a - v) / (a - b)); return t <= 0.12 ? A : t >= 0.88 ? B : between(A, B, ease((t - 0.12) / 0.76)); }

// ───────── a jump
/** Off the back foot: one line from that toe through the body to the raised hand. */
const PUSH: Draw = { h: 1.02, by: [0, 0.08], hip: [-0.32, 0.2, 0.02], chest: [0.55, 0.04, 0.1], head: [0.08, -0.24, 0.04], L: { at: [0.62, -0.4, -0.55], el: [0.7, 0.5, -1], fist: 0.9, p: [-0.4, 0.8, 0.2] }, R: { at: [-0.16, 0.9, 0.36], el: [-1, -0.2, 0.1], fist: 0.05, f: [0.05, 1, 0.25], p: [0.2, -0.2, 1] }, l: FL([0.12, 0.26], 0.44, 0.75, 0.12, 0.25), r: FL([-0.11, -0.5], 0.0001, 1.3, -0.12), sk: 0.12 };
/** In full stride over nothing. */
const LEAP: Draw = { h: 1.0, by: [0, 0.05], hip: [-0.4, 0.16, -0.05], chest: [0.4, 0.16, 0.12], head: [0.05, -0.02, 0], L: { at: [0.78, 0.0, -0.5], el: [0.4, -0.5, -1], fist: 0.1, f: [0.9, 0.3, -0.6], p: [0, -1, 0.1] }, R: { at: [-0.4, 0.28, 0.8], el: [-1, -0.6, 0.1], fist: 0.1, f: [-0.3, 0.5, 1], p: [0.2, -1, 0.2] }, l: FL([0.13, 0.52], 0.42, 0.3, 0.12, 0.25), r: FL([-0.13, -0.62], 0.3, 1.35, -0.2, -0.1), sk: 0.35 };
/** The top: nothing pushes any more. One knee up, one foot tucked behind, the arms out like a kite's. */
const TOP: Draw = { h: 1.0, by: [0, 0.02], hip: [-0.25, 0.14, 0.06], chest: [0.12, 0.3, -0.06], head: [0.05, 0.02, 0.04], L: { at: [0.86, 0.12, -0.08], el: [0.3, -0.7, -0.9], fist: 0, f: [1, 0.35, 0], p: [0, -1, 0.2] }, R: { at: [-0.78, 0.42, 0.24], el: [-0.3, -0.8, -0.5], fist: 0, f: [-0.9, 0.6, 0.3], p: [0.1, -1, 0.3] }, l: FL([0.16, 0.3], 0.5, 0.6, 0.25, 0.3), r: FL([-0.16, -0.36], 0.36, 1.5, -0.2, -0.25), sk: 0.55 };
/** Coming down: the leg that lands first reaches for the ground, the arms are thrown up. */
const FALL: Draw = { h: 1.0, by: [0, -0.02], hip: [0.22, 0.02, -0.04], chest: [-0.08, 0.2, 0.06], head: [0, 0.3, 0], L: { at: [0.7, 0.62, 0.06], el: [0.5, -0.7, -0.5], fist: 0, f: [0.7, 1, 0], p: [0.1, -0.5, 0.9] }, R: { at: [-0.82, 0.38, -0.1], el: [-0.3, -0.8, -0.5], fist: 0, f: [-1, 0.5, 0], p: [0, -0.8, 0.6] }, l: FL([0.18, -0.26], 0.3, 1.2, 0.3, 0.2), r: FL([-0.15, 0.2], 0.05, 0.55, -0.15, -0.1), sk: 0.95 };
/** A long way down: flat on the air, knees bent, watching the ground come. */
const LONG: Draw = { h: 0.98, by: [0, 0.02], hip: [0.1, 0.8, 0.05], chest: [0, 0.62, -0.06], head: [0, 0.35, 0], L: { at: [0.82, 0.42, -0.05], el: [0.4, -0.4, -1], fist: 0, f: [0.6, 0.8, 0.3], p: [0, -0.8, 0.5] }, R: { at: [-0.84, 0.28, 0.02], el: [-0.4, -0.4, -1], fist: 0, f: [-0.7, 0.7, 0.3], p: [0, -0.8, 0.5] }, l: FL([0.28, -0.42], 0.42, 1.5, 0.35, 0.3), r: FL([-0.24, -0.5], 0.2, 1.35, -0.3, -0.25), sk: 1.1 };
/** From standing: straight up, stretched. */
const UPWARD: Draw = { ...PUSH, h: 1.04, by: [0, 0.0], hip: [-0.2, 0.0, 0.02], chest: [0.42, -0.14, 0.12], l: FL([0.13, 0.1], 0.3, 0.95, 0.15, 0.3), r: FL([-0.1, -0.12], 0.0001, 1.3, -0.15) };
export function airOf(vy: number, v: number, lead: number, age: number): Draw { const run = clamp((v - 1.5) / 3.5), up = way(run > 0.5 ? PUSH : UPWARD, lead), q = age < 0.07 && vy > 4 ? 9 : vy; return along([[6.4, up], [4.2, way(run > 0.5 ? LEAP : TOP, lead)], [0.4, way(TOP, lead)], [-4.2, way(FALL, lead)], [-10, way(FALL, lead)], [-17, way(LONG, lead)]], q); }

// ───────── down again, and stopping
/** The ground takes the fall: down over both feet, one hand ready for the floor. */
const SQUAT: Draw = { h: 0.52, by: [0.02, -0.06], hip: [0.25, 0.42, 0.02], chest: [-0.25, 0.86, 0.04], head: [0, 0.1, 0.02], L: { at: [0.5, -0.72, 0.4], el: [1, 0.1, -0.3], fist: 0.1, f: [0.3, -0.9, 0.5], p: [-0.2, -0.4, -0.9] }, R: { at: [-0.78, -0.1, -0.42], el: [-0.5, 0.6, -0.8], fist: 0.1, f: [-0.8, 0.1, -0.6], p: [0, -1, 0.2] }, l: FL([0.24, -0.14], 0, 0.5, 0.45), r: FL([-0.24, 0.2], 0, 0, -0.35), sk: 0.75 };
const SOFT: Draw = { ...SQUAT, h: 0.8, by: [0.01, -0.03], hip: [0.15, 0.2, 0.02], chest: [-0.12, 0.4, 0.04], head: [0, 0.08, 0], L: { at: [0.62, -0.5, 0.3], el: [0.9, -0.2, -0.6], fist: 0.1, f: [0.6, -0.5, 0.5], p: [0, -1, 0] }, R: { at: [-0.7, -0.36, -0.2], el: [-0.8, 0, -0.8], fist: 0.1, f: [-0.8, -0.3, 0], p: [0, -1, 0] } };
export const landed = (hard: number, lead: number): Draw => way(between(SOFT, SQUAT, clamp((hard - 0.3) / 0.6)), lead);
/** Stopping short: the front foot is stuck out in the way, the body sits back behind it and turns side-on, the arms are left to go on. */
const HALT: Draw = { h: 0.8, by: [0, -0.16], hip: [-0.5, -0.12, 0.02], chest: [-0.75, -0.16, -0.06], head: [-0.12, 0.06, 0], L: { at: [0.42, 0.05, 0.72], el: [0.8, -1, -0.1], fist: 0.05, f: [0.3, 0.6, 0.8], p: [0, -0.7, 0.8] }, R: { at: [-0.72, -0.3, -0.3], el: [-0.7, -0.2, -1], fist: 0.1, f: [-0.9, 0, -0.3], p: [0, -1, 0.2] }, l: FL([0.13, 0.4], 0, -0.3, 0.1), r: FL([-0.15, -0.26], 0, 0.0, -0.75), sk: -0.25 };
export const halt = (lead: number): Draw => way(HALT, lead);

// ───────── a roll
const turnX = (v: V3, a: number): V3 => [v[0], v[1] * C(a) - v[2] * S(a), v[1] * S(a) + v[2] * C(a)];
/** Curled up and turned over by `a`: the hips are at height h, the shins and hands go round with them. */
const ball = (a: number, h: number, z: number, curl: number): Draw => { const f = (s: number): Foot => { const q = turnX([s * 0.1, -0.2, 0.3], a); return { at: [q[0], z + q[2]], y: 0.01, ay: h * 0.874 + q[1], heel: a + 0.5, yaw: s * 0.1, knee: s * 0.25 }; }, g = (s: number): Hand => ({ at: turnX([s * 0.12, -0.5, 0.72], a + curl), el: turnX([s, 0, 0.2], a + curl) as V3, fist: 0.5, p: turnX([-s, 0, -0.4], a + curl) as V3 }); return { h, by: [0, z], hip: [0.0, a, 0.0], chest: [0.12, a + curl, 0.08], head: [0.1, a + curl + 0.6, 0.1], L: g(1), R: g(-1), l: f(1), r: f(-1), sk: 0.9 }; };
const ROLL: Draw[] = [
  { h: 0.66, by: [0, 0.14], hip: [-0.15, 0.95, 0.05], chest: [0.35, 1.35, 0.1], head: [0.1, 1.2, 0], L: { at: [0.25, -0.62, 0.62], el: [1, 0.1, 0], fist: 0, f: [-0.3, -0.5, 0.8], p: [0, -0.9, -0.4] }, R: { at: [-0.12, -0.66, 0.72], el: [-1, 0.2, 0], fist: 0, f: [0.4, -0.5, 0.8], p: [0, -0.9, -0.4] }, l: FL([0.1, -0.24], 0, 1.05, 0.1), r: FL([-0.12, -0.52], 0.22, 1.5, -0.15), sk: 0.5 },
  ball(2.35, 0.62, 0.1, 0.95), ball(4.3, 0.28, 0.0, 0.75),
  { h: 0.5, by: [0, -0.02], hip: [-0.3, 0.42, 0.02], chest: [0.35, 0.95, 0.05], head: [0.05, 0.1, 0], L: { at: [0.62, -0.5, -0.35], el: [0.7, 0.3, -1], fist: 0.3, p: [-0.3, 0.9, 0] }, R: { at: [-0.3, -0.72, 0.5], el: [-1, 0.1, -0.2], fist: 0.1, f: [0, -0.8, 0.6], p: [0, -0.5, -0.9] }, l: FL([0.14, 0.24], 0, 0, 0.12), r: FL([-0.16, -0.42], 0, 1.1, -0.2), sk: 0.6 }];
/** Backwards out of reach: a low hop, everything still pointing at what it hops away from. */
const BACK: [Draw, Draw] = [
  { h: 0.74, by: [0, -0.06], hip: [-0.45, -0.1, 0], chest: [-0.55, 0.3, 0.02], head: [-0.2, 0.05, 0], L: { at: [0.42, -0.05, 0.75], el: [0.9, -1, 0], fist: 0, f: [0.1, 0.8, 0.6], p: [-0.2, -0.3, 1] }, R: { at: [-0.6, -0.3, 0.3], el: [-1, -0.4, -0.5], fist: 0.2, f: [-0.4, 0.1, 0.8], p: [0.2, -1, 0] }, l: FL([0.15, 0.62], 0.05, -0.35, 0.1), r: FL([-0.16, 0.12], 0, 0.5, -0.5), sk: -0.5 },
  { h: 0.68, by: [0, -0.02], hip: [-0.5, 0.2, 0], chest: [-0.6, 0.52, 0.02], head: [-0.2, 0.05, 0], L: { at: [0.5, -0.2, 0.7], el: [0.9, -0.6, 0], fist: 0, f: [0.2, 0.4, 1], p: [-0.2, -0.8, 0.5] }, R: { at: [-0.55, -0.66, 0.2], el: [-1, 0.1, -0.5], fist: 0.1, f: [-0.3, -0.8, 0.4], p: [0, -0.4, -0.9] }, l: FL([0.18, 0.44], 0, 0, 0.15), r: FL([-0.2, -0.34], 0, 0.55, -0.6), sk: 0.1 }];
export const rollOf = (t: number, back: boolean, lead: number): Draw => way(back ? BACK[t < 0.4 ? 0 : 1] : ROLL[Math.min(3, Math.floor(t * 4))], lead);

// ───────── on a wall. The rock is `W` ahead of the feet.
const W = 0.31;
const WALL_UP: Draw = { h: 0.98, by: [0.05, -0.02], hip: [0.2, -0.06, 0.16], chest: [-0.25, -0.02, 0.2], head: [-0.05, -0.5, 0.1], L: { at: [0, 0, 0], to: [0.15, 1.72, W - 0.03], el: [1, -0.6, -0.5], fist: 0.3, f: [0, 1, 0.1], p: [0, 0, 1] }, R: { at: [0, 0, 0], to: [-0.34, 1.16, W - 0.03], el: [-1, -0.2, -0.8], fist: 0.4, f: [0, 1, 0.1], p: [0, 0, 1] }, l: { at: [0.14, W - 0.16], y: 0.0001, heel: 0.55, yaw: 0.25, knee: 0.2 }, r: { at: [-0.27, W - 0.17], y: 0.42, heel: 0.35, yaw: -0.75, knee: -0.2 }, sk: 0.3 };
const WALL_IN: Draw = { h: 0.72, by: [0, -0.24], hip: [0, 0.1, 0], chest: [0.05, 0.16, 0], head: [0, -0.62, 0], L: { at: [0, 0, 0], to: [0.27, 1.42, W - 0.03], el: [1, -0.5, -0.6], fist: 0.45, f: [0, 1, 0.1], p: [0, 0, 1] }, R: { at: [0, 0, 0], to: [-0.27, 1.48, W - 0.03], el: [-1, -0.5, -0.6], fist: 0.45, f: [0, 1, 0.1], p: [0, 0, 1] }, l: { at: [0.27, W - 0.17], y: 0.26, heel: 0.35, yaw: 0.8, knee: 0.15 }, r: { at: [-0.25, W - 0.17], y: 0.16, heel: 0.35, yaw: -0.8, knee: -0.15 }, sk: 0.4 };
/** Resting: hung from one straight arm, half turned out from the wall to see the way down, the other hand shaken loose. */
const HANG: Draw = { h: 0.88, by: [0.06, -0.2], hip: [-0.35, -0.05, 0.1], chest: [-0.75, 0.0, 0.14], head: [-1.15, 0.16, 0.05], L: { at: [0, 0, 0], to: [0.2, 1.66, W - 0.03], el: [1, -0.6, 0], fist: 0.55, f: [0, 1, 0.1], p: [0, 0, 1] }, R: { at: [-0.5, -0.8, -0.16], el: [-0.8, 0.2, -0.8], fist: 0.1, f: [-0.3, -1, -0.1], p: [0.2, 0, -1] }, l: { at: [0.13, W - 0.16], y: 0.28, heel: 0.45, yaw: 0.45, knee: 0.2 }, r: { at: [-0.2, W - 0.16], y: 0.02, heel: 0.5, yaw: -0.4 }, sk: 0.35 };
/** How far ahead of the feet the rock is, low and high, for the left hand and the right: rock is not flat, and a hand laid on a flat wall was gone in it to the wrist. */
export type Rock = [number, number, number, number];
const LOW = 1.16, HIGH = 1.72;
/** Measures that on the land itself, for a figure standing at `p`, turned by `yaw` and leaning in by `lean`. */
export function feel(p: { x: number; y: number; z: number }, yaw: number, lean: number, land: (x: number, z: number) => number): Rock {
  const at = (x: number, y: number) => { let z = 0.15; for (let i = 0; i < 4; i++) { const f = y * S(lean) + z * C(lean), h = land(p.x + x * C(yaw) + f * S(yaw), p.z - x * S(yaw) + f * C(yaw)) - (p.y + y * C(lean) - z * S(lean)); z = clamp(z - clamp(h * Math.max(0.1, S(lean)), -0.12, 0.12), -0.05, 0.42); } return z; };
  return [at(0.22, LOW), at(0.22, HIGH), at(-0.22, LOW), at(-0.22, HIGH)];
}
const onRock = (d: Draw, k?: Rock): Draw => { if (!k) return d; const f = (h: Hand, a: number, b: number): Hand => (h.to ? { ...h, to: [h.to[0], h.to[1], lerp(a, b, clamp((h.to[1] - LOW) / (HIGH - LOW))) - 0.07] } : h); return { ...d, L: f(d.L, k[0], k[1]), R: f(d.R, k[2], k[3]) }; };
export const climbOf = (ph: number, going: boolean, t: number, k?: Rock): Draw => onRock(climbing(ph, going, t), k);
function climbing(ph: number, going: boolean, t: number): Draw { if (!going) { const b = S(t * 1.9); return { ...HANG, h: HANG.h + b * 0.008, R: { ...HANG.R, at: [-0.5 + 0.03 * S(t * 3.1), -0.8, -0.16 + 0.05 * b] } }; } const x = C(ph * Math.PI * 2), d = x > 0 ? WALL_UP : mirror(WALL_UP), q = Math.abs(x); return between(x > 0 ? WALL_IN : mirror(WALL_IN), d, ease(clamp((q - 0.1) / 0.7))); }

// ───────── under the sail
/** Hung by both hands from the bar, the body swinging out behind and to the outside of a turn, one knee bent. */
export function glideOf(t: number, grip: V3, bank: number): Draw { const w = S(t * 1.3) * 0.04, u = S(t * 2.2), b = clamp(bank, -1, 1), H = (s: number): Hand => ({ at: [0, 0, 0], to: [s * grip[0], grip[1] - 0.075, grip[2] - 0.03], el: [s * 0.9, -0.5, -0.4], fist: 1, f: [0, 0.75, 0.65], p: [0, -0.3, 1] });
  return { h: 0.985, by: [-0.1 * b, -0.1], hip: [-0.22 - 0.3 * b, 0.86 + w, -0.2 * b], chest: [0.1, 0.56 + w * 0.5, -0.08 * b], head: [0.18 * b, 0.02, 0.1 * b], L: H(1), R: H(-1), l: { at: [0.12 - 0.12 * b, -0.72 + u * 0.03], ay: 0.42 + u * 0.03 + 0.05 * b, y: 0.01, heel: 1.25, yaw: 0.08 }, r: { at: [-0.13 - 0.12 * b, -0.56 - u * 0.02], ay: 0.64 - u * 0.04 - 0.05 * b, y: 0.01, heel: 1.75, yaw: -0.15, knee: -0.35 }, sk: 0.16 + S(t * 11) * 0.08 }; }

// ───────── in the water. The surface is about 1.22 over the soles.
type Way = [V3, V3]; const CRAWL: Way[] = [[[0.06, 0.12, 0.98], [0.9, 0.3, -0.3]], [[0.2, -0.6, 0.66], [1, 0.3, 0.1]], [[0.24, -0.66, -0.3], [1, 0.2, 0]], [[0.42, 0.12, -0.72], [0.7, 1, 0]], [[0.6, 0.46, -0.12], [0.6, 1, -0.2]], [[0.34, 0.42, 0.66], [0.9, 0.9, -0.1]]];
const loop = (u: number): Way => { u = (u - Math.floor(u)) * CRAWL.length; const i = Math.floor(u), t = u - i, g = (k: number) => CRAWL[(k + CRAWL.length) % CRAWL.length], c = (a: number, b: number, d: number, e: number) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t), m = (n: 0 | 1): V3 => [0, 1, 2].map(j => c(g(i - 1)[n][j], g(i)[n][j], g(i + 1)[n][j], g(i + 2)[n][j])) as V3; return [m(0), m(1)]; };
export function swimOf(ph: number, v: number, t: number): Draw {
  const k = clamp((v - 0.3) / 1.2), A = Math.PI * 2 * ph, arm = (u: number, s: number): Hand => { const [at, el] = loop(u), over = clamp(at[1] * 2 + 0.2); return { at: [at[0] * s, at[1], at[2]], el: [el[0] * s, el[1], el[2]], fist: 0.05, f: over > 0.5 ? undefined : [0, at[2] > 0 ? -0.4 : -0.9, at[2] > 0 ? 0.9 : -0.2], p: [0, -0.7, -0.7] }; }, ro = S(A - 0.5) * 0.5, kick = (o: number, s: number): Foot => { const q = S(A * 3 + o); return { at: [s * 0.09, -0.78], ay: 1.02 + q * 0.13, y: 0.01, heel: 1.5 + q * 0.2, yaw: s * 0.06 }; };
  const go: Draw = { h: 1.235, by: [0, 0.06], hip: [0, 1.36, ro * 0.6], chest: [0.05 * S(A), 1.28, ro], head: [0.55 * Math.max(0, S(A - 0.9)), 0.62, ro * 0.7], L: arm(ph, 1), R: arm(ph + 0.5, -1), l: kick(0, 1), r: kick(Math.PI, -1), sk: 0.05 }; if (k >= 1) return go;
  const b = S(t * 2.4), c = C(t * 2.4), e = S(t * 1.6), stay: Draw = { h: 0.97 + e * 0.03, by: [0, 0], hip: [0.12 * b, 0.16, 0], chest: [-0.16 * b, 0.2, 0.05 * b], head: [0.1 * b, -0.08, 0], L: { at: [0.72 + 0.14 * b, -0.34 + 0.12 * c, 0.42 - 0.12 * b], el: [0.7, -0.5, -0.8], fist: 0, f: [1, 0, 0.5], p: [0.2, -0.9, 0.3 * c] }, R: { at: [-0.72 + 0.14 * b, -0.34 - 0.12 * c, 0.42 + 0.12 * b], el: [-0.7, -0.5, -0.8], fist: 0, f: [-1, 0, 0.5], p: [-0.2, -0.9, -0.3 * c] }, l: { at: [0.2 + 0.07 * b, 0.12 + 0.14 * c], ay: 0.22 + 0.07 * b, y: 0.01, heel: 0.8, yaw: 0.35, knee: 0.3 }, r: { at: [-0.2 + 0.07 * b, 0.04 - 0.16 * c], ay: 0.25 - 0.07 * b, y: 0.01, heel: 0.95, yaw: -0.35, knee: -0.3 }, sk: 0.55 }; return k <= 0 ? stay : between(stay, go, ease(k)); }

// ───────── on a back, and on stone, ice, fire or wind
/** Seated deep at a walk; at a gallop up off the seat, folded over the neck, hands forward with the reins. */
export function rideOf(v: number, t: number): Draw { const g = ease((v - 5) / 6), b = S(t * (6 + v * 0.4)) * clamp(v / 6), R = (s: number): Hand => ({ at: [0, 0, 0], to: [s * 0.075, lerp(0.98, 1.0, g) + b * 0.012, lerp(0.34, 0.5, g)], el: [s, -0.5, -0.7], fist: 1, p: [-s, 0.1, 0], f: [0, -0.1, 1] });
  return { h: lerp(0.985, 1.05, g) + b * 0.012, by: [0, lerp(-0.03, -0.12, g)], hip: [0, lerp(-0.08, 0.42, g), 0], chest: [0.03 * b, lerp(0.02, 0.82, g) + b * 0.02, 0], head: [0, lerp(0.03, 0.2, g), 0], L: R(1), R: R(-1), l: { at: [0.36, lerp(0.16, -0.1, g)], ay: lerp(0.36, 0.42, g), y: 0.01, heel: -0.22, yaw: 0.28, knee: 0.35 }, r: { at: [-0.36, lerp(0.16, -0.1, g)], ay: lerp(0.36, 0.42, g), y: 0.01, heel: -0.22, yaw: -0.28, knee: -0.35 }, sk: lerp(0.75, 0.95, g) }; }
/** Side-on and low, back foot steering, arms out over it; the whole of it leans into the turn. */
const SKATE: Draw = { h: 0.68, by: [0, -0.06], hip: [-0.95, 0.1, 0], chest: [-0.8, 0.42, 0.0], head: [-0.14, 0.08, 0], L: { at: [0.42, 0.02, 0.78], el: [0.6, -1, -0.2], fist: 0, f: [0.2, 0.2, 1], p: [0, -1, 0.1] }, R: { at: [-0.62, 0.22, -0.66], el: [-0.6, -0.9, 0], fist: 0, f: [-0.6, 0.5, -0.7], p: [0, -1, 0] }, l: { at: [0.06, 0.4], yaw: -0.35, knee: 0.35 }, r: { at: [-0.12, -0.38], yaw: -1.15, knee: 0.2 }, sk: 0.6 };
export function skateOf(t: number, bank: number, disc = ''): Draw { const b = clamp(bank, -1, 1), u = S(t * 2.1), low = disc === 'earth' ? -0.05 : disc === 'air' ? 0.09 : 0; return { ...SKATE, h: SKATE.h + low - Math.abs(b) * 0.06 + 0.012 * S(t * 9), by: [0.06 * b, -0.06], hip: [-0.95, 0.1, 0.22 * b], chest: [-0.8 + 0.12 * u, 0.42, 0.34 * b + 0.04 * u], head: [-0.14 + 0.35 * b, 0.08, 0.06 * b], L: { ...SKATE.L, at: [0.42 + 0.2 * b, 0.02 + 0.07 * u - 0.2 * b, 0.78] }, R: { ...SKATE.R, at: [-0.62, 0.22 - 0.07 * u + 0.3 * b, -0.66] } }; }
export { hh, mh };
