import * as THREE from 'three';
import { clamp } from '../../../core/math';
import { trueAt } from '../../../core/origin';
import type { Actor } from '../../../game/actors';
import { Line, POLE, Swing } from '../../../game/basket';
import type { Co, Game } from '../../../game/game';
import type { Tales } from '../../../game/tales';
import { Geo } from '../../../models/geo';
import type { Rig } from '../../../models/people';
import type { Hand } from '../../../models/moves';
import type { Pull } from '../../../models/pull';
import { inkMat } from '../../../render/ink';
import type { SeventhLife } from '../places';
import { aboard, berth, DECK, NINE, SELLER } from '../places/nine';
import { FRAMES } from '../places/plan';
import { HAGGLERS } from '../places/upriver';
import { HAGGLE as W } from '../story/upper';
import { ease, mix, V } from './bellway';
import { draw, HANG, type Stand, Tread } from './carry';
import { menus } from './haul';
import { Rods } from './rods';
import type { Spot } from './where';
/** The Haggle as it is played: one coin, a basket on a pole, a line, and nine boats that let themselves be fetched. The rule is in game/basket.ts, the numbers of the boats in places/nine.ts, the words in story/upper.ts; here are the hands, whoever takes the coin, and what moves between the two.
 * In a save: `st_coin` who has the coin, 1 the hats to 9 the change; every boat up to that one is tied. For now only the first boat can be fetched, and only where `st_open7` is set (the tools do it). */
type P3 = THREE.Vector3; type Put = (q: Spot, r: number, label: string, fn: () => void, pri?: number) => void; type Act = Generator<number | (() => boolean), void>;
const F = FRAMES[6], WATER = F.b.level, FLOOR = WATER + DECK, R = POLE.out, WOOD = new THREE.Color(0xd9bd80), GRIP = new THREE.Color(0x8a6c4c), CORD = new THREE.Color(0xe6d3a0), HEMP = new THREE.Color(0xd2b078), STEP = 1 / 120;
/** How the pole points: up when nobody holds it, level over the heads, and down to a deck (radians; the end hangs through a little). */ const REST = 0.66, LOFT = 2.15, NEAR = 0.35, SAG = 0.35;
const dir = (a: number) => V(Math.sin(a), 0, Math.cos(a)), left = (a: number) => V(Math.cos(a), 0, -Math.sin(a)), wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), plain = (t: string) => t.replace(/[*]?~\S /g, ''), secs = (t: string) => 1.2 + plain(t).length * 0.045;
/** A point aboard boat `i`, `y` over its deck, and back again. */
const into = (i: number, now: number, x: number, z: number): [number, number] => { const q = berth(i, now), c = Math.cos(q.ry), s = Math.sin(q.ry), dx = x - q.x, dz = z - q.z; return [dx * c - dz * s, dx * s + dz * c]; };
/** Where there is room for a basket on every deck: not on the goods, not on the edge. */
const room = (i: number, x: number, z: number) => Math.abs(x) < NINE[i].long / 2 - 0.7 && z > -0.35 && z < NINE[i].wide / 2 - 0.55, deck = (i: number, x: number, z: number) => Math.abs(x) < NINE[i].long / 2 - 0.25 && Math.abs(z) < NINE[i].wide / 2 - 0.2;

/** Whoever has a boat: somebody with a place on it, who walks, takes, looks and throws. Everything about them is counted in the frame of the boat, whatever it does meanwhile. */
class Owner {
  a: Actor; p: P3; yaw: number; private T = new Tread(); private me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }; private go: { x: number; z: number; yaw: number } | null = null; bend = 0; /** left, right: where a hand is wanted, and how much */ hand: [P3 | null, P3 | null] = [null, null]; private at: [P3, P3]; private on = [0, 0]; nod = 0; private rock = 0; t = 0;
  constructor(private g: Game, readonly i: number) { const who = HAGGLERS.find(p => p.id === 'hg.' + NINE[i].id)!, [x, z] = aboard(i, 0, SELLER.x, SELLER.z); this.p = V(SELLER.x, 0, SELLER.z); this.yaw = Math.PI / 2 - SELLER.yaw; this.a = g.w.actors.extra('haggle.' + NINE[i].id, who.look, x, FLOOR, z, 0); this.a.sits = true; this.a.pose = 'haul'; this.a.pull = this.me; this.at = [V(), V()]; g.w.actors.ensure(this.a); this.step(1 / 60, 0); }
  get size() { return this.a.rig?.root.scale.y || 1; }
  /** To a place on deck, looking along `yaw` there. */ walk(x: number, z: number, yaw: number) { this.go = { x, z, yaw }; } get there() { return !this.go || Math.hypot(this.go.x - this.p.x, this.go.z - this.p.z) < 0.06; }
  /** The boat has run against something, and everybody on it takes a step. */ jolt() { this.rock = 1; }
  step(dt: number, now: number, y = FLOOR) {
    this.t += dt; this.me.t += dt; const q = this.go; if (q) { const dx = q.x - this.p.x, dz = q.z - this.p.z, d = Math.hypot(dx, dz), v = Math.min(1.75, d * 4); if (d > 1e-3) { this.p.x += (dx / d) * Math.min(d, v * dt); this.p.z += (dz / d) * Math.min(d, v * dt); } this.yaw += wrap((d > 0.35 ? Math.atan2(dx, dz) : q.yaw) - this.yaw) * (1 - Math.exp(-dt * 8)); }
    this.rock = Math.max(0, this.rock - dt / 1.1); const k = Math.sin(this.rock * Math.PI) * (this.rock > 0 ? 1 : 0), f = dir(this.yaw), l = left(this.yaw), s = this.size, p = this.p.clone().addScaledVector(f, -0.22 * k), hang = (i: number) => p.clone().addScaledVector(l, i ? -0.2 : 0.2).addScaledVector(f, 0.12).add(V(0, 0.8 * s, 0));
    const hands = [0, 1].map(i => { this.on[i] += ((this.hand[i] ? 1 : 0) - this.on[i]) * (1 - Math.exp(-dt * 11)); if (this.hand[i]) this.at[i].copy(this.hand[i]!); return this.on[i] < 0.03 ? HANG(i ? -1 : 1) : hang(i).lerp(this.at[i], ease(this.on[i])); }) as [P3 | Hand, P3 | Hand];
    const S: Stand = { p, yaw: this.yaw, h: 0.975 - 0.09 * this.bend - 0.03 * k, tilt: 0.04 + this.bend * 0.75 - 0.25 * k + 0.012 * Math.sin(this.t * 1.7), nod: this.nod, by: -0.08 * this.bend, feet: this.T.step(dt, p, this.yaw, 0.26, 0.08), hands }; this.me.as = draw(S, s); const [x, z] = aboard(this.i, now, p.x, p.z); this.g.w.actors.place(this.a, x, y, z, this.yaw + berth(this.i, now).ry);
  }
  /** A place before the middle of the body: ahead, to the left, up. */ front(f: number, l: number, h: number) { return this.p.clone().addScaledVector(dir(this.yaw), f).addScaledVector(left(this.yaw), l).add(V(0, h * this.size, 0)); }
  drop() { this.g.w.actors.drop(this.a); }
}

