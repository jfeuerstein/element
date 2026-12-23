import * as THREE from 'three';
import { HALF } from '../world/layout';
import { TU } from '../game/tuning';
import { U } from './ink';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.,1.); }';
/** Scene goes to an HDR target; this adds brush outlines, glow, paper and grade. */
export class Post {
  rt: THREE.WebGLRenderTarget; pt: THREE.WebGLRenderTarget; b1: THREE.WebGLRenderTarget; b2: THREE.WebGLRenderTarget;
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); private q: THREE.Mesh; private sc = new THREE.Scene();
  bright: THREE.ShaderMaterial; brush: THREE.ShaderMaterial; blur: THREE.ShaderMaterial; comp: THREE.ShaderMaterial;
  constructor(private r: THREE.WebGLRenderer, w: number, h: number, samples = 4) {
    const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.rt = new THREE.WebGLRenderTarget(w, h, { ...o, samples }); this.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    this.pt = new THREE.WebGLRenderTarget(w >> 1, h >> 1, o); this.b1 = new THREE.WebGLRenderTarget(w >> 2, h >> 2, o); this.b2 = this.b1.clone();
    const M = (fs: string, u: any) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    this.bright = M('varying vec2 vUv; uniform sampler2D t; void main(){ vec3 c = min(texture2D(t,vUv).rgb, vec3(6.)); float l = max(c.r,max(c.g,c.b)); gl_FragColor = vec4(c*smoothstep(1.02,1.7,l),1.); }', { t: { value: null } });
    // Background art is laid down with a wide brush: each spot takes the calmest neighbouring dab. Figures (alpha 0) are left out so they never smear into it.
    this.brush = M(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float uR; void main(){ vec4 c0 = texture2D(t,vUv); vec3 acc = vec3(0.); float wt = 0.; for(int s=0;s<6;s++){ float a0 = float(s)*1.0472+.26; vec3 m = min(c0.rgb,vec3(4.))*step(.2,c0.a), q = m*m; float w = step(.2,c0.a); for(int j=0;j<7;j++){ float r = j<1 ? .8 : j<4 ? 1.75 : 2.7, a = a0 + (j<1 ? 0. : j<4 ? float(j-2)*.42 : float(j-5)*.4); vec4 c = texture2D(t, vUv + vec2(cos(a),sin(a))*r*uR*px); float k = step(.2,c.a); vec3 g = min(c.rgb, vec3(4.)); m += g*k; q += g*g*k; w += k; } if(w<3.) continue; m /= w; q = abs(q/w-m*m); float v = (q.r+q.g+q.b)/(dot(m*m,vec3(.33))+.01), k = 1./(1.+pow(v*90.,3.)); acc += m*k; wt += k; } gl_FragColor = vec4(wt>1e-4 ? acc/wt : c0.rgb, c0.a); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, uR: { value: 1 } });
    this.blur = M('varying vec2 vUv; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t,vUv).rgb*.227; vec2 o1=d*1.3846, o2=d*3.2308; c += (texture2D(t,vUv+o1).rgb+texture2D(t,vUv-o1).rgb)*.316; c += (texture2D(t,vUv+o2).rgb+texture2D(t,vUv-o2).rgb)*.0703; gl_FragColor = vec4(c,1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.comp = M(`varying vec2 vUv; uniform sampler2D t, tP, tB, tD, uNoise, uSurvey, uPaint; uniform vec2 px; uniform mat4 iPV, uPV; uniform vec2 uNF; uniform vec3 uCam, uPaper, uInk, uTone; uniform float uStage, uFore; uniform float uTime, uNight, uColorAll, uFog, uSpy, uAspect, uFade, uUnder, uIndoor, uHurt, uContrast, uSharp; uniform vec3 uFadeCol;
      float iz(vec2 u){ return texture2D(tD,u).r; }
      float lin(float z){ return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)); }
      vec3 mirror(vec3 c, vec3 w, float dist){
        vec3 v = (w-uCam)/dist; vec2 fl = normalize(v.xz+1e-4), sd = vec2(-fl.y,fl.x);
        float n = texture2D(uNoise, w.xz*.055+uTime*.006).r, n2 = texture2D(uNoise, w.xz*.21-uTime*.011).r; // the low eye flattens these patches into level strokes
        vec3 r = normalize(vec3(v.x,max(-v.y,.015),v.z)+vec3(sd.x,0.,sd.y)*((n-.5)*.10+(n2-.5)*.05)); float k = .25, hit = 0.; vec2 q = vec2(0.);
        for(int i=0;i<22;i++){ vec4 s = uPV*vec4(w+r*k,1.); if(s.w<=0.) break; q = s.xy/s.w*.5+.5; if(q.x<0.||q.x>1.||q.y>1.||q.y<0.) break; float zs = texture2D(tD,q).r, d = s.w-lin(zs); if(zs<.99999 && d>0. && d<k*.42+.7){ hit = 1.; break; } k *= 1.31; }
        float bk = k; if(hit>.5){ vec2 q0 = q; float a = k/1.31, b = k, d = 0.; for(int i=0;i<5;i++){ float m = (a+b)*.5; vec4 s = uPV*vec4(w+r*m,1.); vec2 q2 = s.xy/s.w*.5+.5; float zs = texture2D(tD,q2).r; d = s.w-lin(zs); if(zs<.99999 && d>0.){ b = m; q = q2; } else a = m; } vec4 s = uPV*vec4(w+r*b,1.); q = s.xy/s.w*.5+.5; if(s.w-lin(texture2D(tD,q).r) > .5+b*.12) q = q0; bk = b; }
        if(hit<.5) return c; vec4 h4 = texture2D(t,q); vec3 h = mix(texture2D(tP,q).rgb, h4.rgb, 1.-smoothstep(.05,.3,h4.a)); float fr = pow(1.-max(-v.y,0.),3.), e = smoothstep(0.,.06,min(min(q.x,1.-q.x),1.-q.y));
        h *= mix(.5, 1., smoothstep(.5+dist*.01, 3.+dist*.06, bk)); return mix(c, h*vec3(.80,.90,.93), (.42+.38*fr)*e*(1.-smoothstep(.57,.63,n*.55+n2*.45))*(1.-smoothstep(300.,420.,dist))*smoothstep(5.,15.,dist)); }
      vec3 aces(vec3 x){ x*=.86; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      /** Backgrounds are painted in one quiet hue with lifted darks and held lights, so the only strong colour and the only black on the page belong to the figures. */
      vec3 stage(vec3 c, float nt, float dist, float sky, float glow, float leaf){ float y = dot(c, vec3(.3,.59,.11)); vec3 h = c-y; float s = length(h); float y2 = .180+.64*pow(y,1.24)+.15*smoothstep(.56,1.,y); y2 = mix(y2, y*.94+.035, nt*.8);
        y2 = mix(y2, .63, (1.-sky)*(1.-nt)*.36*(1.-exp(-max(dist-10.,0.)*.024))); // the air between: what is behind is paler and flatter than what is near
        y2 = mix(y2, .80, sky*(1.-nt)*.62);
        vec3 o = y2 + h*mix(mix(.68/(1.+s*2.2), .92/(1.+s*1.5), leaf), .66, sky) + uTone*(.20+.62*y2*(1.-y2)*2.)*(1.-nt*.7)*mix(1., .35, sky)*mix(1., .55, leaf);
        { /* out in the world there is no fight to frame: full darks, clean colour, and only the far land goes pale and blue */ float y3 = mix(y, y*y*(3.-2.*y), .30)*.985+.012; vec3 w = y3+h*mix(1.06/(1.+s*.35), 1.02, sky)+uTone*.22*(1.-nt*.7)*(1.-sky)*(1.-leaf*.6)*4.*y3*(1.-y3); o = mix(w, o, uFore); }
        return mix(o, max(o, c), glow); } // light thrown by fire or a lamp keeps its colour
      void main(){
        vec2 uv = vUv; if(uUnder>.5) uv += vec2(sin(uv.y*30.+uTime*2.),cos(uv.x*26.+uTime*1.7))*.0025;
        vec4 c4 = texture2D(t,uv); vec4 n4 = vec4(texture2D(t,uv+vec2(px.x,0.)).a, texture2D(t,uv-vec2(px.x,0.)).a, texture2D(t,uv+vec2(0.,px.y)).a, texture2D(t,uv-vec2(0.,px.y)).a); float edge = step(min(min(n4.x,n4.y),min(n4.z,n4.w)), .12)*step(.02,c4.a); /* half figure, half world: keep the mix the sampler made, or every outline turns to stairs */ vec3 c = mix(texture2D(tP,uv).rgb, c4.rgb, max(max(1.-smoothstep(.05,.3,c4.a), edge), uSharp)); { float d0 = dot(c4.rgb, vec3(.3,.59,.11)), d1 = dot(c, vec3(.3,.59,.11)); c = mix(c, c4.rgb*.92, smoothstep(.10,.38,(d1-d0)/(d1+.02))*smoothstep(.93,.97,c4.a)*.9); } /* the wide brush would wipe out every drawn line: seams, joints and lattice go back over the top in pen */ float z = iz(uv); // water keeps alpha .8: whatever stands over it is found again by walking the mirrored ray through the depth picture
        float wet = step(abs(c4.a-.8),.03)*(1.-uUnder);
        vec4 wp = iPV*vec4(uv*2.-1., z*2.-1., 1.); wp /= wp.w; float dist = distance(wp.xyz,uCam); if(wet>.5 && dist<420.) c = mirror(c, wp.xyz, dist);
        // where something stands in water: a dark band at its foot and a broken line of foam
        if(wet>.5 && dist<90.){ vec4 s1 = uPV*vec4(wp.xyz+vec3(0.,.34,0.),1.), s2 = uPV*vec4(wp.xyz+vec3(0.,.11,0.),1.); vec2 q1 = s1.xy/s1.w*.5+.5, q2 = s2.xy/s2.w*.5+.5; float w0 = texture2D(uNoise, wp.xz*.35+uTime*.03).r; for(int i=0;i<2;i++){ vec2 q = i<1 ? q1 : q2; float qa = texture2D(t,q).a; if(abs(qa-.8) < .04 || qa < .9) continue; vec4 b = iPV*vec4(q*2.-1., iz(q)*2.-1., 1.); b /= b.w; if(abs(distance(b.xyz,uCam)-dist) > .8+dist*.012 || b.y < wp.y-.1) continue; c = i<1 ? c*mix(vec3(1.),vec3(.50,.55,.62),smoothstep(.36,.42,w0)*.8) : mix(c, vec3(.80,.86,.84)*(1.-.6*uNight)*max(.35,dot(c,vec3(.33))*2.2), smoothstep(.47,.52,w0)*.75); } }
        // the brush drags a little bare water over whatever overlaps it; give those pixels the reflection their neighbours have, or every trunk and reed wears a pale halo
        if(wet<.5 && c4.a>.2 && z<.99999 && uUnder<.5){ vec2 nq = vec2(0.); float nf = 0.; for(int i=0;i<4;i++){ vec2 d2 = i<1 ? vec2(1.,0.) : i<2 ? vec2(-1.,0.) : i<3 ? vec2(0.,1.) : vec2(0.,-1.); vec2 q = uv+d2*px*2.; if(abs(texture2D(t,q).a-.8)<.02){ nq = q; nf = 1.; } } if(nf>.5){ vec4 nw = iPV*vec4(nq*2.-1., iz(nq)*2.-1., 1.); nw /= nw.w; float nd = distance(nw.xyz,uCam); if(nd<420. && nd>dist+.5) c = min(c, mirror(texture2D(tP,nq).rgb, nw.xyz, nd)); } }
        // second difference of depth is zero on any plane, so only silhouettes and creases ink up
        float wob = texture2D(uNoise, wp.xz/6.+wp.y*.1).r; vec2 o = px*mix(1.55,.8,smoothstep(20.,200.,dist))*(.65+wob*.75);
        float a = iz(uv+vec2(o.x,0.)), b = iz(uv-vec2(o.x,0.)), d = iz(uv+vec2(0.,o.y)), e = iz(uv-vec2(0.,o.y)); float w0 = max(1.-z,1e-6);
        float lap = max(abs(a+b-2.*z), abs(d+e-2.*z))/w0; float mn = min(min(a,b),min(d,e));
        float line = smoothstep(.02,.10,lap)*step(z,.99999); line = max(line, step(.99999,z)*smoothstep(.99999,.9999,mn)*.8);
        float m = texture2D(uSurvey, wp.xz/${(HALF * 2).toFixed(1)}+.5).r; float rv = max(smoothstep(.3,.6,m),uColorAll);
        { float near = max(a+b-2.*z, d+e-2.*z)/w0, dent = max(2.*z-a-b, 2.*z-d-e)/w0; line = mix(line, max(smoothstep(.02,.09,near), smoothstep(.018,.05,dent)*(1.-smoothstep(.10,.18,dent))*.7)*step(z,.99999), rv); }
        { vec2 h = o*.5; float am = min(min(min(texture2D(t,uv+vec2(o.x,0.)).a, texture2D(t,uv-vec2(o.x,0.)).a), min(texture2D(t,uv+vec2(0.,o.y)).a, texture2D(t,uv-vec2(0.,o.y)).a)), min(min(texture2D(t,uv+h).a, texture2D(t,uv-h).a), c4.a)); line *= max(smoothstep(.93,.985,am), step(.79,am)*max(step(.985,c4.a)*step(min(min(abs(texture2D(t,uv+vec2(o.x*1.6,0.)).a-.8),abs(texture2D(t,uv-vec2(o.x*1.6,0.)).a-.8)),min(abs(texture2D(t,uv+vec2(0.,o.y*1.6)).a-.8),abs(texture2D(t,uv-vec2(0.,o.y*1.6)).a-.8))),.006), step(abs(c4.a-.8),.008))); } // drawn figures carry their own outline
        { /* painters drag a dry light brush along every edge that sticks out: a broken pale stroke just inside it */ vec2 o3 = px*mix(3.4,2.,smoothstep(10.,60.,dist)); float a3 = iz(uv+vec2(o3.x,0.)), b3 = iz(uv-vec2(o3.x,0.)), d3 = iz(uv+vec2(0.,o3.y)), e3 = iz(uv-vec2(0.,o3.y)); float up3 = smoothstep(.014,.05,(d3+e3-2.*z)/w0), sd3 = smoothstep(.02,.07,(a3+b3-2.*z)/w0)*.6, br3 = smoothstep(.38,.56,texture2D(uPaint, vec2(wp.x+wp.z, wp.y*1.7)*.31).b); c += (c*.55+vec3(.045,.042,.032))*max(up3,sd3)*br3*(1.-line)*smoothstep(.97,.995,c4.a)*step(z,.99999)*rv*(1.-smoothstep(40.,90.,dist))*(1.-uNight*.7)*(1.-uIndoor*.6)*mix(.45,1.,uFore); }
        float fade = mix(exp(-dist*.0034), exp(-pow(dist*.0082,1.7)), rv); float amt = line*fade*mix(.95,.86,rv)*uContrast; vec3 lc = mix(uInk*.8, mix(vec3(.066,.033,.021), c*.42, .42+.3*smoothstep(20.,90.,dist)), rv);
        c = mix(c, lc, clamp(amt,0.,.95)*(1.-uIndoor*.2));
        vec3 bl = texture2D(tB,uv).rgb*.95; bl *= 1.-mix(.92,.55,smoothstep(.9,1.3,max(c4.r,max(c4.g,c4.b))))*smoothstep(.02,.3,uFore)*(1.-smoothstep(.02,.2,c4.a)); /* in a bout no glow washes over a fighter */ c += bl;
        c = aces(c);
        c = pow(c, vec3(1./2.2)); { float bg = edge > .5 ? clamp(c4.a*1.05,0.,1.) : smoothstep(.2,.35,c4.a); c = mix(c, stage(mix(c, c*c*(3.-2.*c), .5), uNight, dist, step(.99999,z), clamp((max(bl.r,max(bl.g,bl.b))-.05)*2.6, 0., .85)*(1.-step(.99999,z)*.7), max(smoothstep(.08,.03,abs(c4.a-.35)), wet*.8)), bg*rv*uStage); if(uFore>.004){ /* a bout: everything behind the two of them drops to one grey-olive key */ { float lf = smoothstep(.08,.03,abs(c4.a-.35))*bg, y0 = dot(c, vec3(.3,.59,.11)); c *= mix(1., clamp((y0-.40)*1.9+.40,.16,.8)/max(y0,.05), lf*uFore*.85); } /* crowns keep their painted clumps */ float y = dot(c, vec3(.3,.59,.11)), fr = smoothstep(9., 20., dist), gl = clamp(max(bl.r,max(bl.g,bl.b))*2.4, 0., 1.); { vec3 k = c*c*(3.-2.*c); c = mix(c, k, .42*bg*uFore*(1.-gl)); y = dot(c, vec3(.3,.59,.11)); } c = mix(c, y*mix(vec3(.925,.93,.835), vec3(.90,.945,.875), fr)*1.05, bg*uFore*(1.-gl)*mix(.50,.52,fr)); c = mix(c, vec3(.87,.945,.965), step(.99999,z)*bg*uFore*(1.-gl)*(1.-uNight)*.5); float pool = smoothstep(.86,.12,length((vUv-vec2(.50,.27))*vec2(1.12,1.38))); c *= mix(1., mix(.74,1.14,pool), bg*uFore*(1.-gl)*(1.-step(.99999,z))); float wd = bg*uFore*(1.-gl)*(1.-step(.99999,z)); c = mix(c, vec3(.66,.69,.63), smoothstep(12.,34.,dist)*.24*wd); /* each layer behind the last is paler: nothing back there is ever black */ { float sx2 = vUv.x*uAspect+vUv.y*.62, bm = pow(.5+.5*sin(sx2*4.3+.9*sin(sx2*2.1)+uTime*.03),5.)*smoothstep(.02,.35,vUv.y); c += vec3(.105,.105,.085)*bm*wd; } /* light falls in slants through the gaps */ /* one pool of light on the floor, the rest falls away; the sky stays bright in the gaps */ } }
        // paper grain, vignette
        vec2 pp = gl_FragCoord.xy/px.x*px.x; float fb = texture2D(uNoise, gl_FragCoord.xy/310.).g*.6 + texture2D(uNoise, gl_FragCoord.yx/140.).g*.4; c *= .982+.036*fb;
        vec2 q = (vUv-.5)*vec2(min(uAspect,1.8)*.74,1.); float v = smoothstep(.46,1.02,length(q)+(fb-.5)*.05); c = mix(c, c*vec3(.74,.70,.72), v*.55);
        if(uUnder>.5) c = mix(c, vec3(.05,.3,.36), .45);
        if(uSpy>0.){ vec2 s=(vUv-.5)*vec2(uAspect,1.); float r=length(s); float k=smoothstep(.43,.445,r+(fb-.5)*.012); c = mix(c, vec3(.075,.07,.08)*(.8+.4*fb), k*uSpy); c *= 1.-uSpy*.35*smoothstep(.3,.44,r)*(1.-k); }
        if(uFore>.004 && vUv.y<.42){ // a stage has something dark and out of focus in front of it: a few blades and a low bank at the lower corners
          float sx = step(.5,vUv.x), ex = uAspect*.5-abs(vUv.x-.5)*uAspect, fa = 0.; for(int i=0;i<7;i++){ float fi = float(i), r1 = fract(sin(fi*37.1+sx*71.7+3.)*917.), r2 = fract(sin(fi*91.3+sx*17.3+1.)*431.), bh = (.20-.024*fi)*(.55+.6*r1)*(sx>.5 ? 1. : step(fi,2.5)*.8), yy = vUv.y/max(bh,.001), bx = -.01+.052*fi+(r2-.15)*.15*yy*yy+.006*sin(uTime*1.3+fi*2.+sx*3.)*yy*yy; fa = max(fa, smoothstep(.016,-.016, abs(ex-bx)-.021*(1.-yy*yy)*(.6+.8*r2))*smoothstep(1.,.8,yy)); }
          fa = max(fa, smoothstep(.02,-.02, vUv.y-(sx>.5 ? .030 : .062)*smoothstep(sx>.5 ? .40 : .55,.0,ex)*(1.+.16*sin(ex*17.+sx*2.))+.010)); c = mix(c, mix(vec3(.062,.050,.040), vec3(.03,.035,.055), uNight), fa*uFore*.93); }
        c = mix(c, vec3(.55,.12,.08), uHurt*smoothstep(.3,.8,length(q))*.6);
        float fm = smoothstep(0.,1., uFade*1.5 - (1.-fb)*.35 - (1.-smoothstep(0.,.9,length(q)))*.15); c = mix(c, uFadeCol*(.94+.1*fb), clamp(uFade>.995?1.:fm,0.,1.));
        gl_FragColor = vec4(c,1.);
      }`, { ...U, t: { value: null }, tP: { value: null }, uSharp: { value: 0 }, tB: { value: null }, tD: { value: null }, px: { value: new THREE.Vector2() }, iPV: { value: new THREE.Matrix4() }, uPV: { value: new THREE.Matrix4() }, uNF: { value: new THREE.Vector2(0.1, 1000) }, uSpy: { value: 0 }, uAspect: { value: 1 }, uFade: { value: 0 }, uFadeCol: { value: new THREE.Vector3(0.93, 0.89, 0.8) }, uUnder: { value: 0 }, uHurt: { value: 0 }, uContrast: { value: 1 } });
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.comp); this.q.frustumCulled = false; this.sc.add(this.q);
  }
  resize(w: number, h: number) { this.rt.setSize(w, h); this.pt.setSize(w >> 1, h >> 1); this.b1.setSize(w >> 2, h >> 2); this.b2.setSize(w >> 2, h >> 2); }
  private pass(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera) {
    const r = this.r; U.uPxM.value = this.rt.height * 0.5 * cam.projectionMatrix.elements[5]; U.uStage.value = TU.stage; U.uRimW.value = TU.rim; U.uLineW.value = TU.line; r.setRenderTarget(this.rt); r.render(scene, cam);
    this.brush.uniforms.t.value = this.rt.texture; this.brush.uniforms.px.value.set(1 / this.pt.width, 1 / this.pt.height); this.brush.uniforms.uR.value = Math.max(0.55, this.pt.height / 540 * 1.05); this.pass(this.brush, this.pt);
    this.bright.uniforms.t.value = this.rt.texture; this.pass(this.bright, this.b1);
    for (const s of [1, 2.2, 4.4]) { this.blur.uniforms.t.value = this.b1.texture; this.blur.uniforms.d.value.set(s / this.b1.width, 0); this.pass(this.blur, this.b2); this.blur.uniforms.t.value = this.b2.texture; this.blur.uniforms.d.value.set(0, s / this.b1.height); this.pass(this.blur, this.b1); }
    const u = this.comp.uniforms; u.t.value = this.rt.texture; u.tP.value = this.pt.texture; u.tB.value = this.b1.texture; u.tD.value = this.rt.depthTexture; u.px.value.set(1 / this.rt.width, 1 / this.rt.height); u.uAspect.value = this.rt.width / this.rt.height;
    u.iPV.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); u.uPV.value.copy(u.iPV.value).invert(); u.uNF.value.set(cam.near, cam.far); this.pass(this.comp, null);
  }
}
