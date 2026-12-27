import * as THREE from 'three';
import { Geo } from '../../../models/geo';
import { inkMat } from '../../../render/ink';
import { ease, V } from './bellway';
/** Two boats have something of their own that gets in the way (play/haggle.ts): the bird of the hats, which sits down on other people's baskets, and the oranges, which roll. */
type P3 = THREE.Vector3; const R = 0.095;

/** It sits on its hat tree. It flies onto a basket that hangs over the water, holds on with its wings while that swings, and flies home when it has had enough. */
export class Bird {
  g = new THREE.Group(); phase: 'home' | 'comes' | 'sits' | 'goes' = 'home'; t = 0; private wings: THREE.Mesh[]; private from = V(); private flap = 0; private yaw = 0; private mat = inkMat({ vertexColors: true, paint: 0.12, side: THREE.DoubleSide, key: 'bird7' });
  constructor(sc: THREE.Object3D) {
    const mesh = (f: (g: Geo) => void) => { const g = new Geo(1); f(g); const m = new THREE.Mesh(g.build(), this.mat); m.castShadow = true; m.userData.region = true; m.frustumCulled = false; this.g.add(m); return m; };
    mesh(g => { g.beam([0, 0.13, -0.16], [0, 0.2, 0.08], 0.17, 0x2f8f88, 0.15); g.beam([0, 0.1, -0.02], [0, 0.17, 0.12], 0.13, 0xf2c14e, 0.1); g.lathe([[0.01, 0.17], [0.075, 0.21], [0.085, 0.27], [0.05, 0.33], [0.01, 0.35]], 8, [0xf2c14e, 0x2f8f88, 0x2f8f88, 0xb5402c], 0, 0, 0.12); g.beam([0, 0.26, 0.19], [0, 0.23, 0.28], 0.045, 0x3a2f28, 0.05); g.beam([0, 0.14, -0.15], [0, 0.04, -0.42], 0.11, 0xb5402c, 0.02); for (const s of [-1, 1]) { g.beam([s * 0.04, 0.1, 0.02], [s * 0.05, 0, 0.04], 0.02, 0x3a2f28); g.box(0.012, 0.03, 0.03, 0x2a2430, s * 0.078, 0.255, 0.15); } });
    this.wings = [1, -1].map(s => mesh(g => { g.quad([0, 0, -0.14], [0, 0, 0.09], [s * 0.2, 0.01, 0.08], [s * 0.22, 0.01, -0.16], 0x277a74); g.quad([s * 0.22, 0.01, -0.16], [s * 0.2, 0.01, 0.08], [s * 0.4, 0, -0.02], [s * 0.36, 0, -0.17], 0xf2c14e); })); this.wings.forEach((m, i) => m.position.set(i ? -0.07 : 0.07, 0.2, -0.02)); sc.add(this.g);
  }
  go(p: 'comes' | 'goes') { this.phase = p; this.t = 0; this.from.copy(this.g.position); }
  /** `perch`: where it lives. `rim`: the edge of the basket. `sway`: how fast that swings. True when it has just got where it was going. */
  step(dt: number, perch: P3, rim: P3 | null, sway: number): boolean {
    this.t += dt; const fly = this.phase === 'comes' || this.phase === 'goes', to = this.phase === 'comes' || this.phase === 'sits' ? rim ?? perch : perch; let got = false;
    if (fly) { const L = this.phase === 'comes' ? 1.5 : 2.0, k = Math.min(1, this.t / L), was = this.g.position.clone(); this.g.position.lerpVectors(this.from, to, ease(k)); this.g.position.y += (this.phase === 'comes' ? 0.9 : 2.2) * 4 * k * (1 - k); const d = this.g.position.clone().sub(was); if (Math.hypot(d.x, d.z) > 1e-3) this.yaw = Math.atan2(d.x, d.z); if (k >= 1) { got = true; this.phase = this.phase === 'comes' ? 'sits' : 'home'; this.t = 0; } } else { this.g.position.copy(to); if (this.phase === 'home') this.yaw += (Math.sin(Math.floor(this.t / 2.3) * 2.1) * 0.9 + 1 - this.yaw) * Math.min(1, dt * 6); }
    const want = fly ? 1 : Math.min(1, Math.max(0, sway - 0.5) * 0.8); this.flap += (want - this.flap) * Math.min(1, dt * 12); const beat = Math.sin(this.t * 21) * 0.95 + 0.25; this.wings.forEach((m, i) => { const s = i ? -1 : 1, f = this.flap; m.scale.set(0.35 + 0.65 * f, 1, 1); m.rotation.z = s * (beat * f - 1.15 * (1 - f)); }); this.g.rotation.set(this.phase === 'sits' ? 0.25 * Math.sin(this.t * 9) * this.flap : 0, this.yaw, 0); return got;
  }
  drop() { this.g.removeFromParent(); this.g.traverse(o => (o as THREE.Mesh).geometry?.dispose()); this.mat.dispose(); }
}

