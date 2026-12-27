import * as THREE from 'three';
import type { Pose } from '../../../models/people';
import type { Actor } from '../../../game/actors';
import type { Co, Game } from '../../../game/game';
import { sit, type Seat } from '../../../game/pass';
import { answer, give } from '../../../game/state';
import type { Side, Tales } from '../../../game/tales';
import { ASKS, BEATS, look, NOTES, overheard, passed, says, sights, type Beat, type Event, type SC } from '../story';
import { direct } from '../../../models/face';
import type { Sheet } from '../story/sheet';
import { CALLED } from '../story/wall';
import { type EighthLife, type EleventhLife, type FifthLife, type FirstLife, type FourthLife, type NinthLife, type SeventhLife, type SixthLife, type TenthLife, type TwelfthLife, water } from '../places';
import { PRINTER } from '../rooms/hosts';
import { barge, MOOR, path } from '../places/gullet';
import { B, F4, YARD } from '../places/plan';
import { idOf, spawns } from './cast';
import { haul, loopAt, team, UP } from './haul';
import { AHEAD, PARTS } from './course';
import { type Craft, lock, seen as view } from './lock';
import { Aboard } from './aboard';
import { Paper } from './paper';
import { ring } from './ring';
import { lily, POLE } from './lily';
import { Board } from './board';
import { dyeing, EDGE, Washing } from './dyeing';
import { morning } from './morning';
import { LOOKOUT, wall } from './wall';
import { PACE } from '../places/folk';
import { ENDS, ENDS10, ENDS11, ENDS12, ENDS6, ENDS7, ENDS9, STOPS, STOPS12, STOPS6, STOPS7, STOPS9 } from '../ends';
import { reading, type Say } from './voice';
import { Rinsing } from './rinse';
import { Bathing } from './bath';
import { Haggling } from './haggle';
import { Printing } from './block';
import { AtSix } from './six';
import { Softly } from './softly';
import { lay, stand } from './props';
import { Haying } from './hay';
import { Smallplay } from './small';
import { Greenplay } from './green';
import { HOUSES } from '../rooms';
import { quayDoors } from './doors';
import { AFTER, AHEAD_OF, bell, EYE, GATE, HATS, HEAR, LANE, LOOK, PASS, RINGS, SEAT, STAND, type Spot, inLock, LOCK } from './where';
/** The first chapter of the city as it is played: from the first step into the gorge to the wall in the Fourth. The words are in `story`, the places in `where.ts`; here is what the talks ask, what they do, and who stands where at which hour.
 * What has to be remembered lies in the flags of the save under `w_stair_…` (what the hands did) and `st_…` (what the talks know). Nothing is written half way: a haul that was left between two rests has only come as far as the last of them (`w_stair_haul`). */
