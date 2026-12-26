import * as THREE from 'three';
import { VOICES } from '../../../data/cast';
import type { Co, Game } from '../../../game/game';
import type { Live } from '../../../game/houses';
import { H, Rub, tooth, W, type Wood } from '../../../game/rub';
import type { Tales } from '../../../game/tales';
import { type Cue, direct } from '../../../models/face';
import { Geo } from '../../../models/geo';
import { HELD_LINE, MATS, ownLine } from '../../../models/kit';
import type { Hand } from '../../../models/moves';
import type { Pull } from '../../../models/pull';
import { deepOf } from '../../../models/rooms';
import { inkMat } from '../../../render/ink';
import { PRINT } from '../rooms/print';
import type { SC } from '../story/base';
import { block, RUB as T, rubbed } from '../story/upper';
import { ease, mix, V } from './bellway';
import { draw, HANG, type Stand, Tread } from './carry';
import { menus, team } from './haul';
import { Soft } from './soft';
import type { Spot } from './where';
/** The block at Nesu's, as it is played: a sheet on a piece of pear wood, and a soft pencil. What the wood and the graphite do is in game/rub.ts, the words are in story/upper.ts (`block`, `RUB`, `rubbed`), the room is rooms/print.ts. Everything here is told in the frame of the room. In a save: `st_block` one has the sheet, `st_hard` how often one has pressed. */
type P3 = THREE.Vector3; type Put = (q: Spot, r: number, label: string, fn: () => void, pri?: number) => void;
const PI = Math.PI, STEP = 1 / 120, NESU = 'stair.nesu', TABLE = PRINT.table, /** where the block lies while one works: pushed over to this side of the table */ B = { x: TABLE.x - 0.05, z: TABLE.z + TABLE.d / 2 - 0.26, y: TABLE.h + 0.0845 }, /** the sheet, metres */ PW = 0.6, PH = (PW * H) / W;
/** Who stands where: he before the table, she at its corner beside him, whoever came along on the other side. x, z, yaw. */ const HIS = [B.x + 0.03, B.z + 0.4, PI] as const, HERS = [B.x - 0.66, B.z + 0.4, 2.3] as const, THEIRS = [B.x + 0.98, B.z + 0.72, -2.25] as const;
/** From where one sees it: the three of them over the table, the whole sheet, and its foot. */
export const EYES = { all: { p: [B.x - 0.42, 1.62, B.z - 1.75], l: [B.x - 0.08, 1.12, B.z + 0.34], f: 44 }, sheet: { p: [B.x, B.y + 1.34, B.z + 0.22], l: [B.x, B.y, B.z + 0.045], f: 24, n: 0.44 /* what is higher over the table is not drawn: his head */ }, foot: { p: [B.x, B.y + 1.34, B.z + 0.3], l: [B.x, B.y, B.z + 0.142], f: 15.6, n: 0.44 } } as const;
const plain = (t: string) => t.replace(/[*]?~\S /g, ''), wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), dir = (a: number) => V(Math.sin(a), 0, Math.cos(a)), left = (a: number) => V(Math.cos(a), 0, -Math.sin(a));

