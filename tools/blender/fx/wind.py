"""Wind, drawn by drawing: broad sheets of air one sees through, each hanging from one bright edge that leads, a point at both ends. Few of them: fifteen ribbons of one width were a tangle of wire with no push in it. One little film in this pack (SETS at the end).
Each point carries how far it lies behind the leading edge, as a share of the width there, and that width in metres; edge, lines and the soft inside are drawn from that in src/models/air.ts. Writes src/models/fx.wind.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
ACROSS = (0., .05, .14, .32, .60, 1.); ROLL = .14; THIN = (0., .4, 1.)
def sheet(edge, back, W, th=.03, n=30, g=1., p=.9, curl=0., us=ACROSS):
    """`edge(t)`: where the leading edge runs, t 0-1; `back(t)`: the way the sheet streams off it. W: how wide at its belly, which lies where t ** g is a half; p: how full it is toward its points. In section a drop: thick near the edge, nothing at the back, so that edge is a line from every side and not a cut in paper. curl: how far the back of it is lifted out of the plane."""
    t = np.linspace(0, 1, n); P = np.array([edge(q) for q in t]); T = unit(np.gradient(P, axis=0)); B = np.array([back(q) for q in t]); B = unit(B - (B * T).sum(1, keepdims=True) * T); F = np.cross(T, B); k = np.maximum(np.sin(np.pi * t ** g), 0) ** p; k = np.maximum(k, .004); solid = us is THIN; V, N, A, I = [], [], [], []
    fat = lambda u: 1.9 * math.sqrt(u) * (1 - u) if solid else .55 * math.sqrt(u / .05) * max(0., 1 - u / ROLL) ** .7      # only the roll along the edge has a body; behind it there is one single skin, or what one sees through is seen twice
    rows = [(u, 1) for u in us] + [(u, -1) for u in (us[-2:0:-1] if solid else [q for q in us[::-1] if 0 < q <= ROLL])]; r = len(rows); links = [(j, (j + 1) % r) for j in range(r)] if solid else [(j, j + 1) for j in range(len(us) - 1)] + [(j, (j + 1) % r) for j in range(len(us), r)]
    for i in range(n):
        for u, s in rows: V.append(P[i] + B[i] * W * k[i] * u + F[i] * (s * th * (.35 + .65 * k[i]) * fat(u) + curl * W * k[i] * u * u)); N.append(F[i] * s * (0 if u == 0 else 1) - B[i] * (1. if u == 0 else .25 * (1 - u))); A.append((u, min(1., W * k[i])))
    for i in range(n - 1):
        for x, y in links: a, b, c, d = i * r + x, i * r + y, (i + 1) * r + y, (i + 1) * r + x; I += [(a, b, c), (a, c, d)]
    return np.array(V), unit(np.array(N)), np.array(I), np.array(A)
def join(bl):
    V, N, I, A = [], [], [], []; o = 0
    for v, n, i, a in bl: V.append(v); N.append(n); I.append(i + o); A.append(a); o += len(v)
    V, N, I, A = map(np.concatenate, (V, N, I, A)); c = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); I = I[np.linalg.norm(c, axis=1) > 1e-9]; c = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); bad = (c * N[I].mean(1)).sum(1) < 0; I[bad] = I[bad][:, ::-1]; return V, N, I, A
D = math.radians
def rise(f, n=9):
    """Up from the ground under somebody who leaves it: one broad band wound a turn and a half, widest at the bottom, its edge on top, drawn together to a point under the feet (y 2: the game stretches it to where they are). The lower end lets go of the ground and is drawn up after them. One band and no more: with a second one it was a twisted cord. Four thin blades round an empty middle were wire."""
    s = f / (n - 1); e = 1 - (1 - min(1, s * 2.2 + .30)) ** 2.; go = max(0., s - .30) / .70
    def wound(a0, turns, r0, r1, y0, y1, W, g, tail, th=.030, k=44, p=1.05):
        def at(t): q = tail + (1 - tail) * t; return a0 + 2.6 * s + turns * 6.2832 * q, (r0 + (r1 - r0) * q ** .72) * (.80 + .28 * s), y0 + (y1 - y0) * e * q ** 1.12
        def edge(t): a, r, y = at(t); return np.array([math.cos(a) * r, y, -math.sin(a) * r])
        return sheet(edge, lambda t: np.array([math.cos(at(t)[0]) * .50, -1., -math.sin(at(t)[0]) * .50]), W, th, k, g, p, .10)
    B = [wound(.4, 1.6, 1.0, .06, .32, 2., 1.0 * (1 - .72 * go ** 1.3), .74, .62 * go ** 1.2, p=1.15)]
    return join(B)
SETS = [(rise, 9)]           # 0-8; the swing of a tool is made in src/models/swing.ts
if __name__ == '__main__': pack('wind', [fn(f) for fn, n in SETS for f in range(n)])
