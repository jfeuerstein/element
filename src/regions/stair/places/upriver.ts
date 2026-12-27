// Who is about in the Seventh, the Eighth and the Ninth. In the frames of the basins (plan.ts), heights true; whoever stands on a boat is written where that boat lies apart.
import { type Crew, faces, fem, kid, mill as baker, old, type Person, wearing } from './folk';
import { aboard, DECK, facing, NINE, SELLER, TIE } from './nine';
import { BATH, FRAMES, MILK, NURSE, QUAY } from './plan';
import { LIDTOP, STEPS, treadAt, tubAt, X10, Y10 } from './ten';

const face = faces(500), mill = (way: number, dye: number, o: Person['look'] = {}) => baker(way, dye, o, face);
const PI = Math.PI, F7 = FRAMES[6], P = (id: string, does: Person['does'], x: number, y: number, z: number, yaw: number, look: Person['look'], o: Partial<Person> = {}): Person => ({ id, does, x, y, z, yaw, look, hours: [6, 20.5], ...o });
/** Aboard boat `i`, at x, z of the boat, looking along `yaw` (0: to the end where one leaves). */
export function on(i: number, now: number, x: number, z: number, yaw: number): [x: number, z: number, yaw: number] { const [u, v] = F7.into(...aboard(i, now, x, z)); return [u, v, facing(i, now, yaw) - F7.ry]; }
const deck = (id: string, does: Person['does'], i: number, x: number, z: number, yaw: number, look: Person['look'], o: Partial<Person> = {}) => { const [u, v, w] = on(i, 0, x, z, yaw); return P(id, does, u, F7.b.level + DECK, v, w, look, { afloat: DECK, aboard: [i, x, z, yaw], ...o }); };
const robe = (coat: number, trim: number, o: Person['look'] = {}, id = 's_desk'): Person['look'] => ({ ...face(o), dress: { id, on: [0, 0], over: coat, shawl: trim, layer: 0 } });
const sells = (n: number, does: Person['does'], look: Person['look']) => deck('hg.' + NINE[n].id, does, n, SELLER.x, SELLER.z, SELLER.yaw, look);
export const HAGGLERS: Person[] = wearing([
  sells(0, 'offer', robe(0x4f7f6a, 0xf0dca8, { ...fem, hat: 'cone', hatCol: 0xe2b23c }, 's_vat')), sells(1, 'talk', robe(0xc9a03c, 0x2f6f6a, { ...old })), sells(2, 'fold', robe(0x3f6f8c, 0xe2b04a, { stout: 1.2 }, 's_vat')), sells(3, 'lean', robe(0xb8653a, 0xf0dca8, { ...fem, stout: 1.1 })), sells(4, 'offer', robe(0x3f7f5a, 0xf2e2bc, { ...fem }, 's_vat')), sells(5, 'talk', robe(0xd9b04a, 0x5a3f64, { ...old, ...fem })), sells(6, 'count', robe(0xb8494a, 0xe8dcc0, { stout: 1.12 }, 's_vat')), sells(7, 'haul', robe(0x7a5f94, 0xe6c88a, {})), sells(8, 'count', robe(0x35608c, 0xe9c04a, { ...fem, ...old })),
  // whoever wants something, and has been told a price
  deck('hg.buys1', 'stand', 0, -1.2, 1.1, -PI / 2 + 0.5, face({ ...fem })), deck('hg.buys2', 'fold', 2, 2.6, 1.2, PI / 2 + 0.6, mill(1, 1)), deck('hg.buys3', 'offer', 4, -2.6, 0.9, 0.7, face({ ...old, hat: 'cone', hatCol: 0xc9a868 })), deck('hg.buys4', 'stand', 7, 3.2, 1.2, 2.4, mill(3, 2, { ...fem })), deck('hg.kid', 'stand', 1, -2.2, 1.0, PI / 2 + 0.2, face(kid)),
]);
export const SEVENTH: Crew = { people: HAGGLERS, walkers: [], walks: [], frame: 7 };

