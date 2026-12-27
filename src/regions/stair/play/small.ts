import * as THREE from 'three';
import { VOICES } from '../../../data/cast';
import type { Actor } from '../../../game/actors';
import type { Co, Game } from '../../../game/game';
import { sit } from '../../../game/pass';
import { stroll } from '../../../game/stroll';
import type { Tales } from '../../../game/tales';
import { toScreen, trueAt } from '../../../core/origin';
import { TOP, Tubs } from '../../../game/tubs';
import { direct } from '../../../models/face';
import { solve, type Draw } from '../../../models/moves';
import type { Rig } from '../../../models/people';
import { ask, gate, grass, keeper, lid, SMALL as W, type Cue } from '../story/small';
import type { SC } from '../story';
import type { EleventhLife, NinthLife, TenthLife } from '../places';
import type { Led } from '../places/folkshow';
import { flightOf, FRAMES } from '../places/plan';
import { handAt } from '../places/tenth';
import { LIDTOP, LIFT, poleAt, seen, standAt, STEPS, treadAt, TUBS, tubAt, X10, Y10 } from '../places/ten';
import { PUPILS } from '../places/upriver';
import { Palms, Shoal } from './shoal';
import type { Spot } from './where';
import { draw, Tread } from './carry';
import type { Pull } from '../../../models/pull';
/** Smallfry as it is played: the gate, the row, the fish up through the tubs, the lid, one handful each up the stair, and the question. The rule is in game/tubs.ts, the words in story/small.ts, the numbers of the tubs in places/ten.ts, the fish in shoal.ts. Everything is told in the frame of the Tenth.
 * In a save: `st_open10` it may begin (the end of the third chapter, side.ts); `st_ten_in` they have let you in; `st_fish` the tub all of them are in; `st_ten_fish`, `st_ten_lid`; `st_ten` 1 to 3 and `st_d_ten`. Whoever is called away finds the evening where he left it. */
