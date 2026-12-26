import * as THREE from 'three';
import { inkMat } from '../../../render/ink';
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
/** Everything thin that goes from one hand to another place: rope, straps, a stick, a windle. One mesh for all of it, set out anew in every picture. Ends are true metres; the mesh hangs at a round place near by. */
export class Rods {
  n = 0; base = new THREE.Vector3(); mesh: THREE.InstancedMesh;
  constructor(readonly most: number) { const m = (this.mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 7, 1, true), inkMat({ paint: 0, key: 'rope' }), most)); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(most * 3).fill(1), 3); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.userData.region = true; m.count = 0; }
  begin(x: number, y: number, z: number) { this.base.set(Math.round(x), Math.round(y), Math.round(z)); this.mesh.position.copy(this.base); this.n = 0; }
  /** `w` thick, or `w` broad and `h` thick, lying flat against `flat`. */
  rod(a: THREE.Vector3, b: THREE.Vector3, w: number, c: THREE.Color, h = w, flat?: THREE.Vector3) {
    if (this.n >= this.most) return; Y.subVectors(b, a); const L = Y.length(); if (L < 1e-3) return; Y.divideScalar(L); X.copy(flat ?? (Math.abs(Y.y) > 0.9 ? X.set(1, 0, 0) : X.set(0, 1, 0))).cross(Y).normalize(); Z.crossVectors(X, Y); M.makeBasis(X.multiplyScalar(w), Y.multiplyScalar(L + w * 0.3), Z.multiplyScalar(h)); M.setPosition((a.x + b.x) / 2 - this.base.x, (a.y + b.y) / 2 - this.base.y, (a.z + b.z) / 2 - this.base.z); this.mesh.setMatrixAt(this.n, M); this.mesh.instanceColor!.setXYZ(this.n, c.r, c.g, c.b); this.n++;
  }
  /** A rope with `sag` metres of slack in its middle. */
  rope(a: THREE.Vector3, b: THREE.Vector3, w: number, c: THREE.Color, sag = 0, parts = 10) { const p = a.clone(), q = new THREE.Vector3(); for (let i = 1; i <= parts; i++) { const u = i / parts; q.lerpVectors(a, b, u); q.y -= sag * 4 * u * (1 - u); this.rod(p, q, w, c); p.copy(q); } }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = this.mesh.instanceColor!.needsUpdate = true; }
  drop() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); }
}
