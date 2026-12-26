import type { GroundData, Road, Sheet, Stamp } from '../../world/contract';
import type { Site } from '../../world/layout';
import { STAIR } from '../../world/wilds';
import { RELIEF } from './relief.data';

/**
 * The ground of the Stair Country, out of the tables of docs/world/stair-country.md, section 1: one river, the Race beside the city, twelve basins, a quarry, the ways. All of it is laid by `src/world/lay.ts`; nothing here is drawn.
 * How high the wide land lies is worked out by `node tools/world/relief.mjs stair` from these tables and from the atlas, and stands in `relief.data.ts`. After changing a height here, run it again.
 * It is no region yet: `head.ts` and `index.ts` come with the places. Until then only the tests and `tools/world/ground.mjs` see it.
 */
type P = [x: number, z: number, y: number];
/** A round line through points, four pieces between two of them; level and width go evenly from one to the next, so water never runs up. The first piece stays as it is: it lies on the delta's edge. */
const bend = (P: number[][]) => P.flatMap((b, i) => { const a = P[Math.max(0, i - 1)], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; if (!c || !i) return [b]; return [0, 0.25, 0.5, 0.75].map(t => b.map((q, k) => (k > 1 ? q + (c[k] - q) * t : q + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * q + 4 * c[k] - d[k] + t * (3 * (q - c[k]) + d[k] - a[k])))))); });
/** x, z, level, half width. The first two points are where the delta's own river leaves it. */
export const RIVER: number[][] = bend([[92, -640, 57.66, 6.6], [97, -670, 57.9, 7.5], [100, -770, 59, 9], [120, -900, 61, 8], [240, -1050, 66, 8], [350, -1200, 71, 10], [424, -1360, 74, 22]]);
/** Above the city it comes out of the pass; the last points are those of the next region. */
export const UPPER: number[][] = [[925, -2540, 181, 12], [850, -2650, 190, 8], [736, -2870, 197, 6], [708, -2918, 199, 5], [664, -2990, 202, 5], [618, -3062, 207, 5], [556, -3098, 211, 5], [500, -3200, 216, 5]];
export const RACE: number[][] = [[925, -2540, 181, 3], [1109, -2379, 170, 3], [1039, -2226, 158, 3], [951, -2064, 141, 3], [856, -1793, 118, 3], [718, -1622, 101, 3], [609, -1371, 80, 3], [424, -1360, 74, 3]];
/** The twelve basins, out of the city's own plan (`places/plan.ts`: `backOf`, `topOf`), from the First up. Under the banks the ground lies 16 m below the water, there the walls have their feet. In the First, the Fourth and the Fifth it also lies lower than the bed one sees (that belongs to the places), because the chambers of their locks go down to the water below. */
export const TOWNS: Stamp[] = [
  ['terrace', 456, -1431, -0.384, 70, 110, 68, 44.5, 71.2, 66, 98.36, 94.2], // Wetfoot
  ['terrace', 492, -1533, -0.401, 30, 55, 80, 80, 84.3, 73, 109.52, 101.2], // Weighhouse
  ['terrace', 526, -1603, -0.471, 40, 70, 80, 80, 93.3, 82, 110.2, 110.2], // Clatter
  ['terrace', 577, -1698, -0.506, 60, 110, 68, 44.5, 95.2, 90, 118.2, 118.2], // Breadwater
  ['terrace', 628, -1790, -0.524, 37.5, 70, 80, 80, 103.2, 97, 125.2, 125.2], // Blueing
  ['terrace', 686, -1890, -0.524, 70, 140, 78, 44, 118.3, 107, 150.28, 130], // Hourwater
  ['terrace', 739, -1985, -0.506, 30, 60, 92, 62, 126.3, 115, 158.28, 138], // Haggle
  ['terrace', 776, -2053, -0.489, 40, 75, 92, 62, 133.3, 122, 165.28, 145], // Softwater
  ['terrace', 817, -2132, -0.471, 40, 70, 92, 62, 142.3, 131, 174.28, 154], // Paperwater
  ['terrace', 850, -2202, -0.419, 30, 60, 92, 62, 150.3, 139, 182.28, 162], // Smallfry
  ['terrace', 884, -2283, -0.349, 50, 115, 92, 62, 159.3, 148, 191.28, 171], // Greenlid
  ['terrace', 916, -2407, -0.14, 70, 150, 28, 28, 160, 160, 180, 180], // the Twelfth, dry: its bed is a meadow at 165, which the place lays itself (places/hay.ts), for there is a hole in it
];
export const QUARRY: Stamp = ['quarry', 1720, -1500, 190, 150, 262, 7, 48, -Math.PI / 2, 0.55];
/** From the Bench one sees the whole city: nothing may stand up before it. */
export const SIGHT: Stamp = ['sight', 300, -1180, 117.6, 4, 57, 620, 0.135];
/** A line beside the river, `off` metres from the water on the left as one looks upstream, `up` above it. */
const beside = (R: number[][], off: number, up: number): P[] => R.map(([x, z, y, w], i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = w + off; return [x + ((b[1] - a[1]) / l) * d, z - ((b[0] - a[0]) / l) * d, y + up]; });
export const WAYS: (Road & { pts: P[] })[] = [
  { id: 'stair.road', w: 2.6, grade: 7, pts: [[60, -640, 62], [70, -800, 76], [120, -960, 94], [210, -1090, 108], [300, -1180, 118], [250, -1270, 107], [330, -1300, 98], [290, -1380, 88], [335.2, -1393.5, 85.1]] },
  { id: 'stair.tow', w: 1.1, grade: 1.4, pts: beside([...RIVER.slice(1, -1), [412, -1334, 73.5, 19.6]], 2.3, 2.5) }, // ends at the foot of the First's wall
  { id: 'stair.kiln', w: 2, grade: 6, pts: [[445, -1770, 108], [100, -1750, 112], [-260, -1640, 120], [-430, -1560, 128], [-620, -1607, 131]] },
  { id: 'stair.half', w: 2, grade: 6, pts: [[868, -1797, 126], [1200, -1750, 138], [1545, -1500, 148]] }, // from the far end of the bridge over the Race
  { id: 'stair.sledge', w: 3, grade: 6, pts: [[1545, -1470, 148], [1250, -1400, 128], [900, -1330, 104], [600, -1320, 83.8]] },
  { id: 'stair.pass', w: 2.2, grade: 6, pts: [[751, -2440, 178], [745, -2560, 186], [720, -2850, 215], [690, -2932, 226]] }, // over the Slot, 45 m, three lines are all there is
  { id: 'stair.crest', w: 2.2, grade: 6, pts: [[727, -2906, 224], [706, -2990, 230], [650, -3080, 238], [620, -3100, 242], [607, -3132, 248]] },
];
export const SITES: Site[] = [ // the Bench is narrow: the towpath runs 18 m beside it and 47 m deeper
  { id: 'stair.bench', x: 300, z: -1180, r: 8, h: 118, f: 3 }, { id: 'stair.gate', x: 331, z: -1388, r: 6, h: 85.1, f: 12 }, { id: 'stair.slip', x: 604, z: -1319, r: 6, h: 83.8, f: 10 },
  { id: 'stair.mouth', x: -424, z: -1552, r: 16, h: 128, f: 14 }, { id: 'stair.half', x: 1545, z: -1486, r: 20, h: 148, f: 16 }, { id: 'stair.post', x: 741, z: -2620, r: 12, h: 192, f: 14 },
];
/** Heights the land goes through beside the ways: the hill of the kiln, the plain west of the city, the slope east of the Race, what is left of the mountain. */
export const HIGH: P[] = [
  ...[0, 1, 2, 3, 4].map((i): P => [-430 - i * 42.5, -1560 - i * 32.5, 128 + i * 12]), [-690, -1760, 188], [-560, -1800, 166], [-300, -1850, 128],
  [330, -1520, 104], [250, -1640, 109], [330, -1880, 112], [420, -2000, 118], [480, -2150, 124], [540, -2300, 132], [250, -2100, 112],
  [880, -1580, 150], [1010, -1700, 164], [1130, -1900, 178], [1230, -2060, 186], [1290, -2250, 194], [1330, -2420, 200], [1120, -1560, 140],
  [1720, -1270, 214], [1720, -1730, 226], [1950, -1500, 246], [1890, -1340, 236], [1890, -1660, 240],
];
/** The river as a line of heights, with the city in it: how high the land beside it lies is counted from this. */
export const COURSE: P[] = [...RIVER, ...TOWNS.map((t, i) => [t[1], t[2], (t[8] as number) + (i === 11 ? 9.7 : 4.7)]), ...UPPER].map(p => [p[0], p[1], p[2]]);

