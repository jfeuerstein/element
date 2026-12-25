/** The Floe Coast on paper: forty floes of Wintermeet in both settings, houses, streets, roads, landmarks. Data and geometry; nothing of the game reads it. docs/world/floe-coast.md is written from its numbers.
 * `node tools/world/floe.mjs` prints every number of the sheet and checks it; `node tools/world/floe-draw.mjs` draws the plans. Metres, +x east, +z south, 0, 0 the middle of the delta. */
import * as A from './atlas.mjs'; import { height, shore, curve } from './shape.mjs';
export const C = [460, -5120], ROCK = [398, -5072];                 // middle of the city; the stone under Restless
export const WIND = -Math.PI * 0.75;                                // every bow points into the north-west wind: angle of (x, z)
const TRACK = Math.atan2(-0.766, 0.643);                            // the way the ship came in: from north-east
/** name, size (L M S), side of the city, care, what its kitchen makes. The order is the order of the song. */
export const TOWNS = [
  ['Restless', 'M', 'mid', 'A', 'fish soup with a story'], ['Supper', 'L', 'mid', 'A', 'half of the red stew'], ['Seconds', 'L', 'mid', 'A', 'the other half'], ['Guest', 'M', 'mid', 'A', 'porridge from a ship\'s kettle'], ['Elbow', 'S', 'mid', 'B', 'dumplings, too hot'], ['Thimble', 'M', 'mid', 'A', 'broth through a quilted funnel'], ['Blue Spoon', 'S', 'mid', 'C', 'sour milk, one spoon for all'], ['Both Sides', 'M', 'mid', 'B', 'fried on one side, raw on the other'],
  ['Aunt\'s Side', 'M', 'land', 'C', 'more'], ['Right Boot', 'M', 'land', 'C', 'the same, they say better'], ['Lend Me', 'M', 'land', 'B', 'whatever you brought'], ['Borrowed', 'S', 'land', 'C', 'next door\'s soup'], ['Kettleside', 'L', 'land', 'B', 'black tea, never empty'], ['Left Boot', 'M', 'land', 'A', 'barley tea with fat'], ['Thursday', 'S', 'land', 'C', 'Wednesday\'s soup'], ['Good Enough', 'M', 'land', 'B', 'noodles of uneven length'],
  ['Dry Socks', 'M', 'lee', 'B', 'steamed buns, from the laundry'], ['Hush-Now', 'M', 'lee', 'C', 'warm milk'], ['Whistlebread', 'M', 'lee', 'B', 'bread that whistles as it cools'], ['Button Box', 'S', 'lee', 'C', 'small dumplings, sorted'], ['Bellyful', 'L', 'lee', 'A', 'bean stew by weight'], ['Overslept', 'S', 'lee', 'C', 'breakfast, all day'], ['Candle End', 'S', 'lee', 'C', 'roe on toast by one candle'], ['Low Voice', 'M', 'lee', 'A', 'honey for the throat'],
  ['North Door', 'L', 'far', 'B', 'smoked char'], ['Patience', 'M', 'far', 'B', 'nothing yet'], ['Herringbone', 'M', 'far', 'C', 'herring, eaten in rows'], ['Loose Net', 'S', 'far', 'C', 'what got away'], ['Salt Lid', 'M', 'far', 'C', 'pickles under a stone'], ['Last In', 'S', 'far', 'B', 'leftovers, excellent'], ['Ask Again', 'M', 'far', 'C', 'soup of the day; ask again'], ['Crumb', 'S', 'far', 'C', 'one biscuit'],
  ['Brick', 'L', 'weather', 'A', 'baked roots out of the snow'], ['Cold Shoulder', 'M', 'weather', 'B', 'cold meat, of course'], ['Tilt', 'S', 'weather', 'A', 'soup in a bowl with one high side'], ['Old Rope', 'M', 'weather', 'C', 'long noodles'], ['New Rope', 'M', 'weather', 'C', 'longer noodles'], ['Windfall', 'S', 'weather', 'C', 'dried apples from the south'], ['Knuckle', 'L', 'weather', 'B', 'bone broth'], ['Skittle', 'S', 'weather', 'C', 'nine round potatoes'],
].map(([name, size, side, care, dish], i) => ({ n: i + 1, name, size, side, care, dish, r: { L: 88, M: 70, S: 50 }[size] }));
/** The place that is left free every winter; in one of the endings somebody comes back to it. */
export const ROOM = { n: 41, name: 'the Room', size: 'S', side: 'mid', care: 'A', dish: 'nothing; it is laid all the same', r: 44 };
const ALL = [...TOWNS, ROOM];
const SIDE = { mid: [0, 0], land: [0.12, 1], lee: [1, 0.12], far: [-0.05, -1], weather: [-1, -0.1] };
let seed = 40; export const rnd = () => { seed = Math.imul(seed ^ (seed >>> 15), 2246822519) ^ Math.imul(seed ^ (seed >>> 13), 3266489917) | 0; seed = (seed + 0x9e3779b9) | 0; return ((seed ^ (seed >>> 16)) >>> 0) / 4294967296; };
const hyp = Math.hypot, by = n => ALL.findIndex(t => t.name === n);
/** Pairs that face each other over the way the ship broke: that way is the Long Street. Inner end first. */
const PAIRS = [['Supper', 'Seconds'], ['Salt Lid', 'Ask Again'], ['North Door', 'Patience']];
/** Long Street from the Room outwards: which towns lie on its two sides. It goes round Elbow. */
export const LONG = [['Supper', 'Seconds'], ['Elbow', 'Seconds'], ['Elbow', 'Ask Again'], ['Salt Lid', 'Ask Again'], ['North Door', 'Patience']];
export const STREET = 17, SEAM = [6, 10];                            // width of the Long Street, of the other seams
const clip = (P, nx, nz, d, tag) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], u = a[0] * nx + a[1] * nz - d, v = b[0] * nx + b[1] * nz - d; if (u <= 0) o.push(u <= 0 && v > 0 ? [a[0], a[1], a[2]] : a); if (u <= 0 !== v <= 0) { const t = u / (u - v); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, u <= 0 ? tag : a[2]]); } } return o; };
export const area = P => Math.abs(P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
export const inside = (P, x, z, pad = 0) => { let ok = true, s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, d = ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / l; if (!s) s = Math.sign(area2(P)); if (d * s < pad) { ok = false; break; } } return ok; };
const area2 = P => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
/** The winter setting: every floe grown against its neighbours until only seams are left. */
export function winter() {
  const T = ALL, n40 = T.length, dx = Math.cos(TRACK), dz = Math.sin(TRACK), nx = -dz, nz = dx, X = T.map(t => { const s = SIDE[t.side], q = t.side === 'mid' ? 90 : 330; return [s[0] * q + (rnd() - .5) * (s[0] ? 160 : 330), s[1] * q + (rnd() - .5) * (s[1] && Math.abs(s[1]) > .5 ? 160 : 330)]; });
  const o = [48, -56], fix = by('Restless'); let along = [70, 225, 370];
  for (let k = 0; k < 6000; k++) {
    PAIRS.forEach(([a, b], i) => { for (const [q, s] of [[by(a), -1], [by(b), 1]]) { const h = T[q].r * .93 + STREET / 2; X[q] = [o[0] + dx * along[i] + nx * s * h, o[1] + dz * along[i] + nz * s * h]; } });
    X[by('the Room')] = [o[0] - dx * 42, o[1] - dz * 42]; X[fix] = [ROCK[0] - C[0], ROCK[1] - C[1]];
    for (let i = 0; i < n40; i++) for (let j = i + 1; j < n40; j++) { const a = X[i], b = X[j], ex = b[0] - a[0], ez = b[1] - a[1], d = hyp(ex, ez) || 1, w = (T[i].r + T[j].r) * .94 - d; if (w > 0) { const f = w * .5 / d; a[0] -= ex * f; a[1] -= ez * f; b[0] += ex * f; b[1] += ez * f; } }
    const g = .0016 * (1 - k / 7000); for (let i = 0; i < n40; i++) { const s = SIDE[T[i].side]; X[i][0] -= X[i][0] * g - s[0] * .22 * (k < 3500); X[i][1] -= X[i][1] * g - s[1] * .22 * (k < 3500); }
  }
  const cells = T.map((t, i) => { let P = []; const n = 11, a0 = rnd() * 6; for (let k = 0; k < n; k++) { const a = a0 + k / n * Math.PI * 2, r = t.r * (1.1 + .1 * rnd()); P.push([X[i][0] + Math.cos(a) * r, X[i][1] + Math.sin(a) * r, -1]); } const raw0 = P; let Q = P;
    for (let j = 0; j < n40; j++) if (j !== i) { const ex = X[j][0] - X[i][0], ez = X[j][1] - X[i][1], d = hyp(ex, ez); if (d > (t.r + T[j].r) * 1.35) continue; const m = (d * d + t.r ** 2 - T[j].r ** 2) / (2 * d), street = LONG.some(([a, b]) => (by(a) === i && by(b) === j) || (by(a) === j && by(b) === i)), w = street ? STREET : SEAM[0] + (SEAM[1] - SEAM[0]) * (((i * 7 + j * 7 + i * j) % 11) / 10); const ux = ex / d, uz = ez / d, D = X[i][0] * ux + X[i][1] * uz + m; Q = clip(Q, ux, uz, D, j); P = clip(P, ux, uz, D - w / 2, j); }
    return { ...t, x: X[i][0], z: X[i][1], P, raw: Q }; });
  return cells;
}
/** Two convex shapes: how deep they overlap and which way out, `gap` metres kept between them. */
const push = (P, Q, gap) => { let best = 1e9, bx = 0, bz = 0; for (const [S, s] of [[P, 1], [Q, -1]]) for (let i = 0; i < S.length; i++) { const a = S[i], b = S[(i + 1) % S.length], l = hyp(b[0] - a[0], b[1] - a[1]); if (l < .5) continue; let nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; if (area2(S) < 0) { nx = -nx; nz = -nz; } let m = -1e9, n = 1e9; for (const p of S) m = Math.max(m, p[0] * nx + p[1] * nz); const O = S === P ? Q : P; for (const p of O) n = Math.min(n, p[0] * nx + p[1] * nz); const d = m - n + gap; if (d < best) { best = d; bx = nx * s; bz = nz * s; } } return [best, bx, bz]; };
export const apart = (P, Q) => -push(P, Q, 0)[0];
/** The spring setting: the same forty shapes, only moved, met again in another order round the one that never moved. How far each has gone is all that is kept. */
export function spring(W, gap = 6) {
  const fix = by('Restless'), r0 = ROCK[0] - C[0], r1 = ROCK[1] - C[1], M = W.map((t, i) => { if (i === fix) return [0, 0]; const ex = t.x - r0, ez = t.z - r1, a = Math.atan2(ez, ex) + 2.35 + .5 * Math.sin(i * 2.4), d = hyp(ex, ez) * (1.15 + .35 * Math.sin(i * 1.7)) + 60; return [r0 + Math.cos(a) * d - t.x, r1 + Math.sin(a) * d - t.z]; }), at = i => W[i].P.map(p => [p[0] + M[i][0], p[1] + M[i][1]]);
  for (let k = 0; k < 2600; k++) { const pull = k < 2200 ? .006 : 0; for (let i = 0; i < W.length; i++) if (i !== fix) { const x = W[i].x + M[i][0] - r0, z = W[i].z + M[i][1] - r1; M[i][0] -= x * pull; M[i][1] -= z * pull; } const S = W.map((_, i) => at(i)); for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) { if (hyp(W[i].x + M[i][0] - W[j].x - M[j][0], W[i].z + M[i][1] - W[j].z - M[j][1]) > 240) continue; const [d, nx, nz] = push(S[i], S[j], gap); if (d <= 0) continue; const a = i === fix ? 0 : j === fix ? 1 : .5, mv = (q, x, z) => { M[q][0] += x; M[q][1] += z; for (const p of S[q]) { p[0] += x; p[1] += z; } }; mv(i, -nx * d * a, -nz * d * a); mv(j, nx * d * (1 - a), nz * d * (1 - a)); } }
  return M;
}
export const OPEN = 1.13, WIDE = 1.35;                               // how much further from the stone: by day when the city breathes; for good when it is printed as water
export const moved = (W, M, f = 1) => W.map((t, i) => { const x = t.x + M[i][0], z = t.z + M[i][1], r0 = ROCK[0] - C[0], r1 = ROCK[1] - C[1], ox = M[i][0] + (x - r0) * (f - 1), oz = M[i][1] + (z - r1) * (f - 1), q = t.name === 'Restless' ? [0, 0] : [ox, oz]; return { ...t, x: t.x + q[0], z: t.z + q[1], P: t.P.map(p => [p[0] + q[0], p[1] + q[1], p[2]]), go: q }; });
/** Hulls of one town: rows across the wind, every fifth place left open as a yard, the court free in the middle. Local to the city. */
export function hulls(t) { if (t.name === 'the Room') return []; const c = Math.cos(WIND), s = Math.sin(WIND), H = [], court = { L: 21, M: 17, S: 13 }[t.size]; for (let i = -9; i <= 9; i++) for (let j = -14; j <= 14; j++) { if ((((j + i * 2) % 5) + 5) % 5 === 3) continue; const u = i * 17.5 + ((j & 1) ? 3 : -3), v = j * 8.8, x = t.x + c * u - s * v, z = t.z + s * u + c * v; if (hyp(x - t.x, z - t.z) < court + 7) continue; const ok = [[6.5, 3], [6.5, -3], [-6.5, 3], [-6.5, -3]].every(([a, b]) => inside(t.P, x + c * a - s * b, z + s * a + c * b, 7)); if (ok) H.push([x, z, (j & 1) ? 1 : 0, ((i * 5 + j * 3) % 8 + 8) % 8]); } return H; }
/** Seams: who lies beside whom, how long, how wide, and the net of streets. */
export function seams(W) { const L = [], N = []; const node = p => { let k = N.findIndex(q => hyp(q[0] - p[0], q[1] - p[1]) < 9); if (k < 0) { N.push([p[0], p[1]]); k = N.length - 1; } return k; };
  W.forEach((t, i) => t.raw.forEach((a, k) => { const b = t.raw[(k + 1) % t.raw.length], j = a[2]; if (!(j > i)) return; const len = hyp(b[0] - a[0], b[1] - a[1]); if (len > 7) L.push({ i, j, len, a: node(a), b: node(b), p: [a, b] }); })); return { L, N }; }
