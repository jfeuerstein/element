import * as THREE from 'three';
import { inkMat, U } from '../render/ink';
import { TerrainMesh } from '../render/terrainMesh';
import { N as OLD, type Terrain } from '../world/terrain';
import type { Ground, GroundData, Job, Solid, Tile, Tint } from '../world/contract';
import { Clock } from './jobs';
import { cook, DELTA, first, KINDS, OWN, ROW, SIDE } from './tile';

const WIN = OWN * 4, SLICE = 64, Q = 64, PX = Q * 2; // the window is four tiles wide and wraps round; a slice is what one step sends; a piece is 64 squares of two metres
const box = (ti: number, tj: number, x: number, z: number) => Math.hypot(Math.max(ti * SIDE - 640 - x, 0, x - (ti * SIDE)), Math.max(tj * SIDE - 640 - z, 0, z - (tj * SIDE)));
export const keyOf = (ti: number, tj: number) => ti + ',' + tj;
/** Tiles are counted from the north-west corner of the delta: 0, 0 and 1, 1 are its own, 0, -1 lies north of it. */
export const sheetOf = (ti: number, tj: number) => `${6 + Math.floor(ti / 2)},${5 + Math.floor(tj / 2)}`;
const mod = (a: number, b: number) => ((a % b) + b) % b;
interface Held { t: Tile; ti: number; tj: number; shown: boolean; plants: THREE.InstancedMesh[]; cells: number[]; solids: number; bytes: number; at: number }

/** The ground that is there: what the simulation asks, what the card has been given, and what is still on its way. */
export class Land implements Ground {
  group = new THREE.Group(); clock = new Clock(); held = new Map<string, Held>(); private asked = new Map<string, number>(); private grid = new Map<number, Solid[]>(); private last: Held | null = null;
  /** how near a tile is asked for, how far away it is let go. The second has to stay under 960, or two tiles would want the same place in the window */ LOAD = 680; DROP = 760; most = 2; /** cuts every step that sends something into so many smaller ones: 1, 2, 4 */ fine = 1;
  log = { tiles: [] as { key: string; ms: number; parts: Record<string, number>; wait: number; ready: number }[], asked: 0, dropped: 0, message: 0, worst: '' };
  height2: THREE.DataTexture; paint2: THREE.DataTexture; nets: { g: THREE.InstancedBufferGeometry; at: THREE.InstancedBufferAttribute; end: THREE.InstancedBufferAttribute }[] = []; private sorts: Record<string, { g: THREE.BufferGeometry; m: THREE.Material; far: number }> = {}; private fresh_: THREE.InstancedMesh[] = [];
  constructor(private r: THREE.WebGLRenderer, public ground: GroundData, public sheets: Set<string>, private worker: Worker | null) {
    const mk = (type: THREE.TextureDataType) => { const x = new THREE.DataTexture(null, WIN, WIN, THREE.RGBAFormat, type); x.magFilter = x.minFilter = THREE.LinearFilter; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.source.dataReady = false; x.needsUpdate = true; r.initTexture(x); return x; };
    U.uHeight.value = this.height2 = mk(THREE.HalfFloatType); U.uMat.value = this.paint2 = mk(THREE.UnsignedByteType); const none = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); none.needsUpdate = true; U.uShadeMap.value = none; U.uLampMap.value = none; U.uColorAll.value = 1;
    const mat = groundMat(sheets); for (const s of [1, 2, 4]) { const g = net(s), at = new THREE.InstancedBufferAttribute(new Float32Array(400 * 4), 4), end = new THREE.InstancedBufferAttribute(new Float32Array(400 * 2), 2); at.setUsage(THREE.DynamicDrawUsage); end.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aAt', at); g.setAttribute('aEnd', end); g.instanceCount = 0; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; this.nets.push({ g, at, end }); this.group.add(m); }
    this.sorts = sorts(); if (worker) worker.onmessage = e => { const t0 = performance.now(), m = e.data; if (m.tile) this.take(m.tile, m.parts); else if (m.error) this.log.worst = m.error; this.log.message = Math.max(this.log.message, performance.now() - t0); this.told?.(m); };
  }
  told: ((m: any) => void) | null = null;

