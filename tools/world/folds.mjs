/** The Folds on paper: the ground of the pass, the hole that Ropewalk hangs in, its lines and houses, the rope as numbers, ways, sight, people. Data and geometry; nothing of the game reads it. docs/world/folds.md is written from its numbers.
 * `node tools/world/folds.mjs` prints every number of the sheet and checks it; `node tools/world/folds-draw.mjs` draws the plans. Metres, +x east, +z south, 0, 0 the middle of the delta. */
import * as A from './atlas.mjs'; import { height, near, shore, smooth, noise } from './shape.mjs'; import { away, MARKS as FM, PEOPLE as FP } from './floe.mjs';
const hyp = Math.hypot, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), G = 9.81;

// ---- ground ---------------------------------------------------------------------------------------------------
/** The floor of the valley from the crest to the city's intake: x, z, level. The points are the Stair Country's; the land stands on them. */
export const VALLEY = [[600, -3118, 237], [620, -3100, 236], [850, -2650, 190], [925, -2540, 181]];
/** The Long Water itself, from its first drop: x, z, level. It falls 26 m into the Slot, and the road has to cross that. */
export const WATER = [[584, -3108, 238], [618, -3066, 234], [652, -3012, 228], [664, -2990, 202], [708, -2918, 199], [736, -2870, 197], [850, -2650, 190], [925, -2540, 181]];
export const SLOT = [[690, -2932, 226], [727, -2906, 224]];            // where the road goes over it: the two ends
/** The pass road, x, z, height: the first four points are the Stair Country's. */
export const ROAD = [[751, -2440, 178], [745, -2560, 186], [720, -2850, 215], [620, -3100, 242], [607, -3132, 248]];
export const R0 = [-1840, -3090], HOLE = [95, 120, 270];              // Ropewalk: middle of the hole in the pass, its half axes, its floor
/** The three pillars: name, x, z from R0, radius at the town, height of the top. */
export const PILLARS = [['the Stay', -42, 44, 13, 505], ['the Bread', 46, 18, 15, 522], ['the Thin One', -6, -62, 12, 492]];
export const at0 = (x, z) => [R0[0] + x, R0[1] + z];
const river = (x, z, W = VALLEY) => { let m = [1e9]; for (let i = 1; i < W.length; i++) { const [a, b, p] = W[i - 1], [c, d, q] = W[i], ux = c - a, uz = d - b, t = clamp(((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz)), e = hyp(x - a - ux * t, z - b - uz * t); if (e < m[0]) m = [e, mix(p, q, t), a + ux * t, b + uz * t]; } return m; };
const H = (x, z) => height(x / 1000, z / 1000), wob = (x, z) => noise(x / 23, z / 23) * .6 + noise(x / 9, z / 9) * .4;
/** Flat places the builder lays: id, x, z, height, radius. */
export const PADS = [['post', 741, -2620, 192, 15], ['crest', 607, -3132, 248, 13], ['sight', 589, -3175, 248, 5], ['south door', -1840, -2966, 418, 12], ['north door', -1846, -3214, 408, 11], ['nail', -20, -3160, 605, 9], ['chairs', 2152, -3098, 461, 14], ['inn', 3946, -3112, 482, 24], ['foot', 360, -3720, 32, 16]];
/** The land with the hands of this sheet on it. South of the crest it follows the river as the Stair Country laid it, north of it `shape.mjs` as it is. */
export function land(x, z, bare = false) {
  let h = H(x, z); if (x > -300 && x < 1700 && z > -3125) { const [d, lv, px, pz] = river(x, z), w = (1 - smooth(500, 800, d)) * smooth(-3125, -3040, z); if (w > 0) h = mix(h, lv + Math.max(Math.min(8, d * .07), .6 * (h - H(px, pz))), w);
    if (z < -2700) { const [e, y] = river(x, z, WATER), cut = mix(4, 19, smooth(-3020, -2980, z) * (1 - smooth(-2880, -2820, z))); if (e < cut) h = Math.min(h, mix(y - .8, h, smooth(cut * .35, cut, e))); } }
  if (bare) return h;
  const u = (x - R0[0]) / HOLE[0], v = (z - R0[1]) / HOLE[1], q = hyp(u, v) + .05 * wob(x, z);
  if (q < 1.12) { h = mix(HOLE[2] + 12 * wob(x + 90, z), h, smooth(.9, 1.0, q)); for (const [, a, b, r, top] of PILLARS) { const d = hyp(x - R0[0] - a, z - R0[1] - b) + 1.5 * wob(x, z); h = Math.max(h, mix(top, HOLE[2], smooth(r, r + 9, d))); } }
  for (const [, a, b, y, r] of PADS) { const d = hyp(x - a, z - b); if (d < r * 2.4) h = mix(y, h, smooth(r, r * 2.4, d)); }
  return h;
}
const steep = (x, z) => hyp(land(x + 5, z) - land(x - 5, z), land(x, z + 5) - land(x, z - 5)) / 10;

// ---- ways: found, not drawn -------------------------------------------------------------------------------------
/** The easiest way on foot between two points over `land`: nobody climbs more than `max` if there is a way round. 20 m steps; answers the line and what it costs. */
export function walk(a, b, max = .42) {
  const S = 20, x0 = Math.min(a[0], b[0]) - 420, z0 = Math.min(a[1], b[1]) - 420, n = Math.ceil((Math.abs(a[0] - b[0]) + 840) / S), m = Math.ceil((Math.abs(a[1] - b[1]) + 840) / S), Y = new Float32Array(n * m).fill(NaN), D = new Float64Array(n * m).fill(1e18), F = new Int32Array(n * m).fill(-1), id = p => Math.round((p[0] - x0) / S) + Math.round((p[1] - z0) / S) * n, y = k => (Number.isNaN(Y[k]) ? (Y[k] = land(x0 + k % n * S, z0 + Math.floor(k / n) * S)) : Y[k]);
  const Q = [[0, id(a)]], push = e => { let i = Q.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (Q[p][0] <= e[0]) break; Q[i] = Q[p]; i = p; } Q[i] = e; }, pop = () => { const r = Q[0], e = Q.pop(); if (Q.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= Q.length) break; if (c + 1 < Q.length && Q[c + 1][0] < Q[c][0]) c++; if (Q[c][0] >= e[0]) break; Q[i] = Q[c]; i = c; } Q[i] = e; } return r; };
  D[id(a)] = 0; const end = id(b); while (Q.length) { const [d, k] = pop(); if (k === end) break; if (d > D[k]) continue; const i = k % n, j = Math.floor(k / n); for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]]) { const u = i + p, v = j + q; if (u < 0 || v < 0 || u >= n || v >= m) continue; const l = S * hyp(p, q), t = u + v * n, s = Math.abs(y(t) - y(k)) / l, c = d + l * (1 + (s / .25) ** 2 + (s > max ? 60 * (s - max) : 0)); if (c < D[t]) { D[t] = c; F[t] = k; push([c, t]); } } }
  const P = []; for (let k = end; k >= 0; k = F[k]) P.push([x0 + k % n * S, z0 + Math.floor(k / n) * S]); P.reverse(); P[0] = a.slice(0, 2); P[P.length - 1] = b.slice(0, 2); return P;
}
export const measure = P => { let L = 0, up = 0, down = 0, worst = 0; for (let i = 1; i < P.length; i++) { const l = hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), d = land(...P[i]) - land(...P[i - 1]); L += hyp(l, d); if (d > 0) up += d; else down -= d; worst = Math.max(worst, Math.abs(d) / Math.max(l, 1)); } return { L, up, down, worst }; };
export const POST = [741, -2620], CREST = [607, -3132], SOUTH = [-1840, -2966], NORTH = [-1846, -3214], LOFT = [-20, -3160], CHAIRS = [2152, -3098], LAMP = [3946, -3112], FOOT = [360, -3720], HINGE = [366, -4183], KEEL = [-950, -4120], HUSH = [4680, -4390];

