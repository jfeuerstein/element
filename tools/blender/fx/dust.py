"""Dust in 40 drawings: 0-7 what a blow or a gust throws up, a plume that leans the way it goes (z); 8-15 what a foot leaves that pushes off, z is the way it is thrown; 16-23 what a fall sends up all round, open toward +z, where the eye is; 24-31 grass instead of dust: blades pressed over the way of the force, that stand up again; 32-39 what stone drives out of whoever it strikes.
Dust is three or four round billows, one large and each of the next smaller, that melt into one mass: a round body with knobs over its upper half only, so the top edge is scalloped and the foot is plain. The knobs roll over the way the dust goes, the tail is gone first, and what is left at the end are a few crests that have come apart; the look (DUST_LOOK in src/models/air.ts) wears holes into it and lets the foot melt into the ground.
Tried and thrown away: lobes with a line round each of them (pebbles, dough); torn sheets and a hump with torn tongues (folded paper, a dropped cloth: a sheet has a fold and a cut edge, dust has neither).
Painted: how deep in a groove between two knobs, and how high up in its own billow. For grass: how far up the blade, and its tone. Writes src/models/fx.dust.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
ease = lambda s, p=2.4: 1 - (1 - min(1., max(0., s))) ** p
def ss(a, b, x): x = min(1., max(0., (x - a) / (b - a))); return x * x * (3 - 2 * x)
def turn(v, ax, a): v, ax = np.array(v, float), np.array(ax, float); return v * math.cos(a) + np.cross(ax, v) * math.sin(a) + ax * (ax @ v) * (1 - math.cos(a))
def heap(L, count, s, vox=.021):
    """L: billows as (centre, radius, the way it goes, seed). s: how old, 0-1."""
    lo = np.min([c - r * 2. for c, r, *_ in L], 0); hi = np.max([c + r * 2. for c, r, *_ in L], 0); lo[1] = -.06; F = Field(lo, hi, vox); go = ss(.42, 1., s); B = []
    for c, r, d, sd in L:
        ax = np.cross((0., 1., 0.), d); F.ball(c, r * (.80 - .34 * go), .04, (1.08, .84, 1.08)); m = 17 if r > .12 else 10
        for i in range(m):                                                 # knobs: only on the upper half, no two of a size, rolling over the way it goes
            y = 1. - 1.12 * (i + .35) / m; a = i * 2.39996 + sd; q = math.sqrt(max(0., 1 - y * y)); n = turn((math.cos(a) * q, y, math.sin(a) * q), ax, .85 * s); n = n + d * .25 * max(0., n[1]); k = .27 + .25 * h(sd, i)
            if n[1] < -.2: continue
            p = c + n * r * (.72 + .30 * go) * np.array((1.04, .95, 1.04)); g = r * k * (1 - .42 * go * (.4 + h(i, sd + 3))); F.ball(p, g, .006 + .010 * r, (1, .95, 1)); B.append((p, g))
    F.d += noise(F, 11., 5 + s * 2.) * .006; Y = F.ax[1][None, :, None]; F.d = np.maximum(F.d, -(Y + .02)).astype(F32); C = np.array([p for p, _ in B]); W = np.array([g for _, g in B])
    def paint(P, N, th):
        j = (np.linalg.norm(P[:, None] - C[None], axis=2) - W).argmin(1); return F.crease, .5 + .5 * (P[:, 1] - C[j, 1]) / W[j]
    return mesh(F, count, .022, .16, paint, .00025)
Z = np.array((0., 0., 1.))
def way(a): return np.array((math.sin(a), 0., math.cos(a)))
def grown(r, s, wait, tail): return r * (.42 + .58 * ease((s - wait) * 2.6)) * (1 - tail * ss(.45, 1., s)) if s >= wait - .05 else 0.
def blow(f):
    """A plume: it stands low where the force comes from and leans up and on, every billow smaller than the one behind it; a short one beside it."""
    s = f / 7; e = ease(s * 1.5, 2.); L = []
    for i, (x, y, z, r, w, t) in enumerate(((.02, .10, -.12, .270, 0, .30), (-.05, .27, .14, .235, .03, .25), (.05, .44, .38, .185, .07, .30), (.0, .58, .60, .135, .12, .42), (.05, .68, .77, .085, .18, .7), (.29, .06, .06, .165, .05, .4), (-.30, .05, -.02, .135, .08, .5))):
        q = grown(r, s, w, t); L += [(np.array((x * (.8 + .5 * e), y * (.45 + .65 * e) + .07 * s, z * (.45 + .70 * e))), q, Z, 2.1 + i * 1.7)] if q > .03 else []
    return heap(L, 900, s, .021)
def push(f):
    """Off a foot: the first billow at the heel is the large one, the others are flung out behind it, smaller and smaller, and are gone first."""
    s = f / 7; e = ease(s * 1.4, 2.); L = []
    for i, (x, z, r, w, t) in enumerate(((.0, .14, .215, 0, .18), (.05, .44, .165, .02, .34), (-.04, .69, .118, .06, .55), (.03, .88, .078, .12, .85))):
        q = grown(r, s, w, t); L += [(np.array((x * (1 + s), q * .34 + .06 * s, z * (.50 + .58 * e))), q, Z, 4.3 + i * 2.3)] if q > .025 else []
    return heap(L, 1250, s, .014)
def fall(f):
    """Round whoever has landed: a bank of unequal billows that rolls outward, largest behind to one side, only a small one in front."""
    s = f / 7; R = .26 + .36 * ease(s * 1.2, 2.2); L = []
    for i, (a, r, w, t) in enumerate(((1.62, .095, .06, .7), (2.06, .150, .02, .4), (2.58, .200, 0, .22), (3.10, .160, .02, .4), (3.56, .125, .05, .6), (4.02, .170, 0, .3), (4.50, .120, .04, .5), (4.92, .080, .08, .8), (.45, .058, .10, .9))):
        q = grown(r, s, w, t); d = way(a); L += [(d * R * (1 + .10 * math.sin(a * 3)) + np.array((0, q * .28 + .05 * s, 0)), q, d, 7.7 + i * 1.9)] if q > .025 else []
    return heap(L, 1000, s, .018)
def sward(f):
    """Blades in a patch longer than wide, pressed flat along z by the force and on their way up again; they sink back into the hill at the end."""
    s = f / 7; V, N, I, A = [], [], [], []; low = 1.42 * (ease(s * 3.) if s < .28 else 1 - .72 * ss(.28, 1., s)) + .10 * math.sin(s * 13) * (1 - s); tall = .55 + .45 * ease(s * 4) - .55 * ss(.75, 1., s)
    for i in range(34):
        z = .02 + 1.02 * (i + .5 * h(i, 1)) / 34; wd = .10 + .26 * math.sin(math.pi * min(1, z + .12)) ; x = (h(i, 2) * 2 - 1) * wd; L = (.17 + .15 * h(i, 3)) * tall * (1 - .35 * z); a = low * (.72 + .5 * h(i, 4)) * (1 - .25 * z); yaw = (h(i, 5) - .5) * .9 + x * 1.2; w = .011 + .009 * h(i, 6); d = way(yaw); e = np.cross((0, 1, 0), d); j = len(V); p = np.array((x, 0., z))
        for k in range(5):
            t = k / 4; b = a * (.25 + .75 * t); q = w * (1 - t) ** .7 * (.75 + .6 * t); n = d * math.cos(b) * -1 + np.array((0, math.sin(b), 0)) + np.array((0, .25, 0))
            for sg in ((-1, 1) if k < 4 else (0,)): V.append(p + e * q * sg); N.append(n / np.linalg.norm(n)); A.append((t, h(i, 7)))
            p = p + (d * math.sin(b) + np.array((0, math.cos(b), 0))) * L / 4
        for k in range(3): o = j + k * 2; I += [(o, o + 1, o + 3), (o, o + 3, o + 2)]
        I.append((j + 6, j + 7, j + 8))
    return np.array(V), np.array(N), np.array(I), np.array(A)
def jet(f):
    """What stone drives out of the place it strikes: one flat wedge of dust along z, a point where it struck, wide and scalloped at its far end, which comes in five unequal lobes. It flies: its root is gone first and it falls into its lobes. Round puffs beside a body were wings, five separate fingers were antlers."""
    s = f / 7; go = ease(s * 1.9, 2.2); out = ss(.15, .95, s); thin = 1 - .62 * ss(.45, 1., s); F = Field((-.95, -.35, -.12), (.95, .62, 1.55), .018)
    for i, (yaw, up, L, r) in enumerate(((-.56, .16, .80, .125), (-.27, .27, 1.16, .165), (.02, .20, .96, .150), (.29, .25, 1.24, .170), (.57, .13, .72, .115))):
        d = np.array((math.sin(yaw) * math.cos(up), math.sin(up), math.cos(yaw) * math.cos(up))); a, b = L * .90 * out, L * (.46 + .62 * go)
        for k in range(9):
            q = (a + (b - a) * k / 8) / L; F.ball(d * L * q, r * (.14 + .92 * min(1., q)) * thin, .07 * (1 - .8 * ss(.4, 1., s)), (1.12, .50, 1.12))
        for k in range(4): F.ball(d * b + np.array((math.cos(k * 1.7 + i) * .85, .25 * math.sin(k * 2.3 + i), .30 * math.sin(k * 1.7 + i) + .15)) * r * thin, r * (.40 + .26 * h(i, k + 20)) * thin, .014, (1, .70, 1))
    F.d += noise(F, 8., 3 + s) * .010; return mesh(F, 620, .024, .16, lambda P, N, th: (F.crease, .5 + .5 * N[:, 1]), .00015)
if __name__ == '__main__': pack('dust', [fn(f) for fn in (blow, push, fall, sward, jet) for f in range(8)])
