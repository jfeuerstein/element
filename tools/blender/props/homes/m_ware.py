"""What people hang on their walls and stand in their corners. Everything that hangs has its back on the wall at z = 0 and its top at y = 0; everything that stands has its back at z = 0 too."""
from kit import *
from m_home import OAK, OLD, PALE, IRON, REED, STRAW, BRASS, FR, T0, T1
PAPER, INK, WASH, FAINT = 0xeae0c4, 0x3f4446, 0x8d9a98, 0xbfc2b2
def flat(p, P, z, col): p.add([[x, y, z] for x, y in P], [list(range(len(P)))], col, keep=True)
def ridge(p, w, y0, tops, z, col): # hills as a painter lays them down: one wash with a top edge
    n = len(tops); P = [[-w / 2, y0]] + [[w / 2, y0]] + [[w / 2 - w * i / (n - 1), t] for i, t in enumerate(tops[::-1])]
    for i in range(n - 1): a, b = -w / 2 + w * i / (n - 1), -w / 2 + w * (i + 1) / (n - 1); flat(p, [[a, y0], [b, y0], [b, tops[i + 1]], [a, tops[i]]], z, col)
def disc(p, x, y, r, z, col, n=14): flat(p, [[x + r * math.cos(i / n * TAU), y + r * math.sin(i / n * TAU)] for i in range(n)], z, col)
def stroke(p, P, w, z, col): # a brush stroke that swells and dries out
    n = len(P)
    for i in range(n - 1):
        (a, b), (c, d) = P[i], P[i + 1]; l = math.hypot(c - a, d - b) or 1; nx, ny = -(d - b) / l, (c - a) / l; f = lambda k: w * (.35 + .65 * math.sin(math.pi * min(1, (k + .4) / (n + .2)))); u, v = f(i), f(i + 1)
        flat(p, [[a - nx * u, b - ny * u], [c - nx * v, d - ny * v], [c + nx * v, d + ny * v], [a + nx * u, b + ny * u]], z, col)
def hung(p, w, h): # silk round paper, a rod below with two knobs, a cord above: T0 the silk
    p.sheet([[[-w / 2 + w * i / 4, -h * j / 8, .022 + .012 * math.sin(j / 8 * math.pi) + .003 * math.sin(i * 2 + j)] for j in range(8, -1, -1)] for i in range(5)], T0(1.), .006); p.box(w + .03, .028, .03, OLD, 0, -.012, .022, bev=.008)
    p.push(0, -h - .012, .03, 0, 0, math.pi / 2); p.cyl(.019, .019, w + .12, 8, FR, 0, -(w + .12) / 2, 0); p.pop()
    for s in (-1, 1): p.push(s * (w / 2 + .055), -h - .012, .03, 0, 0, math.pi / 2); p.cyl(.027, .027, .03, 8, BRASS, 0, -.015, 0); p.pop(); p.tube([[s * w * .3, .012, .022], [s * w * .12, .09, .014], [0, .115, .012]], .005, 4, 0x8a4a38)
@part('scrollA', seed=701, reach=.15, gutter=1)                                  # the river between hills, a boat on it: .56 by 1.5
def _(p):
    w, h = .56, 1.5; hung(p, w, h); z = .050; flat(p, [[-.215, -1.30], [.215, -1.30], [.215, -.24], [-.215, -.24]], z, PAPER); g = p.r.random
    ridge(p, .43, -.78, [-.62, -.50, -.40, -.44, -.36, -.52, -.60, -.56], z + .003, FAINT); disc(p, .10, -.36, .045, z + .002, 0xc8664a); ridge(p, .43, -.92, [-.70, -.66, -.76, -.82, -.86, -.84, -.74, -.68], z + .006, WASH); ridge(p, .43, -1.30, [-1.02, -1.0, -1.08, -1.16, -1.22, -1.24, -1.22, -1.18], z + .010, INK)
    for k, (x, y, l) in enumerate(((-.02, -.97, .16), (.06, -1.02, .22), (.0, -1.07, .12), (.10, -1.13, .10))): stroke(p, [[x - l / 2, y], [x - l / 6, y + .004], [x + l / 6, y - .003], [x + l / 2, y + .002]], .0045, z + .008, WASH)
    stroke(p, [[.02, -.985], [.05, -.998], [.09, -.998], [.13, -.982]], .010, z + .011, INK); stroke(p, [[.075, -.99], [.078, -.93], [.082, -.90]], .004, z + .011, INK); flat(p, [[.082, -.905], [.082, -.975], [.122, -.965]], z + .011, 0xa8543c)
    for x, y in ((-.16, -.985), (-.12, -.985), (-.185, -.99)): stroke(p, [[x, y - .05], [x + .004, y], [x + .012, y + .05]], .004, z + .013, INK); [stroke(p, [[x - .026 + .010 * q, y + .02 + q * .018], [x + .01, y + .028 + q * .018], [x + .042 - .010 * q, y + .018 + q * .018]], .007, z + .014, INK) for q in range(3)]
    flat(p, [[-.19, -.30], [-.165, -.30], [-.165, -.335], [-.19, -.335]], z + .005, 0xa33c2c)
