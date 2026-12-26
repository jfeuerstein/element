import * as THREE from 'three';
import { clamp, lerp } from '../core/math';
import type { V3 } from './sdf';
import { BEARING, child, none, type Bearing } from './bearing';
import { bend, hh, limb, mh, turn, type Draw, type Hand } from './moves';

/** How a body gets about on its feet. Two things are kept apart here. A foot that carries weight belongs to the ground: it is held where it came down, every frame, and rolls from heel to toe over that spot. Everything else is drawn, fourteen pictures a second, over whatever the feet are doing. */
interface Body { root: THREE.Object3D; hips: THREE.Object3D; lL: THREE.Object3D; lR: THREE.Object3D; sL: THREE.Object3D; sR: THREE.Object3D; tL: THREE.Object3D; tR: THREE.Object3D; hy: number; spot: Float32Array; dim: { pts?: [number, number][] } }
interface Sole { /** carrying weight */ on: boolean; /** how far through the air */ u: number; /** in the figure's own frame, as if the foot stood flat: across, ahead, turned out */ x: number; z: number; yaw: number; /** where in the round it let go */ off: number; /** the ankle as it is now, how high the sole is, and how far the heel is up */ ax: number; az: number; y: number; p: number; /** the ankle, height and heel as it let go */ fx: number; fz: number; fy: number; fp: number; fa: number; /** a step while standing: how far through it is */ st: number; /** the ankle, the turn of the foot and its heading as they were last drawn */ a: THREE.Vector3; q: THREE.Quaternion; d: number }
export interface Feet { on: boolean; s: [Sole, Sole]; /** where in the round the left foot is; 0 is when it comes down */ ph: number; v: number; push: number; brake: number; bank: number; /** the part of a round that a foot is down */ duty: number; /** how far the hips give way for a leg that is too short */ low: number; /** the height of the hips in the last drawing, before they give way: between two drawings the body stays as it was, so it may not be let down twice */ base: number; /** how long ago that drawing was */ since: number; /** where the next foot comes down, and how far its heel is up */ to: number; p0: number; /** the figure as it was in the last frame */ px: number; pz: number; py: number; /** the fastest it went a moment ago, and what is left of a stop */ top: number; stop: number; /** which foot leads: 1 left, -1 right */ lead: number; H: number[] | null; /** where the pose would have each ankle, how the foot is turned there, and its heading */ home: { p: THREE.Vector3; q: THREE.Quaternion; yaw: number; /** how far the toe carries the ankle on when the heel is up */ e: number; /** how high over the floor the pose holds the sole */ off: number }[] }
const sole = (): Sole => ({ on: false, u: 0, x: 0, z: 0, yaw: 0, off: 0, ax: 0, az: 0, y: 0, p: 0, fx: 0, fz: 0, fy: 0, fp: 0, fa: 0, st: 0, a: new THREE.Vector3(), q: new THREE.Quaternion(), d: 0 });
export const feet = (): Feet => ({ on: false, s: [sole(), sole()], ph: 0, v: 0, push: 0, brake: 0, bank: 0, duty: 0.6, low: 0, base: 0, since: 9, to: 0, p0: 0, px: 0, pz: 0, py: 0, top: 0, stop: 0, lead: 1, H: null, home: [] });

