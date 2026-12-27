import * as THREE from 'three';
import { HALF } from '../world/layout';
import { CELL, N, Terrain } from '../world/terrain';
import { KNOLLS } from '../world/knolls';
import { smooth } from '../core/math';
import type { Job } from '../world/contract';
import { FRAME } from '../world/jobs';
import { type Beside, flag, Stream } from '../world/stream';
import { type Held, OWN, ROW, TILE } from '../world/tiles';
import { WIN, win } from '../core/origin';
import { CLIFF, BLOCKS, GROUND, inkMat, U } from './ink';
import { LandWindow } from './landWindow';

const CH = 10, Q = (N - 1) / CH; // 10x10 chunks of 64 quads
export function bakeTextures(t: Terrain) {
  const hd = new Uint16Array(N * N * 4), md = new Uint8Array(N * N * 4), hf = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, l = t.h[k - (i ? 1 : 0)], r = t.h[k + (i < N - 1 ? 1 : 0)], u = t.h[k - (j ? N : 0)], d = t.h[k + (j < N - 1 ? N : 0)];
    let nx = (l - r) / (2 * CELL), nz = (u - d) / (2 * CELL); const q = 1 / Math.hypot(nx, 1, nz); nx *= q; nz *= q;
    hd[k * 4] = hf(t.h[k]); hd[k * 4 + 1] = hf(nx); hd[k * 4 + 2] = hf(nz); /* what a half float lacks of the height (up to 3 cm here) is left out: with it every blade of grass and every shore of the delta would lie a little elsewhere than it always did. New tiles have it */ hd[k * 4 + 3] = 0;
    md[k * 4] = t.sand[k] * 255; md[k * 4 + 1] = t.field[k] * 255; md[k * 4 + 2] = t.path[k] * 255; md[k * 4 + 3] = t.wood[k] * 255;
  }
  const mk = (d: any, type: THREE.TextureDataType) => { const x = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, type); x.magFilter = x.minFilter = THREE.LinearFilter; x.needsUpdate = true; return x; };
  U.uHeight.value = DELTA.height.value = mk(hd, THREE.HalfFloatType); U.uMat.value = DELTA.paint.value = mk(md, THREE.UnsignedByteType);
}

