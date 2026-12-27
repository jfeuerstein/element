// The drawings in the notebook. The game makes them itself while the page is open: people and animals stand for it on a bare sheet and are cut out of it, places are looked at from where a painter would sit. Nothing is stored in the save and nothing is loaded.
import * as THREE from 'three';
import { CREW, NPCS, PLAYER } from '../data/cast';
import { beast, animBeast, type Beast } from '../models/animals';
import { animate, growing, type Rig, unmake } from '../models/people';
import { RNG } from '../core/math';
import { aim, trueAt } from '../core/origin';
import { outside } from '../world/layout';
import { footing, lifted, wash } from '../ui/brush';
import type { World } from './world';

/** From where a place is painted: the eye, what it looks at, how wide, and at what hour. */
export const VIEWS: Record<string, [ex: number, ey: number, ez: number, lx: number, ly: number, lz: number, fov: number, hour: number]> = {
  tower: [-205.5, 9, 219, -181, 25, 262, 44, 17.5],
  cranes: [-106.4, 10.1, 324.9, -84, 11.5, 366, 44, 16.4],
  bell: [36.1, 6.8, 433.5, 18, 5, 404, 44, 17.2],
  pole: [84, 6, 274, 97, 9, 300, 42, 9.6],
  rock: [196.8, 5.8, 388.6, 213, 6.5, 420, 42, 16.8],
  stub: [185.3, 6.8, 528.7, 151, 11.5, 548, 44, 9.2],
  warship: [-398, 14, 318, -446, 12, 400, 42, 9.6],
  ribs: [-555.6, 5, 435.1, -528, 4.6, 420, 46, 17.6],
  mound: [-520, 33, 262, -519, 27.5, 292, 42, 16.2],
  banyan: [-304.3, 63.3, 23.2, -352, 72, 50, 40, 9],
  wheel: [-216.3, 6, 163.1, -240, 4.8, 176, 48, 9.2],
  flag: [-202.4, 13.2, 108.9, -228, 15, 124, 44, 9.4],
  keep: [10.5, 40.6, -217.1, -12, 46.5, -262, 40, 16.4],
  bridge: [47, 25, -172, 46, 34, -246, 56, 15.4],
  falls: [76, 36, -418, 71, 40.5, -480, 46, 16],
  pagoda: [432, 20, 44, 397, 23.5, 10, 44, 16.6],
  oldgran: [462, 23.5, -70, 446, 26, -52, 54, 14.5],
  listener: [460, 27, 84, 474, 29.4, 92, 44, 16],
  barn: [427.1, 39.3, -411.7, 440, 38.4, -388, 46, 13.2],
  kiln: [378.7, 44.5, -361.8, 411, 43, -380, 40, 13.6],
  needle: [287, 52, -318, 300, 56, -299, 52, 16],
  harp: [-370, 147, -364, -396, 149.5, -396, 46, 18.1],
  landing: [-427, 150, -330, -414, 146.5, -347, 46, 9.4],
  pine: [-379, 146.4, -373, -393, 148.6, -389, 34, 9.6],
};
/** A drawing somebody has asked for: who:id, face:id, beast:kind or at:landmark. */
interface Ask { key: string; to: HTMLCanvasElement }
/** Where the figure is put to be drawn: beside whoever is played, or its shade falls outside the picture of the sun. */
type Shot = { eye: THREE.Vector3; at: THREE.Vector3; fov: number };
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/** Milliseconds of a frame that may go into it. */ const SLICE = 5;

/** Ochre, sea, sage, rose, slate: the colour and its place on the wheel. */ const POOLS: [string, number][] = [['#dba64c', 0.105], ['#6fa9b8', 0.535], ['#8fae74', 0.255], ['#cf7f6c', 0.03], ['#8f8bb4', 0.68]];