// ───────── the measures of a step, by speed
const AT = [0, 1.2, 2.4, 6.4, 9.6];
const by = (v: number, t: number[], A = AT) => { let i = 0; while (i < A.length - 2 && v > A[i + 1]) i++; return lerp(t[i], t[i + 1], clamp((v - A[i]) / (A[i + 1] - A[i]))); };
/** The step has a corner between a walk and a run, so its own measures sit closer together there. LEGS: how much ground goes by under one planted foot, in lengths of the leg. How long the foot stays down follows from it: held longer than that, the leg runs out and drags the hips down, and they jump when it lets go. SHARE: how much of that ground lies ahead of the hip when the foot comes down. */
const PACE = [0, 1.2, 2.1, 2.9, 6.4, 9.6], CAD = [0.85, 0.98, 1.27, 1.4, 1.68, 2.06], LEGS = [0.98, 0.98, 1.08, 0.94, 1.0, 1.0], SHARE = [0.45, 0.45, 0.42, 0.33, 0.27, 0.28], HEEL = [-0.08, -0.24, -0.3, -0.05, 0.14], TOE = [0.45, 0.8, 1.0, 1.12, 1.2], FLAT = [0.56, 0.62, 0.56, 0.38, 0.3];
/** A child at a jog reaches further for the size of its legs, and stays on the ground longer. */
const SMALL = [0, 0, 0.4, 0.6, 0.5, 0];
/** Rounds a second. A short pair of legs goes round faster. */
export const cadence = (v: number, k: number) => by(v / k, CAD, PACE) / Math.sqrt(k);
/** The part of a round that a foot is down, for a leg this long. z is the size of the whole figure, 1 a grown-up. */
const down = (v: number, k: number, leg: number, z: number) => clamp((by(v / k, LEGS, PACE) * (1 + clamp(1 - z) * by(v / k, SMALL, PACE)) * leg * cadence(v, k)) / Math.max(v, 0.05), 0.12, 0.66);
/** From one footfall to the next, in metres. */
export const stepLen = (v: number) => v / cadence(v, 1) / 2;
const cyc = (x: number) => x - Math.floor(x), C = Math.cos, S = Math.sin, W2 = Math.PI * 2, ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };

/** Height of the ankle over the floor with the heel raised by p, and how far it has rolled ahead of where it stood flat: a shoe rolls over its sole without slipping. */
export const up = (pts: [number, number][], p: number) => { let h = -9; for (const [y, z] of pts) h = Math.max(h, z * S(p) - y * C(p)); return h; };
function roll(g: Feet, pts: [number, number][], p: number) { const N = 32, A = -0.6, B = 1.4; if (!g.H) { const H = (g.H = [0]), d = (B - A) / N; for (let i = 0; i < N; i++) H.push(H[i] + up(pts, A + (i + 0.5) * d) * d); const z = -A / d, j = Math.floor(z), h0 = lerp(H[j], H[j + 1], z - j); for (let i = 0; i <= N; i++) H[i] -= h0; } const x = clamp((p - A) / (B - A)) * N, i = Math.min(N - 1, Math.floor(x)); return lerp(g.H[i], g.H[i + 1], x - i); }

// ───────── the swing of the leg: when, how far ahead, how high the sole is, how far the heel is up, how far out
type Way5 = [number, number, number, number, number]; const SWING: Way5[][] = [
  [[0.28, -0.34, 0.09, 0.85, 0.012], [0.52, -0.02, 0.07, 0.35, 0.02], [0.78, 0.29, 0.05, -0.14, 0.008]],
  [[0.24, -0.45, 0.22, 1.24, 0.05], [0.47, -0.08, 0.22, 0.85, 0.07], [0.74, 0.32, 0.19, 0.14, 0.05]],
  [[0.24, -0.51, 0.33, 1.45, 0.065], [0.46, -0.05, 0.34, 0.98, 0.1], [0.72, 0.42, 0.29, 0.22, 0.07]]];
/** Where in the swing a foot that is lifted high is highest. */
const LIFT = [0.75, 1, 0.5];
const tiers = (v: number): [number, number] => [by(v, [0, 0, 0.05, 0.45, 1, 1], PACE) /* a jog already bends its arms */, clamp((v - 6.4) / 3.2)];
/** How much of a run is in it goes by the speed for this length of leg, but less than in proportion: at the pace of a grown-up's jog a child jogs too, it does not sprint. */
const SIZE = 0.2;
/** A smooth way through a few places. */
function through(K: number[][], u: number): number[] { let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)], h = c[0] - b[0], t = clamp((u - b[0]) / h), t2 = t * t, t3 = t2 * t; return b.map((_, j) => { const m0 = ((c[j] - a[j]) / Math.max(1e-3, c[0] - a[0])) * h, m1 = ((d[j] - b[j]) / Math.max(1e-3, d[0] - b[0])) * h; return (2 * t3 - 3 * t2 + 1) * b[j] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[j] + (t3 - t2) * m1; }); }

