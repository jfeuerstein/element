import { clamp, damp, dampAngle } from '../core/math';
import { TU } from './tuning';

/** Gardens that lie on the water, and somebody who pushes one across with a pole: he sets it on the bottom, walks, and the garden goes the other way. All of it in one frame, x across, z along, 0 the water; no picture, no browser, no place of its own. The region (regions/stair/play/green.ts) and the page it was tried out on (spike/garden) both play by this. */
export type P2 = [x: number, z: number];
/** Every garden of a water has the same edge: a slab with its corners cut off. `y` is what one walks on, `under` how deep it lies in. */
export interface Slab { w: number; d: number; y: number; under: number; cut: number }
/** What stands still in the water, clockwise from above, and how high one stands on it. */
export interface Fix { p: P2[]; y: number; name: string }
export const rim = (s: Slab, o = 0): P2[] => { const w = s.w / 2 - o, d = s.d / 2 - o, c = s.cut - o * 0.41; return [[-w, -d + c], [-w + c, -d], [w - c, -d], [w, -d + c], [w, d - c], [w - c, d], [-w + c, d], [-w, d - c]]; };

/** A stiff slab in the water: where it is, how it goes and turns. */
export interface Bed { x: number; z: number; a: number; vx: number; vz: number; w: number; /** how hard it is to turn, for its weight */ i: number; /** a picture ago */ was: [number, number, number]; /** seconds since something touched it */ hit: number }
export interface Touch { x: number; z: number; v: number; a: number; b: number }
/** From a garden's own frame into the basin, and back. */
export const out = (b: { x: number; z: number; a: number }, x: number, z: number): P2 => { const c = Math.cos(b.a), s = Math.sin(b.a); return [b.x + x * c + z * s, b.z - x * s + z * c]; };
export const into = (b: { x: number; z: number; a: number }, X: number, Z: number): P2 => { const c = Math.cos(b.a), s = Math.sin(b.a), x = X - b.x, z = Z - b.z; return [x * c - z * s, x * s + z * c]; };
/** The nearest edge from inside: how far, and which way is out (own frame). Less than 0: outside. */
export function edge(x: number, z: number, p: P2[]) { let d = 1e9, nx = 0, nz = 0, i0 = 0; for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, e] = p[(i + 1) % p.length], l = Math.hypot(c - a, e - b), n = (e - b) / l, m = -(c - a) / l, q = (a - x) * n + (b - z) * m; if (q < d) { d = q; nx = n; nz = m; i0 = i; } } return { d, nx, nz, i: i0 }; }
/** How fast a place on it goes. */
export const speedAt = (b: Bed, x: number, z: number): P2 => [b.vx + b.w * (z - b.z), b.vz - b.w * (x - b.x)];
export const push = (b: Bed, fx: number, fz: number, x: number, z: number, dt: number) => { const m = TU.bedMass; b.vx += (fx / m) * dt; b.vz += (fz / m) * dt; b.w += (((z - b.z) * fx - (x - b.x) * fz) / (m * b.i)) * dt; };

const span = (p: P2[], n: number, m: number) => { let a = 1e9, b = -1e9; for (const [x, z] of p) { const q = x * n + z * m; if (q < a) a = q; if (q > b) b = q; } return [a, b] as const; };
/** The way in which two of them are least one in the other: `n` leads from the first to the second. */
function meet(A: P2[], B: P2[]) { let d = 1e9, n = 0, m = 0; for (const p of [A, B]) for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, e] = p[(i + 1) % p.length], l = Math.hypot(c - a, e - b), u = (e - b) / l, v = -(c - a) / l, [a0, a1] = span(A, u, v), [b0, b1] = span(B, u, v), q = Math.min(a1 - b0, b1 - a0); if (q <= 0) return null; if (q < d) { d = q; const s = a1 - b0 < b1 - a0 ? 1 : -1; n = u * s; m = v * s; } } return { d, n, m }; }
/** The corners with which they touch, each with how deep it is. */
function corners(A: P2[], B: P2[], n: number, m: number) { const L: [number, number, number][] = [], [, a1] = span(A, n, m), [b0] = span(B, n, m), [a2, a3] = span(A.filter(([x, z]) => x * n + z * m > a1 - 0.35), -m, n), [b2, b3] = span(B.filter(([x, z]) => x * n + z * m < b0 + 0.35), -m, n); for (const [x, z] of A) { const q = x * n + z * m - b0, t = -x * m + z * n; if (q > 0 && t >= b2 - 0.02 && t <= b3 + 0.02) L.push([x, z, q]); } for (const [x, z] of B) { const q = a1 - x * n - z * m, t = -x * m + z * n; if (q > 0 && t >= a2 - 0.02 && t <= a3 + 0.02) L.push([x, z, q]); } return L; }

