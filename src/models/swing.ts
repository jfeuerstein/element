// The swing of a tool: a brush stroke along the round way the pouch of the sling came, from high behind the shoulder down to the hand, in three drawings. Drawn flat in the plane of the swing it was a crescent from the side and a sword from behind, where the player sees it. So only its two ends are fixed in the world, and it bellies out square to whoever looks, to the side the arm swings on: round from everywhere, and shorter where it is seen end on.
import * as THREE from 'three';
import { Flip } from './flip';
import { U } from '../render/ink';
/** from the pouch to the other end, how far it bellies out, and the circle that makes, all in metres */ const L = 1.86, H = 0.74, R = (L * L / 4 + H * H) / (2 * H), HALF = Math.asin(L / 2 / R), N = 36, ACROSS = [0, 0.1, 0.25, 0.5, 0.75, 1];
/** Its strands: from where to where along the way (0 behind, 1 at the hand), how far inside the first one, how broad. */
const DRAWINGS: [number, number, number, number][][] = [[[0.04, 1, 0, 0.30], [0.30, 0.90, 0.36, 0.05]], [[0.18, 0.97, 0, 0.21], [0.42, 0.88, 0.30, 0.04]], [[0.26, 0.60, 0.02, 0.09], [0.52, 0.80, 0.10, 0.045], [0.70, 0.90, -0.01, 0.035]]];
/** z runs along the line between the two ends, nought at the hand; y is the way it bellies out. aT: how far behind the bright edge, and how broad it is there. */
function drawing(S: [number, number, number, number][]) {
  const P: number[] = [], T: number[] = [], I: number[] = [], m = ACROSS.length;
  for (const [a, b, inn, wide] of S) { const o = P.length / 3; for (let i = 0; i <= N; i++) { const t = i / N, q = -HALF + (a + (b - a) * t) * 2 * HALF, k = Math.max(0.004, Math.sin(Math.PI * t ** 1.7) ** 0.8) * wide; for (const u of ACROSS) { const r = R - inn - k * u; P.push(0, H - R + r * Math.cos(q), -L / 2 + r * Math.sin(q)); T.push(u, k); } if (i < N) for (let j = 0; j < m - 1; j++) { const v = o + i * m + j; I.push(v, v + 1, v + m, v + 1, v + m + 1, v + m); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 ? 0 : 1)), 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); return g;
}
/** A dry brush: hairs side by side along the way, each with a start of its own, so its tail is torn and never a point like that of a blade. uA.x: which drawing, uA.y: how much it is dimmed. */
const LOOK = `vec4 look(){ float u = vT.x, l = vT.y, d = u*l, w = max(fwidth(d), .0015), t = .5+atan(vP.z+${(L / 2).toFixed(3)}, vP.y+${(R - H).toFixed(3)})/${(2 * HALF).toFixed(3)}, b = d*34.+.3, k = floor(b), h = fract(sin(k*12.9898+3.7)*43758.5), h2 = fract(sin(k*78.233+1.3)*43758.5), s0 = uA.x*.14+(.06+.40*h)*step(.5, k)*step(uA.x, 1.5);
  float hair = smoothstep(s0, s0+.10, t), e = max(min(.012+.05*l, .5*l), w*1.2), ed = (1.-smoothstep(e-w, e+w, d))*smoothstep(uA.x*.12, uA.x*.12+.20, t), gap = 1.-.55*step(.62, h2), sh = smoothstep(.055, .030, abs(d-e-.02)) /* a dim tone right behind the bright edge, or it is lost on a cloud and on pale paving */;
  vec3 o = mix(vec3(.86,.80,.72), vec3(.46,.40,.45), sh); o = mix(o, vec3(1.40,1.33,1.18), ed); float a = mix(mix(.62*(1.-u*.75)*gap, .74, sh)*hair, .92, ed)*(1.-.22*uA.x); return vec4(o*(1.-.5*uNight)*(1.-uA.y), a); }`;
const A = new THREE.Vector3(), C = new THREE.Vector3(), E = new THREE.Vector3(), Y = new THREE.Vector3(), SIDE = new THREE.Vector3();
export class Swing {
  private f: Flip; private on: { x: number; y: number; z: number; c: THREE.Vector3; side: THREE.Vector3; t: number; sg: number }[] = [];
  constructor(g: THREE.Group) { this.f = new Flip(g, DRAWINGS.map(drawing), { frag: LOOK, clear: true, both: true, veil: 0.26, order: 4.76 }, 3); }
  /** x, y, z: the hand at full reach; dx, dz: which way it threw; left: 1 for the left hand, -1 for the right. */
  start(x: number, y: number, z: number, dx: number, dz: number, left: number) { if (this.on.length > 2) this.on.shift(); this.on.push({ x: x + dx * 0.07, y: y - 0.02, z: z + dz * 0.07, c: new THREE.Vector3(-dz * left * 0.18 + dx * 1.72, -0.98, dx * left * 0.18 + dz * 1.72).normalize(), side: new THREE.Vector3(dz * left + dx * 0.3, 0.6, -dx * left + dz * 0.3).normalize(), t: 0, sg: 0 }); }
  update(dt: number) {
    this.f.begin(); for (let i = this.on.length - 1; i >= 0; i--) { const s = this.on[i]; s.t += dt; const k = Math.floor(s.t * 24); if (k > 2) { this.on.splice(i, 1); continue; }
      E.copy(U.uCam.value as THREE.Vector3).sub(A.set(s.x, s.y, s.z).addScaledVector(s.c, -L / 2)).normalize(); Y.crossVectors(s.c, E); if (Y.lengthSq() < 1e-3) Y.crossVectors(s.c, SIDE.set(0, 1, 0)); Y.normalize(); const q = Y.dot(s.side); if (!s.sg || q * s.sg < -0.1 /* it does not flicker from one side to the other */) s.sg = q < 0 ? -1 : 1; Y.multiplyScalar(s.sg); C.copy(s.c); this.f.put(k, s.x, s.y, s.z, C.x, C.y, C.z, 1, { up: [Y.x, Y.y, Y.z], a: [k, 0.28 * U.uGraze.value * (1 - U.uNight.value) /* in the last light it would glow */, 0, 0] }); }
    this.f.end();
  }
  clear() { this.on = []; }
}
