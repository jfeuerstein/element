import { clamp, lerp, noise2, smooth } from '../core/math';

/**
 * Hills with a landmark on them fall in steps: rock breaks out at three or four heights, never all the way round, and the slopes between them stay open to walk up.
 * r0 and r1: where the steps begin and end, step: their height, keep: circles that stay as they were (houses), path: a worn way to the door.
 */
export interface Knoll { x: number; z: number; r0: number; r1: number; step: number; lift: number; /** how gentle a slope still is bare rock: 0 for one in two and a half, 0.3 for nearly all of it */ bare?: number; /** a low shelf of rock round an island: how far out, how high */ shelf?: [number, number]; keep?: number[][]; path?: number[][]; /** bushes put down by hand */ green?: number[][]; /** the steps run all the way round, with no gap in them */ whole?: boolean; /** ground made level under something: x, z, height, how far level, where it ends */ flat?: number[][] }
export const KNOLLS: Knoll[] = [
  { x: -182, z: 262, r0: 10, r1: 46, step: 3.7, lift: 0.8, keep: [[-150, 268, 20], [-166, 296, 16], [-140, 276, 18], [-176, 300, 14], [-173, 290.5, 13], [-156, 286.5, 17], [-148.5, 290.5, 14]] },
  { x: -230, z: 124, r0: 13, r1: 44, step: 3.4, lift: 0.1, flat: [[-230, 124, 10.35, 6.2, 10]] },
  { x: -384, z: -14, r0: 2, r1: 66, step: 4.2, lift: 0.3, keep: [[-351, 56, 34], [-357, 52, 34]] },
  { x: 150, z: 548, r0: 9, r1: 34, step: 3.1, lift: 0.35, bare: 0.2, whole: true, keep: [[143, 541, 11.5]], shelf: [24, 1.35], path: [[150, 552], [151, 560], [147, 566], [145, 572]], green: [[157, 558], [139, 552]] },
  { x: 398, z: 10, r0: 8.4, r1: 19, step: 40, lift: 0, bare: 0.2, shelf: [11.5, 16.75], path: [[402, 10], [408, 10.5], [411, 12]], green: [[391, 4], [404, 3.5], [391.5, 17]] },
];

/** How much of a step there is at a place: it breaks off here and there, each height for itself. */
const gap = (k: Knoll, x: number, z: number, level: number) => { if (k.whole) return 1; const a = Math.atan2(z - k.z, x - k.x); return smooth(-0.36, -0.14, noise2(Math.cos(a) * 1.5 + level * 7.3 + k.x, Math.sin(a) * 1.5 + level * 3.1 + k.z)); };
/** The height of the ground once the steps are cut, from the height it had. */
export function cut(k: Knoll, x: number, z: number, h: number, path: number) {
  const r = Math.hypot(x - k.x, z - k.z); if (r > k.r1) return h;
  if (k.shelf) { const [d, y] = k.shelf, a = Math.atan2(z - k.z, x - k.x), e = d + noise2(Math.cos(a) * 1.7 + 5, Math.sin(a) * 1.7) * 7; h = Math.max(h, lerp(h, y + noise2(x * 0.16, z * 0.16) * 0.7, 1 - smooth(e - 1, e + 1.4, r))); }
  let w = smooth(k.r0, k.r0 + 3, r) * (1 - smooth(k.r1 - 8, k.r1, r)) * (1 - smooth(0.02, 0.4, path));
  for (const [a, b, c] of k.keep ?? []) w *= smooth(c - 6, c, Math.hypot(x - a, z - b));
  if (w <= 0) return h;
  const q = h / k.step + k.lift + noise2(x * 0.035 + 3, z * 0.035) * 0.28, f = Math.floor(q), t = q - f, s = f + smooth(0.72, 0.97, t) + 0.2 * clamp(t / 0.72) - 0.2 * smooth(0.72, 0.97, t);
  return lerp(h, h + (s + 0.2 - q) * k.step, w * gap(k, x, z, f));
}
/** Sand the tides have heaped against the hull of the beached warship: how much higher it lies. Low where the way in is. */
export function drift(x: number, z: number) {
  const c = Math.cos(0.42), s = Math.sin(0.42), dx = x + 440, dz = z - 400, a = dx * c - dz * s, b = dx * s + dz * c, half = 8 - 3.5 * smooth(-26, -36, b) - 3 * smooth(-38, -49, b), d = Math.max(Math.abs(a) - half, b - 42, -49 - b);
  return d > 7 || d < -3.6 ? 0 : 2.1 * smooth(-3.6, -1.4, d) /* none inside her */ * Math.pow(1 - smooth(-1, 7, d), 1.5) * (0.45 + 0.55 * smooth(-0.3, 0.35, noise2(b * 0.085 + (a > 0 ? 9 : 2), 1.7))) * smooth(3, 8, Math.hypot(a + 10.6, b - 22)) * smooth(3, 7, Math.hypot(x + 472, z - 402));
}
