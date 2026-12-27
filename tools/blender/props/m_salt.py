"""The salt works on the Long Flats: pans of beaten clay with the brine drying in them, heaps that wait to be carried off, and the rake. A pan is 5.6 square, its clay bank stands .22 over the mud; six of them share their banks at 6.4."""
from kit import *
CLAY, MUD, SALT, CRUST = [0xa8926e, 0x9d8763, 0xb39d79], 0x8b775a, 0xeeebe0, 0xd9dcd2
def bank(p, a, b, w=.52, h=.24, n=14, seed=0):
    """A bank of clay patted down by hand and trodden along the top: it wavers a little in height and width."""
    a, b = np.array(a, float), np.array(b, float); d = b - a; L = np.linalg.norm(d); d /= L; s = np.array([d[2], 0, -d[0]]); G = []; ph = p.r.random(4) * TAU
    for i in range(n + 1):
        t = i / n; k = 1 + .10 * math.sin(t * 9 + ph[0]) + .06 * math.sin(t * 23 + ph[1]); H = h * (1 + .10 * math.sin(t * 7 + ph[2]) + .05 * math.sin(t * 19 + ph[3])); c = a + d * L * t + s * .03 * math.sin(t * 11 + ph[1])
        G.append([c + s * w * k * u + np.array([0, H * v, 0]) for u, v in ((-1.3, -5.0), (-.62, -.3), (-.50, .12), (-.33, .72), (-.17, .97), (.02, 1.0), (.19, .95), (.34, .70), (.50, .12), (.62, -.3), (1.3, -5.0))])
    G = np.array(G); m = 11; V = G.reshape(-1, 3); F = []; C = []
    for i in range(n):
        for j in range(m - 1): q = i * m + j; F.append([q, q + 1, q + m + 1, q + m]); C.append(dim(CLAY[1 if j in (0, 1, 8, 9) else 0 if (i * 5 + j) % 7 else 2], 1.06 if j in (4, 5) else .92 if j in (1, 2, 7, 8) else .86 if j in (0, 9) else 1))
    V2 = V; cr = np.cross(V2[F[3][1]] - V2[F[3][0]], V2[F[3][3]] - V2[F[3][0]]); p.add(V2, F if cr[1] > 0 else [f[::-1] for f in F], C, 60)
def crust(p, R, y, col, seed, h=.02, n=26, r0=.55, big=.2):
    """A raft of salt with a broken edge, lying at y in a pan of half width R: from the sides inwards."""
    g = np.random.default_rng(seed)
    for s in range(4):
        p.push(0, 0, 0, 0, s * math.pi / 2); w = [r0 * (1 + .5 * math.sin(i * .9 + seed + s) + big * (g.random() - .5) * 2) for i in range(n + 1)]; top, foot, out = [], [], []
        for i in range(n + 1): x = lerp(-R, R, i / n); q = max(.05, w[i]) ; q = min(q, abs(abs(x) - R) + q * .6 + .06); top.append([x, y + h + .006 * g.random(), R - q]); foot.append([x, y - .01, R - q - .02]); out.append([x, y + h * 1.7, R + .05])
        V = out + top + foot; k = n + 1; F = []; C = []
        for i in range(n): F += [[i, i + k, i + k + 1, i + 1][::-1], [i + k, i + 2 * k, i + 2 * k + 1, i + k + 1][::-1]]; C += [dim(col, .97 + .06 * g.random()), dim(col, .82)]
        n0 = np.cross(np.subtract(V[F[0][1]], V[F[0][0]]), np.subtract(V[F[0][2]], V[F[0][0]])); p.add(V, F if n0[1] > 0 else [f[::-1] for f in F], C, 40); p.pop()
def sluice(p, x, z, ry):                                                    # a board between two pegs, lifted out to let the brine through
    p.push(x, 0, z, 0, ry); [p.beam([q * .24, -.1, 0], [q * .26, .40 + .03 * q, .01], .026, BOARDS[3], bev=.008) for q in (-1, 1)]; p.box(.46, .27, .026, BOARDS[2], 0, .04, 0, bev=.006); p.beam([-.09, .33, 0], [.10, .335, 0], .018, BOARDS[3]); p.pop()
