// The keeper's hut on the wall of the First: one room, everything within reach of the pegs. A house of this city, only small: a stone foot, posts, boards that stand, paper above them, and the roof every tall house here wears. In the frame of the basin.
import type { Kit } from '../../../models/kit';
import { GLAZES, LIME, ROOF_G, overG } from '../parts';
import { basin, ONE, QUAY } from './plan';

const q = basin(1).level + QUAY, A = 2.6, B = 2.1, TOP = 2.72, H = Math.PI / 2, POST = 0x5f4334, RAIL = 0x6e4f3c, IRON = 0x4d4a49, BOARD = [0x8d6d4c, 0x7e6248, 0x98785a, 0x86694d], STONE = [0x97907f, 0xa39c8a, 0x8b8474, 0xaaa391], CLAY = [0xb8764a, 0xa8653e, 0xc98a5c];
/** The roof of the city's tall houses, brought down to one room: how much wider, lower and shorter. */
const FIT: [number, number, number] = [1.02, 0.62, 0.55], GLAZE = [LIME, ...GLAZES.fourth];
/** Where the smoke leaves the pipe. */
export const PIPE = [ONE.kip[0] - 1.75, q + 5.35, ONE.kip[1] - 1.25] as const;

/** What it is to walk into, the same near and far. */
const body = (k: Kit) => k.col(2 * A, 2.9, 2 * B, ONE.kip[0], q, ONE.kip[1], { surf: 'wood' });
/** From the other quays: the same outline, and what is light and dark on it. */
export function hutFar(k: Kit) {
  const g = k.g, [x, z] = ONE.kip; body(k); g.box(2 * A + 0.3, 0.42, 2 * B + 0.3, STONE[0], x, q - 0.02, z); g.box(2 * A, 0.75, 2 * B, BOARD[0], x, q + 0.4, z); g.box(2 * A - 0.04, 1.6, 2 * B - 0.04, 0xe9dfc6, x, q + 1.15, z); for (const s of [-1, 1]) for (const e of [-1, 1]) g.box(0.24, 2.7, 0.24, POST, x + s * A, q, z + e * B); g.box(2 * A + 0.1, 0.2, 2 * B + 0.1, POST, x, q + 2.4, z);
  k.part('roofGM', x, q + TOP, z, 0, FIT, GLAZE); g.beam([PIPE[0], q + 3.2, PIPE[2]], [PIPE[0], PIPE[1] - 0.1, PIPE[2]], 0.26, IRON);
}
/** A windle as it hangs: the square eye on its peg, the arm down, the grip across. */
export function windle(k: Kit, x: number, y: number, z: number, ry: number, lean = 0) { const g = k.g; g.push(x, y, z, ry, 0, lean); g.box(0.1, 0.1, 0.12, 0x6b6763, 0, -0.05, 0.03); g.beam([0, 0, -0.04], [0, 0.02, 0.13], 0.035, POST); g.beam([0, -0.04, 0.03], [0, -0.56, 0.03], 0.06, 0x5d5956, 0.09); g.beam([0, -0.54, 0.02], [0, -0.54, 0.28], 0.085, 0xb5804f); g.pop(); }

