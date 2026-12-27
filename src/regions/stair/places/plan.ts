// The plan of Twelvelock as numbers: twelve basins, and how the Fourth, Breadwater, is laid out. Nothing here is drawn and nothing knows about a stage or an engine.
// A basin has a frame of its own: x to the right as one looks up the river, z down the river, y the true height. `out` gives true metres, `into` the other way. Heights and widths: docs/world/stair-country.md, section 2.
import { floors, STAMPS } from '../parts';

export interface Basin { n: number; name: string; x: number; z: number; /** degrees east of north */ turn: number; len: number; wide: number; level: number; /** whole houses on its quays */ houses: number; works?: boolean }
export const BASINS: Basin[] = ([[1, 'Wetfoot', 456, -1431, 22, 140, 220, 82, 70, 1], [2, 'Weighhouse', 492, -1533, 23, 60, 110, 89, 24], [3, 'Clatter', 526, -1603, 27, 80, 140, 98, 30], [4, 'Breadwater', 577, -1698, 29, 120, 220, 106, 64, 1], [5, 'Blueing', 628, -1790, 30, 75, 140, 113, 30, 1], [6, 'Hourwater', 686, -1890, 30, 140, 280, 123, 84, 1], [7, 'Haggle', 739, -1985, 29, 60, 120, 131, 20], [8, 'Softwater', 776, -2053, 28, 80, 150, 138, 26], [9, 'Paperwater', 817, -2132, 27, 80, 140, 147, 32], [10, 'Smallfry', 850, -2202, 24, 60, 120, 155, 20], [11, 'Greenlid', 884, -2283, 20, 100, 230, 164, 36, 1], [12, 'the Twelfth', 916, -2407, 8, 140, 300, 176, 20]] as const).map(([n, name, x, z, turn, len, wide, level, houses, w]) => ({ n, name, x, z, turn, len, wide, level, houses, works: !!w }));
export const basin = (n: number) => BASINS[n - 1];
/** Metres: the quay over the water at Standing, the bed under it, from terrace to terrace, how thick a lock wall is; a street, a house, an alley, the walk along a terrace. */
export const QUAY = 1.8, BED = 4.6, RISE = 5.2, THICK = 8, STREET = 4.5, DEEP = 9, ALLEY = 2.4, WALK = 3.2;
export interface Frame { b: Basin; ry: number; out(x: number, z: number): [number, number]; into(x: number, z: number): [number, number] }
export function frame(n: number): Frame { const b = basin(n), a = (b.turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return { b, ry: -a, out: (x, z) => [b.x + x * c - z * s, b.z + x * s + z * c], into: (X, Z) => [(X - b.x) * c + (Z - b.z) * s, (Z - b.z) * c - (X - b.x) * s] }; }
export const FRAMES = BASINS.map(b => frame(b.n)), F4 = FRAMES[3];

/** A house in true metres. `by`: how many floors the neighbour on its right and on its left has, -1 where nobody stands. */
export interface House { id: string; x: number; y: number; z: number; ry: number; lime: number; by: [number, number] }
/** One row of houses along a bank. side: -1 the left, 1 the right bank; front: how far their fronts stand from the edge of the quay; at: where along the water each has its middle, and which one it is. */
export interface Row { side: -1 | 1; front: number; y: number; at: [z: number, id: string][] }
/** How deep a bank is behind the edge of its quay: three terraces and four or five rows of houses, on the right not over the Race. */
export const backOf = (n: number, side: number) => (n > 5 && n < 12 ? (side < 0 ? Math.min(92, 218 - basin(n).wide / 2) : Math.min(62, 184 - basin(n).wide / 2)) : Math.min(80, (side > 0 && n < 5 ? 154.5 : 178) - basin(n).wide / 2));
/** The terraces of a basin that is seen from afar, counted in lifts over the quay, from the water back. Left the city climbs, higher in every basin; right it stops after the second and gives way to gardens and the hill. So the two banks are never each other's mirror. */
export const tiersOf = (n: number, side: number): number[] => (n > 5 && n < 12 ? (side < 0 ? [0, 1, 2.1, 3.4, 4.9] : [0, 1]) : n < 3 ? (side < 0 ? [0, 1, 2, 2.8, 3.6] : [0, 1, 2]) : [0, 1, 2]).filter((_, i) => tierAt(i) + 12 < backOf(n, side));
/** How far from the edge of the quay the i-th terrace begins. */
export const tierAt = (i: number) => (i ? STREET + DEEP + ALLEY + (i - 1) * (DEEP + ALLEY + WALK) : 0);
/** How high the ground lies behind the last house. */
/** Where terrace `i` of basin `n` begins at its upper end. The wall of the Eleventh is twice as long as the Tenth is wide, and one walks along it to the left quay: from the third terrace on those of the Tenth stop short of it. */
export const headOf = (n: number, i: number, side: number) => (n === 10 && side < 0 && i > 1 ? -18.6 : -basin(n).len / 2 - 1);
export const topOf = (n: number, side: number) => basin(n).level + QUAY + RISE * tiersOf(n, side)[tiersOf(n, side).length - 1];
/** The house of the Hour Bell, in the frame of the Sixth: what one sees first of the whole city, and knows again from everywhere. `wide`: the shaft at its foot, `neck` where the timber begins, `cage` the open head on it, from post to post. */
export const BELL = { x: -151.6, z: -40.6, wide: 13.4, neck: 11, cage: 16.4 };
/** What stands where in the Sixth, in its own frame, y as true height: the well is the shaft itself, open from the water to the bell. The landing with the wheel looks at the water; from it three flights go round the bell, up the river, away from it, and last down the river with the whole city before one, and end beside the rim. docs/world/stair-country.md, `Sixth`. */
export const SIX = {
  water: 123, bed: 118.4, quay: 124.8, /** half the clear width of the well */ well: 2.8, wheel: { x: -149.4, y: 154.2, z: -40.6 }, /** where the bucket hangs when it is up */ hand: 152,
  landing: 151, top: 160.6, /** from the middle of the tower to the middle of the stair, and half its width */ way: 7.35, half: 0.85, flight: { steps: 16, rise: 0.2, from: 6.5 },
  bell: { crown: 154.1, rim: 161.5, r: 6.1, pin: 158.5, /** as far as it leans to the river, in radians, and touches nothing */ lean: 0.5 }, eave: 170, /** the terrace at the back that lies as high as the landing */ five: 150.28,
  /** the middle of the Lily; the near end of the row of pumps, and how their stone lies (radians) */ lily: [-44.1, 4], stone: [-26.8, -4.3, 0.873], every: 2.2, /** the landing stage of the stone: whoever stands here has the Lily, the bell and the wall of the Seventh before him */ hump: [-26.6, 9.7, 124.9], /** where Gant oils the hinge on the Long Stair, and where he sits asleep on the first flight */ oils: [-142.2, 125.8, -57.2], sleeps: [-146.9, 151.6, -48.45],
} as const;
/** The Lily: eight leaves round a board. Everything of it is counted from the water: `deck` the leaves, `line` the planks between the squares. The board has squares of water, `pitch` from middle to middle, seven in its longest rows and three in its shortest, and is turned by `turn` (its own x runs to the right bank and down the river). `inner` and `outer`: from the middle to the edges of a leaf. */
export const LILY = { deck: 0.55, line: 0.14, plank: 0.26, pitch: 1.1, turn: -Math.PI / 8, inner: 4.12, outer: 8.6 } as const;
/** Is there a square? i and j run from -3 to 3. */
export const square = (i: number, j: number) => Math.abs(i) < 4 && Math.abs(j) < 4 && Math.abs(i) + Math.abs(j) < 5;
/** The middle of a square in the frame of the Sixth. */
export const squareAt = (i: number, j: number): [number, number] => { const c = Math.cos(LILY.turn), s = Math.sin(LILY.turn), p = LILY.pitch; return [SIX.lily[0] + (i * c + j * s) * p, SIX.lily[1] + (j * c - i * s) * p]; };
/** The two bridges of the Sixth, on floats, bowed by the stream. Each ends beside a stair that goes down to the bed: at any level one steps off on another step. */
export const FLOATS: Record<'left' | 'right', [x: number, z: number][]> = { left: [[-52.1, 0.7], [-76, -2.6], [-96, -7.6], [-114, -16.6], [-127.6, -29.4], [-139.6, -29.4]], right: [[-36.1, 7.4], [-15, 18.6], [0, 23.6], [40, 31.5], [84, 29], [116, 22.5], [136.1, 16.8], [136.1, 4.6]] };
/** The wide steps on the left quay: from where to where along the water, how many, how deep each. The steps on the right one, along the wall. */
export const WADE = { z0: -28, z1: 12, n: 15, tread: 0.55, rise: 0.42 } as const, PIER = { x: 138.7, z0: 5, z1: 14.4, wide: 2.6 } as const;
/** On the right quay, instead of houses: the guild hall and the note office beside it, middle and length along the water. */
export const GUILD = { z0: -31, z1: 7.6, hall: [-17.6, 19], office: [0.2, 10] } as const;
/** The Fifth, in its own frame: the terrace by the lock wall; its four pools by their middles, in one row (`z`), each open `open` to both sides of it; how high the curb is, how far the posts of a roller stand from the middle and how high the roller; where the stair to the water begins, and the stage that floats before it; the line on which the four cloths hang in the end; the rafts, which at bird reach both quays. */
export const FIVE_AT = { terrace: { x0: -63, x1: -42, z0: 28.6, z1: 37.6 }, z: 33.2, pools: [-58.5, -54.7, -50.9, -47.1], open: [1.2, 0.8], curb: 0.45, post: 1.62, roller: 2.3, /** from the pool the water comes into to the one it leaves by */ blues: [0x1f3f74, 0x3a70a8, 0x7db0d0, 0xbfdde4], ladder: -61.5, stair: -48.6, stage: { at: [-52.4, 25.1], size: [8, 2.8] }, line: { x: [-48, -41], z: 44.5, h: 2.6 }, rafts: [[-69.6, -12], [-36, -22.4], [0, -28.4], [36, -31], [69.6, -29]] as [number, number][] } as const;
/** The floor of slabs in the bed of the Fifth, 0.8 m over it (rinse.ts): where its middle lies in the frame of the basin, and in numbers of its own (x along the wall the water comes from, z away from it) how far it goes, the way over to the stair of the dyers, the hatch under the third tub, its steps, the post of its beam. */
export const RINSE = { x: -50.4, z: 5, top: 109.2, w: 13.5, z0: -19.58, z1: 23.6, arm: { x0: -23.55, z0: 7.9, z1: 11.2 }, hatch: { x0: 1.2, x1: 3.8, z0: 15.75, z1: 18.65 }, rise: 0.25, run: 0.29, post: { z: 20.75, y: 3.2, back: 2.1, dip: 1.02 } } as const;
/** Steps and vault under it, in the frame of the basin: there the bed has a hole, and the water a piece of its own. */
export const UNDER = { x0: RINSE.x + 15.65, x1: RINSE.x + 23.3, z0: RINSE.z - 4.4, z1: RINSE.z - 0.6 } as const;
/** The big bath of the Eighth, in its own frame: its middle, how wide the water is, how far its floor reaches (half over the basin), where the posts stand, how high its edge and its water; the hat: its edge when it is down (over the quay), how wide and high it is, the hole in its top, how far it goes up and leans; the mast, and how high its arm. */
export const BATH = { x: -78, z: 1, r: 8, stone: 12.6, ring: 10.6, posts: 14, rim: 0.42, /** true height of the water in it */ water: 139.95, eave: 3.0, brim: 12.2, high: 5.4, hole: 1.15, lift: 3.6, lean: 0.03, mast: [-80.4, -13.6], top: 15.4 } as const;
/** Round the bath: at the rope the nurse stands and looks at the mast (yaw 0), and there is room behind him for a second one, who looks along the rope (x, z, yaw); the small tubs in their row, the first of them is free; where the towels lie folded and where he folds them; the shed with the fire, which is his hut too; where one comes out of the tower, and the shelf with the felt shoes. */
export const NURSE = { /** where the rope goes through his lower hand, from where he stands: before he pulls, and when he hangs in it (`lean` 0 and 1) */ grip: [[-0.03, 1.36, 0.42], [-0.03, 1.06, 0.13]], pulley: 6.4, /** from when to when somebody is at the rope; he pulls on every full hour in between */ hours: [5.5, 22.6], him: [-80.4, -17.1], /** the post the end is made fast to, and how high */ post: [-82.7, 0.86, -19.5], second: [-81.75, -18.75, 0.7], tubs: { x: -88.4, z: -15.2, step: 2.7, n: 4 }, shelf: [-90.3, -9.6], folds: [-88.75, -9.6], fire: { x: -86.6, z: -32.4, hw: 4, hd: 5.4 }, /** its door towards the street, where he stands at four (yaw PI / 2), and the nail beside it with somebody's towel */ hut: [-81.7, -30.2], nail: [-82.5, -29.0] } as const;
/** Milk Street, on the left quay of the Ninth. Its gutter, how far from the edge, and where it comes out of the ground (`z0`); the seven lofts from Monday on, over the water (-1) or towards the hill (1), and where along the street; how long and deep each is, how high its floor and its eaves, how many lines in a row; `hill`: from where on the hill side is built on; Nesu's shop: middle, half its length, half its depth; the middle of the Stamper. */
export const MILK = { gutter: 3.5, z0: -19, lofts: [[1, 29.6], [-1, 21.6], [-1, 10.6], [-1, -0.4], [1, -6.4], [1, -17.4], [-1, -11.4]] as [side: -1 | 1, z: number][], long: 9.6, deep: 7.4, floor: 3.2, eave: 8.2, lines: 11, hill: 7, shop: [17.6, 5, 3.6], stamper: 6.6, /** Nesu's doors: along the street in front, and behind towards the hill */ doors: [19.85, 21.3], /** the two free lines in Monday, one above the other: how far from the edge, over its floor; one stands in the middle walk, and what drips from the upper one drips on the lower one */ free: { d: 11.316, stand: 10.7, z: 29.6, low: 1.15, high: 2.0 }, /** the pool full of bricks, at the foot of the stair to the upper wall: its middle, half its width; and the bench that looks away from it */ pool: { d: 10.7, z: -30.4, half: 2.6, bench: -26.1 }, /** the wall with the pages, at the head of the street: it looks down the river */ pages: { d: 10.9, z: 36.4, long: 7.2 } } as const;
/** On the upper wall of the Ninth, in the frame of the Tenth: the stand of whoever reads the water, a floor on posts with a stair along the wall (from x `foot`), `h` over the wall; where one stands on it and sees all the way down, the bench there, and the line of the two gates behind which the Tenth begins. */
export const UPPER = { deck: [-49.3, -45.3, 32.5, 37.1], h: 4.8, foot: -57.3, stand: [-47.1, 36.3], bench: [-47.6, 33.2], gate: 28.6 } as const;
/** The window in which a lamp is lit at six, in the frame of the Sixth: the middle one over the door of the note office. */
export const LAMP = { x: 144.4, z: 0.2 }, LAMP_Y = 5.3;
/** On the right quay of the Sixth: the rack with the numbers, where one takes one's own and then waits. */
export const TURN = { x: 144.1, z: 27.1, y: SIX.quay } as const;
/** Metres from the edge of the quay become x. */
export const X = (side: -1 | 1, d: number, wide = 220) => side * (wide / 2 + d);

// ── Breadwater ──────────────────────────────────────────────────────────────────────────────────
export const B = { W: 110, L: 60, water: 106, bed: 101.4, quay: 107.8, two: 113, three: 118.2, /** the top of the wall above, which is the quay of the Fifth */ up: 114.8, low: 99.8 };
/** The way out to the west: a street at the height of the quay that cuts through both terraces. */
export const ROAD = { z0: -1.6, z1: 3.6, gate: -150 };
/** Where each terrace begins, by stretches along the water: from the edge of the quay to its wall, and to where the next one stands. Left bank, then right. */
export const EDGE: Record<'left' | 'right', { z0: number; z1: number; two: number; three: number; back: number }[]> = {
  left: [{ z0: -60, z1: -10.6, two: 26, three: 40.6, back: 56 }, { z0: -10.6, z1: ROAD.z0, two: 18.3, three: 32.9, back: 48.5 }, { z0: ROAD.z1, z1: 60, two: 18.3, three: 32.9, back: 48.5 }],
  right: [{ z0: -60, z1: -44, two: 15.9, three: 30.5, back: 45.5 }, { z0: -44, z1: 24.8, two: 26, three: 30.5, back: 45.5 }, { z0: 24.8, z1: 60, two: 15.9, three: 30.5, back: 45.5 }],
};
export const ROWS: Row[] = [
  { side: -1, front: 4.5, y: B.quay, at: [[-4.8, 'B4'], [7, 'K3'], [47, 'A3'], [53, 'C4']] },
  { side: -1, front: 29.2, y: B.two, at: [[-56.8, 'C2'], [-50.7, 'A2'], [-44.6, 'C3'], [-34.6, 'B3'], [-28.5, 'C1'], [-22.4, 'A3'], [-16.3, 'C4']] },
  { side: -1, front: 21.5, y: B.two, at: [[-4.8, 'C3'], [6.8, 'B2'], [12.9, 'A3'], [18.9, 'C2'], [45.4, 'B4'], [51.4, 'C3'], [57, 'A2']] },
  { side: -1, front: 43.8, y: B.three, at: [[-56.8, 'B2'], [-50.7, 'C3'], [-44.6, 'B1'], [-38.5, 'A2'], [-32.4, 'C4'], [-26.3, 'B3'], [-20.2, 'C2'], [-14.1, 'A1']] },
  { side: -1, front: 36.1, y: B.three, at: [[-4.8, 'B2'], [6.8, 'C2'], [12.9, 'B3'], [18.9, 'A2'], [24.9, 'C3'], [30.9, 'B2'], [36.9, 'C1'], [45.4, 'C5'], [51.4, 'B1'], [57, 'C3']] },
  { side: 1, front: 4.5, y: B.quay, at: [[-56.8, 'A3'], [-50.8, 'C2'], [28.2, 'K3'], [34.4, 'B3'], [43.4, 'C3'], [49.4, 'A4'], [55.6, 'B2']] },
  { side: 1, front: 19.1, y: B.two, at: [[-56.8, 'C3'], [-50.8, 'B2'], [28.2, 'A2'], [34.4, 'C3'], [43.4, 'B4'], [49.4, 'C1'], [55.6, 'A3']] },
  { side: 1, front: 33.7, y: B.three, at: [[-56.8, 'B1'], [-50.8, 'C4'], [-44.8, 'A2'], [-38.8, 'B3'], [-32.8, 'C2'], [-26.8, 'C3'], [-20.8, 'B2'], [-14.8, 'A3'], [-8.8, 'C1'], [2, 'B3'], [8, 'C2'], [14, 'A2'], [20, 'C4'], [28.2, 'B1'], [34.4, 'C3'], [43.4, 'A2'], [49.4, 'B3'], [55.6, 'C2']] },
];
/** The five Aunts: how far from the edge, where along the water, and how each has turned a little to hear what the next one says. */
export const AUNTS: [d: number, z: number, turn: number][] = [[13.4, -37.6, 0.1], [18, -24.2, -0.05], [13.4, -10.8, -0.12], [18, 2.6, 0.08], [13.4, 15.8, -0.1]];
/** Places the story asks for (docs/world, `The Flour Crack` and the bench): the hatch in the Warm Wall, as wide as a hand, the page that is pinned beside it, the saucer under it, the bench before it, the yard behind the ovens with its door to the terrace, and the step before the open door of the bakehouse. x is counted from the edge of the water on the left, like everything there. */
export const HATCH = { d: 15.62, z: 19.72, y: 1.36, page: 20.3, saucer: 20.3, seat: 15.34 }, YARD = { d0: 22.5, d1: 29.5, z0: 21.5, z1: 27.3, gate: 23.9, step: [25.6, 26.75] as [number, number] };
/** The Warm Wall: a pier, five ovens, the door of the bakehouse, six ovens, a pier. */
export const WARM = { d: 18.3, piers: [11.4, 59.3], ovens: [14, 18, 22, 26, 30, 36.6, 40.6, 44.6, 48.6, 52.6, 56.6], door: 33.3 };
/** The Polite Gap: where the three stood, and where their floors lie now, in the bed. */
export const GAP = { z: [-51, -34.5, -18], d: 12.4, bed: -6.3, r: 5.4 };
/** What stands across the river: the weir and the lock of a wall, as x along it. The six mills hang under the lower wall, each with its own spout. */
export const WEIR = { up: { x0: -40, bays: 7 }, low: { x0: -14, bays: 6 } }, LOCK = { x0: 48.57, x1: 67.43, side: 2.5, len: 24 }, MILLS = [-66, -58.6, -51.2, -43.8, -36.4, -29], AXLE = { y: 101.2, z: 71.4 };
/** Stairs from terrace to terrace, up and away from the water: bank, where along it, how far from the edge its foot lies, how far the landing reaches, the height of its foot. */
export const STAIRS: [side: -1 | 1, z: number, foot: number, to: number, y: number][] = [
  [-1, -9.1, 8, 18.3, B.quay], [-1, -57.6, 18.2, 26, B.quay], [-1, -39.6, 30.4, 40.6, B.two], [-1, 41, 22.8, 32.9, B.two],
  [1, -46.2, 5.4, 15.9, B.quay], [1, 23.3, 18.2, 26, B.quay], [1, 38.9, 5.4, 15.9, B.quay], [1, 38.9, 20.4, 30.5, B.two], [1, -46.2, 20.4, 30.5, B.two]];

const LIME = (x: number, z: number) => Math.floor(Math.abs(Math.sin(Math.round(x) * 12.9 + Math.round(z) * 78.2) * 43758.5)) % 5;
/** Rows as houses in true metres, each with what stands beside it and a lime that is never its neighbour's. */
export function housesOf(rows: Row[], f: Frame): House[] {
  const all: House[] = []; for (const r of rows) { let last = -1; r.at.forEach(([z, id], i) => { const x = X(r.side, r.front + DEEP / 2, f.b.wide), n = (q?: [number, string]) => (q && Math.abs(q[0] - z) < 6.9 ? +q[1][1] : -1), a = n(r.at[i - 1]), b = n(r.at[i + 1]); let lime = LIME(x, z); if (lime === last) lime = (lime + 2) % 5; last = lime; const [wx, wz] = f.out(x, z); all.push({ id, x: wx, y: r.y, z: wz, ry: f.ry - (r.side * Math.PI) / 2, lime, by: r.side < 0 ? [a, b] : [b, a] }); }); }
  return all;
}
/** From the stand on the wall of the Ninth one sees the note office in the Sixth, right over the bend: how high something may be at this place of basin `n` that stands within `near` metres of that line. Everywhere else as high as it likes. */
export function lineAt(n: number, side: number, x: number, z: number, near: number) {
  if (side < 0 || n < 6 || n > 7) return Infinity; const f = FRAMES[n - 1], [ax, az] = f.into(...FRAMES[9].out(...UPPER.stand)), [bx, bz] = f.into(...FRAMES[5].out(LAMP.x, LAMP.z)), dx = bx - ax, dz = bz - az, q = dx * dx + dz * dz, t = ((x - ax) * dx + (z - az) * dz) / q, l = Math.sqrt(q); if (t < 0 || t > 1 || Math.abs((x - ax) * dz - (z - az) * dx) / l > near) return Infinity;
  const e = basin(10).level + QUAY + UPPER.h + 1.6; return e + (SIX.quay + LAMP_Y - e) * t - 0.7;
}
/** The empty houses round the Twelfth: in twos and threes, as families built them, and gaps where one has fallen in. `side` 0 is the upper end: there they stand with their backs in the hill and look down the river. On the left the way over the pass comes in between them. */
export const RIM: readonly { side: -1 | 0 | 1; front: number; at: readonly [number, string][] }[] = [
  { side: -1, front: 5.6, at: [[-59, 'E2'], [-52.8, 'F1'], [-36, 'G2'], [-29.8, 'E1'], [-23.6, 'F2'], [17, 'E2'], [23.2, 'G2'], [40, 'F1'], [46.2, 'E3']] },
  { side: 1, front: 5.2, at: [[-61, 'F2'], [-54.8, 'E3'], [-38, 'E1'], [-31.8, 'G2'], [-25.6, 'E2'], [-4, 'F1'], [2.2, 'F2'], [20, 'G2'], [26.2, 'E3'], [32.4, 'F1'], [49, 'E2'], [55.2, 'F2']] },
  { side: 0, front: 3.1, at: [[-128, 'F2'], [-121.8, 'E1'], [-104, 'E2'], [-97.8, 'G2'], [-79, 'F1'], [-60, 'E3'], [-53.8, 'F2'], [-22, 'G2'], [-15.8, 'E1'], [-9.6, 'E2'], [11, 'F2'], [17.2, 'F1'], [50, 'E2'], [56.2, 'G2'], [62.4, 'F2'], [83, 'E1'], [101, 'F1'], [107.2, 'E2'], [126, 'G2']] }];
/** Those of the upper end, as houses. */
export function headRow(n: number): House[] { const f = FRAMES[n - 1], y = f.b.level + QUAY; let last = -1; return n !== 12 ? [] : RIM.filter(r => !r.side).flatMap(r => r.at.map(([x, id], i) => { const z = -f.b.len / 2 - r.front - DEEP / 2, by = (q?: readonly [number, string]) => (q && Math.abs(q[0] - x) < 6.9 ? +q[1][1] : -1), [wx, wz] = f.out(x, z); let lime = LIME(x, z); if (lime === last) lime = (lime + 2) % 5; last = lime; return { id, x: wx, y, z: wz, ry: f.ry, lime, by: [by(r.at[i + 1]), by(r.at[i - 1])] } as House; })); }
/** The houses of any other basin: three terraces on each side and more roofs behind them, as the sheet counts them. Always the same ones. */
export function rowsOf(n: number, deep = 5): Row[] {
  const b = basin(n), L: Row[] = [], low = (side: -1 | 1, d: number, y: number) => ([z, id]: [number, string]): [number, string][] => { const h = lineAt(n, side, X(side, d + DEEP / 2, b.wide), z, 7.5); if (lineAt(n, side, X(side, d + DEEP / 2, b.wide), z, 3.6) < 1e3) return []; /* right in the line a gap between two houses */ return y + tallest(id) < h ? [[z, id]] : y + tallest('A1') < h ? [[z, 'ABC'[Math.abs(Math.round(z)) % 3] + '1']] : []; }, tall = STAMPS.filter(s => 'ABC'.includes(s[0]) && s !== 'A5' && s !== 'C5' && s !== 'B5'); let i = n * 5; if (n === 12) return RIM.filter(r => r.side).map(r => ({ side: r.side as -1 | 1, front: r.front, y: b.level + QUAY, at: [...r.at] }));
  for (const side of [-1, 1] as const) { const y = b.level + QUAY; let d = STREET; for (let t = 0; t < deep && d + DEEP < backOf(n, side) - 1; t++) { const at: [number, string][] = []; for (let z = -b.len / 2 + 3.4; z < b.len / 2 - 3; z += 6.1) { i++; if ((i * 7 + n) % 9 === 0) { z += 2.6; if (z > b.len / 2 - 3) break; } let id = tall[(i * 5 + t * 3) % tall.length]; if (at.length && at[at.length - 1][1] === id) id = tall[(i * 5 + t * 3 + 4) % tall.length]; at.push([z, id]); } const T = n === 3 || n === 5 ? null : tiersOf(n, side); if (T && t >= Math.min(T.length, 3)) break; /* behind them stand long halls (city.ts) */ const kept = n === 1 ? at.filter(([z]) => !open1(side, t, z)) : n === 6 && side < 0 ? at.filter(([z]) => Math.abs(z - BELL.z) > 11 || t > 1) : n === 6 && !t ? at.filter(([z]) => z < GUILD.z0 || z > GUILD.z1) : (n === 9 || n === 10) && !t && side < 0 ? [] /* there the lofts stand */ : n === 8 && !t && side < 0 ? at.filter(([z]) => z > BATH.z + BATH.stone + 2.6) /* up the stream of the bath there are the small tubs and the fire */ : n === 7 && !t && side < 0 ? at.filter(([z]) => z < 13) /* there one comes in */ : n === 10 && side < 0 && t > 1 ? at.filter(([z]) => z > headOf(10, t, side) + 3.4) : at; L.push({ side, front: n === 7 && !t ? 0.3 /* the Haggle has no quay: its fronts stand in the water */ : d, y: y + RISE * (T ? T[t] : Math.min(t, 2)), at: kept.flatMap(low(side, n === 7 && !t ? 0.3 : d, y + RISE * (T ? T[t] : Math.min(t, 2)))) }); d += DEEP + (t ? ALLEY + WALK : ALLEY + WALK); } }
  return L;
}
/** The First, Wetfoot, in its own frame. Its lock stands where the gorge opens on the wall, so that whoever comes up the river sees a gate as high as a house with the falls beside it, and the keeper's house on the wall above. */
export const LOCK1 = { x0: -28.5, x1: -9.6, side: 2.5, len: 24 }, WEIR1 = { x0: -5, bays: 2 };
/** What is open on its banks. `cave`: the Underquay, vaults that are dry at fish. `square`: the soup square. `yard`: where the stone comes in from the hill. `stairs`: up to the first terrace, bank and place along the water. */
export const ONE = { cave: [-10, 26], square: [-10, 27], yard: 48, thumb: [-116, 52], ladle: [-126.6, 10.8], yes: [124.2, -30.7], sheds: [-14, 14], stairs: [[-1, 33], [-1, -43], [1, -45], [1, 24]] as [-1 | 1, number][], road: [-103, -93], court: 85.2, kip: [-37.4, 72.6], ramp: 50 } as const;
const open1 = (side: number, t: number, z: number) => (side > 0 && z > ONE.yard - 3.4) || (!t && ((side < 0 && (z > 39.6 || (z > ONE.square[0] - 3 && z < ONE.square[1] + 3))) || (side > 0 && z > -39 && z < ONE.sheds[1] + 3.4) || ONE.stairs.some(q => q[0] === side && Math.abs(q[1] - z) < 4.5)));
/** A flight of the Long Stair: straight up from the street on the left quay of the basin below until it meets the lower wall of basin `n`, along which one goes over to the next quay. In the frame of the basin below: x, where its foot and its top lie, and the two heights. The same rule as in Breadwater. */
export function flightOf(n: number) { const low = FRAMES[n - 2], own = FRAMES[n - 1], x = -low.b.wide / 2 - 2.2, at = (z: number) => own.into(...low.out(x, z))[1], p = at(0), z = (own.b.len / 2 + THICK - 0.6 - p) / (at(1) - p), y0 = low.b.level + QUAY, y1 = own.b.level + QUAY; return { x, y0, y1, z, foot: z + (y1 - y0) / 0.6 }; }
export const tallest = (id: string) => 3.2 + 2.6 * floors(id).length + 4.1;
