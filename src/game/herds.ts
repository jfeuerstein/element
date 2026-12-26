// The animals of the open country: where each kind may stand and walk, what it does all day, and what it does when somebody comes.
import * as THREE from 'three';
import { clamp, damp, dampAngle, RNG, wrapAngle } from '../core/math';
import { HERDS } from '../data/cast';
import { animBeast, Beast, beast } from '../models/animals'; import { heed, rise, wings } from '../models/beastmove';
import type { Physics } from '../world/physics'; import type { Spawn } from '../world/contract'; import type { Stream } from '../world/stream'; import { ACROSS, type Held, TILE } from '../world/tiles';

/** `size`: the circle it needs to turn round in, metres. `deep`: how much water it stands in and no more. `tide`: it goes out on what the sea leaves dry, the others keep to places that are right at high water too; `shore`: it keeps to the water's edge.
 *  `go`, `run`: metres a second; `turn`: radians a second, what is heavy takes its time; `steep`: rise over run it can walk. `see`: how near you are when it looks up; `shy`: it flees from somebody who runs this near, `near`: from anybody this near; `come`: it comes this close to somebody who stands still, and `lamp`: only to a lit lamp. */
interface Nature { size: number; deep: number; tide?: boolean; shore?: boolean; go: number; run: number; turn: number; steep?: number; see: number; shy?: number; near?: number; come?: number; lamp?: boolean }
export const NATURE: Record<string, Nature> = {
  mosstortoise: { size: 1.7, deep: 0.12, go: 0.45, run: 0.45, turn: 0.35, see: 9 }, paddyox: { size: 1.7, deep: 0.5, go: 0.9, run: 0.9, turn: 0.8, see: 9 },
  mothdeer: { size: 1, deep: 0.06, go: 1.5, run: 5.5, turn: 1.8, see: 16, shy: 8, near: 2.2, come: 3.2, lamp: true }, wildgecko: { size: 1.2, deep: 0, go: 1.6, run: 1.6, turn: 2.2, steep: 1.3, see: 11, come: 2 },
  heronseal: { size: 0.95, deep: 1.1 /* it floats */, go: 0.9, run: 3, turn: 1, see: 10, shy: 5, near: 1.6 }, lanterncrab: { size: 0.6, deep: 0.08, tide: true, shore: true, go: 0.7, run: 0.7, turn: 1.6, see: 5 },
  tidehare: { size: 0.55, deep: 0.05, tide: true, go: 1.8, run: 5.5, turn: 5, see: 13, shy: 9, near: 2.6 }, foxhen: { size: 0.45, deep: 0, go: 1.1, run: 5.5, turn: 4, see: 8, shy: 3, come: 1.5 }, bellowl: { size: 0.45, deep: -0.02, go: 0, run: 0, turn: 3, see: 12, shy: 6, near: 2.8 },
};
export interface Critter { kind: string; /** the herd of a region it came with */ of?: string; b: Beast | null; x: number; y: number; z: number; yaw: number; hx: number; hz: number; r: number; tx: number; tz: number; wait: number; sp: number; ph: number; fly: boolean; shade: number; scare: number; /** the sea when it was last looked at; NaN: nobody has looked since it was far away */ lv: number; /** seconds it goes on looking at you, and until it looks again */ eye: number; seen: boolean; /** what goes out with the tide: its ways back */ ebb?: Ebb; /** it is on the way back: the crossing it goes to */ up?: number; /** seconds until it minds again whether its place is right */ mull: number; /** a short flight: how far along, how long, from where to where */ air?: { s: number; T: number; a: number[]; b: number[]; h: number } }

