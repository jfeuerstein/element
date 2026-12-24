"""Water thrown up by something that falls into it, steps into it or comes out of it: eight drawings of a crown. Tongues, broad where they leave the water and thin at the tip, go up and bend outward, no two of a height; they let go at the root, shorten and fall. A low skirt of foam runs out under them.
Edges are drawn (sheet.py): the look makes foam of them. Writes src/models/fx.splash.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import *
def tongue(a, r0, reach, H, W, s, seed, n=13):
    d = way(a); sd = np.cross(UP, d); go = ss(.20, 1., s); e = 1 - (1 - min(1, .42 + s * 2.)) ** 2; t0 = .80 * go; top = 1. - .10 * go; V, N, A = [], [], []; lean = (h(seed, 1) - .5) * .5; droop = 1.10 + .75 * s; H = H * e * (1 - .25 * go); reach = reach * (.45 + .75 * s)
    def at(u): u = max(u, 0.); return d * (r0 + reach * u ** 1.25) + UP * (H * (2.05 * u - droop * u * u)) + sd * (lean * reach * u * u)
    for i in range(n):
        v = i / (n - 1); u = t0 + (top - t0) * v; p = at(u); T = at(u + .01) - at(u - .01); T /= np.linalg.norm(T); nr = np.cross(sd, T); nr /= np.linalg.norm(nr)
        w = W * ((1 - v) ** .75 * (1 + .30 * math.sin(v * 7. + seed)) + .16 * math.sin(math.pi * min(1, max(0, (v - .62) / .38))) ) * (1 - .45 * go); w *= 1 - (1 - ss(0, .45, v)) * ss(0, .25, go); w = max(w, .002)      # a swelling just under the tip: there it is about to become a drop
        for q in (-1, -.55, 0, .55, 1): P = p + sd * (w * q) - nr * (.40 * w * q * q) ; V.append((P[0], max(P[1], .006), P[2])); N.append(nr + sd * q * .6); A.append((1 - abs(q) if 0 < i < n - 1 else 0., min(1., max(0., .56 + .42 * q * (1 if h(seed, 7) > .5 else -1) - .25 * (1 - v) + .10 * math.sin(v * 9 + seed)))))
    T = []
    for i in range(n - 1):
        for j in range(4): b, c = i * 5 + j, (i + 1) * 5 + j; T += [(b, b + 1, c + 1), (b, c + 1, c)]
    T = np.array(T); return np.array(V), np.array(N), np.concatenate([T, T[:, ::-1]]), np.array(A)
def wall(r0, s, seeds, n=54):
    """The film that joins the tongues at their feet: a bowl that flares, its rim drawn up into each of them. It sinks and tears open between them as it ages."""
    e = (1 - (1 - min(1, .42 + s * 2.)) ** 2) * (1 - ss(.22, .62, s)); V, N, A, T = [], [], [], []
    if e < .06: return []
    for i in range(n):
        a = i / n * 6.283; d = way(a); k = max(math.exp(-(((a - b + 3.1416) % 6.2832 - 3.1416) / .24) ** 2) * t for b, t in seeds); y1 = e * (.10 + .40 * k + .03 * math.sin(a * 7)); fl = .12 + .20 * s + .10 * k
        for j, v in enumerate((0., .45, .82, 1.)): P = d * (r0 * .92 + fl * v ** 1.6) + UP * (y1 * v ** .8 + .004); V.append(P); N.append(-d * .8 + UP * .6); A.append((1 - v, .5 + .34 * math.sin(a * 2 + 1.) + .16 * v))
    for i in range(n):
        for j in range(3): q = (i + 1) % n; b, c, g, m = i * 4 + j, q * 4 + j, q * 4 + j + 1, i * 4 + j + 1; T += [(b, c, g), (b, g, m)]
    T = np.array(T); return [(np.array(V), np.array(N), np.concatenate([T, T[:, ::-1]]), np.clip(np.array(A), 0, 1))]
TALL = (.58, .92, .40, .70, .48, 1.02, .52, .36, .78)
def crown(f, n=8):
    s = f / (n - 1); r0 = .17 + .16 * (1 - (1 - min(1, s * 1.3)) ** 2); ang = [(i + .6 * (h(i, 3) - .5)) / len(TALL) * 6.283 for i in range(len(TALL))]; L = wall(r0, s, list(zip(ang, TALL)))
    for i, t in enumerate(TALL): L.append(tongue(ang[i], r0 + .05, .26 + .36 * h(i, 2), t * .92, .115 + .06 * h(i, 5), min(1, s * (1 + .15 * (i % 3))), 7 + i * 3))
    for i in range(6): a = (i + .5 * h(i, 11)) / 6 * 6.283; L.append(sheet(way(a) * (r0 * .8), way(a), .34 + .20 * h(i, 13), .06 + .06 * h(i, 14), .20, min(1, s * 1.05), 61 + i * 3, .4 * (h(i, 16) - .5), .3, 3, .36, 0, 20, 2., .60))
    return join(L)
if __name__ == '__main__': pack('splash', [crown(f) for f in range(8)])
