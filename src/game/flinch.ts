import type { Actor } from './actors';
import { BRACE_T } from '../models/struck';

/** Somebody who is no fighter and is hit all the same: both arms come up before the face, they stay behind them for a moment, then look for whoever did it. Nobody is hurt and nobody falls. */
const HOLD = 0.34, LOOK = 2.2; // seconds behind the arms, and how long they look round afterwards
export interface Fright { t: number; mood: number; still: boolean }
export function startle(a: Actor, v: { x: number; z: number }) {
  const r = a.rig; if (!r) return; const p = a.who.pose ?? '', still = p.startsWith('sit') || p === 'cheer' || !!a.cast; if (!a.fright) a.fright = { t: 0, mood: r.face.mood, still }; a.fright.t = 0; r.face.mood = 6; if (still) return;
  const l = Math.hypot(v.x, v.z) || 1; a.aim = { x: a.x - (v.x / l) * 9, z: a.z - (v.z / l) * 9 }; a.speed = 0;
}
/** Seconds of the guard still to go (`Pose.brace`), 0 once the arms are down. */
export function fright(a: Actor, dt: number): number {
  const f = a.fright, r = a.rig; if (!f || !r) return 0; f.t += dt; const up = HOLD + BRACE_T * 0.72; if (f.t > up && r.face.mood === 6) r.face.mood = 2;
  if (f.t > up + LOOK) { r.face.mood = f.mood; a.fright = undefined; if (!f.still) a.aim = null; return 0; } return f.still || f.t > up ? 0 : Math.max(0.01, BRACE_T + HOLD - f.t);
}
