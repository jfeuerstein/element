// What the things in the houses do: one `Act` for each room of src/models/rooms.ts and plans.ts. The door, the windows, the lamp, the fire and whoever is along are the same everywhere (houses.ts); what is said is in src/data/houses.ts.
import * as THREE from 'three';
import { clamp, damp, smooth } from '../core/math';
import { trueAt } from '../core/origin';
import { HOMES, LINES, ROOM, SLIPS } from '../data/houses';
import { animBeast, type Beast, beast } from '../models/animals';
import { BARE } from '../models/places';
import { bowl, deepOf, thing } from '../models/rooms';
import { U } from '../render/ink';
import { type Homes, type Live, type Use, WET } from './houses';
import type { Co } from './game';
import { sit } from './pass';
import { turns } from './rules';

type Spot = [number, number, number, number];
type Set_ = (name: string, o: THREE.Object3D, at: Spot) => void;
type Reach = (spot: string, r: number, label: string, fn: () => void, pri?: number) => void;
export interface Act {
  /** the lamp, if it is not one of paper on a stand, and how far it shines */ lamp?: { make?: (h: Homes) => THREE.Object3D; far?: number };
  /** what moves by itself, a little in each step */ make(h: Homes, q: Live, put: Set_): Generator<void>;
  tick(h: Homes, q: Live, dt: number, night: number, low: number): void;
  uses(h: Homes, q: Live, reach: Reach): void;
}
const V = new THREE.Vector3(), W = new THREE.Vector3(), C = new THREE.Color();
const tell = (h: Homes, ...l: string[]) => h.g.talk('you', function* () { yield* l; });
/** One after the other, and then again from the front. */
const next = (h: Homes, k: string, l: string[]) => { const f = h.g.s.flags, i = Number(f['i_' + k] ?? 0); f['i_' + k] = i + 1; tell(h, l[i % l.length]); };
/** A list to read from, as often as one likes. */
const pages = (h: Homes, L: [string, string[]][]) => h.g.talk('you', function* () { for (;;) { const i = (yield [...L.map(s => s[0]), 'Step back.']) as number; if (i >= L.length) return; yield* L[i][1]; } });
const flag = (h: Homes, k: string) => Number(h.g.s.flags[k] ?? 0);
const part = (h: Homes, n: string, tint: number[] = [], more?: Parameters<typeof thing>[4]) => thing(h.g.w.t, h.g.w.ph, n, tint, more);
const move = (o: THREE.Object3D, s: Spot) => { o.position.set(s[0], s[1], s[2]); o.rotation.y = s[3]; };
const clock = (h: number) => { const m = Math.round((((h % 24) + 24) % 24) * 60); return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; };
const until = (h: number) => { const m = Math.max(1, Math.round(h * 60)), a = Math.floor(m / 60), b = m % 60; return a ? `${a} hour${a > 1 ? 's' : ''}${b > 7 ? ` and ${b} minutes` : ''}` : `${b} minutes`; };
void clock;
/** Sitting down by something warm. */
const rest = (h: Homes, q: Live, spot: string, l: string[]) => { const g = h.g; h.sitAt(q, spot); g.talk('you', function* () { g.seated = true; yield* l; }, () => { g.pl.stamina = g.pl.maxStamina; g.seated = true; }); };
/** Hours until the sea stands lowest and highest: it turns at 5:24 and every six hours after that, high first. */
const seaIn = (hour: number) => { const a = turns(hour), high = Math.round((a - 5.4) / 6) % 2 === 0; return { low: (high ? a + 6 : a) - hour, high: (high ? a : a + 6) - hour, rising: high }; };