export class Rafts {
  beds: Bed[]; touches: Touch[] = []; readonly rim: P2[]; private poly: P2[][]; private on = new Map<number, number>(); t = 0; private reach: number;
  constructor(beds: readonly (readonly [x: number, z: number, a: number])[], /** what does not move */ public still: Fix[], public shape: Slab) { const i = (shape.w ** 2 + shape.d ** 2) / 12; this.reach = Math.hypot(shape.w, shape.d) / 2; this.rim = rim(shape); this.beds = beds.map(([x, z, a]) => ({ x, z, a, vx: 0, vz: 0, w: 0, i, was: [x, z, a], hit: 99 })); this.poly = this.beds.map(b => this.rim.map(([x, z]) => out(b, x, z))); }
  step(dt: number) {
    this.t += dt; const B = this.beds; B.forEach((b, i) => { b.was = [b.x, b.z, b.a]; b.hit += dt; const v = Math.hypot(b.vx, b.vz), q = 1 / (1 + ((TU.bedDrag + TU.bedDrag2 * v) / TU.bedMass) * dt), r = 1 / (1 + ((TU.bedTurn + TU.bedTurn2 * Math.abs(b.w)) / (TU.bedMass * b.i)) * dt); b.vx *= q; b.vz *= q; b.w *= r; b.x += b.vx * dt; b.z += b.vz * dt; b.a += b.w * dt; const c = Math.cos(b.a), s = Math.sin(b.a), p = this.poly[i]; for (let k = 0; k < 8; k++) { const [x, z] = this.rim[k]; p[k][0] = b.x + x * c + z * s; p[k][1] = b.z - x * s + z * c; } });
    for (let i = 0; i < B.length; i++) { for (let j = i + 1; j < B.length; j++) if (Math.hypot(B[i].x - B[j].x, B[i].z - B[j].z) < 2 * this.reach) this.touch(i, j, this.poly[j], dt); this.still.forEach((q, k) => { const [x0, x1] = span(q.p, 1, 0), [z0, z1] = span(q.p, 0, 1), b = B[i]; if (b.x > x0 - this.reach && b.x < x1 + this.reach && b.z > z0 - this.reach && b.z < z1 + this.reach) this.touch(i, 100 + k, q.p, dt); }); }
  }
  /** A spring without a bounce, at every corner that touches. */
  private touch(i: number, j: number, q: P2[], dt: number) {
    const a = this.beds[i], b = this.beds[j] as Bed | undefined, k = i * 1000 + j, h = meet(this.poly[i], q); if (!h) return; const L = corners(this.poly[i], q, h.n, h.m); if (!L.length) return; let most = 0;
    for (const [x, z, d] of L) { const u = speedAt(a, x, z), v = b ? speedAt(b, x, z) : [0, 0], c = (u[0] - v[0]) * h.n + (u[1] - v[1]) * h.m; most = Math.max(most, c); const f = Math.max(0, TU.bedSoft * d + TU.bedCalm * c) / L.length, s = (-(u[0] - v[0]) * h.m + (u[1] - v[1]) * h.n) /* along it: wet wood */, g = clamp(-s * 1500, -0.12 * f, 0.12 * f), fx = -f * h.n - g * h.m, fz = -f * h.m + g * h.n; push(a, fx, fz, x, z, dt); if (b) push(b, -fx, -fz, x, z, dt); }
    if (this.t - (this.on.get(k) ?? -9) > 0.6 && most > 0.05) this.touches.push({ x: L[0][0], z: L[0][1], v: most, a: i, b: j }); this.on.set(k, this.t); a.hit = 0; if (b) b.hit = 0;
  }
  /** Which one is under a place. */
  under(x: number, z: number, o = 0) { for (let i = 0; i < this.beds.length; i++) { const b = this.beds[i]; if (Math.abs(x - b.x) > this.reach || Math.abs(z - b.z) > this.reach) continue; const [u, v] = into(b, x, z); if (edge(u, v, this.rim).d > o) return i; } return -1; }
}

