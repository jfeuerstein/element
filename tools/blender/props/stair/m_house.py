"""The houses of the river city: the older, richer cousins of the delta's. The lowest floor stands back behind a row of posts, open to the quay; the upper floors live outside, on galleries and behind long lattice windows; every floor has an eave of tiles, so that a tall house is a stack of roofs. Boatbuilders made them: ridge and eave rise to both ends like the sheer of a hull, and the ridge ends in a cup that fills with rain and tips.
A front is 6 m wide; x = 0 is its middle, y = 0 the floor it stands on, z = 0 the plane of its wall, and it looks along +z. T0 is the lime, T1 the glaze of the basin."""
from family import *
# ---- roofs. y = 0 is the top of the wall
RE = dict(W=3.30, D=5.55, z=.30, h=3.25, y=-.24, L=.48)                      # ridge along the quay
RG = dict(W=3.42, D=5.55, z=.30, h=3.25, y=-.24, L=.66, V=2.15, G=1.95)      # the same with all four sides sloped and a small gable high up on the left and right
BAND = .10
def liftE(x): return RE['L'] * abs(x / RE['W']) ** 2.5
def yE(x, t): return RE['y'] + RE['h'] * rise(t) + liftE(x) * (1 - .22 * t)
def yG(x, z): # z from the middle of the roof
    r = RG; dz, dx = r['D'] - abs(z), r['W'] - abs(x); d = min(dz, dx) if abs(x) > r['V'] else dz; t = max(0, d) / r['D']; u = abs(x) / max(r['W'] - d, .01) if dz <= dx or abs(x) <= r['V'] else abs(z) / max(r['D'] - d, .01); k = max(0, 1 - d / 1.9)
    return r['y'] + r['h'] * rise(t) + r['L'] * k * k * min(1, u) ** 4 + .20 * (abs(x) / r['V']) ** 2.5 * (1 - k) * min(1, 1)
def fish(p, x, y, z, e): # the shipwright's sign: a wooden fish hangs head down under the peak of a gable, so that the house stays wet enough not to burn
    B = [(0, -.42), (.15, -.22), (.17, .0), (.05, .27), (-.05, .27), (-.17, .0), (-.15, -.22)]; L = [(.03, .20), (.24, .50), (0, .42), (-.24, .50), (-.03, .20)]
    for k in (1, -1): face(p, [(x + .03 * k * e, y + b, z + a) for a, b in B], [[0, 1, 2, 3, 4, 5, 6]], (k * e, 0, 0), T1(1.05)); face(p, [(x + .03 * k * e, y + b, z + a) for a, b in L], [[0, 1, 2], [0, 2, 4], [2, 3, 4]], (k * e, 0, 0), T1(.85))
def verge(p, P, s, th=.20): # the board under the edge of a roof that ends over a gable
    P = [np.array(q, float) for q in P]; d = A3(0, th, 0); grid(p, [P, [q - d for q in P]], (s, 0, 0), dim(TIM, .95)); grid(p, [[q - d for q in P], [q - d - A3(s * .30, 0, 0) for q in P]], (0, -1, 0), dim(SOFF, .8))
@part('roofE', seed=252, reach=.5, gutter=1, ao=.8)                           # ridge along the quay: 6.6 wide, from z = -5.25 to 5.85. The front wall under it stands at 4.95, the back one at -4.5
def _(p):
    r = RE; W, D, zc = r['W'], r['D'], r['z']; S = lambda x, s, t: A3(x, yE(x, t), zc + s * D * (1 - t)); X = [W * q for q in (-1, -.86, -.66, -.36, 0, .36, .66, .86, 1)]
    for s, n, st in ((1, 17, 3), (-1, 13, 2)): # a band of glaze runs along the eave and up the edges, as a boat has one painted strake under its rail
        bed(p, lambda t: [S(x, s, t) for x in X], 12 if s > 0 else 9)
        for i in range(n): x = ((i + .5) / n * 2 - 1) * (W - .06); roll(p, [S(x, s, t) for t in ([0, BAND, .5, .97] if st == 3 else [0, BAND, .97])], (1, 0, 0), disc=T1(1.05) if s > 0 else None, band=9 if i in (0, n - 1) else 1)
        for i in range(n - 1) if s > 0 else (): drip(p, S(((i + 1) / n * 2 - 1) * (W - .06), s, 0))
        zw = 4.95 if s > 0 else -4.5; tw = 1 - abs(zw - zc) / D; eave(p, [S(x, s, 0) - A3(0, .02, 0) for x in X], [A3(x, yE(x, tw) - .20, zw) for x in X], (0, 0, s), 11 if s > 0 else 0)
        for e in (-1, 1): verge(p, [S(e * W, s, t) for t in (0, .33, .67, 1)], e)
    for e in (-1, 1): Z = [-4.5, -2.2, zc, 2.8, 4.95]; V = [(e * 3, 0, z) for z in Z] + [(e * 3, yE(3, 1 - abs(z - zc) / D) - .06, z) for z in Z]; face(p, V, [[i, i + 1, i + 6, i + 5] for i in range(4)], (e, 0, 0), dim(TIM, .92), 10, True)
    V = [(-3, 0, 4.95), (3, 0, 4.95)]; tw = 1 - (4.95 - zc) / D; quad(p, (-3, -.02, 4.95), (3, -.02, 4.95), (3, yE(0, tw), 4.95), (-3, yE(0, tw), 4.95), T0(.9)); quad(p, (3, -.02, -4.5), (-3, -.02, -4.5), (-3, .3, -4.5), (3, .3, -4.5), T0(.9))
    ridge(p, [(x, yE(x, 1) - .03, zc) for x in X])
@part('roofG', seed=251, reach=.5, gutter=1, ao=.8)                           # the same size, but sloped to all four sides, its corners lifted, with a small gable high up on the left and on the right
def _(p):
    r = RG; W, D, zc, V0, G = r['W'], r['D'], r['z'], r['V'], r['G']; H = W - V0; S = lambda x, z: A3(x, yG(x, z), z + zc); q9 = (-1, -.88, -.66, -.34, 0, .34, .66, .88, 1)
    for s, n in ((1, 17), (-1, 13)):
        lim = lambda d: W - min(d, H); bed(p, lambda t: [S(a * lim(D * t), s * (D - D * t)) for a in q9], 12 if s > 0 else 9)
        for i in range(n):
            x = ((i + .5) / n * 2 - 1) * (W - .10); m = D * .97 if abs(x) < V0 - .05 else W - abs(x) - .04
            if m > .12: roll(p, [S(x, s * (D - d)) for d in ([0, .55, 2.6, m] if m > 2 else [0, .55, m] if m > .7 else [0, m])], (1, 0, 0), disc=T1(1.05) if s > 0 else None, band=1)
        for i in range(n - 1) if s > 0 else (): drip(p, S(((i + 1) / n * 2 - 1) * (W - .10), s * D))
        zw = 4.95 if s > 0 else -4.5; X = [W * a for a in q9]; eave(p, [S(x, s * D) - A3(0, .02, 0) for x in X], [A3(x * .88, yG(x * .8, zw - zc) - .16, zw) for x in X], (0, 0, s), 11 if s > 0 else 0)
        for e in (-1, 1): verge(p, [S(e * V0, s * (D - d)) + A3(0, .01, 0) for d in (H, 2.6, 4., D)], e, .18)
    for e in (-1, 1):
        q7 = (-1, -.90, -.60, 0, .60, .90, 1); grid(p, [[S(e * (W - d), a * (D - d)) for a in q7] for d in (0, .6, H - .002)] + [[S(e * (V0 + .002), a * (D - H)) + A3(-e * .25, .16, 0) for a in q7]], (0, 1, 0), [T1(.62)] * 6 + [BED] * 12, 40, True); n = 20
        for i in range(n):
            z = ((i + .5) / n * 2 - 1) * (D - .12); m = min(H + .1, D - abs(z) - .04)
            if m > .15: a, b = S(e * W, z), S(e * (W - min(m, H - .002)), z); roll(p, [a] + ([S(e * (W - .55), z)] if m > .7 else []) + [b + (A3(-e * .12, .07, 0) if m > H else 0)], (0, 0, 1), band=1)
        Z = [D * a for a in q7]; eave(p, [S(e * W, z) - A3(0, .02, 0) for z in Z], [A3(e * 3, yG(3, z * .8) - .14, z * .82 + zc * .9) for z in Z], (e, 0, 0))
        zs = [-(D - H), -2.2, 0, 2.2, D - H]; b = yG(V0, D - H) + .12; P = [(e * G, b, z + zc) for z in (zs[0], zs[-1])] + [(e * G, yG(G, z) - .05, z + zc) for z in zs[::-1]]; face(p, P, [list(range(len(P)))], (e, 0, 0), dim(TIM, .92), 10, True); fish(p, e * (G + .34), yG(V0, 0) - .62, zc, e)
        for z, h_ in ((-1.9, .75), (-.95, 1.5), (.95, 1.5), (1.9, .75)): face(p, [(e * (G + .03), b, z + zc + q) for q in (-.05, .05)] + [(e * (G + .03), b + h_, z + zc + q) for q in (.05, -.05)], [[0, 1, 2, 3]], (e, 0, 0), PALE)
        for s in (-1, 1): c = S(e * W, s * D); o = A3(e, 0, s) / math.sqrt(2); horn(p, [c + o * .34 + A3(0, .26, 0), c + o * .12 + A3(0, .09, 0), c - o * .25 + A3(0, -.01, 0), S(e * (W - .75), s * (D - .75)) + A3(0, .05, 0), S(e * V0, s * (D - H)) + A3(0, .07, 0)])
    X = [G * 1.09 * a for a in (-1, -.6, -.2, .2, .6, 1)]; ridge(p, [(x, yG(x, 0) - .03, zc) for x in X])
