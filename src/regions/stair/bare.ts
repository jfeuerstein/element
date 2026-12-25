import type { Place } from '../../world/contract';
import { TOWNS } from './ground';

/** The city as grey boxes, so that one can walk through it before it is built: both quays of each basin, the wall below it, the flights of the Long Stair, water at Standing. It goes, piece by piece, when `places/` brings the real ones. */
const QUAY = 1.8, THICK = 8, WIDE = 3.2, GREY = 0x9b9a94, DARK = 0x85847e, PALE = 0xb6b4ac;
type Town = { n: number; x: number; z: number; ry: number; L: number; W: number; left: number; right: number; level: number; under: number };
/** Out of the ground's own table. The level of the Twelfth is what the paper says: there is only a meadow, but its quays have that height. */
export const BASINS: Town[] = TOWNS.map((s, i) => { const [, x, z, ry, L, W, left, right, bed, under] = s as Extract<(typeof TOWNS)[number], ['terrace', ...unknown[]]>; return { n: i + 1, x, z, ry, L, W, left, right, level: i === 11 ? 176 : Math.round(bed + 4.7), under }; });
/** Where the flight at the lower wall of a basin runs: on the left quay, clear of the water on both sides of the wall. */
export const flight = (b: Town) => { const low = BASINS[b.n - 2], x = -(Math.max(b.W, low?.W ?? 0) + 3), y1 = b.level + QUAY, y0 = (low?.level ?? 0) + QUAY, z = b.L + THICK; return { x, y0, y1, z, foot: z + (y1 - y0) / 0.6 }; };
/** From a basin's own frame (x to the right as one looks up the river, z down it) into the world. */
export const out = (b: Town, x: number, z: number): [number, number] => { const c = Math.cos(b.ry), s = Math.sin(b.ry); return [b.x + x * c + z * s, b.z - x * s + z * c]; };

/** The way on foot from the last bend of the road over the wall of the First and up the Long Stair to the path that leaves the Twelfth, as points; `tools/world/walk.mjs` walks it. */
export const route = (): [number, number][] => { const a = BASINS[0], end = BASINS[11]; return [out(a, -92, a.L + 5), out(a, -a.W - 3, a.L + 4), ...BASINS.slice(1).flatMap(b => { const f = flight(b); return [out(b, f.x, f.foot + 1), out(b, f.x, f.z - 1)]; }), out(end, -end.W - 10, 0), [751, -2440]]; };

export const bare: Place = {
  id: 'bare', at: [690, -1920], r: 640, near: 900,
  *build(kit) {
    for (const b of BASINS) {
      const k = kit('basin' + b.n), { L, W, left, right } = b, q = b.level + QUAY, foot = b.under - 2, low = BASINS[b.n - 2], half = Math.max(W + 14, low ? low.W + 14 : 0); k.at(b.x, b.z, b.ry, 0); const o = { surf: 'stone' as const };
      k.solid(left, q - foot, 2 * L + 1 + THICK, GREY, -W - left / 2, foot, (THICK - 1) / 2, o); k.solid(right, q - foot, 2 * L + 1 + THICK, GREY, W + right / 2, foot, (THICK - 1) / 2, o);
      const deep = (low?.under ?? b.under) - 2; k.solid(2 * half, q - deep, THICK, DARK, 0, deep, L + THICK / 2, o); k.g.box(2 * half, 0.5, 0.5, PALE, 0, q, L + 0.4);
      if (low) { const f = flight(b); k.ramp(WIDE, f.x, f.foot, f.y0, f.z, f.y1, PALE); } yield;
    }
  },
  *live(here) { for (const b of BASINS) { if (b.n < 12) { here.level('stair.b' + b.n, b.level); here.pool({ of: 'stair.b' + b.n, x: b.x, z: b.z, ry: b.ry, hw: b.W, hd: b.L + 1 }); } yield; } },
};
