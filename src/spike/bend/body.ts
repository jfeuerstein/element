import * as THREE from 'three';
import { clamp, damp, smooth, wrapAngle } from '../../core/math';
import { animate, person, type Pose } from '../../models/people';
import type { Look } from '../../models/people';
import { inkMat } from '../../render/ink';
import { UP } from './sim';

const A = new THREE.Vector3(), B = new THREE.Vector3(), K = new THREE.Vector3(), D = new THREE.Vector3(), H = new THREE.Vector3(), F = new THREE.Vector3(), Q = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
export interface Doing { mode: Pose['mode']; speed: number; vy?: number; /** low over the ice */ low?: boolean; /** on the edges of the boots */ edges?: boolean; /** out of a hole: how far on, of how much, which way, how far it rolls */ roll?: { t: number; T: number; a: number; L: number } | null; runners?: boolean; /** holding on to the edge of the ice */ holds?: boolean }
/** A person of the game, and three things the game has no drawing for: going low, standing on the edges, rolling out of a hole. They are laid over its own pose and taken off again before the next one is made. */
export class Body {
  rig; private parts: THREE.Object3D[]; private was: { p: THREE.Vector3; q: THREE.Quaternion }[]; private on = false; low = 0; private edge = 0; private blades: THREE.Mesh[] = []; private lean = 0; private hold = 0;
  constructor(look: Look) { const r = (this.rig = person(look)); r.root.rotation.order = 'YXZ'; r.u.uShade.value = 1; this.parts = [r.hips, r.chest, r.head, r.aL, r.aR, r.fL, r.fR, r.lL, r.lR, r.sL, r.sR, r.tL, r.tR]; this.was = this.parts.map(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion() }));
    const m = inkMat({ color: 0xcfd6de, key: 'char' }); for (const t of [r.tL, r.tR]) { const g = new THREE.BoxGeometry(0.016, 0.055, 0.36), b = new THREE.Mesh(g, m); b.position.set(0, -r.dim.sole - 0.034, 0.055); b.visible = false; b.castShadow = true; t.add(b); this.blades.push(b); } }
  draw(P: THREE.Vector3, yaw: number, o: Doing, t: number, dt: number) {
    const r = this.rig, R = r.root; if (this.on) { this.parts.forEach((q, i) => { q.position.copy(this.was[i].p); q.quaternion.copy(this.was[i].q); }); this.on = false; }
    const roll = o.roll, dy = wrapAngle(yaw - this.yaw); this.yaw = yaw; this.lean = damp(this.lean, o.mode === 'walk' || o.mode === 'skate' ? clamp(-dy / Math.max(dt, 0.004) * 0.05 * clamp(o.speed / 9), -0.26, 0.26) : 0, 6, dt); this.edge = damp(this.edge, o.edges ? 1 : 0, 16, dt); this.low = damp(this.low, o.low || (roll && roll.t > roll.T - 0.75) ? 1 : 0, 9, dt); this.blades.forEach(b => { b.visible = !!o.runners; });
    R.position.copy(P); R.position.y += o.runners ? 0.055 : 0; R.rotation.set(0, yaw + this.edge * 1.25, this.lean - this.edge * 0.34);
    let mode = o.mode; if (roll) mode = roll.t < UP.heave ? 'climb' : 'idle'; animate(r, { mode, speed: mode === 'climb' ? (roll ? 1 : 0) : o.speed, vy: o.vy ?? 0, disc: 'tools' }, t, dt);
    this.hold = damp(this.hold, o.holds ? 1 : 0, 7, dt); if (this.hold > 0.01 && !roll) { const h = this.hold; R.position.y += (o.mode === 'swim' ? 0.1 : 0.42 + 0.03 * Math.sin(t * 2.1)) * h; R.position.x -= Math.sin(yaw) * 0.24 * h; R.position.z -= Math.cos(yaw) * 0.24 * h; R.rotation.x = 0.1 * h; }
    if (roll) { const a = roll.a, lie = roll.T - UP.lie; R.rotation.y = a; if (roll.t < UP.heave) { const u = roll.t / UP.heave; R.rotation.x = 0.25 + 0.95 * smooth(0.25, 1, u); R.position.y += 0.42 * (1 - u) - 0.1 * u; } else if (roll.t < roll.T - 0.8) { const u = clamp((roll.t - UP.heave) / (lie - UP.heave)), n = Math.round(roll.L / 1.5) || 1; Q.setFromAxisAngle(Y, a + Math.PI / 2).multiply(Q1.setFromAxisAngle(X, Math.PI / 2 * smooth(0, 0.12, u + 0.04))).multiply(Q2.setFromAxisAngle(Y, -Math.PI * 2 * n * u)); R.quaternion.copy(Q); D.set(Math.sin(a + Math.PI / 2), 0, Math.cos(a + Math.PI / 2)); R.position.addScaledVector(D, -0.85); R.position.y += 0.17; } }
    if (this.low > 0.01 && !(roll && roll.t < roll.T - 0.8)) this.crouch(this.low * this.low * (3 - 2 * this.low)); R.updateMatrixWorld(true);
  }
  private yaw = 0;
  /** Down over bent knees: the soles stay where the game has put them, hips and shoulders come down between them. */
  private crouch(k: number) {
    const r = this.rig; this.parts.forEach((q, i) => { this.was[i].p.copy(q.position); this.was[i].q.copy(q.quaternion); }); this.on = true; r.root.updateMatrixWorld(true); const inv = r.root.matrixWorld.clone().invert(), to: [THREE.Vector3, THREE.Quaternion][] = [r.tL, r.tR].map(f => [f.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv), r.root.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(f.getWorldQuaternion(new THREE.Quaternion()))]);
    r.hips.position.y -= 0.27 * k; r.hips.position.z -= 0.07 * k; r.chest.rotation.x += 0.56 * k; r.head.rotation.x -= 0.44 * k; r.aL.rotation.z += 0.34 * k; r.aR.rotation.z -= 0.34 * k; r.aL.rotation.x -= 0.28 * k; r.aR.rotation.x -= 0.28 * k; r.fL.rotation.x -= 0.3 * k; r.fR.rotation.x -= 0.3 * k; r.hips.updateMatrix();
    [[r.lL, r.sL, r.tL], [r.lR, r.sR, r.tR]].forEach(([l, s, f], i) => { const L1 = s.position.length(), L2 = f.position.length(), T = to[i][0]; H.copy(l.position).applyMatrix4(r.hips.matrix); D.subVectors(T, H); const d = clamp(D.length(), 0.1, (L1 + L2) * 0.999); D.normalize(); const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)); F.set(i ? -0.12 : 0.12, 0, 1).addScaledVector(D, -F.dot(D)).normalize(); K.copy(H).addScaledVector(D, a).addScaledVector(F, h); Q1.setFromUnitVectors(A.copy(s.position).normalize(), B.subVectors(K, H).normalize()); l.quaternion.copy(r.hips.quaternion).invert().multiply(Q1); Q2.setFromUnitVectors(A.copy(f.position).normalize(), B.subVectors(H.copy(H).addScaledVector(D, d), K).normalize()); s.quaternion.copy(Q1).invert().multiply(Q2); f.quaternion.copy(Q2).invert().multiply(to[i][1]); });
  }
}