def skirt(p, x0, x1, c0=False, c1=False, n=15, m=9, out=.95, lo=-.66, hi=-.03, own=True):
    """An eave of tiles between two floors; y = 0 is the floor above, the tiles go from lo to hi. c0, c1: it goes on round a corner there."""
    mid, a = (x0 + x1) / 2, (x1 - x0) / 2; b0, b1 = x0 - (out if c0 else .06), x1 + (out if c1 else .06); e = lambda x: .17 * abs(min(1.4, abs(x - mid) / a)) ** 2.6 + (.16 * max(0, (x - x1 + .5) / (out + .5)) ** 2 if c1 else 0) + (.16 * max(0, (x0 + .5 - x) / (out + .5)) ** 2 if c0 else 0)
    Y = lambda x, t: lo + (hi - lo) * (.62 * t + .38 * t * t) + e(x) * (1 - .75 * t); L = lambda t: (b0 + (out * t if c0 else 0), b1 - (out * t if c1 else 0)); S = lambda x, t: A3(x, Y(x, t), out * (1 - t)); k = 6
    tb = .26; bed(p, lambda t: [S(lerp(*L(t), i / k), t) for i in range(k + 1)], 4)
    for i in range(n):
        x = lerp(b0 + .04, b1 - .04, (i + .5) / n); t = min(1, (x - b0) / out if c0 else 1, (b1 - x) / out if c1 else 1)
        if t > .15: roll(p, [S(x, 0), S(x, tb), S(x, t)] if t > .4 else [S(x, 0), S(x, t)], (1, 0, 0), disc=T1(1.05), band=1)
    for i in range(1, n): x = lerp(b0 + .04, b1 - .04, i / n); drip(p, S(x, 0))
    X = [lerp(b0, b1, i / k) for i in range(k + 1)]; I = [lerp(x0, x1, i / k) for i in range(k + 1)]; eave(p, [S(x, 0) - A3(0, .02, 0) for x in X], [A3(x, lo - .02, 0) for x in I], (0, 0, 1), m, .13, .7); front(p, x1 - x0, .20, .09, TIM, mid, lo - .20, 0, .015, sides='b')
    grid(p, [[(x, Y(x, 1) - .03, .10) for x in I], [(x, Y(x, 1) + .10, .0) for x in I]], (0, .3, 1), T1(.95))
    for c, x, s in ((c0, b0, -1), (c1, b1, 1)):
        if not c: verge(p, [S(x, 0), S(x, .5), S(x, 1)], s, .15); face(p, [S(x, 0) - A3(s * .02, .15, 0), S(x, 1) - A3(s * .02, .15, 0), A3(x - s * .02, lo - .18, 0)], [[0, 1, 2]], (s, 0, 0), dim(SOFF, .7))
    if c1 and own: o = A3(1, 0, 1) / math.sqrt(2); c = S(b1, 0); horn(p, [c + o * .28 + A3(0, .22, 0), c + o * .10 + A3(0, .08, 0), c - o * .3 + A3(0, .04, 0), S(b1 - out, 1) + A3(0, .06, 0)], .11, .20)
@part('skirt', seed=260, reach=.45, gutter=1, ao=.8)                          # between two floors: 6.1 wide, .95 out; y = 0 is the floor above, the eave hangs .5 lower
def _(p): skirt(p, -3, 3)
@part('skirtT', seed=261, reach=.45, gutter=1, ao=.8)                         # the tall one, under a floor with windows: its tiles reach .44 up that wall
def _(p): skirt(p, -3, 3, out=1.05, hi=.44)
@part('collar', seed=263, reach=.45, gutter=1, ao=.8)                        # under a top floor that stands back on three sides (5.16 wide, its front at z = -.45): the eave goes round it. z = 0 is the front of the floor below
def _(p):
    a, b, zf, zw, zb, lo, hi = 2.58, 3.36, .95, -.45, -9.45, -.42, .50; fall = lambda t: lo + (hi - lo) * t; L = lambda q: .24 * abs(q) ** 3
    F = lambda x, t: A3(x, fall(t) + L(x / b) * (1 - .8 * t), lerp(zf, zw, t)); Sd = lambda s, z, t: A3(s * lerp(b, a, t), fall(t) + .02 + .24 * smooth(-1.6, zf, z) ** 2 * (1 - .8 * t), z); k = 8
    bed(p, lambda t: [F(lerp(-1, 1, i / k) * lerp(b, a, t), t) for i in range(k + 1)], 5); n = 16
    for i in range(n):
        x = lerp(-b + .10, b - .10, (i + .5) / n); t = min(1, (b - abs(x)) / (b - a)); roll(p, [F(x, 0), F(x, .2), F(x, t)] if t > .3 else [F(x, 0), F(x, t)], (1, 0, 0), disc=T1(1.05), band=1)
        if i: x = lerp(-b + .10, b - .10, i / n); drip(p, F(x, 0))
    X = [lerp(-b, b, i / k) for i in range(k + 1)]; eave(p, [F(x, 0) - A3(0, .02, 0) for x in X], [A3(x * 3 / b, lo - .02, 0) for x in X], (0, 0, 1), 9, .13, .7); front(p, 6, .20, .09, TIM, 0, lo - .20, 0, .015, sides='b')
    for s in (-1, 1):
        Z = [zf, -.6, -2.6, zb]; W = [zw, -.9, -2.6, zb]; grid(p, [[Sd(s, z, 0) for z in Z], [Sd(s, w, 1) for w in W]], (0, 1, 0), BED, 40, True); eave(p, [Sd(s, z, 0) - A3(0, .02, 0) for z in Z], [A3(s * 3, lo - .02, min(z, 0)) for z in Z], (s, 0, 0), 0, .13)
        for i in range(17): z = lerp(zf - .5, zb + .2, i / 16); t = min(1, (zf - z) / (zf - zw)); roll(p, [Sd(s, z, 0), Sd(s, z, t)], (0, 0, 1), .11, .09)
        c = F(s * b, 0); o = A3(s * .5, 0, .87); horn(p, [c + o * .28 + A3(0, .22, 0), c + o * .10 + A3(0, .08, 0), c - o * .3 + A3(0, .06, 0), F(s * a, 1) + A3(0, .06, 0)], .11, .20)
        e = [Sd(s, zb, 0), Sd(s, zb, 1)]; face(p, [e[0], e[1], e[1] - A3(0, .5, 0), e[0] - A3(0, .15, 0)], [[0, 1, 2, 3]], (0, 0, -1), TIM)
@part('pent', seed=262, reach=.45, gutter=1, ao=.8)                          # for a side that stands free: 8.6 long, .7 out, at any floor. A place sets it, a house in a row has none
def _(p): skirt(p, -4.3, 4.3, n=20, m=9, out=.72, lo=-.50, hi=.16)
@part('ridge', seed=232, reach=.35, gutter=1)                                 # the end of a ridge: the keel runs on, bends up, and holds a cup that fills with rain, tips and drips. y = 0 is the ridge; it runs out along +z
def _(p):
    P = [A3(0, .05, -.30), A3(0, .07, .12), A3(0, .17, .46), A3(0, .37, .72)]; w = [.13, .125, .11, .09]; h = [.17, .17, .15, .12]; V = [q + A3(a * w[i], b * h[i], 0) for i, q in enumerate(P) for a, b in ((-1, -1), (1, -1), (.8, 1), (-.8, 1))]; F, D, C = [], [], []
    for i in range(3): F += [[i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k] for k in range(4)]; D += [(0, -1, .4), (1, 0, 0), (0, 1, -.4), (-1, 0, 0)]; C += [dim(TILE, .8), dim(TILE, .95), T1(1), dim(TILE, .95)]
    face(p, V, F, D, C, 40); p.push(0, .47, .77, .30); p.lathe([(.09, -.12), (.28, -.03), (.40, .21), (.34, .21), (.24, .07), (0, .06)], 8, [T1(.85), T1(1), T1(1.15), T1(.7), 0x86a3a6], ang=40); p.pop()
