// What the things do in the last four houses of the delta (rooms: src/models/plans3.ts, words: src/data/houses3.ts, shadow figures: src/models/puppets.ts), and what comes of it out of doors.
import * as THREE from 'three';
import { clamp, damp, lerp, smooth, wrapAngle } from '../core/math';
import { AFTER, play, ROOM3, tuneOf, verdict, WEATHER } from '../data/houses3';
import { trueAt } from '../core/origin';
import { deepOf } from '../models/rooms';
import { CLOTH, FOUR, HERS, HIS, NEST, SHEETS, WIRES } from '../models/plans3';
import { carve, figure, paint, Sheet, still } from '../models/puppets';
import { type Act, flag, next, pages, part, rest, tell } from './act';
import type { Actor } from './actors';
import type { Co } from './game';
import type { Homes, Live, Use } from './houses';
import type { Kit } from '../models/kit';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P0 = V(0, 0, 0), S1 = V(1, 1, 1), TAU = Math.PI * 2;
const spot = (h: Homes, q: Live, x: number, y: number, z: number) => { const [X, Z] = h.at(q.d, x, z); return V(X, deepOf(q.i) + y, Z); };
/** Where the hero is, in the frame of the room. */
const here = (h: Homes, q: Live) => { const p = h.g.pl.p, c = Math.cos(q.d.ry), e = Math.sin(q.d.ry), [ox, oz] = h.at(q.d, 0, 0), dx = p.x - ox, dz = p.z - oz; return { x: dx * c - dz * e, z: dx * e + dz * c }; };
/** A place of the world, in the frame of the room. */
const EYE = V(0, 0, 0), inRoom = (h: Homes, q: Live, v: THREE.Vector3) => { const c = Math.cos(q.d.ry), e = Math.sin(q.d.ry), [ox, oz] = h.at(q.d, 0, 0), dx = v.x - ox, dz = v.z - oz; return v.set(dx * c - dz * e, v.y - deepOf(q.i), dx * e + dz * c); };
/** Many of one thing, in one or two meshes. */
/** Something of our own, in as few meshes as it can be. */
const own = (h: Homes, f: (k: Kit) => void) => part(h, '', [], k => { k.g.unit = '0'; f(k); });
const many = (h: Homes, q: Live, n: number, f: (k: Kit) => void) => { const L: THREE.InstancedMesh[] = []; own(h, f).traverse(o => { const k = o as THREE.Mesh; if (k.isMesh && k.visible) { const i = new THREE.InstancedMesh(k.geometry, k.material, n); i.frustumCulled = false; q.stage.add(i); L.push(i); } }); return { L, set: (i: number, m: THREE.Matrix4) => { for (const a of L) a.setMatrixAt(i, m); }, done: () => { for (const a of L) a.instanceMatrix.needsUpdate = true; } }; };
/** Said while the eye is somewhere of its own. */
const seen = (h: Homes, p: THREE.Vector3, l: THREE.Vector3, f: number, lines: string[], then?: () => void) => { const g = h.g; g.talk('you', function* () { g.cutCam = { p, l, f, k: 1e3, own: true }; yield* lines; }, () => { g.cutCam = null; g.camSnap = 0; then?.(); }); };

