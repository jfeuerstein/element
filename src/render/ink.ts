import * as THREE from 'three';
import { fbm, noise2, RNG, clamp } from '../core/math';
import { HALF, RING } from '../world/layout';
import { cloudTexture, rockTexture, strokeTexture } from './paint';

const c = (hex: number) => new THREE.Color(hex);
export const glsl3 = (hex: number) => { const k = c(hex); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`; };

function noiseTexture() {
  const n = 256, d = new Uint8Array(n * n * 4), r = new RNG(7);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = (y * n + x) * 4, u = x / n, v = y / n;
    d[k] = clamp(0.5 + 0.95 * fbm(u * 4, v * 4, 5, 4)) * 255;                        // cloud
    d[k + 1] = clamp(0.5 + 0.5 * noise2(u * 64, v * 64, 64) + 0.35 * (r.next() - 0.5)) * 255; // fibre
    d[k + 2] = clamp(0.5 + 0.8 * fbm(u * 3, v * 40, 3, 0) * (1) ) * 255;                  // streak (seam hidden by use)
    d[k + 3] = r.next() * 255;
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

export const SURVEY_N = 256;
export const surveyData = new Uint8Array(SURVEY_N * SURVEY_N);
export const surveyTex = new THREE.DataTexture(surveyData, SURVEY_N, SURVEY_N, THREE.RedFormat); surveyTex.magFilter = surveyTex.minFilter = THREE.LinearFilter; surveyTex.unpackAlignment = 1; surveyTex.needsUpdate = true;

/** Uniforms shared by every material in the world. */
export const U = {
  uTime: { value: 0 }, uSurvey: { value: surveyTex }, uNoise: { value: noiseTexture() }, uColorAll: { value: 0 },
  uPaper: { value: c(0xeadfc6) }, uInk: { value: c(0x2a2a33) }, uFogCol: { value: c(0xb8cfd6) }, uFog: { value: 0.0011 }, uShadeMap: { value: null as THREE.Texture | null },
  uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3) }, uSunCol: { value: c(0xffffff) }, /** how strong the sun or moon is: 3 at noon, 0.8 when the sun has just gone */ uSunK: { value: 3 }, /** 1 while the sun stands low: what faces it burns orange with a hard edge, everything else is violet shade */ uLow: { value: 0 }, uCam: { value: new THREE.Vector3() },
  uSkyTop: { value: c(0x3f7fa8) }, uSkyMid: { value: c(0x9cc8cf) }, uSkyLow: { value: c(0xf2dcb0) }, uNight: { value: 0 },
  uHeight: { value: null as THREE.Texture | null }, uMat: { value: null as THREE.Texture | null }, uTide: { value: 0 }, /** a wall looks for the shadow that falls on it this far out in front of itself, in metres: eaves then shade the top of a wall and not all of it */ uEave: { value: 0.55 }, uWind: { value: 1 }, uSepia: { value: 0 }, uIndoor: { value: 0 },
  uPaint: { value: null as THREE.Texture | null }, uRock: { value: null as THREE.Texture | null }, uCloudTex: { value: null as THREE.Texture | null }, uKeyA: { value: c(0xffffff) }, uKeyB: { value: c(0xffffff) },
  /** the hue a place's background is held to, as an offset from grey; how far; pixels to a metre at one metre off; how wide a figure's edge light and line are */
  uTone: { value: new THREE.Vector3(0.05, 0.01, -0.12) }, uStage: { value: 1 }, uFore: { value: 0 }, /** the middle of the bout: x, z, the height of its floor, and how far the light reaches */ uRing: { value: new THREE.Vector4(RING.x, RING.z, 0, 6) }, /** the height of the ground under the ring */ uRingY: { value: 0 }, /** how far out of focus the backdrop of a close-up is */ uSoft: { value: 0 }, /** the brightest thing in the air: where, how strong, what colour */ uGlow: { value: new THREE.Vector4() }, uGlowC: { value: new THREE.Vector3(1, 1, 1) }, uPxM: { value: 900 }, /** the same, but never more than a fight's lens gives: a line has a least width in the picture, whatever lens looks at it */ uPxK: { value: 900 }, uRimW: { value: 0.0125 }, uLineW: { value: 0.0046 },
};
/** Brush textures need a canvas, so they are made when the world is, not when this file loads. */
export function mixPaint() { U.uPaint.value ??= strokeTexture(); U.uRock.value ??= rockTexture(); U.uCloudTex.value ??= cloudTexture(); }

export const INK_PARS = /* glsl */`
uniform sampler2D uSurvey, uNoise, uPaint, uRock; uniform float uTime, uColorAll, uFog, uNight, uSepia, uIndoor, uForce;
uniform vec3 uPaper, uInk, uFogCol, uSunDir, uSunCol, uCam, uKeyA, uKeyB, uTone; uniform float uLow, uStage, uPxM, uRimW, uRingY; uniform vec4 uGlow; uniform vec3 uGlowC;
/** Brush marks laid along whichever plane a surface faces. r broad, g dab, b dry, a wash */
vec4 strokes(vec3 p, vec3 n, float s){ vec3 w = pow(abs(n), vec3(5.)); w /= w.x+w.y+w.z; return texture2D(uPaint, p.xz*s)*w.y + texture2D(uPaint, p.zy*s+.37)*w.x + texture2D(uPaint, p.xy*s+.61)*w.z; }
/** Value and temperature move together: thick strokes warm and light, thin ones cool and dark. */
vec3 painted(vec3 c, vec4 a, vec4 b, float k){ float v = (a.r-.5)*.62 + (b.g-.5)*.34 + (a.a-.5)*.3; return c*mix(vec3(1.), exp(v*vec3(.86,.72,.46)*1.25), k); }
float revealAt(vec2 p){
  float m = texture2D(uSurvey, p/${(HALF * 2).toFixed(1)}+.5).r;
  float n = texture2D(uNoise, p/71.).r*.65 + texture2D(uNoise, p/17.).r*.35;
  return clamp(max(smoothstep(n*.8, n*.8+.1, m*1.12-.04), uColorAll), 0., 1.);
}
vec3 inkStage(vec3 col, vec3 wp, vec3 nW, float force){
  float dist = distance(uCam, wp);
  // the shadows of the clouds go over the land in big quiet shapes
  { float cq = texture2D(uNoise, wp.xz/520.+uTime*vec2(.0021,.0013)).r*.72+texture2D(uNoise, wp.xz/140.+uTime*vec2(.0075,.0046)).r*.28; col *= mix(vec3(1.), vec3(.60,.65,.78), smoothstep(.555,.585,cq)*(1.-force)*(1.-uNight)*(1.-uIndoor)*(1.-.8*uLow)*.85); }
  float raw = revealAt(wp.xz), rv = max(raw, force);
  float L = pow(max(dot(col, vec3(.32,.5,.18)), 0.), .5);
  // brush-and-ink reading of the same lighting: three washes plus hatching that follows the form
  float n = texture2D(uNoise, wp.xz/23. + wp.y*.021).r;
  float t = L*(1.-uNight*.15) + (n-.5)*.22 - (1.-abs(nW.y))*.2;
  float wash = .53 + .19*smoothstep(.17,.25,t) + .16*smoothstep(.36,.46,t) + .12*smoothstep(.58,.70,t); /* a drawing not yet coloured in: nearly all of it is bare paper, and only the deepest shade gets a grey */
  float hf = mix(1.6, .35, smoothstep(12., 140., dist));
  float h = abs(fract(dot(wp, vec3(.62,1.25,.46))*hf + n*1.4) - .5)*2.;
  float hatch = smoothstep(.10,.42, h + smoothstep(.14,.32,t)*1.2) /* pencil strokes only where no light falls */;
  wash *= mix(.80, 1., mix(hatch, 1., smoothstep(14.,48.,dist)));
  vec3 ink = mix(uInk, uPaper, wash);
  float f = 1. - exp(-pow(dist*uFog*1.4, 1.9));
  ink = mix(ink, uPaper*(1.-uNight*.45), clamp(f*1.15,0.,.94));
  // wet pigment gathers at the edge of a wash
  float edge = rv*(1.-rv)*4.*(1.-force);
  vec3 c2 = col*(1.-edge*.45);
  c2 *= mix(uKeyB, uKeyA, smoothstep(.08, .62, sqrt(dot(c2, vec3(.3,.55,.15)))));
  float gather = smoothstep(uCam.y+60., -10., wp.y);
  vec3 fogc = uFogCol*mix(vec3(1.), mix(vec3(.84,.82,1.02), vec3(1.42,1.04,.70), pow(.5+.5*dot(normalize(wp.xz-uCam.xz+1e-4), normalize(uSunDir.xz)), 2.)), uLow); /* the air is lit on the side of a low sun and violet on the other */ c2 = mix(c2, fogc, clamp(f*mix(.75,1.,gather),0.,.985)*(1.-uIndoor));
  vec3 outc = mix(ink, c2, rv);
  float rim = smoothstep(${(HALF - 74).toFixed(1)}, ${(HALF - 6).toFixed(1)}, max(abs(wp.x),abs(wp.z)) + (n-.5)*46.)*(1.-uIndoor);
  outc = mix(outc, mix(uPaper*(1.-uNight*.5), uFogCol, smoothstep(30.,230.,dist)*rv), rim);
  return mix(outc, vec3(dot(outc, vec3(.35,.5,.15)))*vec3(1.16,.98,.74), uSepia);
}
`;

/** The darks of the painted world. A tone below `ref` is drawn up towards it by half its distance, as the eye counts distance, so whatever is drawn in the shade (bark, planks, courses) stays drawn there; and the deeper the shade, the more it leans to violet by day and to blue at night. Black belongs to the figures and to the pen. */
const SHADE = (day: number, night: number, leaf = '0.', wood = '0.') => `{ float lf = ${leaf}, wo = ${wood}; /* rock and wood (wo) keep their own colour in the shade, bark a deep warm brown (wo = 1); leaves (lf) stay green */ outgoingLight = max( outgoingLight, vec3( 0. ) ); /* at the rim of a triangle the sampler can run past its ends */ float sy = max( dot( outgoingLight, vec3( .3, .55, .15 ) ), 1e-4 ), al = max( dot( diffuseColor.rgb, vec3( .3, .55, .15 ) ), .004 ), ref = mix( ${day.toFixed(3)}, ${night.toFixed(3)}, uNight )*( 1.-uIndoor*.45 )*( 1.+.25*lf+wo ), q = clamp( sy/ref, 0., 1. ), dp = 1.-smoothstep( .10, .95, q ), up = min( pow( q, -.55+.06*lf ), 8. )*mix( 1., pow( clamp( al/.20, .15, 4. ), .22-.22*max( lf, wo ) ), dp ) /* what the paint keeps apart the shade keeps apart too: a pale wall stays pale under a dark roof */; outgoingLight *= up; if( wo > .9 ) outgoingLight = mix( outgoingLight, diffuseColor.rgb*sy*up/al, dp*( .62-.35*uNight ) ) /* under a crown all the light is blue: bark goes back to its own paint */; vec3 cool = mix( mix( vec3( .985, .965, 1.10 ), vec3( .95, .89, 1.20 ), uLow ), vec3( .84, .95, 1.30 ), uNight ); outgoingLight = mix( outgoingLight, mix( vec3( sy*up ), outgoingLight, .74+.16*max( lf, wo )-( .20+.14*lf )*uLow )*mix( cool, mix( mix( vec3( .985, .965, 1.07 ), vec3( 1.03, .95, 1.07 ), step( .9, wo ) ), mix( vec3( .95, 1.02, 1.02 ), vec3( .92, .90, 1.16 ), uLow ), lf ), max( lf, wo )*( 1.-uNight*.7 ) ), dp ); }
`;
const LAMBERT = (THREE.ShaderChunk as any).lights_lambert_pars_fragment.replace(
  'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
  'float dn = dot( geometryNormal, directLight.direction ) + gBr*( 1.-.5*uLow ); float dotNL = mix( mix( smoothstep( -.03, .15, dn )*.66 + smoothstep( .4, .56, dn )*.34, saturate(dn), .22 ), smoothstep( .0, .06, dn )*.36 + smoothstep( .30, .35, dn )*.68, uLow )*gDim; /* a low sun: level ground catches a third of it, whatever stands towards it the whole, with an edge between */').replace(/^/, 'float gBr = 0.; float gLeaf = 0.; float gDim = 1.;\n');

/** Animation-cel light: two flats and a hard terminator. */
const CEL = 'float gL0 = 0.; float gLit = 0., gDn = .5;\n' + (THREE.ShaderChunk as any).lights_lambert_pars_fragment.replace(
  'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
  `float dn = dot( geometryNormal, directLight.direction ); vec3 hsd = normalize( vHs ), hfd = cross( hsd, viewMatrix[1].xyz ); float lsd = dot( hsd, directLight.direction )*hsd.x+max( 0., dot( hfd, directLight.direction ) )*hfd.x; /* with the light behind somebody the page has two sides to choose from: the body takes the one its face took */ vec3 kd2 = normalize( vec3( clamp( lsd*2.4, -.80, .80 ), .52, .36 ) ); float fz = vFace.z-1.02-.9*max( 0., .052-vFace.y ); /* the edge of the face runs down the temple and then slants forward along the jaw */ if( vFace.z < .4 || vFace.z > .6 && fz <= 0. ){ // a figure is lit as it would be drawn: from above and one side of the page, whatever way the sun stands, so every form carries one large shape of shade
    vec3 kd = kd2; float fk = floor( vFold.z+.5 ); vec3 gn = geometryNormal; if( fk > 3.5 && fk < 4.5 ){ vec2 rx = vWP.xz-vRoot.xz; gn = normalize( mix( gn, normalize( vec3( rx.x, .02, rx.y ) ), .62*smoothstep( .03, .10, length( rx ) ) ) ); } /* a skirt is shaded as one round form, so its shade is one clean shape from sash to hem */ dn = mix( dn, dot( gn, kd )-.20+( fk > 2.5 && fk < 3.5 ? .12*sin( uHair.x*37. )+.16*sin( vFold.x*1.3+uHair.x*23. ) : 0. ), fk > 3.5 && fk < 4.5 ? .97 : .85 ); if( fk > 3.5 && fk < 4.5 ) dn = max( dn-.30*gCr, min( dn, -.03 ) ); /* and the shade runs up into the folds beside it */
    if( fk > 2.5 && fk < 3.5 ){ /* a chest is cut in planes, not blown up: the edge comes down straight from the armpit in towards the breastbone, turns a corner under the breast, and runs straight back out to the waist */ vec3 gh = normalize( vec3( gn.x, 0., gn.z )+1e-4 ), kh = normalize( vec3( kd.x, 0., kd.z ) ); float hb = vFold.y-.178-.016*sin( uHair.x*41. ); dn = mix( dn, dot( gh, kh )*.94-.52+( hb > 0. ? hb*3.0 : -hb*1.5 )+.07*sin( uHair.x*37. ), .88 ); }
    if( fk > .5 && fk < 6.5 ){ /* cloth is never a tube: the edge of the shade runs into the folds in a few long points */
      if( fk > 3.5 && fk < 4.5 || fk > 5.5 ){ // what hangs has upright ones, up from the hem or down from the belt
        float L = fk > 5.5 ? .85 : max( vFold.w, .12 ), hs = vFold.x*( fk > 5.5 ? 2.4 : 1.9 )+.3, hi = floor( hs ), hh = fh( hi+3. ), hv = fk > 5.5 ? L-vFold.y : vFold.y, ht = ( fh( hi+11. ) > .55 ? L-hv : hv )/( L*( .40+.58*hh ) ), hq = ( 1.-clamp( ht, 0., 1. ) )*.98-abs( fract( hs )-.5+.10*sin( ht*2.6 ) )*2., hw = max( fwidth( hq ), .02 ); dn -= ( .14+.34*fh( hi+5. ) )*smoothstep( -hw, hw, hq )*step( -.1, vFold.w ) /* a capelet is too short for them: they come out as square patches */;
      } else { float nq = vFold.y*( fk > 2.5 && fk < 3.5 ? 9.5 : 7.5 )+vFold.x*( fk > 2.5 && fk < 3.5 ? .55 : 1.1 )+uHair.x*3., ni = floor( nq ), nf = nq-ni, nh = fh( ni+fk*7.+floor( uHair.x*180. ) ), pk = nf > .84 ? ( 1.-nf )/.16 : nf/.84; dn -= ( pk*pk*( .35+.65*pk )-.26 )*( .12+.24*nh )*( fk > 2.5 && fk < 3.5 ? .22 : .7-.6*clamp( vBend, 0., 1. ) ) /* at a bent elbow the form alone decides, or the light breaks up into tiles */; /* a chest carries one curved edge of shade, not a coastline */ } }
    float far = dot( vWP.xz-vRoot.xz, normalize( uCam.xz-vRoot.xz ) )+.062; if( fk > .5 && fk < 2.5 || ( fk < .5 || fk > 6.5 && fk < 7.5 ) && vWP.y < vRoot.y+.42 ) dn = min( dn, .055+far*6. ); } // the far arm and the far leg fall into it whole
  if( vFace.z > .4 && vFace.z < .6 ){ float ha = atan( dot( geometryNormal, normalize( vSide ) ), dot( geometryNormal, normalize( vFwd ) ) ); float li = floor( ( vFold.y+2. )/4. ), lv = vFold.y-4.*li, lu = vFold.x; dn += ( abs( fract( ha*1.43+.2 )-.5 )-.25 )*( li > .5 ? .30 : .62 );
    if( li > .5 ){ /* every lock carries its own shade: one hard wedge down the side that is turned from the light, from under the lock above to a point near its own tip */ vec2 gv = vec2( dFdx( lv ), dFdy( lv ) ); float sd = clamp( dot( gv/max( length( gv ), 1e-5 ), normalize( kd2.xy ) )*3., -1., 1. ), t = -lv*sd, h = fh( li*3.+uHair.x*50. ), e = .02+.30*h+1.15*pow( max( 0., lu-.10 ), 1.5 )-.55*pow( max( 0., .34-lu )/.34, 1.4 ); dn = mix( dn, min( dn, -.06 ), smoothstep( -.06, .06, t-e-.12 )*step( .20, fh( li*7.+uHair.x*31. ) ) ); } } /* on hair the shade runs up between the locks in points */ float ew = clamp( fwidth( dn ), .004, .10 ) /* capped: where the light of the face meets that of the neck the jump would draw a thin dotted line */; if( directLight.color.r > 0. ) gDn = dn; float dotNL = smoothstep( -ew, ew, dn - .055 ); // a drawn edge: one pixel soft at any distance
  if( vFace.z > .6 ){ float d0 = dotNL; /* worked out for the whole head and used only on the face, or the edge between the two comes out dotted */ // a face is lit as one shape, the way it would be painted: no shadow edge ever crosses the eyes, nose or mouth
    float on = max( smoothstep( -.86, -.74, dot( normalize( vFwd ), directLight.direction ) ), 1.-smoothstep( .1, .5, uShade ) ); // indoors and under a roof there is no sun to have at one's back
    // the cheek and jaw are lit as one round form, so the edge of the shade is a single clean curve from any side
    vec2 fq = vec2( vFace.x/.072, ( vFace.y-.082 )/.112 ); vec3 fn = normalize( normalize( vSide )*fq.x + cross( normalize( vFwd ), normalize( vSide ) )*fq.y*.8 + normalize( vFwd )*sqrt( max( .02, 1.-dot( fq, fq )*.86 ) ) ); float dr = dot( fn, directLight.direction )+.16+( on*2.-1. )*1.3*smoothstep( 1.32, .78, length( vec2( vFace.x/.056, ( vFace.y-.074 )/.082 ) ) ), er = max( fwidth( dr ), .004 );
    dotNL = smoothstep( -er, er, dr ); float prof = abs( dot( normalize( vSide ), normalize( vViewPosition ) ) );
    // with the light to one side, the far cheek falls into one flat shape of shade, cut in under the cheekbone, and the nose throws a small wedge
    float ls = dot( normalize( vSide ), directLight.direction ), xs = -sign( ls )*vFace.x, u = ( vFace.y-uMu.z )/( uEy.y-uMu.z );
    float e = u < 0. ? mix( .0372, .0225, pow( clamp( -u*.60, 0., 1. ), 1.25 ) ) : mix( mix( .0372, .0480, smoothstep( -.10, 1.0, u ) ), .0420, smoothstep( 1.25, 2., u ) ); e += .0085*smoothstep( .10, .45, -sign( ls )*dot( normalize( vSide ), normalize( vViewPosition ) ) ); /* one bowed line from the temple to the chin, further back when that cheek is the near one */
    float nt = ( vFace.y-uMu.z+.0022 )/.0195, nw = min( .0112*( 1.-nt ), .013*smoothstep( -.02, .2, nt )+.002 ), sf = max( fwidth( xs ), .0003 );
    dotNL *= 1.-smoothstep( .16, .34, abs( ls ) )*( 1.-step( .62, prof ) )*max( smoothstep( -sf, sf, xs-e ), step( uLp.x, .5 )*step( 0., nt )*step( nt, 1. )*smoothstep( -sf, sf, nw-xs )*smoothstep( -sf, sf, xs-.0008 ) );
    { /* a sculpted nose: its underside is always one shape of shade, and with the light to one side that shape runs a little way up the other side of the bridge */ float ns = noseS( vFace.xyz ), la = smoothstep( .03, .34, abs( ls ) ), nd = uNr.x-uNr.z, up = ( vFace.y-uNr.z-nd*.42 )/( ( .0150+nd*.58 )*la+.0001 ), w1 = uNo.x*.70*pow( max( 1.-up, 0. ), 1.35 ); ns = max( ns, step( .5, uLp.x )*( 1.-smoothstep( .40, .62, prof ) )*step( noseB( abs( xs )/uNo.x ).x, vFace.y )*step( up, 1. )*smoothstep( -sf, sf, min( w1, uNo.x*.66 )-xs )*smoothstep( -sf, sf, xs-.0006 ) ); gL0 = max( gL0, dotNL*smoothstep( .02, .2, max( directLight.color.r, directLight.color.g )/max( uShade, .02 ) ) ); dotNL *= 1.-ns; }
    if( fz <= 0. ) dotNL = d0;
    { /* from the side a grown man's cheek breaks into two planes along one straight edge, from the lobe of the ear down to the corner of the jaw and on towards the chin: a round edge there is a stain */ float s = smoothstep( .62, .90, prof )*( 1.-uAg.z ), za = vFace.z-1., yj = uMu.x-.0190, k1 = yj+( .0470-za )*.80, k2 = yj+.0030+( .0470-za )*.18, dd = min( k1, mix( uEy.y-.030, k1, step( -.010, za ) ) ); dd = max( dd, k2 )-vFace.y-.030*( 1.-s ); float dw = max( fwidth( dd ), .0002 );
      dotNL *= 1.-step( uLf, .5 )*step( .02, s )*step( 0., vFace.x*dot( normalize( vSide ), normalize( vViewPosition ) ) )*smoothstep( -dw, dw, dd )*step( -.5, vFold.w ) /* an ear stands off the head and keeps its light: a level cut across it reads as dirt */; }
  }
  float pm = vFace.w-2.*step( 1.5, vFace.w ), pw = clamp( fwidth( vFace.w ), .004, .06 ); dotNL *= .92*(1.-smoothstep( .5-pw, .5+pw, pm ))*(1.-gCr); gLit = max( gLit, dotNL/.92*smoothstep( .02, .2, max( directLight.color.r, directLight.color.g )/max( uShade, .02 ) ) );`);

/** A thin light runs just inside the outline wherever a form turns up or towards the back light. Its width is fixed on the page: distance to the silhouette is read off how fast the surface is turning away. */
const EDGE = `{ vec3 ev = normalize( vViewPosition ); float nv = max( dot( normal, ev ), 0. ), ed = nv/( 2.*max( length( vec2( dFdx( nv ), dFdy( nv ) ) ), 1e-5 ) ), pm = uPxM/max( length( vViewPosition ), .3 );
  if( vFace.z > 1.02 ) outgoingLight *= 1.-.22*( 1.-gL0 )*noseS( vFace.xyz ); /* in the shade the underside of a nose is one step darker still, or the face has no nose */ outgoingLight = min( outgoingLight, diffuseColor.rgb*vec3( 1.42, 1.34, 1.24 )+.04 ); // a lamp in the hand warms a figure, it never burns the colours out of it
  if( vFace.w > 1.5 || vFace.z > .8 ){ float dk = 1.-smoothstep( .07, .30, diffuseColor.g ), pl = smoothstep( .36, .47, diffuseColor.g ); outgoingLight *= mix( vec3( 1. ), vec3( 1.01+.05*dk, .995+.42*dk+.05*pl, 1.46+.66*dk-.24*pl ), smoothstep( .40, .58, ( diffuseColor.r-diffuseColor.b )/max( diffuseColor.r, .02 ) )*smoothstep( .05, .14, diffuseColor.r ) ); } // warm light turns skin to orange peel; it is painted cooler than the clothes round it
  vec3 sl = ( viewMatrix*vec4( uSunDir, 0. ) ).xyz; vec2 rd = normalize( vec2( clamp( sl.x*1.6, -.62, .62 ), .80 ) ); float fc = dot( normal.xy/max( length( normal.xy ), 1e-3 ), rd ); bool hr = vFace.z > .4 && vFace.z < .6;
  float up = inverseTransformDirection( normal, viewMatrix ).y; float rw = clamp( uRimW*pm, .9, 11. )*( .30+.95*smoothstep( .30, .95, fc ) )*( .72+.5*smoothstep( .35, .65, fract( dot( vWP, vec3( .9, 2.3, .7 ) )*.55 ) ) ), rs = max( rw*.16, .55 ), rim = ( 1.-smoothstep( rw-rs, rw+rs, ed ) )*smoothstep( .34, .50, fc )*smoothstep( -.30, -.08, up ); /* it swells on the shoulders and runs thin down an arm or a leg */ if( vFace.z > 1.02 ) rim *= .55*smoothstep( .030, .046, abs( vFace.x )+max( 0., vFace.y-.10 ) );
  rim *= 1.-smoothstep( .66, .84, nv ); // it belongs to the edge: a crease on the chest is none
  if( vFace.z > .2 && vFace.z < .3 ) rim *= .25*smoothstep( .1, .5, up ); // leather takes a glint on the toe, never along the sole
  float day = max( uSunCol.r, uSunCol.g )*mix( 1., .42, uNight )*mix( .35, 1., uShade ); float rl = dot( diffuseColor.rgb, vec3( .3, .55, .15 ) ); vec3 rc = mix( diffuseColor.rgb*( hr ? 1.5 : 1.75 )+.012, vec3( .82, .90, .95 ), hr ? .06 : .06+.16*smoothstep( .01, .12, rl ) )*( .55+.45*day ); // the darker the cloth, the more of its own colour in the light
  if( hr ){ // hair is a flat colour with one lighter band laid across it, cut hard like paper: its edges run to points where the clumps part, and it stops on the far side from the light
    float ls = sl.x < 0. ? -1. : 1., ha = atan( vFace.x, ( vFace.z-.5 )/.3+.03 ), hi = vFace.y; vec3 hv = normalize( vSide )*sin( ha )+normalize( vFwd )*cos( ha ); float who = fract( uHair.x*7.3+.5 );
    /* one shape and no more, and not the same on everybody: a third have none, some a long sliver laid along the crown on the side the light is, the rest a band whose lower edge is torn into teeth where the clumps part */ float cx = hv.x*ls, md = .1800+( uHair.y-.17 )*1.5, ew = max( fwidth( hi )*.7, .0003 ), wd2 = .30+.16*fract( uHair.x*3.7 ), a1 = ( cx-.30-.12*who )/wd2, bow = max( 0., 1.-a1*a1 ), y1 = md-.0050*a1*a1+.0040*a1;
    float saw = fract( a1*( 1.3+.5*who )+uHair.x*5.1 ), tooth = saw < .72 ? saw/.72 : ( 1.-saw )/.28, l1 = who < .5 ? bow*.0062 : pow( bow, .6 )*( .0022+.0088*tooth*tooth ), sh = who < .5 ? smoothstep( -ew, ew, l1-abs( hi-y1 ) ) : smoothstep( -ew, ew, y1+.0030*bow-hi )*smoothstep( -ew, ew, hi-y1-.0030*bow+l1 ); sh *= step( .62, uHair.z )*step( .0010, l1 );
    { /* where the hair lies in locks the shine is broken by them: a short dash on each, none level with the next */ float li = floor( ( vFold.y+2. )/4. ), lv = vFold.y-4.*li; if( li > .5 ){ float h = fract( sin( li*12.9+uHair.x*77. )*4375.5 ), hh = .0011+.0042*( 1.-lv*lv )*( .5+.8*h ), yy = md+( h-.5 )*.012-.0050*a1*a1+.0030*lv*( h > .5 ? 1. : -1. ); sh = smoothstep( -ew, ew, hh-abs( hi-yy ) )*step( abs( lv ), .86 )*step( .30, h )*step( .05, bow )*step( .45, uHair.z ); } }
    sh *= smoothstep( .05, .12, hv.z )*smoothstep( .10, .16, nv )*mix( .50, 1., smoothstep( .2, .8, gLit ) ) /* in the shade it is still there, half as strong: the back of a head has one light band too */; float hd = 1.-smoothstep( .015, .10, diffuseColor.g ); outgoingLight += vec3( .0105, .0098, .0125 )*hd*( .35+.65*gLit )*day; // black hair is a dark colour, not a hole in the page

    vec3 lit = outgoingLight*1.42+vec3( .022, .024, .030 )*day*( 1.-smoothstep( .10, .35, diffuseColor.g ) ); outgoingLight = mix( outgoingLight, lit, sh*smoothstep( 40., 120., pm ) ); rim *= .35;
    { /* a big lock is a bundle of smaller ones: two or three pen strokes run along it, drawn together towards the tip, none as long as the next */ float li = floor( ( vFold.y+2. )/4. ), lv = vFold.y-4.*li, lu = vFold.x, fw = max( length( vec2( dFdx( lv ), dFdy( lv ) ) )*1.15, 1e-4 ), lf = 1.-smoothstep( .050, .082, fw ) /* faded out with distance, never cut: a limit here chops the strokes into dots */; if( li > .5 && lf > 0. ){ float who = li*5.3+uHair.x*61., ln = 0.; for( int i=0; i<3; i++ ){ float q = float( i ), r0 = fract( sin( who+q*17.3 )*4375.5 ), r1 = fract( sin( who*1.7+q*9.1 )*2731.3 ), r2 = fract( sin( who*.6+q*31.7 )*1913.7 ); if( i > 1 && r2 < .55 ) continue; float t0 = i < 1 ? .30+.16*r1 : .02+.20*r1, t1 = i < 1 ? .97 : t0+.42+.30*r2, u = ( lu-t0 )/( t1-t0 ); if( u <= 0. || u >= 1. ) continue; float at = ( ( q-.9 )*.50+( r0-.5 )*.34 )*( 1.-.55*lu*lu ), w = clamp( .00105*pm, .5, 2.6 )*pow( sin( pow( u, i < 1 ? .62 : 1.3 )*3.14159 ), .8 ) /* from the tip one stroke runs up, from the root the others run down */; ln = max( ln, clamp( w+.5-abs( lv-at )/fw, 0., 1. )*min( 1., w*1.6 ) ); } outgoingLight = mix( outgoingLight, outgoingLight*.22, ln*lf*smoothstep( 90., 190., pm )*smoothstep( .16, .34, nv ) ); } } }
  outgoingLight = mix( outgoingLight, rc, rim*mix( .16, .9, max( uNight, 1.-smoothstep( .1, .35, uSunDir.y ) ) )*smoothstep( .8, 2.2, rw*1.6 )*smoothstep( 26., 72., pm ) ); } // a figure a thumb high is two flat tones and no more
`;
/** Fire and water throw their own light: a hard-edged second light on a figure, a soft pool on the ground. */
const GLOW = `if( uFlash < -.01 ) outgoingLight *= mix( vec3( 1. ), vec3( .30, .22, .25 ), uGlow.w*smoothstep( 8.5, 4., length( uGlow.xyz-vWP ) ) ); /* the people watching turn to dark shapes against a blast: lit, they glare through it like lamps */ else if( uGlow.w > .01 ){ vec3 gd = uGlow.xyz-vWP; float gl = length( gd ), gn = dot( normal, normalize( ( viewMatrix*vec4( gd, 0. ) ).xyz ) ), ga = uGlow.w*smoothstep( 5.4, 1.2, gl ), gv = 1.-clamp( dot( normal, normalize( vViewPosition ) ), 0., 1. ), sk = vFace.z > 1.02 || vFace.w > 1.5 ? ( uGlowC.b > uGlowC.r ? .35 : .8 ) : 1.; float gs = smoothstep( -.05, 1., gn ); gs *= gs; float gpx = ( 1.-gv )/max( fwidth( gv ), 1e-4 )*900./uPxM, gth = 1.-smoothstep( 1.6, 2.8, gpx ); /* how many pixels in from the outline: an edge light is a line, not a side */ outgoingLight += ( diffuseColor.rgb*.8+.035 )*uGlowC*ga*sk*( gs*.42+.62*gth*smoothstep( .52, .74, gv )*smoothstep( .12, .40, gn ) ); /* a warm edge on the side that faces it, fading across the form; the cloth keeps its own colour */ { /* whoever is caught in it stands against it: the colours sink towards its own, and the edge towards it burns */ float cg = uGlow.w*smoothstep( 2.3, 1.5, gl ), hot = step( uGlowC.b, uGlowC.r ), fc = vFace.z > 1.02 ? .55 : 1.; outgoingLight = mix( outgoingLight, outgoingLight*mix( vec3( .78, .90, 1.08 ), vec3( 1.00, .70, .44 ), hot ), cg*.72 ); float eg = smoothstep( .50, .60, gv )*smoothstep( .10, .34, gn ); /* only where it looks at the fire: all the way round it is a sticker with a cut edge */ outgoingLight = mix( outgoingLight, mix( vec3( .42, .90, 1.35 ), vec3( 1.42, .27, .018 ), hot ), eg*gth*cg*.92*fc ); } }
`, POOL = `if( uGlow.w > .01 ){ vec3 gd = uGlow.xyz-vWP; outgoingLight += ( min( diffuseColor.rgb, vec3( .42 ) )+.02 )*uGlowC*uGlow.w*.70*pow( smoothstep( 4.6, .6, length( gd*vec3( .72, 1., 1. ) ) ), 1.5 ); }
`;
/** People far from the eye belong to the background and take on its quiet. */
const FAR = `{ float fd = smoothstep( 13., 34., distance( uCam, vWP ) )*uStage*( 1.-uNight*.5 ); float fy = dot( outgoingLight, vec3( .25, .6, .15 ) ); outgoingLight = mix( outgoingLight, mix( vec3( fy ), outgoingLight, .42 )*( 1.+uTone*1.6 )*.9+.022, fd*.8 ); }
`;
export interface InkOpts { color?: number; vertexColors?: boolean; side?: THREE.Side; force?: number; wind?: number; emissive?: number; emissiveIntensity?: number; flat?: boolean; transparent?: boolean; opacity?: number; pre?: string; colorFrag?: string; vertPars?: string; /** functions that ask the bones */ vertFns?: string; /** runs after the bones have moved a point */ vertPost?: string; /** runs once the point has its place on the screen */ vertEnd?: string; vert?: string; uniforms?: Record<string, { value: any }>; key?: string; map?: THREE.Texture; alphaTest?: number; glow?: boolean; upNormal?: boolean; cel?: { value: number }; paint?: number; normalFrag?: string; ink?: number }
export function inkMat(o: InkOpts = {}) {
  const m = new THREE.MeshLambertMaterial({ color: o.color ?? 0xffffff, vertexColors: o.vertexColors ?? false, side: o.side ?? THREE.FrontSide, flatShading: o.flat ?? false, transparent: o.transparent ?? false, opacity: o.opacity ?? 1, emissive: o.emissive ?? 0, emissiveIntensity: o.emissiveIntensity ?? 1, map: o.map ?? null, alphaTest: o.alphaTest ?? 0 });
  const paint = o.paint ?? (o.force ? 0 : 1);
  // painted shade: how far the unlit side of a dark and of a light colour is lifted. Shade is a warmer, deeper colour here, never near-black
  const lift = o.cel || (!paint && o.key !== 'grass') || ['flora', 'lit'].includes(o.key ?? '') ? '' : o.key === 'terrain' || o.key === 'grass' ? 'vec3( 2.1, 1.78, 1.66 ), vec3( 1.62, 1.46, 1.36 )' : 'vec3( 3.7, 3.0, 2.65 ), vec3( 2.3, 2.0, 1.8 )';
  const wallish = o.key === 'solid' || o.key === 'win';
  const shade = o.cel || o.glow || o.force ? '' : ['solid', 'cloth', 'leaf', 'win'].includes(o.key ?? '') ? SHADE(0.125, 0.074) : o.key === 'flora' ? 'if( vLeaf > .5 ) outgoingLight += diffuseColor.rgb*vec3( 1.5, 1.6, .5 )*mix( vec3( 1. ), uSunCol*.5, uLow )*pow( max( dot( normalize( vWP-uCam ), uSunDir ), 0. ), 5. )*smoothstep( .30, .62, lt.r )*( 1.-uNight ); /* against the sun a leaf glows */ ' + SHADE(0.100, 0.060, 'step( .5, vLeaf )', '( vLeaf < -1.5 ? .8 : step( vLeaf, -.5 ) )') + ' outgoingLight *= gBk;' : o.key === 'terrain' ? SHADE(0.100, 0.044, '0.', 'gRk*.8') : '';
  const force = { value: o.force ?? 0 }; m.userData.force = force;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uForce: force }, o.cel ? { uShade: o.cel } : {}, o.uniforms ?? {});
    if (wallish) s.vertexShader = s.vertexShader.replace('#include <shadowmap_vertex>', THREE.ShaderChunk.shadowmap_vertex.replace('directionalLightShadows[ i ].shadowNormalBias', '( directionalLightShadows[ i ].shadowNormalBias+uEave*( 1.-smoothstep( .1, .4, abs( shadowWorldNormal.y ) ) ) )')).replace('#include <common>', '#include <common>\nuniform float uEave;');
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; uniform float uTime, uWind;\n${o.vertPars ?? ''}`)
      .replace('#include <skinning_pars_vertex>', `#include <skinning_pars_vertex>\n${o.vertFns ?? ''}`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>\n${o.vertPost ?? ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n${o.vertEnd ?? ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vert ?? ''}${o.wind ? `
        { vec3 ip = vec3(0.);
        #ifdef USE_INSTANCING
          ip = instanceMatrix[3].xyz;
        #endif
          float k = ${o.wind.toFixed(3)}*uWind*max(0.,transformed.y); float ph = ip.x*.13+ip.z*.17+transformed.x*.35+transformed.z*.3;
          transformed.x += k*(sin(uTime*1.3+ph)+.4*sin(uTime*3.1+ph*2.3)); transformed.z += k*.6*cos(uTime*1.1+ph*1.3); }` : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 w4 = vec4(transformed,1.);
        #ifdef USE_INSTANCING
          w4 = instanceMatrix*w4;
        #endif
          vWP = (modelMatrix*w4).xyz; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; ${o.cel ? 'uniform float uShade;' : wallish ? 'uniform float uEave;' : ''}\n${INK_PARS}\n${o.pre ?? ''}`)
      .replace('#include <normal_fragment_begin>', o.upNormal ? 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;' : '#include <normal_fragment_begin>')
      .replace('#include <lights_lambert_pars_fragment>', o.cel ? CEL : LAMBERT)
      .replace('#include <lights_fragment_begin>', o.cel ? THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*;/, 'directLight.color = mix( directLight.color, vec3( dot( directLight.color, vec3( .3, .55, .15 ) ) )*vec3( 1.42, 1.15, .92 ), uLow*.55 )*max( uShade, .02 ); /* a low sun warms people, it does not dye them: they keep their own colours */').replace('getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal )', 'getHemisphereLightIrradiance( hemisphereLights[ i ], normalize( geometryNormal * .3 + hemisphereLights[ i ].direction * .7 ) )') : THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\( directionalShadowMap[^;]*) : 1\.0;/, 'directLight.color *= ( directLight.visible && receiveShadow ) ? mix( $1, 1., max( smoothstep( 66., 86., distance( vWP.xz, uCam.xz ) ), gLeaf ) ) : 1.0;'))
      .replace('#include <color_fragment>', `#include <color_fragment>\n${o.colorFrag ?? ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${o.normalFrag ?? ''}${o.cel || !paint ? '' : `\n{ vec3 pn = inverseTransformDirection(normal, viewMatrix); float pd = distance(uCam, vWP); vec4 pa = strokes(vWP, pn, .085), pb = strokes(vWP, pn, mix(.31, .12, smoothstep(20., 90., pd))); gBr = (pa.r-.5)*.2 + (pb.g-.5)*.16; diffuseColor.rgb = painted(diffuseColor.rgb, pa, pb, ${paint.toFixed(2)});
${o.key === 'cloth' ? '' : `// plaster and dressed stone are drawn worn: hairline cracks, and stains that run down the wall
  float wl = ( 1.-smoothstep( .3, .6, abs( pn.y ) ) )*( 1.-smoothstep( 28., 70., pd ) )*smoothstep( .24, .36, dot( diffuseColor.rgb, vec3( .3, .5, .2 ) ) )${o.key === 'flora' ? '*step( -1.5, vLeaf ) /* living rock is drawn in flora.ts */' : ''}; if( wl > .01 ){ vec2 wq = abs( pn.x ) > abs( pn.z ) ? vWP.zy+7. : vWP.xy; float ck = smoothstep( .5, .8, texture2D( uRock, wq*vec2( .21, .17 )+.13 ).b )*smoothstep( .50, .57, texture2D( uNoise, wq/4.3+.2 ).r ), sn = smoothstep( .54, .60, texture2D( uNoise, wq*vec2( .55, .05 )+.7 ).r+( pb.r-.5 )*.10 ), sp = smoothstep( .62, .64, texture2D( uPaint, wq*.23+.6 ).g ); diffuseColor.rgb *= mix( vec3( 1. ), vec3( .46, .38, .33 ), ck*wl*.8 )*mix( vec3( 1. ), vec3( .88, .84, .78 ), sn*wl )*mix( vec3( 1. ), vec3( .93, .90, .86 ), sp*wl ); ${o.key !== 'solid' ? '' : `if( distance( vWP.xz, vec2( ${RING.x.toFixed(1)}, ${RING.z.toFixed(1)} ) ) < 17. ){ /* round the bout the plaster has come away from the brick */ float pt = texture2D( uNoise, wq*vec2( .23, .31 )+.37 ).r+( pb.g-.5 )*.10, br = smoothstep( .575, .583, pt )*wl*step( vWP.y, uRingY+5.5 )*step( 1.62, vColor.r/max( vColor.b, .01 ) ); vec2 bq = vec2( wq.x/.34+.5*mod( floor( wq.y/.125 ), 2. ), wq.y/.125 ), bf = abs( fract( bq )-.5 ); float bh = fract( sin( dot( floor( bq ), vec2( 12.98, 78.23 ) ) )*43758.5 ), mo = max( smoothstep( .455, .475, bf.x ), smoothstep( .40, .44, bf.y ) ); vec3 bc = vec3( .235, .150, .105 )*( .72+.56*bh ); bc = mix( bc, vec3( .075, .055, .045 ), mo ); diffuseColor.rgb = mix( diffuseColor.rgb*mix( vec3( 1. ), vec3( .80, .82, .84 ), wl*step( 1.62, vColor.r/max( vColor.b, .01 ) ) ), bc*1.25, br*.80 ); diffuseColor.rgb *= 1.-.40*wl*step( 1.62, vColor.r/max( vColor.b, .01 ) )*smoothstep( .562, .575, pt )*( 1.-smoothstep( .575, .583, pt ) ); }`} }`} }`}`)
      .replace('#include <lights_fragment_end>', lift ? `#include <lights_fragment_end>
{ float li = clamp( dot( reflectedLight.directDiffuse, vec3( 1. ) )/max( dot( diffuseColor.rgb, vec3( 1. ) ), .002 )*1.15, 0., 1. ); reflectedLight.indirectDiffuse *= mix( mix( ${lift}, smoothstep( .012, .20, dot( diffuseColor.rgb, vec3( .3, .5, .2 ) ) ) ), vec3( 1.12, 1.06, 1. ), li );${wallish ? ' /* pale plaster and paper take light from the ground before them: out of the sun they still are the light part of a house */ reflectedLight.indirectDiffuse *= mix( vec3( 1. ), vec3( 1.16, 1.13, 1.22 ), smoothstep( .26, .46, dot( diffuseColor.rgb, vec3( .3, .5, .2 ) ) )*( 1.-li )*uEave*1.8*( 1.-uNight ) );' : ''} }` : o.cel ? '#include <lights_fragment_end>\n{ vec3 sm = vFace.w > 1.5 ? vec3( 2.02, 1.53, 1.08 ) : vFace.z > .4 ? mix( vec3( 4.6, 3.8, 3.4 ), vec3( 2.5, 2.1, 1.85 ), smoothstep( .008, .09, dot( diffuseColor.rgb, vec3( .3, .5, .2 ) ) ) ) : mix( vec3( 3.7, 3.1, 3.2 ), vec3( 2.30, 1.92, 1.84 ), smoothstep( .012, .085, dot( diffuseColor.rgb, vec3( .3, .5, .2 ) ) ) ); if( vFace.z > .4 && vFace.w < 1.5 ) sm *= mix( vec3( 1. ), vec3( 1.03, .93, .80 ), smoothstep( .035, .12, dot( diffuseColor.rgb, vec3( .3, .5, .2 ) ) ) ); /* grey hair keeps a warm shade: a blue one looks like dye */ float su = smoothstep( .0, .6, uShade ); /* out of the sun a figure keeps its two tones: the light one is what the shade used to be, and the dark one lies below it */ reflectedLight.indirectDiffuse *= mix( sm*mix( vec3( .74, .73, .80 ), vec3( 1. ), su ), mix( sm*1.04, vec3( 1. ), su ), gLit ); if( vFace.z < .4 && vFace.w < 1.5 ){ /* lit cloth is not quite flat: a soft swell of light where it faces the key, a little warmth lost towards the shade, as with an airbrush */ float sw = smoothstep( .05, .80, gDn ); vec3 wv = mix( vec3( .905, .915, .955 ), vec3( 1.075, 1.065, 1.03 ), sw ); reflectedLight.directDiffuse *= mix( vec3( 1. ), wv, gLit ); } }' : '#include <lights_fragment_end>')
      .replace('#include <opaque_fragment>', `${o.cel ? EDGE : o.glow ? '' : '{ float lamp = smoothstep( .55, 1.0, outgoingLight.r/max( diffuseColor.r, .01 ) ); outgoingLight = mix( outgoingLight, min( outgoingLight, diffuseColor.rgb*mix( vec3( .62, .72, .98 ), vec3( 1.12, .74, .42 ), lamp )+.01 ), uNight ); outgoingLight = mix( outgoingLight, mix( vec3( dot( outgoingLight, vec3( .3, .55, .15 ) ) ), outgoingLight, .55 )*vec3( .90, .98, 1.16 ), uNight*( 1.-lamp ) ); } /* a lamp warms the ground round it, it never bleaches it; and where no lamp shines the moon keeps its blue, or a hill at midnight is as green as at noon */ '}${o.glow ? '' : o.cel ? GLOW : o.key === 'char' ? POOL.replace( '*.70*', '*.10*' ) /* a staff in the hand stays wood in front of a fire */ : POOL}${shade}outgoingLight = inkStage(outgoingLight, vWP, inverseTransformDirection(normal, viewMatrix), uForce);\n${o.cel ? FAR : ''}${o.glow ? 'outgoingLight += totalEmissiveRadiance*.6;' : ''}\n#include <opaque_fragment>\n${o.cel ? (o.pre?.includes('uFlash') ? 'gl_FragColor.a = max( clamp( -uFlash*1.62, 0., 1. ), vFace.z > .6 ? .010 : vFace.z > .4 ? .006 : distance( diffuseColor.rgb, vec3( .0232, .0116, .0130 ) ) < .004 ? .016 : 0. ); /* a seam drawn in ink (LINE in skin.ts) is a line already and counts as outline, or the pen draws a second one beside it */ /* people watching a bout belong to the stage and are coloured with it; face, hair, all the rest: too little to count as anything but a figure, enough for the pen in post.ts to know them apart */' : 'gl_FragColor.a = 0.;') : o.ink !== undefined ? `gl_FragColor.a = ${o.ink.toFixed(2)};` : ''}`);
  };
  m.customProgramCacheKey = () => `ink:${o.key ?? ''}:${o.upNormal ? 'u' : ''}${o.cel ? 'c' : ''}:${o.wind ?? 0}:${o.glow ? 1 : 0}:${paint}${lift ? 'd' : ''}${shade ? 's' : ''}:${o.ink ?? 1}`;
  return m;
}

