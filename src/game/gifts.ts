// What each companion does when they are asked, and nobody else can. Dao Mei builds a road to where one looks. Tavik holds the sea apart, and one walks on its bed. Hanzei lights a fire anywhere: one can sit at it, and its warm air carries a glider. Wick sends up a kite with his spyglass on it and calls down what there is to find.
import * as THREE from 'three';
import { clamp } from '../core/math';
import { O } from '../core/origin';
import { CREATURES } from '../data/cast';
import { CLUES, INKSTONES, PINS } from '../data/story';
import { CALLS } from '../data/near';
import { sail } from '../models/kite';
import { fires } from '../render/smoke';
import { DIP } from '../render/water';
import type { Actor } from './actors';
import { pillarGeo, STONE } from './effects';
import type { Game } from './game';
import { hurl, lend, lick } from './second';
import { SeaBed } from './seabed';
import { putter } from './tales/put';
import { TU } from './tuning';
import type { Live } from '../world/solids';
import type { Col } from '../world/physics';

interface Pier { m: THREE.Mesh | null; at: number; b: number; h: number; x: number; z: number }
interface Road { piers: Pier[]; cols: { c: Live | Col; at: number }[]; t: number; end: number; far: number }
/** Something Wick has seen from up there. `k` picks what he calls down. */
export interface Seen { id: string; x: number; y: number; z: number; k: keyof typeof CALLS }

export class Gifts {
  roads: Road[] = []; /** the fire Hanzei lit last */ camp: { x: number; y: number; z: number; t: number; all: THREE.Object3D[]; off: () => void } | null = null; seen: Seen[] = []; seeT = 0; private kite: { m: THREE.Object3D; line: THREE.Line; t: number; x: number; z: number; y: number } | null = null; private seaT = 0; private wide = 0; private warned = false; private dry = 0;
  readonly bed: SeaBed;
  constructor(private g: Game) { this.bed = new SeaBed(g.w); }
  /** True once a companion has been stood by three times (`near`, data/near.ts): what they do then goes further. */
  more(id: string) { return Number(this.g.s.flags['near_' + id] ?? 0) >= 3; }
  get open() { return this.seaT > 0; }

  ask(id: string, a: Actor): number {
    const g = this.g, p = g.pl; if (id === 'dao') return this.road(a); if (id === 'tavik') return this.sea(a); if (id === 'hanzei') return this.fire(a); if (id === 'wick') return this.fly(a); void p; return 0;
  }

