// Smoke from chimneys and flames in ovens. Smoke: soft round puffs, lit from the side of the sun and in the colours of the sky, that climb, grow, lean with the wind and melt away. Flames: four lobes that lean and stretch slowly, orange with a pale heart. The flames are cut out; the smoke is see-through and leaves the picture's note of what stands there alone, so no pen goes round it. Each is one mesh and one call for all of a place. First drawn for Twelvelock.
import * as THREE from 'three';
import { INK_PARS, U } from './ink';

/** The top of a chimney in true metres; `big`: half as large again, for an oven. */
export interface Chimney { x: number; y: number; z: number; big?: boolean }
/** The foot of a fire in true metres; `s`: 1 is a flame of 0.7 m. */
export interface Fire { x: number; y: number; z: number; s: number }
const PUFFS = 15, DRAWN = 24, FLICKER = 8;
/** The colour of smoke: warm where the sun gets at it, else a deeper tone of the sky behind; the older it is the more it is only air. */
export const SMOKE = `uniform vec3 uSkyTop, uSkyMid, uSkyLow; vec3 smokeAs(float lit, float old){ float lum = dot(uSunCol, vec3(.33)), day = 1.-uNight; vec3 air = mix(uSkyMid, uSkyLow, .55), sun = uSunCol/max(max(uSunCol.r, uSunCol.g), .001), hi = max(mix(vec3(.93,.91,.87), sun, .25+.45*uLow)*(.44+.52*min(lum, 1.1)), air*1.02), lo = mix(air*.80, hi*.74, .40); return mix(mix(mix(lo, vec3(.065,.08,.13), uNight), mix(hi, vec3(.12,.14,.20), uNight), lit*.92), air, .30*old*day); }`;
/** See-through, and what the picture noted about the thing behind stays noted. */
export const SOFT = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } as const;
const puffs = `attribute vec4 aAt; attribute vec2 aP; varying vec2 vQ; varying vec4 vS; varying vec3 vWP, vSun; uniform float uTime; uniform vec3 uSunDir; uniform vec4 uBreeze;
void main(){
  float t = floor(uTime*${DRAWN}.)/${DRAWN}., sd = fract(aAt.w*7.13), a = fract(t*(.085+.02*sd)+aP.x/${PUFFS.toFixed(1)}+sd), s = fract(sin(aP.x*12.9+aAt.w*91.7)*437.5), h = aAt.w > 1. ? 1.5 : 1.; vec2 wd = normalize(uBreeze.xy+vec2(1e-4, 0.));
  vec3 c = aAt.xyz; c.y += (.2+7.5*a-1.6*a*a)*h; c.xz += wd*(.5*a+4.6*a*a)*h+vec2(sin(a*7.+s*6.), cos(a*6.+s*5.))*.28*a; float r = (.26+1.35*pow(a, .75))*(.8+.45*s)*h;
  vQ = position.xy; vS = vec4(a, s, sd, r); vec4 w = modelMatrix*vec4(c, 1.); vec4 v = viewMatrix*w; r *= smoothstep(.5, 1.9, -v.z) /* it never fills the eye */; float an = s*6.28; v.xy += mat2(cos(an), sin(an), -sin(an), cos(an))*position.xy*r; vWP = w.xyz; vQ = mat2(cos(an), sin(an), -sin(an), cos(an))*position.xy; vSun = mat3(viewMatrix)*normalize(uSunDir); gl_Position = projectionMatrix*v;
}`;
const puff = `varying vec2 vQ; varying vec4 vS; varying vec3 vWP, vSun; ${INK_PARS} ${SMOKE}
void main(){
  vec2 q = vQ*.21+vS.yz*3.7; float n = texture2D(uNoise, q+vec2(vS.x*.10, 0.)).r-.5, n2 = texture2D(uNoise, vQ*.55+vS.zy*2.1-vec2(0., vS.x*.2)).r-.5, d = length(vQ), e = .86-d-n*.62-n2*.26; if(e < .004) discard;
  float a = smoothstep(0., .30, e)*smoothstep(0., .05, vS.x)*(1.-smoothstep(.35, 1., vS.x)); a *= .80; if(a < .012) discard;
  vec3 N = normalize(vec3(vQ+vec2(n, n2)*.9, sqrt(max(1.-d*d, .05)))); gl_FragColor = vec4(inkStage(smokeAs(smoothstep(-.12, .42, dot(N, vSun)), vS.x), vWP, vec3(0., 1., 0.), 0.), a);
}`;
const flames = `attribute vec4 aAt; attribute float aK; varying vec2 vQ; varying float vS; uniform vec3 uCam;
void main(){ vec3 c = (modelMatrix*vec4(aAt.xyz, 1.)).xyz; vec2 d = normalize(uCam.xz-c.xz+vec2(1e-4, 0.)); vQ = vec2(position.x*.46, position.y); vS = aK; c.xz += vec2(d.y, -d.x)*position.x*.40*aAt.w; c.y += position.y*.78*aAt.w; gl_Position = projectionMatrix*viewMatrix*vec4(c, 1.); }`;
const flame = `varying vec2 vQ; varying float vS; uniform float uTime;
float lobes(vec2 q, float t, float k){ float e = -1.;
  for(int i = 0; i < 4; i++){ float f = float(i), ph = vS*6.28+f*2.4, H = (i == 0 ? .60 : i == 1 ? .97 : i == 2 ? .78 : .52)*(.88+.12*sin(t*(2.1+.5*f)+ph))*k, u = q.y/H; if(u > 1.) continue;
    float x = q.x-(f-1.45)*.165-.13*q.y*sin(t*1.3+ph)-.055*sin(q.y*7.-t*3.1+ph)*u, w = (.142+.02*sin(ph))*mix(.62, 1., k)*pow(1.-u, .72)*(1.+.75*sin(u*3.14)); e = max(e, w-abs(x)); }
  return e; }
void main(){
  float t = floor(uTime*${FLICKER}.)/${FLICKER}., e = lobes(vQ, t, 1.); if(e < 0.) discard; vec3 c = mix(vec3(1.35,.115,.010), vec3(1.95,.36,.012), step(.020, e)); c = mix(c, vec3(2.35,.88,.04), step(0., lobes(vQ, t+.13, .72))); c = mix(c, vec3(2.6,1.9,.62), step(0., lobes(vQ, t+.26, .40)));
  gl_FragColor = vec4(c, .018); // the mark of an effect: strong colour, no pen round it (docs/STYLE.md)
}`;
const kept = new Map<string, THREE.ShaderMaterial>(), stuff = (n: string, vertexShader: string, fragmentShader: string, more: THREE.ShaderMaterialParameters = {}) => { let m = kept.get(n); if (!m) kept.set(n, (m = new THREE.ShaderMaterial({ ...more, uniforms: { ...U, uForce: { value: 0 } } as any, vertexShader, fragmentShader }))); return m; };
/** One square for each copy, and a ball round all of them, so that it is not drawn behind the eye. */
function cards(corners: number[], n: number, at: { x: number; y: number; z: number }[], mid: { x: number; z: number }, up: number, name: string, mat: THREE.Material) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; const b = new THREE.Box3(), v = new THREE.Vector3(); for (const p of at) { b.expandByPoint(v.set(p.x - mid.x, p.y, p.z - mid.z)); b.expandByPoint(v.setY(p.y + up)); } g.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += up * 0.7;
  const m = new THREE.Mesh(g, mat); m.position.set(mid.x, 0, mid.z); m.name = name; return m;
}
export function smoke(at: Chimney[], mid: { x: number; z: number }) {
  const A = new Float32Array(at.length * PUFFS * 4), P = new Float32Array(at.length * PUFFS * 2); at.forEach((c, i) => { for (let j = 0; j < PUFFS; j++) { A.set([c.x - mid.x, c.y, c.z - mid.z, (c.big ? 1 : 0) + ((i * 0.3819) % 0.98) + 0.01], (i * PUFFS + j) * 4); P.set([j, 0], (i * PUFFS + j) * 2); } });
  const m = cards([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], at.length * PUFFS, at, mid, 10, 'smoke', stuff('smoke', puffs, puff, SOFT)); m.renderOrder = 4.5; m.geometry.setAttribute('aAt', new THREE.InstancedBufferAttribute(A, 4)); m.geometry.setAttribute('aP', new THREE.InstancedBufferAttribute(P, 2)); return m;
}
export function fires(at: Fire[], mid: { x: number; z: number }) {
  const m = cards([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], at.length, at, mid, 2, 'fires', stuff('fires', flames, flame)); m.geometry.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(at.flatMap(f => [f.x - mid.x, f.y, f.z - mid.z, f.s])), 4)); m.geometry.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(at.map((_, i) => (i * 0.381) % 1)), 1)); return m;
}
/** Steam, all at once: water has come down on something hot. It shoots out, swells, and is gone in three seconds. As many as `n` clouds at a time, one mesh, one call. */
const hot = `attribute vec4 aAt; attribute vec3 aP; varying vec2 vQ; varying vec4 vS; varying vec3 vWP, vSun; uniform float uT; uniform vec3 uSunDir; uniform vec4 uBreeze;
void main(){
  float s = fract(sin(aP.x*12.9+aP.y*91.7)*437.5), s2 = fract(s*17.3), a = clamp((uT-aP.y-s2*.55)/(1.5+1.7*s), 0., 1.), k = 1.-pow(1.-a, 2.6); vec2 wd = normalize(uBreeze.xy+vec2(1e-4, 0.)), out2 = vec2(cos(aAt.w), sin(aAt.w)); float side = (s2-.5)*2.;
  vec3 c = aAt.xyz; c.xz += out2*(.18+.75*s)*k+vec2(-out2.y, out2.x)*side*(.15+.6*k)+wd*.9*a*a; c.y += (.25+1.9*fract(s*5.7))*k+.9*a*a; float r = (.10+.62*k)*(.7+.6*s)*aP.z*step(.001, a)*step(a, .999);
  vS = vec4(.04+.96*a, s, s2, r); vec4 w = modelMatrix*vec4(c, 1.), v = viewMatrix*w; float an = s*6.28; mat2 R = mat2(cos(an), sin(an), -sin(an), cos(an)); vQ = R*position.xy; v.xy += vQ*r; vWP = w.xyz; vSun = mat3(viewMatrix)*normalize(uSunDir); gl_Position = projectionMatrix*v;
}`;
export class Steam {
  readonly mesh: THREE.Mesh; private uT = { value: 0 }; private at: THREE.InstancedBufferAttribute; private p: THREE.InstancedBufferAttribute; private i = 0; private last = -9;
  constructor(private mid: { x: number; z: number }, private n = 4, private each = 16) {
    const g = new THREE.InstancedBufferGeometry(), all = n * each; g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = all; this.at = new THREE.InstancedBufferAttribute(new Float32Array(all * 4), 4); this.p = new THREE.InstancedBufferAttribute(new Float32Array(all * 3).map((_, i) => (i % 3 === 1 ? -99 : 1)), 3); g.setAttribute('aAt', this.at); g.setAttribute('aP', this.p);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...SOFT, uniforms: { ...U, uForce: { value: 0 }, uT: this.uT } as any, vertexShader: hot, fragmentShader: puff })); this.mesh.position.set(mid.x, 0, mid.z); this.mesh.name = 'steam'; this.mesh.frustumCulled = false; this.mesh.renderOrder = 4.6; this.mesh.visible = false;
  }
  /** `way`: the angle in the ground plane it comes out at (0 east, a quarter turn south). */ burst(x: number, y: number, z: number, way: number, size = 1) { for (let j = 0; j < this.each; j++) { const q = this.i * this.each + j; this.at.setXYZW(q, x - this.mid.x, y, z - this.mid.z, way); this.p.setXYZ(q, j + this.i * 31, this.uT.value, size); } this.at.needsUpdate = this.p.needsUpdate = true; this.i = (this.i + 1) % this.n; this.last = this.uT.value; }
  step(dt: number) { this.uT.value += dt; this.mesh.visible = this.uT.value - this.last < 4; }
  drop() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
