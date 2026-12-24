"""Water: the thrown body (a loop), what is left of it between the hand and the one it struck, the wave that breaks over them, and the turn it takes round their hips.  blender -b --factory-startup --python water.py -- [throw] [trail] [burst] [wrap]
Every drawing has a second field for the foam: it is part of the shape, and points near it are painted white."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
W = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []; want = lambda n: not W or n in W
TAU = 2 * math.pi; GA = 2.39996
def polar(r, a, z, c=(0, 0)): return (c[0] + r * math.cos(a), c[1] + r * math.sin(a), z)
def pair(lo, hi, vox): return Field(lo, hi, vox), Field(lo, hi, vox)
def white(foam, soft=.045, lift=0.):
    """How much of a point is foam: a half exactly at the edge of the foam's own shape."""
    return lambda P: np.clip(.5 - (at(foam, foam.d, P) - .018 - lift) / soft * .5, 0, 1)
def done(F, foam, count, strokes, extra=None, **k):
    w = white(foam); F.d = np.minimum(F.d, foam.d); return mesh(F, count, paint=lambda P, N, th: (np.maximum(w(P), extra(P) if extra else 0), strokes(P)), small=.00004, **k)
def twist(P, t, f=1., seed=4):
    """Strokes along a turning body."""
    a = P[:, 2] * 1.9 + .9 * t; x, y = P[:, 0] * np.cos(a) - P[:, 1] * np.sin(a), P[:, 0] * np.sin(a) + P[:, 1] * np.cos(a); return flow(np.stack([x, y, P[:, 2]], 1), (3.6 * f, 3.6 * f, .62), seed)
def crescent(foam, path, w, k=.03, n=18, flat=.55, side=None):
    """Foam: widest in the middle, torn off at both ends. path(u) gives a point for u from 0 to 1."""
    u = np.linspace(0, 1, n); P = np.array([path(q) for q in u]); R = w * np.sin(np.pi * u ** .72) ** .75 + .005; foam.tube(P, R, k, flat, side if side is not None else (0, 1, 0))
def throw(t):
    F, foam = pair([-.85, -.85, -2.75], [.85, .85, .12], .030); X, Y, Z = np.meshgrid(*F.ax, indexing='ij'); p = TAU * t
    cen = lambda z: (.085 * np.clip((-z - .3) / .8, 0, 1) * np.clip((z + 2.55) / .7, 0, 1) * np.sin(z * 3.3 + p), .085 * np.clip((-z - .3) / .8, 0, 1) * np.clip((z + 2.55) / .7, 0, 1) * np.cos(z * 3.0 + p))
    def rad(z): u = np.clip(-z / 2.45, 0, 1); return .385 * np.sin(np.pi / 2 * np.clip(u / .25, 0, 1)) ** .85 * (1 - .95 * np.clip((u - .25) / .75, 0, 1) ** .80) * (1 + .07 * np.sin(z * 6 + p))
    cx, cy = cen(Z); dx, dy = X - cx, Y - cy; a = np.arctan2(dy, dx); r = np.hypot(dx, dy); sw = 2 * a - Z * 2.9 + p; R = rad(Z) * (1 + .17 * np.cos(sw) + .06 * np.cos(3 * a + Z * 4 - p)); F.d = ((r - R) * .8 + np.maximum(0, Z) + np.maximum(0, -2.5 - Z) + .02 * noise(F, 4.5, 3)).astype(F32)
    ridge = lambda z, q: (z * 2.9 - p) / 2 + math.pi * q         # the two crests that wind along it
    for i in range(6): # crescents that ride on the crests, slip back along them and come loose
        q = (t + i / 6) % 1; g = math.sin(math.pi * min(1, q * 1.1 + .06)); z0 = -.10 - 1.25 * q; L = (.75 + .45 * h(i, 3)) * (.6 + .5 * g); lift = .015 + .10 * q
        def path(u, z0=z0, L=L, i=i, lift=lift): z = z0 - L * u; c = cen(z); return polar(rad(np.float64(z)) * 1.10 + lift * u ** 1.5 + .02, ridge(z, i) + .25 * (h(i, 5) - .5) + .5 * u * u, z, c)
        crescent(foam, path, (.070 + .035 * h(i, 6)) * (.35 + .75 * g), side=polar(1, ridge(z0 - L / 2, i), 0))
        for j in range(3): # its torn ends
            u = .45 + .2 * j; A = np.array(path(u)); B = np.array(path(min(1.25, u + .32))); o = np.array(polar(1, ridge(A[2], i) + .5, 0)); s = 1 if j % 2 else -1; foam.lick(A, (A + B) / 2 + o * .10, B + o * (.10 + .10 * h(i, j, 8)) + np.array((-o[1], o[0], 0)) * .10 * s, .034 * (.4 + .8 * g), .03, .25, root=.9)
    for i in range(3): # round the nose it breaks white
        a = i * 2.1 + p / 3 + .4; foam.lick(polar(.12, a, -.10), polar(.25, a + .5, -.20), polar(.40, a + 1.1, -.50), .042, .02, .4, flat=.6, side=(0, 0, 1))
    for i in range(9):
        q = (t + h(i, 11)) % 1; a = i * GA; z = -.3 - 1.6 * q - .3 * h(i, 12); foam.ball(polar(rad(np.float64(z)) + .10 + .12 * h(i, 13), a, z), .020 + .020 * h(i, 14), .0, (1, 1, 1.7))
    return done(F, foam, 2100, lambda P: twist(P, 0))
