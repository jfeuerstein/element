// What moves in the air for a moment and is modelled, not painted on a card: dust, wind, the flash of a blow, stones that fly. Shapes from tools/blender/fx, colours in models/air.ts.
import * as THREE from 'three';
import { DUST_LOOK, FLASH_LOOK, WIND_LOOK } from '../models/air';
import { Flip } from '../models/flip';
import { DUST } from '../models/fx.dust.data';
import { FLASH } from '../models/fx.flash.data';
import { WIND } from '../models/fx.wind.data';
import { stoneGeo, stones } from '../models/stone';
import { LUMPS } from '../models/stone.data';
import { U } from '../render/ink';
const FPS = 14, C = new THREE.Color(), CREAM = new THREE.Color(0xeadcc4), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), AX = new THREE.Vector3();
interface Cloud { f0: number; n: number; x: number; y: number; z: number; dx: number; dz: number; vx: number; vz: number; s: number; t: number; hold: number; r: number; g: number; b: number }
interface Rock { x: number; y: number; z: number; vx: number; vy: number; vz: number; s: number; t: number; life: number; fy: number; rot: number; sp: number; ax: THREE.Vector3 }
interface Blow { f0: number; n: number; x: number; y: number; z: number; dx: number; dz: number; s: number; t: number; hold: number; sd: number }
interface Flash { x: number; y: number; z: number; dx: number; dy: number; dz: number; s: number; t: number; r: number; g: number; b: number }
const ROCKS = 48;
export class Airs {
  private clouds: Cloud[] = []; private rocks: Rock[][] = [[], [], []]; private dust: Flip; private wind: Flip; private star: Flip; private blows: Blow[] = []; private stars: Flash[] = []; private flying: [number, number, number, number, number, number, number, number, number, number][] = []; private rk: [THREE.InstancedMesh, THREE.InstancedMesh][];
  constructor(group: THREE.Group) {
    this.dust = new Flip(group, DUST, DUST_LOOK, 16); this.wind = new Flip(group, WIND, WIND_LOOK, 8); this.star = new Flip(group, FLASH, FLASH_LOOK, 4); this.rk = LUMPS.map(d => stones(stoneGeo(d), ROCKS)); for (const p of this.rk) for (const m of p) { m.count = 0; group.add(m); }
  }
  /** A little film of dust: 'kick' runs out along dx, dz from a heel, 'puff' is a heap that rolls open, 'ring' runs outward from a fall. `hold` stretches it. */
  cloud(k: 'kick' | 'puff' | 'ring', x: number, y: number, z: number, dx: number, dz: number, s: number, hex: number, hold = 1, vx = 0, vz = 0) {
    if (s < 0.05) return; C.setHex(hex); const l = C.r * 0.3 + C.g * 0.59 + C.b * 0.11, q = 0.5; const r = Math.random() * 6.283; if (k !== 'kick') { dx = Math.sin(r); dz = Math.cos(r); }
    if (this.clouds.length > 15) this.clouds.shift(); C.lerp(CREAM, 0.3); this.clouds.push({ f0: { kick: 0, puff: 9, ring: 18 }[k], n: k === 'ring' ? 8 : 9, x, y, z, dx, dz, vx, vz, s, t: 0, hold, r: C.r + (l * 1.10 - C.r) * q, g: C.g + (l * 0.99 - C.g) * q, b: C.b + (l * 0.90 - C.b) * q });
  }
  /** Wind on its way: told anew every frame. L metres from the hand to its nose at x, y, z; `gone` 0-1 as it dies away. */
  fly(x: number, y: number, z: number, dx: number, dy: number, dz: number, L: number, t: number, sd: number, gone = 0) { this.flying.push([x, y, z, dx, dy, dz, L, t, sd, gone]); }
  /** Wind round somebody: 'hit' opens round a body struck along dx, dz, 'sweep' comes off a foot, 'rise' winds up from the ground. */
  blow(k: 'hit' | 'sweep' | 'rise' | 'trail', x: number, y: number, z: number, dx: number, dz: number, s: number, hold = 1) { const e = U.uCam.value as THREE.Vector3; if (k === 'sweep' && (e.x - x) * dz - (e.z - z) * dx > 0) s = -s; /* it comes round on the side away from the eye, never across whoever kicks */ if (this.blows.length > 5) this.blows.shift(); this.blows.push({ f0: { hit: 6, sweep: 15, rise: 21, trail: 0 }[k], n: k === 'sweep' || k === 'trail' ? 6 : 9, x, y, z, dx, dz, s, t: 0, hold, sd: Math.random() }); }
  /** The star where a blow lands: three drawings, its long lance along the way the blow went. */
  flash(x: number, y: number, z: number, dx: number, dy: number, dz: number, s: number, hex: number) { C.setHex(hex); if (this.stars.length > 3) this.stars.shift(); this.stars.push({ x, y, z, dx, dy, dz, s, t: 0, r: C.r * 1.25, g: C.g * 1.25, b: C.b * 1.25 }); }
  rock(x: number, y: number, z: number, vx: number, vy: number, vz: number, s: number, life: number, fy = -1e9) { const L = this.rocks[Math.floor(Math.random() * 3)]; if (L.length >= ROCKS) L.shift(); L.push({ x, y, z, vx, vy, vz, s, t: 0, life, fy, rot: Math.random() * 6, sp: (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 9), ax: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize() }); }
  update(dt: number) {
    const sun = U.uSunDir.value as THREE.Vector3; this.dust.begin();
    for (let i = this.clouds.length - 1; i >= 0; i--) { const c = this.clouds[i]; c.t += dt; const f = Math.floor((c.t * FPS) / c.hold); if (f >= c.n) { this.clouds.splice(i, 1); continue; } const e = 1 - Math.exp(-c.t * 3); this.dust.put(c.f0 + f, c.x + (c.vx * e) / 3, c.y, c.z + (c.vz * e) / 3, c.dx, 0, c.dz, c.s, { a: [c.r, c.g, c.b, f / (c.n - 1)], b: [sun.x, sun.y, sun.z, c.f0 === 18 ? 0.72 : 1 /* a ring stays under the ankle */] }); }
    this.dust.end(); this.wind.begin();
    for (const [x, y, z, dx, dy, dz, L, t, sd, g] of this.flying) { const s = Math.min(1.35, 0.7 + L * 0.28) * (1 - 0.35 * g); this.wind.put(Math.floor(t * 20 + sd * 6) % 6, x, y, z, dx, dy, dz, s, { a: [g, sd, Math.max(0.35, L / (1.95 * s)), 1] }); } this.flying.length = 0;
    for (let i = this.blows.length - 1; i >= 0; i--) { const c = this.blows[i]; c.t += dt; const f = Math.floor((c.t * FPS) / c.hold); if (f >= c.n) { this.blows.splice(i, 1); continue; } this.wind.put(c.f0 + f, c.x, c.y, c.z, c.dx, 0, c.dz, c.s, { a: [f / (c.n - 1), c.sd, 1, Math.sign(c.s)] }); }
    this.wind.end(); this.star.begin();
    for (let i = this.stars.length - 1; i >= 0; i--) { const c = this.stars[i]; c.t += dt; const f = Math.floor(c.t * 17); if (f > 2) { this.stars.splice(i, 1); continue; } P.copy(U.uCam.value as THREE.Vector3).sub(S.set(c.x, c.y, c.z)).normalize().multiplyScalar(0.34) /* it stands out toward the eye, or the body it lands on would swallow half of it */; this.star.put(f, c.x + P.x, c.y + P.y, c.z + P.z, c.dx, c.dy, c.dz, c.s, { a: [c.r, c.g, c.b, 0] }); }
    this.star.end();
    this.rocks.forEach((L, k) => { const [m, l] = this.rk[k]; let n = 0; for (let i = L.length - 1; i >= 0; i--) { const r = L[i]; r.t += dt; if (r.t > r.life) { L.splice(i, 1); continue; } r.vy -= 15 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; r.rot += r.sp * dt; if (r.y < r.fy + r.s * 0.5 && r.vy < 0) { r.y = r.fy + r.s * 0.5; r.vy *= -0.32; r.vx *= 0.55; r.vz *= 0.55; r.sp *= 0.45; if (Math.abs(r.vy) < 0.5) { r.vy = 0; r.sp = 0; } }
      const g = Math.min(1, (r.life - r.t) / 0.16); Q.setFromAxisAngle(AX.copy(r.ax), Math.floor(r.rot * 3) / 3 /* it turns from drawing to drawing */); m.setMatrixAt(n++, M.compose(P.set(r.x, r.y, r.z), Q, S.setScalar(r.s * g))); } m.count = l.count = n; m.visible = l.visible = n > 0; m.instanceMatrix.needsUpdate = true; });
  }
  clear() { this.clouds = []; this.blows = []; this.stars = []; for (const r of this.rocks) r.length = 0; }
}
