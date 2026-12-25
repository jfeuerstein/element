import { RNG, TAU } from '../core/math';
import { KNOLLS } from '../world/knolls';
import type { Physics } from '../world/physics';
import type { Terrain } from '../world/terrain';

/** What stands on the hills that fall in steps (world/knolls.ts): a wedge of rock here and there in the face of a step, so its edge is broken against the sky, and dark bushes at the foot of it, in groups of three to five. Drawn only: nothing here stops anyone. */
export function outcrops(t: Terrain, ph: Physics, add: (type: string, x: number, y: number, z: number, yaw: number, s: number, sy: number, sz: number) => void) {
  KNOLLS.forEach((k, n) => {
    const m0 = k.r1 < 25 ? 0.55 : 1, R = new RNG(900 + n), rock: number[][] = [], green: number[][] = [], far = (L: number[][], x: number, z: number, r: number) => L.every(o => Math.hypot(o[0] - x, o[1] - z) > r);
    const clear = (x: number, z: number, r: number) => t.sample(t.path, x, z) < 0.1 && !ph.near(x, z).some(c => Math.hypot(c.x - x, c.z - z) < Math.max(c.hw, c.hd) + r);
    const bushes = (x: number, z: number, dx: number, dz: number, m: number) => { for (let j = 0; j < m; j++) { const q = (j - (m - 1) / 2) * 1.5, o = 0.5 + R.next() * 0.9, bx = x - dz * q + dx * o, bz = z + dx * q + dz * o, s = (j === 1 ? 1.75 : 0.95 + R.next() * 0.45); if (clear(bx, bz, 0.8) && t.height(bx, bz) > Math.max(1, t.fresh(bx, bz) + 0.45)) add('thicket', bx, t.height(bx, bz) - 0.25, bz, R.next() * TAU, s, s, s); } };
    for (const [x, z] of k.green ?? []) { green.push([x, z]); const l = Math.hypot(x - k.x, z - k.z); bushes(x, z, (x - k.x) / l, (z - k.z) / l, 3); }
    for (let i = 0; i < 1400; i++) {
      const a = R.next() * TAU, r = k.r0 + 1 + (k.r1 - k.r0 - 3) * Math.sqrt(R.next()), x = k.x + Math.cos(a) * r, z = k.z + Math.sin(a) * r, h = t.height(x, z), pick = R.next(), r2 = R.next(), r3 = R.next(); if (h < 0.4) continue;
      const N = t.normal(x, z, 1.6), l = Math.hypot(N[0], N[2]) || 1, dx = N[0] / l, dz = N[2] / l, up = t.height(x - dx * 3.2, z - dz * 3.2) - h, down = h - t.height(x + dx * 2.4, z + dz * 2.4);
      if (up < (k.shelf ? 0.7 : 1.7) || down > 0.9) continue; // the foot of a step
      if (pick < 0.5 && rock.length < 9 && far(rock, x, z, 6.5 * m0) && clear(x, z, 2 * m0)) { rock.push([x, z]); const w = r2 < 0.3 ? 'cliffA' : r2 < 0.65 ? 'cliffB' : 'cliffC', s = (0.55 + 0.35 * r3) * m0; if (m0 < 1) add('rock', x, h + 0.1, z, r2 * TAU, 0.45 + 0.4 * r3, 0.5 + 0.4 * r3, 0.45 + 0.4 * r3); else add(w, x - dx * 0.5, h - 0.1, z - dz * 0.5, Math.atan2(dx, dz) + (r2 - 0.5) * 0.7, s, ((up + 0.35 + r3 * 0.7) / 4.2), s * 0.8); }
      else if (pick >= 0.5 && green.length < 4 && far(green, x, z, 13 * m0) && far(rock, x, z, 3 * m0) && clear(x, z, 1.6)) { green.push([x, z]); bushes(x, z, dx, dz, 3 + Math.floor(r2 * 3)); }
    }
  });
}
