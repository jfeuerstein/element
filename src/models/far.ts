// People seen from a distance. A figure near by has up to 90,000 triangles; ten metres away most of them are smaller than a pixel. So every figure carries two shorter lists of triangles over the same points,
// worked out here from the figure itself once somebody comes into view, a few milliseconds a picture. Nothing about it is stored in the packs.
// The list is made by drawing one point after another into its neighbour, the least missed first. No point is moved or made up, so colour, painted shade, weights, face and the width of the line stay as they are.
import * as THREE from 'three';
/** Which list is drawn: `near` and `mid` are how large one metre has to look (1 = as high as half the picture) for the full and the middle one. `back` keeps a figure at the edge from flickering between two. */
export const FAR = { near: 0.25, mid: 0.1, back: 0.06, /** milliseconds a picture for working lists out; the last step may run over by about one more */ ms: 3, /** for looking at one list from close by: -1 lets the distance choose */ pin: -1 };
/** For each list: the part of the triangles it may keep, at most how many, how far a point may be missed (metres), and what size of loose piece is left out. */
const GOAL = [[0.2, 15000, 0.006, 0.004], [0.055, 4500, 0.018, 0.02]];
interface Cut { full: number; ready: boolean; at: number[]; n: number[] }
const cutOf = (g: THREE.BufferGeometry) => g.userData.cut as Cut | undefined;
let line: THREE.BufferGeometry[] = [], job: Generator<void, void> | null = null, frame = -1, spent = 0, due = 0;
/** Gives a figure room for its shorter lists behind the full one; they are filled in when they are first wanted. */
export function thinned(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const ix = g.index; if (!ix || g.groups.length || cutOf(g) || ix.count < 9000) return g;
  const full = ix.count, room = GOAL.map(([k, m]) => Math.ceil(Math.min(m, full / 3 * k) * 1.2) * 3 + 300 /* whoever has much that cannot be thinned gets a little more, or the last of the list, the head, is cut off */), a = new Uint32Array(full + room[0] + room[1]); a.set(ix.array as Uint32Array); g.setIndex(new THREE.BufferAttribute(a, 1));
  g.userData.cut = { full, ready: false, at: [full, full + room[0]], n: room.slice() } as Cut; g.setDrawRange(0, full); return g;
}
const wanted = (g: THREE.BufferGeometry, c: Cut, r: THREE.WebGLRenderer) => { if (c.ready) return true; if (!line.includes(g)) line.push(g); const f = r.info.render.frame; if (f !== frame) { frame = f; spent = 0; } const t0 = performance.now(); due = t0 + FAR.ms - spent; while (spent < FAR.ms && line.length) { job ??= thin(line[0]); if (job.next().done) { job = null; line.shift(); } spent = FAR.ms - due + performance.now(); } return c.ready; };
/** All that is still waiting, at once: for pictures. */
export function thinNow() { due = Infinity; while (line.length) { job ??= thin(line[0]); while (!job.next().done); job = null; line.shift(); } }
const show = (g: THREE.BufferGeometry, c: Cut, k: number) => (k ? g.setDrawRange(c.at[k - 1], c.n[k - 1]) : g.setDrawRange(0, c.full));
const pick = (r: THREE.WebGLRenderer, m: THREE.Object3D, cam: THREE.Camera, g: THREE.BufferGeometry, c: Cut, now: number) => {
  const e = m.matrixWorld.elements, v = cam.matrixWorld.elements, s = (m.userData.fine ?? 1 /* below 1: one of many, who may be thinner sooner than somebody who stands alone */) * cam.projectionMatrix.elements[5] / Math.max(0.1, Math.hypot(e[12] - v[12], e[13] + 1 - v[13], e[14] - v[14])), b = (k: number) => 1 + (now >= k ? FAR.back : -FAR.back);
  let k = FAR.pin >= 0 ? FAR.pin : s > FAR.near * b(1) ? 0 : s > FAR.mid * b(2) ? 1 : 2; if (k && !wanted(g, c, r)) k = 0; return k; };