/** The ground goes by under the figure: every planted foot is carried along with it. */
function carry(g: Feet, r: Body, v: number, dt: number) {
  const P = r.root.position, sc = r.root.scale.x, y = r.root.rotation.y; let dx = P.x - g.px, dz = P.z - g.pz, dy = Math.atan2(S(y - g.py), C(y - g.py)); const far = Math.hypot(dx, dz); if (far > 1.2) g.s[0].on = g.s[1].on = false;
  if (far < v * dt * 0.2 || far > 1.2) { dx = S(y) * v * dt; dz = C(y) * v * dt; } /* drawn on the spot, in a portrait or a test: the ground is thought to move */ const was = g.py; g.px = P.x; g.pz = P.z; g.py = y;
  if (Math.abs(dx) + Math.abs(dz) + Math.abs(dy) > 1e-6) for (const f of g.s) { const X = f.x * C(was) + f.z * S(was) - dx / sc, Z = -f.x * S(was) + f.z * C(was) - dz / sc; f.x = X * C(y) - Z * S(y); f.z = X * S(y) + Z * C(y); f.yaw -= dy; } return dy;
}

/** One frame of going along. True when a foot came down or left the ground: that is always drawn. */
export function tread(r: Body, g: Feet, v: number, dt: number, fresh: number, track = 0.07, toe = 0, late = 0.03, lift = 0, step = 1, level = 1): boolean {
  const k = r.hy / 0.874, sc = r.root.scale.x, vf = v / sc, pts = r.dim.pts!, A = clamp((v - g.v) / Math.max(dt, 0.004) / 40, -1, 1); let ev = fresh >= 0; if (ev) g.ph = fresh; const off = ev && v < 1.2; if (ev && !g.on) { g.since = 9; g.px = r.root.position.x; g.pz = r.root.position.z; g.py = r.root.rotation.y; g.s[0].on = g.s[1].on = false; g.v = v; g.push = 0; g.brake = 0; g.bank = 0; } g.on = true;
  const small = lerp(step, 1, clamp((v - 2.4) / 2)) /* a run is a run */, pit = small * lerp(level, 1, clamp((v - 2.4) / 2)) /* how far a foot tips */, cad = cadence(vf, k) / small, duty = (g.duty = down(vf, k, r.sL.position.length() + r.tL.position.length(), k * sc)), dy = carry(g, r, v, dt); g.ph = cyc(g.ph + (fresh >= 0 ? 0 : cad * dt)); g.push = Math.max(g.push * Math.exp(-dt * 7), A > 0.25 ? A : 0); g.brake = Math.max(g.brake * Math.exp(-dt * 9), A < -0.35 ? Math.min(-A, g.brake + dt * 16) : 0); g.bank += (clamp(dy / Math.max(dt, 0.004) / 7, -1, 1) * clamp(v / 4) - g.bank) * (1 - Math.exp(-dt * 16)); if (off) g.push = 0.9; /* the first drawing of a start already leans into it */ g.v = v; g.top = Math.max(v, g.top - dt * 9);
  const ahead = by(vf / k, SHARE, PACE) * vf * duty / cad + g.brake * 0.08, p0 = by(vf / k, HEEL) * pit - g.brake * 0.3, p1 = by(vf / k, TOE) * pit, fl = by(vf / k, FLAT), [run, fast] = tiers(v / (k * sc) ** SIZE);
  g.s.forEach((f, i) => { f.st = 0; /* a foot that was just being shifted on the spot walks now: left half done, that step went on after he stopped, nine seconds long, and the other foot hung in the air and waited for it */
    const s = i ? -1 : 1, ph = cyc(g.ph + (i ? 0.5 : 0)), see = f.on ? ph : Math.min(0.995, ph + cad * late) /* a foot in the air is drawn where it will be when half this drawing's time is over */, T = lerp(track, 0.05, run) * k;
    if (f.on && (ph >= duty && ph < 0.97 || f.z < -0.68 * k || Math.abs(f.yaw - s * 0.1) > 1.1 || Math.abs(f.x) > 0.5 * k)) { f.on = false; f.off = Math.min(ph, duty); f.fx = f.ax; f.fz = f.az; f.fy = f.y; f.fp = f.p; f.fa = f.yaw; ev = true; }
    else if (!f.on && ph < duty && (ph < f.off || f.off >= duty || fresh >= 0)) { { f.on = true; f.x = s * T; f.z = ahead - (vf * ph) / cad; f.yaw = s * (lerp(0.13, 0.05, run) + toe * (1 - run * 0.6)); f.off = 9; ev = true; } }
    if (f.on) { const q = clamp(ph / duty), hs = 0.16; f.p = q < hs ? p0 * (1 - ease(q / hs)) : q < fl ? 0 : p1 * ((q - fl) / (1 - fl)) ** 1.5; f.y = 0; f.ax = f.x + S(f.yaw) * roll(g, pts, f.p); f.az = f.z + C(f.yaw) * roll(g, pts, f.p); }
    else { const o = Math.min(f.off === 9 ? duty : f.off, duty), u = clamp((see - o) / (1 - o)), a = SWING[0], b = SWING[1], c = SWING[2], M = a.map((q, j) => q.map((x, n) => { const y = lerp(lerp(x, b[j][n], run), c[j][n], fast); return n === 3 ? y * pit : n === 1 || n === 2 ? y * small * k * (vf < 1.2 * k ? clamp(vf / k / 1.2, 0.35, 1) : 1) + (n === 2 ? lift * LIFT[j] * k * (1 - run) : 0) : n === 4 ? s * (T + y * k) : y; })), e = roll(g, pts, p0), w = (f.u = u, g.to = ahead + e, g.p0 = p0, through([[0, f.fz, f.fy, f.fp, f.fx], ...M, [1, ahead + e, 0, p0, s * T]], u)); f.az = w[1]; f.y = Math.max(0, w[2]); f.p = clamp(w[3], -0.5, 1.7); f.ax = w[4]; f.yaw = lerp(f.fa, s * (lerp(0.13, 0.05, run) + toe * (1 - run * 0.6)), clamp(u * 2)); }
  }); return ev;
}

