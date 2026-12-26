// What floats in the Sixth: a dozen boats at their berths, a boom before the weir, and three under sail that go round all day and draw a wake. Seen from the landing under the bell the basin is as wide as a square in a town, and like one it needs somebody in it. Where the four wait that the second stroke wakes (play/downriver.ts, x 59 to 81, z 45 to 55) nothing lies and nobody sails.
import * as THREE from 'three';
import type { Kit } from '../../../models/kit';
import { Geo } from '../../../models/geo';
import { inkMat } from '../../../render/ink';
import type { Here } from '../../../world/contract';
import type { Mover } from '../../../world/movers';
import type { Get } from './breadwater';
import { PACE } from './folk';
import { TINT } from './lay';
import { FRAMES } from './plan';
type P3 = [number, number, number];
const F = FRAMES[5], PI = Math.PI, WOOD = 0x5e4a3a, ROPE = 0xb39a6c, wood = { dyn: true, surf: 'wood' } as const;
/** Kind, place in the frame of the Sixth, which way it lies, what is in it. */
type Craft = 'barge' | 'pontoon' | 'tub' | 'sampan';
const LOW: Record<Craft, number> = { barge: 0.9, pontoon: 0.6, tub: 0.3, sampan: 0.34 }, SIZE: Record<Craft, [w: number, h: number, l: number, y: number, z: number]> = { barge: [3.9, 1.65, 15.4, -0.9, -0.6], pontoon: [2.6, 0.9, 7.6, -0.45, 0], tub: [1.5, 0.62, 1.6, -0.3, 0], sampan: [1.7, 0.62, 5.2, -0.3, 0] };
const BERTHS: [kind: Craft, x: number, z: number, ry: number, load: number][] = [
  /* side by side before the wall to the Fifth, with planks from one to the next: they wait for the lock, and have waited since yesterday */ ['barge', 1.5, 60.6, 0.02, 1], ['barge', 6.4, 60.2, -0.02, 2], ['barge', 11.5, 60.9, 0.03, 3], ['barge', 16.4, 60.3, PI, 1], ['barge', 25.6, 60.8, 0.04, 2], ['sampan', 30, 63.4, 0.2, 0],
  /* left: whoever comes home ties up where there is room */ ['barge', -137.3, 34, 0.03, 2], ['sampan', -138.3, 47.4, -0.06, 1], ['sampan', -136.2, 48.6, 0.14, 0], ['pontoon', -137.6, 57.6, 0.02, 3], ['sampan', -138.5, 22.6, 0.05, 4],
  /* right: in one line, a length of rope between them */ ['pontoon', 137.6, -34, 0, 1], ['pontoon', 137.6, -45, 0, 1], ['pontoon', 137.6, -56, 0, 1], ['sampan', 138.4, 32, PI, 4], ['sampan', 138.4, 39, PI, 4], ['sampan', 138.4, 46, PI, 0],
  /* and one who lies at anchor in the middle and fishes */ ['sampan', 24, -44, 0.9, 5] ];
