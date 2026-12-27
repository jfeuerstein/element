import * as THREE from 'three';
import { clamp, damp, wrapAngle } from '../../../core/math';
import type { Actor } from '../../../game/actors';
import type { Game } from '../../../game/game';
import { edge, into, out, Poling, type Man, type P2 } from '../../../game/gardens';
import { sit } from '../../../game/pass';
import type { Tales } from '../../../game/tales';
import { TU } from '../../../game/tuning';
import { direct } from '../../../models/face';
import { solve } from '../../../models/moves';
import { U } from '../../../render/ink';
import type { Rig } from '../../../models/people';
import type { Pull } from '../../../models/pull';
import { type EleventhLife, water as locks } from '../places';
import type { Led } from '../places/folkshow';
import { BED, GR, LAND, SEAT11 } from '../places/green';
import { paper, STOOL } from '../places/greenlid';
import { FRAMES } from '../places/plan';
import type { Beat, SC } from '../story/base';
import { beats, GREEN as W, pole as asks, type Cue } from '../story/green';
import { look } from '../story/index';
import { ease } from './bellway';
import { draw, HANG, Tread, type Foot3, type Stand } from './carry';
import { chin, feels, offers, picks, settles, turns } from './garden';
import { ashore, DOCK, Helm, HERS, LANDS, next, PEAR, ROUND, SKEW, SLAB, Walker, Water, WAY } from './greens';
import { Stem, Wake } from './pole';
import { cut } from './small';
import type { Spot } from './where';
/** Greenlid as it is played: out of the mist on to Miryel's garden, and across. Whoever wants to poles it himself, whoever does not sits down, and she does it. The rule of the pole is in game/gardens.ts, how the eight lie and make room in greens.ts, what is said in story/green.ts; here is who holds the pole, who sits where, and when somebody speaks. Everything in the frame of the Eleventh, 0 the water.
 *  In a save: `st_green`, `st_green_dawn`, `st_green_at`, `st_pole`, `st_d_pole` (story/green.ts). Whoever is called away in the middle finds the gardens where he left them. */
type Put = (q: Spot, r: number, label: string, fn: () => void, pri?: number) => void; type V3 = [number, number, number];
const F = FRAMES[10], F12 = FRAMES[11], PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), hyp = Math.hypot, HER = 'stair.miryel', TURN = { x: 0, z: 0, a: F.ry }, UP = BED.y + 0.1, plain = (t: string) => t.replace(/[*]?~\S /g, '');
const heart = (x: number, z: number) => Math.abs(x) < BED.w / 2 - BED.edge && Math.abs(z) < BED.d / 2 - BED.edge;
/** Where she waits for whoever comes down the stair, and where she sits; where whoever comes along stands, out of the way of every stroke, and sits when it goes well; where one can sit down oneself. On her garden. */
const WAITS: V3 = [1.7, 2.98, -0.35], SEAT: V3 = [STOOL[0] - 0.07, STOOL[1] - 0.27, PI], MATE: V3 = [-3.55, 0.15, -PI / 2], LOW: V3 = [-3.86, 0.15, -PI / 2], SEATS: V3[] = [[-0.2, 2.36, 0], [-0.2, -2.36, PI], [3.86, 1.3, PI / 2]];
/** The pole while nobody has it: its fork on the earth at one end of the beans, its head over the other. */ const LEAN = (q: number): V3 => [-3.5 + 6.8 * q, UP + 0.02 + 2.15 * q - 0.35 * Math.sin(q * PI), 2.28 - 0.75 * q];
/** While somebody walks with it: in the right hand, upright, a hand above the deck and leaning a little out over the water: so it stays on his side of the picture, and to put it in one only lets it down. Told from himself. */ const CARRY = (s: number) => (q: number): V3 => { const l = q * LONG - 0.93; return [-0.27 * s - 0.15 * l, 1.0 * s + 0.962 * l, 0.14 * s + 0.22 * l]; };
/** Where the plank comes to rest, and which way one goes from the stair. */ const REST: V3 = [-59.2, 45.0, 0.25], AHEAD = [0.577, -0.816];
/** Where her garden lies until the first morning: near enough to be heard. */ const OFF: V3 = [-58, 25, 0.3];
/** The others, far off, that nobody can step on: kind, and where they lie by day. By night they lie behind the eight, two deep along the left quay. */
const FAR: [number, number, number, number][] = [[1, 38, 36, 0.3], [5, 33, 12, 1.2], [0, 48, -4, -0.4], [6, 66, 8, 0.9], [2, 84, 18, 0.1], [7, 60, -26, 1.9], [4, 86, -12, -0.6], [1, 100, 2, 0.5], [0, 104, 30, 1.4], [6, 45, -36, 0.2], [5, 80, -36, 1.0], [2, 104, -28, -0.2], [4, 22, 38, 0.6], [7, 14, 22, -0.5]];
const FARNIGHT = FAR.map((_, i): V3 => [-GR.w + BED.d * 1.5 + 0.9 + 7.6 * (i % 2), 38 - Math.floor(i / 2) * 11.4, PI / 2]);
/** On the landing: he in the coat at one end, the three at the other. */ const SHORE = { guild: [2.2, 79.3, 0.5] as V3, three: [[-7.6, 80.4, 0.7], [-7.1, 79.2, 0.35], [-8.5, 79.3, 0.6]] as V3[] }, THREE3 = ['gl.pear1', 'gl.pear2', 'gl.pear3'];

/** The player as somebody who walks there. */
class Me implements Man {
  constructor(private g: Game, private level: () => number) {} private get p() { return this.g.pl; }
  get x() { return F.into(this.p.p.x, this.p.p.z)[0]; } get z() { return F.into(this.p.p.x, this.p.p.z)[1]; } get y() { return this.p.p.y - this.level(); } set y(v) { this.p.p.y = v + this.level(); }
  get yaw() { return this.p.yaw - F.ry; } set yaw(v) { this.p.yaw = v + F.ry; } get speed() { return this.p.speed; } set speed(v) { this.p.speed = v; } get mode() { return this.p.mode; } set mode(v: string) { this.p.mode = v as typeof this.p.mode; }
  go(x: number, z: number) { const [X, Z] = F.out(x, z); this.p.p.x = X; this.p.p.z = Z; } stop() { this.p.v.set(0, 0, 0); this.p.speed = 0; } add(x: number, z: number) { const [X, Z] = out(TURN, x, z); this.p.v.x += X; this.p.v.z += Z; }
}
/** The feet of somebody at the pole: each is put down on the deck and stays there while it goes away under him. */
class Gait {
  private ph = 0.05; lean = 0;
  step(dt: number, p: THREE.Vector3, yaw: number, size: number, gait: number, lean: number, hands: [THREE.Vector3, THREE.Vector3], side: number): Stand {
    const L = 0.98 * size, h = 0.6 * L, slow = Math.abs(gait) < 0.12; this.ph = (((this.ph + (slow ? (this.ph < 0.3 || this.ph > 0.8 ? wrap1(0.05 - this.ph) : 0.55 - this.ph) * Math.min(1, dt * 5) : (gait * dt) / L)) % 1) + 1) % 1; this.lean = damp(this.lean, lean, 5, dt);
    const f = V(Math.sin(yaw), 0, Math.cos(yaw)), l = V(f.z, 0, -f.x), foot = (q: number, s: number): Foot3 => { q %= 1; const on = q < 0.6, u = on ? 0 : (q - 0.6) / 0.4, z = on ? h * (0.5 - q / 0.6) : h * (ease(u) - 0.5); return { p: p.clone().addScaledVector(f, z).addScaledVector(l, s * 0.115 * size).add(V(0, 0.085 * Math.sin(u * PI), 0)), on, heel: on ? Math.max(0, -z - 0.1) * 1.5 : 0.35 * (1 - u) }; }, k = this.lean;
    return { p, yaw, h: 0.965 - 0.055 * k - 0.008 * Math.cos(this.ph * 4 * PI), tilt: 0.07 + 0.3 * k, side: -side * 0.09, twist: side * 0.12, nod: 0.02 - 0.1 * k, by: -0.05 * k, feet: [foot(this.ph, 1), foot(this.ph + 0.5, -1)], hands };
  }
}
const wrap1 = (v: number) => v - Math.round(v);
/** How the pole stands in the water: straight to the bottom, round the edge where that has come up against it, and bent by what goes into it. */
class Bend {
  k = 0; private at = V(); private round = V(); private way = V(); private lean = 0; /** seconds since it came up */ up = 9;
  step(dt: number, P: Poling, beds: readonly { x: number; z: number; a: number }[]) {
    const o = P.pole; this.up = o ? 0 : this.up + dt; this.k = damp(this.k, o ? 1 : 0, o ? 11 : 7, dt); if (!o) { this.lean = damp(this.lean, 0, 9, dt); return; } const f = hyp(o.fx, o.fz) || 1; this.lean = o.lean * 0.62; this.way.lerp(V(-o.fx / f, 0, -o.fz / f), 1 - Math.exp(-dt * 7)); this.at.set(o.x, 0, o.z);
    const b = beds[o.bed], [u, v] = into(b, o.x, o.z), e = edge(u, v, RIM), m = Math.max(0, e.d + 0.09), [x, z] = out(b, u + e.nx * m, v + e.nz * m); this.round.set(x, 0, z);
  }
  /** True metres for whoever stands at (x, y, z) of the frame. */
  curve(x: number, y: number, z: number): (q: number) => V3 { const { at: A, round: B, way: w } = this, top = LONG, hx = (x - B.x) * 0.19, hz = (z - B.z) * 0.19; return q => { const Y = -DEEP + top * q, s = Y < y ? (Y + DEEP) / (y + DEEP) : 1, h = Math.max(0, Y - y), m = Math.sin(clamp((Y + DEEP) / top) * PI) * this.lean * (Y < y ? 1 : 1 - 0.75 * clamp(h)) * s * (1 - 0.9 * s * 0.8), X = A.x + (B.x - A.x) * s + hx * h + w.x * m, Z = A.z + (B.z - A.z) * s + hz * h + w.z * m; return [X, Y, Z]; }; }
}
/** From the water to the ground, and how long the pole is. */ const DEEP = 4.6, LONG = 7.2, RIM = (() => { const w = SLAB.w / 2, d = SLAB.d / 2, c = SLAB.cut; return ([[-w, -d + c], [-w + c, -d], [w - c, -d], [w, -d + c], [w, d - c], [w - c, d], [-w + c, d], [-w, d - c]]) as P2[]; })();

