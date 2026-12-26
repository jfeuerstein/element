// Smoke from chimneys and flames in ovens. Smoke: flat puffs in two tones that climb, grow, lean with the wind and fall to pieces. Flames: four lobes that lean and stretch slowly, orange with a pale heart. Both are cut out and never see-through, and each is one mesh and one call for all of a place. First drawn for Twelvelock.
import * as THREE from 'three';
import { INK_PARS, U } from './ink';

/** The top of a chimney in true metres; `big`: half as large again, for an oven. */
export interface Chimney { x: number; y: number; z: number; big?: boolean }
/** The foot of a fire in true metres; `s`: 1 is a flame of 0.7 m. */
export interface Fire { x: number; y: number; z: number; s: number }
const PUFFS = 9, DRAWN = 12, FLICKER = 8;
const puffs = `attribute vec4 aAt; attribute vec2 aP; varying vec2 vQ; varying vec4 vS; varying vec3 vWP; uniform float uTime; uniform vec4 uBreeze;
void main(){
  float t = floor(uTime*${DRAWN}.)/${DRAWN}., sd = fract(aAt.w*7.13), a = fract(t*(.085+.02*sd)+aP.x/${PUFFS.toFixed(1)}+sd), s = fract(sin(aP.x*12.9+aAt.w*91.7)*437.5), h = aAt.w > 1. ? 1.5 : 1.; vec2 wd = normalize(uBreeze.xy+vec2(1e-4, 0.));
  vec3 c = aAt.xyz; c.y += (.2+7.5*a-1.6*a*a)*h; c.xz += wd*(.5*a+4.6*a*a)*h+vec2(sin(a*7.+s*6.), cos(a*6.+s*5.))*.28*a; float r = (.24+1.05*pow(a, .7))*(.8+.45*s)*h;
  vQ = position.xy; vS = vec4(a, s, sd, r); vec4 w = modelMatrix*vec4(c, 1.); vec4 v = viewMatrix*w; float an = s*6.28; v.xy += mat2(cos(an), sin(an), -sin(an), cos(an))*position.xy*r; vWP = w.xyz; vQ = mat2(cos(an), sin(an), -sin(an), cos(an))*position.xy; gl_Position = projectionMatrix*v;
}`;
const puff = `varying vec2 vQ; varying vec4 vS; varying vec3 vWP; uniform vec3 uSkyTop, uSkyMid, uSkyLow; ${INK_PARS}
void main(){
  float n = texture2D(uNoise, vQ*.17+vS.yz*3.7+vec2(vS.x*.12, 0.)).r, n2 = texture2D(uNoise, vQ*.41+vS.zy*2.1).r, d = length(vQ), e = .93-d-(n-.5)*.55-(n2-.5)*.22-smoothstep(.45, 1., vS.x)*(.25+n2*.75); if(e < 0.) discard;
  float lum = dot(uSunCol, vec3(.33))*(1.-uNight*.82), lit = step(.02, vQ.y*.7+vQ.x*.35+(n-.5)*.7); vec3 hi = min(mix(vec3(.90,.88,.84), vec3(1.02,.85,.82), clamp((uSkyLow.r-uSkyLow.b)*2.,0.,1.)*(1.-uNight))*(.42+.55*lum), mix(max(uSkyLow, uSkyMid)*1.04+.03, vec3(.10,.13,.19), uNight)), lo = hi*mix(vec3(.80,.82,.88), vec3(.72,.74,.86), uNight); float dk = clamp((uSkyLow.r-uSkyLow.b)*2., 0., 1.)*(1.-uNight), hl = dot(hi, vec3(.3, .55, .15)); /* at sunset smoke takes the colours of the clouds: rose in the light, violet out of it. Left alone it goes olive */ hi = mix(hi, hl*vec3(1.20, .95, .90), dk*.85); lo = mix(lo, hl*vec3(.88, .69, .80), dk*.85); vec3 col = mix(lo, hi, lit); col = mix(col, mix(uSkyMid, uSkyLow, .5), .18*vS.x); gl_FragColor = vec4(inkStage(col, vWP, vec3(0., 1., 0.), 0.), .785);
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
const kept = new Map<string, THREE.ShaderMaterial>(), stuff = (n: string, vertexShader: string, fragmentShader: string) => { let m = kept.get(n); if (!m) kept.set(n, (m = new THREE.ShaderMaterial({ uniforms: { ...U, uForce: { value: 0 } } as any, vertexShader, fragmentShader }))); return m; };
/** One square for each copy, and a ball round all of them, so that it is not drawn behind the eye. */
function cards(corners: number[], n: number, at: { x: number; y: number; z: number }[], mid: { x: number; z: number }, up: number, name: string, mat: THREE.Material) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; const b = new THREE.Box3(), v = new THREE.Vector3(); for (const p of at) { b.expandByPoint(v.set(p.x - mid.x, p.y, p.z - mid.z)); b.expandByPoint(v.setY(p.y + up)); } g.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += up * 0.7;
  const m = new THREE.Mesh(g, mat); m.position.set(mid.x, 0, mid.z); m.name = name; return m;
}
export function smoke(at: Chimney[], mid: { x: number; z: number }) {
  const A = new Float32Array(at.length * PUFFS * 4), P = new Float32Array(at.length * PUFFS * 2); at.forEach((c, i) => { for (let j = 0; j < PUFFS; j++) { A.set([c.x - mid.x, c.y, c.z - mid.z, (c.big ? 1 : 0) + ((i * 0.3819) % 0.98) + 0.01], (i * PUFFS + j) * 4); P.set([j, 0], (i * PUFFS + j) * 2); } });
  const m = cards([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], at.length * PUFFS, at, mid, 10, 'smoke', stuff('smoke', puffs, puff)); m.geometry.setAttribute('aAt', new THREE.InstancedBufferAttribute(A, 4)); m.geometry.setAttribute('aP', new THREE.InstancedBufferAttribute(P, 2)); return m;
}
export function fires(at: Fire[], mid: { x: number; z: number }) {
  const m = cards([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], at.length, at, mid, 2, 'fires', stuff('fires', flames, flame)); m.geometry.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(at.flatMap(f => [f.x - mid.x, f.y, f.z - mid.z, f.s])), 4)); m.geometry.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(at.map((_, i) => (i * 0.381) % 1)), 1)); return m;
}
