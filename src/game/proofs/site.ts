// One proof set down in the world: the same numbers as in proof.ts, stepped ten times a second while somebody is near, and changed by hands and gifts through the same rules as everything else. What it looks like and says is in the file that carries its name.
import * as THREE from 'three';
import type { Meadow, Shelter } from '../rules';
import { apply, FIRE, LIMITS, TENTH, BLACK, GREEN } from '../rules';
import { bring, covers, hang, home, keep, moved, note, open, part, pass, pour, type Kept, type Part, type Proof, type Run } from '../proof';
import type { Game } from '../game';
import type { Body } from '../things';
import { Turf } from '../fires';
import type { Proofs } from './index';

export interface Use { x: number; y: number; z: number; r: number; label: string; fn: () => void; pri?: number }
/** What is written down of a proof in a save: how it stands, on which day each meadow burned, and what has been found out. */
export interface Saved extends Kept { burnt?: number[]; /** the answer in chalk */ chalk?: string; /** the stone or the row has been seen */ found?: 1; /** the cords were lit one by one, by hand */ hand?: 1; /** what has been seen to happen, for the notebook */ saw?: string[]; /** which of its grounds have their colour (`land`) */ land?: number[]; helped?: number; /** what happens for good has happened */ after?: 1 }
/** Metres from which nobody comes back for what they left: it goes home. */
const GONE = 120, /** a burnt meadow is black for a day and green for two more */ GREENS = 1, DRIES_UP = 3;
export abstract class Site {
  run: Run; turfs: Turf[] = []; keepsake: Saved = {}; awake = false; /** seconds in which nothing new has happened while somebody was there */ quiet = 0; protected acc = 0; private was = ''; private clock = NaN; private pillars = 0;
  constructor(readonly of: Proofs, readonly p: Proof) { const w = of.g.w; this.run = open(p, w.t, { hour: w.hour, clock: w.time }); this.run.every = TENTH; of.group.add(this.small, this.big); }
  /** Nothing of it is drawn from where nobody can see it. */
  seen(eye: { x: number; y: number; z: number }) { const d = this.far(eye.x, eye.z); this.small.visible = d < 65; this.big.visible = d < 280; }
  get g(): Game { return this.of.g; }
  /** What can be done here from where somebody stands. */ abstract uses(me: { x: number; y: number; z: number }, to: Use[]): void;
  /** Puts everything where the run says it is; `late`: how far the picture is ahead of the last step. */ protected abstract show(dt: number, late: number): void;
  /** After every step: what has just happened, to be heard and said. */ protected abstract told(): void;
  /** One of the three things that help. */ protected abstract help(n: number): void;
  /** Its state in a few letters: as long as it stays the same, nothing new has happened. */ protected abstract mark(): string;
  /** For the notebook. */ abstract title(): string; abstract note(): string;
  protected afterwards(): void {}
  /** The first surveyors have been here: whoever comes as near as the last number gets the ground round x, z in its colours, or straw would stand white on white: x, z, metres, near. */ land: [number, number, number, number][] = [];
  /** Where small plants would hide what stands there: x, z, metres. */ round: number[][] = [];
  bodies = new Map<string, Body>(); /** what is only seen from near by, and what is seen from the next hill */ small = new THREE.Group(); big = new THREE.Group();
  part(id: string) { return part(this.run, id); }
  far(x: number, z: number) { let d = Math.hypot(this.p.at[0] - x, this.p.at[1] - z); for (const f of this.turfs) d = Math.min(d, Math.hypot(f.mid[0] - x, f.mid[2] - z)); return d; }
  burning() { return this.run.grass.some(m => m.lit.length > 0); }
  /** Something burns, rolls or falls, and wants to be seen to its end. */
  busy() { return this.burning() || this.run.parts.some(q => q.away !== undefined || (q.kit === 'cord' && q.on && !q.gone)); }
  saw(k: string) { const l = (this.keepsake.saw ??= []); if (l.includes(k)) return false; l.push(k); this.keepsake.found = 1; return true; }

