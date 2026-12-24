// Thrown fire and water: a body in flight that still hangs on the fist, what is left of it once it has struck, and the burst round whoever it strikes. Shapes from tools/blender/fx, colours from looks.ts.
import * as THREE from 'three';
import { Flip } from './flip';
import { FIRE } from './fx.fire.data';
import { FIRE_BURST } from './fx.fire_burst.data';
import { FIRE_TRAIL } from './fx.fire_trail.data';
import { WATER } from './fx.water.data';
import { WATER_BURST } from './fx.water_burst.data';
import { WATER_TRAIL } from './fx.water_trail.data';
import { WATER_WRAP } from './fx.water_wrap.data';
import * as L from './looks';
import { U } from '../render/ink';
type V3 = [number, number, number]; type Kind = 'fire' | 'water';
interface Shot { o: THREE.Vector3; p: THREE.Vector3; v: THREE.Vector3; t: number; kind: string; mine: boolean; sd: number }
interface Hit { kind: Kind; p: THREE.Vector3; o: THREE.Vector3; d: V3; t: number; man: boolean; mine: boolean; sd: number }
/** drawings a second */ const RATE = 14;
/** size of the thrown body; where its head ends and how long it is, as sculpted; how far it is drawn out at most, in metres */
const BODY = { fire: { s: 0.95, head: 0.75, len: 2.45, far: 5 }, water: { s: 0.95, head: 0.75, len: 2.45, far: 5 } };
const COOL = [0, 0, 0.06, 0.18, 0.34, 0.48, 0.6];
export class Breath {
  /** a burst stands behind somebody: the sea has to be painted first */ backed = false; /** the two hands of whoever plays; the one further along the throw holds the end of it */ hands: THREE.Object3D[] = [];
  private hits: Hit[] = []; private f: Record<Kind, { go: Flip; trail: Flip; back: Flip; front: Flip; wrap?: Flip }>;
  constructor(g: THREE.Group) {
    const fire = { frag: L.FIRE, halo: L.FIRE_HALO, wide: 0.15 }, F = { go: new Flip(g, FIRE, { ...fire, bend: L.TRAIL }, 4), trail: new Flip(g, FIRE_TRAIL, { ...fire, bend: L.TRAIL, back: 0.6 }, 3), back: new Flip(g, FIRE_BURST, { ...fire, behind: true }, 2), front: new Flip(g, FIRE_BURST, fire, 3) };
    const water = { frag: L.WATER, clear: true };
    this.f = { fire: F, water: { go: new Flip(g, WATER, { ...water, bend: L.TRAIL }, 4), trail: new Flip(g, WATER_TRAIL, { ...water, bend: L.TRAIL, back: 0.6 }, 3), back: new Flip(g, WATER_BURST, { ...water, behind: true }, 2), front: new Flip(g, WATER_BURST, water, 3), wrap: new Flip(g, WATER_WRAP, water, 2) } };
  }
  /** Draws a body from `nose` back along d to the hand, led to where the fist is now. */
  private reach(F: Flip, k: number, nose: THREE.Vector3, d: V3, len: number, size: number, head: number, whole: number, mine: boolean, roll: number, cool: number) {
    const st = Math.max(0.1, (len / size - head) / (whole - head)); let bx = 0, by = 0, bz = 0;
    if (mine && this.hands.length) { let best = -1e9; for (const h of this.hands) { V.setFromMatrixPosition(h.matrixWorld); const q = V.x * d[0] + V.y * d[1] + V.z * d[2]; if (q > best) { best = q; W.copy(V); } } W.x += d[0] * 0.07 - nose.x + d[0] * len; W.y += d[1] * 0.07 - nose.y + d[1] * len; W.z += d[2] * 0.07 - nose.z + d[2] * len; if (W.length() < 0.8) { // into the axes of the drawing
      const l = Math.hypot(d[0], d[2]) || 1, X = [d[2] / l, 0, -d[0] / l], Y = [d[1] * X[2], d[2] * X[0] - d[0] * X[2], -d[1] * X[0]], x = W.x * X[0] + W.z * X[2], y = W.x * Y[0] + W.y * Y[1] + W.z * Y[2], c = Math.cos(roll), s = Math.sin(roll); bx = (x * c + y * s) / size; by = (y * c - x * s) / size; bz = (W.x * d[0] + W.y * d[1] + W.z * d[2]) / size; } }
    /* looked at along the throw only its thin tail faces the eye: fewer strokes on it and more heat, as if the heart shone through */ W.copy(U.uCam.value).sub(nose).normalize(); const on = Math.min(1, Math.max(0, (-W.dot(D.set(...d)) - 0.6) / 0.35));
    F.put(k, nose.x, nose.y, nose.z, d[0], d[1], d[2], size, { roll, a: [cool - 0.4 * on, 1 - 0.7 * on, st, head], b: [bx, by, bz, whole - head] });
  }
  begin(dt: number) { for (const k of KINDS) for (const f of Object.values(this.f[k])) f.begin(); this.backed = false;
    for (let i = this.hits.length - 1; i >= 0; i--) { const h = this.hits[i], F = this.f[h.kind], k = Math.floor((h.t += dt) * RATE); if (k > 6) { this.hits.splice(i, 1); continue; }
      const far = 1.1 * (k / RATE); /* it is carried on a little */ if (k < 6 && h.p.distanceTo(h.o) > 0.5) { C.copy(h.p).addScaledVector(D.set(...h.d), h.man ? 0.10 : 0); this.reach(F.trail, k, C, h.d, C.distanceTo(h.o), 0.95, 0.02, 2.45, h.mine && k < 3, h.sd * 6.28, [0, 0, 0.08, 0.25, 0.42, 0.6][k]); }
      if (h.man) { F.back.put(k, h.p.x + h.d[0] * (0.16 + far), h.p.y + 0.22, h.p.z + h.d[2] * (0.16 + far), h.d[0], h.d[1] * 0.3, h.d[2], 0.95, { roll: (h.sd - 0.5) * 0.5, a: [COOL[k], 1, 1, 1] }); this.backed = true; if (F.wrap && k < 6) F.wrap.put(k, h.p.x + h.d[0] * (0.45 + far), h.p.y + 0.12, h.p.z + h.d[2] * (0.45 + far), h.d[0], 0, h.d[2], 1); }
      else F.front.put(k, h.p.x - h.d[0] * 0.2, h.p.y + 0.15, h.p.z - h.d[2] * 0.2, -h.d[0], 0.1, -h.d[2], 0.85, { roll: (h.sd - 0.5) * 0.5, a: [COOL[k], 1, 1, 1] }); } }
  /** One that is still flying. d is the line from the hand to it. */
  thrown(b: Shot, d: V3) { const k = b.kind as Kind, B = BODY[k]; C.copy(b.p).addScaledVector(D.set(...d), 0.18); const full = C.distanceTo(b.o), len = Math.min(full, B.far), size = Math.min(B.s, Math.max(0.42, len / (B.head + 0.55 * (B.len - B.head)))) /* a short throw is a small one, not a squashed one */; this.reach(this.f[k].go, Math.floor(b.t * RATE), C, d, len, size, B.head, B.len, b.mine && full <= B.far, b.sd * 6.28, 0); }
  /** It has struck something at b.p: `man` if that was somebody. */
  breaks(b: Shot, d: V3, man: boolean) { if (this.hits.length > 4) this.hits.shift(); this.hits.push({ kind: b.kind as Kind, p: b.p.clone(), o: b.p.distanceTo(b.o) > BODY[b.kind as Kind].far ? b.p.clone().addScaledVector(D.set(...d), -BODY[b.kind as Kind].far) : b.o.clone(), d, t: 0, man, mine: b.mine, sd: b.sd }); }
  end() { for (const k of KINDS) for (const f of Object.values(this.f[k])) f.end(); }
}
const KINDS: Kind[] = ['fire', 'water'], V = new THREE.Vector3(), W = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3();
