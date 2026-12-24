// What a face does with its flesh. The brow mass comes down in anger, cheeks lift in a laugh, a dropped jaw hollows them: eight shapes, baked by
// tools/blender/cast/mimic.py, that move skin, hair, beard and outline together before anything is drawn on them. How strong each one is follows from
// the row of `EX` the face is showing (face.ts), so a mood never has to be written down twice.
import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import { MIM } from './mimic.data';
import type { FaceU } from './face';
let tex: THREE.DataTexture | null = null;
function map() {
  if (tex) return tex; const W = MIM.w * MIM.n, n = W * MIM.h, b = unzlibSync(Uint8Array.from(atob(MIM.z), c => c.charCodeAt(0))), d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) d[i * 4 + k] = b[i + n * k]; d[i * 4 + 3] = 255; }
  tex = new THREE.DataTexture(d, W, MIM.h); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true; return tex;
}
export interface MimicU { uMimT: { value: THREE.Texture }; /** how large the head is, its chin, its mouth, its nose */ uMimA: { value: THREE.Vector4 }; /** the eight weights of the person's left side, then of the right one */ uMimW: { value: THREE.Vector4[] } }
export const mimicSet = (cy = 0.006, my = 0.04, ny = 0.055): MimicU => ({ uMimT: { value: map() }, uMimA: { value: new THREE.Vector4(1.21, cy, my, ny) }, uMimW: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) } });
const f = (v: number) => v.toFixed(5), [CY, MY, NY, EY] = MIM.at;
/** Declarations, for the vertex shader. `eyes` if the shader does not know the face's own numbers yet. */
export const MIMIC_PARS = `uniform sampler2D uMimT; uniform vec4 uMimA, uMimW[4], uEy, uMu, uMo[3];
vec3 mimic(vec3 q, bool skin){ float a = atan(abs(q.x), q.z+.012); if(a > ${f(MIM.a)}) return vec3(0.); float y = q.y, h = y < uMimA.y ? ${f(CY)}+y-uMimA.y : y < uMimA.z ? mix(${f(CY)}, ${f(MY)}, (y-uMimA.y)/(uMimA.z-uMimA.y)) : y < uMimA.w ? mix(${f(MY)}, ${f(NY)}, (y-uMimA.z)/(uMimA.w-uMimA.z)) : y < uEy.y ? mix(${f(NY)}, ${f(EY)}, (y-uMimA.w)/(uEy.y-uMimA.w)) : ${f(EY)}+y-uEy.y;
  float v = (h-(${f(MIM.y0)}))/${f(MIM.y1 - MIM.y0)}; if(v < 0. || v > 1.) return vec3(0.); vec2 g = vec2(clamp(a*${f(MIM.w / MIM.a)}, .5, ${f(MIM.w - 0.5)})*${f(1 / MIM.w / MIM.n)}, v); float sd = smoothstep(-.012, .012, q.x); vec3 d = vec3(0.);
  for(int k=0;k<${MIM.n};k++){ float w = mix(uMimW[2+k/4][k%4], uMimW[k/4][k%4], sd); if(w > .004) d += w*(textureLod(uMimT, g+vec2(float(k)*${f(1 / MIM.n)}, 0.), 0.).xyz*255.-128.); } d *= ${f(MIM.top / 127.5)}; d.x *= sign(q.x); return d; }
`;
/** Runs once the bones have moved a point, before the cloth is hung. */
export const MIMIC = `if(aFace.z > .9 && aFace.w > 1.5 && aFace.z < 1.2 || aFace.z > .42 && aFace.z < .56 && skinIndex.x > 1.5){ bool sk = aFace.z > .8; float hz = sk ? aFace.z-1. : (aFace.z-.5)/.3; vec3 q = vec3(aFace.x, sk ? aFace.y : aFace.y+max(0., -hz)*.12, hz), md = mimic(q, sk);
  if(!sk) md *= 1.-.75*smoothstep(uEy.y-.010, uEy.y+.012, q.y); /* a fringe hangs in front of the brow, it does not ride on it */
  else if(uMo[1].x-uMo[1].y > .0012 && abs(q.x) < .06 && q.z > .03 && q.y < uMimA.w){ /* an open mouth is a hole: seen from the side it cuts into the outline between the lips, or it is a patch painted on a cheek */ float dv = abs(dot(normalize(normalMatrix*(mat3(skinMatrix)*vec3(1.,0.,0.))), normalize((modelViewMatrix*vec4(transformed, 1.)).xyz))), k = smoothstep(.62, .92, dv); if(k > 0.){ float xl = uMo[0].x*uMu.y, wd = uMo[0].z*uMu.y-xl, s = clamp((q.x/(1.+.62*k)-xl)/wd, 0., 1.), t = clamp(s+uMo[1].w*4.*s*(1.-s), 0., 1.), kk = max(4.*t*(1.-t), 0.), b = uMu.x+mix(uMo[0].y, uMo[0].w, s), inn = min(b+uMo[1].x*pow(kk, .85)-q.y, q.y-b-uMo[1].y*pow(kk, uMo[1].z)); md.z -= k*smoothstep(-.0012, .0030, inn)*clamp((uMo[1].x-uMo[1].y)*.95, 0., .0115); } }
  transformed += mat3(skinMatrix)*(md*uMimA.x); }
`;
const c1 = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** From the numbers of one drawn face (rows of `EX`, eased) to the weights: brow down, brow up, smile, squint, jaw, frown, pucker, sneer. A soft face
 * folds less: `fem` a young woman's, `kid` a child's, whose cheeks go up all the higher. */
export function mimicOf(u: MimicU & FaceU, x: number[], fem = 0, kid = 0) {
  const fold = 1 - 0.35 * fem - 0.35 * kid * (1 - fem), ball = 1 + 0.25 * kid;
  const W = u.uMimW.value, open = c1(x[33] / 0.3, 0, 1.25), wide = (x[19] - x[17]) / 2, sneer = c1((x[29] - 0.9) / 1.0) * c1((x[21] - x[22]) * 90, 0.35, 1), puck = c1((0.80 - wide) / 0.26) * c1(open * 2.2);
  for (const [i, l, b, c] of [[0, 0, 6, 20], [2, 3, 10, 18]] as const) { const inn = x[b] * 1000, outr = x[b + 1] * 1000, cy = x[c] * 1000, down = c1(-inn / 11, 0, 1.15), up = c1((inn * 0.6 + outr * 0.4) / 8.5, 0, 1.2), smile = c1((cy - 1.2) / 5.4, 0, 1.2), sq = c1((0.72 - x[l + 2]) / 0.95, 0, 1); W[i].set(down * fold, up, smile * ball, sq); W[i + 1].set(open * (1 - 0.55 * smile), c1(-cy / 3.0, 0, 1.1) * fold, puck * (1 - smile), sneer * fold); }
}
