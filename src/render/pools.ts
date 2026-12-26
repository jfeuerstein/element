import * as THREE from 'three';
import type { GroundData, River } from '../world/contract';
import type { Stream } from '../world/stream';
import type { Terrain } from '../world/terrain';
import { edgeOf, type Held, TILE, tileAt } from '../world/tiles';
import type { Pool, Waters } from '../world/waters';

/** The pieces of water of one place, each at the level it has now: one mesh, whatever stands how high in it. When a level moves only its own points are written and sent again, a few hundred numbers. It is drawn with the delta's water, as a pond. */
export class Pools {
  mesh: THREE.Mesh; private age = -1; private at: THREE.BufferAttribute; /** what is in the water (`Waters.dye`): the fourth number is 1 for none, since that is what a mesh without this attribute gives */ private dye: THREE.BufferAttribute;
  /** One piece at a step. `mid`: the middle its numbers are counted from. */
  static *make(list: Pool[], w: Waters, mat: THREE.Material, mid: { x: number; z: number }): Generator<void, Pools> {
    const pos: number[] = [], ix: number[] = [], part: Pools['part'] = []; for (const p of list) { const nx = Math.max(1, Math.round(p.hw / 4)), nz = Math.max(1, Math.round(p.hd / 4)), from = pos.length / 3, c = Math.cos(p.ry), s = Math.sin(p.ry), y = w.level(p.of); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = ((i / nx) * 2 - 1) * p.hw, v = ((j / nz) * 2 - 1) * p.hd; pos.push(p.x + u * c + v * s - mid.x, y, p.z - u * s + v * c - mid.z); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = from + j * (nx + 1) + i, b = a + nx + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } part.push({ of: p.of, from, n: pos.length / 3 - from, y }); yield; }
    return new Pools(part, pos, ix, w, mat, mid);
  }
  private constructor(private part: { of: string; from: number; n: number; y: number; dye?: readonly number[] }[], pos: number[], ix: number[], private w: Waters, mat: THREE.Material, mid: { x: number; z: number }) {
    const g = new THREE.BufferGeometry(); this.at = new THREE.BufferAttribute(new Float32Array(pos), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.at); this.dye = new THREE.BufferAttribute(new Float32Array((pos.length / 3) * 4).map((_, i) => +(i % 4 === 3)), 4); g.setAttribute('dye', this.dye); g.setAttribute('flow', new THREE.BufferAttribute(new Float32Array(pos.length / 3).fill(0.1), 1)); g.setAttribute('lie', new THREE.BufferAttribute(new Float32Array((pos.length / 3) * 4), 4)); g.setIndex(ix); g.computeBoundingSphere(); g.boundingSphere!.radius += 12; /* room for the water to rise in */ this.mesh = new THREE.Mesh(g, mat); this.mesh.position.set(mid.x, 0, mid.z); this.mesh.renderOrder = 2; this.mesh.name = 'pools'; // its age is not set: a level may have moved while it was built, so the first look asks for all of them
  }
  /** Once a frame: gives back how many bytes it has to send. */
  update(): number { if (this.age === this.w.age) return 0; this.age = this.w.age; let n = 0; const a = this.at.array as Float32Array; for (const p of this.part) { const c = this.w.dyed(p.of); if (c !== p.dye) { p.dye = c; const D = this.dye.array as Float32Array; for (let i = p.from; i < p.from + p.n; i++) for (let q = 0; q < 4; q++) D[i * 4 + q] = c ? c[q] + (q > 2 ? 1 : 0) : q > 2 ? 1 : 0; this.dye.addUpdateRange(p.from * 4, p.n * 4); this.dye.needsUpdate = true; n += p.n * 16; } const y = this.w.level(p.of); if (y === p.y) continue; p.y = y; for (let i = p.from; i < p.from + p.n; i++) a[i * 3 + 1] = y; this.at.addUpdateRange(p.from * 3, p.n * 3); n += p.n * 12; } if (n) this.at.needsUpdate = true; return n; }
  close() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); }
}

