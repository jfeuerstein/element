/** Rubbing: a sheet lies on a block of wood, and a soft pencil goes over it. What stands up in the wood comes out black, what lies level takes a soft grey, and what was cut into it stays white, as long as one does not press; whoever presses pushes the paper down into it, and there it is as grey as the rest. Only the wood, the graphite and the pencil are here; what it looks like is in the play (regions/stair/play/block.ts).
 *  Nobody sets how hard it presses. It is in how one rubs: fast is hard, long without lifting is hard, and so is over and over in the same place. */
export const W = 720, H = 512;
/** `h`: how high each point of the wood stands: 1 prints, 0 is level, -1 as deep as a knife goes. `of`: 1 the big word, 2 a cut of the small line, 3 the level wood right beside it. */
export interface Wood { h: Float32Array; of: Uint8Array }
/** The lead, flat: half as long and half as wide as it is, and how it lies (radians). */ export const LEAD = { a: 27, b: 13, turn: -0.62 };
/** A piece of the small line: so wide and so high are the fields one asks whether it can be read there. */ const CELL = { w: 30, h: 26 };
const sm = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** The tooth of the paper: the same everywhere on every sheet, 0 to 1. */
export const tooth = (() => { const q = new Float32Array(W * H), r = (i: number) => { let t = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b); t ^= t >>> 13; t = Math.imul(t, 0xc2b2ae35); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; }; let made = false; return () => { if (!made) { made = true; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) q[y * W + x] = 0.55 * r(y * W + x) + 0.45 * r(9e6 + (y >> 1) * W + (x >> 1)); } return q; }; })();

