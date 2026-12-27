// Houses of the delta one can go into: the doors that open, the rooms behind them, and what one can do in there. The rooms themselves are built in src/models/rooms.ts, the words are in src/data/houses.ts.
// A room is built when somebody comes near its door, a little of it in each frame, and the last three are kept. It lies far under its own house, so nothing of the open country has to be put away.
import * as THREE from 'three';
import { clamp, damp, lerp, smooth, wrapAngle } from '../core/math';
import { type Home, HOMES, LINES, TALKED } from '../data/houses';
import { VOICES, type Who } from '../data/cast';
import { TALK } from '../data/story';
import { trueAt } from '../core/origin';
import { U } from '../render/ink';
import { fires } from '../render/smoke';
import type { Col } from '../world/physics';
import { KNOCKS } from '../data/knocks';
import { deepOf, type DoorAt, DOORS, LEAF, plan, planned, type Room, roomOf, thing, type V3 } from '../models/rooms';
import { SEATS } from './seats';
import { type Kit, MATS } from '../models/kit';
import { growing } from '../models/people';
import type { Co, Game } from './game';
import { sit, type View } from './pass';
import type { Act } from './act';
import { abroad, ACTS, soup } from './acts';
import { Lodgers } from './lodgers';
import { Doors, leaves, type Leaves, swing, turn, WIDE } from './doors';
import { grab } from './second';
import { front, stroll } from './stroll';
import { TU } from './tuning';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), KEPT = 3, NEAR = 46;
export type Use = { x: number; y: number; z: number; r: number; label: string; fn: () => void; pri?: number };
type Lamp = { live: boolean; k: number; x: number; y: number; z: number; r: number; d?: number };
/** The same two leaves, seen from inside. */
interface Pair { root: THREE.Group; l: THREE.Object3D; r: THREE.Object3D; L: Leaves; slides: boolean; /** what is drawn of it from far off: one board */ far?: THREE.Object3D }
export interface Live { d: DoorAt; i: number; job: Generator<void, void> | null; room?: Room; kit?: Kit; name: string; stage: THREE.Group; pair: Pair; used: number; bits: Record<string, THREE.Object3D>; lamps: Lamp[]; pane?: THREE.MeshBasicMaterial; sun?: THREE.Mesh; /** what a room remembers while it stands */ n: Record<string, number> }
interface Out { d: DoorAt; L: Leaves; col: Col; /** of a region: its leaves are drawn here, and they slide */ pair?: Pair; /** it stands before a wall that has no hole in it */ flat?: boolean }
/** A house that a region brings along (`Homes.invite`): its sill and which way it looks, how wide and high the opening is, and what the lists of the delta (HOMES, ACTS, SEATS, PLANS) say of one of theirs. */
export interface House { id: string; at: [x: number, y: number, z: number, ry: number]; w: number; h: number; flat?: boolean; /** the wood of its leaves */ tint?: number[]; plan: (k: Kit) => Generator<void, Room>; /** parts with many faces */ heavy?: string[]; home: Home; act: Act; seats?: Record<string, [V3, V3, number]> }