// ───────── the house of strings
interface Harp { mesh: THREE.Mesh[]; base: Float32Array[]; of: Uint8Array[]; u: Float32Array[]; a: Float32Array; t: Float32Array; dir: [number, number, number][]; wait: Float32Array }
const HARP = new WeakMap<Live, Harp>();
/** Evening and morning the wood is damp, and all of it stands half a note lower. */
export const damp_ = (hour: number) => (hour > 18.6 && hour < 23) || (hour > 4.5 && hour < 8.2);
function pluck(h: Homes, q: Live, i: number, v = 1, to?: THREE.Vector3) { const H = HARP.get(q)!, w = WIRES[i], g = h.g; H.a[i] = Math.max(H.a[i], 0.075 * v); H.t[i] = 0; const p = to ?? spot(h, q, w.a[0], 1.4, w.a[2]), n = i < 5 ? i : (i * 3 + 2) % 5; g.au.play('string-' + (n + (damp_(g.w.hour) ? 5 : 0)), p.x, p.y, p.z, v); }
const strings: Act = {
  *make(h, q) {
    const o = own(h, k => { for (const [i, w] of WIRES.entries()) { const P: [number, number, number][] = []; for (let j = 0; j <= 16; j++) { const u = j / 16; P.push([lerp(w.a[0], w.b[0], u), lerp(w.a[1], w.b[1], u), lerp(w.a[2], w.b[2], u)]); } k.g.tube(P, w.r, w.r, i < 5 ? 6 : 4, i < 5 ? [0xd8b070, 0xdcb878, 0xe2c284, 0xe8cd94, 0xf0daa6][i] : i === WIRES.length - 1 ? 0xf4ecd6 : [0xcdb98c, 0xbfa878, 0xd6c49a][i % 3]); } }); q.stage.add(o); yield;
    const H: Harp = { mesh: [], base: [], of: [], u: [], a: new Float32Array(WIRES.length), t: new Float32Array(WIRES.length), dir: [], wait: new Float32Array(WIRES.length) };
    for (const w of WIRES) { const d = V(w.b[0] - w.a[0], w.b[1] - w.a[1], w.b[2] - w.a[2]).normalize(), s = V(d.y, -d.x, 0.35).cross(d).cross(d).normalize(); H.dir.push([s.x, s.y, s.z]); }
    o.traverse(m => { const k = m as THREE.Mesh; if (!k.isMesh) return; const A = k.geometry.attributes.position as THREE.BufferAttribute, n = A.count, of = new Uint8Array(n), us = new Float32Array(n); for (let i = 0; i < n; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i); let best = 9; for (let j = 0; j < WIRES.length; j++) { const { a, b } = WIRES[j], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], u = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz)), e = Math.abs(Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u, z - a[2] - dz * u) - WIRES[j].r); if (e < best) { best = e; of[i] = j; us[i] = u; } } } A.setUsage(THREE.DynamicDrawUsage); k.frustumCulled = false; H.mesh.push(k); const P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { P[i * 3] = A.getX(i); P[i * 3 + 1] = A.getY(i); P[i * 3 + 2] = A.getZ(i); } H.base.push(P); H.of.push(of); H.u.push(us); }); HARP.set(q, H);
  },
  tick(h, q, dt) {
    const g = h.g, H = HARP.get(q)!; g.s.flags.damp = damp_(g.w.hour) ? 1 : 0; let on = false;
    if (g.state === 'play' && g.pl.speed > 0.4) { const p = here(h, q); for (let i = 5; i < WIRES.length - 1; i++) { if ((H.wait[i] -= dt) > 0) continue; const { a, b } = WIRES[i]; for (let j = 0; j <= 12; j++) { const u = j / 12, y = lerp(a[1], b[1], u); if (y < 0.1 || y > 1.75) continue; if (Math.hypot(lerp(a[0], b[0], u) - p.x, lerp(a[2], b[2], u) - p.z) < 0.27) { H.wait[i] = 1.6; pluck(h, q, i, 0.32, g.pl.p.clone()); break; } } } }
    { const i = WIRES.length - 1; if ((q.n.alone = (q.n.alone ?? 60 + Math.random() * 200) - dt) < 0) { q.n.alone = 9e3; pluck(h, q, i, 0.22); } else H.a[i] = Math.max(H.a[i], 0.004); }
    for (let i = 0; i < WIRES.length; i++) { H.t[i] += dt; H.a[i] *= Math.exp(-dt * 1.35); if (H.a[i] > 0.0012) on = true; else H.a[i] = 0; } if (!on && !q.n.moved) return; q.n.moved = on ? 1 : 0;
    const X = H.dir, now = WIRES.map((w, i) => H.a[i] * Math.sin(H.t[i] * (52 + i % 5 * 9))), two = WIRES.map((w, i) => H.a[i] * 0.35 * Math.exp(-H.t[i] * 2) * Math.sin(H.t[i] * 117));
    for (const [k, m] of H.mesh.entries()) { const A = m.geometry.attributes.position as THREE.BufferAttribute, B = H.base[k], O = H.of[k], U = H.u[k]; for (let i = 0; i < O.length; i++) { const j = O[i], u = U[i], s = now[j] * Math.sin(u * Math.PI) + two[j] * Math.sin(u * TAU), d = X[j]; A.setXYZ(i, B[i * 3] + d[0] * s, B[i * 3 + 1] + d[1] * s, B[i * 3 + 2] + d[2] * s); } A.needsUpdate = true; }
  },
  uses(h, q, put) {
    const g = h.g, f = g.s.flags, T = ROOM3.strings, H = HARP.get(q)!; put('five', 1.25, 'Pluck a string', () => {
      const t: number[] = [], [x, z] = h.at(q.d, q.room!.spots.five[0], q.room!.spots.five[2]); g.pl.place(x, deepOf(q.i) + 0.05, z, q.d.ry + Math.PI); const eye = spot(h, q, 3.05, 1.75, 0.95), look = spot(h, q, 1.05, 1.22, -1.35), was = !!f.tune;
      g.talk('you', function* () { g.cutCam = { p: eye, l: look, f: 44, k: 1e3, own: true }; yield '*~n ' + T.five; if (was) yield T.again; for (let i = 0; i < 3; i++) { yield '*~n ' + T.ask[i]; const k = (yield WEATHER.map(w => w)) as number; t.push(k + 1); pluck(h, q, k); } }, () => {
        if (t.length < 3) { g.cutCam = null; g.camSnap = 0; return; } Object.assign(f, { tune: t.join(''), tune_day: g.s.day, tune_out: 0, h_tune: 0, h_tune_out: 0, tune_hum: 0 });
        g.state = 'cine'; g.ui.letterbox(true); g.run((function* (): Co { g.cutCam = { p: spot(h, q, 3.3, 1.5, 1.6), l: spot(h, q, 0.4, 1.75, -1.5), f: 54, k: 1.4, own: true }; yield 0.9; for (const i of t) { pluck(h, q, i - 1, 0.95); for (let j = 5; j < WIRES.length; j++) if (j % 5 === i - 1) H.a[j] = Math.max(H.a[j], 0.03); yield 0.62; } yield 1.5; g.cutCam = null; g.camSnap = 0; g.ui.letterbox(false); g.state = 'play'; g.inp.flush(); g.au.play('found'); g.talk('home.wenna', function* () { yield T.done; yield verdict(t); }, () => g.save()); })());
      });
    }, 1);
    put('pegs', 1.1, 'Turn a peg', () => { g.au.play('peg'); const i = 5 + Math.floor(Math.random() * 7); H.a[i] = 0.05; H.t[i] = 0; if (!f.i_pegs) { f.i_pegs = 1; tell(h, ...T.pegs, T.turn[0]); } else next(h, 'pegturn', T.turn); }); put('diary', 1.2, 'Look at the strips of paper', () => tell(h, ...T.diary)); put('weed', 1.1, 'Look at the seaweed', () => tell(h, ...T.weed)); put('kettle', 1.0, 'Look at the kettle', () => tell(h, ...T.kettle));
    put('post', 1.0, 'Put your ear to the post', () => { pluck(h, q, 5 + Math.floor(Math.random() * 7), 0.14); tell(h, ...T.post); }); put('chair', 1.0, 'Sit down with her', () => rest(h, q, 'seat', T.chair));
  },
};