/** Everything that is handed about: the post, the basket, the coin and its glint, the hat of the first one, and the wave before a boat that is being hauled. */
class Gear {
  rods = new Rods(70); post: THREE.Mesh; basket: THREE.Mesh; coin: THREE.Mesh; glint: THREE.Mesh; hat: THREE.Mesh; wave: THREE.InstancedMesh; private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private E = new THREE.Euler(); private S = V();
  constructor(sc: THREE.Object3D) {
    const mesh = (f: (g: Geo) => void, o: Parameters<typeof inkMat>[0] = {}) => { const g = new Geo(); f(g); const m = new THREE.Mesh(g.build(), inkMat({ vertexColors: true, paint: 0.1, key: 'haggle', ...o })); m.castShadow = true; m.receiveShadow = true; m.userData.region = true; sc.add(m); return m; };
    this.post = mesh(g => { g.cyl(0.11, 0.085, POLE.post - 0.06, 8, 0x7a5c3c, 0, 0, 0); g.cyl(0.24, 0.2, 0.1, 9, 0x6b523a, 0, 0, 0); for (const e of [-1, 1]) g.beam([0, POLE.post - 0.16, 0], [e * 0.15, POLE.post + 0.17, 0], 0.075, 0x7a5c3c); g.cyl(0.11, 0.11, 0.08, 8, 0xc8462e, 0, POLE.post - 0.3, 0); });
    this.basket = mesh(g => { const D = POLE.deep; g.lathe([[0.02, -D], [0.25, -D + 0.02], [0.36, -0.03], [0.39, 0], [0.33, 0], [0.22, -D + 0.09], [0.02, -D + 0.08]], 12, [0xb98a3a, 0xc9a04c, 0xd8b05c, 0xe0bd6c, 0x8a6a34, 0x6a5028]); for (const y of [-0.14, -0.27]) g.lathe([[0.345 + y * 0.3, y - 0.02], [0.36 + y * 0.3, y + 0.02]], 12, 0x9a7434); });
    this.coin = mesh(g => { const n = 14, r = 0.082, h = 0.026, t = 0.011; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, p = (u: number, q: number, z: number): [number, number, number] => [Math.cos(u) * q, Math.sin(u) * q, z]; g.quad(p(a, h, t), p(a, r, t), p(b, r, t), p(b, h, t), i % 7 ? 0xe39a3c : 0xf6c566); g.quad(p(b, h, -t), p(b, r, -t), p(a, r, -t), p(a, h, -t), 0xd98c34); g.quad(p(a, r, t), p(a, r, -t), p(b, r, -t), p(b, r, t), 0xb86e28); } }, { paint: 0, force: 1, glow: true, key: 'coin' });
    this.glint = mesh(g => { const l = 1, w = 0.13; for (const [a, k] of [[0, 1], [Math.PI / 2, 1], [Math.PI / 4, 0.42], [-Math.PI / 4, 0.42]]) { const c = Math.cos(a), s = Math.sin(a), P = (x: number, y: number): [number, number, number] => [x * c - y * s, x * s + y * c, k]; g.quad(P(-l * k, 0), P(0, -w), P(l * k, 0), P(0, w), 0xffbe4a); } }, { paint: 0, force: 1, glow: true, side: THREE.DoubleSide, key: 'glint' }); this.glint.castShadow = false;
    this.hat = mesh(g => { g.lathe([[0.36, 0], [0.19, 0.1], [0.02, 0.24]], 12, 0xe6cf94); g.lathe([[0.2, 0.085], [0.165, 0.125]], 12, 0xb5402c); g.lathe([[0.02, 0.2], [0.35, -0.01]], 12, 0x8a7348); });
    const g = new Geo(); for (let i = 0; i < 4; i++) { const a = -0.5 + i / 4, b = a + 0.25, h = (x: number) => 0.55 + 0.45 * Math.cos(x * Math.PI); g.quad([a, 0, 0.42], [b, 0, 0.42], [b, h(b) * 0.7, 0.16], [a, h(a) * 0.7, 0.16], 0x8fc0c0); g.quad([a, h(a) * 0.7, 0.16], [b, h(b) * 0.7, 0.16], [b, h(b), 0], [a, h(a), 0], 0xf4f8f2); g.quad([a, h(a), 0], [b, h(b), 0], [b, 0, -0.2], [a, 0, -0.2], 0xd6e8e4); }
    const m = (this.wave = new THREE.InstancedMesh(g.build(), inkMat({ vertexColors: true, paint: 0, side: THREE.DoubleSide, key: 'bow' }), 26)); m.frustumCulled = false; m.count = 0; m.userData.region = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); sc.add(m); sc.add(this.rods.mesh); this.show(false);
  }
  show(on: boolean) { for (const m of [this.post, this.basket, this.rods.mesh]) m.visible = on; if (!on) { this.coin.visible = this.glint.visible = this.hat.visible = false; this.wave.count = 0; } }
  /** The water that a hull pushes before it: along whichever of its edges goes ahead. `v`: metres a second, in the world. */
  bow(i: number, now: number, v: P3, t: number) {
    const m = this.wave, q = berth(i, now), sp = Math.hypot(v.x, v.z); m.position.set(Math.round(q.x), WATER, Math.round(q.z)); let n = 0; if (sp > 0.12) { const l = NINE[i].long / 2, w = NINE[i].wide / 2, c = Math.cos(q.ry), s = Math.sin(q.ry), pow = (u: number) => Math.sign(u) * Math.abs(u) ** 0.45; for (let k = 0; k < 26; k++) { const a = (k / 26) * Math.PI * 2, x = pow(Math.cos(a)) * l, z = pow(Math.sin(a)) * w, nx = Math.cos(a) ** 3 * Math.sign(1) * 0.8, nz = Math.sin(a) ** 3, N = Math.hypot(nx, nz) || 1, ox = (nx * c + nz * s) / N, oz = (-nx * s + nz * c) / N, go = (ox * v.x + oz * v.z) / sp; if (go < 0.25) continue; const h = Math.min(0.62, 0.34 * sp) * go * (0.86 + 0.14 * Math.sin(t * 7 + k * 1.9)), out = 0.12 + 0.1 * Math.sin(t * 3 + k); this.M.compose(this.S.set(q.x + x * c + z * s + ox * out - m.position.x, -0.03, q.z - x * s + z * c + oz * out - m.position.z), this.Q.setFromEuler(this.E.set(0, Math.atan2(ox, oz), 0)), V(1.5, h, 0.7 + 0.5 * go)); m.setMatrixAt(n++, this.M); } } m.count = n; m.instanceMatrix.needsUpdate = true;
  }
  drop() { for (const m of [this.post, this.basket, this.coin, this.glint, this.hat, this.wave]) { m.removeFromParent(); m.geometry.dispose(); (m.material as THREE.Material).dispose(); } this.wave.dispose(); this.rods.drop(); }
}