export class Homes {
  /** he is the one who does something: no pencil in his hand, and the picture is of him */ busy = false;
  /** in a corner of a room the eye comes too near to him: 1 is not there at all */ gone = 0;
  /** the front doors, and who answers at them */ doors: Doors; /** who is in a house for an hour or two */ lodgers = new Lodgers(this); says(id: string) { return this.lodgers.says(id); }
  /** the room one is in */ in: Live | null = null; private live = new Map<string, Live>(); private outs: Out[] = []; private dt = 0; private run = 0; private sunT = 0;
  constructor(readonly g: Game) {
    const w = g.w; for (const h of Object.values(HOMES)) this.voice(h);
    this.doors = new Doors(g); for (const d of DOORS) if (planned(d.id)) { this.outs.push({ d, L: this.doors.by.get(d.id)!.L, col: w.ph.add({ x: d.x, z: d.z, y0: d.y, y1: d.y + d.h, hw: d.w / 2, hd: 0.08, s: Math.sin(d.ry), c: Math.cos(d.ry), climb: false, dyn: true, group: 'homes' }) }); }
  }
  private voice(h: Home) { const w = this.g.w; if (h.host && h.talk) { const T = h.talk; VOICES[h.host.id] = { name: h.host.name, pitch: h.host.pitch }; TALK[h.host.id] = c => { c.f.hour = w.hour; c.f.sea_in = w.tide > WET ? 1 : 0; return T(c); }; } }
  /** A region has come, and some of its houses can be entered. What is given back takes them away again. */
  invite(H: House[]): () => void {
    const w = this.g.w, mine = H.map((h): Out => {
      const [x, y, z, ry] = h.at, d: DoorAt = { id: h.id, x, y, z, ry, w: h.w, h: h.h, room: true, seed: 0, place: h.id, panes: [], ridge: [x, y, z], shed: false }, pair = this.pair(h.tint, true); HOMES[h.id] = h.home; ACTS[h.id] = h.act; if (h.seats) SEATS[h.id] = h.seats; if (h.home.shut) KNOCKS[h.id] = { how: 'none', who: '', pitch: 1, day: [h.home.shut] }; plan(h.id, h.plan, h.heavy); this.voice(h.home);
      pair.far = thing(w.t, w.ph, '', [], k => { k.g.box(LEAF.w, LEAF.h, 0.03, h.tint?.[0] ?? 0x6b4636, 0, 0, 0.01); for (const s of [-0.24, 0.24]) k.win.box(0.36 * LEAF.w, 0.42 * LEAF.h, 0.034, 0xffffff, s * LEAF.w, 0.49 * LEAF.h, 0.01); }); pair.root.add(pair.far); pair.root.position.set(x, y, z); pair.root.rotation.y = ry; pair.root.scale.set(h.w / LEAF.w, h.h / LEAF.h, 1); pair.root.name = 'door ' + h.id; w.sc.add(pair.root); return { d, L: pair.L, pair, flat: h.flat, col: w.ph.add({ x, z, y0: y, y1: y + h.h, hw: h.w / 2, hd: 0.08, s: Math.sin(ry), c: Math.cos(ry), climb: false, dyn: true, group: 'homes' }) };
    });
    this.outs.push(...mine);
    return () => { for (const o of mine) { const id = o.d.id, q = this.live.get(id), who = HOMES[id]?.host?.id; if (q) { if (this.in === q) this.part(); this.drop(q); } this.outs.splice(this.outs.indexOf(o), 1); w.ph.remove(o.col); w.sc.remove(o.pair!.root); o.pair!.root.traverse(m => (m as THREE.Mesh).geometry?.dispose()); if (who) { delete VOICES[who]; delete TALK[who]; } if (HOMES[id].shut) delete KNOCKS[id]; delete HOMES[id]; delete ACTS[id]; delete SEATS[id]; plan(id); } };
  }
  private pair(tint?: number[], slides = false): Pair { const { t, ph } = this.g.w, root = new THREE.Group(), l = thing(t, ph, 'leafL', tint), r = thing(t, ph, 'leafR', tint); l.position.set(-LEAF.w / 2, 0, 0.02); r.position.set(LEAF.w / 2, 0, 0.02); root.add(l, r); return { root, l, r, L: leaves(), slides }; }
  /** Two leaves as far open as they are: turned into the house, or pushed apart, each before or into the wall beside it. */
  private set(P: Pair) { if (P.slides) { const s = P.L.a * LEAF.w * 0.46; P.l.position.x = -LEAF.w / 2 - s; P.r.position.x = LEAF.w / 2 + s; } else { P.l.rotation.y = P.L.a * WIDE; P.r.rotation.y = -P.L.a * WIDE * 0.94; } }
  /** From the frame of a room or a house into the world. */
  at(d: DoorAt, x: number, z: number, room = true): [number, number] { const c = Math.cos(d.ry), s = Math.sin(d.ry), q = room ? -2.5 : 0; return [d.x + x * c + (z + q) * s, d.z - x * s + (z + q) * c]; }

