import { clamp, fbm } from '../core/math';
import type { Raw } from './delta';
import { OWN } from './tiles';

/** One tile as the map shows it: drawn in ink, and coloured. `OWN` x `OWN` points, RGBA. Made where the ground is made, for the page that opens the atlas has other things to do. */
export interface Sketch { sheet: string; i: number; j: number; ink: Uint8ClampedArray<ArrayBuffer>; col: Uint8ClampedArray<ArrayBuffer> }
/** The hand is that of the delta's own sheet (ui/map.ts): the same lines at the same heights, the same colours. */
export function sketch(r: Raw, sheet: string, i: number, j: number): Sketch {
  const n = r.ni, H = r.h, W = r.fresh, S = 2, ink = new Uint8ClampedArray(OWN * OWN * 4), col = new Uint8ClampedArray(OWN * OWN * 4), wash = (k: number) => W[k] > H[k];
  for (let v = 0, o = 0; v < OWN; v++) for (let u = 0; u < OWN; u++, o += 4) {
    const k = (v + 1) * n + u + 1, h = H[k], wet = wash(k), x = (r.i0 + u + 1) * S, z = (r.j0 + v + 1) * S, gx = H[k + 1] - H[k - 1], gz = H[k + n] - H[k - n], sl = Math.hypot(gx, gz) / (2 * S), g = fbm(x / 60, z / 60, 3) * 0.5, L = clamp(0.62 + (gx * 0.55 + gz * 0.75) * -0.25, 0.28, 1.05), step = h > 60 ? 14 : 7; let line = false; if (!wet) { const c = Math.floor(h / step); line = c !== Math.floor(H[k + 1] / step) || c !== Math.floor(H[k + n] / step); }
    const shore = (H[k + 1] > 0.1) !== (h > 0.1) || (H[k + n] > 0.1) !== (h > 0.1) || wash(k + 1) !== wet || wash(k + n) !== wet, pa = 1 - g * 0.05, q = clamp((shore ? 0.42 : line ? 0.77 : 0.95) - (sl > 0.75 && (u + v) % 5 < 2 ? 0.12 : 0)); ink[o] = (232 * q + 6) * pa; ink[o + 1] = (220 * q + 6) * pa; ink[o + 2] = (193 * q + 10) * pa; ink[o + 3] = 255;
    let c: number[]; if (h < 0.1 || wet) { const d = clamp((wet ? 2 : -h) / 4); c = [126 - d * 48, 178 - d * 44, 184 - d * 24]; if (!wet && h > -1.05) c = [206, 194, 154]; } else if (r.sand[k] > 0.5) c = [226, 206, 156]; else if (sl > 0.62) c = [176, 156, 138]; else if (h > 110) c = [190, 186, 160]; else if (r.field[k] > 0.4) c = [188, 196, 108]; else if (r.wood[k] > 0.45) c = [112, 152, 96]; else c = [156, 184, 112];
    const m = (shore ? 0.6 : line ? 0.88 : 1) * (h < 0.1 || wet ? 1 : 0.62 + L * 0.42) * (0.97 + g * 0.08); col[o] = c[0] * m; col[o + 1] = c[1] * m; col[o + 2] = c[2] * m; col[o + 3] = 255;
  }
  return { sheet, i, j, ink, col };
}
