// Warm air on its way up: over every fire, over the lifts of the land and where a jet of flame has just burnt. A glider steers for it, so it has to be seen from the street, from far off and from above. The strokes are drawn in tools/blender/fx/warm.py; here they are stretched, thinned round people and coloured.
import * as THREE from 'three';
import { Flip } from './flip';
import { WARM } from './fx.warm.data';
import { HOME, O } from '../core/origin';
import { U } from '../render/ink';
export interface Column { x: number; y: number; z: number; r: number; h: number; k: number; life: number; /** how long it has been there; without it, always */ t?: number }
/** The jets have to be out and the leap begun before the air over the spot goes up; it climbs this fast, in metres a second; and the last seconds of it leave the ground from below. */
export const WARM_LATE = 0.5; const CLIMB = 11, GOES = 1.6, FAR = 170, FPS = 12, DRAWINGS = 12, ROUND = 5;
/* uA: how much has gone from below, how far up it has got, how high, how wide. uB: whoever must stay clear of it (the chest), and how wide a space. uC.x how far it has climbed since the drawing changed; uC.yzw the chest of whoever walks with them */
const BEND = `{ float u = aT.y+uC.x; p.y += uC.x; p *= vec3(uA.w, uA.z, uA.w); vec3 q = (modelMatrix*vec4(p,1.)).xyz, d = q-cameraPosition; float L = length(d), hd = max(dot(d.xz,d.xz), 1e-4), k = smoothstep(uA.x-.02, uA.x+.12, u)*(1.-smoothstep(uA.y-.14, uA.y, u))*smoothstep(2.4, 6., L)*(1.-smoothstep(${FAR - 30}., ${FAR}., L));
 for(int i = 0; i < 2; i++){ vec4 B = i == 0 ? uB : vec4(uC.yzw, .6); vec3 e = B.xyz-cameraPosition; float s = max(dot(e.xz,d.xz)/hd, 0.), m = min(length(vec2((e.x*d.z-e.z*d.x)/sqrt(hd), max(abs(d.y*s-e.y)-1.9, 0.))), length(vec2(distance(q.xz, B.xz), max(abs(q.y-B.y)-1.9, 0.)))); if(B.w > 0. && distance(q, B.xyz) < 16.) k *= smoothstep(B.w, B.w*1.9, m); } /* nothing of it before, behind or about them, as the eye sees it now */
 k *= aT.x; p += n*k*max(.05, L*.0034)*(1.55-1.05*min(1., u*1.1)) /* thick where it leaves the fire and thinner and thinner on its way up, so one sees where it comes from */; vCut = k < .03 ? 1. : 0.; }`;
const LOOK = `vec4 look(){ float f = abs(dot(normalize(vN), normalize(vE))), w = max(fwidth(f), .05), u = vT.y; float far = (.30+.70*smoothstep(12., 50., length(vE)))*(1.-uNight); vec3 rim = mix(vec3(.80,.33,.07), vec3(.84,.46,.16), u)*(1.-.30*far), core = mix(mix(vec3(1.36,.98,.46), vec3(1.38,1.24,.94), smoothstep(.05,.40,u)), vec3(1.26,.70,.22), far*.9) /* cream on a pale sky or a red cliff is nothing from afar */; return vec4(mix(rim, core, smoothstep(.58-w, .58+w, f))*mix(vec3(1.), vec3(.74,.66,.62), uNight), 1.); }`;
export class Warm {
  private f: Flip; private near: { c: Column; d: number }[] = []; /** how wide a space stays clear of it round whoever plays: more under a wing */ room = 0.75; /** whoever walks with them stays clear of it too */ pal: { x: number; y: number; z: number } | null = null;
  constructor(g: THREE.Group) { this.f = new Flip(g, WARM, { frag: LOOK, bend: BEND, under: true, order: 4.7 }, 6); }
  /** `me`: whoever plays. */
  show(all: Column[][], t: number, me: { x: number; y: number; z: number } | null) {
    const B = U.uBreeze.value;
    const e = U.uCam.at, N = this.near; N.length = 0; for (const L of all) for (const c of L) { const d = Math.hypot(c.x - e.x, c.z - e.z); if (d < FAR && (c.t === undefined || c.t > WARM_LATE)) N.push({ c, d }); } N.sort((a, b) => a.d - b.d); this.f.begin();
    const at = Math.floor(t * FPS) / FPS, pal = this.pal; for (const { c } of N) { const w = (c.x - HOME.x) * 0.37 + (c.z - HOME.z) * 0.61, n = ((at * c.k * ROUND) / c.h + Math.abs(w)) * DRAWINGS, top = c.t === undefined ? 1.2 : ((c.t - WARM_LATE) * CLIMB) / c.h + 0.06, gone = c.life < GOES ? 1.15 * (1 - c.life / GOES) : -1, X = Math.sin(w), Z = Math.cos(w), lean = (1.7 * c.r) / c.h, a = B.x * lean, b = B.y * lean;
      if (!this.f.put(Math.floor(n), c.x, c.y, c.z, X, -(X * a + Z * b), Z, 1, { /* it leans with the breeze, by no more than still stands over the ground where it lifts */ up: [a, 1, b], a: [gone, Math.min(1.2, top), c.h, c.r], b: me ? [me.x - O.x, me.y + 0.2, me.z - O.z, this.room] : [0, 0, 0, 0], c: [(n % 1) / (DRAWINGS * ROUND), pal ? pal.x - O.x : 0, pal ? pal.y + 1.15 : -999, pal ? pal.z - O.z : 0] })) break; }
    this.f.end();
  }
  clear() { this.f.begin(); this.f.end(); }
}