// ───────── the letter writer's
interface Wash { s: ReturnType<typeof many>[]; a: Float32Array; v: Float32Array; n: number[] }
const WASH = new WeakMap<Live, Wash>(), PAPER = [0xf1e9d2, 0xe9dfc2, 0xf4eedc, 0xe4d8b8];
/** A letter: a sheet, some lines, two pegs. Its line is y = 0, and it hangs down from there. */
const letter = (c: number, rows: number, ink = 0x4a3f44) => (k: Kit) => { const g = k.g; g.box(0.25, 0.98, 0.006, c, 0, -0.985, 0); for (let i = 0; i < rows; i++) for (const s of [-1, 1]) g.box(0.19 - 0.05 * ((i * 7) % 3), 0.02, 0.0016, ink, -0.012 - 0.012 * (i % 2), -0.13 - i * 0.78 / rows, s * 0.0036); for (const x of [-0.085, 0.085]) { g.box(0.016, 0.11, 0.018, 0xb58556, x, -0.06, 0.006); } };
const letters: Act = {
  *make(h, q, put) {
    const n = [0, 0, 0, 0]; for (const s of SHEETS) n[s[5]]++; const s: Wash['s'] = []; for (let c = 0; c < 4; c++) { s.push(many(h, q, n[c], letter(PAPER[c], 5 + c * 2))); yield; } WASH.set(q, { s, a: new Float32Array(SHEETS.length).fill(0.02), v: new Float32Array(SHEETS.length), n });
    const his = own(h, letter(0xeadfbe, 6)), hers = own(h, letter(0xf0e4cc, 5, 0x5a3438)); for (const [k, o, p] of [['his', his, HIS], ['hers', hers, HERS]] as const) { const w = new THREE.Group(); o.scale.set(1.2, 0.46, 1); o.updateMatrix(); w.add(o); put(k, w, p); }
  },
  tick(h, q, dt) {
    const g = h.g, W = WASH.get(q)!, p = here(h, q), v = Math.min(3, g.pl.speed), t = g.w.time, eye = inRoom(h, q, trueAt(EYE.copy(g.w.cam.position))); q.bits.his.visible = q.bits.hers.visible = !flag(h, 'letter_out'); for (const [i, k] of ['his', 'hers'].entries()) q.bits[k].rotation.x = 0.02 * Math.sin(t * 1.1 + i * 2);
    if ((q.n.t = (q.n.t ?? 0) - dt) > 0) return; const step = 1 / 30 - q.n.t; q.n.t = 1 / 30; const at = [0, 0, 0, 0];
    for (const [i, [x, y, z, ry, s, col]] of SHEETS.entries()) { const dx = ry ? x - p.x : z - p.z, dz = ry ? z - p.z : x - p.x, near = Math.hypot(dx, dz * 1.3), low = y - s < 1.86; let to = 0; if (low && near < 0.42) to = (dx >= 0 ? 1 : -1) * (0.42 - near) * 3.2; if (v > 0.4 && near < 0.95) W.v[i] += (dx >= 0 ? 1 : -1) * v * step * 5 * (0.95 - near); W.v[i] += (to - W.a[i]) * 26 * step; W.v[i] *= Math.exp(-step * 1.7); W.a[i] = clamp(W.a[i] + W.v[i] * step, -1.1, 1.1); const a = W.a[i] + 0.035 * Math.sin(t * 1.3 + x * 2 + z * 1.7);
      const ex = Math.hypot(x - eye.x, (y - 0.2 - eye.y) * 1.2, z - eye.z), sh = smooth(0.35, 0.75, ex); M.compose(P0.set(x, y, z), Q.setFromEuler(E.set(ry ? 0 : -a, ry, ry ? 0 : 0, 'YXZ')).multiply(ry ? QX.setFromAxisAngle(XX, a) : ID), S1.set((1 + 0.25 * ((i * 3) % 4) / 4) * sh + 1e-4, s * sh + 1e-4, 1)); W.s[col].set(at[col]++, M); } for (const a of W.s) a.done(); S1.set(1, 1, 1);
  },
  uses(h, q, put) {
    const g = h.g, f = g.s.flags, T = ROOM3.letters, he = h.lodgers.who('desk'); put('price', 1.1, 'Read the board', () => tell(h, ...T.price)); put('read', 1.2, 'Read what hangs there', () => next(h, 'letterlines', T.lines)); put('unsent', 1.0, 'Look into the box', () => tell(h, ...T.unsent)); put('ink', 0.9, 'Look at the ink', () => tell(h, ...T.ink)); put('stools', 1.2, 'Look at the cushions', () => tell(h, ...T.stools)); put('sit', 0.95, he ? 'Sit down before the desk' : 'Sit down before the empty desk', () => rest(h, q, 'seat', he ? T.seat : T.alone));
    const two = (k: 'his' | 'hers') => { const x = k === 'his' ? HIS[0] : HERS[0]; seen(h, spot(h, q, x * 2.2, 1.95, -2.05), spot(h, q, x * 0.7, 1.72, -3.3), 38, T[k], () => { f['read_' + k] = 1; g.save(); }); };
    if (flag(h, 'letter_out')) put('two', 1.0, 'Look at the line at the back', () => tell(h, ...T.gone)); else put('two', 1.0, 'Read the two at the very back', () => { if (!f.read_his) return two('his'); if (!f.read_hers) return two('hers'); let i = -1; g.talk('you', function* () { yield '*~n There they hang.'; i = (yield ['The left one.', 'The right one.', 'Leave them.']) as number; }, () => { if (i === 0) two('his'); if (i === 1) two('hers'); }); }, 1);
  },
};
const QX = new THREE.Quaternion(), ID = new THREE.Quaternion(), XX = V(1, 0, 0);

