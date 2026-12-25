import * as THREE from 'three';
import { lerp } from '../core/math';
import { Col, Physics } from '../world/physics';
import type { Terrain } from '../world/terrain';
import { FIGURE, inkMat, U } from '../render/ink';
import { Geo } from './geo';
import { FAR, stamp } from './parts';
import { gableOver, hipOver, type Over } from './rooftop';

/** the side of a square of ground that is drawn, or left out, as one */ const CELL = 34;
/** Local-space builder that also registers collision. One Kit = one toggleable group. */
export class Kit {
  g = new Geo(); lit = new Geo(); win = new Geo(); cloth = new Geo(); /** small things, by squares of ground: `a` lies flat on something, `b` stands free, `f` stands for both from afar */ small = new Map<string, { a: Geo; b: Geo; f: Geo }>(); cols: Col[] = []; x = 0; y = 0; z = 0; ry = 0; lamps: [number, number, number, number][] = [];
  constructor(public t: Terrain, public ph: Physics, public name = '') { this.g.fine = () => this.near().a; }
  private near() { const e = this.g.m.elements, k = Math.floor(e[12] / CELL) + ',' + Math.floor(e[14] / CELL); let q = this.small.get(k); if (!q) this.small.set(k, q = { a: new Geo(), b: new Geo(), f: new Geo() }); return q; }
  at(x: number, z: number, ry = 0, y?: number) { this.x = x; this.z = z; this.ry = ry; this.y = y ?? this.t.height(x, z); for (const g of [this.g, this.lit, this.win, this.cloth]) { g.m.identity(); g.nm.identity(); g.push(x, this.y, z, ry); } return this; }
  w(lx: number, lz: number): [number, number] { const c = Math.cos(this.ry), s = Math.sin(this.ry); return [this.x + lx * c + lz * s, this.z - lx * s + lz * c]; }
  gy(lx: number, lz: number) { const [x, z] = this.w(lx, lz); return this.t.height(x, z) - this.y; }
  col(w: number, h: number, d: number, lx = 0, ly = 0, lz = 0, o: Partial<Col> = {}, ry = 0) { const [x, z] = this.w(lx, lz), a = this.ry + ry; const c: Col = { x, z, y0: this.y + ly, y1: this.y + ly + h, hw: w / 2, hd: d / 2, s: Math.sin(a), c: Math.cos(a), climb: true, group: this.name, ...o }; if (o.ramp !== undefined) c.ramp = this.y + o.ramp; this.cols.push(this.ph.add(c)); return this; }
  colCyl(r: number, h: number, lx = 0, ly = 0, lz = 0, o: Partial<Col> = {}) { const [x, z] = this.w(lx, lz); this.cols.push(this.ph.add({ x, z, y0: this.y + ly, y1: this.y + ly + h, hw: r, hd: r, s: 0, c: 1, r, climb: true, group: this.name, ...o })); return this; }
  /** A tiled roof that can be stood on just where its tiles are. */
  roof(w: number, d: number, h: number, c: number, y: number, ridge = 0.5, lift = 0.35, trim?: number) { this.g.roof(w, d, h, c, y, ridge, lift, trim); return this.tiled(w, d, h + lift, y, hipOver(w, d, h, ridge, lift)); }
  gable(w: number, d: number, h: number, c: number, y: number, wall: number, over = 0.7) { this.g.gable(w, d, h, c, y, wall, over); return this.tiled(w + over * 2, d + over * 2, h, y, gableOver(d, h, over)); }
  private tiled(w: number, d: number, h: number, y: number, over: Over) { const e = this.g.m.elements, p = new THREE.Vector3(0, y, 0).applyMatrix4(this.g.m), a = Math.atan2(e[8], e[0]); this.cols.push(this.ph.add({ x: p.x, z: p.z, y0: p.y, y1: p.y + h, hw: w / 2, hd: d / 2, s: Math.sin(a), c: Math.cos(a), solid: false, surf: 'stone', group: this.name, over: e[1] || e[9] ? /* it leans with its tower */ (x, z) => over(x, z) * e[5] + x * e[1] + z * e[9] : over })); return this; }
  /** Solid visible box with collision. */
  solid(w: number, h: number, d: number, c: number, x = 0, y = 0, z = 0, o: Partial<Col> = {}, top?: number) { this.g.box(w, h, d, c, x, y, z, 1, top); return this.col(w, h, d, x, y, z, o); }
  /** Sets down a part modelled in Blender (`parts.ts`), in the space `g` is in at the moment. */
  part(name: string, x = 0, y = 0, z = 0, ry = 0, s: number | [number, number, number] = 1, tint: number[] = [], rx = 0, rz = 0) { const g = this.g, f = FAR[name]; g.push(x, y, z, ry, rx, rz, s); const q = f && this.near(); stamp([!q ? g : f[0] === 1 ? q.a : q.b, this.lit, this.win, this.cloth], name, g.m, g.nm, tint); if (q) { q.f.m.copy(g.m); q.f.nm.copy(g.nm); f[1](q.f, tint[0] ?? 0x8b6c52); } g.pop(); return this; }
  /** Walkable slope from (z0,y0) to (z1,y1) along local z. */
  ramp(w: number, x: number, z0: number, y0: number, z1: number, y1: number, c: number, steps = true) {
    const L = Math.abs(z1 - z0), n = Math.max(2, Math.round(Math.abs(y1 - y0) / 0.3)), lo = Math.min(z0, z1), a = z0 < z1 ? y0 : y1, b = z0 < z1 ? y1 : y0;
    if (steps) for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; this.g.box(w, 0.18, L / n + 0.06, c, x, a + (b - a) * t - 0.1, lo + L * t); } else this.g.beam([x, a - 0.08, lo], [x, b - 0.08, lo + L], w, c, 0.16);
    for (const s of [-1, 1]) this.g.beam([x + (s * w) / 2, a - 0.2, lo], [x + (s * w) / 2, b - 0.2, lo + L], 0.14, c, 0.28);
    return this.col(w, 0, L, x, a - 0.4, (z0 + z1) / 2, { y1: this.y + a, ramp: b, climb: false });
  }
  /** A paper lantern on a cord. `cord` is how far above its middle it hangs from something. */
  lantern(x: number, y: number, z: number, r = 0.22, col = 0xffb45a, cord = 0) { const k = r / 0.22; this.part(r < 0.19 ? 'lanternS' : 'lantern', x, y, z, (x * 7.3 + z * 3.1) % 6.28, k, [col]); if (cord > 0.5 * k) this.g.cyl(0.011, 0.011, cord - 0.5 * k, 4, 0x4a382c, x, y + 0.5 * k, z, false); const v = new THREE.Vector3(x, y, z).applyMatrix4(this.g.m); this.lamps.push([v.x, v.y, v.z, r]); return this; }
  lanternString(a: [number, number, number], b: [number, number, number], n: number, cols = [0xffb45a, 0xff7a4e, 0xffd98a]) { const P: [number, number, number][] = []; for (let i = 0; i <= n; i++) { const t = i / n; P.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.9, a[2] + (b[2] - a[2]) * t]); } this.g.tube(P, 0.02, 0.02, 3, 0x3a2a24); for (let i = 1; i < n; i++) this.lantern(P[i][0], P[i][1] - 0.3, P[i][2], 0.17, cols[i % cols.length]); return this; }
  /** Cloth that ripples: banner hanging from a pole top. */
  flag(x: number, y: number, z: number, w: number, h: number, c: number, c2 = 0xf2e6cc) { const n = 5; for (let i = 0; i < n; i++) { const a = -i * (h / n), b = -(i + 1) * (h / n), cc = i === 1 ? c2 : c; for (const s of [1, -1]) s > 0 ? this.cloth.quad([x, y + b, z], [x + w, y + b, z], [x + w, y + a, z], [x, y + a, z], cc) : this.cloth.quad([x + w, y + b, z], [x, y + b, z], [x, y + a, z], [x + w, y + a, z], cc); } return this; }
  /** A striped awning: it sags between its poles and ends in a row of round tongues. */
  awning(w: number, d: number, y: number, c: number, c2: number, x = 0, z = 0) { const n = 6, M = 5, sag = (i: number, t: number) => y + 0.42 * t - Math.sin(t * Math.PI) * 0.16 - Math.sin((i / n) * Math.PI) * 0.05; for (let i = 0; i < n; i++) { const a = -w / 2 + (i * w) / n, b = a + w / n, cc = i % 2 ? c : c2; for (const s of [1, -1]) { for (let r = 0; r < M; r++) { const t = r / M, u = (r + 1) / M, q: [number, number, number][] = [[x + a, sag(i, t), z + d / 2 - d * t], [x + b, sag(i + 1, t), z + d / 2 - d * t], [x + b, sag(i + 1, u), z + d / 2 - d * u], [x + a, sag(i, u), z + d / 2 - d * u]]; s > 0 ? this.cloth.quad(q[0], q[1], q[2], q[3], cc) : this.cloth.quad(q[3], q[2], q[1], q[0], cc); } const ya = sag(i, 0), yb = sag(i + 1, 0), zz = z + d / 2 + 0.004 * s, T: [number, number][] = [[0, 0.17], [0.14, 0.27], [0.34, 0.33], [0.5, 0.345], [0.66, 0.33], [0.86, 0.27], [1, 0.17]]; for (let k = 1; k < T.length; k++) { const [p, h] = T[k - 1], [q, g] = T[k], A: [number, number, number] = [lerp(x + a, x + b, p), lerp(ya, yb, p), zz], B: [number, number, number] = [lerp(x + a, x + b, q), lerp(ya, yb, q), zz], C: [number, number, number] = [B[0], B[1] - g, zz], D: [number, number, number] = [A[0], A[1] - h, zz]; s > 0 ? this.cloth.quad(D, C, B, A, cc) : this.cloth.quad(A, B, C, D, cc); } } } for (const s of [-1, 1]) { this.g.cyl(0.05, 0.05, y, 5, 0x5a4334, x + (s * w) / 2, 0, z + d / 2 - 0.1); this.g.cyl(0.05, 0.05, y + 0.42, 5, 0x5a4334, x + (s * w) / 2, 0, z - d / 2 + 0.05); } return this; }
  /** Dressed stone on the four faces of a tower: courses of blocks with a few standing proud. Looks only, no collision. */
  masonry(w: number, h: number, d: number, x = 0, y = 0, z = 0, taper = 1, cols = [0xa69c8c, 0xa09687, 0xab9f8e, 0x9b9182], bh = 0.62) { const n = Math.round(h / bh), g = this.g; for (let r = 0; r < n; r++) { const t = r / n, k = 1 + (taper - 1) * t, W = w * k, D = d * k, yy = y + r * (h / n); for (const [L, o, sx] of [[W, D, 0], [D, W, 1]] as [number, number, number][]) { const m = Math.max(2, Math.round(L / 1.15)); for (let i = 0; i < m; i++) for (const s of [-1, 1]) { const h1 = Math.abs(Math.sin(i * 12.9 + r * 78.2 + s * 3.7 + sx * 9.1) * 43758.5) % 1; if (h1 < 0.07) continue; const q = -L / 2 + ((i + 0.5 + (r % 2 ? 0.25 : -0.25)) * L) / m, bw = (L / m) * 0.955, pr = 0.04 + (h1 > 0.86 ? 0.1 : h1 * 0.035), c = cols[Math.floor(h1 * 97) % cols.length]; if (Math.abs(q) + bw / 2 > L / 2 + 0.02) continue; sx ? g.box(0.12, (h / n) * 0.92, bw, c, x + s * (o / 2 - 0.06 + pr), yy, z + q, 0.97) : g.box(bw, (h / n) * 0.92, 0.12, c, x + q, yy, z + s * (o / 2 - 0.06 + pr), 0.97); } } } return this; }
  mesh(): THREE.Group {
    const o = new THREE.Group(); o.name = this.name;
    // A town is one builder but not one mesh: it is cut into squares of ground, so what lies behind the eye or outside the light costs nothing, and the small things of a square give way to plain ones some way off
    const big = this.g.p.length > 120000, cut = (g: Geo) => { const M = new Map<string, Geo>(); if (g.empty) return M; if (!big) { M.set('0,0', g); return M; } for (let i = 0; i < g.p.length; i += 9) { const k = Math.floor((g.p[i] + g.p[i + 3] + g.p[i + 6]) / 3 / CELL) + ',' + Math.floor((g.p[i + 2] + g.p[i + 5] + g.p[i + 8]) / 3 / CELL); let q = M.get(k); if (!q) M.set(k, q = new Geo()); for (let j = i; j < i + 9; j++) { q.p.push(g.p[j]); q.n.push(g.n[j]); q.c.push(g.c[j]); } } return M; };
    const mk = (g: Geo, m: THREE.Material, sh = true) => { const q = new THREE.Mesh(g.build(), m); q.castShadow = sh; q.receiveShadow = true; q.matrixAutoUpdate = false; return q; }, all = (g: Geo, m: THREE.Material, sh = true) => { for (const q of cut(g).values()) o.add(mk(q, m, sh)); };
    all(this.g, MATS.solid); all(this.lit, MATS.lit, false); all(this.win, MATS.win, false); all(this.cloth, MATS.cloth);
    for (const { a, b, f } of this.small.values()) { const near = new THREE.Group(), far = new THREE.Group(), l = new THREE.LOD(), c = new THREE.Vector3(); let n = 0; for (const q of a.empty && b.empty ? [f] : [a, b]) for (let i = 0; i < q.p.length; i += 3) { c.x += q.p[i]; c.y += q.p[i + 1]; c.z += q.p[i + 2]; n++; } if (!n) continue; c.multiplyScalar(1 / n);
      if (!a.empty) near.add(mk(a, MATS.solid, false)); if (!b.empty) near.add(mk(b, MATS.solid)); if (!f.empty) far.add(mk(f, MATS.solid)); l.position.copy(c); near.position.copy(c).negate(); far.position.copy(near.position); l.addLevel(near, 0); l.addLevel(far, 62, 0.06); o.add(l); }
    o.userData.lamps = this.lamps; return o;
  }
  setOn(g: THREE.Object3D, on: boolean) { g.visible = on; for (const c of this.cols) c.off = !on; }
}
/** An outline of its own for a thing that is drawn like the people, such as stone thrown up in a bout or a staff in the hand: the same shape again, pushed out a line's width behind itself. */
const lineMat = (a: number) => { const m = new THREE.MeshBasicMaterial({ color: 0x2c2624, side: THREE.BackSide, fog: false }); m.onBeforeCompile = s => { s.uniforms.uPxM = U.uPxM; s.uniforms.uLineW = U.uLineW; s.vertexShader = 'attribute vec3 aOut; uniform float uPxM, uLineW;\n' + s.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition = modelViewMatrix*vec4(position,1.); mvPosition.xyz += normalize((modelViewMatrix*vec4(aOut,0.)).xyz+vec3(0.,0.,1e-4))*max(uLineW*1.15, 1.3*-mvPosition.z/uPxM); gl_Position = projectionMatrix*mvPosition;'); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a = ' + a.toFixed(1) + ';'); }; m.customProgramCacheKey = () => 'ownline' + a; return m; };
/** For stone and the like, which belong to the world, and for what is held, which belongs to the figure. */
export const OWN_LINE = lineMat(1), HELD_LINE = Object.assign(lineMat(0), FIGURE);
export const ownLine = (g: THREE.BufferGeometry) => { const h = g.index ? g.toNonIndexed() : g.clone(), P = h.attributes.position, sum = new Map<string, THREE.Vector3>(), key = (i: number) => [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 500)).join(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), O = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); c.fromBufferAttribute(P, i + 2).sub(a); b.cross(c).normalize(); for (let k = 0; k < 3; k++) { const q = key(i + k); sum.set(q, (sum.get(q) ?? new THREE.Vector3()).add(b)); } }
  for (let i = 0; i < P.count; i++) { const n = sum.get(key(i))!; a.copy(n).normalize().toArray(O, i * 3); } h.setAttribute('aOut', new THREE.BufferAttribute(O, 3)); return h; };
