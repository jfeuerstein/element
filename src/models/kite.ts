// Wick's big kite: a pale sail on two spars with his red band across it, a tail with four bows, and a spyglass slung under it.
import * as THREE from 'three';
import { Geo } from './geo';
import { MATS } from './kit';
export function sail(): THREE.Object3D {
  const g = new Geo(), c = new Geo(), W = 1.15, U = 0.95, D = 1.35, both = (a: number[], b: number[], d: number[], e: number[], col: number) => { const q = [a, b, d, e] as [number, number, number][]; c.quad(q[0], q[1], q[2], q[3], col); c.quad(q[3], q[2], q[1], q[0], col); };
  g.beam([0, -D, 0.03], [0, U, 0.03], 0.045, 0x6a4a30); g.beam([-W, 0.25, 0.09], [0, 0.25, 0.02], 0.04, 0x6a4a30); g.beam([0, 0.25, 0.02], [W, 0.25, 0.09], 0.04, 0x6a4a30);
  for (const s of [-1, 1]) { both([0, 0.25, 0], [s * W, 0.25, 0.07], [0, U, 0], [0, U, 0], 0xf0dfb0); both([0, -D, 0], [s * W, 0.25, 0.07], [0, 0.25, 0], [0, 0.25, 0], 0xf0dfb0); both([0, -0.18, -0.012], [s * W * 0.73, -0.18, 0.045], [s * W * 0.92, 0.12, 0.055], [0, 0.12, -0.012], 0xb5523a); }
  const T: [number, number, number][] = Array.from({ length: 7 }, (_, i) => [Math.sin(i * 1.3) * 0.16, -D - i * 0.36, 0.02 + i * 0.1]); g.tube(T, 0.014, 0.008, 4, 0x5a4334); for (const i of [1, 3, 4, 6]) for (const s of [-1, 1]) both([T[i][0], T[i][1], T[i][2]], [T[i][0] + s * 0.2, T[i][1] + 0.1, T[i][2]], [T[i][0] + s * 0.2, T[i][1] - 0.08, T[i][2]], [T[i][0], T[i][1], T[i][2]], i % 2 ? 0x7d8450 : 0xb5523a);
  g.push(0, -0.42, -0.2, 0, 1.2); g.cyl(0.055, 0.07, 0.42, 9, 0xc79a4a, 0, -0.2, 0); g.cyl(0.078, 0.078, 0.05, 9, 0x5a4334, 0, 0.2, 0); g.pop(); g.beam([0, -0.05, 0], [0, -0.34, -0.18], 0.012, 0x3a2f34);
  const o = new THREE.Group(), a = new THREE.Mesh(g.build(), MATS.solid), b = new THREE.Mesh(c.build(), MATS.solid); a.castShadow = b.castShadow = true; o.add(a, b); return o;
}
