import * as THREE from 'three';
import { clamp, damp, dampAngle } from '../../core/math';
import type { Input } from '../../core/input';
import { Player, type FX } from '../../game/player';
import { TU } from '../../game/tuning';
import { Physics, type Col } from '../../world/physics';
import type { Terrain } from '../../world/terrain';
import { BED, DEEP, HALF, LAND, LONG, OLD, outline, QUAY, STAIR, STILL, type P2 } from './basin';
import { edge, into, out, push, Rafts, speedAt } from './raft';

/** What a hand can do to the player: the game's own Input, or a list of keys in a test. */
export type Hands = Pick<Input, 'lx' | 'ly' | 'down' | 'hit'>;
export type Event = { k: 'set' | 'up' | 'gone' | 'touch' | 'in' | 'out' | 'over' | 'there'; x: number; z: number; v: number };
/** The pole on the bottom. `gone`: why it came up by itself. */
export interface Pole { bed: number; x: number; z: number; t: number; /** how long he has stood at the end of the deck */ end: number; /** the way he leans on it, 0 to 1, and what goes into the garden, newtons */ lean: number; f: number; fx: number; fz: number }
/** Posts and the tree, in a garden's own frame: one goes round them. */
export const POSTS: P2[] = [[-2.7, -0.9], [-0.9, -0.9], [0.9, -0.9], [2.7, -0.9], [-2.7, 0.9], [-0.9, 0.9], [0.9, 0.9], [2.7, 0.9]], TREE: P2 = [0.4, 0.2];
const IN = outline(0.32), OUTSIDE = 0.16, SIDE = 0.34, REACH = 2;
/** Eight small boxes make a garden with its corners cut off. */
const parts = (() => { const { w, d, cut: c } = BED, L = [[0, 0, w / 2, d / 2 - c, 0], [0, 0, w / 2 - c, d / 2, 0]], h = (c * Math.SQRT2) / 2; for (const s of [1, -1]) for (const t of [1, -1]) L.push([s * (w / 2 - c / 2 - h * Math.SQRT1_2), t * (d / 2 - c / 2 - h * Math.SQRT1_2), h, h, Math.PI / 4]); return L; })();