@part('chimney', seed=233, reach=.4, gutter=1)                                # .9 x 1.3 x .7 with .6 to stand in the roof: a limed stack with a little roof of its own; the smoke goes out at the sides
def _(p):
    p.box(.74, 1.30, .54, T0(.96), 0, -.6, 0, bev=.02); [p.box(.10, .24, .50, T0(.9), x, .70, 0, bev=0) for x in (-.31, 0, .31)]; quad(p, (-.35, .705, .2), (.35, .705, .2), (.35, .705, -.2), (-.35, .705, -.2), OLD)
    for s in (-1, 1):
        S = lambda x, t: A3(x, .94 + .26 * rise(t) + .07 * abs(x / .56) ** 2.5, s * .46 * (1 - t)); grid(p, [[S(x, t) for x in (-.56, 0, .56)] for t in (0, 1)], (0, 1, 0), BED, 30, True); [roll(p, [S(x, 0), S(x, 1)], (1, 0, 0), .07, .07, T1(1)) for x in (-.42, -.14, .14, .42)]; grid(p, [[S(x, 0) for x in (-.56, 0, .56)], [S(x, 0) - A3(0, .08, 0) for x in (-.56, 0, .56)]], (0, 0, s), TIM)
        grid(p, [[S(x, 0) - A3(0, .08, 0) for x in (-.56, 0, .56)], [A3(x, .93, 0) for x in (-.56, 0, .56)]], (0, -1, 0), SOFF)
    ridge(p, [(-.52, 1.24, 0), (0, 1.17, 0), (.52, 1.24, 0)], k=.55)
# ---- the lowest floor: a row of posts carries the floor above, the front stands behind it
def arcade(p, posts=(-2.86, -.95, .95, 2.86), lamps=(-1.9, 0, 1.9)):
    z = J - .10; p.box(6., .22, .18, TIM, 0, 2.42, z, bev=.02)
    for x in posts: post(p, x, z, 0, 2.42, .15, True, (1,) if x < -2.5 else (-1,) if x > 2.5 else (-1, 1))
    quad(p, (-3, Q - .56, 0), (3, Q - .56, 0), (3, Q - .56, J), (-3, Q - .56, J), dim(SOFF, .75)); quad(p, (-3, 2.62, J), (3, 2.62, J), (3, Q, J), (-3, Q, J), T0(.92)); [face(p, [(s * 3, 2.42, 0), (s * 3, 2.42, J), (s * 3, Q, J), (s * 3, Q, 0)], [[0, 1, 2, 3]], (s, 0, 0), T0(.92)) for s in (-1, 1)]
    for x in lamps: lantern(p, x, 2.22, z, .17, .2)
def interior(p, x0, x1, y0, y1, d=.95, col=0x4a3a2e): # the room behind an open front
    quad(p, (x0, y0, -d), (x1, y0, -d), (x1, y1, -d), (x0, y1, -d), col); quad(p, (x0, y0, 0), (x1, y0, 0), (x1, y0, -d), (x0, y0, -d), 0x7a624c); face(p, [(x0, y0, 0), (x0, y0, -d), (x0, y1, -d), (x0, y1, 0)], [[0, 1, 2, 3]], (1, 0, 0), dim(col, 1.1)); face(p, [(x1, y0, 0), (x1, y0, -d), (x1, y1, -d), (x1, y1, 0)], [[0, 1, 2, 3]], (-1, 0, 0), dim(col, 1.1)); face(p, [(x0, y1, 0), (x1, y1, 0), (x1, y1, -d), (x0, y1, -d)], [[0, 1, 2, 3]], (0, -1, 0), dim(col, .7))
def flatbread(p, x, y, z, r=.21, rx=0., under=False): # wide as a tray, its rim blown up and dark, the middle pressed down with the fingertips; under: one in a pile, of which only the edge is seen
    p.push(x, y, z, rx, p.r.random() * TAU); w = 1 + p.j(.03); was, p.fine = p.fine, 0 # these are drawn as finely as they need to be
    if under: p.lathe([(r * .95 * w, .0), (r * w, .024), (r * .92 * w, .05)], 10, [0xa06a36, 0xc48e4e], ang=60, wob=.02)
    else:
        p.lathe([(r * .95 * w, 0), (r * w, .022), (r * .86 * w, .05), (r * .70 * w, .034), (0, .036)] if rx < 1 else [(r * w, .012), (r * .86 * w, .05), (r * .70 * w, .034), (0, .036)], 10, [0xa06a36, 0xcf9850, 0xc08a48, 0xe6bd78] if rx < 1 else [0xb07a42, 0xc08a48, 0xe6bd78], ang=60, wob=.02)
        for i in range(5 if rx < 1 else 0): a = i / 5 * TAU; face(p, [(math.sin(a) * r * .40 + math.sin(b) * r * .09, .0385, math.cos(a) * r * .40 + math.cos(b) * r * .09) for b in [q / 5 * TAU for q in range(5)]], [list(range(5))], (0, 1, 0), 0xb8803f)
    p.pop(); p.fine = was
def steamer(p, x, y, z, lid=False, r=.21): # one tier of a tower of baskets in which buns are steamed: a split-cane band above and below; the topmost has its lid on
    was, p.fine = p.fine, 0; p.lathe([(r * 1.03, .0), (r * 1.03, .036), (r * .98, .04), (r * .98, .106), (r * 1.03, .11), (r * 1.03, .142)], 10, [0xb8955a, 0x8f6f3e, 0xc9a869, 0x8f6f3e, 0xb8955a], x, y, z, ang=40)
    if lid: p.lathe([(r * 1.03, .142), (r * .92, .16), (r * .16, .182), (r * .14, .208), (0, .21)], 10, [0x9a7a46, 0xd6bd86, 0x8f6f3e, 0xb8955a], x, y, z, ang=48)
    p.fine = was
def leaf(p, kind, x, w, y0, y1, z, ry=0., panel=.62): # one folding or sliding leaf: boards below, lattice above
    p.push(x, 0, z, 0, ry); f = .055; a = w / 2; ring(p, rect(-a, a, y0, y1), rect(-a + f, a - f, y0 + f, y1 - f), .0, .05, TIM); front(p, w - .06, .07, .045, TIM, 0, y0 + panel, 0, .01, sides=''); quad(p, (-a + f, y0 + f, .012), (a - f, y0 + f, .012), (a - f, y0 + panel, .012), (-a + f, y0 + panel, .012), T2(.92)); lattice(p, kind, -a + f, a - f, y0 + panel + .07, y1 - f, .035, .36 if kind == 'scale' else .22); p.pop()
@part('quayA', seed=205, reach=.5, ground=True, gutter=.8)                    # a baker or any other shop: the front is folded away, a counter stands in it, short cloth hangs over it
def _(p):
    arcade(p); foot(p, ((-3, -2.62), (-1.52, 3))); lime(p, -3, 3, 0, Q - .5, 0, ((-2.62, -1.52, 0, 2.16), (-1.2, 2.62, .46, 2.16)))
    quad(p, (-2.62, .02, .01), (-1.52, .02, .01), (-1.52, 2.16, .01), (-2.62, 2.16, .01), OLD); leaf(p, 'scale', -2.36, .56, .06, 2.14, .02); leaf(p, 'scale', -1.80, .56, .06, 2.14, .05); p.box(1.3, .14, .5, STONE1, -2.07, 0, .30, bev=.03); ring(p, rect(-2.72, -1.42, .0, 2.26), rect(-2.62, -1.52, .0, 2.16), 0, .10, TIM)
    interior(p, -1.2, 2.62, .46, 2.16); ring(p, rect(-1.3, 2.72, .40, 2.26), rect(-1.2, 2.62, .46, 2.16), 0, .10, TIM)
    for y in (1.18, 1.62): p.box(3.7, .05, .34, 0x7a624c, .71, y, -.76, bev=0)
    p.box(3.86, .07, .62, RAW, .71, .92, .08, bev=.015); front(p, 3.8, .46, .12, T2(.92), .71, .46, .12, .015, sides='')
    curtain(p, -1.2, 2.62, 2.18, .46, .13, 6, [T3(1)])
@part('quayC', seed=223, reach=.5, ground=True, gutter=.8)                    # somebody lives here: five folding leaves, one of them open; a bench, a jar of water, plants
def _(p):
    arcade(p, lamps=(-1.9, 1.9)); foot(p, ((-3, -2.60), (1.32, 3))); lime(p, -3, 3, 0, Q - .5, 0, ((-2.60, 1.32, 0, 2.16),)); interior(p, -2.6, 1.32, .06, 2.16, .7); ring(p, rect(-2.70, 1.42, 0, 2.26), rect(-2.60, 1.32, .06, 2.16), 0, .10, TIM); w = 3.92 / 5
    for i in range(5): x = -2.6 + (i + .5) * w; (leaf(p, 'wave', x, w - .02, .08, 2.14, .02) if i != 3 else leaf(p, 'wave', -2.6 + 4 * w - .02, w - .02, .08, 2.14, .34, -1.25))
    window(p, 'wave', 1.72, 2.62, 1.12, 1.74, 0); p.box(4.1, .16, .46, STONE1, -.64, 0, .28, bev=.03)
    p.box(1.2, .06, .34, RAW, 2.12, .40, .36, bev=.012); [p.box(.08, .40, .28, OLD, 2.12 + s * .48, 0, .36, bev=0) for s in (-1, 1)]
