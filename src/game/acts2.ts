// What the things do in the second five houses (rooms: src/models/plans2.ts, words: src/data/houses2.ts, who is in: lodgers.ts).
import * as THREE from 'three';
import { clamp, damp, lerp, smooth, wrapAngle } from '../core/math';
import { ROOM2 } from '../data/houses2';
import { BELLS, by, LOAF, MOUTH, OV, rootAt, rootT } from '../models/plans2';
import { deepOf } from '../models/rooms';
import { type Act, flag, next, pages, part, rest, tell } from './act';
import type { Actor } from './actors';
import type { Kit } from '../models/kit';
import type { Co } from './game';
import type { Homes, Live, Use } from './houses';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P0 = V(0, 0, 0), S1 = V(1, 1, 1);
/** A point of the room in the world. */
const spot = (h: Homes, q: Live, x: number, y: number, z: number) => { const [X, Z] = h.at(q.d, x, z); return V(X, deepOf(q.i) + y, Z); };
/** The eye goes somewhere for a moment, and what happens there is told afterwards. */
const show = (h: Homes, p: THREE.Vector3, l: THREE.Vector3, f: number, wait: () => boolean, then: () => void) => { const g = h.g; g.state = 'cine'; g.ui.letterbox(true); g.run((function* (): Co { let t = 0; g.cutCam = { p, l, f, k: 1e3, own: true }; yield 0.25; yield () => wait() || (t += 1 / 60) > 7; yield 0.5; g.state = 'play'; g.inp.flush(); then(); })()); };