const GROUND: GroundData = { seed: 23, base: 'relief', relief: RELIEF, wild: { ...STAIR, /* the First Post, for a willow hid the end of the rope from the landing; the ends of the hanging bridge, the head of the stairs, opening, hut, the three moorings, the upper stairs */ clear: [[91, -844, 9], [139, -984, 7], [187, -944, 6], [85, -830, 5], [318, -1172, 5], [335, -1201, 7], [92, -814, 4], [244, -1070, 5], [384, -1314, 5], [390, -1346, 5]] }, sites: SITES, lakes: [], stamps: [...TOWNS, QUARRY, SIGHT], roads: WAYS, rivers: [{ id: 'long', depth: 1.4, bank: 30, wall: 15, pts: RIVER }, { id: 'stair.upper', depth: 1.4, bank: 22, wall: 9, pts: UPPER }, { id: 'stair.race', depth: 1.3, bank: 20, wall: 8, pts: RACE }] };
/** Gullet, Kilnback and the First to the Fifth; Sixth and Halfmountain; the Seventh to the Twelfth and the pass; the pass. One ground for all four, so there is no seam between them. */
export const SHEETS: Sheet[] = ['6,4', '7,4', '7,3', '6,3'].map(id => ({ id, region: 'stair', ground: GROUND }));
