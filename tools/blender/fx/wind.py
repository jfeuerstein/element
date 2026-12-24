"""Wind, drawn by drawing: broad sheets of air one sees through, each hanging from one bright edge that leads, a point at both ends. Few of them: one that carries the blow, one a third of its size, and at most four thin lines, all wound the same way. Fifteen ribbons of one width were a tangle of wire with no push in it. Five little films in one pack (see SETS at the end).
Each point carries how far it lies behind the leading edge, as a share of the width there, and that width in metres; edge, lines and the soft inside are drawn from that in src/models/air.ts. Writes src/models/fx.wind.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
ACROSS = (0., .05, .14, .32, .60, 1.); ROLL = .14; THIN = (0., .4, 1.)
def sheet(edge, back, W, th=.03, n=30, g=1., p=.9, curl=0., us=ACROSS):
    """`edge(t)`: where the leading edge runs, t 0-1; `back(t)`: the way the sheet streams off it. W: how wide at its belly, which lies where t ** g is a half; p: how full it is toward its points. In section a drop: thick near the edge, nothing at the back, so that edge is a line from every side and not a cut in paper. curl: how far the back of it is lifted out of the plane."""
    t = np.linspace(0, 1, n); P = np.array([edge(q) for q in t]); T = unit(np.gradient(P, axis=0)); B = np.array([back(q) for q in t]); B = unit(B - (B * T).sum(1, keepdims=True) * T); F = np.cross(T, B); k = np.maximum(np.sin(np.pi * t ** g), 0) ** p; k = np.maximum(k, .004); solid = us is THIN; V, N, A, I = [], [], [], []
    fat = lambda u: 1.9 * math.sqrt(u) * (1 - u) if solid else .55 * math.sqrt(u / .05) * max(0., 1 - u / ROLL) ** .7      # only the roll along the edge has a body; behind it there is one single skin, or what one sees through is seen twice
    rows = [(u, 1) for u in us] + [(u, -1) for u in (us[-2:0:-1] if solid else [q for q in us[::-1] if 0 < q <= ROLL])]; r = len(rows); links = [(j, (j + 1) % r) for j in range(r)] if solid else [(j, j + 1) for j in range(len(us) - 1)] + [(j, (j + 1) % r) for j in range(len(us), r)]
    for i in range(n):
        for u, s in rows: V.append(P[i] + B[i] * W * k[i] * u + F[i] * (s * th * (.35 + .65 * k[i]) * fat(u) + curl * W * k[i] * u * u)); N.append(F[i] * s * (0 if u == 0 else 1) - B[i] * (1. if u == 0 else .25 * (1 - u))); A.append((u, min(1., W * k[i])))
    for i in range(n - 1):
        for x, y in links: a, b, c, d = i * r + x, i * r + y, (i + 1) * r + y, (i + 1) * r + x; I += [(a, b, c), (a, c, d)]
    return np.array(V), unit(np.array(N)), np.array(I), np.array(A)
def join(bl):
    V, N, I, A = [], [], [], []; o = 0
    for v, n, i, a in bl: V.append(v); N.append(n); I.append(i + o); A.append(a); o += len(v)
    V, N, I, A = map(np.concatenate, (V, N, I, A)); c = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); I = I[np.linalg.norm(c, axis=1) > 1e-9]; c = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); bad = (c * N[I].mean(1)).sum(1) < 0; I[bad] = I[bad][:, ::-1]; return V, N, I, A
D = math.radians
def moon(tip, az, R, a0, a1, W, bowl=.45, lean=.30, over=.25, th=.03, n=34, g=1., p=.80, us=ACROSS):
    """The sail of a blow: a crescent on a round bow, its belly first. tip: where the belly is. az: which way the plane it lies in is turned, 0 straight along the wind (broad from the side, a line from in front), a quarter turn square to it; in between it is broad from both. a0, a1: how far it reaches below and above the belly, in radians. lean: how far its upper point falls over to the side away from `az`, over: how far on, past whoever stands there. bowl: how hollow it is, so that no eye sees it edge on."""
    u = np.array((math.sin(az), 0., math.cos(az))); v = unit(np.array((-lean * math.copysign(1, math.sin(az)), 1., over))); v = unit(v - u * (u @ v)); q = np.cross(u, v); q = q if q[2] < 0 else -q; c = np.array(tip, float) - u * R; out = lambda t: u * math.cos(a0 + (a1 - a0) * t) + v * math.sin(a0 + (a1 - a0) * t)
    return sheet(lambda t: c + out(t) * R, lambda t: -out(t) + q * bowl, W, th, n, g, p, 0., us)
def fly(f, n=6):
    """In flight, its belly at z 0: one sail, a small one behind it on the other side, two thin arcs in its wake. It rocks a little as it goes, and the film runs round."""
    a = .30 * math.sin(f / n * 6.2832); q = .05 * math.cos(f / n * 6.2832)
    return join([moon((.14, 0, 0), 1.0, .66, -1.55 + a, 2.2 + a, .46 + q, .9, .30, -.05, .026, 28, 1.15), moon((-.22, .02, -.42), -.95, .44, -1.3 - a, 1.4 - a, .17, th=.018, n=18), moon((.06, .0, -.62), .86, .56, -1.0 + a, .8 + a, .06, th=.024, n=16, us=THIN), moon((.0, .02, -.92), .86, .48, -.5 + a, 1.1 + a, .05, th=.020, n=14, us=THIN)])
def hit(f, n=9):
    """On somebody, the way of the blow along z, 0 at the chest, +x where the eye is. One sail half a man wide lands on the chest belly first and goes on past, its upper point over the shoulder; a small one goes round the other side. While they go they turn, open and grow thin. The thin ones are arcs in its wake, cut from the same bow: straight strokes beside it were masts and yards."""
    s = f / (n - 1); e = 1 - (1 - s) ** 2.2; o = 1 + .30 * e; turn = .45 * e; z = .26 + .80 * e; W = .88 * (1 - .82 * max(0, s - .25) / .75); gone = 2.3 * max(0, s - .25) ** 1.2      # its lower end draws in after it: a ring that only fades is a hoop round him
    B = [moon((.40 + .10 * e, .02, z), 1.05, 1.20 * o, -1.50 + turn + gone, 2.35 + turn, W, 1.0, .30, -.10 + .3 * e, .034, 40, 1.18)]
    if s < .95: B += [moon((-.46 - .16 * e, -.12, z - .16), -.92, .78 * o, -1.25 + gone * .5 - turn, 1.45 - turn * .5, .32 * (1 - .75 * s), .6, th=.022, n=22)]
    for d, a0, a1, r, w in ((.98, -1.05, .75, .98, .060), (1.22, -.35, 1.25, .86, .050)):
        if s < .8: B.append(moon((.40 - .20 * (d - .8), .02, z - d - .35 * e), 1.05, r * o, a0 + turn + gone * .8, a1 + turn * 1.2, w * (1 - .7 * s), lean=.30, over=-.10, th=.024, n=20, us=THIN))
    return join(B)
def swing(c, end, start, R, a0, a1, w, th=.022, tip=.55, bend=0., n=22, g=.75):
    """A sheet inside the circle round c that something has just swept from the direction `start` to the direction `end` (both x side, y up, z ahead): bright on the circle, soft toward the middle, its point at the end. a0, a1: from which angle to which, nought is `end`. tip: how far it leans out of the plane of the swing."""
    c, u, v = (np.array(q, float) for q in (c, end, start)); u = unit(u); v = unit(v - u * (u @ v)); q = np.cross(u, v)
    def out(t): a = a0 + (a1 - a0) * t; return u * math.cos(a) + v * math.sin(a), a
    def edge(t): d, a = out(t); return c + d * (R + bend * math.sin(a))
    return sheet(edge, lambda t: -out(t)[0] * math.cos(tip) + q * math.sin(tip), w, th, n, g, .85)
HIP, FOOT, LOW = (.0, .78, -.08), (.20, .24, .94), (.62, -.70, -.45)        # measured from the kick in people.ts: the foot swings up round the hip from low behind
def heel(f, n=3):
    """Off the kicking foot: the sheet its arc has cut, its point at the toes. Three drawings and it is gone, before the blow lands."""
    a, l, k = ((2.15, .10, 1.), (1.55, -.08, .85), (.85, -.16, .42))[f]; B = [swing(HIP, FOOT, LOW, 1.02, a, l, .30 * k)]
    return join(B)
SHO, HIT, BACK = (-.22, 1.12, .02), (.08, -.30, 1.), (-.35, .62, -.75)      # and the hand with a tool in it, over the shoulder and down in front
def stroke(f, n=4):
    """The pale stroke of a tool."""
    a, l, k = ((1.75, .30, .8), (2.10, -.10, 1.), (1.25, -.22, .75), (.65, -.28, .36))[f]; return join([swing(SHO, HIT, BACK, 1.20, a, l, .36 * k, .020, .6, .10), swing(SHO, HIT, BACK, .84, a - .3, l + .35, .05 * k, .010, .9, .10, 14)])
def rise(f, n=9):
    """Up from the ground round somebody who leaves it: one broad sheet wound upward, wide below, its edge going first; a small one opposite and two lines, wound the same way."""
    s = f / (n - 1); e = 1 - (1 - min(1, s * 1.5 + .25)) ** 2.4; thin = 1 - .85 * s ** 1.2; B = []; y0 = .10 + .95 * s * s
    def wound(a0, turns, r0, r1, y, hh, W, g, us=ACROSS, k=30):
        def at(t): a = a0 + 3.2 * s + turns * 6.2832 * t; return a, r0 + (r1 - r0) * t ** .8
        def edge(t): a, r = at(t); return np.array([math.cos(a) * r, y + hh * e * t ** 1.15, -math.sin(a) * r])
        return sheet(edge, lambda t: np.array([math.cos(at(t)[0]) * .42, -1., -math.sin(at(t)[0]) * .42]), W, .026 if W > .1 else .012, k, g, .85, .0, us)
    B = [wound(0, .92 * (1 - .15 * s), 1.05 * (.78 + .5 * s), .40 * (.8 + .5 * s), y0, 2.05, .62 * thin, .80), wound(3.5, .50, .80 * (.78 + .5 * s), .46 * (.8 + .5 * s), y0 + .15, 1.25, .22 * thin, .9, k=20), wound(1.4, .42, 1.22, .86, y0 + .25, 1.5, .045 * thin, 1., THIN, 16), wound(4.9, .36, 1.12, .70, y0 + .75, 1.4, .038 * thin, 1., THIN, 16)]
    return join(B)
def wake(f, n=4):
    """Behind the heels of somebody who runs on wind, z the way they go: one low sail that lies nearly flat and opens as it is left behind, and a short one inside it."""
    s = f / (n - 1); return join([moon((.10, .10 + .10 * s, -.10 * s), .55, .42 + .30 * s, -1.5 + .9 * s, 1.7 - .3 * s, .27 * (1 - .75 * s), .9, 1.5, -.25, .020, 20, 1.1), moon((-.16, .05 + .06 * s, -.30 - .2 * s), -.7, .30 + .2 * s, -1.0 + .6 * s, 1.1, .11 * (1 - .75 * s), .9, 1.7, -.2, .014, 14)])
SETS = [(fly, 6), (hit, 9), (heel, 3), (rise, 9), (stroke, 4), (wake, 4)]           # 0-5, 6-14, 15-17, 18-26, 27-30, 31-34
if __name__ == '__main__': pack('wind', [fn(f) for fn, n in SETS for f in range(n)])
