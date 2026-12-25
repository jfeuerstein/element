// The Gullet: a gorge, a towpath, and a rope that was made for fifty-four. Sixteen still come; each of them stands where they always stood, so there are gaps. When nobody hauls, the rope lies in the forks of its posts and the loops hang from it.
// Everything is counted along the river: `s` metres from its lower end, `off` metres to the side, the towpath's side negative.
import type { Kit } from '../../../models/kit';
import type { Place } from '../../../world/contract';
import type { V3 } from '../../../models/sdf';
import { RIVER } from '../ground';
export const LOOPS = 54, /** from one loop to the next */ STEP = 1.6, /** which of them still have somebody, counted from the front; the one that fits you */ TAKEN = [0, 1, 3, 4, 7, 11, 12, 16, 21, 22, 26, 30, 31, 37, 42, 52], YOURS = 46;
/** The river as a line: where it is `s` metres up from the edge of the delta, how high, how wide to one side, and which way it comes from. */
const LONG = [0]; for (let i = 1; i < RIVER.length; i++) LONG.push(LONG[i - 1] + Math.hypot(RIVER[i][0] - RIVER[i - 1][0], RIVER[i][1] - RIVER[i - 1][1]));
export const END = LONG[LONG.length - 1];
export function river(s: number) { let i = 1; while (i < RIVER.length - 1 && s > LONG[i]) i++; const a = RIVER[i - 1], b = RIVER[i], l = LONG[i] - LONG[i - 1], t = (s - LONG[i - 1]) / l, m = (k: number) => a[k] + (b[k] - a[k]) * t; return { x: m(0), z: m(1), y: m(2), w: m(3), ux: (b[0] - a[0]) / l, uz: (b[1] - a[1]) / l }; }
/** A point beside it, `up` above the water. `ry` looks up the river. */
export function beside(s: number, off: number, up = 0) { const q = river(s); return { x: q.x - q.uz * off, y: q.y + up, z: q.z + q.ux * off, ry: Math.atan2(q.ux, q.uz), w: q.w }; }
/** The middle of the towpath, and its edge over the water. */
export const path = (s: number, off = 0) => beside(s, -(river(s).w + 2.3) + off, 2.5);
const at = (q: { x: number; y: number; z: number }, dy = 0): V3 => [q.x, q.y + dy, q.z];
/** Where the first post stands; from there one for every second loop. */
export const ROPE = 214, FROM = ROPE + LOOPS * STEP;

