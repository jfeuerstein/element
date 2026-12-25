import { clamp } from '../../core/math';
import { TEETH } from './teeth';
/** The grey place, in the order one meets it: a meadow, a slot, five teeth, two streets, a ledge, and a lift back to the top. Metres; north is -z. Everything stands on air, 140 m deep. */
export interface Block { x: number; z: number; /** half its width and depth */ w: number; d: number; y0: number; y1: number; r?: number; ramp?: number; climb?: boolean; tag: 'grass' | 'rock' | 'deck' | 'house' | 'net' | 'rungs' | 'deep' | 'straw' }
/** A place where a rope can be tied: a post with a ring, 2.3 m over the feet. */
export interface Horn { n: string; x: number; y: number; z: number }
/** One starts beside the practice line and sees it from the side, as long as it is: somebody is just going over. */
export const FLOOR = -50, START = { x: 11.5, z: 17, y: 92, yaw: -Math.PI / 2 };
const A = 92, B = 90, K = 16, blocks: Block[] = [], horns: Horn[] = [], add = (tag: Block['tag'], x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, o: Partial<Block> = {}) => blocks.push({ tag, x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: (x1 - x0) / 2, d: (z1 - z0) / 2, y0, y1, ...o }), horn = (n: string, x: number, y: number, z: number) => { const h = { n, x, y, z }; horns.push(h); return h; };
// (1) the meadow and the practice line
add('grass', -60, 60, -21.3, 60, FLOOR, A); add('deck', -1.7, 1.7, 23.9, 29, A, A + 2); add('deck', -1.7, 1.7, 29, 35, A, A + 2, { ramp: A }); add('straw', -1.6, 1.6, 0.2, 4.4, A, A + 0.02);
export const PRACTICE = [horn('p0', 0, A + 2, 24.2), horn('p1', 0, A, 2.2)] as const, FRAME = [0, 2, 3];
// (2) the slot
add('deep', -60, 60, -65.7, -21.3, FLOOR, 65); add('grass', -60, 62, -90.3, -65.7, FLOOR, B); export const SLOT = [-3, 3, 9].map(x => [horn('s' + x, x, A, -21), horn('n' + x, x, B, -66)] as const);
/** Three ropes and a hook lie in the way before the slot; again behind it, for whoever ran past; and at the top of the lift, for whoever has left all of his below. */
export const COILS = [{ x: 0.6, y: A, z: -13.5 }, { x: 1.6, y: B, z: -84 }, { x: 81, y: B, z: -122 }];
// (3) five of the teeth, true to size: they go north here, and 342 m lower than at home
export const WIDE = 2.9; export const TOOTH = TEETH.map(([x, z, y], i): Horn => horn('t' + (10 - i), z + 3124, y - 342, 116 - x)); TOOTH.slice(1, 4).forEach(t => blocks.push({ tag: 'rock', x: t.x, z: t.z + WIDE - 0.3, w: WIDE, d: WIDE, r: WIDE, y0: FLOOR, y1: t.y }));
// (4) two streets of three boxes, each a little lower than the one before
add('rock', -14, 14, -256, -243, FLOOR, 20); export const HOUSES: { x: number; z: number; y: number; /** the street runs along x */ e: boolean }[] = [];
const box = (x: number, z: number, y: number, e: boolean, net: number) => { const a = 4.5, b = 3.5, h = (p: number, q: number, y0: number, y1: number, tag: Block['tag'], dx = 0, dz = 0, o = {}) => blocks.push({ tag, x: x + dx, z: z + dz, w: e ? p : q, d: e ? q : p, y0, y1, ...o }); HOUSES.push({ x, z, y, e }); h(a, b, y - 0.35, y, 'deck'); h(2.5, 1.9, y, y + 3.7, 'house'); for (const s of [-1, 1]) for (const c of [-3, 3]) h(0.5, 0.09, net, y, 'rungs', e ? c : (b + 0.1) * s, e ? (b + 0.1) * s : c, { climb: true }); return e ? [horn('h', x - a + 0.3, y, z), horn('h', x + a - 0.3, y, z)] as const : [horn('h', x, y, z + a - 0.3), horn('h', x, y, z - a + 0.3)] as const; };
const M = { x: 78, z: -250, y: 17.6 }, N = { x: 78, z: -180, y: K }, O = { x0: 66, x1: 90, z0: -138.6, z1: -128, y: K }; blocks.push({ tag: 'rock', x: M.x, z: M.z, w: 4, d: 4, r: 4, y0: FLOOR, y1: M.y }, { tag: 'rock', x: N.x, z: N.z, w: 4, d: 4, r: 4, y0: FLOOR, y1: N.y });
export const EAST = [box(28, -250, 19.4, true, 12), box(46, -250, 18.8, true, 12), box(64, -250, 18.2, true, 12)], BACK = [box(78, -232, 17.2, false, 10), box(78, -214, 16.8, false, 10), box(78, -196, 16.4, false, 10)].map(([n, s]) => [s, n] as const); /* from north to south */
export const C2 = horn('c2', 13.7, 20, -250), M1 = horn('m1', M.x - 3.7, M.y, M.z), M2 = horn('m2', M.x, M.y, M.z + 3.7), N1 = horn('n1', N.x, N.y, N.z - 3.7), N2 = horn('n2', N.x, N.y, N.z + 3.7);
add('net', 14, 74.2, -257, -243, 11.7, 12); add('net', 71, 85, -246.2, -183.8, 9.7, 10);
// (5) the ledge, three metres under a line; under it the catch net; at its end the lift
export const O1 = horn('o1', N.x, K, N2.z + 38), LEDGE = { x: N.x, z: N2.z + 19, y: K - 3 }; blocks.push({ tag: 'rock', x: LEDGE.x, z: LEDGE.z, w: 1.7, d: 1.7, r: 1.7, y0: FLOOR, y1: LEDGE.y }); add('net', 64, 92, -176.2, -138.6, 4.7, 5); add('rock', O.x0, O.x1, O.z0, O.z1, FLOOR, K);
blocks.push({ tag: 'rungs', x: 70, z: O.z0 - 0.1, w: 0.5, d: 0.09, y0: 5, y1: K, climb: true }, { tag: 'rungs', x: 76, z: O.z0 - 0.1, w: 0.5, d: 0.09, y0: 5, y1: K, climb: true }, { tag: 'rungs', x: N.x + 1.4, z: N.z + 3.85, w: 0.5, d: 0.09, y0: 5, y1: K, climb: true }); add('grass', 62, 96, -128, -65.7, FLOOR, B);
/** Lifts: a rope over a block, a stone on the other end. */
export const LIFTS = [{ x: 81, z: -129.1, y0: K, y1: B, out: [0, 1] as const, stone: 240 }, { x: 90.9, z: -134, y0: -40, y1: K, out: [-1, 0] as const, stone: 240 }];
export const STONES = [{ x: 75.6, z: -178.6 }, { x: 88, z: -131 }];
// far below: the old rope
add('rock', 90.2, 99, -141, -129, FLOOR, -40); blocks.push({ tag: 'rock', x: 95, z: -252, w: 3, d: 3, r: 3, y0: FLOOR, y1: -40 }); export const OLD = [horn('r0', 95, -40, -249.4), horn('r1', 95, -40, -140.6)] as const;
export const BLOCKS: readonly Block[] = blocks, HORNS: readonly Horn[] = horns;
/** The lines that hang there before anybody comes: name, from, to. */
export const HUNG: [string, Horn, Horn][] = [['practice', ...PRACTICE], ['slot', ...SLOT[0]], ['slot', ...SLOT[1]], ['tooth', TOOTH[0], TOOTH[1]], ['tooth', TOOTH[1], TOOTH[2]], ['street', C2, EAST[0][0]], ['street', EAST[0][1], EAST[1][0]], ['street', EAST[2][1], M1], ['street', M2, BACK[0][0]], ['street', BACK[0][1], BACK[1][0]], ['street', BACK[1][1], BACK[2][0]], ['street', BACK[2][1], N1], ['ledge', N2, O1], ['old', ...OLD]];
/** How deep the deep is. `low`: for those who do not like heights, snow lies seven metres under every rope. */
const WAY: [number, number][] = [[-90, 81], [-131, 79], [-168, 49], [-206, 23], [-243, 9]];
export function floor(x: number, z: number, low: boolean) { if (!low) return FLOOR; let y = 9; for (let i = 1; i < WAY.length; i++) if (z > WAY[i][0]) { const [a, p] = WAY[i - 1], [b, q] = WAY[i]; y = p + (q - p) * clamp((z - a) / (b - a)); break; } return y + (2 - y) * clamp((x - 34) / 26); }
/** Which way it blows (a yaw) and how hard, in steps. It is still in the meadow; between the teeth it turns every fourteen seconds; in the streets it comes from the west. */
export const TURN = 28;
export function wind(x: number, z: number, t: number, over: boolean): [number, number] { if (z > -14) return [0, 0]; if (z > -70 && x < 62) return over ? [Math.PI * 0.75, 1] : [Math.PI * 0.75, 0]; if (x < 21 && z < -70) { const p = (t % TURN) / TURN; return p < 0.42 ? [Math.PI, 1] : p < 0.5 ? [Math.PI, 0] : p < 0.92 ? [0, 1] : [0, 0]; } return [Math.PI / 2, 1]; }
