// The Gullet: a gorge, a towpath, and a rope that was made for fifty-four. Sixteen still come; each of them stands where they always stood, so there are gaps. When nobody hauls, the rope lies in the forks of its posts and the loops hang from it.
// Everything is counted along the river: `s` metres from its lower end, `off` metres to the side, the towpath's side negative.
import type { Kit } from '../../../models/kit';
import type { Life, Place } from '../../../world/contract';
import type { V3 } from '../../../models/sdf';
import { RIVER } from '../ground';
import { band, boards, bollard, heavy, HEMP, hut as shed, kerb, marked, mouth as pipe, planks, ROCK, STICK, stick, stump, WOOD } from './haulway';
export const LOOPS = 54, /** from one loop to the next */ STEP = 1.25;
/** Which loops still have somebody, counted from the front as Veck counts them. The others belong to people who are gone, and their names are in the story (`NAMES`, story/base.ts: tests/haul.test.mjs compares the two). `YOURS` was somebody's who went home. */
export const TAKEN = [1, 4, 7, 8, 11, 14, 19, 23, 26, 29, 33, 38, 42, 46, 49, 54], YOURS = 17;
/** The river as a line: where it is `s` metres up from the edge of the delta, how high, how wide to one side, and which way it comes from. */
const LONG = [0]; for (let i = 1; i < RIVER.length; i++) LONG.push(LONG[i - 1] + Math.hypot(RIVER[i][0] - RIVER[i - 1][0], RIVER[i][1] - RIVER[i - 1][1]));
export const END = LONG[LONG.length - 1];
export function river(s: number) { let i = 1; while (i < RIVER.length - 1 && s > LONG[i]) i++; const a = RIVER[i - 1], b = RIVER[i], l = LONG[i] - LONG[i - 1], t = (s - LONG[i - 1]) / l, m = (k: number) => a[k] + (b[k] - a[k]) * t; return { x: m(0), z: m(1), y: m(2), w: m(3), ux: (b[0] - a[0]) / l, uz: (b[1] - a[1]) / l }; }
/** How high the river stands at a point near its upper end, where the boats wait below the wall of the First: the waters of the city do not know it. */
export function tail(x: number, z: number) { let best = 1e9, y = 0; for (let s = END; s > END - 90; s -= 3) { const q = river(s), d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < best) { best = d; y = q.y; } } return y; }
/** A point beside it, `up` above the water. `ry` looks up the river. */
export function beside(s: number, off: number, up = 0) { const q = river(s); return { x: q.x - q.uz * off, y: q.y + up, z: q.z + q.ux * off, ry: Math.atan2(q.ux, q.uz), w: q.w }; }
/** The middle of the towpath, and its edge over the water. */
export const path = (s: number, off = 0) => beside(s, -(river(s).w + 2.3) + off, 2.5);
const at = (q: { x: number; y: number; z: number }, dy = 0): V3 => [q.x, q.y + dy, q.z];
/** Where the last loop hangs; the first is so much further up. */
export const ROPE = 210, FROM = ROPE + LOOPS * STEP; const loopAt = (n: number) => FROM - (n - 0.5) * STEP;
/** The posts the rope goes round, twenty-six of them, close together in the bend: twelve up to the bridge and fourteen after it. Five are tall and have names on the back; the others are stumps. */
export const POSTS = Array.from({ length: 26 }, (_, i) => (i < 12 ? 203 + i * 12 : 353 + (i - 12) * 30)), NAMED = [0, 6, 12, 18, 21];

