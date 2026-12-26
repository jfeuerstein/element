// The Eighth, Softwater: the baths. On the left a round bath under a roof of felt that hangs from a mast by one rope; once an hour it is pulled up and lets the steam out and the light in. Felt lies under everything, so nobody hears a step. What moves is at the end: `Softwater`.
import * as THREE from 'three';
import type { Kit } from '../../../models/kit';
import { INK_PARS, U } from '../../../render/ink';
import type { Here } from '../../../world/contract';
import type { Mover } from '../../../world/movers';
import { type Get, type Notes, notes, using } from './breadwater';
import { flight, rear, wallOf } from './city';
import { DARK, PALE, ROPE, SILVER, WOOD } from './hourwater';
import { block, DRY, pave, PI, rim, wall } from './lay';
import { backOf, BATH as V, BED, FRAMES, QUAY, THICK, X } from './plan';
import { levelOf } from './wet';
type P3 = [number, number, number];
const F = FRAMES[7], W = F.b.wide / 2, L = F.b.len / 2, LEVEL = F.b.level, Q = LEVEL + QUAY - 0.03, BEDS = LEVEL - BED, Z0 = -L - 1;
/** Felt: grey, thick, with darker edges. */
export const FELT = [0x8b8b83, 0x7f807a, 0x969690, 0x86857c] as const;
const around = (n: number, f: (a: number, i: number) => void, from = 0) => { for (let i = 0; i < n; i++) f(from + (i / n) * 2 * PI, i); };

