import * as THREE from 'three';
import { fbm, noise2, RNG, clamp } from '../core/math';
import { HALF } from '../world/layout';

const c = (hex: number) => new THREE.Color(hex);
export const glsl3 = (hex: number) => { const k = c(hex); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`; };

function noiseTexture() {
  const n = 256, d = new Uint8Array(n * n * 4), r = new RNG(7);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = (y * n + x) * 4, u = x / n, v = y / n;
    d[k] = clamp(0.5 + 0.95 * fbm(u * 4, v * 4, 5, 4)) * 255;                        // cloud
    d[k + 1] = clamp(0.5 + 0.5 * noise2(u * 64, v * 64, 64) + 0.35 * (r.next() - 0.5)) * 255; // fibre
    d[k + 2] = clamp(0.5 + 0.8 * fbm(u * 3, v * 40, 3, 0) * (1) ) * 255;                  // streak (seam hidden by use)
    d[k + 3] = r.next() * 255;
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

export const SURVEY_N = 256;
export const surveyData = new Uint8Array(SURVEY_N * SURVEY_N);
export const surveyTex = new THREE.DataTexture(surveyData, SURVEY_N, SURVEY_N, THREE.RedFormat); surveyTex.magFilter = surveyTex.minFilter = THREE.LinearFilter; surveyTex.unpackAlignment = 1; surveyTex.needsUpdate = true;

/** Uniforms shared by every material in the world. */
export const U = {
  uTime: { value: 0 }, uSurvey: { value: surveyTex }, uNoise: { value: noiseTexture() }, uColorAll: { value: 0 },
  uPaper: { value: c(0xeadfc6) }, uInk: { value: c(0x2a2a33) }, uFogCol: { value: c(0xb8cfd6) }, uFog: { value: 0.0011 },
  uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3) }, uSunCol: { value: c(0xffffff) }, uCam: { value: new THREE.Vector3() },
  uSkyTop: { value: c(0x3f7fa8) }, uSkyMid: { value: c(0x9cc8cf) }, uSkyLow: { value: c(0xf2dcb0) }, uNight: { value: 0 },
  uHeight: { value: null as THREE.Texture | null }, uMat: { value: null as THREE.Texture | null }, uTide: { value: 0 }, uWind: { value: 1 }, uSepia: { value: 0 }, uIndoor: { value: 0 },
};

export const INK_PARS = /* glsl */`
uniform sampler2D uSurvey, uNoise; uniform float uTime, uColorAll, uFog, uNight, uSepia, uIndoor, uForce;
uniform vec3 uPaper, uInk, uFogCol, uSunDir, uSunCol, uCam;
float revealAt(vec2 p){
  float m = texture2D(uSurvey, p/${(HALF * 2).toFixed(1)}+.5).r;
  float n = texture2D(uNoise, p/71.).r*.65 + texture2D(uNoise, p/17.).r*.35;
  return clamp(max(smoothstep(n*.8, n*.8+.1, m*1.12-.04), uColorAll), 0., 1.);
}
vec3 inkStage(vec3 col, vec3 wp, vec3 nW, float force){
  float dist = distance(uCam, wp);
  float raw = revealAt(wp.xz), rv = max(raw, force);
  float L = pow(max(dot(col, vec3(.32,.5,.18)), 0.), .5);
  // brush-and-ink reading of the same lighting: three washes plus hatching that follows the form
  float n = texture2D(uNoise, wp.xz/23. + wp.y*.021).r;
  float t = L*(1.-uNight*.15) + (n-.5)*.22 - (1.-abs(nW.y))*.2;
  float wash = .2 + .34*smoothstep(.2,.3,t) + .26*smoothstep(.4,.5,t) + .2*smoothstep(.6,.72,t);
  float hf = mix(1.6, .35, smoothstep(12., 140., dist));
  float h = abs(fract(dot(wp, vec3(.62,1.25,.46))*hf + n*1.4) - .5)*2.;
  float hatch = smoothstep(.0,.5, h + smoothstep(.22,.5,t)*1.2);
  wash *= mix(.66, 1., mix(hatch, 1., smoothstep(120.,260.,dist)));
  vec3 ink = mix(uInk, uPaper, wash);
  float f = 1. - exp(-pow(dist*uFog*1.35, 1.35));
  ink = mix(ink, uPaper*(1.-uNight*.45), clamp(f*1.15,0.,.94));
  // wet pigment gathers at the edge of a wash
  float edge = rv*(1.-rv)*4.*(1.-force);
  vec3 c2 = col*(1.-edge*.45);
  float gather = smoothstep(uCam.y+60., -10., wp.y);
  c2 = mix(c2, uFogCol, clamp(f*mix(.75,1.,gather),0.,.93)*(1.-uIndoor));
  vec3 outc = mix(ink, c2, rv);
  float rim = smoothstep(${(HALF - 74).toFixed(1)}, ${(HALF - 6).toFixed(1)}, max(abs(wp.x),abs(wp.z)) + (n-.5)*46.)*(1.-uIndoor);
  outc = mix(outc, uPaper*(1.-uNight*.5), rim);
  return mix(outc, vec3(dot(outc, vec3(.35,.5,.15)))*vec3(1.16,.98,.74), uSepia);
}
`;

const LAMBERT = (THREE.ShaderChunk as any).lights_lambert_pars_fragment.replace(
  'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
  'float dn = dot( geometryNormal, directLight.direction ); float dotNL = mix( smoothstep( -.04, .16, dn )*.62 + smoothstep( .38, .62, dn )*.38, saturate(dn), .25 );');

/** Animation-cel light: two flats and a hard terminator. */
const CEL = 'float gLit = 0.;\n' + (THREE.ShaderChunk as any).lights_lambert_pars_fragment.replace(
  'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
  `float dn = dot( geometryNormal, directLight.direction ); float ew = max( fwidth( dn ), .004 ); float dotNL = smoothstep( -ew, ew, dn - .055 ); // a drawn edge: one pixel soft at any distance
  if( vFace.z > .98 ){ // a face is lit as one shape, the way it would be painted: no shadow edge ever crosses the eyes, nose or mouth
    float on = smoothstep( -.86, -.74, dot( normalize( vFwd ), directLight.direction ) );
    dotNL = mix( dotNL, on, step( length( vec2( vFace.x/.056, ( vFace.y-.074 )/.082 ) ), 1. ) );
  }
  float pm = vFace.w-2.*step( 1.5, vFace.w ), pw = clamp( fwidth( vFace.w ), .004, .06 ); dotNL *= .92*(1.-smoothstep( .5-pw, .5+pw, pm )); gLit = max( gLit, dotNL/.92*smoothstep( .02, .2, max( directLight.color.r, directLight.color.g ) ) );`);

export interface InkOpts { color?: number; vertexColors?: boolean; side?: THREE.Side; force?: number; wind?: number; emissive?: number; emissiveIntensity?: number; flat?: boolean; transparent?: boolean; opacity?: number; pre?: string; colorFrag?: string; vertPars?: string; vert?: string; uniforms?: Record<string, { value: any }>; key?: string; map?: THREE.Texture; alphaTest?: number; glow?: boolean; upNormal?: boolean; cel?: { value: number } }
export function inkMat(o: InkOpts = {}) {
  const m = new THREE.MeshLambertMaterial({ color: o.color ?? 0xffffff, vertexColors: o.vertexColors ?? false, side: o.side ?? THREE.FrontSide, flatShading: o.flat ?? false, transparent: o.transparent ?? false, opacity: o.opacity ?? 1, emissive: o.emissive ?? 0, emissiveIntensity: o.emissiveIntensity ?? 1, map: o.map ?? null, alphaTest: o.alphaTest ?? 0 });
  const force = { value: o.force ?? 0 }; m.userData.force = force;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uForce: force }, o.cel ? { uShade: o.cel } : {}, o.uniforms ?? {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; uniform float uTime, uWind;\n${o.vertPars ?? ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vert ?? ''}${o.wind ? `
        { vec3 ip = vec3(0.);
        #ifdef USE_INSTANCING
          ip = instanceMatrix[3].xyz;
        #endif
          float k = ${o.wind.toFixed(3)}*uWind*max(0.,transformed.y); float ph = ip.x*.13+ip.z*.17+transformed.x*.35+transformed.z*.3;
          transformed.x += k*(sin(uTime*1.3+ph)+.4*sin(uTime*3.1+ph*2.3)); transformed.z += k*.6*cos(uTime*1.1+ph*1.3); }` : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 w4 = vec4(transformed,1.);
        #ifdef USE_INSTANCING
          w4 = instanceMatrix*w4;
        #endif
          vWP = (modelMatrix*w4).xyz; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; ${o.cel ? 'uniform float uShade;' : ''}\n${INK_PARS}\n${o.pre ?? ''}`)
      .replace('#include <normal_fragment_begin>', o.upNormal ? 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;' : '#include <normal_fragment_begin>')
      .replace('#include <lights_lambert_pars_fragment>', o.cel ? CEL : LAMBERT)
      .replace('#include <lights_fragment_begin>', o.cel ? THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*;/, 'directLight.color *= uShade;').replace('getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal )', 'getHemisphereLightIrradiance( hemisphereLights[ i ], normalize( geometryNormal * .3 + hemisphereLights[ i ].direction * .7 ) )') : THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\( directionalShadowMap[^;]*) : 1\.0;/, 'directLight.color *= ( directLight.visible && receiveShadow ) ? mix( $1, 1., smoothstep( 66., 86., distance( vWP.xz, uCam.xz ) ) ) : 1.0;'))
      .replace('#include <color_fragment>', `#include <color_fragment>\n${o.colorFrag ?? ''}`)
      .replace('#include <lights_fragment_end>', o.cel ? '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= mix( vec3( 1. ), vFace.w > 1.5 ? vec3( 1.72, 1.34, 1.14 ) : vFace.z > .4 ? mix( vec3( 3.5, 3., 3.15 ), vec3( 1.7, 1.45, 1.4 ), smoothstep( .008, .09, dot( diffuseColor.rgb, vec3( .3, .5, .2 ) ) ) ) : mix( vec3( 2.5, 2.15, 2.2 ), vec3( 1. ), smoothstep( .012, .085, dot( diffuseColor.rgb, vec3( .3, .5, .2 ) ) ) ), 1.-gLit );' : '#include <lights_fragment_end>')
      .replace('#include <opaque_fragment>', `outgoingLight = inkStage(outgoingLight, vWP, inverseTransformDirection(normal, viewMatrix), uForce);\n${o.glow ? 'outgoingLight += totalEmissiveRadiance*.6;' : ''}\n#include <opaque_fragment>\n${o.cel ? 'gl_FragColor.a = 0.;' : ''}`);
  };
  m.customProgramCacheKey = () => `ink:${o.key ?? ''}:${o.upNormal ? 'u' : ''}${o.cel ? 'c' : ''}:${o.wind ?? 0}:${o.glow ? 1 : 0}`;
  return m;
}