export class Haggling {
  private gear: Gear | null = null; private who = new Map<number, Owner>(); private sw: Swing | null = null; private busy = false; private T = 0; private coin: 'hand' | 'basket' | 'theirs' | 'none' = 'none'; private callT = 2; private said = 0; private wrong = 0; private aside = 0; /** for the tools: what is going on, and when it began */ step = ''; log: [string, number][] = [];
  private acc = 0; private pick: { i: number; x: number; z: number } | null = null; private line: { from: P3; to: P3; k: number; sag: number } | null = null;
  constructor(private g: Game, private tales: Tales, private place: () => SeventhLife | undefined) {}
  private get f() { return this.g.s.flags; } get n() { return +(this.f.st_coin ?? 0); }
  /** The post at which one stands to fetch the next boat: at the end of the jetty. */ private pivot() { const [x, z] = F.out(-44.6, 21.5); return V(x, WATER + 1.46 + POLE.post, z); }
  private mark(s: string) { this.step = s; this.log.push([s, +this.g.w.time.toFixed(2)]); }
  private say(t: string, sec = secs(t)) { this.g.ui.hush(true); this.g.ui.say(plain(t)); this.said = sec; }

  uses(put: Put) { if (!this.f.st_open7 || !this.place() || this.n > 0 || this.busy || !this.sw) return; const p = this.pivot(), q = p.clone().addScaledVector(dir(this.sw.a), -0.7); put([q.x, q.z, 0, p.y - POLE.post], 2.3, W.use.take, () => this.tales.scene(() => this.round(0)), 1); }