/** One wall, seen from outside: `u` runs to the right of whoever looks at it. Each bay: b boards up to the beam, p boards below and paper above, d the door. */
function side(k: Kit, x: number, z: number, ry: number, half: number, bays: string, /** where one bay ends and the next begins */ at = Array.from({ length: bays.length + 1 }, (_, i) => -half + (2 * half * i) / bays.length)) {
  const g = k.g, n = bays.length; g.push(x, q, z, ry); k.win.push(x, q, z, ry);
  const planks = (a: number, b: number, y: number, h: number, i0: number) => { const m = Math.max(2, Math.round((b - a) / 0.2)), t = (b - a) / m; for (let i = 0; i < m; i++) g.box(t - 0.018, h, 0.06, BOARD[(i * 3 + i0) % 4], a + (i + 0.5) * t, y, 0.03 + 0.012 * ((i * 5 + i0) % 3)); };
  [...bays].forEach((what, i) => {
    const a = at[i] + 0.09, b = at[i + 1] - 0.09, m = (a + b) / 2; if (i) g.box(0.17, TOP - 0.1, 0.17, POST, a - 0.09, 0.02, 0.02);
    if (what === 'b') { planks(a, b, 0.4, 2.02, i + n); g.box(b - a, 0.1, 0.05, RAIL, m, 1.32, 0.09); return; }
    const low = what === 'd' ? 0.06 : 0.4, sill = what === 'd' ? 0.86 : 1.12, panes = what === 'd' ? 4 : Math.max(4, Math.round((b - a) / 0.26)), y1 = what === 'd' ? 2.14 : 2.34, h = y1 - sill;
    planks(a, b, low, sill - low, i * 2 + 1); g.box(b - a + 0.06, 0.09, what === 'd' ? 0.1 : 0.2, RAIL, m, sill - 0.03, what === 'd' ? 0.05 : 0.1); k.win.box(b - a, h, 0.03, 0xffc772, m, sill, 0.015);
    for (let c = 0; c <= panes; c++) g.box(c % panes ? 0.028 : 0.055, h, 0.04, RAIL, a + ((b - a) * c) / panes, sill, 0.05); for (const v of [0.33, 0.66]) g.box(b - a, 0.028, 0.04, RAIL, m, sill + h * v, 0.05); g.box(b - a, 0.1, 0.1, RAIL, m, y1, 0.04); if (y1 < 2.3) planks(a, b, y1 + 0.1, 2.42 - y1 - 0.1, i);
    if (what === 'd') { g.box(0.05, 0.3, 0.05, 0xb39a6c, b - 0.1, 0.98, 0.09); g.box(b - a + 0.5, 0.14, 0.5, STONE[1], m, -0.02, 0.3); }
  });
  g.box(2 * half + 0.2, 0.18, 0.2, POST, 0, 2.42, 0.03); /* the ends of the rafters under the eave */ const r = Math.round(half * 3.2); for (let i = 0; i <= r; i++) g.box(0.09, 0.1, 0.62, RAIL, -half + (2 * half * i) / r, 2.6, 0.3); g.pop(); k.win.pop();
}
/** The hut from near. */
export function hut(k: Kit) {
  const g = k.g, [x, z] = ONE.kip; body(k); g.box(2 * A - 0.06, TOP, 2 * B - 0.06, 0xcabfa4, x, q, z);
  // the foot: flat stones, none like the next
  for (const [cx, cz, ry, l] of [[x, z + B, 0, A], [x, z - B, Math.PI, A], [x + A, z, H, B], [x - A, z, -H, B]] as const) { g.push(cx, q, cz, ry); for (let u = -l - 0.12, i = 0; u < l + 0.1; i++) { const w = Math.min(0.46 + 0.17 * ((i * 7 + (l > 2.3 ? 1 : 3)) % 4), l + 0.12 - u); if (w > 0.05) g.box(w - 0.02, 0.4, 0.3 + 0.03 * (i % 3), STONE[(i * 3 + Math.round(l)) % 4], u + w / 2, -0.02, 0); u += w; } g.pop(); }
  // to the lock the door and paper, to the stairs of the gorge paper as well, to the basin boards: from there comes the wind
  side(k, x + A, z, H, B, 'bdp', [-B, -1.18, -0.02, B]); side(k, x, z + B, 0, A, 'ppb'); side(k, x, z - B, Math.PI, A, 'bpb'); side(k, x - A, z, -H, B, 'pb'); for (const s of [-1, 1]) for (const e of [-1, 1]) g.box(0.24, TOP - 0.02, 0.24, POST, x + s * A, q, z + e * B);
  k.part('roofG', x, q + TOP, z, 0, FIT, GLAZE); for (const s of [-1, 1]) { const r = ROOF_G.G * 1.09; k.part('ridge', x + s * r * FIT[0], q + TOP + (overG(r, 0) - 0.09) * FIT[1] + 0.06, z + ROOF_G.z * FIT[2], s * H, 0.72, GLAZE); }
  // the pipe: the same iron as at the hut in the gorge, and the same hat
  const [px, py, pz] = PIPE; g.tube([[px + 0.12, q + 3.05, pz + 0.12], [px + 0.1, q + 3.9, pz + 0.1], [px - 0.02, q + 4.6, pz], [px, py - 0.2, pz]], 0.15, 0.13, 8, IRON); g.lathe([[0.27, 0], [0.05, 0.21], [0, 0.22]], 8, 0x5f5a57, px, py - 0.02, pz); for (const a of [0.5, 2.6, 4.7]) g.beam([px + 0.12 * Math.cos(a), py - 0.24, pz + 0.12 * Math.sin(a)], [px + 0.12 * Math.cos(a), py, pz + 0.12 * Math.sin(a)], 0.028, IRON); g.beam([px, q + 4.55, pz], [px + 0.95, q + 3.75, pz + 0.7], 0.026, IRON); g.lathe([[0.3, 0], [0.17, 0.16], [0.17, 0.2]], 8, 0x6b6763, px + 0.11, q + 3.62, pz + 0.11);
  // under the eave, on pegs, what he turns the gates with: long ones and short ones, and one peg is empty
  for (const [i, u] of [0.35, 0.72, 1.46, 1.83].entries()) windle(k, x + A + 0.14, q + 2.38, z - u, H, 0.05 * ((i % 3) - 1)); for (const u of [0.95, 1.35, 1.75, 2.15]) windle(k, x + u, q + 2.4, z + B + 0.12, 0, 0.04 * (((u * 20) | 0) % 3 - 1));
  // a line of corks that dries, a coil, the lamp over the door
  { const P: [number, number, number][] = []; for (let i = 0; i <= 12; i++) { const t = i / 12; P.push([x + 1 + t * 1.3, q + 1.72 - 0.42 * Math.sin(t * Math.PI), z + B + 0.16]); } g.tube(P, 0.012, 0.012, 4, 0xb39a6c); for (let i = 1; i < 12; i++) g.cyl(0.055, 0.055, 0.1, 7, i % 4 ? 0xc79a63 : 0xb5523a, P[i][0], P[i][1] - 0.05, P[i][2]); }
  k.lantern(x + A + 0.62, q + 1.98, z + 1.62, 0.2, 0xffb45a, 0.4); g.beam([x + A, q + 2.44, z + 1.62], [x + A + 0.7, q + 2.4, z + 1.62], 0.07, POST);
  // the end that looks along the wall: a shelf with pots at the paper, the barrel for the rain, wood for the winter
  { const X0 = x - A - 0.1; g.box(0.26, 0.05, 1.5, RAIL, X0 - 0.1, q + 1.06, z - 1.02); for (let i = 0; i < 4; i++) g.lathe([[0.05, 0], [0.09, 0.05], [0.075, 0.13], [0.06, 0.14]], 8, CLAY[i % 3], X0 - 0.12, q + 1.11, z - 1.55 + i * 0.32); k.part('barrel', X0 - 0.42, q, z + 1.75, 0.4, 0.9, [0x8a5a3c]); for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - (r > 2 ? 2 : 0); i++) { const v = z + 0.12 + i * 0.21 + 0.1 * (r % 2); g.beam([X0 - 0.5, q + 0.12 + r * 0.19, v], [X0, q + 0.12 + r * 0.19, v], 0.18, [0x8f7354, 0xa5835d, 0x7c6248][(i + r * 2) % 3], 0.17); } }
}
