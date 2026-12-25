// Whatever moves in the city: gate leaves, mill wheels, boats. Each is a small Kit of its own, built round 0, 0, 0, and is then set down again and again; what one stands on goes with it.
import type * as THREE from 'three';
import type { Kit } from '../../../models/kit';
import type { Col } from '../../../world/physics';
interface Own { c: Col; x: number; z: number; y0: number; y1: number; a: number }
export class Mover {
  x = 0; y = 0; z = 0; ry = 0; rx = 0; rz = 0; /** drawn this much longer than it was built: a rope */ tall = 1; /** what the kit's `mesh()` gave; a test has none */ mesh: THREE.Object3D | null = null; private own: Own[]; /** how far it has gone since the last step, for whoever stands on it */ dx = 0; dy = 0; dz = 0; turn = 0; private far = 0;
  constructor(public id: string, public k: Kit) { this.own = k.cols.map(c => ({ c, x: c.x, z: c.z, y0: c.y0, y1: c.y1, a: Math.atan2(c.s, c.c) })); }
  get cols() { return this.own.map(o => o.c); }
  /** Down at this place, in true metres. The first time it has not gone anywhere. */
  to(x: number, y: number, z: number, ry = this.ry, rx = 0, rz = 0) {
    if (this.far++) { this.dx = x - this.x; this.dy = y - this.y; this.dz = z - this.z; this.turn = ry - this.ry; } const still = this.far > 1 && !this.dx && !this.dy && !this.dz && !this.turn && rx === this.rx && rz === this.rz; if (still) return this; this.x = x; this.y = y; this.z = z; this.ry = ry; this.rx = rx; this.rz = rz;
    const c = Math.cos(ry), s = Math.sin(ry), ph = this.k.ph, turned = this.far === 1 || !!this.turn;
    for (const o of this.own) { if (turned) /* a solid that was put down keeps its turn, so it is taken up for a moment */ ph.remove(o.c); o.c.x = x + o.x * c + o.z * s; o.c.z = z - o.x * s + o.z * c; o.c.y0 = y + o.y0; o.c.y1 = y + o.y1; if (turned) { o.c.s = Math.sin(o.a + ry); o.c.c = Math.cos(o.a + ry); ph.add(o.c); } }
    this.show(); return this;
  }
  /** The picture follows. Meshes stand with their matrices fixed, so the group carries the move. */
  show() { const m = this.mesh; if (!m) return; m.position.set(this.x, this.y, this.z); m.rotation.set(this.rx, this.ry, this.rz, 'YXZ'); m.scale.y = this.tall; m.updateMatrix(); m.updateMatrixWorld(true); }
  solid(on: boolean) { for (const o of this.own) if (!!o.c.off === on) o.c.off = !on; }
  /** Where somebody who stands on it has been taken since the last step. */
  carry(p: { x: number; z: number }) { const c = Math.cos(this.turn), s = Math.sin(this.turn), x = p.x + this.dx - this.x, z = p.z + this.dz - this.z; p.x = this.x + x * c + z * s; p.z = this.z - x * s + z * c; }
}
