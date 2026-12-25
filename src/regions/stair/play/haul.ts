import * as THREE from 'three';
import { damp } from '../../../core/math';
import type { Co, Game } from '../../../game/game';
import type { Event } from '../story';
import { barge, beside, MOOR, path } from '../places/gullet';
/** The haul up the gorge, as it is played until the real one is built (order M1d): one key, twenty seconds, three pictures. M1d puts its own in here; whoever calls it knows only this:
 * It begins with the loop over the player's shoulder, and it ends when the barge is up. Nothing of it is kept in between: whoever leaves in the middle finds the barge where it was. `say` shows what is overheard, under the picture. */
export interface Haul { say(e: Event): void }
const KNOCK = 1.7;
/** From where to where on the towpath, for how many seconds of pulling, and what one hears. The rope is so long that the barge lies far behind. */
const SHOT: { from: number; sec: number; ev: Event; eye(s: number): { p: THREE.Vector3; l: THREE.Vector3; f: number } }[] = [
  { from: 219, sec: 7, ev: 'rope_start', eye: s => look(s + 7.5, 2.4, 3.6, s - 3, -2, 3.3, 42) },
  { from: 306, sec: 7, ev: 'rope_bend', eye: s => look(s + 13, 4, 10, s - 9, -3, 2.6, 44) },
  { from: 742, sec: 6, ev: 'rope_done', eye: s => look(s - 9, 1, 5.4, s + 8, -2, 3, 46) },
];
const V = (q: { x: number; y: number; z: number }) => new THREE.Vector3(q.x, q.y, q.z);
const look = (s: number, off: number, up: number, s2: number, off2: number, up2: number, f: number) => ({ p: V(beside(s, off, up)), l: V(beside(s2, off2, up2)), f });
const DARK = '#1d1820';
export function* haul(g: Game, o: Haul): Co {
  const I = g.inp, ask = () => g.ui.say(`Hold ${I.label('fwd')}, and lean on the rope.`); g.ui.letterbox(true); let first = true, missed = false;
  for (const [n, q] of SHOT.entries()) {
    let s = q.from, t = 0, beat = 0, idle = 0, v = 0, last = g.w.time; const back = [44, 44, 40][n], set = () => { const w = path(s, -0.35); g.pl.place(w.x, w.y, w.z, w.ry); g.pl.v.set(Math.sin(w.ry) * v, 0, Math.cos(w.ry) * v); barge.to(Math.max(MOOR[0], s - back)); };
    yield* g.cut(() => { g.seated = false; set(); g.cutCam = { ...q.eye(s), k: 1e3 }; if (g.s.ally) { const a = g.w.actors.by.get(g.s.ally); if (a) a.hide = true; } }, DARK);
    if (first) ask(); else o.say(q.ev);
    yield () => {
      const dt = Math.min(0.1, g.w.time - last); last = g.w.time; const on = I.down('fwd') || I.vy > 0.4; beat += dt;
      if (on) { t += dt; idle = 0; if (first) { first = false; o.say(q.ev); } } else idle += dt;
      /* everybody leans on the knock and breathes in between */ const lean = Math.max(0, Math.sin((beat / KNOCK) * Math.PI * 2)); v = damp(v, on ? 0.35 + 1.5 * lean : 0, 6, dt); s += v * dt; if (beat % KNOCK < dt) g.au.play('tick', g.pl.p.x, g.pl.p.y, g.pl.p.z, on ? 1.3 : 0.7);
      if (idle > 1.6 && !missed && !first) { missed = true; o.say('rope_miss'); } if (idle > 5) { idle = 0; ask(); }
      set(); const e = q.eye(s); g.cutCam = { ...e, k: 5 }; return t >= q.sec;
    };
    g.pl.v.set(0, 0, 0);
  }
  yield 1.2; g.ui.say('');
}
