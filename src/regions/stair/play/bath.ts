import type * as THREE from 'three';
import type { Actor } from '../../../game/actors';
import { BEAT, Felt } from '../../../game/felt';
import type { Co, Game } from '../../../game/game';
import type { Tales } from '../../../game/tales';
import type { Pull } from '../../../models/pull';
import { PEOPLE } from '../people/cast';
import type { EighthLife } from '../places';
import { grip } from '../places/eighth';
import { BATH, FRAMES, NURSE as N, QUAY } from '../places/plan';
import { ROOF as W } from '../story/upper';
import { ease, mix, V } from './bellway';
import { hauls } from './chores';
import { draw, HANG, type Stand, Tread } from './carry';
import { menus, team } from './haul';
import { Soft } from './soft';
import type { Spot } from './where';
/** Softwater as it is played: he who has the rope of the felt roof, and the roof that goes up when somebody leans with him. The rule is in game/felt.ts, the roof itself in places/eighth.ts (`Softwater`), what his body does in chores.ts, the words in story/upper.ts. In a save: `st_roof` the day on which it went up with you. */
type P3 = THREE.Vector3; type Put = (q: Spot, r: number, label: string, fn: () => void, pri?: number) => void;
const F = FRAMES[7], Q = F.b.level + QUAY, STEP = 1 / 120, HER = 'stair.hask';
/** From the frame of the Eighth into the world, `y` over the quay. */ const at = (x: number, y: number, z: number): P3 => { const [a, b] = F.out(x, z); return V(a, Q + y, b); };
const dir = (a: number) => V(Math.sin(a), 0, Math.cos(a)), left = (a: number) => V(Math.cos(a), 0, -Math.sin(a)), wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), plain = (t: string) => t.replace(/[*]?~\S /g, '');
/** Behind both of them, on the side of the towels, low: from there one sees how far they lean, the rope up to the mast, and behind it the whole roof. As the roof goes up it goes a step back and looks up. */
export const EYE = { from: [-85.4, 1.4, -19.9], to: [-80.9, 1.9, -14.54], f: 56, end: { from: [-85.5, 0.85, -20.0], to: [-82.15, 2.9, -13.95], f: 65 }, ally: [-77.1, -12.7],
  /** and once from inside, low over the edge of the pool, against the light: past two heads up to the hole */ inside: { from: [-84.95, 0.56, -4.3], to: [-78, 3.95, 1], f: 80 } } as const;