  // ── stone: a road to where one looks
  /** Where it would lead: how far, how much up, and how high it stands over what lies below it, or why there is none. */
  plan(): { x: number; z: number; y: number; dx: number; dz: number; L: number; rise: number } | string {
    const g = this.g, p = g.pl.p, ph = g.w.ph, A = g.aim, far = TU.roadMax * (this.more('dao') ? 1.5 : 1), f = Math.hypot(A.x, A.z) || 1e-3, dx = A.x / f, dz = A.z / f, ey = p.y + 1.55, d = ph.ray(p.x, ey, p.z, A.x, A.y, A.z, far, 0.35, 0.05); let L = 0, y = p.y;
    if (d < far) { // on to what is looked at, and up on it if its top is near
      L = d * f; const x = p.x + dx * (L + 0.9), z = p.z + dz * (L + 0.9), hit = ey + A.y * d, top = ph.ground(x, z, hit + 3.2, 0).y; y = top > hit - 1 ? top : hit; if (top > hit - 1) L += 0.7; /* the ground in front of one's own feet is no place to build a road to: the camera looks down a little by itself, and what is meant lies behind it */ let use = Math.abs(y - p.y) > 1.6; for (let s = 1; s < L && !use; s += 0.7) if (p.y + ((y - p.y) * s) / L - ph.ground(p.x + dx * s, p.z + dz * s, p.y + 3, 0).y > 1.2) use = true; if (!use) L = 0;
    }
    if (!L) { // over a gap: to where the land comes up again
      let low = false; for (let s = 5; s < far && !L; s += 1) { const h = ph.ground(p.x + dx * s, p.z + dz * s, p.y + 3, 0).y; if (h < p.y - 2) low = true; else if (low) { L = s + 0.6; y = h; } } if (!L && !low && d < far) return 'near'; if (!L) { L = far * 0.75; y = p.y + (d < far && A.y < 0 ? 0 /* level, if it was only the floor that was looked at */ : clamp(A.y / f, -0.5, 0.7)) * L; }
    }
    if (L < 3.5) return 'near'; const rise = clamp(y - p.y, -TU.roadRise * L, TU.roadRise * L); return { x: p.x, y: p.y, z: p.z, dx, dz, L, rise };
  }
  private road(a: Actor): number {
    const g = this.g, w = g.w, ph = w.ph, q = this.plan(); if (!g.pl.onFoot || ph.indoor || q === 'near' || typeof q === 'string') return this.no('dao', ph.indoor ? 'in' : !g.pl.onFoot ? 'air' : 'near');
    const gap = clamp(0.5 / Math.max(0.01, Math.abs(q.rise) / q.L), 0.72, 1.62), n = Math.floor((q.L - 1.1) / gap) + 1, piers: Pier[] = []; let end = 0;
    for (let i = 0; i < n; i++) { const s = 1.1 + (i * (q.L - 1.1)) / Math.max(1, n - 1), x = q.x + q.dx * s, z = q.z + q.dz * s, top = q.y + (q.rise * s) / q.L, h = ph.ground(x, z, top + 0.2, 0).y; if (w.level(x, z) > h + 1.5) break; end = s; piers.push({ m: null, at: i * 0.034, b: Math.min(h, top) - 0.5, h: top - Math.min(h, top) + 0.5, x, z }); }
    if (end < 3.2) return this.no('dao', 'sea'); lend(a, q.x + q.dx * 6, q.z + q.dz * 6);
    if (this.roads.length >= (this.more('dao') ? 3 : 2)) this.sink(this.roads[0]); /* one road leads on from the end of the other */ const R: Road = { piers: [], cols: [], t: 0, end: 1e9, far: end }, yaw = Math.atan2(q.dx, q.dz);
    w.fx.after(0.16, () => { this.roads.push(R); g.au.play('rise-earth'); g.quake(0.45);
      piers.forEach((e, i) => { const j = Math.abs(Math.sin(i * 12.9 + e.x) * 43758.5) % 1; if (e.h > 0.62) { e.m = new THREE.Mesh(pillarGeo(), STONE); e.m.castShadow = e.m.receiveShadow = true; e.m.rotation.y = yaw + Math.floor(j * 6) * 1.047 + (j - 0.5) * 0.2; e.m.scale.set(1.06 + j * 0.1, e.h, 0.94 + j * 0.1); e.m.position.set(e.x + q.dz * (j - 0.5) * 0.24, e.b - e.h - 1, e.z - q.dx * (j - 0.5) * 0.24); e.m.visible = false; w.fx.group.add(e.m); } R.piers.push(e); });
      const K = 3; for (let i = 0; i < piers.length; i += K) { const u = i ? piers[i] : { x: q.x + q.dx * 0.1, z: q.z + q.dz * 0.1 }, e = piers[Math.min(piers.length - 1, i + K)], s0 = i ? (u.x - q.x) * q.dx + (u.z - q.z) * q.dz : 0.1, s1 = (e.x - q.x) * q.dx + (e.z - q.z) * q.dz + (i + K >= piers.length - 1 ? 0.9 : 0); if (s1 - s0 < 0.2) continue; const at = (s: number) => q.y + (q.rise * Math.min(s, end)) / q.L, b = Math.min(...piers.slice(i, i + K + 1).map(o => o.b)), m = (s0 + s1) / 2;
        const c = ph.add({ x: q.x + q.dx * m, z: q.z + q.dz * m, y0: b, y1: at(s0) + 0.02, ramp: at(s1) + 0.02, hw: 1.08, hd: (s1 - s0) / 2, s: q.dx, c: q.dz, dyn: true, climb: true, surf: 'stone', off: true } as Col); R.cols.push({ c, at: piers[Math.min(piers.length - 1, i + K)].at + TU.pillarT * 0.6 }); }
    }); return 2.2;
  }
  /** Is this on one of her roads, high up, where no two walk side by side? */
  narrow(p: { x: number; y: number; z: number }): boolean { for (const r of this.roads) if (r.end > 1e8) for (const { c } of r.cols) { const k = c as unknown as { x: number; z: number; y0: number; hd: number; s: number; c: number; off?: boolean }, dx = p.x - k.x, dz = p.z - k.z; if (!k.off && Math.abs(dx * k.s + dz * k.c) < k.hd + 0.4 && Math.abs(dx * k.c - dz * k.s) < 1.3 && p.y > k.y0 + 1.6) return true; } return false; }
  private sink(r: Road) { if (r.end > 1e8) r.end = r.t; }
  private drop(r: Road) { for (const e of r.piers) if (e.m) this.g.w.fx.group.remove(e.m); for (const c of r.cols) this.g.w.ph.remove(c.c as Col); this.roads = this.roads.filter(q => q !== r); }
  private stepRoads(dt: number) {
    for (const r of [...this.roads]) { r.t += dt; if (r.t > TU.roadLife) this.sink(r); const gone = r.t - r.end; for (const c of r.cols) c.c.off = r.t < c.at || gone > 0.25;
      for (const e of r.piers) { if (!e.m) continue; const u = clamp((r.t - e.at) / TU.pillarT), k = 1 - (1 - u) ** 3, d = clamp((gone - e.at * 0.5) / 0.9), y = e.b - (e.h + 1) * (1 - k) - (e.h + 1) * d * d, was = e.m.visible; e.m.visible = u > 0 && d < 1; e.m.position.y = y; if (!was && e.m.visible && e.at * 30 % 4 < 1) this.g.w.fx.heap(e.x, e.b + 0.5, e.z); }
      if (gone > 0.9 + (r.piers.at(-1)?.at ?? 0) * 0.5) this.drop(r); }
  }

