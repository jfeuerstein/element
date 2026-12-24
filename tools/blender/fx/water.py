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
def crown(F, foam, g, hh, w, y0=-1.12, c=(0, .42), left=1.):
    """Where it comes down: one low wall of water all in one piece, thrown on along the blow. High in two or three places, a mere lip in others, gone on the side the blow came from. Not a ring of points."""
    X, Y, Z = np.meshgrid(*F.ax, indexing='ij'); X = X - c[0]; Z = Z - c[1]; a = np.arctan2(Z, X); r = np.hypot(X, Z)
    bump = lambda a, m, s: np.exp(-(((a - m + math.pi) % TAU - math.pi) / s) ** 2); top = lambda a: .10 + 1.00 * bump(a, 1.95, .30) + .62 * bump(a, .95, .20) + .80 * bump(a, 2.95, .36) + .42 * bump(a, .15, .22) + .30 * bump(a, -2.55, .18) + .12 * np.sin(a * 5 + 1)
    full = lambda a: np.clip((top(a) - .62 * (1 - left)) / .22, 0, 1) if left < 1 else 1.; ring = lambda a: g * (1 + .20 * np.sin(a + .3) + .10 * np.sin(2 * a + 1.3) + .06 * np.sin(5 * a)); here = lambda a: np.clip((np.sin(a - .15) + .62) / .5, 0, 1)
    H = hh * np.maximum(top(a), .05); q = (Y - y0) / H; T = w * here(a) * full(a) * np.clip(1.05 - q, 0, 1) ** .70 * (1 + .25 * np.sin(a * 7 + Y * 9)); R = ring(a) + .55 * (Y - y0) + .9 * np.maximum(0, Y - y0 - .10) ** 2; d = np.abs(r - R) * .85 - T + np.maximum(0, y0 - Y) + np.maximum(0, q - 1.05) * H * .7 + .004; F.d = np.minimum(F.d, d.astype(F32))
    at2 = lambda a, q: (lambda y: np.array((c[0] + math.cos(a) * (ring(a) + .55 * y + .9 * max(0, y - .10) ** 2), y0 + y, c[1] + math.sin(a) * (ring(a) + .55 * y + .9 * max(0, y - .10) ** 2))))(q * hh * max(float(top(a)), .05))
    for a0, a1, k in ((2.55, 1.45, 1.), (1.25, .55, .8), (3.55, 2.70, .9), (.40, -.25, .6)): foam.tube([at2(a0 + (a1 - a0) * u, .97) for u in np.linspace(0, 1, 16)], w * k * left * (.05 + .36 * np.sin(np.pi * np.linspace(0, 1, 16)) ** 1.2), .03)
    for a0, L, k in ((1.98, .55, 1.), (.93, .34, .7), (2.80, .40, .85), (2.2, .24, .5), (.18, .20, .45)): A = at2(a0, .92); o = np.array((math.cos(a0), 0, math.sin(a0))); foam.hook(A, o * .8 + (0, 1., 0), o * .6 + (0, -1., 0), L * hh * 2.2 * left, w * .85 * k * left, 1.9, .03, .2, .9, .8)
# the line of the wave: out of the floor on one side, up behind the one it strikes, over their head and down on the other side in front of them. An arc from behind, from the side and from the quarter, with open air under it
LINE = np.array(((-.92, -1.20, .34), (-1.10, -.72, .54), (-1.20, -.04, .72), (-1.04, .62, .80), (-.52, 1.10, .68), (.20, 1.30, .40), (.86, 1.16, .10), (1.26, .74, -.10), (1.16, .30, -.18), (.86, .22, -.16)))
def along(K, m):
    """A smooth line through the points K, m points at even steps."""
    t = np.linspace(0, len(K) - 1, 600); i = np.clip(t.astype(int), 0, len(K) - 2); f = (t - i)[:, None]; p = np.vstack([2 * K[0] - K[1], K, 2 * K[-1] - K[-2]]); a, b, c, d = p[i], p[i + 1], p[i + 2], p[i + 3]
    q = .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); u = np.linspace(0, s[-1], m); return np.stack([np.interp(u, s, q[:, k]) for k in range(3)], 1), s[-1]
