import * as THREE from 'three';
import { colourKeys } from './keys';
import { clamp, lerp, smooth } from '../core/math';
import { HOME, O } from '../core/origin';
import { breezeAt } from '../game/rules'; import { RING } from '../world/layout';
import { DAY, INK_PARS, U } from './ink';

interface Key { h: number; sun: number; si: number; hs: number; hg: number; hi: number; top: number; mid: number; low: number; fog: number; night: number }
const K: Key[] = [
  { h: 0, sun: 0xa9c0f2, si: 1.5, hs: 0x6f88c4, hg: 0x3f4668, hi: 1.9, top: 0x0d1530, mid: 0x1d2d55, low: 0x35507a, fog: 0x2a3d63, night: 1 },
  { h: 4.6, sun: 0xa9c0f2, si: 1.5, hs: 0x7486c0, hg: 0x4a4c70, hi: 1.9, top: 0x141c3c, mid: 0x344270, low: 0x8a6f8c, fog: 0x49557c, night: 0.9 },
  { h: 5.4, sun: 0xd89a9c, si: 0.4, hs: 0x8086c4, hg: 0x5a5470, hi: 1.75, top: 0x2a3a6c, mid: 0x7c6c90, low: 0xe09c84, fog: 0x8a7c98, night: 0.5 }, // the moon goes and the sun comes while neither of them throws a shadow
  { h: 6.1, sun: 0xff9a5e, si: 2.9, hs: 0x8a92cc, hg: 0x625a78, hi: 1.2, top: 0x40609c, mid: 0xc4949c, low: 0xffc286, fog: 0xc4a2a2, night: 0.08 },
  { h: 7.4, sun: 0xffdcaa, si: 2.5, hs: 0xa8bee2, hg: 0x82746e, hi: 1.35, top: 0x3f86c0, mid: 0xa0cddb, low: 0xf6e6c4, fog: 0xb3c8cc, night: 0 },
  { h: 12, sun: 0xfff3d6, si: 3.0, hs: 0xb4d0ea, hg: 0x868078, hi: 1.4, top: 0x2478b8, mid: 0x7fc0d8, low: 0xdcecec, fog: 0x9fbecb, night: 0 },
  { h: 15.5, sun: 0xffe7b8, si: 2.9, hs: 0xaec4e2, hg: 0x8c8074, hi: 1.35, top: 0x2c78b0, mid: 0x92c6cf, low: 0xeee8cc, fog: 0xa9c2c8, night: 0 },
  { h: 17.2, sun: 0xffc68a, si: 2.9, hs: 0x9fabdc, hg: 0x7a6e7c, hi: 1.3, top: 0x3a68a0, mid: 0xccae9c, low: 0xffdc9a, fog: 0xc8b2a6, night: 0 },
  { h: 18.0, sun: 0xffa45e, si: 3.1, hs: 0x8b92ca, hg: 0x665c74, hi: 1.2, top: 0x3c5888, mid: 0xcc947e, low: 0xffc46c, fog: 0xc69890, night: 0.05 },
  { h: 18.7, sun: 0xff8a45, si: 3.3, hs: 0x7f84c2, hg: 0x574f72, hi: 1.12, top: 0x34466f, mid: 0x9c6c80, low: 0xffa45a, fog: 0x8c6c84, night: 0.24 },
  { h: 19.15, sun: 0xf0785a, si: 1.5, hs: 0x747fcc, hg: 0x4a4a80, hi: 1.45, top: 0x23325a, mid: 0x62527a, low: 0xd87a60, fog: 0x64587c, night: 0.5 },
  { h: 19.5, sun: 0xb08cb0, si: 0.4, hs: 0x7886d6, hg: 0x4a4e88, hi: 1.75, top: 0x1a264e, mid: 0x443f74, low: 0xa8686c, fog: 0x4e4c78, night: 0.68 }, // and the other way round
  { h: 20.4, sun: 0xa9c0f2, si: 1.5, hs: 0x6f82c0, hg: 0x44486a, hi: 1.95, top: 0x111a38, mid: 0x27386a, low: 0x5a5a88, fog: 0x36466f, night: 0.95 },
  { h: 24, sun: 0xa9c0f2, si: 1.5, hs: 0x6f88c4, hg: 0x3f4668, hi: 1.9, top: 0x0d1530, mid: 0x1d2d55, low: 0x35507a, fog: 0x2a3d63, night: 1 },
];
const A = new THREE.Color(), B = new THREE.Color();
const mixHex = (o: THREE.Color, a: number, b: number, t: number) => o.copy(A.setHex(a)).lerp(B.setHex(b), t);

