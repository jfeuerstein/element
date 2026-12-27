// The numbers of the Twelfth, in its own frame (plan.ts: x to the right bank, z down the river, y the true height). What is mown and what stands in the grass is told here once: the ground, every blade and the builders ask the same lines.
/** The meadow, half as wide and half as long as it is, the rim, and where the water stood for as long as it was a harbour. */
export const TW = { g: 165, w: 150, l: 70, rim: 177.8, stood: 176, bed: 160 } as const;
type P = readonly [x: number, z: number];
/** The hole: half as wide as it is, how wide the worked ring round it, and how wide the mown ring round that. */
export const SINK = { x: 0.8, z: 20.1, r: 3.6, stone: 1.05, mown: 1.7, deep: 4.8 } as const;
/** Where the ladle is filled, and which way along it lies. */
export const TROUGH = { x: 15.5, z: 61.5, ry: -0.39 } as const;
/** Something at the trough, told from its middle: `x` along it, `z` across; whoever fills the ladle stands on the side of the wall and looks out over the meadow. */
export const byTrough = (x: number, z: number): [number, number] => { const c = Math.cos(TROUGH.ry), s = Math.sin(TROUGH.ry); return [TROUGH.x + x * c + z * s, TROUGH.z - x * s + z * c]; };
/** One for every summer, the oldest first; the last still smokes, twenty metres from the trough. From the Lip they stand one beside the other in a single bow, near and green on the right, far and grey in the middle. */
export const RICKS: readonly P[] = [[27.5, 1.5], [38.4, -3.6], [49.6, -6.4], [60.8, -5.6], [71, -1], [78, 7.6], [79.4, 18.8], [74, 29.6], [63.4, 37.8], [50.2, 43.4], [36.6, 49]];
/** The keeper's house: it stands on what was the pier of the weir. `pier` and `house` are boxes (x0, x1, z0, z1), `y` its floor, `post` the doorpost; the stair somebody has added comes down along its upper side. */
export const DOOR = { y: 176.6, pier: [-134, -116.6, 52.6, 70.4], house: [-129.4, -121.4, 56.5, 62.5], at: 59.5, post: [-121.3, 58.72], stair: { z: 51.5, x0: -101.6, x1: -116.9, wide: 1.5 } } as const;
/** The mole: what is left of the middle of the wall, as high as the rim, close on the left of whoever comes over the Lip. On its end the gauge, on its side rings and a ladder that stops above one's head. */
export const MOLE = { x0: -17.5, x1: -8.5, z0: 40, z1: 73, gauge: -11.2, ladder: 61.5 } as const;
/** The jetty that sets out from it, over the mown path, on posts whose foot nobody reaches. `x0` to `x1`, its middle `z`; and the barge that has become a hen house. */
export const JETTY = { x0: -8.5, x1: 25.4, z: 46.3, half: 2.3, y: 177.2, posts: [-7.4, 1.6, 9.4, 17.2, 24.6] } as const, BARGE = { x: -40, z: -14, ry: 0.62, long: 15, wide: 4.6 } as const;
/** Piles boats were tied to: three together, as high as the rim. */
export const PILES: readonly P[] = [[5.2, 57.6], [-44, 40], [-74, -30], [72, -26]];
const curve = (q: readonly P[], n = 5): P[] => { const o: P[] = []; for (let i = 0; i < q.length - 1; i++) { const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(q.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = (u: 0 | 1) => 0.5 * (2 * b[u] + (c[u] - a[u]) * t + (2 * a[u] - 5 * b[u] + 4 * c[u] - d[u]) * t * t + (3 * b[u] - a[u] - 3 * c[u] + d[u]) * t * t * t); o.push([f(0), f(1)]); } } o.push(q[q.length - 1]); return o; };
/** The one mown path, from the Lip round the hole to the foot of her stair; and what her feet have made on the way from the trough to the rick. */
export const MOWN = [curve([[-4, 78], [-4.8, 64], [-4, 48], [-1.4, 36], [0.4, 28]]), curve([[-4, 16], [-18, 8], [-38, 6], [-58, 14], [-76, 28], [-90, 41], [-99.5, 50]])], TROD = curve([[16.6, 62.6], [18.6, 58.6], [25, 55.6], [32, 53.4]]), HALF = 1.1;
const line = (q: readonly P[], x: number, z: number) => { let m = 1e9; for (let i = 1; i < q.length; i++) { const [ax, az] = q[i - 1], dx = q[i][0] - ax, dz = q[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return m; };
/** Metres to the edge of what is mown: less than nothing on it. */
export const mown = (x: number, z: number) => Math.min(line(MOWN[0], x, z) - HALF, line(MOWN[1], x, z) - HALF, Math.hypot(x - SINK.x, z - SINK.z) - SINK.r - SINK.stone - SINK.mown);
/** The same for where no grass stands because something else does. */
export function taken(x: number, z: number) { let m = Math.hypot(x - SINK.x, z - SINK.z) - SINK.r - SINK.stone; for (const [a, b] of RICKS) m = Math.min(m, Math.hypot(x - a, z - b) - 2.5); const [x0, x1, z0, z1] = DOOR.pier; m = Math.min(m, Math.max(x0 - x, x - x1, z0 - z, z - z1), Math.hypot(x - TROUGH.x, z - TROUGH.z) - 1.2); { const c = Math.cos(BARGE.ry), s = Math.sin(BARGE.ry), dx = x - BARGE.x, dz = z - BARGE.z; m = Math.min(m, Math.max(Math.abs(dx * c - dz * s) - BARGE.wide / 2 + 0.5, Math.abs(dx * s + dz * c) - BARGE.long / 2 + 0.8)); } m = Math.min(m, Math.max(MOLE.x0 - x, x - MOLE.x1, MOLE.z0 - z, z - MOLE.z1)); for (const q of JETTY.posts) for (const e of [-1, 1]) m = Math.min(m, Math.hypot(x - q, z - JETTY.z - e * (JETTY.half - 0.2)) - 0.5); for (const [a, b] of PILES) m = Math.min(m, Math.hypot(x - a, z - b) - 1.5); if (x > 69.5 && x < 94 && z > 45) m = Math.min(m, 0); return m; }
/** Where it is trodden, not mown: 0 to 1. */
export const trod = (x: number, z: number) => Math.max(0, 1 - line(TROD, x, z) / 0.75);
/** Smooth hills and hollows of a meadow nobody has ever levelled, 0 to 1: what grows where, and how high. */
const h2 = (i: number, j: number) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
export function patch(x: number, z: number, s: number) { const u = x / s, v = z / s, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b; }
/** Where the ladle lies when nobody has it: across two forks at the end of the trough. */
export const REST = { x: 1.42, y: 1.02 } as const;
/** Where the youngest rick glows: how far round it from the side of the trough, how high, how large. The third is round the corner, where only whoever goes round it finds it. */
export const GLOWS: readonly [number, number, number][] = [[-0.42, 1.2, 0.62], [0.36, 0.98, 0.7], [1.52, 1.08, 0.58]];
/** Where one stands to reach it with a ladle, and which way one looks. */
export const atGlow = (i: number, off = 1.28): [x: number, z: number, yaw: number] => { const [x, z] = RICKS[RICKS.length - 1], a = Math.atan2(TROUGH.z - z, TROUGH.x - x) + GLOWS[i][0], r = 2.12 + off, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; return [X, Z, Math.atan2(x - X, z - Z)]; }, glowAt = (i: number): [x: number, y: number, z: number] => { const [x, z] = atGlow(i, 0.02); return [x, TW.g + GLOWS[i][1], z]; };
