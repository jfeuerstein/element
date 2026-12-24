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
    if n >= 3:
        for i in range([0, 0, 0, 3, 5, 4][n]): # rags of it, no two alike: a bent body with foam along its back, some long and some hardly more than drops
            z = end * (i + .25 + .5 * h(i, 25)) / [1, 1, 1, 4, 5, 4][n]; c = cen(z); big = .5 + 1.1 * h(i, 21); q = [0, 0, 0, .085, .080, .050][n] * big; L = (.12 + .20 * h(i, 22)) * (1.2 if big > 1 else .7); b1 = (h(i, 23) - .5) * .30; b2 = (h(i, 24) - .5) * .30; A = np.array((c[0] + .16 * math.cos(i * 2.4), c[1] + .13 * math.sin(i * 1.7), z)); F.lick(A + (0, 0, L), A + (b1, b2, 0), A + (b1 * .3, b2 * .2 - .05, -L * 1.5), q, .05, .3, root=.6); foam.lick(A + (0, q * .7, L * .8), A + (b1, b2 + q * 1.5, 0), A + (b1 * .4, b2 * .2 + q * .5, -L * 1.7), q * .42, .02, .35)
    for i in range(12): z = end * h(i, 31); c = cen(z); a = i * GA; foam.ball((c[0] + (.22 + .16 * h(i, 32)) * math.cos(a), c[1] + (.22 + .16 * h(i, 32)) * math.sin(a) - sag * .5, z), (.018 + .020 * h(i, 33)) * (1.1 - .1 * n), 0, (1, 1, 1.6))
    return done(F, foam, [1700, 1700, 1600, 1500, 1000, 600][n], lambda P: twist(P, p))
