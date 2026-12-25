// The people of Breadwater in the picture. Whoever has a task is a full figure; whoever only walks about is a small one far off (a hundred and forty triangles, one call for all of them) and a full one as soon as somebody can see their face.
import * as THREE from 'three';
import { clamp, damp, dampAngle, lerp, wrapAngle } from '../../../core/math';
import { Geo } from '../../../models/geo';
import { animate, person, type Pose, type Rig } from '../../../models/people';
import { STANCE, type Stance } from '../../../models/stance';
import { TOOL } from '../../../models/work';
import type { Sight } from '../../../render/field';
import { inkMat } from '../../../render/ink';
import type { V3 } from '../../../models/sdf';
import { crane, PEOPLE, WALKERS, WALKS, WORK, type Person } from './folk';
import { FRAMES } from './plan';
/** Within how many metres of the eye a walker is a full figure, and how much further before they are a small one again. */
export const NEAR = 30, BACK = 5;
/** A small figure: a coat, a head with hair or a hat, two arms and two legs that swing. aK: how far a part swings (legs and arms go against each other) and which colour it takes: 0 coat, 1 skin, 2 hair, 3 legs, 4 what is carried. */
function small(): THREE.BufferGeometry {
  const g = new Geo(), S: number[] = [], C: number[] = []; let at = 0; const as = (swing: number, c: number) => { const n = g.p.length / 3; for (; at < n; at++) { S.push(swing); C.push(c); } };
  g.lathe([[0.155, 1.44], [0.215, 1.3], [0.16, 1.02], [0.215, 0.72], [0.235, 0.5]], 7, 0xffffff); as(0, 0); g.lathe([[0.02, 1.76], [0.1, 1.7], [0.105, 1.56], [0.05, 1.44]], 6, 0xffffff); as(0, 1); g.push(0, 0, -0.03); g.lathe([[0.02, 1.8], [0.118, 1.73], [0.12, 1.6]], 6, 0xffffff); g.pop(); as(0, 2);
  for (const s of [1, -1]) { g.beam([s * 0.09, 0.74, 0], [s * 0.09, 0.02, 0.01], 0.12, 0xffffff); as(s, 3); g.beam([s * 0.235, 1.34, 0], [s * 0.255, 0.8, 0.04], 0.1, 0xffffff); as(-s * 0.62, 0); }
  g.box(0.36, 0.34, 0.26, 0xffffff, 0, 1.1, -0.3); as(0, 4); const q = g.build(); q.setAttribute('aK', new THREE.Float32BufferAttribute(S.flatMap((s, i) => [s, C[i]]), 2)); return q;
}
const mat = () => inkMat({ key: 'folk', paint: 0, vertPars: 'attribute vec2 aK; attribute vec4 aGo; attribute vec3 aC0, aC1, aC2, aC3; varying vec3 vC;', vert: `{ int k = int(aK.y+.5); vC = k == 0 ? aC0 : k == 1 ? aC1 : k == 2 ? aC2 : k == 3 ? aC3 : aC3*1.6+.12; float y0 = abs(aK.x) > .9 ? .80 : 1.33, a = aK.x == 0. ? 0. : sin(aGo.x)*aK.x*aGo.y, c = cos(a), s = sin(a); if(k == 4 && aGo.z < .5) transformed *= 0.; vec3 q = transformed-vec3(0., y0, 0.); if(aK.x != 0.) transformed = vec3(q.x, y0+q.y*c-q.z*s, q.y*s+q.z*c); transformed.y += .028*aGo.y*abs(cos(aGo.x)); transformed.y *= 1.+.0*aGo.w; }`, pre: 'varying vec3 vC;', colorFrag: 'diffuseColor.rgb = vC;' });
interface Walker { line: V3[]; long: number[]; s: number; dir: number; v: number; pause: number; who: number; phase: number; x: number; y: number; z: number; yaw: number; go: number; side: number; rig: number; bag: boolean; size: number }
interface Body { p: Person; rig: Rig | null; x: number; y: number; z: number; yaw: number; speed: number; s: number; dir: number; rest: number; line: V3[]; long: number[]; shade: number; shT: number; look: number; k: number }
/** What the show asks of the world. */
export interface World { /** 0 in the shade, 1 in the sun */ lit(x: number, y: number, z: number): number; /** how high the water stands in the basin */ level(): number; land(y: number): Pose['land']; /** the clock by which the crane goes */ now(): number }
const along = (l: V3[]) => { const d = [0]; for (let i = 1; i < l.length; i++) d.push(d[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][2] - l[i - 1][2])); return d; };
const on = (l: V3[], d: number[], s: number): [number, number, number, number] => { let i = 1; while (i < l.length - 1 && s > d[i]) i++; const a = l[i - 1], b = l[i], t = clamp((s - d[i - 1]) / Math.max(1e-3, d[i] - d[i - 1])); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), Math.atan2(b[0] - a[0], b[2] - a[2])]; };
export class Folk {
  group = new THREE.Group(); private mesh: THREE.InstancedMesh; private go: THREE.InstancedBufferAttribute; private cols: THREE.InstancedBufferAttribute[] = []; walkers: Walker[] = []; people: Body[] = []; private pool: { rig: Rig | null; of: number; shade: number; shT: number }[] = WALKERS.map(() => ({ rig: null, of: -1, shade: 1, shT: 0 })); private jobs: (() => void)[] = []; private work: Record<string, Stance> = {}; private m = new THREE.Matrix4(); private C = new THREE.Color();
  /** `looks`: the region's own people, by id. */
  constructor(private W: World, private base: { x: number; z: number }, looks: Record<string, Person['look']>) {
    let i = 0; for (const w of WALKS) { const f = FRAMES[w.frame - 1], line = w.at.map(([x, z]) => { const [a, b] = f.out(x, z); return [a, w.y, b] as V3; }), long = along(line), all = long[long.length - 1]; for (let q = 0; q < w.many; q++, i++) { const r = (k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1, who = (i * 5 + (i >> 3)) % WALKERS.length, kid = WALKERS[who].look.age === 'child'; this.walkers.push({ line, long, s: ((q + 0.2 + 0.6 * r(1)) / w.many) * all, dir: r(2) < 0.5 ? 1 : -1, v: (kid ? 1.35 : 0.95) + 0.4 * r(3), pause: r(4) < 0.22 ? 4 + 14 * r(5) : 0, who, phase: r(6) * 6, x: 0, y: w.y, z: 0, yaw: 0, go: 1, side: (r(7) - 0.5) * 0.9, rig: -1, bag: (WALKERS[who].look.dress?.id === 's_mill' && who === 3) || r(8) < 0.16, size: kid ? 0.68 : 0.95 + 0.09 * r(9) }); } }
    const N = this.walkers.length; this.mesh = new THREE.InstancedMesh(small(), mat(), N); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.mesh.position.set(base.x, 0, base.z); this.go = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute; this.mesh.geometry.setAttribute('aGo', this.go); for (let c = 0; c < 4; c++) { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute; this.cols.push(a); this.mesh.geometry.setAttribute('aC' + c, a); } this.group.add(this.mesh);
    const F = FRAMES[3]; for (const p of PEOPLE) { const own = looks['stair.' + p.id.slice(3)]; if (own) p.look = own; else if (!p.look.skin) continue; const [x, z] = F.out(p.x, p.z), line = (p.way ?? []).map(([a, b, y]) => { const [u, v] = F.out(a, b); return [u, y ?? p.y, v] as V3; }), b: Body = { p, rig: null, x, y: p.y, z, yaw: p.yaw + F.ry, speed: 0, s: 0, dir: 1, rest: 0, line, long: along(line), shade: 1, shT: 0, look: 0, k: this.people.length }; this.people.push(b); const id = p.look.id!; if (p.does === 'rake') TOOL[id] = 'rake'; const D = p.does as keyof typeof WORK; if (WORK[D]) STANCE[id] = this.work[p.id] = structuredClone(WORK[D][0]); this.jobs.push(() => { b.rig = this.make(p.look); }); }
    WALKERS.forEach((w, k) => this.jobs.push(() => { this.pool[k].rig = this.make(w.look); }));
  }
  private make(l: Person['look']) { const r = person(l); r.root.rotation.order = 'YXZ'; r.root.visible = false; this.group.add(r.root); return r; }
  /** One figure is put together; how many are still to come. */
  pump() { this.jobs.shift()?.(); return this.jobs.length; }
  /** Moves a drawing of work between its two ends: 0 the first, 1 the second. */
  private pose(id: string, [a, b]: [Stance, Stance], t: number) { const s = this.work[id], v = (x: number[], p: number[], q: number[]) => { for (let i = 0; i < x.length; i++) x[i] = lerp(p[i], q[i], t); }; s.h = lerp(a.h, b.h, t); v(s.by, a.by, b.by); v(s.hip, a.hip, b.hip); v(s.chest, a.chest, b.chest); v(s.head, a.head, b.head); v(s.L!.at, a.L!.at, b.L!.at); v(s.R!.at, a.R!.at, b.R!.at); }
  private show(r: Rig, x: number, y: number, z: number, yaw: number, pose: Pose, b: { shade: number; shT: number }, dc: number, t: number, dt: number) { r.root.visible = true; r.root.position.set(x, y, z); r.root.rotation.y = yaw; r.hull.visible = dc < 42; r.mesh.castShadow = dc < 48; if ((b.shT -= dt) < 0) { b.shT = 0.4; r.u.uShade.value = damp(r.u.uShade.value, this.W.lit(x, y + 1.3, z), 5, 0.6); } if (dc < 60 || Math.floor(t * 20) % 2) animate(r, { ...pose, land: dc < 16 ? this.W.land(y) : undefined }, t, dt); }
  /** `me`: whom they notice. */
  update(dt: number, t: number, cam: { x: number; y: number; z: number }, me: { x: number; y: number; z: number }, E: Sight) {
    const beat = crane(this.W.now())[1];
    for (const b of this.people) {
      const p = b.p, r = b.rig, d = Math.hypot(b.x - me.x, b.z - me.z), dc = Math.hypot(b.x - cam.x, b.y - cam.y, b.z - cam.z); let mode: Pose['mode'] = 'idle', yaw = b.yaw, look = 0;
      if (p.does === 'walk') { const all = b.long[b.long.length - 1], stop = d < 1.5; if (b.rest > 0) { b.rest -= dt; b.speed = damp(b.speed, 0, 9, dt); } else { b.speed = damp(b.speed, stop ? 0 : p.pace!, 6, dt); b.s += b.dir * b.speed * dt; if (b.s > all || b.s < 0) { b.s = clamp(b.s, 0, all); b.dir *= -1; b.rest = p.rest ?? 4; } } const [x, y, z, a] = on(b.line, b.long, b.s); b.x = x; b.y = y; b.z = z; if (b.rest <= 0) b.yaw = dampAngle(b.yaw, a + (b.dir < 0 ? Math.PI : 0), 6, dt); yaw = b.yaw; mode = b.speed > 0.15 ? 'walk' : 'idle'; }
      else { mode = p.does === 'sit' ? 'sit' : p.does === 'sweep' || p.does === 'rake' ? 'sweep' : p.does === 'talk' && d < 12 ? 'talk' : 'idle'; if (p.afloat !== undefined) b.y = this.W.level() + p.afloat; if (p.does === 'stand' && d < 4.2) { look = clamp(wrapAngle(Math.atan2(me.x - b.x, me.z - b.z) - b.yaw), -1, 1); } }
      b.look = damp(b.look, look, 5, dt); if (!r) continue; const vis = dc < 110 && dc > 0.9 && E.sees(b.x, b.y + 0.9, b.z, 1.6) > 0; if (!vis) { r.root.visible = false; continue; }
      if (p.does === 'knead') this.pose(p.id, WORK.knead, 0.5 - 0.5 * Math.cos(t * 3.6 + b.k * 2)); else if (p.does === 'haul') this.pose(p.id, WORK.haul, beat); else if (p.does === 'lean') this.pose(p.id, WORK.lean, clamp(Math.sin(t * 0.37 + b.k) * 4 * 0.5 + 0.5));
      this.show(r, b.x, b.y, b.z, yaw, { mode, speed: b.speed, look: b.look || undefined }, b, dc, t, dt);
    }
    const a = this.mesh.instanceMatrix.array as Float32Array, G = this.go.array as Float32Array, K = this.cols.map(q => q.array as Float32Array); let n = 0;
    for (let i = 0; i < this.walkers.length; i++) {
      const w = this.walkers[i], all = w.long[w.long.length - 1], near = Math.hypot(w.x - me.x, w.z - me.z); if (w.pause > 0) { w.pause -= dt; w.go = damp(w.go, 0, 8, dt); } else { w.go = damp(w.go, near < 1.1 ? 0 : 1, 5, dt); w.s += w.dir * w.v * w.go * dt; if (w.s > all || w.s < 0) { w.s = clamp(w.s, 0, all); w.dir *= -1; w.pause = 1 + ((i * 7) % 9); } else if ((i * 31 + Math.floor(t)) % 211 === 0 && w.go > 0.9) w.pause = 3 + ((i * 5) % 11); }
      const [x, y, z, q] = on(w.line, w.long, w.s), yaw = q + (w.dir < 0 ? Math.PI : 0), off = w.side + (near < 2.4 ? (2.4 - near) * 0.35 * Math.sign(w.side || 1) : 0); w.x = x + Math.cos(q) * off; w.z = z - Math.sin(q) * off; w.y = y; w.yaw = w.pause > 0 && w.go < 0.2 ? dampAngle(w.yaw, yaw + (i % 2 ? 1.4 : -1.4), 3, dt) : dampAngle(w.yaw, yaw, 6, dt); w.phase += w.v * w.go * dt * 3.9;
      const dc = Math.hypot(w.x - cam.x, y - cam.y, w.z - cam.z), free = (k: number) => !!this.pool[k].rig && this.pool[k].of < 0; if (w.rig < 0 && dc < NEAR) { /* whoever of the twelve is free; from thirty metres off nobody sees that a coat has another colour */ let k = free(w.who) ? w.who : -1; for (let j = 0; k < 0 && j < this.pool.length; j++) { const o = (w.who + 5 * j + 5) % this.pool.length; if (free(o) && (WALKERS[o].look.age === 'child') === (WALKERS[w.who].look.age === 'child')) k = o; } if (k >= 0) { this.pool[k].of = i; w.rig = w.who = k; } } else if (w.rig >= 0 && dc > NEAR + BACK) { this.pool[w.rig].of = -1; this.pool[w.rig].rig!.root.visible = false; w.rig = -1; } const P = this.pool[w.who]
      const sees = E.sees(w.x, y + 0.9, w.z, 1.4) > 0; if (w.rig >= 0) { const r = P.rig!; if (!sees || dc < 0.9) { r.root.visible = false; continue; } const v = w.v * w.go; this.show(r, w.x, y, w.z, w.yaw, { mode: v > 0.15 ? 'walk' : 'idle', speed: v }, P, dc, t, dt); continue; }
      if (!sees || dc > 480 || dc < 11) continue; const s = w.size, co = Math.cos(w.yaw) * s, si = Math.sin(w.yaw) * s, l = WALKERS[w.who].look; a.set([co, 0, -si, 0, 0, s, 0, 0, si, 0, co, 0, w.x - this.base.x, y, w.z - this.base.z, 1], n * 16); G.set([Math.floor(w.phase * 1.91) / 1.91, 0.62 * w.go, w.bag ? 1 : 0, 0], n * 4); const hat = l.hat && l.hat !== 'none'; [l.coat, l.skin, hat ? l.hatCol : l.hair, l.pants].forEach((c, j) => { this.C.setHex(c ?? 0x6a5a4c); K[j].set([this.C.r, this.C.g, this.C.b], n * 3); }); n++;
    }
    this.mesh.count = n; this.mesh.visible = n > 0; if (n) for (const q of [this.mesh.instanceMatrix, this.go, ...this.cols]) { q.clearUpdateRanges(); q.addUpdateRange(0, n * q.itemSize); q.needsUpdate = true; }
  }
  /** How many are drawn small, and how many full ones are in the picture. */
  get count() { return [this.mesh.count, this.people.filter(b => b.rig?.root.visible).length + this.pool.filter(p => p.rig?.root.visible).length]; }
}
