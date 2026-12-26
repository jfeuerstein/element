"""The things proofs are made of (docs/world/delta-stage1.md, B1): what the first survey built a hundred years ago out of stone, oak, rope and clay.
What a thing is for is told by its outline and its colour, everywhere alike (docs/world/proof-kit.md): grey stone that grows out of the ground stays; pale stone on four feet with a red belt can be moved; oak with arms that stand out turns; limewashed and roped floats; clay with green glaze inside carries water; shaggy and tied burns.
Whatever moves has its origin in its hinge, its axle or its middle; whatever stays has it on the ground."""
from kit import *
GREY = [0x98948c, 0x8d8a83, 0xa29e95, 0x93908a]; PALE, PALE2 = 0xbfb092, 0xb0a184; RED, RED2 = 0x7a3d31, 0x68352b; HOLE, DENT = 0x3a3531, 0x7c6f5b
OAK = [0xa67c50, 0x9a7047, 0xb0875a, 0x91683f]; CLAY, CLAY2 = 0xa6745c, 0x92644f; GLAZE, GLAZE2 = 0x7b938c, 0x6a837c; LIME, TAR = 0xdcd4c0, 0x3f3833; HEMP = 0xc0a676; SOOT = 0x37312e
T = lambda k=1.: ('T0', k)
T1 = lambda k=1.: ('T1', k)
# ------------------------------------------------------------------ tools of this file
def cut(p, R, col, ch=.04, ang=30, x=0, y=0, z=0, rx=0, ry=0, rz=0, foot=True, top=None, wob=0):
    """A squared stone (or timber) with its upright edges taken off. R: rows (width, depth, height[, how far that row wanders]) from the foot up; col: one colour, or one for each band between two rows."""
    V, F, C = [], [], []; n = len(R); J = [(p.j(wob), p.j(wob)) for _ in range(8)]                  # wob: no side quite flat
    for w, d, h, *j in R:
        a, b = w / 2, d / 2; c = min(ch, a * .6, b * .6)
        for (X, Z), (u, v) in zip(((a - c, b), (a, b - c), (a, -b + c), (a - c, -b), (-a + c, -b), (-a, -b + c), (-a, b - c), (-a + c, b)), J): V.append((X + u, h + (p.j(j[0]) if j else 0), Z + v))
    for k in range(n - 1):
        for i in range(8): F.append([k * 8 + i, k * 8 + (i + 1) % 8, k * 8 + 8 + (i + 1) % 8, k * 8 + 8 + i]); C.append(col[k] if isinstance(col, list) else col)
    F.append([(n - 1) * 8 + i for i in range(8)]); C.append(top if top is not None else C[-1])
    if foot: F.append([i for i in range(8)][::-1]); C.append(C[0])
    p.push(x, y, z, rx, ry, rz); p.add(V, F, C, ang); return p.pop()
def flat(p, pts, col): return p.add(pts, [list(range(len(pts)))], col, 30)     # a mark painted or cut on a side: one face, against the clock seen from outside
def strokes(p, n, w, h, col, x=0, y=0, z=0, gap=.035, rx=0, ry=0):              # n upright cuts side by side: how this survey writes a number
    p.push(x, y, z, rx, ry)
    for i in range(n): X = (i - (n - 1) / 2) * gap; s = p.j(.004); flat(p, [(X - w / 2, 0, 0), (X + w / 2, 0, 0), (X + w / 2 + s, h, 0), (X - w / 2 + s, h, 0)], col)
    return p.pop()
def run(p, Q, L, col, ends, ang=30, z=0):
    """A shape (x, y), against the clock seen from the front, drawn out along z from z to z + L. col: one colour for each side of it. ends: convex pieces of the shape, as lists of its corners, that close both ends."""
    n = len(Q); V = [(x, y, z) for x, y in Q] + [(x, y, z + L) for x, y in Q]; F = [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]; c = list(col) if isinstance(col, list) else [col] * n
    for e in ends: F.append([n + i for i in e]); F.append(e[::-1]); c += [dim(c[e[0]], .94)] * 2
    return p.add(V, F, c, ang)
def rope(p, P, r=.022, seg=5, col=HEMP, **k): return p.tube(P, r, seg, col, ang=80, **k)
def ring(p, R, r, col, x=0, y=0, z=0, rx=0, ry=0, rz=0, seg=12, sq=5):          # a ring lying flat, turned as asked
    V, F = [], []
    for i in range(seg):
        a = i / seg * TAU
        for k in range(sq): b = k / sq * TAU; q = R + math.cos(b) * r; V.append((math.sin(a) * q, math.sin(b) * r, math.cos(a) * q))
    for i in range(seg):
        for k in range(sq): F.append([i * sq + k, ((i + 1) % seg) * sq + k, ((i + 1) % seg) * sq + (k + 1) % sq, i * sq + (k + 1) % sq])
    p.push(x, y, z, rx, ry, rz); p.add(V, F, col, 80); return p.pop()
# ------------------------------------------------------------------ weights: pale stone, four feet so that a bar goes under, a belt of red. Origin in the middle
def weight(p, h):
    b = -h / 2; s = h / 1.0; m = .02
    for x in (-1, 1):
        for z in (-1, 1): cut(p, [(.22, .22, b), (.24, .24, b + .08)], PALE2, .03, x=x * .36, z=z * .36)
    lo, hi = -.085 * (1 if h > .7 else .72), .085 * (1 if h > .7 else .72)
    cut(p, [(.92, .92, b + .065), (1.0, 1.0, b + .115), (1.0, 1.0, lo, .022), (1.0, 1.0, hi, .022), (.99, .99, -b - .06), (.88, .88, -b, .008)], [PALE2, PALE, RED, PALE, dim(PALE, 1.08)], .06, 24, top=dim(PALE, 1.05), wob=.02)
    for q in range(4):                                                       # a hold for the hands on every side, and a slot in the top where the tongs go
        p.push(0, 0, 0, 0, q * math.pi / 2); y = hi + (-b - hi) * .42; w = .13; flat(p, [(-w, y - .025, .507), (w, y - .025, .507), (w - .02, y + .03, .507), (-w + .02, y + .03, .507)], DENT); p.pop()
    flat(p, [(-.035, -b + .008, .10), (.035, -b + .008, .10), (.035, -b + .008, -.10), (-.035, -b + .008, -.10)], HOLE)
@part('weight', seed=701, ground=True, reach=.3)                           # a metre each way: 4
def _(p): weight(p, 1.0)
@part('weightHalf', seed=702, ground=True, reach=.3)                       # half as high: 2
def _(p): weight(p, .5)
CUTS = 0x5e4a3f
def ball(p, n):
    """Thirty centimetres, drilled for a cord. The number is cut into it twice, as rings round the waist and as strokes round each end of the hole, so it can be counted from any side."""
    R = .15; Y = [(i - (n - 1) / 2) * .030 for i in range(n)]; g = .0075; A = []; H = [-.142, -.115, -.083, -.04, 0, .04, .083, .115, .142]
    for h in H:
        if all(abs(h - y) > .016 for y in Y): A.append((h, 0, 0))
    for y in Y: A += [(y - g, 0, 1), (y - g * .4, 1, 1), (y + g * .4, 1, 1), (y + g, 0, 0)]
    A.sort(); P = [(math.sqrt(R * R - h * h) - .011 * d, h) for h, d, _ in A]; C = [CUTS if A[i][2] else PALE for i in range(len(A) - 1)]
    p.lathe([(0, -.147), (.018, -.147)] + P + [(.018, .147), (0, .147)], 14, [HOLE, PALE2] + C + [dim(PALE, 1.05), HOLE], ang=50)
    for s in (1, -1):
        for i in range(n): a = i / n * TAU + .3; c, z = math.sin(a), math.cos(a); q = lambda r, w: (c * r + z * w, s * (math.sqrt(R * R - r * r) + .003), z * r - c * w); flat(p, [q(.042, -.007), q(.088, -.009), q(.088, .009), q(.042, .007)][::s], CUTS)
for i in range(1, 6): PARTS.append((f'ball{i}', (lambda n: lambda p: ball(p, n))(i), dict(seed=710 + i, reach=.06, gutter=1, ao=.7)))
# ------------------------------------------------------------------ the plate: a weighing floor of oak in a kerb of stone. Its arm lies down while nothing stands on it and points at the sky while something does
@part('plate', seed=721, reach=.12, gutter=1)                                # what sinks (8 cm). Origin in the middle of its top
def _(p):
    for i in range(6): p.box(.255, .06, 1.6 + p.j(.012), OAK[(i * 3 + 2) % 4], -.667 + i * .267, -.06, 0, bev=.012)
    for z in (-.55, .55): p.box(1.56, .09, .14, OAK[3], 0, -.15, z, bev=0)
    for q in range(4): p.push(0, .004, 0, 0, q * math.pi / 2); flat(p, [(-.525, 0, .525), (.525, 0, .525), (.475, 0, .475), (-.475, 0, .475)], RED2); p.pop()   # the footing of a weight, a metre square, in red