def burst(n):
    """One wave, not a spray of arms: it comes from under and behind the one it strikes (they stand at the origin, the blow goes along z), stands up over them like a cupped hand, curls over at the crest, and falls."""
    F, foam = pair([-1.75, -1.25, -1.30], [1.85, 1.60, 1.65], .040); X, Y, Z = np.meshgrid(*F.ax, indexing='ij'); q = [0, .55, .85, 1, 1.08, 1.1, 1.1, 1.1][n]
    nz = [noise(F, 2.4, 31 + k, (0, -.25 * n, 0)) for k in range(3)]; Xw, Yw, Zw = X + .07 * nz[0], Y + .07 * nz[1], Z + .06 * nz[2]
    if n < 6:
        cy, cz = [.0, .05, .08, .06, -.06, -.34][n], [.22, .20, .22, .26, .30, .34][n]; top = [1.0, 1.55, 2.10, 2.45, 2.65, 2.2][n]; R0 = [.42, .78, .92, .98, .98, .90][n]; T0 = [.27, .25, .225, .19, .135, .08][n]; Wd = [.50, .92, 1.12, 1.18, 1.18, 1.10][n]
        rag = lambda x: .20 * np.sin(x * 4.1 + .6) + .13 * np.sin(x * 9.3 + 2.1) + .50 * x - .42 * x * x        # the crest is uneven and runs ahead on one side
        lean = lambda f: .22 * np.clip(f + .6, 0, 4) - .10                                                      # and the whole of it leans that way
        def par(x, y, z):
            y = y - cy; z = z - cz; f = np.arctan2(y, z); f = np.where(f < -2.2, f + TAU, f); x = x - lean(f); r = np.sqrt(y * y + z * z + .34 * x * x); edge = top + rag(x); wd = Wd * (.36 + .64 * np.clip((f + 1.35) / 2.3, 0, 1) ** .8); R = R0 * (1 - .24 * np.clip((f - 1.45) / 1.3, 0, 2) ** 1.6) * (1 + .10 * np.clip(-f, 0, 1.3)); return f, r, edge, wd, R, x
        f, r, edge, wd, R, xx = par(Xw, Yw, Zw); s = np.clip(1 - (xx / wd) ** 2, 0, 1); u = np.clip((edge - f) / .50, 0, 1); T = T0 * s ** .55 * np.clip(u, 0, 1) ** .5 * (1 + .30 * np.exp(-((edge - f - .26) / .18) ** 2)) * np.clip((f + 1.45) / .5, 0, 1) ** .6
        o = np.maximum(0, np.abs(xx) - wd) + np.maximum(0, f - edge) * .6 + np.maximum(0, -1.45 - f) * .6; F.d = (np.abs(r - R) - T + o + .006).astype(F32) * .85
        if n >= 4: # it wears through from the middle
            a = np.stack([(.80 * Xw + .60 * Yw + .16 * nz[1] + .3 * n) * 2.3, (-.52 * Xw + .69 * Yw + .50 * Zw + .16 * nz[2]) * 1.8, (.30 * Xw - .40 * Yw + .87 * Zw + .16 * nz[0]) * 2.3], -1).reshape(-1, 3) # turned and bent, or the holes come out square
            hole = (flow(a, 1., 57) + .30 * flow(a * 2.3, 1., 58) - .65).reshape(X.shape) * 2; F.d = np.maximum(F.d, (hole - [0, 0, 0, 0, .28, -.06][n]) * .30).astype(F32)
        def inv(x, fi, k=1.): R = float(par(np.float64(lean(fi)), np.float64(cy + math.sin(fi)), np.float64(cz + math.cos(fi)))[4]) * k; q = math.sqrt(max(.02, R * R - .34 * x * x)); return np.array((x + float(lean(fi)), cy + math.sin(fi) * q, cz + math.cos(fi) * q))
        for i, (x0, L, w, up) in enumerate(((-.80, .45, .070, 1.0), (-.52, .30, .060, .95), (-.26, .62, .095, 1.0), (.02, .34, .070, .94), (.24, .50, .080, 1.02), (.50, .85, .110, 1.0), (.74, .55, .085, 1.05), (.92, .40, .06, 1.0))): # the crest breaks into fingers, no two of a length, that go on the way it turns
            x = x0 * Wd * .92; e = top + float(rag(x)); L *= [.5, .85, 1, 1.1, 1.0, .7][n]; w *= [.8, 1.05, 1.1, 1, .8, .5][n]; A = inv(x, e - .34); foam.lick(A, inv(x * 1.05, e + L * .40, 1.05 * up), inv(x * 1.12 + .06, e + L, 1.0 * up), w, .06, .25, root=.85, flat=.7, side=tuple(A - (0, cy, cz)))
        for i in range(10): # and both sides throw rags outward
            sd = 1 if i % 2 else -1; e = -.55 + 2.1 * (i // 2) / 4 + .25 * h(i, 15); e = min(e, top - .5); wd1 = Wd * (.36 + .64 * min(1, max(0, (e + 1.35) / 2.3)) ** .8); L = (.22 + .42 * h(i, 16)) * [.4, .9, 1.1, 1.1, .9, .5][n]; A = inv(sd * wd1 * .80, e); B = inv(sd * (wd1 + L * .5), e + .12); C = inv(sd * (wd1 + L * .85), e + .42 * L / .4); foam.lick(A, B, C, (.055 + .04 * h(i, 17)) * [.8, 1, 1, .9, .7, .5][n], .06, .25, root=.9, flat=.7, side=tuple(A - (0, cy, cz)))
        for i in range(6): # rags of foam that run down its back and its hollow
            x = (h(i, 7) - .5) * 1.1 * Wd; e = top - .60 - .30 * i; crescent(foam, lambda v, x=x, e=e, i=i: inv(x * (1 - .35 * v), e - (.75 + .3 * h(i, 9)) * v, 1.0 + (1 if i % 2 else -1) * T0 * .72 / R0), .060 * [1, 1, 1, .9, .7, .4][n], side=(0, 0, 1))
        band = lambda P: (lambda f, r, edge, wd, R, x: np.clip(.5 + (.13 + .20 * (flow(np.stack([x * 7, f * 1.6, r], 1), 1., 12) - .5) * 2 - np.minimum((edge - f) * R0, (wd - np.abs(x)) * 1.1 + .07)) / .07 * .5, 0, 1) * np.clip((f + .9) / .4, 0, 1) * np.clip((T0 + .10 - np.abs(r - R)) / .05, 0, 1))(*par(P[:, 0], P[:, 1], P[:, 2]))
        strokes = lambda P: (lambda f, r, edge, wd, R, x: flow(np.stack([x * 4.4 / wd + .5 * f, f * .50, r * 1.2], 1), 1., 9))(*par(P[:, 0], P[:, 1], P[:, 2]))
    else: band = None; strokes = lambda P: flow(P, (3, 1, 3), 9)
    if n <= 2: # the blow itself, still arriving under it
        F.lick((0, -.05, -.55), (.1, -.35, -.05), (.0, -.75, .75), [.24, .22, .17][n], .10, .4, root=.8)
    if n >= 4: # what falls: heavy drops, long while they fall and flat where they land
        for i in range([0, 0, 0, 0, 7, 11, 10, 6][n]):
            a = i * GA + .3; rr = .80 + .45 * h(i, 41); y = [0, 0, 0, 0, .1, -.35, -.80, -1.02][n] + .45 * (h(i, 42) - .5) * (1 if n < 7 else .1); c = np.array((math.cos(a) * rr, y, .35 + math.sin(a) * rr * .8)); w = (.05 + .07 * h(i, 43)) * [0, 0, 0, 0, .8, 1, .95, .6][n]
            if y - w < -1.02: F.ball((c[0], -1.05, c[2]), w * 1.7, .06, (1, .45, 1)); foam.ball((c[0] + w * .4, -1.03, c[2] - w * .5), w * 1.1, .03, (1, .42, .6))
            else: F.lick(c + (0, -w * 1.2, 0), c, c + (.05, w * 3.2, 0), w, .05, .3, root=.6); i % 3 or foam.lick(c + (w * .6, -w * .3, 0), c + (w * .9, w * .8, 0), c + (.05, w * 3.6, 0), w * .42, .02, .3)
    if n >= 5: # a low crown where it hits the ground
        g = [0, 0, 0, 0, 0, .55, 1.0, 1.25][n]; hh = [0, 0, 0, 0, 0, .30, .26, .08][n]; w = [0, 0, 0, 0, 0, .07, .06, .035][n]
        for i in range(13): a = i / 13 * TAU + .3 * h(i, 51); d = np.array((math.cos(a), 0, math.sin(a) * .85)); B = np.array((0, -1.12, .35)) + d * g * (.62 + .15 * h(i, 52)); k = hh * (.4 + 1.1 * h(i, 53)); F.lick(B - d * .16, B + (0, .02, 0), B + d * .16 + (0, k, 0), w * 1.5, .08, .3, root=.9); foam.lick(B + d * .06 + (0, k * .45, 0), B + d * .14 + (0, k * .8, 0), B + d * .30 + (0, k * 1.2, 0), w * .8, .02, .35)
    for i in range([8, 14, 18, 18, 18, 14, 8, 4][n]): a = i * GA; b = 1.9 * h(i, 61) - .3; rr = (.55 + .62 * q * (.7 + .5 * h(i, 62))); foam.ball((math.cos(a) * rr * math.cos(b), .1 + math.sin(b) * rr - .07 * max(0, n - 2) ** 1.6, .25 + math.sin(a) * rr * math.cos(b)), (.018 + .026 * h(i, 63)), 0, (1, 1.4, 1))
    return done(F, foam, [1700, 2300, 2600, 2700, 2600, 2200, 1500, 700][n], strokes, band)
def wrap(n):
    """Round the hips of the one it strikes, true to its depth: from every side half of it passes in front of them and half behind, and never higher than the ribs."""
    F, foam = pair([-1.0, -1.1, -1.0], [1.0, .30, 1.0], .030); a0 = [2.6, 2.3, 1.7, .9, .2, -.5][n]; span = [1.6, 3.2, 4.4, 4.2, 3.2, 2.0][n]; w = [.12, .145, .135, .11, .08, .05][n]; R = [.42, .48, .55, .62, .70, .78][n]; y0 = [-.25, -.30, -.34, -.40, -.52, -.72][n]
    path = lambda u, k=1., dy=0.: ((R + .10 * u) * k * math.sin(-(a0 + span * (1 - u)) + math.pi), y0 - .16 + .34 * u + dy + .04 * math.sin(u * 9 + n), (R + .10 * u) * k * math.cos(-(a0 + span * (1 - u)) + math.pi) + .05); u = np.linspace(0, 1, 40); P = np.array([path(v) for v in u]); F.tube(P, w * np.sin(np.pi * u ** .75) ** .6 * (1 + .12 * np.sin(u * 21)) + .006, .03, .75, (0, 1, 0))
    for i in range(3): A = .10 + .27 * i; crescent(foam, lambda v, A=A, i=i: path(min(1.02, A + .34 * v), 1.03 + .10 * v * v, w * (.75 + .35 * v)), .045 * w / .13, flat=.7)
    for i in range(8): v = h(i, 5); p = path(v, 1.1 + .3 * h(i, 6), .22 * h(i, 7)); foam.ball(p, .016 + .02 * h(i, 8), 0)
    return done(F, foam, [700, 1100, 1300, 1200, 900, 500][n], lambda P: flow(np.stack([P[:, 1] * 6, np.arctan2(P[:, 0], P[:, 2]) * .8, np.hypot(P[:, 0], P[:, 2]) * 4], 1), 1., 6))
if want('throw'): pack('water', [throw(i / 6) for i in range(6)])
if want('trail'): pack('water_trail', [trail(i) for i in range(6)])
if want('burst'): pack('water_burst', [burst(i) for i in range(1, 8)]) # nought is only the way up: the first drawing on the screen is already open
if want('wrap'): pack('water_wrap', [wrap(i) for i in range(6)])
