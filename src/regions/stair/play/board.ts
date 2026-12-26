import { LILY, square } from '../places/plan';
import { PIECES } from '../places/hourwater';
/** The board on the Lily. Two banks have been playing on it since spring, and they do not speak to each other. The red gates are ours, the pale boats are theirs, and nothing may be touched but while the Hour Bell strikes: then everybody stands still, and with every stroke a swell goes over the water and lifts what floats. Whoever leans on the pole just then gets a piece over a plank, one square with each stroke, away from him, or with the hook at its end towards him; on still water it only knocks against the wood.
 *  Only the rule is here. The pieces themselves float in `Hourwater` (places/sixth.ts); this pushes them, and says who belongs to which square.
 *  What the others do is an answer to what you did, and comes with the next hour: they set a boat beside the gate you have moved, or go round it. If you have pushed one of theirs they put it back where it was. If you have done nothing they go on by themselves. Nobody wins. */
export interface Piece { kind: 'gate' | 'boat'; i: number; j: number; x: number; z: number; vx: number; vz: number }
export interface Keys { left: boolean; right: boolean; push: boolean; pull: boolean }
export const STILL: Keys = { left: false, right: false, push: false, pull: false };
/** One stands this far from the middle; how far to each side one gets on one's own half; the furthest that the head of the pole reaches, counted from the body; from one stroke to the next, when its swell is there, and how long it takes to go through. */
export const RING = 4.66, SPAN = 1.7, REACH = 4.3, EVERY = 4.2, FIRST = 0.4, SWELL = 0.9, LONG = 1.3, MOVES = 3;
const P = LILY.pitch, WALK = 1.35, FAT = 0.4, RIM = 3.74, PEAK = (1.13 * Math.PI) / (2 * LONG), clip = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), to = (a: number, b: number, v: number) => a + clip(b - a, -v, v);
const ALL: [number, number][] = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (square(i, j)) ALL.push([i, j]);
/** Somebody with a pole: where they stand round the board (an angle; ours is PI, theirs 0), how far its head is out, and what it points at. */
export class Arm { tip = 1.3; /** forwards, or back with the hook in it: 1 to -1 */ lean = 0; on: Piece | null = null; /** which way they face, as an angle on the board */ way: number; step = 0; constructor(public a: number, public home: number) { this.way = a + Math.PI; } get x() { return RING * Math.cos(this.a); } get z() { return RING * Math.sin(this.a); }
  /** From the body to the near side of a piece. */ to(q: Piece) { return Math.hypot(q.x - this.x, q.z - this.z) - FAT; } get touching() { return !!this.on && Math.abs(this.to(this.on) - this.tip) < 0.07; } }
export type Phase = 'choose' | 'bell' | 'after' | 'over';
interface Plan { q: Piece; i: number; j: number; a: number; /** 1 away from them, -1 towards them */ way: 1 | -1 }

