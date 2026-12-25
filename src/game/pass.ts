// Time goes by where one sits. One for all of them: the tales, the proofs, whoever needs an hour to be over (docs/world/tales.md, section 4).
// Nothing is skipped: the sea, the sun, the shadows and the clouds run, and whoever sits there sits there. It ends a few seconds before the hour that was asked for, so that what was waited for is seen.
import * as THREE from 'three';
import { clamp, smooth } from '../core/math';
import { turns } from './rules';
import type { Co, Game } from './game';

export interface View { p: THREE.Vector3; l: THREE.Vector3; f: number }
/** A place to sit. `yaw`: which way one looks from there. */
export interface Seat { x: number; z: number; y?: number; yaw?: number; /** how near one has to be */ r?: number; label?: string; when?: () => boolean; /** from where it is seen, first and last; without it from behind the shoulder */ view?: () => [View, View?] }
export interface Sit {
  /** Until this hour of the day. */ to: number; /** and so many days later: those go by in the dark, and the last six hours are seen */ days?: number; /** Without it one sits down where one stands. */ at?: Seat; /** Seconds, if not the usual. */ sec?: number;
  /** Comes true: it is over at once. */ till?: () => boolean; /** At the end, before anything else moves. */ also?: () => void; /** What comes next is seen from there as well. Without it one gets the camera back, and still sits until the next step. */ stay?: boolean;
}
/** How early it stops, in hours: three seconds. */
export const EARLY = 0.05;
/** The hour until which one sits "until the water turns". */
export const turning = (hour: number) => (turns(hour + EARLY) - EARLY + 24) % 24;
/** A long wait takes longer, but not much: two hours are three seconds, twelve are six. */
export const seconds = (hours: number) => clamp(1.4 + 1.35 * Math.sqrt(hours), 2.2, 6.2);

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** From behind whoever sits there, and slowly round them: nearly where the player's own camera is, so that nothing jumps when one gets it back. Never through a wall. */
function behind(g: Game, yaw: number): [View, View] {
  const p = g.pl.p, ph = g.w.ph, from = (a: number, d: number, h: number): View => { const x = -Math.sin(yaw + a), z = -Math.cos(yaw + a), y = p.y + 1, dy = (h - 1) / d, L = Math.hypot(1, dy), r = Math.max(0.9, ph.ray(p.x, y, p.z, x / L, dy / L, z / L, d * L, 0.2) / L - 0.25), q = V(p.x + x * r, y + dy * r, p.z + z * r); q.y = Math.max(q.y, g.w.t.height(q.x, q.z) + 0.4, g.w.level(q.x, q.z) + 0.4); return { p: q, l: V(p.x + Math.sin(yaw) * 9, p.y + 1.5, p.z + Math.cos(yaw) * 9), f: 46 }; };
  return [from(0.2, 4.9, 2.0), from(-0.12, 5.3, 2.2)];
}
export function* sit(g: Game, o: Sit): Co {
  const w = g.w, p = g.pl, s = o.at, dark = '#1d1820'; g.skip = false; g.ui.letterbox(true);
  const down = () => { if (s) put(g, s); g.seated = true; if (o.days) { g.s.day += o.days; w.hour = (o.to - 6 + 24) % 24; } };
  /* a step or two is taken on the way down; from further off, or to another day, it is a cut */ const cut = !!o.days || !!s?.view || (!!s && Math.hypot(s.x - p.p.x, s.z - p.p.z) > 1.3); let a!: View, b!: View; const see = () => { const [v, u = v] = s?.view?.() ?? behind(g, p.yaw); a = v; b = u; if (cut) g.cutCam = { ...a, k: 1e3 }; };
  if (cut) yield* g.cut(() => { down(); see(); }, dark); else { down(); see(); }
  const h0 = w.hour, left = ((o.to - h0) % 24 + 24) % 24, long = left > 23.9 ? 0 : left /* it is that late already */, day0 = g.s.day, sec = o.sec ?? (long ? seconds(long) : 1), at = (k: number) => { const h = h0 + long * k; w.hour = h % 24; g.s.day = day0 + Math.floor(h / 24); }; let t = 0, last = w.time, end = false;
  if (g.set.reduced) /* who wants a quiet picture gets a dark one */ yield* g.cut(() => { at(1); t = sec; }, dark);
  yield () => {
    const dt = w.time - last; last = w.time; t += dt * (g.skip ? 4 : 1); const k = clamp(t / sec); at(smooth(0, 1, k)); g.cutCam = { p: a.p.clone().lerp(b.p, k), l: a.l.clone().lerp(b.l, k), f: a.f + (b.f - a.f) * k, k: cut ? 60 : 5 };
    if (o.till?.()) end = true; return end || k >= 1;
  };
  p.stamina = p.maxStamina; o.also?.(); g.skip = false; if (!o.stay) { g.cutCam = null; g.camSnap = 0.8; g.ui.letterbox(false); g.yaw = p.yaw + Math.PI; g.pitch = -0.06; }
}
function put(g: Game, s: Seat) { const y = g.w.ph.ground(s.x, s.z, s.y ?? g.w.t.height(s.x, s.z) + 1.5, 1).y; g.pl.place(s.x, y + 0.05, s.z, s.yaw ?? g.pl.yaw); }
/** The label at each seat, for whoever has some: `rest` is what happens then. */
export function seats(g: Game, list: Seat[], out: { x: number; y: number; z: number; r: number; label: string; fn: () => void; pri?: number }[], rest: (s: Seat) => void) {
  const p = g.pl.p; for (const s of list) { const r = s.r ?? 2.2; if (Math.hypot(s.x - p.x, s.z - p.z) > r || g.pl.mode !== 'ground' || s.when?.() === false) continue; out.push({ x: s.x, y: s.y ?? g.w.ph.ground(s.x, s.z, p.y + 1).y, z: s.z, r, label: s.label ?? 'Sit until the water turns', fn: () => rest(s) }); }
}
