// Who is about in the Fifth and in the Sixth. The Fifth works standing, with sleeves turned up, and one sees on everybody's arms what day it is. The Sixth does everything on time, and waits in between. In the frames of the basins (plan.ts), heights true.
import { type Crew, face, fem, kid, mill, old, type Person, wearing } from './folk';
import { FIVE_AT, FRAMES, GUILD, QUAY, SIX } from './plan';

const PI = Math.PI, H = PI / 2, W5 = FRAMES[4].b.wide / 2, Q5 = FRAMES[4].b.level + QUAY, W6 = FRAMES[5].b.wide / 2, Q6 = SIX.quay, DAY: [number, number] = [6, 20.5];
/** In the working clothes of a trade (people/outfits.ts), in a cloth of their own: the coat, and its bands. */
const trade = (id: string, way: number, coat: number, trim: number, o: Person['look'] = {}): Person['look'] => ({ ...face(o), dress: { id, on: [way, 0], over: coat, shawl: trim, layer: 0 } });
const vat = (coat: number, trim: number, o: Person['look'] = {}) => trade('s_vat', 0, coat, trim, o);
const P = (id: string, does: Person['does'], x: number, y: number, z: number, yaw: number, look: Person['look'], o: Partial<Person> = {}): Person => ({ id, does, x, y, z, yaw, look, hours: DAY, ...o });
/** A place on the raft beside a tub: `i` which leg of the way over the water, `q` which of the three tubs along it. */
export function tub(i: number, q: number): [x: number, z: number, yaw: number] { const R = FIVE_AT.rafts, [ax, az] = R[i], [bx, bz] = R[i + 1], t = (q + 0.5) / 3, a = Math.atan2(bx - ax, bz - az), o = (q + i) % 2 ? 1 : -1, x = o * 1.7, z = 0.3; return [ax + (bx - ax) * t + x * Math.cos(a) + z * Math.sin(a), az + (bz - az) * t - x * Math.sin(a) + z * Math.cos(a), a + o * (PI - 0.7)]; }
/** Over the water, on the rafts. */ const DECK = 0.55, raft = (id: string, i: number, q: number, look: Person['look']) => { const [x, z, yaw] = tub(i, q); return P(id, 'stir', x, Q5, z, yaw, look, { afloat: DECK }); };
/** Between these two the wet cloth is wrung: middle, and half the way from one to the other. */
export const WRING = { x: -W5 - 3.5, z: -6.6, half: 1.55 } as const;
export const BLUE: Person[] = wearing([
  // at the vats, each with a pole
  P('bl.stir1', 'stir', -W5 - 1.2, Q5, 8.38, 0, vat(0xc2553f, 0xf0dca8, { stout: 1.1 })), P('bl.stir2', 'stir', -W5 - 1.2, Q5, 17.82, PI, vat(0x4c8a86, 0xe2b04a, { ...fem })), P('bl.stir3', 'stir', W5 + 1.2, Q5, -4.38, PI, vat(0xd08a3a, 0x3f5f86, { ...fem, stout: 1.12 })), P('bl.stir4', 'stir', W5 + 1.2, Q5, 26.82, PI, vat(0x8a4d6a, 0xe6c88a)),
  // on the water
  raft('bl.raft1', 0, 1, vat(0xcf6a3c, 0xf2e2bc, { ...fem })), raft('bl.raft2', 1, 0, vat(0x3f7f6a, 0xe8cf90, { stout: 1.08 })), raft('bl.raft3', 2, 1, vat(0xb8494a, 0xf0dca8, { ...old })),
  // two who wring a sheet: one turns, one holds
  P('bl.wring1', 'haul', WRING.x, Q5, WRING.z - WRING.half, 0, vat(0xd9a13c, 0x6a3f4c, { stout: 1.16 })), P('bl.wring2', 'haul', WRING.x, Q5, WRING.z + WRING.half, PI, vat(0x3f6f9a, 0xf0dca8, { ...fem, stout: 1.1 })),
  // he goes over the water under the cloth, a dry sheet on his back; and comes back under the cloth
  P('bl.hat', 'walk', -W5, Q5, -12, H, mill(3, 0, { hat: 'cone', hatCol: 0xe2c078, stout: 1.06 }), { way: [[-W5 - 2.2, -11.4], [-W5 - 0.4, -11.9, Q5], ...FIVE_AT.rafts.map(([x, z]) => [x, z] as [number, number]), [W5 + 0.4, -28.9, Q5], [W5 + 2.2, -28.9, Q5]], pace: 1.0, rest: 7, afloat: DECK, hours: [6.5, 19.5] }),
  // whoever is done for today, or was done forty years ago
  P('bl.rest', 'sit', -W5 - 3.32, Q5, 24.1, H, vat(0x6a7f4a, 0xf0dca8, { ...fem }), { mood: 17 }), P('bl.old1', 'sit', W5 + 3.32, Q5, 9.6, -H, face({ ...old, hat: 'cone', hatCol: 0xc9a868 })), P('bl.old2', 'sit', W5 + 3.32, Q5, 8.5, -H, face({ ...old, ...fem })),
  P('bl.run1', 'walk', W5 + 3, Q5, 0, 0, face(kid), { way: [[W5 + 3.3, -1.5], [W5 + 3.0, 5.4], [W5 + 2.3, 7.4], [W5 + 2.3, 11], [W5 + 3.1, 13.2], [W5 + 3.3, 16.4]], pace: 2.9, rest: 3 }),
]);
/** The day on which the red hangs over the water (play/rinse.ts): whoever passes stands still for a moment. Two on the terrace, one at the edge of the quay, and two who only came by. */
export const RED_AT = { x: -55.3, y: Q5 + 8.05, z: 21, tall: 5, wide: 1.6 } as const, /** where she stands who comes every day */ BY_RED = { x: -57.3, y: Q5, z: 29.75 } as const, /** and where she sits otherwise */ HER_BENCH = { x: W5 + 3.32, y: Q5, z: 8.5, yaw: -H } as const;
/** Her hair is white. It is put on last: who of the crowd wears what is counted out over all of them, and one other colour would dress half the Sixth anew. */ export const HERS: Person['look'] = (p => (p.look = { ...p.look, hair: 0xb9b2ac }))(BLUE.find(p => p.id === 'bl.old2')!);
export const FIFTH: Crew = { people: BLUE, walkers: [], walks: [], frame: 5 };
/** Everybody whose arms have the colour of the day. */
export const DYED = new Set(BLUE.filter(p => p.id !== 'bl.hat').map(p => p.id));

