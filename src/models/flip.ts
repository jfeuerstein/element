// Effects sculpted in Blender and shown one drawing after another, 14 a second. The shapes are packed by tools/blender/fx (see common.py there): every drawing is a mesh of its own.
// Use: const F = new Flip(group, PACK, { frag: 'vec4 look(){ ... }', order: 4.7 }, 6);  once per frame: F.begin(); F.put(drawing, x, y, z, dx, dy, dz, size, { roll, a, b }); F.end();
// In `frag`: vN normal and vE direction to the eye (both in the world), vP the point as sculpted (z is the way it flies), vT the two baked values 0-1, uA uB uC four free numbers each; `look()` returns colour and cover.
import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import { O } from '../core/origin';
import { NOT_FIGURE, U } from '../render/ink';
/** `f` lists the points and triangles of each drawing, `lo` and `hi` the box they lie in. */
export interface FlipPack { f: number[][]; lo: number[]; hi: number[]; z: string }
const DONE = new Map<FlipPack, THREE.BufferGeometry[]>();
/** The drawings of a pack, unpacked once however many ask for them. */
export function flipFrames(h: FlipPack): THREE.BufferGeometry[] {
  const had = DONE.get(h); if (had) return had;
  const b = unzlibSync(Uint8Array.from(atob(h.z), c => c.charCodeAt(0))); let N = 0, T = 0; for (const [n, t] of h.f) { N += n; T += t; }
  let at = 0; const u16 = (rows: number, cols: number) => { const a = new Uint16Array(rows * cols); for (let c = 0; c < cols; c++) { const lo = at, hi = at + rows; for (let i = 0; i < rows; i++) a[i * cols + c] = b[lo + i] | (b[hi + i] << 8); at += rows * 2; } return a; }, u8 = (rows: number) => b.subarray(at, (at += rows));
  const P = u16(N, 3), I = u16(T * 3, 1), nx = u8(N), ny = u8(N), t0 = u8(N), t1 = u8(N), out: THREE.BufferGeometry[] = []; let v = 0, q = 0;
  for (const [n, t] of h.f) {
    const p = new Float32Array(n * 3), no = new Float32Array(n * 3), tv = new Uint8Array(n * 2), ix = new Uint16Array(t * 3); const l = [0, 0, 0]; let top = 0;
    for (let i = 0; i < n; i++, v++) {
      for (let k = 0; k < 3; k++) { l[k] = (l[k] + P[v * 3 + k]) & 4095; p[i * 3 + k] = h.lo[k] + (l[k] / 4095) * (h.hi[k] - h.lo[k]); }
      let x = nx[v] / 127.5 - 1, y = ny[v] / 127.5 - 1; const w = 1 - Math.abs(x) - Math.abs(y); if (w < 0) { const u = x; x = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(u)) * (y < 0 ? -1 : 1); } const m = Math.hypot(x, y, w) || 1; no[i * 3] = x / m; no[i * 3 + 1] = y / m; no[i * 3 + 2] = w / m; tv[i * 2] = t0[v]; tv[i * 2 + 1] = t1[v];
    }
    /* a corner is stored as how far it lies behind the newest point: nought means a new one */
    for (let i = 0; i < t * 3; i++, q++) { const c = I[q]; ix[i] = top - c; if (!c) top++; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(no, 3)); g.setAttribute('aT', new THREE.BufferAttribute(tv, 2, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); out.push(g);
  }
  DONE.set(h, out); return out;
}
export interface FlipLook {
  /** body of the drawing: must define `vec4 look()`. Cover under one half is cut away, over it the mesh is solid, unless `clear` is set */ frag: string;
  /** light or colour round it: must define `vec4 halo(float f)`, f is 1 where the hull faces the eye and 0 at its outer edge, and how wide the hull stands off, in metres */ halo?: string; wide?: number;
  /** a line round the whole drawing, crisp and one colour: must define `vec4 edge()`; and how thick it is, in metres. Thin tips get a thinner one */ edge?: string; line?: number;
  /** see-through: `look().a` is laid over what is behind, but never over its own far side */ clear?: boolean;
  /** with `clear`: cover under this only tints what is behind, which keeps its own drawing, lines and light; from this on it is a body with a mark of its own */ veil?: number; /** a single sheet, seen from both sides */ both?: boolean;
  /** when it is drawn: 4.7 goes over people and sea, true to its depth */ order?: number;
  /** drawn after the world but before the people: whoever it breaks on is read against it, from every side. The sea must be drawn before it (`Effects.backed`) */ behind?: boolean;
  /** never laid over a person, whichever of the two is nearer the eye: dust at somebody's heels lies round them and hides nothing of them */ under?: boolean;
  /** true to its depth but that many metres further off: a leg kicked into it is drawn in front, not swallowed with the boot left over */ back?: number;
  /** more code for the points: may move `p` and turn `n`, both as sculpted, and set `vCut` to 1 where nothing is to be drawn */ bend?: string;
}
type Four = [number, number, number, number];
export interface FlipPut { /** turned round the way it flies */ roll?: number; /** which way its y points, square to the way it flies: without it, up */ up?: [number, number, number]; /** a picture for `bend`, as `uMap` */ map?: THREE.Texture; /** a place among these is a drawn one: true - O */ a?: Four; b?: Four; c?: Four; /** a surface it stops at: which way that looks, and how far along that the origin is. What is drawn behind people is laid on whatever stands before it, so it must not reach into a wall */ wall?: Four }
const VERT = (bend: string) => `attribute vec2 aT; varying vec3 vN, vE, vP; varying vec2 vT; varying float vCut, vWall; uniform vec4 uA, uB, uC, uWall; uniform sampler2D uMap; uniform float uWide, uPull, uTime; void main(){ vec3 p = position, n = normal; vT = aT; vCut = 0.; vP = position; ${bend} p += n*uWide*mix(.45, 1., aT.x); vec4 w = modelMatrix*vec4(p,1.); vWall = dot(w.xyz, uWall.xyz)-uWall.w; vN = normalize(mat3(modelMatrix)*n); vE = cameraPosition-w.xyz; vec4 e = viewMatrix*w; gl_Position = projectionMatrix*e; if(uPull != 0.){ vec4 f = projectionMatrix*vec4(e.xy, min(e.z+uPull, -.2), 1.); gl_Position.z = f.z/f.w*gl_Position.w; } }`;
/** What is drawn behind people leaves a 2 where one sees it (people write their 1 over it afterwards, ink.ts), and its mark goes only there. */
const SEEN = { stencilWrite: true, stencilRef: 2, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp } as const, ONLY_SEEN = { stencilWrite: true, stencilRef: 2, stencilFunc: THREE.EqualStencilFunc } as const;
const HEAD = 'varying vec3 vN, vE, vP; varying vec2 vT; varying float vCut, vWall; uniform vec4 uA, uB, uC; uniform float uTime, uNight; ';
interface Slot { w: THREE.Vector4; map: { value: THREE.Texture | null }; m: THREE.Mesh[]; a: THREE.Vector4; b: THREE.Vector4; c: THREE.Vector4 }
/** One kind of effect and a few places to show it at once. Every place is a handful of meshes that share the drawing: the colour round it, the line round it, the body, and the mark that tells `post.ts` this is an effect. */
export class Flip {
  private s: Slot[] = []; private n = 0; private g: THREE.BufferGeometry[];
  constructor(group: THREE.Group, pack: FlipPack | THREE.BufferGeometry[] /* or drawings made in code */, look: FlipLook, slots = 4) {
    this.g = Array.isArray(pack) ? pack : flipFrames(pack); // while the game loads: unpacked at the first blow it would hold that blow up
    const od = look.order ?? (look.behind ? 0.5 : 4.7), tr = !look.behind, base = { transparent: tr, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, ...(look.under ? NOT_FIGURE : {}) } as const, vertexShader = VERT(look.bend ?? '');
    for (let i = 0; i < slots; i++) {
      const a = new THREE.Vector4(), b = new THREE.Vector4(), c = new THREE.Vector4(), wl = new THREE.Vector4(0, 0, 0, -1), map = { value: null as THREE.Texture | null }, uni = (wide: number, pull: number) => ({ uA: { value: a }, uB: { value: b }, uC: { value: c }, uWall: { value: wl }, uMap: map, uWide: { value: wide }, uPull: { value: pull }, uTime: U.uTime, uNight: U.uNight }), ms: THREE.ShaderMaterial[] = [], near = look.behind ? 0.45 : -(look.back ?? 0);
      if (look.halo) ms.push(new THREE.ShaderMaterial({ ...base, blendDstAlpha: THREE.OneFactor, depthWrite: false, uniforms: uni(look.wide ?? 0.1, near), vertexShader, fragmentShader: HEAD + look.halo + ' void main(){ vec4 o = halo(clamp(dot(normalize(vN), normalize(vE)),0.,1.)); if(o.a < .01 || vCut > .5 || vWall < 0.) discard; gl_FragColor = o; }' }));
      const rim = () => ms.push(new THREE.ShaderMaterial({ ...base, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor, depthWrite: false, uniforms: uni(look.line ?? 0.02, near), side: look.clear ? THREE.BackSide : THREE.FrontSide, vertexShader, fragmentShader: HEAD + look.edge + ' void main(){ vec4 o = edge(); if(o.a < .5 || vCut > .5 || vWall < 0.) discard; gl_FragColor = vec4(o.rgb, .018); }' })); if (look.edge && !look.clear) rim();
      const thick = look.veil ? `if(o.a < ${look.veil.toFixed(3)} || vCut > .5 || vWall < 0.) discard;` : '', cut = look.clear ? 'if(o.a < .02 || vCut > .5 || vWall < 0.) discard;' : 'if(o.a < .5 || vCut > .5 || vWall < 0.) discard; o.a = 1.;', body = HEAD + look.frag;
      if (look.clear) ms.push(new THREE.ShaderMaterial({ ...base, colorWrite: false, uniforms: uni(0, near), vertexShader, fragmentShader: body + ` void main(){ vec4 o = look(); ${thick || cut} gl_FragColor = o; }` })); // its near side first, into the depth alone
      ms.push(new THREE.ShaderMaterial({ ...base, ...(look.behind ? SEEN : {}), blendDstAlpha: look.veil ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor, depthWrite: !look.veil, uniforms: uni(0, near), vertexShader, fragmentShader: body + ` void main(){ vec4 o = look(); ${cut} gl_FragColor = o; }` }));
      if (look.edge && look.clear) rim(); /* round something one sees through it comes after it, and only what stands out past it */
      // the mark: nothing in the colour, .018 in the alpha. Behind people it also moves the depth back, so that anyone standing inside the burst is drawn in front of it; and it marks only what was seen, or the pen draws round what the ground or a wall hides
      ms.push(new THREE.ShaderMaterial({ ...base, ...(look.behind ? ONLY_SEEN : {}), blendSrc: THREE.ZeroFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor, depthFunc: look.behind ? THREE.AlwaysDepth : THREE.LessEqualDepth, uniforms: uni(0, look.behind ? -2.4 : near), vertexShader, fragmentShader: body + ` void main(){ vec4 o = look(); ${thick || cut} gl_FragColor = vec4(0.,0.,0.,.018); }` })); if (look.both) for (const k of ms) if (k.side !== THREE.BackSide) k.side = THREE.DoubleSide;
      const m = ms.map((k, j) => { const q = new THREE.Mesh(undefined, k); q.frustumCulled = false; q.matrixAutoUpdate = false; q.visible = false; q.renderOrder = od + (j - (look.halo ? 1 : 0) - (look.edge ? 1 : 0)) * 0.01; group.add(q); return q; }); this.s.push({ w: wl, map, m, a, b, c });
    }
  }
  begin() { this.n = 0; }
  /** Shows drawing `f` with its origin at x, y, z, flying along dx, dy, dz. False if every place is taken. */
  put(f: number, x: number, y: number, z: number, dx: number, dy: number, dz: number, size: number, o: FlipPut = {}) {
    const s = this.s[this.n]; if (!s) return false; this.n++; const g = this.g, k = ((Math.floor(f) % g.length) + g.length) % g.length;
    Z.set(dx, dy, dz).normalize(); if (o.up) X.set(...o.up).cross(Z); else X.set(Z.z, 0, -Z.x); if (X.lengthSq() < 1e-6) X.set(1, 0, 0); X.normalize(); Y.crossVectors(Z, X); if (o.roll) { const c = Math.cos(o.roll), w = Math.sin(o.roll); V.copy(X); X.multiplyScalar(c).addScaledVector(Y, w); Y.multiplyScalar(c).addScaledVector(V, -w); } M.makeBasis(X, Y, Z).scale(V.set(size, size, size)).setPosition(x, y, z);
    s.map.value = o.map ?? null; s.a.set(...(o.a ?? NIL)); s.b.set(...(o.b ?? NIL)); s.c.set(...(o.c ?? NIL)); { const [x, y, z, d] = o.wall ?? OPEN; s.w.set(x, y, z, d - x * O.x - z * O.z); /* the shader asks a drawn place */ } for (const m of s.m) { m.geometry = g[k]; m.matrix.copy(M); m.matrixWorldNeedsUpdate = true; m.visible = true; } return true;
  }
  /** Hides the places nothing was put in. Says how many are in use. */
  end() { for (let i = this.n; i < this.s.length; i++) for (const m of this.s[i].m) m.visible = false; return this.n; }
}
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), V = new THREE.Vector3(), M = new THREE.Matrix4(), NIL: Four = [0, 0, 0, 0], OPEN: Four = [0, 0, 0, -1];