def trail(n):
    """Hand at z -2.4, the one it struck at nought: a rope that is let go, thins, and falls to pieces."""
    F, foam = pair([-.7, -1.0, -2.75], [.7, .65, .35], .028); X, Y, Z = np.meshgrid(*F.ax, indexing='ij'); p = 1.1 * n; end = [-2.5, -2.45, -2.1, -1.7, -1.35, -1.0][n]; sag = [0, 0, .04, .12, .24, .40][n]; amp = .07 + .03 * n
    cen = lambda z: (amp * np.sin(z * 3.6 + p) * np.clip(-z * 2, 0, 1) * np.clip((z + 2.5) / .5, 0, 1), amp * np.cos(z * 3.1 + p) * np.clip(-z * 2, 0, 1) * np.clip((z + 2.5) / .5, 0, 1) - sag * (.5 + .5 * np.sin(z * 2.3 + 1)))
    if n < 4:
        w = [.27, .235, .17, .10][n]; rad = lambda z: w * np.clip((z - end) / (.35 - end), 0, 1) ** .55 * np.clip((.30 - z) / .25, 0, 1) ** .5 * (1 + (.10 + .13 * n) * np.sin(z * 7 + p * 1.7)); cx, cy = cen(Z); dx, dy = X - cx, Y - cy; a = np.arctan2(dy, dx); F.d = ((np.hypot(dx, dy) - rad(Z) * (1 + .18 * np.cos(2 * a - Z * 3.4 + p))) * .8 + np.maximum(0, Z - .3) + np.maximum(0, end - Z) + .003).astype(F32)
        for i in range(5):
            z0 = -.05 - (abs(end) - 1.0) * i / 4; L = .8 + .4 * h(i, 2, n)
            def path(u, z0=z0, L=L, i=i): z = max(end, z0 - L * u); c = cen(z); return polar(rad(np.float64(z)) * 1.12 + .03 + .10 * u * u, (z * 3.4 - p) / 2 + math.pi * i + .4 * u, z, c)
            crescent(foam, path, (.060 + .025 * h(i, 4)) * [1, .95, .8, .6][n], side=polar(1, z0 * 1.7 - p / 2 + math.pi * i, 0))
    if n >= 3: # it does not go to beads: two or three strands of very different length, each with foam along its back, sinking as they run in
        for i, (z, x, L, w, c) in enumerate(((-.15, -.10, 1.15, .085, 1.1), (-.75, .16, .80, .052, -1.5), (-1.10, -.16, .42, .034, 1.7))):
            if i > [0, 0, 0, 2, 1, 0][n]: continue
            g = [0, 0, 0, 1.0, .85, .52][n]; A = np.array((x, -sag * (.5 + .4 * i) + .05, z - .05 * (n - 3))); D = np.array((.12 * (1 - 2 * (i % 2)), -.10, -1.)); sd = np.array((.5 * (1 - 2 * (i % 2)), 1., 0)); P = F.hook(A, D, sd, L * g, w * g, c, .03, .30, .15, .85, 1.9, (0, -.30 * L * g, 0), sway=.5); foam.tube(P[3:-1] + np.array(sd) * w * g * .65, w * g * (.18 + .36 * np.sin(np.linspace(0, 3.1, len(P) - 4))), .02, .7, tuple(sd))
        for i, (z, y, r) in enumerate(((-.35, .22, .050), (-1.15, .10, .028), (-.80, -.24, .018))): F.lick((.10 - .16 * i, y - sag, z + r), (.10 - .16 * i, y - sag, z), (.12 - .16 * i, y - sag + r * 1.5, z - r * 3.6), r, .02, .3, root=.6)
    for i in range([12, 12, 9, 6, 4, 2][n]): z = end * h(i, 31); c = cen(z); a = i * GA; foam.ball((c[0] + (.22 + .16 * h(i, 32)) * math.cos(a), c[1] + (.22 + .16 * h(i, 32)) * math.sin(a) - sag * .5, z), (.018 + .020 * h(i, 33)) * (1.1 - .1 * n), 0, (1, 1, 1.6))
    return done(F, foam, [1700, 1700, 1600, 1500, 1000, 600][n], lambda P: twist(P, p))
