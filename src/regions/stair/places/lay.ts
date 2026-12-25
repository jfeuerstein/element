// How a basin is put together out of the kit: runs of wall, paving, blocks one stands on, stairs, slabs from edge to edge. Everything in the frame of a basin (plan.ts), y in true metres: call `k.at(b.x, b.z, ry, 0)` first.
import { tile } from './tiles';
import type { Kit } from '../../../models/kit';
import type { Col } from '../../../world/physics';
import { GLAZES, LIME } from '../parts';
export const DRY = [0xb9b4a2], /** beside the water: never quite dry */ DAMP = [0x8d8a7b], OLD = [0x97948a], WET = [0x6a6f6c], TINT = [LIME, ...GLAZES.fourth], PI = Math.PI, H = PI / 2;
export type Way = 'n' | 's' | 'e' | 'w';
/** The turn of a part whose face looks that way: s down the river, n up it, e to the right bank, w to the left. */
export const FACE: Record<Way, number> = { s: 0, e: H, n: PI, w: -H };
export const stone = (y: number, water: number) => (y < water - 0.2 ? WET : y < water + 2.2 ? OLD : DRY);
/** A run of lock wall from `a` to `b` along the way it stands (x for a wall that looks up or down the river, z for the others), its face at `at`, from the foot up to the top. */
export function wall(k: Kit, face: Way, at: number, a: number, b: number, foot: number, top: number, water: number, o: { rung?: number[]; ends?: boolean; tall?: boolean } = {}) {
  const L = b - a, n = Math.max(1, Math.round(L / 8)), w = L / n, tall = o.tall ? (top - foot) / 4 : 1, h = 4 * tall, rows = Math.ceil((top - foot) / h - 0.05), ns = face === 'n' || face === 's', back = (face === 's' || face === 'e' ? -1 : 1) * 1.25;
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const q = a + (i + 0.5) * w, y = top - h * (r + 1), rung = o.rung?.some(z => Math.abs(z - q) <= w / 2), name = rung ? 'lockrung' : (i + r) % 3 ? 'lockwallB' : 'lockwall'; tile(k, name, ns ? q : at + back, y, ns ? at + back : q, FACE[face], [w / 8, tall, 1], stone(y + h / 2, water)); }
}
/** Solid ground with an upright side: x0 to x1, z0 to z1, from the foot to the top. */
export const block = (k: Kit, x0: number, x1: number, z0: number, z1: number, foot: number, top: number, o: Partial<Col> = {}) => k.col(x1 - x0, top - foot, z1 - z0, (x0 + x1) / 2, foot, (z0 + z1) / 2, { surf: 'stone', ...o });
/** Paving: whole stones of the kit, stretched a little to fit; what is under it is one slab, so that no joint is a hole. */
/** `kind`: `setts` where people walk every day, `flags` (twice as large) on the terraces of the neighbours. */
export function pave(k: Kit, x0: number, x1: number, z0: number, z1: number, y: number, tint = DRY, kind = 'setts') {
  const nx = Math.max(1, Math.round((x1 - x0) / 4)), nz = Math.max(1, Math.round((z1 - z0) / 4)), w = (x1 - x0) / nx, d = (z1 - z0) / nz; k.g.box(x1 - x0, 0.3, z1 - z0, 0x8f8a7c, (x0 + x1) / 2, y - 0.36, (z0 + z1) / 2);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) tile(k, kind, x0 + (i + 0.5) * w, y, z0 + (j + 0.5) * d, (i * 7 + j * 3) % 2 ? PI : 0, [w / 4, 1, d / 4], tint);
}
/** The edge of a quay over water: rim stones, all along. */
export function rim(k: Kit, face: Way, at: number, a: number, b: number, y: number, skip?: (q: number) => boolean) { const n = Math.max(1, Math.round((b - a) / 4)), w = (b - a) / n, ns = face === 'n' || face === 's'; for (let i = 0; i < n; i++) { const q = a + (i + 0.5) * w; if (!skip?.(q)) tile(k, 'quayrim', ns ? q : at, y, ns ? at : q, FACE[face], [w / 4, 1, 1], DAMP); } }
/** Two lanes of long slabs, worn hollow, with the two grooves that the tow ropes have cut into them. Along x, from a to b, but not where `skip` says. */
export function lanes(k: Kit, a: number, b: number, zs: number[], y: number, skip: (x: number, z: number) => boolean) { const g = k.g, C = [0xc3bca8, 0xcbc5b2, 0xb9b29e]; for (const z of zs) for (let x = a, i = 0; x < b - 0.6; i++) { const L = Math.min(b - x, 1.7 + 0.7 * ((i * 7) % 4) / 3); if (!skip(x + L / 2, z)) { g.box(L - 0.03, 0.05, 1.16, C[(i * 5 + Math.round(z)) % 3 < 0 ? 0 : (i * 5 + Math.round(Math.abs(z))) % 3], x + L / 2, y - 0.03, z); for (const s of [-0.27, 0.24]) g.box(L + 0.01, 0.052, 0.07 + 0.012 * ((i * 5) % 4), [0x79725f, 0x6f695c, 0x837b68][(i * 3) % 3 + (s > 0 ? 0 : i % 2)] ?? 0x79725f, x + L / 2, y - 0.028, z + s + 0.028 * Math.sin(i * 1.9 + z)); } x += L; } }
/** A gutter with stone lids, and every few metres a short one across the street to the water. */
export function drain(k: Kit, x: number, z0: number, z1: number, y: number, to: number, skip: (z: number) => boolean) { const g = k.g; for (let z = z0, i = 0; z < z1 - 0.4; z += 1.5, i++) { const m = z + 0.75; if (skip(m)) continue; g.box(0.4, 0.052, 1.46, [0xa39d8c, 0x9a9484, 0xaaa492][i % 3], x, y - 0.03, m); if (i % 4 === 2) for (const q of [-0.3, 0, 0.3]) g.box(0.24, 0.054, 0.05, 0x4d4a41, x, y - 0.03, m + q); if (i % 11 === 5) g.box(Math.abs(to - x), 0.05, 0.1, 0x6f6a5e, (x + to) / 2, y - 0.035, m); } }
/** A parapet along the edge of a terrace or a wall top. It stops whoever walks, and one can sit on it or vault it. */
export function parapet(k: Kit, face: Way, at: number, a: number, b: number, y: number, gaps: [number, number][] = []) {
  const ns = face === 'n' || face === 's', back = (face === 's' || face === 'e' ? -1 : 1) * 0.3; let from = a; for (const [g0, g1] of [...gaps].sort((p, q) => p[0] - q[0]).concat([[b, b]])) { const L = g0 - from; if (L > 0.6) { const n = Math.max(1, Math.round(L / 4)), w = L / n; for (let i = 0; i < n; i++) { const q = from + (i + 0.5) * w; tile(k, 'parapet', ns ? q : at + back, y, ns ? at + back : q, FACE[face], [w / 4, 1, 1], DRY); } k.col(ns ? L : 0.5, 0.9, ns ? 0.5 : L, ns ? from + L / 2 : at + back, y, ns ? at + back : from + L / 2, { surf: 'stone', climb: false }); } from = Math.max(from, g1); }
}
/** One walks up it: the high end lies where `up` points. x, z is the middle, y the foot. */
export function slope(k: Kit, up: Way, x: number, z: number, y: number, wide: number, run: number, rise: number) { const ry = { n: 0, s: PI, w: H, e: -H }[up]; k.col(wide, 0, run, x, y - 0.4, z, { y1: k.y + y + rise, ramp: y, climb: false, surf: 'stone' }, ry); return ry; }
/** Sixteen steps from terrace to terrace. `foot` is where one sets the first foot, in x or z. */
export function stair(k: Kit, up: Way, x: number, z: number, y: number, tint = DRY) { const s = up === 'n' || up === 'w' ? -1 : 1, ns = up === 'n' || up === 's', cx = ns ? x : x + s * 3.9, cz = ns ? z + s * 3.9 : z, ry = slope(k, up, cx, cz, y, 2.4, 7.8, 5.2); k.part('terrstair', cx, y, cz, ry, 1, tint); }
/** Twelve steps up a lock wall, water running down beside them. */
export function wetstair(k: Kit, up: Way, x: number, z: number, y: number, rise = 4, wide = 2.4, tint = OLD) { const s = up === 'n' || up === 'w' ? -1 : 1, ns = up === 'n' || up === 's', cx = ns ? x : x + s * 3, cz = ns ? z + s * 3 : z, ry = slope(k, up, cx, cz, y, wide, 6, rise); k.part('wetstair', cx, y, cz, ry, [wide / 2.4, rise / 4, 1], tint); }
/** A few plain steps where two floors do not meet. */
export function steps(k: Kit, up: Way, x: number, z: number, y: number, wide: number, rise: number) { const n = Math.max(2, Math.round(rise / 0.3)), run = n * 0.42, s = up === 'n' || up === 'w' ? -1 : 1, ns = up === 'n' || up === 's', cx = ns ? x : x + s * run / 2, cz = ns ? z + s * run / 2 : z, ry = slope(k, up, cx, cz, y, wide, run, rise); k.g.push(cx, y, cz, ry); for (let i = 0; i < n; i++) k.g.box(wide, ((i + 1) * rise) / n, 0.42, i % 2 ? 0xb3ae9d : 0xaaa594, 0, 0, run / 2 - (i + 0.5) * 0.42); k.g.pop(); }
/** Slabs from edge to edge over an alley or a street, with a low rail of rope on posts. */
export function slab(k: Kit, x0: number, x1: number, z0: number, z1: number, y: number, along: 'x' | 'z') {
  const g = k.g, L = along === 'x' ? x1 - x0 : z1 - z0, n = Math.max(2, Math.round(L / 0.8)), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = along === 'x' ? z1 - z0 : x1 - x0; g.push(cx, y, cz, along === 'x' ? H : 0); for (let i = 0; i < n; i++) g.box(w, 0.2, L / n - 0.02, [0xb3ae9d, 0xa9a493, 0xbab5a4][i % 3], 0, -0.2, -L / 2 + ((i + 0.5) * L) / n);
  for (const s of [-1, 1]) { g.box(0.2, 0.34, L + 0.5, 0x65503f, s * (w / 2 - 0.2), -0.54, 0); const m = Math.max(2, Math.round(L / 1.6)), P: [number, number, number][] = []; for (let i = 0; i <= m; i++) { const z = -L / 2 + (i * L) / m; g.box(0.12, 0.95, 0.12, 0x65503f, s * (w / 2 - 0.08), 0, z); P.push([s * (w / 2 - 0.08), 0.82, z]); if (i < m) P.push([s * (w / 2 - 0.08), 0.72, z + L / m / 2]); } g.tube(P, 0.03, 0.03, 5, 0xb39a6c); } g.pop();
  k.col(x1 - x0, 0.3, z1 - z0, cx, y - 0.3, cz, { surf: 'stone' }); for (const s of [-1, 1]) k.col(along === 'x' ? L : 0.14, 0.9, along === 'x' ? 0.14 : L, along === 'x' ? cx : cx + s * (w / 2 - 0.08), y, along === 'x' ? cz + s * (w / 2 - 0.08) : cz, { surf: 'wood', climb: false });
}