@part('plateBed', seed=722, ground=True, reach=.4)                           # stays: 2.3 m square, the plate lies at .20; the arm hangs at x 1.32, y .42
def _(p):
    for q in range(4):
        p.push(0, 0, 0, 0, q * math.pi / 2)
        for i, (a, b) in enumerate(((-1.15, -.30), (-.28, .78)) if q % 2 else ((-1.15, .05), (.07, .78))): cut(p, [(b - a, .33, -.12), (b - a, .33, .13), (b - a - .05, .28, .20)], GREY[(q + i) % 4], .03, x=(a + b) / 2, z=.985)
        p.pop()
    p.box(1.7, .05, 1.7, SOOT, 0, -.12, 0, bev=0)
    for z in (-.13, .13): cut(p, [(.34, .13, -.1), (.30, .12, .30), (.20, .11, .56)], GREY[2], .03, x=1.33, z=z)
@part('plateArm', seed=723, reach=.3, gutter=1)                              # its counterpoise. Origin in the pin; lying down it runs out along x, turn it up by a sixth of a round
def _(p):
    p.beam([-.42, 0, 0], [1.25, 0, 0], .085, OAK[1], .11); p.push(0, 0, -.2, math.pi / 2); p.cyl(.028, .028, .40, 7, IRON, bev=0); p.pop()
    p.push(1.32, 0, 0, 0, 0, -math.pi / 2); p.lathe([(0, -.16), (.13, -.16), (.18, -.10), (.185, -.03), (.185, .03), (.18, .10), (.13, .16), (0, .16)], 10, [PALE2, PALE, PALE, RED, PALE, PALE, PALE2], ang=40); p.pop()
    p.push(1.02, 0, 0, 0, 0, -math.pi / 2); p.lathe([(.075, -.05), (.088, -.03), (.088, .05), (.075, .07)], 7, HEMP, ang=80); p.pop()
# ------------------------------------------------------------------ basins: 2 or 3 m of water each way, 1.5 deep, lined with glazed clay. Floor at 0, rim at 1.5. In front a slot for a small gate (sill .90), on the right a lip (sill .95) with a tongue the water runs off; a staff with a mark every ten centimetres stands in the corner
def wall(p, W, open_=None):
    """One side of a basin, seen from outside, in courses. open_: half width and sill of a gap in it."""
    t = .25; x0, x1 = -W / 2 - t, W / 2; z = W / 2 + t / 2; ys = [(-.1, .42), (.42, .90), (.90, 1.32)]; n = 3 if W < 2.5 else 4
    def blocks(a, b, y0, y1, m, k, d=t, over=0, cols=GREY):
        c = [a] + [a + (b - a) * (i + p.j(.12) + (.18 if k % 2 else -.12)) / m for i in range(1, m)] + [b]
        for i in range(m): p.box(c[i + 1] - c[i] - .016, y1 - y0 - .014, d, cols[(i * 2 + k + int(p.r.random() * 2)) % 4], (c[i] + c[i + 1]) / 2, y0, z + over, bev=.022, wob=.2)
    for k, (y0, y1) in enumerate(ys):
        if open_ and y1 > open_[1] + .06: g = open_[0]; blocks(x0, -g, y0, y1, 1, k); blocks(g, x1, y0, y1, 1, k)
        else: blocks(x0, x1, y0, y1, n, k)
    for a, b, m in (((x0, -open_[0], 1), (open_[0], x1, 1)) if open_ else ((x0, x1, n - 1),)): blocks(a - (.04 if a == x0 else 0), b, 1.32, 1.5, m, 1, t + .08, 0, [dim(q, 1.12) for q in GREY])
    g, s = open_ or (0, 9); L = W / 2; q = z - t / 2 - .02                       # the lining
    for a, b, y in (((-L, -g, 1.36), (-g, g, s), (g, L, 1.36)) if open_ else ((-L, L, 1.36),)): flat(p, [(b, 0, q), (a, 0, q), (a, y + p.j(.03), q), (b, y + p.j(.03), q)], GLAZE); flat(p, [(a, y, q), (b, y, q), (b, y, q + .03), (a, y, q + .03)][::-1], CLAY) if y > 1.3 else None
def basin(p, W):
    L = W / 2
    for q in range(4): p.push(0, 0, 0, 0, q * math.pi / 2); wall(p, W, {0: (.66, .90), 1: (.42, .95)}.get(q)); p.pop()
    flat(p, [(-L, .02, L), (L, .02, L), (L, .02, -L), (-L, .02, -L)], GLAZE2)
    z = L + .125                                                              # the gate: a sill, and two posts of pale stone with a groove that stand out over the rim
    p.box(1.3, .10, .30, GREY[2], 0, .80, z, bev=.02)
    for s in (-1, 1): cut(p, [(.20, .34, .86), (.20, .34, 1.62), (.13, .26, 1.72)], dim(PALE, .97), .035, x=s * .565, z=z); flat(p, [(s * .462, .9, z + s * .045), (s * .462, .9, z - s * .045), (s * .462, 1.66, z - s * .045), (s * .462, 1.66, z + s * .045)], HOLE)
    x = L + .125                                                              # the lip: cheeks, and a tongue of clay that carries the water clear of the wall
    p.push(x, 0, 0, 0, math.pi / 2); [cut(p, [(.13, .32, .88), (.13, .32, 1.42), (.10, .26, 1.5)], dim(PALE, .97), .03, x=s * .365) for s in (-1, 1)]
    Q = [(-.31, .84), (.31, .84), (.31, 1.03), (.25, 1.03), (.22, .95), (-.22, .95), (-.25, 1.03), (-.31, 1.03)]; run(p, Q, .72, [CLAY2, CLAY, CLAY, GLAZE, GLAZE, GLAZE, CLAY, CLAY], [[0, 1, 4, 5], [1, 2, 3, 4], [5, 6, 7, 0]], z=-.15); p.pop()
    p.push(-L + .10, 0, -L + .10, 0, math.pi / 4); p.box(.10, 1.95, .05, LIME, 0, 0, 0, bev=0)                                # the staff
    for i in range(1, 19): w = .05 if i % 5 else .1; y = i * .1; flat(p, [(-.05, y - .012, .028), (-.05 + w, y - .012, .028), (-.05 + w, y + .012, .028), (-.05, y + .012, .028)], RED2 if i % 5 == 0 else TAR)
    p.pop()
@part('basin2', seed=731, ground=True, reach=.8, ao=.8)
def _(p): basin(p, 2.0)
@part('basin3', seed=732, ground=True, reach=.8, ao=.8)
def _(p): basin(p, 3.0)
@part('lipStone', seed=733, reach=.2, gutter=1)                              # lies loose in the lip and makes it .40 higher (stretch it for any other height). Origin in the middle of its foot
def _(p):
    cut(p, [(.56, .17, 0), (.59, .20, .03), (.59, .20, .13, .008), (.592, .202, .24, .008), (.59, .20, .37), (.54, .15, .40)], [PALE2, PALE, RED, PALE, PALE], .025, 24)
    for s in (0, math.pi): p.push(0, 0, 0, 0, s); flat(p, [(-.09, .28, .103), (.09, .28, .103), (.08, .33, .103), (-.08, .33, .103)], HOLE); p.pop()
# ------------------------------------------------------------------ pipe and runnel: fired clay. A pipe lies along z with its middle at 0, from 0 to 2 m; the next goes in where it ends
@part('pipe', seed=741, reach=.3, gutter=1)
def _(p):
    q = [(0, .10), (.14, .10), (.14, 0), (.185, 0)]; c = [HOLE, HOLE, CLAY2]
    for i in range(4): y = i * .5; k = [1, .93, 1.05, .96][i]; q += [(.198, y + .37), (.238, y + .39), (.244, y + .485)] + ([(.19, y + .5)] if i < 3 else []); c += [dim(CLAY, k), dim(CLAY2, k), dim(CLAY, k * 1.04)] + ([CLAY2] if i < 3 else [])     # pots, each stuck into the neck of the next
    p.push(0, 0, 0, math.pi / 2); p.lathe(q + [(.225, 2.0), (.165, 2.0), (.16, 1.9), (0, 1.9)], 11, c + [CLAY2, CLAY2, HOLE, HOLE], ang=40); p.pop()
    [cut(p, [(.70, .30, -.42), (.66, .28, -.13), (.54, .22, -.04)], GREY[k], .04, z=z, wob=.02) for k, z in enumerate((.45, 1.45))]
@part('pipeEnd', seed=742, reach=.35, gutter=1)                               # a mouth in a block of stone, 85 cm wide. A pipe ends at its back, z = 0
def _(p):
    cut(p, [(1.0, .54, -.50), (1.0, .54, -.30), (.86, .50, -.26), (.84, .50, .22), (.62, .40, .42)], [GREY[1], GREY[0], GREY[2], GREY[0]], .05, z=.25, wob=.02)
    p.push(0, 0, .5, math.pi / 2); p.lathe([(.19, -.02), (.31, 0), (.33, .05), (.30, .11), (.235, .13), (.20, .11), (.18, .02), (0, .02)], 14, [CLAY2, CLAY2, CLAY, CLAY, CLAY, GLAZE, HOLE], ang=50); p.pop()
