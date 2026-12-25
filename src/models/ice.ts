// Ice, modelled in Blender (tools/blender/fx/ice.py) and coloured as a drawing is: a pale blue top with a facet or two laid on it, a blue-green body under a bright rim, one flaw, foam where it meets the water. A plate is never blown up from nothing: it grows in four drawings and goes in two.
import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import { LAID } from '../core/origin';
import { inkMat } from '../render/ink';
import { COLUMN, FLOES } from './ice.data';
import type { StoneData } from './stone';
/** One colour for each kind of face: top, lit facet, turned facet, rim, band under the rim, body, flaw, foam, lip of the flaw, side of a column, inside of a break. */
const PAL = [0x9ccbde, 0xb8dfeb, 0x74afcb, 0xf0fafb, 0x58a6bb, 0x24687e, 0x2f7794, 0xf0f7f4, 0xf0fafb, 0x8cc4d8, 0x57a3b8].map(h => new THREE.Color(h));
function geo(d: StoneData, h = 1) {
  const b = unzlibSync(Uint8Array.from(atob(d.z), c => c.charCodeAt(0))), { n, t } = d; let at = 0; const take = (rows: number, k: number) => { const o = new Uint8Array(rows * k); for (let j = 0; j < k; j++) for (let i = 0; i < rows; i++) o[i * k + j] = b[at++]; return o; };
  const q = new Int16Array(take(n, 6).buffer); for (let i = 3; i < q.length; i++) q[i] += q[i - 3]; const ix = new Uint16Array(take(t * 3, 2).buffer); for (let i = 1; i < ix.length; i++) ix[i] += ix[i - 1]; const P = new Float32Array(t * 9), C = new Float32Array(t * 9), K = new Float32Array(t * 3);
  for (let i = 0; i < t * 3; i++) { const k = b[at + Math.floor(i / 3)]; K[i] = k; PAL[k].toArray(C, i * 3); P[i * 3] = q[ix[i] * 3] / 1000; P[i * 3 + 1] = q[ix[i] * 3 + 1] / 1000 / h; P[i * 3 + 2] = q[ix[i] * 3 + 2] / 1000; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aK', new THREE.BufferAttribute(K, 1)); g.computeVertexNormals(); return g;
}
/** Its own light: two tones on top, two on each side, told apart by where a face looks on the page and not by how far it is turned to the sun, or every plate is one white sheet by day, pink at dusk and a lamp at night. */
const LOOK = /* glsl */`{ float lit = step( .34, dot( reflectedLight.directDiffuse, vec3( 1. ) )/max( dot( diffuseColor.rgb, vec3( 1. ) ), .002 ) ), kt = floor( vK+.5 ), flat_ = kt < 3.5 || kt == 6. || kt == 7. || kt == 8. ? 1. : 0.; vec3 sl = ( viewMatrix*vec4( uSunDir, 0. ) ).xyz, kd = normalize( vec3( clamp( sl.x*2.4, -.8, .8 ), .35, .42 ) ), ic = vColor.rgb; float dn = dot( normalize( normal ), kd );
  if( kt == 9. ) ic = mix( vec3( .072, .246, .366 ), mix( vec3( .195, .456, .584 ), vec3( .482, .738, .807 ), step( .74, dn ) ), step( .34, dn ) ); /* three tones round a column, no fourth */ else if( flat_ < .5 ) ic *= mix( .66, 1.12, step( .42, dn ) );
  float low = smoothstep( .1, .7, uLow ), day = 1.-uNight, up_ = kt == 1. || kt == 3. || kt == 8. ? 1. : 0.;
  ic *= mix( vec3( .60, .70, .86 ), vec3( 1. ), max( lit, 1.-flat_ )*day+uNight*( .5+.5*lit ) ); /* a shadow on it is blue */
  if( kt < 2.5 ) ic *= mix( vec3( 1. ), kt == 1. ? vec3( .80, .91, .96 ) : vec3( .60, .80, .91 ), day*( 1.-low ) ); /* noon bleaches: the top is bluer than it should look, or only the rim is left to see */
  ic *= mix( mix( vec3( 1.03 ), vec3( .70, .66, .84 ), low ), vec3( .25, .345, .47 ), uNight ); ic = mix( ic, uSunCol*vec3( .62, .52, .46 ), low*day*lit*up_*.55 ); /* a low sun catches the rim and the raised facet, the rest keeps its blue */
  outgoingLight = ic; }`;
export function iceMat() {
  const m = inkMat({ vertexColors: true, key: 'ice', force: 1, pre: 'flat varying float vK;', vertPars: LAID + 'attribute float aK; flat varying float vK;', vert: 'vK = aK; if( aK > 6.5 && aK < 7.5 ){ vec4 wq = modelMatrix*vec4( position, 1. ); transformed.y += ( .05*sin( ( wq.x+uOrg.x )*.21+uTime*.9 )+.05*sin( ( wq.z+uOrg.y )*.17-uTime*.7 )+.03 )/length( modelMatrix[1].xyz ); } /* foam lies on the wave, as water.ts lifts it */', vertEnd: 'if( aK > 5.5 && aK < 8.5 ) gl_Position.z -= .0006*gl_Position.w;' }), base = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { base.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('if( uGlow.w > .01 ){ float gr', LOOK + ' if( uGlow.w > .01 ){ float gr').replace('#include <common>', '#include <common>\n').replace(/void main\(\) \{/, 'void main() { bool wash = vK > 6.5 && vK < 7.5; if( wash && texture2D( uNoise, laidK( vWP.xz, .31 )+floor( uTime*4. )*.037 ).r < .40 ) discard;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif( wash ) gl_FragColor.a = .8; /* foam is water to the pen, or it draws round every scrap */'); };
  return m;
}
const made: THREE.BufferGeometry[][] = []; let col: THREE.BufferGeometry | null = null;
/** How far its top stands out of the water. */
export const RISE = 0.16;
export const column = () => (col ??= geo(COLUMN, 7.1));
/** The drawing of a plate `t` seconds after the water froze, one drawing every `hold` seconds; `gone` from 0 to 1 while it breaks up. */
export function grow(m: THREE.Mesh, t: number, gone = 0, hold = 0.045) { const v = (m.userData.v ??= Math.random() < 0.5 ? 0 : 1), L = (made[v] ??= FLOES[v].map(d => geo(d))); m.visible = t >= 0; m.geometry = L[gone > 0.3 ? 5 : gone > 0 ? 4 : Math.min(3, Math.max(0, Math.floor(t / hold)))]; }
export function plate(mat: THREE.Material) { const m = new THREE.Mesh(undefined, mat); m.receiveShadow = true; grow(m, 0); return m; }
