// The front doors of the delta, and the life one sees at them from outside: leaves that turn, knocking and who answers, windows that go dark when a house sleeps, flaps let down for the night, smoke while somebody cooks, and people who come out, do something and go in again.
// The doors are listed while the houses are built (`DOORS`, src/models/rooms.ts). What is said is in src/data/knocks.ts; what lies behind a door that leads into a room is in houses.ts.
import * as THREE from 'three';
import { clamp, damp, lerp, smooth, wrapAngle } from '../core/math';
import { drawn, trueAt } from '../core/origin';
import { VOICES } from '../data/cast';
import { GRUMBLES, KNOCKS, OTHERS, SHEDS, type Knock } from '../data/knocks';
import type { Look } from '../models/people';
import { type DoorAt, DOORS, LEAF, thing } from '../models/rooms';
import { INK_PARS, U } from '../render/ink';
import { smoke } from '../render/smoke';
import type { Actor } from './actors';
import type { Co, Game } from './game';
import { front, stroll } from './stroll';
import { knocked } from './acts3';
import { grab } from './second';

/** Two leaves in their frame. `a`: 0 shut, 1 wide open; `to`: where they are going, and in how many seconds. */
export interface Leaves { a: number; to: number; sec: number; from: number; t: number }
export const WIDE = 1.32, leaves = (): Leaves => ({ a: 0, to: 0, sec: 0.5, from: 0, t: 1 });
export const swing = (L: Leaves, to: number, sec: number) => { L.from = L.a; L.to = to; L.sec = sec; L.t = 0; };
/** Falling to by its own weight, a door gives once in its frame. */
export const turn = (L: Leaves, dt: number) => { if (L.t >= 1) return false; L.t = Math.min(1, L.t + dt / L.sec); const q = L.t, e = L.to > L.from ? 1 - (1 - q) ** 3 : q < 0.86 ? (q / 0.86) ** 2 : 1 - 0.035 * Math.sin((q - 0.86) / 0.14 * Math.PI); L.a = lerp(L.from, L.to, e); return true; };
const hash = (n: number) => { const q = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return q - Math.floor(q); };
type Lamp = { live: boolean; k: number; x: number; y: number; z: number; r: number; d?: number };
interface Door { d: DoorAt; L: Leaves; i: number; /** when the house goes to bed and gets up */ bed: number; up: number; /** seconds somebody stays up because of a knock */ awake: number; times: number; at: number; flap: boolean }
interface Out { a: Actor; door: Door | null; t: number; does: 'sweep' | 'idle' | 'sit' | 'talk'; to: [number, number]; step: 'in' | 'open' | 'out' | 'stay' | 'back' | 'home'; load?: Look['gear']; /** how long he has been kept waiting, seconds */ held?: number }

