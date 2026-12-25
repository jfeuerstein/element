"""What the parts of the Stair Country have in common: its colours, and pieces that cost few triangles because one side of them is never seen.
Everything here was built by people who build boats: ribs that are grown, not sawn, boards that lap, roofs like a hull turned over."""
from kit import *
TIM, OLD, STONE1, STONE2, WET, LIME, ROOF, BRASS = 0x6b5a48, 0x4c4238, 0xb9b4a2, 0x97948a, 0x6a6f6c, 0xe2dccb, 0x6e645c, 0xb08a4a
IRN, SOAK, WEED, RAW, CORD, FOAM, RILL = 0x4a4844, 0x3f3b35, 0x59644c, 0x8d7a60, 0xa8946c, 0xdfe6e0, 0x8fb0b2
T0, T1 = (lambda k=1.: ('T0', k)), (lambda k=1.: ('T1', k))
STONES = [T0(.90), T0(1.), T0(1.06), T0(.95), T0(1.12), T0(.80), T0(1.02)]                      # one wall takes one tint: dry or wet
def thrift(p, least=.13): # small sticks and straps get no taken-off edges: the pen draws their line anyway
    box = p.box; p.box = lambda w, h, d, col, x=0, y=0, z=0, bev=.014, **k: box(w, h, d, col, x, y, z, 0 if min(w, h, d) < least else bev, **k); return p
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
    """A plant: leaves that rise from one place, bend over and hang. Each is a leaf of four corners and a fold, to be seen from both sides."""
    for i in range(n):
        a = i / n * TAU + p.j(.5); L = r * (.75 + .5 * p.r.random()); c = cols[i % len(cols)]; ca, sa = math.cos(a), math.sin(a); P = lambda u, v, k: (x + ca * u + sa * w * k, y + v, z + sa * u - ca * w * k); up = L * (.38 + p.j(.15)); V = [P(0, 0, 0), P(L * .50, up, 1), P(L * .50, up, -1), P(L * (.92 if droop < 1.5 else .62), L * (.30 - droop * (.5 + p.r.random() * .6)), 0)]
        p.add(V, [[0, 1, 2], [1, 3, 2], [2, 1, 0], [2, 3, 1]], [c, dim(c, .94), dim(c, .72), dim(c, .72)], 60)
# ------------------------------------------------------------------ what the houses are made of
WINP = [0xeadfbe, 0xe3d6b2, 0xf0e7cb]
def flat(p, P, z, col, mat=0, keep=False): F = ear(P); p.add([(x, y, z) for x, y in P], F, col, 10, mat, keep); return p
def ring(p, O, I, z0, z1, col, back=0.): # a frame: O outer, I inner outline, both against the clock and of one length. Its face at z1, the reveal back to z0, its outside to the wall
    n = len(O); V = [(x, y, z1) for x, y in O] + [(x, y, z1) for x, y in I] + [(x, y, z0) for x, y in I] + [(x, y, back) for x, y in O]; F = []
    for i in range(n): j = (i + 1) % n; F += [[i, j, j + n, i + n], [i + n, j + n, j + 2 * n, i + 2 * n], [i + 3 * n, j + 3 * n, j, i]]
    p.add(V, F, col, 30)
def arched(w, h, k=.16, n=4): # an opening whose head is a low bow; its foot at y = 0
    a = w / 2; return [(-a, 0), (a, 0)] + [(a * math.cos(i / n * math.pi) if False else lerp(a, -a, i / n), h - k * w * (2 * i / n - 1) ** 2) for i in range(n + 1)]
def grow(P, e): # the outline e further out
    P = np.array(P, float); n = len(P); o = []
    for i in range(n):
        a, b, c = P[i - 1], P[i], P[(i + 1) % n]; u, v = b - a, c - b; u /= max(np.linalg.norm(u), 1e-9); v /= max(np.linalg.norm(v), 1e-9); m = np.array([u[1] + v[1], -u[0] - v[0]]); m /= max(np.linalg.norm(m), 1e-9); k = max(.4, m @ np.array([u[1], -u[0]])); o.append(tuple(b + m * e / k))
    return o
def bar(p, x0, y0, x1, y1, w, z0, z1, col): # a glazing bar or batten: a face and two sides
    d = np.array([x1 - x0, y1 - y0], float); d /= np.linalg.norm(d); q = np.array([-d[1], d[0]]) * w / 2; a, b = np.array([x0, y0]), np.array([x1, y1]); C = [a - q, b - q, b + q, a + q]; V = [(*c, z1) for c in C] + [(*c, z0) for c in C]; p.add(V, [[0, 1, 2, 3], [4, 5, 1, 0], [2, 6, 7, 3][::1] if False else [3, 2, 6, 7]], col, 20)