export const path = (net, from, to) => { const D = net.N.map(() => 1e9), done = new Set(); let s = 0; const near = p => { let m = 1e9, k = 0; net.N.forEach((q, i) => { const d = hyp(q[0] - p[0], q[1] - p[1]); if (net.L.some(l => l.a === i || l.b === i) && d < m) { m = d; k = i; } }); return k; }; s = near(from); D[s] = 0; for (;;) { let u = -1; D.forEach((d, i) => { if (!done.has(i) && d < 1e9 && (u < 0 || d < D[u])) u = i; }); if (u < 0) break; done.add(u); for (const l of net.L) for (const [a, b] of [[l.a, l.b], [l.b, l.a]]) if (a === u) D[b] = Math.min(D[b], D[u] + l.len); } return to ? D[near(to)] : D; };
export const world = p => [p[0] + C[0], p[1] + C[1]];

// ---- the ice ------------------------------------------------------------------------------------------------
/** Black and grey lanes across the winter ice, where it opened and froze again: middle line in km, half its width in metres, thickness in the middle in cm. */
export const LANES = [
  { id: 'First Reach', w: 17, cm: 4, sway: .2, p: [[-0.3, -4.5], [0.1, -4.44], [0.37, -4.46], [0.7, -4.45], [1.1, -4.56]] },
  { id: 'Keel Reach', w: 22, cm: 4.6, p: [[-0.42, -4.42], [-0.36, -4.75], [-0.42, -5.1], [-0.3, -5.6]] },
  { id: 'Ship\'s Way', w: 13, cm: 5, p: [[0.875, -5.6], [1.05, -5.84], [1.2, -6.06]] },
  { id: 'The Plait, near', w: 14, cm: 4.4, p: [[1.12, -5.05], [1.2, -5.3], [1.36, -5.42], [1.34, -5.75]] },
  { id: 'The Plait, middle', w: 12, cm: 4, p: [[1.3, -4.95], [1.42, -5.26], [1.34, -5.42], [1.5, -5.8]] },
  { id: 'The Plait, far', w: 18, cm: 5.2, p: [[1.5, -4.9], [1.56, -5.3], [1.66, -5.5], [1.62, -5.85]] },
  { id: 'Long Reach', w: 32, cm: 4.4, p: [[2.02, -5.52], [2.2, -5.36], [2.42, -5.24], [2.62, -5.24]] },
];
/** The Board: a black field with white pans in it, the playground of the coast. Middle, half axes in metres; `pan` answers the distance to the edge of the nearest pan (inside: more than 0). */
export const BOARD = [-930, -5270, 330, 235];
const h2 = (i, j, k) => { const q = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return q - Math.floor(q); };
export const PANS = []; for (let i = -5; i <= 5; i++) for (let j = -4; j <= 4; j++) { const x = BOARD[0] + i * 66 + (j & 1) * 33 + (h2(i, j, 1) - .5) * 26, z = BOARD[1] + j * 58 + (h2(i, j, 2) - .5) * 26; if (((x - BOARD[0]) / (BOARD[2] - 25)) ** 2 + ((z - BOARD[1]) / (BOARD[3] - 25)) ** 2 < 1) PANS.push([x, z, 7 + 9 * h2(i, j, 3)]); }
const pan = (x, z) => { let m = -1e9; for (const p of PANS) m = Math.max(m, p[2] - hyp(x - p[0], z - p[1])); return m; };
const seg = (x, z, P) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))); m = Math.min(m, hyp(x - a[0] - ex * t, z - a[1] - ez * t)); } return m; };
const LINE = LANES.map(l => ({ ...l, c: curve(l.p, false, 10), x0: Math.min(...l.p.map(q => q[0])) - .1, x1: Math.max(...l.p.map(q => q[0])) + .1 }));
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const POOL = [1920, -5680], FLAW = -6120;                      // the pool that never freezes; where the fast ice ends
let W0; const inFloe = (x, z) => { W0 ??= winter(); return W0.find(t => t.n < 41 && hyp(x - t.x - C[0], z - t.z - C[1]) < t.r * 1.3 && inside(t.P, x - C[0], z - C[1])); };
/** How thick the winter ice is at a place, in cm. 0 is water; land and floes answer 400. The whole field is these few numbers: nothing has to be stored. */
export function ice(x, z) {
  const d = -shore(x / 1000, z / 1000) * 1000; if (d <= 0) return 400; if (inFloe(x, z)) return 400; const wob = Math.sin(x / 61 + Math.sin(z / 83)) * Math.cos(z / 47 + Math.sin(x / 71));
  let h = 48 + 72 * Math.exp(-d / 260) + 11 * wob; const flaw = z - (FLAW + 60 * Math.sin(x / 300)); h *= smooth(flaw / 240); if (flaw < 12) return 0;
  if (Math.abs(d - 55) < 9) h = Math.min(h, mix(7, h, smooth((Math.abs(d - 55) - 3) / 6)));                         // the Hinge: the tide works here twice a day
  const q = hyp(x - POOL[0], z - POOL[1]) + 6 * wob; if (q < 48) return 0; if (q < 150) h = Math.min(h, q < 78 ? 5 + (q - 48) * .5 : 20 + (q - 78) * .7);
  for (const l of LINE) if (x / 1000 > l.x0 && x / 1000 < l.x1) { const e = seg(x / 1000, z / 1000, l.c) * 1000 + 3 * wob; if (e < l.w * 1.5) h = Math.min(h, mix(l.cm + (l.sway ?? .4) * wob, h, smooth((e - l.w * .7) / (l.w * .8)))); }
  const b = 1 - hyp((x - BOARD[0]) / BOARD[2], (z - BOARD[1]) / BOARD[3]) + .03 * wob; if (b > 0) h = Math.min(h, mix(h, mix(4 + .2 * wob, 38, smooth((pan(x, z) + 1) / 2)), smooth(b / .1)));                            // black, and white where a pan was caught in it
  const c = hyp(x - C[0], z - C[1]); if (c < 640) h = Math.max(h, c < 600 ? 32 : 32 * (1 - smooth((c - 600) / 40))); return Math.max(h, 2.5);
}
// ---- the bend -----------------------------------------------------------------------------------------------
/** How much deeper the ice bends under something moving at v m/s than under the same thing at rest. After Takizawa 1988: quiet to 3.5, three times as deep at 5.8, from 8 on less than at rest. One curve for all ice, so that it can be learnt. */
const DIP = [[0, 1], [3.5, 1.05], [5, 1.8], [5.8, 3], [6.6, 2.6], [8, .95], [9.6, .6], [13, .5], [30, .45]];
export const dip = v => { for (let i = 1; i < DIP.length; i++) if (v <= DIP[i][0]) { const [a, p] = DIP[i - 1], [b, q] = DIP[i]; return p + (q - p) * (v - a) / (b - a); } return .45; };
/** Load over what the ice bears for certain (3.5 kg on a square centimetre of thickness, Gold 1971). Under 1 quiet, to 2 it sings, to 3.4 it stars and holds for `HOLD` seconds, over that it opens. */
export const strain = (v, cm, kg = 80) => kg * dip(v) / (3.5 * cm * cm);
export const says = s => s < 1 ? 'quiet' : s < 2 ? 'sings' : s < 3.4 ? 'stars' : 'opens';
export const pitch = cm => 3200 / cm;                                // Hz: thin ice sings high (4.3 cm: 750 Hz measured on a lake)
// ---- places outside the city ---------------------------------------------------------------------------------
export const KEEL = [-950, -4120], HUSH = [4900, -4350];
const pol = (c, r, a) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
export const SLIP = [[-893, -4177], [-730, -4346]];                   // the Long Slip: from the boat that is being built to the sea
export const FAILED = [...Array(17)].map((_, i) => { const row = i < 7 ? 0 : 1, k = row ? i - 7 : i, a = row ? .15 + k * .47 : .35 + k * .62; return [...pol(KEEL, row ? 92 : 56, a + (row ? 0 : .1)), a + Math.PI / 2 + (k % 3 - 1) * .16]; });
export const HULL41 = [4985, -4285, -.72];                           // the forty-first town's last hull, right way up, bow to the sea
export const BEACH = [640, -4320];                                  // where the big ferry leaves when the sea is open
export const COUNT = [4700, -4090];                                  // the hill from which all lamps of the city can be seen
export const TRACK_LOOP = [[4742, -4392], [4800, -4470], [4900, -4500], [5010, -4455], [5050, -4350], [4985, -4300], [4900, -4330], [4850, -4400], [4742, -4392]];
/** The ways of the sheet, in metres. */
export const WAY = {
  'Slow River to the city': [[360, -3720], [390, -3819], [380, -3959], [366, -4183], [366, -4300], [374, -4470], [448, -4660]],
  'Slow River to Keel': [[360, -3720], [180, -3900], [-120, -4010], [-357, -4065], [-700, -4100], [-900, -4120]],
  'Keel to the city': [[-893, -4177], [-730, -4346], [-560, -4560], [-360, -4800], [-130, -4950], [10, -5010]],
  'City to the Breathing Hole': [[1010, -4960], [1180, -5120], [1300, -5300], [1560, -5480], [1830, -5650]],
  'Breathing Hole to the Hush': [[1990, -5610], [2220, -5350], [2464, -5180], [2700, -5010], [3240, -4830], [3800, -4700], [4300, -4500], [4680, -4390]],
  'Last Lamp to the Hush': [[4359, -3844], [4420, -3960], [4560, -4130], [4700, -4290]],
};
// ---- people and landmarks ------------------------------------------------------------------------------------
/** Where in a town, in metres from its middle; `null` for places outside. */
export const PEOPLE = [
  ['tolva', 'Restless', -6, 9, 'c9ced6'], ['mirrel', 'Low Voice', 5, -7, '8e2f86'], ['ruvan', 'Elbow', -8, 14, 'c2331a'], ['smew', null, 1990, -5668, 'f0b62e'],
  ['oddo', 'Supper', 4, -10, '7a1238'], ['bexa', 'Seconds', -6, 8, 'd98a72'], ['ilko', 'Brick', 12, 10, '4fa39a'], ['varri', null, -884, -4166, '17181c'], ['esker', null, 4972, -4274, 'e6e2d6'],
];
/** page, name, on the old map, town or null, x, z, range of a bearing. */
export const MARKS = [
  ['hinge', 'The Hinge', 'Shoreline', null, 366, -4259, 80], ['hinge', 'The Spoon Line', 'Safe Route', null, 370, -4370, 75], ['hinge', 'First Reach', 'Ice, sound', null, 372, -4462, 90],
  ['keel', 'The Long Slip', 'Slipway', null, -811, -4262, 110], ['keel', 'Next Year', 'Vessel, incomplete', null, -893, -4177, 90], ['keel', 'The Good Roof', 'Wreck 4', null, 0, 0, 75],
  ['supper', 'The Hot Half', 'Kitchen 2', 'Supper', 0, 0, 80], ['supper', 'The Passing Place', 'Street, 17 m', null, 0, 0, 80], ['supper', 'The Better Half', 'Kitchen 3', 'Seconds', 0, 0, 80],
  ['brick', 'The Hall Again', 'Hall, permanent', 'Brick', 0, -26, 110], ['brick', 'The Cutting Floor', 'Snow', null, -140, -5130, 95], ['brick', 'Tilt', 'Level Ground', 'Tilt', 0, 0, 80],
  ['breathing', 'The Queue', 'Fishing Ground', null, 1920, -5628, 90], ['breathing', 'Smew\'s Chair', '(not on map)', null, 1988, -5668, 70], ['breathing', 'The Large One', 'Reef, uncharted', null, 1916, -5690, 130],
  ['hush', 'The Last Sound', 'Limit of Survey', null, 4680, -4390, 80], ['hush', 'Two Sets of Tracks', 'No Inhabitants', null, 4900, -4500, 70], ['hush', 'The Right Way Up', '(not on map)', null, 4985, -4285, 90],
  ['wintermeet', 'The Room', 'Town 41', 'the Room', 0, 0, 90], ['wintermeet', 'Restless', 'Mooring Stone', 'Restless', 0, 0, 90], ['wintermeet', 'The Table', 'Assembly', 'Guest', 0, 0, 85],
];
export const place = (W, town, x, z, name) => { if (name === 'The Passing Place') return between(W, 'Supper', 'Seconds'); if (name === 'The Good Roof') return FAILED[3].slice(0, 2); if (!town) return [x, z]; const t = W.find(q => q.name === town); return [t.x + C[0] + x, t.z + C[1] + z]; };
/** Middle of the street between two towns. */
export const between = (W, a, b) => { const i = W.findIndex(t => t.name === a), j = W.findIndex(t => t.name === b), t = W[i], k = t.raw.findIndex(p => p[2] === j); if (k < 0) return null; const p = t.raw[k], q = t.raw[(k + 1) % t.raw.length]; return [(p[0] + q[0]) / 2 + C[0], (p[1] + q[1]) / 2 + C[1]]; };
/** The middle line of Long Street, from the Room out to the open ice. */
export const longStreet = W => { const id = n => W.findIndex(t => t.name === n), out = []; let last = world([W[id('the Room')].x, W[id('the Room')].z]); for (const [a, b] of LONG) { const t = W[id(a)], j = id(b), k = t.raw.findIndex(p => p[2] === j); if (k < 0) throw new Error(`${a} and ${b} do not lie side by side`); const e = [t.raw[k], t.raw[(k + 1) % t.raw.length]].map(world).sort((p, q) => hyp(p[0] - last[0], p[1] - last[1]) - hyp(q[0] - last[0], q[1] - last[1])); for (const p of e) if (!out.length || hyp(p[0] - last[0], p[1] - last[1]) > 6) { out.push(p); last = p; } } return out; };
/** What one picture costs from a place: hulls, halls, bridges in a lens of 92 degrees, by distance. Nothing is taken off for what hides behind something else. */
export const LOD = { near: [48, 11000], mid: [200, 1400], far: [620, 90] };
export function view(W, p, a, wide = 92) { const n = { near: 0, mid: 0, far: 0 }, x0 = p[0] - C[0], z0 = p[1] - C[1], half = wide / 2 * Math.PI / 180, on = (x, z) => { const d = hyp(x - x0, z - z0), q = Math.atan2(z - z0, x - x0) - a; return (d < 12 || Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < half) ? d : 1e9; }; for (const t of W) for (const [x, z] of hulls0(t)) { const d = on(x, z); if (d < LOD.near[0]) n.near++; else if (d < LOD.mid[0]) n.mid++; else if (d < 1500) n.far++; } return n; }
const HU = new Map(), hulls0 = t => { if (!HU.has(t.name)) HU.set(t.name, hulls(t)); return HU.get(t.name); };

