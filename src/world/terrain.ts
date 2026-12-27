import { clamp, fbm, lerp, noise2, ridged, segDist, smooth, spline, split, TAU } from '../core/math';
import { cut, drift, KNOLLS } from './knolls';
import { type Course, cutRiver } from './river';
import { type Hear, Tiles } from './tiles';
import { Waters } from './waters';
import type { Ground, Tint } from './contract';
import { CELL, FLATS, FOLD, HALF, HARP, LAKES, N, RAMPS, RIVERS, ROADS, SITES, TERN, TERRACE } from './layout';

export { CELL, N };
const idx = (i: number, j: number) => j * N + i, PAINT: Tint[] = ['sand', 'field', 'path', 'wood'];

/** Points that are wanted, if not all are: `need` marks them, and in row j they lie between `from[j]` and `to[j]`. Everything else stays as it was, and nobody may look at it. */
export interface Want { need: Uint8Array; from: Int16Array; to: Int16Array }
/** What the roads and the river read of the ground on their way, far outside of what is wanted: written down once (`note`), read back every time after (delta.ts). */
export interface Said { list: number[] | Float64Array; at: number; note: boolean }

/**
 * The ground: heights and paint, pure data, no rendering here. Everybody asks this one, for any place in the world.
 * It makes and keeps the delta itself, in floats and as one piece, because that is what everything in it was set down and tested on. All other sheets come as tiles (`tiles`), and as long as there are none nothing is different from a world that ends at the delta's edge.
 */
export class Terrain implements Ground {
  h = new Float32Array(N * N);
  sand = new Float32Array(N * N); field = new Float32Array(N * N); path = new Float32Array(N * N); wood = new Float32Array(N * N);
  riverLevel = new Float32Array(N * N).fill(-99);
  rivers = RIVERS.map(r => ({ id: r.id, depth: r.depth, pts: spline(r.pts, 6) }));

  course: Course;
  /** All of the delta, or only some points of it for a tile that is made in the worker: the same numbers to the last digit, because nearly every step looks at one point alone (`asks` is for the two that do not). */
  constructor(public want: Want | null = null, private said: Said | null = null) { this.base(); this.stamps(); this.rivers_(); this.sites(); this.roads(); this.ramps(); this.trodden(); this.finish(); this.knolls(); this.course = cutRiver(this); }

