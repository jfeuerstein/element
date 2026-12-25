// Setting things down for a tale: a mesh out of one small builder, hung into the scene or onto something else.
import * as THREE from 'three';
import { Geo } from '../../models/geo';
import { MATS } from '../../models/kit';
/** `all` holds what hangs in the scene itself, so that a tale can put its things away when nobody is near. */
export function putter(sc: THREE.Object3D) {
  const all: THREE.Object3D[] = [];
  return { all, put: (build: (q: Geo) => void, o: THREE.Object3D = sc, mat: THREE.Material = MATS.solid) => { const q = new Geo(); build(q); const m = new THREE.Mesh(q.build(), mat); m.castShadow = m.receiveShadow = true; o.add(m); if (o === sc) all.push(m); return m; } };
}
/** Whether a place is in the picture just now, with nothing in front of it: what must not be seen to happen waits until it is not. */
export function eyes(g: { w: { cam: THREE.PerspectiveCamera; ph: { ray(x: number, y: number, z: number, dx: number, dy: number, dz: number, max: number, r?: number): number } } }) {
  const d = new THREE.Vector3(), q = new THREE.Vector3(); return (p: THREE.Vector3, wide = 1.15) => { const c = g.w.cam, L = d.copy(p).sub(c.position).length(); if (L > 70) return false; d.divideScalar(L); q.set(0, 0, -1).applyQuaternion(c.quaternion); const a = Math.atan(Math.tan((c.fov * Math.PI) / 360) * Math.hypot(1, c.aspect)) * wide; if (d.dot(q) < Math.cos(Math.min(a, 1.4))) return false; return g.w.ph.ray(c.position.x, c.position.y, c.position.z, d.x, d.y, d.z, L, 0.3) > L - 0.7; };
}