/** Quicker than Math.hypot, and asked thousands of times a picture. */ const len = (x: number, z: number) => Math.sqrt(x * x + z * z);
/** Low plants and stones an animal's body must not touch, each a circle on the ground. */
const LOW: Record<string, number> = { bush: 1.45, thicket: 1.4, rock: 1.5, crag: 1.4, reed: 0.5, pine: 0.8, broad: 1.1, blossom: 0.8, bamboo: 0.9, mangrove: 1.9, palm: 0.5, cliffA: 3.6, cliffB: 4.4, cliffC: 5, scree: 1.3, drift: 0.9 };
const K = 8, key = (i: number, j: number) => (i + 2048) * 4096 + j + 2048;
export class Cover {
  private grid = new Map<number, number[]>();
  add(x: number, z: number, r: number) { const R = r + 1.8; for (let i = Math.floor((x - R) / K); i <= Math.floor((x + R) / K); i++) for (let j = Math.floor((z - R) / K); j <= Math.floor((z + R) / K); j++) { const k = key(i, j); let a = this.grid.get(k); if (!a) this.grid.set(k, a = []); a.push(x, z, r); } }
  /** What grows on a tile, and out again. */
  *join(t: Held): Generator<void> { let n = 0; for (const type in t.t.plants) { const r = LOW[type], m = t.t.plants[type]; if (r) for (let o = 0; o < m.length; o += 16) { this.add(m[o + 12], m[o + 14], r * Math.max(Math.hypot(m[o], m[o + 1], m[o + 2]), Math.hypot(m[o + 8], m[o + 9], m[o + 10]))); if (++n % 300 === 0) yield; } } }
  leave(t: Held) { const x = (t.a - ACROSS / 2) * TILE, z = (t.b - ACROSS / 2) * TILE, on = (p: number, q: number) => p >= x && q >= z && p < x + TILE && q < z + TILE; for (let i = Math.floor(x / K) - 1; i <= (x + TILE) / K + 1; i++) for (let j = Math.floor(z / K) - 1; j <= (z + TILE) / K + 1; j++) { const k = key(i, j), a = this.grid.get(k); if (!a) continue; const b: number[] = []; for (let q = 0; q < a.length; q += 3) if (!on(a[q], a[q + 1])) b.push(a[q], a[q + 1], a[q + 2]); if (b.length) this.grid.set(k, b); else this.grid.delete(k); } }
  /** How far a circle reaches into the nearest of them. */
  over(x: number, z: number, r: number) { const a = this.grid.get(key(Math.floor(x / K), Math.floor(z / K))); let w = 0; if (a) for (let i = 0; i < a.length; i += 3) { const dx = a[i] - x, dz = a[i + 1] - z, R = a[i + 2] + r; if (dx * dx + dz * dz < R * R) w = Math.max(w, R - len(dx, dz)); } return w; }
}
/** Reads the plants off the flora: by name if it can tell them (`plants()`), else by the shape of each model near the ground. */
export function cover(flora: object): Cover {
  const C = new Cover(), F = flora as { plants?(): Iterable<[string, ArrayLike<number>[]]>; cells?: { near: number; hi: THREE.BufferGeometry; mesh: THREE.InstancedMesh }[] }, put = (m: ArrayLike<number>, o: number, r: number) => C.add(m[o + 12], m[o + 14], r * Math.max(Math.hypot(m[o], m[o + 1], m[o + 2]), Math.hypot(m[o + 8], m[o + 9], m[o + 10])));
  if (F.plants) { for (const [type, l] of F.plants()) if (LOW[type]) for (const m of l) put(m, 0, LOW[type]); return C; }
  const shape = new Map<THREE.BufferGeometry, number>(); for (const c of F.cells ?? []) { let r = shape.get(c.hi); if (r === undefined) { r = 0; const P = c.hi.attributes.position, L = c.hi.attributes.aLeaf, A = c.hi.attributes.aCard; let top = 0; for (let i = 0; i < P.count; i++) { const y = P.getY(i), leaf = L.getX(i) > 0, s = leaf ? A.getZ(i) : 0; top = Math.max(top, y); if (y - s < 1.6) r = Math.max(r, (len(P.getX(i), P.getZ(i)) + s * 0.7) * 0.88); } if (c.near === 110 && top > 0.6) r = 0; /* grass and flowers are walked through */ shape.set(c.hi, r); } if (r) for (let i = 0; i < c.mesh.count; i++) put(c.mesh.instanceMatrix.array, i * 16, r); }
  return C;
}

/** Work that can be laid down between two steps, done in one go. */ const now = <R>(g: Generator<void, R>): R => { let r; do r = g.next(); while (!r.done); return r.value; };