function craft(k: Kit, kind: Craft, load: number, n: number) {
  const g = k.g; k.part(kind, 0, kind === 'sampan' ? -0.34 : 0, 0, 0, kind === 'sampan' ? 1.12 : 1, kind === 'tub' || kind === 'sampan' ? [] : TINT); const y = kind === 'barge' ? 0.62 : kind === 'pontoon' ? 0.42 : 0.05, w = SIZE[kind][0] * 0.32;
  if (load === 1) for (let i = 0; i < (kind === 'sampan' ? 2 : 5); i++) k.part('sackL', ((i % 2) - 0.5) * w * 1.6, y + (i === 4 ? 0.5 : 0), -2.2 + i * 0.95 + (kind === 'sampan' ? 1.6 : 0), i * 1.7, 1, [0xd8c8a0]);
  if (load === 2) { /* a cover over what must not get wet, and two ropes across it */ for (let i = 0; i < 3; i++) { const z = -3.6 + i * 2.1; g.quad([-w * 1.25, y, z], [-w * 1.25, y, z + 2.1], [0, y + 1.15, z + 2.1], [0, y + 1.15, z], [0x8f8c78, 0x9a9682, 0x87846f][i]); g.quad([w * 1.25, y, z + 2.1], [w * 1.25, y, z], [0, y + 1.15, z], [0, y + 1.15, z + 2.1], [0x7f7c6a, 0x8a8672, 0x787563][i]); for (const s of [-1, 1]) g.beam([s * w * 1.27, y, z + 1], [0, y + 1.18, z + 1], 0.05, ROPE); } g.tri([-w * 1.25, y, -3.6], [0, y + 1.15, -3.6], [w * 1.25, y, -3.6], 0x5f5c4e); g.tri([w * 1.25, y, 2.7], [0, y + 1.15, 2.7], [-w * 1.25, y, 2.7], 0x5f5c4e); }
  if (load === 3) for (let i = 0; i < 9; i++) g.beam([-w + (i % 5) * w * 0.5 + (i > 4 ? w * 0.25 : 0), y + 0.14 + (i > 4 ? 0.26 : 0), -3.1], [-w + (i % 5) * w * 0.5 + (i > 4 ? w * 0.25 : 0), y + 0.14 + (i > 4 ? 0.26 : 0), 2.6 + 0.3 * (i % 3)], 0.27, [0xa58560, 0x977852, 0xb08f68][i % 3]);
  if (load === 4) k.part('boatroof', 0, -0.34, 0, 0, 1.12, []); if (load === 5) { g.beam([0.3, 0.45, 1.6], [1.3, 2.6, 4.2], 0.04, 0xa88d5c); g.beam([1.3, 2.6, 4.2], [1.32, -0.1, 4.25], 0.012, 0xe9e2cd); }
  if (kind === 'barge') { /* the mast lies down: it has bridges before it */ g.beam([0.9 * (n % 2 ? 1 : -1), y + 0.9, -5.6], [0.7 * (n % 2 ? 1 : -1), y + 1.35, 5.2], 0.13, WOOD); const [a, b] = [0, 5.7]; g.box(1.9, 1.35, 1.7, 0x7a6248, a, y - 0.1, b); g.push(a, y + 1.25, b); for (let i = 0; i < 5; i++) g.box(0.46, 0.07, 2.1, [0x57504a, 0x4f4843, 0x5f574f][i % 3], -0.92 + i * 0.46, 0.14 - 0.03 * (i - 2) ** 2, 0); g.pop(); }
}
/** All of them in one piece that goes up and down with the water. It is built round the middle of the basin, with the water at 0. */
function berths(k: Kit) {
  const g = k.g; BERTHS.forEach(([kind, x, z, ry, load], n) => { for (const q of [g, k.lit, k.cloth]) q.push(x, 0, z, ry); craft(k, kind, load, n); for (const q of [g, k.lit, k.cloth]) q.pop(); const [w, h, l, y, dz] = SIZE[kind]; k.col(w, h, l, x + Math.sin(ry) * dz, y, z + Math.cos(ry) * dz, wood, ry); });
  for (const [a, b, z] of [[3.2, 4.7, 58.2], [8.1, 9.7, 62], [13.2, 14.7, 57.4]]) { g.box(b - a + 1.4, 0.07, 0.42, 0xb08f68, (a + b) / 2, 0.8, z, 1); k.col(b - a + 1.4, 0.1, 0.42, (a + b) / 2, 0.77, z, wood); }
  // the boom: logs end to end before the weir, chained to one another, every fourth with a white post
  for (let i = 0; i < 26; i++) { const t = i / 26, x = -128 + i * 4.5, z = 59 - 3.2 * Math.sin(t * PI) + 0.25 * (i % 2), a = PI / 2 + 0.05 * Math.sin(i * 2.1); g.push(x, 0.03, z, a); g.beam([0, 0, -2.05], [0, 0.02, 2.05], 0.42, [0x7a6248, 0x6c563f, 0x86694a][i % 3]); for (const s of [-1.9, 1.9]) g.box(0.46, 0.46, 0.12, 0x4a4644, 0, -0.23, s); if (i % 4 === 1) { g.box(0.12, 1.1, 0.12, 0xf2ecda, 0, 0.1, 0); g.box(0.14, 0.2, 0.14, 0x8e3a2a, 0, 1.0, 0); } g.pop(); k.col(4.2, 0.5, 0.44, x, -0.26, z, wood, a - PI / 2); }
}
/** A sampan with a mat for a sail, wide above and narrow below, on five battens; the last strip of it is of another colour, and by that one knows whose it is. */
function sailer(k: Kit, n: number) {
  const g = k.g, c = [0xd9c49a, 0xe6dcc2, 0xc9a878][n], tip = [0x9a4a38, 0x3f6a80, 0x6b7a48][n]; k.part('sampan', 0, -0.4, 0, 0, 1.4, []); g.beam([0, 0.1, -0.7], [0.06, 6.1, -0.35], 0.13, WOOD); g.beam([0, 0.5, 3.3], [0.12, 0.2, 4.6], 0.09, 0x8a6a49); g.box(0.09, 0.7, 0.5, 0x8a6a49, 0.12, -0.45, 4.6);
  /* the sail stands across, a little to one side, full of wind */ const at = (r: number, s: number): P3 => { const y = 1.15 + r * 0.92, w = 1.25 + r * 0.2, b = 0.42 * Math.sin((r / 5) * PI * 0.8 + 0.3) * (1 - s * s); return [s * w * 0.96 + 0.3 + r * 0.06, y + (s > 0 ? 0.1 * r : 0), -0.55 - b - s * 0.42]; };
  for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) { const s = -1 + i / 2, q = [at(r, s), at(r, s + 0.5), at(r + 1, s + 0.5), at(r + 1, s)], t = r === 4 ? tip : c; g.quad(q[0], q[1], q[2], q[3], t); g.quad(q[1], q[0], q[3], q[2], t); } for (let r = 0; r < 6; r++) for (let i = 0; i < 4; i++) g.beam(at(r, -1 + i / 2), at(r, -0.5 + i / 2), 0.06, 0x8a6a49);
  k.part('basket', 0.1, 0.02, 1.2, n, 1, [ROPE]); k.part('sackL', -0.1, 0.02, 2.0, 1, 0.9, [0xd8c8a0]); /* whoever steers sits in the stern, with a wide hat: from the quay nobody sees more of him */ k.col(2.1, 0.75, 6.4, 0, -0.42, 0, wood);
}
/** Round and round: below the bridges, above them, and between the left bridge and the Lily. Closed ways through these points. */
const ROUTES: [number, number][][] = [
  [[-116, 40], [-84, 34], [-48, 38], [-8, 38], [24, 36], [33, 40.5], [22, 45.5], [-30, 48], [-76, 48], [-108, 50]], [[116, -18], [70, -8], [24, -12], [-8, -34], [-56, -46], [-104, -52], [-112, -60], [-64, -60], [0, -58], [56, -56], [104, -40]], [[-66, 16], [-88, 6], [-114, -6], [-122, 6], [-112, 22], [-84, 26]] ];