def banks(p):
    e = 2.8
    for a, b in (((-e, 0, -e), (e, 0, -e)), ((e, 0, -e), (e, 0, e)), ((e, 0, e), (-e, 0, e)), ((-e, 0, e), (-e, 0, -e))): bank(p, a, b)
    for sx in (-1, 1):
        for sz in (-1, 1): p.push(sx * e, 0, sz * e); p.lathe([(.86, -1.22), (.62, -.6), (.47, -.10), (.40, .06), (.31, .19), (.18, .255), (0, .265)], 14, [CLAY[1], CLAY[1], CLAY[1], CLAY[0], CLAY[0], dim(CLAY[0], 1.05)], wob=.05); p.pop()    # where two banks meet it was patted round
def floor(p, y, col, R=2.62, n=8):
    V = [[lerp(-R, R, i / n), y, lerp(-R, R, j / n)] for j in range(n + 1) for i in range(n + 1)]; p.add(V, [[j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1] for j in range(n) for i in range(n)], col if isinstance(col, list) else [col] * n * n, 30)
@part('panBrine', seed=311, reach=.4, gutter=1, ao=.7)                       # still wet: the sky lies in it, and the first salt along the banks
def _(p):
    banks(p); g = p.r; floor(p, .085, [[0x86b0ad, 0x7ea9a8, 0x90b8b2][int(g.random() * 3) if g.random() < .3 else 0] for _ in range(64)]); crust(p, 2.52, .088, CRUST, 5, .012, 30, .34, .3); sluice(p, 2.8, .9, math.pi / 2)
    for i in range(16): a = i * 2.4; r = .4 + 1.7 * math.sqrt(g.random()); k = .10 + .22 * g.random(); m = 9; V = [[math.cos(a) * r, .097, math.sin(a) * r]] + [[math.cos(a) * r + math.cos(j / m * TAU) * k * (1 + p.j(.3)), .092, math.sin(a) * r + math.sin(j / m * TAU) * k * .7 * (1 + p.j(.3))] for j in range(m)]; p.add(V, [[0, 1 + (j + 1) % m, 1 + j] for j in range(m)], CRUST, 30)
@part('panDry', seed=312, reach=.35, gutter=1, ao=.75)                       # dry, and raked: long low windrows of salt, and small heaps where the rake was turned
def _(p):
    banks(p); g = p.r; floor(p, .07, [dim(0xc9c6b6, .94 + .10 * g.random()) for _ in range(64)]); crust(p, 2.52, .07, SALT, 9, .02, 30, .30, .3); sluice(p, -.7, 2.8, 0)
    for k in range(7):
        z = -1.95 + k * .56; n = 30; ph = g.random(3) * TAU; G = []; L = 2.05 if k < 5 else 1.2; x0 = 0 if k < 5 else -.85
        for i in range(n + 1): t = i / n; e = math.sin(math.pi * min(1, max(0, t * 1.02))) ** .35; q = (.13 + .03 * math.sin(t * 13 + ph[0]) + .02 * math.sin(t * 31 + ph[1])) * (e + .02); h = q * .62 * (1 + .16 * math.sin(t * 21 + ph[2])); x = x0 - L + 2 * L * t; c = z + .03 * math.sin(t * 6 + ph[1]); G.append([[x, .066, c - q], [x, .07 + h * .7, c - q * .5], [x, .07 + h, c + .01], [x, .07 + h * .62, c + q * .52], [x, .066, c + q]])
        V = np.array(G).reshape(-1, 3); F = []; C = []
        for i in range(n):
            for j in range(4): q = i * 5 + j; F.append([q, q + 1, q + 6, q + 5]); C.append(dim(SALT, (1.0, 1.02, .96, .90)[j]))
        p.add(V, F, C, 48)
    for x, z, k in ((1.15, .95, .42), (1.75, 1.55, .30), (.55, 1.7, .34)): heap(p, x, .06, z, k, 7)
