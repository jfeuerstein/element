// The bend, to be felt: one page, no game round it. The player, his keys, his camera's feel, the sky, the pen and the steps are the game's; the ice under them is not yet.
import * as THREE from 'three';
import { AudioSys } from '../../audio/audio';
import { clamp, damp } from '../../core/math';
import { Input } from '../../core/input';
import { CREW, PLAYER } from '../../data/cast';
import { SH } from '../../game/bits';
import { Effects } from '../../game/effects';
import type { FX } from '../../game/player';
import { TU } from '../../game/tuning';
import { castPlain } from '../../models/kit';
import { lampMap } from '../../render/lamps';
import { mixPaint, U } from '../../render/ink';
import { Post } from '../../render/post';
import { Sky } from '../../render/sky';
import { Body } from './body';
import { drift, LAMP, PANS, SHORE, WAY } from './ice';
import { FLAME, Look } from './look';
import { pitch } from './rule';
import { Bend } from './sim';
import { Voices } from './sound';

const STEP = 1 / 120, $ = (id: string) => document.getElementById(id)!, drive = location.hash === '#drive' /* a script moves the clock, not the screen */;
const r = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', stencil: false }), view = r.domElement; document.body.prepend(view); view.tabIndex = 0; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false; castPlain(r);
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(TU.fov, innerWidth / innerHeight, 0.12, 2400), au = new AudioSys(), voice = new Voices(au), inp = new Input(view); au.setVol({ master: 0.85, music: 0, sfx: 0.9 });
let scale = Math.min(2, devicePixelRatio || 1), B: Bend, fx: Effects, look: Look, me: Body, mate: Body, sky: Sky, post: Post, state: 'start' | 'play' | 'rest' | 'end' = 'start';
let yaw = 0, pitchA = -0.16, acc = 0, time = 0, camD = 5, shake = 0, mateStep = 0, said = -1, told = false, stars = 0, edgeT = 0, shown = '', fpsN: number[] = [], fpsT = 0, worst = 999, frames = 0, spent = 0; const aim = new THREE.Vector3(0, 0, -1), P = new THREE.Vector3(), Q = new THREE.Vector3();
const resize = (q = scale) => { scale = q; const w = innerWidth, h = innerHeight; r.setPixelRatio(q); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); post?.resize(Math.max(2, Math.round(w * q)), Math.max(2, Math.round(h * q))); };

// ── what is said, and which key is of use
const say = (s: string, secs = 5) => { const e = $('say'); (e.firstElementChild as HTMLElement).textContent = s; e.style.opacity = '1'; said = time + secs; };
const key = (...l: [string, string][]) => { const h = l.map(([k, s]) => `<span><kbd>${k}</kbd>${s}</span>`).join(''); if (h !== shown) $('key').innerHTML = shown = h; };

// ── the edge of the picture: it trembles once, short and fast over thin ice, long and slow over thick
const quake = { a: 0, f: 0, t: 0, d: 1 };
const tremble = (cm: number, k = 1) => { const thin = clamp((14 - cm) / 11); quake.a = (5 + 7 * thin) * k; quake.f = 7 + 19 * thin; quake.d = 0.75 - 0.42 * thin; quake.t = 0; const g = navigator.getGamepads?.().find(q => q?.connected) as any; g?.vibrationActuator?.playEffect?.('dual-rumble', { duration: quake.d * 1000, strongMagnitude: clamp(1 - thin) * 0.7 * k, weakMagnitude: (0.25 + 0.6 * thin) * k }).catch?.(() => {}); };
const edges = (dt: number) => { if (quake.t > quake.d) { if (view.style.clipPath) view.style.clipPath = ''; return; } quake.t += dt; const u = clamp(quake.t / quake.d), a = quake.a * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.12)) * (1 - u * 0.6), n = 14, p: string[] = [], q = (i: number) => { const s = Math.sin(i * 12.9898 + Math.floor(quake.t * quake.f) * 78.233) * 43758.5453; return (a * (0.35 + 0.65 * (s - Math.floor(s)))).toFixed(1); }; for (let i = 0; i <= n; i++) p.push(`${(i / n) * 100}% ${q(i)}px`); for (let i = 1; i <= n; i++) p.push(`calc(100% - ${q(i + 20)}px) ${(i / n) * 100}%`); for (let i = 1; i <= n; i++) p.push(`${100 - (i / n) * 100}% calc(100% - ${q(i + 40)}px)`); for (let i = 1; i < n; i++) p.push(`${q(i + 60)}px ${100 - (i / n) * 100}%`); view.style.clipPath = `polygon(${p.join(',')})`; };

