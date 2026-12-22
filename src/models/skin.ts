import * as THREE from 'three';
import { inkMat } from '../render/ink';
import type { Mesh, V3 } from './sdf';

export type W = [number, number][];
export interface Ring { o: V3; u: V3; v: V3; c: number; w: W | ((a: number, p: V3) => W); f?: (a: number) => number; n?: number; col?: (a: number) => number | null }
const C = new THREE.Color(), cc = new Map<number, V3>(); const rgb = (h: number): V3 => { let v = cc.get(h); if (!v) { C.setHex(h); cc.set(h, v = [C.r, C.g, C.b]); } return v; };
export const mix = (a: number, b: number, t: number) => { const f = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t); return (f(16) << 16) | (f(8) << 8) | f(0); };
export const LINE = 0x2a1c1e;

/** Collects skinned triangles from lofts, ribbons and sculpts into one mesh. */
export class Skin {
  p: number[] = []; n: number[] = []; c: number[] = []; si: number[] = []; sw: number[] = []; f: number[] = []; i: number[] = []; M: THREE.Matrix4[] = [];
  /** `M[j]` = bind matrices. Loft points are given in the space of matrix `m`. */
  /** The skin colour: its shadows are painted warm. */
  skin = -1;
  private v(p: THREE.Vector3, n: THREE.Vector3, c: V3, w: W, f: number[] = [0, 0, 0], sh = 0) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.c.push(...c); const t = w.reduce((a, b) => a + b[1], 0) || 1; for (let k = 0; k < 4; k++) { this.si.push(w[k]?.[0] ?? 0); this.sw.push((w[k]?.[1] ?? 0) / t); } this.f.push(f[0], f[1], f[2], sh + (this.skin >= 0 && (c === rgb(this.skin) || f[2] === 1 || sh > 0) ? 2 : 0)); return this.p.length / 3 - 1; }
  loft(R: Ring[], seg: number, o: { m?: THREE.Matrix4; a0?: number; arc?: number; inner?: number; capA?: boolean; capB?: boolean; flip?: boolean } = {}) {
    const a0 = o.a0 ?? 0, arc = o.arc ?? Math.PI * 2, full = o.arc === undefined, G: THREE.Vector3[][] = [], A: number[] = []; for (let k = 0; k <= seg; k++) A.push(a0 + (arc * k) / seg);
    for (const r of R) G.push(A.map(a => { let x = Math.cos(a), y = Math.sin(a); if (r.n) { const e = 2 / r.n; x = Math.sign(x) * Math.abs(x) ** e; y = Math.sign(y) * Math.abs(y) ** e; } const s = r.f ? r.f(a) : 1; const q = new THREE.Vector3(r.o[0] + (r.u[0] * x + r.v[0] * y) * s, r.o[1] + (r.u[1] * x + r.v[1] * y) * s, r.o[2] + (r.u[2] * x + r.v[2] * y) * s); return o.m ? q.applyMatrix4(o.m) : q; }));
    const N = G.map((row, i) => row.map((_, k) => { const ka = full ? (k + seg - 1) % seg : Math.max(0, k - 1), kb = full ? (k + 1) % seg : Math.min(seg, k + 1); const da = G[i][kb].clone().sub(G[i][ka]), dr = G[Math.min(R.length - 1, i + 1)][k].clone().sub(G[Math.max(0, i - 1)][k]); return dr.cross(da).normalize(); }));
    // orient outward
    let s = 0; G.forEach((row, i) => { const c = new THREE.Vector3(...R[i].o); if (o.m) c.applyMatrix4(o.m); row.forEach((q, k) => { s += q.clone().sub(c).dot(N[i][k]); }); }); let sg = s < 0 ? -1 : 1; if (o.flip) sg *= -1; if (sg < 0) N.forEach(r => r.forEach(n => n.negate()));
    for (let i = 0; i < R.length - 1; i++) { const id: number[][] = [[], []]; for (let k = 0; k <= seg; k++) for (const q of [0, 1]) { const r = R[i + q], w = typeof r.w === 'function' ? r.w(A[k], [G[i + q][k].x, G[i + q][k].y, G[i + q][k].z]) : r.w; id[q].push(this.v(G[i + q][k], N[i + q][k], rgb(R[i].col?.(A[Math.min(k, seg - 1)] + arc / seg / 2) ?? R[i].c), w)); } for (let k = 0; k < seg; k++) { const [a, b, c, d] = [id[0][k], id[0][k + 1], id[1][k + 1], id[1][k]]; sg > 0 ? this.i.push(a, c, b, a, d, c) : this.i.push(a, b, c, a, c, d); } }
    if (o.inner !== undefined) { const I = R.map(r => ({ ...r, c: o.inner!, col: undefined, u: r.u.map(x => x * 0.975) as V3, v: r.v.map(x => x * 0.975) as V3 })); this.loft(I, seg, { ...o, inner: undefined, flip: !o.flip }); }
    for (const [on, i] of [[o.capA, 0], [o.capB, R.length - 1]] as [boolean, number][]) if (on) { const r = R[i], c = new THREE.Vector3(...r.o), nb = new THREE.Vector3(...R[i ? i - 1 : 1].o); if (o.m) { c.applyMatrix4(o.m); nb.applyMatrix4(o.m); } const n = c.clone().sub(nb).normalize(), w = typeof r.w === 'function' ? r.w(0, [c.x, c.y, c.z]) : r.w, cI = this.v(c, n, rgb(r.c), w), ids = G[i].map(q => this.v(q, n, rgb(r.c), w)); for (let k = 0; k < seg; k++) { const e = G[i][k].clone().sub(c).cross(G[i][k + 1].clone().sub(c)); e.dot(n) > 0 ? this.i.push(cI, ids[k], ids[k + 1]) : this.i.push(cI, ids[k + 1], ids[k]); } }
    return this;
  }
  /** Flat trim laid along a path. `w` = half width; drawn with dark edge lines. */
  ribbon(P: V3[], N: V3[], w: number, c: number, wt: (p: V3) => W, line = 0.0028, m?: THREE.Matrix4) {
    const pts = P.map(p => new THREE.Vector3(...p)), ns = N.map(n => new THREE.Vector3(...n).normalize()); const rows = pts.map((p, i) => { const t = pts[Math.min(pts.length - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), b = t.clone().cross(ns[i]).normalize(); return { p, n: ns[i], b }; });
    const strip = (x0: number, x1: number, cl: V3, lift: number) => { let pr: number[] | null = null; rows.forEach(r => { const id = [x0, x1].map(x => { const q = r.p.clone().addScaledVector(r.b, x).addScaledVector(r.n, lift), n = r.n.clone(); if (m) { q.applyMatrix4(m); n.transformDirection(m); } return this.v(q, n, cl, wt([q.x, q.y, q.z])); }); if (pr) this.i.push(pr[0], pr[1], id[1], pr[0], id[1], id[0]); pr = id; }); };
    const L = rgb(LINE), K = rgb(c); if (line) { strip(-w - line, -w, L, 0.0005); strip(w, w + line, L, 0.0005); } strip(-w, w, K, 0.001); return this;
  }
  sculpt(M: Mesh, m: THREE.Matrix4, o: { j?: (j: number) => number; face?: boolean; hair?: boolean; mirror?: boolean; tint?: (c: number) => number } = {}) {
    const nm = new THREE.Matrix3().getNormalMatrix(m), q = new THREE.Vector3(), n = new THREE.Vector3(), b = this.p.length / 3, nv = M.p.length / 3, sx = o.mirror ? -1 : 1;
    for (let k = 0; k < nv; k++) { const x = M.p[k * 3] * sx, y = M.p[k * 3 + 1], z = M.p[k * 3 + 2]; q.set(x, y, z).applyMatrix4(m); n.set(M.n[k * 3] * sx, M.n[k * 3 + 1], M.n[k * 3 + 2]).applyMatrix3(nm).normalize(); const w: W = []; for (let e = 0; e < 4; e++) w.push([(o.j ?? (j => j))(M.j[k * 4 + e]), M.w[k * 4 + e]]); this.v(q, n, rgb(o.tint ? o.tint(M.c[k]) : M.c[k]), w, o.face && z > 0.02 ? [x, y, 1] : o.hair ? [Math.atan2(x, z + 0.03), y - Math.max(0, -z) * 0.3, 0.5] : [0, 0, 0], M.s?.[k] ?? 0); }
    for (let k = 0; k < M.i.length; k += 3) o.mirror ? this.i.push(b + M.i[k], b + M.i[k + 2], b + M.i[k + 1]) : this.i.push(b + M.i[k], b + M.i[k + 1], b + M.i[k + 2]); return this;
  }
  build() { const g = new THREE.BufferGeometry(), F = (n: string, a: number[], s: number) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); F('position', this.p, 3); F('normal', this.n, 3); F('color', this.c, 3); F('aFace', this.f, 4); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); F('skinWeight', this.sw, 4); g.setIndex(this.i); return g; }
}
/** Face atlas layout, shared by painter and shader. Half a face, mirrored. */
export const FA = { S: 1024, eW: 0.0665, eY: 0.0688, eH: 0.049875, mW: 0.036, mY: 0.028, mH: 0.036 };
export interface CelU { uShade: { value: number }; uEye: { value: number }; uMouth: { value: number }; uFaceT: { value: THREE.Texture | null }; uFlash: { value: number } }
export function celMat(face: THREE.Texture | null, o: { glow?: number; hair?: V3 } = {}) {
  const u: CelU = { uShade: { value: 1 }, uEye: { value: 0 }, uMouth: { value: 0 }, uFaceT: { value: face }, uFlash: { value: 0 } }; const hi = { value: new THREE.Vector3(...(o.hair ?? [0, 0.17, 0.4])) };
  const m = inkMat({
    vertexColors: true, key: 'cel' + (face ? 'F' : '') + (o.glow ? 'G' + o.glow : ''), force: 1, cel: u.uShade, uniforms: { ...u, uHair: hi } as any, vertPars: 'attribute vec4 aFace; varying vec4 vFace; varying vec3 vFwd, vSide;', vert: 'vFace = aFace; vFwd = normalMatrix*(mat3(skinMatrix)*vec3(0.,0.,1.)); vSide = normalMatrix*(mat3(skinMatrix)*vec3(1.,0.,0.));',
    pre: 'varying vec4 vFace; varying vec3 vFwd, vSide; uniform sampler2D uFaceT; uniform float uEye,uMouth,uFlash; uniform vec3 uHair;',
    colorFrag: `if(vFace.z>.4&&vFace.z<.6){ float hx = (vFace.x-uHair.x)/uHair.z, hy = vFace.y-uHair.y+hx*hx*.004; float hw = .0056*max(0.,1.-hx*hx); float hb = step(-hw-.003*abs(sin(hx*5.))*step(.0008,hw), hy)*step(hy, hw)*step(.0008,hw); diffuseColor.rgb += hb*(diffuseColor.rgb*1.15+vec3(.013,.011,.012))*(1.-.9*smoothstep( .25, .7, diffuseColor.g )); }` + (face ? `if(vFace.z>.98){ vec2 q = vec2(abs(vFace.x), vFace.y); vec3 vd = normalize(vViewPosition), hf = normalize(vFwd), hs = normalize(vSide); float nr = sign(vFace.x)*dot(hs, vd), pt = dot(cross(hf, hs), vd); /* drawn features slide a little with the view, as they do on a model sheet */ float fr = smoothstep(.35, .78, -nr); vec2 e = vec2((.0318 + (q.x - .0318 - .0085*smoothstep(.6, 1., nr) + .017*fr)/(1. + .1*fr))/${FA.eW}, (q.y + pt*.3*(q.x-.022) - ${FA.eY})/${FA.eH}); if(e.x<1.&&e.y>0.&&e.y<1.){ vec4 t = texture2D(uFaceT, vec2((e.x*.996+.002+mod(uEye,2.))*.5, 1.-.375*(floor(uEye/2.)+1.-e.y*.994-.003))); diffuseColor.rgb = mix(diffuseColor.rgb, t.rgb, t.a); } vec2 k = vec2(q.x/${FA.mW}, (q.y-${FA.mY})/${FA.mH}); if(k.x<1.&&k.y>0.&&k.y<1.){ vec4 t = texture2D(uFaceT, vec2((k.x*.99+.005+uMouth)*.25, k.y*.247+.0015)); diffuseColor.rgb = mix(diffuseColor.rgb, t.rgb, t.a); } }` : '') + 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), uFlash);' + (o.glow ? `totalEmissiveRadiance = vColor.rgb*${o.glow.toFixed(2)};` : ''),
  }); m.userData.u = u; return m;
}
/** Drawn contour: the hull pushed out along its normals, in a darker shade of its own colour. */
export const hullMat = (() => { const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition = modelViewMatrix*vec4(transformed,1.); vec3 hn = normalize(normalMatrix*objectNormal); float hw = clamp(-mvPosition.z*.00125, .0012, .016); mvPosition.xyz += hn*hw; gl_Position = projectionMatrix*mvPosition;'); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = diffuseColor.rgb*.10 + vec3(.012,.007,.010);').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a = 0.;'); }; return m; })();
