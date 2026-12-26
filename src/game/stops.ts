// Places where somebody who walks along wants to stop. Each of them can only be reached with what that companion can do, and there they say something they say nowhere else. After three of them they do more than before (`Gifts.more`).
import { NEAR } from '../data/near';
import type { Look } from '../data/near.types';
import type { TC } from '../data/tales';
import type { Talk } from '../data/story';
import type { Game } from './game';
import { FINDS } from '../models/finds';
import { putter } from './tales/put';
import type { Col } from '../world/physics';
interface Use { x: number; y: number; z: number; r: number; label: string; fn: () => void; pri?: number }
export class Stops {
  private L: (Look & { y: number })[] | null = null; private t = 0; private hinted = '';
  constructor(private g: Game) {}
  /** Where they are, with the height they lie at. */
  get all() { return (this.L ??= NEAR.map(n => ({ ...n, y: n.y ?? this.g.w.ph.ground(n.at[0], n.at[1], 400, 0.35, false).y }))); }
  /** Sets down what lies there. */
  build() { const w = this.g.w, { put } = putter(w.sc); for (const n of this.all) { if (n.id === 'hull') continue; /* there one only looks */ const m = put(FINDS[n.id]), a = n.yaw ?? 0; m.position.set(n.at[0], n.y, n.at[1]); m.rotation.y = a; if (n.id === 'nowhere') w.ph.add({ x: n.at[0], z: n.at[1], y0: n.y - 1, y1: n.y + 0.1, ramp: n.y + 1.88, hw: 0.88, hd: 2.05, s: -Math.sin(a), c: -Math.cos(a), surf: 'stone' } as Col); } }
  done(id: string) { return !!this.g.s.flags['near_' + id]; }
  /** What is still to be found with whoever walks along. */
  left() { const a = this.g.s.ally; return a ? this.all.filter(n => n.who === a && !this.done(n.id)) : []; }
  uses(U: Use[]) {
    const g = this.g, p = g.pl.p, s = g.s; if (!s.flags.open) return; for (const n of this.all) { if (this.done(n.id) || Math.hypot(n.at[0] - p.x, n.at[1] - p.z) > (n.r ?? 3)) continue; const mine = s.ally === n.who; if (!mine && s.flags['need_' + n.id]) continue;
      U.push({ x: n.at[0], y: n.y, z: n.at[1], r: n.r ?? 3, label: n.label, pri: 2, fn: () => mine ? this.stop(n) : g.talk('you', function* () { yield '*' + n.need; s.flags['need_' + n.id] = 1; }) }); }
  }
  private stop(n: Look) {
    const g = this.g, s = g.s; g.talk(n.who, (c => n.say(c as TC)) as Talk, () => { s.flags['near_' + n.id] = 1; const k = Number(s.flags['near_' + n.who] ?? 0) + 1; s.flags['near_' + n.who] = k; g.upgrades(); g.grown(n.who, k); g.save(); });
  }
  /** Passing one of them by, one is told so once. */
  step(dt: number) { if ((this.t -= dt) > 0) return; this.t = 0.5; const g = this.g, p = g.pl.p; if (g.state !== 'play' || g.fight || g.tales.on || !g.s.flags.open) return; for (const n of this.left()) { const d = Math.hypot(n.at[0] - p.x, n.at[1] - p.z); if (d < 55 && d > 8 && this.hinted !== n.id && !g.s.flags['told_' + n.id]) { this.hinted = n.id; g.s.flags['told_' + n.id] = 1; g.say1(n.who, 'stop'); return; } } }
}