def crown(F, foam, g, hh, w, y0=-1.12, c=(0, .42)):
    """Where it comes down: one low wall of water all in one piece, thrown on along the blow. High in two or three places, a mere lip in others, gone on the side the blow came from. Not a ring of points."""
    X, Y, Z = np.meshgrid(*F.ax, indexing='ij'); X = X - c[0]; Z = Z - c[1]; a = np.arctan2(Z, X); r = np.hypot(X, Z)
    bump = lambda a, m, s: np.exp(-(((a - m + math.pi) % TAU - math.pi) / s) ** 2); top = lambda a: .10 + 1.00 * bump(a, 1.95, .30) + .62 * bump(a, .95, .20) + .80 * bump(a, 2.95, .36) + .42 * bump(a, .15, .22) + .30 * bump(a, -2.55, .18) + .12 * np.sin(a * 5 + 1)
    ring = lambda a: g * (1 + .20 * np.sin(a + .3) + .10 * np.sin(2 * a + 1.3) + .06 * np.sin(5 * a)); here = lambda a: np.clip((np.sin(a - .15) + .62) / .5, 0, 1)
    H = hh * np.maximum(top(a), .05); q = (Y - y0) / H; T = w * here(a) * np.clip(1.05 - q, 0, 1) ** .70 * (1 + .25 * np.sin(a * 7 + Y * 9)); R = ring(a) + .55 * (Y - y0) + .9 * np.maximum(0, Y - y0 - .10) ** 2; d = np.abs(r - R) * .85 - T + np.maximum(0, y0 - Y) + np.maximum(0, q - 1.05) * H * .7 + .004; F.d = np.minimum(F.d, d.astype(F32))
    at2 = lambda a, q: (lambda y: np.array((c[0] + math.cos(a) * (ring(a) + .55 * y + .9 * max(0, y - .10) ** 2), y0 + y, c[1] + math.sin(a) * (ring(a) + .55 * y + .9 * max(0, y - .10) ** 2))))(q * hh * max(float(top(a)), .05))
    for a0, a1, k in ((2.55, 1.45, 1.), (1.25, .55, .8), (3.55, 2.70, .9), (.40, -.25, .6)): foam.tube([at2(a0 + (a1 - a0) * u, .97) for u in np.linspace(0, 1, 16)], w * k * (.08 + .52 * np.sin(np.pi * np.linspace(0, 1, 16)) ** 1.2), .03)
    for a0, L, k in ((1.98, .55, 1.), (.93, .34, .7), (2.80, .40, .85), (2.2, .24, .5), (.18, .20, .45)): A = at2(a0, .92); o = np.array((math.cos(a0), 0, math.sin(a0))); foam.hook(A, o * .8 + (0, 1., 0), o * .6 + (0, -1., 0), L * hh * 2.2, w * .85 * k, 1.9, .03, .2, .9, .8)
