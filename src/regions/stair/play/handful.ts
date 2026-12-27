import * as THREE from 'three';
import type { Hand } from '../../../game/ladle';
import { U } from '../../../render/ink';
/** How the hand of water looks (the rule is in game/ladle.ts): one body of water over the bowl of a ladle, and the thirty drops it comes apart into. It is drawn as clear water is: what lies behind it stands in it upside down, the meadow above and the sky below, with one hard light where the sun is, light gathered on the far side, and a bright rim. */
type P3 = THREE.Vector3; /** One hand in metres; how wide and how high the water stands, for a whole ladle full. */ export const HAND = 0.115, WIDE = 0.118, TALL = 0.15; const RIM = -0.02, N = 28, M = 18, PI = Math.PI;
const clamp = (v: number) => Math.min(1, Math.max(0, v)), soft = (a: number, b: number, v: number) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;
const VERT = `varying vec3 vN, vW; varying vec3 vO; void main(){ vec4 p = vec4( position, 1. ); vec3 n = normal; vO = position;
#ifdef USE_INSTANCING
  p = instanceMatrix*p; n = mat3( instanceMatrix )*n;
#endif
  p = modelMatrix*p; vW = p.xyz; vN = normalize( mat3( modelMatrix )*n ); gl_Position = projectionMatrix*viewMatrix*p; }`;
const FRAG = `uniform vec3 uSunDir, uSunCol, uSkyTop, uSkyMid, uSkyLow; uniform float uNight, uT, uBig; varying vec3 vN, vW, vO;
void main(){ vec3 N = normalize( vN ), V = normalize( cameraPosition-vW ), L = normalize( uSunDir ); float nv = dot( N, V ), day = 1.-uNight; vec3 up = vec3( 0., 1., 0. ), sun = uSunCol/max( max( uSunCol.r, uSunCol.g ), .001 );
  /* what one sees through it: the world the wrong way up */ vec3 T = refract( -V, N, .75 ); float y = -N.y*.9+T.y*.35+.10*sin( vO.x*38.+uT*2.1 )*sin( vO.z*31.-uT*1.7 )*uBig; vec3 grass = vec3( .20, .33, .12 )*mix( 1., .22, uNight ), sky = mix( uSkyMid, vec3( .80, .93, .95 ), .45*day )*mix( 1.05, .6, uNight ), deep = vec3( .10, .29, .33 )*mix( 1., .30, uNight );
  vec3 c = mix( mix( grass, deep, .55 ), mix( deep, sky, .42 ), smoothstep( -.16, -.10, y ) ); c = mix( c, sky, smoothstep( .28, .34, y ) );
  /* light that has gone through it gathers opposite the sun */ float g = dot( N, -L )+.05*sin( vO.x*52.+uT*3.1+vO.y*40. )*uBig; c = mix( c, sun*vec3( 1.12, 1.16, .92 ), smoothstep( .60, .64, g )*day*.9 ); c = mix( c, sun*vec3( .86, 1., .90 ), smoothstep( .40, .43, g )*( 1.-smoothstep( .60, .64, g ) )*day*.35 );
  /* a bright rim, and round that the drawn edge */ float e = 1.-nv; c = mix( c, mix( vec3( .82, .95, .95 ), sun, .3 )*mix( 1.05, .55, uNight ), smoothstep( .60, .64, e )*( 1.-smoothstep( .80, .84, e ) )*.85 ); c = mix( c, vec3( .05, .16, .21 ), smoothstep( .84, .88, e ) );
  /* the sun, and a window of sky beside it */ vec3 R = reflect( -V, N ); float s = dot( R, L ), k = dot( R, normalize( L+vec3( -.55, .25, .5 ) ) ); c = mix( c, vec3( 1.5, 1.48, 1.38 )*mix( 1., .75, uNight ), smoothstep( .925, .935, s ) ); c = mix( c, vec3( 1.02, 1.08, 1.06 )*mix( 1., .5, uNight ), smoothstep( .965, .97, k )*.8 );
  gl_FragColor = vec4( c, .018 ); }`;
