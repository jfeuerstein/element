import * as THREE from 'three';
import { clamp, lerp, RNG, smooth, TAU } from '../core/math';
import { Geo } from '../models/geo';
import type { Physics } from '../world/physics';
import { FALL, RIVER_STONES } from '../world/river';
import type { Terrain } from '../world/terrain';
import { FLORA } from './flora';
import { INK_PARS, U } from './ink';
import { ME } from './water';

/**
 * The Long Argument, the fall under the Tollgate. Its rock is modelled (tools/blender/props/m_falls.py, laid into the hill), the water is built here, round that rock: whoever moves a ledge there moves the lines in BODIES with it.
 * Two waters come over the lip, a leaning prow of stone between them. The broad one falls in one leap, the narrow one is broken on a ledge, a thin one runs down beside; below they meet on a second ledge and part again into the pool.
 * Every body of water is a closed skin with a thickness, so it holds from the side and from behind; what is drawn on it runs by the time the water has been under way, so it stretches as it gets faster. All of it is one mesh, solid, with torn edges cut out of it.
 * Places are in metres from FALL: x to the right as seen from the pool, y up from its level, z out of the hill.
 */
type Row = [x: number, y: number, z: number, half: number, thick: number];
interface Body { p: Row[]; /** how fast it is already when it starts */ v: number; /** how much of it is white at the start and at the end */ foam: [number, number]; ribs: number }
const BODIES: Body[] = [
  // the broad one, a single leap to the lower ledge
  { p: [[-2.8, 24.44, -8.2, 5.3, 0.05], [-2.8, 24.46, -3.2, 5.3, 0.10], [-2.8, 24.32, -1.5, 5.2, 0.20], [-2.8, 23.95, -0.45, 5.05, 0.32], [-2.85, 23.0, 0.35, 4.85, 0.42], [-2.9, 21.2, 1.05, 4.6, 0.50], [-3.0, 18.4, 1.75, 4.35, 0.56], [-3.05, 14.8, 2.35, 4.2, 0.60], [-3.1, 11.0, 2.85, 4.2, 0.62], [-3.1, 6.5, 3.3, 4.4, 0.62]], v: 2.2, foam: [0, 0.6], ribs: 5 },
  // the narrow one, to the upper ledge, over it, and down again
  { p: [[7.0, 24.44, -9.6, 2.75, 0.05], [7.0, 24.46, -4.9, 2.75, 0.10], [7.05, 24.28, -3.4, 2.7, 0.22], [7.1, 23.8, -2.4, 2.6, 0.32], [7.2, 22.6, -1.7, 2.4, 0.38], [7.3, 20.2, -1.1, 2.2, 0.42], [7.35, 17.2, -0.65, 2.1, 0.44], [7.35, 14.3, -0.35, 2.2, 0.44]], v: 2.2, foam: [0, 0.55], ribs: 3 },
  { p: [[7.3, 14.62, -1.6, 1.6, 0.05], [7.35, 14.78, -0.2, 2.2, 0.16], [7.6, 14.74, 1.8, 2.4, 0.16], [7.8, 14.62, 3.1, 2.35, 0.20], [7.85, 14.1, 4.0, 2.2, 0.28], [7.9, 12.9, 4.6, 2.0, 0.34], [7.9, 10.6, 5.1, 1.85, 0.36], [7.9, 6.5, 5.6, 2.0, 0.36]], v: 2.6, foam: [0.75, 0.55], ribs: 3 },
  // the thin one, out of its notch and over the step beside
  { p: [[-10.0, 24.44, -8.6, 0.62, 0.05], [-10.0, 24.44, -1.6, 0.62, 0.10], [-10.0, 24.05, -0.1, 0.58, 0.18], [-10.0, 22.8, 1.1, 0.52, 0.22], [-10.0, 19.6, 1.9, 0.48, 0.24], [-10.0, 15.2, 2.5, 0.50, 0.24], [-10.0, 10.5, 2.9, 0.62, 0.24]], v: 2.0, foam: [0, 0.45], ribs: 1 },
  { p: [[-10.0, 10.95, 1.8, 0.7, 0.05], [-9.9, 11.08, 3.2, 1.0, 0.12], [-9.7, 10.95, 4.3, 0.95, 0.16], [-9.4, 10.3, 5.1, 0.8, 0.22], [-9.1, 8.8, 5.6, 0.7, 0.24], [-8.9, 6.5, 6.0, 0.8, 0.24]], v: 2.2, foam: [0.7, 0.45], ribs: 1 },
  // the lower ledge gives it all to the pool in three
  { p: [[-6.6, 7.0, 1.4, 2.4, 0.05], [-6.7, 7.22, 3.2, 3.2, 0.20], [-6.8, 7.14, 6.2, 3.1, 0.18], [-6.9, 6.98, 8.0, 2.9, 0.24], [-7.0, 6.3, 9.1, 2.7, 0.34], [-7.05, 4.6, 9.85, 2.5, 0.42], [-7.1, 2.2, 10.3, 2.5, 0.46], [-7.1, -0.7, 10.6, 2.7, 0.46]], v: 3, foam: [0.85, 0.6], ribs: 4 },
  { p: [[-1.4, 6.8, 1.4, 2.4, 0.05], [-1.4, 7.0, 3.2, 2.7, 0.20], [-1.4, 6.92, 7.2, 2.5, 0.18], [-1.4, 6.74, 9.2, 2.25, 0.24], [-1.4, 6.0, 10.35, 2.05, 0.34], [-1.4, 4.2, 11.1, 1.9, 0.40], [-1.4, 2.0, 11.5, 1.9, 0.42], [-1.4, -0.7, 11.8, 2.1, 0.42]], v: 3, foam: [0.85, 0.55], ribs: 3 },
  { p: [[7.9, 6.9, 4.0, 1.7, 0.05], [7.9, 7.12, 5.4, 2.5, 0.18], [8.0, 7.04, 7.2, 2.4, 0.18], [8.05, 6.8, 8.5, 2.1, 0.24], [8.1, 5.9, 9.5, 1.85, 0.32], [8.1, 4.0, 10.2, 1.65, 0.36], [8.1, 1.8, 10.6, 1.65, 0.38], [8.1, -0.7, 10.85, 1.85, 0.38]], v: 2.8, foam: [0.8, 0.55], ribs: 2 },
];
/** Where water strikes: the middle, half the length of the line, how far the foam goes out from it, how high the spray. */
const FEET: [x: number, y: number, z: number, half: number, out: number, up: number][] = [
  [-3.1, 7.32, 3.4, 4.1, 1.5, 1.15], [7.3, 14.95, -0.2, 1.9, 1.0, 0.8], [7.9, 7.28, 5.6, 1.8, 1.0, 0.8], [-10.0, 11.18, 3.0, 0.5, 0.7, 0.5], [-8.9, 7.4, 6.0, 0.7, 0.7, 0.5],
  [-7.1, 0.03, 10.7, 2.5, 4.6, 1.3], [-1.4, 0.045, 11.9, 1.9, 5.2, 1.3], [8.1, 0.035, 10.95, 1.6, 4.2, 1.1],
];
/** What one stands on: x, z from FALL, half sizes, foot, top, and how it is turned. The bed at the lip is the ground itself (river.ts). */
const SOLID: [x: number, z: number, hw: number, hd: number, y0: number, y1: number, yaw: number][] = [
  [-2.8, -4.6, 5.0, 3.4, 0, 23.7, 0], [7.8, -5.4, 2.7, 2.4, 0, 23.7, 0], [-10.8, -6.5, 3.0, 7.2, 0, 26.2, -0.12], [-16.2, -8, 2.9, 5.6, 0, 23.6, -0.3], [12.6, -6.8, 2.3, 7.2, 0, 27.2, 0.12], [17.2, -8.4, 2.9, 5.8, 0, 25.0, 0.3], [3.8, -2.4, 1.4, 4.4, 0, 27.6, 0],
  [7.6, -2.6, 3.3, 5.9, 0, 14.6, 0], [12.4, -3, 1.9, 5.6, 0, 12.2, 0.2], [-9.2, -2, 2.1, 6.3, 0, 10.9, -0.1], [-7.5, 1, 3.2, 7.1, -2, 6.95, -0.08], [-1.5, 1.6, 3.1, 7.7, -2, 6.72, 0], [3.4, 0.6, 2.1, 6.4, -2, 8.3, 0], [8.2, 1.2, 3.2, 7.2, -2, 6.88, 0.06], [-12.8, 0, 2.6, 6, -2, 6.0, -0.3], [13.2, -0.4, 2.5, 6, -2, 7.4, 0.3],
];