// ───────── the shadow house
interface Stage { s: Sheet; glow: THREE.MeshBasicMaterial; ink: THREE.MeshBasicMaterial; lit: number; on: { set: string; how?: string; t: number; T: number } | null; flame: THREE.Object3D; hung: THREE.Object3D }
const STAGE = new WeakMap<Live, Stage>(), evening = (h: number) => h >= 17.2 || h < 4;
const shadows: Act = {
  *make(h, q, put) {
    while (carve(3)) yield; const s = new Sheet(CLOTH.w, CLOTH.h), glow = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }), ink = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }), n = 14, m = 9, A: number[] = [], C: number[] = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const x = ((i + a) / n - 0.5) * CLOTH.w, y = ((j + b) / m - 0.5) * CLOTH.h, d = Math.hypot(x * 0.62, y * 0.9 + 0.12), k = Math.exp(-d * d * 1.15), w = 0.96 + 0.04 * Math.cos(x * 9); A.push(x, y, 0.012 * Math.sin(x * 2.1) * Math.cos(y * 2)); C.push((0.68 + 0.54 * k) * w, (0.17 + 0.56 * k) * w, (0.015 + 0.2 * k) * w); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); put('cloth', new THREE.Mesh(g, glow), [CLOTH.x, CLOTH.y, CLOTH.z, 0]); yield; const o = new THREE.Mesh(s.g, ink); o.frustumCulled = false; put('play', o, [CLOTH.x, CLOTH.y, CLOTH.z + 0.016, 0]); yield;
    const L = q.room!.spots.hang, hung = new THREE.Mesh(still(S => { const W: [Parameters<typeof figure>[4], number][] = [[{}, 0], [{ head: 'daohead', scarf: false, roll: false, hand: 'bighand' }, 1], [{ head: 'tavikhead', scarf: false, roll: false }, 2], [{ head: 'hanzeihead', scarf: false, roll: false }, 3], [{ head: 'wickhead', scarf: false, roll: false, s: 0.55 }, 4]]; for (const [b, i] of W) figure(S, i * 0.48, -0.9, i, { s: 0.78, a: [0.25, 0.2], b: [-0.15, 0.2], rods: false, ...b }); for (const [i, k] of (['woman', 'man', 'bent', 'child'] as const).entries()) S.put(k, 2.4 + i * 0.48, -0.86, 0, 0.78); for (let i = 0; i < 9; i++) S.line(i * 0.48, -0.28, i * 0.48, 0.03, 0.007); }), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); put('hung', hung, [L[0], L[1], L[2], 0]); yield;
    const P = q.room!.spots.shelfat, old = new THREE.Mesh(still(S => { S.put('goose', -0.5, 0, 0.0, 0.62); S.put('neck', -0.37, 0.25, 0, 0.62); S.put('man', 0.0, 0, 0.04, -0.62, 0.62); S.put('goose', 0.5, 0, 0, -0.7, 0.7); S.put('neck', 0.35, 0.29, 0.1, -0.7, 0.7); }), hung.material); put('old', old, P);
    const fl = own(h, k => { for (const x of [-0.07, 0, 0.07]) k.g.lathe([[0, 0], [0.022, 0.02], [0.018, 0.06], [0, 0.12 + (x ? 0 : 0.03)]], 7, 0xffd98a, x, 0, 0); }); const w = new THREE.Group(); w.add(fl); put('flame', w, q.room!.spots.wick); STAGE.set(q, (o.userData.stage = { s, glow, ink, lit: 0, on: null, flame: w, hung }) as Stage);
  },
  tick(h, q, dt, night) {
    const g = h.g, S = STAGE.get(q)!, t = g.w.time, pell = h.lodgers.who('behind'), on = !!S.on || (!!pell && evening(g.w.hour)); S.lit = damp(S.lit, on ? 1 : 0, 4, dt); const w = S.lit * (0.96 + 0.025 * Math.sin(t * 7.1) + 0.02 * Math.sin(t * 11.3)); S.glow.color.setRGB(lerp(0.62 - 0.4 * night, 1.06, w), lerp(0.78 - 0.5 * night, 1.02, w), lerp(1.35 - 0.8 * night, 0.98, w)); if (S.lit < 0.99) S.glow.color.lerp(TMP.setRGB(0.52, 0.66, 0.95).multiplyScalar(1 - 0.7 * night), 1 - S.lit); /* there is one light in here, and it moves: by day it is only what comes in, in the evening it is the cloth */ { const L = q.lamps[q.lamps.length - 1], own = q.bits.shade.visible && S.lit < 0.5, [x, z] = h.at(q.d, own ? -3.1 : 0, own ? 3.5 : CLOTH.z + 1.1); L.x = x; L.z = z; L.y = deepOf(q.i) + (own ? 1.25 : 1.75); L.d = own ? 10 : 11; L.k = own ? 1.2 : Math.max(0.6 - 0.35 * night, 1.1 * w); } S.flame.visible = S.lit > 0.3; S.flame.scale.set(1, 0.9 + 0.12 * Math.sin(t * 13), 1); q.bits.play.visible = S.lit > 0.5; (S.hung as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>).material.color.setScalar(1 + 0.6 * S.lit);
    const kid = g.w.actors.by.get('home.tibbe'); if (kid && !kid.hide) { kid.pose = 'sitlow'; kid.sits = true; const [x, z] = h.at(q.d, q.room!.spots.host[0], q.room!.spots.host[2]); kid.x = x; kid.z = z; kid.y = deepOf(q.i) + 0.07; }
    if (S.on) { S.on.t += dt; paint(S.s, S.on.set, S.on.how, S.on.t, S.on.T, t); } else if (S.lit > 0.5 && (q.n.t = (q.n.t ?? 0) - dt) < 0) { q.n.t = 1 / 24; paint(S.s, 'hill', 'end', 1.0, 90, t); }
  },
  uses(h, q, put) {
    const g = h.g, f = g.s.flags, T = ROOM3.shadows, S = STAGE.get(q)!, up = !!h.lodgers.who('behind'); put('sit', 1.35, up ? T.sit : 'Look at the cushions', () => { if (!up) { tell(h, ...T.none); return; } theatre(h, q, S); }, 1);
    put('front', 1.0, 'Look at the cloth', () => (up ? tell(h, T.behind) : tell(h, ...T.day))); put('figures', 1.2, 'Look at the figures', () => tell(h, ...T.figures)); put('lampback', 0.9, 'Look at the lamp', () => tell(h, ...T.lamp)); put('sets', 1.1, 'Look into the box', () => tell(h, ...T.sets)); put('shelf', 1.1, 'Look at the shelf', () => tell(h, ...T.shelf));
    if (!up) put('lift', 1.0, 'Hold one up', () => { S.on = { set: 'hill', how: 'end', t: 1.2, T: 60 }; g.state = 'cine'; g.ui.letterbox(true); g.run((function* (): Co { g.cutCam = { p: spot(h, q, 0.5, 1.5, 2.1), l: spot(h, q, 0.1, 1.55, CLOTH.z), f: 48, k: 1e3, own: true }; yield 1.6; g.state = 'play'; g.talk('you', function* () { g.cutCam = { p: spot(h, q, 0.5, 1.5, 2.1), l: spot(h, q, 0.1, 1.55, CLOTH.z), f: 48, k: 60, own: true }; yield* T.lift; }, () => { S.on = null; g.cutCam = null; g.camSnap = 0; void f; }); })()); });
  },
};
const TMP = new THREE.Color();
/** The play: one picture after the other, and every key ends it. */
function theatre(h: Homes, q: Live, S: Stage) {
  const g = h.g, f = g.s.flags, T = ROOM3.shadows; g.objective(); const L = play({ pages: Object.entries(g.s.pages) as Parameters<typeof play>[0]['pages'], flags: f, ally: g.s.ally, next: f.fin ? '' : g.obj, begun: !!f.begun }); h.sitAt(q, 'seat'); h.sat = null; g.state = 'cine'; g.ui.letterbox(true); g.skip = false;
  g.run((function* (): Co {
    const eye = spot(h, q, 0.0, 1.62, 3.15), look = spot(h, q, 0, 1.46, CLOTH.z), near = spot(h, q, 0.06, 1.66, 2.35), at = V(0, 0, 0), to = V(0, 0, 0), all = L.reduce((a, s) => a + s.sec!, 0); g.pl.mode = 'ground'; g.seated = true; g.cutCam = { p: eye, l: look, f: 46, k: 1e3, own: true }; g.ui.say(''); let gone = false, done = 0;
    for (const s of L) { const T0 = s.sec!; S.on = { set: s.set, how: s.how, t: 0, T: T0 }; g.ui.say(s.text); if (s.how === 'seal') h.g.au.play('page'.slice(0, 0) || 'cloth'); let rung = false; yield () => { const t = S.on?.t ?? T0, u = clamp((done + t) / all); at.copy(eye).lerp(near, smooth(0, 1, u)); to.copy(look); g.cutCam = { p: at, l: to, f: 46, k: 60, own: true }; if (s.how === 'seal' && t > 2.1 && !rung) { rung = true; g.au.play('latch'); } if (s.call && t > T0 * 0.62 && !s.call.startsWith('*')) g.ui.hint(s.call, 2.2); return g.skip || t >= T0; }; done += T0; if (g.skip) { gone = true; break; } }
    g.skip = false; S.on = null; g.ui.say(''); g.ui.letterbox(false); g.cutCam = null; g.camSnap = 0; g.state = 'play'; g.inp.flush(); if (!gone) { f.t_play = 1; f.play_day = g.s.day; g.pl.stamina = g.pl.maxStamina; g.save(); } g.seated = true; h.sitAt(q, 'seat'); if (gone) tell(h, T.left); else g.talk('you', function* () { g.seated = true; yield* T.after; }, () => { g.seated = true; });
  })());
}

