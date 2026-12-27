import * as THREE from 'three';
import { toScreen } from '../../../core/origin';
import type { Actor } from '../../../game/actors';
import type { Co, Game } from '../../../game/game';
import { Hand, type Curve } from '../../../game/ladle';
import { sit } from '../../../game/pass';
import type { Tales } from '../../../game/tales';
import { direct } from '../../../models/face';
import { between } from '../../../models/moves';
import type { Pull } from '../../../models/pull';
import { Steam } from '../../../render/smoke';
import type { TwelfthLife } from '../places';
import { FRAMES } from '../places/plan';
import { atGlow, byTrough, DOOR, glowAt, REST, RICKS, SINK, TROUGH, TW } from '../places/twelve';
import { said as has, type SC } from '../story/base';
import { HAY as W, stalk } from '../story/hay';
import { beats as TOP } from '../story/top';
import { Hourbell } from './bellsound';
import { ease, V } from './bellway';
import { draw, type Foot3, type Stand, Tread } from './carry';
import { gorge } from './far';
import { HAND, Handful } from './handful';
import { bare, counts, Ladle, lifts, stands, thumb, tips, under, walks, type Held } from './ladle';
import { cut } from './small';
import type { Spot } from './where';
/** The Twelfth as it is played: the weirs that stop on the way over the Lip, noon, a rick that was brought in too green, a hand of water carried to it three times, the bell, and at night the hole. The rule of the water is in game/ladle.ts, how it looks in handful.ts, the words in story/hay.ts, the numbers of the meadow in places/twelve.ts. Everything is told in the frame of the Twelfth.
 * In a save: `st_lip` the way over the Lip is done; `st_ladle` 1 she has seen the smoke, 2 the rick is out; `st_hand` how often he has lifted water; `st_glow` which of the three places are out (1, 2, 4); `st_d_rick` the day of it; `st_ch4` the day the chapter ended. */
type P3 = THREE.Vector3; type P2 = readonly [number, number]; type Put = (q: Spot, r: number, label: string, fn: () => void, pri?: number) => void;
const F = FRAMES[11], G = TW.g, PI = Math.PI, EDA = 'stair.eda', DARK = '#1d1820';
const at = (x: number, z: number, y: number = G): P3 => { const [a, b] = F.out(x, z); return V(a, y, b); }, spot = (x: number, z: number, yaw = 0, y: number = G): Spot => { const [a, b] = F.out(x, z); return [a, b, yaw + F.ry, y]; };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, t: number) => a + (b - a) * t, wrap = (a: number) => a - 2 * PI * Math.round(a / (2 * PI)), plain = (t: string) => t.replace(/^@\w+ /, '').replace(/[*]?~\S /g, ''), secs = (t: string) => 1.4 + plain(t).length * 0.05;
/** Where he fills it, on the side of the wall, and which way he looks; where she stands, across from him; and her place at the last of the three. */
export const HERE = [...byTrough(0, 0.95), PI + TROUGH.ry] as [number, number, number], HERS = (() => { const [x, z] = byTrough(-0.6, -0.82); return [x, z, Math.atan2(HERE[0] - x, HERE[1] - z)] as [number, number, number]; })(), /** and one step nearer, to hold her hand under it */ NEAR = (() => { const [x, z] = byTrough(-0.5, -0.66), [a, b] = byTrough(-0.07, -0.06); return [x, z, Math.atan2(a - x, b - z)] as [number, number, number]; })(), LAST = (() => { const [x, z] = atGlow(2, 2.5), [a, b, y] = atGlow(2), s = 1.0; return [x + s * Math.cos(y), z - s * Math.sin(y), Math.atan2(a - x - s * Math.cos(y), b - z + s * Math.sin(y))] as [number, number, number]; })();
const DOORWAY: [number, number, number] = [-118.67, 56.67, 1.45];
/** From her door to the trough, by the mown path: down her stair, round the hole, under the jetty. */
export const WAY: P2[] = [[-117.8, 52.3], [-116.6, DOOR.stair.z], [-101.2, DOOR.stair.z], [-98.6, 49], [-90, 41], [-76, 28], [-58, 14], [-38, 6.4], [-18, 7.6], [-6.4, 13], [-5.4, 23], [-2.4, 33], [-3.6, 47], [-3.2, 56], [3, 61.4], [11, 60.6], [HERS[0], HERS[1]]];
const NIGHT = (h: number) => h >= 20.8 || h < 4.6, NOON = (h: number) => h >= 10.8 && h < 14.5;
/** The three weirs one hears below the Lip, each a voice of its own. */
class Weirs {
  private L: { g: GainNode; n: AudioBufferSourceNode }[]; constructor(private c: AudioContext, out: AudioNode, noise: AudioBuffer) { this.L = ([['lowpass', 260, 0.5, 0.42], ['bandpass', 620, 0.6, 0.8], ['bandpass', 1500, 0.5, 1]] as const).map(([type, f, q, rate], i) => { const n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); n.buffer = noise; n.loop = true; n.playbackRate.value = rate; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; n.connect(b).connect(g).connect(out); n.start(0, i * 0.61); return { g, n }; }); }
  set(i: number, v: number, slow: number) { this.L[i].g.gain.setTargetAtTime(v, this.c.currentTime, slow); } stop() { for (const { g, n } of this.L) { g.gain.setTargetAtTime(0, this.c.currentTime, 0.2); n.stop(this.c.currentTime + 1.2); } }
}
/** From where he is seen at the trough, told from where he stands (to his left, ahead, up): the eye, and what it looks at; while the ladle is down, and with the water up. */
export const EYE = { far: [[1.35, -1.2, 1.95], [-0.25, 1.5, 0.95]], near: [[1.12, -0.78, 1.72], [-0.2, 1.5, 1.06]], f: [46, 41] };
const LOUD = [0.34, 0.15, 0.085], STOPS = [81.6, 79.2, 76.8];
type Mode = '' | 'trough' | 'carry' | 'tip' | 'bell';
/** What a companion does at the rick: something small, and right. */
const MATE: Record<string, (o: { p: P3; yaw: number; l: P3; f: P3; size: number; t: number; y: number }) => Partial<Stand>> = {
  /** she lays hay aside, a handful at a time */ dao: ({ p, l, f, size, t, y }) => { const k = 0.5 - 0.5 * Math.cos(t * 1.5), h = (s: number) => p.clone().addScaledVector(f, mix(0.62, 0.42, k)).addScaledVector(l, s * 0.13 + 0.42 * k).setY(p.y + Math.min(y, 1.05) * size - 0.12 * k); return { h: 0.95, tilt: 0.3 - 0.08 * k, nod: 0.22, twist: 0.35 * k, hands: [h(1), h(-1)] }; },
  /** he holds his hand over it, and moves it to where it is hottest */ tavik: ({ p, l, f, size, t, y }) => ({ h: 0.98, tilt: 0.12, nod: 0.18, hands: [{ at: [0.16, -0.93, 0.08], el: [0.8, -0.3, -0.6], fist: 0.4 }, { at: [0, 0, 0], to: (() => { const v = p.clone().addScaledVector(f, 0.62).addScaledVector(l, -0.14 + 0.1 * Math.sin(t * 0.8)).setY(p.y + y * size * 0.95 + 0.06 * Math.sin(t * 1.1)).sub(p); return [v.dot(l) / size, v.y / size, v.dot(f) / size] as [number, number, number]; })(), el: [-0.8, -0.7, -0.3], fist: 0, f: [0.1, 0.25, 0.95], p: [0.1, -0.5, 0.86] }] }),
  /** he keeps the smoke off with his sleeve */ hanzei: ({ t }) => ({ h: 0.985, tilt: 0.05, nod: 0.05, look: -0.25, hands: [{ at: [0.16, -0.93, 0.08], el: [0.8, -0.3, -0.6], fist: 0.4 }, { at: [0.36 + 0.05 * Math.sin(t * 2.1), 0.22, 0.42], el: [-0.9, 0.25, 0.3], fist: 0.2, f: [0.95, 0.15, 0.1], p: [0, -0.1, 0.99] }] }),
  /** all the way! */ wick: ({ t }) => { const k = Math.max(0, Math.sin(t * 1.7)), h = (s: number) => ({ at: [s * 0.2, mix(-0.3, 0.85, k), 0.4] as [number, number, number], el: [s, -0.4, 0.1] as [number, number, number], fist: 0.1, f: [-s * 0.1, 0.8, 0.5] as [number, number, number], p: [0, 0.4, -0.9] as [number, number, number] }); return { h: 0.98 + 0.02 * k, tilt: 0.03, nod: -0.15 * k, hands: [h(1), h(-1)] }; },
};

