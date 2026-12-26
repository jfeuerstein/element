import * as THREE from 'three';
import { TOP, type Bucket } from '../../../game/bucket';
import type { Draw, Hand } from '../../../models/moves';
import { BEHIND, DECK, ease, facing, G0, HEAD, mix, step, V, way } from './bellway';
/** What a body does in the hour of the bell: at the rope, on the stair with the bucket on one arm, at the head of the channel, and asleep. Everything is set out in the tower (bellway.ts), where the rope, the rail and the steps are, and only at the end told from where the body stands: so a foot stays on its step and a hand on the rail, whoever it belongs to. */
type P3 = THREE.Vector3;
export interface Stand {
  /** the ground under the hips, and which way they look */ p: P3; yaw: number; /** how far the hips are up, as a share of standing */ h: number; /** forward, and to the right (radians) */ tilt: number; side?: number; /** round to the left, the shoulders before the hips */ twist?: number; /** the head: down, and to the left */ nod?: number; look?: number; /** the hips ahead of the feet, metres */ by?: number;
  /** left, right: where the foot is, which way its heel goes, and whether it carries */ feet: [Foot3, Foot3]; /** left, right: a place, or how it hangs */ hands: [P3 | Hand, P3 | Hand]; /** where the bucket is that he carries: his coat keeps clear of it */ pail?: P3;
}
export interface Foot3 { p: P3; heel?: number; on: boolean; out?: number }
const fwd = (yaw: number) => V(Math.sin(yaw), 0, Math.cos(yaw)), lft = (yaw: number) => V(Math.cos(yaw), 0, -Math.sin(yaw));
/** One drawing for one body of this size. */
export function draw(q: Stand, size: number): Draw {
  const f = fwd(q.yaw), l = lft(q.yaw), into = (v: P3): [number, number, number] => { const d = v.clone().sub(q.p); return [d.dot(l) / size, d.y / size, d.dot(f) / size]; }, S = -(q.side ?? 0), hand = (v: P3 | Hand, s: number): Hand => (v instanceof THREE.Vector3 ? { at: [0, -0.9, 0.1], to: into(v), el: [s * 0.8, -0.7, -0.35], fist: 1 } : v), foot = (o: Foot3, s: number) => { const [x, y, z] = into(o.p); return { at: [x, z] as [number, number], y: Math.abs(y) < 1e-4 ? 1e-4 : y, heel: o.heel ?? 0, yaw: o.out ?? s * 0.12, knee: s * 0.12, on: o.on }; };
  return { h: q.h, by: [S * -0.12, (q.by ?? 0) - 0.16 * Math.sin(q.tilt)], hip: [0, 0.42 * q.tilt, 0.35 * S], chest: [q.twist ?? 0, q.tilt, S], head: [q.look ?? 0, 0.4 * q.tilt + (q.nod ?? 0), 0.2 * S], L: hand(q.hands[0], 1), R: hand(q.hands[1], -1), l: foot(q.feet[0], 1), r: foot(q.feet[1], -1), sk: 0.12 + 0.1 * q.tilt, pail: q.pail && [...into(q.pail), 0.225 / size] };
}
/** Two feet that stay where they are put down, until the body has gone on: for everything but the stair, where each step is known. */
export class Tread {
  at = [V(), V()]; private from = [V(), V()]; private up = [0, 0]; private first = true; private was = V(); /** a foot has just come down */ down = false;
  /** `side` how far apart, `stride` how far one lets it get */
  step(dt: number, p: P3, yaw: number, stride = 0.26, split = 0.12): [Foot3, Foot3] {
    const f = fwd(yaw), l = lft(yaw), v = this.first ? V() : p.clone().sub(this.was).multiplyScalar(1 / Math.max(dt, 1e-3)); this.was.copy(p); v.y = 0; if (v.length() > 4) v.set(0, 0, 0); this.down = false;
    const home = (i: number) => p.clone().addScaledVector(l, i ? -0.11 : 0.11).addScaledVector(f, i ? -split : split);
    for (const i of [0, 1]) { const to = home(i).addScaledVector(v, 0.2); if (this.first || this.at[i].distanceTo(p) > 1.3) { this.at[i].copy(to); this.up[i] = 0; continue; } if (this.up[i] > 0) { this.up[i] = Math.max(0, this.up[i] - dt / 0.28); this.at[i].lerpVectors(to, this.from[i], ease(this.up[i])); if (!this.up[i]) this.down = true; } else if (this.at[i].distanceTo(home(i)) > stride && this.up[1 - i] < 0.3 && this.at[i].distanceTo(home(i)) >= this.at[1 - i].distanceTo(home(1 - i)) - 0.05) { this.from[i].copy(this.at[i]); this.up[i] = 1; } }
    this.first = false; return [0, 1].map(i => { const u = this.up[i], d = this.at[i].clone().sub(p).dot(f), q = this.at[i].clone(); q.y = p.y + 0.1 * Math.sin(u * Math.PI); return { p: q, on: u === 0, heel: u ? 0.35 * Math.sin(u * Math.PI) : Math.max(0, -d - 0.2) * 1.2 }; }) as [Foot3, Foot3];
  }
  fresh() { this.first = true; }
}
export const HANG = (s: number, z = 0.12): Hand => ({ at: [s * 0.16, -0.93, z], el: [s * 0.8, -0.3, -0.6], fist: 0.45 });