/** The ground between the tides round the place where one animal sits out high water, metre by metre. `last`: how high the sea may stand, and rise, when it sets off from there and still comes home with dry feet. Where no way leads back it is -9, and there it never goes. */
class Ebb {
  private n: number; private x0: number; private z0: number; private h: Float32Array; last: Float32Array; /** metres of ground that the sea covers and leaves again */ room = 0;
  /** `need`: the highest sea at which a place is right, -9 if it never is; `rest`: whether it can sit there; `late`: how much the sea rises while the animal walks a metre; `top`: high water. */
  constructor(private t: { height(x: number, z: number): number }, private need: (x: number, z: number) => number, private rest: (x: number, z: number) => boolean, private dry: [number, number], x: number, z: number, R: number, private late: number, private top: number) {
    const n = (this.n = Math.ceil(R) * 2 + 1); this.x0 = Math.round(x) - Math.ceil(R); this.z0 = Math.round(z) - Math.ceil(R); this.last = new Float32Array(n * n).fill(-9); this.h = new Float32Array(n * n);
  }
  /** Goes over all of it until nothing changes any more: up to a tenth of a second, so it is done in small pieces where somebody is playing. */
  *learn(): Generator<void> {
    const { n, x0, z0, need, rest, dry, top, last: L, h, t } = this, N = n * n, q = new Float32Array(N); for (let i = 0; i < N; i++) { if (i % 40 === 39) yield; h[i] = t.height(this.x(i), this.z(i)); q[i] = h[i] < -1.1 ? -9 : need(this.x(i), this.z(i)); }
    L[dry[0] - x0 + (dry[1] - z0) * n] = 9; for (let turn = 0, more = true; more; turn++) { more = false; for (let k = 0; k < N; k++) { if (k % 512 === 511) yield; const i = turn % 2 ? N - 1 - k : k; if (q[i] < -8) continue; const j = this.step(i, L[i] + 1e-4); if (j < 0) continue; const v = this.time(i, j);
      if (q[i] <= top) { if (Math.min(q[i], v) > L[i] + 1e-4) { L[i] = Math.min(q[i], v); more = true; } } else if (L[j] > 8 && v > 8) { /* above high water there is no hurry */ L[i] = v; more = true; } else if (L[i] < 8) { /* a rise that the sea goes round, high enough to wait on */ const l = rest(this.x(i), this.z(i)) ? 8.5 : v; if (l > L[i] + 1e-4) { L[i] = l; more = true; } } } }
    for (const l of L) if (l > -8 && l < 0.8) this.room++;
  }
  /** How high the sea may stand when it sets off from one crossing and goes home by way of the next. */
  private time(i: number, j: number) { const a = this.x(i), b = this.z(i), u = this.x(j), v = this.z(j), d = a !== u && b !== v ? 1.414 : 1, L = this.last[j], x = (a + u) / 2, z = (b + v) / 2, m = this.t.height(x, z); if (Math.abs(m - this.h[i]) > d * 0.26 || Math.abs(m - this.h[j]) > d * 0.26) return -9; const w = this.need(x, z), l = L > 8 ? L - d * 1e-3 : L - this.late * d; return w > this.top ? l : Math.min(l, w); }
  /** The next crossing on the way home, of those that nobody stands on; -1: none that leaves more time than `over`. */
  step(i: number, over = -8, free?: (x: number, z: number) => boolean) { const n = this.n, a = i % n, b = Math.floor(i / n); let k = -1; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const j = i + u + v * n; if (j === i || a + u < 0 || a + u >= n || b + v < 0 || b + v >= n || this.last[j] <= over || (free && !free(this.x(j), this.z(j)))) continue; const l = this.time(i, j); if (l > over) { over = l; k = j; } } return k; }
  /** Which of the four crossings round a place leaves the most time, of those it can step to. */
  cell(x: number, z: number): number { const n = this.n, u = x - this.x0, v = z - this.z0; if (!(u >= 0 && v >= 0 && u <= n - 1 && v <= n - 1)) return -1; const a = Math.min(n - 2, Math.floor(u)), b = Math.min(n - 2, Math.floor(v)), y = this.t.height(x, z); let k = -1; for (let q = 0; q < 4; q++) { const i = q & 1, l = q >> 1, j = a + i + (b + l) * n, L = this.last[j]; if (L > -8 && (k < 0 || L > this.last[k]) && Math.abs(this.h[j] - y) < 0.55 * len(u - a - i, v - b - l) + 0.03) k = j; } return k; }
  at(x: number, z: number) { const k = this.cell(x, z); return k < 0 ? -9 : this.last[k]; }
  x(i: number) { return this.x0 + (i % this.n); } z(i: number) { return this.z0 + Math.floor(i / this.n); }
}

