// Thrown fire and water: a body in flight that still hangs on the fist, what is left of it once it has struck, and the burst round whoever it strikes. Shapes from tools/blender/fx, colours from looks.ts.
import * as THREE from 'three';
import { trueAt } from '../core/origin';
import { Flip, type FlipPut } from './flip';
import { FIRE } from './fx.fire.data';
import { FIRE_BURST } from './fx.fire_burst.data';
import { FIRE_GROUND } from './fx.fire_ground.data';
import { FIRE_WALL } from './fx.fire_wall.data';
import { FIRE_TRAIL } from './fx.fire_trail.data';
import { WATER } from './fx.water.data';
import { WATER_BURST } from './fx.water_burst.data';
import { WATER_TRAIL } from './fx.water_trail.data';
import { WATER_WRAP } from './fx.water_wrap.data';
import { WATER_GROUND } from './fx.water_ground.data';
import { WATER_RUNS } from './fx.water_runs.data';
import { WATER_WALL } from './fx.water_wall.data';
import * as L from './looks';
import { BURNT, REACH, WET, type Face, type Surface } from '../render/surface';
import { FLARE_U } from '../render/flare';
import { U } from '../render/ink';
type V3 = [number, number, number]; type Kind = 'fire' | 'water';
interface Shot { o: THREE.Vector3; p: THREE.Vector3; v: THREE.Vector3; t: number; kind: string; mine: boolean; sd: number; /** whose hands threw it, if those were not the player's */ hands?: THREE.Object3D[]; /** how big it is drawn, 1 as in earnest */ size?: number; /** the side it swings out to on its way: that of the fist it left */ side?: number }
interface Hit { /** the wall behind them, or the one it struck: `FlipPut.wall` */ wall?: [number, number, number, number]; side: number; size: number; hands?: THREE.Object3D[]; kind: Kind; p: THREE.Vector3; o: THREE.Vector3; d: V3; t: number; man: boolean; mine: boolean; sd: number; /** what it struck, if that was not a person */ f?: Face; /** how much larger its sheet is laid for an eye that is far away */ far: number }
/** drawings a second */ const RATE = 14; /** how far a throw swings out of its straight line, in metres */ const ARC = 0.42;
/** size of the thrown body; where its head ends and how long it is, as sculpted; how far it is drawn out at most, in metres */
const BODY = { fire: { s: 0.95, head: 0.75, len: 2.45, far: 5 }, water: { s: 0.95, head: 0.75, len: 2.45, far: 5 } };
/** how many drawings a burst has, on a person and on anything else */ const LAST = { fire: 7, water: 8 }, FLATS = { fire: 9, water: 8 };
const COOL = [0, 0, 0.06, 0.18, 0.34, 0.48, 0.6, 0.6], /** on a wall: how cool, and how far it has gone to smoke */ FLAT = [0.18, 0.20, 0.24, 0.29, 0.36, 0.46, 0.54, 0.58, 0.6], SOOT = [0, 0, 0, 0, 0, 0.18, 0.42, 0.70, 0.92];
/** The light round fire: up to four at a time, read by the last picture. */
class Glow {
  private n = 0;
  begin() { this.n = 0; }
  put(x: number, y: number, z: number, r: number, k: number) { if (this.n > 3) return; k *= 1 - 0.25 * U.uNight.value; FLARE_U.uFlare.at[this.n].set(x, y, z, r); FLARE_U.uFlareK.value.setComponent(this.n++, k); }
  end() { for (let i = this.n; i < 4; i++) FLARE_U.uFlareK.value.setComponent(i, 0); }
}
export class Breath {
  /** a burst stands behind somebody, or its light does: the sea has to be painted first */ backed = false; /** out in the world the camera stands further off than in a bout, and everything is a size larger */ private big = 1; /** the two hands of whoever plays; the one further along the throw holds the end of it */ hands: THREE.Object3D[] = []; /** both feet of the same, for skating on fire, and what they hang on */ feet: THREE.Object3D[] = []; private wake = { who: null as THREE.Vector3 | null, at: new THREE.Vector3(), d: new THREE.Vector3(), t: 0, on: 0, up: false };
  private hits: Hit[] = []; private glow = new Glow(); private f: Record<Kind, { go: Flip; trail: Flip; back: Flip; wrap?: Flip; wall: Flip; ground: Flip; runs?: Flip }>;
  constructor(g: THREE.Group, private surface: Surface) {
    const on = { line: 0.015, bend: L.HUG, back: -0.12 /* a little nearer than it is, or rough stone comes through it */ }, fire = { frag: L.FIRE, halo: L.FIRE_HALO, wide: 0.13, edge: L.FIRE_EDGE, line: 0.024 }, F = { go: new Flip(g, FIRE, { ...fire, frag: L.FIRE_TAIL, bend: L.TRAIL }, 6), trail: new Flip(g, FIRE_TRAIL, { ...fire, frag: L.FIRE_TAIL, bend: L.TRAIL, back: 0.6 }, 3), back: new Flip(g, FIRE_BURST, { ...fire, behind: true }, 2), wall: new Flip(g, FIRE_WALL, { ...fire, ...on, frag: L.FIRE_FLAT }, 3), ground: new Flip(g, FIRE_GROUND, { ...fire, ...on, frag: L.FIRE_FLAT }, 3) };
    const water = { frag: L.WATER, clear: true };
    this.f = { fire: F, water: { go: new Flip(g, WATER, { ...water, bend: L.TRAIL }, 4), trail: new Flip(g, WATER_TRAIL, { ...water, bend: L.TRAIL, back: 0.6 }, 3), back: new Flip(g, WATER_BURST, { ...water, behind: true }, 2), wall: new Flip(g, WATER_WALL, { ...water, ...on }, 3), ground: new Flip(g, WATER_GROUND, { ...water, ...on }, 3), runs: new Flip(g, WATER_RUNS, { ...water, ...on }, 3), wrap: new Flip(g, WATER_WRAP, water, 2) } };
  }
  /** Draws a body from `nose` back along d to the hand, led to where the fist is now. In between it swings out to `side` and up, so that it is seen past whoever threw it; `off` is how far the nose itself is off its line just now. */
  private reach(F: Flip, k: number, nose: THREE.Vector3, d: V3, len: number, size: number, head: number, whole: number, hold: THREE.Object3D[], roll: number, cool: number, side: number, off = 0) {
    W.copy(U.uCam.at).sub(nose).normalize(); const on = Math.min(1, Math.max(0, (-W.dot(D.set(...d)) - 0.6) / 0.35)); size *= 1 - 0.3 * on; /* seen along the throw, as whoever plays sees nearly all of his own, it is a lump on his own head: there it is slimmer, swings out wider so that its whole way shows, and the eye looks into its heart */
    const st = Math.max(0.1, (len / size - head) / (whole - head)); let bx = 0, by = 0, bz = 0; const l = Math.hypot(d[0], d[2]) || 1, X = [d[2] / l, 0, -d[0] / l], Y = [d[1] * X[2], d[2] * X[0] - d[0] * X[2], -d[1] * X[0]], c = Math.cos(roll), s = Math.sin(roll), bow = Math.min(1, len / 3) * ARC * (1 + 0.9 * on); nose.x += X[0] * side * off; nose.y += off * 0.6; nose.z += X[2] * side * off; const to = () => { const x = W.x * X[0] + W.z * X[2], y = W.x * Y[0] + W.y * Y[1] + W.z * Y[2]; bx = (x * c + y * s) / size; by = (y * c - x * s) / size; bz = (W.x * d[0] + W.y * d[1] + W.z * d[2]) / size; };
    W.set(-X[0] * side * off, -off * 0.6, -X[2] * side * off); to();
    if (hold.length) { let best = -1e9; for (const h of hold) { trueAt(V.setFromMatrixPosition(h.matrixWorld)); const q = V.x * d[0] + V.y * d[1] + V.z * d[2]; if (q > best) { best = q; W.copy(V); } } W.x += d[0] * 0.07 - nose.x + d[0] * len; W.y += d[1] * 0.07 - nose.y + d[1] * len; W.z += d[2] * 0.07 - nose.z + d[2] * len; if (W.length() < 0.95) to(); }
    F.put(k, nose.x, nose.y, nose.z, d[0], d[1], d[2], size, { roll, a: [cool - 0.12 * on, 1 - 0.25 * on, st, head], b: [bx, by, bz, whole - head], c: [(side * bow * c + bow * 0.7 * s) / size, (bow * 0.7 * c - side * bow * s) / size, on, 0] });
  }
  begin(dt: number) { for (const k of KINDS) for (const f of Object.values(this.f[k])) f.begin(); this.glow.begin(); this.backed = false; this.big = U.uFore.value < 0.2 ? 1.2 : 1; this.skims(dt);
    for (let i = this.hits.length - 1; i >= 0; i--) { const h = this.hits[i], F = this.f[h.kind], k = Math.floor((h.t += dt) * RATE); if (h.f && k >= 3) this.run(h, h.f, F); if (k >= (h.f ? FLATS : LAST)[h.kind]) { if (h.f && h.t < 1.5) continue; this.hits.splice(i, 1); continue; }
      const far = 1.1 * (k / RATE); /* it is carried on a little */ if (k < 6 && h.p.distanceTo(h.o) > 0.5) { C.copy(h.p).addScaledVector(D.set(...h.d), h.man ? 0.10 : 0); this.reach(F.trail, k, C, h.d, C.distanceTo(h.o), 0.95 * this.big * h.size, 0.02, 2.45, k < 3 ? this.whose(h) : [], h.sd * 6.28, [0, 0, 0.08, 0.25, 0.42, 0.6][k] + (h.f ? 0.12 : 0), h.side); }
      if (h.kind === 'fire') { const a = [0.72, 0.8, 0.7, 0.52, 0.34, 0.18, 0.07, 0, 0][k]; this.glow.put(h.p.x + h.d[0] * (h.man ? 0.5 + far : -0.3), h.p.y + 0.35, h.p.z + h.d[2] * (h.man ? 0.5 + far : -0.3), (2.35 + 0.14 * k) * this.big, h.f ? a * 0.55 : a); this.backed = true; }
      if (h.man) { F.back.put(k, h.p.x + h.d[0] * (0.16 + far), h.p.y + 0.22, h.p.z + h.d[2] * (0.16 + far), h.d[0], h.d[1] * 0.3, h.d[2], 0.95 * (this.big > 1 ? 1.08 : 1), { roll: (h.sd - 0.5) * 0.5, wall: h.wall, a: [COOL[k], 1, 1, 1] }); this.backed = true; if (F.wrap && k < 6) F.wrap.put(k, h.p.x + h.d[0] * (0.45 + far), h.p.y + 0.12, h.p.z + h.d[2] * (0.45 + far), h.d[0], 0, h.d[2], 1); }
      else if (h.f) (h.f.wall ? F.wall : F.ground).put(k, h.p.x, h.p.y, h.p.z, ...h.f.n, 1.02 * this.big * h.far, this.laid(h.f, 1.02 * this.big * h.far, FLAT[k], SOOT[k])); } }
  /** Whoever skates on fire, or leaps on it (`up`), is pushed along by it, for `on` seconds more. `p` is where they are, and is read again in every tick. */
  skim(p: THREE.Vector3, on = 0.12, up = false) { const w = this.wake; if (w.on <= 0 || w.who !== p) { w.who = p; w.at.copy(p); w.d.set(0, up ? 1 : 0, 0); } w.up = up; w.on = Math.max(w.on, on); }
  /** The same flame as a thrown one, small, off each heel: one long, one short, by turns. */
  private skims(dt: number) { const w = this.wake; w.t += dt; w.on = Math.max(0, w.on - dt); if (!w.who || w.on <= 0) return; V.copy(w.who).sub(w.at); w.at.copy(w.who); const l = V.length(); if (l > 1e-4 && l < 1) w.d.lerp(V.multiplyScalar(1 / l), w.d.lengthSq() ? Math.min(1, dt * 9) : 1).normalize(); if (this.feet.length < 3 || !w.d.lengthSq()) return; const k = Math.floor(w.t * RATE), d: V3 = [w.d.x, w.d.y, w.d.z], big = (w.up ? 1.25 : 1) * Math.min(1, w.on / 0.1);
    for (let i = 0; i < 2; i++) { C.setFromMatrixPosition(this.feet[i].matrixWorld).sub(V.setFromMatrixPosition(this.feet[2].matrixWorld)).add(w.at) /* the frame last drawn is a stride behind at this speed */.addScaledVector(w.d, 0.10); const B = BODY.fire, long = 0.5 + 0.5 * Math.sin((k >> 1) * 1.7 + i * 3.1); this.reach(this.f.fire.go, k + i * 3, C, d, (1.05 + 0.7 * long) * big, (0.34 + 0.05 * long) * big, B.head, B.len, [], i * 2.4, 0, i ? -0.4 : 0.4); }
    this.glow.put(w.at.x - d[0] * 0.5, w.at.y + 0.2 - d[1] * 0.5, w.at.z - d[2] * 0.5, 1.1 * big, 0.42); this.backed = true; }
  /** How a sheet is laid over what it has struck: its up, how it leans, how it is dragged, and the picture of the surface. */
  private laid(f: Face, size: number, cool = 0, soot = 0, up = f.y): FlipPut { const n = f.n, k = f.wall ? 0 : 0.8 / Math.max(0.5, n[1]) /* on a slope what is thrown up goes up, not off at right angles */; return { up, map: f.map, a: [cool, 1, 1, 1], b: [f.x[1] * k, f.y[1] * k, f.t[0], f.t[1]], c: [size, size / (2 * REACH), f.map ? 1 : 0, soot] }; }
  /** Afterwards water runs down a wall, slower than everything else. */
  private run(h: Hit, f: Face, F: { runs?: Flip }) { const n = f.n, k = Math.floor((h.t - 3 / RATE) * 7); if (!F.runs || !f.wall || n[1] < -0.3 || k > 7) return; const l = Math.hypot(1 - n[1] * n[1], n[0] * n[1], n[2] * n[1]) || 1, s = 1.02 * this.big * h.far; F.runs.put(k, h.p.x, h.p.y, h.p.z, ...n, s, { ...this.laid(f, s, 0, 0, [-n[0] * n[1] / l, (1 - n[1] * n[1]) / l, -n[2] * n[1] / l]), b: [0, 0, 0, 0] }); }
  /** One that is still flying. d is the line from the hand to it. */
  thrown(b: Shot, d: V3) { const k = b.kind as Kind, B = BODY[k]; C.copy(b.p).addScaledVector(D.set(...d), 0.18); const full = C.distanceTo(b.o), len = Math.min(full, B.far), u = Math.min(1, full / 2.4), size = Math.min(B.s * this.big * (b.size ?? 1), Math.max(0.42, len / (B.head + 0.55 * (B.len - B.head)))) /* a short throw is a small one, not a squashed one */; this.reach(this.f[k].go, Math.floor(b.t * RATE), C, d, len, size, B.head, B.len, full <= B.far ? this.whose(b) : [], b.sd * 6.28, 0, (b.side ??= this.which(b, d)), 1.1 * u * (1 - u)); if (k === 'fire') { this.glow.put(C.x - d[0] * 0.45 * size, C.y, C.z - d[2] * 0.45 * size, 1.35 * size, 0.62); this.backed = true; } }
  /** The hands it still hangs on. */
  private whose(b: { mine: boolean; hands?: THREE.Object3D[] }) { return b.hands ?? (b.mine ? this.hands : []); }
  /** Which side the fist is on that lets go of it: 1 is left of the throw. */
  private which(b: Shot, d: V3) { const hold = this.whose(b); if (hold.length < 2) return b.sd > 0.5 ? 1 : -1; const at = hold.map(h => { V.setFromMatrixPosition(h.matrixWorld); return V.x * d[0] + V.y * d[1] + V.z * d[2]; }); return at[0] > at[1] ? 1 : -1; }
  /** It has struck something at b.p: `man` if that was somebody. */
  breaks(b: Shot, d: V3, man: boolean, f?: Face, wall?: Hit['wall']) { const far = 1 + 0.28 * Math.min(1, Math.max(0, (b.p.distanceTo(U.uCam.at) - 9) / 11)); if (f) { this.surface.look(f); this.surface.mark(b.kind === 'fire' ? BURNT : WET, f, 1.02 * this.big * far); } if (this.hits.length > 4) this.hits.shift(); this.hits.push({ kind: b.kind as Kind, p: b.p.clone(), o: b.p.distanceTo(b.o) > BODY[b.kind as Kind].far ? b.p.clone().addScaledVector(D.set(...d), -BODY[b.kind as Kind].far) : b.o.clone(), d, t: 0, man, f, wall, far, mine: b.mine, hands: b.hands, size: b.size ?? 1, sd: b.sd, side: (b.side ??= this.which(b, d)) }); }
  end() { for (const k of KINDS) for (const f of Object.values(this.f[k])) f.end(); this.glow.end(); }
}
const KINDS: Kind[] = ['fire', 'water'], V = new THREE.Vector3(), W = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3();
