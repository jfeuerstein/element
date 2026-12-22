import * as THREE from 'three';
import { HALF } from '../world/layout';
import { CELL, N, Terrain } from '../world/terrain';
import { CLIFF, GROUND, inkMat, U } from './ink';

const CH = 10, Q = (N - 1) / CH; // 10x10 chunks of 64 quads
export function bakeTextures(t: Terrain) {
  const hd = new Uint16Array(N * N * 4), md = new Uint8Array(N * N * 4), hf = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, l = t.h[k - (i ? 1 : 0)], r = t.h[k + (i < N - 1 ? 1 : 0)], u = t.h[k - (j ? N : 0)], d = t.h[k + (j < N - 1 ? N : 0)];
    let nx = (l - r) / (2 * CELL), nz = (u - d) / (2 * CELL); const q = 1 / Math.hypot(nx, 1, nz); nx *= q; nz *= q;
    hd[k * 4] = hf(t.h[k]); hd[k * 4 + 1] = hf(nx); hd[k * 4 + 2] = hf(nz); hd[k * 4 + 3] = hf(q);
    md[k * 4] = t.sand[k] * 255; md[k * 4 + 1] = t.field[k] * 255; md[k * 4 + 2] = t.path[k] * 255; md[k * 4 + 3] = t.wood[k] * 255;
  }
  const mk = (d: any, type: THREE.TextureDataType) => { const x = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, type); x.magFilter = x.minFilter = THREE.LinearFilter; x.needsUpdate = true; return x; };
  U.uHeight.value = mk(hd, THREE.HalfFloatType); U.uMat.value = mk(md, THREE.UnsignedByteType);
}

