import { clamp } from '../../core/math';
import { TU } from '../../game/tuning';
import { BED, BEDS, outline, STILL, type P2 } from './basin';

/** A stiff slab in the water: where it is, how it goes and turns. */
export interface Bed { x: number; z: number; a: number; vx: number; vz: number; w: number; /** a picture ago */ was: [number, number, number]; /** seconds since something touched it */ hit: number }
export interface Touch { x: number; z: number; v: number; a: number; b: number }
const E8 = outline(), REACH = Math.hypot(BED.w, BED.d) / 2, INERTIA = (BED.w ** 2 + BED.d ** 2) / 12;
/** From a garden's own frame into the basin, and back. */
export const out = (b: { x: number; z: number; a: number }, x: number, z: number): P2 => { const c = Math.cos(b.a), s = Math.sin(b.a); return [b.x + x * c + z * s, b.z - x * s + z * c]; };
export const into = (b: { x: number; z: number; a: number }, X: number, Z: number): P2 => { const c = Math.cos(b.a), s = Math.sin(b.a), x = X - b.x, z = Z - b.z; return [x * c - z * s, x * s + z * c]; };
/** The nearest edge from inside: how far, and which way is out (own frame). Less than 0: outside. */
export function edge(x: number, z: number, p: P2[] = E8) { let d = 1e9, nx = 0, nz = 0, i0 = 0; for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, e] = p[(i + 1) % p.length], l = Math.hypot(c - a, e - b), n = (e - b) / l, m = -(c - a) / l, q = (a - x) * n + (b - z) * m; if (q < d) { d = q; nx = n; nz = m; i0 = i; } } return { d, nx, nz, i: i0 }; }
/** How fast a place on it goes. */
export const speedAt = (b: Bed, x: number, z: number): P2 => [b.vx + b.w * (z - b.z), b.vz - b.w * (x - b.x)];
export const push = (b: Bed, fx: number, fz: number, x: number, z: number, dt: number) => { const m = TU.bedMass; b.vx += (fx / m) * dt; b.vz += (fz / m) * dt; b.w += (((z - b.z) * fx - (x - b.x) * fz) / (m * INERTIA)) * dt; };

const span = (p: P2[], n: number, m: number) => { let a = 1e9, b = -1e9; for (const [x, z] of p) { const q = x * n + z * m; if (q < a) a = q; if (q > b) b = q; } return [a, b] as const; };
/** The way in which two of them are least one in the other: `n` leads from the first to the second. */
function meet(A: P2[], B: P2[]) { let d = 1e9, n = 0, m = 0; for (const p of [A, B]) for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, e] = p[(i + 1) % p.length], l = Math.hypot(c - a, e - b), u = (e - b) / l, v = -(c - a) / l, [a0, a1] = span(A, u, v), [b0, b1] = span(B, u, v), q = Math.min(a1 - b0, b1 - a0); if (q <= 0) return null; if (q < d) { d = q; const s = a1 - b0 < b1 - a0 ? 1 : -1; n = u * s; m = v * s; } } return { d, n, m }; }
/** The corners with which they touch, each with how deep it is. */
function corners(A: P2[], B: P2[], n: number, m: number) { const L: [number, number, number][] = [], [, a1] = span(A, n, m), [b0] = span(B, n, m), [a2, a3] = span(A.filter(([x, z]) => x * n + z * m > a1 - 0.35), -m, n), [b2, b3] = span(B.filter(([x, z]) => x * n + z * m < b0 + 0.35), -m, n); for (const [x, z] of A) { const q = x * n + z * m - b0, t = -x * m + z * n; if (q > 0 && t >= b2 - 0.02 && t <= b3 + 0.02) L.push([x, z, q]); } for (const [x, z] of B) { const q = a1 - x * n - z * m, t = -x * m + z * n; if (q > 0 && t >= a2 - 0.02 && t <= a3 + 0.02) L.push([x, z, q]); } return L; }

export class Rafts {
  beds: Bed[] = BEDS.map(([x, z, a]) => ({ x, z, a, vx: 0, vz: 0, w: 0, was: [x, z, a], hit: 99 })); touches: Touch[] = []; private poly: P2[][] = this.beds.map(b => E8.map(([x, z]) => out(b, x, z))); private on = new Map<number, number>(); t = 0;
  step(dt: number) {
    this.t += dt; const B = this.beds; B.forEach((b, i) => { b.was = [b.x, b.z, b.a]; b.hit += dt; const v = Math.hypot(b.vx, b.vz), q = 1 / (1 + ((TU.bedDrag + TU.bedDrag2 * v) / TU.bedMass) * dt), r = 1 / (1 + ((TU.bedTurn + TU.bedTurn2 * Math.abs(b.w)) / (TU.bedMass * INERTIA)) * dt); b.vx *= q; b.vz *= q; b.w *= r; b.x += b.vx * dt; b.z += b.vz * dt; b.a += b.w * dt; const c = Math.cos(b.a), s = Math.sin(b.a), p = this.poly[i]; for (let k = 0; k < 8; k++) { const [x, z] = E8[k]; p[k][0] = b.x + x * c + z * s; p[k][1] = b.z - x * s + z * c; } });
    for (let i = 0; i < B.length; i++) { for (let j = i + 1; j < B.length; j++) if (Math.hypot(B[i].x - B[j].x, B[i].z - B[j].z) < 2 * REACH) this.touch(i, j, this.poly[j], dt); STILL.forEach((q, k) => { const [x0, x1] = span(q.p, 1, 0), [z0, z1] = span(q.p, 0, 1), b = B[i]; if (b.x > x0 - REACH && b.x < x1 + REACH && b.z > z0 - REACH && b.z < z1 + REACH) this.touch(i, 100 + k, q.p, dt); }); }
  }
  /** A spring without a bounce, at every corner that touches. */
  private touch(i: number, j: number, q: P2[], dt: number) {
    const a = this.beds[i], b = this.beds[j] as Bed | undefined, k = i * 1000 + j, h = meet(this.poly[i], q); if (!h) return; const L = corners(this.poly[i], q, h.n, h.m); if (!L.length) return; let most = 0;
    for (const [x, z, d] of L) { const u = speedAt(a, x, z), v = b ? speedAt(b, x, z) : [0, 0], c = (u[0] - v[0]) * h.n + (u[1] - v[1]) * h.m; most = Math.max(most, c); const f = Math.max(0, TU.bedSoft * d + TU.bedCalm * c) / L.length, s = (-(u[0] - v[0]) * h.m + (u[1] - v[1]) * h.n) /* along it: wet wood */, g = clamp(-s * 1500, -0.12 * f, 0.12 * f), fx = -f * h.n - g * h.m, fz = -f * h.m + g * h.n; push(a, fx, fz, x, z, dt); if (b) push(b, -fx, -fz, x, z, dt); }
    if (this.t - (this.on.get(k) ?? -9) > 0.6 && most > 0.05) this.touches.push({ x: L[0][0], z: L[0][1], v: most, a: i, b: j }); this.on.set(k, this.t); a.hit = 0; if (b) b.hit = 0;
  }
  /** Which one is under a place. */
  under(x: number, z: number, o = 0) { for (let i = 0; i < this.beds.length; i++) { const b = this.beds[i]; if (Math.abs(x - b.x) > REACH || Math.abs(z - b.z) > REACH) continue; const [u, v] = into(b, x, z); if (edge(u, v).d > o) return i; } return -1; }
}
