import * as THREE from 'three';
import { mix } from './skin';
import { faceOf } from './head';
import { mimicOf, mimicSet, type MimicU } from './mimic';
import { LIPS_DRAW, lipsSet, type LipsU } from './lips';
import type { Look } from './people';

/**
 * The drawn face. Nothing is painted beforehand: the skin shader draws brows, lids, eyes and mouth from the numbers below, so each side
 * of a face moves by itself and a line is as sharp close up as far away. An expression is one row of `EX`; a person's own measures are in `faceSet`.
 */
export const FACE_GLSL = /* glsl */ `
uniform float uLf; uniform vec4 uEy, uEz, uBr, uMu, uAg, uLid[2], uBw[2], uMo[3], uMk; uniform vec3 uGz, uIris, uBrC, uLin, uSof, uMth, uLip; float gA;
float cov(float d){ return clamp(.5-d/gA, 0., 1.); }
float ln(float q, float r){ r = max(r, gA*.30); q = abs(q); return clamp(.5-(q-r)/gA, 0., 1.)-clamp(.5-(q+r)/gA, 0., 1.); }
float band(float y, float lo, float hi){ return clamp((hi-y)/gA+.5, 0., 1.)-clamp((lo-y)/gA+.5, 0., 1.); }
/** one pen stroke: bowed, fat in the middle, running out to points */
float pen(vec2 p, vec2 a, vec2 b, float w, float bow){ vec2 d = b-a; float l = length(d), t = clamp(dot(p-a, d)/(l*l), 0., 1.); vec2 n = vec2(-d.y, d.x)/l; float q = length(p-a-d*t-n*sin(t*3.1416)*bow); return ln(q, w*sin(.3+t*2.6))*min(1., w*3.4/gA); }
float lidT(float s, vec3 L){ float k = max(4.*s*(1.-s), 0.); return mix(uEy.y-.0020, uEy.y+uEz.x, s) + uEy.w*mix(L.x, L.y, s)*pow(k, .60)*(1.1-.12*s); }
float lidB(float s, vec3 L){ float k = max(4.*s*(1.-s), 0.); return mix(uEy.y-.0020, uEy.y+uEz.x, s) - uEy.w*L.z*pow(k, .72)*(.94+.1*s); }
vec3 drawEye(vec3 c, vec2 p, int i, float sx, float prf, float away){
  vec3 L = uLid[i].xyz; /* whatever one brow does, the eye on the far side is never the taller one */ L = mix(L, min(L, uLid[1-i].xyz)*mix(1., .95, step(.1, L.x)), away); vec4 B = uBw[i]; /* a small face is drawn with fewer and darker marks: a heavy lid, a dark dot, a sliver of dull white. Shrunk from the large drawing it stares */ float fa = smoothstep(.0010, .0021, gA); if(prf > .01 && L.x > .02) L = mix(L, max(L, vec3(.56, .62, .52)), prf); /* and a frown seen from the side still leaves an eye to look out of */ float ex = uEy.x, w = uEy.z, H = uEy.w; float u = (p.x-ex)/w, s = clamp(u*.5+.5, .0, 1.), oy = uEy.y+uEz.x; vec3 skin = c;
  if(abs(u) > 1.75 || p.y < uEy.y-H*2.2-.012 || p.y > uBr.x+.030) return c;
  float open = clamp((mix(L.x, L.y, .5)+L.z)*1.6, 0., 1.), e = .035, T = lidT(s, L), Bo = lidB(s, L), dT = (lidT(min(s+e, 1.), L)-lidT(max(s-e, 0.), L))/((min(s+e, 1.)-max(s-e, 0.))*2.*w), dB = (lidB(min(s+e, 1.), L)-lidB(max(s-e, 0.), L))/((min(s+e, 1.)-max(s-e, 0.))*2.*w), nT = inversesqrt(1.+dT*dT), nB = inversesqrt(1.+dB*dB);
  float th = mix(1., 1.15, prf)*(1.+.75*fa)*uEz.z*(mix(.26, .46, prf)+mix(.74, .54, prf)*smoothstep(-.95, .25, u))*(1.-smoothstep(1.0, 1.26, u))*smoothstep(-1.12, -.94, u)*mix(1.25, 1., open)*(1.+.40*smoothstep(1.08, 1.30, max(L.x, L.y))) /* wide open, the lid is a heavy dark arch: a thin one makes goggles */; if(u > 1.) T += (u-1.)*w*uEz.w;
  if(open > .02){ float inn = min(min((T-p.y)*nT, (p.y-Bo)*nB), (1.-abs(u))*w); float wh = cov(-inn)*smoothstep(.05, .16, open); /* shut eyes show no white at the corners */
    vec3 k = vec3(.93, .89, .85); k = mix(k, vec3(.50, .43, .50), .62*cov(T-H*.22-p.y)); // the lid throws a shadow on the ball
    float r = uEz.y*uGz.z; vec2 ce = vec2(ex-.0016+uGz.x*sx*w*.40*(1.-prf)-w*.26*prf, uEy.y+H*.05+uGz.y*H*.42), q = (p-ce)/vec2(r*mix(1., .86, prf)*(1.+.24*fa), r*(1.13+.12*fa)); float ql = length(q);
    vec3 ir = uIris; ir = mix(ir, uIris*.42, cov((.16-q.y)*r)); ir = mix(ir, uIris*1.55+.05, cov((length((q-vec2(0., -.36))/vec2(.60, .36))-1.)*r*.4)*.85); ir = mix(ir, vec3(.012, .008, .012), cov((ql-.40)*r)); ir = mix(ir, uIris*.10+.004, cov((.84-ql)*r));
    k = mix(k, c, .34*fa); ir = mix(ir, uIris*.20+.004, .80*fa); k = mix(k, ir, cov((ql-1.)*r)); vec2 h = vec2(q.x*sx, q.y); k = mix(k, vec3(1.), (1.-.72*fa)*cov((length((h-vec2(-.36, .40))/vec2(.27, .31))-1.)*r*.28)); k = mix(k, vec3(.9), .7*(1.-fa)*cov((length(h-vec2(.36, -.44))-.13)*r));
    c = mix(c, k, wh);
    c = mix(c, uLin, .8*ln((p.y-Bo)*nB, .00050)*max(smoothstep(-.35, .35, u), prf*(1.-smoothstep(-.86, -.30, u)))*(1.-step(1.02, u))*step(-1., u)); // the lower lash only lies along the outer half; from the side a thin line also closes the corner by the nose
    c = mix(c, uLin, pen(p, vec2(ex+w*1.05, oy+.0004), vec2(ex+w*.84, mix(oy, uEy.y-H*L.z, .62)), .0011, .0004)*step(.35, open)); }
  c = mix(c, uLin, band(p.y*nT, (T-.0005)*nT, (T+max(th, gA*(.5+.45*fa)*step(abs(u), 1.)))*nT)*step(-1.12, u)*step(u, 1.26));
  c = mix(c, uSof, .85*ln((p.y-T-th-.0030)*nT, .00045)*smoothstep(-.6, -.2, u)*(1.-smoothstep(.85, 1.1, u))*(1.-prf)*smoothstep(.45, .8, mix(L.x, L.y, .6)));
  // marks round the eye
  c = mix(c, uSof, pen(p, vec2(ex-w*.62, uEy.y-H*.92-.0022), vec2(ex+w*.62, uEy.y-H*.98-.0008), .0008*uMk.y*(1.-.85*uAg.z) /* a child has no bags under the eyes */, -.0030));
  if(uAg.x > .5){ for(int j=0;j<3;j++){ float fj = float(j)-1.; c = mix(c, uSof, pen(p, vec2(ex+w*1.18, oy-.001+fj*.0032), vec2(ex+w*1.46, oy-.001+fj*.0066), .00075, 0.)); } c = mix(c, uSof, pen(p, vec2(ex-w*.75, uEy.y-H-.0044), vec2(ex+w*.7, uEy.y-H-.0040), .0008, -.0042)); }
  // brow: a wedge, heavy towards the nose and running out to a point, that comes down over the lid when it has to
  float x0 = ex-w*1.0-max(-B.x, 0.)*.42, x1 = ex+w*1.24, sb = (p.x-x0)/(x1-x0), y0 = uBr.x+uBr.w+B.x*(1.-.35*prf*step(B.x, 0.))+.0012*prf, y1 = uBr.x+.0004+B.y; { float sc = clamp(sb, 0., 1.), bu = mix(4.*sc*(1.-sc), min(sc/.66, (1.-sc)/.34), .5), yb = mix(y0, y1, sc)+(uBr.z+B.z)*bu, s2 = min(sc+.05, 1.), s1 = max(sc-.05, 0.), sl = (mix(y0, y1, s2)-mix(y0, y1, s1)+(uBr.z+B.z)*(mix(4.*s2*(1.-s2), min(s2/.66, (1.-s2)/.34), .5)-mix(4.*s1*(1.-s1), min(s1/.66, (1.-s1)/.34), .5)))/((s2-s1)*(x1-x0)), nn = inversesqrt(1.+sl*sl), tb = uBr.y*B.w*(1.-.48*prf)*mix(.30, 1., smoothstep(0., .30, sc))*(1.-.95*smoothstep(.34, 1., sc)), sq = sb+(p.y-yb)*16.;
    c = mix(c, uBrC, band((p.y-yb)*nn, -max(tb, gA*(.35+.20*fa)), max(tb, gA*(.35+.20*fa)))*cov(-sq*(x1-x0))*cov((sb-1.)*(x1-x0))*mix(1., cov((T+th+.0013-p.y)*nT), smoothstep(-1.2, -1., u)*smoothstep(.02, .10, open))); /* however hard it comes down, a sliver of skin is left between it and the lid */
    c = mix(c, uLin, pen(p, vec2(x0+.0004, y0+uBr.y*.9), vec2(x0-.0030, y0+uBr.y+.0072), .00085*min(uMk.x, 1.), -.0008)); // the furrow it pushes up
    c = mix(c, uSof, pen(p, vec2(.0048, uMu.z+.0255), vec2(.0098, uMu.z+.0310), .0009*max(uMk.x-1., 0.), .001)); }
  { float fw = max(uMk.w, uAg.x*.55); for(int j=0;j<2;j++){ float fj = float(j); c = mix(c, uSof, pen(p, vec2(.0015+.003*fj, uBr.x+.0150+.0062*fj+max(B.x, 0.)*.5), vec2(ex+w*(.35-.3*fj), uBr.x+.0165+.0062*fj+B.z*.4), .0009*fw, .0016)); } }
  if(uAg.y > .5){ for(int j=0;j<6;j++){ float a = fract(float(j)*.618+uAg.w), b = fract(float(j)*.381+uAg.w*3.); c = mix(c, uSof, .75*cov(length(p-vec2(.0165+a*.021, uEy.y-H-.0045-b*.0068))-.00075)); } }
  return c;
}
/** clenched teeth: two rows under the shadow of the lip, one line where they meet, short ticks across it, and dark where the rows bend back out of sight at the corners. A full grid is a row of tiles */
vec3 grit(vec3 m, float s, vec2 Y, float y){ float H = Y.x-Y.y, c = abs(2.*s-1.), hw = uMu.y*(uMo[0].z-uMo[0].x)*.5, x = uMu.y*mix(uMo[0].x, uMo[0].z, s), md = mix(Y.x, Y.y, .53)-y; vec3 t = vec3(.93, .885, .82); t = mix(t, vec3(.70, .60, .60), cov(Y.x-H*.20-y)); t = mix(t, t*vec3(.80, .75, .76), cov((.68+.10*md/max(H, .001)-c)*hw)); m = mix(m, t, cov((c-.90+1.1*abs(md)/max(H, .001)*.25)*hw)); m = mix(m, uLin, ln(md, .00058)*step(c, .92)); return mix(m, uLin, .85*ln(abs(fract(x/.0074+.5)-.5)*.0074, .00036)*cov(abs(md)-H*.27*(1.-.6*c))*smoothstep(.0015, .0006, gA)*step(c, .80)); }
vec2 lips(float s){ float b = mix(uMo[0].y, uMo[0].w, s), q = clamp(s+uMo[1].w*4.*s*(1.-s), 0., 1.), k = max(4.*q*(1.-q), 0.); return uMu.x+b+vec2(uMo[1].x*pow(k, .85-.35*(1.-smoothstep(.55, .95, .5*(uMo[0].z-uMo[0].x)))), uMo[1].y*pow(k, uMo[1].z)); }
vec3 drawMouth(vec3 c, vec2 p){
  float xl = uMo[0].x*uMu.y, xr = uMo[0].z*uMu.y, wd = xr-xl, s0 = (p.x-xl)/wd, s = clamp(s0, 0., 1.), e = .03, gap = uMo[1].x-uMo[1].y; vec2 Y = lips(s), D = (lips(min(s+e, 1.))-lips(max(s-e, 0.)))/((min(s+e, 1.)-max(s-e, 0.))*wd), n = inversesqrt(1.+D*D); float k = 4.*s*(1.-s), lw = .00105*uMo[2].w, in1 = cov(-s0*wd)*cov((s0-1.)*wd);
  // the lower lip is only a patch of shade
  { float mid = (xl+xr)*.5, ly = lips(.5).y-.0046-.0010*step(.003, gap), hx = (p.x-mid)/(uMu.y*.50); c = mix(c, mix(c, uLip, .62*(1.-uLf)), band(p.y, ly-.0019*max(1.-hx*hx, 0.), ly+.0002)*step(abs(hx), 1.)); }
  { /* and a short stroke of shade under it, where the chin begins */ float mid = (xl+xr)*.5, ly = min(lips(.5).y, uMu.x)-mix(.0098, .0086, uLf); c = mix(c, uSof, (1.-.8*uAg.z)*.86*pen(p, vec2(mid-uMu.y*.40, ly), vec2(mid+uMu.y*.40, ly), .0011, -.0012)*(1.-smoothstep(.020, .034, gap))); }
  if(gap > .0012){ float inn = min((Y.x-p.y)*n.x, (p.y-Y.y)*n.y), a = cov(-inn)*in1; vec3 m = uMth; float te = uMo[2].x, H = Y.x-Y.y;
    if(uMo[2].y > .01){ float tx = (s-.5)/.40; m = mix(m, vec3(.50, .105, .085), cov((p.y-Y.y-uMo[2].y*gap*max(1.-tx*tx, 0.))*.8)); }
    if(te > .5){ vec3 tw = vec3(.94, .90, .84); float hU = te > 2.5 ? 1. : te > 1.5 ? .34 : .37; float top = Y.x-gap*hU*pow(max(k, 0.), .35); if(te > 2.5) m = grit(m, s, Y, p.y); else m = mix(m, tw, cov(top-p.y)); if(te > 1.5 && te < 2.5) m = mix(m, tw, cov(p.y-Y.y-gap*.17*pow(max(k, 0.), .5))*cov(p.y-uMu.x-uMo[1].y-gap*.27)); /* the lower row stops where the lip turns up */ }
    c = mix(c, m, a); c = mix(c, uLin, ln((p.y-Y.y)*n.y, lw*.62)*in1); }
  { float fl = uAg.z < .1 ? uLf : 0.; if(fl > .01){ float bw = max(1.-pow(abs(s-.5)*2., 2.2), 0.), cup = 1.-.42*exp(-pow((s-.5)/.10, 2.)); vec3 lc = mix(c, uLip, .92*fl); c = mix(c, lc, band(p.y, Y.x, Y.x+.0032*bw*cup)*in1); c = mix(c, lc, band(p.y, Y.y-mix(.0044, .0016, smoothstep(.002, .007, gap))*pow(bw, .8), Y.y)*in1); } }
  c = mix(c, uLin, ln((p.y-Y.x)*n.x, lw*(.50+.50*sqrt(max(k, 0.))))*in1);
  // what the corners do to the cheek
  float t = uMo[2].z; for(int j=0;j<2;j++){ float sg = j < 1 ? 1. : -1.; vec2 a = j < 1 ? vec2(xr, uMu.x+uMo[0].w) : vec2(xl, uMu.x+uMo[0].y); float up = j < 1 ? uMo[0].w : uMo[0].y; if(t > .01) c = mix(c, uLin, pen(p, a+vec2(sg*.0004, .0024), a+vec2(sg*.0014, -.0021), .0008*min(t*(up > max(uMo[0].w, uMo[0].y)-.0012 ? 1. : .55), 1.2), -sg*.0011)); if(t < -.01) c = mix(c, uLin, pen(p, a, a+vec2(sg*.0021, -.0030), -.0009*t, 0.));
    vec2 na = vec2(sg*(.0118+uMu.w), uMu.z+.0030), nb = vec2(a.x+sg*.0058, max(a.y, uMu.x-.002)-.0008); c = mix(c, uSof, pen(p, na, nb, .0010*max(uMk.z*mix(mix(.62, 0., uAg.z), 1.1, uAg.x), uAg.x*.9), -sg*.0024)); }
  return c;
}
${LIPS_DRAW}/** underside of the nose: one wedge of shade, crisp below, melting into the skin above, with two small nostrils in it */
vec3 drawNose(vec3 c, vec2 p, float prf){
  float ny = uMu.z, nx = uMu.w, kd = uAg.z, mn = (1.-uLf)*(1.-kd), W = (.0106+.0014*mn+nx)*(1.-.24*kd)*(1.+.30*prf); vec2 q = vec2(abs(p.x), p.y); float u = q.x/W, lo = ny-.0034*(1.-.3*kd)+.0050*pow(clamp(u, 0., 1.), 1.35), top = ny+.0060-.0044*u*u-.0010*mn; float w = smoothstep(-gA, gA, q.y-lo)*smoothstep(top+gA, top-gA-.0005, q.y)*smoothstep(gA, -gA, q.x-W); c = mix(c, mix(uSof, uLin, .16*(1.-kd)), w*mix(.96, .50, kd));
  c = mix(c, uLin, pen(q, vec2(.0024, ny-.0004), vec2(.0058+nx*.7, ny+.0014), .0012*(1.-.2*kd), -.0007)); c = mix(c, uSof, .9*pen(q, vec2(W-.0002, ny+.0014), vec2(W+.0004, ny+.0050), .0008*(1.-kd), -.0010));
  return c;
}
`;