const bowls: Act = {
  *make(h, _q, put) {
    const q = _q, P = q.room!.spots; put('pot', part(h, 'pot'), P.pot); yield; put('lid', part(h, 'chestlid'), P.lid); yield; put('cat', part(h, 'cat'), P.cat); yield; const head = part(h, 'cathead'); head.position.set(-0.02, 0.09, 0.12); head.rotation.set(0.35, 0.5, 0.2); q.bits.cat.add(head); q.bits.head = head; yield;
    put('tobben', part(h, '', [], b => bowl(b, 13, 0, 0, 0)), P.tray); put('mine', part(h, '', [], b => { bowl(b, 4, 0, 0, 0); b.g.box(0.075, 0.055, 0.004, 0xf6efd8, 0, -0.035, 0.15); }), [P.gap[0] + 1.62, 0.815, P.gap[2], 0.4]); yield;
  },
  tick(h, q, dt) {
    const B = q.bits, n = q.n, t = h.g.w.time, P = q.room!.spots; n.lid = damp(n.lid ?? 0, n.open ? 1 : 0, 7, dt); B.lid.rotation.set(0, Math.PI, 0); B.lid.rotateX(-n.lid * 1.25); if (n.open && h.g.state === 'play') n.open = 0;
    n.purr = Math.max(0, (n.purr ?? 0) - dt); const up = smooth(0, 0.6, n.purr), br = 1 + 0.018 * Math.sin(t * (n.purr ? 3.4 : 1.7)); B.cat.scale.set(1, br, 1); B.head.rotation.set(0.35 - 0.42 * up, 0.5 - 0.3 * up, 0.2 - 0.14 * up + (n.purr ? 0.03 * Math.sin(t * 2.1) : 0)); B.head.position.y = 0.09 + 0.045 * up;
    const b = flag(h, 'home_bowl'); B.tobben.visible = b === 0 || b === 3; move(B.tobben, b === 3 ? P.gap : P.tray); B.mine.visible = b === 3; B.pot.rotation.z = 0.018 * Math.sin(t * 0.9);
  },
  uses(h, q, put) {
    const g = h.g, P = q.room!.spots, Y = deepOf(q.i); put('bowls', 1.5, 'Read the slips under the bowls', () => pages(h, SLIPS)); put('hearth', 1.3, 'Have a bowl of soup', () => rest(h, q, 'hearth', LINES.full));
    put('table', 1.5, 'Sit at the table', () => h.wait(q, 'table', 'Get up.')); put('bed', 1.5, 'Lie down for a while', () => h.wait(q, 'bed', 'Not now.', LINES.bed));
    put('cat', 1.35, 'Stroke the cat', () => { q.n.purr = 7; g.au.play('purr'); const i = flag(h, 'cat_bowls'); g.s.flags.cat_bowls = i + 1; if (i < LINES.cat.length) tell(h, LINES.cat[i]); });
    put('chime', 1.3, 'Strike a bowl', () => { const i = (q.n.note = (q.n.note ?? -1) + 1) % 6, [x, z] = h.at(q.d, P.chime[0] - 0.75, P.chime[2]); g.au.play('bowl-' + i, x, Y + 0.5, z); g.w.fx.puff(x, Y + 0.6, z, 2, 0xdff0ee, { v: 0.3, up: 0.7, s: 0.02, life: 0.7, glow: true }); });
    put('chest', 1.2, 'Open the chest', () => { q.n.open = 1; g.au.play('door'); tell(h, ...LINES.chest); });
  },
};
/** Soup is carried at a walk, to the man on the dock. */
let spill = 0, mast: THREE.Object3D | null = null;
export function soup(h: Homes, L: Use[]) {
  const g = h.g, f = g.s.flags, p = g.pl.p, d = f.home_bowl === 1 ? g.w.actors.by.get('h4') : null; if (!d || d.hide || Math.hypot(d.x - p.x, d.z - p.z) > 3) return;
  L.push({ x: d.x, y: d.y, z: d.z, r: 2.8, label: 'Give Tobben his soup', pri: 3, fn: () => { const T = spill >= 2.5 ? LINES.spilt : LINES.given; f.home_bowl = 2; g.talk('h4', function* () { yield* T; yield* LINES.tells; }, () => { g.au.play('found'); g.save(); }); } });
}
/** What was begun in a house goes on out of doors. */
export function abroad(h: Homes, dt: number) {
  const g = h.g, w = g.w; if (g.s.flags.home_bowl !== 1) spill = 0; else if (g.pl.speed > 5.2 || g.pl.mode === 'air' || g.pl.mode === 'swim') { const was = spill; spill += dt; if (was < 2.5 && spill >= 2.5) g.ui.hint('Some of the soup is on your shoes now.', 4); }
  // the fourth boat has its sail again, rolled up on its boom
  const on = flag(h, 'home_sail') >= 3 && !h.in && Math.hypot(BARE.x - g.pl.p.x, BARE.z - g.pl.p.z) < 240; if (on && !mast) { mast = part(h, '', [], k => { k.g.cyl(0.06, 0.04, 4, 7, 0x5c483b, 0, 0.5, -0.4); k.g.push(0, 1.35, -0.42, 0, Math.PI / 2); k.g.lathe([[0.03, 0], [0.13, 0.12], [0.15, 0.9], [0.12, 1.9], [0.03, 2.05]], 10, 0xb0603f); for (const y of [0.3, 0.8, 1.3, 1.75]) k.g.lathe([[0.14, y - 0.015], [0.165, y], [0.14, y + 0.015]], 10, 0xe2d8bc); k.g.pop(); }); mast.rotation.y = BARE.ry; w.sc.add(mast); }
  if (mast) { mast.visible = on; mast.position.set(BARE.x, w.tide - 0.24, BARE.z); }
}