  private each(f: (x: number, z: number, k: number) => void) {
    const w = this.want; if (w) { for (let j = 0; j < N; j++) for (let i = w.from[j], k = idx(i, j); i <= w.to[j]; i++, k++) if (w.need[k]) f(-HALF + i * CELL, -HALF + j * CELL, k); return; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) f(-HALF + i * CELL, -HALF + j * CELL, idx(i, j));
  }
  /** Everything in a square round a place. For a part only the circle in it is walked, if whoever asks looks no farther than that (`round`). */
  private near(x: number, z: number, r: number, f: (x: number, z: number, k: number) => void, round = false) {
    const i0 = Math.max(0, Math.floor((x - r + HALF) / CELL)), i1 = Math.min(N - 1, Math.ceil((x + r + HALF) / CELL));
    const j0 = Math.max(0, Math.floor((z - r + HALF) / CELL)), j1 = Math.min(N - 1, Math.ceil((z + r + HALF) / CELL));
    const w = this.want; if (w) { for (let j = j0; j <= j1; j++) { let a = Math.max(i0, w.from[j]), e = Math.min(i1, w.to[j]); if (round && a <= e) { const dz = j * CELL - HALF - z, q = r * r - dz * dz; if (q <= 0) continue; const l = Math.sqrt(q); a = Math.max(a, Math.ceil((x - l + HALF) / CELL)); e = Math.min(e, Math.floor((x + l + HALF) / CELL)); } for (let i = a, k = idx(a, j); i <= e; i++, k++) if (w.need[k]) f(-HALF + i * CELL, -HALF + j * CELL, k); } return; }
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) f(-HALF + i * CELL, -HALF + j * CELL, idx(i, j));
  }

  private base() {
    this.each((x, z, k) => {
      const coast = 446 + 34 * noise2(x * 0.006, 3.3) + 16 * noise2(x * 0.02, 8.1) + 40 * Math.cos((x + 60) * 0.0052);
      const inland = coast - z;
      let h: number;
      if (inland < 0) h = Math.max(-13, -0.7 + inland * 0.075);
      else {
        const s = smooth(60, 1050, inland);
        h = Math.min(1.9, -0.7 + inland * 0.09) + 34 * Math.pow(s, 1.25);
        const amp = smooth(120, 560, inland);
        h += amp * (fbm(x * 0.0042 + 5, z * 0.0042 - 2, 5) * 34 + 3);
        h += smooth(300, 900, inland) * ridged(x * 0.0038 + 9, z * 0.0038, 4) * 20;
        h += fbm(x * 0.03, z * 0.03, 3) * (1.3 + amp * 2.2) + (1 - amp) * smooth(0.12, 0.42, fbm(x * 0.009 - 9, z * 0.009 + 4, 3)) * 5.5;
      }
      this.h[k] = h;
    });
  }

  private stamps() {
    const H = this.h;
    // East-west Tollgate ridge
    this.each((x, z, k) => {
      const dz = z + 296 + 18 * noise2(x * 0.012, 4.7), span = smooth(-250, -150, x) * (1 - smooth(190, 270, x));
      const w = 30 + 12 * noise2(x * 0.02, 1.2);
      const r = (1 - smooth(w * 0.32, w, Math.abs(dz))) * span;
      if (r > 0) H[k] = lerp(H[k], 56 + 10 * noise2(x * 0.03, z * 0.03) + 9 * ridged(x * 0.02, z * 0.02, 3), r);
    });
    // Terraced hill
    this.near(TERN.x, TERN.z, 190, (x, z, k) => {
      const d = Math.hypot(x - TERN.x, (z - TERN.z) * 1.05), w = 1 - smooth(20, 168, d);
      if (w <= 0) return;
      let h = lerp(H[k], 66, w * w * (3 - 2 * w));
      const a = Math.atan2(z - TERN.z, x - TERN.x), sec = smooth(-1.25, -0.75, a) * (1 - smooth(2.0, 2.5, a)) * smooth(18, 34, d) * (1 - smooth(120, 150, d));
      const step = 3.4, q = h / step, fl = Math.floor(q), fr = q - fl, th = (fl + smooth(0.72, 1, fr)) * step;
      if (sec > 0) this.steps.set(k, [h, sec, lerp(h, th, sec)]);
      h = lerp(h, th, sec);
      if (sec > 0.6 && fr < 0.7) this.field[k] = clamp((sec - 0.6) * 4) * (1 - smooth(0.6, 0.7, fr));
      H[k] = h;
    });
    // Windharp pinnacle
    this.near(HARP.x, HARP.z, 150, (x, z, k) => {
      const r = Math.hypot(x - HARP.x, z - HARP.z); if (r > 140) return;
      if (r > HARP.r1 + 6) { H[k] = lerp(H[k], HARP.base, 1 - smooth(HARP.r1 + 6, 138, r)); return; }
      // a stair of rock: each turn of the path is a shelf, open to the air on the outside
      const span = HARP.r1 - 4 - HARP.r0 + 6, turn = Math.atan2(z - HARP.z, x - HARP.x) / TAU - 0.14, fr = turn - Math.floor(turn), v = ((HARP.r1 - 4 - r) / span) * HARP.turns - fr, n = Math.floor(v), f = v - n;
      const at = (q: number) => HARP.base + (HARP.top - HARP.base) * clamp((q + fr) / HARP.turns), lo = at(n), hi = at(n + 1), e = clamp((f - 0.13) / 0.73), c = e * e * (3 - 2 * e);
      H[k] = lerp(HARP.top, lerp(lo, hi, c), smooth(14.5, 17.5, r)) + (hi > lo ? (noise2(x * 0.11, z * 0.11) * 3.4 + noise2(x * 0.031, z * 0.031) * 5) * Math.sin(Math.PI * e) * smooth(15, 20, r) : 0);
    });
    // Hidden bowl
    this.near(FOLD.x, FOLD.z, 210, (x, z, k) => {
      const d = Math.hypot(x - FOLD.x, z - FOLD.z) * (1 + 0.1 * noise2(x * 0.018, z * 0.018));
      const ring = smooth(58, 88, d) * (1 - smooth(110, 200, d));
      const crest = 84 + 16 * noise2(x * 0.03, z * 0.03) + 14 * ridged(x * 0.022, z * 0.022, 3);
      let h = H[k];
      if (d < 74) h = lerp(34, h, smooth(56, 74, d));
      h = lerp(h, Math.max(h, crest), ring);
      H[k] = h;
      if (d < 62) this.field[k] = Math.max(this.field[k], (x > FOLD.x + 4 && z > FOLD.z - 34 ? 0.55 : 0) * (1 - smooth(46, 56, d)));
    });
    // Mirrormere
    for (const L of LAKES) this.near(L.x, L.z, L.r + 90, (x, z, k) => {
      const d = Math.hypot(x - L.x, z - L.z) * (1 + 0.13 * noise2(x * 0.02 + 4, z * 0.02));
      const rim = 1 - smooth(L.r + 12, L.r + 84, d);
      let h = lerp(H[k], L.level + 2.4 + 3 * noise2(x * 0.03, z * 0.03) + smooth(L.r, L.r + 60, d) * 5, rim);
      if (d < L.r + 6) h = lerp(L.level - L.depth, h, smooth(L.r * 0.55, L.r + 6, d));
      const isl = Math.hypot(x - L.x - 6, z - L.z + 4); if (isl < 17) h = lerp(L.level + 1.5, h, smooth(9, 17, isl));
      H[k] = h; this.wood[k] = Math.max(this.wood[k], 1 - smooth(L.r + 60, L.r + 110, d));
    });
    // Tidal flats
    this.near(FLATS.x, FLATS.z, 220, (x, z, k) => {
      const e = Math.hypot((x - FLATS.x) / FLATS.rx, (z - FLATS.z) / FLATS.rz) + 0.12 * noise2(x * 0.014, z * 0.014);
      const w = 1 - smooth(0.78, 1.06, e);
      if (w <= 0) return;
      const flat = -0.12 + 0.62 * noise2(x * 0.021, z * 0.021) + 0.2 * noise2(x * 0.07, z * 0.07);
      H[k] = lerp(H[k], flat, w); this.sand[k] = Math.max(this.sand[k], w);
    });
  }

  private rivers_() {
    for (const r of this.rivers) for (let s = 0; s < r.pts.length - 1; s++) {
      const [ax, az, al, aw] = r.pts[s], [bx, bz, bl, bw] = r.pts[s + 1], bank = r.id === 'upper' ? 26 : r.id.startsWith('creek') ? 12 : 34, R = Math.max(aw, bw) + bank;
      this.near((ax + bx) / 2, (az + bz) / 2, R + 6, (x, z, k) => {
        const [d, t] = segDist(x, z, ax, az, bx, bz), w = lerp(aw, bw, t), lv = lerp(al, bl, t);
        if (d > w + bank) return;
        const creek = r.id.startsWith('creek'), bed = lv - r.depth * (1 - Math.pow(clamp(d / (w + 1)), 2.4));
        if (d < w + 1) { this.h[k] = Math.min(this.h[k], bed); if (r.id === 'upper') this.riverLevel[k] = Math.max(this.riverLevel[k], lv); }
        else {
          const u = (d - w - 1) / (bank - 1), lip = lv + 0.5 + u * (r.id === 'upper' ? 4 : 1.8);
          if (this.h[k] > lip) this.h[k] = lerp(lip, this.h[k], smooth(0, 1, u) ** (r.id === 'upper' ? 0.8 : 1.4)); else if (r.id === 'upper') this.h[k] = lerp(Math.max(this.h[k], lv + 0.5), this.h[k], smooth(0.4, 1, u));
          if (r.id === 'upper' && d < w + 5) this.riverLevel[k] = Math.max(this.riverLevel[k], lv);
        }
        this.sand[k] = Math.max(this.sand[k], (1 - smooth(w, w + 5, d)) * (creek ? 0.9 : 1));
      }, true /* the pieces are six metres long and the square has six to spare, so its corners always were too far away */);
    }
  }

  private sites() {
    for (const s of SITES) this.near(s.x, s.z, s.r + s.f, (x, z, k) => {
      const d = Math.hypot(x - s.x, z - s.z), w = 1 - smooth(s.r, s.r + s.f, d + 2 * noise2(x * 0.08, z * 0.08));
      if (this.h[k] < -1.2 && s.h < 3 && s.id !== 'magpie') return; // keep channels open
      if (w > 0) this.h[k] = lerp(this.h[k], s.h, w);
    });
  }

  /** Ground worn bare by feet: squares, yards and camps. */
  private trodden() {
    const T: [number, number, number][] = [[-130, 318, 17], [-517.5, 308, 10], [-517.5, 295, 4], [-150, 326, 9], [-112, 304, 9], [-122, 336, 9], [-96, 334, 9], [84, 298, 9], [258, 268, 11], [150, 546, 8], [-428, 366, 14], [-410, 352, 9], [-316, 100, 13], [-346, 66, 9], [-230, 125, 10], [-244, 178, 6], [-20, -262, 20], [-26, -166, 12], [-92, -240, 7], [-92, -352, 7], [312, 62, 8], [474, 100, 6], [410, -398, 13], [404, -430, 9], [432, -396, 8], [300, -294, 5], [-298, -312, 9]];
    for (const [tx, tz, r] of T) this.near(tx, tz, r + 6, (x, z, k) => { const d = Math.hypot(x - tx, z - tz) + 4.5 * noise2(x * 0.16, z * 0.16); if (this.sand[k] < 0.4) this.path[k] = Math.max(this.path[k], 1 - smooth(r * 0.72, r + 1.5, d)); });
  }

  private paintLine(p: number[][], w: number, grade: number) {
    // p entries: x, z, y. Keep the nearest segment per cell so parallel turns do not fight.
    const best = new Map<number, [number, number]>();
    for (let s = 0; s < p.length - 1; s++) {
      const a = p[s], b = p[s + 1];
      this.near((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, w + grade + 5, (x, z, k) => {
        const [d, t] = segDist(x, z, a[0], a[1], b[0], b[1]);
        if (d > w + grade) return;
        const c = best.get(k); if (!c || d < c[0]) best.set(k, [d, lerp(a[2], b[2], t)]);
      });
    }
    for (const [k, [d, y]] of best) {
      this.h[k] = lerp(this.h[k], y, 1 - smooth(w, w + grade, d));
      this.path[k] = Math.max(this.path[k], 1 - smooth(w * 0.55, w + 0.9, d)); this.field[k] *= smooth(w, w + 2, d);
    }
  }
  private roads() {
    for (const r of ROADS) {
      const p = spline(r.pts, 4).map(q => [q[0], q[1], this.asks(q[0], q[1])]);
      const wet = p.map(q => this.asks(q[0], q[1]) < 0.9);
      for (let it = 0; it < 26; it++) for (let i = 1; i < p.length - 1; i++) p[i][2] = (p[i - 1][2] + p[i][2] * 2 + p[i + 1][2]) / 4;
      // Leave river crossings to bridges: only stamp dry runs
      let run: number[][] = [];
      const flush = () => { if (run.length > 1) this.paintLine(run, r.w, 5); run = []; };
      p.forEach((q, i) => { if (wet[i]) flush(); else run.push([q[0], q[1], Math.max(1.5, q[2])]); }); flush();
    }
  }
  private ramps() { for (const r of RAMPS) this.paintLine(spline(r.pts, 3), r.w, r.id === 'harp-stair' ? 1.6 : 5); }

  private finish() {
    // World rim eases down so the page edge reads as paper, not as a cliff.
    this.each((x, z, k) => {
      const h = this.h[k];
      const beach = 1 - smooth(1.3, 2.6, h + 0.7 * noise2(x * 0.05, z * 0.05)); this.sand[k] = Math.max(this.sand[k], h < 4 && z > -60 ? beach : 0);
      const w = smooth(0.05, 0.3, fbm(x * 0.006 + 40, z * 0.006 + 7, 3) + 0.1 * smooth(160, -120, z) - 0.02); this.wood[k] = Math.max(this.wood[k], w * smooth(3, 8, h));
      if (this.path[k] > 0.2 || this.field[k] > 0.2) this.wood[k] = 0;
    });
    for (const s of SITES) this.near(s.x, s.z, s.r + 8, (x, z, k) => { const d = Math.hypot(x - s.x, z - s.z); this.wood[k] *= smooth(s.r - 2, s.r + 8, d); });
  }
  /** The land as it was before the hills were cut in steps. What grows is dealt out on this, so that cutting one hill does not move every tree in the delta. */
  plain!: Terrain;
  private knolls() {
    const o: Terrain = Object.create(this); o.h = this.h.slice(); o.path = this.path.slice(); o.field = this.field.slice(); this.plain = o; /* and by the old cut of every square: the dice for all that grows were thrown on that */ o.height = (x, z) => o.bed(o.h, x, z); this.terraces();
    for (const k of KNOLLS) this.near(k.x, k.z, k.r1, (x, z, i) => { this.h[i] = cut(k, x, z, o.h[i], o.path[i]); });
    this.near(-440, 400, 58, (x, z, i) => { const d = drift(x, z); if (d > 0 && o.h[i] > 0.1 && o.path[i] < 0.3) this.h[i] = o.h[i] + d; });
    for (const k of KNOLLS) if (k.path) for (let s = 0; s < k.path.length - 1; s++) { const [ax, az] = k.path[s], [bx, bz] = k.path[s + 1]; this.near((ax + bx) / 2, (az + bz) / 2, 10, (x, z, i) => { const d = segDist(x, z, ax, az, bx, bz)[0]; this.path[i] = Math.max(this.path[i], 1 - smooth(0.5, 1.7, d)); this.h[i] = lerp(o.h[i], this.h[i], smooth(1.2, 2.8, d)); }); }
    for (const k of KNOLLS) for (const [x0, z0, y, r, R] of k.flat ?? []) this.near(x0, z0, R, (x, z, i) => { this.h[i] = lerp(y, this.h[i], smooth(r, R, Math.hypot(x - x0, z - z0))); });
  }
  /** What the terraced hill was before it was cut: height, how much of it is terrace, and the height it was given then. */
  private steps = new Map<number, [number, number, number]>();
  /** The terraces of the hill, cut anew: a flat piece wide enough for a few rows of barley, then a bank. On a grid of two metres a bank as short as it was before came out as teeth. Where a road, a yard or a river has been laid since, nothing is moved, and round it less and less. */
  private terraces() {
    const S = this.steps, off = (k: number) => { const q = S.get(k); return !q || Math.abs(this.plain.h[k] - q[2]) > 1e-3; };
    for (const [k, [h, sec, was]] of S) { if (off(k)) continue; let far = 4; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const d = Math.hypot(a, b); if (d < far && S.has(k + b * N + a) && off(k + b * N + a)) far = d; }
      const q = h / TERRACE, fl = Math.floor(q), fr = q - fl, w = smooth(0.5, 3.6, far); this.h[k] += (lerp(h, (fl + smooth(0.5, 1, fr)) * TERRACE, sec) - was) * w; this.field[k] = sec > 0.6 && fr < 0.52 ? clamp((sec - 0.6) * 4) * (1 - smooth(0.42, 0.52, fr)) * w : 0; if (this.field[k] > 0.2) this.wood[k] = 0; }
    S.clear();
  }
  /** Nothing is sown where a house, a fence or a pot stands, nor right beside it. Gives the points that were changed. */
  unsow(x: number, z: number, r: number) { const out: number[] = []; this.near(x, z, r + 2, (X, Z, k) => { if (this.field[k] > 0) { const v = this.field[k] * smooth(r, r + 2, Math.hypot(X - x, Z - z)); if (v < this.field[k]) { this.field[k] = v; out.push(k); } } }); return out; }
  /** The height as far as the ground has got, for a road or a river that is being laid: it reads along its whole length. */
  asks(x: number, z: number): number { const s = this.said; if (s && !s.note) return s.list[s.at++]; const h = this.height(x, z); if (s) (s.list as number[]).push(h); return h; }

  /** Ground that lies beside the delta, once some was loaded. */
  tiles: Tiles | null = null;
  get beyond(): Tiles { return this.tiles ?? this.open(new Tiles(this)); }
  /** From here on the window of `tiles` answers for the height everywhere. Until then `height` is the plain look-up it always was, without so much as a question whether there is more. */
  open(tiles: Tiles): Tiles { this.tiles = tiles; for (const f of this.ears) tiles.hear(f); this.plain.height = Terrain.prototype.height; this.height = (x, z) => tiles.height(x, z); return tiles; }
  private ears: Hear[] = [];
  /** Tells `f` of every tile that comes or goes, now and once there are any. */
  hear(f: Hear) { if (this.tiles) this.tiles.hear(f); else this.ears.push(f); }
  private outside(x: number, z: number) { return x < -HALF || x > HALF || z < -HALF || z > HALF; }

  height(x: number, z: number): number { return this.lie(x, z); }
  /** The delta's height as it is drawn and walked on. */
  lie(x: number, z: number): number { const fx = clamp((x + HALF) / CELL, 0, N - 1.001), fz = clamp((z + HALF) / CELL, 0, N - 1.001), i = fx | 0, j = fz | 0, k = idx(i, j), a = this.h; return split(a[k], a[k + 1], a[k + N], a[k + N + 1], fx - i, fz - j); }
  /** How much higher the wide land lies here than in the delta: 0 everywhere in the delta, to the last digit, then more and more over 240 m. Out of nine heights 130 m apart, so a gorge or a tower does not shake it. What counts height from the sea (how high a glider may go, how strong the wind is up there) counts from this. */
  lift(x: number, z: number): number {
    const d = Math.max(Math.abs(x), Math.abs(z)) - HALF; if (d <= 0 || !this.tiles) return 0; let s = 0, n = 0; for (let i = -130; i <= 130; i += 130) for (let j = -130; j <= 130; j += 130) if (this.ready(x + i, z + j)) { s += this.height(x + i, z + j); n++; }
    return n ? smooth(0, 240, d) * Math.max(0, s / n - 35) : 0;
  }
  /** One of the delta's arrays at a place. Outside the delta it gives what the tiles have of the same kind. */
  sample(a: Float32Array, x: number, z: number): number {
    if (this.tiles && this.outside(x, z)) for (const k of PAINT) if (a === this[k]) return this.tiles.tint(k, x, z); return this.bed(a, x, z);
  }
  /** The look-up itself, for paint: the delta and nothing else. Outside of it the edge goes on for ever. */
  bed(a: Float32Array, x: number, z: number): number {
    const fx = clamp((x + HALF) / CELL, 0, N - 1.001), fz = clamp((z + HALF) / CELL, 0, N - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = idx(i, j);
    const A = a[k], B = a[k + 1], C = a[k + N], D = a[k + N + 1];
    return u + v <= 1 ? A + (B - A) * u + (C - A) * v : D + (C - D) * (1 - u) + (B - D) * (1 - v);
  }
  normal(x: number, z: number, e = 1.2): [number, number, number] {
    const dx = (this.height(x - e, z) - this.height(x + e, z)) / (2 * e), dz = (this.height(x, z - e) - this.height(x, z + e)) / (2 * e), l = 1 / Math.hypot(dx, 1, dz);
    return [dx * l, l, dz * l];
  }
  /** The basins and locks of a region, whose water rises and falls. */ waters = new Waters();
  /** Fresh water level (lakes, rivers, basins as they stand now), or -99. The sea is handled by the tide. */
  fresh(x: number, z: number): number {
    for (const L of LAKES) if (Math.hypot(x - L.x, z - L.z) < L.r + 16) return L.level;
    if (this.waters.any) { const y = this.waters.at(x, z); if (y > -90) return y; }
    if (this.tiles && this.outside(x, z)) return this.tiles.fresh(x, z); const i = Math.round((x + HALF) / CELL), j = Math.round((z + HALF) / CELL);
    return i < 0 || j < 0 || i >= N || j >= N ? -99 : this.riverLevel[idx(i, j)];
  }
  /** What is painted on the ground at a place, 0 to 1. */
  tint(what: Tint, x: number, z: number): number { return this.tiles && this.outside(x, z) ? this.tiles.tint(what, x, z) : this.sample(this[what], x, z); }
  /** Is all ground loaded within `r` of a place? Ask before somebody is set down. */
  ready(x: number, z: number, r = 0): boolean { return this.tiles ? this.tiles.ready(x, z, r) : !this.outside(x - r, z - r) && !this.outside(x + r, z + r); }
  /** Lets a sheet go, with all that listens to its tiles. The delta stays. */
  drop(sheet: string) { this.tiles?.drop(sheet); }
  /** Straight-line visibility against the ground. */
  clear(ax: number, ay: number, az: number, bx: number, by: number, bz: number, margin = 0.5): boolean {
    const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 4);
    for (let i = 1; i < n; i++) { const t = i / n; if (this.height(lerp(ax, bx, t), lerp(az, bz, t)) > lerp(ay, by, t) + margin) return false; }
    return true;
  }
}
