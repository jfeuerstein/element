"""What the parts of the Stair Country have in common: its colours, and pieces that cost few triangles because one side of them is never seen.
Everything here was built by people who build boats: ribs that are grown, not sawn, boards that lap, roofs like a hull turned over."""
from kit import *
TIM, OLD, STONE1, STONE2, WET, LIME, ROOF, BRASS = 0x6b5a48, 0x4c4238, 0xb9b4a2, 0x97948a, 0x6a6f6c, 0xe2dccb, 0x4f4d50, 0xb08a4a
IRN, SOAK, WEED, RAW, CORD, FOAM, RILL = 0x4a4844, 0x3f3b35, 0x59644c, 0x8d7a60, 0xa8946c, 0xdfe6e0, 0x8fb0b2
T0, T1 = (lambda k=1.: ('T0', k)), (lambda k=1.: ('T1', k))
STONES = [T0(.90), T0(1.), T0(1.06), T0(.95), T0(1.12), T0(.80), T0(1.02)]                      # one wall takes one tint: dry or wet
def pick(p, L): return L[int(p.r.random() * len(L))]
def front(p, w, h, d, col, x=0, y=0, z=0, bev=.02, wob=.3, sides='lrtb', rz=0, face=None, tx=1, ry=0, rx=0):
    """A board or stone seen from the front only: its back lies at z on something else. The four edges of its face are taken off. `sides`: which of left, right, top, bottom are to be had."""
    b = min(bev, w * .3, h * .3); a = w / 2; j = lambda: p.j(b * wob); c = [(-a, 0), (a, 0), (a * tx, h), (-a * tx, h)]; q = [(-a + b, b), (a - b, b), (a * tx - b, h - b), (-a * tx + b, h - b)]
    V = [(u + j(), v + j(), d) for u, v in q] + [(u, v, d - b) for u, v in c] + [(u, v, 0) for u, v in c]; F = [[0, 1, 2, 3], [4, 5, 1, 0], [5, 6, 2, 1], [6, 7, 3, 2], [7, 4, 0, 3]]; C = [face if face is not None else col] + [col] * 4
    for s, f in (('b', [8, 9, 5, 4]), ('r', [9, 10, 6, 5]), ('t', [10, 11, 7, 6]), ('l', [11, 8, 4, 7])):
        if s in sides: F.append(f); C.append(col)
    p.push(x, y, z, rx, ry, rz); p.add(V, F, C, 30); return p.pop()
def plate(p, P, z, th, col, bev=.02, back=None, ang=30):
    """A flat shape (points against the clock, seen from the front) that stands th out of the plane z, edges taken off, no back. Straight or bowed outlines."""
    P = np.array(P, float); n = len(P); A = [];
    for i in range(n):
        a, b, c = P[i - 1], P[i], P[(i + 1) % n]; e, f = b - a, c - b; e /= max(np.linalg.norm(e), 1e-9); f /= max(np.linalg.norm(f), 1e-9); m = np.array([-e[1] - f[1], e[0] + f[0]]); L = np.linalg.norm(m); m = m / L if L > 1e-6 else np.array([-e[1], e[0]]); k = max(.35, m @ np.array([-e[1], e[0]])); A.append(b + m * bev / k)
    V = [(x, y, z + th) for x, y in A] + [(x, y, z + th - min(bev, th)) for x, y in P] + ([(x, y, z if back is None else back) for x, y in P] if th > bev + .004 else []); F = ear(A); F += [[i, i + n, (i + 1) % n + n, (i + 1) % n] for i in range(n)]
    if th > bev + .004: F += [[i + n, i + 2 * n, (i + 1) % n + 2 * n, (i + 1) % n + n] for i in range(n)]
    p.add(V, F, col, ang); return p
def ear(P):
    """Triangles of a flat outline that may bend in and out."""
    from mathutils.geometry import tessellate_polygon
    T = [list(t) for t in tessellate_polygon([[Vector((x, y, 0)) for x, y in P]])]; o = []
    for a, b, c in T: A, B, C = P[a], P[b], P[c]; o.append([a, b, c] if (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) > 0 else [a, c, b])
    return o
def quad(p, a, b, c, d, col, keep=False, mat=0): p.add([a, b, c, d], [[0, 1, 2, 3]], col, 20, mat, keep); return p
def clip(P, y0, y1):
    """Cuts a flat shape off below y0 and above y1."""
    for lim, s in ((y0, 1), (y1, -1)):
        o = []
        for i in range(len(P)):
            a, b = P[i - 1], P[i]; da, db = (a[1] - lim) * s, (b[1] - lim) * s
            if (da >= 0) != (db >= 0): t = da / (da - db); o.append((lerp(a[0], b[0], t), lim))
            if db >= 0: o.append(b)
        P = o
        if len(P) < 3: return []
    return [q for i, q in enumerate(P) if abs(q[0] - P[i - 1][0]) + abs(q[1] - P[i - 1][1]) > 1e-5]