/** Ground colour, shared by the terrain and the grass so blades melt into the hill. */
export const GROUND = /* glsl */`
uniform sampler2D uMat;
vec3 groundColor(vec2 p, float h, vec3 n, float tide, out float grassy){
  vec4 m = texture2D(uMat, p/${(HALF * 2).toFixed(1)}+.5);
  float a = texture2D(uNoise, p/97.).r, b = texture2D(uNoise, p/19.).r, d = texture2D(uNoise, p/5.3).r;
  float hi = smoothstep(18., 74., h + (a-.5)*30.);
  vec3 low = mix(${glsl3(0x6f9a4a)}, ${glsl3(0x9fb256)}, smoothstep(.4,.62,a*.6+b*.4));
  vec3 high = mix(${glsl3(0x7f9657)}, ${glsl3(0xb9a95e)}, smoothstep(.38,.6,b*.5+a*.5));
  vec3 g = mix(low, high, hi);
  g = mix(g, ${glsl3(0x44703f)}, smoothstep(.35,.7,m.a+(b-.5)*.4)*.75);
  g *= .9 + .2*step(.52, d*.6+b*.4);
  float wet = smoothstep(1.15, .1, h - tide + (b-.5)*.5);
  vec3 sand = mix(${glsl3(0xdcc48c)}, ${glsl3(0xc9aa74)}, smoothstep(.45,.6,b)); sand = mix(sand, ${glsl3(0x7d6a50)}, wet*.8);
  sand *= mix(1., .96, smoothstep(.4,.6,d)); float s = smoothstep(.35,.6,m.r+(b-.5)*.5); g = mix(g, sand, s);
  vec3 pad = mix(${glsl3(0xa3b85c)}, ${glsl3(0xbfca68)}, smoothstep(.45,.55,b)); float rw = abs(fract(p.y*.36+a*4.+(d-.5)*.07)-.5)*2.; pad = mix(pad, mix(${glsl3(0x6d8c46)}, ${glsl3(0x8a7850)}, step(.55,d)*.5), smoothstep(.5,.4,rw)*smoothstep(.95,.985,n.y)*(1.-smoothstep(70.,130.,distance(p,uCam.xz))*.7)); float pd = smoothstep(.36,.42,m.g+(d-.5)*.34); g = mix(g, pad, pd);
  float pt = smoothstep(.35,.55,m.b+(d-.5)*.35); g = mix(g, mix(${glsl3(0xd0b283)}, ${glsl3(0xc4a274)}, smoothstep(.35,.65,d)), pt);
  float rk = smoothstep(.80,.70, n.y + (b-.5)*.14 + (d-.5)*.06);
  float band = texture2D(uNoise, vec2(p.x*.004+p.y*.004, h*.045)).r;
  vec3 rock = mix(${glsl3(0x8c7f7a)}, ${glsl3(0xb9a48c)}, smoothstep(.42,.58,band)); rock = mix(rock, ${glsl3(0x5f5a66)}, smoothstep(.56,.66,band*.5+d*.5)*.6);
  g = mix(g, rock, rk);
  grassy = (1.-s)*(1.-pd)*(1.-pt)*(1.-rk);
  return g;
}
`;
