// The nine boats of the Haggle as numbers, in the frame of the Seventh (FRAMES[6]): how long and wide each is, where it lies when nobody ties up to anybody (`apart`), and where it lies in the ring. Nothing here is drawn. Worked out so that apart every hull is more than 6 m from every other one, and that whoever stands on the last boat of the ring has the next one 6 to 8 m away. x, z: the middle of the hull; ry: its turn in the frame.
// A boat has a frame of its own: x from the end at which one comes aboard (-) to the end at which one leaves it (+), z to the right hand of whoever walks that way, y from the water. The ring is walked clockwise, so right is always inside: there runs the way, 1.6 m clear, from end to end (`WAY`); mast, goods and seller stand on the left, outside.
import { FRAMES } from './plan';
export type Berth = readonly [x: number, z: number, ry: number];
export interface Boat { id: string; long: number; wide: number; apart: Berth; ring: Berth; /** where one stands, on the boat before it in the ring or on the jetty, to swing the basket over */ stand: readonly [x: number, z: number]; /** how far its way in bows out to the side, so that it touches nobody */ bow?: number }
export const NINE: readonly Boat[] = [
  { id: 'hats', long: 11.2, wide: 4.6, apart: [-37.27,8.72,1.37], ring: [-41,15.82,0.68], stand: [-45.7,20.5] },
  { id: 'birds', long: 11, wide: 4.4, apart: [-49.26,5.72,1.1], ring: [-36.35,5.55,1.23], stand: [-44.73,16.76], bow: -1.5 },
  { id: 'wheels', long: 12, wide: 4.8, apart: [-38.38,-10.05,0.67], ring: [-30.03,-4.85,0.85], stand: [-36.27,0.81] },
  { id: 'doors', long: 10.4, wide: 4.6, apart: [-21.5,-19.08,0.02], ring: [-20.65,-12.14,0.46], stand: [-27.93,-9.8] },
  { id: 'oranges', long: 11.6, wide: 4.4, apart: [-2.82,-15.23,-0.48], ring: [-9.35,-15.08,0.08], stand: [-16.18,-12.59] },
  { id: 'signs', long: 11.6, wide: 4.8, apart: [-3.46,0.07,-1.1], ring: [-4.11,-6.47,-1.81], stand: [-5.34,-13.89] },
  { id: 'fish', long: 11, wide: 4.6, apart: [-14.46,10.13,-2.29], ring: [-9.28,4.33,-2.22], stand: [-6.92,-2.11] },
  { id: 'ends', long: 12, wide: 4.4, apart: [-22.32,2.86,-2.29], ring: [-18.57,12.18,-2.63], stand: [-11.58,4.72], bow: 0.75 },
  { id: 'change', long: 11, wide: 4.6, apart: [-29.53,23.91,3.01], ring: [-30.17,15.87,-3.04], stand: [-22.29,15.99] },
];
/** The deck over the water; the middle of the way and half its width; where the seller stands and where he looks (0: along x to the end where one leaves). */
export const DECK = 0.8, WAY = { z: 1.15, half: 0.8 } as const, SELLER = { x: 0.9, z: -0.15, yaw: 2.5 } as const;
/** The jetty at which one comes in: its end is cut off slantwise, from (x1, z0) to (x2, z1), as the first boat lies before it; the gate tower of the Eighth, which stands in the water before the upper wall, with the stair inside; and its bridge: the middle of its hinge, how long and wide it is. Up, it is the door of the tower; down, it lies on the free end of the fifth boat. */
export const JETTY = { x0: -60, x1: -46.25, x2: -43.35, z0: 18.7, z1: 22.3 } as const, TOWER = { x0: -6.4, x1: 3, z0: -29.4, z1: -22.4 } as const, BRIDGE = { x: -4.95, y: 132.6, z: -22.4, long: 5.9, wide: 2.2 } as const;
/** The cord before the jetty: its post, how high it is tied and how long it is; where she sits who has its other end round her wrist, and looks along `yaw`. */
export const TIE = { x: -60.3, z: 18.55, y: 1.0, long: 4.25, seat: [-60.95, 23.15], yaw: -2.0 } as const;
/** Where the five doors stand that are for sale on the fourth boat: along x of the boat, their faces at z -1.7. */
export const SALE = [-4.4, -3.08, -1.76, 0.66, 1.98] as const;
const F = FRAMES[6], turn = (a: number, b: number, t: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
/** The hull in true metres, `now` 0 apart and 1 in the ring. */
export function berth(i: number, now: number): { x: number; z: number; ry: number } { const { apart: a, ring: b, bow = 0 } = NINE[i], u = b[0] - a[0], v = b[1] - a[1], s = (bow * Math.sin(Math.PI * now)) / Math.hypot(u, v), [x, z] = F.out(a[0] + u * now - v * s, a[1] + v * now + u * s); return { x, z, ry: F.ry + turn(a[2], b[2], now) }; }
/** A point aboard, in true metres. */
export function aboard(i: number, now: number, x: number, z: number): [x: number, z: number] { const q = berth(i, now), c = Math.cos(q.ry), s = Math.sin(q.ry); return [q.x + x * c + z * s, q.z - x * s + z * c]; }
/** The true yaw of somebody aboard who looks along `yaw` in the frame of the boat (SELLER). */
export const facing = (i: number, now: number, yaw: number) => berth(i, now).ry + Math.PI / 2 - yaw;
/** The colour of each sail; the hull has a band of it. */
export const SAILS = [0xe2b23c, 0x2f8f88, 0xb5402c, 0x4a6496, 0xee8010, 0x7c4377, 0xa9c4d0, 0x8a9438, 0xf4efe0] as const;
