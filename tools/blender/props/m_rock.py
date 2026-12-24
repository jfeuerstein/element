"""Rock that lies in beds: the Needle's Eye, and the blocks that near cliffs are faced with (src/render/crags.ts lays those against the real ground)."""
import math
import numpy as np
from kit import *
ROCK = [0xb0957d, 0xa48a77, 0xba9f85, 0xa98e7b, 0xb2957c]; SOFT = [0x8f7867, 0x866f60]; TURF = [0x8a9462, 0x7f8a58]
def bed(p, ring, y, h, dip, col, top=None, bev=.10, bulge=.05, lip=0., skew=None):
    """One bed of rock: a ring of (x, z) seen from above, y to y + h, the whole tilted by dip(x, z). Its edge is broken by a bevel, its side bellies a little."""
    n = len(ring); c = np.mean(ring, axis=0); R = np.array(ring, float); O = R - c; L = np.linalg.norm(O, axis=1)[:, None]; U = O / np.maximum(L, 1e-6)
    rows_ = [(R - U * (bev * .9 + lip), 0), (R + U * (bulge * .2), bev * 1.1), (R + U * bulge, h * .55), (R, h - bev), (R - U * bev * 1.2, h)]; V = []
    for r, (Q, yy) in enumerate(rows_): t = yy / h if skew is not None else 0; V += [(q[0] + t * skew[i % len(skew)][0], y + yy + dip(*q) + t * skew[i % len(skew)][2], q[1] + t * skew[i % len(skew)][1]) if t else (q[0], y + yy + dip(*q), q[1]) for i, q in enumerate(Q)]      # skew: how far each corner has moved, up its height, so no edge is plumb
    F = []; C = []
    for r in range(4):
        for i in range(n): j = (i + 1) % n; F.append([r * n + i, r * n + j, (r + 1) * n + j, (r + 1) * n + i]); C.append(dim(col, .84 if r == 0 else 1.10 if r == 3 else 1.0))
    F.append([4 * n + i for i in range(n)]); C.append(top or dim(col, 1.10)); F.append([i for i in range(n)][::-1]); C.append(dim(col, .8)); p.add(V, F, C, 30)
def ring(cx, cz, ax, az, n, j, notch=(), sq=2.6, ph=0.):
    """A blocky oval with its own corners. notch: (angle, width, depth) are cracks that run up through several beds."""
    P = []
    for i in range(n):
        a = -(i + ph) / n * TAU; c, s = math.cos(a), math.sin(a); r = (abs(c) ** sq + abs(s) ** sq) ** (-1 / sq); k = 1 + j[i % len(j)]
        for A, w, d in notch: k -= d * max(0, 1 - abs((a - A + math.pi) % TAU - math.pi) / w)
        P.append((cx + ax * r * c * k, cz + az * r * s * k))
    return P
def crown(cx, cz, ax, az, A, K, j, notch=()):
    """A bed seen from above with corners at the angles A, each K times as far out: neighbours share both, so planes and cracks run on up the rock."""
    P = []; A, K = zip(*sorted(zip(A, K), reverse=True))
    for a, k, q in zip(A, K, j):
        c, s = math.cos(a), math.sin(a); r = (abs(c) ** 3 + abs(s) ** 3) ** (-1 / 3) * (k + q); P.append((cx + ax * r * c, cz + az * r * s))
    return P
def cracked(A, K, at, w=.055, d=.17):                                       # two corners and a cut between them at each angle in `at`
    Q = sorted([(a % TAU, k) for a, k in zip(A, K)] + [(q % TAU, k) for a in at for q, k in ((a - w, 1.0), (a, 1.0 - d), (a + w, .97))], reverse=True); return [q[0] for q in Q], [q[1] for q in Q]
