"""The same houses from 32 metres on: walls, roofs and eaves with their sheer, openings painted on. Names end in M. And from 160 metres on: one stamp for each house, at most 70 triangles."""
from family import *
import re
from m_house import RE, RG, yE, yG, BAND
SHADY = [dim(c, .84) for c in PAPER_]; DUSKY = 0x4a3b2f                      # no reveal shades the paper here, so it is painted darker; the inside of a gallery
def R_(p, x0, x1, y0, y1, z, col, mat=0, keep=False): return quad(p, (x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z), col, keep, mat)
def pane(p, x0, x1, y0, y1, z=.04, n=3, rows=2): # frame, paper, and a few bars for the lattice
    R_(p, x0 - .08, x1 + .08, y0 - .10, y1 + .08, z, TIM); R_(p, x0, x1, y0, y1, z + .04, SHADY[int(p.r.random() * 3)], 2)
    for i in range(1, n): x = lerp(x0, x1, i / n); R_(p, x - .035, x + .035, y0, y1, z + .07, LATH)
    for i in range(1, rows): y = lerp(y0, y1, i / rows); R_(p, x0, x1, y - .03, y + .03, z + .08, LATH)
def slope(p, S, X, T, o, cols, th=.15, soffit=None): # a roof plane: rows of points, its thick edge, the shade under it
    grid(p, [[S(x, t) for x in X] for t in T], (0, 1, 0), cols, 40, True); E = [S(x, T[0]) for x in X]; grid(p, [E, [q - A3(0, th, 0) for q in E]], o, dim(TIM, .9)); a, b = E[0] - A3(0, th, 0), E[-1] - A3(0, th, 0)
    if soffit: face(p, [a, b, (soffit[1], a[1] + .05, soffit[2]) if len(soffit) > 2 else b, (soffit[0], a[1] + .05, soffit[2]) if len(soffit) > 2 else a], [[0, 1, 2, 3]], (0, -1, 0), dim(SOFF, .8))
def foot_(p, w): R_(p, -w / 2, w / 2, 0, .46, .11, STONE2)
def arcadeM(p, posts):
    z = J - .10; R_(p, -3, 3, 0, 2.66, 0, T0(.80), keep=True); front(p, 6, .24, .09, TIM, 0, 2.42, z, .02, sides='b'); quad(p, (-3, 2.66, J), (3, 2.66, J), (3, Q, J), (-3, Q, J), T0(.92)); face(p, [(-3, 2.6, 0), (3, 2.6, 0), (3, 2.6, J), (-3, 2.6, J)], [[0, 1, 2, 3]], (0, -1, 0), dim(SOFF, .7))
    for x in posts: p.box(.15, 2.42, .15, TIM, x, 0, z, bev=0)
    for s in (-1, 1): face(p, [(s * 3, 2.42, 0), (s * 3, 2.42, J), (s * 3, Q, J), (s * 3, Q, 0)], [[0, 1, 2, 3]], (s, 0, 0), T0(.92))
@part('quayAM', seed=1, gutter=.8, ground=True)
def _(p): arcadeM(p, (-2.86, -.95, .95, 2.86)); foot_(p, 6); R_(p, -2.62, -1.52, .06, 2.16, .12, T2(.9)); pane(p, -2.50, -1.64, .75, 2.05, .12, 2, 2); R_(p, -1.2, 2.62, .92, 2.16, .12, 0x3f3128); R_(p, -1.2, 2.62, .30, .92, .30, T2(.92)); quad(p, (-1.2, .92, .30), (2.62, .92, .30), (2.62, .95, .02), (-1.2, .95, .02), RAW); R_(p, -.9, 2.3, .96, 1.22, .26, 0xc9a263); R_(p, -1.2, 2.62, 1.74, 2.16, .22, T3(1))
@part('quayBM', seed=1, gutter=.8, ground=True)
def _(p):
    arcadeM(p, (-2.86, -1.72, 1.72, 2.86)); c = [STONE1, dim(STONE1, .92), dim(STONE2, 1.12), dim(STONE1, 1.05), STONE2]
    for i, (a, b) in enumerate(((0, .9), (.9, 1.8), (1.8, 2.42))): q = p.j(.8); [R_(p, u, v, a, b, .05, c[(i * 2 + k) % 5], keep=True) for k, (u, v) in enumerate(((-3, -1.5 - .5 * i), (-1.5 - .5 * i, 1.6 + .4 * i), (1.6 + .4 * i, 3)))]
    R_(p, -1.5, 1.5, 0, 2.38, .10, TIM); R_(p, -1.36, -.04, .06, 2.26, .14, T2(.95)); R_(p, .04, 1.36, .06, 2.26, .14, T2(.9)); p.box(.8, .5, .5, 0x86705f, -2.4, 0, .36, bev=0)