// ───────── the root: a counter that waits on the tables by itself
interface Cup { o: THREE.Object3D; x: number; to: number; v: number; k: number; lane: number; side: number; s: 'off' | 'go' | 'stand' | 'drop'; t: number; who: string }
const CUPS = new WeakMap<Live, Cup[]>(), TOP = -1.62, EDGE = 2.98, SEATED = ['s1', 's2', 's3'];
/** Off it goes: how hard, how far, and on whose side it comes to a stand. */
function send(h: Homes, q: Live, who: string, to: number, side: number, k = 1): Cup | undefined { const c = CUPS.get(q)?.find(c => c.s === 'off'); if (!c) return; Object.assign(c, { who, to, side, k, x: TOP, v: 0.2, lane: 0.02, s: 'go', t: 0 }); const p = spot(h, q, TOP, 1, -1.2); h.g.au.play('bowl-4', p.x, p.y, p.z, 0.35); return c; }
const root: Act = {
  *make(h, q, put) {
    const L: Cup[] = []; for (let i = 0; i < 6; i++) { const c = [0x7f97a0, 0xc9b48a, 0x8a5a44, 0x9aa67a, 0xd8cdb4, 0x5f7f86][i], o = part(h, '', [], k => { k.g.lathe([[0.03, 0], [0.046, 0.012], [0.06, 0.07], [0.058, 0.105], [0.048, 0.105], [0.044, 0.08], [0, 0.078]], 12, [c, c, c, 0xe6dcc0, 0xe6dcc0, 0x6f8a4a, 0x6f8a4a]); if (i === 2) k.g.box(0.014, 0.012, 0.012, 0xe6dcc0, 0.055, 0.094, 0); }); put('cup' + i, o, [0, 0, 0, 0]); o.visible = false; L.push({ o, x: 0, to: 0, v: 0, k: 1, lane: 0, side: 0, s: 'off', t: 0, who: '' }); yield; } CUPS.set(q, L);
    put('peg', part(h, '', [], k => { k.g.cyl(0.018, 0.012, 0.17, 7, 0xb5342c, 0, 0, 0); k.g.cyl(0.026, 0.026, 0.02, 7, 0xc8443a, 0, 0.17, 0); k.g.box(0.12, 0.075, 0.004, 0xefe6cc, 0.07, 0.085, 0); for (let i = 0; i < 2; i++) k.g.box(0.08, 0.007, 0.003, 0x4a3a30, 0.07, 0.105 + i * 0.022, 0.004); }), q.room!.spots.peg); yield; q.n.next = 3;
  },
  tick(h, q, dt) {
    const g = h.g, n = q.n, S = q.room!.spots, L = CUPS.get(q)!, up = h.lodgers.who('host'), here = SEATED.filter(s => h.lodgers.who(s)); q.bits.peg.visible = !flag(h, 'home_peg');
    if (n.full !== here.length * 10 + (up ? 1 : 0)) { /* whoever is here has something before them, and whoever has gone has not */ n.full = here.length * 10 + (up ? 1 : 0); for (const c of L) if (c.s === 'stand' && SEATED.includes(c.who) && !here.includes(c.who)) c.s = 'off'; if (here.length && (g.state === 'cine' || !n.begun)) for (const s of here) if (!L.some(c => c.who === s && c.s !== 'off') && !(s === 's3' && h.lodgers.who(s)?.who.id === 'liang' && flag(h, 'home_root') < 2)) { const c = L.find(c => c.s === 'off'); if (c) Object.assign(c, { who: s, s: 'stand', x: S[s][0] + 0.2, to: S[s][0] + 0.2, side: -0.11, lane: -0.11, t: Math.random() * 12 }); } n.begun = 1; }
    if (up && g.state !== 'cine' && (n.next -= dt) < 0) { n.next = 5 + Math.random() * 6; const s = here.find(s => !L.some(c => c.who === s && c.s !== 'off') && !(h.lodgers.who(s)!.who.id === 'liang' && flag(h, 'home_root') < 2)); if (s) send(h, q, s, S[s][0] + 0.2, -0.11); else if (!L.some(c => c.s === 'go')) { const old = L.filter(c => c.s === 'stand' && c.t > 16 && c.who !== 'you').sort((a, b) => b.t - a.t)[0]; if (old) { old.s = 'go'; old.to = 9; old.side = 0.02; old.v = 0.3; old.who = ''; } else send(h, q, '', 9, 0.02); } }
    for (const c of L) {
      c.t += dt; c.o.visible = c.s !== 'off'; if (c.s === 'off') continue; let y = 0, z = 0;
      if (c.s === 'go') { const D = c.to - c.x, want = Math.min(1.5 * c.k, Math.sqrt(Math.max(0, 2 * 0.62 * D)) + 0.02); c.v = damp(c.v, want, c.v < want ? 2.2 : 12, dt); c.x = Math.min(c.to, c.x + c.v * dt); c.lane = damp(c.lane, D < 0.5 ? c.side : 0.02, 4, dt); if (D < 0.012) { c.s = 'stand'; c.t = 0; const p = spot(h, q, c.x, 0.7, -0.9); g.au.play('bowl-2', p.x, p.y, p.z, 0.25); } else if (c.x > EDGE) { c.s = 'drop'; c.t = 0; } }
      if (c.s === 'drop') { const a = rootAt(rootT(EDGE)), u = clamp(c.t / 0.34), b = S.basket; c.o.position.set(lerp(EDGE, b[0], u), lerp(a.top, 0.3, u) + 0.5 * u * (1 - u), lerp(a.z + c.lane, b[2], u)); c.o.rotation.set(2.4 * u, c.t, 0.6 * u); if (u >= 1 && c.t - dt < 0.34) { const p = spot(h, q, b[0], 0.4, b[2]); g.au.play('latch', p.x, p.y, p.z); } if (c.t > 1.2) c.s = 'off'; continue; }
      const a = rootAt(rootT(c.x)), b = rootAt(rootT(c.x + 0.1)); y = a.top - 0.006 - Math.abs(c.lane) * 0.16; z = a.z + c.lane; c.o.position.set(c.x, y, z); c.o.rotation.set(0, c.x * 2.1 + c.side * 9, Math.atan2(b.top - a.top, 0.1) * 0.8 + (c.s === 'go' ? 0.02 * Math.sin(c.t * 31) : 0));
    }
  },
  uses(h, q, put) {
    const g = h.g, f = g.s.flags, S = q.room!.spots, T = ROOM2.root, L = CUPS.get(q)!, up = h.lodgers.who('host');
    put('seat', 1.15, 'Have tea', () => { for (const c of L) if (c.who === 'you') c.s = 'off'; if (up) { send(h, q, 'you', S.seat[0] + 0.12, 0.13); rest(h, q, 'seat', T.tea); } else rest(h, q, 'seat', T.cold); });
    if (f.home_root === 1 && h.lodgers.who('s3')?.who.id === 'liang') put('top', 1.5, 'Send a cup down', () => {
      let i = -1; h.sitAt(q, 'top'); g.talk('you', function* () { yield '*~n A cup, full, and quite calm. Down at the far end sits Liang Qu, and reads.'; i = (yield T.ways) as number; }, () => {
        for (const c of L) if (c.s === 'go' && c.who !== 'you') c.s = 'off'; const c = i === 0 ? send(h, q, 'l', 0.12, 0.02, 0.55) : i === 1 ? send(h, q, 's3', S.s3[0] + 0.12, -0.08, 1) : send(h, q, '', 9, 0.02, 1.9); if (!c) return; h.sat = null;
        show(h, spot(h, q, -0.55, 1.72, 0.75), spot(h, q, 1.25, 0.72, -0.95), 46, () => c.s === 'stand' || c.s === 'off', () => { g.cutCam = null; g.camSnap = 0; if (i === 1) { f.home_root = 2; g.au.play('found'); g.save(); } h.sitAt(q, 'top'); g.talk('you', function* () { yield* i === 0 ? T.slow : i === 1 ? T.right : T.fast; }, () => { if (i === 0) c.s = 'off'; }); });
      });
    }, 3);
    put('marks', 1.0, 'Look at the rings on the wall', () => tell(h, ...T.marks)); put('saw', 0.9, 'Look at the saw', () => tell(h, ...T.saw)); put('cups', 1.2, 'Look at the cups', () => tell(h, ...T.cups)); put('basket', 1.1, 'Look into the basket', () => tell(h, ...T.basket)); put('pegat', 0.9, f.home_peg ? 'Look at the hole in the root' : 'Read the red peg', () => tell(h, ...(f.home_peg ? T.pegged : T.peg)));
  },
};