// ---- the rope -----------------------------------------------------------------------------------------------------
/** The rule of the region, as short as it can be: how deep a line hangs under a load at a share `u` of its length. */
export const ROPE = { reach: 38, long: 60, carried: 3, own: .02, kg: .0004, roll: .04, drag: .00055, top: 16, hand: 1.3, handUp: .8, tooSteep: .7, strap: 1.2, wind: .04, coat: 2 };
export const sag = (L, kg, u = .5) => 4 * u * (1 - u) * L * (ROPE.own + ROPE.kg * kg);
/** Somebody with a block on a line of span L that ends `drop` lower. Wind along the line in steps, minus is in the face. Answers how it ends. */
export function ride(L, drop, kg = 80, wind = 0, coat = false, v0 = 2) {
  const k = 4 * L * (ROPE.own + ROPE.kg * kg), w = wind * ROPE.wind * (coat ? ROPE.coat : 1), dt = 1 / 120; let x = .8, v = v0, t = 0, top = 0; while (t < 60) { const u = x / L, s = drop / L + k * (1 - 2 * u) / L, c = 1 / hyp(1, s), a = 21 * c * (s - ROPE.roll * Math.sign(v || 1) + w) - ROPE.drag * (80 / kg) * 21 * v * Math.abs(v) * .6; v = Math.min(ROPE.top, v + a * dt); x += v * c * dt; t += dt; top = Math.max(top, v); if (x >= L - .6) return { end: 'there', t, v, top }; if (x <= .7) return { end: 'back', t, v: 0, top }; if (v <= .05) return { end: 'belly', t, at: x, left: L - x, top, hand: (L - x) / (ROPE.hand * (s < 0 ? 1 + s : 1)) }; }
  return { end: 'belly', t, at: x, left: L - x, top };
}
/** Two loads on one rope over a block: metres in a second for the lighter one, upwards. */
export const lift = (m1, m2) => m1 <= m2 * 1.05 ? 0 : clamp(9 * (m1 - m2) / (m1 + m2), .8, 5);
/** A real rope with loads on it, stretched and all: for the streets, where houses hang. `Q` is [share of the span, kilograms]. Unstretched length is set by how deep the empty rope hangs. */
export function hang(L, Q, { w = 240, EA = 2e7, bare = .045 } = {}) {
  const n = 200, M = new Float64Array(n + 1), R = Q.reduce((s, [u, m]) => s + m * G * (1 - u), 0) + w * L / 2; for (let i = 0; i <= n; i++) { const x = i / n * L; M[i] = R * x - w * x * x / 2 - Q.reduce((s, [u, m]) => s + (x > u * L ? m * G * (x - u * L) : 0), 0); }
  const S = h => { let s = 0; for (let i = 0; i < n; i++) s += ((M[i + 1] - M[i]) / h / (L / n)) ** 2 / 2 * (L / n); return s; }, w0 = w * L * L / 8 / (bare * L), S0 = 8 * bare * bare * L / 3 - w0 / EA * L; let a = 1e3, b = 1e8; for (let k = 0; k < 90; k++) { const h = Math.sqrt(a * b); if (S(h) > S0 + h / EA * L) a = h; else b = h; }
  const h = Math.sqrt(a * b); return { H: h, y: u => M[Math.round(u * n)] / h };
}

