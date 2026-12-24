"""Boats. -z is the bow, as in the code that places them; y = 0 is where the code's water lies for the ship, and the bottom of the hull for the small boat."""
from kit import *
T = lambda k=1.: ('T0', k)
T1 = lambda k=1.: ('T1', k)
def spline(K, z):                                                           # K: rows (z, a, b, ...) in rising z; a smooth curve through each column
    K = np.array(K, float); i = min(max(np.searchsorted(K[:, 0], z) - 1, 0), len(K) - 2); a, b = K[i], K[i + 1]; h = b[0] - a[0]; t = (z - a[0]) / h; m = lambda j: (K[min(j + 1, len(K) - 1)] - K[max(j - 1, 0)]) / max(K[min(j + 1, len(K) - 1)][0] - K[max(j - 1, 0)][0], 1e-6)
    return ((2 * t ** 3 - 3 * t * t + 1) * a + (t ** 3 - 2 * t * t + t) * h * m(i) + (-2 * t ** 3 + 3 * t * t) * b + (t ** 3 - t * t) * h * m(i + 1))[1:]
def side(half, y0, y1, v, belly=2.4): return half * (1 - (1 - v) ** belly) ** (1 / 1.7), lerp(y0, y1, v)
def hull(p, K, zs, rows, colour, lap=.03, belly=2.4, flare=0, rake=None):
    """Overlapping strakes, a few planks long, on both sides. K: z, half width, top, bottom."""
    S = [spline(K, z) for z in zs]
    for s in (1, -1):
        for k in range(rows):
            V, F, C = [], [], []; v0, v1 = k / rows, (k + 1) / rows; c = colour(k)
            for z, (w, top, bot) in zip(zs, S):
                for v, o in ((v0, 0), (v0, lap), (v1, .004)): x, y = side(w, bot, top, v, belly); V.append((s * (x + o + flare * v * v), y, rake(z, y) if rake else z))
            for i in range(len(zs) - 1):
                a, b = i * 3, i * 3 + 3; q = [[a, b, b + 1, a + 1], [a + 1, b + 1, b + 2, a + 2]]; q = [f if s < 0 else f[::-1] for f in q]; F += q; C += [dim_(c, .7), dim_(c, 1 if (i // 4 + k * 2) % 3 else .93)]
            p.add(V, F, C, 50, keep=True)
def dim_(c, k): return (c[0], round(c[1] * k, 3)) if isinstance(c, tuple) else dim(c, k)
SHIP = [(-13.3, .16, 4.75, 2.2), (-12.6, 1.15, 4.35, .5), (-11, 2.55, 3.95, -.7), (-8.2, 3.42, 3.55, -1.2), (-6, 3.68, 2.95, -1.35), (-2, 3.82, 2.70, -1.4), (2, 3.84, 2.68, -1.4), (6, 3.74, 2.72, -1.3), (8.6, 3.5, 3.35, -1.1), (12.2, 2.95, 3.9, -.5)]
@part('shiphull', seed=71, reach=.9, gutter=1, ao=.8)
def _(p):
    rake = lambda z, y: z + (y + .5) * .10 * smooth(8.6, 12.2, z) - (y - 2.2) * .06 * smooth(-12.2, -13.3, z) if z > 8.6 or z < -12.2 else z                      # the stern leans back, the stem forward
    zs = [-13.3, -13, -12.6, -12, -11.2, -10.2, -9.2, -8.2, -7, -5.5, -4, -2, 0, 2, 4, 6, 7.4, 8.6, 9.8, 11, 12.2]
    hull(p, SHIP, zs, 10, lambda k: T1(1) if k == 9 else T1(.86) if k == 8 else T([.80, .86, .92, .97, 1.0, .95, 1.02, .97][k]), lap=.045, rake=rake)
    at = lambda z, v, o=0.: (lambda w, t, b: (side(w, b, t, v)[0] + o, side(w, b, t, v)[1], rake(z, side(w, b, t, v)[1])))(*spline(SHIP, z))
    for s in (1, -1):
        for v, r, c in ((.80, .10, 0x5a3a2c), (1.0, .10, 0x6b4a38)): p.tube([[s * at(z, v, .02)[0], at(z, v)[1], at(z, v)[2]] for z in zs], r, 6, c, flat=.8)
        for z in (-9.2, -4, 0, 4, 8.6): w = [at(z, v, .05) for v in (.52, .62, .72, .80)]; p.tube([[s * q[0], q[1], q[2]] for q in w], [.03, .07, .075, .06], 6, 0x5a3a2c)     # timbers that take the rub of a quay
        for i in range(3):                                                 # three carved feathers sweep back from the stem
            y0 = .73 - i * .115; P = [(-12.75 + t * (3.1 - i * .55), y0 - .05 * math.sin(t * 3)) for t in (0, .15, .35, .6, .82, 1)]; H = [.10, .20, .24, .19, .10, .015]; up = [at(z, v + h * .22, .055) for (z, v), h in zip(P, H)]; dn = [at(z, v - h * .22, .055) for (z, v), h in zip(P, H)]; n = len(P); V = [(s * q[0], q[1], q[2]) for q in up + dn]; F = [[j, j + 1, n + j + 1, n + j] for j in range(n - 1)]; F = F if s > 0 else [f[::-1] for f in F]; p.add(V, F, 0xe9dcc0 if i != 1 else 0xd79a3e, 60); p.tube([[s * (at(z, v, .065)[0]), at(z, v)[1], z] for z, v in P], .018, 4, 0x5a3a2c)
        p.push(s * at(-10.6, .86, .16)[0], 3.0, -10.6, 0, 0, s * .35); p.tube([[0, .5, 0], [0, -.8, 0]], .06, 6, IRON); p.tube([[0, -.35, -.42], [0, -.68, -.28], [0, -.82, 0], [0, -.68, .28], [0, -.35, .42]], [.02, .05, .065, .05, .02], 6, IRON); p.tube([[-.32 * 0, .42, -.34], [0, .42, .34]], .05, 6, WOOD); p.pop(); p.tube([[s * at(-10.6, .86, .16)[0], 3.45, -10.6], [s * at(-10.6, 1, .05)[0], 3.85, -10.55], [s * 1.6, 3.5, -10.3]], .035, 5, ROPE)
    keel = [[0, 4.75, -13.44], [0, 3.7, -13.42], [0, 2.4, -13.30], [0, 1.3, -12.92], [0, -.4, -11.8], [0, -1.15, -9.6], [0, -1.42, -6], [0, -1.5, 2], [0, -1.3, 8], [0, -.75, 12.3]]; p.tube(keel, [.21, .21, .21, .20, .18, .17, .16, .16, .16, .16], 6, 0x5a3a2c, flat=1)
    # the heron at the stem: a long neck drawn back, the head looking down over the bow
    nk = [[0, 3.5, -13.52], [0, 4.35, -13.62], [0, 5.0, -13.28], [0, 5.55, -12.78], [0, 6.1, -12.66], [0, 6.52, -12.92], [0, 6.68, -13.28]]; p.tube(nk, [.25, .235, .20, .165, .145, .155, .17], 10, [0x7a4b3a] * 10 + [0x8b5a44] * 10 + [0x9a6a50] * 10 + [0xe9dcc0] * 40, lump=.02, ang=80); p.blob(.20, 0xe9dcc0, 0, 6.68, -13.40, .85, .82, 1.25, lump=0, det=2)
    p.tube([[0, 6.66, -13.55], [0, 6.58, -13.95], [0, 6.42, -14.62]], [.095, .07, .014], 7, 0xc98a3a); [p.blob(.035, 0x2a2024, s * .150, 6.74, -13.50, det=1, lump=0) for s in (1, -1)]
    for i in range(3): p.tube([[0, 6.80 - i * .06, -13.25 + i * .05], [0, 6.93 - i * .10, -12.85 + i * .02], [0, 6.86 - i * .17, -12.35 + i * .03]], [.045, .04, .008], 5, 0x35507e)
    p.tube([[0, 6.60, -13.98], [0, 6.0, -13.99], [0, 5.72, -13.99]], .014, 4, ROPE)
    # planks to walk on
    for i in range(12): p.box(.57, .14, 16.5, [0x8b6c52, 0x957559, 0x83654c, 0x9a7a5e][(i * 3) % 4], -3.19 + i * .58, 2.47, .35, bev=.012, wob=.1)
    for z0, z1, y, n in ((-12.6, -8.1, 3.42, 9), (8.6, 12.15, 3.22, 7)):
        L = (z1 - z0) / n
        for i in range(n): z = z0 + (i + .5) * L; w = min(spline(SHIP, z - L / 2)[0], spline(SHIP, z + L / 2)[0]); q = (y - spline(SHIP, z)[2]) / (spline(SHIP, z)[1] - spline(SHIP, z)[2]); p.box(2 * side(w, 0, 1, min(q, 1))[0] - .04, .10, L * .975, [0x8b6c52, 0x957559, 0x83654c][i % 3], 0, y - .10, z, bev=.012)
    for z, y0, y1, d in ((-8.12, 2.5, 3.40, 1), (8.62, 2.5, 3.20, -1)):
        for i in range(12): p.box(.565, y1 - y0, .06, [0x735845, 0x7d614b, 0x6b5140][i % 3], -3.16 + i * .575, y0, z, bev=.012)
        p.box(6.9, .10, .16, 0x5a3a2c, 0, y1 - .02, z + d * .02)
    # the stern: planked across, a carved board, two windows, the rudder on its irons
    w, top, bot = spline(SHIP, 12.2); n = 10
    for k in range(n):
        v0, v1 = k / n, (k + 1) / n; (x0, y0), (x1, y1) = side(w, bot, top, v0), side(w, bot, top, v1); r = lambda y: 12.2 + (y - bot) * .10; c = T1(1) if k >= 8 else T([.8, .88, .94, 1, .95, 1.02, .97, 1][k]); p.add([(-x0, y0, r(y0) - .02), (x0, y0, r(y0) - .02), (x0, y0, r(y0) + .035), (-x0, y0, r(y0) + .035), (x1, y1, r(y1)), (-x1, y1, r(y1))], [[0, 1, 2, 3], [3, 2, 4, 5]], [dim_(c, .7), c], 40)
    p.tube([[s_ * side(w, bot, top, v, )[0], side(w, bot, top, v)[1], 12.24 + (side(w, bot, top, v)[1] - bot) * .10] for s_, v in [(-1, q / 8) for q in range(8, 0, -1)] + [(1, q / 8) for q in range(1, 9)]], .10, 6, 0x5a3a2c)
    p.slab([(-3.25, -.12), (3.25, -.12), (3.35, .1), (3.05, .30), (2.2, .34), (1.2, .52), (0, .70), (-1.2, .52), (-2.2, .34), (-3.05, .30), (-3.35, .1)], .16, 0x6b4a38, 0, 3.95, 12.62, bev=.02); p.slab([(-1.5, .02), (1.5, .02), (1.2, .30), (0, .46), (-1.2, .30)], .07, 0xd79a3e, 0, 3.97, 12.73, bev=.02)
    for i in (-1, 1): p.push(0, 4.12, 12.78); p.tube([[i * .06, .04, 0], [i * .3, .20, 0], [i * .62, .12, 0], [i * .95, .05, 0]], [.05, .06, .045, .01], 6, 0x6b4a38); p.tube([[i * .06, .0, 0], [i * .32, .05, 0], [i * .62, .0, 0]], [.04, .045, .01], 6, 0x6b4a38); p.pop()
    for s in (-1, 1):
        p.push(s * 1.45, 2.55, 12.56, .1); p.add([[-.42, 0, .02], [.42, 0, .02], [.42, .56, .02], [-.42, .56, .02]], [[0, 1, 2, 3]], 0xf0bd74, mat=2, keep=True); [p.box(.09, .74, .12, 0x5a3a2c, q * .46, -.08, .03) for q in (-1, 1)]; p.box(1.12, .10, .14, 0x5a3a2c, 0, .56, .03); p.box(1.2, .09, .2, 0x86684c, 0, -.12, .06); [p.box(.03, .56, .05, 0x6b5341, x, 0, .05, bev=0) for x in (-.21, 0, .21)]; p.box(.84, .03, .05, 0x6b5341, 0, .27, .05, bev=0); p.pop()
        p.tube([[s * 2.93, 3.7, 12.45], [s * 3.02, 4.5, 12.55], [s * 3.08, 4.9, 12.7]], [.13, .11, .09], 8, 0x5a3a2c); p.lathe([(0, 0), (.13, 0), (.15, .04), (.09, .10), (.12, .2), (.06, .32), (0, .35)], 9, 0xd79a3e, s * 3.08, 4.88, 12.71)
    p.slab([(0, -.9), (1.15, -.8), (1.25, -.2), (.9, .5), (.42, 1.1), (.30, 3.2), (0, 3.2)], .13, 0x5a3a2c, 0, 0, 12.42, ry=-math.pi / 2, bev=.02); [p.box(.22, .09, .62, IRON, 0, y, 12.58 + y * .03) for y in (.35, 1.5, 2.45)]; p.beam([0, 3.25, 12.6], [0, 3.98, 11.0], .10, WOOD); p.beam([0, 3.0, 12.62], [0, 3.5, 12.62], .16, 0x5a3a2c)
    for z, x in ((-9.0, 0), (10.4, -1.5)): y = 3.42 if z < 0 else 3.22; p.box(.22, .62, .22, 0x5a3a2c, x, y - .02, z); p.box(.9, .13, .14, 0x5a3a2c, x, y + .32, z); [p.lathe([(.13, 0), (.165, .02), (.165, .06), (.13, .08)], 9, ROPE, x, y + .06 + q * .07, z) for q in range(3)]
SAMPAN = [(-2.62, .10, 1.12, .52), (-2.2, .42, .98, .20), (-1.2, .76, .86, .02), (0, .86, .82, 0), (1.2, .82, .84, .02), (2.1, .62, .98, .18), (2.42, .52, 1.06, .30)]
@part('sampan', seed=72, reach=.4, gutter=1)
def _(p):
    zs = [-2.62, -2.42, -2.0, -1.4, -.7, 0, .7, 1.4, 2.0, 2.42]; hull(p, SAMPAN, zs, 5, lambda k: 0x5c483b if k > 3 else T([.8, .92, 1, .95][k]), lap=.024, belly=2.0); at = lambda z, v: (lambda w, t, b: side(w, b, t, v, 2.0))(*spline(SAMPAN, z))
    # inside: the same planks seen from the other side, ribs, a floor that can be stood on, thwarts
    for s in (1, -1):
        V, F, C = [], [], []; vs = (.62, .8, 1)
        for z in zs: [V.append((s * max(at(z, v)[0] - .045, .01), at(z, v)[1], z)) for v in vs]
        for i in range(len(zs) - 1):
            for k in range(2): f = [i * 3 + k, i * 3 + k + 1, i * 3 + k + 4, i * 3 + k + 3]; F.append(f if s < 0 else f[::-1]); C.append(T([.72, .8][k]))
        p.add(V, F, C, 50); p.tube([[s * (at(z, 1)[0] - .01), at(z, 1)[1] + .012, z] for z in zs], .045, 6, 0x6b5341)
        for z in (-1.75, -1.15, -.5, .15, .8, 1.45): q = [at(z, v) for v in (.7, .85, .99)]; p.tube([[s * (x - .06), y, z] for x, y in q], .032, 5, 0x6b5341)
    for i in range(12): z = -2.02 + i * .345; w = min(at(z - .17, .70)[0], at(z + .17, .70)[0]) - .10; p.box(2 * w, .035, .33, [0x9a7a5e, 0x8b6c52, 0xa3835f][i % 3], 0, .60, z, bev=.01, ry=p.j(.01))
    for z0, z1, n in ((-2.58, -1.72, 4), (1.80, 2.40, 3)):                 # both ends are decked over
        for i in range(n): a, b = lerp(z0, z1, i / n), lerp(z0, z1, (i + 1) / n); wa, wb = at(a, .97)[0] - .03, at(b, .97)[0] - .03; ya, yb = at(a, .93)[1], at(b, .93)[1]; p.add([(-wa, ya, a + .008), (wa, ya, a + .008), (wb, yb, b - .008), (-wb, yb, b - .008), (-wa, ya - .05, a + .008), (wa, ya - .05, a + .008), (wb, yb - .05, b - .008), (-wb, yb - .05, b - .008)], [[3, 2, 1, 0], [4, 5, 6, 7], [2, 3, 7, 6], [0, 1, 5, 4]], [[0x9a7a5e, 0x8b6c52, 0xa3835f][i % 3], DARK, DARK, DARK], 20)
    for z in (-1.55, 1.72): p.box(2 * at(z, 1)[0] - .06, .05, .26, 0x9a7a5e, 0, .83, z)
    for z, d in ((-2.62, -1), (2.42, 1)): (w, t, b) = spline(SAMPAN, z); q = [side(w, b, t, v, 2.) for v in (0, .3, .6, 1)]; V = [(-x, y, z) for x, y in q[::-1]] + [(x, y, z) for x, y in q[1:]]; f = list(range(len(V))); p.add(V + [(x, y, zz - d * .06) for x, y, zz in V], [f if d > 0 else f[::-1], [k + len(V) for k in (f[::-1] if d > 0 else f)]], 0x6b5341, 30); p.tube([(x * 1.02, y, zz) for x, y, zz in V], .04, 6, 0x5c483b); p.tube([[-w - .04, t + .02, z + d * .05], [w + .04, t + .02, z + d * .05]], .05, 6, 0x5c483b)
    p.tube([[.30, .66, -1.75], [.34, .74, 0], [.42, .92, 1.5], [.5, 1.12, 2.7]], .026, 6, 0xa98a62); p.box(.13, .03, .62, 0xa98a62, .29, .64, -1.95)
    for r, z in ((.17, .0), (.14, .035), (.10, .06)): p.tube([[-.38 + math.sin(i / 12 * TAU) * r, .655 + z, 1.15 + math.cos(i / 12 * TAU) * r] for i in range(13)], .022, 5, ROPE, cap=False)
    p.push(-.38, .64, -.95, k=.62); p.lathe([(0, 0), (.2, 0), (.28, .20), (.30, .30), (.26, .31), (.24, .1), (0, .08)], 12, [0x9a7a4c, 0xb0925f, 0x9a7a4c, 0xb0925f], flute=.012); p.pop()
@part('boatroof', seed=73, reach=.4, gutter=1)                              # a rush mat bent over hoops, amidships
def _(p):
    n = 9; R = lambda a, o=0: (math.sin(a) * (.80 + o), .86 + math.cos(a) * (.78 + o)); G = [[(*R(lerp(-1.62, 1.62, j / n)), lerp(.95, -.95, i / 5)) for j in range(n + 1)] for i in range(6)]; col = [0xb89a62 if (i + j) % 2 else 0xa98a56 for i in range(5) for j in range(n)]; G = [[(x * (1 + .02 * (i % 2)), y, z) for x, y, z in r] for i, r in enumerate(G)]; p.sheet(G, col, th=.03, ang=70)
    for z in (-.95, 0, .95): p.tube([[*R(lerp(-1.62, 1.62, j / 10), .025), z] for j in range(11)], .024, 5, 0x6b5341)
    for a in (-.9, 0, .9): x, y = R(a, .03); p.tube([[x, y, -1.0], [x, y, 1.0]], .018, 5, 0x6b5341)
# ------------------------------------------------------------------ Hull 212: a warship aground. A hundred metres of plates, some gone to rust, some mended with doors. -z is the bow
WAR = [(-50, .5, .2, 12.5, 3), (-40, 4.4, 1.6, 10.6, -1), (-26, 8, 5, 9, -2.4), (4, 9, 6.6, 8.6, -2.6), (30, 8.6, 6, 8.8, -2.4), (42, 6.6, 4, 9.6, -1.4)]
@part('warship', seed=75, reach=2.5, gutter=1, ao=.7)
def _(p):
    ST, RD, RU = [0x5d6670, 0x566069, 0x646e78, 0x5a646c], [0x6f4a40, 0x67443b, 0x774f44], [0x8a5540, 0x7d4c3a]; zs = [-50, -47.5, -45, -42.5] + [-40 + i * 4.1 for i in range(21)]; lin = lambda z: [float(np.interp(z, [r[0] for r in WAR], [r[k] for r in WAR])) for k in (1, 2, 3, 4)]; vs = [0, .14, .30, .46, .62, .80, 1]
    def P(z, v, o=0): t, b, h, l = lin(z); x = lerp(b, t, v) - (b * .42 * (1 - v / .30) ** 2 if v < .30 else 0) + .10 * math.sin(v * math.pi); return [x + o, lerp(l, h, v), z]
    r = p.r
    for s in (1, -1):
        for i in range(len(zs) - 1):
            for k in range(6):
                q = r.random(); c = (RD[int(q * 3)] if k > 3 else ST[int(q * 4)]) if r.random() > .10 else RU[int(q * 2)]; o = .07 if (i + k) % 2 else .0; o += r.random() * .02; z0, z1 = zs[i] + .03, zs[i + 1] - .03; V = [P(z0, vs[k], o), P(z1, vs[k], o), P(z1, vs[k + 1], o), P(z0, vs[k + 1], o)]; W = [P(z0 - .03, vs[k], -.06), P(z1 + .03, vs[k], -.06), P(z1 + .03, vs[k + 1], -.06), P(z0 - .03, vs[k + 1], -.06)]; V, W = [[(s * a, y, z) for a, y, z in Q] for Q in (V, W)]; F = [[0, 1, 2, 3], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]; p.add(V + W, [f[::-1] if s > 0 else f for f in F], [c] + [dim(c, .6)] * 4, 20, keep=True)
        for v, w in ((.62, .17), (1.0, .22), (.30, .13)): p.tube([[s * P(z, v, .06)[0], P(z, v)[1], z] for z in zs], w, 6, 0x3d3a3e if v < 1 else 0x4c545d, flat=.8)
        for i in range(17):                                                 # ports, with a brow over each and the rust that runs from it
            z = -33 + i * 4.3; v = .71; x, y, _z = P(z, v, .1); p.push(s * x, y, z, 0, s * math.pi / 2, 0); p.lathe([(.0, 0), (.32, 0), (.36, .06), (.46, .07), (.50, .02), (.50, -.1)][::1], 12, [0x23252b, 0x23252b, 0x8a8070, 0x8a8070, 0x6a6258], ang=40) if False else None; p.tube([[math.cos(t) * .42, math.sin(t) * .42, .05] for t in np.linspace(0, TAU, 13)], .08, 5, 0x8a7a64, cap=False); p.add([[0, 0, .04]] + [[math.cos(t) * .42, math.sin(t) * .42, .04] for t in np.linspace(0, TAU, 12, endpoint=False)], [[0, 1 + k, 1 + (k + 1) % 12] for k in range(12)], 0x23252b if i % 4 else 0xd9a860, 20, keep=True)
            if i % 3 == 1: L = .8 + r.random() * 1.3; p.add([[-.16, -.45, .05], [.16, -.45, .05], [.05, -.45 - L, .10], [-.05, -.45 - L, .10]], [[0, 3, 2, 1]], RU[1], 20, keep=True)
            p.pop()
        x, y, z = P(-43.6, .80, .1); p.push(s * x, y, z, 0, s * 1.15); p.tube([[math.cos(t) * .62, math.sin(t) * .62, .06] for t in np.linspace(0, TAU, 13)], .15, 6, 0x3d3a3e, cap=False); p.tube([[0, 0, .1], [0, -.9, .42], [0, -3.3, .40]], .15, 7, 0x4a4a4e); p.tube([[-1.15, -2.3, .42], [-.8, -3.1, .46], [0, -3.5, .5], [.8, -3.1, .46], [1.15, -2.3, .42]], [.05, .16, .21, .16, .05], 7, 0x4a4a4e); p.beam([-.75, -.75, .42], [.75, -.75, .42], .17, 0x4a4a4e); p.pop()
        for i, z in enumerate((-19, -3, 17, 35)): a, b = P(z, .34, .14), P(z + 2.6, .56, .14); [p.add([[s * P(z + k * .66, .33, .12)[0], P(z, .33)[1], z + k * .66], [s * P(z + k * .66 + .6, .33, .12)[0], P(z, .33)[1], z + k * .66 + .6], [s * P(z + k * .66 + .6, .57, .12)[0], P(z, .57)[1] + .1 * (k % 2), z + k * .66 + .6], [s * P(z + k * .66, .57, .12)[0], P(z, .57)[1] + .1 * (k % 2), z + k * .66]], [[3, 2, 1, 0] if s > 0 else [0, 1, 2, 3]], BOARDS[(k + i) % 4], 20, keep=True) for k in range(4)]
    p.tube([[0, 13.1, -50.9], [0, 9, -50.1], [0, 4, -49.4], [0, 1.2, -46.6], [0, -1.6, -40]], [.42, .40, .38, .36, .34], 8, 0x3d3a3e)
    zz = 42 + .02; L = [P(42, v) for v in vs]; V = [(-x, y, zz) for x, y, z in L[::-1]] + [(x, y, zz) for x, y, z in L]; m = len(vs)
    for k in range(m - 1): (x0, y0, _), (x1, y1, _) = L[k], L[k + 1]; [p.add([[lerp(-x0, x0, j / 4) + .03, y0 + .02, 42 + (.07 if (j + k) % 2 else .01)], [lerp(-x0, x0, (j + 1) / 4) - .03, y0 + .02, 42 + (.07 if (j + k) % 2 else .01)], [lerp(-x1, x1, (j + 1) / 4) - .03, y1 - .02, 42 + (.07 if (j + k) % 2 else .01)], [lerp(-x1, x1, j / 4) + .03, y1 - .02, 42 + (.07 if (j + k) % 2 else .01)]], [[0, 1, 2, 3]], RD[(j + k) % 3] if k > 3 else ST[(j * 3 + k) % 4], 20, keep=True) for j in range(4)]
    p.add([[-v[0] if i < m else v[0], v[1], 41.95] for i, v in enumerate(L[::-1] + L)], [list(range(m, 2 * m)) + list(range(0, m))], 0x3a3438, 20, keep=True); p.tube([[-L[-1][0], L[-1][1], 42]] + [[-x, y, 42] for x, y, z in L[::-1][1:]] + [[x, y, 42] for x, y, z in L], .2, 6, 0x3d3a3e)
    p.slab([(0, -2.2), (2.8, -2.2), (3.1, -.6), (2.4, 1.6), (.5, 3.0), (0, 3.0)], .42, 0x6a4a3e, 0, .2, 42.2, ry=-math.pi / 2, bev=.08)
    for s in (-1, 1):
        p.push(s * 2.9, .5, 42.0); p.cyl(.34, .30, 1.7, 10, 0x4a4a4e, 0, 0, 0, rx=math.pi / 2, bev=.05); p.push(0, 0, 1.55); p.blob(.5, 0xa8854a, 0, 0, 0, sz=1.3, det=2, lump=0)
        for i in range(3): a = i / 3 * TAU + .4 + s; c, q = math.cos(a), math.sin(a); G = [[[c * r_ - q * w * (1 - abs(r_ - 1) * .35), q * r_ + c * w * (1 - abs(r_ - 1) * .35), w * .75] for w in (-.42, 0, .42)] for r_ in (.35, .9, 1.45, 1.8)]; p.sheet(G, 0xa8854a, th=.09)
        p.pop(); p.pop()
    for i in range(len(zs) - 1): (x0, y0, z0), (x1, y1, z1) = P(zs[i], 1), P(zs[i + 1], 1); p.add([[-x0, y0 - .04, z0], [-x1, y1 - .04, z1], [x1, y1 - .04, z1], [x0, y0 - .04, z0]], [[0, 1, 2, 3]], [WOOD, 0x7c614a, 0x957559][i % 3], 20, keep=True); (x0, y0, z0), (x1, y1, z1) = P(zs[i], 0), P(zs[i + 1], 0); p.add([[-x0, y0, z0], [-x1, y1, z1], [x1, y1, z1], [x0, y0, z0]], [[3, 2, 1, 0]], ST[i % 4], 20, keep=True)
