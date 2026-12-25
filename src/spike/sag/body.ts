import * as THREE from 'three';
import { clamp, damp } from '../../core/math';
import { animate, person, type Look, type Pose } from '../../models/people';
import { inkMat } from '../../render/ink';
import { HANG, type P3 } from './rope';

const V = () => new THREE.Vector3(), A = V(), B = V(), D = V(), F = V(), H = V(), K = V(), T = V(), O = V(), inv = new THREE.Matrix4(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), QC = new THREE.Quaternion();
export interface Doing {
  mode: Pose['mode']; speed: number; vy?: number;
  /** on a rope: the place on it over him, how far he swings along his way, how fast, whether he goes by hand and how far he has come, knees up */ rope?: { at: P3; a: number; v: number; hand: boolean; way: number; tuck: number; /** at the loop of a lift: no strap */ loop?: boolean } | null;
  /** both hands up to a rope: 0 to 1 */ reach?: number; /** about to throw, and just thrown */ aim?: number; cast?: number; wave?: boolean; stone?: boolean;
  /** the coat held open: how far, and what blows into it (x, z, metres a second or so) */ coat?: { k: number; x: number; z: number };
}
const DARK = 0x35373c, NX = 7, NY = 6;
/** A person of the game, who can also hang on a rope. The game has no drawing for that: arms, legs and trunk are laid over its own pose and taken off again before the next one is made. */
export class Body {
  rig; private parts: THREE.Object3D[]; private was: { p: THREE.Vector3; q: THREE.Quaternion }[]; private on = false; private up: number; private s: number; private k = 0; private hand = 0; private coat = 0; private cast = 0; private block = new THREE.Group(); private straps: THREE.Mesh[] = []; private sheet: THREE.Mesh; private sp = new Float32Array(NX * NY * 3); private rock: THREE.Mesh; group = new THREE.Group(); /** where the hand is that holds the rope */ grip: P3 = { x: 0, y: 0, z: 0 }; prev = V();
  constructor(look: Look, pack = 0) {
    const r = (this.rig = person(look)); r.root.rotation.order = 'YXZ'; r.u.uShade.value = 1; this.parts = [r.hips, r.chest, r.head, r.aL, r.aR, r.fL, r.fR, r.hL, r.hR, r.lL, r.lR, r.sL, r.sR, r.tL, r.tR]; this.was = this.parts.map(() => ({ p: V(), q: new THREE.Quaternion() })); this.s = r.root.scale.y; this.up = r.hy + 0.12 + r.dim.sy + 0.262 + 0.238 + 0.07;
    const m = inkMat({ color: DARK, key: 'char', paint: 0 }), box = (w: number, h: number, d: number) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.castShadow = true; return b; }, body = box(0.05, 0.15, 0.24); body.position.y = -0.045; this.block.add(body); for (const z of [-0.075, 0.075]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.075, 10), m); w.rotation.z = Math.PI / 2; w.position.set(0, 0.052, z); this.block.add(w); } for (let i = 0; i < 2; i++) { const s = box(0.03, 1, 0.018); this.straps.push(s); } this.group.add(r.root, this.block, ...this.straps); this.block.visible = false;
    const g = new THREE.BufferGeometry(), I: number[] = []; for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; I.push(a, a + 1, a + NX, a + 1, a + NX + 1, a + NX); } g.setIndex(I); g.setAttribute('position', new THREE.BufferAttribute(this.sp, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NX * NY * 3), 3)); this.sheet = new THREE.Mesh(g, inkMat({ color: 0x55585e, key: 'char', side: THREE.DoubleSide, paint: 0 })); this.sheet.frustumCulled = false; this.sheet.castShadow = true; this.sheet.visible = false; this.group.add(this.sheet);
    this.rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34), m); this.rock.position.set(0, 0.2, -0.38); this.rock.visible = false; this.rock.castShadow = true; r.chest.add(this.rock); if (pack) { const p = box(0.52, 0.72, 0.42), q = box(0.62, 0.26, 0.3); p.position.set(0, 0.22, -0.36); q.position.set(0, 0.68, -0.34); r.chest.add(p, q); }
  }
  /** `P`: where the soles are, or on a rope would be, 2.3 m under it. */
  draw(P: P3, yaw: number, o: Doing, t: number, dt: number) {
    const r = this.rig, R = r.root, { rope } = o; if (this.on) { this.parts.forEach((q, i) => { q.position.copy(this.was[i].p); q.quaternion.copy(this.was[i].q); }); this.on = false; }
    this.k = damp(this.k, rope ? 1 : 0, rope ? 20 : 11, dt); this.hand = damp(this.hand, rope?.hand ? 1 : 0, 9, dt); this.coat = damp(this.coat, o.coat?.k ?? 0, 7, dt); this.cast = o.cast !== undefined ? o.cast : damp(this.cast, 0, 5, dt); this.rock.visible = !!o.stone; this.block.visible = !!rope && !rope.loop; for (const s of this.straps) s.visible = this.block.visible; const k = this.k;
    R.position.set(P.x, P.y, P.z); R.rotation.set(0, yaw, 0); animate(r, rope ? { mode: 'glide', speed: 7 + rope.v * 0.4, vy: 0, disc: 'tools' } : { mode: o.mode, speed: o.speed, vy: o.vy ?? 0, disc: 'tools' }, t, dt); if (k < 0.01 && !o.reach && !(o.aim! > 0.01) && !o.wave && this.cast < 0.01) { this.cloth(yaw, o, t); R.updateMatrixWorld(true); return; }
    this.parts.forEach((q, i) => { this.was[i].p.copy(q.position); this.was[i].q.copy(q.quaternion); }); this.on = true;
    if (rope) {
      const h = this.hand, short = this.up * this.s, strap = Math.min(HANG - short, 0.42), lift = HANG - short - strap + h * (strap + 0.02) /* by hand he hangs from the rope itself */, bob = h * 0.035 * Math.sin(rope.way * 12.1), pitch = clamp(rope.a - clamp(rope.v / 16) * 0.2, -0.9, 0.9), c = Math.cos(pitch), s = Math.sin(pitch), hang = HANG - lift - bob, off = O.set(P.x - rope.at.x, P.y - rope.at.y + HANG, P.z - rope.at.z), sw = s * hang;
      R.rotation.x = -pitch; const fx = Math.sin(yaw), fz = Math.cos(yaw); R.position.set(rope.at.x + off.x + fx * sw, rope.at.y + off.y - c * hang, rope.at.z + off.z + fz * sw);
      const w = Math.sin(t * 2.3), u = rope.tuck, v = clamp(rope.v / 14); r.hips.position.set(0, r.hy, 0); r.hips.rotation.set(0.06 + 0.1 * v - 0.25 * u, 0.05 * w, h * 0.12 * Math.sin(rope.way * 6.05)); r.chest.rotation.set(-0.1 - 0.06 * v + 0.2 * u, h * 0.22 * Math.sin(rope.way * 6.05), 0); r.head.rotation.set(0.02 + 0.1 * v - h * 0.28, 0, 0);
      r.lL.rotation.set(-0.28 - 0.1 * v - 1.25 * u + 0.05 * w, 0, 0.05); r.sL.rotation.set(0.42 + 0.35 * v + 1.2 * u, 0, 0); r.lR.rotation.set(0.04 + 0.12 * v - 1.45 * u - 0.05 * w, 0, -0.04); r.sR.rotation.set(0.62 + 0.35 * v + 1.25 * u, 0, 0); r.tL.rotation.set(0.5 - 0.5 * u, 0, 0); r.tR.rotation.set(0.62 - 0.6 * u, 0, 0); R.updateMatrixWorld(true);
      // hands: at the strap, or one after the other along the rope
      const y = short - 0.01, q = (rope.way / 1.04) % 1; for (const [i, S] of [[0, 1], [1, -1]] as const) { const ph = (((q + i * 0.5) % 1) + 1) % 1, on = ph < 0.72 ? 0.42 - (ph / 0.72) * 0.6 : -0.18 + ((ph - 0.72) / 0.28) * 0.6, up = ph < 0.72 ? 0 : 0.07 * Math.sin(((ph - 0.72) / 0.28) * Math.PI); A.set(rope.loop ? S * 0.05 : S * 0.085 * (1 - h), y - h * 0.05 + up * h, 0.03 + on * h).divideScalar(1); T.set(A.x, A.y, A.z); R.localToWorld(T.divideScalar(this.s)); this.arm(S > 0, T, k); }
      this.block.position.set(rope.at.x, rope.at.y, rope.at.z); this.block.rotation.set(0, yaw, 0); R.updateMatrixWorld(true); this.straps.forEach((m, i) => { const e = i ? r.hR : r.hL; e.localToWorld(A.set(0, -0.075, 0)); r.chest.localToWorld(B.set(i ? -0.1 : 0.1, 0.34, 0.09)); A.lerp(B, h); B.set(rope.at.x, rope.at.y - 0.11, rope.at.z); D.subVectors(A, B); const l = D.length() || 1; m.scale.y = l; m.position.copy(B).addScaledVector(D, 0.5); m.quaternion.setFromUnitVectors(K.set(0, -1, 0), D.divideScalar(l)); });
    } else {
      R.updateMatrixWorld(true); const up = (o.reach ?? 0); if (up > 0.02) for (const S of [1, -1]) { T.set(S * 0.09, (this.up - 0.03) * this.s, 0.12).divideScalar(this.s); this.arm(S > 0, R.localToWorld(T), up); }
      if (o.wave) { T.set(0.34 + 0.13 * Math.sin(t * 7), this.up * 0.97 * this.s, 0.06).divideScalar(this.s); this.arm(true, R.localToWorld(T), 1); } const a = o.aim ?? 0; if (a > 0.01) { r.chest.rotation.y -= 0.45 * a; r.head.rotation.y += 0.45 * a; R.updateMatrixWorld(true); T.set(-0.42, this.up * 0.86, -0.3); this.arm(false, R.localToWorld(T), a); T.set(0.2, this.up * 0.72, 0.52); this.arm(true, R.localToWorld(T), a * 0.8); } if (this.cast > 0.01) { T.set(-0.12, this.up * 0.8, 0.55); this.arm(false, R.localToWorld(T), this.cast); }
    }
    this.cloth(yaw, o, t); R.updateMatrixWorld(true); r.hR.localToWorld(A.set(0, -0.08, 0)); this.grip.x = A.x; this.grip.y = A.y; this.grip.z = A.z;
  }
  /** Shoulder and elbow, so that the hand is at `T` (world), as far as `k`. */
  private arm(left: boolean, T: THREE.Vector3, k: number) {
    const r = this.rig, a = left ? r.aL : r.aR, f = left ? r.fL : r.fR, h = left ? r.hL : r.hR; r.chest.updateWorldMatrix(true, false); inv.copy(r.chest.matrixWorld).invert(); T.applyMatrix4(inv); H.copy(a.position); D.subVectors(T, H); const L1 = f.position.length(), L2 = h.position.length() + 0.075, d = clamp(D.length(), 0.12, (L1 + L2) * 0.998); D.normalize(); const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d), e = Math.sqrt(Math.max(0, L1 * L1 - x * x)); F.set(left ? 1 : -1, -0.1, 0.35).addScaledVector(D, -F.dot(D)).normalize(); K.copy(H).addScaledVector(D, x).addScaledVector(F, e);
    Q1.setFromUnitVectors(A.copy(f.position).normalize(), B.subVectors(K, H).normalize()); Q2.setFromUnitVectors(A.copy(h.position).normalize(), B.copy(H).addScaledVector(D, d).sub(K).normalize()); QC.copy(Q1).invert().multiply(Q2); a.quaternion.slerp(Q1, k); f.quaternion.slerp(QC, k); h.quaternion.slerp(Q1.identity(), k);
  }
  /** The coat, held open at both sides: a sail of cloth from the shoulders to the knees. */
  private cloth(yaw: number, o: Doing, t: number) {
    const k = this.coat; this.sheet.visible = k > 0.03; if (!this.sheet.visible) return; const r = this.rig, p = this.sp; r.chest.updateWorldMatrix(true, false); r.hips.updateWorldMatrix(true, false); const s = this.s, w = o.coat ?? { k: 0, x: 0, z: 0 }, W = Math.hypot(w.x, w.z), wx = W ? w.x / W : -Math.sin(yaw), wz = W ? w.z / W : -Math.cos(yaw), blow = clamp(0.25 + W * 0.16) * k;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const u = i / (NX - 1) * 2 - 1, v = j / (NY - 1), wide = (0.17 + (0.62 - 0.1 * v) * k) * u; r.chest.localToWorld(A.set(wide, 0.36 - 0.05 * u * u - 0.95 * v * (0.75 + 0.25 * k), -0.1)); const full = (1 - 0.55 * u * u) * Math.sin(0.35 + 2.1 * v) * 0.62 * blow * s, fl = 0.045 * Math.sin(t * 17 + v * 6 + u * 3) * v * clamp(W / 5) * k, q = (j * NX + i) * 3; p[q] = A.x + wx * full - wz * fl; p[q + 1] = A.y + fl + 0.1 * v * blow; p[q + 2] = A.z + wz * full + wx * fl; }
    const g = this.sheet.geometry; g.attributes.position.needsUpdate = true; g.computeVertexNormals();
  }
}