  // ── what the simulation asks ──
  private tile(gi: number, gj: number) { const ti = Math.floor(gi / OWN) + 1, tj = Math.floor(gj / OWN) + 1, l = this.last; if (l && l.ti === ti && l.tj === tj) return l; const h = this.held.get(keyOf(ti, tj)); if (h) this.last = h; return h; }
  private sample(pick: (t: Tile) => Float32Array | Uint8Array, wide: number, ch: number, x: number, z: number) {
    let fx = x / 2, fz = z / 2, i = Math.floor(fx), j = Math.floor(fz); const h = this.tile(i, j) ?? this.last; if (!h) return 0; let a = i - (h.ti - 1) * OWN, b = j - (h.tj - 1) * OWN, u = fx - i, v = fz - j; if (a < 0 || b < 0 || a >= OWN || b >= OWN) { a = Math.min(OWN - 1, Math.max(0, a)); b = Math.min(OWN - 1, Math.max(0, b)); u = v = 0; } /* nothing there: the edge of the last tile, for ever, as today */
    const A = pick(h.t); if (wide === ROW) { const k = (b + 1) * ROW + a + 1, p = A[k], q = A[k + 1], r = A[k + ROW], s = A[k + ROW + 1]; return u + v <= 1 ? p + (q - p) * u + (r - p) * v : s + (r - s) * (1 - u) + (q - s) * (1 - v); }
    const e = (m: number, n: number) => A[(Math.min(OWN - 1, n) * OWN + Math.min(OWN - 1, m)) * 4 + ch] / 255, p = e(a, b), q = e(a + 1, b), r = e(a, b + 1), s = e(a + 1, b + 1); return u + v <= 1 ? p + (q - p) * u + (r - p) * v : s + (r - s) * (1 - u) + (q - s) * (1 - v);
  }
  /** Asked thousands of times a second, and nearly always about the tile that was asked about before. */
  height(x: number, z: number) { const l = this.last; if (l) { const fx = x / 2 - (l.ti - 1) * OWN, fz = z / 2 - (l.tj - 1) * OWN; if (fx >= 0 && fz >= 0 && fx < OWN && fz < OWN) { const a = fx | 0, b = fz | 0, u = fx - a, v = fz - b, A = l.t.h, k = (b + 1) * ROW + a + 1; return u + v <= 1 ? A[k] + (A[k + 1] - A[k]) * u + (A[k + ROW] - A[k]) * v : A[k + ROW + 1] + (A[k + ROW] - A[k + ROW + 1]) * (1 - u) + (A[k + 1] - A[k + ROW + 1]) * (1 - v); } } return this.sample(t => t.h, ROW, 0, x, z); }
  tint(w: Tint, x: number, z: number) { return this.sample(t => t.paint, OWN, ['sand', 'field', 'path', 'wood'].indexOf(w), x, z); }
  normal(x: number, z: number, e = 1.2): [number, number, number] { const dx = (this.height(x - e, z) - this.height(x + e, z)) / (2 * e), dz = (this.height(x, z - e) - this.height(x, z + e)) / (2 * e), l = 1 / Math.hypot(dx, 1, dz); return [dx * l, l, dz * l]; }
  fresh(x: number, z: number) { const i = Math.round(x / 2), j = Math.round(z / 2), h = this.tile(i, j); return !h || !h.t.fresh.length ? -99 : h.t.fresh[(j - (h.tj - 1) * OWN + 1) * ROW + i - (h.ti - 1) * OWN + 1]; }
  clear(ax: number, ay: number, az: number, bx: number, by: number, bz: number, margin = 0.5) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 4); for (let i = 1; i < n; i++) { const t = i / n; if (this.height(ax + (bx - ax) * t, az + (bz - az) * t) > ay + (by - ay) * t + margin) return false; } return true; }
  ready(x: number, z: number, r = 0) { for (let ti = Math.floor((x - r) / SIDE) + 1; ti <= Math.floor((x + r) / SIDE) + 1; ti++) for (let tj = Math.floor((z - r) / SIDE) + 1; tj <= Math.floor((z + r) / SIDE) + 1; tj++) if (this.sheets.has(sheetOf(ti, tj)) && box(ti, tj, x, z) <= r && !this.held.get(keyOf(ti, tj))?.shown) return false; return true; }
  drop(sheet: string) { for (const h of [...this.held.values()]) if (h.t.sheet === sheet) this.letGo(h); }
  near(x: number, z: number) { return this.grid.get(cell(Math.floor(x / 12), Math.floor(z / 12))) ?? []; }
  /** How far it is to the nearest ground that ought to be there and is not, whichever way. */
  lead(x: number, z: number) { let d = Infinity; for (const [ti, tj] of this.all()) if (!this.held.get(keyOf(ti, tj))?.shown) d = Math.min(d, box(ti, tj, x, z)); return d; }
  /** The same straight ahead. */
  ahead(x: number, z: number, dx: number, dz: number, most = 640) { for (let d = 0; d <= most; d += 8) { const u = x + dx * d, v = z + dz * d; if (this.sheets.has(sheetOf(Math.floor(u / SIDE) + 1, Math.floor(v / SIDE) + 1)) && !this.ready(u, v)) return d; } return most; }
  /** How many tiles belong round a place. */ tiles(x: number, z: number) { let n = 0; for (const [a, b] of this.all()) if (box(a, b, x, z) <= this.LOAD) n++; return n; }
  *all(): Generator<[number, number]> { for (const s of this.sheets) { const [a, b] = s.split(',').map(Number); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) yield [(a - 6) * 2 + i, (b - 5) * 2 + j]; } }

  // ── what comes and goes ──
  update(x: number, z: number) {
    for (const h of [...this.held.values()]) if (box(h.ti, h.tj, x, z) > this.DROP && !(!this.worker && h.t.sheet === DELTA) /* without a worker the delta is made once, before the ride, and kept: its old recipe cannot be cut into steps */) this.letGo(h);
    if (this.asked.size < this.most) { const w = [...this.all()].map(([a, b]) => ({ a, b, d: box(a, b, x, z), k: keyOf(a, b) })).filter(q => q.d <= this.LOAD && !this.held.has(q.k) && !this.asked.has(q.k)).sort((p, q) => p.d - q.d); for (const q of w.slice(0, this.most - this.asked.size)) this.ask(q.a, q.b, q.d); }
  }
  private ask(ti: number, tj: number, far: number) { const k = keyOf(ti, tj), sheet = sheetOf(ti, tj), i = mod(ti, 2), j = mod(tj, 2); this.asked.set(k, performance.now()); this.log.asked++; if (this.worker) this.worker.postMessage({ sheet, i, j }); else { const me = this; this.clock.add(k, (function* (): Job { const parts: Record<string, number> = {}, t = yield* cook(me.ground, sheet, i, j, (w, ms) => { parts[w] = (parts[w] ?? 0) + ms; }); me.take(t, parts); })(), far, 'cook'); } }
  private take(t: Tile, parts: Record<string, number>) {
    const [gi, gj] = first(t.sheet, t.i, t.j), ti = gi / OWN + 1, tj = gj / OWN + 1, k = keyOf(ti, tj), at = performance.now(), wait = at - (this.asked.get(k) ?? at); this.asked.delete(k);
    const h: Held = { t, ti, tj, shown: false, plants: [], cells: [], solids: 0, bytes: 0, at }; this.held.set(k, h); this.clock.add(k, this.place(h, wait, parts), 0, 'place');
  }
  /** Brings a tile in, a step at a time. The ground first and all of it, so whoever is in a hurry has something to stand on. */
  private *place(h: Held, wait: number, parts: Record<string, number>): Job {
    const { t, ti, tj } = h, u = mod(ti - 1, 4) * OWN, v = mod(tj - 1, 4) * OWN, src = (d: Uint16Array | Uint8Array, type: THREE.TextureDataType) => new THREE.DataTexture(d as Uint8Array, OWN, OWN, THREE.RGBAFormat, type), a = src(t.look, THREE.HalfFloatType), b = src(t.paint, THREE.UnsignedByteType), B = new THREE.Box2(), P = new THREE.Vector2();
    this.last ??= h; const slice = SLICE / this.fine, few = Math.round(3500 / this.fine); for (let y = 0; y < OWN; y += slice) { B.min.set(0, y); B.max.set(OWN, y + slice); P.set(u, v + y); this.r.copyTextureToTexture(a, this.height2, B, P); this.r.copyTextureToTexture(b, this.paint2, B, P); yield slice * OWN * 12; }
    t.look = new Uint16Array(0); a.dispose(); b.dispose(); h.shown = true; this.log.tiles.push({ key: keyOf(ti, tj), ms: t.ms, parts, wait, ready: performance.now() - h.at }); if (this.log.tiles.length > 400) this.log.tiles.shift(); yield 0;
    let y0 = 1e9, y1 = -1e9; for (let i = 0; i < 50; i += 2) { y0 = Math.min(y0, t.span[i]); y1 = Math.max(y1, t.span[i + 1]); } const ball = new THREE.Sphere(new THREE.Vector3(ti * SIDE - 320, (y0 + y1) / 2, tj * SIDE - 320), Math.hypot(SIDE / 2, SIDE / 2, (y1 - y0) / 2 + 8));
    for (const k of KINDS) { const all = t.plants[k], n = all.length / 16; for (let o = 0; o < n; o += few) { const c = Math.min(few, n - o), S = this.sorts[k], m = new THREE.InstancedMesh(S.g, S.m, 0); m.instanceMatrix = new THREE.InstancedBufferAttribute(all.subarray(o * 16, (o + c) * 16), 16); m.count = c; m.boundingSphere = ball; m.userData.far = S.far; m.matrixAutoUpdate = false; m.frustumCulled = false; /* three sends it when it is first drawn, and it is first drawn when the rider first looks that way: so it is drawn once now */ this.group.add(m); h.plants.push(m); this.fresh_.push(m); yield c * 64; } }
    const { n, cuts, kind } = t.solids; for (let i = 0, c = 0; i < n.length; i += 11) { const K = kind[n[i + 10]], s: Solid = { x: n[i], z: n[i + 1], y0: n[i + 2], y1: n[i + 3], hw: n[i + 4], hd: n[i + 5], s: n[i + 6], c: n[i + 7], tag: K.tag, climb: K.climb, surf: K.surf, heads: K.heads }; if (n[i + 8] === n[i + 8]) s.r = n[i + 8]; if (K.planes) { s.cut = cuts.subarray(c, c + K.planes * 4); c += K.planes * 4; } this.set(s, h); if (i % (11 * 150) === 11 * 149) yield 0; }
  }
  private set(s: Solid, h: Held) { const R = s.r ?? Math.hypot(s.hw, s.hd); h.solids++; for (let i = Math.floor((s.x - R) / 12); i <= Math.floor((s.x + R) / 12); i++) for (let j = Math.floor((s.z - R) / 12); j <= Math.floor((s.z + R) / 12); j++) { const k = cell(i, j); let a = this.grid.get(k); if (!a) this.grid.set(k, (a = [])); a.push(s); h.cells.push(k); (s as Solid & { of?: Held }).of = h; } }
  private letGo(h: Held) {
    const k = keyOf(h.ti, h.tj); this.held.delete(k); this.clock.drop(k); this.log.dropped++; if (this.last === h) this.last = null; for (const m of h.plants) m.visible = false; const grid = this.grid, group = this.group;
    this.clock.add('-' + k, (function* (): Job { for (const m of h.plants) { group.remove(m); m.dispose(); yield 0; } let n = 0; for (const c of h.cells) { const a = grid.get(c); if (!a) continue; const b = a.filter(s => (s as Solid & { of?: Held }).of !== h); b.length ? grid.set(c, b) : grid.delete(c); if (++n % 300 === 0) yield 0; } })(), 1e6, 'drop');
  }

  // ── what is drawn ──
  private fr = new THREE.Frustum(); private M = new THREE.Matrix4(); private ball = new THREE.Sphere(); pieces = 0;
  look(cam: THREE.Camera) {
    const c = cam.position, n = [0, 0, 0]; this.fr.setFromProjectionMatrix(this.M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); this.pieces = 0;
    for (const h of this.held.values()) { if (!h.shown) continue; const X = h.ti * SIDE - 1280, Z = h.tj * SIDE - 1280, right = this.held.get(keyOf(h.ti + 1, h.tj))?.shown, down = this.held.get(keyOf(h.ti, h.tj + 1))?.shown; /* the last row of points of a tile is the first of the next: where there is none yet, the edge is pulled in by one square */
      for (let b = 0; b < 5; b++) for (let a = 0; a < 5; a++) { const lo = h.t.span[(b * 5 + a) * 2], hi = h.t.span[(b * 5 + a) * 2 + 1], x = X + 640 + a * PX, z = Z + 640 + b * PX; this.ball.center.set(x + 64, (lo + hi) / 2, z + 64); this.ball.radius = Math.hypot(64, 64, (hi - lo) / 2 + 7) + 1; if (!this.fr.intersectsSphere(this.ball)) continue;
        const d = Math.max(Math.abs(x + 64 - c.x), Math.abs(z + 64 - c.z)) - 64, l = d < 70 ? 0 : d < 230 ? 1 : 2, N = this.nets[l], k = n[l]++, I = mod(h.ti - 1, 4) * OWN + a * Q, J = mod(h.tj - 1, 4) * OWN + b * Q, s = [1, 2, 4][l]; N.at.array.set([x, z, I, J], k * 4); N.end.array.set([a === 4 && !right ? I + Q - s : I + Q, b === 4 && !down ? J + Q - s : J + Q], k * 2); this.pieces++; } }
    this.nets.forEach((N, i) => { N.g.instanceCount = n[i]; for (const [q, w] of [[N.at, 4], [N.end, 2]] as const) { q.clearUpdateRanges(); q.addUpdateRange(0, n[i] * w); q.needsUpdate = n[i] > 0; } });
    for (const h of this.held.values()) { const d = box(h.ti, h.tj, c.x, c.z); for (const m of h.plants) m.visible = !m.frustumCulled || d < m.userData.far; }
  }
  /** Call after every picture: what has been drawn once is on the card and may be left out from now on. */
  drawn() { for (const m of this.fresh_) m.frustumCulled = true; this.fresh_.length = 0; }
  bytes() { let cpu = 0; for (const h of this.held.values()) { const t = h.t; cpu += t.h.byteLength + t.paint.byteLength + t.look.byteLength + t.fresh.byteLength + t.solids.n.byteLength + t.solids.cuts.byteLength; for (const k in t.plants) cpu += t.plants[k].byteLength + t.starts[k].byteLength; } return { ground: [...this.held.values()].reduce((s, h) => s + h.t.h.byteLength + h.t.paint.byteLength + h.t.look.byteLength + h.t.fresh.byteLength, 0), all: cpu, tiles: this.held.size, solids: [...this.held.values()].reduce((s, h) => s + h.solids, 0), cells: this.grid.size }; }
}
const cell = (i: number, j: number) => (i + 8192) * 16384 + j + 8192;

