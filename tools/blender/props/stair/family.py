"""What makes the houses of the river city relatives of the delta's: roofs of round tiles whose ridge and eave rise to both ends like the sheer of a boat, paper behind lattice, calm lime walls, galleries.
One glaze for each basin (T1) on the ridge, on the ends of the tiles, on doors and cloth. T0 is the lime."""
from base import *
TIM, OLD, RAW, PALE = 0x65503f, 0x48392f, 0x8f7757, 0xb39b78
TILE, BED, LATH, SOFF = 0x6c665b, 0x585248, 0x5e4c3e, 0x5d4a3b
PAPER_ = [0xeadfbe, 0xe3d6b2, 0xf0e7cb]; CLOTH = [0xb4553a, 0xe9d8ae, 0x5b7a83]
Q, U, J = 3.2, 2.6, .45                                                       # height of the floor on the quay, of an upper one; how far the first upper floor stands out
T2, T3 = (lambda k=1.: ('T2', k)), (lambda k=1.: ('T3', k))                    # doors and shutters; cloth
def A3(*v): return np.array(v, float)
def face(p, V, F, D, col, ang=30, keep=False, mat=0):
    """Faces, each turned so that it looks the way D says (one direction, or one for each)."""
    V = [np.array(v, float) for v in V]; G = []
    for i, f in enumerate(F): d = D[i] if isinstance(D, list) else D; n = sum(np.cross(V[f[k]] - V[f[0]], V[f[k + 1]] - V[f[0]]) for k in range(1, len(f) - 1)); G.append(f if n @ np.array(d, float) > 0 else f[::-1])
    p.add(V, G, col, ang, mat, keep); return p
def rise(t): return .72 * t + .28 * t * t                                     # from the eave (0) to the ridge (1): flat below, steep above
def tone_(k): return round(k / .07) * .07                                  # a few steps only: the colours of a kit are kept in one short list
def roll(p, P, side, w=.105, t=.10, disc=None, tone=1., band=0, L=.80):
    """One row of round tiles from the eave up. Each is as long as a forearm and narrower at its upper end, where the next one lies over it: that edge is what one reads as tiles."""
    P = [np.array(q, float) for q in P]; side = np.array(side, float); d = P[-1] - P[0]; up = np.cross(d, side); up = up if up[1] > 0 else -up; up /= np.linalg.norm(up); r = p.r.random
    l = [0.]; [l.append(l[-1] + np.linalg.norm(b - a)) for a, b in zip(P, P[1:])]; at = lambda x: next(P[i] + (P[i + 1] - P[i]) * ((x - l[i]) / max(1e-6, l[i + 1] - l[i])) for i in range(len(P) - 1) if x <= l[i + 1] + 1e-6 or i == len(P) - 2)
    n = max(1, round(l[-1] / L)); cut = [0.] + [l[-1] * (i + .10 * (r() - .5)) / n for i in range(1, n)] + [l[-1]]; edge = l[band] if band < len(l) else 1e9; A = [(-1, 0), (-.74, .68), (0, 1), (.74, .68), (1, 0)]; V, F, D, C = [], [], [], []
    ring = lambda q, k, h: [q + side * a * w * k + up * (b * t * k + h) for a, b in A]
    for i in range(n):
        g = tone * (.88 + .24 * r()); c = T1 if cut[i] < edge - .05 else lambda q: dim(TILE, q); m = len(V); V += ring(at(cut[i]), 1.03, .012) + ring(at(cut[i + 1]), .92, 0); low = (.82, 1.02, 1.05, .86)
        for k in range(4): a, b = A[k], A[k + 1]; F.append([m + k, m + k + 1, m + 6 + k, m + 5 + k]); D.append(side * (a[0] + b[0]) + up * (a[1] + b[1])); C.append(c(tone_(g * low[k])))
        if i: F += [[m - 5 + k, m - 4 + k, m + k + 1, m + k] for k in range(4)]; D += [-d] * 4; C += [dim(TILE, .42)] * 4
    face(p, V, F, D, C, 62)
    if disc is not None:                                                     # the lowest one is closed with a round plate: a rim, a sunk field, a knob
        o = P[0] - P[1]; o[1] = 0; o /= np.linalg.norm(o); c = P[0] + o * .03 + A3(0, .02, 0); y = A3(0, 1, 0); R = lambda q, h, m=8: [c + o * h + side * math.cos(k / m * TAU) * w * q + y * math.sin(k / m * TAU) * w * q for k in range(m)]
        V = R(1.02, 0) + R(.74, -.012); face(p, V, [[k, (k + 1) % 8, 8 + (k + 1) % 8, 8 + k] for k in range(8)] + [list(range(8, 16))], o, [disc] * 8 + [T1(.68)], 30)
        face(p, R(.32, .004, 5), [list(range(5))], o, disc, 30)
