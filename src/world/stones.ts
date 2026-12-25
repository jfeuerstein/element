import { Matrix4 } from 'three';
import { PARTS_CUTS } from '../models/parts.data';
import type { Col } from './physics';
import type { Terrain } from './terrain';

/**
 * Rock as something to run into: the wedges at the foot of a cliff (crags.ts) and in the steps of a hill (outcrops.ts), and the rock of the fall (falls.ts). All of it is hewn out of a few plain cuts in tools/blender/props (`hewn` in m_rock.py), and its body is those same cuts, packed with the models, not a box round them: it leans, slopes and overhangs where the drawn stone does.
 */
/** One stone: its cuts a, b, c, d (inside is where a*x + b*y + c*z < d), first those it can be stood on, how many these are, and its corners. */
interface Block { cuts: number[][]; heads: number; at: number[][] }
const made = new Map<string, Block[]>();
function blocks(name: string): Block[] {
  let L = made.get(name); if (L) return L; made.set(name, L = PARTS_CUTS[name].map(P => {
    const cuts = [...P].sort((a, b) => b[1] - a[1]), at: number[][] = [];
    for (let i = 0; i < cuts.length; i++) for (let j = 0; j < i; j++) for (let k = 0; k < j; k++) { const [A, B, C] = [cuts[i], cuts[j], cuts[k]], x = [B[1] * C[2] - B[2] * C[1], B[2] * C[0] - B[0] * C[2], B[0] * C[1] - B[1] * C[0]], D = A[0] * x[0] + A[1] * x[1] + A[2] * x[2]; if (Math.abs(D) < 1e-6) continue; const q = [0, 1, 2].map(e => { const f = (e + 1) % 3, g = (e + 2) % 3; return (A[3] * x[e] + B[3] * (C[f] * A[g] - C[g] * A[f]) + C[3] * (A[f] * B[g] - A[g] * B[f])) / D; }); if (cuts.every(c => c[0] * q[0] + c[1] * q[1] + c[2] * q[2] < c[3] + 2e-3)) at.push(q); }
    return { cuts, heads: cuts.filter(c => c[1] > 0.6).length, at }; })); return L;
}
export const isWedge = (name: string) => /^cliff[ABC]$/.test(name);
/** The bodies of a rock that is set down by M. */
export function stones(name: string, M: Matrix4, more: Partial<Col> = {}): Col[] {
  const e = M.elements, I = M.clone().invert().elements, l = Math.hypot(e[8], e[10]), s = e[8] / l, c = e[10] / l;
  return blocks(name).map(({ cuts, heads, at }) => {
    const cut = new Float64Array(cuts.length * 4); cuts.forEach(([a, b, g, d], i) => { const x = a * I[0] + b * I[1] + g * I[2], y = a * I[4] + b * I[5] + g * I[6], z = a * I[8] + b * I[9] + g * I[10], k = Math.hypot(x, y, z); cut.set([x / k, y / k, z / k, (d - (a * I[12] + b * I[13] + g * I[14])) / k], i * 4); });
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [a, b, g] of at) { const X = e[0] * a + e[4] * b + e[8] * g, Y = e[1] * a + e[5] * b + e[9] * g + e[13], Z = e[2] * a + e[6] * b + e[10] * g, u = X * c - Z * s, v = X * s + Z * c; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); z0 = Math.min(z0, v); z1 = Math.max(z1, v); }
    const u = (x0 + x1) / 2, v = (z0 + z1) / 2; return { x: e[12] + u * c + v * s, z: e[14] - u * s + v * c, y0, y1, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, s, c, climb: true, tag: 'rock', surf: 'stone', cut, heads, ...more };
  });
}
/** How high a stone made of these bodies reaches at a place, or nothing. */
export function crown(bodies: Col[], x: number, z: number) {
  let best = -Infinity; for (const { cut } of bodies) { const q = cut!; let hi = Infinity, lo = -Infinity; for (let i = 0; i < q.length; i += 4) { const e = q[i + 3] - q[i] * x - q[i + 2] * z, b = q[i + 1]; if (b > 1e-4) hi = Math.min(hi, e / b); else if (b < -1e-4) lo = Math.max(lo, e / b); else if (e < 0) hi = -Infinity; } if (hi > lo) best = Math.max(best, hi); } return best;
}
/** What of a wedge is seen near a road: square metres that lie in it, how high it stands within a step of it, and how high anywhere. */
export function byRoad(bodies: Col[], t: Terrain) {
  let inside = 0, beside = 0, all = 0; const st = 0.4, way = (x: number, z: number) => t.sample(t.path, x, z), R = Math.max(...bodies.map(c => Math.hypot(c.hw, c.hd))), X = bodies[0].x, Z = bodies[0].z, D = R + Math.max(...bodies.map(c => Math.hypot(c.x - X, c.z - Z)));
  for (let x = X - D; x <= X + D; x += st) for (let z = Z - D; z <= Z + D; z += st) { const up = crown(bodies, x, z) - t.height(x, z); if (up < 0.04) continue; all = Math.max(all, up); if (way(x, z) > 0.35) inside += st * st; let near = way(x, z); for (let a = 0; a < 6 && near <= 0.25; a++) near = Math.max(near, way(x + Math.sin(a * 1.05) * 1.2, z + Math.cos(a * 1.05) * 1.2)); if (near > 0.25) beside = Math.max(beside, up); }
  return { inside, beside, all };
}
/** The bodies of a wedge that is about to be set down by M, once it has made room for the road beside it: one that reaches well into the road goes back into its hill (M is moved), up to a metre and a half. Nothing comes back when it has no place there: it still stands in the road, or so little of it shows that it lies in the road's edge like a dropped slab. */
export function settle(name: string, M: Matrix4, t: Terrain): Col[] | null {
  const e = M.elements, l = Math.hypot(e[8], e[10]) * 2; for (let i = 0; i < 4; i++) { const B = stones(name, M), r = byRoad(B, t); if (!r.beside) return B; if (r.all < (r.inside > 0.1 ? 1.4 : 1)) return null; if (r.inside < 0.3) return B; e[12] -= e[8] / l; e[14] -= e[10] / l; } return null;
}
