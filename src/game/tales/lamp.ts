// A lamp that is lit for somebody: a hard bright heart, two flat rings of light round it, and a real light for whoever stands under it. It is seen from the other shore, so its rings grow with the distance.
import * as THREE from 'three';
import { U } from '../../render/ink';
const G = new THREE.PlaneGeometry(2, 2);
export class Flare {
  /** For the pool of lights in world.ts. */ lamp: { live: true; k: number; x: number; y: number; z: number; r: number }; private m: THREE.ShaderMaterial; private q: THREE.Mesh; private a = 0; private t = 0;
  constructor(sc: THREE.Scene, private at: THREE.Vector3, private size = 1, col = 0xffc46a) {
    this.lamp = { live: true, k: 0, x: at.x, y: at.y, z: at.z, r: 0.5 };
    // it adds light and leaves the alpha of what is behind it alone (docs/STYLE.md): it is neither leaf nor water
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uA: { value: 0 }, uC: { value: new THREE.Color(col) }, uT: { value: 0 }, uN: U.uNight },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 vP; uniform float uA, uT, uN; uniform vec3 uC; void main(){ float r = length(vP), a = atan(vP.y, vP.x), w = fwidth(r)*1.2 + .004, k = 1.+.05*sin(a*5.+uT*1.3)+.03*sin(a*9.-uT*2.1);
        float h = 1.-smoothstep(.13-w, .13+w, r), b = 1.-smoothstep(.34*k-w, .34*k+w, r), c = 1.-smoothstep(.66*k-w, .66*k+w, r), d = pow(max(0., 1.-r), 2.); float n = mix(.35, 1., uN);
        gl_FragColor = vec4((vec3(1.5,1.32,.95)*h + uC*(b*.42 + c*.17*n + d*.12*n))*uA, 0.); }` });
    this.q = new THREE.Mesh(G, this.m); this.q.position.copy(at); this.q.renderOrder = 6; this.q.visible = false; this.q.onBeforeRender = (_r, _s, cam) => { const p = (cam as THREE.PerspectiveCamera).position, d = p.distanceTo(this.at); this.q.quaternion.copy(cam.quaternion); this.q.scale.setScalar(this.size * (1.1 + d * 0.020)); this.q.updateMatrixWorld(true); this.q.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, this.q.matrixWorld); }; this.q.frustumCulled = false; sc.add(this.q);
  }
  /** a: how bright it should be now, 0 to 1. A shutter is quick: it opens at once and closes nearly so. */
  set(a: number, dt: number) { this.t += dt; const k = 1 - Math.exp(-(a > this.a ? 26 : 13) * dt); this.a += (a - this.a) * k; if (this.a < 0.004) this.a = 0; this.q.visible = this.a > 0; this.m.uniforms.uA.value = this.a; this.m.uniforms.uT.value = this.t; this.lamp.k = this.a * 2.2; }
}
