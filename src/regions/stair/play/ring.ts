import * as THREE from 'three';
import { wrapAngle } from '../../../core/math';
import { trueAt } from '../../../core/origin';
import type { Actor } from '../../../game/actors';
import { BETWEEN, Bucket, TOP, type Keys } from '../../../game/bucket';
import type { Game } from '../../../game/game';
import { Geo } from '../../../models/geo';
import type { Rig } from '../../../models/people';
import type { Pull } from '../../../models/pull';
import { inkMat } from '../../../render/ink';
import { F6, into, out, tower, WELL } from './belfry';
import { BEHIND, DECK, ease, END, G0, HEAD, HOLE, LIP, LOW, mix, step, V, view, WHEEL, type Eye } from './bellway';
import { Hourbell } from './bellsound';
import { atRope, climb, draw, GRIP, pull, shows, SLEEP, sits, take, tip, track, Tread, type Stand } from './carry';
import { menus, team } from './haul';
import { Rods } from './rods';
/** One hour of the Hour Bell, rung by hand. The rule is in `src/game/bucket.ts`, the way and the pictures in `bellway.ts`, the bodies in `carry.ts`, the tower in `belfry.ts`; here they come together, with the rope, the bucket, the sound and the light of a late afternoon.
 * Nothing is said in it. The only word is the name of a key, and only as long as nobody has pressed it. */
export interface Hour {
  /** how many buckets are in the lip already, from another day */ done?: number; /** the Ninth has been answered, and the bell is no longer full of paper milk */ clear?: boolean; /** what four strokes do down the river: from where the n-th is seen, `t` seconds after it; left out, one sees the bell */ far?(n: number, t: number, dt: number): Eye | null;
  /** once a bucket is in the lip */ keep(n: number): void; /** it is dark: people and things may be put where they belong */ dark(): void;
}
type Act<T> = Generator<number | (() => boolean), T>;
const DARK = '#1d1820', STEP = 1 / 120, HEMP = new THREE.Color(0xb89a68), IRON = new THREE.Color(0x4c4a4a), MILK = new THREE.Color(0xf1f3ee), W = (v: THREE.Vector3) => new THREE.Vector3(...out(v.x, v.y, v.z)), /** the side of the wheel on which the bucket hangs */ HOOK = 2.42, /** the water stands higher in a tower that is only there for now */ DEEP = (0.66 - (WELL - 0.34)) / 29;
const pailGeo = () => { const g = new Geo(); g.lathe([[0.158, -0.18], [0.2, 0.18], [0.182, 0.18], [0.142, -0.15], [0, -0.15]], 14, [0x7a6a55, 0x8a7a62, 0x5f5344, 0x5f5344]); for (const y of [-0.1, 0.11]) g.lathe([[0.178 + y * 0.115, y - 0.016], [0.19 + y * 0.115, y], [0.178 + y * 0.115, y + 0.016]], 14, 0x4c4a4a); const P: [number, number, number][] = []; for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; P.push([Math.cos(a) * 0.195, 0.16 + Math.sin(a) * 0.2, 0]); } g.tube(P, 0.011, 0.011, 5, 0x4c4a4a); return g.build(); }, disc = (c: number) => { const g = new Geo(); g.lathe([[1, 0], [0, 0]], 18, c); return g.build(); };
const E = new THREE.Euler(), Q = new THREE.Quaternion(), UP = V(0, 1, 0);

