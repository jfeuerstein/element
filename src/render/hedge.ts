// What grows where somebody's page has let it grow, or had it planted (Kit.green): real bushes, of the same leaves as all others, drawn at once. They are few and stand close together, so there is one list for each kind.
import * as THREE from 'three';
import { FLORA } from './flora';
let mat: THREE.Material | null = null, dark: THREE.Material | null = null; const SHAPES = new Map<string, THREE.BufferGeometry>();
export function hedge(all: readonly (readonly [kind: string, x: number, y: number, z: number, s: number])[], /** the middle of the kit they belong to: they are set down from there */ mid: { x: number; z: number }): THREE.Group {
  mat ??= FLORA.mat(); dark ??= FLORA.depth(); const G = new THREE.Group(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
  for (const kind of new Set(all.map(a => a[0]))) {
    const L = all.filter(a => a[0] === kind); let g = SHAPES.get(kind); if (!g) SHAPES.set(kind, (g = FLORA.MODELS[kind].hi())); const m = new THREE.InstancedMesh(g, mat, L.length);
    L.forEach(([, x, y, z, k], i) => m.setMatrixAt(i, M.compose(p.set(x - mid.x, y, z - mid.z), q.setFromAxisAngle(Y, i * 2.4 + x), s.set(k, k * (0.94 + 0.12 * ((i * 7) % 5) / 4), k)))); m.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; m.customDepthMaterial = dark; G.add(m);
  }
  return G;
}
