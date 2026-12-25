// Setting things down for a tale: a mesh out of one small builder, hung into the scene or onto something else.
import * as THREE from 'three';
import { Geo } from '../../models/geo';
import { MATS } from '../../models/kit';
/** `all` holds what hangs in the scene itself, so that a tale can put its things away when nobody is near. */
export function putter(sc: THREE.Object3D) {
  const all: THREE.Object3D[] = [];
  return { all, put: (build: (q: Geo) => void, o: THREE.Object3D = sc, mat: THREE.Material = MATS.solid) => { const q = new Geo(); build(q); const m = new THREE.Mesh(q.build(), mat); m.castShadow = m.receiveShadow = true; o.add(m); if (o === sc) all.push(m); return m; } };
}
