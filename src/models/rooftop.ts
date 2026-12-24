import { clamp, lerp } from '../core/math';
/** How high the tiles lie over the eaves at a place on a roof, from the same curves `Geo.roof` and `Geo.gable` draw. What is walked on is what is seen. */
export type Over = (x: number, z: number) => number;
const TILE = 0.08; // the round tiles stand this far above their bed
export const hipOver = (w: number, d: number, h: number, ridge = 0.5, lift = 0.35): Over => { const a = w / 2, b = d / 2, R = (w * ridge) / 2; return (x, z) => { x = Math.abs(x); z = Math.abs(z); const p = (a - x) / Math.max(a - R, 0.01), q = 1 - z / b, t = clamp(Math.min(p, q)), k = 1 - t, u = q < p ? x / Math.max(lerp(a, R, t), 0.01) : z / Math.max(b * k, 0.01); return h * (t * t * 0.45 + t * 0.55) + lift * k * k * Math.min(1, u) ** 3 + TILE; }; };
export const gableOver = (d: number, h: number, over = 0.7): Over => { const b = d / 2 + over; return (_, z) => { const t = clamp(1 - Math.abs(z) / b); return h * (t * t * 0.3 + t * 0.7) + 0.16 * (1 - t) ** 2 + TILE; }; };