// ---- the town -----------------------------------------------------------------------------------------------------
const wall = (deg, y) => { const a = deg * Math.PI / 180; return ['wall', Math.cos(a) * HOLE[0] * .96, Math.sin(a) * HOLE[1] * .96, 0, y]; };
const P = i => PILLARS[i];
/** Streets: a pair of ropes, 5 m apart, from horn to horn. name, from, to, height of the horns, houses. Degrees: 0 east, 90 south. */
export const STREETS = [
  ['First from the Door', wall(97, 0), P(0), 446, 1], ['Second from the Door', wall(80, 0), P(1), 446, 5], ['Kitchen Line', P(0), P(1), 452, 5], ['Goat Line', wall(150, 0), P(0), 448, 1], ['Morning Line', P(1), wall(20, 0), 450, 1],
  ['Middle Line', P(0), P(2), 456, 6], ['The Long Pair', P(1), P(2), 458, 5], ['Shade Line', wall(184, 0), P(0), 462, 4], ['Sneezing Line', wall(212, 0), P(2), 456, 4], ['East Pair', P(1), wall(336, 0), 464, 4], ['Cold Side', P(2), wall(318, 0), 460, 5],
  ['Upper Kitchen', P(0), P(1), 474, 5], ['Upper Middle', P(0), P(2), 476, 5], ['Swallow Line', P(1), P(2), 480, 5], ['North Pair', P(2), wall(257, 0), 450, 2], ['North Pair the Other', P(2), wall(283, 0), 452, 3], ['High Shade', wall(192, 0), P(2), 478, 5],
];
export const HOUSE = { w: 5.2, l: 6.4, h: 4.4, kg: 2200, gap: 3.5, drop: 3.4 };
export const LAPNET = { y: 424, p: [[-30, 34], [33, 10], [-5, -49]] };     // the Lap: the common net between the pillars
const ends = s => { const [, a, b] = s, g = (p, q) => { const d = hyp(q[1] - p[1], q[2] - p[2]); return [p[1] + (q[1] - p[1]) * p[3] / d, p[2] + (q[2] - p[2]) * p[3] / d]; }; return [g(a, b), g(b, a)]; };
export const LINES = STREETS.map(s => { const [a, b] = ends(s), L = hyp(b[0] - a[0], b[1] - a[1]), n = s[4], q = [...Array(n)].map((_, i) => (i + .5 + (n > 2 ? .06 * Math.sin(i * 2.3 + L) : 0)) / n * (1 - 13 / L) + 6.5 / L), rope = hang(L, q.map(u => [u, HOUSE.kg])); return { name: s[0], a, b, L, y: s[3], n, q, rope, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }; });
/** Every house: x, z, floor, turn, street. The turn is that of its street: one sees north or south out of every door. */
export const HOUSES = LINES.flatMap(l => l.q.map((u, i) => ({ x: R0[0] + mix(l.a[0], l.b[0], u), z: R0[1] + mix(l.a[1], l.b[1], u), y: l.y - l.rope.y(u) - HOUSE.drop - HOUSE.h, ang: l.ang, street: l.name, i })));
/** Number Seven, the one house that is printed: alone on the first street from the Door. */
export const SEVEN = HOUSES.find(h => h.street === 'First from the Door');
/** What one picture of the town costs from a place, houses only: near, middle, far, in a lens of 92 degrees. Nothing is taken off for what hides behind something else. */
export const LOD = { near: [36, 12000], mid: [110, 1600], far: [2000, 140] };
export const view = (p, a) => { const n = { near: 0, mid: 0, far: 0 }; for (const h of HOUSES) { const d = hyp(h.x - p[0], h.z - p[1], h.y - p[2]), q = Math.atan2(h.z - p[1], h.x - p[0]) - a; if (hyp(h.x - p[0], h.z - p[1]) > 9 && Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) > .803) continue; if (d < LOD.near[0]) n.near++; else if (d < LOD.mid[0]) n.mid++; else n.far++; } return n; };