/** The sea round the rim of the wheel: how far out it reaches at an angle, so that under the finger at the top it stands as high as it does outside. */
const tide: Act = {
  *make(h, q, put) {
    const P = q.room!.spots; put('wheel', part(h, '', [], k => {
      const g = k.g, N = 60, sea = (b: number) => 0.76 + 0.36 * Math.sin(b - Math.PI / 2), at = (b: number, r: number, z = 0): [number, number, number] => [Math.cos(b) * r, Math.sin(b) * r, z], SKY = [0x2c3f5e, 0x34496a, 0x3d5478], SEA = [0x173a48, 0x1f5562, 0x2f7480, 0x58a09c];
      for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2, s0 = sea(a), s1 = sea(b), band = (u0: number, u1: number, v0: number, v1: number, c: number, z = 0) => g.quad(at(a, u0, z), at(a, v0, z), at(b, v1, z), at(b, u1, z), c); band(0.12, 0.12, s0 * 0.45, s1 * 0.45, SEA[0]); band(s0 * 0.45, s1 * 0.45, s0 * 0.75, s1 * 0.75, SEA[1]); band(s0 * 0.75, s1 * 0.75, s0 - 0.05, s1 - 0.05, SEA[2]); { /* crests, each leaning the way it goes */ const m = (a + b) / 2, c = i % 2 ? 0xe2ead6 : 0x9fc8bc; band(s0 - 0.05, s1 - 0.05, s0, s1, 0x9fc8bc); const e = 0.03 + 0.05 * ((i * 7) % 3) / 2; g.tri(at(a, s0, 0.004), at(a + (b - a) * 1.25, sea(m) + e, 0.004), at(b, s1, 0.004), c); if (i % 4 === 1) for (const q of [0.55, 0.78]) g.beam(at(a, s0 * q, 0.004), at(b + 0.03, s1 * q + 0.02, 0.004), 0.014, 0x7fb3ae, 0.006); } band(s0, s1, 1.14, 1.14, SKY[0]); band(1.14, 1.14, 1.34, 1.34, SKY[i % 2 ? 1 : 2]); band(1.34, 1.34, 1.52, 1.52, 0x8a6a49, 0.05); g.quad(at(a, 1.52, 0.05), at(a, 1.52, -0.1), at(b, 1.52, -0.1), at(b, 1.52, 0.05), 0x6b5442); g.quad(at(b, 1.34, 0.05), at(b, 1.34, -0.0), at(a, 1.34, -0.0), at(a, 1.34, 0.05), 0x6b5442); if (i % 5 === 0) { const c = i % 30 === 15 ? 0xd0ab5c : 0x5f4938; g.push(...at(a, 1.43, 0.05), 0, 0, a); g.box(0.1, 0.05, 0.035, c, 0, -0.025, 0.01); g.pop(); } }
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; g.beam(at(a, 0.1, 0.03), at(a, 1.36, 0.03), 0.055, 0x7a5f45, 0.03); } g.push(0, 0, 0.03, 0, Math.PI / 2); g.lathe([[0, 0.09], [0.1, 0.08], [0.17, 0.02], [0.17, 0]], 14, 0xb8924e); g.pop();
      const disc = (b: number, r: number, R: number, c: number, z: number) => { const [x, y] = at(b, r); for (let i = 0; i < 18; i++) { const a0 = i / 18 * 6.2832, a1 = (i + 1) / 18 * 6.2832; g.tri([x, y, z], [x + Math.cos(a0) * R, y + Math.sin(a0) * R, z], [x + Math.cos(a1) * R, y + Math.sin(a1) * R, z], c); } }; disc(-1.2, 1.12, 0.17, 0xf2e6c0, 0.012); disc(-1.24, 1.15, 0.05, 0xd8c896, 0.016); for (let i = 0; i < 16; i++) { const b = 3.4 + i * 0.29; if (Math.abs(b - 5.08) > 0.24) disc(b, 1.08 + 0.2 * ((i * 7) % 5) / 5, 0.014 + 0.008 * (i % 3 === 0 ? 1 : 0), 0xf2e6c0, 0.012); }
    }), P.wheel); yield;
    put('float', part(h, '', [], k => { k.g.lathe([[0, -0.2], [0.17, -0.18], [0.22, 0], [0.17, 0.18], [0, 0.2]], 12, [0x7a3b34, 0x9a4a38, 0xa8543c, 0x9a4a38]); for (const y of [-0.12, 0.12]) k.g.lathe([[0.2, y - 0.015], [0.225, y], [0.2, y + 0.015]], 12, 0x45423f); k.g.cyl(0.014, 0.014, 5.2, 5, 0xb5a272, 0, 0.18, 0, false); }), P.well); yield;
    for (let i = 0; i < 3; i++) put('stone' + i, part(h, '', [], k => { k.g.lathe([[0, -0.24], [0.14, -0.22], [0.2 - i * 0.015, -0.04], [0.13, 0.16], [0, 0.18]], 9, [0x7d7469, 0x8b8276, 0x958c7e][i]); k.g.lathe([[0.17, -0.09], [0.195, -0.07], [0.17, -0.05]], 9, 0xe6dcc0); k.g.cyl(0.014, 0.014, 4.4, 5, 0xb5a272, 0, 0.16, 0, false); }), [P.stones[0] - 0.42 + i * 0.42, 1, P.stones[2], 0]); yield;
    const sea = new THREE.Mesh(new THREE.CircleGeometry(0.56, 20).rotateX(-Math.PI / 2), SEA()); sea.name = 'sea'; put('sea', sea, P.well);
  },
  tick(h, q, dt) {
    const g = h.g, w = g.w, B = q.bits, n = q.n, P = q.room!.spots, a = ((w.hour - 2.4) / 12) * Math.PI * 2, y = Math.sin(a), beat = Math.floor(w.time / 2.4); if (Math.abs(n.push ?? 0) > 1e-3) n.push = damp(n.push, 0, 0.9, dt); else n.push = 0;
    B.wheel.rotation.z = -a - n.push + 0.006 * Math.exp(-((w.time / 2.4) % 1) * 7); const bob = 0.02 * Math.sin(w.time * 1.3); B.float.position.y = 0.42 + 0.30 * y + bob; B.sea.position.y = 0.40 + 0.30 * y; tint(B.sea, 0.16, 0);
    for (let i = 0; i < 3; i++) { B['stone' + i].position.y = 1.55 - (0.62 - i * 0.12) * y - bob + 0.2 * i + 0.12 * Math.sin(n.push * 2 + i); B['stone' + i].rotation.y = 0.2 * Math.sin(w.time * 0.4 + i * 2); } if (beat !== n.beat) { n.beat = beat; const [x, z] = h.at(q.d, P.wheel[0], P.wheel[2]); if (g.state !== 'title') g.au.play('tick', x, deepOf(q.i) + 2.4, z); }
  },
  uses(h, q, put) {
    const g = h.g, w = g.w, T = ROOM.tide; put('clock', 1.6, 'Look at the great wheel', () => { const s = seaIn(w.hour); tell(h, ...T.clock(until(s.low), until(s.high), s.rising)); });
    put('stones', 1.9, 'Push the wheel', () => { q.n.push = (q.n.push ?? 0) + 2.2; g.au.play('door'); next(h, 'wheel', T.push); }); put('wellat', 1.3, 'Look down the shaft', () => tell(h, ...T.well(w.tide / 0.82)));
    put('strokes', 1.3, 'Look at the strokes on the wall', () => tell(h, ...T.strokes)); put('rolls', 1.2, 'Look at the rolls', () => next(h, 'rolls', T.rolls));
    put('table', 1.4, 'Put your feet under the quilt', () => { const s = seaIn(w.hour), o: [string, number][] = [['Wait for low water.', (w.hour + s.low - 0.05) % 24], ['Wait for high water.', (w.hour + s.high - 0.05) % 24]]; h.wait(q, 'table', 'Just sit.', T.sit, o); });
  },
};

