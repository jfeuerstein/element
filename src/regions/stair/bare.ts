import type { Place } from '../../world/contract';
import { TOWNS } from './ground';

/** The city as grey boxes, so that one can walk through it before it is built: both quays of each basin, the wall below it, the flights of the Long Stair, water at Standing. It goes, piece by piece, when `places/` brings the real ones. */
const QUAY = 1.8, THICK = 8, WIDE = 3.2, GREY = 0x9b9a94, DARK = 0x85847e, PALE = 0xb6b4ac;
type Town = { n: number; x: number; z: number; ry: number; L: number; W: number; left: number; right: number; level: number; under: number };
/** Out of the ground's own table. The level of the Twelfth is what the paper says: there is only a meadow, but its quays have that height. */
export const BASINS: Town[] = TOWNS.map((s, i) => { const [, x, z, ry, L, W, left, right, bed, under] = s as Extract<(typeof TOWNS)[number], ['terrace', ...unknown[]]>; return { n: i + 1, x, z, ry, L, W, left, right, level: i === 11 ? 176 : Math.round(bed + 4.7), under }; });
/** From a basin's own frame (x to the right as one looks up the river, z down it) into the world, and back. */
export const out = (b: Town, x: number, z: number): [number, number] => { const c = Math.cos(b.ry), s = Math.sin(b.ry); return [b.x + x * c + z * s, b.z - x * s + z * c]; };
const into = (b: Town, X: number, Z: number): [number, number] => { const c = Math.cos(b.ry), s = Math.sin(b.ry), x = X - b.x, z = Z - b.z; return [x * c - z * s, x * s + z * c]; };
/** The flight at the lower wall of a basin, in the frame of the basin below: straight up from the street on its left quay until it meets the wall. Along that one goes over to the next quay. The same rule as in Breadwater (`places/`). */
export const flight = (b: Town) => { const low = BASINS[b.n - 2], x = -low.W - 2.2, at = (z: number) => into(b, ...out(low, x, z))[1], p = at(0), z = (b.L + THICK - 0.6 - p) / (at(1) - p), y1 = b.level + QUAY, y0 = low.level + QUAY; return { low, x, y0, y1, z, foot: z + (y1 - y0) / 0.6 }; };
/** What `fourth.ts` brings already: both banks of these basins, and the lower walls of the last two of them. */
const REAL = [3, 4, 5], WALLS = [4, 5];
/** The way on foot from the last bend of the road over the wall of the First and up the Long Stair to the path that leaves the Twelfth, as points; `tools/world/walk.mjs` walks it. */
export const route = (): [number, number][] => { const a = BASINS[0], end = BASINS[11], b4 = BASINS[3]; return [out(a, -92, a.L + 5), out(a, -a.W - 2.2, a.L + 4), ...BASINS.slice(1).flatMap(b => { if (b.n === 4) return ([[-71.6, 82], [-71.6, 66], [-112, 64], [-112.6, -44], [-111.7, -47], [-111.7, -61.5], [-111.7, -64], [-76, -64], [-72.4, -72]] as const).map(([x, z]) => out(b4, x, z)); if (b.n === 5) return []; const f = flight(b), z = b.L + THICK / 2; return [out(f.low, f.x, f.foot + 1), out(f.low, f.x, f.z - 2), out(b, -b.W - 2.2, z), out(b, -b.W - 2.2, b.L - 4)]; }), out(end, -end.W - 10, 0), [751, -2440]]; };

export const bare: Place = {
  id: 'bare', at: [690, -1920], r: 640, near: 900,
  *build(kit) {
    for (const b of BASINS) {
      const k = kit('basin' + b.n), { L, W, left, right } = b, q = b.level + QUAY, foot = b.under - 2, low = BASINS[b.n - 2], half = Math.max(W + 14, low ? low.W + 14 : 0); k.at(b.x, b.z, b.ry, 0); const o = { surf: 'stone' as const };
      if (!REAL.includes(b.n)) { k.solid(left, q - foot, 2 * L + 1 + THICK, GREY, -W - left / 2, foot, (THICK - 1) / 2, o); k.solid(right, q - foot, 2 * L + 1 + THICK, GREY, W + right / 2, foot, (THICK - 1) / 2, o); } if (WALLS.includes(b.n)) { yield; continue; }
      const deep = (low?.under ?? b.under) - 2; k.solid(2 * half, q - deep, THICK, DARK, 0, deep, L + THICK / 2, o); k.g.box(2 * half, 0.5, 0.5, PALE, 0, q, L + 0.4);
      if (low) { const f = flight(b); k.at(low.x, low.z, low.ry, 0); k.ramp(WIDE, f.x, f.foot, f.y0, f.z, f.y1, PALE); } yield;
    }
  },
  *live(here) { for (const b of BASINS) { if (b.n < 12 && !REAL.includes(b.n)) { here.level('stair.b' + b.n, b.level); here.pool({ of: 'stair.b' + b.n, x: b.x, z: b.z, ry: b.ry, hw: b.W, hd: b.L + 1 }); } yield; } },
};
