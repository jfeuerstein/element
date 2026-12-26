// The proofs that stand out in the world, and what they need of the game: the fire that travels, a branch to carry it, things in both hands. The rules are in rules.ts and proof.ts; one file for each proof says where it stands, what it looks like and what is said there.
import * as THREE from 'three';
import type { Input } from '../../core/input';
import { wrapAngle } from '../../core/math'; import { trueAt } from '../../core/origin';
import { HONEST } from '../../data/story';
import type { Shelter } from '../rules';
import { breezeAt, FIRE, TORCH } from '../rules';
import type { Part } from '../proof';
import { clearing, Fires } from '../fires';
import { Body, laden } from '../things';
import { SH } from '../bits'; import type { Bolt } from '../effects';
import type { Game } from '../game';
import { Honest } from './honest';
import type { Saved, Site, Use } from './site';

export type { Saved, Use };
/** How long somebody has their arm before their face when a fire comes near. */
const SHIELD = 1.5, V = new THREE.Vector3(), HAND = new THREE.Vector3();
export class Proofs {
  group = new THREE.Group(); fires: Fires; sites: Site[]; /** seconds the branch still burns */ torch = 0; /** what somebody carries */ held: { s: Site; q: Part; b: Body } | null = null; /** where a hand of whoever plays has to be, for the drawing (`Pose.take`) */ hand: { w: number; x: number; y: number; z: number; s: 1 | -1 } | undefined; private stick: Body; private bolts = new Set<Bolt>(); private hot = 0; private shy = -99; /** seconds since whoever plays had ground under them */ private fell = 0; private t = 0; private lit = false;
  constructor(readonly g: Game) {
    const w = g.w, fx = w.fx; this.fires = new Fires(w.t, { spark: (x, y, z, a, b, c, s) => fx.one(SH.mote, x, y, z, a, b, c, s, 0.9, 0xffb050, -0.5, 1.6), sound: (n, x, y, z, v) => g.au.play(n, x, y, z, v) }); this.sites = [new Honest(this)];
    for (const s of this.sites) for (const m of s.run.grass) { for (const [x, z] of clearing(m, w.flora, s.round)) for (const c of w.ph.near(x, z)) if (!c.dyn && Math.hypot(c.x - x, c.z - z) < 1.2) c.off = true; }
    this.stick = new Body(this.group, w.ph, w.t, k => { k.g.cyl(0.018, 0.026, 0.62, 5, 0x5a4028, 0, -0.12, 0); k.g.cyl(0.034, 0.028, 0.16, 6, 0x1c1512, 0, 0.42, 0); }); this.group.add(this.fires.group); w.sc.add(this.group); w.lamps.push(this.fires.lamp); w.air.fires.push(...this.fires.smokes);
  }
  private get off() { return !!this.g.chapter || this.g.w.ph.indoor || !this.g.s.flags.open; }

