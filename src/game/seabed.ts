// What lies on the bed of the sea when Tavik holds the water apart (gifts.ts): stones with a head of weed, kelp and eelgrass combed the way the tide last ran, coral, shells, starfish. Everything has its place once and for all: whoever comes back finds the same starfish. It is only there while the sea is open; nobody sees it otherwise.
import * as THREE from 'three';
import { noise2, smooth } from '../core/math';
import { O, seat } from '../core/origin';
import { thing } from '../models/rooms';
import { DIP } from '../render/water';
import type { World } from './world';

/** `r`: how much room it needs; `s`: sizes from, to; `lie`: it is combed with the tide; `sink`: how deep it sits; `up`: it stands upright on a slope */
interface Sort { name: string; r: number; s: [number, number]; lie?: boolean; sink: number; up?: boolean }
const SORTS: Sort[] = [{ name: 'seaRock', r: 1, s: [0.4, 1.15], sink: 0.05 }, { name: 'seaKelp', r: 0.4, s: [0.75, 1.35], lie: true, sink: 0.02 }, { name: 'seaGrass', r: 0.3, s: [0.8, 1.5], lie: true, sink: 0.02 }, { name: 'seaFan', r: 0.3, s: [0.7, 1.5], sink: 0.03, up: true }, { name: 'seaPipes', r: 0.3, s: [0.6, 1.3], sink: 0.02, up: true }, { name: 'seaStar', r: 0.2, s: [0.7, 1.25], sink: 0 }, { name: 'seaShell', r: 0.2, s: [0.8, 1.4], sink: 0.004 }, { name: 'seaUrchins', r: 0.2, s: [0.8, 1.3], sink: 0.005 }];
/** One square of ground holds one thing at most. How many of a sort there can be at once. */
const CELL = 1.25, CAP = 130, /** how far under the water weed and coral begin; a shell lies nearer the shore */ DEEP = 0.6;
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), T = new THREE.Quaternion(), P = new THREE.Vector3(), K = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3();
const roll = (i: number, j: number, k: number) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
export interface Lying { k: number; x: number; z: number; s: number; a: number }
/** What the square i, j of the sea bed holds, if it holds anything: from its number alone. Weed grows in meadows, coral in gardens, and between them is sand with a shell on it here and there. */
export function lying(i: number, j: number): Lying | null {
  const x = (i + 0.5 + (roll(i, j, 1) - 0.5) * 0.8) * CELL, z = (j + 0.5 + (roll(i, j, 2) - 0.5) * 0.8) * CELL, weed = noise2(x * 0.085, z * 0.085), reef = noise2(x * 0.11 + 40, z * 0.11 - 17), c = roll(i, j, 3), d = roll(i, j, 4); let k = -1;
  const meadow = smooth(-0.05, 0.4, weed), garden = smooth(0.05, 0.42, reef);
  if (c < 0.025 + 0.06 * meadow + 0.05 * garden) k = 0; else if (c < 0.05 + 0.58 * meadow) k = d < 0.42 ? 1 : 2; else if (c < 0.07 + 0.5 * Math.max(meadow, garden)) k = d < 0.5 ? 3 : d < 0.78 ? 4 : 7; else if (c > 0.86) k = d < 0.36 ? 5 : d < 0.88 ? 6 : 7;
  if (k < 0) return null; const S = SORTS[k], s = S.s[0] + (S.s[1] - S.s[0]) * roll(i, j, 5) ** 1.5, tide = 0.7 + noise2(x * 0.02 - 9, z * 0.02) * 1.6; return { k, x, z, s, a: S.lie ? tide + (roll(i, j, 6) - 0.5) * 0.7 : roll(i, j, 6) * Math.PI * 2 };
}
export class SeaBed {
  private L: THREE.InstancedMesh[][] = []; private at = ''; private g: THREE.Group | null = null;
  constructor(private w: World) {}
  /** Everything it needs is made the first time somebody asks the sea to open: while he raises his arms. */
  ready() {
    if (this.g) return; this.g = new THREE.Group(); this.g.name = 'seabed'; this.g.visible = false; this.w.sc.add(this.g);
    this.L = SORTS.map(S => { const L: THREE.InstancedMesh[] = []; thing(this.w.t, this.w.ph, S.name).traverse(o => { const k = o as THREE.Mesh; if (!k.isMesh || !k.visible) return; const m = new THREE.InstancedMesh(k.geometry, k.material, CAP); m.frustumCulled = false; m.castShadow = S.r > 0.25 && k.castShadow; m.receiveShadow = true; m.count = 0; if (k.customDepthMaterial) m.customDepthMaterial = k.customDepthMaterial; this.g!.add(m); L.push(m); }); return L; });
  }
  /** Once a step while the sea is open. */
  step() {
    const q = DIP.size.value, on = q.z > 0; if (!on) { if (this.g?.visible) this.g.visible = false; this.at = ''; return; } this.ready(); this.g!.visible = true;
    const { t, ph } = this.w, c = DIP.at.at, i0 = Math.round(c.x / CELL), j0 = Math.round(c.z / CELL), far = q.y + 2.5, key = [i0, j0, Math.round(far), O.x, O.z].join(); if (key === this.at) return; this.at = key;
    const n = SORTS.map(() => 0), R = Math.ceil(far / CELL), tide = this.w.tide; for (const L of this.L) for (const m of L) seat(m);
    for (let j = j0 - R; j <= j0 + R; j++) for (let i = i0 - R; i <= i0 + R; i++) {
      const o = lying(i, j); if (!o || n[o.k] >= CAP || Math.hypot(o.x - c.x, o.z - c.z) > far) continue; const y = t.height(o.x, o.z); if (y > tide - (o.k < 5 ? DEEP : 0.3) || t.fresh(o.x, o.z) > 0.25) continue;
      const S = SORTS[o.k], [nx, ny, nz] = t.normal(o.x, o.z); if (ny < 0.72 || ph.ground(o.x, o.z, y + 3, 0).y > y + 0.12) continue;
      N.set(nx, ny, nz); if (S.up) N.lerp(UP, 0.7).normalize(); Q.setFromUnitVectors(UP, N).multiply(T.setFromAxisAngle(UP, o.a)); M.compose(P.set(o.x - O.x, y - S.sink * o.s, o.z - O.z), Q, K.setScalar(o.s)); for (const m of this.L[o.k]) m.setMatrixAt(n[o.k], M); n[o.k]++;
    }
    this.L.forEach((L, k) => { for (const m of L) { m.count = n[k]; m.visible = n[k] > 0; m.instanceMatrix.needsUpdate = true; } });
  }
  /** for the tests: how many of each lie there now */ get count() { return this.L.map(L => L[0]?.count ?? 0); }
}