/** How many drawings a second the water is made of. */
const DRAWN = 14;
const vert = `attribute vec4 aA, aC; varying vec4 vA, vC; varying vec3 vWP, vN; uniform float uTime;
void main(){
  vA = aA; vC = aC; vec3 q = position, n = normal; float t = floor(uTime*${DRAWN}.)/${DRAWN}.;
  if(aC.y > 1.5){ // spray: a scrap of water thrown up, that turns to the eye, opens and is gone. aA: corner, size, how long it lives. normal: how it is thrown
    float a = t/aA.w+aC.z*7.31, k = floor(a), ph = a-k, h = fract(sin(k*12.98+aC.z*78.23)*43758.5), life = aA.w; vec3 v = n*(.75+.5*h); q += vec3((h-.5)*1.1, 0., 0.)+v*ph*life+vec3(0., -${(4.6 / 2).toFixed(2)}*ph*ph*life*life, 0.); vC.x = ph; vC.w = h; vec4 mv = modelViewMatrix*vec4(q, 1.); float r = aA.z*(.50+.80*sqrt(ph)); vec2 way = (modelViewMatrix*vec4(v-vec3(0., 4.6*ph*life, 0.), 0.)).xy; way = normalize(way+vec2(0., .6*length(v))); /* it leans the way it flies */ mv.xy += mat2(way.y, -way.x, way.x, way.y)*aA.xy*r; mv.z += .25; vWP = (modelMatrix*vec4(q, 1.)).xyz; vN = vec3(0., 1., 0.); gl_Position = projectionMatrix*mv; return; }
  if(aC.y < .5){ float g = min(1., aA.z*.12); q += n*(.075*sin(aC.x*9.-t*7.+aA.x*1.9)+.05*sin(aC.x*17.-t*11.-aA.x*3.1+aC.z))*g; }
  vWP = (modelMatrix*vec4(q, 1.)).xyz; vN = n; gl_Position = projectionMatrix*viewMatrix*vec4(vWP, 1.);
}`;
const frag = `varying vec4 vA, vC; varying vec3 vWP, vN; uniform vec3 uMe, uSkyTop, uSkyMid, uSkyLow; ${INK_PARS}
float cut(float e, float x){ float w = clamp(fwidth(x)*.8, .0015, .25); return smoothstep(e-w, e+w, x); }
float h1(float x){ return fract(sin(x*127.1)*43758.5453); }
float ns(vec2 p){ return texture2D(uNoise, p).r; }
float PX = .01;
/** An edge measured in metres. Never by fwidth: at the border of two lanes that jumps, and leaves a grey hair or a row of specks there. */
float ed(float d){ return smoothstep(-PX, PX, d); }
/** Long strokes that run with the water: q.x across in metres, q.y the time it has been under way. W how far apart, P how often one comes, keep how many of them there are. Each is a needle, blunt in front, that thins out behind. */
float needles(vec2 q, float t, float W, float P, float keep, float seed){ float i = q.x/W, id = floor(i), h = h1(id*.731+seed*17.), h2 = h1(id*.377+seed*5.), a = (q.y-t*(.8+.4*h2))/P+h*9., k = floor(a), f = a-k, hk = h1(fract(k*.0137)+id*.519+seed), x = abs(i-id-.5-(h1(hk*3.1)-.5)*.5)*W, w = W*(.09+.13*h1(hk*7.3))*smoothstep(0.,.50,f)*sqrt(1.-smoothstep(.66,.95,f)); return step(hk, keep)*ed(w-x)*step(.004, w); }
/** A scrap of thrown water, like the splash drawings of a blow: a few tongues of unlike length that fan out of one torn foot, each drawn to a point. Above 0 inside; q from -1 to 1, y the way it flies, open from 0 whole to 1 all gone in shreds. */
float scrap(vec2 q, float h, float open){ vec2 p = q+vec2(0.,.72); float a = atan(p.x, p.y), r = length(p), e = -1., few = h1(h*9.1); for(int i=0;i<5;i++){ float f = float(i), b = h1(h*3.7+f*.31), c = h1(h*5.1+f*.57), at = (f-2.)*mix(.18,.30,few)+(b-.5)*.26+(h-.5)*.34 /* no wider, or the edge of the card cuts them straight */, L = mix(.55, 1.55, c*c)*(1.-.12*abs(f-2.)), u = clamp(r/L, 0., 1.), w = (.10+.13*b)*(.55+.45*u)*(1.-u*u*u); if(r < L) e = max(e, w-abs(a-at-.30*(b-.5)*u*u)*r); } e = max(e, .26-length((p-vec2(0.,.16))*vec2(.60,1.))); return e-.34*open*(.35+ns(q*.30+h*7.))-.10*max(0., ns(q*.55+h*3.)-.5); }
void main(){
  float t = floor(uTime*${DRAWN}.)/${DRAWN}., dist = distance(uCam, vWP), px = dist*.0011, lum = dot(uSunCol, vec3(.33))*(1.-uNight*.82), white = 0.; PX = max(px*.75, .004); vec3 N = normalize(vN); if(!gl_FrontFacing) N = -N;
  float rim = 9.; if(vC.y > 1.5 || vC.y < .5 && abs(vN.y) < .55){ /* it parts for the eye: who stands on a ledge has the camera behind him in the fall. Never the sheet he stands in */ vec3 m = uMe+vec3(0.,.9,0.)-uCam, w = vWP-uCam; float L = length(m); if(L < 8.){ float a = dot(w, m)/L; rim = a < L-.4 ? length(w-m/L*a)-1.05-.7*ns(vec2(atan(w.x-m.x/L*a, w.y-m.y/L*a)*.21, t*.31)) : 9.; if(rim < 0.) discard; } }
  vec3 lit = mix(vec3(1.), uSunCol, .35)*(.35+.75*lum), D0 = vec3(.036,.215,.345)*lit, D1 = vec3(.090,.400,.500)*lit, D2 = vec3(.24,.60,.60)*lit;
  float dusk = clamp((uSkyLow.r-uSkyLow.b)*2.,0.,1.)*(1.-uNight); vec3 foam = min(vec3(.90,.95,.92)*(.40+.52*lum), mix(max(uSkyLow,uSkyMid)*1.04+.03, vec3(.115,.175,.225), uNight))*mix(vec3(1.), uSunCol, .3*(1.-uNight))*mix(vec3(1.), vec3(1.02,.90,.98), dusk)*(1.+.35*uNight), foam2 = foam*mix(mix(vec3(.50,.80,.98), vec3(.56,.52,.88), dusk), vec3(.62,.74,.86), uNight), col;
  vec2 sd = normalize(uSunDir.xz+1e-4); float side = dot(N.xz, sd), sd1 = floor(vC.z*512.+.5)/512.; /* a varying that is the same at every corner is still not quite the same in between, and a hash of it is dust */
  if(vC.y < .5){ // a body of water. vA: across, half its width, how far along, how far still to go. vC: time under way, -, seed, how white
    float x = vA.x, s = vA.z, e0 = vA.y-abs(x), seed = sd1*31.7+(x > 0. ? 7.3 : 0.), way = min(1., s*.10);
    // its sides are never still: bites that run down with it, small above, deep below
    float bite = (ns(vec2(vC.x*.55-t*.55, seed*.37))-.32)*1.0*(.25+.75*way)*min(1., vA.y*.42)+(ns(vec2(vC.x*1.3-t*1.3, seed*.61+.2))-.4)*.18*way; float e = e0-max(0., bite);
    if(e < 0. || vWP.y > ${(FALL.lip - 0.3).toFixed(2)} && s < 5.2*ns(vec2(x*.23+sd1, t*.05))-.6 /* it grows out of the river in tongues, not along a seam */) discard; float lw = max(.055, px*1.25);
    // two blues in a few broad lanes, dark in the hollows between the ribs; at the lip it is thin and clear and light comes through
    float lanes = ns(vec2(x*.088+sd1*1.7, (vC.x-t)*.10)), fine = ns(vec2(x*.30+sd1*2.3, (vC.x-t)*.20+.4)), v = lanes*.80+fine*.20, bend = 1.-smoothstep(.5, 3.2, s-4.6+(fine-.5)*4.);
    col = mix(D1, D0, cut(.525, v)); col = mix(col, D2, max(.55*cut(.60, 1.-v), .85*cut(.5, bend)));
    // light on it: the side away from the sun is one step down, cut along a line that follows the ribs
    float shade = cut(.16, -side+(fine-.5)*.5); col *= mix(vec3(1.), vec3(.62,.72,.84), shade*.85*(1.-.5*uNight)); if(!gl_FrontFacing) col *= .8;
    // the pale strokes: few, long, and more where it has just been broken. Low down it is white in tongues that lick up
    float low = 1.-smoothstep(0., 3.4, vA.w), up = smoothstep(4.2, .4, s)*step(.3, vC.w); white = needles(vec2(x, vC.x), t, 1.15, 1.15, .42+.2*vC.w, sd1); white = max(white, needles(vec2(x+.4, vC.x), t*1.1, .55, .8, .16+.26*vC.w, sd1+3.));
    float tong = ns(vec2(x*.30+sd1*5., (vC.x-t)*.42)); white = max(white, cut(.0, low*1.15-.62*tong-.50+.20*fine)); white = max(white, cut(.0, up*.95-.75*tong-.20));
    vec3 fo = mix(foam, foam2, max(shade*.8, .75*cut(.56, fine)*low)); col = mix(col, fo, white*.95);
    col = mix(col, D0*vec3(.50,.58,.70), 1.-ed(min(e, rim)-lw)); // its outline
  } else if(vC.y < 1.5){ // foam on a level water: thick where the fall goes in, then rings that go out, thin and break. vA: along the line, how far it reaches, how far out
    float d = vA.z, l = vA.x, n = ns(vec2(l*.085+sd1*3., d*.10-t*.05)), n2 = ns(vec2(l*.24+sd1, d*.21-t*.14+.3)), R = vA.y, big = smoothstep(1.4, 4., R); float thick = mix(.40, 1.15, big)*(.45+1.2*n)-d; white = cut(0., thick);
    for(int i=0;i<3;i++){ float ph = fract(t*mix(.55,.24,big)+float(i)/3.+sd1), at = mix(.2,.8,big)+ph*(R-.6), w = mix(.05,.15,big)*(1.-ph)*(.5+n2)+px*.6; float q = d-at+(n-.5)*mix(.7,1.9,big)+(n2-.5)*.5; white = max(white, (1.-cut(w, abs(q)))*cut(.34+.30*ph, n2)); }
    if(white < .5) discard; col = mix(foam, foam2, (1.-cut(.42, n2))*.55*step(.1, thick)); if(big > .5) col = mix(col, foam2, .35*smoothstep(.5, 3., d));
  } else { // a scrap of spray in two flat tones: white where it flies ahead and a pale blue underside, cut off along one edge. No line round it: over the white at the foot of the fall that was a drawing of a thistle
    float ph = vC.x, h = floor(vC.w*512.+.5)/512., op = smoothstep(.25, 1., ph), e = scrap(vA.xy, h, op); if(e < 0. || ph > .97) discard; float under = scrap(vA.xy+vec2(.13, .17), h, op); col = mix(foam2, foam, ed(under*vA.z)); }
  gl_FragColor = vec4(inkStage(col, vWP, N, uForce), .785);
}`;

