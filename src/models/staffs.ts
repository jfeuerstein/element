import type { Geo } from './geo';

const INK = 0x2a1d22, BRASS = 0xc9a25e, WOOD = 0x6a4a30;
/** Sticks that say who leans on them. All stand along y, held about the middle, with the foot at -0.74, where the plain one has it. */
export const STAFFS: Record<string, (g: Geo) => void> = {
  /** A surveyor's measuring rod: straight, painted in even bands of a span each, a brass foot to set it on a mark, and a flat brass sight with a notch to look along. */
  ruyen(g) {
    const r = 0.0135, lo = -0.66, step = 0.12, P: [number, number][] = [[r, lo]], C: number[] = [];
    for (let i = 0; i < 11; i++) { const y = lo + step * i, c = i % 2 ? 0xe2d5b8 : 0x7a3f3a; P.push([r, y + step - 0.004], [r + 0.0005, y + step]); C.push(c, INK); }
    g.lathe(P, 10, C); g.lathe([[0.003, -0.74], [0.0105, -0.70], [0.017, -0.672], [0.0175, -0.655], [0.0145, -0.650]], 10, BRASS);
    const y = lo + step * 11; g.lathe([[0.0145, y - 0.012], [0.0195, y - 0.008], [0.0195, y + 0.010], [0.012, y + 0.014]], 10, BRASS);
    g.box(0.050, 0.030, 0.010, BRASS, 0, y + 0.010); for (const s of [1, -1]) g.box(0.0185, 0.034, 0.010, BRASS, s * 0.01575, y + 0.040); g.box(0.004, 0.012, 0.0104, INK, 0, y + 0.028); // the notch, and a hair line under it to read by
  },
  /** A root dug up by the shrine and cut short: thick, never straight, its own knot for a handle, bound with cord where the hand slides. It ends at his chest, so nobody takes it for the rod. */
  hesh(g) {
    const wood = 0x5b3f30; g.tube([[0.004, -0.735, 0], [0.018, -0.50, 0.006], [-0.012, -0.26, 0.010], [0.012, -0.02, 0], [-0.004, 0.16, -0.008], [0.014, 0.27, 0.006]], 0.0135, 0.0215, 9, wood);
    g.blob(0.036, wood, 0.020, 0.292, 0.016, 0.82, 0.10, 2); g.blob(0.021, wood, -0.010, -0.262, 0.024, 1, 0.08, 2); g.blob(0.018, wood, 0.030, -0.488, 0.004, 1, 0.08, 2);
    g.lathe([[0.0205, 0.092], [0.0235, 0.098], [0.0205, 0.104], [0.0235, 0.110], [0.0205, 0.116], [0.0235, 0.122], [0.0205, 0.128]], 10, 0xcabd98, 0.002, 0, -0.005); g.blob(0.0165, 0x3a2a22, 0.004, -0.728, 0, 0.8, 0, 2);
  },
};
/** The plain stick of everybody else. */
export function stick(g: Geo) { g.tube([[0, -0.72, 0], [0.01, -0.2, 0.01], [-0.008, 0.3, 0], [0.012, 0.72, 0.01]], 0.013, 0.017, 7, WOOD); g.blob(0.03, BRASS, 0.012, 0.74, 0.01, 1, 0, 2); g.blob(0.018, 0x4a3222, 0, -0.722, 0, 1, 0, 2); }