export class Garden {
  time = 0; rafts = new Rafts(); ph: Physics; pl: Player; events: Event[] = []; pole: Pole | null = null; /** seconds until the pole is out of the water */ up = 0; /** the garden under him, or -1 */ on = -1; /** how much the ground under him has turned, all in all */ turned = 0; /** his feet over the deck, metres a second, less than 0: backwards */ gait = 0; swim = 0; private haul: { t: number; x: number; y: number; z: number; bed: number; lx: number; lz: number; y1: number } | null = null; private want = 0; private last = -1; private cols: Col[][];
  log = { start: -1, there: -1, sets: 0, gone: 0, set: 0, in: 0, touches: [] as number[], hard: 0, stop: -1, top: 0, far: 0 };
  constructor(fx: FX) {
    const t = { height: (x: number, z: number) => this.ground(x, z), normal: () => [0, 1, 0], sample: () => 0, sand: 'sand', path: 'path', fresh: () => -99 };
    this.ph = new Physics(t as unknown as Terrain); this.pl = new Player(this.ph, fx, { level: (x, z) => Math.abs(x) < HALF && Math.abs(z) < LONG ? 0 : -99, updraft: () => 0, wind: () => [0, 0, 0] }); this.pl.disc = 'tools'; this.pl.noGlide = true; this.pl.place(STAIR.x, 0.1, LONG - STAIR.n * STAIR.run + 0.8, Math.PI);
    const wall = (x0: number, x1: number, z0: number, z1: number, y: number) => this.ph.add({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, y0: DEEP, y1: y, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, s: 0, c: 1, surf: 'stone' }); for (const q of STILL) if (q.name !== 'the stair' && q.name !== 'lower wall') { const X = q.p.map(p => p[0]), Z = q.p.map(p => p[1]); wall(Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z), q.y); }
    this.cols = this.rafts.beds.map(() => parts.map(([, , hw, hd]) => this.ph.add({ x: 0, z: 0, y0: -BED.under, y1: BED.y, hw, hd, s: 0, c: 1, surf: 'wood', dyn: true }))); this.lay();
  }
  /** The bottom, the lower quay and the stair down from it. */
  private ground(x: number, z: number) { if (z < LONG && Math.abs(x - STAIR.x) < STAIR.wide / 2) { const d = LONG - z, end = STAIR.n * STAIR.run; if (d < end) return QUAY - STAIR.rise * STAIR.n * (d / end) * (QUAY / (STAIR.rise * STAIR.n)) * 1; if (d < end + 2) return -(d - end) * 0.7 * 1.0; } return z >= LONG ? QUAY : DEEP; }
  private lay() { this.rafts.beds.forEach((b, i) => parts.forEach(([x, z, , , a], k) => { const c = this.cols[i][k], [X, Z] = out(b, x, z); c.x = X; c.z = Z; c.s = Math.sin(b.a + a); c.c = Math.cos(b.a + a); })); }
  private say(k: Event['k'], v = 0, x = this.pl.p.x, z = this.pl.p.z) { this.events.push({ k, x, z, v }); }

  step(dt: number, inp: Hands, yaw: number, pitch: number, aim: THREE.Vector3) {
    this.time += dt; const { pl, rafts } = this, p = pl.p, was = p.clone(); rafts.step(dt); this.lay(); this.up = Math.max(0, this.up - dt);
    for (const q of rafts.touches) { this.say('touch', q.v, q.x, q.z); if (q.a === this.on || q.b === this.on) { this.log.touches.push(q.v); this.log.hard = Math.max(this.log.hard, q.v); if (q.b === 104 || (q.b >= 100 && q.b < 200 && this.on >= 0 && p.z < -25)) this.log.stop = q.v; } } rafts.touches.length = 0;
    const foot = pl.mode === 'ground' && !this.haul, on = foot && p.y < BED.y + 0.3 && p.y > BED.y - 0.35 ? rafts.under(p.x, p.z) : -1;
    if (on >= 0) { const b = rafts.beds[on], [lx, lz] = into({ x: b.was[0], z: b.was[1], a: b.was[2] }, p.x, p.z), [X, Z] = out(b, lx, lz), da = b.a - b.was[2]; if (!this.pole) { p.x = X; p.z = Z; pl.yaw += da; } this.turned += da; if (on !== this.last) this.say('over', on); this.last = on; if (this.log.start < 0) this.log.start = this.time; this.log.top = Math.max(this.log.top, Math.hypot(b.vx, b.vz)); } this.on = on;
    const sy = Math.sin(yaw), cy = Math.cos(yaw), wx = inp.lx * cy - inp.ly * sy, wz = -inp.lx * sy - inp.ly * cy, mag = Math.min(1, Math.hypot(wx, wz));
    if (this.pole && (!inp.down('use') || this.pole.bed !== on)) this.lift('up');
    if (!this.pole && inp.down('use') && !this.up && on >= 0 && this.want >= 0) this.put(on, wx, wz, mag); if (!inp.down('use')) this.want = 0;
    if (this.haul) this.climb(dt); else if (this.pole) this.lean(dt, wx, wz, mag); else {
      const air = pl.mode === 'air', b = on >= 0 ? rafts.beds[on] : null; pl.update(dt, inp as Input, yaw, pitch, aim); if (on >= 0 && !inp.down('jump') && !(mag > 0.1 && this.firm(p.x + (wx / mag) * 0.75, p.z + (wz / mag) * 0.75, on))) this.hem(on); if (!air && pl.mode === 'air' && b) { const [vx, vz] = speedAt(b, p.x, p.z); pl.v.x += vx; pl.v.z += vz; } this.gait = pl.speed; if (on >= 0) this.round(on);
      if (pl.mode === 'swim') { if (!this.swim) { this.log.in++; this.say('in'); } this.swim += dt; if (mag > 0.4 && this.swim > 0.25) this.grab(wx / mag, wz / mag); } else this.swim = 0;
    }
    pl.prev.copy(was); this.log.far = Math.max(this.log.far, 50 - p.z); if (this.log.there < 0 && foot && p.z < LAND.z1 && p.y > 0.3 && this.on < 0 && p.x > LAND.x0 && p.x < LAND.x1) { this.log.there = this.time; this.say('there'); }
  }
  /** Is there something to step on: another garden that lies against this one, the landing, the stair? */
  private firm(x: number, z: number, i: number) { const u = this.rafts.under(x, z); return (u >= 0 && u !== i) || (z > LONG - 5 && Math.abs(x - STAIR.x) < STAIR.wide / 2) || STILL.some(q => q.y > 0.2 && q.y < 1.2 && edge(x, z, q.p).d > 0); }
  /** Never over the edge by accident: his step stops there, unless he jumps or there is something to step on. */
  private hem(i: number) { const b = this.rafts.beds[i], p = this.pl.p, [x0, z0] = into(b, p.x, p.z); let x = x0, z = z0; for (let k = 0; k < 3; k++) { const q = edge(x, z, IN); if (q.d >= 0) break; x += q.nx * q.d; z += q.nz * q.d; } if (x !== x0 || z !== z0) { const [X, Z] = out(b, x, z); p.x = X; p.z = Z; if (this.pl.mode === 'air' && this.pl.v.y <= 0 && p.y > BED.y - 0.3) { this.pl.mode = 'ground'; p.y = BED.y; this.pl.v.set(0, 0, 0); } } }
  /** Round the posts and the tree, not through them. */
  private round(i: number) { const b = this.rafts.beds[i], p = this.pl.p, [x, z] = into(b, p.x, p.z); for (const [a, c] of i === 7 ? [TREE] : POSTS) { const dx = x - a, dz = z - c, d = Math.hypot(dx, dz), r = i === 7 ? 0.62 : 0.34; if (d < r && d > 1e-4) { const [X, Z] = out(b, a + (dx / d) * r, c + (dz / d) * r); p.x = X; p.z = Z; } } }
  /** Is there an edge near enough? Answers with how far, for the page. */
  near() { if (this.on < 0) return 9; const p = this.pl.p, [x, z] = into(this.rafts.beds[this.on], p.x, p.z); return edge(x, z).d; }
  private put(i: number, wx: number, wz: number, mag: number) {
    const p = this.pl.p, b = this.rafts.beds[i], [x, z] = into(b, p.x, p.z), e = edge(x, z); if (e.d > TU.poleEdge) return; const fx = mag > 0.2 ? wx / mag : Math.sin(this.pl.yaw), fz = mag > 0.2 ? wz / mag : Math.cos(this.pl.yaw), [ax, az] = into({ x: 0, z: 0, a: b.a }, fx, fz); let X = x + ax * TU.poleAhead, Z = z + az * TU.poleAhead; const q = edge(X, Z); X += q.nx * (q.d + OUTSIDE); Z += q.nz * (q.d + OUTSIDE);
    const [PX, PZ] = out(b, X, Z); this.pole = { bed: i, x: PX, z: PZ, t: 0, end: 0, lean: 0, f: 0, fx: 0, fz: 0 }; this.pl.v.set(0, 0, 0); this.log.sets++; this.say('set', 0, PX, PZ);
  }
  private lift(k: 'up' | 'gone') { if (!this.pole) return; if (k === 'gone') { this.log.gone++; this.want = -1; } this.say(k, 0, this.pole.x, this.pole.z); this.pole = null; this.up = TU.poleUp; const b = this.rafts.beds[this.on]; if (!b) return; this.pl.v.set(0, 0, 0); }
  /** He walks, and what his feet do goes into the garden. He himself stays with the pole: it is the deck that goes away under him. */
  private lean(dt: number, wx: number, wz: number, mag: number) {
    const o = this.pole!, pl = this.pl, p = pl.p, b = this.rafts.beds[o.bed]; o.t += dt; this.log.set += dt; const [px, pz] = into(b, o.x, o.z), e = edge(px, pz); if (e.d > 0.5 || e.d < -1.35) return this.lift('gone');
    if (mag > 0.15) { wx /= mag; wz /= mag; pl.yaw = dampAngle(pl.yaw, Math.atan2(wx, wz), 9, dt); } else wx = wz = 0; const fx = Math.sin(pl.yaw), fz = Math.cos(pl.yaw), [ax, az] = into({ x: 0, z: 0, a: b.a }, fx, fz);
    // where he belongs: behind his hands, a step in from the edge
    let x = px + e.nx * (e.d - SIDE) - ax * TU.poleAhead, z = pz + e.nz * (e.d - SIDE) - az * TU.poleAhead, stop = 0; for (let k = 0; k < 3; k++) { const q = edge(x, z, IN); if (q.d >= 0) break; x += q.nx * q.d; z += q.nz * q.d; stop = Math.max(stop, q.nx * ax + q.nz * az); }
    const [X, Z] = out(b, x, z), pace = TU.run * TU.polePace, [ux, uz] = speedAt(b, p.x, p.z), dx = X - p.x, dz = Z - p.z, d = Math.hypot(dx, dz), s = Math.min(d, (pace + Math.hypot(ux, uz)) * dt); if (d > 1e-5) { p.x += (dx / d) * s; p.z += (dz / d) * s; } this.round(o.bed); p.y = BED.y; if (Math.hypot(p.x - o.x, p.z - o.z) > REACH) return this.lift('gone');
    if (stop > 0.5 && mag > 0.15) { if ((o.end += dt) > 0.5) return this.lift('gone'); } else o.end = 0; // the deck is at its end: the stroke is over
    // what goes into the deck: a man's push against his walk, and beside it what he holds by standing there
    const v = ux * wx + uz * wz /* more than 0: it goes the way he walks, and he stops it */, at = o.t < 1 ? TU.poleFirst : TU.poleForce + (TU.poleFirst - TU.poleForce) * Math.exp(-(o.t - 1) * 2.5), tired = v > 0 ? TU.poleBrake : Math.max(0, 1 - (v / pace) ** 2), near = clamp(1 - (d - 0.25) * 2); let f = mag > 0.15 ? at * tired * near * (stop > 0.5 ? 0 : 1) * clamp(o.t / 0.25) : 0; o.lean = damp(o.lean, mag > 0.15 ? f / TU.poleFirst : 0.15, 8, dt); o.f = f;
    let gx = -wx * f, gz = -wz * f; const sx = ux - wx * v, sz = uz - wz * v, sl = Math.hypot(sx, sz), h = (TU.poleHold * (mag > 0.15 ? 0.6 : 1)) / Math.max(sl, 0.18); gx -= sx * h; gz -= sz * h; o.fx = gx; o.fz = gz; push(b, gx, gz, p.x, p.z, dt);
    if (e.d > -0.05) { /* the edge has come up against the pole: it slides along it, and is held off */ const [nx, nz] = out({ x: 0, z: 0, a: b.a }, e.nx, e.nz), [qx, qz] = speedAt(b, o.x, o.z), k = clamp((e.d + 0.05) * 4 + Math.max(0, qx * nx + qz * nz) * 2.5) * TU.poleSide; push(b, -nx * k, -nz * k, o.x, o.z, dt); o.lean = Math.max(o.lean, (k / TU.poleSide) * 0.7); }
    const r = -(ux * fx + uz * fz); this.gait = Math.abs(r) < 0.35 && mag > 0.15 ? 0.35 : r; pl.speed = Math.abs(this.gait); pl.v.set(0, 0, 0); pl.mode = 'ground';
  }
  /** Out of the water, over the nearest edge he swims against. */
  private grab(wx: number, wz: number) {
    const p = this.pl.p, X = p.x + wx * 0.95, Z = p.z + wz * 0.95, i = this.rafts.under(X, Z); if (i >= 0) { const [lx, lz] = into(this.rafts.beds[i], X + wx * 0.25, Z + wz * 0.25); this.haul = { t: 0, x: p.x, y: p.y, z: p.z, bed: i, lx, lz, y1: BED.y }; } else for (const q of STILL) if (q.y > 0.2 && q.y < 1.2 && edge(X, Z, q.p).d > 0) { this.haul = { t: 0, x: p.x, y: p.y, z: p.z, bed: -1, lx: X + wx * 0.3, lz: Z + wz * 0.3, y1: q.y }; break; } if (this.haul) this.say('out');
  }
  private climb(dt: number) { const h = this.haul!, p = this.pl.p; h.t += dt / 0.7; const [X, Z] = h.bed >= 0 ? out(this.rafts.beds[h.bed], h.lx, h.lz) : [h.lx, h.lz], k = clamp(h.t), a = clamp(k * 1.7), b = clamp(k * 1.8 - 0.8); p.set(h.x + (X - h.x) * b, h.y + (h.y1 - h.y) * a, h.z + (Z - h.z) * b); this.pl.v.set(0, 0, 0); this.pl.speed = 1; if (h.t >= 1) { this.haul = null; this.pl.mode = 'ground'; this.swim = 0; } }
  get hauling() { return !!this.haul; }
}
export { OLD };
