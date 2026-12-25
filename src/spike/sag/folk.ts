import { clamp, damp, dampAngle } from '../../core/math';
import { C2, LEDGE, N2, O1, PRACTICE, SLOT, STONES, TOOTH, type Horn } from './ground';
import { HANG, rider, type Line, type Rider } from './rope';
import type { Sag } from './sim';
/** The others. They hang on the same ropes by the same rule; what they want is written as a list of things to do one after another. */
export type Plan = Generator<void, void, void>;
export class One {
  p = { x: 0, y: 0, z: 0 }; yaw = Math.PI; v = 0; on: Rider | null = null; end = 0; still: 'idle' | 'sit' | 'wave' = 'idle'; plan: Plan | null = null; asked = false; /** at which of the horns on the way he is */ at = 0; asleep = false; reach = 0;
  constructor(public B: Sag, public id: string, public kg: number, x: number, y: number, z: number, yaw = Math.PI) { Object.assign(this.p, { x, y, z }); this.yaw = yaw; }
  step(dt: number) { this.dt = dt; if (!this.on) this.v = damp(this.v, 0, 10, dt); this.reach = damp(this.reach, 0, 6, dt); if (this.plan?.next().done) this.plan = null; const r = this.on; if (r) { const l = r.line; l.at(r.x, this.p); this.p.y -= HANG; this.yaw = dampAngle(this.yaw, l.way + (r.v < -0.3 || (Math.abs(r.v) <= 0.3 && r.push < 0) ? Math.PI : Math.abs(r.v) <= 0.3 && !r.push ? Math.atan2(Math.sin(this.yaw - l.way), Math.cos(this.yaw - l.way)) : 0), 8, dt); } }
  dt = 1 / 120;
  *wait(s: number): Plan { while ((s -= this.dt) > 0) yield; }
  *until(f: () => boolean, most = 1e9): Plan { while (!f() && (most -= this.dt) > 0) yield; }
  face(x: number, z: number, k = 5) { this.yaw = dampAngle(this.yaw, Math.atan2(x - this.p.x, z - this.p.z), k, this.dt); }
  *walk(x: number, z: number, v = 3.4): Plan { const { p } = this; for (let i = 0; i < 7200; i++) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.12) return; this.v = damp(this.v, Math.min(v, d * 5 + 0.4), 9, this.dt); const m = Math.min(d, this.v * this.dt); p.x += (dx / d) * m; p.z += (dz / d) * m; p.y = damp(p.y, this.B.ph.ground(p.x, p.z, p.y, 0.7).y, 30, this.dt); this.yaw = dampAngle(this.yaw, Math.atan2(dx, dz), 8, this.dt); yield; } }
  /** On to a rope at one of its ends and along it. `how` is asked at every step what the hands do. */
  *ride(l: Line, d: 1 | -1, how: (r: Rider) => void = () => {}): Plan {
    const e = d > 0 ? l.a : l.b; for (let t = 0; t < 0.42; t += this.dt) { this.face(this.p.x + l.ux * d, this.p.z + l.uz * d, 12); this.reach = 1; l.tight = Math.max(l.tight, clamp(t / 0.3)); l.awake = Math.max(l.awake, 0.05); yield; } if (Math.hypot(this.p.x - e.x, this.p.z - e.z) > 3) return;
    const r = (this.on = rider(l, this.kg, d > 0 ? 0.8 : l.L - 0.8, 2 * d)); r.who = this; this.end = 0; l.take(r); while (!this.end) { r.push = 0; r.brake = false; how(r); yield; } l.leave(r); this.on = null; this.B.say('off', Math.abs(r.v), this.p, l); const g = this.B.ph.ground(this.p.x, this.p.z, this.p.y + 1, 0.4), f = this.B.ph.ground(this.p.x + l.ux * d, this.p.z + l.uz * d, this.p.y + 1, 0.4); if (Math.abs(f.y - this.p.y) < Math.abs(g.y - this.p.y)) { this.p.x += l.ux * d; this.p.z += l.uz * d; } this.v = Math.min(4, Math.abs(r.v)); for (let vy = 0; ; ) { const y = this.B.ph.ground(this.p.x, this.p.z, this.p.y, 0.5).y; vy += 21 * this.dt; this.p.y = Math.max(y, this.p.y - vy * this.dt); if (this.p.y <= y + 0.01) break; yield; }
  }
  /** Rests in the belly for a while, kicks, and goes on by hand. */
  slow(d: number, rest: number) { let t = 0; return (r: Rider) => { if (Math.abs(r.v) < 0.08 && r.t > 1) t += this.dt; r.push = t > rest ? d : 0; }; }
}
const rode = (B: Sag) => B.log.first >= 0, near = (B: Sag, x: number, z: number, d: number) => Math.hypot(B.pl.p.x - x, B.pl.p.z - z) < d;
/** The small ones: over, into the straw, round, and again. */
function* small(o: One, B: Sag, start: number, side: number): Plan {
  const l = B.named('practice'); yield* o.wait(start); yield* o.walk(0, 25.1, 4); for (let n = 0; ; n++) {
    yield* o.ride(l, 1, o.slow(1, 1.5)); B.say('laugh', 1, o.p); o.still = 'sit'; yield* o.wait(1.1); o.still = 'idle'; yield* o.walk(side * 3.4, 0.5 - side); yield* o.until(() => (o.face(B.pl.p.x, B.pl.p.z, 3), rode(B)), 40); yield* o.wait(9 + side * 4 + n * 3); yield* o.until(() => !l.on.length && !near(B, 0, 24.2, 7) && B.pl.p.z < 60); if (B.pl.p.z < -70) o.asleep = true;
    yield* o.walk(side * 3.4, 36.5, 4.2); yield* o.walk(0, 35.4); yield* o.until(() => !l.on.length); yield* o.walk(0, 25.1); if (l.drop < 1) { /* it is level: they know what that does */ yield* o.until(() => l.drop > 1 || !near(B, 0, 10, 26)); } }
}
/** The larger one. She puts her feet down, sets the frame level, hangs in the middle, and later comes along behind, as far as there are ropes. */
function* larger(o: One, B: Sag): Plan {
  const l = B.named('practice'); yield* o.wait(6.3); yield* o.walk(0, 25.1, 3.4); { let t = 0; yield* o.ride(l, 1, r => { r.brake = r.x > l.L * 0.6 && t < 0.4; if (Math.abs(r.v) < 0.05) t += o.dt; r.push = t > 1.5 ? 1 : 0; }); } B.say('laugh', 0.6, o.p); yield* o.walk(-2, -0.4);
  yield* o.until(() => (o.face(B.pl.p.x, B.pl.p.z, 3), (rode(B) && !B.on && B.time > B.log.first + 5) || B.time > 40)); yield* o.until(() => !l.on.length); if (B.frame === 0) { yield* o.walk(-0.9, 2.2); o.reach = 1; yield* o.wait(0.3); B.turn(1); yield* o.wait(0.7); }
  yield* o.walk(-3.4, 1, 5.4); yield* o.walk(-3.4, 36, 5.4); yield* o.walk(0, 35.4, 5.4); yield* o.walk(0, 25.1); yield* o.until(() => !l.on.length); yield* o.ride(l, 1, o.slow(1, 2.2)); B.say('laugh', 1, o.p); yield* o.walk(-2, -2); B.level = true;
  // behind whoever goes on: from horn to horn, where there is a rope
  const way: Horn[] = [SLOT[0][0], SLOT[0][1], TOOTH[0], TOOTH[1], TOOTH[2], TOOTH[3], TOOTH[4]]; yield* o.until(() => (o.face(B.pl.p.x, B.pl.p.z, 3), B.pl.p.z < -60), 1e9); yield* o.walk(way[0].x, way[0].z + 1, 5);
  for (let i = 0; i < way.length - 1; ) { const a = way[i], b = way[i + 1]; if (i === 1) { yield* o.walk(b.x, b.z + 1.2, 5); i++; o.at = i; continue; } o.at = i; let q: Line | null = null; yield* o.until(() => { o.face(B.pl.p.x, B.pl.p.z, 3); o.still = !near(B, o.p.x, o.p.z, 9) && Math.sin(B.time * 0.7) > 0.3 ? 'wave' : 'idle'; q = B.between(i ? a : null, b, a); return !!q && !q.on.length && B.far > i + 1; }); o.still = 'idle'; const g = q!, d = Math.hypot(g.a.x - o.p.x, g.a.z - o.p.z) < Math.hypot(g.b.x - o.p.x, g.b.z - o.p.z) ? 1 : -1, e = d > 0 ? g.a : g.b; yield* o.walk(e.x, e.z + (e.z > a.z ? 0 : 0.6)); if (g.on.length || !B.lines.includes(g)) continue; if (g.mine) { B.log.behind++; B.say('thanks', 1, o.p); } yield* o.ride(g, d, o.slow(d, 0.7)); i++; o.at = i; }
  yield* o.walk(10, -249); for (;;) { o.face(B.pl.p.x, B.pl.p.z, 3); yield; }
}
/** Somebody with a load who has done it a hundred times. She does not look down. */
function* daily(o: One, B: Sag): Plan {
  yield* o.until(() => (B.level && !B.on && B.time > 50) || B.time > 66 || B.pl.p.z < -8, 1e9); const l = B.named('slot'), h = SLOT[0][0]; yield* o.walk(h.x, h.z + 1.1, 2.6); yield* o.until(() => !l.on.length); yield* o.ride(l, 1, o.slow(1, 0.25)); yield* o.walk(-9, -76, 2.4); o.still = 'sit'; for (;;) { o.face(B.pl.p.x, B.pl.p.z, 2); yield; }
}
/** Somebody who has time, at the line over the ledge. He comes when one whistles. */
function* idler(o: One, B: Sag): Plan {
  const l = B.named('ledge'), low = () => B.people.find(q => q.id === 'stuck')!; for (;;) {
    for (const d of [1, -1] as const) { const e = d > 0 ? N2 : O1; o.asked = false; yield* o.until(() => { if (near(B, e.x, e.z, 26)) o.face(B.pl.p.x, B.pl.p.z, 4); return o.asked || (d < 0 && !near(B, e.x, e.z, 90)); }); o.asked = false; yield* o.walk(e.x, e.z + (d > 0 ? -0.6 : 0.6), 4.6); let t = 0; yield* o.ride(l, d, r => { t += o.dt; const him = B.on?.line === l, up = low(); r.push = t > (up.on || up.at ? 4 : 5) && (him || t > 16) && !(up.p.y < 14 && him && t < 14) ? d : 0; }); yield* o.walk(e === N2 ? O1.x - 2 : N2.x - 2, e === N2 ? O1.z + 2.4 : N2.z - 1.6); } }
}
/** The one on the ledge: the rope hangs too high for her, until two hang on it. */
function* stuck(o: One, B: Sag): Plan {
  const l = B.named('ledge'), x = LEDGE.z - N2.z; yield* o.until(() => { const c = near(B, o.p.x, o.p.z, 32); if (c) o.face(B.pl.p.x, B.pl.p.z, 4); else o.yaw = 0; o.still = c && Math.sin(B.time * 0.9) > -0.2 ? 'wave' : 'idle'; const y = l.y(x / l.L); o.reach = l.on.length && y < o.p.y + HANG + 1.5 ? 1 : o.reach; return l.on.length > 0 && y < o.p.y + HANG + 0.25 && l.on.every(r => Math.abs(r.x - x) > 0.45 || l.on.length > 1); });
  o.still = 'idle'; const r = (o.on = rider(l, o.kg, x, 0, 0)); r.who = o; o.end = 0; l.take(r); B.say('grip', 1, o.p, l); let t = 0; while (!o.end) { t += o.dt; r.push = t > 1.4 ? 1 : 0; yield; } l.leave(r); o.on = null; o.at = 1; B.log.fetched = B.time; const g = B.ph.ground(O1.x, O1.z + 0.8, O1.y + 1, 0.4).y; Object.assign(o.p, { x: O1.x, y: g, z: O1.z + 0.8 }); B.say('laugh', 1, o.p); yield* o.walk(O1.x + 1.6, O1.z + 5.2, 4.4); for (;;) { o.face(B.pl.p.x, B.pl.p.z, 3); yield; }
}
export function folk(B: Sag): One[] {
  const L: [string, number, number, number, number, number, (o: One, B: Sag) => Plan][] = [['small a', 30, 0, 94, 25.1, Math.PI, (o, b) => small(o, b, 0.25, -1)], ['small b', 28, 0.7, 94, 27, Math.PI, (o, b) => small(o, b, 3.1, 1)], ['larger', 55, -0.7, 94, 28.4, Math.PI, larger], ['daily', 110, -7, 92, -12, 0.4, daily], ['idler', 75, 79.8, 16, -178.6, Math.PI, idler], ['stuck', 30, LEDGE.x, LEDGE.y, LEDGE.z, 0, stuck]];
  return L.map(([id, kg, x, y, z, yaw, f]) => { const o = new One(B, id, kg, x, y, z, yaw); o.plan = f(o, B); return o; });
}
export { C2, PRACTICE, STONES };
