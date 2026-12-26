// The Long Stair between the First and the Fourth: a minute and a half on foot, and three things on the way. A wall from which one sees the gorge again; a wardrobe that goes down while one goes up; somebody who rests with a load. In the frames of the basins; heights true.
import type { Kit } from '../../../models/kit';
import type { Mover } from '../../../world/movers';
import type { V3 } from '../../../models/sdf';
import { bench, post } from './dress';
import { type Crew, face, fem, mill, old, type Person, wearing } from './folk';
import type { Folk } from './folkshow';
import { block, DRY, pave, PI, rim, wall } from './lay';
import { basin, flightOf, FRAMES, QUAY, THICK } from './plan';

const Q2 = basin(2).level + QUAY, Q3 = basin(3).level + QUAY, Z2 = basin(2).len / 2, Z3 = basin(3).len / 2, W2 = basin(2).wide / 2, DAY: [number, number] = [6.4, 20], G: number[] = [0x97907f, 0xa39c8a, 0x8b8474, 0xaaa391];
/** The place on the wall of the Second from which one sees the gorge: x, z in the frame of the Second. */
export const SIGHT = [-86, Z2 + THICK - 1.6] as const;
/** The long bare top of the wall, from the stair to the quay: paved, and half way a bench that looks down the river. Whoever comes up from the gorge leaves a pebble from it on the parapet. */
export function lookout(k: Kit) {
  const g = k.g, [x, z] = SIGHT, a = -109, b = -W2 - 4.6, back = Z2 + THICK - 0.05, low = basin(1).level;
  /* where the stair comes out the wall itself has not begun yet: its end, down into the First */ block(k, a, -100.8, Z2, Z2 + THICK, low - 5, Q2); g.box(-100.8 - a, Q2 - low + 4.7, THICK - 1.3, 0x97907f, (a - 100.8) / 2, low - 5, Z2 + THICK / 2 - 0.65); wall(k, 's', Z2 + THICK, a, -100.8, low - 1.2, Q2 - 0.02, low); g.box(4, 0.9, 0.6, 0xd6cfb9, -102.9, Q2, back - 0.25); k.col(4, 0.9, 0.6, -102.9, Q2, back - 0.25, { surf: 'stone' });
  pave(k, a, b, Z2 + 0.4, back - 0.55, Q2 + 0.045, DRY, 'flags'); rim(k, 'n', Z2 + 0.1, a, b, Q2 + 0.045);
  g.box(6.4, 0.14, 3.4, 0xb3ae9d, x, Q2 + 0.01, z - 0.7); bench(k, x, z - 1.4, Q2 + 0.14, 0, 2.8); post(k, x - 3.4, z - 1.3, Q2, 0, 3.0);
  /* pebbles in rows, the front ones new and wet green, the back ones grey: a hundred and forty, small and round as only the gorge makes them */ for (let i = 0; i < 90; i++) { const r = (n: number) => Math.abs(Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1; g.blob(0.034 + 0.026 * r(1), i % 9 ? G[i % 4] : [0x6f8f86, 0xb5704a][i % 2], x - 2.6 + 5.2 * ((i * 0.618) % 1), Q2 + 0.91 + (i > 74 ? 0.05 : 0), back - 0.28 + (r(3) - 0.5) * 0.34, 0.62, 0.1, 0); }
  for (const [u, n] of [[-97, 1], [-73, 2]] as const) { bench(k, u, Z2 + 1.4, Q2, PI, 2); post(k, u + 1.7, Z2 + 1.3, Q2, PI, 3.0, n > 1); }
}

/** A flight of the stair as one sees it with one's own feet on it: whole stones, worn in the middle, cheeks on both sides, and every ninth step a longer one. Frame of the basin below; what carries one is `flight` (city.ts). */
export function treads(k: Kit, n: number) {
  const g = k.g, f = flightOf(n), F = FRAMES[n - 2], rise = f.y1 - f.y0, run = f.foot - f.z, N = Math.round(rise / 0.2), d = run / N, C = [0xb3ae9d, 0xa9a493, 0xbab5a4, 0xa39e8e]; k.at(F.b.x, F.b.z, F.ry, 0);
  for (let i = 0; i < N; i++) { const y = f.y0 + ((i + 0.75) / N) * rise, z = f.foot - (i + 0.5) * d; g.box(1.0, y - f.y0 + 0.9, d, C[i % 4], f.x - 1.06, f.y0 - 0.9, z); g.box(1.1, y - f.y0 + 0.88, d, C[(i + 2) % 4], f.x, f.y0 - 0.9, z); g.box(1.0, y - f.y0 + 0.9, d, C[(i + 1) % 4], f.x + 1.06, f.y0 - 0.9, z); g.box(3.1, 0.05, 0.06, 0xc9c4b2, f.x, y - 0.05, z + d / 2); }
  for (const s of [-1, 1]) { const x = f.x + s * 1.72, M = 6; for (let i = 0; i < M; i++) { const a = i / M, b = (i + 1) / M - 0.01, y = (t: number) => f.y0 + t * rise, z = (t: number) => f.foot - t * run; g.beam([x, y(a) + 0.08, z(a)], [x, y(b) + 0.08, z(b)], 0.3, C[(i + (s > 0 ? 1 : 0)) % 4], 0.62); } }
}

/** The wardrobe: a head's length between the two and the wood. It waits at the top until somebody is about to come up. */
const D = 0.98, START: V3 = [-57.0, Q3, -37.6], PATH: [number, number, number?][] = [[START[0], START[2], Q3], [-56.6, -35.2, Q3], [-56.35, -34.5, Q3], [-56.35, -19.5, Q2], [-56.3, -18.6, Q2], [-56.2, -9.5, Q2]];
export const DOWN: Person[] = wearing([['front', 2 * D], ['behind', 0]].map(([id, lead], i) => ({ id: 'st.' + id, does: 'walk', x: START[0], y: Q3, z: START[2], yaw: 0, look: i ? face({ ...fem, stout: 1.1 }) : mill(5, 1, { stout: 1.1 }), hours: DAY, way: PATH, pace: 0.92, once: { at: [-57.2, -4], r: 9, lead: lead as number, tail: i ? 2 * D : 0 } }) as Person));
export const SECOND: Crew = { people: DOWN, walkers: [], walks: [], frame: 2 };
/** Two metres of it, with two doors, a drawer that hangs open, and a cat on top. It hangs between two poles; 0 is where it stands on the ground. */
export function wardrobe(k: Kit) {
  const g = k.g, R = 0x8a4636, E = 0x5e3328, T = 0xc99a55; k.loose = true; k.at(0, 0, 0, 0); g.box(1.12, 1.62, 0.6, R, 0, 0.1, 0); for (const s of [-1, 1]) for (const e of [-1, 1]) g.box(0.09, 0.14, 0.09, E, s * 0.5, 0, e * 0.24); g.box(1.24, 0.09, 0.7, E, 0, 1.7, 0); g.box(1.2, 0.07, 0.66, E, 0, 0.12, 0);
  for (const e of [-1, 1]) { for (const s of [-1, 1]) { g.box(0.46, 1.02, 0.03, 0x9c5644, s * 0.26, 0.58, e * 0.31); g.box(0.34, 0.86, 0.02, s * e > 0 ? 0xb5bfb8 : 0xa8614c, s * 0.26, 0.66, e * 0.325); g.blob(0.028, T, s * 0.06, 1.02, e * 0.34, 1, 0, 0); } g.box(1.0, 0.24, 0.03, 0x9c5644, 0, 0.26, e * 0.31); }
  g.box(0.92, 0.2, 0.26, 0x9c5644, 0, 0.28, 0.42); g.box(0.84, 0.05, 0.2, 0xe6dcc6, 0, 0.46, 0.42); g.blob(0.028, T, 0, 0.38, 0.57, 1, 0, 0); for (const s of [-1, 1]) { g.beam([s * 0.6, 0.34, -1.42], [s * 0.6, 0.34, 1.42], 0.062, 0xb39a6c); for (const e of [-0.2, 0.2]) g.beam([s * 0.57, 0.3, e], [s * 0.57, 1.72, e], 0.03, 0xd9cdb2, 0.05); }
  /* the cat: it sits, and looks where they are going */ g.lathe([[0.13, 0], [0.155, 0.07], [0.12, 0.2], [0.07, 0.29], [0, 0.31]], 9, 0xd9a860, 0.12, 1.79, 0); g.blob(0.055, 0xf0e2c0, 0.12, 1.94, 0.1, 1.5, 0.02, 1); g.blob(0.105, 0xd9a860, 0.12, 2.15, 0.04, 0.86, 0.01, 1); g.blob(0.045, 0xf0e2c0, 0.12, 2.12, 0.125, 0.8, 0.01, 1); for (const s of [-1, 1]) { g.lathe([[0.042, 0], [0, 0.075]], 4, 0xc98a4a, 0.12 + s * 0.062, 2.2, 0.03); g.blob(0.013, 0x2c2624, 0.12 + s * 0.04, 2.17, 0.135, 1.2, 0, 0); g.blob(0.032, 0xf0e2c0, 0.12 + s * 0.06, 1.81, 0.14, 0.7, 0.01, 1); } g.tube([[0.2, 1.81, -0.1], [0.36, 1.81, -0.02], [0.4, 1.8, 0.16], [0.42, 1.7, 0.34], [0.42, 1.55, 0.37]], 0.032, 0.022, 6, 0xc98a4a);
}
/** It goes where its two carriers go, and stands where they set it down. */
export class Wardrobe {
  private up = 1; private n = 0; constructor(private m: Mover, private folk: Folk) {}
  look(dt: number) {
    const [a, b] = this.folk.people; if (!a.here || !b.here) { this.m.to(b.x, -90, b.z); if (this.m.mesh) this.m.mesh.visible = false; return; } if (this.m.mesh) this.m.mesh.visible = true;
    const go = Math.max(a.speed, b.speed) > 0.12; this.n = go ? this.n + dt * 5.4 : this.n; this.up += Math.max(-dt * 1.6, Math.min(dt * 1.6, (go ? 1 : 0) - this.up)); const dx = a.x - b.x, dz = a.z - b.z, L = Math.max(0.6, Math.hypot(dx, dz)); this.m.to((a.x + b.x) / 2, (a.y + b.y) / 2 + this.up * (0.3 + 0.02 * Math.abs(Math.sin(this.n))), (a.z + b.z) / 2, Math.atan2(dx, dz), 0.62 * Math.atan2(b.y - a.y, L), this.up * 0.018 * Math.sin(this.n));
  }
}

/** Where the stair comes out on the wall of the Third: a bench for two. One place is taken by somebody whose load stands beside them. Frame of the Third. */
const REST = [-62.6, Z3 + 1.25] as const;
export const RESTS: Person[] = wearing([{ id: 'st.rests', does: 'sit', x: REST[0] + 0.62, y: Q3, z: REST[1], yaw: 0, look: { ...face({ ...old, stout: 1.1 }), seed: 1 }, mood: 0, hours: DAY } as Person]);
export const THIRD: Crew = { people: RESTS, walkers: [], walks: [], frame: 3 };
/** Eleven copper pans on a frame for the back, a stick, and a cup on the free half of the bench. */
export function load(k: Kit) {
  pave(k, -70, -57, Z3 + 0.4, Z3 + THICK - 0.6, Q3 + 0.045, DRY, 'flags');
  const g = k.g, [x, z] = REST, C = [0xb5703c, 0xc98348, 0xa8602f], y = Q3; bench(k, x, z, y, 0, 2.3); g.push(x + 1.75, y, z - 0.1, -0.35, -0.12); for (const s of [-1, 1]) { g.beam([s * 0.3, 0, 0], [s * 0.26, 1.78, 0], 0.055, 0x8a6a49); g.beam([s * 0.3, 0.02, 0], [s * 0.3, 0.02, 0.42], 0.05, 0x8a6a49); g.tube([[s * 0.2, 1.3, 0.02], [s * 0.24, 1.0, 0.26], [s * 0.2, 0.62, 0.04]], 0.028, 0.028, 5, 0x6a4a34); } for (const h of [0.35, 0.85, 1.35, 1.74]) g.box(0.6, 0.05, 0.05, 0x8a6a49, 0, h, 0);
  const pan = (u: number, h: number, w: number, r: number, c: number) => { g.push(u, h, w, 0, PI / 2 - 0.08); g.lathe([[0.01, 0], [r * 0.82, 0.01], [r, 0.1], [r * 1.05, 0.105], [r * 0.95, 0.09], [r * 0.78, 0.025], [0, 0.02]], 12, c); g.beam([0, 0.08, -r], [0, 0.11, -r - 0.34], 0.036, 0x5a5450); g.pop(); };
  for (const [u, h, w, r, c] of [[0, 0.44, -0.16, 0.36, 0], [0.05, 0.5, -0.3, 0.33, 1], [-0.12, 1.05, -0.16, 0.33, 2], [0.16, 1.12, -0.28, 0.3, 0], [-0.02, 1.5, -0.16, 0.28, 1], [0.08, 1.62, -0.28, 0.24, 2], [-0.2, 0.62, -0.42, 0.26, 2]] as const) pan(u, h, w, r, C[c]); g.lathe([[0.17, 0], [0.24, 0.05], [0.25, 0.24], [0.22, 0.24], [0.2, 0.05], [0, 0.03]], 12, C[1], 0, 1.8, -0.06); g.pop(); k.col(0.8, 1.7, 0.7, x + 1.75, y, z - 0.2, { surf: 'wood' });
  g.beam([x + 1.2, y + 0.02, z + 0.42], [x + 1.24, y + 1.32, z - 0.12], 0.04, 0x8a6238); g.cyl(0.05, 0.042, 0.1, 7, 0x6f8f86, x - 0.05, y + 0.47, z + 0.02);
}
