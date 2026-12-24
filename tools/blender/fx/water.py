"""Water: the thrown body (a loop), what is left of it between the hand and the one it struck, the wave that breaks over them, and the turn it takes round their hips.  blender -b --factory-startup --python water.py -- [throw] [trail] [burst] [wrap] [wall] [runs] [ground]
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
# the lines of the wave (across, up, along the blow). It comes off the body at the hip, not out of the floor: with a stem under it and a tongue level behind the hips it was a seat with somebody on it. One long arc goes up beside them, over their head and comes down further on; a second one half as long leaves it on the way up; a third falls from the hip, down and away, to a point. All of them lean the way the blow goes
ARCS = (dict(K=((-.62, -.66, -.30), (-.90, -.50, -.18), (-1.06, -.10, .02), (-1.00, .50, .26), (-.66, 1.08, .48), (-.08, 1.34, .68), (.50, 1.16, .82), (.86, .72, .88), (.90, .24, .80)), w=(.03, .16, .29, .34, .27, .15, .02), t=(.03, .13, .16, .14, .11, .07, .012), late=0.),
        dict(K=((-1.04, .02, .02), (-1.02, .44, .02), (-.88, .86, .06), (-.62, 1.16, .16), (-.34, 1.24, .30), (-.14, 1.12, .40)), w=(.06, .12, .17, .16, .11, .06, .015), t=(.06, .09, .10, .09, .07, .045, .012), late=.12),
        dict(K=((-.86, -.36, -.12), (-.62, -.30, .12), (-.34, -.38, .40), (-.08, -.56, .68), (.12, -.82, .92)), w=(.08, .14, .17, .14, .09, .05, .012), t=(.07, .10, .10, .08, .06, .035, .010), late=.10))
VS = (0, .10, .32, .58, .80, .94, 1.)
def along(K, m):
    """A smooth line through the points K, m points at even steps."""
    t = np.linspace(0, len(K) - 1, 600); i = np.clip(t.astype(int), 0, len(K) - 2); f = (t - i)[:, None]; p = np.vstack([2 * K[0] - K[1], K, 2 * K[-1] - K[-2]]); a, b, c, d = p[i], p[i + 1], p[i + 2], p[i + 3]
    q = .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); u = np.linspace(0, s[-1], m); return np.stack([np.interp(u, s, q[:, k]) for k in range(3)], 1), s[-1]
class Band:
    """One arc of a wave: a curved band along a line, thick in the middle, narrow where it starts and ends."""
    def __init__(s, arc, e, end, fat, cup=.60, m=110):
        base = np.array((-.62, -.60, -.28)); s.L, s.Ln = along(base + (np.array(arc['K']) - base) * e, m); unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9); s.m = m; s.U = np.linspace(0, 1, m); s.T = unit(np.gradient(s.L, axis=0))
        r = s.L - np.array((0, -.10, .32)) * e; r = unit(r - s.T * (r * s.T).sum(1, keepdims=True)); B = np.cross(s.T, r); phi = np.interp(s.U, (0, .35, .7, 1), (.80, 1.0, 1.15, 1.3))[:, None]; s.wide = np.cos(phi) * B + np.sin(phi) * r; s.inn = np.cross(s.T, s.wide)
        s.e, s.end, s.cup, s.fat, s.aw, s.at = e, max(.05, end - arc['late'] * (end < 1)), cup, fat, arc['w'], arc['t']
    def wd(s, v): return np.interp(v, VS, s.aw) * s.e
    def tk(s, v): return np.interp(v, VS, s.at) * s.fat
    def lip(s, u): return 1 + .16 * np.sin(u * 19 + 1.1) + .10 * np.sin(u * 43 + .4)
    def loc(s, G):
        """Where a point lies on the band: how far along (0 to 1), across (outer lip positive) and through it, in metres."""
        o = np.empty((3, len(G)))
        for k in range(0, len(G), 40000):
            g = G[k:k + 40000]; i = ((g[:, None] - s.L[None]) ** 2).sum(2).argmin(1); d = g - s.L[i]; t = (d * s.T[i]).sum(1); uu = s.U[i] + t / s.Ln; i2 = np.clip(np.round(uu * (s.m - 1)).astype(int), 0, s.m - 1); o[0, k:k + 40000] = uu; o[1, k:k + 40000] = (d * s.wide[i2]).sum(1); o[2, k:k + 40000] = (d * s.inn[i2]).sum(1)
        return o
    def on(s, u, a, side=0.):
        """The point of the band at u, a share a of its half width across; side 1 is the face turned inward, -1 its back. With it the way along, outward and inward."""
        i = min(s.m - 1, max(0, int(round(u * s.end * (s.m - 1))))); w = float(s.wd(u)); return s.L[i] + s.wide[i] * a * w + s.inn[i] * (s.cup * (a * w) ** 2 + side * float(s.tk(u)) * max(0, 1 - a * a) ** .55), s.T[i], s.wide[i], s.inn[i]
    def far(s, u, a, b):
        """How far outside the band a place on it is."""
        v = u / s.end; w = s.wd(np.clip(v, 0, 1)); w = np.where(a > 0, w * s.lip(u), w); q = np.clip(1 - (a / np.maximum(w, 1e-3)) ** 2, 0, 1); th = s.tk(np.clip(v, 0, 1)) * q ** .55 * (1 + .34 * np.cos(TAU * (1.1 * a / np.maximum(w, .05) - .9 * u)))
        return (np.abs(b - s.cup * a * a) - th) * .8 + np.maximum(0, np.abs(a) - w) + np.maximum(0, v - 1) * s.end * s.Ln + np.maximum(0, -u) * s.Ln + .005
def burst(n):
    """One wave that breaks over the one it strikes, who stands at the origin (the blow goes along z): it comes off the body at the hip, leans on along the blow in three arcs of very different length, each with foam along its outer lip, and they curl over and fall. Then it tears, comes down as a few long ribbons, and ends as a low splash further on."""
    F, foam = pair([-1.65, -1.25, -1.15], [1.60, 2.10, 1.85], .040); e = [.55, .80, .94, 1.03, 1.08, 1.10, 1.10, 1.10, 1.10][n]; end = [.45, .70, .92, 1., 1., 1., 1., 1., 1.][n]; fat = [1., 1.05, 1., .92, .74, 1, 1, 1, 1][n]; A3 = [Band(a, e, end, fat) for a in ARCS]
    grow = [.5, .85, 1, 1.05, .95][min(n, 4)]; rr = [.8, 1, 1, .95, .75][min(n, 4)]; G3 = lambda P: [b.loc(P) for b in A3]
    if n < 5:
        X, Y, Z = np.meshgrid(*F.ax, indexing='ij'); nz = [noise(F, 2.3, 31 + k, (0, -.25 * n, 0)) for k in range(3)]; P0 = np.stack([(q + .06 * w).ravel() for q, w in zip((X, Y, Z), nz)], 1)
        for b in A3: F.put((slice(None),) * 3, b.far(*b.loc(P0)).reshape(X.shape).astype(F32), .10)
        # what does not go up falls: three strands of different length, torn in places, one of them never reaching the floor
        run = [.45, .75, 1., 1., 1.][n]
        for i, (A, B, C, w0) in enumerate((((-.98, -.10, .02), (-1.02, -.62, -.10), (-.84, -1.06, -.22), .085), ((-.80, -.42, -.16), (-.92, -.66, -.38), (-.98, -.92, -.46), .055), ((-.60, -.46, .02), (-.52, -.78, .14), (-.36, -1.00, .26), .072))):
            q = np.linspace(0, 1, 26)[:, None]; A, B, C = (np.array(v) for v in (A, B, C)); P = ((1 - q) ** 2 * A + 2 * q * (1 - q) * B + q * q * C) * (1 if e > .99 else 1) ; u = q[:, 0]; m = u <= run; R = w0 * (1 - .55 * u) * (.62 + .38 * np.cos(u * 15 + i * 2)) * [1, 1, 1, .85, .6][n]
            P = P * (e, 1, e); keep = m if n < 2 else m & (np.abs(u - (.58, .72, .50)[i]) > [0, 0, .03, .06, .14][n]) # it has come apart in one place
            for a in np.split(np.arange(26), np.where(np.diff(keep.astype(int)))[0] + 1):
                if keep[a[0]] and len(a) > 2: T = np.minimum(1, np.minimum(np.arange(len(a)) + (99 if a[0] == 0 else .5), len(a) - .5 - np.arange(len(a))) / 3.); F.tube(P[a], np.maximum(R[a] * T, .006), .05 if a[0] == 0 else .02); foam.tube(P[a] + (0, 0, -.6) * R[a][:, None], np.maximum(R[a] * T * .42, .004), .01) if i != 1 else None
        if n == 4: # it tears along its own strands: long slits, no two alike
            for b, u0, a0, u1, a1, r in ((0, .98, .20, .50, .05, .075), (0, .12, .15, .40, -.10, .060), (0, .40, -1.0, .54, 1.0, .070), (1, .98, 0, .62, .1, .050), (2, .55, -1.0, .66, 1.0, .040)): Q = np.array([A3[b].on(u0 + (u1 - u0) * q, a0 + (a1 - a0) * q + .12 * math.sin(q * 5))[0] for q in np.linspace(0, 1, 16)]); F.tube(Q, r * (.45 + .9 * np.sin(np.pi * np.linspace(0, 1, 16) ** .7)), .03, cut=True)
        for i, (b, u0, l, r) in enumerate(((0, .22, .20, .042), (0, .36, .36, .058), (0, .52, .24, .046), (0, .64, .46, .068), (0, .76, .28, .048), (0, .88, .42, .058), (1, .34, .22, .038), (1, .55, .36, .050), (1, .74, .22, .038), (1, .90, .32, .044), (2, .40, .24, .040), (2, .66, .34, .048), (2, .88, .22, .036))): # claws of foam on the outer lips, no two of a length, all thrown the way it goes
            B = A3[b]; A, t, o, q = B.on(u0, .90 * float(B.lip(u0 * end))); foam.hook(A, o * (.95 - .5 * u0) + t * (.45 + .6 * u0), t * .8 + q * .8, l * grow, r * rr, 1.3 + .6 * h(i, 5), .035, .22, .9, .75, 1.3)
        for i, (b, a0, l, r, c) in enumerate(((0, -.70, .28, .042, 1.5), (0, -.05, .50, .064, 1.7), (0, .65, .32, .046, 1.2), (1, -.3, .34, .046, 1.6), (1, .6, .22, .034, 1.1), (2, -.3, .20, .034, 1.4), (2, .5, .32, .044, 1.0))): A, t, o, q = A3[b].on(.92, a0); foam.hook(A - t * .05, t + o * .25 * a0, q, l * grow, r * rr, c, .04, .22, .9, .75, 1.4) # and their torn ends
        for i, (b, u0, a0, l, sd) in enumerate(((0, .16, -.55, .26, 1), (0, .34, .20, .30, 1), (0, .56, -.50, .24, 1), (0, .24, .10, .30, -1), (0, .52, -.30, .28, -1), (1, .30, -.2, .34, 1), (1, .40, .1, .34, -1), (2, .28, -.1, .36, 1), (2, .40, .1, .30, -1))): B = A3[b]; crescent(foam, lambda q, B=B, u0=u0, a0=a0, l=l, sd=sd: B.on(u0 + l * q, a0 + .30 * q, 1.0 * sd)[0], (.040 if b == 0 else .028) * [1, 1, 1, .9, .7][n], side=tuple(B.on(u0, a0)[3])) # foam that streams along the strands
        def band(P):
            o = np.zeros(len(P))
            for B, (u, a, b) in zip(A3, G3(P)): v = np.clip(u / B.end, 0, 1); r = .025 + .12 * flow(np.stack([u * B.Ln * 2.1, a * 0, b * 0], 1), 1., 12) * (.45 + .75 * v) * (B.aw[3] / .36); o = np.maximum(o, np.clip(.5 + (r - (B.wd(v) * B.lip(u) - a)) / .07 * .5, 0, 1) * np.clip((u - .10) / .08, 0, 1) * np.clip((B.tk(v) + .09 - np.abs(b - B.cup * a * a)) / .05, 0, 1) * np.clip(1.6 - np.abs(a) / np.maximum(B.wd(v) * 1.3, .02), 0, 1))
            return o
        def strokes(P): L3 = G3(P); d = np.stack([B.far(*q) for B, q in zip(A3, L3)]); w = d.argmin(0); S = np.stack([flow(np.stack([a / np.maximum(B.wd(np.clip(u / B.end, 0, 1)), .08) * 2.1 - 1.6 * u + 5 * i, u * B.Ln * .45, b * 2.], 1), 1., 9) for i, (B, (u, a, b)) in enumerate(zip(A3, L3))]); return S[w, np.arange(len(P))]
    else: band = None; strokes = lambda P: flow(P * (1, .35, 1) + np.stack([.5 * P[:, 1], 0 * P[:, 1], .3 * P[:, 1]], 1), (3.4, 1., 3.4), 9)
    if n <= 2: # the blow itself, still arriving under it
        F.lick((0, -.05, -.55), (.1, -.35, -.05), (-.15, -.80, .60), [.24, .22, .17][n], .10, .4, root=.8)
    if n in (5, 6): # what is left of them: long ribbons of very different width that go on the way the arcs went and sink
        k = n - 5; Q = np.linspace(0, 1, 26)
        for i, (b, u0, u1, a0, w, dr, tilt) in enumerate(((0, .96, .46, .05, .150, .14, .45), (1, .98, .40, .0, .100, .22, .20), (0, .34, .06, -.10, .090, .12, -.30), (2, .96, .45, .0, .075, .10, .05))): # each goes its own way, or together they still draw the arcs
            if k and i in (2, 3): continue
            B = A3[b]; P = np.array([B.on(min(1, u0 + (u1 - u0) * (q * (1 - .30 * k) + .15 * k)), a0 + .22 * math.sin(q * 4 + i))[0] for q in Q]); P[:, 1] = np.maximum(P[:, 1] - dr - .62 * k - tilt * (1 + .5 * k) * (.5 - Q) - (.14 + .20 * k) * (2 * Q - 1) ** 2, -1.08); P[:, 2] += .10 + .12 * k; wv = w * (1 - .34 * k) * np.sin(np.pi * np.clip(Q * .92 + .03, 0, 1) ** .62) ** .7 * (1 + .30 * np.sin(Q * 13 + i * 1.7)) + .006; _, _, O, A = B.on(.5 * (u0 + u1), a0); F.tube(P, wv, .05, .5, tuple(A)); foam.tube(P[2:17] + O * wv[2:17, None] * .75, wv[2:17] * .30 * np.sin(np.linspace(.4, 3.1, 15)) + .004, .02, .7, tuple(A)); foam.lick(P[2], P[1] + (P[1] - P[4]) * .6, P[0] + (P[0] - P[4]) * 1.2 + (0, -.08, 0), wv[3] * .45, .03, .25, root=.9, flat=.7, side=tuple(A))
    if n >= 5: crown(F, foam, [.46, .70, .90, 1.02][n - 5], [.34, .56, .38, .15][n - 5], [.090, .105, .095, .080][n - 5], c=(.10, [.44, .50, .55, .58][n - 5]), left=[1, 1, .8, .35][n - 5])
    if n >= 4: # a few heavy drops, from a fist to a thumbnail
        for i, (x, y, z, r, vx, vy, vz) in enumerate(((1.02, .42, .88, .115, .4, .3, .6), (-.95, .95, .52, .066, -.5, .5, .4), (.95, 1.25, .66, .048, .4, .6, .4), (-.35, 1.65, .34, .034, -.3, .7, .3), (1.05, -.20, .80, .022, .7, .4, .3))):
            t = (n - 4) * .13; v = np.array((vx, vy * .6 - 13. * t, vz)); p2 = np.array((x + vx * t * 1.3, y - .10 + vy * t * .6 - 8.5 * t * t, z + vz * t * .9)); v /= np.linalg.norm(v); g = 1 - .10 * (n - 4)
            if p2[1] < -1.0: F.ball((p2[0], -1.10, min(p2[2], 1.7)), r * 1.9, .05, (1, .30, .8)); continue
            if i in (2, 4): F.ball(p2, r * g, .02, (1, 1.15, 1)); continue
            F.lick(p2 + v * r * .6, p2, p2 - v * r * [.9, 3.6, 0, 2.6][i] + (r * .6, r * .3, 0), r * g * [1.15, .8, 1, 1][i], .03, .34, root=.95); foam.lick(p2 + np.array((.7, .6, 0)) * r * g, p2 + (r * .75, r * .6, 0) - v * r * .6, p2 - v * r * 1.3 + (r * .5, r * .5, 0), r * .24, .02, .3)
    if n < 6:
        for i in range([5, 8, 10, 9, 7, 4][n]): u0 = .15 + .85 * h(i, 61); A, t, o, q = A3[i % 3].on(u0, 1.); foam.ball(A + o * (.10 + .30 * h(i, 62)) + t * .2 * h(i, 63) - (0, .05 * max(0, n - 2) ** 1.6, 0), .012 + .034 * h(i, 64) ** 2, 0, (1, 1.4, 1))
    F.d = np.maximum(F.d, (-1.16 - Y0(F)).astype(F32)); foam.d = np.maximum(foam.d, (-1.16 - Y0(F)).astype(F32)); return done(F, foam, [1700, 2300, 2650, 2700, 2600, 2100, 1650, 1200, 650][n], strokes, band)
def Y0(F): return np.broadcast_to(F.ax[1][None, :, None], F.d.shape)
def wrap(n):
    """Round the hips of the one it strikes, true to its depth: from every side half of it passes in front of them and half behind, and never higher than the ribs. It hangs down on the side the blow goes to, by some thirty degrees, and both its ends run out to a point: level and thick it was the edge of a seat."""
    F, foam = pair([-1.05, -1.25, -1.05], [1.05, .35, 1.05], .030); a0 = [3.3, 2.9, 2.5, 2.2, 1.9, 1.6][n]; span = [1.4, 2.0, 2.3, 2.1, 1.8, 1.3][n]; w = [.10, .115, .105, .085, .06, .04][n]; R = [.42, .48, .55, .62, .70, .78][n]; y0 = [-.25, -.30, -.34, -.40, -.52, -.72][n]
    path = lambda u, k=1., dy=0.: ((R + .10 * u) * k * math.sin(-(a0 + span * (1 - u)) + math.pi), y0 - .06 + .20 * u + dy + .04 * math.sin(u * 9 + n) - .52 * (R + .10 * u) * math.cos(-(a0 + span * (1 - u)) + math.pi), (R + .10 * u) * k * math.cos(-(a0 + span * (1 - u)) + math.pi) + .05); u = np.linspace(0, 1, 40); P = np.array([path(v) for v in u]); F.tube(P, w * np.sin(np.pi * u ** .62) ** 1.15 * (1 + .12 * np.sin(u * 21)) + .006, .03, .75, (0, 1, 0))
    for i in range(3): A = .10 + .27 * i; crescent(foam, lambda v, A=A, i=i: path(min(1.02, A + .34 * v), 1.03 + .10 * v * v, w * (.75 + .35 * v)), .045 * w / .13, flat=.7)
    for i in range(8): v = h(i, 5); p = path(v, 1.1 + .3 * h(i, 6), .22 * h(i, 7)); foam.ball(p, .016 + .02 * h(i, 8), 0)
    return done(F, foam, [700, 1100, 1300, 1200, 900, 500][n], lambda P: flow(np.stack([P[:, 1] * 6, np.arctan2(P[:, 0], P[:, 2]) * .8, np.hypot(P[:, 0], P[:, 2]) * 4], 1), 1., 6))
# What a throw does to something that does not give way. Here z stands off the surface and nought is the surface itself, y is up the wall, or on the ground the way the throw was going.
# tongues of the sheet: which way, how long, how wide, how far they bend aside, how far their end lifts off the wall. No two alike and nothing evenly spaced
SHEET = ((1.24, 1.30, .185, .55, .16), (2.02, .98, .150, -.60, .24), (.50, 1.22, .175, .50, .13), (-.16, .80, .130, -.55, .22), (2.78, 1.16, .180, .42, .12), (3.58, .74, .130, -.55, .26), (-.86, .64, .120, .45, .18), (4.32, .56, .120, .40, .20), (1.66, .72, .095, .85, .30), (.90, .62, .085, -.85, .27), (2.42, .58, .085, .90, .28), (5.0, .40, .090, -.4, .15))
BACK = ((1.55, .62, .95, .080, 1.2), (.35, .52, .78, .070, 1.4), (2.75, .48, .85, .075, 1.3), (-.55, .60, .55, .050, 1.5), (3.70, .70, .60, .055, 1.4), (1.05, .90, .55, .045, 1.0)) # thrown back at whoever threw it: way, how steeply off the wall, length, width, how much it bends to the ground
def rays(P, f=1.): a = np.arctan2(P[:, 1], P[:, 0]); r = np.hypot(P[:, 0], P[:, 1]); a = a + .5 * r; return flow(np.stack([np.cos(a) * 2.9 * f, np.sin(a) * 2.9 * f, r * .8 + 2. * P[:, 2]], 1), 1., 13)
def floor0(F, foam, z=-.03):
    """Nothing of it lies behind the surface."""
    Z = F.ax[2][None, None, :]; F.d = np.maximum(F.d, np.broadcast_to(z - Z, F.d.shape)).astype(F32); foam.d = np.maximum(foam.d, np.broadcast_to(z - Z, F.d.shape)).astype(F32)
def slits(F, L, w, k=.03, top=.5):
    """Cuts right through to the wall along lines in the plane (a, b, c: a curve from a over b to c, and how wide)."""
    for a, b, c, r in L:
        q = np.linspace(0, 1, 14)[:, None]; Q = (1 - q) ** 2 * np.array(a) + 2 * q * (1 - q) * np.array(b) + q * q * np.array(c); R = r * w * (.30 + np.sin(np.pi * q[:, 0] ** .8) ** .8)
        for zz in np.arange(-.03, top, .07): F.tube(np.column_stack([Q, np.full(14, zz)]), np.maximum(R, .004), k, cut=True)
TEAR = (((.18, .16), (.30, .55), (.72, .74), .075), ((-.20, .10), (-.46, .42), (-.52, .86), .070), ((.24, -.08), (.62, .02), (.98, .16), .062), ((-.30, .02), (-.62, -.02), (-1.0, .22), .064), ((.02, .26), (.10, .62), (-.04, 1.0), .060), ((.30, -.26), (.34, -.46), (.30, -.78), .040), ((-.34, -.20), (-.40, -.42), (-.34, -.70), .036))
def wall(n):
    """Water against a wall: a sheet that shoots out over it in uneven tongues with foam along the edge, some of it thrown back; it tears open from the middle, hangs in strands and slides off."""
    F, foam = pair([-1.70, -1.60, -.11], [1.70, 1.75, 1.05 if n < 4 else .75], .037 if n < 4 else .027); F.warp = foam.warp = [.045 * noise(F, 2.6, 51 + q, (0, .2 * n, 0)) for q in range(2)] + [0 * F.d]
    # a finer grid once it runs: the threads were thinner than one cell and only their beads were left
    G = [.40, .78, 1.0, 1.10, 1.14, 1.13, 1.08, 1.0][n]; fat = [1.15, 1.08, .98, .84, .66, .50, .38, .26][n]; sag = [0, 0, 0, .02, .07, .16, .30, .48][n]; up = np.array((0, 0, 1.))
    if n < 4:
        R = [.46, .62, .74, .80][n]; F.ball((0, 0, -.005), R, 0, (1, 1, [.34, .17, .10, .075, .06][n])); n < 2 and F.ball((0, 0, .02), [.30, .26][n], .10, (1, 1, .75))
        for i, (a, l, w, c, h0) in enumerate(SHEET):
            D = np.array((math.cos(a), math.sin(a), 0)); sd = np.array((-D[1], D[0], 0)) * (1 if c > 0 else -1); L = l * G * (.94 + .12 * h(i, 81, n)); lift = up * h0 * [.5, 1., 1.15, 1., .7][n] + np.array((0, -sag * (1 + D[1]) * .8, 0)); W2 = w * fat
            P = F.hook(D * .20 * G + up * .02, D, sd, L, W2, abs(c), .10, .30, .85, .50, 1.6, lift, end=1.7, sway=.25); m = len(P); u = np.linspace(0, 1, m)
            foam.tube(P[7:] + sd * W2 * .66 + up * W2 * .10, W2 * .29 * np.sin(np.pi * np.clip(.06 + .94 * (u[7:] - u[7]) / (1 - u[7]), 0, 1) ** .8) ** .7 + .004, .03, .75, (0, 0, 1)) # foam runs along one edge of each
            T = P[-1] - P[-4]; T = T / np.linalg.norm(T); foam.hook(P[-6], T, sd, .20 * l * [.6, 1, 1.15, 1.2, 1.][n], W2 * .34, 1.3 + .5 * h(i, 82), .03, .25, .8, .8, 1.3, up * .06); h(i, 83) > .35 and foam.hook(P[-8], T - sd * .7, -sd, .16 * l * [.6, 1, 1.1, 1.1, .9][n], W2 * .26, 1.2, .03, .25, .8, .8, 1.3, up * .05)
            if i % 2: a2 = a + .33; E = np.array((math.cos(a2), math.sin(a2), 0)); r2 = R * (.98 + .10 * h(i, 84)); foam.hook(E * r2 + up * .03, E + up * .5, sd, .16 + .12 * h(i, 85), .042 * fat, 1.2, .05, .25, .9, .8, 1.3) # and stands up in small teeth between them
        if n < 4:
            g = [.55, 1., 1.12, .95][n]
            for i, (a, e, l, w, c) in enumerate(BACK):
                D = np.array((math.cos(a), math.sin(a), 0)); d = D * math.cos(e + .25) + up * math.sin(e + .25); A = D * (.16 + .10 * n) + up * (.03 + (.10 * (n - 2) if n > 2 else 0)); P = F.hook(A, d, (0, -1., .15), l * g, w * [1.1, 1.05, .85, .6][n], c * (.8 + .15 * n), .06, .28, .9 if n < 3 else .15, .75, 1.6, sway=.2); m = len(P); foam.tube(P[6:] + (0, .035, 0), w * .42 * np.sin(np.linspace(.3, 3.0, m - 6)) + .005, .03, .8); foam.hook(P[-5], P[-1] - P[-5], (0, -1., 0), .16 * g, w * .40, 1.4, .02, .25, .8)
        if n >= 2: k = [0, 0, 3, 5, 7][n]; o = [0, 0, .55, 1.0, 1.8][n]; slits(F, TEAR[:k], o); slits(foam, TEAR[:k], o)
        if n >= 3:
            for q in (F, foam):
                for (x, y), r, sq in (((.10, .16), .15, (1, 1.5, 2.)), ((-.20, .02), .12, (1.3, .8, 2.)), ((.30, -.12), .10, (.8, 1.4, 2.)), ((-.06, -.34), .09, (.8, 1.7, 2.)))[:[0, 0, 0, 2, 4][n]]: q.ball((x, y, .02), r * [0, 0, 0, .95, 1.75][n], .05, sq, cut=True)
    else: # what is left is a torn curtain that hangs from a few points and runs down in long drips. Loose hooks and pieces of the sheet read as letters written on the wall
        q = n - 4; HANG = ((-1.02, .34, .52, .036, .3), (-.80, .66, .98, .046, 0), (-.55, .74, .50, .030, .5), (-.34, .98, 1.40, .056, .1), (-.10, .82, .72, .034, .6), (.12, 1.06, 1.12, .044, .2), (.36, .88, 1.52, .058, 0), (.58, .96, .64, .032, .5), (.80, .60, 1.10, .048, .3), (1.04, .40, .48, .030, .1)); top = []
        for i, (x, y, l, w, t0) in enumerate(HANG):
            g = [.62, 1., 1., 1.][q]; sl = [0, .10, .34, .74][q] * (.75 + .5 * h(i, 86)); y1 = max(-1.42, y - l * g - sl * .55); y0 = y - sl - [0, .0, .18, .30][q] * l * (1 - .5 * t0); top.append((x, y - sl, .02))
            if y0 - y1 < .10 or (q == 3 and i in (0, 4, 9)): continue
            u = np.linspace(0, 1, 34); yy = y0 + (y1 - y0) * u; P = np.stack([x + .030 * np.sin(yy * 5 + i * 2.1) + .012 * np.sin(yy * 15 + i), yy, np.full(34, .016)], 1); k = [1.15, 1., .86, .70][q]; R = w * k * (.68 + .55 * np.exp(-u / .12) * (q < 2) + .62 * np.clip((u - .72) / .22, 0, 1) ** 1.4 + .10 * np.sin(u * 17 + i)) * np.clip(u / .22 + (.5 if q < 2 else .12), 0, 1)
            F.tube(P, np.maximum(R, .018 if q < 2 else .010), .035 if q < 2 else .01, .85, (0, 0, 1)); F.ball((P[-1][0], y1 + .01, .022), w * k * 1.10, .025, (1, 1.45, .8)); foam.tube(P[22:33] + (-w * k * .40, 0, w * k * .60), w * k * .30 * np.sin(np.linspace(.2, 3.0, 11)) + .003, .01, .8, (0, 0, 1))
        for i, (A, B) in enumerate(zip(top, top[1:])): # the curtain itself: it hangs in a bow from one drip to the next
            if q > 1 or (q == 1 and i in (1, 4, 6, 8)): continue
            u = np.linspace(0, 1, 16)[:, None]; P = np.array(A) * (1 - u) + np.array(B) * u - np.array((0, .30, 0)) * (u * (1 - u)) * (1 + h(i, 88)); r = [.150, .060][q] * (.55 + .45 * np.abs(2 * u[:, 0] - 1) ** 1.5) * (.8 + .4 * h(i, 89)); F.tube(P, r, .06, .35, (0, 0, 1)); foam.tube(P + np.array((0, 1, .3)) * r[:, None] * .74, r * .34, .015, .7, (0, 0, 1))
        if q == 0: # and the last tongues that still stand up over it, bent and thin
            for x, y, l, sd, w in ((-.78, .70, .34, -1, .050), (-.30, 1.00, .30, -1, .044), (.16, 1.08, .42, 1, .058), (.62, .98, .32, 1, .046)): F.hook((x, y, .02), (.25 * sd, 1, .25), (sd, 0, .1), l, w, 1.7, .05, .2, .8, .7, 1.4); foam.hook((x + .12 * sd, y + l * .55, .06), (.6 * sd, .7, .1), (sd, 0, 0), l * .5, w * .5, 1.5, .02, .2, .8, .8, 1.3)
    if n >= 1: # heavy drops off the ends, falling and coming away from the wall
        for i, (x, y, z, r, vx, vy, vz) in enumerate(((.62, .98, .30, .060, .9, 1.6, 1.3), (-.80, .78, .28, .046, -1.2, 1.2, 1.5), (1.10, .30, .24, .038, 1.6, .9, 1.0), (-.28, .60, .55, .070, -.4, 1.4, 1.9), (.30, .20, .62, .044, .5, .8, 2.2), (-1.12, .06, .22, .030, -1.6, .6, .9), (.12, 1.26, .20, .034, .2, 1.9, .8), (.70, -.42, .30, .030, 1.0, .2, 1.2))):
            t = (n - 1) * .0714; v = np.array((vx, vy - 9.8 * t, vz * .6)); p2 = np.array((x * .8 + vx * t, y * .8 + vy * t - 4.9 * t * t, min(.95, z + vz * t * .6)))
            if p2[1] < -1.45: continue
            g = min(1., .55 + .25 * n) * (1 - .06 * n); v = v / np.linalg.norm(v); st = 1.6 + .5 * h(i, 87) * n; (foam if i % 3 == 1 else F).lick(p2 + v * r * .7, p2, p2 - v * r * st * 1.5, r * g * (.55 if i % 3 == 1 else 1), .02, .35, root=.9)
    floor0(F, foam); return done(F, foam, [1200, 2050, 2350, 2300, 1950, 1150, 800, 500][n], rays, soft=.03, thick=.10)
RUNS = ((-.66, -.18, 1.00, .052, .00), (-.30, -.38, 1.40, .066, .10), (.02, -.44, .82, .046, .30), (.34, -.34, 1.62, .070, .05), (.62, -.20, .70, .044, .22), (.86, .06, 1.10, .054, .38), (-.98, .10, .74, .044, .45))
def runs(n):
    """Then it runs down: a few threads that set off one after the other, each with a bead at its foot, quick and slow ones."""
    F, foam = pair([-1.15, -2.15, -.06], [1.05, .30, .14], .019); t = .10 + n / 7 * 1.15
    for i, (x, y, l, w, t0) in enumerate(RUNS):
        q = (t - t0) / .85
        if q <= .06: continue
        e = min(1., 1 - (1 - min(1., q)) ** 1.8); tail = min(1., max(0., q - .25) / 1.0) ** 1.3; g = 1 - .60 * max(0., q - .75); y1 = y - l * e; y0 = y - l * tail * .94
        if g < .12 or y0 - y1 < .03: continue
        u = np.linspace(0, 1, 30); yy = y0 + (y1 - y0) * u; P = np.stack([x + .034 * np.sin(yy * 7 + i * 2.1) + .016 * np.sin(yy * 17 + i), yy, np.full(30, .002)], 1); R = w * g * (.40 + .60 * np.clip((u - .74) / .20, 0, 1) ** 1.2 + .12 * np.sin(u * 21 + i)) * np.clip(u / .18, .25, 1); F.tube(P, np.maximum(R, .010), .02, .8, (0, 0, 1)); F.ball((P[-1][0], y1, .004), w * g * 1.1, .02, (1, 1.3, .75)); foam.ball((P[-1][0] - w * .34, y1 + w * .1, w * g * .62), w * g * .40, 0, (.8, 1.5, .6))
        if i in (1, 3, 5) and n < 6: foam.tube(P[14:24] + (w * .16, 0, w * .20), R[14:24] * .55, .01)
    floor0(F, foam, -.02); return done(F, foam, [160, 320, 440, 500, 480, 420, 330, 240][n], lambda P: .30 + .22 * np.clip(P[:, 2] / .04, 0, 1) + .12 * np.sin(P[:, 1] * 5), soft=.02, thick=.06)
def ground(n):
    """Water on the ground: a low crown, higher on the side the throw was going, that falls outward all along and leaves a torn film."""
    F, foam = pair([-1.70, -1.45, -.11], [1.70, 1.85, 1.00], .038); X, Y, Z = np.meshgrid(*F.ax, indexing='ij'); g, hh, w, lean, curl = [(.26, .40, .150, .30, .3), (.46, .60, .120, .45, .5), (.68, .62, .098, .62, .9), (.88, .48, .082, .85, 1.7), (1.05, .30, .070, 1.2, 3.0), (1.18, .14, .055, 1.6, 4.), (1.24, .07, .04, 2., 4.), (1.26, .05, .03, 2., 4.)][n]; c = (0, .10 + .05 * n); left = [1, 1, 1, 1, .85, .55, .30, .12][n]
    a = np.arctan2(Y - c[1], X - c[0]); r = np.hypot(X - c[0], Y - c[1]); bump = lambda a, m, s: np.exp(-(((a - m + math.pi) % TAU - math.pi) / s) ** 2)
    top = lambda a: .34 + .80 * bump(a, 1.30, .34) + .52 * bump(a, 2.35, .24) + .60 * bump(a, .35, .28) + .34 * bump(a, 3.25, .22) + .26 * bump(a, -.55, .20) + .18 * bump(a, 4.4, .25) + .06 * np.sin(a * 7 + 1); ring = lambda a: g * (1 + .16 * np.sin(a - .2) + .08 * np.sin(2 * a + 1.3) + .05 * np.sin(5 * a)); keep = lambda a: np.clip((top(a) - 1.05 * (1 - left)) / .20, 0, 1) if left < 1 else 1. + 0 * a
    if n < 6:
        H = hh * top(a); Zc = np.clip(Z, 0, None); q = Zc / H; T = w * keep(a) * np.clip(1.06 - q, 0, 1) ** .6 * (1 + .30 * np.sin(a * 9 + Z * 7)); d = np.abs(r - ring(a) - lean * Zc - curl * np.maximum(0, Zc - .08) ** 2) * .80 - T + np.maximum(0, q - 1.06) * H * .7 + .004; F.d = np.minimum(F.d, d.astype(F32))
        def at3(a, q): z = q * hh * float(top(a)); s = ring(a) + lean * z + curl * max(0, z - .08) ** 2; return np.array((c[0] + math.cos(a) * s, c[1] + math.sin(a) * s, z))
        for a0, a1, k in ((2.05, .85, 1.), (.62, -.05, .85), (2.85, 2.20, .85), (3.65, 3.05, .7), (-.25, -.85, .65), (4.75, 4.05, .55)):
            if float(keep(.5 * (a0 + a1))) > .2: foam.tube([at3(a0 + (a1 - a0) * u, .96) for u in np.linspace(0, 1, 16)], w * k * (.10 + .42 * np.sin(np.pi * np.linspace(0, 1, 16)) ** 1.1), .03)
        for i, (a0, l, k) in enumerate(((1.32, .52, 1.), (.40, .40, .8), (2.30, .44, .85), (1.72, .26, .55), (.92, .30, .6), (3.22, .30, .7), (-.52, .26, .6), (2.72, .20, .45), (4.40, .22, .5), (0.02, .18, .4), (3.75, .16, .4))):
            if float(keep(a0)) < .2: continue
            A = at3(a0, .92); o = np.array((math.cos(a0), math.sin(a0), 0)); L = l * [.55, .9, 1.1, 1.15, .95, .6][n]; P = F.hook(A, o * (.5 + .15 * n) + (0, 0, 1.0 - .20 * n), o * .5 + (0, 0, -1.), L, w * .95 * k, 1.5 + .12 * n, .05, .25, .9, .75, 1.3); foam.tube(P[9:] + (0, 0, w * .3), w * k * .52 * np.sin(np.linspace(.5, 3.1, len(P) - 9)) + .004, .03, .8); foam.hook(P[-5], P[-1] - P[-5], o * .3 + (0, 0, -1.), .32 * l, w * .40 * k, 1.3, .02, .25, .85)
    zf = [.10, .075, .055, .045, .04, .035, .028, .022][n]; Rf = [.36, .58, .80, .98, 1.12, 1.18, 1.14, 1.02][n]; wob = lambda a: 1 + .20 * np.sin(a - .2) + .13 * np.sin(3 * a + .7) + .08 * np.sin(7 * a + 2) + .05 * np.sin(13 * a); ed = Rf * wob(a); film = np.maximum(np.abs(Z) - zf * np.clip((ed - r) / .10, 0, 1) ** .5, (r - ed) * .6) + .002; F.d = np.minimum(F.d, film.astype(F32))
    if n >= 3: # the film tears from the middle and draws together in patches
        nz = noise(F, (2.6, 2.6, .1), 61) + .5 * noise(F, (5.5, 5.5, .1), 62); hole = (nz - [0, 0, 0, .62, .30, .04, -.18, -.42][n] + .55 * np.clip(r / Rf - .55, 0, 1)) * .16; low = Z < zf + .03
        F.d = np.where(low & ((r < ring(a) - w * 1.2) | (n >= 5)), np.maximum(F.d, hole), F.d).astype(F32)
    for i in range(11): # broken white along its edge
        a0 = i * .571 + .3 * h(i, 91); o = np.array((math.cos(a0), math.sin(a0), 0)); t2 = np.array((-o[1], o[0], 0)) * (1 if i % 2 else -1); A = np.array((c[0], c[1], .012)) + o * Rf * wob(a0) * .95; k = [.7, 1, 1, 1, 1, .9, .6, .35][n]
        if n < 5 or h(i, 92) > [0, 0, 0, 0, 0, .25, .5, .7][n]: foam.hook(A - t2 * .10, t2 + o * .15, -o, (.24 + .20 * h(i, 93)) * k, .038 * k, 1.0, .02, .35, .2, .6, 1.3)
    if n >= 1:
        for i, (a0, r0, z0, rr, vr, vz) in enumerate(((1.35, .50, .62, .062, 1.6, 2.4), (.45, .48, .46, .044, 2.0, 2.0), (2.40, .50, .48, .050, 1.8, 2.1), (3.30, .42, .34, .032, 1.6, 1.8), (-.50, .40, .30, .036, 1.7, 1.6), (1.90, .36, .60, .034, 1.0, 2.9), (.90, .60, .40, .026, 2.4, 2.2))):
            t = (n - 1) * .0714; z = z0 + vz * t - 6.5 * t * t; o = np.array((math.cos(a0), math.sin(a0), 0)); p2 = np.array((c[0], c[1], 0)) + o * (r0 + vr * t) + (0, 0, z); v = o * vr + (0, 0, vz - 13 * t); v = v / np.linalg.norm(v)
            if z < .02 or z > .95 or r0 + vr * t > 1.5: continue
            (foam if i % 3 == 2 else F).lick(p2 + v * rr * .7, p2, p2 - v * rr * (2.2 + 1.2 * h(i, 94)), rr * (1 - .05 * n), .02, .35, root=.9)
    floor0(F, foam); return done(F, foam, [1050, 1750, 2150, 2150, 1900, 1300, 850, 550][n], lambda P: np.where(P[:, 2] > .09, flow(np.stack([np.cos(np.arctan2(P[:, 1], P[:, 0])) * 4., np.sin(np.arctan2(P[:, 1], P[:, 0])) * 4., P[:, 2] * .7], 1), 1., 17), rays(P - (c[0], c[1], 0), .8)), soft=.03, thick=.10)
if want('throw'): pack('water', [throw(i / 6) for i in range(6)])
if want('trail'): pack('water_trail', [trail(i) for i in range(6)])
if want('burst'): pack('water_burst', [burst(i) for i in range(1, 9)]) # nought is only the way up: the first drawing on the screen is already open
if want('wrap'): pack('water_wrap', [wrap(i) for i in range(6)])
if want('wall'): pack('water_wall', [wall(i) for i in range(8)])
if want('runs'): pack('water_runs', [runs(i) for i in range(8)])
if want('ground'): pack('water_ground', [ground(i) for i in range(8)])
