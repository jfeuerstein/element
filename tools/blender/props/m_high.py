"""What the wind people left on their mountain: the ledge half way up with the stone that says their rule, and the floor of the court under the harp. Each stands once, so it may be drawn out."""
from kit import *
from m_well import ring, wedge
PALE = [0xb9ae9d, 0xafa492, 0xc2b7a5, 0xa79c8b, 0xb5a997]; BED, SLATE, WARM = 0x6d6a55, 0x77828a, 0xb48c55
def line(p, P, w, y, col, L=.62, gone=.05):
    """A line of narrow stones let into the floor along the points P, worn, one here and there missing."""
    P = np.array(P, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; at = lambda s: np.array([np.interp(s, d, P[:, k]) for k in (0, 1)]); s = 0
    while s < d[-1] - .1:
        e = min(d[-1], s + L * (1 + p.j(.3)))
        if p.r.random() > gone:
            a, b = at(s + .012), at(e - .012); t = b - a; n = np.array([t[1], -t[0]]) / max(np.linalg.norm(t), 1e-6) * w / 2; g = p.j(.006)
            up = [a + n, b + n, b - n, a - n]; q = .012; m = (a + b) / 2; inn = [m + (v - m) * (1 - q / max(np.linalg.norm(v - m), .05)) for v in up]; V = [(x, y - .03, z) for x, z in up] + [(x, y + .010 + g, z) for x, z in up] + [(x, y + .018 + g, z) for x, z in inn]
            F = [[8, 9, 10, 11]] + [[i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i] for i in range(4)] + [[4 + i, 4 + (i + 1) % 4, 8 + (i + 1) % 4, 8 + i] for i in range(4)]; N = np.cross(np.subtract(V[9], V[8]), np.subtract(V[10], V[8])); p.add(V, F if N[1] > 0 else [f[::-1] for f in F], dim(col, 1 + p.j(.06)), 35)
        s = e
def standing(p, h, w, d, col, lean=0, sides=9, y0=-.2):
    """A stone set up on end: broad at the foot, its corners gone, a little out of true."""
    G = []; ks = [0, .10, .34, .60, .82, .93, 1]; ph = [p.j(1.5) for _ in range(4)]
    for k in ks:
        r = lerp(1, .74, k) * (1 if k < .9 else .86 if k < .97 else .52); G.append([])
        for i in range(sides * 2): a = i / (sides * 2) * TAU; c, s = math.cos(a), math.sin(a); q = (abs(c) ** 4.2 + abs(s) ** 4.2) ** (-1 / 4.2) * r * (1 + .03 * math.sin(a * 3 + ph[0] + k * 3) + .02 * math.sin(a * 5 + ph[1] - k * 5)); G[-1].append((c * q * w / 2 + lean * k * h, y0 + k * (h - y0) + (.05 * math.sin(a + ph[2]) if k > .9 else 0), s * q * d / 2))
    n = sides * 2; V = [v for g in G for v in g]; F = [[j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n] for j in range(len(ks) - 1) for i in range(n)] + [[(len(ks) - 1) * n + i for i in range(n)][::-1]]; C = [dim(col, .86 if f[0] < n else 1 + p.j(.03)) for f in F[:-1]] + [dim(col, 1.05)]; p.add(V, F, C, 42)
@part('doorstep', seed=91, reach=.5, gutter=.9, ao=.85)                     # 14.4 across, its top at .20; +x looks out over the edge. Rings of nine: nine is the wind people's number
def _(p):
    p.lathe([(4.0, -2.3), (5.2, -1.2), (6.3, -.5), (6.9, -.3), (6.9, .172), (.3, .172)], 40, [0x7d7364, 0x7d7364, 0x7d7364, 0x7d7364, BED], ang=30)
    p.push(0, 0, 0); G = []                                                 # the stone in the middle is hollow: everybody who came up has stood on it
    p.lathe([(1.12, -.02), (1.12, .175), (1.085, .20), (.86, .20), (.55, .176), (.22, .160), (0, .158)], 30, [0xa79c8b, 0xb9ae9d, 0xc2b7a5, 0xaea391, 0xa2977f, 0x9b9079], ang=50, wob=.012); p.pop()
    ring(p, 9, 1.15, 2.95, .02, .20, tilt=.004, turn=.12, col=PALE, bev=.022, seg=3); ring(p, 18, 2.98, 4.95, .02, .20, tilt=.005, turn=.3, col=PALE, bev=.022); ring(p, 27, 4.98, 5.28, .02, .205, col=[SLATE, 0x6f7a83, 0x808b91], uneven=.06, seg=2, bev=.014)
    ring(p, 24, 5.31, 7.2, -.22, .20, tilt=.004, turn=.1, col=PALE, bev=.045, seg=3, belly=.03, wob=.018)
    for r0, r1, y0, y1, n, t in ((4.6, 6.75, -.72, -.235, 22, .2), (3.9, 6.05, -1.24, -.735, 20, .05), (3.2, 5.2, -1.76, -1.255, 18, .3), (2.4, 4.3, -2.34, -1.775, 16, .1)): ring(p, n, r0, r1, y0, y1, turn=t, col=[0xa19685, 0x978c7b, 0xaba08e, 0x8d8372], bev=.05, seg=3, low=True, belly=.03, wob=.02)
    p.push(2.75, .19, -1.3, 0, 0)                                           # the rule: a stone taller than a man, three lines in its face. The face looks inward, to whoever has climbed
    p.push(0, 0, 0, 0, 0, -.035); standing(p, 2.55, .52, 1.30, 0xa99e8d)
    for k, (y, half, deep) in enumerate(((1.78, .36, 1), (1.45, .40, .62), (1.12, .35, 1))):                    # each line a run of cut signs, the middle one nearly rubbed away
        z = -half
        while z < half - .05:
            w = .07 + p.r.random() * .06; x = -.262 * lerp(1, .74, y / 2.55) - .001; kind = int(p.r.integers(4)); c = 0x4d463c if deep > .8 else 0x857a69; t = .016 if deep > .8 else .011; up = .075
            S_ = {0: [((0, up), (0, -up)), ((w * .5, up * .5), (w, -up))], 1: [((0, up * .8), (w, up * .8)), ((w * .5, up * .8), (w * .4, -up))], 2: [((0, -up), (w, -up * .8)), ((w * .2, up), (w * .8, 0)), ((w * .8, 0), (w * .2, -up * .8))], 3: [((0, up), (w, up * .3)), ((0, 0), (w, -up * .7))]}[kind]
            for (a, b), (e, f) in S_: d = np.array([e - a, f - b]); d /= np.linalg.norm(d); m = np.array([-d[1], d[0]]) * t; p.add([(x, y + b + m[1], z + a + m[0]), (x, y + f + m[1] * .4, z + e + m[0] * .4), (x, y + f - m[1] * .4, z + e - m[0] * .4), (x, y + b - m[1], z + a - m[0])], [[0, 1, 2, 3], [3, 2, 1, 0]], c, 20, keep=True)
            z += w + .055
    p.pop()
    p.box(.50, .10, 1.7, 0x978c7b, -.42, -.02, 0, bev=.03); p.pop()         # the step before it, worn by knees
    p.push(4.5, .19, 3.4)                                                  # the post one sees from the valley: eight sides, a neck of slate, and a cap of ochre glaze like a bud
    p.lathe([(.62, -.1), (.62, .16), (.56, .24), (.44, .27)], 8, [0x978c7b, 0xaba08e, 0xaba08e], ang=20); p.lathe([(.36, .26), (.30, 3.55), (.33, 3.62), (.42, 3.68), (.42, 3.84), (.34, 3.90)], 8, [0xb5a997, 0xaba08e, 0xaba08e, SLATE, SLATE], ang=25)
    p.lathe([(.24, 3.88), (.27, 3.96), (.36, 4.02), (.50, 4.18), (.545, 4.38), (.50, 4.58), (.36, 4.76), (.20, 4.90), (.09, 5.04), (.03, 5.16), (0, 5.18)], 20, [WARM, 0x9a7340, WARM, 0xc79a5c, 0xc79a5c, WARM, WARM, 0xc79a5c, 0x9a7340, 0x9a7340], ang=60); p.pop()
    p.push(5.2, .19, -4.1); p.lathe([(.52, -.1), (.55, .30), (.50, .42), (.42, .44), (.36, .36), (.20, .30), (0, .29)], 18, [0x978c7b, 0xaba08e, 0xb9ae9d, 0xa19685, 0x8d8372, 0x8d8372], ang=45, wob=.03)          # a bowl for what is carried up: pebbles, a shell, a clay whistle
    for x, y, z, r, c in ((.10, .36, .05, .075, 0x8b9094), (-.08, .35, .10, .06, 0xb0a48e), (-.05, .35, -.09, .07, 0x9c7a62), (.06, .43, -.02, .045, 0xd8cdb6), (.16, .35, -.11, .05, 0x77828a)): p.blob(r, c, x, y, z, sy=.7, sx=1.2, lump=.03, det=2)
    p.pop()
@part('court', seed=92, reach=.45, gutter=.9, ao=.8)                        # 26 across, its top at .08. The harp stands at z=-4 (y 0)
def _(p):
    TOP = .08; p.lathe([(12.5, -.42), (12.5, .052), (.3, .052)], 48, [0x7d7364, BED], ang=30)
    p.lathe([(.88, -.02), (.88, TOP - .02), (.86, TOP), (.30, TOP), (.25, TOP - .02), (.22, -.06), (0, -.06)], 30, [SLATE, SLATE, 0x808b91, 0x5d666e, 0x4a4f55, 0x33363a], ang=40)
    ring(p, 9, .91, 2.55, -.02, TOP, tilt=.004, turn=.2, col=PALE, bev=.02, seg=3); ring(p, 18, 2.58, 4.35, -.02, TOP, tilt=.004, turn=.05, col=PALE, bev=.02); ring(p, 45, 4.38, 4.66, -.02, TOP + .004, col=[SLATE, 0x6f7a83, 0x808b91], uneven=.06, seg=1, bev=.012)
    ring(p, 27, 4.69, 6.55, -.02, TOP, tilt=.004, turn=.1, col=PALE, bev=.02); ring(p, 27, 6.58, 8.45, -.02, TOP, tilt=.005, turn=.21, col=PALE, bev=.02); ring(p, 72, 8.48, 8.78, -.02, TOP + .004, col=[SLATE, 0x6f7a83, 0x808b91], uneven=.06, seg=1, bev=.012)
    ring(p, 36, 8.81, 10.75, -.02, TOP, tilt=.005, turn=.02, col=PALE, bev=.022); ring(p, 36, 10.78, 13.0, -.42, TOP, tilt=.004, turn=.1, col=PALE, bev=.05, seg=3, belly=.03, wob=.02)
    for i in range(10):                                                     # nine lines of slate turn out from the middle, one for each string. The tenth, of warm stone, goes straight to the road down
        a = -.5 + i / 10 * TAU
        if i: line(p, [(math.sin(a + .85 * (q / 11.6) ** .8) * (1.0 + q), math.cos(a + .85 * (q / 11.6) ** .8) * (1.0 + q)) for q in np.linspace(0, 11.6, 26)], .13, TOP, SLATE)
        else: line(p, [(math.sin(a) * r, math.cos(a) * r) for r in np.linspace(1.0, 12.9, 6)], .17, TOP, WARM, gone=0)
@part('windstone', seed=93, ground=True, reach=.3, gutter=1)                # stands round the court: knee-high, with a hole the wind goes through. The hole looks along z
def _(p):
    n, H, W = 20, .92, .36; D = .13; I, O = [], []
    for i in range(n): a = i / n * TAU; I.append((math.cos(a) * .115, .60 + math.sin(a) * .115)); c, s = math.cos(a), math.sin(a); q = (abs(c / W) ** 3.4 + abs(s / (.33 if s > 0 else .78)) ** 3.4) ** (-1 / 3.4); O.append((c * q * (1.12 if s < -.5 else 1), .60 + s * q))
    V = [(x, y, z * (1.25 if y < .2 else 1)) for z, k in ((D, .93), (D - .035, 1)) for x, y in [(x * k, .60 + (y - .60) * k) for x, y in O]]; V += [(x, y, -z) for x, y, z in V]; V += [(x * 1.18, .60 + (y - .60) * 1.18, D) for x, y in I] + [(x, y, D - .03) for x, y in I] + [(x, y, -D + .03) for x, y in I] + [(x * 1.18, .60 + (y - .60) * 1.18, -D) for x, y in I]
    F, C = [], []; q = lambda a, b, c, flip=False: [(F.append([a + i, b + i, b + (i + 1) % n, a + (i + 1) % n][::-1 if flip else 1]), C.append(c)) for i in range(n)]
    q(4 * n, 0, 0xb5a997); q(0, n, 0xc2b7a5); q(n, 3 * n, 0xaba08e); q(3 * n, 2 * n, 0xc2b7a5); q(2 * n, 7 * n, 0xaba08e); q(5 * n, 4 * n, 0x978c7b); q(6 * n, 5 * n, 0x6b6456); q(7 * n, 6 * n, 0x978c7b)
    p.add(V, F, C, 40)
