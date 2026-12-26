// The shadow of the land. A hill throws one too far for any shadow map, so it is worked out from the picture of the heights: for every place, how high the light of the sun goes over it. Whatever stands lower there lies in the shade of a hill, and air can be asked as well as ground (the shafts in post.ts).
import * as THREE from 'three';
import { LAID } from '../core/origin';
import { U } from './ink';

/** Metres on a side, dots on a side. */ const WIDE = 1536, DOTS = 512, STEP = WIDE / DOTS;
/** The sun is taken to stand no lower than this (as height over way), or in the last hour whole valleys would lie in the dark at the time of day they look best. */ const LOWEST = 0.2;
export class Fall {
  private a: THREE.WebGLRenderTarget; private b: THREE.WebGLRenderTarget; private sc = new THREE.Scene(); private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); private q: THREE.Mesh; private n = 0; private was = new THREE.Vector3(1e9, 0, 0); private lie: THREE.ShaderMaterial; private far: THREE.ShaderMaterial;
  constructor(private r: THREE.WebGLRenderer) {
    const mk = () => new THREE.WebGLRenderTarget(DOTS, DOTS, { type: THREE.HalfFloatType, format: THREE.RedFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); this.a = mk(); this.b = mk();
    const M = (f: string, u: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.,1.); }', fragmentShader: f, uniforms: u });
    this.lie = M(`varying vec2 vUv; ${LAID} uniform sampler2D uHeight; uniform vec4 uFall; uniform float uFallY; void main(){ vec2 p = (vUv-.5)/uFall.z+uFall.xy-uOrg; gl_FragColor = vec4(known(p) ? lieAt(uHeight, p).r-uFallY : -400., 0., 0., 1.); }`, { ...U });
    // twice as far with every step: after nine of them each place knows the highest thing within a kilometre and a half towards the sun
    this.far = M('varying vec2 vUv; uniform sampler2D t; uniform vec3 d; uniform float own; void main(){ vec2 q = vUv+d.xy; float h = max(abs(q.x-.5), abs(q.y-.5)) > .499 ? -400. : texture2D(t, q).r-d.z; gl_FragColor = vec4(own > .5 ? max(texture2D(t, vUv).r, h) : h, 0., 0., 1.); }', { t: { value: null }, d: { value: new THREE.Vector3() }, own: { value: 1 } });
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.lie); this.q.frustumCulled = false; this.sc.add(this.q); U.uFallT.value = this.a.texture;
  }
  private pass(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  /** Before a picture. The eye's place is a true one; `strong` 0 to 1. */
  update(x: number, y: number, z: number, strong: number) {
    const F = U.uFall.value; F.w = strong; if (strong <= 0) { this.n = 0; return; } const s = U.uSunDir.value; if (this.n-- > 0 && Math.hypot(x - F.x, z - F.y) < 90 && this.was.distanceToSquared(s) < 1e-4) return; this.n = 4; this.was.copy(s);
    F.x = Math.round(x / STEP) * STEP; F.y = Math.round(z / STEP) * STEP; F.z = 1 / WIDE; U.uFallY.value = Math.round(y); const l = Math.hypot(s.x, s.z) || 1, k = Math.max(LOWEST, s.y / l), u = this.far.uniforms, auto = this.r.shadowMap.autoUpdate; this.r.shadowMap.autoUpdate = false; this.pass(this.lie, this.a); let from = this.a, to = this.b;
    for (let i = 0; i <= 9; i++) { const last = i === 9, m = last ? STEP * 2 : STEP * 2 ** i; u.t.value = from.texture; u.d.value.set(((s.x / l) * m) / WIDE, ((s.z / l) * m) / WIDE, k * m); u.own.value = last ? 0 : 1; this.pass(this.far, to); [from, to] = [to, from]; }
    this.a = from; this.b = to; U.uFallT.value = from.texture; this.r.shadowMap.autoUpdate = auto; this.r.setRenderTarget(null);
  }
}
/** The same asked for one place, true metres: 1 in the sun, 0 behind a hill. */
export function overHills(height: (x: number, z: number) => number, x: number, y: number, z: number, d: THREE.Vector3) { const l = Math.hypot(d.x, d.z); if (l < 1e-3) return 1; const k = Math.max(LOWEST, d.y / l); for (let m = 8; m < 700; m *= 1.22) if (height(x + (d.x / l) * m, z + (d.z / l) * m) > y + k * m) return 0; return 1; }
