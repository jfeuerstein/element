import * as THREE from 'three';
import type { Actor } from '../../../game/actors';
import type { Game } from '../../../game/game';
import type { Pull } from '../../../models/pull';
import { inkMat } from '../../../render/ink';
import type { Blueing } from '../places/fifth';
import { FIVE_AT as AT, FRAMES, QUAY } from '../places/plan';
import { wear } from '../people/outfits';
import { ease, mix, V } from './bellway';
import { BEAT, Blue, CLEAR, DROP, need, read, ROWS, TALL, tone, WIDE, write } from './blue';
import { draw, HANG, type Stand, Tread } from './carry';
import { menus, team } from './haul';
import { Rods } from './rods';
import { Dyers } from './song';
/** Four cloths into four pools, and then on the line. The rule is in blue.ts, the song in song.ts; here is who stands there and from where one sees it. Everything is set out in the numbers of the Fifth, y counted from the floor of its terrace. */
export interface Dye { run: () => Blueing | undefined; /** how much slower they sing, when the city is late */ slow: number; /** what hangs on the line afterwards */ keep(word: string): void; dark(): void; line: Washing }
type Act<T> = Generator<number | (() => boolean), T>;
type P3 = THREE.Vector3;
const F = FRAMES[4], Q = F.b.level + QUAY - 0.03, DARK = '#1d1820', STEP = 1 / 120, WATER = AT.curb - 0.35, PI = Math.PI, NX = 8;
const out = (x: number, y: number, z: number): P3 => { const [X, Z] = F.out(x, z); return V(X, Q + y, Z); }, o3 = (v: P3) => out(v.x, v.y, v.z);
/** Where one stands at a pool, left of the cloth: the strip hangs on the right post, and nothing is between the two. */
const PLACE = (i: number) => V(AT.pools[i] - 0.98, 0, 34.86), ROPE = V(-0.98, AT.roller, 0.12);
export const EDGE = (() => { const [x, z] = F.out(AT.pools[3] - 0.98, 34.95); return { x, y: Q, z }; })();
const HEMP = new THREE.Color(0xb39a6c), WOOD = new THREE.Color(0x8a6c4c), PEG = new THREE.Color(0xb08f68), NIGHT = new THREE.Color(0x1c2430);

