import { clamp, lerp } from '../core/math';
import type { V3 } from './sdf';
import { mirror, type Draw, type Foot, type Hand } from './moves';

/** How each person stands when nothing is happening. One drawing each, nobody else's: one leg carries, the hip over it rides up, the shoulders tip back the other way, the head finds its own level, and the line runs through all of it so it can be read from the back as well. Terms as in moves.ts: a turn is [round to their left, over the toes, to their left]. */
export interface Stance { h: number; by: [number, number]; hip: V3; chest: V3; head: V3; l: Foot; r: Foot; /** what the arms do, see armsOf in people.ts */ arm: number; /** which side does it: 1 left, -1 right */ turn: 1 | -1; /** a hand drawn for this person alone */ L?: Hand; R?: Hand; sk?: number }
const F = (x: number, z: number, yaw: number, heel = 0, knee = 0): Foot => ({ at: [x, z], yaw, heel, knee });
const s = (by: [number, number], hip: V3, chest: V3, head: V3, l: Foot, r: Foot, arm: number, turn: 1 | -1 = 1, o: Partial<Stance> = {}): Stance => ({ h: 0.99, by, hip, chest, head, l, r, arm, turn, ...o });
export const STANCE: Record<string, Stance> = {
  /** weight on the left leg, the other foot already on its way somewhere; one hand on the hip, the other on the strap */
  hero: s([0.055, 0.02], [-0.3, -0.09, -0.17], [0.24, -0.06, 0.13], [-0.14, -0.02, -0.05], F(0.085, -0.05, 0.42), F(-0.24, 0.16, -0.55, 0, -0.1), 34),
  /** looks over a road she has just laid */
  dao: s([-0.055, 0.01], [0.24, -0.07, 0.13], [-0.14, -0.1, -0.09], [0.2, -0.03, 0.05], F(0.21, 0.2, 0.55, 0, 0.1), F(-0.09, -0.05, -0.3), 5),
  /** slouches with his ankles crossed, a hand at the clasp of the cape */
  tavik: s([0.065, 0.09], [-0.25, -0.22, -0.17], [0.22, 0.08, 0.12], [-0.2, -0.04, -0.12], F(0.055, -0.03, 0.3), F(0.17, 0.15, 0.1, 0.95, -0.2), 33),
  /** a ramrod that has been turned a little on its base; looks down along his nose */
  hanzei: s([-0.02, 0.02], [0.08, -0.05, 0.05], [-0.24, -0.11, -0.02], [-0.02, 0.15, -0.05], F(0.1, 0.07, 0.42), F(-0.08, -0.04, -0.5), 31),
  /** belly out, chin up, one heel dug in: well? */
  wick: s([-0.045, 0.03], [0.22, -0.18, 0.16], [-0.12, -0.02, -0.12], [0.1, -0.12, 0.16], F(0.23, 0.22, 0.45, -0.4), F(-0.075, -0.03, -0.25), 5),
  ruyen: s([-0.02, -0.07], [-0.12, 0.04, 0.07], [0.12, 0.25, -0.05], [0.1, -0.02, 0.05], F(0.09, 0.12, 0.25), F(-0.09, -0.06, -0.35), 17),
  /** a long S: hip back over the right leg, a pointed slipper ahead, looking over her shoulder at the boats */
  yun: s([-0.055, 0.0], [-0.36, -0.08, 0.17], [0.28, -0.08, -0.12], [0.5, -0.03, 0.03], F(0.06, 0.24, 0.05, 0.25), F(-0.07, -0.04, -0.7), 22, -1),
  /** up on the back toe to hear better, hands clasped at the breast */
  pell: s([0.045, 0.02], [0.22, 0.08, -0.12], [-0.16, 0.34, 0.1], [0.25, -0.06, 0.24], F(0.09, 0.1, 0.3), F(-0.12, -0.17, -0.3, 0.65), 29),
  /** legs apart, belly first, chin on the collar */
  zhan: s([0.045, 0.05], [0.1, -0.17, -0.08], [-0.08, -0.03, 0.08], [-0.14, 0.12, -0.04], F(0.16, -0.03, 0.5), F(-0.25, 0.13, -0.65, 0, -0.1), 15),
  /** swings on one foot with both hands behind his head and a toe drawing in the dust */
  bo: s([0.06, 0.05], [0.42, -0.16, -0.18], [-0.12, -0.06, 0.16], [-0.25, -0.1, -0.12], F(0.07, 0.0, 0.5), F(-0.16, -0.2, 0.1, 1.1), 30),
  /** forty years of rowing: both fists in the small of the back, bent backwards over them */
  ommi: s([-0.045, 0.11], [-0.12, -0.26, 0.11], [0.14, -0.26, -0.08], [0.2, -0.08, 0.08], F(0.17, 0.12, 0.5), F(-0.12, -0.05, -0.4), 26),
  /** leaning back behind his own stomach, one heel out, the goods on an open palm */
  dalt: s([-0.055, 0.02], [0.32, -0.18, 0.12], [0.06, -0.17, -0.09], [-0.12, 0.04, 0.1], F(0.15, 0.27, 0.4, -0.25), F(-0.12, -0.06, -0.55), 21),
  /** chin in hand, looking out to sea past whoever is talking */
  noro: s([0.05, 0.0], [-0.28, -0.05, -0.14], [0.32, 0.12, 0.09], [0.66, -0.06, 0.0], F(0.09, -0.04, 0.3), F(-0.18, 0.17, -0.55, 0, -0.1), 6),
  sool: s([0.06, 0.03], [0.4, -0.12, -0.18], [-0.3, -0.13, 0.14], [-0.3, -0.05, -0.14], F(0.075, -0.04, 0.55), F(-0.09, 0.2, -0.1, 0.2), 11, -1),
  /** a door that has been told not to open */
  jin: s([-0.075, 0.01], [-0.16, -0.06, 0.12], [0.22, -0.06, -0.12], [-0.08, 0.2, 0.05], F(0.3, 0.12, 0.6), F(-0.13, -0.05, -0.3), 2),
  /** heels together, staff at arm's length, as ordered in another year */
  pao: s([0, 0.01], [0, -0.05, 0], [0.04, -0.13, 0], [0, 0.1, 0], F(0.05, 0.0, 0.42), F(-0.05, 0.0, -0.42), 20, 1, { R: { at: [-0.72, -0.42, 0.42], el: [-1, -0.5, -0.4], fist: 1 } }),
  /** nearly folded in two over the stick, the other hand on his back, looking up from under */
  hesh: s([0.03, -0.12], [-0.1, 0.24, -0.07], [0.16, 0.66, 0.05], [0.12, 0.02, 0.12], F(0.09, 0.03, 0.3), F(-0.13, -0.13, -0.35, 0.3), 22, -1, { R: { at: [-0.3, -0.6, 0.66], el: [-1, -0.2, -0.5], fist: 1 } }),
  /** one hand up to the brim against the sun, a heel dug in, hip out */
  rilla: s([0.065, 0.03], [-0.32, -0.12, -0.19], [0.18, -0.04, 0.16], [0.36, -0.06, -0.04], F(0.075, -0.03, 0.35), F(-0.25, 0.19, -0.6, -0.3), 32),
  /** leans away from whatever is being shown to him */
  liang: s([-0.045, -0.01], [0.24, -0.15, 0.12], [-0.2, -0.25, -0.07], [-0.34, 0.12, 0.12], F(0.06, 0.22, 0.2), F(-0.07, -0.06, -0.6), 25),
  brakka: s([-0.085, 0.03], [0.32, -0.12, 0.21], [-0.18, -0.06, -0.18], [0.2, 0.02, 0.1], F(0.28, 0.16, 0.65, 0, 0.15), F(-0.1, -0.05, -0.2), 23),
  /** bent over somebody's sums, hands behind so as not to point */
  fen: s([0.03, -0.1], [-0.12, 0.26, -0.07], [0.14, 0.46, 0.08], [-0.16, 0.06, -0.18], F(0.07, 0.05, 0.15), F(-0.075, -0.07, -0.4), 3),
  /** half turned to run, toes in, looking back */
  tam: s([-0.035, 0.01], [0.55, 0.02, 0.1], [0.28, 0.14, -0.08], [-0.42, 0.12, 0.12], F(0.075, 0.13, -0.1), F(-0.085, -0.06, 0.35), 18),
  /** eleven days of walking, all of it in the shoulders */
  sanna: s([0.07, 0.03], [-0.22, 0.0, -0.21], [0.24, 0.32, 0.22], [-0.3, 0.32, -0.2], F(0.075, -0.02, 0.35), F(-0.17, 0.12, 0.15, 0.45, 0.25), 16),
  /** hung on his stick like a coat, one foot resting on its toes behind the other */
  dru: s([-0.09, -0.02], [0.18, 0.08, 0.12], [0.02, 0.28, -0.3], [0.12, 0.02, 0.1], F(0.0, -0.16, 0.25, 1.05), F(-0.09, 0.02, -0.3), 0, 1, { R: { at: [-0.62, -0.42, 0.42], el: [-1, -0.3, -0.5], fist: 1 } }),
  /** leans into it: fists down, one foot already forward */
  jossa: s([0.04, 0.1], [-0.24, 0.1, -0.08], [0.18, 0.12, 0.03], [0.05, -0.05, 0.0], F(0.12, 0.24, 0.25), F(-0.16, -0.15, -0.65), 24, 1, { L: { at: [0.42, -0.82, 0.16], el: [1, 0.2, -0.6], fist: 1, p: [-0.6, 0, -0.8] }, R: { at: [-0.46, -0.8, -0.12], el: [-1, 0.2, -0.6], fist: 1, p: [0.6, 0, -0.8] } }),
  /** a fist turned in the other palm while he looks at the pot and not at you */
  daro: s([0.055, 0.02], [0.22, -0.1, -0.12], [-0.24, 0.16, 0.12], [-0.3, 0.26, -0.16], F(0.12, -0.03, 0.45), F(-0.22, 0.13, -0.55, 0, -0.1), 27),
  /** a small bow that never quite ends */
  una: s([-0.035, -0.02], [0.14, 0.08, 0.12], [-0.12, 0.2, -0.08], [0.18, 0.14, 0.22], F(0.05, 0.08, -0.2, 0.35), F(-0.06, -0.03, -0.25), 4),
  /** folded over the stick, but the face goes up to the Needle */
  harl: s([0.01, -0.11], [0.1, 0.18, -0.05], [-0.06, 0.48, 0.02], [0.6, -0.32, 0.0], F(0.06, 0.05, 0.15), F(-0.075, -0.05, -0.3), 17),
  /** all elbow: asked a question he has no answer to */
  somi: s([0.07, 0.05], [-0.28, -0.14, -0.21], [0.24, 0.0, 0.24], [0.12, 0.14, 0.26], F(0.08, -0.03, 0.35), F(-0.16, 0.13, -0.45, 0, -0.1), 7),
  dobb: s([0.055, 0.05], [0.22, -0.2, -0.13], [-0.18, -0.1, 0.12], [0.12, -0.03, 0.16], F(0.12, -0.02, 0.5), F(-0.2, 0.22, -0.5, -0.28), 19) };
