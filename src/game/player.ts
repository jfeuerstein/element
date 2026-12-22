import * as THREE from 'three';
import { clamp, damp, dampAngle, lerp, wrapAngle } from '../core/math';
import type { Input } from '../core/input';
import { HALF } from '../world/layout';
import type { Col, Physics } from '../world/physics';
import { TU } from './tuning';

export type Discipline = 'earth' | 'water' | 'fire' | 'tools' | 'air';
export type Mode = 'ground' | 'air' | 'glide' | 'climb' | 'swim' | 'grapple' | 'mount';
export interface FX { puff(x: number, y: number, z: number, n: number, c: number, o?: { v?: number; up?: number; s?: number; life?: number; g?: number; glow?: boolean }): void; ring(x: number, y: number, z: number, c: number, r: number): void; pillar(x: number, y: number, z: number, h: number, kind: 'stone' | 'ice'): void; floe(x: number, y: number, z: number): void; line(a: THREE.Vector3 | null, b?: THREE.Vector3): void; bolt(o: THREE.Vector3, d: THREE.Vector3, kind: Discipline): void; sound(n: string, x?: number, y?: number, z?: number, v?: number): void; thermal(x: number, z: number, y: number, life: number, r?: number): void }
export interface Env { level(x: number, z: number): number; updraft(x: number, y: number, z: number): number; wind(x: number, y: number, z: number): [number, number, number] }

/** Kinematic surveyor. Pure simulation: takes input and a world, returns motion. */
export class Player {
  p = new THREE.Vector3(); prev = new THREE.Vector3(); v = new THREE.Vector3(); yaw = 0; mode: Mode = 'ground'; stamina = TU.stamina; maxStamina = TU.stamina; disc: Discipline = 'earth'; ground: Col | null = null; speed = 0;
  coyote = 0; buffer = 0; riseCd = 0; cast = 0; castKind = ''; castT = 0; climbN = new THREE.Vector3(); climbWall = false; tired = false; hook = new THREE.Vector3(); jets = 2; airTime = 0; skating = false; stun = 0; wet = 0; steps = 0; fallV = 0; mounted = false; frozen = false; surf = 'grass'; riseUp = 1; glideK = 1; m = { climb: 1, sprint: 1, swim: 1, regen: 1, jump: 1 }; apex = 0; safe = new THREE.Vector3(); private safeT = 0; dodge = 0; lastFloe = 0; noGlide = false; submerged = 0; /** How far the rock being climbed leans back from upright. */ slope = 0;
  constructor(public ph: Physics, public fx: FX, public env: Env) {}
  place(x: number, y: number, z: number, yaw = this.yaw) { this.p.set(x, y, z); this.prev.copy(this.p); this.v.set(0, 0, 0); this.yaw = yaw; this.mode = this.mounted ? 'mount' : 'ground'; this.airTime = 0; this.apex = y; this.safe.copy(this.p); }
  get dodging() { return this.dodge > 0; }
  private doCast(k: string, d = 0.45) { this.cast = 1; this.castKind = k; this.castT = d; }
  get onFoot() { return this.mode === 'ground'; }

