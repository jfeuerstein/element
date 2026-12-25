// The heron-seal's young, awake (`sealpup`) and asleep (`puploaf`). Modelled in tools/blender/beasts/b_sealpup.py, packed by itself into pup.data.ts; here it is put with the other animals, and moved.
import { clamp } from '../core/math';
import { Rigged } from './beastmade';
import { BEASTS } from './beasts.data';
import { BEASTS as YOUNG } from './pup.data';
Object.assign(BEASTS, YOUNG);
const S = Math.sin, fr = (x: number) => x - Math.floor(x), ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** The lids lie under the eye and come out over it. */
function lids(b: Rigged, shut: number) { const o = b.meta.out as number[]; for (const [n, s] of [['k1', 1], ['k2', -1]] as const) { const j = b.j.get(n), r = b.rest.get(n), h = b.rest.get('head'); if (!j || !r || !h || (s < 0 && b.kind === 'puploaf')) continue; const d = shut * 0.0085; j.scale.setScalar(shut ? 1.07 : 0.7); j.position.set(r.x - h.x + s * o[0] * d, r.y - h.y + o[1] * d, r.z - h.z + o[2] * d); } }
/** Asleep: it breathes, slowly, and more in the middle than at the ends. Now and then a deep sigh, and a flipper that twitches. eye: 0 shut, 1 open, and then it holds its breath. */
export function loafMove(b: Rigged, t: number, eye = 0) {
  const c = fr(t / 23), sigh = ss(0, 0.05, c) * (1 - ss(0.07, 0.17, c)), q = (t * Math.PI * 2) / 3.6, br = (S(q) * 0.5 + 0.5) ** 1.4 * (1 - eye * 0.85), up = 1 + br * 0.035 + sigh * 0.05, J = (n: string) => b.j.get(n)!, tw = ss(0.42, 0.43, c) * (1 - ss(0.44, 0.47, c)) * S(t * 34) * (1 - eye);
  b.body.scale.set(1 + br * 0.012, up, 1 + br * 0.008); J('neck').rotation.set(-br * 0.03 - eye * 0.05, 0, 0); b.head.rotation.set(-br * 0.015 - eye * 0.04, eye * 0.05, eye * 0.07 + tw * 0.012); J('w1').rotation.set(0, 0, -br * 0.05 - sigh * 0.10 + tw * 0.10); J('rump').rotation.y = tw * 0.03; lids(b, eye > 0.5 ? 0 : 1);
}
/** Awake. sp: how fast it goes, in body lengths; side and up: where it looks; swim: 1 in the water; flat: 0 to 1, pressed down before a jump or after one; clap: 0 to 1, a rattle of the beak. */
export function pupMove(b: Rigged, t: number, o: { sp?: number; side?: number; up?: number; swim?: number; flat?: number; clap?: number } = {}) {
  const { sp = 0, side = 0, up = 0, swim = 0, flat = 0, clap = 0 } = o, J = (n: string) => b.j.get(n)!, m = clamp(sp / 0.5) * (1 - swim), P = t * Math.PI * 2 * 1.9, idle = 1 - m, n = Math.floor(t / 1.7), rnd = fr(S(n * 91.7) * 4321.1), k = ss(0, 0.09, fr(t / 1.7)), was = fr(S((n - 1) * 91.7) * 4321.1), tilt = ((was + (rnd - was) * k) * 2 - 1) * 0.30 * idle; // a bird's head: it is at once where it wants to be
  const lift = Math.max(0, S(P)) * 0.055 * m; b.body.position.y = b.y0 + lift - flat * 0.05; b.body.rotation.set(-S(P) * 0.20 * m + flat * 0.12 - swim * 0.10, S(P * 0.5) * 0.05 * m, S(P * 0.5) * 0.10 * m); b.body.scale.set(1 + flat * 0.10 + S(t * 2.1) * 0.008, 1 - flat * 0.16 + S(t * 2.1) * 0.014, 1 + flat * 0.06); J('rump').rotation.set(S(P - 1) * 0.22 * m, S(t * 1.3) * 0.05 * idle + swim * S(t * 5) * 0.18, 0); J('ta').rotation.set(S(P - 1.9) * 0.35 * m, S(t * 2.3) * 0.12 + swim * S(t * 5 - 0.8) * 0.30, 0);
  for (const [w, s] of [['w1', 1], ['w2', -1]] as const) J(w).rotation.set(0, s * (S(P + 0.5) * 0.55 * m), s * (-Math.max(0, S(P)) * 0.55 * m - swim * (0.25 + S(t * 4.2) * 0.30) + flat * 0.2 + Math.max(0, S(t * 0.9)) ** 12 * S(t * 26) * 0.35 * idle)); // now and then it shakes a flipper that it is not used to
  b.neck.rotation.set(-up * 0.35 + S(P + 0.6) * 0.14 * m - swim * 0.12 + S(t * 2.1) * 0.012, side * 0.45, 0); b.head.rotation.set(-up * 0.55 + S(P + 0.2) * 0.10 * m + clap * S(t * 46) * 0.06, side * 0.55, tilt * 0.9); lids(b, fr(t / 3.1 + 0.2 * S(n)) < 0.035 ? 1 : 0);
}
