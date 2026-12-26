import { noise2 } from '../core/math';
import type { GroundData, Solid } from './contract';
import { HALF } from './layout';
import { packing } from './solids';
import { spot, type Grow, type Known } from './tile';
import { TILE } from './tiles';
import { STAIR } from './wilds';

/** A made-up sheet north of the delta, for tests only (`stream.ts`: the flag). Its river goes where docs/world/stair-country.md puts it, and it grows what grows there. Nothing of it stays in the game. */
const GROUND: GroundData = { seed: 11, base: 'hills', wild: { ...STAIR, top: 310, rows: [{ kind: 'poplar', every: 8, off: 6.4, size: 0.95, sides: 2, gap: 0 }] }, sites: [], lakes: [], stamps: [],
  rivers: [{ id: 'long', depth: 1.4, bank: 30, pts: [[92, -640, 57.66, 6.6], [97, -670, 57.9, 7.5], [100, -770, 59, 9], [120, -900, 61, 8], [240, -1050, 66, 8], [350, -1200, 71, 10], [424, -1360, 74, 16], [500, -1500, 84, 12], [560, -1700, 100, 9], [540, -1930, 118, 9]] }],
  roads: [{ id: 'north', w: 2.6, grade: 7, pts: [[52, -640, 63], [62, -700, 66], [68, -800, 68], [110, -960, 71], [180, -1090, 76], [225, -1200, 80], [226, -1330, 83], [250, -1450, 89], [320, -1600, 100], [392, -1700, 109], [410, -1800, 118], [400, -1930, 127]] }] };
/** Even dice for a square of ground: the same whichever tile asks. */
const dice = (x: number, z: number, n: number) => { let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(n + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** For the crossing test: trunks and boulders as solids, about 3,000 a tile, so that there is something to run into. Boulders have sloping sides, some trunks are walls and ramps, so every kind of solid crosses. */
export const TRIAL: Grow = function* (r, a, b) {
  const Q = 10, W = TILE / Q, X0 = a * TILE - HALF, Z0 = b * TILE - HALF, L: Solid[] = [], at = spot(r); for (let v = 0; v < W; v++) { for (let u = 0; u < W; u++) {
    const cx = Math.round(X0 / Q) + u, cz = Math.round(Z0 / Q) + v, x = X0 + (u + 0.15 + dice(cx, cz, 0) * 0.7) * Q, z = Z0 + (v + 0.15 + dice(cx, cz, 1) * 0.7) * Q, y = at(r.h, x, z), n = dice(cx, cz, 2); if (y < 0.9 || at(r.path, x, z) > 0.02 || at(r.fresh, x, z) > -50 || n > 0.45 + at(r.wood, x, z) * 0.4 + noise2(x * 0.03, z * 0.03) * 0.1) continue; const s = 0.75 + dice(cx, cz, 3) * 0.7, g = dice(cx, cz, 4) * 6.283, c = Math.cos(g), d = Math.sin(g);
    if (n > 0.12) L.push({ x, z, y0: y - 1, y1: y + 5 * s, hw: 0.28 * s, hd: 0.28 * s, s: 0, c: 1, r: 0.28 * s, tag: 'tree' }); else if (n > 0.02) { const cut: number[] = []; for (const [p, q, w] of [[0.12, 0.985, 0.12], [1, 0.2, 0], [-1, 0.2, 0], [0, 0.2, 1], [0, 0.2, -1]]) { const l = Math.hypot(p, q, w), A = (p * c + w * d) / l, B = q / l, C = (-p * d + w * c) / l; cut.push(A, B, C, A * x + B * y + C * z + 0.72 * s); } L.push({ x, z, y0: y - 1, y1: y + 0.8 * s, hw: s, hd: s, s: d, c, tag: 'rock', climb: true, surf: 'stone', cut: Float64Array.from(cut), heads: 1 }); }
    else L.push({ x, z, y0: y - 1, y1: y + 1.6, hw: 1.4, hd: 2.2, s: d, c, climb: true, surf: 'stone', ...(n > 0.01 ? { ramp: 0 + y } : {}) });
  } if (v % 4 === 3) yield; } return { plants: {}, starts: {}, solids: yield* packing(L) };
};
export const MADE: Record<string, Known> = { '6,4': { ground: GROUND } };
/** The same land on all eight sides, without river and road, to try the other seams and the corners. */
export const ROUND: Record<string, Known> = Object.fromEntries([5, 6, 7].flatMap(a => [4, 5, 6].filter(b => a !== 6 || b !== 5).map(b => [`${a},${b}`, { ground: a === 6 && b === 4 ? GROUND : { ...GROUND, seed: 11 + a * 3 + b, rivers: [], roads: [] } }])));
