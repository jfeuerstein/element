"""The house on the deck of Hull 212, and its two funnels. The hull is a warship; those who trade on it have hung doors, shutters and washing on it. y 0 is the deck, -z the bow (places.ts sets it down at 8.92)."""
from kit import *
ST, RU, EDGE, RIM, DARKP = [0xa09c90, 0x969388, 0xaaa599, 0x8f8d84], [0x86554a, 0x8f6158], 0x625c54, 0x8a7f6c, 0x26272b                  # the house was painted pale once, and has been looked after now and then
SHUT = [0x7a5a44, 0x86664c, 0x6d5040]
def wall(p, a, b, y0, h, lean, nx, ny, holes=(), rust=.09, band=None):
    """A plated wall from a to b (x, z), seen from its right-hand side as one goes; leaning in by `lean` over its height. holes: (from, to, low, high) along and up it, left open for what is set in."""
    a, b = np.array(a, float), np.array(b, float); d = b - a; L = np.linalg.norm(d); d /= L; n = np.array([-d[1], d[0]]); xs = sorted({0, L, *[L * i / nx for i in range(1, nx)]}); ys = sorted({0, h, *[h * i / ny for i in range(1, ny)]})
    P = lambda u, v, o: [*(lambda q: (q[0], y0 + v, q[1]))(a + d * (u + lean * v / h * (1 - 2 * u / L)) + n * (o - lean * v / h))]
    for i in range(len(xs) - 1):
        for k in range(len(ys) - 1):
            o = (.045 if (i + k) % 2 else .012) + p.r.random() * .012; c = RU[int(p.r.random() * 2)] if p.r.random() < rust else ST[int(p.r.random() * 4)]
            if band and ys[k] < band[0]: c = dim(band[1], 1 + p.j(.05))
            u0, u1, v0, v1 = xs[i] + .012, xs[i + 1] - .012, ys[k] + .010, ys[k + 1] - .010; cells = [(u0, u1, v0, v1)]
            for e in holes:                                                 # a plate with a hole in it is cut into the plates round the hole
                nxt = []
                for (r0, r1, s0, s1) in cells:
                    if e[1] <= r0 or e[0] >= r1 or e[3] <= s0 or e[2] >= s1: nxt.append((r0, r1, s0, s1)); continue
                    x0, x1 = max(r0, e[0]), min(r1, e[1]); nxt += [q for q in ((r0, x0, s0, s1), (x1, r1, s0, s1), (x0, x1, s0, max(s0, e[2])), (x0, x1, min(s1, e[3]), s1)) if q[1] - q[0] > .01 and q[3] - q[2] > .01]
                cells = nxt
            for (r0, r1, s0, s1) in cells: V = [P(r0, s0, o), P(r1, s0, o), P(r1, s1, o), P(r0, s1, o), P(r0, s0, -.05), P(r1, s0, -.05), P(r1, s1, -.05), P(r0, s1, -.05)]; p.add(V, [[0, 1, 2, 3], [4, 5, 1, 0], [5, 6, 2, 1], [6, 7, 3, 2], [7, 4, 0, 3]], [c] + [dim(c, .62)] * 4, 20, keep=True)
            if not holes or all(e[1] < u0 or e[0] > u1 or e[3] < v0 or e[2] > v1 for e in holes):
                for w in np.arange(u0 + .12, u1 - .05, .42): q = P(w, v0 + .07, o + .004); q2 = P(w + .055, v0 + .125, o + .004); q1, q3 = P(w + .055, v0 + .07, o + .004), P(w, v0 + .125, o + .004); p.add([q, q1, q2, q3], [[0, 1, 2, 3]], dim(c, .70), 20, keep=True)                # rivets, a row along the foot of every plate
    p.add([P(0, 0, -.06), P(L, 0, -.06), P(L, h, -.06), P(0, h, -.06)], [[0, 1, 2, 3]], 0x413c38, 20, keep=True); return P
def frame(P, u, v, w, h, o=.06, t=.07, col=RIM):                            # corners of a window or door in the wall
    return [P(u - w / 2, v, o), P(u + w / 2, v, o), P(u + w / 2, v + h, o), P(u - w / 2, v + h, o)]