@part('quayCM', seed=1, gutter=.8, ground=True)
def _(p): arcadeM(p, (-2.86, -.95, .95, 2.86)); foot_(p, 6); R_(p, -2.70, 1.42, 0, 2.26, .12, TIM); R_(p, -2.60, 1.32, .08, .74, .15, T2(.92)); [R_(p, a, a + .72, .82, 2.10, .15, SHADY[i % 3], 2) for i, a in enumerate((-2.56, -1.78, -1.0, .56))]; R_(p, -2.6, 1.32, 1.42, 1.50, .18, LATH); R_(p, -.2, .54, .06, 2.14, .16, 0x3b2f27); pane(p, 1.72, 2.62, 1.12, 1.74, .03, 2, 2); p.box(1.2, .42, .34, RAW, 2.12, 0, .36, bev=0)
def railM(p, x0, x1, z, y0=.10, y1=.84): R_(p, x0, x1, y1 - .10, y1 + .02, z + .03, dim(TIM, 1.12)); R_(p, x0, x1, y0 - .10, y0 + .06, z + .03, TIM); [R_(p, lerp(x0, x1, (i + .5) / 8) - .06, lerp(x0, x1, (i + .5) / 8) + .06, y0, y1, z, dim(TIM, 1.02)) for i in range(8)]
@part('upAM', seed=2, gutter=1)
def _(p):
    z = -.5; R_(p, -3, -2.76, 0, U, 0, T0(1), keep=True); R_(p, 2.76, 3, 0, U, 0, T0(1), keep=True); R_(p, -2.76, 2.76, 0, U, z, T0(.78), keep=True); [face(p, [(s * 2.76, 0, 0), (s * 2.76, 0, z), (s * 2.76, U, z), (s * 2.76, U, 0)], [[0, 1, 2, 3]], (-s, 0, 0), T0(.8)) for s in (-1, 1)]; face(p, [(-2.76, 2.0, 0), (2.76, 2.0, 0), (2.76, 2.0, z), (-2.76, 2.0, z)], [[0, 1, 2, 3]], (0, -1, 0), dim(SOFF, .7)); face(p, [(-2.76, .05, 0), (2.76, .05, 0), (2.76, .05, z), (-2.76, .05, z)], [[0, 1, 2, 3]], (0, 1, 0), 0x7a644e)
    R_(p, -2.76, 2.76, 2.0, 2.22, -.03, TIM); R_(p, -2.76, 2.76, 2.22, U, -.05, T0(.9)); R_(p, -2.52, -.86, .05, 2.0, z + .03, T2(.8)); pane(p, -2.4, -.98, .75, 1.9, z + .04, 2, 1); pane(p, -.45, 2.30, .84, 1.74, z + .03, 3, 2); [R_(p, q - .07, q + .07, .05, 2.0, -.06, TIM) for q in (-.98, .98)]; railM(p, -2.76, 2.76, -.02); R_(p, 1.4, 2.34, .30, .88, .05, T3(1)); face(p, [(-2.88, .48, .60), (-2.88, .48, 1.16), (-2.88, 2.1, 1.16), (-2.88, 2.1, .60)], [[0, 1, 2, 3], [3, 2, 1, 0]], [(1, 0, 0), (-1, 0, 0)], T3(1)); [p.add([(x - .34, .92, .04), (x + .30, .94, .04), (x + .16, .34, .05), (x - .22, .40, .05)], [[3, 2, 1, 0]], 0x6f8658, 10) for x in (-2.2, .35)]
@part('upBM', seed=3, gutter=1)
def _(p): R_(p, -3, 3, 0, U, 0, T0(1), keep=True); R_(p, -1.0, 1.0, 0, 2.24, .04, TIM); R_(p, -.88, -.03, .10, 2.12, .08, T2(.95)); R_(p, .03, .88, .10, 2.12, .08, T2(.88)); [pane(p, *sorted((s * 1.45, s * 2.55)), 1.02, 1.66, .03, 3, 1) for s in (-1, 1)]
def longwin(p, a, y0, y1, n): R_(p, -3, 3, 0, U, 0, T0(1), keep=True); pane(p, -a, a, y0, y1, .04, n, 3)
@part('upCM', seed=4, gutter=1)
def _(p): longwin(p, 2.45, .74, 1.76, 6); [p.add([(q - .66, .66, .10), (q + .66, .66, .10), (q + .66, .58, .60), (q - .66, .58, .60)], [[0, 1, 2, 3], [3, 2, 1, 0]], T2(.95), 10) for q in (-1.63, 1.63)]
@part('upDM', seed=4, gutter=1)
def _(p): longwin(p, 1.72, .78, 1.74, 4); R_(p, .5, 1.3, .24, .76, .16, T3(1))
def shutM(p, x0, x1, y0, y1, z=.03, frame=True): # shutters closed: paint, a joint in the middle, two battens
    if frame: R_(p, x0 - .09, x1 + .09, y0 - .14, y1 + .09, z, TIM)
    m = (x0 + x1) / 2; R_(p, x0, m - .015, y0, y1, z + .04, T2(.98)); R_(p, m + .015, x1, y0, y1, z + .04, T2(.92)); [R_(p, x0 + .04, x1 - .04, y0 + (y1 - y0) * q, y0 + (y1 - y0) * q + .10, z + .07, T3(1.)) for q in (.17, .76)]
