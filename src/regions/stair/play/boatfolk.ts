import * as THREE from 'three';
import type { Actor } from '../../../game/actors';
import type { Game } from '../../../game/game';
import { type Cue, direct } from '../../../models/face';
import { Geo } from '../../../models/geo';
import type { Hand } from '../../../models/moves';
import type { Pull } from '../../../models/pull';
import { inkMat } from '../../../render/ink';
import { aboard, berth, DECK, NINE, SELLER } from '../places/nine';
import { FRAMES } from '../places/plan';
import { wicker } from '../places/seventh';
import { HAGGLERS } from '../places/upriver';
import { ease, mix, V } from './bellway';
import { draw, HANG, type Stand, Tread } from './carry';
import { Rods } from './rods';
/** The people of the Haggle who do something, and the things that go from hand to hand there. When and why is in haggle.ts. */
export type P3 = THREE.Vector3; export const F = FRAMES[6], WATER = F.b.level, FLOOR = WATER + DECK; const HOME = Math.PI / 2 - SELLER.yaw;
export const dir = (a: number) => V(Math.sin(a), 0, Math.cos(a)), left = (a: number) => V(Math.cos(a), 0, -Math.sin(a)), wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** From the world into the numbers of boat `i`. */
export const into = (i: number, now: number, x: number, z: number): [number, number] => { const q = berth(i, now), c = Math.cos(q.ry), s = Math.sin(q.ry), dx = x - q.x, dz = z - q.z; return [dx * c - dz * s, dx * s + dz * c]; };

