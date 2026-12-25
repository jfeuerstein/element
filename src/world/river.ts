import { clamp, lerp, segDist, smooth } from '../core/math';
import { HALF } from './layout';
import { CELL, N, type Terrain } from './terrain';

/** The Long Argument: the river falls from the plateau into the bowl under it (src/render/falls.ts). `x, z` is the middle of its rock, `y` the level of the pool, `lip` that of the river where it goes over. The pool: x, z, half width, half depth. */
export const FALL = { x: 72, z: -500, y: 32.5, lip: 56.95, pool: [70.5, -479.5, 13, 14.5] };
/** Stones that stand in the river below the pool: x, z, radius. The water parts at them (water.ts), the rock is set down in falls.ts. */
export const RIVER_STONES = [[64.4, -461.2, 1.15], [75.6, -457.6, 0.8], [71.2, -449.4, 0.7], [82.6, -443.2, 1.05], [78.4, -431.5, 0.75], [88.2, -425.5, 0.9]];
/** The line the upper river runs on in three pieces, each point x, z, level, half width: over the plateau to the lip, the pool and what runs out of it, and the old bed from there to the sea. */
export interface Course { head: number[][]; run: number[][]; rest: number[][] }

/**
 * Cuts the bed of the upper river where the first pass left none. That pass raises the banks of every short piece of the river up to its level, and so fills the bed its neighbours have cut: on the plateau the water lay a metre under the grass, and under the fall it ended on dry sand.
 * Only the bed changes (and on the plateau what stood in it); what grows is dealt out on the land as it was (`plain`), so no tree elsewhere moves.
 */
