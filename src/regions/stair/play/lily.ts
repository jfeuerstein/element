import * as THREE from 'three';
import type { Actor } from '../../../game/actors';
import type { Game } from '../../../game/game';
import { sit, type View } from '../../../game/pass';
import type { Draw, Hand } from '../../../models/moves';
import type { Pull } from '../../../models/pull';
import { PACE } from '../places/folk';
import { FRAMES, LILY, SIX } from '../places/plan';
import type { Hourwater } from '../places/sixth';
import { wear } from '../people/outfits';
import { Arm, Board, EVERY, FIRST, MOVES, RING, SWELL } from './board';
import { ease, mix, V } from './bellway';
import { Hourbell } from './bellsound';
import { draw, type Stand, Tread } from './carry';
import { menus, team } from './haul';
import { Rods } from './rods';
/** An afternoon on the Lily. The rule is in board.ts, the pieces float in places/sixth.ts; here is who stands there, what they hold, and from where one sees it. Nothing is said. Between two strokes one sits down, and the hour goes by. */
export interface Lily { run: () => Hourwater | undefined; /** as the board was left, and how many of the three moves have been made today */ word: unknown; moves: number; keep(word: string, moves: number): void; /** people and things may be put where they belong */ dark(): void }
type Act<T> = Generator<number | (() => boolean), T>;
const DARK = '#1d1820', STEP = 1 / 120, F = FRAMES[5], TURN = F.ry + LILY.turn, C = Math.cos(LILY.turn), S = Math.sin(LILY.turn), WOOD = new THREE.Color(0xb08f68), HEAD = new THREE.Color(0xe6dcc2), HALF = 2;
/** Three clear hours in the afternoon, and the bench on our leaf. */ export const START = 14.85, LAST = 18.3;
/** Out of the numbers of the board (its middle, its rows, y counted from the water) into the world. */
const out = (v: THREE.Vector3, water: number) => { const [x, z] = F.out(SIX.lily[0] + v.x * C + v.z * S, SIX.lily[1] + v.z * C - v.x * S); return V(x, water + v.y, z); }, spot = (x: number, z: number, y: number = LILY.deck) => V(x, y, z), of = (x: number, z: number) => { const [X, Z] = F.out(x, z); return [X, Z] as const; };
export const POLE = (() => { const [x, z] = F.out(-51.8, 2.8); return { x, z }; })(), BENCH = F.out(-50.5, -0.7);
/** The pole in two hands. Its head lies at the piece, and the rest goes past the left hip, where one sees it: the camera is on that side. For what floats close by it is held up steeply, as one punts, the left hand at the shoulder, so that its end goes up into the sky and not across the picture; and one stands a step back from it. */
const grip = (h: Arm, rock: number) => { const f = V(Math.cos(h.way), 0, Math.sin(h.way)), r = V(-Math.sin(h.way), 0, Math.cos(h.way)), e = Math.min(0.66, Math.max(0, 1.75 - h.tip) * 0.75), k = 1 + e / RING, p = spot(h.x * k, h.z * k), head = p.clone().addScaledVector(f, h.tip + e).setY(0.42 + rock), far = ease((h.tip + e - 1.5) / 1.9), near = p.clone().addScaledVector(f, mix(0.36, 0.02, far)).addScaledVector(r, mix(-0.07, -0.27, far)).add(V(0, mix(1.42, 0.94, far), 0)), d = head.clone().sub(near).normalize(), L = head.distanceTo(near), at = (s: number) => head.clone().addScaledVector(d, -s), front = Math.min(2 * HALF - 0.5, L - mix(0.3, 0.42, far) - 0.2 * Math.max(0, h.lean)); return { p, f, head, d, mid: at(HALF), front: at(front), back: at(Math.min(2 * HALF - 0.06, front + 0.46)) }; };

