// The flames in the ovens: four lobes that lean and stretch slowly, orange with a pale heart, drawn like the smoke, cut out and never see-through. One mesh and one call for every fire of the place. The hearth they stand on is modelled (`hearth` in tools/blender/props/stair/m_quay.py).
import * as THREE from 'three';
import { U } from '../../../render/ink';
/** The foot of a fire in true metres; `s`: 1 is a flame of 0.7 m. */
export interface Fire { x: number; y: number; z: number; s: number }
const DRAWN = 8;
const vert = `attribute vec4 aAt; attribute float aK; varying vec2 vQ; varying float vS; uniform vec3 uCam;
void main(){ vec3 c = (modelMatrix*vec4(aAt.xyz, 1.)).xyz; vec2 d = normalize(uCam.xz-c.xz+vec2(1e-4, 0.)); vQ = vec2(position.x*.46, position.y); vS = aK; c.xz += vec2(d.y, -d.x)*position.x*.40*aAt.w; c.y += position.y*.78*aAt.w; gl_Position = projectionMatrix*viewMatrix*vec4(c, 1.); }`;
const frag = `varying vec2 vQ; varying float vS; uniform float uTime;
float lobes(vec2 q, float t, float k){ float e = -1.;
  for(int i = 0; i < 4; i++){ float f = float(i), ph = vS*6.28+f*2.4, H = (i == 0 ? .60 : i == 1 ? .97 : i == 2 ? .78 : .52)*(.88+.12*sin(t*(2.1+.5*f)+ph))*k, u = q.y/H; if(u > 1.) continue;
    float x = q.x-(f-1.45)*.165-.13*q.y*sin(t*1.3+ph)-.055*sin(q.y*7.-t*3.1+ph)*u, w = (.142+.02*sin(ph))*mix(.62, 1., k)*pow(1.-u, .72)*(1.+.75*sin(u*3.14)); e = max(e, w-abs(x)); }
  return e; }
void main(){
  float t = floor(uTime*${DRAWN}.)/${DRAWN}., e = lobes(vQ, t, 1.); if(e < 0.) discard; vec3 c = mix(vec3(1.35,.115,.010), vec3(1.95,.36,.012), step(.020, e)); c = mix(c, vec3(2.35,.88,.04), step(0., lobes(vQ, t+.13, .72))); c = mix(c, vec3(2.6,1.9,.62), step(0., lobes(vQ, t+.26, .40)));
  gl_FragColor = vec4(c, .018); // the mark of an effect: strong colour, no pen round it (docs/STYLE.md)
}`;
export function fires(at: Fire[], base: { x: number; z: number }) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(at.flatMap(f => [f.x - base.x, f.y, f.z - base.z, f.s])), 4)); g.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(at.map((_, i) => (i * 0.381) % 1)), 1)); g.instanceCount = at.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U } as any, vertexShader: vert, fragmentShader: frag })); m.frustumCulled = false; m.position.set(base.x, 0, base.z); return m;
}
