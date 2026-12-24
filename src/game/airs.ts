// What moves in the air for a moment and is modelled, not painted on a card: dust, wind, the flash of a blow, stones that fly. Shapes from tools/blender/fx, colours in models/air.ts.
import * as THREE from 'three';
import { DUST_LOOK, FLASH_LOOK, WATER_LOOK, WIND_LOOK } from '../models/air';
import { Flip } from '../models/flip';
import { DUST } from '../models/fx.dust.data';
import { FLASH } from '../models/fx.flash.data';
import { SPLASH } from '../models/fx.splash.data';
import { WIND } from '../models/fx.wind.data';
import { GROUNDS, stoneGeo, stones, type Ground } from '../models/stone';
import { LUMPS } from '../models/stone.data';
import { U } from '../render/ink';
const FPS = 14, C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), AX = new THREE.Vector3();
interface Cloud { f0: number; n: number; x: number; y: number; z: number; dx: number; dz: number; vx: number; vz: number; s: number; t: number; hold: number; r: number; g: number; b: number }
interface Rock { x: number; y: number; z: number; vx: number; vy: number; vz: number; s: number; t: number; life: number; fy: number; rot: number; sp: number; ax: THREE.Vector3; c: [number, number, number] }
interface Blow { f0: number; n: number; x: number; y: number; z: number; dx: number; dz: number; s: number; t: number; fps: number; sd: number; real: boolean }
interface Flash { up: number; x: number; y: number; z: number; dx: number; dy: number; dz: number; s: number; t: number; r: number; g: number; b: number }
const ROCKS = 48, ICE: [number, number, number] = [1.35, 2.3, 3.9];
/** The films of wind: first drawing, how many, how many a second. The crescent off a foot and the stroke of a tool are quick and run on the clock on the wall, or the pause of a blow would leave them hanging there. */
const WINDS = { hit: [6, 9, 14, 0], sweep: [15, 3, 22, 1], rise: [18, 9, 14, 0], trail: [0, 6, 14, 0], stroke: [27, 4, 20, 1] } as const;
/** What dust is made of, by the ground it is kicked off. Always a shade darker than that ground, or it is lost on it. */
export const DUSTS: Record<Ground, number> = { stone: 0xc3b49f, sand: 0xd2b787, grass: 0xb7a37c, dirt: 0xbfa583 };
export class Airs {
  private clouds: Cloud[] = []; private rocks: Rock[][] = [[], [], []]; private dust: Flip; private wind: Flip; private star: Flip; private jet: Flip; private jets: { x: number; y: number; z: number; s: number; t: number; r: number }[] = []; /** seconds since the last picture on the clock on the wall: a blow stops the game for a moment, not its flash */ real = 0; private blows: Blow[] = []; private stars: Flash[] = []; private flying: [number, number, number, number, number, number, number, number, number, number][] = []; private rk: [THREE.InstancedMesh, THREE.InstancedMesh][];
  constructor(group: THREE.Group) {
    this.dust = new Flip(group, DUST, DUST_LOOK, 16); this.wind = new Flip(group, WIND, WIND_LOOK, 12); this.star = new Flip(group, FLASH, FLASH_LOOK, 8); this.jet = new Flip(group, SPLASH, WATER_LOOK, 6); this.rk = LUMPS.map(d => stones(stoneGeo(d), ROCKS)); for (const p of this.rk) for (const m of p) { m.count = 0; group.add(m); }
  }
  /** A little film of dust: 'kick' runs out along dx, dz from a heel, 'puff' is a heap that rolls open, 'ring' runs outward from a fall. `hold` stretches it. */
  cloud(k: 'kick' | 'puff' | 'ring', x: number, y: number, z: number, dx: number, dz: number, s: number, hex: number, hold = 1, vx = 0, vz = 0) {
    if (s < 0.05) return; C.setHex(hex); const l = C.r * 0.3 + C.g * 0.59 + C.b * 0.11, q = 0.22; const r = Math.random() * 6.283; if (k !== 'kick') { dx = Math.sin(r); dz = Math.cos(r); }
    if (this.clouds.length > 15) this.clouds.shift(); this.clouds.push({ f0: { kick: 0, puff: 8, ring: 16 }[k], n: 8, x, y, z, dx, dz, vx, vz, s, t: 0, hold, r: C.r + (l - C.r) * q, g: C.g + (l - C.g) * q, b: C.b + (l - C.b) * q });
  }
  /** Wind on its way: told anew every frame. L metres from the hand to its nose at x, y, z; `gone` 0-1 as it dies away. */
  fly(x: number, y: number, z: number, dx: number, dy: number, dz: number, L: number, t: number, sd: number, gone = 0) { this.flying.push([x, y, z, dx, dy, dz, L, t, sd, gone]); }
  /** Wind round somebody: 'hit' opens round a body struck along dx, dz, 'sweep' is the arc a kicking foot has just come along, 'stroke' that of a tool, 'rise' winds up from the ground. */
  blow(k: keyof typeof WINDS, x: number, y: number, z: number, dx: number, dz: number, s: number) { const [f0, n, fps, real] = WINDS[k]; if (this.blows.length > 6) this.blows.shift(); this.blows.push({ f0, n, x, y, z, dx, dz, s, t: 0, fps, sd: Math.random(), real: !!real }); }
  /** Water thrown up in a crown, `s` metres or so high. */
  crown(x: number, y: number, z: number, s: number) { if (this.jets.length > 5) this.jets.shift(); this.jets.push({ x, y, z, s, t: 0, r: Math.random() * 6.283 }); }
  /** The star where a blow lands: two strong drawings with a long lance along the way the blow went, then only needles that have left it and a thin ring. */
  flash(x: number, y: number, z: number, dx: number, dy: number, dz: number, s: number, hex: number, /** how far it goes up with whoever is lifted by the blow, or it covers the face first and ends at the hip */ up = 0) { C.setHex(hex); if (this.stars.length > 2) this.stars.shift(); this.stars.push({ x, y, z, up, dx, dy, dz, s, t: 0, r: C.r * 1.25, g: C.g * 1.25, b: C.b * 1.25 }); }
  rock(x: number, y: number, z: number, vx: number, vy: number, vz: number, s: number, life: number, fy = -1e9, of: Ground | 'ice' = 'stone') { const L = this.rocks[Math.floor(Math.random() * 3)]; if (L.length >= ROCKS) L.shift(); L.push({ x, y, z, vx, vy, vz, s, t: 0, life, fy, rot: Math.random() * 6, sp: (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 9), ax: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), c: of === 'ice' ? ICE : (GROUNDS[of][0].toArray() as [number, number, number]) }); }
  update(dt: number) {
    const now = dt > 0 ? Math.max(dt, this.real) : 0; const sun = U.uSunDir.value as THREE.Vector3, dusk = Math.min(1, Math.max(0, (1.5 - U.uSunK.value) / 0.7)); /* once the sun is gone the ground is dim and violet, and cream dust would glow on it */ const sc = U.uSunCol.value, up = 0.55 * (1 - U.uNight.value) * Math.min(1, Math.max(0, (2.95 - U.uSunK.value) / 0.6)), low = 1 - up * (1 - Math.min(1, U.uSunK.value / 2.9)), lr = low * (1 + up * (Math.min(1, sc.r) - 1)), lg = low * (1 + up * (Math.min(1, sc.g / 0.9) - 1)), lb = low * (1 + up * (Math.min(1, sc.b / 0.67) - 1)); /* and a low sun colours it as it colours the paving */ this.dust.begin();
    for (let i = this.clouds.length - 1; i >= 0; i--) { const c = this.clouds[i]; c.t += dt; const f = Math.floor((c.t * FPS) / c.hold); if (f >= c.n) { this.clouds.splice(i, 1); continue; } const e = 1 - Math.exp(-c.t * 3); this.dust.put(c.f0 + f, c.x + (c.vx * e) / 3, c.y, c.z + (c.vz * e) / 3, c.dx, 0, c.dz, c.s, { a: [c.r * lr * (1 - 0.56 * dusk), c.g * lg * (1 - 0.66 * dusk), c.b * lb * (1 - 0.40 * dusk), f / (c.n - 1)], b: [sun.x, sun.y, sun.z, c.f0 === 16 ? 0.80 : 1 /* a ring stays under the ankle */] }); }
    this.dust.end(); this.wind.begin();
    for (const [x, y, z, dx, dy, dz, L, t, sd, g] of this.flying) { const s = Math.min(1.35, 0.7 + L * 0.28) * (1 - 0.35 * g); this.wind.put(Math.floor(t * 20 + sd * 6) % 6, x, y, z, dx, dy, dz, s, { a: [g, sd, Math.max(0.35, L / (1.95 * s)), 1] }); } this.flying.length = 0;
    for (let i = this.blows.length - 1; i >= 0; i--) { const c = this.blows[i]; c.t += c.real ? now : dt; const f = Math.floor(c.t * c.fps); if (f >= c.n) { this.blows.splice(i, 1); continue; } this.wind.put(c.f0 + f, c.x, c.y, c.z, c.dx, 0, c.dz, c.s, { a: [c.real ? 0 : f / (c.n - 1), c.sd, 1, 1], b: [c.f0 === 27 ? 1 : 0, 0, 0, 0] }); }
    this.wind.end(); this.jet.begin(); for (let i = this.jets.length - 1; i >= 0; i--) { const c = this.jets[i]; c.t += dt; const f = Math.floor(c.t * 15); if (f > 7) { this.jets.splice(i, 1); continue; } this.jet.put(f, c.x, c.y, c.z, Math.sin(c.r), 0, Math.cos(c.r), c.s, { a: [0.045, 0.27, 0.46, f / 7] }); } this.jet.end(); this.star.begin();
    for (let i = this.stars.length - 1; i >= 0; i--) { const c = this.stars[i]; c.t += now; const f = Math.floor(c.t * 18); if (f > 3) { this.stars.splice(i, 1); continue; } if (c.up && c.t > 1 / 30) { c.y += c.up; c.up = 0; } P.copy(U.uCam.value as THREE.Vector3).sub(S.set(c.x, c.y, c.z)).normalize().multiplyScalar(0.34) /* it stands out toward the eye, or the body it lands on would swallow half of it */; this.star.put(f, c.x + P.x, c.y + P.y, c.z + P.z, c.dx, c.dy, c.dz, c.s, { a: [c.r, c.g, c.b, 0] }); if (f > 1) this.star.put(4, c.x + P.x, c.y + P.y, c.z + P.z, P.x, P.y, P.z, c.s * (0.62 + 0.26 * (f - 2)), { a: [c.r, c.g, c.b, 0] }); }
    this.star.end();
    this.rocks.forEach((L, k) => { const [m, l] = this.rk[k]; let n = 0; for (let i = L.length - 1; i >= 0; i--) { const r = L[i]; r.t += dt; if (r.t > r.life) { L.splice(i, 1); continue; } r.vy -= 15 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; r.rot += r.sp * dt; if (r.y < r.fy + r.s * 0.5 && r.vy < 0) { r.y = r.fy + r.s * 0.5; r.vy *= -0.32; r.vx *= 0.55; r.vz *= 0.55; r.sp *= 0.45; if (Math.abs(r.vy) < 0.5) { r.vy = 0; r.sp = 0; } }
      const g = Math.min(1, (r.life - r.t) / 0.16); Q.setFromAxisAngle(AX.copy(r.ax), Math.floor(r.rot * 3) / 3 /* it turns from drawing to drawing */); m.setMatrixAt(n++, M.compose(P.set(r.x, r.y, r.z), Q, S.setScalar(r.s * g))); m.instanceColor!.setXYZ(n - 1, ...r.c); } m.count = l.count = n; m.visible = l.visible = n > 0; m.instanceMatrix.needsUpdate = m.instanceColor!.needsUpdate = true; });
  }
  clear() { this.clouds = []; this.blows = []; this.stars = []; this.jets = []; for (const r of this.rocks) r.length = 0; }
}