export class Falls {
  group = new THREE.Group();
  constructor(t: Terrain) {
    this.group.position.set(FALL.x, FALL.y, FALL.z);
    { const g = new Geo(); g.part('fall'); g.part('fallfoot'); RIVER_STONES.forEach(([x, z, r], i) => { g.part(i % 2 ? 'rockB' : 'rockA', x - FALL.x, t.fresh(x, z) - FALL.y - (i % 2 ? 0.30 : 0.12) * r, z - FALL.z, i * 1.9, [r * 0.8, r * 0.95, r * 0.8]); }); const b = g.build(), n = b.attributes.position.count; b.setAttribute('aLeaf', new THREE.BufferAttribute(new Float32Array(n).fill(-2), 1)); b.setAttribute('aCard', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); const m = new THREE.Mesh(b, FLORA.mat()); m.castShadow = m.receiveShadow = true; m.customDepthMaterial = FLORA.depth(); this.group.add(m); }
    { const m = new THREE.Mesh(water(), new THREE.ShaderMaterial({ uniforms: { ...U, uForce: { value: 0 }, uMe: ME } as any, vertexShader: vert, fragmentShader: frag, side: THREE.DoubleSide })); this.group.add(m); }
    this.group.updateMatrixWorld(true); this.group.traverse(o => { o.matrixAutoUpdate = false; });
  }
  /** What stands there, for feet. Goes in after the trees, which are dealt out on the land as it was. */
  static solids(ph: Physics) { for (const [x, z, hw, hd, y0, y1, a] of SOLID) ph.add({ x: FALL.x + x, z: FALL.z + z, y0: FALL.y + y0 - 2, y1: FALL.y + y1, hw, hd, s: Math.sin(a), c: Math.cos(a), climb: true, tag: 'falls', surf: 'stone' }); }
}