@part('scrollB', seed=702, reach=.15, gutter=1)                                  # one heron among reeds: .5 by 1.35
def _(p):
    w, h = .50, 1.35; hung(p, w, h); z = .050; flat(p, [[-.19, -1.17], [.19, -1.17], [.19, -.22], [-.19, -.22]], z, PAPER); disc(p, -.05, -.48, .105, z + .003, 0xd9b98a, 18)
    for i in range(7): x = -.17 + i * .052 + p.j(.01); t = -.62 - .22 * p.r.random(); b = p.j(.05); stroke(p, [[x, -1.15], [x + b * .3, (t - 1.15) / 2 - .1], [x + b, t]], .005, z + .005, WASH if i % 2 else INK)
    for i in range(5): x = -.15 + i * .07; stroke(p, [[x, -1.0], [x + .04, -.93], [x + .10, -.92 - .02 * i]], .006, z + .006, WASH)
    B = 0x55626a; stroke(p, [[.03, -.98], [.045, -.85], [.05, -.76]], .0045, z + .008, INK); stroke(p, [[.06, -.98], [.065, -.86], [.062, -.77]], .0045, z + .008, INK); flat(p, [[-.03, -.76], [.03, -.79], [.085, -.77], [.13, -.70], [.09, -.68], [.03, -.67], [.0, -.69]][::1], z + .010, B); stroke(p, [[.02, -.69], [-.025, -.62], [.0, -.55], [-.02, -.50]], .013, z + .010, B); disc(p, -.026, -.492, .019, z + .011, B, 10); stroke(p, [[-.035, -.492], [-.08, -.505], [-.115, -.512]], .006, z + .011, 0xb07a3a); stroke(p, [[-.02, -.478], [.03, -.465], [.06, -.478]], .004, z + .011, INK)
    flat(p, [[.135, -1.08], [.16, -1.08], [.16, -1.115], [.135, -1.115]], z + .005, 0xa33c2c)
@part('scrollC', seed=703, reach=.15, gutter=1)                                  # three big strokes, nobody is sure which word: .42 by 1.2
def _(p):
    w, h = .42, 1.2; hung(p, w, h); z = .050; flat(p, [[-.155, -1.03], [.155, -1.03], [.155, -.20], [-.155, -.20]], z, PAPER)
    stroke(p, [[-.09, -.36], [-.02, -.335], [.05, -.345], [.10, -.37]], .021, z + .005, 0x2e2f33); stroke(p, [[.03, -.29], [.02, -.42], [-.02, -.55], [-.10, -.66]], .022, z + .006, 0x2e2f33); stroke(p, [[-.03, -.50], [.03, -.58], [.09, -.66], [.115, -.68]], .024, z + .008, 0x2e2f33); stroke(p, [[-.10, -.80], [.0, -.775], [.05, -.80], [-.02, -.87], [-.05, -.93], [.02, -.945], [.10, -.90]], .015, z + .005, 0x2e2f33)
    flat(p, [[.10, -.965], [.13, -.965], [.13, -1.0], [.10, -1.0]], z + .005, 0xa33c2c)