  // ── tide: the sea makes room
  /** The place in the middle keeps the height of the sea it is asked in. Boats keep their water: it opens less wide beside them. */
  private room() { const g = this.g, p = g.pl.p, k = g.w.places.get('afloat'); let r = TU.seaR; if (k) for (const c of k.cols) { const d = Math.hypot(c.x - p.x, c.z - p.z) - Math.max(c.hw, c.hd) - 1.5; if (d < r) r = d; } return Math.max(4.5, r); }
  private sea(a: Actor): number {
    const g = this.g, w = g.w, p = g.pl; if (this.seaT > 0) { this.seaT = Math.min(this.seaT, 0.01); return 2; } if (w.ph.indoor) return this.no('tavik', 'in'); if (g.tales.on) return this.no('tavik', 'tale');
    const f = g.yaw + Math.PI, sx = Math.sin(f), sz = Math.cos(f); let far = 0; for (let i = 0; i < 9 && !far; i++) { const x = p.p.x + sx * i * 1.6, z = p.p.z + sz * i * 1.6; if (w.t.fresh(x, z) < 0.25 && w.tide > w.t.height(x, z) + 0.35) far = Math.max(0.1, i * 1.6); } if (!far || Math.abs(w.tide - p.p.y) > 6 && p.mode !== 'swim') return this.no('tavik', w.t.fresh(p.p.x + sx * 4, p.p.z + sz * 4) > 0.25 ? 'fresh' : 'dry');
    lend(a, p.p.x + sx * (far + 3), p.p.z + sz * (far + 3)); this.bed.ready(); this.warned = false; this.dry = 0; hurl(w.fx, a, 'water', p.p.x + sx * (far + 2), w.tide, p.p.z + sz * (far + 2), () => { this.seaT = this.more('tavik') ? 1e6 : TU.seaT; g.au.play('rise-water'); g.quake(0.35); }); return 2;
  }
  private stepSea(dt: number) {
    const g = this.g, w = g.w, p = g.pl.p; if (this.seaT > 0) { if (g.state === 'play') this.seaT -= dt; if (w.ph.indoor || g.fight || g.chapter || g.s.ally !== 'tavik') this.seaT = 0; if (this.seaT < 6 && !this.warned && this.seaT > 0) { this.warned = true; g.say1('tavik', 'soon'); }
      /* whoever has gone back to dry land has no more use for it */ this.dry = w.t.height(p.x, p.z) > w.tide + 0.6 || p.y > w.tide + 9 ? this.dry + dt : 0; if (this.dry > 7) this.seaT = 0; }
    const to = this.seaT > 0 ? 1 : 0, k = DIP.k = to ? Math.min(1, DIP.k + dt / 1.5) : Math.max(0, DIP.k - dt / 2.4); if (k > 0) { this.wide = this.wide ? this.wide + (this.room() - this.wide) * (1 - Math.exp(-3 * dt)) : this.room(); DIP.at.at.set(p.x, w.tide, p.z); const e = k * k * (3 - 2 * k); DIP.size.value.set(this.wide * 0.52, this.wide, TU.seaDeep * e); } else { this.wide = 0; DIP.size.value.set(0, 0, 0); }
    this.bed.step();
  }

