"""Dust in 24 drawings: 0-7 what a blow or a gust throws up, leaning the way it goes (z), 8-15 the low wedge left behind a foot that pushes off, nothing at the foot and highest at its far end (z), 16-23 what a fall sends up all round, open toward +z, where the eye is.
Every drawing is two to four flat sheets one can see through. A sheet stands on a line on the ground that runs more or less the way of the force, so it is broad from the side. At the top it is torn into fins, as a wave has crests: a long full slope on the side the force comes from, a short hollow one behind, the tip carried on. No two of a size. It lets go of the ground from below, and what is left at the end are its crests, flying on.
Tried and thrown away: round lobes (pebbles, then dough at ankle height: no gesture); sheets square to the force (a line from the side); tips as sharp as they are long (thorns, a crown).
Painted: how far it is to a torn edge (0 on it, 1 a quarter of a metre inside, for a sheet one metre high), and whether it lies in the shade (over a half): low down and on the hollow side of a fin. Writes src/models/fx.dust.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
D = math.radians; way = lambda a: np.array((math.sin(a), 0., math.cos(a))); ease = lambda s, p=2.4: 1 - (1 - min(1., max(0., s))) ** p
def ss(a, b, x): x = min(1., max(0., (x - a) / (b - a))); return x * x * (3 - 2 * x)
def torn(ground, flow, out, fins, s, H, seed, sweep=.55, stand=.30, late=.40, drift=.35, rows=5, grow=1.9, free=.30, bumps=5., cols=27, body=lambda a: .42 * min(1., 7 * a, 7 * (1 - a)) ** .7):
    """ground(a), a 0-1: the line it stands on. flow(a): the way of the force there, out(a): the side it falls over to (both level, unit). fins: where along the line the crest is, how long its slope, how short its back, how high (1 = H). sweep: how far a crest is carried on, stand: how far it leans over, in its own height. free: over what share of its far end it hangs clear of the ground, so that it ends in a flying tip and not in the cut edge of a sheet of paper. body(a): how high it is between the fins: they are crests of one mass, not leaves on a stalk."""
    go = ss(late, 1.02, s); up = .55 + .45 * ease(s * grow, 2.2); fins = [(c + .015 * math.sin(s * 5 + i * 2.), wf * (1 - .30 * go), wb * (1 - .30 * go), h * (1 + .08 * math.sin(s * 4 + i * 1.7 + seed))) for i, (c, wf, wb, h) in enumerate(fins)]
    def lobes(a): x = (a * bumps + .30 * math.sin(a * 6. + seed) + seed * .37) % 1. * 2 - 1; return math.sqrt(max(0., 1 - x * x))      # it billows: round lobes with a crease between them, all the way up a slope
    def fin(a, p0=.55, p1=1.35): return max((h * (max(0., 1 - (c - a) / wf) ** p0 if a < c else max(0., 1 - (a - c) / wb) ** p1), (a - c) / (wf if a < c else wb)) for c, wf, wb, h in fins)
    top = lambda a: H * up * max(fin(a)[0], body(a) * (1 - .55 * go)) * (1 - .15 * (1 - lobes(a)) * (1 - .4 * go))
    low = lambda a: top(a) * min(1., max(0., .86 * ss(1 - free, 1., a) + go * (1.30 - .42 * min(1., fin(a)[0])) - .06 + .07 * math.sin(a * 21 + seed) * go))
    A = {0., 1.} | {round(float(q), 4) for q in np.linspace(0, 1, cols)}
    for c, wf, wb, h in fins: A |= {round(min(1., max(0., q)), 4) for q in (c, c - wf * .12, c + wb * .15, c + wb * .4, c + wb)}
    A = sorted(A); keep = {round(min(1., max(0., c)), 4) for c, *_ in fins}; B = []
    for a in A:
        if B and a - B[-1] < .45 / cols:
            if a in keep: B[-1] = a
            continue
        B.append(a)
    A = B
    def at(a, l):
        q = l / H; f, o = np.array(flow(a), float), np.array(out(a), float); return np.array(ground(a), float) + f * (H * (sweep * q ** 1.5 + drift * s * (.5 + q))) + o * (H * stand * q * (.35 + .65 * q)) + np.array((0, l * (1 - .20 * q), 0))
    V, E, I, rim = [], [], [], []
    for a in A:
        h1, h0 = top(a), low(a); x = fin(a)[1]
        for k in range(rows): v = k / (rows - 1); l = h0 + (h1 - h0) * v; V.append(at(a, l)); E.append(.5 + .5 * max(-1., min(1., (max(-.9, min(.9, x)) * .8 + .92 - 1.25 * v) * 1.2)))
    for a in np.linspace(0, 1, 110): rim.append(at(a, top(a))); (rim.append(at(a, low(a))) if low(a) > .05 * H else None)
    V, rim = np.array(V), np.array(rim); near = np.array([np.sqrt(((rim - p) ** 2).sum(1)).min() for p in V])
    for i in range(len(A) - 1):
        for k in range(rows - 1): a, b, c, d = i * rows + k, (i + 1) * rows + k, (i + 1) * rows + k + 1, i * rows + k + 1; I += [(a, b, c), (a, c, d)]
    I = np.array(I); c = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); I = I[np.linalg.norm(c, axis=1) > 2e-5]
    V[:, 1] = np.maximum(V[:, 1], .004); return V, np.tile((0., 1., 0.), (len(V), 1)), I, np.stack([np.clip(near / .25, 0, 1), np.clip(E, 0, 1)], 1)
def join(L):
    V, N, I, A = [], [], [], []; o = 0
    for v, n, i, a in L:
        if len(i): V.append(v); N.append(n); I.append(i + o); A.append(a); o += len(v)
    return tuple(map(np.concatenate, (V, N, I, A)))
def wall(x0, z0, yaw, L, bow, k=1.):
    """A line on the ground from x0, z0, L long, that sets out along `yaw` and bends by `bow`."""
    def g(a): q = yaw + bow * (a - .5); return np.array((x0, 0., z0)) + way(q) * (L * a * k)
    return g
FORE = lambda a: np.array((0., 0., 1.))
def blow(f):
    s = f / 7; k = .72 + .34 * ease(s, 2.)
    return join([torn(wall(x, z, yaw, L, bow, k), lambda a, yaw=yaw: way(yaw * .5), lambda a, e=e: np.array((e, 0., 0.)), fins, max(0, s - dl) / (1 - dl), H, sd, .52, st, bumps=bp) for x, z, yaw, L, bow, e, H, fins, dl, sd, st, bp in (
        (.16, -.30, .52, 1.25, .3, 1, .96, ((.40, .40, .20, .62), (.80, .46, .20, 1.)), 0, 3, .30, 3.6),
        (-.14, -.22, -.62, 1.10, -.3, -1, .74, ((.74, .66, .24, 1.),), .05, 8, .34, 3.),
        (.02, .20, -.08, .85, .5, -1, .46, ((.46, .42, .22, .72), (.86, .36, .13, 1.)), .10, 13, .24, 2.6))])
def wedge(f):
    """Two walls that open like the wake of a boat, each one long slope with a crest at its far end, and a third that lies low between them."""
    s = f / 7; far = .62 + .38 * ease(s * 1.7, 2.)
    return join([torn(wall(e * .03, l0, e * yaw, L, e * .16, far), lambda a, e=e, yaw=yaw: way(e * yaw * 1.2), lambda a, e=e: np.array((e, 0., 0.)), fins, max(0, s - .04 * i) / (1 - .04 * i), H, 11 + i * 7, .55, st, .38, .45, bumps=bp, body=lambda a: .62 * a ** 1.1 * min(1., 9 * (1 - a)) ** .7) for i, (e, yaw, l0, L, H, fins, st, bp) in enumerate((
        (1, .10, .0, 1., .42, ((.52, .34, .20, .58), (.90, .44, .10, 1.)), .30, 3.6),
        (-1, .17, .04, .84, .33, ((.80, .60, .19, 1.),), .38, 3.),
        (1, .02, .10, .66, .15, ((.80, .60, .20, 1.),), 1.5, 2.)))])
def fall(f):
    """One low bank that runs round behind whoever has landed, with crests of its own size here and there, and a short one in front. Three separate sheets were the petals of a flower."""
    s = f / 7; R = .26 + .30 * ease(s, 2.4); L = []
    for i, (a0, span, H, fins, bp, bd) in enumerate(((3.05, 4.3, .64, ((.15, .19, .12, .74), (.40, .22, .13, 1.), (.62, .18, .12, .76), (.88, .22, .10, .92)), 8., .60), (6.15, 1.15, .24, ((.66, .56, .28, 1.),), 2.5, .6))):
        an = lambda a, a0=a0, span=span: a0 + span * (a - .5); L.append(torn(lambda a, an=an: way(an(a)) * R * (1 + .12 * math.sin(an(a) * 2.)), lambda a, an=an: way(an(a) + 1.15), lambda a, an=an: way(an(a)), fins, max(0, s - .03 * i), H, 23 + i * 7, .34, .42, .36, .22, free=.12, bumps=bp, body=lambda a, bd=bd: bd * min(1., 12 * a, 12 * (1 - a)) ** .7, cols=52 if i == 0 else 22))
    return join(L)
if __name__ == '__main__': pack('dust', [fn(f) for fn in (blow, wedge, fall) for f in range(8)])