// ── small things that fly: frost off the ice, chips, drops
const R = Math.random, frost = (x: number, y: number, z: number, n: number, v = 1, big = 1) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, d = R() * 0.5; fx.one(SH.mote, x + Math.sin(a) * d, y + 0.03, z + Math.cos(a) * d, Math.sin(a) * v * (0.4 + R()), (0.7 + R() * 1.6) * v, Math.cos(a) * v * (0.4 + R()), (0.012 + R() * 0.016) * big, 0.45 + R() * 0.35, 0xdfe9f4, 5); } };
const onIce = (x: number, z: number) => { const c = B.cm(x, z); return c > 0 && c < SHORE ? c : 0; };
/** What the player's feet, falls and strokes stir up: on ice none of the delta's dust. */
const under = (): FX => ({ after: (t, f) => fx.after(t, f), kick: (x, y, z, dx, dz, s) => { const c = onIce(x, z); if (c && c < 12) { if (B.pl.speed > 5) frost(x, y, z, 4, 0.9); } else if (B.pl.speed > 3) fx.kick(x, y, z, dx, dz, (s ?? 1) * (drift(x, z) > 0.5 ? 1.5 : 0.7), 0xd9dfe6); }, puff: () => {}, ring: (x, y, z, c, q) => { if (onIce(x, z)) frost(x, y, z, 10, 1.2); else fx.ring(x, y, z, 0xd9dfe6, q * 0.8); }, splash: (x, y, z, s) => fx.splash(x, y, z, s), pillar: () => {}, floe: () => {}, line: () => {}, bolt: () => {}, thermal: () => {},
  sound: (n, x, y, z, v) => { const c = onIce(x ?? P.x, z ?? P.z); if (n.startsWith('step')) { if (c) voice.note(c, B.low ? 0.5 : 0.75 + B.pl.speed * 0.05, x!, z!); if (!c || c > 12) au.play('step-sand', x, y, z, (v ?? 0.4) * 1.2); if (B.crust) voice.clatter(1); } else if (n === 'land') { if (c) voice.note(c, 1.6, x!, z!, 1.4); au.play('land', x, y, z, (v ?? 0.5) * 0.7); } else if (n === 'cloth' || n === 'jump' || n === 'splash') au.play(n, x, y, z, v); } });