// ───────── the house of the swallows
interface Fly { nest: number; s: 'in' | 'out' | 'sit' | 'away'; t: number; T: number; p: THREE.Vector3[] }
interface Flock { body: ReturnType<typeof many>; l: ReturnType<typeof many>; r: ReturnType<typeof many>; heads: ReturnType<typeof many>; f: Fly[]; wait: number; under: number; hit: boolean }
const FLOCK = new WeakMap<Live, Flock>(), BIRDS = 5, WIN = V(0.55, 1.75, -3.34);
const egg = (g: Kit['g'], p: [number, number, number], s: [number, number, number], c: number) => { g.push(p[0], p[1], p[2], 0, 0, 0, s); g.blob(1, c); g.pop(); };
/** A swallow: a small dark drop with a pale breast and a rust-coloured throat, and wings like two sickles. Our own, and rather round. */
const bodyOf = (k: Kit) => { const g = k.g; g.push(0, 0, 0, 0, Math.PI / 2); g.lathe([[0, -0.085], [0.016, -0.07], [0.03, -0.02], [0.031, 0.02], [0.026, 0.05], [0.018, 0.075], [0, 0.085]], 9, [0x2c3a52, 0x2c3a52, 0x33435e, 0x33435e, 0x3a4c6a, 0x2c3a52, 0x2c3a52], 0, 0, 0); g.pop(); egg(g, [0, -0.012, 0.012], [0.024, 0.022, 0.05], 0xf2ead8); egg(g, [0, -0.012, 0.062], [0.016, 0.014, 0.016], 0xb5563a); g.beam([0, 0.0, 0.082], [0, -0.004, 0.1], 0.008, 0x2a2420); for (const s of [-1, 1]) g.beam([s * 0.006, 0, -0.07], [s * 0.034, 0.004, -0.17], 0.012, 0x2c3a52, 0.004); };
const wingOf = (s: number) => (k: Kit) => { const g = k.g; for (const [a, b, c] of [[[0, 0, 0.03], [s * 0.075, 0.004, 0.036], [0, 0, -0.03]], [[s * 0.075, 0.004, 0.036], [s * 0.085, 0.003, -0.018], [0, 0, -0.03]], [[s * 0.075, 0.004, 0.036], [s * 0.175, 0.0, -0.062], [s * 0.085, 0.003, -0.018]]] as [number, number, number][][]) { g.tri(a, b, c, 0x33435e); g.tri(a, c, b, 0x4a5a76); } };
const headOf = (k: Kit) => { const g = k.g; egg(g, [0, 0.012, 0], [0.034, 0.034, 0.036], 0x33435e); egg(g, [0, 0.0, 0.016], [0.024, 0.02, 0.026], 0xb5563a); g.beam([0, 0.006, 0.034], [0, 0.002, 0.056], 0.012, 0x2a2420); for (const s of [-1, 1]) egg(g, [s * 0.022, 0.02, 0.02], [0.006, 0.006, 0.006], 0x14110f); };
const nests: Act = {
  *make(h, q, put) {
    const body = many(h, q, BIRDS, bodyOf); yield; const l = many(h, q, BIRDS, wingOf(-1)), r = many(h, q, BIRDS, wingOf(1)); yield; const heads = many(h, q, NEST.length * 2, headOf); yield; FLOCK.set(q, { body, l, r, heads, f: [], wait: 1, under: 0, hit: false }); q.n.off = 0;
    put('brolly', own(h, k => { const g = k.g, n = 12, R = 0.62; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, p = (t: number, e: number, y: number): [number, number, number] => [Math.sin(t) * R * e, y, Math.cos(t) * R * e]; for (const [e0, y0, e1, y1, c] of [[0.02, 0, 0.6, -0.08, 0x5a6f4c], [0.6, -0.08, 0.82, -0.14, 0xe8d9a8], [0.82, -0.14, 1, -0.22, 0x5a6f4c]] as number[][]) { g.quad(p(a, e1, y1), p(b, e1, y1), p(b, e0, y0), p(a, e0, y0), c); g.quad(p(b, e1, y1 - 0.01), p(a, e1, y1 - 0.01), p(a, e0, y0 - 0.01), p(b, e0, y0 - 0.01), 0xd9c79a); } } g.beam([0, 0.05, 0], [0, -0.98, 0], 0.026, 0x8a6442); g.beam([0, -0.98, 0], [0.05, -1.02, 0], 0.026, 0x8a6442); }), [0, 0, 0, 0]);
  },
  tick(h, q, dt, night) {
    const g = h.g, F = FLOCK.get(q)!, t = g.w.time, day = night < 0.35, S = q.room!.spots, noro = h.lodgers.who('host'); q.bits.brolly.visible = !!noro; if (noro) { const s = S.host, c = Math.cos(s[3]), e = Math.sin(s[3]); q.bits.brolly.position.set(s[0] + 0.3 * c + 0.1 * e, 2.16, s[2] - 0.3 * e + 0.1 * c); q.bits.brolly.rotation.set(0.06, 0.4 * Math.sin(t * 0.3), -0.12); }
    if (day && (F.wait -= dt) < 0 && F.f.length < BIRDS) { /* one flies in, another out, never a cloud of them */ F.wait = 1.6 + Math.random() * 2.6; const free = NEST.map((_, i) => i).filter(i => !F.f.some(b => b.nest === i)), nest = free[Math.floor(Math.random() * free.length)], n = NEST[nest], N = V(n[0], n[1] + 0.27, n[2] + 0.17), mid = V((Math.random() - 0.5) * 3.6, 2.35 + Math.random() * 0.4, -1.2 + Math.random() * 2.6), W = WIN.clone().add(V((Math.random() - 0.5) * 1.7, Math.random() * 0.45 - 0.1, 0)); const come = Math.random() < 0.55; F.f.push({ nest, s: come ? 'in' : 'out', t: 0, T: 1.9 + Math.random() * 0.7, p: come ? [W, V(W.x + (mid.x - W.x) * 0.3, 1.8, -1.9), mid, V(N.x, N.y - 0.3, N.z + 0.5), N] : [N, V(N.x, N.y - 0.4, N.z + 0.45), mid, V(W.x, 1.85, -1.9), W] }); if (Math.random() < 0.6) { const p = spot(h, q, N.x, N.y, N.z); g.au.play('chirp-' + (come ? 5 : 2), p.x, p.y, p.z, 0.7); } }
    let k = 0; for (const b of [...F.f]) { b.t += dt; if (b.s === 'sit') { if (b.t > b.T) { b.s = 'out'; b.t = 0; b.T = 2.0; b.p.reverse(); } } else if (b.t >= b.T) { if (b.s === 'in') { b.s = 'sit'; b.t = 0; b.T = 2.5 + Math.random() * 3.5; } else { F.f.splice(F.f.indexOf(b), 1); continue; } }
      const u = b.s === 'sit' ? 1 : smooth(0, 1, clamp(b.t / b.T)) * 0.7 + 0.3 * clamp(b.t / b.T), C = CURVE(b.p, u, A0), D = CURVE(b.p, Math.min(1, u + 0.02), A1).sub(C), end = b.s === 'in' ? smooth(0.0, 0.16, u) : b.s === 'out' ? 1 - smooth(0.84, 1, u) : 1, still_ = b.s === 'sit', yaw = still_ ? Math.PI : Math.atan2(D.x, D.z), pitch = still_ ? -0.5 : -Math.atan2(D.y, Math.hypot(D.x, D.z)) * 0.8; b.p.length; Q.setFromEuler(E.set(pitch, yaw, still_ ? 0 : 0.5 * Math.sin(b.t * 3 + b.nest), 'YXZ')); S1.setScalar(1.25 * (0.35 + 0.65 * end)); M.compose(C, Q, S1); F.body.set(k, M); const flap = still_ ? -1.35 : u > 0.25 && u < 0.6 ? 0.12 + 0.1 * Math.sin(b.t * 9) : 0.75 * Math.sin(b.t * 44 + b.nest); for (const [w, s] of [[F.l, -1], [F.r, 1]] as const) { M2.makeRotationZ(s * flap); if (still_) M2.multiply(M3.makeRotationY(s * 1.15)); M2.setPosition(s * 0.02, 0.012, 0.015); w.set(k, M2.premultiply(M)); } k++; }
    for (; k < BIRDS; k++) for (const w of [F.body, F.l, F.r]) w.set(k, NIL); for (const w of [F.body, F.l, F.r]) w.done();
    if ((q.n.t = (q.n.t ?? 0) - dt) < 0) { q.n.t = 0.1; for (const [i, n] of NEST.entries()) for (const j of [0, 1]) { const home = !(i === 11) && (night > 0.5 || (i * 3 + j) % 3 !== 0) && !F.f.some(b => b.nest === i && b.s === 'sit' && !j), up = night > 0.5 ? -0.012 + 0.004 * Math.sin(t * 1.4 + i) : 0.012 + 0.012 * Math.sin(t * 1.9 + i * 2 + j), look = night > 0.5 ? 0.9 * (j ? 1 : -1) : 0.8 * Math.sin(Math.floor(t * 0.7 + i * 0.37 + j * 0.5) * 2.4); if (home) M.compose(P0.set(n[0] + (j ? 0.055 : -0.055), n[1] + 0.225 + up, n[2] + 0.08), Q.setFromEuler(E.set(night > 0.5 ? 0.5 : -0.05, look, 0)), S1.setScalar(1.15)); F.heads.set(i * 2 + j, home ? M : NIL); } F.heads.done(); }
    S1.set(1, 1, 1); if (g.state === 'play') { const p = here(h, q), n = NEST[FOUR], on = day && Math.hypot(p.x - n[0], p.z - n[2] - 0.15) < 0.36; F.under = on ? F.under + dt : 0; if (F.under > 0.7 && !F.hit) { F.hit = true; const w = spot(h, q, n[0], n[1], n[2] + 0.2); g.au.play('latch', w.x, w.y, w.z, 0.4); g.w.fx.puff(g.pl.p.x, g.pl.p.y + 1.75, g.pl.p.z, 5, 0xf6f2e8, { v: 0.5, up: 0.3, s: 0.03, g: 3, life: 0.5 }); g.ui.hint('Number Four has hit your shoulder. That is supposed to be lucky.', 5); } if (!on && Math.hypot(p.x - n[0], p.z - n[2]) > 1.4) F.hit = false; }
  },
  uses(h, q, put) {
    const g = h.g, f = g.s.flags, T = ROOM3.nests; put('boards', 1.2, 'Read the boards', () => tell(h, ...T.boards)); put('window', 1.1, 'Look at the window', () => tell(h, ...T.window)); put('book', 1.1, 'Read in the book', () => pages(h, T.book(!!f.home_nests))); put('chalk', 0.8, 'Look at the line on the floor', () => tell(h, ...T.chalk)); put('kettle', 1.0, 'Look at the umbrellas', () => tell(h, ...T.kettle)); put('shells', 1.0, 'Look into the drawer', () => tell(h, ...T.shells));
    put('bed', 1.2, 'Lie down under the umbrella', () => h.wait(q, 'bed', 'Not now.', T.bed[1], undefined, () => { f.home_nests = 1; g.au.play('chirp-6'); if (g.w.hour < 12) tell(h, ...T.wake); }));
  },
};
const A0 = V(0, 0, 0), A1 = V(0, 0, 0), M2 = new THREE.Matrix4(), M3 = new THREE.Matrix4(), NIL = new THREE.Matrix4().makeScale(0, 0, 0);
/** A soft way through five points. */
function CURVE(p: THREE.Vector3[], u: number, o: THREE.Vector3) { const x = clamp(u) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(x)), t = x - i, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], k = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); return o.set(k(a.x, b.x, c.x, d.x), k(a.y, b.y, c.y, d.y), k(a.z, b.z, c.z, d.z)); }

// ───────── out of doors, from the day after
export function abroad3(h: Homes, dt: number) { void h; void dt; void wrapAngle; void AFTER; void tuneOf; }
export function street3(h: Homes, L: Use[]) { void h; void L; }
export const MORE3: Record<string, Act> = { strings, letters, shadows, nests };
export type { Actor };