# ---- what stands and lies in the open fronts: parts of their own, drawn only beside a house one can walk up to (town.ts). They may be fine, the houses keep to their triangles
@part('waresA', fine=1, seed=271, reach=.3, gutter=.8)                        # bread on the shelves and in piles on the counter, buns that steam in towers of baskets
def _(p):
    for y in (1.18, 1.62): [flatbread(p, -.86 + i * .78 + p.j(.10), y + .24, -.70, .21, 1.25) for i in range(5)]
    for x, n in ((-.80, 3), (-.30, 2), (2.25, 3)):                              # buns steam in towers of baskets
        for k in range(n): steamer(p, x + p.j(.012), .99 + k * .145, .14 + p.j(.012), k == n - 1)
    for i, (x, k) in enumerate(((.35, 4), (.86, 3), (1.40, 4), (1.80, 1))):
        for j in range(k): flatbread(p, x + p.j(.03), .99 + j * .05, .14 + p.j(.03), .22, 0, j < k - 1)
@part('waresB', fine=1, seed=272, reach=.3, gutter=.8, ground=True)           # two jars and three sacks under the posts
def _(p):
    for x, z, r, h in ((-2.30, .16, .27, .74), (-2.62, .62, .20, .52)): p.lathe([(r * .62, 0), (r, h * .42), (r * .92, h * .72), (r * .55, h * .94), (r * .62, h), (0, h * .97)], 8, [0x7f6a5c, 0x8a7463, 0x86705f, 0x7a6455, 0xb7a27c], x, 0, z, ang=60); hoopy = h * .5; p.lathe([(r * 1.0, hoopy), (r * 1.04, hoopy + .03), (r * .98, hoopy + .06)], 8, CORD, x, 0, z)
    for x, y, z, a in ((2.28, 0, .26, .2), (2.30, .27, .22, 1.4), (2.66, 0, .62, .7)): p.push(x, y, z, 0, a); p.blob(.30, [0xcfc0a0, 0xbfae8c, 0xd6c9ac][int(a * 5) % 3], 0, .16, 0, sy=.55, sx=1.2, det=1, lump=.07); p.pop()
@part('waresC', fine=1, seed=273, reach=.3, gutter=.8, ground=True)           # a jar of water, plants in pots
def _(p):
    p.lathe([(.18, 0), (.30, .20), (.32, .42), (.22, .58), (.25, .64), (.19, .62), (0, .56)], 8, [0x7f6a5c, 0x86705f, 0x7a6455, 0x8a7463, 0x8a7463, 0x86a3a6], -2.82, 0, .92, ang=60); pot(p, 1.55, 0, .80, .17, .26, green=6, L=.5); pot(p, -2.45, 0, 1.02, .11, .18, col=0x8d9a94, green=5, L=.32)
# ---- the upper floors
def banner(p, x, y, out): # what is sold here, said by a shape and not by a word: it hangs across the street, so one sees it from far along the quay
    p.push(x, y, 0, 0, -math.pi / 2); p.box(out, .05, .05, TIM, out / 2, 0, 0, bev=0); a, b, h = out - .62, out - .06, 1.62
    for s in (1, -1): P = [(a, -.03), (b, -.03), (b, -h), ((a + b) / 2, -h + .16), (a, -h)]; face(p, [(u, v, .012 * s) for u, v in P], [[0, 1, 2, 3, 4]], (0, 0, s), T3(1.)); m = (a + b) / 2; face(p, [(m + math.cos(k / 8 * TAU) * .19, -.52 + math.sin(k / 8 * TAU) * .19, .02 * s) for k in range(8)], [list(range(8))], (0, 0, s), 0xf0dfb4); face(p, [(m + math.cos(k / 6 * TAU) * .08, -.52 + math.sin(k / 6 * TAU) * .08, .028 * s) for k in range(6)], [list(range(6))], (0, 0, s), T3(1.)); quad(p, *[(u, v, .02 * s) for u, v in ((a, -1.16), (b, -1.16), (b, -1.06), (a, -1.06))][::s], 0xf0dfb4)
    p.pop()
def cheeks(p, z, h=U - .08, w=.24): # the white ends of the side walls between which a gallery lies
    for s in (-1, 1): a, b = sorted((s * 3, s * (3 - w))); quad(p, (a, 0, 0), (b, 0, 0), (b, U, 0), (a, U, 0), T0(1), keep=True); x = s * (3 - w); face(p, [(x, 0, 0), (x, 0, z), (x, h, z), (x, h, 0)], [[0, 1, 2, 3]], (-s, 0, 0), T0(.92))
@part('upA', seed=241, reach=.55, gutter=1, ao=.85)                           # an open gallery along the whole front; behind it a sliding door and a long window, fish scale
def _(p):
    z = -.85; x = 2.76; cheeks(p, z); quad(p, (-x, .05, 0), (x, .05, 0), (x, .05, z), (-x, .05, z), 0x8a7258); face(p, [(-x, U - .10, 0), (x, U - .10, 0), (x, U - .10, z), (-x, U - .10, z)], [[0, 1, 2, 3]], (0, -1, 0), dim(SOFF, .8)); lime(p, -x, x, 0, U - .08, z)
    front(p, 2 * x, .15, .10, dim(TIM, 1.05), 0, -.02, -.03, .015); p.box(2 * x, .20, .15, TIM, 0, U - .60, -.10, bev=.015); quad(p, (-x, U - .42, -.05), (x, U - .42, -.05), (x, U, -.05), (-x, U, -.05), T0(.9))
    p.push(0, 0, z); ring(p, rect(-2.52, -.86, .05, 2.02), rect(-2.42, -.96, .05, 1.92), 0, .08, TIM); leaf(p, 'scale', -2.06, .74, .06, 1.92, .0); leaf(p, 'scale', -1.32, .74, .06, 1.92, .03); window(p, 'scale', -.45, 2.30, .84, 1.74, 0, mull=(.93,), cell=.68); p.pop()
    for q in (-.98, .98): post(p, q, -.10, .05, U - .60, .12, False)
    rail(p, -x, x, -.02, 'scale'); drape(p, 1.86, .87, .95, .56, .03, T3(1.)); banner(p, -2.88, 2.12, 1.22); [lantern(p, q, 1.80, -.34, .17, .5) for q in (-1.87, 1.87)]; leafy(p, -2.2, .92, .04, .62, 5, droop=1.9, w=.17); leafy(p, .35, .88, .04, .50, 5, droop=2., w=.15)
@part('upC', seed=246, reach=.5, gutter=1, ao=.85)                            # a room with one long low window, wave; two of its lower shutters are let down and are shelves
def _(p):
    lime(p, -3, 3, 0, U, 0); window(p, 'wave', -2.45, 2.45, .74, 1.76, .0, .17, mull=(-.82, .82), f=.09); front(p, 6, .10, .06, TIM, 0, -.02, 0, .012)
    for q in (-1.63, 1.63): shelf(p, q, .64, 1.35, .20)
@part('sideQ', seed=230, reach=.4, gutter=.8, ground=True)                    # the side of the lowest floor, 9 m: lime on a foot of stone
def _(p): foot(p, ((-4.5, 4.5),), d=.09); lime(p, -4.5, 4.5, .4, Q, 0)
@part('sideU', seed=234, reach=.4, gutter=1)                                  # the side of an upper floor, 9.45 m: calm lime
def _(p): lime(p, -4.725, 4.725, 0, U, 0)
@part('sideW', seed=235, reach=.4, gutter=1)                                  # the same with a small window high up
def _(p): lime(p, -4.725, 4.725, 0, U, 0); bars(p, .4, 1.05, 1.6, .63, 7)
@part('backQ', seed=244, reach=.5, gutter=.8, ground=True)                    # towards the alley: the kitchen door, a barred window, a jar for the rain
def _(p):
    foot(p, ((-3, -1.7), (-.6, 3))); lime(p, -3, 3, 0, Q, 0); ring(p, rect(-1.8, -.5, 0, 2.1), rect(-1.7, -.6, .02, 2.0), 0, .09, TIM); [front(p, .355, 1.96, .04, [T2(.80), T2(.86), T2(.78)][i], -1.52 + i * .367, .03, 0, .012, sides='') for i in range(3)]
    ring(p, rect(.62, 1.88, 1.12, 1.88), rect(.7, 1.8, 1.2, 1.8), .02, .08, TIM); p.add([(.7, 1.2, .02), (1.8, 1.2, .02), (1.8, 1.8, .02), (.7, 1.8, .02)], [[0, 1, 2, 3]], PAPER_[0], 10, 2, True); [lath(p, [(.7 + (i + 1) * .157, 1.2), (.7 + (i + 1) * .157, 1.8)], .05, .045) for i in range(6)]
    p.lathe([(.22, 0), (.36, .24), (.38, .52), (.27, .72), (.30, .78), (0, .74)], 8, [0x7f6a5c, 0x86705f, 0x7a6455, 0x8a7463, 0x4a4f4c], 2.5, 0, .48, ang=60)
