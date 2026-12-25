import * as THREE from 'three';
import { HALF, LAKES } from '../world/layout';
import type { Terrain } from '../world/terrain';
import { INK_PARS, U } from './ink';

const frag = `varying vec3 vWP; varying float vFlow; uniform sampler2D uHeight; uniform vec3 uMe,uSkyTop,uSkyMid,uSkyLow; ${INK_PARS}
float land(vec2 q){ return max(abs(q.x),abs(q.y))>${HALF}. ? -12. : texture2D(uHeight, q/${(HALF * 2).toFixed(1)}+.5).r; }
/** Everything on the water is a shape with an edge: one pixel soft, at any distance. */
float cut(float e, float x){ float w = clamp(fwidth(x)*.8, .0015, .12); return smoothstep(e-w, e+w, x); }
/** How far off the line e = 0 is, in metres on the water, whatever the bed does under it: a line drawn with this has one width everywhere. */
float off0(float e, vec2 p){ vec2 a = dFdx(p), b = dFdy(p); float D = a.x*b.y-a.y*b.x, ex = dFdx(e), ey = dFdy(e); vec2 g = abs(D) > 1e-9 ? vec2(ex*b.y-ey*a.y, ey*a.x-ex*b.x)/D : vec2(1.,0.); return abs(e)/clamp(length(g), .04, 6.); }
void main(){
  vec2 p = vWP.xz; vec4 H = max(abs(p.x),abs(p.y))>${HALF}. ? vec4(-12.,0.,0.,1.) : texture2D(uHeight, p/${(HALF * 2).toFixed(1)}+.5);
  float dep = vWP.y - H.r; if(dep < -.02) discard;
  float t = uTime, still = 1.-step(.5,abs(vFlow)); vec2 fl = vec2(0.,1.)*vFlow; vec3 V = normalize(uCam-vWP); float dist = distance(uCam,vWP), up = max(uCam.y-vWP.y, .7);
  float n1 = texture2D(uNoise, p/31. + vec2(t*.011, t*.007) - fl*t*.05).r, n2 = texture2D(uNoise, p/9.3 - vec2(t*.021,-t*.013) - fl*t*.12).r;
  // the swell. Its shapes keep one size on the page: further off they are drawn larger in the world, or they would shrink to a grey shimmer. The eye's low angle flattens them into level strokes, long and thin towards the horizon
  float S = log2(max(1.5, .062*pow(dist,1.42)/pow(up,.42))), k = floor(S), f = S-k, s0 = exp2(-k)*.25; vec2 st = vec2(.80,1.15), u0 = p*st*s0, u1 = p*st*s0*.5+.37, dr = vec2(t*.0060,t*.0038); float nm = 1./sqrt(f*f+(1.-f)*(1.-f));
  float a = .5+(mix(texture2DLodEXT(uNoise, u0+dr, 2.2).r, texture2DLodEXT(uNoise, u1+dr, 2.2).r, f)-.5)*nm, b = .5+(mix(texture2DLodEXT(uNoise, u0*vec2(.92,1.55)-dr*1.7+.11, 2.).r, texture2DLodEXT(uNoise, u1*vec2(.92,1.55)-dr*1.7+.11, 2.).r, f)-.5)*nm; if(still < .5){ a = n2; b = n1; }
  float fr = pow(1.-max(V.y,0.), 4.), pond = step(.05,vFlow)*still, calm = max(uNight, pond*.45), lum = dot(uSunCol,vec3(.33))*(1.-uNight*.82), dusk = clamp((uSkyLow.r-uSkyLow.b)*2.,0.,1.)*(1.-uNight);
  vec3 deep = mix(uFogCol, mix(uSkyMid, uSkyTop, .72)*vec3(.45,.53,.90), dusk); /* what it goes to far off. In the evening that is violet-blue and darker than the sky it stands against: a blue sea let go into orange haze is brown */
  // three flat blues by depth, their borders drawn by the swell
  float db = dep+(a-.5)*2.4+(n1-.5)*.8; vec3 day = mix(vec3(.27,.60,.56), vec3(.10,.42,.49), cut(.95,db)); day = mix(day, vec3(.045,.26,.38), cut(3.1,db)); day = mix(day, vec3(.07,.33,.43), .45*uNight); day *= mix(vec3(1.), uSunCol, .35)*(.35+.75*lum);
  // and on each of them the hollow of a wave one step darker, its back one step lighter
  day *= mix(vec3(1.), vec3(.74,.84,.90), cut(.60,a)*(1.-.45*calm)); day = mix(day, day*1.16+vec3(.012,.030,.030)*(.3+.7*lum), cut(.62,1.-a)*(1.-.5*calm));
  // the sky lies on it in flat steps, more of it the flatter one looks. It is never brighter than the sky itself
  vec3 far = mix(mix(uSkyLow, uSkyMid, .45), uSkyMid*.80, dusk*smoothstep(50.,220.,dist)), over = mix(uSkyMid, uSkyTop, .35); float g = fr+(a-.5)*.42; vec3 sky = mix(over, far, cut(.52,g))*(1.-.26*pond*dusk); vec3 col = mix(day, sky*.94, .07+.17*cut(.26,g)+.20*cut(.52,g)*(1.-.75*dusk*(1.-cut(.50,b)))+(.16+.24*dusk*cut(.56,b) /* a low sun lies all over it, in strokes: laid on whole it is a sheet of sand between the green and the violet */)*cut(.80,g));
  // banks and hills stand on their heads in it, broken by the same swell
  float cb = cut(.60,b); if(still > .5){ vec3 rd = normalize(vec3(-V.x, max(V.y,.012), -V.z)); float hit = 0., s = 6., wob = (a-.5)*9.; for(int i=0;i<7;i++){ vec2 q = p+(rd.xz+vec2(-rd.z,rd.x)*(a-.5)*.45)*s /* pulled sideways too, or it ends in an upright edge */; float hq = land(q), tp = hq+(hq > vWP.y+.8 ? 5. : 0.)-(vWP.y+rd.y*s+wob*min(1.,s*.02)); if(tp > 0.){ hit = 1.; break; } s *= 1.75; } if(hit > .5){ vec3 bank = mix(vec3(.105,.150,.085), vec3(.18,.17,.125), smoothstep(40.,160.,s))*(.35+.75*lum)*mix(vec3(1.),uSunCol,.3); bank = mix(bank, deep*.62, .75*dusk); col = mix(col, mix(bank, uFogCol, clamp(1.-exp(-pow(s*uFog*1.4,1.9)),0.,.8)), (.30+.22*fr)*(1.-cb)); } }
  // strokes of light: few and wide close by, long hairs far away, and more of them on the way to the sun or the moon
  { vec2 sd = normalize(uSunDir.xz+1e-4); float path = smoothstep(.955,.998,dot(normalize(-V.xz),sd))*(1.-smoothstep(.25,.75,uSunDir.y))*still, day1 = 1.-calm; float e = .735-.02*fr+.05*calm+(.085+.02*pond)*smoothstep(.10,.55,V.y)-(n1-.5)*.20 /* they gather in patches */-path*mix(.17,.13,calm); float gl = cut(e, b)*still*(1.-smoothstep(500.,900.,dist)*.6);
    vec3 sun = uSunCol/max(max(uSunCol.r,uSunCol.g),.01), lit = mix(mix(far, uSkyLow*mix(vec3(1.), sun, .35), .6+.4*path), vec3(.86,.93,.93), .42*day1*smoothstep(.15,.5,uSunDir.y))*(1.-(.26+.14*pond)*dusk); col = mix(col, lit, gl*mix(.50+.25*fr, .86, path)*(1.-.45*calm*(1.-path))); }
  { float hz = log2(max(dist,1.)/38.)*.95+(a-.5)*1.6+(n1-.5)*1.3, dk = dusk*still*(1.-.45*pond); col = mix(col, mix(mix(day, deep, .60), far*.84, .62*cut(.68,b)), dk*.90*cut(0.,hz)); /* the first step keeps the colour of the sea and lays the evening on it in strokes: the two stirred together are a strip of mauve dust */ col = mix(col, deep*vec3(.84,.96,1.16)*mix(1., 1.26, cut(.60,b))*mix(1., .86, cut(.60,a)), dk*.97*cut(1.,hz)); } // and in the evening the far sea is a violet band, in two steps, with a few strokes in it
  // the shore. How far off the edge is comes from the depth and the slope of the bed, so a line is as wide on a flat beach as on a steep bank
  float ds = dep/max(length(H.gb)/max(H.a,.2), .045), n3 = texture2D(uNoise, p/3.7+vec2(-t*.016,t*.012)).r, br = sin(t*.55+n1*11.)*.5+.5, thin = dist*.0011;
  col = mix(col, col*vec3(.62,.72,.78), 1.-cut(1.05+.5*n2, ds));
  /* the edge of a wave that has run up: a white line no wider than a hand is long, torn open in places, a thinner one that lags behind it, and a wash of paler water between it and the sand. A white sheet as wide as the wave ran is a piece of paper */
  float run = .22+.40*br+(n3-.5)*.55+(n2-.5)*.5, e1 = off0(ds-run, p), n4 = texture2D(uNoise, p/1.3+vec2(t*.010,-t*.013)).r; col = mix(col, col*1.12+vec3(.035,.045,.042)*(.35+.65*lum), .75*(1.-cut(0., ds-run)));
  float foam = (1.-cut(.020+.075*smoothstep(.35,.62,n4)+thin, e1))*cut(.41,n3+.16*br); foam = max(foam, (1.-cut(.012+.020*n4+thin*.6, off0(ds-run*.45, p)))*cut(.54,n4)); foam = max(foam, (1.-cut(.030+thin, off0(ds-1.0-1.5*br-(n2-.5)*1.6, p)))*cut(.50,n3)*(1.-smoothstep(70.,150.,dist))); foam = max(foam, .7*(1.-cut(.022+thin, off0(ds-3.1-1.2*br-(n1-.5)*3., p)))*cut(.56,n2)*(1.-smoothstep(40.,90.,dist))); foam *= still;
  { /* round whoever wades or swims: a line that breaks and gives, and a wider one going out from it */ float in1 = vWP.y-uMe.y, me = distance(p,uMe.xz); if(me < 3. && in1 > .12 && in1 < 2.2){ float R0 = mix(.36,.62,smoothstep(.7,1.2,in1)), pu = fract(t*.42), wv = (n3-.5)*.42; foam = max(foam, (1.-cut(.030,abs(me-R0-wv)))*cut(.43,n3+.10*sin(t*1.7))); foam = max(foam, .8*(1.-pu)*(1.-cut(.026*(1.-pu)+.006,abs(me-R0-.15-1.35*pu-wv*1.6)))*cut(.47,n2)); } }
  if(still < .5) foam = clamp((smoothstep(.2,.0,dep+(n2-.5)*.35)+cut(.60,n2)*.5)*smoothstep(.3,.5,n3+.12), 0., 1.);
  col = mix(col, min(vec3(.90,.95,.92)*(.40+.52*lum), mix(max(uSkyLow,uSkyMid)*1.04+.03, vec3(.115,.175,.225), uNight))*mix(vec3(1.), uSunCol, .3*(1.-uNight)), foam*.92);
  // ink reading
  float rv = revealAt(p); f = 1.-exp(-pow(dist*uFog*1.4,1.9));
  float iw = smoothstep(.05,.0,abs(fract(p.y*.11+p.x*.013+n1*1.5-t*.03)-.5))*smoothstep(.48,.6,n2);
  float bnd = smoothstep(.09,.0,abs(fract(dep*.55-t*.08+n1*.4)-.5))*smoothstep(3.4,.6,dep);
  vec3 pap = uPaper*mix(vec3(1.), vec3(.13,.19,.46), sqrt(uNight))*mix(vec3(1.), vec3(.95,.58,.60), uLow*(1.-uNight)); vec3 ink = mix(pap*.95, uInk*mix(1., .5, uNight), .10+.12*smoothstep(0.,7.,dep)+iw*.42*(1.-f)+bnd*.34*(1.-f)); ink = mix(ink, pap*(1.+.15*uNight), clamp(f*1.1,0.,.92));
  col = mix(col, deep, clamp(f*.95,0.,.9));
  float edge = rv*(1.-rv)*4.; vec3 o = mix(ink, col*(1.-edge*.35), rv);
  float rim = smoothstep(${(HALF - 74).toFixed(1)}, ${(HALF - 6).toFixed(1)}, max(abs(p.x),abs(p.y))+(n1-.5)*46.); o = mix(o, mix(pap, deep, smoothstep(30.,230.,dist)*rv), rim);
  o = mix(o, vec3(dot(o,vec3(.35,.5,.15)))*vec3(1.16,.98,.74), uSepia);
  float al = max(mix(mix(.58,.84,cut(.30,dep+(a-.5)*.5)), 1., max(cut(1.0,dep+(a-.5)*1.2), rim)), foam); gl_FragColor = vec4(o, al);
}`;
const vert = `varying vec3 vWP; varying float vFlow; attribute float flow; uniform float uTime; void main(){ vec4 w = modelMatrix*vec4(position,1.); vFlow = flow; if(flow<.5) w.y += .05*sin(w.x*.21+uTime*.9)+.05*sin(w.z*.17-uTime*.7); vWP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;

export class Water {
  sea: THREE.Mesh; group = new THREE.Group(); mat: THREE.ShaderMaterial;
  /** While a burst stands behind somebody the water is painted before both: it is see-through and comes last otherwise, and went straight across the burst in a pale band. */
  under(b: boolean) { if (b === !this.mat.transparent) return; this.mat.transparent = !b; for (const m of this.group.children) m.renderOrder = b ? 0.3 : 2; }
  constructor(t: Terrain) {
    this.mat = new THREE.ShaderMaterial({ transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.ConstantAlphaFactor, blendAlpha: 0.8, uniforms: { ...U, uForce: { value: 0 }, uMe: { value: new THREE.Vector3(0, -99, 0) } } as any, vertexShader: vert, fragmentShader: frag });
    const mk = (g: THREE.BufferGeometry, flow: number) => { g.setAttribute('flow', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(flow), 1)); const m = new THREE.Mesh(g, this.mat); m.renderOrder = 2; return m; };
    const g = new THREE.PlaneGeometry(HALF * 3, HALF * 3, 90, 90); g.rotateX(-Math.PI / 2); this.sea = mk(g, 0); this.sea.frustumCulled = false; this.group.add(this.sea);
    for (const L of LAKES) { const d = new THREE.CircleGeometry(L.r + 18, 48); d.rotateX(-Math.PI / 2); const m = mk(d, 0.1 /* a pond: calmer than the sea */); m.position.set(L.x, L.level, L.z); this.group.add(m); }
    // upper river ribbon, including the falls
    const r = t.rivers.find(q => q.id === 'upper')!, pos: number[] = [], ix: number[] = [];
    r.pts.forEach((p, i) => { const a = r.pts[Math.max(0, i - 1)], b = r.pts[Math.min(r.pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), w = p[3] + 3; for (const s of [-1, 0, 1]) pos.push(p[0] - (dz / l) * w * s, p[2], p[1] + (dx / l) * w * s); if (i) { const k = i * 3; for (const o of [0, 1]) ix.push(k + o, k + o + 1, k - 3 + o, k - 3 + o, k + o + 1, k - 2 + o); } });
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setIndex(ix.reverse()); this.group.add(mk(rg, 1));
  }
  update(level: number, me?: { x: number; y: number; z: number }) { this.sea.position.y = level; U.uTide.value = level; me && (this.mat.uniforms.uMe.value as THREE.Vector3).set(me.x, me.y, me.z); }
}
