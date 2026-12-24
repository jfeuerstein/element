// Broken stone, modelled in Blender (tools/blender/fx/stone.py) and coloured as a drawing is: three flat tones a face takes from the way it looks on the page, whatever way the sun stands, and a pen line of its own.
import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import { U } from '../render/ink';
export interface StoneData { n: number; t: number; pc: number[][]; z: string }
/** 0-3 stone, 4 a fresh break, 5 crack, 6 worn paving, 7 its raw side, 8 bare ground, 9 a line in the floor, 10-13 ice, 14 a break that takes no light. The last value: 1 takes light, .9 is the skin of the ground and .8 what lies just under it (both take the colour of the place, `GROUNDS`), .75 never shines, 0 is one flat dark. */
const PAL: [number, number][] = [[0xa89c86, 1], [0x9b917e, 1], [0xb2a68e, 1], [0x908674, 1], [0xc6baa0, 1], [0x2f2523, 0], [0xdacaaa, 0.9], [0x877b6e, 0.8], [0x3a2c2a, 0], [0x4a3a36, 0], [0xb4dcea, 1], [0x92c6de, 1], [0xe6f7fa, 1], [0x6aa9c6, 0], [0xb3a791, 0.75]];
/** The ground a stone comes out of: how it tints the stone, the skin that still lies on top of it, and what is just under the skin. */
export type Ground = 'stone' | 'sand' | 'grass' | 'dirt';
const lin = (h: number) => new THREE.Color(h);
export const GROUNDS: Record<Ground, [THREE.Vector3, THREE.Color, THREE.Color]> = { stone: [new THREE.Vector3(.80, .81, .86), lin(0xc4b89f), lin(0x776d66)], sand: [new THREE.Vector3(1.06, .90, .74), lin(0xc9b288), lin(0x9c8262)], grass: [new THREE.Vector3(.70, .60, .55), lin(0x6f7b49), lin(0x5b4534)], dirt: [new THREE.Vector3(.88, .79, .74), lin(0xb7a384), lin(0x7d6751)] };
const hash = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
/** Flat-sided mesh with, for every point, the piece it belongs to (`aPc`: the way it comes up times how far, and how late) and the way its outline goes (`aOut`, and how heavy the pen is there). */
export function stoneGeo(d: StoneData): THREE.BufferGeometry {
  const b = unzlibSync(Uint8Array.from(atob(d.z), c => c.charCodeAt(0))), { n, t } = d; let at = 0;
  const take = (rows: number, bytes: number) => { const o = new Uint8Array(rows * bytes); for (let k = 0; k < bytes; k++) for (let i = 0; i < rows; i++) o[i * bytes + k] = b[at++]; return o; };
  const q = new Int16Array(take(n, 6).buffer); for (let i = 3; i < q.length; i++) q[i] += q[i - 3]; const ix = new Uint16Array(take(t * 3, 2).buffer); for (let i = 1; i < ix.length; i++) ix[i] += ix[i - 1]; const col = b.subarray(at, at + t), pc = b.subarray(at + t, at + 2 * t);
  const P = new Float32Array(t * 9), N = new Float32Array(t * 9), C = new Float32Array(t * 12), A = new Float32Array(t * 12), O = new Float32Array(t * 12), c = new THREE.Color(), va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), sum = new Map<number, THREE.Vector3>();
  for (let i = 0; i < t; i++) { const v = [0, 1, 2].map(k => ix[i * 3 + k]), g = (o: THREE.Vector3, k: number) => o.set(q[v[k] * 3] / 1000, q[v[k] * 3 + 1] / 1000, q[v[k] * 3 + 2] / 1000); g(va, 0); g(vb, 1).sub(va); g(vc, 2).sub(va); vb.cross(vc).normalize(); const [h, lit] = PAL[col[i]], a = d.pc[pc[i]]; c.setHex(h);
    for (let k = 0; k < 3; k++) { const o = i * 3 + k; g(va, k).toArray(P, o * 3); vb.toArray(N, o * 3); C.set([c.r, c.g, c.b, lit], o * 4); A.set([a[0] * a[3], a[1] * a[3], a[2] * a[3], a[4]], o * 4); if (lit) { const key = v[k] * 256 + pc[i], s = sum.get(key); if (!s) sum.set(key, vb.clone()); else if (s.clone().normalize().dot(vb) < 0.999) s.add(vb); } } }
  for (let i = 0; i < t; i++) for (let k = 0; k < 3; k++) { const o = i * 3 + k, s = sum.get(ix[o] * 256 + pc[i]); if (!s || !PAL[col[i]][1]) continue; va.copy(s).normalize().toArray(O, o * 4); O[o * 4 + 3] = 0.55 + 1.0 * hash(q[ix[o] * 3], q[ix[o] * 3 + 1], q[ix[o] * 3 + 2]); }
  const mid = [10, 20].map(w => { const s = new THREE.Vector3(); let k = 0; for (let i = 0; i < t * 3; i++) if (Math.floor(A[i * 4 + 3] / 10) * 10 === w) { s.x += P[i * 3]; s.y += P[i * 3 + 1]; s.z += P[i * 3 + 2]; k++; } return k ? s.divideScalar(k) : null; });
  const g = new THREE.BufferGeometry(), F = (s: string, a: Float32Array, k: number) => g.setAttribute(s, new THREE.BufferAttribute(a, k)); F('position', P, 3); F('normal', N, 3); F('color', C, 4); F('aPc', A, 4); F('aOut', O, 4); g.userData.mid = mid; return g;
}
/** What both the stone and its line do to a point: every piece shoots up along its own axis a moment after the one before it, a little too far, and settles; later it sinks back in the same order. */
const MOVE = `attribute vec4 aPc, aOut; uniform float uT, uLast; uniform mat4 uOff[2]; /* where the two pieces that crack off a crag have got to */ mat4 off(){ return aPc.w > 19.5 ? uOff[1] : aPc.w > 9.5 ? uOff[0] : mat4(1.); } mat4 inst(){
#ifdef USE_INSTANCING
 return instanceMatrix;
#else
 return mat4(1.);
#endif
} vec3 heave(vec3 p){ if(uT > 90.) return p; float late = mod(aPc.w, 10.), x = clamp((uT-late)/.12, 0., 1.)-1., e = 1.+2.4*x*x*x+1.4*x*x, d = clamp((uT-uLast-late*1.6)/.42, 0., 1.); return (off()*vec4(p+aPc.xyz*(e-1.), 1.)).xyz-vec3(0., 1., 0.)*(length(aPc.xyz)+.25)*d*d; }`;
const VERT = `attribute vec4 color; varying vec3 vN, vO; flat varying vec3 vAx; varying vec4 vC; ${MOVE} void main(){ mat4 I = inst(); vC = color;
#ifdef USE_INSTANCING_COLOR
 vC.rgb *= instanceColor;
#endif
 vO = position; vAx = length(aPc.xyz) > .001 ? normalize(aPc.xyz) : vec3(0., 1., 0.); vN = normalize(normalMatrix*(mat3(I)*(mat3(off())*normal))); vec4 mv = modelViewMatrix*(I*vec4(heave(position), 1.)); if(length(aPc.xyz) < .001 && color.a < .5) mv.xyz *= .994; /* what is drawn on the floor lies on top of it */ gl_Position = projectionMatrix*mv; }`;