export class Sketcher {
  private done = new Map<string, HTMLCanvasElement>(); private asks: Ask[] = [];
  private grow: { id: string; g: Generator<void, Rig> } | null = null;
  /** the sheet behind a figure: once white and once black, and from the difference one knows what is figure */
  private sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { c: { value: 0 } }, vertexShader: 'void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float c; void main(){ gl_FragColor = vec4(vec3(c),0.); }' }));
  constructor(private g: { w: World }) { this.sheet.frustumCulled = false; }
  /** Puts the drawing into this canvas, now if it exists already, else as soon as it is made. */
  want(key: string, to: HTMLCanvasElement) { const d = this.done.get(key); if (d) { this.set(to, d); return; } if (key.startsWith('who')) this.asks.unshift({ key, to }); else this.asks.push({ key, to }); }
  private get w() { return this.g.w; }
  private set(to: HTMLCanvasElement, d: HTMLCanvasElement) { to.width = d.width; to.height = d.height; to.getContext('2d')!.drawImage(d, 0, 0); to.classList.add('in'); }
  private keep(key: string, d: HTMLCanvasElement) { this.done.set(key, d); for (const a of this.asks) if (a.key === key) this.set(a.to, d); this.asks = this.asks.filter(a => a.key !== key); }
  /** One small step in a frame, before the frame draws its own picture over it. */
  step(at: THREE.Vector3) {
    this.asks = this.asks.filter(a => a.to.isConnected); const a = this.asks[0]; if (!a) { this.grow = null; return; }
    const [kind, id] = a.key.split(':'), t0 = performance.now();
    if (kind === 'at') { const q = VIEWS[id]; if (!q) { this.asks.shift(); return; } if (outside(at.x, at.z) > 0) { /* the land it shows is not there: only what lies round the player is */ this.asks.shift(); a.to.classList.add('far'); return; } this.keep(a.key, this.place(q)); return; }
    if (kind === 'beast') { const b = beast(id); this.stand(b.root, at, () => { for (let i = 0; i < 20; i++) animBeast(b, 3 + i / 30, 0, 0.4); }, r => { this.keep(a.key, this.lay(this.cut(r, this.round(b), 720, 540), id, 'beast')); }); b.root.removeFromParent(); return; }
    if (this.grow?.id !== id) { const L = id === 'player' ? { id, ...PLAYER } : [...CREW, ...NPCS].find(n => n.id === id)?.look; if (!L) { this.asks = this.asks.filter(q => q !== a); return; } this.grow = { id, g: growing(L as any) }; }
    do { const n = this.grow.g.next(); if (!n.done) continue; const r = n.value; this.grow = null; r.u.uShade.value = 1;
      this.stand(r.root, at, () => { for (let i = 0; i < 40; i++) animate(r, { mode: 'idle' }, 2 + i / 30, 1 / 30); }, root => { const top = r.head.getWorldPosition(V(0, 0, 0)).y - root.position.y; this.keep('who:' + id, this.lay(this.cut(root, this.whole(root, top), 640, 900), id, 'who', r.look.coat)); this.keep('face:' + id, this.lay(this.cut(root, this.bust(root, top), 256, 256), id, 'face', r.look.coat)); });
      unmake(r); return; } while (performance.now() - t0 < SLICE);
  }
  // ── how each is looked at
  private whole(o: THREE.Object3D, head: number): Shot { const h = Math.max(1.2, head + 0.36), m = h * 0.49, p = o.position; return { eye: V(p.x + 2.6, p.y + m + 0.18, p.z + 6), at: V(p.x, p.y + m, p.z), fov: (Math.atan((h * 0.55) / 6.54) * 360) / Math.PI }; }
  private bust(o: THREE.Object3D, head: number): Shot { const p = o.position, y = p.y + head + 0.03; return { eye: V(p.x - 1.35, y + 0.05, p.z + 3.4), at: V(p.x, y, p.z), fov: 10.4 }; }
  private round(b: Beast): Shot { b.root.updateMatrixWorld(true); const q = new THREE.Box3().setFromObject(b.root), c = trueAt(q.getCenter(V(0, 0, 0))), s = q.getSize(V(0, 0, 0)), r = Math.max(s.y * 0.62, Math.hypot(s.x, s.z) * 0.44, 0.2); return { eye: V(c.x + r * 4.4, c.y + r * 1.3, c.z + r * 4.8), at: c, fov: (Math.atan(1.06 / 6.6) * 360) / Math.PI }; }
  /** Everything else steps aside, the figure is lit as on a clear morning, and afterwards all is as it was. */
  private stand(root: THREE.Object3D, at: THREE.Vector3, pose: () => void, take: (root: THREE.Object3D) => void) { const w = this.w; root.position.copy(at); root.rotation.set(0, 0, 0); w.alone(root, 9.2, pose, () => take(root)); }
  /** The figure without the sheet. */
  private cut(root: THREE.Object3D, s: Shot, W: number, H: number) {
    const w = this.w, m = this.sheet, shots = [0.9, 0].map(c => { (m.material as THREE.ShaderMaterial).uniforms.c.value = c; const far = s.eye.distanceTo(s.at) + 6; m.position.copy(s.eye).lerp(s.at, far / s.eye.distanceTo(s.at)); aim(m, s.eye); m.scale.setScalar(far * 3); w.sc.add(m); w.shoot(s.eye, s.at, s.fov); m.removeFromParent(); return this.grab(W, H); });
    const [a, b] = shots.map(c => c.getContext('2d')!.getImageData(0, 0, W, H)), A = a.data, B = b.data; let hi = 1; for (let i = 0; i < 40; i++) hi = Math.max(hi, A[i * 4 + 1] - B[i * 4 + 1]);
    for (let i = 0; i < A.length; i += 4) { const k = Math.min(1, Math.max(0, 1.05 - (1.1 * (A[i + 1] - B[i + 1])) / hi)); for (let j = 0; j < 3; j++) A[i + j] = k > 0.02 ? Math.min(255, B[i + j] / k) : 0; A[i + 3] = k * 255; }
    shots[0].getContext('2d')!.putImageData(a, 0, 0); return shots[0];
  }
  /** What the big canvas shows, its middle, at this size. */
  private grab(W: number, H: number) { const c = canvas(W, H), g = c.getContext('2d', { willReadFrequently: true })!, q = this.w.r.domElement, k = Math.min(q.width / W, q.height / H); g.imageSmoothingQuality = 'high'; g.drawImage(q, (q.width - W * k) / 2, (q.height - H * k) / 2, W * k, H * k, 0, 0, W, H); return c; }
  private place(q: (typeof VIEWS)[string]) { const w = this.w; w.glimpse(V(q[0], q[1], q[2]), V(q[3], q[4], q[5]), q[6], q[7]); return lifted(this.grab(900, 560), new RNG(Math.round(q[0] * 7 + q[2]))); }
  /** A pool of colour behind the figure, never the colour of its own coat, and the figure on top. */
  private lay(fig: HTMLCanvasElement, id: string, kind: 'who' | 'face' | 'beast', coat = 0x808080) {
    const W = fig.width, H = fig.height, c = canvas(W, H), g = c.getContext('2d')!, R = new RNG([...id].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 9973, 7)), h = new THREE.Color(coat).getHSL({ h: 0, s: 0, l: 0 }).h, off = (q: number) => Math.abs(((q - h + 1.5) % 1) - 0.5) + R.next() * 0.16, col = kind === 'beast' ? POOLS[R.next() * POOLS.length | 0] : [...POOLS].sort((a, b) => off(b[1]) - off(a[1]))[0];
    if (kind === 'who') { wash(g, W * 0.5, H * 0.43, W * 0.33, H * 0.3, col[0], R); footing(g, W * 0.5, H * 0.945, W * 0.5, R); } else if (kind === 'face') wash(g, W * 0.5, H * 0.54, W * 0.36, H * 0.35, col[0], R, 1.15); else { wash(g, W * 0.5, H * 0.52, W * 0.36, H * 0.31, col[0], R); footing(g, W * 0.5, H * 0.8, W * 0.5, R); }
    if (kind === 'face') { /* the shoulders run out into the wet paper */ const f = fig.getContext('2d')!, m = f.createLinearGradient(0, H * 0.74, 0, H * 0.97); m.addColorStop(0, '#000'); m.addColorStop(1, '#0000'); f.globalCompositeOperation = 'destination-in'; f.fillStyle = m; f.fillRect(0, 0, W, H); /* and so does a hat or a sleeve too wide for the page */ const q = f.createLinearGradient(0, 0, W, 0); for (const [x, c] of [[0, '#0000'], [0.09, '#000'], [0.91, '#000'], [1, '#0000']] as const) q.addColorStop(x, c); f.fillStyle = q; f.fillRect(0, 0, W, H); f.globalCompositeOperation = 'source-over'; } g.drawImage(fig, 0, 0); return c;
  }
}