def jar(p, x, y, z, r, h, c, lid=True): p.lathe([(0, 0), (r * .62, 0), (r * .98, h * .35), (r, h * .55), (r * .7, h * .84), (r * .52, h * .9), (r * .56, h)] + ([(r * .56, h)] if not lid else []), 12, [dim(c, .85), c, c, dim(c, 1.06), dim(c, 1.12), dim(c, .8)], x, y, z, ang=60, wob=.02); lid and p.cyl(r * .60, r * .5, h * .12, 10, 0xb8a27a, x, y + h, z, bev=.006)
@part('wallshelf', seed=711, reach=.25, gutter=1)                                # two boards, 1.2 wide, .78 high, with what a household keeps; T0, T1 two glazes
def _(p):
    for s in (-1, 1): p.box(.05, .78, .20, OLD, s * .575, -.78, .11, bev=.012); p.box(.035, .05, .16, FR, s * .575, -.80, .10)
    for y in (-.74, -.36): p.box(1.10, .03, .21, OAK, 0, y, .11, bev=.007); p.box(1.10, .035, .016, OLD, 0, y + .028, .21, bev=.005)
    p.box(1.26, .045, .25, OLD, 0, -.02, .125, bev=.012); jar(p, -.42, -.71, .11, .075, .20, T0(1.)); jar(p, -.25, -.71, .12, .055, .15, T1(1.)); jar(p, -.10, -.71, .10, .062, .23, 0x7a6a58); jar(p, .06, -.71, .12, .05, .12, T0(1.18), False)
    for i, c in enumerate((0xa8543c, 0xd8c8a0, 0x4d6864)): p.box(.27 - i * .02, .034, .16, c, .33 + p.j(.01), -.71 + i * .035, .11, ry=p.j(.06), bev=.012)
    p.box(.30, .15, .16, 0x9a6f4c, -.37, -.33, .11, bev=.01); p.box(.32, .03, .18, 0x865d3e, -.37, -.18, .11, bev=.008); p.box(.04, .05, .01, BRASS, -.37, -.25, .195, bev=0); jar(p, -.10, -.33, .11, .05, .16, T1(.9)); jar(p, .03, -.33, .10, .042, .11, T0(1.))
    for i, (w, c) in enumerate(((.036, 0x7a3b34), (.03, 0xcbb98e), (.042, 0x3f5f6e), (.028, 0xb59a62), (.036, 0x5a5048))): p.box(w - .003, .20 - .02 * (i % 3), .15, c, .20 + i * .04, -.33, .11, rz=.0 if i < 4 else -.16, bev=.004)
@part('pegs', seed=712, reach=.2, gutter=1)                                      # a rail with five pegs, 1.3 long: a straw hat, a bag, a ladle, a coil, a brush. T0 the bag
def _(p):
    p.box(1.34, .10, .03, OLD, 0, -.05, .016, bev=.01)
    for i in range(5): p.push(-.54 + i * .27, 0, .03, math.pi / 2 - .2); p.cyl(.013, .017, .09, 7, PALE, bev=.004); p.pop()
    p.push(-.54, -.20, .055, math.pi / 2 - .14); p.lathe([(.235, 0), (.225, .012), (.12, .055), (.085, .075), (.075, .125), (.05, .145), (0, .15)], 20, [STRAW, dim(STRAW, 1.08), STRAW, 0x7a3b34, dim(STRAW, 1.05), STRAW], ang=50, wob=.01); p.pop()
    p.sheet([[[-.27 + (-.10 + .2 * a / 5) * (1 + .22 * math.sin(b / 5 * math.pi)), -.17 - .27 * b / 5, .035 + .055 * math.sin(math.pi * a / 5) * (.35 + .65 * b / 5)] for b in range(5, -1, -1)] for a in range(6)], T0(1.), .008); p.tube([[-.355, -.18, .05], [-.30, -.06, .06], [-.27, -.005, .085], [-.24, -.06, .06], [-.185, -.18, .05]], .009, 5, T0(.72))
    p.tube([[0, .0, .09], [0, -.10, .07], [.003, -.34, .06]], .010, 6, PALE); p.push(.003, -.395, .062, .2); p.lathe([(0, 0), (.035, .005), (.056, .035), (.060, .062), (.052, .062), (.04, .02), (0, .012)], 12, 0x9a7a58); p.pop()
    for k in range(4): p.tube([[.27 + (.075 + .008 * k) * math.sin(a), -.10 - (.10 + .012 * k) * (1 - math.cos(a)) * .9, .05 + .012 * k * math.cos(a * 2)] for a in [i / 14 * TAU for i in range(15)]], .011, 5, dim(0xb5a272, .92 + .06 * k), cap=False)
    p.tube([[.54, 0, .09], [.54, -.16, .06]], .012, 6, 0x8a6a49); p.lathe([(.018, 0), (.028, -.02), (.05, -.16), (.044, -.165), (0, -.14)][::-1], 10, STRAW, .54, -.16, .06)