@part('quayEM', seed=1, gutter=.8, ground=True)
def _(p): arcadeM(p, (-2.86, -.95, .95, 2.86)); foot_(p, 6); R_(p, -2.70, 1.42, 0, 2.26, .12, OLD); [shutM(p, -2.58 + i * 1.306, -2.58 + i * 1.306 + 1.28, .06, 2.14, .11, False) for i in range(3)]; R_(p, -2.79, 1.51, 1.02, 1.17, .24, 0x9a8a72); shutM(p, 1.72, 2.62, 1.02, 1.80, .03)
@part('upEM', seed=4, gutter=1)
def _(p): R_(p, -3, 3, 0, U, 0, T0(1), keep=True); [shutM(p, x - .78, x + .78, .70, 1.86) for x in (-1.45, 1.45)]
@part('backQEM', seed=7, gutter=.8, ground=True)
def _(p): foot_(p, 6); R_(p, -3, 3, 0, Q, 0, T0(1), keep=True); shutM(p, -1.7, -.6, .04, 2.0, .11); shutM(p, .7, 1.8, 1.14, 1.90)
@part('backUEM', seed=8, gutter=1)
def _(p): R_(p, -3, 3, 0, U, 0, T0(1), keep=True); shutM(p, -1.9, -.7, .86, 1.72); shutM(p, .7, 1.9, .86, 1.72); E = [(-3.04, -.24, .5), (0, -.34, .5), (3.04, -.24, .5)]; grid(p, [E, [(x, .06, 0) for x in (-3.04, 0, 3.04)]], (0, 1, 0), tone(p, 2), 30, True); face(p, [E[0], E[1], E[2], A3(3.04, -.38, .5), A3(-3.04, -.38, .5)], [[0, 1, 4], [1, 2, 3], [1, 3, 4]], (0, 0, 1), GL)
@part('sideQM', seed=5, gutter=.8, ground=True)
def _(p): foot_(p, 9); R_(p, -4.5, 4.5, 0, Q, 0, T0(1), keep=True)
@part('sideUM', seed=6, gutter=1)
def _(p): R_(p, -4.725, 4.725, 0, U, 0, T0(1), keep=True)
@part('sideWM', seed=6, gutter=1)
def _(p): R_(p, -4.725, 4.725, 0, U, 0, T0(1), keep=True); pane(p, .4, 2.0, 1.05, 1.68, .03, 1, 1)
@part('backQM', seed=7, gutter=.8, ground=True)
def _(p): foot_(p, 6); R_(p, -3, 3, 0, Q, 0, T0(1), keep=True); R_(p, -1.8, -.5, 0, 2.1, .14, T2(.8)); pane(p, .7, 1.8, 1.2, 1.8, .03, 3, 1)
@part('backUM', seed=8, gutter=1)
def _(p): R_(p, -3, 3, 0, U, 0, T0(1), keep=True); pane(p, -1.9, -.7, .95, 1.65, .03, 1, 1); pane(p, .7, 1.9, .95, 1.65, .03, 1, 1); p.add([(.68, 1.72, .08), (1.92, 1.72, .08), (1.92, 1.32, .64), (.68, 1.32, .64)], [[3, 2, 1, 0], [0, 1, 2, 3]], T2(.85), 10); E = [(-3.04, -.24, .5), (0, -.34, .5), (3.04, -.24, .5)]; grid(p, [E, [(x, .06, 0) for x in (-3.04, 0, 3.04)]], (0, 1, 0), tone(p, 2), 30, True); face(p, [E[0], E[1], E[2], A3(3.04, -.38, .5), A3(-3.04, -.38, .5)], [[0, 1, 4], [1, 2, 3], [1, 3, 4]], (0, 0, 1), GL)
@part('sideKM', seed=5, gutter=.8, ground=True)
def _(p): foot_(p, 3); R_(p, -1.5, 1.5, 0, Q, 0, T0(1), keep=True); flat(p, [(math.cos(i / 8 * TAU) * .84, 1.62 + math.sin(i / 8 * TAU) * .84) for i in range(8)], .13, TIM); flat(p, [(math.cos(i / 8 * TAU) * .70, 1.62 + math.sin(i / 8 * TAU) * .70) for i in range(8)], .16, SHADY[0], 2)
@part('sideKUM', seed=5, gutter=1)
def _(p): R_(p, -1.725, 1.725, 0, U, 0, T0(1), keep=True); pane(p, -.75, .75, .98, 1.62, .03, 3, 1)
@part('underKM', seed=5, gutter=1)
def _(p):
    p.box(.19, 2.42, .19, TIM, J - .10, -Q, J - .10, bev=0)
    for a, b, o in (((0, J), (J, J), (0, 0, 1)), ((J, J), (J, 0), (1, 0, 0))): face(p, [(a[0], -.78, a[1]), (b[0], -.78, b[1]), (b[0], 0, b[1]), (a[0], 0, a[1])], [[0, 1, 2, 3]], o, T0(.92))