/** Water in a dark place: slow bands, and a net of light on them. `uK`: how much light there is; `uGlow`: how much of it comes from a fire above. */
const NET = 'float net( vec2 p, float t ){ float a = sin( p.x*2.3+sin( p.y*1.9+t*.9 )*1.2+t*.5 ), b = sin( p.y*2.6+sin( p.x*2.1-t*.8 )*1.3-t*.45 ); return smoothstep( .74, .95, 1.-abs( a+b )*.5 ); }';
const FLAT = 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix*modelViewMatrix*vec4( position, 1. ); }';
const SEA = () => new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uK: { value: 0.3 }, uGlow: { value: 0 } }, vertexShader: FLAT, fragmentShader: `varying vec2 vP; uniform float uTime, uK, uGlow; ${NET}
  void main(){ float t = floor( uTime*8. )/8.; vec2 p = vP*2.2; float w = sin( p.x*1.4+t*.6 )*sin( p.y*1.7-t*.5 ), n = net( p, t ); vec3 c = mix( vec3( .012, .060, .070 ), vec3( .035, .150, .145 ), step( .0, w )*.7+step( .45, w )*.3 )*( .45+uK*1.6 ); c += n*uK*vec3( .22, .42, .36 ); vec2 f = vP-vec2( .05*sin( t*2.1 ), -.42 ); float r = length( f*vec2( 1.5+.5*sin( f.y*22.+t*5. ), .8 ) ); float g = clamp( uGlow*1.5, 0., 1. ); c = mix( c, vec3( .80, .24, .035 ), g*step( r, .26 ) ); c = mix( c, vec3( 1.1, .62, .16 ), g*step( r, .13 ) ); c += uGlow*n*step( r, .75 )*vec3( .30, .12, .03 ); gl_FragColor = vec4( c, 1. ); }` });
const tint = (o: THREE.Object3D, k: number, glow: number) => { const u = ((o as THREE.Mesh).material as THREE.ShaderMaterial).uniforms; u.uK.value = k; u.uGlow.value = glow; };
/** The same net, thrown up on to the ceiling: light only, it brightens what is there. */
const DANCE = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uTime: U.uTime, uK: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) } }, vertexShader: FLAT, fragmentShader: `varying vec2 vP; uniform float uTime, uK; uniform vec3 uTint; ${NET}
  void main(){ float t = floor( uTime*8. )/8., r = length( vP*vec2( .8, 1. ) ), f = 1.-smoothstep( .7, 2.9, r ); float n = net( vP*1.5, t )+.45*net( vP*2.3+4., t*1.2 ); gl_FragColor = vec4( uTint*uK*f*( .16+1.25*n ), 1. ); }` });