@part('herbs', seed=713, reach=.2, gutter=1)                                     # a cord with bundles on it, 1.5 long: it hangs from y = 0
def _(p):
    C = [[-.75 + 1.5 * i / 10, -.09 * math.sin(math.pi * i / 10), .06] for i in range(11)]; p.tube(C, .007, 5, 0x9a8558)
    for i, (x, l, c, n) in enumerate(((-.60, .34, 0x7f8d58, 7), (-.38, .28, 0xa9986a, 6), (-.16, .40, 0x5f7a50, 8), (.07, .26, 0xb06a4a, 6), (.29, .36, 0x8c9a62, 7), (.52, .30, 0x8a6f8c, 7))):
        y = -.09 * math.sin(math.pi * (x + .75) / 1.5); p.cyl(.017, .017, .03, 7, 0xb9a06a, x, y - .055, .06, bev=.004)
        for k in range(n): a = k / n * TAU + i; q = .02 + .055 * p.r.random(); L = l * (.8 + .3 * p.r.random()); e = [x + math.cos(a) * q, y - .05 - L, .06 + math.sin(a) * q * .7]; p.tube([[x + math.cos(a) * .008, y - .03, .06], [x + math.cos(a) * q * .55, y - .05 - L * .55, .06 + math.sin(a) * q * .4], e], .0045, 4, dim(c, .85)); p.blob(.026 + .012 * p.r.random(), dim(c, .9 + .25 * p.r.random()), e[0], e[1] + L * .10, e[2], sy=2.3, det=1); p.blob(.022, dim(c, 1.05), (e[0] + x) / 2, y - .05 - L * .62, .06, sy=2.0, det=1)
@part('garlic', seed=714, reach=.15, gutter=1)                                   # a plait of bulbs, .8 long
def _(p):
    p.tube([[0, 0, .05], [.01, -.2, .05], [-.01, -.5, .05], [0, -.62, .05]], .018, 6, 0xb9a878, lump=.2)
    for i in range(14): y = -.10 - i * .048; s = (-1) ** i; x = s * .038 + p.j(.008); c = [0xe9dfc8, 0xe0d3bb, 0xd9c2b4][i % 3]; p.push(x, y, .068 + .012 * (i % 3), .4, 0, s * -.7); p.lathe([(0, -.036), (.028, -.030), (.040, -.004), (.026, .022), (.008, .034), (.006, .055)], 9, c, ang=60, flute=.05); p.pop()
