"""Wind, drawn by drawing: curved blades with an edge on both sides, wound round the way they go, so some part of them faces the eye from anywhere. Five little films in one pack (see SETS at the end).
Each point carries how far across the blade it lies (0 at the back, 1 on the edge that leads) and how far along; the lines on it are drawn from that in src/models/air.ts. Writes src/models/fx.wind.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def blade(path, face, w, th, lead=1., n=26, m=6, fat=.62):
    """A blade along `path(t)`; `face(t)` is the way its broad side looks, w its half width, th its thickness. It is a lens in section, comes to a point at both ends and is widest at a share `fat` of its length."""
    t = np.linspace(0, 1, n); P = np.array([path(q) for q in t]); T = unit(np.gradient(P, axis=0)); F = np.array([face(q) for q in t]); F = unit(F - (F * T).sum(1, keepdims=True) * T); B = np.cross(T, F) * lead; k = np.sin(np.pi * t ** (math.log(.5) / math.log(fat))) ** .8; k = np.maximum(k, .004)
    V, N, A, I = [], [], [], []; vs = np.linspace(-1, 1, m)
    for side in (1, -1):
        base = len(V) // 1
        for i in range(n):
            for v in vs:
                e = math.sqrt(max(0, 1 - v * v)); bow = .22 * w * k[i] * (v * v - .3); V.append(P[i] + B[i] * v * w * k[i] - F[i] * bow + F[i] * side * e * th * k[i]); N.append(F[i] * side * (.35 + e) + B[i] * v * .9); A.append((v * .5 + .5, t[i]))
        for i in range(n - 1):
            for j in range(m - 1):
                a, b, c, d = base + i * m + j, base + i * m + j + 1, base + (i + 1) * m + j + 1, base + (i + 1) * m + j; I += [(a, b, c), (a, c, d)] if side * lead > 0 else [(a, c, b), (a, d, c)]
    return np.array(V), unit(np.array(N)), np.array(I), np.array(A)
def join(bl):
    V, N, I, A = [], [], [], []; o = 0
    for v, n, i, a in bl: V.append(v); N.append(n); I.append(i + o); A.append(a); o += len(v)
    V, N, I, A = map(np.concatenate, (V, N, I, A)); q = np.round(V, 4); u, ix, inv = np.unique(np.concatenate([q, np.round(N, 1), np.round(A, 2)], 1), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); I = inv[I]; I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]; V, N, A = V[ix], N[ix], A[ix]
    c = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); I = I[np.linalg.norm(c, axis=1) > 1e-9]; c = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); bad = (c * N[I].mean(1)).sum(1) < 0; I[bad] = I[bad][:, ::-1]; return V, N, I, A
def coil(z0, z1, r0, r1, a0, turns, w, th=.022, fat=.62, lean=.0, lift=0., sq=1., n=26, tilt=.0):
    """A blade wound round z from z0 to z1, its broad side looking outward, tipped by `tilt` so its leading edge stands off like the lip of a shell."""
    def path(t): r = r0 + (r1 - r0) * t ** .8; a = a0 + turns * 6.2832 * t; return np.array([math.cos(a) * r, math.sin(a) * r * sq + lift * t, z0 + (z1 - z0) * t + lean * math.sin(a) * r])
    def face(t): a = a0 + turns * 6.2832 * t; return np.array([math.cos(a), math.sin(a) * sq, tilt])
    return blade(path, face, w, th, 1., n, 6, fat)
def fly(f, n=6):
    """In flight, two metres long with its nose at z 0: two blades wound round one another that open like a lily at the front, a thin one inside, slivers outside. It turns as it goes and the film runs round."""
    a = f / n * 6.2832; R = lambda k: h(k, 3)
    return join([coil(-1.95, -.02, .055, .34, a, 1.05, .150, .022, .74, tilt=-.55), coil(-1.70, -.12, .050, .26, a + 3.3, 1.0, .110, .020, .72, tilt=-.5), coil(-1.35, .06, .03, .15, a * 1 + 1.7, 1.25, .055, .014, .66, tilt=-.3)] + [coil(-1.5 + .42 * i, -.95 + .42 * i, .36 + .05 * R(i), .42 + .06 * R(i + 9), a + 1.9 * i, .16, .020, .008, .5, n=9) for i in range(3)])
def hit(f, n=9):
    """On somebody: shells of air that open round an upright body, the way of the blow along z. Broad at first, then thin crescents flung outward."""
    s = f / (n - 1); e = 1 - (1 - min(1, s * 1.6 + .34)) ** 3; thin = (1 - s) ** .9; B = []
    # x, y, z -> wound round the upright: made round z and stood up
    for i, (y0, y1, r, a0, tn, w) in enumerate(((-.62, .30, .62, 2.6, .70, .150), (-.30, .66, .56, 5.6, .66, .130), (-.70, -.10, .44, .6, .62, .085), (.10, .62, .74, 1.2, .34, .060), (-.42, -.02, .84, 4.2, .30, .050))):
        a = a0 + 2.6 * s + .4 * i; k = (.40 + .62 * e + .22 * s) * r / .62 * .62; V, N, I, A = coil(y0 * (.5 + .55 * e), y1 * (.5 + .55 * e), k * .86, k * (1.02 + .22 * s), a, tn * (1 - .25 * s), w * (.35 + .75 * thin) * (.6 + .4 * e), .024 * (.3 + .7 * thin), .60, lean=.10 * (-1) ** i, tilt=.45 * (-1) ** i)
        V = np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1); N = np.stack([N[:, 0], N[:, 2], -N[:, 1]], 1); V[:, 2] = V[:, 2] * 1.05 + .10 + .30 * s; B.append((V, N, I, A))
    for i in range(7):                                       # slivers that have come loose, bent the way it turns, further out behind than in front
        a = i * .898 + .4 * h(i, 1); R = (.62 + .26 * h(i, 2)) * e + .42 * s; y = (h(i, 3) - .45) * 1.15 * e; L = .30 + .26 * h(i, 4); q = a + 1.3 * s
        def path(t, a=q, R=R, y=y, L=L): b = a + (t - .5) * L; r = R * (1 + .18 * t); return np.array([math.sin(b) * r, y + .16 * (t - .5), math.cos(b) * r * 1.05 + .16 + .2 * s])
        B.append(blade(path, lambda t, a=q: np.array([math.sin(a), .2, math.cos(a)]), .020 * (.3 + .7 * thin), .009, 1, 9, 4, .6))
    return join(B)
def sweep(f, n=6):
    """Off a foot: one great blade that swings round from the side to the front at the height of the hip and a thin one under it. The kicker stands at 0,0,0 and looks along z."""
    s = f / (n - 1); hd = -1.9 + 3.0 * (1 - (1 - min(1, s * 1.8 + .30)) ** 2.2); ln = 2.5 * (1 - .62 * s) ; thin = (1 - s) ** .8; B = []
    for r, w, y0, y1, lag, th in ((1.06, .190, .34, 1.14, 0, .028), (.90, .085, .22, .90, .35, .016), (1.22, .045, .62, 1.30, .75, .012)):
        a1 = hd - lag * (1 - .5 * s); a0 = a1 - ln * (1 - .15 * lag)
        def path(t, a0=a0, a1=a1, r=r, y0=y0, y1=y1): a = a0 + (a1 - a0) * t; q = r * (.90 + .16 * s + .06 * math.sin(a * 2)); return np.array([-math.sin(a) * q, y0 + (y1 - y0) * (.5 + .5 * math.cos(a - .3)), math.cos(a) * q])
        def face(t, a0=a0, a1=a1): a = a0 + (a1 - a0) * t; return np.array([-math.sin(a), .42, math.cos(a)])
        B.append(blade(path, face, w * (.25 + .85 * thin), th * (.3 + .7 * thin), -1, 30, 6, .72))
    return join(B)
def rise(f, n=9):
    """Up from the ground round somebody who leaves it: three blades wound upward, wide below, drawn after them."""
    s = f / (n - 1); e = 1 - (1 - min(1, s * 1.5 + .25)) ** 2.4; thin = (1 - s) ** .7; B = []
    for i, (r0, r1, hh, tn, w, a0) in enumerate(((1.0, .34, 2.1, .95, .185, 0), (.80, .30, 1.3, .70, .120, 2.5), (1.20, .62, 1.5, .45, .055, 4.4))):
        y0 = .04 + .9 * s * s + .1 * i; V, N, I, A = coil(y0, y0 + hh * e, r0 * (.75 + .5 * s), r1 * (.8 + .4 * s), a0 + 3.6 * s, tn * (1 - .2 * s), w * (.25 + .85 * thin), .022 * (.3 + .7 * thin), .45, n=32, tilt=.35)
        B.append((np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1), np.stack([N[:, 0], N[:, 2], -N[:, 1]], 1), I, A))
    return join(B)
SETS = [(fly, 6), (hit, 9), (sweep, 6), (rise, 9)]           # 0-5, 6-14, 15-20, 21-29
if __name__ == '__main__': pack('wind', [fn(f) for fn, n in SETS for f in range(n)])
