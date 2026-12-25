import type { Object3D } from 'three';
import type { Col, Physics } from './physics';

/** Somebody who may stand on something that moves: whoever is played, people, beasts, a mount. */
export interface Rider {
  x: number; y: number; z: number; /** he has his feet on something. Whoever swims goes with the water by himself, whoever flies or climbs is not taken along */ stands: boolean; swims?: boolean; /** what he stands on, if he knows it */ on?: Col | null;
  /** Take him along: `go` says where a place on it is now, `dy` how much higher, `turn` how far round. Everything he remembers of where he is has to come along (where he was one step ago, where he wants to go), or it is drawn as a jump. */ carried(go: (x: number, z: number) => [number, number], dy: number, turn: number): void;
}
interface Own { c: Col; x: number; z: number; y0: number; y1: number; a: number }

/** Something that moves and that one can stand on: the leaf of a gate, a boat, a lift. It was built round 0, 0, 0 and is set down again and again (`to`). Its solids know whose they are (`Col.of`). What stands still costs nothing. */
export class Mover {
  x = 0; y = 0; z = 0; ry = 0; rx = 0; rz = 0; /** drawn this much longer than it was built: a rope */ tall = 1; /** how far out its solids reach */ r = 0; private own: Own[]; private at: { x: number; y: number; z: number; ry: number } | null = null; private down = false;
  constructor(public id: string, cols: Col[], /** what is seen of it; a test has none */ public mesh: Object3D | null = null) { this.own = cols.map(c => { c.of = this; this.r = Math.max(this.r, Math.hypot(c.x, c.z) + Math.hypot(c.hw, c.hd)); return { c, x: c.x, z: c.z, y0: c.y0, y1: c.y1, a: Math.atan2(c.s, c.c) }; }); }
  get cols() { return this.own.map(o => o.c); }
  /** Down at this place, in true metres. The first time it has not come from anywhere. `rx` and `rz` are only drawn: what one stands on stays level. */
  to(x: number, y: number, z: number, ry = this.ry, rx = 0, rz = 0) {
    const same = this.down && x === this.x && y === this.y && z === this.z && ry === this.ry; if (same && rx === this.rx && rz === this.rz) return this; this.rx = rx; this.rz = rz;
    if (!same) { if (this.down) this.at ??= { x: this.x, y: this.y, z: this.z, ry: this.ry }; const turned = !this.down || ry !== this.ry; this.x = x; this.y = y; this.z = z; this.ry = ry; this.down = true; const c = Math.cos(ry), s = Math.sin(ry); for (const o of this.own) { o.c.x = x + o.x * c + o.z * s; o.c.z = z - o.x * s + o.z * c; o.c.y0 = y + o.y0; o.c.y1 = y + o.y1; if (turned) { o.c.s = Math.sin(o.a + ry); o.c.c = Math.cos(o.a + ry); } } }
    this.show(); return this;
  }
  /** The picture follows. Meshes stand with their matrices fixed, so the group carries the move. */
  show() { const m = this.mesh; if (!m) return; m.position.set(this.x, this.y, this.z); m.rotation.set(this.rx, this.ry, this.rz, 'YXZ'); m.scale.y = this.tall; m.updateMatrix(); m.updateMatrixWorld(true); }
  solid(on: boolean) { for (const o of this.own) if (!!o.c.off === on) o.c.off = !on; }
  /** From here on it counts how far it goes. */
  still() { this.at = null; }
  /** Where it has gone since then; null if nowhere. */
  gone(): { go: (x: number, z: number) => [number, number]; dy: number; turn: number } | null { const a = this.at; if (!a) return null; const turn = this.ry - a.ry, c = Math.cos(turn), s = Math.sin(turn); return { dy: this.y - a.y, turn, go: (x, z) => { const u = x - a.x, w = z - a.z; return [this.x + u * c + w * s, this.z - u * s + w * c]; } }; }
}

/** All that moves just now, and who is on it. One step goes: who stands on what, then everything moves (`go`), then they are taken along; and only after that does anybody walk. */
export class Movers {
  list = new Set<Mover>(); /** everybody who may be taken along; whoever is far from everything that moves is not looked at any further */ riders: () => Iterable<Rider> = () => [];
  constructor(private ph: Physics) {}
  add(m: Mover) { this.list.add(m); return () => { this.list.delete(m); }; }
  /** What somebody stands on, if it can move. */
  under(r: Rider): Mover | null {
    if (!r.stands) return null; if (r.on !== undefined) return r.on?.of instanceof Mover ? r.on.of : null; let near = false; for (const m of this.list) if (Math.abs(r.x - m.x) < m.r + 0.5 && Math.abs(r.z - m.z) < m.r + 0.5) { near = true; break; } if (!near) return null;
    const o = this.ph.ground(r.x, r.z, r.y, 0.15).col?.of; return o instanceof Mover ? o : null;
  }
  /** Does anybody stand on it? For a gate that had better wait. */
  on(m: Mover) { for (const r of this.riders()) if (this.under(r) === m) return true; return false; }
  /** Everybody in an upright box, `ry` turned like a solid, a body's width more on each side. */
  *within(x: number, z: number, ry: number, hw: number, hd: number, y0: number, y1: number, pad = 0.35): Generator<Rider> { const c = Math.cos(ry), s = Math.sin(ry); for (const r of this.riders()) { const dx = r.x - x, dz = r.z - z; if (Math.abs(dx * c - dz * s) < hw + pad && Math.abs(dx * s + dz * c) < hd + pad && r.y < y1 && r.y + 1.7 > y0) yield r; } }
  step(go: () => void) {
    if (!this.list.size) { go(); return; } const on: [Rider, Mover][] = []; for (const r of this.riders()) { const m = this.under(r); if (m) on.push([r, m]); } for (const m of this.list) m.still(); go(); for (const [r, m] of on) { const q = m.gone(); if (q) r.carried(q.go, q.dy, q.turn); }
  }
}