// ───────── the bells: whatever hangs here moves when somebody goes by, and makes no sound
const SWING = new WeakMap<Live, { m: THREE.InstancedMesh[][]; a: Float32Array; far: Float32Array; hit: number; t: number }>(), WOOL = [0xb9b0a2, 0xa08c74, 0xc9c2b2], SMALL = BELLS.length - 1;
const bells: Act = {
  *make(h, q) {
    const m: THREE.InstancedMesh[][] = []; for (let c = 0; c < 3; c++) { const n = BELLS.filter((_, i) => i % 3 === c).length, L: THREE.InstancedMesh[] = []; part(h, 'pbell', [WOOL[c]]).traverse(o => { const k = o as THREE.Mesh; if (k.isMesh) { const i = new THREE.InstancedMesh(k.geometry, k.material, n); i.frustumCulled = false; q.stage.add(i); L.push(i); } }); m.push(L); yield; }
    const far = new Float32Array(BELLS.length), [x, y, z] = BELLS[SMALL]; BELLS.forEach((b, i) => { far[i] = Math.hypot(b[0] - x, b[1] - y, b[2] - z); }); SWING.set(q, { m, a: new Float32Array(BELLS.length).fill(0.05), far, hit: -1, t: 0 });
  },
  tick(h, q, dt) {
    const s = SWING.get(q)!, g = h.g, t = g.w.time, p = g.pl.p, c = Math.cos(q.d.ry), e = Math.sin(q.d.ry), [ox, oz] = h.at(q.d, 0, 0), dx = p.x - ox, dz = p.z - oz, x = dx * c - dz * e, z = dx * e + dz * c, v = Math.min(3, g.pl.speed); if (s.hit >= 0) s.hit += dt; if ((s.t -= dt) > 0) return; const step = 1 / 24 - s.t; s.t = 1 / 24;
    for (let i = 0; i < BELLS.length; i++) {
      const b = BELLS[i], d = Math.hypot(b[0] - x, (b[1] - 1.6) * 0.7, b[2] - z); let a = s.a[i] * Math.exp(-step * 0.32); if (v > 0.3 && d < 1.7) a = Math.min(0.42, a + (1.7 - d) * v * step * 0.42); if (s.hit >= 0 && s.hit * 2.6 > s.far[i] && (s.hit - 0.12) * 2.6 < s.far[i]) a = Math.min(0.5, a + 0.22); s.a[i] = Math.max(a, 0.012); const w = 5.4 - b[3] * 1.5, f = i * 2.4;
      M.compose(P0.set(b[0], b[1], b[2]), Q.setFromEuler(E.set(s.a[i] * Math.sin(t * w + f), f, s.a[i] * 0.7 * Math.sin(t * w * 0.93 + f * 1.7))), S1.setScalar(b[3])); for (const m of s.m[i % 3]) m.setMatrixAt(Math.floor(i / 3), M);
    } for (const L of s.m) for (const m of L) m.instanceMatrix.needsUpdate = true; if (s.hit > 5) s.hit = -1;
  },
  uses(h, q, put) {
    const g = h.g, f = g.s.flags, T = ROOM2.bells, on = f.soft === 1; put('bells', 1.4, 'Look up at the bells', () => next(h, 'bells', T.bells)); put('note', 0.9, 'Read what is on the door', () => tell(h, ...T.note)); put('book', 1.2, 'Read in the book', () => pages(h, T.book)); put('hollow', 1.3, 'Look at the bed', () => tell(h, ...T.hollow)); put('clock', 1.0, 'Look at the clock', () => tell(h, ...T.clock)); put('sticks', 1.0, 'Look at the sticks', () => tell(h, ...T.sticks)); put('mugs', 1.0, 'Look at the mugs', () => tell(h, ...T.mugs));
    put('soles', 1.1, on ? 'Put the soles back' : 'Tie felt under your shoes', () => { f.soft = on ? 0 : 1; g.au.play('cloth'); tell(h, ...(on ? T.off : T.soles)); g.save(); }, 1);
    put('untie', 1.2, 'Take the wool off one bell', () => g.talk('you', function* () { yield '*~n ' + T.ask; if (yield T.yes) { yield T.left; return; } yield T.rung[0]; const b = BELLS[SMALL], p = spot(h, q, b[0], b[1], b[2]); g.au.play('bowl-5', p.x, p.y, p.z, 0.8); SWING.get(q)!.hit = 0; SWING.get(q)!.a[SMALL] = 0.5; yield T.rung[1]; yield T.rung[2]; if (g.w.hour > 19.5 || g.w.hour < 5.5) yield T.rungnight; f.home_bell = 1; }, () => g.save()));
  },
};