function water() {
  const P: number[] = [], NN: number[] = [], A: number[] = [], C: number[] = [], I: number[] = [], R = new RNG(88);
  const cr = (a: number, b: number, c: number, d: number, u: number) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3);
  BODIES.forEach((B, bi) => {
    const L: Row[] = [], p = B.p; for (let i = 0; i < p.length - 1; i++) { const n = Math.max(2, Math.ceil(Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1], p[i + 1][2] - p[i][2]) / 0.75)); for (let k = 0; k < n; k++) L.push([0, 1, 2, 3, 4].map(q => cr(p[Math.max(0, i - 1)][q], p[i][q], p[i + 1][q], p[Math.min(p.length - 1, i + 2)][q], k / n)) as Row); } L.push(p[p.length - 1]);
    const S = [0], T = [0]; let v = B.v; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), drop = a[1] - b[1]; v = drop > 0 ? Math.sqrt(v * v + 2 * 4.2 * drop) : lerp(v, 2.6, 0.2); S.push(S[i - 1] + d); T.push(T[i - 1] + d / v); }
    const NF = Math.max(5, Math.round(p[3][3] * 3.2)), NB = 3, W = NF + 1 + NB, base = P.length / 3, len = S[S.length - 1];
    L.forEach((r, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], ty = b[1] - a[1], tz = b[2] - a[2], l = Math.hypot(ty, tz), ny = tz / l, nz = -ty / l; // across is always x; out is what is left
      for (let j = 0; j < W; j++) { const back = j > NF, u = back ? 1 - 2 * (j - NF) / (NB + 1) : -1 + 2 * j / NF, q = Math.max(0, 1 - u * u), rib = 1 + 0.42 * Math.cos(u * Math.PI * B.ribs * 0.5 + bi + S[i] * 0.05) * smooth(0, 0.3, q), o = back ? -r[4] * 0.45 * q : r[4] * q ** 0.55 * rib;
        P.push(r[0] + u * r[3], r[1] + ny * o, r[2] + nz * o); const w = back ? -1 : 1, nx = u * 0.9; { const f = Math.sqrt(Math.max(0.05, 1 - nx * nx)) * w; const m = Math.hypot(nx, f); NN.push(nx / m, (ny * f) / m, (nz * f) / m); }
        A.push(u * r[3], r[3], S[i], len - S[i]); const f = S[i] / len; C.push(T[i], 0, (bi * 0.137 + 0.05) % 1, f < 0.5 ? lerp(B.foam[0], 0.12, smooth(0, 0.35, f)) : lerp(0.12, B.foam[1], smooth(0.6, 1, f))); }
      if (i) for (let j = 0; j < W; j++) { const k = (j + 1) % W, a1 = base + (i - 1) * W + j, b1 = base + (i - 1) * W + k, c1 = base + i * W + j, d1 = base + i * W + k; I.push(a1, c1, b1, b1, c1, d1); } });
  });
  FEET.forEach(([x, y, z, half, out, up], fi) => {
    const n = Math.max(16, Math.round((half * 4 + TAU * out) / 1.1)), rows = 6, base = P.length / 3;
    for (let r = 0; r <= rows; r++) for (let i = 0; i <= n; i++) { // round the line the water goes in on, like a track round a field
      const a = (i / n) * TAU, d = out * (r / rows) ** 1.3, sx = Math.sin(a), cz = Math.cos(a), px = clamp(sx * 1.6, -1, 1) * half; P.push(x + px + sx * d, y, z + cz * d * 0.92); NN.push(0, 1, 0); A.push((i / n) * (4 * half + 5), out, d, 9); C.push(0, 1, (fi * 0.217 + 0.11) % 1, 1); }
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const a = base + r * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; I.push(a, c, b, b, c, d); }
    const m = Math.round(3 + half * 1.7); for (let i = 0; i < m; i++) { const big = i % 3 === 0, s = up * (big ? R.range(0.75, 1.1) : R.range(0.28, 0.55)), k = P.length / 3, X = x + R.range(-1, 1) * half, Z = z + R.range(0.1, 0.7), vx = (X - x) * 0.25 + R.range(-0.5, 0.5), vy = up * R.range(2.1, 3.3) * (big ? 0.72 : 1), vz = R.range(0.3, 1.4), life = R.range(0.75, 1.15) * (0.7 + 0.3 * up), sd = R.next();
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(X, y, Z); NN.push(vx, vy, vz); A.push(a, b, s, life); C.push(0, 2, sd, 0); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeBoundingSphere(); g.boundingSphere!.radius += 2; return g;
}
