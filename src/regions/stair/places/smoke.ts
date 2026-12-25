// Smoke from chimneys: flat puffs in two tones that climb, grow, lean with the wind and fall to pieces. One mesh and one call for all chimneys, drawn like the foam under the weirs: cut out, never see-through.
import * as THREE from 'three';
import { INK_PARS, U } from '../../../render/ink';
const PUFFS = 9, DRAWN = 12;
const vert = `attribute vec4 aAt; attribute vec2 aP; varying vec2 vQ; varying vec4 vS; varying vec3 vWP; uniform float uTime; uniform vec4 uBreeze;
void main(){
  float t = floor(uTime*${DRAWN}.)/${DRAWN}., sd = fract(aAt.w*7.13), a = fract(t*(.085+.02*sd)+aP.x/${PUFFS.toFixed(1)}+sd), s = fract(sin(aP.x*12.9+aAt.w*91.7)*437.5), h = aAt.w > 1. ? 1.5 : 1.; vec2 wd = normalize(uBreeze.xy+vec2(1e-4, 0.));
  vec3 c = aAt.xyz; c.y += (.2+7.5*a-1.6*a*a)*h; c.xz += wd*(.5*a+4.6*a*a)*h+vec2(sin(a*7.+s*6.), cos(a*6.+s*5.))*.28*a; float r = (.24+1.05*pow(a, .7))*(.8+.45*s)*h;
  vQ = position.xy; vS = vec4(a, s, sd, r); vec4 w = modelMatrix*vec4(c, 1.); vec4 v = viewMatrix*w; float an = s*6.28; v.xy += mat2(cos(an), sin(an), -sin(an), cos(an))*position.xy*r; vWP = w.xyz; vQ = mat2(cos(an), sin(an), -sin(an), cos(an))*position.xy; gl_Position = projectionMatrix*v;
}`;
const frag = `varying vec2 vQ; varying vec4 vS; varying vec3 vWP; uniform vec3 uSkyTop, uSkyMid, uSkyLow; ${INK_PARS}
void main(){
  float n = texture2D(uNoise, vQ*.17+vS.yz*3.7+vec2(vS.x*.12, 0.)).r, n2 = texture2D(uNoise, vQ*.41+vS.zy*2.1).r, d = length(vQ), e = .93-d-(n-.5)*.55-(n2-.5)*.22-smoothstep(.45, 1., vS.x)*(.25+n2*.75); if(e < 0.) discard;
  float lum = dot(uSunCol, vec3(.33))*(1.-uNight*.82), lit = step(.02, vQ.y*.7+vQ.x*.35+(n-.5)*.7); vec3 hi = min(mix(vec3(.90,.88,.84), vec3(1.02,.85,.82), clamp((uSkyLow.r-uSkyLow.b)*2.,0.,1.)*(1.-uNight))*(.42+.55*lum), mix(max(uSkyLow, uSkyMid)*1.04+.03, vec3(.10,.13,.19), uNight)), lo = hi*mix(vec3(.80,.82,.88), vec3(.72,.74,.86), uNight); vec3 col = mix(lo, hi, lit); col = mix(col, mix(uSkyMid, uSkyLow, .5), .18*vS.x); gl_FragColor = vec4(inkStage(col, vWP, vec3(0., 1., 0.), 0.), .785);
}`;
/** Chimneys in true metres; `big`: half as large again, for the ovens. */
export function smoke(at: { x: number; y: number; z: number; big?: boolean }[], base: { x: number; z: number }) {
  const g = new THREE.InstancedBufferGeometry(), A = new Float32Array(at.length * PUFFS * 4), P = new Float32Array(at.length * PUFFS * 2); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  at.forEach((c, i) => { for (let j = 0; j < PUFFS; j++) { A.set([c.x - base.x, c.y, c.z - base.z, (c.big ? 1 : 0) + ((i * 0.3819) % 0.98) + 0.01], (i * PUFFS + j) * 4); P.set([j, 0], (i * PUFFS + j) * 2); } }); g.setAttribute('aAt', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aP', new THREE.InstancedBufferAttribute(P, 2)); g.instanceCount = at.length * PUFFS;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uForce: { value: 0 } } as any, vertexShader: vert, fragmentShader: frag })); m.frustumCulled = false; m.position.set(base.x, 0, base.z); return m;
}