function quays(k: Kit) {
  const g = k.g; for (const s of [-1, 1] as const) { const x = s * W, face = s < 0 ? 'e' : 'w', back = backOf(8, s), [a, b] = s < 0 ? [x - back, x] : [x, x + back]; block(k, a, b, Z0, L + THICK, BEDS - 8, Q); wall(k, face, x, Z0, L, BEDS, Q, LEVEL, { rung: [30] }); rim(k, face, x, Z0, L, Q, z => s < 0 && Math.abs(z - V.z) < V.stone - 0.6); const [p, q] = s < 0 ? [x - 4.6, x - 0.9] : [x + 0.9, x + 4.6]; pave(k, p, q, Z0, L, Q, DRY, 'flags'); g.box(11.3, 0.3, L + THICK - Z0, 0x9d9886, x + s * 10.25, Q - 0.31, (Z0 + L + THICK) / 2); }
  block(k, -W, W, Z0, L + 1, BEDS - 8, BEDS); g.box(2 * W, 0.3, L + 1 - Z0, 0x5d6a62, 0, BEDS - 0.3, (Z0 + L + 1) / 2);
}
/** The hall without walls: a round floor that stands half in the basin, in it the bath, round it posts as thick as trees, felt on the ground. */
function bath(k: Kit) {
  const g = k.g, { x, z, r, stone, rim: lip } = V, y = Q, n = 32, deep = Q - 1.35; g.lathe([[stone + 0.5, BEDS - y], [stone + 0.15, LEVEL + 0.4 - y], [stone, 0], [stone - 0.6, 0.03]], n, [0x868172, 0xa9a493, 0xc9c2ad], x, y, z);
  /* the floor is laid with felt in broad pieces, darker where people walk */ around(24, (a, i) => { const b = a + (2 * PI) / 24, p = (t: number, q: number, h = 0.05): P3 => [x + Math.sin(t) * q, y + h, z + Math.cos(t) * q]; g.quad(p(a, stone - 0.55), p(b, stone - 0.55), p(b, r + 1.9), p(a, r + 1.9), [0xa39c8c, 0x9a9384, 0xaba595][i % 3]); g.quad(p(a, r + 1.9, 0.055), p(b, r + 1.9, 0.055), p(b, r + 0.5, 0.055), p(a, r + 0.5, 0.055), [0x8d8779, 0x857f72][i % 2]); });
  /* the edge: pale stone, as high as a seat, rounded by two hundred years of elbows; inside a step to sit on */ g.lathe([[r + 0.62, 0.05], [r + 0.6, lip - 0.08], [r + 0.5, lip], [r + 0.05, lip], [r, lip - 0.1], [r, -0.62], [r - 1.05, -0.66], [r - 1.1, deep - y]], 40, [0xb9b29c, 0xd8d0ba, 0xe0d9c4, 0xcfc7b0, 0x9fa99a, 0x93a096, 0x8a978e], x, y, z); g.cyl(r - 1.1, r - 1.1, 0.1, 40, 0x86948b, x, deep, z);
  /* milky, warm and pale green: one sees no hand under it */ { const m = 40; for (let i = 0; i < m; i++) { const a = (i / m) * 2 * PI, b = ((i + 1) / m) * 2 * PI, p = (t: number, q: number): P3 => [x + Math.sin(t) * q, V.water, z + Math.cos(t) * q]; g.quad(p(a, r), p(b, r), p(b, 5.6), p(a, 5.6), i % 4 === 1 ? 0xb4d8bc : 0xa9d0b4); g.quad(p(a, 5.6), p(b, 5.6), p(b, 0.02), p(a, 0.02), i % 5 === 2 ? 0xc2e0c6 : 0xb6d9be); } }
  around(V.posts, (a, i) => { const px = x + Math.sin(a) * V.ring, pz = z + Math.cos(a) * V.ring, h = V.eave + 0.5; g.lathe([[0.42, 0], [0.4, 0.3], [0.27, 0.36], [0.25, h - 0.3], [0.33, h]], 9, [0x97917f, 0xb0a994, 0x6e5642, 0x6e5642], px, y, pz); g.cyl(0.3, 0.3, 0.5, 9, FELT[i % 4], px, y + 1.1, pz); k.colCyl(0.3, h, px, y, pz, { surf: 'wood', climb: false }); /* hooks, and on them towels, each with somebody's name */ if (i % 2) for (const e of [-1, 1]) { const t = a + e * 0.035, tx = x + Math.sin(t) * (V.ring - 0.32), tz = z + Math.cos(t) * (V.ring - 0.32), c = [0xe9e2cd, 0x7fa8a0, 0xd9b66a, 0xc9826a, 0xe9e2cd, 0x8c9fc0][(i + (e > 0 ? 3 : 0)) % 6]; g.push(tx, y + 1.3, tz, a + PI); g.box(0.34, 0.86, 0.05, c); g.box(0.2, 0.24, 0.02, 0xf4eedc, 0, 0.22, 0.035); g.box(0.12, 0.03, 0.02, 0x3a3230, 0, 0.36, 0.045); g.box(0.12, 0.03, 0.02, 0x3a3230, 0, 0.29, 0.045); g.pop(); } });
  /* the ring beam on the posts, on which the hat sits when it is down */ around(V.posts, a => { const b = a + (2 * PI) / V.posts, p = (t: number): P3 => [x + Math.sin(t) * V.ring, y + V.eave + 0.55, z + Math.cos(t) * V.ring]; g.beam(p(a), p(b), 0.34, 0x5e4a3a, 0.4); });
  /* solids: the floor over the water, the edge, the bottom, the step */ around(16, a => { const b = a + PI / 16, w = 2 * stone * Math.tan(PI / 16); void w; const m = (stone + r + 0.3) / 2, d = stone - r - 0.3; k.col(2 * stone * Math.tan(PI / 16) + 0.1, Q - BEDS + 2, d, x + Math.sin(b) * m, BEDS - 2, z + Math.cos(b) * m, { surf: 'cloth' as never }, b); k.col(2 * (r + 0.6) * Math.tan(PI / 16) + 0.05, lip, 0.6, x + Math.sin(b) * (r + 0.3), y, z + Math.cos(b) * (r + 0.3), { surf: 'stone' }, b); }); k.colCyl(r + 0.6, 1, x, deep - 1, z, { surf: 'stone' });
  /* wooden buckets, a pile of folded towels, two benches with felt on them */ for (const [a, q] of [[0.5, 0.2], [2.2, 0.6], [3.7, 0.1], [5.1, 0.5]]) { const px = x + Math.sin(a) * (r + 1.3 + q), pz = z + Math.cos(a) * (r + 1.3 + q); g.lathe([[0.2, 0], [0.25, 0.3], [0.22, 0.3], [0.2, 0.08]], 9, [0xb98f5e, 0xcaa06c, 0x8a6a44], px, y + 0.05, pz); g.beam([px - 0.22, y + 0.5, pz], [px + 0.22, y + 0.5, pz], 0.04, WOOD); for (const e of [-1, 1]) g.beam([px + e * 0.22, y + 0.28, pz], [px + e * 0.22, y + 0.52, pz], 0.04, WOOD); }
}
/** The mast behind the bath with its arm, the block, the pin on which the rope is made fast, and a drum round which it goes twice. */
function mast(k: Kit) {
  const g = k.g, { x, z } = V, [mx, mz] = V.mast, y = Q, top = y + V.top; g.cyl(0.42, 0.26, V.top + 1.6, 9, WOOD, mx, y, mz); g.lathe([[0.9, 0], [0.85, 0.5], [0.5, 0.6]], 9, 0x97917f, mx, y, mz); for (const h of [3, 6.4, 9.8]) g.cyl(0.45, 0.45, 0.3, 9, ROPE, mx, y + h, mz); g.beam([mx + (mx - x) * 0.12, top - 0.5, mz + (mz - z) * 0.12], [x + (x - mx) * 0.03, top + 0.5, z], 0.36, WOOD, 0.44); g.beam([mx, top - 4.4, mz], [mx + (x - mx) * 0.55, top - 0.05, mz + (z - mz) * 0.55], 0.26, WOOD); k.colCyl(0.6, V.top, mx, y, mz, { surf: 'wood', climb: false }); g.box(0.5, 0.7, 0.34, DARK, x, top - 0.55, z); g.cyl(0.24, 0.24, 0.12, 9, 0xb98a4a, x, top - 0.35, z);
  /* the rope: along the arm, down the mast to the drum, where somebody pulls */ g.beam([x, top - 0.1, z], [mx - 0.3, top - 1.0, mz], 0.08, 0xd8c08a); g.beam([mx - 0.35, top - 1.0, mz], [mx - 0.55, y + 1.0, mz + 0.4], 0.08, 0xd8c08a);
}
/** The hat, round its own middle, its edge at 0: thick felt over eight poles that meet in an iron ring. */
function hat(k: Kit) {
  const g = k.g, R = V.brim, H = V.high, n = 24, prof: [number, number][] = [[R, 0], [R * 0.985, 0.42], [R * 0.8, 1.35], [R * 0.56, 2.75], [R * 0.32, 4.35], [R * 0.12, H - 0.25], [0.3, H]], wave = (a: number, q: number) => (q < 2 ? 0.16 * Math.sin(a * 5 + 1) + 0.12 * Math.sin(a * 8) : 0.05 * Math.sin(a * 6));
  const P = (q: number, a: number, inn: number): P3 => { const [r, h] = prof[q], w = (r / R) * wave(a, q); return [Math.sin(a) * (r - inn), h + w - inn * (q ? 1.1 : -0.02), Math.cos(a) * (r - inn)]; };
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, b = ((i + 1) / n) * 2 * PI; for (let q = 0; q < 6; q++) { g.quad(P(q, a, 0), P(q, b, 0), P(q + 1, b, 0), P(q + 1, a, 0), FELT[(Math.floor(i / 3) + q) % 4]); g.quad(P(q, b, 0.2), P(q, a, 0.2), P(q + 1, a, 0.2), P(q + 1, b, 0.2), [0x6f6c63, 0x67645c, 0x757268][(Math.floor(i / 3) + q) % 3]); } g.quad(P(0, b, 0), P(0, a, 0), P(0, a, 0.2), P(0, b, 0.2), 0x55534c); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI + 0.2; for (let q = 0; q < 5; q++) g.beam(P(q, a, 0.3), P(q + 1, a, 0.3), 0.17, 0x7a5c42); } for (const q of [1, 3]) for (let i = 0; i < n; i++) g.beam(P(q, (i / n) * 2 * PI, 0.26), P(q, ((i + 1) / n) * 2 * PI, 0.26), 0.11, 0x8a6c4c);
  g.cyl(0.42, 0.3, 0.5, 10, 0x4a4644, 0, H - 0.3, 0); g.beam([0, H + 0.1, 0], [0, H + 0.75, 0], 0.12, 0x4a4644); /* tassels on the edge, by which it is pulled down again */ for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI, [px, , pz] = P(0, a, 0.1); g.beam([px, 0, pz], [px, -0.75, pz], 0.05, ROPE); g.blob(0.13, 0xb5402c, px, -0.82, pz, 1.4, 0, 0); }
  k.colCyl(R * 0.5, H * 0.7, 0, 1.5, 0, { dyn: true, surf: 'wood' });
}
/** The rope from the block to the hat: one metre of it, drawn as long as it is just now. */
const cord = (k: Kit) => { k.g.cyl(0.055, 0.055, 1, 6, 0xd8c08a, 0, 0, 0, false); };
const ids = { hat: 'the felt roof', rope: 'its rope' };
export function* eighth(kit: Get): Generator<void, Notes> {
  const P = notes(), use = using(kit, 'stair.8', F), back = kit('city.8'); rear(back, 8, (kind, x, y, z, s) => { const [a, b] = F.out(x, z); P.plants.push([kind, a, y - 0.1, b, s]); }, 1); yield; wallOf(back, 8); flight(back, 9); yield; const k = use('stair.8'); k.asOne(() => quays(k)); yield; k.asOne(() => { bath(k); mast(k); }); yield;
  for (const [id, f] of [[ids.hat, hat], [ids.rope, cord]] as const) { const m = kit(id); m.loose = true; m.at(0, 0, 0, 0); m.asOne(() => f(m)); yield; } return P;
}