function met() {
  for (const e of B.events) { const y = B.ground(e.x, e.z); switch (e.k) {
    case 'note': tremble(e.cm); if (e.cm < 14) frost(e.x, y, e.z, 9, 1.1); break;
    case 'star': voice.star(e.cm, e.x, e.z); tremble(e.cm, 1.3); frost(e.x, y, e.z, 16, 1.7, 1.3); break;
    case 'open': voice.open(e.cm, e.x, e.z); tremble(3, 1.8); shake = 0.7; stars++; for (let i = 0; i < 16; i++) { const a = R() * 6.283, v = 1.2 + R() * 2.4; fx.one(SH.slip, e.x + Math.sin(a), 0.1, e.z + Math.cos(a), Math.sin(a) * v, 1.5 + R() * 2.6, Math.cos(a) * v, 0.05 + R() * 0.09, 0.8, 0xcfd9e4, 9.8); } break;
    case 'in': fx.splash(e.x, -0.05, e.z, 1.3); fx.after(0.1, () => fx.splash(e.x + 0.4, -0.05, e.z - 0.2, 0.8)); break;
    case 'up': au.play('splash', e.x, 0, e.z, 0.5); fx.splash(e.x, 0, e.z, 0.7); break; case 'roll': au.play('cloth', e.x, 0, e.z, 0.7); break; case 'crust': voice.clatter(1.6); break; case 'dry': fx.puff(P.x, P.y + 0.8, P.z, 8, 0xffffff, { v: 0.6, up: 0.8, s: 0.3 }); break;
    case 'throw': voice.heave(clamp(e.v / 1.7, 0.4, 1)); tremble(e.cm, 1.2); frost(e.x, y, e.z, 22, 2.4, 1.4); break; case 'land': if (e.cm < 14) frost(e.x, y, e.z, 12, 1.5); break;
    case 'runners': voice.steel(!!e.v); break; case 'pan': voice.pan(e.v); break; case 'lost': if (e.v > 1) voice.lost(); break;
    case 'lamp': break; } } B.events.length = 0;
}
/** Behind the shoulder, as in the game (game.ts, `camera`). */
function camera(dt: number) {
  const p = B.pl, swim = p.mode === 'swim' || !!B.roll, hh = swim ? 1.9 : TU.camHeight - me.low * 0.38, back = aim.clone().multiplyScalar(-1), sx = Math.cos(yaw), sz = -Math.sin(yaw), px = P.x + sx * 0.36, py = P.y + hh, pz = P.z + sz * 0.36; camD = damp(camD, TU.camDist * (B.low ? 0.92 : 1), 5, dt); Q.set(px, py, pz).addScaledVector(back, camD); Q.y = Math.max(Q.y, B.ground(Q.x, Q.z) + 0.35, 0.3); const e = 1 - Math.exp(-TU.camK * 3 * dt); cam.position.lerp(Q, e); if (cam.position.distanceTo(Q) > 14) cam.position.copy(Q);
  shake = Math.max(0, shake - dt * 1.6); const sh = shake * 0.12; cam.rotation.set(pitchA + (R() - 0.5) * sh, yaw + (R() - 0.5) * sh, 0, 'YXZ'); cam.fov = damp(cam.fov, TU.fov + clamp((p.speed - 8) * 0.9, 0, 11), 5, dt); cam.updateProjectionMatrix();
}
const near = () => Math.hypot(P.x - LAMP.x, P.z - LAMP.z);
/** What is offered at the lamp, and at the edge of a hole. */
function offers(dt: number) {
  const p = B.pl, L = near(); edgeT = B.atEdge ? edgeT + dt : 0; if (said > 0 && time > said) { $('say').style.opacity = '0'; said = -1; }
  if (B.log.across >= 0 && !told && B.mate.i > 12 && Math.hypot(B.mate.x - P.x, B.mate.z - P.z) < 16) { told = true; say(B.outAt >= 0 ? 'You are wet. Come and stand by the light.' : 'Dry! And I thought I would have to fish.', 5.5); }
  const l: [string, string][] = [], still = p.mode === 'ground' && !B.roll; if (L < 4.6 && still) { if (!B.has) { l.push(['G', 'the blades that lie here, under your boots']); if (inp.tapped('mount')) { B.has = B.runners = true; B.say('runners', 1); } } else if (p.speed < 1.6) l.push(['G', B.runners ? 'blades off' : 'blades on']); if (B.log.across >= 0 && p.speed < 1) { l.push(['E', 'enough']); if (inp.tapped('use')) finish(); } } else if (edgeT > 0.8 && !B.roll) l.push(['Space', 'out']); else if (B.has && p.speed < 1 && still && B.c >= 12) l.push(['G', B.runners ? 'blades off' : 'blades on']); if (state === 'play') key(...l);
}
function sim(dt: number) { inp.poll(dt); yaw -= inp.lookX; pitchA = clamp(pitchA - inp.lookY, -1.2, 0.9); const c = Math.cos(pitchA); aim.set(-Math.sin(yaw) * c, Math.sin(pitchA), -Math.cos(yaw) * c); B.step(dt, inp, yaw, pitchA, aim); }
function frame(dt: number, draw = true) {
  const t0 = performance.now(); dt = Math.min(dt, 0.1); fx.real = dt; if (state === 'play') { acc += dt; let n = 0; while (acc >= STEP && n++ < 14) { acc -= STEP; sim(STEP); } if (n >= 14) acc = 0; time += dt; }
  const p = B.pl, al = clamp(acc / STEP); P.copy(p.prev).lerp(p.p, al); if (P.distanceTo(p.p) > 3) P.copy(p.p); voice.x = P.x; voice.z = P.z; voice.yaw = yaw + Math.PI; au.lx = P.x; au.ly = P.y; au.lz = P.z; au.lyaw = yaw + Math.PI; met(); if (state === 'play') offers(dt);
  const m = B.mate; if (m.speed > 0.3 && (mateStep += m.speed * dt) > (m.low ? 0.55 : 0.8)) { mateStep = 0; const c = onIce(m.x, m.z); if (c) voice.note(c, 0.7, m.x, m.z); }
  const swim = p.mode === 'swim'; Q.copy(P); if (p.mode === 'ground') Q.y -= 0.17 * drift(P.x, P.z); me.draw(Q, p.yaw, { mode: swim ? (B.atEdge ? 'climb' : 'swim') : p.mode === 'air' ? 'air' : B.runners && p.speed > 1.6 && !B.low ? 'skate' : p.speed > 0.25 ? 'walk' : 'idle', speed: p.speed, vy: p.v.y, low: B.low, edges: B.braking && p.speed > 1, runners: B.runners, holds: swim && B.atEdge, roll: B.roll && { ...B.roll, L: Math.hypot(B.roll.X - B.roll.x, B.roll.Z - B.roll.z) - 0.6 } }, time, dt);
  Q.set(m.x, m.y - 0.17 * drift(m.x, m.z), m.z); mate.rig.root.visible = Q.distanceTo(cam.position) < 260; if (mate.rig.root.visible) mate.draw(Q, m.yaw, { mode: m.speed > 0.25 ? 'walk' : 'idle', speed: m.speed, low: m.low }, time + 7, dt);
  look.wet.set(P.x, P.z, swim || (B.roll && B.roll.t < 0.6) ? 1 : 0); look.hand.position.set(P.x + Math.sin(p.yaw + 0.8) * 0.5, P.y + 1.5, P.z + Math.cos(p.yaw + 0.8) * 0.5).lerp(cam.position, 0.25); camera(dt); voice.hold({ s: B.s, cm: B.c, v: p.speed, ice: p.mode === 'ground' && B.c < SHORE && B.c > 0, runners: B.runners, t: time }); U.uTime.value = time; U.uCam.at.copy(cam.position); sky.set(HOUR, new THREE.Vector3(P.x, P.y, P.z), 0); fx.update(dt, P.x, P.z, time); look.show(B.field.h, P, B.holes, B.stars, B.chain, B.time, dt); edges(dt); inp.edges.clear(); spent += performance.now() - t0; frames++; if (draw) render();
}
const HOUR = 23.1, render = () => { r.info.reset(); fx.surface.flush(r, sc, () => false, fx.group); post.render(sc, cam); };