const STRAP = 0x6e5138;
/** Where the rock leaves no room and the path goes over the water, from and to. */
const OVER: [number, number][] = [[214, 236], [292, 318], [430, 452], [548, 574], [690, 716]];
/** `l` takes the rope and its loops: they are not there while somebody pulls (play/crew.ts). */
function row(k: Kit, l: Kit, hauling: boolean) {
  const g = l.g; k.at(0, 0, 0, 0); l.at(0, 0, 0, 0);
  POSTS.forEach((s, i) => { const q = path(s, 1), tall = NAMED.includes(i); (tall ? heavy : stump)(k, q, i); k.col(tall ? 0.6 : 0.36, tall ? 2.6 : 0.7, tall ? 0.6 : 0.36, q.x, q.y - 0.3, q.z); });
  // thin forked sticks along the rock, one for every three or four loops: there the rope lies when nobody hauls
  const N = 16; for (let i = 0; i < N; i++) stick(k, path(FROM - ((i + 0.5) / N) * LOOPS * STEP, -1.2), i);
  // the rope hangs from whatever holds it: shoulders, or sticks; between two of them it sags, the deeper the longer nobody holds it
  const held = hauling ? [...TAKEN.map(n => loopAt(n))] : Array.from({ length: N }, (_, i) => FROM - ((i + 0.5) / N) * LOOPS * STEP), hi = hauling ? 1.2 : 1.24, off = hauling ? 0.25 : -1.2, up = (s: number) => { let i = 0; while (i < held.length && held[i] > s) i++; if (!i || i === held.length) return hi; const a = held[i - 1], b = held[i], t = (a - s) / (a - b), deep = Math.min(0.46, 0.012 * (a - b) ** 1.9); return hi - deep * 4 * t * (1 - t); }, side = (s: number) => off + (hauling ? 0.3 * Math.max(0, 1 - Math.min(...held.map(h => Math.abs(h - s))) / 1.2) : 0);
  const line: V3[] = []; for (let s = held[0]; s >= ROPE; s -= 0.35) line.push(at(path(s, side(s)), up(s))); g.tube(line, 0.055, 0.055, 6, HEMP);
  if (hauling) { const a = line[line.length - 1], b = at(beside(ROPE - 34, 0.6, 2.4)), mid: V3[] = []; for (let i = 0; i <= 12; i++) { const t = i / 12; mid.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 1.1 * Math.sin(Math.PI * t), a[2] + (b[2] - a[2]) * t]); } g.tube(mid, 0.055, 0.055, 6, HEMP); }
  for (let n = 1; n <= LOOPS; n++) { const s = loopAt(n), q = path(s, side(s)); if (hauling && TAKEN.includes(n)) hauler(l, q, n); else band(l, q, up(s), n, n === YOURS ? 0.25 : Math.sin(n * 7.3) * 0.7, Math.min(0.86, up(s) - 0.12), TAKEN.includes(n), n === YOURS); if (n === YOURS && !hauling) marked(l, q, up(s)); }
}
/** Somebody who pulls, as a plain shape: shirt, headcloth, two legs, the band across the chest and back to the rope. */
function hauler(k: Kit, q: ReturnType<typeof path>, n: number) {
  const g = k.g, c = [0xefe6d2, 0xdfe4df, 0xf2e2c4, 0xe4dccb][n % 4], b = ((n * 7) % 5) / 5, lean = 0.66 + 0.14 * b, step = n % 4 < 2 ? 1 : -1; const f = path(loopAt(n), 0.1); g.push(f.x, f.y, f.z, f.ry); for (const s of [-1, 1]) { const foot: V3 = [s * 0.12, 0.04, s === step ? 0.1 : -0.8], knee: V3 = [s * 0.12, 0.46, s === step ? 0.3 : -0.32]; g.beam([s * 0.1, 0.88, 0], knee, 0.19, 0x57606b); g.beam(knee, foot, 0.14, 0xc99a78); }
  g.push(0, 0.84, 0, 0, lean); g.lathe([[0.25, -0.16], [0.2, 0.1], [0.25, 0.46], [0.12, 0.62], [0, 0.63]], 9, c, 0, 0, 0, 1, 0.78); g.lathe([[0, 0.62], [0.1, 0.68], [0.12, 0.78], [0.1, 0.84]], 8, 0xc99a78); g.lathe([[0.135, 0.78], [0.14, 0.87], [0.08, 0.95], [0, 0.96]], 8, 0xfaf6ea); g.beam([-0.24, 0.54, 0.02], [0.26, 0.12, 0.16], 0.13, STRAP, 0.05); g.beam([-0.24, 0.54, 0], [0.1, 0.3, -0.5], 0.08, STRAP, 0.04); for (const s of [-1, 1]) g.beam([s * 0.26, 0.5, 0.02], [s * 0.16, 0.04, 0.34], 0.12, c); g.pop(); g.pop();
}
/** The bridge that hangs through: planks of old boats on two ropes, from the road to the other rim. `sag`: how far it hangs through; `a`, `b`: true heights of its ends. */
export const BRIDGE = { s: 340, west: -31, east: 26, a: 96.2, b: 91.5, sag: 4.6 };
function bridge(k: Kit) {
  const { s, west, east, a, b, sag } = BRIDGE, q = beside(s, 0), long = east - west, y = (t: number) => a + (b - a) * t - sag * 4 * t * (1 - t), z = (t: number) => west + long * t, P = (t: number, x: number, up = 0): V3 => [x, y(t) + up, z(t)]; k.at(q.x, q.z, q.ry - Math.PI / 2, 0); const g = k.g, N = 14;
  for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N; k.ramp(1.7, 0, z(t0), y(t0) - 0.03, z(t1), y(t1) - 0.03, 0x4b4038, false); }
  // boards of old boats, no two of one width; here and there one is missing
  for (let d = 0.1, i = 0; d < long - 0.2; i++) { const w = 0.22 + 0.13 * Math.abs(Math.sin(i * 7.7)), u = (d + w / 2) / long, n = Math.min(0.999, u + 0.004); if (i % 17 !== 11) { g.push(0.06 * Math.sin(i * 3.1), y(u), z(u), 0.05 * Math.sin(i * 5.3), -Math.atan2(y(n) - y(u), (n - u) * long)); boards(k, 1.98, 0, -w / 2, w / 2, -0.05, i); g.pop(); } d += w; }
  // strips of worn-out flags along the hand ropes, so that one sees the bridge from the road
  for (let i = 1; i < 11; i++) { const u = i / 11 + 0.02 * Math.sin(i * 4), e = i % 2 ? 0.98 : -0.98, q = P(u, e, 1.03), h = 0.34 + 0.2 * Math.abs(Math.sin(i * 2.3)); k.flag(q[0], q[1], q[2], 0.14, h, [0x5f8f90, 0xc79a4a, 0xa8b0a8, 0x8c6a5c][i % 4], [0x5f8f90, 0xc79a4a, 0xa8b0a8, 0x8c6a5c][i % 4]); }
  for (const e of [-0.98, 0.98]) for (const up of [0, 1.05]) g.tube(Array.from({ length: 23 }, (_, i) => P(i / 22, e, up)), 0.06, 0.06, 5, HEMP); for (let i = 0; i <= 22; i++) for (const e of [-0.98, 0.98]) g.beam(P(i / 22, e), P(i / 22, e, 1.05), 0.04, HEMP);
  for (const [t, d] of [[0, -0.6], [1, 0.6]]) { for (const e of [-1.35, 1.35]) { const Y = y(t) - 1.2, Z = z(t) + d; k.col(0.5, 3, 0.5, e, Y, Z); g.lathe([[0.27, 0], [0.25, 2.2], [0.2, 2.26], [0.2, 2.4], [0.25, 2.46], [0.24, 2.9], [0.12, 3.02], [0, 3.03]], 8, STICK, e, Y, Z); for (let a = 0; a < 3; a++) g.cyl(0.235, 0.235, 0.07, 8, HEMP, e, Y + 2.24 + a * 0.072, Z, false); for (let a = 0; a < 5; a++) g.blob(0.3 + 0.05 * (a % 3), [0x9aa0a0, 0x8a908f, 0xa6a79f][a % 3], e + 0.42 * Math.cos(a * 1.3), Y + 1.1, Z + 0.42 * Math.sin(a * 1.3), 0.7, 0.3, 0, 0.3, true); g.beam([e, Y + 2.3, Z], [e * 1.25, Y + 1.1, Z + d * 4.4], 0.07, HEMP); } k.solid(2.2, 1.4, 3, ROCK, 0, y(t) - 1.4, z(t) + d * 2.6); boards(k, 2, 0, z(t) + (d < 0 ? d * 2.6 - 1.4 : 0), z(t) + (d < 0 ? 0 : d * 2.6 + 1.4), y(t) - 0.03, 40); }
}
/** A piece of ground of its own beside the river: x to the rock, z up the river, y true. */
const bank = (k: Kit, s: number) => { const q = beside(s, 0); k.at(q.x, q.z, q.ry, 0); return k; };
/** Down from the road. Half way there is a place that reaches out over the path: from there one sees the whole row (`VIEW`), and only then the stairs turn and go down. */
export const VIEW = { s: 192.6, off: -2.8, y: 74 };
function down(k: Kit) {
  bank(k, 190); const y = VIEW.y, top = 77.2, foot = path(169).y; k.solid(4.6, 1.2, 2.4, ROCK, 17.4, top - 1.2, -9.7); k.ramp(1.4, 15.9, -8.5, top, -3, y, ROCK); k.solid(3.9, 0.5, 6.8, WOOD, 14.75, y - 0.5, 0.4); k.solid(11, 0.35, 2.4, WOOD, 7.4, y - 0.35, 2.6); k.ramp(1.4, 13.7, -3 - (y - foot) / 0.64, foot, -3, y, ROCK);
  const g = k.g; boards(k, 3.8, 14.75, -2.95, 3.75, y - 0.03); g.push(0, 0, 2.6, Math.PI / 2); boards(k, 2.4, 0, 1.95, 12.8, y - 0.03, 30); g.pop(); g.box(11.1, 0.22, 0.14, STICK, 7.4, y - 0.3, 1.36); g.box(11.1, 0.22, 0.14, STICK, 7.4, y - 0.3, 3.84); g.box(0.14, 0.22, 2.6, STICK, 1.88, y - 0.3, 2.6); for (const z of [1.6, 3.6]) { g.beam([4, y - 0.4, z], [14.2, y - 7, z], 0.32, STICK); g.beam([9, y - 0.4, z], [14.6, y - 4.2, z], 0.26, STICK); } for (const [a, b] of [[[4, 3.75], [12.8, 3.75]], [[4, 1.45], [12.8, 1.45]], [[12.9, -3], [12.9, 1.4]]] as [number, number][][]) { g.beam([a[0], y + 0.95, a[1]], [b[0], y + 0.95, b[1]], 0.09, STICK); for (const e of [0, 0.5, 1]) { const x = a[0] + (b[0] - a[0]) * e, z = a[1] + (b[1] - a[1]) * e; g.beam([x, y, z], [x, y + 0.95, z], 0.09, STICK); } }
}
/** Up out of the gorge at its upper end, to the gate of the First. */
function up(k: Kit) { bank(k, 780); const foot = path(778).y, top = 86.4; k.ramp(1.5, 23.7, -5.2, foot, 11, top, ROCK); k.col(5.6, 1.4, 2.6, 25.8, top - 1.4, 12.3); const g = k.g, L: V3[] = []; g.push(0, 0, 12.3, Math.PI / 2); boards(k, 2.6, 0, 23, 28.6, top - 0.06, 60); g.pop(); for (const z of [11.2, 12.3, 13.4]) g.beam([22.9, top - 0.2, z], [28.8, top - 0.2, z], 0.24, STICK); for (const z of [11.2, 13.4]) { g.beam([23.2, top - 0.3, z], [27.4, top - 5.4, z], 0.3, STICK); g.beam([25.2, top - 0.3, z], [27.6, top - 3.2, z], 0.22, STICK); } g.beam([24.6, top - 2, 11], [24.6, top - 2, 13.6], 0.2, STICK); /* what carries the flight: timbers wedged into the rock */ for (const u of [0.3, 0.52, 0.74]) { const y = foot + (top - foot) * u, z = -5.2 + 16.2 * u; g.beam([22.9, y - 0.42, z], [24.6, y - 0.42, z], 0.24, STICK); g.beam([23.1, y - 0.5, z], [26.4, y - 4.4, z], 0.26, STICK); } for (let i = 0; i <= 8; i++) { const u = i / 8, a = foot + (top - foot) * u, z = -5.2 + 16.2 * u; g.beam([23, a - 0.3, z], [23, a + 0.95, z], 0.11, STICK); L.push([23, a + 0.9, z]); if (i < 8) L.push([23, a + 0.78 + (top - foot) / 16, z + 1.01]); } g.tube(L, 0.04, 0.04, 5, HEMP); }
/** The hut at the Long Breath, half in the rock; its door looks down the river. */
export const HUT = { s: 634.8, door: 631.4 };
function hut(k: Kit) {
  bank(k, HUT.s); const y = path(HUT.s).y - 0.1; k.col(2.9, 2.5, 5, 15.3, y, 0, { surf: 'wood' }); k.col(0.45, 0.45, 2.2, 13.4, y, -0.2, { surf: 'wood' }); shed(k, y);
}
/** The end of the old pipe: round, higher than a person, bars bent outwards. */
export const MOUTH = 600.5;
function mouth(k: Kit) { bank(k, MOUTH); const y = path(MOUTH).y; pipe(k, y + 1.5, y); }
/** Where a barge can lie: at the start, after three hundred metres, in the foot pool under the First. */
export const MOOR = [174, 474, 760];
function moor(k: Kit, s: number) { bank(k, s); const q = path(s), y = q.y, w = q.w; for (const z of [-5, 5]) { k.col(0.42, 0.95, 0.42, w + 1.5, y - 0.1, z); bollard(k, w + 1.5, y - 0.1, z, z > 0 ? 1 : 2); } k.ramp(2.2, w + 0.3, 1.4, y - 2.6, 5.2, y, ROCK); }