def burst(n):
    """One wave, not a spray of arms: it comes from under and behind the one it strikes (they stand at the origin, the blow goes along z), stands up over them like a cupped hand, winds over to one side at the crest, and falls: torn to a few long ribbons, then a low splash."""
    F, foam = pair([-1.70, -1.25, -1.10], [2.00, 1.60, 1.80], .040); X, Y, Z = np.meshgrid(*F.ax, indexing='ij'); q = [0, .55, .85, 1, 1.08, 1.1, 1.1, 1.1, 1.1][n]
    nz = [noise(F, 2.4, 31 + k, (0, -.25 * n, 0)) for k in range(3)]; Xw, Yw, Zw = X + .07 * nz[0], Y + .07 * nz[1], Z + .06 * nz[2]; m = min(n, 5); band = None
    cy, cz = [.0, .05, .08, .06, -.04, -.30][m], [.22, .20, .22, .26, .30, .34][m]; top = [1.0, 1.55, 2.05, 2.40, 2.60, 2.6][m]; R0 = [.42, .78, .92, .98, .98, .96][m]; T0 = [.27, .25, .225, .20, .15, .10][m]; Wd = [.50, .86, 1.02, 1.08, 1.08, 1.05][m]; tw = [.3, .7, 1., 1.15, 1.2, 1.2][m]
    rag = lambda x: .20 * np.sin(x * 4.1 + .6) + .13 * np.sin(x * 9.3 + 2.1) + .62 * x - .46 * x * x        # the crest is uneven and runs ahead on one side
    lean = lambda f: tw * (.40 * np.sin((f - .15) * .92) + .12 * np.clip(f - 1.2, 0, 2))                     # the whole of it winds over from one side to the other as it rises
    def par(x, y, z):
        y = y - cy; z = z - cz; f = np.arctan2(y, z); f = np.where(f < -2.2, f + TAU, f); x = x - lean(f); r = np.sqrt(y * y + z * z + .34 * x * x); edge = top + rag(x); wd = Wd * (.36 + .64 * np.clip((f + 1.35) / 2.3, 0, 1) ** .8) * (1 - .22 * np.clip(f - 1.2, 0, 1.3)); R = R0 * (1 - .24 * np.clip((f - 1.45) / 1.3, 0, 2) ** 1.6) * (1 + .10 * np.clip(-f, 0, 1.3)); return f, r, edge, wd, R, x
    rope = lambda x, wd, f: 1.5 * x / wd - .62 * f                                                          # three thick strands lie side by side in it and wind the same way
    def inv(x, fi, k=1.): R = float(par(np.float64(lean(fi)), np.float64(cy + math.sin(fi)), np.float64(cz + math.cos(fi)))[4]) * k; q = math.sqrt(max(.02, R * R - .34 * x * x)); return np.array((x + float(lean(fi)), cy + math.sin(fi) * q, cz + math.cos(fi) * q))
    if n < 5:
        f, r, edge, wd, R, xx = par(Xw, Yw, Zw); s = np.clip(1 - (xx / wd) ** 2, 0, 1); u = np.clip((edge - f) / .50, 0, 1); T = T0 * s ** .55 * np.clip(u, 0, 1) ** .5 * (1 + .30 * np.exp(-((edge - f - .26) / .18) ** 2)) * np.clip((f + 1.45) / .5, 0, 1) ** .6 * (1 + .40 * np.cos(TAU * rope(xx, wd, f)) * np.clip((f + 1.0) / .6, 0, 1))
        o = np.maximum(0, np.abs(xx) - wd) + np.maximum(0, f - edge) * .6 + np.maximum(0, -1.45 - f) * .6; F.d = (np.abs(r - R) - T + o + .006).astype(F32) * .85
        if n == 4: # it tears along its own strands: long slits, no two alike, from the crest down and from the foot up
            for x0, a, b2, w in ((.16, 2.5, .55, .085), (-.40, 1.9, .10, .070), (.62, 2.2, 1.0, .060), (-.12, -.9, .50, .065), (.42, -.8, .35, .050)): U = np.linspace(0, 1, 18); F.tube([inv(x0 * Wd + .10 * math.sin(v * 4 + x0 * 9), a + (b2 - a) * v) for v in U], w * (.35 + 1.0 * np.sin(np.pi * U ** .7)) * 1.75, .03, cut=True)
        # the horn: on the side it winds to, the crest goes on over and rolls in on itself
        e = [0, .72, .95, 1.05, 1.05][n]; c0 = np.array((.10, cy, cz)); H = np.array([(.15, .50, .62), (.62, .92, .56), (1.12, 1.02, .42), (1.42, .72, .26), (1.36, .36, .20), (1.08, .24, .24), (.94, .44, .30)]) * e + c0; U = np.linspace(0, 1, 26); P = np.stack([np.interp(U * 6, range(7), H[:, k]) for k in range(3)], 1)
        for _ in range(4): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
        RH = np.interp(U, (0, .3, .55, .8, 1), (.24, .22, .16, .085, .015)) * [0, .9, 1, .92, .62][n]; F.tube(P, RH, .10, .8, (0, 0, 1)); mid = P[12:].mean(0); inn = mid - P; inn /= np.linalg.norm(inn, axis=1, keepdims=True); foam.tube(P[7:] + inn[7:] * RH[7:, None] * .72, RH[7:] * .50 + .012, .03)
        for i, L in ((9, .34), (13, .46), (17, .26)): foam.hook(P[i] - inn[i] * RH[i] * .5, P[i + 1] - P[i - 1] - inn[i] * .06, -inn[i], L * e, .050 * [0, .9, 1, 1, .7][n], -1.4, .03, .2, .9, .7)
        for i, (x0, L, w, up) in enumerate(((-.80, .45, .070, 1.0), (-.52, .30, .060, .95), (-.26, .62, .095, 1.0), (.02, .34, .070, .94), (.24, .50, .080, 1.02), (.50, .85, .110, 1.0), (.74, .55, .085, 1.05))): # the crest breaks into fingers, no two of a length, that go on the way it turns
            x = x0 * Wd * .92; e2 = top + float(rag(x)); L *= [.5, .85, 1, 1.1, 1.0][n]; w *= [.8, 1.05, 1.1, 1, .8][n]; A = inv(x, e2 - .34); foam.lick(A, inv(x * 1.05, e2 + L * .40, 1.05 * up), inv(x * 1.12 + .06, e2 + L, 1.0 * up), w, .06, .25, root=.85, flat=.7, side=tuple(A - (0, cy, cz)))
        for i in range(7): # and both sides throw rags outward
            sd = 1 if i % 3 == 1 else -1; e2 = min(-.45 + 1.9 * i / 6 + .25 * h(i, 15), top - .5); wd1 = Wd * (.36 + .64 * min(1, max(0, (e2 + 1.35) / 2.3)) ** .8); L = (.16 + .50 * h(i, 16)) * [.4, .9, 1.1, 1.1, .9][n]; A = inv(sd * wd1 * .80, e2); foam.lick(A, inv(sd * (wd1 + L * .5), e2 + .12), inv(sd * (wd1 + L * .85), e2 + .42 * L / .4), (.040 + .06 * h(i, 17)) * [.8, 1, 1, .9, .7][n], .06, .25, root=.9, flat=.7, side=tuple(A - (0, cy, cz)))
        for i in range(5): # foam that runs down its back and its hollow, along the strands
            x = (h(i, 7) - .5) * 1.2 * Wd; e2 = top - .60 - .34 * i; crescent(foam, lambda v, x=x, e2=e2, i=i: inv(x - .42 * Wd * v * .9, e2 - (.75 + .4 * h(i, 9)) * v, 1.0 + (1 if i % 2 else -1) * T0 * .80 / R0), .060 * [1, 1, 1, .9, .7][n], side=(0, 0, 1))
        band = lambda P: (lambda f, r, edge, wd, R, x: np.clip(.5 + (.12 + .20 * (flow(np.stack([x * 7, f * 1.6, r], 1), 1., 12) - .5) * 2 - np.minimum((edge - f) * R0, (wd - np.abs(x)) * 1.1 + .07)) / .07 * .5, 0, 1) * np.clip((f + .9) / .4, 0, 1) * np.clip((T0 + .10 - np.abs(r - R)) / .05, 0, 1))(*par(P[:, 0], P[:, 1], P[:, 2])) * np.clip((P[:, 2] + .30) / .1, 0, 1)
        strokes = lambda P: (lambda f, r, edge, wd, R, x: flow(np.stack([rope(x, wd, f) * 2.7, f * .40, r * 1.2], 1), 1., 9))(*par(P[:, 0], P[:, 1], P[:, 2]))
    else: strokes = lambda P: flow(P * (1, .35, 1) + np.stack([.5 * P[:, 1], 0 * P[:, 1], .3 * P[:, 1]], 1), (3.4, 1., 3.4), 9)
    if n <= 2: # the blow itself, still arriving under it
        F.lick((0, -.05, -.55), (.1, -.35, -.05), (.0, -.75, .75), [.24, .22, .17][n], .10, .4, root=.8)
    if n in (5, 6): # what is left of the sheet: long ribbons of very different width that hang over from where the crest was and come down with it
        k = n - 5; U = np.linspace(0, 1, 24)
        for i, (x0, a, b2, w, dr) in enumerate(((.02, 2.55, -.55, .235, .02), (.58, 2.10, .10, .150, .10), (-.62, 1.60, -.95, .165, .00), (.98, 1.55, .55, .070, .22), (-.30, 2.75, 1.45, .060, .16))):
            if k and i in (1, 4): continue
            hi = a - .85 * k * (.8 + .3 * h(i, 81)); P = np.array([inv(x0 * Wd + .13 * math.sin(v * 5 + i * 2.1), hi + (b2 - hi) * v) for v in U]); P[:, 1] = np.maximum(P[:, 1] - dr - .34 * k - (.10 + .22 * k) * (1 - U) ** 2, -1.08); wv = w * (1 - .36 * k) * np.sin(np.pi * np.clip(U * .92 + .03, 0, 1) ** .62) ** .7 * (1 + .30 * np.sin(U * 13 + i * 1.7)) + .006; A = P[10] - (0, cy, cz); F.tube(P, wv, .05, .46, tuple(A)); foam.tube(P[:14] + np.array((.55, .15, 0)) * wv[:14, None], wv[:14] * .30 * (1 - .5 * U[:14]) + .004, .02, .7, tuple(A)); foam.lick(P[2], P[1] + (P[1] - P[4]) * .6, P[0] + (P[0] - P[4]) * 1.3 + (0, -.10, 0), wv[3] * .8, .03, .25, root=.9, flat=.7, side=tuple(A))
    if n >= 5: crown(F, foam, [.52, .80, 1.02, 1.16][n - 5], [.34, .60, .44, .12][n - 5], [.095, .115, .095, .060][n - 5])
    if n >= 4: # a few heavy drops, from a fist to a thumbnail: the big one still joined to a small one
        for i, (x, y, z, r, vx, vy, vz) in enumerate(((.62, .62, 1.12, .125, .5, .7, .9), (-.72, .30, .98, .075, -.7, .5, .6), (.95, .02, .40, .050, .9, .4, .1), (-.35, .95, .72, .036, -.2, .9, .5), (.12, .48, 1.35, .024, .1, .5, 1.))):
            t = (n - 4) * .13; v = np.array((vx, vy * .6 - 8. * t, vz)); p2 = np.array((x + vx * t * 1.3, y - .10 + vy * t * .6 - 5.6 * t * t, z + vz * t * .7)); v /= np.linalg.norm(v); g = 1 - .10 * (n - 4)
            if p2[1] < -1.0: F.ball((p2[0], -1.10, p2[2]), r * 1.9, .05, (1, .30, .8)); continue
            F.lick(p2 + v * r * .9, p2, p2 - v * r * (2.4 + 1.6 * h(i, 91)) + (0, r * .5, 0), r * g, .03, .34, root=.75); foam.lick(p2 + np.array((.5, .5, 0)) * r * g, p2 + (r * .55, r * .5, 0) - v * r, p2 - v * r * 2.6 + (0, r * .6, 0), r * .40, .02, .3)
            if i == 0: F.ball(p2 - v * r * 2.1 + (.05, .03, 0), r * .46, .06)
    for i in range([6, 10, 12, 10, 8, 5, 4, 3, 0][n]): a = i * GA; b2 = 1.9 * h(i, 61) - .3; rr = (.55 + .62 * q * (.7 + .5 * h(i, 62))); foam.ball((math.cos(a) * rr * math.cos(b2), .1 + math.sin(b2) * rr - .07 * max(0, n - 2) ** 1.6, .25 + math.sin(a) * rr * math.cos(b2)), .012 + .034 * h(i, 63) ** 2, 0, (1, 1.4, 1))
    F.d = np.maximum(F.d, (-1.16 - Y).astype(F32)); foam.d = np.maximum(foam.d, (-1.16 - Y).astype(F32)); return done(F, foam, [1700, 2300, 2600, 2700, 2700, 2300, 1900, 1300, 700][n], strokes, band)