export class Board {
  t = 0; pt = 0; /** which hour of the afternoon */ round = -1; phase: Phase = 'choose'; /** strokes of this hour, and how many have been */ strokes = 3; struck = 0; /** how high the swell is just now, 0 to 1 */ lift = 0;
  me = new Arm(Math.PI, Math.PI); they = new Arm(0, 0); /** what was pushed in this hour, and from which square */ mine: { q: Piece; i: number; j: number } | null = null; /** what they will do in this hour */ plan: Plan | null = null; private last: Board['mine'] = null; own = true; private ready = 0; private idle = 0; private n = 7;
  events: { what: 'stroke' | 'touch' | 'over' | 'bump' | 'walk'; v: number; x: number; z: number }[] = [];
  constructor(public pieces: Piece[]) {}
  private say(what: Board['events'][number]['what'], v: number, x: number, z: number) { this.events.push({ what, v, x, z }); }
  at(i: number, j: number) { return this.pieces.find(q => q.i === i && q.j === j); }
  /** The next hour: so many strokes. `answer`: they have something to say to the last one. `own`: it is your turn as well. */
  hour(strokes: number, answer: boolean, own = true) { this.round++; this.own = own; this.last = this.mine; this.mine = null; this.strokes = strokes; this.struck = 0; this.phase = 'choose'; this.pt = this.ready = this.idle = this.lift = 0; this.they.on = null; this.plan = answer ? this.think() : null; }
  /** What the others do now. */
  private think(not?: Piece): Plan | null {
    const from = (q: Piece, i: number, j: number): Plan | null => { if (!square(i, j) || this.at(i, j)) return null; const dx = i - q.i, dz = j - q.j, l = Math.hypot(dx, dz); if (!l) return null; /* one stands on the line on which it is to go, behind it with the end of the pole, or before it with the hook */ const ux = dx / l, uz = dz / l, x = q.i * P, z = q.j * P, b = x * ux + z * uz, c = Math.sqrt(Math.max(0, b * b - x * x - z * z + RING * RING)); for (const way of [1, -1] as const) { const s = -b - way * c, a = Math.atan2(z + uz * s, x + ux * s); if (Math.abs(wrap(a)) > SPAN || Math.abs(s) - FAT + (way > 0 ? 0.65 * l * P : 0) > REACH || (way < 0 && Math.abs(s) < 1.5)) continue; /* nothing in between */ if (this.pieces.some(o => { const u = ((o.i * P - x) * ux + (o.j * P - z) * uz) * -way, v = Math.abs((o.i * P - x) * uz - (o.j * P - z) * ux); return o !== q && u > 0 && u < Math.abs(s) && v < 0.5; })) continue; return { q, i, j, a, way }; } return null; };
    const L = this.last; if (L && L.q.kind === 'boat' && L.q !== not) { const p = from(L.q, L.i, L.j); if (p) return p; }
    const best: [number, Plan][] = []; for (const q of this.pieces) if (q.kind === 'boat' && q !== not) for (const [di, dj] of [[-1, 0], [-1, 1], [-1, -1], [0, 1], [0, -1], [1, 0], [1, 1], [1, -1]]) { const p = from(q, q.i + di, q.j + dj); if (!p) continue; const g = L?.q, d = g ? Math.hypot(p.i - g.i, p.j - g.j) : 2; this.n = (this.n * 16807) % 2147483647; best.push([Math.abs(d - 1) * 1.5 + (di < 0 ? 0 : 0.5) + this.crowd(p) * 0.35 + (this.n / 2147483647) * 0.4, p]); }
    return best.sort((a, b) => a[0] - b[0])[0]?.[1] ?? null; }
  /** How many stand round a square: they like it open. */ private crowd(p: { q: Piece; i: number; j: number }) { return this.pieces.filter(o => o !== p.q && Math.hypot(o.i - p.i, o.j - p.j) < 1.5).length; }
  /** Who is before the pole: the nearest to the line one looks along, and nobody behind somebody else. */
  private aim(h: Arm) { const face = h.a + Math.PI; let best: Piece | null = null, B = 0.5; for (const q of this.pieces) { const dx = q.x - h.x, dz = q.z - h.z, d = Math.hypot(dx, dz), e = Math.abs(wrap(Math.atan2(dz, dx) - face)); if (d - FAT > REACH) continue; const s = e + 0.03 * d - (q === h.on ? 0.07 : 0); if (s >= B) continue; if (this.pieces.some(o => { if (o === q) return false; const u = ((o.x - h.x) * dx + (o.z - h.z) * dz) / d, v = Math.abs((o.x - h.x) * dz - (o.z - h.z) * dx) / d; return u > 0 && u < d - 0.2 && v < 0.42; })) continue; best = q; B = s; } return best; }
  /** Whatever is nearest and free. The one it runs into has gone on before. */ private seat(q: Piece) { let b = 1e9; const [oi, oj] = [q.i, q.j]; for (const [i, j] of ALL) { const o = this.at(i, j); if (o && o !== q) continue; const d = Math.hypot(i * P - q.x, j * P - q.z); if (d < b) { b = d; q.i = i; q.j = j; } } return q.i !== oi || q.j !== oj; }
  /** Leaning on it. `v` metres a second along the pole, less than nothing towards oneself. */
  private push(h: Arm, v: number, dt: number) { const q = h.on!, dx = q.x - h.x, dz = q.z - h.z, d = Math.hypot(dx, dz) * Math.sign(v), ux = dx / d, uz = dz / d, row = [q]; v = Math.abs(v); for (const o of this.pieces) if (o !== q && Math.hypot(o.x - q.x, o.z - q.z) < 0.8 && (o.x - q.x) * ux + (o.z - q.z) * uz > 0.35) row.push(o); if (row.length > 1) { v *= 0.62; if (v > 0.3 && h.step < this.struck) { h.step = this.struck; this.say('bump', v, row[1].x, row[1].z); } }
    for (const o of row.reverse()) { const nx = o.x + ux * v * dt, nz = o.z + uz * v * dt; if (Math.hypot(nx, nz) > RIM && nx * ux + nz * uz > 0) continue; o.vx = ux * v; o.vz = uz * v; if (this.seat(o)) this.say('over', 1, o.x, o.z); } }
  step(dt: number, k: Keys) {
    this.t += dt; this.pt += dt; const me = this.me, they = this.they, bell = this.phase === 'bell', u = this.pt - FIRST - (this.struck - 1) * EVERY - SWELL; this.lift = bell && this.struck && u > 0 && u < LONG ? Math.sin((u / LONG) * Math.PI) : 0;
    // you
    const w = this.own ? (k.push ? 1 : 0) - (k.pull ? 1 : 0) : 0; me.lean = to(me.lean, me.touching || !w ? w : 0, dt * 4.5); const go = (k.right ? 1 : 0) - (k.left ? 1 : 0), free = Math.abs(me.lean) < 0.3 && !w; if (go && free) { const a = me.a; me.a = me.home + clip(wrap(me.a - me.home) - (go * WALK * dt) / RING, -SPAN, SPAN); if (me.a !== a) this.idle = 0; } if (free || !me.on) me.on = !this.own ? null : /* one piece in one hour */ this.mine ? this.mine.q : this.aim(me);
    this.hold(me, !!w, dt); if (w) this.idle = 0; else this.idle += dt; if (me.touching && Math.abs(me.lean) > 0.5 && bell && this.lift > 0) { if (!this.mine) this.mine = { q: me.on!, i: me.on!.i, j: me.on!.j }; this.push(me, PEAK * this.lift * me.lean, dt); }
    // they: along the edge to where they need to be, and with the first strokes
    /* what you have under your pole they leave alone */ if (this.plan && w && me.touching && me.on === this.plan.q) this.plan = this.think(me.on);
    const p = this.plan; if (p) { const d = wrap(p.a - they.a), there = Math.abs(d) < 0.01; if (!there) they.a += clip(d, -(1.1 * dt) / RING, (1.1 * dt) / RING); they.on = p.q; const done = p.q.i === p.i && p.q.j === p.j, on = there && !done && bell && this.struck > 0; they.lean = to(they.lean, on ? p.way : 0, dt * 4); this.hold(they, there && (on || this.phase === 'choose'), dt); if (on && they.touching && this.lift > 0) { this.push(they, PEAK * this.lift * they.lean * (Math.hypot(p.i * P - p.q.x, p.j * P - p.q.z) > 1.3 ? 1.35 : 1), dt); } if (done && Math.abs(they.lean) < 0.1) this.plan = null; } else { they.lean = to(they.lean, 0, dt * 4); this.hold(they, false, dt); }
    // the hour
    if (this.phase === 'choose') { /* it strikes once a pole lies on a piece, and it does not wait for ever */ this.ready = me.touching && w ? this.ready + dt : 0; if (this.pt > 2.5 && (this.ready > 0.7 || this.pt > 24 || (!this.own && this.pt > 3))) this.go('bell'); }
    else if (bell) { if (this.struck < this.strokes && this.pt >= FIRST + this.struck * EVERY) { this.struck++; this.say('stroke', this.struck, 0, 0); } /* whoever has done what they wanted need not wait for the last stroke */ const end = this.pt > FIRST + this.strokes * EVERY - 1.6, done = !this.plan && !this.lift && this.idle > 2.6 && (!this.own ? this.struck > 1 : !!this.mine && this.struck > 0); if (end || done) this.go('after'); }
    else if (this.phase === 'after' && this.pt > 1.5) this.go('over');
  }
  private go(p: Phase) { this.phase = p; this.pt = 0; this.lift = 0; }
  /** The pole: up to the piece, or drawn in. The body turns to what it points at. */
  private hold(h: Arm, out: boolean, dt: number) { const q = h.on, was = h.touching, want = q ? clip(h.to(q) - (out ? 0 : 0.4), 0.45, REACH) : 1.5; h.tip = out && was ? want : to(h.tip, want, dt * 2.6); if (!was && h.touching && out) this.say('touch', 1, q!.x, q!.z); const w = q ? Math.atan2(q.z - h.z, q.x - h.x) : h.a + Math.PI; h.way += wrap(w - h.way) * Math.min(1, dt * 7); }
  /** As it is written into the save, and read from there. */
  get word() { return this.pieces.map(q => `${q.i},${q.j}`).join(' '); }
  static read(pieces: Piece[], word: unknown) { const L = String(word ?? '').split(' ').map(s => s.split(',').map(Number)); if (L.length !== pieces.length || new Set(L.map(String)).size !== L.length || L.some(([i, j]) => !Number.isInteger(i) || !Number.isInteger(j) || !square(i, j))) return false; L.forEach(([i, j], n) => { const q = pieces[n]; if (q.i === i && q.j === j) return; q.i = i; q.j = j; q.x = i * P; q.z = j * P; q.vx = q.vz = 0; }); return true; }
}
/** The board as it has been since spring. */ export const SPRING = (): Piece[] => PIECES.map(([kind, i, j]) => ({ kind, i, j, x: i * P, z: j * P, vx: 0, vz: 0 }));