  /** Which deck is under the basket when the pole points along `a`, and whither it is taken there, so that it does not stand on the goods. */
  private under(a: number): { a: number; i: number; x: number; z: number } | null {
    const p = this.pivot(), L = this.place(); if (!L) return null; const see = (b: number) => { const X = p.x + Math.sin(b) * R, Z = p.z + Math.cos(b) * R; for (let i = this.n; i < 9; i++) { const [x, z] = into(i, L.run.now[i], X, Z); if (deck(i, x, z)) return { a: b, i, x, z }; } return null; }, hit = see(a); if (!hit) return null;
    for (let d = 0; d < 0.3; d += 0.02) for (const s of [1, -1]) { const q = see(a + s * d); if (q && q.i === hit.i && room(q.i, q.x, q.z)) return q; } return hit;
  }
  /** Where a point of the pole is, `s` metres from the post (minus towards the hands). */
  private on(s: number, out = V()) { const w = this.sw!, p = this.pivot(), tip = (w.hold > 0 ? mix(LOFT, NEAR, w.low) : 0) + POLE.deep + POLE.cord + FLOOR, e1 = (tip + SAG - p.y) / R, e = Math.max(-0.3, REST + (e1 - REST) * w.hold), u = s > 0 ? (s / R) ** 2 : 0, d = dir(w.a), l = left(w.a), c = Math.cos(e); return out.copy(p).addScaledVector(d, s * c).addScaledVector(l, -0.42 * u * w.push).setY(p.y + s * Math.sin(e) - SAG * u * (0.4 + 0.6 * w.slide)); }
  /** The middle of the rim of the basket. */ private rim() { const w = this.sw!, s = mix(0.62, R, w.slide), p = this.on(s), x = clamp(w.x, -0.6, 0.6), near = 1 - w.slide, c = mix(POLE.cord, 0.5, near); return { ring: p, p: p.clone().addScaledVector(left(w.a), x).setY(p.y - Math.sqrt(c * c - Math.min(x * x, c * c * 0.8))) }; }

  /** Pole, basket, line, coin: where they are now. */
  private show(hand: P3 | null = null) {
    const G = this.gear, w = this.sw; if (!G || !w) return; G.show(true); const p = this.pivot(), L = G.rods, a = V(), b = V(); G.post.position.set(p.x, p.y - POLE.post, p.z); G.post.rotation.y = w.a; L.begin(p.x, p.y, p.z);
    const S = [-1.7, -0.5, 0.6, 2, 3.6, 5.4, 7.2, 8.8, 10.2, R + 0.12]; S.slice(1).forEach((s, i) => L.rod(this.on(S[i], a), this.on(s, b), i < 1 ? 0.125 : 0.105 - 0.0055 * i, i < 1 ? GRIP : WOOD)); L.rod(this.on(-1.62, a), this.on(-1.3, b), 0.21, GRIP); const { ring, p: r } = this.rim(); L.rod(ring.clone().add(V(0, 0.07, 0)), ring.clone().add(V(0, -0.05, 0)), 0.17, GRIP);
    const m = G.basket, axis = ring.clone().sub(r).normalize(); m.position.copy(r); m.quaternion.setFromUnitVectors(V(0, 1, 0), axis); for (let i = 0; i < 3; i++) { const q = (i / 3) * Math.PI * 2 + 0.4; L.rod(ring, V(Math.cos(q) * 0.36, 0, Math.sin(q) * 0.36).applyQuaternion(m.quaternion).add(r), 0.028, CORD); }
    if (this.line) { const { from, to, k, sag } = this.line, end = from.clone().lerp(to, k).add(V(0, 1.5 * 4 * k * (1 - k), 0)); L.rope(from, end, 0.07, HEMP, sag, 14); if (hand) L.rope(hand, hand.clone().addScaledVector(dir(this.g.pl.yaw), -0.5).setY(this.g.pl.p.y + 0.03), 0.05, HEMP, 0.2, 5); }
    L.end(); const c = G.coin, s = G.glint, cam = this.g.w.cam; c.visible = s.visible = this.coin !== 'none'; if (c.visible) { const o = this.coin === 'basket' ? r.clone().add(V(0, -0.1, 0)) : this.coin === 'hand' ? this.palm(this.g.rig, false) : this.palm(this.taker()?.a.rig ?? null, false) ?? r; if (o) { c.position.copy(o); c.rotation.set(0.5, this.T * 0.9, 0.2); const to = cam.position.clone().sub(o), far = to.length(), t = 0.5 + 0.5 * Math.sin(this.T * 5.2) * Math.sin(this.T * 1.9 + 1); s.position.copy(o).addScaledVector(to, Math.min(0.5, 0.16 / far)).add(V(0.03, this.coin === 'basket' ? 0.2 : 0.05, 0)); s.quaternion.copy(cam.quaternion); s.scale.setScalar((0.17 + 0.1 * t) * Math.max(1, far / 6) * (this.coin === 'theirs' ? 0.8 : 1)); } }
    const h = this.who.get(0), o = this.hatAt; G.hat.visible = !!h && !!o; if (h && o) { const [x, z] = aboard(0, this.now(0), o.x, o.z); G.hat.position.set(x, FLOOR + o.y, z); G.hat.rotation.set(0.5 * Math.sin(this.T * 7), 0, 0.5 + 0.4 * Math.sin(this.T * 7.3)); }
  }
  private hatAt: P3 | null = null; private taker() { return this.pick ? this.who.get(this.pick.i) : undefined; } private now(i: number) { return this.place()?.run.now[i] ?? 0; }
  /** The middle of a hand. */ private palm(r: Rig | null, l: boolean): P3 | null { const h = r && (l ? r.hL : r.hR); if (!h) return null; h.updateWorldMatrix(true, false); return trueAt(h.localToWorld(V(0, -0.09, 0.02))); }

