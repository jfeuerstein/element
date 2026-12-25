// The blow of wind, from the foot that kicks it off to where it is torn apart: shapes from tools/blender/fx/gust.py. It is drawn behind people from every side, so whoever it meets stays whole, and it runs on the clock on the wall: the pause of a blow stops the two of them, not the wind.
import * as THREE from 'three';
import { Flip } from './flip';
import { GUST } from './fx.gust.data';
import { TRAIL } from './looks';
import { trueAt } from '../core/origin';
import { U } from '../render/ink';
import type { Face } from '../render/surface';
type V3 = [number, number, number];
interface Shot { o: THREE.Vector3; p: THREE.Vector3; v: THREE.Vector3; t: number; sd: number; mine: boolean; hands?: THREE.Object3D[] }
interface Pass { p: THREE.Vector3; o: THREE.Vector3; d: V3; t: number; k0: number; size: number; roll: number; hold: THREE.Object3D[]; /** the wall behind them, or the one it struck: `FlipPut.wall` */ wall?: [number, number, number, number] }
/** drawings a second, once it has landed; how fast it slides on within one drawing, metres a second */ const RATE = 22, SLIDE = 4.5;
/** as sculpted: where the brow ends, how long it is in flight, and how far its tail reaches back from the chest in the first drawing after that */ const HEAD = 0.75, LONG = 2.45, TAIL = 2.0;
/** first drawings: on its way, landed, what the foot has cut */ const GO = 0, HIT = 6, HEEL = 11, HITS = 5;
/** uA.x how far torn 0-1. vT: how near the rim, how far behind the leading edge. A deep line at the rim, a white band inside it, a pale body with one hard shade of a cool green-blue under it, and strokes of both along the way it goes. Behind, it thins out in two steps, so the street shows through its tails and never through its brow. */
export const GUST_LOOK = `
float gh(vec3 p){ p = fract(p*vec3(.1031,.1130,.0973)); p += dot(p, p.yxz+33.33); return fract((p.x+p.y)*p.z); } float gn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(gh(i),gh(i+vec3(1.,0.,0.)),f.x),mix(gh(i+vec3(0.,1.,0.)),gh(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(gh(i+vec3(0.,0.,1.)),gh(i+vec3(1.,0.,1.)),f.x),mix(gh(i+vec3(0.,1.,1.)),gh(i+1.),f.x),f.y),f.z); }
vec4 look(){ vec3 n = normalize(vN), e = normalize(vE); if(!gl_FrontFacing) n = -n; float th = vT.x, u = vT.y, w = clamp(fwidth(th)*.8,.01,.08), up = n.y*.75+.35*dot(n, normalize(cross(e, vec3(0.,1.,0.)))), s = gn(vP*vec3(5.2,5.2,.8)), sw = clamp(fwidth(s)*.8,.01,.06);
  vec3 o = mix(vec3(.10,.44,.56), vec3(.36,.82,.88), smoothstep(-.06,.02,up+(s-.5)*.7)); /* one hard shade */ o = mix(o, vec3(.66,1.04,1.06), smoothstep(.59-sw,.59+sw,s)*smoothstep(-.4,-.2,up)); o = mix(o, vec3(.045,.27,.40), .9*smoothstep(.045,.02,abs(s-.40)-.018)*smoothstep(.12,.22,u)*smoothstep(.30,.5,th)); /* the dark stroke along it */
  float b = smoothstep(.36+w,.36-w,th+.10*u); o = mix(o, vec3(1.22,1.36,1.36), max(b, smoothstep(.085,.055,u+(s-.5)*.10))); /* white where it leads and along each rim */
  float a = .96-.20*smoothstep(.46,.52,u+(s-.5)*.5)-.26*smoothstep(.78,.84,u+(s-.5)*.5)-.12*uA.x; return vec4(o*(1.-.40*uNight), a); }`;