function grey(k: Kit, hauling: boolean) {
  const ROCK = 0x8d949a, WOOD = 0x9a8f80, HEMP = 0xd9c9a0, g = k.g; k.at(0, 0, 0, 0);
  // the kerb over the water, with the groove of the rope in it, and a post for every second loop
  for (let s = 150; s < 740; s += 3) { const a = path(s, 1.15), b = path(s + 3.02, 1.15); g.beam(at(a, 0.12), at(b, 0.12), 0.34, ROCK, 0.42); }
  for (let i = 0; i <= LOOPS; i += 2) { const q = path(ROPE + i * STEP, -1.25) /* on the side of the rock: over the water the line to the barge has to swing free */; g.push(q.x, q.y, q.z, q.ry); g.cyl(0.17, 0.13, 1.95, 8, WOOD, 0, -0.1, 0); for (const s of [-1, 1]) g.beam([0, 1.45, 0], [0.34, 1.7, s * 0.16], 0.09, WOOD); g.pop(); }
  // the rope: where it goes, and what hangs from it
  const N = LOOPS * 4, line: V3[] = [], sag = (i: number) => 0.09 * Math.sin((i / 4) * Math.PI) ** 2; for (let i = 0; i <= N; i++) { const q = path(FROM - (i / 4) * STEP, hauling ? 0.1 : -0.93); line.push(at(q, (hauling ? 1.12 : 1.55) - sag(i))); }
  g.tube(line, 0.05, 0.05, 6, HEMP); if (hauling) { const a = line[N], b = at(beside(ROPE - 34, 0.6, 2.4)), mid: V3[] = []; for (let i = 0; i <= 12; i++) { const t = i / 12; mid.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 1.1 * Math.sin(Math.PI * t), a[2] + (b[2] - a[2]) * t]); } g.tube(mid, 0.05, 0.05, 6, HEMP); }
  for (let i = 0; i < LOOPS; i++) { const p = line[i * 4 + 2], q = path(FROM - (i + 0.5) * STEP), who = TAKEN.includes(i), lean = hauling ? 0.35 : 0; g.push(p[0], p[1], p[2], q.ry); if (!hauling || !who) { const P: V3[] = []; for (let a = 0; a <= 12; a++) { const t = (a / 12) * Math.PI * 2; P.push([Math.sin(t) * 0.2, -0.46 - 0.44 * -Math.cos(t), -Math.sin(t * 0.5) * lean]); } for (let a = 0; a < 12; a++) g.beam(P[a], P[a + 1], 0.13, i === YOURS ? 0xc8553a : 0xb9a88a, 0.05); } g.pop(); if (hauling && who) hauler(k, q, i); }
}
/** Somebody who pulls, as a plain shape: coat, head, two legs, the strap. */
function hauler(k: Kit, q: ReturnType<typeof path>, i: number) {
  const g = k.g, c = [0x7a5a4c, 0x5d6b52, 0x8c4a3c, 0x54606e][i % 4], b = (i * 7) % 5 / 5, t = 0.72 + 0.12 * b; g.push(q.x, q.y, q.z, q.ry); const step = i % 2 ? 1 : -1; for (const s of [-1, 1]) g.beam([s * 0.11, 0.86, 0.02], [s * 0.12, 0.03, s === step ? 0.16 : -0.78], 0.17, 0x4a4540); g.push(0, 0.84, 0, 0, t); g.lathe([[0.24, -0.12], [0.2, 0.12], [0.24, 0.48], [0.13, 0.62], [0, 0.63]], 9, c, 0, 0, 0, 1, 0.8); g.lathe([[0, 0.62], [0.1, 0.68], [0.12, 0.8], [0.08, 0.9], [0, 0.93]], 8, 0xc99a78); g.beam([-0.22, 0.52, 0.08], [0.24, 0.16, 0.14], 0.1, 0xd9c9a0); for (const s of [-1, 1]) g.beam([s * 0.25, 0.5, 0], [s * 0.2, 0.02, 0.3], 0.12, c); g.pop(); g.pop();
}
/** The bridge that hangs through: planks of old boats on two ropes, from the road's rim to the other. */
export const BRIDGE = { s: 340, west: -34, east: 31, /** true heights of its two ends, and how far it hangs through */ a: 95.6, b: 91.4, sag: 5 };
function bridge(k: Kit) {
  const { s, west, east, a, b, sag } = BRIDGE, g = k.g, P = (t: number, side: number, up = 0): V3 => { const q = beside(s + side, west + (east - west) * t); return [q.x, a + (b - a) * t - sag * 4 * t * (1 - t) + up, q.z]; }; k.at(0, 0, 0, 0); const N = 44; for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 0.86) / N; g.beam(P(t0, 0), P(t1, 0), 1.8, 0x9a8f80, 0.12); }
  for (const e of [-0.95, 0.95]) for (const up of [0, 1.1]) g.tube(Array.from({ length: 23 }, (_, i) => P(i / 22, e, up)), 0.06, 0.06, 5, 0xb9a88a); for (let i = 0; i <= 22; i++) for (const e of [-0.95, 0.95]) g.beam(P(i / 22, e), P(i / 22, e, 1.1), 0.04, 0xb9a88a); for (const [t, d] of [[0, -0.5], [1, 0.5]]) for (const e of [-1.2, 1.2]) { const p = P(t, e); g.box(0.5, 3.4, 0.5, 0x8d949a, p[0] + d, p[1] - 1, p[2]); }
}
export const gullet: Place = {
  id: 'gullet', at: [140, -930], r: 300, near: 700, later: true,
  *build(kit): Generator<void, null> { grey(kit('gullet.rope'), true); yield; bridge(kit('gullet.bridge')); yield; const k = kit('gullet.barge'), q = beside(ROPE - 40, 0.4); k.at(q.x, q.z, q.ry + Math.PI, q.y); k.part('barge', 0, 0, 0, 0, 1, [0x6e5a44, 0x8a7355, 0x4f463c]); return null; },
  *live(): Generator<void, void> {},
};
