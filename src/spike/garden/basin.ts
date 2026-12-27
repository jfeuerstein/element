// The Eleventh in grey, in its own frame: x across, z along (up is minus), 0 is the water. The numbers are those of places/green.ts, so that what is learnt here holds there.
export type P2 = [x: number, z: number];
export const BED = { w: 10, d: 7, y: 0.42, under: 0.16, cut: 1.3 }, DEEP = -2.8, QUAY = 1.8, HALF = 115, LONG = 50;
/** A garden's edge, `o` metres further in. */
export const outline = (o = 0): P2[] => { const w = BED.w / 2 - o, d = BED.d / 2 - o, c = BED.cut - o * 0.41; return [[-w, -d + c], [-w + c, -d], [w - c, -d], [w, -d + c], [w, d - c], [w - c, d], [-w + c, d], [-w, d - c]]; };
const box = (x0: number, x1: number, z0: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const STAIR = { x: -64.5, wide: 3.4, n: 9, run: 0.44, rise: 0.29 }, LAND = { x0: -5.4, x1: 8.2, z0: -50, z1: -45, y: 0.5 }, OLD = { x: -60.1, z: 10.2, w: 15, d: 10.5, y: 0.95 }, ARMS = [[-10.1, -7.3], [10.1, 12.9]] as P2[], ARM = { z1: -35.5, y: 0.9 };
/** What does not move, and how high one stands on it. */
export const STILL: { p: P2[]; y: number; name: string }[] = [
  { p: box(-HALF - 9, HALF + 9, LONG, LONG + 12), y: QUAY, name: 'lower wall' }, { p: box(-HALF - 9, HALF + 9, -LONG - 9, -LONG), y: 12, name: 'upper wall' }, { p: box(-HALF - 12, -HALF, -LONG, LONG), y: QUAY, name: 'left quay' }, { p: box(HALF, HALF + 12, -LONG, LONG), y: QUAY, name: 'right quay' },
  { p: box(LAND.x0, LAND.x1, LAND.z0, LAND.z1), y: LAND.y, name: 'the landing' }, { p: (() => { const w = OLD.w / 2, d = OLD.d / 2, c = 1.8; return ([[-w, -d + c], [-w + c, -d], [w - c, -d], [w, -d + c], [w, d - c], [w - c, d], [-w + c, d], [-w, d - c]] as P2[]).map(([x, z]) => [x + OLD.x, z + OLD.z] as P2); })(), y: OLD.y, name: 'the Old Bed' },
  ...ARMS.map(([a, b], i) => ({ p: box(a, b, -LONG, ARM.z1), y: ARM.y, name: `arm ${i + 1}` })), { p: box(STAIR.x - STAIR.wide / 2, STAIR.x + STAIR.wide / 2, LONG - STAIR.n * STAIR.run, LONG), y: 0, name: 'the stair' } ];
/** Where the eight lie: the first is Miryel's, at the stair; the last has the tree on it and lies in the last gap, 17 metres wide. */
export const BEDS: [x: number, z: number, a: number][] = [[-64.5, 42.4, 0], [-46, 28, 0.35], [-27, 34, -0.5], [-33, 9, 1.2], [-12, 13, 0.2], [-36, -17, -0.3], [-6, -14, 0.75], [1.1, -32.2, 0.12]];
