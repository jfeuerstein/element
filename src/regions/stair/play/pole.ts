import * as THREE from 'three';
import { Geo } from '../../../models/geo';
import { HELD_LINE, MATS, ownLine } from '../../../models/kit';
import { inkMat } from '../../../render/ink';
import { BED, GR } from '../places/green';
import { FRAMES } from '../places/plan';
/** The pole of the Eleventh as it bends, and what the gardens draw into the water. The rule is in game/gardens.ts, whoever holds it in play/green.ts. */
type V3 = [number, number, number]; const F = FRAMES[10], LONG = 7.2, N = 26;
/** A stem as long as three people: grey wood with its knots, a wrapping of green cloth where the hands go, a fork of horn below. It is built upright and laid along any curve. */
export class Stem {
  mesh: THREE.Mesh; private parts: { P: THREE.BufferAttribute; O: THREE.BufferAttribute | null; of: Float32Array; out: Float32Array | null }[] = []; private C = Array.from({ length: N + 1 }, () => new THREE.Vector3()); private A = Array.from({ length: N + 1 }, () => new THREE.Vector3()); private B = Array.from({ length: N + 1 }, () => new THREE.Vector3());
  constructor(home: THREE.Object3D) {
    const g = new Geo(1); for (let i = 0; i < N; i++) { const y = 0.07 + ((LONG - 0.07) * i) / N, r = 0.0225 - (0.0085 * i) / N; g.cyl(r, r - 0.0003, (LONG - 0.07) / N, 7, i % 5 === 3 ? 0x7f7052 : 0x8c7c5a, 0, y, 0, i === N - 1); } for (let y = 0.7; y < LONG - 0.3; y += 0.83) g.cyl(0.0255, 0.0255, 0.014, 7, 0x6a5c40, 0, y, 0); for (let i = 0; i < 4; i++) g.cyl(0.0262, 0.0258, 0.2, 7, i % 2 ? 0x4f6e3a : 0x587842, 0, 4.86 + i * 0.2, 0); for (const s of [-1, 1]) g.beam([0, 0.12, 0], [s * 0.045, 0, 0], 0.017, 0xd6caa8);
    const q = g.build(), l = ownLine(q), m = (this.mesh = new THREE.Mesh(q, MATS.held)), h = new THREE.Mesh(l, HELD_LINE); m.add(h); m.name = 'the pole'; m.castShadow = true; m.frustumCulled = h.frustumCulled = false; m.renderOrder = h.renderOrder = 1; home.add(m); for (const x of [q, l]) { const P = x.attributes.position as THREE.BufferAttribute, O = (x.attributes.aOut as THREE.BufferAttribute | undefined) ?? null; P.setUsage(THREE.DynamicDrawUsage); O?.setUsage(THREE.DynamicDrawUsage); this.parts.push({ P, O, of: Float32Array.from(P.array), out: O ? Float32Array.from(O.array) : null }); }
  }
  /** Laid along `at` (true metres, 0 the fork, 1 the head). */
  lay(at: (q: number) => V3) {
    const [x0, , z0] = at(0.7), m = this.mesh, C = this.C, T = new THREE.Vector3(), R = new THREE.Vector3(0, 0, 1); m.position.set(x0, 0, z0); m.visible = true; for (let i = 0; i <= N; i++) { const p = at(i / N); C[i].set(p[0] - x0, p[1], p[2] - z0); }
    for (let i = 0; i <= N; i++) { T.subVectors(C[Math.min(N, i + 1)], C[Math.max(0, i - 1)]).normalize(); this.A[i].crossVectors(T, Math.abs(T.z) > 0.9 ? R.set(1, 0, 0) : R.set(0, 0, 1)).normalize(); this.B[i].crossVectors(this.A[i], T).normalize(); }
    for (const { P, O, of, out } of this.parts) { const a = P.array as Float32Array, o = O?.array as Float32Array | undefined; for (let i = 0; i < a.length; i += 3) { const s = Math.min(N - 1e-3, Math.max(0, (of[i + 1] / LONG) * N)), k = Math.floor(s), u = s - k, p = C[k], q = C[k + 1], A = this.A[k], B = this.B[k], x = of[i], z = of[i + 2]; a[i] = p.x + (q.x - p.x) * u + A.x * x + B.x * z; a[i + 1] = p.y + (q.y - p.y) * u + A.y * x + B.y * z; a[i + 2] = p.z + (q.z - p.z) * u + A.z * x + B.z * z; if (o && out) { const X = out[i], Z = out[i + 2]; o[i] = A.x * X + B.x * Z; o[i + 1] = A.y * X + B.y * Z; o[i + 2] = A.z * X + B.z * Z; } } P.needsUpdate = true; if (O) O.needsUpdate = true; }
  }
  /** Where along it somebody has to hold it so that his hand is `y` high, for a curve that rises. */ static at(lay: (q: number) => V3, y: number) { let a = 0, b = 1; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (lay(m)[1] < y) a = m; else b = m; } return lay((a + b) / 2); }
  drop() { this.mesh.removeFromParent(); for (const o of [this.mesh, ...this.mesh.children] as THREE.Mesh[]) o.geometry.dispose(); }
}

