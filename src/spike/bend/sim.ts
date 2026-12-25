import * as THREE from 'three';
import { clamp, damp, dampAngle } from '../../core/math';
import type { Action, Input } from '../../core/input';
import { Player, type FX } from '../../game/player';
import { TU } from '../../game/tuning';
import { Physics } from '../../world/physics';
import type { Terrain } from '../../world/terrain';
import { BED, cm as laid, drift, LAMP, PANS, rise, SEA, SHORE, START, WAY, within } from './ice';
import { HOLD, strain } from './rule';
import { Field, weigh, type Load } from './wave';

/** What a hand can do to the player: the game's own Input, or a list of keys in a test. */
export type Hands = Pick<Input, 'lx' | 'ly' | 'down' | 'hit'>;
export interface Hole { x: number; z: number; r: number; t: number; /** which way the plates tip */ a: number }
export interface Star { x: number; z: number; t: number; r: number; a: number }
export type Event = { k: 'note' | 'star' | 'open' | 'in' | 'edge' | 'roll' | 'up' | 'crust' | 'dry' | 'throw' | 'lamp' | 'runners' | 'pan' | 'lost' | 'land'; x: number; z: number; v: number; cm: number };
/** How deep the ice is drawn under somebody who stands on four centimetres, in metres. In nature it is a hand's breadth on far thinner ice; a dish nobody sees teaches nobody. */
export const DEEP = 0.13, LIFE = 45 /* a hole skins over after this many seconds */, MOST = 12;
const PACE = { creep: 1.8, boots: { black: 6, white: 14 }, slide: { black: 2.6, white: 11 }, runners: { push: 6.5, slide: 0.35, run: 9.6, fast: 13 }, edge: 26, /** through deep snow */ deep: 4.8 }, LAG = 0.4;
/** Out of a hole: how long the arms pull, how fast one rolls, how long one lies there before getting up. */
export const UP = { heave: 1.3, v: 1.6, lie: 1.7 };
/** Thick ice gives less when a wave runs under it. */
export const gives = (c: number) => c >= SHORE || c <= 0 ? 0 : c <= 9 ? 1 : Math.max(0.12, (9 / c) ** 1.2);

export class Bend {
  time = 0; field = new Field(); holes: Hole[] = []; stars: Star[] = []; events: Event[] = []; ph: Physics; pl: Player;
  /** load over what the ice bears, now */ s = 0; /** its thickness under the feet */ c = SHORE; private open = 0; private starT = 0; private heavy = 0; private w = 0; private tickT = 0; low = false; braking = false; private v0 = 0; private heave = 0; private heaveV = 0; private pulse = 0; private pulseS = 0;
  runners = false; /** they lie by the lamp until somebody takes them */ has = false; private busy = 0;
  /** out of the water: how far on, where from, where to */ roll: { t: number; T: number; x: number; z: number; X: number; Z: number; a: number } | null = null; swimT = 0; private push = 0; atEdge = false; outAt = -1; crust = false; private fire = 0; private safe = { x: START.x, z: START.z };
  mate = { x: WAY[0][0], z: WAY[0][1], y: 0, yaw: Math.PI, speed: 0, low: false, i: 1, there: false, c: SHORE, w: 0, /** how long he has looked round for the other one, before the first black ice */ waits: 0 };
  chain: number[] = []; best = 0;
  /** What the page asks at the end. */ log = { in: [] as { t: number; v: number; cm: number; how: 'speed' | 'stop' | 'stand' | 'edge' }[], first: -1 /* foot on the ice */, across: -1, backAt: -1, back: 0, paces: { still: 0, creep: 0, run: 0, fast: 0, runners: 0 }, wet: 0 };
  /** without the picture of the ice, for tests that play for hours */ blind = false;
  constructor(fx: FX, public alone = false) {
    const t = { height: (x: number, z: number) => this.ground(x, z), normal: (x: number, z: number, e = 0.5) => { const a = (rise(x - e, z) - rise(x + e, z)) / (2 * e), b = (rise(x, z - e) - rise(x, z + e)) / (2 * e), l = Math.hypot(a, 1, b); return [a / l, 1 / l, b / l]; }, sample: (m: unknown) => (m === 'sand' ? 1 : 0), sand: 'sand', path: 'path', fresh: () => -99 };
    this.ph = new Physics(t as unknown as Terrain); this.pl = new Player(this.ph, fx, { level: (x, z) => this.water(x, z) ? SEA : -99, updraft: () => 0, wind: () => [0, 0, 0] }); this.pl.disc = 'tools' /* no element of its own: only boots and runners */; this.pl.noGlide = true; this.pl.place(START.x, rise(START.x, START.z), START.z, Math.PI);
  }
  /** Is a place in a hole, by at least `m`? */
  hole(x: number, z: number, m = 0) { for (const h of this.holes) if (Math.hypot(x - h.x, z - h.z) < h.r - m) return h; return null; }
  cm(x: number, z: number) { return this.hole(x, z) ? 0 : laid(x, z); }
  water(x: number, z: number) { return this.cm(x, z) <= 0; }
  /** How far the ice has gone down or up at a place. */
  bent(x: number, z: number) { const g = gives(laid(x, z)); return g ? this.field.at(x, z) * DEEP * g : 0; }
  ground(x: number, z: number) { return this.water(x, z) ? BED : rise(x, z) + this.bent(x, z); }
  say(k: Event['k'], v = 1, x = this.pl.p.x, z = this.pl.p.z) { this.events.push({ k, x, z, v, cm: this.c }); }

