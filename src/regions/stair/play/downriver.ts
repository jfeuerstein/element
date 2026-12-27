import * as THREE from 'three';
import type { Game } from '../../../game/game';
import type { Kit } from '../../../models/kit';
import { Geo } from '../../../models/geo';
import { inkMat } from '../../../render/ink';
import type { Mover } from '../../../world/movers';
import type { Here } from '../../../world/contract';
import { PACE } from '../places/folk';
import { mat as folkMat, small } from '../places/folkshow';
import { HUT, path } from '../places/gullet';
import { B, basin, BELL, F4, FRAMES, GUILD, QUAY } from '../places/plan';
import { ease, V, type Eye } from './bellway';
/** What four strokes of the Hour Bell do, one after the other down the river: the shutters of the guild hall, the boats before the lock, the ovens of the Fourth, and whoever waits with the rope before the hut in the gorge. Everybody stands still for one breath, and then goes on faster. */
const F6 = FRAMES[5], Q6 = basin(6).level + QUAY, at6 = (x: number, y: number, z: number) => { const [X, Z] = F6.out(x, z); return V(X, y, Z); }, at4 = (x: number, y: number, z: number) => { const [X, Z] = F4.out(x, z); return V(X, y, Z); };
/** Everywhere else but here the stroke comes later. */ export const LATE = [0, 0, 0.35, 0.8, 1.6];

// ── the shutters of the hall ───────────────────────────────────────────────────────────────────
const M = new THREE.Matrix4(), P = V(), R = new THREE.Quaternion(), ONE = V(1, 1, 1), UP = V(0, 1, 0);
export class Shutters {
  mesh: THREE.InstancedMesh; private of: { u: number; v: number; s: number; late: number }[] = []; private base = at6(W0(), Q6, GUILD.hall[0]); private now = -1;
  constructor() {
    const [z, len] = GUILD.hall, gap = (len - 2.4) / 6; for (const f of [1, 2]) for (let i = 0; i < 7; i++) for (const s of [-1, 1]) this.of.push({ u: z - (len - 2.4) / 2 + i * gap, v: Q6 + 1.22 + f * 2.75, s, late: f === 1 && i === 5 ? 0.62 : 0.03 * ((i * 5 + f * 3 + s) % 7) });
    const g = new Geo(1); g.box(0.06, 1.56, 0.47, 0x5f7f7c, 0, 0, 0.245); for (const y of [0.12, 0.72, 1.36]) g.box(0.085, 0.07, 0.43, 0x4f6b69, 0, y, 0.245); this.mesh = new THREE.InstancedMesh(g.build(), inkMat({ vertexColors: true, paint: 0.4, key: 'shutters' }), this.of.length); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.position.copy(this.base); this.mesh.frustumCulled = false; this.set(9);
  }
  /** `t` seconds after somebody has pushed them open; below 0 they are shut. */
  set(t: number) { if (t === this.now) return; this.now = t; this.of.forEach((q, i) => { const u = Math.max(0, Math.min(1, (t - q.late) / 0.34)), a = 2.98 * u * (2 - u) - 0.16 * Math.sin(Math.max(0, Math.min(1, (t - q.late - 0.34) / 0.5)) * Math.PI) * u; P.copy(at6(W0() - 0.07, q.v, q.u + q.s * 0.49)).sub(this.base); R.setFromAxisAngle(UP, Math.atan2(-Math.sin(a), -q.s * Math.cos(a)) + F6.ry); this.mesh.setMatrixAt(i, M.compose(P, R, ONE)); }); this.mesh.instanceMatrix.needsUpdate = true; }
}
function W0() { return F6.b.wide / 2 + 4.6; }