/** Whoever has a boat: somebody with a place on it, who walks, takes, looks and throws. Everything about them is counted in the frame of the boat, whatever it does meanwhile. */
export class Owner {
  a: Actor; p: P3; yaw: number; private T = new Tread(); private me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }; private go: { x: number; z: number; yaw: number } | null = null; bend = 0; /** left, right: where a hand is wanted, and how much */ hand: [P3 | null, P3 | null] = [null, null]; private at: [P3, P3]; private held = [0, 0]; nod = 0; private rock = 0; t = 0;
  /** on whose boat they are standing: nearly always their own */ on: number; /** how high they hop */ hop = 0; /** they pull with somebody: 0 arms out, 1 all of it at the chest */ tug: number | null = null; /** how fast they walk */ pace = 1.75; private cues: Cue[] = []; private heard = 0; private left = 0;
  constructor(private g: Game, readonly i: number, id = 'haggle.' + NINE[i].id, look = HAGGLERS.find(p => p.id === 'hg.' + NINE[i].id)!.look, now = 0) { this.on = i; const [x, z] = aboard(i, now, SELLER.x, SELLER.z); this.p = V(SELLER.x, 0, SELLER.z); this.yaw = HOME; this.a = g.w.actors.extra(id, look, x, FLOOR, z, 0); this.a.sits = true; this.a.pose = 'haul'; this.a.pull = this.me; this.at = [V(), V()]; this.step(1 / 60, now); }
  /** Back to where they stand all day. */ home() { this.walk(SELLER.x, SELLER.z, HOME); this.hand = [null, null]; this.bend = this.nod = 0; this.tug = null; }
  /** Words of theirs: the face goes with them. */ speak(t: string) { if (t[0] === '*') return; const D = direct(t); this.cues = D.cues; this.heard = 0; this.left = D.text.length; const r = this.a.rig; if (r) { r.face.talk = Math.min(4, D.text.length / 24); r.face.beat++; } }
  private feel(dt: number) { const r = this.a.rig; if (!r) return; if (this.left > 0) { this.heard += dt * 26; while (this.cues.length && this.cues[0].at <= this.heard) r.face.mood = this.cues.shift()!.mood; if (this.heard > this.left + 60) { this.left = 0; r.face.mood = 0; } } }
  get size() { return this.a.rig?.root.scale.y || 1; }
  /** To a place on deck, looking along `yaw` there. */ walk(x: number, z: number, yaw: number) { this.go = { x, z, yaw }; } get there() { return !this.go || Math.hypot(this.go.x - this.p.x, this.go.z - this.p.z) < 0.06; }
  /** The boat has run against something, and everybody on it takes a step. */ jolt() { this.rock = 1; }
  step(dt: number, now: number, y = FLOOR) {
    this.t += dt; this.me.t += dt; this.feel(dt); const q = this.go; if (q) { const dx = q.x - this.p.x, dz = q.z - this.p.z, d = Math.hypot(dx, dz), v = Math.min(this.pace, d * 4); if (d > 1e-3) { this.p.x += (dx / d) * Math.min(d, v * dt); this.p.z += (dz / d) * Math.min(d, v * dt); } this.yaw += wrap((d > 0.35 ? Math.atan2(dx, dz) : q.yaw) - this.yaw) * (1 - Math.exp(-dt * 8)); }
    this.rock = Math.max(0, this.rock - dt / 1.1); const k = Math.sin(this.rock * Math.PI) * (this.rock > 0 ? 1 : 0), f = dir(this.yaw), l = left(this.yaw), s = this.size, p = this.p.clone().addScaledVector(f, -0.22 * k), hang = (i: number) => p.clone().addScaledVector(l, i ? -0.2 : 0.2).addScaledVector(f, 0.12).add(V(0, 0.8 * s, 0));
    const hands = [0, 1].map(i => { this.held[i] += ((this.hand[i] ? 1 : 0) - this.held[i]) * (1 - Math.exp(-dt * 11)); if (this.hand[i]) this.at[i].copy(this.hand[i]!); return this.held[i] < 0.03 ? HANG(i ? -1 : 1) : hang(i).lerp(this.at[i], ease(this.held[i])); }) as [P3 | Hand, P3 | Hand];
    const u = this.tug, S: Stand = { p, yaw: this.yaw, h: (u === null ? 0.975 : mix(0.94, 0.87, u)) - 0.09 * this.bend - 0.03 * k, tilt: (u === null ? 0.04 : mix(0.28, -0.34, u)) + this.bend * 0.75 - 0.25 * k + 0.012 * Math.sin(this.t * 1.7), nod: this.nod, by: (u === null ? 0 : mix(0.02, -0.18, u)) - 0.08 * this.bend, feet: this.T.step(dt, p, this.yaw, 0.26, 0.08), hands }; this.me.as = draw(S, s); this.a.hop = this.hop; const [x, z] = aboard(this.on, now, p.x, p.z); this.g.w.actors.place(this.a, x, y, z, this.yaw + berth(this.on, now).ry);
  }
  /** A place before the middle of the body: ahead, to the left, up. */ front(f: number, l: number, h: number) { return this.p.clone().addScaledVector(dir(this.yaw), f).addScaledVector(left(this.yaw), l).add(V(0, h * this.size, 0)); }
  drop() { this.g.w.actors.drop(this.a); }
}