/** What is sewn on: middle, size, how crooked, colour. The four blue ones lie side by side, the brown one in the middle is the oldest, and one has a drawing on it. The last is the room that is still left. */
const CANVAS = [0xd8c9a2, 0xcdbd98, 0xddd0ae, 0xc6b68e, 0xd3c5a2, 0xcab993, 0xe0d3b2, 0xcfbf9a], MINE = [0xd6c8a6, 0x1f7a6c, 0xe0a83c, 0xb23f30];
const SEWN: [u: number, v: number, w: number, h: number, a: number, c: number][] = [[0.475, 0.47, 0.17, 0.27, 0.05, 0x6b4632], [0.605, 0.60, 0.07, 0.20, -0.04, 0x4f6f86], [0.675, 0.61, 0.066, 0.18, 0.06, 0x5f8292], [0.745, 0.595, 0.07, 0.21, -0.03, 0x48657c], [0.815, 0.605, 0.064, 0.19, 0.05, 0x6a8c98], [0.255, 0.36, 0.135, 0.23, -0.07, 0xe6dcbe], [0.12, 0.62, 0.15, 0.22, 0.1, 0xb0684a], [0.09, 0.30, 0.10, 0.26, -0.05, 0xc29a52], [0.19, 0.86, 0.13, 0.16, -0.09, 0x74845e], [0.33, 0.72, 0.12, 0.24, 0.07, 0xc98a64], [0.36, 0.13, 0.16, 0.15, 0.04, 0x7f5a62], [0.52, 0.86, 0.17, 0.15, -0.03, 0xb99a62], [0.60, 0.27, 0.11, 0.24, 0.09, 0xa8583a], [0.71, 0.30, 0.085, 0.17, -0.1, 0xd9c79a], [0.70, 0.88, 0.09, 0.13, 0.12, 0x8a5a48], [0.86, 0.36, 0.13, 0.22, 0.03, 0x6d8a7c], [0.92, 0.80, 0.09, 0.24, -0.05, 0xc07a52], [0.17, 0.13, 0.12, 0.12, 0.08, 0x5f7f86], [0.41, 0.93, 0.07, 0.09, -0.08, 0xa8583a], [0.80, 0.11, 0.11, 0.13, -0.06, MINE[0]]];
const sail: Act = {
  lamp: { far: 10, make: h => part(h, '', [], k => { k.lit.cyl(0.085, 0.085, 0.02, 12, 0xd8b45e, 0, 0.44, 0); k.lit.lathe([[0.03, 0], [0.045, 0.05], [0.02, 0.12], [0, 0.17]], 8, 0xffd27a, 0, 0.45, 0); }) },
  *make(h, q, put) {
    // the cloth: a grid that is bent anew while it moves. Every piece has its own colour and a dark seam round it; where a window is behind it, it glows
    const uv: number[] = [], col: number[] = [], own: number[] = [], up: number[] = [], glow = (u: number, v: number) => { const x = (u - 0.5) * 8, y = 0.35 + v * 4, g = (a: number) => Math.exp(-(((x - a) / 1.7) ** 2) - (((y - 1.75) / 1.2) ** 2)); return (0.36 + 0.74 * (g(-2.15) + g(1.15))) * (0.93 + 0.09 * Math.sin(u * 47 + Math.sin(v * 3 + u * 9) * 1.4)); }, INK = new THREE.Color(0x3c2c24), THREAD = new THREE.Color(0xf0e6cc);
    const four = (P: [number, number][], c: THREE.Color, k: number, off: number, mine = false) => { for (const q of [0, 1, 2, 0, 2, 3]) { const [u, v] = P[q], e = k * glow(u, v); if (mine) own.push(uv.length / 2); uv.push(u, v); up.push(off); col.push(c.r * e, c.g * e, c.b * e); } }, both = (P: [number, number][], c: THREE.Color, k: number, off: number, mine = false) => { for (const s of [1, -1]) four(P, c, k, off * s, mine); };
    /* the cloth itself: eight long strips */ for (let i = 0; i < 8; i++) { const c = new THREE.Color(CANVAS[i]); for (let x = 0; x < 5; x++) for (let y = 0; y < 12; y++) { const a = (i + x / 5) / 8, b = (i + (x + 1) / 5) / 8, d = y / 12, e = (y + 1) / 12; four([[a, d], [b, d], [b, e], [a, e]], c, x === 4 ? 0.86 : 1, 0); } if (i) for (let y = 0; y < 40; y++) both([[i / 8 - 0.0022, y / 40 + 0.004], [i / 8 + 0.0022, y / 40 + 0.004], [i / 8 + 0.0022, y / 40 + 0.017], [i / 8 - 0.0022, y / 40 + 0.017]], INK, 0.9, 0.006); if (i % 2) yield; } for (const v of [0.004, 0.988]) for (let x = 0; x < 40; x++) both([[x / 40, v], [(x + 1) / 40, v], [(x + 1) / 40, v + 0.012], [x / 40, v + 0.012]], INK, 1.6, 0.012);
    for (const [n, [u, v, w, H, a, hex]] of SEWN.entries()) { const c = new THREE.Color(hex), R = Math.cos(a), Q = Math.sin(a), at = (x: number, y: number): [number, number] => [clamp(u + x * w * R - y * H * Q * 0.5), clamp(v + x * w * Q * 2 + y * H * R)], mine = n === SEWN.length - 1, M = 4; if (mine) q.n.at = 0;
      if (n === 0) /* it has been in a fire */ for (let i = 0; i < 14; i++) { const x = -0.5 + i / 14, e = 0.03 + 0.05 * ((i * 5) % 7) / 7; both([at(x, -0.53), at(x + 1 / 14, -0.53), at(x + 1 / 14, -0.47 + e), at(x, -0.47 + e * 0.6)], INK, 0.8, 0.012); }
      for (let x = 0; x < M; x++) for (let y = 0; y < M; y++) { const X = -0.5 + x / M, Y = -0.5 + y / M; both([at(X, Y), at(X + 1 / M, Y), at(X + 1 / M, Y + 1 / M), at(X, Y + 1 / M)], c, 0.94 + 0.1 * ((n * 3) % 4) / 3, 0.007, mine); }
      /* stitches: a thread of light or dark, a little uneven */ const th = (n * 7) % 3 ? THREAD : INK, nx = Math.round(w * 95), ny = Math.round(H * 48), t = 0.0016 / w, tt = 0.0032 / H; for (const s of [-1, 1]) { for (let i = 0; i < nx; i++) { const X = -0.48 + (i + 0.12 * ((i * 7) % 3)) * 0.96 / nx, Y = s * 0.468; both([at(X, Y - tt), at(X + 0.5 / nx, Y - tt), at(X + 0.5 / nx, Y + tt), at(X, Y + tt)], th, 1, 0.014); } for (let i = 0; i < ny; i++) { const Y = -0.48 + (i + 0.12 * ((i * 5) % 3)) * 0.96 / ny, X = s * 0.462; both([at(X - t, Y), at(X + t, Y), at(X + t, Y + 0.5 / ny), at(X - t, Y + 0.5 / ny)], th, 1, 0.014); } }
      if (n === 5) { /* the fish, and what it wears */ const L = (a: [number, number], b: [number, number]) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, X = -dy / l * 0.018, Y = dx / l * 0.018; both([at(a[0] - X, a[1] - Y), at(b[0] - X, b[1] - Y), at(b[0] + X, b[1] + Y), at(a[0] + X, a[1] + Y)], INK, 0.9, 0.013); }, F: [number, number][] = [[-0.34, -0.06], [-0.22, 0.08], [-0.02, 0.13], [0.16, 0.05], [0.34, 0.16], [0.31, -0.06], [0.35, -0.26], [0.16, -0.13], [-0.02, -0.22], [-0.22, -0.18], [-0.34, -0.06]]; F.slice(1).forEach((b, i) => L(F[i], b)); for (const [a, b] of [[[-0.3, 0.12], [-0.04, 0.17]], [[-0.24, 0.14], [-0.2, 0.32]], [[-0.2, 0.32], [-0.09, 0.33]], [[-0.09, 0.33], [-0.08, 0.17]], [[-0.23, -0.02], [-0.2, -0.05]], [[0.02, 0.02], [0.05, -0.12]]] as [[number, number], [number, number]][]) L(a, b); } if (n % 2) yield; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(uv.length / 2 * 3), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.userData = { uv, own, up, glow }; put('cloth', m, [q.room!.spots.sail[0], 0, q.room!.spots.sail[2], 0]); hang(m, 0, 0); q.n.patch = 0; yield;
    put('torn', part(h, '', [], k => { for (const [x, z, r, s, c] of [[0, 0, 0.42, 0.3, 0xb0603f], [0.45, 0.2, 0.34, 0.26, 0xa8583a], [-0.4, 0.22, 0.3, 0.3, 0xb96a48], [0.1, 0.38, 0.36, 0.2, 0xb0603f]]) k.g.blob(r, c, x, r * s * 0.6, z, s, 0.35, 1); }), [q.room!.spots.host[0] + 0.35, 0, q.room!.spots.host[2] - 0.75, 0.4]);
  },
  tick(h, q, dt, night, low) {
    const w = h.g.w, n = q.n, m = q.bits.cloth as THREE.Mesh, lit = q.bits.shade.visible, c = (m.material as THREE.MeshBasicMaterial).color; n.wave = Math.max(0, (n.wave ?? 0) - dt * 0.45); if ((n.next = (n.next ?? 0) - dt) < 0) { n.next = n.wave > 0 ? 1 / 24 : 1 / 8; hang(m, w.time, n.wave); }
    c.setRGB(1.12, 0.98, 0.78).lerp(C.setRGB(1.55, 0.92, 0.48), low).lerp(lit ? C.setRGB(0.62, 0.45, 0.30) : C.setRGB(0.13, 0.16, 0.25), smooth(0.05, 0.8, night)); q.bits.torn.visible = flag(h, 'home_sail') < 2; q.bits.shade.position.y = q.room!.spots.lamp[1] + 0.008 * Math.sin(w.time * 1.1); q.bits.shade.position.x = q.room!.spots.lamp[0] + 0.05 * Math.sin(w.time * 0.23);
    const p = flag(h, 'home_patch'); if (p !== n.patch) { n.patch = p; const { own, uv, glow } = m.userData as { own: number[]; uv: number[]; glow: (u: number, v: number) => number }, A = m.geometry.attributes.color as THREE.BufferAttribute; C.setHex(MINE[p] ?? MINE[0]); for (const i of own) { const e = glow(uv[i * 2], uv[i * 2 + 1]); A.setXYZ(i, C.r * e, C.g * e, C.b * e); } A.needsUpdate = true; }
  },
  uses(h, q, put) {
    const g = h.g, f = g.s.flags, T = ROOM.sail; if (f.home_sail === 1 && h.home('sail')) put('cloth', 2.0, 'Take the edge of the cloth', () => { const s = q.room!.spots.cloth, [x, z] = h.at(q.d, s[0], s[2]); g.state = 'cine'; g.run((function* (): Co { yield* sit(g, { to: (g.w.hour + 1) % 24, sec: 4.5, at: { x, z, y: deepOf(q.i) + 0.05, yaw: s[3] + q.d.ry, view: h.seen(q) } }); f.home_sail = 2; g.state = 'play'; g.inp.flush(); h.sitAt(q, 'cloth'); g.seated = true; g.talk('you', function* () { g.seated = true; yield* T.hold; }, () => { g.seated = true; g.talk(HOMES.sail.host!.id); }); })()); }, 3);
    put('patches', 1.6, 'Read the patches', () => pages(h, T.patches)); put('behind', 1.5, 'Look at it from behind', () => tell(h, ...T.behind)); put('rope', 1.2, 'Pull the rope', () => { q.n.wave = 1; g.au.play('gust'); next(h, 'rope', T.rope); });
    put('stones', 1.2, 'Sit by the warm stones', () => rest(h, q, 'stones', T.stones)); put('bed', 1.5, 'Lie down in the hammock', () => h.wait(q, 'bed', 'Not now.', T.bed)); put('note', 1.0, 'Read the note by the door', () => tell(h, ...T.note));
  },
};
/** The cloth from its corner: it hangs from the spar, fills a little, and a pull on the rope runs through it from right to left. */
function hang(m: THREE.Mesh, t: number, wave: number) {
  const { uv, up } = m.userData as { uv: number[]; up: number[] }, A = m.geometry.attributes.position as THREE.BufferAttribute, B = A.array as Float32Array, s = Math.sin, run = 1.25 - (1 - wave) * 1.7;
  for (let i = 0, j = 0; i < uv.length; i += 2, j += 3) { const u = uv[i], v = uv[i + 1], o = 1 - v, b = s(Math.PI * u), e = wave > 0 ? Math.exp(-(((u - run) / 0.16) ** 2)) * Math.min(1, wave * 3) : 0; B[j] = (u - 0.5) * 8 * (1 - 0.05 * s(Math.PI * v)) + 0.03 * s(v * 9 + u * 3) * o; B[j + 1] = 0.35 + v * 4 - 0.09 * Math.abs(s(Math.PI * u * 5)) * v ** 6 + 0.62 * o ** 1.6 * b ** 0.8 + e * 0.12 * o; B[j + 2] = up[i / 2] + 0.34 * b * o ** 0.7 * v ** 0.4 + 0.07 * s(u * 25 + s(v * 3) * 1.2) * (1 - v * 0.6) + 0.018 * s(t * 0.9 + u * 7) * o + e * 0.34 * s(Math.PI * v); } A.needsUpdate = true;
}

