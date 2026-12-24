"""Dust in 24 drawings: 0-7 runs out behind a heel along z, 8-15 is a heap that rolls open, 16-23 runs outward from a fall. Every drawing is a handful of true round lobes standing in one another, low and wide. Only the nearest surface is ever drawn, so they are one body with a clean round edge from every side.
Its light is that of the whole heap (or of the band, for the ring), only a little of each lobe's own: broad lit tops, one cool shade underneath, and the lobes scallop the line between. Lit lobe by lobe it is a pile of split pebbles. It dies from the inside: tears open in the thick of it and grow until only low rolls are left.
Tried and thrown away: thin sheets with a drawn edge (torn paper, petals), lobes melted together on a grid and thinned out (dough, then rocks).
Painted: how near a tear is (under a half it is torn away), how thick it is there. Writes src/models/fx.dust.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
ease = lambda s, p=2.4: 1 - (1 - min(1., s)) ** p
def cloud(lobes, holes, s, seed, segs=15, spine=None, own=.34):
    """lobes: x, y, z, radius. holes: x, z, radius at the end, and how old it is when that tear opens."""
    L = np.array(lobes, float); mid = (L[:, :3] * L[:, 3:] ** 2).sum(0) / (L[:, 3] ** 2).sum(); mid[1] = -.10; V, N, T, A = [], [], [], []; o = 0
    for i, (x, y, z, r) in enumerate(L):
        c = np.array((x, y, z)); low = math.acos(max(-1., min(1., -(y + .02) / r))); rn = 7; P = []; turn = 6.283 * h(seed, i)
        for a in np.linspace(.0, low, rn)[1:]:
            for b in range(segs): q = b / segs * 6.2832 + turn; P.append((math.sin(a) * math.cos(q), math.cos(a), math.sin(a) * math.sin(q)))
        n = np.array([(0, 1., 0)] + P); p = c + n * r; t = [(0, 1 + (b + 1) % segs, 1 + b) for b in range(segs)]
        for k in range(rn - 2):
            for b in range(segs): u, v = 1 + k * segs + b, 1 + k * segs + (b + 1) % segs; t += [(u, v, v + segs), (u, v + segs, u + segs)]
        t = np.array(t); deep = np.zeros(len(p))                                          # what lies well inside another lobe is never seen
        for j, w in enumerate(L):
            if j != i: deep = np.maximum(deep, w[3] - np.linalg.norm(p - w[:3], axis=1))
        t = t[(deep[t] < .016).any(1)]
        if not len(t): continue
        use = np.unique(t); re = -np.ones(len(p), int); re[use] = np.arange(len(use)); p, n = p[use], n[use]; g = p - (mid if spine is None else spine(p)); g /= np.linalg.norm(g, axis=1, keepdims=True); m = n * own + g * (1 - own); m /= np.linalg.norm(m, axis=1, keepdims=True)
        near = np.full(len(p), 1.)
        for hx, hz, hr, ht in holes:
            if s > ht: near = np.minimum(near, .5 + (np.hypot(p[:, 0] - hx, p[:, 2] - hz) - hr * ease((s - ht) / (1 - ht), 1.5)) / .30)
        V.append(p); N.append(m); T.append(re[t] + o); A.append(np.stack([np.clip(near, 0, 1), np.full(len(p), min(1, r * 4))], 1)); o += len(p)
    return np.concatenate(V), np.concatenate(N), np.concatenate(T), np.concatenate(A)
# x, how high it sits (in its own radius), z, radius
KICK = ((.00, .30, .05, .09), (.09, .30, .20, .13), (-.12, .30, .25, .14), (.02, .55, .40, .20), (.22, .25, .44, .16), (-.23, .28, .50, .16), (.12, .62, .62, .17), (-.08, .38, .68, .20), (.24, .30, .74, .13), (-.24, .20, .80, .10), (.09, .22, .92, .13), (.36, .20, .60, .09))
def kick(f):
    s = f / 7; e = .34 + .66 * ease(s, 2.6); g = (.66 + .46 * ease(s, 2.)) * (1 - .40 * max(0, s - .5) / .5); w = .75 + .45 * s
    return cloud([(x * w, y * r * g * (1 - .45 * s), z * e * 1.05 + .10 * s * z, r * g * (1 + .06 * math.sin(f * 2.4 + i * 2.1))) for i, (x, y, z, r) in enumerate(KICK)], [(.03 * w, .38, .20, .26), (.14 * w, .64, .19, .40), (-.17 * w, .58, .16, .48), (.0, .10, .26, .34), (.24 * w, .86, .14, .60)], s, 3)
PUFF = ((.00, .60, .00, .20), (.22, .30, .12, .16), (-.18, .34, .17, .17), (.09, .30, -.23, .15), (-.22, .26, -.13, .15), (.06, .22, .31, .12), (.35, .20, -.09, .10), (-.38, .20, .05, .10), (.20, .55, -.08, .12), (-.12, .20, -.33, .09))
def puff(f):
    s = f / 7; e = .42 + .78 * ease(s, 2.2); g = (.74 + .44 * ease(s, 2.)) * (1 - .42 * max(0, s - .5) / .5)
    return cloud([(x * e, y * r * g * (1 - .45 * s), z * e, r * g * (1 + .06 * math.sin(f * 2.4 + i * 2.1))) for i, (x, y, z, r) in enumerate(PUFF)], [(.02, .03, .27, .28), (.22, -.12, .15, .48), (-.22, .12, .16, .55), (.05, .33, .13, .62)], s, 17)
OPEN = ((.65, .30), (2.75, .24), (4.55, .38))                                             # where the band is open from the first: at which angle, how wide
def ring(f):
    s = f / 7; R = .20 + .56 * ease(s, 2.4); g = (.66 + .46 * ease(s, 1.8)) * (1 - .45 * max(0, s - .5) / .5); L = []; n = 25
    for i in range(n):
        a = (i + .5 * (h(i, 71) - .5)) / n * 6.283; k = min(abs((a - b + 3.1416) % 6.2832 - 3.1416) - w * (.45 + .40 * s) for b, w in OPEN)
        if k < 0: continue
        r = (.080 + .085 * h(i, 73) + .024 * math.sin(a * 3 + 1.)) * g * (.72 + .28 * min(1, k / .30)); q = R * (1 + .16 * math.sin(a * 2 + .6) + .10 * (h(i, 72) - .5)); L.append((math.sin(a) * q, r * (.18 + .30 * h(i, 74)), math.cos(a) * q, r))
    return cloud(L, [(math.sin(a) * R, math.cos(a) * R, r, t) for a, r, t in ((1.6, .15, .45), (3.55, .17, .38), (5.5, .15, .52), (.05, .13, .62), (2.2, .12, .66))], s, 29, 11, lambda p: np.stack([p[:, 0] / np.hypot(p[:, 0], p[:, 2]) * R, np.full(len(p), -.03), p[:, 2] / np.hypot(p[:, 0], p[:, 2]) * R], 1), .30)
if __name__ == '__main__': pack('dust', [fn(f) for fn in (kick, puff, ring) for f in range(8)])