def window(p, P, u, v, w=.62, h=.62, lit=False, shut=None, brow=True):
    c = [np.array(q) for q in frame(P, u, v, w, h, .07)]; R = [(c[0] * (1 - a) + c[1] * a) * (1 - b) + (c[3] * (1 - a) + c[2] * a) * b for a, b in ((.16, 0), (.84, 0), (1, .16), (1, .84), (.84, 1), (.16, 1), (0, .84), (0, .16), (.16, 0))]
    p.tube(R, .05, 6, RIM, cap=False); m = [np.array(q) for q in frame(P, u, v, w, h, -.03)]; p.add(m, [[0, 1, 2, 3]], 0xd9a860 if lit else DARKP, 20, keep=True)
    e = [np.array(q) for q in frame(P, u, v, w, h, .0)]; p.tube([(e[0] + e[1]) / 2, (e[3] + e[2]) / 2], .02, 4, RIM); p.tube([(e[0] + e[3]) / 2, (e[1] + e[2]) / 2], .02, 4, RIM)
    if brow: a, b = np.array(P(u - w * .62, v + h + .07, .05)), np.array(P(u + w * .62, v + h + .07, .05)); a1, b1 = np.array(P(u - w * .66, v + h + .02, .19)), np.array(P(u + w * .66, v + h + .02, .19)); p.sheet([[a, b], [a1, b1]], EDGE, th=.03)
    if shut is not None:
        for s in shut: q0, q1 = P(u + s * (w / 2 + .05), v - .03, .085), P(u + s * (w / 2 + .05 + w * .52), v - .03, .10); t0, t1 = P(u + s * (w / 2 + .05), v + h + .03, .085), P(u + s * (w / 2 + .05 + w * .52), v + h + .03, .10); p.sheet([[q1, q0], [t1, t0]] if s < 0 else [[q0, q1], [t0, t1]], SHUT[int(p.r.random() * 3)], th=.03)
def door(p, P, u, w, h, y=.12, wood=False):
    if wood:                                                                # two leaves of planks hung where the ship had a hatch, a beam over them
        for i in range(8): q = lambda a, v, o: P(u - w / 2 + a * w / 8, y + v, o); o = .03 + p.r.random() * .02; p.add([q(i + .06, 0, o), q(i + .94, 0, o), q(i + .94, h, o), q(i + .06, h, o), q(i + .06, 0, -.03), q(i + .94, 0, -.03), q(i + .94, h, -.03), q(i + .06, h, -.03)], [[0, 1, 2, 3], [4, 5, 1, 0], [5, 6, 2, 1], [6, 7, 3, 2], [7, 4, 0, 3]], [BOARDS[i * 3 % 4]] + [dim(BOARDS[0], .6)] * 4, 20)
        for v in (.35, h - .4):
            for s in (-1, 1): p.beam(P(u + s * .05, y + v, .075), P(u + s * w * .47, y + v, .075), .10, DARK, .04, bev=.01)
        for s in (-1, 1): p.beam(P(u + s * (w / 2 + .07), y - .1, .05), P(u + s * (w / 2 + .07), y + h + .1, .05), .14, DARK, .14); p.tube([np.array(P(u + s * .13 + math.cos(t) * .055, y + h * .48 + math.sin(t) * .055, .085)) for t in np.linspace(0, TAU, 9)], .013, 5, IRON, cap=False)
        p.beam(P(u - w / 2 - .28, y + h + .13, .08), P(u + w / 2 + .28, y + h + .13, .08), .20, DARK, .18)
    else:
        c = [np.array(q) for q in frame(P, u, y, w, h, .05)]; R = [(c[0] * (1 - a) + c[1] * a) * (1 - b) + (c[3] * (1 - a) + c[2] * a) * b for a, b in ((.22, 0), (.78, 0), (1, .08), (1, .92), (.78, 1), (.22, 1), (0, .92), (0, .08), (.22, 0))]; p.tube(R, .055, 6, EDGE, cap=False); q = [r + (np.array(P(u, y, .04)) - np.array(P(u, y, .05))) * 2 for r in R[:-1]]; p.add(q, [list(range(8))], 0x7f7d76, 20, keep=True)
        m = np.array(P(u, y + h * .52, .13)); X = np.array(P(u + 1, y, 0)) - np.array(P(u, y, 0)); X /= np.linalg.norm(X); Y = np.array([0, 1, 0]); p.tube([m + X * math.cos(t) * .17 + Y * math.sin(t) * .17 for t in np.linspace(0, TAU, 13)], .02, 6, RIM, cap=False)
        for t in range(4): p.tube([m, m + X * math.cos(t * TAU / 4 + .4) * .17 + Y * math.sin(t * TAU / 4 + .4) * .17], .014, 5, RIM)
        p.tube([m, np.array(P(u, y + h * .52, .02))], .03, 6, RIM)
        for v in (.25, .78): p.beam(P(u - w * .5, y + h * v, .06), P(u - w * .22, y + h * v, .06), .06, EDGE, .03, bev=.008)
