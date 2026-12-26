// Where the water of Twelvelock stands and where it comes down: rectangles and sills, in the frames of the basins (plan.ts), worked out from their numbers alone. Whoever keeps the water (city.ts of the places) hands them to the engine.
import type { Pool as Sheet } from '../../../world/waters';
import type { Weir } from '../../../render/weirs';
import { B, basin, BASINS, FRAMES, LOCK, LOCK1, MILLS, ONE, THICK, WEIR, WEIR1 } from './plan';
/** The level of a basin and of the chamber of a lock, by the names the engine knows them under. `b0` is the river at the foot of the First. */
export const levelOf = (n: number) => 'stair.b' + n, chamberOf = (n: number) => 'stair.c' + n, /** the river below the First */ FOOT = 74;
/** A sheet of water: a rectangle in the frame of a basin, and whose level it has: a basin, or the chamber that stands in it. */
export interface Pool { of: number; chamber?: boolean; frame: number; x0: number; x1: number; z0: number; z1: number }
/** Where the weir of a basin's lower wall lies, and how wide it is. */
export const weirOf = (n: number) => { if (n === 4) return { x0: WEIR.low.x0, x1: WEIR.low.x0 + WEIR.low.bays * 8 }; if (n === 5) return { x0: WEIR.up.x0, x1: WEIR.up.x0 + WEIR.up.bays * 8 }; if (n === 1) return { x0: WEIR1.x0, x1: WEIR1.x0 + WEIR1.bays * 8 }; if (n === 8) return { x0: -57, x1: -9 }; /* beside it stands the tower with the stair out of the Seventh */ const w = basin(n).wide, b = Math.round((w * (n === 12 ? 0.62 : 0.4)) / 8) * 8, x0 = -w / 2 + 14 + (n % 3) * 4; return { x0, x1: x0 + b }; };
export const POOLS: Pool[] = [
  { of: 4, frame: 4, x0: -B.W, x1: LOCK.x0 - LOCK.side, z0: -B.L, z1: B.L }, { of: 4, frame: 4, x0: LOCK.x0 - LOCK.side, x1: LOCK.x1 + LOCK.side, z0: -B.L, z1: 35.5 }, { of: 4, frame: 4, x0: LOCK.x1 + LOCK.side, x1: B.W, z0: -B.L, z1: B.L }, { of: 4, chamber: true, frame: 4, x0: LOCK.x0, x1: LOCK.x1, z0: 35.5, z1: 65.5 }, { of: 5, chamber: true, frame: 4, x0: LOCK.x0, x1: LOCK.x1, z0: -92.5, z1: -62.5 }, { of: 3, frame: 4, x0: LOCK.x0, x1: LOCK.x1, z0: 65.5, z1: 70 }, { of: 4, frame: 4, x0: LOCK.x0, x1: LOCK.x1, z0: -62.5, z1: -B.L },
  // the First: beside its lock and before it, the chamber, a step of the foot pool in front of the gate, and what stands in the Underquay
  { of: 1, frame: 1, x0: -110, x1: LOCK1.x0 - LOCK1.side, z0: -72, z1: 70.5 }, { of: 1, frame: 1, x0: LOCK1.x0 - LOCK1.side, x1: LOCK1.x1 + LOCK1.side, z0: -72, z1: 45.5 }, { of: 1, frame: 1, x0: LOCK1.x1 + LOCK1.side, x1: 110, z0: -72, z1: 70.5 }, { of: 1, chamber: true, frame: 1, x0: LOCK1.x0, x1: LOCK1.x1, z0: 45.5, z1: 75.5 }, { of: 0, frame: 1, x0: LOCK1.x0, x1: LOCK1.x1, z0: 75.5, z1: 78.4 }, { of: 1, frame: 1, x0: -117, x1: -110, z0: ONE.cave[0], z1: ONE.cave[1] },
  ...BASINS.flatMap(({ n, wide, len }): Pool[] => { const w = wide / 2, L = len / 2; if (n === 1 || n === 4 || n === 12) return []; if (n === 5) return [{ of: 5, frame: 5, x0: -w, x1: w, z0: -L - 1, z1: L - 25.2 }, { of: 5, frame: 5, x0: -w, x1: LOCK.x0 - LOCK.side + 0.4, z0: L - 25.2, z1: L + 0.6 }, { of: 5, frame: 5, x0: LOCK.x1 + LOCK.side - 0.2, x1: w, z0: L - 25.2, z1: L + 0.6 }]; return [{ of: n, frame: n, x0: -w, x1: w, z0: -L - (n === 3 ? 1 : 2), z1: L + (n === 3 ? 0 : 0.5) }]; }),
];
/** The same as the engine takes it. */
export const sheets = (): Sheet[] => POOLS.map(p => { const f = FRAMES[p.frame - 1], [x, z] = f.out((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2); return { of: p.chamber ? chamberOf(p.of) : levelOf(p.of), x, z, ry: f.ry, hw: (p.x1 - p.x0) / 2, hd: (p.z1 - p.z0) / 2, first: p.chamber }; });
/** Eleven weirs, one from each basin that has water into the next, and the six spouts over the mills. */
export function weirs(): Weir[] {
  const fall = (frame: number, x0: number, x1: number, z: number, y: number, from: number, spout = false): Weir => ({ a: FRAMES[frame - 1].out(x0, z), b: FRAMES[frame - 1].out(x1, z), y, from: levelOf(from), into: levelOf(from - 1), still: from > 1 ? basin(from - 1).level : FOOT, spout });
  return [...BASINS.filter(b => b.n < 12).map(({ n, len, level }) => { const { x0, x1 } = weirOf(n); return n === 4 ? fall(4, x0, x1, B.L + THICK, B.quay - 2.3, 4) : n === 5 ? fall(4, x0, x1, -B.L, B.up - 2.3, 5) : fall(n, x0, x1, len / 2 + THICK, level - 0.5, n); }), ...MILLS.map(x => fall(4, x - 0.9, x + 0.9, B.L + THICK, 105.5, 4, true))];
}