// ── steam and light ─────────────────────────────────────────────────────────────────────────────
/** Light that is laid over the picture and leaves its marks alone (docs/STYLE.md: what a pixel is). */
const laid = (o: THREE.ShaderMaterialParameters) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, ...o });
const CLOUDS = 11, cloudV = `attribute vec4 aAt; varying vec2 vQ; varying vec4 vS; uniform float uTime, uThick, uUp;
void main(){ float sd = aAt.w, t = uTime*(.018+.01*sd)+sd*7., life = fract(t), a = sd*6.283+uTime*.03*(sd > .5 ? 1. : -1.); vec3 c = aAt.xyz; c.xz += vec2(sin(a*2.), cos(a*3.))*1.1; c.y += life*(1.4+3.6*uUp); float r = (2.0+1.5*fract(sd*5.3))*(.75+.45*life);
  vec4 v = viewMatrix*modelMatrix*vec4(c, 1.); vQ = position.xy; vS = vec4(life, sd, uThick, clamp(-v.z/4.-.35, 0., 1.)); v.xy += position.xy*vec2(r*1.5, r*.8); v.z += .6; gl_Position = projectionMatrix*v; }`, cloudF = `varying vec2 vQ; varying vec4 vS; uniform sampler2D uNoise; uniform vec3 uSunCol, uSkyMid; uniform float uTime, uNight;
void main(){ float n = texture2D(uNoise, vQ*.13+vS.y*3.1+vec2(uTime*.004, 0.)).r, d = length(vQ*vec2(1., 1.1)), e = 1.-d-(n-.42)*.85; float a = smoothstep(.02, .10, e)*.34+smoothstep(.30, .38, e)*.24; a *= vS.z*vS.w*sin(3.1416*clamp(vS.x*1.04, 0., 1.)); if(a < .01) discard; float lit = step(.05, vQ.y*.7+vQ.x*.3+(n-.5)*.6); vec3 c = mix(vec3(.70,.76,.74), vec3(.95,.95,.90), lit)*mix(1., .30, uNight); gl_FragColor = vec4(c, a); }`,
  /* where it is thick no pen shows through: a second pass writes the mark of an effect there, as `mark()` does */ cloudM = cloudF.replace('if(a < .01) discard;', 'if(a < .16) discard; gl_FragColor = vec4(0., 0., 0., .018); return;');