  // ── ember: a fire anywhere
  private fire(a: Actor): number {
    const g = this.g, w = g.w, p = g.pl.p, ph = w.ph, f = g.yaw + Math.PI; if (ph.indoor) return this.no('hanzei', 'in'); if (!g.pl.onFoot) return this.no('hanzei', 'air'); let at: [number, number, number] | null = null;
    for (const [d, o] of [[3, 0.55], [3, -0.55], [3.2, 0], [3.4, 0.95], [3.4, -0.95], [2.4, 1.6], [2.4, -1.6]]) { const x = p.x + Math.sin(f + o) * d, z = p.z + Math.cos(f + o) * d, y = ph.ground(x, z, p.y + 0.8, 0.3).y, q = { x, y, z }; if (Math.abs(y - p.y) > 1.1 || w.level(x, z) > y - 0.02 || ph.resolve(q, 0.7, 1.2, 0.3) || [0, 1.57, 3.14, 4.71].some(e => Math.abs(ph.ground(x + Math.sin(e) * 0.7, z + Math.cos(e) * 0.7, y + 0.6, 0.2).y - y) > 0.5)) continue; at = [x, y, z]; break; }
    if (!at) return this.no('hanzei', w.level(p.x, p.z) > p.y ? 'wet' : 'room'); const [x, y, z] = at; lend(a, x, z); hurl(w.fx, a, 'fire', x, y + 0.1, z, () => { lick(w.fx, a, x, y, z); this.light(x, y, z); g.au.play('rise-fire'); }); return 3;
  }
  private light(x: number, y: number, z: number) {
    this.out(); const g = this.g, w = g.w, { put, all } = putter(w.sc), pit = put(q => q.part('firepit', x * 3)); pit.position.set(x, y, z); const fl = fires([{ x, y: y + 0.16, z, s: 1 }], { x: O.x, z: O.z }); w.sc.add(fl); all.push(fl); const lamp = { x, y: y + 0.8, z, r: 0.5, live: true, k: 1.2 }; w.lamps.push(lamp); const th = { x, z, y, r: 4.2, h: 44, life: TU.campT, k: 9.5, t: 0 }; w.fx.thermals.push(th);
    this.camp = { x, y, z, t: TU.campT, all, off: () => { for (const [L, q] of [[w.lamps, lamp], [w.fx.thermals, th]] as [unknown[], unknown][]) { const i = L.indexOf(q); if (i >= 0) L.splice(i, 1); } for (const m of all) { w.sc.remove(m); } fl.geometry.dispose(); pit.geometry.dispose(); } };
  }
  out() { this.camp?.off(); this.camp = null; }
  /** Somebody else walks along now: what hangs on the one before goes with them. A road and a fire stay. */
  left(id: string) { if (id !== 'tavik') this.seaT = 0; if (id !== 'wick') { this.reel(); this.seen = []; this.seeT = 0; } }

