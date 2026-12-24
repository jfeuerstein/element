import * as THREE from 'three';
import { clamp } from '../core/math';
import type { Physics } from '../world/physics';

/** A wall ends under an overhanging roof: whoever climbs it lets the wall go, hangs from the edge of the tiles and pulls up over it, instead of rising through them. */
export interface Haul { t: number; n: THREE.Vector3; P: THREE.Vector3[] }
const REACH = 1.72, LAST = 0.62; // how far over the feet the hands reach; seconds from wall to tiles
/** Is there an edge within reach of the hands? `n` points away from the wall. */
export function eave(ph: Physics, p: THREE.Vector3, n: THREE.Vector3): Haul | null {
  const c = ph.above(p.x, p.z, p.y - 2.4, p.y + REACH); if (!c) return null; const [lx, lz] = ph.local(c, p.x, p.z), [nx, nz] = ph.local({ ...c, x: 0, z: 0 }, n.x, n.z), out = Math.min(Math.abs(nx) > 1e-3 ? (c.hw * Math.sign(nx) - lx) / nx : 99, Math.abs(nz) > 1e-3 ? (c.hd * Math.sign(nz) - lz) / nz : 99); if (out > 1.6) return null;
  const at = (d: number, y: number) => new THREE.Vector3(p.x + n.x * d, y, p.z + n.z * d), e = at(out - 0.04, 0), top = ph.topAt(c, e.x, e.z); if (top > p.y + REACH + 0.25 /* a gable end: the edge runs up to the ridge */ || top < p.y + 0.5) return null; const hang = at(out + 0.36, top - 1.5), sill = at(out + 0.2, top - 0.35), on = at(out - 0.42, 0); on.y = ph.ground(on.x, on.z, top + 0.5, 0.3).y; if (Math.abs(on.y - top) > 0.6) return null;
  for (const q of [hang, sill, on]) { const f = q.clone(); if (ph.resolve(f, 0.25, q === hang ? 1.2 : 1.4) && Math.hypot(f.x - q.x, f.z - q.z) > 0.08) return null; } return { t: 0, n: n.clone(), P: [p.clone(), hang, sill, on] };
}
/** One step of it. True when both feet are on the tiles. */
export function pull(h: Haul, p: THREE.Vector3, v: THREE.Vector3, dt: number): boolean {
  h.t = Math.min(1, h.t + dt / LAST); const s = h.t < 0.4 ? h.t / 0.4 : h.t < 0.75 ? 1 + (h.t - 0.4) / 0.35 : 2 + (h.t - 0.75) / 0.25, i = Math.min(2, Math.floor(s)), k = s - i, P = h.P, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(3, i + 2)], was = p.clone();
  const f = (q: 'x' | 'y' | 'z') => 0.5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k * k * k); p.set(f('x'), f('y'), f('z')); v.subVectors(p, was).divideScalar(Math.max(dt, 1e-4)); v.clampLength(0, 5); return h.t >= 1;
}
/** How far the body lies back while it hangs from the edge. */
export const lean = (h: Haul) => -0.3 * Math.sin(Math.PI * clamp(h.t / 0.75));
