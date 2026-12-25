import * as THREE from 'three';
import { O } from '../core/origin';

/** A square of ground with some of a thing on it: the ball round them, and where they stand in the list. */
export interface Plot { x: number; y: number; z: number; r: number; at: number; n: number; /** middle of the square of 160 m it lies in */ cx: number; cz: number; /** 0 drawn finely, 1 in between, 2 plainly */ how: number; /** 1 is in the picture, 2 throws a shadow: what is in the lists, and what should be */ on: number; want: number }
/** What a lens sees, a little wider than it is, so that a list made for it still holds while the head turns a few degrees. */
export class Sight {
  private P = Array.from({ length: 5 }, () => new THREE.Vector4()); private W = Array.from({ length: 5 }, () => new THREE.Vector4()); private m = new THREE.Matrix4(); private f = new THREE.Frustum(); x = 0; y = 0; z = 0;
  /** `wide`: how much is added to each side, in radians, and in metres. */ constructor(private wide = 0.12, private room = 3) {}
  set(cam: THREE.Camera) { cam.updateMatrixWorld(); const e = cam.matrixWorld.elements; this.x = e[12] + O.x; this.y = e[13]; this.z = e[14] + O.z; /* the plots are true places, and so is what is asked here */ this.f.setFromProjectionMatrix(this.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, (cam as any).reversedDepth); let k = 0; for (const p of this.f.planes) { const n = p.normal, side = Math.abs(n.x * e[8] + n.y * e[9] + n.z * e[10]) < 0.98; if (side && k < 5) this.P[k++].set(n.x, n.y, n.z, p.constant - n.x * O.x - n.z * O.z); } for (; k < 5; k++) this.P[k].set(0, 0, 0, 1e9); return this; }
  /** The same for the shadow of such a ball, which runs from it away from the sun (`s` looks towards it) down to the sea bed: what throws none into the picture need not be in the shadow map. */
  shaded(x: number, y: number, z: number, r: number, s: THREE.Vector3) { const l = Math.min(260, Math.max(0, y + r + 4) / Math.max(s.y, 0.02)), a = x - s.x * l, b = y - s.y * l, c = z - s.z * l, d = Math.max(Math.hypot(x - this.x, y - this.y, z - this.z), Math.hypot(a - this.x, b - this.y, c - this.z)); let k = 2; for (const p of this.P) { const v = Math.max(p.x * x + p.y * y + p.z * z, p.x * a + p.y * b + p.z * c) + p.w + r; if (v < 0) { if (v < -this.room - d * this.wide) return 0; k = 1; } } return k; }
  /** 0 cannot be seen, 1 nearly, 2 can. */
  sees(x: number, y: number, z: number, r: number) { const d = Math.hypot(x - this.x, y - this.y, z - this.z); let k = 2; for (const p of this.P) { const v = p.x * x + p.y * y + p.z * z + p.w + r; if (v < 0) { if (v < -this.room - d * this.wide) return 0; k = 1; } } return k; }
}
/** Many of one thing that stand still, by squares of ground. Only those that can be seen are handed to the card, in one call: the near ones finely, the rest plainly, for trees one more in between, and a last list for what throws a shadow. */
export class Field {
  near: THREE.InstancedMesh; mid: THREE.InstancedMesh | null; far: THREE.InstancedMesh | null; shade: THREE.InstancedMesh | null; plots: Plot[] = [];
  constructor(private all: Float32Array, plots: Plot[], mat: THREE.Material, dark: THREE.Material | null, private hi: THREE.BufferGeometry, private lo: THREE.BufferGeometry | null, group: THREE.Group, hook: (o: THREE.InstancedMesh) => void, dim = hi, mid?: THREE.BufferGeometry) { this.plots = plots; const n = all.length / 16; const mk = (g: THREE.BufferGeometry) => { const m = new THREE.InstancedMesh(g, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.receiveShadow = true; m.count = 0; m.visible = false; m.matrixAutoUpdate = false; group.add(m); return m; }; this.near = mk(this.hi); this.mid = mid ? mk(mid) : null; this.far = this.lo ? mk(this.lo) : null; this.shade = null; if (dark) { this.shade = mk(dim); this.shade.customDepthMaterial = dark; hook(this.shade); } }
  /** Fills one of them with the plots that belong in it. */
  fill(m: THREE.InstancedMesh, want: (p: Plot) => boolean) { const a = m.instanceMatrix, to = a.array as Float32Array; let n = 0; for (const p of this.plots) if (want(p)) { to.set(this.all.subarray(p.at * 16, (p.at + p.n) * 16), n * 16); n += p.n; } m.count = n; if (n) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 16); a.needsUpdate = true; } return n; }
}