  update(dt: number, inp: Input | null, camYaw: number, camPitch: number, aim: THREE.Vector3) {
    const p = this.p, v = this.v, fx = this.fx, ph = this.ph; this.prev.copy(p); if (this.cast > 0) this.cast = Math.max(0, this.cast - dt / this.castT); this.riseCd -= dt; this.stun -= dt; this.dodge -= dt; this.wet = Math.max(0, this.wet - dt * 0.2);
    const can = inp && !this.frozen && this.stun <= 0; let ix = can ? inp.lx : 0, iy = can ? inp.ly : 0; const mag = Math.hypot(ix, iy), sin = Math.sin(camYaw), cos = Math.cos(camYaw);
    // camera looks along -z at yaw 0
    let wx = ix * cos - iy * sin, wz = -ix * sin - iy * cos; const hit = (a: any) => !!can && inp.hit(a), down = (a: any) => !!can && inp.down(a);
    if (hit('jump')) this.buffer = TU.buffer; else this.buffer -= dt;
    const lvl = ph.indoor ? -999 : this.env.level(p.x, p.z), under = ph.ground(p.x, p.z, p.y, this.mode === 'climb' ? 0.2 : 0.6), th = ph.indoor ? -999 : ph.t.height(p.x, p.z);
    this.skating = false; const depth = lvl - under.y; this.submerged = lvl - p.y;

    if (this.mode === 'grapple') {
      const d = new THREE.Vector3().subVectors(this.hook, p); const L = d.length(); fx.line(p.clone().add(new THREE.Vector3(0, 1.2, 0)), this.hook); d.normalize(); v.lerp(d.multiplyScalar(TU.grappleV), 1 - Math.exp(-9 * dt)); this.yaw = dampAngle(this.yaw, Math.atan2(v.x, v.z), 14, dt); this.airTime += dt; if (L < 2.2 || this.airTime > 2.4 || hit('jump')) { fx.line(null); v.y = Math.max(v.y * 0.35, 7.4); v.x *= 0.45; v.z *= 0.45; this.mode = 'air'; this.airTime = 0.1; }
      this.integrate(dt, 0.2); return;
    }
    if (this.mode === 'swim') {
      const fast = down('sprint') && !this.tired, sp = (fast ? TU.swimFast : TU.swim) * (this.disc === 'water' ? 1.6 : 1); v.x = damp(v.x, wx * sp, 4, dt); v.z = damp(v.z, wz * sp, 4, dt); const target = lvl - 1.22; v.y = damp(v.y, clamp((target - p.y) * 5, -4, 4), 8, dt); if (mag > 0.1) this.yaw = dampAngle(this.yaw, Math.atan2(wx, wz), 6, dt); this.spend((this.disc === 'water' ? 0 : fast ? 6 : 1.1) * (mag > 0.1 ? 1 : 0) * this.m.swim, dt); this.wet = 1; this.speed = Math.hypot(v.x, v.z);
      if (this.buffer > 0) { this.buffer = 0; v.y = 7; this.mode = 'air'; this.airTime = 0; fx.sound('splash', p.x, p.y, p.z, 0.5); fx.puff(p.x, lvl, p.z, 14, 0xdff2ee, { v: 2.4, up: 4 }); }
      if (hit('rise')) this.tryRise(aim, camYaw, camPitch, lvl); if (depth < 1.05) { this.mode = 'ground'; } const wall = this.integrate(dt, 0.6); if (wall && wall.col.climb && mag > 0.3 && !this.tired && -(wx * wall.nx + wz * wall.nz) > 0.4 && ph.topAt(wall.col, p.x, p.z) > lvl + 0.2) { this.pushT += dt; if (this.pushT > 0.2) { this.pushT = 0; this.mode = 'climb'; this.climbWall = true; this.climbN.set(wall.nx, 0, wall.nz); p.y = lvl - 0.9; fx.sound('splash', p.x, p.y, p.z, 0.3); } } if (this.stamina <= 0) this.rescue = true; return;
    }
    if (this.mode === 'climb') {
      this.speed = mag * TU.climbUp; const tired = this.tired; this.spend((mag > 0.1 ? TU.climbCost : 1.2) * this.m.climb, dt); let f = -(wx * this.climbN.x + wz * this.climbN.z), side = wx * -this.climbN.z + wz * this.climbN.x; if (Math.abs(f) < 0.05 && mag > 0.1 && Math.abs(side) < 0.2) f = iy; const up = clamp(f, -1, 1) * TU.climbUp * (tired ? 0.25 : 1);
      if (this.climbWall) { this.slope = 0; v.set(side * -this.climbN.z * 2, up, side * this.climbN.x * 2); v.x -= this.climbN.x * 1.5; v.z -= this.climbN.z * 1.5; this.yaw = dampAngle(this.yaw, Math.atan2(-this.climbN.x, -this.climbN.z), 12, dt); p.addScaledVector(v, dt); const h = ph.resolve(p, 0.34, 1.5, 0.12); if (h) this.climbN.set(h.nx, 0, h.nz); else { p.x -= this.climbN.x * 0.55; p.z -= this.climbN.z * 0.55; const g = ph.ground(p.x, p.z, p.y + 0.6, 0.7); if (g.y > p.y - 0.5 && g.y <= p.y + 1.3) { p.y = g.y; v.set(-this.climbN.x * 2, 0, -this.climbN.z * 2); this.mode = 'ground'; } else { this.mode = 'air'; v.set(-this.climbN.x * 2.4, 3.6, -this.climbN.z * 2.4); } return; } const g = ph.ground(p.x, p.z, p.y, 0.1); if (p.y <= g.y + 0.02 && up <= 0) { p.y = g.y; this.mode = 'ground'; } }
      else { const n = ph.t.normal(p.x, p.z, 0.9), hl = Math.hypot(n[0], n[2]) || 1e-3, gx = n[0] / hl, gz = n[2] / hl; const uf = -(wx * gx + wz * gz), sd = wx * -gz + wz * gx, rate = TU.climbUp * (tired ? 0.25 : 1), sl = Math.max(0.35, n[1]); const hx = -gx * uf * rate * sl + -gz * sd * 2.2, hz = -gz * uf * rate * sl + gx * sd * 2.2; p.x += hx * dt; p.z += hz * dt; ph.resolve(p, 0.34, 1.5); const y = ph.t.height(p.x, p.z), dy = y - p.y; p.y = Math.abs(dy) > rate * dt * 1.6 ? p.y + Math.sign(dy) * rate * dt * 1.6 : y; if (p.y < y) p.y = Math.min(y, p.y); this.climbN.set(gx, 0, gz); this.slope = Math.asin(clamp(n[1], 0, 0.8)); this.yaw = dampAngle(this.yaw, Math.atan2(-gx, -gz), 12, dt); v.set(hx, uf * rate, hz); if (n[1] > TU.steep + 0.06) { p.y = y; this.mode = 'ground'; } }
      if (hit('down') || this.stamina <= 0) { this.mode = 'air'; this.airTime = 0; v.set(this.climbN.x * 3, 0.5, this.climbN.z * 3); this.riseCd = 0.3; }
      else if (this.buffer > 0) { this.buffer = 0; this.mode = 'air'; this.airTime = 0; if (f < -0.3) v.set(this.climbN.x * 6, 6.5, this.climbN.z * 6); else { v.set(-this.climbN.x * 1.2, 8.2, -this.climbN.z * 1.2); this.spendNow(9); } fx.sound('jump', p.x, p.y, p.z, 0.4); }
      if (hit('rise')) this.tryRise(aim, camYaw, camPitch, lvl); if (lvl > p.y + 1.25) this.mode = 'swim'; return;
    }
    if (this.mode !== 'glide') this.gw = [0, 0];
    if (this.mode === 'glide') {
      const w = this.env.wind(p.x, p.y, p.z), spd = Math.hypot(v.x - this.gw[0], v.z - this.gw[1]), air = this.disc === 'air'; if (mag > 0.1) this.yaw = dampAngle(this.yaw, Math.atan2(wx, wz), TU.glideTurn * (air ? 1.5 : 1), dt); const dive = clamp(-camPitch * 0.9, -0.5, 0.9) * Math.max(0, iy); const tgt = TU.glideFwd * this.glideK * (air ? 1.5 : 1) * (0.72 + 0.4 * Math.max(0, iy)) * (1 + dive * 0.55); const s = damp(spd, tgt, 1.6, dt); this.gw = [w[0], w[2]]; v.x = Math.sin(this.yaw) * s + w[0]; v.z = Math.cos(this.yaw) * s + w[2]; const up = this.env.updraft(p.x, p.y, p.z); let vy = -TU.glideSink / this.glideK * (1 + Math.max(0, dive) * 4.4) + (dive < 0 ? 0.6 : 0) + up + w[1]; if (air) vy = up + w[1] + camPitch * 13 * Math.max(0, iy) - (iy > 0 ? 0 : 0.8); if (vy > 0) vy *= clamp((TU.skyTop - p.y) / 40); if (p.y > TU.skyTop) vy = Math.min(vy, -2); v.y = damp(v.y, vy, 3.2, dt); if (!air) this.spend(up > 1 ? -4 : TU.glideCost, dt); this.speed = s;
      if (air && hit('rise')) { const k = 20; v.x = Math.sin(this.yaw) * k; v.z = Math.cos(this.yaw) * k; v.y += 6; fx.sound('gust', p.x, p.y, p.z, 0.7); fx.puff(p.x, p.y, p.z, 18, 0xffffff, { v: 4, up: 0, s: 0.35, g: 0 }); this.doCast('rise', 0.5); }
      this.integrate(dt, 0.3); const g = ph.ground(p.x, p.z, p.y, 0.3); if (p.y <= g.y + 0.05) this.land(g.y); else if (hit('down') || (this.buffer > 0 && !air) || this.stamina <= 0) { this.buffer = 0; this.mode = 'air'; this.airTime = 0.2; fx.sound('cloth', p.x, p.y, p.z, 0.4); } else if (this.buffer > 0 && air) { this.buffer = 0; this.mode = 'air'; } if (lvl > p.y + 0.6) this.enterWater(lvl); return;
    }

    // ground, air and mount share acceleration
    const grounded = this.mode === 'ground' || (this.mode === 'mount' && this.airTime <= 0), mt = this.mode === 'mount'; let max = mag * (mt ? (down('sprint') ? TU.mountRun : 8) : TU.run); const sprint = down('sprint') && mag > 0.1 && !this.tired;
    if (!mt && sprint) { max = TU.sprint; const D = this.disc; const water = depth > 0.2 && lvl > under.y; if (grounded && !ph.indoor && (D === 'earth' ? !under.col || under.col.surf === 'stone' : D === 'water' ? water || (under.col?.surf === 'ice') : D === 'fire' ? true : D === 'air' ? true : false) && this.speed > 7.6) { this.skating = true; max = TU.skateV * (D === 'fire' ? 1.06 : D === 'air' ? 1.35 : 1); this.spend(TU.skateCost * this.m.sprint, dt); } else this.spend(TU.sprintCost * (D === 'tools' ? 0.55 : 1) * this.m.sprint, dt); } else if (grounded && !mt) this.regen(dt); else if (mt) this.regen(dt * 0.7);
    if (this.disc === 'water' && !mt && !ph.indoor && sprint && lvl > under.y + 0.12 && p.y < lvl + 0.9 && p.y > lvl - 0.8 && this.lastFloe <= 0) { fx.floe(p.x + Math.sin(this.yaw) * 1.7, lvl, p.z + Math.cos(this.yaw) * 1.7); fx.floe(p.x, lvl, p.z); this.lastFloe = 0.085; } this.lastFloe -= dt;
    const acc = grounded ? (mag > 0.05 ? TU.accel * (mt ? 0.6 : 1) : TU.friction * (mt ? 0.6 : 1)) : TU.airAccel; const tx = wx * (mag ? max / mag : 0), tz = wz * (mag ? max / mag : 0), dx = tx - v.x, dz = tz - v.z, dl = Math.hypot(dx, dz), st = acc * dt; if (grounded || mag > 0.05) { if (dl <= st) { v.x = tx; v.z = tz; } else { v.x += (dx / dl) * st; v.z += (dz / dl) * st; } } this.speed = Math.hypot(v.x, v.z);
    if (mag > 0.05) this.yaw = dampAngle(this.yaw, Math.atan2(wx, wz), grounded ? TU.turn : 6, dt);
    if (grounded) { this.coyote = TU.coyote; this.jets = 2; } else this.coyote -= dt;
    // steep ground becomes a climb (or a scramble on the mount)
    if (grounded && !under.col && !ph.indoor) { const n = ph.t.normal(p.x, p.z, 1), hl = Math.hypot(n[0], n[2]); if (n[1] < TU.steep && hl > 0.1) { if (mt) { const up = -(wx * n[0] + wz * n[2]) / hl; const k = clamp(n[1] * 1.7, 0.16, 1); v.x *= lerp(1, k, Math.max(0, up)); v.z *= lerp(1, k, Math.max(0, up)); } else if (!this.tired) { this.mode = 'climb'; this.climbWall = false; this.climbN.set(n[0] / hl, 0, n[2] / hl); return; } else { v.x += n[0] * 30 * dt; v.z += n[2] * 30 * dt; } } }
    if (this.buffer > 0 && (this.coyote > 0)) { this.buffer = 0; this.coyote = 0; v.y = mt ? TU.mountJump : TU.jump * this.m.jump; if (!mt) this.mode = 'air'; this.airTime = 0.001; this.apex = p.y; fx.sound('jump', p.x, p.y, p.z, 0.4); fx.puff(p.x, p.y, p.z, 5, 0xd8c8a0, { v: 1.2 }); }
    else if (!grounded && !mt && this.airTime > 0.16) {
      if (this.buffer > 0 && !this.noGlide && this.stamina > 4 && p.y - under.y > 1.3 && p.y > lvl + 0.6) { this.buffer = 0; this.mode = 'glide'; v.y = Math.max(v.y * 0.3, -2); fx.sound('glide', p.x, p.y, p.z, 0.7); return; }
    }
    if (hit('rise') && !mt) this.tryRise(aim, camYaw, camPitch, lvl);
    if (hit('strike') && !mt && this.cast < 0.2) { this.doCast('strike', 0.42); const d = aim.clone(); d.y = clamp(d.y, -0.35, 0.5); d.normalize(); this.yaw = Math.atan2(d.x, d.z); fx.bolt(new THREE.Vector3(p.x, p.y + 1.15, p.z).addScaledVector(d, 0.7), d, this.disc); fx.sound('strike-' + this.disc, p.x, p.y, p.z, 0.7); }
    if (hit('down') && grounded && !mt && this.dodge <= 0) { this.dodge = 0.7; const a = mag > 0.1 ? Math.atan2(wx, wz) : this.yaw + Math.PI; v.x = Math.sin(a) * 13; v.z = Math.cos(a) * 13; fx.sound('cloth', p.x, p.y, p.z, 0.5); fx.puff(p.x, p.y, p.z, 8, 0xd8c8a0, { v: 2 }); }
    if (grounded) {
      v.y = 0; const wall = this.integrate(dt, 0.6); const g = ph.ground(p.x, p.z, p.y, 0.65); this.ground = g.col; const drop = p.y - g.y; if (drop > (this.speed > 7 ? 0.9 : 0.6)) { if (mt) this.airTime = 0.01; else { this.mode = 'air'; this.airTime = 0; } this.apex = p.y; } else p.y = damp(p.y, g.y, g.col?.ramp !== undefined || !g.col ? 60 : 26, dt);
      if (wall && !mt && wall.col.climb && mag > 0.3 && !this.tired && ph.topAt(wall.col, p.x, p.z) > p.y + 0.9) { this.pushT += dt * (-(wx * wall.nx + wz * wall.nz) > 0.5 ? 1 : -2); if (this.pushT > 0.13) { this.pushT = 0; this.mode = 'climb'; this.climbWall = true; this.climbN.set(wall.nx, 0, wall.nz); } } else this.pushT = Math.max(0, this.pushT - dt);
      const lv = this.env.level(p.x, p.z); if (!ph.indoor && lv > p.y + 1.25) this.enterWater(lv); if ((this.safeT -= dt) < 0 && lv < p.y + 0.4 && (g.col ? !g.col.dyn : ph.t.normal(p.x, p.z)[1] > 0.8)) { this.safe.copy(p); this.safeT = 0.5; }
      this.surf = !ph.indoor && lv > p.y + 0.03 ? 'water' : g.col ? g.col.surf ?? 'stone' : ph.t.sample(ph.t.sand, p.x, p.z) > 0.5 ? 'sand' : ph.t.normal(p.x, p.z)[1] < 0.74 ? 'stone' : ph.t.sample(ph.t.path, p.x, p.z) > 0.4 ? 'dirt' : 'grass';
      if (this.speed > 0.4 && !this.skating) { this.steps += this.speed * dt; if (this.steps > (mt ? 2 : 1.05 + this.speed * 0.09)) { this.steps = 0; fx.sound((mt ? 'hoof-' : 'step-') + this.surf, p.x, p.y, p.z, 0.25 + this.speed * 0.03); if (this.surf === 'water') fx.puff(p.x, lv, p.z, 4, 0xe6f4ee, { v: 1, up: 2 }); else if (this.speed > 7 || this.surf === 'sand') fx.puff(p.x, p.y, p.z, 2, this.surf === 'sand' ? 0xe0cc9a : 0xcdbb92, { v: 0.7, up: 0.8, s: 0.22 }); } }
      if (this.skating) { const D = this.disc, c = D === 'earth' ? 0xb79c74 : D === 'water' ? 0xe2f6f6 : D === 'fire' ? 0xff9a3c : 0xffffff; fx.puff(p.x - Math.sin(this.yaw) * 0.5, p.y + 0.05, p.z - Math.cos(this.yaw) * 0.5, D === 'fire' ? 2 : 1, c, { v: 1, up: D === 'fire' ? 0.5 : 1.2, s: 0.3, glow: D === 'fire', life: 0.5 }); if (Math.random() < dt * 7) fx.sound('skate-' + D, p.x, p.y, p.z, 0.25); }
    } else {
      this.airTime += dt; v.y = Math.max(-TU.fallCap, v.y - TU.gravity * dt * (v.y < 0 ? 1.12 : down('jump') || this.airTime > 0.5 ? 0.86 : 1.4)); this.apex = Math.max(this.apex, p.y); const wall = this.integrate(dt, 0.3); const g = ph.ground(p.x, p.z, p.y, v.y <= 0 ? 0.35 : 0); if (p.y <= g.y && v.y <= 0.01) { if (mt) { p.y = g.y; this.airTime = 0; fx.sound('land', p.x, p.y, p.z, 0.5); } else this.land(g.y); }
      else if (p.y < th - 0.02 && !ph.indoor) { p.y = th; if (!mt) this.mode = 'ground'; else this.airTime = 0; }
      else if (wall && !mt && wall.col.climb && !this.tired && this.airTime > 0.12 && this.riseCd < 0.2 && mag > 0.2 && -(wx * wall.nx + wz * wall.nz) > 0.4 && ph.topAt(wall.col, p.x, p.z) > p.y + 0.5) { this.mode = 'climb'; this.climbWall = true; this.climbN.set(wall.nx, 0, wall.nz); v.set(0, 0, 0); }
      if (!ph.indoor && lvl > p.y + 0.5 && v.y < 0 && !(this.disc === 'water' && sprint)) { if (mt) { if (lvl > p.y + 1.6) this.wantDismount = true; } else this.enterWater(lvl); }
    }
    if (mt && lvl > p.y + 1.7) this.wantDismount = true;
  }
  rescue = false; wantDismount = false; private pushT = 0;
  /** Wind already in v while gliding, so airspeed is measured without it. */
  private gw: [number, number] = [0, 0];
  private integrate(dt: number, step: number) { const p = this.p, v = this.v, L = Math.hypot(v.x, v.z) * dt, n = Math.max(1, Math.ceil(L / 0.3)); let hit: any = null; for (let i = 0; i < n; i++) { p.x += (v.x * dt) / n; p.z += (v.z * dt) / n; const h = this.ph.resolve(p, this.mode === 'mount' ? 0.6 : 0.34, 1.6, step); if (h) { hit = h; const d = v.x * h.nx + v.z * h.nz; if (d < 0) { v.x -= d * h.nx; v.z -= d * h.nz; } } } p.y += v.y * dt; if (v.y > 0 && this.ph.indoor && p.y > 22.6 - 300 + 10) v.y = 0; const B = HALF - 14; p.x = clamp(p.x, -B, B); p.z = clamp(p.z, -B, B); return hit as { nx: number; nz: number; col: Col } | null; }
  private land(y: number) { const f = Math.max(0, this.apex - y), vy = -this.v.y; this.p.y = y; this.v.y = 0; this.fallV = vy; this.mode = 'ground'; this.airTime = 0; this.fx.sound('land', this.p.x, y, this.p.z, clamp(vy / 22, 0.15, 1)); this.fx.puff(this.p.x, y, this.p.z, Math.min(22, 3 + vy), 0xd8c8a0, { v: 0.6 + vy * 0.12, up: 0.6 }); if (vy > 27 && f > 20) { this.stun = 0.9; this.v.x *= 0.2; this.v.z *= 0.2; this.hard = true; } }
  hard = false;
  private enterWater(l: number) { this.mode = 'swim'; this.fx.sound('splash', this.p.x, l, this.p.z, clamp(-this.v.y / 14, 0.3, 1)); this.fx.puff(this.p.x, l, this.p.z, 20, 0xe6f4ee, { v: 2.5, up: 5 }); this.v.y *= 0.3; this.v.x *= 0.5; this.v.z *= 0.5; }
  private spend(r: number, dt: number) { this.stamina = clamp(this.stamina - r * dt, 0, this.maxStamina); if (this.stamina <= 0) this.tired = true; }
  spendNow(n: number) { this.stamina = clamp(this.stamina - n, 0, this.maxStamina); if (this.stamina <= 0) this.tired = true; }
  private regen(dt: number) { this.stamina = clamp(this.stamina + TU.regen * this.m.regen * dt, 0, this.maxStamina); if (this.stamina > this.maxStamina * 0.4) this.tired = false; }