  step(dt: number, inp: Hands | null, yaw: number, pitch: number, aim: THREE.Vector3) {
    this.time += dt; const { pl } = this, p = pl.p; this.busy -= dt; this.heavy -= dt; this.pulse -= dt;
    for (let i = this.holes.length - 1; i >= 0; i--) { const h = this.holes[i]; if (this.time - h.t > LIFE && Math.hypot(h.x - p.x, h.z - p.z) > h.r + 1.5) this.holes.splice(i, 1); }
    if (this.roll) this.rolling(dt); else this.going(dt, inp, yaw, pitch, aim);
    p.x = clamp(p.x, -86, 284); p.z = clamp(p.z, -138, 138); if (!this.alone) this.goes(dt); this.press(dt); this.count(dt);
    if ((this.tickT += dt) >= this.field.step - 1e-6) { this.tickT -= this.field.step; const L: Load[] = [{ x: p.x, z: p.z, w: this.w }], m = this.mate, d = Math.hypot(m.x - p.x, m.z - p.z); if (!this.alone && d < 30) L.push({ x: m.x, z: m.z, w: m.w * clamp((30 - d) / 5) }); if (!this.blind) { this.field.tick(L); this.field.lay(); } }
  }
  private going(dt: number, inp: Hands | null, yaw: number, pitch: number, aim: THREE.Vector3) {
    const { pl } = this, p = pl.p, keep = { ...TU }, foot = pl.mode === 'ground', swim = pl.mode === 'swim', c = this.c = this.cm(p.x, p.z), ice = c > 0 && c < SHORE, black = clamp((14 - c) / 5), hold = !!inp?.down('down'), sp = pl.speed;
    // held low: slow, it is creeping; fast, it is the edges of the boots, and they stop dead
    if (hold && foot && ice && !this.low && !this.braking && sp > 3.6) { this.braking = true; this.v0 = sp; } if (!hold || !foot || !ice) { this.braking = false; } if (this.braking && sp < 1.2) { this.braking = false; if (this.v0 > 6) { this.heave = LAG; this.heaveV = this.v0; this.pulse = LAG + 0.12; this.pulseS = strain(5.8, c) * clamp((this.v0 - 4) / 4); } } this.low = hold && foot && !this.braking;
    if (hold && foot && !ice) this.low = true;
    if (ice) { const k = this.runners, wet = this.crust ? 0.5 : 1; TU.accel = k ? PACE.runners.push : PACE.boots.white + (PACE.boots.black - PACE.boots.white) * black; TU.friction = this.braking ? PACE.edge : k ? PACE.runners.slide : (PACE.slide.white + (PACE.slide.black - PACE.slide.white) * black) * wet; TU.turn = 8; if (k) { TU.run = PACE.runners.run; TU.sprint = PACE.runners.fast; } } else if (this.runners && c >= SHORE) { TU.run = TU.sprint = 2.6; TU.accel = 20; }
    if (ice && foot && drift(p.x, p.z) > 0.5) { TU.run = TU.sprint = this.runners ? 3.4 : PACE.deep; TU.friction = Math.max(TU.friction, 14); TU.accel = 14; }
    if (this.low) TU.friction = Math.max(TU.friction, 6); if (swim) TU.swim = this.swimT < 1.3 ? 0.35 /* no breath */ : this.swimT < 3.5 ? 1.5 : 2.6, TU.swimFast = TU.swim;
    const k = this.low ? 0.6 : 1, still = this.braking || this.busy > 0, H = inp && { lx: still ? 0 : inp.lx * k, ly: still ? 0 : inp.ly * k, down: (a: Action) => !(this.low && a === 'sprint') && a !== 'down' && inp.down(a), hit: (a: Action) => a === 'jump' && !swim && this.busy <= 0 && inp.hit(a) };
    const ox = p.x, oz = p.z, air = pl.mode === 'air'; pl.update(dt, H as unknown as Input, yaw, pitch, aim); Object.assign(TU, keep); if (pl.rescue) { pl.rescue = false; this.home(); return; }
    if (air && pl.mode === 'ground' && c > 0) { this.heavy = 0.2; if (c < SHORE) this.say('land', clamp(pl.fallV / 12, 0.2, 1)); }
    if (inp?.hit('mount') && this.has && pl.mode === 'ground' && pl.speed < 1.6 && this.busy <= 0) { this.runners = !this.runners; this.busy = 0.7; this.say('runners', +this.runners); }
    if (pl.mode === 'swim' || (pl.mode === 'air' && p.y < -0.4)) this.swims(dt, ox, oz, inp, yaw); else { this.swimT = 0; this.atEdge = false; this.push = 0; }
    // the wave that was running with them comes in under whoever has stopped
    if (this.heave > 0 && (this.heave -= dt) <= 0 && pl.mode === 'ground' && c >= 5.5 && c <= 15) { const h = 0.24 * (this.heaveV - 6); if (h > 0.1) { pl.v.y = Math.sqrt(2 * TU.gravity * 1.4 * h); pl.mode = 'air'; pl.airTime = 0.02; pl.apex = p.y; this.field.drop(p.x, p.z, -2.6); this.say('throw', h); } }
  }
  /** In the water: no farther than its rim, and out over it. */
  private swims(dt: number, ox: number, oz: number, inp: Hands | null, yaw: number) {
    const { pl } = this, p = pl.p, wet = (x: number, z: number) => !!this.hole(x, z, 0.35) || (laid(x, z) <= 0 && laid(x + Math.sign(x - ox) * 0.3, z + Math.sign(z - oz) * 0.3) <= 0); if (this.swimT === 0) this.say('in', clamp(-pl.v.y / 6, 0.4, 1)); this.swimT += dt; this.log.wet += dt;
    if (!wet(p.x, p.z) && wet(ox, oz)) { if (wet(p.x, oz)) p.z = oz; else if (wet(ox, p.z)) p.x = ox; else { p.x = ox; p.z = oz; } } else if (!wet(p.x, p.z)) { const h = this.hole(p.x, p.z); if (h) { const d = Math.hypot(p.x - h.x, p.z - h.z), k = (h.r - 0.4) / d; if (k < 1) { p.x = h.x + (p.x - h.x) * k; p.z = h.z + (p.z - h.z) * k; } } }
    if (pl.mode !== 'swim') return; const lx = inp?.lx ?? 0, ly = inp?.ly ?? 0, mag = Math.hypot(lx, ly), a = mag > 0.2 ? Math.atan2(lx * Math.cos(yaw) - ly * Math.sin(yaw), -lx * Math.sin(yaw) - ly * Math.cos(yaw)) : pl.yaw, near = this.rim(a, 0.95) < 0.95; if (near && !this.atEdge) this.say('edge'); this.atEdge = near; this.push = near && mag > 0.2 ? this.push + dt : 0;
    if (this.swimT > 1.6 && (inp?.hit('jump') || inp?.down('jump') && near || this.push > 2.2)) this.out(a);
  }
  /** How far it is to the edge that way. */
  private rim(a: number, most: number) { const p = this.pl.p, s = Math.sin(a), c = Math.cos(a); for (let d = 0.1; d < most; d += 0.1) if (!this.water(p.x + s * d, p.z + c * d)) return d; return most; }
  private out(a: number) {
    const p = this.pl.p; let to: { a: number; L: number } | null = null;
    for (const q of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.7, -1.7, 2.2, -2.2, 2.7, -2.7, 3.14]) { const b = a + q, d = this.rim(b, 1.3); if (d >= 1.3) continue; const s = Math.sin(b), c = Math.cos(b); let L = 0; for (let l = 0.3; l < 6.5; l += 0.3) { const x = p.x + s * (d + l), z = p.z + c * (d + l), h = this.cm(x, z); if (h <= 0) break; if (l > 2 && h > 3.6 && !this.hole(x, z, -0.7)) { L = d + l; break; } } if (L) { to = { a: b, L }; break; } }
    if (!to) { if (this.swimT > 14) this.home(); return; } const T = UP.heave + (to.L - 0.6) / UP.v + UP.lie; this.roll = { t: 0, T, x: p.x, z: p.z, X: p.x + Math.sin(to.a) * to.L, Z: p.z + Math.cos(to.a) * to.L, a: to.a }; this.say('up');
  }
  /** Arms over the edge, then away from it lying down, over and over, and only then on to the feet. */
  private rolling(dt: number) {
    const r = this.roll!, { pl } = this, p = pl.p, t = (r.t += dt), L = Math.hypot(r.X - r.x, r.Z - r.z), H = UP.heave, u = clamp((t - H) / (r.T - H - UP.lie)), d = (0.6 * clamp(t / H) ** 2 + (L - 0.6) * u) / L; pl.prev.copy(p); pl.mode = 'ground'; pl.v.set(0, 0, 0); pl.speed = 0; pl.stun = 0; const y = p.y; p.x = r.x + (r.X - r.x) * d; p.z = r.z + (r.Z - r.z) * d; const g = this.water(p.x, p.z) ? 0 : this.ground(p.x, p.z); p.y = t < H ? Math.max(y, g - 1.3 * (1 - clamp(t / H * 1.05) ** 2)) : g; this.c = this.cm(p.x, p.z); this.log.wet += dt;
    if (t - dt < H && t >= H) this.say('roll'); if (t >= r.T) { this.roll = null; pl.yaw = r.a; pl.apex = p.y; this.outAt = this.time; this.crust = false; this.fire = 0; this.swimT = 0; this.atEdge = false; this.push = 0; pl.buffer = 0; }
  }
  /** Set down where the ice last was white. */
  home() { this.pl.place(this.safe.x, this.ground(this.safe.x, this.safe.z), this.safe.z); this.pl.stamina = this.pl.maxStamina; this.pl.tired = false; this.swimT = 0; this.atEdge = false; this.roll = null; this.outAt = this.time; this.c = this.cm(this.safe.x, this.safe.z); }
  /** The rule itself, and nothing else, decides when it goes. */
  private press(dt: number) {
    const { pl } = this, p = pl.p, was = this.s, c = (this.c = this.cm(p.x, p.z)), on = pl.mode === 'ground' && c > 0 && c < SHORE, kg = this.roll ? 48 : this.heavy > 0 ? 150 : 80; let s = on ? strain(pl.speed, c, kg) : 0; if (on && this.pulse > 0) s = Math.max(s, this.pulseS); this.s = s;
    this.w = damp(this.w, on && !(this.roll && this.roll.t < UP.heave) ? weigh(pl.speed) * (4 / Math.max(3, c)) ** 1.5 * kg / 80 : 0, 24, dt);
    if (this.roll) { this.open = this.starT = 0; return; } if (on && s >= 1 && was < 1) this.say('note', s); this.open = s >= 3.4 ? this.open + dt : Math.max(0, this.open - dt * 2); if (s >= 2) { if (this.starT <= 0 || !this.stars.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 2.4)) this.star(p.x, p.z, s); this.starT = Math.max(0, this.starT) + dt; } else this.starT = Math.max(0, this.starT - dt * 2);
    if (this.open > HOLD.opens || this.starT > HOLD.stars) this.breaks(this.pulse > 0 ? 'stop' : pl.speed < 0.4 ? 'stand' : 'speed');
    if (c >= 12 && pl.mode === 'ground') { this.safe.x = p.x; this.safe.z = p.z; }
  }
  private star(x: number, z: number, s: number) { this.stars.push({ x, z, t: this.time, r: 1.3 + s * 0.45, a: this.time * 7.3 % 6.28 }); if (this.stars.length > 16) this.stars.shift(); this.say('star', s); }
  breaks(how: 'speed' | 'stop' | 'stand') { const { pl } = this, p = pl.p, v = pl.speed; this.log.in.push({ t: this.time, v, cm: this.c, how }); this.say('open', 1); this.holes.push({ x: p.x + pl.v.x * 0.1, z: p.z + pl.v.z * 0.1, r: 1.95, t: this.time, a: Math.atan2(pl.v.x, pl.v.z) }); if (this.holes.length > MOST) this.holes.shift(); this.open = this.starT = 0; this.pulse = this.heave = 0; this.field.drop(p.x, p.z, 1.4); }
  /** The one who goes first. */
  private goes(dt: number) {
    const m = this.mate, q = WAY[m.i]; if (this.time < 0.8) return; if (!q) { m.speed = damp(m.speed, 0, 8, dt); m.low = false; m.w = damp(m.w, 0, 5, dt); if (!m.there && m.speed < 0.2) m.there = true; m.yaw = dampAngle(m.yaw, Math.atan2(this.pl.p.x - m.x, this.pl.p.z - m.z), 2.5, dt); m.y = this.ground(m.x, m.z); return; }
    let dx = q[0] - m.x, dz = q[1] - m.z; const d = Math.hypot(dx, dz) || 1; if (d < 0.5) m.i++; dx /= d; dz /= d;
    for (const h of this.holes) { /* round whatever has been broken in the way */ const x = m.x - h.x, z = m.z - h.z, l = Math.hypot(x, z) || 1, n = x * -dz + z * dx > 0 ? 1 : -1; if (l > h.r + 1.7 || x * dx + z * dz > 0.3 * l) continue; const a = -dz * n * 0.9 + x / l * 0.5, b = dx * n * 0.9 + z / l * 0.5, k = Math.hypot(a, b) || 1; dx = a / k; dz = b / k; break; }
    const c = (m.c = this.cm(m.x + dx * 1.2, m.z + dz * 1.2)), here = this.cm(m.x, m.z), b = Math.min(c || 9, here || 9) < 5.5 /* grey ice bears a run and sings; black does not */; if (b && !m.low && m.waits < 14 && m.z > 40 && Math.hypot(this.pl.p.x - m.x, this.pl.p.z - m.z) > 20) { /* he does not go where nobody sees how */ m.waits += dt; m.speed = damp(m.speed, 0, 9, dt); m.yaw = dampAngle(m.yaw, Math.atan2(this.pl.p.x - m.x, this.pl.p.z - m.z), 4, dt); m.w = damp(m.w, 1, 8, dt); m.y = this.ground(m.x, m.z); return; } m.low = b; m.speed = damp(m.speed, b ? PACE.creep : drift(m.x, m.z) > 0.5 ? 4 : 5.2, b ? 9 : 3, dt); m.x += dx * m.speed * dt; m.z += dz * m.speed * dt; m.yaw = dampAngle(m.yaw, Math.atan2(dx, dz), 5, dt); m.y = this.ground(m.x, m.z); if (m.y < -1) m.y = 0; m.w = damp(m.w, here < SHORE ? weigh(m.speed) * (4 / Math.max(3, here)) ** 1.5 : 0, 20, dt);
  }
  private count(dt: number) {
    const { pl, log } = this, p = pl.p, ice = this.c < SHORE, v = pl.speed, L = Math.hypot(p.x - LAMP.x, p.z - LAMP.z); if (ice && log.first < 0) log.first = this.time; if (log.across < 0 && L < 5 && pl.mode === 'ground') { log.across = this.time - Math.max(0, log.first); this.say('lamp'); }
    if (log.across >= 0 && ice) { log.back += dt; if (log.back > 2 && log.backAt < 0) log.backAt = this.time - log.first - log.across; } if (ice && pl.mode === 'ground' && !this.roll) log.paces[this.runners && v > 2.6 ? 'runners' : v < 0.3 ? 'still' : v < 3.5 ? 'creep' : v < 8 ? 'run' : 'fast'] += dt;
    if (this.outAt >= 0) { if (!this.crust && this.time - this.outAt > 20) { this.crust = true; this.say('crust'); } this.fire = L < 4 ? this.fire + dt : 0; if (this.fire > 5) { this.outAt = -1; this.crust = false; this.say('dry'); } }
    if (v >= 8 && pl.mode !== 'swim') { for (let i = 0; i < PANS.length; i++) if (Math.abs(p.x - PANS[i][0]) < 14 && !this.chain.includes(i) && within(PANS[i], p.x, p.z) > 0) { this.chain.push(i); this.best = Math.max(this.best, this.chain.length); this.say('pan', this.chain.length); } } else if (this.chain.length && pl.mode === 'ground') { this.say('lost', this.chain.length); this.chain = []; }
  }
}