const F8 = FRAMES[7], Q8 = F8.b.level + QUAY, V = BATH, TINTS = [0xa9c6dc, 0xa3cdc4, 0xbcc2e4, 0xb3d2b4, 0xcdbfe0], EDGES = [0x7fa8a0, 0xb5654a, 0x6d7a9a, 0xc9953f, 0x7a5f7e];
/** Whoever sits in the bath: in a long shirt that is shut at the neck, with sleeves to the wrists. Nobody goes in without one, and nobody is drawn without one. */
const shirt = (n: number, o: Person['look'] = {}): Person['look'] => robe(TINTS[n % 5], EDGES[n % 5], o);
const bathes = (n: number, a: number, r: number, does: Person['does'], o: Person['look'] = {}, up = 0, turn = 0) => P('sw.in' + n, does, V.x + Math.sin(a) * r, V.water - 0.86 + up, V.z + Math.cos(a) * r, a + PI + turn, shirt(n, o), { mood: n % 2 ? 17 : undefined, hours: [5, 23], dim: true });
export const SOFTLY: Person[] = wearing([
  bathes(0, 0.3, 7.25, 'sit', { ...fem }), bathes(1, 0.62, 7.25, 'sit', { ...old }), bathes(2, 1.5, 7.25, 'sit', { stout: 1.2 }), bathes(3, 2.25, 7.25, 'sit', { ...fem, ...old }), bathes(4, 2.55, 7.25, 'sit', { ...fem }), bathes(5, 3.5, 7.25, 'sit', {}), bathes(6, 4.3, 7.25, 'sit', { ...old, stout: 1.1 }), bathes(7, 5.1, 7.25, 'sit', { ...fem }), bathes(8, 5.4, 7.25, 'sit', { ...fem, stout: 1.15 }), bathes(9, 1.05, 4.6, 'sit', { ...fem }, 0, 1.9), bathes(10, 1.4, 3.2, 'sit', {}, 0, -1.4), bathes(12, 0.02, 5.6, 'sit', { ...fem, ...old }, 0, 2.2), bathes(13, -0.24, 5.0, 'sit', { stout: 1.1 }, 0, -1.2), bathes(14, 3.85, 5.2, 'sit', { ...fem }, 0, 0.8), bathes(15, 2.9, 4.4, 'sit', { ...old }, 0, -0.9),
  // whoever is still dry: at the rope, with towels, on the felt
  /* the big one in grey at the rope (`NURSE`) is Hask, and walks by himself (play/bath.ts); this line only keeps his place in the row, or everybody after him would get another face. And whoever folds */ P('sw.hask', 'heave', NURSE.him[0], Q8, NURSE.him[1], 0, robe(0x8b8f8c, 0xb4b1a6, { stout: 1.3, build: 'barrel', scale: 1.1 }, 's_vat'), { hours: [NURSE.hours[0], NURSE.hours[1]] }), P('sw.towel', 'fold', NURSE.folds[0], Q8, NURSE.folds[1], -PI / 2, robe(0xb9826a, 0xe9e2cd, { ...fem }, 's_vat')), P('sw.waits', 'queue', V.x - 5.6, Q8, V.z + 9.4, 2.6, shirt(11, { ...old })),
]);
export const EIGHTH: Crew = { people: SOFTLY, walkers: [], walks: [], frame: 8 };