// ---- the report: every number of the sheet, and what must hold ---------------------------------------------------
const LAND = (x, z) => shore(x / 1000, z / 1000) > 0, top = (x, z) => LAND(x, z) ? height(x / 1000, z / 1000) : .3, med = a => [...a].sort((p, q) => p - q)[a.length >> 1];
/** How much of the city is seen from a place on land, 0 to 1. */
export function seen(x, z, eye = 1.7) { let k = 0, n = 0; const y0 = top(x, z) + eye; for (let a = 0; a < 12; a++) for (const r of [150, 350, 520]) { const tx = C[0] + Math.cos(a / 6 * Math.PI) * r, tz = C[1] + Math.sin(a / 6 * Math.PI) * r, D = hyp(tx - x, tz - z); let ok = true; for (let s = 12; s < D && ok; s += 12) ok = top(x + (tx - x) * s / D, z + (tz - z) * s / D) < y0 + (5 - y0) * s / D; n++; if (ok) k++; } return k / n; }
export const crossings = p => { let L = 0, on = 0, prev = false; const thin = []; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = hyp(b[0] - a[0], b[1] - a[1]); L += l; for (let s = 0; s < l; s += 2) { const x = a[0] + (b[0] - a[0]) * s / l, z = a[1] + (b[1] - a[1]) * s / l, h = ice(x, z); if (h < 400) on += 2; if (h <= 15) { if (!prev) thin.push([Math.round(x), Math.round(z), h, 0]); const q = thin[thin.length - 1]; q[2] = Math.min(q[2], h); q[3] += 2; } prev = h <= 15; } } return { L, on, thin }; };
const DELTA = 'a4552e 4a3764 625a46 7d8450 4a3558 1f4f5a 9c4238 33505c 7d5688 7c4a5e 8c5626 b98a34 e2d3b0 3a2f30 7c5f58 b26a60 a79db8 6a4a2c 2f5f56 b8606a 5e5068 346a62 634357 8f4c30 c67a58 3a3642 5a6584 a83f34 2f6a60'.split(' '), STAIR = 'bfae72 8d938c 5f8a7a 93b3ae d6a85f a9b24a c4514a 4f6e3a 93806e 3c4f86 c9a596 8a3324 a9bcc8 6d5fa0'.split(' ');
export const away = (a, b) => [0, 2, 4].reduce((s, k) => s + Math.abs(parseInt(a.slice(k, k + 2), 16) - parseInt(b.slice(k, k + 2), 16)), 0);
export function report() {
  const W = winter(), M = spring(W), bad = [], must = (ok, what) => { if (!ok) bad.push(what); }, r = v => Math.round(v), say = (...a) => console.log(...a), T = W.slice(0, 40), rim = Q => r(Math.max(...Q.flatMap(t => t.P.map(p => hyp(p[0], p[1])))));
  const gaps = Q => Q.slice(0, 40).map((t, i) => Math.min(...Q.slice(0, 40).filter((_, j) => j !== i).map(q => apart(t.P, q.P))));
  say('CITY'); const net = seams(W), H = T.map(t => hulls(t).length); say(`forty towns ${(T.reduce((s, t) => s + area(t.P), 0) / 1e4).toFixed(1)} ha, ${H.reduce((a, b) => a + b)} hulls, rim ${rim(W)} m; ${net.L.length} streets, ${r(net.L.reduce((s, l) => s + l.len, 0))} m, ${net.N.length} crossings`);
  { const q = longStreet(W); say(` Long Street ${r(q.slice(1).reduce((n, p, i) => n + hyp(p[0] - q[i][0], p[1] - q[i][1]), 0))} m: ${q.map(p => p.map(r).join(' ')).join(', ')}`); }
  for (const k of 'LMS') { const q = T.map((t, i) => [t, H[i]]).filter(([t]) => t.size === k); say(` ${k}: ${q.length} towns, ${r(Math.min(...q.map(([t]) => area(t.P))))} to ${r(Math.max(...q.map(([t]) => area(t.P))))} m2, ${Math.min(...q.map(e => e[1]))} to ${Math.max(...q.map(e => e[1]))} hulls`); }
  must(T.length === 40 && new Set(T.map(t => t.name)).size === 40 && new Set(T.map(t => t.dish)).size === 40, 'forty different towns and kitchens'); must(Math.min(...gaps(W)) > 5.9, 'winter: towns overlap');
  for (const [k, f] of [['touching', 1], ['breathing, by day', OPEN], ['wide', WIDE]]) { const Q = moved(W, M, f), g = gaps(Q); say(` ${k}: nearest neighbour ${Math.min(...g).toFixed(1)} / ${med(g).toFixed(1)} / ${Math.max(...g).toFixed(1)} m, rim ${rim(Q)} m`); must(Math.min(...g) > 5.5, k + ': towns overlap'); let m = 1e9; for (let x = -700; x < 1600; x += 20) for (let z = -4700; z < -4200; z += 20) if (LAND(x, z)) for (const t of Q) for (const p of t.P) m = Math.min(m, hyp(p[0] + C[0] - x, p[1] + C[1] - z)); say(`  nearest land ${r(m)} m`); must(m > 50, k + ': a town runs aground'); }
  { const Q = W.map(t => { const x = t.x - ROCK[0] + C[0], z = t.z - ROCK[1] + C[1], q = [x * .25, z * .25]; return { ...t, P: t.P.map(p => [p[0] + q[0], p[1] + q[1]]), q }; }), g = gaps(Q); say(` the Opening (winter order, 1.25): nearest neighbour ${med(g).toFixed(1)} m, furthest way ${r(Math.max(...Q.map(t => hyp(...t.q))))} m`); }
  say('VIEW'); let best = [0]; for (const p of [...T.map(t => world([t.x, t.z])), ...net.N.map(world)]) for (let a = 0; a < 16; a++) { const v = view(W, p, a / 8 * Math.PI), c = v.near * LOD.near[1] + v.mid * LOD.mid[1] + v.far * LOD.far[1]; if (c > best[0]) best = [c, p.map(r), a * 22.5, v]; } say(' dearest look at the hulls', JSON.stringify(best));
  say('ICE'); let n = 0; const c = {}; for (let x = -1800; x <= 3400; x += 20) for (let z = -6500; z <= -4200; z += 20) { const h = ice(x, z); if (h === 400) continue; n++; const k = h === 0 ? 'water' : h <= 6 ? 'black' : h <= 15 ? 'grey' : h <= 60 ? 'white' : 'old'; c[k] = (c[k] ?? 0) + 1; } say(' ' + Object.entries(c).map(([k, v]) => `${k} ${(v * 4e-4).toFixed(2)} km2`).join(', '), `of ${(n * 4e-4).toFixed(2)}; ${PANS.length} pans on the Board`);
  for (const v of [1.8, 3.4, 6.4, 9.6, 13, 24]) say(`  ${String(v).padStart(4)} m/s: ` + [3, 4, 5, 6, 8, 10, 15].map(h => `${h} cm ${strain(v, h).toFixed(1)} ${says(strain(v, h))}`).join(', '));
  must(says(strain(1.8, 4.2)) === 'sings' && says(strain(6.4, 4.2)) === 'opens' && says(strain(9.6, 4.2)) === 'quiet', 'slow is dry, fast is dry, running is wet');
  say('WAYS'); for (const [k, p] of Object.entries(WAY)) { const q = crossings(p); say(` ${k}: ${r(q.L)} m, ${q.on} on ice, run ${(q.L / 6.4 / 60).toFixed(1)}, skates ${(q.L / 13 / 60).toFixed(1)}, sledge ${(q.L / 24 / 60).toFixed(1)} min; thin: ${q.thin.map(e => `${e[0]}, ${e[1]}: ${e[2].toFixed(1)} cm, ${e[3]} m`).join('; ') || 'nowhere'}`); must(q.thin.every(e => e[2] >= 3.9), k + ': cannot be crept over'); }
  say('FIRST SIGHT'); for (const p of [[607, -3132], [589, -3175], [560, -3300], [520, -3400], [470, -3500], [360, -3720], [366, -4183]]) say(` ${p}: ${r(top(...p))} m high, ${r(hyp(p[0] - C[0], p[1] - C[1]))} m from the middle, sees ${r(seen(...p) * 100)} %, ${(2 * Math.atan(573 / hyp(p[0] - C[0], p[1] - C[1])) * 57.3).toFixed(0)} degrees wide`);
  const lamps = p => T.filter(t => { const [x, z] = world([t.x, t.z]), D = hyp(x - p[0], z - p[1]), y0 = top(...p) + 1.7, y1 = { L: 23.2, M: 18.9, S: 14.6 }[t.size]; for (let s = 15; s < D; s += 15) if (top(p[0] + (x - p[0]) * s / D, p[1] + (z - p[1]) * s / D) > y0 + (y1 - y0) * s / D) return false; return true; }).length;
  for (const [k, p] of [['the Count', COUNT], ['Smew\'s Chair', [1988, -5668]], ['Next Year at Keel', SLIP[0]], ['the last hull', HULL41]]) { const n = lamps(p); say(` lamps of the city seen from ${k}: ${n}`); must(k === 'the last hull' ? n === 0 : n === 40, k + ': lamps ' + n); }
  must(shore(BEACH[0] / 1000, BEACH[1] / 1000) > 0, 'the ferry beach is not on land');
  for (const [k, Q, name, want] of [['moored', W.filter(t => !['Thursday', 'Windfall', 'Crumb'].includes(t.name)), 'Left Boot', 318], ['wide', moved(W, M, WIDE), 'Low Voice', 62], ['breathing, by day', moved(W, M, OPEN), 'Low Voice', 170], ['breathing, by night', moved(W, M), 'Low Voice', 233]]) {
    const near = Q.filter(t => t.name !== 'the Room').map(t => [Math.min(...t.P.map((a, i) => { const [ax, az] = world(a), [bx, bz] = world(t.P[(i + 1) % t.P.length]), dx = bx - ax, dz = bz - az, u = Math.max(0, Math.min(1, ((BEACH[0] - ax) * dx + (BEACH[1] - az) * dz) / (dx * dx + dz * dz))); return hyp(BEACH[0] - ax - u * dx, BEACH[1] - az - u * dz); })), t.name]).sort((a, b) => a[0] - b[0])[0];
    say(` ferry, ${k}: ${r(near[0])} m to ${near[1]}`); must(near[1] === name && Math.abs(near[0] - want) < 1.5, 'ferry ' + k);
  }
  say('PLACES'); for (const [k, p] of [['Keel', KEEL], ['Hush', HUSH], ['Breathing Hole', POOL], ['foot of the slip', SLIP[1]], ['last hull', HULL41]]) say(` ${k} ${p.slice(0, 2)}: ${LAND(p[0], p[1]) ? top(p[0], p[1]).toFixed(1) + ' m' : 'sea'}, shore ${r(shore(p[0] / 1000, p[1] / 1000) * 1000)} m`); say(` slip ${r(hyp(SLIP[0][0] - SLIP[1][0], SLIP[0][1] - SLIP[1][1]))} m long, falls ${(top(...SLIP[0]) - .3).toFixed(1)} m`);
  const at = m => place(W, m[3], m[4], m[5], m[1]).map(r); say('LANDMARKS'); for (const m of MARKS) { const p = at(m); say(` ${m[0]} | ${m[1]} | ${m[2]} | ${p.join(', ')} | ${m[6]}`); for (const o of MARKS) if (o !== m) must(hyp(p[0] - at(o)[0], p[1] - at(o)[1]) > 40, `${m[1]} and ${o[1]} stand on each other`); } must(MARKS.length === 21, 'three landmarks for each of seven pages');
  say('PEOPLE'); for (const p of PEOPLE) { const q = place(W, p[1], p[2], p[3]).map(r), near = [...DELTA, ...STAIR, ...PEOPLE.filter(o => o !== p).map(o => o[4])].map(h => away(p[4], h)).sort((a, b) => a - b)[0]; say(` floe.${p[0]} ${q.join(', ')} coat ${p[4]}, nearest other coat ${near}`); must(near >= 45, p[0] + ': coat too near another'); if (p[1]) { const t = W.find(o => o.name === p[1]); must(inside(t.P, q[0] - C[0], q[1] - C[1], 3), p[0] + ' stands in the water'); must(hulls(t).every(h => hyp(h[0] + C[0] - q[0], h[1] + C[1] - q[1]) > 7), p[0] + ' stands in a house'); } }
  say(bad.length ? 'WRONG: ' + bad.join('; ') : 'All checks hold.'); return bad.length;
}
export const towns = () => { const W = winter(); return W.slice(0, 40).map(t => `| ${t.n} | ${t.name} | ${t.size} ${hulls(t).length} | ${t.care} | ${world([t.x, t.z]).map(Math.round).join(', ')} | ${t.dish} |`).join('\n'); };
if (process.argv[1]?.endsWith('floe.mjs')) { if (process.argv[2] === 'towns') console.log(towns()); else process.exitCode = report() ? 1 : 0; }