# ---- roofs
GL = T1(.86)                                                                  # the band of glaze, a little darker than the tiles near by: no gutters shade it here
def tone(p, n, a=.84, b=1.02): return [dim(TILE, lerp(a, b, p.r.random())) for _ in range(n)]
@part('roofEM', seed=9, gutter=1)
def _(p):
    W, D, zc = RE['W'], RE['D'], RE['z']; S = lambda s: lambda x, t: A3(x, yE(x, t) + .07, zc + s * D * (1 - t)); X = [W * q for q in (-1, -.7, -.35, 0, .35, .7, 1)]
    for s in (-1, 1): slope(p, S(s), X, (0, BAND, .5, 1.), (0, 0, s), [GL] * 6 + tone(p, 12), .20, (-3, 3, 4.95 if s > 0 else -4.5)); [grid(p, [[S(s)(e * W, t) for t in (0, .5, 1)], [S(s)(e * W, t) - A3(0, .24, 0) for t in (0, .5, 1)]], (e, 0, 0), dim(TIM, .95)) for e in (-1, 1)]; [grid(p, [[S(s)(e * W, t) + A3(0, .04, 0) for t in (0, .5, 1)], [S(s)(e * (W - .25), t) + A3(0, .04, 0) for t in (0, .5, 1)]], (0, 1, 0), GL) for e in (-1, 1)]; [grid(p, [[S(s)(e * W, t) - A3(0, .24, 0) for t in (0, .5, 1)], [A3(e * 3, S(s)(e * 3, t)[1] - .16, S(s)(0, t)[2]) for t in (0, .5, 1)]], (0, -1, 0), dim(SOFF, .8)) for e in (-1, 1)] # the shade under the edge, or one looks past the gable at the sky
    for e in (-1, 1): Z = [-4.5, zc, 4.95]; face(p, [(e * 3, 0, z) for z in Z] + [(e * 3, yE(3, 1 - abs(z - zc) / D), z) for z in Z], [[0, 1, 4, 3], [1, 2, 5, 4]], (e, 0, 0), dim(TIM, .92), 10, True)
    keel(p, [(x, yE(x, 1), zc) for x in X[::1]]); R_(p, -3, 3, -.02, .3, 4.95, T0(.86)); face(p, [(-3, -.02, -4.5), (3, -.02, -4.5), (3, .3, -4.5), (-3, .3, -4.5)], [[0, 1, 2, 3]], (0, 0, -1), T0(.86))
def keel(p, P, k=1.): # the ridge, and a cup at both ends
    P = [np.array(q, float) for q in P]; u = A3(0, .34 * k, 0); w = A3(0, 0, .13 * k); [grid(p, [[q + w * s for q in P], [q + u for q in P]], (0, 0, s), GL, 40, True) for s in (-1, 1)]
    for s, q in ((-1, P[0]), (1, P[-1])): a = q + A3(0, .10, 0); b = q + A3(s * .70 * k, .50 * k, 0); face(p, [a - w * .8, a + w * .8, b, a + u], [[0, 2, 3], [1, 2, 3], [0, 1, 2]], [(0, 0, -1), (0, 0, 1), (0, -1, 0)], dim(TILE, .9), 10); p.lathe([(.08, -.08), (.40 * k, .24 * k), (0, .08 * k)], 5, [T1(1), T1(.7)], *b, ang=30)
@part('roofGM', seed=9, gutter=1)
def _(p):
    W, D, zc, V0, G = RG['W'], RG['D'], RG['z'], RG['V'], RG['G']; H = W - V0; S = lambda x, z: A3(x, yG(x, z) + .07, z + zc); q7 = (-1, -.88, -.55, 0, .55, .88, 1); lim = lambda d: W - min(d, H)
    for s in (-1, 1):
        g = lambda a, d: S(a * lim(d), s * (D - d)); slope(p, g, q7, (0, .55, H, D), (0, 0, s), [GL] * 6 + tone(p, 12), .20, (-3, 3, 4.95 if s > 0 else -4.5)); [grid(p, [[g(e, d) for d in (H, 3.4, D)], [g(e, d) - A3(0, .2, 0) for d in (H, 3.4, D)]], (e, 0, 0), TIM) for e in (-1, 1)]
    for e in (-1, 1):
        q5 = (-1, -.88, 0, .88, 1); slope(p, lambda a, d: S(e * (W - min(d, H - .002)), a * (D - d)), q5, (0, .55, H), (e, 0, 0), [GL] * 4 + tone(p, 4), .20); face(p, [S(e * W, D) - A3(0, .2, 0), S(e * W, -D) - A3(0, .2, 0), A3(e * 3, -.1, -4.5), A3(e * 3, -.1, 4.95)], [[0, 1, 2, 3]], (0, -1, 0), dim(SOFF, .8))
        b = yG(V0, D - H) + .1; face(p, [(e * G, b, zc - (D - H)), (e * G, b, zc + D - H), (e * G, yG(G, 0), zc)], [[0, 1, 2]], (e, 0, 0), dim(TIM, .92), 10, True)
        for s in (-1, 1): c = S(e * W, s * D); o = A3(e, 0, s) / math.sqrt(2); d = A3(-o[2], 0, o[0]) * .12; face(p, [c - o * .4 - d, c - o * .4 + d, c + o * .34 + A3(0, .30, 0), c - o * .3 - A3(0, .25, 0), S(e * V0, s * (D - H)) + A3(0, .16, 0)], [[0, 1, 2], [0, 3, 2], [1, 3, 2], [0, 1, 4]], [(0, 1, 0), -d, d, (0, 1, 0)], [GL, TIM, TIM, GL], 10)
    keel(p, [(x, yG(x, 0), zc) for x in [G * 1.09 * a for a in (-1, -.5, 0, .5, 1)]])