interface Way { x: Float32Array; z: Float32Array; n: number }
/** The way as places one metre apart, smooth through all its points. */
function smoothly(P: [number, number][]): Way { const c = new THREE.CatmullRomCurve3(P.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal'), n = Math.round(c.getLength()), s = c.getSpacedPoints(n); return { x: Float32Array.from(s, p => p.x), z: Float32Array.from(s, p => p.z), n }; }
const at = (w: Way, s: number): [number, number] => { const q = ((s % w.n) + w.n) % w.n, i = Math.floor(q), t = q - i, j = (i + 1) % w.n; return [w.x[i] + (w.x[j] - w.x[i]) * t, w.z[i] + (w.z[j] - w.z[i]) * t]; };
const names = { berths: 'at berth', sail: (i: number) => 'under sail ' + i };
export function boats(kit: Get) { const make = (id: string, f: (k: Kit) => void) => { const k = kit(id); k.loose = true; k.at(0, 0, 0, 0); k.asOne(() => f(k)); }; make(names.berths, berths); for (let i = 0; i < ROUTES.length; i++) make(names.sail(i), k => sailer(k, i)); }

/** How long a fleck of the wake lives, and how many there are behind a boat, on both sides together. */ const LAST = 13, MANY = 34, /** metres from one pair to the next */ GAP = 1.35;
export class Boats {
  t = 0; still: Mover; private go: { m: Mover; w: Way; s: number; v: number; next: number; k: number }[]; private wake: THREE.InstancedMesh | null = null; private flecks: { x: number; z: number; a: number; born: number; s: number }[] = []; private M = new THREE.Matrix4(); private q = new THREE.Quaternion(); private p = new THREE.Vector3(); private sc = new THREE.Vector3(); private e = new THREE.Euler();
  constructor(here: Pick<Here, 'mover'>, show?: (o: THREE.Object3D) => void) {
    this.still = here.mover(names.berths); this.go = ROUTES.map((r, i) => { const w = smoothly(r); return { m: here.mover(names.sail(i)), w, s: w.n * [0.12, 0.42, 0.7][i], v: 0, next: 0, k: 0 }; }); this.flecks = Array.from({ length: MANY * ROUTES.length }, () => ({ x: 0, z: 0, a: 0, born: -99, s: 0 }));
    /* they have been sailing since the morning: whoever comes finds their wake */ this.go.forEach((b, i) => { b.v = 1.7; for (let n = MANY / 2; n > 0; n--) this.drop(b, i, b.s - n * GAP, (-n * GAP) / b.v); });
    if (show) { const g = new Geo(); g.quad([-0.5, 0, 0], [0, 0, 0.3], [0.5, 0, 0], [0, 0, -0.3], 0xe2efec); const m = (this.wake = new THREE.InstancedMesh(g.build(), inkMat({ vertexColors: true, paint: 0, upNormal: true, key: 'wake' }), this.flecks.length)); (m.material as THREE.Material).userData.region = true; m.frustumCulled = false; const [x, z] = F.out(0, 0); m.position.set(x, 0, z); m.count = 0; show(m); }
  }
  /** Two flecks behind the stern of boat `i`, as it was at `s`. */ private drop(b: Boats['go'][0], i: number, s: number, born: number) { const [x, z] = at(b.w, s), [ax, az] = at(b.w, s + 4), a = Math.atan2(ax - x, az - z); for (const e of [-1, 1]) { const f = this.flecks[i * MANY + (b.k++ % MANY)]; f.x = x - Math.sin(a) * 3.2 + Math.cos(a) * e * 0.7; f.z = z - Math.cos(a) * 3.2 - Math.sin(a) * e * 0.7; f.a = a - e * 0.16; f.s = e; f.born = born; } }
  /** For the test: where boat `i` goes, in the frame of the basin. */ route(i: number) { const w = this.go[i].w; return Array.from({ length: w.n }, (_, q) => [w.x[q], w.z[q]] as const); }
  get sails() { return this.go.map(b => b.m); }
  step(y: number, dt: number, who?: { x: number; y: number; z: number }) {
    const t = (this.t += dt), [X, Z] = F.out(0, 0); this.still.to(X, Math.max(y, 119.2) /* at low water the heavy ones sit on the mud */ + 0.014 * Math.sin(t * 0.7), Z, F.ry, 0, 0.0004 * Math.sin(t * 0.5));
    this.go.forEach((b, i) => {
      const [x, z] = at(b.w, b.s), [ax, az] = at(b.w, b.s + 4), a = Math.atan2(ax - x, az - z), [wx, wz] = F.out(x, z), clear = !who || who.y > y + 0.9 || Math.hypot(who.x - (wx + Math.sin(a + F.ry) * 5), who.z - (wz + Math.cos(a + F.ry) * 5)) > 5.5, want = clear ? [1.7, 2.1, 1.3][i] * PACE.now : 0; b.v += Math.max(-dt * 1.1, Math.min(dt * 0.4, want - b.v)); b.s = (b.s + b.v * dt) % b.w.n;
      b.m.to(wx, y + 0.03 * Math.sin(t * 1.1 + i * 2), wz, F.ry + a + PI, 0.012 * Math.sin(t * 1.3 + i), 0.05 * Math.sin(t * 0.8 + i * 1.7) + 0.05);
      if ((b.next -= b.v * dt) < 0) { b.next = GAP; this.drop(b, i, b.s, t); }
    }); this.y = y;
  }
  private y = 123;
  /** The flecks stay where the boat has been, go slowly outwards, grow long and thin, and are gone. */
  look(eye: { x: number; z: number }) { const m = this.wake; if (!m) return; const [ex, ez] = F.into(eye.x, eye.z); let n = 0; if (Math.abs(ex) < 260 && Math.abs(ez) < 260) for (const f of this.flecks) { const u = (this.t - f.born) / LAST; if (u >= 1 || u < 0) continue; const o = 1.1 + 5.2 * u, c = Math.cos(f.a), s = Math.sin(f.a), l = (2.2 + 2.0 * u) * Math.min(1, u * 14), w = 1.5 * (1 - u) ** 0.7, x = f.x + c * f.s * o * 0.8, z = f.z - s * f.s * o * 0.8, C = Math.cos(F.ry), S = Math.sin(F.ry); this.p.set(x * C + z * S, this.y + 0.045, z * C - x * S); this.q.setFromEuler(this.e.set(0, f.a + F.ry - PI / 2, 0)); m.setMatrixAt(n++, this.M.compose(this.p, this.q, this.sc.set(l, 1, w))); } m.count = n; if (n) m.instanceMatrix.needsUpdate = true; }
}