export class Greenplay {
  water: Water | null = null; private L: EleventhLife | undefined; private me: Me; P: Poling | null = null; private wake: Wake | null = null; private stem: Stem | null = null; private T = 0; private frozen = false; private spot: { x: number; z: number; yaw: number } | null = null; private air = false; private still = 0; private gait = new Gait(); private bend = new Bend(); private pull: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }; private arm: Record<string, number> | null = null; private armOf: Rig | null = null; private setAt = 0;
  // her
  her: Actor | null = null; private hp: V3 = [...WAITS]; private hw: Walker | null = null; private HP: Poling | null = null; private helm: Helm | null = null; private hPull: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }; private hTread = new Tread(); private hGait = new Gait(); private hBend = new Bend(); private low = 0; private offer = -1; private feel = -1; private chinT = -1; private hLook = 0; private eda = 0; private fetch: P2 | null = null; private pause = 0;
  // the crossing
  private dock: '' | 'stair' | 'land' = ''; private out = 0; private ashoreT = 0; private seenT = 0; private arr = 0; private arrT = 0; private busy = false; private lines: string[] = []; private lineT = 0; private greetT = 0; private greets = 0; private sets = 0; private asked = 0; private thin = 0; private mist = -1; private went = 0; private saveT = 0; private night: boolean | null = null; private pear = false; private told = new Set<string>(); private drift: { x: number; z: number; a: number; ox: number; oz: number }[] = []; private led = new Map<string, Led>(); private mateT = 0; private mateAt = 0; private last = 0;
  /** for the tools */ step = ''; log: [string, number][] = [];
  constructor(private g: Game, private tales: Tales, private place: () => EleventhLife | undefined, private ctx: () => SC, private fresh: () => void) { this.me = new Me(g, () => locks.level(11)); }
  private get f() { return this.g.s.flags; } private num(k: string) { return +(this.f[k] ?? 0); } private said(id: string) { return !!this.f['t_st_' + id]; } private mark(s: string) { if (s === this.step) return; this.step = s; this.log.push([s, +this.g.w.time.toFixed(2)]); }
  /** The water has to stand where it stands, or they lie on the ground. */ private get swims() { return Math.abs(locks.level(11) - GR.water) < 0.6; }
  private get dawn() { const h = this.g.w.hour; return h >= 4.8 && h < 9.5; } private get aboard() { return this.P?.on === HERS; } /** he has the pole in his hands */ get has() { return this.aboard && this.num('st_green') === 1; } /** nothing else can be done with it */ get laden() { return !!this.P?.pole || (this.has && !this.inward); }
  private world(x: number, y: number, z: number): V3 { const [X, Z] = F.out(x, z); return [X, y + locks.level(11), Z]; } private onBed(i: number, [x, z, yaw]: readonly [number, number, number], y = heart(x, z) ? UP : BED.y): Spot { const b = this.water!.beds[i], [X, , Z] = this.world(...((p => [p[0], 0, p[1]]) as (p: P2) => V3)(out(b, x, z))); return [X, Z, yaw + b.a + F.ry, y + locks.level(11)]; }
  /** Looks at what grows, not over the water, and stands: then the key is not for the pole. */ private get inward() { if (!this.aboard || this.still < 0.35 || this.P!.pole) return false; const [x, z] = into(this.water!.beds[HERS], this.me.x, this.me.z), e = edge(x, z, RIM), a = this.me.yaw - this.water!.beds[HERS].a; return e.d > TU.poleEdge || e.nx * Math.sin(a) + e.nz * Math.cos(a) < -0.45; }

  // ── the water, before anything else moves
  private walk(): [number, number, number] { const g = this.g, I = g.inp, s = Math.sin(g.yaw), c = Math.cos(g.yaw), [x, z] = into(TURN, I.lx * c - I.ly * s, -I.lx * s - I.ly * c); return [x, z, Math.min(1, hyp(I.lx, I.ly))]; }
  private plankT = -1; private clucks = 0;
  /** The hen that was heard at the stair: it has gone off on a plank, and comes past out of the mist as soon as one has the pole. Afterwards it lies at the foot of the quay. */
  private floats(dt: number) {
    const R = this.L!.run, w = this.water!, g = this.g, b = w.beds[HERS]; if (this.night || !this.said('miryel_pole')) { R.plank = null; return; } const q = (R.plank ??= this.plankT < 0 ? { x: REST[0], z: REST[1], ry: REST[2] } : { x: b.x + 13 * AHEAD[0] - 5.6 * AHEAD[1], z: b.z + 13 * AHEAD[1] + 5.6 * AHEAD[0], ry: 0.9 }), dx = REST[0] - q.x, dz = REST[1] - q.z, d = hyp(dx, dz); if (d < 0.05) return; if (this.plankT >= 0) this.plankT += dt;
    let v = Math.min(0.95, d * 0.4 + 0.02), x = (dx / d) * v, z = (dz / d) * v; const [u, k] = into(b, q.x, q.z), e = edge(u, k, RIM), near = 1.35 + e.d; if (near > 0) { const [X, Z] = out({ x: 0, z: 0, a: b.a }, e.nx, e.nz), s = Math.min(1.2, near * 1.5); x += X * s; z += Z * s; } q.x += x * dt; q.z += z * dt; q.ry += (wrapAngle(REST[2] - q.ry) * 0.05 + 0.12 * Math.sin(this.T * 0.7)) * dt;
    const p = this.world(q.x, 0.2, q.z), m = hyp(p[0] - g.pl.p.x, p[2] - g.pl.p.z); if (this.plankT >= 0 && ((this.clucks === 0 && m < 14) || (this.clucks === 1 && m < 6.5) || (this.clucks === 2 && m > 11))) { this.clucks++; g.au.play('hen', ...p, 1); if (this.clucks === 2) this.log.push(['the hen', +g.w.time.toFixed(1)]); }
  }
  private drive(dt: number) {
    const g = this.g, w = this.water, P = this.P; if (!w || !P || dt <= 0 || !this.L) return; if (!this.swims) { this.lay(dt); return; } const n = Math.max(1, Math.ceil(dt * 120 - 1e-6)), h = dt / n, play = g.state === 'play', b0 = w.beds.map(b => ({ x: b.x, z: b.z, a: b.a })), on0 = P.on, has = this.has, hers = this.HP && this.hw && this.helm && this.goal === 'pole' && this.low <= 0, [wx, wz, mag] = play ? this.walk() : [0, 0, 0], key = play && has && g.inp.down('use') && (!!P.pole || g.use?.fn === this.none); let own = false;
    if (!play && P.pole) P.lift('up'); const talk = g.state === 'talk' || g.state === 'cine' || this.busy, near = this.nearest() < 3.2, v = hyp(w.beds[HERS].vx, w.beds[HERS].vz), held = (talk && (near || v > 0.4)) || this.asked > 0 ? 1 : 0, mine = P.on >= 0 ? P.on : hers ? HERS : -1;
    for (let k = 0; k < n; k++) {
      w.step(h, mine, (!!P.pole && mag > 0) || (!!this.HP?.pole && !!this.helm?.mag), held, i => i === HERS); P.below(false); if (!P.haul && has) { P.hands(h, key, wx, wz, mag); if (P.pole) { P.leans(h, wx, wz, mag); own = true; } }
      if (hers) this.poles(h, talk); if (this.dock && !P.pole) w.moor(HERS, DOCK[this.dock], h); this.met();
    }
    /* he stays at the pole while the deck goes away under him: but whoever stands on something that moves is taken along afterwards, so he is set back by as much first */ const pl = g.pl; if (own && on0 >= 0) { const b = w.beds[on0], [u, q] = into(b, this.me.x, this.me.z), yaw = pl.yaw; this.spot = { x: pl.p.x, z: pl.p.z, yaw }; this.me.go(...out(b0[on0], u, q)); pl.yaw = yaw - (b.a - b0[on0].a); pl.prev.copy(pl.p); } else this.spot = null;
    if (!!P.pole !== this.frozen) { this.frozen = !!P.pole; pl.frozen = this.frozen; if (!this.frozen) this.setAt = this.T; } if (on0 >= 0 && play && !g.cutCam) g.yaw += (w.beds[on0].a - b0[on0].a) * TU.bedLook; this.lay(dt);
  }
  /** What the rule says goes to the picture. */
  private lay(dt: number) { const R = this.L!.run, w = this.water!, g = this.g; w.beds.forEach((b, i) => { const gone = i === PEAR && this.away; if (gone) R.at[i] = null; else R.put(i, b.x, b.z, b.a, 0.005 * Math.sin(this.T * 0.6 + i)); });
    const night = this.night, me: P2 = [this.me.x, this.me.z]; FAR.forEach(([, x, z, a], i) => { const q = (this.drift[i] ??= night ? { x: FARNIGHT[i][0], z: FARNIGHT[i][1], a: FARNIGHT[i][2], ox: 0, oz: 0 } : { x, z, a, ox: 0, oz: 0 }), k = this.T * 0.009 + i * 1.7, to = night ? FARNIGHT[i] : [x + 5 * Math.sin(k), z + 3.5 * Math.cos(k * 0.8), a + 0.3 * Math.sin(k * 0.6)], dx = to[0] - q.x, dz = to[1] - q.z, d = hyp(dx, dz) || 1, s = Math.min(d, 0.75 * dt); q.x += (dx / d) * s; q.z += (dz / d) * s; q.a += wrapAngle(to[2] - q.a) * Math.min(1, dt * 0.03);
      /* they make room, too */ let rx = q.x + q.ox - me[0], rz = q.z + q.oz - me[1]; const r = hyp(rx, rz) || 1; rx /= r; rz /= r; const want = r < 13 ? 13 - r : 0; q.ox += (want ? rx * want * 0.5 : -q.ox * 0.03) * dt; q.oz += (want ? rz * want * 0.5 : -q.oz * 0.03) * dt; }); const D = R.drift; D.length = 0; this.drift.forEach((q, i) => D.push({ kind: FAR[i][0], x: q.x + q.ox, z: q.z + q.oz, ry: q.a })); void g; }
  /** How far the next thing is that hers could run against. */ private nearest() { const w = this.water!, b = w.beds[HERS]; let d = 1e9; for (const n of ['the landing', 'the Old Bed', 'the meadow', 'the stair', 'the wall beside it']) d = Math.min(d, w.from(HERS, n)); w.beds.forEach((q, i) => { if (i !== HERS) d = Math.min(d, hyp(q.x - b.x, q.z - b.z) - 9.5); }); return d; }
  /** What has touched what. */
  private met() {
    const w = this.water!, g = this.g, L = w.rafts.touches; if (!L.length) return; for (const { x, z, v, a, b } of L.splice(0)) {
      const p = this.world(x, 0, z), d = hyp(p[0] - g.pl.p.x, p[2] - g.pl.p.z), mine = this.P!.on; if (d < 60 && v > 0.06) { g.au.play('knock', p[0], p[1] + 0.2, p[2], clamp(v * 1.5, 0.12, 1)); if (v > 0.12) g.w.fx.splash(p[0], p[1], p[2], clamp(v * 0.4, 0.08, 0.4)); this.wake?.ring(x, z, clamp(0.3 + v * 1.6, 0.4, 1)); }
      for (const i of [a, b]) if (i < 8 && v > 0.1) { const q = w.beds[i], [u, k] = into({ x: 0, z: 0, a: q.a }, x - q.x, z - q.z); this.L!.run.hens?.jolt(i, u, k); if (i === HERS && this.low >= 1 && v > 0.25) this.feel = 0; } if (b === PEAR || a === PEAR) { if (a === mine || b === mine) { if (!w.pushed) { const q = w.beds[PEAR]; g.sv.reveal(...F.out(q.x, q.z), 9.5); } w.pushed = true; this.log.push(['pear', +g.w.time.toFixed(1)]); } }
      if (b < 8 && (a === mine || b === mine) && !(a === PEAR || b === PEAR)) this.greet(); if (a === HERS && b >= 100) this.log.push(['at ' + b + ' ' + v.toFixed(2), +g.w.time.toFixed(1)]); if (b === LANDS && a === mine && a === HERS) this.lands(v); }
  }
  private greet() { if (this.greetT > 0 || this.lines.length || this.lineT > 0 || this.greets >= W.morning.length) return; this.greetT = 20; this.tell(W.morning[this.greets++]); }

  // ── after every step of his
  private none = () => {};
  private sim = (dt: number) => {
    const g = this.g, P = this.P, pl = g.pl; if (!P || !this.L || g.state !== 'play') return; if (P.pole) { if (this.spot) { pl.p.x = this.spot.x; pl.p.z = this.spot.z; pl.yaw = this.spot.yaw; pl.prev.copy(pl.p); pl.speed = Math.abs(P.gait) < 0.1 ? 0 : 0.2; } return; }
    if (P.haul) { P.climbs(dt); pl.frozen = !!P.haul; pl.prev.copy(pl.p); return; } P.below(false); const [x, z, m] = this.walk(), on = pl.mode === 'ground' || pl.mode === 'air' || pl.mode === 'swim'; if (on && !pl.frozen) P.walked(dt, x, z, m, g.inp.down('jump'), this.air); this.air = pl.mode === 'air'; if (P.haul) pl.frozen = true; this.still = m > 0.1 || pl.mode !== 'ground' ? 0 : this.still + dt;
  };

  // ── Miryel
  /** What she does next. */ private get goal(): 'wait' | 'sit' | 'pole' | 'shore' { if (this.offer >= 0) return 'wait'; if (!this.said('miryel_pole')) return 'wait'; if (this.pause > 0) return this.low > 0 ? 'sit' : 'wait'; if (this.fetch) return 'pole'; if (this.arr === 1 || this.arr === 2) return 'shore'; return this.num('st_green') === 2 && this.aboard ? 'pole' : 'sit'; }
  private poles(h: number, talk: boolean) {
    const H = this.HP!, m = this.hw!, k = this.helm!; H.below(true); if (talk || this.asked > 0) { if (H.pole) H.lift('up'); m.stop(); return; } /* and once she only stands there, and looks up */ if (this.eda > 3 && !H.pole) { m.stop(); return; } k.think(h); H.hands(h, k.held, k.wx, k.wz, k.mag); if (H.pole) H.leans(h, k.wx, k.wz, k.mag); else { if (!H.up && k.mag) m.step(h, k.wx, k.wz, k.mag * TU.bedWalk * 1.15); else m.stop(); H.walked(h, k.wx, k.wz, k.mag, false, false); } k.glide(h);
  }
  private takes(way: P2[]) { const w = this.water!, b = w.beds[HERS], [x, z] = out(b, this.hp[0], this.hp[1]), m = (this.hw = new Walker(x, z)); m.yaw = this.hp[2] + b.a; this.HP = new Poling(w.rafts, m, i => ROUND[i], ashore); this.helm = new Helm(w, this.HP, { think: 1.1, top: TU.bedHers, soft: 0.7, way }); this.HP.below(true); this.helm.here(); this.wayOf = way; } private wayOf: P2[] = WAY;
  private miryel(dt: number) {
    const g = this.g, w = this.water!, A = g.w.actors, a = A.by.get(HER) ?? null; if (a !== this.her) { this.her = a; this.hTread.fresh(); } if (!a || !A.list.includes(a)) return; const b = w.beds[HERS], size = a.rig?.root.scale.y || 1, goal = this.goal, me: P2 = into(b, this.me.x, this.me.z), dMe = hyp(me[0] - this.hp[0], me[1] - this.hp[1]), talks = g.state === 'talk' && g.talkId === HER; a.hide = false; a.sits = true; a.pose = 'haul'; a.pull = this.hPull; a.run = 0; this.hPull.t += dt; this.pause = Math.max(0, this.pause - dt); let S: Stand, pole = false;
    const o = () => ({ p: V(this.hp[0], 0, this.hp[1]), yaw: this.hp[2] }), turn = (y: number, k = 3) => { this.hp[2] += wrapAngle(y - this.hp[2]) * (1 - Math.exp(-dt * k)); };
    const working = goal === 'pole' && this.low <= 0; if (working) { const way = this.fetch ? [this.fetch] : this.num('st_pole') && this.dockSide === 'land' ? BACK : WAY; if (!this.hw || this.wayOf !== way && !this.fetch || (this.fetch && this.wayOf[0] !== this.fetch)) this.takes(way); const m = this.hw!; [this.hp[0], this.hp[1]] = into(b, m.x, m.z); this.hp[2] = m.yaw - b.a; } else if (this.hw) { this.HP!.pole && this.HP!.lift('up'); this.hw = this.HP = this.helm = null; }
    /* what the pole of hers has done */ if (this.HP) { for (const e of this.HP.events.splice(0)) this.heard(e.k, e.x, e.z); this.hBend.step(dt, this.HP, w.beds); } else this.hBend.k = damp(this.hBend.k, 0, 7, dt);
    if (this.HP && (this.HP.pole || this.hBend.k > 0.5)) { const m = this.hw!, p = V(...this.world(m.x, BED.y, m.z)), yaw = m.yaw + F.ry, c = this.hBend.curve(m.x, BED.y, m.z), at = (y: number) => V(...this.world(...Stem.at(c, BED.y + y * size))), hands: [THREE.Vector3, THREE.Vector3] = [at(1.12), at(0.86)]; const side = Math.sign((hands[0].x - p.x) * Math.cos(yaw) - (hands[0].z - p.z) * Math.sin(yaw)); if (side < 0) hands.reverse(); S = this.hGait.step(dt, p, yaw, size, this.HP.gait, this.HP.pole ? 0.2 + 0.8 * this.HP.pole.lean : 0.1, hands, side); pole = true; this.hTread.fresh(); }
    else {
      if (!working) { const to = goal === 'sit' ? SEAT : goal === 'shore' ? this.shoreSide() : WAITS, d = hyp(to[0] - this.hp[0], to[1] - this.hp[1]); if (goal !== 'sit' && this.low > 0) this.low = Math.max(0, this.low - dt / 1.9); else if (d > 0.04 && this.low <= 0) { const [u, v] = next(this.hp[0], this.hp[1], to[0], to[1]), l = hyp(u - this.hp[0], v - this.hp[1]) || 1, s = Math.min(l, TU.bedWalk * Math.min(1, d * 3 + 0.25) * dt); this.hp[0] += ((u - this.hp[0]) / l) * s; this.hp[1] += ((v - this.hp[1]) / l) * s; turn(d > 0.3 ? Math.atan2(u - this.hp[0], v - this.hp[1]) : to[2], 5); } else { turn(talks && this.low <= 0 ? Math.atan2(me[0] - this.hp[0], me[1] - this.hp[1]) : to[2]); if (goal === 'sit' && Math.abs(wrapAngle(to[2] - this.hp[2])) < 0.25) this.low = Math.min(1, this.low + dt / 2.4); } }
      const y = heart(this.hp[0], this.hp[1]) ? UP : BED.y, q = o(), face = clamp(wrapAngle(Math.atan2(me[0] - this.hp[0], me[1] - this.hp[1]) - this.hp[2]), -1, 1), want = this.eda > 0 ? clamp(wrapAngle(this.edaAt()), -1.05, 1.05) : dMe < 3.4 && (talks || this.still > 0.5) ? face : 0; this.hLook = damp(this.hLook, want, 2.4, dt); this.hy = damp(this.hy, y, 9, dt); q.p.y = 0;
      if (this.offer >= 0) { this.offer = Math.min(1, this.offer + dt / 1.6); const r = offers(q, size, this.offer, this.hPull.t); S = r.q; this.foot = r.foot; }
      else if (this.low > 0) { if (this.feel >= 0 && this.low >= 1) { this.feel += dt / 3.2; const e = this.feel; S = feels(q, size, clamp(Math.min(e * 3, (1 - e) * 3)), this.hPull.t); if (e > 1) this.feel = -1; } else S = this.low < 1 ? settles(q, size, this.low) : picks(q, size, this.hPull.t, this.hLook); }
      else if (this.chinT >= 0) { this.chinT += dt / 2.2; S = chin(q, size, Math.min(1, this.chinT), 1); if (this.chinT > 3) this.chinT = -1; } else S = turns(q, size, 1, this.hLook, this.eda > 0 ? 0.16 : 0.0);
      if (this.low <= 0 && this.offer < 0) S = { ...S, feet: this.hTread.step(dt, q.p, this.hp[2], 0.24, 0.06), ...(working ? { hands: [HANG(1), V(-0.27 * size * Math.cos(this.hp[2]) + 0.14 * size * Math.sin(this.hp[2]) + q.p.x, 1.0 * size, 0.27 * size * Math.sin(this.hp[2]) + 0.14 * size * Math.cos(this.hp[2]) + q.p.z)] as [ReturnType<typeof HANG>, THREE.Vector3] } : {}) }; else this.hTread.fresh();
    }
    this.hPull.as = draw(S, size); const at = this.onBed(HERS, [this.hp[0], this.hp[1], this.hp[2]], this.hy); A.place(a, at[0], at[3], at[1], at[2]); this.herPole = pole ? 'in' : this.offer >= 0 ? 'offer' : working ? 'carry' : '';
  } private hy: number = BED.y; private foot = V(); private herPole: '' | 'in' | 'offer' | 'carry' = '';
  /** Where she stands when one has got there: on the side of the landing, whichever way round it lies. */ private shoreSide(): V3 { const b = this.water!.beds[HERS]; return Math.cos(b.a - SKEW) > 0 ? [2.1, -2.98, PI] : [-2.1, 2.98, 0]; }
  /** Which way to look for somebody very small on the wall of the Twelfth. */ private edaAt() { const b = this.water!.beds[HERS], [x, z] = into(b, -116.6, -47.4); return Math.atan2(x - this.hp[0], z - this.hp[1]) - this.hp[2]; }

  // ── words
  private tell(...l: string[]) { this.lines.push(...l.flatMap(cut)); } private hush() { if (this.lineT > 0 || this.lines.length) { this.lineT = 0; this.lines = []; if (this.under) { this.under = false; this.g.ui.hush(false); this.g.ui.say(''); } } } private under = false;
  /** What is said while one goes on poling stands under the picture, and stops nobody. */
  private words(dt: number) {
    const g = this.g; this.greetT -= dt; if (g.state !== 'play') { if (g.state === 'talk') this.lines = []; if (this.under) { this.under = false; this.lineT = 0; g.ui.hush(false); g.ui.say(''); } return; } if (this.lineT > 0 && (this.lineT -= dt) > 0) return; const l = this.lines.shift(); if (!l) { if (this.under) { this.under = false; g.ui.hush(false); g.ui.say(''); } return; }
    const t = plain(l), hers = l[0] !== '*' && l[0] !== '"'; this.under = true; g.ui.hush(true); g.ui.say(hers ? `"${t}"` : t); this.lineT = 1.6 + t.length * 0.052; if (hers) { const r = this.her?.rig, D = direct(l); if (r) { r.face.talk = Math.min(4, D.text.length / 24); r.face.beat++; if (D.cues[0]) r.face.mood = D.cues[0].mood; } }
  }
  private cue: Cue = what => { this.log.push(['cue ' + what, +this.g.w.time.toFixed(1)]); if (what === 'pole') this.offer = 0; if (what === 'yours') { this.offer = -1; this.f.st_green = 1; } if (what === 'hers' || what === 'sits') { this.offer = -1; this.plankT = 0; this.clucks = 0; this.L!.run.plank = null; } if (what === 'sits') this.f.t_st_miryel_pole = 1; };
  private ask() { const g = this.g; this.mark('pole'); g.talk(HER, c => asks(c as unknown as SC, this.cue) as never, () => { this.f.t_st_miryel_pole = 1; this.offer = -1; if (!this.num('st_green')) this.f.st_green = 1; this.mark(this.num('st_green') === 2 ? 'carried' : 'poled'); if (this.num('st_green') === 2) this.seat(SEATS[0]); this.fresh(); g.save(); }); }
  private beat(id: string): Beat { return beats.find(b => b.id === id)!; }
  private watch(id: string, at: Spot | null, then?: () => void) { const b = this.beat(id); this.busy = true; this.mark(id); this.tales.watch('stair', id, at ? [at[0], at[1], at[3] + 1.2] : undefined, look(b), () => { this.busy = false; this.fresh(); then?.(); }); }

  // ── what one can do
  private seat(s: V3) { const q = this.onBed(HERS, s, UP), g = this.g; this.P!.pole && this.P!.lift('up'); g.pl.frozen = this.frozen = false; g.pl.place(q[0], q[3], q[1], q[2]); g.seated = true; this.P!.on = HERS; }
  uses(put: Put) {
    const g = this.g, w = this.water, P = this.P; if (!w || !P || this.busy || !this.swims) return; const me = g.pl.p, here = (r = 0): Spot => [me.x, me.z, 0, me.y + r];
    if (this.f.st_ten && !this.f.st_green_dawn && !this.dawn) { const q = this.world(SEAT11.x, 0, SEAT11.z - 0.55); put([q[0], q[2], PI + F.ry, GR.quay], 2.6, W.use.wait, () => this.tales.scene(() => sit(g, { to: 5.5, at: { x: q[0], z: q[2], y: GR.quay, yaw: PI + F.ry, r: 5 }, also: () => this.home(true) }))); }
    if (P.pole) { put(here(1), 9, '', this.none, 9); return; } if (!this.aboard) { this.later(put); return; }
    const hers = this.her, at: Spot | null = hers ? [hers.x, hers.z, 0, hers.y] : null, news = () => { const c = this.ctx(); return beats.some(b => b.who === 'miryel' && !this.said(b.id) && b.when(c)); }, g1 = this.num('st_green');
    if (this.has && !this.inward && P.near() < TU.poleEdge) { if (g.pl.mode === 'ground') put(here(1), 9, '', this.none, 8); return; }
    if (this.said('miryel_pole') && this.arr !== 1) { if (g1 === 1) { if (at && !news() && this.still > 1) put(at, 2.2, W.use.give, () => { this.f.st_green = 2; this.fresh(); }, 2); } else { const q = this.onBed(HERS, [-3.4, 2.3, 0]); if (g1 === 2 && at) put(at, 2.8, W.use.pole, () => this.take(), 3); else if (!g1) { put(q, 2.4, W.use.pole, () => this.take(), 2); if (at && !news()) put(at, 2.4, W.use.pole, () => this.take(), 2); } }
      if (!g.seated) for (const s of SEATS) { const q = this.onBed(HERS, s); put(q, 1.3, W.use.sit, () => { if (this.num('st_green') === 1) this.f.st_green = this.num('st_pole') ? 0 : 2; this.seat(s); this.fresh(); }, 1); } }
    this.page(put);
  }
  private take() { this.f.st_green = 1; this.g.seated = false; this.pause = 0; this.mark('poled'); this.fresh(); this.g.au.play('step-wood', this.g.pl.p.x, this.g.pl.p.y, this.g.pl.p.z, 0.5); }
  /** The page, wherever they stand who are part of it. */
  private who(id: string): Spot | null { const b = this.L?.folk.people.find(q => q.own.id === id); return b && b.here ? [b.x, b.z, b.yaw, b.y] : null; }
  private page(put: Put) { const c = this.ctx(), can = (id: string) => this.beat(id).when(c); if (!this.said('guild') && can('guild')) { const q = this.who('gl.guild'); if (q) put(q, 2.3, this.beat('guild').label!, () => this.watch('guild', q), 2); } else if (can('eleventh_sheet') && this.arr !== 1) { const q = this.who('gl.guild'), r = this.who('gl.pear1'); for (const s of [q, r]) if (s) put(s, 3, W.use.page, () => this.watch('eleventh_sheet', s), 2); } if (this.said('guild') && !this.said('gardeners') && can('gardeners') && this.led.size) { const q = this.who('gl.pear2'); if (q) put(q, 3.2, this.beat('gardeners').label!, () => this.watch('gardeners', q), 2); } }
  /** Not on hers: at the landing, or days later. */ private later(put: Put) { this.page(put); const c = this.ctx(), b = this.beat('gardeners_land'); if (!this.said(b.id) && b.when(c)) { const q = this.who('gl.pear2'); if (q) put(q, 3.2, b.label!, () => this.watch(b.id, q), 2); } if (!this.num('st_green') && this.said('miryel_pole')) return; }

  // ── the crossing
  /** Which side he is on. */ private get dockSide(): 'stair' | 'land' { return this.me.z < -14 ? 'land' : 'stair'; }
  /** Somebody sees it. */ private seen(x: number, z: number) { const g = this.g, [X, Z] = F.out(x, z), c = g.w.cam.position, dx = X - c.x, dz = Z - c.z, l = hyp(dx, dz); return l < 95 && (l < 12 || (dx * -Math.sin(g.yaw) + dz * -Math.cos(g.yaw)) / l > 0.3); }
  /** Everything lies where it belongs at this hour, at once. */ private home(dawn = false) { const w = this.water!; if (dawn) { this.night = w.night = false; } for (let i = 1; i < 8; i++) w.put(i, w.home(i)); this.drift = []; if (dawn) { w.put(HERS, DOCK.stair); this.dock = 'stair'; this.f.st_green_dawn ||= 2; } }
  private lands(v: number) {
    if (this.arr || !this.aboard) return; const first = !this.num('st_pole'); this.dock = 'land'; if (!first) return; const g = this.g; this.f.st_pole = this.num('st_green') === 2 ? 2 : 1; this.f.st_d_pole = g.s.day; this.water!.pushed = this.water!.gone = true; this.f.st_green = 0; this.arr = 1; this.arrT = 0; this.mark('landed'); this.log.push([`v ${v.toFixed(2)}`, +g.w.time.toFixed(1)]); this.P!.pole && this.P!.lift('up'); this.hush(); if (v > TU.bedHard) this.tell(W.hard); else this.tell(...(this.f.st_pole === 1 ? W.soft : W.soft.slice(0, 1))); this.thin = 0.3; g.sv.reveal(...F.out(1.4, -47), 14); this.fresh(); g.save();
  }
  private arrive(dt: number) {
    const g = this.g; this.arrT += dt; if (g.state !== 'play' || this.busy) return; const calm = this.lineT <= 0 && !this.lines.length;
    if (this.arr === 1 && this.arrT > 2 && calm) { const go = () => { if (!this.said('gardeners')) this.tales.scene(this.ashore3.bind(this)); else this.arr = 2; }; if (!this.said('guild')) { this.busy = true; const q = this.who('gl.guild'); this.watch('guild', q, go); } else go(); }
    else if (this.arr === 2 && calm && this.her && !this.low && (hyp(this.her.x - g.pl.p.x, this.her.z - g.pl.p.z) < 3.4 || !this.aboard || this.arrT > 14) && this.said('gardeners')) { const b = this.beat('miryel_want'); this.arr = 3; if (!this.said(b.id) && b.when(this.ctx())) { this.busy = true; this.mark('want'); this.chinT = 0; g.talk(HER, look(b), () => { this.busy = false; this.mark('there'); this.fresh(); g.save(); }); } }
  }
  /** He in the coat has gone ashore, and the three have waited for that. */
  private *ashore3() { const g = this.g; this.busy = true; yield* g.cut(() => { this.shore(); const q = this.onBed(HERS, [-1.6, this.shoreSide()[1], this.shoreSide()[2]]); g.pl.place(q[0], q[3], q[1], q[2]); g.yaw = q[2] + PI; g.pitch = -0.1; g.camSnap = 0; }, '#1d1820'); this.busy = false; this.tales.then(function* () {}); g.state = 'play'; this.watch('gardeners', this.who('gl.pear2'), () => { this.arr = 2; this.arrT = 0; }); yield () => g.state !== 'talk'; }
  /** The four of them on the landing, until the page is written and nobody looks. */
  private shore() { const F0 = this.L?.folk; if (!F0) return; const set = (id: string, [x, z, yaw]: V3) => { const [X, Z] = F12.out(x, z), q: Led = { x: X, y: LAND.y, z: Z, yaw: yaw + F12.ry, go: 0, mode: 'idle' }; this.led.set(id, q); F0.led.set(id, q); }; set('gl.guild', SHORE.guild); THREE3.forEach((id, i) => set(id, SHORE.three[i])); }
  private unshore() { const F0 = this.L?.folk; if (F0) for (const id of this.led.keys()) F0.led.delete(id); this.led.clear(); }
  /** The pear has been sold. */ private get away() { const c = this.f; return this.pageWay === 'land' && this.g.s.day - this.num('st_d_eleventh') >= 4 && this.num('st_purse') !== 1; } private get pageWay(): string { return this.ctx().page('eleventh') ?? ''; }

  /** What her garden does while he is not on it: it lies where he can get on it. */
  private comes(dt: number) {
    const w = this.water!, b = w.beds[HERS], P = this.P!, g = this.g, met = this.said('miryel_pole'); if (this.aboard) { this.fetch = null; this.seenT = 0; if (this.dock && !this.arr && met && (P.pole || this.HP?.pole)) this.dock = ''; return; } if (this.f.st_ten && !this.f.st_green_dawn && !this.dawn) { this.dock = ''; if (hyp(b.x - OFF[0], b.z - OFF[1]) > 4 && !this.seen(b.x, b.z)) w.put(HERS, OFF); return; }
    const side = met ? this.dockSide : 'stair', to = DOCK[side], d = hyp(b.x - to[0], b.z - to[1]), on = P.on, swim = g.pl.mode === 'swim' || !!P.haul; this.seenT = this.seen(b.x, b.z) || this.seen(to[0], to[1]) ? 0 : this.seenT + dt; if (d < 6) { this.dock = side; this.fetch = null; return; } if (this.seenT > 5 || (!met && !this.seen(b.x, b.z)) || hyp(g.pl.p.x - this.world(b.x, 0, b.z)[0], g.pl.p.z - this.world(b.x, 0, b.z)[2]) > 150) { w.put(HERS, to); this.dock = side; this.fetch = null; this.hw = null; return; }
    this.dock = ''; if (!met || swim || this.out < 2.5) { if (swim) this.fetch = null; return; } let q: P2 = [to[0], to[1]]; if (on > 0) { const o = w.beds[on], l = hyp(b.x - o.x, b.z - o.z) || 1; q = [o.x + ((b.x - o.x) / l) * 8.2, o.z + ((b.z - o.z) / l) * 8.2]; if (l < 9.2) { this.fetch = null; return; } } else if (this.me.y > 0.7 && this.me.y < 1.3 && hyp(this.me.x + 60, this.me.z - 10) < 10) q = [-60, b.z > 10 ? 19.4 : 1.0]; if (!this.fetch || hyp(this.fetch[0] - q[0], this.fetch[1] - q[1]) > 2.5) this.fetch = q;
  }
  private crossing(dt: number) {
    const g = this.g, w = this.water!, b = w.beds[HERS], first = !this.num('st_pole') && this.said('miryel_first'), play = g.state === 'play', P = this.P!; if (!this.aboard) return; const way = clamp((34 - b.z) / 72); this.went = way; if (this.num('st_pole') && !this.dock && !P.pole && !this.HP?.pole && hyp(b.vx, b.vz) < 0.35 && (this.still > 2 || this.num('st_green') === 2)) for (const q of ['stair', 'land'] as const) if (hyp(b.x - DOCK[q][0], b.z - DOCK[q][1]) < 3.2) { this.dock = q; if (this.num('st_green') === 2) { this.f.st_green = 0; this.fresh(); } }
    if (first && play) g.w.hour -= (dt / 60) * 0.85; if (!play || this.busy) return; /* the last two metres it finds by itself, if one lets it; and a hand's breadth is there as well */ if (first && !this.arr && way > 0.9 && !P.pole && hyp(b.x - DOCK.land[0], b.z - DOCK.land[1]) < 3.2 && hyp(b.vx, b.vz) < 0.35) w.moor(HERS, DOCK.land, dt); if (first && !this.arr && way > 0.9 && hyp(b.vx, b.vz) < 0.2 && w.from(HERS, 'the landing') < 0.5) { this.met(); if (!this.arr) this.lands(0.1); }
    if (first && way > 0.44 && !this.told.has('eda')) { this.told.add('eda'); this.eda = 7; } this.eda = Math.max(0, this.eda - dt);
    { const q = w.beds[PEAR]; if (first && !this.told.has('pear') && hyp(q.x - b.x, q.z - b.z) < 15.5 && way > 0.6) { this.told.add('pear'); this.tell(W.pear); } }
    /* her passenger speaks in the second half: when one stands or sits, and only once the garden lies softly enough */ if (first && way > 0.52 && !this.said('guild') && this.said('miryel_pole') && !P.pole && this.lineT <= 0 && !this.lines.length) { const s = this.who('gl.guild'), near = !!s && hyp(s[0] - g.pl.p.x, s[1] - g.pl.p.z) < 2.6, by = !!this.her && hyp(this.her.x - g.pl.p.x, this.her.z - g.pl.p.z) < 2.6; if (this.still > 1.1 && (g.seated || near || by)) { this.asked += dt; if (this.nearest() > 2.6 || hyp(b.vx, b.vz) < 0.12 || this.asked > 6) { this.asked = 0; this.watch('guild', s); } } else this.asked = 0; } else this.asked = 0;
    if (this.has && this.sets < 3 && !P.pole && this.lineT <= 0 && !this.lines.length && this.said('miryel_pole') && this.T - this.setAt > 3 && !this.told.has('help' + this.sets)) { this.told.add('help' + this.sets); this.lineT = 5; g.ui.hint(W.help(g.inp.label('use')), 5); }
  }

  // ── whoever comes along
  private mate(dt: number) {
    const g = this.g, a = g.s.ally ? g.w.actors.by.get(g.s.ally) : null, w = this.water!, P = this.P!; if (!a || g.fight || g.state !== 'play' && g.state !== 'talk') return; if (!this.aboard) { if (this.mateAt) { this.mateAt = 0; g.stay = 0; if (a.pose === 'sitlow') a.pose = 'idle'; } return; } g.stay = 0.3; const b = w.beds[HERS], F1 = F.into(a.x, a.z), [x, z] = into(b, F1[0], F1[1]), on = edge(x, z, RIM).d > -0.1 && Math.abs(a.y - locks.level(11) - BED.y) < 0.6, me = into(b, this.me.x, this.me.z), close = hyp(me[0] - LOW[0] + 0.6, me[1] - LOW[1]) < 1.55, v = hyp(b.vx, b.vz); this.mateT = !close && v > 0.35 ? this.mateT + dt : close ? 0 : this.mateT; const sits = this.mateT > 5 || (g.seated && !close), to = sits ? LOW : MATE, d = hyp(to[0] - x, to[1] - z); this.with = [x, z, d, a.speed, sits ? 1 : 0].map(q => +q.toFixed(2));
    if (!on || a.hide) { this.mateAt = 1; const q = this.onBed(HERS, [...(near(x, z)), 0], BED.y), far = hyp(q[0] - a.x, q[1] - a.z); this.off += dt; if (a.hide || far > 9 || this.off > 3.5) { const s = this.onBed(HERS, MATE); if (!a.hide && far < 40) g.w.fx.puff(a.x, a.y + 0.5, a.z, 10, 0xf2e6cc, { v: 1.4, up: 1.6 }); a.hide = false; g.w.actors.place(a, s[0], s[3], s[1], s[2]); this.off = 0; return; } a.tx = q[0]; a.tz = q[1]; a.run = 2.4; a.pose = 'idle'; return; }
    this.off = 0; this.mateAt = 2; if (d > (a.pose === 'sitlow' ? 0.6 : 0.4)) { if (a.pose === 'sitlow') a.pose = 'idle'; const [u, k] = next(x, z, to[0], to[1]), q = this.onBed(HERS, [u, k, 0]); a.tx = q[0]; a.tz = q[1]; a.run = d < 0.6 ? 0.8 : 1.5; return; } const q = this.onBed(HERS, to), k = 1 - Math.exp(-dt * 4); a.run = 0; a.x += (q[0] - a.x) * k; a.z += (q[1] - a.z) * k; a.y += (q[3] - a.y) * k; a.hx = a.tx = a.x; a.hz = a.tz = a.z; a.hyaw = q[2]; a.pose = sits ? 'sitlow' : 'idle'; a.sits = sits; if (sits) a.yaw = q[2];
  } private off = 0; /** where they are on it, for the tools */ private with: number[] = [];

  // ── the pole as it is seen
  private heard(k: string, x: number, z: number) {
    const g = this.g, p = this.world(x, 0, z), fx = g.w.fx; if (hyp(p[0] - g.pl.p.x, p[2] - g.pl.p.z) > 50) return; if (k === 'set') { fx.splash(p[0], p[1], p[2], 0.2); g.au.play('splash', p[0], p[1], p[2], 0.22); fx.after(0.16, () => g.au.play('knock', p[0], p[1] - 2, p[2], 0.25)); this.wake?.ring(x, z, 0.5); }
    if (k === 'up' || k === 'gone') { fx.splash(p[0], p[1], p[2], 0.1); for (let i = 0; i < 4; i++) fx.after(0.12 + i * 0.17 + 0.05 * Math.random(), () => g.au.play('drip', p[0], p[1] + 0.5, p[2], 0.4 - 0.07 * i)); this.drips = 1.1; } } private drips = 0; private dripT = 0;
  private hold(dt: number) {
    const g = this.g, P = this.P!, r = g.rig, w = this.water!, s = (this.stem ??= new Stem(g.w.sc)), has = this.has && !P.haul && g.pl.mode === 'ground', size = r.root.scale.y || 1; for (const e of P.events.splice(0)) { if (e.k === 'set') { this.sets++; } this.heard(e.k, e.x, e.z); } this.bend.step(dt, P, w.beds);
    /* he, at it */ const m = this.me, pl = g.pl, y = BED.y, c = this.bend.curve(m.x, y, m.z); if (P.pole) { const p = V(pl.p.x, pl.p.y, pl.p.z), q = this.spot, yaw = q ? q.yaw : pl.yaw; if (q) { p.x = q.x; p.z = q.z; } const at = (h: number) => V(...this.world(...Stem.at(c, y + h * size))), hands: [THREE.Vector3, THREE.Vector3] = [at(1.16), at(0.88)], side = Math.sign((hands[0].x - p.x) * Math.cos(yaw) - (hands[0].z - p.z) * Math.sin(yaw)) || 1; if (side < 0) hands.reverse(); this.pull.t += dt; this.pull.as = draw(this.gait.step(dt, p, yaw, size, P.gait, 0.15 + 0.85 * P.pole.lean, hands, side), size); g.rope = this.pull; } else if (g.rope === this.pull) g.rope = null;
    /* or with it in one hand */ if (has && !P.pole) { if (!this.arm || this.armOf !== r) { this.armOf = r; const j = solve(r, draw({ p: V(), yaw: 0, h: 0.98, tilt: 0.03, feet: [{ p: V(0.1, 0, 0), on: true }, { p: V(-0.1, 0, 0), on: true }], hands: [HANG(1), V(-0.27 * size, 1.0 * size, 0.14 * size)] }, size)) as unknown as Record<string, number>; this.arm = {}; for (const k in j) if (RIGHT.test(k)) this.arm[k] = j[k]; } r.hold ??= { j: this.arm, w: 0 }; if (r.hold.j !== this.arm) r.hold = { j: this.arm, w: 0 }; r.hold.w = Math.min(1, r.hold.w + dt * 6); } else if (r.hold && r.hold.j === this.arm) { r.hold.w -= dt * 6; if (r.hold.w <= 0) r.hold = undefined; }
    /* the pole goes with whoever has it */ const a = this.her, mine = has || !!P.pole; let root: THREE.Object3D | null = null; if (mine) root = r.root; else if (this.herPole && a?.rig?.root.visible) root = a.rig.root; if (root && s.mesh.parent !== root) root.add(s.mesh); else if (!root && s.mesh.parent !== g.w.sc) g.w.sc.add(s.mesh);
    if (root) { const k = mine ? this.bend.k : this.hBend.k, q = this.spot, X = mine ? (P.pole && q ? q.x : pl.p.x) : a!.x, Y = mine ? pl.p.y : a!.y, Z = mine ? (P.pole && q ? q.z : pl.p.z) : a!.z, yaw = mine ? (P.pole && q ? q.yaw : pl.yaw) : a!.yaw, S = root.scale.y || 1, C = mine ? c : this.hw ? this.hBend.curve(this.hw.x, y, this.hw.z) : null, carry = CARRY(1), cs = Math.cos(yaw), sn = Math.sin(yaw), own = (p: V3): V3 => { const [u, h, v] = this.world(...p), dx = u - X, dz = v - Z; return [(dx * cs - dz * sn) / S, (h - Y) / S, (dx * sn + dz * cs) / S]; };
      if (!mine && this.herPole === 'offer') { const f = this.foot, h = this.hp, cc = Math.cos(h[2]), ss = Math.sin(h[2]), dx = f.x - h[0], dz = f.z - h[1], u = dx * cc - dz * ss, v = dx * ss + dz * cc; s.lay(t => [u / S + 0.02 * t, (0.02 + LONG * t) / S, v / S + 0.05 * t]); } else s.lay(t => { const d = carry(t); if (k < 0.01 || !C) return d; const e = own(C(t)); return [d[0] + (e[0] - d[0]) * k, d[1] + (e[1] - d[1]) * k, d[2] + (e[2] - d[2]) * k]; }); }
    else { const b = w.beds[HERS]; s.lay(t => { const [x, h, z] = LEAN(t); return this.world(...((p => [p[0], h, p[1]]) as (p: P2) => V3)(out(b, x, z))); }); }
    if (this.drips > 0 && root) { this.drips -= dt; if ((this.dripT -= dt) < 0) { this.dripT = 0.13; const who = mine ? pl.p : a!, yaw = mine ? pl.yaw : a!.yaw, [u, , v] = CARRY(1)(0.02 + 0.1 * Math.random()), c1 = Math.cos(yaw), s1 = Math.sin(yaw); g.w.fx.splash(who.x + u * c1 + v * s1, locks.level(11) + BED.y, who.z - u * s1 + v * c1, 0.05); } }
  }

  // ── what goes on by itself
  private begin(L: EleventhLife) {
    const g = this.g, h = g.w.hour, f = this.f; this.L = L; this.night = h >= 19.6 || h < 4.7; const w = (this.water = new Water(this.night, String(f.st_green_at ?? ''))); if (f.st_pole) w.pushed = w.gone = true; if (!f.st_green_at) this.home(); if (!f.st_green_dawn && !(f.st_ten && this.dawn)) w.put(HERS, f.st_ten ? OFF : DOCK.stair); if (f.st_green_dawn === 2) w.put(HERS, DOCK.stair);
    this.P = new Poling(w.rafts, this.me, i => ROUND[i], ashore); this.wake = new Wake(g.w.sc); this.hp = this.said('miryel_pole') ? [...SEAT] : [...WAITS]; this.low = this.said('miryel_pole') ? 1 : 0; this.arr = f.st_pole ? (this.said('gardeners') && this.said('miryel_want') ? 3 : 2) : 0; if (this.arr === 2 && !this.said('gardeners')) this.arr = 1; this.went = 0; this.dock = ''; this.thin = f.st_pole && f.st_d_pole === g.s.day && h < 9 ? 0.3 : 0;
    /* whoever has opened his book in the middle of the water stands on her garden, wherever it is */ if (g.pl.p.y > -100) { const b = w.beds[HERS], [x, z] = into(b, this.me.x, this.me.z), e = edge(x, z, RIM).d; if (e > -1.2 && Math.abs(this.me.y) < 3) { const k = Math.max(0, 0.45 - e), q = edge(x, z, RIM), s = this.onBed(HERS, [x - q.nx * k, z - q.nz * k, 0], heart(x, z) ? UP : BED.y); g.pl.place(s[0], s[3] + 0.02, s[1], g.pl.yaw); L.run.drive = null; } } if (f.st_pole && this.pageWay === '' && this.said('gardeners')) this.shore();
  }
  tick(dt: number) {
    const L = this.place(), g = this.g, near = !!L && g.pl.p.y > -100 && g.state !== 'title'; if (!near) { if (this.water && !L) this.drop(); return; } if (this.L !== L) { if (this.water) this.drop(); /* before that nobody knows yet where he is */ if (g.state !== 'play') return; this.begin(L!); } const w = this.water!, P = this.P!, R = L!.run; this.T += dt; R.drive ??= d => this.drive(d); g.hooks.tick ??= this.sim; const h = g.w.hour, far = hyp(this.me.x + 20, this.me.z); if (this.last === 0) this.last = g.s.day;
    /* by night they are all tied up on the left */ const first = !this.num('st_pole') && this.said('miryel_first'), night = (h >= 19.6 || h < 4.7) && !(first && this.aboard); if (night !== this.night) { this.night = w.night = night; if (far > 95) this.home(); } this.out = this.aboard ? 0 : this.out + dt;
    if (this.f.st_ten && !this.f.st_green_dawn && this.dawn && !this.aboard) { const b = w.beds[HERS]; if (hyp(b.x - DOCK.stair[0], b.z - DOCK.stair[1]) > 3 && !this.seen(b.x, b.z)) w.put(HERS, DOCK.stair); } if (this.f.st_ten && this.f.st_green_dawn !== 1 && (this.dawn || this.f.st_green_dawn === 2) && Math.abs(this.me.x - SEAT11.x) < 14 && this.me.z < 52.6 && this.me.y > -1) { this.f.st_green_dawn = 1; this.tell(W.mist); this.mark('mist'); const p = g.pl.p, hen = (t: number, d: number, v: number) => g.w.fx.after(t, () => g.au.play('hen', p.x - Math.sin(g.yaw) * d, p.y, p.z - Math.cos(g.yaw) * d, v)); hen(0.8, 5, 1); hen(4.2, 34, 0.9); g.save(); }
    if (this.said('miryel_first') && !this.said('miryel_pole') && g.state === 'play' && this.her && this.aboard) this.ask(); this.comes(dt); this.crossing(dt); if (this.arr && this.arr < 3) this.arrive(dt); if (far < 130) this.miryel(dt); this.mate(dt); this.hold(dt); this.words(dt);
    /* whoever goes ashore leaves her the pole */ if (this.num('st_green') && this.out > 2 && g.state === 'play') { this.f.st_green = this.num('st_green') === 2 && !this.num('st_pole') ? 2 : 0; if (g.pl.mode === 'ground') this.fresh(); }
    this.wake!.step(dt, w.beds, P.on >= 0 ? P.on : hyp(this.me.x - w.beds[HERS].x, this.me.z - w.beds[HERS].z) < 45 ? HERS : -1, locks.level(11), P.pole ?? this.HP?.pole ?? null);
    /* mist: thick at the stair, thinner half way, and gone with the morning */ const want = first && this.f.st_green_dawn && this.dawn ? 1 - 0.68 * ease(clamp((this.went - 0.36) / 0.3)) : this.thin && h < 9 ? this.thin : -1; if (want < 0) this.mist = -1; else this.mist = this.mist < 0 ? want : damp(this.mist, want, 0.6, dt); R.mist = this.mist;
    /* the eye */ const on = P.on >= 0 && g.state !== 'cine'; g.back.d = damp(g.back.d, on ? TU.bedDist - TU.camDist : 0, 1.6, dt); g.back.h = damp(g.back.h, on ? TU.bedHigh - TU.camHeight : 0, 1.6, dt); if (!on && g.back.d < 0.01) g.back.d = g.back.h = 0;
    if (this.led.size && this.pageWay && far > 60) this.unshore(); if ((this.saveT -= dt) < 0) { this.saveT = 0.4; this.f.st_green_at = w.word(); }
    this.floats(dt); this.days(L!, far); if (P.on === HERS && (this.seesT -= dt) < 0) { /* what one stands on is seen, all of it */ this.seesT = 0.5; const b = w.beds[HERS]; g.sv.reveal(...F.out(b.x, b.z), 10); }
  }
  private seesT = 0; private daysT = 0;
  /** What has become of them, some days later: he in the coat lies in wait for the pear, or the three sit on the landing where it was; and what one hears of it who comes by. */
  private days(L: EleventhLife, far: number) {
    const g = this.g, c = this.ctx(), way = this.pageWay, on = g.s.day - this.num('st_d_eleventh'); if (!way || far > 130) return; const spy = way === 'moves' && on >= 3, low = this.away; if (spy) { const q = this.onBed(PEAR, [1.5, 2.5, 2.3]), o: Led = this.led.get('gl.guild') ?? { x: 0, y: 0, z: 0, yaw: 0, go: 0, mode: 'sitlow' }; o.mode = 'sitlow'; o.x = q[0]; o.z = q[1]; o.yaw = q[2]; o.y = q[3]; this.led.set('gl.guild', o); L.folk.led.set('gl.guild', o); }
    if (low && !this.led.has('gl.pear1')) { this.shore(); this.led.delete('gl.guild'); L.folk.led.delete('gl.guild'); for (const q of this.led.values()) q.mode = 'sitlow'; } if (g.state !== 'play' || this.busy || this.arr === 1 || this.T - this.daysT < 0.5) return; this.daysT = this.T; const q = this.who('gl.pear1'); if (!q || hyp(q[0] - g.pl.p.x, q[1] - g.pl.p.z) > 9.5 || this.P?.pole) return; for (const id of ['moves_after', 'gardeners_water']) if (!this.said(id) && this.beat(id).when(c)) { this.watch(id, q); return; }
  }
  drop() { const g = this.g; this.hush(); U.uPaper.value.copy(paper()); if (g.hooks.tick === this.sim) g.hooks.tick = null; if (this.L) { this.L.run.drive = null; this.unshore(); } this.wake?.drop(); this.wake = null; this.stem?.drop(); this.stem = null; if (this.frozen) g.pl.frozen = false; this.frozen = false; if (g.rope === this.pull) g.rope = null; if (g.rig.hold && g.rig.hold.j === this.arm) g.rig.hold = undefined; if (this.her) { this.her.sits = false; this.her.pose = 'idle'; this.her.pull = undefined; } const a = g.s.ally ? g.w.actors.by.get(g.s.ally) : null; if (this.mateAt && a) { a.pose = 'idle'; a.sits = false; } this.mateAt = 0; this.her = null; this.hw = this.HP = this.helm = null; this.water = null; this.P = null; this.L = undefined; g.back.d = g.back.h = 0; this.busy = false; this.lines = []; this.lineT = 0; this.told.clear(); this.drift = []; this.fetch = null; this.offer = -1; this.plankT = -1; this.asked = 0; this.spot = null; }
  reset() { this.drop(); this.sets = 0; this.greets = 0; this.step = ''; this.log = []; this.arr = 0; }
  notes() { return this.f.st_pole ? [{ title: W.notes.title, text: W.notes.text, done: true }] : []; }
  /** For the tools. */ peek() { const w = this.water, b = w?.beds[HERS]; return { step: this.step, on: this.P?.on ?? -1, has: this.has, pole: !!this.P?.pole, dock: this.dock, arr: this.arr, went: +this.went.toFixed(2), bed: b ? [b.x, b.z, b.a].map(v => +v.toFixed(2)) : null, v: b ? +hyp(b.vx, b.vz).toFixed(2) : 0, me: [this.me.x, this.me.y, this.me.z].map(v => +v.toFixed(2)), low: +this.low.toFixed(2), goal: this.water ? this.goal : '', her: this.herPole, fetch: this.fetch, mate: this.mateAt, with: this.with, wedged: w?.most ?? 0, night: this.night, inward: this.water ? this.inward : false, busy: this.busy, said: this.lines.length, sets: this.sets }; }
}
const RIGHT = /^(b[xyz]|fb|wb|pb|zb|gr|sr)$/, near = (x: number, z: number): P2 => { const e = edge(x, z, RIM), k = Math.max(0, 0.5 - e.d); return [x - e.nx * k, z - e.nz * k]; };
/** The way home. */ const BACK: P2[] = [[-14, -18], [-30, -2], [-50, 15], [-62, 31], [DOCK.stair[0], DOCK.stair[1]]];