/** One cloth of its own: hung by its head, wet or dry, in the wind or not. */
class Cloth {
  mesh: THREE.Mesh; private pos: THREE.BufferAttribute; private col: THREE.BufferAttribute; private base = V(); rows: number[] = new Array<number>(ROWS).fill(0); /** how much light comes through it */ thin = 1;
  constructor(sc: THREE.Object3D, mat: THREE.Material, public pool: number) { const n = (NX + 1) * (ROWS + 1), g = new THREE.BufferGeometry(), ix: number[] = []; g.setAttribute('position', (this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3))); g.setAttribute('color', (this.col = new THREE.BufferAttribute(new Float32Array(n * 3), 3))); /* the light falls on it as on one flat thing: its folds are its own colour, a little deeper, never grey */ g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [Math.sin(F.ry), 0, Math.cos(F.ry)]).flat(), 3)); for (let r = 0; r < ROWS; r++) for (let i = 0; i < NX; i++) { const a = r * (NX + 1) + i, b = a + NX + 1; ix.push(a, a + 1, b + 1, a, b + 1, b); } g.setIndex(ix); const m = (this.mesh = new THREE.Mesh(g, mat)); m.castShadow = true; m.frustumCulled = false; m.userData.region = true; sc.add(m); }
  /** `x`, `y`, `z`: the middle of its upper edge. `wet` 1 to 0, `wind` metres that its foot goes out. */
  hang(x: number, y: number, z: number, t: number, wet: number, wind: number) {
    const o = out(Math.round(x), 0, Math.round(z)), c = new THREE.Color(), q = V(), s = this.pool * 1.9; this.base.copy(o); this.mesh.position.copy(o);
    for (let r = 0; r <= ROWS; r++) { const d = 1 - r / ROWS /* how far below its head */, u = (this.rows[Math.min(ROWS - 1, r)] + this.rows[Math.max(0, r - 1)]) / 2, [R, G, B] = tone(AT.blues, this.pool, u); c.setRGB(R, G, B, THREE.SRGBColorSpace); c.lerp(NIGHT, wet * (0.12 + 0.2 * d * d)); for (let i = 0; i <= NX; i++) { const e = i / NX - 0.5, k = r * (NX + 1) + i, gust = 0.6 + 0.4 * Math.sin(t * 0.9 + s * 0.3), w = wind * gust; q.copy(out(x + e * WIDE * (1 - 0.05 * d) + w * 0.1 * d * Math.sin(t * 2.1 + s), y - TALL * d * (1 - 0.1 * w * d), z + w * d ** 1.3 * (0.75 + 0.35 * Math.sin(t * 3.1 - d * 4.2 + s + e * 1.7)) + (0.02 + 0.05 * d) * Math.sin(e * 9 + s) * (1 - wet * 0.4) + 0.02 * d * Math.sin(t * 1.3 + s))).sub(o); this.pos.setXYZ(k, q.x, q.y, q.z); const f = this.thin * (1 - 0.05 * (1 - Math.cos(e * 13 + s + 0.5 * d)) * (0.6 + 0.4 * d)); this.col.setXYZ(k, c.r * f, c.g * f, c.b * f); } }
    this.pos.needsUpdate = this.col.needsUpdate = true;
  }
  drop() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); }
}
const linen = (k = 1) => { const m = inkMat({ vertexColors: true, paint: 0.1, side: THREE.DoubleSide, key: 'cloth' /* not plaster: no cracks and no stains of rain on it */ }); m.color.setScalar(k); return m; };
/** Where the four hang on the line, the darkest on the left of whoever looks down the river. */ const PEGS = [3, 2, 1, 0].map((_, i) => AT.line.x[1] - 1.12 - i * 1.58).sort((a, b) => b - a);
/** What one has dyed hangs there until the next evening. */
export class Washing {
  private four: Cloth[] = []; private mat: THREE.Material | null = null; private pegs: Rods | null = null; private t = 0; word = '';
  constructor(private g: Game) {}
  show(word: string) { if (word === this.word && this.four.length) return; this.drop(); const L = read(word); if (!L) return; this.word = word; this.mat = linen(1.22 /* the sky stands behind it and shines through */); this.pegs = new Rods(12); this.g.w.sc.add(this.pegs.mesh); this.four = L.map((rows, i) => { const c = new Cloth(this.g.w.sc, this.mat!, i); c.rows = rows; c.thin = 1 + 0.75 * Math.max(0, 1 - rows[6]); /* what is white stands dark before the sky, unless the sky shines through */ return c; }); }
  tick(dt: number) { if (!this.four.length) return; const P = this.g.cutCam?.p ?? this.g.pl.p, o = out(AT.line.x[1], 0, AT.line.z), near = Math.hypot(P.x - o.x, P.z - o.z) < 90; for (const c of this.four) c.mesh.visible = near; this.pegs!.mesh.visible = near; if (!near) return; this.t += dt; const y = AT.line.h - 0.04; this.pegs!.begin(o.x, o.y, o.z); this.four.forEach((c, i) => { c.hang(PEGS[i], y, AT.line.z, this.t, 0, 0.42); for (const e of [-0.52, 0, 0.52]) this.pegs!.rod(out(PEGS[i] + e * WIDE, y + 0.09, AT.line.z), out(PEGS[i] + e * WIDE, y - 0.1, AT.line.z), 0.045, PEG); }); this.pegs!.end(); }
  drop() { for (const c of this.four) c.drop(); this.four = []; this.pegs?.drop(); this.pegs = null; this.mat?.dispose(); this.mat = null; this.word = ''; }
}

