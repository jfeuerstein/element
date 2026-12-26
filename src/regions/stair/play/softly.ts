import type { Actor } from '../../../game/actors';
import type { Co, Game } from '../../../game/game';
import type { Tales } from '../../../game/tales';
import { direct } from '../../../models/face';
import type { EighthLife, NinthLife, SeventhLife } from '../places';
import { GATE as OUT } from '../places/eighth';
import { BRIDGE, TOWER } from '../places/nine';
import { BATH, FRAMES, MILK, NURSE as N, QUAY } from '../places/plan';
import { SOFT as W } from '../story/upper';
import { ease, mix, V } from './bellway';
import type { Spot } from './where';
/** From the Haggle up to Softwater, and what it is like there: through the gate tower in the dark, shoes of felt in which nobody is heard, the whole basin as through cloth, the tub that is free, and eighty people who open one eye. At the wall of the Ninth the ears open again, and there are the hammers.
 *  In a save: `st_felt` the day of the shoes, `st_eyes` the last day on which somebody ran there. */
type Put = (q: Spot, r: number, label: string, fn: () => void, pri?: number) => void;
const F7 = FRAMES[6], F8 = FRAMES[7], F9 = FRAMES[8], Q8 = F8.b.level + QUAY, Q9 = F9.b.level + QUAY, PI = Math.PI, DARK = '#1d1820';
/** Before the door of the tower on the bridge, and before the one behind: where one goes in, and where one comes out. */
const low = { x: BRIDGE.x, z: TOWER.z1 + 1.9, y: BRIDGE.y }, high = { x: OUT[0], z: OUT[1] - 0.9 }, plain = (t: string) => direct(t.replace(/^\*/, '')).text;
/** From where one looks while one lies in the first tub, and where to: over its edge to the bath and the roof. */ const LIE = { from: [N.tubs.x - 0.72, 0.94, N.tubs.z + 0.05], to: [BATH.x, 4.4, BATH.z - 7], f: 62, sec: 7.2 } as const;
export class Softly {
  /** the feet are on felt */ in8 = false; private armed = true; private knocks = [0, 0, 0, 0]; private going = false; private wide = 0;
  constructor(private g: Game, private tales: Tales, private o: { seventh(): SeventhLife | undefined; eighth(): EighthLife | undefined; ninth(): NinthLife | undefined; beside(a: Actor): void; under(lines: string[]): void; fresh(): void }) {}
  private get f() { return this.g.s.flags as Record<string, number | string | undefined>; }
  /** Whether one stands in the Eighth, the head of the tower stair included; up at the wall of the Ninth no more. */
  private inside() { const p = this.g.pl.p, [x, z] = F8.into(p.x, p.z); return p.y > Q8 - 6 && p.y < Q8 + 5.5 && z < 48 && z > -46 && Math.abs(x) < F8.b.wide / 2 + 40; }
  uses(put: Put) { const p = this.g.pl.p, [x, z] = F8.into(p.x, p.z), T = N.tubs; if (this.in8 && Math.hypot(x - T.x - 1.9, z - T.z) < 2 && this.o.eighth()) { const [a, b] = F8.out(T.x + 1.7, T.z); put([a, b, 0, Q8], 2, W.tub.use, () => this.tales.scene(() => this.lie())); } }
  /** The door opens by itself for whoever walks up to it, and the stair inside is short and dark. */
  private *through(up: boolean): Co {
    const g = this.g, ally = g.s.ally && g.w.actors.by.get(g.s.ally); this.going = true;
    try { g.au.play('door', g.pl.p.x, g.pl.p.y, g.pl.p.z, 0.5); yield* g.cut(() => {
      const F = up ? F8 : F7, [x, z] = up ? F8.out(high.x, high.z) : F7.out(low.x, low.z), yaw = F.ry + (up ? PI : 0), y = up ? Q8 : low.y; g.pl.place(x, g.w.ph.ground(x, z, y + 0.6, 0.6).y + 0.03, z, yaw); g.cutCam = null; g.camSnap = 0; g.yaw = yaw + PI; g.pitch = -0.08; if (ally && !ally.hide) this.o.beside(ally); this.armed = false; this.in8 = up; this.ears(); }, DARK);
      if (up && !this.f.st_felt) { this.f.st_felt = g.s.day; this.o.under(W.felt.map(plain)); } this.o.fresh();
    } finally { this.going = false; }
  }
  /** Nobody undresses: one sees what one sees from in there. */
  private *lie(): Co {
    const g = this.g, w = g.w, at = (q: readonly [number, number, number] | readonly number[]) => { const [x, z] = F8.out(q[0], q[2]); return V(x, Q8 + q[1], z); }, body = g.pl.p.clone(), yaw = g.pl.yaw; g.skip = false; g.ui.letterbox(true);
    try { const see = (k: number) => { const a = at(LIE.from), b = at(LIE.to); a.y += 0.02 * Math.sin(w.time * 0.9); b.y += mix(0, 1.6, ease(k)); g.cutCam = { p: a, l: b, f: LIE.f, k: 1e3 }; };
      yield* g.cut(() => { see(0); g.rig.root.visible = false; g.au.play('bowl-2', body.x, body.y, body.z, 0.25); }, DARK); const t = w.time; let said = false; g.skip = false;
      yield () => { const e = w.time - t; g.stay = 0.3; see(e / LIE.sec); if (!said && e > 1.1) { said = true; g.ui.hush(true); g.ui.say(plain(W.tub.line)); } return e > LIE.sec || (g.skip && e > 0.6); };
      yield* g.cut(() => { g.ui.say(''); g.ui.hush(false); g.cutCam = null; g.camSnap = 0; g.ui.letterbox(false); w.hour = Math.min(23.9, w.hour + 0.4); g.pl.place(body.x, body.y, body.z, yaw); g.pl.stamina = g.pl.maxStamina; }, DARK);
    } finally { g.ui.say(''); g.ui.hush(false); g.skip = false; g.cutCam = null; g.ui.letterbox(false); this.o.fresh(); }
  }
  private ears() { const a = this.g.au; a.hushed = this.in8; a.muffle(this.in8); }
  tick(dt: number) {
    const g = this.g, p = g.pl.p, play = g.state === 'play'; if (g.w.ph.indoor && p.y < -100) { if (this.in8) { this.in8 = false; this.ears(); } return; }
    if (!this.going) this.in8 = this.inside(); this.ears(); const [a, b] = F7.into(p.x, p.z), [x, z] = F8.into(p.x, p.z), seven = this.o.seventh(), walks = play && g.pl.mode === 'ground' && !g.fight && !this.going;
    // the door, from below and from above; one has to have been away from it
    const below = Math.abs(p.y - BRIDGE.y) < 1.2 && Math.abs(a - BRIDGE.x) < 1 && b < BRIDGE.z + 0.85 && b > BRIDGE.z - 0.6, above = Math.abs(p.y - Q8) < 1.2 && Math.abs(x - OUT[0]) < 1.1 && z > OUT[1] + 0.05 && z < OUT[1] + 1.2, far = Math.hypot(a - BRIDGE.x, b - BRIDGE.z) > 1.6 && Math.hypot(x - OUT[0], z - OUT[1] - 0.6) > 1.6;
    if (far || !(below || above)) this.armed = true; else if (walks && this.armed && (below ? (seven?.run.bridge ?? 0) > 0.98 : true)) { this.armed = false; this.tales.scene(() => this.through(below)); return; }
    // whoever runs there, or jumps
    const L = this.o.eighth(); if (L) { this.wide = Math.max(0, this.wide - dt); L.folk.stares = this.wide > 0 ? { x: p.x, z: p.z } : null; if (walks || g.pl.mode === 'air') { const r = Math.hypot(x - BATH.x, z - BATH.z), h = g.w.hour; if (this.in8 && this.f.st_eyes !== g.s.day && r < BATH.stone + 2 && r > 6 && h > 5 && h < 23 && (g.pl.speed > 7.4 /* faster than one goes by oneself */ || (g.pl.mode === 'air' && p.y > Q8 + 0.45))) { this.f.st_eyes = g.s.day; this.wide = 3.4; this.o.under([plain(W.eyes)]); } } }
    // the four hammers, long, long, short, short: one hears them as soon as one is over the wall
    const n = this.o.ninth(); if (n) { const [u, v] = F9.out(-F9.b.wide / 2 - MILK.hill - 3, MILK.stamper), d = Math.hypot(u - p.x, v - p.z); for (let i = 0; i < 4; i++) { const k = n.run.up[i]; if (this.knocks[i] > 0.5 && k < 0.3 && d < 95 && !this.in8 && g.state !== 'menu') g.au.play('knock', u, Q9 + 1, v, 0.5 * Math.min(1, 26 / (d + 6)) * (i % 2 ? 0.8 : 1)); this.knocks[i] = k; } }
  }
  drop() { this.in8 = this.going = false; this.armed = true; this.wide = 0; const L = this.o.eighth(); if (L) L.folk.stares = null; this.ears(); }
}