/** What the knife has left of it: a border of waves and one large word that stand up, and under them two rows that were cut in, and planed since: a third of them is still there. */
let WOOD: Wood | null = null;
export function wood(): Wood {
  if (WOOD) return WOOD; const cut = (paint: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true })!; g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center'; g.lineCap = g.lineJoin = 'round'; paint(g); const d = g.getImageData(0, 0, W, H).data, q = new Float32Array(W * H); for (let i = 0; i < q.length; i++) q[i] = d[i * 4 + 3] / 255; return q; };
  const fit = (g: CanvasRenderingContext2D, t: string, wide: number, font: string) => { g.font = `100px ${font}`; const s = (100 * wide) / g.measureText(t).width; g.font = `${s}px ${font}`; return s; };
  const up = cut(g => { g.lineWidth = 5; for (const s of [0, 1]) for (let k = 0; k < 3; k++) { const y = s ? H - 20 - k * 10 : 20 + k * 10; g.lineWidth = 5 - k; g.beginPath(); for (let x = 16; x <= W - 16; x += 3) { const v = y + 7 * Math.abs(Math.sin((x / 48 + k * 0.5) * PI)) * (s ? 1 : -1) + (s ? -6 : 6); if (x === 16) g.moveTo(x, v); else g.lineTo(x, v); } g.stroke(); }
    g.lineWidth = 5; for (const x of [16, W - 16]) { g.beginPath(); for (let y = 52; y <= H - 52; y += 3) { const v = x + 4 * Math.sin(y / 13); if (y === 52) g.moveTo(v, y); else g.lineTo(v, y); } g.stroke(); } const s = fit(g, T.cut.word, 596, 'Zen'); g.fillText(T.cut.word, W / 2, 206 + s * 0.36); g.lineWidth = 3; g.strokeText(T.cut.word, W / 2, 206 + s * 0.36);
    /* rain over the word and under it, in short cuts */ g.lineWidth = 4; for (let i = 0; i < 26; i++) { const x = 66 + i * 23.4, y = 92 + 13 * ((i * 7) % 4); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 7, y + 24); g.stroke(); } for (let i = 0; i < 26; i++) { const x = 72 + i * 23.4, y = 276 + 11 * ((i * 5) % 4); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 20); g.stroke(); } });
  const low = cut(g => { const a = fit(g, T.cut.line[0], 560, 'Zen'); g.lineWidth = 1.4; g.fillText(T.cut.line[0], W / 2, 380 + a * 0.36); g.strokeText(T.cut.line[0], W / 2, 380 + a * 0.36); g.font = `${a}px Zen`; g.fillText(T.cut.line[1], W / 2, 426 + a * 0.36); g.strokeText(T.cut.line[1], W / 2, 426 + a * 0.36); });
  const h = new Float32Array(W * H), of = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, grain = 0.05 * Math.sin(y * 0.34 + 2.6 * Math.sin(x * 0.011 + y * 0.012) + 0.4 * Math.sin(x * 0.05)); h[i] = grain + (1 - grain) * up[i] - 0.34 * low[i] * (1 - up[i]); if (up[i] > 0.6 && y > 140 && y < 268) of[i] = 1; else if (low[i] > 0.72) of[i] = 2; }
  for (let y = 350; y < 456; y++) for (let x = 60; x < W - 60; x++) { const i = y * W + x; if (of[i] || low[i] > 0.05) continue; let near = false; for (const [dx, dy] of [[5, 0], [-5, 0], [0, 5], [0, -5], [3, 3], [-3, 3]]) if (low[i + dx + dy * W] > 0.7) near = true; if (near) of[i] = 3; }
  return (WOOD = { h, of });
}

