// Taking a picture: the world stands still, the eye comes off its hook and can be walked round, another hour can be tried. What is taken is drawn once more, larger, and handed over as a file.
import * as THREE from 'three';
import { clamp } from '../core/math';
import { outside } from '../world/layout';
import { U } from '../render/ink';
import type { Game } from './game';

/** How far the eye may go from whoever is played, outside and in a room; metres a second. */ const REACH = 18, ROOM = 5, PACE = 3.6;
export class Photo {
  p: THREE.Vector3; yaw: number; pitch: number; roll = 0; fov: number; hour: number; me = true; private was = 0; private hid: boolean; private want: ((b: Blob | null) => void) | null = null;
  constructor(private g: Game) { const c = g.w.cam, d = c.getWorldDirection(new THREE.Vector3()); this.p = c.position.clone(); this.yaw = Math.atan2(-d.x, -d.z); this.pitch = Math.asin(clamp(d.y, -1, 1)); this.fov = Math.round(c.fov); this.hour = g.w.hour; this.hid = g.hidePl; }
  /** One fixed step: the same keys as for walking, and up and down. */
  step(dt: number) {
    const I = this.g.inp, z = this.fov / 60, P = this.g.pl.p, w = this.g.w; this.yaw -= I.lookX * z; this.pitch = clamp(this.pitch - I.lookY * z, -1.5, 1.5); this.fov = clamp(this.fov * Math.exp(I.wheelNow * 0.0012), 12, 90); const v = PACE * (I.down('sprint') ? 3 : 1) * dt, s = Math.sin(this.yaw), c = Math.cos(this.yaw), up = (I.down('rise') ? 1 : 0) - (I.down('down') ? 1 : 0), fl = Math.cos(this.pitch);
    const q = this.p.clone(); q.x += (-s * I.ly * fl + c * I.lx) * v; q.z += (-c * I.ly * fl - s * I.lx) * v; q.y += (Math.sin(this.pitch) * I.ly + up) * v;
    const inn = w.ph.indoor, R = inn ? ROOM : REACH, o = q.clone().sub(P); if (o.length() > R) q.copy(P).add(o.setLength(R)); const lo = inn ? P.y + 0.1 : Math.max(w.t.height(q.x, q.z), w.level(q.x, q.z), P.y - (outside(q.x, q.z) > 0 ? 4 : 40)) + 0.22; q.y = Math.max(q.y, lo); this.p.copy(q);
  }
  look(c: THREE.PerspectiveCamera) { this.g.hidePl = this.hid || !this.me; c.position.copy(this.p); c.rotation.set(this.pitch, this.yaw, this.roll, 'YXZ'); c.near = 0.08; c.fov = this.fov; c.updateProjectionMatrix(); c.updateMatrixWorld(true); U.uSee.at.w = 0; }
  /** The other hour is only for the picture: the day goes on where it stood. */
  begin() { this.was = this.g.w.hour; this.g.w.hour = this.hour; }
  end() { const w = this.g.w; if (this.want) { const f = this.want, k = w.scale; this.want = null; const big = Math.max(k, Math.min(2.5, 3200 / innerWidth)); if (big > k * 1.05) { w.resize(big); w.render(); } const q = w.r.domElement, d = document.createElement('canvas'); d.width = q.width; d.height = q.height; d.getContext('2d')!.drawImage(q, 0, 0); /* the big canvas is wiped at once: what is written to the file is a copy */ d.toBlob(f, 'image/png'); if (big > k * 1.05) { w.resize(k); w.render(); } } w.hour = this.was; }
  take(f: (b: Blob | null) => void) { this.want = f; }
  close() { const c = this.g.w.cam; this.g.hidePl = this.hid; c.near = 0.12; c.rotation.order = 'XYZ'; c.updateProjectionMatrix(); }
}