@part('screen', seed=721, reach=.35, ground=True)                                # a folding screen of three leaves, 1.65 high and about 1.9 wide: hills at evening run across them. T0 the frame
def _(p):
    H = 1.65; W = .66; tops = [.62, .74, .92, 1.02, .90, .78, .84, 1.0, 1.16, 1.06, .88, .76, .70, .80, .94, .86, .72, .60, .56]; low = [.40, .36, .42, .52, .58, .50, .40, .34, .38, .46, .54, .62, .58, .46, .38, .34, .42, .50, .46]; x, z = -.93, .02
    for k in range(3):
        a = (.34, -.36, .34)[k]; p.push(x, 0, z, 0, a, 0); z0 = .012
        for q in (0, 1): p.box(.045, H, .034, T0(1.), .022 + q * (W - .045), .02, 0, bev=.007)
        for y in (.05, H - .02): p.box(W - .08, .05, .032, T0(1.), W / 2, y, 0, bev=.006)
        p.box(W - .08, H - .1, .014, 0xd9c79c, W / 2, .08, 0, bev=0)
        for f in (1, -1):
            for i in range(6):
                u0, u1 = .045 + (W - .09) * i / 6, .045 + (W - .09) * (i + 1) / 6; s, e = k * 6 + i, k * 6 + i + 1
                for T, y0, c, d in ((tops, .10, 0xb9a684, .009), (low, .10, 0x7d7a6e, .011)):
                    P = [[u0, y0, d], [u1, y0, d], [u1, T[e] + .22, d], [u0, T[s] + .22, d]]; P = P if f > 0 else [[a, b, -c2] for a, b, c2 in P][::-1]; p.add(P, [[0, 1, 2, 3]], c, keep=True)
        if k == 1: n = 18; [p.add([[.40 + .085 * math.cos(i / n * TAU * f), 1.36 + .085 * math.sin(i / n * TAU * f), f * .009] for i in range(n)], [list(range(n))], 0xb8583c, keep=True) for f in (1, -1)]
        for q in (0, 1):
            for y in (.04, H - .06): p.box(.05, .06, .04, BRASS, .022 + q * (W - .045), y, 0, bev=.004)
        x += math.cos(a) * W; z -= math.sin(a) * W; p.pop()
@part('drawers', seed=722, reach=.3, ground=True)                                # a chest that climbs like stairs: 1.5 wide, .42 deep, 1.44 high on its right. T0 the fronts
def _(p):
    for k in range(3):
        x = -.5 + k * .5; h = .48 * (k + 1); p.box(.50, h, .40, OLD, x, 0, .21, bev=.012); p.box(.54, .035, .44, OAK, x, h, .22, bev=.010)
        for j in range(k + 1):
            y = .05 + j * .48; n = 2 if (k + j) % 2 else 1
            for q in range(n):
                hh = .39 / n; p.box(.42, hh - .02, .022, T0(1. + .07 * ((k + j + q) % 3 - 1)), x, y + q * hh, .415, bev=.007); p.box(.11, .05, .008, IRON, x, y + q * hh + hh / 2 - .035, .428, bev=.003); p.tube([[x - .04, y + q * hh + hh / 2 - .01, .434], [x - .034, y + q * hh + hh / 2 - .038, .444], [x + .034, y + q * hh + hh / 2 - .038, .444], [x + .04, y + q * hh + hh / 2 - .01, .434]], .005, 5, IRON)
        for s in (-1, 1):
            for y in (.0, h - .05): p.box(.05, .05, .01, IRON, x + s * .225, y, .413, bev=.003)
    jar(p, -.55, .52, .2, .075, .21, T1(1.)); jar(p, -.38, .52, .24, .05, .13, 0x7a6a58)
    for i, c in enumerate((0x7a3b34, 0xcbb98e, 0x3f5f6e)): p.box(.20 - .01 * i, .035, .27, c, .0 + p.j(.015), .995 + i * .036, .2, ry=.12 * (i - 1), bev=.006)
@part('nested', seed=723, reach=.2, ground=True)                                 # baskets, one in the other, and a flat one that leans behind them
def _(p):
    p.push(.10, .30, .06, math.pi / 2 - .22); p.lathe([(0, 0), (.27, .004), (.30, .03), (.285, .034), (.26, .016), (0, .012)], 20, [0xb9a06a, 0xa98f58, 0x8e7546, 0xa98f58, 0xc4ac76]); p.pop()
    for x, z, r, y in ((-.14, .30, .20, 0), (-.13, .30, .185, .13), (-.15, .29, .17, .25)):
        for i in range(5): a0 = r * (.80 + .05 * i); p.lathe([(a0 - .012, 0), (a0 + .004, .012), (a0 + .010, .030), (a0 - .006, .046)], 16, dim(0xb59a62, .88 + .08 * ((i + int(y * 10)) % 3)), x, y + i * .044, z, wob=.015)
        p.lathe([(0, 0), (r * .8, .0)][::-1], 16, 0x8e7546, x, y + .02, z)
    p.tube([[-.15 + .19 * math.cos(a), .475 + .006 * math.sin(a * 3), .29 + .19 * math.sin(a)] for a in [i / 18 * TAU for i in range(19)]], .012, 5, 0x9a7f4c, cap=False)