def runnel(p, L):
    """Sixty across, for water and for balls: a gutter of glazed clay in yokes of oak. Origin where the water comes in, on the floor of the gutter; it runs along z."""
    n = 6; r = .215; A = [(-math.cos(i / n * math.pi) * r, -math.sin(i / n * math.pi) * .17 + .17) for i in range(n + 1)]; Q = [(-.25, .22), (-.23, -.05), (.23, -.05), (.25, .22), (r, .22)] + A[::-1][1:-1] + [(-r, .22)]; m = len(Q); half = lambda a, b: list(range(a, b))
    c = [CLAY, CLAY2, CLAY, CLAY] + [GLAZE, GLAZE, GLAZE2, GLAZE2, GLAZE, GLAZE] + [CLAY]; [run(p, Q, L / k - .012, [dim(q, [1, .94, 1.05, .97][i]) for q in c], [[0, 1, m - 2, m - 1], [1, 2, 7], [1, 7, 8], [1, 8, 9], [2, 3, 4, 5], [2, 5, 6], [2, 6, 7]], ang=50, z=i * L / k) for k in (2 if L < 3 else 4,) for i in range(k)]
    for z in ([.28, L - .28] if L < 3 else [.28, L / 2, L - .28]):
        p.box(.74, .10, .15, OAK[1], 0, -.15, z, bev=.015)
        for s in (-1, 1): p.box(.075, .42, .11, OAK[int(z * 3) % 3], s * .285, -.10, z, bev=.014)
@part('runnel2', seed=743, reach=.3, gutter=1)
def _(p): runnel(p, 2.0)
@part('runnel4', seed=744, reach=.3, gutter=1)
def _(p): runnel(p, 4.0)
@part('trough', seed=745, ground=True, reach=.3)                             # where five balls come to rest side by side: they come in from the right and roll to the left, 34 cm from one to the next (x = -.68 to .68, y .39). Under each place its number is cut
def _(p):
    n = 6; r = .175; A = [(-math.cos(i / n * 2.5) * r, .24 + (1 - math.sin(i / n * 2.5)) * .15) for i in range(n + 1)]                              # the front is low, so that one sees them lie
    Q = [(-.30, .54), (-.33, -.1), (.33, -.1), (.29, .27), (A[-1][0] + .03, .30)] + A[::-1][1:-1] + [(-r, .39), (-r, .54)]; m = len(Q); p.push(.97, 0, 0, 0, -math.pi / 2)
    run(p, Q, 1.95, [GREY[0], GREY[1], GREY[0], GREY[2]] + [GREY[3]] * 3 + [GREY[1]] * 3 + [GREY[3], GREY[2]], [[0, 1, m - 3, m - 2, m - 1], [1, 2, 7], [1, 7, 8], [1, 8, 9], [2, 3, 4, 5], [2, 5, 6], [2, 6, 7]], ang=50); p.pop()
    cut(p, [(.24, .74, -.1), (.22, .68, .50), (.16, .60, .58)], GREY[2], .04, x=-.98); cut(p, [(.20, .74, -.1), (.18, .68, .18), (.14, .62, .22)], GREY[2], .04, x=.96)
    for i in range(5): strokes(p, i + 1, .022, .13, HOLE, -.68 + i * .34, .08, .3155, .042, -.108)
@part('stake', seed=746, ground=True, reach=.2)                              # an oak stake with a short arm to hang a ball from (the cord is drawn where it is used: from .30, 1.02, 0)
def _(p):
    p.beam([0, -.15, 0], [.02, 1.22, 0], .075, OAK[3]); p.beam([-.06, .98, 0], [.33, 1.06, 0], .05, OAK[1]); p.beam([.02, .72, 0], [.21, 1.02, 0], .035, OAK[1]); p.lathe([(.05, 0), (.06, .012), (.06, .06), (.05, .07)], 7, HEMP, .015, .96, 0, ang=80)
# ------------------------------------------------------------------ what turns: oak, with arms that stand out past the round of it
def hoop(p, n, r0, r1, t, col, z=0, a0=0):                                    # a rim of n straight pieces, square in section, in the plane of x and y
    V, F, C = [], [], []
    for i in range(n): a = a0 + i / n * TAU; V += [(math.sin(a) * r, math.cos(a) * r, z + q) for r, q in ((r1, t / 2), (r1, -t / 2), (r0, -t / 2), (r0, t / 2))]
    for i in range(n):
        for k in range(4): F.append([((i + 1) % n) * 4 + k, i * 4 + k, i * 4 + (k + 1) % 4, ((i + 1) % n) * 4 + (k + 1) % 4][::-1]); C.append(dim(col, 1 if i % 2 else .92))
    return p.add(V, F, C, 25)
def coil(p, r, x0, x1, n, seg, col, **k):                                    # rope wound on a barrel that stands along y
    q = []; w = (x1 - x0) / n
    for i in range(n): q += [(r - w * .10, x0 + i * w), (r + w * .34, x0 + (i + .5) * w)]
    p.lathe([(r - w * .5, x0)] + q + [(r - w * .10, x1), (r - w * .5, x1)], seg, [dim(col, .8)] + [dim(col, .92 if i % 2 else 1.04) for i in range(2 * n)] + [dim(col, .8)], ang=50, **k)
@part('winch', seed=751, ground=True, reach=.4)                              # stays: a stone with a pan in it, and the tongue that keeps the head from running back
def _(p):
    cut(p, [(1.34, 1.34, -.12), (1.34, 1.34, .10), (1.22, 1.22, .15), (1.16, 1.16, .26), (1.04, 1.04, .30)], [GREY[1], GREY[2], GREY[0], GREY[2]], .24, 30, wob=.03); p.lathe([(.36, .29), (.36, .335), (.30, .345), (.27, .30), (0, .30)], 12, [IRON, IRON, SOOT, SOOT], ang=40)
    p.beam([.50, .34, .28], [.22, .40, .20], .07, OAK[3], .06); cut(p, [(.16, .16, .28), (.13, .13, .46)], OAK[3], .02, x=.50, z=.28)
@part('winchHead', seed=752, reach=.3, gutter=1)                             # turns about its middle; it stands in the same place as the stone. 1.1 high, the bars reach 1.35 out, the rope leaves it at .55
def _(p):
    p.lathe([(0, .30), (.25, .30), (.27, .34), (.27, .40), (.205, .44), (.19, .68), (.24, .76), (.24, .80), (0, .80)], 10, [IRON, IRON, OAK[3], OAK[3], OAK[1], OAK[1], OAK[3], OAK[3]], ang=35)
    for i in range(5): a = i / 5 * TAU; p.push(math.sin(a) * .205, .43, math.cos(a) * .205, 0, a); p.box(.075, .30, .05, OAK[2], 0, 0, 0, bev=.012); p.pop()
    coil(p, .245, .46, .66, 4, 12, HEMP); cut(p, [(.46, .46, .79), (.50, .50, .82), (.50, .50, 1.02), (.42, .42, 1.10)], [OAK[3], OAK[1], OAK[2]], .13, 30)
    for i, h in enumerate((.965, .875)):
        p.push(0, h, 0, 0, i * math.pi / 2); p.tube([[-1.35, 0, 0], [-1.05, 0, 0], [-.22, 0, 0], [.22, 0, 0], [1.05, 0, 0], [1.35, 0, 0]], [.030, .042, .055, .055, .042, .030], 7, OAK[0]); 
        for s in (-1, 1): p.push(s * 1.17, 0, 0, 0, 0, math.pi / 2); p.lathe([(.034, -.13), (.047, -.11), (.047, .11), (.034, .13)], 7, HEMP, ang=60); p.pop()
        p.pop()
@part('wheel', seed=753, reach=.6, gutter=1)                                 # three metres across, for a stream or for the wind. Turns about its axle, which lies along z; a rope is wound on it at the front (z .85)
def _(p):
    n = 8
    for z in (-.27, .27): hoop(p, n, .98, 1.14, .09, OAK[1], z, TAU / 16); [p.push(0, 0, z + (.0 if i % 2 else .004), 0, 0, i / 4 * math.pi + TAU / 16) and p.box(2.36, .12, .075, OAK[i % 4], 0, -.06, 0, bev=.012) and p.pop() for i in range(4)]
    for i in range(n):
        p.push(0, 0, 0, 0, 0, i / n * TAU + TAU / 16); p.push(0, 1.10, 0, 0, 0, -.20); p.box(.045, .42, .82, OAK[(i * 3) % 4], 0, 0, 0, bev=.012); p.box(.26, .035, .66, OAK[3], .12, .0, 0, bev=0); [p.slab([(.0, .0), (.25, .0), (.0, .36)], .03, OAK[(i + 2) % 4], .0, .0, z, bev=0) for z in (-.35, .35)]; p.pop(); p.pop()
    p.push(0, 0, 0, math.pi / 2); p.lathe([(0, -.95), (.06, -.95), (.065, -.62), (.11, -.60), (.12, -.36), (.23, -.35), (.25, -.30), (.25, .30), (.23, .35), (.12, .36), (.12, 1.06), (.065, 1.07), (.06, 1.30), (0, 1.30)], 8, [IRON, IRON, OAK[3], OAK[3], OAK[3], OAK[1], OAK[1], OAK[1], OAK[3], OAK[3], OAK[3], IRON, IRON], ang=35); coil(p, .15, .68, 1.02, 6, 10, HEMP); p.pop()