  /** The signature travel move of each discipline. */
  tryRise(aim: THREE.Vector3, camYaw: number, camPitch: number, lvl: number) {
    if (this.riseCd > 0 || this.tired) return; const p = this.p, v = this.v, fx = this.fx, U = this.riseUp, D = this.disc, fwd = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw)), g = this.ph.ground(p.x, p.z, p.y + 0.2, 0.3).y, near = p.y - g < 2.2; this.riseCd = TU.riseCd;
    if (D === 'earth' || D === 'water') {
      const overWater = lvl > g + 0.4 && p.y < lvl + 2; if (!near && !(D === 'water' && overWater) && this.mode !== 'climb') { fx.sound('fizzle', p.x, p.y, p.z, 0.4); return; } if (D === 'earth' && overWater && lvl - g > 1.4) { fx.sound('fizzle', p.x, p.y, p.z, 0.4); this.hint = 'Stone has nothing to stand on here.'; return; }
      const boost = D === 'water' ? (overWater ? 1.18 : 0.92) : 1.02, h = TU.pillarH * U * boost; let x = p.x, z = p.z; if (this.mode === 'climb') { x += this.climbN.x * 0.9; z += this.climbN.z * 0.9; p.x = x; p.z = z; } const base = this.mode === 'climb' ? p.y - 1.4 : overWater ? lvl : g; fx.pillar(x, base, z, this.mode === 'climb' ? 1.4 + h * 0.62 : h, D === 'earth' ? 'stone' : 'ice'); v.y = TU.riseV * Math.sqrt(U * boost) * (this.mode === 'climb' ? 0.92 : 1); v.x = v.x * 0.5 + fwd.x * 1.2; v.z = v.z * 0.5 + fwd.z * 1.2; if (this.mode === 'climb') { v.x -= this.climbN.x * 2; v.z -= this.climbN.z * 2; } this.mode = 'air'; this.airTime = 0; this.apex = p.y; this.spendNow(TU.riseCost); this.doCast('rise', 0.55); fx.sound('rise-' + D, p.x, p.y, p.z, 0.9); fx.puff(x, base, z, 22, D === 'earth' ? 0xb79c74 : 0xe2f6f6, { v: 3.4, up: 3.4, s: 0.4 });
    } else if (D === 'fire') {
      if (this.jets <= 0) { fx.sound('fizzle', p.x, p.y, p.z, 0.4); return; } this.jets--; if (this.mode === 'climb') { v.set(this.climbN.x * -0.6, 0, this.climbN.z * -0.6); } v.y = Math.max(v.y, 0) * 0.3 + TU.jetV * Math.sqrt(U); v.x += fwd.x * 3; v.z += fwd.z * 3; this.mode = 'air'; this.airTime = 0; this.apex = p.y; this.spendNow(TU.jetCost); this.riseCd = 0.3; this.doCast('rise', 0.4); fx.sound('rise-fire', p.x, p.y, p.z, 0.9); fx.puff(p.x, p.y + 0.3, p.z, 26, 0xff9a3c, { v: 2.6, up: -5, s: 0.4, glow: true, life: 0.5 }); fx.ring(p.x, p.y + 0.1, p.z, 0xffb45a, 2.4); if (near) fx.thermal(p.x, p.z, g, 7);
    } else if (D === 'tools') {
      const o = new THREE.Vector3(p.x, p.y + 1.5, p.z), R = TU.grappleRange * U; let best = this.ph.ray(o.x, o.y, o.z, aim.x, aim.y, aim.z, R, 0.35, 0.15); if (best >= R) { for (const d of [0.1, 0.2, 0.3, -0.08]) { const a = aim.clone(); a.y += d; a.normalize(); const q = this.ph.ray(o.x, o.y, o.z, a.x, a.y, a.z, R, 0.35, 0.3); if (q < R) { best = q; aim = a; break; } } } if (best >= R || best < 2.5) { fx.sound('fizzle', p.x, p.y, p.z, 0.4); this.hint = best < 2.5 ? '' : 'Nothing in reach for the hook.'; return; } this.hook.copy(o).addScaledVector(aim, best); this.hook.y += 0.7; this.mode = 'grapple'; this.airTime = 0; this.spendNow(10); this.doCast('grapple', 0.4); fx.sound('grapple', p.x, p.y, p.z, 0.8);
    } else { if (this.mode === 'climb') this.mode = 'air'; v.y = 17; this.mode = 'air'; this.airTime = 0.2; this.apex = p.y; this.riseCd = 0.4; this.doCast('rise', 0.5); fx.sound('gust', p.x, p.y, p.z, 0.8); fx.ring(p.x, p.y + 0.1, p.z, 0xffffff, 3); fx.puff(p.x, p.y, p.z, 20, 0xffffff, { v: 3, up: 1, s: 0.35, g: 0 }); }
  }
  hint = '';
}
export { wrapAngle };