def skirtM(p, x0, x1, out, lo, hi, c1=False, c0=False, n=4, sheer=.17):
    m, a = (x0 + x1) / 2, (x1 - x0) / 2; b0, b1 = x0 - (out if c0 else .06), x1 + (out if c1 else .06); e = lambda x: sheer * min(1.4, abs(x - m) / a) ** 2.6 + .04; S = lambda u, t: A3(lerp(b0 + (out * t if c0 else 0), b1 - (out * t if c1 else 0), u), lerp(lo, hi, t) + e(lerp(b0, b1, u)) * (1 - .75 * t), out * (1 - t)); X = [i / n for i in range(n + 1)]
    grid(p, [[S(u, t) for u in X] for t in (0, .16, 1)], (0, 1, 0), [GL] * n + tone(p, n), 40, True); E = [S(u, 0) for u in X]; grid(p, [E, [q - A3(0, .15, 0) for q in E]], (0, 0, 1), dim(TIM, .9)); face(p, [E[0] - A3(0, .15, 0), E[-1] - A3(0, .15, 0), (x1, lo - .05, 0), (x0, lo - .05, 0)], [[0, 1, 2, 3]], (0, -1, 0), dim(SOFF, .75))
    for c, u, s in ((c0, 0, -1), (c1, 1, 1)):
        if not c: face(p, [S(u, 0) - A3(0, .15, 0), S(u, 0), S(u, 1), A3(S(u, 1)[0], lo - .1, 0)], [[0, 1, 2, 3]], (s, 0, 0), TIM)
@part('skirtM', seed=9, gutter=1)
def _(p): skirtM(p, -3, 3, .95, -.66, -.03)
@part('skirtTM', seed=9, gutter=1)
def _(p): skirtM(p, -3, 3, 1.05, -.66, .44)
@part('skirtBM', seed=9, gutter=1)
def _(p): skirtM(p, -3, -1.18, .90, -.50, .36, n=2); skirtM(p, 1.18, 3, .90, -.50, .36, n=2)
@part('skirtKM', seed=9, gutter=1)
def _(p): skirtM(p, -3.225, 3.225, 1.05, -.66, .44, c1=True); p.push(3.225, 0, -3., 0, math.pi / 2); skirtM(p, -3, 6.45, 1.05, -.66, .44, c0=True); p.pop()
@part('collarM', seed=9, gutter=1)
def _(p):
    a, b, zf, zw, zb, lo, hi = 2.58, 3.36, .95, -.45, -9.45, -.42, .50; L = lambda q: .24 * abs(q) ** 3 + .06; F = lambda u, t: A3(u * lerp(b, a, t), lerp(lo, hi, t) + L(u) * (1 - .8 * t), lerp(zf, zw, t)); X = (-1, -.6, 0, .6, 1); slope(p, F, X, (0, .16, 1), (0, 0, 1), [GL] * 4 + tone(p, 4), .15, (-3, 3, 0))
    for s in (-1, 1): Z = [zf, -1.6, zb]; W = [zw, -1.7, zb]; l = [.30, .06, .06]; E = [A3(s * b, lo + l[i], Z[i]) for i in range(3)]; grid(p, [E, [A3(s * a, hi + .06, z) for z in W]], (0, 1, 0), tone(p, 2), 30, True); grid(p, [E, [q - A3(0, .15, 0) for q in E]], (s, 0, 0), dim(TIM, .9)); face(p, [E[0] - A3(0, .15, 0), E[2] - A3(0, .15, 0), (s * 3, lo, zb), (s * 3, lo, 0)], [[0, 1, 2, 3]], (0, -1, 0), dim(SOFF, .75))
