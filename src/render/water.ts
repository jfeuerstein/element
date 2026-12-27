import * as THREE from 'three';
import { smooth } from '../core/math';
import { O, RIM, Spot, Spots } from '../core/origin';
import { HALF, LAKES } from '../world/layout';
import { RIVER_STONES } from '../world/river';
import type { Terrain } from '../world/terrain';
import { INK_PARS, U } from './ink';

const frag = `varying vec3 vWP; varying float vFlow; varying vec4 vLie, vDye; uniform sampler2D uHeight; uniform vec3 uStones[STONES]; uniform vec3 uMe,uSkyTop,uSkyMid,uSkyLow,uDip,uDipR; ${INK_PARS}
/** height, slope and evenness of the ground; beyond the picture of it there is only sea */
vec4 bed(vec2 q){ return known(q) ? lieAt(uHeight, q) : vec4(-12.,0.,0.,1.); }
float land(vec2 q){ return bed(q).r; }
/** Everything on the water is a shape with an edge: one pixel soft, at any distance. */
float cut(float e, float x){ float w = clamp(fwidth(x)*.8, .0015, .12); return smoothstep(e-w, e+w, x); }
/** How far off the line e = 0 is, in metres on the water, whatever the bed does under it: a line drawn with this has one width everywhere. */
float off0(float e, vec2 p){ vec2 a = dFdx(p), b = dFdy(p); float D = a.x*b.y-a.y*b.x, ex = dFdx(e), ey = dFdy(e); vec2 g = abs(D) > 1e-9 ? vec2(ex*b.y-ey*a.y, ey*a.x-ex*b.x)/D : vec2(1.,0.); return abs(e)/clamp(length(g), .04, 6.); }
void main(){
  vec2 p = vWP.xz; if(uDipR.z > 0. && vFlow < .01 && distance(p, uDip.xz) < uDipR.y+.6) discard; vec4 H = bed(p);
  float dep = vWP.y - H.r; if(dep < -.02) discard; if(vFlow > .97) dep = min(dep, 2.8);
  float t = uTime, river = step(.5,vFlow), run1 = smoothstep(.55,.97,vFlow), still = 1.-run1; /* at its mouth a river becomes the sea by degrees: one drawing runs over into the other */ vec3 V = normalize(uCam-vWP); float dist = distance(uCam,vWP), up = max(uCam.y-vWP.y, .7);
  float n1 = texture2D(uNoise, laid(p,31.) + vec2(t*.011, t*.007)).r, n2 = texture2D(uNoise, laid(p,9.3) - vec2(t*.021,-t*.013)).r;
  /* a river has a way it runs: its patches are drawn out along it, and go with it */ if(river > .5){ n1 = mix(n1, texture2D(uNoise, vec2(vLie.x/15.+.3, (vLie.y-t*1.1)/74.)).r, run1); n2 = mix(n2, texture2D(uNoise, vec2(vLie.x/5.6+(n1-.5)*.5, (vLie.y-t*1.7)/33.)).r, run1); }
  // the swell. Its shapes keep one size on the page: further off they are drawn larger in the world, or they would shrink to a grey shimmer. The eye's low angle flattens them into level strokes, long and thin towards the horizon
  float S = log2(max(1.5, .062*pow(dist,1.42)/pow(up,.42))), k = floor(S), f = S-k, s0 = exp2(-k)*.25; vec2 st = vec2(.80,1.15), u0 = p*st*s0, u1 = p*st*s0*.5+.37, o0 = uOrg*st*s0, w3 = vec2(.92,1.55), dr = vec2(t*.0060,t*.0038); float nm = 1./sqrt(f*f+(1.-f)*(1.-f));
  float a = .5+(mix(texture2DLodEXT(uNoise, u0+fract(o0)+dr, 2.2).r, texture2DLodEXT(uNoise, u1+fract(o0*.5)+dr, 2.2).r, f)-.5)*nm, b = .5+(mix(texture2DLodEXT(uNoise, u0*w3+fract(o0*w3)-dr*1.7+.11, 2.).r, texture2DLodEXT(uNoise, u1*w3+fract(o0*.5*w3)-dr*1.7+.11, 2.).r, f)-.5)*nm; if(river > .5){ a = mix(a, n2, run1); b = mix(b, n1, run1); }
  float fr = pow(1.-max(V.y,0.), 4.), pond = step(.05,vFlow)*(1.-river), calm = max(uNight, pond*.45), lum = dot(uSunCol,vec3(.33))*(1.-uNight*.82), dusk = clamp((uSkyLow.r-uSkyLow.b)*2.,0.,1.)*(1.-uNight);
  vec3 deep = mix(uFogCol, mix(uSkyMid, uSkyTop, .72)*vec3(.54,.62,.70), dusk*(.55+.45*smoothstep(.45, 1., dusk)) /* in the afternoon it is still the quiet blue of the day, and the violet comes with the red */*(1.-.72*step(700., uSpan.z)*smoothstep(500., 1700., dist) /* behind new land it lies farther off than any sea of the delta, and there the haze has it again */)*(1.-.92*smoothstep(35., 95., uCam.y-vWP.y)*smoothstep(260., 900., dist)) /* from a height one looks at its edge through the mist that lies on it */); /* what it goes to far off. In the evening that is violet-blue and darker than the sky it stands against: a blue sea let go into orange haze is brown */
  // three flat blues by depth, their borders drawn by the swell
  float db = dep*(1.+.9*run1)+((a-.5)*2.4+(n1-.5)*.8)*(1.-.45*run1); vec3 day = mix(mix(vec3(.27,.60,.56), vec3(.17,.51,.53), run1) /* paler, it reads as foam in a river */, vec3(.10,.42,.49), cut(.95,db)); day = mix(day, vec3(.045,.26,.38), cut(3.1,db)); day = mix(day, vec3(.07,.33,.43), .45*uNight); /* where dyers work the water has the colour of the day, in the same three depths */ day = mix(day, vDye.rgb*(1.18-.30*cut(.95,db)-.28*cut(3.1,db)), max(vDye.a-1., 0.)); day *= mix(vec3(1.), uSunCol, .35)*(.35+.75*lum);
  // and on each of them the hollow of a wave one step darker, its back one step lighter
  day *= mix(vec3(1.), vec3(.74,.84,.90), cut(.60,a)*(1.-.45*calm)); day = mix(day, day*1.16+vec3(.012,.030,.030)*(.3+.7*lum), cut(.62,1.-a)*(1.-.5*calm)*(1.-.6*run1));
  // the sky lies on it in flat steps, more of it the flatter one looks. It is never brighter than the sky itself
  vec3 far = mix(mix(uSkyLow, uSkyMid, .45), uSkyMid*.80, dusk*smoothstep(50.,220.,dist)), over = mix(uSkyMid, uSkyTop, .35); float g = fr+(a-.5)*.42; vec3 sky = mix(over, far, cut(.52,g))*(1.-.26*pond*dusk); vec3 col = mix(day, sky*.94, (1.-.86*run1 /* what runs is broken up and mirrors less: the sky lay on it in patches, like marble */)*(.07+.17*cut(.26,g)+.20*cut(.52,g)*(1.-.75*dusk*(1.-cut(.50,b)))+(.16+.24*dusk*cut(.56,b) /* a low sun lies all over it, in strokes: laid on whole it is a sheet of sand between the green and the violet */)*cut(.80,g)));
  // banks and hills stand on their heads in it, broken by the same swell
  float cb = cut(.60,b); if(still > .5){ vec3 rd = normalize(vec3(-V.x, max(V.y,.012), -V.z)); float hit = 0., s = 6., wob = (a-.5)*9.; for(int i=0;i<7;i++){ vec2 q = p+(rd.xz+vec2(-rd.z,rd.x)*(a-.5)*.45)*s /* pulled sideways too, or it ends in an upright edge */; float hq = land(q), tp = hq+(hq > vWP.y+.8 ? 5. : 0.)-(vWP.y+rd.y*s+wob*min(1.,s*.02)); if(tp > 0.){ hit = 1.; break; } s *= 1.75; } if(hit > .5){ vec3 bank = mix(vec3(.105,.150,.085), vec3(.18,.17,.125), smoothstep(40.,160.,s))*(.35+.75*lum)*mix(vec3(1.),uSunCol,.3); bank = mix(bank, deep*.62, .75*dusk); col = mix(col, mix(bank, uFogCol, clamp(1.-exp(-pow(s*uFog*1.4,1.9)),0.,.8)), (.30+.22*fr)*(1.-cb)); } }
  // strokes of light: few and wide close by, long hairs far away, and more of them on the way to the sun or the moon
  { vec2 sd = normalize(uSunDir.xz+1e-4); float path = smoothstep(.955,.998,dot(normalize(-V.xz),sd))*(1.-smoothstep(.25,.75,uSunDir.y))*still, day1 = 1.-calm; float e = .735-.02*fr+.05*calm+(.085+.02*pond)*smoothstep(.10,.55,V.y)-(n1-.5)*.20 /* they gather in patches */-path*mix(.17,.13,calm); float gl = cut(e, b)*still*(1.-smoothstep(500.,900.,dist)*.6);
    vec3 sun = uSunCol/max(max(uSunCol.r,uSunCol.g),.01), lit = mix(mix(far, uSkyLow*mix(vec3(1.), sun, .35), .6+.4*path), vec3(.86,.93,.93), .42*day1*smoothstep(.15,.5,uSunDir.y))*(1.-(.26+.14*pond)*dusk); col = mix(col, lit, gl*mix(.50+.25*fr, .86, path)*(1.-.45*calm*(1.-path))); }
  { float hz = log2(max(dist,1.)/38.)*.95+(a-.5)*1.6+(n1-.5)*1.3, dk = dusk*still*(1.-.45*pond); col = mix(col, mix(mix(day, deep, .60), far*.84, .62*cut(.68,b)), dk*.90*cut(0.,hz)); /* the first step keeps the colour of the sea and lays the evening on it in strokes: the two stirred together are a strip of mauve dust */ col = mix(col, deep*vec3(.84,.96,1.16)*mix(1., 1.26, cut(.60,b))*mix(1., .86, cut(.60,a)), dk*.97*cut(1.,hz)); } // and in the evening the far sea is a violet band, in two steps, with a few strokes in it
  // the shore. How far off the edge is comes from the depth and the slope of the bed, so a line is as wide on a flat beach as on a steep bank
  float ds = dep/max(length(H.gb)/max(H.a,.2), .045), n3 = texture2D(uNoise, laid(p,3.7)+vec2(-t*.016,t*.012)).r, br = sin(t*.55+n1*11.)*.5+.5, thin = dist*.0011;
  col = mix(col, col*vec3(.62,.72,.78), 1.-cut(1.05+.5*n2, ds));
  /* the edge of a wave that has run up: a white line no wider than a hand is long, torn open in places, a thinner one that lags behind it, and a wash of paler water between it and the sand. A white sheet as wide as the wave ran is a piece of paper */
  float run = .22+.40*br+(n3-.5)*.55+(n2-.5)*.5, e1 = off0(ds-run, p), n4 = texture2D(uNoise, laid(p,1.3)+vec2(t*.010,-t*.013)).r; col = mix(col, col*1.12+vec3(.035,.045,.042)*(.35+.65*lum), .75*(1.-cut(0., ds-run)));
  float foam = (1.-cut(.020+.075*smoothstep(.35,.62,n4)+thin, e1))*cut(.41,n3+.16*br); foam = max(foam, (1.-cut(.012+.020*n4+thin*.6, off0(ds-run*.45, p)))*cut(.54,n4)); foam = max(foam, (1.-cut(.030+thin, off0(ds-1.0-1.5*br-(n2-.5)*1.6, p)))*cut(.50,n3)*(1.-smoothstep(70.,150.,dist))); foam = max(foam, .7*(1.-cut(.022+thin, off0(ds-3.1-1.2*br-(n1-.5)*3., p)))*cut(.56,n2)*(1.-smoothstep(40.,90.,dist))); foam *= still;
  { /* round whoever wades or swims: a line that breaks and gives, and a wider one going out from it */ float in1 = vWP.y-uMe.y, me = distance(p,uMe.xz); if(me < 3. && in1 > .12 && in1 < 2.2){ float R0 = mix(.36,.62,smoothstep(.7,1.2,in1)), pu = fract(t*.42), wv = (n3-.5)*.42; foam = max(foam, (1.-cut(.030,abs(me-R0-wv)))*cut(.43,n3+.10*sin(t*1.7))); foam = max(foam, .8*(1.-pu)*(1.-cut(.026*(1.-pu)+.006,abs(me-R0-.15-1.35*pu-wv*1.6)))*cut(.47,n2)); } }
  if(river > .5){ float shore = foam; // running water: a few pale needles that go with it, a torn line along the bank, and white only where something stands in its way
    float X = vLie.x+(n1-.5)*2.6, Y = vLie.y-t*2.1, w1 = max(abs(vLie.w)*1.5-.12, 0.), busy = clamp(w1*smoothstep(-.2,.9,vLie.x/max(vLie.z,1.)*-sign(vLie.w)), 0., .5), ap = clamp(length(fwidth(p))*.45, .004, .5); foam = 0.; /* edges are measured in metres here: a fwidth jumps from lane to lane and leaves hairs */
    for(int i=0;i<2;i++){ float W = i < 1 ? 1.7 : .8, L = i < 1 ? 12. : 6.5, q = X/W+float(i)*.37, id = floor(q), h = fract(sin(id*91.7+float(i)*7.)*43758.5), y = Y*(.85+.3*h)/L+h*7., k = floor(y), f2 = y-k, h2 = fract(sin(id*12.98+mod(k,97.)*78.23)*43758.5), w = (.040+.050*h2)*W*smoothstep(0.,.5,f2)*(1.-smoothstep(.62,.95,f2)); foam = max(foam, smoothstep(-ap,ap,w-abs(q-id-.5-(h2-.5)*.4)*W)*step(h2, (i < 1 ? .46 : .26)+busy)*step(.004, w)); }
    foam *= smoothstep(.10,.30,dep)*(1.-smoothstep(160.,320.,dist))*(1.-smoothstep(8.6,10.5,vLie.z)); /* not in the pool: there the rings go out */
    float e2 = off0(ds-(.10+.16*n3), p); foam = max(foam, (1.-cut(.025+.050*n4+thin, e2))*cut(.40,n3));
    float gap = cut(.40,n3+.08*sin(t*1.3)); for(int i=0;i<STONES;i++){ vec2 q = p-uStones[i].xy; float r = uStones[i].z, al2 = dot(q,vec2(.33,.94)), ac = abs(dot(q,vec2(.94,-.33))), rr = length(q)+(n3-.5)*.35; foam = max(foam, 1.-smoothstep(-ap,ap,abs(rr-r*1.12)-.10-.08*n4)); foam = max(foam, (1.-smoothstep(-ap,ap,abs(ac-r*.9-al2*.22+(n4-.5)*.3)-.13*(1.-al2/(r*6.))))*step(0.,al2)*step(al2,r*6.)*gap); }
    foam = max(foam*run1, shore);
  }
  col = mix(col, min(vec3(.90,.95,.92)*(.40+.52*lum), mix(max(uSkyLow,uSkyMid)*1.04+.03, vec3(.115,.175,.225), uNight))*mix(vec3(1.), uSunCol, .3*(1.-uNight)), foam*.92);
  // ink reading
  float rv = revealAt(p); f = 1.-exp(-pow(dist*uFog*1.4,1.9));
  float iw = smoothstep(.05,.0,abs(fract(p.y*.11+p.x*.013+fract(uOrg.y*.11+uOrg.x*.013)+n1*1.5-t*.03)-.5))*smoothstep(.48,.6,n2);
  float bnd = smoothstep(.09,.0,abs(fract(dep*.55-t*.08+n1*.4)-.5))*smoothstep(3.4,.6,dep);
  vec3 pap = uPaper*mix(vec3(1.), vec3(.13,.19,.46), sqrt(uNight))*mix(vec3(1.), vec3(.95,.58,.60), uLow*(1.-uNight)); vec3 ink = mix(pap*.95, uInk*mix(1., .5, uNight), .10+.12*smoothstep(0.,7.,dep)+iw*.42*(1.-f)+bnd*.34*(1.-f)); ink = mix(ink, pap*(1.+.15*uNight), clamp(f*1.1,0.,.92));
  col = mix(col, deep, clamp(f*.95,0.,.9));
  float edge = rv*(1.-rv)*4.; vec3 o = mix(ink, col*(1.-edge*.35), rv);
  float rim = smoothstep(${(HALF - 74).toFixed(1)}, ${(HALF - 6).toFixed(1)}, rimAt(p)+(n1-.5)*46.); o = mix(o, mix(pap, deep, smoothstep(30.,230.,dist)*rv), rim);
  o = mix(o, vec3(dot(o,vec3(.35,.5,.15)))*vec3(1.16,.98,.74), uSepia);
  float al = max(mix(mix(.58,.84,cut(.30,dep+(a-.5)*.5)), 1., max(cut(1.0,dep+(a-.5)*1.2), rim)), foam); gl_FragColor = vec4(o, al);
}`;
const vert = `varying vec3 vWP; varying float vFlow; varying vec4 vLie, vDye; attribute float flow; attribute vec4 lie, dye; uniform float uTime; uniform vec2 uOrg; uniform vec3 uDip, uDipR; void main(){ vLie = lie; vDye = dye; vec4 w = modelMatrix*vec4(position,1.); vFlow = flow; if(flow>.01 && flow<.03) w.y -= uDipR.z*(1.-smoothstep(uDipR.x, uDipR.y, distance(w.xz, uDip.xz))); if(flow<.5) w.y += .05*sin((w.x+uOrg.x)*.21+uTime*.9)+.05*sin((w.z+uOrg.y)*.17-uTime*.7); vWP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;

/** Where the hero is, for whatever water parts round him. */
export const ME = new Spot(new THREE.Vector3(0, -99, 0));
/** The hollow in the sea when somebody holds it apart (gifts.ts): its middle, and in `size` how far it is dry, how far it reaches, and how deep it goes. */
export const DIP = { k: 0, at: new Spot(new THREE.Vector3(0, 0, 0)), size: { value: new THREE.Vector3() } };
export const dipAt = (x: number, z: number) => { const q = DIP.size.value; if (q.z <= 0) return 0; const d = Math.hypot(x - DIP.at.at.x, z - DIP.at.at.z); return d >= q.y ? 0 : q.z * (1 - smooth(q.x, q.y, d)); };
export class Water {
  private hole: THREE.Mesh;
  sea: THREE.Mesh; group = new THREE.Group(); mat: THREE.ShaderMaterial;
  /** While a burst stands behind somebody the water is painted before both: it is see-through and comes last otherwise, and went straight across the burst in a pale band. */
  under(b: boolean) { if (b === !this.mat.transparent) return; this.mat.transparent = !b; for (const m of this.group.children) m.renderOrder = b ? 0.3 : 2; }
  constructor(t: Terrain) {
    this.mat = new THREE.ShaderMaterial({ transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.ConstantAlphaFactor, blendAlpha: 0.8, uniforms: { ...U, uForce: { value: 0 }, uMe: ME, uDip: DIP.at, uDipR: DIP.size, uStones: new Spots(RIVER_STONES.map(s => new THREE.Vector3(...s)), true) } as any, defines: { STONES: RIVER_STONES.length }, vertexShader: vert, fragmentShader: frag }); Object.assign(this.mat.defaultAttributeValues, { dye: [0, 0, 0, 1] }); // whatever is drawn without it is plain water
    const mk = (g: THREE.BufferGeometry, flow: number) => { if (!g.attributes.flow) g.setAttribute('flow', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(flow), 1)); const m = new THREE.Mesh(g, this.mat); m.renderOrder = 2; return m; };
    const g = new THREE.PlaneGeometry(HALF * 3, HALF * 3, 90, 90); g.rotateX(-Math.PI / 2); this.sea = mk(g, 0); this.sea.frustumCulled = false; this.group.add(this.sea);
    { const h = new THREE.RingGeometry(0.4, 1, 96, 34); h.rotateX(-Math.PI / 2); this.hole = mk(h, 0.02); this.hole.frustumCulled = false; this.hole.visible = false; this.group.add(this.hole); }
    for (const L of LAKES) { const d = new THREE.CircleGeometry(L.r + 18, 48); d.rotateX(-Math.PI / 2); const m = mk(d, 0.1 /* a pond: calmer than the sea */); m.position.set(L.x, L.level, L.z); this.group.add(m); }
    // the upper river in two pieces with the fall between them (world/river.ts, falls.ts): a sheet that goes on into its banks, so the ground cuts its edge and not the sheet
    { const pos: number[] = [], lie: number[] = [], flow: number[] = [], ix: number[] = [], K = 8, { head, run, rest } = t.course;
      [head, [...run, ...rest.slice(1)]].forEach((L0, piece) => { const L: number[][] = []; L0.forEach((p, i) => { const q = L0[i + 1]; if (!q) { L.push(p); return; } const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4)); for (let k = 0; k < n; k++) L.push(p.map((v, c) => v + (q[c] - v) * k / n)); }); let far = piece * 400;
        L.forEach((p, i) => { const at = (o: number) => L[Math.max(0, Math.min(L.length - 1, i + o))], a = at(-1), b = at(1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, c = at(-3), d = at(3), turn = Math.atan2((p[0] - c[0]) * (d[1] - p[1]) - (p[1] - c[1]) * (d[0] - p[0]), (p[0] - c[0]) * (d[0] - p[0]) + (p[1] - c[1]) * (d[1] - p[1])), w = p[3] + (p[1] > -424 ? 3 : 4), base = pos.length / 3; if (i) far += Math.hypot(p[0] - a[0], p[1] - a[1]);
          for (let k = 0; k <= K; k++) { const s = (k / K * 2 - 1) * w; pos.push(p[0] - dz * s, p[2], p[1] + dx * s); lie.push(s, far, p[3], turn); flow.push(1 - 0.48 * smooth(-22, 22, p[1])); } if (i) for (let k = 0; k < K; k++) ix.push(base + k, base + k - K - 1, base + k + 1, base + k - K - 1, base + k - K, base + k + 1); });
        // over the lip it ends square under the sheets of the fall: the last rows fan out from the last one that still runs with the bed
        if (!piece) { const n = L.length, a = L.findIndex(p => p[1] > -513.5), v = (r: number, k: number) => [pos[(r * (K + 1) + k) * 3], pos[(r * (K + 1) + k) * 3 + 2]], q = [v(a, 0), v(a, K)], w = q[0][0] < q[1][0] ? 0 : 1, W = q[w], E = q[1 - w];
          for (let r = a + 1; r < n; r++) { const u = (r - a) / (n - 1 - a), o = 1 - u, x0 = o * o * W[0] + 2 * o * u * 60.5 + u * u * 60.5, z0 = o * o * W[1] - 2 * o * u * 515 - u * u * 503, x1 = E[0] + (84.5 - E[0]) * u, z1 = E[1] + (-503 - E[1]) * u;
            for (let k = 0; k <= K; k++) { const m = w ? 1 - k / K : k / K, c = (r * (K + 1) + k) * 3; pos[c] = x0 + (x1 - x0) * m; pos[c + 2] = z0 + (z1 - z0) * m; } } } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('lie', new THREE.Float32BufferAttribute(lie, 4)); g.setAttribute('flow', new THREE.Float32BufferAttribute(flow, 1)); g.setIndex(ix); this.group.add(mk(g, 1)); }
  }
  update(level: number, me?: { x: number; y: number; z: number }) { this.hole.visible = DIP.size.value.z > 0; if (this.hole.visible) { const c = DIP.at.value; this.hole.position.set(c.x, level, c.z); this.hole.scale.setScalar(DIP.size.value.y + 1.2); this.hole.scale.y = 1; } this.sea.position.set(O.x, level, O.z) /* the sea goes along: it has no end */; { const k = Math.max(RIM.x1 - O.x, O.x - RIM.x0, RIM.z1 - O.z, O.z - RIM.z0) < 641 ? 1 : 3; if (this.sea.scale.x !== k) this.sea.scale.set(k, 1, k); } /* where no paper closes the land off it has to reach the horizon; its corners fall on the same places after a step of the middle, so no wave jumps */ U.uTide.value = level; me && ME.at.set(me.x, me.y, me.z); }
}