/** Ground colour, shared by the terrain and the grass so blades melt into the hill. Muted, sun-dried greens over ochre. */
export const GROUND = /* glsl */`
uniform sampler2D uMat;
/** The lesson laid into the bout floor: x is how far inland a point is (the sea is below nothing), y how high the land stands there. */
vec2 coast(vec2 q){ vec2 i = q-vec2(-3.5,-4.3); float a = atan(i.y,i.x), f = q.y-2.7+1.15*sin(q.x*.62+.5)+.50*sin(q.x*1.37+2.1)+.16*sin(q.x*3.4+1.); f = max(f, 1.05+.24*sin(a*3.+1.)+.10*sin(a*7.)-length(i)); return vec2(f, f*.9+.85*sin(q.x*.95+1.2)*sin(q.y*.8-.4)); }
#ifdef DRAWN
/** Grass marked the way a background painter does it: a fan of quick strokes here and there, in loose groups, standing up towards whoever looks. S is the size of a cell in metres, sp how far down one looks on it. x: dark strokes, y: the pale ones beside them. */
vec2 tufts(vec2 p, float S, float sp){
  vec2 c = floor(p/S), k = vec2(fract(sin(dot(c,vec2(12.98,78.23)))*43758.5), fract(sin(dot(c,vec2(39.35,11.14)))*24634.6)); float hv = fract(k.x*57.3+k.y*13.7); vec2 o = (c+.5+(k-.5)*.46)*S; float grp = texture2D(uNoise, o/61.+.27).r; if(hv > smoothstep(.38,.60,grp)*.85+.08) return vec2(0.);
  vec2 dr = normalize(o-uCam.xz), l = p-o; float ht = S*min(.30*sp+.02, .22)*(.7+.6*k.y), x = dot(l, vec2(-dr.y,dr.x)), y = dot(l, dr)*sp+ht*.45, t = y/ht; if(t < -.04 || t > 1.) return vec2(0.); t = max(t, 0.);
  float aa = length(fwidth(p))*.55*max(sp,.4), D = 9., L = 9.; for(int j=0;j<6;j++){ float f = float(j)-2.5, b = fract(k.x*(17.+f*3.7)); float tp = 1.-.11*abs(f)-.28*b; if(t > tp) continue; float u = t/tp, dd = abs(x-S*(f*.030+(f*.040+(b-.5)*.06)*u*u))-S*.0175*(1.-u*.95); if(mod(float(j),3.) < .5) L = min(L, dd); else D = min(D, dd); }
  return vec2(smoothstep(aa,-aa*.4,D), smoothstep(aa,-aa*.4,L));
}
#endif
vec3 groundColor(vec2 p, float h, vec3 n, float tide, out float grassy, out float rocky){
  vec4 m = texture2D(uMat, p/${(HALF * 2).toFixed(1)}+.5);
  float a = texture2D(uNoise, p/173.).r, b = texture2D(uNoise, p/37.).r, d = texture2D(uNoise, p/8.3).r;
  float hi = smoothstep(18., 74., h + (a-.5)*30.);
  /* grass is laid in flat tones that meet at an edge, like cut paper, never faded into each other */ float sw0 = a*.55+b*.45, swe = sw0+(d-.5)*.075, sw = .36+.24*(.5*smoothstep(.428,.440,swe)+.5*smoothstep(.518,.530,swe)), swh = smoothstep(.625,.640,sw0+(d-.5)*.18);
  vec3 low = mix(${glsl3(0x5f7d3f)}, ${glsl3(0x86994e)}, smoothstep(.36,.60,sw)); low = mix(low, ${glsl3(0xb0a862)}, swh*.8);
  vec3 high = mix(${glsl3(0x6c8048)}, ${glsl3(0x9a9a58)}, smoothstep(.36,.6,sw)); high = mix(high, ${glsl3(0xc0ae70)}, swh*.7);
  vec3 g = mix(low, high, hi);
  g = mix(g, ${glsl3(0x3d5a36)}, (.35*smoothstep(.38,.41,m.a+(b-.5)*.4+(d-.5)*.10)+.65*smoothstep(.54,.57,m.a+(b-.5)*.4+(d-.5)*.10))*.54);
  { float wd = smoothstep(.22,.5,m.a+(b-.5)*.3)*smoothstep(40.,170.,distance(p,uCam.xz)); g = mix(g, mix(${glsl3(0x2b4630)}, ${glsl3(0x426038)}, smoothstep(.4,.6,d*.5+b*.5)), wd*.85); } // from afar the gaps between trees are the shade under them
  float wet = smoothstep(1.15, .1, h - tide + (b-.5)*.5);
  vec3 sand = mix(${glsl3(0xc9bfaa)}, ${glsl3(0xb1a690)}, smoothstep(.38,.64,b)); sand = mix(sand, ${glsl3(0x8a7862)}, wet*.75);
  float e2 = texture2D(uNoise, p/2.1).r-.5; float sv = m.r+(b-.5)*.5+(d-.5)*.26+e2*.10, tf = (texture2D(uNoise, p*vec2(.93,.61)).r-.5)*.30+(texture2D(uNoise, p*vec2(2.3,1.4)).r-.5)*.16, s = smoothstep(.485,.515,sv+tf*.42); sand = mix(sand, ${glsl3(0xbfad8d)}, smoothstep(1.2,3.6,h-tide)*.6); g = mix(g, mix(g, ${glsl3(0xaca578)}, .72), smoothstep(.405,.43,sv+tf*.5)); g = mix(g, sand, s);
  vec3 pad = mix(${glsl3(0x90945c)}, ${glsl3(0xaca26c)}, smoothstep(.42,.58,b)); float rf = fract(p.y*.36+a*4.+(d-.5)*.07), rw = abs(rf-.5)*2.; pad = mix(pad, mix(${glsl3(0x6f764e)}, ${glsl3(0x8f7f5c)}, smoothstep(.4,.6,d)*.6), smoothstep(.5,.4,rw)*smoothstep(.95,.985,n.y)*(1.-smoothstep(70.,130.,distance(p,uCam.xz))*.7));
#ifdef DRAWN
 { /* each step is drawn: a lit lip, and under it a pen line that breaks off here and there */ float ra = clamp(length(fwidth(p))*.36, .004, .12), lv = smoothstep(.95,.985,n.y)*(1.-smoothstep(110.,190.,distance(p,uCam.xz))); pad *= 1.+.17*lv*smoothstep(.13-ra,.13+ra,rf)*smoothstep(.262+ra,.262-ra,rf); pad *= 1.-.52*lv*smoothstep(.020+ra,.020,abs(rf-.272))*min(1.,.034/ra)*smoothstep(.36,.42,texture2D(uNoise, p*vec2(.055,.12)+.4).r); }
#endif
 float pd = smoothstep(.36,.42,m.g+(d-.5)*.05+(b-.5)*.24)*smoothstep(.84,.92,n.y+(d-.5)*.02); g = mix(g, pad, pd);
  float pv = m.b+(d-.5)*.34+(b-.5)*.2+e2*.14, pt = smoothstep(.485,.515,pv+tf*.42); g = mix(g, mix(g, ${glsl3(0xae9b62)}, .7), smoothstep(.40,.425,pv+tf*.5)*(1.-pd)); g = mix(g, mix(${glsl3(0xc1b59f)}, ${glsl3(0xac9f89)}, smoothstep(.40,.60,b*.6+d*.4)), pt);
#ifdef DRAWN
  // hard-edged dabs: a darker and a lighter green over the wash, long level sweeps over sand and dust
  { float gd = distance(p, uCam.xz), kp = 1.-.65*smoothstep(50.,220.,gd), gz = (1.-s)*(1.-pd)*(1.-pt); /* the dabs lie along the slope, long and level: round ones look like camouflage */ vec2 lie = vec2((p.x-p.y)*.71, (p.x+p.y)*.71+h*.55); /* no more of the height than this: on a steep bank the paint is drawn out into hairs, and they bend at every triangle */ float v1 = texture2D(uPaint, lie*vec2(.018,.040)+d*.012).g, v2 = texture2D(uPaint, lie*vec2(.044,.090)+.31).g, bz = max(s,pt);
    float dk = smoothstep(.40,.385,v1), lt = smoothstep(.635,.65,v1), dk2 = smoothstep(.36,.345,v2)*(1.-smoothstep(30.,80.,gd)), lt2 = smoothstep(.67,.685,v2)*(1.-smoothstep(30.,80.,gd));
    g = mix(g, g*vec3(.82,.88,.89), dk*gz*kp*.8); g = mix(g, g*vec3(1.12,1.08,.97), lt*gz*kp*.8); g = mix(g, g*vec3(.86,.91,.90), dk2*gz*.7); g = mix(g, g*vec3(1.12,1.09,.98), lt2*gz*.7);
    float v3 = texture2D(uPaint, p*vec2(.021,.034)+.17).r; g = mix(g, g*vec3(.89,.86,.85), smoothstep(.40,.38,v3)*bz*kp); g = mix(g, g*vec3(1.07,1.06,1.03), smoothstep(.61,.63,v3)*bz*kp); }
  { float td = distance(p, uCam.xz), gz = (1.-s)*(1.-pd)*(1.-pt)*smoothstep(.72,.84,n.y), sp = clamp((uCam.y-h)/max(td,1.), .12, 1.), nz = smoothstep(16.,30.,td)*(1.-smoothstep(95.,140.,td)), fz = smoothstep(70.,110.,td)*(1.-smoothstep(300.,430.,td)); if(gz > .5){ vec2 tu = vec2(0.); if(nz > .01) tu = tufts(p, 3.7, sp)*nz; if(fz > .01) tu = max(tu, tufts(p+31., 9.5, sp)*fz); g = mix(g, g*vec3(.40,.50,.54), tu.x*.90); g = mix(g, g*vec3(1.24,1.18,.98), tu.y*.7); } }
  // drawn, not smeared: broken cracks in bare ground and loose stones with a lit top
  { float cd = distance(p, uCam.xz), nr = 1.-smoothstep(26.,95.,cd), bare = max(s*(1.-wet), pt)*nr; if(bare > .01){ vec4 k1 = texture2D(uRock, p*vec2(.085,.055)+a*.3), k2 = texture2D(uRock, p.yx*vec2(.19,.12)+.3); float brk = smoothstep(.60,.68,texture2D(uNoise, p/11.+.4).r); g *= 1.-bare*brk*.26*max(smoothstep(.35,.8,k1.b), smoothstep(.45,.9,k2.b)*.6*(1.-smoothstep(18.,40.,cd)));
      vec2 q = p*.8, ci = floor(q); float h = fract(sin(dot(ci,vec2(12.98,78.23)))*43758.5), h2 = fract(h*71.3), h3 = fract(h*317.7); vec2 l = (fract(q)-.5-(vec2(h2,h3)-.5)*.6)*vec2(1.,1.35); float r0 = (.035+.075*h2*h2)*step(.80,h); float dd = length(l)-r0; g = mix(g, g*.55, smoothstep(.03,.0,length(l-vec2(.02,.03))-r0)*step(.001,r0)*bare*.6); g = mix(g, mix(${glsl3(0x8f8578)}, ${glsl3(0xc9bda6)}, smoothstep(.01,-.02,l.y+l.x*.4)), smoothstep(.008,-.008,dd)*step(.001,r0)*bare); } }
  // tidal sand: broken lines where each tide stopped, and standing pools with a dark lip
  { float up = h-tide, fl = s*smoothstep(3.6,2.4,up)*smoothstep(.08,.3,up)*(1.-smoothstep(120.,260.,distance(p,uCam.xz))); if(fl > .01){ float wn = (texture2D(uNoise,p/13.).r-.5)*.9+(e2)*.10, ln = abs(fract(up*1.35+wn)-.5), on = smoothstep(.46,.54,texture2D(uNoise,p/9.7+.31).r); g = mix(g, g*vec3(.70,.66,.64), fl*on*smoothstep(.055,.035,ln)); g = mix(g, g*1.09, fl*on*smoothstep(.055,.075,ln)*smoothstep(.13,.10,ln));
      float pl = texture2D(uNoise,p/83.+.63).r+(texture2D(uNoise,p/21.+.2).r-.5)*.16+(d-.5)*.035; g = mix(g, g*vec3(.62,.58,.58), fl*smoothstep(.560,.572,pl)); g = mix(g, mix(${glsl3(0xa8c0bf)}, ${glsl3(0x7f9fac)}, smoothstep(.592,.665,pl))*(1.+.13*smoothstep(.66,.68,texture2D(uPaint,p*vec2(.012,.11)).g)), fl*smoothstep(.582,.590,pl)); } }
  { float rd = distance(p, uCam.xz), rn = 1.-smoothstep(40.,120.,rd), wv = (texture2D(uNoise, p/7.7).r-.5)*.10, r1 = 1.-smoothstep(.0,.055,abs(m.b+wv-.90)), r2 = 1.-smoothstep(.0,.05,abs(m.b+wv-.66)); float br = smoothstep(.40,.47,texture2D(uNoise, p/6.1+.7).r); g *= 1.-pt*rn*br*max(r1*.30, r2*.22*step(.5,texture2D(uNoise, p/19.).r)); }
  // squares laid with big worn slabs, whole in the middle and lost to the dust at the rim
  { vec3 PV[6]; PV[5] = vec3(${RING.x.toFixed(1)},${RING.z.toFixed(1)},8.6); PV[0] = vec3(-128.,320.,22.); PV[1] = vec3(-316.,100.,11.); PV[2] = vec3(-20.,-262.,17.); PV[3] = vec3(410.,-398.,10.); PV[4] = vec3(-351.,57.,8.5);
    for(int i=0;i<6;i++){ vec2 q = p-PV[i].xy; float rr = length(q)/PV[i].z; if(rr > 1.25) continue; float an = .32+float(i)*.7; q = mat2(cos(an),-sin(an),sin(an),cos(an))*q; float wd = i == 5 ? .92 : 1.45, row = floor(q.y/wd), w = (i == 5 ? 1.35 : 1.7)+1.1*fract(sin(row*17.3)*431.7), ux = q.x/w+fract(sin(row*5.1)*97.3), id = floor(ux); vec2 f = vec2(fract(ux)*w, fract(q.y/wd)*wd); float rk5 = rr*8.6; float hs = fract(sin(dot(vec2(id,row),vec2(12.98,78.23)))*43758.5), hb = fract(hs*57.1);
      float ed = min(min(f.x,w-f.x),min(f.y,wd-f.y))+(texture2D(uNoise, p/1.7).r-.5)*(i == 5 ? .06 : .12), jw = clamp(.62*length(fwidth(p)), .024, .13), on = step(rr+(hs-.5)*.30, 1.0)*smoothstep(jw,jw+.02,ed)*step(.5,pt), cd = distance(p, uCam.xz), nr = 1.-smoothstep(45.,130.,cd);
      vec3 st = mix(${glsl3(0xb7a88d)}, ${glsl3(0xd3c5a8)}, hb); if(i == 5){ float al = f.x+hs*9., ac = q.y; vec2 br = vec2(texture2D(uPaint, vec2(al*.05, ac*.42+hs)).g, texture2D(uPaint, vec2(al*.10, ac*1.1+hs)).b); st *= vec3(.590,.668,.680)*(1.+(br.x-.5)*.42+(br.y-.5)*.26)*(1.-.20*smoothstep(.60,.66,br.y)*nr); } else /* each slab is brushed along its length */ st *= vec3(.89,.88,.865)-.12*smoothstep(.50,.58,texture2D(uPaint, p*.16+hs).g); st = mix(st, st*1.10, smoothstep(.16,.11,ed)*step(f.y,.3)*nr); { vec2 ca = normalize(vec2(hb-.5, hs-.5)+.01); vec2 cq = f-vec2(w,wd)*.5; float cl = abs(dot(cq,ca)+(texture2D(uNoise, p/3.4).r-.5)*.4); st *= mix(vec3(1.), vec3(.40,.35,.33), nr*(1.-smoothstep(.006,.020+.0007*cd,cl))*step(.52,hb)); st *= i == 5 ? .82+.30*fract(hs*13.7) : .90+.20*fract(hs*13.7); } /* a drawn crack across every other slab, and no two of one tone */
      float gap = step(.5,pt)*step(rr+(hs-.5)*.30, 1.0)*(1.-smoothstep(jw,jw+.02,ed))*mix(i == 5 ? .35 : .12,1.,smoothstep(.36,.52,texture2D(uNoise,p/2.9+.2).r)); { vec3 dk = g*mix(vec3(1.),i == 5 ? vec3(.26,.22,.21) : vec3(.66,.61,.58),.35+.65*nr); g = mix(g, dk, gap); } g = mix(g, st, on*mix(.75,1.,nr)); if(i == 5){ /* a drawing board to walk on: a square frame with a scale cut along its sides, and in the middle the triangle that marks a point someone has measured from */
        float la = max(length(fwidth(p))*.7, .004), in5 = 1.-smoothstep(9.,10.5,rk5), wob = (texture2D(uNoise, p/2.1).r-.5)*.05; vec2 aq = abs(q); float mx = max(aq.x,aq.y), mn = min(aq.x,aq.y), tk = floor(mn/.6+.5), tl = mod(tk,5.) < .5 ? .52 : .24, fr = abs(mx-5.0+wob), tick = max(abs(mn-tk*.6), max(4.98-tl-mx, mx-5.0)), tri = max(-q.y, max(dot(q,vec2(.866,.5)), dot(q,vec2(-.866,.5))))-.62, cut = max(max(smoothstep(.036+la,.036-la,min(fr,abs(fr-.17))), smoothstep(.022+la,.022-la,tick)), max(smoothstep(.034+la,.034-la,abs(tri+wob)), smoothstep(la,-la,length(q)-.10)))*step(.5,pt)*step(rr+(hs-.5)*.30, 1.);
        g = mix(g, g*vec3(.34,.31,.29), cut*.85);
        /* and the delta is laid into it, as the surveyors taught it: the coast in pale stone, the hills behind it in cut lines, an island, soundings out at sea */ vec2 cg = coast(q), gx = (coast(q+vec2(.02,0.))-cg)/.02, gy = (coast(q+vec2(0.,.02))-cg)/.02; float cs = max(length(vec2(gx.x,gy.x)), .2), ch = max(length(vec2(gx.y,gy.y)), .2), sh = cg.x/cs, wear = smoothstep(.36,.44,texture2D(uNoise, p/1.9+.3).r); float pa = smoothstep(la,-la,abs(sh)-.040)*wear, hl = cg.x > .22 ? abs(fract(cg.y*1.15)-.5)/1.15/ch : 9.; float sd = cg.x < -.5 ? length(fract(q*.9)-.5)/.9-.028 : 9.; float cutl = max(smoothstep(.016+la,.016-la,hl), smoothstep(la,-la,sd)*.8)*wear; g = mix(g, g*vec3(.50,.46,.43), cutl*in5*step(.5,pt)*step(rr+(hs-.5)*.30, 1.)); float lm = pa*.9*in5*step(rr+(hs-.5)*.30, 1.08);
        g = mix(g, vec3(.93,.94,.88), lm*.80); }  } }
#endif
  float rk = smoothstep(.655,.605, n.y + (b-.5)*.20 + (d-.5)*.09);
  float band = texture2D(uNoise, vec2(p.x*.004+p.y*.004, h*.03)).r;
  vec3 rock = mix(${glsl3(0xa58c78)}, ${glsl3(0xc6a888)}, smoothstep(.34,.64,band)*.5+.25); rock = mix(rock, ${glsl3(0x8c8283)}, smoothstep(.5,.72,band*.25+b*.75)*.5);
  g = mix(g, rock, rk); rocky = rk;
  grassy = (1.-s)*(1.-pd)*(1.-pt)*(1.-rk);
  return g;
}
`;
/** Buttresses: a cliff is a row of upright blocks, each with a lit face and a face in shade that meet at a hard edge. x: how lit (-1 to 1), y: the crack between two, z: tone of the block, w: a ledge across it. */
export const BLOCKS = /* glsl */`
float bh1(float n){ return fract(sin(n*127.1+3.7)*43758.5); }
float pb0(vec3 p){ return texture2D(uPaint, vec2(p.x+p.z, p.y*1.3)*.17).g; }
float zig(float y, float i){ float h = y/(6.+7.*bh1(i+3.))+bh1(i)*9., k = floor(h), f = h-k; return mix(bh1(i*7.3+k), bh1(i*7.3+k+1.), f)-.5; } // a broken line, straight between its corners
vec4 blocks(vec3 p, vec3 n, float W, float sun){ bool ax = abs(n.x) > abs(n.z); float s = ax ? p.z : p.x, sg = ax ? -sign(n.x) : sign(n.z), yy = p.y*13./W; s += p.y*.16; float u = s/W, i0 = floor(u), a = 9., b = 9., ia = 0., ca = 0.; for(int j=-1;j<2;j++){ float i = i0+float(j), c = i+.5+(bh1(i)-.5)*.62+zig(yy, i)*.36, q = abs(u-c)*(.55+.95*bh1(i+9.)); if(q < a){ b = a; a = q; ia = i; ca = c; } else if(q < b) b = q; }
  float r1 = bh1(ia+17.), t = u-ca, H = W*(.9+1.3*bh1(ia+31.)), y = p.y/H+r1*7.+t*(.7*r1-.25), fy = fract(y), k = floor(y), r2 = bh1(ia*3.1+k*7.7), aw = clamp(length(fwidth(p))*.6/W, .002, .08), split = (r1-.5)*.5+zig(yy*1.3, ia+50.)*.34; float lit = smoothstep(-aw, aw, (t-split)*sun*sg);
  return vec4(lit*2.-1., 1.-smoothstep(.008+aw*.3, .016+aw*1.3, (b-a)*.5), r2, smoothstep(1.-.035-aw, 1.-.02, fy)*step(.45, r2)); }
`;
/** Planes and cracks for anything steep: q.xy tilt, q.z crack, q.w tone. */
export const CLIFF = /* glsl */`
vec4 cliff(vec3 p, vec3 n, float s){ vec2 w = pow(abs(n.xz), vec2(4.)); w /= max(w.x+w.y, 1e-4); return texture2D(uRock, vec2(p.z, p.y*.62)*s)*w.x + texture2D(uRock, vec2(p.x+31., p.y*.62)*s)*w.y; }
`;
