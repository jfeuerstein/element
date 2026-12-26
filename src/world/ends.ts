import type { Sheet } from './contract';
import { edgeOf, tileOf, ACROSS, TILE } from './tiles';

/** A point of the line where the drawn land of a region ends for now: x, z, and from how far one sees the mist rise on the way there. On top of a wall that is a step: there the mist is only for whoever flies or leans on it. 0: something stands there that says enough by itself. A distance that is left out is the one before. */
export type End = [x: number, z: number, near?: number];
interface Side { ax: number; az: number; ex: number; ez: number; l: number; /** away from the drawn land */ nx: number; nz: number; near: number }
/** The nearest point of the line: how far, where, which way it goes out from there. */
export interface Close { d: number; x: number; z: number; nx: number; nz: number; near: number }
/** How fast one can still go towards the line, for each metre from it; and how near one comes. */ const SLOW = 1.2, STAY = 0.4;
/**
 * Where a region ends that is not drawn to the rim of its sheets. The line begins and ends in the land beside it, and between those two ends lies the way in; what it goes round is there, the rest of the region's sheets is mist.
 * Nobody runs into a wall in the air: the nearer he comes, the slower he gets, and what flies is pushed back by a wind. So it holds for every way of moving, as long as that way goes by `v` (`hold`), and for the few that do not `out` says that he has gone over.
 */
export class Ends {
  private sides: Side[] = []; private box: [number, number, number, number]; private own: [number, number][];
  constructor(readonly line: End[], sheets: Sheet[], /** the land of its neighbour is shut this far inside its own rim */ private lip = 14) {
    this.own = sheets.map(s => tileOf(s.id, 0, 0).map(edgeOf) as [number, number]);
    let turn = 0; line.forEach(([x, z], i) => { const b = line[(i + 1) % line.length]; turn += x * b[1] - b[0] * z; }); let near = 40;
    for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z), s = turn > 0 ? 1 : -1; near = a[2] ?? near; this.sides.push({ ax: a[0], az: a[1], ex: x / l, ez: z / l, l, nx: (z / l) * s, nz: (-x / l) * s, near }); }
    const X = line.map(p => p[0]), Z = line.map(p => p[1]); this.box = [Math.min(...X) - 90, Math.max(...X) + 90, Math.min(...Z) - 90, Math.max(...Z) + 90];
  }
  /** Whether that is on the region's sheets and beyond the line. */
  out(x: number, z: number) { const M = this.lip, S = TILE * ACROSS + M; if (!this.own.some(([a, b]) => x > a - M && x < a + S && z > b - M && z < b + S)) return false; let into = false; const L = this.line; for (let i = 0, j = L.length - 1; i < L.length; j = i++) if (L[i][1] > z !== L[j][1] > z && x < ((L[j][0] - L[i][0]) * (z - L[i][1])) / (L[j][1] - L[i][1]) + L[i][0]) into = !into; return !into; }
  private to(s: Side, x: number, z: number, o: Close): Close { const u = Math.max(0, Math.min(s.l, (x - s.ax) * s.ex + (z - s.az) * s.ez)), cx = s.ax + s.ex * u, cz = s.az + s.ez * u, dx = cx - x, dz = cz - z, d = Math.hypot(dx, dz), f = d < 0.05; o.d = d; o.x = cx; o.z = cz; o.nx = f ? s.nx : dx / d; o.nz = f ? s.nz : dz / d; o.near = s.near; return o; }
  /** The nearest point of the line, or null if it is far away. */
  near(x: number, z: number, o: Close): Close | null { const b = this.box; if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) return null; let D = 1e9, k = 0; this.sides.forEach((s, i) => { if (this.to(s, x, z, o).d < D) { D = o.d; k = i; } }); return this.to(this.sides[k], x, z, o); }
  private q: Close = { d: 0, x: 0, z: 0, nx: 0, nz: 0, near: 0 };
  /** Takes off `v` what would carry him over the line, or against it too fast. `air`: he flies. Gives back whether he leans on it. */
  hold(p: { x: number; z: number }, v: { x: number; z: number }, dt: number, air: boolean): boolean {
    const b = this.box; if (p.x < b[0] || p.x > b[1] || p.z < b[2] || p.z > b[3] || this.out(p.x, p.z)) return false; let on = false; for (const s of this.sides) { const q = this.to(s, p.x, p.z, this.q); if (q.d > 30) continue; if (air && s.near > 5 && q.d < 14) { const k = 11 * (1 - q.d / 14) * dt; v.x -= q.nx * k; v.z -= q.nz * k; } const go = v.x * q.nx + v.z * q.nz, most = Math.max(0, (q.d - STAY) * SLOW); if (go > most) { /* a leap that is made close to it is braked evenly over the way that is left, not cut off */ const k = Math.min(go - most, Math.max((go * go * dt) / (2 * Math.max(0.1, q.d - 0.1)), (go - most) * (1 - Math.exp(-dt * 8)), q.d < 1.2 ? 2 : 0)); v.x -= q.nx * k; v.z -= q.nz * k; if (most < 2.5) on = true; } } return on;
  }
}