const hatch: Act = {
  *make(h, q, put) {
    const P = q.room!.spots, [x, , z] = P.hole; const sea = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.7).rotateX(-Math.PI / 2), SEA()); put('sea', sea, [x, -0.8, z, 0]); put('mud', part(h, '', [], k => { k.g.box(1.9, 0.06, 1.7, 0x6b5c48, 0, 0, 0); for (let i = 0; i < 9; i++) k.g.blob(0.05 + 0.02 * (i % 3), [0x5c4f3e, 0x7a6a54][i % 2], -0.6 + (i * 0.37) % 1.25, 0.05, -0.6 + (i * 0.53) % 1.2, 0.3, 0.3, 1); }), [x, -1.42, z, 0]); yield;
    const c = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 5.6).rotateX(Math.PI / 2), DANCE()); c.renderOrder = 3; put('dance', c, [x, q.room!.h - 0.25, z, 0]); yield; const b = beast('heronseal'); b.root.rotation.order = 'YXZ'; b.root.visible = false; b.u.uShade.value = 0.75; q.stage.add(b.root); q.bits.seal = b.root; b.root.userData.b = b; yield;
  },
  tick(h, q, dt, night, low) {
    const g = h.g, w = g.w, n = q.n, B = q.bits, P = q.room!.spots, [hx, , hz] = P.hole, wet = w.tide > WET, y = -0.74 + 0.5 * w.tide / 0.82, day = 1 - night, fire = 0.35 + 0.65 * Math.max(night, low * 0.6); B.sea.position.y = y + 0.012 * Math.sin(w.time * 1.1); B.sea.visible = y > -1.36; B.mud.visible = !wet || y < -0.7; tint(B.sea, 0.18 + 0.5 * day, fire * (0.9 + 0.1 * Math.sin(w.time * 9)));
    const D = ((B.dance as THREE.Mesh).material as THREE.ShaderMaterial).uniforms; D.uK.value = (B.sea.visible ? clamp((y + 1.35) / 0.5) : 0) * (0.30 + 0.75 * day * (1 - low * 0.3) + 0.35 * night); (D.uTint.value as THREE.Color).setRGB(0.75, 1.15, 1.05).lerp(C.setRGB(1.7, 0.85, 0.35), Math.max(low * 0.7, night * 0.85));
    /* everybody, once */ { const p = g.pl.p, [lx, lz] = [p.x - q.d.x, p.z - q.d.z]; if (g.state === 'play' && p.y < deepOf(q.i) - 0.45 && Math.hypot(lx, lz) < 9) { g.state = 'cine'; g.au.play('splash', p.x, p.y, p.z); g.run((function* (): Co { yield* g.cut(() => { h.sitAt(q, 'look'); g.camSnap = 0; }, '#0d2326'); g.state = 'play'; g.inp.flush(); g.ui.hint(wet ? ROOM.hatch.fell[0] : ROOM.hatch.fell[1], 5); })()); } }
    // she comes when the water is in and nobody looks at the hole: then she waits to be seen, but not for long
    const [X, Z] = h.at(q.d, hx, hz), Y = deepOf(q.i), c = trueAt(V.copy(w.cam.position)); w.cam.getWorldDirection(W); const L = Math.hypot(X - c.x, Y - c.y, Z - c.z), look = (W.x * (X - c.x) + W.y * (Y + 0.1 - c.y) + W.z * (Z - c.z)) / L, seen = look > 0.86 && !h.sat, p = g.pl.p, far = Math.hypot(p.x - X, p.z - Z), [ex, ez] = h.at(q.d, P.edge[0], P.edge[2]), sits = g.seated && Math.hypot(p.x - ex, p.z - ez) < 0.7, b = flag(h, 'home_hatch');
    if (b === 1 && wet && g.state === 'play') { if (sits && !n.up) { n.bored = seen ? Math.max(0, (n.bored ?? 0) - dt * 3) : (n.bored ?? 0) + dt; if (n.bored > 6.5) { n.up = 1; n.t = 0; g.au.play('splash', X, Y, Z); } } else if (!sits && n.up && !n.met) { n.up = 0; n.bored = 0; g.ui.hint(ROOM.hatch.away, 4); } }
    if (b >= 2 && !n.met && g.state === 'play') { /* and later she drops in when she likes */ n.wait = (n.wait ?? 14) - dt; if (!n.up && n.wait < 0 && wet && !seen && far > 1.7) { n.up = 1; n.t = 0; } else if (n.up && (far < 1.5 || (n.t ?? 0) > 9)) { n.up = 0; n.wait = 25 + Math.random() * 40; } }
    if (n.up && b === 1 && h.sat && n.t < 2.6 && n.t + dt >= 2.6) g.ui.hint(ROOM.hatch.behind, 6);
    n.t = (n.t ?? 0) + dt; n.rise = damp(n.rise ?? 0, n.up ? 1 : 0, n.up ? 2.6 : 4.5, dt); const S = B.seal; S.visible = n.rise > 0.03 && wet; if (S.visible) { const a = Math.atan2(p.x - X, p.z - Z) - q.d.ry; S.position.set(hx - 0.1, y - 1.05 + n.rise * (0.42 - y + 0.18), hz - 0.12); S.rotation.set(-0.12, a, 0); S.scale.setScalar(0.92); animBeast(S.userData.b as Beast, w.time, 0, 1); }
    if (n.up && b === 1 && seen && n.rise > 0.7) { n.look = (n.look ?? 0) + dt; if (n.look > 0.5 && !n.met && g.state === 'play') { n.met = 1; g.s.flags.home_hatch = 2; g.au.play('found'); h.sitAt(q, 'there'); g.talk('you', function* () { g.seated = true; yield ROOM.hatch.there[0]; yield ROOM.hatch.there[1]; n.up = 0; g.au.play('splash', X, Y, Z); yield ROOM.hatch.there[2]; }, () => { n.met = 0; n.wait = 60; g.seated = true; g.save(); }); } }
  },
  uses(h, q, put) {
    const g = h.g, T = ROOM.hatch, w = g.w, b = flag(h, 'home_hatch'), wet = w.tide > WET, night = !h.home('hatch');
    if (b === 1) put('edge', 1.25, 'Sit down with your back to the hole', () => { h.sitAt(q, 'edge'); g.seated = true; g.yaw = q.d.ry + Math.PI; g.pitch = -0.02; q.n.bored = 0; q.n.look = 0; if (wet) tell(h, T.sit); else h.wait(q, 'edge', 'Just sit.', T.dry, [['Wait until the water is in.', (w.hour + seaIn(w.hour).high - 1.6 + 24) % 24]]); g.seated = true; }, 2); else put('edge', 1.0, 'Sit down by the hole', () => h.wait(q, 'edge', 'Get up.'));
    put('look', 1.0, 'Look down', () => tell(h, ...T.down(w.tide / 0.82))); put('line', 1.2, 'Pull in the line', () => { g.au.play('splash'); next(h, 'line', T.line); }); put('warm', 1.1, 'Warm your hands', () => rest(h, q, 'warm', T.warm));
    put('beds', 1.3, 'Look behind the curtains', () => tell(h, ...(night ? T.bedsnight : T.beds))); put('bed', 1.3, 'Lie down for a while', () => h.wait(q, 'bed', 'Not now.', T.bed)); put('marks', 0.8, 'Look at the marks on the post', () => tell(h, ...T.marks), 1);
  },
};

