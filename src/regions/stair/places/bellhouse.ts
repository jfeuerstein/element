// The house of the bell from inside: a door on the quay, the well in the middle with its curb, eight flights round it, one to a side, and the landing with a bed that is made and has been made for nine years. Beside the bed hangs one leaf of the gate that he once shut across the Long Stair. The well and what one does with it are in well.ts and play/belfry.ts, bell and upper stair in hourwater.ts.
import type { Kit } from '../../../models/kit';
import type { Mover } from '../../../world/movers';
import { slope } from './lay';
import { BELL, SIX } from './plan';
type P3 = [number, number, number];
const { x: X, z: Z, wide: W, neck, cage } = BELL, Q = SIX.quay, TOP = SIX.landing - 0.6, H = TOP - Q, PI = Math.PI, OILED = 0x5e4a3a, DARK = 0x43352d, SHELL = 0xefe6cf, LIME = [0xd6ccb4, 0xdcd3bc, 0xcfc5ac], PLANK = [0x9a7a54, 0x86694a, 0xa58560, 0x8f7250], ROPE = 0xb39a6c, STONE = 0xa39e8e;
/** Everything counted from the middle of the tower, y true. `inner`: from there the flights begin, `thick`: the wall. The slot in the landing through which one comes up, the bed, and the leaf: where its hinge is, how wide and high, and how far it always stays open (radians). */
export const HOUSE = { floor: Q + 0.4, inner: 3.15, thick: 0.4, door: { half: 0.85, h: 2.55 }, slot: { x0: -3.15, x1: 1.95, z0: 3.15, z1: 5.12 }, bed: { x: -7.3, z: 3.98, w: 1.05, l: 2.05 }, leaf: { x: -7.98, z: 1.62, w: 1.32, h: 1.95, rest: 0.13 } } as const;
const D = HOUSE, R = D.inner, RISE = (SIX.landing - D.floor) / 8, N = 16;
/** Half the width of the tower at a height, outside. */ const half = (y: number) => (W + ((neck - W) * (y - Q)) / H) / 2;
const WINDOWS = [0.2, 0.5, 0.82].map(t => Q + H * t);
/** What is open in wall `i` (0 looks down the river, 1 at the water, 2 up the river, 3 at the houses). */
const holes = (i: number): [y0: number, y1: number, half: number][] => [...(i ? [] : [[D.floor, D.floor + D.door.h, D.door.half] as [number, number, number]]), ...WINDOWS.map(y => [y, y + 2.4, 0.6] as [number, number, number])];
/** One wall with its holes, `s` 1 outside, -1 inside. */
function side(k: Kit, i: number, s: 1 | -1) {
  const g = k.g, cut = holes(i).flatMap(h => [h[0], h[1]]), ys = [s > 0 ? Q : D.floor, ...cut, TOP].filter((y, n, a) => !n || y - a[n - 1] > 0.01), z = (y: number) => half(y) - (s > 0 ? 0 : D.thick), u = (y: number) => (s > 0 ? 0.86 + (0.14 * (y - Q)) / H : 0.8 + (0.2 * (y - Q)) / H);
  const quad = (y0: number, y1: number, a: (y: number) => number, b: (y: number) => number, c: number) => { const p: P3[] = [[a(y0), y0, z(y0)], [b(y0), y0, z(y0)], [b(y1), y1, z(y1)], [a(y1), y1, z(y1)]], q = [u(y0), u(y0), u(y1), u(y1)]; s > 0 ? g.quad(p[0], p[1], p[2], p[3], c, undefined, q) : g.quad(p[1], p[0], p[3], p[2], c, undefined, q); };
  for (let n = 1; n < ys.length; n++) { const [y0, y1] = [ys[n - 1], ys[n]], h = holes(i).find(q => Math.abs(q[0] - y0) < 0.01), c = s > 0 ? SHELL : LIME[(n + i) % 3], e = (y: number) => z(y) + (s > 0 ? 0 : 0.02); if (!h) quad(y0, y1, y => -e(y), e, c); else { quad(y0, y1, y => -e(y), () => -h[2], c); quad(y0, y1, () => h[2], e, c); } }
}
const round = (k: Kit, i: number, f: () => void) => { k.g.push(X, 0, Z, (i * PI) / 2); f(); k.g.pop(); };
/** What one sees of it from outside, with holes where there are doors and windows, and the wood in them. */
export function walls(k: Kit) {
  const g = k.g; for (let i = 0; i < 4; i++) round(k, i, () => {
    side(k, i, 1); for (const t of [0.34, 0.68]) { const v = 2 * half(Q + H * t) + 0.5; g.box(v, 0.9, 0.36, OILED, 0, Q + H * t, v / 2 - 0.18); }
    for (const [y0, y1, h] of holes(i)) { const z = half((y0 + y1) / 2) - 0.2, door = h > 0.7; for (const s of [-1, 1]) g.box(0.15, y1 - y0, 0.56, DARK, s * (h - 0.02), y0, z); g.box(2 * h + 0.3, 0.18, 0.62, DARK, 0, y1 - 0.06, z); if (door) { g.box(2 * h + 0.2, 0.05, 0.7, STONE, 0, y0 - 0.02, z); continue; } g.box(2 * h + 0.3, 0.12, 0.62, DARK, 0, y0 - 0.08, z); for (const x of [-0.2, 0.2]) g.box(0.06, 2.4, 0.07, OILED, x, y0, z + 0.05); g.box(2 * h, 0.07, 0.08, OILED, 0, y0 + 1.15, z + 0.05); }
  });
}
/** From far away nobody looks in: then these stand in the holes, and nothing behind them is drawn. */
export function panes(k: Kit) { for (let i = 0; i < 4; i++) round(k, i, () => { for (const [y0, y1, h] of holes(i)) { const z = half(y1) - 0.24; k.g.quad([-h, y0, half(y0) - 0.24], [h, y0, half(y0) - 0.24], [h, y1, z], [-h, y1, z], 0x3a2e27); } }); }
/** The four corners in the order in which one comes by them, and which way each flight goes. */ const TURN = [[-1, 1], [-1, -1], [1, -1], [1, 1]] as const, WAY = ['n', 'e', 's', 'w'] as const;
/** Inner walls, floor, curb, posts and rings of the shaft, and the stair. */
export function* rooms(k: Kit): Generator<void> {
  const g = k.g, w = SIX.well, foot = SIX.bed - 0.6; for (let i = 0; i < 4; i++) round(k, i, () => side(k, i, -1));
  // the floor: slabs round the well, worn in the way from the door to the stair
  { const o = half(D.floor) - 0.3; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const s = (2 * o) / 9, x = -o + (i + 0.5) * s, z = -o + (j + 0.5) * s; if (Math.abs(x) < w && Math.abs(z) < w) continue; g.box(s - 0.05, 0.06, s - 0.05, [0xa8a292, 0x9d9786, 0xb0aa9a, 0x938d7d][(i * 5 + j * 3 + ((i * j) % 3)) % 4], X + x, D.floor - 0.03 - (x < 0.8 && z > 2 && x > -5 ? 0.02 : 0), Z + z); } } yield;
  // the shaft over the floor is open: a curb, four posts, and a ring of beams wherever a course would lie, so that one still reads by them how far it is
  for (const [a, b] of TURN) g.box(0.26, TOP - D.floor, 0.26, OILED, X + a * (w + 0.16), D.floor, Z + b * (w + 0.16)); for (let j = 5, y = foot + 5 * 1.62; y < TOP - 0.3; j++, y += 1.62) for (let i = 0; i < 4; i++) round(k, i, () => g.box(2 * w + 0.1, j % 4 === 1 ? 0.2 : 0.11, 0.1, j % 4 === 1 ? 0xb39a6c : OILED, 0, y - 0.08, w + 0.16));
  for (let i = 0; i < 4; i++) round(k, i, () => { g.box(2 * w + 0.7, 0.86, 0.34, 0xb0aa9a, 0, D.floor - 0.02, w + 0.18); g.box(2 * w + 0.86, 0.1, 0.46, 0xc2bcaa, 0, D.floor + 0.84, w + 0.18); }); yield;
  // eight flights. Each leans on its wall and on the posts; where two meet lies a floor as broad as they are
  for (let f = 0; f < 8; f++) {
    const y0 = D.floor + RISE * f, run = 2 * R; g.push(X, y0, Z, (-f * PI) / 2);
    for (let j = 0; j < N; j++) { const y = ((j + 1) * RISE) / N, o = half(y0 + y) - D.thick, c = (o + R) / 2, z = R - (run / N) * (j + 0.5); g.box(o - R - 0.02, 0.08, run / N + 0.03, PLANK[(j * 3 + f) % 4], -c, y - 0.08, z); g.box(o - R - 0.1, RISE / N - 0.07, 0.03, 0x4c3c30, -c, y - RISE / N, z + run / N / 2 - 0.02); }
    { const o0 = half(y0) - D.thick - 0.07, o1 = half(y0 + RISE) - D.thick - 0.07, p = (x: number, t: number, y: number): P3 => [x, RISE * t + y, R - run * t]; g.beam(p(-R - 0.04, 0, -0.06), p(-R - 0.04, 1, -0.06), 0.1, OILED, 0.36); g.beam(p(-o0, 0, -0.04), p(-o1, 1, -0.04), 0.1, OILED, 0.34); g.beam(p(-R - 0.02, 0, 1.02), p(-R - 0.02, 1, 1.02), 0.09, 0x7a5f48, 0.07); /* polished by one pair of gloves */ g.beam(p(-R - 0.02, 0, 0.55), p(-R - 0.02, 1, 0.55), 0.045, ROPE); for (const t of [0.02, 0.26, 0.5, 0.74, 0.98]) g.beam(p(-R - 0.02, t, 0), p(-R - 0.02, t, 1.05), 0.08, OILED); }
    if (f < 7) { const o = half(y0 + RISE) - D.thick, m = -(o + R) / 2, l = o - R; for (let i = 0; i < 5; i++) g.box(l / 5 - 0.02, 0.08, l + 0.14, PLANK[(i * 2 + f) % 4], -R - (i + 0.5) * (l / 5), RISE - 0.08, m + 0.07); g.box(l, 0.24, 0.16, OILED, m, RISE - 0.34, -R - 0.02); g.box(0.16, 0.24, l, OILED, -R - 0.02, RISE - 0.34, m); /* the outer corner is braced against both walls */ g.beam([m, RISE - 0.3, m], [-o + 0.05, RISE - 1.7, -o + 0.05], 0.18, OILED); g.beam([-R - 0.02, RISE, -R - 0.02], [-R - 0.02, RISE + 1.1, -R - 0.02], 0.14, OILED); }
    g.pop(); if (f % 2) yield;
  }
  things(k);
}
/** What stands about: below for the house, above for him. */
function things(k: Kit) {
  const g = k.g, y = D.floor, L = SIX.landing; for (const q of [g, k.lit, k.cloth]) q.push(X, 0, Z);
  // below, away from the way: buckets that have been worn through, a coil of rope, oil
  for (const [n, x, z, a, s, c] of [['pail', 5.6, 4.6, 0.4, 1, []], ['pail', 5.7, 4.0, 1.4, 1, []], ['jarB', 5.7, 2.6, 0, 1, [0x8a6440]], ['jarC', 5.3, 2.0, 1, 1, [0x9a6a48]], ['crate', 5.6, -4.9, 0.2, 1.1, [0xb8895c]], ['basket', 4.6, -5.5, 0, 1, [ROPE]], ['sackL', 5.5, 0.6, 1.2, 1, [0xd8c8a0]]] as const) k.part(n, x, y, z, a, s, [...c]); for (let i = 0; i < 4; i++) g.lathe([[0.36 - i * 0.02, 0], [0.46 - i * 0.02, 0.05], [0.36 - i * 0.02, 0.1], [0.28, 0.05]], 14, [ROPE, 0xa48c60, ROPE, 0x8d7850], 4.4, y + i * 0.09, 5.4); g.box(0.16, 0.16, 2.6, OILED, 6.1, y + 1.7, 3.6); for (let i = 0; i < 4; i++) { g.beam([5.98, y + 1.75, 2.7 + i * 0.55], [5.96, y + 1.2, 2.7 + i * 0.55], 0.035, ROPE); g.lathe([[0.1, -0.3], [0.13, -0.05], [0.1, 0], [0, 0]], 8, 0x7a6a55, 5.94, y + 1.2, 2.7 + i * 0.55); }
  for (const [x, u, z] of [[-2.2, y + 2.55, 5.7], [-4.9, y + RISE + 2.6, -4.9], [4.7, y + 3 * RISE + 2.6, 4.7], [-4.6, y + 5 * RISE + 2.6, -4.6]] as const) k.lantern(x, u, z, 0.2, 0xffb45a, 0.6);
  // the rails of the slot, by which one comes up
  const s = D.slot; for (const z of [s.z0 - 0.06, s.z1 + 0.06]) { g.beam([s.x0, L + 1.02, z], [s.x1 + 0.06, L + 1.02, z], 0.09, OILED); g.beam([s.x0, L + 0.55, z], [s.x1 + 0.06, L + 0.55, z], 0.045, ROPE); for (let i = 0; i < 5; i++) g.box(0.09, 1.05, 0.09, OILED, s.x0 + 0.05 + (i * (s.x1 - s.x0)) / 4, L, z); } g.beam([s.x1 + 0.06, L + 1.02, s.z0], [s.x1 + 0.06, L + 1.02, s.z1], 0.09, OILED);
  bed(k); for (const q of [g, k.lit, k.cloth]) q.pop();
}
/** Smooth as a table: the blanket folded once and laid down square, the pillow round, dust on both. Under it his other pair of boots, as good as new. At its foot a shelf with oil and rags, all of it used. */
function bed(k: Kit) {
  const g = k.g, L = SIX.landing, { x, z, w, l } = D.bed; for (const a of [-1, 1]) { for (const b of [-1, 1]) g.box(0.1, b > 0 ? 0.95 : 0.62, 0.1, OILED, x + (a * w) / 2, L, z + (b * l) / 2); g.box(0.07, 0.24, l, 0x6f5743, x + (a * w) / 2, L + 0.24, z); } for (const b of [-1, 1]) g.box(w, b > 0 ? 0.6 : 0.3, 0.06, 0x6f5743, x, L + 0.24, z + (b * l) / 2);
  g.box(w - 0.06, 0.16, l - 0.08, 0xe6dfcd, x, L + 0.36, z); /* the sheet, tight as a drum, turned down over the blanket by the breadth of a hand */ g.box(w + 0.03, 0.035, l * 0.66, 0x7f93a0, x, L + 0.515, z - l * 0.15); for (const a of [-1, 1]) g.box(0.02, 0.2, l * 0.66, 0x71858f, x + a * (w / 2 + 0.012), L + 0.34, z - l * 0.15); g.box(w + 0.035, 0.042, 0.2, 0xf1ebdb, x, L + 0.515, z + l * 0.13); for (const e of [-0.28, 0, 0.28]) g.box(0.012, 0.004, l * 0.62, 0x92a5b0, x + e, L + 0.551, z - l * 0.15);
  g.blob(0.24, 0xf4efe2, x, L + 0.6, z + l * 0.37, 0.42, 0, 2); g.box(0.62, 0.1, 0.28, 0xf4efe2, x, L + 0.53, z + l * 0.37); for (const a of [-0.12, 0.12]) { g.box(0.11, 0.09, 0.27, 0x4b3a30, x + 0.1 + a, L, z - 0.55); g.box(0.1, 0.24, 0.11, 0x54423a, x + 0.1 + a, L + 0.07, z - 0.63); }
  // the shelf between the bed and the slot
  const sx = x + 0.1, sz = z + l / 2 + 0.42; for (const a of [-0.45, 0.45]) g.box(0.07, 1.25, 0.34, OILED, sx + a, L, sz); for (const y of [0.12, 0.62, 1.16]) g.box(0.97, 0.05, 0.36, PLANK[1], sx, L + y, sz); for (const [a, y, n, s] of [[-0.3, 0.17, 'jarC', 0.62], [0.05, 0.17, 'jarC', 0.56], [0.32, 0.17, 'tin', 1], [-0.28, 0.67, 'tin', 1], [0.02, 0.67, 'tin', 0.9]] as const) k.part(n, sx + a, L + y, sz, a * 7, s, n === 'tin' ? [] : [0x8a6440]); g.box(0.3, 0.07, 0.22, 0xc9b48a, sx + 0.28, L + 0.67, sz, 0.8); g.beam([sx - 0.34, L + 1.22, sz], [sx + 0.02, L + 1.22, sz + 0.03], 0.05, 0x6b6763); g.lathe([[0.09, 0], [0.1, 0.12], [0.02, 0.2], [0.018, 0.26]], 8, 0x77705f, sx + 0.25, L + 1.19, sz); g.beam([sx + 0.27, L + 1.32, sz], [sx + 0.45, L + 1.42, sz], 0.018, 0x77705f);
  /* the light he leaves on for whoever comes up: it hangs where it shines on the bed and on the hands */ { const [a, b] = [D.leaf.x + D.leaf.w + 0.17, D.leaf.z]; g.beam([a, L + 2.2, b], [a + 0.1, L + 2.3, b + 0.62], 0.07, OILED); k.lantern(a + 0.1, L + 1.86, b + 0.56, 0.19, 0xffb45a, 0.4); }
  // the two posts of the leaf. In the right one, near the floor, sits a peg: it is worn, and it is why the leaf never closes
  const { x: hx, z: hz, w: lw, h: lh } = D.leaf; for (const [a, s] of [[hx - 0.14, 0.24], [hx + lw + 0.17, 0.2]] as const) g.box(s, lh + 0.4, 0.24, OILED, a, L, hz); g.box(lw + 0.6, 0.16, 0.2, OILED, hx + lw / 2, L + lh + 0.32, hz); g.box(lw, 0.05, 0.2, OILED, hx + lw / 2, L, hz); g.beam([hx + lw + 0.12, L + 0.24, hz + 0.02], [hx + lw - 0.1, L + 0.24, hz + 0.2], 0.06, 0xd0b487); /* on the post the other half of the hinge */ for (const y of [0.42, 1.42]) { g.cyl(0.055, 0.055, 0.2, 10, 0x55534f, hx - 0.01, L + y - 0.1, hz); g.box(0.24, 0.13, 0.27, 0x55534f, hx - 0.15, L + y - 0.065, hz); }
}
/** A hand as soot leaves it: a palm, four fingers and a thumb, `s` its length, turned by `a`. */
function hand(k: Kit, x: number, y: number, z: number, s: number, a: number, left: boolean) {
  const g = k.g, c = Math.cos(a), n = Math.sin(a), m = left ? -1 : 1, p = (u: number, v: number): P3 => [x + (u * m * c - v * n) * s, y + (u * m * n + v * c) * s, z], bar = (u0: number, v0: number, u1: number, v1: number, w: number, col = 0x3b2f29) => { const l = Math.hypot(u1 - u0, v1 - v0), q = (-(v1 - v0) / l) * w, r = ((u1 - u0) / l) * w, P = [p(u0 - q, v0 - r), p(u0 + q, v0 + r), p(u1 + q * 0.8, v1 + r * 0.8), p(u1 - q * 0.8, v1 - r * 0.8)]; m > 0 ? g.quad(P[1], P[0], P[3], P[2], col) : g.quad(P[0], P[1], P[2], P[3], col); };
  bar(-0.02, -0.42, 0.0, 0.02, 0.2); for (const [u, v, t] of [[-0.17, 0.44, 0.052], [-0.06, 0.52, 0.055], [0.06, 0.5, 0.055], [0.17, 0.38, 0.048]] as const) bar(u * 0.85, 0.06, u * 1.25, v, t); bar(-0.2, -0.24, -0.42, 0.06, 0.058);
}
/** The leaf, its hinge at 0, closed along +x: boards as thick as three fingers, straps as long as an arm. Outside, to -z, it is a gate like any other. On the other side are the hands of everybody who wanted to go down and see the fire. One of them is small, and low, and knocked. */
export function gateLeaf(k: Kit) {
  const g = k.g, { w, h } = D.leaf, B = [0x9a8468, 0x8e795f, 0xa58e70, 0x93806a, 0x9f896c]; for (let i = 0; i < 5; i++) { const b = (w - 0.06) / 5; g.box(b - 0.012, h - 0.1 - 0.02 * (i % 3), 0.075, B[i], 0.06 + (i + 0.5) * b, 0.07 + 0.01 * (i % 2), 0); }
  for (const y of [0.42, 1.42]) { g.box(0.86, 0.12, 0.022, 0x5b5955, 0.45, y - 0.06, -0.047); g.box(0.86, 0.12, 0.022, 0x5b5955, 0.45, y - 0.06, 0.047); g.box(0.2, 0.05, 0.024, 0x5b5955, 0.96, y - 0.025, -0.047); g.box(0.2, 0.05, 0.024, 0x5b5955, 0.96, y - 0.025, 0.047); for (const x of [0.12, 0.38, 0.64]) for (const s of [-1, 1]) g.box(0.045, 0.045, 0.02, 0x7d7a74, x, y - 0.022, s * 0.066); g.cyl(0.062, 0.062, 0.12, 10, 0x6e6b66, 0, y + 0.1, 0); g.cyl(0.062, 0.062, 0.12, 10, 0x6e6b66, 0, y - 0.22, 0); /* fresh oil: it has run down a little */ g.box(0.03, 0.16, 0.004, 0x3a3128, 0.03, y - 0.38, 0.04); }
  g.box(w - 0.1, 0.13, 0.05, 0x7b6750, w / 2 + 0.02, 0.98, -0.06); g.lathe([[0.075, 0], [0.09, 0.016], [0.075, 0.032], [0.055, 0.016]], 12, 0x6e6b66, w - 0.16, 1.16, -0.075);
  for (const [x, y, s, a, l] of [[0.22, 1.63, 0.19, 0.1, 0], [0.45, 1.7, 0.19, -0.12, 1], [0.72, 1.62, 0.18, 0.2, 0], [0.98, 1.7, 0.2, -0.05, 1], [1.16, 1.58, 0.18, 0.12, 0], [0.33, 1.2, 0.18, -0.25, 1], [0.58, 1.15, 0.19, 0.05, 0], [0.84, 1.24, 0.17, -0.1, 1], [1.08, 1.17, 0.18, 0.3, 0], [0.2, 0.95, 0.17, 0.12, 1], [0.7, 0.86, 0.18, -0.18, 1], [0.95, 0.93, 0.18, 0.1, 0], [1.17, 0.9, 0.17, -0.2, 1]] as const) hand(k, x, y, 0.066, s, a, !!l); hand(k, 0.46, 0.72, 0.066, 0.12, 0.06, false);
}
/** What one runs into and stands on. In place of the one block that the tower is from afar. */
export function solids(k: Kit) {
  const o = { surf: 'stone', climb: false } as const, wood = { surf: 'wood', climb: false } as const, wall = D.thick + 0.1, foot = SIX.bed - 0.6, w = SIX.well; k.col(W + 5, 0.4, (W + 5) / 2 - w, X, Q, Z + ((W + 5) / 2 + w) / 2, o); k.col(W + 5, 0.4, (W + 5) / 2 - w, X, Q, Z - ((W + 5) / 2 + w) / 2, o); for (const s of [-1, 1]) k.col((W + 5) / 2 - w, 0.4, 2 * w, X + (s * ((W + 5) / 2 + w)) / 2, Q, Z, o);
  const S = 5, l = (TOP - D.floor) / S; for (let i = 0; i < 4; i++) for (let n = 0; n < S; n++) { const y = D.floor + n * l, a = half(y + l / 2) - wall / 2 + 0.03, b = 2 * a + wall, box = (len: number, u: number, y0: number, h: number) => (i % 2 ? k.col(wall, h, len, X + (i === 1 ? a : -a), y0, Z + (i === 1 ? -u : u), o) : k.col(len, h, wall, X + (i ? -u : u), y0, Z + (i ? -a : a), o)); if (i || n) { box(b, 0, y, l); continue; } const d = D.door, c = (b / 2 - d.half) / 2; box(2 * c, d.half + c, y, l); box(2 * c, -d.half - c, y, l); box(2 * d.half, 0, y + d.h, l - d.h); }
  k.col(2 * w, 1, 2 * w, X, foot - 1, Z, o); /* the shaft: whoever falls in lands in the water, and climbs out by the stones of its wall */ for (const s of [-1, 1]) { k.col(2 * w + 0.7, D.floor + 0.94 - foot, 0.34, X, foot, Z + s * (w + 0.18), { surf: 'stone' }); k.col(0.34, D.floor + 0.94 - foot, 2 * w + 0.7, X + s * (w + 0.18), foot, Z, { surf: 'stone' }); }
  for (let f = 0; f < 8; f++) { const y0 = D.floor + RISE * f, c = half(y0 + RISE / 2) - D.thick, m = (c + R) / 2, [ax, az] = TURN[f % 4], [bx, bz] = TURN[(f + 1) % 4], ux = (ax + bx) / 2, uz = (az + bz) / 2; slope(k, WAY[f % 4], X + ux * m, Z + uz * m, y0, c - R + 0.1, 2 * R, RISE); /* its rail, as high as one's belt all the way up */ const ry = { n: 0, s: PI, w: PI / 2, e: -PI / 2 }[WAY[f % 4]]; k.col(0.12, 0, 2 * R, X + ux * (R - 0.02), y0 - 0.4, Z + uz * (R - 0.02), { ...wood, y1: y0 + RISE + 1.02, ramp: y0 + 1.02 }, ry);
    if (f < 7) { const e = half(y0 + RISE) - D.thick + 0.05, q = (e + R) / 2; k.col(e - R, 0.3, e - R, X + bx * q, y0 + RISE - 0.3, Z + bz * q, wood); } }
  // the landing: three strips round the slot, and the rails of it
  const h = cage / 2, s = D.slot, L = SIX.landing, plate = (x0: number, x1: number, z0: number, z1: number) => k.col(x1 - x0, 0.6, z1 - z0, X + (x0 + x1) / 2, L - 0.6, Z + (z0 + z1) / 2, { surf: 'wood' }); plate(-h, h, -h, s.z0); plate(-h, s.x0, s.z0, s.z1); plate(s.x1, h, s.z0, s.z1); plate(-h, h, s.z1, h); for (const z of [s.z0 - 0.06, s.z1 + 0.06]) k.col(s.x1 - s.x0, 1.05, 0.1, X + (s.x0 + s.x1) / 2, L, Z + z, wood); k.col(0.1, 1.05, s.z1 - s.z0, X + s.x1 + 0.06, L, Z + (s.z0 + s.z1) / 2, wood);
  { const b = D.bed; k.col(b.w + 0.1, 0.55, b.l + 0.1, X + b.x, L, Z + b.z, wood); k.col(1, 1.2, 0.36, X + b.x + 0.1, L, Z + b.z + b.l / 2 + 0.42, wood); const e = D.leaf; for (const x of [e.x - 0.14, e.x + e.w + 0.17]) k.col(0.24, e.h + 0.4, 0.24, X + x, L, Z + e.z, wood); }
  for (const [x, z, a, b] of [[5.6, 3.2, 1.0, 3.6], [5.4, -5.1, 1.9, 1.3]] as const) k.col(a, 0.6, b, X + x, D.floor, Z + z, wood);
}
/** The planks of the landing, with the hole for the bucket (`a` to `b` across, `h` half its length) and the slot. */
const BOARD = 0.46;
export function planks(k: Kit, a: number, b: number, h: number) { const c = (cage + 0.8) / 2, s = D.slot, L = TOP, put = (x0: number, x1: number, z0: number, z1: number) => { if (x1 - x0 < 0.01 || z1 - z0 < 0.01) return; k.g.box(x1 - x0, 0.53, z1 - z0, DARK, X + (x0 + x1) / 2, L, Z + (z0 + z1) / 2); /* boards that go all the way across; each stretch takes up where the last one ended */ for (let i = Math.floor((z0 + c) / BOARD); -c + i * BOARD < z1; i++) { const a = Math.max(z0, -c + i * BOARD + 0.012), b = Math.min(z1, -c + (i + 1) * BOARD - 0.012); if (b - a > 0.02) k.g.box(x1 - x0, 0.07, b - a, [OILED, 0x66523f, 0x574435, 0x6b5644][(i * 7) % 4], X + (x0 + x1) / 2, L + 0.53, Z + (a + b) / 2); } }; put(-c, a, -c, s.z0); put(b, c, -c, s.z0); put(a, b, -c, -h); put(a, b, h, s.z0); put(-c, s.x0, s.z0, s.z1); put(s.x1, c, s.z0, s.z1); put(-c, c, s.z1, c); }

