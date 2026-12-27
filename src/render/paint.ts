import * as THREE from 'three';
import { RNG, TAU, clamp, noise2 } from '../core/math';

/** The painter's box: every brush mark in the world is made here, once, at start-up. */
const tex = (d: Uint8Array, w: number, h: number, wrap = true) => { const t = new THREE.DataTexture(d, w, h); if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
const canvas = (n: number) => { const c = document.createElement('canvas'); c.width = c.height = n; return c.getContext('2d', { willReadFrequently: true })!; };

/** Tileable loaded-brush strokes. r: broad strokes, g: small dabs, b: dry scratches, a: slow wash. */
export function strokeTexture(n = 512) {
  const layer = (seed: number, count: number, L: [number, number], W: [number, number], lean: number, spread: number, al: number) => {
    const g = canvas(n), r = new RNG(seed); g.fillStyle = '#808080'; g.fillRect(0, 0, n, n); g.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const x = r.next() * n, y = r.next() * n, a = lean + (r.next() - 0.5) * spread, l = r.range(...L), w = r.range(...W), v = 128 + (r.next() - 0.5) * 2 * 105, bend = (r.next() - 0.5) * 0.5, hairs = Math.max(2, Math.round(w / 2.2));
      const dx = Math.cos(a), dy = Math.sin(a);
      for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { if (x + ox < -L[1] || x + ox > n + L[1] || y + oy < -L[1] || y + oy > n + L[1]) continue;
        for (let h = 0; h < hairs; h++) { const q = (h / (hairs - 1 || 1) - 0.5) * w, k = clamp(v + ((h * 7919 + i * 31) % 17 - 8) * 3.2, 0, 255) | 0, t0 = ((h * 37 + i * 13) % 11) / 60, t1 = 1 - ((h * 53 + i * 7) % 13) / 45; g.strokeStyle = `rgba(${k},${k},${k},${al})`; g.lineWidth = w / hairs * 1.5; const sx = x + ox - dy * q, sy = y + oy + dx * q; g.beginPath(); g.moveTo(sx + dx * l * t0, sy + dy * l * t0); g.quadraticCurveTo(sx + dx * l * 0.5 - dy * bend * l * 0.3, sy + dy * l * 0.5 + dx * bend * l * 0.3, sx + dx * l * t1, sy + dy * l * t1); g.stroke(); } }
    }
    return g.getImageData(0, 0, n, n).data;
  };
  const A = layer(3, 620, [70, 190], [16, 40], 0.12, 0.7, 0.5), B = layer(5, 1500, [16, 46], [6, 15], 0.5, 3.2, 0.6), C2 = layer(8, 900, [60, 220], [1.5, 4], 0.03, 0.12, 0.5), d = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) { const x = (i % n) / n, y = Math.floor(i / n) / n; d[i * 4] = A[i * 4]; d[i * 4 + 1] = B[i * 4]; d[i * 4 + 2] = C2[i * 4]; d[i * 4 + 3] = clamp(0.5 + 0.8 * noise2(x * 4, y * 4, 4) + 0.35 * noise2(x * 9, y * 9, 9)) * 255; }
  return tex(d, n, n);
}

/** Chiselled rock: rg = tilt of each plane, b = crack line, a = plane tone. Tall cells, so cliffs break downward. */
export function rockTexture(n = 512) {
  const gx = 8, gy = 3, r = new RNG(41), P: [number, number, number, number, number][] = []; for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) P.push([(i + r.range(0.08, 0.92)) / gx, (j + r.range(0.08, 0.92)) / gy, r.range(-1, 1), r.range(-1, 1), r.next()]);
  const d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n + 0.022 * noise2((x / n) * 9, (y / n) * 9, 9) + 0.008 * noise2((x / n) * 30, (y / n) * 30, 30), v = y / n + 0.022 * noise2((x / n) * 8 + 50, (y / n) * 8, 8); let a = 9, b = 9, bi = 0; const ci = Math.floor(u * gx), cj = Math.floor(v * gy);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const k = (((cj + j) % gy) + gy) % gy * gx + (((ci + i) % gx) + gx) % gx, p = P[k]; const wr = (a: number) => a - Math.round(a), dx = wr(u - p[0]) * gx, dy = wr(v - p[1]) * gy, lean = 0.34 + p[2] * 0.3, X = Math.abs(dx + dy * lean), Y = Math.abs(dy - dx * 0.16); /* leaning shards, not bricks */ const q = 0.55 * Math.hypot(X * 1.05, Y * 0.62) + 0.45 * Math.max(X * 0.95 + Y * 0.2, Y * 0.62 + X * 0.3); if (q < a) { b = a; a = q; bi = k; } else if (q < b) b = q; }
    const p = P[bi], o = (y * n + x) * 4, wd = Math.max(0.0001, 0.085 * clamp(0.42 + 0.95 * noise2((x / n) * 6 + 9, (y / n) * 4, 6))); d[o] = (p[2] * 0.5 + 0.5) * 255; d[o + 1] = (p[3] * 0.5 + 0.5) * 255; d[o + 2] = clamp((1 - (b - a) / wd) * clamp(wd / 0.02)) * 255; d[o + 3] = p[4] * 255;
  }
  return tex(d, n, n);
}