  // ── building, a little in each frame
  /** the room he is on his way into: never the one that makes room for another */ private next: Live | null = null;
  /** How deep it lies goes by its number (`deepOf`); one of a region has none. */ private no(d: DoorAt) { return Math.max(0, DOORS.indexOf(d)); }
  private want(d: DoorAt) { let q = this.live.get(d.id); if (!q) { const i = this.no(d), o = this.outs.find(o => o.d === d)?.pair; q = { d, i, job: null, name: 'room/' + d.id, stage: new THREE.Group(), pair: this.pair(undefined, !!o), used: 0, bits: {}, lamps: [], n: {} }; q.job = this.build(q); this.live.set(d.id, q); if (this.live.size > KEPT) { const old = [...this.live.values()].filter(o => o !== q && o !== this.in && o !== this.next).sort((a, b) => a.used - b.used)[0]; if (old) this.drop(old); } } q.used = this.g.w.time; return q; }
  private *build(q: Live): Generator<void, void> {
    const w = this.g.w, { t, ph } = w, room = yield* roomOf(q.d, q.i, t, ph), k = room.kit, it = k.cutting(); let c = it.next(); while (!c.done) { yield; c = it.next(); } yield; const mesh = k.take(c.value); yield;
    const S = q.stage, Y = deepOf(q.i), [X, Z] = this.at(q.d, 0, 0), H = HOMES[q.d.id], P = room.spots, put = (n: string, o: THREE.Object3D, s: [number, number, number, number]) => { o.position.set(s[0], s[1], s[2]); o.rotation.y = s[3]; S.add(o); q.bits[n] = o; }, lit = ACTS[q.d.id].lamp; S.position.set(X, Y, Z); S.rotation.y = q.d.ry; S.visible = false;
    q.pair.root.position.set(0, 0, room.d / 2 + 0.03); S.add(q.pair.root); put('shade', lit?.make?.(this) ?? thing(t, ph, 'lampshade'), P.lamp); yield; q.room = room; yield* ACTS[q.d.id].make(this, q, put); yield* this.lodgers.grow(q);
    // paper with the day behind it, and what comes through it onto the floor
    const g = new THREE.BufferGeometry(), A: number[] = [], C: number[] = []; for (const p of room.panes) { const cs = Math.cos(p.ry), sn = Math.sin(p.ry), at = (x: number, y: number) => A.push(p.at[0] + x * cs, p.at[1] + y, p.at[2] - x * sn), m = 4; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const u = (i + a) / m, v = (j + b) / m, e = 0.80 + 0.2 * Math.min(1, 5 * Math.min(u, 1 - u, v, 1 - v) + 0.2) * (0.86 + 0.14 * v); at((u - 0.5) * p.w, v * p.h); if (p.open) /* the sky, not paper: paler towards the sea */ C.push(0.6 + 0.34 * (1 - v), 0.86 + 0.16 * (1 - v), 1.28 - 0.1 * (1 - v)); else C.push(e, e, e); } }
    { const D2 = room.d / 2; /* the step lying in the light, its edge, the ground, which fades with the way, and pale air: [up, out, colour] */ const B: [number, number, number[]][] = [[0.004, 0.02, [0.36, 0.31, 0.24]], [0.004, 0.40, [0.60, 0.53, 0.40]], [-0.10, 0.41, [0.13, 0.12, 0.10]], [-0.10, 0.55, [0.12, 0.16, 0.07]], [0.30, 0.56, [0.20, 0.24, 0.12]], [0.72, 0.56, [0.36, 0.38, 0.27]], [1.12, 0.56, [0.55, 0.59, 0.55]], [2.2, 0.56, [0.70, 0.80, 0.92]]]; for (let i = 0; i < B.length - 1; i++) for (const [x, j] of [[1.3, 0], [-1.3, 0], [-1.3, 1], [1.3, 0], [-1.3, 1], [1.3, 1]]) { const b = B[i + j]; A.push(x, b[0], D2 + b[1]); C.push(...b[2]); } } // the street behind the open door
    g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); q.pane = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); q.pair.root.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh && (m.material === MATS.lit || m.material === MATS.win)) m.material = q.pane!; }); /* seen from inside the paper of the door is as bright as the day behind it, and dark by night */ S.add(new THREE.Mesh(g, q.pane));
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(room.panes.length * 6 * 21), 3)); f.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(room.panes.length * 6 * 21).fill(1), 3)); q.sun = new THREE.Mesh(f, GLOW()); q.sun.frustumCulled = false; q.sun.renderOrder = 3; S.add(q.sun);
    for (const s of room.fires) { const [x, z] = this.at(q.d, s.x, s.z); const m = fires([{ x, y: Y + s.y, z, s: s.s }], { x: X, z: Z }); m.position.set(0, 0, 0); m.rotation.y = 0; const hold = new THREE.Group(); hold.position.set(0, -Y, 0); hold.rotation.y = 0; hold.add(m); m.name = 'hearth'; const free = new THREE.Group(); free.rotation.y = -q.d.ry; free.add(hold); S.add(free); q.lamps.push({ live: true, k: 1, x, y: Y + 0.9, z, r: 0.5, d: 11 }); } { const [x, z] = this.at(q.d, P.lamp[0] - 0.25 * Math.sign(P.lamp[0]), P.lamp[2]); q.lamps.push({ live: true, k: 0, x, y: Y + 1.25, z, r: 0.35, d: lit?.far ?? 9 }); } yield;
    if (H.host) { const [x, z] = this.at(q.d, P.host[0], P.host[2]), J = w.actors.join('homes/' + q.d.id, [{ id: H.host.id, kind: 'person', sheet: '6,5', at: [x, z, P.host[3] + q.d.ry, Y + P.host[1]], who: { ...H.host, look: { id: H.host.id, ...H.host.look }, at: [x, z, P.host[3] + q.d.ry, Y + P.host[1]] } }]); for (const _ of J) yield; /* they are at home before one comes in, not half a second after */ const a = w.actors.by.get(H.host.id); if (a && !a.rig && !a.rest) { const r = yield* growing(a.who.look); if (!a.rig) a.rest = r; } }
    q.kit = k; w.bring(q.name, k, mesh); w.sc.add(S); w.lamps.push(...q.lamps);
  }
  private drop(q: Live) { const w = this.g.w; this.live.delete(q.d.id); q.job = null; w.sc.remove(q.stage); w.actors.leave('homes/' + q.d.id); for (const l of q.lamps) { const i = w.lamps.indexOf(l); if (i >= 0) w.lamps.splice(i, 1); } q.stage.traverse(o => { (o as THREE.Mesh).geometry?.dispose(); }); q.pane?.dispose(); if (q.kit) { for (const c of q.kit.cols) w.ph.remove(c); w.unbring(q.name, q.kit); } }
  private finish(q: Live) { while (q.job) if (q.job.next().done) q.job = null; }

  // ── through the door
  *walk(to: [number, number], v: number, face?: number, y = this.in ? deepOf(this.in.i) : this.g.pl.p.y, by: [number, number][] = []): Co { yield stroll(this.g, [...by, to], y, v, face, () => this.dt, v => { this.run = v; }); }
  /** The left hand flat on the wood, and with it as far as the arm goes: from the street on the left leaf, which gives way; from inside on the one that comes towards him. */
  private *open(L: Leaves, d: DoorAt, room: boolean, z: number, y: number, slides = false): Co {
    const e = room ? 1 : -1, W = room ? LEAF.w : d.w, h = room ? 1 : d.h / LEAF.h; let t = 0, u = -1; this.hold = () => { t += this.dt; const a = slides ? 0 : L.a * WIDE * (room ? 0.94 : 1), r = 0.44 * W / LEAF.w, x = e * (W / 2 - r * Math.cos(a) + (slides ? Math.min(L.a, 0.5) * W * 0.46 : 0)) + (room ? 1 : 1) * Math.sin(a) * 0.036, q = z + (room ? 0 : 0.02) - r * Math.sin(a) - e * Math.cos(a) * 0.036, [X, Z] = this.at(d, x, q, room); this.doors.touch(smooth(0, 1, clamp(t / 0.17)) * (u < 0 ? 1 : 1 - smooth(0, 1, clamp((t - u - 0.16) / 0.2))), X, y + 1.06 * h, Z, t <= this.dt * 1.5); };
    yield () => t > 0.4; this.g.au.play('door'); swing(L, 1, 0.55); u = t; yield () => t - u > 0.27;
  }
  private hold: (() => void) | null = null;
  private *dark(f: () => void): Co { const F = this.g.ui.fade.style; F.transition = 'opacity .14s linear'; this.g.fade(1, '#2a1d14'); yield 0.15; f(); yield () => true; this.g.fade(0, '#2a1d14'); }
  enter(o: Out) {
    const g = this.g, p = g.pl, d = o.d, q = this.want(d), me = this; this.next = q; g.state = 'cine'; g.dismount(); g.w.fx.clear(); this.known(d);
    g.run((function* (): Co {
      me.eye = { yaw: d.ry, pitch: -0.16 }; const s0 = me.at(d, 0.04, 0.5, false); yield* me.walk(s0, 2.4, d.ry + Math.PI, d.y, front(me.doors.from(d, p.p.x, p.p.z), [0.04, 0.5]).slice(0, -1).map(q => me.at(d, q[0], q[1], false))); yield* me.open(o.L, d, false, 0, d.y, !!o.pair); o.col.y0 = -900; o.col.y1 = -899; me.finish(q); yield* me.walk(me.at(d, 0, o.flat ? 0.3 : -0.35, false), 2.5, undefined, d.y);
      yield* me.dark(() => { me.hold = null; grab.w = 0; me.arrive(q); const [x, z] = me.at(d, 0, q.room!.d / 2 - 0.85); p.place(x, deepOf(q.i) + 0.02, z, d.ry + Math.PI); /* the eye comes round from beside him: behind him is the wall */ const s = me.side(q); g.yaw = d.ry + s * TU.inFrom; g.pitch = -0.16; g.camSnap = 0; me.eye = { yaw: d.ry + s * TU.inTo, pitch: -0.2 }; q.pair.L.a = 1; swing(q.pair.L, 0, 0.62); o.L.a = o.L.to = 0; o.L.t = 1; if (o.pair) me.set(o.pair); o.col.y0 = d.y; o.col.y1 = d.y + d.h; });
      yield* me.walk(me.at(d, 0, q.room!.d / 2 - 2.05), 2.2); me.eye = null; g.au.play('latch'); g.ui.fade.style.transition = ''; g.state = 'play'; g.inp.flush(); g.save(true); if (g.s.flags.open && !g.s.flags.button_waits) { g.s.flags.button_waits = 1; g.ui.hint(LINES.button, 5); }
    })());
  }
  leave() {
    const g = this.g, p = g.pl, q = this.in!, d = q.d, me = this, o = this.outs.find(o => o.d === d)!, Z = q.room!.d / 2; g.state = 'cine'; g.seated = false;
    g.run((function* (): Co {
      me.eye = { yaw: d.ry + Math.PI, pitch: -0.14 }; yield* me.walk(me.at(d, -0.04, Z - 0.47), 2.4, d.ry); yield* me.open(q.pair.L, d, true, Z + 0.03, deepOf(q.i), q.pair.slides); yield* me.walk(me.at(d, 0, Z - 0.36), 2.4);
      yield* me.dark(() => { me.hold = null; grab.w = 0; me.part(); o.L.a = 1; swing(o.L, 0, 0.7); q.pair.L.a = q.pair.L.to = 0; q.pair.L.t = 1; const [x, z] = me.at(d, 0, 0.42, false); p.place(x, g.w.ph.ground(x, z, d.y + 0.5, 0.6).y + 0.02, z, d.ry); g.yaw = d.ry + Math.PI; g.pitch = -0.12; g.camSnap = 0; me.eye = null; });
      yield* me.walk(me.at(d, 0, 1.7, false), 2.5, undefined, d.y); g.au.play('latch'); g.ui.fade.style.transition = ''; g.state = 'play'; g.inp.flush(); g.save(true);
    })());
  }
  private eye: { yaw: number; pitch: number } | null = null;
  /** On which side of him the eye has more room while he walks in: 1 or -1. A post or a hanging cloth may stand in the way on one. */
  private side(q: Live) { const g = this.g, a = TU.inFrom, b = TU.inTo, of = (s: number) => Math.min(...[[0.85, a], [1.45, (a + b) / 2], [2.05, b]].map(([back, y]) => { const [x, z] = this.at(q.d, 0, q.room!.d / 2 - back), yaw = q.d.ry + s * y, p = -0.18, v = new THREE.Vector3(Math.sin(yaw) * Math.cos(p), -Math.sin(p), Math.cos(yaw) * Math.cos(p)); return g.room({ x, y: deepOf(q.i), z }, TU.camHeight, yaw, v, g.dist * 0.7, new THREE.Vector3()); })); return of(-1) > of(1) + 0.25 ? -1 : 1; }
  /** A room lies under its own house, and is as white as the paper where nobody has been yet: whoever goes in has been there. */
  private known(d: DoorAt) { const [x, z] = this.at(d, 0, 0); if (this.g.s.flags.begun) this.g.sv.reveal(x, z, 9.5, 1); }
  /** Inside: nothing of the open country is drawn any more, and whoever is along stands where he is in nobody's way. */
  private arrive(q: Live) { const g = this.g, w = g.w; this.in = q; this.next = null; q.used = w.time; w.ph.indoor = true; w.inside = q.name; this.known(q.d); q.stage.visible = true; this.sunT = 0; w.relight(); const h = HOMES[q.d.id].host, home = h && w.actors.by.get(h.id); if (home) w.actors.ensure(home); const a = g.s.ally ? w.actors.by.get(g.s.ally) : null, s = q.room!.spots.ally; if (a) { const [x, z] = this.at(q.d, s[0], s[2]); w.actors.place(a, x, deepOf(q.i), z, s[3] + q.d.ry); a.hide = false; a.tx = x; a.tz = z; a.run = 0; } }
  private part() { const g = this.g, q = this.in!; U.uPaneC.value.w = 0; q.stage.visible = false; this.in = null; g.w.inside = ''; g.w.ph.indoor = false; g.w.relight(); if (g.s.ally) { const a = g.w.actors.by.get(g.s.ally); if (a) a.hide = true; } }

  // ── each frame, after the world has moved and before anybody is drawn
  tick(dt: number) {
    const g = this.g, w = g.w, p = g.pl.p; this.dt = dt; this.doors.tick(dt); if (g.state === 'title') { if (this.in) this.part(); this.lodgers.clear(); if (this.said.size) this.hush(); /* what stood in a room belongs to the atlas that is being put away */ for (const q of [...this.live.values()]) this.drop(q); return; }
    if (this.in && !w.ph.indoor) this.part(); // somebody was carried off: to a fire, into a chapter, home
    if (!this.in && w.ph.indoor) for (const o of this.outs) { const [x, z] = this.at(o.d, 0, 0), y = deepOf(this.no(o.d)); if (Math.hypot(x - p.x, z - p.z) < 7 && Math.abs(p.y - y) < 5) { const q = this.want(o.d); this.finish(q); this.arrive(q); g.pl.place(p.x, y + 0.02, p.z, g.pl.yaw); } }
    let near: Out | null = null, nd = NEAR; for (const o of this.outs) { const D = Math.hypot(o.d.x - p.x, o.d.z - p.z); if (!this.in && D < nd) { nd = D; near = o; } }
    if (near) this.want(near.d); if (g.state === 'play' || g.state === 'talk') for (const q of this.live.values()) if (q.job) { const t = performance.now(); while (q.job && performance.now() - t < 2) if (q.job.next().done) q.job = null; break; }
    for (const o of this.outs) if (o.pair) { if (turn(o.L, dt)) this.set(o.pair); const D = Math.hypot(o.d.x - p.x, o.d.z - p.z), P = o.pair; P.root.visible = !w.ph.indoor && D < 120; if (P.far) { P.far.visible = D > 38; P.l.visible = P.r.visible = !P.far.visible; } }
    if (this.run) { g.pl.speed = this.run; } this.hold?.(); this.doors.late(); if (this.eye) { g.yaw += wrapAngle(this.eye.yaw - g.yaw) * Math.min(1, dt * 4); g.pitch = damp(g.pitch, this.eye.pitch, 4, dt); }
    { // all there from 0.85 m, not there at all under 0.7: it is a switch, the dots are only the tenth of a second between. In a talk or a sitting view nobody stands between the eye and the one who speaks
      const c = trueAt(TMPV.copy(w.cam.position)), set = !!g.cutCam || g.state === 'talk'; let n = 0; if (this.in) { if (Math.hypot(c.x - p.x, c.y - p.y - 1.45, c.z - p.z) < (this.gone > 0.5 ? 0.85 : 0.7)) n = 1; const a = w.actors.by.get(g.talkId ?? ''), l = a && !a.hide ? { x: a.x, y: a.y + 1.3, z: a.z } : g.cutCam ? trueAt(TMPW.copy(g.cutCam.l)) : null; if (set && l && !this.busy) { const dx = l.x - c.x, dz = l.z - c.z, L = dx * dx + dz * dz || 1, k = ((p.x - c.x) * dx + (p.z - c.z) * dz) / L; if (k > 0 && k < 0.94 && Math.hypot(c.x + dx * k - p.x, c.z + dz * k - p.z) < 0.42 && c.y + (l.y - c.y) * k < p.y + 1.85) n = 1; } }
      this.gone = set && n ? 1 : n > this.gone ? Math.min(n, this.gone + dt * 10) : Math.max(n, this.gone - dt * 10); if (g.rig.u.uGone) g.rig.u.uGone.value = this.gone; if (this.gone > 0.3) g.rig.hull.visible = false; else if (this.in) g.rig.hull.visible = true; }
    this.lodgers.tick(dt); this.watch(dt); g.inp.mute = this.in && g.state === 'play' ? (g.pl.mode === 'air' ? CALM_AIR : CALM) : NONE; if (this.in) this.room(this.in, dt); else this.talked(); abroad(this, dt);
  }
  /** Is somebody at home there, just now? */
  home(id: string) { const o = HOMES[id].host, h = this.g.w.hour; return !!o && (!o.hours || (h >= o.hours[0] && h < o.hours[1])); }
  /** What was done in a house is talked about in the street, once, by somebody who can know it. */
  private said = new Map<string, [Who, string[] | undefined, number]>();
  private talked() {
    const g = this.g, f = g.s.flags, now = (q: (typeof TALKED)[number]) => Number(f[q.flag] ?? 0) >= q.from && !(q.hours && this.now - Number(f[q.hours] ?? 0) < 10), first = new Map<string, number>(); TALKED.forEach((q, i) => { if (!first.has(q.who) && now(q)) first.set(q.who, i); }); for (const id of this.said.keys()) if (!first.has(id)) /* another atlas */ { this.hush(); break; }
    for (const [who, i] of first) { const was = this.said.get(who); if (was?.[2] === i) continue; const a = g.w.actors.by.get(who); if (!a) continue; const own = was ? was[1] : a.who.bark, q = TALKED[i]; this.said.set(who, [a.who, own, i]); a.who = { ...a.who, bark: [...(typeof q.lines === 'function' ? q.lines(f) : q.lines), ...(own ?? []).slice(0, 1)] }; }
  }
  private hush() { for (const [id, [, own]] of this.said) { const a = this.g.w.actors.by.get(id); if (a) a.who = { ...a.who, bark: own }; } this.said.clear(); }
  /** Hours since the story began. */
  get now() { return this.g.s.day * 24 + this.g.w.hour; }
  private room(q: Live, dt: number) {
    const g = this.g, w = g.w, f = g.s.flags, B = q.bits, t = w.time, night = U.uNight.value as number, h = w.hour, /* the gold of the evening, and half as much of it in the morning */ low = smooth(16.6, 18.3, h) * (1 - smooth(19.3, 20.2, h)) + 0.5 * smooth(5.4, 6, h) * (1 - smooth(7, 8.4, h)), lit = f['lamp_' + q.d.id] !== 0 && (f['lamp_' + q.d.id] === 1 || w.hour > 17.5 || w.hour < 6.5); turn(q.pair.L, dt); this.set(q.pair);
    const c = q.pane!.color; c.setRGB(1.28, 1.22, 1.06).lerp(TMP.setRGB(1.9, 0.82, 0.22), low).lerp(TMP.setRGB(0.10, 0.14, 0.25), smooth(0.05, 0.8, night)); B.shade.visible = lit; q.lamps[q.lamps.length - 1].k = damp(q.lamps[q.lamps.length - 1].k, lit ? 1.25 : 0, 6, dt); if (q.room!.fires.length) q.lamps[0].k = 0.62 + 0.75 * Math.max(night, low) + 0.05 * Math.sin(t * 9) + 0.04 * Math.sin(t * 13.7);
    { const o = HOMES[q.d.id].host, a = o && w.actors.by.get(o.id); if (a) a.hide = !this.home(q.d.id) && g.talkId !== o!.id; }
    if ((this.sunT -= dt) < 0) { this.sunT = 0.5; this.light(q, 1 - smooth(0.0, 0.5, night), low); this.panes(q, low, night); }
    ACTS[q.d.id].tick(this, q, dt, night, low); const P = q.room!.spots;
    const a = g.s.ally ? w.actors.by.get(g.s.ally) : null; if (a && g.state !== 'cine') { const [x, z] = this.at(q.d, P.ally[0], P.ally[2]); a.tx = x; a.tz = z; a.run = Math.hypot(x - a.x, z - a.z) > 0.4 ? 1.8 : 0.01; }
    if (Math.random() < dt * 5 && night < 0.3) { const p = q.room!.panes[Math.floor(Math.random() * q.room!.panes.length)], r = 0.6 + Math.random() * 1.6, [x, z] = this.at(q.d, p.at[0] + Math.sin(p.ry) * r + (Math.random() - 0.5) * 1.2, p.at[2] + Math.cos(p.ry) * r + (Math.random() - 0.5) * 1.2); w.fx.puff(x, deepOf(q.i) + 0.8 + Math.random() * 1.2, z, 1, 0xf6e6b8, { v: 0.05, up: 0.02, s: 0.012, g: 0, life: 4, glow: true }); }
  }
  /** What the walls and the floor get from the paper (`PANES`, ink.ts): white and a little cool by day, gold in the evening, by night only the moon. */
  private panes(q: Live, low: number, night: number) {
    const R = q.room!, Y = deepOf(q.i), at = U.uPaneAt.at, N = U.uPaneN.value, big = R.panes.slice().sort((a, b) => b.w * b.h - a.w * a.h); for (let i = 0; i < 5; i++) { const p = big[i]; if (!p) { N[i].w = 0; continue; } const [x, z] = this.at(q.d, p.at[0], p.at[2]), a = p.ry + q.d.ry; at[i].set(x, Y + p.at[1] + p.h / 2, z, p.h / 2); N[i].set(Math.sin(a), 0, Math.cos(a), p.w / 2); }
    const c = TMP.setRGB(1.0, 1.0, 1.02).lerp(LOW, low).lerp(MOON, smooth(0.05, 0.8, night)); U.uPaneC.value.set(c.r, c.g, c.b, 1 - 0.45 * smooth(0.05, 0.8, night)); U.uPaneY.value.set(Y, R.h);
  }
  /** Where the sun comes through a window it lies on the floor, cut into panes by the bars; low light reaches far in, but never up the other wall. */
  private light(q: Live, day: number, low: number) {
    const m = q.sun!, A = m.geometry.attributes.position as THREE.BufferAttribute, C = m.geometry.attributes.color as THREE.BufferAttribute, d = U.uSunDir.value as THREE.Vector3, c = Math.cos(q.d.ry), s = Math.sin(q.d.ry), lx = d.x * c - d.z * s, lz = d.x * s + d.z * c, ly = Math.max(d.y, 0.05), R = q.room!; let n = 0;
    for (const p of R.panes) { const nx = -Math.sin(p.ry), nz = -Math.cos(p.ry) /* out of the window */, f = lx * nx + lz * nz; if (f < 0.12 || day < 0.1) continue; const k = 1 / Math.max(ly, f * 0.62) /* metres along for each metre down */, cs = Math.cos(p.ry), sn = Math.sin(p.ry), at = (u: number, v: number) => { const y = p.at[1] + v * p.h, x = clamp(p.at[0] + (u - 0.5) * p.w * cs - lx * k * y, -R.w / 2 + 0.05, R.w / 2 - 0.05), z = clamp(p.at[2] - (u - 0.5) * p.w * sn - lz * k * y, -R.d / 2 + 0.05, R.d / 2 - 0.05); C.setX(n, 1); C.setY(n, 1); C.setZ(n, 1); A.setXYZ(n++, x, 0.012, z); };
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const u0 = (i + 0.06) / 3, u1 = (i + 0.94) / 3, v0 = (j + 0.05) / 2, v1 = (j + 0.95) / 2; for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v0], [u1, v1], [u0, v1]]) at(u, v); }
      for (let i = 0; i < 3; i++) { /* and hangs in the air on the way there */ const u = (i + 0.5) / 3, n0 = n; for (const [v, on] of [[0, 1], [1, 1], [1, 0], [0, 1], [1, 0], [0, 0]]) { at(u, v); const e = on ? 0.16 : 0.10; C.setXYZ(n - 1, e, e, e); if (on) A.setXYZ(n - 1, p.at[0] + (u - 0.5) * p.w * cs, p.at[1] + v * p.h, p.at[2] - (u - 0.5) * p.w * sn); } if (n === n0) break; } }
    m.geometry.setDrawRange(0, n); A.needsUpdate = C.needsUpdate = true; m.visible = n > 0; (m.material as THREE.MeshBasicMaterial).color.setRGB(2.1, 1.7, 1.05).lerp(TMP.setRGB(2.5, 1.15, 0.45), low);
  }
  // ── what is in reach
  uses(L: Use[]) {
    const g = this.g, p = g.pl.p, f = g.s.flags;
    if (!this.in) {
      if (g.chapter || g.fight) return; // a door would take the place of what is being told, and nobody would ever end it
      for (const o of this.outs) { const [x, z] = this.at(o.d, 0, 0.6, false); if (Math.hypot(x - p.x, z - p.z) < 2.2 && Math.abs(p.y - o.d.y) < 1.2) { const H = HOMES[o.d.id], shut = !!H.shut && !this.home(o.d.id); L.push({ x, y: o.d.y, z, r: 1.9, label: shut ? 'Knock' : H.label, fn: () => (shut ? this.doors.shut(o.d) : this.enter(o)), pri: 1 }); } }
      this.doors.use(L); soup(this, L); return;
    }
    const q = this.in, P = q.room!.spots, Y = deepOf(q.i), put = (k: string, r: number, label: string, fn: () => void, pri = 0) => { const s = P[k], [x, z] = this.at(q.d, s[0], s[2]); L.push({ x, y: Y, z, r, label, fn, pri }); };
    { const [x, z] = this.at(q.d, 0, q.room!.d / 2 - 0.6); L.push({ x, y: Y, z, r: 1.5, label: 'Go outside', fn: () => this.leave() }); }
    ACTS[q.d.id].uses(this, q, put);
    const lit = q.bits.shade.visible; put('lampat', 1.2, lit ? 'Put out the lamp' : 'Light the lamp', () => { f['lamp_' + q.d.id] = lit ? 0 : 1; g.au.play('tick'); });
  }
  /** Every place in a room where he stays while something is said (tools/world/seats.mjs). */ seats(q: Live) { return Object.keys(q.room!.spots).filter(k => /^(hearth|table|bed1?|stones|cloth|edge|there|warm|seat|top|bow)$/.test(k) && !(k === 'stones' && q.d.id === 'tide')); }
  sitAt(q: Live, k: string) { const s = q.room!.spots[k], [x, z] = this.at(q.d, s[0], s[2]), v = SEATS[q.d.id]?.[k]; this.g.pl.place(x, deepOf(q.i) + 0.05, z, s[3] + q.d.ry); this.sat = v ? { x, z, p: this.point(q, v[0]), l: this.point(q, v[1]), f: v[2], on: false, turn: 0, yaw: 0, pitch: 0 } : null; }
  private point(q: Live, s: V3) { const [x, z] = this.at(q.d, s[0], s[2]); return V(x, deepOf(q.i) + s[1], z); }
  /** The view of the place where he sits: it holds from the first word on, until he takes a step or the player turns the picture. */ sat: { x: number; z: number; p: THREE.Vector3; l: THREE.Vector3; f: number; on: boolean; turn: number; yaw: number; pitch: number } | null = null;
  private watch(dt: number) {
    const g = this.g, s = this.sat; if (!s) return; const p = g.pl.p, talk = g.state === 'talk' && g.talkId === 'you'; if (g.state === 'cine') { if (s.on) { s.on = false; if (g.cutCam?.p === s.p) g.cutCam = null; } return; }
    if (g.state === 'play' && s.on) s.turn = Math.max(0, s.turn - dt * 0.4) + Math.abs(wrapAngle(g.yaw - s.yaw)) + Math.abs(g.pitch - s.pitch); s.yaw = g.yaw; s.pitch = g.pitch; if (Math.hypot(p.x - s.x, p.z - s.z) > 0.6 || !(talk || (g.seated && g.state === 'play')) || s.turn > 0.35) { if (s.on && g.cutCam?.p === s.p) { g.cutCam = null; g.camSnap = 0.6; g.yaw = Math.atan2(s.p.x - p.x, s.p.z - p.z); g.pitch = -0.1; } this.sat = null; return; }
    g.cutCam = { p: s.p, l: s.l, f: s.f, k: s.on ? 60 : 1e3, own: true }; if (!s.on) g.ui.optsLeft((p.x - s.p.x) * (s.p.z - s.l.z) - (p.z - s.p.z) * (s.p.x - s.l.x) > 0); s.on = true;
  }
  private hours(k: string): [string, number][] { const h = this.g.w.hour; return k.startsWith('bed') ? [['Sleep until morning.', 6.8], ['Sleep until dusk.', 19.4]] : [[h > 5 && h < 16.5 ? 'Stay until evening.' : 'Stay until morning.', h > 5 && h < 16.5 ? 19 : 7.2]]; }
  /** The room as one sees it while time goes by. */
  seen(q: Live) { const [a, b, c, d] = q.room!.view!, at = (s: V3) => this.point(q, s); return (): [View, View] => [{ p: at(a), l: at(b), f: 54 }, { p: at(c), l: at(d), f: 52 }]; }
  /** Time goes by here as it does at a fire, and one sees it in the windows. */
  wait(q: Live, k: string, no: string, first?: string, o: [string, number][] = this.hours(k), then?: () => void, /** what is said is said lying down: the picture is what one sees from the pillow */ pillow?: [V3, V3, number]) {
    const g = this.g, me = this, lie = k.startsWith('bed'); this.sitAt(q, k); if (!lie) g.seated = true; const stood = this.sat; if (pillow && stood) { this.sat = { ...stood, p: this.point(q, pillow[0]), l: this.point(q, pillow[1]), f: pillow[2] }; g.hidePl = true; }
    let to = -1; g.talk('you', function* () { if (!lie) g.seated = true; if (first) yield first; const i = (yield [...o.map(q => q[0]), no]) as number; if (i < o.length) to = o[i][1]; }, () => {
      if (pillow) g.hidePl = false; if (to < 0) { g.seated = !lie; return; } const s = q.room!.spots[k], [x, z] = me.at(q.d, s[0], s[2]), Y = deepOf(q.i), view = me.seen(q);
      g.state = 'cine'; g.run((function* (): Co { if (lie) g.hidePl = true; yield* sit(g, { to, at: { x, z, y: Y + 0.05, yaw: s[3] + q.d.ry, view } }); g.hidePl = false; g.state = 'play'; g.inp.flush(); then?.(); g.save(); })());
    });
  }
}
/** Light laid over what is there: it brightens the boards and leaves their lines alone, and it never touches the alpha that tells the pen what a pixel is. */
export const GLOW = () => new THREE.MeshBasicMaterial({ fog: false, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexColors: true, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
/** From this height of the sea on there is water under the houses on legs. */
export const WET = -0.15;
const LOW = new THREE.Color().setRGB(1.24, 0.80, 0.46), MOON = new THREE.Color().setRGB(0.62, 0.78, 1.12);
const NONE: ReadonlySet<string> = new Set(), CALM: ReadonlySet<string> = new Set(['strike', 'rise', 'ally', 'mount']), CALM_AIR: ReadonlySet<string> = new Set([...CALM, 'jump']), TMP = new THREE.Color(), TMPV = new THREE.Vector3(), TMPW = new THREE.Vector3();