/** True when all three moves have been made. */
export function* lily(g: Game, o: Lily): Act<boolean> {
  const w = g.w, I = g.inp, run = o.run(); if (!run) return false; const B = new Board(run.pieces); Board.read(run.pieces, o.word);
  const me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }, T = new Tread(), T2 = new Tread(), rods = new Rods(4), two: Actor[] = [], pull: Pull = { ...me }, halt = menus(g); w.sc.add(rods.mesh);
  /* where a piece would go the water is lighter: light on water, whose alpha is left alone (docs/STYLE.md) */ const light = new THREE.MeshBasicMaterial({ color: 0, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), WIDE = LILY.pitch - LILY.plank, there = new THREE.Mesh(new THREE.PlaneGeometry(WIDE, WIDE).rotateX(-Math.PI / 2), light); there.renderOrder = 6; there.frustumCulled = false; there.userData.region = true; w.sc.add(there); let bright = 0, square: [number, number] | null = null;
  const mate = () => (g.s.ally ? w.actors.by.get(g.s.ally) : undefined), water = () => run.floats[0].y;
  let last = w.time, acc = 0, bell: Hourbell | null = null, moves = Math.min(MOVES, o.moves), up = 0, seen = '', gone = false, asked = 0, idle = 0, walked = false, leaned = false, hour = 15;
  const undo = () => { if (team.undo !== undo) return; team.undo = team.lock = null; bell?.stop(); bell = null; rods.drop(); there.removeFromParent(); there.geometry.dispose(); light.dispose(); run.touched = null; for (const a of two) w.actors.drop(a); two.length = 0; run.held = false; run.swell = run.lean = 0; run.full = null; PACE.now = 1; g.rope = null; }; team.undo?.(); team.undo = undo; team.lock = { board: B, run };
  /** Somebody with a pole, for one picture. `high`: it is held upright, as one greets over water. */
  const stand = (h: Arm, dt: number, T: Tread, high: number, size: number) => { const q = grip(h, 0.02 * Math.sin(B.t * 1.4)), L = h.lean, yaw = Math.PI / 2 - h.way, tall = q.p.clone().addScaledVector(q.f, 0.34).add(V(0, 1.05, 0)), a = mix(0, 1, high), hands: [THREE.Vector3, THREE.Vector3] = [q.front.clone().lerp(tall.clone().add(V(0, 0.42, 0)), a), q.back.clone().lerp(tall, a)];
    const s: Stand = { p: q.p, yaw, h: 0.96 - 0.09 * Math.abs(L), tilt: 0.12 + (L > 0 ? 0.34 * L : 0.42 * L) - 0.08 * high, twist: 0.22, nod: 0.12 * (1 - high), by: L < 0 ? 0.18 * L : 0, feet: T.step(dt, q.p, yaw, 0.24, 0.1 + 0.16 * Math.abs(L)), hands: [hands[1], hands[0]] }; const mid = q.mid.clone().lerp(tall.clone().add(V(0, 0.55, 0)), a), d = q.d.clone().lerp(V(0, 1, 0), a).normalize(); return { s, mid, d, as: draw(s, size), yaw }; };
  const show = (dt: number) => {
    const y = water(), r = stand(B.me, dt, T, up, g.rig.root.scale.y || 1), P = out(r.s.p, y); me.as = r.as; me.t += dt; g.pl.place(P.x, P.y + 0.02, P.z, r.yaw + TURN); g.rope = me;
    /* our pole is the one that lay in the forks */ run.held = true; { const m = out(r.mid, y), d = r.d.clone().applyAxisAngle(V(0, 1, 0), TURN); run.pole.to(m.x, m.y, m.z, Math.atan2(d.x, d.z), -Math.asin(Math.max(-1, Math.min(1, d.y)))); }
    /* what lies under the pole rocks, and the water it would go to is lighter: before the stroke, and again before the next */ { const on = B.own && (B.phase === 'choose' || B.phase === 'bell') ? B.me.on : null, to = on && B.lift < 0.05 ? B.ahead(B.me) : null; run.touched = on ? { q: on, k: Math.min(1, (run.touched?.q === on ? run.touched.k : 0) + dt * 3) } : null; const same = !!to && !!square && to[0] === square[0] && to[1] === square[1]; bright = same ? Math.min(1, bright + dt * 5) : Math.max(0, bright - dt * 7); if (!same && !bright) square = to; there.visible = bright > 0; if (square) { there.position.copy(out(V(square[0] * LILY.pitch, 0.12 /* between the planks, over every wave */, square[1] * LILY.pitch), y)); there.rotation.y = TURN; } light.color.setRGB(0.5, 0.66, 0.54).multiplyScalar(bright * (0.86 + 0.14 * Math.sin(B.t * 3.2))); }
    // the other bank: one stands with a pole, one sits
    const a = two[0]; if (a) { const q = stand(B.they, dt, T2, up, a.rig?.root.scale.y ?? 1), W = out(q.s.p, y), m = out(q.mid, y), d = q.d.clone().applyAxisAngle(V(0, 1, 0), TURN); pull.as = q.as; pull.t += dt; w.actors.place(a, W.x, W.y + 0.02, W.z, q.yaw + TURN); a.pull = pull; a.pose = 'haul'; a.sits = true; a.run = 0; rods.begin(m.x, m.y, m.z); rods.rod(m.clone().addScaledVector(d, -HALF), m.clone().addScaledVector(d, HALF), 0.045, WOOD); rods.rod(m.clone().addScaledVector(d, HALF - 0.04), m.clone().addScaledVector(d, HALF + 0.09), 0.15, HEAD); rods.end(); }
  };
  /** Over the shoulder, high enough that one sees the whole board; it stays on the side it has. */
  const eye = (dt: number, fresh = false) => { const h = B.me, a = h.a, r = V(-Math.sin(h.way), 0, Math.cos(h.way)), f = V(Math.cos(a + Math.PI), 0, Math.sin(a + Math.PI)), p = spot(h.x, h.z, 0).addScaledVector(f, -3.3).addScaledVector(r, -1.35).add(V(0, LILY.deck + 2.75, 0)), l = spot(h.x, h.z, 0).addScaledVector(f, 4.3).add(V(0, 0.45, 0)), y = water(); g.cutCam = { p: out(p, y), l: out(l, y), f: 47, k: fresh ? 1e3 : 5 }; };
  /** While the hour goes by: from the bridge, over the board to the tower, in which one sees the bell fill. */
  const far = (k: number): View => { const y = water() - SIX.water, [x, z] = of(-25 - 1.2 * k, 11.6 - 0.8 * k), [a, b] = of(-66, -3.4); return { p: V(x, 129.4 + y + 0.3 * k, z), l: V(a, 130.8 + y, b), f: 54 }; };
  const tell = (s: string) => { if (s === seen) return; seen = s; g.ui.say(s); };
  const heard = () => { for (const e of B.events) { const p = out(spot(e.x, e.z, 0.1), water()); if (e.what === 'stroke') { bell?.play('stroke', 1, { rope: 0, dish: 0, round: 0, far: 0.32 }); run.from = Math.PI; } else if (e.what === 'touch') g.au.play('knock', p.x, p.y, p.z, 0.35); else if (e.what === 'over') { g.au.play('knock', p.x, p.y, p.z, 0.6); w.fx.splash(p.x, p.y, p.z, 0.35); } else if (e.what === 'bump') { g.au.play('knock', p.x, p.y, p.z, 0.8); w.fx.splash(p.x, p.y, p.z, 0.2); } } B.events.length = 0; };
  /** Whoever walks along sits down on the bench behind. */ const aside = () => { const a = mate(); if (!a) return; const p = out(spot(-6.9, -2.1), water()); a.hide = false; a.run = 0; w.actors.place(a, p.x, p.y, p.z, Math.PI / 2 + TURN); };
  /** They have been coming here since spring. Borrowed clothes. */
  const others = () => { const L = [wear({ id: 'lily.a', seed: 5, build: 'reed', scale: 1.02, face: 3, skin: 0xc98f63, hair: 0x4a4038, hairStyle: 'bun', beard: 'goatee', coat: 0 } as never, 's_desk', 1), wear({ id: 'lily.b', seed: 9, build: 'barrel', scale: 0.96, fem: 1, face: 5, skin: 0x9c6643, hair: 0x9a958c, hairStyle: 'bun', coat: 0 } as never, 's_vat', 1)]; L.forEach((l, i) => { const p = out(i ? spot(7.62, 1.5) : spot(RING, 0), water()), a = w.actors.extra('stair.lily' + i, l, p.x, p.y, p.z, -Math.PI / 2 + TURN); w.actors.ensure(a); if (i) a.pose = 'sit'; two.push(a); }); };
  /** One hour goes by on the bench. */
  const wait = function* (to: number): Act<void> { g.rope = null; run.held = false; tell(''); g.ui.hush(true); const q = out(spot(-7.6, -1.5), water()); yield* sit(g, { to, stay: true, sec: 4.4, at: { x: q.x, z: q.z, y: q.y, yaw: Math.PI / 2 + TURN, view: () => [far(0), far(1)] }, also: () => { o.dark(); } }) as Act<void>; g.seated = false; };
  try {
    g.sv.reveal(...F.out(...SIX.lily), 46); const h0 = w.hour; hour = h0 >= START - 0.3 && h0 <= LAST ? Math.ceil(h0 + 0.02) : 15; g.ui.hush(true); let first = true;
    for (let n = moves; n <= MOVES && !gone; n++) {
      // sitting there until just before it strikes
      if (first) { yield* g.cut(() => { g.ui.letterbox(true); g.seated = false; others(); aside(); far(0); const v = far(0); g.cutCam = { ...v, k: 1e3 }; show(1 / 60); }, DARK); first = false; } yield* wait((hour - 0.03 + 24) % 24); hour = Math.round(w.hour + 0.03); bell ??= g.au.bench && new Hourbell(g.au.bench.c, g.au.bench.out, g.au.bench.noise);
      B.hour(((hour + 11) % 12) + 1, n > 0, n < MOVES); T.fresh(); T2.fresh(); yield* g.cut(() => { aside(); last = w.time; show(1 / 60); eye(1 / 60, true); }, DARK); last = w.time; asked = 0; let was = B.phase; const h1 = w.hour;
      yield () => {
        if (halt()) { last = w.time; return false; } const dt = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; team.busy = 0.6; g.ui.letterbox(true);
        const k = { left: I.down('left') || I.vx < -0.4, right: I.down('right') || I.vx > 0.4, push: I.down('fwd') || I.vy > 0.4, pull: I.down('back') || I.vy < -0.4 }; for (acc += dt; acc >= STEP; acc -= STEP) { B.step(STEP, k); if (B.events.length) heard(); }
        if (B.phase === 'bell' && was === 'choose') w.hour = hour % 24; was = B.phase; if (B.phase === 'choose') w.hour = Math.min(hour - 0.004, h1 + B.pt * 0.001);
        /* while it sounds everybody stands still, and the swell comes over from the tower */ const on = B.phase === 'bell'; PACE.now = on ? 0 : 1; run.swell += (B.lift - run.swell) * Math.min(1, dt * 6); const u = B.pt - FIRST - (B.struck - 1) * EVERY; run.lean = on && B.struck ? ease(Math.min(1, u / 0.5)) * (1 - ease((u - 1.2) / 1.6)) : 0;
        show(dt); eye(dt); if (k.left || k.right) walked = true; if (B.me.touching && (k.push || k.pull)) leaned = true; asked += dt; idle = k.push || k.pull || k.left || k.right ? 0 : idle + dt;
        /* only the names of the keys, and only until they have been found */ tell(!B.own || B.phase !== 'choose' || leaned ? '' : !walked && asked > 1.4 ? `${I.label('left')}   ${I.label('right')}` : walked && asked > 2.5 && idle > 0.5 ? `${I.label('fwd')}   ${I.label('back')}` : '');
        if (I.down('use') && idle > 0.8 && !on) gone = true; return gone || B.phase === 'over';
      };
      tell(''); PACE.now = 1; run.lean = 0; if (!gone) { moves = n + 1; o.keep(B.word, moves > MOVES ? 0 : moves); hour++; } else o.keep(B.word, moves);
    }
    if (!gone) { // the last answer has been given: they lift the pole, and so do you
      const s0 = w.time; last = w.time; yield () => { const dt = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; const t = w.time - s0; up = ease((t - 0.7) / 0.9) * (1 - ease((t - 3.9) / 0.8)); B.me.on = B.they.on = null; B.me.tip += (1.6 - B.me.tip) * Math.min(1, dt * 3); show(dt); /* both are to be seen, the one beside the other */ const h = B.me, T = B.they, f = V(T.x - h.x, 0, T.z - h.z).normalize(), r = V(-f.z, 0, f.x), y = water(); g.cutCam = { p: out(spot(h.x, h.z, 0).addScaledVector(f, -2.9).addScaledVector(r, -1.5).add(V(0, LILY.deck + 1.7, 0)), y), l: out(spot(h.x, h.z, 0).addScaledVector(f, 6).addScaledVector(r, 0.1).setY(2.1), y), f: 44, k: 2.5 }; return g.skip || t > 4.6; };
    }
    yield* g.cut(() => { undo(); g.cutCam = null; g.camSnap = 0; g.ui.letterbox(false); o.dark(); const p = out(spot(-5.6, 1.4), water()); g.pl.place(p.x, p.y + 0.05, p.z, Math.PI / 2 + TURN); g.yaw = Math.PI / 2 + TURN + Math.PI; g.pitch = -0.12; const a = mate(); if (a) aside(); }, DARK);
    return !gone;
  } finally { undo(); team.busy = 0; g.skip = false; g.cutCam = null; g.seated = false; g.ui.letterbox(false); g.ui.hush(false); g.ui.say(''); g.fade(0, DARK); }
}