// ── the clock, and how many pictures it gets out of this machine
let last = 0, slow = 0, fast = 0, cool = 3; const tick = (now: number) => { const dt = Math.min(0.25, (now - last) / 1000); last = now; if (state === 'play') { fpsT += dt; fpsN.push(dt); if (fpsT >= 1) { worst = Math.min(worst, fpsN.length / fpsT); fpsT = 0; fpsN = []; all.push(0); } count += 1; secs += dt; } frame(dt); /* as the game does it: sharpness for pace */ if (dt > 1 / 50) slow += dt; else slow = Math.max(0, slow - dt * 0.5); if (dt < 1 / 57) fast += dt; else fast = 0; cool -= dt; if (slow > 1.2 && scale > 0.75) { resize(Math.max(0.75, scale - 0.15)); slow = 0; cool = 14; } if (fast > 7 && cool < 0 && scale < Math.min(2, devicePixelRatio || 1)) { resize(Math.min(2, devicePixelRatio, scale + 0.15)); fast = 0; cool = 9; } requestAnimationFrame(tick); }; const all: number[] = []; let count = 0, secs = 0;

// ── the end: four things, and a block of text. It goes nowhere by itself
const mins = (s: number) => (s < 60 ? `${s.toFixed(0)} s` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`), one = (n: number) => n.toFixed(1);
function report(q: { times: string; across: string; back: string; words: string }) { const L = B.log, p = L.paces; return ['The Unfinished Atlas, ice test', `1. Through the ice: ${q.times}`, `2. Across the first time: ${q.across}`, `3. Went back on to the ice unasked: ${q.back}`, `4. When does the ice break? ${q.words.trim() || '(nothing written)'}`, '', 'What the page counted:', `through ${L.in.length} times${L.in.length ? ': ' + L.in.map(i => `${mins(i.t)} at ${one(i.v)} m/s on ${one(i.cm)} cm${i.how === 'stop' ? ', after stopping dead' : i.how === 'stand' ? ', standing' : ''}`).join('; ') : ''}`, `across: ${L.across < 0 ? 'not yet' : mins(L.across)}; back on the ice: ${L.backAt < 0 ? 'no' : `after ${mins(L.backAt)}, for ${mins(L.back)}`}`, `on the ice: still ${mins(p.still)}, slow ${mins(p.creep)}, running ${mins(p.run)}, fast ${mins(p.fast)}, on blades ${mins(p.runners)}; in the water ${mins(L.wet)}`, `most pans in one line: ${B.best} of 15`, `pictures a second: ${secs ? one(count / secs) : '-'}, in the worst second ${worst < 999 ? one(worst) : '-'}, at ${Math.round(innerWidth * scale)} x ${Math.round(innerHeight * scale)}`].join('\n'); }
function finish() {
  state = 'end'; au.suspend(true); inp.enabled = false; inp.unlock(); key(); $('say').style.opacity = '0'; $('rest').hidden = true; const L = B.log, card = $('end'), d = card.firstElementChild as HTMLElement; card.hidden = false; d.innerHTML = `<h1>Four questions</h1><label for="q1">How often did you go through the ice?</label><textarea id="q1" rows="1"></textarea><label for="q2">How long did it take you to get across the first time?</label><textarea id="q2" rows="1"></textarea><label for="q3">Did you go back on to the ice after that, without being asked? What for?</label><textarea id="q3" rows="1"></textarea><label for="q4">Say in your own words: when does the ice break?</label><textarea id="q4" rows="4"></textarea><p>What you want to send, to copy:</p><pre id="out"></pre><button id="copy">Copy</button><button id="more">Back to the ice</button>`;
  const T = (i: string) => $(i) as HTMLTextAreaElement; T('q1').value = `${L.in.length}`; T('q2').value = L.across < 0 ? 'not yet across' : mins(L.across); T('q3').value = L.backAt < 0 ? 'no' : 'yes'; const w = () => { $('out').textContent = report({ times: T('q1').value, across: T('q2').value, back: T('q3').value, words: T('q4').value }); }; for (const i of ['q1', 'q2', 'q3', 'q4']) T(i).oninput = w; w(); T('q4').focus();
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText($('out').textContent!); $('copy').textContent = 'Copied'; } catch { const s = getSelection()!; s.removeAllRanges(); const g = document.createRange(); g.selectNodeContents($('out')); s.addRange(g); $('copy').textContent = 'Marked: now copy it'; } }; $('more').onclick = () => { card.hidden = true; go(); };
}
const go = () => { state = 'play'; inp.enabled = true; $('start').hidden = $('rest').hidden = true; au.start(); inp.flush(); view.focus(); if (!drive) inp.lock(); }, rest = () => { if (state !== 'play') return; state = 'rest'; au.suspend(true); inp.enabled = false; inp.unlock(); $('rest').hidden = false; ($('on') as HTMLElement).focus(); };
inp.onLockLost = rest; addEventListener('keydown', e => { if (e.code === 'Escape' && state === 'play') rest(); }); addEventListener('resize', () => resize());

{ // everything is made here, before the first picture
  mixPaint(); look = new Look(); B = new Bend(under()); fx = new Effects(B.ph); fx.onSound = () => {}; me = new Body({ id: 'player', ...PLAYER } as never); mate = new Body(CREW.find(c => c.id === 'tavik')!.look); fx.me = me.rig as never; sc.add(look.group, fx.group, me.rig.root, mate.rig.root); lampMap([{ x: LAMP.x + 0.62, y: FLAME.y, z: LAMP.z, r: 0.3, d: 17 }]);
  sky = new Sky(sc); post = new Post(r, innerWidth, innerHeight, 4); resize(); U.uColorAll.value = 1; U.uTide.value = -60; U.uFog.value = 0.0019; U.uLampOn.value = 1; U.uSee.value.w = 0; P.copy(B.pl.p); B.step(STEP, null, 0, 0, aim); cam.position.set(P.x + 0.4, P.y + 2.6, P.z + 5.4); frame(0.001); const b = $('go') as HTMLButtonElement; b.disabled = false; b.textContent = 'On to the ice'; b.focus(); b.onclick = () => { go(); say('I go first. Come after me when you like.', 5); }; $('on').onclick = go; $('done').onclick = finish; if (!drive) requestAnimationFrame(t => { last = t; tick(t); });
}
(window as any).__b = { B, way: WAY, pans: PANS, cam, r, sc, U, inp, voice, look, me, mate, fx, pitch, frame, render, finish, get state() { return state; }, get P() { return P; }, eye(y: number, p = pitchA) { yaw = y; pitchA = p; }, get yaw() { return yaw; }, get cost() { const c = spent / Math.max(1, frames); spent = frames = 0; return c; }, report };