// ───────── the body over it
const SH = (at: V3, el: V3, fist: number, p?: V3, f?: V3, s?: number): Hand => ({ at, el, fist, p, f, s });
/** The left arm: ahead, passing the hip, behind. Walking the hand hangs; running the elbow is bent and the loose fist goes from the hip pocket to the breastbone, close to the body, and only a little further at full pace. Whoever runs all day long does not throw the arms about. */
const ARM: [Hand, Hand, Hand][] = [
  [SH([0.0, -0.82, 0.48], [0.75, -0.2, -1], 0.3, [-1, 0, -0.15]), SH([0.22, -0.95, 0.08], [0.6, 0, -1], 0.3, [-1, 0, 0]), SH([0.29, -0.86, -0.4], [0.7, 0.2, -1], 0.35, [-0.8, 0, 0.6])],
  [SH([0.0, -0.36, 0.52], [0.42, -1, -0.4], 0.8, [-1, -0.1, -0.2]), SH([0.25, -0.72, 0.22], [0.5, -0.2, -1], 0.8, [-1, 0.1, 0]), SH([0.3, -0.62, -0.3], [0.5, 0.35, -1], 0.8, [-0.9, 0.4, 0.1])],
  [SH([-0.06, -0.14, 0.62], [0.42, -1, -0.3], 0.7, [-1, -0.1, -0.3]), SH([0.26, -0.66, 0.28], [0.5, -0.1, -1], 0.7, [-1, 0.1, 0]), SH([0.33, -0.5, -0.46], [0.5, 0.5, -1], 0.7, [-0.8, 0.6, 0.1])]];
/** Ways of carrying the arms on a walk that are not a swing: 1 hands behind the back, 2 hands in the sleeves, 3 thumb under a strap, 4 one hand on the hip or at the belt, the other swinging. */
const HELD: Record<number, [Hand, Hand]> = {
  1: [SH([-0.3, -0.74, -0.36], [1, 0, -0.5], 0.8, [0, 0.2, -1]), SH([0.32, -0.7, -0.42], [-1, 0, -0.5], 0.8, [0, 0.2, -1])],
  2: [SH([-0.47, -0.52, 0.52], [1, -0.25, -0.1], 0.6), SH([0.44, -0.53, 0.5], [-1, -0.25, -0.1], 0.6)] };
export interface Carriage { /** how far the arms go */ amp: number; /** bent back */ stoop: number; /** width between the feet */ track: number; /** how much it bobs and rolls */ roll: number; /** see HELD */ held: number; /** chest out or in */ chest: number; /** the hand that holds a stick, or nothing */ cane: boolean; /** one arm swings more than the other */ odd: number; /** what only this person has */ own: Bearing }
export const plainly: Carriage = { amp: 1, stoop: 0, track: 0.07, roll: 1, held: 0, chest: 0, cane: false, odd: 0, own: none };