COURSE = [0, .92, 1.54, 2.50, 3.16, 4.0]                                     # the beds of every wall in the city, so that any piece goes on in the next
def wall(p, x0, x1, z, lay, cols=STONES, o=.05, bev=.05, ys=COURSE, skip=None, tooth=.45, out=(), flip=False, gap=None):
    """One face of a wall of dressed stone, looking along +z from the plane z. lay: about how long the stones are. Every other bed reaches past the end by `tooth` and begins as much later, so two pieces side by side show no joint. out: (bed, where along it 0..1) of stones that stand out as steps. gap: for a bed, how far on both sides of the middle there is a hole."""
    if flip: p.push(0, 0, 0, 0, math.pi)
    for k in range(len(ys) - 1):
        t = tooth if k % 2 else 0; a, b = x0 + t, x1 + t; n = max(1, round((b - a) / lay)); cut = [a] + [a + (b - a) * (i + p.j(.20)) / n for i in range(1, n)] + [b]; y0, y1 = ys[k], ys[k + 1]
        if gap and gap(k) > .1: g = gap(k); cut = [q for q in cut if q < -g - .4] + [-g, g] + [q for q in cut if q > g + .4]; n = len(cut) - 1
        for i in range(n):
            if gap and gap(k) > .1 and abs(cut[i] + gap(k)) < 1e-6: continue
            m, w = (cut[i] + cut[i + 1]) / 2, cut[i + 1] - cut[i]
            if skip and skip(m, (y0 + y1) / 2, w / 2): continue
            big = any(q == k and cut[i] <= lerp(x0, x1, f) < cut[i + 1] for q, f in out)
            if big: # a step for cats: half as long, a hand and a half out, worn round in the middle
                f = [lerp(x0, x1, f) for q, f in out if q == k][0]; w2 = min(w, .95); c0 = min(max(f, cut[i] + w2 / 2), cut[i + 1] - w2 / 2)
                for u, v in ((cut[i], c0 - w2 / 2), (c0 + w2 / 2, cut[i + 1])):
                    if v - u > .12: front(p, v - u - .02, y1 - y0 - .02, .06 + o * p.r.random(), pick(p, cols), (u + v) / 2, y0 + .01, z - .06, bev * .8, sides='')
                step(p, w2 - .02, .42, y1 - .30, .36, z, c0, cols[4]); front(p, w2 - .02, y1 - y0 - .32, .07, pick(p, cols), c0, y0 + .01, z - .06, bev * .8, sides='')
            elif p.r.random() < .24: # knocked about by three hundred years of barges: a corner is gone
                a, b, c, d = cut[i] + .011, cut[i + 1] - .011, y0 + .011, y1 - .011; e, f = .10 + .22 * p.r.random(), .08 + .16 * p.r.random(); P = [[(a, c), (b, c), (b, d - f), (b - e, d), (a, d)], [(a, c + f), (a + e, c), (b, c), (b, d), (a, d)], [(a, c), (b, c), (b, d), (a + e, d), (a, d - f)], [(a, c), (b - e, c), (b, c + f), (b, d), (a, d)]][int(p.r.random() * 4)]; plate(p, P, z - .06, .06 + o * (.3 + p.r.random()), pick(p, cols), bev)
            else: front(p, w - .022, y1 - y0 - .022, .06 + o * (.3 + p.r.random()), pick(p, cols), m, y0 + .011, z - .06, bev, sides='')
    if flip: p.pop()
def step(p, w, d, y, h, z, x, col):
    """A stone that stands out of a wall: its top worn hollow, its underside cut away."""
    a = w / 2; V = [(-a, 0, 0), (a, 0, 0), (-a * .94, h * .45, d - .03), (a * .94, h * .45, d - .03), (-a * .90, h - .04, d), (a * .90, h - .04, d), (-a * .86, h, d - .06), (0, h - .035, d - .05), (a * .86, h, d - .06), (-a, h, 0), (0, h - .02, 0), (a, h, 0)]
    p.push(x, y, z); p.add(V, [[0, 1, 3, 2], [2, 3, 5, 4], [4, 5, 8, 7, 6], [6, 7, 10, 9], [7, 8, 11, 10], [0, 2, 4, 6, 9], [1, 11, 8, 5, 3]], col, 35); p.pop()
def rope(p, P, r=.022, seg=5, col=CORD): p.tube(P, r, seg, col, cap=False)
def sag(a, b, d, n=6): a, b = np.array(a, float), np.array(b, float); return [a + (b - a) * i / n - np.array([0, math.sin(i / n * math.pi) * d, 0]) for i in range(n + 1)]
def leafy(p, x, y, z, r, n, cols=(0x6f8658, 0x7f9660, 0x5d744c), droop=.8, w=.10):
    """A plant: leaves that rise from one place, bend over and hang. Each is a strip of two folded halves, to be seen from both sides."""
    for i in range(n):
        a = i / n * TAU + p.j(.5); L = r * (.75 + .5 * p.r.random()); c = cols[i % len(cols)]; ca, sa = math.cos(a), math.sin(a); q = [(0, 0), (L * .5, L * (.42 + p.j(.15))), (L, L * (.25 - droop * (.5 + p.r.random())))]; V = []
        for (u, v), k in zip(q, (.35, 1., .0)): V += [(x + ca * u - sa * w * k, y + v, z + sa * u + ca * w * k), (x + ca * u + sa * w * k, y + v, z + sa * u - ca * w * k)]
        p.add(V, [[0, 1, 3, 2], [2, 3, 4], [2, 3, 1, 0], [4, 3, 2]], [c, c, dim(c, .72), dim(c, .72)], 60)