export class Rub {
  /** graphite, 0 to 1; how often the lead has been there */ dark = new Float32Array(W * H); private worn = new Float32Array(W * H);
  x = W * 0.3; y = H * 0.3; down = false; /** how fast it goes (sheets a second), for how long without lifting, and how hard that is */ v = 0; long = 0; press = 0; /** from now on it is soft by itself */ soft = false;
  /** what is new since it was drawn */ box: [number, number, number, number] | null = [0, 0, W, H];
  /** how much of the big word, and of the small line, can be read; how much of the line has gone under */ word = 0; line = 0; lost = 0; said: string[] = []; private told = new Set<string>(); private look = 0; private words: Int32Array; private cells: { cut: number[]; by: number[] }[] = [];
  constructor(private wood: Wood) {
    const big: number[] = [], C = new Map<number, { cut: number[]; by: number[] }>(); for (let i = 0; i < W * H; i++) { const o = wood.of[i]; if (o === 1) { if (i % 7 === 0) big.push(i); } else if (o) { const k = Math.floor((i % W) / CELL.w) + 100 * Math.floor(i / W / CELL.h); let c = C.get(k); if (!c) C.set(k, (c = { cut: [], by: [] })); (o === 2 ? c.cut : c.by).push(i); } }
    this.words = new Int32Array(big); this.cells = [...C.values()].filter(c => c.cut.length > 24);
  }
  /** The other side of the sheet, on which nothing is yet. */ turn() { this.dark.fill(0); this.worn.fill(0); this.word = this.line = this.lost = 0; this.told.clear(); this.box = [0, 0, W, H]; this.long = 0; }
  /** `to`: where the point of the pencil is wanted; `on`: it lies on the paper. */
  step(dt: number, to: { x: number; y: number }, on: boolean) {
    const x = Math.min(W - 6, Math.max(6, to.x)), y = Math.min(H - 6, Math.max(6, to.y)), dx = x - this.x, dy = y - this.y, d = Math.hypot(dx, dy); this.v += (d / W / dt - this.v) * (1 - Math.exp(-dt * 9)); if (on && !this.down) { this.said.push('on'); this.long = 0; } else if (!on && this.down) this.said.push('off'); this.down = on; this.long = on ? this.long + dt : 0;
    const p = this.soft ? 0.08 : Math.min(1, 0.06 + 0.94 * sm(0.6, 1.5, this.v) + 0.4 * sm(2.2, 5, this.long)); this.press += ((on ? p : 0) - this.press) * (1 - Math.exp(-dt * 12));
    if (on && d > 0.01) { const n = Math.max(1, Math.ceil(d / 5)); for (let i = 1; i <= n; i++) this.lay(this.x + (dx * i) / n, this.y + (dy * i) / n, d / n); } this.x = x; this.y = y;
    if ((this.look -= dt) < 0) { this.look = 0.1; this.read(); }
  }
  private lay(cx: number, cy: number, ds: number) {
    const { a, b, turn } = LEAD, c = Math.cos(turn), s = Math.sin(turn), T = tooth(), { h } = this.wood, x0 = Math.max(0, Math.floor(cx - a)), x1 = Math.min(W, Math.ceil(cx + a)), y0 = Math.max(0, Math.floor(cy - a)), y1 = Math.min(H, Math.ceil(cy + a)), p = this.press, k = ds / 15;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = (-(x - cx) * s + (y - cy) * c) / b, q = u * u + v * v; if (q > 1) continue; const i = y * W + x, w = k * (1 - q * q), hard = Math.min(1, p + (this.soft ? 0 : 0.7 * sm(3.4, 6.4, this.worn[i]))), t = T[i], up = h[i]; this.worn[i] += w * (0.55 + p);
      /* how deep the paper is pushed down, and how much of it the lead then touches */ const cut = mix(-0.15, -0.72, hard), touch = sm(cut - 0.13, cut + 0.13, up + 0.1 * (t - 0.5)), most = mix(mix(0.4, 0.86, hard), mix(0.86, 0.97, hard), sm(0.3, 0.8, up)) * mix(0.62 + 0.62 * t, 1, hard * 0.75), more = most * Math.min(1, touch * 1.15) - this.dark[i];
      if (more > 0) this.dark[i] += more * Math.min(1, w * (0.42 + 0.5 * hard) * (0.4 + 1.1 * t));
    }
    const B = this.box; this.box = B ? [Math.min(B[0], x0), Math.min(B[1], y0), Math.max(B[2], x1), Math.max(B[3], y1)] : [x0, y0, x1, y1];
  }
  private say(k: string) { if (!this.told.has(k)) { this.told.add(k); this.said.push(k); } }
  /** What can be read by now. */
  read() {
    const D = this.dark, mean = (l: ArrayLike<number>, m = 1) => { let s = 0, n = 0; for (let i = 0; i < l.length; i += m) { s += D[l[i]]; n++; } return n ? s / n : 0; }; let n = 0; for (let i = 0; i < this.words.length; i++) if (D[this.words[i]] > 0.42) n++; this.word = this.words.length ? n / this.words.length : 0;
    let good = 0, bad = 0; for (const c of this.cells) { const cut = mean(c.cut, 3), by = mean(c.by, 5); if (cut > 0.34) bad++; else if (by > 0.17 && by - cut > 0.11) good++; } const N = this.cells.length || 1; this.line = good / N; this.lost = bad / N;
    if (this.word > 0.72) this.say('word'); if (this.lost > 0.3) this.say('hard'); else { if (this.line > 0.12) this.say('thin'); if (this.line > 0.5) this.say('half'); if (this.line > 0.86) this.say('line'); }
  }
  /** The hand goes on by itself where there is still something to be read: the next place, a stroke away from where it is; or null. `both`: the big word too, when the small line is whole. */
  next(both = false): { x: number; y: number } | null { const D = this.dark; let best: { x: number; y: number } | null = null, b = 1e9; for (const c of this.cells) { let s = 0; for (let i = 0; i < c.by.length; i += 5) s += D[c.by[i]]; if (s / Math.ceil(c.by.length / 5) > 0.24) continue; for (let j = 0; j < c.by.length; j += 11) { const i = c.by[j], x = i % W, y = Math.floor(i / W), d = Math.hypot(x - this.x, 2 * (y - this.y)); if (d > 12 && D[i] < 0.2 && d < b) { b = d; best = { x, y }; } } } if (!best && both && this.word < 0.76) for (let j = 0; j < this.words.length; j += 5) { const i = this.words[j], x = i % W, y = Math.floor(i / W), d = Math.hypot(x - this.x, 2 * (y - this.y)); if (d > 12 && D[i] < 0.3 && d < b) { b = d; best = { x, y }; } } return best; }
}
