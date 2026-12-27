import { clamp } from '../../../core/math';
import { edge, into, type Fix, type Man, type P2, out, type Poling, push, Rafts, type Slab, speedAt } from '../../../game/gardens';
import { BED, DOWN11, GR, JETTY, LAND, OLDBED } from '../places/green';
import { FRAMES } from '../places/plan';
/** The gardens of the Eleventh as they lie and go: what stands round them, where each of them belongs by day and by night, how they make room for whoever comes with a pole, and how Miryel would do it. In the frame of the Eleventh, metres, 0 the water; no picture and no clock but `step`. The rule of the pole itself is in src/game/gardens.ts. */
const F = FRAMES[10], F12 = FRAMES[11], PI = Math.PI, Q = GR.quay - GR.water, up = (x: number, z: number): P2 => F.into(...F12.out(x, z)), box = (x0: number, x1: number, z0: number, z1: number, by: (x: number, z: number) => P2 = (x, z) => [x, z]): P2[] => [by(x0, z0), by(x1, z0), by(x1, z1), by(x0, z1)];
/** The bank above lies askew to this water: by so much. */ export const SKEW = F12.ry - F.ry;
export const SLAB: Slab = BED;
/** What stands still in the water, and how high one stands on it. */
export const STILL: Fix[] = [
  { name: 'the lower wall', y: Q, p: box(-GR.w - 12, GR.w + 12, GR.l, GR.l + 12) }, { name: 'the left quay', y: Q, p: box(-GR.w - 12, -GR.w, -GR.l, GR.l) }, { name: 'the right quay', y: Q, p: box(GR.w, GR.w + 12, -GR.l, GR.l) },
  { name: 'the meadow', y: 1.5, p: box(-135, LAND.x0, 50, LAND.z0, up) }, { name: 'the landing', y: LAND.y - GR.water, p: box(LAND.x0, LAND.x1, LAND.z0 - 3, LAND.z1, up) }, { name: 'the wall beside it', y: 12, p: box(6, GR.w + 12, -GR.l - 12, -GR.l) },
  { name: 'the Old Bed', y: OLDBED.y - GR.water, p: (() => { const w = OLDBED.w / 2 - 0.2, d = OLDBED.d / 2 - 0.2, c = 1.4; return ([[-w, -d + c], [-w + c, -d], [w - c, -d], [w, -d + c], [w, d - c], [w - c, d], [-w + c, d], [-w, d - c]] as P2[]).map(([x, z]): P2 => [x + OLDBED.x, z + OLDBED.z]); })() },
  { name: 'the lock', y: Q, p: box(49.5, 74.5, 24.5, GR.l) }, { name: 'the stair', y: JETTY.y - GR.water, p: box(DOWN11.x - DOWN11.wide / 2 - 0.5, DOWN11.x + DOWN11.wide / 2 + 0.5, JETTY.z0, GR.l) } ];