const FRAG = `varying vec3 vN, vO; flat varying vec3 vAx; varying vec4 vC; uniform vec3 uSunDir, uSunCol; uniform float uNight; uniform vec3 uBody, uSkin, uSide; uniform sampler2D uPaint; void main(){ vec3 n = normalize(vN), c = vC.rgb; float sk = step(.86, vC.a)*step(vC.a, .95), un = step(.78, vC.a)*step(vC.a, .86), dull = step(.70, vC.a)*step(vC.a, .78);
 if(vC.a > .5){ c = sk > .5 ? uSkin : un > .5 ? uSide : c*uBody; vec3 sl = (viewMatrix*vec4(uSunDir, 0.)).xyz, kd = normalize(vec3(clamp(sl.x*2.4, -.80, .80), .50, .34)); float up = dot(n, viewMatrix[1].xyz), dn = dot(n, kd); /* the top takes the light, one side is in the middle, the other in shade: three tones and no fourth */
  float hi = max(step(mix(.58, .30, sk), up), step(.88, dn))*(1.-dull), md = max(step(.30, dn), sk); vec3 o = mix(c*vec3(.235,.235,.345), c*vec3(.70,.67,.68), md); /* what lies in shade is cool */ o = mix(o, c*mix(vec3(1.52,1.44,1.32), vec3(1.24,1.20,1.12), sk), hi);
  float br = texture2D(uPaint, vO.xz*.055+vO.y*.041).r, bed = fract(dot(vO, vAx)*1.55+dot(vO, vec3(.31,.0,.23))+(br-.5)*.7); if(sk < .5) o *= mix(.90, 1.03, step(.40, bed)); /* one or two broad beds across the short way, hard-edged; fine lines along it make a plank of it */ o *= mix(vec3(.72,.66,.66), vec3(1.), smoothstep(-.02, .34, vO.y+(br-.5)*.5)); c = o; }
 c *= mix(vec3(1.), vec3(.42,.46,.60), uNight); gl_FragColor = vec4(c, .018);
}`;
const LINE = `${MOVE} uniform float uPxM, uLineW; void main(){ mat4 I = inst(); vec4 mv = modelViewMatrix*(I*vec4(heave(position), 1.)); vec3 o = normalMatrix*(mat3(I)*(mat3(off())*aOut.xyz)); float th = max(uLineW*1.25, 1.35*-mv.z/uPxM);
#ifdef USE_INSTANCING
 th = min(th, length(I[0])*.11); /* a chip far off keeps its colour: a line as thick as itself makes it a black dot */
#endif
 mv.xyz += normalize(o+vec3(0., 0., 1e-4))*th*aOut.w; gl_Position = aOut.w < .01 ? vec4(3., 3., 3., 1.) : projectionMatrix*mv; }`;
