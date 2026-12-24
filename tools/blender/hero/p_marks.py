"""Fold shadows cut as shapes: a tapered leaf of the cloth's own colour, painted dark, lying on the cloth beside each big fold.
A shadow edge that runs across the triangles of a coarse mesh comes out ragged; the edge of a shape is as clean as its own outline."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cloth import *
out = []
def leaf(part, col, L, lift=.0016, n=13):
    d = np.load(work(part + '.npz')); sf = Surf(d['P'], d['F'], d['W'])
    for pts, w, side in L:
        c = curve([B2(*p) for p in pts], n); q = []; nn = []
        for p in c: a, m, _, _ = sf.near(p); q.append(a); nn.append(m)
        q, nn = np.array(q), np.array(nn)
        for _ in range(3): q[1:-1] = (q[:-2] + q[1:-1] * 2 + q[2:]) / 4; nn[1:-1] = (nn[:-2] + nn[1:-1] * 2 + nn[2:]) / 4
        nn /= np.linalg.norm(nn, axis=1, keepdims=True); T = np.gradient(q, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); X = np.cross(nn, T); t = np.linspace(0, 1, n); wd = w * np.sin(np.pi * t ** .62) ** 1.15; G = np.zeros((n, 3, 3))
        for j, (u, k) in enumerate(((-.18, 0), (.42, 1), (1., 0))):
            for i in range(n): p = q[i] + X[i] * side * u * wd[i]; a, m, _, _ = sf.near(p); m = m if m @ nn[i] > 0 else -m; G[i, j] = a + m * lift
        P, F = grid(G, False); F = F if (normals(P, F) * np.repeat(nn, 3, 0)).sum() > 0 else F[:, ::-1]; out.append((P, F, PAL[col], sf.weights(P), np.repeat(nn, 3, 0)))
sy = lambda L: [([(s * x, y, z) for x, y, z in p], w, sd * s) for p, w, sd in L for s in (1, -1)]
leaf('coat', 'coat', sy([([(.128, 1.236, .055), (.100, 1.190, .1), (.070, 1.150, .11)], .0100, 1), ([(.130, 1.190, .05), (.106, 1.115, .09), (.074, 1.055, .1)], .0085, 1), ([(.050, 1.020, .1), (.066, 1.062, .1), (.088, 1.118, .09)], .0070, -1), ([(.104, 1.020, .06), (.112, 1.058, .055), (.124, 1.110, .04)], .0062, -1),
    ([(.124, 1.240, -.06), (.088, 1.180, -.11), (.042, 1.145, -.11)], .0100, -1), ([(.118, 1.160, -.06), (.086, 1.096, -.1), (.052, 1.055, -.1)], .0085, -1), ([(.046, 1.020, -.1), (.050, 1.056, -.1), (.060, 1.105, -.11)], .0065, 1)]))
leaf('trousers', 'pants', sy([([(.030, .462, .065), (.070, .478, .088), (.122, .508, .062)], .0100, -1), ([(.148, .458, .010), (.124, .424, .066), (.078, .406, .088)], .0085, 1), ([(.018, .764, .060), (.052, .706, .096), (.096, .664, .098)], .0100, 1), ([(.036, .462, -.060), (.080, .444, -.082), (.128, .460, -.056)], .0100, 1), ([(.016, .600, .06), (.044, .560, .08), (.078, .540, .085)], .0080, 1)]))
P, F, C = join(*[o[:3] for o in out]); W = np.concatenate([o[3] for o in out]); N = np.concatenate([o[4] for o in out]); save('marks', P, F, C, W, N=N, U=N, L=np.zeros(len(P)), S=np.ones(len(P))); print('marks', len(out))