export const LANDS = STILL.findIndex(q => q.name === 'the landing') + 100, PEAR = 3, HERS = 0;
/** On the stair down one steps from a garden without a jump. */ export const ashore = (x: number, z: number) => z > GR.l - 5.2 && Math.abs(x - DOWN11.x) < DOWN11.wide / 2;
/** Who lies where: at the stair, and with the long side against the landing. */
export const DOCK = { stair: [DOWN11.x, JETTY.z0 - BED.d / 2 - 0.1, 0] as [number, number, number], land: [...up(-3.2, LAND.z1 + BED.d / 2 + 0.12), SKEW] as [number, number, number] };
/** By day: hers at the stair, three beside the way, and at the end two that are tied up, left and right of the last gap; across the gap lies the pear. The eight are called as in places/green.ts. */
const DAY: [x: number, z: number, a: number][] = [DOCK.stair, [-45, 27, 0.35], [-26, 33, -0.5], [...up(-3.4, LAND.z1 + 9.6), SKEW - 0.1], [...up(13.6, LAND.z1 + 5.4), SKEW + 1.3], [-37, -19, -0.3], [...up(-20.4, LAND.z1 + 4.6), SKEW + 0.25], [-31, 7, 1.2]], TIED = [4, 6];
/** By night they all lie along the left quay, one behind the other. */ const NIGHT = DAY.map((d, i): [number, number, number] => i === HERS ? d : [-GR.w + BED.d / 2 + 0.25, 37 - (i - 1) * 10.9 - (i > 4 ? 0 : 0), PI / 2]);
/** Where the pear goes when somebody has pushed it: it finds the other side of the water interesting. */ const AWAY: [number, number, number] = [...up(24, LAND.z1 + 17), SKEW + 0.9];
/** What one goes round on each of them: tents of beans, a house of hens, a trunk, a man of straw, hives. Own frame: x, z, how far. */
const line = (x0: number, x1: number, z: number, r: number): [number, number, number][] => Array.from({ length: Math.round((x1 - x0) / 0.5) + 1 }, (_, i, L = Math.round((x1 - x0) / 0.5)) => [x0 + ((x1 - x0) * i) / L, z, r]);
export const ROUND: [number, number, number][][] = [[...line(-3.1, 2.8, -1.35, 0.72), ...line(-3.1, 2.8, 1.35, 0.72), [3.35, 0.1, 0.42]], [], [...line(-2.75, -1.45, -0.6, 1.25)], [[0.4, 0, 0.62], [-1.0, 1.0, 0.3], ...line(-3.0, -2.0, -1.2, 0.5)], [[1.4, 0, 0.6]], [...line(1.9, 3.4, 1.3, 0.55)], [...line(-3.3, 2.9, -1.3, 0.7)], [[-0.4, 0, 0.55], [0.6, 0.1, 0.6], [-1.25, -0.95, 0.25], [1.25, -0.95, 0.25], [-1.25, 0.95, 0.25], [1.25, 0.95, 0.25]]];
const E = (() => { const w = BED.w / 2, d = BED.d / 2, c = BED.cut; return [[-w, -d + c], [-w + c, -d], [w - c, -d], [w, -d + c], [w, d - c], [w - c, d], [-w + c, d], [-w, d - c]] as P2[]; })();
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), hyp = Math.hypot;