/** What someone stands on: a pillar one unit high, or a floe. It stays for a while, so it belongs to this world: lit by its sun, inked and brushed with everything else. */
export function standGeo(d: StoneData, h = 1) { const g = stoneGeo(d), c = g.getAttribute('color'), n = g.getAttribute('normal'), C = new Float32Array(c.count * 3); const rock = c.getX(0) > c.getZ(0); /* its beds are told apart more strongly than in a burst: it stands there for a while, pale against pale paving */ for (let i = 0; i < c.count; i++) [c.getX(i), c.getY(i), c.getZ(i)].forEach((v, k) => { C[i * 3 + k] = rock ? [0.30, 0.27, 0.235][k] * (v / [0.37, 0.32, 0.225][k]) ** 2.1 : v; }); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.deleteAttribute('aPc'); g.deleteAttribute('aOut'); g.scale(1, 1 / h, 1); return g; }
export interface Stone { m: THREE.Mesh; /** seconds since it broke through; 99 for stone that just lies there */ t: { value: number }; /** when it begins to sink */ last: { value: number }; /** where the pieces are that have cracked off */ off: { value: THREE.Matrix4[] }; /** says what ground it comes out of */ from(g: Ground): void }
const mats = (still: boolean) => { const t = { value: still ? 99 : 0 }, last = { value: 1.05 }, off = { value: [new THREE.Matrix4(), new THREE.Matrix4()] }, body = { value: null as any }, skin = { value: null as any }, side = { value: null as any }, from = (g: Ground) => { [body.value, skin.value, side.value] = GROUNDS[g]; }, un = { ...U, uT: t, uLast: last, uOff: off, uBody: body, uSkin: skin, uSide: side } as any; from('stone'); return { t, last, off, from, a: new THREE.ShaderMaterial({ uniforms: un, vertexShader: VERT, fragmentShader: FRAG }), b: new THREE.ShaderMaterial({ uniforms: un, vertexShader: LINE, fragmentShader: 'uniform float uNight; void main(){ gl_FragColor = vec4(vec3(.022,.013,.011)*(1.-.5*uNight), .016); }', side: THREE.BackSide }) }; };
export function stone(g: THREE.BufferGeometry, still = false): Stone { const q = mats(still), m = new THREE.Mesh(g, q.a), l = new THREE.Mesh(g, q.b); m.frustumCulled = l.frustumCulled = false; m.add(l); return { m, t: q.t, last: q.last, off: q.off, from: q.from }; }
/** A crag breaks: `t` seconds after it does so the top third has flown on the way of the blow, turning over, and what was under it slides off to the side the eye is not on. Both come to lie on the ground. */
export function crackOff(g: THREE.BufferGeometry, off: THREE.Matrix4[], t: number) { (g.userData.mid as (THREE.Vector3 | null)[]).forEach((c, i) => { const m = off[i].identity(), [vx, vy, vz, spin, wait, low] = i ? [0.5, 1.7, 2.5, 4.6, 0, 0.16] : [1.0, 0.9, 0.35, 2.3, 0.10, 0.20]; let q = t - wait; if (!c || q <= 0) return; const fall = (vy + Math.sqrt(vy * vy + 2 * 11 * Math.max(0.01, c.y - low))) / 11; q = Math.min(q, fall); TURN.makeRotationFromEuler(i ? EUL.set(spin * q, 0, -0.6 * q) : EUL.set(0.5 * q, 0, -spin * q)); m.makeTranslation(c.x + vx * q, c.y + vy * q - 5.5 * q * q, c.z + vz * q).multiply(TURN).multiply(SHIFT.makeTranslation(-c.x, -c.y, -c.z)); }); }
const TURN = new THREE.Matrix4(), SHIFT = new THREE.Matrix4(), EUL = new THREE.Euler();
/** Many of one stone, each with its own place: [stone, line]. They share the places. */
export function stones(g: THREE.BufferGeometry, n: number): [THREE.InstancedMesh, THREE.InstancedMesh] { const q = mats(true), a = new THREE.InstancedMesh(g, q.a, n), b = new THREE.InstancedMesh(g, q.b, n); b.instanceMatrix = a.instanceMatrix; a.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); (q.a.uniforms.uBody as any).value = new THREE.Vector3(1, 1, 1); /* each has its own tint */ a.frustumCulled = b.frustumCulled = false; return [a, b]; }