/** The sheet as it lies there, and its other side; the pencil. */
class Sheet {
  group = new THREE.Group(); private px = new Uint8Array(W * H * 4); private tex: THREE.DataTexture; private geo: THREE.BufferGeometry; private pos: THREE.BufferAttribute; private mats: THREE.Material[]; pencil: THREE.Mesh; /** how far it is turned over, 0 to 1 */ over = 0; private lie: THREE.Object3D;
  constructor(private r: Rub) {
    this.tex = new THREE.DataTexture(this.px, W, H, THREE.RGBAFormat); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; this.tex.anisotropy = 4; const nx = 12, nz = 14, P: number[] = [], uv: number[] = [], ix: number[] = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { P.push(0, 0, 0); uv.push(i / nx, j / nz); if (i < nx && j < nz) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; ix.push(a, c, b, b, c, d); } }
    const g = (this.geo = new THREE.BufferGeometry()); g.setAttribute('position', (this.pos = new THREE.BufferAttribute(new Float32Array(P), 3))); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const face = inkMat({ map: this.tex, key: 'sheet', paint: 0 }), back = inkMat({ color: 0xeee3c8, key: 'sheetback', paint: 0, side: THREE.BackSide }); for (const m of [face, back]) m.color.multiplyScalar(1.4); this.mats = [face, back]; const a = new THREE.Mesh(g, face), b = new THREE.Mesh(g, back); a.receiveShadow = b.receiveShadow = true; a.frustumCulled = b.frustumCulled = false; this.lie = new THREE.Group(); this.lie.add(a, b); this.lie.position.set(B.x, B.y, B.z); this.group.add(this.lie); this.shape(); this.ink();
    const q = new Geo(); q.cyl(0.0062, 0.0062, 0.15, 7, 0x8d3b2c, 0, 0.022, 0); q.cyl(0.0064, 0.0064, 0.014, 7, 0xd9b04a, 0, 0.158, 0); q.cyl(0.0062, 0.0034, 0.016, 7, 0xd8b48a, 0, 0.006, 0); q.cyl(0.0034, 0.0014, 0.007, 6, 0x2a2730, 0, -0.001, 0); const l = q.build(); this.pencil = new THREE.Mesh(l, MATS.held); this.pencil.add(new THREE.Mesh(ownLine(l), HELD_LINE)); this.pencil.castShadow = true; this.group.add(this.pencil); this.pencil.visible = false;
  }
  /** Where a point of the sheet is, in the room: from the sheet's own numbers. */ static at(x: number, y: number, up = 0): P3 { return V(B.x + (x / W - 0.5) * PW, B.y + up, B.z + (y / H - 0.5) * PH); }
  /** It goes over like a page, from the edge that is nearest to him. */
  shape() { const u = this.over, e = ease(u), s = Math.sin(u * PI), n = 13, a = this.pos.array as Float32Array; for (let j = 0; j <= 14; j++) { const v = j / 14 - 0.5, w = e * PI + s * 0.9 * v, y = Math.sin(w) * v * PH + s * 0.13 + s * 0.05 * Math.cos(v * PI), z = Math.cos(w) * v * PH; for (let i = 0; i < n; i++) { const k = (j * n + i) * 3; a[k] = (i / 12 - 0.5) * PW; a[k + 1] = y + 0.0006 * Math.sin(i * 1.9) * Math.sin(j * 1.3); a[k + 2] = z; } } this.pos.needsUpdate = true; this.geo.computeVertexNormals(); }
  /** The two corners at the edge that was nearest to him: left, right. */ corner(right: boolean): P3 { const a = this.pos.array as Float32Array, k = (14 * 13 + (right ? 11 : 1)) * 3; return V(B.x + a[k], B.y + a[k + 1], B.z + a[k + 2]); }
  /** What is new of the graphite goes into the picture. */
  ink() { const b = this.r.box; if (!b) return; this.r.box = null; const D = this.r.dark, Q = tooth(), p = this.px; for (let y = b[1]; y < b[3]; y++) for (let x = b[0]; x < b[2]; x++) { const i = y * W + x, d = D[i], t = Q[i], k = 0.962 + 0.05 * t, o = i * 4; p[o] = 243 * k * (1 - d) + 50 * d; p[o + 1] = 234 * k * (1 - d) + 47 * d; p[o + 2] = 213 * k * (1 - d) + 56 * d; p[o + 3] = 255; } this.tex.needsUpdate = true; }
  /** The pencil lies nearly flat, its end towards his right shoulder. */ hold(x: number, y: number, up: number): P3 { const t = Sheet.at(x, y, 0.004 + up), d = V(0.5, 0.42, 0.72).normalize(); this.pencil.visible = true; this.pencil.position.copy(t); this.pencil.quaternion.setFromUnitVectors(V(0, 1, 0), d); return t.addScaledVector(d, 0.075); }
  drop() { this.group.removeFromParent(); this.geo.dispose(); this.tex.dispose(); for (const m of this.mats) m.dispose(); this.pencil.geometry.dispose(); (this.pencil.children[0] as THREE.Mesh).geometry.dispose(); }
}

