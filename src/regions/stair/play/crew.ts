import * as THREE from 'three';
import { clamp, damp, lerp, wrapAngle } from '../../../core/math';
import { drawn, trueAt } from '../../../core/origin';
import { giveHeads } from '../../../data/crowd';
import type { Who } from '../../../data/cast';
import { dressing } from '../../../data/outfits';
import type { Game } from '../../../game/game';
import type { Walker } from '../../../game/haul';
import { Geo } from '../../../models/geo';
import { animate, growing, type Look, type Pose, type Rig, unmake } from '../../../models/people';
import type { Pull } from '../../../models/pull';
import { inkMat } from '../../../render/ink';
import { barge, beside, path, river } from '../places/gullet';
import { AHEAD, CREW, MINE, WALKS } from './course';
/** The sixteen at the rope, the rope itself with its thirty-seven empty loops, Rin who knocks, and the feet of everybody, you included. `Course` says how they lean; here they are bodies on a path. They stand in for themselves until the hauling clothes are there (order M1e: `s_rope`): whoever makes them puts them into `LOOKS`. */
const linen = [0xe6dcc4, 0xd8d6c8, 0xe9d8b4, 0xd6c9b0, 0xc9c4b4, 0xe2d2bc], skin = [0xc98d62, 0xb87a50, 0xe0b088, 0x8a5a3c, 0xd8a47a, 0xa8704a, 0xcf9668], hair = [0x2a1d1c, 0x5a3220, 0x3a2418, 0x9a9288, 0x7a3a24];
const LOOKS = function* (): Generator<void, Look[]> { const fem = [1, 3, 6, 9, 12, 14], old = [4, 9, 15], young = [5, 13]; const all = WALKS.map((loop, i) => ({ id: 'rope.' + loop, name: '', role: '', at: [i * 4, 0], look: { seed: loop * 37 + 5, build: 'plain', skin: skin[(i * 3) % 7], hair: hair[(i * 2) % 5], coat: linen[(i * 5) % 6], trim: 0x6e5138, pants: 0x5a5048, scale: i === 0 ? 1.07 : 0.97 + ((i * 13) % 7) * 0.012, stout: i % 3 === 0 ? 1.12 : 1, ...(fem.includes(i) ? { fem: 1, hairStyle: 'bun' } : {}), ...(old.includes(i) ? { age: 'elder' } : young.includes(i) ? { age: 'teen', scale: 0.94 } : {}), ...(i % 5 === 2 ? { hat: 'band', hatCol: 0xefe6d2 } : {}) } as Look })) as unknown as Who[]; giveHeads(all); yield* dressing(all); return all.map(w => ({ ...w.look, id: w.id })); };
const RIN: Look = { id: 'rope.rin', seed: 77, build: 'small', age: 'child', fem: 1, scale: 0.92, face: 1, skin: 0xb98a5a, hair: 0x2a1d1c, hairStyle: 'braid', coat: 0x7c8f6a, trim: 0xe0cc92, pants: 0x5a5048, length: 'short' } as Look;

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = V(), C = V(), X = V(), Y = V(), Z = V(), M = new THREE.Matrix4(), HEMP = new THREE.Color(0xb89a68), HIDE = new THREE.Color(0x6e5138), IRON = new THREE.Color(0x5c5a58);
/** Two feet that stay where they are put down, in metres along the path. */
export class Feet {
  at = [0, 0]; private from = [0, 0]; up = [0, 0]; private n = -1; private far = [0.42, 0.42]; /** a foot has just come down */ down = false;
  constructor(s = 0) { this.set(s); } set(s: number) { this.at = [s + 0.16, s - 0.2]; this.up = [0, 0]; }
  step(dt: number, s: number, steps: number, stride = 0.42) {
    this.down = false; const go = (i: number, far: number) => { this.from[i] = this.at[i]; this.up[i] = 1; this.far[i] = far; }; if (this.n < 0) this.n = steps; if (steps !== this.n) { this.n = steps; go(this.at[0] < this.at[1] ? 0 : 1, stride); }
    for (const i of [0, 1]) if (this.up[i] > 0) { this.up[i] = Math.max(0, this.up[i] - dt / 0.36); const u = this.up[i]; this.at[i] = lerp(s + this.far[i], this.from[i], u * u * (3 - 2 * u)); if (!u) this.down = true; } else if (this.at[i] < s - 0.6 && !this.up[1 - i]) go(i, 0.1) /* the other one only follows: with both of them ahead one would sit down */; else if (Math.abs(this.at[i] - s) > 1.1) this.at[i] = s + (i ? -0.2 : 0.16);
  }
  /** For the drawing: how far ahead of the hips, how high. */ foot(i: number, s: number): [number, number] { return [this.at[i] - s, 0.13 * Math.sin(this.up[i] * Math.PI)]; }
}
/** Across the path, from the rock to the water, for whoever walks beside the rope. */
const across = (side: number) => -0.08 + 0.46 * side;
interface One { rig: Rig | null; loop: number; feet: Feet; pull: Pull; s: number; off: number; shT: number; shade: number; shoulder: THREE.Vector3; hip: THREE.Vector3; back: THREE.Vector3 }
export class Crew {
  group = new THREE.Group(); people: One[]; rin: One; me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0, left: true }; feet = new Feet(); /** how many bodies are still to come */ left = WALKS.length + 1; private rods: THREE.InstancedMesh; private loops: THREE.InstancedMesh; private n = 0; private base = V(); private jobs: Generator<void, void>[] = []; private swing = 0; private lastV = 0; private knock = 1; /** `held`: they are in the loops. `rest`: the rope lies on the path. */ mode: 'away' | 'held' | 'rest' = 'away'; s = 0; b = 0;
  constructor(private g: Game) {
    const one = (loop: number): One => ({ rig: null, loop, feet: new Feet(), pull: { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: loop % 3, look: 0, t: loop * 1.7, left: true }, s: 0, off: 0, shT: 0, shade: 1, shoulder: V(), hip: V(), back: V() });
    this.people = WALKS.map(one); this.rin = one(0); const rod = new THREE.CylinderGeometry(0.5, 0.5, 1, 7, 1, true), mat = inkMat({ paint: 0, key: 'rope' }); this.rods = new THREE.InstancedMesh(rod, mat, 330); this.rods.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(330 * 3).fill(1), 3);
    const q = new Geo(), P: [number, number, number][] = [], n = 14; for (let a = 0; a <= n; a++) { const t = a / n; P.push([0, -0.74 * (0.5 - 0.5 * Math.cos(t * Math.PI * 2)), Math.sin(t * Math.PI * 2) * (0.05 + 0.09 * Math.sin(t * Math.PI))]); } for (let a = 0; a < n; a++) { const u = Math.sin(((a + 0.5) / n) * Math.PI) ** 3; q.beam(P[a], P[a + 1], 0.07 + 0.12 * u, 0x9a8262, 0.026 + 0.016 * u); }
    this.loops = new THREE.InstancedMesh(q.build(), inkMat({ paint: 0, vertexColors: true, side: THREE.DoubleSide, key: 'loop' }), CREW.loops); for (const m of [this.rods, this.loops]) { m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.userData.region = true; this.group.add(m); } this.group.visible = false; g.w.sc.add(this.group);
  }
  /** Puts them together, `ms` milliseconds a picture, the nearest of them first. */
  pump(ms = 2.5) { const t0 = performance.now(); do this.put(); while (this.left > 0 && performance.now() - t0 < ms); return this.left; }
  private put() { if (!this.jobs.length && this.left > 0 && !this.begun) { this.begun = true; let L: Look[] = []; const make = (o: One, l: () => Look) => (function* (c: Crew): Generator<void, void> { const r = yield* growing(l()); r.root.rotation.order = 'YXZ'; r.root.visible = false; r.mesh.userData.fine = 0.72; r.hull.userData.fine = 0.42; c.group.add(r.root); o.rig = r; c.left--; })(this); this.jobs.push((function* () { L = yield* LOOKS(); })()); this.people.map((o, i) => ({ o, i, d: Math.abs(o.loop - MINE) })).sort((a, b) => a.d - b.d).forEach(({ o, i }) => this.jobs.push(make(o, () => L[i]))); this.jobs.push(make(this.rin, () => RIN)); } if (this.jobs.length && this.jobs[0].next().done) this.jobs.shift(); }
  private begun = false; /** the four nearest to the eye: only they throw a shadow of their own */ private near: One[] = [];
  private nearest() { const c = this.g.w.cam.position, d = (o: One) => { const q = o.rig?.root.position; return q && o.rig!.root.visible ? Math.hypot(q.x - c.x, q.y - c.y, q.z - c.z) : 1e9; }; this.near = [...this.people, this.rin].filter(o => d(o) < 12).sort((a, b) => d(a) - d(b)).slice(0, 4); }
  private rod(a: THREE.Vector3, b: THREE.Vector3, w: number, c: THREE.Color, h = w, flat?: THREE.Vector3) {
    if (this.n >= 330) return; Y.subVectors(b, a); const L = Y.length(); if (L < 1e-3) return; Y.divideScalar(L); X.copy(flat ?? (Math.abs(Y.y) > 0.9 ? X.set(1, 0, 0) : X.set(0, 1, 0))).cross(Y).normalize(); Z.crossVectors(X, Y); M.makeBasis(X.multiplyScalar(w), Y.multiplyScalar(L + w * 0.3), Z.multiplyScalar(h)); M.setPosition((a.x + b.x) / 2 - this.base.x, (a.y + b.y) / 2 - this.base.y, (a.z + b.z) / 2 - this.base.z); this.rods.setMatrixAt(this.n, M); this.rods.instanceColor!.setXYZ(this.n, c.r, c.g, c.b); this.n++;
  }
  /** Whether somebody is in the picture at all: skinned bodies are not asked by the drawing. */
  private sees(x: number, y: number, z: number) { const c = this.g.w.cam; A.set(x, y, z); drawn(A); A.applyMatrix4(c.matrixWorldInverse); const d = -A.z, t = Math.tan((c.fov * Math.PI) / 360); return d > -1 && Math.abs(A.y) < d * t + 1.6 && Math.abs(A.x) < d * t * c.aspect + 1.6; }
  private body(o: One, dt: number, t: number, pose: Pose, yaw: number, still = false) {
    const r = o.rig, q = path(o.s, o.off), cam = this.g.w.cam.position, d = Math.hypot(q.x - cam.x, q.y - cam.y, q.z - cam.z); if (!r) return d; const R = r.root; R.visible = d < 190 && d > 0.7 && this.sees(q.x, q.y + 0.9, q.z); if (!R.visible) return d;
    R.position.set(q.x, q.y + 0.02, q.z); R.rotation.y = q.ry + yaw; r.hull.visible = d < 14; r.mesh.castShadow = this.near.includes(o); if ((o.shT -= dt) < 0) { o.shT = 0.5; o.shade = this.g.w.actors.lit(q.x, q.y + 1.3, q.z); } r.u.uShade.value = damp(r.u.uShade.value, o.shade, 5, dt);
    if (d < 45 || !still || Math.floor(t * 12 + o.loop) % 3 === 0) animate(r, pose, t, dt); return d;
  }
  /** Where the band lies on somebody, in true metres: over the shoulder by the rock, across the breast, to the hip on the water's side. */
  private band(r: Rig, o: { shoulder: THREE.Vector3; hip: THREE.Vector3; back: THREE.Vector3 }) { r.chest.updateWorldMatrix(true, false); const D = r.dim, at = (v: THREE.Vector3, x: number, y: number, z: number) => { v.set(x, y, z).applyMatrix4(r.chest.matrixWorld); return trueAt(v); }; at(o.shoulder, D.sh * 0.62, D.sy + 0.055, 0.03); at(o.hip, -D.sh * 0.95, D.sy - 0.32, 0.05); at(o.back, D.sh * 0.35, D.sy - 0.02, -D.back - 0.05); at(C, D.sh * 0.05, D.sy - 0.13, D.front + 0.035); return C; }
  /** One picture. `x` is where the front of the rope is, `b` the barge. */
  show(dt: number, q: { x: number; b: number; v: number; pull: number; folk: Walker[]; stuck: boolean; down: number; bump: number; you: { on: boolean; lean: number; steps: number; side: number; s: number; pull: number; /** it is you who knocks */ stick?: boolean }; knock: number; bargeAt?: { off: number; yaw: number } }, look: (loop: number) => number = () => 0) {
    const t = this.g.w.time, loop = (n: number) => q.x - (n - 0.5) * CREW.gap; this.mode = 'held'; this.group.visible = true; this.s = q.you.s; this.b = q.b; barge.to(q.b, q.bargeAt?.off, q.bargeAt?.yaw); this.begin(q.you.s); const you = q.you, taut = clamp(q.pull / 3500);
    // the bodies
    for (const o of this.people) { const w = q.folk.find(f => f.loop === o.loop)!; o.s = loop(o.loop) + 0.55; o.off = across(w.side); o.feet.step(dt, o.s, w.steps, 0.42 + 0.04 * Math.sin(o.loop)); const p = o.pull; p.lean = damp(p.lean, clamp(0.34 + 0.66 * w.lean + q.bump * 0.3), 14, dt); p.l = o.feet.foot(0, o.s); p.r = o.feet.foot(1, o.s); p.t += dt; p.down = 0; p.look = damp(p.look, look(o.loop), 4, dt); this.body(o, dt, t, { mode: 'haul', pull: p, flow: true, heed: false }, 0); }
    // you
    const P = this.me; if (you.on) { this.feet.step(dt, you.s, you.steps); P.lean = damp(P.lean, clamp((q.down > 0.3 ? 0.9 : 0.3) + 0.7 * you.lean), 14, dt); P.down = damp(P.down, q.down, 7, dt); P.l = this.feet.foot(0, you.s); P.r = this.feet.foot(1, you.s); P.t += dt; P.knock = you.stick ? damp(P.knock ?? 0.8, you.lean > 0.3 ? 0 : 0.85, 16, dt) : undefined; if (P.down > 0.4) { P.l = [-0.5, 0]; P.r = [-0.62, 0]; } }
    // Rin goes along the rock, a little ahead of you, with an iron and a stick
    { const o = this.rin, s = you.s + 3.1; o.off = -1.15; if (Math.abs(o.s - s) > 6) { o.s = s; o.feet.set(s); } const v = clamp((s - o.s) * 1.6, 0, 1.6); o.s += v * dt; this.knock = Math.min(1, this.knock + dt * 1.8); if (q.knock > 0) this.knock = 0; const k = this.knock; o.pull.knock = q.knock < 0 ? 0.1 : k < 0.12 ? 0.55 * (1 - k / 0.12) : k < 0.5 ? 0 : (k - 0.5) * 1.8; o.feet.step(dt, o.s, 0, 0.34); const p = o.pull; p.lean = 0.12; p.l = o.feet.foot(0, o.s); p.r = o.feet.foot(1, o.s); p.t += dt; p.look = -0.35; this.body(o, dt, t, { mode: 'haul', pull: p, flow: true }, 0); if (o.rig?.root.visible) this.stick(o.rig, true); } if (you.stick) this.stick(this.g.rig, false);
    // the rope runs between them and the water. Where somebody pulls it is up, and where nobody is it sags, the less the harder they pull
    const own = this.g.rig, ring = [...this.people.map(o => ({ n: o.loop, r: o.rig, o, off: o.off, p: o.pull.lean })), ...(you.on ? [{ n: MINE, r: own, o: { shoulder: A.clone(), hip: V(), back: V() }, off: across(you.side), p: P.lean }] : [])].sort((a, b) => a.n - b.n);
    const over = (n: number): [number, number] => { let i = 0; while (i < ring.length && ring[i].n < n) i++; const a = ring[i - 1], c = ring[i]; const y = (r: (typeof ring)[0]) => 1.0 - 0.14 * r.p, z = (r: (typeof ring)[0]) => Math.max(0.52, r.off + 0.42); if (!a) return [y(c), z(c)]; if (!c) return [y(a), z(a)]; const u = (n - a.n) / (c.n - a.n), gap = (c.n - a.n) * CREW.gap, sag = Math.min(0.6, 0.02 * gap ** 1.8) * (1.15 - 0.8 * taut); return [lerp(y(a), y(c), u) - sag * 4 * u * (1 - u), lerp(z(a), z(c), u)]; };
    const on = (n: number, v: THREE.Vector3) => { const [y, z] = over(n), w = path(loop(n), z); return v.set(w.x, w.y + y, w.z); }, a = V(), c = V(); on(1, a); for (let n = 1.5; n <= CREW.loops + 0.01; n += 0.5) { on(n, c); this.rod(a, c, 0.055, HEMP); a.copy(c); }
    this.tow(a, q.b, q.bargeAt, taut);
    for (const r of ring) { if (!r.r || (r.r !== own && !r.r.root.visible)) continue; const m = this.band(r.r, r.o).clone(), e = on(r.n + 0.28, c); X.set(0, 0, 0); this.rod(r.o.shoulder, m, 0.1, HIDE, 0.03); this.rod(m, r.o.hip, 0.1, HIDE, 0.03); this.rod(r.o.shoulder, r.o.back, 0.07, HIDE, 0.03); this.rod(r.o.back, e, 0.035, HIDE); this.rod(r.o.hip, e, 0.035, HIDE); }
    this.swing += (q.v - this.lastV) * 0.6; this.lastV = q.v; this.swing = damp(this.swing, 0.25 * Math.sin(t * 2.6) * Math.min(1, q.v), 2.4, dt); let k = 0; for (let n = 1; n <= CREW.loops; n++) { if (ring.some(r => r.n === n)) continue; on(n, c); const w = path(loop(n)); this.hang(k++, c, w.ry + 0.3 * Math.sin(n * 7.3), this.swing * (0.8 + 0.4 * Math.sin(n * 3.1)) + 0.06 * Math.sin(t * 1.7 + n), 1); } this.loops.count = k; this.end();
  }
  /** The stick, and for Rin the piece of rail she knocks on. */
  private stick(r: Rig, rail: boolean) { const at = (h: THREE.Object3D, v: THREE.Vector3) => { h.updateWorldMatrix(true, false); return trueAt(v.setFromMatrixPosition(h.matrixWorld)); }, h = at(r.hL, A), yaw = r.root.rotation.y, f = V(Math.sin(yaw), 0, Math.cos(yaw)), e = V().copy(h).addScaledVector(f, 0.42); e.y += 0.16; this.rod(V().copy(h).addScaledVector(f, -0.12), e, 0.03, HEMP); if (rail) { const q = at(r.hR, C), b = V().copy(q); q.y += 0.05; b.y -= 0.34; b.addScaledVector(f, 0.06); this.rod(q, b, 0.07, IRON, 0.03); } }
  private hang(i: number, p: THREE.Vector3, yaw: number, tip: number, tall: number) { const m = M.makeRotationFromEuler(E.set(tip, yaw, 0, 'YXZ')); m.scale(S.set(1, tall, 1)); m.setPosition(p.x - this.base.x, p.y - this.base.y, p.z - this.base.z); this.loops.setMatrixAt(i, m); }
  private begin(s: number) { const q = river(s); this.base.set(Math.round(q.x), Math.round(q.y), Math.round(q.z)); this.nearest(); this.rods.position.copy(this.base); this.loops.position.copy(this.base); this.n = 0; }
  private end() { this.rods.count = this.n; this.rods.instanceMatrix.needsUpdate = this.rods.instanceColor!.needsUpdate = this.loops.instanceMatrix.needsUpdate = true; }
  /** From the last loop to the bow. It hangs into the water when nobody pulls. */
  private tow(from: THREE.Vector3, b: number, o: { off: number; yaw: number } | undefined, taut: number) { const yaw = o?.yaw ?? 0, w = beside(b, o?.off ?? 0.4, 1.5), h = w.ry + yaw, to = V(w.x + Math.sin(h) * 7.4, w.y, w.z + Math.cos(h) * 7.4), a = from.clone(), c = V(); for (let i = 1; i <= 18; i++) { const u = i / 18; c.lerpVectors(from, to, u); c.y -= (2.4 - 1.9 * taut) * 4 * u * (1 - u) * 0.7; const low = river(b + (1 - u) * 34).y - 0.1; c.y = Math.max(c.y, low); this.rod(a, c, 0.055, HEMP); a.copy(c); } }
  /** They have laid it down: the rope is on the path, and they sit and stand beside it. `s` is where your loop lies. */
  rest(dt: number, b: number, me: { x: number; y: number; z: number }, day: boolean, laid = true) {
    const t = this.g.w.time, s0 = b + AHEAD, loop = (n: number) => s0 + (MINE - n) * CREW.gap, first = this.mode !== 'rest'; this.mode = 'rest'; this.group.visible = true; this.s = s0; this.b = b; if (first) barge.to(b); this.begin(s0);
    for (const o of this.people) { if (!day) { if (o.rig) o.rig.root.visible = false; continue; } const k = o.loop, sit = k % 3 !== 1; o.s = loop(k) + 0.35 * Math.sin(k * 5); o.off = laid ? (sit ? -0.95 : -0.45 - 0.2 * Math.sin(k * 3)) : sit ? 0.62 : 0.15 + 0.2 * Math.sin(k * 3) /* the rope is still on its sticks by the rock */; const q = path(o.s, o.off), d = Math.hypot(me.x - q.x, me.z - q.z), yaw = (laid ? -1 : 1) * (Math.PI / 2) + 0.5 * Math.sin(k * 11), to = wrapAngle(Math.atan2(me.x - q.x, me.z - q.z) - q.ry - yaw); o.pull.look = damp(o.pull.look, d < 4 ? clamp(to, -1, 1) : 0, 4, dt); this.body(o, dt, t, { mode: sit ? 'sitlow' : 'idle', look: o.pull.look || undefined }, yaw, true); }
    { const o = this.rin; if (day) { o.s = s0 + 3.1; o.off = -0.7; this.body(o, dt, t, { mode: 'sitlow' }, -1.2, true); } else if (o.rig) o.rig.root.visible = false; }
    if (!laid) { this.loops.count = 0; this.end(); return; } const a = V(), c = V(), on = (n: number, v: THREE.Vector3) => { const w = path(loop(n), 0.42 + 0.16 * Math.sin(n * 1.9)); return v.set(w.x, w.y + 0.06, w.z); }; on(1, a); for (let n = 1.5; n <= CREW.loops + 0.01; n += 0.5) { on(n, c); this.rod(a, c, 0.055, HEMP); a.copy(c); } this.tow(a, b, undefined, 0);
    for (let n = 1; n <= CREW.loops; n++) { on(n, c); c.y += 0.02; const w = path(loop(n)); this.hang(n - 1, c, w.ry - Math.PI / 2 + 0.5 * Math.sin(n * 7.3), Math.PI / 2 - 0.06, 1); } this.loops.count = CREW.loops; this.end();
  }
  hide() { this.mode = 'away'; this.group.visible = false; }
  drop() { this.jobs.length = 0; for (const o of [...this.people, this.rin]) if (o.rig) { unmake(o.rig); o.rig = null; } this.g.w.sc.remove(this.group); for (const m of [this.rods, this.loops]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); m.dispose(); } }
}
const E = new THREE.Euler(), S = V();
