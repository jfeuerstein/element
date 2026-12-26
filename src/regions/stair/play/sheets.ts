import * as THREE from 'three';
import type { Co, Game } from '../../../game/game';
import type { Tales } from '../../../game/tales';
import { Wet } from '../../../game/wet';
import type { Actor } from '../../../game/actors';
import type { Pull } from '../../../models/pull';
import { deepOf } from '../../../models/rooms';
import { inkMat } from '../../../render/ink';
import { FRAMES, MILK, QUAY } from '../places/plan';
import { PRINT } from '../rooms/print';
import { HANG as WORDS } from '../story/upper';
import { ease, mix, V } from './bellway';
import { draw, HANG, type Stand, Tread } from './carry';
import { menus, team } from './haul';
/** Two wet sheets for Monday (Paperwater). How one of them swings and drips is in game/wet.ts; here is the loft, what hangs there, and from where one sees it. On the low line hangs somebody's week, on the high one there is room for two. What drips opens an eye on the sheet below, and that stays: `st_eyed` in a save, two digits for each eye; `st_hung` how many of the two hang. */
type P3 = THREE.Vector3; const PI = Math.PI, F = FRAMES[8], L0 = MILK.lofts[0][1], FLOOR = F.b.level + QUAY - 0.03 + MILK.floor, MID = -F.b.wide / 2 - MILK.hill - MILK.deep / 2, LINE = -F.b.wide / 2 - MILK.free.d, HIGH = MILK.free.high, LOW = MILK.free.low, NESU = 'stair.nesu';
/** a sheet, metres; how many hang on the low line, from where, and how far apart */ const WI = 0.56, HE = 0.98, N = 7, FROM = L0 - 1.55, GAP = 0.66, /** where the two go, and where he starts */ PLACES = [L0 - 3.55, L0 - 2.75], START = L0 + 3.35, MOST = 7;
const out = (x: number, y: number, z: number): P3 => { const [X, Z] = F.out(x, z); return V(X, FLOOR + y, Z); }, o3 = (v: P3) => out(v.x, v.y, v.z);
const CW = 96, CH = 168, CELLS = N + 2, R = 7.5, INKS = [[0xa63c2b, 0xe7d3ab, 0x2f3f5c], [0x2f528c, 0xe9dcbc, 0x8a4a34], [0xb5472f, 0xf0dfb8, 0x7d5532], [0x3a6298, 0xdcd3bd, 0x23324a], [0x8f6439, 0xeedcb0, 0x4a74aa]] as const, hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.55; return s - Math.floor(s); };
/** Where the eye with this number lies: which sheet, and where on it (picture points). */ const eyeAt = (c: number) => { const i = Math.floor((c - 1) / 10), k = (c - 1) % 10; return { i, x: CW * (0.24 + 0.52 * ((k * 0.618 + i * 0.37) % 1)), y: CH * (0.2 + 0.06 * k) }; };
/** All of them on one picture: colours that floated on water, combed. A drop pushes them aside as it does in the tray: whatever lay in its place lies round it now. */
class Marble {
  private px = new Uint8Array(CW * CELLS * CH * 4); tex = new THREE.DataTexture(this.px, CW * CELLS, CH, THREE.RGBAFormat); mat: THREE.Material; private todo = Array.from({ length: CELLS }, (_, i) => i);
  constructor() { this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; const m = inkMat({ map: this.tex, key: 'marble', paint: 0, side: THREE.DoubleSide }); m.color.setScalar(1.12); this.mat = m; }
  /** One sheet at a time, so that no picture waits for it. */ some(eyes: [number, number][]) { const i = this.todo.pop(); if (i !== undefined) this.paint(i, eyes); }
  paint(cell: number, eyes: [code: number, open: number][]) {
    const C = INKS[(cell * 2) % INKS.length].map(c => [(c >> 16) & 255, (c >> 8) & 255, c & 255]), s = cell * 3.7, E = eyes.map(([c, o]) => ({ ...eyeAt(c), r: R * o })).filter(e => e.i === cell && e.r > 0.3);
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      let u = x, v = y, eye = -1; for (const e of E) { const dx = u - e.x, dy = v - e.y, d = Math.hypot(dx, dy); if (d < e.r) { eye = d / e.r; break; } const k = Math.sqrt(d * d - e.r * e.r) / d; u = e.x + dx * k; v = e.y + dy * k; }
      const comb = 9 * Math.abs(((u / 12 + s) % 1) - 0.5) + 5 * Math.sin(u * 0.045 + s) + 3 * Math.sin(v * 0.05 + u * 0.03 + s), b = (((v + comb * 1.6) / 9.5 + s) % 3 + 3) % 3, q = Math.floor(b), t = Math.min(1, (b - q) * 5), a = C[q], z = C[(q + 2) % 3], o = (y * CW * CELLS + cell * CW + x) * 4, edge = x < 2 || y < 2 || x > CW - 3 || y > CH - 3 ? 0.82 : 1;
      for (let c = 0; c < 3; c++) this.px[o + c] = eye < 0 ? (z[c] + (a[c] - z[c]) * t) * edge : eye > 0.84 ? 38 : eye > 0.36 ? [244, 236, 214][c] : 30; this.px[o + 3] = 255;
    }
    this.tex.needsUpdate = true;
  }
  drop() { this.tex.dispose(); this.mat.dispose(); }
}
/** One sheet: a net of points, and which part of the picture is on it. */
const NX = 6, NY = 10;
class Leaf {
  mesh: THREE.Mesh; private pos: THREE.BufferAttribute; private geo = new THREE.BufferGeometry(); constructor(m: Marble, cell: number, to: THREE.Object3D) { const uv: number[] = [], ix: number[] = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { uv.push((cell + 0.01 + (0.98 * i) / NX) / CELLS, j / NY); if (i < NX && j < NY) { const a = j * (NX + 1) + i, c = a + NX + 1; ix.push(a, c, a + 1, a + 1, c, c + 1); } } this.geo.setAttribute('position', (this.pos = new THREE.BufferAttribute(new Float32Array(uv.length / 2 * 3), 3))); this.geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); this.geo.setIndex(ix); this.mesh = new THREE.Mesh(this.geo, m.mat); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.userData.region = true; to.add(this.mesh); }
  /** `at(u, v)`: where a point of it is, in the frame of the Ninth, counted from the floor of the loft; u 0 to 1 across, v 0 to 1 down. */
  set(at: (u: number, v: number) => P3) { const o = out(MID, 0, L0), a = this.pos.array as Float32Array; this.mesh.position.copy(o); let k = 0; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const p = o3(at(i / NX, j / NY)).sub(o); a[k++] = p.x; a[k++] = p.y; a[k++] = p.z; } this.pos.needsUpdate = true; this.geo.computeVertexNormals(); }
  /** a point of it as it hangs just now */ corner(i: number, j: number): P3 { const k = (j * (NX + 1) + i) * 3, a = this.pos.array as Float32Array; return this.mesh.position.clone().add(V(a[k], a[k + 1], a[k + 2])); }
  drop() { this.mesh.removeFromParent(); this.geo.dispose(); }
}
/** On the low line: by its upper edge. On the high one: laid over it from the middle. */
const low = (i: number, t: number) => (u: number, v: number) => V(LINE + (0.03 * Math.sin(t * 0.9 + i) + 0.025 * Math.sin(t * 1.7 + i * 2 + u * 2)) * v * v, LOW - 0.01 - v * HE * 0.98, FROM + i * GAP + (u - 0.5) * -WI);
const over = (z: number, t: number) => (u: number, v: number) => { const s = (v - 0.5) * HE; return V(LINE + (s > 0 ? 1 : -1) * Math.min(0.045, Math.abs(s) * 0.4) + 0.02 * Math.sin(t * 0.8 + z + u) * Math.abs(s), HIGH + 0.02 - Math.max(0, Math.abs(s) - 0.02), z + (0.5 - u) * WI); };