const office = GUILD.office[0], desk = (coat: number, trim: number, o: Person['look'] = {}) => trade('s_desk', 0, coat, trim, o), oil = (coat: number, trim: number, o: Person['look'] = {}) => trade('s_oil', 1, coat, trim, o), WORKS: [number, number] = [5.5, 21];
export const HOURED: Person[] = wearing([
  // right: whoever wants something waits in a line, and the line is straight
  P('hw.line1', 'queue', W6 + 3.7, Q6, office + 1.75, PI, face({ stout: 1.12 })), P('hw.line2', 'queue', W6 + 3.7, Q6, office + 2.65, PI, face({ ...fem, ...old })), P('hw.line3', 'queue', W6 + 3.7, Q6, office + 3.55, PI, mill(2, 3, { ...fem })),
  P('hw.calls', 'count', W6 + 3.55, Q6, 25.75, -H + 0.4, desk(0x7a5f94, 0xe2b45a, { ...fem })), P('hw.turn1', 'sit', W6 + 3.62, Q6, 24.7, -H, face({ hat: 'cone', hatCol: 0xd9a03c }), { hours: [6, 21] }), P('hw.turn2', 'hunch', W6 + 3.62, Q6, 34.5, -H, face({ ...old, stout: 1.08 }), { hours: [6, 21] }),
  P('hw.sack', 'walk', W6 + 3, Q6, -30, 0, mill(3, 1, { stout: 1.14 }), { way: [[W6 + 2.9, -34.6], [W6 + 2.9, -20], [W6 + 2.9, -2], [W6 + 1.9, 2.6], [W6 + 0.9, 6.2]], pace: 1.2, rest: 5, sack: 1 }), P('hw.broom', 'sweep', W6 + 3.1, Q6, 43.0, 0.2, oil(0x5f7f8c, 0xe2b45a, { ...old })),
  // left: nobody is late, because nobody has said when
  P('hw.oil', 'sweep', -W6 - 2.8, Q6, -25.4, 0.5, oil(0x4f7f7c, 0xe0a83c, { ...fem })), P('hw.bench1', 'sit', -W6 - 3.5, Q6, 1.4, H, face({ ...old, ...fem })), P('hw.bench2', 'sit', -W6 - 3.5, Q6, 2.6, H, face({ stout: 1.14 }), { mood: 17 }), P('hw.net1', 'low', -W6 - 1.75, Q6, 26.4, -H + 0.3, mill(5, 2, { ...fem })), P('hw.net2', 'low', -W6 - 2.3, Q6, 28.3, PI + 0.2, face({ ...old })),
  P('hw.waits', 'fold', -W6 - 1.2, Q6, 46.2, H - 0.2, face({ ...fem, stout: 1.12 })),
  // on the wall to the Fifth, for whoever comes up
  P('hw.wall1', 'lean', 20.5, Q6, 77.05, 0, face({ ...fem }), { hours: [7, 22] }), P('hw.wall2', 'lean', 21.8, Q6, 77.05, 0.2, mill(0, 3), { hours: [7, 22] }),
].map(p => (p.id.startsWith('hw.turn') || p.id.startsWith('hw.wall') ? p : { ...p, hours: WORKS })));
export const SIXTH: Crew = { people: HOURED, walkers: [], walks: [], frame: 6 };
/** Whoever stands still under the red on its first day. They come last in this file: every face draws the next number, and nobody else is to look different for their sake. */
const up: Person['up'] = [RED_AT.x, RED_AT.y - 2.2, RED_AT.z];
export const LOOKERS: Person[] = [
  P('bl.up1', 'stand', -53.1, Q5, 30.1, PI, vat(0x4c7a5a, 0xe8cf90, { stout: 1.1 }), { up }), P('bl.up2', 'stand', -59.2, Q5, 30.3, PI, face({ ...kid, fem: 1 }), { up }), P('bl.up3', 'stand', -W5 - 1.3, Q5, 21.4, H, vat(0xc9853a, 0x3f5f86, { ...fem }), { up }),
  P('bl.up4', 'walk', -W5 - 3, Q5, -14, 0, mill(1, 2, { stout: 1.06 }), { way: [[-W5 - 3.1, -15.5], [-W5 - 2.9, 3], [-W5 - 1.5, 18.6]], pace: 1.15, rest: 9, up }), P('bl.up5', 'walk', -W5 - 3, Q5, 2, 0, face({ ...fem }), { way: [[-W5 - 4.6, 30], [-W5 - 3.4, 27], [-W5 - 1.4, 24.2]], pace: 1.0, rest: 11, up }),
];
