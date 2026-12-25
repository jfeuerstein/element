import * as THREE from 'three';
import { RNG, noise2 } from '../core/math';
import type { Col, Physics } from '../world/physics';
import type { Terrain } from '../world/terrain';
import { HARP, RING } from '../world/layout';
import { isWedge, settle } from '../world/stones';

/**
 * The foot of a cliff, where someone can stand in front of it, is modelled: here and there a few big wedges of the wall have slipped and stand half in the hill, leaning the way its breaks lean (tools/blender/props/m_rock.py), with small ones below.
 * They are as solid as the wall behind them (world/stones.ts); the bodies are handed back, to be added once everything else has its place, and with them where each wedge was dealt, whether it moved out of a road, was left out or not: or the dice would fall differently. Higher up there is one here and there.
 */
export function crags(t: Terrain, ph: Physics, put: (type: string, m: THREE.Matrix4) => void, half: number, now = t): { solid: Col[]; at: number[][] } {
  const solid: Col[] = [], at: number[][] = [], add = (type: string, a: THREE.Matrix4) => { const x = a.elements[12], z = a.elements[14]; if (Math.abs(now.height(x, z) - t.height(x, z)) >= 0.05) return; if (isWedge(type)) { at.push([x, z]); const B = settle(type, a, now); if (!B) return; solid.push(...B); } put(type, a); }; // where a hill has been cut in steps since, the wall it leaned on is gone
  const R = new RNG(4141), st = 1.7, q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), m = new THREE.Matrix4(), v = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), q2 = new THREE.Quaternion(), taken = new Map<string, number[][]>(), S = 9;
  const built = (x: number, z: number, y: number, d: number) => ph.near(x, z).some(c => c.y0 < y + 4 && c.y1 > y - 1 && Math.abs(c.x - x) < Math.max(c.hw, c.hd) + (c.tag === 'tree' ? 0.4 : d) && Math.abs(c.z - z) < Math.max(c.hw, c.hd) + (c.tag === 'tree' ? 0.4 : d));
  const free = (x: number, z: number, r: number) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const o of taken.get(`${Math.floor(x / S) + a},${Math.floor(z / S) + b}`) ?? []) if (Math.hypot(o[0] - x, o[1] - z) < o[2] + r) return false; const k = `${Math.floor(x / S)},${Math.floor(z / S)}`; taken.has(k) ? taken.get(k)!.push([x, z, r]) : taken.set(k, [[x, z, r]]); return true; };
  for (let gz = -half + 10; gz < half - 10; gz += st) for (let gx = -half + 10; gx < half - 10; gx += st) {
    let x = gx + R.range(0, st), z = gz + R.range(0, st); const r = R.next(), r2 = R.next(), r3 = R.next(), n = t.normal(x, z, 1.7); let h = t.height(x, z); if (n[1] > 0.70 || h < 0.6) continue;
    const l = Math.hypot(n[0], n[2]), dx = n[0] / l, dz = n[2] / l; let foot = -1; for (let d = 1; d <= 9; d++) if (t.normal(x + dx * d, z + dz * d, 1.2)[1] > 0.82) { foot = d; break; } if (foot < 0) continue;
    const band = noise2(x * 0.045 + 7, z * 0.045); if (band < -0.02) continue; // whole stretches of wall stand bare
    const H = h - t.height(x + dx * foot, z + dz * foot), low = H > 0.5 && H < 3.4 && n[1] > 0.52; if (!low && (H < 4 || H > 10 || r2 > 0.05 || n[1] > 0.66)) continue; const rise = t.height(x - dx * 3, z - dz * 3) - h; if (rise < 3.3) continue; if (!low && [-4, 4].some(o => t.normal(x - dz * o, z + dx * o, 1.7)[1] > 0.7)) continue; // alone on a strip of rock between two meadows it is no buttress, only a brown wedge
    if (t.fresh(x, z) > h - 0.3 || t.sample(t.path, x, z) > 0.1 || Math.hypot(x - HARP.x, z - HARP.z) < HARP.r0 + 4 || Math.hypot(x - RING.x, z - RING.z) < 36) continue; // the stage of the bouts keeps its painted wall
    if (low) for (let i = 0; i < 8 && h - t.height(x + dx * 0.6, z + dz * 0.6) > 0.44; i++) { x += dx * 0.4; z += dz * 0.4; h = t.height(x, z); } // down to where the wall leaves the ground
    const w = !low ? (r3 < 0.5 ? 1 : 2) : r3 < 0.42 ? 0 : r3 < 0.74 ? 1 : 2, s = (low ? 1.0 : 0.8) + 0.8 * r * r, wide = [3.3, 2.3, 1.4][w] * s; if (built(x, z, h, 1.5) || !free(x, z, wide * (low ? 1.15 + 1.6 * r2 * r2 : 1.8))) continue;
    // it stands level, half in the hill, and is stretched so it follows the slope here
    e.set(0, Math.atan2(dx, dz) + (r2 - 0.5) * 0.3, (r3 - 0.5) * 0.06); const sy = s * (0.88 + 0.3 * r3); { const over = h + [5.1, 4.25, 4][w] * sy - Math.max(t.height(x - dx * 3, z - dz * 3), t.height(x - dx * 6, z - dz * 6)) - 0.5; if (over > 0) h -= Math.min(over, 3); } /* its head stays under the edge of the wall: above it, it would be a brown wedge standing out of a meadow */ add('cliff' + 'ABC'[w], m.compose(v.set(x, h, z), q.setFromEuler(e), new THREE.Vector3(s, sy, Math.min(1.35, Math.max(0.72, (3 / rise) * (sy / s) / 0.62)) * s)).clone());
    if (low) for (let i = 0; i < 1; i++) { const o = foot + R.range(-0.6, 1.8), sx = x + dx * o + R.range(-1.6, 1.6), sz = z + dz * o + R.range(-1.6, 1.6), g = t.normal(sx, sz, 0.8), y = t.height(sx, sz), a = R.next(), k = R.range(0.7, 1.05); if (a < 0.8 && g[1] > 0.74 && t.sample(t.path, sx, sz) < 0.35 && y > Math.max(0.7, t.fresh(sx, sz) + 0.2) && !built(sx, sz, y, 0.8)) add('scree', m.compose(new THREE.Vector3(sx, y, sz), q.setFromUnitVectors(Y, v.set(g[0], g[1], g[2])).multiply(q2.setFromAxisAngle(Y, a * 60)), new THREE.Vector3().setScalar(k)).clone()); }
  }
  return { solid, at };
}