def bars(p, x, y, w, h, n): # a small window with uprights, for sides and backs
    ring(p, rect(x - .08, x + w + .08, y - .08, y + h + .08), rect(x, x + w, y, y + h), .02, .08, TIM); p.add([(x, y, .02), (x + w, y, .02), (x + w, y + h, .02), (x, y + h, .02)], [[0, 1, 2, 3]], PAPER_[1], 10, 2, True); [lath(p, [(x + (i + 1) * w / (n + 1), y), (x + (i + 1) * w / (n + 1), y + h)], .05, .045) for i in range(n)]
@part('backU', seed=245, reach=.5, gutter=1)                                  # a floor seen from the alley: a barred window, and one with a flap on a stick
def _(p):
    lime(p, -3, 3, 0, U, 0)
    bars(p, -1.9, .95, 1.2, .70, 6); bars(p, .7, .95, 1.2, .70, 0); p.push(1.3, 1.72, .08, .95); p.box(1.24, .035, .72, T2(.85), 0, 0, .36, bev=0); p.pop()
    X = (-3.04, -1.7, 0, 1.7, 3.04); e = lambda x: .10 * abs(x / 3) ** 2.6; S = lambda x, t: A3(x, -.34 + .38 * t + e(x) * (1 - .7 * t), .50 * (1 - t)); grid(p, [[S(x, t) for x in X] for t in (0, .34, 1)], (0, 1, 0), [T1(.62)] * 4 + [BED] * 4, 40, True); grid(p, [[S(x, 0) for x in X], [S(x, 0) - A3(0, .12, 0) for x in X]], (0, 0, 1), TIM); grid(p, [[S(x, 0) - A3(0, .12, 0) for x in X], [(x, -.44, 0) for x in X]], (0, -1, 0), dim(SOFF, .8)) # who lives on the next terrace looks down on this side: it has its eaves too, narrower
    [roll(p, [S(x, 0), S(x, 1)], (1, 0, 0), .10, .09, T1(1.05), band=1) for x in [lerp(-2.84, 2.84, i / 8) for i in range(9)]]; [face(p, [S(s * 3.04, 0) - A3(0, .12, 0), S(s * 3.04, 0), S(s * 3.04, 1), A3(s * 3.04, -.44, 0)], [[0, 1, 2, 3]], (s, 0, 0), TIM) for s in (-1, 1)]