  // ── what goes on by itself
  tick(dt: number) {
    const L = this.place(), g = this.g, p = g.pl.p, c = F.out(-30, 5), near = !!L && !!this.f.st_open7 && Math.hypot(p.x - c[0], p.z - c[1]) < 95; if (!near) { if (this.gear) this.drop(); return; }
    this.T += dt; const n = this.n; for (let i = 0; i < 9; i++) if (!this.busy) L!.run.now[i] = i < n ? 1 : 0; this.gear ??= new Gear(g.w.sc); this.sw ??= this.fresh(); if (this.said > 0 && (this.said -= dt) <= 0) { const l = this.more.shift(); if (l) this.say(l); else { g.ui.hush(false); g.ui.say(''); } }
    const wants = n < 1 ? [0, 1, 8] : [0]; for (const i of [...this.who.keys()]) if (!wants.includes(i)) { this.who.get(i)!.drop(); this.who.delete(i); L!.folk.away.delete('hg.' + NINE[i].id); } for (const i of wants) if (!this.who.has(i)) { L!.folk.away.add('hg.' + NINE[i].id); this.who.set(i, new Owner(g, i)); break; /* one body in a picture */ }
    this.calls(dt, n); for (const o of this.who.values()) o.step(dt, L!.run.now[o.i], L!.run.boats[o.i].y + DECK); if (!this.busy) { this.sw.step(dt, { left: false, right: false, down: false }); this.show(); }
  }
  /** Whoever is owed the coin calls for it across the water, and waves with something of their trade. */
  private calls(dt: number, n: number) { const o = this.who.get(n), s = W.sellers[n]; if (!o || !s || n > 0) { this.hatAt = null; return; } if (this.pick || this.quiet) { this.hatAt = null; return; } this.callT -= dt; if (this.callT < 0) { this.callT = 6.6; if (this.said <= 0) this.say(s.calls, 3); const [x, z] = aboard(n, 0, 0, 0); this.g.au.play('talk', x, FLOOR + 1.4, z); } const on = this.callT > 3.6, p = this.pivot(), [x, z] = into(n, 0, p.x, p.z), yaw = Math.atan2(x - o.p.x, z - o.p.z); o.walk(o.p.x, o.p.z, yaw); const w = Math.sin(this.T * 7.3); o.hand[1] = on ? o.front(0.12, -0.28 + 0.22 * w, 1.74 - 0.05 * w * w) : null; this.hatAt = on ? o.front(0.14, -0.28 + 0.3 * w, 1.86 - 0.05 * w * w) : null; o.nod = -0.05; o.bend = 0; } private quiet = false;
  private fresh() { const p = this.pivot(), [x, z] = aboard(0, 0, 0, 0), a = Math.atan2(x - p.x, z - p.z) + 0.5; /* out of the way of the boat, back along the jetty; and never the short way round, through whoever holds it */ this.aside = a + 0.6; const s = new Swing(this.n > 0 ? this.aside : a, b => this.under(b)); if (this.n > 0) { s.phase = 'off'; s.slide = 1; } return s; }

