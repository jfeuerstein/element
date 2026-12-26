/** A piece of water that has a level of its own: a rectangle, `hw` and `hd` half its sides, turned by `ry` like a solid. `of` names the level, and several pieces may share one: a basin with a lock in its wall is no rectangle. */
export interface Pool { of: string; x: number; z: number; ry: number; hw: number; hd: number; /** a chamber that stands in a basin: what it says holds, whatever lies round it */ first?: boolean }
/** Water that runs down a line, from point to point: x, z and its level there. `w` is half as wide as it is. */
export interface Strip { pts: [x: number, z: number, y: number][]; w: number }
interface Wet { first: number; x: number; z: number; r: number; at(x: number, z: number): number }

/**
 * Water that is not the sea and does not stay as it is: the basins and chambers of a city of locks. The rivers and lakes of the ground are not here (`Terrain.fresh` has them), and in the delta there is nothing of the kind.
 * A place brings its water along and takes it away again (`Here.pool`, `Here.strip`, `Here.level`). Whoever asks how high the water stands, for swimming, for a boat, for a splash, asks `World.level` or `Terrain.fresh` as before and is given the level of now.
 */
export class Waters {
  private list: Wet[] = []; private high = new Map<string, number>(); private dyes = new Map<string, readonly [number, number, number, number]>(); /** goes up with every change of a level, for whoever draws it */ age = 0;
  /** Is there any at all? The ground asks this first. */
  get any() { return this.list.length > 0; }
  private put(q: Wet) { this.list.push(q); this.list.sort((a, b) => b.first - a.first); return () => { const i = this.list.indexOf(q); if (i >= 0) this.list.splice(i, 1); }; }
  /** Puts a piece down. What it gives back takes it away again. */
  pool(p: Pool): () => void { if (!this.high.has(p.of)) throw new Error(`the level of ${p.of} is not known yet: say it first`); const c = Math.cos(p.ry), s = Math.sin(p.ry); return this.put({ first: p.first ? 2 : 1, x: p.x, z: p.z, r: Math.hypot(p.hw, p.hd), at: (x, z) => { const dx = x - p.x, dz = z - p.z; return Math.abs(dx * c - dz * s) > p.hw || Math.abs(dx * s + dz * c) > p.hd ? -99 : this.high.get(p.of)!; } }); }
  strip(q: Strip): () => void {
    const P = q.pts, xs = P.map(p => p[0]), zs = P.map(p => p[1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, z = (Math.min(...zs) + Math.max(...zs)) / 2; return this.put({ first: 0, x, z, r: Math.hypot(Math.max(...xs) - x, Math.max(...zs) - z) + q.w, at: (X, Z) => { let y = -99, best = q.w; for (let i = 1; i < P.length; i++) { const [ax, az, ay] = P[i - 1], [bx, bz, by] = P[i], l = (bx - ax) ** 2 + (bz - az) ** 2, t = Math.max(0, Math.min(1, ((X - ax) * (bx - ax) + (Z - az) * (bz - az)) / l)), d = Math.hypot(X - ax - (bx - ax) * t, Z - az - (bz - az) * t); if (d < best) { best = d; y = ay + (by - ay) * t; } } return y; } });
  }
  level(of: string) { return this.high.get(of) ?? -99; }
  set(of: string, y: number) { if (this.high.get(of) === y) return; this.high.set(of, y); this.age++; }
  /** What is in it: red, green and blue from 0 to 1 and how much of it, 0 for plain water. All pieces with this level have it. */
  dye(of: string, r = 0, g = 0, b = 0, k = 0) { const q = this.dyes.get(of); if (q ? q[0] === r && q[1] === g && q[2] === b && q[3] === k : !k) return; this.dyes.set(of, [r, g, b, k]); this.age++; }
  dyed(of: string): readonly [number, number, number, number] | undefined { return this.dyes.get(of); }
  forget(of: string) { this.high.delete(of); this.dyes.delete(of); }
  /** The level at a place, -99 where there is none of this water. A chamber comes before the basin it stands in, and both before a line. */
  at(x: number, z: number): number { for (const q of this.list) { if (Math.abs(x - q.x) > q.r || Math.abs(z - q.z) > q.r) continue; const y = q.at(x, z); if (y > -90) return y; } return -99; }
}
