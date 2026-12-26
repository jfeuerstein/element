// The barge that is passed from the Fourth to the Fifth and back, every few minutes, through the chamber in the wall between them. Whoever stands on it goes along. The keepers work the pegs for it; whoever works them too only makes it wait.
import { F4, LOCK } from './plan';
import type { Mover } from '../../../world/movers';
import type { Locks } from './water';
interface Stop { x: number; z: number; ry: number; /** seconds it lies there */ lie?: number; /** it goes on only when this gate of the Fifth's lock stands open */ gate?: 'low' | 'high'; /** and asks for the water first: up or down */ ask?: boolean }
const M = (LOCK.x0 + LOCK.x1) / 2, P = Math.PI;
/** Its bow is at -z of the model. Out: it lies at the quay of the Aunts, goes to the lock, up, and to a berth in the Fifth; there it is turned with poles, and comes back. */
const WAY: Stop[] = [
  { x: 96, z: -14, ry: 0.5, lie: 34 }, { x: 74, z: -34, ry: 0.62 }, { x: M + 0.5, z: -46, ry: 0.12, gate: 'low', ask: false }, { x: M, z: -78.5, ry: 0, ask: true, gate: 'high' }, { x: M, z: -108, ry: 0 }, { x: 44, z: -124, ry: 0.9 }, { x: 30, z: -130, ry: 1.5, lie: 26 },
  { x: 36, z: -131, ry: 1.5 + P * 0.55 }, { x: 46, z: -126, ry: P + 0.6 }, { x: M, z: -110, ry: P, gate: 'high', ask: true }, { x: M, z: -76, ry: P, ask: false, gate: 'low' }, { x: M, z: -44, ry: P }, { x: 72, z: -30, ry: P + 0.8 }, { x: 92, z: -14, ry: P + 1.2 }, { x: 96, z: -14, ry: 2 * P + 0.5 },
];
export class Ferry {
  i = 0; t = 0; x = WAY[0].x; z = WAY[0].z; ry = WAY[0].ry; v = 0; asked = false; /** what it is doing, for whoever waits on the quay */ doing: 'lies' | 'goes' | 'waits' = 'lies';
  constructor(public m: Mover, private n = 5) {}
  /** `y`: how high the water stands where it is. `free`: nobody swims in its way. */
  step(w: Locks, dt: number, level: (x: number, z: number) => number, free: (x: number, z: number) => boolean, rock = 0) {
    const a = WAY[this.i], b = WAY[(this.i + 1) % WAY.length]; this.t += dt; let go = this.t > (a.lie ?? 0); if (go && a.gate) { const c = w.chamber(this.n); if (!this.asked) { w.lift(this.n, a.ask ?? c.want === 1); this.asked = true; } if (a.gate === 'low' && a.ask === false && c.want) w.lift(this.n, false); if (a.gate === 'high' && !c.want) w.lift(this.n, true); go = c[a.gate] > 0.98; c.idle = 0; }
    const dx = b.x - this.x, dz = b.z - this.z, d = Math.hypot(dx, dz), ahead = this.v > 0.05 ? 9.5 : 11, clear = d < 0.1 || free(this.x + (dx / d) * ahead, this.z + (dz / d) * ahead); const want = go && clear ? Math.min(1.5, 0.25 + d * 0.35) : 0; this.v += Math.max(-dt * 0.9, Math.min(dt * 0.35, want - this.v)); this.doing = !go ? (a.lie ? 'lies' : 'waits') : 'goes';
    if (go) { const s = Math.min(d, this.v * dt), turn = b.ry - this.ry; if (d > 1e-4) { this.x += (dx / d) * s; this.z += (dz / d) * s; } const T = Math.max(1.5, d / Math.max(0.3, this.v)); this.ry += clampTurn(turn / T, 0.22) * dt; if (d < 0.25 && Math.abs(turn) < 0.02) { this.i = (this.i + 1) % WAY.length; this.t = 0; this.asked = false; if (!this.i) this.ry -= 2 * P; } }
    const [X, Z] = F4.out(this.x, this.z); this.m.to(X, level(X, Z), Z, F4.ry + this.ry, 0, rock);
  }
}
const clampTurn = (v: number, m: number) => Math.max(-m, Math.min(m, v));