/** Where he is on the stair: the middle under him, which way he goes, what is to his right, and how far he keeps to that side. The rail and the open are on his right, the bell and the bucket on his left; only past the man who sleeps there he changes over. */
export function track(s: number) { const a = facing(s), r = lft(a).negate(), past = ease((s - 12.6) / 1.6) * (1 - ease((s - 17.4) / 1.6)), by = mix(s < 11 ? 0 : 0.3 * ease((s - 11) / 1.5), -0.34, past); return { c: way(s).addScaledVector(r, by), a, r, by, past }; }
/** On the stair with the bucket. The rear foot goes from the step below to the one above while the hips rise over the one that stays. */
export function climb(H: Bucket, free: (s: number) => boolean): Stand {
  const n = H.round, s = H.s, a = Math.min(TOP - 1, Math.floor(s)), u = Math.min(1, s - a), o = track(s + BEHIND), put = (k: number, e: number) => step(k).addScaledVector(o.r, e * 0.1 + o.by), odd = a % 2 === 1, e = odd ? 1 : -1, stay = put(a, e), last = put(a - 1, -e), next = put(a + 1, -e), w = ease(Math.min(1, u * 1.08)), go = last.clone().lerp(next, w); go.y = mix(last.y, next.y, ease(Math.min(1, u * 1.45))) + 0.11 * Math.sin(Math.min(1, u * 1.08) * Math.PI);
  /* standing still in the middle of a step: both feet come down */ const p = o.c.clone(); p.y = mix(step(a - 1).y, step(a).y, ease(u / 0.85)); if (a === 0) p.y = 0;
  const lift: Foot3 = { p: go, on: u < 0.02 || u > 0.97, heel: u < 0.3 ? 0.55 * (1 - u / 0.3) : u > 0.6 ? -0.2 * Math.sin(((u - 0.6) / 0.4) * Math.PI) : 0 }, hold: Foot3 = { p: stay, on: true, heel: 0.55 * ease((u - 0.72) / 0.28) };
  const rail = free(s) ? ease((s - 12.5) / 1.5) * (1 - o.past) : 0, f = fwd(o.a), loose = p.clone().addScaledVector(o.r, 0.4).addScaledVector(f, 0.12 + 0.12 * Math.sin((s - 0.5) * Math.PI)).add(V(0, 0.8 + 0.04 * n, 0)), held = way(s - 0.12).addScaledVector(o.r, 0.84).add(V(0, 1.09, 0));
  return { p, yaw: o.a, h: 0.93 - 0.022 * n, tilt: 0.12 + 0.09 * n + 0.04 * H.lean - 0.1 * H.swing, side: 0.15 + 0.05 * n /* leaning away from what he carries */, twist: 0.08 * Math.sin(s * Math.PI), nod: 0.04 + 0.1 * n, feet: odd ? [lift, hold] : [hold, lift], hands: [{ at: [0.42, -0.9, 0.1 + 0.34 * H.swing], el: [0.8, -0.3, -0.6], fist: 1 }, loose.lerp(held, rail)] };
}
/** The rope he has in his hands: from the wheel to the upper hand, to the lower one, and down. */
export const GRIP = { up: V(1.5, 1.36, 0.05), low: V(1.46, 1.08, -0.05) };
/** At the hole, looking down after it. `brake`: 0 open hands and leaning over, 1 shut and leaning back. */
export function atRope(H: Bucket, dt: number, T: Tread): Stand { const b = H.phase === 'down' ? H.lean : H.phase === 'start' ? 1 - H.open : 0.35, p = V(1.02 - 0.12 * b, 0, 0.02), yaw = Math.PI / 2, off = 0.05 * (1 - b); return { p, yaw, h: 0.95 - 0.07 * b, tilt: 0.3 - 0.42 * b, nod: 0.42 + 0.18 * b, by: -0.1 * b, feet: T.step(dt, p, yaw, 0.2, 0.16), hands: [GRIP.up.clone().add(V(off, 0.05 * b, off)), GRIP.low.clone().add(V(off, 0.05 * b, -off))] }; }
/** Away from the wheel with the rope over his left shoulder, and back for the next pull. `x`: how far he is. */
export function pull(H: Bucket, dt: number, T: Tread, x: number): Stand { const L = H.lean, p = V(x, 0, 0), yaw = -Math.PI / 2; return { p, yaw, h: 0.94 - 0.1 * L, tilt: 0.1 + 0.6 * L, nod: 0.14 * L, feet: T.step(dt, p, yaw, 0.24), hands: [{ at: [-0.26, mix(-0.4, -0.5, L), mix(0.5, 0.42, L)], el: [1, -0.8, -0.1], fist: 1 }, { at: [0.36, mix(-0.6, -0.64, L), mix(0.4, 0.34, L)], el: [-1, -0.7, -0.2], fist: 1 }] }; }
/** He turns round and takes it off the hook. */
export function take(H: Bucket, dt: number, T: Tread, pail: P3): Stand { const u = ease(H.pt), p = V(1.1, 0, mix(0, -0.12, u)), yaw = -Math.PI / 2 - Math.PI * u; return { p, yaw, h: 0.94 - 0.1 * Math.sin(u * Math.PI), tilt: 0.12 + 0.35 * Math.sin(u * Math.PI), nod: 0.2, feet: T.step(dt, p, yaw, 0.2), hands: u > 0.45 ? [pail.clone().add(V(0, 0.4, 0)), HANG(-1)] : [HANG(1), HANG(-1)] }; }
/** Where he stands to tip it, on the two low steps. */ export const RIM = V(6.86, DECK + 0.5, 7.28);
/** At the head of the channel, and over. `mid`: the middle of the bucket. */
export function tip(H: Bucket, dt: number, T: Tread): { q: Stand; mid: P3; yaw: number; lie: number } {
  const on = H.phase === 'tip', u = on ? ease(H.pt / 0.7) : 1 - ease(H.pt / 0.6), p = way(TOP + BEHIND).lerp(RIM, on ? ease(H.pt / 0.6) : 1), yaw = Math.atan2(HEAD.x - RIM.x, HEAD.z - RIM.z), f = fwd(yaw), l = lft(yaw), lie = Math.min(1.75, H.tilt * 1.75), mid = p.clone().addScaledVector(f, 0.46).add(V(0, mix(0.62, 1.3, u) + 0.1 * H.tilt, 0)), rest = HEAD.clone().add(V(0.1, 0.2, 0.12));
  return { mid, yaw, lie, q: { p, yaw, h: 0.95, tilt: 0.02 + 0.1 * u + 0.14 * H.tilt + (H.phase === 'hang' ? 0.2 * H.lean : 0), nod: H.phase === 'hang' ? -0.3 : 0.16, feet: T.step(dt, p, yaw, 0.2, 0.1), hands: on ? [mid.clone().addScaledVector(l, 0.2), mid.clone().addScaledVector(l, -0.2).add(V(0, -0.08, 0))] : [rest.clone().addScaledVector(l, 0.24), rest.clone().addScaledVector(l, -0.24)] } };
}
/** Sitting on the k-th step, looking down the stair; `off` metres to the open side. `gone` 0 awake, 1 fast asleep. */
export function sits(k: number, off: number, gone: number, t: number): Stand { const yaw = facing(k) + Math.PI, f = fwd(yaw), l = lft(yaw), low = step(k - 1).addScaledVector(l, off).addScaledVector(f, -0.24), b = Math.sin(t * 1.25), seat = 0.33, up = step(k).y - low.y; return { p: low, yaw, h: seat + 0.004 * b, by: -0.42, tilt: 0.16 + 0.34 * gone + 0.02 * b, side: 0.22 * gone, nod: 0.05 + 0.5 * gone + 0.03 * b, look: 0.25 * gone, feet: [{ p: low.clone().addScaledVector(l, 0.14).addScaledVector(f, 0.12), on: false }, { p: low.clone().addScaledVector(l, -0.13).addScaledVector(f, 0.02), on: false }], hands: [low.clone().addScaledVector(l, 0.13).addScaledVector(f, 0.05).add(V(0, up + 0.32 - 0.05 * gone, 0)), low.clone().addScaledVector(l, -0.1).addScaledVector(f, 0.02).add(V(0, up + 0.33 - 0.12 * gone, 0))] }; }
/** Gant, before the first round: he stands beside the rope with one hand on it, lets go, and shuts it again. Nothing is said. */
export function shows(H: Bucket, dt: number, T: Tread): Stand { const p = V(1.5, 0, -0.8), yaw = 0.12, on = H.pt < 2.3; return { p, yaw, h: 0.95, tilt: 0.14, nod: 0.25, feet: T.step(dt, p, yaw, 0.2, 0.06), hands: [on ? V(1.62 + 0.06 * H.open, 1.6 + 0.04 * H.open, -0.06 - 0.12 * H.open) : HANG(1), HANG(-1)] }; }
/** Which step he falls asleep on, and how far to the open side. */ export const SLEEP = { k: G0, off: -0.45 } as const;
