import { clamp } from '../core/math';
import { between, mirror, type Draw, type Foot } from './moves';

/** Running on the wind: not steps but long leaps, two a second, and the ground is only brushed with the ball of one foot. At this speed (17 m/s) a sole that lay on the ground would slide, so none ever does: in every drawing there is air under both feet. Leaning well ahead, one leg reaching and the other left behind, the arms spread and swept back like wings. Terms as in moves.ts, drawn with the left leg leading and turned over for the other. */
const F = (at: [number, number], y: number, heel: number, yaw: number, knee?: number): Foot => ({ at, y, heel, yaw, knee });
/** Off the toe that has just let go. */
const OFF: Draw = { h: 1.02, by: [0, 0.06], hip: [-0.3, 0.44, 0.03], chest: [0.36, 0.7, 0.08], head: [0.06, 0.06, 0], L: { at: [0.66, -0.2, -0.68], el: [0.6, 0.4, -1], fist: 0.05, f: [0.7, -0.1, -0.8], p: [0, -1, 0.1] }, R: { at: [-0.5, -0.02, 0.8], el: [-1, -0.4, -0.2], fist: 0.05, f: [-0.4, 0.2, 1], p: [0.1, -1, 0.1] }, l: F([0.11, 0.46], 0.36, 0.4, 0.1, 0.2), r: F([-0.12, -0.68], 0.07, 1.35, -0.12), sk: 0.35 };
/** At the top of it, as long as the body gets. */
const LONG: Draw = { h: 1.12, by: [0, 0.04], hip: [-0.36, 0.5, 0], chest: [0.3, 0.62, -0.06], head: [0.05, -0.04, 0], L: { at: [0.74, 0.5, -0.34], el: [0.5, -0.4, -0.9], fist: 0, f: [0.9, 0.7, -0.4], p: [0, -1, 0.15] }, R: { at: [-0.84, -0.04, 0.4], el: [-0.5, -0.6, -0.8], fist: 0, f: [-0.8, 0.2, 0.7], p: [0.1, -1, 0.2] }, l: F([0.12, 0.66], 0.4, 0.2, 0.1, 0.2), r: F([-0.14, -0.74], 0.44, 1.5, -0.18), sk: 0.7 };
/** Gliding down: both arms go back, the leg behind folds. */
const SINK: Draw = { h: 1.06, by: [0, 0.03], hip: [-0.2, 0.42, 0.03], chest: [0.12, 0.6, 0.05], head: [0, 0.0, 0], L: { at: [0.76, 0.22, -0.54], el: [0.5, -0.2, -1], fist: 0, f: [0.8, 0, -0.7], p: [0, -1, 0.1] }, R: { at: [-0.8, -0.14, -0.42], el: [-0.5, -0.3, -1], fist: 0, f: [-0.8, 0.1, -0.6], p: [0, -1, 0.1] }, l: F([0.1, 0.42], 0.14, 0.15, 0.08, 0.1), r: F([-0.13, -0.54], 0.54, 1.7, -0.15, -0.1), sk: 0.95 };
/** The ball of the foot goes by a hand's breadth over the ground, the other knee already coming through. */
const BRUSH: Draw = { h: 0.97, by: [0, 0.03], hip: [0.06, 0.5, 0], chest: [-0.16, 0.84, 0], head: [0, 0.14, 0], L: { at: [0.62, -0.42, -0.64], el: [0.7, 0.1, -1], fist: 0.05, f: [0.5, -0.4, -0.9], p: [-0.2, -0.9, 0.2] }, R: { at: [-0.6, -0.36, -0.68], el: [-0.7, 0.1, -1], fist: 0.05, f: [-0.5, -0.3, -0.9], p: [0.2, -0.9, 0.2] }, l: F([0.07, -0.16], 0.05, 0.85, 0.05), r: F([-0.1, 0.08], 0.46, 1.2, -0.1, -0.1), sk: 0.6 };
const flip = [OFF, LONG, SINK, BRUSH].map(mirror), ROW = [OFF, LONG, SINK, BRUSH], AT = [0, 0.3, 0.64, 0.87, 1], ease = (x: number) => x * x * (3 - 2 * x);
/** How long one leap lasts (s). */
export const LEAP_T = 0.52;
/** `t` since the wind took hold, `lead` the leg that goes first (1 left), `bank` how hard it turns. */
export function skimOf(t: number, bank: number, lead: number): Draw {
  const n = Math.floor(t / LEAP_T), u = t / LEAP_T - n, left = n % 2 === 0 === lead > 0, row = left ? ROW : flip, i = u < AT[1] ? 0 : u < AT[2] ? 1 : u < AT[3] ? 2 : 3, d = between(row[i], i < 3 ? row[i + 1] : (left ? flip : ROW)[0], ease((u - AT[i]) / (AT[i + 1] - AT[i]))), b = clamp(bank, -1, 1);
  return { ...d, by: [d.by[0] + 0.05 * b, d.by[1]], hip: [d.hip[0], d.hip[1], d.hip[2] + 0.26 * b], chest: [d.chest[0], d.chest[1], d.chest[2] + 0.4 * b], head: [d.head[0] + 0.3 * b, d.head[1], d.head[2] + 0.06 * b], L: { ...d.L, at: [d.L.at[0], d.L.at[1] - 0.3 * b, d.L.at[2]] }, R: { ...d.R, at: [d.R.at[0], d.R.at[1] + 0.3 * b, d.R.at[2]] } };
}