export class Monday {
  busy = false; wet: Wet | null = null; step = ''; private m: Marble | null = null; private row: Leaf[] = []; private hung: Leaf[] = []; private group = new THREE.Group(); private t = 0; private ripe: { c: number; o: number } | null = null; private said = 0;
  constructor(private g: Game, private tales: Tales) {}
  private get f() { return this.g.s.flags as Record<string, number>; }
  private get eyes(): [number, number][] { const s = String(this.f.st_eyed || ''), q: [number, number][] = []; for (let i = s.length; i > 0; i -= 2) { const c = +s.slice(Math.max(0, i - 2), i); if (c) q.push([c, this.ripe?.c === c ? this.ripe.o : 1]); } return q; }
  private near() { const c = this.g.cutCam && this.busy ? this.g.cutCam.p : this.g.pl.p, o = out(MID, 0, L0); return !this.g.w.ph.indoor && Math.hypot(c.x - o.x, c.z - o.z) < (this.m ? 70 : 55); }
  private build() { if (this.m) return; this.m = new Marble(); this.g.w.sc.add(this.group); this.row = Array.from({ length: N }, (_, i) => new Leaf(this.m!, i, this.group)); this.hung = []; }
  private clear() { for (const l of [...this.row, ...this.hung]) l.drop(); this.row = []; this.hung = []; this.m?.drop(); this.m = null; this.group.removeFromParent(); }
  tick(dt: number) {
    if (this.said > 0 && (this.said -= dt) <= 0) this.hush(); if (!this.busy && !this.near()) { if (this.m) this.clear(); return; } this.build(); this.t += dt; const m = this.m!; m.some(this.eyes); while (this.hung.length < Math.min(2, this.f.st_hung ?? 0)) this.hung.push(new Leaf(m, N + this.hung.length, this.group));
    this.row.forEach((l, i) => l.set(low(i, this.t))); this.hung.forEach((l, i) => l.set(over(PLACES[i], this.t))); if (this.ripe && this.ripe.o < 1) { this.ripe.o = Math.min(1, this.ripe.o + dt / 0.45); m.paint(eyeAt(this.ripe.c).i, this.eyes); if (this.ripe.o >= 1) this.ripe = null; }
  }
  private hush() { this.said = 0; this.g.ui.say(''); this.g.ui.hush(false); }
  private say(t: string, sec = 1.6 + t.length * 0.05) { this.g.ui.hush(true); this.g.ui.say(t.replace(/[*]?~\S /g, '')); this.said = sec; if (t[0] !== '*') { const p = out(MID, 1.4, START + 0.95); this.g.au.play('talk', p.x, p.y, p.z); } }
  /** From her shop up into Monday, twice along the middle walk, and back. */
  *play(talk: (words: () => Generator<any, void, any>, still: (dt: number) => void) => Co): Co {
    const g = this.g, w = g.w, I = g.inp, h = g.homes!, q = h.in, her = w.actors.by.get(NESU); if (!q || q.d.id !== 'stair.print' || !her) return; const d = q.d, inside = deepOf(q.i), back: [number, number] = h.at(d, PRINT.table.x - 0.6, PRINT.table.z + PRINT.table.d / 2 + 1.2), halt = menus(g), me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }, T = new Tread(), S = () => g.rig.root.scale.y || 1;
    let last = w.time, nesu: Actor | null = null, leaf: Leaf | null = null, bead: THREE.Mesh | null = null, drops = 0, W!: Wet, up = 0, hx = 0; const clock = () => { g.stay = 0.3; if (halt()) { last = w.time; return 0; } const dt = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; return dt; }, dir = (a: number) => V(Math.sin(a), 0, Math.cos(a)), left = (a: number) => V(Math.cos(a), 0, -Math.sin(a));
    const flies: { a: P3; b: P3; t: number; c: number; m: THREE.Mesh }[] = [], ball = new THREE.SphereGeometry(1, 8, 6), blue = inkMat({ color: 0x35507c, key: 'drop', paint: 0 });
    /** He carries it by two corners, at the height of his breast; `up` 0 to 1: it goes over the line. */
    const show = (dt: number) => {
      const f = dir(W.yaw), l = left(W.yaw), s = S(), p = V(W.x, 0, W.z), u = ease(up), breath = 0.004 * Math.sin(this.t * 1.7), hold = (n: number) => p.clone().addScaledVector(f, 0.4 * s).addScaledVector(l, n * WI * 0.48).add(V(0, 1.34 * s + breath - 0.02 * Math.abs(W.back), 0)), H = [hold(1), hold(-1)], place = over(hx, this.t);
      const held = (a: number, v: number) => { const top = H[0].clone().lerp(H[1], a), k = v * HE, b = W.back * (0.6 + 0.4 * v), e = W.side * (0.6 + 0.4 * v); return top.addScaledVector(f, -k * Math.sin(b)).addScaledVector(l, k * Math.sin(e)).add(V(0, -k * Math.cos(b) * Math.cos(e) - 0.05 * Math.sin(a * PI) * (1 - v), 0)).addScaledVector(f, 0.03 * Math.sin(a * PI) * Math.sin(v * 3 + this.t * 2) * (0.4 + W.v)); };
      leaf!.set((a, v) => { const x = held(a, v); if (!u) return x; const z = place(a, v), k = Math.min(1, Math.max(0, u * 1.5 - v * 0.5)); return x.lerp(z, k).add(V(0, 0.24 * Math.sin(k * PI), 0)); });
      const O = V(...(() => { const [ox, oz] = F.out(0, 0); return [ox, 0, oz] as const; })()), local = (c: P3) => { const x = c.x - O.x, z = c.z - O.z, C = Math.cos(F.ry), N_ = Math.sin(F.ry); return V(x * C - z * N_, c.y - FLOOR, x * N_ + z * C); }, let_go = ease((up - 0.72) / 0.2), rest = (n: number) => p.clone().addScaledVector(l, n * 0.24).addScaledVector(f, 0.16).add(V(0, 0.9 * s, 0)), hand = (i: number) => local(leaf!.corner(i ? NX : 0, up > 0.3 ? 2 : 0)).lerp(rest(i ? -1 : 1), let_go), st: Stand = { p, yaw: W.yaw, h: mix(0.972, 0.99, u), tilt: mix(0.05 + 0.02 * W.v, 0.02, u), nod: mix(0.16, -0.12, u * (1 - let_go)), feet: T.step(dt, p, W.yaw, 0.26, 0.1), hands: [hand(0), hand(1)] };
      const P = o3(p); st.p = P; st.yaw = W.yaw + F.ry; st.feet = st.feet.map(k => ({ ...k, p: o3(k.p) })) as Stand['feet']; st.hands = st.hands.map(k => o3(k as P3)) as Stand['hands']; me.t += dt; me.as = draw(st, s); g.rope = me; g.pl.place(P.x, P.y + 0.02, P.z, W.yaw + F.ry); if (T.down) g.au.play('step-wood', P.x, P.y, P.z, 0.3);
      const low = leaf!.corner(W.side > 0 === Math.cos(W.yaw) > 0 ? NX : 0, NY); bead!.visible = up < 0.3; bead!.position.copy(low).add(V(0, -0.012 - 0.012 * W.bead, 0)); const k = 0.009 + 0.021 * W.bead; bead!.scale.set(k, k * (1 + 0.5 * W.bead), k); if (nesu) { const n = out(MID + 0.1, 0, START + 1); nesu.run = 0; w.actors.place(nesu, n.x, n.y, n.z, PI + F.ry); }
    };
    const eye = (k: number) => { const z = Math.min(START - 0.4, Math.max(PLACES[0] + 1.1, W.z - 0.5)), p = V(MID + 5.2, 1.72, z + 0.36), l = V(MID, 1.12, z); g.cutCam = { p: o3(p), l: o3(l), f: 29, k, n: 0.38 /* what hangs between him and the eye is not drawn */ }; };
    const fall = (dt: number) => { for (const e of W.said.splice(0)) { void e; drops++; const a = bead!.position.clone(), s = String(this.f.st_eyed || ''), i = Math.min(N - 1, Math.max(0, Math.round((W.z - FROM) / GAP))); let c = i * 10 + 1 + (Math.floor(hash(W.z + drops) * 10) % 10), t = 0; const have = this.eyes.map(q => q[0]); while (t++ < 10 && have.some(o => { const A = eyeAt(o), B = eyeAt(c); return A.i === B.i && Math.hypot(A.x - B.x, A.y - B.y) < R * 2.3; })) c = i * 10 + 1 + ((c - 1 + 3) % 10); const E = eyeAt(c), m = new THREE.Mesh(ball, blue); m.scale.setScalar(0.024); this.group.add(m); flies.push({ a, b: o3(low(i, this.t)(E.x / CW, E.y / CH)), t: 0, c: have.length < MOST && s.length < 14 && !have.includes(c) ? c : 0, m }); }
      for (const q of [...flies]) { q.t = Math.min(1, q.t + dt / 0.36); q.m.position.lerpVectors(q.a, q.b, q.t).add(V(0, 0.16 * Math.sin(q.t * PI), 0)); if (q.t >= 1) { flies.splice(flies.indexOf(q), 1); q.m.removeFromParent(); g.au.play('drip', q.b.x, q.b.y, q.b.z, 0.8); if (q.c) { this.f.st_eyed = Number(String(this.f.st_eyed || '') + String(q.c).padStart(2, '0')); this.ripe = { c: q.c, o: 0.05 }; } if (drops <= WORDS.drop.length) this.say(WORDS.drop[drops - 1]); } } };
    const begin = (i: number) => { hx = PLACES[i]; up = 0; this.wet = W = new Wet({ x: MID, z: START, yaw: 0 }, k => { k.x = MID; k.z = Math.min(START, Math.max(hx, k.z)); }); T.fresh(); leaf?.drop(); leaf = new Leaf(this.m!, N + i, this.group); last = w.time; show(1 / 60); eye(1e3); this.step = 'sheet ' + (i + 1); };
    try {
      this.busy = true; g.seated = false; yield* g.cut(() => { w.ph.indoor = false; this.build(); while ((this.m as unknown as { todo: number[] }).todo.length) this.m!.some(this.eyes); bead = new THREE.Mesh(ball, blue); this.group.add(bead); const n = out(MID, 0, START + 1); nesu = w.actors.extra('stair.nesu2', her.who.look, n.x, n.y, n.z, PI + F.ry); w.actors.ensure(nesu); g.ui.letterbox(false); g.ui.hud.classList.add('off'); begin(0); }, '#1d1820');
      for (let i = 0; i < 2; i++) {
        if (i) yield* g.cut(() => { this.f.st_hung = i; begin(i); }, '#1d1820');
        yield () => { const dt = clock(); if (!dt) return false; const along = Math.min(1, Math.max(-1, I.lx + I.ly)), n = Math.max(1, Math.round(dt * 120)); for (let k = 0; k < n; k++) W.step(dt / n, 0, -along, I.down('sprint')); show(dt); fall(dt); eye(5); return W.z < hx + 0.03 && Math.abs(W.v) < 0.3; };
        this.step = 'over'; let e = 0; const y0 = W.yaw, target = -PI / 2, turn = Math.atan2(Math.sin(target - y0), Math.cos(target - y0)); let told = false; yield () => { const dt = clock(); if (!dt) return false; e += dt; W.v = 0; W.step(dt, 0, 0, false); W.yaw = y0 + turn * ease(e / 0.7); W.bead = Math.max(0, W.bead - dt); up = Math.min(1, Math.max(0, (e - 0.55) / 1.5)); show(dt); fall(dt); eye(4); if (up > 0.75 && !told) { told = true; const p = out(LINE, HIGH, hx); g.au.play('peg', p.x, p.y, p.z, 0.6); } return e > 2.5; };
      }
      this.f.st_hung = 2; this.step = 'hung'; this.say(WORDS.hung, 3.2); { let e = 0; yield () => { const dt = clock(); e += dt; if (dt) { show(dt); fall(dt); eye(3); } return e > 3 || (!!g.skip && e > 0.5); }; } this.hush();
      yield* g.cut(() => { leaf?.drop(); leaf = null; g.rope = null; g.cutCam = null; g.pl.place(back[0], inside + 0.02, back[1], d.ry + PI); w.ph.indoor = true; g.camSnap = 0; }, '#1d1820'); yield () => !!h.in; this.step = 'talk'; h.busy = true;
      const Q = h.in!, D = PRINT.chest, z = D.z - D.w / 4, see = (a: [number, number, number]) => { const [x, y] = h.at(Q.d, a[0], a[2]); return V(x, deepOf(Q.i) + a[1], y); }; let open = false; Q.n.drawer = 0;
      yield* talk(function* () { yield WORDS.both[0]; open = true; g.cutCam = { p: see([D.x - 1.0, 1.72, z + 0.12]), l: see([D.x - 0.45, 0.7, z + 0.02]), f: 40, k: 1e3 }; g.au.play('latch', g.pl.p.x, g.pl.p.y, g.pl.p.z, 0.7); yield WORDS.both[1]; }, dt => { if (open) Q.n.drawer = Math.min(1, Q.n.drawer + dt / 1.1); }); this.step = 'free';
    } finally { (leaf as Leaf | null)?.drop(); (bead as THREE.Mesh | null)?.removeFromParent(); for (const q of flies) q.m.removeFromParent(); ball.dispose(); blue.dispose(); if (nesu) w.actors.drop(nesu); this.wet = null; team.busy = 0; this.busy = false; h.busy = false; this.hush(); g.rope = null; g.cutCam = null; g.camSnap = 0.9; g.ui.hud.classList.remove('off'); g.ui.letterbox(false); g.yaw = g.pl.yaw + PI; g.pitch = -0.16; }
  }
  drop() { this.hush(); this.clear(); }
}