export function side(g: Game, T: Tales): Side {
  const w = g.w, A = w.actors, f = () => g.s.flags as Record<string, number | string | undefined>, num = (k: string) => Number(f()[k] ?? 0), said = (id: string) => !!f()['t_st_' + id], way = (p: string) => answer(g.s, 'stair', p).way, ctx = () => g.ctx() as SC, h = () => w.hour, day = () => g.s.day;
  const near = (q: Spot, r: number, up = 2.6) => Math.hypot(g.pl.p.x - q[0], g.pl.p.z - q[1]) < r && Math.abs(g.pl.p.y - q[3]) < up, in4 = () => F4.into(g.pl.p.x, g.pl.p.z);
  const PAGE = new Set(['gullet', 'first', 'fourth', 'sixth', 'ninth', 'eleventh', 'kilnback', 'halfmountain', 'twelfth']), hers = () => !!f().taken;

  // ── where one is
  /** Along the whole bench, before the wall. */ const bench = () => { const [x, z] = in4(), d = -x - B.W; return d > 9 && d < 18 && z > 8 && z < 60 && Math.abs(g.pl.p.y - B.quay) < 2; };
  /** In the yard behind the ovens, or in its gate. */ const yard = () => { const [x, z] = in4(), d = -x - B.W; return d > YARD.d0 - 4 && d < YARD.d1 + 1 && z > YARD.z0 - 2 && z < YARD.z1 + 2 && Math.abs(g.pl.p.y - B.two) < 2; };
  const noon = () => h() >= 11.8 && h() < 13.2, two = () => h() >= 1.9 && h() < 5;

  // ── the day on which one is the gate
  const LOADS: [at: Spot, seen: string, label: string][] = [[STAND.ilo, 'gate_onions', 'Wave the onions in'], [LOOK.gate_chair, 'gate_chair', 'Wave the chair in'], [LOOK.gate_sheets, 'gate_sheets', 'Wave the sheets in']];
  const first = () => w.regions.place('stair', 'b1')?.life as FirstLife | undefined;
  const gate = () => !!f().st_gate && day() >= num('w_stair_gday'), up = (n: number) => [1, 2, 3].some(i => num('st_g' + i) === n), holding = () => gate() && !f().st_g3, theDay = () => gate() && day() === num('w_stair_gday');
  const IS: Record<string, () => boolean> = {
    nesu_out: () => g.w.hour >= PRINTER.hours[1] || g.w.hour < PRINTER.hours[0], hauled: () => !!f().w_stair_hauled, gate1: () => !!f().w_stair_gate1, low4: () => water.mark[4] === 0, rest_1: () => resting(1), rest_2: () => resting(2), left_rock: () => !!f().w_stair_left, veck_by: () => now.get('veck') === STAND.veckHut || (stride >= 0 && stride < AHEAD_OF.from + 14),
    noon: () => noon() && bench(), yard: () => two() && yard(), hats: () => num('w_stair_hats') === 31 && HATS.some(q => near(q, 7)), rings: () => RINGS.some(q => near(q, 5.4, 1.2)),
    rung: () => !!f().st_rung, morning: () => h() > 5.8 && h() < 10, eda_out: () => hay.out, gant_hinge: () => now.get('gant') === STAND.gant, low6: () => water.mark[6] === 0,
    gate_day: holding, gate_shut: () => !!f().st_g3 && (!way('first') || theDay()), gate_dark: () => theDay() && !!way('first') && h() >= 20.5 && near(GATE.peg, 26, 4),
  };

  // ── who stands where, and when
  type At = { at: Spot; pose?: Pose['mode'] } | null; /** Which part of the haul comes next; `between`: it has begun and is not over. */ const part = () => Math.min(UP - 1, num('w_stair_haul')), between = () => !IS.hauled() && part() > 0, light = () => h() > 5.8 && h() < 20.4, resting = (n: number) => between() && part() === n && light() && !team.course; /** Two days later another barge lies at the bottom, and there is something new to do: it is you who knocks. */ const another = () => IS.hauled() && day() >= num('w_stair_hday') + 2 && h() < 16.5;
  /** on the step, feet on the yard, each in a way of their own */ const STEP: Spot = [STAND.step[0] - Math.sin(STAND.step[2]) * 0.24, STAND.step[1] - Math.cos(STAND.step[2]) * 0.24, STAND.step[2], STAND.step[3] - 0.37], sat = (q: Spot): At => ({ at: q, pose: 'sit' });
  /** She only comes out when somebody has written what everybody knows. */ let out = false;
  /** What he has to say about the sheet he says on the way, out of Anka's hearing. */ const ahead = () => !!way('gullet') && way('gullet') !== 'read' && !said('veck_sheet') && !num('st_told');
  const WHO: Record<string, () => At> = {
    anka: () => (between() ? (IS.rest_2() ? { at: STAND.ankaRest } : null) /* in the first loop, but for the second rest */ : { at: IS.hauled() ? STAND.ankaHut : STAND.anka }), veck: () => ({ at: ahead() ? STAND.veckWay : IS.hauled() || between() ? STAND.veckHut : STAND.veck }),
    kip: () => (holding() ? null : { at: STAND.kip }),
    ilo: () => { if (Math.hypot(g.pl.p.x - STAND.ilo4[0], g.pl.p.z - STAND.ilo4[1]) < 110) return { at: way('fourth') === 'eight' && day() >= num('st_d_fourth') + 7 ? STAND.iloWet : STAND.ilo4 }; return up(1) ? null : { at: STAND.ilo }; },
    teel: () => (h() > 9.5 && h() < 17 ? { at: STAND.teel } : null),
    suri: () => (hers() && /* whoever was sold comes the night after the step was empty */ (num('st_door') !== 2 || (said('harrit_home') && day() > num('taken'))) && h() > 1 && h() < 5.2 ? sat(STEP) : null), harrit: () => (!hers() && num('st_door') !== 2 && h() > 1 && h() < 5.2 ? sat(STEP) : null),
    sela: () => ({ at: out ? STAND.selaOut : STAND.sela }),
    gant: () => (!said('gant_first') || (said('gant_rung') && h() > 6 && h() < 11) ? { at: STAND.gant, pose: 'kneel' } : IS.rung() && !said('gant_rung') ? { at: STAND.gantSleep, pose: 'sit' } : { at: STAND.gantUp }), imrae: () => (/* in the evening he sits in his office (rooms/hosts.ts), and then he is in bed */ h() >= 19.5 || h() < 5.5 ? null : { at: ((IS.rung() && day() > num('st_rung')) || way('twelfth') === 'seal') && !way('sixth') && said('imrae_first') && IS.morning() ? STAND.imraeWall : STAND.imrae }),
  };
  /** The stones there may lie a hand higher or lower than the plan says. */ const floor = (q: Spot) => { const y = q[3] < -100 ? q[3] : w.ph.ground(q[0], q[1], q[3] + 0.6, 0.6).y; return Math.abs(y - q[3]) < 0.7 ? y : q[3]; };
  const now = new Map<string, Spot | null>(); let peopleT = 0, inside = false;
  /** Whether somebody would be seen to come or go. */ const seen = (a: Actor, q: Spot | null) => { const p = g.pl.p, open = (x: number, y: number, z: number) => { const X = x - p.x, Z = z - p.z, L = Math.hypot(X, Z); return Math.abs(y - p.y) < 40 && L < 60 && (L < 6 || (X * -Math.sin(g.yaw) + Z * -Math.cos(g.yaw)) / L > 0.35); }; return (!a.hide && open(a.x, a.y, a.z)) || (!!q && open(q[0], q[3], q[1])); };
  /** Tan Ilo goes up to the Fourth, and people belong to the ground they live on: there he is a guest. */ const GUEST = 'stair/ilo4'; let guest = false; const upThere = () => { const q = STAND.ilo4, d = Math.hypot(g.pl.p.x - q[0], g.pl.p.z - q[1]), id = idOf('ilo'); if (guest && (d > 115 || !A.by.has(id))) { A.leave(GUEST); guest = false; } else if (!guest && d < 90 && !A.by.has(id) && w.regions.ready(q[0], q[1])) { guest = true; const s = spawns().find(p => p.id === id)!; for (const _ of A.join(GUEST, [{ ...s, at: [q[0], q[1], q[2], q[3]] }])) /* one body, at once */; } };
  /** How far up the towpath Veck has got, while he walks ahead; -1: he stands. Whoever speaks to him stops him. */ let stride = -1; const strides = () => { if (stride < 0) return; const a = A.by.get('stair.veck'); if (!a || !A.list.includes(a)) { stride = -1; return; } if (g.state === 'talk') { a.run = 0; return; } const q = path(stride, -0.8); if (Math.hypot(a.x - q.x, a.z - q.z) < 0.6) { if (stride >= AHEAD_OF.to) { stride = -1; a.run = 0; a.hx = a.x; a.hz = a.z; a.hy = a.y; a.hyaw = STAND.veckWay[2]; return; } stride = Math.min(AHEAD_OF.to, stride + 5); } a.tx = q.x; a.tz = q.z; a.run = 1.7; };
  /** Gant sits only when he sleeps: his eyes are shut then, the mouth breathes, and he turns to nobody until one speaks to him. In the hour of the bell it is done there (ring.ts). */ const doze = () => { const a = A.by.get('stair.gant'); if (!a || a.pose === 'haul') return; const z = a.pose === 'sit' && !(g.state === 'talk' && g.talkId === 'stair.gant'); a.aim = z ? { x: a.x + 4 * Math.sin(a.hyaw), z: a.z + 4 * Math.cos(a.hyaw) } : null; if (a.rig) a.rig.face.fix = z ? [21, 0.3 + 0.12 * Math.sin(w.time * 1.25)] : undefined; };
  /** Puts everybody where they belong at this hour. `cut`: the picture is dark, so it may be done at once. */
  const people = (cut = false) => { upThere(); for (const id in WHO) { const a = A.by.get(idOf(id)); if (!a || !A.list.includes(a)) { now.delete(id); continue; } const q = WHO[id](), at = q?.at ?? null, was = now.get(id); if (was === at && a.hide === !at) continue; if (!cut && id === 'veck' && at === STAND.veckWay && was === STAND.veckHut) { /* he goes there on his own feet */ now.set(id, at); stride = AHEAD_OF.from; continue; } if (!cut && now.has(id) && seen(a, at)) continue; if (at && !w.regions.ready(at[0], at[1])) continue; now.set(id, at); if (id === 'veck') { stride = -1; a.run = 0; } a.hide = !at; a.pose = q?.pose ?? 'idle'; if (at) A.place(a, at[0], floor(at), at[1], at[2]); else if (a.rig) a.rig.root.visible = false; } };
  /** The three at the gate, and the barge in the gorge. A place that has just come knows nothing yet. */
  let low = false; const LOW = loopAt(0); let moored: unknown = null, below: unknown = null; const things = () => { const b = w.regions.place('stair', 'gullet'), a = w.regions.place('stair', 'b1'); if (another() !== low && team.busy <= 0 && (b !== moored || low || Math.hypot(g.pl.p.x - LOW[0], g.pl.p.z - LOW[1]) > 60) /* nobody sees it come */) { low = another(); moored = null; } if (b !== moored) { moored = b; if (b) barge.to(IS.hauled() && !another() ? MOOR[2] : PARTS[IS.hauled() ? 0 : part()].from); } if (a !== below) { below = a; first()?.run.put([up(1), up(2), up(3)]); } const late = (n: number) => !!way('first') && day() >= num('st_d_first') + n, two = num('st_g2') === 2; stand('row', late(2) && num('st_g1') === 2); stand('one', late(4) && !two && num('st_g1') !== 2); stand('two', late(4) && two); };
  /** The water of the city and everything on it goes on, all in one moment: only while the picture is dark. */ const fast = (till: () => boolean, most = 400) => { const c = w.regions.place('stair', 'city')?.life, a = first(); for (let i = 0; i < most * 10 && !till(); i++) { c?.step?.(0.1, g.pl.p); a?.step?.(0.1, g.pl.p); } };
  /** The boat without a lamp: how far up the lock it is, and where it is going. */ let dark: { z: number; to: number } | null = null;
  const boat = (dt: number) => { if (!dark && IS.gate_dark() && !f().st_boat && first()) dark = { z: LANE.wait, to: LANE.wait }; if (!dark) return; const d = dark.to - dark.z; dark.z += Math.sign(d) * Math.min(Math.abs(d), (2.4 + 2 * towed) * dt); if ((dark.to === LANE.wait && !IS.gate_dark() && g.state === 'play') || dark.z <= LANE.gone) { dark = null; lay(null); return; } lay(inLock(LOCK.mid + drift[0], dark.z, dark.z > 75.5 ? water.level(0) : dark.z > 45.5 ? water.chamber(1).y : water.level(1))); };

  // ── what is heard and shown
  const line = (e: Event, i = 0) => { const l = overheard(ctx(), e)[i]; return l ? (l.who === 'you' ? l.text : `"${l.text}"`) : ''; }, hear = (e: Event, sec = 7) => { f()['w_stair_e_' + e] = 1; g.ui.hint(line(e), sec); }, once = (e: Event) => { if (!f()['w_stair_e_' + e]) hear(e); };
  let list: Beat[] = [], listT = 0; const fresh = () => { listT = newsT = 0; };
  /** There are five hats and three rings, and one looks from wherever one stands. */ const nearest = (l: Spot[]) => l.reduce((a, q) => (Math.hypot(q[0] - g.pl.p.x, q[1] - g.pl.p.z) < Math.hypot(a[0] - g.pl.p.x, a[1] - g.pl.p.z) ? q : a));
  const spot = (b: Beat): [number, number, number?] | undefined => { const q = b.id === 'hats' ? nearest(HATS) : b.id === 'rings' ? nearest(RINGS) : LOOK[b.id]; return q ? [q[0], q[1], q[3]] : b.at; };
  /** Looks at one thing: a talk with nobody. */ const watch = (b: Beat, then?: () => void) => { if (b.id === 'noon' || b.id === 'shut' || b.id === 'asks') f().w_stair_noon = day(); T.watch('stair', b.id, spot(b), look(b), () => { fresh(); then?.(); }); };
  /** They wait there by day until they have been let up. */ let aboard: Aboard | null = null; const riding = (dt: number) => { const L = first(); if (L) aboard ??= new Aboard(g); aboard?.tick(dt, L, b => !up(b + 1) && (h() > 5.8 && h() < 21 || team.busy > 0)); /* he goes up with his onions, and is back on the wall if they are left */ const with_ = L && (team.lock as { who?: unknown } | null)?.who === 0, a = A.by.get('stair.ilo'); if (with_ && a && A.list.includes(a)) { aboard!.ride(a, L!); if (!rides) { rides = true; now.delete('ilo'); } } else if (rides) { rides = false; people(true); } }; let rides = false;
  let aside: Actor | null = null;
  /** Down among the others, beside your loop: seen from low down, over your shoulder, so that the back in front is there as well. */ const MY = PARTS[1].from + AHEAD, low3 = (s: number, off: number, up: number) => { const q = path(s, off); return new THREE.Vector3(q.x, q.y + up, q.z); }, sitDown = (b: Beat) => { const q = path(MY - 0.1, -0.85); g.pl.place(q.x, q.y + 0.02, q.z, q.ry - 0.9); g.seated = true; /* whoever walks along would stand in front of the picture */ aside = (g.s.ally && A.by.get(g.s.ally)) || null; if (aside) aside.hide = true; T.watch('stair', b.id, undefined, look(b), () => { g.camSnap = 0; g.yaw = q.ry + Math.PI; g.pitch = -0.08; fresh(); }); };
  /** A scene that begins by itself, because one is already sitting there. */ const begins = (...ids: string[]) => { const b = sights(ctx()).find(q => ids.includes(q.id)); if (b) watch(b); };
  /** What only happens once the talk is over. */ const after = (co: () => Co) => T.then(co);
  /** Hours go by in the dark. */ const hours = function* (n: number, also?: () => void): Co { const t = h() + n; yield* T.until(t % 24, () => { also?.(); people(true); things(); }); };

  /** What is seen in passing stands under the picture, line after line, and nobody has to stop for it. */ let under: string[] = [], underT = 0; const pass = (dt: number) => { if ((underT -= dt) > 0 || !under.length) return; const l = under.shift()!, sec = 2 + l.length / 19; g.ui.hint(l, sec); underT = sec; };
  const passes = () => { if (under.length || underT > 0) return; for (const id in PASS) if (near(PASS[id], 8, 5)) { const b = passed(ctx()).find(q => q.id === id); if (!b) continue; for (const y of look(b)(ctx())) if (typeof y === 'string') under.push(direct(y.replace(/^\*/, '')).text); underT = 0; } };
  /** Every noon the wall asks, whether somebody has sat down or not. Only not when whoever asked is asleep, or when the bench has become kind. */ const asks = () => { const d = day(); if (num('w_stair_noon') === d || h() < 12 || h() > 12.4 || !near(SEAT.bench, 26, 4)) return; const c = ctx(); f().w_stair_noon = d; if (said('asks') || (way('fourth') === 'eight' && d >= num('st_d_fourth') + 7)) return; const [q, a] = CALLED(c); under.push(q, a.replace(/,"$/, '."')); underT = 0; };
  /** In how many days there is something new for whoever comes to the wall every noon. 0: today, or nothing within a week. */ const news = () => { const HERE = new Set(['you', 'teel', 'ilo', 'sela']), keep = day(), at = (d: number) => { g.s.day = keep + d; const c = ctx(), is = c.is; c.is = q => ((q as string) === 'noon' || (q as string) === 'yard' ? true : is(q)); const l = BEATS.filter(b => HERE.has(b.who) && !b.pass && !f()['t_st_' + b.id] && b.when(c)).map(b => b.id); g.s.day = keep; return l; }, had = new Set(at(0)); if (h() < 11.8 && ['noon', 'shut', 'asks'].some(q => had.has(q))) return 0; for (let d = 1; d <= 7; d++) if (at(d).some(q => !had.has(q))) return d; return 0; };

  // ── the haul, the lock
  /** Overheard in the middle of work. On foot it goes where such things always stand. */ const over: Say = (e, i) => { const l = line(e, i), sec = l ? reading(l) : 0; if (l) { if (g.state === 'play') g.ui.hint(l, sec); else g.ui.say(l); } return sec; };
  const hauling = function* (): Co {
    const again = IS.hauled(), from = part(), n = yield* haul(g, { say: over, part: again ? 0 : from, again, dark: n => { f().w_stair_left = 0; if (n) f().w_stair_haul = n; people(true); } }); if (n < UP) { /* whoever did not come back to the rock */ if (n === from) f().w_stair_left = 1; f().w_stair_haul = n; people(true); things(); const a = g.s.ally && A.by.get(g.s.ally); if (a) beside(a); fresh(); return; }
    yield* g.cut(() => { f().w_stair_hauled = 1; f().w_stair_haul = UP; f().w_stair_hday = day(); const t = h() + 5; if (t >= 24) g.s.day++; w.hour = t % 24; g.cutCam = null; g.camSnap = 0; g.ui.letterbox(false); g.pl.place(AFTER[0], AFTER[3] + 0.05, AFTER[1], AFTER[2]); g.yaw = AFTER[2] + Math.PI; g.pitch = -0.08; barge.to(MOOR[2]); people(true); const a = g.s.ally && A.by.get(g.s.ally); if (a) beside(a); }, '#1d1820'); };
  /** Whoever walks along is set down beside the player: on the path there is no room behind. */ const beside = (a: Actor) => { const p = g.pl.p, s = Math.sin(g.pl.yaw + 2.2) * 1.6, c = Math.cos(g.pl.yaw + 2.2) * 1.6; a.hide = false; a.run = 0; A.place(a, p.x + s, w.ph.ground(p.x + s, p.z + c, p.y + 0.6, 0.8).y, p.z + c, g.pl.yaw); };
  /** The boat without a lamp, for whoever stands at the pegs. */ const night: Craft = { spot: () => [LOCK.mid + drift[0], dark?.z ?? LANE.gone, 0], come: () => { if (dark) dark.to = LANE.in; }, inside: () => dark?.z === LANE.in, leave: () => { if (dark) dark.to = LANE.gone; }, tow: k => { towed = k; }, sway: (x, roll) => { drift = [x, roll]; }, cleat: [-1, 0.5, 1.4] }; let drift: [number, number] = [0, 0], towed = 0;
  const opening = (who: number | 'boat' | null) => lock(g, first()!, { who, on: fast, open: !f().st_g1, say: over, dark: night });
  const letUp = (n: number) => T.scene(function* () { if (!(yield* opening(n - 1))) return fresh(); const k = [1, 2, 3].find(i => !f()['st_g' + i])!; yield* hours(k === 3 ? Math.max(1, 18.4 - h()) : 3.2, () => { f()['st_g' + k] = n; /* whoever takes days for it: the night of the gate is the one after the last of them */ if (k === 3) f().w_stair_gday = day(); fast(() => false, 90); }); fresh(); });

  /** One hour is yours. Whoever puts the bucket down keeps what is in the lip, and may come back. */ const ringing = function* (): Co { /* at another time of the day one sits up there with him until it is a quarter to */ if (h() < 15.2 || h() > 16.2) yield* sit(g, { to: 15.7, at: seat(SEAT.belfry, 9), stay: true, also: () => { people(true); things(); } }); let late = h() > 16.2; const r = yield* ring(g, { done: num('st_buckets'), clear: !!way('ninth') && !/^seal$|w/.test(way('ninth')!) /* a line painted over changes no water */, keep: n => { f().st_buckets = n; }, dark: () => { if (late) { late = false; g.s.day++; } people(true); things(); } }); if (r) { f().st_rung = day(); f().st_late = r.late; f().st_buckets = 0; now.delete('gant'); people(true); begin = () => g.talk(idOf('gant')); } fresh(); };

  /** The board on the Lily: once in an afternoon, three moves. It lies in the save as it was left (`st_board`), with the moves of a game that was broken off (`st_moves`, on `st_moveday`). */ const lilyRun = () => (w.regions.place('stair', 'b6')?.life as SixthLife | undefined)?.run; let laid: unknown = null;
  const board = () => { const R = lilyRun(); if (R === laid) return; laid = R ?? null; if (R && f().st_board) Board.read(R.pieces, f().st_board); };
  const playing = function* (): Co { const d = day(); if (num('st_moveday') !== d) f().st_moves = 0; const all = yield* lily(g, { run: lilyRun, word: f().st_board, moves: num('st_moves'), keep: (word, n) => { f().st_board = word; f().st_moves = n; f().st_moveday = day(); }, dark: () => { people(true); things(); } }); if (all) f().st_boardday = day(); fresh(); };

  /** Four blues, once a day and by daylight. What one has dyed hangs on the line until the next evening (`st_blues`, `st_blueday`). When the bell has struck late the dyers sing too slowly for some days, and every cloth is a shade too dark. */ const washing = new Washing(g), dyers = () => (w.regions.place('stair', 'b5')?.life as FifthLife | undefined)?.run, late = () => (num('st_late') > 0 && day() - num('st_rung') < 4 ? 1.25 : 1);
  const hangs = () => { const on = !!f().st_blues && day() - num('st_blueday') < 2 && !!dyers(); if (on) washing.show(String(f().st_blues)); else washing.drop(); };
  const blueing = function* (): Co { yield* dyeing(g, { run: dyers, slow: late(), line: washing, keep: word => { f().st_blues = word; f().st_blueday = day(); }, dark: () => { people(true); things(); } }); fresh(); };

  /** The Watch waits for the Hour Bell, and it rings again on a morning after the wall has got its page: in the city one is there, in the delta one only hears of it afterwards. */ let dawns = false, calm = 0; const dawning = (dt: number) => {
    if (f().st_beam || !way('fourth') || h() < 5.9) return; const d = day() - num('st_d_fourth'), far = g.pl.p.z > -640; if (!((d >= 1 && h() < 11) || (d >= 2 && h() < 19))) return; if (far) { f().st_beam = day(); f().st_beamfar = 1; fresh(); return; }
    if (g.pl.p.y < -100 || g.pl.mode !== 'ground' || g.fight || begin || under.length || team.busy > 0) { calm = 0; return; } if ((calm += dt) < 1.5) return; calm = 0; dawns = true; T.scene(() => morning(g, { gate: () => (w.regions.place('stair', 'b4')?.life as FourthLife | undefined)?.run.five, done: () => { f().st_beam = day(); dawns = false; wide(); fresh(); } }));
  };

  /** The end of the chapter: whoever comes to the middle of the upper wall by day, after the page of the Sixth, looks up what is left of the city. */ const looking = () => T.scene(() => wall(g, { done: () => { f().st_wall6 ||= day(); fresh(); } })), ends = () => !!f().st_beam && !!way('sixth') && light() && g.pl.mode === 'ground' && !g.fight;
  /** After a bell that struck late the city is late for a day, and hurries: everybody comes later, and walks faster (places/folk.ts). */ const hurry = () => { const n = num('st_late'), on = n > 0 && (day() - num('st_rung')) * 24 + h() < 44; PACE.late = on ? Math.min(1, 0.4 + 0.1 * n) : 0; PACE.now = on ? 1.35 : 1; };

  /** Whether the beam is down, and with it how far the land goes. */ const wide = () => { if (dawns) return; const on = !!f().st_beam; /* the way into the Haggle is open once one has seen from the wall what is left; that to Softwater and Paperwater once the bridge is down */ const on7 = on && !!f().st_wall6, on9 = on7 && num('st_coin') > 8; /* the school of the Tenth: from the moment one has seen the lamp go out in the office of the Sixth (six.ts), also in a game that was put away then */ if (f().st_wall9 && !f().st_open10) (f() as Record<string, number>).st_open10 = 1; const on10 = on && !!f().st_open10; w.regions.reach('stair', on10 && f().st_pole ? ENDS12 : on10 ? (f().st_ten ? ENDS11 : ENDS10) : on9 ? ENDS9 : on7 ? ENDS7 : on ? ENDS6 : ENDS, on10 && f().st_pole ? STOPS12 : on10 ? STOPS7 : on9 ? STOPS9 : on7 ? STOPS7 : on ? STOPS6 : STOPS); const q = (w.regions.place('stair', 'b4')?.life as FourthLife | undefined)?.run.five; if (q && q.open !== +on) q.open = q.now = +on; };

  const paper = new Paper(g);

  /** The bed of the Fifth at low water, and the red under it: all of it in rinse.ts. */ const rinsing = new Rinsing(g, T, { place: () => w.regions.place('stair', 'b5')?.life as FifthLife | undefined, fresh });

  /** The one coin of the Seventh. */ const haggling = new Haggling(g, T, () => w.regions.place('stair', 'b7')?.life as SeventhLife | undefined);

  /** The way up through the gate tower, shoes of felt, the tub, and the ears. */ const eighth = () => w.regions.place('stair', 'b8')?.life as EighthLife | undefined, ninth = () => w.regions.place('stair', 'b9')?.life as NinthLife | undefined, seventh = () => w.regions.place('stair', 'b7')?.life as SeventhLife | undefined, softly = new Softly(g, T, { seventh, eighth, ninth, beside: a => beside(a), under: l => { under.push(...l); underT = 0; }, fresh });

  /** The end of it: at six on the upper wall. */ const six = new AtSix(g, T, { ninth, folk: () => ['b5', 'b6', 'b7', 'b8', 'b9', 'b10'].map(id => (w.regions.place('stair', id)?.life as { folk?: { still: boolean } } | undefined)?.folk).filter((q): q is { still: boolean } => !!q), after: l => { under.push(...l.map(t => direct(t.replace(/^\*/, '')).text)); underT = 2.4; } });
  /** Hask at the rope of the felt roof, and the block at Nesu's. */ const bathing = new Bathing(g, T, eighth, ctx), printing = new Printing(g, T, ctx);
  /** The rick, the ladle and the hole of the Twelfth. */ const hay = new Haying(g, T, () => w.regions.place('stair', 'b12')?.life as TwelfthLife | undefined, ctx, () => fresh());
  /** The twelve tubs of the Tenth. */ const small = new Smallplay(g, T, () => w.regions.place('stair', 'b10')?.life as TenthLife | undefined, () => w.regions.place('stair', 'b9')?.life as NinthLife | undefined, () => w.regions.place('stair', 'b11')?.life as EleventhLife | undefined);
  /** The gardens of the Eleventh. */ const green = new Greenplay(g, T, () => w.regions.place('stair', 'b11')?.life as EleventhLife | undefined, ctx, fresh);

  // ── sitting
  const seat = (q: Spot, r: number): Seat => ({ x: q[0], z: q[1], y: q[3], yaw: q[2], r }), rest = (q: Spot, to: number, o: { days?: number; also?: () => void; then?: () => void; /** how far off one sees oneself */ r?: number } = {}) => { T.scene(() => sit(g, { to, at: seat(q, o.r ?? 2.4), days: o.days, also: () => { out = false; o.also?.(); people(true); things(); fresh(); } })); begin = o.then ?? null; }; let begin: (() => void) | null = null;
  let days = 0, newsT = 0;
  type Use = { x: number; y: number; z: number; r: number; label: string; fn: () => void; pri?: number };
  const uses = (U: Use[]) => {
    team.uses(U); if (team.busy > 0) return; if (w.time > listT) { listT = w.time + 0.2; list = sights(ctx()); } const p = g.pl.p, put = (q: Spot, r: number, label: string, fn: () => void, pri = 0) => { if (Math.hypot(q[0] - p.x, q[1] - p.z) < r) U.push({ x: q[0], y: q[3], z: q[1], r, label, fn, pri }); };
    if (small.laden) { small.uses(put); return; } if (green.laden) { green.uses(put); return; } if (hay.laden) { hay.uses(put); return; }
    for (const b of list) { const q = spot(b); if (!q || Math.hypot(q[0] - p.x, q[1] - p.z) > 3.6) continue; U.push({ x: q[0], z: q[1], y: q[2] ?? w.ph.ground(q[0], q[1], p.y + 1).y, /* what can be done again and again gives way to what is new, and to a seat beside it */ r: b.id === 'rest_one' ? 1.7 : b.again === 'always' ? 2.6 : 3.4, label: b.label!, fn: () => (b.id === 'rest_one' ? sitDown(b) : watch(b)), pri: b.now ? 3 : b.id === 'rest_one' ? 2 /* the loop lies beside it: whichever one looks at */ : b.again === 'always' ? 0 : 1 }); }
    // the rope, between two parts of the haul
    if (between()) { const l = loopAt(part()), /* as long as somebody there has something new to say one has to step up to the loop */ r = said(part() === 1 ? 'rest_one' : f().w_stair_left ? 'rest_left' : 'rest_two') ? 2.6 : 1.4; if (light()) put(l, r, 'Put your arm through the loop', () => T.scene(hauling), 2); else put(l, 2.6, 'Lie down in the hut until it gets light', () => rest(SEAT.hut, 6.3), 2); if (h() > 17.5 || h() < 5) put(SEAT.hut, 2.6, 'Sleep here until it gets light', () => rest(SEAT.hut, 6.3), 1); }
    if (low && light()) put(LOW, 2.6, 'Another barge. Take your loop, and the stick', () => T.scene(hauling), 1);
    if (said('gant_try') && !IS.rung()) put(bell(1.0, 0, 0), 2, 'Take the rope', () => T.scene(ringing), 2);
    /* on the edge over the river, until he goes down to his hinge */ if (said('gant_rung') && (h() > 15 || h() < 5.6)) put(SEAT.belfry, 2.2, 'Stay until it gets light', () => rest(SEAT.belfry, 6.2, { r: 9 }));
    if (f().st_beam && num('st_boardday') !== day()) put([POLE.x, POLE.z, 0, g.pl.p.y], 2.2, 'Take the pole', () => T.scene(playing), 1);
    if (f().st_beam && light() && dyers() && !(f().st_blues && num('st_blueday') === day())) put([EDGE.x, EDGE.z, 0, EDGE.y], 1.9, 'Lower a cloth into the pool', () => T.scene(blueing), 1);
    if (ends()) put(LOOKOUT, 2.4, 'Look up the river', looking);
    // the gate of the First
    if (first()) { if (f().st_windle && !IS.gate1()) put(GATE.peg, 2.4, 'Put the windle on the peg', () => T.scene(function* () { if (yield* opening(null)) f().w_stair_gate1 = 1; fresh(); }), 1);
    if (holding()) for (const n of [1, 2, 3]) { const [at, id, label] = LOADS[n - 1]; if (!up(n) && said(id)) put(at, 2.4, label, () => letUp(n), 2); }
    if (theDay() && f().st_g3 && way('first')) { if (h() < 20.5 && h() > 12) put(SEAT.gate, 2.4, 'Sit here until it is dark', () => rest(SEAT.gate, 21)); else if (IS.gate_dark()) { if (said('gate_boat') && !f().st_boat) put(GATE.peg, 2.6, 'Open the gate', () => T.scene(function* () { if (!(yield* opening('boat'))) return; f().st_boat = 1; begin = () => begins('gate_through'); }), 2); put(SEAT.gate, 2.4, said('gate_boat') && !f().st_boat ? 'Leave it shut, and sit here until it gets light' : 'Sit here until it gets light', () => rest(SEAT.gate, 6.2)); } } }
    rinsing.uses(put); haggling.uses(put); softly.uses(put); bathing.uses(put); printing.uses(put); six.uses(put); small.uses(put); green.uses(put); hay.uses(put);
    // the bench and the yard
    if (bench()) { if (w.time > newsT) { newsT = w.time + 1; days = news(); } const until = (label: string, days?: number) => put(SEAT.bench, 2.2, label, () => rest(SEAT.bench, 11.95, { days, then: () => begins('noon', 'shut', 'asks', 'eight') })); if (days > 1) until('Come back here every noon', days); else if (!noon()) until('Sit in the sun until noon'); else if (days) until('Come back here at noon tomorrow', 1); if (said('noon') && !two()) put(SEAT.late, 2.2, 'Sit here until the bell says two', () => rest(SEAT.late, 1.95)); }
    if (yard() && (h() < 5.6 || h() > 22)) put(SEAT.yard, 1.6, 'Sit here until it gets light', () => rest(SEAT.yard, 6));
  };

  const told = (what: string) => {
    const [deed, page, word] = what.split(':');
    if (deed === 'settle') { give(g.s, 'stair', page, word); fresh(); if (page === 'fourth' && word !== 'eight' && A.by.get('stair.sela')) { out = true; const a = A.by.get('stair.sela')!, q = STAND.selaOut; if (w.regions.ready(q[0], q[1])) { a.hide = false; A.place(a, q[0], q[3], q[1], q[2]); now.set('sela', q); } } }
    if (deed === 'hang') after(() => printing.hang()); if (deed === 'block') after(() => printing.play()); if (deed === 'give_loop') after(hauling); if (deed === 'ring_one') after(ringing);
    if (deed === 'gate_day') { const late = h() > 9.5; f().w_stair_gday = late ? day() + 1 : day(); after(function* () { yield* T.until(late || h() < 7 ? 7 : h() + 0.1, () => { people(true); things(); fresh(); }); }); }
    if (deed === 'sold') f().taken = day();
  };

  /* the kitchen of the First and the kettle maker's of the Third (rooms/) */ const shut = g.homes?.invite(HOUSES);
  /* and all the others, at which one can knock */ const Q = quayDoors(HOUSES.map(h => [h.at[0], h.at[2]])), quiet = g.homes?.doors.invite(Q.list, Q.words);
  /* the tools look at the rope through this (tools/haul/film.mjs) */ return Object.assign<Side, { rope: unknown; rinse: Rinsing; haggle: Haggling; bath: Bathing; block: Printing; softly: Softly; six: AtSix; small: Smallplay; green: Greenplay; hay: Haying }>({
    close: () => { shut?.(); quiet?.(); washing.drop(); rinsing.drop(); haggling.drop(); softly.drop(); bathing.drop(); printing.drop(); six.drop(); small.drop(); green.drop(); hay.drop(); }, is: {}, act: {}, asks: q => (q in ASKS ? IS[q]?.() ?? false : undefined), told, uses,
    give(c) { const was = c.page; c.page = p => (PAGE.has(p) ? (answer(g.s, 'stair', p).way || undefined) as ReturnType<typeof was> : was(p)); },
    shot: b => rinsing.shot(b) ?? (b === 'gate_chair' ? view(EYE.chair, 34) : b === 'gate_sheets' ? view(EYE.sheets, 34) : b === 'gate_boat' ? view(EYE.boat, 40) : b === 'rest_one' ? { p: low3(MY - 1.75, 0.35, 1.05) /* before the one who stands behind you */, l: low3(MY + 2.4, -0.7, 0.75), f: 46 } : null),
    shows(what, read) { const s = what as Sheet; if (!s.sheet) return false; if (s.paint) { paper.paint(s, read as (a: number[]) => void); return true; } paper.show(s); read(); return true; },
    notes: () => { const c = ctx(), any = (...ids: string[]) => ids.some(said), K: Record<string, () => boolean> = { bell: () => !!f().st_beam && (!f().st_beamfar || any('beam_anka', 'beam_veck', 'gant_first')), wall: () => !!f().w_stair_e_bench || any('noon', 'sela_first'), rope: () => !!f().w_stair_e_gorge_in || any('anka_size'), water: () => any('kip_first'), top: () => any('eda_first', 'sink'), tile: () => any('q_tile', 'tile'), stone: () => any('q_stone', 'ledger'), block: () => any('q_word', 'lowen_first'), night: () => Object.keys(f()).some(k => k.startsWith('t_st_five_')), table: () => any('sela_buns', 'table'), roof: () => !!f().st_roof, pull: () => !!f().st_table }; return [...NOTES.filter(n => K[n.id]?.()).map(n => ({ title: n.title, text: n.line(c), done: n.id === 'wall' && any('asks') })), ...rinsing.notes(), ...small.notes(), ...green.notes(), ...hay.notes()]; },
    mum: id => (id === 'stair.eda' && hay.deaf) || id === 'suri' || id === 'harrit' || (id === 'teel' && !says(ctx(), 'teel')) || (id === 'stair.sela' && out) || (id === 'stair.ilo' && ((holding() && said('gate_onions')) || (guest && !BEATS.some(b => b.who === 'ilo' && b.now && !said(b.id) && b.when(ctx()))))),
    tick(dt) {
      if (aside && g.state !== 'talk') { beside(aside); aside = null; } strides(); doze(); riding(dt); paper.tick(dt); team.tick(g, dt, IS.hauled() ? (low ? 0 : null) : part(), light());
      if (begin && g.state === 'play') { const b = begin; begin = null; b(); }
      boat(dt); washing.tick(dt); rinsing.tick(dt); haggling.tick(dt); softly.tick(dt); bathing.tick(dt); printing.tick(dt); six.tick(dt); small.tick(dt); green.tick(dt); hay.tick(dt); if (g.state === 'play') pass(dt);
      if ((peopleT -= dt) > 0) return; peopleT = 0.3; wide(); board(); hangs(); things(); /* through a door it is dark for a moment, and whoever has to be on the other side of it gets there */ const room = g.pl.p.y < -100, door = room !== inside; inside = room; if (out && g.state === 'play' && (door || !bench())) out = false; if (g.state === 'play' || g.state === 'menu') people(!now.size || door); if (g.state !== 'play') return;
      HATS.forEach((q, i) => { if (near(q, 9)) f().w_stair_hats = num('w_stair_hats') | (1 << i); });
      passes(); asks(); dawning(0.3); hurry(); if (!f().st_wall6 && ends() && !begin && near(LOOKOUT, 8, 3)) looking();
      if (said('gate_boat') && !f().st_boat && !theDay()) f().st_boat = 2;
      if (!said('anka_size') && !IS.hauled()) { if (near(STAND.anka, 170, 60)) once('gorge_in'); if (f().w_stair_e_gorge_in && near(STAND.anka, 75, 40)) once('gorge_near'); } if (near(HEAR.bench, 14, 6)) once('bench');
    },
    reset() { if (aside) aside.hide = false; aside = null; aboard?.drop(); aboard = null; team.reset(g); paper.away(); under = []; now.clear(); stride = -1; out = false; begin = null; dark = null; if (guest) A.leave(GUEST); guest = false; lay(null); moored = below = null; laid = null; washing.drop(); rinsing.reset(); haggling.reset(); softly.drop(); six.drop(); bathing.drop(); printing.drop(); small.reset(); green.reset(); hay.reset(); peopleT = 0; fresh(); wide(); hurry(); }, peek: () => ({ now: [...now].map(([k, q]) => [k, !!q]), list: sights(ctx()).map(b => b.id), hour: h(), day: day() }),
  }, { rope: team, rinse: rinsing, haggle: haggling, bath: bathing, block: printing, softly, six, small, green, hay });
}
