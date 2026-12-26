import type { Kit } from '../../../models/kit';
import type { Life, Place } from '../../../world/contract';
import type { Mover } from '../../../world/movers';
import { SHUT } from '../places/breadwater';
import { B, F4 } from '../places/plan';
/** The two gates of the Fifth, one on each quay: two leaves as high as a floor and a beam across them. They stay shut until the Hour Bell has rung again; then the Watch takes the beam down and leans it against the post, and that is where it stays. */
const { z, a, b, h } = SHUT, mid = (a + b) / 2, half = (b - a - 2.6) / 2, leaf: Record<string, Mover> = {}, name = (s: number, e: number) => `leaf${s < 0 ? 'w' : 'e'}${e < 0 ? 'a' : 'b'}`, bar = (s: number) => 'bar' + (s < 0 ? 'w' : 'e');
export const gate5 = { /** 0 shut, 1 open */ open: 0,
  /** `lift`: how far the beam is off its hooks, 0 to 1, and then how far the leaves are round. */ set(lift: number, open: number) { this.open = open; for (const s of [-1, 1]) { for (const e of [-1, 1]) { const m = leaf[name(s, e)]; if (!m) continue; const [x, Z] = F4.out(s * mid + e * half, z); m.to(x, B.up, Z, F4.ry + e * 1.75 * open); } const m = leaf[bar(s)]; if (!m) continue; const u = Math.min(1, lift * 2), v = Math.max(0, lift * 2 - 1), [x, Z] = F4.out(s * mid + v * (half - 0.6), z + 0.34 + 0.9 * u - 0.55 * v); m.to(x, B.up + 1.7 + 0.5 * Math.sin(u * Math.PI) * (1 - v) + 0.05 * v, Z, F4.ry, 0, -1.33 * v); } },
};
const one = (kit: (id: string) => Kit, id: string, f: (k: Kit) => void) => { const k = kit(id); k.loose = true; k.at(0, 0, 0, 0); f(k); };
export const gates: Place = {
  id: 'gate5', at: F4.out(0, z), r: 95, near: 425, later: true,
  *build(kit): Generator<void, null> {
    for (const s of [-1, 1]) { for (const e of [-1, 1]) one(kit, name(s, e), k => { /* its hinge at 0, and from there to the middle */ for (let i = 0; i < 9; i++) k.g.box(half / 9 - 0.05, h - 0.25 - ((8 - i) % 3) * 0.05, 0.16, [0x5f4a3a, 0x6b5442, 0x574436][((8 - i) * 2 + (e > 0 ? 1 : 0)) % 3], -e * (i + 0.5) * (half / 9), 0.1, 0); for (const v of [0.7, 2.1, 3.5]) k.g.box(half - 0.05, 0.26, 0.12, 0x4a382c, (-e * half) / 2, v, 0.14); k.g.box(0.3, 0.7, 0.34, 0x4a4644, -e * (half - 1.1), 1.5, 0.28); k.col(half, h + 0.2, 0.4, (-e * half) / 2, 0, 0, { surf: 'wood', climb: false, dyn: true }); }); one(kit, bar(s), k => k.g.box(3.4, 0.34, 0.3, 0x8a6a49)); } return null;
  },
  *live(here): Generator<void, Life> { for (const s of [-1, 1]) { for (const e of [-1, 1]) leaf[name(s, e)] = here.mover(name(s, e)); leaf[bar(s)] = here.mover(bar(s)); } gate5.set(gate5.open, gate5.open); return { close() { for (const k in leaf) delete leaf[k]; } }; },
};