def roof(p, w, d, y, z, over=.22, boards=True):                             # the plate that closes a storey, its edge turned down, and boards where people walk
    p.box(w + over * 2, .10, d + over * 2, EDGE, 0, y - .10, z, bev=.03); p.box(w + over * 2 - .1, .10, d + over * 2 - .1, dim(EDGE, .8), 0, y - .19, z, bev=.01)
    if boards:
        n = round((w + over * 2 - .3) / .42); W = (w + over * 2 - .3) / n
        for i in range(n):
            L = d + over * 2 - .3; cut = sorted([0, L] + [L * (q + p.r.random() * .5) / 3 for q in (1, 2)][: 2 if L > 6 else 1 if L > 4 else 0]); x = -W * n / 2 + W * (i + .5)
            for a, b in zip(cut, cut[1:]): p.box(W - .014, .022, b - a - .014, [0x8d765c, 0x79644b, 0xa08762, 0x68553f, 0x867050][int(p.r.random() * 5)], x, y - .002, z - L / 2 + (a + b) / 2, bev=.006)
def rail(p, P, h=.98, every=1.25, col=0x4c545d):
    """A rail along the points P (x, y, z): posts with a ball, two bars."""
    P = np.array(P, float)
    for k in (.52, 1): p.tube(P + [0, h * k, 0], .028 if k == 1 else .018, 6, col)
    for a, b in zip(P, P[1:]):
        n = max(1, round(np.linalg.norm(b - a) / every))
        for i in range(n + 1): q = lerp(a, b, i / n); p.tube([q, q + [0, h, 0]], .024, 6, col); p.blob(.042, RIM, *(q + [0, h + .01, 0]), det=1, lump=0)
def cowl(p, x, y, z, ry, r=.36, h=1.5, col=0x87837a):                       # a ship's ventilator: a pipe that bends and opens
    p.push(x, y, z, 0, ry); p.lathe([(r * 1.25, 0), (r * 1.25, .08), (r, .10), (r, h * .55)], 14, col, ang=40); p.tube([[0, h * .5, 0], [0, h * .72, .02], [0, h * .92, .16], [0, h, .44], [0, h, .60]], [r, r, r * 1.06, r * 1.3, r * 1.62], 14, col, cap=False)
    p.push(0, h, .60, math.pi / 2); p.lathe([(r * 1.62, 0), (r * 1.70, .03), (r * 1.62, .06), (r * 1.45, .02), (r * .9, -.22), (0, -.24)], 14, [RIM, RIM, 0x8a5a46, 0x3a2a2a, 0x1f1d22], ang=45); p.pop(); p.pop()
def ringbuoy(p, P, u, v, r=.30):
    m = np.array(P(u, v, .13)); X = np.array(P(u + 1, v, 0)) - np.array(P(u, v, 0)); X /= np.linalg.norm(X); Y = np.array([0, 1, 0])
    for q in range(8): T_ = np.linspace(q / 8 * TAU, (q + 1) / 8 * TAU, 4); p.tube([m + X * math.cos(t) * r + Y * math.sin(t) * r for t in T_], .075, 8, 0xe2d6bd if q % 2 else 0xa8604a, cap=False)
    p.tube([m + X * math.cos(t) * r * 1.3 + Y * math.sin(t) * r * 1.3 for t in np.linspace(-.3, math.pi + .3, 9)], .012, 4, ROPE)
