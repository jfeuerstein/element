import { clamp, lerp, noise2, smooth } from '../../core/math';
/** What lies where. North is -z. The shore one starts from is south, the one with the lamp north; between them First Reach, east of it a round of the Board. All thicknesses in centimetres; 0 is open water, SHORE is land. */
export const SHORE = 400, LAMP = { x: 7, z: -112 }, START = { x: 0, z: 108 }, BOARD = { x: 165, z: -6, r: 100 };
/** White ice frozen into the black: x, z, how far it reaches. */
export type Pan = [number, number, number];
export const PADS: Pan[] = [[-26, 34, 6.5], [6, 28, 7], [33, 24, 6], [-40, -18, 7], [-6, -22, 7.5], [27, -16, 6.5], [-24, -42, 7], [12, -47, 8], [44, -44, 6.5], [-46, -62, 6], [-9, -66, 6.5], [30, -67, 6]];
/** Black spots that hold nobody who stands: three centimetres. */
export const TRAPS: Pan[] = [[-9, 27, 4.5], [20, 31, 4], [-22, -28, 4.5], [10, -31, 5], [-8, -53, 5], [30, -32, 5], [-34, -52, 4.5]];
export const PANS: Pan[] = [[BOARD.x + 4, BOARD.z + 3, 10], ...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * 6.2832 + 0.5; return [BOARD.x + Math.sin(a) * [41, 38, 43, 40, 42][i], BOARD.z + Math.cos(a) * [41, 38, 43, 40, 42][i], [8.5, 9.5, 8, 9, 8.5][i]] as Pan; }), ...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.2832 + 0.12 + [0, 0.06, -0.05, 0.04, -0.06, 0.05, 0, -0.05, 0.03][i], r = [77, 74, 79, 76, 78, 75, 79, 76, 78][i]; return [BOARD.x + Math.sin(a) * r, BOARD.z + Math.cos(a) * r, [8, 9, 7.5, 8.5, 8, 9, 7.5, 8, 8.5][i]] as Pan; })];
const edge = (x: number, z: number, s = 1) => noise2(x * 0.19 * s, z * 0.19 * s) * 0.8 + noise2(x * 0.55 * s + 7, z * 0.55 * s) * 0.35, in01 = (d: number, w: number) => smooth(-w, w, d);
/** How far inside a pan, in metres; its rim is not round. */
export const within = (p: Pan, x: number, z: number) => { const d = Math.hypot(x - p[0], z - p[1]); return d > p[2] + 4 ? p[2] - d : p[2] - d + edge(x + p[0], z, 1) * 1.1; };
const far = (L: Pan[], x: number, z: number) => { let m = -1e9; for (const p of L) m = Math.max(m, within(p, x, z)); return m; };
/** Out over the sea there is no ice at all: how far inside its rim, in metres. */
export const reach = (x: number, z: number) => Math.max(Math.min(61 - Math.abs(x), 140 - Math.abs(z)), BOARD.r + 15 - Math.hypot(x - BOARD.x, z - BOARD.z)) + edge(x, z, 0.4) * 2.4;
/** How far up the shore, in metres; below 0 it is ice. */
export const land = (x: number, z: number) => { const w = 2.2 * Math.sin(x / 17) + 1.3 * Math.sin(x / 6.1 + 2); return Math.max(z - 100 - w, x > -90 && x < 262 ? -z - 101 - w * 0.8 - smooth(60, 120, x) * 24 : -9); };
/** Ice as it lies before anybody has broken it. */
export function cm(x: number, z: number) {
  if (land(x, z) > 0) return SHORE; const out = reach(x, z); if (out <= 0) return 0; const b = noise2(x * 0.05, z * 0.05), white = 34 + 9 * noise2(x * 0.09, z * 0.09), thin = 4.02 + 0.2 * b; let h = white;
  if (x > -64 && x < 80 && z > -102) { const w = 2.6 * Math.sin(x / 12) + 1.7 * Math.sin(x / 4.7 + 1);
    const A = Math.min(z - (61 + w), 79 + w * 0.6 - z), B = Math.min(z - (13 + w), 46 + w * 0.7 - z), C = Math.min(z + 79 + w * 0.8, -3 + w - z); h = lerp(h, 6.9 + 0.7 * b, in01(A, 0.8)); const k = Math.max(B, C); if (k > -1) { const t = clamp(far(TRAPS, x, z) + 1), m = lerp(thin, 3, t); h = lerp(h, lerp(m, white, in01(far(PADS, x, z), 0.6)), in01(k, 0.8)); } if (x > 62) h = lerp(h, white, smooth(70, 76, x)); } // here the black runs on into the Board: along the edge there is no white way past it
  const d = BOARD.r - Math.hypot(x - BOARD.x, z - BOARD.z) + edge(x, z, 0.5) * 1.6; if (d > -1 && x > 58) h = lerp(h, lerp(thin, white, in01(far(PANS, x, z), 0.6)), in01(d, 0.8)); return h;
}
/** The wind sweeps black ice clean and leaves what it took in front of it: eleven metres of deep snow before the first black, 0 to 1. Nobody comes out of it fast, so everybody meets the ice at the same pace. */
export function drift(x: number, z: number) { if (x < -64 || x > 68 || z < 40 || z > 66) return 0; const e = 45.0 + 0.7 * (2.6 * Math.sin(x / 12) + 1.7 * Math.sin(x / 4.7 + 1)); return Math.min(smooth(0, 1.4, z - e), smooth(0, 3, e + 12 - z)) * (1 - smooth(58, 66, x)); }
/** The ground: ice lies at 0, the shores rise out of it, under the water it is far down. */
export function rise(x: number, z: number) { const u = land(x, z); if (u <= 0) return 0; const n = noise2(x * 0.03, z * 0.03) * 0.5 + noise2(x * 0.11, z * 0.11) * 0.16; return smooth(0, 3, u) * 0.35 + smooth(2, 26, u) * (1.7 + n * 1.8) + smooth(18, 110, u) * (7 + 9 * noise2(x * 0.013, z * 0.02 + 4)); }
export const BED = -7, SEA = -0.12;
/** Where the mate goes, and how: creeping over black, walking over white. */
export const WAY: [number, number][] = [[4, 84], [1, 72], [0, 60], [4, 48], [6, 28], [2, 12], [-3, -6], [-6, -22], [0, -36], [11, -46], [16, -58], [18, -72], [12, -88], [9, -103], [9.4, -110]];