def burst(n):
    """One breaking wave round the one it strikes, who stands at the origin (the blow goes along z): a thick band of water that stands up on one side, turns as it goes over them and curls down, foam along its outer lip. Then it tears along its strands, falls as a few long ribbons, and ends as a low splash."""
    F, foam = pair([-1.75, -1.25, -1.10], [1.85, 1.95, 1.75], .040); m = 130; e = [.55, .80, .94, 1.03, 1.08, 1.10, 1.10, 1.10, 1.10][n]; end = [.45, .66, .92, 1., 1., 1., 1., 1., 1.][n]; base = np.array((0, -1.14, .30)); L0, Ln = along(base + (LINE - base) * e, m)
    ip = lambda x, a, b: np.interp(x, a, b); unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9); U = np.linspace(0, 1, m); T = unit(np.gradient(L0, axis=0)); rad = L0 - np.array((0, .08, .30)); rad = unit(rad - T * (rad * T).sum(1, keepdims=True)); B = np.cross(T, rad); phi = ip(U, (0, .35, .7, 1), (.10, .50, .85, 1.15))[:, None]; wide = np.cos(phi) * B + np.sin(phi) * rad; inn = np.cross(T, wide); cup = .60
    vs = (0, .10, .32, .58, .80, .94, 1.); fat = [1., 1.05, 1., .92, .72, 0, 0, 0, 0][n]; wd = lambda v: ip(v, vs, (.46, .47, .55, .49, .36, .19, .02)) * e; tk = lambda v: ip(v, vs, (.20, .20, .185, .165, .130, .085, .012)) * fat; lip = lambda u: 1 + .16 * np.sin(u * 19 + 1.1) + .10 * np.sin(u * 43 + .4)
    def loc(G):
        """Where a point lies on the band: how far along (0 to 1), across (outer lip positive) and through it, in metres."""
        o = np.empty((3, len(G)))
        for k in range(0, len(G), 40000):
            g = G[k:k + 40000]; i = ((g[:, None] - L0[None]) ** 2).sum(2).argmin(1); d = g - L0[i]; t = (d * T[i]).sum(1); uu = U[i] + t / Ln; i2 = np.clip(np.round(uu * (m - 1)).astype(int), 0, m - 1); o[0, k:k + 40000] = uu; o[1, k:k + 40000] = (d * wide[i2]).sum(1); o[2, k:k + 40000] = (d * inn[i2]).sum(1)
        return o
    def on(u, a, side=0.):
        """The point of the band at u, a share a of its half width across; side 1 is the face turned to the one it goes over, -1 its back."""
        i = min(m - 1, max(0, int(round(u * end * (m - 1))))); w = float(wd(u)); return L0[i] + wide[i] * a * w + inn[i] * (cup * (a * w) ** 2 + side * float(tk(u)) * max(0, 1 - a * a) ** .55), T[i], wide[i], inn[i]
    band = None
    if n < 5:
        X, Y, Z = np.meshgrid(*F.ax, indexing='ij'); nz = [noise(F, 2.3, 31 + k, (0, -.25 * n, 0)) for k in range(3)]; u, a, b = (q.reshape(X.shape) for q in loc(np.stack([(q + .06 * w).ravel() for q, w in zip((X, Y, Z), nz)], 1))); v = u / end; w = wd(np.clip(v, 0, 1)); w = np.where(a > 0, w * lip(u), w)
        s = np.clip(1 - (a / w) ** 2, 0, 1); th = tk(np.clip(v, 0, 1)) * s ** .55 * (1 + .34 * np.cos(TAU * (1.35 * a / w - .9 * u))); F.d = ((np.abs(b - cup * a * a) - th) * .8 + np.maximum(0, np.abs(a) - w) + np.maximum(0, v - 1) * end * Ln + np.maximum(0, -u) * Ln + .005).astype(F32)
        F.ball((-.84 * e, -1.13, .40), .50 * e, .20, (1.35, .30, 1.15)) # it draws the water up out of a low swell, which runs out over the floor in a few uneven tongues
        for i, (a2, l, r) in enumerate(((2.6, .62, .080), (3.6, .40, .060), (1.7, .50, .070), (.9, .34, .050), (4.6, .48, .055), (5.6, .30, .045))): D = np.array((math.cos(a2), .16, math.sin(a2))); C0 = np.array((-.84 * e, -1.09, .40)) + D * (.42, 0, .36) * e; F.hook(C0, D, (0, 1., 0), l * e, r, .9, .09, .2, .9, .6, 1.4); foam.hook(C0 + D * l * .45 * e + (0, .03, 0), D, (0, 1., 0), l * .62 * e, r * .62, 1.5, .03, .25, .5, .7, 1.4)
        if n == 4: # it tears along its own strands: long slits, no two alike, and right through once, low on the way up
            for u0, a0, u1, a1, r in ((.98, .30, .46, .10, .095), (.90, -.35, .60, -.45, .060), (.10, .15, .40, -.10, .080), (.36, -1.0, .52, 1.0, .085)): Q = np.array([on(u0 + (u1 - u0) * q, a0 + (a1 - a0) * q + .12 * math.sin(q * 5))[0] for q in np.linspace(0, 1, 16)]); F.tube(Q, r * (.45 + .9 * np.sin(np.pi * np.linspace(0, 1, 16) ** .7)), .03, cut=True)
        # a second, thinner tongue leaves it on the way up and goes its own way, and a low one answers on the other side
        g = [.4, .75, 1., 1.05, .9][n]; A, t, o, q = on(.44 if n > 1 else .6, .55); F.hook(A, t * .75 + o * .9, t * .2 + q * .8, .80 * g, .105 * g, 1.5, .08, .25, .9, .6, 1.4); f2 = foam.hook(A + o * .06, t * .75 + o * .95, t * .2 + q * .8, .74 * g, .045 * g, 1.5, .03, .3, .3, .7, 1.4)
        P2 = F.hook((-.60, -1.06, .52), (.95, .16, .42), (.2, 1., .3), .95 * g, .120 * g, .9, .10, .3, .9, .6, 1.3); foam.tube(P2[8:] + (0, .07, .02), .045 * g * np.sin(np.linspace(.5, 3.0, len(P2) - 8)) + .006, .03, .7)
        for i, (u0, l, r) in enumerate(((.20, .22, .045), (.31, .40, .062), (.50, .26, .050), (.60, .52, .075), (.70, .30, .052), (.79, .56, .070), (.87, .28, .045), (.95, .46, .055))): # claws of foam on the outer lip, no two of a length, all thrown the way it goes
            A, t, o, q = on(u0, .90 * float(lip(u0 * end))); foam.hook(A, o * (.95 - .5 * u0) + t * (.35 + .6 * u0), t * .8 + q * .8, l * [.5, .85, 1, 1.1, 1.][n], r * [.8, 1, 1, .95, .75][n], 1.3 + .6 * h(i, 5), .035, .22, .9, .75, 1.3)
        for i, (a0, l, r, c) in enumerate(((-.75, .30, .045, 1.5), (-.15, .52, .070, 1.7), (.40, .36, .055, 1.3), (.85, .24, .040, 1.0))): A, t, o, q = on(.93, a0); foam.hook(A - t * .05, t + o * .25 * a0, q, l * [.5, .85, 1, 1.05, .9][n], r * [.8, 1, 1, .95, .75][n], c, .04, .22, .9, .75, 1.4) # and the torn end of it
        for i, (u0, a0, l, sd) in enumerate(((.16, -.55, .26, 1), (.30, .20, .30, 1), (.54, -.50, .24, 1), (.24, .10, .30, -1), (.50, -.30, .26, -1), (.68, .25, .20, -1))): crescent(foam, lambda q, u0=u0, a0=a0, l=l, sd=sd: on(u0 + l * q, a0 + .30 * q, 1.0 * sd)[0], .042 * [1, 1, 1, .9, .7][n], side=tuple(on(u0, a0)[3])) # foam that streams along the strands
        def band(P): u, a, b = loc(P); v = np.clip(u / end, 0, 1); w = wd(v) * lip(u); r = .035 + .16 * flow(np.stack([u * Ln * 2.1, a * 0, b * 0], 1), 1., 12) * (.45 + .75 * v); return np.clip(.5 + (r - (w - a)) / .07 * .5, 0, 1) * np.clip((u - .10) / .08, 0, 1) * np.clip((tk(v) + .11 - np.abs(b - cup * a * a)) / .05, 0, 1)
        def strokes(P): u, a, b = loc(P); return flow(np.stack([a / np.maximum(wd(np.clip(u / end, 0, 1)), .1) * 2.5 - 1.6 * u, u * Ln * .45, b * 2.], 1), 1., 9)
    else: strokes = lambda P: flow(P * (1, .35, 1) + np.stack([.5 * P[:, 1], 0 * P[:, 1], .3 * P[:, 1]], 1), (3.4, 1., 3.4), 9)
    if n <= 2: # the blow itself, still arriving under it
        F.lick((0, -.05, -.55), (.1, -.35, -.05), (-.15, -.80, .60), [.24, .22, .17][n], .10, .4, root=.8)
    if n in (5, 6): # what is left of it: long ribbons of very different width that come down where the arc was
        k = n - 5; Q = np.linspace(0, 1, 26)
        for i, (u0, u1, a0, w, dr, tilt, mx, mz) in enumerate(((.94, .50, .05, .185, .16, .55, .12, -.10), (.36, .06, -.10, .150, .10, -.20, -.10, .12), (1.02, .76, .9, .080, .46, .1, .22, -.12), (.64, .34, -.9, .055, .36, -.5, .05, -.22))): # each goes its own way and hangs, or together they still draw the arc
            if k and i in (1, 3): continue
            P = np.array([on(min(1, u0 + (u1 - u0) * (q * (1 - .30 * k) + .15 * k)), a0 + .22 * math.sin(q * 4 + i))[0] for q in Q]); P[:, 1] = np.maximum(P[:, 1] - dr - .62 * k - tilt * (1 + .5 * k) * (.5 - Q) - (.22 + .20 * k) * (2 * Q - 1) ** 2, -1.08); P = P + np.array((mx, 0, mz)) * (1 + .8 * k); wv = w * (1 - .34 * k) * np.sin(np.pi * np.clip(Q * .92 + .03, 0, 1) ** .62) ** .7 * (1 + .30 * np.sin(Q * 13 + i * 1.7)) + .006; A = on(.5 * (u0 + u1), a0)[3]; F.tube(P, wv, .05, .5, tuple(A)); O = on(.5 * (u0 + u1), a0)[2]; foam.tube(P[2:17] + O * wv[2:17, None] * .75, wv[2:17] * .30 * np.sin(np.linspace(.4, 3.1, 15)) + .004, .02, .7, tuple(A)); foam.lick(P[2], P[1] + (P[1] - P[4]) * .6, P[0] + (P[0] - P[4]) * 1.2 + (0, -.08, 0), wv[3] * .45, .03, .25, root=.9, flat=.7, side=tuple(A))
    if n >= 5: crown(F, foam, [.52, .80, 1.02, 1.16][n - 5], [.34, .60, .40, .15][n - 5], [.095, .115, .100, .085][n - 5], left=[1, 1, .8, .35][n - 5])
    if n >= 4: # a few heavy drops, from a fist to a thumbnail
        for i, (x, y, z, r, vx, vy, vz) in enumerate(((1.34, .98, .26, .125, .5, .5, .4), (-1.05, .95, .85, .070, -.6, .5, .5), (.55, 1.30, .50, .048, .4, .8, .2), (-.45, 1.45, .75, .034, -.3, .7, .3), (1.30, .30, .10, .022, .8, .4, -.1))):
            t = (n - 4) * .13; v = np.array((vx, vy * .6 - 13. * t, vz)); p2 = np.array((x + vx * t * 1.3, y - .10 + vy * t * .6 - 8.5 * t * t, z + vz * t * .7)); v /= np.linalg.norm(v); g = 1 - .10 * (n - 4)
            if p2[1] < -1.0: F.ball((p2[0], -1.10, p2[2]), r * 1.9, .05, (1, .30, .8)); continue
            if i in (2, 4): F.ball(p2, r * g, .02, (1, 1.15, 1)); continue
            F.lick(p2 + v * r * .6, p2, p2 - v * r * [.9, 3.6, 0, 2.6][i] + (r * .6, r * .3, 0), r * g * [1.15, .8, 1, 1][i], .03, .34, root=.95); foam.lick(p2 + np.array((.7, .6, 0)) * r * g, p2 + (r * .75, r * .6, 0) - v * r * .6, p2 - v * r * 1.3 + (r * .5, r * .5, 0), r * .24, .02, .3)
    if n < 6:
        for i in range([5, 8, 10, 9, 7, 4][n]): u0 = .15 + .85 * h(i, 61); A, t, o, q = on(u0, 1.); foam.ball(A + o * (.10 + .34 * h(i, 62)) + t * .2 * h(i, 63) - (0, .05 * max(0, n - 2) ** 1.6, 0), .012 + .034 * h(i, 64) ** 2, 0, (1, 1.4, 1))
    F.d = np.maximum(F.d, (-1.16 - Y0(F)).astype(F32)); foam.d = np.maximum(foam.d, (-1.16 - Y0(F)).astype(F32)); return done(F, foam, [1700, 2300, 2700, 2800, 2700, 2300, 1900, 1300, 700][n], strokes, band)
def Y0(F): return np.broadcast_to(F.ax[1][None, :, None], F.d.shape)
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