/** A river of a sheet as the delta draws its own: water along its line that goes on into the banks, so the ground cuts its edge and not the water. `mine` says of the middle of each stretch whether it is wanted here (it lies on this tile), so two tiles never draw the same stretch. Numbers are counted from `mid`. Null if none of it lies here. */
export function ribbon(r: River, mat: THREE.Material, mid: { x: number; z: number }, mine: (x: number, z: number) => boolean): THREE.Mesh | null {
  const L: number[][] = [], K = 8, pos: number[] = [], lie: number[] = [], ix: number[] = []; r.pts.forEach((p, i) => { const q = r.pts[i + 1] as readonly number[] | undefined, n = q ? Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6)) : 1; for (let k = 0; k < n; k++) L.push(p.map((v, c) => (q ? v + (q[c] - v) * (k / n) : v))); });
  const want = L.map((p, i) => i > 0 && mine((p[0] + L[i - 1][0]) / 2, (p[1] + L[i - 1][1]) / 2)); let far = 0; L.forEach((p, i) => { const at = (o: number) => L[Math.max(0, Math.min(L.length - 1, i + o))], a = at(-1), b = at(1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, c = at(-3), d = at(3), w = p[3] + 3; far += Math.hypot(p[0] - a[0], p[1] - a[1]); if (!want[i] && !want[i + 1]) return;
    const base = pos.length / 3, turn = Math.atan2((p[0] - c[0]) * (d[1] - p[1]) - (p[1] - c[1]) * (d[0] - p[0]), (p[0] - c[0]) * (d[0] - p[0]) + (p[1] - c[1]) * (d[1] - p[1])); for (let k = 0; k <= K; k++) { const s = ((k / K) * 2 - 1) * w; pos.push(p[0] - dz * s - mid.x, p[2], p[1] + dx * s - mid.z); lie.push(s, far, p[3], turn); } if (want[i]) for (let k = 0; k < K; k++) ix.push(base + k, base + k - K - 1, base + k + 1, base + k - K - 1, base + k - K, base + k + 1); });
  if (!ix.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('lie', new THREE.Float32BufferAttribute(lie, 4)); g.setAttribute('flow', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3).fill(1), 1)); g.setIndex(ix); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.position.set(mid.x, 0, mid.z); m.renderOrder = 2; m.name = 'river ' + r.id; return m;
}
/** A lake of a sheet: a round piece of still water that goes on 4 m into the bank, where the ground cuts its edge. */
export function pond(l: GroundData['lakes'][number], mat: THREE.Material, mid: { x: number; z: number }): THREE.Mesh {
  const K = 32, R = Math.max(2, Math.round(l.r / 8)), pos = [l.x - mid.x, l.level, l.z - mid.z], ix: number[] = []; for (let r = 1; r <= R; r++) for (let k = 0; k < K; k++) { const a = (k / K) * Math.PI * 2, d = ((l.r + 4) * r) / R; pos.push(l.x - mid.x + Math.sin(a) * d, l.level, l.z - mid.z + Math.cos(a) * d); const at = 1 + (r - 1) * K, n = (k + 1) % K; if (r === 1) ix.push(0, 1 + k, 1 + n); else ix.push(at - K + k, at + k, at - K + n, at - K + n, at + k, at + n); }
  const g = new THREE.BufferGeometry(), n = pos.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('flow', new THREE.BufferAttribute(new Float32Array(n).fill(0.1), 1)); g.setAttribute('lie', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); g.setIndex(ix); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.position.set(mid.x, 0, mid.z); m.renderOrder = 2; m.name = 'lake ' + l.id; return m;
}
/** The rivers and lakes of all new ground, one piece for each tile: they come and go with it. A lake belongs to the tile its middle lies on. */
export class Rivers {
  private there = new Map<string, THREE.Mesh[]>();
  constructor(private stream: Stream, t: Terrain, private group: THREE.Object3D, private mat: THREE.Material) { t.hear((h, on) => { if (on) this.come(h); else this.go(h.owner); }); }
  private come(h: Held) { const L = this.stream.rivers, P = this.stream.lakes.filter(l => tileAt(l.x) === h.a && tileAt(l.z) === h.b), me = this; if (!L.length && !P.length) return; this.stream.clock.add(h.owner, (function* () { const mid = { x: edgeOf(h.a) + TILE / 2, z: edgeOf(h.b) + TILE / 2 }, out: THREE.Mesh[] = []; me.there.set(h.owner, out); for (const r of L) { const m = ribbon(r, me.mat, mid, (x, z) => tileAt(x) === h.a && tileAt(z) === h.b); if (m) { out.push(m); me.group.add(m); m.updateMatrixWorld(true); } yield; } for (const l of P) { const m = pond(l, me.mat, mid); out.push(m); me.group.add(m); m.updateMatrixWorld(true); yield; } })(), 2, 'river'); }
  private go(owner: string) { for (const m of this.there.get(owner) ?? []) { m.removeFromParent(); m.geometry.dispose(); } this.there.delete(owner); }
}
