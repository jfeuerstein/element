import type { Co, Game } from '../../../game/game';
import { FRAMES } from '../places/plan';
import { ease, mix, V } from './bellway';
/** The end of the second chapter: on the upper wall of the Sixth one looks up what is left of the city. Colour runs up from step to step, and before the last one it stops. */
const F6 = FRAMES[5], TOP = 132.8, at = (x: number, y: number, z: number) => { const [X, Z] = F6.out(x, z); return V(X, y, Z); };
/** In the middle of the wall, over the weir: here nothing stands before the six steps. */ export const LOOKOUT: [x: number, z: number, yaw: number, y: number] = [...F6.out(-20, -76.2), F6.ry + Math.PI, TOP];
/** When each of them gets its colour, in seconds, and with which bowl; the Twelfth gets none. */ const STEPS: [at: number, bowl: number][] = [[2.6, 0], [3.7, 5], [4.8, 1], [5.9, 2], [7.0, 3]], LONG = 11.5;
export function* wall(g: Game, o: { /** he has seen it */ done: () => void }): Co {
  const w = g.w, t0 = w.time, to = V(905, 168, -2360), low = at(-17.4, TOP + 2.2, -70.6), high = at(-15, TOP + 14, -30); let n = 0;
  const see = () => { const t = w.time - t0, k = ease((t - 1.6) / 8.2); g.cutCam = { p: low.clone().lerp(high, k), l: to.clone().setY(mix(158, 146, k)) /* he stays in the picture, small, at its lower edge */, f: mix(46, 41, k), k: 3.4 }; while (n < STEPS.length && t >= STEPS[n][0]) { const F = FRAMES[6 + n], [x, z] = F.out(0, 0); g.sv.reveal(x, z, F.b.wide * 0.6); if (!g.skip) g.au.play('bowl:' + STEPS[n][1], x, F.b.level, z, 0.7); n++; } return t; };
  g.skip = false; g.ui.letterbox(true); g.ui.hush(true);
  try { const go = g.homes.walk([LOOKOUT[0], LOOKOUT[1]], 1.7, LOOKOUT[2], TOP); for (let q = go.next(); !q.done; q = go.next()) { const a = q.value; const e = w.time + (typeof a === 'number' ? a : 0); yield () => { see(); return g.skip || (typeof a === 'number' ? w.time >= e : a()); }; if (g.skip) break; } yield () => see() > LONG || g.skip;
    if (g.skip) { g.pl.place(LOOKOUT[0], TOP + 0.02, LOOKOUT[1], LOOKOUT[2]); }
    yield* g.cut(() => { for (; n < STEPS.length; n++) { const F = FRAMES[6 + n], [x, z] = F.out(0, 0); g.sv.reveal(x, z, F.b.wide * 0.6); } g.cutCam = null; g.camSnap = 0; g.yaw = LOOKOUT[2] + Math.PI; g.pitch = 0.02; }, '#1d1820');
  } finally { g.skip = false; g.cutCam = null; g.ui.letterbox(false); g.ui.hush(false); o.done(); }
}
