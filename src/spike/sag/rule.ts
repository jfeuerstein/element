import { clamp } from '../../core/math';
/** The rule of the rope, and nothing else: the same numbers as `ROPE` in tools/world/folds.mjs, held together by tests/sag.test.mjs. */
export const ROPE = { reach: 38, long: 60, carried: 3, own: 0.02, kg: 0.0004, roll: 0.04, drag: 0.00055, top: 16, hand: 2.4, handUp: 1.2, tooSteep: 0.7, wind: 0.04, coat: 2, g: 21, /** what is kept from line to line, and how long the moment for it is */ keep: 12, change: 0.25, haul: 4 };
/** How deep a rope of span L hangs at a share of it, under so many kilos just there. */
export const sag = (L: number, kg: number, u = 0.5) => 4 * u * (1 - u) * L * (ROPE.own + ROPE.kg * kg);
/** The way down, as metres down for each metre along, for whoever goes along with the belly he makes. */
export const slope = (L: number, drop: number, kg: number, u: number) => drop / L + 4 * (ROPE.own + ROPE.kg * kg) * (1 - 2 * u);
/** What the slope `s`, the wind along the line (in steps, minus is in the face) and the air do to somebody at `v`. */
export const pull = (s: number, v: number, kg: number, wind: number, coat: boolean) => (ROPE.g / Math.hypot(1, s)) * (s - ROPE.roll * Math.sign(v || 1) + wind * ROPE.wind * (coat ? ROPE.coat : 1)) - ROPE.drag * (80 / kg) * ROPE.g * v * Math.abs(v) * 0.6;
/** Hand over hand, on a slope that goes down (plus) or up (minus). */
export const hand = (s: number) => (s >= 0 ? ROPE.hand : Math.max(ROPE.tooSteep, ROPE.hand * (1 + s)));
export interface End { end: 'there' | 'belly' | 'back'; t: number; v: number; top: number; at?: number; left?: number }
/** How it will end. For the curve one sees before one goes. */
export function ride(L: number, drop: number, kg = 80, wind = 0, coat = false, v0 = 2): End {
  const dt = 1 / 120; let x = 0.8, v = v0, t = 0, top = 0;
  while (t < 60) { const s = slope(L, drop, kg, x / L); v = Math.min(ROPE.top, v + pull(s, v, kg, wind, coat) * dt); x += (v / Math.hypot(1, s)) * dt; t += dt; top = Math.max(top, v); if (x >= L - 0.6) return { end: 'there', t, v, top }; if (x <= 0.7) return { end: 'back', t, v: 0, top }; if (v <= 0.05) return { end: 'belly', t, v, top, at: x, left: L - x }; }
  return { end: 'belly', t, v, top, at: x, left: L - x };
}
/** Two loads on one rope over a block: metres in a second for the lighter one, upwards. */
export const lift = (heavy: number, light: number) => (heavy <= light * 1.05 ? 0 : clamp((9 * (heavy - light)) / (heavy + light), 0.8, 5));
/** The wind knows eight ways and never a finer one: along the line, half along, across. `to` and `way` are yaws, sin is x and cos is z. */
export const along = (to: number, strength: number, way: number) => { const d = Math.abs(Math.atan2(Math.sin(to - way), Math.cos(to - way))); return strength * [1, 0.5, 0, -0.5, -1][Math.round(d / (Math.PI / 4))]; };
