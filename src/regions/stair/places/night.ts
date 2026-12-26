// Breadwater after midnight: who is up at two, what is under cloth, and the one boat that is being unloaded. In the frame of the basin; heights true.
import type { Kit } from '../../../models/kit';
import type { Mover } from '../../../world/movers';
import { DAY } from '../../../render/ink';
import { STALLS } from './dress';
import { behind, type Crew, BREADWATER, face, fem, mill, old, type Person, wearing } from './folk';
import { B, F4, HATCH } from './plan';

const PI = Math.PI, H = PI / 2, Q = B.quay, L = (m: number) => -B.W - m, LATE: [number, number] = [0.4, 4.8], P = (id: string, does: Person['does'], x: number, y: number, z: number, yaw: number, look: Person['look'], o: Partial<Person> = {}): Person => ({ id: 'bw.n' + id, does, x, y, z, yaw, look, hours: LATE, ...o });
/** Those who are only there at night. Two carry, one stands in the boat, one counts; and somebody on the warm bench who cannot sleep. */
export const NIGHT: Person[] = wearing([
  P('carry1', 'walk', L(3), Q, 26, 0, mill(3, 0, { stout: 1.12 }), { way: [[L(2.7), 25.6], [L(3), 33.6], [L(5.4), 35.6], [L(12.4), 37.4], [L(14.2), 38.6]], pace: 1.05, rest: 3, sack: 1 }), P('carry2', 'walk', L(3), Q, 26, 0, face({ stout: 1.1 }), { way: [[L(2.5), 24.4], [L(2.4), 33.2], [L(5.2), 34.4], [L(12.2), 35.9], [L(14.1), 36.8]], pace: 1.2, rest: 4, sack: 1 }),
  P('boat', 'queue', -107.1, Q, 23.4, -H, mill(4, 3, {}), { afloat: 0.74 }), P('count', 'count', L(3.9), Q, 23.1, H, face({ ...fem, ...old })),
  P('awake', 'sit', L(HATCH.seat - 0.14), Q, 15.9, H, face({ ...old }), { hours: [22.6, 5] }),
]);
export const TWO: Crew = { ...BREADWATER, people: [...BREADWATER.people, ...NIGHT] };

/** What is only there at night, all of one piece: a cloth over every counter with a stone on each corner, sacks on the quay, a plank, a lamp on the ground. */
export function shut(k: Kit) {
  const g = k.g; k.loose = true; k.at(0, 0, 0, 0);
  STALLS.forEach(([x, z, y, ry], n) => {
    const N = 10, M = 6, W = 1.62, D = 1.0, c = [0x7d8f86, 0xa8876a, 0x8a94a0, 0xb09a78][n % 4], at = (i: number, j: number): [number, number, number] => { const u = (i / N) * 2 - 1, v = (j / M) * 2 - 1, eu = Math.abs(u) > 0.99, ev = Math.abs(v) > 0.99, out = 1 + 0.03 * Math.sin(i * 2.1 + j * 3.3 + n); return [u * (eu ? W : W * 0.98) * out, eu || ev ? 0.52 + 0.07 * Math.sin(i * 1.7 + j * 2.3 + n) : 1.36 + 0.07 * Math.sin(i * 1.9 + n) * Math.cos(j * 1.6) - (Math.abs(u) > 0.7 || Math.abs(v) > 0.6 ? 0.16 : 0), v * (ev ? D : D * 0.97) * out + 0.1]; };
    g.push(x, y, z, ry); for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) g.quad(at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), (i + j) % 5 ? c : c - 0x0a0a0a); for (const s of [-1, 1]) for (const e of [-0.5, 0.7]) g.blob(0.09, 0x97907f, s * 1.2, 1.25, e, 0.6, 0.12, 0); g.pop();
  });
  for (const [m, z, y, a] of [[2.6, 21.6, 0, 0.1], [2.5, 22.4, 0, 0.3], [3.3, 22.0, 0, 1.5], [2.7, 22.0, 0.34, 0.2]] as const) k.part('sackL', L(m), Q + y, z, a, 1.05, [0xd8c8a0]); g.beam([-107.9, B.water + 0.78, 25.2], [L(0.6), Q + 0.03, 25.2], 0.5, 0x8a6a49, 0.05); k.lantern(L(3.3), Q, 23.9, 0.17, 0xffb45a, 0.6);
}
const down = (h: number) => h >= 21.1 || h < 5.1;
/** Puts the cloths over the stalls and takes them off again, when nobody looks or the picture has been dark. */
export class Shut {
  private on: boolean | null = null; private hour = -1; private at = STALLS.map(([x, z, y]) => { const [a, b] = F4.out(x, z); return [a, y + 1, b] as const; });
  constructor(private m: Mover) {}
  look(E: { sees(x: number, y: number, z: number, r: number): number }) { const n = down(behind(DAY.hour)), jump = this.hour < 0 || Math.abs(DAY.hour - this.hour) > 0.3; this.hour = DAY.hour; if (n === this.on || !(jump || this.at.every(([x, y, z]) => E.sees(x, y, z, 2) <= 0))) return; this.on = n; const [x, z] = F4.out(0, 0); this.m.to(x, n ? 0 : -90, z, F4.ry); if (this.m.mesh) this.m.mesh.visible = n; }
}