/** Nobody outside the picture is drawn: `high` and `wide` are a ball round everything the figure may do. */
export function within(high: number, wide: number, ...ms: THREE.SkinnedMesh[]) { for (const m of ms) { m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, high, 0), wide); m.frustumCulled = true; } }
/** The figure and its line choose by themselves how finely they are drawn; the shadow is always drawn from the shortest list: one step of the shadow map is wider than two fingers. */
export function byDistance(...ms: THREE.Mesh[]) {
  let now = 0; for (const m of ms) { let own = 0; const g = m.geometry, c = cutOf(g); if (!c) continue;
    m.onBeforeRender = (r, _s, cam) => { const k = own = pick(r as THREE.WebGLRenderer, m, cam, g, c, own); if (m === ms[ms.length - 1]) now = k; show(g, c, k); };
    m.onBeforeShadow = r => show(g, c, wanted(g, c, r as THREE.WebGLRenderer) ? 2 : 0); m.onAfterShadow = () => show(g, c, now); }
}
/** `thin` in steps: it stops after every few milliseconds of work and is taken up again in the next picture. */
function* thin(g: THREE.BufferGeometry): Generator<void, void> {
  const cut = cutOf(g)!, A = g.attributes, ps = A.position.array as Float32Array, no = A.normal.array as Float32Array, fa = A.aFace?.array as Float32Array | undefined, fo = A.aFold?.array as Float32Array | undefined, si = A.skinIndex.array, sw = A.skinWeight.array as Float32Array, N = A.position.count, all = g.index!.array as Uint32Array;
  // points that stand in the same place are one: `P` is the place of each
  let size = 1; while (size < N * 2) size *= 2; const slot = new Int32Array(size).fill(-1), bits = new Uint32Array(ps.buffer, ps.byteOffset, N * 3), P = new Int32Array(N), at = new Int32Array(N); let M = 0;
  for (let i = 0; i < N; i++) { if (!(i & 1023) && performance.now() > due) yield; const x = bits[i * 3], y = bits[i * 3 + 1], z = bits[i * 3 + 2]; let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0; h = ((h ^ (h >>> 15)) >>> 0) & (size - 1); for (; ; h = (h + 1) & (size - 1)) { const q = slot[h]; if (q < 0) { slot[h] = M; at[M] = i; P[i] = M++; break; } const j = at[q]; if (bits[j * 3] === x && bits[j * 3 + 1] === y && bits[j * 3 + 2] === z) { P[i] = q; break; } } }
  yield;
  let T = 0; const tv = new Int32Array(cut.full), tp = new Int32Array(cut.full); for (let i = 0; i < cut.full; i += 3) { if (!(i % 24576) && performance.now() > due) yield; const a = all[i], b = all[i + 1], c = all[i + 2]; if (P[a] === P[b] || P[b] === P[c] || P[c] === P[a]) continue; const f = T++ * 3; tv[f] = a; tv[f + 1] = b; tv[f + 2] = c; tp[f] = P[a]; tp[f + 1] = P[b]; tp[f + 2] = P[c]; }
  yield; const twin = yield* sheets(tv, tp, T, N); if (twin) T -= twin.n;
  const Q = new Float64Array(M * 11), debt = new Float64Array(M), pr = new Int32Array(M), vm = new Int32Array(N), lock = new Uint8Array(M), flag = new Uint8Array(M), first = new Int32Array(M + 1), round = new Int32Array(T * 3), kind = new Uint8Array(T * 3), ca = new Int32Array(T * 3), cb = new Int32Array(T * 3), cc = new Float32Array(T * 3), key = new Uint32Array(cc.buffer), order = new Int32Array(T * 3), heap = new Int32Array(4097);
  const X = (p: number, k: number) => ps[at[p] * 3 + k];
  const plane = (p: number, a: number, b: number, c: number, d: number, w: number) => { const q = p * 11; Q[q] += a * a * w; Q[q + 1] += b * b * w; Q[q + 2] += c * c * w; Q[q + 3] += a * b * w; Q[q + 4] += a * c * w; Q[q + 5] += b * c * w; Q[q + 6] += a * d * w; Q[q + 7] += b * d * w; Q[q + 8] += c * d * w; Q[q + 9] += d * d * w; };
  const miss = (p: number, x: number, y: number, z: number) => { const q = p * 11, w = Q[q + 10]; return w ? Math.abs(Q[q] * x * x + Q[q + 1] * y * y + Q[q + 2] * z * z + 2 * (Q[q + 3] * x * y + Q[q + 4] * x * z + Q[q + 5] * y * z + Q[q + 6] * x + Q[q + 7] * y + Q[q + 8] * z) + Q[q + 9]) / w : 0; };
  const table = function* (): Generator<void, void> { first.fill(0); for (let i = 0; i < T * 3; i++) first[tp[i]]++; let s = 0; for (let i = 0; i <= M; i++) { s += first[i]; first[i] = s; } yield; for (let i = T * 3 - 1; i >= 0; i--) { if (!(i & 16383) && performance.now() > due) yield; round[--first[tp[i]]] = (i / 3) | 0; } };
  /** what is lost besides form when `a` is drawn into `b`: the way the surface faces, what it hangs on, its painted shade */
  const other = (a: number, b: number, l2: number) => { const x = a * 3, y = b * 3, p = a * 4, q = b * 4; let w = 0; for (let i = 0; i < 4; i++) { const k = sw[p + i]; if (!k) continue; let o = 0; for (let j = 0; j < 4; j++) if (si[q + j] === si[p + i]) o += sw[q + j]; w += Math.abs(k - o); } let e = l2 * (0.05 * (1 - (no[x] * no[y] + no[x + 1] * no[y + 1] + no[x + 2] * no[y + 2])) + 0.02 * w); if (fa) e += l2 * 0.03 * Math.abs(fa[p + 3] - fa[q + 3]); if (fo && (Math.abs(fo[p + 2] - fo[q + 2]) > 1e-4 || Math.abs(fo[p + 3] - fo[q + 3]) > 1e-4)) e += l2 * 0.05; return e; };
  yield* table(); yield; let open = true;
  for (let i = 0; i < T * 3; i += 3) { if (!(i % 3072) && performance.now() > due) yield; const a = tp[i], b = tp[i + 1], c = tp[i + 2], x = X(a, 0), y = X(a, 1), z = X(a, 2), ex = X(b, 0) - x, ey = X(b, 1) - y, ez = X(b, 2) - z, fx = X(c, 0) - x, fy = X(c, 1) - y, fz = X(c, 2) - z; let u = ey * fz - ez * fy, v = ez * fx - ex * fz, w = ex * fy - ey * fx; const l = Math.hypot(u, v, w); if (l < 1e-14) continue; u /= l; v /= l; w /= l; const d = -(u * x + v * y + w * z), s = l / 6; for (const p of [a, b, c]) { plane(p, u, v, w, d, s); Q[p * 11 + 10] += s; } }
  yield;
  for (let step = 0; step < GOAL.length; step++) {
    const goal = Math.floor(Math.min(GOAL[step][1], Math.floor(cut.full / 3 * GOAL[step][0])) * (twin ? 1 - twin.n * 3 / cut.full : 1)), most = GOAL[step][2] ** 2;
    for (let pass = 0; pass < 40 && T > goal; pass++) {
      yield* table(); flag.fill(0); let n = 0;
      // the edges: 1 between two colours, 2 with nothing on the other side
      for (let i = 0; i < T * 3; i++) { if (!(i & 1023) && performance.now() > due) yield; const f = i - (i % 3), j = f + ((i + 1) % 3), a = tp[i], b = tp[j]; let k = 2; for (let r = first[a]; r < first[a + 1]; r++) { const t = round[r] * 3; if (t === f) continue; const m = tp[t] === b ? 0 : tp[t + 1] === b ? 1 : tp[t + 2] === b ? 2 : -1; if (m < 0) continue; const o = t + ((m + 1) % 3); if (tp[o] === a) { k = tv[o] === tv[i] && tv[t + m] === tv[j] ? 0 : 1; if (a > b) k = 3; break; } } kind[i] = k; if (k === 1 || k === 2) { if (flag[a] < 9) flag[a]++; if (flag[b] < 9) flag[b]++; if (open) { /* an edge of a colour or of the cloth holds its line */ const c = tp[f + ((i + 2) % 3)], x = X(a, 0), y = X(a, 1), z = X(a, 2), ex = X(b, 0) - x, ey = X(b, 1) - y, ez = X(b, 2) - z, fx = X(c, 0) - x, fy = X(c, 1) - y, fz = X(c, 2) - z, l2 = ex * ex + ey * ey + ez * ez, o = (ex * fx + ey * fy + ez * fz) / (l2 || 1); let u = fx - ex * o, v = fy - ey * o, w = fz - ez * o; const l = Math.hypot(u, v, w); if (l > 1e-9) { u /= l; v /= l; w /= l; const d = -(u * x + v * y + w * z), s = l2 * (k === 2 ? 3 : 0.7); plane(a, u, v, w, d, s); plane(b, u, v, w, d, s); } } } }
      open = false; yield;
      for (let i = 0; i < T * 3; i++) { if (!(i & 1023) && performance.now() > due) yield; const k = kind[i]; if (k === 3) continue; const f = i - (i % 3), j = f + ((i + 1) % 3), a = tp[i], b = tp[j], ab = !flag[a] || (k > 0 && flag[a] === 2), ba = !flag[b] || (k > 0 && flag[b] === 2); if (!ab && !ba) continue; const ax = X(a, 0), ay = X(a, 1), az = X(a, 2), bx = X(b, 0), by = X(b, 1), bz = X(b, 2), l2 = (ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2, o = other(tv[i], tv[j], l2), p = ab ? miss(a, bx, by, bz) + debt[a] + o : Infinity, q = ba ? miss(b, ax, ay, az) + debt[b] + o : Infinity; if (p <= q) { ca[n] = a; cb[n] = b; cc[n++] = p; } else { ca[n] = b; cb[n] = a; cc[n++] = q; } }
      yield;
      heap.fill(0); for (let i = 0; i < n; i++) heap[(key[i] >>> 19) + 1]++; yield; for (let i = 0; i < 4096; i++) heap[i + 1] += heap[i]; for (let i = 0; i < n; i++) { if (!(i & 8191) && performance.now() > due) yield; order[heap[key[i] >>> 19]++] = i; }
      const want = T - goal, stop = Math.min(most, n > want / 2 ? cc[order[want >> 1]] * 1.5 : Infinity); let gone = 0; lock.fill(0); for (let i = 0; i < M; i++) pr[i] = i; yield; for (let i = 0; i < T * 3; i++) vm[tv[i]] = tv[i]; yield;
      for (let i = 0; i < n && gone < want; i++) { if (!(i & 255) && performance.now() > due) yield; const c = order[i], a = ca[c], b = cb[c], e = cc[c]; if (e > most || (e > stop && gone > want / 6)) break; if (lock[a] || lock[b]) continue;
        const bx = X(b, 0), by = X(b, 1), bz = X(b, 2); let ok = true, less = 0;
        for (let r = first[a]; r < first[a + 1] && ok; r++) { const t = round[r] * 3, m = tp[t] === a ? 0 : tp[t + 1] === a ? 1 : 2, j = t + ((m + 1) % 3), k = t + ((m + 2) % 3), p = pr[tp[j]], q = pr[tp[k]]; if (p === b || q === b) { if (tp[j] === b) { vm[tv[t + m]] = tv[j]; less++; } else if (tp[k] === b) { vm[tv[t + m]] = tv[k]; less++; } else ok = false; continue; } if (p === q) continue;
          const px = X(p, 0), py = X(p, 1), pz = X(p, 2), ux = X(q, 0) - px, uy = X(q, 1) - py, uz = X(q, 2) - pz, sx = X(a, 0) - px, sy = X(a, 1) - py, sz = X(a, 2) - pz, wx = bx - px, wy = by - py, wz = bz - pz, n0 = uy * sz - uz * sy, n1 = uz * sx - ux * sz, n2 = ux * sy - uy * sx, m0 = uy * wz - uz * wy, m1 = uz * wx - ux * wz, m2 = ux * wy - uy * wx; if (n0 * m0 + n1 * m1 + n2 * m2 <= 0.25 * Math.sqrt((n0 * n0 + n1 * n1 + n2 * n2) * (m0 * m0 + m1 * m1 + m2 * m2))) ok = false; }
        if (ok) for (let r = first[a]; r < first[a + 1]; r++) { const t = round[r] * 3, m = tp[t] === a ? 0 : tp[t + 1] === a ? 1 : 2; if (vm[tv[t + m]] === tv[t + m]) { ok = false; break; } }
        if (!ok) { for (let r = first[a]; r < first[a + 1]; r++) { const t = round[r] * 3, m = tp[t] === a ? 0 : tp[t + 1] === a ? 1 : 2; vm[tv[t + m]] = tv[t + m]; } continue; }
        pr[a] = b; lock[a] = lock[b] = 1; gone += less; debt[b] = Math.max(debt[b], debt[a] + Math.max(0, e - miss(a, bx, by, bz) - debt[a])); for (let k = 0; k < 11; k++) Q[b * 11 + k] += Q[a * 11 + k]; }
      let m = 0; for (let i = 0; i < T * 3; i += 3) { if (!(i % 24576) && performance.now() > due) yield; const a = pr[tp[i]], b = pr[tp[i + 1]], c = pr[tp[i + 2]]; if (a === b || b === c || c === a) continue; const x = vm[tv[i]], y = vm[tv[i + 1]], z = vm[tv[i + 2]]; tp[m] = a; tp[m + 1] = b; tp[m + 2] = c; tv[m] = x; tv[m + 1] = y; tv[m + 2] = z; m += 3; }
      const T0 = T; T = m / 3; yield; if (T0 - T < T0 * 0.004) break;
    }
    // loose pieces too small to be seen from there are left out
    for (let i = 0; i < M; i++) pr[i] = i; const top = (i: number) => { while (pr[i] !== i) i = pr[i] = pr[pr[i]]; return i; }; for (let i = 0; i < T * 3; i += 3) { const a = top(tp[i]); pr[top(tp[i + 1])] = a; pr[top(tp[i + 2])] = a; }
    yield; const box = new Map<number, number[]>(); for (let i = 0; i < T * 3; i++) { if (!(i & 8191) && performance.now() > due) yield; const p = tp[i], r = top(p); let b = box.get(r); if (!b) box.set(r, (b = [9, 9, 9, -9, -9, -9])); for (let k = 0; k < 3; k++) { const x = X(p, k); if (x < b[k]) b[k] = x; if (x > b[k + 3]) b[k + 3] = x; } }
    yield; const cap = Math.floor(((step ? all.length : cut.at[1]) - cut.at[step]) / 3) * 3; let m = 0; for (let i = 0; i < T * 3 && m < cap; i += 3) { const b = box.get(top(tp[i]))!; if (Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) < GOAL[step][3]) continue; const o = cut.at[step] + m; all[o] = tv[i]; all[o + 1] = tv[i + 1]; all[o + 2] = tv[i + 2]; m += 3; }
    if (twin) for (let i = 0; i < T * 3 && m < cap; i += 3) { const x = twin.of[tv[i]], y = twin.of[tv[i + 2]], z = twin.of[tv[i + 1]]; if (x < 0 || y < 0 || z < 0) continue; const b = box.get(top(tp[i]))!; if (Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) < GOAL[step][3]) continue; const o = cut.at[step] + m; all[o] = x; all[o + 1] = y; all[o + 2] = z; m += 3; }
    cut.n[step] = m; yield;
  }
  const ix = g.index!; ix.addUpdateRange(cut.full, all.length - cut.full); ix.needsUpdate = true; cut.ready = true;
}
/** Cloth drawn from both sides has every triangle twice, once turned over (`lined` in dress.ts). Only the outside is thinned, or no edge of it could be moved; the inside is made again from what is left. Gives for every point the one on the other side, and takes the turned triangles out of the list. */
function* sheets(tv: Int32Array, tp: Int32Array, T: number, N: number): Generator<void, { n: number; of: Int32Array } | null> {
  let size = 1; while (size < T * 2) size *= 2; const slot = new Int32Array(size).fill(-1), off = new Uint8Array(T), of = new Int32Array(N).fill(-1); let n = 0;
  const first = (i: number) => (tp[i] < tp[i + 1] ? (tp[i] < tp[i + 2] ? 0 : 2) : tp[i + 1] < tp[i + 2] ? 1 : 2), hash = (a: number, b: number, c: number) => { const h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791); return ((h ^ (h >>> 15)) >>> 0) & (size - 1); };
  for (let t = 0; t < T; t++) { if (!(t & 2047) && performance.now() > due) yield; const i = t * 3, k = first(i), a = i + k, b = i + (k + 1) % 3, c = i + (k + 2) % 3; let found = -1;
    for (let h = hash(tp[a], tp[c], tp[b]); slot[h] >= 0; h = (h + 1) & (size - 1)) { const j = slot[h] * 3, q = first(j); if (!off[slot[h]] && tp[j + q] === tp[a] && tp[j + (q + 1) % 3] === tp[c] && tp[j + (q + 2) % 3] === tp[b]) { found = j; break; } }
    if (found >= 0) { const q = first(found); of[tv[found + q]] = tv[a]; of[tv[found + (q + 1) % 3]] = tv[c]; of[tv[found + (q + 2) % 3]] = tv[b]; off[t] = 1; n++; continue; }
    let h = hash(tp[a], tp[b], tp[c]); while (slot[h] >= 0) h = (h + 1) & (size - 1); slot[h] = t; }
  if (n < 1000) return null; // somebody's few loose leaves are left as they are
  let m = 0; for (let t = 0; t < T; t++) { if (off[t]) continue; for (let q = 0; q < 3; q++) { tv[m * 3 + q] = tv[t * 3 + q]; tp[m * 3 + q] = tp[t * 3 + q]; } m++; } return { n, of };
}
