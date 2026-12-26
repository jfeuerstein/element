// "The Twenty-First Stone": a boy who measures the square with himself, a row of chalk crosses, his map, and a pebble on top of the cranes.
import * as THREE from 'three';
import { clamp, damp, wrapAngle } from '../../core/math';
import { INKSTONES } from '../../data/story';
import { BO_MAPS, TALES } from '../../data/tales';
import { animBeast, beast } from '../../models/animals';
import { MATS } from '../../models/kit';
import type { Co, Game } from '../game';
import { sit } from '../pass';
import type { Seat } from '../pass';
import { boMap } from './bomap';
import type { BoMap } from './bomap';
import { eyes, putter } from './put';
import type { Shot, Side, Tales } from './index';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), S = Math.sin, C = Math.cos;
const AT = TALES.find(t => t.id === 'stone')!.places, WELL = AT.well, /** beside the counter, where the pavement is free */ TEA = AT.tea, TOP = AT.crane_top as [number, number, number], FOOT = AT.crane_foot;
/** The ink stone that lies up there. */ const STONE = INKSTONES.findIndex(([x, z]) => Math.hypot(x - TOP[0], z - TOP[1]) < 3);
/** The crane with the ladder that he climbs: the western one of the two (places.ts), its foot at the height of the ground between them. */ const CRANE = { x: -84 - 4 * C(0.2), z: 366 + 4 * S(0.2) };
/** One Bo. */ const BO = 1.2; /** From the tea to where he stands by the well: ten of them. */ const LONG = Math.hypot(WELL[0] - TEA[0], WELL[1] - TEA[1]), DX = (WELL[0] - TEA[0]) / LONG, DZ = (WELL[1] - TEA[1]) / LONG, EAST = Math.atan2(DX, DZ);
/** A line that he lies along: where it begins, and which way. */ interface Way { x: number; z: number; dx: number; dz: number; yaw: number; l: number }
const along = (a: readonly [number, number, number?], b: readonly [number, number, number?]): Way => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; return { x: a[0], z: a[1], dx, dz, yaw: Math.atan2(dx, dz), l }; };
/** What he measures by himself: from the tea across the lawn and on towards the boat. There, on the open pavement, everybody passes who comes up from the ship, and no stall stands before him. */ const ROW = along([-102.4, 331], [-90.4, 334.2]), COUNT = along(TEA, WELL);
/** The crosses of yesterday, that lead to where he is. */ const OLD: [number, number][] = [[-134.2, 325], [-127, 328.9], [-118, 329.8], [-102.4, 331]];

/** Chalk on the ground: two strokes each, that follow whatever they lie on. */
class Crosses {
  private n = 0; private pos: Float32Array; private nor: Float32Array; private geo = new THREE.BufferGeometry(); readonly m: THREE.Mesh;
  constructor(sc: THREE.Object3D, private g: Game, private most: number) {
    const N = most * 24; this.pos = new Float32Array(N * 3); this.nor = new Float32Array(N * 3).map((_, i) => (i % 3 === 1 ? 1 : 0)); this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.geo.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3)); this.geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3).fill(0.93), 3)); this.geo.setDrawRange(0, 0);
    this.m = new THREE.Mesh(this.geo, MATS.solid); this.m.frustumCulled = false; this.m.receiveShadow = true; sc.add(this.m);
  }
  clear() { this.n = 0; this.geo.setDrawRange(0, 0); }
  add(x: number, z: number, y: number, size = 0.2) {
    if (this.n >= this.most) return; const ph = this.g.w.ph, q = Math.abs(S(x * 12.9 + z * 78.2) * 43758.5) % 1, floor = (a: number, b: number) => ph.ground(a, b, y + 0.35, 0.05).y + 0.014; let o = this.n++ * 72;
    for (const [a, w] of [[0.7 + (q - 0.5) * 0.5, 0.036], [2.25 + (q - 0.5) * 0.3, 0.030]]) { const dx = S(a), dz = C(a), P = (l: number, s: number) => { const X = x + dx * l * size - dz * s * w, Z = z + dz * l * size + dx * s * w; return [X, floor(X, Z), Z]; }; for (const [l0, l1, w0, w1] of [[-1, 0.05, 0.6, 1.1], [0.05, 1.1, 1.1, 0.5]]) { const A = P(l0, -w0), B = P(l0, w0), D = P(l1, -w1), E = P(l1, w1); for (const v of [A, B, D, B, E, D]) { this.pos.set(v, o); o += 3; } } }
    this.geo.setDrawRange(0, this.n * 24); this.geo.attributes.position.needsUpdate = true;
  }
}

