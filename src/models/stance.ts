import { clamp, lerp } from '../core/math';
import type { V3 } from './sdf';
import { between, mirror, type Draw, type Foot, type Hand } from './moves';

/** How each person stands when nothing is happening. One drawing each, nobody else's: one leg carries, the hip over it rides up, the shoulders tip back the other way, the head finds its own level, and the line runs through all of it so it can be read from the back as well. Terms as in moves.ts: a turn is [round to their left, over the toes, to their left]. */
export interface Stance { h: number; by: [number, number]; hip: V3; chest: V3; head: V3; l: Foot; r: Foot; /** what the arms do, see armsOf in people.ts */ arm: number; /** which side does it: 1 left, -1 right */ turn: 1 | -1; /** a hand drawn for this person alone */ L?: Hand; R?: Hand; sk?: number }
const F = (x: number, z: number, yaw: number, heel = 0, knee = 0): Foot => ({ at: [x, z], yaw, heel, knee });
const s = (by: [number, number], hip: V3, chest: V3, head: V3, l: Foot, r: Foot, arm: number, turn: 1 | -1 = 1, o: Partial<Stance> = {}): Stance => ({ h: 0.99, by, hip, chest, head, l, r, arm, turn, ...o });
/** Just stopped: both feet under the body, the arms hanging. Only somebody who stays for a while takes up a way of standing. */
export const PLAIN: Stance = s([0.012, 0.0], [-0.06, -0.02, -0.03], [0.05, -0.02, 0.02], [0, 0, 0], F(0.095, 0.03, 0.2), F(-0.1, -0.03, -0.24), 0);
export const STANCE: Record<string, Stance> = {
  /** weight on the left leg, the other foot already on its way somewhere; one hand on the hip, the other on the strap */
  hero: s([0.055, 0.02], [-0.3, -0.09, -0.17], [0.24, -0.06, 0.13], [-0.14, -0.02, -0.05], F(0.085, -0.05, 0.42), F(-0.24, 0.16, -0.55, 0, -0.1), 34),
  /** looks over a road she has just laid, arms folded: it will do */
  dao: s([-0.055, 0.01], [0.24, -0.07, 0.13], [-0.14, -0.1, -0.09], [0.2, -0.03, 0.05], F(0.21, 0.2, 0.55, 0, 0.1), F(-0.09, -0.05, -0.3), 2),
  /** leans back over his right heel with the other foot a stride out, one hand kept warm in the breast of his coat. Ankles are crossed only by somebody with a wall behind him */
  tavik: s([-0.065, 0.0], [0.34, -0.15, 0.16], [-0.26, -0.13, -0.13], [0.28, 0.03, 0.12], F(0.19, 0.2, 0.62, 0, 0.1), F(-0.075, -0.07, -0.42), 11, -1),
  /** upright at a picture on a wall: hands clasped behind him, one leg carries, the other foot is set out and turned away; looks down along his nose */
  hanzei: s([0.05, 0.03], [-0.16, -0.06, -0.14], [0.14, -0.16, 0.12], [-0.3, 0.17, -0.08], F(0.06, -0.03, 0.3), F(-0.15, 0.13, -0.72, 0, -0.1), 3),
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
  pao: s([0.03, 0.03], [-0.16, -0.06, -0.1], [0.08, -0.1, -0.03], [0.14, 0.07, 0.06], F(0.08, -0.05, 0.45), F(-0.17, 0.17, -0.6, 0, -0.12), 20, 1, { R: { at: [-0.86, -0.44, 0.3], el: [-1, -0.5, -0.5], fist: 1 } }),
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
/** The player and whoever walks with them, while somebody else is speaking. The weight has gone over to the other leg, the head is given to the one side or the other, and the hands have found something else to do; standing or listening, no two of the five hold themselves alike. */
export const LISTEN: Record<string, Stance> = {
  /** one hand has hold of the other elbow */
  hero: s([-0.06, 0.02], [0.3, -0.03, 0.18], [-0.2, 0.08, -0.13], [0.14, 0.02, 0.17], F(0.24, 0.14, 0.55, 0, 0.1), F(-0.085, -0.05, -0.42), 16),
  /** thumbs in the belt, chin down, the ground gets the look */
  dao: s([0.065, 0.02], [-0.26, -0.1, -0.15], [0.14, 0.02, 0.1], [-0.18, 0.2, -0.05], F(0.1, -0.04, 0.35), F(-0.25, 0.16, -0.6, 0, -0.1), 15),
  /** chin on his hand, already elsewhere */
  tavik: s([0.065, -0.02], [-0.3, -0.14, -0.17], [0.24, 0.0, 0.13], [-0.24, 0.05, -0.18], F(0.08, -0.06, 0.4), F(-0.2, 0.22, -0.5, 0, -0.1), 6),
  /** bows a little nearer from the hips, an ear turned to it, one hand kept behind him */
  hanzei: s([0.045, -0.07], [-0.14, 0.17, -0.1], [0.18, 0.32, 0.07], [0.42, -0.02, 0.2], F(0.07, 0.03, 0.3), F(-0.13, -0.17, -0.5, 0.4), 31),
  /** squats where he is, fists under his chin */
  wick: s([-0.01, -0.09], [0.12, 0.22, 0.03], [-0.1, 0.52, -0.03], [0.06, -0.2, 0.12], F(0.17, 0.1, 0.6, 0.3), F(-0.15, 0.0, -0.55, 0.55), 0, 1, { h: 0.46, L: { at: [-0.16, 0.2, 0.52], el: [0.5, -1, 0.3], fist: 0.9, f: [-0.3, 1, -0.2] }, R: { at: [0.18, 0.18, 0.54], el: [-0.5, -1, 0.3], fist: 0.9, f: [0.3, 1, -0.2] } }) };
/** What their hands do while they speak, by mood, where it is not what everybody's do (`ACT`, people.ts): she turns a fist in her palm, he offers and withdraws, he keeps one hand behind him, he cannot keep either still. */
export const SAY: Record<string, Record<number, number[]>> = {
  dao: { 0: [27, 5, 10], 1: [5, 27], 2: [12, 27, 2], 7: [1, 27, 7], 8: [27, 10] }, tavik: { 0: [9, 33, 25], 1: [33, 9, 11], 7: [33, 1, 9], 8: [9, 10] },
  hanzei: { 0: [31, 12, 3], 1: [3, 31, 9], 2: [12, 31], 7: [22, 31], 8: [31, 9] }, wick: { 0: [10, 5, 30], 1: [30, 10, 5], 5: [10, 13, 30], 7: [7, 30, 10], 8: [13, 10, 5] } };
const SOME: Record<string, string[]> = { adult: ['yun', 'brakka', 'noro', 'sool', 'jin', 'daro', 'tavik', 'zhan', 'rilla'], teen: ['tavik', 'somi', 'hero', 'rilla'], child: ['bo', 'wick', 'tam'], elder: ['pell', 'ruyen', 'una', 'ommi'], cane: ['ruyen', 'hesh', 'dru'] };
/** The stance of this person: their own, or for a face in the crowd somebody's line with other hands, turned over for every second one. The third value says it was turned over. */
export function stanceOf(l: { id?: string; as?: string; made?: boolean; seed?: number; age?: string; gear?: string }, arm: number, heed = false): [Stance, number, boolean] {
  const ear = heed ? LISTEN[l.made ? 'hero' : l.id ?? ''] : undefined; if (ear) return [ear, ear.arm, false];
  const own = l.made ? STANCE.hero : STANCE[l.as ?? l.id ?? '']; if (own) return [own, l.made ? own.arm : own.arm, false]; const n = l.seed ?? 0, A = SOME[l.gear === 'cane' ? 'cane' : l.age ?? 'adult'] ?? SOME.adult, q = STANCE[A[Math.floor(n * 1.37) % A.length]]; return [q, arm, l.gear !== 'cane' && Math.floor(n * 0.73) % 2 === 1];
}
/** What a mood does to the whole body while somebody speaks, from the feet up: how far it sinks, how far the weight goes forward, hips over the toes, chest over the toes, chest to the side, shoulders up. A chest that leans by itself looks broken at the belt. */
const FEEL: Record<number, [number, number, number, number, number, number]> = { 1: [0, 0.015, 0.03, 0.02, 0.05, 0], 2: [0, 0.035, 0.07, 0.03, 0, 0], 3: [-0.015, -0.02, -0.02, 0.17, 0.03, -0.12], 4: [-0.01, -0.02, 0, 0.15, -0.04, -0.12], 5: [0.004, 0.01, -0.05, -0.08, 0.06, 0.1], 6: [-0.012, -0.055, -0.05, -0.12, 0, 0.3], 7: [0, -0.02, -0.04, -0.02, 0.09, 0], 8: [0, 0.03, 0.07, 0.04, -0.07, 0.08], 9: [0, -0.02, -0.07, -0.13, 0.04, 0.15], 10: [-0.035, -0.055, 0.03, 0.09, 0, 0.45], 11: [-0.01, -0.01, 0.02, 0.05, 0, 0.1], 12: [-0.01, 0.055, 0.1, 0.09, 0, 0.12], 15: [0.004, 0, -0.05, -0.07, 0.05, 0], 16: [0, -0.015, -0.03, 0, 0.09, 0], 17: [0, 0, -0.02, 0, 0.03, -0.06], /* a whisper: whoever has something to say in private bends to you */ 22: [-0.005, 0.03, 0.06, 0.07, 0, 0.12], [-1]: [-0.02, -0.03, 0, 0.12, 0, -0.1] };
/** The drawing, alive: it breathes, the weight goes slowly to and fro over the leg that carries, and the eyes come before the head. `wide` is how far a hanging arm has to keep off the coat, `k` the length of the legs. */
export function standing(st: Stance, over: boolean, t: number, br: number, k: number, wide: number, long: number, look?: number, mood = 0, beat = 0): Draw {
  const S = Math.sin, c = S(t * 0.42), e = S(t * 0.31 + 1), hang = (q: number): Hand => ({ at: [q * (0.17 + wide), -0.94, 0.07 + 0.015 * S(t * 0.9 + q)], el: [q * 0.7, 0.1, -1], fist: 0.16 }), f = (q: Foot): Foot => ({ ...q, at: [q.at[0] * k * lerp(1, 0.86, long), q.at[1] * k * lerp(1, 0.86, long)] });
  const d: Draw = { h: st.h, by: [(st.by[0] + c * 0.008) * k, (st.by[1] + e * 0.005) * k], hip: [st.hip[0], st.hip[1], st.hip[2] * (1 + 0.12 * c)], chest: [st.chest[0] + 0.03 * e, st.chest[1] - br * 1.4, st.chest[2] * (1 + 0.14 * c)], head: [look === undefined ? st.head[0] + 0.09 * S(t * 0.37) : 0, st.head[1], st.head[2]], L: st.L ?? hang(1), R: st.R ?? hang(-1), l: f(st.l), r: f(st.r), sk: st.sk ?? 0 }, m = FEEL[mood]; if (mood || beat) { const w = (beat % 3 - 1) * 0.6; /* with every line the weight goes somewhere else */ if (m) { d.h += m[0]; d.by[1] += m[1] * k; d.hip[1] += m[2]; d.chest[1] += m[3]; d.chest[2] += m[4]; d.head[1] -= (m[2] + m[3]) * 0.55; d.sk = (d.sk ?? 0) + m[5]; } d.by[0] += w * 0.03 * k; d.hip[2] -= w * 0.05; d.chest[2] += w * 0.06; d.chest[0] += w * 0.1; d.head[2] -= w * 0.03; } const q = over ? mirror(d) : d; if (look !== undefined) q.head = [clamp(look, -1.1, 1.1) + q.chest[0] * 0.15, q.head[1], q.head[2]]; return q;
}

// ───────── sitting, cheering, calling out
const K = (at: [number, number], yaw: number, knee = 0, heel = 0, ay?: number): Foot => ({ at, yaw, knee, heel, ay }), T = (to: V3, el: V3, fist: number, f?: V3, p?: V3): Hand => ({ at: [0, 0, 0], to, el, fist, f, p });
/** On a bench a hand's breadth lower than the knee. First somebody old, hands folded on one knee, ankles crossed; then somebody who has walked far, leaning back on one arm with a leg stretched out; then an elbow on one knee and a fist on the other. */
const SEAT: Draw[] = [
  { h: 0.49, by: [0, 0], hip: [0.12, -0.06, 0.02], chest: [-0.1, 0.16, -0.05], head: [0.18, 0.0, 0.08], L: T([0.05, 0.56, 0.34], [1, -0.5, -0.4], 0.35, [-0.6, -0.2, 0.7], [0, -1, 0]), R: T([-0.02, 0.6, 0.31], [-1, -0.5, -0.4], 0.35, [0.6, -0.3, 0.7], [0, -1, 0]), l: K([0.01, 0.52], 0.15, 0.1), r: K([-0.05, 0.36], -0.35, -0.1, 0.35), sk: 0.9 },
  { h: 0.49, by: [0, 0.02], hip: [-0.16, -0.24, -0.04], chest: [0.12, -0.34, 0.1], head: [0.24, -0.14, -0.06], L: T([0.27, 0.44, -0.27], [0.4, 0.1, -1], 0.05, [0.5, -0.4, -0.7], [0, -1, 0]), R: T([-0.14, 0.56, 0.36], [-1, -0.2, -0.3], 0.2, [0.2, -0.4, 0.9], [0, -1, 0]), l: K([0.17, 0.74], 0.3, 0, -0.55), r: K([-0.15, 0.36], -0.4, -0.05), sk: 0.9 },
  { h: 0.49, by: [0, 0], hip: [0.1, 0.12, 0.02], chest: [-0.26, 0.5, -0.12], head: [0.12, 0.1, 0.04], L: T([0.2, 0.56, 0.33], [1, 0.5, -0.2], 1, [-0.7, -0.4, 0.4], [0, -1, 0]), R: T([-0.03, 0.72, 0.45], [-1, -0.7, 0.2], 0.25, [0.5, -0.4, 0.8], [0.2, -1, 0]), l: K([0.24, 0.4], 0.5, 0.1), r: K([-0.17, 0.5], -0.25, -0.1), sk: 0.9 }];
/** On the bare ground, for as long as it takes: one knee up with an arm on it, the other leg out, a hand behind. The coat falls open between the two. */
const LOW: Draw = { h: 0.16, by: [0, -0.05], hip: [-0.12, -0.26, -0.03], chest: [0.12, 0.02, 0.08], head: [0.02, 0.02, 0.05], L: T([0.3, 0.05, -0.32], [0.5, 0.3, -1], 0.05, [0.5, -0.4, -0.7], [0, -1, 0]), R: T([-0.11, 0.385, 0.33], [-1, -0.4, 0], 0.3, [0.35, -0.75, 0.6], [0, -0.8, -0.6]), l: K([0.2, 0.74], 0.35, 0, -0.55), r: K([-0.14, 0.4], -0.2, -0.05), sk: 0.9 };
/** elbows on the knees, chin forward, not missing a thing */
const SEE: Draw = { h: 0.49, by: [0, 0.03], hip: [0.06, 0.26, 0], chest: [-0.12, 0.8, 0.04], head: [0.06, 0.02, 0.1], L: T([0.05, 0.6, 0.62], [1, -0.6, 0.1], 0.6, [-0.8, 0.1, 0.6], [0, -0.3, -1]), R: T([-0.03, 0.57, 0.64], [-1, -0.6, 0.1], 0.9, [0.7, 0.1, 0.7], [0, -0.3, -1]), l: K([0.25, 0.4], 0.5, 0.15), r: K([-0.24, 0.27], -0.45, -0.2, 0.5), sk: 0.95 };
/** on one knee at something low, a hand on the other knee: the right hand goes along it, slowly, there and back */
const KNEEL: Draw = { h: 0.55, by: [0, 0], hip: [-0.1, 0.16, 0.02], chest: [0.16, 0.34, 0.05], head: [-0.06, 0.14, 0.04], L: T([0.17, 0.52, 0.3], [1, 0.2, -0.3], 0.3, [-0.5, -0.4, 0.7], [0, -1, 0]), R: T([-0.05, 0.62, 0.54], [-1, -0.5, -0.1], 0.6, [0.2, -0.2, 1], [0.6, -0.8, 0]), l: K([0.16, 0.34], 0.2, 0.1), r: { at: [-0.11, -0.4], yaw: -0.1, y: 0.1, heel: 1.25 }, sk: 0.7 };
/** arms folded, one boot on the other knee, leaning well back: not impressed */
const DOUBT: Draw = { h: 0.49, by: [0, 0.02], hip: [0.1, -0.16, 0.03], chest: [-0.14, -0.22, -0.06], head: [0.26, 0.06, 0.12], L: T([0.1, 0.9, 0.2], [1, -0.5, 0], 0.2), R: T([-0.1, 0.9, 0.2], [-1, -0.5, 0], 0.2), l: K([0.13, 0.42], 0.2), r: { at: [0.13, 0.3], yaw: -1.3, knee: 0.25, ay: 0.5 }, sk: 0.9 };
/** gathered, then up off the ground with a fist in the air */
const YELL: [Draw, Draw] = [{ h: 0.84, by: [-0.02, -0.02], hip: [0.2, 0.16, 0.04], chest: [0.5, 0.24, 0.08], head: [0.1, -0.06, 0], L: { at: [0.42, 0.5, 0.4], el: [1, -0.6, 0], fist: 1, p: [-0.4, 0, -1] }, R: { at: [-0.4, -0.2, 0.55], el: [-1, -0.6, -0.4], fist: 1, p: [0.4, 0, -1] }, l: { at: [0.14, 0.16], yaw: 0.35 }, r: { at: [-0.15, -0.1], yaw: -0.5 }, sk: 0 }, { h: 1.05, by: [0.02, 0.03], hip: [0.05, -0.1, -0.1], chest: [-0.35, -0.2, -0.2], head: [0.1, -0.28, -0.1], L: { at: [0.26, 0.97, 0.12], el: [1, 0, 0.3], fist: 1, p: [-0.3, 0, -1] }, R: { at: [-0.62, 0.1, 0.34], el: [-0.6, -1, -0.3], fist: 1, p: [0.5, 0, -0.8] }, l: { at: [0.12, 0.05], y: 0.06, heel: 0.9, yaw: 0.25 }, r: { at: [-0.17, 0.02], y: 0.26, heel: 0.6, yaw: -0.4 }, sk: 0.55 }];
/** one arm out at what there is to see, the other hand beside the mouth */
const CALL: Draw = { h: 0.96, by: [0.05, 0.1], hip: [0.3, 0.1, -0.06], chest: [0.55, 0.08, 0.12], head: [-0.2, -0.14, -0.06], L: { at: [0.3, 0.42, 0.36], el: [1, -0.7, -0.1], fist: 0.08, f: [-0.3, 1, 0.3], p: [-0.9, 0, 0.3] }, R: { at: [-0.42, 0.14, 0.88], el: [-0.8, -1, 0], fist: 0.05, f: [-0.3, 0.2, 1], p: [0.5, 0.8, 0] }, l: { at: [0.12, 0.26], yaw: 0.2 }, r: { at: [-0.14, -0.2], heel: 0.6, yaw: -0.4 }, sk: 0.15 };
/** a glass at the eye, the other hand under the end of it */
const GLASS: Draw = { h: 0.97, by: [0.04, 0.06], hip: [-0.45, 0.02, -0.08], chest: [-0.6, 0.02, 0.06], head: [-0.05, 0.02, 0.1], L: { at: [-0.05, 0.42, 0.86], el: [0.8, -1, 0.1], fist: 0.7, p: [-0.6, 0.6, 0] }, R: { at: [0.02, 0.44, 0.4], el: [-1, 0.0, -0.1], fist: 0.8, p: [0.4, 0, -1] }, l: { at: [0.1, 0.24], yaw: 0.1 }, r: { at: [-0.12, -0.12], yaw: -0.8 }, sk: 0.1 };
const grown = (d: Draw, k: number): Draw => ({ ...d, by: [d.by[0] * k, d.by[1] * k], L: d.L.to ? { ...d.L, to: [d.L.to[0] * k, d.L.to[1] * k, d.L.to[2] * k] } : d.L, R: d.R.to ? { ...d.R, to: [d.R.to[0] * k, d.R.to[1] * k, d.R.to[2] * k] } : d.R, l: { ...d.l, at: [d.l.at[0] * k, d.l.at[1] * k], ay: d.l.ay && d.l.ay * k }, r: { ...d.r, at: [d.r.at[0] * k, d.r.at[1] * k], ay: d.r.ay && d.r.ay * k } });
/** How one person, or one trade, sits when they have a way of their own (a region adds its people while it is open); everybody else takes one of the three above. */
export const SIT: Record<string, Draw> = {};
/** Everything a person does on the spot that is neither standing nor fighting. */
export function posed(mode: string, l: { id?: string; as?: string; made?: boolean; seed?: number; age?: string }, t: number, br: number, k: number, look?: number): Draw {
  const n = Math.floor((l.seed ?? 0) * 1.37), own = mode === 'sit' ? SIT[(l.as ?? l.id ?? '').replace(/-$/, '')] : undefined, d0 = own ?? (mode === 'cheer' ? between(YELL[0], YELL[1], Math.max(0, Math.sin(t * 5.2)) ** 0.6) : mode === 'point' ? CALL : mode === 'spy' ? GLASS : mode === 'sitlow' ? LOW : mode === 'sitlean' ? SEE : mode === 'kneel' ? { ...KNEEL, R: { ...KNEEL.R, to: [KNEEL.R.to![0], KNEEL.R.to![1] + 0.012 * Math.sin(t * 2.6 + 1), KNEEL.R.to![2] + 0.05 * Math.sin(t * 1.3)] } } : mode === 'sitfold' ? DOUBT : l.made ? SEAT[2] : l.age === 'elder' ? SEAT[0] : SEAT[1 + (n % 2)]), d = grown(d0, k);
  d.chest = [d.chest[0] + 0.02 * Math.sin(t * 0.31 + 1), d.chest[1] - br * 1.4, d.chest[2]]; d.head = [(look === undefined ? d.head[0] + 0.12 * Math.sin(t * 0.37) : clamp(look, -1.1, 1.1) + d.chest[0] * 0.15), d.head[1] + 0.03 * Math.sin(t * 0.9), d.head[2]]; return mode !== 'cheer' && mode !== 'spy' && !l.made && n % 3 === 1 && mode !== 'sitfold' && mode !== 'kneel' ? mirror(d) : d;
}