/** How this person walks: read off age, bearing, clothes, and what the hands do when they stand. */
export function carriage(l: { id?: string; as?: string; age?: string; air?: string; seed?: number; length?: string; stout?: number; gear?: string; build?: string; fem?: number }, stand: number): Carriage {
  const own = BEARING[l.as ?? l.id ?? ''], sd = l.seed ?? 0, q = (n: number) => (sd * n) % 1, old = l.age === 'elder', kid = l.age === 'child', big = Math.max(0, (l.stout ?? 1) - 1); if (!l.seed) return plainly; /* the hero's own is in the tables */
  return { amp: old ? 0.55 : kid ? 1.3 : lerp(0.7, 1.1, q(0.37)), stoop: (old ? 0.17 : 0) + (l.gear === 'cane' ? 0.1 : 0) + (l.air === 'tired' ? 0.14 : l.air === 'shy' ? 0.06 : 0), own: own ?? (kid ? child : none), track: own ? own.track : (l.length === 'long' ? 0.045 : 0.07) + big * 0.2 + (l.air === 'proud' ? 0.02 : 0) + (kid ? 0.01 : 0), roll: own?.step ? 0.15 : (l.air === 'stiff' ? 0.3 : l.air === 'proud' ? 1.5 : kid ? 1.4 : lerp(0.8, 1.3, q(0.61))) + big, held: l.gear === 'cane' ? 0 : stand === 3 ? 1 : stand === 8 || stand === 25 ? 2 : 0, chest: l.air === 'proud' ? -0.09 : l.air === 'stiff' ? -0.05 : 0, cane: l.gear === 'cane', odd: (q(0.83) - 0.5) * 0.5 };
}

