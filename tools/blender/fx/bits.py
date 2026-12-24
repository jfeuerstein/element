"""The small things an effect throws: drops, tongues of flame, sparks, needles, chips, leaves, slips of paper, slivers of wind. One little solid each, about one long, pointing the way it flies (z). Writes src/models/fx.bits.data.ts.
Painted values: how thick it is there (for a flame: how hot), and how light the side is that looks up."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from flash import spike, unit
def round_(prof, bend=lambda t: (0., 0.), n=9, k=7, sq=1.):
    """A body turned round a bent line: prof(t) its radius at t 0 (tail) to 1 (nose), z -.5 to .5."""
    t = np.linspace(0, 1, n); V, N, A, T = [], [], [], []
    for i, u in enumerate(t):
        r = prof(u); bx, by = bend(u); dr = (prof(min(1, u + .02)) - prof(max(0, u - .02))) / .04
        for j in range(k): a = j / k * 6.2832; V.append((bx + math.cos(a) * r, by + math.sin(a) * r * sq, u - .5)); N.append(unit(np.array((math.cos(a), math.sin(a), -dr)))); A.append((u, .5 + .5 * math.sin(a)))
    for i in range(n - 1):
        for j in range(k): q = (j + 1) % k; a, b, c, d = i * k + j, i * k + q, (i + 1) * k + q, (i + 1) * k + j; T += [(a, b, c), (a, c, d)]
    return np.array(V), np.array(N), np.array(T), np.array(A)
def tear(m, w, root=.01):
    """fat at m, drawn out behind, round in front"""
    return lambda t: max(.004, w * ((root / w + (1 - root / w) * (t / m) ** 1.5) if t < m else math.sqrt(max(0, 1 - ((t - m) / (1 - m)) ** 2))))
def solid(sp):
    o = ([], [], [], []); sp(o); V, N, I, A = (np.array(q, float) for q in o); return V, N, I.astype(int), A
def flake(seed):
    """A chip: five or six corners, thin, every side flat."""
    from fxkit import hull
    p = [(math.cos(i * 1.05 + .5 * h(seed, i)) * (.30 + .22 * h(seed, i, 1)), (h(seed, i, 2) - .5) * .30, math.sin(i * 1.05 + .5 * h(seed, i)) * (.26 + .18 * h(seed, i, 3))) for i in range(7)]; bm = hull(p); import bmesh; bmesh.ops.triangulate(bm, faces=bm.faces); bm.normal_update(); V, N, T, A = [], [], [], []
    for f in bm.faces:
        b = len(V); V += [tuple(v.co) for v in f.verts]; N += [tuple(f.normal)] * 3; T.append((b, b + 1, b + 2)); A += [(1., .5 + .5 * f.normal.y)] * 3
    return np.array(V), np.array(N), np.array(T), np.array(A)
def leaf(w, tip, bow, n=6):
    V, N, T, A = [], [], [], []
    for i in range(n):
        t = i / (n - 1); r = max(.006, w * math.sin(math.pi * t ** .8) ** tip) if tip else w
        for x in (-1, 0, 1): V.append((x * r, bow * math.sin(3.0 * t) + abs(x) * r * .35 * (1 if tip else .1), t - .5)); N.append((x * -.3, 1., 0.)); A.append((1 - abs(x), .8 if x >= 0 else .3))
    for i in range(n - 1):
        for j in range(2): a, b, c, d = i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3; T += [(a, b, c), (a, c, d), (a, c, b), (a, d, c)]
    return np.array(V), np.array(N, float), np.array(T), np.array(A)
def sliver():
    """A bent blade of air: broad side up, an edge on both sides."""
    V, N, T, A = [], [], [], []; n = 11
    for i in range(n):
        t = i / (n - 1); r = max(.002, .050 * math.sin(math.pi * t ** 1.5) ** .9); x0 = .16 * math.sin(t * 3.1); y0 = .05 * math.sin(t * 4.)
        for x, y in ((-1, 0), (0, .35), (1, 0), (0, -.35)): V.append((x0 + x * r, y0 + y * r, t - .5)); N.append((x, y * 3., 0)); A.append((x * .5 + .5, t))
    for i in range(n - 1):
        for j in range(4): q = (j + 1) % 4; a, b, c, d = i * 4 + j, i * 4 + q, i * 4 + 4 + q, i * 4 + 4 + j; T += [(a, c, b), (a, d, c)]
    return np.array(V), np.array([unit(np.array(q, float)) for q in N]), np.array(T), np.array(A)
flame = lambda sd: round_(tear(.66, .17, .012), lambda t: (.13 * math.sin((1 - t) * 4.2 + sd) * (1 - t), .10 * math.sin((1 - t) * 3.1 + sd * 2) * (1 - t)), 11, 7, .75)
SET = [round_(tear(.70, .15), n=8), round_(tear(.56, .21, .05), lambda t: (.03 * math.sin(t * 6), .02), 8), flame(.4), flame(2.6), solid(lambda o: spike(o, (0, 0, -.5), (0, 0, .5), .085, .62)), solid(lambda o: spike(o, (0, 0, -.5), (0, 0, .5), .034, .72)), flake(3), flake(8), leaf(.19, .9, .10), leaf(.33, 0, .13), sliver()]
if __name__ == '__main__': pack('bits', SET)