/** True when four of them hang there. */
export function* dyeing(g: Game, o: Dye): Act<boolean> {
  const w = g.w, I = g.inp, run = o.run(); if (!run) return false;
  const mat = linen(), rods = new Rods(60), cloth = [0, 1, 2, 3].map(i => new Cloth(w.sc, mat, i)), beds = [0, 1, 2, 3].map(i => new Blue(i, o.slow, !g.set.rhythm)), three: Actor[] = [], pulls: Pull[] = [], me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }, T = new Tread(), halt = menus(g), mate = () => (g.s.ally ? w.actors.by.get(g.s.ally) : undefined); w.sc.add(rods.mesh);
  let last = w.time, acc = 0, t = 0, n = 3, song: Dyers | null = null, from = 3, walk = 1, seen = '', gone = false, over = false, idle = 0, held = 0, drip = 0, hit = false, bow = 0; const p = PLACE(3);
  const undo = () => { if (team.undo !== undo) return; team.undo = team.lock = null; song?.close(); song = null; rods.drop(); for (const c of cloth) c.drop(); mat.dispose(); for (const a of three) w.actors.drop(a); three.length = 0; run.turn = [0, 0, 0, 0]; g.rope = null; }; team.undo?.(); team.undo = undo; team.lock = { beds, get n() { return n; }, get walk() { return walk; }, get over() { return over; } };
  const tell = (s: string) => { if (s === seen) return; seen = s; g.ui.say(s); };
  /** Three who sing, on the stage that floats, and only as long as there is a cloth in the water. They sway with it, and when they stop they stand still: whoever cannot hear them sees it. */
  const SING = [[-54, 25.2, 0.3], [-51.2, 25, 0], [-49.8, 24.8, -0.25]] as const, singers = () => SING.forEach(([x, z], i) => { const look = wear({ id: 'dyer' + i, seed: 21 + i * 4, build: ['barrel', 'plain', 'reed'][i], scale: [1, 0.97, 1.03][i], fem: i === 1 ? 1 : 0, face: [2, 6, 1][i], skin: [0x9c6643, 0xc98f63, 0xb57a50][i], hair: [0x8f8a80, 0x3a2f28, 0x4a4038][i], hairStyle: 'bun', beard: i === 0 ? 'full' : undefined, coat: 0 } as never, 's_vat', i), q = out(x, 0, z), a = w.actors.extra('stair.dyer' + i, look, q.x, q.y, q.z, F.ry); w.actors.ensure(a); three.push(a); pulls.push({ ...me }); });
  const sing = (dt: number) => { const b = beds[n], on = b.song !== null, y = run.stage.y - Q + 0.55; bow += ((on ? 0 : 1) - bow) * Math.min(1, dt * (on ? 6 : 2.2)); three.forEach((a, i) => { const [x, z, turn] = SING[i], k = on ? Math.sin(((b.song! / (BEAT * o.slow)) * PI) / 2 + i * 0.25) : 0, breath = on ? 0.5 + 0.5 * Math.cos((b.song! / (BEAT * o.slow)) * PI / 2) : 0, yaw = turn, f = V(Math.sin(yaw), 0, Math.cos(yaw)), l = V(Math.cos(yaw), 0, -Math.sin(yaw)), q = V(x, 0, z), feet = [0.13, -0.13].map(s => ({ p: q.clone().addScaledVector(l, s), on: true })) as Stand['feet'], s: Stand = { p: q, yaw, h: 0.985, tilt: mix(-0.05 - 0.03 * breath, 0.1, bow), side: 0.075 * k, twist: 0.1 * k, nod: mix(-0.12 - 0.08 * breath, 0.3, bow), feet, hands: [q.clone().addScaledVector(f, 0.24).addScaledVector(l, 0.03).setY(0.98 + 0.03 * breath), q.clone().addScaledVector(f, 0.27).addScaledVector(l, -0.03).setY(0.93 + 0.03 * breath)] }, P = pulls[i], W = out(x, y, z); P.as = draw(s, a.rig?.root.scale.y ?? 1); P.t += dt; w.actors.place(a, W.x, W.y, W.z, yaw + F.ry); a.pull = P; a.pose = 'haul'; a.sits = true; a.run = 0; }); };
  /** The rope comes down from the roller: whoever pulls it lets the cloth down. */
  const stand = (dt: number) => { const b = beds[n], d = b.down, goes = walk < 1, u = ease(walk), a = PLACE(from), z = PLACE(n); p.lerpVectors(a, z, goes ? walk * walk * (3 - 2 * walk) : 1); const turn = goes ? ease(walk / 0.16) * (1 - ease((walk - 0.86) / 0.14)) : 0, yaw = PI + (PI / 2) * turn, feet = T.step(dt, p, yaw, 0.3, 0.08), hx = z.x, reach = goes ? 0 : ease((t - held) / 0.4), y0 = 1.6 - 0.78 * d, rope = (y: number) => V(hx, y, mix(AT.z + 0.12, 34.42, Math.min(1, (AT.roller - y) / 1.1))), sw = goes ? Math.sin(p.x * 4.4) : 0, idleL = HANG(1, 0.12 + 0.2 * sw), idleR = HANG(-1, 0.12 - 0.2 * sw), s: Stand = { p, yaw, h: 0.985 - 0.11 * d, tilt: mix(0.03, 0.1 + 0.2 * d, reach), twist: 0, nod: 0.04 + 0.2 * d, look: goes ? 0 : -0.42 * (1 - d) * reach, by: -0.05 * d, feet, hands: goes || reach < 0.5 ? [idleL, idleR] : [rope(y0 + 0.14), rope(y0 - 0.14)] }; void u; return { s, yaw, rope, y0 }; };
  const show = (dt: number) => {
    const { s, yaw, rope, y0 } = stand(dt), P = o3(p); me.as = draw(s, g.rig.root.scale.y || 1); me.t += dt; g.pl.place(P.x, P.y + 0.02, P.z, yaw + F.ry); g.rope = me; rods.begin(P.x, P.y, P.z);
    beds.forEach((b, i) => { const x = AT.pools[i], top = CLEAR + TALL + WATER - DROP * b.down; cloth[i].rows = b.rows; cloth[i].hang(x, top, AT.z, t, b.dips ? Math.max(0.15, 1 - b.up / 40) : 0.25, 0.04); run.turn[i] = b.down * 9; const bar = (y: number, k: number) => rods.rod(out(x - WIDE * 0.55, y, AT.z), out(x + WIDE * 0.55, y, AT.z), k, WOOD); bar(top + 0.02, 0.05); bar(top - TALL, 0.055); for (const e of [-0.5, 0.5]) rods.rod(out(x + e, top + 0.02, AT.z), out(x + e, AT.roller, AT.z), 0.02, HEMP);
      /* the rope over the roller, with a stone on its other end that brings the cloth up again */ const rx = PLACE(i).x, up = V(rx, AT.roller + 0.1, AT.z); rods.rod(o3(V(rx, AT.roller, AT.z - 0.12)), out(rx, 0.75 + 1.1 * b.down, AT.z - 0.12), 0.026, HEMP); rods.rod(out(rx, 0.75 + 1.1 * b.down, AT.z - 0.12), out(rx, 0.5 + 1.1 * b.down, AT.z - 0.12), 0.2, WOOD); if (i === n && walk >= 1) { rods.rod(o3(up), o3(rope(y0 + 0.14)), 0.026, HEMP); rods.rod(o3(rope(y0 + 0.14)), o3(rope(y0 - 0.14)), 0.026, HEMP); rods.rope(o3(rope(y0 - 0.14)), out(rx + 0.1, 0.03, 34.6), 0.026, HEMP, 0.1, 5); } else rods.rope(o3(up), out(rx + 0.1, 0.03, 34.5), 0.026, HEMP, 0.06, 6); }); rods.end(); sing(dt);
  };
  /** Behind him, so that cloth and strip hang side by side before one; and while a cloth is down for long, over the water to those who sing. */
  const eye = (dt: number, fresh = false) => { const b = beds[n], x = p.x + 0.98, L = b.long, k = b.song !== null && L > 8 ? ease((b.song - 1.6) / 3.2) * (1 - ease((b.song - (L - 3.6)) / 2.4)) : 0, a = V(x + 0.62, 2.05, 38.5), l = V(x + 0.18, 1.12, 33), /* under the roller and between the ropes: there is room, the cloth is down */ A = V(x + 0.02, 1.4, 32.5), B = V(mix(x, -51.6, 0.8), -0.62, 25); void dt; g.cutCam = { p: o3(a.lerp(A, k)), l: o3(l.lerp(B, k)), f: mix(43, 38, k), k: fresh ? 1e3 : 4 }; };
  const heard = (b: Blue) => { for (const e of b.events.splice(0)) { const c = out(AT.pools[n], WATER, AT.z); if (e === 'rope') g.au.play('strain', c.x, c.y, c.z, 0.3); if (e === 'in' || e === 'out') { g.au.play('splash', c.x, c.y, c.z, e === 'in' ? 0.35 : 0.25); w.fx.splash(c.x, c.y, c.z, e === 'in' ? 0.4 : 0.25); } if (e === 'song') { song ??= g.au.bench && new Dyers(g.au.bench.c, g.au.bench.out, 0.5); song?.begin(); } if (e === 'end') song?.hush(0.5); if (e === 'broken') song?.hush(0.25); } };
  const aside = () => { const a = mate(); if (!a) return; const q = out(AT.pools[3] + 2.2, 0, 35.6); a.hide = false; a.run = 0; w.actors.place(a, q.x, q.y, q.z, PI + 0.5 + F.ry); };
  try {
    g.ui.hush(true); yield* g.cut(() => { g.ui.letterbox(true); g.seated = false; singers(); aside(); T.fresh(); held = 0; last = w.time; show(1 / 60); eye(1 / 60, true); }, DARK); last = w.time;
    while (n >= 0 && !gone) {
      held = t; idle = 0; hit = false; let been = false;
      yield () => {
        if (I.tapped('fwd')) hit = true; if (halt()) { last = w.time; return false; } const dt = Math.min(0.1, Math.max(0, w.time - last)), b = beds[n], key = I.down('fwd') || I.vy > 0.4; last = w.time; t += dt; team.busy = 0.6; g.ui.letterbox(true); for (acc += dt; acc >= STEP; acc -= STEP) { b.step(STEP, key && t - held > 0.3, hit); hit = false; } heard(b); if (b.song !== null) song?.step(b.song, b.long, o.slow); if (b.dips) been = true; idle = key || !b.rests ? 0 : idle + dt;
        /* it drips on the water as long as it is wet */ if (been && b.down < 0.2 && b.up < 14 && (drip -= dt) < 0) { drip = 0.12 + b.up * 0.05; const c = out(AT.pools[n] + (Math.random() - 0.5) * WIDE, WATER, AT.z); w.fx.splash(c.x, c.y, c.z, 0.06); }
        show(dt); eye(dt); tell(!been && t - held > 2 && idle > 1.5 ? I.label('fwd') : been && idle > 2.6 && b.up > 2 ? I.label('left') : ''); if (I.down('use') && idle > 1) gone = true; return gone || (b.rests && t - held > 0.6 && (I.down('left') || I.vx < -0.4));
      };
      tell(''); if (gone || !n) break; from = n--; walk = 0; yield () => { if (halt()) { last = w.time; return false; } const dt = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; t += dt; walk = Math.min(1, walk + dt / 3.1); show(dt); eye(dt); return walk >= 1; };
    }
    if (!gone) { // they hang side by side, and one sees the time in them
      const word = write(beds.map(b => b.rows)), s0 = { t: 0 }; yield* g.cut(() => { over = true; for (const c of cloth) c.mesh.visible = false; rods.mesh.visible = false; g.rope = null; song?.hush(); o.keep(word); o.line.show(word); o.line.tick(1 / 60); const q = out(-40.7, 0, 42.5), a = mate(), u = out(-39.9, 0, 42.1); g.pl.place(q.x, q.y + 0.05, q.z, -0.75 + F.ry); if (a) { a.hide = false; w.actors.place(a, u.x, u.y, u.z, -0.7 + F.ry); } g.cutCam = { p: out(-43.2, 0.95, 37.7), l: out(-43.6, 1.72, AT.line.z), f: 52, k: 1e3 }; }, DARK);
      last = w.time; yield () => { const dt = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; s0.t += dt; const k = ease(s0.t / 9); g.cutCam = { p: out(-43.2 - 0.4 * k, 0.95 + 0.1 * k, 37.7 + 0.4 * k), l: out(-43.6 - 0.2 * k, 1.72, AT.line.z), f: 52, k: 20 }; return g.skip || s0.t > 8; };
    }
    yield* g.cut(() => { undo(); g.cutCam = null; g.camSnap = 0; g.ui.letterbox(false); o.dark(); const q = gone ? out(p.x, 0, 35.6) : out(-43.8, 0, 41.6), yaw = gone ? PI : 0; g.pl.place(q.x, q.y + 0.05, q.z, yaw + F.ry); g.yaw = yaw + F.ry + PI; g.pitch = -0.08; const a = mate(); if (a) { const u = gone ? out(p.x + 1.6, 0, 36) : out(-42.4, 0, 41.3); a.hide = false; w.actors.place(a, u.x, u.y, u.z, yaw + F.ry); } }, DARK);
    return !gone;
  } finally { undo(); team.busy = 0; g.skip = false; g.cutCam = null; g.ui.letterbox(false); g.ui.hush(false); g.ui.say(''); g.fade(0, DARK); }
}
void need;