def drip(p, q, h=.125):
    """Between two round ones the flat tile hangs over the eave like a tongue."""
    q = np.array(q, float); face(p, [q + A3(x, y * h, z) for x, y, z in ((-.105, .16, .02), (-.09, -.30, .035), (-.05, -.78, .04), (0, -1.02, .042), (.05, -.78, .04), (.09, -.30, .035), (.105, .16, .02))], [list(range(7))], (0, 0, 1), T1(.88))
def bed(p, R, n, band=1, k=1., up=(0, 1, 0)):
    """The flat tiles under the round ones: n courses from the eave (0) to the ridge (1), each lying on the one below it. R(t): a row of points across the roof."""
    r = p.r.random; u = np.array(up, float) * .026
    for i in range(n):
        a, b = [[np.array(q, float) for q in R(t)] for t in (i / n, (i + 1) / n)]; m = len(a) - 1; c = [T1((.56, .63)[int(r() * 2)]) if i < band else dim(BED, tone_(k * (.86 + .28 * r()))) for _ in range(m)]; grid(p, [[q + u for q in a], b], up, c, 20, True)
        if i: d = a[m // 2] - b[m // 2]; grid(p, [a, [q + u for q in a]], d, dim(BED, .50), 20, True)
def grid(p, G, d, col, ang=30, keep=False): # a surface from rows of points that looks towards d
    m, n = len(G), len(G[0]); face(p, [q for r in G for q in r], [[i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j] for i in range(m - 1) for j in range(n - 1)], d, col, ang, keep)
def eave(p, E, I, o, n=0, th=.15, rl=.62):
    """The edge of a roof, as thick as a hand: a board along E (points of the eave), boards below it to the wall line I, and n rafters whose ends show. o: outward."""
    o = np.array(o, float); E, I = [np.array(q, float) for q in E], [np.array(q, float) for q in I]; dn = A3(0, th, 0); e2 = [q - dn for q in E]; grid(p, [E, e2], o, dim(TIM, .92)); grid(p, [e2, I], (0, -1, 0), dim(SOFF, .8))
    s = np.cross(o, (0, 1, 0)); L = len(E) - 1
    for k in range(n):
        t = (k + .5) / n * L; i = min(int(t), L - 1); a, b = E[i] + (E[i + 1] - E[i]) * (t - i) - dn, I[i] + (I[i + 1] - I[i]) * (t - i); b = a + (b - a) * rl; a = a + o * .035; w, h = .052, A3(0, .10, 0); V = [a - s * w, a + s * w, b + s * w, b - s * w]; V += [v - h for v in V]
        face(p, V, [[4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [3, 0, 4, 7]], [(0, -1, 0), o, s, -s], [dim(TIM, .8), PALE, TIM, TIM], 20)
def ridge(p, P, side=(0, 0, 1), k=1.):
    """The keel of a roof: courses of tile on edge, a band of glaze, a round back."""
    P = [np.array(q, float) for q in P]; s = np.array(side, float); u = A3(0, 1, 0); R = [(-.17, -.06), (-.13, .15), (-.11, .27), (0, .36), (.11, .27), (.13, .15), (.17, -.06)]; G = [[q + s * a * k + u * b * k for q in P] for a, b in R]; C = [dim(TILE, .72), T1(1), dim(TILE, .95), dim(TILE, .95), T1(1), dim(TILE, .72)]; D = [-s, -s, u - s, u + s, s, s]
    for i in range(6): grid(p, [G[i], G[i + 1]], D[i], C[i], 35)
    for e, o in ((0, P[0] - P[1]), (-1, P[-1] - P[-2])): face(p, [g[e] for g in G], [[0, 1, 2, 3, 4, 5, 6]], o, dim(TILE, .8))
    for q, o in ((P[0], P[0] - P[1]), (P[-1], P[-1] - P[-2])):                # both ends are closed with a plate of glaze, as wide as two hands: a coil of rope lying in its own ring
        o = o * A3(1, 0, 1); o /= np.linalg.norm(o); c = q + u * .17 * k + o * .03; R = lambda f, h, m=14: [c + o * h + s * math.cos(i / m * TAU) * f * k + u * math.sin(i / m * TAU) * f * k for i in range(m)]
        V = R(.235, -.03) + R(.235, .02) + R(.185, .035) + R(.165, .012); m = 14; face(p, V, [[j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i] for j in range(1, 3) for i in range(m)] + [list(range(3 * m, 4 * m))], o, [T1(1.08)] * m + [T1(.6)] * m + [T1(.84)], 40); face(p, V[:m], [list(range(m))], -o, dim(TILE, .77)); face(p, V[:2 * m], [[i, (i + 1) % m, m + (i + 1) % m, m + i] for i in range(m)], [s * math.cos((i + .5) / m * TAU) + u * math.sin((i + .5) / m * TAU) for i in range(m)], T1(.92), 40)
        for f0, f1, a0 in ((.115, .075, 0.), (.050, .0, 0.)): Q = R(f0, .032, 10); face(p, Q + R(max(f1, .001), .030 if f1 else .045, 10), [[i, (i + 1) % 10, 10 + (i + 1) % 10, 10 + i] for i in range(10)], o, T1(1.10), 40)
def horn(p, P, w=.13, h=.24, tip=.55):
    """The rafter under a corner of a roof: it bends up like the stem of a boat, and its back is glazed. P from the tip inwards."""
    P = [np.array(q, float) for q in P]; n = len(P); d = P[-1] - P[0]; s = np.cross(d, (0, 1, 0)); s /= np.linalg.norm(s); V, F, D, C = [], [], [], []
    for i, q in enumerate(P): k = lerp(tip, 1, min(1, i / (n - 1) * 1.6)); V += [q - s * w * k * .7 + A3(0, -h * k, 0), q + s * w * k * .7 + A3(0, -h * k, 0), q + s * w * k + A3(0, .02, 0), q + s * w * .45 * k + A3(0, .13 * k, 0), q - s * w * .45 * k + A3(0, .13 * k, 0), q - s * w * k + A3(0, .02, 0)]
    for i in range(n - 1): F += [[i * 6 + k, i * 6 + (k + 1) % 6, i * 6 + 6 + (k + 1) % 6, i * 6 + 6 + k] for k in range(6)]; D += [(0, -1, 0), s, s + A3(0, 1, 0), (0, 1, 0), A3(0, 1, 0) - s, -s]; C += [dim(TIM, .75), TIM, T1(.92), T1(1), T1(.92), TIM]
    F.append([0, 1, 2, 3, 4, 5]); D.append(P[0] - P[1]); C.append(T1(1.05)); face(p, V, F, D, C, 40)
# ---- lattice: only the face of each lath, the paper lies just behind it
def lath(p, P, z, w=.036, col=LATH):
    P = [np.array(q, float) for q in P]; V, F = [], []
    for a, b in zip(P, P[1:]): d = b - a; d /= max(np.linalg.norm(d), 1e-9); q = A3(-d[1], d[0]) * w / 2; i = len(V); V += [(*(a - q), z), (*(b - q), z), (*(b + q), z), (*(a + q), z)]; F.append([i, i + 1, i + 2, i + 3])
    p.add(V, F, col, 10)
U5 = [(0, 0), (.13, -.58), (.5, -1.), (.87, -.58), (1, 0)]
def lattice(p, kind, x0, x1, y0, y1, z, cell=None, w=.045, paper=True, col=LATH):
    """Fish scale for the shops, rope for the stores, wave for the homes: a few broad laths, or from the quay it is wire netting."""
    W, H = x1 - x0, y1 - y0
    if paper: p.add([(x0, y0, z - .03), (x1, y0, z - .03), (x1, y1, z - .03), (x0, y1, z - .03)], [[0, 1, 2, 3]], PAPER_[int(p.r.random() * 3)], 10, 2, True)
    if kind == 'scale':
        nc = max(1, round(W / (cell or .46))); nr = max(1, round(H / ((cell or .46) * .80))); cw, rh = W / nc, H / nr
        for r in range(nr):
            yt = y1 - r * rh; q = .5 if r % 2 else 0
            for i in range(-1 if q else 0, nc): P = [(x0 + (i + q + a) * cw, yt + b * rh) for a, b in U5]; P = P[2:] if i < 0 else P[:3] if i + q + 1 > nc + .1 else P; lath(p, P, z, w, col)
    elif kind == 'wave':
        nr = max(2, round(H / (cell or .27))); n = max(1, round(W / .92)); X = [i / (n * 4) for i in range(n * 4 + 1)]
        for r in range(1, nr): a = .30 * H / nr; lath(p, [(x0 + t * W, y0 + r * H / nr + a * math.sin(t * n * TAU)) for t in X], z, w, col)
        for i in range(1, n * 2): lath(p, [(x0 + W * i / (n * 2), y0), (x0 + W * i / (n * 2), y1)], z - .006, w * .8, col)
    else:
        n = max(1, round(W / (cell or .34))); k = max(1, round(H / .62)); a = W / n * .27; Y = [i / (k * 4) for i in range(k * 4 + 1)]
        for i in range(n):
            for s in (-1, 1): lath(p, [(x0 + (i + .5) * W / n + s * a * math.sin(t * k * TAU), y0 + t * H) for t in Y], z + (.004 if s > 0 else 0), w, col)
def rect(x0, x1, y0, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
def window(p, kind, x0, x1, y0, y1, z=0., out=.09, mull=(), cell=None, f=.075, sill=True):
    """Wide and low, paper behind lattice. It slides, so it has no hinges; mull: uprights where one leaf ends."""
    ring(p, rect(x0 - f, x1 + f, y0 - f, y1 + f), rect(x0, x1, y0, y1), z + .02, z + out, TIM, back=z); lattice(p, kind, x0, x1, y0, y1, z + .05, cell)
    for m in mull: bar(p, m, y0, m, y1, .07, z + .03, z + out - .01, TIM)
    if sill: front(p, x1 - x0 + .34, .07, out + .10, TIM, (x0 + x1) / 2, y0 - f - .07, z, .015)
def shelf(p, x, y, w, z, dep=.50, green=True): # the lower shutter let down on two cords
    c = T2(.95); p.push(x, y, z, .07); p.box(w, .035, dep, c, 0, 0, dep / 2, bev=0); p.pop()
    for s in (-1, 1): p.tube([[x + s * (w / 2 - .04), y - .01, z + dep - .04], [x + s * (w / 2 - .02), y + .62, z + .01]], .010, 3, CORD, cap=False)
    if green: pot(p, x - w * .22, y + .02, z + dep * .5, .09, .13, green=4, L=.30, seg=5); pot(p, x + w * .20, y + .02, z + dep * .45, .07, .11, col=0x8d9a94, green=4, L=.22, droop=1.8, seg=5)
def lantern(p, x, y, z, r=.17, cord=.3): # paper between two broad bands of glaze: by day the bands are what one sees
    k = r / .17; n = 10; was, p.fine = p.fine, 0; p.lathe([(r * .98, -.29 * k), (r * 1.08, -.21 * k), (r * 1.03, -.12 * k)], n, 0xf0c98a, x, y, z, ang=50, mat=2); p.lathe([(r * 1.07, -.125 * k), (r * 1.0, -.07 * k), (r * .56, .02 * k), (r * .18, .065 * k), (0, .07 * k)], n, [T1(1.05), T1(1.), T1(.85), OLD], x, y, z, ang=48); p.lathe([(0, -.43 * k), (r * .52, -.42 * k), (r * .86, -.36 * k), (r * 1.04, -.285 * k)], n, [T1(.7), T1(.9), T1(1.)], x, y, z, ang=48); p.fine = was
    if cord: bar(p, x, y + .04, x, y + cord, .02, z, z + .005, OLD)
def curtain(p, x0, x1, y, h, z, n, cols, gap=.05, tilt=.10): # short cloth over a door, slit from below
    for i in range(n):
        a, b = lerp(x0, x1, i / n) + gap / 2, lerp(x0, x1, (i + 1) / n) - gap / 2; t = tilt + p.j(.03); q = h * (1 + p.j(.03)); V = [(a, y, z), (b, y, z), (b + p.j(.02), y - q, z + t), (a + p.j(.02), y - q, z + t)]; c = cols[i % len(cols)]; p.add(V, [[3, 2, 1, 0], [0, 1, 2, 3]], [c, dim(c, .7)], 20)
def drape(p, x, y, w, h, z, col): p.add([(x - w / 2, y + .03, z - .10), (x + w / 2, y + .03, z - .10), (x + w / 2, y + .03, z + .03), (x - w / 2, y + .03, z + .03), (x - w / 2 + p.j(.03), y - h, z + .07), (x + w / 2 + p.j(.03), y - h * .94, z + .05)], [[3, 2, 1, 0], [4, 5, 2, 3]], [dim(col, 1.06), col], 40)
def rail(p, x0, x1, z, kind, y0=.14, y1=.84, sheer=.12, cell=.52, posts=()):
    """A carved rail. Its upper edge has the sheer of a boat."""
    n = 6; m, hw = (x0 + x1) / 2, (x1 - x0) / 2; X = [lerp(x0, x1, i / n) for i in range(n + 1)]; e = lambda x: sheer * abs((x - m) / hw) ** 2.4
    grid(p, [[(x, y1 + e(x) - .07, z + .06) for x in X], [(x, y1 + e(x), z + .06) for x in X]], (0, 0, 1), dim(TIM, 1.12)); grid(p, [[(x, y1 + e(x), z + .06) for x in X], [(x, y1 + e(x), z - .06) for x in X]], (0, 1, 0), dim(TIM, 1.2)); grid(p, [[(x, y1 + e(x) - .07, z + .06) for x in X], [(x, y1 + e(x) - .07, z - .03) for x in X]], (0, -1, 0), dim(TIM, .7))
    front(p, x1 - x0, .08, .06, TIM, m, y0 - .08, z - .02, .012); nb = max(2, round((x1 - x0) / .69)); cw = (x1 - x0) / nb; c = dim(TIM, 1.02)
    for i in range(nb + 1): lath(p, [(lerp(x0, x1, i / nb), y0), (lerp(x0, x1, i / nb), y1 - .04 + e(lerp(x0, x1, i / nb)))], z, .06, c)
    for i in range(nb): # one row of the pattern cut from board: fish scale, wave or rope
        a = x0 + i * cw; b = y1 - .07 + e(a + cw / 2); P = [(a + u * cw, b + v * .40) for u, v in U5] if kind == 'scale' else [(a + k / 4 * cw, y0 + .34 + .10 * math.sin(k / 4 * TAU)) for k in range(5)] if kind == 'wave' else None
        for Q_ in [P] if P else [[(a + cw * (.5 - .32 * s * math.cos(k / 6 * TAU)), y0 + (y1 - .07 - y0) * k / 6) for k in range(7)] for s in (-1, 1)]: lath(p, Q_, z + .012, .075, c)
    for x in posts: front(p, .085, y1 + e(x) + .07 - y0 + .08, .10, TIM, x, y0 - .08, z - .04, .015)
def post(p, x, z, y0, y1, w=.14, base=True, knees=(-1, 1), col=TIM):
    """A slender post; it stands on a stone and holds its beam with two grown knees."""
    p.box(w, y1 - y0, w, col, x, y0, z, bev=0)
    if base: p.lathe([(.17, 0), (.18, .12), (.12, .22)], 6, [STONE1, dim(STONE1, 1.05)], x, y0, z, ang=30)
    for s in knees: P = [(0, 0), (0, -.46), (.10, -.40), (.18, -.22), (.40, -.10), (.44, 0)]; P = [(x + s * (w / 2 + u), y1 + v) for u, v in P]; P = P if poly(P) > 0 else P[::-1]; plate(p, P, z - .03, .07, dim(col, 1.06), .012)
def lime(p, x0, x1, y0, y1, z, holes=()): plaster(p, x1 - x0, y0, y1, z, holes, x0, holes) # holes are real ones; a window with its frame is simply set on the wall, so the wall stays one calm piece
def foot(p, spans, h=.46, d=.12): # stone to the height of a knee: at bird the quay is wet
    for a, b in spans:
        n = max(1, round((b - a) / 1.1)); cut = [a] + [lerp(a, b, (k + p.j(.14)) / n) for k in range(1, n)] + [b]
        for u, v in zip(cut, cut[1:]): front(p, v - u - .015, h, d + p.j(.015), [STONE2, STONE1, dim(STONE2, 1.08), dim(STONE1, .92)][int(p.r.random() * 4)], (u + v) / 2, 0, 0, .03, sides='tlr')
