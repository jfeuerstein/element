"""The mark a blow leaves at the moment it lands: four drawings for each kind, gone in a quarter of a second. Nobody shares it, so one knows what has struck before one has seen the rest.
0-3 stone: a short burst of splinters with flat sides, no light in it; the cracks are on the rock (stone.py) and the dust that goes with it is thrown by the game. 4-7 fire: flames that burst away from the spot and bend upward, no two of a size. 8-11 water: a crown thrown back toward whoever threw it, beads on its tips. 12-15 wind: one sheet bent round the spot, and a small one. 16-19 anything else (a stone from a sling): a burst, then arcs that fly outward, and a cone of splinters back the way it came.
All of them have a body, so they are the same thing from every side; z is the way of the blow. Painted: how thick the skin of colour round it is, and the tone: 0 white, a half the light colour, 1 the full one. Writes src/models/fx.flash.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import wind
UP = np.array((0., 1., 0.)); Zd = np.array((0., 0., 1.))
def unit(v): v = np.array(v, float); return v / max(np.linalg.norm(v), 1e-9)
def side(d): return unit(np.cross(d, UP if abs(d[1]) < .9 else (1, 0, 0)))
def ways(n, seed, wob=.3):
    """Directions spread over the ball, none level with another."""
    out = []
    for i in range(n): y = 1 - 2 * (i + .5) / n; a = i * 2.39996 + seed; r = math.sqrt(1 - y * y); out.append(unit((math.cos(a) * r, y + wob * (h(i, seed) - .5), math.sin(a) * r)))
    return out
class Heap:
    def __init__(s): s.V, s.N, s.I, s.A = [], [], [], []
    def spike(s, a, b, w, m, tw=0., k=4, t0=0., t1=.5):
        """A splinter from a to b, widest (w) at a share m of the way, pointed at both ends, k flat sides."""
        a, b = np.array(a, float), np.array(b, float); d = unit(b - a); u = side(d); t = np.cross(d, u); c = a + (b - a) * m; R = [c + (u * math.cos(q) + t * math.sin(q) * .72) * w for q in (np.arange(k) / k * 6.2832 + tw)]
        j = len(s.V); s.V.extend(R + [b, a]); s.N.extend([unit(p - c) for p in R] + [d, -d]); s.A.extend([(1., t0)] * k + [(.35, t1), (.35, t0)])
        for i in range(k): q = (i + 1) % k; s.I.extend([(j + i, j + q, j + k), (j + q, j + i, j + k + 1)])
    def tube(s, P, R, tone, k=6, flat=.62, up=None):
        """A body along the points P, R thick, its ends closed; `flat` thinner one way than the other. tone: one for each point."""
        P = np.array(P, float); n = len(P); j = len(s.V); T = np.gradient(P, axis=0); u = side(unit(T[0])) if up is None else unit(up)
        for i in range(n):
            t = unit(T[i]); u = unit(u - t * (u @ t)); v = np.cross(t, u)
            for q in range(k): a = q / k * 6.2832; o = u * math.cos(a) + v * math.sin(a) * flat; s.V.append(P[i] + o * R[i]); s.N.append(unit(u * math.cos(a) + v * math.sin(a) / flat)); s.A.append((min(1., R[i] / .05), tone[i]))
        for i in range(n - 1):
            for q in range(k): a, b, c, d = j + i * k + q, j + i * k + (q + 1) % k, j + (i + 1) * k + (q + 1) % k, j + (i + 1) * k + q; s.I.extend([(a, b, c), (a, c, d)])
        for e, i in ((0, 0), (1, n - 1)):
            c = len(s.V); s.V.append(P[i]); s.N.append(unit(T[i]) * (1 if e else -1)); s.A.append((.3, tone[i]))
            for q in range(k): a, b = j + i * k + q, j + i * k + (q + 1) % k; s.I.append((a, b, c) if e else (b, a, c))
    def chip(s, c, r, seed, tone=.5):
        """A bit of rock: a box with no square corner, every side its own flat tone."""
        c = np.array(c, float); B = [np.array((x, y * .62, z * .85)) * (.72 + .5 * h(seed, i)) for i, (x, y, z) in enumerate((x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1))]; a, b = h(seed, 21) * 6.28, h(seed, 22) * 6.28; M = np.array(((math.cos(a), 0, math.sin(a)), (0, 1, 0), (-math.sin(a), 0, math.cos(a)))) @ np.array(((1, 0, 0), (0, math.cos(b), -math.sin(b)), (0, math.sin(b), math.cos(b)))); B = [c + M @ p * r for p in B]
        for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)):
            p = [B[i] for i in f]; n = unit(np.cross(p[1] - p[0], p[2] - p[0])); m = sum(p) / 4; p = p if n @ (m - c) > 0 else p[::-1]; n = n if n @ (m - c) > 0 else -n; j = len(s.V); s.V.extend(p); s.N.extend([n] * 4); s.A.extend([(.5, tone)] * 4); s.I.extend([(j, j + 1, j + 2), (j, j + 2, j + 3)])
    def out(s): return np.array(s.V, float), np.array([unit(n) for n in s.N]), np.array(s.I, int), np.array(s.A, float)
def shard(o, c, d, L, w, seed, tone=.96):
    """A splinter of rock: a blunt broken end, a crooked middle, a slanting break at the other; flat sides, none like another."""
    c = np.array(c, float); d = unit(d); u = side(d); v = np.cross(d, u); a0 = h(seed, 1) * 6.28; n = 4 if h(seed, 2) > .35 else 3; f = .45 + .4 * h(seed, 3); lean = u * (h(seed, 5) - .5) + v * (h(seed, 6) - .5); R = []
    for j, (t, k) in enumerate(((-.46, .74), (-.05, 1.), (.40, .20 + .4 * h(seed, 4)))): R.append([c + lean * w * 1.2 * t + d * L * t + (u * math.cos(a) + v * math.sin(a) * f) * w * k * (.72 + .5 * h(seed, i + 13 * j + 3)) + d * L * (.26 if j == 2 else .10) * (h(seed, i + 7 * j) - .5) for i in range(n) for a in (a0 + .5 * j * h(seed, 9) + 6.2832 * (i + .35 * (h(seed, i + 40) - .5)) / n,)])
    F = [R[0], R[2]] + [t for j in (0, 1) for i in range(n) for t in ([R[j][i], R[j][(i + 1) % n], R[j + 1][(i + 1) % n]], [R[j][i], R[j + 1][(i + 1) % n], R[j + 1][i]])]; mid = sum(sum(r) for r in R) / (3 * n)
    for q in F:
        m = sum(q) / len(q); e = unit(np.cross(q[1] - q[0], q[2] - q[0])); q, e = (q, e) if e @ (m - mid) > 0 else (q[::-1], -e); j = len(o.V); o.V.extend(q); o.N.extend([e] * len(q)); o.A.extend([(.12, tone)] * len(q)); o.I.extend([(j, j + k, j + k + 1) for k in range(1, len(q) - 1)])
def stone(f):
    """Rock has no light of its own: splinters thrown out, more of them on the way of the blow (z) and upward than back, one large, two middling, the rest small, none touching another. Joined to one bright star they were a small white figure with arms and legs."""
    o = Heap(); far, k = ((.24, .80), (.50, 1.), (.84, .80), (1.16, .52))[f]
    for i, (x, y, z, L, w, r) in enumerate(((.15, .75, .75, .40, .125, 1.), (-.85, .30, .55, .27, .090, .95), (.80, .10, .85, .30, .080, 1.15), (.45, .95, -.10, .17, .062, 1.30), (-.40, 1.0, .35, .15, .055, .80), (.95, .55, .20, .12, .052, .85), (-.60, -.35, .80, .14, .050, 1.1), (.35, -.45, .90, .20, .060, .9), (-.95, .75, -.05, .10, .042, 1.25), (.10, .35, 1.0, .12, .048, 1.45))[:(8, 10, 9, 6)[f]]):
        d = unit((x, y, z)); shard(o, d * far * r - np.array((0, .05 * f * f, 0)), unit(d + .5 * np.array((h(i, 8) - .5, h(i, 9) - .5, h(i, 10) - .5)) * (1 + f)), L * k, w * k, 71 + i)
    return o.out()
def flame(o, d, r0, L, w, seed, bend=.42, t0=0., n=8, bite=0.):
    """One lick: full near its root, drawn out to a curled tip, always turning upward."""
    d = unit(d); e = side(d) * (1 if h(seed, 1) > .5 else -1); P, R, A = [], [], []
    for i in range(n): t = i / (n - 1); P.append(d * (r0 + L * t) + UP * (bend * L * t * t) + e * (L * (.16 * math.sin(3.6 * t) + .10 * t * t))); R.append(w * max(.03, math.sin(math.pi * min(1, .16 + .84 * t ** .62)) ** .75) * (1 - .25 * t)); A.append(min(1., t0 + .95 * t ** 1.3))
    if bite: R[0] = R[1] = w * .10
    o.tube(P, R, A, 6, .60)
LICKS = (((.30, 1., .2), 1.10, .150), ((-.85, .55, .1), .62, .120), ((.90, .10, .3), .80, .130), ((-.35, -.55, .5), .46, .105), ((.55, -.60, -.2), .38, .095), ((-.55, .80, -.45), .84, .110), ((.10, .30, 1.), .70, .140), ((.15, .20, -1.), .52, .110))      # which way, how long, how thick: one tall, one low, the rest between; a ball of equal ones is a flower
def fire(f):
    o = Heap()
    if f < 2:
        g = (.62, 1.)[f]; o.chip((0, 0, 0), .16 * g, 5, 0.)
        for i, (d, L, w) in enumerate(LICKS): flame(o, d, .02 + .05 * f, L * g, w * (.7 + .3 * g), 61 + i, .46, 0. if f == 0 else .06)
    else:
        for i, (d, L, w) in enumerate(LICKS):
            if f == 3 and i % 2: continue
            r = .30 + L * (.55 if f == 2 else .95); flame(o, d, r, L * (.55 if f == 2 else .30), w * (.62 if f == 2 else .36), 61 + i, .75, .36, 7, 1.)
    return o.out()
def water(f):
    """A crown stands on a slanted ring: thrown back the way the water came and a little up."""
    o = Heap(); ax = unit(-Zd + UP * .30); u = side(ax); v = np.cross(ax, u); n = 7; g = (.60, 1., 1., .8)[f]; r0 = (.18, .26, .40, .54)[f]
    for i in range(n):
        a = (i + .55 * (h(i, 41) - .5)) / n * 6.283; d = u * math.cos(a) + v * math.sin(a); L = (.48 + .62 * h(i, 42)) * g; w = .125 + .035 * h(i, 43); out = .50 + .30 * h(i, 44)
        at = lambda t: d * (r0 + out * L * t ** 1.4) + ax * (L * (1.15 * t - .28 * t * t)) + Zd * .05
        if f < 2: T = np.linspace(-.12, 1, 8); o.tube([at(max(t, 0.)) + ax * min(t, 0.) * .5 for t in T], [w * ((1 - max(t, 0)) ** .8 + .10 + .26 * math.exp(-((t - .92) / .08) ** 2)) if t < .99 else w * .10 for t in T], [.98 - 1.05 * max(0, t) ** 1.1 for t in T], 6, .42, np.cross(ax, d))
        elif f == 2: T = np.linspace(.52, 1.12, 6); o.tube([at(t) for t in T], [w * k for k in (.06, .26, .22, .34, .60, .10)], [.8, .6, .45, .2, .0, .0], 6, .8)
        else:
            if i % 3 == 2: continue
            c = at(1.32) - UP * .10; q = unit(at(1.35) - at(1.25)); o.tube([c - q * .10, c - q * .02, c + q * .035, c + q * .06], [w * .06, w * .32, w * .42, w * .08], [.7, .3, 0., 0.], 6, 1.)
    if f < 2:                                                # the film at its foot, out of which the tongues grow
        m = 18; j = len(o.V); hgt = .30 * g
        for i in range(m):
            a = i / m * 6.283; d = u * math.cos(a) + v * math.sin(a)
            for r, z, t in ((r0 * .50, -.05, 1.), (r0 * 1.02, hgt * .45, .9), (r0 * 1.22, hgt, .45)): o.V.append(d * r + ax * z); o.N.append(unit(d - ax * .5)); o.A.append((.5, t))
        for i in range(m):
            for k in range(2): a, b, c, e = j + i * 3 + k, j + ((i + 1) % m) * 3 + k, j + ((i + 1) % m) * 3 + k + 1, j + i * 3 + k + 1; o.I.extend([(a, b, c), (a, c, e), (a, c, b), (a, e, c)])
    return o.out()
def air(f):
    """A sheet bent over the spot it has struck, open toward where it came from; it opens, parts from the small one and is only an edge."""
    R, W, a, b = ((.42, .26, 1.5, 1.5), (.60, .28, 1.5, 1.8), (.82, .16, .7, 1.9), (1.0, .06, -.2, 1.7))[f]
    V, N, I, A = wind.moon((.12, .0, .10 + .13 * f), .80, R, -a, b, W, .6, th=.07, n=24, us=wind.THIN); return V, N, I, np.stack([np.full(len(A), .7), np.clip(A[:, 0] * 1.10, 0, 1)], 1)
def star(f):
    """A small stone that hits. First a short hard burst; from then on nothing in the middle: three uneven arcs of a ring fly outward, thin out and are gone. All the way through a cone of splinters goes back the way the stone came, so there is a body to it from the side and from the far side too. A whole ring with the burst still in it was a cart wheel, spikes alone a twinkle."""
    o = Heap(); at = lambda a, r: np.array((math.cos(a) * r, math.sin(a) * r, -.04 - .30 * r))
    if f == 0:
        o.spike((0, 0, -.22), (0, 0, .12), .13, .5)
        for a, r in ((.5, .36), (1.5, .22), (2.7, .44), (3.9, .26), (5.0, .32)): o.spike(at(a, .02), at(a, r), .062, .35, a)
    else:
        for i, (a0, w, k) in enumerate(((.35, 1.75, 1.), (2.75, .85, 1.16), (4.35, 1.25, .90))[:(0, 3, 3, 2)[f]]):
            R = (0, .44, .74, .98)[f] * k; w *= (0, 1., .74, .42)[f]; a0 += (0, 0, .13, .25)[f]; th = (0, .062, .036, .018)[f]; t = np.linspace(0, 1, 9)
            o.tube([at(a0 + w * q, R * (1 + .06 * math.sin(5 * q + i))) for q in t], [th * max(.06, math.sin(math.pi * min(1., q * .85 + .04)) ** .8 * (1.15 - .6 * q)) for q in t], [.56] * 9, 5, .7)      # thick at one end, drawn out at the other
    for i in range((8, 10, 8, 4)[f]):
        a = i * 2.39996 + .8; out = .30 + .42 * h(i, 5); d = unit((math.cos(a) * out, math.sin(a) * out, -1.)); r0 = (.08, .24, .52, .80)[f] * (.7 + .6 * h(i, 6)); L = (.42, .46, .30, .16)[f] * (.55 + .8 * h(i, 7)); o.spike(d * r0, d * (r0 + L), (.050, .048, .034, .020)[f] * (.7 + .6 * h(i, 9)), .35, a, 4, .5, 1.)
    return o.out()
if __name__ == '__main__': pack('flash', [fn(f) for fn in (stone, fire, water, air, star) for f in range(4)])
