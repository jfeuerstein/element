// Who is about in Breadwater, and what they are doing: people of the place at their work, each by hand, and the walks along which everybody else goes. Plain lists: places in the frame of the basin (plan.ts), heights true. `Folk` (folkshow.ts) puts them into the picture.
import type { Who } from '../../../data/cast';
import { giveHeads } from '../../../data/crowd';
import { giveDress } from '../../../data/outfits';
import { LOOKS } from './folk.data';
import type { Look } from '../../../models/people';
import type { Stance } from '../../../models/stance';
import type { Hand } from '../../../models/moves';
import { wear } from '../people/outfits';
import { B, basin, flightOf, QUAY, HATCH, WARM, X } from './plan';
const PI = Math.PI, H = PI / 2, Q = B.quay, L = (m: number) => -B.W - m, R = (m: number) => B.W + m;
/** What somebody does all day. `knead`, `haul`: a stance of two drawings that changes with the work. `walk`: along `way`, there and back, with a rest at both ends. */
export type Doing = 'stand' | 'talk' | 'sit' | 'sweep' | 'rake' | 'knead' | 'haul' | 'lean' | 'walk';
export interface Person { id: string; look: Look; x: number; y: number; z: number; /** which way they look, 0 is down the river */ yaw: number; does: Doing; /** points of a walk, and how fast */ way?: [number, number, number?][]; pace?: number; rest?: number; /** a row of `EX` in src/models/face.ts; 17 is content, with shut eyes */ mood?: number; /** stands or sits on something that goes up and down with the water: how far over it */ afloat?: number }
const skin = [0xc98d62, 0xb87a50, 0xe0b088, 0x8a5a3c, 0xd8a47a, 0xa8704a, 0xcf9668], hair = [0x2a1d1c, 0x5a3220, 0x3a2418, 0x1c1416, 0x7a3a24], coat = [0x7a5941, 0x44536b, 0x5b6e5e, 0x884f40, 0xa6803f, 0x407169, 0x664b5d, 0x707a5a, 0x4a6786, 0xa65c47];
let n = 0; const face = (o: Look = {}): Look => { n++; return { seed: n * 37 % 991 + 3, build: 'plain', skin: skin[(n * 3) % 7], hair: hair[(n * 2) % 5], coat: coat[(n * 7) % 10], trim: 0xe0cc92, scale: 0.97 + ((n * 13) % 7) * 0.011, ...o }; };
const mill = (way: number, dye: number, o: Look = {}): Look => ({ ...face(o), dress: { id: 's_mill', on: [way, dye], over: 0, shawl: 0, layer: 0 } }), fem: Look = { fem: 1, hairStyle: 'bun' }, old: Look = { age: 'elder' }, kid: Look = { age: 'child', length: 'short' };
const P = (id: string, does: Doing, x: number, y: number, z: number, yaw: number, look: Look, o: Partial<Person> = {}): Person => ({ id: 'bw.' + id, does, x, y, z, yaw, look, ...o });
/** Everybody with a task. Sela and Eda are the region's own people (`stair.sela`, `stair.eda`); their looks are filled in by whoever has them. */
export const PEOPLE: Person[] = [
  P('sela', 'stand', L(12.6), Q, 33.9, H, {}), P('eda', 'stand', L(24.4), Q, -30.4, H, {}),
  // at the ovens: two at the dough, one with a rake in the embers, one at the table with the bread, two who have done their share since four in the morning
  P('knead1', 'knead', L(14.42), Q, 26.6, H, mill(0, 1, { ...fem, stout: 1.12 })), P('knead2', 'knead', L(14.42), Q, 28.4, H, mill(1, 0)), P('ember', 'rake', L(14.3), Q, 40.7, -H, mill(1, 3, { stout: 1.12 })),
  P('eat1', 'sit', L(6.6), Q, 22.2, -H, face({ ...fem })), P('eat2', 'sit', L(8.2), Q, 23.2, H, mill(5, 2)), P('eat3', 'sit', L(8.2), Q, 27.4, H, face(old)),
  // on the bench along the Warm Wall, all with their eyes shut
  P('sun1', 'sit', L(HATCH.seat - 0.14), Q, 15.66, H + 0.08, face({ ...old, hat: 'cone', hatCol: 0xc9a868 }), { mood: 17 }), P('sun2', 'sit', L(HATCH.seat - 0.14), Q, 16.38, H - 0.06, face({ ...old, ...fem }), { mood: 17 }), P('sun3', 'sit', L(HATCH.seat - 0.14), Q, 24.3, H - 0.1, mill(2, 1, { stout: 1.1 }), { mood: 17 }), P('sun4', 'sit', L(HATCH.seat - 0.14), Q, 12.45, H, face({ ...fem }), { mood: 17 }), P('sun5', 'sit', L(HATCH.seat - 0.14), Q, 46.6, H, face({ stout: 1.12 }), { mood: 17 }),
  P('bread', 'stand', L(6.4), Q, 43.15, PI, mill(2, 0, fem)), P('greens', 'stand', L(10.8), Q, 11.65, 0, face({ ...fem, stout: 1.1 })),
  P('broom', 'sweep', L(8.6), Q, 1.4, 0.6, face(old)),
  // sacks from the barge to the ovens, and bread out to the west road
  P('sack1', 'walk', L(5.2), Q, 36, 0, mill(3, 0, { stout: 1.14 }), { way: [[L(2.6), 24], [L(2.6), 33.4], [L(5.4), 35.4], [L(12.4), 37.4], [L(14.4), 45.2]], pace: 1.15, rest: 5 }), P('sack2', 'walk', L(5.2), Q, 36, 0, mill(4, 3), { way: [[L(14.8), 37.4], [L(12.6), 34.4], [L(5.2), 33.6], [L(3), 24.4], [L(3), 12], [L(2.9), 3], [L(5.8), 0.9], [L(30), 0.6], [L(38.6), 1]], pace: 1.25, rest: 6 }),
  P('run1', 'walk', L(5), Q, 30, 0, face(kid), { way: [[L(3.2), 15], [L(2.6), 21], [L(4.6), 30.6], [L(9.4), 34], [L(12.2), 30], [L(11.8), 24.6], [L(9.2), 24.8], [L(5.4), 24.8]], pace: 3.3, rest: 2.4 }), P('run2', 'walk', L(5), Q, 30, 0, face({ ...kid, fem: 1 }), { way: [[L(4.4), 10.4], [L(3), 20.4], [L(5), 30], [L(9.2), 33.4], [L(12), 30.4], [L(12.2), 19.4], [L(9), 14.8], [L(5), 11.8]], pace: 3.2, rest: 2.6 }),
  // up on the terrace, over the roofs
  P('look1', 'sit', L(WARM.d + 0.86), B.two, 16.4, H, face({ ...fem, ...old })), P('look2', 'lean', L(WARM.d + 0.86), B.two, 36.2, H, mill(0, 2)),
  // the loading quay of the Aunts: two at the crane, one at the grain, two under sacks, one who counts
  P('haul1', 'haul', R(4.9), Q, -31.0, -H, mill(5, 3, { stout: 1.15 })), P('haul2', 'haul', R(5.9), Q, -31.2, -H, face({ stout: 1.12 })), P('grain', 'rake', R(9.3), Q, 8.6, -2.5, mill(1, 1, fem)), P('sack3', 'walk', R(6), Q, 0, 0, mill(3, 2), { way: [[R(2.9), -27.4], [R(2.6), -22], [R(2.6), -8], [R(6.6), -6.6], [R(9.4), -4.2]], pace: 1.1, rest: 5 }), P('count', 'talk', R(6.9), Q, -15.4, -1.2, face({ ...fem, ...old })),
  // at the tea place, on the wall, at the gate
  P('tea1', 'sit', R(5.7), Q, 46.1, -H, face({})), P('tea2', 'sit', R(4.1), Q, 50.3, H, face({ ...fem })), P('wall1', 'lean', -24.6, B.up, -B.L - 1.0, 0, face({ ...fem })), P('wall2', 'lean', -22.8, B.up, -B.L - 1.0, 0.25, face({})), P('gate', 'stand', 46.2, Q, 62.6, -H, face({ ...old, stout: 1.1 })), P('wait', 'sit', 36.4, Q, B.L + 1.15, 0, face({ ...fem })),
  P('fish', 'sit', -34, B.water, 38, 1.1, face(old), { afloat: -0.02 }), P('raft', 'sit', -71.2, B.water, 12.7, -H + 0.18, face({ ...fem }), { afloat: 0.06 }),
];

