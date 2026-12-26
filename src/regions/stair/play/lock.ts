import * as THREE from 'three';
import type { Co, Game } from '../../../game/game';
import type { FirstLife } from '../places';
import { water } from '../places';
import { EYE, GATE, type Spot } from './where';
/** The lock of the First as it is worked: two presses of one key, the water goes, the water comes. The gates, the water and the boats are the real ones (places/first.ts); what takes long goes by in the dark. The real work with the windle comes with order M1d, which puts its own in here. */
export interface Lock {
  /** Whoever goes up: 0 onions, 1 chair, 2 sheets, or what lies there at night; nobody the first time. */ who: number | 'boat' | null; /** The water moves on by itself for as long as it takes, all in one moment. */ on(till: () => boolean): void;
  /** What is overheard: the windle was held the wrong way round, the gate opens. Only the first time. */ say(what: 'gate_upside' | 'gate_first'): void; /** the boat of the night goes to this place in the lock */ boat(to: 'in' | 'out'): void;
}
export const seen = ([p, l]: readonly [Spot, Spot], f = 46) => ({ p: new THREE.Vector3(p[0], p[3], p[1]), l: new THREE.Vector3(l[0], l[3], l[1]), f });
export function* lock(g: Game, L: FirstLife, o: Lock): Co {
  const key = g.inp.label('use'), C = () => water.chamber(1), DARK = '#1d1820', turn = (up: boolean) => { L.turn({ kind: 'lock', n: 1 }, up); }, [x, z, yaw, y] = GATE.stand;
  const press = function* (say: string): Co { yield 0.25; g.inp.flush(); g.ui.say(`${key}: ${say}`); let held = true; /* `tapped` is over before a scene looks */ yield () => { const d = g.inp.down('use'), hit = d && !held; held = d; return hit; }; g.ui.say(''); g.au.play('step-wood', x, y, z, 1.6); };
  const n = o.who, there = () => (n === null || n === 'boat' ? true : L.run.inside(n));
  yield* g.cut(() => { g.ui.letterbox(true); g.seated = false; g.pl.place(x, y + 0.05, z, yaw); g.cutCam = { ...seen(EYE.lock), k: 1e3 }; if (n === null) { turn(false); o.on(() => C().low > 0.98); } }, DARK);
  if (n === null) { yield* press('put the windle on.'); g.au.play('no'); o.say('gate_upside'); yield 2.4; yield* press('the other way round.'); turn(true); o.say('gate_first'); }
  else { yield* press('let the water out.'); turn(false); if (n !== 'boat') L.run.call(n); g.au.play('splash', x + 6, y - 6, z + 6, 1.2); yield 3.6; yield* g.cut(() => { o.on(() => C().low > 0.98 && there()); if (n === 'boat') o.boat('in'); }, DARK); yield* press('let it in again.'); turn(true); }
  g.au.play('splash', x + 6, y - 6, z, 1.2); yield 4.6;
  yield* g.cut(() => { o.on(() => C().high > 0.98); if (n === 'boat') o.boat('out'); }, DARK); yield n === null ? 2.6 : 4.4; g.ui.say(''); g.ui.letterbox(false);
}
