// A few dark birds that sit somewhere high, fly up when they are startled, circle, and settle again. Nobody has to know why: whoever sees them from the road looks up, and that is what they are for.
import * as THREE from 'three';
import { smooth } from '../../core/math';
import { MATS } from '../../models/kit';
const S = Math.sin, C = Math.cos, COAT = [0.105, 0.115, 0.16], TIP = [0.045, 0.05, 0.075], BEAK = [0.62, 0.42, 0.18];
/** One bird is two wings of two pieces and a body, each seen from both sides: 16 triangles. */
const TRI = 16, N3 = TRI * 3;
export class Flock {
  private geo = new THREE.BufferGeometry(); private pos: Float32Array; private nor: Float32Array; private m: THREE.Mesh; private since = 1e9; private b: { at: THREE.Vector3; yaw: number; d: number; r: number; h: number; w: number; a: number; e: number; p: THREE.Vector3; dir: number }[];
  constructor(sc: THREE.Scene, private mid: THREE.Vector3, perches: THREE.Vector3[]) {
    const n = perches.length, q = (i: number, k: number) => { const v = S(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    this.b = perches.map((at, i) => ({ at, yaw: q(i, 1) * 6.28, d: q(i, 2) * 0.7, r: 6 + q(i, 3) * 6, h: 3.5 + q(i, 4) * 4.5, w: 0.75 + q(i, 5) * 0.3, a: q(i, 6) * 6.28, e: 10.5 + q(i, 7) * 4, p: at.clone(), dir: q(i, 1) * 6.28 }));
    this.pos = new Float32Array(n * N3 * 3); this.nor = new Float32Array(n * N3 * 3); const col = new Float32Array(n * N3 * 3); let o = 0; /* in the order in which `tick` writes them */ for (let i = 0; i < n; i++) for (const side of [0, 1]) for (const back of [0, 1]) for (const c of [COAT, COAT, TIP, side ? COAT : BEAK]) for (let v = 0; v < 3; v++) { const hot = c === TIP ? (back ? 2 : 1) : c === BEAK ? (back ? 1 : 2) : -1; col.set(v === hot ? c : COAT, o); o += 3; }
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.geo.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3)); this.geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); this.m = new THREE.Mesh(this.geo, MATS.solid); this.m.frustumCulled = false; this.m.visible = false; sc.add(this.m);
  }
  get up() { return this.since < 16; }
  rise() { if (this.since > 9) this.since = 0; }
  tick(dt: number, t: number, cam: THREE.Vector3, on: boolean) {
    this.since += dt; const D = cam.distanceTo(this.mid); this.m.visible = on && D < 420; if (!this.m.visible) return; const P = this.pos, K = this.nor; let o = 0;
    /* they are signs as much as birds: far off they are drawn larger than they are */ const k0 = 0.62 * (1 + Math.max(0, D - 30) * 0.014);
    const v = (x: number, y: number, z: number, b: { p: THREE.Vector3 }, s: number, c: number) => { P[o] = b.p.x + x * c + z * s; P[o + 1] = b.p.y + y; P[o + 2] = b.p.z - x * s + z * c; K[o] = 0; K[o + 1] = 1; K[o + 2] = 0; o += 3; };
    for (const b of this.b) {
      const u = this.since - b.d, f = u <= 0 ? 0 : smooth(0, 1.5, u) * (1 - smooth(b.e, b.e + 2.6, u)), an = b.a + u * b.w, x = this.mid.x + S(an) * b.r, z = this.mid.z + C(an) * b.r, y = this.mid.y + b.h + S(u * 0.9 + b.a) * 0.8, px = b.p.x, pz = b.p.z, py = b.p.y; b.p.set(b.at.x + (x - b.at.x) * f, b.at.y + (y - b.at.y) * f + S(f * Math.PI) * 0.8, b.at.z + (z - b.at.z) * f);
      const vx = b.p.x - px, vz = b.p.z - pz; if (f > 0.01 && vx * vx + vz * vz > 1e-7) b.dir = Math.atan2(vx, vz); else if (f <= 0) b.dir = b.yaw + S(t * 0.23 + b.a) * 0.6; const s = S(b.dir), c = C(b.dir), k = k0, open = smooth(0, 0.12, f), beat = b.p.y > py + 0.004 || f < 0.95 ? 13 : S(t * 0.8 + b.a) > 0.2 ? 0.0 : 8, w1 = open * (0.18 + (beat ? S(t * beat + b.a) * 0.55 : 0.16)) - (1 - open) * 1.05 /* folded against the sides */, w2 = open * (0.02 + (beat ? S(t * beat + b.a - 0.7) * 0.75 : -0.06)), L = 0.46 * open + 0.2 * (1 - open), M = 0.52 * open + 0.02;
      for (const q of [1, -1]) {
        const X = L * C(w1), Y = L * S(w1), X2 = X + M * C(w2), Y2 = Y + M * S(w2);
        for (const F of [0, 1]) { const T = (a: number[], d: number[], e: number[]) => { const l = F ? [a, e, d] : [a, d, e]; for (const g of l) v(g[0] * q * k, g[1] * k, g[2] * k, b, s, c); };
          if (q > 0) { T([0, 0.03, 0.16], [X, Y, 0.17], [0, 0.03, -0.14]); T([X, Y, 0.17], [X, Y, -0.10], [0, 0.03, -0.14]); T([X, Y, 0.17], [X2, Y2, -0.08], [X, Y, -0.10]); T([0, 0.1, -0.05], [0, -0.09, 0.02], [0, 0.04, 0.44]); }
          else { T([0, 0.03, 0.16], [X, Y, 0.17], [0, 0.03, -0.14]); T([X, Y, 0.17], [X, Y, -0.10], [0, 0.03, -0.14]); T([X, Y, 0.17], [X2, Y2, -0.08], [X, Y, -0.10]); T([-0.08, 0.02, -0.16], [0.08, 0.02, -0.16], [0, 0.0, -0.46]); } }
      }
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.normal.needsUpdate = true;
  }
}