/** The drawing for this moment of the walk. */
export function gait(r: Body, g: Feet, v: number, w: Carriage, look = 0): Draw {
  const k = r.hy / 0.874, vf = v / r.root.scale.x / k, vs = Math.min(9.6, vf + g.push * 4.5 * clamp(g.push * 1.6 - 0.4)), [run, fast] = tiers(vs * (k * r.root.scale.x) ** (1 - SIZE)), T = (t: number[]) => by(vs, t), pa = lerp(0.5, 0.33, run), a = C(W2 * (g.ph - pa)), st = C(W2 * (g.ph - lerp(0.28, 0.13, run))), duty = g.duty, air = lerp(0.31, (duty + 0.5) / 2, run), b = g.brake * Math.max(clamp(vf / 1.5), clamp(g.top - 3)) /* out of a run the brakes stay on until it stands */, tn = g.bank, amp = w.amp;
  const O = w.own, ow = 1 - run * 0.5, sway = lerp(O.arms?.sway ?? 1, 1, run * 0.6) /* most of it stays in a jog */, arm = (ph: number, s: number): Hand => { const c = C(W2 * (ph - pa)), e = clamp(Math.sign(c) * Math.abs(c) ** 0.8 * T([0.25, 0.7, 1, 1, 1]) * lerp(amp * (1 + s * w.odd), 1, run), -1.25, 1.25), pick = (t: [Hand, Hand, Hand]) => (e > 0 ? hh(t[1], t[0], e) : hh(t[1], t[2], -e)); let h = hh(pick(ARM[0]), pick(ARM[1]), run); if (fast > 0) h = hh(h, pick(ARM[2]), fast); /* a turn: the outer arm goes wide and high, the inner one is drawn in */ const o = clamp(-tn * s, -1, 1); if (Math.abs(o) > 0.05) h = { ...h, at: [h.at[0] + 0.16 * Math.max(0, o), h.at[1] + 0.1 * o * run, h.at[2] - 0.04 * Math.max(0, o)] }; if (O.arms && fast < 1) { const A = O.arms, f = Math.max(0, e), g1 = (1 - run * 0.65) * (1 - fast), w = A.wide ?? 0; h = { ...h, at: [h.at[0] + (w - (A.across ?? 0) * f) * g1, h.at[1] + ((A.bend ?? 0) * (0.35 + 0.65 * f) + w * 0.12) * g1, h.at[2]], el: [h.el[0] + w * 2 * g1, h.el[1], h.el[2] * (1 - w * g1)], fist: Math.max(h.fist ?? 0, (A.fist ?? 0) * g1) }; } if (b > 0.02) h = hh(h, SH([0.34, -0.7, 0.32], [0.7, -0.4, -0.8], 0.3, [-0.8, -0.4, 0.2]), b * 0.6); return h; };
  let L = arm(g.ph, 1), R = mh(arm(cyc(g.ph + 0.5), -1)); if (w.held && run < 0.4) { const H = HELD[w.held]; if (H) { L = hh(H[0], L, run * 2.5); R = hh(H[1], R, run * 2.5); } }
  if (O.arms?.keep && run < 0.4 && b < 0.4) { const [kl, kr] = O.arms.keep, u = clamp(run * 2.5 + b * 2.5); if (kl) L = hh(kl, L, u); if (kr) R = hh(kr, R, u); }
  const lean = O.tip * 0.7 * ow + T([0.02, 0.03, 0.05, 0.12, 0.21]) + 0.09 * g.push - 0.1 * b, chest = T([0.02, 0.035, 0.07, 0.17, 0.29]) + 0.08 * g.push - 0.13 * b + w.stoop + w.chest * (1 - run) + (O.tip + O.breast) * ow, yh = T([0.05, 0.08, 0.11, 0.15, 0.19]), yc = T([0.05, 0.09, 0.14, 0.25, 0.33]) * (w.held ? 0.5 : 1), side = lerp(0.045, 0.05, run) * w.roll * sway, foot = (i: number) => { const f = g.s[i], s = i ? -1 : 1; return { at: [f.ax, f.az] as [number, number], y: f.on ? 1e-4 /* not nought: `solve` would let the hips down for it, and `hold` does that already */ : Math.max(0.018, f.y), heel: f.p, yaw: f.yaw, knee: s * lerp(0.04, f.on ? 0.03 : 0.3, run) }; };
  return { h: T([0.985, 0.99, 0.985, 0.968, 0.945]) + T([0.005, 0.011, 0.015, 0.028, 0.03]) * w.roll * C(2 * W2 * (g.ph - air)) - 0.02 * g.push - 0.035 * b - 0.012 * Math.abs(tn) * run - w.stoop * 0.12, by: [st * lerp(0.026, 0.012, run) * k * w.roll * sway + tn * 0.05 * run, (T([0, 0.005, 0.015, 0.04, 0.06]) + 0.03 * g.push - 0.05 * b + O.lead * ow) * k],
    hip: [yh * a, lean, -side * C(W2 * (g.ph - 0.14)) + tn * 0.1 * run], chest: [-yc * C(W2 * (g.ph - pa - 0.035)) /* the shoulders answer the hips a little late */ + tn * 0.1, chest + 0.015 * run * C(2 * W2 * (g.ph - 0.1)), side * 1.1 * st + tn * 0.15 * run - O.drop * 1.1 * ow], head: [tn * 0.24 + look + a * 0.02, lerp(0.02, 0.1, Math.max(run * 0.6, fast)) + w.stoop * 0.35 + O.chin * ow - 0.1 * b, -0.04 * st * w.roll + tn * 0.1],
    L, R, l: foot(0), r: foot(1), sk: T([0.03, 0.06, 0.12, 0.34, 0.5]) };
}

