import * as THREE from 'three';
import { clamp, damp } from '../../core/math';
import { animate, person, type Look, type Pose } from '../../models/people';
import type { Pull } from '../../models/pull';

const V = () => new THREE.Vector3(), A = V(), B = V(), D = V(), F = V(), H = V(), K = V(), T = V(), inv = new THREE.Matrix4(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), QC = new THREE.Quaternion();
/** The hero, who can also stand to a pole: his feet are put down on the deck and stay there while it goes away under him; both hands are on the pole. */
export class Body {
  rig; private parts: THREE.Object3D[]; private was: { p: THREE.Vector3; q: THREE.Quaternion }[]; private on = false; private ph = 0; private k = 0; private lean = 0;
  constructor(look: Look) { const r = (this.rig = person(look)); r.root.rotation.order = 'YXZ'; r.u.uShade.value = 1; this.parts = [r.chest, r.head, r.aL, r.aR, r.fL, r.fR, r.hL, r.hR]; this.was = this.parts.map(() => ({ p: V(), q: new THREE.Quaternion() })); }
  /** `gait`: metres a second over the deck, less than 0: backwards. `hold`: where his hands are, or none. */
  draw(P: THREE.Vector3, yaw: number, o: { mode: Pose['mode']; speed: number; vy: number; gait: number; pole: boolean; lean: number }, hold: THREE.Vector3[] | null, t: number, dt: number) {
    const r = this.rig, R = r.root; if (this.on) { this.parts.forEach((q, i) => { q.position.copy(this.was[i].p); q.quaternion.copy(this.was[i].q); }); this.on = false; } R.position.copy(P); R.rotation.set(0, yaw, 0); this.lean = damp(this.lean, o.pole ? clamp(0.25 + o.lean * 0.75) : 0, 7, dt);
    if (o.pole) { const L = 1.05; this.ph = (((this.ph + (o.gait * dt) / L) % 1) + 1) % 1; const foot = (q: number): [number, number] => { const h = 0.6 * L; q %= 1; return q < 0.6 ? [h * 0.5 - q * L, 0] : [-h * 0.5 + ((q - 0.6) / 0.4) * h, 0.11 * Math.sin(((q - 0.6) / 0.4) * Math.PI)]; }, pull: Pull = { lean: this.lean * 0.72, l: foot(this.ph), r: foot(this.ph + 0.5), down: 0, way: 0, look: 0, t }; animate(r, { mode: 'haul', speed: Math.abs(o.gait), disc: 'tools', pull } as Pose, t, dt); }
    else animate(r, { mode: o.mode, speed: o.speed, vy: o.vy, disc: 'tools' } as Pose, t, dt);
    this.k = damp(this.k, hold ? 1 : 0, 14, dt); if (hold && this.k > 0.02) { this.parts.forEach((q, i) => { this.was[i].p.copy(q.position); this.was[i].q.copy(q.quaternion); }); this.on = true; R.updateMatrixWorld(true); if (o.pole) { this.arm(true, T.copy(hold[0]), this.k); } this.arm(false, T.copy(hold[1]), this.k); } R.updateMatrixWorld(true);
  }
  /** Shoulder and elbow, so that the hand is at `T` (world), as far as `k`. The same as in the rope page. */
  private arm(left: boolean, T: THREE.Vector3, k: number) {
    const r = this.rig, a = left ? r.aL : r.aR, f = left ? r.fL : r.fR, h = left ? r.hL : r.hR; r.chest.updateWorldMatrix(true, false); inv.copy(r.chest.matrixWorld).invert(); T.applyMatrix4(inv); H.copy(a.position); D.subVectors(T, H); const L1 = f.position.length(), L2 = h.position.length() + 0.075, d = clamp(D.length(), 0.12, (L1 + L2) * 0.998); D.normalize(); const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d), e = Math.sqrt(Math.max(0, L1 * L1 - x * x)); F.set(left ? 1 : -1, -0.6, -0.1).addScaledVector(D, -F.dot(D)).normalize(); K.copy(H).addScaledVector(D, x).addScaledVector(F, e);
    Q1.setFromUnitVectors(A.copy(f.position).normalize(), B.subVectors(K, H).normalize()); Q2.setFromUnitVectors(A.copy(h.position).normalize(), B.copy(H).addScaledVector(D, d).sub(K).normalize()); QC.copy(Q1).invert().multiply(Q2); a.quaternion.slerp(Q1, k); f.quaternion.slerp(QC, k); h.quaternion.slerp(Q1.identity(), k);
  }
}