const /** so many doors have their two leaves, in this distance; from further off a door is one board */ DRAWN = 22, NEAR = 62, /** and in this with every bar and nail */ FULL = 20, M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
/** Paper with somebody behind it: a shape that crosses the light now and then, sits, bends down. Where a house sleeps, the paper is dark. */
const PAPER = () => new THREE.ShaderMaterial({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: U as never,
  vertexShader: `attribute vec3 aWho; varying vec2 vQ; varying vec3 vW; void main(){ vQ = position.xy*vec2( length( instanceMatrix[0].xyz ), length( instanceMatrix[1].xyz ) ); vW = aWho; gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4( position, 1. ); }`,
  fragmentShader: `varying vec2 vQ; varying vec3 vW; ${INK_PARS}
float head( vec2 p, float r ){ return length( p*vec2( 1.12, 1. ) )-r; }
void main(){ float day = 1.-smoothstep( .04, .45, uNight ), t = floor( uTime*8. )/8., s = vW.x; if( day > .9 ) discard; if( vW.y < .5 ){ gl_FragColor = vec4( mix( vec3( .085, .105, .17 ), vec3( .30, .26, .20 ), day ), 1. ); return; }
  /* one round of a minute or so: in at one side, a while at the middle, out at the other, and long nobody */ float c = fract( t/( 47.+31.*fract( s*7.1 ) )+s ), in1 = smoothstep( .0, .10, c ), out1 = smoothstep( .42, .55, c ), side = fract( s*3.7 ) > .5 ? 1. : -1.; if( c > .56 || vW.z < .5 ) discard;
  float x = side*mix( mix( -1.05, .12*sin( s*40. ), in1 ), 1.05, out1 ), sit = fract( s*5.3 ) > .5 ? smoothstep( .14, .18, c )*( 1.-smoothstep( .36, .40, c ) ) : 0., walk = ( 1.-in1*( 1.-out1 ) ), y = -.02-.22*sit+.012*walk*sin( t*9. )-.03*sin( t*.9 )*in1; vec2 p = vQ-vec2( x, y );
  float h = head( p-vec2( .02*side, .50 ), .105 ), b = max( abs( p.x )-mix( .21, .07, smoothstep( .28, .42, p.y ) )-.02*sin( p.y*9.+s ), p.y-.42 ), bun = head( p-vec2( -.10*side, .575 ), step( .5, fract( s*9.7 ) )*.055 ), arm = max( abs( p.y-.22-.10*sin( t*2.1+s*9. )-( p.x*side )*.5 )-.035, abs( p.x*side-.27 )-.13 )+( sit > .5 ? 0. : 9. );
  if( min( min( h, b ), min( bun, arm ) ) > 0. ) discard; gl_FragColor = vec4( mix( vec3( .20, .105, .045 ), vec3( .36, .24, .14 ), day ), 1. ); }` });
const PEOPLE: { look: Look; bark: string[] }[] = [
  { look: { skin: 0xc98d62, hair: 0x5a3220, fem: 1, hairStyle: 'bun', coat: 0x8a5a3c, trim: 0xe0cc92, sleeve: 'short', length: 'long', seed: 341 }, bark: ['I only came out for the air. It is better than the air inside.', 'Mind the step. It is newer than it looks.'] },
  { look: { skin: 0xe0b088, hair: 0x7a7066, age: 'elder', hairStyle: 'topknot', coat: 0x5a7a6a, trim: 0xf0e4c0, stout: 1.12, seed: 342 }, bark: ['I sweep it from here to there. Then the wind sweeps it from there to here.', 'Good day. It is, too, now that I look at it.'] },
  { look: { skin: 0x8a5a3c, hair: 0x1c1416, hairStyle: 'bob', fem: 1, coat: 0x35507e, trim: 0xe0b040, sleeve: 'short', seed: 343 }, bark: ['If I stand here long enough somebody takes the basket from me. It has not happened yet.', 'They are all talking at once in there. I am on my holidays.'] },
];