@part('endwallM', seed=9, gutter=1)
def _(p):
    r = RE; zc = r['z']; Z = [-5.35, -3.0, 0, 2.4, 5.95]; top = lambda z: yE(3.33, max(0, 1 - abs(z - zc) / r['D'])) + .32 + .34 * abs((z - zc) / 5.65) ** 5; ft = lambda z: -.02 if -4.6 < z < 5. else .3
    for s in (-1, 1): grid(p, [[(s * .17, ft(z), z) for z in Z], [(s * .17, top(z), z) for z in Z]], (s, 0, 0), T0(1), 20, True); grid(p, [[(s * .36, top(z) - .02, z) for z in Z], [(0, top(z) + .36, z) for z in Z]], (s, 1, 0), GL, 30, True)
    for z, s in ((Z[0], -1), (Z[-1], 1)): face(p, [(-.17, ft(z), z), (.17, ft(z), z), (.17, top(z), z), (-.17, top(z), z), (0, top(z) + .3, z)], [[0, 1, 2, 4, 3]], (0, 0, s), T0(.95))
@part('hoistM', seed=4, gutter=1)
def _(p): p.box(.2, .24, 1.7, TIM, 0, -.12, .75, bev=0); p.box(.28, .28, .34, PALE, 0, -.14, 1.78, bev=0)
@part('galleryM', seed=10, gutter=1)
def _(p):
    z, x = .92, 2.92; face(p, [(-x, 0, 0), (x, 0, 0), (x, 0, z), (-x, 0, z)], [[0, 1, 2, 3]], (0, 1, 0), 0x7a644e); face(p, [(-x, -.16, 0), (x, -.16, 0), (x, -.16, z), (-x, -.16, z)], [[0, 1, 2, 3]], (0, -1, 0), dim(SOFF, .7)); R_(p, -x, x, -.16, .04, z + .04, TIM); railM(p, -x, x, z, .10, .90); [face(p, [(s * x, 0, 0), (s * x, 0, z), (s * x, .92, z), (s * x, .92, 0)], [[0, 1, 2, 3], [3, 2, 1, 0]], [(s, 0, 0), (-s, 0, 0)], dim(TIM, .9)) for s in (-1, 1)]
    face(p, [(-2.5, 2.3, .06), (2.5, 2.3, .06), (2.5, 1.96, 1.28), (-2.5, 1.96, 1.28)], [[0, 1, 2, 3], [3, 2, 1, 0]], [(0, 1, 0), (0, -1, 0)], [T3(.95), T3(.7)]); R_(p, -2.5, 2.5, 1.72, 1.96, 1.28, T3(1)); [p.add([(q - .3, .95, z + .06), (q + .3, .95, z + .06), (q + .12, .3, z + .08), (q - .2, .36, z + .08)], [[3, 2, 1, 0]], 0x6f8658, 10) for q in (-2.1, -.2, 1.7)]
@part('bayM', seed=11, gutter=1)
def _(p):
    r, a0 = 1.16, math.radians(22.5); p.push(-.22, 0, -.22); ap = r * math.cos(a0); wd = 2 * r * math.sin(a0); H = U + .55
    for k in range(-1, 4): p.push(0, 0, 0, 0, k * math.pi / 4); R_(p, -wd / 2, wd / 2, -.4, H, ap, T0(.98)); R_(p, -wd / 2 + .03, wd / 2 - .03, .80, 2.04, ap + .03, TIM); R_(p, -wd / 2 + .11, wd / 2 - .11, .88, 1.96, ap + .06, SHADY[k % 3], 2); p.pop()
    p.lathe([(1.74, H - .24), (1.40, H + .04), (.74, H + .56), (.12, H + 1.42)], 8, [GL, TILE, dim(TILE, .9)], a0=a0, ang=20); p.lathe([(ap, H - .3), (1.74, H - .38), (1.74, H - .24)], 8, [dim(SOFF, .7), TIM], a0=a0, ang=10); p.lathe([(.13, H + 1.38), (.08, H + 1.76), (.41, H + 2.04), (0, H + 1.94)], 5, [dim(TILE, .9), T1(1), T1(.7)], ang=30)
    for k in range(-1, 5): b = (k - .5) * math.pi / 4; d = A3(math.sin(b), 0, math.cos(b)); w = A3(d[2], 0, -d[0]) * .16; face(p, [d * 1.30 + w + A3(0, H + .10, 0), d * 1.30 - w + A3(0, H + .10, 0), d * 2.02 + A3(0, H + .12, 0), d * 1.6 + A3(0, H - .34, 0)], [[0, 1, 2], [0, 2, 3], [1, 3, 2]], [(0, 1, 0), w, -w], [GL, TIM, TIM], 10)
    p.pop()