/** The delta's own pictures, for its own ground. What is everywhere reads the window, once there is one (landWindow.ts). */
const DELTA = { height: { value: null as THREE.DataTexture | null }, paint: { value: null as THREE.DataTexture | null } }, NONE = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); NONE.needsUpdate = true;
/** A stretch of ground that is drawn: the delta, or a tile beside it. `row` heights to a row, the first of its own at `at`, which lies at `x`, `z`. A tile brings the rows around it; what the delta needs of them for its slopes it asks of `t`. */
interface Land { h: Float32Array; row: number; at: number; x: number; z: number; delta: boolean }
interface Piece { x: number; z: number; land: Land; ci: number; cj: number; /** full and half, once built */ lods: (THREE.BufferGeometry | null)[]; mesh: THREE.Mesh; lod: number; q: Quarter }
interface Quarter { mesh: THREE.Mesh; parts: { c: Piece; g: THREE.BufferGeometry | null; /** how many corners */ n: number }[]; stale: boolean }
/** The sides of a piece in points, on a tile as in the delta. */
const TP = OWN / Q;
export class TerrainMesh {
  group = new THREE.Group();
  private chunks: Piece[] = []; private mat: THREE.Material; private far: THREE.Material; /** the pictures of the land round the eye, once the stream has somewhere to send them (`card`) */ view: LandWindow | null = null; /** brings in what lies beside the delta. Only there if something does */ stream: Stream | null = null;
  constructor(private t: Terrain, /** what lies beside the delta, if anything does */ beside: Beside | null = null) {
    const groundMat = (own: Record<string, { value: unknown }>) => inkMat({
      paint: 0.5, key: 'terrain', vertPars: 'attribute float aKn; varying float vKn;', vert: 'vKn = aKn;', uniforms: { uTide: U.uTide, ...own }, pre: `#define DRAWN
uniform sampler2D uHeight; float gLip = 0., gPool = 0., gBare = 0., gFar = 0., gScuff = 0., gPave = 0.;
${GROUND}${CLIFF}${BLOCKS}\nuniform float uTide; uniform sampler2D uShadeMap; float gRk = 0.; vec4 gCl = vec4(0.);
/** On a bank too steep to stand on grass hangs: tussock over tussock, each combed downhill, dark where it grows and pale at the tips, and the one above lies over the one below. S is the width of one in metres. Gives how light it is there: 0 is as it was. */
float mane( vec3 w, vec3 n, float S ){ bool ax = abs( n.x )+( texture2D( uNoise, laid( w.xz, 19. ) ).r-.5 )*.2 > abs( n.z ); float o = ( ax ? uOrg.y : uOrg.x )/S, of = fract( o ), u = ( ax ? w.z : w.x )/S+of, v = -w.y/( S*.62 )+( texture2D( uNoise, laid( w.xz, 9. ) ).r-.5 )*1.6, aa = fwidth( v )*.8+.02, r = floor( v );
  for( int i = 1; i >= 0; i-- ){ float R = r-float( i ), a = u+.5*mod( R, 2. )+( bh1( R*3.1 )-.5 )*.4, c = floor( a ), h = bh1( mod( c+floor( o ), 911. )*1.7+R*7.3 ), x = a-c-.5, t = ( v-R )/( 1.35+.55*h ); float s = ( x+( h-.5 )*.9*t*t )*8., b = floor( s ), f = abs( s-b-.5 )*2., hb = bh1( b*5.3+h*61. ), E = 1.-.30*abs( x*2. )-.52*hb-.36*f*f; if( t < E+aa && ( i == 0 || t < 1. ) ){ float on = smoothstep( E+aa, E-aa, t ), k = clamp( t/max( E, .2 ), 0., 1. ); if( i == 1 && on < .5 ) continue; return ( mix( -1., 1., smoothstep( .10, .95, k ) )+( hb-.5 )*.7-.35*smoothstep( .75, 1., f )*k )*( .30+1.05*h*h ); } }
  return -1.; }`,
      colorFrag: `float gr; vec3 gN = inverseTransformDirection(normalize(vNormal), viewMatrix); diffuseColor.rgb = groundColor(vWP.xz, vWP.y, gN, uTide, gr, gRk); gBare = clamp( 1.-gr-gRk*( 1.-.65*smoothstep( .70, .80, gN.y ) ) /* rock that comes through a slope is ground, no cliff */, 0., 1. )*( 1.-gPool ); gSoil = gBare*( 1.-gPave );
        { float td = distance( uCam.xz, vWP.xz ); if( td > 60. ){ vec2 so = uSunDir.xz/max( uSunDir.y, .22 )*3.6; gFar = texture2D( uShadeMap, inWin( vWP.xz+so, uWin ) ).r*smoothstep( 62., 88., td ); diffuseColor.rgb *= mix( vec3( 1. ), mix( vec3( .50, .54, .66 ), vec3( .56, .54, .56 ), gBare ), gFar*( 1.-uNight*.5 ) ); }
          if( gBare > .01 && td < 46. ) gScuff = max( scuffs( vWP.xz, 1.9 )*( 1.-smoothstep( 30., 46., td ) ), scuffs( vWP.xz+7.3, .85 )*( 1.-smoothstep( 9., 17., td ) )*.8 ); }
        { float gd = distance( uCam, vWP ), hang = ( 1.-gBare )*( 1.-gRk )*smoothstep( .86, .76, gN.y )*( 1.-smoothstep( 90., 150., gd ) ); if( hang > .01 ){ float fr = 1.-smoothstep( 8., 26., gd ), m = 0.; if( fr > .01 ) m = mane( vWP, gN, .30 )*fr*.44; if( fr < .99 ) m += mane( vWP+vec3( 3.7 ), gN, .72 )*( 1.-fr )*.52; m *= .30+.70*smoothstep( .40, .58, texture2D( uNoise, laid( vWP.xz, 13. )+vWP.y/21. ).r ); diffuseColor.rgb *= mix( vec3( 1. ), m < 0. ? mix( vec3( 1. ), vec3( .50, .62, .60 ), -m*.8 ) : mix( vec3( 1. ), vec3( 1.30, 1.24, 1.02 ), m*.9 ), hang ); } }
        if( gRk > .01 ){ float cd = distance( uCam, vWP ); vec4 c1 = cliff( vWP, gN, .021 ), c2 = cliff( vWP, gN, .067 ); float fine = 1.-smoothstep( 45., 150., cd ); vec4 c3 = vec4( .5, .5, 0., .5 ), c0 = cliff( vWP, gN, .0072 ); float near = 1.-smoothstep( 8., 34., cd ); if( near > .01 ) c3 = cliff( vWP, gN, .23 ); gCl = vec4( ( c0.xy-.5 )*.9 + ( c1.xy-.5 )*1.15 + ( c2.xy-.5 )*.75*fine + ( c3.xy-.5 )*.42*near, max( max( c1.z*smoothstep( .48, .66, c0.w+.12 ), c2.z*.28*fine ), c3.z*.55*near ), c0.w*.42 + c1.w*.36 + c2.w*.22 + ( c3.w-.5 )*.12*near );
          diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb*mix( vec3( .82, .75, .79 ), vec3( 1.26, 1.17, 1.02 ), smoothstep( .16, .84, gCl.w ) ), gRk ); { float lw = texture2D( uNoise, laid( vWP.xz, 47. ) ).r, lh = ( vWP.y + lw*15. + ( texture2D( uNoise, laid( vWP.xz, 17. ) ).r-.5 )*1.6 )/12., lf = fract( lh ), lo = smoothstep( .575, .61, texture2D( uNoise, laid( vWP.xz, 43. ) + floor( lh )*.37 ).r )*gRk*( 1.-smoothstep( 160., 420., cd )*.6 ); diffuseColor.rgb *= mix( vec3( 1. ), vec3( 1.22, 1.17, 1.06 ), lo*smoothstep( .0, .01, lf )*smoothstep( .09, .06, lf ) )*mix( vec3( 1. ), vec3( .66, .58, .62 ), lo*smoothstep( .90, .93, lf )*smoothstep( 1., .99, lf ) ); } float bsE; { float su = vWP.x*.8 + vWP.z*.6, bs = texture2D( uNoise, vec2( su/150. + fract( dot( uOrg, vec2( .8, .6 ) )/150. ) + vWP.y/240., vWP.y/310. + .13 ) ).r*.80 + c0.x*.16 + c1.x*.055; float md = smoothstep( .425, .436, bs )*smoothstep( .650, .638, bs ); bsE = max( smoothstep( .03, .008, abs( bs-.483 ) ), smoothstep( .03, .008, abs( bs-.592 ) ) ); diffuseColor.rgb *= mix( vec3( 1. ), vec3( .92, .88, .89 ), md*gRk*( 1.-uNight*.5 ) )*mix( vec3( 1. ), vec3( .82, .80, .86 ), smoothstep( .475, .492, bs )*smoothstep( .60, .585, bs )*gRk*( 1.-uNight*.5 ) ); } { float sn2 = abs( gN.x ) > abs( gN.z ) ? uSunDir.z : uSunDir.x; sn2 = sn2 < 0. ? -1. : 1.; /* a tall face goes up in steps. Each step has its own blocks, a lip that takes the light, a shadow under the lip and here and there grass that has got a hold */ float tn = texture2D( uNoise, laid( vWP.xz, 71. )+.21 ).r, ty = ( vWP.y+( tn-.5 )*26.+zig( ( abs( gN.x ) > abs( gN.z ) ? vWP.z+uOrg.y : vWP.x+uOrg.x )*.9, 77. )*4.4 )/19., tk = floor( ty ), tf = ( ty-tk )*19., tg = smoothstep( .40, .54, texture2D( uNoise, laid( vWP.xz, 53. )+tk*.31 ).r ); vec3 bp = vWP+vec3( bh1( tk+2. ), 0., bh1( tk+8. ) )*97.; vec4 b1 = blocks( bp, gN, 13., sn2 ), b2 = blocks( bp+37., gN, 4.6, sn2 ); float fr2 = ( 1.-smoothstep( 40., 130., cd ) ), fd = ( 1.-.55*smoothstep( 180., 520., cd ) )*( .55+.45*smoothstep( .40, .60, texture2D( uNoise, laid( vWP.xz, 97. )+vWP.y/130. ).r ) )*gRk*( 1.-uNight*.45 ); diffuseColor.rgb *= mix( vec3( 1. ), mix( vec3( .60, .55, .64 ), vec3( 1.13, 1.10, 1.03 ), b1.x*.5+.5 )*( .92+.16*b1.z ), fd ); diffuseColor.rgb *= mix( vec3( 1. ), mix( vec3( .80, .76, .80 ), vec3( 1.04 ), b2.x*.5+.5 ), fd*fr2*step( .42, b2.z ) ); float brk2 = smoothstep( .40, .47, texture2D( uNoise, laid( vWP.xz, 9. )+vWP.y/13. ).r ); diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb*vec3( .36, .30, .33 ), max( b1.y*brk2, max( b1.w*.7, b2.y*fr2*.55*brk2 ) )*fd );
            { float lw2 = ( .5+1.5*tg )*( .75+.5*texture2D( uNoise, laid( vWP.xz, 13. ) ).r ), ay = clamp( fwidth( vWP.y )*.7, .02, .6 ), up = 19.-tf; float lip = smoothstep( lw2+ay, lw2-ay, up ), und = smoothstep( lw2-ay, lw2+ay, up )*smoothstep( lw2+1.1+3.4*tg*bh1( b1.z*9. )+ay, lw2+1.0+3.4*tg*bh1( b1.z*9. )-ay, up ); diffuseColor.rgb *= mix( vec3( 1. ), vec3( .62, .56, .64 ), und*fd ); diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb*vec3( 1.30, 1.24, 1.12 ), lip*fd ); gLip = max( gLip, lip*fd ); diffuseColor.rgb *= mix( vec3( 1. ), vec3( .42, .36, .40 ), smoothstep( .16+ay, .16-ay, abs( up-lw2 ) )*fd*( .4+.6*brk2 ) );
              float gd = lw2+.2+2.2*pow( abs( sin( ( vWP.x+vWP.z )*.9+mod( ( uOrg.x+uOrg.y )*.9, 6.2831853 )+tk*3. ) ), 2. )*tg, gg = smoothstep( .54, .57, texture2D( uNoise, laid( vWP.xz, 29. )+tk*.17 ).r+( pb0( vWP )-.5 )*.10 )*smoothstep( gd+ay, gd-ay, up ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .105, .150, .040 ), vec3( .175, .225, .062 ), smoothstep( lw2*.7, lw2*.4, up ) ), gg*gRk ); } } // one joined-up shadow shape across the face, before any small drawing
          diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb*vec3( .44, .38, .42 ), gCl.z*gRk*.8*max( bsE, .75*( 1.-smoothstep( 14., 45., cd ) ) )*( 1.-smoothstep( 120., 420., cd )*.7 ) );
          float pen = 1.-smoothstep( 26., 80., cd ); if( pen > .01 ){ // close to, the face is drawn: cracks in pen, never a wash
            float cz = cliff( vWP, gN, .12 ).z, br = smoothstep( .40, .50, texture2D( uNoise, laid( vWP.xz, 5.3 ) + vWP.y/6.1 ).r ), ln = max( ( 1.-smoothstep( .3, 1.3, abs( cz-.5 )/max( fwidth( cz ), .004 ) ) )*br*smoothstep( .1, .4, near ) + smoothstep( .55, .8, cz )*br*.22*near, smoothstep( .50, .80, c3.z )*near*smoothstep( .52, .60, texture2D( uNoise, laid( vWP.xz, 3.1 ) - vWP.y/4.7 ).r )*.8 );
            diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb*vec3( .27, .22, .25 ), ln*.8*pen*gRk ); } }`,
      normalFrag: `if( gRk > .01 ){ vec3 wn = vec3( 0. ); for( int i = 0; i < 4; i++ ){ vec2 of = vec2( i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1. )*3.4; wn += lieAt( uHeight, vWP.xz+of ).gab; } wn = normalize( mix( inverseTransformDirection( normal, viewMatrix ), normalize( wn.xzy ), gRk*.85 ) ); vec3 sd = normalize( vec3( wn.z, .0001, -wn.x ) ); wn = normalize( wn + ( sd*gCl.x*.75 + vec3( 0., 1., 0. )*gCl.y*.6 )*gRk ); normal = normalize( ( viewMatrix*vec4( wn, 0. ) ).xyz ); }`,
    });
    this.mat = groundMat({ uMat: DELTA.paint, uHeight: DELTA.height, uWin: win(WIN.delta) }); this.far = groundMat({ uMat: U.uMat, uHeight: U.uHeight, uShadeMap: this.dark });
    // what is far away is drawn by quarters of the map, not by pieces: each quarter holds all its pieces at their plainest and lists those that are plain at the moment
    const H = Math.ceil(CH / 2), land: Land = { h: t.h, row: N, at: 0, x: -HALF, z: -HALF, delta: true }; for (let b = 0; b < 4; b++) this.quarters.push({ mesh: null!, parts: [], stale: true });
    for (let cj = 0; cj < CH; cj++) for (let ci = 0; ci < CH; ci++) this.piece(land, ci, cj, this.quarters[(cj < H ? 0 : 2) + (ci < H ? 0 : 1)]);
    for (const q of this.quarters) this.join(q);
    this.list(); const f = flag(), B = f.land ? { land: f.land } : beside; if (B) { this.stream = new Stream(t, B, f.worker); t.hear((h, on) => (on ? this.lay(h) : this.lift(h))); }
  }
  private piece(land: Land, ci: number, cj: number, q: Quarter) {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), land.delta ? this.mat : this.far); mesh.receiveShadow = true; mesh.castShadow = false; mesh.matrixAutoUpdate = false; mesh.visible = false; const c: Piece = { x: land.x + (ci + 0.5) * Q * CELL, z: land.z + (cj + 0.5) * Q * CELL, land, ci, cj, lods: [null, null], mesh, lod: 2, q };
    this.chunks.push(c); this.group.add(mesh); const g = this.geo(c, 4); q.parts.push({ c, g, n: g.attributes.position.count }); return c;
  }
  /** Lays the plainest pieces of a quarter together into one. */
  private join(q: Quarter) { const g = new THREE.BufferGeometry(), nv = q.parts.reduce((s, p) => s + p.n, 0), ni = this.net(4).count * q.parts.length; for (const [k, w] of [['position', 3], ['normal', 3], ['aKn', 1]] as const) { const a = new Float32Array(nv * w); let at = 0; for (const p of q.parts) { a.set(p.g!.attributes[k].array as Float32Array, at); at += p.n * w; } g.setAttribute(k, new THREE.BufferAttribute(a, w)); } g.setIndex(new THREE.BufferAttribute(new Uint32Array(ni), 1)); g.index!.setUsage(THREE.DynamicDrawUsage); for (const p of q.parts) p.g = null; g.computeBoundingSphere(); q.mesh = new THREE.Mesh(g, q.parts[0].c.land.delta ? this.mat : this.far); q.mesh.receiveShadow = true; q.mesh.matrixAutoUpdate = false; this.group.add(q.mesh); }

  // ── ground that comes and goes ──
  /** Tells where the pictures of new land go. Has to be called before the first frame. */
  card(r: THREE.WebGLRenderer, x: number, z: number) { if (!this.stream || this.view) return; this.view = new LandWindow(r, { height: DELTA.height.value!, paint: DELTA.paint.value! }, this.stream); this.dark.value = this.view.shade; this.stream.clock.add('land', this.view.opening(x, z), -2, 'open'); }
  /** The shade of what grows on tiles. */ private dark = { value: NONE };
  /** The tiles that can be seen: their ground is drawn and has its colours. */
  drawn: Held[] = [];
  private tiles = new Map<string, Quarter>();
  /** Draws a tile: all of it at its plainest first, so there is no hole for longer than it takes, then what is near in full (`update`). Its neighbours' last row leans another way now: they are mended. */
  private lay(h: Held) {
    const me = this, land: Land = { h: h.t.h, row: ROW, at: ROW + 1, x: h.a * TILE - HALF, z: h.b * TILE - HALF, delta: false }, q: Quarter = { mesh: null!, parts: [], stale: true };
    this.stream!.clock.add(h.owner, (function* (): Job { if (me.view) yield* me.view.take(h); for (let cj = 0; cj < TP; cj++) for (let ci = 0; ci < TP; ci++) { me.piece(land, ci, cj, q); yield; } me.join(q); yield; me.quarters.push(q); me.tiles.set(h.owner, q); me.drawn.push(h); q.stale = true; me.list(); yield* me.mend(h); })(), 0, 'draw');
  }
  private lift(h: Held) {
    this.view?.lift(h.owner); this.drawn = this.drawn.filter(q => q !== h);
    this.chunks = this.chunks.filter(c => { if (c.land.h !== h.t.h) return true; this.group.remove(c.mesh); for (const g of c.lods) g?.dispose(); return false; }); const q = this.tiles.get(h.owner); if (q) { this.group.remove(q.mesh); q.mesh.geometry.dispose(); this.quarters.splice(this.quarters.indexOf(q), 1); this.tiles.delete(h.owner); }
    this.stream!.clock.drop(h.owner); this.stream!.clock.drop('mend ' + h.owner); this.stream!.clock.add('mend ' + h.owner, this.mend(h), 1, 'mend');
  }
  /** Works out again the pieces beside a tile that has come or gone: their slopes look one point over the edge. */
  private *mend(h: Held): Job {
    const x0 = h.a * TILE - HALF, z0 = h.b * TILE - HALF, L = (Q * CELL) / 2; for (const c of [...this.chunks]) {
      if (c.land.h === h.t.h || c.x + L < x0 || c.x - L > x0 + TILE || c.z + L < z0 || c.z - L > z0 + TILE || !this.chunks.includes(c)) continue; const p = c.q.parts.findIndex(p => p.c === c), g = c.q.mesh?.geometry; if (!g) continue;
      for (const k of [0, 1]) { const was = c.lods[k]; if (!was) continue; const now = this.geo(c, k + 1); c.lods[k] = now; if (c.mesh.geometry === was) c.mesh.geometry = now; was.dispose(); yield now.attributes.position.count * 28; }
      const now = this.geo(c, 4); let v = 0; for (let i = 0; i < p; i++) v += c.q.parts[i].n; for (const [k, w] of [['position', 3], ['normal', 3]] as const) { const a = g.attributes[k] as THREE.BufferAttribute; (a.array as Float32Array).set(now.attributes[k].array as Float32Array, v * w); a.addUpdateRange(v * w, now.attributes[k].array.length); a.needsUpdate = true; } yield now.attributes.position.count * 24;
    }
  }
  private quarters: Quarter[] = [];
  private list() { const a = this.net(4).array; for (const q of this.quarters) { if (!q.stale) continue; q.stale = false; const ix = q.mesh.geometry.index!, to = ix.array as Uint32Array; let n = 0, v = 0; for (const p of q.parts) { if (p.c.lod === 2) for (let i = 0; i < a.length; i++) to[n++] = a[i] + v; v += p.n; } q.mesh.geometry.setDrawRange(0, n); q.mesh.visible = n > 0; ix.needsUpdate = true; } }
  /** The triangles of a piece are the same for all of one step, and so is the skirt round its edge. */
  private nets = new Map<number, THREE.BufferAttribute>(); private net(step: number) {
    let r = this.nets.get(step); if (r) return r; const n = Q / step + 1, ix: number[] = []; for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    let v = n * n; const edge = (f: (k: number) => [number, number], flip: boolean) => { for (let k = 0; k < n - 1; k++) { const [i, j] = f(k), [p, q] = f(k + 1), a = j * n + i, b = q * n + p, c = v + k, d = v + k + 1; flip ? ix.push(a, b, c, b, d, c) : ix.push(a, c, b, b, c, d); } v += n; };
    edge(k => [k, 0], true); edge(k => [k, n - 1], false); edge(k => [0, k], false); edge(k => [n - 1, k], true); this.nets.set(step, (r = new THREE.BufferAttribute(new Uint16Array(ix), 1))); return r;
  }
  /** The same for one piece that is near: here every square is cut along the diagonal that falls less, as `split` (math.ts) has it for whoever walks on it. */
  private cut(step: number, pos: Float32Array) {
    const net = this.net(step), a = (net.array as Uint16Array).slice(), n = Q / step + 1; let o = 0;
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++, o += 6) { const p = j * n + i, h = (k: number) => pos[k * 3 + 1]; if (Math.abs(h(p) - h(p + n + 1)) < Math.abs(h(p + 1) - h(p + n))) { a[o] = p; a[o + 1] = p + n; a[o + 2] = p + n + 1; a[o + 3] = p; a[o + 4] = p + n + 1; a[o + 5] = p + 1; } }
    return new THREE.BufferAttribute(a, 1);
  }
  private geo(c: Piece, step: number) {
    const { ci, cj, land: { h, row, at, x: LX, z: LZ, delta } } = c, T = this.t.tiles, out = (i: number, j: number, k: number) => (delta && T ? T.point(i, j) : null) ?? h[k], n = Q / step + 1, i0 = ci * Q, j0 = cj * Q, vc = n * n + n * 4, pos = new Float32Array(vc * 3), nor = new Float32Array(vc * 3), kn = new Float32Array(vc), X0 = LX + i0 * CELL, Z0 = LZ + j0 * CELL, W = Q * CELL, bare = !delta ? [] : KNOLLS.filter(q => { const r = q.r1 + 5; return q.x > X0 - r && q.x < X0 + W + r && q.z > Z0 - r && q.z < Z0 + W + r; }); let lo = 1e9, hi = -1e9;
    const put = (v: number, i: number, j: number, drop: number) => {
      const k = at + j * row + i, l = i || !delta ? h[k - 1] : out(-1, j, k), r = i < N - 1 || !delta ? h[k + 1] : out(N, j, k), u = j || !delta ? h[k - row] : out(i, -1, k), d = j < N - 1 || !delta ? h[k + row] : out(i, N, k), nx = (l - r) / (2 * CELL), nz = (u - d) / (2 * CELL), q = 1 / Math.hypot(nx, 1, nz), x = LX + i * CELL, z = LZ + j * CELL, y = h[k] - drop, o = v * 3;
      for (const b of bare) kn[v] = Math.max(kn[v], (0.13 + (b.bare ?? 0)) * (1 - smooth(b.r1 - 6, b.r1 + 4, Math.hypot(x - b.x, z - b.z)))); if (y < lo) lo = y; if (y > hi) hi = y;
      pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; nor[o] = nx * q; nor[o + 1] = q; nor[o + 2] = nz * q;
    };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) put(j * n + i, i0 + i * step, j0 + j * step, 0);
    let v = n * n; for (let e = 0; e < 4; e++) { for (let k = 0; k < n; k++) put(v + k, i0 + (e < 2 ? k : e === 2 ? 0 : n - 1) * step, j0 + (e > 1 ? k : e ? n - 1 : 0) * step, step * 1.6); v += n; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aKn', new THREE.BufferAttribute(kn, 1)); g.setIndex(step > 2 ? this.net(step) : this.cut(step, pos)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(X0 + W / 2, (lo + hi) / 2, Z0 + W / 2), Math.hypot(W / 2, W / 2, (hi - lo) / 2)); return g;
  }
  private x = 1e9; private z = 1e9;
  update(x: number, z: number) {
    // Underfoot first, then the next ring, and never more than a millisecond and a half a frame. A walk needs one piece now and then; the one frame after a jump across the map has longer, or a coarse piece would stand out of the water for a moment.
    const t0 = performance.now(), most = Math.hypot(x - this.x, z - this.z) > 60 ? 12 : 1.5; this.x = x; this.z = z; for (let near = 0; near < 2; near++) for (const c of this.chunks) {
      const d = Math.max(Math.abs(c.x - x), Math.abs(c.z - z)) - 64, want = d < 70 ? 0 : d < 230 ? 1 : 2;
      if (want === c.lod || (near === 0) !== (want === 0)) continue;
      if (want < 2 && !c.lods[want]) { if (performance.now() - t0 > most) continue; c.lods[want] = this.geo(c, [1, 2][want]); }
      if (want === 2 || c.lod === 2) c.q.stale = true; if (want < 2) c.mesh.geometry = c.lods[want]!; c.mesh.visible = want < 2; c.lod = want;
    }
    this.list(); this.view?.update(x, z); this.stream?.update(x, z, Math.max(0.5, FRAME.ms - (performance.now() - t0)));
  }
}