@part('needle', seed=101, reach=1.4, gutter=1, ao=.62)                         # an arch the road looks through; its beds run on from leg to leg, and the wind has eaten the soft ones
def _(p):
    r = p.r; dip = lambda x, z: .10 * x + .03 * z; y = -4.6; k = 0
    B = [(2.3, .30), (1.9, .10), (.34, -.30), (2.0, .16), (1.35, -.06), (2.15, .42), (.30, -.26), (1.7, .06), (1.5, .20), (.32, -.22), (2.0, .10), (.36, -.30), (2.95, .28)]      # (thickness, how far it stands out)
    AL, KL = cracked([.35, 1.05, 1.75, 2.5, 3.3, 4.0, 4.75, 5.5], [1.02, .95, 1.05, .93, 1.06, .96, 1.04, .94], (1.42, 4.35, 5.15)); AR, KR = cracked([.1, .8, 1.6, 2.2, 3.0, 3.8, 4.5, 5.3, 5.9], [1.05, .93, 1.04, .98, .95, 1.06, .93, 1.05, .97], (1.95, 4.9, .45)); NL, NR = len(AL), len(AR)
    for h, o in B:
        m = y + h / 2; hard = h > .6; col = ROCK[(k * 2 + 1) % 5] if hard else SOFT[k % 2]; t = (m + 4.6) / 17; jl, jr = r.normal(0, .016, NL), r.normal(0, .016, NR)
        xl = float(np.interp(m, [-4.6, -1, 4, 7, 10, 12.4], [-12.2, -11.0, -9.8, -9.5, -10.7, -11.6])); xr = float(np.interp(m, [-4.6, -1, 1.5, 4, 8, 12.4], [12.6, 11.6, 11.9, 10.3, 9.9, 10.6])); il = float(np.interp(m, [-4.6, 0, 5, 8, 9.6, 10.9], [-3.9, -4.5, -4.7, -4.0, -3.0, -1.2])); ir = float(np.interp(m, [-4.6, 0, 4, 7.4, 9.2, 10.9], [3.6, 4.4, 4.7, 4.3, 2.9, .5])); dz = float(np.interp(m, [-4.6, 0, 5, 9, 12.4], [3.9, 3.1, 2.5, 2.7, 2.5]))
        if y < 10.6:
            for q, (a, b, A, K, j, cz) in enumerate(((xl, il, AL, KL, jl, .15), (ir, xr, AR, KR, jr, -.1))):
                c = [col, ROCK[(k * 3) % 5] if hard else SOFT[1 - k % 2]][q]; top = TURF[k % 2] if o > .28 and k else None; cz += .2 * math.sin(m * .5 + a)
                if hard and (k + q * 3) % 4 == 1 or (q and k == 5):         # this bed has parted along a crack: two blocks, one pushed out, one lower
                    f = [.42, .60][q]; e = lerp(a, b, f); s_ = [1, -1][(k // 4 + q) % 2]
                    for u, v, oo, zz, hh in ((a, e - .06, o + .26 * s_, .16 * s_, 1.0), (e + .06, b, o - .14 * s_, -.10 * s_, .90 if s_ > 0 else 1.0)): bed(p, crown((u + v) / 2, cz + zz, (v - u) / 2 * .98 + max(0, oo) * .3, dz * .95 + oo, [.5, 1.15, 1.95, 2.65, 3.6, 4.4, 5.2, 5.8], [1.06, .97, 1.02, 1.07, 1.05, .95, 1.03, 1.06], r.normal(0, .02, 8)), y, h * hh, dip, dim(c, 1 + .05 * s_), top or (TURF[1] if hh < 1 else None), bev=.15, bulge=.03)
                else: bed(p, crown((a + b) / 2, cz, (b - a) / 2 * .97 + o * .7, dz * .97 + o, A, K, j), y, h, dip, c, top, bev=.15 if hard else .05, bulge=.03)
        else:                                                               # the span: three great blocks that hold each other up
            for i, (a, b) in enumerate(((xl, -3.3), (-3.2, 3.9), (4.0, xr))):
                if y + h > 13.5: V8 = np.linspace(0, TAU, 19)[:-1] + .1; bed(p, crown((a + b) / 2, .3 + [.1, -.12, .16][i], (b - a) / 2 * .95 + [.06, -.05, .08][i], dz * .98 + o * [1, .6, 1.3][i] - .02, V8, 1.0 + .05 * np.sin(V8 * 3 + i), r.normal(0, .035, 18)), y + [0, .16, -.05][i] + h * [1, .93, 1.05][i] - .10, .26, dip, dim(TURF[i % 2], .82), TURF[i % 2], bev=.09, bulge=.10)      # turf, hanging a little over the edge
                bed(p, crown((a + b) / 2, .3 + [.1, -.12, .16][i], (b - a) / 2 * .95 + [.1, .0, .12][i], dz * .98 + o * [1, .6, 1.3][i], [.55, 1.2, 1.95, 2.6, 3.7, 4.4, 5.1, 5.75], [1.04, .97, 1.03, 1.06, 1.05, .96, 1.04, 1.05], r.normal(0, .02, 8)), y + [0, .16, -.05][i], h * [1, .93, 1.05][i], dip, ROCK[(i * 2 + 1) % 5] if hard else SOFT[i % 2], TURF[i % 2] if y + h > 13.5 else None, bev=.17 if hard else .05, bulge=.03)
        y += h - .015; k += 1
    # what is left of a bed above: a stack off to one side, with a cap that overhangs, and a low shelf the other way
    y = 14.1; stack = [(2.1, 1.8, 1.25, 1.55, .4), (1.45, 1.3, .32, 1.4, .45), (1.65, 1.5, 1.7, 1.5, .5), (1.05, 1.0, .30, 1.35, .5), (1.4, 1.3, .95, 1.6, .5), (2.6, 2.05, 1.05, 2.15, .3), (1.9, 1.5, .5, 1.85, .4)]
    for i, (a, b, h, x, z) in enumerate(stack): bed(p, crown(x, z, a, b, *cracked([.4, 1.2, 1.9, 2.8, 3.6, 4.4, 5.3], [1.05, .95, 1.03, .96, 1.05, .94, 1.04], (4.0,)), r.normal(0, .02, 10)), y, h, lambda u, v: .08 * (u - 1.4), SOFT[i % 2] if i in (1, 3) else ROCK[(i * 2) % 5], TURF[0] if i == 6 else None, bev=.05 if i in (1, 3) else .14, bulge=.03); y += h - .02
    for x, z, a, b, h, yy in ((-7.6, .1, 2.6, 1.9, .8, 13.95), (8.0, .1, 1.6, 1.6, .5, 14.2)): bed(p, ring(x, z, a, b, 12, r.normal(0, .05, 12), ph=.2), yy, h, lambda u, v: .04 * (u - x), ROCK[int(r.random() * 5)], TURF[1], bev=.13)
    # turf hangs over the edges; blocks that have come down lie round the feet
    for i in range(20): a = r.random() * TAU; x, z = [(-7.4 + 4.6 * math.cos(a), 4.3 * math.sin(a)), (7.6 + 4.8 * math.cos(a), 4.4 * math.sin(a))][i % 2]; s = .35 + r.random() * .75; (abs(x) > 4.6) and p.box(s * 1.5, s, s * 1.1, ROCK[i % 5], x, -.75 - .1 * s, z, rx=p.j(.35), ry=a * 3, rz=p.j(.35), bev=.08 * s + .03, wob=1)
# ------------------------------------------------------------------ the foot of a cliff: thick beds that step back up the slope, each broken into two or three blocks, turf on the ledges. The hill comes out at z = 0 where y = 0 and goes back by COT for every step up (the game stretches z to fit its own slope)
CLIFF, COT = [0xb6987d, 0xa88b75, 0xc0a284, 0xad9079, 0xb39479], .62        # the ground's own rock (ink.ts)
def outcrop(p, w, H, seed, off=(0,)):
    """w wide at the foot; H the thickness of each bed from below; off how far each stands out more or less; each bed is shorter than the one below, first at one end, then at the other."""
    g = np.random.default_rng(seed); y = -1.5; a, b = -w / 2, w / 2
    for k, h in enumerate(H):
        h2 = h + (1.5 if k == 0 else 0); m = y + h2 - h * .4; back = -COT * (y + h2) - 1.5; n = max(1, round((b - a) / 1.75)); cut = [a] + [a + (b - a) * (i + g.uniform(-.22, .22)) / n for i in range(1, n)] + [b]
        for i in range(n):
            u, v = cut[i] + .02, cut[i + 1] - .02; q = v - u; z = -COT * m + .52 + off[k % len(off)] + g.uniform(-.20, .26); hh = h2 * g.uniform(.86, 1.05); f = g.uniform(.34, .66); e = g.uniform(-.14, .14); end = [.55 if i == 0 else .10, .55 if i == n - 1 else .10]
            R = [(u + (.25 if i == 0 else 0), back), (u, z - .28 - end[0]), (u + q * g.uniform(.12, .30), z + e * 1.6), (u + q * f, z + .26), (v - q * g.uniform(.10, .28), z + .04 - e * 1.6), (v, z - .30 - end[1]), (v - (.25 if i == n - 1 else 0), back)]
            c = CLIFF[int(g.random() * 5)]; top = TURF[(i + k) % 2] if (k + i + seed) % 3 != 1 else None; bed(p, R, y, hh, lambda s_, t_: .045 * s_ - .05 * t_, c, top, bev=.13, bulge=.05, lip=.10 if k else 0, skew=[(g.uniform(-.16, .16), g.uniform(-.22, .06), g.uniform(-.13, .13)) for _ in range(7)])
            if hh > h2 * 1.0 and q > 1.3: bed(p, [(x + (.18 if x < (u + v) / 2 else -.5), max(back, t - .34)) for x, t in R], y + hh - .04, .24, lambda s_, t_: .045 * s_ - .05 * t_, dim(c, 1.04), TURF[i % 2], bev=.06, bulge=.02)
        y += h2 - .03; d = (b - a) * g.uniform(.20, .34); a, b = (a + d, b - d * .25) if (k + seed) % 2 else (a + d * .25, b - d)
@part('cliffA', seed=151, ground=True, reach=.9, gutter=1, ao=.7)
def _(p): outcrop(p, 6.4, (1.05, 1.25, .75, 1.10), 3, (0, .16, -.10, .22))
@part('cliffB', seed=152, ground=True, reach=.9, gutter=1, ao=.7)
def _(p): outcrop(p, 4.4, (.80, 1.15, .70), 8, (.10, .0, .24))
@part('cliffC', seed=153, ground=True, reach=.9, gutter=1, ao=.7)
def _(p): outcrop(p, 3.0, (1.20, .85), 13, (.0, .15))
@part('scree', seed=154, ground=False, reach=.4, gutter=1)                   # what has fallen: none of it higher than a shin, so nobody trips on what is only drawn
def _(p):
    for i in range(11): a = i * 2.4; q = .22 + .30 * i ** .55 * .9; s = [.34, .20, .27, .14, .22, .16, .30, .12, .18, .15, .11][i]; p.box(s * 1.5, s, s * 1.15, CLIFF[i % 5], math.cos(a) * q * 1.3, -.05, math.sin(a) * q, rx=p.j(.25), ry=a * 1.7, rz=p.j(.25), bev=.05 * s + .015, wob=1)
