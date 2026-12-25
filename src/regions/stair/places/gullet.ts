// The Gullet: a gorge, a towpath, and a rope that was made for fifty-four. Sixteen still come; each of them stands where they always stood, so there are gaps. When nobody hauls, the rope lies in the forks of its posts and the loops hang from it.
// Everything is counted along the river: `s` metres from its lower end, `off` metres to the side, the towpath's side negative.
import type { Kit } from '../../../models/kit';
import type { Life, Place } from '../../../world/contract';
import type { V3 } from '../../../models/sdf';
import { RIVER } from '../ground';
export const LOOPS = 54, /** from one loop to the next */ STEP = 1.25;
/** Which loops still have somebody, counted from the front as Veck counts them. The ones he names (2, 9, 12, 13, 20, 30, 31, 36, 40, 41, 53) belong to people who are gone, and seventeen walks. `YOURS` fits you. */
export const TAKEN = [1, 3, 5, 7, 17, 19, 21, 23, 25, 27, 33, 35, 43, 45, 52, 54], YOURS = 48;
/** The river as a line: where it is `s` metres up from the edge of the delta, how high, how wide to one side, and which way it comes from. */
const LONG = [0]; for (let i = 1; i < RIVER.length; i++) LONG.push(LONG[i - 1] + Math.hypot(RIVER[i][0] - RIVER[i - 1][0], RIVER[i][1] - RIVER[i - 1][1]));
export const END = LONG[LONG.length - 1];
export function river(s: number) { let i = 1; while (i < RIVER.length - 1 && s > LONG[i]) i++; const a = RIVER[i - 1], b = RIVER[i], l = LONG[i] - LONG[i - 1], t = (s - LONG[i - 1]) / l, m = (k: number) => a[k] + (b[k] - a[k]) * t; return { x: m(0), z: m(1), y: m(2), w: m(3), ux: (b[0] - a[0]) / l, uz: (b[1] - a[1]) / l }; }
/** A point beside it, `up` above the water. `ry` looks up the river. */
export function beside(s: number, off: number, up = 0) { const q = river(s); return { x: q.x - q.uz * off, y: q.y + up, z: q.z + q.ux * off, ry: Math.atan2(q.ux, q.uz), w: q.w }; }
/** The middle of the towpath, and its edge over the water. */
export const path = (s: number, off = 0) => beside(s, -(river(s).w + 2.3) + off, 2.5);
const at = (q: { x: number; y: number; z: number }, dy = 0): V3 => [q.x, q.y + dy, q.z];
/** Where the last loop hangs; the first is so much further up. */
export const ROPE = 210, FROM = ROPE + LOOPS * STEP; const loopAt = (n: number) => FROM - (n - 0.5) * STEP;
/** The posts the rope goes round, twenty-six of them, close together in the bend: twelve up to the bridge and fourteen after it. Five are tall and have names on the back; the others are stumps. */
export const POSTS = Array.from({ length: 26 }, (_, i) => (i < 12 ? 203 + i * 12 : 353 + (i - 12) * 30)), NAMED = [0, 6, 12, 18, 21];