@part('besom', seed=724, reach=.15, ground=True)                                 # a broom that leans against the wall
def _(p):
    a, b = [0, .30, .20], [.05, 1.42, .035]; p.beam(a, b, .026, PALE); P = np.array(a); u = np.array(b) - P; u /= np.linalg.norm(u)
    for i in range(13): q = i / 13 * TAU; r = .085 + .02 * p.r.random(); e = P - u * (.30 + .02 * p.r.random()) + [math.cos(q) * r * 1.35, 0, math.sin(q) * r * .7]; p.tube([P + u * .10 + [math.cos(q) * .014, 0, math.sin(q) * .014], P - u * .06 + [math.cos(q) * .035, 0, math.sin(q) * .022], e], .012, 4, dim(STRAW, .82 + .3 * p.r.random()))
    for k in (.0, .06): c = P + u * k; p.tube([c + [math.cos(t) * .036, 0, math.sin(t) * .030] for t in [i / 10 * TAU for i in range(11)]], .008, 5, 0x8a4a38, cap=False)
@part('fern', seed=725, reach=.25, ground=True)                                  # a plant with long leaves in a pot on a stand, .5 high the stand, 1.15 in all. T0 the pot
def _(p):
    for s, t in ((-1, -1), (1, -1), (-1, 1), (1, 1)): p.beam([s * .15, 0, .22 + t * .13], [s * .12, .42, .22 + t * .10], .032, OLD)
    p.box(.33, .03, .29, OAK, 0, .42, .22, bev=.008); p.box(.27, .025, .23, OLD, 0, .14, .22, bev=.006); p.lathe([(0, 0), (.085, 0), (.095, .02), (.135, .13), (.142, .19), (.150, .20), (.150, .225), (.128, .225), (.120, .19), (0, .185)], 16, [T0(.8), T0(.9), T0(1.), T0(1.), T0(1.1), T0(1.1), T0(1.1), 0x4a3c30, 0x4a3c30], 0, .45, .22)
    for i in range(17):
        q = i * 2.4 + p.j(.2); L = .36 + .22 * p.r.random(); up = .30 + .34 * ((i * 5) % 7) / 7; d = np.array([math.cos(q), 0, math.sin(q)]); s = np.array([-d[2], 0, d[0]]); w = .026 + .012 * p.r.random(); c = [0x5f8a56, 0x6f9a5e, 0x4f7a50, 0x86a864][i % 4]; G = []
        for k in range(6): t = k / 5; m = np.array([0, .64, .22]) + d * L * (t * .75 + .1) * (1 if d[2] > -.2 else .55) + [0, up * math.sin(t * 2.2) * .95, 0]; e = w * math.sin(math.pi * min(.97, t * .86 + .12)); G.append([m - s * e, m - [0, e * .35, 0], m + s * e])
        p.sheet([list(r) for r in np.array(G).transpose(1, 0, 2)], c, .004)
@part('kettle', seed=726, reach=.12, ground=True)                                # an iron kettle and three cups on a tray, .5 by .34
def _(p):
    p.box(.52, .018, .34, 0x7a3b34, 0, 0, 0, bev=.008); [p.box(.52, .03, .014, 0x8a4a38, 0, .01, s * .165, bev=.004) for s in (-1, 1)]; [p.box(.014, .03, .33, 0x8a4a38, s * .255, .01, 0, bev=.004) for s in (-1, 1)]
    p.lathe([(0, 0), (.065, 0), (.088, .03), (.092, .065), (.070, .10), (.040, .112), (.040, .118), (0, .122)], 16, 0x4a4b4a, -.12, .02, 0, ang=55); p.blob(.013, 0x3a3a3a, -.12, .150, 0); p.tube([[-.045, .06, 0], [-.01, .08, 0], [.005, .115, 0]], .012, 6, 0x4a4b4a); p.tube([[-.19, .115, 0], [-.19, .19, 0], [-.12, .225, 0], [-.05, .19, 0], [-.05, .115, 0]], .007, 6, 0x5a5048)
    for x, z, c in ((.10, .07, 0xc2b48e), (.18, -.02, 0x5f927c), (.09, -.09, 0xc2b48e)): p.lathe([(0, 0), (.022, 0), (.026, .008), (.036, .03), (.037, .052), (.031, .052), (.028, .02), (0, .012)], 12, c, x, .02, z)
