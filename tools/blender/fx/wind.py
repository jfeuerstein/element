"""Wind, drawn by drawing: curved blades with an edge on both sides, wound round the way they go, so some part of them faces the eye from anywhere. Five little films in one pack (see SETS at the end).
Each point carries how far across the blade it lies (0 at the back, 1 on the edge that leads) and how far along; the lines on it are drawn from that in src/models/air.ts. Writes src/models/fx.wind.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def blade(path, face, w, th, lead=1., n=26, m=6, fat=.62, sharp=1.35):
    """A blade along `path(t)`; `face(t)` is the way its broad side looks, w its half width, th its thickness. It is a lens in section, comes to a point at both ends and is widest at a share `fat` of its length."""
    t = np.linspace(0, 1, n); P = np.array([path(q) for q in t]); T = unit(np.gradient(P, axis=0)); F = np.array([face(q) for q in t]); F = unit(F - (F * T).sum(1, keepdims=True) * T); B = np.cross(T, F) * lead; k = np.sin(np.pi * t ** (math.log(.5) / math.log(fat))) ** sharp; k = np.maximum(k, .003)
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
def coil(z0, z1, r0, r1, a0, turns, w, th=.022, fat=.62, lean=.0, lift=0., sq=1., n=26, tilt=.0, sharp=1.35):
    """A blade wound round z from z0 to z1, its broad side looking outward, tipped by `tilt` so its leading edge stands off like the lip of a shell."""
    def path(t): r = r0 + (r1 - r0) * t ** .8; a = a0 + turns * 6.2832 * t; return np.array([math.cos(a) * r, math.sin(a) * r * sq + lift * t, z0 + (z1 - z0) * t + lean * math.sin(a) * r])
    def face(t): a = a0 + turns * 6.2832 * t; return np.array([math.cos(a), math.sin(a) * sq, tilt])
    return blade(path, face, w, th, 1., n, 6, fat, sharp)
def fly(f, n=6):
    """In flight, two metres long with its nose at z 0: two blades wound round one another that open like a lily at the front, a thin one inside, slivers outside. It turns as it goes and the film runs round."""
    a = f / n * 6.2832; R = lambda k: h(k, 3)
    return join([coil(-1.95, -.02, .055, .34, a, 1.05, .066, .018, .74, tilt=-.55), coil(-1.62, -.16, .085, .46, a + .62, .86, .034, .014, .70, tilt=-.55), coil(-1.70, -.12, .050, .26, a + 3.3, 1.0, .054, .016, .72, tilt=-.5), coil(-1.40, -.22, .070, .37, a + 3.9, .78, .026, .012, .70, tilt=-.5), coil(-1.35, .06, .03, .15, a * 1 + 1.7, 1.25, .055, .014, .66, tilt=-.3)] + [coil(-1.5 + .42 * i, -.95 + .42 * i, .36 + .05 * R(i), .42 + .06 * R(i + 9), a + 1.9 * i, .16, .020, .008, .5, n=9) for i in range(3)])
def hit(f, n=9):
    """On somebody: shells of air that open round an upright body, the way of the blow along z. Broad at first, then thin crescents flung outward."""
    s = f / (n - 1); e = 1 - (1 - min(1, s * 1.6 + .34)) ** 3; thin = (1 - s) ** .9; B = []
    # wound round the upright: made round z and stood up. Each shell is a skein of three strands, one of them broad, that start and end apart: a single blade that wide hangs under whoever is struck like a feather
    for i, (y0, y1, r, a0, tn, w) in enumerate(((-.62, .30, .62, 2.6, .70, .150), (-.30, .66, .56, 5.6, .66, .130), (-.70, -.10, .44, .6, .50, .060), (.10, .62, .74, 1.2, .34, .050), (-.42, -.02, .84, 4.2, .30, .042))):
        a = a0 + 2.6 * s + .4 * i; k = (.40 + .62 * e + .22 * s) * r
        for j, (dy, da, tl, ww) in enumerate(((0, 0, 1., .36), (1.55, .42, .74, .20), (-1.30, -.36, .62, .13)) if i < 2 else ((0, 0, 1., 1.),)):
            dy = dy * w * (.75 + .9 * s); V, N, I, A = coil(y0 * (.5 + .55 * e) + dy * .55, y1 * (.5 + .55 * e) + dy * 1.7, k * (.86 + .05 * j), k * (1.02 + .22 * s + .13 * j), a + da, tn * tl * (1 - .25 * s), w * ww * (.40 + .75 * thin) * (.6 + .4 * e), .022 * (.3 + .7 * thin), .58, lean=.10 * (-1) ** i, tilt=.45 * (-1) ** i, n=22)
            V = np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1); N = np.stack([N[:, 0], N[:, 2], -N[:, 1]], 1); V[:, 2] = V[:, 2] * 1.05 + .16 + .50 * s; B.append((V, N, I, A))
    for i in range(7):                                       # slivers that have come loose, bent the way it turns, further out behind than in front
        a = i * .898 + .4 * h(i, 1); R = (.62 + .26 * h(i, 2)) * e + .42 * s; y = (h(i, 3) - .45) * 1.15 * e; L = .30 + .26 * h(i, 4); q = a + 1.3 * s
        def path(t, a=q, R=R, y=y, L=L): b = a + (t - .5) * L; r = R * (1 + .18 * t); return np.array([math.sin(b) * r, y + .16 * (t - .5), math.cos(b) * r * 1.05 + .16 + .2 * s])
        B.append(blade(path, lambda t, a=q: np.array([math.sin(a), .2, math.cos(a)]), .020 * (.3 + .7 * thin), .009, 1, 9, 4, .6))
    return join(B)
def swing(c, end, start, R, a0, a1, w, th, tip=.55, bend=0., n=22, fat=.68):
    """A crescent on the circle round c that runs from the direction `start` to the direction `end` (both x side, y up, z ahead), its point at the end. a0, a1: from which angle to which, nought is `end`. tip: how far the broad side turns from the plane of the swing to outward."""
    c, u, v = (np.array(q, float) for q in (c, end, start)); u = unit(u); v = unit(v - u * (u @ v)); q = np.cross(u, v)
    def path(t): a = a0 + (a1 - a0) * t; return c + (u * math.cos(a) + v * math.sin(a)) * (R + bend * math.sin(a))
    def face(t): a = a0 + (a1 - a0) * t; return q * math.cos(tip) + (u * math.cos(a) + v * math.sin(a)) * math.sin(tip)
    return blade(path, face, w, th, -1, n, 6, fat)
HIP, FOOT, LOW = (.0, .78, -.08), (.20, .24, .94), (.62, -.70, -.45)        # measured from the kick in people.ts: the foot swings up round the hip from low behind
def heel(f, n=3):
    """Off the kicking foot: a crescent on the arc it has just come along, its point at the toes. Three drawings and it is gone, before the blow lands."""
    a, l, k = ((2.15, .10, 1.), (1.55, -.08, .85), (.85, -.16, .42))[f]; B = [swing(HIP, FOOT, LOW, 1.00, a, l, .078 * k, .020 * k), swing(HIP, FOOT, LOW, .80, a - .35, l + .22, .036 * k, .011, .9)]           # two narrow ones with ground between them: one broad one is a leaf on the shoe
    if f: B += [swing(HIP, FOOT, LOW, 1.13 + .05 * f, a + .15, l + .55, .026 * k, .009, .3, n=12)]
    return join(B)
SHO, HIT, BACK = (-.22, 1.12, .02), (.08, -.30, 1.), (-.35, .62, -.75)      # and the hand with a tool in it, over the shoulder and down in front
def stroke(f, n=4):
    """The pale stroke of a tool."""
    a, l, k = ((1.75, .30, .8), (2.10, -.10, 1.), (1.25, -.22, .75), (.65, -.28, .36))[f]; return join([swing(SHO, HIT, BACK, 1.16, a, l, .150 * k, .020 * k, .75, .10), swing(SHO, HIT, BACK, .95, a - .3, l + .35, .045 * k, .010, .9, .10, 14)])
def rise(f, n=9):
    """Up from the ground round somebody who leaves it: three blades wound upward, wide below, drawn after them."""
    s = f / (n - 1); e = 1 - (1 - min(1, s * 1.5 + .25)) ** 2.4; thin = (1 - s) ** .7; B = []
    for i, (r0, r1, hh, tn, w, a0) in enumerate(((1.0, .34, 2.1, .95, .185, 0), (.80, .30, 1.3, .70, .120, 2.5), (1.20, .62, 1.5, .45, .055, 4.4))):
        y0 = .04 + .9 * s * s + .1 * i; V, N, I, A = coil(y0, y0 + hh * e, r0 * (.75 + .5 * s), r1 * (.8 + .4 * s), a0 + 3.6 * s, tn * (1 - .2 * s), w * (.25 + .85 * thin), .022 * (.3 + .7 * thin), .45, n=32, tilt=.35)
        B.append((np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1), np.stack([N[:, 0], N[:, 2], -N[:, 1]], 1), I, A))
    return join(B)
SETS = [(fly, 6), (hit, 9), (heel, 3), (rise, 9), (stroke, 4)]           # 0-5, 6-14, 15-17, 18-26, 27-30
if __name__ == '__main__': pack('wind', [fn(f) for fn, n in SETS for f in range(n)])