@part('wheelStand', seed=754, ground=True, reach=.5)                         # stays: carries the axle 1.70 over the ground, at z -.78 and 1.18
def _(p):
    for z in (-.78, 1.18):
        for s in (-1, 1): p.beam([s * .95, .10, z], [s * .07, 1.84, z], .15, OAK[3 if s > 0 else 1], .13); cut(p, [(.5, .44, -.14), (.46, .40, .10), (.36, .32, .16)], GREY[(s + 1) // 2 + 1], .06, x=s * .97, z=z, wob=.03)
        p.beam([-.72, .62, z], [.72, .62, z], .10, OAK[0], .11); p.box(.34, .20, .19, OAK[2], 0, 1.60, z, bev=.02); p.push(0, 1.70, z, math.pi / 2); p.cyl(.085, .085, .21, 8, IRON, 0, -.105, 0, bev=0); p.pop()
    for s in (-1, 1): p.beam([s * .84, .30, -.78], [s * .84, .30, 1.18], .09, OAK[2])
@part('drum', seed=755, fine=1, reach=.35, gutter=1)                                 # a reel: thin line on the left, thick rope on the right, tied to each other over the middle board. Turns about its axle, which lies along x
def _(p):
    p.push(0, 0, 0, 0, 0, -math.pi / 2)                                       # now y runs along the axle
    p.lathe([(0, -.86), (.05, -.86), (.05, -.62), (.12, -.62), (.12, .62), (.05, .62), (.05, .86), (0, .86)], 8, [IRON, IRON, OAK[3], OAK[3], OAK[3], IRON, IRON], ang=35)
    for y, r, c in ((-.60, .52, OAK[1]), (-.06, .47, OAK[2]), (.60, .56, OAK[0])): p.cyl(r, r, .06, 10, c, 0, y - .03, 0, bev=.014, ang=30)
    coil(p, .37, -.565, -.095, 9, 12, 0xd6c7a4); coil(p, .39, -.025, .565, 5, 12, HEMP)
    for y, r in ((-.60, .52), (.60, .56)):
        for i in range(5): a = i / 5 * TAU; p.push(0, y, 0, 0, a); p.box(.055, .055, .30, OAK[3], 0, -.0275, r + .03, bev=.012); p.pop()
    p.pop(); p.tube([[-.18, .37, .10], [-.12, .47, .07], [-.05, .52, .03], [.03, .49, -.01], [.10, .43, -.04]], [.012, .018, .05, .05, .05], 6, HEMP, lump=.12)
@part('drumStand', seed=756, ground=True, reach=.4)                          # stays: two cheeks on runners, the axle .78 up; at the left a pole for the streamer, whose top is at -.80, 2.60, 0
def _(p):
    for s in (-1, 1):
        x = s * .76; p.beam([x, .07, -.72], [x, .07, .72], .14, OAK[3]); cut(p, [(.09, .46, .12), (.09, .24, .72), (.09, .20, .92)], OAK[1 if s > 0 else 0], .02, x=x)
        for z in (-1, 1): p.beam([x, .16, z * .60], [x, .62, z * .12], .07, OAK[2])
    for z in (-.5, .5): p.beam([-.76, .10, z], [.76, .10, z], .09, OAK[2])
    p.tube([[-.84, .05, .0], [-.83, 1.3, 0], [-.80, 2.62, 0]], [.034, .03, .02], 6, OAK[3]); p.blob(.045, OAK[2], -.80, 2.63, 0, lump=0); p.lathe([(.04, 0), (.05, .01), (.05, .06), (.04, .07)], 7, HEMP, -.84, .80, 0, ang=80)
@part('ropeEnd', seed=757, reach=.15, gutter=1)                              # the end of the thick rope: an eye, bound off, with an oak pin through its neck. Origin in the middle of the eye; the rope comes from -x
def _(p):
    a = [i / 12 * TAU for i in range(13)]; p.tube([[-.98, 0, .02], [-.72, .01, 0], [-.46, 0, .0]] + [[-.16 * math.cos(t) - .02 * (1 + math.cos(t)) * 2, .006 * math.sin(t), -.15 * math.sin(t)] for t in a[1:-1]] + [[-.34, .035, .01], [-.60, .045, .03]], [.048] * 3 + [.045] * 11 + [.04, .012], 7, HEMP)
    for x in (-.30, -.52): p.push(x, .012, 0, 0, 0, math.pi / 2); p.lathe([(.062, -.05), (.08, -.035), (.08, .035), (.062, .05)], 8, 0xd6c7a4, ang=60); p.pop()
    p.push(-.40, .02, 0, 0, 1.2); p.tube([[0, 0, -.22], [0, 0, -.19], [0, 0, .16], [0, 0, .20]], [.018, .032, .026, .012], 6, OAK[2]); p.pop()
@part('anchorRing', seed=758, ground=True, reach=.3)                         # where a rope is made fast: grey, so it stays, and an iron ring that stands up open against the sky. The rope goes through it along z, .62 up
def _(p):
    cut(p, [(1.02, .80, -.25), (1.02, .80, .06), (.92, .70, .10), (.84, .62, .34), (.60, .44, .43)], [GREY[1], GREY[2], GREY[0], GREY[2]], .10, 28, wob=.035); cut(p, [(.26, .20, .40), (.24, .18, .47), (.16, .13, .50)], IRON, .04)
    ring(p, .185, .034, IRON, 0, .64, 0, math.pi / 2, 0, 0, 14, 6)
    for z in (-1, 1): flat(p, [(-.06, .435, z * .215), (.06, .435, z * .215), (.07, .345, z * .318), (-.07, .345, z * .318)][::1 if z < 0 else -1], DENT)                 # the rope has worn the edge
# ------------------------------------------------------------------ sails, floats, fire, the bag
CANVAS = [0x9e8560, 0x8f7653, 0xa88f69]                                    # sails are steeped in bark: tawny, like all that burns (a paler solid is drawn as stained plaster)
@part('sailSet', seed=761, reach=.6, gutter=1, ao=.7)                         # six wide, four high, three poles, stays before and behind. The wind blows into it from the front. Origin on the ground under the middle pole
def _(p):
    nx, ny = 12, 5; G = []
    for r in range(ny + 1):
        v = r / ny; row = []
        for c in range(nx + 1): u = c / nx * 6; t = (u % 3) / 3; b = math.sin(t * math.pi); top = 4.0 - .34 * b; low = .22 + .20 * b; row.append([u - 3, lerp(low, top, v), -.34 * b * math.sin((.12 + .80 * v) * math.pi) - .04])
        G.append(row)
    p.sheet(G, [dim(CANVAS[(c // 2 * 2) % 3], [.93, 1, 1.03, 1, .97][r]) if not (r == 0) else dim(CANVAS[1], .76) for r in range(ny) for c in range(nx)], ang=50)
    for x in (-3, 0, 3):
        p.tube([[x, -.25, 0], [x, 2.2, 0], [x, 4.30, .02]], [.062, .055, .04], 7, OAK[3 if x else 1])
        for y in (.45, 1.3, 2.2, 3.1, 3.92): p.lathe([(.058, 0), (.078, .015), (.078, .05), (.058, .065)], 6, HEMP, x, y, -.015, ang=80)
        for s in (-1, 1):
            if x == 0 and s < 0: continue
            X = x * 1.22; q = np.array([X, .06, s * 1.7]); rope(p, [[x, 4.0, 0], q], .014, 3, cap=False); p.tube([[X - .0, .22, s * 1.62], [X, -.16, s * 1.80]], [.035, .012], 5, OAK[2])
@part('sailFurled', seed=762, reach=.25, gutter=1)                           # the same rolled round its poles, four and a half metres long. Origin in the middle
def _(p):
    X = [-1.98, -1.90, -1.35, -1.25, -.45, -.35, .45, .55, 1.35, 1.45, 1.86, 1.95]; R = [.06, .15, .175, .12, .185, .125, .185, .125, .175, .12, .15, .07]; p.tube([[x, .012 * math.sin(x * 3), .01 * math.cos(x * 4)] for x in X], R, 9, [dim(CANVAS[(k // 3) % 3], [.80, 1, 1.06][k % 3]) for i in range(11) for k in range(9)] + [CANVAS[1]] * 2, lump=.07, ang=50)
    for x in (-1.25, -.35, .55, 1.45): p.push(x, 0, 0, 0, 0, math.pi / 2); p.lathe([(.11, -.05), (.158, -.03), (.158, .03), (.11, .05)], 9, 0xd6c7a4, ang=60); p.pop()
    for y, z, a, b in ((.04, .03, -2.2, 2.12), (-.045, .02, -2.1, 2.22), (.0, -.05, -2.16, 2.16)): [p.tube([[a if s < 0 else 1.9, y, z], [-1.9 if s < 0 else b, y, z]], .045, 6, OAK[3]) for s in (-1, 1)]
def tub(p, prof, seg, colf, ang=24):                                          # staves: a lathe whose every face may have a colour of its own
    V, F, C = [], [], []; n = len(prof)
    for r, h in prof: V += [(math.sin((i + .5) / seg * TAU) * r, h, math.cos((i + .5) / seg * TAU) * r) for i in range(seg)]
    for k in range(n - 1):
        for i in range(seg): a, b, c, d = k * seg + i, k * seg + (i + 1) % seg, (k + 1) * seg + (i + 1) % seg, (k + 1) * seg + i; F.append([a, c, d] if prof[k][0] < 1e-6 else [a, b, c] if prof[k + 1][0] < 1e-6 else [a, b, c, d]); C.append(colf(k, i))
    return p.add(V, F, C, ang)
@part('cask', seed=763, reach=.2, gutter=1)                                  # floats: limewashed, tarred at both ends, in a harness of rope with four eyes. Lies along x, eighty across, one metre long; origin in the middle
def _(p):
    R = lambda h: .40 - .30 * abs(h) ** 2.2; k = [1, .95, 1.03, .97, .92, 1.0]; p.push(0, 0, 0, 0, 0, -math.pi / 2)
    H = [-.49, -.35, -.18, 0, .18, .35, .49]; pr = [(0, -.45), (.30, -.45), (.31, -.49)] + [(R(h), h) for h in H] + [(.31, .49), (.30, .45), (0, .45)]
    tub(p, pr, 13, lambda j, i: TAR if j in (0, 1, 2, 3, 8, 9, 10, 11) else dim(LIME, k[(i * 5) % 6]))
    for h, w, c in ((-.40, .05, OAK[3]), (.40, .05, OAK[3])): p.lathe([(R(h - w / 2), h - w / 2), (R(h) + .016, h - w / 2 + .008), (R(h) + .016, h + w / 2 - .008), (R(h + w / 2), h + w / 2)], 13, c, ang=40)
    for h in (-.24, .24): p.lathe([(R(h) - .01, h - .035), (R(h) + .038, h - .016), (R(h) + .038, h + .016), (R(h) - .01, h + .035)], 13, HEMP, ang=80)
    p.pop()
    for x in (-.24, .24):
        for s in (-1, 1): a = s * .62; ring(p, .085, .022, HEMP, x, math.cos(a) * (R(.24) + .10), math.sin(a) * (R(.24) + .10), a - 0, 0, math.pi / 2, 8, 4)
    for s in (-1, 1): a = s * .62; y, z = math.cos(a) * (R(.1) + .03), math.sin(a) * (R(.1) + .03); rope(p, [[-.24, y, z], [0, y + .012, z + s * .008], [.24, y, z]], .02, 4, cap=False)
@part('fireBowl', seed=764, ground=True, reach=.35)                          # a bowl for fire: soot black, thick, on three stones, its rim cut for the draught. 1.2 across, the brushwood lies at .52
def _(p):
    n = 18; D = [0x5b504a, 0x4d443f, 0x433b37, SOOT]; g = lambda a, r, h: -.09 * (max(0, math.cos(a * 3)) ** 4) if h > .66 else 0
    p.lathe([(0, .26), (.22, .26), (.40, .34), (.54, .50), (.60, .70), (.60, .76), (.53, .76), (.51, .66), (.40, .52), (0, .48)], n, [D[0], D[0], D[1], D[2], D[1], D[0], SOOT, SOOT, 0x2b2624], ang=45, bend=g)
    for i in range(3): a = i / 3 * TAU; p.push(math.sin(a) * .40, 0, math.cos(a) * .40, 0, a); cut(p, [(.30, .34, -.08), (.28, .32, .20), (.20, .24, .38)], GREY[i], .05, wob=.03); p.pop()
    for i in range(7): a = i * 2.4; q = .10 + .035 * i; p.push(math.sin(a) * q, .50, math.cos(a) * q, p.j(.4), a * 1.7, p.j(.4)); p.box(.13, .06, .07, [0x2b2624, 0x4a4542][i % 2], 0, -.01, 0, bev=0); p.pop()
@part('brushwood', seed=765, reach=.14, gutter=1)                            # burns: sticks and twigs, all ends loose, bound twice. Lies along x, 1.1 long; origin in the middle. Carried burning it is a torch
def _(p):
    B = [0xb0905f, 0x9c7a4e, 0xbd9f6d, 0x8f7048, 0xc4a777]; p.tube([[-.40, 0, 0], [-.18, 0, 0], [.18, 0, 0], [.40, 0, 0]], [.10, .115, .115, .10], 7, dim(B[3], .7))
    for i in range(24):
        a = i * 2.4; q = .055 + .085 * ((i % 4) / 3); y, z = math.cos(a) * q, math.sin(a) * q; L0, L1 = -.44 - .12 * p.r.random(), .44 + .16 * p.r.random(); k = 1.45 + .75 * p.r.random(); w = .017 + .008 * p.r.random(); p.tube([[L0, y * 1.25 + p.j(.03), z * 1.25 + p.j(.03)], [0, y * .92, z * .92], [L1, y * k + p.j(.04), z * k + p.j(.04)]], [w, w, w * .4], 4, B[i % 5], ang=50)
        if i % 2: x = L1 * .72; p.tube([[x, y * (k * .8), z * (k * .8)], [x + .20, y * k * 1.6 + p.j(.07), z * k * 1.6 + p.j(.07)]], [.011, .004], 3, B[(i + 2) % 5])
    for x in (-.17, .17): p.push(x, 0, 0, 0, 0, math.pi / 2); p.lathe([(.12, -.035), (.158, -.022), (.158, .022), (.12, .035)], 10, HEMP, ang=60); p.pop(); 
    p.tube([[.17, .15, .02], [.20, .20, .05], [.27, .18, .09]], [.014, .013, .008], 4, HEMP)
@part('bagFull', seed=766, reach=1.2, gutter=1, ao=.6)                       # the bag, warm: a gourd of two bellies sewn from old sails (T0, patched with T1), a cord round its waist and eight down its sides, a knot on top, a hoop of willow at the mouth. Four across, five high. Origin in the mouth, where the line is tied
def _(p):
    pr = [(.56, 0), (.58, .16), (.92, .46), (1.16, .92), (1.12, 1.36), (.86, 1.66), (.84, 1.76), (1.36, 2.10), (1.84, 2.70), (2.0, 3.35), (1.84, 4.0), (1.36, 4.52), (.70, 4.74), (.14, 4.66)]; n = 24; V, F, C = [], [], []; lob = lambda r, h, i: r * (1 if i % 3 else 1 - .115 * math.sin(min(1, h / 4.8) * math.pi) - .02)
    for r, h in pr: V += [(math.sin(i / n * TAU) * lob(r, h, i), h + (0 if i % 3 else -.05 * (h > 4)), math.cos(i / n * TAU) * lob(r, h, i)) for i in range(n)]
    for k in range(len(pr) - 1):
        for i in range(n): F.append([k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i]); g = i // 3; t = (k + (g * 3) % 4) // 3; q = [1, .93, 1.05, .97][(g * 3 + t * 5) % 4]; C.append(dim(CANVAS[1], .8) if k == 0 else (T1 if (g * 5 + t * 3) % 7 == 1 else T)(q))
    p.add(V, F, C, 50); p.add(V, [f[::-1] for f in F[:n * 3]], dim(CANVAS[1], .62), 50)                                        # and its inside, as far as one looks up into it
    for i in range(8): a = i / 8 * TAU; rope(p, [[math.sin(a) * (lob(r, h, 0) + .008), h - .05 * (h > 4), math.cos(a) * (lob(r, h, 0) + .008)] for r, h in [pr[i] for i in (0, 2, 3, 5, 6, 8, 9, 10, 11, 13)]], .022, 3, cap=False)
    ring(p, .57, .035, OAK[2], 0, .0, 0, seg=14, sq=5); ring(p, .86, .035, HEMP, 0, 1.71, 0, seg=16, sq=4); p.lathe([(0, 4.60), (.20, 4.60), (.20, 4.70), (.12, 4.76), (.10, 4.82), (.20, 4.94), (.24, 5.06), (.10, 5.04), (0, 4.94)], 9, [HEMP, HEMP, HEMP, HEMP, T(.9), T(.95), T(), T(.7)], ang=60, bend=lambda a, r, h: .05 * math.sin(a * 3) if r > .19 and h > 4.9 else 0)
    for i in range(4): a = i / 4 * TAU + .39; rope(p, [[math.sin(a) * .57, 0, math.cos(a) * .57], [0, -.80, 0]], .013, 3, cap=False)
    p.lathe([(0, -.92), (.05, -.90), (.06, -.84), (.03, -.76), (0, -.75)], 7, OAK[1], ang=60)
@part('bagFolded', seed=767, ground=True, reach=.2)                          # cold: folded in four, tied crosswise, its hoop on top
def _(p):
    for i, (w, d, h, y) in enumerate(((1.16, .92, .13, 0), (1.10, .90, .12, .115), (1.02, .84, .12, .225), (.92, .74, .10, .335))): cut(p, [(w * .94, d * .94, y), (w, d, y + h * .3, .012), (w, d, y + h * .75, .012), (w * .90, d * .88, y + h, .01)], [(T1 if i == 2 else T)(.8), (T1 if i == 2 else T)([1, .93, 1, 1.05][i]), (T1 if i == 2 else T)(1.08)], .10, 50, ry=p.j(.10), x=p.j(.03), wob=.035)
    ring(p, .36, .032, OAK[2], 0, .455, 0, rz=.05, seg=14, sq=5)
    for q, w, d in ((0, 1.12, .0), (1, .90, .0)): a = w / 2 + .03; P = [[-a, .02, 0], [-a - .01, .20, 0], [-a * .84, .44, 0], [0, .47, 0], [a * .84, .44, 0], [a + .01, .20, 0], [a, .02, 0]]; rope(p, [[z, y, x] if q else [x, y, z] for x, y, z in P], .02, 4)
from m_market import basket
@part('rideBasket', seed=768, reach=.4, gutter=1)                            # a basket one rides in, under a wheel that runs on a rope. Origin in the middle of that wheel; the floor is 2.45 below, the rim 1.55
def _(p):
    p.push(0, -2.47, 0); basket(p, .56, .88, HEMP, rows=3, seg=16); p.cyl(.49, .49, .04, 10, OAK[1], 0, .02, 0, bev=0); p.lathe([(.53, .87), (.60, .87), (.62, .91), (.60, .95), (.54, .95)], 16, OAK[3], ang=60); p.pop()
    for i in range(4): a = i / 4 * TAU + math.pi / 4; c, s = math.sin(a) * .57, math.cos(a) * .57; rope(p, [[c, -1.58, s], [c * .55, -.95, s * .55], [c * .10, -.40, s * .10]], .02, 4, cap=False)
    ring(p, .07, .018, IRON, 0, -.35, 0, math.pi / 2, 0, 0, 9, 4)
    for s in (-1, 1): p.slab([(-.07, -.30), (.07, -.30), (.13, -.05), (.12, .10), (.05, .17), (-.05, .17), (-.12, .10), (-.13, -.05)], .035, OAK[1], 0, 0, s * .065, bev=.01)
    p.push(0, 0, -.045, math.pi / 2); p.lathe([(0, 0), (.125, 0), (.13, .015), (.095, .045), (.13, .075), (.125, .09), (0, .09)], 12, IRON, ang=40); p.cyl(.025, .025, .24, 6, IRON, 0, -.075, 0, bev=0); p.pop()
# ------------------------------------------------------------------ gates: loose boards of oak, with a belt of red like everything one may take away. Origin in the middle
@part('gateS', seed=771, reach=.15, gutter=1)                                # a metre by sixty, for the slot of a basin
def _(p):
    for i in range(3): p.box(1.0, .194, .055, OAK[(i * 3 + 1) % 4] if i != 1 else RED, 0, -.30 + i * .2, 0, bev=.010, wob=.5)
    for x in (-.30, .30):
        for z in (-1, 1): p.box(.09, .54, .03, OAK[3], x, -.27, z * .040, bev=.008)
        p.box(.085, .16, .085, OAK[3], x, .27, 0, bev=.014)
    p.tube([[-.42, .375, 0], [-.30, .38, 0], [.30, .38, 0], [.42, .375, 0]], [.026, .032, .032, .026], 7, OAK[2])
@part('gateL', seed=772, reach=.25, gutter=1)                                # two metres by two forty, for a lane or a ditch
def _(p):
    for i in range(5): p.box(.396, 2.32 + p.j(.03), .075, OAK[(i * 3) % 4], -.8 + i * .4, -1.20, 0, bev=.014)
    for z in (-1, 1):
        for y in (-.82, .68): p.box(1.92, .17, .05, OAK[3], 0, y - .085, z * .058, bev=.012)
        p.box(1.96, .15, .012, RED, 0, -.10, z * .036, bev=0); p.beam([-.84, -.72, z * .060], [.84, .58, z * .060], .045, OAK[1], .13, bev=.010)
    p.box(2.0, .15, .17, OAK[2], 0, 1.06, 0, bev=.022)
    for x in (-.55, .55): ring(p, .10, .026, HEMP, x, 1.26, 0, math.pi / 2, 0, 0, 10, 5)
# ------------------------------------------------------------------ stones one sights along, and the stone with the line
@part('wayStone', seed=781, ground=True, reach=.35)                          # sixty across, 2.60 high: 4. It is split down to 1.42 so that whoever stands behind it sights through the gap, along z. Origin in the middle (1.30 up)
def _(p):
    p.push(0, -1.30, 0); cut(p, [(.50, .50, 0), (.60, .60, .07), (.60, .60, .84, .012), (.60, .60, 1.02, .012), (.60, .60, 1.44)], [PALE2, PALE, RED, PALE], .05, 24, wob=.014)
    for P in ([(-.30, 1.42), (-.045, 1.42), (-.125, 2.50), (-.17, 2.60), (-.25, 2.57), (-.295, 2.40)], [(.045, 1.42), (.30, 1.42), (.295, 2.28), (.24, 2.44), (.17, 2.42), (.115, 2.30)]): p.slab(P, .59, [PALE, dim(PALE, 1.04)][P[0][0] > 0], bev=.03, ang=24)
    p.pop()
MOSS = [0x7d8061, 0x878a69]
def moss(p, x, y, z, r, k=0): p.blob(r * .9, MOSS[k % 2], x, y - .01, z, .34, lump=.07, det=2)
@part('waySocket', seed=782, ground=True, reach=.3)                          # where such a stone belongs: its foot stands at 0 in a square of 66, the collar comes up to .16. Half under moss
def _(p):
    for q in range(4): p.push(0, 0, 0, 0, q * math.pi / 2); cut(p, [(.98, .34, -.2), (.98, .34, .08), (.90, .26, .16)], GREY[q], .05, x=-.165, z=.50, wob=.02); p.pop()
    flat(p, [(-.34, .004, .34), (.34, .004, .34), (.34, .004, -.34), (-.34, .004, -.34)], HOLE); [moss(p, x, y, z, r, i) for i, (x, y, z, r) in enumerate(((-.50, .15, .40, .20), (-.52, .14, .02, .16), (.18, .15, -.52, .22), (.60, .05, -.34, .20), (-.20, .06, .66, .18)))]
@part('lineStone', seed=783, ground=True, reach=.35)                         # the low grey stone every proof's line is cut in. One and a half metres wide. Nothing is written on it: the line goes on the upper field (1.24 by .27, middle 0, .452, -.005), the chalk under it on the lower one (.84 by .13, middle 0, .297, .219); both lie back 55 degrees from upright and look at (0, .823, .568)
def _(p):
    p.push(.76, 0, 0, 0, -math.pi / 2); Q = [(-.40, -.2), (.42, -.2), (.42, .10), (.34, .205), (-.18, .565), (-.30, .575), (-.40, .47)]; run(p, Q, 1.52, [GREY[1], GREY[1], GREY[2], GREY[0], GREY[2], GREY[2], GREY[1]], [[0, 1, 2, 3, 4, 5, 6]], ang=24); p.pop()
    for s in (-1, 1): cut(p, [(.20, .92, -.2), (.19, .90, .06), (.12, .80, .16)], GREY[3], .05, x=s * .80, wob=.02)
    c, q = math.cos(math.atan2(.36, .52)), math.sin(math.atan2(.36, .52)); at = lambda x, t, o: (x, .205 + t * q + o * c, .34 - t * c + o * q)            # t: how far up the slope
    flat(p, [at(-.62, .285, .006), at(.62, .285, .006), at(.62, .555, .006), at(-.62, .555, .006)], dim(GREY[2], 1.03)); flat(p, [at(-.635, .552, .009), at(.635, .552, .009), at(.62, .572, .009), at(-.62, .572, .009)], dim(GREY[1], .66))          # dressed smooth, with the shadow of its upper edge
    flat(p, [at(-.42, .085, .006), at(.42, .085, .006), at(.42, .215, .006), at(-.42, .215, .006)], dim(GREY[0], .97))
    moss(p, -.60, .54, -.34, .17); moss(p, -.38, .56, -.36, .10, 1); moss(p, .82, .12, -.30, .16, 1)
from m_rock import hewn, weld, finer, plane, tone
# ------------------------------------------------------------------ the boulder that is asked twice
ROCK = [plane(-1.35, 0.9, 0, n=(-1, .16, .10)), plane(1.35, 0.9, 0, n=(1, .12, -.14)), plane(0.495, 0.9, 1.05, n=(.30, .10, 1)), plane(-0.495, 0.9, 1.08, n=(-.26, .22, 1)), plane(0.09, 1.75, 0.972, n=(.05, .52, 1)), plane(-0.45, 0.9, -1.05, n=(-.28, .12, -1)), plane(0.54, 0.9, -1.07, n=(.24, .24, -1)), plane(0, 1.8, -0.954, n=(-.06, .55, -1)), plane(0, 2.33, 0, n=(.07, 1, 0)), plane(0, -0.3, 0, n=(0, -1, 0)), plane(1.03, 1.95, 0.675, n=(.8, .85, .7)), plane(-1.1, 1.85, -0.648, n=(-.9, .75, -.65)), plane(-1.1, 0.9, 0.828, n=(-.9, .12, .85)), plane(1.12, 0.7, -0.828, n=(.85, .15, -.9)), plane(0.45, 2.02, 0.882, n=(-.15, .8, .95)), plane(-0.45, 2.05, -0.882, n=(.25, .9, -.9)), plane(1.06, 0.9, 0.882, n=(.85, .05, .8)), plane(-1.08, 1, -0.882, n=(-.8, .04, -.85)), plane(-0.9, 2.12, 0.648, n=(-.75, .95, .7)), plane(1.01, 1.98, -0.63, n=(.8, .85, -.75)), plane(1.24, 1.7, 0, n=(1, .55, .05)), plane(-1.24, 1.8, 0.09, n=(-1, .6, .1)), plane(0.18, 0.25, 1.02, n=(.05, -.45, 1)), plane(-0.18, 0.3, -1.02, n=(.1, -.5, -1))]
HOLES = (-.80, 0, .80); FRESH = [0xd2bd9b, 0xc7b18e]
def rock(p, b, fresh=None):
    g = p.r; p.bm(finer(b, 1.6), lambda f: FRESH[int(f.normal.y > .5)] if fresh and fresh(f) else tone(f, g, lambda c: False), 14)
def holes(p, side=0):                                                        # three of them in a row along x, each ringed with red by whoever drilled them; side: which half of them is left
    for x in HOLES:
        y = 2.33 - .07 * x + .008; o = lambda r, k: [(x + math.sin(i / 8 * TAU + .39) * r, y + k - .07 * math.sin(i / 8 * TAU + .39) * r, math.cos(i / 8 * TAU + .39) * r) for i in range(8) if not side or math.cos(i / 8 * TAU + .39) * side > 0]
        flat(p, o(.17, 0), RED); flat(p, o(.085, .006), HOLE)
        if side: z = side * -.012; flat(p, [(x - .045, 1.62, z), (x + .045, 1.62, z), (x + .045, y - .01, z), (x - .045, y - .01, z)][::-side], DENT)                  # and the groove of the drill down the broken face
@part('boulder', seed=784, ground=True, reach=.9, ao=.7)                      # three metres by 2.4 by 2.4: 9. Three holes along its top. Origin on the ground
def _(p): rock(p, hewn(ROCK, 12)); holes(p)
def half(p, s):
    """One half, as it splits along the row of holes. Low down the break steps across in the middle of the stone, so each half keeps a flat ledge at .50 to sit on, with the broken face for a back, and has a hollow where the other's ledge was. s: 1 the front one, -1 the back one. Origin in its middle: it was 1.15 up and .62 to its side."""
    p.push(0, -1.15, -s * .62); cut_ = plane(0, 1.2, 0, n=(0, .02, -s)); low = plane(0, .50, 0, n=(0, 1, 0)); X = lambda a: plane(-s * a, 0, 0, n=(s, 0, 0)); Y = lambda a: plane(s * a, 0, 0, n=(-s, 0, 0))
    main = hewn(ROCK + [cut_], 12); ledge = hewn(ROCK + [low, X(.04), plane(0, 0, -s * .50, n=(0, 0, -s)), plane(0, 0, s * .3, n=(0, 0, s))], 12); gap = hewn([low, Y(-.04), plane(s * 3, 0, 0, n=(s, 0, 0)), plane(0, -2, 0, n=(0, -1, 0)), plane(0, 0, s * .50, n=(0, 0, s)), plane(0, 0, -s * 3, n=(0, 0, -s))], 12)
    rock(p, weld([main, ledge], [gap]), lambda f: abs(f.calc_center_median().z) < .52 and (f.normal.z * -s > .9 or (f.normal.y > .9 and f.calc_center_median().y < .6))); holes(p, s); p.pop()
@part('boulderA', seed=784, reach=.7, gutter=1, ao=.7)
def _(p): half(p, 1)
@part('boulderB', seed=784, reach=.7, gutter=1, ao=.7)
def _(p): half(p, -1)
@part('oakWedge', seed=785, reach=.08, gutter=1)                             # dry oak, thirty long, thin end down. Origin in the middle
def _(p): p.push(0, .15, 0, math.pi); p.box(.085, .30, .075, OAK[2], 0, 0, 0, bev=.010, tx=.72, tz=.14, wob=.4); p.pop(); p.box(.094, .035, .084, OAK[0], 0, .125, 0, bev=.010)
@part('tin', seed=786, fine=1, ground=True, reach=.12)                               # an old round tin, seventeen across and twenty high, open: the three wedges stand in it
def _(p): p.lathe([(0, 0), (.082, 0), (.086, .012), (.084, .06), (.080, .07), (.084, .08), (.084, .13), (.080, .14), (.085, .15), (.085, .195), (.090, .20), (.080, .203), (.074, .15), (.072, .03), (0, .03)], 12, [0x8b8a83, 0x8b8a83, 0x95938b, 0x7b7a74, 0x8b6f58, 0x95938b, 0x7b7a74, 0x95938b, 0x95938b, 0xa5a39a, 0x7b7a74, 0x4d4b47, 0x4d4b47, 0x4d4b47], ang=45, wob=.03)
@part('pail', seed=787, fine=1, ground=True, reach=.15)                              # staves of oak with a rope to carry it by, green inside like all that holds water. 34 across, 30 high; full, the water stands at .25
def _(p):
    R = lambda h: .135 + .115 * h; pr = [(0, .015), (R(0) - .01, .015), (R(0), 0), (R(.30), .30), (R(.30) - .022, .30), (R(.05) - .022, .05), (0, .05)]; k = [1, .92, 1.06, .97, 1.03]; tub(p, pr, 20, lambda j, i: dim(OAK[1], k[(i * 3) % 5]) if j < 4 else GLAZE2 if j == 5 else GLAZE)
    for h in (.055, .225): p.lathe([(R(h - .015), h - .015), (R(h) + .011, h - .009), (R(h) + .011, h + .013), (R(h + .018), h + .018)], 12, IRON, ang=40)
    for s in (-1, 1): p.box(.075, .105, .024, OAK[3], s * .158, .275, 0, bev=.006, ry=math.pi / 2)
    rope(p, [[-.158, .345, 0], [-.150, .44, 0], [-.08, .53, 0], [.02, .55, 0], [.10, .52, 0], [.152, .43, 0], [.158, .345, 0]], .013, 5)
@part('slab', seed=788, ground=False, reach=.3, gutter=1)                    # 2.4 by 1.7, sixty thick: 6. Pale with a red belt, an iron ring at every corner; smooth underneath, where something else is written (1.6 by .5, looking down, y -.31). Origin in the middle
def _(p):
    cut(p, [(2.20, 1.50, -.30), (2.40, 1.70, -.24), (2.40, 1.70, -.075, .012), (2.40, 1.70, .055, .012), (2.40, 1.70, .23), (2.24, 1.54, .30, .008)], [PALE2, PALE, RED, PALE, dim(PALE, 1.08)], .16, 24, top=dim(PALE, 1.05), wob=.03)
    flat(p, [(-.8, -.304, -.25), (.8, -.304, -.25), (.8, -.304, .25), (-.8, -.304, .25)], dim(PALE, 1.06)); flat(p, [(-.62, .306, .44), (.62, .306, .44), (.70, .306, .10), (.60, .306, -.42), (-.60, .306, -.42), (-.70, .306, .06)], dim(PALE, .95))     # worn where one sits
    for x in (-1, 1):
        for z in (-1, 1): ring(p, .105, .026, IRON, x * .92, .385, z * .57, math.pi / 2, x * z * .7, 0, 11, 5); cut(p, [(.12, .12, .28), (.09, .09, .325)], IRON, .02, x=x * .92, z=z * .57, ry=x * z * .7)
@part('slabSeat', seed=789, ground=True, reach=.4)                           # what it is meant to lie on, middle over middle: level at .30, a kerb on three sides, a slope up to it from the front (z 2.5)
def _(p):
    for i, (a, b) in enumerate(((-1.36, -.42), (-.40, .50), (.52, 1.36))): cut(p, [(b - a, 1.94, -.25), (b - a, 1.94, .25), (b - a - .06, 1.88, .30)], GREY[i], .04, x=(a + b) / 2, z=0, wob=.012)
    for x in (-1, 1): [cut(p, [(.26, L, -.25), (.26, L, .38), (.18, L - .10, .46)], GREY[(k + (x > 0) * 2) % 4], .04, x=x * 1.50, z=z, wob=.015) for k, (L, z) in enumerate(((1.04, -.54), (.90, .46)))]
    for i in range(3): cut(p, [(1.06, .28, -.25), (1.06, .28, .40), (.96, .20, .48)], GREY[(i + 1) % 4], .04, x=-1.09 + i * 1.09, z=-1.13, wob=.015)
    for i in range(3): a, b = -1.24 + i * .84, -1.24 + i * .84 + .80; p.add([(a, -.02, 2.5), (b, -.02, 2.52), (b, .285, .98), (a, .285, .98), (a, -.25, 2.55), (b, -.25, 2.57), (b, -.25, .98), (a, -.25, .98)], [[0, 1, 2, 3], [4, 5, 1, 0], [5, 6, 2, 1], [7, 4, 0, 3]], GREY[(i * 2 + 1) % 4], 20)
# ------------------------------------------------------------------ for the tales
@part('pebble', seed=791, reach=.1, gutter=1)                                # a beach pebble with 21 painted on it. FOUR times its size, so that the brush is seen: set it down at .25
def _(p):
    a, b, c = .23, .085, .17; p.lathe([(0, -b), (.45, -.89 * b), (.82, -.55 * b), (1, 0), (.86, .50 * b), (.50, .87 * b), (0, b)], 14, 0x8f8a80, ang=80, sx=a, sz=c, wob=.05); up = lambda x, z: b * math.sqrt(max(0, 1 - (x / a) ** 2 - (z / c) ** 2)) + .010
    def brush(P, w=.013):
        for (x0, z0), (x1, z1) in zip(P, P[1:]): d = np.array([x1 - x0, z1 - z0]); d /= np.linalg.norm(d); n = np.array([-d[1], d[0]]) * w; x0, z0, x1, z1 = x0 - d[0] * w * .5, z0 - d[1] * w * .5, x1 + d[0] * w * .5, z1 + d[1] * w * .5; flat(p, [(x0 + n[0], up(x0, z0), z0 + n[1]), (x1 + n[0], up(x1, z1), z1 + n[1]), (x1 - n[0], up(x1, z1), z1 - n[1]), (x0 - n[0], up(x0, z0), z0 - n[1])], LIME)
    brush([(-.112, -.035), (-.088, -.066), (-.050, -.066), (-.030, -.036), (-.045, .0), (-.112, .068), (-.026, .068)]); brush([(.030, -.036), (.066, -.070), (.066, .070)])
@part('claimPeg', seed=792, ground=True, reach=.12)                          # a peg for a claim: squared, notched, its head and the rag on it in the colour of whoever drove it in (T0). Seventy out of the ground
def _(p):
    cut(p, [(.02, .02, -.30), (.066, .066, -.06), (.070, .070, .44), (.052, .052, .46), (.052, .052, .49), (.070, .070, .51), (.074, .074, .66), (.05, .05, .70)], [OAK[1], OAK[0], OAK[3], OAK[3], OAK[3], T(), T(1.05)], .012, 30, wob=.004)
    p.lathe([(.034, .455), (.046, .46), (.046, .49), (.034, .495)], 7, T(.8), ang=70); p.sheet([[[.03, .495, .03], [.04, .455, .035]], [[.12, .475, .055], [.10, .375, .05]], [[.215, .43, .035], [.17, .295, .055]], [[.30, .345, .065], [.225, .215, .03]]], T(.92))
def ladle(p, L, r, k=0, fine=False):                                          # a wooden spoon along y, its bowl on top
    c = [OAK[2], 0xc29a68, OAK[0], 0xa88456][k % 4]
    if fine: p.tube([[0, 0, 0], [0, .03, .002], [0, L * .5, .0], [0, L * .90, -.004], [0, L * .985, -.012]], [.010, .015, .010, .011, .009], 6, c)
    else: p.tube([[0, 0, 0], [0, L * .95, 0]], [.011, .009], 4, c)
    if fine: p.push(0, L * 1.08, -.004, -math.pi / 2); p.lathe([(0, .030), (.55, .022), (.92, .004), (1, -.012), (.90, -.012), (.60, .006), (0, .014)][::-1], 10, [dim(c, .74)] * 2 + [c] * 4, ang=70, sx=r * .74, sz=r); p.pop()
    else: p.slab([(math.sin(-i / 7 * TAU) * r * .74, L * 1.08 + math.cos(-i / 7 * TAU) * r) for i in range(7)], .014, c, bev=0)
@part('spoons', seed=793, reach=.12, gutter=1)                               # a dozen wooden spoons in a fan, to stand in the mouth of the `sack` that is there already: at y .50
def _(p):
    for i in range(12): a = i * 2.4; q = .10 + .34 * math.sqrt(i / 12); p.push(math.cos(a) * .035, p.j(.03), math.sin(a) * .035, q * math.sin(a) * 1.15, a * .7, -q * math.cos(a) * 1.15); ladle(p, .27 + p.j(.05), .038, i); p.pop()
@part('spoon', seed=794, reach=.08, gutter=1)                                # one of them. TWICE its size: set it down at .5. Along y, the bowl on top, hollow to the front; origin at the end of its handle
def _(p): p.push(0, 0, 0, k=2); ladle(p, .25, .036, 1, True); p.pop()
@part('caskSealed', seed=795, reach=.15, gutter=1)                           # nobody was to open it: black with pitch from end to end, corded crosswise, wax over the knot. Half a metre across, sixty-four long; lies along x, origin in the middle
def _(p):
    R = lambda h: .25 - .42 * abs(h) ** 2.1; k = [1, 1.18, .92, 1.08, .97]; p.push(0, 0, 0, 0, 0, -math.pi / 2); H = [-.32, -.20, 0, .20, .32]
    tub(p, [(0, -.29), (R(.32) - .025, -.29), (R(.32) - .02, -.32)] + [(R(h), h) for h in H] + [(R(.32) - .02, .32), (R(.32) - .025, .29), (0, .29)], 11, lambda j, i: dim(0x4a413b, k[(i * 3) % 5]))
    for h in (-.235, .235): p.lathe([(R(h - .02), h - .02), (R(h) + .012, h - .013), (R(h) + .012, h + .013), (R(h + .02), h + .02)], 11, 0x85837d, ang=40)
    for y in (-.33, .33): [p.box(.36, .016, .02, HEMP, 0, y - .008, 0, bev=0, ry=q) for q in (0, math.pi / 2)]
    for q in range(4): a = q * math.pi / 2; c, s = math.sin(a), math.cos(a); rope(p, [[c * (R(h) + .008), h, s * (R(h) + .008)] for h in (-.33, -.20, 0, .20, .33)], .012, 3, cap=False)
    p.lathe([(0, .33), (.060, .334), (.056, .352), (.034, .356), (.03, .350), (0, .350)], 9, [RED, RED, RED, RED2, RED2], ang=40, wob=.12); p.pop()
@part('sinkhole', seed=796, reach=.8, gutter=1, ao=.85)                      # a road that has fallen in: 3.4 m across at the edge, two deep, with a feathered rim 6 m across that lies on the ground. The ground under it has to be cut away. Origin at the level of the road, in the middle
def _(p):
    ph = p.r.random(3) * TAU; w = lambda a: 1 + .09 * math.sin(a * 2 + ph[0]) + .07 * math.sin(a * 3 + ph[1]) + .035 * math.sin(a * 7 + ph[2]); n = 22; pr = [(2.95, -.10), (2.45, .03), (2.0, .07), (1.72, .01), (1.84, -.26), (1.66, -.70), (1.62, -1.25), (1.36, -1.95), (0, -2.04)]; C = [0xa8946f, 0xb09a76, 0x9d8763, 0x7b624b, 0x8a6e54, 0x6f5743, 0x7d644d, 0x57493d]; V, F, K = [], [], []
    for k, (r, h) in enumerate(pr): V += [(math.sin(i / n * TAU) * r * (w(i / n * TAU) if k < 8 else 1), h + (p.j(.05) if 3 < k < 8 else 0), math.cos(i / n * TAU) * r * (w(i / n * TAU) if k < 8 else 1)) for i in range(n)]
    for k in range(8):
        for i in range(n): a, b, c, d = k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i; F.append([a, b, c, d] if k < 7 else [a, b, c]); K.append(dim(C[k], .92 + .16 * p.r.random() if 2 < k < 7 else 1))
    p.add(V, F, K, 32)
    i = 0
    for row in range(-4, 5):                                                  # paving, in courses across a road that runs along z: some still lies, some hangs over the edge, some has gone down
        for c in range(-2, 3):
            x, z = c * .80 + (.40 if row % 2 else 0) - .2, row * .60; a = math.atan2(x, z); d = math.hypot(x, z) / w(a); i += 1
            if abs(x) > 1.95 or d > 2.75 or d < 1.52 or p.r.random() < .12: continue
            hang = d < 1.92; p.push(x + p.j(.02), .055 if d < 2.2 else .01, z + p.j(.02), 0, a); p.push(0, 0, 0, .34 if hang else .05); p.box(.74, .14, .54, GREY[(i * 3) % 4], 0, -.075, 0, bev=.03, wob=.6, ry=-a); p.pop(); p.pop()
    for i, (x, z, q) in enumerate(((-.55, .35, .3), (.30, .62, 1.2), (.52, -.30, 2.2), (-.25, -.60, .8))): p.push(x, -1.93, z, .35, q * 2, .3); p.box(.70, .14, .50, GREY[(i + 1) % 4], 0, 0, 0, bev=.03); p.pop()
    for i in range(6): a = i * 1.13 + .4; r = 1.78 * w(a); p.tube([[math.sin(a) * r * 1.02, -.16, math.cos(a) * r * 1.02], [math.sin(a) * (r - .22), -.24, math.cos(a) * (r - .22)], [math.sin(a + .08) * (r - .30), -.50 - .12 * (i % 3), math.cos(a + .08) * (r - .30)]], [.03, .02, .006], 4, 0x6b5341)
