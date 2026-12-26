// The few steps he takes by himself: up to a door, in, out again. He goes round in front of the steps before he goes up them, and whatever stands in the way (a jar, the side of the stair, somebody's basket) stops him for a moment at most: a walk that nobody can break off must end.
import { damp, wrapAngle } from '../core/math';
import type { Game } from './game';

/** Seconds he may push against something before he is let through. */
const PATIENCE = 0.15;
/** One call a frame, true when he is there. `y`: the floor he is on his way to; what is higher than that is not walked over. `pace` is told how fast he goes, 0 at the end. */
export function stroll(g: Game, stops: [number, number][], y: number, v: number, face: number | undefined, dt: () => number, pace: (v: number) => void): () => boolean {
  const p = g.pl; let i = 0, was = Infinity, went = 0, held = 0; p.ghost = false;
  return () => {
    const d = dt(), [tx, tz] = stops[i], x = tx - p.p.x, z = tz - p.p.z, L = Math.hypot(x, z), s = v * d, last = i === stops.length - 1;
    held = L > was - went * 0.35 ? held + d : 0; if (held > PATIENCE) p.ghost = true; was = L; went = Math.min(s, L);
    if (L <= s || L < 0.02) { p.p.x = tx; p.p.z = tz; if (last) { p.ghost = false; if (face !== undefined) p.yaw = face; pace(0); } else { i++; was = Infinity; } }
    else { p.p.x += (x / L) * s; p.p.z += (z / L) * s; p.yaw += wrapAngle((L > 0.25 || !last || face === undefined ? Math.atan2(x, z) : face) - p.yaw) * Math.min(1, d * 12); pace(v); }
    if (p.ghost) p.p.y = damp(p.p.y, g.w.ph.ground(p.p.x, p.p.z, y + 0.05, 0.2).y, 14, d); p.prev.copy(p.p); return last && !p.ghost && L <= Math.max(s, 0.02);
  };
}
/** The way to a place before a door, `x` across and `z` out from it: whoever stands beside the steps goes to the front first. */
export function front(from: [number, number], to: [number, number]): [number, number][] { const [x, z] = from; return Math.abs(x) > 0.45 && z < 1.55 && to[1] < 1.2 ? [[x * 0.45, 1.75], to] : [to]; }