// ───────── the oven: three mouths, one fire
const BROWN = [0xe8d3a4, 0xc4833c, 0x3a2c26], DONE = [9, 26] as const;
/** Her vault from inside, whole: it is only there while somebody looks in, the packed oven has left out what one cannot see from the room. */
const VAULT: [number, number][] = [[0.915, 1.2], [1.05, 1.21], [1.38, 1.12], [1.68, 0.86], [1.86, 0.45], [1.9, 0.02]], wide = (y: number) => { let i = 0; while (i < VAULT.length - 2 && y > VAULT[i + 1][0]) i++; const [a, r] = VAULT[i], [b, s] = VAULT[i + 1]; return lerp(r, s, clamp((y - a) / (b - a))); };
function vault(k: Kit) {
  const g = k.g, C: [number, number][] = [], W = 0.41, arch = (x: number) => 1.12 + 0.33 * Math.sqrt(Math.max(0, 1 - (x / W) ** 2)), R = 1.2, e = Math.asin(W / R), col = (i: number, j: number) => [0x8f4a2c, 0x9c5432, 0xa85e38, 0x86442a][(i * 7 + j * 5 + (i * j) % 3) % 4]; for (const m of MOUTH) { for (let i = 0; i <= 12; i++) { const a = -e + 2 * e * i / 12; C.push([m + a, arch(R * Math.sin(a))]); } for (let i = 0; i <= 8; i++) C.push([m + e + (Math.PI * 2 / 3 - 2 * e) * i / 8, 0.915]); }
  const at = (c: number, j: number): [number, number, number] => { const [a, y0] = C[c % C.length], y = lerp(y0, 1.9, j / 7), r = wide(y); return [Math.sin(a) * r, y, Math.cos(a) * r]; }; for (let c = 0; c < C.length; c++) for (let j = 0; j < 7; j++) g.quad(at(c + 1, j), at(c, j), at(c, j + 1), at(c + 1, j + 1), col(c >> 1, j));
  for (const m of MOUTH) { const s = Math.sin(m), o = Math.cos(m), P = (x: number, y: number, z: number): [number, number, number] => [x * o + z * s, y, -x * s + z * o], L: [number, number][] = [[W, 0.915]]; for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI; L.push([W * Math.cos(t), 1.12 + 0.33 * Math.sin(t)]); } L.push([-W, 0.915]); for (let i = 0; i + 1 < L.length; i++) { const [x, y] = L[i], [u, v] = L[i + 1], d = (x: number, y: number) => Math.sqrt(Math.max(0, wide(y) ** 2 - x * x)) - 0.01; g.quad(P(x, y, d(x, y)), P(x, y, 1.46), P(u, v, 1.46), P(u, v, d(u, v)), i % 2 ? 0x7a3d26 : 0x874630); } }
}
/** The three at work stand where their faces are framed by their own doors, for as long as one looks in. */
function through(h: Homes, q: Live, k: number, then: (n: number) => void) {
  const g = h.g, [ex, ez] = by(k, 1.62), eye = spot(h, q, ex, 1.2, ez), was: [Actor, number, number, number, number, boolean | undefined, Actor['pose']][] = []; for (const j of [0, 1, 2]) { const a = j === k ? undefined : h.lodgers.who('b' + j); if (!a) continue; was.push([a, a.x, a.y, a.z, a.yaw, a.sits, a.pose]); const [mx, mz] = by(j, 1.3), dx = mx - ex, dz = mz - ez, L = Math.hypot(dx, dz), x = mx + dx / L * 0.72, z = mz + dz / L * 0.72, P = spot(h, q, x, 0, z), top = a.rig ? a.rig.hy * 1.72 : 1.5; g.w.actors.place(a, P.x, P.y + 1.2 - top, P.z, Math.atan2(eye.x - P.x, eye.z - P.z)); a.pose = 'idle'; a.sits = true; }
  const n = was.length; q.bits.vault.visible = true; g.ui.letterbox(true); g.state = 'cine'; g.run((function* (): Co { g.hidePl = true; g.cutCam = { p: eye, l: spot(h, q, OV[0], 1.13, OV[1]), f: 56, k: 1e3, own: true }; yield 1.1; g.state = 'play'; const T = ROOM2.oven; g.talk('you', function* () { g.cutCam = { p: eye, l: spot(h, q, OV[0], 1.13, OV[1]), f: 56, k: 60, own: true }; yield* n ? T.look : T.alone; }, () => { q.bits.vault.visible = false; g.cutCam = null; g.camSnap = 0; g.hidePl = false; for (const [a, x, y, z, r, s, p] of was) { g.w.actors.place(a, x, y, z, r); a.sits = s; a.pose = p; } then(n); }); })());
}
const oven: Act = {
  *make(h, q, put) { put('vault', part(h, '', [], vault), [OV[0], 0, OV[1], 0]); q.bits.vault.visible = false; yield; for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) { const o = part(h, LOAF[k], [BROWN[c]]), [x, z] = by(k, 1.12, -0.12); put('l' + k + c, o, [x, 0.935, z, k]); o.visible = false; if (c === 1) yield; } for (let k = 0; k < 3; k++) { const o = part(h, LOAF[k], [0xe0c08a]); put('b' + k, o, [0, 0, 0, 0]); o.visible = false; yield; } q.n.in = 0; },
  tick(h, q, dt) {
    const g = h.g, n = q.n, B = q.bits; if (n.in) n.age += dt; const as = n.in ? n.age < DONE[0] ? 0 : n.age < DONE[1] ? 1 : 2 : -1; for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) B['l' + k + c].visible = n.in === k + 1 && c === as; if (as === 2 && !n.black) { n.black = 1; g.ui.hint('It smells of charcoal.', 4); } if (!n.in) n.black = 0;
    for (let k = 0; k < 3; k++) { /* they work: the board goes in and comes out, now and then they turn to the table and look over what they have */ const a = h.lodgers.who('b' + k); if (!a) { B['b' + k].visible = false; continue; } if (g.state === 'cine' && g.hidePl) continue; const u = ((g.w.time + k * 7.3) % 22) / 22, table = u > 0.74; a.pose = table ? 'idle' : 'sweep'; const s = q.room!.spots['b' + k]; a.hyaw = q.d.ry + s[3] + (table ? Math.PI + 0.3 : 0); if (!table && g.talkId !== a.who.id) a.yaw += wrapAngle(a.hyaw - a.yaw) * Math.min(1, dt * 5); B['b' + k].visible = false; }
  },
  uses(h, q, put) {
    const g = h.g, f = g.s.flags, T = ROOM2.oven, n = q.n; for (let k = 0; k < 3; k++) {
      if (n.in === k + 1) put('m' + k, 1.2, 'Take your loaf out', () => { const as = n.age < DONE[0] ? 0 : n.age < DONE[1] ? 1 : 2; n.in = 0; f.home_loaf = k + 1; f.loaf_as = as; f.loaf_new = k + 1; g.au.play('found'); g.pl.stamina = g.pl.maxStamina; tell(h, T.out[as], ...(as < 2 ? [T.eat] : [])); g.save(); }, 2); else put('m' + k, 1.2, 'Look into the oven', () => through(h, q, k, () => {}));
      put('t' + k, 1.0, n.in ? 'See how your loaf is doing' : 'Put in a loaf', () => { if (n.in) { tell(h, '*~n ' + T.wait[n.age > DONE[0] ? 1 : 0]); return; } n.in = k + 1; n.age = 0; g.au.play('cloth'); tell(h, T.in[k]); });
    } put('rack', 1.5, 'Look at the loaves', () => tell(h, ...T.rack)); put('coats', 1.6, 'Look at the coats', () => tell(h, ...T.coats)); put('dough', 1.2, 'Look at the bowls', () => tell(h, ...T.dough));
  },
};