const beamV = `attribute float aK; varying float vK; varying vec3 vP; void main(){ vK = aK; vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`, beamF = `varying float vK; varying vec3 vP; uniform sampler2D uNoise; uniform float uTime, uLight; uniform vec3 uSunCol; void main(){ float n = texture2D(uNoise, vP.xz*.05+vec2(uTime*.006, vP.y*.06)).r; float a = uLight*(vK > 1.5 ? .34 : (.10+.20*smoothstep(.40, .62, n))*smoothstep(0., .45, vK)); gl_FragColor = vec4(vec3(1.0,.93,.70), a); }`;
void INK_PARS;
/** What moves in the Eighth: the roof with its rope, and what is under it. `roof` 0: it sits on its posts, it is dim and white with steam; 1: it hangs five metres higher and leans, the steam goes out, and the sun stands in what is left. */
export class Softwater {
  t = 0; roof = 0; /** how thick the steam is, 0 to 1. It follows the roof slowly */ steam = 1; hat: Mover; private rope: Mover; private own: { uTime: { value: number }; uThick: { value: number }; uUp: { value: number }; uLight: { value: number } } = { uTime: { value: 0 }, uThick: { value: 1 }, uUp: { value: 0 }, uLight: { value: 0 } }; private cloud?: THREE.Mesh; private shaft?: THREE.Mesh; private keep?: THREE.Object3D;
  constructor(private here: Pick<Here, 'mover'> & { t: { waters: { dye(of: string, r?: number, g?: number, b?: number, k?: number): void } } }, show?: (o: THREE.Object3D) => void, stands?: (id: string) => THREE.Object3D) {
    /* what runs out of the bath makes the basin soft and pale */ here.t.waters.dye(levelOf(8), 0.19, 0.40, 0.33, 0.62); this.hat = here.mover(ids.hat); this.rope = here.mover(ids.rope); this.keep = stands?.(ids.rope); if (!show) return; const [x, z] = F.out(V.x, V.z), U2 = { ...U, ...this.own } as unknown as Record<string, THREE.IUniform>;
    { const g = new THREE.InstancedBufferGeometry(), A = new Float32Array(CLOUDS * 4); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = CLOUDS; for (let i = 0; i < CLOUDS; i++) { const a = i * 2.4, r = V.r * 0.92 * Math.sqrt((i + 0.5) / CLOUDS); A.set([Math.cos(a) * r, V.water + 0.5 + 0.5 * ((i * 0.37) % 1), Math.sin(a) * r, (i * 0.618) % 1], i * 4); } g.setAttribute('aAt', new THREE.InstancedBufferAttribute(A, 4)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, V.water + 2, 0), V.r + 5); const m = (this.cloud = new THREE.Mesh(g, laid({ uniforms: U2, vertexShader: cloudV, fragmentShader: cloudF }))); m.position.set(x, 0, z); m.renderOrder = 7; m.name = 'steam'; show(m); const o = new THREE.Mesh(g, laid({ uniforms: U2, vertexShader: cloudV, fragmentShader: cloudM, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor })); o.position.copy(m.position); o.renderOrder = 8; o.name = 'steam'; show(o); }
    { const m = (this.shaft = new THREE.Mesh(new THREE.BufferGeometry(), laid({ uniforms: U2, vertexShader: beamV, fragmentShader: beamF, side: THREE.DoubleSide, blendDst: THREE.OneFactor }))); m.position.set(x, 0, z); m.renderOrder = 6; m.frustumCulled = false; m.name = 'light'; m.visible = false; show(m); }
  }
  step(dt: number) {
    const t = (this.t += dt), u = this.roof, e = u * u * (3 - 2 * u), s = 0.012 * u; this.steam += (Math.max(0.3, 1 - 0.75 * u) - this.steam) * Math.min(1, dt * 0.18); const y = Q + V.eave + 0.62 + V.lift * e, lean = V.lean * e, [x, z] = F.out(V.x, V.z); this.hat.to(x, y, z, F.ry, s * Math.sin(t * 0.9), lean + s * Math.sin(t * 0.7 + 1));
    /* it hangs by its tip: what leans is its edge */ const tip = y + V.high + 0.7, h = Math.max(0.2, Q + V.top - 0.6 - tip); this.rope.to(x, tip, z, F.ry); if (this.keep) this.keep.scale.y = h; this.own.uThick.value = this.steam; this.own.uUp.value = e; this.own.uTime.value = t;
  }
  close() { this.here.t.waters.dye(levelOf(8)); }
  private was = '';
  /** The sun comes in under the edge on the side where it stands: a slab of light from the gap down to the water. Built again when the roof or the sun has moved. */
  look(sun: THREE.Vector3) {
    const m = this.shaft; if (!m) return; const u = this.roof, on = u > 0.04 && sun.y > 0.12; m.visible = on; this.own.uLight.value = on ? Math.min(1, (u - 0.04) * 2.4) * Math.min(1, (sun.y - 0.12) * 5) : 0; if (!on) return; const key = `${u.toFixed(2)} ${sun.x.toFixed(2)} ${sun.z.toFixed(2)}`; if (key === this.was) return; this.was = key;
    const e = u * u * (3 - 2 * u), a = Math.atan2(sun.x, sun.z), low = Q + V.eave + 0.75, high = low + V.lift * e + 0.4, R = V.ring + 0.2, n = 8, p: number[] = [], k: number[] = [], put = (v: THREE.Vector3, q: number) => { p.push(v.x, v.y, v.z); k.push(q); }, end = (v: THREE.Vector3) => v.clone().addScaledVector(sun, -(v.y - V.water - 0.03) / sun.y), at = (w: number, y: number) => { const t = a + (w / n - 0.5) * (0.7 + 0.3 * e); return new THREE.Vector3(Math.sin(t) * R, y, Math.cos(t) * R); }, four = (A: THREE.Vector3, B: THREE.Vector3, C: THREE.Vector3, D: THREE.Vector3, q: number[]) => { put(A, q[0]); put(C, q[2]); put(D, q[3]); put(A, q[0]); put(D, q[3]); put(B, q[1]); };
    /* a closed body: floor, ceiling, two sides, and where it meets the water a bright place (2) */ for (const y of [low, high]) for (let i = 0; i < n; i++) { const A = at(i, y), B = at(i + 1, y); four(A, B, end(A), end(B), [0, 0, 1, 1]); } for (const w of [0, n]) { const A = at(w, low), B = at(w, high); four(A, B, end(A), end(B), [0, 0, 1, 1]); } for (let i = 0; i < n; i++) four(end(at(i, low)), end(at(i + 1, low)), end(at(i, high)), end(at(i + 1, high)), [2, 2, 2, 2]);
    m.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); m.geometry.setAttribute('aK', new THREE.Float32BufferAttribute(k, 1)); (m.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }
}
void PALE; void SILVER; void X;