/** Billowing cloud: r = puffs (rounded tops), g = torn streaks. */
export function cloudTexture(n = 256) {
  const wor = (seed: number, c: number) => { const r = new RNG(seed), P = Array.from({ length: c * c }, () => [r.next(), r.next()]); return (u: number, v: number) => { const x = u * c, y = v * c, i = Math.floor(x), j = Math.floor(y); let m = 9; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = P[((((j + b) % c) + c) % c) * c + ((((i + a) % c) + c) % c)], dx = i + a + p[0] - x, dy = j + b + p[1] - y; m = Math.min(m, dx * dx + dy * dy); } return 1 - Math.min(1, Math.sqrt(m)); }; };
  const a = wor(3, 5), b = wor(7, 11), c = wor(12, 23), d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, o = (y * n + x) * 4; d[o] = clamp(a(u, v) * 0.56 + b(u, v) * 0.3 + c(u, v) * 0.16) * 255; d[o + 1] = clamp(0.5 + 0.7 * noise2(u * 6 + 0.35 * noise2(u * 4, v * 8, 4), v * 18, 6) + 0.3 * noise2(u * 12, v * 48, 12)) * 255; d[o + 2] = c(u, v) * 255; d[o + 3] = 255; }
  return tex(d, n, n);
}

/** Heaps of cloud, eight in one sheet (four wide, two high), each built like a real one: great lobes piled up over a flat foot, smaller ones sitting on them, and again on those. r, g = which way the surface looks (to the right, up), b = how far it stands out of what is round it, a = how far inside the edge (0.5 is the edge). */
export function heapTexture(W = 512, H = 256) {
  const d = new Uint8Array(W * 4 * H * 2 * 4), FOOT = 0.13 * H;
  // towers: where, how high, how wide; then how far it leans
  // the mass of it: a wide body, its towers no more than half as high again as they are wide, each leaning on the next
  const KIND: [[number, number, number][], number][] = [
    [[[0.44, 0.7, 0.34], [0.3, 0.44, 0.28], [0.6, 0.5, 0.3], [0.74, 0.32, 0.22], [0.18, 0.24, 0.17], [0.88, 0.14, 0.09], [0.08, 0.1, 0.07]], 0.05],
    [[[0.36, 0.56, 0.3], [0.6, 0.74, 0.33], [0.48, 0.42, 0.3], [0.76, 0.4, 0.23], [0.2, 0.26, 0.17], [0.9, 0.17, 0.09], [0.08, 0.1, 0.06]], -0.04],
    [[[0.66, 0.66, 0.31], [0.5, 0.52, 0.29], [0.34, 0.34, 0.23], [0.8, 0.38, 0.2], [0.19, 0.2, 0.13], [0.92, 0.15, 0.07], [0.08, 0.1, 0.06]], 0.16],
    [[[0.2, 0.22, 0.15], [0.36, 0.38, 0.23], [0.54, 0.3, 0.2], [0.7, 0.36, 0.2], [0.86, 0.16, 0.1], [0.08, 0.1, 0.06]], 0.06],
    [[[0.24, 0.34, 0.2], [0.42, 0.26, 0.17], [0.62, 0.42, 0.24], [0.8, 0.22, 0.14], [0.92, 0.1, 0.06], [0.1, 0.13, 0.08]], -0.05],
    [[[0.5, 0.4, 0.25], [0.34, 0.26, 0.17], [0.67, 0.28, 0.17], [0.2, 0.12, 0.08], [0.82, 0.12, 0.08]], 0.05],
    [[[0.14, 0.1, 0.07], [0.3, 0.18, 0.12], [0.48, 0.21, 0.13], [0.66, 0.16, 0.11], [0.84, 0.09, 0.07]], 0.12],
    [[[0.42, 0.78, 0.3], [0.57, 0.6, 0.29], [0.29, 0.44, 0.25], [0.73, 0.38, 0.23], [0.87, 0.17, 0.1], [0.14, 0.2, 0.12]], 0.1]];
  KIND.forEach(([T, lean], kind) => {
    const r = new RNG(71 + kind * 13), L: number[][] = [], Z = new Float32Array(W * H).fill(-1e3), S = new Float32Array(W * H).fill(-1e3), N = new Float32Array(W * H * 2), up = (n: number) => { const p = L[n]; return p[4] < 0 ? p : L[p[4]]; };
    for (const [x, h, w] of T) for (let y = 0; y < h; y += w * 0.42) { const q = w * (1 - 0.42 * (y / h) ** 1.4) * r.range(0.86, 1.1), px = (x + lean * y * 0.5) * W + (r.next() - 0.5) * w * H * 0.75; L.push([px, FOOT + Math.min(y, h - q * 0.7) * H, (r.next() - 0.5) * w * H * 0.5, q * H, -1]); }
    const grow = (from: number, to: number, n: number, a: number, b: number) => { for (let i = 0; i < n; i++) { const k = from + Math.floor(r.next() * (to - from)), p = L[k], t = r.next() * TAU, z = r.range(-0.15, 0.95), s = Math.sqrt(1 - z * z) * 0.86, q = p[3] * r.range(a, b), y = p[1] + Math.sin(t) * s * p[3]; if (y < FOOT - q * 0.3) continue; L.push([p[0] + Math.cos(t) * s * p[3] * 1.06, y, p[2] + z * 0.86 * p[3], q, k]); } };
    const n0 = L.length; grow(0, n0, 60, 0.36, 0.6); const n1 = L.length; grow(n0, n1, 190, 0.32, 0.56); const n2 = L.length; grow(n1, n2, 260, 0.34, 0.6);
    /* first whose lobe stands in front at each spot, then, once for each spot, which way it looks */ const I = new Int16Array(W * H).fill(-1);
    L.forEach(([x, y, z, q], n) => { const o = 14, r2 = (q + o) ** 2; for (let j = Math.max(0, Math.ceil(y - q - o)), J = Math.min(H, y + q + o); j < J; j++) { const dy = j - y, w = Math.sqrt(Math.max(0, r2 - dy * dy)); for (let i = Math.max(0, Math.ceil(x - w)), M = Math.min(W, x + w); i < M; i++) { const e2 = (i - x) ** 2 + dy * dy, k = j * W + i, e = Math.sqrt(e2); if (q - e > S[k]) S[k] = q - e; if (e >= q) continue; const h = z + Math.sqrt(q * q - e2); if (h > Z[k]) { Z[k] = h; I[k] = n; } } } });
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, n = I[k]; if (n < 0) continue; const P = up(n), G = up(P === L[n] ? n : L[n][4]); let u = 0, v = 0; for (const [c, a] of [[L[n], 0.42], [P, 0.3], [G, 0.28]] as const) { const e = (i - c[0]) / c[3], f = (j - c[1]) / c[3], m = Math.max(1, Math.sqrt(e * e + f * f)); u += e / m * a; v += f / m * a; } N[k * 2] = u; N[k * 2 + 1] = v; }
    const soft = (A: Float32Array, w: number) => { const o = new Float32Array(W * H), t = new Float32Array(W * H); for (const [f, g, dx, dy] of [[A, t, 1, 0], [t, o, 0, 1]] as const) for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let s = 0, c = 0; for (let q = -w; q <= w; q += 2) { const x = i + dx * q, y = j + dy * q; if (x < 0 || y < 0 || x >= W || y >= H) continue; const v = f[y * W + x]; if (v > -900) { s += v; c++; } } g[j * W + i] = c ? s / c : -1e3; } return o; }, B = soft(Z, 14);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, o = ((Math.floor(kind / 4) * H + j) * W * 4 + (kind % 4) * W + i) * 4, foot = (j - FOOT * 0.62) * 0.9; d[o] = clamp(0.5 + N[k * 2] * 0.5) * 255; d[o + 1] = clamp(0.5 + N[k * 2 + 1] * 0.5) * 255; d[o + 2] = Z[k] > -900 ? clamp(0.5 + (Z[k] - B[k]) / 44) * 255 : 128; d[o + 3] = clamp(0.5 + Math.min(S[k], foot) / 28) * 255; }
  });
  return tex(d, W * 4, H * 2, false);
}