const F9 = FRAMES[8], Q9 = F9.b.level + QUAY, M = MILK, X9 = (d: number) => -F9.b.wide / 2 - d, vat = (coat: number, trim: number, o: Person['look'] = {}) => robe(coat, trim, o, 's_vat');
export const PAPERERS: Person[] = wearing([
  // sheets go up wet and come down dry
  P('pw.carry1', 'walk', X9(2), Q9, 20, 0, vat(0x5f8c84, 0xf0dca8, { ...fem }), { way: [[X9(5.6), 24.6], [X9(5.4), 14], [X9(5.4), 9.8]], pace: 1.1, rest: 5, sack: 1 }), P('pw.carry2', 'walk', X9(1.6), Q9, -6, 0, vat(0xc78a3c, 0x35608c, { stout: 1.12 }), { way: [[X9(1.7), -15], [X9(1.7), 6], [X9(1.7), 27]], pace: 1.15, rest: 4 }),
  P('pw.hang1', 'offer', X9(M.hill + 0.6), Q9 + M.floor, 27.4, PI / 2 - 0.4, vat(0xb8553f, 0xe8dcc0, { ...fem })), P('pw.hang2', 'offer', X9(-M.deep - 0.2), Q9 + M.floor, 11.6, -PI / 2, vat(0x6d7f4c, 0xf0dca8)), P('pw.hang3', 'haul', X9(-1.4), Q9 + M.floor, -1.5, 0.4, vat(0x7a5f94, 0xe6c88a, { ...fem })),
  // in the street
  P('pw.rinse', 'low', X9(4.6), Q9, 13.4, PI / 2, vat(0x4c7a9a, 0xe2b04a, { ...old, ...fem })), P('pw.stir', 'stir', X9(M.hill + 0.6), Q9, M.stamper + 1.5, -PI / 2, vat(0xd0a04a, 0x6a3f4c, { stout: 1.15 })), P('pw.talk1', 'talk', X9(1.5), Q9, 16.6, 2.4, face({ ...old })), P('pw.talk2', 'fold', X9(0.9), Q9, 15.6, -0.6, face({ ...fem, stout: 1.1 })), P('pw.sweeps', 'sweep', X9(5.7), Q9, -9.6, PI / 2, vat(0xa8703f, 0xe9e2cd, { ...old })), P('pw.kid', 'walk', X9(2.4), Q9, 0, 0, face(kid), { way: [[X9(2.1), -4], [X9(2.3), 8], [X9(2.0), 19.5]], pace: 2.7, rest: 3 }),
]);
export const NINTH: Crew = { people: PAPERERS, walkers: [], walks: [], frame: 9 };

// Whoever was added later stands last, or the faces of all who follow would change.
/** She who has the end of the cord round her wrist: a better hat than coat. */
HAGGLERS.push(...wearing([P('hg.cord', 'sit', TIE.seat[0], F7.b.level + QUAY, TIE.seat[1], TIE.yaw, robe(0x8a7f70, 0xa89c88, { ...fem, ...old, hat: 'cone', hatCol: 0xd23c2c }))]));

/** Forty children in one row, by size, up the lane beside the tubs, and at the end of it the forty-first, who is sixty. The smallest reaches to one's knee. Each has a face and clothes of its own, and always the same. */
export const lane = (d: number) => treadAt(d) - 0.03;
/** Three of them have been practising for longer than their legs could stand it. */ const SITTING = [8, 19, 29];
const pupil = (i: number): Person['look'] => { const t = i / 39, fem2 = (i * 7) % 5 < 2; return i < 31 ? { ...face({ ...kid, ...(fem2 ? { fem: 1 } : {}) }), scale: 0.74 + 0.4 * (i / 30) } : { ...face({ age: 'teen', length: 'short', ...(fem2 ? { fem: 1, hairStyle: 'bun' } : {}) }), scale: 0.86 + 0.14 * ((i - 31) / 8) * (t > 0 ? 1 : 0) }; };
export const PUPILS: Person[] = wearing([
  ...Array.from({ length: 40 }, (_, i) => { const d = 0.9 + i * 0.385; return P('tf.k' + i, SITTING.includes(i) ? 'low' : 'stand', X10(d), lane(d), STEPS.z - STEPS.wide / 2 + STEPS.lane / 2 + 0.05 * Math.sin(i * 2.3), 0.35 + 0.25 * Math.sin(i * 1.7), pupil(i), { hours: [16.5, 23.5] }); }),
  P('tf.sixty', 'stand', X10(0.9 + 40.4 * 0.385), lane(0.9 + 40.4 * 0.385), STEPS.z - STEPS.wide / 2 + STEPS.lane / 2, 0.3, robe(0x7a6a4c, 0xe6c88a, { ...old, stout: 1.1 }), { hours: [16.5, 23.5] }),
  P('tf.wet', 'low', X10(2.0), Y10 - 0.03, STEPS.z + 1.5, 2.6, vat(0x3f6f8c, 0xf0dca8, { stout: 1.06 }), { hours: [6, 23.5] }),
  /* the one who sits on the lid, so that nobody lifts it */ P('tf.lid', 'sit', tubAt(11)[0] + 0.3, LIDTOP - 0.33, tubAt(11)[2], PI / 2 + 0.15, { ...face({ ...kid, fem: 1 }), scale: 0.92 }, { hours: [16.5, 23.5] }),
]);
export const TENTH: Crew = { task: 36, people: PUPILS, walkers: [], walks: [], frame: 10 };