export class Haying {
  private L: TwelfthLife | undefined; private near = false; private eda: Actor | null = null; private T = 0; mode: Mode = ''; /** the tools try others */ readonly H = new Hand('clings'); private ladle: Ladle | null = null; private water: Handful | null = null; private steam: Steam | null = null; private bell: Hourbell | null = null; private weirs: Weirs | null = null;
  /** seconds in this part; how far the ladle is out of the trough, 0 to 1; whether the key has been let go since; how long he looks after what has come apart */ private tt = 0; private up = 0; private let_ = true; private rest = 0; private from: P3 = V(); private yaw0 = 0; private i = 0; private given = 0; private full = 0;
  private route: P2[] = []; private then: (() => void) | null = null; private here = false; private walkT = 0; private told = new Set<string>(); private feet = new Tread(); private me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }; private hers: Pull = { ...this.me }; private bowl = V(); private bv = V(); private held: Held | null = null; private hand = 0; private wet = [0, 0, 0]; private rick = 0; private place0 = ''; private placeT = 0; private strokes = -1; private n = 0; private air = 0; private thumbs = -1; private idle = 0;
  private lines: string[] = []; private said = 0; private mates = { on: false, i: 0, k: 0, to: [0, 0, 0] as [number, number, number], x: 0, z: 0, yaw: 0, T: new Tread(), pull: { ...this.me } as Pull }; private gone = 0; private stage = 0; private stageT = 0; private quiet = false; busy = false;
  /** for the tools */ step = ''; log: [string, number][] = [];
  constructor(private g: Game, private tales: Tales, private place: () => TwelfthLife | undefined, private ctx: () => SC, private fresh: () => void) {}
  private get f() { return this.g.s.flags as Record<string, number>; } private num(k: string) { return +(this.f[k] ?? 0); } private mark(s: string) { this.step = s; this.log.push([s, +this.g.w.time.toFixed(2)]); }
  private get on() { return !!this.f.st_pole && !!this.f.st_asked; } private get part() { return this.num('st_ladle'); } private get dark(): number[] { const n = this.num('st_glow'); return [n & 1, n & 2, n & 4].map(q => (q ? 1 : 0)); }
  private mine(): P2 { return F.into(this.g.pl.p.x, this.g.pl.p.z); } private get size() { return this.g.rig.root.scale.y || 1; }
  /** Where he is drawn: between two steps of the world. */ private drawn(): P3 { const p = this.g.pl, k = clamp((this.g as unknown as { acc: number }).acc * 120), P = p.prev.clone().lerp(p.p, k); return P.distanceTo(p.p) > 3 ? p.p.clone() : P; }

  // ── words under the picture
  private speak(l: string) { const g = this.g, who = l[0] === '*' ? '' : l[0] === '@' ? l.slice(1, l.indexOf(' ')) : EDA, a = who ? g.w.actors.by.get(who) : null; g.ui.hush(true); g.ui.say(plain(l)); this.said = secs(l); if (a?.rig) { const D = direct(l.replace(/^@\w+ /, '')); a.rig.face.talk = Math.min(4, D.text.length / 24); a.rig.face.beat++; if (D.cues[0]) a.rig.face.mood = D.cues[0].mood; } }
  private tell(...l: readonly string[]) { this.lines.push(...l.flatMap(cut)); if (this.said <= 0 && this.lines.length) this.speak(this.lines.shift()!); }
  private hush() { if (this.said > 0 || this.lines.length) { this.said = 0; this.lines = []; this.g.ui.hush(false); this.g.ui.say(''); } }
  /** Whoever has come along says their one line. */ private mate(id: string) { if (this.g.s.ally === id && !this.f['t_st_hay_' + id]) { this.f['t_st_hay_' + id] = 1; this.tell(W.ally[id]); } }

  // ── what one can do here
  /** Whoever has the ladle can do nothing else. */ get laden() { return this.mode !== ''; }
  /** She is out at the rick, or on her way: her door stands shut. */ get out() { return this.place0 === 'rick' || this.place0 === 'last' || this.here || this.route.length > 0; }
  /** While something is going on she is not to be talked to about anything else. */ get deaf() { return this.route.length > 0 || (this.part === 1 && !this.busy); }
  uses(put: Put) {
    if (!this.near || !this.on || this.busy) return; const g = this.g, h = g.w.hour, part = this.part;
    if (this.mode === 'carry') { if (this.H.phase !== 'empty') { const [x, z] = this.mine(); for (const i of [0, 1, 2]) { const [a, b] = atGlow(i), d = Math.hypot(a - x, b - z); if (this.wet[i] < 0.95 && d < 1.5) { const [X, Y, Z] = glowAt(i), q = spot(X, Z, 0, Y); put(q, 3.4, W.use.rick, () => this.tip(i), 4); } } } else put(spot(...byTrough(0, 0.3), 0, G + 0.7), 1.9, W.use.trough, () => this.begin(), 4); return; }
    if (this.mode) { /* how it is done stands beside him until it has stood once */ put([g.pl.p.x, g.pl.p.z, 0, g.pl.p.y + 1], 2, this.mode === 'trough' && this.said <= 0 && this.num('st_hand') < 2 && !this.rest && this.H.phase !== 'stands' && this.H.phase !== 'lift' ? (this.told.has('not') ? W.use.water : W.use.lift) : '', () => {}, 9); return; }
    if (!part && !has(this.ctx(), 'eda_meadow') && !NOON(h)) put(spot(-127, 68.9, 0, DOOR.y), 2.6, W.use.noon, () => this.tales.scene(() => sit(g, { to: 11.4, at: { x: F.out(-127, 68.9)[0], z: F.out(-127, 68.9)[1], y: DOOR.y, yaw: F.ry }, also: () => { this.placeT = 0; this.settle(true); } })), 1);
    if (part === 1 && this.here && this.told.has('here')) put(spot(...byTrough(0, 0.3), 0, G + 0.7), 2.2, this.num('st_hand') ? W.use.trough : W.use.rest, () => this.begin(), 3);
    if (part > 1 && has(this.ctx(), 'eda_meadow') && !this.f.st_ch4) { const e = [SINK.x + 4.3, SINK.z + 3.7] as const; if (!NIGHT(h)) put(spot(e[0], e[1], -2.29), 2.6, W.use.night, () => this.tales.scene(() => sit(g, { to: 21.6, at: { x: F.out(...e)[0], z: F.out(...e)[1], y: G, yaw: -2.29 + F.ry, r: 5 }, also: () => this.settle(true) })), 1); else put([911, -2384.1, 0, G], 3.4, W.use.sink, () => this.edge(), 4); }
  }

  // ── over the Lip
  private lip(dt: number) {
    const g = this.g, [x, z] = this.mine(), below = z > 70 && Math.abs(x) < 70 && g.pl.p.y > 120; if (this.f.st_lip || !this.f.st_pole) { this.loud(false); return; }
    if (z < 62 && this.stage === 0) { this.f.st_lip = 1; this.loud(false); return; } if (!below && this.stage === 0) { this.loud(false); return; }
    const b = g.au.bench; if (b && !this.weirs) { this.weirs = new Weirs(b.c, b.out, b.noise); } this.stageT += dt; const open = clamp(1 - (z - 84) / 46);
    if (this.stage < 3) { if (z < STOPS[this.stage] && this.stageT > 1.15) { /* the near one last: it is the one that has been in his ears all day */ this.weirs?.set(2 - this.stage, 0, 0.16); this.stage++; this.stageT = 0; g.au.still = 1; this.mark('weir' + this.stage); } for (let i = this.stage; i < 3; i++) this.weirs?.set(2 - i, LOUD[2 - i] * open, 0.3); return; }
    if (this.stage === 3) { g.au.still = 2; g.au.hushed = true; if (this.stageT > 3.7) { this.stage = 4; this.stageT = 0; this.tell(...W.lip); this.mark('lip'); } return; }
    if (this.stage === 4 && this.said <= 0 && !this.lines.length) { this.stage = 5; this.stageT = 0; g.au.still = 1; g.au.hushed = false; this.mark('lark'); g.au.play('lark', g.pl.p.x + 30, g.pl.p.y + 40, g.pl.p.z - 40); }
    if (this.stage === 5 && this.stageT > 5) { g.au.still = 0; this.f.st_lip = 1; g.save(); this.loud(false); }
  }
  private loud(on: boolean) { if (on) return; if (this.weirs) { this.weirs.stop(); this.weirs = null; } if (this.stage && this.stage < 6) { this.g.au.still = 0; this.g.au.hushed = false; } if (this.f.st_lip) this.stage = 6; else { this.stage = 0; this.stageT = 0; } }

  // ── Eda
  /** Where she is at this hour. */
  private where(): { id: string; at: [number, number, number]; y: number } | null {
    const h = this.g.w.hour, door = { id: 'door', at: DOORWAY, y: DOOR.y as number }, day = h > 5.4 && h < 21.4, c = this.ctx(); if (!this.f.st_asked || has(c, 'eda_meadow') && this.part < 2) return door; if (!this.part) return NOON(h) || this.g.state === 'talk' ? door : null;
    if (this.part === 1 && this.num('st_glow') !== 7) return day ? { id: 'trough', at: HERS, y: G } : null; if (!has(c, 'eda_meadow')) return day ? { id: 'last', at: LAST, y: G } : null;
    const d = this.g.s.day - this.num('st_d_rick'); if (d > 0 && d < 4 && h > 7.4 && h < 10.6) return { id: 'rick', at: [...atGlow(1, 0.9)] as [number, number, number], y: G }; return day ? door : null;
  }
  /** Nobody sees her come or go: she is where she belongs, or she walks there. */
  private settle(cut_ = false) {
    const A = this.g.w.actors, a = this.g.w.actors.by.get(EDA) ?? null; if (!a || !A.list.includes(a)) { this.eda = null; this.place0 = ''; return; } this.eda = a; if (cut_ && this.part === 2) { /* nobody has seen the rest of her way home */ this.route = []; this.then = null; a.run = 0; } if (this.route.length || this.busy) return; const q = this.where(), id = q?.id ?? 'in', p = this.g.pl.p; if (id === this.place0) return;
    const to = q ? at(q.at[0], q.at[1], q.y) : null, near = (x: number, z: number) => Math.hypot(x - p.x, z - p.z) < 46; if (!cut_ && this.place0 && ((!a.hide && near(a.x, a.z)) || (to && near(to.x, to.z)))) return;
    this.place0 = id; a.hide = !q; this.here = id === 'trough'; if (this.here && this.num('st_hand')) this.told.add('here').add('not'); if (q) { if (!this.g.w.regions.ready(to!.x, to!.z)) { this.place0 = ''; return; } A.place(a, to!.x, to!.y, to!.z, q.at[2] + F.ry); } else if (a.rig) a.rig.root.visible = false;
  }
  private go(L: readonly P2[], then: (() => void) | null) { this.route = L.map(q => [q[0], q[1]] as P2); this.then = then; this.walkT = 0; }
  private walk(dt: number) {
    const a = this.eda, g = this.g; if (!a || !this.route.length) return; if (g.state === 'talk' || g.state === 'menu') { a.run = 0; return; } this.walkT += dt; const [x, z] = F.out(...this.route[0]), d = Math.hypot(a.x - x, a.z - z), me = Math.hypot(a.x - g.pl.p.x, a.z - g.pl.p.z); if (d < 0.55) { this.route.shift(); if (!this.route.length) { a.run = 0; a.hx = a.x; a.hz = a.z; a.hy = a.y; const t = this.then; this.then = null; t?.(); return; } }
    const [tx, tz] = F.out(...this.route[0]), ahead = Math.hypot(tx - g.pl.p.x, tz - g.pl.p.z) < Math.hypot(tx - a.x, tz - a.z); /* she does not hurry, and she does not leave anybody behind */ if (this.part === 1 && me > 17 && !ahead) { a.run = 0; a.tx = a.x; a.tz = a.z; return; } a.hide = false; a.tx = tx; a.tz = tz; a.run = a.y > G + 0.6 ? 1.25 : 1.72;
  }
  /** He stands before the rick, and what was said at the door is done now. */
  private leave() { const a = this.eda; this.f.st_ladle = 1; this.place0 = 'way'; this.mark('walk'); if (a) { a.pose = 'idle'; this.go(WAY, () => this.arrive()); } this.g.save(); }
  private arrive() { const a = this.eda; this.place0 = 'trough'; this.here = true; if (a) { const q = at(HERS[0], HERS[1]); a.hx = q.x; a.hz = q.z; a.hyaw = HERS[2] + F.ry; } this.mark('here'); }
  /** On the way she says it, and he who knows about hay says something too. */
  private onway() { const a = this.eda, p = this.g.pl.p; if (!a || this.part !== 1 || this.here || this.said > 0) return; const by = Math.hypot(a.x - p.x, a.z - p.z) < 15; if (this.walkT > 6 && by && !this.num('st_hand') && !this.num('st_glow') && !this.told.has('way')) { this.told.add('way'); this.tell(...W.way); } if (this.walkT > 34 && this.told.has('way')) this.mate('tavik'); }
  private meet() {
    const g = this.g, [x, z] = this.mine(); if (!this.here || this.told.has('here') || g.state !== 'play' || g.pl.mode !== 'ground' || Math.hypot(x - TROUGH.x, z - TROUGH.z) > 3.6) return; this.told.add('here'); this.mark('ladle');
    g.talk(EDA, function* () { yield* W.here; }, () => { this.tales.scene(function* (this: Haying): Co { yield* g.cut(() => { this.hold(); const q = at(HERE[0], HERE[1]); g.pl.place(q.x, q.y + 0.02, q.z, HERE[2] + F.ry); this.beside(0); this.begin(true); this.trough(1 / 60); }, DARK); }.bind(this)); });
  }

  // ── the ladle
  /** It goes from her shoulders into his hands. */ private hold() { if (this.eda?.rig) bare(this.eda.rig, true); this.ladle ??= new Ladle(); if (!this.ladle.m.parent) this.g.w.sc.add(this.ladle.m); }
  private things() {
    const w = this.g.w; if (this.part === 1 && this.told.has('here')) { this.hold(); if (!this.water) { this.water = new Handful(w.sc); this.water.onDown = (p, r) => { if (r > 0.02) { w.fx.splash(p.x, p.y - 0.12, p.z, 0.06 + r); this.g.au.play('drip', p.x, p.y, p.z, 0.4 + 8 * r); } }; } } const m = at(RICKS[RICKS.length - 1][0], RICKS[RICKS.length - 1][1]); if (this.part === 1 && !this.steam) { this.steam = new Steam({ x: m.x, z: m.z }); w.sc.add(this.steam.mesh); }
    if (this.mode === '' && this.ladle) { /* across its two forks, the bowl hanging free */ const [x, z] = byTrough(REST.x, -0.78), [a, b] = byTrough(REST.x, 0.78), p = at(x, z, G + REST.y + 0.03), q = at(a, b, G + REST.y + 0.03); this.ladle.set({ bowl: p, way: p.clone().sub(q).normalize() }); }
  }
  /** Down at the water. */ private begin(first = false) { const g = this.g; this.mode = 'trough'; this.tt = 0; this.up = 0; this.rest = 0; this.let_ = false; this.H.empty(); this.from.copy(g.pl.p); this.yaw0 = g.pl.yaw; this.feet.fresh(); this.mark('trough'); if (first) this.from.copy(at(HERE[0], HERE[1])); g.pl.frozen = true; g.pl.most = 0; }
  private put(H: Held, dt: number) { const g = this.g; this.held = H; this.me.t += dt; this.me.as = draw(H.q, this.size); g.rope = this.me; this.ladle?.set(H); }
  private trough(dt: number) {
    const g = this.g, I = g.inp, H = this.H, q = at(HERE[0], HERE[1]), yaw = HERE[2] + F.ry, k = ease(this.tt / 0.6); this.tt += dt; { const x = mix(this.from.x, q.x, k), z = mix(this.from.z, q.z, k); g.pl.place(x, g.w.ph.ground(x, z, G + 0.6, 0.8).y + 0.01, z, this.yaw0 + wrap(yaw - this.yaw0) * k); g.pl.prev.copy(g.pl.p); }
    const down = g.state === 'play' && I.down('use'), n = this.num('st_hand'), third = n >= 2, move = Math.hypot(I.lx, I.ly) > 0.4 && g.state === 'play'; if (!down) this.let_ = true; const lift = down && this.let_ && k >= 1;
    if (this.rest > 0 && (this.rest -= dt) <= 0) { this.rest = 0; this.let_ = false; } else if (H.phase === 'empty' && this.rest <= 0) { if (this.up > 0.5 && this.given) this.up = Math.max(0.49, this.up - dt / 0.5); else { this.given = 0; const was = this.up; if (lift || this.up > 0.04) this.up = Math.min(1, this.up + dt / 0.8); if (was < 0.5 && this.up >= 0.5) { H.fill(); g.au.play('splash', q.x, q.y, q.z, 0.28); } } } else if (this.up < 1 && H.phase !== 'empty') this.up = Math.min(1, this.up + dt / 0.8);
    if (this.up >= 1 && H.phase === 'bowl' && !this.told.has('not')) { this.told.add('not'); this.let_ = false; this.tell(...W.not); }
    const o = { p: g.pl.p.clone(), yaw: g.pl.yaw }; this.put(this.up < 1 ? lifts(o, this.size, this.up) : stands(o, this.size, this.T), dt); this.flow(dt, { hold: lift && this.up >= 1, sure: third });
    if (third && H.phase !== 'empty' && this.up >= 1 && H.h > 0.5 || third && this.hand > 0 && H.phase === 'lift') this.hand = Math.min(1, this.hand + dt / 1.2);
    this.eye(dt); if (move && !down && k >= 1) { if (this.up <= 0.04) this.lay(); else if (this.up >= 1 && H.phase !== 'empty') this.carry0(); }
  }
  /** Back across its forks. */ private lay() { const g = this.g; this.mode = ''; g.pl.frozen = false; g.pl.most = 0; g.rope = null; this.H.empty(); this.held = null; this.hand = 0; if (g.cutCam) { g.cutCam = null; g.camSnap = 0.6; } this.mark('laid'); }
  /** What the water does, and what is seen, heard and said of it. */
  private flow(dt: number, o: { hold?: boolean; sure?: boolean; pace?: number; runs?: boolean; push?: [number, number] }) {
    const g = this.g, H = this.H, held = this.held!; for (let left = Math.min(dt, 0.1), n = 0; left > 1e-6; left -= 1 / 120, n++) H.step(Math.min(left, 1 / 120), { ...o, push: n ? undefined : o.push }); this.bowl.copy(held.bowl); const p = this.bowl;
    for (const e of H.events.splice(0)) { this.log.push([e, +g.w.time.toFixed(2)]);
      if (e === 'free') g.au.play('hand', p.x, p.y, p.z); if (e === 'back') g.au.play('drip', p.x, p.y, p.z, 0.6); if (e === 'stands') { g.au.play('stands', p.x, p.y, p.z); if (this.mode === 'trough' && this.num('st_hand') >= 2) { this.hand = Math.max(this.hand, 0.01); if (!this.f.t_st_hay_under) { this.f.t_st_hay_under = 1; this.tell(...W.under); this.mate('dao'); } } }
      if (e === 'half' || e === 'slops') { g.w.fx.splash(p.x, p.y - 0.3, p.z, 0.2); g.au.play('splash', p.x, p.y, p.z, 0.3); } if (e === 'gone') { g.w.fx.splash(p.x, p.y - 0.5, p.z, 0.3); g.au.play('splash', p.x, p.y, p.z, 0.45); }
      if (e === 'apart') { this.water?.rain(H, p, g.pl.yaw, (x, z) => { const [X, Z] = F.into(x, z), c = Math.cos(TROUGH.ry), s = Math.sin(TROUGH.ry), dx = X - TROUGH.x, dz = Z - TROUGH.z, wet = Math.abs(dx * c - dz * s) < 0.9 && Math.abs(dx * s + dz * c) < 0.36; return wet ? { y: G + 0.5, wet } : { y: g.w.ph.ground(x, z, G + 0.6, 0.8).y }; }); g.au.play('splash', p.x, p.y + 0.3, p.z, 0.3); this.rest = 1.5; this.given = 1; if (this.mode === 'trough') { this.f.st_hand = this.num('st_hand') + 1; const L = !this.f.t_st_hay_all ? (this.f.t_st_hay_all = 1, W.all) : !this.f.t_st_hay_less ? (this.f.t_st_hay_less = 1, W.less) : []; this.hush(); if (L.length) g.w.fx.after(0.55, () => { this.tell(...L); this.mate(L === W.all ? 'wick' : 'dao'); }); if (this.eda?.rig) this.eda.rig.face.mood = direct('~r .').cues[0].mood; } }
    }
    this.water?.step(dt, H, p, g.pl.yaw);
  }
  /** Over his shoulder: the water stands before the meadow, she stands on the other side of it, and behind her it smokes. */
  private eye(dt: number) { const g = this.g, [x, z] = [HERE[0], HERE[1]], yaw = HERE[2], s = Math.sin(yaw), c = Math.cos(yaw), to = (q: number[]) => at(x + q[0] * c + q[1] * s, z - q[0] * s + q[1] * c, G + q[2]), H = this.H, near = ease(H.h / 0.9) * (1 - H.drawn), k = this.tt < dt * 1.5 && !g.cutCam ? 1e3 : 3.4, of = (i: number) => to([0, 1, 2].map(j => mix(EYE.far[i][j], EYE.near[i][j], near))), l = of(1); l.y += 0.1 * H.drawn; g.cutCam = { p: of(0), l, f: mix(EYE.f[0], EYE.f[1], near), k }; g.yaw = yaw + F.ry + PI; g.pitch = -0.16; }

  // ── carried
  private carry0() { const g = this.g; this.mode = 'carry'; this.tt = 0; g.pl.frozen = false; this.feet.fresh(); this.gone = 0; this.air = 0; this.bv.set(0, 0, 0); if (this.H.phase === 'stands') this.f.st_hand = this.num('st_hand') + 1; g.yaw = g.pl.yaw + PI; this.mark('carry'); if (this.dark.filter(q => q).length === 2 && this.H.phase === 'stands') this.follow(); this.beside(this.next); }
  private get next() { const d = this.dark; return d[0] ? (d[1] ? 2 : 1) : 0; }
  /** To the last one she comes along. */ private follow() { if (!this.eda || this.place0 === 'last') return; this.here = false; this.place0 = 'last'; this.go([atGlow(1, 3.6), [LAST[0], LAST[1]]].map(q => [q[0], q[1]] as P2), () => { const a = this.eda; if (a) a.hyaw = LAST[2] + F.ry; }); }
  private carry(dt: number) {
    const g = this.g, p = g.pl, I = g.inp, H = this.H, P = this.drawn(), yaw = p.yaw, wet = H.phase !== 'empty', runs = I.down('sprint') && p.speed > 0.6, was = this.bowl.clone(), on = this.held !== null; this.tt += dt; p.most = wet ? (I.down('sprint') ? 2.9 : 1.18) : 2.4;
    const v = p.speed, Q = walks({ p: P, yaw }, this.size, this.feet.step(Math.max(dt, 1e-3), P, yaw, 0.12 + 0.13 * Math.min(v, 2), 0.05)); this.put(Q, dt); let push: [number, number] | undefined; if (on && dt > 0) { const n = Q.bowl.clone().sub(was).multiplyScalar(1 / dt); if (n.length() < 9) { const d = n.clone().sub(this.bv), c = Math.cos(yaw), s = Math.sin(yaw); push = [d.x * c - d.z * s, d.x * s + d.z * c]; this.bv.lerp(n, 1); } } this.flow(dt, { pace: v, runs, push }); this.hand = Math.max(0, this.hand - dt * 2);
    this.air = p.mode === 'ground' ? 0 : this.air + dt; const [x, z] = this.mine(), far = Math.hypot(x - 26, z - 55); if ((this.air > 0.5 || p.mode === 'climb' || p.mode === 'glide' || far > 42) && (wet || far > 42 || p.mode !== 'ground')) { if (wet) H.lose(); if (far > 42 || this.air > 1.2 || p.mode === 'climb' || p.mode === 'glide' || p.mode === 'mount') { this.flow(0.001, {}); this.lay(); return; } }
    this.rest = Math.max(0, this.rest - dt); this.behind(dt);
  }
  /** Nearer than usual, over his right shoulder, so that one sees what he carries. */
  private behind(dt: number) { const g = this.g, P = this.drawn(), I = g.inp; if (g.pl.speed > 0.4 && Math.abs(I.lookX) < 1e-4) g.yaw += wrap(g.pl.yaw + PI - g.yaw) * (1 - Math.exp(-dt * 1.5)); const y = g.yaw, pit = clamp(g.pitch, -0.7, 0.25), f = V(-Math.sin(y), 0, -Math.cos(y)), r = V(-f.z, 0, f.x), wish = r.clone().multiplyScalar(1.02).addScaledVector(f, -2.05 * Math.cos(pit)).add(V(0, 0.86 - 2.2 * Math.sin(pit + 0.02), 0)), from = P.clone().add(V(0, 1.1, 0)), L = wish.length(), u = wish.clone().multiplyScalar(1 / L), free = Math.max(0.8, g.w.ph.ray(from.x, from.y, from.z, u.x, u.y, u.z, L, 0.15) - 0.15), eye = from.addScaledVector(u, Math.min(L, free)); eye.y = Math.max(eye.y, G + 0.35); g.cutCam = { p: eye, l: P.clone().addScaledVector(f, 1.6).addScaledVector(r, 0.12).add(V(0, 1.06, 0)), f: 46, k: this.tt < 0.7 ? 5 : 16 }; }

  // ── at the rick
  private tip(i: number) { const g = this.g; this.mode = 'tip'; this.i = i; this.tt = 0; this.given = 0; this.full = 0; this.from.copy(g.pl.p); this.yaw0 = g.pl.yaw; g.pl.frozen = true; this.feet.fresh(); this.mark('tip' + i); }
  private pour(dt: number) {
    const g = this.g, [x, z, y] = atGlow(this.i), q = at(x, z), k = ease(this.tt / 0.55), u = this.tt < 2.5 ? clamp((this.tt - 0.35) / 1.05) : 1 - clamp((this.tt - 2.5) / 0.6), H = this.H, w = this.wet, i = this.i, [gx, gy, gz] = glowAt(i), hot = at(gx, gz, gy); this.tt += dt; { const X = mix(this.from.x, q.x, k), Z = mix(this.from.z, q.z, k); g.pl.place(X, g.w.ph.ground(X, Z, G + 0.6, 0.8).y + 0.01, Z, this.yaw0 + wrap(y + F.ry - this.yaw0) * k); g.pl.prev.copy(g.pl.p); }
    const T = tips({ p: g.pl.p.clone(), yaw: g.pl.yaw }, this.size, u); if (k < 1) T.q.feet = this.feet.step(Math.max(dt, 1e-3), g.pl.p, g.pl.yaw, 0.2, 0.05); this.put(T, dt); this.flow(dt, {});
    if (!this.given && u > 0.62) { this.given = 1; this.full = H.give(); this.water?.pour(T.bowl, hot, this.full); if (w[i] + this.full > 0.9 && this.dark.filter((q, j) => q && j !== i).length === 2) { this.strokes = 0; this.n = 0; } }
    if (this.given === 1 && this.tt > 1.35) { this.given = 2; const way = Math.atan2(q.z - hot.z, q.x - hot.x); this.steam?.burst(hot.x, hot.y, hot.z, way, 0.75 + 0.3 * this.full); g.w.fx.after(0.35, () => this.steam?.burst(hot.x, hot.y + 0.2, hot.z, way, 0.6)); g.au.play('steam', hot.x, hot.y, hot.z); }
    if (this.tt > 1.5 && this.full > 0) { const d = Math.min(this.full, dt * 1.1); this.full -= d; w[i] = Math.min(1, w[i] + d); if (this.full <= 0 && w[i] > 0.9) { w[i] = 1; this.f.st_glow = this.num('st_glow') | (1 << i); this.log.push(['dark' + i, +g.w.time.toFixed(2)]); } } if (this.tt > 2.0 && !this.f.t_st_hay_hiss) { this.f.t_st_hay_hiss = 1; this.tell(...W.hiss); }
    { const s = Math.sin(y), c = Math.cos(y), to = (l: number, a: number, h: number) => at(x + l * c + a * s, z - l * s + a * c, G + h); g.cutCam = { p: to(-1.75, -0.55, 1.72), l: to(0.12, 1.05, 1.02), f: 46, k: 4 }; }
    if (this.tt > 3.1) { if (this.strokes >= 0) { this.mode = 'bell'; this.tales.scene(() => this.count()); return; } this.mode = 'carry'; this.tt = 0; g.pl.frozen = false; this.bv.set(0, 0, 0); this.held = null; g.yaw = g.pl.yaw + PI; g.save(); this.beside(this.next); }
  }
  /** Twelve strokes, a long way off. She counts them on the joints of one hand. */
  private ring(dt: number) { if (this.strokes < 0) return; this.strokes += dt; const b = this.g.au.bench; while (this.n < 12 && this.strokes > 0.3 + this.n * 1.7) { if (b) this.bell ??= new Hourbell(b.c, b.out, b.noise, true); this.bell?.play('stroke', 1, { rope: 0, dish: 0, round: 0, far: 1.5 }); this.n++; this.log.push(['stroke' + this.n, +this.g.w.time.toFixed(2)]); } if (this.strokes > 24) { this.strokes = -1; this.bell?.stop(); this.bell = null; } }
  private *count(): Co {
    const g = this.g, w = g.w, a = this.eda; this.busy = true; this.mark('bell'); g.ui.letterbox(true); this.hush(); this.route = []; const Q = at(LAST[0], LAST[1]), yaw = LAST[2] + F.ry; w.hour = Math.abs(w.hour - 12) < 1.5 ? 12 : w.hour;
    let last = w.time; const dt = () => { const d = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; return d; }; if (a) { a.run = 0; w.actors.ensure(a); w.actors.place(a, Q.x, Q.y, Q.z, yaw); a.sits = true; a.pose = 'haul'; a.pull = this.hers; } const s = a?.rig?.root.scale.y ?? 1; let t = 0; g.skip = false; this.thumbs = 0;
    const l = V(Math.cos(yaw), 0, -Math.sin(yaw)), f = V(Math.sin(yaw), 0, Math.cos(yaw)), hand = (y: number, x: number, z: number) => Q.clone().addScaledVector(l, x).addScaledVector(f, z).add(V(0, y * s, 0));
    const pose = (d: number) => { t += d; this.hers.t += d; this.hers.as = draw(counts({ p: Q, yaw }, s, clamp(t / 1.1), t), s); this.thumbs = clamp((this.n - 0.6) / 3.4, 0, 3); this.put(stands({ p: g.pl.p.clone(), yaw: g.pl.yaw }, this.size, this.T), d); this.H.empty(); };
    pose(1 / 60); g.cutCam = { p: hand(1.36, 1.3, 1.25), l: hand(1.33, 0.06, 0.1), f: 36, k: 1e3 }; this.tell(W.bell); yield () => { pose(dt()); return t > 6.2 || g.skip; }; g.skip = false; /* her thumb, from joint to joint */ g.cutCam = { p: hand(1.3, 0.95, 1.4), l: hand(1.15, 0.13, 0.2), f: 19, k: 1e3 }; const n = this.n; yield () => { pose(dt()); return (this.n >= n + 2 && t > 9) || t > 11.5 || g.skip; }; g.skip = false; this.hush(); this.thumbs = -1;
    this.f.st_ladle = 2; this.f.st_d_rick = g.s.day; this.f.st_glow = 7; this.release(a); g.ui.letterbox(false); this.mode = ''; g.rope = null; g.pl.frozen = false; g.pl.most = 0; g.cutCam = null; this.away(); this.place0 = 'last'; this.fresh(); this.mark('out'); w.actors.place(a!, Q.x, Q.y, Q.z, yaw);
    g.talk(EDA, function* () { yield W.out; }, () => g.talk(EDA, undefined, () => this.home())); yield () => g.state !== 'talk';
  }
  /** All is said: she goes back up to her door. */ private home() { this.busy = false; this.mark('meadow'); this.g.save(); this.go([[LAST[0] - 2, LAST[1] + 3], atGlow(1, 4.4), atGlow(0, 5), ...[...WAY].slice(0, -1).reverse()].map(q => [q[0], q[1]] as P2), () => { this.place0 = ''; this.settle(true); }); }
  /** Whoever has shut the game between the last ladle and her last word finds her at the rick, and it goes on from there. */
  private resume(dt: number) {
    const g = this.g, a = this.eda, w = g.w; if (!a || this.place0 !== 'last' || this.busy || this.mode || this.route.length || g.state !== 'play' || g.pl.mode !== 'ground' || Math.hypot(a.x - g.pl.p.x, a.z - g.pl.p.z) > 8) { this.idle = 0; return; } if ((this.idle += dt) < 0.8) return; this.idle = 0;
    if (this.part === 1 && this.num('st_glow') === 7) this.tales.scene(function* (this: Haying): Co { this.busy = true; yield* g.cut(() => { this.hold(); this.mode = 'bell'; g.pl.frozen = true; this.strokes = 0; this.n = 0; w.hour = 12; }, DARK); yield* this.count(); }.bind(this)); else if (this.part === 2 && !has(this.ctx(), 'eda_meadow')) { this.busy = true; g.talk(EDA, undefined, () => this.home()); }
  }
  private release(a: Actor | null) { if (!a) return; a.pose = 'idle'; a.pull = undefined; a.sits = undefined; if (a.rig) bare(a.rig, false); }
  /** The ladle is hers again, and what is left of the water dries. */ private away() { this.ladle?.close(); this.ladle = null; this.water?.drop(); this.water = null; this.held = null; this.H.empty(); this.unmate(); }

  // ── whoever has come along
  private beside(i: number) { const id = this.g.s.ally, a = id ? this.g.w.actors.by.get(id) : null; if (!a || !(id in MATE)) return; const [x, z, y] = atGlow(i, 0.62), s = i === 2 ? -1.15 : 1.15 * (i ? 1 : -1), m = this.mates, X = x + s * Math.cos(y), Z = z - s * Math.sin(y); m.i = i; m.to = [X, Z, y]; if (!m.on) { m.on = true; m.x = X; m.z = Z; m.yaw = y; m.T.fresh(); a.hide = false; } }
  private friend(dt: number) {
    const g = this.g, m = this.mates, id = g.s.ally, a = id ? g.w.actors.by.get(id) : null; if (!m.on) return; if (!a?.rig || !(id in MATE)) { m.on = false; return; } g.stay = 0.3; /* from one place to the next he goes round the rick, never through it */ const [cx, cz] = RICKS[RICKS.length - 1], A0 = Math.atan2(m.z - cz, m.x - cx), A1 = Math.atan2(m.to[1] - cz, m.to[0] - cx), R1 = Math.hypot(m.to[0] - cx, m.to[1] - cz), d = wrap(A1 - A0), st = Math.sign(d) * Math.min(Math.abs(d), (0.85 * dt) / R1), go = Math.abs(d) > 0.02, R = mix(Math.hypot(m.x - cx, m.z - cz), R1 + (Math.abs(d) > 0.25 ? 0.7 : 0), 1 - Math.exp(-dt * 2)); m.x = cx + R * Math.cos(A0 + st); m.z = cz + R * Math.sin(A0 + st); const want = go && Math.abs(d) > 0.2 ? Math.atan2(-Math.sin(A0) * Math.sign(d), Math.cos(A0) * Math.sign(d)) : m.to[2]; m.yaw += wrap(want - m.yaw) * (1 - Math.exp(-dt * 5));
    const p = at(m.x, m.z), yaw = m.yaw + F.ry, size = a.rig.root.scale.y || 1, l = V(Math.cos(yaw), 0, -Math.sin(yaw)), f = V(Math.sin(yaw), 0, Math.cos(yaw)), idle: Stand = { p, yaw, h: 0.985, tilt: 0.03, feet: m.T.step(Math.max(dt, 1e-3), p, yaw, 0.28, 0.07), hands: [{ at: [0.16, -0.93, 0.08], el: [0.8, -0.3, -0.6], fist: 0.4 }, { at: [-0.16, -0.93, 0.08], el: [-0.8, -0.3, -0.6], fist: 0.4 }] }; m.k = clamp(m.k + (go || this.wet[m.i] > 0.9 ? -dt : dt) * 1.6); const as = draw(m.k > 0.5 ? { ...idle, ...MATE[id]({ p, yaw, l, f, size, t: this.T, y: glowAt(m.i)[1] - G }) } : idle, size); m.pull.as = as; m.pull.t += dt; g.w.actors.place(a, p.x, p.y, p.z, yaw); a.sits = true; a.pose = 'haul'; a.pull = m.pull; a.run = 0;
    if (this.part !== 1 || (this.mode === '' && Math.hypot(g.pl.p.x - p.x, g.pl.p.z - p.z) > 34)) this.unmate();
  }
  private unmate() { const m = this.mates; if (!m.on) return; m.on = false; const a = this.g.s.ally ? this.g.w.actors.by.get(this.g.s.ally) : null; if (a) { a.pose = 'idle'; a.pull = undefined; a.sits = undefined; } }

  // ── at the edge, on the night after it
  private edge() { const g = this.g, sink = TOP.find(b => b.id === 'sink')!; this.mark('edge'); const [x, z] = [911, -2384.1]; if (Math.hypot(x - g.pl.p.x, z - g.pl.p.z) > 0.4) g.pl.yaw = Math.atan2(F.out(SINK.x, SINK.z)[0] - g.pl.p.x, F.out(SINK.x, SINK.z)[1] - g.pl.p.z); g.talk('you', c => stalk({ ...this.ctx(), ...(c as object) } as SC, sink.say), () => this.tales.scene(() => this.end())); }
  private *end(): Co { this.busy = true; this.mark('gorge'); try { yield* gorge(this.g, { mark: s => this.mark(s) }); this.f.st_ch4 = this.g.s.day; } finally { this.busy = false; this.fresh(); } }

  // ── what goes on by itself
  tick(dt: number) {
    const L = (this.L = this.place()), g = this.g, p = g.pl.p, [x, z] = this.mine(), near = !!L && !!this.f.st_pole && p.y > -100 && Math.abs(x) < 175 && z > -90 && z < 150; if (!near) { if (this.near) this.drop(); return; } if (!this.near) { this.near = true; this.placeT = 0; this.wet = this.dark; this.rick = this.want; }
    this.T += dt; this.ring(dt); if (this.said > 0 && (this.said -= dt) <= 0) { const l = this.lines.shift(); if (l) this.speak(l); else { g.ui.hush(false); g.ui.say(''); } } this.lip(dt); if (!this.on) { this.show(L!, dt); return; }
    if ((this.placeT -= dt) < 0) { this.placeT = 0.3; this.settle(); } /* noon lasts as long as it is needed: the bell waits for the last ladle */ if (this.part === 1 && g.state === 'play' && NOON(g.w.hour)) g.w.hour += -(dt / 60) * 0.97 + (11.93 - g.w.hour) * (1 - Math.exp(-dt * 0.04));
    if (!this.part && has(this.ctx(), 'eda_ladle') && g.state === 'play') this.leave(); this.walk(dt); this.onway(); this.meet(); this.resume(dt); this.things();
    if (g.state === 'play' || g.state === 'cine') { if (this.mode === 'trough') this.trough(dt); else if (this.mode === 'carry') this.carry(dt); else if (this.mode === 'tip') this.pour(dt); else if (this.water && this.mode === '') this.water.step(dt, this.H, this.bowl, 0); if (g.state === 'cine' && this.mode === 'carry') this.lay(); } this.friend(dt); this.help(dt); this.steam?.step(dt); this.show(L!, dt); this.corner();
  }
  /** Her hand under the water; and her thumb, after the body has been set. */
  private help(dt: number) { const g = this.g, a = this.eda, r = a?.rig; if (!a || !r || this.busy) { if (r && this.thumbs >= 0) { const n = this.thumbs; g.w.fx.after(0, () => thumb(r, n)) /* after the body has been set for this picture */; } return; } if (this.part !== 1 || !this.told.has('here') || g.state === 'talk') return; if (a.run || this.route.length) { if (a.pose === 'haul') { a.pose = 'idle'; a.pull = undefined; a.sits = undefined; } return; } const s = r.root.scale.y, there = this.place0 === 'last', on = there || this.mode === '' ? 0 : this.hand, k = ease(on / 0.55), A = there ? LAST : HERS, a0 = at(A[0], A[1]), b0 = at(NEAR[0], NEAR[1]), q = a0.clone().lerp(b0, k), y0 = A[2] + F.ry, y1 = NEAR[2] + F.ry, yaw = y0 + wrap(y1 - y0) * k; this.hers.t += dt;
    const foot = (e: number, u: number): Foot3 => { const w = ease(u), of = (p: THREE.Vector3, y: number) => p.clone().add(V(e * 0.12 * Math.cos(y) + (e > 0 ? 0.05 : -0.03) * Math.sin(y), 0, -e * 0.12 * Math.sin(y) + (e > 0 ? 0.05 : -0.03) * Math.cos(y))), p = of(a0, y0).lerp(of(b0, y1), w); p.y += 0.06 * Math.sin(PI * clamp(u)); return { p, on: u <= 0 || u >= 1, heel: 0 }; }, feet: [Foot3, Foot3] = [foot(1, on / 0.3), foot(-1, (on - 0.27) / 0.3)];
    /* what she has nothing in she keeps behind her back */ const wait: Stand = { p: q, yaw, h: 0.985, tilt: 0.02 + 0.006 * Math.sin(this.T * 1.2), nod: this.mode === 'trough' ? 0.16 : 0.05, look: 0.05 * Math.sin(this.T * 0.37), feet, hands: [{ at: [-0.1, -0.72, -0.34], el: [0.9, -0.1, -0.7], fist: 0.5 }, { at: [0.1, -0.72, -0.34], el: [-0.9, -0.1, -0.7], fist: 0.5 }] }; const rest = draw(wait, s);
    this.hers.as = on > 0 ? between(rest, draw({ ...under({ p: q, yaw }, s, this.bowl.clone().add(V(0, Math.max(0.55, Math.min(1, this.H.h)) * HAND, 0)), 1), feet }, s), ease((on - 0.3) / 0.7)) : rest; if (on > 0 || Math.hypot(a.x - q.x, a.z - q.z) > 0.01) { g.w.actors.place(a, q.x, g.w.ph.ground(q.x, q.z, G + 0.6, 0.8).y, q.z, yaw); } a.sits = true; a.pose = 'haul'; a.pull = this.hers; }
  /** What the rick is to be: a thread, a fire in three places, black, laid anew. */ private get want() { const c = this.ctx(); if (!this.on || (!this.part && !has(c, 'eda_meadow'))) return 0; if (this.part === 1) return 1; return this.g.s.day - this.num('st_d_rick') >= 3 ? 3 : 2; }
  private show(L: TwelfthLife, dt: number) { const R = L.run, w = this.want; if (w === 1) this.rick = Math.min(1, this.rick + dt / 22); else if (w === 2 && this.rick < 2) this.rick = Math.min(2, Math.max(1, this.rick) + dt / 5); else this.rick = w; R.rick = this.rick; R.wet.set(this.wet[0], this.wet[1], this.wet[2]); }
  private corner() { const g = this.g, on = this.mode !== '' && g.state === 'play'; if (on) { const p = g.pl.p, q = toScreen(new THREE.Vector3(p.x, p.y + 1.2, p.z), g.w.cam); g.ui.work(true, this.mode === 'carry' ? { x: clamp((q.x + 1) / 2 + 0.14, 0.1, 0.75), y: 0.2 } : null); } else if (this.quiet) g.ui.work(false); this.quiet = on; }
  notes() { if (this.f.st_ch4) return [{ title: W.title, text: W.notes.done, done: true }]; return this.part === 1 ? [{ title: W.title, text: W.notes.smoke, done: false }] : []; }
  /** Out of the meadow, or out of the game. */
  drop() { const g = this.g; if (!this.near && !this.stage) return; this.hush(); this.unmate(); if (this.mode) { this.mode = ''; g.rope = null; g.pl.frozen = false; g.pl.most = 0; g.cutCam = null; } if (this.quiet) { g.ui.work(false); this.quiet = false; } this.away(); if (this.eda) this.release(this.eda); this.steam?.drop(); this.steam = null; this.bell?.stop(); this.bell = null; this.strokes = -1; this.loud(false); if (this.weirs) { this.weirs.stop(); this.weirs = null; } this.route = []; this.then = null; this.here = false; this.near = false; this.place0 = ''; this.busy = false; this.hand = 0; this.thumbs = -1; if (this.eda) this.eda.run = 0; this.eda = null; }
  reset() { this.drop(); this.told.clear(); this.stage = 0; this.log = []; this.step = ''; }
  peek() { return { mode: this.mode, step: this.step, place: this.place0, here: this.here, h: +this.H.h.toFixed(2), phase: this.H.phase, full: this.H.full, up: +this.up.toFixed(2), wet: this.wet.map(q => +q.toFixed(2)), rick: +this.rick.toFixed(2), route: this.route.length, stage: this.stage, mate: this.mates.on, said: this.said > 0, log: this.log }; }
  /** The tools try the three ways of lifting. */ curve(c: Curve) { this.H.curve = c; }
}