export function stone(g: Game, T: Tales): Side {
  const w = g.w, { put } = putter(w.sc), f = () => g.s.flags, num = (k: string) => +(f()[k] ?? 0), bo = () => w.actors.by.get('bo')!, sees = eyes(g), said = (k: string) => !!f()['t_stone_' + k], end = () => num('tale_stone');
  const old = new Crosses(w.sc, g, 44), tea = new Crosses(w.sc, g, 18), mine = new Crosses(w.sc, g, 12); let drawn = false, shown = -1;
  const HOME = { x: WELL[0], z: WELL[1], y: 0, yaw: 0 };
  // ── where the pebble is
  const pebble = put(q => q.part('pebble21')), held = () => !!f().w_stone_held, no = () => num('tale_map') % BO_MAPS.length, given = () => num('tale_given') > num('tale_map');
  const spot = () => { if (held() || end() === 1) return null; if (end() === 2) { if (!given()) return null; const [x, z] = BO_MAPS[no()].at; return V(x, w.ph.ground(x, z, w.t.height(x, z) + 1.6, 0.4).y, z); } return V(TOP[0], w.ph.ground(TOP[0], TOP[1], TOP[2] + 1.4, 0.3).y, TOP[1]); };
  /** Somebody can go and look for it. */ const hunting = () => !!spot() && (end() === 2 || said('map'));
  // ── the pencil: how many Bos it is from the well, or from the last cross that was made
  const from = () => ({ x: num('w_stone_x') || WELL[0], z: num('w_stone_z') || WELL[1] }), cross = () => !!f().w_stone_x, bos = () => { const a = from(); return Math.round(Math.hypot(g.pl.p.x - a.x, g.pl.p.z - a.z) / BO); }, near = (x: number, z: number, r: number) => Math.hypot(g.pl.p.x - x, g.pl.p.z - z) < r;
  const mark = () => { const p = g.pl.p, n = bos(), had = num('w_stone_a'); f().w_stone_a = cross() ? had : n; f().w_stone_x = Math.round(p.x * 10) / 10; f().w_stone_z = Math.round(p.z * 10) / 10; T.act('beat:stone'); mine.add(p.x + S(g.pl.yaw) * 0.45, p.z + C(g.pl.yaw) * 0.45, p.y); g.au.play('tick', p.x, p.y, p.z, 1.4); };
  const forget = () => { delete f().w_stone_x; delete f().w_stone_z; delete f().w_stone_a; mine.clear(); };
  // ── lying down
  /** Upright again, also a body that has been put away meanwhile (`rest` in actors.ts). */ const up = (a: ReturnType<typeof bo>) => { const r = a.rig ?? a.rest; if (r) r.root.rotation.x = 0; };
  let way = COUNT, k = 0, ph = 'stand', t = 0, x = 0, ask = false, busy = false, paper = false;
  /** Bo with his heels at this many metres from the tea, his back to the well, and how far he has gone down. */
  const lay = (at: number, lie: number, yaw = way.yaw + Math.PI, speed = 0) => { const a = bo(), X = way.x + way.dx * at, Z = way.z + way.dz * at; a.x = a.tx = X; a.z = a.tz = Z; a.y = damp(a.y, w.ph.ground(X, Z, a.y + 0.5, 0.5).y, 18, 0.03); a.yaw = a.hyaw = yaw; a.lie = lie; a.hop = 0.13 * lie; a.speed = speed; };
  const home = () => { const a = bo(); a.lie = undefined; a.hop = 0; a.speed = 0; up(a); HOME.y ||= w.ph.ground(HOME.x, HOME.z, w.t.height(HOME.x, HOME.z) + 2, 0.6).y; w.actors.place(a, HOME.x, HOME.y, HOME.z, HOME.yaw); k = 0; x = START; ph = 'stand'; t = 0; };
  const START = 0, thump = (v = 1) => { const a = bo(), hx = a.x + way.dx * BO * 0.8, hz = a.z + way.dz * BO * 0.8; g.au.play('land', a.x, a.y, a.z, 0.55 * v); w.fx.puff(hx, a.y + 0.1, hz, 5, 0xd9cdb4, { v: 0.9, up: 0.5, g: 0.4, s: 0.13, life: 0.7 }); };
  const ease = (q: number) => { q = clamp(q); return q * q * (3 - 2 * q); }, drop = (q: number) => clamp(q) ** 2.2;
  /** Near enough to make out, in the picture, and not behind whoever walks there. */ const shown1 = (a: ReturnType<typeof bo>) => { const c = w.cam.position, p = g.pl.p, u = V(a.x - c.x, a.y + 0.3 - c.y, a.z - c.z), v = V(p.x - c.x, p.y + 0.7 - c.y, p.z - c.z); return u.length() < 24 && u.angleTo(v) > 0.11 && sees(V(a.x, a.y + 0.5, a.z), 0.9); };
  /** By himself he never gets far: when he gets up, he no longer knows where his head was. */
  const alone = (dt: number) => { way = ROW;
    t += dt; if (ph === 'stand') { lay(x, 0, ROW.yaw + Math.PI + S(t * 3) * 0.12); if (t > 0.7) { ph = 'fall'; t = 0; } }
    else if (ph === 'fall') { lay(x, drop(t / 0.62)); if (t > 0.62) { ph = 'lie'; t = 0; if (near(bo().x, bo().z, 40)) thump(0.7); } }
    else if (ph === 'lie') { lay(x, 1); if (t > 1.7) { ph = 'rise'; t = 0; } }
    else if (ph === 'rise') { lay(x, 1 - ease(t / 0.5)); if (t > 0.5) { ph = 'look'; t = 0; } }
    else if (ph === 'back') { /* and all over again */ x = Math.max(START, x - 1.9 * dt); lay(x, 0, ROW.yaw + Math.PI, x > START ? 1.9 : 0); if (x <= START) { ph = 'stand'; k = 0; t = 0; } }
    else if (ph === 'look') { /* round, and round again: it was here somewhere */ lay(x, 0, ROW.yaw + Math.PI * (1 - ease(t / 0.35)) + S(t * 2.6) * 0.9 * clamp(t)); if (t > 2.4) { ph = 'walk'; t = 0; } }
    else { const far = k % 3 === 1 ? BO * 0.7 : BO * 1.1, q = clamp(t / 0.7); lay(x + far * q, 0, ROW.yaw, q < 1 ? 1.7 : 0); if (t > 0.7) { x += far; k++; ph = x > ROW.l - BO * 0.6 ? 'back' : 'stand'; t = 0; } }
  };
  // ── and with somebody who has chalk
  function* measure(): Co {
    busy = true; way = COUNT; const key = () => g.inp.hit('use') || g.inp.hit('jump') || g.inp.hit('strike') || g.skip, look = (at: number): Shot => { const p = V(TEA[0] + DX * (at + 3.0) - DZ * 1.25, 0, TEA[1] + DZ * (at + 3.0) + DX * 1.25), l = V(TEA[0] + DX * (at + 0.75), 0, TEA[1] + DZ * (at + 0.75)); p.y = bo().y + 1.75; l.y = bo().y + 0.2; return { p, l, f: 52 }; };
    let at = 0, n = 0, eye = 0, played = false, last = w.time; tea.clear(); const see = (q: number) => { eye = q; g.cutCam = { ...look(eye), k: 1e3 }; }, step = () => { const dt = Math.min(0.05, w.time - last); last = w.time; return dt; };
    yield* g.cut(() => { g.hidePl = true; g.ui.letterbox(true); bo().y = HOME.y || bo().y; lay(0, 0); see(0); mark0(); }, '#1d1820'); T.call('stone', 'chalk', 9); g.skip = false; g.inp.flush(); last = w.time;
    while (at < LONG - 0.35) {
      const quick = clamp(n / 7), down = 0.86 - quick * 0.26; let q = 0, wait = 0, got = -1; step(); yield () => { const dt = step(); q += dt; lay(at, 0, EAST + Math.PI); see(damp(eye, at, 9, dt)); return q > 0.32 - quick * 0.14; }; q = 0; g.skip = false; let flat = false;
      yield () => { const dt = step(); q += dt; const l = drop(q / down); lay(at, l); see(damp(eye, at, 9, dt)); if (l >= 1 && !flat) { flat = true; thump(); } if (l >= 1) wait += dt; if (key() && l > 0.2) { got = l; played = true; } g.skip = false; /* nobody has to: after a while he says where it is */ if (wait > (played ? 3.2 : 4.4)) got = 1; return got >= 0; };
      n++; at += BO * (got >= 1 ? 1 : Math.max(0.3, S((got * Math.PI) / 2))); const X = TEA[0] + DX * at, Z = TEA[1] + DZ * at; tea.add(X, Z, bo().y, 0.17); g.au.play('tick', X, bo().y, Z, 1.6); T.count(n); q = 0; const a0 = got, a1 = bo(), p0 = { x: a1.x, z: a1.z }, from0 = Math.hypot(p0.x - TEA[0], p0.z - TEA[1]);
      /* he goes down the rest of the way, if it was too early */ yield () => { const dt = step(); q += dt; lay(from0, Math.min(1, a0 + q * 4)); return q > 0.34; }; q = 0;
      yield () => { const dt = step(); q += dt; lay(from0, 1 - ease(q / 0.42)); see(damp(eye, at, 5, dt)); return q > 0.42; }; q = 0; const go = 0.5 - quick * 0.12;
      yield () => { const dt = step(); q += dt; const u = clamp(q / go); lay(from0 + (at - from0) * u, 0, EAST + (u > 0.72 ? ((u - 0.72) / 0.28) * Math.PI : 0), u < 0.75 ? 2.2 : 0); see(damp(eye, at, 7, dt)); return u >= 1; };
    }
    f().w_stone_tea = n; yield* g.cut(() => { g.hidePl = false; g.cutCam = null; g.ui.letterbox(false); home(); busy = false; const p = g.pl; g.pl.place(HOME.x + DX * 1.9 + DZ * 0.5, HOME.y + 0.05, HOME.z + DZ * 1.9 - DX * 0.5, EAST + Math.PI); bo().yaw = bo().hyaw = EAST; g.yaw = p.yaw + Math.PI; g.pitch = -0.08; }, '#1d1820'); ask = true;
  }
  const mark0 = () => tea.add(TEA[0], TEA[1], HOME.y || bo().y, 0.17);
  // ── the wrong tree, and who sits in it: on a low bough, and the second time on one higher up
  const [TX, TZ] = AT.wrong_tree, TY = w.t.height(TX, TZ), fox = beast('foxhen'), BOUGH = [{ y: 2.55, a: 0.95, l: 1.25 }, { y: 3.35, a: 0.35, l: 1.0 }]; fox.root.visible = false; fox.root.rotation.order = 'YXZ'; w.sc.add(fox.root); fox.u.uShade.value = 1;
  const boughs = put(q => { for (const { y, a, l } of BOUGH) { const P = (r: number, h: number, s = 0): [number, number, number] => [S(a) * r + C(a) * s, y + h, C(a) * r - S(a) * s]; q.tube([P(0.1, -0.3), P(0.5, -0.1), P(l * 0.8, 0), P(l * 1.25, 0.06), P(l * 1.6, 0.3)], 0.085, 0.022, 7, 0x6a5444); q.tube([P(l * 1.1, 0.03), P(l * 1.3, 0.16, 0.18), P(l * 1.45, 0.42, 0.24)], 0.03, 0.01, 5, 0x6a5444); } }); boughs.position.set(TX, TY, TZ);
  let perch = -1, gaze = 0, gazed = 0; const sat = () => V(TX + S(BOUGH[perch].a) * BOUGH[perch].l, TY + BOUGH[perch].y + 0.07, TZ + C(BOUGH[perch].a) * BOUGH[perch].l);
  /** She looks at whoever has come, and then up, to see what there is. */ const roost = (dt: number) => {
    const P = g.pl.p, by = near(TX, TZ, 90); fox.root.visible = boughs.visible = by; if (!by) { perch = -1; return; } const on = g.state === 'talk' && g.talkId === 'you' && beat === 'fox', want = said('fox1') && !on ? 1 : 0; if (perch < 0) perch = want; else if (perch !== want && !sees(sat()) && g.state === 'play') perch = want;
    const p = sat(), who = on ? w.cam.position : P, a = Math.atan2(who.x - p.x, who.z - p.z) + (on ? 0.35 : 0), d = Math.hypot(P.x - p.x, P.z - p.z); fox.root.position.copy(p); fox.root.rotation.y += wrapAngle((d < 16 ? a : BOUGH[perch].a + 1.2) - fox.root.rotation.y) * Math.min(1, dt * 3); animBeast(fox, w.time, 0, 2.1);
    gazed = on ? gazed + dt : 0; const up = gazed ? gazed > 1.7 && gazed % 5.2 < 4.2 : Math.sin(w.time * 0.6) > 0.8; gaze = damp(gaze, up ? -0.95 : d < 16 ? 0.35 : 0, 9, dt); fox.neck.rotation.x = gaze * 0.6; fox.head.rotation.x = gaze * 0.7; fox.head.rotation.z = up ? 0.12 : -0.05;
  };
  // ── Yun, who only inspects the crane
  const yun = () => w.actors.by.get('yun')!, SPOT = V(FOOT[0] - 3.4, 0, FOOT[1] + 3.2); let her: { x: number; y: number; z: number; yaw: number } | null = null; const early = () => (said('map') || said('rust')) && w.hour >= 6 && w.hour < 7.5 && end() === 0 && !g.chapter;
  const send = (there: boolean) => { const a = yun(); if (there && !her) { her = { x: a.hx, y: a.hy, z: a.hz, yaw: a.hyaw }; const y = w.ph.ground(SPOT.x, SPOT.z, w.t.height(SPOT.x, SPOT.z) + 1, 0.6).y; w.actors.place(a, SPOT.x, y, SPOT.z, Math.atan2(TOP[0] - SPOT.x, TOP[1] - SPOT.z)); } else if (!there && her) { w.actors.place(a, her.x, her.y, her.z, her.yaw); her = null; } };
  // ── the rope that nobody has ordered
  const rail = put(q => q.part('cranerail')); rail.position.set(CRANE.x, w.t.height(-84, 366), CRANE.z);
  const seat: Seat = { x: FOOT[0] + 1.6, z: FOOT[1] + 5.2, yaw: Math.atan2(TOP[0] - FOOT[0] - 1.6, TOP[1] - FOOT[1] - 5.2), label: 'Sit here until morning', when: () => said('rust') && !said('insp') && end() === 0 && (w.hour > 15 || w.hour < 5.8) };
  let look = '', beat = '';
  const shots: Record<string, () => Shot> = {
    /* from below, across the bough, so that she stands before the sky */ fox: () => { const q = BOUGH[Math.max(0, perch)], c = q.a + 1.15, x = TX + S(c) * 3.5, z = TZ + C(c) * 3.5; return { p: V(x, w.t.height(x, z) + 1.35, z), l: V(TX + S(q.a) * q.l * 0.7, TY + q.y + 0.35, TZ + C(q.a) * q.l * 0.7), f: 44, alone: true }; },
    /* the ladder, from below, on the side the hands take */ rust: () => { const y = w.t.height(CRANE.x, CRANE.z); return { p: V(CRANE.x + 1.5, y + 1.35, CRANE.z - 4.1), l: V(CRANE.x + 0.1, y + 3.1, CRANE.z - 1.3), f: 50 }; },
    pebble: () => { const p = spot() ?? V(TOP[0], TOP[2], TOP[1]); return { /* in from the ladder, where no railing stands in front of it */ p: p.clone().add(end() ? V(0.52, 0.52, 0.62) : V(0.12, 0.62, -0.66)), l: p.clone().setY(p.y + 0.04), f: 36, alone: true }; },
  };
  const reset = () => { if (busy) { g.hidePl = false; g.cutCam = null; } bo().lie = undefined; if (her) send(false); if (drawn) home(); ask = busy = false; mine.clear(); shown = -1; drawn = false; if (paper) { paper = false; g.ui.paper(null); } };
  return {
    is: {
      bos_laid: () => !!f().w_stone_tea, crane_stone: () => g.s.stones.includes(STONE), all_stones: () => g.s.stones.length >= 20, pebble_up: () => end() === 0 && !held(), pebble_held: held, yun_at_crane: () => !!her, rail_up: () => !!f().w_stone_rail && T.now >= num('w_stone_rail'), map_ready: () => T.now - num('w_stone_hid') >= 72,
    },
    act: {
      lay_bos: () => T.then(measure), bo_map: () => { f().w_stone_map = 1; forget(); }, take_pebble: () => { f().w_stone_held = 1; g.au.play('found'); }, hide_pebble: () => { delete f().w_stone_held; f().w_stone_hid = T.now; }, crane_rail: () => { f().w_stone_rail ??= Math.floor(T.now / 24 + 1) * 24 + 5; },
    },
    cue: n => { if (n === 'paper') { paper = true; g.ui.paper(sheet()); } else look = n; },
    shot: b => shots[look || (beat = b).replace(/\d$/, '')]?.() ?? null, open: b => b !== 'pebble' || g.pl.p.y > TOP[2] - 2.5,
    line: () => { if (!hunting() || !near(WELL[0], WELL[1], 130)) return ''; const n = bos(), a = num('w_stone_a'); return cross() ? `Well to cross: ${a}. From the cross: ${n}.` : `From the well: ${n}.`; }, paper: () => (hunting() ? sheet() : null),
    uses: out => {
      const p = g.pl.p, free = g.pl.mode === 'ground'; if (hunting() && free && !g.chapter && near(WELL[0], WELL[1], 110) && bos() > 5) out.push({ x: p.x, y: p.y, z: p.z, r: 1, label: 'Make a chalk cross', fn: mark, pri: -7 });
      if (free && seat.when!() && near(seat.x, seat.z, 2.4)) out.push({ x: seat.x, y: p.y, z: seat.z, r: 2.4, label: seat.label!, fn: () => T.scene(() => sit(g, { to: 6.04, at: seat, also: () => send(true) })) });
    },
    over: () => end() > 0 && !(end() === 2 && (given() || held())), reset, peek: () => ({ ph, k, lie: bo().lie ?? 0, x, n: num('w_stone_tea'), bos: bos(), her: !!her }),
    tick: dt => {
      const play = g.state === 'play', free = !!f().open && !g.chapter, P = g.pl.p, D = Math.hypot(P.x - WELL[0], P.z - WELL[1]), a = bo(); if (paper && g.state !== 'talk') { paper = false; g.ui.paper(null); }
      if (ask && play) { ask = false; g.talk('bo'); return; }
      /* the crosses are laid the first time somebody comes near, when the ground under them is there */ if (D < 120 && !drawn && free) { drawn = true; HOME.y = a.hy; old.clear(); let c = 0; for (let i = 1; i < OLD.length; i++) { const [x0, z0] = OLD[i - 1], [x1, z1] = OLD[i], L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / BO); for (let q = 0; q < n; q++, c++) { const u = q / n, X = x0 + (x1 - x0) * u + S(c * 1.9) * 0.16, Z = z0 + (z1 - z0) * u + S(c * 2.7) * 0.2, y = w.ph.ground(X, Z, w.t.height(X, Z) + 1.2, 0.3); if (c % 11 !== 7 && w.t.sample(w.t.path, X, Z) > 0.5 /* chalk does not stay on grass */) old.add(X, Z, y.y, 0.24); } } }
      const n = num('w_stone_tea'); if (drawn && !busy && shown !== n) { shown = n; tea.clear(); if (n) for (let i = 0; i <= n; i++) tea.add(TEA[0] + DX * (LONG * i) / n, TEA[1] + DZ * (LONG * i) / n, HOME.y, 0.17); }
      old.m.visible = tea.m.visible = mine.m.visible = free && drawn && D < 170;
      // Bo
      const odd = free && drawn && !busy && g.state !== 'title' && end() === 0 && !held() && !n && !said('map') && !f().t_stone_tall && w.hour > 6.2 && w.hour < 20 && g.talkId !== 'bo' && !a.run;
      if (busy) { /* the scene moves him */ } else if (odd && D < 105 && (a.lie !== undefined || (!sees(V(a.x, a.y + 0.6, a.z)) && !sees(V(ROW.x, a.y + 0.6, ROW.z))))) { if (dt > 0) alone(Math.min(dt, 0.05)); if (!f().w_stone_odd && play && a.lie === 1 && shown1(a)) { f().w_stone_odd = 1; T.call('stone', 'bo_odd', 8); } }
      else if (a.lie !== undefined && g.chapter) { a.lie = undefined; a.hop = 0; up(a); }
      else if (a.lie !== undefined) { /* spoken to, he is up at once; the rest of the way back he goes when nobody looks */ a.lie = damp(a.lie, 0, 11, dt); a.hop = 0.13 * a.lie; if (a.lie < 0.02) { a.lie = 0; a.hop = 0; if (g.talkId !== 'bo' && !sees(V(a.x, a.y + 0.6, a.z)) && !sees(V(HOME.x, HOME.y + 0.6, HOME.z))) home(); } }
      // what the pencil counts
      if (hunting() && play) { if (cross() && near(WELL[0], WELL[1], 2.2)) forget(); if (!f().w_stone_paced && !cross() && bos() >= 35 && bos() < 44) { f().w_stone_paced = 1; T.call('stone', 'paced', 6); } }
      const q = spot(); pebble.visible = !!q && Math.hypot(q.x - P.x, q.z - P.z) < 90; if (q) { pebble.position.copy(q); pebble.rotation.y = end() ? 0.5 : Math.PI + 0.2; /* the number stands up for whoever climbs the ladder */ } rail.visible = !!f().w_stone_rail && T.now >= num('w_stone_rail') && near(CRANE.x, CRANE.z, 260);
      roost(Math.min(0.05, Math.max(0, dt)));
      if (early() !== !!her && !sees(V(SPOT.x, P.y + 1, SPOT.z)) && !sees(V(yun().x, yun().y + 1, yun().z)) && g.talkId !== 'yun') send(early());
    },
  };
  function sheet(): HTMLCanvasElement { const m: BoMap = end() === 2 ? { north: BO_MAPS[no()].north as BoMap['north'], ahead: BO_MAPS[no()].ahead, right: BO_MAPS[no()].right } : { north: 'tea', ahead: -35, right: -37, up: true }, key = JSON.stringify(m); if (key !== made.key) { made.key = key; made.c = boMap(m); } return made.c!; }
}
const made: { key: string; c: HTMLCanvasElement | null } = { key: '', c: null };