/** Metres a second at which the sea rises at the most. */ const RISE = 0.0072;
const high = (d: number) => 1.5 + d * 0.1, S2 = new THREE.Vector3(), C8 = [0, 1, 2, 3, 4, 5, 6, 7].map(i => Math.cos(i * 0.7854));
export class Herds {
  beasts: Critter[] = []; /** the water at a place, if the sea stands at `sea` */ lvl: (x: number, z: number, sea?: number) => number = () => 0; sea: () => number = () => 0; private now = 0; private top = 0.82; /** the sea is rising */ private rise = false; cover = new Cover(); /** a lamp is lit in the player's hand */ lamp = false; private R = new RNG(78); private calm = 0; /** he walks on felt, and they hear him half as far */ soft = false;
  constructor(private ph: Physics, R: RNG) { for (const [k, x, z, n, r] of HERDS) this.strew(this.beasts, R, k, x, z, n, r); this.apart(this.beasts); }
  private strew(to: Critter[], R: RNG, k: string, x: number, z: number, n: number, r: number) {
    const ph = this.ph; for (let i = 0; i < n; i++) { let X = x, Z = z, best = -1; for (let q = 0; q < 24 && best < (k === 'wildgecko' ? 0.6 : 0.95); q++) { const a = R.next() * 6.28, d = Math.sqrt(R.next()) * r, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, f = k === 'crane' || k === 'bellowl' ? 1 : ph.t.normal(px, pz, 1.6)[1]; if (f > best) { best = f; X = px; Z = pz; } } to.push({ kind: k, b: null, x: X, y: 0, z: Z, yaw: R.next() * 6.28, hx: x, hz: z, r, tx: X, tz: Z, wait: R.next() * 6, sp: 0, ph: R.next() * 20, fly: k === 'crane', shade: 1, scare: 0, lv: NaN, eye: 0, seen: false, mull: 0 }); }
  }
  private apart(L: Critter[]) {
    const room = (k: string) => (NATURE[k] ? NATURE[k].size * 2 : 0);
    for (let q = 0; q < 6; q++) for (const a of L) for (const b of L) { /* nobody starts inside somebody else */ const m = room(a.kind), dx = b.x - a.x, dz = b.z - a.z, d = len(dx, dz) || 0.01; if (a === b || !m || a.kind !== b.kind || d > m) continue; const k = (m - d) / d / 2; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; a.tx = a.x; a.tz = a.z; b.tx = b.x; b.tz = b.z; }
  }
  /** A herd of a region, once there is ground all round it. Its dice are its own, so it is the same herd whenever one comes. */
  *join(s: Spawn, seed: number): Generator<void> { const [x, z] = s.at, L: Critter[] = []; this.strew(L, new RNG(seed), s.herd!, x, z, s.n ?? 1, s.spread ?? 10); this.apart(L); yield; for (const c of L) { yield* this.settling(c); c.of = s.id; this.beasts.push(c); yield; } }
  /** Takes the herds with these names out again, and gives back what was drawn of them. */
  leave(ids: Set<string>): Beast[] { const out: Beast[] = []; for (let i = this.beasts.length - 1; i >= 0; i--) { const c = this.beasts[i]; if (!c.of || !ids.has(c.of)) continue; if (c.b) out.push(c.b); this.beasts.splice(i, 1); } return out; }
  /** Called once the water and the plants are there: whoever was set down where it cannot stand moves to the nearest place where it can, at high water (`top`) as well. What goes out with the tide learns its ways back from there. */
  /** Beasts of a region keep out of what grows there, too. */
  follow(s: Stream) { this.ph.t.hear((h, on) => { s.clock.drop('cover ' + h.owner); if (on) s.clock.add('cover ' + h.owner, this.cover.join(h), 2, 'cover'); else this.cover.leave(h); }); }
  settle(cover: Cover, top: number) { this.cover = cover; this.now = this.top = top; for (const c of this.beasts) now(this.settling(c)); }
  private *settling(c: Critter): Generator<void> {
    const top = this.top; { if (c.fly) return; const n = NATURE[c.kind], from = [c.x, c.z, c.hx, c.hz], put = (q: number[]) => { [c.x, c.z, c.hx, c.hz] = q; }; if (!n.tide || (!n.shore && !this.coast(c.hx, c.hz, c.r + 14))) { yield* this.righting(c, true); return; } let best: { e: Ebb; q: number[] } | null = null; const known = this.known(c.kind);
      /* a rock that the sea goes all round is no home for what lives at its edge: it looks on until it finds a shore */ for (const tried: Ebb[] = []; tried.length < 6; ) { put(from); if (!(yield* this.righting(c, true, tried))) break; const e = new Ebb(this.ph.t, known, (x, z) => this.level(c.kind, x, z), [c.x, c.z], c.hx, c.hz, c.r + 14, RISE / n.go / 0.5, top); yield* e.learn(); tried.push(e); if (!best || e.room > best.e.room) best = { e, q: [c.x, c.z, c.hx, c.hz] }; if (!n.shore || e.room > 60) break; }
      put(best ? best.q : from); c.ebb = best?.e; this.stop(c); }
  }
  private places = new Map<string, Map<number, number>>(); private known(k: string) { let m = this.places.get(k)!; if (!m) this.places.set(k, m = new Map()); return (x: number, z: number) => { const i = (x * 2 + 65536) * 131072 + z * 2 + 65536; let v = m.get(i); if (v === undefined) m.set(i, v = this.need(k, x, z)); return v; }; }
  /** Whether the sea comes into this country at all. */
  private coast(x: number, z: number, R: number) { for (let i = -R; i <= R; i += 3) for (let j = -R; j <= R; j += 3) if (this.ph.t.height(x + i, z + j) < this.top) return true; return false; }
  /** The highest sea at which a place on the shore is right, with a hand of room more than it needs, so that the way from one such place to the next is open too. */
  private need(k: string, x: number, z: number) { const n = NATURE[k], t = this.ph.t; if (this.tight(k, x, z, n.size + 0.15) > 0) return -9; let v = 9; for (let i = -1; i < 8; i++) { const a = i < 0 ? x : x + n.size * 0.55 * C8[i], b = i < 0 ? z : z + n.size * 0.55 * C8[(i + 2) % 8], h = t.height(a, b) + n.deep, f = this.lvl(a, b, -99); if (f < -90) v = Math.min(v, h); else if (f > h) return -9; } return v; }
  /** What is wrong with a place for this one: metres of water too much, now or before it is home again, or metres that something solid or leafy reaches into the circle it stands in. 0 is a good place. */
  private wrong(c: Critter, x: number, z: number) { return Math.max(this.wet(c, x, z), this.tight(c.kind, x, z)); }
  private wet(c: Critter, x: number, z: number) { const n = NATURE[c.kind], t = this.ph.t, q = n.size * 0.55, s = c.ebb ? this.now : this.top; let w = this.lvl(x, z, s) - t.height(x, z) - n.deep; for (let i = 0; i < 8; i++) { const a = x + q * C8[i], b = z + q * C8[(i + 2) % 8]; w = Math.max(w, this.lvl(a, b, s) - t.height(a, b) - n.deep); } return Math.max(w, c.ebb ? s - c.ebb.at(x, z) : 0, 0); }
  private tight(k: string, x: number, z: number, s = NATURE[k].size) { return Math.max(this.cover.over(x, z, s), this.solid(x, z, s, this.ph.t.height(x, z))); }
  private solid(x: number, z: number, r: number, h: number) { let w = 0; const i0 = Math.floor((x - r) / 12), i1 = Math.floor((x + r) / 12), j0 = Math.floor((z - r) / 12), j1 = Math.floor((z + r) / 12); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const c of this.ph.near(i * 12 + 6, j * 12 + 6)) { const R = r + (c.r ?? c.hw + c.hd), dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz > R * R || c.off || c.y0 > h + 1.9 || this.ph.topAt(c, x, z) < h + 0.07) continue; let d; if (c.r !== undefined) d = len(x - c.x, z - c.z) - c.r; else { const [lx, lz] = this.ph.local(c, x, z), a = Math.abs(lx) - c.hw, b = Math.abs(lz) - c.hd; d = a > 0 && b > 0 ? len(a, b) : Math.max(a, b); } if (r - d > w) w = r - d; } return w; }
  private level(k: string, x: number, z: number) { return this.ph.t.normal(x, z, 1.6)[1] >= (NATURE[k].steep ? 0.6 : 0.88); }
  private crowd(c: Critter, x: number, z: number) { const s = NATURE[c.kind].size; return this.beasts.some(o => o !== c && !o.fly && len(o.x - x, o.z - z) < s + NATURE[o.kind].size); }
  private fit(c: Critter, x: number, z: number) { return this.wrong(c, x, z) === 0 && this.level(c.kind, x, z) && !this.crowd(c, x, z); }
  /** How far from the height it likes best at the water's edge: a little above it, more when the sea is coming. */
  private edge(x: number, z: number, first = false) { return Math.abs(this.ph.t.height(x, z) - (first ? this.top : this.now) - (this.rise && !first ? 0.2 : 0.05)); }
  /** Sets it down on the nearest good place, or for what lives at the water's edge, the best one near that edge. On the `first` day its home moves along if nobody could live there. */
  private right(c: Critter) { return now(this.righting(c)); }
  private *righting(c: Critter, first = false, not: Ebb[] = []): Generator<void, boolean> {
    const n = NATURE[c.kind], tide = first && n.tide; if (!tide && this.fit(c, c.x, c.z) && !(n.shore && this.edge(c.x, c.z, first) > 0.4)) return true; let best = 1e9, X = c.x, Z = c.z; for (let i = 0; i < 1600; i++) { if (i % 32 === 31) yield; const a = i * 2.39996, d = Math.sqrt(i) * 1.3; let x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d; if (tide) { x = Math.round(x); z = Math.round(z); } if (!n.shore && best < 1e9) break; if ((tide && (not.some(e => e.at(x, z) > -8) || this.need(c.kind, x, z) < this.top + 0.02)) || !this.fit(c, x, z)) continue; const q = n.shore ? this.edge(x, z, first) * 12 + d * 0.35 : d; if (q < best) { best = q; X = x; Z = z; } }
    if (best === 1e9) return false; c.x = c.tx = X; c.z = c.tz = Z; c.sp = 0; const far = len(X - c.hx, Z - c.hz); if (first && far > c.r) { c.hx += (X - c.hx) * (1 - (c.r * 0.6) / far); c.hz += (Z - c.hz) * (1 - (c.r * 0.6) / far); } return true;
  }
  /** How far it can go in a straight line towards a place before something is in the way. */
  private way(c: Critter, x: number, z: number): number { const wet = this.wet(c, c.x, c.z), tight = Math.max(0.05, this.tight(c.kind, c.x, c.z)), L = len(x - c.x, z - c.z), n = Math.ceil(L / 0.5), t = this.ph.t, s = NATURE[c.kind].steep ?? 0.52; let h = t.height(c.x, c.z), good = 0; for (let i = 1; i <= n; i++) { const X = c.x + ((x - c.x) * i) / n, Z = c.z + ((z - c.z) * i) / n, H = t.height(X, Z); if (Math.abs(H - h) > (s * L) / n || this.wet(c, X, Z) > wet || this.tight(c.kind, X, Z) > tight) break; h = H; good = (L * i) / n; } return good; }
  private to(c: Critter, x: number, z: number) { c.tx = x; c.tz = z; c.up = undefined; }
  private stop(c: Critter) { this.to(c, c.x, c.z); }
  /** Somewhere else in its own country that it can get to. */
  private wander(c: Critter) {
    const n = NATURE[c.kind], now = this.wrong(c, c.x, c.z); let best = 1e9; for (let i = 0; i < 16; i++) { const an = this.R.next() * 6.28, q = Math.sqrt(this.R.next()) * c.r, wide = n.shore || now ? 0.5 : 0, x = c.hx + (c.x - c.hx) * wide + Math.cos(an) * q, z = c.hz + (c.z - c.hz) * wide + Math.sin(an) * q; if (!this.fit(c, x, z) || this.way(c, x, z) < len(x - c.x, z - c.z) - 0.01) continue; const cost = n.shore ? this.edge(x, z) : now ? len(x - c.x, z - c.z) : 0; if (cost < best) { best = cost; this.to(c, x, z); } if (!n.shore && !now) return; }
  }
  /** The sea is coming: it goes back by the way that it knows, step by step and round whoever stands there, until there is time again. */
  private home(c: Critter, dt: number, folk: { x: number; z: number }[]) {
    const e = c.ebb!, n = NATURE[c.kind], near = (x: number, z: number) => len(c.tx - x, c.tz - z), wet = this.wet(c, c.x, c.z);
    if (len(c.tx - c.x, c.tz - c.z) < 0.25) { if (wet === 0 && e.last[c.up!] > this.now + 0.12 && !this.crowd(c, c.x, c.z)) { this.stop(c); return; } const clear = (o: { x: number; z: number }, x: number, z: number, r: number) => { const d = len(o.x - x, o.z - z); return d > r || d > len(o.x - c.x, o.z - c.z); }, k0 = e.step(c.up!, this.now, (x, z) => this.beasts.every(o => o === c || o.fly || clear(o, x, z, (n.size + NATURE[o.kind].size) * 0.8)) && folk.every(o => clear(o, x, z, n.size + 0.3))), k = k0 < 0 && wet > 0.08 ? e.step(c.up!) : k0; if (k >= 0) { c.up = k; c.tx = e.x(k); c.tz = e.z(k); } }
    const L = near(c.x, c.z), a = Math.atan2(c.tx - c.x, c.tz - c.z); c.sp = damp(c.sp, L > 0.05 ? (c.scare > 0 ? n.run : n.go) * clamp(1.2 * Math.cos(a - c.yaw), 0.5, 1) : 0, 4, dt); if (L < 0.02) return; const tw = n.turn * 1.5 * dt, q = Math.min(1, (c.sp * dt) / L); c.yaw += clamp(dampAngle(c.yaw, a, 5, dt) - c.yaw, -tw, tw); c.x += (c.tx - c.x) * q; c.z += (c.tz - c.z) * q;
  }
  /** Away from somebody, by whichever way is open the longest. */
  private flee(c: Critter, me: { x: number; z: number }) { c.scare = 2.6; c.eye = 0; const an = Math.atan2(c.x - me.x, c.z - me.z) + (this.R.next() - 0.5) * 0.8; let best = 0; for (let k = 0; k < 11; k++) { const a = an + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.33, d = this.way(c, c.x + Math.sin(a) * 14, c.z + Math.cos(a) * 14), q = d - k * 0.7; if (q > best) { best = q; this.to(c, c.x + Math.sin(a) * d, c.z + Math.cos(a) * d); } if (d > 13) break; } }
  /** Whether a flight keeps over the bushes on its way. */
  private clear(c: Critter, x: number, z: number, h: number) { const t = this.ph.t, y0 = t.height(c.x, c.z), y1 = t.height(x, z); for (let i = 1; i < 16; i++) { const s = i / 16, k = s * s * (3 - 2 * s), X = c.x + (x - c.x) * k, Z = c.z + (z - c.z) * k; if (y0 + (y1 - y0) * k + h * 4 * s * (1 - s) - t.height(X, Z) < 2 && this.cover.over(X, Z, 0.45) > 0) return false; } return true; }
  /** An owl does not walk: it opens its wings and sits down again somewhere else. */
  private flit(c: Critter, me: { x: number; z: number } | null) { let best = -1e9, X = 0, Z = 0; for (let i = 0; i < 24; i++) { const a = this.R.next() * 6.28, d = 6 + this.R.next() * 13, x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d; if (!this.fit(c, x, z)) continue; const y = this.ph.t.height(c.x, c.z) + 2.2, D = len(x - c.x, z - c.z), up = this.ph.t.height(x, z) + 2.2 - y; if (up > 6 || this.ph.ray(c.x, y, c.z, (x - c.x) / D, up / D, (z - c.z) / D, D, 0.4, 0.8) < D || !this.clear(c, x, z, high(D))) continue; const q = (me ? len(x - me.x, z - me.z) : 8) - len(x - c.hx, z - c.hz) * 0.4; if (q > best) { best = q; X = x; Z = z; } } if (best < -1e8) return; const D = len(X - c.x, Z - c.z); c.air = { s: 0, T: 0.7 + D / 6.5, a: [c.x, c.y, c.z], b: [X, this.ph.t.height(X, Z), Z], h: high(D) }; c.eye = 0; }
  /** A neighbour stands in its way: round it, or wait. */
  private round(c: Critter, ox: number, oz: number) { const x = c.x - ox * 0.7 + oz * 0.7, z = c.z - oz * 0.7 - ox * 0.7; if (this.way(c, x, z) > 0.4) this.to(c, x, z); else this.stop(c); }
  /** What it has in mind: called while somebody is within sight of it. */
  private mind(c: Critter, dt: number, me: { x: number; z: number; speed: number }, d: number) {
    const n = NATURE[c.kind], near = this.soft ? 0.45 : 1 /* felt under his shoes */, going = len(c.tx - c.x, c.tz - c.z) > 0.5; c.scare -= dt; c.eye -= dt; if (c.air) return; if (c.up !== undefined) { c.seen = c.seen || d < n.see; if (c.scare <= 0 && n.shy && d < n.shy * near && me.speed > 3.4) c.scare = 2.6; /* it runs home */ return; } const mull = (c.mull -= dt) < 0; if (mull) c.mull = 0.5; if (mull && c.ebb && this.rise && this.wet(c, c.x, c.z) > 0) { const k = c.ebb.cell(c.x, c.z); if (k >= 0) { this.to(c, c.ebb.x(k), c.ebb.z(k)); c.up = k; return; } }
    if (c.scare <= 0 && ((n.shy && d < n.shy * near && me.speed > 3.4) || (n.near && d < n.near * near && me.speed > 0.4))) { if (c.kind === 'bellowl') this.flit(c, me); else this.flee(c, me); c.scare = 2.6; return; }
    if (d < n.see && !c.seen) { /* it looks up */ c.seen = true; c.eye = 2.6 + this.R.next() * 2; if (c.scare <= 0) { this.stop(c); c.wait = Math.max(c.wait, c.eye + 0.5); } } else if (d > n.see * 1.4) c.seen = false; else if (c.eye < -4 - (c.ph % 5)) c.eye = 1.5 + this.R.next() * 2.5; if (c.scare > 0) return;
    if (n.come && (n.lamp ? this.lamp && me.speed < 2 : this.calm > 2.5) && c.seen && d < n.see && c.eye < 0.6 && !going) { if (d > n.come + 0.6) { const k = (d - n.come) / d, x = c.x + (me.x - c.x) * k, z = c.z + (me.z - c.z) * k; if (this.way(c, x, z) > (d - n.come) * 0.5) { this.to(c, c.x + (me.x - c.x) * k, c.z + (me.z - c.z) * k); c.wait = 4 + this.R.next() * 4; } } else { c.wait = Math.max(c.wait, 1); if (c.eye < 0) c.eye = 2 + this.R.next() * 2; } }
    if ((c.wait -= dt) < 0) { c.wait = 5 + this.R.next() * 12; if (n.go) this.wander(c); else if (this.R.next() < 0.12) this.flit(c, null); else c.tz = c.z + 1e-3; } else if (mull && !going && this.wrong(c, c.x, c.z) > 0) { c.wait = 2 + this.R.next(); if (n.go) this.wander(c); else this.flit(c, null); }
  }
  private walk(c: Critter, dt: number, hold: boolean, folk: { x: number; z: number }[]) {
    const ph = this.ph, n = NATURE[c.kind], dx = c.tx - c.x, dz = c.tz - c.z, L = len(dx, dz), run = c.scare > 0 ? n.run : n.go;
    if (L > 0.5) { for (const o of this.beasts) if (o !== c && !o.fly) { /* it does not walk into its neighbour */ const ox = o.x - c.x, oz = o.z - c.z, od = len(ox, oz); if (od < n.size + (NATURE[o.kind]?.size ?? 0) && ox * dx + oz * dz > 0) { this.round(c, ox, oz); break; } } for (const o of folk) { const ox = o.x - c.x, oz = o.z - c.z, od = len(ox, oz); if (od < n.size + 0.55 && ox * dx + oz * dz > 0) { this.stop(c); c.wait = Math.min(c.wait, 1.5); break; } } }
    const want = L > 0.5 && !hold && c.b && !rise(c.b) ? run * clamp(1.2 * Math.cos(Math.atan2(dx, dz) - c.yaw), 0.2, 1) /* it slows down while it still faces the wrong way */ : 0; c.sp = damp(c.sp, want, 4, dt); if (c.sp <= 0.05 || L <= 0.3) return;
    const tw = n.turn * (c.scare > 0 ? 2.5 : 1) * dt; c.yaw += clamp(dampAngle(c.yaw, Math.atan2(dx, dz), c.scare > 0 ? 7 : 2.4, dt) - c.yaw, -tw, tw); const x = c.x + Math.sin(c.yaw) * c.sp * dt, z = c.z + Math.cos(c.yaw) * c.sp * dt, h = ph.t.height(x, z), wet = this.wet(c, x, z), tight = this.tight(c.kind, x, z);
    if (Math.abs(h - ph.t.height(c.x, c.z)) < c.sp * dt * (n.steep ?? 0.55) + 0.004 && (!wet || wet <= this.wet(c, c.x, c.z)) && (tight <= 0.05 || tight <= this.tight(c.kind, c.x, c.z))) { c.x = x; c.z = z; } else { this.stop(c); c.wait = Math.min(c.wait, 0.6 + this.R.next()); if (c.scare > 0) c.scare = Math.min(c.scare, 0.4); }
  }
  update(dt: number, t: number, cam: { x: number; z: number }, me: { x: number; y: number; z: number; speed: number }, hold: boolean, folk: { x: number; z: number; y: number }[], add: (c: Critter) => void, lit: (x: number, y: number, z: number) => number) {
    const ph = this.ph; this.calm = me.speed < 0.3 ? this.calm + dt : 0; const sea = this.sea(); if (sea !== this.now) { this.rise = sea > this.now; this.now = sea; } let near: { x: number; z: number }[] | null = null;
    for (const c of this.beasts) { const dc = len(c.x - cam.x, c.z - cam.z); if (dc > (c.fly ? 260 : 130)) { if (c.b) c.b.root.visible = false; c.lv = NaN; continue; } if (!c.b) { if (!(c as any).q) { (c as any).q = 1; add(c); } continue; }
      const b = c.b; b.root.visible = !ph.indoor; b.hull.visible = dc < 50;
      if (c.fly) { const a = t * 0.05 + c.ph, q = c.r * (0.6 + 0.3 * Math.sin(c.ph)); c.x = c.hx + Math.cos(a) * q; c.z = c.hz + Math.sin(a) * q; c.y = Math.max(ph.t.height(c.x, c.z), 0) + 22 + Math.sin(t * 0.3 + c.ph) * 5 + (c.ph % 9); c.yaw = Math.atan2(-Math.sin(a), Math.cos(a)); b.root.rotation.z = -0.22; b.root.scale.setScalar(1.5); }
      else {
        if (!(Math.abs(sea - c.lv) < 0.1)) /* it was out of sight, or hours have gone by: it is where it belongs at this tide */ this.right(c); c.lv = sea;
        near ??= folk.filter(o => Math.abs(o.x - cam.x) < 130 && Math.abs(o.z - cam.z) < 130).concat(me); const d = Math.hypot(c.x - me.x, c.z - me.z, (me.y - c.y) * 0.5); this.mind(c, dt, me, d); const lv = this.lvl(c.x, c.z);
        if (c.air) { const f = c.air; f.s = Math.min(1, f.s + dt / f.T); const s = f.s, k = s * s * (3 - 2 * s), y0 = c.y; c.x = f.a[0] + (f.b[0] - f.a[0]) * k; c.z = f.a[2] + (f.b[2] - f.a[2]) * k; c.y = f.a[1] + (f.b[1] - f.a[1]) * k + f.h * 4 * s * (1 - s); c.sp = 0; c.yaw += clamp(wrapAngle(Math.atan2(f.b[0] - f.a[0], f.b[2] - f.a[2]) - c.yaw), -9 * dt, 9 * dt); wings(b, s < 1, clamp((c.y - y0) / Math.max(dt, 1e-3) / 4, -1, 1)); if (s >= 1) { c.air = undefined; this.stop(c); c.wait = 6 + this.R.next() * 12; } }
        else { if (c.up === undefined) this.walk(c, dt, hold, near); else if (!hold) this.home(c, dt, near); c.y = c.kind === 'heronseal' ? Math.max(ph.t.height(c.x, c.z) - 0.1, lv - 0.16) : ph.t.height(c.x, c.z); }
        { const a = wrapAngle(Math.atan2(me.x - c.x, me.z - c.z) - c.yaw); heed(b, c.eye > 0 && !c.air && (c.kind === 'bellowl' || Math.abs(a) < 2.2), a, me.y + 1.5 - c.y, d, c.scare > 0 || (d < 2.4 && me.speed > 3.4)); if (c.eye > 0 && c.sp < 0.05 && !c.air && !hold && Math.abs(a) > 1.2 && c.kind !== 'bellowl' && c.kind !== 'heronseal') /* what stands behind it makes it turn round */ c.yaw += Math.sign(a) * Math.min(NATURE[c.kind].turn * 0.6, 1.4) * dt; }
        if (dc < 40 && !['lanterncrab', 'bellowl'].includes(c.kind)) { const n = ph.t.normal(c.x, c.z, 1); S2.set(n[0], 0, n[2]); const f = S2.x * Math.sin(c.yaw) + S2.z * Math.cos(c.yaw); b.root.rotation.x = damp(b.root.rotation.x, Math.asin(clamp(f, -0.6, 0.6)), 6, dt); const sd = S2.x * Math.cos(c.yaw) - S2.z * Math.sin(c.yaw); b.root.rotation.z = damp(b.root.rotation.z, -Math.asin(clamp(sd, -0.45, 0.45)), 6, dt); } }
      if (Math.floor(t * 3 + c.ph) % 3 === 0 && this.R.next() < 0.06) c.shade = c.fly ? 1 : lit(c.x, c.y + 1, c.z); b.u.uShade.value = c.shade; b.root.position.set(c.x, c.y, c.z); b.root.rotation.order = 'YXZ'; b.root.rotation.y = c.yaw; animBeast(b, t, c.sp, c.ph); }
  }
}
