// The well in the tower of the Sixth, open from the water to the bell; the stair round it is in bellhouse.ts. From afar the tower is a box (hourwater.ts), and nobody can tell; whoever lets a bucket down it looks twenty-nine metres into the ground.
import type { Kit } from '../../../models/kit';
import { BELL, SIX } from './plan';
const STONE = 0xa39e8e, OILED = 0x5e4a3a, DARK = 0x43352d, WALL = [0xc9c3b0, 0xd2ccb6, 0xbeb9a8, 0xcdc7b4], WET = [0x8b9284, 0x7e8679];
/** Half the hole in the landing, and where it is, counted from the middle of the tower. */
export const HATCH6 = { x: SIX.wheel.x - BELL.x, half: 0.6 };
/** The foot of the tower round the shaft. */
export function base(k: Kit) { const { x: X, z: Z, wide: W } = BELL, w = SIX.well, b = (W + 5) / 2, y = SIX.quay - 6.6; for (const s of [-1, 1]) { k.g.box(b - w, 7, 2 * b, STONE, X + (s * (b + w)) / 2, y, Z); k.g.box(2 * w, 7, b - w, STONE, X, y, Z + (s * (b + w)) / 2); } }
/** The shaft from the bed of the basin to the floor of the house, where the stair begins (bellhouse.ts). */
export function hollow(k: Kit) {
  const g = k.g, { x: X, z: Z } = BELL, S = SIX, top = S.quay + 0.4, w = S.well, foot = S.bed - 0.6;
  /* courses as high as a man, dark and green as far as the water ever stood. One reads by them how far it still is, and over the floor by the beams */ for (let i = 0; i < 4; i++) { g.push(X, 0, Z, (i * Math.PI) / 2); for (let j = 0, y = foot; y < top - 0.01; j++) { const y1 = Math.min(top, y + 1.62), wet = y < S.water + 2.4, c = wet ? WET[(j + i) % 2] : WALL[(j * 3 + i) % 4], u = 0.72 + 0.28 * Math.min(1, Math.max(0, (y - S.water) / 22)); g.quad([-w, y, -w], [w, y, -w], [w, y1, -w], [-w, y1, -w], c, undefined, [u, u, u, u]); if (j) g.box(2 * w, 0.07, 0.05, wet ? 0x626a5e : 0x9a9585, 0, y - 0.035, -w + 0.025); y = y1; } g.pop(); }
  /* the arch by which the river comes in: light lies in it, and bars stand before it */ { const x = X + w - 0.03, y1 = S.water + 1.15; g.quad([x, foot, Z - 1.6], [x, foot, Z + 1.6], [x, S.water + 0.5, Z + 1.6], [x, S.water + 0.5, Z - 1.6], 0x9cc3c4); g.quad([x, S.water + 0.5, Z - 1.6], [x, S.water + 0.5, Z + 1.6], [x, y1, Z + 1.6], [x, y1, Z - 1.6], 0xc4d3c4); for (let i = -2; i < 3; i++) g.box(0.07, y1 - foot, 0.07, DARK, x - 0.04, foot, Z + i * 0.55); g.box(0.16, 0.24, 3.8, STONE, X + w - 0.05, y1 - 0.03, Z); }
}
/** What stands between the bell and the stair: the rails on that side, and the legs that carry the bell. Counted from the middle of the tower and from the landing, y up. */
export function inside(k: Kit) {
  const g = k.g, S = SIX, m = S.way, c = 0.85, run = 2 * (m - c), y3 = S.flight.rise * S.flight.steps, at = m - S.half, turn = [[1, -1], [-1, -1], [-1, 1], [1, 1]]; for (let i = 0; i < 3; i++) { const [ax, az] = turn[i], [bx, bz] = turn[i + 1], ux = Math.sign(bx - ax), uz = Math.sign(bz - az), p = (t: number, y: number): [number, number, number] => [ux ? ax * m + ux * (c + run * t) : ax * at, i * y3 + y3 * t + y, uz ? az * m + uz * (c + run * t) : az * at]; g.beam(p(0, -0.1), p(1, -0.1), 0.1, OILED, 0.3); g.beam(p(0, 1.05), p(1, 1.05), i === 1 ? 0.05 : 0.08, i === 1 ? 0xb39a6c : OILED); for (const t of [0.02, 0.35, 0.67, 0.98]) g.beam(p(t, 0), p(t, 1.05), 0.07, OILED); }
  for (const s of [-1, 1]) for (const e of [-1, 1]) g.beam([e * 2.8, 0, s * (S.bell.r + 0.45)], [0, S.bell.pin - S.landing - 0.2, s * (S.bell.r + 0.4)], 0.42, DARK);
}
