// How the animals modelled in Blender move. Feet are planted: each one is carried back over the ground as fast as the animal goes forward, and the leg is folded to reach it (hip, knee, hock; shoulder, elbow, wrist).
import * as THREE from 'three';
import { clamp } from '../core/math';
import { TU } from '../game/tuning';
import type { Limb, Rigged } from './beastmade';
const S = Math.sin, C = Math.cos, TAU = Math.PI * 2, mix = (a: number, b: number, t: number) => a + (b - a) * t, fr = (x: number) => x - Math.floor(x), ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, wrap = (a: number) => a - TAU * Math.round(a / TAU);
/** What tells one kind's way of going from another's. `lift` how high a foot is picked up and `bob` how much the back rises and falls, as shares of the leg; `flex` how far the loins fold in a gallop; `long` stride length; `cap` strides a second at most; `graze` how far neck, head and chest go down to feed. */
interface Gait { lift?: number; bob?: number; flex?: number; long?: number; cap?: number; hop?: boolean; graze?: [neck: number, head: number, body: number, drop: number]; ear?: number; tail?: number; nod?: number; reach?: number; sway?: number; trot?: number; gallop?: number }
const GAIT: Record<string, Gait> = {
  geckogoat: { lift: 0.11, flex: 0.26, ear: 0.5, tail: 1, nod: 0.05 }, wildgecko: { lift: 0.11, flex: 0.26, ear: 0.5, tail: 1, nod: 0.05, graze: [1.12, 0.42, 0.16, 0.05] },
  tidehare: { lift: 0.11, bob: 1.9, flex: 0.34, long: 1.2, cap: 2.7, hop: true, gallop: 0.35, trot: 0.2, ear: 0.45, tail: 1, reach: 0.5, graze: [0.85, 0.35, 0.10, 0.02] },
  paddyox: { lift: 0.10, bob: 1.3, long: 1.05, ear: 0.6, tail: 1.3, nod: 0.07, sway: 1.7, graze: [0.62, 0.42, 0.05, 0.02] },
  mosstortoise: { lift: 0.16, bob: 1.6, long: 0.95, cap: 0.9, tail: 1, nod: 0.05, sway: 1.8, trot: 9, gallop: 9 },
  mothdeer: { lift: 0.13, bob: 1.2, flex: 0.24, long: 1.1, ear: 0.5, tail: 1.6, nod: 0.05, graze: [1.30, 0.45, 0.07, 0.01] },
  foxhen: { lift: 0.22, bob: 0.6, nod: 0, long: 1.25, cap: 2.6, ear: 0.5, tail: 1.1, graze: [1.45, 0.25, 0.42, 0.04], gallop: 9, trot: 1.1 },
};
/** One leg folded so that its sole stands at (y, z), turned `foot`, with the bone above the foot leaning `cannon` away from how it rests. */
function reach(l: Limb, Ay: number, Az: number, turn: number, y: number, z: number, cannon: number, foot: number) {
  const n = l.b.length, R = l.at, sole = R[n], fy = R[n - 1], paw = n > 2; const cs = C(foot), sn = S(foot), ry = fy[0] - sole[0], rz = fy[1] - sole[1]; let Dy = paw ? y + ry * cs - rz * sn : y, Dz = paw ? z + ry * sn + rz * cs : z; const long = n === 4;
  if (long) { const q = R[2], cy = q[0] - fy[0], cz = q[1] - fy[1], c = C(cannon), s = S(cannon); Dy += cy * c - cz * s; Dz += cy * s + cz * c; }
  const E = R[2], a1 = Math.atan2(R[1][1] - R[0][1], R[1][0] - R[0][0]), a2 = Math.atan2(E[1] - R[1][1], E[0] - R[1][0]), l1 = Math.hypot(R[1][0] - R[0][0], R[1][1] - R[0][1]), l2 = Math.hypot(E[0] - R[1][0], E[1] - R[1][1]), a0 = Math.atan2(E[1] - R[0][1], E[0] - R[0][0]), bend = Math.sign(wrap(a1 - a0)) || 1;
  const dy = Dy - Ay, dz = Dz - Az, d = clamp(Math.hypot(dy, dz), Math.max(Math.abs(l1 - l2) + 0.01, 0.8 * Math.hypot(E[0] - R[0][0], E[1] - R[0][1])) /* folded closer than this the knee would swing over the back */, (l1 + l2) * 0.995), aT = Math.atan2(dz, dy), al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), u = Math.PI + turn + clamp(wrap(aT + bend * al - Math.PI - turn), -1.2, 1.2) /* a knee never comes up past the hip */, By = Ay + l1 * C(u), Bz = Az + l1 * S(u), v = Math.atan2(Az + d * S(aT) - Bz, Ay + d * C(aT) - By);
  const r1 = wrap(u - a1), r2 = wrap(v - a2); l.b[0].rotation.x = wrap(r1 - turn); l.b[1].rotation.x = wrap(r2 - r1); if (long) { l.b[2].rotation.x = wrap(cannon - r2); l.b[3].rotation.x = wrap(foot - cannon); } else if (paw) l.b[2].rotation.x = wrap(foot - r2);
}
/** Closed for a drawing or two every few seconds. */
const blink = (t: number) => { const q = fr(t / 3.7), r = fr(t / 3.7 + 0.31); return q < 0.035 || (r < 0.03 && Math.floor(t / 3.7) % 3 === 0) ? 1 : 0; };
/** A sudden small movement now and then, out and back. */
const flick = (t: number, every: number) => { const n = Math.floor(t / every), q = fr(t / every) * every; return fr(S(n * 12.9898 + every) * 4375.5) > 0.45 && q < 0.34 ? S((q / 0.34) * Math.PI) : 0; };
/** Turns a joint by name, both sides alike: y and z are given for the left and turned over for the right. */
const both = (b: Rigged, n: string, x: number, y: number, z: number) => { b.j.get(n[0] + '1' + n.slice(1))?.rotation.set(x, y, z); b.j.get(n[0] + '2' + n.slice(1))?.rotation.set(x, -y, -z); };
/** A bird on the wing: the arm beats, the hand follows it and folds on the way up, the tail trails after. Between beats it glides. */
function fly(b: Rigged, q: number) {
  const g = clamp(S(q * 0.35) * 2 + 0.7), w = q * 6.2, a = S(w), up = Math.max(0, C(w)) * g; b.body.position.y = b.y0 - S(w + 0.5) * 0.035 * g; b.body.rotation.x = S(w + 0.9) * 0.04 * g; both(b, 'w', 0, up * 0.12, 0.13 + a * 0.50 * g); both(b, 'wb', 0, -up * 0.28, -0.13 + S(w - 0.8) * 0.36 * g + up * -0.18); both(b, 'wc', 0, up * 0.42, 0.02 + S(w - 1.6) * 0.40 * g);
  b.neck.rotation.set(S(w + 0.2) * 0.05 * g - 0.02, S(q * 0.4) * 0.12, 0); b.head.rotation.set(-S(w + 0.2) * 0.06 * g + 0.04, S(q * 0.4) * 0.2, 0); b.tail.forEach((l, i) => l.rotation.set(S(w - 1 - i * 0.85) * 0.10 * (0.4 + 0.6 * g) + S(q * 1.1 - i) * 0.05, S(q * 1.7 - i * 0.8) * 0.10, 0)); b.j.get('leg')?.rotation.set(S(w - 1.2) * 0.05 * g, 0, 0);
}
/** Hauls itself along: chest up and thrown forward over the flippers, then the loins drawn after. At rest it is stock-still, and every so often it strikes at a fish. */
function haul(b: Rigged, q: number, sp: number, dt: number) {
  b.phase = fr(b.phase + clamp(sp * 0.95, 0, 2.3) * dt); const P = TAU * b.phase, m = clamp(sp / 0.5), J = (n: string) => b.j.get(n)!, c = fr(q / 11), hit = ss(0.02, 0.035, c) * (1 - ss(0.075, 0.13, c)) * (1 - m), aim = ss(0, 0.018, c) * (1 - ss(0.02, 0.03, c)) * (1 - m), look = Math.round(S(q * 0.21) * 1.6) * 0.32 * (1 - m);
  b.body.position.y = b.y0 + Math.max(0, S(P)) * 0.05 * m; b.body.rotation.set(-S(P) * 0.10 * m, S(P * 0.5) * 0.02 * m, 0); J('rump').rotation.set(S(P - 0.9) * 0.16 * m, S(q * 0.7) * 0.03, 0); b.tail.forEach((l, i) => l.rotation.set(S(P - 1.8 - i * 0.7) * 0.18 * m + S(q * 0.8 - i) * 0.03, S(q * 0.6 - i) * 0.08, 0)); both(b, 'w', 0, S(P + 0.6) * 0.45 * m, Math.max(0, C(P + 0.6)) * 0.30 * m); both(b, 'wb', 0, S(P) * 0.25 * m, -Math.max(0, C(P + 0.6)) * 0.12 * m);
  b.neck.rotation.set(0.05 + hit * 0.85 - aim * 0.30 + S(P + 0.4) * 0.10 * m, look * 0.4, 0); J('na').rotation.set(hit * 0.75 - aim * 0.28 - S(P + 0.1) * 0.12 * m, look * 0.6, 0); b.head.rotation.set(-hit * 0.55 + aim * 0.5 + 0.02, look * 0.4, 0); lids(b, blink(q));
}
/** Six legs in two sets of three; the claws are held up and work now and then. */
function scuttle(b: Rigged, q: number, sp: number, dt: number) {
  b.phase = fr(b.phase + clamp(sp * 2.6, 0, 2.6) * dt); const m = clamp(sp / 0.3), P = b.phase; (['a', 'd', 'g'] as const).forEach((n, i) => { for (const s of [1, 2]) { const u = b.j.get(n + s)!, l = b.j.get(n + s + 'l')!, k = TAU * (P + ((i + s) % 2) * 0.5), up = Math.max(0, C(k)) * m, g = s === 1 ? 1 : -1; u.rotation.set(0, -g * S(k) * 0.26 * m, g * up * 0.26); l.rotation.set(0, 0, g * up * 0.18); } });
  const snap = (o: number) => { const c = fr(q / 5.3 + o); return c < 0.06 ? Math.abs(S((c / 0.06) * TAU)) : 0; }; b.body.position.set(0, b.y0 + Math.abs(S(TAU * P * 2)) * 0.012 * m + S(q * 1.6) * 0.004, b.rest.get('body')!.z); b.body.rotation.set(S(q * 0.8) * 0.02, 0, S(TAU * P) * 0.035 * m + S(q * 0.5) * 0.015);
  for (const s of [1, 2]) { const g = s === 1 ? 1 : -1, w = b.j.get('w' + s)!, up = Math.max(0, S(q * 0.45 + s * 2.1)) ** 5; w.rotation.set(-0.12 - up * 0.55, g * (S(q * 0.9 + s) * 0.10 - up * 0.2), 0); if (s === 2) w.scale.setScalar(0.80); /* one claw is always the bigger */ b.j.get('w' + s + 'b')!.rotation.set(-0.10 - snap(s * 0.37) * 0.45, 0, 0); b.j.get('s' + s)!.rotation.set(S(q * 0.7 + s) * 0.10, g * S(q * 0.35) * 0.3, S(q * 0.55 + s * 1.3) * 0.09); } lids(b, blink(q));
}
/** Sits like a bell on its roof: the head turns in jerks, and now and then the whole bird swings from side to side and settles. */
function perch(b: Rigged, q: number) {
  const c = fr(q / 13) * 13, ring = c < 2.6 ? S(c * 7.2) * Math.exp(-c * 1.15) * 0.30 : 0, turn = Math.round(S(q * 0.5) * 2.4) * 0.45, puff = 1 + S(q * 1.5) * 0.010 + (c < 0.35 ? S((c / 0.35) * Math.PI) * 0.05 : 0), shrug = Math.max(0, S(q * 0.7)) ** 12;
  b.body.position.y = b.y0; b.body.rotation.set(0, 0, ring); b.body.scale.set(puff, 1 / Math.sqrt(puff), puff); b.head.rotation.set(S(q * 0.31) > 0.8 ? 0.12 : 0, turn, (S(q * 0.31) > 0.8 ? 0.34 : 0) - ring * 0.7); both(b, 'w', 0, 0, shrug * 0.9 + Math.abs(ring) * 0.5); b.tail.forEach((l, i) => l.rotation.set(S(q * 0.9 - i) * 0.04, S(q * 1.1 - i * 0.7) * 0.09, 0)); both(b, 'e', -0.10 * shrug + (c < 0.4 ? 0.25 : 0), 0, 0); lids(b, blink(q));
}
export function moveBeast(b: Rigged, t: number, speed: number, ph: number) {
  let dt = 1 / 60; if (TU.drawFps > 0) { const f = TU.drawFps * (speed > 4 ? 1.15 : 0.86), n = Math.floor((t + ph * 0.37) * f); if (n === b.drawn) return; b.drawn = n; t = n / f - ph * 0.37; } if (b.last === b.last) dt = clamp(t - b.last, 0, 0.25); b.last = t;
  if (b.kind === 'crane') return fly(b, t + ph); if (b.kind === 'heronseal') return haul(b, t + ph, speed, dt); if (b.kind === 'lanterncrab') return scuttle(b, t + ph, speed, dt);
  if (b.kind === 'bellowl') return perch(b, t + ph);
  const g = GAIT[b.kind] ?? {}, J = (n: string) => b.j.get(n), sp = speed / b.root.scale.x, q = t + ph, legs = b.limbs, L = legs.length ? legs[0].at[0][0] : b.y0, F = sp / Math.sqrt(9.8 * L), trot = ss(g.trot ?? 0.55, (g.trot ?? 0.55) + 0.25, F), gal = ss(g.gallop ?? 1.25, (g.gallop ?? 1.25) + 0.45, F);
  const duty = mix(mix(0.63, 0.46, trot), 0.23, gal), Amax = (g.reach ?? 0.46) * L, want = 2.3 * L * Math.max(F, 0.02) ** 0.6 * (g.long ?? 1), f = sp < 0.03 ? 0 : Math.min(Math.max(sp / want, (sp * duty) / (2 * Amax)), g.cap ?? 2.75), A = f ? Math.min((sp * duty) / (2 * f), Amax) : 0, on = clamp(A / (0.16 * L)); b.phase = fr(b.phase + f * dt); const P = b.phase + ph * 0.137, W = (k: number, o = 0) => S(TAU * (k * P + o));
  // the body: its weight comes down on every step, and in a gallop it rocks and the loins fold and stretch
  const bodyJ = b.body, rump = J('rump'), rb = b.rest.get('body')!, rr = b.rest.get('rump'), idle = 1 - on, look = S(q * 0.43) * S(q * 0.17 + 1), gz = g.graze && sp < 0.1 ? ss(0.35, 0.85, S(q * 0.23 + 0.4)) : 0, bk = g.bob ?? 1;
  const y = -(L - Math.sqrt(L * L - (A * 0.62) ** 2)) * 0.8 * (1 - gal * 0.5) - 0.011 * L * bk * C(2 * TAU * P + 0.6) * on * (1 - gal) + gal * L * (0.075 * bk * C(TAU * (P - 0.88)) - 0.02) + S(q * 1.7) * 0.004 * L * idle - gz * (g.graze?.[3] ?? 0) * L, pitch = gal * 0.115 * bk * S(TAU * (P - 0.35)) + gz * (g.graze?.[2] ?? 0), fold = -gal * (g.flex ?? 0.22) * C(TAU * (P - 0.93));
  bodyJ.position.set(W(1, 0.12) * 0.012 * L * on * (1 - gal) + S(q * 0.37) * 0.012 * L * idle, rb.y + y, rb.z); bodyJ.rotation.set(pitch, 0, -W(1, 0.12) * 0.022 * on * (1 - gal) * (g.sway ?? 1) + S(q * 0.37) * 0.012 * idle); if (rump) rump.rotation.set(fold, W(1, 0.0) * 0.05 * on * (1 - gal) * (g.sway ?? 1), 0);
  const off = g.hop ? [0.44, 0.52, 0, 0.03] : [0, 1, 2, 3].map(i => mix(mix([0.25, 0.75, 0, 0.5][i], [0.5, 1, 0, 0.5][i], trot), [0.42, 0.55, 0, 0.12][i], gal));
  legs.forEach((l, i) => {
    const k = legs.length === 2 ? i * 0.5 : off[i], p = fr(P - k), n = l.b.length, sole = l.at[n], st = p < duty, s = st ? p / duty : (p - duty) / (1 - duty), hind = !l.front || legs.length === 2, lift = L * (g.lift ?? 0.1) * (1 + 0.5 * trot + 0.6 * gal) * on;
    const z = st ? A * (1 - 2 * s) : A * (-1 + 2 * (0.5 - 0.5 * C(Math.PI * Math.min(1, s * 1.06)))), up = st ? 0 : lift * S(Math.PI * s ** 0.8), tip = st ? ss(0.62, 1, s) : 0, lean = Math.atan2(-z, L);
    const cannon = lean * (hind ? 0.85 : 0.5) + (st ? tip * (hind ? 0.30 : 0.12) : (hind ? 0.55 : mix(0.75, 1.15, trot)) * S(Math.PI * Math.min(1, s * 1.12) ** 0.75) + (1 - s) ** 3 * (hind ? 0.30 : 0.12)) * on, foot = (st ? tip * 0.42 : mix(0.42, 0, ss(0, 0.2, s)) + 0.95 * S(Math.PI * Math.min(1, s * 1.25)) - 0.16 * ss(0.7, 0.95, s) * (1 - ss(0.95, 1, s))) * on;
    // where the hip has gone with the body
    const A0 = l.at[0]; let ay = A0[0], az = A0[1], turn = pitch; if (rump && l.hip === rump) { const c = C(fold), sn = S(fold), dy = ay - rr!.y, dz = az - rr!.z; ay = rr!.y + dy * c - dz * sn; az = rr!.z + dy * sn + dz * c; turn += fold; } { const c = C(pitch), sn = S(pitch), dy = ay - rb.y, dz = az - rb.z; ay = rb.y + y + dy * c - dz * sn; az = rb.z + dy * sn + dz * c; }
    const toe = hind ? 0.0 : 0; reach(l, ay, az, turn, sole[0] + up + Math.max(0, S(foot)) * 0.06 * L, sole[1] + z + toe, cannon, foot);
  });
  // neck and head hold their level while the body rocks under them
  const nk = gz * (g.graze?.[0] ?? 0) - pitch * 0.55 - fold * 0.25 + gal * 0.24 + W(2, 0.1) * (g.nod ?? 0.04) * on * (1 - gal), ny = look * 0.3 * idle, hd = -(nk + pitch) * 0.72 * (1 - gz) + gz * (g.graze?.[1] ?? 0) + S(q * 0.8) * 0.03 * idle + (gz > 0.95 ? S(q * 9) * 0.045 : 0); b.neck.rotation.set(nk, ny, 0); b.head.rotation.set(hd, look * 0.34 * idle, S(q * 0.29 + 2) * 0.10 * idle * (1 - gz)); 
  const kt = g.tail ?? 1, m = b.tail.length; b.tail.forEach((l, i) => { const u = i / Math.max(1, m - 1); l.rotation.set(gal * 0.17 * S(TAU * (P - 0.05 - i * 0.075)) * (1 - 0.3 * u) - fold * (i ? 0 : 0.6) + S(q * 0.9 - i * 0.6) * 0.025 * idle, (S(q * 1.25 - i * 0.62) * 0.085 * (0.6 + u) * (1 - 0.5 * on) + W(1, 0.2 - i * 0.075) * 0.10 * on * (1 - gal * 0.6)) * kt, 0); });
  ears(b, t, q, P, on, gal, g.ear ?? 0.4); lids(b, blink(q));
  if (b.kind === 'mothdeer') { const fan = S(q * 1.2), beat = trot > 0 || gal > 0 ? S(q * 17) * 0.55 * Math.max(trot, gal) : 0; both(b, 'w', 0, 0.05 * fan, 0.10 + fan * 0.20 - on * 0.12 + beat); both(b, 'wb', 0, 0.04 * S(q * 1.2 - 0.7), 0.04 + S(q * 1.2 - 0.7) * 0.18 - on * 0.10 + (beat ? S(q * 17 - 0.7) * 0.45 * Math.max(trot, gal) : 0)); both(b, 'q', S(q * 1.1) * 0.10 + S(q * 2.7) * 0.03 - gal * 0.4, S(q * 0.8) * 0.12, 0); }
  if (b.kind === 'foxhen') { /* a hen's walk: the head stays where it is in the world while the body catches it up, then darts ahead */ const u = fr(2 * b.phase + 0.1), dart = u < 0.7 ? 0.5 - u / 0.7 : -0.5 + ss(0.7, 1, u); b.neck.rotation.x += dart * 0.30 * on * (1 - trot * 0.7); b.head.rotation.x -= dart * 0.30 * on * (1 - trot * 0.7); const fl = flick(q, 4.3) + trot * (0.5 + 0.5 * S(q * 24)); both(b, 'w', 0, 0, fl * 0.55); }
  if (b.kind === 'mosstortoise') { const nod = Math.max(0, S(q * 0.19)) ** 3 * idle; b.neck.rotation.x += nod * 0.22; b.head.rotation.x += nod * 0.12; J('p1')!.rotation.set(-W(2, 0.2) * 0.02 * on + S(q * 0.8) * 0.012, 0, W(1, 0.2) * 0.035 * on + S(q * 0.6) * 0.014); if (nod > 0.55) lids(b, 1); }
}
export function ears(b: Rigged, t: number, q: number, P: number, on: number, gal: number, k: number) { void t; for (const s of [1, -1]) { const e = b.j.get(s > 0 ? 'e1' : 'e2'); if (!e) continue; const fl = flick(q + (s > 0 ? 0 : 1.7), s > 0 ? 2.9 : 3.7); e.rotation.set(0, s * (gal * 0.35 + fl * 0.45), s * (k * (gal * 0.8 * S(TAU * (P - 0.1)) + on * (1 - gal) * 0.35 * S(2 * TAU * (P - 0.08))) + fl * 0.35)); } }
/** The hidden lids swell out over the eyes. */
export function lids(b: Rigged, shut: number) { for (const n of ['k1', 'k2']) b.j.get(n)?.scale.setScalar(shut ? 1.05 : 0.7); }
