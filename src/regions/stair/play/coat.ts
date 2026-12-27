import * as THREE from 'three';
import { inkMat } from '../../../render/ink';

const N = 40, ROWS = [[0.13, 0.03], [0.2, 0.03], [0.32, 0.022], [0.44, 0.012], [0.475, 0.004], [0.476, 0.004], [0.5, -0.006]] as const;
/** The skirts of a coat, spread out on the water round whoever sits in it up to the chest. They follow the water, a fold at a time, and never come back to where they were. */
export class Coat {
  readonly mesh: THREE.Mesh; private at: THREE.BufferAttribute;
  constructor(coat: number, trim: number) {
    const g = new THREE.BufferGeometry(), n = N + 1, col = new Float32Array(ROWS.length * n * 3), ix: number[] = [], C = new THREE.Color(), dark = new THREE.Color(0x1c1428);
    for (let r = 0; r < ROWS.length; r++) for (let i = 0; i < n; i++) { C.setHex(r > 4 ? trim : coat).lerp(dark, r > 4 ? 0 : 0.22 * Math.max(0, Math.sin((i / N) * 2 * Math.PI * 7 + 0.6)) ** 2); C.toArray(col, (r * n + i) * 3); if (r && i) { const a = (r - 1) * n + i - 1, b = a + n; ix.push(a, b, a + 1, a + 1, b, b + 1); } }
    g.setAttribute('position', (this.at = new THREE.BufferAttribute(new Float32Array(ROWS.length * n * 3), 3))); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(ix);
    this.mesh = new THREE.Mesh(g, inkMat({ vertexColors: true, paint: 0.12, side: THREE.DoubleSide, key: 'coat' })); this.mesh.name = 'a coat on the water'; this.mesh.frustumCulled = false; this.step(0);
  }
  /** `t` in seconds. */
  step(t: number) {
    const n = N + 1; for (let r = 0; r < ROWS.length; r++) for (let i = 0; i < n; i++) { const a = (i / N) * 2 * Math.PI, [q, y] = ROWS[r], out = q / 0.5, R = q * (1 + out * (0.16 * Math.sin(2 * a + 0.8 + 0.2 * Math.sin(t * 0.31)) + 0.07 * Math.sin(5 * a + t * 0.23))); this.at.setXYZ(r * n + i, Math.sin(a) * R, y + 0.011 * out * (1 + Math.sin(7 * a + 0.6)) + 0.007 * out * Math.sin(3 * a - t * 1.1), Math.cos(a) * R); }
    this.at.needsUpdate = true; this.mesh.geometry.computeVertexNormals();
  }
  drop() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); }
}
