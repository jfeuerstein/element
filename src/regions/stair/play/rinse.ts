import * as THREE from 'three';
import { clamp } from '../../../core/math';
import { trueAt } from '../../../core/origin';
import { VOICES } from '../../../data/cast';
import type { Talk } from '../../../data/story';
import type { Actor } from '../../../game/actors';
import type { Co, Game } from '../../../game/game';
import { DYE, HATCH, PIPES, type Dye } from '../../../game/pipes';
import { letters } from '../../../game/proofs/honest';
import { grab } from '../../../game/second';
import type { Tales } from '../../../game/tales';
import { Geo } from '../../../models/geo';
import { HELD_LINE, MATS, ownLine } from '../../../models/kit';
import { PEG, type Pull } from '../../../models/pull';
import { inkMat } from '../../../render/ink';
import { water, type FifthLife } from '../places';
import { PEG5 } from '../places/fifth';
import { FRAMES, QUAY, RINSE as R } from '../places/plan';
import { CHEST, CLAY, FLOOR, HX, HZ, LINE, MOUTH, NEW, out, POT, REDS, type Rinse, TOP, TUB, TURN } from '../places/rinse';
import { BY_RED, HER_BENCH, HERS, LOOKERS, RED_AT } from '../places/trades';
import { AT_DOORS } from '../story/knocks';
import { RED } from '../story/red';
import { ease, mix, V } from './bellway';
import { draw, HANG, type Stand, Tread } from './carry';
import { menus } from './haul';
import { Rods } from './rods';
import type { Spot } from './where';
/** Proof 9 as it is played, and the red under it. The rule is in game/pipes.ts, the place in places/rinse.ts, the words in story/red.ts; here are the hands: the peg on the terrace, ladle and clay, the stone in the net, the lid of the chest, the way up with the roll, and what hangs over the water afterwards.
 * In a save: `st_rinse` 1 the hatch has been seen, 2 it has been open; `st_pipes` the mouths, lips and rings as they are now; `st_red` 1 it hangs, 2 the lid was shut on it; `st_redday` the day it was hung; `st_lid` the hatch still has to fall to behind whoever goes up. */
type P3 = THREE.Vector3; type Put = (q: Spot, r: number, label: string, fn: () => void, pri?: number) => void; type Act = Generator<number | (() => boolean), void>;
const F = FRAMES[4], Q = F.b.level + QUAY - 0.03, PI = Math.PI, IRON = new THREE.Color(0x4c4a4a), GRIP = new THREE.Color(0x8a6238), PEGS = new THREE.Color(0xb08f68), HER = 'door.old', ON = PI + TURN /* towards the wall with the mouths */, DARK = '#1d1820';
/** In the numbers of the floor, `h` from its slabs, and in those of the basin, `h` from the quay. */ const fl = (x: number, z: number, h = 0): P3 => { const [a, b] = out(x, z); return V(a, TOP + h, b); }, five = (x: number, z: number, h = 0): P3 => { const [a, b] = F.out(x, z); return V(a, Q + h, b); }, spot = (v: P3): Spot => [v.x, v.z, 0, v.y];
const deep = AT_DOORS[5].find(k => k.who === 'A deep voice'), wife = AT_DOORS[5].find(k => k.who === 'An old woman'), WAS = [deep, wife].map(k => k && { ...k });

/** The red on the dyers' line: a metre sixty by five, in the wind. Its folds are its own colour, a tenth darker at the most. */
class Banner {
  mesh: THREE.Mesh; private pos: THREE.BufferAttribute; private col: THREE.BufferAttribute; private rods = new Rods(8); private C = new THREE.Color(); private at = five(RED_AT.x, RED_AT.z, RED_AT.y - Q); /** how much of it has come down from the roll */ down = 1; private static NX = 8; private static NY = 16;
  constructor(private sc: THREE.Object3D) { const { NX, NY } = Banner, n = (NX + 1) * (NY + 1), g = new THREE.BufferGeometry(), ix: number[] = []; g.setAttribute('position', (this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3))); g.setAttribute('color', (this.col = new THREE.BufferAttribute(new Float32Array(n * 3), 3))); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [Math.sin(F.ry), 0, Math.cos(F.ry)]).flat(), 3)); for (let r = 0; r < NY; r++) for (let i = 0; i < NX; i++) { const a = r * (NX + 1) + i, b = a + NX + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } g.setIndex(ix); g.boundingSphere = new THREE.Sphere(V(0, -2.5, 0), 4); const m = (this.mesh = new THREE.Mesh(g, inkMat({ vertexColors: true, paint: 0.12, side: THREE.DoubleSide, key: 'red', colorFrag: 'totalEmissiveRadiance += vColor.rgb*.30*( 1.-.8*uNight );' }))); m.castShadow = true; m.userData.region = true; m.position.set(Math.round(this.at.x), this.at.y, Math.round(this.at.z)); sc.add(m); sc.add(this.rods.mesh); }
  tick(t: number, step: number, eye: P3) {
    const { NX, NY } = Banner, o = this.at, B = this.mesh.position, far = Math.hypot(eye.x - o.x, eye.z - o.z), on = far < 420; this.mesh.visible = on; this.rods.mesh.visible = far < 160; if (!on) return; const [R_, G, U] = this.C.setHex(REDS[step]).toArray(), c = Math.cos(F.ry), s = Math.sin(F.ry), wind = 0.34 + 0.2 * Math.sin(t * 0.43), W = RED_AT.wide, T = RED_AT.tall * this.down;
    for (let r = 0; r <= NY; r++) for (let i = 0; i <= NX; i++) { const d = r / NY, e = i / NX - 0.5, k = r * (NX + 1) + i, ph = t * 1.5 - d * 4.6 + e * 1.3, x = e * W * (1 - 0.05 * d) + 0.06 * d * Math.sin(t * 0.9 + d * 2), z = wind * d ** 1.4 * (0.6 + 0.4 * Math.sin(ph)) + (0.015 + 0.07 * d) * Math.sin(e * 8 + 1.2 * Math.sin(t * 0.7)), y = -T * d * (1 - 0.03 * wind * d) - 0.03 * Math.sin((i / NX) * PI * 4) ** 2 * (1 - d); this.pos.setXYZ(k, o.x - B.x + x * c + z * s, y, o.z - B.z - x * s + z * c); const f = 1 - 0.05 * (1 - Math.cos(e * 8 + 1.2 * Math.sin(t * 0.7) - 0.6)) * (0.3 + 0.7 * d); this.col.setXYZ(k, R_ * f, G * f, U * f); }
    this.pos.needsUpdate = this.col.needsUpdate = true; const q = (x: number, y: number, z: number) => V(o.x + x * c + z * s, o.y + y, o.z - x * s + z * c), L = this.rods; L.begin(o.x, o.y, o.z); for (const e of [-0.48, -0.16, 0.16, 0.48]) L.rod(q(e * W, 0.12, 0), q(e * W, -0.1, 0), 0.055, PEGS); if (this.down < 0.999) L.rod(q(-W / 2, -T, 0.06), q(W / 2, -T, 0.06), 0.09 + 0.22 * (1 - this.down), this.C); L.end();
  }
  drop() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.rods.drop(); }
}

