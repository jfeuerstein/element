import * as THREE from 'three';
import { drawn } from '../core/origin';
import { U } from '../render/ink';

const N = 40, vT = new THREE.Vector3(), vA = new THREE.Vector3(), vB = new THREE.Vector3(), vE = new THREE.Vector3(), vC = new THREE.Vector3(), vD = new THREE.Vector3(), vY = new THREE.Vector3();
const slerp = (a: THREE.Vector3, b: THREE.Vector3, t: number) => { const w = Math.acos(Math.min(1, Math.max(-1, a.dot(b)))), s = Math.sin(w); return s < 1e-3 ? a.clone().lerp(b, t).normalize() : a.clone().multiplyScalar(Math.sin((1 - t) * w) / s).addScaledVector(b, Math.sin(t * w) / s); };
/** The way a hand or foot went from `a` to `b`, swung round the joint `h`: one round arc, at an even pace, with no corner in it however far round it goes. A limb that comes right through from the other side goes over the top if it was held high; drawn back low, as for a punch, it passes close by the side with the elbow bent. And every arc stands a little out of its own plane, so that from its edge it is a thin loop and not a line that turns back on itself. */
export function arc(a: THREE.Vector3, b: THREE.Vector3, h: THREE.Vector3) {
  const A = a.clone().sub(h), B = b.clone().sub(h), ra = Math.max(A.length(), 0.04), rb = Math.max(B.length(), 0.04), ua = A.divideScalar(ra), ub = B.divideScalar(rb), th = ua.angleTo(ub), far = Math.min(1, Math.max(0, (th - 1.9) / 1.0)), top = Math.min(1, Math.max(0, (ua.y - 0.12) / 0.3)), out = new THREE.Vector3(Math.sign(a.x + h.x || 1) * (1.1 - 0.6 * top), top - 0.25 * (1 - top), 0.25), dip = 0.5 * far * (1 - top), n = ua.clone().cross(ub);
  const m = ua.clone().add(ub).addScaledVector(out, far * 0.9).normalize(); if (n.lengthSq() < 1e-4) n.crossVectors(ua, m); n.normalize(); if (n.dot(out) < 0) n.negate(); const bow = 0.16 * Math.min(1, th / 1.6) * Math.min(ra, rb, 0.5);
  return Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return slerp(slerp(ua, m, t), slerp(m, ub, t), t).multiplyScalar((ra + (rb - ra) * t * t * (3 - 2 * t)) * (1 - dip * Math.sin(Math.PI * t) ** 2)).addScaledVector(n, bow * Math.sin(Math.PI * t)).add(h); });
}
/** The same way as `eye` should see it: seen from the side it stays as it is; the nearer the eye comes to the plane it lies in, the further it is turned out of that round the line between its ends, to the side `out` (1 left, -1 right). */
function open(p: THREE.Vector3[], eye: THREE.Vector3, out: number) {
  const a = p[0], c = vC.copy(p[N]).sub(a).normalize(), m = vD.copy(p[N / 2]).sub(a); m.addScaledVector(c, -m.dot(c)); if (m.length() < 0.06) return p; m.normalize(); vA.copy(eye).sub(p[N / 2]).normalize(); vY.crossVectors(c, vA); if (vY.lengthSq() < 1e-3) return p; vY.normalize(); const s = m.dot(vY), k = 0.5 /* half way: all the way round it hung down beside the hip like a coat-tail */ * Math.min(1, Math.max(0, (0.7 - Math.abs(s)) / 0.35)); if (!k) return p;
  vY.multiplyScalar(Math.sign(s + 0.5 * out * vY.x) || 1); const an = k * Math.atan2(vB.crossVectors(m, vY).dot(c), m.dot(vY)); return p.map(q => { const o = q.clone().sub(a), l = o.dot(c); return o.addScaledVector(c, -l).applyAxisAngle(c, an).addScaledVector(c, l).add(a); });
}
/** How thick the stroke is along the way: the hand starts slowly and is fastest just before it lands. A long thin tail, thickest behind the hand, round at the end. */
export const thick = (t: number) => Math.pow(t, 1.25) * (t > 0.84 ? Math.sqrt(Math.max(0, 1 - ((t - 0.84) / 0.16) ** 2)) : 1) * 1.15;
/** A blow goes from wound up to full reach in one drawing. The smear is what an animator puts between the two: a dry brush stroke along the path the fist or foot took, there for two drawings and gone. */
export class Smear {
  mesh: THREE.Mesh; age = 9; private ways: { p: THREE.Vector3[]; w: number; out: number }[] = []; private ends: THREE.Object3D[] = []; private from: THREE.Vector3[] = []; private pos = new Float32Array(2 * (N + 1) * 2 * 3); /** which way it runs there, and how thick it is */ private way = new Float32Array(2 * (N + 1) * 2 * 4); private m: THREE.ShaderMaterial;
  constructor(private root: THREE.Object3D, color: number) {
    const g = new THREE.BufferGeometry(), uv = new Float32Array(2 * (N + 1) * 2 * 2), ix: number[] = [];
    for (let k = 0; k < 2; k++) for (let i = 0; i <= N; i++) for (let s = 0; s < 2; s++) { const v = (k * (N + 1) + i) * 2 + s; uv[v * 2] = i / N; uv[v * 2 + 1] = s; if (i < N && !s) ix.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('way', new THREE.BufferAttribute(this.way, 4)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uNight: U.uNight, uC: { value: new THREE.Color(color).lerp(new THREE.Color(0xfff6e4), 0.2) }, uA: { value: 0 } } as any,
      // it lies where the fist went, but counts as further off than the body: a see-through stroke across a face reads as a stain, and in a bout it shows on nothing but the figure
      vertexShader: 'attribute vec4 way; varying vec2 vU; void main(){ vU = uv; vec4 e = modelViewMatrix*vec4( position, 1. ); vec3 d = mat3( modelViewMatrix )*way.xyz, q = cross( normalize( -e.xyz ), d ); e.xyz += q*way.w/max( length( q )/max( length( d ), 1e-4 ), .45 ); /* where it runs at the eye it is thin, so it never folds over */ gl_Position = projectionMatrix*e; vec4 f = projectionMatrix*vec4( e.xy, min( e.z, ( modelViewMatrix*vec4( 0., 1., 0., 1. ) ).z )-.95, 1. ); gl_Position.z = f.z/f.w*gl_Position.w; }',
      // bristles: each starts at its own place along the stroke, and the stroke is eaten from the tail as it ages
      fragmentShader: `uniform vec3 uC; uniform float uA, uNight; varying vec2 vU; void main(){ float b = vU.y*13., k = floor( b ), h = fract( sin( k*12.9898+3.7 )*43758.5 ), h2 = fract( sin( k*78.233+1.3 )*43758.5 ), mid = 1.-abs( vU.y-.5 )*2.; float s = h*.52*( 1.2-mid )+uA*.95; float a = smoothstep( s, s+.05, vU.x )*smoothstep( .02, .16, mid )*( .30+.45*smoothstep( .1, .9, vU.x ) ); a *= mix( 1., step( .10, abs( fract( b )-.5 ) )*.35+.65, step( .55, h2 ) ); if( a < .02 ) discard; gl_FragColor = vec4( uC*mix( .95, .34, uNight )*( .82+.26*h2 ), a ); }` });
    this.mesh = new THREE.Mesh(g, this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.visible = false; root.add(this.mesh);
  }
  /** Before the blow lands: where each fist or foot starts from. */
  begin(ends: THREE.Object3D[]) { this.root.updateWorldMatrix(true, true); this.ends = ends; this.from = ends.map(e => this.root.worldToLocal(e.getWorldPosition(new THREE.Vector3()))); }
  /** After: the stroke runs from there to here, round the shoulder or the hip. */
  end(hubs: THREE.Object3D[], wide: number) {
    this.root.updateWorldMatrix(true, true); this.ways = [];
    this.ends.forEach((e, k) => { /* a short push leaves no stroke */
      const a = this.from[k], b = this.root.worldToLocal(e.getWorldPosition(vB)), h = this.root.worldToLocal(hubs[k].getWorldPosition(vA)), len = a.distanceTo(b); if (len >= 0.62) this.ways[k] = { p: arc(a, b, h), w: Math.min(wide, len * 0.17), out: Math.sign(a.x + h.x) }; });
    this.age = 0; this.mesh.visible = true; this.lay();
  }
  /** It is turned to the eye where it is drawn, so it is one stroke from every side; and where its whole round lies edge on to the eye it is swung out to the side its arm is on, or from behind it is a straight blade. */
  private lay() {
    const eye = this.root.worldToLocal(drawn(vE.copy(U.uCam.at))); this.pos.fill(0); this.way.fill(0);
    this.ways.forEach(({ p, w, out }, k) => { const path = open(p, eye, out);
      for (let i = 0; i <= N; i++) { vT.copy(path[Math.min(N, i + 1)]).sub(path[Math.max(0, i - 1)]).normalize(); for (let s = 0; s < 2; s++) { const q = (k * (N + 1) + i) * 2 + s; path[i].toArray(this.pos, q * 3); vT.toArray(this.way, q * 4); this.way[q * 4 + 3] = (s ? -1 : 1) * w * thick(i / N); } }
    });
    const g = this.mesh.geometry.attributes; g.position.needsUpdate = g.way.needsUpdate = true;
  }
  tick(dt: number) { if (!this.mesh.visible) return; this.age += dt; this.m.uniforms.uA.value = Math.max(0, (this.age - 0.03) / 0.11); if (this.age > 0.14) this.mesh.visible = false; else this.lay(); }
}
