// The numbers of the Tenth, in its own frame: the yard behind the gate, and the flight of steps that is the city in twelve washing tubs. Whoever plays them asks here how wide, how high and where each of them is.
import { FRAMES, QUAY, tierAt } from './plan';
const F = FRAMES[9];
export const Y10 = F.b.level + QUAY;
/** The flight: from `d` metres behind the edge of the quay up to the foot of the terrace, `z` its middle, `wide` with the lanes one walks on. Twelve treads, on each a tub, the first on the ground of the yard; the tubs grow from one to the next as the basins do, and the treads with them. */
export const STEPS = { d: 2.9, end: tierAt(1), z: 4, wide: 8.8, lane: 0.95, rise: 0.31 } as const;
/** How deep each tread is, and how far behind the edge of the quay it begins; the thirteenth number is the end. */
const T0 = 0.72, DEEP = (STEPS.end - STEPS.d - 12 * T0) / 66;
export const TREADS: readonly number[] = Array.from({ length: 13 }, (_, i) => STEPS.d + i * T0 + (DEEP * i * (i - 1)) / 2);
/** Twelve tubs, no two alike: half as wide at the rim and at the foot, how high, of what (0 staves, 1 copper, 2 fired clay, 3 stone, 4 painted staves), and two colours. The lowest is the First, 0.9 m wide; the twelfth 1.7. */
export const TUBS: readonly { r: number; foot: number; h: number; of: 0 | 1 | 2 | 3 | 4; a: number; b: number }[] = ([
  [0.88, 0, 0x8a6a49, 0x4a4644], [0.76, 1, 0xb8703f, 0x8c4f2c], [0.84, 4, 0x3f6f8c, 0xd9cfae], [0.72, 2, 0xa9573a, 0xc98a5a], [0.9, 3, 0xa8a290, 0x8f8977], [0.86, 0, 0xb08a5c, 0x7a4a34], [0.78, 4, 0xc9933a, 0x7a3f34], [0.84, 2, 0x4f7f6a, 0x86a88a], [0.88, 0, 0x6e5a48, 0xb8703f], [0.74, 1, 0x7f8f7a, 0x5a6a5c], [0.84, 4, 0x9a4a3f, 0xe6d7a8], [0.84, 0, 0x9a8464, 0x5c5a52]] as const).map(([foot, of, a, b], i) => { const r = 0.45 + (0.4 * i) / 11; return { r, foot: r * foot, h: 0.42 + 0.018 * i + (i === 5 ? 0.22 : i === 8 ? 0.25 : 0) /* these two are deep, and fall deep (game/tubs.ts) */, of, a, b }; });
const X = (d: number) => -F.b.wide / 2 - d;
/** They stand in two lines, one a step to the left, the next a step to the right, so that one sees into every one of them. */
const away = (i: number) => (i % 2 ? 1 : -1) * (0.34 + (0.18 * i) / 11);
/** The foot of tub `i`, 0 to 11. */
export const tubAt = (i: number): [x: number, y: number, z: number] => [X((TREADS[i] + TREADS[i + 1]) / 2), Y10 + i * STEPS.rise, STEPS.z + away(i)];
/** Which way the chute of tub `i` points, about the upright: to the middle of the one below it; and how far it reaches out from its rim, a hand's breadth over the rim of that one. */
export const chuteAt = (i: number) => { const [x, , z] = tubAt(i), [u, , v] = tubAt(Math.max(0, i - 1)); return i ? Math.atan2(z - v, u - x) : 0; };
export const chuteLong = (i: number) => { const [x, , z] = tubAt(i), [u, , v] = tubAt(Math.max(0, i - 1)); return i ? Math.max(0.2, Math.hypot(u - x, v - z) - TUBS[i].r - TUBS[i - 1].r + 0.18) : 0; };
/** The board of tub `i`, 1 to 10, hangs on a pole that lies in a fork beside the pipe: whoever presses down its other end on the right lane has the board up, and when he lets go it falls. Where the board is, the fork and the end of the pole, how high they are over the tread, and by how much the board goes up. */
export const LIFT = 0.24;
export const poleAt = (i: number) => { const [x, y, z] = tubAt(i), t = TUBS[i], c = chuteAt(i), a = z - (t.r + 0.01) * Math.sin(c), f = STEPS.z + 1.52 + (0.72 * i) / 11, tall = t.h > 0.7; return { x: x + (t.r + 0.01) * Math.cos(c), y, board: a, top: t.h + 0.1, fork: f, up: t.h + (tall ? 0.22 : 0.34), /* all of them reach equally far, or whoever walks along their ends catches on every one */ end: STEPS.z + 3.1 }; };
/** Where one stands to press it down, looking across the tubs. */
export const standAt = (i: number): [x: number, z: number] => { const p = poleAt(i); return [p.x, p.end + 0.4]; };
/** Beside tub `i`, on the side the other line leaves free, `o` metres from its rim: the small lamps stand there, and on the left the pipe. */
export const beside = (i: number, o: number) => STEPS.z - Math.sign(away(i)) * (Math.abs(away(i)) + TUBS[i].r + o);
/** How high its water stands when it is `k` full. Whoever plays it (0 to 1, where 0.17 is the lower edge of the slot) says `seen(k)`. */
export const seen = (k: number) => Math.min(1, 0.3 + 0.66 * k);
export const waterAt = (i: number, k: number) => tubAt(i)[1] + 0.07 + (TUBS[i].h - 0.13) * k;
/** The ground of the flight at `d` metres behind the edge of the quay. */
export const treadAt = (d: number) => { let i = 0; while (i < 11 && d >= TREADS[i + 1]) i++; return Y10 + i * STEPS.rise; };
/** The lid lies on the twelfth: how high its top is. */
export const LIDTOP = Y10 + 11 * STEPS.rise + TUBS[11].h + 0.09;
export { X as X10 };