type Put = (q: Spot, r: number, label: string, fn: () => void, pri?: number) => void; type P2 = [number, number]; type P3 = [number, number, number];
const F = FRAMES[9], Q = Y10 - 0.03, S = flightOf(11), PI = Math.PI, KEEP = 'small.keeper', N = 41 /* forty, and the man of sixty */;
const V = (p: P3) => { const [x, z] = F.out(p[0], p[2]); return new THREE.Vector3(x, p[1], z); }, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, t: number) => a + (b - a) * t, soft = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); }, wrap = (a: number) => a - 2 * PI * Math.round(a / (2 * PI)), plain = (t: string) => t.replace(/[*]?~\S /g, ''), secs = (t: string) => 1.4 + plain(t).length * 0.05;
/** What is said while one goes on playing is never longer than two rows: it is cut between two sentences. */ export const cut = (l: string) => { const o: string[] = []; for (const q of l.split(/(?<=[.!?]"?) (?=\S)/)) { const m = o.at(-1); if (m !== undefined && (plain(m) + ' ' + plain(q)).length <= 84) o[o.length - 1] = m + ' ' + q; else o.push(o.length && l[0] === '*' ? '*~n ' + q.replace(/^~\S /, '') : q); } return o; };
const rnd = (i: number, k = 1) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
/** What one stands on, anywhere in the yard, on the flight and on the stair to the Eleventh. */
export function floor(x: number, z: number) { const d = X10(0) - x; if (Math.abs(x - S.x) < 1.9 && z < S.foot && z > S.z) return S.y0 + (Math.ceil(((S.foot - z) / (S.foot - S.z)) * 45) / 45) * (S.y1 - S.y0) - 0.02; if (z <= S.z) return S.y1 - 0.02; return d > STEPS.d && Math.abs(z - STEPS.z) < STEPS.wide / 2 ? treadAt(d) - 0.03 : Q; }
/** The row behind the gate, by size, and where he stands who has the wet sleeves. */
const ROW = { x: -63.85, z: 27.6, step: 0.41 }, rowAt = (i: number): P2 => [ROW.x, ROW.z - i * ROW.step], HOST: P2 = [-62.3, 10.2];
/** Two files on the left lane, the small ones in front. The first of them stands a step above the fish; the end of the row is still down in the yard. */
const files = (i: number, fish: number): [number, number, number] => { const back = i > 19, u = back ? i - 20 : i, i0 = Math.floor(fish), fx = mix(tubAt(i0)[0], tubAt(Math.min(11, i0 + 1))[0], fish - i0), head = Math.max(-75.9, fx - 1.5), x = head + u * 0.5 + (back ? 0.22 : 0) + 0.06 * rnd(i), z = (back ? 0.42 : 1.42) + 0.12 * (rnd(i, 2) - 0.5), over = x + 61.7; if (over > 0) return [-61.5 + (back ? 0.55 : 0) + 0.08 * rnd(i, 3), z - 0.35 - over, Math.atan2(-1.6, 3.7 + over)]; return [x, z, Math.atan2((fx - x) * 0.45, 3.4 - z)]; };
/** The way of the handful: across the yard, up the stair, to the bowl. */
const WAY: P2[] = [[-61.9, 9], [-62.2, S.foot + 0.6], [-62.2, S.z - 0.3], [-60.9, -29.6]], LONG = WAY.slice(1).reduce((l, p, i) => { l.push(l[i] + Math.hypot(p[0] - WAY[i][0], p[1] - WAY[i][1])); return l; }, [0]), END = LONG[3];
const way = (s: number): [number, number, number] => { let i = 0; while (i < 2 && s > LONG[i + 1]) i++; const a = WAY[i], b = WAY[i + 1], u = (s - LONG[i]) / (LONG[i + 1] - LONG[i]); return [mix(a[0], b[0], u), mix(a[1], b[1], u), Math.atan2(b[0] - a[0], b[1] - a[1])]; };
/** How far along it somebody is, and how far off. */ const along = (x: number, z: number): [number, number] => { let best: [number, number] = [0, 99]; for (let i = 0; i < 3; i++) { const a = WAY[i], b = WAY[i + 1], l = LONG[i + 1] - LONG[i], u = clamp(((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (l * l)), d = Math.hypot(x - mix(a[0], b[0], u), z - mix(a[1], b[1], u)); if (d < best[1]) best = [LONG[i] + u * l, d]; } return best; };
/** The place in the line that is yours, behind everybody else, so that you see them all going up before you; and how far apart they go. */ const MINE = N, APART = 0.62, LEADS = 5.2 + MINE * APART;
const BOWL = handAt(), STANDS: [number, number, number] = [-59.25, -30.79, 2.69];
/** Round the bowl, where hands go in; and where they wait afterwards, by size, so that everybody sees. */
const ring = (a: number, R: number): [number, number, number] => [BOWL[0] + Math.sin(a) * R, BOWL[2] + Math.cos(a) * R, a + PI], dips = (i: number) => ring(-1.85 + 0.62 * (i % 3), 1.12);
/** West of it, for on the other side is water: seven rows, the small ones in front, and the way from the stair stays free. */ const waits = (i: number) => { let r = 0, c = i; while (c >= 4 + r) c -= 4 + r++; return ring(-1.6 + (c + 0.5 * (r % 2)) * (0.78 / (3.5 + r)), 3.05 + 0.6 * r); };
/** The camera of the tubs stands at the foot and climbs with him: the tub with the fish, the next one and the one after it are always in the picture. `f`: which tub, `m`: which one he is at. */
export const view = (f: number, m: number): { p: P3; l: P3; f: number } => { const at = (q: number) => { const i = clamp(q, 0, 11), a = Math.floor(i), p = tubAt(a), n = tubAt(Math.min(11, a + 1)); return [mix(p[0], n[0], i - a), mix(p[1], n[1], i - a)]; }, /* whoever goes to a board far from them is not left out of it */ k = m > f + 2.6 ? m - 1 : m < f - 2.2 ? m + 1.6 : clamp(m, f - 0.6, f + 1.6), [x, y] = at(k), big = 1 + 0.035 * k; return { p: [x + 3.7 * big, y + 3.25 * big, 5.3], l: [x - 0.5, y + 0.1, 4.7], f: 50 }; };
/** Two hands closed over water, held before the chest; and the same two, open and down. */
const FEET = { l: { at: [0.1, 0] as P2, yaw: 0.1 }, r: { at: [-0.1, 0] as P2, yaw: -0.1 } }, HANDS = (at: P3, el: P3, f: P3, p: P3, fist: number, tilt = 0.06, nod = 0.24): Draw => ({ h: 0.98, by: [0, 0], hip: [0, 0.02, 0], chest: [0, tilt, 0], head: [0, nod, 0], L: { at, el, f, p, fist }, R: { at: [-at[0], at[1], at[2]], el: [-el[0], el[1], el[2]], f: [-f[0], f[1], f[2]], p: [-p[0], p[1], p[2]], fist }, ...FEET, sk: 0 });
const CUP = HANDS([-0.235, -0.36, 0.45], [1, -0.75, -0.35], [-0.5, 0.1, 0.8], [0.12, 1, -0.1], 0.38), DOWN = HANDS([-0.22, -0.62, 0.62], [1, -0.4, -0.3], [-0.2, -0.45, 0.9], [-0.3, 0.9, 0.2], 0.05, 0.42, 0.5), ARMS = /^(a[xyz]|b[xyz]|f[ab]|w[ab]|p[ab]|z[ab]|g[lr]|s[lr])$/;
const armsOf = (r: Rig, d: Draw) => { const j = solve(r, d), o: Record<string, number> = {}; for (const k in j) if (ARMS.test(k)) o[k] = j[k]; return o; };
/** For the tests: where forty people stand, wait and walk. */ export const PLACES = { row: rowAt, files, way, dips, waits, host: HOST, stands: STANDS, END, LEADS, MINE, APART, N };
type Part = 'gate' | 'row' | 'tubs' | 'lid' | 'hands' | 'after';
interface Kid extends Led { i: number; id: string; px: number; pz: number; path: [number, number][]; to: number; wait: number; v: number; /** water in the hands */ full: number; done: boolean; mood: number; moodT: number; hop: number; rig: Rig | null; arms?: [Record<string, number>, Record<string, number>]; open: number }

export class Smallplay {
  private rule: Tubs | null = null; private shoal: Shoal | null = null; private palms: Palms | null = null; private kids: Kid[] = []; private seat: Led | null = null; private him: Actor | null = null; private near = false; private T = 0; private L: TenthLife | undefined;
  private held = 0; private hand = 0; private eye = false; private busy = false; private gateK = 0; private lidK = 0; private bowl = 0; private helped = false; private day = -1; private runs = 0; private fed = 0; private over = new Float32Array(12); private at = 0;
  private lines: string[] = []; private said = 0; private who = ''; private calls: number[] = []; private callT = 6; private told = new Set<string>(); private end = 0; private slips = 0; private since = 0;
  /** the line up the stair: how far its head is, how full your hands are, and for how long you have been too fast */ private head = -1; private full = 0; private fast = 0; private spilled = false; private mine: Record<string, number> | null = null; private emptied = false;
  /** for the tools: what is going on, and when it began */ step = ''; log: [string, number][] = [];
  constructor(private g: Game, private tales: Tales, private place: () => TenthLife | undefined, private gateway: () => NinthLife | undefined, private above: () => EleventhLife | undefined) { VOICES[KEEP] = { name: W.keeper.name, pitch: W.keeper.pitch }; }
  private get f() { return this.g.s.flags; } private num(k: string) { return +(this.f[k] ?? 0); }
  private mark(s: string) { this.step = s; this.log.push([s, +this.g.w.time.toFixed(2)]); }
  /** Which part of the evening comes next. */
  get part(): Part { const f = this.f; return f.st_ten ? 'after' : !f.st_ten_in ? 'gate' : !f.st_ten_fish ? 'tubs' : !f.st_ten_lid ? 'lid' : 'hands'; }
  /** Dusk, and the night after it: until it is over nobody goes to bed. */ private get eve() { const h = this.g.w.hour; return h >= 18.6 || h < 5; }
  /** The forty are here. */ private get on() { return this.part !== 'after' && this.eve && !!this.f.st_open10; }
  private me(): P2 { return F.into(this.g.pl.p.x, this.g.pl.p.z); }
  private spot(x: number, z: number, yaw = 0): Spot { const [a, b] = F.out(x, z); return [a, b, yaw + F.ry, floor(x, z)]; }

  // ── words under the picture
  private speak(l: string) { this.who = l[0] === '*' || l[0] === '"' ? '' : KEEP; const g = this.g; g.ui.hush(true); g.ui.say(plain(l)); this.said = secs(l); const r = this.who ? this.him?.rig : null; if (r) { const D = direct(l); r.face.talk = Math.min(4, D.text.length / 24); r.face.beat++; if (D.cues[0]) r.face.mood = D.cues[0].mood; } }
  private tell(...l: string[]) { this.lines.push(...l.flatMap(cut)); if (this.said <= 0) this.speak(this.lines.shift()!); }
  private hush() { if (this.said > 0 || this.lines.length) { this.said = 0; this.lines = []; this.g.ui.hush(false); this.g.ui.say(''); } }
  /** One of them calls, if nobody else is speaking and it is a while ago: each of them once in an evening. */
  private call(n = -1) { if (this.callT > 0 || this.said > 0 || this.lines.length) return; const i = this.low; n = n >= 0 ? n : W.calls.findIndex(([t, _], k) => !this.calls.includes(k) && (t === i || (t < 0 && k !== 1 && (k === 0 || i > 4)))); if (n < 0 || this.calls.includes(n)) return; this.calls.push(n); this.callT = 5.5; this.tell(W.calls[n][1]); const k = this.kids[Math.floor(rnd(n, 5) * 12)]; if (k?.rig) { k.rig.face.talk = 1.6; k.rig.face.beat++; } }
  private get low() { return this.rule?.low ?? this.num('st_fish'); }

  // ── what one can do here
  /** Whoever has them in his hands can do nothing else with them. */ get laden() { return this.full > 0 && this.head >= 0; }
  uses(put: Put) {
    if (!this.near || this.busy || !this.f.st_open10) return; const g = this.g, part = this.part, wait = (q: Spot) => put(q, 2.4, W.use.wait, () => this.tales.scene(() => sit(g, { to: 19.2, at: { x: q[0], z: q[1], y: q[3], yaw: q[2] } })));
    if (part === 'after') { if (this.rule) this.boards(put); return; }
    if (!this.eve) { wait(part === 'gate' ? this.spot(-61.7, 32.4, PI) : this.spot(-64.6, 21.4, PI / 2)); return; }
    if (part === 'gate') put(this.spot(-63.2, 31.6, PI), 2.4, W.use.listen, () => this.knock(), 2);
    if (part === 'row' || (part === 'tubs' && !this.told.has('tubs'))) return; if (part === 'tubs') this.boards(put); if (part === 'lid') put(this.spot(-74.6, 7.4), 3, W.use.lid, () => this.tales.scene(() => this.off()), 2); if (part === 'hands') { if (this.head < 0) put(this.spot(-61.8, 8.4), 3.4, W.use.hands, () => this.tales.scene(() => this.fill()), 2); else if (this.full > 0) put(this.spot(...STANDS), 1.9, W.use.bowl, () => this.tales.scene(() => this.empty()), 3); else if (this.him) put([this.him.x, this.him.z, 0, this.him.y], 2.8, W.use.ask, () => this.question(), 2); }
  }
  /** The end of the pole one stands at. */ private boards(put: Put) { const [x, z] = this.me(); let b = 0, d = 1.0; for (let k = 1; k <= TOP; k++) { const [a, c] = standAt(k), e = Math.hypot(a - x, (c - z) * 0.55); if (e < d) { d = e; b = k; } } this.at = b; /* while somebody speaks, or he holds it already, there is no label; but the key stays with the board, and does not reach whoever has come along */ if (b) { const p = poleAt(b); put([...F.out(p.x, p.end), 0, p.y + p.up + 0.1] as unknown as Spot, 2.4, this.held || this.said > 0 ? '' : W.use.lift, () => {}, 4); } }

  // ── the gate, the row, and he with the wet sleeves
  private shot(p: P3, l: P3, f = 46, k = 1e3) { this.g.cutCam = { p: V(p), l: V(l), f, k }; }
  private cue: Cue = what => {
    this.log.push([what, +this.g.w.time.toFixed(2)]); const g = this.g, all = V([-63.8, Y10 + 1, 20]); if (what === 'say') { g.au.play('taps', all.x, all.y, all.z, 0.8); g.w.fx.after(0.7, () => g.au.play('forty', all.x, all.y, all.z, this.gateK > 0.5 ? 1.1 : 0.7)); }
    if (what === 'again') for (const t of [0.2, 4]) g.w.fx.after(t, () => g.au.play('forty', all.x, all.y, all.z, 0.7)); if (what === 'run') for (let i = 0; i < 26; i++) g.w.fx.after(0.1 + i * 0.05, () => g.au.play('step-stone', all.x + 3 * rnd(i) - 1, all.y, all.z + 8 * rnd(i, 2) - 4, 0.45));
    if (what === 'open') { this.f.st_ten_in = 1; this.line('row', true); this.gateK = 0.001; g.au.play('door', all.x, all.y, all.z); this.shot([-61.0, Y10 + 1.75, 33.4], [-63.7, Y10 + 0.75, 24.5], 48, 3); }
    if (what === 'all') { for (const k of this.kids) if (k.rig) { k.rig.face.talk = 3.2; k.rig.face.beat++; } if (this.head < 0) { g.au.play('forty', all.x, all.y, all.z, 1); this.shot([-60.4, Y10 + 1.55, 11.6], [-63.8, Y10 + 0.85, 16.5], 50); } else this.shot([-59.9, S.y1 + 1.35, -29.6], [-61.9, S.y1 + 0.85, -31.6], 50, 4); } if (what === 'you') g.cutCam = null;
    if (what === 'near') this.shot([-73.0, tubAt(11)[1] + 1.75, 5.9], [-74.55, tubAt(11)[1] + 1.0, 3.35], 36, 3); if (what === 'sneeze') { if (this.seat) this.seat.lookP = -0.3; const p = V(tubAt(11)); g.w.fx.after(0.5, () => { g.au.play('sneeze', p.x, p.y + 1, p.z); if (this.seat) this.seat.lookP = 0.5; }); } if (what === 'slide') { this.lidK = Math.max(this.lidK, 0.001); const p = V(tubAt(11)); g.au.play('lid', p.x, p.y + 0.6, p.z); }
    if (what === 'row') { this.shot([-73.6, tubAt(11)[1] + 1.45, 4.6], [-76.4, tubAt(11)[1] + 0.95, 1.9], 44); }
  };
  private knock() { const g = this.g; this.mark('gate'); this.shot([-60.6, Y10 + 1.9, 35.2], [-63.4, Y10 + 1.25, 29.6], 46, 4); g.pl.yaw = PI + F.ry; g.talk('you', c => gate(c as SC, this.cue), () => { g.cutCam = null; g.camSnap = 0.8; g.yaw = F.ry; g.pitch = -0.1; this.mark('row'); g.save(); }); }
  private greet() { const g = this.g; this.told.add('greet'); this.mark('keeper'); g.talk(KEEP, c => keeper(c as SC, this.cue), () => { g.cutCam = null; this.told.add('keeper'); this.goTubs(); this.mark('walk'); }); }
  private goTubs() { const him = this.him; if (him) { him.aim = null; this.stand(this.host()); } for (const k of this.kids) this.send(k, files(k.i, this.low), 0.16 * (N - k.i), true); }
  private lecture() { const g = this.g; this.told.add('tubs'); this.mark('tubs'); g.talk(KEEP, function* () { yield* W.tubs; }, () => { g.cutCam = null; this.callT = 7; g.save(); }); this.shot([-59.4, Y10 + 2.6, 6.6], [-66.5, Y10 + 1.0, 4.0], 52, 3); }

  // ── the forty
  private line(where: 'row' | 'tubs' | 'way' | 'top', cut = false) { for (const k of this.kids) { const [x, z, yaw] = where === 'row' ? [...rowAt(k.i), PI / 2] as [number, number, number] : where === 'tubs' ? files(k.i, this.low) : where === 'top' ? waits(k.i) : way(this.slot(k.i)); if (cut) { k.path = []; k.px = x; k.pz = z; k.to = yaw; this.set(k, x, z, yaw, 0); } else this.send(k, [x, z, yaw], 0); } }
  private slot(i: number) { /* by size, the small ones first */ return Math.max(this.head, 0) - i * APART; }
  private set(k: Kid, x: number, z: number, yaw: number, go: number) { k.px = x; k.pz = z; const [a, b] = F.out(x, z); k.x = a; k.z = b; const y = floor(x, z); k.y = go ? k.y + (y - k.y) * 0.25 : y; k.yaw = yaw + F.ry; k.go = go; }
  private send(k: Kid, [x, z, yaw]: [number, number, number], wait: number, round = false) { k.path = round && k.pz > 6 ? [[-61.0 + 0.3 * rnd(k.i, 6), 8.6], [-61.1 + 0.3 * rnd(k.i, 7), 1.4], [x, z]] : [[x, z]]; k.to = yaw; k.wait = wait; }
  private crowd(L: TenthLife) {
    const F0 = L.folk; if (!this.kids.length) for (let i = 0; i < N; i++) { const id = i < 40 ? 'tf.k' + i : 'tf.sixty'; this.kids.push({ i, id, x: 0, y: Q, z: 0, yaw: 0, go: 0, px: 0, pz: 0, path: [], to: 0, wait: 0, v: 0.95 + 0.3 * rnd(i), full: 0, done: false, mood: 0, moodT: 0, hop: 0, rig: null, open: 0 }); }
    for (const k of this.kids) F0.led.set(k.id, k); this.seat ??= { x: 0, y: 0, z: 0, yaw: 0, go: 0 }; F0.led.set('tf.lid', this.seat); F0.away.add('tf.wet'); const wet = F0.people.find(b => b.own.id === 'tf.wet'); if (wet) { wet.here = false; if (wet.rig) wet.rig.root.visible = false; } this.sitter(); const p = this.part; this.line(p === 'gate' ? 'row' : 'tubs', true);
    const o = this.host(); this.him ??= this.g.w.actors.extra(KEEP, PUPILS.find(q => q.id === 'tf.wet')!.look, ...this.world(o[0], o[1]), F.ry + o[2]); this.him.who.role = W.keeper.role; this.stand(o, true); if (this.f.st_ten_put) this.atop();
  }
  /** They have all had their hands in it, and wait at the bowl for what you say. */ private atop() { this.head = END + 60 * APART; this.emptied = true; this.full = 0; this.bowl = 1; for (const k of this.kids) { k.full = k.open = 0; k.done = true; k.path = []; } this.line('top', true); this.stand(this.host(), true); }
  private world(x: number, z: number): P3 { const [a, b] = F.out(x, z); return [a, floor(x, z), b]; }
  /** Where he is, who keeps them: at the end of the row, above the fish, at the bowl. */ private host(): [number, number, number] { if (this.head >= 0) return [-60.75, -32.75, 1.35]; if (this.part === 'gate' || !this.told.has('keeper') && this.part === 'tubs' && !this.num('st_fish')) return [...HOST, 0.25]; const i = this.low, [x] = tubAt(Math.min(11, i + 1)); return [Math.max(-76.2, x - 1.7), 2.3, 1.0]; }
  private stand([x, z, yaw]: [number, number, number], cut = false) { const a = this.him; if (!a) return; const [X, y, Z] = this.world(x, z); a.hx = X; a.hz = Z; a.hyaw = yaw + F.ry; this.round = []; if (cut) { this.g.w.actors.place(a, X, y, Z, yaw + F.ry); a.run = 0; } else if (Math.hypot(a.x - X, a.z - Z) > 0.5) { const [ax, az] = F.into(a.x, a.z); this.round = az > 5 && z < 5 ? [[-60.9, 8.4], [-61.1, 2.4], [x, z]] : [[x, z]]; this.on1(a); } else a.run = 0; }
  /** the corners he goes round */ private round: P2[] = []; private on1(a: Actor) { const q = this.round.shift(); if (!q) { a.run = 0; return; } [a.tx, a.tz] = F.out(...q); a.run = 1.25; }
  /** She on the lid; when it slides she is beside it at once, and looks into it like everybody else. */ private sitter() { const s = this.seat!, u = soft(this.lidK * 1.3), [x, y, z] = tubAt(11), at = V([x + 0.3 + 0.5 * u, mix(LIDTOP - 0.33, y - 0.03, u) + 0.35 * Math.sin(u * PI), z - 0.05 - 1.35 * u]); s.x = at.x; s.y = at.y; s.z = at.z; s.yaw = F.ry + mix(PI / 2 + 0.15, -0.5, u); s.mode = u < 0.5 ? 'sit' : 'idle'; s.lookP = u > 0.9 ? 0.4 : s.lookP; }
  private kidsStep(dt: number, L: TenthLife) {
    const [mx, mz] = this.me(), walking = this.head >= 0, fish = this.rule; for (const k of this.kids) {
      k.rig ??= L.folk.people.find(b => b.own.id === k.id)?.rig ?? null; let go = 0, x = k.px, z = k.pz, yaw = k.yaw - F.ry;
      if (walking && !k.done) { /* in the line: the ones before you go on, the ones behind you wait for you */ const s = this.slot(k.i); if (s < END - 0.2) { const [a, b, q] = way(s), side = 0.16 * (rnd(k.i, 8) - 0.5), v = Math.hypot(a - x, b - z) / Math.max(dt, 1e-3); x = a + side * Math.cos(q); z = b; yaw += wrap(q - yaw) * (1 - Math.exp(-dt * 6)); go = clamp(v, 0, 1.3); } else { k.done = true; const d = dips(k.i); k.path = [[d[0], d[1]]]; k.to = d[2]; k.wait = 0; k.open = 0.001; } }
      else if (k.wait > 0) k.wait -= dt; else if (k.path.length) { const [a, b] = k.path[0], dx = a - x, dz = b - z, l = Math.hypot(dx, dz), s = k.v * (walking ? 1 : 1.12) * dt; if (l <= s) { x = a; z = b; k.path.shift(); } else { x += (dx / l) * s; z += (dz / l) * s; const h = Math.atan2(dx, dz); yaw += wrap(h - yaw) * (1 - Math.exp(-dt * 8)); go = k.v; } }
      else yaw += wrap(k.to - yaw) * (1 - Math.exp(-dt * 4));
      this.set(k, x, z, yaw, go); /* where they look */ let look = 0, down = 0; if (!go) { const at: P2 = this.part === 'gate' || !this.told.has('keeper') && !walking ? [mx, mz] : walking ? [BOWL[0], BOWL[2]] : fish ? [tubAt(fish.low)[0], tubAt(fish.low)[2]] : [mx, mz]; look = clamp(wrap(Math.atan2(at[0] - x, at[1] - z) - yaw), -0.9, 0.9); down = walking || !fish ? 0.12 : 0.3 + 0.1 * Math.sin(this.T * 0.9 + k.i * 2.1); } if (k.moodT > 0 && (k.moodT -= dt) <= 0 && k.rig) k.rig.face.mood = 0; if (k.moodT > 0) down -= 0.35; k.look = (k.look ?? 0) + (look - (k.look ?? 0)) * (1 - Math.exp(-dt * 4)); k.lookP = (k.lookP ?? 0) + (down - (k.lookP ?? 0)) * (1 - Math.exp(-dt * 5));
      /* on their toes, now and then, when something happens down there */ if (k.hop > 0) { k.hop = Math.max(0, k.hop - dt * 1.6); k.y += 0.07 * Math.abs(Math.sin(k.hop * PI * 2)) ; }
      if (k.open > 0 && k.path.length === 0 && k.wait <= 0) { k.open += dt; if (k.open > 0.35 && k.full > 0) { k.full = 0; if (k.i % 2) this.g.au.play('tub-9', k.x, k.y + 0.6, k.z, 0.35); } if (k.open > 1.15) { k.open = 0; const w = waits(k.i); k.path = [[w[0], w[1]]]; k.to = w[2]; } }
      const r = k.rig; if (r) { if (k.full > 0 || k.open > 0) { k.arms ??= [armsOf(r, CUP), armsOf(r, DOWN)]; const d = k.open > 0 && !k.path.length ? soft(k.open * 3) * soft((1.2 - k.open) * 4) : 0; r.hold ??= { j: {}, w: 0 }; const [a, b] = k.arms; for (const n in a) r.hold.j[n] = mix(a[n], b[n], d); r.hold.w = Math.min(1, r.hold.w + dt * 3); } else if (r.hold) { r.hold.w -= dt * 3; if (r.hold.w <= 0) r.hold = undefined; } }
    }
  }
  private feel(letter: string, sec: number, share = 1) { const m = direct(`~${letter} x`).cues[0]?.mood ?? 0; for (const k of this.kids) if (rnd(k.i, this.T) < share && k.rig) { k.rig.face.mood = m; k.moodT = sec * (0.7 + 0.6 * rnd(k.i, 9)); } }

  // ── the tubs
  private lifts(dt: number) {
    const g = this.g, R = this.rule!, [x] = this.me(), use = g.state === 'play' && !!this.at && g.inp.down('use') && g.pl.mode === 'ground'; if (this.held && (!use || this.at !== this.held)) this.held = 0; if (!this.held && use) { this.held = this.at; this.helped = true; } void x; const k = this.held; g.pl.most = k ? 0.02 : 0;
    if (k) { const p = poleAt(k), a = V([p.x, 0, p.fork]); g.pl.yaw += wrap(Math.atan2(a.x - g.pl.p.x, a.z - g.pl.p.z) - g.pl.yaw) * (1 - Math.exp(-dt * 10)); } if (this.at && !this.helped && this.part === 'tubs' && this.said <= 0) { this.helped = true; g.ui.hint(W.help(g.inp.label('use')), 6); }
    this.hand += ((this.at && (k || R.board[this.at] > 0) ? 1 : 0) - this.hand) * (1 - Math.exp(-dt * 12)); const n = k || this.at; if (n && this.hand > 0.02) { const p = poleAt(n), b = R.board[n], y = p.y - 0.03 + p.up + (p.up - p.top - LIFT * b) * ((p.end - p.fork) / (p.fork - p.board)), h = V([p.x, y + 0.045, p.end - 0.05]); (g.proofs as unknown as { hand: unknown }).hand = { w: this.hand, x: h.x, y: h.y, z: h.z, s: -1 }; }
    for (let left = Math.min(dt, 0.1); left > 1e-6; left -= 1 / 120) R.step(Math.min(left, 1 / 120), q => q === k); this.hear(); this.water(dt);
  }
  private hear() {
    const g = this.g, R = this.rule!, on = this.on && this.part === 'tubs'; for (const { what, i } of R.events.splice(0)) { const p = V(tubAt(i)); this.log.push([what + i, +g.w.time.toFixed(2)]);
      if (what === 'up' || what === 'down') g.au.play('board-' + what, p.x, p.y + 0.5, p.z, what === 'down' ? 0.9 : 0.7); if (what === 'over') { g.au.play('splash', p.x, p.y + 0.5, p.z, 0.5); if (on) this.kids.forEach(k => { if (Math.hypot(k.px - tubAt(i)[0], k.pz - tubAt(i)[2]) < 3) k.hop = 1; }); }
      if (!on) continue; if (what === 'go') for (const k of this.kids) if (rnd(k.i, i) < 0.35) k.hop = 0.5 + rnd(k.i, 3);
      if (what === 'flood') { this.shoal && (this.shoal.shy = 1); this.feel('!', 1.6, 0.7); } if (what === 'low') { g.au.play('gasp', p.x, p.y + 1, p.z); this.feel('O', 2.2); if (!this.told.has('low')) { this.told.add('low'); this.tell(...W.low); } }
      if (what === 'flood' || what === 'pim' || what === 'left') { /* whoever keeps at the wrong board is told once more what it is about */ if (this.rule!.next.why === 'room' && ++this.slips > 2 && this.said <= 0) { this.slips = 0; this.tell(cut(W.sixth[0])[1]); } }
      if (what === 'pim' || what === 'left') this.call(1); if (what === 'all') { this.slips = 0; this.f.st_fish = i; this.feel('j', 2.4, 0.5); for (const k of this.kids) this.send(k, files(k.i, i), 0.3 + 2.6 * rnd(k.i, i + 4)); this.stand(this.host()); if (i === 4 && !this.told.has('sixth')) { this.told.add('sixth'); this.tell(...W.sixth); } else this.g.w.fx.after(0.9, () => this.call()); if (i < TOP) g.save(); }
      if (what === 'end') { this.f.st_ten_fish = 1; this.mark('fish'); this.end = 1.6; g.save(); } }
  }
  private water(dt: number) { const R = this.rule!, run = this.L!.run, g = this.g; for (let i = 0; i <= TOP; i++) { run.tub[i] = seen(R.level[i]); run.board[i] = R.board[i]; run.runs[i] = R.run[i] * R.board[i]; if (R.level[i] >= 0.998 && i && (R.run[i + 1] ?? 0) > 0.1) { if ((this.over[i] -= dt) < 0) { this.over[i] = 0.22; const a = rnd(i, this.T) * 6.28, p = tubAt(i), r = TUBS[i].r + 0.04, q = V([p[0] + Math.cos(a) * r, p[1] + TUBS[i].h * 0.8, p[2] + Math.sin(a) * r]); g.w.fx.splash(q.x, q.y - 0.25, q.z, 0.22); } } } if ((this.runs -= dt) < 0) { this.runs = 0.36; for (let k = 1; k <= TOP; k++) if (R.run[k] * R.board[k] > 0.1) { const p = V(tubAt(k)); g.au.play('tub-' + k, p.x, p.y + 0.3, p.z, 0.8 * R.run[k]); } } }
  /** The picture climbs with him: from the foot, over the tubs. */
  /** While he is at the boards, or has them in his hands, nobody is sent for; and what the key does stands over his head, for the middle of the picture belongs to the tubs. */ private quiet = false;
  private corner() { const g = this.g, on = this.eye || this.laden; if (this.eye && g.state === 'play') { const p = g.pl.p, q = toScreen(new THREE.Vector3(p.x, p.y + 1.66, p.z), g.w.cam); g.ui.work(true, { x: clamp((q.x + 1) / 2 - 0.03, 0.02, 0.75), y: clamp((q.y + 1) / 2, 0.2, 0.88) }); } else if (on) g.ui.work(true); else if (this.quiet) g.ui.work(false); this.quiet = on; }
  private look(dt: number) {
    const g = this.g, [x, z] = this.me(), lane = z > 5.6 && z < 9 && x < -60.7 && x > -77.4 && g.pl.mode === 'ground' && g.pl.p.y < Y10 + 5, want = !this.busy && g.state === 'play' && !!this.rule && lane && (this.part === 'tubs' ? this.told.has('tubs') : this.part === 'after' || this.end > 0); if (!want) { if (this.eye && g.state !== 'menu') { this.eye = false; if (g.cutCam) { g.cutCam = null; g.camSnap = 0.9; } } return; }
    let i = 0; while (i < 11 && x < tubAt(i)[0] - 0.45) i++; const m = i + (x - tubAt(i)[0]) / (tubAt(Math.max(0, i - 1))[0] - tubAt(i)[0] || 1) * -1, v = this.part === 'after' ? view(m, m) : view(this.low, clamp(m, 0, 11)), p = V(v.p), l = V(v.l); g.cutCam = { p, l, f: v.f, k: this.eye ? 2.6 : 3.4 }; this.eye = true; /* up is along the lane, whatever the eye does */ g.yaw = PI / 2 + F.ry; g.pitch = -0.3; void dt;
  }

  // ── the lid
  private *off(): Co {
    const g = this.g; this.busy = true; this.hush(); g.ui.letterbox(true); this.mark('lid'); this.line('tubs'); this.shot([-71.6, tubAt(11)[1] + 2.3, 6.4], [-75.0, tubAt(11)[1] + 0.8, 4.2], 44, 3); yield 0.9; g.talk('you', c => lid(c as SC, this.cue)); yield () => g.state !== 'talk'; g.state = 'cine'; g.ui.letterbox(true);
    /* three seconds without a word */ const [x, y, z] = tubAt(11), h = y + TUBS[11].h; this.mark('grass'); this.shot([x + 1.25, h + 1.2, z + 0.75], [x + 0.02, h - 0.12, z - 0.06], 34, 5); yield () => this.lidK >= 1; this.shot([x + 0.98, h + 1.0, z + 0.6], [x + 0.01, h - 0.06, z - 0.08], 34, 1.6); yield 3; this.f.st_ten_lid = 1; g.save();
    g.talk(KEEP, c => grass(c as SC, this.cue)); yield () => g.state !== 'talk'; this.mark('carry'); yield* this.fill();
  }
  // ── one handful
  private *fill(): Co {
    const g = this.g; this.busy = true; this.hush(); g.state = 'cine'; g.ui.letterbox(true); yield* g.cut(() => {
      this.lidK = 1; this.head = LEADS; this.full = 1; this.emptied = false; this.fast = 0; this.bowl = 0; const s = this.head - (MINE + 0.7) * APART, [x, z, q] = way(s), p = this.world(x, z); g.pl.place(p[0], p[1] + 0.03, p[2], q + F.ry); const a = g.s.ally ? g.w.actors.by.get(g.s.ally) : null; if (a) { const [u, w, e] = way(Math.max(0, s - 1)), b = this.world(u, w); g.w.actors.place(a, b[0], b[1], b[2], e + F.ry); a.hide = false; }
      for (const k of this.kids) { k.full = 1; k.done = false; k.open = 0; k.path = []; k.wait = 0; } this.line('way', true); if (this.rule) this.rule.fish.fill(0); this.stand(this.host(), true); if (this.seat) this.seat.mode = 'idle'; this.shot([-50.5, Y10 + 4.6, -3.5], [-62.4, Y10 + 2.9, -14.0], 52); }, '#1d1820');
    this.mark('hands'); this.go = true; g.ui.say(plain(W.hands)); let t = 0; const t0 = g.w.time, q = g.pl.p, a = g.pl.yaw, k = g.rig.root.scale.y || 1, by = (x: number, y: number, z: number) => new THREE.Vector3(q.x + Math.cos(a) * x + Math.sin(a) * z, q.y + y * k, q.z - Math.sin(a) * x + Math.cos(a) * z), NEAR = 3.4; /* first what one has in one's own hands, then all of them on the stair, without a word */ yield () => { t = g.w.time - t0; if (t < NEAR) { g.cutCam = { p: by(0.16 - 0.02 * t, 1.74, 0.95), l: by(0, 1.1, 0.3), f: 28, k: 1e3 }; if (g.skip) { g.skip = false; t = 99; } return t > 98; } g.ui.say(''); const u = soft((t - NEAR) / 5.5); g.cutCam = { p: V([-50.5 - 1.2 * u, Y10 + 4.6 + 1.2 * u, -3.5 - 1.6 * u]), l: V([-62.4, Y10 + 2.9 + 0.8 * u, -14.0 - 1.2 * u]), f: 52, k: t < NEAR + 0.1 ? 1e3 : 60 }; return t > NEAR + 5.8 || g.skip; }; g.ui.say(''); g.skip = false; g.ui.letterbox(false); this.busy = false; g.cutCam = null; g.camSnap = 0; g.yaw = g.pl.yaw + PI; g.pitch = -0.14; this.mark('stair');
  }
  /** the line goes */ private go = false; /** and then he asks */ private asks = false;
  private carry(dt: number) {
    const g = this.g, p = g.pl, [x, z] = this.me(), [s, off] = along(x, z); if (this.go) { /* they go on by themselves, and wait a little for whoever dawdles behind them */ const gap = this.head - (N - 1) * APART - s; this.head = Math.min(END + N * APART + 1, this.head + (this.full > 0 && !this.busy ? clamp(1.12 - 0.09 * gap, 0.62, 1) : 1) * dt); }
    if (this.full > 0) { this.fast = Math.max(0, this.fast - dt); if (!this.busy && g.state === 'play' && g.inp.down('sprint') && p.speed > 0.2) { if (this.fast < 2.6) { const h = this.palm(g.rig); if (h) g.w.fx.splash(h.x, h.y - 0.5, h.z, 0.2); g.au.play('tub-8', p.p.x, p.p.y + 1, p.p.z, 0.7); this.full = Math.max(0.45, this.full - 0.12); if (!this.spilled) { this.spilled = true; this.tell(W.run); } } this.fast = 3.4; } p.most = this.fast > 0 ? 0.55 : 0.98; if (off > 16 || p.mode !== 'ground') { this.fed += dt; if (this.fed > (off > 16 ? 0 : 1.2)) this.lose(); } else this.fed = 0; } else if (!this.held) p.most = 0;
    const r = g.rig; if (this.step === 'open' && !this.emptied) { /* drawn by hand (`empty`) */ } else if (this.full > 0) { r.hold ??= { j: (this.mine ??= armsOf(r, CUP)), w: 0 }; r.hold.w = Math.min(1, r.hold.w + dt * 3); const c = g.s.ally ? g.w.actors.by.get(g.s.ally)?.rig : null; if (c) { c.hold ??= { j: armsOf(c, CUP), w: 0 }; c.hold.w = 1; } } else this.free(r, dt);
  }
  private free(r: Rig, dt: number) { if (r.hold) { r.hold.w -= dt * 3; if (r.hold.w <= 0) r.hold = undefined; } const c = this.g.s.ally ? this.g.w.actors.by.get(this.g.s.ally)?.rig : null; if (c?.hold) { c.hold.w -= dt * 3; if (c.hold.w <= 0) c.hold = undefined; } }
  /** He has gone off with them, or jumped: they are given to somebody else, and the line stands below again and waits. */ private lose() { this.fed = 0; this.full = 0; this.go = false; this.head = -1; this.g.pl.most = 0; for (const k of this.kids) { k.full = 0; k.open = 0; k.done = false; } this.line('tubs', true); this.stand(this.host(), true); this.mark('lost'); }
  /** The middle between two hands. */ private palm(r: Rig | null | undefined) { if (!r) return null; r.hL.updateWorldMatrix(true, false); r.hR.updateWorldMatrix(true, false); const a = r.hL.localToWorld(new THREE.Vector3(0, -0.07, 0.03)), b = r.hR.localToWorld(new THREE.Vector3(0, -0.07, 0.03)); return trueAt(a.add(b).multiplyScalar(0.5)); }
  private shine(dt: number) {
    if (this.head < 0 && !this.palms) return; const g = this.g, p = (this.palms ??= new Palms(g.w.sc, 44)); p.begin(dt, g.pl.p); if (this.head >= 0) { const put = (r: Rig | null | undefined, full: number, size: number) => { if (!r?.root.visible || full <= 0) return; const h = this.palm(r)!; h.y += 0.024 * size; p.put(h, r.root.rotation.y, size, full); }; for (const k of this.kids) put(k.rig, k.full, 0.8); put(g.rig, this.full, 1); const c = g.s.ally ? g.w.actors.by.get(g.s.ally) : null; if (c && !c.hide && c.rig?.hold) put(c.rig, this.emptied ? 0 : 1, 1); } p.end();
  }
  private *empty(): Co {
    const g = this.g; let last = g.w.time; const dt = () => { const d = Math.min(0.05, g.w.time - last); last = g.w.time; return d; }; this.busy = true; this.hush(); g.ui.letterbox(true); this.mark('bowl'); const [bx, by, bz] = BOWL, P = this.spot(...STANDS); g.ui.place('', '', 0.01); const said = cut(W.open).map(plain); g.ui.say(said[0]); this.shot([-57.35, S.y1 + 2.1, -29.5], [bx - 0.55, by + 0.1, bz + 0.15], 46, 3); const there = stroll(g, [[P[0], P[1]]], P[3], 0.9, P[2], dt, v => { g.pl.speed = v; }); yield there; g.pl.speed = 0; g.pl.v.set(0, 0, 0);
    /* a step up to it, hands down, open; they stay for a moment; gone. Behind it the dark water of the Eleventh, and the first mist */ this.mark('open'); this.shot([-57.3, S.y1 + 1.6, -30.7], [bx - 0.42, by + 0.24, bz + 0.3], 44, 2); let t = 0; last = g.w.time; const yaw = P[2], me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }, T = new Tread(), size = g.rig.root.scale.y || 1, f = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), l = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), from = new THREE.Vector3(P[0], P[3] + 0.02, P[1]), b = V(BOWL), to = b.clone().addScaledVector(f, -0.94).setY(from.y); if (g.rig.hold) g.rig.hold.w = 0;
    try { yield () => { const d = dt() * (g.skip ? 4 : 1); t += d; me.t += d; const go = soft(t / 0.9), down = soft((t - 0.7) / 1) * (1 - soft((t - 5.6) / 1)), open = soft((t - 1.6) / 0.6) * (1 - soft((t - 6) / 0.6)), p = from.clone().lerp(to, go), mid = p.clone().addScaledVector(f, mix(0.27, 0.74, down)); mid.y = mix(p.y + 1.07 * size, b.y - 0.01, down); g.pl.place(p.x, p.y, p.z, yaw); const hands = [1, -1].map(s => mid.clone().addScaledVector(l, s * mix(0.075, 0.17, open))) as [THREE.Vector3, THREE.Vector3];
      const as = draw({ p, yaw, h: 0.985 - 0.07 * down, tilt: 0.05 + 0.66 * down, nod: 0.2 + 0.1 * down, feet: T.step(Math.max(d, 1e-3), p, yaw, 0.2, 0.09), hands }, size); for (const [H, s] of [[as.L, 1], [as.R, -1]] as const) { H.f = [-0.72 * s * (1 - open), -0.25 * down, 0.62 + 0.3 * open]; H.p = [0.12 * s - 0.5 * s * open, 1 - 0.3 * open, -0.1]; H.fist = 0.36 * (1 - open); H.el = [s, -0.6, -0.4]; } me.as = as; g.rope = me;
      g.ui.say(t < 1.1 ? said[0] : t > 2.3 && t < 6 ? said[1] : ''); if (t > 1.75 && this.full > 0) { this.full = 0; this.emptied = true; this.f.st_ten_put = 1; g.au.play('tub-10', undefined, undefined, undefined, 0.8); } this.bowl = t < 1.75 ? 0 : t < 4.8 ? 0.02 + 0.33 * soft((t - 1.75) / 0.8) : 0.35 + 0.65 * clamp((t - 4.8) / 2.6); return t > 7.8; }; } finally { g.rope = null; } g.skip = false; g.pl.place(from.x, from.y, from.z, yaw); g.ui.say(''); g.ui.letterbox(false);
    /* whoever has not had his turn has had it meanwhile */ yield* g.cut(() => { const b = this.bowl; this.atop(); this.bowl = b; g.cutCam = null; }, '#1d1820'); this.busy = false; this.asks = true; g.save();
  }
  private question() { const g = this.g; this.asks = false; this.mark('ask'); g.talk(KEEP, c => ask(c as SC, this.cue), () => { g.cutCam = null; g.camSnap = 0.6; if (this.f.st_ten) { this.rule = null; this.mark('done'); g.w.fx.after(0.5, () => this.bowl = 1); } g.save(); }); }

  // ── what goes on by itself
  tick(dt: number) {
    const L = (this.L = this.place()), g = this.g, p = g.pl.p, c = F.out(-66, 6), near = !!L && !!this.f.st_open10 && p.y > -100 && Math.hypot(p.x - c[0], p.z - c[1]) < 78; { /* what is chalked on the gate, and whether it is open, one sees from the Ninth */ const G = this.gateway()?.run; if (G) { const in_ = !!this.f.st_open10 && !!this.f.st_ten_in; if (!in_) this.gateK = 0; else if (this.gateK < 1) this.gateK = this.step === 'gate' && this.gateK > 0 ? Math.min(1, this.gateK + dt / 1.3) : 1; if (this.f.st_open10) { G.gate = soft(this.gateK); G.chalk = this.num('st_ten') === 1 ? 1 : this.num('st_ten') === 2 ? 2 : 0; } } }
    if (!near) { if (this.near) this.drop(); return; } if (!this.near) { this.near = true; this.since = 0; this.lidK = this.f.st_ten_lid ? 1 : 0; this.bowl = this.f.st_ten ? 1 : 0; if (this.num('st_fish') || this.f.st_ten_fish) { this.told.add('greet').add('keeper').add('tubs'); this.helped = true; } }
    this.T += dt; const on = this.on || this.kids.length > 0 && this.part !== 'after' && (this.busy || g.state === 'talk' || this.head >= 0), part = this.part; if (on && !this.kids.length) this.crowd(L!); if (!on && this.kids.length && part !== 'after') this.home(L!);
    /* the evening is as long as it takes: the clock goes on, but slowly */ if (on && g.state === 'play' && part !== 'gate') g.w.hour -= (dt / 60) * 0.85;
    if (part === 'after' && L!.folk.away.size < 40) for (const q of PUPILS) if (q.id !== 'tf.wet') L!.folk.away.add(q.id);
    /* the tubs themselves: as they were left, and by day for whoever wants to lift a board once more */ if (part === 'after' && !this.kids.length && this.day !== g.s.day) { this.day = g.s.day; this.rule = new Tubs(0); } else if (part !== 'after' && !this.rule) this.rule = new Tubs(this.f.st_ten_fish ? TOP : this.num('st_fish'));
    L!.run.fry = this.rule ? 0 : 1; L!.run.hand = this.bowl; if (this.lidK > 0 && this.lidK < 1) { this.lidK = Math.min(1, this.lidK + dt / 1.1); } L!.run.lid = soft(this.lidK); if (this.seat && this.kids.length) this.sitter();
    if (this.said > 0 && (this.said -= dt) <= 0) { const l = this.lines.shift(); if (l) this.speak(l); else { this.g.ui.hush(false); this.g.ui.say(''); } } this.callT -= dt;
    if (this.rule) { const [x, z] = this.me(); this.lifts(dt); const some = this.rule.fish.some(v => v > 0); if (some) { this.shoal ??= new Shoal(g.w.sc); this.shoal.step(Math.min(dt, 0.05), this.rule, Math.abs(z - 4) < 4.4 ? { x, z } : null); } else if (this.shoal) this.shoal.mesh.visible = false; } else if (this.held) { this.held = 0; g.pl.most = 0; }
    if (this.kids.length) { this.kidsStep(Math.min(dt, 0.1), L!); this.meet(dt); } if (this.head >= 0) this.carry(dt); else if (g.rig.hold) this.free(g.rig, dt); this.shine(dt); this.look(dt); this.corner();
    if (this.asks && !this.busy && g.state === 'play') this.question(); if (part === 'after' && this.kids.length && !this.busy && g.state === 'play') this.leave(dt, L!);
  }
  /** Whoever comes along the row is spoken to; at the foot of the steps it is explained; when they are all up there somebody looks at the lid. */
  private meet(dt: number) {
    const g = this.g, [x, z] = this.me(); if (g.state !== 'play' || this.busy || (this.since += dt) < 1.5 /* whoever has just opened his book here looks about first */) return; const him = this.him; if (him && him.run && Math.hypot(him.x - him.tx, him.z - him.tz) < 0.4) this.on1(him); if (him && !him.run && this.told.has('keeper')) him.aim = this.head < 0 ? (() => { const t = V(tubAt(this.low)); return { x: t.x, z: t.z }; })() : null;
    if (this.part === 'tubs' && !this.told.has('greet') && him && Math.hypot(x - HOST[0], z - HOST[1]) < 2.9) this.greet(); else if (this.part === 'tubs' && this.told.has('keeper') && !this.told.has('tubs') && Math.hypot(x + 61.6, z - 6.2) < 3.4) this.lecture(); else if (this.part === 'lid' && this.end > 0 && (this.end -= dt) <= 0) this.tales.scene(() => this.off());
  }
  /** They go home when nobody looks. */ private gone = 0;
  private leave(dt: number, L: TenthLife) { const [x, z] = this.me(); this.gone += dt; if (this.gone > 20 && Math.hypot(x - BOWL[0], z - BOWL[2]) > 26 || Math.hypot(x - BOWL[0], z - BOWL[2]) > 45) this.home(L); }
  private home(L: TenthLife) { for (const k of this.kids) { L.folk.led.delete(k.id); if (k.rig) k.rig.hold = undefined; } L.folk.led.delete('tf.lid'); L.folk.away.delete('tf.wet'); if (this.part === 'after') for (const q of PUPILS) if (q.id !== 'tf.wet') L.folk.away.add(q.id); this.kids = []; this.seat = null; this.gone = 0; if (this.him) { this.g.w.actors.drop(this.him); this.him = null; } this.head = -1; this.go = false; this.full = 0; if (this.part === 'after') this.rule = null; }
  /** Everything of ours that stands about is put away. */
  drop() { const g = this.g; this.hush(); if (this.L && this.kids.length) this.home(this.L); if (this.him) { g.w.actors.drop(this.him); this.him = null; } this.kids = []; this.seat = null; this.shoal?.drop(); this.shoal = null; this.palms?.drop(); this.palms = null; this.rule = null; this.day = -1; this.near = false; this.head = -1; this.go = this.asks = false; this.full = 0; this.held = 0; this.busy = false; this.end = 0; this.told.clear(); this.calls = []; this.lines = []; this.said = 0; this.gone = 0; g.pl.most = 0; g.rig.hold = undefined; if (this.eye) { this.eye = false; g.cutCam = null; } if (this.quiet) { this.quiet = false; g.ui.work(false); } this.step = ''; }
  reset() { this.drop(); this.gateK = this.f.st_ten_in ? 1 : 0; this.helped = false; this.spilled = false; }
  notes() { const f = this.f; if (!f.st_ten_in) return f.st_open10 ? [{ title: 'The gate above', text: W.notes.gate, done: false }] : []; return [{ title: 'The tubs', text: f.st_ten ? W.notes.pim : W.notes.tubs, done: !!f.st_ten }]; }
  /** For the tools. */ peek() { return { part: this.part, step: this.step, kids: this.kids.length, low: this.low, held: this.held, at: this.at, head: this.head, full: this.full, told: [...this.told], next: this.rule?.next, level: this.rule ? [...this.rule.level] : [], whole: this.rule?.whole }; }
  get tubs() { return this.rule; }
}