export const GUST_EDGE = 'vec4 edge(){ return vec4(.030,.15,.23, 1.); }';
export class Gust {
  private f: Flip; private hits: Pass[] = []; private heels: { x: number; y: number; z: number; dx: number; dz: number; t: number }[] = []; /** hands and feet of whoever plays */ limbs: THREE.Object3D[] = []; /** it stands behind somebody: the sea has to be painted first */ backed = false;
  constructor(g: THREE.Group) { this.f = new Flip(g, GUST, { frag: GUST_LOOK, edge: GUST_EDGE, line: 0.016, clear: true, behind: true, bend: 'if(uC.w > 0.) p.xy *= uC.w; ' + TRAIL }, 5); }
  /** From `nose` back along d to the foot it was kicked off with, wherever that is now. `back`: how far its tail reaches behind `head` as sculpted. */
  private put(k: number, nose: THREE.Vector3, d: V3, from: THREE.Vector3, hold: THREE.Object3D[], size: number, head: number, back: number, roll: number, torn: number, slim = 1, wall?: Pass['wall']) {
    let best = -1e9; W.copy(from); for (const h of hold) { trueAt(V.setFromMatrixPosition(h.matrixWorld)); const q = V.x * d[0] + V.y * d[1] + V.z * d[2]; if (q > best && V.distanceTo(from) < 1.2) { best = q; W.copy(V); } }
    W.sub(nose); const z = (W.x * d[0] + W.y * d[1] + W.z * d[2]) / size, st = Math.max(0.12, (-z - head) / back); /* what is left over beside its line */ W.x -= d[0] * z * size; W.y -= d[1] * z * size; W.z -= d[2] * z * size;
    const l = Math.hypot(d[0], d[2]) || 1, X = [d[2] / l, 0, -d[0] / l], Y = [d[1] * X[2], d[2] * X[0] - d[0] * X[2], -d[1] * X[0]], x = W.x * X[0] + W.z * X[2], y = W.x * Y[0] + W.y * Y[1] + W.z * Y[2], c = Math.cos(roll), s = Math.sin(roll);
    this.f.put(k, nose.x, nose.y, nose.z, d[0], d[1], d[2], size, { roll, wall, a: [torn, 0, st, head], b: [(x * c + y * s) / size, (y * c - x * s) / size, 0, back], c: [0, 0, 0, slim] });
  }
  begin(dt: number) { this.f.begin(); this.backed = false;
    for (let i = this.heels.length - 1; i >= 0; i--) { const h = this.heels[i], k = Math.floor((h.t += dt) * 22); if (k > 1) { this.heels.splice(i, 1); continue; } this.f.put(HEEL + k, h.x, h.y, h.z, h.dx, 0, h.dz, 1, { a: [k * 0.4, 0, 1, 9], b: [0, 0, 0, 1] }); this.backed = true; }
    for (let i = this.hits.length - 1; i >= 0; i--) { const h = this.hits[i]; h.t += dt; const k = h.k0 + Math.floor(h.t * RATE); if (k >= HITS) { this.hits.splice(i, 1); continue; } this.backed = true; C.copy(h.p).addScaledVector(D.set(...h.d), (h.t - (k - h.k0) / RATE) * SLIDE); C.y += h.k0 ? 0 : 0.07 * k; /* its lower blade stays above the floor */ if (k) this.f.put(HIT + k, C.x, C.y, C.z, ...h.d, h.size, { roll: h.roll, wall: h.wall, a: [k / HITS, 0, 1, 9], b: [0, 0, 0, 1] }); else this.put(HIT, C, h.d, h.o, h.hold, h.size, 0, TAIL, h.roll, 0, 1, h.wall); } }
  /** One that is still on its way; d is the line from where it started to it. */
  thrown(b: Shot, d: V3) { const L = b.p.distanceTo(b.o), far = Math.min(1, L / 2) /* it leaves the foot as a point and opens on its way */; C.copy(b.p).addScaledVector(D.set(...d), 0.25); const from = L > 5 ? V2.copy(b.p).addScaledVector(D, -4.2) : b.o; this.put(GO + (Math.floor(b.t * 20 + b.sd * 6) % 6), C, d, from, L > 5 ? [] : b.hands ?? (b.mine ? this.limbs : []), 0.55 + 0.45 * far, HEAD, LONG - HEAD, this.lean(b), 0, 0.42 + 0.58 * far); this.backed = true; }
  /** Which way it is banked: the blade nearer to the eye is the lower one, so neither hides the other. */
  private lean(b: Shot) { const e = U.uCam.at; return (e.x - b.p.x) * b.v.z - (e.z - b.p.z) * b.v.x > 0 ? -1.64 : 0; }
  /** It has met somebody (`man`), or a wall or the ground (`f`), along which it turns off, or nothing at all, and is torn. */
  breaks(b: Shot, d: V3, man: boolean, f?: Face, wall?: Pass['wall']) { const p = b.p.clone(); let to = d; if (f) { const [x, y, z] = f.n, q = d[0] * x + d[1] * y + d[2] * z; V.set(d[0] - x * q * 0.72, d[1] - y * q * 0.72 + (f.wall ? 0.7 : 0), d[2] - z * q * 0.72); V.addScaledVector(W.set(x, y, z), 0.25).normalize(); to = [V.x, V.y, V.z]; } if (this.hits.length > 2) this.hits.shift(); this.hits.push({ p, o: b.p.distanceTo(b.o) > 5 ? b.p.clone().addScaledVector(D.set(...d), -4) : b.o.clone(), d: to, t: 0, k0: man ? 0 : f ? 1 : 3, size: man ? 1 : f ? 0.8 : 1, roll: f ? -0.82 /* flat along it */ : this.lean(b), wall, hold: b.hands ?? (b.mine ? this.limbs : []) }); }
  /** What a foot has cut through the air on its way up to the kick. */
  heel(x: number, y: number, z: number, dx: number, dz: number) { if (this.heels.length > 1) this.heels.shift(); this.heels.push({ x, y, z, dx, dz, t: 0 }); }
  end() { this.f.end(); }
  clear() { this.hits = []; this.heels = []; }
}
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), W = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3();
