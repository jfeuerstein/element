import type { Actor } from '../../../game/actors';
import type { Co, Game } from '../../../game/game';
import { type Seat, sit } from '../../../game/pass';
import type { Tales } from '../../../game/tales';
import { direct } from '../../../models/face';
import type { Pull } from '../../../models/pull';
import type { NinthLife } from '../places';
import { FRAMES, LAMP, LAMP_Y, QUAY, SIX as OFFICE, UPPER } from '../places/plan';
import { SIX as W } from '../story/upper';
import { ease, mix, V } from './bellway';
import { draw, type Stand, Tread } from './carry';
import { menus, team } from './haul';
import type { Spot } from './where';
/** The end of the chapter: at six on the upper wall, from where one sees the whole river. It strikes, everybody stands still, in the office of the Sixth a lamp is lit, and goes out again. In a save: `st_wall9`, the day. */
type P3 = ReturnType<typeof V>; type Put = (q: Spot, r: number, label: string, fn: () => void, pri?: number) => void;
const PI = Math.PI, F = FRAMES[9], Y = F.b.level + QUAY + UPPER.h, at = (x: number, z: number, y = 0): P3 => { const [X, Z] = F.out(x, z); return V(X, Y + y, Z); }, HIM = at(UPPER.stand[0], UPPER.stand[1] - 0.12), LIT = (() => { const [x, z] = FRAMES[5].out(LAMP.x, LAMP.z); return V(x, OFFICE.quay + LAMP_Y, z); })(), YAW = Math.atan2(LIT.x - HIM.x, LIT.z - HIM.z);
/** When it begins: shortly before six; and until when one still comes in time. */ const AT = 17.93, LATE = 18.25, plain = (t: string) => t.replace(/[*]?~\S /g, '');
export class AtSix {
  busy = false; step = ''; private said = 0; private left = true;
  constructor(private g: Game, private tales: Tales, private o: { ninth(): NinthLife | undefined; /** everybody whose life goes on down there */ folk(): { still: boolean }[]; after(lines: string[]): void }) {}
  private get f() { return this.g.s.flags as Record<string, number>; } private get due() { return !!this.f.st_signs && !this.f.st_wall9; }
  private near(r: number) { const p = this.g.pl.p; return Math.hypot(p.x - HIM.x, p.z - HIM.z) < r && Math.abs(p.y - Y) < 1.2; } private get now() { const h = this.g.w.hour; return h >= AT - 0.12 && h < LATE; }
  uses(put: Put) { if (!this.due || this.busy || !this.near(5)) return; const b = at(UPPER.bench[0], UPPER.bench[1]); put([b.x, b.z, F.ry, b.y], 1.9, this.now ? W.look : W.sit, () => this.go(!this.now), 2); if (this.now) put([HIM.x, HIM.z, YAW, HIM.y], 1.6, W.look, () => this.go(false), 1); }
  /** Whoever stands at the rail when it is time sees it without asking. */
  tick(dt: number) { if (this.said > 0 && (this.said -= dt) <= 0) this.hush(); if (!this.due || this.busy || this.g.state !== 'play') return; const n = this.near(1.5); if (!n) this.left = true; else if (this.left && this.now && this.g.w.hour >= AT) { this.left = false; this.go(false); } }
  private go(wait: boolean) { const me = this; if (this.busy) return; this.tales.scene(function* () { yield* me.play(wait); }); }
  private hush() { this.said = 0; this.g.ui.say(''); this.g.ui.hush(false); } private say(t: string, sec: number) { this.g.ui.hush(true); this.g.ui.say(plain(t)); this.said = sec; }
  private *play(wait: boolean): Co {
    const g = this.g, w = g.w, halt = menus(g), me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }, T = new Tread(), ally: Actor | undefined = g.s.ally ? w.actors.by.get(g.s.ally) : undefined, life = this.o.ninth()?.run, away = V(LIT.x - HIM.x, LIT.y - HIM.y - 1.7, LIT.z - HIM.z).normalize(), side = V(-away.z, 0, away.x) /* to his right */.normalize(), mate = HIM.clone().addScaledVector(side, 0.95).addScaledVector(away, -0.12); mate.y = HIM.y;
    /* over his shoulder, and high enough that the rail and the board with the twelve steps stay below */ const from = HIM.clone().addScaledVector(away, -3.1).addScaledVector(side, -1.0); from.y = HIM.y + 2.35; const wide = from.clone().addScaledVector(away, 60).add(V(0, 1.6, 0)), near = LIT.clone().add(V(0, 3, 0)), up = HIM.clone().addScaledVector(away, 0.4); up.y = HIM.y + 2.1;
    let last = w.time, t = 0, look = 0; const clock = () => { g.stay = 0.3; if (halt()) { last = w.time; return 0; } const dt = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; t += dt; return dt; };
    const pose = (dt: number) => { const s = g.rig.root.scale.y || 1, b = 0.005 * Math.sin(t * 1.5), l = V(Math.cos(YAW), 0, -Math.sin(YAW)), f = V(Math.sin(YAW), 0, Math.cos(YAW)), st: Stand = { p: HIM, yaw: YAW, h: 0.98, tilt: 0.05 + b, nod: 0.04 + look * 0.05, feet: T.step(dt, HIM, YAW, 0.24, 0.06), hands: [HIM.clone().addScaledVector(l, 0.27).addScaledVector(f, 0.36).add(V(0, 1.04 * s, 0)), HIM.clone().addScaledVector(l, -0.24).addScaledVector(f, 0.36).add(V(0, 1.04 * s, 0))] }; me.t += dt; me.as = draw(st, s); g.rope = me; g.pl.place(HIM.x, HIM.y + 0.03, HIM.z, YAW); if (ally) { ally.hide = false; ally.run = 0; w.actors.place(ally, mate.x, mate.y, mate.z, YAW + 0.05); } };
    const eye = (p: P3, l: P3, f: number) => { g.cutCam = { p, l, f, k: 1e3 }; }; function* hold(sec: number, each?: (e: number) => void): Co { let e = 0; g.skip = false; yield () => { const dt = clock(); if (!dt) return false; e += dt; each?.(e); pose(dt); return e >= sec || (!!g.skip && e > 0.4); }; g.skip = false; }
    try {
      this.busy = true; const d0 = w.hour; if (wait) { const b = at(UPPER.bench[0], UPPER.bench[1]), s: Seat = { x: b.x, z: b.z, y: b.y + 0.5, yaw: F.ry, r: 2.4 }; yield* sit(g, { to: AT, at: s, stay: true }); void d0; g.seated = false; }
      yield* g.cut(() => { w.hour = AT; last = w.time; g.ui.letterbox(true); g.seated = false; pose(1 / 60); eye(from, wide, 47); }, '#1d1820'); this.step = 'wide'; let n = 0; const bell = (v: number) => g.au.play('bell', LIT.x * 0.12 + HIM.x * 0.88, HIM.y, LIT.z * 0.12 + HIM.z * 0.88, v), ring = (e: number, a: number) => { const k = Math.floor((e + a) / 1.7); if (k >= n && n < 6) { n++; bell(0.8); } };
      yield* hold(4.2); w.hour = 18; this.say(W.before, 5.4); this.step = 'strikes'; for (const q of this.o.folk()) q.still = true; let gone = 0;
      yield* hold(3.4, e => { ring(e, 0); gone = e; const k = ease((e - 0.7) / 2.6), A = from.clone().lerp(up, k), L = wide.clone().sub(from).normalize().lerp(near.clone().sub(A).normalize(), k); eye(A, A.clone().addScaledVector(L.normalize(), 100), 1 / mix(1 / 47, 1 / 13, k)); look = k; }); eye(up, near, 13);
      yield* hold(1.5, e => { ring(e, gone); }); for (const q of this.o.folk()) q.still = false; this.hush(); this.step = 'lamp'; yield* hold(2.7, e => { ring(e, gone + 1.5); if (life) life.lamp = ease(e / 0.25) * (1 - ease((e - 2.25) / 0.3)); }); if (life) life.lamp = 0; this.step = 'dark'; this.say(W.lamp, 4.2); yield* hold(4.2, e => ring(e, gone + 4.2)); this.hush();
      this.step = 'title'; g.ui.hush(false); g.ui.place(W.title, '', 3.8); yield* hold(6);
      if (ally?.rig) { this.step = 'face'; const a = ally, h = mate.clone().add(V(0, 1.5 * (a.rig!.root.scale.y || 1), 0)), was = a.rig!.face.mood; let done = false; yield* hold(2.6, e => { if (!done) { done = true; a.rig!.face.mood = direct('~s .').cues[0].mood; } const turn = 0.25 * ease(e / 1.4); eye(h.clone().addScaledVector(away, 1.62).addScaledVector(side, 0.85 - 0.12 * turn) /* nearer than a step and a half nobody is drawn */.add(V(0, 0.03, 0)), h.clone().add(V(0, 0.02, 0)), 15); }); a.rig!.face.mood = was; }
      this.f.st_wall9 = g.s.day; this.step = 'free'; this.o.after([W.bag]);
    } finally { if (life) life.lamp = 0; for (const q of this.o.folk()) q.still = false; team.busy = 0; this.busy = false; this.hush(); g.rope = null; g.cutCam = null; g.camSnap = 0.9; g.ui.letterbox(false); g.yaw = YAW + PI; g.pitch = -0.1; }
  }
  drop() { this.hush(); this.busy = false; }
}