const HEMP = 0xb89a68, WOOD = 0x9a8f80, BAND = 0x6e5138, STICK = 0x7a6455, RED = 0xe0452c, ROCK = 0x8d949a;
function grey(k: Kit, hauling: boolean) {
  const g = k.g; k.at(0, 0, 0, 0);
  POSTS.forEach((s, i) => { const q = path(s, 1), tall = NAMED.includes(i); g.push(q.x, q.y - 0.3, q.z, q.ry); if (tall) { g.cyl(0.36, 0.3, 2.7, 10, 0x7d7266); for (let a = 0; a < 5; a++) g.cyl(0.38, 0.38, 0.07, 10, HEMP, 0, 1 + a * 0.2, 0); } else g.cyl(0.22, 0.18, 0.8, 8, 0xa39a8c); g.pop(); k.col(tall ? 0.6 : 0.36, tall ? 2.6 : 0.7, tall ? 0.6 : 0.36, q.x, q.y - 0.3, q.z); });
  // thin forked sticks along the rock, one for every three or four loops: there the rope lies when nobody hauls
  const N = 16; for (let i = 0; i < N; i++) { const q = path(FROM - ((i + 0.5) / N) * LOOPS * STEP, -1.2); g.push(q.x, q.y - 0.1, q.z, q.ry); g.beam([0, 0, 0], [0, 1.1, 0], 0.07, STICK); for (const s of [-1, 1]) g.beam([0, 1.1, 0], [s * 0.12, 1.32, 0], 0.05, STICK); g.pop(); }
  // the rope hangs from whatever holds it: shoulders, or sticks; between two of them it sags, the deeper the longer nobody holds it
  const held = hauling ? [...TAKEN.map(n => loopAt(n))] : Array.from({ length: N }, (_, i) => FROM - ((i + 0.5) / N) * LOOPS * STEP), hi = hauling ? 1.2 : 1.24, off = hauling ? 0.25 : -1.2, up = (s: number) => { let i = 0; while (i < held.length && held[i] > s) i++; if (!i || i === held.length) return hi; const a = held[i - 1], b = held[i], t = (a - s) / (a - b), deep = Math.min(0.46, 0.012 * (a - b) ** 1.9); return hi - deep * 4 * t * (1 - t); }, side = (s: number) => off + (hauling ? 0.3 * Math.max(0, 1 - Math.min(...held.map(h => Math.abs(h - s))) / 1.2) : 0);
  const line: V3[] = []; for (let s = held[0]; s >= ROPE; s -= 0.35) line.push(at(path(s, side(s)), up(s))); g.tube(line, 0.055, 0.055, 6, HEMP);
  if (hauling) { const a = line[line.length - 1], b = at(beside(ROPE - 34, 0.6, 2.4)), mid: V3[] = []; for (let i = 0; i <= 12; i++) { const t = i / 12; mid.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 1.1 * Math.sin(Math.PI * t), a[2] + (b[2] - a[2]) * t]); } g.tube(mid, 0.055, 0.055, 6, HEMP); }
  for (let n = 1; n <= LOOPS; n++) { const s = loopAt(n), q = path(s, side(s)); if (hauling && TAKEN.includes(n)) hauler(k, q, n); else band(k, q, up(s), n === YOURS ? RED : BAND, Math.sin(n * 7.3) * 0.7, Math.min(0.86, up(s) - 0.12)); }
}
/** An empty breast band: a wide soft strap that hangs as a long narrow drop and has turned a little. */
function band(k: Kit, q: { x: number; y: number; z: number; ry: number }, y: number, c: number, turn: number, long: number) { const g = k.g, P: V3[] = []; for (let a = 0; a <= 10; a++) { const t = a / 10, w = Math.sin(t * Math.PI * 2) * (0.05 + 0.09 * Math.sin(t * Math.PI)); P.push([0, -long * (0.5 - 0.5 * Math.cos(t * Math.PI * 2)), w]); } g.push(q.x, q.y + y, q.z, q.ry + turn); for (let a = 0; a < 10; a++) g.beam(P[a], P[a + 1], c === RED ? 0.26 : 0.2, c, 0.035); g.pop(); }
/** Somebody who pulls, as a plain shape: shirt, headcloth, two legs, the band across the chest and back to the rope. */
function hauler(k: Kit, q: ReturnType<typeof path>, n: number) {
  const g = k.g, c = [0xefe6d2, 0xdfe4df, 0xf2e2c4, 0xe4dccb][n % 4], b = ((n * 7) % 5) / 5, lean = 0.66 + 0.14 * b, step = n % 4 < 2 ? 1 : -1; const f = path(loopAt(n), 0.1); g.push(f.x, f.y, f.z, f.ry); for (const s of [-1, 1]) { const foot: V3 = [s * 0.12, 0.04, s === step ? 0.1 : -0.8], knee: V3 = [s * 0.12, 0.46, s === step ? 0.3 : -0.32]; g.beam([s * 0.1, 0.88, 0], knee, 0.19, 0x57606b); g.beam(knee, foot, 0.14, 0xc99a78); }
  g.push(0, 0.84, 0, 0, lean); g.lathe([[0.25, -0.16], [0.2, 0.1], [0.25, 0.46], [0.12, 0.62], [0, 0.63]], 9, c, 0, 0, 0, 1, 0.78); g.lathe([[0, 0.62], [0.1, 0.68], [0.12, 0.78], [0.1, 0.84]], 8, 0xc99a78); g.lathe([[0.135, 0.78], [0.14, 0.87], [0.08, 0.95], [0, 0.96]], 8, 0xfaf6ea); g.beam([-0.24, 0.54, 0.02], [0.26, 0.12, 0.16], 0.13, BAND, 0.05); g.beam([-0.24, 0.54, 0], [0.1, 0.3, -0.5], 0.08, BAND, 0.04); for (const s of [-1, 1]) g.beam([s * 0.26, 0.5, 0.02], [s * 0.16, 0.04, 0.34], 0.12, c); g.pop(); g.pop();
}
/** The bridge that hangs through: planks of old boats on two ropes, from the road to the other rim. `sag`: how far it hangs through; `a`, `b`: true heights of its ends. */
export const BRIDGE = { s: 340, west: -31, east: 26, a: 96.2, b: 91.5, sag: 4.6 };
function bridge(k: Kit) {
  const { s, west, east, a, b, sag } = BRIDGE, q = beside(s, 0), long = east - west, y = (t: number) => a + (b - a) * t - sag * 4 * t * (1 - t), z = (t: number) => west + long * t, P = (t: number, x: number, up = 0): V3 => [x, y(t) + up, z(t)]; k.at(q.x, q.z, q.ry - Math.PI / 2, 0); const g = k.g, N = 14;
  for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N; k.ramp(1.9, 0, z(t0), y(t0), z(t1), y(t1), WOOD, false); } for (const e of [-0.98, 0.98]) for (const up of [0, 1.05]) g.tube(Array.from({ length: 23 }, (_, i) => P(i / 22, e, up)), 0.06, 0.06, 5, HEMP); for (let i = 0; i <= 22; i++) for (const e of [-0.98, 0.98]) g.beam(P(i / 22, e), P(i / 22, e, 1.05), 0.04, HEMP);
  for (const [t, d] of [[0, -0.6], [1, 0.6]]) { for (const e of [-1.35, 1.35]) k.solid(0.5, 3, 0.5, ROCK, e, y(t) - 1.2, z(t) + d); k.solid(2.2, 1.4, 3, ROCK, 0, y(t) - 1.4, z(t) + d * 2.6); }
}
/** A piece of ground of its own beside the river: x to the rock, z up the river, y true. */
const bank = (k: Kit, s: number) => { const q = beside(s, 0); k.at(q.x, q.z, q.ry, 0); return k; };
/** Down from the road. Half way there is a place that reaches out over the path: from there one sees the whole row (`VIEW`), and only then the stairs turn and go down. */
export const VIEW = { s: 192.6, off: -2.8, y: 74 };
function down(k: Kit) {
  bank(k, 190); const y = VIEW.y, top = 77.2, foot = path(169).y; k.solid(4.6, 1.2, 2.4, ROCK, 17.4, top - 1.2, -9.7); k.ramp(1.4, 15.9, -8.5, top, -3, y, ROCK); k.solid(3.9, 0.5, 6.8, WOOD, 14.75, y - 0.5, 0.4); k.solid(11, 0.35, 2.4, WOOD, 7.4, y - 0.35, 2.6); k.ramp(1.4, 13.7, -3 - (y - foot) / 0.64, foot, -3, y, ROCK);
  const g = k.g; for (const z of [1.6, 3.6]) { g.beam([4, y - 0.4, z], [14.2, y - 7, z], 0.32, STICK); g.beam([9, y - 0.4, z], [14.6, y - 4.2, z], 0.26, STICK); } for (const [a, b] of [[[4, 3.75], [12.8, 3.75]], [[4, 1.45], [12.8, 1.45]], [[12.9, -3], [12.9, 1.4]]] as [number, number][][]) { g.beam([a[0], y + 0.95, a[1]], [b[0], y + 0.95, b[1]], 0.09, STICK); for (const e of [0, 0.5, 1]) { const x = a[0] + (b[0] - a[0]) * e, z = a[1] + (b[1] - a[1]) * e; g.beam([x, y, z], [x, y + 0.95, z], 0.09, STICK); } }
}
/** Up out of the gorge at its upper end, to the gate of the First. */
function up(k: Kit) { bank(k, 780); const foot = path(778).y, top = 86.4; k.ramp(1.5, 23.7, -5.2, foot, 11, top, ROCK); k.solid(5.6, 1.4, 2.6, ROCK, 25.8, top - 1.4, 12.3); }
/** The hut at the Long Breath, half in the rock; its door looks down the river. */
export const HUT = { s: 634.8, door: 631.4 };
function hut(k: Kit) {
  bank(k, HUT.s); const y = path(HUT.s).y - 0.1, g = k.g; k.solid(2.9, 2.5, 5, ROCK, 15.3, y, 0, { surf: 'wood' }); g.quad([13.3, y + 2.35, -2.9], [13.3, y + 2.35, 2.9], [17.2, y + 3.7, 2.9], [17.2, y + 3.7, -2.9], STICK); g.quad([13.3, y + 2.2, 2.9], [13.3, y + 2.2, -2.9], [17.2, y + 3.55, -2.9], [17.2, y + 3.55, 2.9], STICK); g.box(1, 1.95, 0.06, STICK, 14.9, y, -2.53); g.box(0.06, 0.8, 1.2, STICK, 13.83, y + 1, 0.4); g.beam([14.4, y + 2.6, 1.8], [12.9, y + 4.6, 2.3], 0.34, ROCK); k.solid(0.45, 0.45, 2.2, WOOD, 13.4, y, -0.2, { surf: 'wood' });
}
/** The end of the old pipe: round, higher than a person, bars bent outwards. */
export const MOUTH = 600.5;
function mouth(k: Kit) { bank(k, MOUTH); const y = path(MOUTH).y + 1.5, g = k.g, ring = (r: number, x: number): V3[] => Array.from({ length: 19 }, (_, i) => [x, y + Math.sin((i / 18) * 2 * Math.PI) * r, Math.cos((i / 18) * 2 * Math.PI) * r]); g.tube(ring(1.5, 14.3), 0.24, 0.24, 6, ROCK); g.tube(ring(1.5, 15.2), 0.24, 0.24, 6, ROCK); const R = ring(1.42, 14.55); for (let i = 0; i < 18; i++) g.tri([14.55, y, 0], R[i], R[i + 1], 0x2b2a2e); for (let i = 0; i < 5; i++) { const z = -1 + i * 0.5, h = Math.sqrt(1.96 - z * z); g.tube([[14.3, y - h, z], [13.6 - 0.3 * (i % 2), y - h * 0.3, z * 1.25], [13.5 + 0.2 * (i % 3), y + h * 0.35, z * 1.2], [14.3, y + h, z]], 0.045, 0.045, 5, 0x4a4644); } }
/** Where a barge can lie: at the start, after three hundred metres, in the foot pool under the First. */
export const MOOR = [174, 474, 760];
function moor(k: Kit, s: number) { bank(k, s); const q = path(s), y = q.y, w = q.w; for (const z of [-5, 5]) { k.solid(0.42, 0.95, 0.42, WOOD, w + 1.5, y - 0.1, z); k.g.box(0.56, 0.14, 0.56, WOOD, w + 1.5, y + 0.72, z); } k.ramp(2.2, w + 0.3, 1.4, y - 2.6, 5.2, y, ROCK); }