/** Some of the oranges go on when the boat has stopped: over the deck, over the edge, and a few onto your side. */
export class Oranges {
  mesh: THREE.InstancedMesh; private p: P3[]; private v: P3[]; private q: THREE.Quaternion[]; private wet: boolean[] = []; private t = 0; private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private one = V(1, 1, 1); base = V();
  /** `p`, `v`: where each begins, and how fast. `ground`: how high it is there, and whether that is wood */
  constructor(sc: THREE.Object3D, p: P3[], v: P3[], private ground: (x: number, z: number) => { y: number; wood: boolean }, private splash: (x: number, z: number) => void) {
    this.p = p; this.v = v; this.q = p.map(() => new THREE.Quaternion()); const g = new Geo(1); g.lathe([[0.01, -R], [R * 0.72, -R * 0.7], [R, 0], [R * 0.72, R * 0.7], [0.01, R]], 9, [0xd86f1c, 0xee8a22, 0xf59a2c, 0xee8a22]); g.beam([0, R * 0.9, 0], [0, R * 1.15, 0], 0.03, 0x4f7a3a);
    const m = (this.mesh = new THREE.InstancedMesh(g.build(), inkMat({ vertexColors: true, paint: 0.1, key: 'oranges' }), p.length)); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.userData.region = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.base.set(Math.round(p[0].x), 0, Math.round(p[0].z)); m.position.copy(this.base); sc.add(m); this.step(0);
  }
  step(dt: number) {
    this.t += dt; for (let left = dt; left > 0; left -= 1 / 120) { const h = Math.min(left, 1 / 120); this.p.forEach((p, i) => { const v = this.v[i], G = this.ground(p.x, p.z); if (this.wet[i]) { p.y = G.wood ? p.y : G.y + 0.03 * Math.sin(this.t * 1.9 + i); v.multiplyScalar(Math.exp(-h * 1.1)); if (!this.ground(p.x + v.x * h, p.z + v.z * h).wood) { p.x += v.x * h; p.z += v.z * h; } return; }
      v.y -= 9.8 * h; p.addScaledVector(v, h); const floor = G.y + (G.wood ? R : 0); if (p.y < floor) { if (!G.wood) { this.wet[i] = true; v.y = 0; this.splash(p.x, p.z); return; } if (p.y < floor - 0.4) return; p.y = floor; v.y = v.y < -0.8 ? -v.y * 0.32 : 0; const s = Math.hypot(v.x, v.z), k = Math.exp(-h * 0.5); v.x *= k; v.z *= k; if (s < 0.06) v.x = v.z = 0; else this.q[i].premultiply(this.Q.setFromAxisAngle(V(v.z / s, 0, -v.x / s), (s * h) / R)); } }); }
    this.p.forEach((p, i) => this.mesh.setMatrixAt(i, this.M.compose(V(p.x - this.base.x, p.y, p.z - this.base.z), this.q[i], this.one))); this.mesh.instanceMatrix.needsUpdate = true;
  }
  drop() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); }
}