def heap(p, x, y, z, r, seed, h=1.05, seg=22, col=SALT):
    """Salt thrown up with a shovel: steep, a little blunt, slumped on one side, its foot run out over the ground."""
    g = np.random.default_rng(seed); ph = g.random(6) * TAU; prof = ((1.22, 0), (1.06, .035), (.94, .14), (.80, .32), (.62, .56), (.42, .80), (.22, .96), (.08, 1.02)); V, F, C = [], [], []
    for k, (q, e) in enumerate(prof):
        for i in range(seg): a = i / seg * TAU; w = 1 + .06 * math.sin(a * 3 + ph[0] + e * 2) + .045 * math.sin(a * 7 + ph[1] - e * 6) + (.10 * math.sin(a * 5 + ph[2]) if k < 2 else 0) - .13 * max(0, math.cos(a - ph[3])) ** 4 * (1 if .2 < e < .9 else .3); V.append([x + math.sin(a) * q * r * w, y + e * r * h, z + math.cos(a) * q * r * w])
    V.append([x, y + 1.035 * r * h, z]); m = len(prof)
    for k in range(m - 1):
        for i in range(seg): a, b = k * seg + i, k * seg + (i + 1) % seg; F.append([a, b, b + seg, a + seg]); C.append(dim(col, (.90, .95, .99, 1.02, 1.02, 1.03, 1.04)[k] * (1 - .035 * (g.random() < .25))))
    for i in range(seg): F.append([(m - 1) * seg + i, (m - 1) * seg + (i + 1) % seg, m * seg]); C.append(dim(col, 1.03))
    p.add(V, F, C, 34)
@part('saltHeap', seed=313, ground=True, reach=.3, gutter=.9, ao=.6)
def _(p):
    heap(p, 0, 0, 0, .82, 3)
    for i in range(14): a = i * 2.4; r = .98 + .30 * p.r.random(); p.blob(.03 + .04 * p.r.random(), SALT, math.cos(a) * r, .015, math.sin(a) * r, .7, det=1, lump=.2)
@part('saltHat', seed=314, ground=True, reach=.3, gutter=.85, ao=.8)         # one that has to wait for the boat: a hat of rice straw keeps the rain off
def _(p):
    heap(p, 0, 0, 0, .80, 11); g = p.r
    for k, (r0, y0, r1, y1, n) in enumerate(((.84, .27, .52, .70, 58), (.66, .52, .28, .98, 46), (.42, .78, .05, 1.17, 30))):
        for i in range(n):
            a = (i + g.random() * .5) / n * TAU; w = .052 + .014 * g.random(); c = dim(STRAW, (1.04, .97, 1.08, .90, 1.0)[i % 5]); d = .02 * g.random() + .012 * (i % 2); e = .09 * g.random() ** 1.5
            P = []
            for t in (0, .5, 1): r = lerp(r1, r0 + e, t) + d + .03; y = lerp(y1, y0 - e, t) + d + .035 * math.sin(math.pi * t); P += [[math.sin(a - w * (.5 + t) / max(r, .12) * .55) * r, y, math.cos(a - w * (.5 + t) / max(r, .12) * .55) * r], [math.sin(a) * (r + .012), y + .014, math.cos(a) * (r + .012)], [math.sin(a + w * (.5 + t) / max(r, .12) * .55) * r, y, math.cos(a + w * (.5 + t) / max(r, .12) * .55) * r]]
            F = [[0, 3, 4, 1], [1, 4, 5, 2], [3, 6, 7, 4], [4, 7, 8, 5]]; p.add(P, F, [c, dim(c, 1.08), dim(c, .97), dim(c, 1.04)], 40)
    p.lathe([(.075, 1.12), (.095, 1.17), (.07, 1.22), (.05, 1.24), (.07, 1.33), (0, 1.36)], 10, [ROPE, ROPE, STRAW, STRAW, STRAW], wob=.1); p.tube([[math.sin(a) * .60, .585, math.cos(a) * .60] for a in np.linspace(0, TAU, 25)], .013, 5, ROPE, cap=False)
@part('saltRake', seed=315, ground=False, reach=.15, gutter=1)               # it lies on its board: a head as long as an arm, without teeth, and a pole
def _(p): p.beam([0, .05, -1.35], [0, .11, 1.0], .036, BOARDS[2], bev=.012); p.push(0, 0, 1.0); p.box(.86, .19, .035, BOARDS[1], 0, 0, 0, bev=.01, tx=.94); p.beam([-.26, .16, -.01], [0, .10, -.36], .022, DARK); p.beam([.26, .16, -.01], [0, .10, -.36], .022, DARK); p.pop()
