import * as THREE from 'three';
/** What stands about loose (ink stones, lamps, pots, doors, small animals) costs a call each, also when one is a region further on and it is smaller than a dot. Then it is left out: by its layer, because `visible` belongs to the game (a stone that has been found). Only what is a mesh of its own, on the scene or in a small group; towns, woods and people have their own way of going. */
const DOT = 0.0016, FAR = 1200, EVERY = 30, STEP = 60;
export class Specks {
  private off = new Set<THREE.Object3D>(); private n = 0; private x = 1e9; private z = 1e9; private p = new THREE.Vector3(); private c = new THREE.Vector3();
  get count() { return this.off.size; }
  /** Before a picture. `out`: the eye is outside the delta; `keep`: groups that look after themselves. */
  look(sc: THREE.Object3D, cam: THREE.Camera, out: boolean, keep: (o: THREE.Object3D) => boolean) {
    if (!out) { if (this.off.size) { for (const o of this.off) o.layers.set(0); this.off.clear(); } this.x = 1e9; return; }
    const c = this.c.setFromMatrixPosition(cam.matrixWorld); /* the numbers of the whole scene move with the middle: count from it */ const x = c.x - sc.position.x, z = c.z - sc.position.z; if (this.n++ % EVERY && Math.hypot(x - this.x, z - this.z) < STEP) return; this.x = x; this.z = z;
    for (const o of sc.children) { if (keep(o)) continue; if (o instanceof THREE.Mesh) this.one(o, c); else if (o.children.length && o.children.length <= 24) o.traverse(q => { if (q instanceof THREE.Mesh) this.one(q, c); }); }
  }
  private one(m: THREE.Mesh, c: THREE.Vector3) {
    if (m instanceof THREE.InstancedMesh || m instanceof THREE.SkinnedMesh || !m.frustumCulled) return; const g = m.geometry; if (!g.boundingSphere) { if (!g.attributes.position) return; g.computeBoundingSphere(); }
    const s = g.boundingSphere!, d = this.p.copy(s.center).applyMatrix4(m.matrixWorld).distanceTo(c), hide = d > FAR && s.radius * m.matrixWorld.getMaxScaleOnAxis() < DOT * d; if (hide === this.off.has(m)) return;
    if (hide) { if (m.layers.mask !== 1) return; m.layers.disableAll(); this.off.add(m); } else { m.layers.set(0); this.off.delete(m); }
  }
}