export class Doors {
  list: Door[]; by = new Map<string, Door>(); private group = new THREE.Group(); private boards: THREE.InstancedMesh[] = []; /** the same in fewer triangles, for all but the first `full` */ private slim: THREE.InstancedMesh[] = []; private full = 0; private plain: THREE.InstancedMesh[] = []; private paper: THREE.InstancedMesh; private flaps: THREE.InstancedMesh[] = []; private slats: THREE.InstancedMesh[] = []; private who: THREE.InstancedBufferAttribute; private hung: { D: Door; x: number; y: number; z: number; w: number; h: number }[] = []; private reek: { m: THREE.Mesh; x: number; z: number }[] = [];
  private near: Door[] = []; private pickT = 0; private lamp: Lamp = { live: true, k: 0, x: 0, y: 0, z: 0, r: 0.3, d: 7 }; private folk: Out[] = []; private wait = 6; private slow = 0; private dt = 0; private pass = 0; private hour = -1; private last = new THREE.Vector3();
  constructor(private g: Game) {
    const w = g.w, { t, ph } = w, inst = (o: THREE.Object3D, n: number, slim = false) => { const L: THREE.InstancedMesh[] = [], all: THREE.Mesh[] = []; o.traverse(q => { if ((q as THREE.Mesh).isMesh) all.push(q as THREE.Mesh); }); /* a kit holds each thing three times: in full, in fewer triangles, and for its shadow. Only one of them is to be drawn */ const few = all.filter(m => !m.visible && !m.castShadow); all.forEach(m => { if (slim ? few.includes(m) || (m.visible && !few.some(f => f.material === m.material)) : m.visible) { const i = new THREE.InstancedMesh(m.geometry, m.material, n); i.count = 0; i.frustumCulled = false; i.receiveShadow = true; this.group.add(i); L.push(i); } }); return L; };
    this.list = DOORS.map((d, i) => this.made(d, i)); for (const D of this.list) this.by.set(D.d.id, D);
    // one leaf, set down twice for each door: turned half round it is its own other half
    { const leaf = thing(t, ph, 'leafL'); this.boards = inst(leaf, DRAWN * 2); this.slim = inst(leaf, DRAWN * 2, true); } this.group.name = 'doors'; w.sc.add(this.group); w.lamps.push(this.lamp);
    this.plain = inst(thing(t, ph, '', [], k => { k.g.box(1, 1, 0.03, 0x6b4636, 0, 0, -0.025); for (const x of [-0.24, 0.24]) k.win.box(0.36, 0.42, 0.034, 0xffffff, x, 0.49, -0.025); }), this.list.length);
    const all = this.list.flatMap(D => [...D.d.panes.map(p => ({ D, ...p, door: false })), { D, x: D.d.x, y: D.d.y + D.d.h * 0.474, z: D.d.z, w: D.d.w * 0.9, h: D.d.h * 0.462, door: true }]);
    this.paper = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), PAPER(), all.length); this.paper.frustumCulled = false; this.who = new THREE.InstancedBufferAttribute(new Float32Array(all.length * 3), 3); this.who.setUsage(THREE.DynamicDrawUsage); this.paper.geometry.setAttribute('aWho', this.who); this.group.add(this.paper); this.panes = all;
    all.forEach((p, i) => { const f = [Math.sin(p.D.d.ry), Math.cos(p.D.d.ry)]; const o = p.door ? 0.028 : 0.041; this.paper.setMatrixAt(i, M.compose(P.set(p.x + f[0] * o, p.y, p.z + f[1] * o), Q.setFromAxisAngle(Y, p.D.d.ry), S.set(p.w, p.h, 1))); this.who.setXYZ(i, hash(i * 1.31 + p.D.i), 1, !p.door && hash(i * 7.7) > 0.35 ? 1 : 0); }); this.hung = all.filter(p => p.D.flap && !p.door); if (this.hung.length) { const flap = thing(t, ph, 'flap'); this.flaps = inst(flap, this.hung.length); this.slats = inst(flap, this.hung.length, true); }
    const at = new Map<string, DoorAt[]>(); for (const { d, i } of this.list) if (!d.shed && hash(i * 2.3 + 1) > 0.58) at.set(d.place, [...(at.get(d.place) ?? []), d]); for (const L of at.values()) { const mid = { x: L.reduce((a, d) => a + d.x, 0) / L.length, z: L.reduce((a, d) => a + d.z, 0) / L.length }, m = smoke(L.map(d => ({ x: d.ridge[0], y: d.ridge[1], z: d.ridge[2] })), mid); w.sc.add(m); this.reek.push({ m, ...mid }); }
    PEOPLE.forEach((p, i) => { const a = w.actors.extra('door.' + i, { id: 'door.' + i, ...p.look }, DOORS[0]?.x ?? 0, (DOORS[0]?.y ?? 0) - 40, DOORS[0]?.z ?? 0); a.hide = true; a.who = { ...a.who, bark: p.bark }; this.folk.push({ a, door: null, t: 0, does: 'idle', to: [0, 0], step: 'in' }); });
    for (const [id, k] of Object.entries(KNOCKS)) if (k.who) VOICES['door.' + id] = { name: k.who, pitch: k.pitch };
  }
  private made(d: DoorAt, i: number): Door { const r = hash(d.seed * 3.1 + i), two = hash(d.seed * 1.7 + i * 5); return { d, L: leaves(), i, bed: d.room ? 23.8 : 21.2 + r * 2.1, up: 5.3 + two * 1.3, awake: 0, times: 0, at: 0, flap: !d.room && !d.shed && two > 0.62 }; }
  private guests: Door[] = [];
  /** The doors of a region, for as long as it is there: they are drawn with its houses and do not open (`how` is a voice, the window upstairs, or nobody), but one can knock at them. What is given back takes them away again. */
  invite(list: DoorAt[], words: Record<string, Knock>): () => void { const mine = list.map((d, i) => this.made(d, i)); this.guests.push(...mine); for (const [id, k] of Object.entries(words)) { KNOCKS[id] = k; if (k.who) VOICES['door.' + id] = { name: k.who, pitch: k.pitch }; } return () => { this.guests = this.guests.filter(D => !mine.includes(D)); for (const id in words) { delete KNOCKS[id]; delete VOICES['door.' + id]; } }; }
  private panes: { D: Door; x: number; y: number; z: number; w: number; h: number; door: boolean }[] = [];
  asleep(D: Door) { const h = this.g.w.hour; return D.awake <= 0 && (h > D.bed || h < D.up); }
  /** From the frame of a house (its door in the middle, +z out into the street) into the world. */
  at(d: DoorAt, x: number, z: number): [number, number] { const c = Math.cos(d.ry), s = Math.sin(d.ry); return [d.x + x * c + z * s, d.z - x * s + z * c]; }

  // ── drawing
  private set(D: Door, n: number) { const { d, L } = D; for (const s of [-1, 1]) { const [x, z] = this.at(d, s * d.w / 2, 0.02); M.compose(P.set(x, d.y, z), Q.setFromAxisAngle(Y, d.ry), S.set(d.w / LEAF.w, d.h / LEAF.h, 1)).multiply(M2.makeRotationY(s < 0 ? L.a * WIDE : Math.PI - L.a * WIDE * 0.94)); const far = n >= this.full; for (const b of far ? this.slim : this.boards) b.setMatrixAt((far ? n - this.full : n) * 2 + (s > 0 ? 1 : 0), M); } }
  private pick(x: number, z: number) { const L = this.list; for (const D of L) D.at = Math.hypot(D.d.x - x, D.d.z - z); this.near = L.filter(D => D.at < NEAR).sort((a, b) => a.at - b.at).slice(0, DRAWN); this.full = this.near.filter(D => D.at < FULL).length; this.near.forEach((D, i) => this.set(D, i)); for (const L of [this.boards, this.slim]) for (const b of L) { b.count = (L === this.boards ? this.full : this.near.length - this.full) * 2; b.visible = b.count > 0; b.instanceMatrix.needsUpdate = true; }
    let n = 0; for (const D of L) if (!this.near.includes(D)) { const [X, Z] = this.at(D.d, 0, 0.02); M.compose(P.set(X, D.d.y, Z), Q.setFromAxisAngle(Y, D.d.ry), S.set(D.d.w, D.d.h, 1)); for (const b of this.plain) b.setMatrixAt(n, M); n++; } for (const b of this.plain) { b.count = n; b.instanceMatrix.needsUpdate = true; } }
  /** The flaps over the windows upstairs: up by day, down when the house goes to bed. */
  private hang() { const h = this.g.w.hour, e = this.last; let a = 0, b = 0; for (const q of this.hung) { const t = q.D.bed - 0.4, dn = h > 12 ? smooth(t, t + 0.03, h) : 1 - smooth(q.D.up, q.D.up + 0.03, h), full = Math.hypot(q.x - e.x, q.z - e.z) < FULL, i = full ? a++ : b++; M.compose(P.set(q.x + Math.sin(q.D.d.ry) * 0.13, q.y + q.h + 0.05, q.z + Math.cos(q.D.d.ry) * 0.13), Q.setFromEuler(E.set(-1.12 * (1 - dn) - 0.02, q.D.d.ry, 0, 'YXZ')), S.set(q.w / 1.2, q.h / 0.8, 1)); for (const f of full ? this.flaps : this.slats) f.setMatrixAt(i, M); } for (const L of [this.flaps, this.slats]) for (const f of L) { f.count = L === this.flaps ? a : b; f.visible = f.count > 0; f.instanceMatrix.needsUpdate = true; } }
  tick(dt: number) {
    const g = this.g, w = g.w, p = g.pl.p; this.dt = dt; if (g.state !== 'cine') g.pl.ghost = false; if (this.seen && g.state !== 'talk') { if (g.cutCam === this.seen) { g.cutCam = null; g.camSnap = 0.8; } this.seen = null; } this.group.visible = !w.ph.indoor && Math.hypot(p.x, p.z) < 1100; for (const r of this.reek) r.m.visible = !w.ph.indoor && Math.hypot(r.x - p.x, r.z - p.z) < 260 && ((w.hour > 5.8 && w.hour < 8.3) || (w.hour > 11.2 && w.hour < 12.9) || (w.hour > 16.8 && w.hour < 20.4)); if (w.ph.indoor || g.state === 'menu') { this.lamp.k = 0; return; }
    const eye = trueAt(this.last.copy(w.cam.position)); if ((this.pickT -= dt) < 0) { this.pickT = 0.45; this.pick(eye.x, eye.z); this.hang(); }
    let lit: Door | null = null, moved = false; this.near.forEach((D, i) => { if (turn(D.L, dt)) { this.set(D, i); moved = true; } if (D.L.a > (lit?.L.a ?? 0.02)) lit = D; if (D.awake > 0) D.awake -= dt; }); for (const D of this.guests) if (D.awake > 0) D.awake -= dt; if (moved) for (const b of [...this.boards, ...this.slim]) b.instanceMatrix.needsUpdate = true;
    { const o = lit as Door | null, l = this.lamp; if (o) { const [x, z] = this.at(o.d, 0, 0.5); l.x = x; l.y = o.d.y + 1.2; l.z = z; } l.k = o ? 0.75 * Math.min(1, o.L.a * 2) : 0; }
    // the windows: once in a while, and a little of the way in each frame while a light goes on or out
    let on = false; for (let i = 0; i < this.panes.length; i++) { const D = this.panes[i].D, to = this.asleep(D) && !(this.panes[i].door && D.L.a > 0.01) ? 0 : 1, v = this.who.getY(i); if (Math.abs(v - to) > 0.01) { this.who.setY(i, clamp(v + Math.sign(to - v) * dt * 5)); on = true; } } if (on) this.who.needsUpdate = true;
    if (Math.abs(w.hour - this.hour) > 0.012 || this.hour < 0) { this.hour = w.hour; this.hang(); }
    const o = this.folk.find(f => f.door && (f.step === 'out' || f.step === 'home') && Math.hypot(f.a.x - f.door.d.x, f.a.z - f.door.d.z) < 0.9), by = o ? P.set(o.a.x, o.a.y, o.a.z) : P.copy(p); this.pass = damp(this.pass, o ? 1.1 : clamp((g.pl.speed - 0.6) / 4) * 0.9, 6, dt); drawn(by); (U.uPass.value as THREE.Vector4).set(by.x, by.y, by.z, this.pass); this.street(dt);
  }

  // ── somebody comes out of a house, does something there, and is gone again
  private street(dt: number) {
    const g = this.g, w = g.w, p = g.pl.p, busy = this.folk.filter(f => f.door).length, h = w.hour; this.wait -= dt;
    if (this.wait < 0) { this.wait = 1.5; const most = this.near.length > 12 ? 2 : 1; if (busy < most && h > 5.8 && h < 21.3 && !g.fight && !g.chapter && (g.state === 'play' || g.state === 'talk')) { const F = [Math.sin(g.yaw + Math.PI), Math.cos(g.yaw + Math.PI)], q = this.near.filter(D => { const d = D.d, x = d.x - p.x, z = d.z - p.z, L = Math.hypot(x, z), f = (x * F[0] + z * F[1]) / L; return !d.room && !d.shed && KNOCKS[d.id]?.how !== 'none' && L > 9 && L < 42 && f > 0.7 && !this.asleep(D) && D.L.t >= 1 && D.L.a === 0 && !this.folk.some(o => o.door === D) && Math.sin(d.ry) * -x + Math.cos(d.ry) * -z > 1; }), f = this.folk.filter(f => !f.door); if (q.length && f.length) this.send(f[Math.floor(Math.random() * f.length)], q[Math.floor(Math.random() * Math.min(3, q.length))]); } }
    for (const f of this.folk) if (f.door) this.act(f, dt); else f.a.hide = true;
  }
  private send(f: Out, D: Door) {
    const d = D.d, w = this.g.w, side = Math.random() < 0.5 ? -1 : 1, [x, z] = this.at(d, side * (0.5 + Math.random() * 0.8), 1.7 + Math.random() * 0.9), y = w.ph.ground(x, z, d.y + 0.4, 0.5).y, q = { x, y: y + 0.05, z }; if (d.y - y > 1.3 || w.ph.resolve(q, 0.4, 1.5, 0.4)) return;
    const a = f.a, does = (['sweep', 'sweep', 'idle', 'talk'] as const)[Math.floor(Math.random() * 4)]; f.door = D; f.does = does; f.to = [x, z]; f.step = 'open'; f.t = 0; a.who = { ...a.who, pose: 'idle', look: a.who.look }; const [ix, iz] = this.at(d, 0, -0.62); w.actors.place(a, ix, d.y, iz, d.ry); a.hide = false; swing(D.L, 1, 0.55);
  }
  private act(f: Out, dt: number) {
    const D = f.door!, d = D.d, a = f.a, g = this.g, p = g.pl.p, far = Math.hypot(d.x - p.x, d.z - p.z); f.t += dt; if (far > 75 || g.fight || g.chapter) { a.hide = true; f.door = null; if (D.L.a > 0) swing(D.L, 0, 0.3); return; }
    const go = (to: [number, number], v: number) => { const x = to[0] - a.x, z = to[1] - a.z, L = Math.hypot(x, z), s = v * dt; a.yaw += wrapAngle(Math.atan2(x, z) - a.yaw) * Math.min(1, dt * 9); if (L < 0.06) return true; a.x += x / L * Math.min(s, L); a.z += z / L * Math.min(s, L); const local = (a.x - d.x) * Math.sin(d.ry) + (a.z - d.z) * Math.cos(d.ry); a.y = damp(a.y, local < 0.05 ? d.y : g.w.ph.ground(a.x, a.z, a.y + 0.3, 0.35).y, 14, dt); a.speed = v + 1.6 * dt * 10 * 0.6; a.tx = a.hx = a.x; a.tz = a.hz = a.z; a.hy = a.y; a.hyaw = a.yaw; return false; };
    // two in one doorway: whoever comes out waits for the one who goes in
    const me = far < 12 && Math.hypot(a.x - p.x, a.z - p.z) < 0.8; f.held = me ? (f.held ?? 0) + dt : 0;
    if (f.step === 'open') { if (f.t > 0.45) { f.step = 'out'; f.t = 0; } }
    else if (f.step === 'out') { if (!me && go(f.to, 1.15)) { f.step = 'stay'; f.t = 0; a.who = { ...a.who, pose: f.does }; a.hyaw = d.ry + (f.does === 'sweep' ? 1.2 : 0.3); a.speed = 0; } if (D.L.to === 1 && Math.hypot(a.x - d.x, a.z - d.z) > 1.1) swing(D.L, 0, 0.8); else if (f.held > 2) { /* somebody plants himself before the door: then not now, and the door is free to be knocked at */ f.step = 'home'; f.t = 0; swing(D.L, 1, 0.4); } }
    else if (f.step === 'stay') { if (f.t > (f.does === 'sweep' ? 26 : 17) && g.state === 'play') { f.step = 'back'; f.t = 0; a.who = { ...a.who, pose: 'idle' }; } }
    else if (f.step === 'back') { const door = this.at(d, 0, 0.75); if (!me && go(door, 1.15)) { f.step = 'home'; f.t = 0; swing(D.L, 1, 0.5); } if (f.step === 'back' && f.t > 12) { f.step = 'home'; f.t = 0; swing(D.L, 1, 0.5); } }
    else if (f.step === 'home') { if (D.L.a > 0.6 && go(this.at(d, 0, -0.62), 1.1)) { a.hide = true; a.y -= 40; f.door = null; swing(D.L, 0, 0.7); this.wait = Math.max(this.wait, 5 + Math.random() * 9); } }
  }

  // ── knocking
  /** The door one stands before, if it is one to knock at. */
  use(L: { x: number; y: number; z: number; r: number; label: string; fn: () => void; pri?: number }[]) {
    const p = this.g.pl.p; for (const D of [...this.near, ...this.guests]) { const d = D.d; if (d.room || this.folk.some(f => f.door === D && f.step !== 'stay')) continue; const [x, z] = this.at(d, 0, 0.6); if (Math.hypot(x - p.x, z - p.z) > 1.9 || p.y - d.y > 0.9 || d.y - p.y > 1.4) continue; L.push({ x, y: p.y, z, r: 1.8, label: d.shed ? 'Try the low door' : D.times ? 'Knock again' : 'Knock', fn: () => this.knock(D), pri: this.guests.includes(D) ? -2 : 0 }); }
  }
  private walk(d: DoorAt, to: [number, number], v: number, face: number) { const p = this.g.pl.p; return stroll(this.g, front(this.from(d, p.x, p.z), to).map(q => this.at(d, q[0], q[1])), d.y, v, face, () => this.dt, v => { this.slow = v; }); }
  /** Out of the world into the frame of a house, the other way round from `at`. */
  from(d: DoorAt, x: number, z: number): [number, number] { const c = Math.cos(d.ry), s = Math.sin(d.ry); return [(x - d.x) * c - (z - d.z) * s, (x - d.x) * s + (z - d.z) * c]; }
  /** What the hero's palm lies on, in the frame of the door: `r` from the hinge of the left leaf, `off` in front of the wood. The arm is asked for a little more or less until the palm is really there. */
  private err = new THREE.Vector3(); private palm = new THREE.Vector3();
  touch(w: number, x: number, y: number, z: number, fresh = false) {
    grab.w = w; if (w <= 0) return; grab.s = 1; grab.look = 0; if (fresh) this.err.set(0, 0, 0); else if (w > 0.9 && this.g.rig.hL) { const h = this.g.rig.hL; h.updateWorldMatrix(true, false); trueAt(h.localToWorld(this.palm.set(0, -0.055, 0))); this.err.x = clamp(this.err.x + (x - this.palm.x) * 0.5, -0.3, 0.3); this.err.y = clamp(this.err.y + (y - this.palm.y) * 0.5, -0.3, 0.3); this.err.z = clamp(this.err.z + (z - this.palm.z) * 0.5, -0.3, 0.3); }
    grab.x = x + this.err.x; grab.y = y + this.err.y; grab.z = z + this.err.z;
  }
  private each: (() => void) | null = null;
  private seen: Game['cutCam'] = null;
  /** While somebody answers, the eye stands to one side, where there is more room: him, the wood and the gap, all of it over the words. */
  private beside(d: DoorAt) {
    const g = this.g, h = d.y + 1.3, [ox, oz] = this.at(d, 0, 0.6), of = (s: number) => { const [x, z] = this.at(d, s * 2.5, 2.3), v = P.set(x - ox, 0.35, z - oz), L = v.length(); v.divideScalar(L); return { s, x, z, L, free: g.w.ph.ray(ox, h, oz, v.x, v.y, v.z, L, 0.2) }; }, a = of(-1), b = of(1), q = b.free > a.free + 0.3 ? b : a; if (q.free < q.L * 0.7) return; // too narrow here: then as always, from behind him
    const k = Math.min(1, (q.free - 0.15) / q.L), [lx, lz] = this.at(d, q.s * 0.05, 0.25); g.cutCam = this.seen = { p: new THREE.Vector3(ox + (q.x - ox) * k, h + 0.35 * k, oz + (q.z - oz) * k), l: new THREE.Vector3(lx, d.y + 0.72, lz), f: 42, k: 4.5 };
  }
  /** Called by the game in each frame of a cut, before anybody is drawn. */
  late() { if (this.slow) this.g.pl.speed = this.slow; this.each?.(); }
  /** The door of a room that is shut at this hour (`Home.shut`): one knocks, and reads what one hears. */ shut(d: DoorAt) { this.knock(this.made(d, 0)); }
  knock(D: Door) {
    const g = this.g, d = D.d, me = this, k = KNOCKS[d.id], night = this.asleep(D), n = D.times++; g.state = 'cine'; g.dismount(); knocked(g.homes, d.id);
    const text = d.shed ? SHEDS[(D.i * 5 + n * 0) % SHEDS.length] : !k ? OTHERS[(D.i + n) % OTHERS.length] : night && k.how !== 'none' ? (k.night ?? [GRUMBLES[(D.i * 3 + n) % GRUMBLES.length]])[Math.min(n, (k.night?.length ?? 1) - 1)] : (n === 1 || (n === 0 && D.i % 3 === 0)) && k.page?.[g.s.pages[d.place] as 'seal'] ? k.page[g.s.pages[d.place] as 'seal']! : k.day[Math.min(k.page?.[g.s.pages[d.place] as 'seal'] && n > 1 ? n - 1 : n, k.day.length - 1)];
    g.run((function* (): Co {
      yield me.walk(d, [0.02, 0.56], 2.2, d.ry + Math.PI); const [x, z] = me.at(d, -0.1, 0.075), f = [Math.sin(d.ry), Math.cos(d.ry)]; let t = 0, hit = 0; const beats = d.shed ? [0.3] : [0.3, 0.5, 0.78];
      me.each = () => { t += me.dt; const back = 0.05 * (1 - Math.max(0, ...beats.map(b => 1 - Math.abs(t - b) / 0.07))); me.touch(smooth(0, 1, clamp(t / 0.16)) * (1 - smooth(0, 1, clamp((t - 0.95) / 0.2))), x + f[0] * back, d.y + 1.12 * d.h / 1.94, z + f[1] * back, t < me.dt * 1.5); if (hit < beats.length && t >= beats[hit]) { hit++; g.au.play(d.shed ? 'latch' : 'knock', d.x, d.y + 1, d.z); } };
      yield () => t > 1.2; me.each = null; grab.w = 0; const how = k?.how ?? 'none'; if (!d.shed && how !== 'none') { yield night ? 0.9 : 0.45; if (night) { D.awake = 30; g.au.play('tick'); yield 0.7; } if (how === 'crack') { g.au.play('door'); swing(D.L, 0.16, 0.5); yield 0.4; } }
      me.beside(d); g.state = 'play'; const say = text.replace(/(~\S) \|\s*(?=~)/g, '| ').replace(/(~\S) \|\s*/g, '| $1 ').split('|').map(s => s.trim()), star = text.startsWith('*'); g.talk(star || !k?.who ? 'you' : 'door.' + d.id, function* () { for (const s of say) yield star && s[0] !== '*' ? '*' + s : s; }, () => { if (D.L.a > 0) { swing(D.L, 0, 0.35); g.au.play('latch'); } });
    })());
  }
}