/** The leaf in the Sixth that stands just now, for whoever wants to push it (rooms/gate.ts). */ export const LEAF: { now: Leaf | null } = { now: null };
/** The leaf as it hangs: a finger moves it, it makes no sound, and it falls to again by itself, because he has hung it so; but never quite. */
export class Leaf {
  a: number = D.leaf.rest; v = 0; /** it has just touched the peg */ hit = false; private t = 0;
  constructor(private m: Mover, private out: (x: number, z: number) => readonly [number, number], private ry: number) { this.set(); }
  push(v = 1.55) { this.v = v; this.a = Math.max(this.a, D.leaf.rest + 0.01); }
  get still() { return this.v === 0 && this.a <= D.leaf.rest + 1e-6; }
  step(dt: number) { if (this.still) return; this.t += dt; for (let n = Math.ceil(dt / 0.01), i = 0; i < n; i++) { const d = dt / n; this.v += (-0.35 * Math.min(1, this.a * 1.6) - 0.55 * this.v) * d; this.a = Math.min(1.95, this.a + this.v * d); if (this.a <= D.leaf.rest) { this.a = D.leaf.rest; this.v = 0; this.hit = true; break; } } this.set(); }
  /** It opens towards the bed: +z. */ private set() { const [x, z] = this.out(X + D.leaf.x, Z + D.leaf.z); this.m.to(x, SIX.landing, z, this.ry - this.a); }
}