def knee(p, x, y, L, s, z=0, th=.10, w=.15, col=TIM, H=None): # a grown knee: the bend of a branch that holds beam and post together. Its corner is at (x, y), it reaches L along and H down, to the right for s = 1
    H = H or L; n = 5; P = [(0, 0), (0, -H), (w * .7, -H)] + [(L - (L - w) * math.cos(a), -H + (H - w) * math.sin(a)) for a in [i / n * math.pi / 2 for i in range(1, n)]] + [(L, -w * .7), (L, 0)]; P = [(x + s * u, y + v) for u, v in P]; A = sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(len(P))); plate(p, P if A > 0 else P[::-1], z, th, col, .018)
def plaster(p, w, y0, y1, z=0, holes=(), x0=None, open=()): # the wall between the timbers, cut round its openings so that each has its own shade
    x0 = -w / 2 if x0 is None else x0; X = sorted({x0, x0 + w, *[h[0] for h in holes], *[h[1] for h in holes]})
    for a, b in zip(X, X[1:]):
        Y = [y0]
        for h in holes:
            if h[0] <= a + 1e-6 and h[1] >= b - 1e-6: Y += [h[2], h[3]]
        Y.append(y1)
        for i in range(0, len(Y), 2):
            if i and not any(h[0] <= a + 1e-6 and h[1] >= b - 1e-6 and h[2] <= Y[i - 1] + 1e-6 for h in open): quad(p, (a, Y[i - 1], z), (b, Y[i - 1], z), (b, Y[i], z), (a, Y[i], z), T0(1))   # behind a window too: its head is bowed and the hole is not
            if Y[i + 1] - Y[i] > .02: quad(p, (a, Y[i], z), (b, Y[i], z), (b, Y[i + 1], z), (a, Y[i + 1], z), T0(1), keep=True)
def pot(p, x, y, z, r=.10, h=.16, col=0x9c7e6a, green=5, L=.24, cols=(0x6f8658, 0x7f9660, 0x5d744c), droop=.8, seg=6): p.lathe([(r * .72, 0), (r, h), (r * .8, h), (0, h * .86)], seg, [col, col, 0x4a3f34], x, y, z, ang=60); leafy(p, x, y + h * .9, z, L, green, cols, droop, w=.05) if green else None
def window(p, x, y, w, h, k=.14, shut='shelf', col=None, bars=(1, 1), dep=.56, mat=2, put=None):
    """A window with a bowed head. shut: 'shelf' = its lower shutter is let down on two cords and serves as a shelf, 'up' = shut, None = none."""
    I = arched(w, h, k); O = grow(I, .10); O[0] = (O[0][0], -.02); O[1] = (O[1][0], -.02); at = lambda P: [(x + a, y + b) for a, b in P]; ring(p, at(O), at(I), .02, .10, TIM); flat(p, at(I), .02, WINP[int(p.r.random() * 3)], mat); a = w / 2; c = col or T1(1)
    for i in range(bars[0]): u = lerp(-a, a, (i + 1) / (bars[0] + 1)); bar(p, x + u, y, x + u, y + h - k * w * (2 * (i + 1) / (bars[0] + 1) - 1) ** 2, .045, .02, .06, OLD)
    for i in range(bars[1]): v = lerp(0, h, (i + 1.15) / (bars[1] + 1.1)); bar(p, x - a, y + v, x + a, y + v, .045, .02, .055, OLD)
    front(p, w + .34, .10, .20, TIM, x, y - .11, 0, .02)
    if shut == 'shelf':
        t = p.j(.05) - .04; p.push(x, y - .02, .19, .10 + t); n = 2                                                            # rx > 0 tips the outer edge down a little
        for i in range(n): p.box(w - .02, .035, dep / n - .012, dim(c, 1.0 + .06 * (i % 2)), 0, 0, (i + .5) * dep / n, bev=0)
        for s in (-1, 1): p.box(.07, .04, dep - .04, dim(c, .8), s * (a - .16), -.04, dep / 2, bev=0)
        (put(p) if put else None); p.pop(); ca, sa = math.cos(.10 + t), math.sin(.10 + t); ex = (.19 + ca * (dep - .04), y - .02 - sa * (dep - .04))
        for s in (-1, 1): p.tube([[x + s * (a - .04), ex[1] + .03, ex[0]], [x + s * (a + .03), y + h * .70, .10]], .011, 3, CORD, cap=False)
    elif shut == 'up':
        n = 3
        for i in range(n): q = w / n; front(p, q - .012, h - k * w - .02, .055, dim(c, [1., 1.07, .94][i % 3]), x - a + (i + .5) * q, y + .01, .045, .010, sides='')
        for v in (.18, .78): front(p, w - .04, .075, .035, dim(c, .8), x, y + v * (h - .1), .10, .008, sides='tb')
        p.box(.05, .10, .05, IRN, x, y + h * .46, .13, bev=0)