/** What each of them waves with when they call. Those that hang from the hand have their top at 0, the others their foot. */
const WARES: ((g: Geo) => void)[] = [
  g => { g.lathe([[0.36, 0], [0.19, 0.1], [0.02, 0.24]], 12, 0xe6cf94); g.lathe([[0.2, 0.085], [0.165, 0.125]], 12, 0xb5402c); g.lathe([[0.02, 0.2], [0.35, -0.01]], 12, 0x8a7348); },
  g => { const n = 9, y0 = -0.52, y1 = -0.16; g.lathe([[0.02, y0], [0.17, y0], [0.17, y0 + 0.05]], n, 0x8a5a3c); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * 0.16, z = Math.sin(a) * 0.16; g.beam([x, y0, z], [x, y1, z], 0.014, 0xd9b04a); g.beam([x, y1, z], [0, -0.03, 0], 0.014, 0xd9b04a); } g.tube([[0, -0.05, 0], [0.04, 0, 0], [0, 0.04, 0], [-0.04, 0, 0], [0, -0.05, 0]], 0.01, 0.01, 4, 0xd9b04a); g.lathe([[0.01, y0 + 0.1], [0.06, y0 + 0.15], [0.05, y0 + 0.23], [0.01, y0 + 0.28]], 7, [0xe0762a, 0xe0762a, 0xf2c14e]); },
  g => { const n = 14, r = 0.27; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; g.beam([Math.cos(a) * r, 0.27 + Math.sin(a) * r, 0], [Math.cos(b) * r, 0.27 + Math.sin(b) * r, 0], 0.055, 0x8a5a3c, 0.05); if (i % 2 === 0) g.beam([0, 0.27, 0], [Math.cos(a) * r, 0.27 + Math.sin(a) * r, 0], 0.03, 0xc49a64); } g.beam([0, 0.27, -0.05], [0, 0.27, 0.05], 0.09, 0xd9a13c); },
  g => { g.box(0.36, 0.64, 0.035, 0x34608f, 0, 0, 0); for (const e of [-1, 1]) g.box(0.045, 0.7, 0.06, 0xf0dca8, e * 0.19, 0, 0); g.box(0.42, 0.045, 0.06, 0xf0dca8, 0, 0.66, 0); for (const y of [0.08, 0.36]) g.box(0.22, 0.2, 0.05, 0x4a7aab, 0, y, 0); g.box(0.04, 0.04, 0.1, 0xd9a13c, 0.12, 0.3, 0); },
  g => { for (const [x, y, z] of [[0, 0, 0], [0.13, -0.02, 0.03], [0.06, 0.14, 0.01]]) g.lathe([[0.01, y - 0.01], [0.075, y + 0.03], [0.09, y + 0.09], [0.07, y + 0.15], [0.01, y + 0.18]], 9, [0xd86f1c, 0xee8a22, 0xf59a2c, 0xee8a22], x - 0.06, 0, z); g.beam([0, 0.3, 0], [0.12, 0.34, 0.02], 0.05, 0x4f7a3a, 0.012); },
  g => { g.beam([0, -0.1, 0], [0, 0.5, 0], 0.035, 0x7a5a3c); g.box(0.6, 0.3, 0.03, 0xf0e2bc, 0, 0.36, 0); g.box(0.66, 0.035, 0.05, 0x7c4377, 0, 0.35, 0); g.box(0.66, 0.035, 0.05, 0x7c4377, 0, 0.65, 0); for (const [x, y, w] of [[-0.08, 0.55, 0.36], [0.03, 0.44, 0.42]]) g.box(w, 0.035, 0.04, 0x4a3a34, x, y, 0); },
  g => { g.lathe([[0.01, -0.62], [0.06, -0.55], [0.1, -0.4], [0.085, -0.22], [0.03, -0.07], [0.02, -0.03]], 8, [0x6f98a8, 0x8fb4c0, 0xa9c8d0, 0x8fb4c0, 0x6f98a8]); for (const s of [-1, 1]) g.beam([0, -0.05, 0], [s * 0.11, 0.09, 0], 0.07, 0x54808f, 0.015); g.beam([0, -0.42, 0.06], [0, -0.3, 0.16], 0.08, 0x54808f, 0.012); for (const s of [-1, 1]) g.box(0.02, 0.025, 0.025, 0x2a2430, s * 0.062, -0.55, 0.02); },
  g => { g.tube([[0, 0.02, 0], [0.1, -0.12, 0.02], [0.12, -0.3, 0], [0, -0.42, 0.02], [-0.12, -0.3, 0], [-0.1, -0.12, -0.02], [0, 0.0, 0], [0.03, -0.3, 0.05], [0.05, -0.62, 0.05]], 0.03, 0.03, 5, 0xd2b078); g.beam([0.05, -0.6, 0.05], [0.05, -0.72, 0.05], 0.09, 0xe8d3a0); },
  g => { g.lathe([[0.02, -0.34], [0.13, -0.3], [0.16, -0.2], [0.1, -0.08], [0.035, -0.03], [0.07, 0.03]], 10, [0x7a4a34, 0x8a5a3c, 0x9a6a48, 0x8a5a3c, 0x9a6a48]); g.lathe([[0.05, -0.055], [0.05, -0.025]], 10, 0xd9a13c); },
];
const HANGS = new Set([1, 6, 7, 8]);