/** In which order they look up: whoever sits nearest to the eye first. */ const UPS = [6, 14, 5, 15, 7, 10, 9, 8, 12, 13, 0, 1, 2, 3, 4];
export class Bathing {
  /** he, whenever one is near */ him: Actor | null = null; busy = false; /** what is being pulled, for the tools */ felt: Felt | null = null; step = ''; private me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }; private soft: Soft | null = null; private said = 0; private t = 0;
  constructor(private g: Game, private tales: Tales, private life: () => EighthLife | undefined) {}
  private get sound() { const b = this.g.au.bench; return (this.soft ??= b ? new Soft(b.c, b.out, b.noise) : null); }
  private say(t: string, sec = 1.4 + plain(t).length * 0.047) { this.g.ui.hush(true); this.g.ui.say(plain(t)); this.said = sec; } private hush() { this.said = 0; this.g.ui.say(''); this.g.ui.hush(false); }
  uses(put: Put) { const L = this.life(); if (!this.him?.rig || this.busy || !L || L.run.roof > 0.1 /* it is up */) return; const [x, z, yaw] = N.second, p = at(x, 0, z); put([p.x, p.z, yaw + F.ry, p.y], 2.3, W.use, () => this.tales.scene(() => this.roof()), 1); }
  tick(dt: number) {
    const L = this.life(), g = this.g, A = g.w.actors, p = g.pl.p, o = at(N.him[0], 0, N.him[1]), near = !!L && !g.w.ph.indoor && Math.hypot(p.x - o.x, p.z - o.z) < 105, h = g.w.hour, up = h >= N.hours[0] && h < N.hours[1]; this.t += dt; if (this.said > 0 && (this.said -= dt) <= 0) this.hush();
    if (!near || (!up && !this.busy)) { if (this.him && !this.busy) this.drop(); return; }
    if (!this.him) { const a = (this.him = A.extra(HER, PEOPLE.find(q => q.id === HER)!.look, o.x, o.y, o.z, F.ry)); a.sits = true; a.pose = 'haul'; a.pull = this.me; }
    /* the rope is where the roof has it (`Softwater.lean`), and he has the rope */ const a = this.him, run = L!.run, f = this.felt, k = run.lean, G = grip(k), size = a.rig?.root.scale.y || 1, q = hauls({ p: o, yaw: F.ry }, at(G[0], G[1] + 0.17, G[2]), k, this.t), b = f ? f.breath : 0; q.h += 0.014 * b; q.tilt -= 0.07 * b; q.nod = (q.nod ?? 0) - 0.05 * b; this.me.t += dt; this.me.as = draw(q, size); A.place(a, o.x, o.y, o.z, F.ry);
  }
  /** The two of them and the roof. */
  *roof(): Co {
    const g = this.g, w = g.w, I = g.inp, L = this.life(); if (!L || !this.him) return; const run = L.run, f = (this.felt = new Felt(!g.set.rhythm)), halt = menus(g), T = new Tread(), me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }, size = () => g.rig.root.scale.y || 1, body = g.pl.p.clone(), place = at(N.second[0], 0, N.second[1]), YAW = N.second[2] + F.ry;
    let last = w.time, acc = 0, yaw = g.pl.yaw, hold = 0, t = 0, up = 0, no = 0, idle = 0, told = 0, waited = false; const mark = (s: string) => { this.step = s; }, on = (u: number) => { const a = grip(run.lean), b = N.post; return at(mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)); };
    const ally = g.s.ally ? w.actors.by.get(g.s.ally) : undefined, stay = () => { if (!ally || ally.hide) return; const p = at(EYE.ally[0], 0, EYE.ally[1]), c = at(BATH.x, 0, BATH.z); ally.run = 0; w.actors.place(ally, p.x, p.y, p.z, Math.atan2(c.x - p.x, c.z - p.z)); };
    const clock = () => { g.stay = 0.3; stay(); if (halt()) { last = w.time; return 0; } const dt = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; return dt; };
    /** He behind him, with both hands on the line that goes to the post; `hold` 0 to 1 how much he has it. */
    const him = (dt: number) => {
      const d = place.clone().sub(body); d.y = 0; const m = d.length(), v = Math.min(2, m * 5); if (m > 1e-3) body.addScaledVector(d, Math.min(1, (v * dt) / m)); body.y += (w.ph.ground(body.x, body.z, Q + 0.4, 0.2).y - body.y) * (1 - Math.exp(-dt * 12)); yaw += wrap((m > 0.5 ? Math.atan2(d.x, d.z) : YAW) - yaw) * (1 - Math.exp(-dt * 9)); const k = f.me * hold, l = left(yaw), e = dir(yaw), hang = (s: number) => body.clone().addScaledVector(l, s * 0.22).addScaledVector(e, 0.1).add(V(0, 0.8 * size(), 0)), a = on(mix(0.5, 0.57, k)), b = on(mix(0.6, 0.67, k));
      const S: Stand = { p: body, yaw, h: mix(0.965, 0.885, k), tilt: mix(0.09, -0.4, k), nod: mix(0.02, 0.2, k) - 0.1 * up, by: mix(0.02, -0.2, k), twist: mix(0.1, -0.08, k) * hold, feet: T.step(dt, body.clone().addScaledVector(e, -0.02), yaw, 0.24, 0.17), hands: hold > 0.02 ? [hang(1).lerp(a, ease(hold)), hang(-1).lerp(b, ease(hold))] : [HANG(1), HANG(-1)] }; me.t += dt; me.as = draw(S, size()); g.rope = me; g.pl.place(body.x, body.y + 0.02, body.z, yaw); };
    const eye = (k: number, u = 0) => { const a = EYE, b = EYE.end, q = (i: 'from' | 'to') => at(mix(a[i][0], b[i][0], u), mix(a[i][1], b[i][1], u), mix(a[i][2], b[i][2], u)); g.cutCam = { p: q('from'), l: q('to'), f: mix(a.f, b.f, u), k }; };
    const heard = () => { const S = this.sound, p = this.him!; for (const e of f.said.splice(0)) { if (e === 'lean') { S?.play('lean', f.n || f.goal ? 1 : 0.6); S?.play('block', f.n || f.goal ? 0.5 : 0.3); } else if (e === 'both') { g.au.play('strain', body.x, body.y, body.z, 0.55); S?.play('block', 1); if (f.n === 1) S?.play('lid'); mark('pull ' + f.n); if (told < 9) { told = 9; this.hush(); } } else if (e === 'carried') { g.au.play('strain', p.x, p.y, p.z, 0.8); S?.play('block', 0.8); mark('carried'); } else if (e === 'waits') { mark('waits'); if (!waited) { waited = true; this.say(W.waits); } } else if (e === 'sinks') { mark('sinks'); if (!sunk) { sunk = true; told = 9; this.say(W.help(I.label('fwd')), 7); } } else if (e === 'hangs') { mark('hangs'); this.hush(); S?.play('lid', 0.7); } } if (f.phase === 'beat' && f.breath > 0.05 && !breathes) { breathes = true; S?.play('in', 0.9); } else if (f.breath < 0.02 || f.t < BEAT * 0.5) breathes = false; }; let breathes = false, /* it has come down again once: now it is said how one pulls */ sunk = false;
    try {
      this.busy = true; g.ui.letterbox(true); g.seated = false; run.bell = false; mark('take'); eye(2.6); let hands = false;
      yield () => {
        const dt = clock(); if (!dt) return false; t += dt; const there = body.distanceTo(place) < 0.12 && Math.abs(wrap(YAW - yaw)) < 0.25; hold += ((there ? 1 : 0) - hold) * (1 - Math.exp(-dt * 7)); if (there && !hands) { hands = true; g.au.play('cloth', body.x, body.y, body.z, 0.5); }
        const lean = hold > 0.6 && (I.down('fwd') || I.vy > 0.4); for (acc += dt; acc >= STEP; acc -= STEP) f.step(STEP, lean); heard(); run.roof = Math.max(f.x, f.goal ? 0 : run.roof > 0.06 ? run.roof - dt / 8 : 0); run.held = 1; run.lean = f.his; him(dt); eye(2.4, ease(f.x * 1.1));
        /* what he does is told while one looks at it; whoever leans has understood */ if (told < 2 && this.said <= 0 && t > 0.7 + told) { this.say(W.before[told]); told++; } idle = lean || f.n || f.goal ? 0 : idle + dt; if (idle > 16 && told < 9) { told = 9; this.say(W.help(I.label('fwd')), 7); }
        const back = (I.down('back') || I.vy < -0.7) && !lean; no = back ? no + dt : 0; return f.phase === 'done' || no > 0.4;
      };
      if (f.phase !== 'done') { mark('free'); run.held = 0; return; }
      // that is the picture: two seconds from outside, then from in there. They look up, one after the other, and nobody says anything for three seconds
      g.s.flags.st_roof ||= g.s.day; const t1 = t, IN = EYE.inside, CUT = 2.1, LINE = CUT + 3.1, BACK = LINE + 3.5; let line = false, breath = false; g.skip = false; yield () => { const dt = clock(); if (!dt) return false; t += dt; up += (1 - up) * (1 - Math.exp(-dt * 2)); const e = t - t1; run.roof = 1; run.held = 7; run.lean = mix(f.his, 0.62, ease(e / 1.2)); f.me = mix(0.95, 0.3, ease((e - 0.8) / 1.2)); him(dt); if (g.skip) return true; if (e < CUT || e > BACK) { eye(e < CUT ? 1.6 : 1e3, 1); run.dusk = 0; if (e > BACK) this.hush(); } else { const u = (e - CUT) / (BACK - CUT); run.dusk = 1; g.cutCam = { p: at(IN.from[0] + 0.25 * u, IN.from[1] + 0.12 * u, IN.from[2] + 0.15 * u), l: at(...IN.to), f: IN.f, k: 1e3 }; if (!L.folk.lifts) { mark('inside'); L.folk.lifts = id => { const n = UPS.indexOf(+id.slice(5) /* sw.in6 */); return ease((t - t1 - CUT - 0.5 - (n < 0 ? 9 : n) * 0.17) / 0.8); }; } if (!breath && e > CUT + 0.7) { breath = true; this.sound?.play('eighty'); } if (!line && e > LINE) { line = true; this.say(W.up, 3.4); mark('told'); } } return e > BACK + 0.7; };
      mark('free'); run.dusk = 0; L.folk.lifts = null; let e = 0; yield () => { const dt = clock(); if (!dt) return false; e += dt; hold += (0 - hold) * (1 - Math.exp(-dt * 8)); f.me *= Math.exp(-dt * 6); run.roof = 1; run.held = 7; him(dt); eye(1.6, 1); return e > 0.5; };
    } finally { team.busy = 0; this.busy = false; this.felt = null; this.hush(); run.bell = true; run.dusk = 0; L.folk.lifts = null; g.skip = false; g.rope = null; g.cutCam = null; g.camSnap = 0.9; g.ui.letterbox(false); g.yaw = yaw + Math.PI; g.pitch = -0.1; }
  }
  drop() { if (this.him) this.g.w.actors.drop(this.him); this.him = null; this.soft?.close(); this.soft = null; }
}