// ---- what is seen -----------------------------------------------------------------------------------------------------
/** Can a point be seen from another? Over the land, every 10 m, and the round of the earth is left out. */
export const sees = (x, z, y, tx, tz, ty, S = 10) => { const D = hyp(tx - x, tz - z); for (let s = 25; s < D - 25; s += S) { const k = s / D; if (land(x + (tx - x) * k, z + (tz - z) * k) > y + (ty - y) * k) return false; } return true; };
/** Far things: name, x, z, how high its top is, how wide it is in metres. Heights of the city are those of the Stair Country's own ground. */
export const FAR = [
  ['the roofs of Twelvelock, Twelfth', 914, -2387, 184, 230], ['the roofs of Twelvelock, Sixth', 680, -1880, 140, 260], ['the Hour Bell', 575, -2001, 150, 14], ['Half a mountain, the Hat', 1850, -1640, 262, 380], ['Old Cough, chimney of Kilnback', -600, -1690, 175, 120], ['Soft Iron', -1550, -1950, 80, 200],
  ['the Windharp', -396, -396, 152, 60], ['Saltlantern, the quay', -10, 380, 12, 200], ['the delta, open water', 0, 1200, 0, 1500], ['Fourtables on the Middle Sea', 650, 3050, 40, 450], ['The smoke of the Cinder Coast', -5200, 3100, 900, 900],
  ['Wintermeet, forty lamps', 460, -5120, 16, 1150], ['Keel, seventeen roofs', -950, -4120, 14, 210], ['the Flaw, the edge of the ice', -1000, -6120, 1, 3000], ['The Hush', 4900, -4350, 45, 240], ['the crest of Letter Pass', 607, -3132, 254, 60], ['the Loft', -20, -3160, 620, 26], ['the lamp of the inn', 3946, -3112, 504, 20], ['the Post', 741, -2620, 196, 6],
];

// ---- the Teeth ------------------------------------------------------------------------------------------------------------
/** The row of rocks from the crest up to the Loft: x, z, height of the flat top. The first is a rock beside Nebba's hut, the last the doorstep of the wind house. Three gaps have a line already: `OLD` names the lower end. */
export const TEETH = [[584, -3140, 262], [548, -3122, 276], [510, -3134, 306], [476, -3112, 309], [434, -3120, 333], [397, -3106, 363], [362, -3124, 362], [322, -3112, 374], [284, -3128, 400], [247, -3112, 430], [206, -3124, 432], [168, -3110, 466], [130, -3126, 494], [93, -3118, 498], [55, -3130, 530], [18, -3142, 575]];
export const OLD = [4, 9, 14];
/** Down all the Teeth in one go, arriving with the speed of the last line if the change is done well (at most `keep`). */
export function down(keep = 12, wind = 0) { let v = 2, t = 0; const out = []; for (let i = TEETH.length - 1; i > 0; i--) { const a = TEETH[i], b = TEETH[i - 1], L = hyp(a[0] - b[0], a[1] - b[1]), q = ride(L, a[2] - b[2], 80, wind, false, v); t += q.t + .25; out.push([L, a[2] - b[2], q.end, q.v]); v = q.end === 'there' ? Math.min(keep, q.v) : 2; if (q.end !== 'there') t += q.hand ?? 8; } return { t, out }; }