export function cutRiver(t: Terrain): Course {
  const old = t.rivers.find(r => r.id === 'upper')!.pts as number[][], P = FALL.pool; for (const k of ['riverLevel', 'wood', 'field', 'sand'] as const) t.plain[k] = t[k].slice(); // `plain` is made of this very terrain and shares all it has no copy of: whatever is written to below it needs for itself, or the dice fall differently and every tree on the map moves
 
  const each = (x0: number, x1: number, z0: number, z1: number, f: (x: number, z: number, k: number) => void) => { const c = (v: number) => clamp(Math.round((v + HALF) / CELL), 0, N - 1), w = t.want, i0 = c(x0), i1 = c(x1); for (let j = c(z0); j <= c(z1); j++) for (let i = w ? Math.max(i0, w.from[j]) : i0, e = w ? Math.min(i1, w.to[j]) : i1; i <= e; i++) if (!w || w.need[j * N + i]) f(-HALF + i * CELL, -HALF + j * CELL, j * N + i); };
  each(-20, 60, 20, 60, (_x, z, k) => { if (t.riverLevel[k] > -50) t.riverLevel[k] = Math.min(t.riverLevel[k], lerp(0.6, -1.5, smooth(20, 50, z))); });
  // the head: down to the lip, never uphill, a hand under the grass
  const head = old.filter(p => p[1] < -520).map(p => [p[0], p[1], p[2], 6.4]); head.push([88.6, -518, 0, 6.5], [84.4, -513.2, 0, 6.6], [79.8, -509.6, 0, 6.9], [76.2, -506.6, 0, 7.4], [74, -503.2, 0, 8]);
  let low = 1e9; for (const p of head) { let g = 1e9; if (p[1] < -513) for (let a = -5; a <= 5; a += 2.5) for (let b = -5; b <= 5; b += 2.5) g = Math.min(g, t.asks(p[0] + a, p[1] + b)); low = Math.min(low, Math.max(FALL.lip, g - 0.42)); p[2] = low; }
  // and what runs out of the pool, into the old bed
  const join = old.findIndex(p => p[1] > -424.5), run = [[P[0], P[1] - P[3], FALL.y, P[2]], [P[0], P[1] - 5, FALL.y, P[2]], [P[0], P[1] + 6, FALL.y, 11.5], [70, -466, FALL.y, 8.4], ...old.slice(0, join + 1).filter(p => p[1] > -463).map(p => [p[0], p[1], lerp(FALL.y, old[join][2], smooth(-463, -424, p[1])), lerp(7.6, old[join][3], smooth(-450, -424, p[1]))])], rest = old.slice(join).map(p => [p[0], p[1], lerp(p[2], -1.5, smooth(20, 50, p[1])), p[3]]); // at its mouth it goes under the tide, whatever the tide is, and has no end one could see
  each(-20, 130, -HALF, 14, (_x, _z, k) => { t.riverLevel[k] = -99; });
  const dig = (L: number[][], depth: number, bank: number, z1: number) => each(-20, 125, L[0][1] - 20, Math.min(z1, L[L.length - 1][1] + 14), (x, z, k) => {
    let best = 1e9, lv = 0, w = 0; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], [d, u] = segDist(x, z, a[0], a[1], b[0], b[1]); if (d < best) { best = d; lv = lerp(a[2], b[2], u); w = lerp(a[3], b[3], u); } }
    if (best < w) t.h[k] = Math.min(t.h[k], lv - depth * (1 - (best / w) ** 2.6)); else if (best < w + 12) t.h[k] = Math.min(t.h[k], lv + (best - w) * bank + Math.max(0, best - w - 2.2) * bank * 1.6); else return;
    if (best < w + 3) { t.riverLevel[k] = Math.max(t.riverLevel[k], lv); t.sand[k] = Math.max(t.sand[k], 1 - smooth(w - 1, w + 2.4, best)); t.wood[k] = t.field[k] = 0; } });
  dig(head, 0.85, 0.34, -513);
  dig(run.slice(3), 0.95, 0.24, -418);
  // farther down it had a hand of water at the most, and long stretches of none: knee deep and deeper, so whoever walked through it still does
  dig(rest.filter(p => p[1] < -80).map(p => [p[0], p[1], p[2], p[3] - 0.6]), 0.9, 0.5, -90); dig(rest.filter(p => p[1] > -100 && p[1] < 26).map(p => [p[0], p[1], p[2], p[3] - 0.6]), 0.6, 0.5, 26);
  // under the lip the ground carries the bed, so the river is as shallow there as anywhere and one can stand in it; the rock stands out in front of it
  each(56, 90, -514, -503, (x, z, k) => { const b = FALL.lip - 0.75; if (x > 62.5 && x < 82.5) t.h[k] = Math.max(b, Math.min(t.h[k], b)); if (x > 61 && x < 84) t.riverLevel[k] = FALL.lip; });
  // the pool: deepest under the fall
  each(P[0] - P[2] - 14, P[0] + P[2] + 14, P[1] - P[3] - 7, P[1] + P[3] + 6, (x, z, k) => { const a = (x - P[0]) / P[2], b = (z - P[1]) / P[3], e = Math.hypot(a, b), out = (e - 1) * (e > 0.01 ? Math.hypot(a * P[2], b * P[3]) / e : 0), up = b > 0.55 ? 0.24 : 0.62;
    if (e < 1) t.h[k] = Math.min(t.h[k], FALL.y - (b < 0.2 ? 2.4 : lerp(2.4, 0.95, smooth(0.2, 1, b))) * (1 - e ** 3)); else if (out < 14) t.h[k] = Math.min(t.h[k], FALL.y + out * up + Math.max(0, out - 2.5) * up * 1.4); else return;
    if (out < 2.5) { t.riverLevel[k] = Math.max(t.riverLevel[k], FALL.y); t.sand[k] = Math.max(t.sand[k], 1 - smooth(-0.5, 2.4, out)); t.wood[k] = 0; } });
  return { head, run, rest };
}
/** Where nothing grows any more since the bed was cut and the rock of the fall set in. */
export const drowned = (t: Terrain, x: number, z: number) => (x > -20 && x < 130 && z < 60 && t.fresh(x, z) > t.height(x, z) - 0.15) || (Math.abs(x - FALL.x) < 19 - Math.max(0, z + 494) * 0.7 && z > -514.5 && z < -482);