@part('bridgehouse', seed=121, reach=.7, gutter=.9, ao=.8, ground=True)
def _(p):
    # the long house: 10 by 20, four high, its walls leaning in a little. Walls go round so that their right-hand side is outside
    H, l = 4.0, .28; band = (1.05, 0x7a4f47)
    fr = [(1.08, 1.82, 1.41, 2.09), (3.76, 6.24, .0, 2.90), (8.18, 8.92, 1.41, 2.09)]
    P = wall(p, (5, 2), (-5, 2), 0, H, l, 5, 3, fr, band=band); door(p, P, 5, 2.2, 2.55, wood=True); [window(p, P, u, 1.45, .66, .60, lit=True, shut=(-1, 1)) for u in (1.45, 8.55)]
    for k, s in ((0, 1), (1, -1)):
        A, B = ((-5, 2), (-5, 22)) if s < 0 else ((5, 22), (5, 2)); us = [2.2, 5.6, 9.2, 12.8, 16.6] if s < 0 else [2.6, 6.2, 9.8, 13.2, 17.4]; dr = 7.4 if s < 0 else 15.3; hs = [(u - .37, u + .37, 1.41, 2.09) for u in us] + [(dr - .47, dr + .47, .08, 2.16)]
        Q = wall(p, A, B, 0, H, l, 9, 3, hs, band=band); [window(p, Q, u, 1.45, .66, .60, lit=i % 2 == k, shut=((-1, 1) if i % 3 == 1 else (1,) if i % 3 == 2 else None)) for i, u in enumerate(us)]; door(p, Q, dr, .86, 2.0); ringbuoy(p, Q, us[3] + 1.75, 1.75)
        p.tube([Q(.8, .1, .13), Q(.8, 2.9, .13), Q(1.1, 3.25, .13), Q(12.0, 3.25, .13), Q(12.3, 3.5, .13), Q(12.3, 4.0, .13)], .06, 7, RIM); [p.box(.16, .16, .16, EDGE, *(np.array(Q(u, 3.17, .10))), bev=.02) for u in (3, 6, 9)]
        q = np.array(Q(19.0, 1.6, .12)); p.tube([q, np.array(Q(19.0, 1.6, .02))], .03, 6, IRON)                                                   # a coil of rope on its hook
        for i in range(4): p.tube([np.array(Q(19.0 + math.sin(t) * (.20 + i * .012), 1.42 + math.cos(t) * (.27 + i * .015), .07 + i * .035)) for t in np.linspace(0, TAU, 13)], .026, 5, ROPE, cap=False)
    P = wall(p, (-5, 22), (5, 22), 0, H, l, 5, 3, [(2.08, 2.82, 1.41, 2.09)], band=band); window(p, P, 2.45, 1.45, .66, .60)
    for x, z, a, b in ((-5, 2, 1, 1), (5, 2, -1, 1), (-5, 22, 1, -1), (5, 22, -1, -1)): p.beam([x, 0, z], [x + a * l, H - .15, z + b * l], .15, EDGE)
    p.box(9.8, .14, 19.8, 0x45423e, 0, 0, 12, bev=0); roof(p, 10 - 2 * l, 20 - 2 * l, H, 12)
    # a cloth over the door, on two poles: patched sailcloth
    G = [[(x, 3.52 - .20 * j - .10 * math.sin(math.pi * j / 4) - .05 * abs(math.sin((x + 2.1) * 1.5)) * j / 4, 2 - .30 - j * .62) for x in np.linspace(2.1, -2.1, 9)] for j in range(5)]; p.sheet(G, [0xcdbd9c if (i // 2) % 2 else 0xb0a184 for j in range(4) for i in range(8)], th=.03, ang=70); p.ch[-1][5] = True
    for s in (-1, 1): p.tube([[s * 2.0, 0, -.72], [s * 2.02, 2.70, -.75]], .045, 7, DARK); p.tube([[s * 2.0, 2.62, -.75], [s * 2.6, 0, -1.6]], .012, 4, ROPE)
    p.tube([[-2.15, 2.66, -.77], [2.15, 2.66, -.77]], .035, 6, DARK)
    # second storey: 7 by 10
    y, H2, l2 = H, 3.6, .28; P = wall(p, (3.5, 5), (-3.5, 5), y, H2, l2, 5, 3, [(u - .44, u + .44, 1.56, 2.30) for u in (1.2, 3.5, 5.8)]); [window(p, P, u, 1.6, .80, .66, lit=u == 3.5) for u in (1.2, 3.5, 5.8)]
    for s in (-1, 1): A, B = ((-3.5, 5), (-3.5, 15)) if s < 0 else ((3.5, 15), (3.5, 5)); us = [8.4] if s < 0 else [2.0, 7.8]; dr = None if s < 0 else 4.9; Q = wall(p, A, B, y, H2, l2, 6, 3, [(u - .37, u + .37, 1.51, 2.19) for u in us] + ([(dr - .47, dr + .47, .08, 2.16)] if dr else [])); [window(p, Q, u, 1.55, .66, .60, shut=(1,)) for u in us]; door(p, Q, dr, .86, 2.0) if dr else None
    P = wall(p, (-3.5, 15), (3.5, 15), y, H2, l2, 4, 3, [(2.08, 2.82, 1.51, 2.19)]); window(p, P, 2.45, 1.55, .66, .60)
    for x, z, a, b in ((-3.5, 5, 1, 1), (3.5, 5, -1, 1), (-3.5, 15, 1, -1), (3.5, 15, -1, -1)): p.beam([x, y, z], [x + a * l2, y + H2 - .15, z + b * l2], .13, EDGE)
    roof(p, 7 - 2 * l2, 10 - 2 * l2, y + H2, 10)
    # the bridge: a band of windows round three sides under a brow
    y3, H3, l3 = H + H2, 3.0, .12; bandw = lambda L: [(L * (i + .5) / 4 - .47, L * (i + .5) / 4 + .47, 1.38, 2.22) for i in range(4)]; fw = lambda Q, L, lit: [window(p, Q, L * (i + .5) / 4, 1.42, .86, .76, lit=lit == i, brow=False) for i in range(4)]
    P = wall(p, (2.5, 6.5), (-2.5, 6.5), y3, H3, l3, 4, 3, bandw(5), rust=.04); fw(P, 5, 1)
    for s in (-1, 1): A, B = ((-2.5, 6.5), (-2.5, 11.5)) if s < 0 else ((2.5, 11.5), (2.5, 6.5)); Q = wall(p, A, B, y3, H3, l3, 4, 3, bandw(5), rust=.04); fw(Q, 5, 9)
    P = wall(p, (-2.5, 11.5), (2.5, 11.5), y3, H3, l3, 3, 3, [(2.03, 2.97, .08, 2.16)], rust=.04); door(p, P, 2.5, .86, 2.0)
    for x, z, a, b in ((-2.5, 6.5, 1, 1), (2.5, 6.5, -1, 1), (-2.5, 11.5, 1, -1), (2.5, 11.5, -1, -1)): p.beam([x, y3, z], [x + a * l3, y3 + H3 - .1, z + b * l3], .12, EDGE)
    p.box(5.6, .12, 5.6, EDGE, 0, y3 + H3 - .02, 8.9, bev=.04); p.box(6.1, .07, 1.3, dim(EDGE, .9), 0, y3 + H3 - .10, 6.25, bev=.02); p.box(4.2, .10, 4.2, 0x7b766c, 0, y3 + H3 + .09, 9.0, bev=.03)
    # rails, open where the stairs come up
    r = lambda P: rail(p, P); a, b, c, d = -4.84, 4.84, 2.16, 21.84
    r([(b, H, 12.0), (b, H, c), (a, H, c), (a, H, d), (b, H, d), (b, H, 14.4)]); a, b, c, d = -3.34, 3.34, 5.16, 14.84; r([(a, H + H2, 11.2), (a, H + H2, c), (b, H + H2, c), (b, H + H2, d), (a, H + H2, d), (a, H + H2, 13.0)])
    # what stands on the roofs
    cowl(p, -3.9, H, 3.2, math.pi); cowl(p, 3.9, H, 3.2, math.pi); cowl(p, -3.9, H, 20.4, 0, .30, 1.3); cowl(p, 2.7, H + H2, 13.9, .5, .24, 1.1); p.box(1.5, .62, .9, SHUT[1], -2.4, H + H2, 13.6, bev=.03); p.box(1.6, .06, 1.0, SHUT[0], -2.4, H + H2 + .62, 13.6, bev=.02)
    for s in (-1, 1): p.tube([[s * 2.9, y3 + .5, 6.3], [s * 2.9, y3 + 1.0, 6.3]], .03, 6, EDGE); p.tube([[s * 2.42, y3 + 1.0, 6.4], [s * 2.95, y3 + 1.0, 6.25]], .03, 6, EDGE); p.push(s * 2.95, y3 + 1.02, 6.2, -math.pi / 2); p.lathe([(.16, -.14), (.20, -.02), (.20, .10), (.17, .12), (.15, .06), (0, .05)], 12, [RIM, RIM, 0x8a7f6c, 0x3a3a40, 0xe9dcc0], ang=40); p.pop()             # a lamp at each corner of the bridge
@part('funnel', seed=122, reach=.8, gutter=1, ground=True)                  # seven high, its middle leaning is done where it is set down
def _(p):
    R0, R1, H = 1.9, 1.7, 7.0; r = lambda y: lerp(R0, R1, y / H); n = 28
    p.lathe([(r(0) + .16, 0), (r(0) + .16, .16), (r(0) + .02, .22)], n, EDGE, ang=30)
    p.lathe([(r(.1) - .05, .1), (r(6.9) - .05, 6.9)], n, 0x3a2f2d, ang=30); p.ch[-1][5] = True                # what is behind the seams
    for k, (y0, y1, c) in enumerate(((.2, 1.75, 0x7d483c), (1.78, 3.4, 0x864e42), (3.43, 5.05, 0x7a463b), (5.08, 6.2, 0xb8614a), (6.23, 7.0, 0x33343a))): o = .03 if k % 2 else 0; p.lathe([(r(y0) + o - .03, y0), (r(y0) + o, y0 + .02), (r(y1) + o, y1 - .02), (r(y1) + o - .03, y1)], n, c, ang=30)
    p.lathe([(R1 + .02, 6.90), (R1 + .16, 6.94), (R1 + .18, 7.04), (R1 + .10, 7.12), (R1 - .06, 7.10), (R1 - .12, 6.8), (R1 - .3, 5.9), (0, 5.85)], n, [EDGE, EDGE, 0x5d656e, 0x5d656e, 0x2b2a30, 0x1c1b20, 0x151418], ang=40)
    for k in range(3):                                                      # upright seams with their rivets
        a = k / 3 * TAU + .7
        for s in (0,): p.beam([math.sin(a) * (r(.3) + .02), .3, math.cos(a) * (r(.3) + .02)], [math.sin(a) * (r(5) + .02), 5.0, math.cos(a) * (r(5) + .02)], .12, 0x6b3f36, .05, roll=0, bev=.01)
    for s in (-1, 1): p.tube([[s * .42, 0, -(r(0) + .34)], [s * .42, 6.3, -(r(6.3) + .26)], [s * .42, 7.4, -(r(7) + .22)]], .13, 9, 0x5a646c); p.lathe([(.13, 0), (.18, .02), (.18, .12), (.10, .13), (.09, 0), (0, 0)], 10, [RIM, RIM, RIM, 0x222227, 0x222227], s * .42, 7.36, -(r(7) + .22), ang=40); [p.box(.40, .09, .34, EDGE, s * .42, y, -(r(y) + .22), bev=.015) for y in (1.7, 3.4, 5.05)]
    for i in range(17): y = .45 + i * .36; p.tube([[-.22, y, r(y) + .15], [.22, y, r(y) + .15]], .018, 5, RIM)
    for s in (-1, 1): p.tube([[s * .24, .1, r(0) + .16], [s * .24, 6.4, r(6.4) + .16]], .024, 5, EDGE)
    for k in range(4): a = k / 4 * TAU + .8; p.lathe([(.05, 0), (.05, .1)], 6, RIM, math.sin(a) * (r(5.6) + .06), 5.6, math.cos(a) * (r(5.6) + .06))
    for a in (1.2, -1.9): L = 1.4; p.add([[math.sin(a + q) * (r(y) + .035), y, math.cos(a + q) * (r(y) + .035)] for q, y in ((-.05, 6.2), (.05, 6.2), (.02, 6.2 - L), (-.02, 6.2 - L))], [[0, 3, 2, 1], [0, 1, 2, 3]], 0x4a3a36, 20, keep=True)
def rosette(p, x, y, z, r, n, cols, up=.25, cup=.35, w=.62, ruff=.06):
    """A plant of broad leaves round one heart, the inner ones upright, the outer ones lying open."""
    p.push(x, y, z, 0, p.r.random() * TAU)
    for i in range(n):
        k = (i + .5) / n; L = r * lerp(.55, 1.05, k) * (1 + p.j(.10)); el = lerp(1.35, up, k ** .8) + p.j(.08); c = cols[int(p.r.random() * len(cols))]; G = []
        for q in (0, .35, .72, 1):
            e = el - .75 * q * q * k; W = L * w * (.30, 1.0, .98, .42)[int(round(q * 3))]; s, h = math.cos(e) * L * q, math.sin(e) * L * q; G.append([(o * W / 2, h + abs(o) * cup * W * .5 + (ruff * L * (1 if (o > 0) == (i % 2 > 0) else -.4) if abs(o) == 1 else 0), s - abs(o) * .02 * L) for o in (-1, 0, 1)])
        p.push(0, 0, 0, 0, i * 2.39996); p.sheet(G, [dim(c, lerp(1.10, .86, k) * (1.06 if j % 2 else 1)) for g in range(3) for j in range(2)], ang=50); p.pop()
    p.pop()
@part('gunbed', seed=123, reach=.45, gutter=.9, ao=.75, ground=True)       # a gun of the old ship, opened, filled with earth and planted. Beans have found the barrel. It is two across and points to -z, a little to the right
def _(p):
    n = 32; R = [0x8a5548, 0x835043, 0x915a4c]; A, B = np.array([0, .92, -1.0]), np.array([.5, 2.6, -5.2]); D = (B - A) / np.linalg.norm(B - A)
    p.lathe([(2.10, 0), (2.10, .10), (2.02, .15), (1.96, .17)], n, EDGE, ang=30)
    for i in range(8):                                                      # eight plates, each a little proud of the last
        a0, a1 = i / 8 * TAU + .008, (i + 1) / 8 * TAU - .008; o = .025 if i % 2 else 0; p.lathe([(1.95 + o, .16), (1.86 + o, 1.06)], 5, R[i % 3], a0=a0, arc=a1 - a0, ang=30); p.ch[-1][5] = True
        for a in np.linspace(a0 + .09, a1 - .09, 4):
            for y in (.27, .97): r = lerp(1.95, 1.86, (y - .16) / .9) + o; p.push(math.sin(a) * r, y, math.cos(a) * r, 0, a); p.blob(.028, dim(R[i % 3], .8), 0, 0, 0, sz=.6, det=1, lump=0); p.pop()
    p.lathe([(1.90, .17), (1.80, 1.06)], n, 0x3a302b, ang=30); p.ch[-1][5] = True
    p.lathe([(1.84, 1.04), (1.96, 1.06), (1.97, 1.20), (1.80, 1.22), (1.76, 1.10), (1.45, 1.17), (.9, 1.22), (0, 1.25)], n, [RIM, RIM, RIM, 0x6a5d53, 0x5b5048, 0x544a42, 0x625750], ang=38, wob=.008)
    p.push(0, 0, 0); p.box(.86, .72, .5, dim(R[0], .92), 0, .52, -1.86, bev=.05, rx=.25); p.pop()                                                                    # the shield the barrel comes through
    at = lambda t: A + D * t; L = np.linalg.norm(B - A); p.tube([at(0), at(1.7), at(1.72), at(L * .62), at(L * .63), at(L - .22), at(L - .20), at(L)], [.27, .25, .215, .20, .175, .155, .20, .20], 14, 0x4b5057); p.tube([at(L - .02), at(L + .004)], [.13, .13], 12, 0x1c1c20)
    G1, G2, G3 = (0x6f9455, 0x64884d, 0x7ba05f), (0x8fae66, 0x9ab671, 0x84a35c), (0x5c7f55, 0x527550, 0x688a5e)
    for i in range(9): a = i / 9 * TAU + .35; r = 1.36 + p.j(.05); rosette(p, math.sin(a) * r, 1.17, math.cos(a) * r, .50 + p.j(.05), 11, G1 if i % 2 else G3)
    for i in range(5): a = i / 5 * TAU + .63; rosette(p, math.sin(a) * .72, 1.22, math.cos(a) * .72, .44 + p.j(.04), 10, G2, up=.35)
    rosette(p, .0, 1.24, .02, .58, 10, (0x7f9a58, 0x8a4f56, 0x74904f), up=.75, cup=.2, w=.42)
    BR = ([0, 1.7, 1.72, L * .62, L * .63, L], [.27, .25, .215, .20, .175, .155]); u = np.cross(D, [0, 1, 0]); u /= np.linalg.norm(u); v = np.cross(u, D); H = lambda t, o=0: at(t) + (u * math.cos(t * 3.1) + v * math.sin(t * 3.1)) * (np.interp(t, BR[0], BR[1]) + .012 + o)                      # the beans: a stem wound round the barrel, leaves in threes, red flowers, pods
    p.tube([[.18, 1.20, -1.15], [.26, 1.28, -1.3]] + [H(t) for t in np.linspace(.55, L * .84, 60)], .014, 5, 0x6d8a4c, cap=False)
    for i, t in enumerate(np.arange(.65, L * .84, .145)):
        q = H(t, .02); o = q - at(t); o /= np.linalg.norm(o); f = o + np.array([0, .35, 0]) + D * p.j(.5); f /= np.linalg.norm(f); s = np.cross(f, [0, 1, 0]); s /= max(np.linalg.norm(s), 1e-6); w = np.cross(s, f); r = .15 + p.j(.03)
        for d in (-1, 0, 1): e = f + s * d * .95; e /= np.linalg.norm(e); b = np.cross(e, w); b /= np.linalg.norm(b); m = q + f * .03; p.sheet([[m - b * .01, m, m + b * .01], [m + e * r * .45 - b * r * .42 + w * .02, m + e * r * .5, m + e * r * .45 + b * r * .42 + w * .02], [m + e * r - b * r * .10 - w * .03, m + e * r * 1.08 - w * .04, m + e * r + b * r * .10 - w * .03]], [dim(c_, 1 + p.j(.06)) for c_ in (G1 if i % 3 else G2)[:1] * 4], ang=50)
        if i % 3 == 1: m = q + f * .11 + np.array([0, .04, 0]); p.tube([q - f * .02, q + f * .07 + [0, .01, 0], m], .007, 5, 0x6d8a4c); [p.blob(.032, 0xc8604a if k else 0xd98a6a, *(m + s * (k - 1) * .045 + np.array([0, .03 * (k % 2), 0])), sy=.8, det=1) for k in range(3)]
        if i % 4 == 3: m = q - np.array([0, .04, 0]) + o * .05; p.tube([m, m + [.01, -.10, 0], m + [.02, -.21, .01]], [.008, .015, .006], 5, 0x8aa35a)
@part('netting', seed=124, reach=.8, gutter=1)                              # sailcloth and nets hung over the side of the ship so that nobody sees her: x along, 7.9; it falls from y 8, z 0 to y 0, z 2.5. Two colours are given
def _(p):
    W, H, D, m, n = 7.9, 8.0, 2.5, 12, 16; T0 = lambda k: ('T0', round(k, 2)); T1 = lambda k: ('T1', round(k, 2)); ph = [p.r.random() * 6 for _ in range(4)]
    def at(u, t):                                                           # hung from the rail at four ropes, sagging between them, drawn to pegs at the foot
        s = abs(math.sin(math.pi * u * 3)); x = u * W + .10 * math.sin(t * 5 + ph[0]) * math.sin(math.pi * u); y = H * (1 - t) - .30 * s * (1 - t) ** 2 + .28 * s * t ** 3; z = D * t ** 1.12 - .34 * s * math.sin(math.pi * min(1, t * 1.05)) + .07 * math.sin(u * 23 + t * 3 + ph[1]) * t; return (x, y, z)
    G = [[at(j / n, i / m) for j in range(n + 1)] for i in range(m + 1)]; own = {}
    def col(i, j):                                                          # sewn together from whatever there was
        k = (i // 3, (j + (i // 3) * 2) // 4); q = own.setdefault(k, (p.r.random() < .38, .88 + p.r.random() * .24)); return (T1 if q[0] else T0)(q[1])
    p.sheet([r[::-1] for r in G][::-1] if False else G, [col(i, j) for i in range(m) for j in range(n)], th=.035, ang=60); p.ch[-1][5] = True
    for k in range(4): u = k / 3; p.tube([np.array(at(u, t)) + [0, .02, .05] for t in np.linspace(0, 1, 9)], .03, 6, ROPE); a = np.array(at(u, 1)); p.tube([a, a + [0, -.28, .45]], .02, 5, ROPE); p.beam(a + [0, -.7, .40], a + [0, -.05, .56], .07, DARK, bev=.012)
    for i in (3, 6, 9): p.tube([np.array(at(u, i / m)) + [0, 0, .05] for u in np.linspace(0, 1, 25)], .012, 4, dim(ROPE, .8))
    for i in range(46):                                                     # branches pushed into it: twigs with four or five leaves
        u, t = p.r.random(), .06 + p.r.random() * .88; q = np.array(at(u, t)) + [0, 0, .04]; a = p.r.random() * TAU; L = .42 + p.r.random() * .35; d = np.array([math.sin(a) * .8, .35 + .5 * math.cos(a), .45]); d /= np.linalg.norm(d); e = q + d * L; p.tube([q, (q + e) / 2 + [0, .03, .03], e], [.014, .011, .006], 4, 0x6b5a44, cap=False); s = np.cross(d, [0, 0, 1.]); s /= max(np.linalg.norm(s), 1e-6); c = (0x74845a, 0x667850, 0x828f62, 0x8a7f55)[int(p.r.random() * 4)]
        for k in range(5): b = q + (e - q) * (.35 + k * .16); g = d * .75 + s * (1 if k % 2 else -1) * (.9 if k < 4 else 0) + np.array([0, 0, .25]); g /= np.linalg.norm(g); w = np.cross(g, [0, 0, 1.]); w /= max(np.linalg.norm(w), 1e-6); l = .19 + p.j(.05); p.sheet([[b - w * .012, b + w * .012], [b + g * l * .5 - w * l * .30, b + g * l * .5 + w * l * .30], [b + g * l - w * .01, b + g * l + w * .01]], [c, dim(c, 1.08)], ang=40)
