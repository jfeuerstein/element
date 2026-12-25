// A lamp that is lit for somebody: a hard bright heart, two flat rings of light round it, and a real light for whoever stands under it. It is seen from the other shore, so its rings grow with the distance.
import * as THREE from 'three';
import { clamp } from '../../core/math';
import { U } from '../../render/ink';
import type { Co, Game } from '../game';
const G = new THREE.PlaneGeometry(2, 2);
export class Flare {
  /** For the pool of lights in world.ts. */ lamp: { live: true; k: number; x: number; y: number; z: number; r: number }; private m: THREE.ShaderMaterial; private q: THREE.Mesh; private a = 0; private t = 0;
  constructor(sc: THREE.Scene, private at: THREE.Vector3, private size = 1, col = 0xffc46a) {
    this.lamp = { live: true, k: 0, x: at.x, y: at.y, z: at.z, r: 0.5 };
    // it adds light and leaves the alpha of what is behind it alone (docs/STYLE.md): it is neither leaf nor water
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uA: { value: 0 }, uC: { value: new THREE.Color(col) }, uT: { value: 0 }, uN: U.uNight },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 vP; uniform float uA, uT, uN; uniform vec3 uC; void main(){ float r = length(vP), w = fwidth(r)*1.5 + .02, n = mix(.35, 1., uN), e = max(0., 1.-r);
        /* the flame, and round it light that thins out to nothing: no rim anywhere, or it is a cloud */ float h = 1.-smoothstep(.13-w, .13+w, r), g = (.62*exp(-r*r*26.) + .30*exp(-r*r*7.)*n + .10*exp(-r*2.6)*n)*e*e*(3.-2.*e);
        g *= 1.+.05*sin(uT*2.3)*sin(uT*1.1); gl_FragColor = vec4((vec3(1.5,1.32,.95)*h + mix(uC, vec3(1.,.86,.62), .35)*g)*uA, 0.); }` });
    this.q = new THREE.Mesh(G, this.m); this.q.position.copy(at); this.q.renderOrder = 6; this.q.visible = false; this.q.onBeforeRender = (_r, _s, cam) => { const p = (cam as THREE.PerspectiveCamera).position, d = p.distanceTo(this.at); this.q.quaternion.copy(cam.quaternion); this.q.scale.setScalar(this.size * (1.1 + d * 0.020)); this.q.updateMatrixWorld(true); this.q.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, this.q.matrixWorld); }; this.q.frustumCulled = false; sc.add(this.q);
  }
  /** How bright it is. */ get level() { return this.a; }
  /** Seen from close by its light lies over the frame of the lamp, and not behind it. */ close(on: boolean) { this.m.depthTest = !on; }
  /** a: how bright it should be now, 0 to 1. A shutter is quick: it opens at once and closes nearly so. */
  set(a: number, dt: number) { this.t += dt; const k = 1 - Math.exp(-(a > this.a ? 26 : 13) * dt); this.a += (a - this.a) * k; if (this.a < 0.004) this.a = 0; this.q.visible = this.a > 0; this.m.uniforms.uA.value = this.a; this.m.uniforms.uT.value = this.t; this.lamp.k = this.a * 2.2; }
}
/**
 * One lamp speaks and the other answers. Whoever plays opens the shutter by holding a key, for as long as the key is held; after a pause the other side sends the same back, short for short and long for long, and the last time one flash more.
 * Nobody has to: with no key pressed the lamp does what was agreed, twice short, and that is the whole of it. `end` gets how many flashes the player sent last, 0 for none.
 */
export function* signal(g: Game, mine: Flare, theirs: Flare, o: { rounds: number; /** at the first moment, and when the first answer has come */ ask(): void; got(): void; /** both are lit, and stay so */ both(): void; /** at every picture; it is not over before this says so */ each(): boolean; end(n: number): void }): Co {
  const w = g.w, I = g.inp, SHORT: [number, number][] = [[0.5, 0.45], [0.5, 0]]; let last = w.time, turn: 'me' | 'they' | 'both' = 'me', round = 0, t = 0, own: [on: number, off: number][] = [], lit = false, script: [number, number][] | null = null, k = 0, sent = 0, asked = false;
  /** Is it lit so long after the beginning of these flashes? null: they are over. */ const runs = (l: [number, number][], at: number) => { for (const [on, off] of l) { if (at < on) return true; at -= on; if (at < off) return false; at -= off; } return null; };
  yield () => {
    const dt = Math.min(0.1, w.time - last); last = w.time; t += dt; if (!asked) { asked = true; o.ask(); }
    const key = I.down('use') || I.down('jump') || I.down('strike'); let a = turn === 'both' ? 0.8 : key ? 1 : 0, b = turn === 'both' ? 0.8 : 0;
    if (turn === 'me') {
      if (script) { const q = runs(script, t); if (q === null) { own = script; script = null; turn = 'they'; t = -0.9; } else a = q ? 1 : 0; }
      else {
        if (key && !lit) { own.push([0, 0]); t = 0; g.au.play('tick'); } else if (!key && lit) { t = 0; g.au.play('tick'); } lit = key; const f = own[own.length - 1]; if (f) f[key ? 0 : 1] += dt;
        if (f && !key && (t > 1.3 || own.length >= 7)) { sent = own.length; turn = 'they'; t = -0.5; } else if (!f && t > (round ? 4.5 : 7)) { if (round) { turn = 'both'; t = 0; } else script = SHORT, t = 0; }
      }
    }
    if (turn === 'they') { k ||= 1; const l = own.map(([on, off], i): [number, number] => [clamp(on, 0.24, 1.6), i < own.length - 1 ? clamp(off, 0.2, 1.1) : 0.45]); if (round === o.rounds - 1) l.push([0.55, 0]); const q = t < 0 ? false : runs(l, t); b = q ? 1 : 0; if (q === null) { if (!round) o.got(); round++; own = []; lit = key; t = 0; turn = round >= o.rounds || !sent ? 'both' : 'me'; } }
    mine.set(a, dt); theirs.set(b, dt); if (turn === 'both') o.both(); return o.each() && turn === 'both' && t > 3;
  };
  o.end(sent);
}