  // ── what is in reach
  uses(): Use[] {
    const g = this.g, p = g.pl.p, U: Use[] = [], W = HONEST.use; if (this.off || g.pl.mode !== 'ground') return U; const f = g.pl.yaw, X = p.x + Math.sin(f), Z = p.z + Math.cos(f);
    if (this.held) { const { s, q } = this.held; if (q.kit === 'sail') U.push({ x: X, y: p.y, z: Z, r: 9, label: W.set, pri: 9, fn: () => this.setSail(s, q) }); return U; }
    for (const s of this.sites) if (s.far(p.x, p.z) < 60) { s.uses(p, U); if (this.torch > 0) { const [k] = s.grassAt(X, Z); if (k) U.push({ x: X, y: p.y, z: Z, r: 3, label: s.run.grass[0].cell(X, Z) >= 0 ? W.light : W.dry, pri: 0.6, fn: () => { if (k === 1 && s.light(X, Z)) { g.pl.cast = 0; g.au.play('strike-fire', X, p.y, Z, 0.5); } else g.ui.hint(k === 2 ? HONEST.hint.damp : HONEST.hint.black, 3); } }); } } return U;
  }
  take(s: Site, q: Part, b: Body) { if (this.torch > 0) this.douse(''); this.held = { s, q, b }; /* what is carried keeps no wind off */ s.put(q, this.g.pl.p.x, this.g.pl.p.z); const I = this.g.inp; this.g.au.play('step-grass', b.mesh.position.x, b.mesh.position.y, b.mesh.position.z, 0.6); if (s.saw('sail')) this.g.ui.hint(HONEST.hint.sail(I.label('use'), I.label('down')), 7); }
  /** Across the way somebody looks, two steps before them, with its face to the wind. At a place that has a name it stands exactly there. */
  private setSail(s: Site, q: Part) { const g = this.g, p = g.pl.p, f = g.pl.yaw, x = p.x + Math.sin(f) * 2.1, z = p.z + Math.cos(f) * 2.1, w = breezeAt(g.w.time), yaw = Math.sin(f) * w[0] + Math.cos(f) * w[1] > 0 ? wrapAngle(f + Math.PI) : f, S = s.p.spots, n = q.fits!.split(' ').find(k => S[k] && Math.hypot(S[k][0] - x, S[k][1] - z) < 1.6 && /* a sail has two like sides */ Math.abs(Math.sin(S[k][2]! - yaw)) < 0.48); this.held = null; n ? s.put(q, S[n][0], S[n][1], S[n][2], n) : s.put(q, x, z, yaw); g.au.play('hit-tools', x, p.y, z, 0.7); }
  /** Lays down what is carried, a step before one's feet. */
  drop() { const H = this.held; if (!H) return; const g = this.g, p = g.pl.onFoot ? g.pl.p : g.pl.safe, f = g.pl.yaw; this.held = null; H.s.put(H.q, p.x + Math.sin(f) * 0.9, p.z + Math.cos(f) * 0.9); g.au.play('step-grass', p.x, p.y, p.z, 0.6); }
  /** A site has put everything back: what somebody still held is gone from their hands. */
  lost(s: Site) { if (this.held?.s === s) this.held = null; }
  kindle() { this.drop(); this.torch = TORCH; this.g.ui.hint(HONEST.hint.torch, 4); this.g.au.play('hit-fire', this.g.pl.p.x, this.g.pl.p.y, this.g.pl.p.z, 0.4); }
  private douse(t: string) { this.torch = 0; if (t) this.g.ui.hint(t, 3); }

  // ── one fixed step
  hands(I: Input): Input { return this.held ? laden(I, this.held.q.mass ?? 0) : I; }
  sim(dt: number) {
    const g = this.g, p = g.pl; if (this.held && g.inp.hit('down')) this.drop(); this.hot -= dt; if (this.hot > 0 || p.mode === 'mount' || p.mode === 'glide' || !this.fires.heart.k || this.off) return;
    for (const s of this.sites) for (const m of s.run.grass) if (m.lit.length) { const i = m.cell(p.p.x, p.p.z); if (i < 0 || m.st[i] !== FIRE || p.p.y > m.y[i] + 1.4 || m.left[i] < 1.2) continue; /* nobody is burnt: one leap, and they are out of it */ let x = 0, z = 0; for (const k of m.lit) { const a = p.p.x - m.x[k], b = p.p.z - m.z[k], d = Math.hypot(a, b) || 1; x += a / (d * d); z += b / (d * d); } const l = Math.hypot(x, z) || 1; p.v.set((x / l) * 6.5, 4.4, (z / l) * 6.5); p.mode = 'air'; p.airTime = 0.05; p.apex = p.p.y; this.hot = 0.9; g.ui.hint(HONEST.hint.hot, 1.6); g.au.play('hit-fire', p.p.x, p.p.y, p.p.z, 0.5); return; }
  }