export class TerrainMesh {
  group = new THREE.Group();
  private chunks: { x: number; z: number; lods: (THREE.BufferGeometry | null)[]; mesh: THREE.Mesh; lod: number }[] = [];
  constructor(private t: Terrain) {
    const mat = inkMat({
      paint: 0.5, key: 'terrain', uniforms: { uMat: U.uMat, uTide: U.uTide }, pre: `#define DRAWN
${GROUND}${CLIFF}\nuniform float uTide; uniform sampler2D uHeight, uShadeMap; float gRk = 0.; vec4 gCl = vec4(0.);`,
      colorFrag: `float gr; vec3 gN = inverseTransformDirection(normalize(vNormal), viewMatrix); diffuseColor.rgb = groundColor(vWP.xz, vWP.y, gN, uTide, gr, gRk);
        { float td = distance( uCam.xz, vWP.xz ); if( td > 60. ){ vec2 so = uSunDir.xz/max( uSunDir.y, .22 )*3.6; diffuseColor.rgb *= mix( vec3( 1. ), vec3( .50, .54, .66 ), texture2D( uShadeMap, ( vWP.xz+so )/${(HALF * 2).toFixed(1)}+.5 ).r*smoothstep( 62., 88., td )*( 1.-uNight*.5 ) ); } }
        if( gRk > .01 ){ float cd = distance( uCam, vWP ); vec4 c1 = cliff( vWP, gN, .021 ), c2 = cliff( vWP, gN, .067 ); float fine = 1.-smoothstep( 45., 150., cd ); vec4 c3 = vec4( .5, .5, 0., .5 ), c0 = cliff( vWP, gN, .0072 ); float near = 1.-smoothstep( 8., 34., cd ); if( near > .01 ) c3 = cliff( vWP, gN, .23 ); gCl = vec4( ( c0.xy-.5 )*.9 + ( c1.xy-.5 )*1.15 + ( c2.xy-.5 )*.75*fine + ( c3.xy-.5 )*.42*near, max( max( c1.z*smoothstep( .48, .66, c0.w+.12 ), c2.z*.28*fine ), c3.z*.55*near ), c0.w*.42 + c1.w*.36 + c2.w*.22 + ( c3.w-.5 )*.12*near );
          diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb*mix( vec3( .82, .75, .79 ), vec3( 1.26, 1.17, 1.02 ), smoothstep( .16, .84, gCl.w ) ), gRk ); { float lw = texture2D( uNoise, vWP.xz/47. ).r, lh = ( vWP.y + lw*15. + ( texture2D( uNoise, vWP.xz/17. ).r-.5 )*1.6 )/12., lf = fract( lh ), lo = smoothstep( .575, .61, texture2D( uNoise, vWP.xz/43. + floor( lh )*.37 ).r )*gRk*( 1.-smoothstep( 160., 420., cd )*.6 ); diffuseColor.rgb *= mix( vec3( 1. ), vec3( 1.22, 1.17, 1.06 ), lo*smoothstep( .0, .01, lf )*smoothstep( .09, .06, lf ) )*mix( vec3( 1. ), vec3( .66, .58, .62 ), lo*smoothstep( .90, .93, lf )*smoothstep( 1., .99, lf ) ); } float bsE; { float su = vWP.x*.8 + vWP.z*.6, bs = texture2D( uNoise, vec2( su/150. + vWP.y/240., vWP.y/310. + .13 ) ).r*.80 + c0.x*.16 + c1.x*.055; float md = smoothstep( .425, .436, bs )*smoothstep( .650, .638, bs ); bsE = max( smoothstep( .03, .008, abs( bs-.483 ) ), smoothstep( .03, .008, abs( bs-.592 ) ) ); diffuseColor.rgb *= mix( vec3( 1. ), vec3( .84, .77, .78 ), md*gRk*( 1.-uNight*.5 ) )*mix( vec3( 1. ), vec3( .64, .61, .72 ), smoothstep( .475, .492, bs )*smoothstep( .60, .585, bs )*gRk*( 1.-uNight*.5 ) ); } // one joined-up shadow shape across the face, before any small drawing
          diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb*vec3( .44, .38, .42 ), gCl.z*gRk*.8*max( bsE, .75*( 1.-smoothstep( 14., 45., cd ) ) )*( 1.-smoothstep( 120., 420., cd )*.7 ) );
          float pen = 1.-smoothstep( 26., 80., cd ); if( pen > .01 ){ // close to, the face is drawn: cracks in pen, and patches of short hatching where it turns from the light
            float br = smoothstep( .40, .50, texture2D( uNoise, vWP.xz/5.3 + vWP.y/6.1 ).r ), ln = max( smoothstep( .68, .88, c2.z )*br, smoothstep( .50, .80, c3.z )*near*smoothstep( .52, .60, texture2D( uNoise, vWP.xz/3.1 - vWP.y/4.7 ).r )*.8 );
            float su = vWP.x*.8 + vWP.z*.6, hq = su*2.6 + vWP.y*3.4 + ( texture2D( uNoise, vec2( su, vWP.y )/9. ).r-.5 )*.9, hp = smoothstep( .53, .60, texture2D( uNoise, vec2( su/3.4, vWP.y/5.6 ) ).r ), ha = 1.-smoothstep( .05*hp, .05*hp+.03+fwidth( hq )*.7, abs( fract( hq )-.5 ) );
            diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb*vec3( .27, .22, .25 ), max( ln*.9, ha*hp*.62*( 1.-smoothstep( 14., 40., cd ) ) )*pen*gRk ); } }`,
      normalFrag: `if( gRk > .01 ){ vec3 wn = vec3( 0. ); for( int i = 0; i < 4; i++ ){ vec2 of = vec2( i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1. )*3.4; wn += texture2D( uHeight, ( vWP.xz+of )/${(HALF * 2).toFixed(1)}+.5 ).gab*vec3( 1., 1., 1. ); } wn = normalize( mix( inverseTransformDirection( normal, viewMatrix ), normalize( wn.xzy ), gRk*.85 ) ); vec3 sd = normalize( vec3( wn.z, .0001, -wn.x ) ); wn = normalize( wn + ( sd*gCl.x*.75 + vec3( 0., 1., 0. )*gCl.y*.6 )*gRk ); normal = normalize( ( viewMatrix*vec4( wn, 0. ) ).xyz ); }`,
    });
    for (let cj = 0; cj < CH; cj++) for (let ci = 0; ci < CH; ci++) {
      const mesh = new THREE.Mesh(this.geo(ci, cj, 4), mat); mesh.receiveShadow = true; mesh.castShadow = false; mesh.matrixAutoUpdate = false;
      const c = { x: -HALF + (ci + 0.5) * Q * CELL, z: -HALF + (cj + 0.5) * Q * CELL, lods: [null, null, mesh.geometry] as (THREE.BufferGeometry | null)[], mesh, lod: 2 };
      mesh.userData.c = [ci, cj]; this.chunks.push(c); this.group.add(mesh);
    }
  }
  private geo(ci: number, cj: number, step: number) {
    const n = Q / step + 1, t = this.t, i0 = ci * Q, j0 = cj * Q, vc = n * n + n * 4, pos = new Float32Array(vc * 3), nor = new Float32Array(vc * 3), ix: number[] = [];
    const put = (v: number, i: number, j: number, drop: number) => {
      const k = j * N + i, l = t.h[k - (i ? 1 : 0)], r = t.h[k + (i < N - 1 ? 1 : 0)], u = t.h[k - (j ? N : 0)], d = t.h[k + (j < N - 1 ? N : 0)], nx = (l - r) / (2 * CELL), nz = (u - d) / (2 * CELL), q = 1 / Math.hypot(nx, 1, nz);
      pos.set([-HALF + i * CELL, t.h[k] - drop, -HALF + j * CELL], v * 3); nor.set([nx * q, q, nz * q], v * 3);
    };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) put(j * n + i, i0 + i * step, j0 + j * step, 0);
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    let v = n * n; const edge = (f: (k: number) => [number, number], flip: boolean) => {
      for (let k = 0; k < n; k++) { const [i, j] = f(k); put(v + k, i0 + i * step, j0 + j * step, step * 1.6); if (k < n - 1) { const [p, q] = f(k + 1), a = j * n + i, b = q * n + p, c = v + k, d = v + k + 1; flip ? ix.push(a, b, c, b, d, c) : ix.push(a, c, b, b, c, d); } } v += n;
    };
    edge(k => [k, 0], true); edge(k => [k, n - 1], false); edge(k => [0, k], false); edge(k => [n - 1, k], true);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(ix); g.computeBoundingSphere(); return g;
  }
  update(x: number, z: number) {
    let built = 0;
    for (const c of this.chunks) {
      const d = Math.max(Math.abs(c.x - x), Math.abs(c.z - z)) - 64, want = d < 70 ? 0 : d < 230 ? 1 : 2;
      if (want === c.lod) continue;
      if (!c.lods[want]) { if (built++ > 1) continue; const [i, j] = c.mesh.userData.c; c.lods[want] = this.geo(i, j, [1, 2, 4][want]); }
      c.mesh.geometry = c.lods[want]!; c.lod = want;
    }
  }
}
