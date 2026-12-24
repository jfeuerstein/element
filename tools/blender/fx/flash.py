"""The flash where a blow lands. 0 and 1 are a hard star with a body, so it is a star from every side, one long lance along the blow (z); it is at its strongest there. 2 is a handful of long needles that have left the middle,
3 only their ends. 4 is a thin broken ring round z that opens with 2 and 3; the game turns it to the eye. Writes src/models/fx.flash.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
def unit(v): return v / max(np.linalg.norm(v), 1e-9)
def spike(o, a, b, w, m, tw=0., k=4):
    """A splinter from a to b, widest (w) at a share m of the way, pointed at both ends, k flat sides."""
    a, b = np.array(a, float), np.array(b, float); d = unit(b - a); s = unit(np.cross(d, (0, 1, 0) if abs(d[1]) < .9 else (1, 0, 0))); t = np.cross(d, s); c = a + (b - a) * m; R = [c + (s * math.cos(q) + t * math.sin(q) * .72) * w for q in (np.arange(k) / k * 6.2832 + tw)]
    j = len(o[0]); o[0].extend(R + [b, a]); o[1].extend([unit(p - c) for p in R] + [d, -d]); o[3].extend([(1., 0.)] * k + [(.35, 0.)] * 2)
    for i in range(k): q = (i + 1) % k; o[2].extend([(j + i, j + q, j + k), (j + q, j + i, j + k + 1)])
def ways(n, seed):
    """Directions spread over the ball, none level with another."""
    out = []
    for i in range(n): y = 1 - 2 * (i + .5) / n; a = i * 2.39996 + seed; r = math.sqrt(1 - y * y); out.append(unit(np.array([math.cos(a) * r, y + .3 * (h(i, seed) - .5), math.sin(a) * r])))
    return out
def star(f):
    o = ([], [], [], []); W = ways(13, 1.7); z = np.array([0, .10, 1.])
    if f == 0:
        spike(o, -z * .70, z * 1.15, .150, .40, .3); spike(o, z * .42, -z * .42, .24, .5, .9, 6)
        for i, d in enumerate(W): L = (.26 + .52 * h(i, 5) ** 1.6) * (1 - .25 * abs(d[2])); spike(o, -d * .07, d * L, .105 + .050 * h(i, 6), .22, h(i, 7) * 3)
    elif f == 1:
        spike(o, -z * .95, z * 1.60, .120, .36, .3); spike(o, z * .34, -z * .34, .20, .5, .9, 6)
        for i, d in enumerate(W): L = (.34 + .80 * h(i, 5) ** 1.6) * (1 - .25 * abs(d[2])); spike(o, d * .02, d * L, .085 + .045 * h(i, 6), .24, h(i, 7) * 3)
    elif f == 2:
        for i, d in enumerate([z, -z * .8] + [W[k] for k in (1, 3, 4, 6, 8, 9, 11)]): r = .42 + .20 * h(i, 5); spike(o, d * r, d * (r + .62 + .50 * h(i, 9)), .030 + .014 * h(i, 6), .30, h(i, 7) * 3)
    elif f == 3:
        for i, d in enumerate([z, -z * .8] + [W[k] for k in (3, 4, 8, 11)]): r = 1.05 + .30 * h(i, 5); spike(o, d * r, d * (r + .20 + .18 * h(i, 9)), .016, .35, h(i, 7) * 3)
    else:
        for a0, ln in ((.2, 1.5), (2.1, 1.9), (4.4, 1.3)):
            n = 11; P = [(np.array((math.cos(a0 + ln * k / (n - 1)), math.sin(a0 + ln * k / (n - 1)), 0.)), max(.0015, .034 * math.sin(math.pi * k / (n - 1)) ** .8)) for k in range(n)]
            for k in range(n - 1):
                b = len(o[0]); (p, r), (q, w) = P[k], P[k + 1]
                for d, v in ((p, r), (q, w)):
                    for g in ((d, 1.), (np.array((0, 0, 1.)), .7), (-d, 1.), (np.array((0, 0, -1.)), .7)): o[0].append(d + g[0] * v * g[1]); o[1].append(g[0]); o[3].append((.35, 0.))
                for g in range(4): e = (g + 1) % 4; o[2].extend([(b + g, b + 4 + e, b + e), (b + g, b + 4 + g, b + 4 + e)])
    V, N, I, A = (np.array(q, float) for q in o); return V, N, I.astype(int), A
if __name__ == '__main__': pack('flash', [star(f) for f in range(5)])