// ── four boats that wait for the lock ──────────────────────────────────────────────────────────
const BOATS: { part: string; x: number; z: number; ry: number; draught: number; go: number; lamp: [number, number]; man: [number, number, number] }[] = [
  { part: 'barge', x: 73, z: 55, ry: Math.PI, draught: 0.9, go: 0.5, lamp: [0.9, 6.4], man: [0.4, 0.8, 6.2] }, { part: 'pontoon', x: 80.5, z: 52, ry: Math.PI + 0.1, draught: 0.6, go: 1.5, lamp: [-1.1, 3.2], man: [0.2, 0.45, 2.6] }, { part: 'tub', x: 66.8, z: 49, ry: Math.PI - 0.2, draught: 0.3, go: 1.1, lamp: [0.3, 0.9], man: [0, 0.2, 0.2] }, { part: 'barge', x: 59.5, z: 45, ry: Math.PI - 0.35, draught: 0.9, go: 2.2, lamp: [0.9, 6.4], man: [0.4, 0.8, 6.2] } ];
/** Built with the tower (belfry.ts). */
export function boats(kit: (id: string) => Kit) { BOATS.forEach((b, i) => { const k = kit('waits ' + i); k.loose = true; k.at(0, 0, 0, 0); k.asOne(() => { k.part(b.part, 0, 0, 0, 0, 1, i % 2 ? [0x8c5a3c] : [0x5f7f7c]); const [x, z] = b.lamp; k.g.box(0.06, 2.1, 0.06, 0x54453a, x, 0.6, z); k.lit.blob(0.2, 0xffb45a, x, 2.75, z, 1.2, 0, 1); }); }); }

/** Small figures, one call for all of them. */
export class Few {
  mesh: THREE.InstancedMesh; private go: THREE.InstancedBufferAttribute; private cols: THREE.InstancedBufferAttribute[]; private n = 0; private C = new THREE.Color(); private E = new THREE.Euler();
  constructor(private most = 14) { const g = small(), m = (this.mesh = new THREE.InstancedMesh(g, folkMat(), most)); this.go = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4); g.setAttribute('aGo', this.go); this.cols = [0, 1, 2, 3].map(c => { const a = new THREE.InstancedBufferAttribute(new Float32Array(most * 3), 3); g.setAttribute('aC' + c, a); return a; }); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.userData.region = true; m.count = 0; }
  begin(at: THREE.Vector3) { this.n = 0; this.mesh.position.copy(at); }
  /** `go`: how far the legs swing, `phase` where they are in it, `tilt` how far they lean ahead. */
  put(at: THREE.Vector3, yaw: number, who: number, go = 0, phase = 0, tilt = 0, size = 1) { if (this.n >= this.most) return; const i = this.n++; P.copy(at).sub(this.mesh.position); R.setFromEuler(this.E.set(tilt, yaw, 0, 'YXZ')); this.mesh.setMatrixAt(i, M.compose(P, R, ONE.setScalar(size))); ONE.setScalar(1); this.go.setXYZW(i, Math.floor(phase * 1.91) / 1.91, 0.62 * go, 0, 0); const c = [[0x7d5a63, 0x5a7078, 0x8c6a3c, 0x54684e, 0x6a5a70, 0x9a5038][who % 6], [0xc98d62, 0xb87a50, 0xe0b088][who % 3], [0x2a1d1c, 0x5a3220, 0x9a9288, 0xc9a86a][who % 4], [0x5a5048, 0x3f4a50][who % 2]]; c.forEach((h, j) => { this.C.setHex(h); this.cols[j].setXYZ(i, this.C.r, this.C.g, this.C.b); }); }
  end() { this.mesh.count = this.n; for (const a of [this.mesh.instanceMatrix, this.go, ...this.cols]) a.needsUpdate = true; }
  drop() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); }
}