export class Printing {
  busy = false; /** what is being rubbed, for the tools; and where the pencil is wanted, in the sheet's own numbers */ rub: Rub | null = null; to = { x: 0, y: 0 }; step = ''; private sheet: Sheet | null = null; private soft: Soft | null = null; private said = 0; private cues: Cue[] = []; private heard = 0; private was: { z: number; x: number } | null = null; private q: Live | null = null;
  constructor(private g: Game, private tales: Tales, private ctx: () => SC) {}
  private get f() { return this.g.s.flags as Record<string, number>; } private get room(): Live | null { const q = this.g.homes?.in; return q?.d.id === 'stair.print' ? q : null; }
  /** From the frame of the room into the world. */ private w3(p: P3): P3 { const h = this.g.homes!, q = this.q!, [x, z] = h.at(q.d, p.x, p.z); return V(x, deepOf(q.i) + p.y, z); }
  uses(put: Put) { const q = this.room; if (!q || this.busy || !this.f.st_open9 /* only the tools set it, until the third chapter is whole */ || this.f.st_block || !this.g.homes!.home('stair.print')) return; this.q = q; const p = this.w3(V(HIS[0], 0, HIS[1])); put([p.x, p.z, 0, p.y], 1.5, T.use, () => this.tales.scene(() => this.play()), 2); }
  tick(dt: number) { if (this.said > 0 && (this.said -= dt) <= 0) this.hush(); const r = this.g.w.actors.by.get(NESU)?.rig; if (r && this.cues.length) { this.heard += dt * 26; while (this.cues.length && this.cues[0].at <= this.heard) r.face.mood = this.cues.shift()!.mood; } }
  private hush() { this.said = 0; this.g.ui.say(''); this.g.ui.hush(false); }
  /** A line of hers over the sheet, or one that nobody says. */
  private say(t: string, sec = 1.6 + plain(t).length * 0.05) { const g = this.g, own = t[0] !== '*'; g.ui.hush(true); g.ui.say(plain(t)); this.said = sec; if (!own) return; const D = direct(t), r = g.w.actors.by.get(NESU)?.rig; this.cues = D.cues; this.heard = 0; if (r) { r.face.talk = Math.min(4, D.text.length / 24); r.face.beat++; } const a = g.w.actors.by.get(NESU); if (a) g.au.play('talk', a.x, a.y + 1.4, a.z); }
  *play(): Co {
    const g = this.g, w = g.w, I = g.inp, q = this.room, her = w.actors.by.get(NESU); if (!q || !her) return; this.q = q; const h = g.homes!, S = q.stage, ry = q.d.ry, halt = menus(g), b = q.bits.block, f = this.f; w.actors.ensure(her); const old = { sits: her.sits, pose: her.pose, pull: her.pull, x: her.x, y: her.y, z: her.z, yaw: her.yaw };
    const pull = (): Pull => ({ lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }), me = pull(), hers = pull(), F1 = new Tread(), F2 = new Tread(), size = () => g.rig.root.scale.y || 1, floor = deepOf(q.i), inroom = (x: number, z: number) => { const c = Math.cos(ry), s = Math.sin(ry), [ox, oz] = h.at(q.d, 0, 0), dx = x - ox, dz = z - oz; return V(dx * c - dz * s, 0, dx * s + dz * c); };
    let last = w.time, acc = 0, t = 0; const at = inroom(g.pl.p.x, g.pl.p.z), her0 = inroom(her.x, her.z), body = { p: at, yaw: wrap(g.pl.yaw - ry) }, nesu = { p: her0, yaw: wrap(her.yaw - ry) }, mark = (s: string) => { this.step = s; };
    const clock = () => { g.stay = 0.3; if (halt()) { last = w.time; return 0; } const dt = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; return dt; };
    /* he and she, each to their place at the table, and then only the hands move. `work` 0 to 1: they are at the paper */ let work = 0, grip: P3 = V(), away: P3 | null = null, flip = 0; const LOOSE = (s: number): Hand => ({ at: [s * 0.42, -0.6, 0.3], el: [s * 0.8, -0.6, -0.5], fist: 0.15, f: [s * 0.2, 0.25, 0.9], p: [0, -0.95, 0.3] });
    const world = (s: Stand): Stand => ({ ...s, p: this.w3(s.p), yaw: s.yaw + ry, feet: s.feet.map(k => ({ ...k, p: this.w3(k.p) })) as Stand['feet'], hands: s.hands.map(k => (k instanceof THREE.Vector3 ? this.w3(k) : k)) as Stand['hands'] });
    const pose = (dt: number) => {
      const k = ease(work), s = size(), hs = her.rig?.root.scale.y || 1, breath = 0.006 * Math.sin(t * 1.6), L = left(body.yaw), E = dir(body.yaw), side = (o: P3, l: P3, e: P3, n: number, z: number, y: number) => o.clone().addScaledVector(l, n).addScaledVector(e, z).add(V(0, y, 0));
      /* his left hand keeps the paper at its corner, his right one has the pencil; when it goes over, both have the edge */ const c0 = this.sheet?.corner(false) ?? V(), c1 = this.sheet?.corner(true) ?? V(), on = flip > 0 && flip < 0.62, lh = on ? c0.clone().add(V(0.02, 0.01, 0.015)) : V(B.x - PW / 2 - 0.005, B.y + 0.03, B.z + PH / 2 - 0.055), rh = on ? c1.clone().add(V(-0.02, 0.01, 0.015)) : grip.clone().add(V(0.012, 0.012, 0.01));
      const far = 1 - this.to.y / H /* the further off, the more he leans over it */, st: Stand = { p: body.p, yaw: body.yaw, h: mix(0.975, 0.955, k), tilt: mix(0.03, 0.4 + 0.26 * far, k) + breath, nod: mix(0.03, 0.3, k), by: mix(0, 0.03 + 0.05 * far, k), twist: 0.1 * k * (this.to.x / W - 0.5), feet: F1.step(dt, body.p, body.yaw, 0.24, 0.08), hands: work > 0.02 ? [side(body.p, L, E, 0.21, 0.14, 0.85 * s).lerp(lh, k), side(body.p, L, E, -0.21, 0.14, 0.85 * s).lerp(rh, k)] : [HANG(1), HANG(-1)] };
      me.t += dt; me.as = draw(world(st), s); g.rope = me; const p = this.w3(body.p); g.pl.place(p.x, floor + 0.02, p.z, body.yaw + ry);
      /* she keeps the far corner with two fingers, and the other hand away from her clothes */ const L2 = left(nesu.yaw), E2 = dir(nesu.yaw), keep = away ?? V(B.x - PW / 2 + 0.03, B.y + 0.022, B.z - PH / 2 + 0.1), st2: Stand = { p: nesu.p, yaw: nesu.yaw, h: 0.985, tilt: mix(0.03, 0.24, k), nod: mix(0.05, 0.26, k), by: mix(0, -0.03, k), look: -0.1 * k, feet: F2.step(dt, nesu.p, nesu.yaw, 0.22, 0.05), hands: [LOOSE(1), work > 0.02 ? side(nesu.p, L2, E2, -0.3, 0.3, 0.95 * hs).lerp(keep, k) : LOOSE(-1)] };
      hers.t += dt; hers.as = draw(world(st2), hs); her.pull = hers; her.pose = 'haul'; her.sits = true; const n = this.w3(nesu.p); w.actors.place(her, n.x, floor, n.z, nesu.yaw + ry);
    };
    const eye = (e: keyof typeof EYES, k: number) => { const v = EYES[e]; g.cutCam = { p: this.w3(V(...(v.p as unknown as [number, number, number]))), l: this.w3(V(...(v.l as unknown as [number, number, number]))), f: v.f, k, ...('n' in v ? { n: v.n } : {}) }; }, talk = function* (words: () => Generator<any, void, any>, still: (dt: number) => void) { let over = false; g.talk(NESU, words as never, () => (over = true)); yield () => { const dt = clock(); if (dt) still(dt); return over; }; };
    const S_ = () => { const o = g.au.bench; return (this.soft ??= o ? new Soft(o.c, o.out, o.noise) : null); }, ally = g.s.ally ? w.actors.by.get(g.s.ally) : undefined;
    try {
      this.busy = true; h.busy = true; g.ui.letterbox(true); g.seated = false; VOICES[NESU] ??= { name: 'An Nesu', pitch: 1.06 }; mark('talk'); const c = this.ctx(); yield* talk(() => block(c), () => {});
      // in the dark she comes round the table, the wood comes out from under the rags, and the paper on it
      let r!: Rub, sh!: Sheet; yield* g.cut(() => { if (ally && !ally.hide) { const p = this.w3(V(THEIRS[0], 0, THEIRS[1])); ally.run = 0; w.actors.place(ally, p.x, floor, p.z, THEIRS[2] + ry); } body.p.set(HIS[0], 0, HIS[1]); body.yaw = HIS[2]; nesu.p.set(HERS[0], 0, HERS[1]); nesu.yaw = HERS[2]; this.was = { x: b.position.x, z: b.position.z }; b.position.set(B.x, TABLE.h, B.z); b.rotation.y = 0; q.n.block = 1; r = this.rub = new Rub(wood()); sh = this.sheet = new Sheet(r); S.add(sh.group); this.to = { x: W * 0.3, y: H * 0.4 }; grip = sh.hold(this.to.x, this.to.y, 0.05); work = 0.6; last = w.time; pose(1 / 60); eye('sheet', 1e3); g.ui.letterbox(false); mark('sheet'); }, '#1d1820'); g.au.play('page');
      let cam: keyof typeof EYES = 'sheet', hard = 0, touched = false, idle = 0, low = 0, helped = false, wrote = 0, v = V(), up = 1, ends = 0;
      const rubbing = (dt: number, x: number, y: number, on: boolean) => { const n = Math.max(1, Math.round(dt / STEP)), x0 = this.to.x, y0 = this.to.y; this.to.x = Math.min(W - 8, Math.max(8, x)); this.to.y = Math.min(H - 8, Math.max(8, y)); for (let i = 1; i <= n; i++) r.step(dt / n, { x: x0 + ((this.to.x - x0) * i) / n, y: y0 + ((this.to.y - y0) * i) / n }, on); up += ((on ? 0 : 1) - up) * (1 - Math.exp(-dt * 16)); grip = sh.hold(r.x, r.y, 0.035 * up); sh.ink(); S_()?.pencil(on ? Math.min(1, r.v * 1.2) : 0, r.press); };
      while (!ends) {
        let turn = false; yield () => {
          const dt = clock(); if (!dt) return false; t += dt; work += (1 - work) * (1 - Math.exp(-dt * 5)); 
          /* the mouse moves it as far as it moves itself; keys and stick at one even speed that is soft */ const see = 2 * 1.34 * Math.tan((w.cam.fov * PI) / 360), px = (see / PH) * H / innerHeight, mine = Object.values(I.keys), arrow = (c: string) => (I.held.has('Arrow' + c) && !mine.includes('Arrow' + c) ? 1 : 0), rx = arrow('Right') - arrow('Left'), ryy = arrow('Down') - arrow('Up') /* they turn the eye elsewhere (core/input.ts): that is taken out of the mouse again */, mx = (I.lookX / I.sens - rx * 0.8 * dt * 3) / 0.0023, my = ((I.lookY / I.sens) * (I.invert ? -1 : 1) - ryy * 0.7 * dt * 2.1) / 0.0021; v.lerp(V(I.lx + rx, -I.ly + ryy, 0).clampLength(0, 1).multiplyScalar(0.4 * W), 1 - Math.exp(-dt * 14));
          const on = I.down('use') || I.down('strike'); rubbing(dt, this.to.x + v.x * dt + mx * px, this.to.y + v.y * dt + my * px, on && work > 0.8); if (on && r.v > 0.05) { if (!touched && work > 0.8) { touched = true; mark('first'); if (helped) this.hush(); } idle = 0; } else idle += dt; if (!touched && !helped && idle > 3) { helped = true; this.say(T.help(I.padUsed ? I.label('strike') : 'the left mouse button', `${I.label('fwd')}${I.label('left')}${I.label('back')}${I.label('right')}`, I.label('use')), 9); }
          for (const e of r.said.splice(0)) { if (e === 'word') { mark('word'); this.say(T.word); if (wrote < 1) wrote = 1; } else if (e === 'thin' || e === 'half') mark(e); else if (e === 'hard') { mark('hard'); turn = true; } }
          /* whoever is at the foot of it sees it from nearer */ low += ((r.y > 330 && r.word > 0.72 ? 1 : 0) - low) * (1 - Math.exp(-dt * 2)); const want = low > 0.5 ? 'foot' : 'sheet'; if (want !== cam) cam = want; eye(cam, 3); pose(dt); return turn || (r.line > 0.86 && r.word > 0.72);
        };
        S_()?.pencil(0, 0);
        if (turn) { /* it is seen for a moment, grey in grey; then it goes over */ hard++; f.st_hard = (f.st_hard ?? 0) + 1; this.say(T.hard[Math.min(hard, 2) - 1]); let e = 0; const from = this.to; yield () => { const dt = clock(); if (!dt) return false; t += dt; e += dt; rubbing(dt, from.x + 160 * dt, from.y - 60 * dt, false); eye(e > 0.9 ? 'all' : cam, 3); const u = Math.min(1, Math.max(0, (e - 1.5) / 1.15)); flip = u; sh.over = u; sh.shape(); if (u > 0 && u < 1) sh.pencil.visible = false; away = u > 0 && u < 0.7 ? V(B.x - PW / 2 - 0.08, B.y + 0.12, B.z - PH / 2 + 0.02) : null; pose(dt); if (u > 0 && e - dt < 1.5) g.au.play('page'); return e > 3.1; }; r.turn(); sh.over = flip = 0; away = null; sh.shape(); sh.ink(); if (hard > 1) r.soft = true; mark('turned'); this.to = { x: W * 0.2, y: H * 0.3 }; low = 0; }
        else ends = 1;
      }
      // what is still missing the hand finds by itself; then nobody says anything
      { mark('goes on'); r.soft = true; let e = 0; yield () => { const dt = clock(); if (!dt) return false; t += dt; e += dt; const n = r.next(), d = n ? Math.hypot(n.x - this.to.x, n.y - this.to.y) : 0, s = Math.min(d, 0.62 * W * dt); rubbing(dt, this.to.x + (n ? ((n.x - this.to.x) / (d || 1)) * s : 0), this.to.y + (n ? ((n.y - this.to.y) / (d || 1)) * s : 0), !!n); eye('foot', 2.4); pose(dt); return !n || e > 5; }; S_()?.pencil(0, 0); }
      { mark('line'); let e = 0, said = false; const x0 = this.to.x, y0 = this.to.y; yield () => { const dt = clock(); if (!dt) return false; t += dt; e += dt; const u = ease(e / 0.8); rubbing(dt, mix(x0, W * 0.98, u), mix(y0, H * 1.0, u), false); eye('foot', 2.4); pose(dt); if (!said && e > 1.6) { said = true; this.say(T.line, 5.2); } return e > 7; }; this.hush(); }
      mark('all'); sh.pencil.visible = false; eye('all', 2.6); yield* talk(() => rubbed(c), dt => { t += dt; work += (0 - work) * (1 - Math.exp(-dt * 3)); pose(dt); }); f.st_block = 1; mark('free');
    } finally {
      team.busy = 0; this.busy = false; h.busy = false; this.hush(); this.soft?.close(); this.soft = null; this.sheet?.drop(); this.sheet = null; this.rub = null; if (this.was) { b.position.set(this.was.x, b.position.y, this.was.z); b.rotation.y = 0.04; this.was = null; } her.pose = old.pose; her.sits = old.sits; her.pull = old.pull; w.actors.place(her, old.x, old.y, old.z, old.yaw); g.rope = null; g.cutCam = null; g.camSnap = 0.9; g.ui.letterbox(false); g.yaw = g.pl.yaw + PI; g.pitch = -0.16;
    }
  }
  drop() { this.soft?.close(); this.soft = null; this.q = null; }
}