export class Rinsing {
  private hand: Dye | 'clay' | null = null; private life: Rinse | null = null; private slow = 0; private roar = 0; private tools = new Map<string, THREE.Object3D>(); /** where the tool is, while a drawing says so */ private tool: { p: P3; ry: number; rx: number } | null = null; private begin: (() => void) | null = null; private her: Actor | null = null; private herAt = ''; private herT = 0; private banner: Banner | null = null; private lines: THREE.Object3D | null = null; private showing = false; private T = 0; private guests = false; private listens = false;
  constructor(private g: Game, private tales: Tales, private o: { place(): FifthLife | undefined; /** the day has changed, or somebody has to be somewhere else */ fresh(): void }) { VOICES[HER] = { name: RED.use.old, pitch: 1.0 }; }
  private get f() { return this.g.s.flags; } private n(k: string) { return +(this.f[k] ?? 0); } private get S() { return this.o.place()?.rinse; }
  private low() { return water.level(5) < TOP - 0.02; }
  /** How brown it is: 0 on the day it was hung, 7 for good. */ get step() { return clamp(this.g.s.day - this.n('st_redday'), 0, 7); }
  /** Where whoever plays is, in the numbers of the floor. */ private get here() { const [x, z] = F.into(this.g.pl.p.x, this.g.pl.p.z); return { x: R.z - z, z: x - R.x, y: this.g.pl.p.y - TOP }; }