/** True when it has rung; false when somebody has put the bucket down and gone. */
export function* ring(g: Game, o: Hour): Act<{ late: number } | null> {
  const I = g.inp, w = g.w, H = new Bucket(!g.set.rhythm, o.done ?? 0), first = H.round, rods = new Rods(26), me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0 }, his: Pull = { ...me }, T = new Tread(), TG = new Tread(), gant = () => w.actors.by.get('stair.gant'), mate = () => (g.s.ally ? w.actors.by.get(g.s.ally) : undefined);
  const mat = inkMat({ vertexColors: true, paint: 0, side: THREE.DoubleSide, key: 'loop' }), solid = (q: THREE.BufferGeometry) => { const m = new THREE.Mesh(q, mat); m.castShadow = m.receiveShadow = true; m.userData.region = true; m.frustumCulled = false; w.sc.add(m); return m; }, pail = solid(pailGeo()), milk = solid(disc(0xf1f3ee)), shade = solid(disc(0x33464a)); shade.castShadow = milk.castShadow = shade.visible = false; const pos = V(), rot = new THREE.Quaternion(), hand = V();
  let last = w.time, acc = 0, cut = '', bell: Hourbell | null = null, still = 1, x = 0, back = 0, idle = 0, asked = false, wait = 0, gone = false, flow = 9, was = '', at: Stand | null = null, off = V(), turn = 0, turned = 0, dimmed = false; const halt = menus(g);
  const undo = () => { if (team.undo !== undo) return; team.undo = team.lock = null; bell?.stop(); bell = null; rods.drop(); for (const m of [pail, milk, shade]) { m.removeFromParent(); m.geometry.dispose(); } mat.dispose(); g.rope = null; const a = gant(); if (a) { a.pull = undefined; a.sits = undefined; a.pose = 'idle'; } tower.rest(w.hour); }; team.undo?.(); team.undo = undo;
  team.lock = { bucket: H, get at() { return { pail: pos.toArray(), stand: at?.p.toArray(), cut }; } };
  /** Where a joint is, in the numbers of the tower, on the body as it stands now: the pose is from the last picture, the place is not. */
  const joint = (r: Rig, h: THREE.Object3D, v = V(), l = V()) => { r.root.updateWorldMatrix(true, false); h.updateWorldMatrix(true, false); v.copy(l).applyMatrix4(h.matrixWorld); r.root.worldToLocal(v); v.multiplyScalar(r.root.scale.y).applyAxisAngle(UP, at!.yaw).add(at!.p); return v; };
  const wear = (r: Rig | null, p: Pull, q: Stand) => { p.as = draw(q, r?.root.scale.y ?? 1); };
  /** Everybody for one picture, what they hold, and the rope. */
  const show = (dt: number) => {
    const p = H.phase, r = g.rig, D = r.dim; let q: Stand, lie = 0, face = 0; rods.begin(...out(0, 0, 0)); const rod = (a: THREE.Vector3, b: THREE.Vector3, k = 0.032, c = HEMP) => rods.rod(W(a), W(b), k, c), hook = V(HOOK, 0.66 - H.rope * DEEP, 0); if (was !== p + H.round && (p === 'down' || (p === 'stair' && H.round))) at = null; /* a new picture: nobody has walked there */
    // who stands where
    if (p === 'start' || p === 'down' || p === 'fill') q = atRope(H, dt, T); else if (p === 'up') { const u = H.heave >= 0 ? ease(H.heave) : 0; back = H.heave >= 0 ? u : Math.max(0, back - dt / 0.42); x = 0.95 - 1.45 * back; q = pull(H, dt, T, x); } else if (p === 'lift') q = take(H, dt, T, pos); else if (p === 'stair') q = climb(H, () => true); else if (p === 'tip' || p === 'back' || p === 'hang') q = tip(H, dt, T).q; else q = sits(SLEEP.k - 1, 0.32, H.phase === 'sleep' ? 0.15 : 0, H.t);
    /* from one kind of work to the next he goes there, he is not set down there */ if (at && was !== p + H.round) { off = at.p.clone().sub(q.p); turn = wrapAngle(at.yaw - q.yaw); if (off.length() > 2.5) { off.set(0, 0, 0); turn = 0; } } else if (!at) { off.set(0, 0, 0); turn = 0; T.fresh(); } was = p + H.round; const k = Math.exp(-dt * 7); off.multiplyScalar(k); turn *= k; q.p = q.p.clone().add(off); q.yaw += turn; at = q; wear(r, me, q); { const [X, Y, Z] = out(q.p.x, q.p.y, q.p.z); g.pl.place(X, Y + 0.02, Z, q.yaw + F6.ry); }
    // the bucket
    rot.identity(); const swing = (yaw: number, a: number) => rot.setFromEuler(E.set(a, yaw, 0, 'YXZ'));
    if (p === 'start' || p === 'down' || p === 'fill') { pos.copy(hook).setZ(Math.sin(H.swing) * Math.min(1.2, H.rope * 0.12)); if (p === 'fill') { const l = Math.min(1, Math.max(0, H.lies) * 3); pos.y = WELL - 0.02 - 0.2 * H.water + 0.05 * Math.sin(H.t * 5) * (1 - H.water); rot.setFromEuler(E.set(0, 0, 1.35 * l + 0.25 * (1 - H.water) * Math.sin(H.t * 3))); } const top = pos.clone().add(V(0, 0.36, 0).applyQuaternion(rot)); rod(V(HOOK, WHEEL.y, 0), top); const a = joint(r, r.hL, V(), V(-0.03, -0.07, 0)), b = joint(r, r.hR, V(), V(0.03, -0.07, 0)); if (a.distanceTo(GRIP.up) > 0.6) { a.copy(GRIP.up); b.copy(GRIP.low); } rod(V(1.92, WHEEL.y, 0), a); rod(a, b); rods.rope(W(b), W(V(1.25, 0.05, 0.5)), 0.032, HEMP, 0.12, 6); }
    else if (p === 'up' || p === 'lift') { const u = p === 'lift' ? ease(H.pt / 0.9) : 0; pos.copy(hook); pos.z += Math.sin(H.swing) * 0.5 * Math.min(1, H.rope / 2); swing(0, -H.swing * 0.8); if (u) { const h = joint(r, r.hL, V(), V(-0.02, -0.07, 0)); pos.lerp(H.pt > 0.55 ? V(h.x, h.y - 0.38, h.z) : V(1.75, 0.5, -0.15), u); rot.identity(); }
      const top = pos.clone().add(V(0, 0.36, 0)); if (u < 0.6) rod(V(HOOK, WHEEL.y, 0), top); if (!u) { const s = joint(r, r.chest, V(), V(D.sh * 0.52, D.sy + 0.075, 0.0)), t = joint(r, r.chest, V(), V(D.sh * 0.5, D.sy - 0.02, -D.back - 0.05)), a = joint(r, r.hL, V(), V(-0.03, -0.07, 0)), b = joint(r, r.hR, V(), V(0.03, -0.07, 0)); rod(V(1.92, WHEEL.y, 0), t); rod(t, s); rod(s, a); rod(a, b); rods.rope(W(b), W(V(x - 0.1, 0.05, 0.55)), 0.032, HEMP, 0.1, 6); } }
    else if (p === 'stair') { joint(r, r.hL, hand, V(-0.02, -0.075, 0)); const a = q.yaw, f = V(Math.sin(a), 0, Math.cos(a)), hang = f.multiplyScalar(Math.sin(H.swing)).add(V(0, -Math.cos(H.swing), 0)); pos.copy(hand).addScaledVector(hang, 0.36); swing(a, -H.swing); }
    else if (p === 'tip') { const t = tip(H, 0, T); pos.copy(t.mid).add(off); lie = t.lie; face = t.yaw; swing(face, lie); }
    else if (p === 'back' || p === 'hang') { pos.copy(q.p).addScaledVector(V(-Math.cos(q.yaw), 0, Math.sin(q.yaw)), 0.4).add(V(0, 0.18, 0)); }
    else pos.copy(step(G0)).add(V(0, 0.18, 0.55));
    pail.position.copy(W(pos)); pail.quaternion.setFromAxisAngle(UP, F6.ry).multiply(rot);
    /* what is in it stays level, and that is what one reads */ milk.visible = H.water > 0.02; if (milk.visible) { const h = -0.14 + 0.26 * H.water, rr = 0.148 + 0.034 * H.water; milk.position.copy(pail.position).add(V(0, h, 0).applyQuaternion(pail.quaternion)); const tilt = p === 'tip' ? lie * 0.5 : p === 'fill' ? 0 : Math.max(-0.3, Math.min(0.3, -H.swing * 0.12)); milk.quaternion.setFromAxisAngle(UP, F6.ry + (p === 'stair' ? q.yaw : face)).multiply(Q.setFromEuler(E.set(tilt, 0, 0))); milk.scale.set(rr, 1, rr + (p === 'tip' ? 0.05 * lie : 0.03 * Math.abs(H.swing))); }
    if (p === 'tip' && H.pour > 0.004) { const a = pos.clone().add(V(0, 0.18, 0.17).applyQuaternion(rot)), b = HEAD.clone().add(V(0, 0.08, 0.05)), k = 0.02 + 0.1 * Math.min(1, H.pour * 4); let l = a; for (let i = 1; i <= 4; i++) { const u = i / 4, n = a.clone().lerp(b, u).add(V(0, 0.09 * Math.sin(u * Math.PI), 0)); rod(l, n, k * (1.05 - 0.1 * i), MILK); l = n; } }
    /* its shadow lies on the water and comes to meet it */ { const hi = pos.y - 0.18 - WELL; shade.visible = p === 'down' && hi < LOW + 1 && hi > 0; if (shade.visible) { shade.position.copy(W(V(pos.x - 0.1 * hi, WELL + 0.02, pos.z - 0.24 * hi))); shade.scale.set(0.2 + 0.02 * hi, 1, 0.22 + 0.03 * hi); } }
    // the tower
    turned -= (H.v * dt) / 0.3; tower.wheel(turned); const over = p === 'ring' || p === 'sleep' || p === 'end'; tower.bell(H.bell, over ? 0 : Math.min(1, H.dish / 2.6)); flow = p === 'tip' && H.pour > 0.01 ? 0 : flow + dt; tower.gutter(flow < 0.9); tower.lamp(H.clock); rods.end(); void END; void IRON;
    // Gant shows it once, sits down, and is asleep before the bucket is full
    { const a = gant(); if (a) { const n = over ? 2 : H.round, s = p === 'start' ? shows(H, dt, TG) : sits(SLEEP.k, SLEEP.off, p === 'down' && !H.round ? 0.1 + 0.4 * ease(H.pt / 6) : [0.6, 0.85, 1][n], H.t), [X, Y, Z] = out(s.p.x, s.p.y, s.p.z); wear(a.rig, his, s); a.hide = false; a.sits = true; a.pose = 'haul'; a.pull = his; a.run = 0; a.look = 0; w.actors.place(a, X, Y + 0.02, Z, s.yaw + F6.ry); } }
  };
  /** From where it is seen. */
  const eye = (dt: number) => { const stroke = H.phase === 'ring' ? Math.floor((H.pt - 0.9 + 0.35) / BETWEEN) + 1 : 0, far = stroke > 0 && H.pt > 2.6 ? o.far?.(Math.min(4, stroke), H.pt - 0.9 - (Math.min(4, stroke) - 1) * BETWEEN, dt) : null; const [name, e] = far ? ['far' + stroke, far] as const : view(H, pos, BEHIND, WELL), n = name + (H.phase === 'stair' ? '' : H.round), fresh = n !== cut; g.cutCam = { p: far ? e.p : W(e.p), l: far ? e.l : W(e.l), f: e.f, k: fresh ? 1e3 : Math.min(60, 1 / (e.k ?? 0.25)) }; cut = n; };
  const heard = () => { for (const e of H.events) { const p = W(pos), s = (id: string, v = 1) => g.au.play(id, p.x, p.y, p.z, v); bell?.play(e.what, e.v, { rope: H.rope, dish: H.dish, round: H.round, far: e.what === 'stroke' ? [0, 0, 0.35, 0.8, 1.6][e.v] : 0 }); if (e.what === 'gulp' || e.what === 'plunge' || e.what === 'slap') w.fx.splash(p.x, W(V(0, WELL, 0)).y + 0.03, p.z, 0.4 + 0.9 * e.v); else if (e.what === 'spill') { const k = Math.sign(H.swing), a = at!.yaw + F6.ry; w.fx.splash(p.x + Math.sin(a) * 0.25 * k, H.phase === 'stair' ? W(at!.p).y + 0.03 : p.y + 0.2, p.z + Math.cos(a) * 0.25 * k, 0.12 + 0.3 * e.v); } else if (e.what === 'beside') { const q = W(HEAD.clone().add(V(0.3, 0.1, 0.3))); w.fx.splash(q.x, q.y - 1, q.z, 0.3); } else if (e.what === 'over') { const q = W(LIP.clone().add(V(0.8, 0, 0))); for (let i = 0; i < 4; i++) w.fx.splash(q.x, q.y - i * 0.6, q.z + i * 0.2, 1.2); } else if (e.what === 'heave') s('strain', 0.35 + 0.3 * e.v); else if (e.what === 'empty') o.keep(H.round + 1); } H.events.length = 0; };
  const hum = (dt: number) => { bell ??= g.au.bench && new Hourbell(g.au.bench.c, g.au.bench.out, g.au.bench.noise, o.clear); if (!bell) return; const p = H.phase, over = p === 'ring' || p === 'sleep' || p === 'end', v = Math.abs(H.v), k = p === 'stair' || p === 'up' || p === 'tip' || p === 'back' ? 1 : 0.6; still += ((over ? 0 : [1, 0.45, 0][H.round]) - still) * Math.min(1, dt / 1.5); bell.keep('town', (0.004 + 0.05 * still) * k * (p === 'tip' ? 1.6 : 1)); bell.keep('gutter', p === 'down' || p === 'fill' ? 0.03 + 0.05 * (H.rope / 29) : 0.012); bell.keep('rope', p === 'down' ? 0.012 * v + 0.05 * H.lean : p === 'up' ? 0.012 * v : 0, 700 + 240 * v); bell.keep('wheel', p === 'down' ? 0.006 * v : 0, 60 + 62 * v); bell.keep('pour', H.pour * 0.9, 1100 + 500 * (H.dish / 3)); bell.keep('hum', p === 'tip' || p === 'hang' ? 0.03 * H.dish : 0, 73 + H.dish); };
  /** Whoever walks along sits down by the rail, and looks at the river. */ const aside = () => { const a = mate(); if (!a) return; a.hide = false; a.run = 0; const [X, Y, Z] = out(5.9, 0, 6.6); w.actors.place(a, X, Y, Z, Math.PI / 2 + F6.ry); };
  try {
    yield* g.cut(() => { g.ui.letterbox(true); g.seated = false; o.dark(); w.hour = 15.75; g.rope = me; aside(); last = w.time; show(1 / 60); eye(1 / 60); }, DARK); last = w.time;
    yield () => {
      if (halt()) { last = w.time; return false; } const dt = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; team.busy = 0.6; const k: Keys = { lean: I.down('fwd') || I.vy > 0.4, run: I.down('sprint') }, p0 = H.phase;
      for (acc += dt; acc >= STEP; acc -= STEP) { H.step(STEP, k); if (H.events.length) heard(); }
      /* the hour goes on, and the light goes a little faster than the hour: one looks at it only three times */ const u = Math.min(1.1, (H.clock - 45) / 15); w.hour = 15.75 + 1.15 * u; me.t += dt; his.t += dt; show(dt); eye(dt); hum(dt);
      /* only the key is named, and only while nobody has found it */ if (H.phase !== p0) { wait = 0; asked = false; } wait += dt; idle = k.lean ? 0 : idle + dt; if (k.lean) { if (asked) g.ui.say(''); asked = true; } const over = H.phase === 'down' ? 1.6 : H.phase === 'fill' ? 3.2 : 0.9; if (!asked && H.round === first && ['down', 'fill', 'stair', 'tip'].includes(H.phase) && wait > over) { asked = true; g.ui.say(I.label('fwd')); } if (H.phase !== p0) g.ui.say('');
      /* between two rounds it is dark for a moment */ const dim = (H.phase === 'back' && H.pt > 1.65) || (H.phase === 'ring' && H.pt > 0.9 + 4 * BETWEEN - 0.5); if (dim !== dimmed) { dimmed = dim; g.fade(dim ? 1 : 0, DARK); }
      if (I.down('use') && idle > 1.2 && H.phase !== 'hang' && H.phase !== 'ring' && H.phase !== 'sleep') gone = true; return gone || H.phase === 'end';
    };
    yield* g.cut(() => { const [X, Y, Z] = gone ? out(0.4, 0, 1) : out(4.2, 0, -6.9); undo(); g.rope = null; g.cutCam = null; g.camSnap = 0; g.ui.letterbox(false); w.hour = gone ? Math.min(23.9, 15.75 + 0.1 * H.round) : 16 + H.late / 60; o.dark(); const yaw = (gone ? Math.PI / 2 : -Math.PI / 2) + F6.ry; g.pl.place(X, Y + 0.05, Z, yaw); g.yaw = yaw + Math.PI; g.pitch = -0.1; }, DARK);
    return gone ? null : { late: H.late };
  } finally { undo(); team.busy = 0; g.cutCam = null; g.ui.letterbox(false); g.ui.say(''); g.fade(0, DARK); }
}
void TOP; void DECK; void mix; void track; void into; export type { Actor };
