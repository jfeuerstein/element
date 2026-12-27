// Which way the wood runs. A board, a post, a beam knows it by its own length, so it is written down where the board is made: a number for every corner, 0 for what is no wood. Out of it the shader (`WOOD` in render/ink.ts) draws fibres and knots along each board, whatever way the house stands.
import * as THREE from 'three';
type V3 = readonly [number, number, number];
/** One number for each corner; grows as it is written to, as the lists in geo.ts do. */
export class Marks { a = new Uint32Array(48); length = 0;
  private room(n: number) { if (this.length + n > this.a.length) { const b = new Uint32Array(Math.max(this.a.length * 2, this.length + n)); b.set(this.a.subarray(0, this.length)); this.a = b; } }
  push(v: number) { this.room(1); this.a[this.length++] = v; } three(v: number, w = v, u = v) { this.room(3); const a = this.a, i = this.length; a[i] = v; a[i + 1] = w; a[i + 2] = u; this.length = i + 3; }
}
const had = new Map<number, boolean>(), C = new THREE.Color(), HSV = (r: number, g: number, b: number) => { const v = Math.max(r, g, b), d = v - Math.min(r, g, b); return [d ? (v === r ? (((g - b) / d + 6) % 6) * 60 : v === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60) : 0, v ? d / v : 0, v]; };
/** Brown is wood: everything the palettes call timber lies here, fired clay is redder, plaster and stone are greyer. */
const brown = (r: number, g: number, b: number) => { const [h, s, v] = HSV(r, g, b); return h > 14 && h < 39 && s > 0.225 && s < 0.72 && v > 0.12 && v < 0.8; };
export const isWood = (hex: number) => { let q = had.get(hex); if (q === undefined) had.set(hex, (q = brown((hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255))); return q; };
/** The same for a colour as the light counts it. */ export const isWoodLin = (c: ArrayLike<number>) => { C.setRGB(c[0], c[1], c[2]).convertLinearToSRGB(); return brown(C.r, C.g, C.b); };
/** Direction and board as one number: 1 to 127 for the board, so that no two neighbours are drawn alike, and twice eight bits for the way it lies. */
export function mark(x: number, y: number, z: number, nth: number) { const l = (Math.abs(x) + Math.abs(y) + Math.abs(z)) * (y < 0 ? -1 : 1) || 1; x /= l; z /= l; return ((1 + (nth * 47) % 127) << 16) | (Math.round((x + z + 1) * 127) << 8) | Math.round((x - z + 1) * 127); }
/** A round tile on a roof, for the shader (`TILES` in render/ink.ts), which draws where each lies over the next, from near and from far alike: in place of a board it says how many tiles up the slope this corner is (to 22), and in which row (0 to 31). */
export const TILED = 129, tileAt = (up: number, row: number) => (TILED << 16) | ((row & 31) << 11) | (8 + Math.round(Math.min(22, Math.max(0, up)) * 90));
/** The boards of a part from Blender: which one each corner belongs to (-1: to none), and which way each lies. A board is a piece of its own that is at least half as long again as it is wide. */
export interface Boards { of: Int16Array; ax: Float32Array }
export function boardsOf(p: Float32Array, i: ArrayLike<number>): Boards {
  const n = p.length / 3, up = new Int32Array(n), top = (a: number) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }, at = new Map<string, number>(); for (let k = 0; k < n; k++) { const id = `${Math.round(p[k * 3] * 2e3)},${Math.round(p[k * 3 + 1] * 2e3)},${Math.round(p[k * 3 + 2] * 2e3)}`, q = at.get(id); up[k] = q ?? k; if (q === undefined) at.set(id, k); }
  for (let k = 0; k < i.length; k += 3) { const a = top(i[k]); up[top(i[k + 1])] = a; up[top(i[k + 2])] = a; }
  const own = new Map<number, number[]>(); for (let k = 0; k < n; k++) { const t = top(k); (own.get(t) ?? own.set(t, []).get(t)!).push(k); } const of = new Int16Array(n).fill(-1), ax: number[] = [];
  for (const L of own.values()) { if (L.length < 6) continue; const m: [number, number, number] = [0, 0, 0]; for (const k of L) for (let c = 0; c < 3; c++) m[c] += p[k * 3 + c] / L.length; const S = [0, 0, 0, 0, 0, 0]; for (const k of L) { const x = p[k * 3] - m[0], y = p[k * 3 + 1] - m[1], z = p[k * 3 + 2] - m[2]; S[0] += x * x; S[1] += x * y; S[2] += x * z; S[3] += y * y; S[4] += y * z; S[5] += z * z; }
    let v: V3 = [1, 0.71, 0.53]; for (let r = 0; r < 24; r++) { const q: V3 = [S[0] * v[0] + S[1] * v[1] + S[2] * v[2], S[1] * v[0] + S[3] * v[1] + S[4] * v[2], S[2] * v[0] + S[4] * v[1] + S[5] * v[2]], l = Math.hypot(...q) || 1; v = [q[0] / l, q[1] / l, q[2] / l]; }
    let lo = 1e9, hi = -1e9, wide = 0; for (const k of L) { const x = p[k * 3] - m[0], y = p[k * 3 + 1] - m[1], z = p[k * 3 + 2] - m[2], d = x * v[0] + y * v[1] + z * v[2]; lo = Math.min(lo, d); hi = Math.max(hi, d); wide = Math.max(wide, Math.hypot(x - v[0] * d, y - v[1] * d, z - v[2] * d)); }
    if (hi - lo > wide * 3) { const b = ax.length / 3; ax.push(...v); for (const k of L) of[k] = b; } }
  return { of, ax: new Float32Array(ax) };
}