// ───────── the ship
const ship: Act = {
  /* the smoke of the funnel: three small heads, one after the other, that go up, swell and are gone (the dust of the world lies on the ground) */
  *make(h, q, put) { for (let i = 0; i < 3; i++) put('s' + i, part(h, '', [], k => { k.g.unit = '0'; for (const [x, y, z, r] of [[0, 0, 0, 0.1], [0.085, 0.045, 0.02, 0.075], [-0.075, 0.055, -0.01, 0.07], [0.01, 0.105, 0.03, 0.07]]) k.g.blob(r, [0xefe8da, 0xe6dece, 0xf4eee2][i], x, y, z, 0.9); }), q.room!.spots.funnel); },
  tick(h, q) { const f = q.room!.spots.funnel, w = h.g.w; for (let i = 0; i < 3; i++) { const t = (w.time * 0.32 + i / 3) % 1, o = q.bits['s' + i], s = smooth(0, 0.35, t) * (1 - smooth(0.62, 1, t)) * (0.75 + 0.75 * t); o.visible = s > 0.02; o.scale.setScalar(Math.max(0.02, s)); o.position.set(f[0] + 0.05 * Math.sin(t * 5 + i * 2) + 0.1 * t, f[1] - 0.02 + 0.85 * t, f[2] + 0.04 * Math.sin(t * 4 + i)); o.rotation.y = i * 2 + t; } },
  uses(h, q, put) {
    const g = h.g, f = g.s.flags, T = ROOM2.ship, cap = h.lodgers.who('deck'); put('list', 1.2, 'Read the list by the door', () => tell(h, ...T.list)); put('letters', 0.9, 'Open the letterbox', () => tell(h, ...T.letters)); put('wheel', 1.0, 'Turn the wheel', () => { g.au.play('door'); next(h, 'wheel', T.wheel); }); put('fish', 1.2, 'Look at the fish on the wall', () => tell(h, ...T.wall));
    put('knock', 0.9, 'Knock on her side', () => { g.au.play('knock'); if (cap) g.talk('w3', function* () { yield* T.knock; }); else tell(h, ...T.hollow); });
    put('bed', 1.2, 'Lie down in the ship', () => h.wait(q, 'bed', 'Not now.', T.bed, undefined, () => { f.home_ship = 1; const c = h.lodgers.who('deck'); if (c && g.w.hour < 12) g.talk('w3', function* () { yield* T.land; }); }));
  },
};

