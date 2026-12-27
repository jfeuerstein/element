// A garden one walks across the water, to be felt: one page, in grey, no game round it. The player, his keys, his body, the sky and the pen are the game's.
import * as THREE from 'three';
import { AudioSys } from '../../audio/audio';
import { clamp, damp } from '../../core/math';
import { Input } from '../../core/input';
import { PLAYER } from '../../data/cast';
import { Effects } from '../../game/effects';
import type { FX } from '../../game/player';
import { TU } from '../../game/tuning';
import { castPlain } from '../../models/kit';
import { mixPaint, U } from '../../render/ink';
import { Post } from '../../render/post';
import { Sky } from '../../render/sky';
import { tuningPanel } from '../../ui/tuning';
import { Body } from './body';
import { Look } from './look';
import { Garden } from './sim';
import { Voices } from './sound';

const STEP = 1 / 120, HOUR = 15.6, $ = (id: string) => document.getElementById(id)!, drive = location.hash === '#drive' /* a script moves the clock, not the screen */;
const r = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', stencil: false }), view = r.domElement; document.body.prepend(view); view.tabIndex = 0; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false; castPlain(r);
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(TU.fov, innerWidth / innerHeight, 0.12, 2400), au = new AudioSys(), voice = new Voices(au), inp = new Input(view), P = new THREE.Vector3(), Q = new THREE.Vector3(), aim = new THREE.Vector3(0, 0, -1);
let B: Garden, fx!: Effects, scale = Math.min(2, devicePixelRatio || 1), post: Post, state: 'start' | 'play' | 'rest' = 'start', yaw = 0, pitch = -0.2, acc = 0, time = 0, camD = 6, camH = 2, turned = 0, shown = '', done = false, sets = 0; const best: number[] = [];
const resize = (q = scale) => { scale = q; const w = innerWidth, h = innerHeight; r.setPixelRatio(q); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); post?.resize(Math.max(2, Math.round(w * q)), Math.max(2, Math.round(h * q))); };
const key = (...l: [string, string][]) => { const h = l.map(([k, s]) => `<span><kbd>${k}</kbd>${s}</span>`).join(''); if (h !== shown) $('key').innerHTML = shown = h; };
const under = (): FX => ({ after: (t, f) => fx.after(t, f), kick: () => {}, puff: () => {}, ring: () => {}, splash: (x, y, z, s) => fx.splash(x, y, z, s), pillar: () => {}, floe: () => {}, line: () => {}, bolt: () => {}, thermal: () => {}, sound: (n, x, y, z, v) => { if (n.startsWith('step')) au.play(B.on >= 0 ? 'step-wood' : 'step-stone', x, y, z, v); else if (['jump', 'land', 'splash', 'swim'].includes(n)) au.play(n, x, y, z, v); } });
const look = new Look(), me = new Body({ id: 'player', ...PLAYER } as never); sc.add(look.group, me.rig.root);
function make() { if (fx) sc.remove(fx.group); B = new Garden(under()); fx = new Effects(B.ph); fx.onSound = () => {}; fx.me = me.rig as never; sc.add(fx.group); P.copy(B.pl.p); yaw = turned = 0; done = false; cam.position.set(P.x, P.y + 3, P.z + 7); }
function met() { for (const e of B.events) switch (e.k) { case 'set': sets++; voice.set(); fx.splash(e.x, 0, e.z, 0.22); break; case 'up': case 'gone': voice.up(); fx.splash(e.x, 0, e.z, 0.12); break; case 'touch': voice.touch(e.v); fx.splash(e.x, 0, e.z, clamp(e.v * 0.5, 0.1, 0.6)); break; case 'there': if (!done) { done = true; best.push(B.time - B.log.start); if (!drive) setTimeout(() => rest(true), 900); } break; } B.events.length = 0; }
function offers() { if (state !== 'play') return; if (B.pole) return key(...(sets < 7 ? [['W A S D', 'walk: it goes the other way'] as [string, string]] : [])); key(...(B.on >= 0 && B.near() < TU.poleEdge && !B.up && sets < 9 ? [['E', 'hold: the pole'] as [string, string]] : [])); }
/** Behind him as in the game, but higher and further off, and it takes only a part of the garden's turning along: one feels the garden turn, not the world. */
function camera(dt: number) {
  const on = B.on >= 0; yaw += (B.turned - turned) * TU.bedLook; turned = B.turned; camD = damp(camD, on ? TU.bedDist : TU.camDist, 2, dt); camH = damp(camH, on ? TU.bedHigh : TU.camHeight, 2, dt); const c = Math.cos(pitch), bx = Math.sin(yaw) * c, by = -Math.sin(pitch), bz = Math.cos(yaw) * c, py = P.y + camH; const d = Math.max(0.8, Math.min(camD, B.ph.ray(P.x, py, P.z, bx, by, bz, camD, 0.4) - 0.25)); Q.set(P.x + bx * d, Math.max(0.6, py + by * d), P.z + bz * d); cam.position.lerp(Q, 1 - Math.exp(-TU.camK * dt)); if (cam.position.distanceTo(Q) > 14) cam.position.copy(Q); cam.rotation.set(pitch, yaw, 0, 'YXZ');
}
function sim(dt: number) { inp.poll(dt); yaw -= inp.lookX; pitch = clamp(pitch - inp.lookY, -1.35, 0.9); const c = Math.cos(pitch); aim.set(-Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c); B.step(dt, inp, yaw, pitch, aim); }
function frame(dt: number, draw = true) {
  dt = Math.min(dt, 0.1); fx.real = dt; if (state === 'play') { acc += dt; let n = 0; while (acc >= STEP && n++ < 14) { acc -= STEP; sim(STEP); } if (n >= 14) acc = 0; time += dt; } const p = B.pl, al = clamp(acc / STEP); P.copy(p.prev).lerp(p.p, al); if (P.distanceTo(p.p) > 3) P.copy(p.p); au.lx = P.x; au.ly = P.y; au.lz = P.z; au.lyaw = yaw + Math.PI; met(); offers();
  look.show(B, P, p.yaw, al, time, dt); const swim = p.mode === 'swim' || B.hauling; me.draw(P, p.yaw, { mode: B.hauling ? 'climb' : swim ? 'swim' : p.mode === 'air' ? 'air' : p.speed > 0.25 ? 'walk' : 'idle', speed: p.speed, vy: p.v.y, gait: B.gait, pole: !!B.pole, lean: B.pole?.lean ?? 0 }, swim ? null : look.hold, time, dt);
  const b = B.on >= 0 ? B.rafts.beds[B.on] : null; voice.hold(b ? Math.hypot(b.vx, b.vz) : 0, B.pole?.lean ?? 0, time); camera(dt); U.uTime.value = time; U.uCam.at.copy(cam.position); sky.set(HOUR, P, 0); fx.update(dt, P.x, P.z, time); inp.edges.clear(); if (draw) render();
}
const render = () => { r.info.reset(); fx.surface.flush(r, sc, () => false, fx.group); post.render(sc, cam); };
let last = 0, slow = 0; const tick = (now: number) => { const dt = Math.min(0.25, (now - last) / 1000); last = now; frame(dt); if (dt > 1 / 50) slow += dt; else slow = Math.max(0, slow - dt * 0.5); if (slow > 1.2 && scale > 0.75) { resize(Math.max(0.75, scale - 0.15)); slow = -8; } requestAnimationFrame(tick); };
const go = () => { state = 'play'; inp.enabled = true; $('start').hidden = $('rest').hidden = true; au.start(); au.suspend(false); au.setVol({ master: 0.85, music: 0, sfx: 0.9 }); inp.flush(); view.focus(); if (!drive) inp.lock(); }, mins = (s: number) => `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`;
const rest = (end = false) => { if (state !== 'play') return; state = 'rest'; key(); au.suspend(true); inp.enabled = false; inp.unlock(); const L = B.log; $('head').textContent = end ? 'Across' : 'Stopped'; $('out').textContent = `${end ? `From the stair in ${mins(best[best.length - 1])}. ` : ''}The pole was down ${L.sets} times; you touched something ${L.touches.length} times, the hardest at ${L.hard.toFixed(1)} metres a second.${best.length > 1 ? ` Crossings so far: ${best.map(mins).join(', ')}.` : ''}`; $('rest').hidden = false; ($(end ? 'again' : 'on') as HTMLElement).focus(); };
let open = false; inp.onLockLost = () => { if (!open) rest(); }; addEventListener('keydown', e => { if (e.code === 'Escape' && state === 'play') rest(); }); addEventListener('resize', () => resize()); tuningPanel(o => { open = o; if (o) inp.unlock(); else if (state === 'play' && !drive) inp.lock(); }, /^(bed|pole)/);
mixPaint(); make(); const sky = new Sky(sc); post = new Post(r, innerWidth, innerHeight, 4); resize(); U.uColorAll.value = 1; U.uTide.value = -60; U.uFog.value = 0.0019; U.uSee.value.w = 0; frame(0.001); { const b = $('go') as HTMLButtonElement; b.disabled = false; b.textContent = 'Go'; b.focus(); b.onclick = go; } $('on').onclick = go; $('again').onclick = () => { make(); go(); }; if (!drive) requestAnimationFrame(t => { last = t; tick(t); });
(window as any).__b = { get B() { return B; }, cam, r, sc, U, inp, look, me, frame, render, make, get P() { return P; }, get state() { return state; }, get yaw() { return yaw; }, eye(y: number, p = pitch) { yaw = y; pitch = p; } };
