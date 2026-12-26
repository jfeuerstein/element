// The inside of the tower of the Sixth: the well, open from the water to the bell. From afar the tower is a box (hourwater.ts), and nobody can tell; whoever lets a bucket down it looks twenty-nine metres into the ground.
import type { Kit } from '../../../models/kit';
import { BELL, SIX } from './plan';
const STONE = 0xa39e8e, SHELL = 0xefe6cf, OILED = 0x5e4a3a, DARK = 0x43352d, WALL = [0xc9c3b0, 0xd2ccb6, 0xbeb9a8, 0xcdc7b4], WET = [0x8b9284, 0x7e8679];
/** Half the hole in the landing, and where it is, counted from the middle of the tower. */
export const HATCH6 = { x: SIX.wheel.x - BELL.x, half: 0.6 };
/** The shaft from its foot to the landing, and the landing, all of it with a hole in the middle. */
export function hollow(k: Kit) {
  const g = k.g, { x: X, z: Z, wide: W, neck, cage } = BELL, S = SIX, q = S.quay, top = S.landing - 0.6, H = top - q, w = S.well, foot = S.bed - 0.6, wide = (y: number) => W + ((neck - W) * (y - q)) / H;
  // the foot, the four sides, two bands and the windows
  { const b = (W + 5) / 2, y = q - 6.6; for (const s of [-1, 1]) { g.box(b - w, 7, 2 * b, STONE, X + (s * (b + w)) / 2, y, Z); g.box(2 * w, 7, b - w, STONE, X, y, Z + (s * (b + w)) / 2); } }
  for (let i = 0; i < 4; i++) {
    g.push(X, 0, Z, (i * Math.PI) / 2); { const a = W / 2, b = neck / 2; g.quad([-a, q, a], [a, q, a], [b, top, b], [-b, top, b], SHELL, undefined, [0.86, 0.86, 1, 1]); }
    for (const t of [0.34, 0.68]) { const v = wide(q + H * t) + 0.5; g.box(v, 0.9, 0.5, OILED, 0, q + H * t, v / 2 - 0.25); } for (const t of [0.2, 0.5, 0.82]) g.box(1.2, 2.4, 0.3, DARK, 0, q + H * t, wide(q + H * t) / 2 - 0.05);
    /* inside: courses as high as a man, dark and green as far as the water ever stood. One reads by them how far it still is */ for (let j = 0, y = foot; y < top - 0.01; j++) { const y1 = Math.min(top, y + 1.62), wet = y < S.water + 2.4, c = wet ? WET[(j + i) % 2] : WALL[(j * 3 + i) % 4], u = 0.72 + 0.28 * Math.min(1, Math.max(0, (y - S.water) / 22)); g.quad([-w, y, -w], [w, y, -w], [w, y1, -w], [-w, y1, -w], c, undefined, [u, u, u, u]); if (j) g.box(2 * w, 0.07, 0.05, wet ? 0x626a5e : 0x9a9585, 0, y - 0.035, -w + 0.025); y = y1; }
    g.pop();
  }
  /* the arch by which the river comes in: light lies in it, and bars stand before it */ { const x = X + w - 0.03, y1 = S.water + 1.15; g.quad([x, foot, Z - 1.6], [x, foot, Z + 1.6], [x, S.water + 0.5, Z + 1.6], [x, S.water + 0.5, Z - 1.6], 0x9cc3c4); g.quad([x, S.water + 0.5, Z - 1.6], [x, S.water + 0.5, Z + 1.6], [x, y1, Z + 1.6], [x, y1, Z - 1.6], 0xc4d3c4); for (let i = -2; i < 3; i++) g.box(0.07, y1 - foot, 0.07, DARK, x - 0.04, foot, Z + i * 0.55); g.box(0.16, 0.24, 3.8, STONE, X + w - 0.05, y1 - 0.03, Z); }
  // the landing round its hole
  { const c = (cage + 0.8) / 2, a = HATCH6.x - HATCH6.half, b = HATCH6.x + HATCH6.half, h = HATCH6.half; g.box(c + a, 0.6, 2 * c, OILED, X + (a - c) / 2, top, Z); g.box(c - b, 0.6, 2 * c, OILED, X + (b + c) / 2, top, Z); for (const s of [-1, 1]) g.box(2 * h, 0.6, c - h, OILED, X + HATCH6.x, top, Z + (s * (c + h)) / 2); }
}
/** What stands between the bell and the stair: the rails on that side, and the legs that carry the bell. Counted from the middle of the tower and from the landing, y up. */
export function inside(k: Kit) {
  const g = k.g, S = SIX, m = S.way, c = 0.85, run = 2 * (m - c), y3 = S.flight.rise * S.flight.steps, at = m - S.half, turn = [[1, -1], [-1, -1], [-1, 1], [1, 1]]; for (let i = 0; i < 3; i++) { const [ax, az] = turn[i], [bx, bz] = turn[i + 1], ux = Math.sign(bx - ax), uz = Math.sign(bz - az), p = (t: number, y: number): [number, number, number] => [ux ? ax * m + ux * (c + run * t) : ax * at, i * y3 + y3 * t + y, uz ? az * m + uz * (c + run * t) : az * at]; g.beam(p(0, -0.1), p(1, -0.1), 0.1, OILED, 0.3); g.beam(p(0, 1.05), p(1, 1.05), i === 1 ? 0.05 : 0.08, i === 1 ? 0xb39a6c : OILED); for (const t of [0.02, 0.35, 0.67, 0.98]) g.beam(p(t, 0), p(t, 1.05), 0.07, OILED); }
  for (const s of [-1, 1]) for (const e of [-1, 1]) g.beam([e * 2.8, 0, s * (S.bell.r + 0.45)], [0, S.bell.pin - S.landing - 0.2, s * (S.bell.r + 0.4)], 0.42, DARK);
}
