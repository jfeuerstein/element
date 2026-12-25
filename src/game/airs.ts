// What moves in the air for a moment and is modelled, not painted on a card: dust, wind, the flash of a blow, stones that fly. Shapes from tools/blender/fx, colours in models/air.ts.
import * as THREE from 'three';
import { clamp } from '../core/math';
import { DUST_LOOK, FLASH_LOOK, WATER_LOOK, WIND_LOOK } from '../models/air';
import { Flip } from '../models/flip';
import { DUST } from '../models/fx.dust.data';
import { FLASH } from '../models/fx.flash.data';
import { SPLASH } from '../models/fx.splash.data';
import { WIND } from '../models/fx.wind.data';
import { GROUNDS, stoneGeo, stones, type Ground } from '../models/stone';
import { LUMPS } from '../models/stone.data';
import { U } from '../render/ink';
/** The mark of a blow: its first drawing, its colour, the skin round it, its light colour. */
const MARK: Record<'earth' | 'fire' | 'water' | 'air' | 'tools', [number, number, number, [number, number, number]]> = { earth: [0, 0x9c8468, 0x34221c, [1.45, 0.98, 0.42]], fire: [4, 0xff7a18, 0xf0480c, [2.3, 1.42, 0.16]], water: [8, 0x2f7fe0, 0x1c5cc0, [0.42, 1.15, 1.95]], air: [12, 0x58b4d2, 0x2c86ac, [0.95, 1.55, 1.75]], tools: [16, 0xe0a04a, 0xb0702c, [2.0, 1.6, 0.9]] };
const FPS = 14, C = new THREE.Color(), D = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), AX = new THREE.Vector3(), HD = new THREE.Vector3(), HP = new THREE.Vector3();
interface Cloud { f0: number; n: number; x: number; y: number; z: number; dx: number; dz: number; vx: number; vz: number; s: number; t: number; hold: number; r: number; g: number; b: number; /** the foot it starts at, while that is still on its way */ on?: { x: number; y: number; z: number } }
interface Rock { x: number; y: number; z: number; vx: number; vy: number; vz: number; s: number; t: number; life: number; fy: number; rot: number; sp: number; ax: THREE.Vector3; c: [number, number, number] }
interface Blow { on: Struck | null; f0: number; n: number; x: number; y: number; z: number; dx: number; dz: number; s: number; t: number; fps: number; sd: number; real: boolean }
/** Somebody a blow lands on. */
export interface Struck { head: THREE.Object3D; hips: THREE.Object3D }
/** Puts the middle of their head in HD, or somewhere no ray goes. */
const face = (on: Struck | null) => { if (!on) return void HD.set(0, -1e4, 0); on.head.getWorldPosition(HD); HD.addScaledVector(AX.setFromMatrixColumn(on.head.matrixWorld, 1).normalize(), 0.13); };
interface Flash { f0: number; on: Struck | null; x: number; y: number; z: number; dx: number; dy: number; dz: number; s: number; t: number; r: number; g: number; b: number; /** its skin */ k: [number, number, number]; l: [number, number, number] }
const ROCKS = 48, ICE: [number, number, number] = [1.35, 2.3, 3.9];
/** The films of wind: first drawing, how many, how many a second. The crescent off a foot and the stroke of a tool are quick and run on the clock on the wall, or the pause of a blow would leave them hanging there. */
const WINDS = { hit: [6, 9, 14, 0], sweep: [15, 3, 22, 1], rise: [18, 9, 14, 0], trail: [31, 4, 14, 0], stroke: [27, 4, 20, 1] } as const;
/** What dust is made of, by the ground it is kicked off. Always a shade darker than that ground, or it is lost on it. */
export const DUSTS: Record<Ground, number> = { stone: 0xc3b49f, sand: 0xd2b787, grass: 0xb7a37c, dirt: 0xbfa583 };
export class Airs {
  private clouds: Cloud[] = []; private rocks: Rock[][] = [[], [], []]; private dust: Flip; private wind: Flip; private star: Flip; private jet: Flip; private jets: { x: number; y: number; z: number; s: number; t: number; r: number }[] = []; /** seconds since the last picture on the clock on the wall: a blow stops the game for a moment, not its flash */ real = 0; private blows: Blow[] = []; /** who was struck last, and for how long yet no stone may fly across their face */ private who: Struck | null = null; private whoT = 0; private stars: Flash[] = []; private flying: [number, number, number, number, number, number, number, number, number, number][] = []; private rk: [THREE.InstancedMesh, THREE.InstancedMesh][];
  constructor(group: THREE.Group) {
    this.dust = new Flip(group, DUST, DUST_LOOK, 16); this.wind = new Flip(group, WIND, WIND_LOOK, 12); this.star = new Flip(group, FLASH, FLASH_LOOK, 8); this.jet = new Flip(group, SPLASH, WATER_LOOK, 6); this.rk = LUMPS.map(d => stones(stoneGeo(d), ROCKS)); for (const p of this.rk) for (const m of p) { m.count = 0; group.add(m); }
  }
  /** A little film of dust: 'blow' stands up in sheets that lean along dx, dz, 'kick' is the low wedge left behind a foot, 'ring' goes up all round a fall and 'puff' is a small one of those. `hold` stretches it. */
  cloud(k: 'kick' | 'puff' | 'ring' | 'blow', x: number, y: number, z: number, dx: number, dz: number, s: number, hex: number, hold = 1, vx = 0, vz = 0, on?: Cloud['on']) {
    if (s < 0.05) return; C.setHex(hex); const l = C.r * 0.3 + C.g * 0.59 + C.b * 0.11, q = 0.22; if (k === 'puff' || k === 'ring') { const e = U.uCam.value as THREE.Vector3, a = Math.atan2(e.x - x, e.z - z) + (Math.random() - 0.5) * 0.6; dx = Math.sin(a); dz = Math.cos(a); /* it is open toward the eye */ }
    if (this.clouds.length > 15) this.clouds.shift(); this.clouds.push({ f0: { blow: 0, kick: 8, puff: 16, ring: 16 }[k], n: 8, x, y, z, dx, dz, vx, vz, s, t: 0, hold, r: C.r + (l - C.r) * q, g: C.g + (l - C.g) * q, b: C.b + (l - C.b) * q, on });
  }
  /** Wind on its way: told anew every frame. L metres from the hand to its nose at x, y, z; `gone` 0-1 as it dies away. */
  fly(x: number, y: number, z: number, dx: number, dy: number, dz: number, L: number, t: number, sd: number, gone = 0) { this.flying.push([x, y, z, dx, dy, dz, L, t, sd, gone]); }
  /** Wind round somebody: 'hit' opens round a body struck along dx, dz, 'sweep' is the arc a kicking foot has just come along, 'stroke' that of a tool, 'rise' winds up from the ground. */
  blow(k: keyof typeof WINDS, x: number, y: number, z: number, dx: number, dz: number, s: number, on: Struck | null = null) { const [f0, n, fps, real] = WINDS[k]; if (this.blows.length > 6) this.blows.shift(); const e = U.uCam.value as THREE.Vector3; this.blows.push({ f0, n, on, x, y, z, dx, dz, s, t: 0, fps, sd: k === 'hit' && (e.x - x) * dz - (e.z - z) * dx < 0 ? -1 : 1 /* its belly is on the side of the eye */, real: !!real }); }
  /** Water thrown up in a crown, `s` metres or so high. */
  crown(x: number, y: number, z: number, s: number) { if (this.jets.length > 5) this.jets.shift(); this.jets.push({ x, y, z, s, t: 0, r: Math.random() * 6.283 }); }
  /** The mark where a blow lands, one of its own for everything that can strike (`MARK`): two strong drawings, then what is left of them flies apart. */
  flash(k: keyof typeof MARK, x: number, y: number, z: number, dx: number, dy: number, dz: number, s: number, /** it stays on the chest of whoever is struck, and off the face */ on: Struck | null = null) { const [f0, hex, skin, light] = MARK[k]; if (on) { this.who = on; this.whoT = 1; } C.setHex(hex); D.setHex(skin); if (this.stars.length > 2) this.stars.shift(); this.stars.push({ f0, x, y, z, on, dx, dy, dz, s, t: 0, r: C.r * 1.25, g: C.g * 1.25, b: C.b * 1.25, k: [D.r, D.g, D.b], l: light }); }
  /** Where the mark sits on somebody: on the side of the chest the blow came from, and as they are seen just now so far down from the head that its heart is clear of the face. The head goes to HD. */
  private chest(c: Flash, at: THREE.Vector3) {
    const { hips } = c.on!, L = Math.hypot(c.dx, c.dy, c.dz) || 1; hips.getWorldPosition(HP); at.copy(HP).lerp(HD, 0.5); at.x -= (c.dx / L) * 0.2; at.y -= (c.dy / L) * 0.2; at.z -= (c.dz / L) * 0.2;
    const e = P.copy(at).sub(U.uCam.value as THREE.Vector3).normalize(), a = AX.copy(at).sub(HD); a.addScaledVector(e, -a.dot(e)); const b = HP.sub(HD); b.addScaledVector(e, -b.dot(e)); if (b.lengthSq() < 1e-4) return; b.normalize(); const m = 0.22 + 0.5 * c.s, q = a.dot(b), w = a.lengthSq(); if (w < m * m) at.addScaledVector(b, Math.min(0.45, Math.sqrt(q * q - w + m * m) - q));
  }
  rock(x: number, y: number, z: number, vx: number, vy: number, vz: number, s: number, life: number, fy = -1e9, of: Ground | 'ice' = 'stone') { const L = this.rocks[Math.floor(Math.random() * 3)]; if (L.length >= ROCKS) L.shift(); L.push({ x, y, z, vx, vy, vz, s, t: 0, life, fy, rot: Math.random() * 6, sp: (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 9), ax: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), c: of === 'ice' ? ICE : (GROUNDS[of][0].toArray() as [number, number, number]) }); }
  update(dt: number) {
    const now = dt > 0 ? Math.max(dt, this.real) : 0; const sun = U.uSunDir.value as THREE.Vector3, dusk = Math.min(1, Math.max(0, (1.5 - U.uSunK.value) / 0.7)); /* once the sun is gone the ground is dim and violet, and cream dust would glow on it */ const sc = U.uSunCol.value, up = 0.55 * (1 - U.uNight.value) * Math.min(1, Math.max(0, (2.95 - U.uSunK.value) / 0.6)), low = 1 - up * (1 - Math.min(1, U.uSunK.value / 2.9)), lr = low * (1 + up * (Math.min(1, sc.r) - 1)), lg = low * (1 + up * (Math.min(1, sc.g / 0.9) - 1)), lb = low * (1 + up * (Math.min(1, sc.b / 0.67) - 1)); /* and a low sun colours it as it colours the paving */ this.dust.begin();
    for (let i = this.clouds.length - 1; i >= 0; i--) { const c = this.clouds[i]; c.t += dt; const f = Math.floor((c.t * FPS) / c.hold); if (c.on) { if (c.t > 0.2 || Math.abs(c.on.y - c.y) > 0.4) c.on = undefined; else { c.x = c.on.x; c.z = c.on.z; } } if (f >= c.n) { this.clouds.splice(i, 1); continue; } const e = 1 - Math.exp(-c.t * 3); this.dust.put(c.f0 + f, c.x + (c.vx * e) / 3, c.y, c.z + (c.vz * e) / 3, c.dx, 0, c.dz, c.s, { a: [c.r * lr * (1 - 0.56 * dusk), c.g * lg * (1 - 0.66 * dusk), c.b * lb * (1 - 0.40 * dusk), f / (c.n - 1)], b: [c.f0 === 8 ? 1 : 0, i * 3.7, 0, 1] }); }
    this.dust.end(); this.wind.begin();
    for (const [x, y, z, dx, dy, dz, L, t, sd, g] of this.flying) { const s = Math.min(1.35, 0.7 + L * 0.28) * (1 - 0.35 * g); this.wind.put(Math.floor(t * 20 + sd * 6) % 6, x, y, z, dx, dy, dz, s, { a: [g, sd, Math.max(0.35, L / (1.95 * s)), 1], c: [0, -1e4, 0, 0] }); } this.flying.length = 0;
    for (let i = this.blows.length - 1; i >= 0; i--) { const c = this.blows[i]; c.t += c.real ? now : dt; const f = Math.floor(c.t * c.fps); if (f >= c.n) { this.blows.splice(i, 1); continue; } face(c.on); this.wind.put(c.f0 + f, c.x, c.y, c.z, c.dx, 0, c.dz, c.s * c.sd, { a: [c.real ? 0 : f / (c.n - 1), 0, 1, c.sd], b: [c.f0 === 27 ? 1 : 0, 0, 0, 0], c: [HD.x, HD.y, HD.z, 0] }); }
    this.wind.end(); this.jet.begin(); for (let i = this.jets.length - 1; i >= 0; i--) { const c = this.jets[i]; c.t += dt; const f = Math.floor(c.t * 15); if (f > 7) { this.jets.splice(i, 1); continue; } this.jet.put(f, c.x, c.y, c.z, Math.sin(c.r), 0, Math.cos(c.r), c.s, { a: [0.045, 0.27, 0.46, f / 7] }); } this.jet.end(); this.star.begin();
    for (let i = this.stars.length - 1; i >= 0; i--) { const c = this.stars[i]; c.t += now; const f = Math.floor(c.t * 18); if (f > 3) { this.stars.splice(i, 1); continue; } S.set(c.x, c.y, c.z); face(c.on); if (c.on) this.chest(c, S); P.copy(U.uCam.value as THREE.Vector3).sub(S).normalize(); P.multiplyScalar(0.34 * (c.on ? clamp((0.95 - (P.x * c.dx + P.z * c.dz) / (Math.hypot(c.dx, c.dz) || 1)) / 0.4) : 1)) /* it stands out toward the eye, or the body it lands on would swallow half of it; but seen from behind whoever is struck it stays on their far side, or it would burn through their back */; this.star.put(c.f0 + f, S.x + P.x, S.y + P.y, S.z + P.z, c.dx, c.dy, c.dz, c.s, { a: [c.r, c.g, c.b, HD.x], b: [...c.k, HD.y], c: [...c.l, HD.z] }); }
    this.star.end();
    if ((this.whoT -= dt) <= 0) this.who = null; face(this.who);
    this.rocks.forEach((L, k) => { const [m, l] = this.rk[k]; let n = 0; for (let i = L.length - 1; i >= 0; i--) { const r = L[i]; r.t += dt; if (r.t > r.life) { L.splice(i, 1); continue; } r.vy -= 15 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; r.rot += r.sp * dt; if (r.y < r.fy + r.s * 0.5 && r.vy < 0) { r.y = r.fy + r.s * 0.5; r.vy *= -0.32; r.vx *= 0.55; r.vz *= 0.55; r.sp *= 0.45; if (Math.abs(r.vy) < 0.5) { r.vy = 0; r.sp = 0; } }
      let g = Math.min(1, (r.life - r.t) / 0.16); P.set(r.x, r.y, r.z); g *= this.aside(P, r.s); Q.setFromAxisAngle(AX.copy(r.ax), Math.floor(r.rot * 3) / 3 /* it turns from drawing to drawing */); m.setMatrixAt(n++, M.compose(P, Q, S.setScalar(r.s * g))); m.instanceColor!.setXYZ(n - 1, ...r.c); } m.count = l.count = n; m.visible = l.visible = n > 0; m.instanceMatrix.needsUpdate = m.instanceColor!.needsUpdate = true; });
  }
  /** What flies, `r` broad, and would lie over the head of whoever was struck last goes behind it, along the ray. Says how much bigger it must be to look the same from there. Good from `update` on until the next. */
  aside(p: THREE.Vector3, r: number): number { if (!this.who) return 1; const eye = U.uCam.value as THREE.Vector3, d = AX.copy(p).sub(eye), l = d.length() || 1; d.divideScalar(l); const a = S.copy(HD).sub(eye).dot(d), to = a + 0.3 + r; if (l > to || S.addScaledVector(d, -a).length() > 0.2 + r) return 1; p.copy(eye).addScaledVector(d, to); return to / l; }
  clear() { this.clouds = []; this.blows = []; this.stars = []; this.jets = []; this.who = null; for (const r of this.rocks) r.length = 0; }
}