// ---- the ice ---------------------------------------------------------------------------------------------------------------
/** The middle of the Slow River from the crest to the sledge of the first survey. What fell in lies along it by years: one dark and one pale stripe for each. */
export const ICE = [[520, -3150], [470, -3290], [425, -3450], [375, -3600], [352, -3690]];
export const iceLong = () => ICE.slice(1).reduce((s, p, i) => s + hyp(p[0] - ICE[i][0], p[1] - ICE[i][1]), 0);
export const iceAt = year => { let s = iceLong() * year / 100; for (let i = 1; i < ICE.length; i++) { const [a, b] = ICE[i - 1], [c, d] = ICE[i], l = hyp(c - a, d - b); if (s <= l + 1e-6) return [mix(a, c, s / l), mix(b, d, s / l)]; s -= l; } return ICE[ICE.length - 1]; };

// ---- people, landmarks ---------------------------------------------------------------------------------------------------
/** Nine: id, x, z, colour of the coat. */
export const PEOPLE = [['sovi', 748, -2628, 'e2602c'], ['yessa', -1846, -3118, 'f4c08c'], ['basto', -1862, -3104, '2c5a2a'], ['nebba', 624, -3126, '5b86c9'], ['osk', 541, -3262, 'c9c23a'], ['ivra', -17, -3164, 'b9d7ef'], ['rinn', -25, -3156, 'd23a78'], ['dask', 3899, -3163, '6a2420'], ['hetta', 3944, -3114, '3f9a78']];
export const MARKS = [
  ['post', 'The Post', 'Signpost', 741, -2620, 90], ['post', 'The Bent Third', 'Bridge, 3 lines', 708, -2919, 85], ['post', 'The First Drop', 'Source, presumed', 584, -3108, 70],
  ['ropewalk', 'Number Seven', 'Ropewalk', Math.round(SEVEN.x), Math.round(SEVEN.z), 120], ['ropewalk', 'The Lap', '(not on map)', -1841, -3092, 90], ['ropewalk', 'The Thin One', 'Rock 3', -1846, -3152, 140],
  ['letterpass', 'The Washing', 'Obstruction', 607, -3150, 110], ['letterpass', 'Nineteen Springs', 'Hut', 628, -3124, 75], ['letterpass', 'The Bench for Two', 'Viewpoint', 650, -3240, 80],
  ['slowriver', 'The Scratches', 'Rock, scored', 556, -3212, 70], ['slowriver', 'The Hundred Stripes', 'Ice', 430, -3500, 130], ['slowriver', 'The Sledge That Waited', '(not on map)', 352, -3690, 75],
  ['loft', 'The Loft', 'House, facing SW', -20, -3160, 140], ['loft', 'The Eighth Doorstep', 'Entrance', 0, -3136, 60], ['loft', 'The Sail with a Chair', 'Balloon, hostile', -64, -3204, 130],
  ['lastlamp', 'Last Lamp', 'Relay Station 9', 3946, -3112, 140], ['lastlamp', 'The Bench Outside', 'Bench', 3897, -3161, 70], ['lastlamp', 'The Wood That Leans', 'Timber', 3900, -3400, 100],
];
const DELTA = 'a4552e 4a3764 625a46 7d8450 4a3558 1f4f5a 9c4238 33505c 7d5688 7c4a5e 8c5626 b98a34 e2d3b0 3a2f30 7c5f58 b26a60 a79db8 6a4a2c 2f5f56 b8606a 5e5068 346a62 634357 8f4c30 c67a58 3a3642 5a6584 a83f34 2f6a60'.split(' '), STAIR = 'bfae72 8d938c 5f8a7a 93b3ae d6a85f a9b24a c4514a 4f6e3a 93806e 3c4f86 c9a596 8a3324 a9bcc8 6d5fa0'.split(' ');