export type Met = { k: 'set' | 'up' | 'gone' | 'touch' | 'in' | 'out' | 'over' | 'there'; x: number; z: number; v: number; /** which garden or, from 100 on, which still thing */ a?: number; b?: number };
/** The pole on the bottom. */
export interface Pole { bed: number; x: number; z: number; t: number; /** how long he has stood at the end of the deck */ end: number; /** the way he leans on it, 0 to 1, and what goes into the garden, newtons */ lean: number; f: number; fx: number; fz: number }
/** Who walks there: the player, or somebody who does it for him. */
export interface Man { x: number; z: number; /** over the water */ y: number; yaw: number; speed: number; mode: string; go(x: number, z: number): void; stop(): void; /** what the garden gives him when he jumps off it */ add(vx: number, vz: number): void }
const OUTSIDE = 0.16, SIDE = 0.34, REACH = 2;
/** The hands and feet of one who stands on a garden. Whose clock it is calls: `below` (what he stands on), then `hands`, then `leans` while the pole is down, or lets him walk and calls `walked`. */
export class Poling {
  events: Met[] = []; pole: Pole | null = null; /** seconds until the pole is out of the water */ up = 0; /** the garden under him, or -1 */ on = -1; /** how much the ground under him has turned, all in all */ turned = 0; /** his feet over the deck, metres a second, less than 0: backwards */ gait = 0; swim = 0; haul: { t: number; x: number; y: number; z: number; bed: number; lx: number; lz: number; y1: number } | null = null; /** -1: it was taken from him, he has to press again */ want = 0; private last = -1; private inner: P2[];
  log = { sets: 0, gone: 0, set: 0, in: 0, top: 0 };
  constructor(public rafts: Rafts, public man: Man, /** what one goes round on garden i, its own frame: posts, a trunk */ private round_: (i: number) => readonly (readonly [x: number, z: number, r: number])[], /** where else one may step to from an edge */ private ashore: (x: number, z: number) => boolean = () => false) { this.inner = rim(rafts.shape, 0.32); }
  say(k: Met['k'], v = 0, x = this.man.x, z = this.man.z) { this.events.push({ k, x, z, v }); }
  get hauling() { return !!this.haul; }
  /** The garden he stands on. `carry`: nobody else takes him along. */
  below(carry: boolean) {
    const m = this.man, S = this.rafts.shape, on = m.mode === 'ground' && !this.haul && m.y < S.y + 0.3 && m.y > S.y - 0.35 ? this.rafts.under(m.x, m.z) : -1;
    if (on >= 0) { const b = this.rafts.beds[on], da = b.a - b.was[2]; if (carry && !this.pole) { const [lx, lz] = into({ x: b.was[0], z: b.was[1], a: b.was[2] }, m.x, m.z); m.go(...out(b, lx, lz)); m.yaw += da; } this.turned += da; if (on !== this.last) this.say('over', on); this.last = on; this.log.top = Math.max(this.log.top, Math.hypot(b.vx, b.vz)); } return (this.on = on);
  }
  /** The key goes down, or up. (wx, wz) is the way he walks. */
  hands(dt: number, held: boolean, wx: number, wz: number, mag: number) { this.up = Math.max(0, this.up - dt); if (this.pole && (!held || this.pole.bed !== this.on)) this.lift('up'); if (!this.pole && held && !this.up && this.on >= 0 && this.want >= 0) this.put(this.on, wx, wz, mag); if (!held) this.want = 0; }
  /** After a step without the pole: `jump` whether he means to leave the ground, `air` whether he was in it before. */
  walked(dt: number, wx: number, wz: number, mag: number, jump: boolean, air: boolean) {
    const m = this.man, on = this.on, b = on >= 0 ? this.rafts.beds[on] : null; if (b && !jump && !(mag > 0.1 && this.firm(m.x + (wx / mag) * 0.75, m.z + (wz / mag) * 0.75, on))) this.hem(on); if (!air && m.mode === 'air' && b) m.add(...speedAt(b, m.x, m.z)); this.gait = m.speed; if (b) this.round(on);
    if (m.mode === 'swim') { if (!this.swim) { this.log.in++; this.say('in'); } this.swim += dt; if (mag > 0.4 && this.swim > 0.25) this.grab(wx / mag, wz / mag); } else this.swim = 0;
  }
  /** Is there something to step on: another garden that lies against this one, a landing, a stair? */
  private firm(x: number, z: number, i: number) { const u = this.rafts.under(x, z); return (u >= 0 && u !== i) || this.ashore(x, z) || this.rafts.still.some(q => q.y > 0.2 && q.y < 1.2 && edge(x, z, q.p).d > 0); }
  /** Never over the edge by accident: his step stops there, unless he jumps or there is something to step on. */
  private hem(i: number) { const b = this.rafts.beds[i], m = this.man, y = this.rafts.shape.y, [x0, z0] = into(b, m.x, m.z); let x = x0, z = z0; for (let k = 0; k < 3; k++) { const q = edge(x, z, this.inner); if (q.d >= 0) break; x += q.nx * q.d; z += q.nz * q.d; } if (x !== x0 || z !== z0) { m.go(...out(b, x, z)); if (m.mode === 'air' && m.y > y - 0.3) { m.mode = 'ground'; m.y = y; m.stop(); } } }
  /** Round the posts and the tree, not through them. */
  round(i: number) { const b = this.rafts.beds[i], m = this.man, [x, z] = into(b, m.x, m.z); for (const [a, c, r] of this.round_(i)) { const dx = x - a, dz = z - c, d = Math.hypot(dx, dz); if (d < r && d > 1e-4) m.go(...out(b, a + (dx / d) * r, c + (dz / d) * r)); } }
  /** How far the nearest edge is. */
  near() { if (this.on < 0) return 9; const [x, z] = into(this.rafts.beds[this.on], this.man.x, this.man.z); return edge(x, z, this.rafts.rim).d; }
  put(i: number, wx: number, wz: number, mag: number) {
    const m = this.man, E = this.rafts.rim, b = this.rafts.beds[i], [x, z] = into(b, m.x, m.z), e = edge(x, z, E); if (e.d > TU.poleEdge) return; const fx = mag > 0.2 ? wx / mag : Math.sin(m.yaw), fz = mag > 0.2 ? wz / mag : Math.cos(m.yaw), [ax, az] = into({ x: 0, z: 0, a: b.a }, fx, fz); let X = x + ax * TU.poleAhead, Z = z + az * TU.poleAhead; const q = edge(X, Z, E); X += q.nx * (q.d + OUTSIDE); Z += q.nz * (q.d + OUTSIDE);
    const [PX, PZ] = out(b, X, Z); this.pole = { bed: i, x: PX, z: PZ, t: 0, end: 0, lean: 0, f: 0, fx: 0, fz: 0 }; m.stop(); this.log.sets++; this.say('set', 0, PX, PZ);
  }
  lift(k: 'up' | 'gone') { if (!this.pole) return; if (k === 'gone') { this.log.gone++; this.want = -1; } this.say(k, 0, this.pole.x, this.pole.z); this.pole = null; this.up = TU.poleUp; if (this.on >= 0) this.man.stop(); }
  /** He walks, and what his feet do goes into the garden. He himself stays with the pole: it is the deck that goes away under him. */
  leans(dt: number, wx: number, wz: number, mag: number) {
    const o = this.pole!, m = this.man, E = this.rafts.rim, b = this.rafts.beds[o.bed]; o.t += dt; this.log.set += dt; const [px, pz] = into(b, o.x, o.z), e = edge(px, pz, E); if (e.d > 0.5 || e.d < -1.35) return this.lift('gone');
    if (mag > 0.15) { wx /= mag; wz /= mag; m.yaw = dampAngle(m.yaw, Math.atan2(wx, wz), 9, dt); } else wx = wz = 0; const fx = Math.sin(m.yaw), fz = Math.cos(m.yaw), [ax, az] = into({ x: 0, z: 0, a: b.a }, fx, fz);
    // where he belongs: behind his hands, a step in from the edge
    let x = px + e.nx * (e.d - SIDE) - ax * TU.poleAhead, z = pz + e.nz * (e.d - SIDE) - az * TU.poleAhead, stop = 0; for (let k = 0; k < 3; k++) { const q = edge(x, z, this.inner); if (q.d >= 0) break; x += q.nx * q.d; z += q.nz * q.d; stop = Math.max(stop, q.nx * ax + q.nz * az); }
    const [X, Z] = out(b, x, z), pace = TU.run * TU.polePace, [ux, uz] = speedAt(b, m.x, m.z), dx = X - m.x, dz = Z - m.z, d = Math.hypot(dx, dz), s = Math.min(d, (pace + Math.hypot(ux, uz)) * dt); if (d > 1e-5) m.go(m.x + (dx / d) * s, m.z + (dz / d) * s); this.round(o.bed); m.y = this.rafts.shape.y; if (Math.hypot(m.x - o.x, m.z - o.z) > REACH) return this.lift('gone');
    if (stop > 0.5 && mag > 0.15) { if ((o.end += dt) > 0.5) return this.lift('gone'); } else o.end = 0; // the deck is at its end: the stroke is over
    // what goes into the deck: a man's push against his walk, and beside it what he holds by standing there
    const v = ux * wx + uz * wz /* more than 0: it goes the way he walks, and he stops it */, at = o.t < 1 ? TU.poleFirst : TU.poleForce + (TU.poleFirst - TU.poleForce) * Math.exp(-(o.t - 1) * 2.5), tired = v > 0 ? TU.poleBrake : Math.max(0, 1 - (v / pace) ** 2), near = clamp(1 - (d - 0.25) * 2); let f = mag > 0.15 ? at * tired * near * (stop > 0.5 ? 0 : 1) * clamp(o.t / 0.25) : 0; o.lean = damp(o.lean, mag > 0.15 ? f / TU.poleFirst : 0.15, 8, dt); o.f = f;
    let gx = -wx * f, gz = -wz * f; const sx = ux - wx * v, sz = uz - wz * v, sl = Math.hypot(sx, sz), h = (TU.poleHold * (mag > 0.15 ? 0.6 : 1)) / Math.max(sl, 0.18); gx -= sx * h; gz -= sz * h; o.fx = gx; o.fz = gz; push(b, gx, gz, m.x, m.z, dt);
    if (e.d > -0.05) { /* the edge has come up against the pole: it slides along it, and is held off */ const [nx, nz] = out({ x: 0, z: 0, a: b.a }, e.nx, e.nz), [qx, qz] = speedAt(b, o.x, o.z), k = clamp((e.d + 0.05) * 4 + Math.max(0, qx * nx + qz * nz) * 2.5) * TU.poleSide; push(b, -nx * k, -nz * k, o.x, o.z, dt); o.lean = Math.max(o.lean, (k / TU.poleSide) * 0.7); }
    const r = -(ux * fx + uz * fz); this.gait = Math.abs(r) < 0.35 && mag > 0.15 ? 0.35 : r; m.stop(); m.speed = Math.abs(this.gait); m.mode = 'ground';
  }
  /** Out of the water, over the nearest edge he swims against. */
  private grab(wx: number, wz: number) {
    const m = this.man, X = m.x + wx * 0.95, Z = m.z + wz * 0.95, i = this.rafts.under(X, Z), h = { t: 0, x: m.x, y: m.y, z: m.z }; if (i >= 0) { const [lx, lz] = into(this.rafts.beds[i], X + wx * 0.25, Z + wz * 0.25); this.haul = { ...h, bed: i, lx, lz, y1: this.rafts.shape.y }; } else for (const q of this.rafts.still) if (q.y > 0.2 && q.y < 1.2 && edge(X, Z, q.p).d > 0) { this.haul = { ...h, bed: -1, lx: X + wx * 0.3, lz: Z + wz * 0.3, y1: q.y }; break; } if (this.haul) this.say('out');
  }
  climbs(dt: number) { const h = this.haul!, m = this.man; h.t += dt / 0.7; const [X, Z] = h.bed >= 0 ? out(this.rafts.beds[h.bed], h.lx, h.lz) : [h.lx, h.lz], k = clamp(h.t), a = clamp(k * 1.7), b = clamp(k * 1.8 - 0.8); m.go(h.x + (X - h.x) * b, h.z + (Z - h.z) * b); m.y = h.y + (h.y1 - h.y) * a; m.stop(); m.speed = 1; if (h.t >= 1) { this.haul = null; m.mode = 'ground'; this.swim = 0; } }
}
