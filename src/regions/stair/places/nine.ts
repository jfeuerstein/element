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
/** The post with the long pole from which one fetches boat n: the first stands at the end of the jetty (in the frame of the basin), the others at the free end of the boat before it. Angles in degrees, 0 along x of that boat, 90 to z. `at`: the post; `ready`: how the pole points while it waits, end up; `lies`: whither it swings when the coin is over, and lies along the edge, clear of every hull at any time; `pull`: where one stands to haul; `side`: on which side of the tail one stands to turn it, 1 to the right of whoever looks along the pole; `from`, `to`: as far as one can walk round with it on wood. Reckoned in node (tools/haggle/reach.mjs). */
export interface Post { at: readonly [number, number]; ready: number; lies: number; pull: readonly [number, number]; side: number; from: number; to: number }
export const POSTS: readonly Post[] = [
  { at: [-44.7, 21.2], ready: -84, lies: 90, pull: [-46.6, 20.5], side: -1, from: -95, to: 60 },
  { at: [-3.5, -2.0], ready: -20, lies: -135, pull: [4.6, 0.3], side: 1, from: -128, to: 20 },
  { at: [4.8, -0.7], ready: 12, lies: -105, pull: [4.3, 1.75], side: 1, from: -102, to: 102 },
  { at: [5.2, -0.7], ready: 22, lies: -95, pull: [4.6, 1.6], side: 1, from: -108, to: 122 },
  { at: [3.7, 2.0], ready: 32, lies: 100, pull: [4.3, 0.1], side: -1, from: -20, to: 134 },
  { at: [2.6, 1.9], ready: 40, lies: 140, pull: [4.6, 1.0], side: -1, from: -20, to: 134 },
  { at: [4.0, 2.1], ready: 40, lies: 120, pull: [4.6, 0.2], side: -1, from: -20, to: 134 },
  { at: [3.8, 2.0], ready: 15, lies: 145, pull: [4.7, 0.2], side: -1, from: -20, to: 134 },
  { at: [5.2, -0.7], ready: 20, lies: -95, pull: [4.6, 1.6], side: 1, from: -108, to: 110 },
];
/** Where goods stand along the left edge of a boat, if not nearly all the way: the rest is free for whoever swings a basket. */
export const LADEN: Record<number, [from: number, to: number]> = { 0: [-2.4, 5.0], 1: [-4.7, 3.1], 2: [-4.8, 4.6], 7: [-4.8, 4.6] };
/** A place on what post n stands on, in true metres, and the true yaw of an angle there. `now` of the boat it stands on. */
export const byPost = (n: number, now: number, x: number, z: number): [x: number, z: number] => (n ? aboard(n - 1, now, x, z) : F.out(x, z));
/** How the long pole leans, in radians: end up while it waits; and when it lies, it has slid out `slid` metres, so that nothing of it is in the way behind the post, and its end rests on the water. */
export const LEAN = { wait: 0.66, slid: 1.15, lie: (n: number, post: number, out: number) => -Math.asin(((n ? DECK : 1.46) + post - 0.14) / (out + 1.15)) } as const;
export const yawOf = (n: number, now: number, deg: number) => Math.PI / 2 + (n ? berth(n - 1, now).ry : F.ry) - (deg * Math.PI) / 180;
/** The board at the near end of every boat: its middle across, and its width. While it stands, it stands on the inner side, away from whoever sells there. */
export const BOARD = { z: 1.45, wide: 0.84 } as const;
/** How far the eighth lets itself be drawn along when one hauls the seventh: both hang on one rope. */
export const ALONG = 0.5;
/** The colour of each sail; the hull has a band of it. */
export const SAILS = [0xe2b23c, 0x2f8f88, 0xb5402c, 0x4a6496, 0xee8010, 0x7c4377, 0xa9c4d0, 0x8a9438, 0xf4efe0] as const;