/** Leaf clumps, four kinds in one sheet: 0 broad leaves, 1 pine needles, 2 blossom, 3 hanging slips. r = tone, a = cover. */
export function leafTexture(n = 1024) {
  const h = n / 2, V = canvas(n), M = canvas(n); V.fillStyle = '#707070'; V.fillRect(0, 0, n, n);
  const both = (f: (g: CanvasRenderingContext2D, col: string) => void, v: number) => { const k = clamp(v) * 255 | 0; f(V, `rgb(${k},${k},${k})`); f(M, '#fff'); };
  const leaf = (x: number, y: number, a: number, L: number, W: number, v: number) => { both((g, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(-L * 0.42, 0); g.quadraticCurveTo(-L * 0.08, -W, L * 0.58, 0); g.quadraticCurveTo(-L * 0.08, W * 0.9, -L * 0.42, 0); g.fill(); g.restore(); }, v); };
  const box = (i: number, j: number, f: (cx: number, cy: number, r: RNG) => void, seed: number) => { for (const g of [V, M]) { g.save(); g.beginPath(); g.rect(i * h, j * h, h, h); g.clip(); } f(i * h + h / 2, j * h + h / 2, new RNG(seed)); V.restore(); M.restore(); };
  // canvas y runs down, texture v runs up: tile row 0 here is the top half of the sheet
  box(0, 0, (cx, cy, r) => { for (let i = 0; i < 190; i++) { const q = Math.sqrt(r.next()) * h * 0.41, a = r.next() * TAU; leaf(cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.9, a + (r.next() - 0.5) * 1.4, h * r.range(0.07, 0.115), h * r.range(0.026, 0.04), 0.12 + r.next() * 0.16); } const T = 11; for (let j = T - 1; j >= 0; j--) { const q = Math.sqrt((j + 0.3) / T) * h * 0.335, a = j * 2.39996 + 0.7, tx = cx + Math.cos(a) * q, ty = cy + Math.sin(a) * q * 0.86, R = h * r.range(0.115, 0.165), lift = clamp(0.5 - (ty - cy) / (h * 0.8)); for (let i = 0; i < 56; i++) { const k = i / 56, u = (r.next() + r.next() - 1) * 1.15, v = 0.75 - 1.5 * k + (r.next() - 0.5) * 0.3, dome = v * 0.62 * Math.sqrt(Math.max(0.1, 1 - u * u * 0.6)); leaf(tx + u * R, ty + dome * R, -Math.PI / 2 + u * 1.25 + (r.next() - 0.5) * 0.9, h * r.range(0.05, 0.085), h * r.range(0.02, 0.032), 0.12 + 0.66 * k + 0.2 * lift + (r.next() - 0.5) * 0.12); } } }, 5);
  box(1, 0, (cx, cy, r) => { const N = 120; for (let i = 0; i < N; i++) { const k = i / N, q = Math.sqrt(r.next()), a = r.next() * TAU, x = cx + Math.cos(a) * q * h * 0.37, y = cy + Math.sin(a) * q * h * 0.19 + h * 0.05 - k * h * 0.05, v = 0.14 + 0.42 * k + 0.25 * clamp(0.5 - (y - cy) / (h * 0.5)); for (let s = 0; s < 11; s++) { const b = -Math.PI / 2 + (s / 10 - 0.5) * 2.7 + (r.next() - 0.5) * 0.2, L = h * r.range(0.07, 0.115); leaf(x + Math.cos(b) * L * 0.4, y + Math.sin(b) * L * 0.4, b, L, h * 0.0095, v + (r.next() - 0.5) * 0.18); } } }, 6);
  box(0, 1, (cx, cy, r) => { const N = 230; for (let i = 0; i < N; i++) { const k = i / N, q = Math.sqrt(r.next()) * h * (0.43 - k * 0.09), a = r.next() * TAU, x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q * 0.86, v = 0.26 + 0.34 * k + 0.3 * clamp(0.5 - (y - cy) / (h * 0.9)) + (r.next() - 0.5) * 0.2, R = h * r.range(0.02, 0.034), o = r.next() * TAU; for (let s = 0; s < 5; s++) { const b = o + (s / 5) * TAU; both((g, c) => { g.fillStyle = c; g.beginPath(); g.arc(x + Math.cos(b) * R * 0.75, y + Math.sin(b) * R * 0.75, R * 0.72, 0, TAU); g.fill(); }, v + s * 0.015); } } }, 7);
  box(1, 1, (cx, cy, r) => { for (let i = 0; i < 150; i++) { const k = i / 150, x = cx + (r.next() + r.next() - 1) * h * 0.4, y = cy + (r.next() - 0.55) * h * 0.72 * (1 - Math.abs(x - cx) / h), a = Math.PI / 2 + ((x - cx) / h) * -1.5 + (r.next() - 0.5) * 0.9; leaf(x, y, a, h * r.range(0.15, 0.24), h * r.range(0.013, 0.021), 0.2 + 0.42 * k + 0.24 * clamp(0.5 - (y - cy) / h) + (r.next() - 0.5) * 0.2); } }, 8);
  const a = V.getImageData(0, 0, n, n).data, b = M.getImageData(0, 0, n, n).data, d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, o = ((n - 1 - y) * n + x) * 4; d[o] = d[o + 1] = d[o + 2] = a[i]; d[o + 3] = b[i + 3]; }
  return tex(d, n, n, false);
}