/** A bank of cloud: how long it lasts in seconds, how fast it goes at most, in turns a second, and which it is at first. SHADE: how much of the breeze their shadows on the ground go with. */
const LIFE = [540, 620, 700, 800], PACE = [0.00018, 0.00021, 0.00024, 0.00015], FIRST = [0.09, 0.12, 0.14, 0.1], SHADE = 0.75;
/** Half the width of what the fine shadow covers, in metres. */ const NEAR = 20;
export class Sky {
  /** The same sun once more, without light of its own: its shadow is drawn five times as fine, for what lies right before the eye (`getShadow` in ink.ts goes from one to the other). */ close = new THREE.DirectionalLight(0x000000, 0); private dir = new THREE.Vector3(0, 1, 0); private turn = 0; private far = new THREE.Vector3(1e9, 0, 0); private farDir = new THREE.Vector3();
  /** The middle of a shadow, moved to the next dot of its picture, in true metres: a new middle of the drawing (core/origin.ts) does not make it swim. */
  private pin(l: THREE.DirectionalLight, f: THREE.Vector3, wide: number) { const tx = wide / l.shadow.mapSize.x, L = new THREE.Matrix4().lookAt(this.dir, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)), inv = L.clone().transpose(), q = f.clone(); q.x -= HOME.x; q.z -= HOME.z; q.applyMatrix4(inv); q.x = Math.round(q.x / tx) * tx; q.y = Math.round(q.y / tx) * tx; q.applyMatrix4(L); q.x += HOME.x; q.z += HOME.z; l.target.position.copy(q); l.position.copy(q).addScaledVector(this.dir, 260); }
  /** Right before a picture is taken: the fine shadow lies from just behind the eye to thirty paces before it. */
  before(cam: THREE.Camera) { const d = cam.getWorldDirection(new THREE.Vector3()), c = cam.position, h = Math.hypot(d.x, d.z) || 1, k = Math.min(1, h * 1.4) * (NEAR - 6); this.close.visible = this.sun.visible; this.pin(this.close, new THREE.Vector3(c.x + (d.x / h) * k, c.y - 1.5 + Math.min(0, d.y) * 6, c.z + (d.z / h) * k), NEAR * 2); }
  sun = new THREE.DirectionalLight(0xffffff, 3); hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); dome: THREE.Mesh;
  mat: THREE.ShaderMaterial;
  constructor(scene: THREE.Scene) {
    const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(4096, 4096); s.shadow.bias = -0.00008; s.shadow.normalBias = 0.05;
    const c = s.shadow.camera; c.left = c.bottom = -95; c.right = c.top = 95; c.near = 10; c.far = 520; s.shadow.autoUpdate = false;
    { const n = this.close; n.castShadow = true; n.shadow.mapSize.set(4096, 4096); n.shadow.bias = -0.00004; n.shadow.normalBias = 0.03; const q = n.shadow.camera; q.left = q.bottom = -NEAR; q.right = q.top = NEAR; q.near = 10; q.far = 520; }
    this.mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: { ...U, uForce: { value: 0 }, uMoon: { value: new THREE.Vector3() }, uSkyInk: { value: 1 }, uCloud: { value: 0.5 }, uBank: { value: this.banks } },
      vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position = p.xyww; }',
      fragmentShader: `varying vec3 vD; uniform vec3 uSkyTop,uSkyMid,uSkyLow,uMoon; uniform float uSkyInk,uCloud; /* how far a bank of cloud has gone, east and south, in turns; how much of it there is; which one it is */ uniform vec4 uBank[4]; uniform sampler2D uCloudTex, uHeaps; ${INK_PARS}
      float ridge(float a, float s, float amp){ return amp*(texture2D(uNoise, vec2(a*s, .31*s)).r*.75 + texture2D(uNoise, vec2(a*s*3.1,.7)).r*.25); }
      void main(){
        vec3 d = normalize(vD); float y = d.y, az = atan(d.x, -d.z)/6.2831853; if(fwidth(az) > .4) az = fract(az); /* due south the angle jumps by a whole turn; the pixels on the jump would read the smallest copy of every texture, and dashes hang in the clouds */
        float bn = (texture2D(uNoise, vec2(az*3., y*.4)).r-.5)*.05;
        float ws = pow(.5+.5*dot(normalize(vec2(d.x,d.z)+1e-4), normalize(uSunDir.xz)), 1.6); vec3 sl = mix(mix(uSkyLow, uSkyMid, .26*(1.-uNight)*(1.-uLow)) /* by day the edge of the sky is pale blue, not paper */, mix(uSkyMid, uSkyLow*vec3(.86,.62,.80), .55), uLow*.8*(1.-ws)); vec3 col = mix(sl, uSkyMid, smoothstep(-.02,.2-.05*uLow*(1.-ws),y+bn)); /* with a low sun the horizon burns on its side alone and is rose and violet on the other */ col = mix(col, uSkyTop, smoothstep(.12,.62,y+bn));
        // stars
        // cells on a cube face, so stars stay round everywhere
        vec3 ad = abs(d); vec2 sp = ad.y>max(ad.x,ad.z) ? d.xz/ad.y : ad.x>ad.z ? d.yz/ad.x+7.3 : d.xy/ad.z+3.7; sp *= 34.; vec2 si = floor(sp);
        float rnd = fract(sin(dot(si,vec2(127.1,311.7)))*43758.5453), r2 = fract(sin(dot(si,vec2(269.5,183.3)))*43758.5453), r3 = fract(rnd*91.7+r2*13.1);
        float st = smoothstep(.02+.07*r3*r3,.0,length(fract(sp)-.5-(vec2(rnd,r2)-.5)*.7))*step(.55,r3); col += st*uNight*smoothstep(.0,.25,y)*(.65+.35*sin(uTime*2.+rnd*40.))*1.5;
        // sun and moon discs with a woodblock ring
        float sd = dot(d, uSunDir); float day = 1.-uNight; /* the lens draws a round thing long towards the edge of the picture; a painter does not */ vec3 vv = mat3(viewMatrix)*d, vs = mat3(viewMatrix)*uSunDir, vm = mat3(viewMatrix)*uMoon; float sr = vv.z < -.05 && vs.z < -.05 ? length(vv.xy/vv.z-vs.xy/vs.z) : 9., sdr = 1./sqrt(1.+sr*sr), mr = vv.z < -.05 && vm.z < -.05 ? length(vv.xy/vv.z-vm.xy/vm.z) : 9., mdr = 1./sqrt(1.+mr*mr); float disc = smoothstep(.9991,.9994,sdr); col += uSunCol*day*(disc*1.6*(1.-uLow) + pow(max(sd,0.),180.)*.5 + pow(max(sd,0.),12.)*.16); col = mix(col, vec3(1.5,.36,.07), smoothstep(.9987,.99895,sdr)*uLow); /* low down it is an orange ball, larger than at noon: added to a violet sky it was a pale moon */
        float md = dot(d, uMoon); col = mix(col, vec3(1.15,1.12,.96), smoothstep(.9990,.9993,mdr)*uNight); col += vec3(.35,.42,.6)*pow(max(md,0.),60.)*uNight*.5;
        // painted cloud: heaped banks along the horizon, torn streaks overhead
        vec2 tn = vec2(-d.z, d.x)/max(length(d.xz), 1e-4); /* what goes with the wind goes to the right in the one half of the sky and to the left in the other */ vec3 sc3 = uSunCol/max(max(uSunCol.r,uSunCol.g),.01); float dusk = clamp((1.-sc3.b)*1.5-.25,0.,1.)*(1.-uNight); vec3 lit = mix(uSkyLow, vec3(1.06,1.10,1.12), .82-.5*dusk)*mix(vec3(1.), sc3, .12+.63*dusk)*(1.-uNight*.74), body = mix(mix(uSkyMid, uSkyLow, .4), vec3(.76,.78,.84), .4)*(1.-uNight*.76), under = mix(mix(uSkyMid, uSkyTop, .25)*vec3(.92,.90,.98), vec3(.60,.63,.74), .5)*(1.-uNight*.6); body = mix(body, mix(uSkyMid, uSkyLow, .3)*vec3(.92,.84,.88), dusk*.7); under = mix(under, mix(uSkyTop, uSkyMid, .35)*vec3(.80,.74,.84), dusk*.75);
        { float low = (1.-smoothstep(.05,.30,uSunDir.y))*(1.-uNight), ev = low*(1.-.35*dusk); vec3 sv = mix(uSkyLow, uSkyMid, .30); lit = mix(lit, sv*vec3(1.02,.96,.94)+vec3(.05,.03,.0), ev*.85); body = mix(body, mix(uSkyMid,uSkyLow,.25)*vec3(.88,.80,.86), ev*.8); under = mix(under, mix(uSkyTop,uSkyMid,.4)*vec3(.78,.70,.80), ev*.8); float rim = pow(max(dot(normalize(vD), normalize(uSunDir*vec3(1.,.4,1.))), 0.), 3.); lit = mix(lit, vec3(1.12,.56,.24), rim*max(low*.55, uLow*.92)); body = mix(body, mix(body, vec3(.86,.38,.26), .75), rim*uLow); float tw = 4.*uNight*(1.-uNight); vec3 last = mix(mix(uSkyLow, uSkyMid, .5)*vec3(1.12,1.02,1.02), vec3(.86,.55,.40)*.8, .6*(1.-smoothstep(.04,.24,y))); lit = mix(lit, last, tw*.85); body = mix(body, mix(uSkyMid, uSkyLow, .3)*vec3(.84,.78,.88), tw*.8); under = mix(under, mix(uSkyTop, uSkyMid, .5)*vec3(.80,.76,.86), tw*.8); vec3 moon = mix(vec3(1.), vec3(.80,.90,1.22), smoothstep(.7,1.,uNight)); lit *= moon; body *= moon; under *= moon*mix(1., .82, smoothstep(.7,1.,uNight)); } // a low sun leaves the clouds in shade and catches only the edges near it
        // high thin cloud: a few long dry strokes, and a great deal of open sky
        float aw = az-dot(tn, uBank[3].xy)+uBank[3].w; vec2 cp = vec2(aw*3., y*1.9+sin(aw*12.566)*.12); float st1 = texture2D(uNoise, cp).r + (texture2D(uCloudTex, vec2(aw*6., y*4.5)).g-.5)*.24-(1.-uBank[3].z)*.3; float wsp = smoothstep(.63,.80,st1)*smoothstep(.16,.32,y)*(1.-smoothstep(.55,.85,y)); col = mix(col, lit, wsp*.3);
        float m1 = wsp, m2 = 0.;
        // heaps, three banks of them: far and tall and half lost in the haze, nearer ones over them, and small flat ones high up. What a heap looks like is painted once (heapTexture); here it is set down, lit from where the sun stands and drawn in three tones
        { vec2 fl = d.xz/max(length(d.xz), 1e-4); vec3 L = normalize(vec3(dot(uSunDir.xz, tn), uSunDir.y+.12, -dot(uSunDir.xz, fl)*.38)); /* even with the sun behind the eye a painter keeps a shaded side */ float hot = pow(clamp(sd, 0., 1.), 5.), noon = day*(1.-dusk)*smoothstep(.10, .42, uSunDir.y); vec3 b1 = mix(body, vec3(.55,.68,.83), noon*.8), u1 = mix(under, vec3(.36,.50,.69), noon*.8); /* by day the shaded side is blue air, not grey paper */
        for(int i=0;i<3;i++){ float fi = float(i), a = az-dot(tn, uBank[i].xy)+uBank[i].w, N = 8.-fi, big = texture2D(uCloudTex, vec2(a*4., y*1.6+fi*.3)).r-.55, fine = texture2D(uCloudTex, vec2(a*15., y*5.2+fi*.2)).r-.55, wd = texture2D(uCloudTex, vec2(a*5.+fi*.4, y*7.)).g-.5;
          for(int j=-1;j<2;j++){ float c = floor(a*N)+float(j), n = mod(c, N)+1.+fi*17., h1 = fract(sin(n*12.9898)*43758.5453), h2 = fract(h1*61.7+n*.37), h3 = fract(h2*47.3+n*.13), h4 = fract(h3*53.9+n*.71); if(h4 > (.34+uCloud*(i == 0 ? .62 : .46))) continue;
            float w = i == 0 ? mix(.095, .155, h1) : i == 1 ? mix(.085, .135, h1) : mix(.05, .10, h1), b0 = i == 0 ? mix(.004, .035, h3) : i == 1 ? mix(.10, .19, h3) : mix(.30, .44, h3);
            vec2 u = vec2((a-(c+.5+(h2-.5)*.7)/N)/w+.5, (y-b0)/(w*3.1416)*(i == 2 ? 1.5 : 1.)+.10); u += vec2(big*.030+fine*.010+wd*.010*(1.-u.y), big*.020+fine*.012); if(u.x < .004 || u.x > .996 || u.y < .004 || u.y > .996) continue; float turn = h1*7. < 3.5 ? -1. : 1.; if(turn < 0.) u.x = 1.-u.x;
            float k = floor(h2*(i == 2 ? 3. : 5.)); k = i == 2 ? 3.+k+step(.5, k) : (k < 4. ? k : 7.); vec4 q = textureLod(uHeaps, (vec2(mod(k, 4.), floor(k/4.))+u)*vec2(.25, .5), 0.);
            float A = q.a+fine*.10, gone = (1.-uBank[i].z)*.55+smoothstep(.04, .22, big+wd*.4)*.10*fi, foot = smoothstep(.055, .22+.10*fi, u.y+fine*.06+wd*.05), mask = smoothstep(.50+gone, .555+gone+.05*fi+.10*(1.-foot), A)*mix(.0, 1., foot); if(mask < .004) continue;
            vec3 nn = vec3((q.rg*2.-1.)*vec2(turn, 1.), 0.); nn.z = sqrt(max(0., 1.-dot(nn.xy, nn.xy))); float sh = dot(normalize(nn+vec3(0.,0.,.12)), L)*.46+(q.b-.5)*.95+(u.y-.36)*.50+fine*.10+.27+.17*(1.-smoothstep(.1, .6, uSunDir.y)), thin = 1.-smoothstep(.5, .92, q.a);
            vec3 cc = mix(u1, b1, smoothstep(.22, .32, sh)); cc = mix(cc, mix(b1, lit, .5), smoothstep(.38, .45, sh)); cc = mix(cc, lit, smoothstep(.54, .62, sh)); cc = mix(cc, lit*1.06+uSunCol*.10*day, hot*thin*.8); cc = mix(cc, col, i == 0 ? .16+.44*(1.-smoothstep(.02, .30, y)) : .06+.30*(1.-foot));
            col = mix(col, cc, mask*(i == 2 ? .80 : .96)); m2 = max(m2, mask); } } }
        m1 = max(m1, m2);
        // ink reading of the sky
        float tone = .93 + .07*texture2D(uNoise, vec2(az*2.,y*2.)).r; vec3 ink = uPaper*tone; ink = mix(ink, uPaper*1.06, m1*.7); ink = mix(ink, mix(uPaper, uInk, .32), smoothstep(.1,.9,y)*.55);
        ink = mix(ink, ink*vec3(.42,.46,.6), uNight*.8); ink += st*uNight*.4; ink = mix(ink, vec3(.78,.24,.16), smoothstep(.9988,.9992,sdr)*day);
        // far mountains to the north, sea haze to the south
        float north = smoothstep(.35,-.35,d.z);
        for(int i=0;i<3;i++){ float fi=float(i); float r = north*ridge(az+fi*.37, 1.1+fi*.9, .24-fi*.055)-.035-fi*.012; float k = smoothstep(r+.004,r,y); float r2 = north*ridge(az+fi*.37+.004, 1.1+fi*.9, .24-fi*.055)-.035-fi*.012; float sk = az+(r-y)*.42+(texture2D(uNoise, vec2(az*5.,y*5.)).r-.5)*.02; float slope = smoothstep(-.0016,.0016,ridge(sk+fi*.37+.004, 1.1+fi*.9, .24-fi*.055)-ridge(sk+fi*.37, 1.1+fi*.9, .24-fi*.055)+(texture2D(uCloudTex, vec2(az*9.,y*6.)).b-.5)*.002); vec3 mc = mix(uFogCol, uSkyTop*vec3(.80,.72,.62), .22+fi*.15); mc = mix(mc*vec3(.93,.92,.97), mix(mc, uSkyLow, .22), slope); mc = mix(mc, uFogCol, smoothstep(.0,-.12,y-r)*.55); col = mix(col, mc, k*north); ink = mix(ink, mix(uPaper,uInk,.12+fi*.11)*(1.-uNight*.4), k*north*smoothstep(r-.16,r,y)); }
        col = mix(col, uFogCol, smoothstep(.03,-.05,y));
        vec3 o = mix(col, ink, uSkyInk); o = mix(o, vec3(dot(o,vec3(.35,.5,.15)))*vec3(1.16,.98,.74), uSepia); gl_FragColor = vec4(o,1.);
      }`,
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), this.mat); this.dome.frustumCulled = false; this.dome.renderOrder = -10;
    scene.add(s, s.target, this.close, this.close.target /* after the sun: the shader knows them by their number */, this.hemi, this.dome);
  }
  /** hour 0-24; focus = shadow centre */
  private last = NaN;
  /** Three banks of cloud and the thin ones above them. Each goes with the breeze for LIFE seconds, from upwind of where it was painted to downwind; then it has melted away and comes back as another. So the picture is never drawn out further than a third, and a wind that turns bends their way and moves nothing at once. */
  private readonly banks = LIFE.map((_, i) => new THREE.Vector4(NaN, 0, 1, FIRST[i])); private age = [0.34, 0.58, 0.46, 0.7];
  /** `s` seconds of wind. The one place where the way of the clouds and of their shadows is added up. */
  private blow(s: number) {
    const w = breezeAt(U.uTime.value), l = Math.hypot(w[0], w[1]), x = w[0] / l, z = w[1] / l; U.uWay.value.x += w[0] * SHADE * s; U.uWay.value.y += w[1] * SHADE * s;
    this.banks.forEach((b, i) => { const g = (this.age[i] += s / LIFE[i]); if (g >= 1 || Number.isNaN(b.x)) { if (g >= 1) b.w = (b.w + 0.618 * Math.ceil(g)) % 1; const a = (this.age[i] = g % 1), k = PACE[i] * LIFE[i] * (a - 0.5); b.x = x * k; b.y = z * k; } else { b.x += x * PACE[i] * s; b.y += z * PACE[i] * s; } b.z = smooth(0, 0.16, this.age[i]) * (1 - smooth(0.84, 1, this.age[i])); });
  }
  /** The light of another hour for one picture. No cloud moves on for it, and the next frame finds the way back by itself. */ still(hour: number, focus: THREE.Vector3) { const w = U.uWay.value.clone(), d = DAY.hour; this.last = NaN; this.set(hour, focus, 0); this.last = NaN; U.uWay.value.copy(w); DAY.hour = d; }
  set(hour: number, focus: THREE.Vector3, skyInk: number, dt = 0) {
    if (hour < 6 && this.last > 18) DAY.day++; DAY.hour = hour; this.blow(dt + (Number.isNaN(this.last) ? 0 : ((hour - this.last + 24) % 24) * 32)); this.last = hour; // the clouds move on with the day too
    let i = 0; while (i < K.length - 2 && K[i + 1].h <= hour) i++;
    const a = K[i], b = K[i + 1], t = (hour - a.h) / (b.h - a.h);
    mixHex(this.sun.color, a.sun, b.sun, t); this.sun.intensity = lerp(a.si, b.si, t); mixHex(this.hemi.color, a.hs, b.hs, t); mixHex(this.hemi.groundColor, a.hg, b.hg, t); this.hemi.intensity = lerp(a.hi, b.hi, t);
    mixHex(U.uSkyTop.value, a.top, b.top, t); mixHex(U.uSkyMid.value, a.mid, b.mid, t); mixHex(U.uSkyLow.value, a.low, b.low, t); mixHex(U.uFogCol.value, a.fog, b.fog, t); U.uNight.value = lerp(a.night, b.night, t); U.uSunCol.value.copy(this.sun.color); U.uSunK.value = this.sun.intensity; colourKeys();
    const day = ((hour - 5.6) / 13.6) * Math.PI, isDay = hour > 5.4 && hour < 19.5, na = (((hour + 24 - 19.4) % 24) / 10.2) * Math.PI;
    // the sun of a painter: it never climbs higher than 45 degrees, so walls are lit below their eaves and slopes fall into planes. Only round the bout ring, whose stage is painted for a high one, it stands where it used to
    const up = Math.max(0.1, Math.sin(day)), hi = 1 - smooth(45, 110, Math.hypot(focus.x - RING.x, focus.z - RING.z));
    U.uEave.value = 0.55 * (1 - hi);
    const dir = isDay ? new THREE.Vector3(Math.cos(day) * 0.86, (up * 0.9) / (1 + 0.62 * up * (1 - hi)) + 0.06, 0.62 - 0.12 * hi) : new THREE.Vector3(Math.cos(na) * 0.8, Math.max(0.16, Math.sin(na)) * 0.8 + 0.1, 0.45);
    dir.normalize(); U.uSunDir.value.copy(dir); U.uLow.value = isDay ? (1 - smooth(0.2, 0.42, dir.y)) * clamp(this.sun.intensity / 1.4) : 0; U.uGraze.value = U.uLow.value; (this.mat.uniforms.uMoon.value as THREE.Vector3).copy(isDay ? dir.clone().negate() : dir); this.mat.uniforms.uSkyInk.value = skyInk;
    // a bout has a light of its own (post.ts): orange patches on the palisade would be read as fire
    { const q = U.uFore.value * U.uLow.value; if (q > 0.001) { this.sun.color.lerp(A.setHex(0xd4a49e), q); this.sun.intensity = lerp(this.sun.intensity, 1.35, q); this.hemi.intensity = lerp(this.hemi.intensity, 1.65, q); U.uSunCol.value.copy(this.sun.color); U.uLow.value *= 1 - U.uFore.value; } }
    this.dir.copy(dir); /* what is further off gets its shadow anew in every second picture; at once after a leap */ if (++this.turn & 1 || focus.distanceToSquared(this.far) > 9 || dir.dot(this.farDir) < 0.99999) { this.far.copy(focus); this.farDir.copy(dir); this.pin(this.sun, focus, 190); this.sun.shadow.needsUpdate = true; }
    this.hemi.position.set(O.x, 1, O.z); /* three.js takes the way from the middle of the drawing to this light for `up` */
  }
}