@part('pentM', seed=14, gutter=1)
def _(p): skirtM(p, -4.3, 4.3, .72, -.50, .16)
@part('gableM', seed=13, gutter=1)
def _(p):
    a = 4.6; X = (-a, -a * .5, a * .5, a); y = lambda x: .16 if abs(x) == a else .04; grid(p, [[(x, y(x), .46) for x in X], [(x, y(x) + .10, .32) for x in X], [(x, .44, .02) for x in X]], (0, 1, .3), [GL] * 3 + tone(p, 3), 30, True); grid(p, [[(x, y(x) - .12, .46) for x in X], [(x, y(x), .46) for x in X]], (0, 0, 1), TIM); R_(p, -2.6, 2.6, 1.42, 1.56, .05, PALE); R_(p, -.06, .06, .34, 2.7, .04, PALE); face(p, [(0, 2.2, .3), (.2, 2.6, .3), (0, 3.05, .3), (-.2, 2.6, .3)], [[0, 1, 2, 3]], (0, 0, 1), T1(1))
@part('chimneyM', seed=12, gutter=1)
def _(p):
    p.box(.74, 1.55, .54, T0(.94), 0, -.6, 0, bev=0); R_(p, -.3, .3, .72, .90, .28, OLD); [grid(p, [[(-.56, .92, s * .46), (.56, .92, s * .46)], [(-.56, 1.28, 0), (.56, 1.28, 0)]], (0, 1, s), GL, 10, True) for s in (-1, 1)]; face(p, [(-.56, .92, .46), (.56, .92, .46), (.56, .92, -.46), (-.56, .92, -.46)], [[0, 1, 2, 3]], (0, -1, 0), SOFF)
