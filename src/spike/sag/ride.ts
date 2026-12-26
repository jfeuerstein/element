import { hand, pull, ROPE } from './rule';
import type { Rider } from './rope';
export type Done = 0 | 1 | -1;
/** One step of somebody on a rope. `wind`: steps along the line, from its first end to its second. Answers 1 at the second end, -1 at the first. The block runs by itself; hands take over where it has come to a stand, and only while he pushes. */
export function go(r: Rider, dt: number, wind: number, kick?: (what: 'turn' | 'grip' | 'hand') => void): Done {
  const l = r.line, L = l.L, s = (r.s = l.slope(r)), c = 1 / Math.hypot(1, s), w = wind * ROPE.wind * (r.coat ? ROPE.coat : 1), v0 = r.v; r.t += dt; if (r.w < r.kg) r.w = Math.min(r.kg, r.w + r.kg * dt / 0.3);
  let v = v0; if (Math.abs(v) < 0.02 && Math.abs(s + w) <= ROPE.roll) v = 0; else { v = v0 + pull(s, v0 || s + w, r.w, wind, r.coat) * dt; if (v0 && v * v0 < 0 && Math.abs(s + w) <= ROPE.roll) v = 0; }
  if (r.brake) { const b = 9 * dt; v = Math.abs(v) <= b + 0.06 ? 0 : v - Math.sign(v) * b; }
  if (r.turned < 0 && r.t > 0.5 && (Math.abs(v) < 0.05 || v * v0 < 0)) { r.turned = r.x; kick?.('turn'); }
  const d = r.push; if (d && !r.brake) { const f = hand(s * d); if (!r.hand && v * d < 0.06) { if (r.grip <= 0) kick?.('grip'); r.grip += dt; v = v * d < -0.06 ? v + d * 14 * dt : 0; if (r.grip > 0.3) r.hand = true; } if (r.hand) { if (v * d > f + 0.05) { r.hand = false; r.grip = 0; } else { v = d * f; if ((r.steps += f * dt) > 0.62) { r.steps = 0; kick?.('hand'); } } } } else { r.hand = false; r.grip = 0; }
  v = Math.max(-ROPE.top, Math.min(ROPE.top, v)); r.v = v; r.top = Math.max(r.top, Math.abs(v)); r.x += v * c * dt; if (v) l.drawn = false; if (r.w < r.kg) l.drawn = false;
  const a = (v - v0) / dt; r.av += (-10.2 * Math.sin(r.a) - Math.max(-26, Math.min(26, a)) * 0.42 * Math.cos(r.a) - r.av * 2.1) * dt; r.a = Math.max(-1.1, Math.min(1.1, r.a + r.av * dt));
  return r.x >= L - 0.6 && v > 0 ? 1 : r.x <= 0.6 && v < 0 ? -1 : 0;
}
/** Nobody goes through anybody: who comes from behind stops against the one in front, and they go on as one weight. */
export function bump(on: Rider[], gap = 1.1) { if (on.length < 2) return; for (const a of on) for (const b of on) { const d = b.x - a.x; if (a === b || d < 0 || d >= gap || (d === 0 && on.indexOf(a) > on.indexOf(b))) continue; const m = (gap - d) / 2; a.x -= m; b.x += m; if (a.v > b.v) { const v = (a.v * a.kg + b.v * b.kg) / (a.kg + b.kg); a.v = b.v = v; } } }
