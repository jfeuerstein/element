// The small things an effect throws: drops, sparks, tongues of flame, needles, chips, leaves, slips of paper, slivers of wind. Little solids from tools/blender/fx/bits.py that point the way they fly, so they have a shape from every side; nothing here is a card.
import * as THREE from 'three';
import { seat } from '../core/origin';
import { BIT_FRAG } from '../models/air';
import { flipFrames } from '../models/flip';
import { BITS } from '../models/fx.bits.data';
import { U } from '../render/ink';
/** What `one` and `puff` can throw. Dust is no bit: it is a film (airs.ts). */
export const SH = { dust: 0, fire: 1, water: 2, air: 3, mote: 4, chunk: 5, spike: 6, leaf: 7, slip: 8, blade: 9 };
/** For each of them: which solids, how broad for its size, how long, whether it tumbles, and how much its way through the air slows it. */
const KIND: { f: number[]; w: number; l: number; spin?: boolean; drag: number }[] = [{ f: [6], w: 1, l: 1, drag: 1.4 }, { f: [2, 3], w: 1.5, l: 1.0, drag: 2.6 }, { f: [0, 0, 1], w: 1.9, l: 0.95, drag: 1.4 }, { f: [10], w: 0.9, l: 0.85, drag: 1.4 }, { f: [4], w: 4.2, l: 1.5, drag: 1.4 }, { f: [6, 7], w: 1.25, l: 1.25, spin: true, drag: 1.4 }, { f: [5], w: 3.6, l: 1, drag: 1.4 }, { f: [8], w: 1.4, l: 1.4, spin: true, drag: 2.2 }, { f: [9], w: 1, l: 1.2, spin: true, drag: 2.2 }, { f: [8], w: 0.8, l: 2.1, spin: true, drag: 1.8 }];
const CAP = [220, 90, 120, 120, 260, 70, 140, 140, 40, 40, 60], N = 852, C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3();
interface Bit { x: number; y: number; z: number; vx: number; vy: number; vz: number; s: number; t: number; life: number; g: number; r: number; gr: number; b: number; k: number; f: number; st: number; rot: number; sp: number; ax: THREE.Vector3; u: number }
export class Bits {
  private ps: Bit[] = []; private pi = 0; private m: THREE.InstancedMesh[]; private c: THREE.InstancedBufferAttribute[]; private n = new Array(CAP.length).fill(0);
  constructor(group: THREE.Group) {
    const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U } as any, vertexShader: 'attribute vec2 aT; attribute vec4 aC; varying vec3 vN, vE; varying vec2 vT; flat varying vec4 vC; void main(){ mat3 R = mat3(instanceMatrix); vec3 q = vec3(dot(R[0],R[0]), dot(R[1],R[1]), dot(R[2],R[2])); vN = R*(normal/max(q, vec3(1e-8))); vec4 w = modelMatrix*instanceMatrix*vec4(position, 1.); vE = cameraPosition-w.xyz; vT = aT; vC = aC; gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: BIT_FRAG });
    const fr = flipFrames(BITS); this.c = CAP.map(n => new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); this.m = CAP.map((n, i) => { const g = new THREE.BufferGeometry(); g.setIndex(fr[i].index); for (const a of ['position', 'normal', 'aT']) g.setAttribute(a, fr[i].getAttribute(a)); g.setAttribute('aC', this.c[i]); const m = new THREE.InstancedMesh(g, mat, n); m.count = 0; m.visible = false; m.frustumCulled = false; group.add(m); return m; });
    for (let i = 0; i < N; i++) this.ps.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, t: 1, life: 1, g: 0, r: 0, gr: 0, b: 0, k: 0, f: 0, st: 0, rot: 0, sp: 0, ax: new THREE.Vector3(0, 1, 0), u: 0 });
  }
  /** One of them, on its way: `s` its size in metres, `st` how far it is drawn out along its way. */
  one(k: number, x: number, y: number, z: number, vx: number, vy: number, vz: number, s: number, life: number, c: number, g = 0, st = 0) { const p = this.ps[(this.pi = (this.pi + 1) % N)], K = KIND[k], R = Math.random; C.setHex(c); p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.s = s; p.t = 0; p.life = life; p.g = g; p.r = C.r; p.gr = C.g; p.b = C.b; p.k = k; p.f = K.f[Math.floor(R() * K.f.length)]; p.st = Math.max(1, st); p.rot = R() * 6.283; p.sp = (R() < 0.5 ? -1 : 1) * (6 + R() * 8); p.u = R(); if (K.spin) p.ax.set(R() - 0.5, R() - 0.5, R() - 0.5).normalize(); }
  /** `aside` moves what would cross a struck face, and says how much bigger to draw it there (airs.ts). */
  update(dt: number, aside: (p: THREE.Vector3, r: number) => number) {
    this.n.fill(0); for (const m of this.m) seat(m); const { x: ox, z: oz } = this.m[0].position; /* they are written anew every time, counted from the middle of the drawing */
    for (const p of this.ps) {
      if (p.t >= p.life) continue; p.t += dt; if (p.t >= p.life) continue; const K = KIND[p.k], q = 1 - dt * K.drag; p.vy -= p.g * dt; p.vx *= q; p.vz *= q; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.sp * dt; const i = this.n[p.f]; if (i >= CAP[p.f]) continue; this.n[p.f] = i + 1;
      const k = Math.floor(p.t * 14) / 14 / p.life, v = Math.hypot(p.vx, p.vy, p.vz); P.set(p.x, p.y, p.z); const grow = p.s * (k < 0.12 ? 0.75 : 1 - Math.max(0, k - 0.45) * 1.1) * aside(P, p.s); P.x -= ox; P.z -= oz;
      if (K.spin) { Q.setFromAxisAngle(p.ax, Math.floor(p.rot * 2.5) / 2.5); M.compose(P, Q, S.set(K.w * grow, K.w * grow, K.l * grow)); }
      else { if (v < 0.05) Z.set(0, 1, 0); else Z.set(p.vx, p.vy, p.vz).multiplyScalar(1 / v); X.set(Z.z, 0, -Z.x); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); Y.crossVectors(Z, X); const w = K.w * grow; M.makeBasis(X, Y, Z).scale(S.set(w, w, K.l * grow * p.st)).setPosition(P); }
      this.m[p.f].setMatrixAt(i, M); this.c[p.f].setXYZW(i, p.r, p.gr, p.b, p.k + p.u * 0.5);
    }
    this.m.forEach((m, i) => { m.count = this.n[i]; m.visible = this.n[i] > 0; if (m.visible) { m.instanceMatrix.needsUpdate = true; this.c[i].needsUpdate = true; } });
  }
  clear() { for (const p of this.ps) p.t = p.life; }
}