// ───────── feet on the ground, whatever the hips do
const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), leg = (r: Body, i: number) => (i ? [r.lR, r.sR, r.tR] : [r.lL, r.sL, r.tL]);
/** How far the hips have to give way if a leg is too short for the place its foot has to be. Asked for both legs before either is set. */
function short(r: Body, i: number, at: THREE.Vector3, give = 0.14): number { const [l, s, t] = leg(r, i), n = (s.position.length() + t.position.length()) * 0.997, j = v0.copy(l.position).applyQuaternion(r.hips.quaternion).add(r.hips.position), far = Math.hypot(at.x - j.x, at.z - j.z); return far < n ? clamp(j.y - at.y - Math.sqrt(n * n - far * far), 0, give) : 0; }
/** Put one ankle at a place in the figure's own frame, the foot turned as given. */
export function plant(r: Body, i: number, at: THREE.Vector3, foot: THREE.Quaternion, yaw: number) {
  const [l, s, t] = leg(r, i), L1 = s.position.length(), L2 = t.position.length(), j = v0.copy(l.position).applyQuaternion(r.hips.quaternion).add(r.hips.position), ih = q0.copy(r.hips.quaternion).invert(), d = v1.copy(at).sub(j).applyQuaternion(ih), pole = new THREE.Vector3(S(yaw), 0.25, C(yaw)).applyQuaternion(ih), k = bend(d, pole, L1, L2);
  l.quaternion.copy(limb(k.u, k.w, pole, -1)); s.rotation.set(k.f, 0, 0); t.quaternion.copy(q1.copy(r.hips.quaternion).multiply(l.quaternion).multiply(s.quaternion).invert()).multiply(foot);
}
/** Setting off and stopping, the drawing wants the hips somewhere else at once. They go there fast, but they do not jump: metres a second. */
const HIPS = 1.5;
/** Answers how much further they may give way in this frame. */
function settle(r: Body, g: Feet, drew: boolean, dt: number): number { const was = g.base, first = g.since > 0.5; g.since += dt; if (drew) { const y = r.hips.position.y, m = HIPS * g.since; g.base = first ? y : clamp(y, g.base - m, g.base + m); g.since = 0; } r.hips.position.y = g.base; return first ? 1 : Math.max(0.25 * dt, 1.85 * dt - Math.abs(g.base - was)); }
const at = new THREE.Vector3(), fq = new THREE.Quaternion(), rx = new THREE.Quaternion();
/** After each frame of a walk: hold the feet that carry weight to their places. */
export function hold(r: Body, g: Feet, drew: boolean, dt: number) {
  const give = settle(r, g, drew, dt); let low = g.low * Math.exp(-dt * lerp(17, 11, clamp((g.v - 2.4) / 3))); /* they come up again slowly, and go down for a foot before it lands */
  g.s.forEach((f, i) => { if (f.on || drew) { f.a.set(f.ax, up(r.dim.pts!, f.p) + (f.on ? 0 : Math.max(0.018, f.y)), f.az); f.q.copy(turn([f.yaw, 0, 0])).multiply(rx.setFromAxisAngle(X, f.p)); f.d = f.yaw; } /* a foot in the air waits for the next drawing */ low = Math.max(low, f.on ? short(r, i, f.a) : ease((f.u - 0.6) / 0.38) * short(r, i, at.set(f.ax, up(r.dim.pts!, g.p0), g.to))); }); g.low = Math.min(low, g.low + give); r.hips.position.y -= g.low;
  g.s.forEach((f, i) => { plant(r, i, f.a, f.q, f.d + (i ? -0.02 : 0.02)); if (f.on || drew) { const o = 0.045 * C(f.p); r.spot[i * 3] = f.ax + S(f.yaw) * o; r.spot[i * 3 + 1] = f.az + C(f.yaw) * o; r.spot[i * 3 + 2] = f.on ? 0 : f.y; } }); r.spot[6] = 0;
}