const SOME: Record<string, string[]> = { adult: ['yun', 'brakka', 'noro', 'sool', 'jin', 'daro', 'tavik', 'zhan', 'rilla'], teen: ['tavik', 'somi', 'hero', 'rilla'], child: ['bo', 'wick', 'tam'], elder: ['pell', 'ruyen', 'una', 'ommi'], cane: ['ruyen', 'hesh', 'dru'] };
/** The stance of this person: their own, or for a face in the crowd somebody's line with other hands, turned over for every second one. The third value says it was turned over. */
export function stanceOf(l: { who?: string; made?: boolean; seed?: number; age?: string; gear?: string }, arm: number): [Stance, number, boolean] {
  const own = l.made ? STANCE.hero : STANCE[l.who ?? '']; if (own) return [own, l.made ? own.arm : own.arm, false]; const n = l.seed ?? 0, A = SOME[l.gear === 'cane' ? 'cane' : l.age ?? 'adult'] ?? SOME.adult, q = STANCE[A[Math.floor(n * 1.37) % A.length]]; return [q, arm, l.gear !== 'cane' && Math.floor(n * 0.73) % 2 === 1];
}
/** The drawing, alive: it breathes, the weight goes slowly to and fro over the leg that carries, and the eyes come before the head. `wide` is how far a hanging arm has to keep off the coat, `k` the length of the legs. */
export function standing(st: Stance, over: boolean, t: number, br: number, k: number, wide: number, long: number, look?: number): Draw {
  const S = Math.sin, c = S(t * 0.42), e = S(t * 0.31 + 1), hang = (q: number): Hand => ({ at: [q * (0.17 + wide), -0.94, 0.07 + 0.015 * S(t * 0.9 + q)], el: [q * 0.7, 0.1, -1], fist: 0.16 }), f = (q: Foot): Foot => ({ ...q, at: [q.at[0] * k * lerp(1, 0.86, long), q.at[1] * k * lerp(1, 0.86, long)] });
  const d: Draw = { h: st.h, by: [(st.by[0] + c * 0.008) * k, (st.by[1] + e * 0.005) * k], hip: [st.hip[0], st.hip[1], st.hip[2] * (1 + 0.12 * c)], chest: [st.chest[0] + 0.03 * e, st.chest[1] - br * 1.4, st.chest[2] * (1 + 0.14 * c)], head: [look === undefined ? st.head[0] + 0.09 * S(t * 0.37) : 0, st.head[1], st.head[2]], L: st.L ?? hang(1), R: st.R ?? hang(-1), l: f(st.l), r: f(st.r), sk: st.sk ?? 0 }, q = over ? mirror(d) : d; if (look !== undefined) q.head = [clamp(look, -1.1, 1.1) + q.chest[0] * 0.15, q.head[1], q.head[2]]; return q;
}