  // ── what one can do
  uses(put: Put) {
    const S = this.S, U = RED.use, g = this.g; if (!S) return; const f = this.f, p = g.pl.p;
    if (f.st_windle && !this.hand) { const m = water.mark[5], peg = (s: number, up: boolean) => put(spot(five(PEG5.x - s * PEG.side * 1.3, PEG5.z - 0.4)), 1.9, up ? U.in : U.out, () => this.tales.scene(() => this.crank(up))); if (m < 2) peg(1, true); if (m > 0) peg(-1, false); }
    if (this.her && !this.her.hide && Math.hypot(this.her.x - p.x, this.her.z - p.z) < 3) put([this.her.x, this.her.z, 0, this.her.y], 2.6, f.st_red === 1 ? U.up : U.old, () => this.speak(), 1);
    if (!S.dry) return; const h = this.here, P = S.pipes, scene = (c: () => Co) => this.tales.scene(c); if (h.y < -2 && f.st_red !== 1 && S.chest < 0.02) put(spot(fl(CHEST.x, CHEST.z - 0.7, FLOOR)), 2.1, U.lid, () => scene(() => this.lift()), 1); if (Math.abs(h.y) > 1.2) return;
    PIPES.forEach((_, i) => { if (P.shut[i] || !this.hand) return; const [x, z] = MOUTH(i); put(spot(fl(x, z + 0.4)), 1.9, this.hand === 'clay' ? U.shut : U.pour, () => scene(() => (this.hand === 'clay' ? this.plug(i) : this.pour(i)))); });
    for (const d of DYE) { const [x, z] = POT(d), q = spot(fl(x, z + 0.6)); if (this.hand === d) put(q, 1.9, U.back, () => scene(() => this.dip(d))); else if (!this.hand && P.pots[d]) put(q, 1.9, U.ladle[d], () => scene(() => this.dip(d))); }
    { const q = spot(fl(CLAY[0], CLAY[1])); if (this.hand === 'clay') put(q, 2, U.lay, () => scene(() => this.lump())); else if (!this.hand && P.clay) put(q, 2, U.clay, () => scene(() => this.lump())); }
    put(spot(fl(LINE[0], LINE[1])), 2.2, U.read, () => this.tales.watch('stair', 'red_stone', out(LINE[0], LINE[1]), function* () { yield `*~n "${RED.line}" ${RED.sign}`; }));
    if (this.n('st_rinse') > 1 && !P.open && S.shown < 0.01 && f.st_red !== 1 && !this.hand) put(spot(fl(HX, R.post.z + R.post.back)), 2.1, U.pull, () => scene(() => this.pull()), 1);
  }
  /** Once in every picture of a scene: how much time has gone by, and none while a menu is open. */
  private clock() { const w = this.g.w, halt = menus(this.g); let last = w.time; return () => { if (halt()) { last = w.time; return 0; } const dt = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; return dt; }; }
  /** A piece of work at one place: he walks up to it, bends, does it, and straightens up. `hold` says where the hands are, `u` 0 upright to 1 bent; `at` seconds after he has begun it is done. */
  private *work(to: P3, yaw: number, sec: number, at: number, bend: { tilt: number; down?: number }, hold: (u: number, t: number) => [P3 | null, P3 | null], what: () => void): Act {
    const g = this.g, me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }, T = new Tread(), dt_ = this.clock(), from = g.pl.p.clone(), y = to.y, size = () => g.rig.root.scale.y || 1, d0 = Math.hypot(to.x - from.x, to.z - from.z), y0 = g.pl.yaw, turn = Math.atan2(Math.sin(yaw - y0), Math.cos(yaw - y0)), go = Math.max(0.25, d0 / 1.9, Math.abs(turn) / 5); let t = 0, done = false; from.y = y;
    const put = (p: P3, a: number, s: Stand) => { me.as = draw(s, size()); g.pl.place(p.x, p.y + 0.02, p.z, a); g.rope = me; };
    try {
      yield () => { const dt = dt_(); if (!dt) return false; t += dt; me.t += dt; const k = Math.min(1, t / go), p = from.clone().lerp(to, ease(k)), a = y0 + turn * ease(Math.min(1, k * 1.4)), [l, r] = hold(0, -1); put(p, a, { p, yaw: a, h: 0.985, tilt: 0.05, nod: 0.12, feet: T.step(dt, p, a, 0.3, 0.05), hands: [l ?? HANG(1), r ?? HANG(-1)] }); return k >= 1; };
      t = 0; yield () => { const dt = dt_(); if (!dt) return false; t += dt; me.t += dt; const u = ease(t / 0.45) * (1 - ease((t - sec + 0.45) / 0.45)), [l, r] = hold(u, t); if (!done && t >= at) { done = true; what(); } put(to, yaw, { p: to, yaw, h: 0.985 - (bend.down ?? 0.06) * u, tilt: 0.05 + bend.tilt * u, nod: 0.1 + 0.2 * u, by: -0.1 * u, feet: T.step(dt, to, yaw, 0.3, 0.12), hands: [l ?? HANG(1), r ?? HANG(-1)] }); return t >= sec; };
    } finally { if (!done) what(); g.rope = null; this.tool = null; }
  }
  /** A place before him, to his right and up from the ground. */ private ahead = (p: P3, yaw: number, f: number, r: number, h: number) => V(p.x + Math.sin(yaw) * f - Math.cos(yaw) * r, p.y + h, p.z + Math.cos(yaw) * f + Math.sin(yaw) * r);
  /** The ladle, held by its end and pointing the way he looks. */ private ladle(h: P3, ry: number, rx: number) { this.tool = { p: h, ry, rx }; return h; }
  private *dip(d: Dye): Act { const S = this.S; if (!S) return; const [x, z] = POT(d), to = fl(x, z + 1.12), back = this.hand === d, A = this.ahead; this.last = d; const rest = A(to, ON, 0.3, 0.22, 1.12), over = A(to, ON, 0.52, 0.12, 1.5), low = A(to, ON, 0.6, 0.1, 1.2); yield* this.work(to, ON, 1.7, back ? 0.7 : 0.95, { tilt: 0.22, down: 0.02 }, (u, t) => { const into = ease((t - 0.35) / 0.3) * (1 - ease((t - 0.95) / 0.35)); if (t < 0 && !back) return [null, null]; return [null, this.ladle(rest.clone().lerp(over.clone().lerp(low, into), u), ON, mix(0.1, 0.95, Math.max(into, back ? into : 0)) - 0.2 * u * (1 - into))]; }, () => { S.pipes.scoop(d); this.hand = back ? null : d; this.sound('splash', x, z, 0.2); }); }
  private *pour(i: number): Act { const S = this.S; if (!S || this.hand === 'clay' || !this.hand) return; const [x, z] = MOUTH(i), to = fl(x + 0.1, z + 1.36), A = this.ahead, rest = A(to, ON, 0.3, 0.22, 1.02), over = A(to, ON, 0.46, 0.1, 0.72); yield* this.work(to, ON, 1.9, 0.85, { tilt: 0.5, down: 0.07 }, (u, t) => [null, this.ladle(rest.clone().lerp(over, u), ON, mix(0.1, 0.18, u) + 0.75 * ease((t - 0.6) / 0.35) * (1 - ease((t - 1.35) / 0.3)))], () => { S.pipes.pour(i); this.hand = null; const c = fl(x, z - 0.5, 0.5); this.sound('splash', x, z, 0.35); this.g.w.fx.splash(c.x, c.y, c.z, 0.3); }); }
  private *plug(i: number): Act { const S = this.S; if (!S) return; const [x, z] = MOUTH(i), to = fl(x, z + 0.72), hole = fl(x, z, 0.24); yield* this.press(to, ON, hole, 1.9, 0.9, () => { S.taken = 0; S.pipes.plug(i); this.hand = null; this.sound('land', x, z, 0.5); this.g.w.fx.splash(hole.x, hole.y, hole.z, 0.25); }); }
  private *lump(): Act { const S = this.S; if (!S) return; const side = this.here.z > CLAY[1] ? 1 : -1, back = this.hand === 'clay', x = CLAY[0] + (S.pipes.clay - (back ? 1 : 0) > 1 ? 0.45 : -0.45), to = fl(x, CLAY[1] + side * 0.95), at = fl(x, CLAY[1], 0.42); yield* this.press(to, side > 0 ? ON : TURN, at, 1.6, 0.75, () => { S.taken = back ? 0 : 1; this.hand = back ? null : 'clay'; this.sound('land', x, CLAY[1], 0.3); }); }
  /** Both hands down to one place, with something in them before or after. */
  private *press(to: P3, yaw: number, at: P3, sec: number, when: number, what: () => void): Act { const A = this.ahead, f = 0.34, k = this.g.rig.root.scale.y || 1, l0 = A(to, yaw, f, -0.11, 0.9 * k), r0 = A(to, yaw, f, 0.11, 0.9 * k), c = Math.cos(yaw) * 0.13, s = Math.sin(yaw) * 0.13; yield* this.work(to, yaw, sec, when, { tilt: 0.95, down: 0.3 }, (u, t) => { const had = this.hand === 'clay', l = l0.clone().lerp(V(at.x + c, at.y, at.z - s), u), r = r0.clone().lerp(V(at.x - c, at.y, at.z + s), u); if (had) this.tool = { p: l.clone().add(r).multiplyScalar(0.5), ry: yaw, rx: 0 }; return had || t >= 0 ? [l, r] : [null, null]; }, what); }
  /** Nobody could pull it down against a full tub; whoever has let the tub run dry once knows how it hangs. */
  private *pull(): Act { const S = this.S; if (!S) return; const z = R.post.z + R.post.back, to = fl(HX, z + 0.62), hang = (s: number) => { const y = clamp(S.weight.y - 1.15 - TOP, 0.55, 1.75), q = fl(HX + s * 0.3, z + 0.22, y); return q; }; const g = this.g; yield* this.work(to, ON, 3.4, 0.7, { tilt: 0.35, down: 0.22 }, (u, t) => (t < 0 ? [null, null] : [hang(-1), hang(1)].map((q, i) => this.ahead(to, ON, 0.2, i ? 0.3 : -0.3, 0.9).lerp(q, ease(t / 0.45) * (1 - ease((t - 3) / 0.4)))) as [P3, P3]), () => { S.pull(); this.f.st_lid = 0; g.au.play('strain', to.x, to.y, to.z, 0.7); g.w.fx.splash(...(fl(HX, HZ, 0.4).toArray() as [number, number, number]), 1); }); }
  private sound(n: string, x: number, z: number, v = 1) { const q = fl(x, z, 0.4); this.g.au.play(n, q.x, q.y, q.z, v); }

  /** The windle on the peg of the Fifth, once round and round again: what leaves here lifts Breadwater by one mark. */
  private *crank(up: boolean): Act {
    const g = this.g, at = up ? 1 : -1, to = five(PEG5.x, PEG5.z - 0.2), yaw = PI + F.ry, me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0, crank: { at, turn: 0, on: 0 } }, rods = new Rods(6), dt_ = this.clock(); let t = 0, did = false, roar = 0; g.w.sc.add(rods.mesh);
    const windle = () => { const a = me.crank!.turn, x = PEG5.x - PEG.side * at, z = PEG5.z - 0.7, hub = five(x, z, PEG.up), o = five(x, z + 0.1, PEG.up), e = five(x - PEG.arm * Math.cos(a), z + 0.1, PEG.up + PEG.arm * Math.sin(a)), h = five(x - PEG.arm * Math.cos(a), z + 0.34, PEG.up + PEG.arm * Math.sin(a)); rods.begin(to.x, to.y, to.z); rods.rod(hub, o, 0.075, IRON); rods.rod(o, e, 0.05, IRON); rods.rod(e, h, 0.05, GRIP); rods.end(); };
    try {
      g.ui.letterbox(true); g.seated = false; g.cutCam = { p: five(PEG5.x + 2.3, PEG5.z + 3.4, 2.9), l: five(PEG5.x - 4.4, 18, -2.6), f: 54, k: 3 };
      yield () => { const dt = dt_(); if (!dt) return false; t += dt; me.t += dt; const on = ease((t - 0.2) / 0.4) * (1 - ease((t - 3) / 0.4)); me.crank!.on = on; me.crank!.turn += at * 4.4 * on * dt; g.rope = me; g.pl.place(to.x, to.y + 0.02, to.z, yaw); windle(); if (!did && t > 1.5) { did = true; this.o.place()?.turn({ kind: 'basin', n: 5 }, up); g.au.play('peg', to.x, to.y + 1, to.z); } if (did && (roar -= dt) < 0) { roar = 0.9; g.au.play('falls', undefined, undefined, undefined, 0.5); } return t > 5.2; };
    } finally { rods.drop(); g.rope = null; g.cutCam = null; g.ui.letterbox(false); }
  }

  // ── under the hatch
  /** Both hands under the edge of the lid, and up with it. */
  private *lift(): Act { const S = this.S; if (!S) return; const to = fl(CHEST.x, CHEST.z - 0.98, FLOOR), edge = (s: number) => { const a = 1.86 * ease(S.chest), k = Math.min(a, 1.15); return fl(CHEST.x + s * 0.34, CHEST.z + 0.46 - 0.93 * Math.cos(k), FLOOR + 0.7 + 0.93 * Math.sin(k)); }; yield* this.work(to, TURN, 2.3, 0.5, { tilt: 0.45, down: 0.12 }, (u, t) => (t < 0 ? [null, null] : [-1, 1].map((s, i) => this.ahead(to, TURN, 0.25, i ? -0.3 : 0.3, 0.85).lerp(edge(s), ease(t / 0.4) * (1 - ease((t - 1.6) / 0.5)))).reverse() as [P3, P3]), () => { this.lid = 1; this.sound('heave', CHEST.x, CHEST.z, 0.4); }); this.begin = () => this.read(); }
  private lid = 0;
  private read() {
    const me = this, f = this.f, first = !f.st_chest, words: Talk = function* () { if (first) { yield RED.chest[0]; yield RED.chest[1]; yield RED.chest[2]; const a = RED.ally[me.g.s.ally ?? '']; if (a) yield `@${me.g.s.ally} ${a}`; yield RED.lid; f.st_chest = 1; } else yield RED.chest[2]; const i = yield [...RED.answers]; if (i === 0) me.tales.then(() => me.up()); else me.tales.then(() => me.shut()); };
    /* whoever came along stands beside it as well, once the picture has changed */ { const m = this.g.s.ally ? this.g.w.actors.by.get(this.g.s.ally) : undefined, q = fl(CHEST.x + 0.98, CHEST.z - 1.0, FLOOR), c = fl(CHEST.x + 0.1, CHEST.z); if (m && !m.hide && Math.hypot(m.x - q.x, m.z - q.z) + Math.abs(m.y - q.y) > 0.4) this.g.w.actors.place(m, q.x, q.y, q.z, Math.atan2(c.x - q.x, c.z - q.z)); }
    this.tales.watch('stair', 'red_chest', out(CHEST.x, CHEST.z), words);
  }
  /** From where one sees it. */ shot(b: string) { if (b === 'red_chest') return { p: fl(CHEST.x - 1.4, CHEST.z - 0.72, FLOOR + 1.85), l: fl(CHEST.x + 0.16, CHEST.z + 0.02, FLOOR + 0.62), f: 58 }; if (b === 'red_stone') return { p: fl(LINE[0] + 0.5, LINE[1] + 1.7, 1.5), l: fl(LINE[0], LINE[1], 0.4), f: 40 }; return null; }
  /** The lid falls shut. The hatch waits until he has gone up. */
  private *shut(): Act { const f = this.f; this.lid = 0; f.st_red = 2; f.st_lid = 1; yield 0.75; this.sound('door', CHEST.x, CHEST.z, 0.7); yield 0.3; this.o.fresh(); }
  /** Up the steps with it, out of the dark into the light; and then it hangs over the water. */
  private *up(): Act {
    const g = this.g, w = g.w, S = this.S, f = this.f; if (!S) return; const me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }, T = new Tread(), mate = () => (g.s.ally ? w.actors.by.get(g.s.ally) : undefined), size = () => g.rig.root.scale.y || 1; let dt_ = this.clock(), t = 0;
    /** how high it is on the way up */ const y = (z: number) => -Math.min(12, Math.max(0, Math.ceil((z - R.hatch.z0) / R.run - 1e-6))) * R.rise, soft = (z: number) => -clamp((z - R.hatch.z0) / R.run, 0, 12) * R.rise;
    const walk = (dt: number) => { const z = 20.3 - 1.55 * t, p = fl(HX, z, soft(z)), feet = T.step(dt, p, ON, 0.34, 0.1); for (const o of feet) { const q = F.into(o.p.x, o.p.z)[0] - R.x; o.p.y = Math.max(o.p.y - 0.02, TOP + y(q)); } const h = this.ahead(p, ON, 0.36, 0.22, 1.42 * size()), sway = 0.03 * Math.sin(t * 6); S.carried = [...this.ahead(p, ON, 0.12, 0.24, 1.5 * size() + 0.14 + sway).toArray(), ON - PI / 2 - 0.32, 0.3] as [number, number, number, number, number]; me.as = draw({ p, yaw: ON, h: 0.95, tilt: 0.16, side: -0.05, nod: -0.05, feet, hands: [HANG(1, 0.12 + 0.2 * Math.sin(t * 5)), h] }, size()); g.rope = me; g.pl.place(p.x, p.y + 0.02, p.z, ON); };
    try {
      yield* g.cut(() => { g.ui.letterbox(true); S.chest = this.lid = 1; S.roll = false; const a = mate(); if (a) { const q = fl(HX + 2.3, 13.6); a.hide = false; a.run = 0; w.actors.place(a, q.x, q.y, q.z, TURN + 0.5); } t = 0; T.fresh(); walk(1 / 60); g.cutCam = { p: fl(HX - 1.1, 12.6, 1.3), l: fl(HX, 17.4, -0.8), f: 46, k: 1e3 }; dt_ = this.clock(); }, DARK);
      yield () => { const dt = dt_(); if (!dt) return false; t += dt; me.t += dt; walk(dt); g.cutCam = { p: fl(HX - 1.1, 12.6 - 0.25 * t, 1.3 + 0.06 * t), l: fl(HX, 17.4 - 0.7 * t, -0.8 + 0.62 * t), f: 46, k: 4 }; return g.skip || t > 3.2; };
      const q = five(-55.6, 30.05), face = PI + F.ry, stand = (k: number) => { me.as = draw({ p: q, yaw: face, h: 0.985, tilt: -0.03 - 0.03 * k, nod: -0.5 * k, feet: T.step(1 / 60, q, face, 0.3, 0.05), hands: [HANG(1), HANG(-1)] }, size()); g.rope = me; g.pl.place(q.x, q.y + 0.02, q.z, face); };
      yield* g.cut(() => { S.carried = null; f.st_red = 1; f.st_lid = 0; /* what is hung at night begins its week in the morning */ f.st_redday = g.s.day + +(w.hour > 20); this.hang(); this.banner!.down = 0.02; this.people(true); t = 0; T.fresh(); stand(0.4); const a = mate(), u = five(-54.2, 30.6); if (a) w.actors.place(a, u.x, u.y, u.z, face); g.cutCam = { p: five(-53.5, 33.7, 1.15), l: five(-55.7, 23, 4.3), f: 60, k: 1e3 }; dt_ = this.clock(); }, DARK);
      yield () => { const dt = dt_(); if (!dt) return false; t += dt; me.t += dt; const was = this.banner!.down; this.banner!.down = Math.max(0.02, ease((t - 0.5) / 1.5)); if (was < 0.03 && this.banner!.down >= 0.03) g.au.play('cloth', q.x, q.y + 5, q.z - 8, 1); stand(ease((t - 0.6) / 1)); g.cutCam = { p: five(-53.5 - 0.1 * t, 33.7, 1.15), l: five(-55.7, 23, 4.3), f: 60, k: 6 }; return g.skip || t > 8; };
      this.banner!.down = 1; yield* g.cut(() => { g.rope = null; g.cutCam = null; g.camSnap = 0; g.ui.letterbox(false); g.pl.place(q.x, q.y + 0.05, q.z, face); g.yaw = face + PI; g.pitch = 0.1; }, DARK); this.o.fresh();
    } finally { S.carried = null; g.rope = null; g.cutCam = null; g.ui.letterbox(false); if (this.banner) this.banner.down = 1; }
  }

  // ── what comes of it
  private hang() { this.banner ??= new Banner(this.g.w.sc); }
  /** She has a place at the line now, and her place on the bench is empty; those who pass stand still for a moment, on the first day. Behind her own door nobody answers then. */
  private people(cut = false) {
    const g = this.g, L = this.o.place(), f = this.f, red = this.n('st_red'), A = g.w.actors, p = g.pl.p, h = g.w.hour, day = red === 1 && this.step === 0 && g.s.day >= this.n('st_redday');
    if (deep) { deep.day = red === 1 ? [RED.doors.deep] : WAS[0]!.day; } if (wife) { const o = WAS[1]!; if (day && h > 6 && h < 20.5) { wife.how = 'none'; wife.day = [RED.doors.out]; } else { wife.how = o.how; wife.day = o.day; } }
    if (!L) { this.gone(); return; } if (day !== this.guests) { this.guests = day; L.folk.guests(day ? LOOKERS : null, cut); } else if (day && cut) L.folk.guests(LOOKERS, true);
    const at = !red || h < 6 || h > 20.5 ? '' : red === 1 && (this.step < 7 || h < 12) ? 'line' : 'bench', q = at === 'line' ? five(BY_RED.x, BY_RED.z) : five(HER_BENCH.x, HER_BENCH.z), near = at !== '' && Math.hypot(p.x - q.x, p.z - q.z) < 120, was = this.her, seen = (x: number, z: number) => Math.hypot(p.x - x, p.z - z) < 45; if (was && !A.by.has(HER)) this.her = null;
    if (this.her && (!near || this.herAt !== at) && (cut || !seen(this.her.x, this.her.z))) this.gone(); if (near && !this.her && (cut || !seen(q.x, q.z) || this.herAt === '')) { const a = (this.her = A.extra(HER, HERS, q.x, q.y, q.z, (at === 'line' ? PI : HER_BENCH.yaw) + F.ry)); a.sits = true; a.pose = at === 'line' ? 'haul' : 'sit'; this.herAt = at; if (at === 'line') this.stands(a, 0); if (cut) A.ensure(a); }
    if (this.her?.rig) L.folk.away.add('bl.old2');
  }
  private stands(a: Actor, dt: number) { this.herT += dt; const t = this.herT, yaw = PI + F.ry + 0.16, p = V(a.x, a.y, a.z), b = Math.sin(t * 1.15), feet = [0.1, -0.1].map((s, i) => ({ p: V(p.x + Math.cos(yaw) * s + Math.sin(yaw) * (i ? 0.05 : -0.04), p.y, p.z - Math.sin(yaw) * s + Math.cos(yaw) * (i ? 0.05 : -0.04)), on: true })) as Stand['feet'], c = this.ahead(p, yaw, 0.19, 0, 1.02 * (a.rig?.root.scale.y ?? 1)); a.pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t, as: draw({ p, yaw, h: 0.975, tilt: -0.02 + 0.008 * b, nod: -0.42 + 0.02 * b, look: 0.04 * Math.sin(t * 0.31), feet, hands: [c.clone().add(V(0, 0.02, 0)), c] }, a.rig?.root.scale.y ?? 1) }; a.yaw = yaw; }
  private gone() { if (this.her) { this.g.w.actors.drop(this.her); this.her = null; } this.herAt = ''; this.o.place()?.folk.away.delete('bl.old2'); }
  private speak() {
    const g = this.g, f = this.f, me = this, a = this.her; if (!a) return; const line = this.herAt === 'line', k = this.step, up = f.st_red === 1; g.pl.yaw = Math.atan2(a.x - g.pl.p.x, a.z - g.pl.p.z);
    g.talk(HER, function* () { if (!up) { if (!f.st_redtold) yield RED.kept[0]; yield RED.kept[1]; f.st_redtold = 1; return; } if (k >= 7) { yield RED.brown; return; } if (!f.st_redher) { f.st_redher = 1; yield RED.husband; return; } yield k < 2 ? RED.today(me.n('st_redday')) : RED.less; }, () => { g.cutCam = null; });
    g.cutCam = line ? { p: five(BY_RED.x + 1.9, BY_RED.z + 1.75, 0.95), l: five(BY_RED.x + 0.75, BY_RED.z - 3, 2.35), f: 52, k: 4 } : { p: five(HER_BENCH.x - 2.1, HER_BENCH.z + 1.1, 1.35), l: five(HER_BENCH.x, HER_BENCH.z - 0.1, 0.95), f: 40, k: 4 };
  }
  notes() { const n = this.n('st_rinse'), r = this.n('st_red'), N = RED.notes; if (!n) return []; const brown = r === 1 && this.step >= 7; return [{ title: `"${RED.line}"`, text: [N.found, brown && N.up, r === 2 && N.shut].filter(Boolean).join(' '), done: brown || r === 2 }]; }

  // ── once a picture
  tick(dt: number) {
    const g = this.g, w = g.w, f = this.f, S = this.S ?? null, dry = this.low(); this.T += dt;
    if (S !== this.life) { this.life = S; this.hand = null; this.guests = false; if (S) { /* a place that has just come knows nothing yet */ if (dry && f.st_pipes) { S.pipes.put(String(f.st_pipes).split(' ').map(Number)); if (S.pipes.open) { S.opened(); /* whoever closed the game down there was set on the slabs while the hatch was not there yet */ const [x, y, z] = g.s.pos, p = g.pl.p; if (y < TOP - 1 && y > TOP + FLOOR - 1 && p.y > y + 0.8 && Math.hypot(p.x - x, p.z - z) < 4) g.pl.place(x, y, z, g.pl.yaw); } } S.roll = f.st_red !== 1; S.chest = this.lid = +(f.st_red === 1); this.cut(); } else { this.lines?.removeFromParent(); this.lines = null; } }
    if (S) { if (this.lid !== S.chest) S.chest = clamp(S.chest + (Math.sign(this.lid - S.chest) * dt) / (this.lid ? 1.1 : 0.7)); this.events(S); this.carries(S); if (dry && (this.roar -= dt) < 0 && dt) { this.roar = 0.8; const h = this.here; if (Math.abs(h.x) < 30 && Math.abs(h.z) < 40) { const n = S.pipes.shut.filter(s => !s).length; this.sound('falls', clamp(h.x, -8, 8), -18, 0.05 + 0.05 * n); } } }
    if (this.banner) { const e = g.cutCam?.p ?? g.pl.p; this.banner.tick(this.T, this.step, e); } if (this.her && this.herAt === 'line') this.stands(this.her, dt);
    if (this.begin && g.state === 'play') { const b = this.begin; this.begin = null; b(); } if (this.showing && g.state === 'play' && S) { this.showing = false; this.tales.scene(() => this.opens()); }
    if ((this.slow -= dt) > 0) return; this.slow = 0.3; if (g.state === 'title') return; if (S && f.st_red === 1) this.hang(); else if (!S || g.state === 'play') { this.banner?.drop(); this.banner = null; } if (g.state === 'play' || g.state === 'menu') this.people(); if (!S) return;
    const h = this.here; if (dry) { const k = S.pipes.kept.join(' '); if (k !== f.st_pipes) f.st_pipes = k; if (!f.st_rinse && Math.hypot(h.x - HX, h.z - HZ) < 9 && h.y < 1.5) f.st_rinse = 1; this.colour(); } else if (f.st_pipes) f.st_pipes = '';
    if (f.st_lid && S.dry && !S.inside() && Math.max(Math.abs(h.x - HX) - 1.3, Math.abs(h.z - HZ) - 1.45) > 0.8 && h.y > -0.6) { if (S.shown === 1) this.sound('strain', HX, HZ, 0.6); if (S.close()) f.st_lid = 0; } else if (f.st_lid && !dry) f.st_lid = 0;
  }
  /** The sentence is cut into the stone beside the tubs. */ private cut() { if (typeof document === 'undefined') return; const g = new THREE.Group(), a = fl(LINE[0], LINE[1]); for (const [t, y, h] of [[RED.line, 0.452 + 0.006, 0.17], [RED.sign, 0.36, 0.09]] as const) { const l = letters(1.16, h, [t], 'Zen', 0x2c2723); l.position.set(0, y, t === RED.line ? 0 : 0.13); g.add(l); } g.position.copy(a); g.rotation.y = TURN + PI; g.traverse(o => { o.userData.region = true; }); this.g.w.sc.add(g); this.lines = g; }
  /** What stands above has its colour; then what comes out of the water below it has its own as well. */ private colour() { const sv = this.g.sv; for (const [x, z, r, a, b] of [[-54, 5, 21, -73, 5], [-36, 4, 17, -55, 30.2], [-44, 20, 14, -55, 30.2], [-52, -13, 16, -73, -10]]) { const q = five(x, z), o = five(a, b); if (sv.colour(o.x, o.z) >= 0.7 && sv.colour(q.x, q.z) < 0.7) sv.reveal(q.x, q.z, r); } }
  private events(S: Rinse) { for (const e of S.pipes.events.splice(0)) { if (e.what === 'comes') { const [x, z] = TUB(e.n), q = fl(x, z, 0.8); this.sound('splash', x, z, 0.4); this.g.w.fx.splash(q.x, q.y, q.z, 0.35); } if (e.what === 'again') { this.hand = null; S.taken = 0; } if (e.what === 'loose') this.sound('splash', HX, HZ, 0.8); if (e.what === 'hatch') { this.f.st_rinse = 2; this.showing = true; } } if (S.shown > 0.02 && S.shown < 0.98 !== this.listens) { this.listens = !this.listens; if (this.listens) { this.sound('strain', HX, HZ, 0.8); this.sound('door', HX, HZ, 0.6); } } }
  /** The tub is empty, and the stone in the net has the better of it. */
  private *opens(): Act { const g = this.g, S = this.S; if (!S) return; const dt_ = this.clock(); let t = 0; try { g.ui.letterbox(true); g.cutCam = { p: fl(HX - 4.6, HZ - 5.4, 2.5), l: fl(HX, HZ + 0.6, 0.9), f: 44, k: 1e3 }; yield () => { t += dt_(); return g.skip || t > 5 || (S.shown >= 1 && t > 3.6); }; g.au.play('found'); } finally { g.cutCam = null; g.camSnap = 0; g.ui.letterbox(false); } }
  /** What is in the hands is where the hands are. Whoever swims or climbs with it, or goes away, has it no more. */
  private carries(S: Rinse) {
    const g = this.g, p = g.pl, h = this.here; if (this.hand && (!S.dry || p.mode === 'swim' || p.mode === 'glide' || p.mode === 'climb' || p.mode === 'mount' || g.fight || Math.abs(h.x) > 26 || Math.abs(h.z) > 34 || Math.abs(h.y) > 2.6)) { if (this.hand === 'clay') S.taken = 0; else S.pipes.scoop(this.hand); this.hand = null; grab.w = 0; this.mine = false; }
    const on = this.hand ?? (this.tool ? this.last : null); for (const [k, o] of this.tools) o.visible = k === on; if (!on) { if (this.mine) { grab.w = 0; this.mine = false; } return; } this.last = on; const o = this.tools.get(on) ?? this.make(on); o.visible = true; if (this.tool) { grab.w = 0; this.mine = false; o.position.copy(this.tool.p); o.rotation.set(this.tool.rx, this.tool.ry, 0, 'YXZ'); return; }
    const y = g.rig.root.rotation.y, P = g.rig.root.position, q = this.ahead(trueAt(P.clone()), y, on === 'clay' ? 0.27 : 0.32, on === 'clay' ? 0.17 : 0.2, (on === 'clay' ? 0.84 : 1.0) * (g.rig.root.scale.y || 1)); grab.w = 1; grab.s = -1; grab.look = 0; g.rig.root.updateMatrixWorld(true); const H = trueAt(g.rig.hR.localToWorld(V(0, -0.07, 0))), E = this.miss; /* an arm that is led by its hand stops a little beside it: what is missing is added */ if (this.mine) { E.addScaledVector(q.clone().sub(H), 0.25); E.set(clamp(E.x, -0.3, 0.3), clamp(E.y, -0.45, 0.45), clamp(E.z, -0.3, 0.3)); } else E.set(0, 0, 0); grab.x = q.x + E.x; grab.y = q.y + E.y; grab.z = q.z + E.z; this.mine = true; o.position.copy(H); if (on === 'clay') o.position.add(V(Math.cos(y) * 0.05, 0.1, -Math.sin(y) * 0.05)); o.rotation.set(0.02, y, 0, 'YXZ');
  }
  private mine = false; private miss = V(); private last: Dye | 'clay' = 'clay';
  private make(k: Dye | 'clay') { const g = new Geo(); if (k === 'clay') g.blob(0.155, 0x8a6b52, 0, 0, 0, 0.78, 0.08, 1); else { g.beam([0, 0, -0.12], [0, 0.03, 0.58], 0.035, 0x7a5c40); g.lathe([[0.02, -0.1], [0.09, -0.09], [0.13, -0.02], [0.135, 0.05], [0.115, 0.05], [0.11, 0.02], [0, 0.02]], 10, [0x7a5c40, 0x7a5c40, NEW[k], NEW[k], NEW[k], NEW[k]], 0, 0, 0.7); } const q = g.build(), m = new THREE.Mesh(q, MATS.held); m.add(new THREE.Mesh(ownLine(q), HELD_LINE)); m.renderOrder = m.children[0].renderOrder = 1; m.castShadow = true; m.userData.region = m.children[0].userData.region = true; this.g.w.sc.add(m); this.tools.set(k, m); return m; }

  /** Another save, or the region goes. */
  reset() { this.life = null; this.hand = null; this.tool = null; this.begin = null; this.showing = false; this.gone(); this.guests = false; this.banner?.drop(); this.banner = null; this.lines?.removeFromParent(); this.lines = null; for (const o of this.tools.values()) o.removeFromParent(); this.tools.clear(); if (this.mine) grab.w = 0; this.mine = false; this.slow = 0; }
  drop() { this.reset(); if (deep) deep.day = WAS[0]!.day; if (wife) Object.assign(wife, WAS[1]); delete VOICES[HER]; }
  /** For tools and tests. */ peek() { return { hand: this.hand, her: this.herAt, step: this.step, banner: !!this.banner, lid: this.lid }; }
}