/** Twelve who walk about: near by they are people, further off figures of a few faces in the same colours. */
export const WALKERS: Who[] = ([mill(0, 0), face({ ...fem }), face({ stout: 1.12 }), mill(3, 1), face({ ...fem, ...old }), face({}), face(kid), mill(1, 2, fem), face({ ...old }), face({ ...fem, hat: 'cone', hatCol: 0xd8b878 }), face({ hat: 'cone', hatCol: 0xd8b878 }), face({ ...kid, fem: 1 })] as Look[]).map((look, i) => ({ id: 'bw.w' + i, name: '', role: '', look, at: [i * 3, 0] }) as Who);
/** Who has which head and wears what. Working it out takes forty milliseconds, everybody is compared with everybody: so it is done once, by `node tools/stair/looks.mjs`, and lies in folk.data.ts. This says how, for that tool and for the test. */
export function looks(): Record<string, Partial<Who['look']>> {
  const out: Record<string, Partial<Who['look']>> = {}, put = (id: string, was: Who['look'], now: Who['look']) => { const o: Record<string, unknown> = {}; for (const [k, v] of Object.entries(now)) if (v !== undefined && JSON.stringify(v) !== JSON.stringify((was as Record<string, unknown>)[k])) o[k] = v; out[id] = o as Partial<Who['look']>; };
  { const all: Who[] = PEOPLE.filter(p => p.look.skin).map(p => ({ id: p.id, name: '', role: '', look: { ...p.look, dress: undefined }, at: [p.x, p.z] }) as Who), own = new Map(PEOPLE.map(p => [p.id, p.look.dress?.on])); giveHeads(all); giveDress(all.filter(w => !own.get(w.id))); for (const w of all) { const p = PEOPLE.find(q => q.id === w.id)!, m = own.get(w.id); put(p.id, p.look, { ...(m ? wear(w.look, 's_mill', m[0], m[1]) : w.look), id: w.id }); } }
  { const own = WALKERS.map(w => w.look.dress?.on), all = WALKERS.map(w => ({ ...w, look: { ...w.look, dress: undefined } })); giveHeads(all); giveDress(all.filter((_, i) => !own[i])); all.forEach((w, i) => put(w.id, WALKERS[i].look, { ...(own[i] ? wear(w.look, 's_mill', own[i]![0], own[i]![1]) : w.look), id: w.id })); }
  return out;
}
/** As it was written, before anybody is dressed: for `looks` when the table is there already. */
export const plain = () => { for (const w of [...PEOPLE, ...WALKERS]) if (BARE.has(w.id)) w.look = BARE.get(w.id)!; };
const BARE = new Map([...PEOPLE, ...WALKERS].map(w => [w.id, w.look])); for (const w of [...PEOPLE, ...WALKERS]) if (LOOKS[w.id]) w.look = { ...w.look, ...LOOKS[w.id] };
/** Where people walk: a line of points in the frame of a basin, how high, and how many are on it. None of it crosses anything that stands there (tools/stair/walk.mjs goes along all of Breadwater's). */
export interface Walk { frame: number; y: number; at: [number, number][]; many: number }
export const WALKS: Walk[] = [
  { frame: 4, y: Q, many: 15, at: [[L(2.4), 58], [L(2.4), -46.5]] }, { frame: 4, y: Q, many: 7, at: [[L(5.2), 0.8], [L(26), 1.0], [L(38.6), 0.8]] }, { frame: 4, y: Q, many: 5, at: [[L(3), 34.6], [L(9), 34.8], [L(14.6), 34.2]] },
  { frame: 4, y: Q, many: 14, at: [[R(1.9), 58], [R(1.9), 28], [R(2.6), 20], [R(4.5), 12.6], [R(4.5), 7], [R(2.6), 2], [R(2.6), -21.8], [R(8), -25.5], [R(8), -33.5], [R(2.6), -38.6], [R(2.6), -56]] },
  { frame: 4, y: Q, many: 12, at: [[-104, B.L + 3.9], [-92, B.L + 5.6], [-77, B.L + 5.6], [-66, B.L + 2.6], [-49, B.L + 2.6], [-46, B.L + 4.4], [-34, B.L + 5.4], [-17, B.L + 5.4], [-8, B.L + 3.6], [18, B.L + 3.2], [22, B.L + 2.2], [37, B.L + 2.2], [43.4, B.L + 3.4]] }, { frame: 4, y: B.up, many: 11, at: [[-104, -B.L - 3.8], [-76, -B.L - 4.6], [-72, -B.L - 5.7], [-59, -B.L - 5.7], [-54, -B.L - 3.6], [-44, -B.L - 2.6], [-29, -B.L - 2.6], [-17, -B.L - 4.0], [-14, -B.L - 5.5], [-2, -B.L - 5.5], [4, -B.L - 3.4], [17, -B.L - 2.9], [31, -B.L - 2.7], [43.4, -B.L - 3.2]] },
  { frame: 4, y: B.two, many: 4, at: [[L(WARM.d + 1.9), 57], [L(WARM.d + 1.9), 5]] }, { frame: 4, y: B.three, many: 4, at: [[L(34.7), 57], [L(34.7), 5]] }, { frame: 4, y: B.two, many: 4, at: [[R(17.8), 57], [R(17.8), 27]] }, { frame: 4, y: B.three, many: 4, at: [[R(32.3), 57], [R(32.3), -57]] },
  ...[1, 2, 3, 5, 6, 7, 8, 9, 10, 11].flatMap(n => { const b = basin(n), y = b.level + QUAY, l = b.len / 2 - (n === 5 ? 4.6 : 3), many = { 3: 6, 5: 7, 6: 6, 7: 6 }[n] ?? 3; return ([-1, 1] as const).map(s => ({ frame: n, y, many, at: [[X(s, 2.3, b.wide), l], [X(s, 2.3, b.wide), s < 0 && n !== 4 ? Math.max(8 - l, flightOf(n + 1).foot + 1.4) /* there the Long Stair begins */ : 8 - l]] as [number, number][] })); }),
];
/** The crane on the loading quay, which two people work: how high the load hangs, 0 to 1, and how far they are through a pull. */
export const CRANE = { x: B.W - 3.2, z: -31, top: Q + 6.2, low: B.water + 1.3, high: Q + 2.9 };
export function crane(t: number): [height: number, pull: number] { const c = (t % 18) / 18, w = Math.cos(c * 2 * PI * 14); return c < 0.5 ? [Math.min(1, Math.max(0, c / 0.5 - 0.012 * Math.sin(c * 2 * PI * 14))), 0.5 - 0.5 * w] : c < 0.62 ? [1, 0.9] : c < 0.9 ? [1 - (c - 0.62) / 0.28, 0.35] : [0, 0.1]; }
/** Drawings of work: two for each, and the work goes from one to the other. Terms as in src/models/stance.ts. */
const F = (x: number, z: number, yaw: number, heel = 0, knee = 0) => ({ at: [x, z] as [number, number], yaw, heel, knee }), other = (h: Hand): Hand => ({ ...h, at: [-h.at[0], h.at[1], h.at[2]], el: [-h.el[0], h.el[1], h.el[2]], f: h.f && [-h.f[0], h.f[1], h.f[2]], p: h.p && [-h.p[0], h.p[1], h.p[2]] });
const PRESS: Hand = { at: [-0.1, -0.62, 0.62], el: [1, -0.2, -0.5], fist: 0.45, f: [-0.15, -0.35, 1], p: [0, -1, -0.3] }, FOLD: Hand = { ...PRESS, at: [-0.12, -0.6, 0.42] }, PULL: Hand = { at: [-0.22, -0.18, 0.72], el: [0.7, -0.7, -0.3], fist: 1, f: [-0.4, 0.2, 0.9], p: [-0.8, -0.4, 0] }, SILL: Hand = { at: [-0.3, -0.52, 0.56], el: [1, -0.35, 0.1], fist: 0.3, f: [-1, 0, 0.35], p: [0, -1, 0] };
export const WORK: Record<'knead' | 'haul' | 'lean', [Stance, Stance]> = {
  knead: [{ h: 0.955, by: [0, -0.05], hip: [0, 0.16, 0], chest: [0, 0.36, 0], head: [0, 0.24, 0], l: F(0.12, 0.08, 0.3), r: F(-0.12, -0.2, -0.35), arm: 24, turn: 1, L: PRESS, R: other(PRESS) }, { h: 0.965, by: [0, -0.12], hip: [0.05, 0.08, 0], chest: [0.06, 0.24, 0], head: [0, 0.3, 0], l: F(0.12, 0.08, 0.3), r: F(-0.12, -0.2, -0.35), arm: 24, turn: 1, L: FOLD, R: other({ ...FOLD, at: [-0.12, -0.56, 0.5] }) }],
  haul: [{ h: 0.93, by: [0, 0.03], hip: [0.1, 0.1, 0], chest: [0.12, 0.16, 0], head: [0, -0.34, 0], l: F(0.13, 0.3, 0.2), r: F(-0.13, -0.26, -0.6), arm: 24, turn: 1, L: { ...PULL, at: [-0.3, 0.12, 0.82] }, R: other({ ...PULL, at: [-0.26, -0.1, 0.62] }) }, { h: 0.88, by: [0, -0.2], hip: [-0.1, -0.2, 0], chest: [-0.12, -0.1, 0], head: [0, -0.2, 0], l: F(0.13, 0.3, 0.2), r: F(-0.13, -0.26, -0.6), arm: 24, turn: 1, L: { ...PULL, at: [-0.3, -0.2, 0.6] }, R: other({ ...PULL, at: [-0.26, -0.44, 0.44] }) }],
  lean: [{ h: 0.965, by: [0.04, -0.2], hip: [-0.1, 0.34, -0.1], chest: [0.08, 0.34, 0.06], head: [0.1, -0.42, 0], l: F(0.09, -0.12, 0.3), r: F(-0.14, -0.02, -0.4, 0, -0.1), arm: 24, turn: 1, L: SILL, R: other({ ...SILL, at: [-0.36, -0.5, 0.5] }) }, { h: 0.965, by: [0.04, -0.2], hip: [-0.1, 0.34, -0.1], chest: [0.1, 0.32, 0.06], head: [-0.25, -0.38, 0.05], l: F(0.09, -0.12, 0.3), r: F(-0.14, -0.02, -0.4, 0, -0.1), arm: 24, turn: 1, L: SILL, R: other({ ...SILL, at: [-0.36, -0.5, 0.5] }) }],
};
