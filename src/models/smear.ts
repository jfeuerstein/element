import * as THREE from 'three';
import { U } from '../render/ink';

const N = 14, vC = new THREE.Vector3(), vT = new THREE.Vector3(), vW = new THREE.Vector3(), vP = new THREE.Vector3(), vA = new THREE.Vector3(), vB = new THREE.Vector3();
/** A blow goes from wound up to full reach in one drawing. The smear is what an animator puts between the two: a dry brush stroke along the path the fist or foot took, there for two drawings and gone. */
export class Smear {
  mesh: THREE.Mesh; age = 9; private ends: THREE.Object3D[] = []; private from: THREE.Vector3[] = []; private pos = new Float32Array(2 * (N + 1) * 2 * 3); private m: THREE.ShaderMaterial;
  constructor(private root: THREE.Object3D, color: number) {
    const g = new THREE.BufferGeometry(), uv = new Float32Array(2 * (N + 1) * 2 * 2), ix: number[] = [];
    for (let k = 0; k < 2; k++) for (let i = 0; i <= N; i++) for (let s = 0; s < 2; s++) { const v = (k * (N + 1) + i) * 2 + s; uv[v * 2] = i / N; uv[v * 2 + 1] = s; if (i < N && !s) ix.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uNight: U.uNight, uC: { value: new THREE.Color(color).lerp(new THREE.Color(0xfff6e4), 0.2) }, uA: { value: 0 } } as any,
      // it lies where the fist went, but counts as further off than the body: a see-through stroke across a face reads as a stain, and in a bout it shows on nothing but the figure
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; vec4 e = modelViewMatrix*vec4( position, 1. ); gl_Position = projectionMatrix*e; vec4 f = projectionMatrix*vec4( e.xy, min( e.z, ( modelViewMatrix*vec4( 0., 1., 0., 1. ) ).z )-.95, 1. ); gl_Position.z = f.z/f.w*gl_Position.w; }',
      // bristles: each starts at its own place along the stroke, and the stroke is eaten from the tail as it ages
      fragmentShader: `uniform vec3 uC; uniform float uA, uNight; varying vec2 vU; void main(){ float b = vU.y*13., k = floor( b ), h = fract( sin( k*12.9898+3.7 )*43758.5 ), h2 = fract( sin( k*78.233+1.3 )*43758.5 ), mid = 1.-abs( vU.y-.5 )*2.; float s = h*.52*( 1.2-mid )+uA*.95; float a = smoothstep( s, s+.05, vU.x )*smoothstep( .02, .16, mid )*( .30+.45*smoothstep( .1, .9, vU.x ) ); a *= mix( 1., step( .10, abs( fract( b )-.5 ) )*.35+.65, step( .55, h2 ) ); if( a < .02 ) discard; gl_FragColor = vec4( uC*mix( .95, .34, uNight )*( .82+.26*h2 ), a ); }` });
    this.mesh = new THREE.Mesh(g, this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.visible = false; root.add(this.mesh);
  }
  /** Before the blow lands: where each fist or foot starts from. */
  begin(ends: THREE.Object3D[]) { this.root.updateWorldMatrix(true, true); this.ends = ends; this.from = ends.map(e => this.root.worldToLocal(e.getWorldPosition(new THREE.Vector3()))); }
  /** After: lay the stroke from there to here, bowed round the shoulder or the hip and turned to face the eye. */
  end(hubs: THREE.Object3D[], wide: number) {
    this.root.updateWorldMatrix(true, true); this.root.worldToLocal(vC.copy(U.uCam.value)); this.pos.fill(0);
    this.ends.forEach((e, k) => { /* a short push leaves no stroke, and a stroke comes to a point at both ends */
      const a = this.from[k], b = this.root.worldToLocal(e.getWorldPosition(vB)), h = this.root.worldToLocal(hubs[k].getWorldPosition(vA)), ra = a.distanceTo(h), rb = b.distanceTo(h), len = a.distanceTo(b); if (len < 0.62) return; const w = Math.min(wide, len * 0.17);
      const at = (t: number, o: THREE.Vector3) => { o.lerpVectors(a, b, t).sub(h); const l = Math.max(o.length(), 0.04); return o.multiplyScalar((ra + (rb - ra) * t) / l * 0.75 + 0.25).add(h); };
      for (let i = 0; i <= N; i++) { const t = i / N; at(t, vP); at(Math.min(1, t + 0.04), vT).sub(at(Math.max(0, t - 0.04), vW)); vW.copy(vC).sub(vP).cross(vT).normalize().multiplyScalar(w * Math.pow(Math.sin(Math.PI * Math.pow(t, 1.7)), 0.8)); const q = (k * (N + 1) + i) * 6; this.pos.set([vP.x + vW.x, vP.y + vW.y, vP.z + vW.z, vP.x - vW.x, vP.y - vW.y, vP.z - vW.z], q); }
    });
    (this.mesh.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true; this.age = 0; this.mesh.visible = true;
  }
  tick(dt: number) { if (!this.mesh.visible) return; this.age += dt; this.m.uniforms.uA.value = Math.max(0, (this.age - 0.03) / 0.11); if (this.age > 0.14) this.mesh.visible = false; }
}