/** One for each hour that is rung by hand. */
export class Downriver {
  private few = new Few(); private fleet: Mover[] = []; private t = 0; private heard = 0;
  constructor(private g: Game, private here: Here | undefined, private shutters: Shutters | null) { g.w.sc.add(this.few.mesh); if (here) this.fleet = BOATS.map((_, i) => here.mover('waits ' + i)); this.wait(0); shutters?.set(-1); }
  /** The boats lie and wait, the longer the more of them. */
  wait(dt: number, off: number[] = [0, 0, 0, 0]) { this.t += dt; const y = this.here?.level('stair.b6') ?? basin(6).level; this.fleet.forEach((m, i) => { const b = BOATS[i], s = off[i], [X, Z] = F6.out(b.x - Math.sin(b.ry) * s * 0.4, b.z + s); m.to(X, y - b.draught * 0 + 0.025 * Math.sin(this.t * 0.9 + i * 2), Z, F6.ry + b.ry, 0, 0.012 * Math.sin(this.t * 1.1 + i)); }); }
  private aboard(i: number, go: number) { const m = this.fleet[i]; if (!m) return; const [x, y, z] = BOATS[i].man, c = Math.cos(m.ry), s = Math.sin(m.ry); this.few.put(V(m.x + x * c + z * s, m.y + y, m.z - x * s + z * c), m.ry + Math.PI, i + 1, 0, 0, 0.3 * go); }
  /** From where the n-th stroke is seen, `t` seconds after the bell. Null: that part of the river is not there. */
  see(n: number, t: number, dt: number): Eye | null {
    const u = t - LATE[n], breath = u < 0 ? 1 : u < 1.15 ? 0 : 1.35; PACE.now = breath; const go = ease((u - 1.15) / 0.5), F = this.few; /* as far as it is heard the river has a name for this hour, and colour comes into the paper */ if (u >= 0 && n > this.heard) { this.heard = n; const s = this.g.sv, o = at6(BELL.x, 0, BELL.z); if (n === 1) s.reveal(o.x, o.z, 46); const m = [at6(150, 0, -12), at6(74, 0, 40), at4(-118, 0, 34), V(path(HUT.s).x, 0, path(HUT.s).z)][n - 1]; s.reveal(m.x, m.z, [52, 60, 60, 70][n - 1]); }
    if (n === 1) { if (!this.shutters) return null; this.shutters.set(u - 0.12); F.begin(at6(143, Q6, -12)); for (const [i, x, z, up] of [[0, 142.4, -8.6, 1], [1, 141.8, -13.2, -1], [2, 143, -15.4, 1], [3, 142, -21, 1], [4, 143.3, -25.5, -1]]) { const w = Math.max(0, u - 1.15) * 1.7; F.put(at6(x, Q6, z - up * w), F6.ry + (up > 0 ? Math.PI : 0), i, go, u * 6.4 + i); } F.end(); return { p: at6(127, Q6 + 2.6, -7), l: at6(144.6, Q6 + 4.6, -17), f: 46 }; }
    if (n === 2) { if (!this.fleet.length) return null; const s = BOATS.map(b => { const q = Math.max(0, u - 0.6 - b.go); return q * q * 0.42; }); this.wait(dt, s); F.begin(at6(70, Q6, 50)); BOATS.forEach((b, i) => this.aboard(i, ease((u - 0.6 - b.go) / 0.5))); F.end(); return { p: at6(88, Q6 + 2.6, 70), l: at6(62, 123.8, 42), f: 50 }; }
    if (n === 3) { if (!this.g.w.regions.place('stair', 'b4')) return null; F.begin(at4(-120, B.quay, 30)); F.end(); return { p: at4(-113, B.quay + 2.9, 12), l: at4(-126.2, B.quay + 1.8, 34), f: 48 }; }
    if (n === 4) { if (!this.g.w.regions.place('stair', 'gullet') || !this.g.w.regions.ready(path(HUT.s).x, path(HUT.s).z, 20)) return null; const s0 = HUT.s + 6, w = Math.max(0, u - 1.3) * 0.7; F.begin(V(path(s0).x, path(s0).y, path(s0).z)); for (let i = 0; i < 8; i++) { const q = path(s0 + 9 - i * 1.55 + w, 0.1 * (i % 2)); F.put(V(q.x, q.y, q.z), q.ry, i, 0.8 * ease((u - 1.3) / 0.6), u * 3.4 + (i % 2) * 0.4, 0.06 + 0.3 * ease((u - 1.1) / 0.5)); } F.end(); /* from over the water: the hut, its smoke, and the whole row before it */ const e = path(HUT.s + 15, 10), l = path(HUT.s + 4.5, -0.6); return { p: V(e.x, l.y + 1.7, e.z), l: V(l.x, l.y + 1.5, l.z), f: 46 }; }
    return null;
  }
  drop() { PACE.now = 1; this.few.drop(); for (const m of this.fleet) m.to(m.x, -500, m.z, 0); this.shutters?.set(9); }
}
