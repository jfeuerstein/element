// Every place of the first chapter at which a person stands, a page hangs or something is asked: one table, in true metres, worked out of the plans, so it goes along when a wall is moved. `import { SPOTS } from '../places/spots'`.
// x, z where one stands, y the floor there, `face` the way he looks (0 looks down the map, +z; like `yaw` of a player). Nothing here draws or loads anything.
import { beside, BRIDGE, HUT, LOOPS, FROM, MOOR, MOUTH, NAMED, path, POSTS, STEP, TAKEN, VIEW, YOURS } from './gullet';
import { B, basin, FRAMES, GAP, HATCH, LOCK, LOCK1, ONE, QUAY, WARM, YARD } from './plan';
export interface Spot { x: number; y: number; z: number; face: number }
const P = Math.PI, H = P / 2, r1 = (v: number) => Math.round(v * 10) / 10, spot = (x: number, y: number, z: number, face = 0): Spot => ({ x: r1(x), y: r1(y), z: r1(z), face: Math.round(Math.atan2(Math.sin(face), Math.cos(face)) * 100) / 100 });
/** On the towpath, `s` metres up the river, `off` towards the water; looks up the river, plus `turn`. */
const tow = (s: number, off = 0, turn = 0) => { const q = path(s, off); return spot(q.x, q.y, q.z, q.ry + turn); };
/** In the frame of basin n: x to the right bank, z down the river; `look` 0 looks down the river, PI up it, H to the right bank. */
const inn = (n: number) => (x: number, z: number, y: number, look = 0) => { const f = FRAMES[n - 1], [X, Z] = f.out(x, z); return spot(X, y, Z, look + f.ry); };
const one = inn(1), four = inn(4), q1 = basin(1).level + QUAY, L4 = (d: number) => -B.W - d, loop = (n: number) => FROM - (n - 0.5) * STEP;
export const SPOTS = {
  // the Gullet, from the lower end up
  'gullet.landing': (() => { const q = beside(VIEW.s, VIEW.off - 1.4); return spot(q.x, VIEW.y, q.z, q.ry); })(), // a plank over the river, half way down from the road: here one sees the whole row
  ...Object.fromEntries(NAMED.map((i, n) => [`gullet.post${n + 1}`, tow(POSTS[i], 0.1, -H)])) as Record<'gullet.post1' | 'gullet.post2' | 'gullet.post3' | 'gullet.post4' | 'gullet.post5', Spot>, // the five heavy posts with names on the back
  'gullet.head': tow(loop(1) + 2.5, 0, P), // in front of the first loop: Veck, looking back along the row
  'gullet.yours': tow(loop(YOURS), 0.1), // the red band that fits you
  'gullet.tail': tow(loop(LOOPS) - 2.5, 0),
  'gullet.moor1': tow(MOOR[0], 0.6, -H), 'gullet.moor2': tow(MOOR[1], 0.6, -H), 'gullet.moor3': tow(MOOR[2], 0.6, -H), // where a barge ties up: at the start, after 300 m, under the First
  'gullet.bridge': (() => { const q = beside(BRIDGE.s, 0); return spot(q.x, (BRIDGE.a + BRIDGE.b) / 2 - BRIDGE.sag, q.z, q.ry + P); })(),
  'gullet.mouth': tow(MOUTH, -0.6, H), // the round opening in the rock, bars bent outwards
  'gullet.hut': tow(HUT.door - 1.6, -0.9, 0), // before the door
  'gullet.bench': tow(HUT.s, -0.2, -H), // the bench along its wall
  // the First
  'first.road': one(-98, 86, ONE.court, P), 'first.court': one(-98, 74, ONE.court, H), // the end of the road, and the forecourt inside its gate
  'first.kip': one(LOCK1.x0 - 4.4, 71.8, q1, H), 'first.log': one(LOCK1.x0 - 5.2, 75.6, q1, -H), // before his door, and the lock log on its post
  'first.gate': one(LOCK1.x0 - 2.6, 72.6, q1, H), // at the pegs of the lock: here one stands with the windle
  'first.below': one(-27.4, 96, 75.2, H), // on the bank of the foot pool, beside whoever waits below
  'first.thumb': one(-113.2, 52, q1, -H), 'first.soup': one(-117, 14, q1, -H), 'first.vaults': one(-108.6, 5, 78.2, -H), // the vaults are dry only at fish
  'first.yes': one(121.4, -30.7, q1, H), 'first.sheds': one(113, 0, q1, H), 'first.ilo': one(112.6, -20.8, q1, -H), 'first.yard': one(118, 58, q1, H),
  'first.stairs': one(-112.2, -46, q1, P), // the Long Stair begins
  // where the three wait: on the wall over the chamber, if they get out while they wait
  'first.wait1': one(LOCK1.x1 + LOCK1.side + 1.6, 72, q1, -H), 'first.wait2': one(LOCK1.x1 + LOCK1.side + 1.6, 74, q1, -H), 'first.wait3': one(LOCK1.x0 - 1.4, 58, q1, H),
  // the Third: her sister's shutter
  'third.quay': inn(3)(-72.4, 0, basin(3).level + QUAY, P), 'third.shutter': inn(3)(-73.6, 4, basin(3).level + QUAY, -H),
  // Breadwater
  'fourth.quay': four(-112.5, 22, B.quay, P), 'fourth.hatch': four(L4(HATCH.d - 1.3), HATCH.z, B.quay, -H), 'fourth.page': four(L4(HATCH.d - 1.3), HATCH.page, B.quay, -H), // in front of the bench, the oven wall behind him
  'fourth.bench': four(L4(HATCH.seat - 1), 25, B.quay, H), 'fourth.yard': four(L4(YARD.step[0]), YARD.step[1] - 1.5, B.two, 0), 'fourth.bakehouse': four(L4(WARM.d - 4), WARM.door, B.quay, -H),
  'fourth.gap': four(-121, GAP.z[1], B.quay, H), 'fourth.aunts': four(114, -4, B.quay, -H), 'fourth.lock': four(LOCK.x0 - 4.6, 63, B.quay, 0),
  'fourth.wall': four(0, -64, B.up, 0), // on the wall over the basin, at noon
  'fifth.shut': four(-78, -66.4, B.up, P), // before the gate that is shut until the Hour Bell rings again
} as const;
/** Everyone who still pulls, front to back: the number of the loop and where that person stands. */
export const HAULERS: { loop: number; at: Spot }[] = TAKEN.map(n => ({ loop: n, at: tow(loop(n), 0.1) }));
