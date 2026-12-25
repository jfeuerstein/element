import type { Here, Life, Place } from '../../world/contract';
import type { Mover } from '../../world/movers';

/**
 * A small lock of plain blocks, to try the engine's water and its moving things with: a tank whose water has three marks, a chamber beside it with two gates, a lower pool, a barge that is passed through, a raft. It stands on open ground, so its floor is the ground's own height.
 * Numbers in its own frame: x to the right, z to the front, y from the floor.
 */
export const LOCK = { x: -50, z: -760, ry: 0.3, floor: 66, wall: 5, tank: [-16, 16, -8, 8], chamber: [16.8, 24, -4, 4], pool: [24.8, 40, -8, 8], high: 3.6, low: 1.4, mark: [-3, 0, 0.9], speed: 0.25, fill: 0.5 } as const;
const C = Math.cos(LOCK.ry), S = Math.sin(LOCK.ry);
/** From its own frame to true metres, and back. */
export const out = (x: number, z: number): [number, number] => [LOCK.x + x * C + z * S, LOCK.z - x * S + z * C], into = (X: number, Z: number): [number, number] => { const x = X - LOCK.x, z = Z - LOCK.z; return [x * C - z * S, x * S + z * C]; };
const STONE = 0x8d8778, DARK = 0x5f594e, WOOD = 0x6f5138;
/** The four leaves: which gate, where the hinge is, and which way round it turns. */
const LEAVES = [['high', 16.4, -4, 1], ['high', 16.4, 4, -1], ['low', 24.4, -4, -1], ['low', 24.4, 4, 1]] as const;
export type Turn = 'up' | 'down' | 'lift' | 'lower';
export interface LockLife extends Life { turn(what: Turn): boolean; /** for the test: how high it stands, how far the gates are open */ state: { mark: number; want: 0 | 1; open: { high: number; low: number }; tank: number; chamber: number }; movers: Mover[] }

