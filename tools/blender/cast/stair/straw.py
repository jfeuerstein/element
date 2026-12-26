"""Straw in rows, as a thatched roof is laid: hood, cape and skirt of the gardener. One row is one sheet of big tufts side by side. Each tuft is round, its lower end is cut unevenly (two or three points, no single blades), between two there is a gap. Along the lower edge runs a dark line, and what lies under the edge of the row above is in its shade. A few long strokes run over all rows, thick above and thin below."""
import numpy as np
ENDS = ([(.10, .62), (.21, 1.), (.34, .58), (.52, .92), (.68, .46), (.82, .72)], [(.09, .42), (.25, .80), (.40, .50), (.58, 1.), (.74, .58), (.87, .66)], [(.13, .86), (.28, .52), (.46, 1.), (.63, .66), (.76, .88), (.89, .40)])      # how one tuft ends: (across it, how long)
def tufts(n, seed, long=(.026, .056), gap=(.004, .012), wide=.045, every=3):
    """n tufts from 0 to 1: (where it begins, how long its end is, how deep the gap before it). Every so many the gap is a real one."""
    r = np.random.RandomState(seed); w = 1 + (r.rand(n) - .5) * .7; t = np.concatenate([[0], np.cumsum(w / w.sum())[:-1]]); return [(a, long[0] + (long[1] - long[0]) * r.rand(), wide * (.7 + .5 * r.rand()) if i % every == 1 else gap[0] + (gap[1] - gap[0]) * r.rand()) for i, a in enumerate(t)]
def row(pos, top, hem, T, arc, over=None, strokes=(), band=.0055, shade=.024, lift=(.001, .013), bulge=.011, mids=1, seed=0, uneven=.013):
    """pos(t, height, off) -> point; arc: metres that t 0..1 measures; over: the lower edge of the row above (returned by its call). Returns points, faces, what each face is (tuft number, or 'shade', 'line', 'stroke', 'back'), the tuft lights and its lower edge."""
    ends = []; h0 = hem; T = list(T) + [(1., 0, .004)]
    for i, (a, ln, gp) in enumerate(T[:-1]): w = T[i + 1][0] - a; hem = h0 + uneven * (np.sin(a * 11 + seed * 2.1) * .6 + np.sin(a * 23 + seed) * .4); ends.append((a, hem + gp, i)); ends += [(a + w * s, hem - ln * l, i) for s, l in ENDS[(i + seed) % 3]]
    hem = h0; ends.append((1., hem + .004, len(T) - 2)); ts, hs = np.array([e[0] for e in ends]), np.array([e[1] for e in ends]); edge = lambda t: np.interp(t, ts, hs); cuts = [v[0] for v in T]
    cols = [(lambda y, a=a: a, a, h, i, 0) for a, h, i in ends]
    for c, y0, y1, w in strokes:
        k = next((i for i in range(len(T) - 1) if T[i][0] <= c < T[i + 1][0]), 0); cols = [q for q in cols if abs(q[1] - c) * arc > .010 or q[1] in cuts]; hw = lambda y, y0=y0, y1=y1, w=w: .5 * w / arc * np.clip((y - y1) / (y0 - y1), 0, 1) ** .75
        for sg in (-1, 1): cols.append((lambda y, c=c, sg=sg, hw=hw: c + sg * hw(y), c + sg * 1e-5, float(edge(c)), k, sg))
    cols.sort(key=lambda q: q[1]); P = []; nl = 4 + mids
    for f, a, h, k, sg in cols:
        s = (a - T[k][0]) / (T[k + 1][0] - T[k][0]); u = min(top - .004, float(over(a)) - shade) if over else top - (top - h) * .22; u = max(u, h + band + .006); ys = [top, u, *[u + (h + band - u) * (m + 1.1) / (mids + 1.1) for m in range(mids)], h + band, h]
        for y in ys: g = np.clip((top - y) / (top - hem), 0, 1.2); P.append(pos(f(y), y, lift[0] + (lift[1] - lift[0]) * min(g, 1) + bulge * (max(np.sin(np.pi * np.clip(s, 0, 1)), 0) ** .6 - .5) * min(1, g * 1.5)))
    P = np.array(P); F, C = [], []
    for j in range(len(cols) - 1):
        for i in range(nl - 1):
            v = [j * nl + i, (j + 1) * nl + i, (j + 1) * nl + i + 1, j * nl + i + 1]; mark = cols[j][4] == -1 and cols[j + 1][4] == 1; q = P[v]
            if np.linalg.norm(q[0] - q[1]) < 1e-5 and np.linalg.norm(q[2] - q[3]) < 1e-5: continue
            F.append(v); C.append('line' if i == nl - 2 else 'stroke' if mark else 'shade' if i == 0 and over else cols[j][3])
    return P, F, C, edge