/** Order of one expression: lids of side one (inner, outer, lower), lids of side two; brows (inner end, outer end, arch in thousandths, weight) twice; gaze across, up, size of the iris; mouth corners (x, y, x, y); upper lip, lower lip, squareness, lean; teeth, tongue, creases, line weight; furrow, under the eye, cheek line, forehead; jaw. */
const N = 34; type Row = number[]; type P3 = [number, number, number]; type P4 = [number, number, number, number];
interface Exp { l: P3; l2?: P3; b: P4; b2?: P4; g?: P3; /** mouth held shut: corners, lips */ m: [P4, P4]; mt?: P4; /** mouth open wide, and how far it is open at rest */ o?: [P4, P4]; ot?: P4; r?: number; k?: P4; jaw?: number }
const TA: P4 = [1, 0.42, 0, 1];
/** 0 none, 1 warm, 2 stern, 3 weary, 4 sad, 5 delighted, 6 startled, 7 wry, 8 asking, 9 laughing, 10 afraid, 11 set for a fight, 12 the shout, 13 gathering, 14 hit, 15 pleased with oneself, 16 thinking, 17 content with shut eyes. */
export const EX: Exp[] = [
  { l: [1, 1, 0.92], b: [0, 0, 0, 1], b2: [0.6, 0.6, 0.2, 1], m: [[-1, 0.2, 1.1, 0.9], [-0.5, -0.5, 1, 0]], o: [[-0.86, 0.4, 0.92, 0.6], [2, -8.6, 0.6, 0]], ot: TA },
  { l: [0.96, 0.92, 0.34], b: [4.6, 1.6, 2.6, 1], b2: [5.8, 2.0, 3, 1], m: [[-1.46, 4.4, 1.56, 5.6], [-5.0, -5.0, 0.8, 0.02]], mt: [0, 0, 1.1, 1.1], o: [[-1.1, 3.2, 1.34, 5.2], [-1.4, -12.6, 0.52, 0.04]], ot: [1, 0.46, 1, 1], k: [0, 0.15, 0.6, 0] },
  { l: [0.34, 0.90, 0.82], b: [-10.4, 2.6, -1.8, 1.4], b2: [-9.2, 1.8, -1.4, 1.36], g: [0, 0.05, 0.94], m: [[-1.06, -2.4, 0.98, -3.2], [2.6, 2.6, 0.9, -0.05]], mt: [0, 0, -1, 1.15], o: [[-1.02, -2.4, 1.0, -1.2], [2.6, -8.6, 0.5, 0.06]], ot: [1, 0.3, -0.7, 1.1], k: [1, 0, 0.35, 0] },
  { l: [0.44, 0.31, 0.84], l2: [0.50, 0.36, 0.84], b: [3.0, -4.6, -0.6, 0.95], b2: [4.2, -4.0, -0.4, 0.95], g: [0.1, -0.35, 0.95], m: [[-0.72, -0.6, 0.98, -1.8], [1, 1, 1, 0.1]], mt: [0, 0, -0.5, 1], o: [[-0.7, -0.4, 0.84, -1], [1.6, -6.4, 0.7, 0.05]], ot: [0, 0.3, 0, 1], k: [0, 1, 0.3, 0] },
  { l: [1.02, 0.58, 0.9], b: [9.8, -5.2, 0.4, 0.95], b2: [8.6, -4.6, 0.2, 0.95], g: [-0.16, -0.3, 1], m: [[-0.86, -2.4, 0.78, -1.6], [2, 2, 1, -0.08]], mt: [0, 0, -0.8, 1], o: [[-0.86, -2.6, 0.8, -1.8], [2.4, -6.8, 0.7, -0.05]], ot: [0, 0.35, -0.6, 1], k: [0.5, 0.2, 0, 0.7] },
  { l: [1.18, 1.12, 0.62], b: [6.6, 2.6, 3, 1], b2: [7.8, 3.2, 3.4, 1], g: [0, 0.05, 1], m: [[-1.4, 4.2, 1.5, 5.4], [-4.6, -4.6, 0.8, 0]], mt: [0, 0, 1, 1.05], o: [[-1.94, 5.4, 2.12, 7.6], [0, -14.0, 0.38, 0.03]], ot: [1, 0.18, 1, 1.1], r: 0.9, k: [0, 0, 0.6, 0], jaw: 0.46 },
  { l: [1.28, 1.18, 0.76], b: [8.4, 5.6, 4, 0.95], b2: [10.6, 6.6, 4.4, 0.95], g: [0, 0.34, 0.90], m: [[-0.5, -0.6, 0.62, -0.2], [1, -1.8, 0.7, 0]], o: [[-0.62, -0.8, 0.74, -0.4], [3.6, -10.6, 0.48, 0.02]], ot: [0, 0.3, 0, 1], r: 0.62, k: [0, 0, 0, 0.8], jaw: 0.6 },
  { l: [0.54, 0.58, 0.68], l2: [0.86, 0.84, 0.76], b: [-6.4, 0.4, -1.8, 1.16], b2: [8.8, 8.4, 5.0, 1.05], g: [0.50, 0.02, 0.98], m: [[-0.70, -1.8, 1.66, 8.4], [-1.6, -1.6, 0.8, 0.26]], mt: [0, 0, 1.3, 1.1], o: [[-0.66, 0, 1.44, 5.2], [0.2, -8.6, 0.6, 0.12]], ot: [1, 0.3, 1, 1], k: [0.35, 0, 0.35, 0] },
  { l: [0.88, 0.86, 0.88], l2: [1.06, 1.02, 0.92], b: [-2.2, 0.6, -0.6, 1.04], b2: [11.6, 8.6, 6.4, 1.04], g: [0, 0.08, 0.95], m: [[-0.62, -1.2, 0.96, 2.4], [0.2, 0.2, 1, 0.12]], o: [[-0.72, 0, 0.84, 1.2], [2, -8.4, 0.58, 0.05]], ot: TA, r: 0.2, k: [0, 0, 0, 0.5] },
  { l: [0.66, 0.58, -0.62], b: [5.4, 1.2, 3.4, 1], b2: [6.8, 1.8, 3.8, 1], m: [[-1.4, 4.6, 1.5, 5.6], [-4.8, -4.8, 0.8, 0]], mt: [0, 0, 1, 1.05], o: [[-2.08, 6.0, 2.24, 7.8], [1.6, -18.6, 0.34, 0.02]], ot: [1, 0.20, 1, 1.15], r: 1, k: [0, 0.7, 0.9, 0], jaw: 0.78 },
  { l: [1.22, 0.98, 0.72], b: [10.6, -2.6, 0.8, 1], b2: [12, -1.4, 1.2, 1], g: [0.05, 0.26, 0.84], m: [[-1.42, -3.0, 1.40, -4.4], [4.0, -8.2, 0.46, 0.06]], mt: [3, 0, -0.8, 1.1], o: [[-1.4, -3.0, 1.4, -4], [5.0, -11.6, 0.42, 0.05]], ot: [3, 0, -0.8, 1.1], k: [0.6, 0.3, 0.5, 1] },
  { l: [0.36, 0.98, 0.90], b: [-10.8, 3.4, -1.8, 1.42], b2: [-9.6, 2.8, -1.2, 1.36], g: [0, 0.02, 0.96], m: [[-1.04, -1.6, 1.12, 0.4], [0.8, 0.8, 1, 0.04]], mt: [0, 0, -0.7, 1.2], k: [1, 0, 0, 0] },
  { l: [0.20, 0.86, 0.66], b: [-12, 4.6, -2, 1.55], b2: [-11, 3.8, -1.6, 1.5], g: [0, 0.05, 0.9], m: [[-1.6, 1, 1.8, 2.8], [3.2, -15.6, 0.33, -0.05]], o: [[-1.66, 1.4, 1.9, 3.4], [3.8, -17.4, 0.31, -0.06]], ot: [2, 0.34, 1, 1.25], r: 1, k: [1.9, 0, 1.2, 0], jaw: 0.86 },
  { l: [0.04, 0.46, 0.30], b: [-13.2, 2.4, -2.6, 1.55], b2: [-12, 1.6, -2, 1.5], g: [0, 0.05, 0.92], m: [[-1.16, -3.4, 1.80, 3.6], [4.4, -7.8, 0.46, 0.22]], mt: [3, 0, 0.8, 1.2], k: [2.2, 0.7, 1.3, 0] },
  { l: [-0.30, 0.12, 0.10], l2: [0.42, 0.72, 0.56], b: [-9.6, 2.4, -1.4, 1.4], b2: [-6.8, 6.4, 1.2, 1.35], g: [-0.2, 0, 0.66], m: [[-1.62, 1.2, 1.34, -1.4], [3.2, -16.2, 0.36, 0.1]], mt: [2, 0.32, 0.8, 1.2], r: 0.7, k: [1.9, 0.6, 1.1, 0.4], jaw: 0.84 },
  { l: [0.36, 0.30, 0.44], l2: [0.40, 0.32, 0.46], b: [6.4, 6.6, 5.4, 0.95], b2: [8.2, 7.8, 6.2, 0.95], g: [0.1, -0.25, 0.98], m: [[-0.92, 5.2, 1.06, 6.4], [-5.2, -5.2, 0.62, 0.0]], mt: [0, 0, 1.3, 1.15], o: [[-1.06, 2, 1.4, 5], [-0.6, -9.4, 0.5, 0.06]], ot: [1, 0.35, 1, 1], k: [0, 0, 0.5, 0] },
  { l: [0.62, 0.68, 0.82], l2: [0.96, 0.92, 0.88], b: [-5.8, 0.4, -1.6, 1.14], b2: [10.6, 7.8, 5.4, 1.05], g: [-0.55, 0.5, 0.95], m: [[-1.12, 1, 0.52, -0.8], [0.6, 0.6, 1, -0.12]], mt: [0, 0, 0.6, 1], o: [[-0.9, 0.6, 0.62, 0], [1.6, -6.4, 0.6, -0.06]], ot: TA, k: [0.35, 0, 0, 0] },
  { l: [-0.44, -0.44, 0.46], b: [3.2, 0.6, 1.8, 1], b2: [3.8, 0.8, 2, 1], m: [[-1.06, 2.2, 1.24, 4], [-2.8, -2.8, 0.9, 0.05]], mt: [0, 0, 0.9, 1], k: [0, 0, 0.3, 0] },
  /* and three ways to wait for a blow beside the plain scowl: water composed, wind amused, fire with one side of the teeth bared */
  { l: [0.56, 0.66, 0.80], b: [-3.6, -1.2, -1.8, 1.18], b2: [-2.4, -0.8, -1.2, 1.16], g: [0, 0.02, 0.96], m: [[-0.98, -0.4, 1.0, -0.4], [0.4, 0.4, 1, 0]], mt: [0, 0, -0.4, 1.05], k: [0.2, 0, 0, 0] },
  { l: [0.62, 0.86, 0.62], l2: [0.98, 0.94, 0.70], b: [-7.4, 1.6, -1.6, 1.24], b2: [4.6, 6.0, 3.2, 1.1], g: [0, 0.03, 0.96], m: [[-0.74, -1.6, 1.62, 7.4], [-1.6, -1.6, 0.8, 0.22]], mt: [0, 0, 1.2, 1.1], k: [0.5, 0, 0.4, 0] },
  { l: [0.16, 0.74, 0.62], b: [-12.4, 3.2, -2.2, 1.5], b2: [-10.4, 3.4, -1.4, 1.44], g: [0, 0.03, 0.94], m: [[-0.86, -2.2, 1.66, 3.4], [2.4, -5.0, 0.44, 0.30]], mt: [3, 0, 0.6, 1.15], k: [1.8, 0, 0.9, 0] },
];
const lum = (h: number) => ((h >> 16) * 0.3 + (h >> 8 & 255) * 0.59 + (h & 255) * 0.11) / 255, th = (v: number) => v / 1000, clampf = (v: number) => Math.min(1, Math.max(0, v));
/** Writes expression `e` into `o`. `open` is how far the mouth is open, or -1 for the way the mood holds it; `flip` swaps the two sides, so not everybody lifts the same brow. */
function rowOf(e: Exp, o: Row, open: number, flip: boolean) {
  const l2 = e.l2 ?? e.l, b2 = e.b2 ?? e.b, A = flip ? l2 : e.l, B = flip ? e.l : l2, bA = flip ? b2 : e.b, bB = flip ? e.b : b2, g = e.g ?? [0, 0, 1], k = e.k ?? [0, 0, 0, 0]; for (let i = 0; i < 3; i++) { o[i] = A[i]; o[3 + i] = B[i]; o[6 + i] = th(bA[i]); o[10 + i] = th(bB[i]); o[14 + i] = g[i]; } o[9] = bA[3]; o[13] = bB[3]; if (flip) o[14] = -o[14];
  const h = open < 0 ? e.r ?? 0 : open, O = e.o ?? e.m, m = (j: number, i: number) => e.m[j][i] + (O[j][i] - e.m[j][i]) * h, mt = h > 0.28 && e.ot ? e.ot : e.mt ?? [0, 0, 0, 1]; o[17] = m(0, 0); o[18] = th(m(0, 1)); o[19] = m(0, 2); o[20] = th(m(0, 3)); if (flip) { const a = o[17], b = o[18]; o[17] = -o[19]; o[18] = o[20]; o[19] = -a; o[20] = b; }
  o[21] = th(m(1, 0)); o[22] = th(m(1, 1)); o[23] = m(1, 2); o[24] = m(1, 3) * (flip ? -1 : 1); for (let i = 0; i < 4; i++) { o[25 + i] = mt[i]; o[29 + i] = k[i]; } o[33] = h * (e.jaw ?? 0.42) * 0.42;
}
export interface FaceU { /** see hung.ts */ uThigh?: { value: THREE.Vector3 }; /** see tuck.ts */ uTuck?: { value: number }; /** see lap.ts */ uLap?: { value: number }; uEy: { value: THREE.Vector4 }; uEz: { value: THREE.Vector4 }; uBr: { value: THREE.Vector4 }; uMu: { value: THREE.Vector4 }; uAg: { value: THREE.Vector4 }; uLid: { value: THREE.Vector4[] }; uBw: { value: THREE.Vector4[] }; uMo: { value: THREE.Vector4[] }; uMk: { value: THREE.Vector4 }; uGz: { value: THREE.Vector3 }; uLf: { value: number }; uIris: { value: THREE.Color }; uBrC: { value: THREE.Color }; uLin: { value: THREE.Color }; uSof: { value: THREE.Color }; uMth: { value: THREE.Color }; uLip: { value: THREE.Color } }
/** The measures and colours of one person's face. */
export function faceSet(l: Required<Look>): FaceU & MimicU & LipsU {
  const F = faceOf(l), V = (a = 0, b = 0, c = 0, d = 0) => new THREE.Vector4(a, b, c, d), own = Math.sin(l.seed * 2.7), /** a grown man's eye is a narrow one with the brow pressed down on it */ man = (1 - l.fem) * (1 - F.kid), elder = l.age === 'elder', C = (h: number) => ({ value: new THREE.Color(h) });
  const yg = l.fem * (1 - F.old) /* a woman's features are a size larger, or they sit small in the middle of a wide face */, w = (1 + yg * 0.07) * (0.0166 + l.fem * 0.0012 + F.kid * 0.0018 - F.old * 0.0010 - man * 0.0008) * F.q.ew * 0.90 * (F.q.wd / 0.905) ** 0.5, H = (1 + yg * 0.09) * (0.0118 + l.fem * 0.0014 + F.kid * 0.0042 - F.old * 0.0024) * (1 + (F.q.eh - 1) * (1 - F.kid * 0.6)) * (1 + 0.09 * Math.sin(l.seed * 5.7)) * (1 - man * (0.35 - F.old * 0.12)), by = F.ey + H + 0.0062 - man * 0.0016 - F.kid * 0.001 + own * 0.0008 + F.q.by;
  return {
    ...mimicSet(F.cy, F.my, F.ny), ...lipsSet(), uEy: { value: V(F.ex + 0.0036 + F.kid * 0.0004 + Math.sin(l.seed * 3.1) * 0.0010, F.ey, w, H) }, uEz: { value: V(0.0012 + l.fem * 0.0008 + F.q.et, 0.0096 + F.kid * 0.0024 + l.fem * 0.0005 - F.old * 0.001 - man * 0.0017, 0.0036 + l.fem * 0.001 - F.old * 0.0008, l.fem > 0.5 ? 0.42 : -0.12) },
    uBr: { value: V(by, 0.0026 + l.brow * 0.0026 - l.fem * 0.0011 + man * 0.0004, 0.0040 + Math.sin(l.seed * 4.3) * 0.0016 + F.q.ba, -F.q.bt + (elder ? 0.0008 : -0.0012 + F.kid * 0.003 + l.fem * 0.0008 + own * 0.0022)) }, uMu: { value: V(F.my, (0.0160 + (1 - l.fem) * 0.0022 - F.kid * 0.0024) * (1 + (l.own ? 0 : 0.13) * Math.sin(l.seed * 1.3) + F.q.mw), F.ny, F.q.nw * 0.9) }, uAg: { value: V(elder ? 1 + F.q.mid * 0.45 /* and how deep an old face is lined */ : F.q.mid * 0.45, l.freckles ? 1 : 0, F.kid, (l.seed * 0.37) % 1) },
    uLid: { value: [V(1, 1, 0.9), V(1, 1, 0.9)] }, uBw: { value: [V(0, 0, 0, 1), V(0, 0, 0, 1)] }, uMo: { value: [V(-1, 0, 1, 0), V(0, 0, 1, 0), V(0, 0, 0, 1)] }, uMk: { value: V() }, uGz: { value: new THREE.Vector3(0, 0, 1) },
    uLf: { value: elder ? 0 : clampf(l.fem * 1.25 - 0.25 + F.q.lip) }, uIris: C(l.eye), uBrC: C(elder && l.hair > 0xaaaaaa ? mix(l.hair, 0x5a4a4c, 0.30 + 0.45 * clampf((lum(l.skin) - 0.52) / 0.12)) /* white brows only on a dark face: on a pale one they would not be seen, and brows do most of the talking */ : mix(l.hair, 0x120810, 0.45)), uLin: C(mix(l.skin, 0x1c080a, 0.9)), uSof: C(mix(l.skin, 0x4a1c14, 0.5)), uMth: C(mix(l.skin, 0x3a0c0e, 0.9)), uLip: C(mix(l.skin, mix(0x8a3420, 0xb03a3a, l.fem), 0.42 + l.fem * 0.24)),
  };
}
/** Named people have their resting mouth written down (`own` in cast.ts); the crowd's comes out of the hat. */
export function lipsOf(l: Required<Look>): [number, number, number] { const q = faceOf(l).q, s = l.seed; return q.mc || q.ms || q.mp ? [q.mc, q.ms, q.mp] : [1.3 * Math.sin(s * 2.3), 1.3 * Math.sin(s * 4.7), 1.5 * Math.sin(s * 1.9)]; }
/** What a face holds from one drawing to the next. */
/** Stage directions. A `~x ` in a spoken line sets the face from there on; a capital brings the camera in. The letters are the rows of EX, in order: none, warm, stern, weary, down, joy, oh, wry, question, laugh, fear, guard, shout, h, b, pleased, thinking, content. */
const DIRECT = 'nwsydjorqlfg!hbptc';
export interface Cue { at: number; mood: number; near: boolean }
export function direct(t: string): { text: string; cues: Cue[] } { const cues: Cue[] = []; let text = ''; for (const q of t.split(/(~[a-zA-Z!] )/)) { if (q.length === 3 && q[0] === '~') { const m = DIRECT.indexOf(q[1].toLowerCase()); if (m >= 0) cues.push({ at: text.length, mood: m, near: q[1] !== q[1].toLowerCase() }); } else text += q; } return { text, cues }; }
export interface FaceState { mouth: number; mood: number; talk: number; nod: number; lean: number; /** counts the lines spoken, so the hands do something new on each */ beat: number; /** filmed close: only hands that reach the face are used, or fingers poke in at the edge of the picture */ near?: boolean; /** how wide the mouth may open to each side: a beard leaves only so much room */ wide?: number; /** how the shut mouth rests: height of the corners, one over the other, the middle */ lips?: [number, number, number]; ex: Row; to: Row; /** a glance: across, up, seconds left */ ga: [number, number, number]; /** set by the review tools: shows one row of the table and nothing else */ fix?: [number, number] }
export const faceState = (mood: number): FaceState => { const r: Row = new Array(N).fill(0); rowOf(EX[0], r, -1, false); return { mouth: 0, mood, talk: 0, nod: 0, lean: 0, beat: 0, ex: r, to: r.slice(), ga: [0, 0, 1] }; };
const SAY = [0.55, 0.95, 0.12, 0.7, 0.3, 1, 0.45, 0.05, 0.8, 0.35];
/** One new drawing of the face. Returns how far the jaw hangs. */
export function drawFace(f: FaceState, u: FaceU & Partial<MimicU>, mood: number, tt: number, seed: number, dt: number, snap: boolean): number {
  const e = EX[mood] ?? EX[0], flip = (seed & 1) === 1, fx = f.fix, fight = mood >= 11 && mood <= 14 || mood >= 18; let h = -1; if (f.talk > 0 && !fight && !fx) h = SAY[Math.floor(tt * 8.5 + seed) % 10] * (0.75 + 0.35 * Math.sin(tt * 2.3 + seed)); if (fx) h = fx[1]; rowOf(e, f.to, h, flip && !fx); const t = f.to; if (f.lips && h < 0.28 && !fight && mood !== 6 && mood !== 10) { /* a shut mouth is nobody's straight stroke: each rests in its own way, most of all when the face says nothing */ const q = mood ? 0.45 : 1, [mc, ms, mp] = f.lips; t[18] += th(mc - ms) * q; t[20] += th(mc + ms) * q; t[21] += th(mp) * q; t[22] += th(mp) * q; } if (mood === 6) { /* nobody gasps quite like anybody else: a small round o, or a wide one that drops */ const v = Math.sin(seed * 3.3 + 1), w = 1.22 + 0.34 * v; t[17] *= w; t[19] *= w; t[22] *= 1.12 - 0.3 * Math.sin(seed * 5.1); } { /* small old eyes under a hanging lid, or a mouth behind a beard, say the same thing louder: brows and corners go further */ const ag = u.uAg.value, g = 1 + 0.5 * ag.x + 0.16 * (1 - u.uLf.value) * (1 - ag.z), c = f.wide ? 1.45 : 1 + 0.25 * ag.x; for (const i of [6, 7, 8, 10, 11, 12]) t[i] *= t[i] > 0 ? g : 1 + (g - 1) * 0.25; t[18] *= c; t[20] *= c; } if (f.wide) for (const [i, j] of [[17, 18], [19, 20]]) { const q = f.wide / Math.max(f.wide, Math.abs(t[i])); t[i] *= q; t[j] *= q * q; } if (f.wide && t[22] < -0.008) { t[22] = -0.008 + (t[22] + 0.008) * 0.58; t[33] *= 0.7; t[23] = Math.max(t[23], 0.66); t[26] = Math.max(t[26], 0.44); } /* a mouth in a beard opens a little, or it cuts a pit in it; it is round below, and the tongue stands higher, for the beard hides the lower lip */
  f.ga[2] -= dt; if (f.ga[2] <= 0) { const q = Math.sin(tt * 13.7 + seed * 7.1) * 0.5 + 0.5, r = Math.sin(tt * 7.3 + seed * 3.7); if (q < 0.55) { f.ga[0] = f.ga[1] = 0; f.ga[2] = 1.4 + 2.2 * Math.abs(r); } else { f.ga[0] = r > 0 ? 0.42 : -0.42; f.ga[1] = q > 0.86 ? 0.4 : -0.1; f.ga[2] = 0.45 + 0.5 * q; } }
  if (!fight && !fx) { t[14] += f.ga[0]; t[15] += f.ga[1]; if (f.talk > 0) { const p = Math.max(0, Math.sin(tt * 3.1 + seed)) ** 3 * 0.0022; t[6] += p; t[7] += p; t[10] += p; t[11] += p; } } // brows keep time with the words
  const bl = (tt * 0.29 + seed * 0.13) % 1; if (bl > 0.966 && t[0] > 0.1 && t[2] > 0 && !fx && !fight) { t[0] = t[1] = t[3] = t[4] = -0.42; t[2] = t[5] = 0.44; f.ex[0] = f.ex[1] = f.ex[3] = f.ex[4] = -0.42; f.ex[2] = f.ex[5] = 0.44; }
  const k = snap ? 1 : 0.62, x = f.ex; for (let i = 0; i < N; i++) x[i] = i >= 25 && i < 28 ? t[i] : x[i] + (t[i] - x[i]) * k;
  u.uLid.value[0].set(x[0], x[1], x[2], 0); u.uLid.value[1].set(x[3], x[4], x[5], 0); u.uBw.value[0].set(x[6], x[7], x[8], x[9]); u.uBw.value[1].set(x[10], x[11], x[12], x[13]); u.uGz.value.set(x[14], x[15], x[16]); u.uMo.value[0].set(x[17], x[18], x[19], x[20]); u.uMo.value[1].set(x[21], x[22], Math.max(0.3, x[23]), x[24]); u.uMo.value[2].set(x[25], x[26], x[27], x[28]); u.uMk.value.set(x[29], x[30], x[31], x[32]); if (u.uMimW) mimicOf(u as FaceU & MimicU, x, u.uLf.value * (1 - u.uAg.value.x), u.uAg.value.z); return x[33];
}