# ---- the store: stone below, loading doors one over the other, a hoist; between end walls that rise over the roof like the sides of a barge
def leaves(p, x0, x1, y0, y1, z, n=2, light=.55): # tall doors of boards that slide, with a strip of rope lattice at the top
    w = (x1 - x0) / n
    for i in range(n):
        a = x0 + i * w; k = z + .035 * (i % 2); ring(p, rect(a, a + w, y0, y1), rect(a + .07, a + w - .07, y0 + .07, y1 - light), k, k + .05, TIM); m = max(2, round(w / .24))
        for q in range(m): u, v = lerp(a + .07, a + w - .07, q / m), lerp(a + .07, a + w - .07, (q + 1) / m); quad(p, (u, y0 + .07, k + .01), (v, y0 + .07, k + .01), (v, y1 - light, k + .01), (u, y1 - light, k + .01), T2([.90, .98, .86, 1.02][q % 4]))
        if light > .2: lattice(p, 'rope', a + .07, a + w - .07, y1 - light + .07, y1 - .07, k + .045, .32); front(p, w, .07, .055, TIM, a + w / 2, y1 - light, k, .01, sides='')
        front(p, w - .14, .09, .035, OLD, a + w / 2, y0 + .55, k + .01, .01, sides='')
        for q in range(1, m): u = lerp(a + .07, a + w - .07, q / m); quad(p, (u - .008, y0 + .07, k + .014), (u + .008, y0 + .07, k + .014), (u + .008, y1 - light, k + .014), (u - .008, y1 - light, k + .014), T2(.52)) # the joints
        if w > 1: # a gate for carts: three straps with nails in them, the foot worn pale where it is kicked, a ring to pull it by, a mended board
            for y in (y0 + .22, y0 + .98, y1 - light - .16): p.box(w - .16, .055, .02, IRN, a + w / 2, y, k + .02, bev=0); [(p.push(lerp(a + .14, a + w - .14, j / 4), y + .027, k + .03, math.pi / 2), p.lathe([(.017, 0), (.013, .010), (0, .013)], 5, 0x6d6962, ang=60), p.pop()) for j in range(5)]
            for q in range(m): u, v, h = lerp(a + .07, a + w - .07, q / m) + .012, lerp(a + .07, a + w - .07, (q + 1) / m) - .012, .10 + .07 * ((q * 3 + i) % 3); quad(p, (u, y0 + .07, k + .016), (v, y0 + .07, k + .016), (v, y0 + .07 + h * .8, k + .016), (u, y0 + .07 + h, k + .016), T2(1.16))
            e = a + (w - .20 if i == 0 else .20); p.tube([(e + math.sin(t) * .06, y0 + .80 - math.cos(t) * .07, k + .055) for t in [j / 10 * TAU for j in range(11)]], .011, 5, IRN, cap=False); p.box(.05, .05, .03, IRN, e, y0 + .85, k + .03, bev=.008)
            if i: q = (m // 2 + .5) / m; p.push(lerp(a + .07, a + w - .07, q), y0 + 1.10, k + .018, 0, 0, .02); p.box((w - .14) / m - .015, .46, .018, RAW, bev=.004); p.pop()
@part('quayB', seed=222, reach=.5, ground=True, gutter=.8)                    # a store: stone, a gate of two leaves wide enough for a cart, jars and sacks under the posts
def _(p):
    arcade(p, (-2.86, -1.72, 1.72, 2.86), (-1.15, 1.15)); masonry(p, -3, 3, [0, .52, 1.02, 1.52, 2.02, 2.66], [(-1.42, 1.42, 0, 2.36)], lay=1.05, d=.07); ring(p, rect(-1.52, 1.52, 0, 2.40), rect(-1.36, 1.36, .02, 2.26), 0, .14, TIM); leaves(p, -1.36, 1.36, .04, 2.26, .02, 2, .5); p.box(3.0, .10, .5, STONE1, 0, 0, .22, bev=.03)
    front(p, 6, .22, .10, TIM, 0, Q - .26, J, .015); window(p, 'rope', 1.98, 2.62, 1.30, 1.86, .06, .08, sill=False)
@part('upB', seed=242, reach=.5, gutter=1, ao=.85)                            # a loft: lime, two sliding leaves to load through, a small window of rope lattice on either side
def _(p):
    lime(p, -3, 3, 0, U, 0); ring(p, rect(-1.0, 1.0, .02, 2.24), rect(-.88, .88, .10, 2.12), 0, .11, TIM); leaves(p, -.88, .88, .10, 2.12, .02, 2, .62); front(p, 2.3, .11, .34, TIM, 0, -.03, 0, .02)
    for s in (-1, 1): a, b = sorted((s * 1.45, s * 2.55)); window(p, 'rope', a, b, 1.02, 1.66, 0)
@part('skirtB', seed=264, reach=.45, gutter=1, ao=.8)                         # the eave between two floors of a store: it leaves the middle free, where the goods go up
def _(p): skirt(p, -3, -1.18, n=5, m=3, out=.90, lo=-.50, hi=.36); skirt(p, 1.18, 3, n=5, m=3, out=.90, lo=-.50, hi=.36)
@part('gable', seed=266, reach=.45, gutter=1, ao=.8)                          # the side of a roof that ends over a wall: a narrow eave along the foot of it, pale strips over the boards, the fish. x = 0 is under the ridge, y = 0 the top of the wall
def _(p):
    a = 4.6; up = lambda x: .16 * abs(x / a) ** 2.6; X = [a * q for q in (-1, -.72, -.36, 0, .36, .72, 1)]; S = lambda x, t: A3(x, .02 + .36 * (.7 * t + .3 * t * t) + up(x) * (1 - .6 * t), .46 * (1 - t))
    grid(p, [[S(x, t) for x in X] for t in (0, .36, 1)], (0, 1, 0), [T1(.62)] * 6 + [BED] * 6, 40, True); eave(p, [S(x, 0) - A3(0, .02, 0) for x in X], [A3(x, -.08, 0) for x in X], (0, 0, 1), 0, .11)
    for i in range(15): x = lerp(-a + .12, a - .12, i / 14); roll(p, [S(x, 0), S(x, 1)], (1, 0, 0), .10, .09, T1(1.05), band=1)
    for s in (-1, 1): face(p, [S(s * a, 0) - A3(0, .13, 0), S(s * a, 0), S(s * a, 1), A3(s * a, -.08, 0)], [[0, 1, 2, 3]], (s, 0, 0), TIM)
    H_ = lambda x: 3.25 * rise(1 - abs(x) / 5.4) - .22                      # boards with pale strips over the joints: a gable belongs to the roof, not to the wall
    for x in (-2.8, -1.4, 0, 1.4, 2.8): m = H_(x) - (.55 if x == 0 else 0); face(p, [(x - .055, .34, .035), (x + .055, .34, .035), (x + .055, m, .035), (x - .055, m, .035)], [[0, 1, 2, 3]], (0, 0, 1), PALE)
    m = 1.42; face(p, [(-2.62, m, .05), (2.62, m, .05), (2.50, m + .14, .05), (-2.50, m + .14, .05)], [[0, 1, 2, 3]], (0, 0, 1), dim(PALE, .92))
    p.push(0, 2.62, .27, 0, -math.pi / 2); fish(p, 0, 0, 0, 1); p.pop()
@part('endwall', seed=265, reach=.5, gutter=1, ao=.8)                         # stands on the end of a side wall and rises over the roof: lime, .34 thick, with a coping of tiles whose line is that of a barge. x = 0 is its middle, y = 0 the top of the wall
def _(p):
    r = RE; zc = r['z']; Z = [-5.35, -4.6, -3.2, -1.6, 0, .6, 2.2, 3.8, 5.2, 5.95]; top = lambda z: yE(3 * 3.3 / 2.97, max(0, 1 - abs(z - zc) / r['D'])) + .28 + .34 * abs((z - zc) / 5.65) ** 5 - .16 * math.exp(-((z - zc) / 1.1) ** 2); foot_ = lambda z: -.02 if -4.55 < z < 5. else (.42 if abs(z - zc) > 5.4 else .02) - .1
    for s in (-1, 1): grid(p, [[(s * .17, foot_(z), z) for z in Z], [(s * .17, top(z), z) for z in Z]], (s, 0, 0), T0(1), 20, True)
    for i, s in ((0, -1), (-1, 1)): z = Z[i]; quad(p, *[(a, b, z) for a, b in (((-.17, foot_(z)), (.17, foot_(z)), (.17, top(z)), (-.17, top(z)))[::s])], T0(.95)); z1 = Z[1 if i == 0 else -2]; q = [(-.17, foot_(z1), z1), (.17, foot_(z1), z1), (.17, foot_(z), z), (-.17, foot_(z), z)]; face(p, q, [[0, 1, 2, 3]], (0, -1, 0), T0(.7)); [p.box(.38, .16, .20 + .14 * k, STONE1, 0, -.12 + .17 * k - .1, (z1 if s > 0 else z1) + s * (.02 + .07 * k), bev=0) for k in range(3)]
    for s in (-1, 1): G = [[(s * .34, top(z) - .06, z) for z in Z], [(s * .02, top(z) + .20, z) for z in Z]]; grid(p, G, (s, 1, 0), BED, 40, True); grid(p, [G[0], [(s * .15, top(z) - .10, z) for z in Z]], (0, -1, 0), SOFF); [roll(p, [(s * .36, top(z) - .05, z), (s * .04, top(z) + .20, z)], (0, 0, 1), .10, .08, T1(1)) for z in [lerp(Z[0] + .1, Z[-1] - .1, i / 15) for i in range(16)]]
    ridge(p, [(0, top(z) + .16, z) for z in Z], (1, 0, 0), .62)
@part('hoist', fine=1, seed=263, reach=.3, gutter=1)                                  # .3 x .6 x 2.4: out of the wall at z = 0 along +z. It ends in a wooden fist that holds the rope
def _(p):
    p.box(.20, .24, 1.62, TIM, 0, -.12, .74, bev=0); bracket(p, 0, -.12, .52, .50, 0, .12)
    p.push(0, 0, 1.56); p.box(.27, .27, .20, PALE, 0, -.135, .20, bev=.05)
    for i in range(4): p.box(.075, .25, .14, dim(PALE, 1.05 if i % 2 else .96), -.105 + i * .07, -.125 + .008 * (i in (1, 2)), .33, bev=.030)
    p.push(.13, -.03, .24, .2, 0, .5); p.box(.075, .075, .24, dim(PALE, 1.03), 0, -.06, .06, bev=0); p.pop(); p.pop()
    p.tube([[0, .10, 1.83], [0, -1.5, 1.85]], .020, 3, CORD, cap=False); p.tube([[0, -1.48, 1.85], [0, -1.62, 1.85], [.08, -1.70, 1.85], [.13, -1.58, 1.85]], [.02, .024, .022, .008], 4, IRN); p.tube([[0, .14, 1.80], [0, .13, .1]], .018, 3, CORD, cap=False)
# ---- the balcony that hangs, and what goes from house to house
@part('gallery', seed=262, reach=.45, gutter=1, ao=.85)                       # 6 x 2.6 x 1, on a front with a long window, at its floor, in place of the eave. A deck with the sheer of a boat, a rail of rope, plants under it, an awning over it
def _(p):
    z = .92; x = 2.92; n = 8; X = [lerp(-x, x, i / n) for i in range(n + 1)]; e = lambda q: .12 * abs(q / x) ** 2.4; [grid(p, [[(q, e(q) + a, z0) for q in X], [(q, e(q) + b, z1) for q in X]], d, c) for a, b, z0, z1, d, c in ((.0, .0, 0, z + .04, (0, 1, 0), 0x8a7258), (-.16, .0, z + .04, z + .04, (0, 0, 1), dim(TIM, 1.05)), (-.16, -.16, 0, z + .04, (0, -1, 0), dim(SOFF, .8)))]
    rail(p, -x, x, z, 'rope', .10, .88, .12, posts=(-x + .04, 0, x - .04)); [face(p, [(s * x, .0, 0), (s * x, .0, z), (s * x, .98, z), (s * x, .98, 0)], [[0, 1, 2, 3], [3, 2, 1, 0]][:1], (s, 0, 0), dim(TIM, .9)) or face(p, [(s * x, .0, 0), (s * x, .0, z), (s * x, .98, z), (s * x, .98, 0)], [[0, 1, 2, 3]], (-s, 0, 0), dim(TIM, .8)) for s in (-1, 1)]
    for q in (-2.6, -.9, .9, 2.6): bracket(p, q, -.14, .86, .66, 0, .12)
    for q, L in ((-2.1, .7), (-.2, .55), (1.7, .75)): leafy(p, q, .92, z + .03, L * .8, 5, droop=2., w=.17)
    for q in (-1.4, .6, 2.2): leafy(p, q, -.16, .5, .6, 5, droop=2.2, w=.14)
    A = [[(lerp(-2.5, 2.5, i / 6), 2.30 - .10 * math.sin(i / 6 * math.pi) * k - .34 * k, .06 + 1.22 * k) for i in range(7)] for k in (0, .5, 1)]; grid(p, A, (0, 1, 0), [T3(1), T3(1), T3(.82), T3(.82), T3(1), T3(1)] * 2, 40); grid(p, [[(a, b - .02, c) for a, b, c in q] for q in A], (0, -1, 0), T3(.7), 40); grid(p, [A[2], [(a, b - .22, c + .01) for a, b, c in A[2]]], (0, 0, 1), T3(1.05)); [bar(p, s * 2.5, 1.92, s * 2.5, .95, .035, 1.24, 1.26, RAW) for s in (-1, 1)]
@part('housebridge', seed=266, reach=.5, gutter=1, ao=.85)                    # a covered way from house to house, 3.2 long over the lane (x), 1.7 wide: y = 0 is its floor. Under it the bottom of a boat, over it a roof
def _(p):
    a, w = 1.6, .85; n = 6; X = [lerp(-a, a, i / n) for i in range(n + 1)]; e = lambda x: .16 * abs(x / a) ** 2.4; arch = lambda x: .20 * (1 - (x / a) ** 2)
    grid(p, [[(x, arch(x), -w) for x in X], [(x, arch(x), w) for x in X]], (0, 1, 0), 0x8a7258)
    B = [(w + .03, -.02), (w * .8, -.34), (0, -.48), (-w * .8, -.34), (-w - .03, -.02)]; [grid(p, [[(x, arch(x) + b0[1], b0[0]) for x in X], [(x, arch(x) + b1[1], b1[0]) for x in X]], (0, -1, b0[0] + b1[0]), [dim(TIM, 1.05), dim(TIM, .9), dim(TIM, .9), dim(TIM, 1.05)][k]) for k, (b0, b1) in enumerate(zip(B, B[1:]))]
    for s in (-1, 1):
        p.push(0, .16, s * w, 0, 0 if s > 0 else math.pi); rail(p, -a, a, 0, 'wave', .0, .78, .0); [front(p, .10, 2.02, .10, TIM, q, -.12, -.05, .012, sides='lr') for q in (-a + .06, 0, a - .06)]; front(p, 2 * a, .16, .10, TIM, 0, 1.78, -.05, .012, sides='tb'); drape(p, .8 * s, .80, .7, .46, .06, T3(1)); p.pop()
        S = lambda x, t: A3(x, 1.86 + .74 * rise(t) + e(x) * 1.5, s * (w + .42) * (1 - t)); X2 = [lerp(-a - .1, a + .1, i / 4) for i in range(5)]; grid(p, [[S(x, t) for x in X2] for t in (0, .5, 1)], (0, 1, 0), BED, 40, True); [roll(p, [S(lerp(-a, a, i / 8), t) for t in (0, .5, .96)], (1, 0, 0), disc=T1(1.05)) for i in range(9)]; eave(p, [S(x, 0) - A3(0, .02, 0) for x in X2], [A3(x, 1.95, s * w) for x in X2], (0, 0, s), 6, .12)
    ridge(p, [(x, 2.56 + e(x) * 1.5, 0) for x in [lerp(-a - .1, a + .1, i / 6) for i in range(7)]], k=.8)
@part('sunsail', seed=267, reach=.4, gutter=1)                                # an old sail with its battens, let out from a house over the quay: 3.6 x 2.6, y = 0 is the paving, z = 0 the posts of the house. T0 is its colour
def _(p):
    n, m = 6, 4; P = lambda i, k: (lerp(-1.8, 1.8, i / n) * (1 - .06 * k / m), 2.52 - .62 * k / m - .16 * math.sin(i / n * math.pi) * math.sin(k / m * math.pi) - (.10 * math.sin(i / n * math.pi) if k == m else 0), 2.6 * k / m); G = [[P(i, k) for i in range(n + 1)] for k in range(m + 1)]; c = [[T0(1), T0(.90)][k % 2] for k in range(m) for i in range(n)]
    grid(p, G, (0, 1, 0), c, 50); p.ch[-1][4] = 3; grid(p, [[(x, y - .015, z) for x, y, z in g] for g in G], (0, -1, 0), [dim(q, .74) for q in c], 50); p.ch[-1][4] = 3
    for k in range(m + 1): p.tube([A3(*P(i, k)) + A3(0, .03, 0) for i in (0, 2, 4, 6)], .028, 4, RAW)
    for s in (0, n): q = P(s, m); p.tube([[q[0], 0, q[2] + .05], [q[0], q[1] + .22, q[2]]], [.05, .042], 5, RAW); p.lathe([(.16, 0), (.15, .10), (.06, .16)], 6, STONE1, q[0], 0, q[2] + .05); rope(p, [A3(*P(s, 0)) + A3(0, .03, 0), A3(*P(s, 0)) + A3(0, .22, -.1)], .015, 3)
@part('washpole', seed=268, reach=.3, gutter=1)                               # a pole of bamboo from house to house, 3.4 long (x), with what was washed today. y = 0 is the pole
def _(p):
    p.tube([[-1.7, .02, 0], [0, -.05, 0], [1.7, .02, 0]], .028, 5, 0xb39b62)
    for x, w, h, c in ((-1.12, .58, 1.05, T0(1)), (-.42, .50, .72, T1(1)), (.22, .56, 1.2, T0(.94)), (.95, .62, .86, T2(1))):
        V = [[(x - w / 2, -.05, .03 * s), (x + w / 2, -.05, .03 * s), (x + w / 2 + p.j(.04), -h * .6, .09 * s), (x - w / 2 + p.j(.04), -h * .6, .07 * s), (x + w / 2 + p.j(.06), -h, .05 * s), (x - w / 2 + p.j(.06), -h * .95, .06 * s)] for s in (1, -1)]; p.add(V[0], [[3, 2, 1, 0], [5, 4, 2, 3]], c, 50, 3); p.add(V[1], [[0, 1, 2, 3], [3, 2, 4, 5]], dim(c, .86), 50, 3)
# ---- the corner house
@part('upD', seed=247, reach=.5, gutter=1, ao=.85)                            # the last floor of a corner house: a window that leaves room for the lantern room at its corner
def _(p): lime(p, -3, 3, 0, U, 0); window(p, 'wave', -1.72, 1.72, .78, 1.74, .0, .15, mull=(0,)); front(p, 6, .10, .06, TIM, 0, -.02, 0, .012); drape(p, .9, .72, .8, .5, .30, T3(1))
@part('skirtK', seed=269, reach=.45, gutter=1, ao=.8)                         # the tall eave round the corner: its origin is the middle of the front (6.45 wide), it goes on along the right side to the back
def _(p): skirt(p, -3.225, 3.225, c1=True, n=17, out=1.05, hi=.44); p.push(3.225, 0, -3.0, 0, math.pi / 2); skirt(p, -3, 6.45, c0=True, n=23, m=13, out=1.05, hi=.44, own=False); p.pop()
@part('sideK', seed=236, reach=.4, gutter=.8, ground=True)                    # what is left of the side of a corner house, 3 m: a round window, as high as a person
def _(p): foot(p, ((-1.5, 1.5),), d=.09); lime(p, -1.5, 1.5, .4, Q, 0); moon(p, 0, 1.62, .72)
def moon(p, x, y, r, z=0., kind='wave', n=14): # a round window, seldom: one for each corner house, two for each Aunt
    C = [(x + math.cos(i / n * TAU) * r, y + math.sin(i / n * TAU) * r) for i in range(n)]; ring(p, grow(C, .12), C, z + .02, z + .11, TIM, back=z); flat(p, C, z + .02, PAPER_[0], 2)
    for k in (-.62, -.22, .22, .62): h = math.sqrt(1 - k * k) * r; lath(p, [(x + k * r, y - h), (x + k * r, y + h)], z + .05, .045)
    for k in (-.55, -.18, .18, .55): h = math.sqrt(1 - k * k) * r * .97; lath(p, [(x + lerp(-h, h, i / 8), y + k * r + .07 * math.sin(i / 8 * TAU * 1.5)) for i in range(9)], z + .056, .045)
@part('sideKU', seed=237, reach=.4, gutter=1)
def _(p): lime(p, -1.725, 1.725, 0, U, 0); window(p, 'rope', -.75, .75, .98, 1.62)
@part('underK', seed=238, reach=.5, gutter=1)                                 # the post under the corner: origin is the corner of the lowest floor at the height of the next
def _(p):
    d = J - .10; post(p, d, d, -Q, -.78, .19, True, ()); face(p, [(0, -.56, 0), (J, -.56, 0), (J, -.56, J), (0, -.56, J)], [[0, 1, 2, 3]], (0, -1, 0), dim(SOFF, .75)); p.box(.5, .22, .18, TIM, d - .20, -.78, d, bev=0); p.box(.18, .22, .5, TIM, d, -.78, d - .20, bev=0)
    for a, b, o in (((0, J), (J, J), (0, 0, 1)), ((J, J), (J, 0), (1, 0, 0))): face(p, [(a[0], -.58, a[1]), (b[0], -.58, b[1]), (b[0], 0, b[1]), (a[0], 0, a[1])], [[0, 1, 2, 3]], o, T0(.92))
@part('bay', seed=248, reach=.5, gutter=1, ao=.85)                            # the lantern room on the corner of the last floor: its origin is that corner. Paper all round, a roof of its own above the other
def _(p):
    r, a0, m = 1.16, math.radians(22.5), 8; p.push(-.22, 0, -.22); ap = r * math.cos(a0); wd = 2 * r * math.sin(a0); H = U + .55
    for k in range(m):
        p.push(0, 0, 0, 0, k * TAU / m); w = wd / 2; quad(p, (-w, -.4, ap), (w, -.4, ap), (w, .86, ap), (-w, .86, ap), T0(1)); quad(p, (-w, .86, ap), (w, .86, ap), (w, H, ap), (-w, H, ap), T0(1))
        if k in (0, 1, 2): p.push(0, 0, ap); ring(p, rect(-w + .03, w - .03, .80, 2.04), rect(-w + .11, w - .11, .88, 1.96), .02, .09, TIM); lattice(p, 'scale', -w + .11, w - .11, .88, 1.96, .055, .46); p.pop()
        front(p, wd, .12, .06, TIM, 0, H - .5, ap, .01, sides='b'); p.pop()
    pr = lambda t: (lerp(1.74, .10, t), H - .30 + 1.75 * (.55 * t + .45 * t * t))
    for k in range(m):
        a, b = (k - .5) * TAU / m, (k + .5) * TAU / m; at = lambda q, t: (lambda R, y: A3(math.sin(q) * R, y, math.cos(q) * R))(pr(t)[0], pr(t)[1] + .16 * (abs(q - (a + b) / 2) / (TAU / m / 2)) ** 3 * (1 - t) ** 2)
        def P(u, t): A_, B_ = at(a, t), at(b, t); q = A_ + (B_ - A_) * u; q[1] = pr(t)[1] + .20 * abs(2 * u - 1) ** 3 * (1 - t) ** 2; return q
        o = A3(math.sin((a + b) / 2), 0, math.cos((a + b) / 2)); s = A3(o[2], 0, -o[0]); grid(p, [[P(u, t) for u in (0, .5, 1)] for t in (0, .22, .6, 1)], o + A3(0, 1, 0), [T1(.62)] * 2 + [BED] * 4, 40, True); eave(p, [P(u, 0) - A3(0, .02, 0) for u in (0, .5, 1)], [o * ap + s * (w_ * wd / 2) + A3(0, H - .34, 0) for w_ in (-1, 0, 1)], o, 0, .12)
        for u, tt in ((.16, .42), (.5, .94), (.84, .42)): roll(p, [P(u, 0), P(u, .22), P(lerp(u, .5, tt * .35 if u != .5 else 0), tt)] if tt > .5 else [P(u, 0), P(lerp(u, .5, tt * .35), tt)], s, .10, .09, T1(1.05), band=1)
        c = P(1, 0); d = A3(math.sin(b), 0, math.cos(b)); horn(p, [c + d * .24 + A3(0, .20, 0), c + d * .06 + A3(0, .05, 0), P(1, .22) + A3(0, .04, 0), P(1, .98) + A3(0, .03, 0)], .08, .13)
    p.lathe([(.16, H + 1.36), (.10, H + 1.62), (.08, H + 1.78), (.30, H + 1.88), (.41, H + 2.04), (.35, H + 2.04), (.25, H + 1.95), (0, H + 1.94)], 8, [dim(TILE, .8), T1(1), dim(TILE, .9), T1(.9), T1(1.1), T1(.7), 0x86a3a6], ang=40); p.pop()
# ---- the houses round the Twelfth: nobody has lived in them for eleven years, and every spring somebody comes and paints their shutters. T2 is the paint, T3 the lighter coat on battens and rims. No lamp, no paper, no pot
def shut(p, x0, x1, y0, y1, z=.0, n=2, frame=True, hook=True): # a window with its shutters closed: boards that do not quite meet, two battens on each, an iron hook over the middle
    if frame: ring(p, rect(x0 - .09, x1 + .09, y0 - .09, y1 + .09), rect(x0, x1, y0, y1), z, z + .09, TIM); front(p, x1 - x0 + .36, .07, .20, TIM, (x0 + x1) / 2, y0 - .16, z, .015)
    w = (x1 - x0) / n; k = z + .035
    for i in range(n):
        a = x0 + i * w + .012; b = a + w - .024; m = max(2, round((b - a) / .19)); t = [.93, 1.05, .87, 1.0, .96]
        for q in range(m): u, v = lerp(a, b, q / m), lerp(a, b, (q + 1) / m); quad(p, (u, y0 + .015, k), (v, y0 + .015, k), (v, y1 - .015, k), (u, y1 - .015, k), T2(t[(q * 2 + i * 3) % 5])); (quad(p, (u - .006, y0 + .015, k + .003), (u + .006, y0 + .015, k + .003), (u + .006, y1 - .015, k + .003), (u - .006, y1 - .015, k + .003), T2(.5)) if q else None)
        for y in (y0 + (y1 - y0) * .17, y0 + (y1 - y0) * .76): front(p, b - a - .05, .085, .03, T3(1.), (a + b) / 2, y, k, .008, sides='')
        e = a + .03 if i % 2 == 0 else b - .03                                  # the hinges are on the outside
        for y in (y0 + (y1 - y0) * .19, y0 + (y1 - y0) * .78): front(p, .16, .035, .012, IRN, e + (.07 if i % 2 == 0 else -.07), y, k + .03, 0, sides='')
    if hook and n > 1: x = x0 + w; p.tube([(x - .13, y0 + (y1 - y0) * .50, k + .02), (x, y0 + (y1 - y0) * .515, k + .035), (x + .12, y0 + (y1 - y0) * .50, k + .02)], .011, 5, IRN, cap=False)
@part('quayE', seed=281, reach=.5, ground=True, gutter=.8)                    # five leaves, all shut, and a bar of grey wood across them in two iron hooks; what drips when one paints lies on the step
def _(p):
    arcade(p, lamps=()); foot(p, ((-3, -2.60), (1.32, 3))); lime(p, -3, 3, 0, Q - .5, 0, ((-2.60, 1.32, 0, 2.16),)); ring(p, rect(-2.70, 1.42, 0, 2.26), rect(-2.60, 1.32, .06, 2.16), 0, .10, TIM); quad(p, (-2.6, .03, .005), (1.32, .03, .005), (1.32, 2.16, .005), (-2.6, 2.16, .005), OLD, keep=True); w = 3.92 / 5
    for i in range(5): shut(p, -2.6 + i * w + .02, -2.6 + (i + 1) * w - .02, .07, 2.14, .0 + .012 * (i % 2), 1, False)
    p.box(4.3, .15, .085, 0x9a8a72, -.64, 1.02, .15, bev=.018)
    for x in (-2.30, 1.02): p.tube([(x, 1.00, .06), (x, .985, .24), (x, 1.10, .255), (x, 1.16, .245)], .020, 6, IRN)
    shut(p, 1.72, 2.62, 1.02, 1.80); p.box(4.1, .16, .46, STONE1, -.64, 0, .28, bev=.03)
    for i in range(16): x, z, r = -2.5 + 3.75 * ((i * .618) % 1), .16 + .34 * ((i * .377 + .2) % 1), .012 + .020 * ((i * .73) % 1); p.add([(x + math.cos(k / 6 * TAU) * r * 1.2, .1635, z + math.sin(k / 6 * TAU) * r) for k in range(6)], [[5, 4, 3, 2, 1, 0]], T2(1.05) if i % 3 else T3(1.), 10)
@part('upE', seed=282, reach=.5, gutter=1, ao=.85)                            # two wide windows with their shutters closed, and under the eave the pole washing hung on
def _(p):
    lime(p, -3, 3, 0, U, 0); front(p, 6, .10, .06, TIM, 0, -.02, 0, .012)
    for x in (-1.45, 1.45): shut(p, x - .78, x + .78, .70, 1.86)
    for x in (-2.72, 0, 2.72): bracket(p, x, 2.06, .34, .20, .0, .05, TIM, .06)
    p.tube([(-2.95, 2.10, .30), (0, 2.085, .30), (2.95, 2.10, .30)], .026, 6, 0x9a8a72)
@part('backQE', seed=283, reach=.5, gutter=.8, ground=True)                   # the kitchen door nailed up with one board, the window shut
def _(p):
    foot(p, ((-3, -1.7), (-.6, 3))); lime(p, -3, 3, 0, Q, 0); ring(p, rect(-1.8, -.5, 0, 2.1), rect(-1.7, -.6, .02, 2.0), 0, .09, TIM); shut(p, -1.7, -.6, .04, 2.0, .0, 1, False); p.push(-1.15, 1.30, .10, 0, 0, .13); p.box(1.5, .15, .03, 0x9a8a72, bev=.008); p.pop(); shut(p, .70, 1.80, 1.14, 1.90)
@part('backUE', seed=284, reach=.5, gutter=1)                                 # a floor from behind: two shut windows, the narrow eave
def _(p):
    lime(p, -3, 3, 0, U, 0); shut(p, -1.9, -.7, .86, 1.72); shut(p, .7, 1.9, .86, 1.72)
    X = (-3.04, -1.7, 0, 1.7, 3.04); e = lambda x: .10 * abs(x / 3) ** 2.6; S = lambda x, t: A3(x, -.34 + .38 * t + e(x) * (1 - .7 * t), .50 * (1 - t)); grid(p, [[S(x, t) for x in X] for t in (0, .34, 1)], (0, 1, 0), [T1(.62)] * 4 + [BED] * 4, 40, True); grid(p, [[S(x, 0) for x in X], [S(x, 0) - A3(0, .12, 0) for x in X]], (0, 0, 1), TIM); grid(p, [[S(x, 0) - A3(0, .12, 0) for x in X], [(x, -.44, 0) for x in X]], (0, -1, 0), dim(SOFF, .8))
    [roll(p, [S(x, 0), S(x, 1)], (1, 0, 0), .10, .09, T1(1.05), band=1) for x in [lerp(-2.84, 2.84, i / 8) for i in range(9)]]; [face(p, [S(s * 3.04, 0) - A3(0, .12, 0), S(s * 3.04, 0), S(s * 3.04, 1), A3(s * 3.04, -.44, 0)], [[0, 1, 2, 3]], (s, 0, 0), TIM) for s in (-1, 1)]