  /** Once in every picture of a scene: how much time has gone by, and none while a menu is open. */
  private clock() { const w = this.g.w, halt = menus(this.g); let last = w.time; return () => { if (halt()) { last = w.time; return 0; } const dt = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; return dt; }; }
  /** One boat: the coin into the basket, over the water with it, and the boat in on its line. */
  private *round(n: number): Act {
    const g = this.g, w = g.w, I = g.inp, L = this.place(), G = this.gear, s = this.sw; if (!L || !G || !s) return; this.busy = true; this.log = []; this.mark('take'); const dt_ = this.clock(), post = this.pivot(), T = new Tread(), me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }, size = () => g.rig.root.scale.y || 1, body = g.pl.p.clone(), cam = { a: s.a }; let yaw = g.pl.yaw, t = 0, asked = false, was = true;
    const floor = (x: number, z: number) => { const y = w.ph.ground(x, z, post.y + 0.3, 0.12).y; return y > WATER + 0.4 ? y : body.y; };
    /** Him: where he stands, which way he looks, and what the hands do. */ const him = (dt: number, to: P3, turn: number, o: Partial<Stand>, k = 9) => { const d = to.clone().sub(body); d.y = 0; const m = d.length(); body.addScaledVector(d, m > 1e-4 ? Math.min(1, (Math.min(2.1, m * k) * dt) / m) : 0); body.y += (floor(body.x, body.z) - body.y) * (1 - Math.exp(-dt * 14)); yaw += wrap(turn - yaw) * (1 - Math.exp(-dt * 9)); const feet = T.step(dt, body, yaw, 0.2, 0.1); if (T.down) g.au.play('step-wood', body.x, body.y, body.z, 0.4); me.t += dt; me.as = draw({ p: body, yaw, h: 0.96, tilt: 0.06, feet, hands: [HANG(1), HANG(-1)], ...o }, size()); g.rope = me; g.pl.place(body.x, body.y + 0.02, body.z, yaw); };
    const eye = (p: P3, l: P3, f: number, k: number) => { g.cutCam = { p, l, f, k }; }, over = (k = 3) => { cam.a += wrap(s.a - cam.a) * 0.9; const f = dir(cam.a), r = left(cam.a); eye(post.clone().addScaledVector(f, -5.1).addScaledVector(r, -2.3).add(V(0, 2.15, 0)), post.clone().addScaledVector(f, 6.5).addScaledVector(r, 0.4).add(V(0, -1.15, 0)), 50, k); }, near = () => { const p = this.rim().p, f = dir(cam.a), r = left(cam.a); eye(p.clone().addScaledVector(f, -5.4).addScaledVector(r, -1.5).setY(FLOOR + 2.3), p.clone().addScaledVector(f, 0.5).setY(FLOOR + 1.15), 40, 3.2); }; const sub = (dt: number, f: () => void) => { for (this.acc += dt; this.acc >= STEP; this.acc -= STEP) f(); };
    const heard = () => { for (const e of s.said.splice(0)) { const q = this.rim().p; if (e === 'out') g.au.play('cloth', q.x, q.y, q.z, 0.9); else if (e === 'dip') { g.au.play('splash', q.x, WATER, q.z, 0.7); w.fx.splash(q.x, WATER, q.z, 0.8); } else if (e === 'held') g.au.play('land', q.x, FLOOR, q.z, 0.5); else if (e === 'near') g.au.play('latch', q.x, q.y, q.z, 0.6); if (e !== 'back' && e !== 'off') this.mark(e); } if (s.wet > 0.1 && Math.random() < s.wet * 0.3) { const q = this.rim().p; w.fx.splash(q.x, WATER, q.z, 0.06); } };
    const grips = () => [this.on(-0.55), this.on(-1.05)] as [P3, P3], hold = (dt: number) => { const f = dir(s.a), l = left(s.a), u = s.push, d = s.low; him(dt, post.clone().addScaledVector(f, -0.98).addScaledVector(l, 0.27 + 0.05 * u), s.a - 0.12, { h: 0.95 - 0.03 * Math.abs(u) + 0.015 * d, tilt: 0.1 + 0.06 * Math.abs(u) - 0.05 * d, side: 0.2 * u, twist: -0.2 - 0.12 * u, nod: -0.05 + 0.1 * d, look: 0.12, hands: grips() }, 14); };
    try {
      g.ui.letterbox(true); g.seated = false; this.coin = 'hand'; over(2.5); /* whoever came along looks on from where the pole does not go */ { const a = g.s.ally ? w.actors.by.get(g.s.ally) : undefined, [x, z] = F.out(-48.2, 20.2); if (a && !a.hide) { a.run = 0; w.actors.place(a, x, WATER + 1.77, z, F.ry + 2.2); } }
      // the coin goes into the basket, which hangs at the post
      let let_ = false; yield () => { const dt = dt_(); if (!dt) return false; t += dt; const f = dir(s.a), l = left(s.a), to = post.clone().addScaledVector(f, -0.28).addScaledVector(l, 0.4), u = ease((t - 0.35) / 0.3), rim = this.rim().p.add(V(0, 0.12, 0)); him(dt, to, s.a - 0.35, { tilt: 0.1 + 0.42 * u, nod: 0.25, hands: [this.on(0.05), body.clone().addScaledVector(f, 0.3).addScaledVector(l, -0.16).add(V(0, 1.0 * size(), 0)).lerp(rim, u)] }); if (!let_ && t > 0.75) { let_ = true; this.coin = 'basket'; g.au.play('tick', rim.x, rim.y, rim.z, 2.4); } this.show(); over(2.5); return t > 0.95; };
      // back along the pole, and off with it
      s.go(); for (let mine = false; !mine; ) {
        this.pick = null; asked = false; was = true; let stood = 0; yield () => {
          const dt = dt_(); if (!dt) return false; stood += dt; const use = I.down('use'), hit = use && !was, turn = { left: I.down('left') || I.vx < -0.4, right: I.down('right') || I.vx > 0.4, down: hit }; was = use; if (hit) asked = true; sub(dt, () => { s.step(STEP, turn); turn.down = false; }); heard(); hold(dt); this.show(); over();
          if (s.phase === 'up' && stood > 0.9 && !this.f.st_coinhelp) { this.f.st_coinhelp = 1; this.say(W.help.turn(I.label('left'), I.label('right'), I.label('use')), 6); }
          /* whoever it comes to looks up and goes to meet it */ const q = this.under(s.at), o = q && this.who.get(q.i); if (q && o && (s.phase === 'up' || s.phase === 'down' || s.phase === 'held') && s.slide > 0.99) { this.pick = q; const [px, pz] = into(q.i, this.now(q.i), post.x, post.z), away = Math.hypot(q.x - px, q.z - pz), x = q.x + ((q.x - px) / away) * 0.62, z = q.z + ((q.z - pz) / away) * 0.62, B = NINE[q.i]; o.walk(clamp(x, -B.long / 2 + 0.5, B.long / 2 - 0.5), clamp(z, -B.wide / 2 + 0.5, B.wide / 2 - 0.45), Math.atan2(px - q.x, pz - q.z)); o.nod = s.phase === 'up' ? -0.45 : 0.1; const k = this.rimIn(q.i); o.hand = k.y < 1.9 ? [k.clone().add(V(0, 0.02, 0)).addScaledVector(left(o.yaw), 0.36), null] : [null, null]; } else if (s.phase !== 'held') { const old = this.taker(); if (old) old.hand = [null, null]; this.pick = null; }
          return s.phase === 'held';
        };
        mine = this.pick !== null && (this.pick as { i: number }).i === n; const o = this.taker(); void asked; if (!o) { s.free(false); continue; } this.quiet = mine; yield* this.takes(o, mine, dt_, dt => { sub(dt, () => s.step(STEP, { left: false, right: false, down: false })); heard(); hold(dt); this.show(); /* closer, to see the coin between their fingers */ near(); }); if (!mine) s.free(false);
      }
      // the line comes over; he lets the pole go, and has his hands free for it
      const o = this.taker()!; this.mark('throw'); const cleat = () => { const [x, z] = aboard(n, this.now(n), -NINE[n].long / 2 + 0.5, NINE[n].wide / 2 - 0.42); return V(x, L.run.boats[n].y + DECK + 0.62, z); }; let at = 0; this.quiet = true;
      const spot = () => { const c = cleat(), a = Math.atan2(c.x - post.x, c.z - post.z); return { p: post.clone().addScaledVector(dir(a), -0.75).addScaledVector(left(a), 0.62), a: Math.atan2(c.x - body.x, c.z - body.z) }; }, chest = (a: number, f: number, l: number, h: number) => body.clone().addScaledVector(dir(a), f).addScaledVector(left(a), l).add(V(0, h * size(), 0)), swing = (dt: number) => { sub(dt, () => s.step(STEP, { left: false, right: false, down: false })); s.a += (this.aside - s.a) * (1 - Math.exp(-dt / 0.7)) * ease((at - 0.15) / 0.6); heard(); };
      s.leave(); const behind = (k: number, x: number) => { const q = spot(), c = cleat(), f = dir(q.a), r = left(q.a); eye(body.clone().addScaledVector(f, -3.0).addScaledVector(r, -2.5).add(V(0, 2.2, 0)), body.clone().lerp(c, mix(0.5, 0.75, x)).addScaledVector(r, 0.3).setY(body.y + 0.35), 50, k); };
      o.hand = [null, null]; const thrown = 0.42, fly = 0.72; yield () => { const dt = dt_(); if (!dt) return false; at += dt; swing(dt); const q = spot(), k = clamp((at - thrown) / fly), u = ease((at - thrown - 0.1) / 0.45), wind = at < thrown ? ease(at / 0.3) : 1 - ease((at - thrown) / 0.16); o.nod = 0; o.bend = 0.12 * wind; o.hand = [null, at < thrown + 0.5 ? o.front(mix(0.52, -0.3, wind), -0.3, mix(1.42, 1.05, wind)) : null]; him(dt, q.p, q.a, { tilt: 0.08 + 0.12 * u, nod: -0.06, hands: [chest(q.a, 0.46 * u + 0.12, 0.13, mix(0.85, 1.12, u)), chest(q.a, 0.4 * u + 0.12, -0.12, mix(0.85, 1.06, u))] }, 5); this.line = at > thrown ? { from: cleat(), to: chest(q.a, 0.48, 0.1, 1.08), k, sag: 0.5 + 0.7 * k } : null; if (k >= 1 && this.step !== 'caught') { this.mark('caught'); g.au.play('cloth', body.x, body.y + 1, body.z, 0.9); } this.show(); behind(2.4, 0); return k >= 1; };
      // four pulls
      const H = new Line(!g.set.rhythm), v = V(); let idle = 0, foam = 0, slack = 0.9; const x0 = berth(n, 0), x1 = berth(n, 1), far = Math.hypot(x1.x - x0.x, x1.z - x0.z); if (!this.f.st_haulhelp) { this.f.st_haulhelp = 1; this.say(W.help.pull(I.label('fwd')), 5); }
      yield () => {
        const dt = dt_(); if (!dt) return false; at += dt; swing(dt); const lean = I.down('fwd') || I.vy > 0.4; sub(dt, () => H.step(STEP, lean)); idle = lean ? 0 : idle + dt; if (idle > 5) { idle = 0; this.say(W.help.pull(I.label('fwd')), 5); }
        for (const e of H.said.splice(0)) { if (e === 'pull' || e === 'half') { g.au.play('strain', body.x, body.y, body.z, e === 'pull' ? 0.8 : 0.4); this.mark(e); } else if (e === 'due') g.au.play('heave', body.x, body.y, body.z, 0.55); }
        const a = berth(n, L.run.now[n]); L.run.now[n] = H.x; const b = berth(n, H.x); v.set((b.x - a.x) / Math.max(dt, 1e-3), 0, (b.z - a.z) / Math.max(dt, 1e-3)); G.bow(n, H.x, v, this.T); if ((foam -= dt) < 0 && v.length() > 0.5) { foam = 0.24; const h = v.clone().normalize(), e = V(b.x, WATER, b.z).addScaledVector(h, 2.6).addScaledVector(V(h.z, 0, -h.x), (Math.random() - 0.5) * 6); w.fx.splash(e.x, WATER, e.z, 0.16 + 0.1 * v.length()); g.au.play('splash', e.x, WATER, e.z, 0.12); }
        const q = spot(), u = H.arm, tug = H.now * u; slack = mix(slack, u > 0.3 ? 0.03 : 0.42, 1 - Math.exp(-dt * 9)); const lh = chest(q.a, mix(0.62, 0.2, u), 0.12, mix(1.02, 0.98, u)), rh = chest(q.a, mix(0.46, 0.03, u), -0.14, mix(0.98, 0.9, u)); him(dt, q.p.clone().addScaledVector(dir(q.a), -0.1 * tug), q.a, { h: mix(0.94, 0.86, u), tilt: mix(0.3, -0.36, u), by: mix(0.02, -0.2, u), nod: mix(-0.1, 0.12, u), twist: mix(0.18, -0.16, u), hands: [lh, rh] }, 5); this.line = { from: cleat(), to: lh, k: 1, sag: slack }; o.nod = 0; this.show(rh); behind(2.2, H.x); return H.done;
      };
      // it bumps, everybody takes a step, the board falls across
      this.mark('bump'); this.f.st_coin = n + 1; const c = cleat(); L.run.bump(n, 0.075); o.jolt(); g.quake(0.16); g.au.play('land', c.x, WATER, c.z, 1.3); w.fx.splash(c.x, WATER, c.z, 1.1); G.wave.count = 0; L.run.board[n] = 0; let e = 0, clap = false; yield () => { const dt = dt_(); if (!dt) return false; e += dt; at += dt; swing(dt); const q = spot(), k = Math.sin(clamp(e / 0.6) * Math.PI); L.run.board[n] = Math.min(1, Math.max(0, (e - 0.12) / 0.42) ** 2); if (!clap && L.run.board[n] >= 1) { clap = true; g.au.play('door', c.x, FLOOR, c.z, 0.7); w.fx.puff(c.x, FLOOR + 0.1, c.z, 4, 0xcfc4a8, { v: 0.6, up: 0.3, s: 0.12 }); } him(dt, q.p, q.a, { h: 0.95 - 0.03 * k, tilt: 0.05 - 0.2 * k, nod: 0.05 }); this.line = e < 0.3 ? { from: c, to: chest(q.a, 0.4, 0.1, mix(1.0, 0.2, e / 0.3)), k: 1, sag: 0.4 } : null; this.show(); behind(2.2, 1); return e > 0.75; };
      L.run.board[n] = -1; this.mark('free'); g.yaw = yaw + Math.PI; g.pitch = -0.12;
    } finally { this.busy = false; this.quiet = false; this.coin = 'none'; this.line = null; this.pick = null; g.rope = null; g.cutCam = null; g.camSnap = 0.9; g.ui.letterbox(false); if (this.gear) this.gear.wave.count = 0; for (let i = 0; i < 9; i++) if (L.run.board[i] >= 0) L.run.board[i] = -1; for (const o of this.who.values()) { o.hand = [null, null]; o.bend = o.nod = 0; } if (this.n <= n) L.run.now[n] = 0; else this.greet = 1; }
  }
  /** The rim of the basket in the frame of the boat it is over. */ private rimIn(i: number) { const p = this.rim().p, [x, z] = into(i, this.now(i), p.x, p.z); return V(x, p.y - FLOOR, z); }
  /** They take it out, look at it, and keep it or put it back. */
  private *takes(o: Owner, mine: boolean, dt_: () => number, also: (dt: number) => void): Act {
    this.mark(mine ? 'takes' : 'wrong'); let t = 0, had = false, spoke = false, back = false; const end = mine ? 1.95 : 3.6, words = mine ? W.sellers[o.i].takes[0] : W.wrong[this.wrong++ % W.wrong.length];
    yield () => { const dt = dt_(); if (!dt) return false; t += dt; const k = this.rimIn(o.i), into_ = ease(t / 0.3) * (1 - ease((t - 0.42) / 0.3)) + (mine ? 0 : ease((t - 2.5) / 0.3) * (1 - ease((t - 3.1) / 0.3))), look = ease((t - 0.45) / 0.3) * (1 - ease((t - (mine ? 1.55 : 2.4)) / 0.3)); o.bend = 0.62 * into_; o.nod = 0.3 * into_ + 0.22 * look;
      const down = k.clone().add(V(0, -0.12, 0)), up = o.front(0.34, -0.08, 1.27), away = o.front(0.1, -0.2, 1.0), turn = mine ? 0 : 0.05 * Math.sin(t * 6); o.hand = [k.clone().addScaledVector(left(o.yaw), 0.34).add(V(0, 0.03, 0)), t < 0.42 || (!mine && t > 2.5) ? down : up.add(V(0, turn, 0)).lerp(away, ease((t - 1.6) / 0.3) * +mine)]; if (!mine && t > 3.1) o.hand[1] = null;
      if (!had && t > 0.36) { had = true; this.coin = 'theirs'; const p = this.rim().p; this.g.au.play('tick', p.x, p.y, p.z, 2); } if (!spoke && t > 0.75) { spoke = true; this.say(words, mine ? 3.4 : 3.2); const [x, z] = aboard(o.i, this.now(o.i), o.p.x, o.p.z); this.g.au.play('talk', x, FLOOR + 1.4, z); } if (mine && t > 1.85) this.coin = 'none'; if (!mine && !back && t > 2.85) { back = true; this.coin = 'basket'; } also(dt); return t >= end; }; if (!mine) o.hand = [null, null];
  }
  /** What they say when one steps over. */ private more: string[] = []; private greet = 0; after() { if (this.greet !== 1 || this.busy) return; const p = this.g.pl.p, [x, z] = into(0, this.now(0), p.x, p.z); if (Math.abs(x) < NINE[0].long / 2 && Math.abs(z) < NINE[0].wide / 2 && p.y > FLOOR - 0.3) { this.greet = 2; this.mark('aboard'); this.more = W.sellers[0].aboard.slice(1); this.say(W.sellers[0].aboard[0], 6); const o = this.who.get(0); if (o) o.walk(SELLER.x, SELLER.z, Math.PI / 2 - SELLER.yaw); } }

  reset() { this.drop(); this.greet = 0; this.wrong = 0; this.said = 0; this.more = []; }
  drop() { this.gear?.drop(); this.gear = null; this.sw = null; for (const o of this.who.values()) { o.drop(); this.place()?.folk.away.delete('hg.' + NINE[o.i].id); } this.who.clear(); this.busy = false; this.coin = 'none'; this.line = null; }
  peek() { return { n: this.n, step: this.step, phase: this.sw?.phase, a: this.sw?.a, at: this.sw?.at, w: this.sw?.w, x: this.sw?.x, busy: this.busy, log: this.log, over: this.sw ? this.under(this.sw.at) : null }; }
}
