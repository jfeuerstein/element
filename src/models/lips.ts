// The mouth of a sculpted head is cut into the mesh (tools/blender/cast/muzzle.py): two lip edges on one level line and a strip folded shut between them.
// The numbers that draw a mouth (`uMo`, face.ts) move those points, so line, colour, outline and form are one mouth from every side. Heads built in code
// have no such cut and keep the painted one. `aFold.x` is 1 + how far down the inside of the mouth a point lies, 0 everywhere else.
import * as THREE from 'three';
import type { Look } from './people';
export interface LipsU { /** 1 if the mouth is cut into the mesh; half its width at rest; how the face curves away from the middle at that height, x² and x⁴ */ uLp: { value: THREE.Vector4 }; /** height of the upper and of the lower lip; how far forward the corner of the eye by the nose lies, seen from the side */ uLq: { value: THREE.Vector3 }; /** the underside of the nose, as its rim and its foot run from the middle outwards (height, and more with the square of the way out); half its width, and one nostril: how far out; what kind of nose, 0 to 1 (`noseB`); how long a nostril is */ uNr: { value: THREE.Vector4 }; uNo: { value: THREE.Vector4 } }
export const lipsSet = (): LipsU => ({ uLp: { value: new THREE.Vector4() }, uLq: { value: new THREE.Vector3(0.004, 0.005, 0.06) }, uNr: { value: new THREE.Vector4() }, uNo: { value: new THREE.Vector4(1, 0, 0, 0) } });
/** Finds out whether this figure has a cut mouth and measures the face round it. `size`: how large the head is. */
export function lipsFit(u: LipsU & { uMu: { value: THREE.Vector4 }; uMimA: { value: THREE.Vector4 } }, geo: THREE.BufferGeometry, l: Required<Look>, size: number, lip: number, m?: number[]) {
  u.uMimA.value.x = size; const F = geo.attributes.aFace as THREE.BufferAttribute, G = geo.attributes.aFold as THREE.BufferAttribute, my = u.uMu.value.x; let cut = 0, w = 0, a = 0, b = 0, c = 0, d = 0, e = 0, f = 0, n = 0, g = 0, h = 0;
  for (let i = 0; i < F.count; i++) { const z = F.getZ(i) - 1; if (z < 0.02 || z > 0.2 || F.getW(i) < 1.5) continue; const x = F.getX(i); if (G.getX(i) > 0.9 && G.getW(i) > -0.5) { cut++; w = Math.max(w, Math.abs(x)); } if (Math.abs(F.getY(i) - my) > 0.007 || Math.abs(x) > 0.045) continue; /* least squares: z = c0 + c1 x² + c2 x⁴ */ const p = x * x * 1e3, q = p * p; n++; a += p; b += q; c += p * p; d += p * q; e += q * q; f += z; g += z * p; h += z * q; }
  if (cut < 20) return; const D = n * (c * e - d * d) - a * (a * e - d * b) + b * (a * d - c * b), c1 = (n * (g * e - d * h) - f * (a * e - d * b) + b * (a * h - g * b)) / D, c2 = (n * (c * h - g * d) - a * (a * h - g * b) + f * (a * d - c * b)) / D;
  u.uLp.value.set(1, w, -c1 * 1e3, -c2 * 1e6); if (m) { u.uNr.value.set(m[0], m[1], m[2], m[3]); { const r = Math.sin(l.seed * 7.13 + 1.7) * 43.7; u.uNo.value.set(m[4], m[5], r - Math.floor(r), m[7]); } } const kid = l.age === 'child' ? 1 : l.age === 'teen' ? 0.4 : 0, k = (1 - 0.22 * kid) * (1 + lip * 0.5); u.uLq.value.set((0.004 + 0.0004 * l.fem) * k, (0.0052 + 0.0006 * l.fem) * k, 0.0615 + 0.0042 * l.fem) /* the root of the nose lies at .074 on every head */;
}
/** Vertex shader. `q` is a point of the resting head; returns where the open or smiling mouth has moved it, in the space the bones work in, as an offset. */
export const LIPS_PARS = `uniform vec4 uLp;
float lipZ(float x){ x = min(abs(x), .052); x *= x; return -uLp.z*x-uLp.w*x*x; }
float lipX(float s){ float x = uMu.y*mix(uMo[0].x, uMo[0].z, s), a = abs(x); return sign(x)*(min(a, uLp.y)+max(a-uLp.y, 0.)*.84); }
const float LOWER = .82; /* the jaw itself carries the lower lip most of the way */
vec2 lipY(float s){ float b = mix(uMo[0].y, uMo[0].w, s), q = clamp(s+uMo[1].w*4.*s*(1.-s), 0., 1.), k = max(4.*q*(1.-q), 0.); return uMu.x+b+vec2(uMo[1].x*pow(k, .85-.35*(1.-smoothstep(.55, .95, .5*(uMo[0].z-uMo[0].x)))), uMo[1].y*LOWER*pow(k, uMo[1].z)); }
float jawW(vec3 p){ return (1.-smoothstep(uMu.x-.013, uMu.x-.0005, p.y))*smoothstep(.012, .048, p.z+abs(p.x)*.12)*smoothstep(uMimA.y-.05, uMimA.y-.012, p.y); }
float lipF(float d, float a, float b){ return pow(1.-clamp((d-a)/(b-a), 0., 1.), 1.3); }
vec3 lipAt(vec3 h, vec3 q, float w){ return (bindMatrixInverse*((getBoneMatrix(2.)*(1.-w)+getBoneMatrix(19.)*w)*(bindMatrix*vec4(position+(h-q)*uMimA.x, 1.)))).xyz; }
vec3 lipMove(vec3 q, float t){ float W = uLp.y, s = clamp(q.x/W*.5+.5, 0., 1.), x = lipX(s); vec2 Y = lipY(s); vec3 o = lipAt(q, q, jawW(q));
  if(t > -.5){ float z = q.z+lipZ(x)-lipZ(q.x); vec3 a = vec3(x, Y.x, z), b = vec3(x, Y.y, z); a = lipAt(a, q, jawW(a)); b = lipAt(b, q, jawW(b)); /* teeth stand close behind the lip, or a lip seen from the side is a beak over a pit; the hollow of the mouth is behind them */ float te = uMo[2].x, dp = min(length(a-b)*.60, uMimA.x*mix(.0125, .0036, step(.5, te)*max(step(2.5, te), 1.-smoothstep(.22, .50, t))))*smoothstep(0., .08, t)*(1.-smoothstep(.84, 1., t))*smoothstep(0., .10, min(s, 1.-s)); return mix(a, b, t)-normalize(mat3(getBoneMatrix(2.))*vec3(0., 0., 1.))*dp-o; }
  float v = q.y-uMu.x, u = abs(q.x)/W, ex = max(abs(q.x)-W, 0.); vec2 d = vec2(x, v > 0. ? Y.x : Y.y)-vec2(clamp(q.x, -W, W), uMu.x); d *= (v > 0. ? lipF(v, .0045, mix(.0150, .0270, smoothstep(.3, 1.2, u))) : lipF(-v, .0060, .0660))*lipF(ex, .002, .046);
  vec3 h = q+vec3(d, lipZ(q.x+d.x)-lipZ(q.x)); return lipAt(h, q, jawW(h))-o; }
`;
/** Fragment shader: the mouth in the coordinates of the mesh. `q` is where the point lies on the resting face, `t` how far down the inside, or negative. */
export const LIPS_DRAW = `uniform vec4 uLp, uNr, uNo; uniform vec3 uLq;
/** 1 for a grown woman of any age with a sculpted face: read off uLq.z, which lipsFit sets by it */
float woman(){ return step(.0638, uLq.z)*(1.-uAg.z); }
/** lower and upper edge of the shade under a nose, u of the way out to a wing: deepest in the middle, where it runs down to a soft point, then up and out to a thin hook round each wing. How pointed, how lifted and how full is a matter of the person (uNo.z). */
vec2 noseB(float u){ if(uDr.y > .5){ float v = min(u, 1.); return uMu.z+vec2(-.0056+.0100*pow(v, 1.7), .0022+.0026*v); } float r = uNo.z, D = uNr.x-uNr.z, v = min(u, 1.); vec2 a = vec2(uNr.z+uNr.w*v*v, uNr.x+uNr.y*v*v); float lo = max(uNr.z+D*mix(.34, .62, r)*pow(v, mix(1.7, 1.05, r)), mix(a.x, uNr.z, .4)), t = D*(mix(.66, .56, r)*pow(1.-v, mix(.9, 1.25, r))+mix(.20, .28, r)*exp(-pow((v-.76)/.17, 2.))*(1.-smoothstep(.86, 1., v))); return vec2(lo, lo+t); }
/** the underside of the nose, 0 to 1: one shape, the same in every light, that lies on the plane sculpted for it. f is the point of the face. */
float noseS(vec3 f){ if(uLp.x < .5) return 0.; float u = abs(f.x)/uNo.x, e = max(gA, .00012); vec2 b = noseB(u); return smoothstep(-e, e, f.y-b.x)*smoothstep(-e, e, b.y-f.y)*smoothstep(-e, e, (1.-u)*uNo.x); }
vec3 nostril(vec3 c, vec3 f){ if(f.z < 1.05 || abs(f.y-uNr.z) > .02) return c; float u = abs(f.x)/uNo.x, L = uNo.w, a = (abs(f.x)-uNo.y)/L, b = f.y-dot(noseB(u), vec2(.55, .45))-a*.0004, w = L*.25*pow(max(1.-a*a, 0.), .7)*(1.-.35*a); return mix(c, mix(uLin, uSof, .22), cov(abs(b)-w)*step(abs(a), 1.)); }
vec3 drawLips(vec3 c, vec2 q, float t, vec2 sd){ float W = uLp.y, u = q.x/W, s = clamp(u*.5+.5, 0., 1.), lw = mix(.00100, .00092, uDr.y)*uMo[2].w, k = max(4.*s*(1.-s), 0.); vec2 Y = lips(s); float H = max(Y.x-Y.y, 0.), gap = uMo[1].x-uMo[1].y;
  if(t > -.5){ float y = mix(Y.x, Y.y, t), g0 = gA; gA = max(length(vec2(dFdx(y), dFdy(y)))*1.1, .00006); vec3 m = mix(uLin, uMth, smoothstep(.0012, .0030, gap)); float te = uMo[2].x*step(.0014, gap); { float xn = uMu.y*(sd.x > 0. ? uMo[0].z : uMo[0].x); te *= 1.-step(.82, abs(sd.x))*step(uLp.z*xn*xn, .0080); } /* a small mouth seen from the side shows no teeth: they come out as one fang */
    if(uMo[2].y > .01 && gap > .0014){ float tx = (s-.5)/.40; m = mix(m, vec3(.50, .105, .085), cov((y-Y.y-uMo[2].y*gap*max(1.-tx*tx, 0.))*.8)); }
    if(te > .5){ vec3 tw = vec3(.94, .90, .84); float hU = te > 2.5 ? 1. : te > 1.5 ? .22 : mix(.40, .26, smoothstep(.006, .014, gap)), top = Y.x-gap*hU*pow(k, .35); if(te > 2.5) m = grit(m, s, Y, y); else m = mix(m, tw, cov(top-y)); if(te > 1.5 && te < 2.5) m = mix(m, tw, cov(y-Y.y-gap*.11*pow(k, .5))*cov(y-uMu.x-uMo[1].y-gap*.27)); }
    m = mix(m, uLin, max(cov(Y.x-y-lw*.7), cov(y-Y.y-lw*.45))); gA = g0; /* from the side its front edge stands against the sky and is closed with a line, like every other edge of the figure */ float xs = q.x*sd.x*uLp.z*2.+sd.y; return mix(m, uLin, step(.3, abs(sd.x))*cov(xs*xs/(4.*uLp.z*abs(sd.x))-.0008)); }
  float v = q.y-uMu.x, a = max(1.-pow(abs(u), 2.4), 0.), hu = uLq.x*(1.-.22*exp(-u*u*59.))*a, hl = uLq.y*a, fl = uAg.z < .1 ? uLf : 0., on = cov((abs(u)-1.)*W); bool ms = uDr.y > .5; if(ms){ float au = abs(u); hu = .0054*max(1.-pow(au/.86, 1.7), 0.)*(1.-.40*exp(-u*u*50.)); hl = .0080*max(1.-pow(au/.84, 2.4), 0.); }
  fl *= 1.-smoothstep(.0010, .0032, gap); /* an open mouth is its dark shape and a line round it: paint below it is dragged down with the chin */
  if(fl > .01){ c = mix(c, mix(c, uLip*.80, (ms ? .30 : .92)*fl), band(v, 0., hu)*on); c = mix(c, mix(c, uLip, (ms ? .42 : .88)*fl), band(v, -hl, 0.)*on); }
  if(ms){ /* on a model sheet the lower lip ends in a stroke, and a scrap of shade hangs under it */ vec2 e = vec2(q.x/.0100, (v+.0092)/.0044); c = mix(c, mix(uSof, uLin, .5), .85*pen(vec2(q.x, v), vec2(-.0070, -.0086), vec2(.0070, -.0086), .00080, -.0010)); } else
  /* one short shade in the dip under the lower lip, and that is all there is below a mouth */ c = mix(c, uSof, (1.-.7*uAg.z)*.80*pen(vec2(q.x, v), vec2(-W*.40, -uLq.y-.0020), vec2(W*.40, -uLq.y-.0020), .0012, -.0010));
  return mix(c, uLin, cov(abs(v)-lw*(.28+.72*sqrt(k))*(1.+1.4*smoothstep(.86, .98, abs(sd.x))*step(.0014, gap)))*on);
}
`;