// ───────── the goose
interface Bird { o: THREE.Object3D; head: THREE.Object3D; yaw: number; bow: number; bite: number }
function bird(h: Homes): Bird { const o = new THREE.Group(), head = part(h, 'goosehead'); head.position.set(0, 0.2, 0.2); o.add(part(h, 'goose'), head); return { o, head, yaw: 0, bow: 0, bite: 0 }; }
/** She looks at whoever comes in, and does not stop. */
function look(b: Bird, dt: number, t: number, dir: number | null) { b.bow = Math.max(0, b.bow - dt); b.bite = Math.max(0, b.bite - dt); const to = dir === null ? 0.5 * Math.sin(t * 0.31) : clamp(dir, -2.3, 2.3); b.yaw = damp(b.yaw, to, 5, dt); const w = b.bow > 0 ? smooth(0, 0.35, 1.6 - b.bow) * smooth(0, 0.35, b.bow) : 0, s = b.bite > 0 ? Math.sin(Math.PI * b.bite / 0.24) : 0; b.head.rotation.set(0.75 * w + 0.5 * s, b.yaw, 0.02 * Math.sin(t * 1.3), 'YXZ'); b.head.position.set(0.14 * s * Math.sin(b.yaw), 0.2 - 0.05 * w, 0.2 + 0.14 * s * Math.cos(b.yaw)); }
const BIRD = new WeakMap<Live, Bird>(), byDay = (h: number) => h > 7 && h < 19;
/** Is she in her bed, or outside with him? */
const inBed = (h: Homes) => flag(h, 'home_goose') < 2 || !byDay(h.g.w.hour);
const goose: Act = {
  *make(h, q, put) { const b = bird(h); put('goose', b.o, q.room!.spots.goose); BIRD.set(q, b); },
  tick(h, q, dt) { const b = BIRD.get(q)!, g = h.g, s = q.room!.spots.goose, p = spot(h, q, s[0], 0, s[2]); b.o.visible = inBed(h); look(b, dt, g.w.time, wrapAngle(Math.atan2(g.pl.p.x - p.x, g.pl.p.z - p.z) - q.d.ry - s[3])); },
  uses(h, q, put) {
    const g = h.g, f = g.s.flags, T = ROOM2.goose, b = BIRD.get(q)!; if (!inBed(h)) put('bow', 1.2, 'Look at the bed', () => tell(h, ...T.out)); else if (flag(h, 'home_goose')) put('bow', 1.2, 'Bow', () => { h.sitAt(q, 'bow'); b.bow = 1.6; tell(h, ...T.again); });
    else put('bow', 1.2, 'Pay your respects', () => { h.sitAt(q, 'bow'); g.talk('you', function* () {
      yield '*~n She sits quite still, and looks. One does not know with which eye.'; for (;;) { const i = (yield T.what) as number; if (i === 0) { b.bow = 1.6; yield T.bow; if (yield T.lower) { yield T.left; continue; } b.bow = 1.6; yield* T.low; f.home_goose = 1; g.au.play('found'); return; } if (i === 1) yield T.cold; else if (i === 2) { b.bite = 0.24; g.au.play('hit'); yield* T.bite; } else return; }
    }, () => g.save()); }, 1);
    put('portrait', 1.1, 'Look at the picture', () => tell(h, ...T.portrait)); put('mat', 1.0, 'Look at the mat', () => tell(h, ...T.mat)); put('ledger', 1.0, 'Read in the ledger', () => pages(h, T.ledger)); put('holes', 1.0, 'Look into the pigeonholes', () => tell(h, ...T.holes)); put('kettle', 1.0, 'Look at the hat', () => tell(h, ...T.kettle));
  },
};
/** By day she has a cushion next to Dobb. */
let out: Bird | null = null; const STALL = { x: -297.6, z: -326.2, y: NaN, ry: -0.6 };
export function abroad2(h: Homes, dt: number) {
  const g = h.g, f = g.s.flags, p = g.pl.p; g.pl.soft = g.w.actors.herds.soft = f.soft === 1;
  const on = flag(h, 'home_goose') >= 2 && byDay(g.w.hour) && !h.in && !g.w.ph.indoor && Math.hypot(STALL.x - p.x, STALL.z - p.z) < 160; if (on && !out) { out = bird(h); const box = part(h, '', [], k => { k.g.box(0.62, 0.4, 0.52, 0x8a6a49, 0, 0, 0); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.g.box(0.64, 0.09, 0.02, [0xa07c54, 0x94714e][i % 2], 0, 0.04 + i * 0.13, s * 0.262); k.g.box(0.68, 0.03, 0.58, 0x9a7a58, 0, 0.4, 0); k.part('cushion', 0, 0.42, 0, 0, 1.0, [0x8a4353]); k.g.box(0.1, 0.006, 0.03, 0xf4eee0, 0.24, 0.436, 0.2); k.g.cyl(0.012, 0.012, 0.02, 7, 0x7f9a4c, 0.3, 0.43, 0.2); }); box.position.y = -0.54; out.o.add(box); g.w.sc.add(out.o); }
  if (!out) return; out.o.visible = on; if (!on) return; if (Number.isNaN(STALL.y)) STALL.y = g.w.ph.ground(STALL.x, STALL.z, g.w.t.height(STALL.x, STALL.z) + 1.2, 0.3).y; out.o.position.set(STALL.x, STALL.y + 0.54, STALL.z); out.o.rotation.y = STALL.ry; const d = Math.hypot(p.x - STALL.x, p.z - STALL.z); look(out, dt, g.w.time, d < 9 ? wrapAngle(Math.atan2(p.x - STALL.x, p.z - STALL.z) - STALL.ry) : null);
}
/** What there is to do with her out there. */
export function street(h: Homes, L: Use[]) { const p = h.g.pl.p; if (out?.o.visible && Math.hypot(STALL.x - p.x, STALL.z - p.z) < 2.6) L.push({ x: STALL.x, y: STALL.y, z: STALL.z, r: 2.2, label: 'Bow', pri: 1, fn: () => { out!.bow = 1.6; h.g.pl.yaw = Math.atan2(STALL.x - p.x, STALL.z - p.z); next(h, 'street', ROOM2.goose.street); } }); }
export const MORE: Record<string, Act> = { root, bells, oven, ship, goose };