def boards(p, x0, x1, ys, z, cols, over=.035, lap=.03): # lapped like the side of a boat
    for i, (a, b) in enumerate(zip(ys, ys[1:])): c = cols[i % len(cols)]; p.add([(x0, a - lap, z + over), (x1, a - lap, z + over), (x1, b, z + .008), (x0, b, z + .008), (x0, a - lap, z), (x1, a - lap, z)], [[0, 1, 2, 3], [4, 5, 1, 0]], c, 15)
def poly(P): return sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(len(P)))

def clad(p, x0, x1, y0, y1, n, seams=1, z=0., over=.045, tone=(.95, 1., 1.05, .98, 1.02)):
    """Limewashed boards that lap like the side of a boat. The lime wears off in flakes (the game's own wall wear)."""
    for i in range(n):
        a, b = lerp(y0, y1, i / n), lerp(y0, y1, (i + 1) / n); cut = [x0] + sorted(lerp(x0, x1, (k + .5 + p.j(.38)) / seams) for k in range(seams)) + [x1]
        for u, v in zip(cut, cut[1:]): c = tone[int(p.r.random() * len(tone))]; e = over; lo = a - (.03 if i else 0); p.add([(u, lo, z + e), (v, lo, z + e), (v, b, z + .008), (u, b, z + .008), (u, lo, z), (v, lo, z)], [[0, 1, 2, 3], [4, 5, 1, 0]], [T0(c), T0(c * .62)], 15, 0, True)
def bracket(p, x, y, out, H, z=0., th=.13, col=TIM, w=.15): # a knee that stands out from the wall and carries what is above
    n = 4; P = [(0, 0), (0, -H), (w * .6, -H)] + [(out - (out - w) * math.cos(a), -H + (H - w) * math.sin(a)) for a in [i / n * math.pi / 2 for i in range(1, n)]] + [(out, -w * .7), (out, 0)]; p.push(x, y, z, 0, -math.pi / 2); p.slab(P, th, col, bev=0); p.pop()
def masonry(p, x0, x1, ys, holes=(), lay=.9, d=.08, cols=None, bev=.03):
    cols = cols or [STONE1, dim(STONE1, .92), dim(STONE2, 1.12), dim(STONE1, 1.05), STONE2]; quad(p, (x0, ys[0], 0), (x1, ys[0], 0), (x1, ys[-1], 0), (x0, ys[-1], 0), dim(STONE2, .62), keep=True)
    for k, (a, b) in enumerate(zip(ys, ys[1:])):
        free = [(x0, x1)]
        for h in holes:
            if h[2] < b - .06 and h[3] > a + .06: free = [q for u, v in free for q in ((u, min(v, h[0])), (max(u, h[1]), v)) if q[1] - q[0] > .06]
        for u, v in free:
            n = max(1, round((v - u) / lay + (.35 if k % 2 else -.1))); cut = [u] + [lerp(u, v, (j + p.j(.2)) / n) for j in range(1, n)] + [v]
            for q, r in zip(cut, cut[1:]): front(p, r - q - .016, b - a - .016, d + p.j(.018), pick(p, cols), (q + r) / 2, a + .008, 0, bev, sides='')
def quoins(p, y0, y1, w=3., n=6, d=.075):
    for s in (-1, 1):
        for i in range(n): a, b = lerp(y0, y1, i / n), lerp(y0, y1, (i + 1) / n); q = .44 if (i + (s > 0)) % 2 else .27; front(p, q, b - a - .015, d + p.j(.012), [STONE1, dim(STONE1, .93), dim(STONE1, 1.06)][i % 3], s * (w - q / 2), a, 0, .03, sides='')