# ------------------------------------------------------------------ from far off: one part for each house. Which floors a house has is said once, in src/regions/stair/parts.ts
UPPER = {k: re.findall(r"'(\w*)'", v) for k, v in re.findall(r'(\w): \[([^\]]*)\]', re.search(r'export const UPPER = \{(.*?)\}', open(os.path.join(HERE, '..', '..', '..', 'src', 'regions', 'stair', 'parts.ts')).read()).group(1))}
def far(kind, n, ups):
    def f(p):
        ys = Q + n * U; z0 = 4.5; z1 = z0 + J; step = kind in 'AC' and n > 1; hip = kind in 'AK' or kind == 'E' and n > 1; yt = ys + .32; yu = ys + (.62 if hip else .32); ym = ys - U if step else yt; yn = ym if step else yu; # the walls go up into the roof: from below one must not see the sky between them
        W = lambda a, b, c, d, o, col: face(p, [a, b, c, d], [[0, 1, 2, 3]], o, col, 10, True); up = z1 if n else z0; R = lambda x0, x1, y0, y1, z, col, m=0: quad(p, (x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z), col, mat=m)
        R(-3, 3, 0, 2.6, z0, T0(.62) if kind != 'B' else dim(STONE2, .8)); [W((s * 3, 0, -z0), (s * 3, 0, up), (s * 3, yn, up), (s * 3, yn, -z0), (s, 0, 0), T0(.97)) for s in (-1, 1)]; W((-3, 0, -z0), (3, 0, -z0), (3, ym, -z0), (-3, ym, -z0), (0, 0, -1), T0(.95))
        if n: R(-3, 3, 2.6, ym, z1, T0(1.))
        if step: a = 2.58; R(-a, a, ym, yt, z0, T0(1.)); [W((s * a, ym, -z0), (s * a, ym, z0), (s * a, yu, z0), (s * a, yu, -z0), (s, 0, 0), T0(.97)) for s in (-1, 1)]; W((-a, ym, -z0), (a, ym, -z0), (a, yt, -z0), (-a, yt, -z0), (0, 0, -1), T0(.95))
        R(-2.6, 1.3 if kind != 'B' else 1.4, .1, 2.2, z0 + .05, dim(PAPER_[0], .62) if kind in 'CK' else T2(.8), 2 if kind in 'CK' else 0)
        for i, u in enumerate(ups):
            y = Q + i * U; last = step and i == n - 1; k = .86 if last else 1; z = (z0 if last else z1) + .05; lo, hi, out = (-.42, .5, 1.4) if last else (-.6, 0., .95) if u == 'A' else (-.6, .44, 1.0)
            if kind == 'K': face(p, [(3.05, y + .8, 4.2), (3.05, y + .8, -1.0), (3.05, y + 1.8, -1.0), (3.05, y + 1.8, 4.2)], [[0, 1, 2, 3]], (1, 0, 0), dim(PAPER_[1], .66), 10, True, 2)
            if u == 'A': R(-2.76 * k, 2.76 * k, y + .1, y + 2.1, z, dim(TIM, .82)); R(-2.2 * k, 2.2 * k, y + .9, y + 1.8, z + .05, dim(PAPER_[1], .62), 2)
            elif u == 'B': R(-1., 1., y, y + 2.2, z, T2(.9))
            elif u == 'E': [R(x - .82, x + .82, y + .66, y + 1.9, z, T2(1.)) for x in (-1.45, 1.45)]
            else: R(-2.45 * k, 2.45 * k, y + .74, y + 1.76, z, dim(PAPER_[2], .66), 2)
            w = 3.3 if last else 3.05; zf = (z0 if last else z1) + out; V = [(-w, y + lo + .2, zf), (0, y + lo, zf), (w, y + lo + .2, zf), (-w * (k if last else 1), y + hi, z), (w * (k if last else 1), y + hi, z)]; p.add(V, [[0, 1, 3], [1, 4, 3], [1, 2, 4]], TILE, 10, 0, True)
            for s in (-1, 1): a = 3 * (k if last else 1); W((s * a, y + .16, -z0), (s * a, y + .16, z), (s * (a + .8), y - .84, zf), (s * (a + .8), y - .84, -z0), (s, .6, 0), dim(TILE, .74)); q = -s * .9 + .4 * (-1) ** i; None if kind == 'E' else face(p, [(s * (a + .04), y + b, q + c) for b, c in ((.86, -1.15), (.86, 1.15), (1.72, 1.15), (1.72, -1.15))], [[0, 1, 2, 3]], (s, 0, 0), dim(PAPER_[1], .6), 10, True, 2) # from far off every side wears its eaves: nobody can see there whether a neighbour hides them
        r = RG if hip else RE; k = .86 if step else 1; kz = .9524 if step else 1; dz = -.214 if step else 0; p.push(0, ys, dz + r['z'] * kz); w, d, h, L = r['W'] * k, r['D'] * kz, r['h'] - .15, r['L']; e = r['V'] * k if hip else w
        for s in (-1, 1): # each slope is folded in the middle: that is the sheer
            V = [(-w, -.15 + L, s * d), (0, -.15, s * d), (w, -.15 + L, s * d), (-e, h + .35, 0), (0, h, 0), (e, h + .35, 0)]; face(p, V, [[0, 1, 4, 3], [1, 2, 5, 4]], (0, 1, 0), [dim(TILE, .94), TILE], 10, True); q = .09; V2 = [(-w, -.38 + L, s * d), (0, -.40, s * d), (w, -.38 + L, s * d), (-w, .06 + L, s * (d - .3)), (0, .04, s * (d - .3)), (w, .06 + L, s * (d - .3))]; face(p, [(a, b + .04, c + s * .03) for a, b, c in V2], [[0, 1, 4, 3], [1, 2, 5, 4]], (0, 0, s), T1(.82), 10, True)
            if hip: face(p, [(s * w, -.15 + L, -d), (s * w, -.15, 0), (s * w, -.15 + L, d), (s * e, h + .35, 0)], [[0, 1, 3], [1, 2, 3]], (s, .5, 0), dim(TILE, .9), 10, True)
            else: # the gable stands in the edge of the roof itself and goes up to its tiles: from below there is no slit between them
                gx, a, b = w - .03, 4.8 * kz, 4.65 * kz; at = lambda z: lerp(-.15 + L, h + .35, 1 - abs(z) / d) - .05; face(p, [(s * gx, -.12, -a), (s * gx, -.12, b), (s * gx, at(b), b), (s * gx, at(0), 0), (s * gx, at(-a), -a)], [[0, 1, 2, 3, 4]], (s, 0, 0), T0(.98) if kind == 'B' else dim(TIM, .92), 10, True)
        p.add([(-e - .5, h + .75, .1), (0, h - .05, .15), (e + .5, h + .75, .1), (0, h + .28, .15)], [[0, 1, 3], [1, 2, 3], [3, 1, 0], [3, 2, 1]], T1(.9), 10, 0, True); p.pop()
        if kind == 'K': # its second front, and the lantern room
            face(p, [(3.05, .1, 4.2), (3.05, .1, -1.2), (3.05, 2.2, -1.2), (3.05, 2.2, 4.2)], [[0, 1, 2, 3]], (1, 0, 0), dim(PAPER_[0], .62), 10, True, 2); c = A3(3.0, ys, z1 - .1); q = [c + A3(a, 0, b) for a, b in ((-.9, 1.1), (.6, 1.1), (1.1, .6), (1.1, -.9))]; g = [c + (v - c) * 1.6 + A3(0, .35, 0) for v in q]; top = c + A3(0, 2.6, 0)
            for i in range(3): o = (q[i] + q[i + 1]) / 2 - c; face(p, [q[i] - A3(0, 1.7, 0), q[i + 1] - A3(0, 1.7, 0), q[i + 1] + A3(0, .6, 0), q[i] + A3(0, .6, 0)], [[0, 1, 2, 3]], o, dim(PAPER_[2], .74), 10, True, 2); face(p, [g[i], g[i + 1], top], [[0, 1, 2]], o + A3(0, 1, 0), [TILE, dim(TILE, .9), dim(TILE, .82)][i], 10, True)
    return f
for kd in 'ABCKE':
    for n, ups in enumerate(UPPER[kd]): part(f'far{kd}{len(ups) + 1}', seed=20 + n, ao=.5, gutter=1)(far(kd, len(ups), ups))