const MANY = 3, SIZE = 58, oct = `float oct( vec2 q ){ q = abs( q )-vec2( ${(BED.w / 2).toFixed(2)}, ${(BED.d / 2).toFixed(2)} ); return max( max( q.x, q.y ), ( q.x+q.y+${BED.cut.toFixed(2)} )*.7071 ); }`;
/** What a garden does to the water: two tones, both only a lighter or a darker water, with an edge one could cut out. What it leaves behind it, what it pushes before it, a ring round the pole, and small waves where it has touched something. One piece that goes along with the garden. */
export class Wake {
  mesh: THREE.Mesh; private hit = 0; private t = 0; private u = { uBeds: { value: Array.from({ length: MANY }, () => new THREE.Vector4(1e4, 0, 0, 1)) }, uGo: { value: Array.from({ length: MANY }, () => new THREE.Vector4()) }, uPole: { value: new THREE.Vector3() }, uHits: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 99, 0)) }, uMid: { value: new THREE.Vector2() }, uT: { value: 0 } };
  constructor(home: THREE.Object3D) {
    const m = inkMat({ key: 'wake11', paint: 0, ink: 0, transparent: true, uniforms: this.u as never, vertPars: 'uniform vec2 uMid; varying vec2 vF;', vert: 'vF = position.xz+uMid;', pre: `varying vec2 vF; uniform vec4 uBeds[${MANY}], uGo[${MANY}], uHits[4]; uniform vec3 uPole; uniform float uT; ${oct}` }), before = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => { before.call(m, s, r); s.fragmentShader = s.fragmentShader.replace(/}\s*$/, `{ vec2 p = vF; if( abs( p.x ) > ${(GR.w - 0.05).toFixed(2)} || abs( p.y ) > ${(GR.l - 0.05).toFixed(2)} ) discard; float n = texture2D( uNoise, p*.11+uT*.012 ).r-.5, n2 = texture2D( uNoise, p*.5-uT*.02 ).r-.5, pale = 0., deep = 0.;
      for( int i = 0; i < ${MANY}; i++ ){ vec4 b = uBeds[i], g = uGo[i]; vec2 r = p-b.xy; if( dot( r, r ) > 900. ) continue; float d = oct( vec2( r.x*b.w-r.y*b.z, r.x*b.z+r.y*b.w ) ), v = length( g.xy ); deep = max( deep, smoothstep( .50, .42, d+n*.5+n2*.2 ) );
        if( v > .06 ){ vec2 e = g.xy/v; float back = -dot( r, e ), side = abs( r.x*e.y-r.y*e.x ), L = 3.+v*17., t = back/L; if( back > 0. && t < 1. ){ float w = g.z+back*.15+n2*.5, k = 1.-t; pale = max( pale, step( .5, k*smoothstep( .10+.42*k*min( v, 1. ), .02, abs( side-w ) )+.35*k ) ); float in2 = step( side, w-.25 )*step( .36+.5*t, texture2D( uNoise, vec2( side*.42, back*.045+float( i )*.13 )+uT*vec2( .004, .0 ) ).r ); deep = max( deep, in2*step( .12, k ) ); } else if( back <= 0. ) pale = max( pale, step( .5, smoothstep( .25, .8, v )*smoothstep( .30, .10, abs( d-.42-n2*.4 ) ) ) ); } }
      { float q = distance( p, uPole.xy ), f = fract( uT*.8 ); pale = max( pale, uPole.z*step( abs( q-.16-.5*f ), .045*( 1.-f ) ) ); }
      for( int i = 0; i < 4; i++ ){ vec4 h = uHits[i]; if( h.z > 5. ) continue; float q = distance( p, h.xy )+n2*.35, k = 1.-h.z/5.; for( int j = 0; j < 3; j++ ){ float R = .5+h.z*1.15-float( j )*.75; if( R > .2 ) pale = max( pale, step( abs( q-R ), .075*k*h.w*( 1.-.25*float( j ) ) )*step( .40, texture2D( uNoise, p*.31+float( j )*.2 ).r+.25*k ) ); } }
      if( pale < .5 && deep < .5 ) discard; gl_FragColor = pale > .5 ? vec4( mix( vec3( .93, .95, .90 ), vec3( .42, .52, .72 ), uNight ), .62 ) : vec4( mix( vec3( .12, .22, .22 ), vec3( .03, .05, .12 ), uNight ), .20 ); }\n}`); };
    /* only what is seen through it changes; what kind of thing the pixel is stays as it is written in the water below */ m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4;
    const q = (this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE, 1, 1).rotateX(-Math.PI / 2), m)); q.name = 'wake'; q.rotation.y = F.ry; q.renderOrder = 2; q.visible = false; home.add(q);
  }
  /** Something touches the water, or the wall: small waves go out from there (frame of the Eleventh). */ ring(x: number, z: number, s = 1) { const h = this.u.uHits.value[this.hit++ % 4]; h.set(x, z, 0, s); }
  step(dt: number, beds: readonly { x: number; z: number; a: number; vx: number; vz: number }[], mine: number, level: number, pole: { x: number; z: number } | null) {
    this.t = (this.t + dt) % 600; const b = beds[mine], u = this.u; this.mesh.visible = !!b; if (!b) return; u.uT.value = this.t; for (const h of u.uHits.value) h.z += dt; const [X, Z] = F.out(b.x, b.z); this.mesh.position.set(X, level + 0.022, Z); u.uMid.value.set(b.x, b.z); u.uPole.value.set(pole?.x ?? 0, pole?.z ?? 0, pole ? 1 : 0);
    const L = beds.map((q, i) => ({ q, d: i === mine ? -1 : Math.hypot(q.x - b.x, q.z - b.z) })).sort((p, q) => p.d - q.d); for (let i = 0; i < MANY; i++) { const { q, d } = L[i], g = u.uGo.value[i]; u.uBeds.value[i].set(d < 34 ? q.x : 1e4, q.z, Math.sin(q.a), Math.cos(q.a)); const v = Math.hypot(q.vx, q.vz) || 1, ex = q.vx / v, ez = q.vz / v, c = Math.cos(q.a), s = Math.sin(q.a); let w = 0; for (const [x, z] of RIM) w = Math.max(w, Math.abs((x * c + z * s) * ez - (z * c - x * s) * ex)); g.set(q.vx, q.vz, w * 0.94, 0); }
  }
  drop() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
const RIM: [number, number][] = [[1, 1], [1, -1], [-1, 1], [-1, -1]].flatMap(([a, b]): [number, number][] => [[(a * BED.w) / 2, b * (BED.d / 2 - BED.cut)], [a * (BED.w / 2 - BED.cut), (b * BED.d) / 2]]);