def wrap(n):
    """Round the hips of the one it strikes, true to its depth: from every side half of it passes in front of them and half behind, and never higher than the ribs."""
    F, foam = pair([-1.0, -1.1, -1.0], [1.0, .30, 1.0], .030); a0 = [2.6, 2.3, 1.7, .9, .2, -.5][n]; span = [1.6, 3.2, 4.4, 4.2, 3.2, 2.0][n]; w = [.12, .145, .135, .11, .08, .05][n]; R = [.42, .48, .55, .62, .70, .78][n]; y0 = [-.25, -.30, -.34, -.40, -.52, -.72][n]
    path = lambda u, k=1., dy=0.: ((R + .10 * u) * k * math.sin(-(a0 + span * (1 - u)) + math.pi), y0 - .16 + .34 * u + dy + .04 * math.sin(u * 9 + n), (R + .10 * u) * k * math.cos(-(a0 + span * (1 - u)) + math.pi) + .05); u = np.linspace(0, 1, 40); P = np.array([path(v) for v in u]); F.tube(P, w * np.sin(np.pi * u ** .75) ** .6 * (1 + .12 * np.sin(u * 21)) + .006, .03, .75, (0, 1, 0))
    for i in range(3): A = .10 + .27 * i; crescent(foam, lambda v, A=A, i=i: path(min(1.02, A + .34 * v), 1.03 + .10 * v * v, w * (.75 + .35 * v)), .045 * w / .13, flat=.7)
    for i in range(8): v = h(i, 5); p = path(v, 1.1 + .3 * h(i, 6), .22 * h(i, 7)); foam.ball(p, .016 + .02 * h(i, 8), 0)
    return done(F, foam, [700, 1100, 1300, 1200, 900, 500][n], lambda P: flow(np.stack([P[:, 1] * 6, np.arctan2(P[:, 0], P[:, 2]) * .8, np.hypot(P[:, 0], P[:, 2]) * 4], 1), 1., 6))
if want('throw'): pack('water', [throw(i / 6) for i in range(6)])
if want('trail'): pack('water_trail', [trail(i) for i in range(6)])
if want('burst'): pack('water_burst', [burst(i) for i in range(1, 9)]) # nought is only the way up: the first drawing on the screen is already open
if want('wrap'): pack('water_wrap', [wrap(i) for i in range(6)])