  // ── once a frame, after the world has moved
  frame(dt: number, P: { x: number; y: number; z: number }) {
    const g = this.g, w = g.w, p = g.pl; this.group.visible = !w.ph.indoor && !g.chapter; if (g.state === 'menu') dt = 0; else if (g.chapter || g.state === 'title') { if (g.chapter) { this.torch = 0; this.drop(); } } this.t += dt; if (dt > 0 && !g.chapter) this.gifts(); const C: Shelter[] = []; for (const s of this.sites) { if (dt > 0 && !g.chapter) s.frame(dt, P); s.seen(w.cam.position); if (s.far(w.cam.position.x, w.cam.position.z) < 130) C.push(...s.cover()); }
    /* a hop on a slope is nothing; a fall, water, a climb take it out of the hands */ this.fell = p.onFoot ? 0 : this.fell + dt; if (this.held && (this.fell > 0.7 || p.mode === 'swim' || p.mode === 'mount' || w.ph.indoor || g.fight)) this.drop(); this.fires.also.length = 0; for (const s of this.sites) if (s.far(w.cam.position.x, w.cam.position.z) < 160) s.also(this.fires.also); this.carry(dt, P); w.air.cover = C; this.fires.near.x = P.x; this.fires.near.z = P.z; this.fires.update(dt, w.time, w.cam.position, breezeAt(w.time), C); if (dt > 0) this.aside(dt, P);
  }
  /** What the hands hold is where the hands are. */
  private carry(dt: number, P: { x: number; y: number; z: number }) {
    const g = this.g, p = g.pl, f = g.rig.root.rotation.y, s = Math.sin(f), c = Math.cos(f), H = this.held; this.hand = undefined; if (this.shy > 0) { this.shy -= dt; const h = this.fires.heart, a = Math.atan2(h.x - P.x, h.z - P.z), k = Math.min(1, (SHIELD - this.shy) * 7, this.shy * 4); this.hand = { w: Math.max(0, k), x: P.x + Math.sin(a) * 0.30, y: P.y + 1.52, z: P.z + Math.cos(a) * 0.30, s: 1 }; }
    if (H) { /* along the shoulder, one hand on it */ const x = P.x - c * 0.27, z = P.z + s * 0.27; H.b.put(x + s * 0.25, P.y + 1.36, z + c * 0.25, f + Math.PI / 2, false, [0, 0], 0.10); this.hand = { w: 1, x: x + s * 0.34, y: P.y + 1.30, z: z + c * 0.34, s: -1 }; }
    if (this.torch > 0) { this.torch -= dt; if (this.torch <= 0) this.douse(HONEST.hint.out); else if (p.mode === 'swim' || p.submerged > 0.5) this.douse(HONEST.hint.wet); }
    if (this.torch > 0 && !g.hidePl) { if (!this.hand) this.hand = { w: 1, x: P.x + s * 0.36 - c * 0.30, y: P.y + 1.22, z: P.z + c * 0.36 + s * 0.30, s: -1 }; g.rig.root.updateMatrixWorld(true); trueAt(g.rig.hR.getWorldPosition(HAND)); const u = Math.min(1, this.torch / 8); this.stick.put(HAND.x, HAND.y - 0.02, HAND.z, f, false, [0, 0], 0.16); V.set(HAND.x - c * 0.09, HAND.y + 0.50, HAND.z + s * 0.09); this.fires.also.push([V.x, V.y, V.z, 0.11 + 0.09 * u, 0.37]); this.lit = true; } else if (this.lit) { this.lit = false; this.stick.hide(); }
  }
  /** Fire and water that somebody has thrown: where a throw ends, it does what it does there. */
  private gifts() {
    const B = this.g.w.fx.bolts, near = (b: Bolt) => this.sites.find(s => s.far(b.p.x, b.p.z) < 40); for (const b of B) if (b.kind === 'fire' || b.kind === 'water') { this.bolts.add(b); if (b.kind === 'fire') near(b)?.passes(b.p.x, b.p.y, b.p.z); }
    for (const b of this.bolts) if (!B.includes(b)) { this.bolts.delete(b); const s = near(b), y = this.g.w.t.height(b.p.x, b.p.z); if (!s || b.p.y - y > 1.5) continue; const l = Math.hypot(b.v.x, b.v.z) || 1; /* it strikes the slope and spills on a little */ if (b.kind === 'water') s.water(b.p.x, b.p.z); else if (!s.light(b.p.x, b.p.z)) s.light(b.p.x + (b.v.x / l) * 1.2, b.p.z + (b.v.z / l) * 1.2); }
  }
  /** Nobody is touched by it: who stands too near goes a few steps, looks at it, and says something. */
  private aside(dt: number, P: { x: number; y: number; z: number }) {
    const g = this.g, h = this.fires.heart, W = g.w.actors; if (h.k < 0.05) { if (this.shy <= 0 && this.shy > -50) this.shy = -99; return; } const cells: [number, number][] = []; for (const s of this.sites) for (const m of s.run.grass) for (const i of m.lit) cells.push([m.x[i], m.z[i]]);
    const out = (o: { x: number; z: number }, r: number): [number, number, number] | null => { let best = r, a = 0, b = 0; for (const [x, z] of cells) { const d = Math.hypot(o.x - x, o.z - z); if (d < best) { best = d; a = (o.x - x) / (d || 1); b = (o.z - z) / (d || 1); } } return best < r ? [a, b, r - best] : null; };
    for (const a of W.list) { if (a.hide || a.near > 70 || Math.hypot(a.x - h.x, a.z - h.z) > 26) continue; const o = out(a, 3.4); if (!o) continue; const q = { x: a.x + o[0] * dt * 3.2, y: a.y, z: a.z + o[1] * dt * 3.2 }; g.w.ph.resolve(q, 0.34, 1.5, 0.6); a.x = q.x; a.z = q.z; a.y = g.w.ph.ground(q.x, q.z, a.y, 0.9).y; }
    for (const c of W.beasts) { if (!c.b || Math.hypot(c.x - h.x, c.z - h.z) > 26) continue; const o = out(c, 6); if (o && c.scare <= 0.2) { c.scare = 2.6; c.tx = c.x + o[0] * 9; c.tz = c.z + o[1] * 9; } }
    if (this.shy === -99 && !this.held && g.state === 'play' && g.pl.mode === 'ground' && g.pl.speed < 3) { const o = out(P, 3.6); if (o) { this.shy = SHIELD; g.pl.v.x += o[0] * 3.2; g.pl.v.z += o[1] * 3.2; if (Math.hypot(g.pl.v.x, g.pl.v.z) < 3.3) g.pl.yaw = Math.atan2(-o[0], -o[1]); } }
  }

  /** For the notebook: what has been seen so far, in the order one would tell it. */
  notes() { return this.sites.filter(s => s.keepsake.found).map(s => ({ title: s.title(), text: s.note(), done: !!s.keepsake.chalk })); }

  // ── the save
  save() { const o: Record<string, Saved> = {}; if (this.held) { /* a save sees what is carried as lying where one stands */ const { q, s } = this.held, was = { at: q.at, spot: q.spot }; q.at = [this.g.pl.p.x, this.g.pl.p.z]; q.spot = undefined; const k = s.save(); q.at = was.at; q.spot = was.spot; if (k) o[s.p.id] = k; } for (const s of this.sites) if (!o[s.p.id]) { const k = s.save(); if (k) o[s.p.id] = k; } if (Object.keys(o).length) this.g.s.proof = o; else delete this.g.s.proof; }
  load() { this.held = null; this.torch = 0; this.shy = -99; this.bolts.clear(); for (const s of this.sites) { try { s.load(this.g.s.proof?.[s.p.id]); } catch { s.load(); } } }
}
