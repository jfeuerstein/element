"""The blow of wind: a pair of swept blades of air with a sharp brow between them, banked, so that from the side, from above and from in front it is an arrowhead or a bow, never a line. On its way it is folded and hangs on the foot that kicked it off; where it lands it opens round whoever stands there, goes on past them on both sides and is torn into slips.  blender -b --factory-startup --python gust.py
z is the way it goes and 0 the brow (in flight) or the chest (once it has landed). Painted into each point: how near the rim of its slip it is, and how far behind the leading edge. Colours in src/models/gust.ts, which plays it."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
TAU = 2 * math.pi; BANK = .82
def frame(b=BANK): return np.array((math.cos(b), math.sin(b), 0.)), np.array((-math.sin(b), math.cos(b), 0.))
class Sheaf:
    """A sheaf of broad strokes that all leave one brow at z `at`, run outward and bend back the way they came: the outer two are the leading edge. `span`: how far out, `sweep`: how far back they are by then, `bow`: how far the outer ones stand out of the plane, so that it is hollow and holds whoever it meets, `nose`: 1 for a sharp brow, more for a blunt one, `drop`: how far everything falls out of it further back, so that it has breadth from in front as well."""
    def __init__(s, F, at, span, sweep, bow, drop, nose=1.2, b=BANK): s.nose = nose; s.F, s.at, s.span, s.sweep, s.bow, s.drop, (s.u, s.m) = F, at, span, sweep, bow, drop, frame(b)
    def lead(s, P): w = np.clip(np.abs(P @ s.u) / s.span, 0, .995); return s.at - s.sweep * (1 - np.sqrt(1 - w)) ** s.nose
    def stroke(s, w, l, r, a=0., e=1., k=.08, close=0., curl=0., sway=0., ph=0., flat=.36, m=.36, n=30, end=1.3):
        """w: which one, -1 to 1; l: how far back it runs, r: how broad; a, e: the share of its way it is drawn on; close: 1 lets it come back to the middle at its end; curl: how far its tip turns away."""
        t = np.linspace(0, 1, n); u = a + (e - a) * t; g = np.sign(w) if w else 1.; out = (1 - (1 - u) ** 2) * (1 - close) + close * np.sin(np.pi * np.clip(u, 0, 1) ** (.80 if s.nose > 1 else .96)) * .92; c = np.clip((u - .5) / .5, 0, 1) ** 2; x = s.span * w * out + curl * g * c + sway * np.sin(ph + u * 4.4) * u; y = s.bow * (np.abs(w) * out) ** 1.6 - s.drop * u ** 1.5 + sway * .6 * np.cos(ph + u * 4.) * u
        P = s.u * x[:, None] + s.m * y[:, None]; P[:, 2] = s.at - l * (u ** s.nose - .12 * abs(curl) * c)
        up = np.sqrt(np.clip(1 - (1 - np.clip(t / m, 0, 1)) ** 2, 0, 1)); R = r * np.where(t < m, .10 + .90 * up, 1 - np.clip((t - m) / (1 - m), 0, 1) ** end); s.F.tube(P, np.maximum(R, .006), k, flat, s.m + np.array((0, 0, 1.)) * (s.drop / max(l, .1)))
    def mesh(s, count, long): return mesh(s.F, count, thick=.075, paint=lambda P, N, th: (th, np.clip((s.lead(P) - P[:, 2]) / long, 0, 1)), small=.00003)
def fly(t):
    """On its way: folded, everything comes back together at the foot."""
    a = TAU * t; S = Sheaf(Field([-1.1, -1.1, -2.65], [1.1, 1.1, .25], .028), 0., (.62 + .04 * math.sin(a)), 1.2, .24, .10, .96, BANK + .16 * math.sin(a))
    for i, (w, l, r, c, q) in enumerate(((.05, 2.42, .200, 1, 0), (.98, 2.15, .150, .92, .0), (-.96, 2.36, .145, .94, 0), (.58, 1.70, .150, .85, .04), (-.52, 1.55, .140, .80, .04), (1.16, 1.15, .060, .35, .10), (-1.18, .95, .055, .30, .10))): S.stroke(w, l, r, 0, 1, .07 if i < 5 else .02, c, q, .06, a + i * 1.9)
    return S.mesh(1600, 2.2)
WAY = ((.04, .92, .270), (.98, .90, .215), (-.96, 1.04, .200), (.58, .78, .225), (-.50, .86, .205), (.80, 1.18, .082), (-.24, 1.16, .074))        # which way, how long, how broad: few and unlike, or it is a comb
def hit(n):
    """Landed: it opens (nought), closes behind them (one), goes on (two) and comes apart (three, four)."""
    at, span, sweep, bow, drop, l = ((.62, 1.04, 1.25, .42, .22, 2.72), (1.32, 1.34, 1.50, .62, .60, 2.40), (2.00, 1.58, 1.75, .66, .80, 2.30), (2.60, 1.76, 1.95, .62, .84, 2.20), (3.10, 1.90, 2.10, .56, .80, 2.10))[n]
    S = Sheaf(Field([-2.3, -2.3, -2.5], [2.3, 2.3, 3.75], .028), at, span, sweep, bow, drop, (1.10, 1.16, 1.2, 1.2, 1.2)[n])
    for i, (w, q, r) in enumerate(WAY):
        a, e, f = ((0, 1, 1), (0, 1, 1.06), (.05 + .16 * h(i, 3), 1, .80), (.17 + .18 * h(i, 5), 1.02, .50), (.34 + .14 * h(i, 7), 1.04, .27))[n]
        if n == 2 and i == 0 or n == 3 and i in (0, 6) or n == 4 and i in (0, 3, 5, 6): continue
        S.stroke(w, l * q, r * f, a, e, (.09, .08, .035, .01, .01)[n], .62 if n == 0 else 0., (.05, .20, .30, .34, .36)[n] * (.6 + .8 * h(i, 9)), .05, i * 1.7 + n * 1.2, m=.36 if n < 2 else .42)
    return S.mesh((2400, 2700, 2400, 1500, 800)[n], 2.0)
HIP, FOOT, LOW = np.array((.0, .78, -.08)), np.array((.20, .24, .94)), np.array((.62, -.70, -.45))        # measured from the kick: the foot swings up round the hip from low behind
def heel(n):
    """What the kicking foot has cut on its way up: one stroke from a point on the floor to the toes, where the blow leaves it. Two drawings."""
    F = Field([-.4, -.5, -1.4], [1.3, 1.6, 1.4], .024); u = FOOT / np.linalg.norm(FOOT); v = LOW - u * (LOW @ u); v /= np.linalg.norm(v); a, r = ((2.15, .150), (1.20, .095))[n]; t = np.linspace(0, 1, 30); g = a * (1 - t); q = np.cross(u, v)
    P = HIP + (np.cos(g)[:, None] * u + np.sin(g)[:, None] * v) * (1.0 + .03 * np.sin(g))[:, None]; R = r * np.sin(np.pi * np.clip(t ** 1.6, .003, .997)) ** .8 + .004; F.tube(P, R, 0, .34, q)
    P2 = HIP + (np.cos(g)[:, None] * u + np.sin(g)[:, None] * v) * .84; m = slice(6, 26); R2 = r * .36 * np.sin(np.pi * np.linspace(.01, .99, 20)) + .003; F.tube(P2[m], R2, 0, .4, q)
    return mesh(F, 520, thick=.06, paint=lambda P, N, th: (th, np.clip(1 - (np.linalg.norm(P - HIP - FOOT, axis=1) / 1.9), 0, 1) * 0 + np.clip(np.linalg.norm(P - HIP - u, axis=1) / 2.2, 0, 1)), small=.00002)
if __name__ == '__main__': pack('gust', [fly(i / 6) for i in range(6)] + [hit(i) for i in range(5)] + [heel(i) for i in range(2)])           # 0-5, 6-10, 11-12
