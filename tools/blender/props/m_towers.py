"""The towers and gates: lighthouse, lantern tower, cranes, drowned belfry, toll fort, lake pagoda, the claims pavilion, ferry pole and signal tower.
Each stands in the space src/models/places.ts builds it in; roofs with tiles, lamps and flags are still put on there."""
from kit import *
CORAL, TEAL, INDIGO, OCHRE = 0xcf5f45, 0x2f7f7a, 0x35507e, 0xd79a3e
T = lambda k=1.: ('T0', k)
T1 = lambda k=1.: ('T1', k)
GREY, PALE, MORTAR = [0xa39a8c, 0x978d80, 0xada494, 0x9d9384], [0xb9b0a0, 0xb3aa9a], 0x7d7468
fr = lambda x: x - math.floor(x)
# ------------------------------------------------------------------ walls made of single stones
def stone(p, S, u0, u1, v0, v1, col, o=.05, m=.05, mu=None, nu=1, gap=.012):
    """One stone on the surface S(u, v, out): its face stands out by o, its edges are taken off by m."""
    mu = m if mu is None else mu; gu = gap * mu / max(m, 1e-6); q = [p.j(o * .35) for _ in range(4)]; V = []
    for i in range(nu + 1): f = i / nu; V += [S(lerp(u0 + mu, u1 - mu, f), v0 + m, o + lerp(q[0], q[1], f)), S(lerp(u0 + mu, u1 - mu, f), v1 - m, o + lerp(q[2], q[3], f)), S(lerp(u0 + gu, u1 - gu, f), v0 + gap, -.02), S(lerp(u0 + gu, u1 - gu, f), v1 - gap, -.02)]
    F = []
    for i in range(nu): a, b = i * 4, i * 4 + 4; F += [[a, b, b + 1, a + 1], [a + 2, b + 2, b, a], [a + 1, b + 1, b + 3, a + 3]]
    e = nu * 4; F += [[2, 0, 1, 3], [e, e + 2, e + 3, e + 1]]; p.add(V, F, col, 30)
def rows(p, y0, y1, h):                                                     # courses are not all of one height
    n = max(1, round((y1 - y0) / h)); return [y0] + [lerp(y0, y1, (i + p.j(.22)) / n) for i in range(1, n)] + [y1]
def drum(p, R, y0, y1, h, L, cols, skip=None, o=.045, back=MORTAR, seg=24):
    """A round wall. R(y) is its radius; cols a list, or a function of (angle, height)."""
    Y = rows(p, y0, y1, h); p.lathe([(R(y) - .035, y) for y in np.linspace(y0, y1, max(2, int((y1 - y0) / 1.2) + 1))], seg, back, ang=80); p.ch[-1][5] = True
    for k in range(len(Y) - 1):
        ym = (Y[k] + Y[k + 1]) / 2; r = R(ym); n = max(8, round(TAU * r / L)); ph = p.r.random() * TAU; S = lambda a, y, o_: (math.sin(a) * (R(y) + o_), y, math.cos(a) * (R(y) + o_)); cut = [(i + p.j(.16)) / n * TAU + ph for i in range(n)]; cut.append(cut[0] + TAU)
        for i in range(n):
            am = (cut[i] + cut[i + 1]) / 2
            if skip and skip((am + math.pi) % TAU - math.pi, ym): continue
            stone(p, S, cut[i], cut[i + 1], Y[k], Y[k + 1], cols(am, ym) if callable(cols) else cols[int(p.r.random() * len(cols))], o * (.6 + p.r.random() * .8), .045, .045 / r, nu=2 if L > .8 else 1)
def side(q, W): c, s = [(1, 0), (0, -1), (-1, 0), (0, 1)][q]; return lambda x, y, o: (c * x - s * (W(y) / 2 + o) * 1. if False else c * x + (-s) * (W(y) / 2 + o), y, s * x + c * (W(y) / 2 + o))
def wall4(p, W, y0, y1, h, L, cols, skip=None, quoin=PALE, q=.55, o=.05, back=MORTAR, sides=(0, 1, 2, 3)):
    """A square tower: W(y) is its width; the corners are laid with longer, paler stones, turn about."""
    Y = rows(p, y0, y1, h); p.box(W(y0) - .06, y1 - y0, W(y0) - .06, back, 0, y0, 0, bev=0, tx=(W(y1) - .06) / (W(y0) - .06), tz=(W(y1) - .06) / (W(y0) - .06))
    for k in range(len(Y) - 1):
        ym = (Y[k] + Y[k + 1]) / 2; w = W(ym) / 2
        for sx in (-1, 1):
            for sz in (-1, 1):
                if skip and skip(4, sx * w, ym, sz * w): continue
                a, b = (q * 1.5, q) if (k + (sx > 0) + (sz > 0)) % 2 else (q, q * 1.5); p.box(a, Y[k + 1] - Y[k] - .02, b, quoin[int(p.r.random() * len(quoin))], sx * (w + .05 - a / 2), Y[k], sz * (w + .05 - b / 2), bev=.045, wob=.5)
        for s in sides:
            S = side(s, W); n = max(1, round((2 * w - q * 2.5) / L)); cut = [-w + q * 1.1] + sorted((-w + q * 1.1) + (2 * w - q * 2.2) * (i + p.j(.2)) / n for i in range(1, n)) + [w - q * 1.1]
            for i in range(n):
                if skip and skip(s, (cut[i] + cut[i + 1]) / 2, ym, (cut[i + 1] - cut[i]) / 2): continue
                stone(p, S, cut[i], cut[i + 1], Y[k], Y[k + 1], cols[int(p.r.random() * len(cols))], o * (.5 + p.r.random() * .9), .045)