const border: Act = {
  *make(h, q, put) {
    const P = q.room!.spots; for (const i of [0, 1]) { put('kettle' + i, part(h, 'pot'), P['kettle' + i]); yield; put('seat' + i, part(h, 'cushion', [[0x9a4a38], [0x3f6078]][i]), P['seat' + i]); yield; }
    put('salt', part(h, '', [], k => { k.g.lathe([[0, 0], [0.045, 0], [0.055, 0.03], [0.045, 0.075], [0.05, 0.085], [0.036, 0.09], [0.034, 0.07], [0, 0.07]], 10, 0xe6e0d0); k.g.cyl(0.034, 0.034, 0.006, 10, 0xffffff, 0, 0.072, 0); k.g.beam([0.01, 0.07, 0], [0.05, 0.13, 0.01], 0.01, 0xa98a66); }), P.salt); yield;
  },
  tick(h, q) {
    const B = q.bits, P = q.room!.spots, s = flag(h, 'home_salt'), t = h.g.w.time, late = s && h.now - flag(h, 'salt_at') > 10; move(B.salt, s ? P.salted : P.salt); move(B.seat1, late ? P.seat2 : P.seat1); for (const i of [0, 1]) B['kettle' + i].rotation.z = 0.014 * Math.sin(t * (0.9 + i * 0.13) + i);
  },
  uses(h, q, put) {
    const g = h.g, f = g.s.flags, T = ROOM.border, late = !!f.home_salt && h.now - Number(f.salt_at ?? 0) > 10; put('notes', 1.35, 'Read the notes', () => pages(h, late ? T.after : T.notes)); if (!f.home_salt) put('table', 1.0, 'Move the salt across the line', () => { f.home_salt = 1; f.salt_at = h.now; g.au.play('tick'); tell(h, ...T.salt); g.save(); }, 1);
    put('plate', 1.0, 'Read the brass plate', () => tell(h, ...T.plate)); put('hearth', 1.2, 'Have tea', () => { h.sitAt(q, 'hearth'); g.talk('you', function* () { g.seated = true; yield T.hearth[0]; const i = (yield ['From the left kettle.', 'From the right kettle.']) as number; yield T.kettles[i]; }, () => { g.pl.stamina = g.pl.maxStamina; g.seated = true; }); });
    put('bed', 1.1, 'Lie down on the left', () => h.wait(q, 'bed', 'Not now.', T.bed[0])); put('bed1', 1.1, 'Lie down on the right', () => h.wait(q, 'bed1', 'Not now.', T.bed1[0])); put('bill', 1.2, 'Read the bill', () => tell(h, ...T.bill));
  },
};
export const ACTS: Record<string, Act> = { bowls, tide, sail, hatch, border };
