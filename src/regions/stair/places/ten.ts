// The numbers of the Tenth, in its own frame: the yard behind the gate, and the flight of steps that is the city in twelve washing tubs. Whoever plays them asks here how wide, how high and where each of them is.
import { FRAMES, QUAY, RISE, tierAt } from './plan';
const F = FRAMES[9];
export const Y10 = F.b.level + QUAY;
/** The flight: from `d` metres behind the edge of the quay up to the terrace, `z` its middle, `wide` with the lanes one walks on. Twelve treads, on each a tub, the first on the ground of the yard. */
export const STEPS = { d: 2.9, end: tierAt(1), z: 4, wide: 8.4, lane: 0.95, rise: RISE / 12, tread: (tierAt(1) - 2.9) / 12 } as const;
/** Twelve tubs, no two alike: half as wide at the rim and at the foot, how high, of what (0 staves, 1 copper, 2 fired clay, 3 stone, 4 painted staves), and two colours. The lowest is the First. */
export const TUBS: readonly { r: number; foot: number; h: number; of: 0 | 1 | 2 | 3 | 4; a: number; b: number }[] = [
  { r: 0.56, foot: 0.5, h: 0.5, of: 0, a: 0x8a6a49, b: 0x4a4644 }, { r: 0.52, foot: 0.4, h: 0.47, of: 1, a: 0xb8703f, b: 0x8c4f2c }, { r: 0.55, foot: 0.47, h: 0.5, of: 4, a: 0x3f6f8c, b: 0xd9cfae }, { r: 0.51, foot: 0.36, h: 0.52, of: 2, a: 0xa9573a, b: 0xc98a5a }, { r: 0.56, foot: 0.52, h: 0.45, of: 3, a: 0xa8a290, b: 0x8f8977 }, { r: 0.53, foot: 0.46, h: 0.52, of: 0, a: 0xb08a5c, b: 0x7a4a34 },
  { r: 0.55, foot: 0.42, h: 0.48, of: 4, a: 0xc9933a, b: 0x7a3f34 }, { r: 0.5, foot: 0.44, h: 0.5, of: 2, a: 0x4f7f6a, b: 0x86a88a }, { r: 0.54, foot: 0.5, h: 0.47, of: 0, a: 0x6e5a48, b: 0xb8703f }, { r: 0.52, foot: 0.38, h: 0.5, of: 1, a: 0x7f8f7a, b: 0x5a6a5c }, { r: 0.56, foot: 0.48, h: 0.5, of: 4, a: 0x9a4a3f, b: 0xe6d7a8 }, { r: 0.57, foot: 0.52, h: 0.54, of: 0, a: 0x9a8464, b: 0x5c5a52 }];
const X = (d: number) => -F.b.wide / 2 - d;
/** They stand in two lines, one a step to the left, the next a step to the right, so that one sees into every one of them. */
const AWAY = 0.44;
/** The foot of tub `i`, 0 to 11. */
export const tubAt = (i: number): [x: number, y: number, z: number] => [X(STEPS.d + (i + 0.5) * STEPS.tread), Y10 + i * STEPS.rise, STEPS.z + (i % 2 ? AWAY : -AWAY)];
/** Which way the chute of tub `i` points, about the upright: to the middle of the one below it. */
export const chuteAt = (i: number) => { const [x, , z] = tubAt(i), [u, , v] = tubAt(Math.max(0, i - 1)); return i ? Math.atan2(z - v, u - x) : 0; };
/** How high its water stands when it is `k` full. */
export const waterAt = (i: number, k: number) => tubAt(i)[1] + 0.07 + (TUBS[i].h - 0.13) * k;
/** The ground of the flight at `d` metres behind the edge of the quay. */
export const treadAt = (d: number) => Y10 + Math.max(0, Math.min(12, Math.floor((d - STEPS.d) / STEPS.tread))) * STEPS.rise;
export { X as X10 };
