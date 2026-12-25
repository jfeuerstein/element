// Falls over sills. Drawn like the fall under the Tollgate (falls.ts): two flat blues, pale needles that run with it, white tongues low down and rings of foam where it goes in. First drawn for the weirs of Twelvelock.
import * as THREE from 'three';
import { INK_PARS, U } from './ink';

/** Water that comes down wherever a level stands higher than a sill: over weirs, out of spouts, through a gate that is opened. In true metres. Whoever goes along the sill from `a` to `b` has the fall on the right. How much comes follows the level above, where it lands the level below (`Waters`), from frame to frame. */
export interface Weir { a: [x: number, z: number]; b: [x: number, z: number]; /** the sill */ y: number; /** the level above it: without one it always runs */ from?: string; /** the level it falls into */ into: string; /** how high that stands as a rule, if it is somewhere else just now: where the foam lies is reckoned from it */ still?: number; /** the deepest it may have to reach */ low?: number; /** out of a spout, in one round jet */ spout?: boolean; /** a gate before it: 0 shut, 1 open. May be changed at any time */ open?: number }
/** So many falls one place may have: the drawing holds two numbers for each. */
export const MOST = 24; const DRAWN = 14;
const vert = `attribute vec4 aA, aC; attribute vec2 aB; varying vec4 vA, vC; varying vec3 vWP, vN; varying float vRun, vEnd; uniform float uTime; uniform float uRun[${MOST}], uLev[${MOST}];
void main(){
  vA = aA; vC = aC; vec3 q = position, n = normal; float t = floor(uTime*${DRAWN}.)/${DRAWN}.; int me = int(aB.x+.5); vRun = uRun[me]; vEnd = uLev[me];
  if(aC.y > 1.5) q.y = vEnd-.1+aC.w*aA.y*(.45+.75*vRun); else if(aC.y > .5) q.y = vEnd+.045+aC.z*.02; else { q += n*aB.y*(.35+.9*vRun)+n*(.045*sin(aC.x*9.-t*7.+aA.x*1.9)+.03*sin(aC.x*17.-t*11.-aA.x*3.1))*min(1., aA.z*.2); vA.w = q.y-vEnd; }
  vWP = (modelMatrix*vec4(q, 1.)).xyz; vN = normalize(mat3(modelMatrix)*n); gl_Position = projectionMatrix*viewMatrix*vec4(vWP, 1.);
}`;
const frag = `varying vec4 vA, vC; varying vec3 vWP, vN; varying float vRun, vEnd; uniform vec3 uSkyTop, uSkyMid, uSkyLow; ${INK_PARS}
float cut(float e, float x){ float w = clamp(fwidth(x)*.8, .0015, .25); return smoothstep(e-w, e+w, x); }
float h1(float x){ return fract(sin(x*127.1)*43758.5453); }
float ns(vec2 p){ return texture2D(uNoise, p).r; }
float PX = .01; float ed(float d){ return smoothstep(-PX, PX, d); }
float needles(vec2 q, float t, float W, float P, float keep, float seed){ float i = q.x/W, id = floor(i), h = h1(id*.731+seed*17.), h2 = h1(id*.377+seed*5.), a = (q.y-t*(.8+.4*h2))/P+h*9., k = floor(a), f = a-k, hk = h1(fract(k*.0137)+id*.519+seed), x = abs(i-id-.5-(h1(hk*3.1)-.5)*.5)*W, w = W*(.09+.13*h1(hk*7.3))*smoothstep(0.,.50,f)*sqrt(1.-smoothstep(.66,.95,f)); return step(hk, keep)*ed(w-x)*step(.004, w); }
void main(){
  if(vRun < .02) discard; float t = floor(uTime*${DRAWN}.)/${DRAWN}., dist = distance(uCam, vWP), px = dist*.0011, lum = dot(uSunCol, vec3(.33))*(1.-uNight*.82), white = 0.; PX = max(px*.75, .004); vec3 N = normalize(vN); if(!gl_FrontFacing) N = -N;
  vec3 lit = mix(vec3(1.), uSunCol, .35)*(.35+.75*lum)*mix(vec3(1.), vec3(1.55,.86,.98), clamp((uSkyLow.r-uSkyLow.b)*2.,0.,1.)*(1.-uNight))*mix(vec3(1.), vec3(.95,.72,.95), uNight), D0 = vec3(.045,.245,.355)*lit, D1 = vec3(.100,.420,.500)*lit, D2 = vec3(.26,.61,.60)*lit; float dusk = clamp((uSkyLow.r-uSkyLow.b)*2.,0.,1.)*(1.-uNight), far = smoothstep(55., 240., dist);
  vec3 foam = min(mix(vec3(.90,.95,.92), vec3(1.34,1.10,1.06), dusk)*(.40+.52*lum), mix(max(uSkyLow,uSkyMid)*1.04+.03, vec3(.100,.135,.205), uNight))*mix(vec3(1.), uSunCol, .3*(1.-uNight))*(1.+.35*uNight), foam2 = foam*mix(mix(vec3(.50,.80,.98), vec3(.56,.52,.88), dusk), vec3(.68,.74,.90), uNight), col; float sd1 = floor(vC.z*512.+.5)/512.;
  if(vC.y < .5){ // vA: across, half its width, how far along, how far above the water it falls into. vC: time under way, -, seed, how far down it is, 0 to 1
    if(vA.w < -.25) discard; float x = vA.x, s = vA.z, half_ = vA.y*mix(.55, 1., smoothstep(.05,.5,vRun)), e = half_-abs(x)-max(0., (ns(vec2(vC.x*.55-t*.55, sd1*9.+step(0.,x)*.37))-.32)*.9*(.25+.75*vC.w)); if(e < 0.) discard;
    float over = smoothstep(.02, .10, vC.w); /* thin water is torn: on its way down it opens in long gaps that show the wall */ float gap = ns(vec2(x*.21+sd1*3., (vC.x-t)*.16)); if(over > .5 && gap < mix(.50, .24, smoothstep(.1,.75,vRun))*vC.w) discard;
    float lanes = ns(vec2(x*.11+sd1*1.7, (vC.x-t)*.10)), fine = ns(vec2(x*.34+sd1*2.3, (vC.x-t)*.22+.4)), v = lanes*.80+fine*.20; col = mix(D1, D0, cut(.525, v)); col = mix(col, D2, .55*cut(.60, 1.-v)+.45*(1.-over)); float shade = cut(.16, -dot(N.xz, normalize(uSunDir.xz+1e-4))+(fine-.5)*.5); col *= mix(vec3(1.), vec3(.62,.72,.84), shade*.7*(1.-.5*uNight));
    white = needles(vec2(x, vC.x), t, .95, 1.0, .45+.25*vRun, sd1); white = max(white, needles(vec2(x+.4, vC.x), t*1.1, .42, .7, .28+.30*vC.w, sd1+3.)); float tong = ns(vec2(x*.36+sd1*5., (vC.x-t)*.42)), low = 1.-smoothstep(0., 2.6, vA.w); white = max(white, cut(0., low*1.15-.62*tong-.46+.20*fine)); white = max(white, over*cut(0., .62*vC.w-.75*tong-.02)); white = max(white, far*over);
    vec3 fo = mix(foam, foam2, max(shade*.8, .7*cut(.56, fine)*low)*(1.-far*.6)); col = mix(col, fo, white*.95);
  } else if(vC.y > 1.5){ // spray that stands over the place where it goes in: round heads that rise and thin out. vA: along, how high it may go. vC.w: how high up in it
    float x = vA.x, v = vC.w, n = ns(vec2(x*.055+sd1*3., v*.22-t*.055)), n2 = ns(vec2(x*.17+sd1*7., v*.5-t*.13+.3)), e = n*.75+n2*.45-v*.92+.02-smoothstep(.72, 1., abs(vC.x))*.6; if(e < .06) discard; col = mix(foam2, foam, cut(.20, e)); col = mix(col, uSkyMid*(.5+.5*lum), .22*v*(1.-uNight));
  } else { // foam on the water below. vA: along the line, how far it reaches, how far out
    float d = vA.z, l = vA.x, n = ns(vec2(l*.085+sd1*3., d*.10-t*.05)), n2 = ns(vec2(l*.24+sd1, d*.21-t*.14+.3)), R = vA.y; float thick = (.55+.75*vRun)*(.40+1.2*n)-d; white = cut(0., thick);
    for(int i=0;i<3;i++){ float ph = fract(t*.24+float(i)/3.+sd1), at = .6+ph*(R-.8), w = .12*(1.-ph)*(.5+n2)+px*.6, q = d-at+(n-.5)*1.7+(n2-.5)*.5; white = max(white, (1.-cut(w, abs(q)))*cut(.62-.30*vRun+.26*ph, n2)); }
    if(white < .5) discard; col = mix(foam, foam2, (1.-cut(.42, n2))*.55*step(.1, thick)); col = mix(col, foam2, .35*smoothstep(.5, 3., d)); }
  gl_FragColor = vec4(inkStage(col, vWP, N, uForce), .785);
}`;
/** All falls of one place: one mesh, one call. */
export class Weirs {
  mesh: THREE.Mesh; private run = new Array<number>(MOST).fill(0); private lev = new Array<number>(MOST).fill(0);
  private constructor(private list: Weir[], private level: (of: string) => number, g: THREE.BufferGeometry, mid: { x: number; z: number }) {
    const m = new THREE.ShaderMaterial({ uniforms: { ...U, uForce: { value: 0 }, uRun: { value: this.run }, uLev: { value: this.lev } } as any, vertexShader: vert, fragmentShader: frag, side: THREE.DoubleSide }); m.userData.region = true; this.mesh = new THREE.Mesh(g, m); this.mesh.position.set(mid.x, 0, mid.z); this.mesh.name = 'weirs'; this.look();
  }
  /** Built 8 m of a fall at a step, then one buffer at a step. Numbers are counted from `mid`. */
  static *make(list: Weir[], level: (of: string) => number, mid: { x: number; z: number }): Generator<void, Weirs> {
    if (list.length > MOST) throw new Error(`${list.length} falls in one place, ${MOST} is the most`); const P: number[] = [], NN: number[] = [], A: number[] = [], C: number[] = [], S: number[] = [], I: number[] = [], box = new THREE.Box3(), v = new THREE.Vector3(); let seed = 0;
    for (const [me, f] of list.entries()) {
      const w = Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]), c = (f.b[0] - f.a[0]) / w, s = (f.b[1] - f.a[1]) / w, D = f.still ?? level(f.into), low = f.low ?? D - 4.2, spout = !!f.spout, bays = spout ? 1 : Math.max(1, Math.round(w / 8)), wide = w / bays, half = spout ? w / 2 : Math.min(3.3, wide * 0.42), back = spout ? 2.2 : 6.5, v0 = spout ? 2.6 : 1.5, H = f.y - low, T = Math.sqrt((2 * H) / 9.8);
      const put = (x: number, y: number, z: number, nx: number, ny: number, nz: number, sure = y) => { const X = f.a[0] + x * c - z * s - mid.x, Z = f.a[1] + x * s + z * c - mid.z; P.push(X, y, Z); NN.push(nx * c - nz * s, ny, nx * s + nz * c); box.expandByPoint(v.set(X, sure, Z)); };
      for (let b = 0; b < bays; b++) { seed = (seed + 0.137) % 1; const cx = (b + 0.5) * wide, L: [y: number, z: number, t: number, down: number][] = [[f.y + 0.10, -back, 0, 0], [f.y + 0.08, -back / 2, back / 2 / v0, 0], [f.y + 0.06, -0.25, back / v0, 0]]; for (let i = 1; i <= 7; i++) { const t = (T * i) / 7; L.push([f.y + 0.05 - 4.9 * t * t, 0.12 + v0 * t * 0.8, back / v0 + t * 1.5, i / 7]); }
        const at = P.length / 3, nf = spout ? 3 : 6; let along = 0; L.forEach((r, i) => { const a = L[Math.max(0, i - 1)], q = L[Math.min(L.length - 1, i + 1)], ty = q[0] - a[0], tz = q[1] - a[1], l = Math.hypot(ty, tz); if (i) along += Math.hypot(r[0] - L[i - 1][0], r[1] - L[i - 1][1]); for (let j = 0; j <= nf; j++) { const u = -1 + (2 * j) / nf, rib = 0.6 + 0.4 * Math.cos(u * Math.PI * 1.5 + b * 1.7), nx = u * 0.35, m = Math.hypot(nx, 1); put(cx + u * half * (1 - 0.12 * r[3]), r[0], r[1], nx / m, tz / l / m, -ty / l / m); A.push(u * half, half, along, 0); C.push(r[2], 0, seed, r[3]); S.push(me, (spout ? 0.12 : 0.24) * rib * (r[3] ? 1 : 0.5)); if (i && j) { const k = at + i * (nf + 1) + j; I.push(k - nf - 2, k - 1, k - nf - 1, k - nf - 1, k - 1, k); } } });
        const t = Math.sqrt((2 * Math.max(0.5, f.y - D)) / 9.8); // spray over the place where it goes in, and foam on the water there: their height is set as they are drawn
        if (!spout) { const z = 1.0 + v0 * t * 0.8, n = 8, rows = 3, hw = half + 1.5, k0 = P.length / 3; for (let r = 0; r <= rows; r++) for (let i = 0; i <= n; i++) { const u = -1 + (2 * i) / n; put(cx + u * hw, 0, z + 0.5 * (1 - u * u) - 0.5 * (r / rows), 0, 0.3, 0.95, D + 4); A.push(u * hw + b * 8, Math.min(5, (f.y - D) * 0.55), 0, 9); C.push(u, 2, seed, r / rows); S.push(me, 0); if (r && i) { const k = k0 + r * (n + 1) + i; I.push(k - n - 2, k - n - 1, k - 1, k - n - 1, k, k - 1); } } }
        const fz = 0.15 + v0 * t * 0.8, out = spout ? 2.4 : 5, n = spout ? 12 : 18, rows = 4, k0 = P.length / 3; for (let r = 0; r <= rows; r++) for (let i = 0; i <= n; i++) { const a = -Math.PI * 0.62 + (i / n) * Math.PI * 1.24, d = out * (r / rows) ** 1.3, px = Math.max(-1, Math.min(1, Math.sin(a) * 1.5)) * half; put(cx + px + Math.sin(a) * d * 0.8, 0, fz + Math.cos(a) * d - 0.3, 0, 1, 0, D); A.push((i / n) * (2 * half + 5) + b * 3.1, out, d, 9); C.push(0, 1, seed, 1); S.push(me, 0); if (r && i) { const k = k0 + r * (n + 1) + i; I.push(k - n - 2, k - 1, k - n - 1, k - n - 1, k - 1, k); } }
        yield; }
    }
    const g = new THREE.BufferGeometry(); for (const [n, a, w] of [['position', P, 3], ['normal', NN, 3], ['aA', A, 4], ['aC', C, 4], ['aB', S, 2]] as const) { g.setAttribute(n, new THREE.Float32BufferAttribute(a, w)); yield; } g.setIndex(I); g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 2; return new Weirs(list, level, g, mid);
  }
  /** Once a frame: two numbers for each fall. One that stands 1.3 m over its sill runs full. */
  look() { let any = false; this.list.forEach((f, i) => { this.lev[i] = this.level(f.into); const r = (this.run[i] = (f.open ?? 1) * (f.from === undefined ? 1 : Math.max(0, Math.min(1, (this.level(f.from) - f.y) / 1.3)))); any ||= r >= 0.02; }); this.mesh.visible = any; }
}