/** The squares of a piece with a skirt round it, for every piece of the world alike: the card looks up how high each point lies. */
function net(step: number) {
  const n = Q / step + 1, p: number[] = [], ix: number[] = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) p.push(i * step, 0, j * step); for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  let v = n * n; const rim = (f: (k: number) => [number, number], flip: boolean) => { for (let k = 0; k < n; k++) { const [i, j] = f(k); p.push(i * step, step * 1.6, j * step); if (k === n - 1) continue; const [q, r] = f(k + 1), a = j * n + i, b = r * n + q, c = v + k, d = v + k + 1; flip ? ix.push(a, b, c, b, d, c) : ix.push(a, c, b, b, c, d); } v += n; };
  rim(k => [k, 0], true); rim(k => [k, n - 1], false); rim(k => [0, k], false); rim(k => [n - 1, k], true); const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(p.length), 3, true)); /* never read, but without it three takes the mesh for flat facets */ g.setIndex(ix); return g;
}
/** The delta's own ground material, asked of `TerrainMesh` itself, with every look-up led to the window instead of the one square. So what it costs to compile and to draw is what it costs in the game. */
function groundMat(sheets: Set<string>) {
  const t = new TerrainMesh({ h: new Float32Array(OLD * OLD) } as unknown as Terrain), m = (t.group.children[0] as THREE.Mesh).material as THREE.Material; t.group.traverse(o => (o as THREE.Mesh).geometry?.dispose()); const xs = [...sheets].map(s => s.split(',').map(Number)), a0 = Math.min(...xs.map(q => q[0])), a1 = Math.max(...xs.map(q => q[0])), b0 = Math.min(...xs.map(q => q[1])), b1 = Math.max(...xs.map(q => q[1]));
  const old = m.onBeforeCompile, rim = `( ${640}.+max( abs( wp.x-(${(((a0 + a1) / 2 - 6) * 1280).toFixed(1)}) )-${((a1 - a0 + 1) * 640).toFixed(1)}, abs( wp.z-(${(((b0 + b1) / 2 - 5) * 1280).toFixed(1)}) )-${((b1 - b0 + 1) * 640).toFixed(1)} ) )`; m.onBeforeCompile = (s, r) => { old.call(m, s, r); const need = (from: string, to: string, what: 'fragmentShader' | 'vertexShader' = 'fragmentShader') => { if (!s[what].includes(from)) throw new Error('the ground shader has changed: ' + from); s[what] = s[what].split(from).join(to); };
    need('texture2D( uHeight, ( vWP.xz+of )/1280.0+.5 ).gab', 'slopeAt( vWP.xz+of )'); need('/1280.0+.5', '*WK+WO'); need('max(abs(wp.x),abs(wp.z))', rim); s.fragmentShader = `#define WK ${(1 / 2560).toFixed(9)}\n#define WO ${(0.5 / WIN).toFixed(9)}\n` + s.fragmentShader; need('uniform sampler2D uHeight;', 'uniform sampler2D uHeight; vec3 slopeAt( vec2 p ){ vec2 s = texture2D( uHeight, p*WK+WO ).gb; return vec3( s, sqrt( max( 0., 1.-dot( s, s ) ) ) ); }');
    need('#include <common>', `#include <common>\nuniform sampler2D uHeight; attribute vec4 aAt; attribute vec2 aEnd;`, 'vertexShader'); need('#include <beginnormal_vertex>', `ivec2 nd = ivec2( min( aAt.zw+position.xz, aEnd ) ); if( nd.x >= ${WIN} ) nd.x -= ${WIN}; if( nd.y >= ${WIN} ) nd.y -= ${WIN}; vec4 hh = texelFetch( uHeight, nd, 0 ); vec3 objectNormal = vec3( hh.g, sqrt( max( 0., 1.-hh.g*hh.g-hh.b*hh.b ) ), hh.b );`, 'vertexShader'); need('#include <begin_vertex>', 'vec3 transformed = vec3( aAt.x+position.x*2., hh.r+hh.a-position.y, aAt.y+position.z*2. );', 'vertexShader'); };
  const key = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => key() + ':window' + rim; return m;
}
/** Plants of a few triangles each: they are here to be loaded, not to be looked at. */
function sorts() {
  const paint = (g: THREE.BufferGeometry, hex: number) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
  const join = (L: THREE.BufferGeometry[]) => { const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const a = new Float32Array(L.reduce((s, q) => s + q.attributes[k].array.length, 0)); let o = 0; for (const q of L) { a.set(q.attributes[k].array as Float32Array, o); o += q.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(a, 3)); } return g; };
  const m = inkMat({ vertexColors: true, key: 'spike' }), old = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { old.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('max(abs(wp.x),abs(wp.z))', '0.'); }; const trunk = (h: number, r: number) => paint(new THREE.CylinderGeometry(r * 0.7, r, h, 5, 1, true).translate(0, h / 2, 0), 0x5a4436);
  const ball = (r: number, y: number, hex: number, sy = 0.8) => paint(new THREE.IcosahedronGeometry(r, 1).scale(1, sy, 1).translate(0, y, 0), hex), tuft = new THREE.BufferGeometry(); { const p: number[] = [], q: number[] = []; for (let i = 0; i < 4; i++) { const a = i * 1.7, c = Math.cos(a), s = Math.sin(a), l = 0.16 * (i % 2 ? 1 : -1); p.push(-c * 0.05 + l, 0, -s * 0.05, c * 0.05 + l, 0, s * 0.05, l + s * 0.1, 0.55, c * 0.1); q.push(0, 1, 0, 0, 1, 0, 0, 1, 0); } tuft.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); tuft.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); }
  const two = inkMat({ vertexColors: true, key: 'spike', side: THREE.DoubleSide }); two.onBeforeCompile = m.onBeforeCompile;
  return { pine: { g: join([trunk(2, 0.24), paint(new THREE.ConeGeometry(1.9, 3.4, 7, 1, true).translate(0, 3.2, 0), 0x33543a), paint(new THREE.ConeGeometry(1.35, 3, 7, 1, true).translate(0, 5.1, 0), 0x3b6040)]), m, far: 1e9 }, broad: { g: join([trunk(2.6, 0.26), ball(2, 4.1, 0x55753f)]), m, far: 1e9 }, bush: { g: join([ball(0.75, 0.4, 0x4d6b3c)]), m, far: 420 }, rock: { g: join([paint(new THREE.IcosahedronGeometry(0.9, 0).scale(1, 0.75, 1).translate(0, 0.25, 0), 0x8a8078)]), m, far: 420 }, tuft: { g: paint(tuft, 0x7d8f4c), m: two, far: 90 } } as Record<string, { g: THREE.BufferGeometry; m: THREE.Material; far: number }>;
}
