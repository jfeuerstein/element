import { noise2 } from '../../core/math';
import type { Solid } from '../../world/contract';
import { packing } from '../../world/solids';
import { type Grow, spot } from '../../world/tile';
import { edgeOf, TILE } from '../../world/tiles';

const dice = (x: number, z: number, n: number) => { let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(n + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
/** Trunks as solids and nothing to see yet (plants of tiles are drawn from package 8 on): enough to know that they come and go. None in the river, on a road, or near the houses. */
export const grow: Grow = function* (r, a, b) {
  const Q = 16, W = TILE / Q, L: Solid[] = [], X0 = edgeOf(a), Z0 = edgeOf(b), at = spot(r);
  for (let v = 0; v < W; v++) { for (let u = 0; u < W; u++) { const n = Math.round(X0 / Q) + u, m = Math.round(Z0 / Q) + v, x = X0 + (u + 0.2 + dice(n, m, 0) * 0.6) * Q, z = Z0 + (v + 0.2 + dice(n, m, 1) * 0.6) * Q; if (dice(n, m, 2) > 0.3 + noise2(x * 0.02, z * 0.02) * 0.2 || at(r.path, x, z) > 0.02 || at(r.fresh, x, z) > -50 || Math.hypot(x - 16, z + 884) < 52) continue; const y = at(r.h, x, z); L.push({ x, z, y0: y - 1, y1: y + 5, hw: 0.3, hd: 0.3, s: 0, c: 1, r: 0.3, tag: 'tree' }); } if (v % 4 === 3) yield; }
  return { plants: {}, starts: {}, solids: yield* packing(L) };
};