/** The barge, for whoever hauls it: `to(s)` lays it `s` metres up the river (play/side.ts). */
export const barge: { to(s: number): void } = { to() {} };

/** The wind comes up the gorge and is pressed up where it narrows: from the Bench to the First Post is one breath, but only over these. */
const LIFT = [500, 415];

export const gullet: Place = {
  id: 'gullet', at: [240, -1050], r: 420, near: 700, later: true,
  *build(kit): Generator<void, null> { grey(kit('gullet.rope'), false); yield; bridge(kit('gullet.bridge')); yield; const k = kit('gullet.stairs'); down(k); up(k); yield; const h = kit('gullet.hut'); hut(h); mouth(h); for (const s of MOOR) moor(h, s); yield; const b = kit('the barge'); b.loose = true; b.at(0, 0, 0, 0); b.part('barge', 0, 0, 0, 0, 1, [0x6e5a44, 0x8a7355, 0x4f463c]); b.col(3.9, 1.65, 15.4, 0, -0.9, -0.6, { dyn: true, surf: 'wood' }); return null; },
  *live(here): Generator<void, Life> { const m = here.mover('the barge'), q = beside(MOOR[0], 0.4); m.to(q.x, q.y, q.z, q.ry + Math.PI, 0, 0); barge.to = s => { const w = beside(s, 0.4); m.to(w.x, w.y, w.z, w.ry + Math.PI, 0, 0); }; for (const s of LIFT) { const w = beside(s, 0); here.updraft(w.x, w.y, w.z, 15, 46, 4.5); } return {}; },
};
