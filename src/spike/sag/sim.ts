import * as THREE from 'three';
import { clamp, damp, dampAngle, smooth } from '../../core/math';
import type { Action, Input } from '../../core/input';
import { Player, type FX } from '../../game/player';
import { Physics, type Col } from '../../world/physics';
import type { Terrain } from '../../world/terrain';
import { BLOCKS, COILS, floor, FRAME, HORNS, HUNG, LIFTS, PRACTICE, SLOT, START, STONES, TOOTH, wind, type Horn } from './ground';
import { folk, One } from './folk';
import { bump, go } from './ride';
import { HANG, Line, rider, type P3, type Rider, type Tie } from './rope';
import { along, lift, ride, ROPE, type End } from './rule';

/** What a hand can do to the player: the game's own Input, or a list of keys in a test. */
export type Hands = Pick<Input, 'lx' | 'ly' | 'down' | 'hit'>;
export type Event = { k: 'on' | 'off' | 'turn' | 'grip' | 'hand' | 'letgo' | 'catch' | 'change' | 'miss' | 'throw' | 'bite' | 'tied' | 'belt' | 'home' | 'no' | 'bump' | 'net' | 'back' | 'frame' | 'lift' | 'stone' | 'whistle' | 'laugh' | 'thanks' | 'ropes' | 'heave'; x: number; y: number; z: number; v: number; line?: Line };
/** Where a throw would go, and how the line would hang under whoever threw it. */
export interface Look { from: Tie; to: Tie; L: number; end: End }
export const KG = 80, STONE = 80;
const Q: P3 = { x: 0, y: 0, z: 0 }, dist = (a: P3, b: P3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

export class Sag {
  time = 0; ph: Physics; pl: Player; lines: Line[] = []; events: Event[] = []; people: One[] = [];
  /** ropes in the bag; none until one has taken them */ bag = 0; has = false; /** the end at the belt, and where its other end is tied */ belt: Tie | null = null; /** how much of it is out */ out = 0; look: Look | null = null; /** how a rope will hang under him, drawn before he goes: from where to where, and where he will come to a stand (0: he gets there). `sure`: it hangs there already */ preview: { a: P3; b: P3; turn: number; sure: boolean } | null = null; private sketchT = 0; /** how long the line key is down */ hold = 0; shake: { line: Line; t: number } | null = null; fly: { from: Tie; to: Tie; t: number; T: number; bit: boolean } | null = null; seen = false; private seekT = 0;
  /** hanging on a rope */ on: Rider | null = null; private from: 1 | -1 = 1; private ease = { t: 1, T: 0.2, x: 0, y: 0, z: 0 }; mount: { t: number; T: number; line: Line; d: 1 | -1; v: number; x: number; y: number; z: number } | null = null; armed = false; private kept = { t: -9, v: 0, line: null as Line | null }; private left = { t: -9, line: null as Line | null }; /** how far the knees are up, to clear the ground */ tuck = 0; heave: { t: number; T: number; x: number; y: number; z: number; X: number; Y: number; Z: number } | null = null; private grass = 0;
  stone = false; stones: { x: number; y: number; z: number }[]; private busy = 0;
  frame = 0; level = false; private frameY = PRACTICE[1].y + HANG;
  lifts = LIFTS.map(l => ({ ...l, u: 0, v: 0, rest: 0 })); lift = -1;
  /** where he last stood */ stand = { x: START.x, y: START.y, z: START.z, yaw: Math.PI }; deepT = 0; private standT = 0; over = false; /** how far along he has been, by the horns of the way */ far = 0;
  log = { first: -1, rides: 0, there: 0, short: 0, hands: 0, coat: 0, hung: 0, home: 0, thrown: 0, carried: 0, changes: 0, missed: 0, nets: 0, back: 0, backT: [] as number[], lifts: 0, teeth: 0, behind: 0, fetched: -1, whistles: 0, letgo: 0, caught: 0, left: 0, shortAt: [] as string[] };
  constructor(fx: FX, public low = false, alone = false) {
    const t = { height: (x: number, z: number) => floor(x, z, low), normal: (x: number, z: number, e = 0.8) => { const a = (floor(x - e, z, low) - floor(x + e, z, low)) / (2 * e), b = (floor(x, z - e, low) - floor(x, z + e, low)) / (2 * e), l = Math.hypot(a, 1, b); return [a / l, 1 / l, b / l]; }, sample: () => 0, sand: 'sand', path: 'path', fresh: () => -99 };
    this.ph = new Physics(t as unknown as Terrain); this.pl = new Player(this.ph, fx, { level: () => -999, updraft: () => 0, wind: () => [0, 0, 0] }); this.pl.disc = 'tools';
    for (const b of BLOCKS) this.ph.add({ x: b.x, z: b.z, y0: b.y0, y1: b.tag === 'deep' && low ? 85 : b.y1, hw: b.w, hd: b.d, s: 0, c: 1, tag: b.tag, surf: b.tag === 'net' ? 'cloth' : b.tag === 'deck' || b.tag === 'house' || b.tag === 'rungs' ? 'wood' : 'stone', climb: !!b.climb, ...(b.r ? { r: b.r } : {}), ...(b.ramp !== undefined ? { ramp: b.ramp } : {}) } as Col);
    for (const [n, a, b] of HUNG) { const l = this.hang(this.top(a), this.top(b)); l.name = n; l.thick = n === 'old' ? 0.05 : 0.021; } this.stones = STONES.map(s => ({ x: s.x, y: this.ph.ground(s.x, s.z, 30, 0).y, z: s.z })); this.pl.place(START.x, START.y, START.z, Math.PI); if (!alone) this.people = folk(this);
  }
  top(h: Horn): Tie { return { x: h.x, y: h.y + HANG, z: h.z }; }
  hang(a: Tie, b: Tie, mine = false) { const l = new Line(a, b); l.mine = mine; l.t0 = this.time; this.lines.push(l); return l; }
  named(n: string) { return this.lines.find(l => l.name === n)!; }
  /** A rope from one place to another, whoever hung it. */
  between(a: P3 | null, b: P3, about: P3 = a!) { const by = (h: P3, t: Tie, r: number) => Math.hypot(t.x - h.x, t.z - h.z) < r && Math.abs(t.y - h.y - HANG) < 3; return this.lines.find(l => (a ? by(a, l.a, 3.4) || by(a, l.b, 3.4) : by(about, l.a, 16) || by(about, l.b, 16)) && ((by(b, l.b, a ? 3.4 : 16) && (l.b.z < l.a.z || !!a)) || (by(b, l.a, a ? 3.4 : 16) && (l.a.z < l.b.z || !!a)))) ?? null; }
  say(k: Event['k'], v = 1, p: P3 = this.pl.p, line?: Line) { this.events.push({ k, v, x: p.x, y: p.y, z: p.z, line }); }
  get kg() { return KG + (this.stone ? STONE : 0); }
  /** the same wind on every line, for a test */ air: number | null = null;
  /** Steps of wind along a line. */
  blow(l: Line) { if (this.air !== null) return this.air; const [to, k] = wind((l.a.x + l.b.x) / 2, (l.a.z + l.b.z) / 2, this.time, this.over); return k ? along(to, k, l.way) : 0; }

  step(dt: number, inp: Hands | null, yaw: number, pitch: number, aim: THREE.Vector3) {
    this.time += dt; const { pl } = this; this.busy -= dt; for (const l of this.lines) { l.tight = Math.max(0, l.tight - dt * 2.6); if (l.on.length) this.hanging(l, dt); l.step(dt); }
    for (const o of this.people) if (!o.asleep) o.step(dt); this.frames(dt); this.lifting(dt); if (inp?.hit('ally')) this.whistle();
    if (this.on) this.riding(dt, inp, yaw, aim); else if (this.mount) this.mounting(dt); else if (this.heave) this.heaving(dt); else if (this.lift >= 0) this.lifted(dt); else this.going(dt, inp, yaw, pitch, aim);
    this.rope(dt, inp, yaw, aim); this.count(dt); if ((this.sketchT -= dt) < 0) { this.sketchT = 1 / 20; this.sketch(yaw); }
  }
  /** The curve before he goes. It knows his weight, and nothing of the wind. */
  private sketch(yaw: number) {
    this.preview = null; if (this.pl.mode !== 'ground' || this.on || this.mount || this.heave || this.lift >= 0 || this.fly) return; const see = (a: P3, b: P3, sure: boolean, e = ride(Math.hypot(b.x - a.x, b.z - a.z), a.y - b.y, this.kg)) => { this.preview = { a, b, turn: e.end === 'there' ? 0 : Math.max(1.5, e.at ?? 1.5), sure }; };
    if (this.look) return see(this.look.from, this.look.to, false, this.look.end); if (this.belt) { const t = this.near(); if (dist(t, this.belt) > 3.6 && this.fits(this.belt, t)) see(t.y > this.belt.y ? t : this.belt, t.y > this.belt.y ? this.belt : t, false); return; } if (this.hold > 0) return; const n = this.start(yaw); if (n) see(n.d > 0 ? n.line.a : n.line.b, n.d > 0 ? n.line.b : n.line.a, true);
  }
  /** Everybody on one line, by the rule. */
  private hanging(l: Line, dt: number) {
    const w = this.blow(l); for (let i = l.on.length - 1; i >= 0; i--) { const r = l.on[i], mine = r === this.on, d = go(r, dt, w, k => { l.at(r.x, Q); Q.y -= HANG; this.say(k, Math.abs(r.v) || 1, Q, l); if (mine && k === 'turn' && l.L - r.x > 1 && r.x > 1) { this.log.short++; if (this.log.shortAt.length < 12) this.log.shortAt.push(l.name || 'own'); } }); if (d && r.who instanceof One) r.who.end = d; else if (d && mine) this.arrive(r, d); } bump(l.on);
  }

  // ── on foot and in the air: the game's own player
  private going(dt: number, inp: Hands | null, yaw: number, pitch: number, aim: THREE.Vector3) {
    const { pl } = this, p = pl.p, foot = pl.mode === 'ground', air = pl.mode === 'air', slow = this.stone || this.hold > 0.2; let jump = !!inp?.hit('jump');
    if (jump && foot && this.time - this.kept.t < ROPE.change * 0.7 && this.kept.v > 3 && this.kept.line) { const n = this.next(this.kept.line, p, yaw); if (n) { this.board(n.line, n.d, Math.min(ROPE.keep, this.kept.v), true); this.log.changes++; this.say('change', 1); return; } }
    if (jump && foot && this.busy <= 0) { const n = this.start(yaw); if (n) { this.mount = { t: 0, T: 0.24, line: n.line, d: n.d, v: 2, x: p.x, y: p.y, z: p.z }; pl.v.set(0, 0, 0); pl.buffer = 0; return; } const i = this.lifts.findIndex(l => Math.hypot(l.x - p.x, l.z - p.z) < 1.7 && Math.abs(p.y - l.y0 - (l.y1 - l.y0) * l.u) < 1.2 && l.u < 0.5); if (i >= 0) { this.lift = i; this.log.lifts++; this.say('lift', 1); return; } }
    if (air && (jump || (inp?.down('jump') && pl.airTime > 0.12 && this.time - this.left.t > 0.7)) /* pressed in the air, or still held from the jump: he takes what he can reach */) { const c = this.reach(); if (c) { this.catches(c.line, c.x); return; } }
    if (inp?.hit('use') && foot && this.busy <= 0) this.uses();
    const H = inp && { lx: inp.lx * (slow ? 0.62 : 1), ly: inp.ly * (slow ? 0.62 : 1), down: (a: Action) => (a === 'jump' || (a === 'sprint' && !slow)) && inp.down(a), hit: (a: Action) => a === 'jump' && jump }; pl.noGlide = this.stone; const vy = pl.v.y, was = pl.mode; pl.update(dt, H as unknown as Input, yaw, pitch, aim); if (pl.stun > 0) pl.stun = 0; pl.hard = false; pl.stamina = pl.maxStamina; pl.tired = false;
    p.x = clamp(p.x, -100, 140); p.z = clamp(p.z, -330, 58); if (this.belt) this.tether(); const under = pl.mode === 'ground' ? this.ph.ground(p.x, p.z, p.y, 0.4).col : null, tag = under?.tag;
    if (was !== 'ground' && pl.mode === 'ground') { if (tag === 'net') { this.log.nets++; this.say('net', clamp(-vy / 16, 0.2, 1)); if (vy < -6) { pl.v.y = Math.min(7, -vy * 0.36); pl.mode = 'air'; pl.airTime = 0.02; pl.apex = p.y; } } }
    if (pl.mode === 'ground') { const deep = !under || tag === 'deep'; if (deep) { if ((this.deepT += dt) > 1.1) this.back(); } else { this.deepT = 0; if ((this.standT -= dt) < 0 && tag !== 'net' && tag !== 'rungs' && this.ph.ground(p.x + pl.v.x * 0.12, p.z + pl.v.z * 0.12, p.y, 0.6).y > p.y - 0.7) { this.standT = 0.2; Object.assign(this.stand, { x: p.x, y: p.y, z: p.z, yaw: pl.yaw }); } } }
  }
  /** Back to where he last stood: nobody is hurt, and it does not take long. */
  back() { const s = this.stand, { pl } = this; this.log.back++; this.log.backT.push(this.time); this.deepT = 0; pl.place(s.x, s.y, s.z, s.yaw); this.say('back', 1); }
  private uses() {
    const p = this.pl.p; if (Math.hypot(p.x - PRACTICE[1].x, p.z - PRACTICE[1].z) < 2.6 && !this.named('practice').on.length) { this.turn((this.frame + 1) % 3); this.busy = 0.6; return; }
    if (this.stone) { this.stone = false; const y = this.pl.yaw; this.stones.push({ x: p.x + Math.sin(y) * 0.7, y: this.ph.ground(p.x + Math.sin(y) * 0.7, p.z + Math.cos(y) * 0.7, p.y, 0.5).y, z: p.z + Math.cos(y) * 0.7 }); this.busy = 0.4; this.say('stone', 0); return; } const i = this.stones.findIndex(s => dist(s, p) < 1.7); if (i >= 0) { this.stones.splice(i, 1); this.stone = true; this.busy = 0.4; this.say('stone', 1); }
  }
  /** The frame at the end of the practice line: 2 m lower, level, 1 m higher. */
  turn(n: number) { this.frame = n; this.say('frame', n, PRACTICE[1]); }
  private frames(dt: number) { const y = PRACTICE[1].y + HANG + FRAME[this.frame], l = this.named('practice'); if (Math.abs(y - this.frameY) < 1e-4) return; this.frameY += clamp(y - this.frameY, -4 * dt, 4 * dt); l.b.y = this.frameY; l.set(); }

  // ── on to a rope, along it and off it
  /** The line one would go on to from here: the end that is at hand, and of several the one he looks along. */
  start(yaw: number): { line: Line; d: 1 | -1 } | null {
    const p = this.pl.p, sx = -Math.sin(yaw), cz = -Math.cos(yaw); let best = 0.1, out: { line: Line; d: 1 | -1 } | null = null; for (const l of this.lines) for (const d of [1, -1] as const) { const e = d > 0 ? l.a : l.b, h = Math.hypot(e.x - p.x, e.z - p.z); if (h > 2.8 || (Math.abs(p.y - e.y + HANG) > 1.2 && !(e.lip && Math.abs(p.y - e.y) < 1.2))) continue; const q = (l.ux * sx + l.uz * cz) * d - h * 0.05; if (q > best) { best = q; out = { line: l, d }; } } return out;
  }
  /** The line that goes on from where this one ends. */
  next(l: Line, e: P3, yaw: number, d: number = this.from) { const sx = -Math.sin(yaw), cz = -Math.cos(yaw); let best = -0.1, out: { line: Line; d: 1 | -1 } | null = null; for (const o of this.lines) if (o !== l) for (const k of [1, -1] as const) { const a = k > 0 ? o.a : o.b; if (Math.hypot(a.x - e.x, a.z - e.z) > 2.4 || Math.abs(a.y - e.y) > 3.2) continue; const q = (o.ux * (sx + l.ux * d * 0.6) + o.uz * (cz + l.uz * d * 0.6)) * k; if (q > best) { best = q; out = { line: o, d: k }; } } return out; }
  /** A rope he can lay hands on in the air. */
  reach() { const p = this.pl.p; let best = 1.25, out: { line: Line; x: number } | null = null; for (const l of this.lines) { const dx = p.x - l.a.x, dz = p.z - l.a.z, x = dx * l.ux + dz * l.uz; if (x < 1 || x > l.L - 1 || (l === this.left.line && this.time - this.left.t < 0.7)) continue; const s = Math.abs(dx * l.uz - dz * l.ux), y = l.y(x / l.L) - p.y; if (y < 0.9 || y > 3.4 || s >= best) continue; best = s; out = { line: l, x }; } return out; }
  private mounting(dt: number) { const m = this.mount!, { pl } = this; m.t += dt; const u = clamp(m.t / m.T); m.line.tight = Math.max(m.line.tight, u); m.line.awake = Math.max(m.line.awake, 0.05); pl.prev.copy(pl.p); pl.speed = 0; pl.yaw = dampAngle(pl.yaw, m.line.way + (m.d < 0 ? Math.PI : 0), 16, dt); const e = m.d > 0 ? m.line.a : m.line.b, k = smooth(0, 1, u) * 0.6; pl.p.x = m.x + (e.x - m.x) * k; pl.p.z = m.z + (e.z - m.z) * k; if (u >= 1) { this.mount = null; if (this.lines.includes(m.line)) this.board(m.line, m.d, m.v); } }
  private board(l: Line, d: 1 | -1, v: number, change = false) {
    const { pl } = this, p = pl.p, L = l.L, r = rider(l, this.kg, d > 0 ? 0.8 : L - 0.8, v * d); this.on = r; this.from = d; this.armed = false; l.take(r); l.at(r.x, Q); this.ease = { t: 0, T: change ? 0.16 : 0.2, x: p.x - Q.x, y: p.y - Q.y + HANG, z: p.z - Q.z }; this.log.rides++; if (this.log.first < 0) this.log.first = this.time; if (l.name === 'tooth' || this.toothy(l)) this.log.teeth++; pl.mode = 'air'; pl.buffer = 0; this.say('on', v, p, l);
  }
  private toothy(l: Line) { return l.mine && TOOTH.some(t => Math.hypot(t.x - l.a.x, t.z - l.a.z) < 4) && TOOTH.some(t => Math.hypot(t.x - l.b.x, t.z - l.b.z) < 4); }
  private catches(l: Line, x: number) { const { pl } = this, v = pl.v.x * l.ux + pl.v.z * l.uz, r = rider(l, this.kg, x, v, this.kg * 0.12); this.on = r; this.from = v >= 0 ? 1 : -1; this.armed = false; l.take(r); l.at(x, Q); this.ease = { t: 0, T: 0.22, x: pl.p.x - Q.x, y: pl.p.y - Q.y + HANG, z: pl.p.z - Q.z }; r.a = clamp(-v * 0.03, -0.5, 0.5); this.log.caught++; this.log.rides++; pl.buffer = 0; this.say('catch', clamp(-pl.v.y / 12, 0.3, 1), pl.p, l); }
  private riding(dt: number, inp: Hands | null, yaw: number, aim: THREE.Vector3) {
    const r = this.on!, l = r.line, { pl } = this, p = pl.p, sx = Math.sin(yaw), cz = Math.cos(yaw), ix = inp?.lx ?? 0, iy = inp?.ly ?? 0, wx = ix * cz - iy * sx, wz = -ix * sx - iy * cz, f = wx * l.ux + wz * l.uz; r.kg = this.kg; r.push = Math.abs(f) > 0.35 ? Math.sign(f) : 0; r.brake = !!inp?.down('down'); r.coat = !!inp?.down('sprint'); if (r.coat) this.log.coat += dt; if (r.hand) this.log.hands += dt; pl.prev.copy(p); if (Math.abs(r.v) > 0.4) this.from = r.v > 0 ? 1 : -1;
    const d = this.from, left = d > 0 ? l.L - r.x : r.x, way = r.v * d > 0.5 ? left / (r.v * d) : 99, e = d > 0 ? l.b : l.a; if (inp?.hit('jump')) { const n = left < 7 && r.v * d > 2.4 ? this.next(l, e, yaw) : null; if (n && way < ROPE.change + 0.2) this.armed = true; else if (n) { /* a little early: he stays where he is, and stands on the horn */ this.log.missed++; this.say('miss', 1); } else { this.letgo(r); return; } }
    this.ease.t += dt; const k = this.ease.t < this.ease.T ? 1 - smooth(0, 1, this.ease.t / this.ease.T) : 0; l.at(r.x, Q); const y = Q.y - HANG; p.set(Q.x + this.ease.x * k, y + this.ease.y * k, Q.z + this.ease.z * k); pl.v.set(l.ux * r.v, -r.s * r.v, l.uz * r.v); pl.speed = Math.abs(r.v); pl.yaw = dampAngle(pl.yaw, l.way + (Math.abs(r.v) > 0.6 ? (r.v < 0 ? Math.PI : 0) : r.push ? (r.push < 0 ? Math.PI : 0) : Math.cos(pl.yaw - l.way) < 0 ? Math.PI : 0), 9, dt);
    // the ground under the feet: knees up; more of it, and he stands
    const g = this.ph.ground(p.x, p.z, Q.y + 1.4, 0).y - y; this.tuck = damp(this.tuck, clamp((g + 0.12) / 0.9), 14, dt); if (g > -0.1 && Math.abs(r.v) > 1 && (this.grass -= Math.abs(r.v) * dt) < 0) { this.grass = 1.2; pl.fx.kick?.(p.x, y + g, p.z, -l.ux * d, -l.uz * d, 0.7); }
    if (g > 0.95 && r.x > 3.2 && r.x < l.L - 3.2) { if (g < 1.75) { this.off(r); pl.p.y = y + g; pl.mode = 'ground'; pl.v.y = 0; const v = Math.min(4, Math.abs(r.v)) * Math.sign(r.v); pl.v.set(l.ux * v, 0, l.uz * v); } else { /* the rope itself lies over an edge: up and on to it */ const s = r.v < 0 ? -1 : 1, a = this.perch({ x: p.x, y: y + g, z: p.z }, l.ux * s, l.uz * s); if (a) { this.off(r); this.heave = { t: 0, T: 0.85, x: p.x, y: p.y, z: p.z, X: a.x, Y: a.y, Z: a.z }; this.say('heave', 1); } else if (r.v) { r.x -= s * 0.12; r.v = -r.v * 0.2; this.say('bump', 1, p, l); } } } else if (this.belt) this.tether(r);
  }
  private off(r: Rider) { r.line.leave(r); this.on = null; this.tuck = 0; this.pl.apex = this.pl.p.y; this.pl.airTime = 0.1; this.pl.buffer = 0; this.pl.coyote = 0; this.left = { t: this.time, line: r.line }; this.standT = 0; this.say('off', Math.abs(r.v), this.pl.p, r.line); }
  private letgo(r: Rider) { const { pl } = this, l = r.line, c = 1 / Math.hypot(1, r.s), v = r.v * c; this.off(r); pl.mode = 'air'; pl.v.set(l.ux * v, -r.s * v + 1.4, l.uz * v); this.log.letgo++; this.say('letgo', Math.abs(r.v)); }
  private arrive(r: Rider, d: 1 | -1) {
    const { pl } = this, l = r.line, e = d > 0 ? l.b : l.a, v = Math.abs(r.v), ux = l.ux * d, uz = l.uz * d, yaw = this.yaw; if (r.who) return; if (d === this.from || v > 0.5) this.log.there++; if (this.armed) { const n = this.next(l, e, yaw, d); if (n) { this.off(r); pl.p.set(e.x - ux * 0.6, e.y - HANG, e.z - uz * 0.6); this.board(n.line, n.d, Math.min(ROPE.keep, v), true); this.log.changes++; this.say('change', 1); return; } } this.armed = false;
    this.off(r); const feet = e.y - HANG; const up = e.lip && this.perch(e, ux, uz); if (up) { this.heave = { t: 0, T: 0.85, x: pl.p.x, y: pl.p.y, z: pl.p.z, X: up.x, Y: up.y, Z: up.z }; this.say('heave', 1); return; }
    for (const q of [-0.75, 0.75, 0, -1.6, 1.6]) { const x = e.x + ux * q, z = e.z + uz * q, y = this.ph.ground(x, z, feet + 1, 0.1).y; if (Math.abs(y - feet) > 1.3) continue; let room = 0; while (room < 6 && Math.abs(this.ph.ground(x + ux * (room + 0.5), z + uz * (room + 0.5), y, 0.5).y - y) < 0.4) room += 0.5; const go = room >= 5 ? Math.min(v, 6) : 0; pl.p.set(x, y, z); pl.mode = 'ground'; pl.v.set(ux * go, 0, uz * go); pl.speed = go; pl.ground = null; this.kept = { t: this.time, v, line: l }; this.from = d; Object.assign(this.stand, { x, y, z, yaw: pl.yaw }); return; }
    pl.mode = 'air'; const w = Math.min(v, 5); pl.v.set(ux * w, 0, uz * w);
  }
  /** Where one stands after pulling oneself up over an edge. */
  private perch(e: P3, ux: number, uz: number): P3 | null { for (const a of [0, 0.5, -0.5, 1, -1, 1.4, -1.4]) { const s = Math.sin(a), c = Math.cos(a), x = e.x + (ux * c - uz * s) * 0.75, z = e.z + (uz * c + ux * s) * 0.75, y = this.ph.ground(x, z, e.y + 0.4, 0.2).y; if (y > e.y - 0.5 && !this.ph.resolve({ x, y, z }, 0.34, 1.6, 0.5)) return { x, y, z }; } return null; }
  private yaw = 0;
  private heaving(dt: number) { const h = this.heave!, { pl } = this; h.t += dt; const u = clamp(h.t / h.T), up = smooth(0, 0.75, u), on = smooth(0.55, 1, u); pl.prev.copy(pl.p); pl.p.set(h.x + (h.X - h.x) * on, h.y + (h.Y - h.y) * up, h.z + (h.Z - h.z) * on); pl.v.set(0, 0, 0); pl.speed = 0; if (u >= 1) { this.heave = null; pl.mode = 'ground'; Object.assign(this.stand, { x: h.X, y: h.Y, z: h.Z, yaw: pl.yaw }); } }

  // ── a rope over a block, a stone on the other end
  private lifting(dt: number) { for (let i = 0; i < this.lifts.length; i++) { const l = this.lifts[i]; if (this.lift === i) continue; if (l.u > 0 && (l.rest -= dt) < 0) l.u = Math.max(0, l.u - dt * 0.16); } }
  private lifted(dt: number) {
    const l = this.lifts[this.lift], { pl } = this, H = l.y1 - l.y0, v = lift(l.stone, this.kg); l.v = damp(l.v, v, 2.4, dt); l.u += (l.v * dt) / H; pl.prev.copy(pl.p); pl.mode = 'air'; pl.p.set(damp(pl.p.x, l.x, 8, dt), l.y0 + H * Math.min(1, l.u), damp(pl.p.z, l.z, 8, dt)); pl.v.set(0, l.v, 0); pl.speed = 0; pl.yaw = dampAngle(pl.yaw, Math.atan2(l.out[0], l.out[1]), 5, dt);
    if (l.u >= 1) { l.u = 1; l.v = 0; l.rest = 3; this.lift = -1; this.heave = { t: 0.35, T: 0.85, x: pl.p.x, y: pl.p.y, z: pl.p.z, X: l.x + l.out[0] * 2.3, Y: l.y1, Z: l.z + l.out[1] * 2.3 }; this.say('lift', 0); }
  }

  // ── the line of one's own
  /** What one can tie a rope to where one stands: a horn at hand, or one's own three-legged one. */
  near(p: P3 = this.pl.p): Tie { let best = 2.6, h: Horn | null = null; for (const q of HORNS) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (Math.abs(q.y - p.y) < 1 && d < best) { best = d; h = q; } } return h ? this.top(h) : { x: p.x, y: p.y + HANG, z: p.z, legs: true }; }
  /** May a rope hang there? Not through anything, not so that somebody on it would run into anything, not too steep and not too long. */
  fits(a: Tie, b: Tie) {
    const L = Math.hypot(b.x - a.x, b.z - a.z), D = Math.hypot(L, a.y - b.y); if (L < 3.2 || D > ROPE.long || Math.abs(a.y - b.y) > L * 1.35) return false; const ux = (b.x - a.x) / L, uz = (b.z - a.z) / L, k = (b.y - a.y) / L; if (this.ph.ray(a.x + ux * 1.2, a.y + k * 1.2, a.z + uz * 1.2, (ux * L) / D, (b.y - a.y) / D, (uz * L) / D, D * (1 - 2.4 / L), 0.4) < D * (1 - 2.4 / L) - 0.01) return false;
    for (let x = 3.2; x < L - 3.2; x += 0.8) { const u = x / L, y = a.y - (a.y - b.y) * u - 4 * u * (1 - u) * L * (ROPE.own + ROPE.kg * KG); if (this.ph.ground(a.x + ux * x, a.z + uz * x, y - 0.3, 0).y > y - HANG + 1.6) return false; } return true;
  }
  /** What the hook would bite, that way: a post, or the edge of rock or wood. Not snow, not nets, not a wall. */
  seek(aim: THREE.Vector3): Look | null {
    const p = this.pl.p, o = { x: p.x, y: p.y + 1.55, z: p.z }, from = this.belt ?? this.near(); let best = 0.085, to: Tie | null = null;
    for (const h of HORNS) { const t = this.top(h), dx = t.x - o.x, dy = t.y - o.y, dz = t.z - o.z, d = Math.hypot(dx, dy, dz); if (d > ROPE.reach || d < 3.5) continue; const c = Math.acos(clamp((dx * aim.x + dy * aim.y + dz * aim.z) / d, -1, 1)), lim = Math.max(0, c - 1.1 / d); if (lim >= best || this.ph.ray(o.x, o.y, o.z, dx / d, dy / d, dz / d, d - 0.7, 0.4) < d - 0.75) continue; if (!this.fits(from, t)) continue; best = lim; to = t; }
    if (!to) { const h = this.ph.strike(o.x, o.y, o.z, aim.x, aim.y, aim.z, ROPE.reach), t = h?.col?.tag; if (h && h.col && (t === 'rock' || t === 'deck' || t === 'grass')) { const f = Math.hypot(aim.x, aim.z) || 1, ax = aim.x / f, az = aim.z / f; let x = h.x, z = h.z; const top = this.ph.topAt(h.col, h.x + ax * 0.05, h.z + az * 0.05); if (h.y > top - 0.12) { let q = 0; while (q < 1.8 && this.ph.inside(h.col, x, z, 0)) { x -= ax * 0.1; z -= az * 0.1; q += 0.1; } if (q >= 1.8) x = NaN; } if (Number.isFinite(x) && h.y > top - 1.7) { const e: Tie = { x: x - ax * 0.05, y: top + 0.05, z: z - az * 0.05, lip: true }; const X = e.x - from.x, Z = e.z - from.z, F = Math.hypot(X, Z) || 1; if (dist(e, o) <= ROPE.reach && this.perch(e, X / F, Z / F) && this.fits(from, e)) to = e; } } }
    if (!to) return null; const L = Math.hypot(to.x - from.x, to.z - from.z); return { from, to, L, end: ride(L, from.y - to.y, this.kg) };
  }
  private rope(dt: number, inp: Hands | null, yaw: number, aim: THREE.Vector3) {
    this.yaw = yaw; const { pl } = this, foot = pl.mode === 'ground' && !this.on && !this.mount && !this.heave && this.lift < 0, p = pl.p, q = !!inp?.down('rise') && this.has;
    if (this.fly) { const f = this.fly; f.t += dt; if (!f.bit && f.t > f.T - 0.6) { f.bit = true; this.say('bite', 1, f.to); } if (f.t >= f.T) { this.fly = null; const l = this.hang(f.from, f.to, true); l.fresh(); this.log.hung++; this.say('tied', 1, f.from, l); } }
    if (this.belt) this.out = dist(this.belt, { x: p.x, y: p.y + 1.1, z: p.z });
    if (q) { this.hold += dt; if (this.hold > 0.2 && foot) { if ((this.seekT -= dt) < 0) { this.seekT = 1 / 30; this.look = this.fly ? null : this.seek(aim); } const s = this.look ? null : this.behind(yaw); if (s && s === this.shake?.line) { if ((this.shake.t += dt) > 1) { this.unhang(s); this.shake = null; this.hold = -99; } } else this.shake = s ? { line: s, t: 0 } : null; } else { this.look = null; this.shake = null; } return; }
    if (this.hold > 0 && !this.fly) { if (this.hold <= 0.2) this.tap(foot); else if (this.look && foot) { const { from, to } = this.look; if (this.belt) { this.belt = null; } else if (this.bag > 0) this.bag--; else { this.look = null; this.hold = 0; this.say('no', 1); return; } this.log.thrown++; const d = dist(p, to); this.fly = { from, to, t: 0, T: d / 42 + 0.6, bit: false }; this.say('throw', 1); } else if (foot && !this.shake) this.say('no', 0.6); } this.hold = 0; this.look = null; this.shake = null;
  }
  /** A line of his own that ends here, with nobody on it, when he looks back along it. */
  private behind(yaw: number) { const p = this.pl.p, sx = -Math.sin(yaw), cz = -Math.cos(yaw); if (this.belt || this.bag >= ROPE.carried) return null; for (const l of this.lines) { if (!l.mine || l.on.length) continue; for (const d of [1, -1]) { const e = d > 0 ? l.a : l.b; if (Math.hypot(e.x - p.x, e.z - p.z) < 2.6 && Math.min(Math.abs(p.y - e.y), Math.abs(p.y - e.y + HANG)) < 1.3 && (l.ux * sx + l.uz * cz) * d > 0.8) return l; } } return null; }
  unhang(l: Line) { this.lines = this.lines.filter(o => o !== l); this.bag++; this.log.home++; this.say('home', 1, this.pl.p, l); }
  /** A short press: the end of a rope is tied here, and one takes the other along; or the one he carries is tied here. */
  private tap(foot: boolean) {
    if (!foot || !this.has) return; const p = this.pl.p, t = this.near(); if (!this.belt) { if (this.bag <= 0) { this.say('no', 1); return; } this.bag--; this.belt = t; this.out = 0; this.say('belt', 1); return; }
    if (dist(t, this.belt) < 3.4 || dist(p, this.belt) < 3.6) { this.belt = null; this.bag++; this.say('home', 0.5); return; } if (!this.fits(this.belt, t)) { this.say('no', 1); return; } const l = this.hang(this.belt, t, true); l.fresh(); this.belt = null; this.log.hung++; this.log.carried++; this.say('tied', 1, p, l);
  }
  /** The rope at the belt is sixty metres long and not one more. */
  private tether(r?: Rider) { const b = this.belt!, p = this.pl.p, d = Math.hypot(p.x - b.x, p.y + 1.1 - b.y, p.z - b.z), most = ROPE.long - 0.6; if (d <= most) return; if (r) { const s = (p.x - b.x) * r.line.ux + (p.z - b.z) * r.line.uz; if (r.v * s > 0) { r.x -= (r.v * 1) / 120; r.v = 0; } return; } const dy = p.y + 1.1 - b.y; if (Math.abs(dy) > most - 1) { p.y = b.y + Math.sign(dy) * (most - 1) - 1.1; this.pl.v.y = Math.max(0, this.pl.v.y); } const h = Math.hypot(p.x - b.x, p.z - b.z) || 1, k = Math.min(1, Math.sqrt(Math.max(1, most * most - Math.min(dy * dy, (most - 1) ** 2))) / h); p.x = b.x + (p.x - b.x) * k; p.z = b.z + (p.z - b.z) * k; }

  private count(dt: number) {
    const p = this.pl.p; if ((!this.has || (this.bag < 1 && !this.belt)) && COILS.some((c, i) => (!this.has || i > 1) && Math.hypot(p.x - c.x, p.z - c.z) < 2.6 && Math.abs(p.y - c.y) < 1)) { this.has = true; this.bag = ROPE.carried; this.say('ropes', 1); } if (p.z < -65 && p.y > 80 && !this.on && this.pl.mode === 'ground') this.over = true;
    if (this.pl.mode === 'ground') { const w = [SLOT[0][0], SLOT[0][1], TOOTH[0], TOOTH[1], TOOTH[2], TOOTH[3], TOOTH[4]]; let i = w.length; while (i-- > 0) if (Math.abs(p.y - w[i].y) < 2 && p.z < w[i].z + 5 && p.x < 40) { this.far = Math.max(this.far, i + 1); break; } if (p.x > 40 && p.z < -100) this.far = 8; }
    void dt; this.log.left = this.lines.filter(l => l.mine).length;
  }
  whistle() { this.log.whistles++; this.say('whistle', 1); for (const o of this.people) if (dist(o.p, this.pl.p) < 70) { o.asked = true; if (!o.on) o.face(this.pl.p.x, this.pl.p.z, 60); } }

  /** Everything that somebody has left hanging. */
  save() { return { v: 1, lines: this.lines.filter(l => l.mine).map(l => [l.a, l.b]), belt: this.belt, bag: this.bag, has: this.has, frame: this.frame, over: this.over, far: this.far, stand: { ...this.stand } }; }
  load(s: ReturnType<Sag['save']>) { this.lines = this.lines.filter(l => !l.mine); for (const [a, b] of s.lines) this.hang({ ...a }, { ...b }, true); this.belt = s.belt; this.bag = s.bag; this.has = s.has; this.over = s.over; this.far = s.far; this.frame = s.frame; this.frameY = PRACTICE[1].y + HANG + FRAME[s.frame]; const l = this.named('practice'); l.b.y = this.frameY; l.set(); Object.assign(this.stand, s.stand); this.pl.place(s.stand.x, s.stand.y, s.stand.z, s.stand.yaw); }
}