@part('transom', seed=731, reach=.12, gutter=1)                                  # carved boards over a beam: waves and two clouds sawn out, 1.8 by .34
def _(p):
    w, h = 1.8, .34; [p.box(w, .035, .05, OLD, 0, y, .025, bev=.008) for y in (0, h - .035)]; [p.box(.04, h - .05, .05, OLD, x, .03, .025, bev=.006) for x in (-w / 2 + .02, 0, w / 2 - .02)]
    for s in (-1, 1):
        for i in range(4):
            x = s * (.12 + i * .20) + (.0 if s > 0 else -.0); r = .095 + .012 * (i % 2)
            for k in range(3): R = r * (1 - .30 * k); p.tube([[x + R * math.cos(a), .045 + R * 1.05 * math.sin(a), .022] for a in [math.pi * j / 9 for j in range(10)]], .011, 5, [OAK, PALE, OAK][k])
        p.tube([[s * .20, .235, .022], [s * .30, .275, .022], [s * .42, .245, .022], [s * .54, .285, .022], [s * .68, .245, .022], [s * .80, .255, .022]], .013, 5, PALE)
@part('stack', seed=732, reach=.12, ground=True)                                 # books and papers on the floor or a table, .3 by .36
def _(p):
    y = 0
    for i, (w, h, d, c) in enumerate(((.27, .042, .34, 0x5a4a5a), (.25, .034, .33, 0x7a3b34), (.27, .05, .32, 0x3f5f6e), (.22, .028, .30, 0xb59a62), (.23, .036, .29, 0x66703f))): a = p.j(.28); p.push(p.j(.012), y, p.j(.012), 0, a); p.box(w, h * .16, d, c, 0, 0, 0, bev=.002); p.box(w - .012, h * .68, d - .014, 0xe2d6b8, .004, h * .16, 0, bev=0); p.box(w, h * .16, d, c, 0, h * .84, 0, bev=.002); p.box(.012, h, d, dim(c, .9), -w / 2, 0, 0, bev=.002); p.pop(); y += h
@part('stringlamps', seed=733, reach=.2, gutter=1)                               # three paper lamps on a cord, 2.0 long, unlit by day: T0 and T1 the paper
def _(p):
    f = lambda x: -.16 * (1 - (x / 1.0) ** 2); p.tube([[x, f(x), .10] for x in np.linspace(-1, 1, 11)], .006, 5, 0x6a5a48)
    for x, r, h, c in ((-.56, .105, .26, T0(1.)), (.02, .13, .22, 0xe6dcc0), (.58, .10, .30, T1(1.))):
        y = f(x) - .05; p.cyl(.05, .05, .018, 10, OLD, x, y - .012, .10, bev=.004); p.tube([[x, y + .05, .10], [x, y, .10]], .004, 4, 0x6a5a48); n = 6; p.lathe([(.045, 0)] + [(r * (.62 + .38 * math.sin(math.pi * (i + .5) / n)) * (1 if i % 2 else .965), -h * (i + .5) / n) for i in range(n)] + [(.045, -h)], 14, c, x, y - .012, .10, ang=25) if False else p.lathe(([(.045, 0)] + [(r * (.62 + .38 * math.sin(math.pi * (i + .5) / n)) * (1 if i % 2 else .965), -h * (i + .5) / n) for i in range(n)] + [(.045, -h)])[::-1], 14, c, x, y - .012, .10, ang=25); p.cyl(.05, .05, .018, 10, OLD, x, y - h - .024, .10, bev=.004); p.tube([[x, y - h - .024, .10], [x + .004, y - h - .11, .10]], .008, 5, 0xa33c2c)
