import * as THREE from 'three';
import { HALF, LAKES } from '../world/layout';
import type { Terrain } from '../world/terrain';
import { INK_PARS, U } from './ink';

const frag = `varying vec3 vWP; varying float vFlow; uniform sampler2D uHeight; uniform vec3 uSkyTop,uSkyMid,uSkyLow; ${INK_PARS}
float land(vec2 q){ return max(abs(q.x),abs(q.y))>${HALF}. ? -12. : texture2D(uHeight, q/${(HALF * 2).toFixed(1)}+.5).r; }
void main(){
  vec2 p = vWP.xz; float g = texture2D(uHeight, p/${(HALF * 2).toFixed(1)}+.5).r; if(max(abs(p.x),abs(p.y))>${HALF}.) g=-12.;
  float dep = vWP.y - g; if(dep < -.02) discard;
  float t = uTime; vec2 fl = vec2(0.,1.)*vFlow;
  float n1 = texture2D(uNoise, p/31. + vec2(t*.011, t*.007) - fl*t*.05).r, n2 = texture2D(uNoise, p/9.3 - vec2(t*.021,-t*.013) - fl*t*.12).r, n3 = texture2D(uNoise, p/3.1 + vec2(-t*.03,t*.024)).r;
  vec3 V = normalize(uCam - vWP); vec3 N = normalize(vec3((n1-.5)*.13+(n2-.5)*.13, 1., (n2-.5)*.14-(n3-.5)*.10));
  float fr = pow(1.-max(dot(V,N),0.), 4.);
  // four flat blues, laid side by side with a soft brush, never blended to a gradient
  float db = dep + (n2-.5)*1.5 + (n1-.5)*1.2; vec3 day = mix(vec3(.36,.64,.55), vec3(.13,.43,.46), smoothstep(.5,1.1,db)); day = mix(day, vec3(.055,.27,.36), smoothstep(2.3,3.1,db)); day = mix(day, vec3(.03,.17,.27), smoothstep(5.4,6.8,db));
  float lum = dot(uSunCol,vec3(.33))*(1.-uNight*.82); day *= mix(vec3(1.), uSunCol, .35)*(.35+.75*lum);
  vec3 R = reflect(-V,N); vec3 sky = mix(uSkyLow,uSkyMid,smoothstep(0.,.25,R.y)); sky = mix(sky,uSkyTop,smoothstep(.2,.8,R.y));
  sky = mix(sky, uSkyMid*.86, .62);
  // reflections come in broken patches; the low angle of the eye flattens them into level strokes
  float dist = distance(uCam,vWP), far = smoothstep(30.,260.,dist); float rs = mix(texture2D(uNoise, p*vec2(.052,.075)+vec2(t*.006,t*.004)).r*.62 + texture2D(uPaint, p*vec2(.022,.04)-vec2(t*.003,0.)).g*.38, texture2D(uNoise, p*vec2(.011,.02)+vec2(t*.003,0.)).r, far);
  vec3 col = mix(day, sky, clamp(.05+fr*.62,0.,.66));
  // the banks and hills stand on their heads in it, broken by the swell
  { vec3 rd = normalize(vec3(-V.x, max(V.y,.012), -V.z)); float hit = 0., s = 5.; float wob = (n2-.5)*5.+(rs-.5)*7.; for(int i=0;i<9;i++){ vec2 q = p+rd.xz*s; float hq = land(q), top = hq+(hq > vWP.y+.8 ? 5.5 : 0.); float up = top-(vWP.y+rd.y*s+wob*min(1.,s*.02)); if(up > 0.){ hit = smoothstep(0., .6+s*.022, up); break; } s *= 1.55; } if(hit > .01 && vFlow < .5){ float fd = 1.-exp(-pow(s*uFog*1.4,1.9)); vec3 bank = mix(vec3(.115,.150,.070), vec3(.20,.17,.115), smoothstep(40.,160.,s))*(.35+.75*lum)*mix(vec3(1.),uSunCol,.3); col = mix(col, mix(bank, uFogCol, clamp(fd,0.,.8)), hit*(.44+.3*fr)*(1.-smoothstep(.60,.66,rs))); } }
  // a few level strokes of sky, thinner and closer with distance
  { float ln = texture2D(uPaint, vec2(p.x*.013+n1*.06, p.y*.075+n2*.02)+vec2(t*.002,-t*.004)).g*.5+texture2D(uNoise, p*vec2(.012,.030)+vec2(t*.003,0.)).r*.5; col = mix(col, mix(sky, vec3(.93,.97,.96)*(.4+.6*lum), .35), smoothstep(.665,.68,ln)*(.05+.22*fr)*(1.-smoothstep(150.,420.,dist))); }
  float sp = pow(max(dot(R,uSunDir),0.), 90.); col = mix(col, vec3(1.,.985,.93)*(.5+.6*lum), smoothstep(.3,.42,sp*(.6+rs*.8))*(.85-.3*uNight));
  // brushed wave strokes
  float w = abs(fract(p.y*.16 + p.x*.02 + n1*1.7 - t*.05) - .5); float stroke = smoothstep(.035,.0,w)*smoothstep(.52,.62,n2)*smoothstep(260.,40.,dist)*(1.-step(.5,abs(vFlow)));
  float gl = smoothstep(.81,.83,rs+(n3-.5)*.2)*(1.-smoothstep(90.,300.,dist)); col = mix(col, mix(col*1.5+.07, vec3(.93,.97,.96)*(.4+.6*lum), .35), max(stroke*.24, gl*.06));
  // a dark waterline under every bank
  col *= mix(vec3(.50,.56,.60), vec3(1.), smoothstep(.10,.55,dep+(n2-.5)*.25));
  // foam breathes in and out along the shore
  float sh = dep + (n2-.5)*.35; float lap = sin(t*.7 + n1*9. - dep*5.5)*.5+.5; float foam = smoothstep(.2,.0,sh) + smoothstep(.78,.86,lap)*smoothstep(.8,.2,sh)*.5; foam = clamp(foam*smoothstep(.3,.55,n3+.12),0.,1.);
  col = mix(col, vec3(.96,.97,.9)*(.42+.58*lum), foam*.85);
  // ink reading
  float rv = revealAt(p); float f = 1.-exp(-pow(dist*uFog*1.4,1.9));
  float iw = smoothstep(.05,.0,abs(fract(p.y*.11+p.x*.013+n1*1.5-t*.03)-.5))*smoothstep(.48,.6,n2);
  float bnd = smoothstep(.09,.0,abs(fract(dep*.55-t*.08+n1*.4)-.5))*smoothstep(3.4,.6,dep);
  vec3 ink = mix(uPaper*.95, uInk, .10+.12*smoothstep(0.,7.,dep)+iw*.42*(1.-f)+bnd*.34*(1.-f)); ink = mix(ink, uPaper*(1.-uNight*.45), clamp(f*1.1,0.,.92)); ink *= 1.-uNight*.3;
  col = mix(col, uFogCol, clamp(f*.95,0.,.9));
  float edge = rv*(1.-rv)*4.; vec3 o = mix(ink, col*(1.-edge*.35), rv);
  float rim = smoothstep(${(HALF - 74).toFixed(1)}, ${(HALF - 6).toFixed(1)}, max(abs(p.x),abs(p.y))+(n1-.5)*46.); o = mix(o, mix(uPaper*(1.-uNight*.5), uFogCol, smoothstep(30.,230.,dist)*rv), rim);
  o = mix(o, vec3(dot(o,vec3(.35,.5,.15)))*vec3(1.16,.98,.74), uSepia);
  float al = mix(.5+.5*smoothstep(0.,.5,dep), 1., max(smoothstep(.3,2.2,dep), rim)); al = max(al, foam); gl_FragColor = vec4(o, al);
}`;
const vert = `varying vec3 vWP; varying float vFlow; attribute float flow; uniform float uTime; void main(){ vec4 w = modelMatrix*vec4(position,1.); vFlow = flow; if(flow<.5) w.y += .05*sin(w.x*.21+uTime*.9)+.05*sin(w.z*.17-uTime*.7); vWP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;

export class Water {
  sea: THREE.Mesh; group = new THREE.Group(); mat: THREE.ShaderMaterial;
  /** While a burst stands behind somebody the water is painted before both: it is see-through and comes last otherwise, and went straight across the burst in a pale band. */
  under(b: boolean) { if (b === !this.mat.transparent) return; this.mat.transparent = !b; for (const m of this.group.children) m.renderOrder = b ? 0.3 : 2; }
  constructor(t: Terrain) {
    this.mat = new THREE.ShaderMaterial({ transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.ConstantAlphaFactor, blendAlpha: 0.8, uniforms: { ...U, uForce: { value: 0 } } as any, vertexShader: vert, fragmentShader: frag });
    const mk = (g: THREE.BufferGeometry, flow: number) => { g.setAttribute('flow', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(flow), 1)); const m = new THREE.Mesh(g, this.mat); m.renderOrder = 2; return m; };
    const g = new THREE.PlaneGeometry(HALF * 3, HALF * 3, 90, 90); g.rotateX(-Math.PI / 2); this.sea = mk(g, 0); this.sea.frustumCulled = false; this.group.add(this.sea);
    for (const L of LAKES) { const d = new THREE.CircleGeometry(L.r + 18, 48); d.rotateX(-Math.PI / 2); const m = mk(d, 0); m.position.set(L.x, L.level, L.z); this.group.add(m); }
    // upper river ribbon, including the falls
    const r = t.rivers.find(q => q.id === 'upper')!, pos: number[] = [], ix: number[] = [];
    r.pts.forEach((p, i) => { const a = r.pts[Math.max(0, i - 1)], b = r.pts[Math.min(r.pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), w = p[3] + 3; for (const s of [-1, 0, 1]) pos.push(p[0] - (dz / l) * w * s, p[2], p[1] + (dx / l) * w * s); if (i) { const k = i * 3; for (const o of [0, 1]) ix.push(k + o, k + o + 1, k - 3 + o, k - 3 + o, k + o + 1, k - 2 + o); } });
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setIndex(ix.reverse()); this.group.add(mk(rg, 1));
  }
  update(level: number) { this.sea.position.y = level; U.uTide.value = level; }
}