  // ── time
  frame(dt: number, me: { x: number; y: number; z: number }) {
    this.land.forEach(([x, z, , near], i) => { if (Math.hypot(x - me.x, z - me.z) < near && !this.keepsake.land?.includes(i)) { (this.keepsake.land ??= []).push(i); this.colour(i); } });
    const g = this.g, w = g.w, r = this.run, now = g.s.day + w.hour / 24, d = this.far(me.x, me.z); if (now - this.clock > 0.02 && !this.busy()) { /* somebody has slept, or walked to another fire */ this.awake = false; if (this.loose()) this.tidy(); } this.clock = now; this.heal(now);
    if (d > GONE && this.awake) { this.awake = false; if (this.loose() || this.busy()) this.tidy(); } if (this.keepsake.chalk && !this.keepsake.after && (d > GONE || (this.keepsake.burnt?.length ?? 0) < 0)) { this.keepsake.after = 1; this.afterwards(); }
    if (d > LIMITS.reach && !this.busy()) { this.awake = false; if (d < 200) this.show(dt, 0); return; } if (!this.awake) { this.awake = true; this.acc = 0; r.clock = w.time - r.t; r.hour = w.hour - r.t / 60; }
    this.acc += dt; let n = 0; while (this.acc >= TENTH - 1e-9 && n++ < 8) { this.acc -= TENTH; this.step(); } if (n > 8) this.acc = 0; this.show(dt, this.acc);
    const m = this.mark(); if (m !== this.was) { this.was = m; this.quiet = 0; } else if (d < 60 && g.state === 'play' && !r.solved && this.keepsake.found) { this.quiet += dt; const h = this.keepsake.helped ?? 0; if (h < 3 && this.quiet > (h + 1) * 240) { this.keepsake.helped = h + 1; this.help(h); } }
  }
  private step() {
    const r = this.run, P = this.g.w.fx.pillars; let n = 0; r.up.length = 0; for (const q of P) { const x = q.m.position.x, z = q.m.position.z; if (this.far(x, z) > 45) continue; n++; r.up.push({ x, z, t: Math.max(TENTH * 2, q.life - q.t) }); } if (n > this.pillars) { note(r, 'L'); this.keepsake.found = 1; } this.pillars = n; pass(r, TENTH); const lit = r.grass.map(m => m.lit.length > 0); lit.forEach((on, i) => { if (on) (this.keepsake.burnt ??= [])[i] = this.clock; }); this.told();
  }
  /** What burnt is black for a day, then green, then dry again. */
  private heal(now: number) { const B = this.keepsake.burnt; if (!B) return; this.run.grass.forEach((m, i) => { const t = B[i]; if (t == null || m.lit.length) return; const old = now - t; if (old < GREENS) return; let any = false; for (let k = 0; k < m.n; k++) if (m.st[k] === BLACK || (m.st[k] === GREEN && old >= DRIES_UP)) { m.st[k] = old >= DRIES_UP ? 0 : GREEN; m.got[k] = 0; any = true; } if (any) this.turfs[i].cold = 0; if (old >= DRIES_UP) (B as (number | null)[])[i] = null; }); }
  private colour(i: number) { const [x, z, r] = this.land[i]; this.g.sv.reveal(x, z, r); }
  cover(): Shelter[] { return covers(this.run); }

  // ── what somebody does. The same few numbers as `make` in solve.ts changes
  light(x: number, z: number) { for (const m of this.run.grass) if (m.light(x, z)) { this.keepsake.found = 1; note(this.run, 'B'); return true; } return false; }
  /** Dry grass at a place: 0 none, 1 it will burn, 2 it is wet, 3 it has burnt. */
  grassAt(x: number, z: number): [number, Meadow | null] { for (const m of this.run.grass) { const i = m.cell(x, z); if (i >= 0) return [m.st[i] === 0 ? (m.wet[i] > 0 ? 2 : 1) : m.st[i] === FIRE ? 0 : 3, m]; } return [0, null]; }
  burnCord(q: Part) { apply(q, 'fire', 1, 1); this.keepsake.found = 1; note(this.run, 'B'); }
  /** Fire that flies past: what hangs in its way catches. */ abstract passes(x: number, y: number, z: number): void;
  /** Flames that stand here besides those in the grass: x, y, z, size, and a number of its own. */ abstract also(to: [number, number, number, number, number][]): void;
  water(x: number, z: number) { if (this.far(x, z) < 40) pour(this.run, [x, z]); }
  /** Somebody takes twenty seconds over it. */
  rehang(trough: string) { pass(this.run, 20); hang(this.run, trough); this.turfs.forEach(f => (f.cold = 0)); }
  put(q: Part, x: number, z: number, yaw?: number, spot?: string) { moved(this.run, q, yaw === undefined ? [x, z] : [x, z, yaw], spot); }
  private loose() { return this.run.parts.some((q, i) => { const o = this.p.parts[i]; return q.loose && q.spot !== o.spot; }) || this.run.parts.some(q => q.kit === 'cord' && !q.gone && q.on); }
  /** Loose things go home. */
  private tidy() { home(this.run); this.turfs.forEach(f => (f.cold = 0)); this.of.lost(this); }

  // ── the save
  save(): Saved | null { const k: Saved = { ...this.keepsake, ...keep(this.run) }; return Object.keys(k).length ? k : null; }
  load(s: Saved = {}) { const { q, g, up, done, ...rest } = s; this.keepsake = JSON.parse(JSON.stringify(rest)); bring(this.run, { q, g, up, done }); this.awake = false; this.quiet = 0; this.acc = 0; this.was = ''; this.pillars = 0; this.clock = NaN; this.turfs.forEach(f => { f.cold = 0; f.paint(); }); for (const i of this.keepsake.land ?? []) this.colour(i); this.fresh(); }
  /** Nothing of the last atlas may be left over in what is only shown. */ protected fresh(): void {}
}