def voussoirs(p, R0, R1, y, z, th, n, cols, key=.10, a0=0, a1=math.pi, sq=1):
    for i in range(n): b0, b1 = [lerp(a0, a1, (i + q) / n) for q in (.02, .98)]; r1 = R1 + (key if i == n // 2 else .04 * (i % 2)); pt = lambda a, r: (math.cos(a) * r, y + math.sin(a) * r * sq); p.slab([pt(b0, R0), pt(b0, r1), pt((b0 + b1) / 2, r1 + .01), pt(b1, r1), pt(b1, R0)], th, PALE[0] if i == n // 2 else cols[(i * 3) % len(cols)], 0, 0, z + (.04 if i == n // 2 else 0), bev=.022)
def ledge(p, prof, W, col, y=0):                                            # a square moulding: prof (out, height) from below
    for (o0, y0), (o1, y1) in zip(prof, prof[1:]):
        if abs(y1 - y0) < 1e-6: continue
        p.box(W + o0 * 2, y1 - y0, W + o0 * 2, col, 0, y + y0, 0, bev=.03, tx=(W + o1 * 2) / (W + o0 * 2), tz=(W + o1 * 2) / (W + o0 * 2))
def planks(p, w, d, col, x, y, z, n, th=.07, along='x', gap=.012, ry=0):    # a floor of boards
    p.push(x, y, z, 0, ry)
    for i in range(n): f = (i + .5) / n - .5; c = col[int(p.r.random() * len(col))]; (p.box(d / n - gap, th, w, c, f * d, p.j(.006), 0, bev=.010) if along == 'z' else p.box(w, th, d / n - gap, c, 0, p.j(.006), f * d, bev=.010))
    p.pop()
def leaf(p, w, h, x, y, z, col=0x6f5341, n=4, iron=True, flip=1):            # a boarded door leaf with straps and a ring
    for i in range(n): p.box(w / n - .012, h, .07, dim(col, .9 + .2 * p.r.random()), x + ((i + .5) / n - .5) * w, y, z, bev=.012)
    if iron:
        for yy in (.18, .74): p.box(w * .92, .07, .03, IRON, x, y + h * yy, z + .05, bev=.008); [p.blob(.028, 0x6b655f, x + q * w * .4, y + h * yy + .035, z + .068, det=0, lump=0) for q in (-1, 0, 1)]
        p.tube([[x + flip * w * .32 + math.cos(t) * .07, y + h * .48 + math.sin(t) * .07, z + .07] for t in np.linspace(0, TAU, 9)], .014, 4, IRON, cap=False)
def rail(p, P, h, col=DARK, post=.075, top=.08, mid=True, every=1):          # posts along points, a top rail, and one below it
    P = [np.array(q, float) for q in P]
    for i, q in enumerate(P):
        if i % every == 0: p.box(post, h + .06, post, col, *q, bev=.012)
    for a, b in zip(P, P[1:]): p.beam(a + [0, h, 0], b + [0, h, 0], top, dim(WOOD, .92), h=top * .8, bev=.014); mid and p.beam(a + [0, h * .5, 0], b + [0, h * .5, 0], top * .6, col, bev=.008)
def slit(p, w, h):                                                          # a small framed window on z = 0, with a sill and a dark pane behind bars
    p.box(w, h, .04, 0x3a3538, 0, 0, -.01, bev=0); [p.box(.13, h + .06, .20, PALE[0], s * (w / 2 + .05), -.03, .05, bev=.025) for s in (-1, 1)]; p.box(w + .40, .14, .28, PALE[1], 0, -.15, .06, bev=.03); p.box(w + .34, .16, .24, PALE[0], 0, h, .05, bev=.03); [p.box(.03, h, .03, IRON, x * w * .25, 0, .035, bev=0) for x in (-1, 0, 1)]; p.box(w, .03, .03, IRON, 0, h * .5, .045, bev=0)
# ------------------------------------------------------------------ the Stub: a lighthouse; the lamp itself is lit by the game (radius 1.2, 11.4 to 13.1)
@part('stub', seed=131, reach=.7, gutter=1, ao=.85)
def _(p):
    PR = [(.3, 3.1), (1.6, 2.82), (4, 2.5), (8, 2.2), (11, 2.1)]; R = lambda y: float(np.interp(y, [a for a, b in PR], [b for a, b in PR])); W_, B_ = [0xf0e6d0, 0xe6dac2, 0xddd0b6, 0xf2e9d6], [0x5f7296, 0x576a8b, 0x687b9d]
    drum(p, lambda y: 4.5 - .25 * (y + .6), -.6, .4, .5, 1.05, GREY, seg=28)
    for r0, r1, n in ((3.0, 4.32, 20),): [p.add([(math.sin(a) * r, .4 + h, math.cos(a) * r) for r, h in ((r0, .02), (r1, .0)) for a in (i / n * TAU + .012, (i + .5) / n * TAU, (i + 1) / n * TAU - .012)], [[3, 4, 1, 0], [4, 5, 2, 1]], GREY[i * 3 % 4], 20) for i in range(n)]
    door = lambda a, y: abs(a) < .29 and y < 2.95
    drum(p, R, .4, 10.9, .56, .98, lambda a, y: (B_[int(p.r.random() * 3)] if 4.1 < y < 7.7 else 0xcbbca2 if p.r.random() < .07 else W_[int(p.r.random() * 4)]), skip=door, back=0xb3a78f)
    for y, o, c in ((.4, .12, GREY[0]), (4.02, .09, W_[0]), (7.75, .09, W_[0]), (10.45, .10, W_[0])): r = R(y); p.lathe([(r - .06, y - .10), (r + o, y - .08), (r + o + .02, y + .06), (r - .04, y + .13)], 24, c, ang=40)
    # the door: a porch of dressed stone, two steps, a small lamp hook
    p.push(0, .4, R(.4) + .01); [p.box(.42, .60, .84, PALE[(i + (s > 0)) % 2], s * .78, i * .56, .0, bev=.04, wob=.5) for s in (-1, 1) for i in range(4)]; voussoirs(p, .60, 1.02, 2.0, .0, .84, 7, GREY + PALE, key=.16); p.box(1.3, 2.7, .1, 0x3a3538, 0, 0, -.12, bev=0); leaf(p, 1.16, 1.98, 0, .06, .0, 0x3f6f78, 5); p.slab([(-.58, 0), (.58, 0), (.50, .32), (.29, .52), (0, .60), (-.29, .52), (-.50, .32)], .06, 0x3f6f78, 0, 2.02, .0, bev=.01); p.box(1.9, .20, .95, GREY[2], 0, -.12, .30, bev=.04); p.box(2.3, .16, .6, GREY[0], 0, -.24, .92, bev=.04); p.tube([[.9, 2.35, .4], [.95, 2.5, .72], [.95, 2.36, .80]], .022, 5, IRON); p.pop()
    for a, y in ((1.75, 3.0), (3.6, 5.4), (5.2, 6.9), (2.5, 8.6), (.2, 9.2)): p.push(math.sin(a) * (R(y + .4) + .02), y, math.cos(a) * (R(y + .4) + .02), 0, a); slit(p, .5, .85); p.pop()
    for i in range(17): y = .9 + i * .58; a = 4.35; r = R(y); p.push(math.sin(a) * r, y, math.cos(a) * r, 0, a); p.tube([[-.17, 0, .0], [-.17, 0, .15], [.17, 0, .15], [.17, 0, .0]], .018, 4, IRON); p.pop()       # irons to climb by
    # the gallery: arms, boards, rail
    for i in range(12): a = i / 12 * TAU; p.push(math.sin(a) * 2.06, 0, math.cos(a) * 2.06, 0, a); p.box(.15, .17, 1.0, DARK, 0, 10.83, .42, bev=.02); p.beam([0, 10.2, .06], [0, 10.86, .72], .12, DARK); p.pop()
    n = 30; [p.add([(math.sin(a) * r, y, math.cos(a) * r) for r in (1.0, 3.02) for y in (11.0, 11.12) for a in ((i + .03) / n * TAU, (i + .97) / n * TAU)], [[2, 6, 7, 3], [0, 1, 5, 4], [4, 5, 7, 6]], BOARDS[int(p.r.random() * 4)], 20) for i in range(n)]
    P = [(math.sin(a) * 2.88, 11.12, math.cos(a) * 2.88) for a in np.linspace(0, TAU, 17)]; rail(p, P, .82, 0xe6dac2, .07, .075); p.lathe([(1.0, 11.1), (1.52, 11.1), (1.52, 11.34), (1.42, 11.42), (1.0, 11.42)], 16, W_[1], ang=40)
    # the lantern room: eight bars, a copper hat with ribs, a vane shaped as a drawing pen
    for i in range(8): a = i / 8 * TAU; p.box(.09, 1.85, .09, 0x4f6a64, math.sin(a) * 1.40, 11.4, math.cos(a) * 1.40, ry=a, bev=.015)
    for y in (12.2,): p.tube([[math.sin(t) * 1.40, y, math.cos(t) * 1.40] for t in np.linspace(0, TAU, 17)], .032, 5, 0x4f6a64, cap=False)
    p.lathe([(1.25, 13.16), (1.95, 13.10), (2.05, 13.18), (1.98, 13.28), (1.62, 13.62), (1.08, 14.02), (.50, 14.36), (.26, 14.50), (.26, 14.72), (.16, 14.78), (0, 14.80)], 16, [0x6d4a40, 0xb9543f, 0xb9543f, 0xcf5f45, 0xc75a42, 0xcf5f45, 0xb9543f, 0x4f6a64], ang=42); [p.tube([[math.sin(i / 8 * TAU) * r, y + .02, math.cos(i / 8 * TAU) * r] for r, y in ((2.0, 13.24), (1.62, 13.62), (1.08, 14.02), (.46, 14.38))], .035, 4, 0xa84a38) for i in range(8)]
    p.tube([[0, 14.7, 0], [0, 15.75, 0]], [.035, .02], 5, IRON); p.blob(.10, 0xb8924e, 0, 14.95, 0, det=1, lump=0); p.beam([-.55, 15.35, 0], [.35, 15.35, 0], .035, 0xb8924e); p.slab([(.35, -.09), (.72, 0), (.35, .09)], .03, 0xb8924e, 0, 15.35, 0, bev=0); p.slab([(-.80, -.12), (-.48, 0), (-.80, .12), (-.70, 0)], .03, 0xb8924e, 0, 15.35, 0, bev=0)
# ------------------------------------------------------------------ the lantern tower over the harbour; TW is where the stone foot ends
TW = .7
def stair(i, n=30): return -.4 - (i / n) * TAU * 1.5, TW + .35 + (i / n) * 12.2, 3.2 - (i / n) * .45
@part('spire', seed=132, reach=.7, gutter=1, ao=.85)
def _(p):
    R = lambda y: lerp(2.7, 2.1, max(0, min(1, (y - TW) / 13))); PL = 0xe0d0b0
    drum(p, lambda y: 5.6 - .33 * (y + .5), -.5, TW, .6, 1.15, GREY, seg=30); n = 22; [p.add([(math.sin(a) * r, TW + .01 + p.j(.008), math.cos(a) * r) for r in rr for a in ((i + .5 * k + .02) / m * TAU, (i + .5 * k + .5) / m * TAU, (i + .5 * k + .98) / m * TAU)], [[3, 4, 1, 0], [4, 5, 2, 1]], GREY[int(p.r.random() * 4)], 20) for k, (rr, m) in enumerate((((2.5, 3.75), 16), ((3.79, 5.18), 24))) for i in range(m)]
    bare = lambda a, y: sum(math.exp(-(((a - q + math.pi) % TAU - math.pi) / s) ** 2 - ((y - h) / t) ** 2) for q, h, s, t in ((1.3, 1.2, .8, 1.2), (3.6, 1.0, .6, .9), (4.9, 5.4, .45, 1.0), (2.2, 8.7, .5, .9), (.1, 11.2, .4, .6), (5.6, 1.6, .5, 1.3)))
    S = lambda a, y, o: (math.sin(a) * (R(y) + o), y, math.cos(a) * (R(y) + o)); p.lathe([(R(y) - .07, y) for y in np.linspace(TW, TW + 13, 9)], 24, 0x8d7862, ang=80)                                               # brick where the plaster has gone
    na, ny = 48, 30; ys = np.linspace(TW, TW + 13, ny + 1); hole = [[bare((i + .5) / na * TAU, (ys[k] + ys[k + 1]) / 2) + .16 * (p.r.random() - .5) > .46 for i in range(na)] for k in range(ny)]; V, F, C = [], [], []
    for k in range(ny + 1): V += [S(i / na * TAU, ys[k], .03 * math.sin(i * 1.3 + k * .4) * .5) for i in range(na)]
    for k in range(ny):
        for i in range(na):
            if hole[k][i]:
                for (dk, di, e) in ((1, 0, 0), (-1, 0, 1), (0, 1, 2), (0, -1, 3)):                                                                              # the broken edge of the plaster has a thickness
                    kk, ii = k + dk, (i + di) % na
                    if 0 <= kk < ny and hole[kk][ii]: continue
                    a0, a1, y0, y1 = i / na * TAU, (i + 1) / na * TAU, ys[k], ys[k + 1]; A, B = [((a1, y1), (a0, y1)), ((a0, y0), (a1, y0)), ((a1, y0), (a1, y1)), ((a0, y1), (a0, y0))][e]; p.add([S(*A, 0), S(*B, 0), S(*B, -.09), S(*A, -.09)], [[0, 1, 2, 3], [3, 2, 1, 0]], 0xc4b190, 10)
                for q in range(2): yy = lerp(ys[k], ys[k + 1], q / 2); d = (ys[k + 1] - ys[k]) / 2; o = .5 * ((k * 2 + q) % 2); stone(p, S, (i + o * .5) / na * TAU, (i + o * .5 + .94) / na * TAU, yy, yy + d, [0xa9735c, 0x9c6652, 0xb58068][int(p.r.random() * 3)], -.035, .02, .006, gap=.006)
                continue
            F.append([k * na + i, k * na + (i + 1) % na, (k + 1) * na + (i + 1) % na, (k + 1) * na + i]); C.append(PL if y_ok(ys[k]) else dim(PL, .95))
    p.add(V, F, C, 80)
    for i in range(5):                                                      # lacquered hoops, each closed with a peg
        y = TW + .4 + i * 2.6; r = R(y) + .05; p.lathe([(r - .06, y), (r + .05, y + .02), (r + .05, y + .23), (r - .06, y + .26)], 24, dim(CORAL, .94 + .04 * (i % 3)), ang=40); a = 1.1 + i * 1.7; p.push(math.sin(a) * (r + .05), y + .125, math.cos(a) * (r + .05), 0, a); p.box(.34, .34, .08, DARK, 0, -.17, 0, bev=.02); p.beam([-.24, 0, .05], [.24, 0, .05], .07, WOOD); p.pop()
    free_ = lambda a, y: all(abs((sa - a + math.pi) % TAU - math.pi) > .42 or not (-1.7 < sy - y < 2.4) for sa, sy, sr in map(stair, range(30)))
    for a, y in ((2.0, 4.3), (3.4, 6.4), (5.0, 7.6), (.9, 10.0), (4.2, 10.5), (2.9, 2.2), (.35, 5.4)):
        if free_(a, y): p.push(math.sin(a) * (R(y + .4) + .01), y, math.cos(a) * (R(y + .4) + .01), 0, a); slit(p, .46, .8); p.box(.62, .05, .34, CORAL, 0, .98, .15, rx=.35); p.pop()
    p.push(math.sin(.62) * 2.70, TW, math.cos(.62) * 2.70, 0, .62); [p.box(.20, 2.15, .42, DARK, s * .62, 0, .14, bev=.03) for s in (-1, 1)]; p.box(1.75, .20, .50, DARK, 0, 2.1, .16, bev=.03); p.box(1.06, 2.1, .06, 0x3a3538, 0, 0, .02, bev=0); leaf(p, .52, 2.0, -.265, .04, .10, 0x8a4a3a, 3); leaf(p, .52, 2.0, .265, .04, .10, 0x8a4a3a, 3, flip=-1); p.box(1.4, .14, .5, GREY[2], 0, -.04, .28, bev=.03); p.slab([(-1.05, 0), (1.05, 0), (.9, .14), (-.9, .14)], .9, 0x7a4238, 0, 2.34, .42, rx=.28, bev=.02); [p.beam([s * .7, 1.75, .2], [s * .7, 2.28, .72], .07, DARK) for s in (-1, 1)]; p.pop()
    # the stair: treads between two strings, struts to the wall, a rail that follows
    at = lambda a, y, r: np.array([math.sin(a) * r, y, math.cos(a) * r]); n = 30; IN, OUT, TOP = [], [], []
    for i in range(n):
        a, y, r = stair(i); p.push(*at(a, y, r), 0, a); [p.box(1.10, .10, .345, BOARDS[int(p.r.random() * 4)], 0, .06 + p.j(.006), -.52 + q * .36, bev=.014) for q in range(4)]; p.box(1.06, .12, .06, DARK, 0, -.05, .60, bev=.01); p.pop(); a2 = a + .157
        OUT.append(at(a2, y - .20, r + .70)); IN.append(at(a2, y - .20, R(y) + .10)); TOP.append(at(a, y + 1.02, r + .66)); p.beam(at(a, y + .08, r + .66), at(a, y + 1.06, r + .66), .07, DARK)
        if i % 2 == 0: p.beam(at(a, y - 1.0, R(y - 1) - .02), at(a, y - .14, r + .62), .10, DARK); p.beam(at(a, y - .10, R(y) - .05), at(a, y - .10, r + .74), .11, DARK, h=.13)
    a, y, r = stair(30); OUT.append(at(a + .157, y - .2, r + .70)); IN.append(at(a + .157, y - .2, R(y) + .1)); TOP.append(at(a, y + 1.02, r + .66)); p.tube(OUT, .11, 6, 0x6e5241, flat=1.5); p.tube(IN, .08, 5, 0x6e5241, flat=1.5); p.tube(TOP, .05, 6, WOOD)
    # the gallery round the lamp
    Y = TW + 12.6
    for i in range(12): a = i / 12 * TAU + .13; p.push(math.sin(a) * 2.0, Y, math.cos(a) * 2.0, 0, a); p.box(.17, .20, 1.85, DARK, 0, -.20, .80, bev=.03); p.beam([0, -1.0, .10], [0, -.18, 1.1], .13, DARK); p.pop()
    n = 36; [p.add([(math.sin(a) * r, yy, math.cos(a) * r) for r in (.3, 3.72) for yy in (Y, Y + .3) for a in ((i + .03) / n * TAU, (i + .97) / n * TAU)], [[2, 6, 7, 3], [0, 1, 5, 4], [4, 5, 7, 6]], BOARDS[int(p.r.random() * 4)], 20) for i in range(n)]; p.tube([[math.sin(t) * 3.68, Y + .12, math.cos(t) * 3.68] for t in np.linspace(0, TAU, 33)], .10, 6, 0x7a4238, cap=False)
    for i in range(12):
        a, b = i / 12 * TAU + .26, (i + 1) / 12 * TAU + .26
        if i in (5, 6): continue
        A, B = at(a, Y + .3, 3.55), at(b, Y + .3, 3.55); p.box(.10, 1.0, .10, DARK, *A, ry=a, bev=.02); p.blob(.075, CORAL, *(A + [0, 1.06, 0]), det=1, lump=0); p.beam(A + [0, .9, 0], B + [0, .9, 0], .09, WOOD); p.beam(A + [0, .18, 0], B + [0, .18, 0], .06, DARK); p.beam(A + [0, .22, 0], B + [0, .86, 0], .045, DARK); p.beam(A + [0, .86, 0], B + [0, .22, 0], .045, DARK)
        if i in (4, 11): p.box(.10, 1.0, .10, DARK, *B, ry=b, bev=.02) if i == 4 else None
    p.box(.10, 1.0, .10, DARK, *at(7 / 12 * TAU + .26, Y + .3, 3.55), bev=.02)
    for i in range(6):
        a = i / 6 * TAU; A = at(a, Y + .3, 1.8); p.push(*A, 0, a); p.box(.30, .16, .30, GREY[2], bev=.03); p.cyl(.10, .09, 4.5, 8, 0x8a4238, 0, .1, 0); p.box(.34, .12, .34, DARK, 0, 4.42, 0, bev=.03); [p.beam([s * .06, 4.0, 0], [s * .42, 4.46, 0], .08, DARK) for s in (-1, 1)]; p.pop(); p.beam(at(a, Y + 4.80, 1.8), at(a + TAU / 6, Y + 4.80, 1.8), .16, DARK)
def y_ok(y): return fr(y * .73) > .3
# ------------------------------------------------------------------ a harbour crane, turned by a wheel people walk in. Platform at 13, the hook hangs at x = 9
@part('crane', seed=133, reach=.6, gutter=1, ao=.85)
def _(p):
    RED, H = 0x7a4b3a, 13.; k = lambda y: lerp(1.4, .4, (y + .4) / 13.4) if y > -.4 else 1.4 + (-.4 - y) * .075; L = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    for a, c in L: p.beam([a * 1.62, -3.4, c * 1.62], [a * k(H), H, c * k(H)], .32, RED, bev=.04, wob=.5); p.box(.8, .5, .8, GREY[(a + c) % 4], a * 1.44, -.45, c * 1.44, bev=.07); [p.box(.40, .10, .40, IRON, a * k(y), y, c * k(y), bev=.02) for y in (2.86, 8.86)]
    for i, (y0, y1) in enumerate(((.6, 3), (3, 6), (6, 9), (9, 12.2))):
        for q in range(4): (a, c), (b, d) = L[q], L[(q + 1) % 4]; p.beam([a * k(y1), y1, c * k(y1)], [b * k(y1), y1, d * k(y1)], .21, dim(RED, 1.12), h=.24, bev=.03); s = (i + q) % 2; f, g = ((a, c), (b, d)) if s else ((b, d), (a, c)); p.beam([f[0] * k(y0) * 1.02, y0 + .1, f[1] * k(y0) * 1.02], [g[0] * k(y1) * 1.02, y1 - .12, g[1] * k(y1) * 1.02], .12, WOOD, bev=.02)
    for s in (-1, 1): p.beam([s * .24, -1.0, -1.58], [s * .24, 12.9, -.52], .08, WOOD)
    for i in range(30): t = (i + .5) / 31; y = lerp(-1.0, 12.9, t); p.beam([-.27, y, lerp(-1.58, -.52, t) - .02], [.27, y, lerp(-1.58, -.52, t) - .02], .055, BOARDS[i % 4])
    # the wheel between the legs
    p.push(0, 4.5, 0); [p.tube([[s * .42, math.sin(t) * 1.28, math.cos(t) * 1.28] for t in np.linspace(0, TAU, 21)], .085, 6, 0x8a6246, cap=False) for s in (-1, 1)]; [p.box(.86, .05, .19, BOARDS[i % 4], 0, math.sin(i / 20 * TAU) * 1.24, math.cos(i / 20 * TAU) * 1.24, rx=-i / 20 * TAU + math.pi / 2, bev=.01) for i in range(20)]; [p.beam([s * .42, -math.sin(a) * 1.2, -math.cos(a) * 1.2], [s * .42, math.sin(a) * 1.2, math.cos(a) * 1.2], .085, DARK) for s in (-1, 1) for a in (.3, .3 + math.pi / 3, .3 + 2 * math.pi / 3)]; p.pop(); p.cyl(.13, .13, 2.5, 8, IRON, -1.25, 4.5, 0, rz=-math.pi / 2); [p.box(.22, .5, .34, DARK, s * 1.06, 4.2, 0, bev=.03) for s in (-1, 1)]; p.tube([[.70, 4.5, 0], [.62, 9, .08], [.34, 13.4, .1]], .028, 5, ROPE)
    planks(p, 2.3, 2.3, BOARDS, 0, H, 0, 8, .12); p.box(2.4, .16, .16, RED, 0, H - .16, 1.05); p.box(2.4, .16, .16, RED, 0, H - .16, -1.05); rail(p, [(-1.08, H + .1, -.3), (-1.08, H + .1, 1.08), (1.08, H + .1, 1.08), (1.08, H + .1, -.3)], .72, DARK)
    # the arm: two spars that meet at the tip, laced together; stones in a cage behind
    J0, J1 = np.array([-3.5, 13.25, 0]), np.array([9., 17.55, 0]); J = lambda t, s, q=0: J0 + (J1 - J0) * t + np.array([0, q, s * lerp(.36, .10, t)])
    for s in (-1, 1): p.beam(J(0, s), J(1, s), .24, CORAL, h=.30, bev=.04)
    for i in range(13): t = .06 + i * .075; p.beam(J(t, -1, .02), J(t, 1, .02), .09, DARK); i < 12 and p.beam(J(t, -1 if i % 2 else 1, .17), J(t + .075, 1 if i % 2 else -1, .17), .06, WOOD)
    for t in (.36, .40, .72, .76): A, B = J(t, -1), J(t, 1); p.box(.10, .36, abs(B[2] - A[2]) + .30, 0xe6dac2, *(A + B) / 2 + np.array([0, -.18, 0]), rz=.33, bev=.02)
    p.cyl(.42, .36, .5, 10, IRON, 0, H + .1, 0, bev=.05); p.beam([-.05, H + .5, -.24], [.38, 17.1, -.1], .20, DARK); p.beam([-.05, H + .5, .24], [.38, 17.1, .1], .20, DARK); p.box(.36, .30, .52, IRON, .36, 17.0, 0, bev=.04); [p.tube([[.4, 17.25, s * .1], J(.985, s * .6, .12)], .026, 4, ROPE) for s in (-1, 1)]; [p.tube([[.3, 17.25, s * .1], J(.03, s, .1)], .03, 4, ROPE) for s in (-1, 1)]
    p.push(-3.3, 11.95, 0); [p.beam([a * .62, 0, c * .56], [a * .5, 1.5, c * .36], .10, DARK) for a, c in L]; p.box(1.34, .10, 1.24, DARK, 0, -.02, 0); [p.box(1.36, .07, .07, IRON, 0, y, s * .60) for y in (.45, .95) for s in (-1, 1)]; [p.box(.07, .07, 1.24, IRON, s * .65, y, 0) for y in (.45, .95) for s in (-1, 1)]; [p.box(.52 + p.j(.1), .36, .48, GREY[(i * 3) % 4], [-.28, .30][i % 2] + p.j(.05), .08 + (i // 4) * .36, [-.27, .27][i // 2 % 2], ry=p.j(.3), bev=.07, wob=1) for i in range(10)]; p.pop()
    p.push(*J1); [p.cyl(.30, .30, .05, 12, IRON, 0, -.18, s * .09 - .025, rx=math.pi / 2, bev=.01) for s in (-1, 1)]; p.cyl(.24, .24, .12, 12, WOOD, 0, -.18, -.06, rx=math.pi / 2); p.box(.18, .5, .36, DARK, 0, -.24, 0, bev=.03); p.pop()
    p.tube([[9.02, 17.4, 0], [9.02, 9.75, 0]], .034, 5, ROPE); p.box(.20, .34, .16, IRON, 9.02, 9.5, 0, bev=.04); p.tube([[9.02, 9.5, 0], [9.02, 9.32, 0], [9.12, 9.22, 0], [9.16, 9.32, 0]], .035, 5, IRON)
    p.push(9, 8, 0, 0, .3); [p.box(1.0, .16, 1.0, c, 0, .0 + i * .175, 0, bev=.02) for i, c in enumerate((0x9a7350, 0x8b6646, 0xa67e58, 0x8b6646, 0x9a7350))]; [p.box(.10, .92, .10, DARK, a * .47, -.02, c * .47) for a, c in L]; p.box(1.06, .06, 1.06, DARK, 0, .87, 0); [p.tube([[a * .50, .9, c * .50], [a * .1, 1.32, c * .1]], .022, 4, ROPE) for a, c in L]; [p.tube([[a * .53, -.03, -.3], [a * .53, .9, -.3]], .02, 4, ROPE) for a in (-1, 1)]; p.pop()
# ------------------------------------------------------------------ the drowned belfry: leans in the water, weed to the tide line. Bell and roof stand at 9.5 and 12.8
@part('belfry', seed=134, reach=.7, gutter=1, ao=.85)
def _(p):
    W = lambda y: 5.2 * lerp(1, .86, max(0, y) / 9.2); O = (2.6, 5.4)                                                                                              # openings from 4.1 to 6.6 in all four sides
    hole = lambda s, x, y, d: s < 4 and abs(x) < .92 + d * .35 and 4.0 < y < 6.75
    wet = lambda c, y: dim(c, .80) if y < 3.6 else c
    class Wet(list): pass
    Y = rows(p, -.2, 9.1, .62)
    for k in range(len(Y) - 1):
        ym = (Y[k] + Y[k + 1]) / 2; w = W(ym) / 2; cs = [0x6f7462, 0x646a5a, 0x7a7d69] if ym < 3.3 else [0x857d70, 0x7a7266, 0x8f8779, 0x807668]; q = .55
        for sx in (-1, 1):
            for sz in (-1, 1): a, b = (q * 1.5, q) if (k + (sx > 0) + (sz > 0)) % 2 else (q, q * 1.5); p.box(a, Y[k + 1] - Y[k] - .02, b, 0x7f8069 if ym < 3.3 else 0x9c9485, sx * (w + .05 - a / 2), Y[k], sz * (w + .05 - b / 2), bev=.045, wob=.7)
        for s in range(4):
            S = side(s, W); n = max(1, round((2 * w - q * 2.5) / .92)); cut = [-w + q * 1.1] + sorted((-w + q * 1.1) + (2 * w - q * 2.2) * (i + p.j(.2)) / n for i in range(1, n)) + [w - q * 1.1]
            for i in range(n):
                xm = (cut[i] + cut[i + 1]) / 2
                if hole(s, xm, ym, (cut[i + 1] - cut[i]) / 2) or p.r.random() < .02: continue
                stone(p, S, cut[i], cut[i + 1], Y[k], Y[k + 1], cs[int(p.r.random() * len(cs))], .05 * (.4 + p.r.random() * 1.1), .045)
    # the core has real holes in it: four corner piers, and floors
    w0 = W(0); p.box(w0 - .06, 4.25, w0 - .06, 0x5f594f, 0, -.2, 0, bev=0, tx=W(4) / w0, tz=W(4) / w0); w1 = W(6.6); p.box(w1 - .06, 2.55, w1 - .06, 0x5f594f, 0, 6.6, 0, bev=0, tx=W(9.1) / w1, tz=W(9.1) / w1); [p.box(1.42, 2.7, 1.42, 0x5f594f, a * 1.56, 3.95, b * 1.56, bev=0, tx=.97, tz=.97) for a in (-1, 1) for b in (-1, 1)]
    for s in range(4):
        p.push(0, 0, 0, 0, s * math.pi / 2); z = W(5.2) / 2 + .02; [p.box(.36, .56, .60, PALE[(i + s) % 2], q * 1.0, 4.02 + i * .55, z - .18, bev=.04, wob=.6) for q in (-1, 1) for i in range(3)]; voussoirs(p, .82, 1.22, 5.62, z - .18, .60, 7, GREY, key=.12); p.box(2.5, .24, .72, PALE[1], 0, 3.84, z - .12, bev=.05); [p.box(.05, 2.3, .05, 0x5a4a40, x, 4.05, z - .34) for x in (-.4, 0, .4)] if s % 2 else None; p.pop()
    planks(p, 3.4, 3.4, [0x5c5044, 0x665848], 0, 4.02, 0, 8)
    ledge(p, [(.02, 0), (.22, .22), (.28, .24), (.28, .46), (.10, .52)], W(9.1), 0xa79d8e, 9.0); planks(p, 4.2, 4.2, [0x8f8779, 0x857d70, 0x978d80], 0, 9.44, 0, 6, .06)
    for a in (-1, 1):
        for b in (-1, 1): p.push(a * 1.9, 9.48, b * 1.9); p.box(.86, .30, .86, 0xa79d8e, bev=.05); p.box(.62, 2.35, .62, 0x9c9485, 0, .28, 0, bev=.07, tx=.94, tz=.94, wob=.6); p.box(.80, .22, .80, 0xa79d8e, 0, 2.62, 0, bev=.05); p.box(.70, .24, .70, 0x9c9485, 0, 2.82, 0, bev=.04); p.pop()
    for s in range(4): p.push(0, 0, 0, 0, s * math.pi / 2); p.box(5.1, .38, .60, 0x9c9485, 0, 12.5, 2.05, bev=.05); p.slab([(-1.62, 0), (-1.62, -.62), (-1.32, -.36), (-.8, -.12), (0, -.04), (.8, -.12), (1.32, -.36), (1.62, -.62), (1.62, 0)], .30, 0x8f8779, 0, 12.52, 1.95, bev=.03); p.box(2.9, .30, .22, 0x8f8779, 0, 9.48, 2.02, bev=.04) if s in (1, 2) else None; p.pop()
    p.beam([-2.1, 12.28, 0], [2.1, 12.28, 0], .30, DARK); p.lathe([(.0, .62), (.52, .62), (.72, .50), (.95, .02), (1.02, .0), (1.04, .10), (.90, .24), (.76, .62), (.68, 1.10), (.52, 1.42), (.26, 1.56), (0, 1.58)], 16, [0x4f4a34, 0x4f4a34, 0x5d5638, 0x8a7a4a, 0x9a8850, 0x8a7a4a, 0x8f7f4c, 0x82734a, 0x7a7a52, 0x6f7c5c], 0, 10.55, 0, ang=50); p.tube([[-.18, 12.1, 0], [-.18, 12.36, 0], [.18, 12.36, 0], [.18, 12.1, 0]], .06, 6, IRON); p.tube([[0, 11.7, 0], [.06, 10.7, .05]], .04, 5, IRON); p.blob(.13, IRON, .06, 10.62, .05, det=1, lump=0); p.tube([[.06, 10.55, .05], [.1, 9.9, .3], [.05, 9.52, .5]], .022, 4, ROPE)
    r = p.r                                                                 # weed hangs from the courses below the tide line, and moss sits on the ledges
    for i in range(64):                                                    # in tufts out of the joints: narrow leaves over one another, thick on the lowest courses, thin at the line the tide leaves
        s = i % 4; S = side(s, W); x = (r.random() - .5) * 4.5; y = 1.0 + 2.5 * r.random() ** .7; n = 5 + int(r.random() * 5); lean = p.j(.10); big = lerp(1.7, .8, y / 3.5)
        for j in range(n):
            u = x + (j - (n - 1) / 2) * .085 + p.j(.03); h = (.42 + r.random() * .75) * big * (1 - .30 * abs(j - (n - 1) / 2) / n); w = .034 + .026 * r.random(); c = [0x5b5a34, 0x6c683a, 0x5a6a42, 0x4d5a38][(i + j) % 4] if (i * 3 + j) % 9 else 0x7a4a48; ph = r.random() * TAU; G = []; o = .055 + .02 * (j % 3); m = 6
            for k in range(m + 1): t = k / m; v = y - h * t; q = u + lean * t * h + .035 * math.sin(t * 5 + ph) * t; e = w * (.45 + .75 * smooth(0, .3, t)) * (1 if t < .75 else math.sqrt(max(.02, 1 - ((t - .75) / .27) ** 2))); f = o + .05 * smooth(0, .25, t) + .014 * math.sin(t * 9 + ph); G.append([S(q - e, v, f - .02), S(q, v - .01, f + .012), S(q + e, v, f - .02)])
            V = [g for row in G for g in row]; F = []; C = []
            for k in range(m):
                for z in (0, 1): d = k * 3 + z; F.append([d, d + 3, d + 4, d + 1]); C.append(dim(c, 1.12 if z else .92))
            p.add(V, F, C, 50)
    for i in range(7): a = i * 2.4; p.blob(.34 + (i % 3) * .10, [0x6b8450, 0x5f7a4a][i % 2], math.sin(a) * 2.45, [9.52, 3.4, 9.5][i % 3], math.cos(a) * 2.45, .34, det=2, lump=.14)
# ------------------------------------------------------------------ the toll fort: the west tower with its watch room, the broken east tower, the wall with the gate
SL = [0x8f8a86, 0x857f78, 0x99928a, 0x8a8072, 0x938a7e]
@part('fortA', seed=135, reach=.8, gutter=1, ao=.85)                         # 7 square, from -1.5 to 15.5; the stair goes round it
def _(p):
    W = lambda y: 7 * lerp(1, .92, (y + 1.5) / 17); wins = [(0, .2, 5.4), (1, -.4, 3.2), (2, .5, 8.2), (3, .1, 6.4), (0, -.9, 11.2), (1, .8, 9.8), (2, -.6, 12.6), (3, -.7, 11.6)]
    wall4(p, W, -1.5, 14.9, .78, 1.25, SL, q=.72, skip=lambda s, x, y, d: any(s == a and abs(x - b) < .34 + d * .5 and c - .3 < y < c + 1.5 for a, b, c in wins), quoin=[0xa8a096, 0xa09a90], back=0x6d665e)
    for a, b, c in wins: p.push(0, 0, 0, 0, a * math.pi / 2); p.push(b, c, W(c + .5) / 2 + .01, -.016); p.box(.30, 1.3, .05, 0x3a3538, bev=0); [p.box(.30, .66, .34, 0xa8a096, q * .32, i * .65, .02, bev=.05, wob=.6) for q in (-1, 1) for i in range(2)]; p.box(1.1, .28, .40, 0xb3aa9a, 0, 1.28, .02, bev=.05); p.box(1.0, .20, .44, 0xb3aa9a, 0, -.19, .03, bev=.05); p.pop(); p.pop()
    for y in (4.1, 9.0): ledge(p, [(.03, 0), (.20, .16), (.20, .30), (.05, .40)], W(y), 0xa8a096, y)
    # the head: corbels, a parapet that stands out on them, caps
    Y, w = 14.5, W(14.5)
    for s in range(4):
        p.push(0, 0, 0, 0, s * math.pi / 2)
        for i in range(7): x = lerp(-w / 2 + .1, w / 2 - .1, i / 6); p.slab([(0, .62), (0, -.30), (.12, -.30), (.30, .02), (.46, .40), (.46, .62)], .30, [0xa8a096, 0x99928a][i % 2], x, Y, w / 2 - .06, ry=-math.pi / 2, bev=.03)
        for i in range(6): p.box((w + .9) / 6 - .03, .34, .50, SL[(i * 2 + s) % 5], lerp(-(w + .9) / 2, (w + .9) / 2, (i + .5) / 6), Y + .60, w / 2 + .20, bev=.04)
        for i, (x, l) in enumerate(((-2.75, 1.25), (-.0, 1.3), (2.75, 1.25)) if s != 2 else ((-2.75, 1.25), (.3, .8), (2.75, 1.25))): p.box(l, .92, .46, SL[(i + s) % 5], x, Y + .93, w / 2 + .20, bev=.05, wob=.6); p.box(l + .14, .16, .60, 0xb3aa9a, x, Y + 1.84, w / 2 + .20, bev=.045)
        p.pop()
    planks(p, w + .5, w + .5, [0x86786a, 0x7c6e60, 0x8f8172], 0, Y + .93, 0, 12, .08); p.box(w + .3, .4, w + .3, 0x6d665e, 0, Y + .5, 0, bev=0)
    TB = 0x5a463c
    for a in (-1, 1):
        for b in (-1, 1): p.push(a * 2.6, 15.45, b * 2.6); p.box(.42, .20, .42, 0xa8a096, bev=.04); p.box(.24, 3.7, .24, TB, 0, .15, 0, bev=.035); [p.beam([-a * .06 * d, 2.75, -b * .06 * (1 - d)], [-a * .85 * d, 3.62, -b * .85 * (1 - d)], .13, TB) for d in (0, 1)]; p.pop()
    for s in range(4): p.push(0, 0, 0, 0, s * math.pi / 2); p.box(6.1, .26, .26, TB, 0, 18.62, 2.6, bev=.04); p.box(5.0, .09, .13, dim(WOOD, .95), 0, 16.45, 2.6, bev=.02) if s != 1 else None; p.pop()
    [p.box(.12, .14, 6.3, TB, x, 18.88, 0, bev=.02) for x in (-1.6, 0, 1.6)]; p.box(1.1, .42, .5, WOOD, 1.2, 15.5, -1.9, bev=.03); p.push(-1.1, 15.5, -1.6); [p.beam([math.cos(a) * .42, 0, math.sin(a) * .42], [math.cos(a) * .05, 1.35, math.sin(a) * .05], .055, TB) for a in (.3, 2.4, 4.5)]; p.push(0, 1.38, 0, .18, .7); p.cyl(.085, .11, 1.15, 10, 0xa8854a, 0, 0, -.5, rx=math.pi / 2); p.pop(); p.pop()      # a chest, and a spyglass on three legs
    # the stair: broad treads on arms let into the wall, a string outside, a rail
    n = 34; Q = []
    for i in range(n): u = i / n; per = u * 1.7 * 4; sd = int(per) % 4; f = fr(per) * 7.6 - 3.8; Q.append(([f, 4.3, 0], [4.3, -f, 1], [-f, -4.3, 2], [-4.3, f, 3])[sd] + [.2 + u * 15])
    for i, (x, z, sd, y) in enumerate(Q):
        ry = sd * math.pi / 2; p.push(x, y, z, 0, ry); [p.box(.36, .12, 1.5, BOARDS[int(p.r.random() * 4)], -.56 + q * .375, .09 + p.j(.008), 0, bev=.018) for q in range(4)]; [p.box(1.48, .13, .13, TB, 0, -.03, q * .55, bev=.02) for q in (-1, 1)]; p.pop()
        iw = W(y) / 2; e = abs({0: x, 1: z, 2: x, 3: z}[sd]); N = np.array([[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]][sd], float); C = np.array([x, y, z])
        if e < 3.2: base = C - N * (4.3 - iw + .15); p.beam(base + [0, -.12, 0], C + N * .72 + [0, -.12, 0], .16, TB, h=.18); i % 2 == 0 and p.beam(base + [0, -1.25, 0], C + N * .5 + [0, -.14, 0], .13, TB)
        elif i % 3 == 0: p.beam([np.sign(x) * (iw - .1), y - 1.5, np.sign(z) * (iw - .1)], [x * 1.02, y - .1, z * 1.02], .15, TB)
        P = C + N * .70; p.box(.10, 1.06, .10, TB, P[0], y + .1, P[2], bev=.02)
        if i + 1 < n: (x2, z2, s2, y2) = Q[i + 1]; N2 = np.array([[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]][s2], float); P2 = np.array([x2, y2, z2]) + N2 * .70; p.beam(P + [0, 1.1, 0], P2 + [0, 1.1, 0], .10, dim(WOOD, .95), h=.08); p.beam(P + [0, .6, 0], P2 + [0, .6, 0], .06, TB)
@part('fortB', seed=136, reach=.8, gutter=1, ao=.85)                         # 7 square, broken off between 6 and 9.5
def _(p):
    W = lambda y: 7 * lerp(1, .92, (y + 1.5) / 11); CH = {(1, 1): 5.4, (1, -1): 7.9, (-1, 1): 6.9, (-1, -1): 9.6}; EN = [((-1, 1), (1, 1)), ((1, 1), (1, -1)), ((1, -1), (-1, -1)), ((-1, -1), (-1, 1))]      # the wall breaks off in a line from corner to corner, so no stone hangs in the air
    top = lambda s, x: lerp(CH[EN[s][0]], CH[EN[s][1]], max(0, min(1, x / 6.6 + .5))) - (1.1 + .5 * s % 2) * max(0, math.cos(x / 3.3 * math.pi / 2)) * (1 if s != 3 else .2)
    Y = rows(p, -1.5, 9.8, .78); q = .72
    for k in range(len(Y) - 1):
        ym = (Y[k] + Y[k + 1]) / 2; w = W(ym) / 2
        for sx in (-1, 1):
            for sz in (-1, 1):
                if ym > CH[(sx, sz)]: continue
                a, b = (q * 1.5, q) if (k + (sx > 0) + (sz > 0)) % 2 else (q, q * 1.5); p.box(a, Y[k + 1] - Y[k] - .02, b, [0xa8a096, 0xa09a90][k % 2], sx * (w + .05 - a / 2), Y[k], sz * (w + .05 - b / 2), bev=.05, wob=.6)
        for s in range(4):
            S = side(s, W); n = 4; cut = [-w + q * 1.1] + sorted((-w + q * 1.1) + (2 * w - q * 2.2) * (i + p.j(.2)) / n for i in range(1, n)) + [w - q * 1.1]
            for i in range(n):
                xm = (cut[i] + cut[i + 1]) / 2
                if ym > top(s, xm): continue
                if ym > top(s, xm) - 1.0: M = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]][s]; c = S(xm, Y[k], -.34); p.box(cut[i + 1] - cut[i] - .03, Y[k + 1] - Y[k] - .02, .78, SL[int(p.r.random() * 5)], *c, ry=s * math.pi / 2, bev=.07, wob=.8)      # near the break each is a whole stone
                else: stone(p, S, cut[i], cut[i + 1], Y[k], Y[k + 1], SL[int(p.r.random() * 5)], .05 * (.5 + p.r.random() * .9), .045)
    ledge(p, [(.03, 0), (.20, .16), (.20, .30), (.05, .40)], W(3.9), 0xa8a096, 3.9)
    from m_nature import Wood; from m_places import lump, melt
    w = Wood(8); lump(w, [-1.2, 5.0, -.9], [2.6, 3.0, 2.6]); lump(w, [-1.0, 4.4, 1.0], [2.6, 2.5, 2.5]); lump(w, [1.3, 3.8, -.9], [2.3, 2.7, 2.5]); lump(w, [1.0, 3.4, 1.1], [2.4, 2.1, 2.3]); lump(w, [0, 1.0, 0], [3.2, 3.4, 3.2])                                             # its heart is rubble, grown over
    for i, v in enumerate(w.V): h = lambda q: fr(math.sin(q) * 4375.5); w.V[i] = np.array([max(-3.0, min(3.0, v[0])), v[1] + .25 * math.sin(v[0] * 3.1) * math.cos(v[2] * 2.7), max(-3.0, min(3.0, v[2]))])
    melt(p, w, .30, 520, lambda c, n: 0x8a9462 if n[1] > .80 else 0x8d8478 if n[1] > .3 else 0x7a7268, 30)
    for i in range(26): a = p.r.random() * TAU; x, z = -2.3 + p.r.random() * 4.6, -2.3 + p.r.random() * 4.6; y = 7.0 - .62 * x - .22 * z - .30 * abs(x + .4) - .16 * abs(z); p.box(.4 + p.r.random() * .7, .3 + p.r.random() * .3, .4 + p.r.random() * .4, SL[i % 5], x, y, z, rx=p.j(.4), ry=a, rz=p.j(.4) - .3, bev=.06, wob=1)
    for a, x, y in ((0, .6, 2.0), (3, -.4, 4.9), (2, .8, 1.6)): p.push(0, 0, 0, 0, a * math.pi / 2); p.push(x, y, W(y + .5) / 2 + .03, -.02); p.box(.30, 1.2, .08, 0x3a3538, bev=0); [p.box(.30, .62, .36, 0xa8a096, q * .32, i * .6, .02, bev=.05, wob=.6) for q in (-1, 1) for i in range(2)]; p.box(1.1, .28, .42, 0xb3aa9a, 0, 1.19, .02, bev=.05); p.box(1.0, .2, .44, 0xb3aa9a, 0, -.19, .03, bev=.05); p.pop(); p.pop()
    for x0, y0, z0, x1, y1, z1 in ((-2.8, 6.4, 1.6, 1.9, 7.6, 3.6), (-1.5, 6.0, -1.0, 2.8, 5.2, 2.6)): p.beam([x0, y0, z0], [x1, y1, z1], .26, 0x5a463c, bev=.04)
@part('fortwall', seed=137, reach=.8, gutter=1, ao=.85)                      # 17.6 long, 2.6 thick, round (0, -1.5, 0) to 5.5; the gate is in the middle
def _(p):
    w, t, G = 17.6, 2.6, 2.15; arch = lambda x, y, d=0: abs(x) < G + d and y < 2.2 + math.sqrt(max(0, 1 - (min(abs(x), G) / (G + .01)) ** 2)) * 1.75 + d
    for s in (-1, 1):
        Y = rows(p, -1.5, 5.1, .74)
        for k in range(len(Y) - 1):
            ym = (Y[k] + Y[k + 1]) / 2; n = 14; cut = [-w / 2] + sorted(-w / 2 + w * (i + p.j(.2)) / n for i in range(1, n)) + [w / 2]
            for i in range(n):
                a, b = cut[i], cut[i + 1]
                if ym < 2.7: a, b = (a, min(b, -G - .55)) if a < -G - .55 else (max(a, G + .55), b) if b > G + .55 else (0, 0)
                elif arch((a + b) / 2, ym, .75): continue
                if b - a > .2: stone(p, lambda x, y, o: (s * x, y, s * (t / 2 + o)), a, b, Y[k], Y[k + 1], SL[int(p.r.random() * 5)], .05 * (.5 + p.r.random() * .9), .045)
    for s in (-1, 1): p.box(w / 2 - G - .4, 6.6, t - .06, 0x6d665e, s * (w / 2 + G + .4) / 2, -1.5, 0, bev=0)
    p.box(w, 1.05, t - .06, 0x6d665e, 0, 4.05, 0, bev=0); p.box(2 * G + .9, 4.6, .2, 0x3a3538, 0, -.4, 0, bev=0); p.ch[-1][5] = True      # nothing but dark between the two pairs of leaves
    for z in (-1, 1):
        p.push(0, 0, 0, 0, 0 if z > 0 else math.pi)
        for q in (-1, 1): [p.box(.62 + .18 * (i % 2), .60, .92, PALE[i % 2], q * (G + .28 + .09 * (i % 2)), -.2 + i * .6, t / 2 - .32, bev=.05, wob=.6) for i in range(4)]; p.box(1.0, .34, 1.02, 0xb3aa9a, q * (G + .30), -.36, t / 2 - .28, bev=.06)
        voussoirs(p, G, G + .72, 2.2, t / 2 - .32, .92, 13, PALE + [0xa8a096], key=.22, sq=.82)
        n = 16; [p.add([(math.cos(a) * r, 2.2 + math.sin(a) * r * .82, t / 2 - d) for a in (lerp(0, math.pi, i / n), lerp(0, math.pi, (i + 1) / n)) for r, d in ((G + .02, .1), (G + .02, .9))], [[0, 1, 3, 2]], 0x857f78, 40) for i in range(n)]            # the inside of the arch
        for q in (-1, 1):                                                   # two leaves of heavy boards, crossed with bars, studded
            p.push(q * G / 2, -.2, .52); m = 6
            for i in range(m): x0 = (i / m - .5) * G; xm = abs(q * G / 2 + x0 + G / m / 2); h = 2.4 + math.sqrt(max(.0, 1 - (xm / G) ** 2)) * 1.70; p.box(G / m - .02, h, .12, dim(0x6d5241, .92 + .18 * p.r.random()), x0 + G / m / 2, 0, 0, bev=.02)
            for y in (.35, 1.45, 2.45): p.box(G - .08, .17, .09, 0x54443a, 0, y, .09, bev=.025); [p.blob(.05, IRON, (i / 5 - .5) * (G - .35), y + .085, .15, det=1, lump=0) for i in range(6)]
            p.tube([[-q * (G / 2 - .3) + math.cos(a) * .15, 1.15 + math.sin(a) * .15, .14] for a in np.linspace(0, TAU, 11)], .03, 5, IRON, cap=False); p.pop()
        p.box(4.6, .10, 1.0, 0xa8a096, 0, -.30, t / 2 - .3, bev=.03); p.push(0, 4.15, t / 2 + .06); p.slab([(-.62, -.30), (.62, -.30), (.52, .42), (-.52, .42)], .12, 0xb9b0a0, bev=.03); p.slab([(0, .28), (-.30, -.18), (.30, -.18)], .05, 0x7c4a3e, 0, 0, .07, bev=.01); p.box(.06, .30, .05, 0xb9b0a0, 0, -.12, .09, bev=0); p.pop(); p.pop()
    for z in (-1, 1): [p.box(w / 12 - .03, .28, .50, PALE[i % 2], -w / 2 + (i + .5) * w / 12, 5.05, z * (t / 2 - .06), bev=.05) for i in range(12)]
    [p.box(w / 16 - .025, .12, t - .7, SL[(i * 3) % 5], -w / 2 + (i + .5) * w / 16, 5.30 + p.j(.01), 0, bev=.03) for i in range(16)]
    for i in range(9):
        x = -7.6 + i * 2
        if i % 4 == 2: p.box(.8, .24, .46, SL[i % 5], x + .1, 5.42, -1.12, rz=.12, ry=.2, bev=.07, wob=1); continue
        p.box(1.0, .84, .5, SL[(i * 2) % 5], x, 5.42, -1.1, bev=.05, wob=.6); p.box(1.14, .15, .64, 0xb3aa9a, x, 6.24, -1.1, bev=.045)
@part('fortramp', seed=143, reach=.7, gutter=1, ao=.85)                      # the sides of the stone stair up to the wall walk: 2 wide, from (z 8, y 0) to (z -4.6, y 5.5); the steps are laid by the game
def _(p):
    top = lambda z: 5.5 * (8 - z) / 12.6 - .20; Y = rows(p, -.9, 5.3, .62)
    for s in (-1, 1):
        for k in range(len(Y) - 1):
            y0, y1 = Y[k], Y[k + 1]; z1 = min(8.0, 8 - (y0 + .20) * 12.6 / 5.5); L = z1 + 4.6
            if L < .25: continue
            n = max(1, round(L / 1.15)); cut = [-4.6] + [-4.6 + L * (i + p.j(.2)) / n for i in range(1, n)] + [z1]
            for i in range(n):
                a, b = cut[i] + .012, cut[i + 1] - .012; ya, yb = min(y1 - .012, top(a)), min(y1 - .012, top(b)); c = SL[int(p.r.random() * 5)]; o = .06 * p.r.random()       # the last stone of a course is cut to the slope
                P = [(a, y0), (b, y0)] + ([(b, yb)] if yb > y0 + .03 else []) + ([((8 - (ya + .20) * 12.6 / 5.5), ya)] if yb < ya - .05 and a < 8 - (ya + .20) * 12.6 / 5.5 < b else []) + [(a, ya)]
                p.slab([(-q[0], q[1]) for q in P][::-1], .42, c, s * (.80 + o), 0, 0, ry=math.pi / 2, bev=.045)
        for i in range(12): a, b = lerp(8.1, -4.55, i / 12), lerp(8.1, -4.55, (i + 1) / 12); p.beam([s * 1.02, top(a) + .10, a], [s * 1.02, top(b) + .10, b + .02], .40, [0xb3aa9a, 0xa8a096][i % 2], h=.26, bev=.05)
    for i in range(18): t = (i + .5) / 18; p.box(1.42, .55, .74, SL[(i * 3) % 5], 0, 5.5 * (1 - t) - .62, -4.6 + 12.6 * t - .04, bev=.03)      # a riser below every tread
# ------------------------------------------------------------------ the lake pagoda, without its tiled roofs: four storeys of 2.7, each 3.5 above the last
LQ, LD, PB = 0xb9bda2, 0x87998a, 0xfaf3dc
@part('pagoda', seed=138, reach=.35, gutter=1, ao=.32)
def _(p):
    cols = [0x8a8f86, 0x7f857c, 0x949a90, 0x868b7f]
    wall4(p, lambda y: 9.0, -2.4, .34, .55, 1.2, cols, q=.7, quoin=[0x9ba096, 0x939889], back=0x646a62)
    for s in range(4): p.push(0, 0, 0, 0, s * math.pi / 2); [p.box(9.2 / 6 - .02, .28, .72, [0xa3a89c, 0x9ba096][i % 2], -4.6 + (i + .5) * 9.2 / 6, .33, 4.24, bev=.05) for i in range(6)]; p.pop()
    planks(p, 7.8, 7.8, [0x8f8a76, 0x857f6c, 0x99937e], 0, .50, 0, 12, .08); p.box(7.9, .3, 7.9, 0x646a62, 0, .25, 0, bev=0)
    storeys(p, (0, 1))
def storeys(p, which):
    for i in which:
        w, y, h = 7 - i * 1.2, .6 + i * 3.5, 2.7; f = w / 2; p.box(w - .22, h, w - .22, PB if i % 2 == 0 else 0xe6dec2, 0, y, 0, bev=0)
        if i:                                                               # a balcony stands on the roof below
            p.box(w + .92, .10, w + .92, 0x8a7760, 0, y - .02, 0, bev=.02)
            for s in range(4): p.push(0, 0, 0, 0, s * math.pi / 2); [p.box(.13, .15, .60, LD, lerp(-f, f, q / 5), y - .17, f + .28, bev=.02) for q in range(6)]; b = f + .40; rail(p, [(lerp(-b, b, q / 6), y + .08, b) for q in range(7)], .56, LQ, .07, .075, mid=False); p.box(2 * b, .05, .05, LQ, 0, y + .32, b, bev=.01); [p.box(.035, .26, .035, LQ, lerp(-b, b, (q + .5) / 18), y + .35, b, bev=0) for q in range(18)]; p.pop()
        for s in range(4):
            p.push(0, 0, 0, 0, s * math.pi / 2); p.box(w, .26, .20, LD, 0, y, f - .04, bev=.03); p.box(w + .30, .20, .24, LQ, 0, y + h - .52, f - .02, bev=.03); p.box(w + .10, .14, .20, LD, 0, y + h - .16, f + .02, bev=.02)
            m = 3 if i < 3 else 1; bay = w / 3; [p.box(.20, h - .4, .20, LQ, x, y + .06, f - .02, bev=.03) for x in ((-w / 6, w / 6))]
            for q in range(4 if i < 2 else 3): x = lerp(-f + .35, f - .35, q / (3 if i < 2 else 2)); p.box(.30, .12, .34, LD, x, y + h - .32, f + .10, bev=.03); p.box(.18, .14, .62, LQ, x, y + h - .22, f + .26, bev=.03); p.box(.62, .12, .17, LQ, x, y + h - .10, f + .44, bev=.03); [p.box(.15, .10, .17, LD, x + e * .23, y + h + .01, f + .44, bev=.02) for e in (-1, 1)]                    # bracket arms, two deep
            for q in (-1, 0, 1):
                x = q * bay; bw = bay - .24
                if i == 0 and q == 0:                                       # a door of two leaves, with a step and a carved head
                    p.box(bw, 2.05, .05, 0x343c3a, 0, y + .2, f - .10, bev=0); [(p.box(.10, 1.98, .08, 0x7a4238, e * d, y + .22, f - .02, bev=.012), None) for e in (-1, 1) for d in (.08, bw / 2 - .06)]
                    for e in (-1, 1): lw = bw / 2 - .14; cx = e * bw / 4; [p.box(lw, hh, .07, 0x7a4238, cx, y + yy, f - .02, bev=.012) for yy, hh in ((.24, .12), (.95, .10), (2.06, .12))]; p.box(lw - .02, .62, .05, 0x8a5043, cx, y + .34, f - .045, bev=.01); p.add([[cx - lw / 2, y + 1.05, f - .05], [cx + lw / 2, y + 1.05, f - .05], [cx + lw / 2, y + 2.06, f - .05], [cx - lw / 2, y + 2.06, f - .05]], [[0, 1, 2, 3]], 0xf0dfa8, mat=2, keep=True); [p.box(.03, 1.0, .03, 0x7a4238, cx + (k - 1.5) * lw / 4, y + 1.05, f - .03, bev=0) for k in range(4)]; [p.box(lw, .03, .03, 0x7a4238, cx, y + 1.05 + k * .25, f - .025, bev=0) for k in range(1, 4)]
                    p.box(bw + .5, .18, .62, 0xa3a89c, 0, y - .02, f + .24, bev=.04); [p.lathe([(0, 0), (.05, 0), (.05, .02), (0, .03)], 8, 0xb8924e) for k in range(0)]
                else:
                    wy, wh = y + .78 + (.08 if i else 0), 1.10 - (.16 if i else 0); ww = (bw - .16) * (.52 if i else .80);      # pale wall is left to see round every window
                    p.box(bw - .02, .46, .07, 0xe6ddc0 if i % 2 == 0 else 0xdcd3b4, x, y + .28, f - .10, bev=.015); p.box(bw - .22, .26, .05, 0xcfc7a8, x, y + .38, f - .06, bev=.02)
                    p.box(ww, wh, .04, 0x343c3a, x, wy, f - .11, bev=0); p.add([[x - ww / 2, wy, f - .075], [x + ww / 2, wy, f - .075], [x + ww / 2, wy + wh, f - .075], [x - ww / 2, wy + wh, f - .075]], [[0, 1, 2, 3]], 0xf0dfa8, mat=2, keep=True); [p.box(.08, wh + .1, .13, LQ, x + e * ww / 2, wy - .05, f - .04, bev=.015) for e in (-1, 1)]; [p.box(ww + .1, .08, .13 if e else .24, LQ, x, wy + (wh if e else -.07), f - .04 + (0 if e else .04), bev=.015) for e in (0, 1)]
                    k = (i + q + s) % 2
                    for e in range(1, 5): p.box(.03, wh, .035, LQ, x - ww / 2 + ww * e / 5, wy, f - .055, bev=0)
                    for e in ((1, 2, 3, 4) if k else (1, 4)): p.box(ww, .03, .035, LQ, x, wy + wh * e / 5, f - .050, bev=0)
                    if not k: p.push(x, wy + wh / 2, f - .045, 0, 0, math.pi / 4); p.box(.40, .40, .035, LQ, 0, -.20, 0, bev=0); p.box(.30, .30, .045, 0xf0dfa8, 0, -.15, 0, bev=0, mat=2); p.pop()
            p.pop()
        for a in (-1, 1):
            for b in (-1, 1): p.push(a * f, y, b * f); p.cyl(.22, .20, .14, 10, 0xa3a89c, 0, -.02, 0, bev=.03); p.cyl(.155, .14, h - .1, 10, LQ, 0, .1, 0, bev=.01); [p.lathe([(.16, e), (.175, e + .02), (.175, e + .08), (.16, e + .1)], 10, 0xb8924e) for e in (.34, h - .66)]; p.pop()
@part('pagodaB', seed=142, reach=.35, gutter=1, ao=.32, ground=False)
def _(p):
    storeys(p, (2, 3))
    p.lathe([(.55, 16.55), (.62, 16.72), (.48, 16.95), (.22, 17.05), (.16, 17.2)], 12, 0xb8924e, ang=40); [p.lathe([(.07, 17.24 + e * .30), (.34 - e * .045, 17.28 + e * .30), (.36 - e * .045, 17.34 + e * .30), (.07, 17.40 + e * .30)], 12, [OCHRE, 0xb8924e][e % 2], ang=40) for e in range(5)]; p.lathe([(.08, 16.9), (.06, 19.2), (.13, 19.32), (.10, 19.5), (0, 19.8)], 8, OCHRE)
    for a in (-1, 1):
        for b in (-1, 1): p.tube([[0, 19.1, 0], [a * .75, 17.6, b * .75], [a * 1.7, 16.55, b * 1.7]], .018, 4, 0x8a7a4a)
# ------------------------------------------------------------------ the claims pavilion: eight posts, a striped cloth, and the desk where land is written down
@part('pavilion', seed=139, reach=.8, gutter=1, ao=.7)
def _(p):
    n = 8; at = lambda a, r, y: np.array([math.sin(a) * r, y, math.cos(a) * r]); p.lathe([(0, -.25), (5.96, -.25), (6.02, -.05), (5.90, .06), (0, .06)], 32, MORTAR, ang=40)
    for r0, r1, m in ((.25, 1.5, 7), (1.53, 2.9, 13), (2.93, 4.35, 19), (4.38, 5.94, 25)):
        o = p.r.random()
        for i in range(m): g = .02 / r1; p.add([at(a, r, y) for r, y in ((r0, .10), (r1, .10), (r1 + .015, .05)) for a in np.linspace((i + o) / m * TAU + g, (i + 1 + o) / m * TAU - g, 3)], [[3, 4, 1, 0], [4, 5, 2, 1], [6, 7, 4, 3], [7, 8, 5, 4]], GREY[int(p.r.random() * 4)], 20)
    R, E, H = 5.2, 3.2, 6.4
    for i in range(n):
        a, b = i / n * TAU, (i + 1) / n * TAU; A = at(a, 4.4, .1); p.push(*A, 0, a); p.box(.46, .26, .46, PALE[i % 2], 0, -.04, 0, bev=.06); p.lathe([(.12, .2), (.13, .5), (.10, .8), (.10, 2.4), (.13, 2.7), (.14, 2.85), (.10, 2.95), (.10, 3.4)], 9, DARK, ang=50); [p.beam([s * .05, 2.55, 0], [s * .62, 3.28, .0], .09, DARK) for s in (-1, 1)]; p.lathe([(.115, 1.5), (.13, 1.52), (.13, 1.72), (.115, 1.74)], 9, ROPE); p.pop(); p.beam(at(a, 4.4, 3.42), at(b, 4.4, 3.42), .16, dim(WOOD, .9), bev=.03); p.beam(at(a, .2, 6.15), at(a, 4.45, 3.52), .10, WOOD)
        c = T1() if i % 2 else T(); G = []; m = 5                              # the cloth hangs a little between its ropes
        for r in range(m + 1): t = r / m; q = lerp(.16, R, t); y = H - (H - E) * t ** .88; G.append([list(at(lerp(a, b, u), q * (1 - .045 * math.sin(u * math.pi) * t), y - .16 * math.sin(t * math.pi) * math.sin(u * math.pi) - .05 * math.sin(u * math.pi) * t)) for u in (0, .33, .67, 1)])
        p.sheet(G[::-1], c, mat=3); U = np.linspace(0, 1, 9); tp = lambda u: at(lerp(a, b, u), R * (1 - .045 * math.sin(u * math.pi)), E - .05 * math.sin(u * math.pi)); p.sheet([[list(tp(u) * np.array([1.012, 1, 1.012]) + [0, -(.34 + .14 * abs(math.sin(u * 2 * math.pi))), 0]) for u in U], [list(tp(u) * np.array([1.010, 1, 1.010]) + [0, -(.27 + .14 * abs(math.sin(u * 2 * math.pi))), 0]) for u in U], [list(tp(u) * np.array([1.003, 1, 1.003]) + [0, .015, 0]) for u in U]], [OCHRE] * 8 + [T1() if i % 2 == 0 else T()] * 8, mat=3)
        p.tube([at(a, .14, H + .02), at(a, R * .5, H - (H - E) * .5 ** .88 + .02), at(a, R * 1.005, E + .02)], .026, 4, ROPE); p.tube([at(a, R, E), at(a, R + .75, .02)], .02, 4, ROPE); p.beam(at(a, R + .68, .3), at(a, R + .82, -.25), .07, WOOD)
    p.lathe([(.26, -.05), (.26, .30), (.18, .36), (.16, 6.3), (.30, 6.34), (.32, 6.5), (.14, 6.75), (.13, 10), (.10, 13.9), (.15, 13.95), (.12, 14.1), (0, 14.2)], 10, [GREY[1], GREY[2], DARK, DARK, 0xb8924e, 0xb8924e, DARK, DARK, 0xb8924e, 0xb8924e, 0xb8924e], ang=40); [p.lathe([(.15, y), (.175, y + .02), (.175, y + .2), (.15, y + .22)], 10, ROPE) for y in (1.7, 8.4, 11.2)]
    # the desk: 2.6 by 1.1 round (.4, 2.2), papers on it, a rack of rolled sheets behind, a map on an easel
    p.push(.4, .1, 2.2); p.box(2.6, .09, 1.1, 0x9a7350, 0, .88, 0, bev=.025); p.box(2.4, .16, .9, DARK, 0, .73, 0, bev=.02); [p.box(.11, .8, .11, DARK, a * 1.15, 0, b * .42, bev=.02) for a in (-1, 1) for b in (-1, 1)]; p.box(2.34, .62, .05, WOOD, 0, .16, .43, bev=.012); [p.box(.05, .62, .07, DARK, x, .16, .45, bev=.01) for x in (-.6, 0, .6)]; [p.box(.62, .13, .04, 0x8b6646, x, .75, -.455, bev=.01) for x in (-.75, 0, .75)]; [p.blob(.028, 0xb8924e, x, .81, -.49, det=0, lump=0) for x in (-.75, 0, .75)]
    for i, (x, z, w, d, h, c, r) in enumerate(((-.95, .1, .42, .56, .13, 0x7c3430, .1), (-.95, .08, .38, .5, .06, 0x46586a, -.2), (-.3, -.12, .5, .38, .012, 0xf2e6cc, .15), (-.18, .02, .5, .38, .010, 0xe9dcc0, -.2), (.35, .05, .44, .56, .07, 0xe9dcc0, .06))): p.box(w, h, d, c, x, .97 + (.13 if i == 1 else .012 * (i == 3)), z, ry=r, bev=.008)
    p.cyl(.06, .05, .10, 8, 0x2f3440, .72, .97, -.2); p.tube([[.72, 1.02, -.2], [.80, 1.32, -.28]], .010, 4, 0xe9dcc0); p.cyl(.04, .05, .10, 8, 0x9c4a40, .92, .97, -.05); [p.tube([[1.0 + i * .07, 1.0 + (i % 2) * .05, -.35], [.92 + i * .07, 1.0 + (i % 2) * .05, .35]], .034, 6, [0xf2e6cc, 0xe0d2b0, 0xe9dcc0][i], ang=50) for i in range(3)]; p.pop()
    p.push(.4, .1, .95); p.cyl(.19, .17, .06, 10, 0x9a7350, 0, .46, 0); [p.beam([math.cos(a) * .10, .46, math.sin(a) * .10], [math.cos(a) * .2, 0, math.sin(a) * .2], .045, DARK) for a in (0, 2.1, 4.2)]; p.pop()
    p.push(2.55, .1, -1.6, 0, -2.2); [p.beam([s * .62, 0, .12], [s * .40, 2.05, -.12], .07, DARK) for s in (-1, 1)]; p.beam([0, 0, -.72], [0, 1.95, -.14], .07, DARK); p.box(1.6, .07, .16, WOOD, 0, .72, .10, bev=.015); p.push(0, .80, .055, -.12); p.box(1.5, 1.1, .035, 0x9a7350, 0, 0, -.02, bev=.01); p.box(1.38, .98, .015, 0xf2e6cc, 0, .06, .01, bev=0); [p.tube([[-.66 + .13 * i, .42 + .30 * math.sin(i * .55 + k) * .6 + k * .20, .024] for i in range(11)], .009, 3, [0x35507e, 0x7c4a3e][k % 2]) for k in range(3)]; p.slab([(-.05, -.06), (.05, -.06), (0, .05)], .01, 0x9c3a30, .28, .62, .03, bev=0); p.pop(); p.pop()
# ------------------------------------------------------------------ the ferry pole: a mark to steer by, with a nest at 13.6
@part('ferrypole', seed=140, reach=.5, gutter=1, ao=.85)
def _(p):
    R = lambda y: lerp(.34, .20, (y + 1) / 15); PL = 0x7a4b3a; P = [(R(y), y) for y in np.linspace(-1, 14, 11)]; p.lathe(P + [(0, 14.02)], 8, PL, ang=30)
    for i in range(9): a = i / 9 * TAU + p.j(.15); r = .74 + p.j(.08); p.box(.46 + p.j(.08), .42 + p.j(.10), .40, GREY[i % 4], math.sin(a) * r, -.16, math.cos(a) * r, ry=a, bev=.08, wob=.9)
    for i in range(3): a = i / 3 * TAU + .5; p.beam([math.sin(a) * 1.2, -.3, math.cos(a) * 1.2], [math.sin(a) * .25, 2.1, math.cos(a) * .25], .16, DARK, bev=.03)
    p.lathe([(.36, 1.95), (.40, 1.98), (.40, 2.26), (.36, 2.3)], 9, ROPE)
    for i in range(6):
        y = 3 + i * 1.8; r = R(y) + .01; p.lathe([(r, y), (r + .05, y + .02), (r + .04, y + .48), (r, y + .5)], 8, [0xcf5f45, 0xf2e6cc][i % 2], ang=30); [p.lathe([(r + .02, y + e), (r + .055, y + e + .02), (r + .055, y + e + .07), (r + .02, y + e + .09)], 8, ROPE) for e in (-.10, .52)]
        a = i * 2.4 + .4; p.beam([-math.sin(a) * .42, y + 1.1, -math.cos(a) * .42], [math.sin(a) * .42, y + 1.1, math.cos(a) * .42], .07, WOOD, bev=.015); a += 1.2; p.beam([-math.sin(a) * .42, y + .75, -math.cos(a) * .42], [math.sin(a) * .42, y + .75, math.cos(a) * .42], .07, WOOD, bev=.015)
    Y = 13.6                                                                # the nest: arms, boards, a low rail, four carved vanes that turn the wind to sound
    for i in range(6): a = i / 6 * TAU; p.push(0, 0, 0, 0, a); p.beam([0, 12.8, .20], [0, 13.5, .86], .09, DARK); p.box(.11, .13, .95, DARK, 0, 13.46, .55, bev=.02); p.pop()
    planks(p, 1.9, 1.9, BOARDS, 0, Y, 0, 7, .12); [p.box(2.0, .10, .10, DARK, 0, Y - .06, s * .93, bev=.02) for s in (-1, 1)]; [p.box(.10, .10, 2.0, DARK, s * .93, Y - .06, 0, bev=.02) for s in (-1, 1)]; q = .88; rail(p, [(-q, Y + .1, -q), (q, Y + .1, -q), (q, Y + .1, q), (-q, Y + .1, q), (-q, Y + .1, -q)], .52, DARK, .07, .07)
    for i in range(4): a = i / 4 * TAU + math.pi / 4; p.push(math.sin(a) * .30, 11.5, math.cos(a) * .30, 0, a - math.pi / 2); p.slab([(0, 0), (.62, .16), (.86, .48), (.70, .52), (.50, .42), (.56, .72), (.40, .74), (.24, .54), (0, .62)], .05, [0xd9c9a4, 0xcf5f45][i % 2], bev=.012); p.pop()
    p.tube([[.30, 12.9, .2], [.62, 12.6, .35], [.62, 12.2, .35]], .016, 4, ROPE); p.lathe([(0, .26), (.13, .22), (.17, .02), (.20, 0), (.16, .18), (.10, .30), (0, .32)], 9, 0xa8854a, .62, 11.9, .35, ang=50)
# ------------------------------------------------------------------ the signal tower behind the ring: 7.4 to the deck, an iron basket on it, two arms that speak by day
@part('beacon', seed=141, reach=.6, gutter=1, ao=.85)
def _(p):
    L = [(-1, -1), (1, -1), (1, 1), (-1, 1)]; k = lambda y: lerp(1.5, .7, (y - 1.2) / 6.2); drum(p, lambda y: 2.62 - .22 * (y + .3), -.3, 1.2, .5, 1.0, GREY, seg=20); n = 14; [p.add([(math.sin(a) * r, 1.22, math.cos(a) * r) for r in (.2, 2.26) for a in ((i + .03) / n * TAU, (i + .97) / n * TAU)], [[2, 3, 1, 0]], GREY[i * 3 % 4], 20) for i in range(n)]; p.lathe([(2.2, 1.18), (2.38, 1.18), (2.36, 1.32), (2.1, 1.32)], 20, 0xb3aa9a, ang=40)
    for a, c in L: p.box(.52, .30, .52, PALE[(a + c) % 2], a * 1.5, 1.15, c * 1.5, bev=.05); p.beam([a * 1.52, 1.3, c * 1.52], [a * .7, 7.4, c * .7], .25, DARK, bev=.04); [p.box(.32, .16, .32, ROPE, a * k(y), y, c * k(y), bev=.05) for y in (3.1, 5.2)]
    for y0, y1 in ((1.5, 3.2), (3.2, 5.3), (5.3, 7.2)):
        for q in range(4): (a, c), (b, d) = L[q], L[(q + 1) % 4]; p.beam([a * k(y1), y1, c * k(y1)], [b * k(y1), y1, d * k(y1)], .15, WOOD, bev=.025); p.beam([a * k(y0), y0 + .1, c * k(y0)], [b * k(y1), y1 - .1, d * k(y1)], .10, DARK, bev=.02); p.beam([b * k(y0) * .97, y0 + .1, d * k(y0) * .97], [a * k(y1) * .97, y1 - .1, c * k(y1) * .97], .10, DARK, bev=.02)
    [p.beam([s * .24, 1.2, -1.92], [s * .24, 7.9, -.98], .075, WOOD) for s in (-1, 1)]; [p.beam([-.26, lerp(1.2, 7.4, t), lerp(-1.92, -1.05, t)], [.26, lerp(1.2, 7.4, t), lerp(-1.92, -1.05, t)], .05, BOARDS[i % 4]) for i, t in enumerate(np.linspace(.05, .97, 15))]
    planks(p, 2.7, 2.7, BOARDS, 0, 7.4, 0, 9, .16); [p.box(2.8, .18, .14, DARK, 0, 7.28, s * 1.28, bev=.03) for s in (-1, 1)]; [p.box(.14, .18, 2.7, DARK, s * 1.28, 7.28, 0, bev=.03) for s in (-1, 1)]
    F = 0x4a4c50; p.lathe([(.5, 7.52), (.86, 7.56), (.90, 7.66), (1.06, 7.80), (1.10, 7.92), (.95, 7.92), (.75, 7.70), (0, 7.68)], 14, F, ang=40)
    for i in range(10): e = i / 10 * TAU; p.tube([[math.cos(e) * 1.0, 7.85, math.sin(e) * 1.0], [math.cos(e) * 1.27, 8.35, math.sin(e) * 1.27], [math.cos(e) * 1.30, 8.8, math.sin(e) * 1.30], [math.cos(e) * 1.42, 9.10, math.sin(e) * 1.42]], [.055, .05, .05, .03], 6, F)
    [p.tube([[math.cos(t) * r, y, math.sin(t) * r] for t in np.linspace(0, TAU, 21)], .05, 6, F, cap=False) for y, r in ((8.3, 1.26), (8.8, 1.31))]
    for i in range(7): a = i * 1.9; p.tube([[math.sin(a) * .75, 7.85, math.cos(a) * .75], [math.sin(a) * .2, 8.6, math.cos(a) * .2], [-math.sin(a) * .22, 9.2, -math.cos(a * 1.3) * .22]], [.10, .11, .08], 7, [0x6b5341, 0x5c483b, 0x7a604b][i % 3], lump=.06)
    for s, an, Ln in ((-1, .62, 3.3), (1, -.28, 3.0)):                        # slats on an arm
        o = np.array([s * .8, 5.9, 1.15]); d = np.array([s * math.cos(an), math.sin(an), 0]); u = np.array([-math.sin(an) * s, math.cos(an), 0]); p.beam(o - d * .7, o + d * Ln, .15, DARK, bev=.03); p.cyl(.20, .20, .34, 10, 0xb8924e, o[0], o[1], o[2] - .17, rx=math.pi / 2, bev=.03); p.beam([-1.0, 5.9, 1.0], [1.0, 5.9, 1.0], .18, DARK) if s > 0 else None
        for i in range(5): c = o + d * Ln * (.44 + i * .13) + [0, 0, .06]; w = .46 + .07 * i; p.push(*c, 0, 0, math.atan2(d[1], d[0])); p.box(.34, 2 * w, .05, 0xd8c8a4 if i % 3 != 1 else 0x9c4a40, 0, -w, .03, bev=.015); p.pop()
        e = o + d * Ln * .5; p.beam(e + u * .34 + [0, 0, .11], o + d * Ln * .99 + u * .60 + [0, 0, .11], .05, DARK); p.beam(e - u * .34 + [0, 0, .11], o + d * Ln * .99 - u * .60 + [0, 0, .11], .05, DARK); p.tube([o - d * .6, [s * .5, 3.0, 1.35], [s * .5, 1.4, 1.6]], .02, 4, ROPE)