export const MATS = {
  solid: inkMat({ vertexColors: true, key: 'solid' }),
  char: inkMat({ vertexColors: true, key: 'char', force: 1 }),
  /** in somebody's hand: cut out like the figure, never brushed into what is behind it */ held: Object.assign(inkMat({ vertexColors: true, key: 'char', force: 1, ink: 0 }), FIGURE),
  lit: inkMat({ vertexColors: true, key: 'lit', force: 1, uniforms: { uLit: { value: 1 } }, colorFrag: 'totalEmissiveRadiance = vColor.rgb*(.55+uNight*1.45)*(.9+.1*sin(uTime*5.+vWP.x*3.+vWP.z*2.));' }),
  /** Paper windows: dim and cool by day, warm once the lamps are lit. */
  win: inkMat({ vertexColors: true, key: 'win', uniforms: { uLit: { value: 1 } }, colorFrag: 'float wn = smoothstep(.04,.45,uNight); diffuseColor.rgb = mix(vec3(.74,.65,.49)*vColor.r*(1.-.6*max(0.,vColor.b-vColor.r))*(1.+.28*texture2D(uPaint, vWP.xy*.6+vWP.z*.4).r) /* paper by day: as pale as the plaster beside it, never a hole */, mix(vec3(1.), vColor.rgb/max(vColor.r,.01), .35)*vec3(.88,.62,.27), wn); totalEmissiveRadiance = diffuseColor.rgb*vec3(1.12,.74,.42)*wn*.72; /* one flat warm shape, a colour of its own beside the pale plaster, and it gives no haze */' }),
  cloth: inkMat({ vertexColors: true, key: 'cloth', paint: 0.7, vert: 'transformed.x += .10*sin(uTime*2.4+position.y*1.7+position.x)*uWind; transformed.z += .13*sin(uTime*3.1+position.x*1.9+position.y)*uWind;' }),
  leaf: inkMat({ vertexColors: true, key: 'leaf', wind: 0.012 }),
};