const stuff = (big: number, uT: { value: number }) => { const m = new THREE.ShaderMaterial({ uniforms: { ...U, uT, uBig: { value: big } } as never, vertexShader: VERT, fragmentShader: FRAG }); m.userData.region = true; return m; };
/** One drop on its way, and afterwards the bead it leaves in the grass. */
interface Drop { p: P3; v: P3; r: number; down: number; floor: number }
export class Handful {
  readonly body: THREE.Mesh; private drops: THREE.InstancedMesh; private L: Drop[] = []; private uT = { value: 0 }; private at: THREE.BufferAttribute; private nor: THREE.BufferAttribute; private shade: THREE.Mesh; private uK = { value: 0 };
  /** a drop has just come down there */ onDown: (p: P3, r: number) => void = () => {};
  constructor(private home: THREE.Object3D) {
    const g = new THREE.BufferGeometry(), ix: number[] = [], W = N + 1; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; ix.push(a, d, b, a, c, d); } this.at = new THREE.BufferAttribute(new Float32Array((M + 1) * W * 3), 3); this.nor = new THREE.BufferAttribute(new Float32Array((M + 1) * W * 3), 3); this.at.setUsage(THREE.DynamicDrawUsage); this.nor.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.at); g.setAttribute('normal', this.nor); g.setIndex(ix);
    this.body = new THREE.Mesh(g, stuff(1, this.uT)); this.body.name = 'a hand of water'; this.body.frustumCulled = false; this.body.castShadow = true; this.body.visible = false; this.body.renderOrder = 2;
    this.drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), stuff(0, this.uT), 40); this.drops.name = 'drops of it'; this.drops.frustumCulled = false; this.drops.castShadow = true; this.drops.count = 0;
    { /* in the empty bowl under it: its shadow, and the light it lets through */ const d = new THREE.CircleGeometry(0.094, 24); d.rotateX(-PI / 2); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uT: this.uT, uK: this.uK, uNight: U.uNight }, vertexShader: 'varying vec2 q; void main(){ q = position.xz/.094; gl_Position = projectionMatrix*modelViewMatrix*vec4( position, 1. ); }', fragmentShader: 'uniform float uT, uK, uNight; varying vec2 q; void main(){ float r = length( q ), a = atan( q.y, q.x ), w = abs( r-.42-.10*sin( a*3.+uT*2.3 )-.06*sin( a*5.-uT*3.1 ) ), l = 1.-smoothstep( .05, .08, w ); l = max( l, 1.-smoothstep( .12, .15, length( q-.12*vec2( sin( uT*1.9 ), cos( uT*2.3 ) ) ) ) ); gl_FragColor = vec4( mix( vec3( .02, .05, .06 ), vec3( 1.0, .98, .72 )*mix( 1., .4, uNight ), l ), uK*mix( .42, .85, l )*( 1.-smoothstep( .9, 1., r ) ) ); }' }); m.userData.region = true; this.shade = new THREE.Mesh(d, m); this.shade.renderOrder = 1.5; this.shade.visible = false; }
    home.add(this.body, this.drops, this.shade);
  }
  /** `bowl`: the middle of it, level with its rim. */
  step(dt: number, H: Hand, bowl: P3, yaw: number) {
    this.uT.value += dt; const on = H.phase !== 'empty'; this.body.visible = on; this.shade.visible = on && H.h > 0.3; this.uK.value = soft(0.35, 0.8, H.h) * (1 - 0.6 * H.drawn); this.shade.position.set(bowl.x, bowl.y - 0.05, bowl.z); if (on) { this.body.position.copy(bowl); this.body.rotation.y = yaw; this.shape(H); } this.fall(dt);
  }
  /** The body is turned once round from its lowest point to its highest. */
  private shape(H: Hand) {
    const t = this.uT.value, D = H.drawn, s = Math.cbrt(Math.max(0.05, H.full)), up = soft(0.22, 0.62, H.h), hang = soft(0.1, 0.4, H.h) * (1 - up) /* it still hangs on to the bowl */, low = Math.min(H.h, 1.15) * HAND + Math.max(0, H.h - 1.15) * 0.3 * HAND, y0 = mix(RIM - 0.045, low, up), rise = soft(0, 0.42, H.h), y1 = mix(RIM, H.h * HAND + TALL * s, rise) + (H.h > 1.15 ? (H.h - 1.15) * 0.35 * HAND : 0), R = WIDE * s * (1 - 0.36 * D), W = N + 1, S = H.shake, p = this.at, n = this.nor, A = p.array as Float32Array, B = n.array as Float32Array;
    for (let j = 0; j <= M; j++) {
      const f = (j / M - 0.5) * PI, sn = Math.sin(f), cs = Math.cos(f), v = sn < 0 ? 0.30 * (1 + sn * (2 - Math.abs(sn)) * 1) : 0.30 + 0.70 * sn /* wide low down, and nearly flat below */, flat = Math.max(0, cs) ** 0.78;
      /* the neck: where it is thinnest it will come apart */ const neck = 1 - D * (0.80 * Math.exp(-(((v - 0.46) / 0.15) ** 2)) - 0.10 * Math.exp(-(((v - 0.82) / 0.16) ** 2))) - 0.45 * D * Math.exp(-(((v - 0.12) / 0.10) ** 2)), stem = 1 - 0.55 * hang * Math.exp(-(((v - 0.22) / 0.2) ** 2)), bowlful = mix(0.80, 1, soft(0, 0.5, H.h)), r = R * flat * neck * stem * bowlful, bend = 0.35 + 0.95 * v + 0.9 * D * v * v, X = H.lean[0] * bend * up, Z = H.lean[1] * bend * up;
      for (let i = 0; i <= N; i++) { const a = (i / N) * 2 * PI, q = (j * W + i) * 3, w = 1 + S * Math.sin(PI * v) * (0.075 * Math.sin(3 * a + t * 9.1 + v * 3) + 0.055 * Math.sin(2 * a - t * 7.3)) + 0.012 * Math.sin(2 * a + t * 3.1); A[q] = X + Math.sin(a) * r * w; A[q + 1] = y0 + (y1 - y0) * v + S * 0.010 * Math.sin(t * 10.7 + v * 5 + a) * v + 0.0022 * Math.sin(t * 5.1 + 2 * a) * v; A[q + 2] = Z + Math.cos(a) * r * w; }
    }
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const q = (j * W + i) * 3; if (j === 0 || j === M) { B[q] = 0; B[q + 1] = j ? 1 : -1; B[q + 2] = 0; continue; } const l = (j * W + ((i + N - 1) % N)) * 3, r = (j * W + ((i + 1) % N)) * 3, d = q - W * 3, u = q + W * 3, ax = A[r] - A[l], ay = A[r + 1] - A[l + 1], az = A[r + 2] - A[l + 2], bx = A[u] - A[d], by = A[u + 1] - A[d + 1], bz = A[u + 2] - A[d + 2], x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax, k = -1 / (Math.hypot(x, y, z) || 1); B[q] = x * k * -1; B[q + 1] = y * k * -1; B[q + 2] = z * k * -1; }
    p.needsUpdate = n.needsUpdate = true;
  }
  /** It came apart: `H.rain`, from where the bowl was. `floor`: how high the grass is there. */
  rain(H: Hand, bowl: P3, yaw: number, floor: (x: number, z: number) => number) { const c = Math.cos(yaw), s = Math.sin(yaw), to = (x: number, z: number): [number, number] => [x * c + z * s, -x * s + z * c]; for (const d of H.rain) { const [x, z] = to(d.x, d.z), [vx, vz] = to(d.vx, d.vz - 0.85 /* towards his shoes */), p = new THREE.Vector3(bowl.x + x, bowl.y + d.y, bowl.z + z); this.L.push({ p, v: new THREE.Vector3(vx, d.vy, vz), r: d.r, down: 0, floor: floor(p.x, p.z) }); } while (this.L.length > 40) this.L.shift(); }
  /** One stream of it goes from the ladle to where it is wanted: `n` drops, one after the other. */
  pour(from: P3, to: P3, full: number, n = 14) { for (let i = 0; i < n; i++) { const u = i / n, T = 0.30 + 0.16 * u, p = from.clone().add(new THREE.Vector3(0.05 * Math.sin(i * 2.4), 0.04 + 0.1 * (1 - u), 0.05 * Math.cos(i * 2.4))), aim = to.clone().add(new THREE.Vector3(0.12 * Math.sin(i * 5.1), 0.12 * Math.cos(i * 3.3), 0.12 * Math.sin(i * 1.7))), v = aim.sub(p).multiplyScalar(1 / T); v.y += 4.9 * T; this.L.push({ p, v, r: 0.036 * Math.cbrt(full) * (0.7 + 0.5 * Math.abs(Math.sin(i * 7.7))), down: -T, floor: -1e9 }); } while (this.L.length > 40) this.L.shift(); }
  private M4 = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private S = new THREE.Vector3(); private UP = new THREE.Vector3(0, 1, 0); private V = new THREE.Vector3();
  private fall(dt: number) {
    let n = 0; const o = this.drops; if (this.L.length) o.position.set(this.L[0].p.x, 0, this.L[0].p.z); this.L = this.L.filter(d => {
      let sx = d.r, sy = d.r; if (d.down <= 0) { d.v.y -= 9.8 * dt; d.p.addScaledVector(d.v, dt); const v = d.v.length(), k = Math.min(0.9, v * 0.16); sx = d.r * (1 - 0.32 * k); sy = d.r * (1 + 1.1 * k); this.Q.setFromUnitVectors(this.UP, this.V.copy(d.v).normalize()); if (d.down < 0) { d.down += dt; if (d.down >= 0) { this.onDown(d.p, d.r); return false; } } else if (d.p.y <= d.floor + 0.05) { d.p.y = d.floor + 0.045 + 0.09 * Math.abs(Math.sin(d.p.x * 91)); d.down = 0.001; this.onDown(d.p, d.r); } }
      else { /* a bead in the grass: it lies there for a while, and shines */ d.down += dt; if (d.down > 13) return false; const k = 1 - soft(8, 13, d.down), b = 1 + 0.5 * Math.exp(-d.down * 9) * Math.sin(d.down * 40); this.Q.identity(); sx = d.r * 0.72 * k * b; sy = (d.r * 0.5 * k) / b; }
      this.S.set(sx, sy, sx); this.V.copy(d.p).sub(o.position); o.setMatrixAt(n++, this.M4.compose(this.V, this.Q, this.S)); return true; }); o.count = n; o.instanceMatrix.needsUpdate = true;
  }
  get falling() { return this.L.some(d => d.down <= 0); }
  drop() { for (const m of [this.body, this.drops, this.shade]) { m.removeFromParent(); m.geometry.dispose(); (m.material as THREE.Material).dispose(); } this.L = []; void this.home; }
}