const F11 = FRAMES[10], BEDTOP = 0.52, WALKS = 0.42;
/** On garden `i` of the Eleventh (places/green.ts), at x, z of it. Where the garden is says whoever moves it, so the place written here is only where it lies in the morning. `high`: on the earth in the middle, a hand over the boards. */
const grows = (id: string, does: Person['does'], i: number, x: number, z: number, yaw: number, look: Person['look'], o: Partial<Person> = {}, high = false) => P(id, does, [-64, -45, -26, 6, 18, -37, -12, -31][i] + x, F11.b.level + (high ? BEDTOP : WALKS), [42, 27, 33, -30, -36, -19, -32, 7][i] + z, yaw, look, { afloat: high ? BEDTOP : WALKS, aboard: [i, x, z, yaw], hours: [4.5, 21.5], ...o });
/** One on every garden, three under the pear, and on Miryel's a young man in a guild coat, who is careful not to look at the water. */
export const GARDENERS: Person[] = wearing([
  grows('gl.guild', 'stand', 0, -3.62, -2.12, 0.95, robe(0x3b4a63, 0xe3c873, { build: 'slight' }, 's_desk'), {}, true),
  grows('gl.pear1', 'low', 3, 1.75, 0.95, 0.75, vat(0x7d8f4a, 0xf0dca8, { ...kid, fem: 1, scale: 0.94 }), {}, true), grows('gl.pear2', 'low', 3, 1.7, -0.95, 2.35, vat(0xb9743c, 0x35608c, { ...fem }), {}, true), grows('gl.pear3', 'low', 3, -0.75, -1.2, -2.7, vat(0x5f7f86, 0xe6c88a, { ...old, stout: 1.1 }), {}, true),
  grows('gl.cabbage', 'rake', 1, 1.2, 3.02, PI, vat(0x4f7f6a, 0xf0dca8, { ...fem, stout: 1.12 })), grows('gl.hens', 'stand', 2, 2.5, 3.0, -2.6, vat(0xc9a03c, 0x7a3f34, { ...kid })), grows('gl.pumpkin', 'offer', 4, -2.4, 3.0, PI, vat(0xb8553f, 0xe8dcc0, { ...old })), grows('gl.bees', 'count', 5, -0.8, -3.0, 0, vat(0x6b6f9a, 0xe6c88a, { ...fem, ...old })), grows('gl.sun', 'sweep', 6, 0.6, 3.0, PI, vat(0x35706f, 0xe9c04a, {})), grows('gl.chair', 'sit', 7, -0.4, 0.02, PI / 2, vat(0x8a7f70, 0xc8523a, { ...fem, ...old, stout: 1.15 }), {}, true),
]);
export const ELEVENTH: Crew = { people: GARDENERS, walkers: [], walks: [], frame: 11 };