/** The barge, for whoever hauls it: `to(s)` lays it `s` metres up the river (play/side.ts), if need be out of its lane and across the stream. `line`: whether the rope hangs on its sticks. */
export const barge: { to(s: number, off?: number, turn?: number): void; line(on: boolean): void } = { to() {}, line() {} };

/** The wind comes up the gorge and is pressed up where it narrows: from the Bench to the First Post is one breath, but only over these. */
const LIFT = [500, 415];

export const gullet: Place = {
  id: 'gullet', at: [240, -1050], r: 420, near: 700, later: true,
  *build(kit): Generator<void, null> { row(kit('gullet.rope'), kit('gullet.line'), false); yield; const w = kit('gullet.way'); w.at(0, 0, 0, 0); let from = MOOR[0] + 6.5; for (const [a, b] of [...OVER, [MOOR[2] - 8, 0]]) { kerb(w, path, from, a, 1.15); from = b; if (b) planks(w, path, a, b); yield; } bridge(kit('gullet.bridge')); yield; const k = kit('gullet.stairs'); down(k); up(k); yield; const h = kit('gullet.hut'); hut(h); mouth(h); for (const s of MOOR) moor(h, s); yield; const b = kit('the barge'); b.loose = true; b.at(0, 0, 0, 0); b.part('barge', 0, 0, 0, 0, 1, [0x6e5a44, 0x8a7355, 0x4f463c]); b.col(3.9, 1.65, 15.4, 0, -0.9, -0.6, { dyn: true, surf: 'wood' }); return null; },
  *live(here): Generator<void, Life> { const m = here.mover('the barge'), q = beside(MOOR[0], 0.4); m.to(q.x, q.y, q.z, q.ry, 0, 0); barge.to = (s, off = 0.4, turn = 0) => { const w = beside(s, off); m.to(w.x, w.y, w.z, w.ry + turn, 0, 0); }; const line = here.kit('gullet.line').mesh; let hung = true; barge.line = on => { hung = on; line.visible = on; }; for (const s of LIFT) { const w = beside(s, 0); here.updraft(w.x, w.y, w.z, 15, 46, 4.5); } { const y = path(HUT.s).y, c = beside(HUT.s, -13.25), d = beside(HUT.s - 3.2, -14.2), e = beside(HUT.s + 2.25, -13.25); here.smoke(e.x, y + 5.75, e.z); here.lamp(c.x, y + 1.6, c.z, 0.3); here.lamp(d.x, y + 1.9, d.z, 0.22); }
    /* from the quays of the city, over half a kilometre off, the hut, the bridge, the ropes and the boat are less than a dot each, and seven things to draw */ const few = ['gullet.hut', 'gullet.bridge', 'gullet.rope'].map(n => here.kit(n).mesh), up = path(HUT.s); let near = true; return { look(e) { const n = Math.hypot(e.x - up.x, e.z - up.z) < 640; if (n === near) return; near = n; for (const o of few) o.visible = n; line.visible = n && hung; if (m.mesh) m.mesh.visible = n; } }; },
};