/** All eight on the water. */
export class Water {
  rafts: Rafts; /** the pear has been pushed, and goes */ gone = false; /** the pear has been touched by somebody's garden */ pushed = false; /** tied up for the night */ night = false; private close = new Array(8).fill(0); /** seconds since the one that is poled went anywhere although somebody pushes it */ wedged = 0; most = 0; t = 0;
  constructor(night = false, was = '') { this.night = night; this.rafts = new Rafts(night ? NIGHT : DAY, STILL, SLAB); if (was) this.read(was); }
  get beds() { return this.rafts.beds; }
  home(i: number): [number, number, number] { return this.night ? NIGHT[i] : i === PEAR && this.gone ? AWAY : DAY[i]; }
  /** One lies down at once; for when nobody looks. */
  put(i: number, [x, z, a]: readonly [number, number, number]) { const b = this.beds[i]; b.x = x; b.z = z; b.a = a; b.vx = b.vz = b.w = 0; b.was = [x, z, a]; }
  /** `mine`: the one somebody poles or stands on; `works`: he pushes; `held`: it is being held where it is, for a talk. `free`: those that nobody steers, for instance hers where she has been left. */
  step(dt: number, mine: number, works: boolean, held: number, free: (i: number) => boolean = () => false) {
    const B = this.beds, me = mine >= 0 ? B[mine] : null; this.t += dt;
    for (let i = 0; i < 8; i++) { if (i === mine || free(i)) { this.close[i] = 0; continue; } const b = B[i], h = this.home(i), tied = !this.night && TIED.includes(i); let gx = h[0] - b.x, gz = h[2 - 1] - b.z;
      if (!this.night && !tied && i !== PEAR) { /* nobody lies quite still here */ const k = this.t * 0.011 + i * 2.1; gx += 2.6 * Math.sin(k); gz += 2.2 * Math.cos(k * 0.83); } const d = hyp(gx, gz) || 1, v = Math.min(this.night || (i === PEAR && this.gone) ? 0.42 : 0.16, d * (tied ? 0.4 : 0.06)); let vx = (gx / d) * v, vz = (gz / d) * v, cap = this.night ? 700 : tied ? 500 : i === PEAR && this.gone ? 1300 : 260, turn = wrap(h[2] - b.a) * (tied || this.night ? 0.12 : 0.03);
      if (this.night) turn = wrap(h[2] - b.a) * clamp(12 / (d + 1)) * 0.1;
      if (me && (i !== PEAR || this.pushed)) { /* room for whoever comes: a little to the side while he is still coming, and away from him if he pushes and nothing goes */ const rx = b.x - me.x, rz = b.z - me.z, r = hyp(rx, rz) || 1, s = hyp(me.vx, me.vz); this.close[i] = r < 9.6 ? this.close[i] + dt : Math.max(0, this.close[i] - 2 * dt);
        if (s > 0.12 && r < 17) { const hx = me.vx / s, hz = me.vz / s, on = rx * hx + rz * hz, off = rx * -hz + rz * hx, k = clamp((10.5 - Math.abs(off)) / 5) * clamp((on + 3) / 4); if (k > 0) { const q = Math.abs(off) < 1.5 ? (i % 2 ? 1 : -1) : Math.sign(off); vx += -hz * q * 0.34 * k; vz += hx * q * 0.34 * k; cap = Math.max(cap, 420 * k); } }
        if (works && this.close[i] > 2.5 && s < 0.45) { const k = clamp((this.close[i] - 2.5) / 3); vx = vx * (1 - k) + (rx / r) * 0.4 * k; vz = vz * (1 - k) + (rz / r) * 0.4 * k; cap = Math.max(cap, 900 * k); } }
      if (i === PEAR && this.pushed && !this.gone && this.close[i] > 1.2) this.gone = true;
      const fx = (vx - b.vx) * TIE, fz = (vz - b.vz) * TIE, f = hyp(fx, fz), k = f > cap ? cap / f : 1; push(b, fx * k, fz * k, b.x, b.z, dt); b.w += clamp((turn - b.w) * 0.6, -0.012, 0.012) * dt * (this.night ? 2 : 1); }
    if (me && held) { /* she holds it: with the other end of the pole, or with nothing, one does not see it */ const k = Math.exp(-dt * 1.6); me.vx *= k; me.vz *= k; me.w *= k; }
    this.rafts.step(dt); this.wedged = me && works && hyp(me.vx, me.vz) < 0.08 && B.some((_, i) => i !== mine && this.close[i] > 0.5) ? this.wedged + dt : 0; this.most = Math.max(this.most, this.wedged);
  }
  /** Draws it to where it is tied up: gently, and only when it is nearly there. */
  moor(i: number, [x, z, a]: readonly [number, number, number], dt: number) { const b = this.beds[i], dx = x - b.x, dz = z - b.z; if (hyp(dx, dz) > 6.5) return false; const s = Math.min(1, 0.32 / Math.max(hyp(dx, dz) * 0.35, 1e-3)); push(b, clamp((dx * 0.35 * s - b.vx) * 9000, -1500, 1500), clamp((dz * 0.35 * s - b.vz) * 9000, -1500, 1500), b.x, b.z, dt); let e = wrap(a - b.a); if (Math.abs(e) > PI / 2) e = wrap(e + PI); b.w += clamp((e * 0.4 - b.w) * 1.2, -0.08, 0.08) * dt; return hyp(dx, dz) < 0.5; }
  /** How far the nearest edge of garden `i` is from a thing that stands still. */
  from(i: number, name: string) { const p = STILL.find(q => q.name === name)!.p, b = this.beds[i]; let d = 1e9; for (const [x, z] of E) { const q = -edge(...out(b, x, z), p).d; if (q < d) d = q; } for (const [x, z] of p) { const q = -edge(...into(b, x, z), E).d; if (q < d) d = q; } return d; }
  /** Which one lies at the stair, or at the landing; -1 if none does. */ at(where: 'stair' | 'land') { const [x, z] = DOCK[where]; return this.beds.findIndex((b, i) => hyp(b.x - x, b.z - z) < 9 && this.from(i, where === 'stair' ? 'the stair' : 'the landing') < 0.9); }
  /** As a word for the save, and out of it. */
  word() { return this.beds.map(b => [b.x, b.z, b.a].map(v => +v.toFixed(2)).join(',')).join(';') + (this.gone ? ';gone' : ''); }
  read(w: string) { const L = w.split(';'); if (L.length < 8) return; for (let i = 0; i < 8; i++) { const q = L[i].split(',').map(Number); if (q.length === 3 && q.every(isFinite) && Math.abs(q[0]) < GR.w && Math.abs(q[1]) < GR.l) this.put(i, q as [number, number, number]); } this.gone = this.pushed = L[8] === 'gone'; }
}
const TIE = 5200;