  // ── eyes: a kite with a spyglass on it
  /** Everything within reach of it that nobody has picked up, read or drawn. */
  find(R: number, all = false): Seen[] {
    const g = this.g, s = g.s, p = g.pl.p, L: Seen[] = [], near = (x: number, z: number) => Math.hypot(x - p.x, z - p.z) < R, put = (id: string, x: number, y: number | undefined, z: number, k: Seen['k']) => { if (near(x, z)) L.push({ id, x, y: y ?? g.w.t.height(x, z) + 0.6, z, k }); };
    INKSTONES.forEach(([x, z], i) => { if (!s.stones.includes(i)) put('ink' + i, x, g.stoneY(i), z, 'ink'); }); for (const c of CLUES) if (!s.flags['c_' + c.id]) put('c_' + c.id, c.x, c.y, c.z, 'odd'); for (const q of PINS) if (!s.keys.includes(q.id)) put('pin_' + q.id, q.x, q.y, q.z, 'pin'); for (const n of g.stops.left()) put('near_' + n.id, n.at[0], n.y, n.at[1], 'near');
    const kinds = new Set<string>(); for (const c of [...g.w.actors.beasts].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))) if (CREATURES[c.kind] && !s.sketches.includes(c.kind) && !kinds.has(c.kind)) { kinds.add(c.kind); put('beast_' + c.kind, c.x, c.y + 0.8, c.z, 'beast'); } return L.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)).slice(0, all ? 999 : 14);
  }
  private fly(a: Actor): number {
    const g = this.g, w = g.w, p = g.pl.p; if (w.ph.indoor) return this.no('wick', 'in'); if (!g.pl.onFoot && g.pl.mode !== 'mount') return this.no('wick', 'air'); const R = TU.kiteR * (this.more('wick') ? 2 : 1), L = this.find(R); lend(a, a.x + Math.sin(g.yaw) * 4, a.z + Math.cos(g.yaw) * 4);
    this.reel(); const m = sail(), line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(17 * 3), 3)), new THREE.LineBasicMaterial({ color: 0x3a2f34, transparent: true, opacity: 0.75 })); line.frustumCulled = false; w.sc.add(m, line); this.kite = { m, line, t: 0, x: a.x, z: a.z, y: a.y }; g.au.play('glide');
    w.fx.after(1.7, () => { this.seen = L; this.seeT = TU.kiteT; const k = ((g.s.things.kite ??= []) as number[]); for (const q of L) if (q.k !== 'beast' && !k.some((v, i) => i % 3 === 0 && Math.abs(v - q.x) < 1 && Math.abs(k[i + 1] - q.z) < 1)) k.push(Math.round(q.x * 10) / 10, Math.round(q.z * 10) / 10, ['ink', 'odd', 'pin', 'near'].indexOf(q.k)); g.say1('wick', L.length > 3 ? 'many' : L.length ? 'some' : 'none'); g.au.play('found'); }); return 4;
  }
  private reel() { const k = this.kite; if (!k) return; this.g.w.sc.remove(k.m, k.line); k.line.geometry.dispose(); this.kite = null; }
  private stepKite(dt: number, t: number) {
    if (this.seeT > 0 && (this.seeT -= dt) <= 0) this.seen = []; this.seen = this.seen.length ? this.seen.filter(q => !this.taken(q)) : this.seen; const k = this.kite; if (!k) return; const g = this.g, a = g.w.actors.by.get('wick'); k.t += dt; if (!a || g.s.ally !== 'wick' || g.w.ph.indoor || g.fight || (k.t > 3 && this.seeT <= 0)) { this.reel(); return; }
    const up = clamp(k.t / 1.8), e = up * up * (3 - 2 * up), dn = clamp((3 - this.seeT) / 3) * (k.t > 3 ? 1 : 0), h = (1.4 + 11.5 * e) * (1 - dn) + 1.4 * dn, W = g.w.wind(a.x, a.y + 40, a.z), wl = Math.hypot(W[0], W[2]) || 1, bx = (W[0] / wl) * 19 * e * (1 - dn), bz = (W[2] / wl) * 19 * e * (1 - dn), f = 1 - Math.exp(-2.4 * dt); k.x += (a.x + bx + Math.sin(t * 0.7) * 1.5 * e - k.x) * f; k.z += (a.z + bz + Math.cos(t * 0.53) * 1.2 * e - k.z) * f; k.y += (a.y + h + Math.sin(t * 0.9) * 0.6 * e - k.y) * f;
    k.m.position.set(k.x, k.y, k.z); k.m.rotation.set(0.62, Math.atan2(a.x - k.x, a.z - k.z), Math.sin(t * 1.3) * 0.16, 'YXZ'); const P = k.line.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < 17; i++) { const u = i / 16; P.setXYZ(i, a.x + (k.x - a.x) * u - O.x, a.y + 1.15 + (k.y - a.y - 1.15) * u - Math.sin(u * Math.PI) * 1.6, a.z + (k.z - a.z) * u - O.z); } P.needsUpdate = true; k.line.position.set(O.x, 0, O.z);
  }
  private taken(q: Seen) { const s = this.g.s; return q.k === 'ink' ? s.stones.includes(+q.id.slice(3)) : q.k === 'odd' ? !!s.flags[q.id] : q.k === 'pin' ? s.keys.includes(q.id.slice(4)) : q.k === 'beast' ? s.sketches.includes(q.id.slice(6)) : !this.g.stops.left().some(n => 'near_' + n.id === q.id); }

  private no(id: string, why: string) { this.g.say1(id, why); return 0; }
  /** Crosses on the map for what has been found since are rubbed out. */
  prune() { const g = this.g, k = g.s.things.kite; if (!k) return; const L = this.find(1e5, true), n: number[] = []; for (let i = 0; i < k.length; i += 3) if (L.some(q => Math.abs(q.x - k[i]) < 1 && Math.abs(q.z - k[i + 1]) < 1)) n.push(k[i], k[i + 1], k[i + 2]); g.s.things.kite = n; }
  step(dt: number, t: number) { this.stepRoads(dt); this.stepSea(dt); this.stepKite(dt, t); if (this.camp && (this.camp.t -= dt) < 0) this.out(); }
  /** A cut, a door, a bout: nothing of it is left standing. */
  clear() { for (const r of [...this.roads]) this.drop(r); this.out(); this.reel(); this.seen = []; this.seeT = 0; this.seaT = 0; DIP.k = 0; DIP.size.value.set(0, 0, 0); this.wide = 0; this.bed.step(); }
}
