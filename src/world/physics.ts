import { clamp } from '../core/math';
import type { Terrain } from './terrain';
/** Yawed box or cylinder. `ramp` slopes the top from y1 at -z to ramp at +z (local). */
export interface Col { x: number; z: number; y0: number; y1: number; hw: number; hd: number; s: number; c: number; r?: number; ramp?: number; climb?: boolean; solid?: boolean; off?: boolean; tag?: string; surf?: 'wood' | 'stone' | 'metal' | 'ice' | 'cloth'; dyn?: boolean; group?: string; /** a roof: how high its tiles lie over y0 at a place on it */ over?: (x: number, z: number) => number }
const G = 12;
export class Physics {
  private grid = new Map<number, Col[]>(); /** roofs are kept apart: they are stood on, but push nobody and are in nobody's way when a town is laid out */ private tops = new Map<number, Col[]>(); all: Col[] = []; dyn: Col[] = []; indoor = false; /** a group a ray goes through for the moment */ through = '';
  constructor(public t: Terrain) {}
  private key(i: number, j: number) { return (i + 512) * 1024 + j + 512; }
  add(c: Col) {
    if (c.dyn) { this.dyn.push(c); return c; }
    const grid = c.over ? this.tops : this.grid; if (!c.over) this.all.push(c); const R = c.r ?? Math.hypot(c.hw, c.hd); for (let i = Math.floor((c.x - R) / G); i <= Math.floor((c.x + R) / G); i++) for (let j = Math.floor((c.z - R) / G); j <= Math.floor((c.z + R) / G); j++) { const k = this.key(i, j); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(c); } return c;
  }
  remove(c: Col) { const i = this.dyn.indexOf(c); if (i >= 0) this.dyn.splice(i, 1); }
  near(x: number, z: number): Col[] { const a = this.grid.get(this.key(Math.floor(x / G), Math.floor(z / G))) ?? []; return this.dyn.length ? a.concat(this.dyn) : a; }
  local(c: Col, x: number, z: number): [number, number] { const dx = x - c.x, dz = z - c.z; return [dx * c.c - dz * c.s, dx * c.s + dz * c.c]; }
  topAt(c: Col, x: number, z: number) { if (c.over) { const [lx, lz] = this.local(c, x, z); return c.y0 + c.over(lx, lz); } if (c.ramp === undefined) return c.y1; const [, lz] = this.local(c, x, z); return c.y1 + (c.ramp - c.y1) * clamp((lz + c.hd) / (2 * c.hd)); }
  private inside(c: Col, x: number, z: number, pad: number) { if (c.r !== undefined) return Math.hypot(x - c.x, z - c.z) < c.r + pad; const [lx, lz] = this.local(c, x, z); return Math.abs(lx) < c.hw + pad && Math.abs(lz) < c.hd + pad; }
  /** Highest surface at or below `y + step`. Without `roofs` when something is set down from above: what belongs under a roof is not put on it. */
  ground(x: number, z: number, y: number, step = 0.55, roofs = true): { y: number; col: Col | null } {
    let best = this.indoor ? -999 : this.t.height(x, z), col: Col | null = null;
    for (const c of this.near(x, z)) { if (c.off || !this.inside(c, x, z, 0.12)) continue; const t = this.topAt(c, x, z); if (t <= y + step && t > best) { best = t; col = c; } }
    if (roofs) for (const c of this.tops.get(this.key(Math.floor(x / G), Math.floor(z / G))) ?? []) { if (c.off) continue; const [lx, lz] = this.local(c, x, z); if (Math.abs(lx) > c.hw || Math.abs(lz) > c.hd) continue; const t = c.y0 + c.over!(lx, lz); if (t <= y + step && t > best) { best = t; col = c; } }
    return { y: best, col };
  }
  /** The lowest roof over a place whose eaves lie between two heights. */
  above(x: number, z: number, lo: number, hi: number): Col | null { let best: Col | null = null; for (const c of this.tops.get(this.key(Math.floor(x / G), Math.floor(z / G))) ?? []) { if (c.off || c.y0 < lo || c.y0 > hi || (best && best.y0 < c.y0)) continue; const [lx, lz] = this.local(c, x, z); if (Math.abs(lx) < c.hw && Math.abs(lz) < c.hd) best = c; } return best; }
  /** Pushes a vertical capsule out of walls. Returns the strongest wall normal hit. */
  resolve(p: { x: number; y: number; z: number }, r: number, h: number, step = 0.55): { nx: number; nz: number; col: Col } | null {
    let hit: { nx: number; nz: number; col: Col } | null = null;
    for (let it = 0; it < 2; it++) for (const c of this.near(p.x, p.z)) {
      if (c.off || c.solid === false || p.y + h < c.y0 || this.topAt(c, p.x, p.z) <= p.y + step) continue;
      if (c.r !== undefined) { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz) || 1e-4, o = c.r + r - d; if (o > 0) { p.x += (dx / d) * o; p.z += (dz / d) * o; hit = { nx: dx / d, nz: dz / d, col: c }; } continue; }
      const [lx, lz] = this.local(c, p.x, p.z), ox = c.hw + r - Math.abs(lx), oz = c.hd + r - Math.abs(lz); if (ox <= 0 || oz <= 0) continue;
      let nx = 0, nz = 0; if (ox < oz) nx = Math.sign(lx) || 1; else nz = Math.sign(lz) || 1; const o = Math.min(ox, oz), wx = nx * c.c + nz * c.s, wz = -nx * c.s + nz * c.c; p.x += wx * o; p.z += wz * o; hit = { nx: wx, nz: wz, col: c };
    }
    return hit;
  }
  /** Marching ray against terrain and solids. Returns distance or max. */
  ray(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number, step = 0.4, pad = 0): number {
    for (let d = step; d < max; d += step) { const x = ox + dx * d, y = oy + dy * d, z = oz + dz * d; if (!this.indoor && y < this.t.height(x, z)) return d; for (const c of this.near(x, z)) if (!c.off && c.solid !== false && y > c.y0 && y < this.topAt(c, x, z) && this.inside(c, x, z, pad) && !(this.through && c.group === this.through)) return d; if (d > 30) step = 1; }
    return max;
  }
  /** Where a straight line first meets ground or something solid: the point on its surface, and which way that surface faces there. */
  strike(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number): { x: number; y: number; z: number; n: [number, number, number]; col: Col | null } | null {
    const at = (d: number): Col | true | null => { const x = ox + dx * d, y = oy + dy * d, z = oz + dz * d; if (!this.indoor && y < this.t.height(x, z)) return true; for (const c of this.near(x, z)) if (!c.off && c.solid !== false && y > c.y0 && y < this.topAt(c, x, z) && this.inside(c, x, z, 0)) return c; return null; };
    let a = 0, b = 0, hit = at(0); while (!hit) { if (b >= max) return null; a = b; b = Math.min(max, b + 0.08); hit = at(b); }
    for (let i = 0; i < 10 && b > a; i++) { const m = (a + b) / 2, h = at(m); if (h) { b = m; hit = h; } else a = m; }
    const x = ox + dx * b, y = oy + dy * b, z = oz + dz * b; if (hit === true) return { x, y, z, n: this.t.normal(x, z, 0.7), col: null };
    const c = hit, up = c.ramp === undefined ? 0 : (c.y1 - c.ramp) / (2 * c.hd), top = Math.hypot(1, up), sides: [number, [number, number, number]][] = [[(y - this.topAt(c, x, z)) / top, [up * c.s / top, 1 / top, up * c.c / top]], [c.y0 - y, [0, -1, 0]]];
    if (c.r !== undefined) { const l = Math.hypot(x - c.x, z - c.z) || 1; sides.push([l - c.r, [(x - c.x) / l, 0, (z - c.z) / l]]); } else { const [lx, lz] = this.local(c, x, z), sx = Math.sign(lx) || 1, sz = Math.sign(lz) || 1; sides.push([Math.abs(lx) - c.hw, [sx * c.c, 0, -sx * c.s]], [Math.abs(lz) - c.hd, [sz * c.s, 0, sz * c.c]]); }
    let n: [number, number, number] = [-dx, -dy, -dz], best = -1e9; for (const [q, m] of sides) if (q > best && m[0] * dx + m[1] * dy + m[2] * dz < 0) { best = q; n = m; } /* the side it lies nearest to, of those that face the throw */ return { x, y, z, n, col: c };
  }
}