/** Places a step in from the edge, all the way round. */
const SPOTS: P2[] = (() => { const L: P2[] = []; for (let i = 0; i < 8; i++) { const [a, b] = E[i], [c, e] = E[(i + 1) % 8], l = hyp(c - a, e - b), n = Math.max(1, Math.round(l / 1.2)); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, nx = (e - b) / l, nz = -(c - a) / l; L.push([a + (c - a) * u - nx * 0.5, b + (e - b) * u - nz * 0.5]); } } return L; })();
/** How far one can walk from a spot along (x, z) with the pole beside one. */
function run(s: P2, wx: number, wz: number) { let X = s[0] + wx * 0.6, Z = s[1] + wz * 0.6; const e = edge(X, Z, E); X += e.nx * (e.d + 0.3); Z += e.nz * (e.d + 0.3); let r = 0; for (; r < 9; r += 0.3) { const q = edge(X + wx * r, Z + wz * r, E), h = edge(s[0] + wx * r, s[1] + wz * r, E); if (q.d > 0.45 || q.d < -1.3 || h.d < 0.25) break; } return r; }
/** The way across: round the Old Bed, between the others, and to the landing. */
export const WAY: P2[] = [[-50, 22], [-22, -7], [-5, -22], [...up(-3.2, LAND.z1 + BED.d / 2 + 0.4)]];
/** And a hand's breadth into it, so that one hears it. */ const INTO: P2 = [...up(-3.2, LAND.z1 + BED.d / 2 - 0.5)];
/** Somebody who knows how it is done. She thinks before every stroke, walks to where it does most good, and stops in time. `top`: how fast she lets it go. */
export class Helm {
  i = 0; private plan: { s: P2; wx: number; wz: number; go: boolean; t: number; o: number } | null = null; private stuck: P2 | null = null; private wait = 0; private T = 0; wx = 0; wz = 0; mag = 0; held = false; /** pace on foot */ pace = 1.25;
  constructor(private w: Water, private p: Poling, private o: { brake?: boolean; think?: number; top?: number; way?: P2[]; /** how gently at the end */ soft?: number } = {}) { this.pace = o.brake === false ? 3.2 : 1.25; }
  get way() { return this.o.way ?? WAY; } /** Whoever takes the pole half way goes on from there. */ here() { const W = this.way, b = this.w.beds[Math.max(0, this.p.on)]; this.i = 0; while (this.i < W.length - 1 && hyp(W[this.i + 1][0] - b.x, W[this.i + 1][1] - b.z) < hyp(W[this.i + 1][0] - W[this.i][0], W[this.i + 1][1] - W[this.i][1])) this.i++; return this; }
  /** What she wants to do now; it lies in `wx`, `wz`, `mag` and `held`. */
  think(dt: number) {
    this.T += dt; this.wx = this.wz = this.mag = 0; this.held = false; const P = this.p, m = P.man, on = P.on; if (on < 0) return; const b = this.w.beds[on], W = this.way, brake = this.o.brake !== false; while (this.i < W.length - 1 && hyp(W[this.i][0] - b.x, W[this.i][1] - b.z) < 7) this.i++;
    const g = W[this.i], gx = g[0] - b.x, gz = g[1] - b.z, gd = hyp(gx, gz) || 1, speed = hyp(b.vx, b.vz), end = this.i === W.length - 1, top = brake ? (end ? Math.min(0.9, 0.12 + 0.12 * (this.o.soft ?? 1) * Math.max(0, gd - 0.6)) : this.o.top ?? 1.15) : 2.2, vx = (gx / gd) * top - b.vx, vz = (gz / gd) * top - b.vz, need = hyp(vx, vz); if (end && gd < 0.7) return;
    let off = wrap((end ? SKEW : Math.atan2(-gz, gx)) - b.a); if (off > PI / 2) off -= PI; if (off < -PI / 2) off += PI; const turn = clamp(off * 1.3 - b.w * 9, -1, 1), walk = (x: number, z: number, k = 1) => { const l = hyp(x, z) || 1; this.wx = x / l; this.wz = z / l; this.mag = k; };
    if (!this.plan) {
      if ((this.wait += dt) < (this.o.think ?? 0.8)) return; this.wait = 0; let best: { good: number; s: P2; wx: number; wz: number } | null = null; if (need < 0.12 && Math.abs(turn) < 0.15) return; const F = need > 0.12 ? [vx / need, vz / need] : [0, 0], me = into(b, m.x, m.z), c = Math.cos(b.a), si = Math.sin(b.a);
      for (const s of SPOTS) for (const q of need > 0.12 ? [-0.6, -0.3, 0, 0.3, 0.6] : [0, 1, 2, 3, 4, 5]) { const a = need > 0.12 ? Math.atan2(F[1], F[0]) + q : (q * PI) / 3, fx = Math.cos(a), fz = Math.sin(a), wx = -(fx * c - fz * si), wz = -(fx * si + fz * c), r = Math.min(run(s, wx, wz), 7), tq = (s[1] * -wx - s[0] * -wz) / 4.4, good = r * (need > 0.12 ? Math.cos(q) : 0.4) * 0.55 - Math.abs(tq - turn * 1.1) * 2.4 - hyp(s[0] - me[0], s[1] - me[1]) * 0.16 - (this.stuck && hyp(s[0] - this.stuck[0], s[1] - this.stuck[1]) < 2.5 ? 3 : 0); if (r > 0.8 && (!best || good > best.good)) best = { good, s, wx, wz }; }
      if (!best) return; this.plan = { ...best, go: true, t: this.T, o: 0 }; }
    const L = this.plan, [X, Z] = out(b, ...L.s);
    if (L.go) { const d = hyp(X - m.x, Z - m.z), [u, v] = into(b, m.x, m.z); if (d > 0.22 && this.T - L.t < 14) { /* along the edge, round what grows: whoever has to get to the other side goes round the nearer end */ let t: P2 = L.s; if (hyp(L.s[0] - u, L.s[1] - v) > 1.6 && !clear(u, v, ...L.s)) { const k = ringOf(u, v), n = ringOf(...L.s), s = ((n - k + RING.length) % RING.length) <= RING.length / 2 ? 1 : -1; t = RING[(k + s + RING.length) % RING.length]; } const [tx, tz] = out(b, ...t); walk(tx - m.x, tz - m.z, clamp(d * 1.6, 0.35, 1)); return; } L.go = false; L.t = this.T; L.o = P.log.sets; }
    // the stroke: until the deck ends or it is enough
    const w: P2 = out({ x: 0, z: 0, a: b.a }, L.wx, L.wz), t = this.T - L.t, enough = t > 0.9 && vx * -w[0] + vz * -w[1] < 0.03; if ((P.log.sets > L.o && !P.pole) || enough || t > 14 || (t > 3.5 && speed < 0.12)) { this.stuck = t > 3.5 && speed < 0.15 ? L.s : null; this.plan = null; this.wait = 0; return; } walk(w[0], w[1], t > 0.15 ? 1 : 0); if (t <= 0.15) { m.yaw += wrap(Math.atan2(w[0], w[1]) - m.yaw) * 0.2; } this.held = true;
  }
  fresh() { this.plan = null; this.wait = 0; }
  /** She has done it for forty years, and the water does the rest: a little more than the strokes one sees, for whoever only sits there and looks. */
  glide(dt: number) { const on = this.p.on; if (on < 0) return; const b = this.w.beds[on], end = this.i === this.way.length - 1, g = end && this.way === WAY ? INTO : this.way[this.i], gx = g[0] - b.x, gz = g[1] - b.z, d = hyp(gx, gz) || 1, top = (this.o.top ?? 1.15) * 0.92 * (end ? clamp((d - 0.8) / 9, 0.17, 1) : 1), M = 8000; let fx = ((gx / d) * top - b.vx) * M * 0.5, fz = ((gz / d) * top - b.vz) * M * 0.5; const f = hyp(fx, fz), k = f > 900 ? 900 / f : 1; fx *= k; fz *= k; push(b, fx, fz, b.x, b.z, dt); let a = wrap((end ? SKEW : Math.atan2(-gz, gx)) - b.a); if (a > PI / 2) a -= PI; if (a < -PI / 2) a += PI; b.w += clamp((a * 0.12 - b.w) * 0.5, -0.02, 0.02) * dt; }
}
/** Once round the boards, for whoever wants to get to the other side. */
const RING: P2[] = [[-4.3, -2.2], [-3.4, -2.9], [-1.2, -2.95], [1.2, -2.95], [3.4, -2.9], [4.3, -2.2], [4.45, 0], [4.3, 2.2], [3.4, 2.9], [1.2, 2.95], [-1.2, 2.95], [-3.4, 2.9], [-4.3, 2.2], [-4.45, 0]], ringOf = (x: number, z: number) => { let b = 0, d = 1e9; RING.forEach(([a, c], i) => { const e = hyp(a - x, c - z); if (e < d) { d = e; b = i; } }); return b; };
/** Which way to go next, from one place on a garden to another: along the boards, round what grows. */ export const next = (x: number, z: number, u: number, v: number): P2 => { if (hyp(u - x, v - z) < 1.75 || clear(x, z, u, v)) return [u, v]; const k = ringOf(x, z), n = ringOf(u, v), e = RING[k]; if (k === n) return [u, v]; const s = ((n - k + RING.length) % RING.length) <= RING.length / 2 ? 1 : -1, q = RING[(k + s + RING.length) % RING.length]; /* never back to where one comes from */ return clear(x, z, ...q) ? q : e; };
/** Nothing of the bed lies between two places on the boards. */ const clear = (x: number, z: number, u: number, v: number) => { for (let i = 1; i < 8; i++) { const k = i / 8, X = x + (u - x) * k, Z = z + (v - z) * k; if (Math.abs(X) < 3.75 && Math.abs(Z) < 2.3) return false; } return true; };
/** Somebody who walks on the gardens without a body: for her, and for tests. */
export class Walker implements Man { y = BED.y; yaw = 0; speed = 0; mode = 'ground'; constructor(public x: number, public z: number) {} go(x: number, z: number) { this.x = x; this.z = z; } stop() { this.speed = 0; } add() {}
  /** A step at this pace. */ step(dt: number, wx: number, wz: number, v: number) { this.x += wx * v * dt; this.z += wz * v * dt; this.speed = v; if (v > 0.1) this.yaw += wrap(Math.atan2(wx, wz) - this.yaw) * (1 - Math.exp(-dt * 7)); } }
export { speedAt };