// ---- the report --------------------------------------------------------------------------------------------------------------
export function report() {
  const bad = [], must = (ok, what) => { if (!ok) bad.push(what); }, r = v => Math.round(v), say = (...a) => console.log(...a), f1 = v => v.toFixed(1);
  say('GROUND'); for (const [k, x, z, y, R] of PADS) say(` ${k} ${x}, ${z}: pad ${y}, land there ${r(land(x, z, true))}, ${R} m round`); for (const [x, z] of [[650, -3240], [560, -3300], [520, -3400], [590, -3160]]) say(` ${x}, ${z}: ${r(land(x, z))}`);
  { let a = 1e9, b = 0; for (let d = 0; d < 360; d += 15) { const c = Math.cos(d * Math.PI / 180), s = Math.sin(d * Math.PI / 180), y = land(R0[0] + c * HOLE[0] * 1.06, R0[1] + s * HOLE[1] * 1.06); a = Math.min(a, y); b = Math.max(b, y); } say(` rim of the hole ${r(a)} to ${r(b)}, floor ${HOLE[2]}`); for (const [x, z] of [[0, 126], [0, -126], [-101, 0], [101, 0]]) say(`  rim at ${x}, ${z}: ${r(land(...at0(x, z)))}`); }
  say('WAYS'); const way = (k, a, b, max) => { const P = walk(a, b, max), m = measure(P); say(` ${k}: ${r(m.L)} m, up ${r(m.up)}, down ${r(m.down)}, steepest 1 in ${f1(1 / m.worst)}, run ${f1(m.L / 6.4 / 60)} min, ride ${f1(m.L / 13.5 / 60)}`); return P; };
  way('Post to Letter Pass', POST, CREST); way('Post to the south door', POST, SOUTH); way('Letter Pass to the south door', CREST, SOUTH); way('north door to Keel', NORTH, KEEL); way('Letter Pass to the Slow River', CREST, FOOT); way('Slow River to the Hinge', FOOT, HINGE); way('Letter Pass to the Loft', CREST, LOFT, .6); way('the Loft to the south door', LOFT, SOUTH, .6); way('Letter Pass to the Chairs', CREST, CHAIRS); way('Post to the Chairs', POST, CHAIRS); way('the Chairs to Last Lamp', CHAIRS, LAMP); way('Last Lamp to the Hush', LAMP, HUSH); way('Soft Iron to the south door', [-1550, -1950], SOUTH);
  say('ROPE'); for (const L of [12, 20, 30, 38, 60]) say(` span ${L}: empty ${f1(sag(L, 0))}, child ${f1(sag(L, 30))}, one ${f1(sag(L, 80))}, two ${f1(sag(L, 160))}, mule ${f1(sag(L, 320))}`);
  for (const [L, d] of [[20, 1], [20, 2], [38, 1.5], [38, 3], [38, 6], [60, 3], [60, 6], [60, 12]]) say(` ride ${L} m, ${d} lower: ` + [[80, 0], [160, 0], [80, -2], [80, 2]].map(([m, w]) => { const q = ride(L, d, m, w); return `${m} kg wind ${w}: ${q.end} ${f1(q.t)} s${q.end === 'there' ? ' at ' + f1(q.v) : ' left ' + f1(q.left ?? 0)}`; }).join('; '));
  for (const [L, d, w] of [[38, 0, 2], [38, 0, 3], [38, -3, 3], [38, -4, 3]]) { const q = ride(L, d, 80, w, true); say(` coat open, ${L} m, ${d} lower, wind ${w}: ${q.end} ${f1(q.t)} s ${f1(q.v ?? 0)}`); }
  say(' lift ' + [[80, 30], [80, 75], [160, 80], [320, 80], [200, 80]].map(([a, b]) => `${a} over ${b}: ${f1(lift(a, b))} m/s`).join(', '));
  must(ride(38, 3, 80).end === 'there' && ride(38, 0, 80).end === 'belly' && ride(38, 0, 80, 2, true).end === 'there', 'the rule of the rope');
  { const d = down(), slow = down(2); say(` the Teeth: ${TEETH.length} rocks, ${r(d.out.reduce((s, o) => s + o[0], 0))} m of line, ${TEETH[15][2] - TEETH[0][2]} m down in ${r(d.t)} s with every change caught, ${r(slow.t)} s with none; gaps ${d.out.map(o => r(o[0])).join(' ')}; falls ${d.out.map(o => o[1]).join(' ')}; ends ${d.out.map(o => o[2] === 'there' ? f1(o[3]) : 'BELLY').join(' ')}`); for (const [x, z, y] of TEETH) { const g = land(x, z), n = Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map(k => land(x + 9 * Math.cos(k * .785), z + 9 * Math.sin(k * .785)))); must(y > g + 4, `the tooth at ${x} is under the ground (${r(g)})`); say(`  tooth ${x}, ${z}: top ${y}, stands ${r(y - g)} m out of the ground, ${r(y - n)} on its deep side`); } must(TEETH.every((p, i) => !i || hyp(p[0] - TEETH[i - 1][0], p[1] - TEETH[i - 1][1], p[2] - TEETH[i - 1][2]) <= ROPE.long), 'a gap of the Teeth is longer than a line'); for (const v of [2, 8, 12, 14]) for (const w of [0, 1]) { const q = ride(39, -1, 80, w, false, v); say(`  the Step Up, entered at ${v}, wind ${w}: ${q.end} ${q.end === 'there' ? f1(q.v) : 'left ' + f1(q.left)}`); } }
  for (const [k, L, d] of [['the children\'s line at the Post', 22, 2], ['the Slot', hyp(SLOT[0][0] - SLOT[1][0], SLOT[0][1] - SLOT[1][1]), 2]]) say(` ${k}, ${f1(L)} m, ${d} lower: ` + [30, 80, 115, 160].map(m => { const q = ride(L, d, m); return `${m} kg hangs ${f1(sag(L, m))}, ${q.end} ${f1(q.t)} s ${q.end === 'there' ? 'at ' + f1(q.v) : 'left ' + f1(q.left)}`; }).join('; ') + `; a mule on three lines hangs ${f1(sag(L, 320 / 3))}, on two ${f1(sag(L, 160))}, on one ${f1(sag(L, 320))}`);
  say('TOWN'); say(` ${HOUSES.length} houses on ${LINES.length} streets, ${r(LINES.reduce((s, l) => s + l.L, 0))} m of street, floors ${r(Math.min(...HOUSES.map(h => h.y)))} to ${r(Math.max(...HOUSES.map(h => h.y)))}, ${r(HOUSES.length * 3.6)} people`);
  for (const l of LINES) { const q = l.q, i = q.length >> 1, one = hang(l.L, q.filter((_, k) => k !== i).map(u => [u, HOUSE.kg])), up = q.map((u, k) => k === i ? null : l.rope.y(u) - one.y(u)).filter(v => v !== null); say(`  ${l.name}: ${r(l.L)} m, ${l.n} houses, hangs ${f1(l.rope.y(.5))}, pull ${r(l.rope.H / 2000)} kN in each rope; when the middle house goes the others move ${up.map(v => v.toFixed(2)).join(' ')}`); must(l.rope.H / 2 < 1.6e6 / 6, l.name + ': rope too weak'); }
  { let m = 1e9, w = ''; for (let i = 0; i < HOUSES.length; i++) for (let j = i + 1; j < HOUSES.length; j++) { const a = HOUSES[i], b = HOUSES[j]; if (Math.abs(a.y - b.y) > HOUSE.h + 1.2) continue; const d = gap(a, b); if (d < m) { m = d; w = `${a.street} ${a.i} and ${b.street} ${b.i}`; } } say(` nearest two houses: ${f1(m)} m (${w})`); must(m > 2.4, 'two houses touch: ' + w); }
  for (const h of HOUSES) { must(land(h.x, h.z) < h.y - 6, `${h.street} ${h.i} stands in the rock`); for (const [k, a, b, R] of PILLARS) must(hyp(h.x - R0[0] - a, h.z - R0[1] - b) > R + 3, `${h.street} ${h.i} touches ${k}`); }
  { let best = [0]; const S = [...HOUSES.map(h => [h.x, h.z, h.y + 1.6]), [...at0(0, 0), LAPNET.y + 1.6], [...SOUTH, 419.6], [...NORTH, 409.6]]; for (const p of S) for (let a = 0; a < 16; a++) { const v = view(p, a / 8 * Math.PI), c = v.near * LOD.near[1] + v.mid * LOD.mid[1] + v.far * LOD.far[1]; if (c > best[0]) best = [c, p.map(r), a * 22.5, v]; } say(' dearest look at the houses', JSON.stringify(best)); }
  { const y = 446, d = y - HOLE[2]; let v = 0, t = 0, s = 0; while (s < d - 8) { v = Math.min(46, v + 21 * 1.12 / 120); s += v / 120; t += 1 / 120; } say(` from a street to the old rope at the bottom: ${r(d - 8)} m, ${f1(t)} s, ${r(v)} m/s`); }
  say('ICE'); { const L = iceLong(); say(` from the crest to the sledge ${r(L)} m in 100 years: ${f1(L / 100)} m a year, ${(L / 365).toFixed(1)} cm a day`); for (const y of [1, 19, 61, 100]) say(`  year ${y}: ${iceAt(y).map(r)}, ${r(L * y / 100)} m down`); say(`  the chair has gone ${r(L * .19)} m in ${19 * 365} mornings; from there to the foot ${81} years`); const q = iceAt(19); must(hyp(q[0] - PEOPLE[4][1], q[1] - PEOPLE[4][2]) < 80, 'Osk does not sit beside his year'); }
  say('SIGHT'); for (const [k, x, z, y] of [['south door', ...SOUTH, 420], ['north door', ...NORTH, 410], ['top of the Bread', ...at0(46, 18), 524], ['the Loft', ...LOFT, 617], ['the chair under the sail', ...LOFT, 725], ['the Chairs', ...CHAIRS, 463], ['on the way to the inn from the north', 3900, -3400, 328], ['the ledge', 650, -3240, 326], ['Last Lamp', ...LAMP, 484], ['the Post', ...POST, 194]]) say(` ${k}: ` + FAR.filter(f => hyp(f[1] - x, f[2] - z) > 90).map(f => { const D = hyp(f[1] - x, f[2] - z); return sees(x, z, y, f[1], f[2], f[3]) ? `${f[0]} ${(D / 1000).toFixed(1)} km, ${(f[4] / D * 57.3).toFixed(1)} wide, ${((y - f[3]) / D * 57.3).toFixed(1)} down` : null; }).filter(Boolean).join('; '));
  for (const [k, a] of [['from the Chairs', CHAIRS], ['from the Hush', HUSH]]) { const P = walk(a, LAMP), B = MARKS.find(m => m[1] === 'The Bench Outside'), q = (x, z, y) => { let L = 0, best = 0; for (let i = P.length - 1; i > 0; i--) { L += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (sees(...P[i - 1], land(...P[i - 1]) + 1.7, x, z, y, 8)) best = L; } return best; }; say(` ${k}: the lamp of the inn (22 m up) is seen first from ${r(q(LAMP[0], LAMP[1], 504))} m, whoever sits on the bench sees you from ${r(q(B[3], B[4], land(B[3], B[4]) + 1.2))} m`); }
  say('LANDMARKS'); must(MARKS.length === 18, 'three for each of six pages'); for (const m of MARKS) { say(` ${m[0]} | ${m[1]} | ${m[2]} | ${m[3]}, ${m[4]} | ${r(land(m[3], m[4]))} | ${m[5]}`); for (const o of MARKS) if (o !== m) must(hyp(m[3] - o[3], m[4] - o[4]) > 24, `${m[1]} and ${o[1]} stand on each other`); } const names = new Set(FM.map(m => m[1])); must(MARKS.every(m => !names.has(m[1])), 'a landmark has a name of the ice coast');
  say('PEOPLE'); for (const p of PEOPLE) { const near = [...DELTA, ...STAIR, ...FP.map(o => o[4]), ...PEOPLE.filter(o => o !== p).map(o => o[3])].map(h => [away(p[3], h), h]).sort((a, b) => a[0] - b[0])[0]; say(` folds.${p[0]} ${p[1]}, ${p[2]} coat ${p[3]}, nearest other coat ${near[0]} (${near[1]})`); must(near[0] >= 45, p[0] + ': coat too near ' + near[1]); }
  say(bad.length ? 'WRONG: ' + bad.join('; ') : 'All checks hold.'); return bad.length;
}
const corners = h => { const c = Math.cos(h.ang), s = Math.sin(h.ang); return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([p, q]) => [h.x + c * p * HOUSE.l / 2 - s * q * HOUSE.w / 2, h.z + s * p * HOUSE.l / 2 + c * q * HOUSE.w / 2]); };
const gap = (a, b) => { const P = corners(a), Q = corners(b); let best = -1e9; for (const S of [P, Q]) for (let i = 0; i < 4; i++) { const p = S[i], q = S[(i + 1) % 4], l = hyp(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / l, nz = -(q[0] - p[0]) / l, e = [P, Q].map(T => T.map(t => t[0] * nx + t[1] * nz)); best = Math.max(best, Math.min(...e[1]) - Math.max(...e[0]), Math.min(...e[0]) - Math.max(...e[1])); } return best; };
export { corners, steep };
if (process.argv[1]?.endsWith('folds.mjs')) process.exitCode = report() ? 1 : 0;