export const lock: Place = {
  id: 'lock', at: [LOCK.x, LOCK.z], r: 46,
  *build(kit) {
    const k = kit('walls'), { floor, wall: H } = LOCK; k.at(LOCK.x, LOCK.z, LOCK.ry, floor); const block = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, c = STONE) => { k.g.box(x1 - x0, y1 - y0, z1 - z0, c, (x0 + x1) / 2, y0, (z0 + z1) / 2); k.col(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, y0, (z0 + z1) / 2, { surf: 'stone' }); };
    /* a floor under all of it, then the walls round each piece; between tank and chamber, and between chamber and pool, there is a gap as wide as the chamber */ block(-17.2, 41.2, -9.2, 9.2, -1.5, 0, DARK); block(-17.2, 41.2, -9.2, -8, 0, H); block(-17.2, 41.2, 8, 9.2, 0, H); block(-17.2, -16, -8, 8, 0, H); block(40, 41.2, -8, 8, 0, H); block(16, 25, -8, -4, 0, H); block(16, 25, 4, 8, 0, H); yield;
    for (const [g] of LEAVES.map((l, i) => [i, l] as const)) { const q = kit('leaf' + g), hi = LEAVES[g][0] === 'high'; q.loose = true; q.at(0, 0, 0, 0); q.g.box(0.4, hi ? H : 4.4, 3.96, WOOD, 0, 0, 1.98); q.col(0.4, hi ? H : 4.4, 3.96, 0, 0, 1.98, { dyn: true, surf: 'wood' }); }
    for (const [n, w, d] of [['barge', 4.4, 2.6], ['raft', 3, 3]] as const) { const q = kit(n); q.loose = true; q.at(0, 0, 0, 0); q.g.box(w, 0.9, d, WOOD, 0, -0.5, 0); q.g.box(w + 0.1, 0.12, d + 0.1, 0x8a6a48, 0, 0.36, 0); q.col(w, 0.98, d, 0, -0.5, 0, { dyn: true, surf: 'wood' }); }
  },
  *live(here: Here): Generator<void, LockLife> {
    const { floor, tank: T, chamber: K, pool: P } = LOCK, box = (of: string, [a, b, c, d]: readonly number[], first = false) => { const [x, z] = out((a + b) / 2, (c + d) / 2); here.pool({ of, x, z, ry: LOCK.ry, hw: (b - a) / 2, hd: (d - c) / 2, first }); }, was = here.kept('water');
    const st = { mark: was?.[0] ?? 1, want: 0 as 0 | 1, open: { high: 0, low: 1 }, tank: 0, chamber: floor + LOCK.low }; const target = () => floor + LOCK.high + LOCK.mark[st.mark]; st.tank = target(); here.level('trial.tank', st.tank); here.level('trial.chamber', st.chamber); here.level('trial.low', floor + LOCK.low);
    /* up to the leaves on both sides */ box('trial.tank', [T[0], T[1] + 0.4, T[2], T[3]]); box('trial.chamber', [K[0] - 0.4, K[1] + 0.4, K[2], K[3]], true); box('trial.low', [P[0] - 0.4, P[1], P[2], P[3]]); yield;
    /* the tank runs over into the lower pool, broad on one side of the gates and out of a spout on the other: at its lowest mark nothing comes. On the walls something smokes and something burns */ const sill = (z0: number, z1: number, y: number, spout = false) => here.weir({ a: out(25, z0), b: out(25, z1), y: floor + y, from: 'trial.tank', into: 'trial.low', low: floor + 0.2, spout }); sill(-4, -8, 3.2); sill(6.7, 5.3, 3.0, true); { const [x, z] = out(20, 6), [u, w] = out(20, -6); here.smoke(x, floor + LOCK.wall, z); here.fire(u, floor + LOCK.wall, w); }
    const leaves = LEAVES.map(([gate, x, z, s], i) => ({ gate, x, z, s, m: here.mover('leaf' + i) })), barge = here.mover('barge'), raft = here.mover('raft'); let t = 0;
    /** Whoever is where a leaf goes: it turns a quarter round its hinge, out of the chamber. */ const inWay = (gate: 'high' | 'low') => { const s = gate === 'high' ? -1 : 1, [x, z] = out((gate === 'high' ? 16.4 : 24.4) + s * 2, 0); return here.within(x, z, LOCK.ry, 2.4, 4, floor - 1, floor + LOCK.wall - 0.1).length > 0; }, onIt = (gate: 'high' | 'low') => leaves.some(l => l.gate === gate && here.on(l.m));
    const step = (dt: number) => {
      t += dt; const go = (y: number, to: number, v: number) => y + Math.sign(to - y) * Math.min(Math.abs(to - y), v * dt), shut = (g: 'high' | 'low') => { if (st.open[g] > 0 && !inWay(g) && !onIt(g)) st.open[g] = Math.max(0, st.open[g] - dt / 3); }, wide = (g: 'high' | 'low') => { if (st.open[g] < 1 && (st.open[g] > 0 || !onIt(g)) && !inWay(g)) st.open[g] = Math.min(1, st.open[g] + dt / 3); };
      st.tank = go(st.tank, target(), LOCK.speed); const from = st.want ? 'low' : 'high', to = st.want ? 'high' : 'low', side = (g: 'high' | 'low') => (g === 'high' ? st.tank : floor + LOCK.low); shut(from);
      /* while a gate is open the water on both sides of it is one */ if (st.open[from] > 0) st.chamber = side(from); else if (st.open[to] > 0 || Math.abs(st.chamber - side(to)) < 1e-3) { st.chamber = side(to); wide(to); } else st.chamber = go(st.chamber, side(to), LOCK.fill);
      here.level('trial.tank', st.tank); here.level('trial.chamber', st.chamber);
      for (const l of leaves) { const e = st.open[l.gate] ** 2 * (3 - 2 * st.open[l.gate]), [x, z] = out(l.x, l.z); l.m.to(x, floor, z, LOCK.ry + (l.z < 0 ? 0 : Math.PI) + l.s * -e * 1.5); }
      const sway = Math.sin(t * 0.7) * 0.02, float = (m: Mover, x: number, z: number, y: number) => { const [X, Z] = out(x, z); m.to(X, Math.max(y, floor + 0.55) + sway, Z, LOCK.ry); }; float(barge, 20.4, 0, st.chamber); float(raft, -8, 2, st.tank);
    }; step(0); yield;
    return { state: st, movers: [...leaves.map(l => l.m), barge, raft], step, turn(what) { if (what === 'up' || what === 'down') { const m = st.mark + (what === 'up' ? 1 : -1); if (m < 0 || m > 2) return false; st.mark = m; here.keep('water', [m]); return true; } const w = what === 'lift' ? 1 : 0; if (st.want === w) return false; st.want = w; return true; } };
  },
};