/** Standing: each foot stays where it is until its place in the pose is too far away; then it is picked up and set down there, one at a time. So nobody turns on the spot like a figure on a music box. */
export function rest(r: Body, g: Feet, dt: number, snap: boolean, drew: boolean) {
  if (drew || !g.home.length) g.home = [0, 1].map(i => { const [l, s, t] = leg(r, i); r.hips.updateMatrix(); l.updateMatrix(); s.updateMatrix(); const p = t.position.clone().applyMatrix4(s.matrix).applyMatrix4(l.matrix).applyMatrix4(r.hips.matrix), q = r.hips.quaternion.clone().multiply(l.quaternion).multiply(s.quaternion).multiply(t.quaternion), f = new THREE.Vector3(0, 0, 1).applyQuaternion(q), yaw = Math.atan2(f.x, f.z), tip = -Math.asin(clamp(f.y, -1, 1)); q.copy(turn([yaw, 0, 0])).multiply(rx.setFromAxisAngle(X, Math.abs(tip) < 0.07 ? 0 : tip)); const nod = Math.abs(tip) < 0.07 ? 0 : tip, on = up(r.dim.pts!, nod), e = roll(g, r.dim.pts!, nod); const off = Math.abs(p.y - on) < 0.13 ? 0 : p.y - on; if (!off) p.y = on; /* the shoe itself is measured, so it neither floats nor sinks */ p.x -= S(yaw) * e; p.z -= C(yaw) * e; return { p, q, yaw, e, off }; }); const home = g.home;
  if (!g.on || snap) { g.on = true; g.since = 9; g.px = r.root.position.x; g.pz = r.root.position.z; g.py = r.root.rotation.y; g.s.forEach((f, i) => { f.x = home[i].p.x; f.z = home[i].p.z; f.yaw = home[i].yaw; f.st = 0; }); } else carry(g, r, 0, dt);
  const gap = g.s.map((f, i) => { const h = home[i], dy = Math.atan2(S(f.yaw - h.yaw), C(f.yaw - h.yaw)), d = Math.hypot(f.x - h.p.x, f.z - h.p.z); if (d > 1.1) { f.x = h.p.x; f.z = h.p.z; f.yaw = h.yaw; f.st = 0; return 0; } return d + Math.abs(dy) * 0.22; }), busy = g.s.some(f => f.st > 0), n = gap[0] > gap[1] ? 0 : 1; if (!busy && gap[n] > 0.055) { const f = g.s[n]; f.st = 1e-4; f.fx = f.x; f.fz = f.z; f.fa = f.yaw; f.off = 0.17 + 0.1 * clamp(gap[n] / 0.5); f.fy = clamp(gap[n] * 0.3, 0.035, 0.11); }
  const give = settle(r, g, drew, dt); let need = 0; const go = g.s.map((f, i) => { const h = home[i]; let y = 0, nod = 0; if (f.st > 0) { f.st += dt / f.off; if (f.st < 0.7) f.a.set(h.p.x, h.yaw, h.p.z); /* late in the step it no longer changes its mind */ const e = ease((f.st - 0.1) / 0.8); let dy = f.a.y - f.fa; dy = Math.atan2(S(dy), C(dy)); f.x = lerp(f.fx, f.a.x, e); f.z = lerp(f.fz, f.a.z, e); f.yaw = f.fa + dy * e; nod = 1.8 * f.fy * S(Math.PI * clamp(f.st)); y = f.fy * S(Math.PI * clamp(f.st)) ** 0.5 + 0.15 * S(nod); /* the toe hangs, so the ankle goes up by what the toe goes down */ if (f.st >= 1) { f.st = 0; y = nod = 0; } } f.p = nod; f.on = true; f.ax = f.x; f.az = f.z; f.y = y; need = Math.max(need, ease(f.st > 0 ? f.st * 2 - 1 : 1) * short(r, i, at.set(f.x + S(f.yaw) * h.e, h.p.y + y, f.z + C(f.yaw) * h.e))); return true; }); g.low += clamp(need - g.low, -Math.min(0.9 * dt, give), Math.min(1.5 * dt, give)); r.hips.position.y -= g.low; /* the foot being picked up does not pull the hips down with it */
  g.s.forEach((f, i) => { const h = home[i], y = f.y, dy = f.yaw - h.yaw; if (go[0] || go[1]) plant(r, i, at.set(f.x + S(f.yaw) * h.e, h.p.y + y, f.z + C(f.yaw) * h.e), fq.copy(turn([dy, 0, 0])).multiply(h.q).multiply(rx.setFromAxisAngle(X, f.p)), f.yaw); r.spot[i * 3] = f.x + S(f.yaw) * 0.045; r.spot[i * 3 + 1] = f.z + C(f.yaw) * 0.045; r.spot[i * 3 + 2] = y + Math.max(0, h.off); });
}
/** Neither walking nor standing: keep an eye on how it turns, and say how fast it goes the way it faces. */
export function drift(r: Body, g: Feet, dt: number, full: number): number { const P = r.root.position, y = r.root.rotation.y, h = Math.max(dt, 0.004), dx = P.x - g.px, dz = P.z - g.pz, dy = Math.atan2(S(y - g.py), C(y - g.py)); g.px = P.x; g.pz = P.z; g.py = y; g.bank += (clamp(dy / h / full, -1, 1) - g.bank) * (1 - Math.exp(-dt * 7)); return (dx * S(y) + dz * C(y)) / h; }
