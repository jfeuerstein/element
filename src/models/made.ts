// Figures modelled in Blender. Their data is packed by tools/blender/hero; here it becomes the same kind of mesh that `Skin.build` makes,
// with the same joints, so everything that moves, dresses and draws the people of the game works on it unchanged.
import * as THREE from 'three';
import { HERO } from './hero.data';
import { unpack, type Raw } from './figure';
/** `?hero=old` in the address shows the hero built in code instead, to compare the two. */
export const MADE = { off: typeof location !== 'undefined' && /[?&]hero=old/.test(location.search) };
let raw: Raw | null = null;
/** The hero's nose, as measured on the mesh. */
export const heroNose = () => HERO.m;
/** The hero, in the colours of a look. `pal` lists the colours in the order of `PAL` in tools/blender/hero/common.py; `head` is where the head joint rests and how large the head is. */
export function heroGeo(pal: number[], head: THREE.Matrix4) {
  const r = (raw ??= unpack(HERO)), n = r.n, g = new THREE.BufferGeometry(), c = new Float32Array(n * 3), f = new Float32Array(n * 4), C = pal.map(h => new THREE.Color(h)), inv = head.clone().invert(), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const q = C[r.col[i]] ?? C[0], k = r.kind[i], s = r.sh[i] / 255; c[i * 3] = q.r; c[i * 3 + 1] = q.g; c[i * 3 + 2] = q.b;
    if (k === 2 || k === 3) { v.set(r.p[i * 3], r.p[i * 3 + 1], r.p[i * 3 + 2]).applyMatrix4(inv); f[i * 4] = v.x; f[i * 4 + 1] = k === 3 ? v.y - Math.max(0, -v.z) * 0.12 : v.y; f[i * 4 + 2] = k === 3 ? 0.5 + v.z * 0.3 : 1 + v.z; }
    f[i * 4 + 3] = s + (k === 1 || k === 2 ? 2 : 0);
  }
  const F = (name: string, a: Float32Array | Uint16Array, size: number) => g.setAttribute(name, new THREE.BufferAttribute(a, size)); F('position', r.p, 3); F('normal', r.no, 3); F('aHull', r.hu, 3); F('color', c, 3); F('aFace', f, 4); F('aFold', r.fold, 4); F('skinIndex', r.si, 4); F('skinWeight', r.sw, 4); g.setIndex(new THREE.BufferAttribute(r.ix, 1)); return g;
}