/** Everything that is handed about: the pole and its basket, the coin and its glint, what they wave with, and the wave before a boat that is being hauled. */
export class Gear {
  rods = new Rods(80); basket: THREE.Mesh; coin: THREE.Mesh; glint: THREE.Mesh; shadow: THREE.Mesh; private wares: (THREE.Mesh | undefined)[] = []; wave: THREE.InstancedMesh; private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private E = new THREE.Euler(); private S = V();
  constructor(sc: THREE.Object3D) {
    const mesh = (f: (g: Geo) => void, o: Parameters<typeof inkMat>[0] = {}) => { const g = new Geo(1); f(g); const m = new THREE.Mesh(g.build(), inkMat({ vertexColors: true, paint: 0.1, key: 'haggle', ...o })); m.castShadow = true; m.receiveShadow = true; m.userData.region = true; sc.add(m); return m; };
    this.basket = mesh(g => wicker(g)); this.basket.frustumCulled = false;
    this.coin = mesh(g => { const n = 14, r = 0.082, h = 0.026, t = 0.011; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, p = (u: number, q: number, z: number): [number, number, number] => [Math.cos(u) * q, Math.sin(u) * q, z]; g.quad(p(a, h, t), p(a, r, t), p(b, r, t), p(b, h, t), i % 7 ? 0xe39a3c : 0xf6c566); g.quad(p(b, h, -t), p(b, r, -t), p(a, r, -t), p(a, h, -t), 0xd98c34); g.quad(p(a, r, t), p(a, r, -t), p(b, r, -t), p(b, r, t), 0xb86e28); } }, { paint: 0, force: 1, glow: true, emissive: 0xe0762a, emissiveIntensity: 0.4, key: 'coin' });
    this.glint = mesh(g => { const l = 1, w = 0.13; for (const [a, k] of [[0, 1], [Math.PI / 2, 1], [Math.PI / 4, 0.42], [-Math.PI / 4, 0.42]]) { const c = Math.cos(a), s = Math.sin(a), P = (x: number, y: number): [number, number, number] => [x * c - y * s, x * s + y * c, k]; g.quad(P(-l * k, 0), P(0, -w), P(l * k, 0), P(0, w), 0xffbe4a); } }, { paint: 0, force: 1, glow: true, emissive: 0xffa83a, emissiveIntensity: 0.62, side: THREE.DoubleSide, key: 'glint' }); this.glint.castShadow = false;
    /* where it will come down: soft and round, on water and on wood. What it lies on stays what it is, so its alpha is left alone (docs/STYLE.md) */ { const g = new Geo(), r = [0, 0.3, 0.48, 0.64, 0.8], c = [0.32, 0.38, 0.6, 0.86, 1]; for (let k = 0; k < 4; k++) for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, b = ((i + 1) / 20) * Math.PI * 2, P = (q: number, u: number): [number, number, number] => [Math.cos(u) * r[q], 0, Math.sin(u) * r[q]]; g.quad(P(k, b), P(k + 1, b), P(k + 1, a), P(k, a), 0xffffff, undefined, [c[k], c[k + 1], c[k + 1], c[k]]); } const m = (this.shadow = new THREE.Mesh(g.build(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }))); m.renderOrder = 6; m.userData.region = true; m.visible = false; sc.add(m); }
    this.ware = (i: number) => (this.wares[i] ??= mesh(WARES[i]));     const g = new Geo(); for (let i = 0; i < 4; i++) { const a = -0.5 + i / 4, b = a + 0.25, h = (x: number) => 0.55 + 0.45 * Math.cos(x * Math.PI); g.quad([a, 0, 0.42], [b, 0, 0.42], [b, h(b) * 0.7, 0.16], [a, h(a) * 0.7, 0.16], 0x8fc0c0); g.quad([a, h(a) * 0.7, 0.16], [b, h(b) * 0.7, 0.16], [b, h(b), 0], [a, h(a), 0], 0xf4f8f2); g.quad([a, h(a), 0], [b, h(b), 0], [b, 0, -0.2], [a, 0, -0.2], 0xd6e8e4); }
    const m = (this.wave = new THREE.InstancedMesh(g.build(), inkMat({ vertexColors: true, paint: 0, side: THREE.DoubleSide, key: 'bow' }), 26)); m.frustumCulled = false; m.count = 0; m.userData.region = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); sc.add(m); sc.add(this.rods.mesh); this.show(false); this.coin.visible = this.glint.visible = false;
  }
  ware: (i: number) => THREE.Mesh;
  /** What `i` holds up, at `at`, `t` the time; or nothing. */
  wave_(i: number, at: P3 | null, t: number) { this.wares.forEach((m, k) => { if (m && (k !== i || !at)) m.visible = false; }); if (i < 0 || !at) return; const m = this.ware(i); m.visible = true; m.position.copy(at); if (HANGS.has(i)) m.rotation.set(0.12 * Math.sin(t * 7), t * 0.6, 0.38 * Math.sin(t * 7.3)); else m.rotation.set(0.3 * Math.sin(t * 7), 0, (i ? 0.1 : 0.5) + 0.35 * Math.sin(t * 7.3)); }
  /** Pole and basket. */ show(on: boolean) { this.basket.visible = on; if (!on) this.shadow.visible = false; }
  /** The water that a hull pushes before it: along whichever of its edges goes ahead. `v`: metres a second, in the world. */
  bow(i: number, now: number, v: P3, t: number) {
    const m = this.wave, q = berth(i, now), sp = Math.hypot(v.x, v.z); m.position.set(Math.round(q.x), WATER, Math.round(q.z)); let n = 0; if (sp > 0.12) { const l = NINE[i].long / 2, w = NINE[i].wide / 2, c = Math.cos(q.ry), s = Math.sin(q.ry), pow = (u: number) => Math.sign(u) * Math.abs(u) ** 0.45; for (let k = 0; k < 26; k++) { const a = (k / 26) * Math.PI * 2, x = pow(Math.cos(a)) * l, z = pow(Math.sin(a)) * w, nx = Math.cos(a) ** 3 * Math.sign(1) * 0.8, nz = Math.sin(a) ** 3, N = Math.hypot(nx, nz) || 1, ox = (nx * c + nz * s) / N, oz = (-nx * s + nz * c) / N, go = (ox * v.x + oz * v.z) / sp; if (go < 0.25) continue; const h = Math.min(0.62, 0.34 * sp) * go * (0.86 + 0.14 * Math.sin(t * 7 + k * 1.9)), out = 0.12 + 0.1 * Math.sin(t * 3 + k); this.M.compose(this.S.set(q.x + x * c + z * s + ox * out - m.position.x, -0.03, q.z - x * s + z * c + oz * out - m.position.z), this.Q.setFromEuler(this.E.set(0, Math.atan2(ox, oz), 0)), V(1.5, h, 0.7 + 0.5 * go)); m.setMatrixAt(n++, this.M); } } m.count = n; m.instanceMatrix.needsUpdate = true;
  }
  drop() { for (const m of [this.basket, this.coin, this.glint, this.shadow, this.wave, ...this.wares]) if (m) { m.removeFromParent(); m.geometry.dispose(); (m.material as THREE.Material).dispose(); } this.wave.dispose(); this.rods.drop(); }
}
