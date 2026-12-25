"""The houses of the river city: the older, richer cousins of the delta's. The lowest floor stands back behind a row of posts, open to the quay; the upper floors live outside, on galleries and behind long lattice windows; every floor has an eave of tiles, so that a tall house is a stack of roofs. Boatbuilders made them: ridge and eave rise to both ends like the sheer of a hull, and the ridge ends in a cup that fills with rain and tips.
A front is 6 m wide; x = 0 is its middle, y = 0 the floor it stands on, z = 0 the plane of its wall, and it looks along +z. T0 is the lime, T1 the glaze of the basin."""
from family import *
# ---- roofs. y = 0 is the top of the wall
RE = dict(W=3.30, D=5.55, z=.30, h=2.55, y=-.24, L=.44)                      # ridge along the quay
RG = dict(W=3.42, D=5.55, z=.30, h=2.55, y=-.24, L=.62, V=2.15, G=1.95)      # the same with all four sides sloped and a small gable high up on the left and right
def liftE(x): return RE['L'] * abs(x / RE['W']) ** 2.5
def yE(x, t): return RE['y'] + RE['h'] * rise(t) + liftE(x) * (1 - .22 * t)
def yG(x, z): # z from the middle of the roof
    r = RG; dz, dx = r['D'] - abs(z), r['W'] - abs(x); d = min(dz, dx) if abs(x) > r['V'] else dz; t = max(0, d) / r['D']; u = abs(x) / max(r['W'] - d, .01) if dz <= dx or abs(x) <= r['V'] else abs(z) / max(r['D'] - d, .01); k = max(0, 1 - d / 1.9)
    return r['y'] + r['h'] * rise(t) + r['L'] * k * k * min(1, u) ** 4 + .20 * (abs(x) / r['V']) ** 2.5 * (1 - k) * min(1, 1)
def verge(p, P, s, th=.20): # the board under the edge of a roof that ends over a gable
    P = [np.array(q, float) for q in P]; d = A3(0, th, 0); grid(p, [P, [q - d for q in P]], (s, 0, 0), dim(TIM, .95)); grid(p, [[q - d for q in P], [q - d - A3(s * .30, 0, 0) for q in P]], (0, -1, 0), dim(SOFF, .8))
@part('roofE', seed=252, reach=.5, gutter=1, ao=.8)                           # ridge along the quay: 6.6 wide, from z = -5.25 to 5.85. The front wall under it stands at 4.95, the back one at -4.5
def _(p):
    r = RE; W, D, zc = r['W'], r['D'], r['z']; S = lambda x, s, t: A3(x, yE(x, t), zc + s * D * (1 - t)); X = [W * q for q in (-1, -.86, -.66, -.36, 0, .36, .66, .86, 1)]
    for s, n, st in ((1, 17, 3), (-1, 13, 2)):
        grid(p, [[S(x, s, t) for x in X] for t in (0, .3, .65, 1.)], (0, 1, 0), BED, 40, True)
        for i in range(n): x = ((i + .5) / n * 2 - 1) * (W - .06); roll(p, [S(x, s, t) for t in ([0, .34, .67, .97] if st == 3 else [0, .5, .97])], (1, 0, 0), disc=T1(1.) if s > 0 else None)
        for i in range(n - 1) if s > 0 else (): x = ((i + 1) / n * 2 - 1) * (W - .06); q = S(x, s, 0); face(p, [q + A3(-.10, .02, .03), q + A3(.10, .02, .03), q + A3(0, -.13, .035)], [[0, 1, 2]], (0, 0, 1), dim(TILE, 1.1))
        zw = 4.95 if s > 0 else -4.5; tw = 1 - abs(zw - zc) / D; eave(p, [S(x, s, 0) - A3(0, .02, 0) for x in X], [A3(x, yE(x, tw) - .20, zw) for x in X], (0, 0, s), 11 if s > 0 else 0)
        for e in (-1, 1): verge(p, [S(e * W, s, t) for t in (0, .33, .67, 1)], e)
    for e in (-1, 1): Z = [-4.5, -2.2, zc, 2.8, 4.95]; V = [(e * 3, 0, z) for z in Z] + [(e * 3, yE(3, 1 - abs(z - zc) / D) - .06, z) for z in Z]; face(p, V, [[i, i + 1, i + 6, i + 5] for i in range(4)], (e, 0, 0), T0(.98), 10, True)
    V = [(-3, 0, 4.95), (3, 0, 4.95)]; tw = 1 - (4.95 - zc) / D; quad(p, (-3, -.02, 4.95), (3, -.02, 4.95), (3, yE(0, tw), 4.95), (-3, yE(0, tw), 4.95), T0(.9)); quad(p, (3, -.02, -4.5), (-3, -.02, -4.5), (-3, .3, -4.5), (3, .3, -4.5), T0(.9))
    ridge(p, [(x, yE(x, 1) - .03, zc) for x in X])
@part('roofG', seed=251, reach=.5, gutter=1, ao=.8)                           # the same size, but sloped to all four sides, its corners lifted, with a small gable high up on the left and on the right
def _(p):
    r = RG; W, D, zc, V0, G = r['W'], r['D'], r['z'], r['V'], r['G']; H = W - V0; S = lambda x, z: A3(x, yG(x, z), z + zc); q9 = (-1, -.88, -.66, -.34, 0, .34, .66, .88, 1)
    for s, n in ((1, 17), (-1, 13)):
        lim = lambda d: W - min(d, H); grid(p, [[S(a * lim(d), s * (D - d)) for a in q9] for d in (0, .55, H, 3.2, D)], (0, 1, 0), BED, 40, True)
        for i in range(n):
            x = ((i + .5) / n * 2 - 1) * (W - .10); m = D * .97 if abs(x) < V0 - .05 else W - abs(x) - .04
            if m > .12: roll(p, [S(x, s * (D - d)) for d in ([0, 1.0, 2.8, m] if m > 2 else [0, m])], (1, 0, 0), disc=T1(1.) if s > 0 else None)
        for i in range(n - 1) if s > 0 else (): x = ((i + 1) / n * 2 - 1) * (W - .10); q = S(x, s * D); face(p, [q + A3(-.10, .02, .03), q + A3(.10, .02, .03), q + A3(0, -.13, .035)], [[0, 1, 2]], (0, 0, 1), dim(TILE, 1.1))
        zw = 4.95 if s > 0 else -4.5; X = [W * a for a in q9]; eave(p, [S(x, s * D) - A3(0, .02, 0) for x in X], [A3(x * .88, yG(x * .8, zw - zc) - .16, zw) for x in X], (0, 0, s), 11 if s > 0 else 0)
        for e in (-1, 1): verge(p, [S(e * V0, s * (D - d)) + A3(0, .01, 0) for d in (H, 2.6, 4., D)], e, .18)
    for e in (-1, 1):
        q7 = (-1, -.90, -.60, 0, .60, .90, 1); grid(p, [[S(e * (W - d), a * (D - d)) for a in q7] for d in (0, .6, H)] + [[S(e * V0, a * (D - H)) + A3(-e * .25, .16, 0) for a in q7]], (0, 1, 0), BED, 40, True); n = 20
        for i in range(n):
            z = ((i + .5) / n * 2 - 1) * (D - .12); m = min(H + .1, D - abs(z) - .04)
            if m > .15: a, b = S(e * W, z), S(e * (W - min(m, H)), z); roll(p, [a, b + (A3(-e * .12, .07, 0) if m > H else 0)], (0, 0, 1))
        Z = [D * a for a in q7]; eave(p, [S(e * W, z) - A3(0, .02, 0) for z in Z], [A3(e * 3, yG(3, z * .8) - .14, z * .82 + zc * .9) for z in Z], (e, 0, 0))
        zs = [-(D - H), -2.2, 0, 2.2, D - H]; b = yG(V0, D - H) + .12; P = [(e * G, b, z + zc) for z in (zs[0], zs[-1])] + [(e * G, yG(G, z) - .05, z + zc) for z in zs[::-1]]; face(p, P, [list(range(len(P)))], (e, 0, 0), T0(.95), 10, True)
        for s in (-1, 1): c = S(e * W, s * D); o = A3(e, 0, s) / math.sqrt(2); horn(p, [c + o * .34 + A3(0, .26, 0), c + o * .12 + A3(0, .09, 0), c - o * .25 + A3(0, -.01, 0), S(e * (W - .75), s * (D - .75)) + A3(0, .05, 0), S(e * V0, s * (D - H)) + A3(0, .07, 0)])
    X = [G * 1.09 * a for a in (-1, -.6, -.2, .2, .6, 1)]; ridge(p, [(x, yG(x, 0) - .03, zc) for x in X])
def skirt(p, x0, x1, c0=False, c1=False, n=15, m=9, out=.95):
    """An eave of tiles between two floors; y = 0 is the floor above. c0, c1: it goes on round a corner there."""
    mid, a = (x0 + x1) / 2, (x1 - x0) / 2; b0, b1 = x0 - (out if c0 else .06), x1 + (out if c1 else .06); e = lambda x: .17 * abs(min(1.4, abs(x - mid) / a)) ** 2.6 + (.16 * max(0, (x - x1 + .5) / (out + .5)) ** 2 if c1 else 0) + (.16 * max(0, (x0 + .5 - x) / (out + .5)) ** 2 if c0 else 0)
    Y = lambda x, t: -.52 + .46 * rise(t) + e(x) * (1 - .75 * t); L = lambda t: (b0 + (out * t if c0 else 0), b1 - (out * t if c1 else 0)); S = lambda x, t: A3(x, Y(x, t), out * (1 - t)); k = 6
    grid(p, [[S(lerp(*L(t), i / k), t) for i in range(k + 1)] for t in (0, .5, 1)], (0, 1, 0), BED, 40, True)
    for i in range(n):
        x = lerp(b0 + .04, b1 - .04, (i + .5) / n); t = min(1, (x - b0) / out if c0 else 1, (b1 - x) / out if c1 else 1)
        if t > .15: roll(p, [S(x, 0), S(x, t * .5), S(x, t)] if False else [S(x, 0), S(x, t)], (1, 0, 0), disc=T1(1.05))
    for i in range(1, n): x = lerp(b0 + .04, b1 - .04, i / n); q = S(x, 0); face(p, [q + A3(-.10, .02, .03), q + A3(.10, .02, .03), q + A3(0, -.12, .035)], [[0, 1, 2]], (0, 0, 1), dim(TILE, 1.1))
    X = [lerp(b0, b1, i / k) for i in range(k + 1)]; I = [lerp(x0, x1, i / k) for i in range(k + 1)]; eave(p, [S(x, 0) - A3(0, .02, 0) for x in X], [A3(x, Y(x, 1) - .26, 0) for x in I], (0, 0, 1), m, .13, .7); front(p, x1 - x0, .20, .09, TIM, mid, -.62, 0, .015, sides='b')
    grid(p, [[(x, Y(x, 1) - .03, .10) for x in I], [(x, Y(x, 1) + .10, .0) for x in I]], (0, .3, 1), T1(.95))
    for c, x, s in ((c0, b0, -1), (c1, b1, 1)):
        if not c: verge(p, [S(x, 0), S(x, .5), S(x, 1)], s, .15); face(p, [S(x, 0) - A3(s * .02, .15, 0), S(x, 1) - A3(s * .02, .15, 0), A3(x - s * .02, Y(x, 1) - .42, 0)], [[0, 1, 2]], (s, 0, 0), dim(SOFF, .7))
    if c1: o = A3(1, 0, 1) / math.sqrt(2); c = S(b1, 0); horn(p, [c + o * .28 + A3(0, .22, 0), c + o * .10 + A3(0, .08, 0), c - o * .3 + A3(0, .04, 0), S(b1 - out, 1) + A3(0, .06, 0)], .11, .20)
@part('skirt', seed=260, reach=.45, gutter=1, ao=.8)                          # between two floors: 6.1 wide, .95 out; y = 0 is the floor above, the eave hangs .5 lower
def _(p): skirt(p, -3, 3)
@part('ridge', seed=232, reach=.35, gutter=1)                                 # the end of a ridge: the keel runs on, bends up, and holds a cup that fills with rain, tips and drips. y = 0 is the ridge; it runs out along +z
def _(p):
    P = [A3(0, .05, -.30), A3(0, .07, .10), A3(0, .20, .42), A3(0, .50, .66)]; w = [.12, .115, .09, .06]; h = [.17, .17, .14, .10]; V = [q + A3(a * w[i], b * h[i], 0) for i, q in enumerate(P) for a, b in ((-1, -1), (1, -1), (.8, 1), (-.8, 1))]; F, D, C = [], [], []
    for i in range(3): F += [[i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k] for k in range(4)]; D += [(0, -1, .4), (1, 0, 0), (0, 1, -.4), (-1, 0, 0)]; C += [dim(TILE, .8), dim(TILE, .95), T1(1), dim(TILE, .95)]
    face(p, V, F, D, C, 40); p.push(0, .60, .70, .42); p.lathe([(.05, -.12), (.20, .0), (.25, .16), (.21, .16), (.17, .07), (0, .06)], 8, [T1(.85), T1(1), T1(1.15), T1(.7), 0x86a3a6], ang=40); p.pop()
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
def flatbread(p, x, y, z, r=.21, rx=0., k=1.): p.push(x, y, z, rx); p.lathe([(r * .9, 0), (r, .025), (r * .55, .05), (0, .045)], 7, [0xb07a42, 0xd9a55c, 0xe6bd78], ang=60); p.pop()
def leaf(p, kind, x, w, y0, y1, z, ry=0., panel=.62): # one folding or sliding leaf: boards below, lattice above
    p.push(x, 0, z, 0, ry); f = .055; a = w / 2; ring(p, rect(-a, a, y0, y1), rect(-a + f, a - f, y0 + f, y1 - f), .0, .05, TIM); front(p, w - .06, .07, .045, TIM, 0, y0 + panel, 0, .01, sides=''); quad(p, (-a + f, y0 + f, .012), (a - f, y0 + f, .012), (a - f, y0 + panel, .012), (-a + f, y0 + panel, .012), T2(.92)); lattice(p, kind, -a + f, a - f, y0 + panel + .07, y1 - f, .035, .36 if kind == 'scale' else .22); p.pop()
@part('quayA', seed=205, reach=.5, ground=True, gutter=.8)                    # a baker or any other shop: the front is folded away, a counter stands in it, short cloth hangs over it
def _(p):
    arcade(p); foot(p, ((-3, -2.62), (-1.52, 3))); lime(p, -3, 3, 0, Q - .5, 0, ((-2.62, -1.52, 0, 2.16), (-1.2, 2.62, .46, 2.16)))
    quad(p, (-2.62, .02, .01), (-1.52, .02, .01), (-1.52, 2.16, .01), (-2.62, 2.16, .01), OLD); leaf(p, 'scale', -2.36, .56, .06, 2.14, .02); leaf(p, 'scale', -1.80, .56, .06, 2.14, .05); p.box(1.3, .14, .5, STONE1, -2.07, 0, .30, bev=.03); ring(p, rect(-2.72, -1.42, .0, 2.26), rect(-2.62, -1.52, .0, 2.16), 0, .10, TIM)
    interior(p, -1.2, 2.62, .46, 2.16); ring(p, rect(-1.3, 2.72, .40, 2.26), rect(-1.2, 2.62, .46, 2.16), 0, .10, TIM)
    for y in (1.18, 1.62): p.box(3.7, .05, .34, 0x7a624c, .71, y, -.76, bev=0); [flatbread(p, -.9 + i * .52 + p.j(.05), y + .05 + .19, -.74, .19, 1.25) for i in range(7)]
    p.box(3.86, .07, .62, RAW, .71, .92, .08, bev=.015); front(p, 3.8, .46, .12, T2(.92), .71, .46, .12, .015, sides='')
    for x, n in ((-.80, 3), (-.30, 2), (2.25, 3)):                              # buns steam in towers of baskets
        for k in range(n): p.lathe([(.21, 0), (.215, .13), (.19, .14), (0, .15)] if k == n - 1 else [(.21, 0), (.215, .13), (.20, .14)], 8, [0xc9a869, 0xb08f55, 0xd6bd86], x, .99 + k * .145, .14, ang=40)
    for i, (x, k) in enumerate(((.35, 4), (.86, 3), (1.40, 4), (1.80, 1))):
        for j in range(k): flatbread(p, x + p.j(.03), .99 + j * .05, .14 + p.j(.03), .22)
    curtain(p, -1.2, 2.62, 2.18, .46, .13, 6, [T3(1)])
@part('quayC', seed=223, reach=.5, ground=True, gutter=.8)                    # somebody lives here: five folding leaves, one of them open; a bench, a jar of water, plants
def _(p):
    arcade(p, lamps=(-1.9, 1.9)); foot(p, ((-3, -2.60), (1.32, 3))); lime(p, -3, 3, 0, Q - .5, 0, ((-2.60, 1.32, 0, 2.16),)); interior(p, -2.6, 1.32, .06, 2.16, .7); ring(p, rect(-2.70, 1.42, 0, 2.26), rect(-2.60, 1.32, .06, 2.16), 0, .10, TIM); w = 3.92 / 5
    for i in range(5): x = -2.6 + (i + .5) * w; (leaf(p, 'wave', x, w - .02, .08, 2.14, .02) if i != 3 else leaf(p, 'wave', -2.6 + 4 * w - .02, w - .02, .08, 2.14, .34, -1.25))
    window(p, 'wave', 1.72, 2.62, 1.12, 1.74, 0); p.box(4.1, .16, .46, STONE1, -.64, 0, .28, bev=.03)
    p.box(1.2, .06, .34, RAW, 2.12, .40, .36, bev=.012); [p.box(.08, .40, .28, OLD, 2.12 + s * .48, 0, .36, bev=0) for s in (-1, 1)]
    p.lathe([(.18, 0), (.30, .20), (.32, .42), (.22, .58), (.25, .64), (.19, .62), (0, .56)], 8, [0x7f6a5c, 0x86705f, 0x7a6455, 0x8a7463, 0x8a7463, 0x86a3a6], -2.82, 0, .92, ang=60); pot(p, 1.55, 0, .80, .17, .26, green=6, L=.5); pot(p, -2.45, 0, 1.02, .11, .18, col=0x8d9a94, green=5, L=.32)
# ---- the upper floors
def cheeks(p, z, h=U - .08, w=.24): # the white ends of the side walls between which a gallery lies
    for s in (-1, 1): a, b = sorted((s * 3, s * (3 - w))); quad(p, (a, 0, 0), (b, 0, 0), (b, U, 0), (a, U, 0), T0(1), keep=True); x = s * (3 - w); face(p, [(x, 0, 0), (x, 0, z), (x, h, z), (x, h, 0)], [[0, 1, 2, 3]], (-s, 0, 0), T0(.92))
@part('upA', seed=241, reach=.55, gutter=1, ao=.85)                           # an open gallery along the whole front; behind it a sliding door and a long window, fish scale
def _(p):
    z = -.85; x = 2.76; cheeks(p, z); quad(p, (-x, .05, 0), (x, .05, 0), (x, .05, z), (-x, .05, z), 0x8a7258); face(p, [(-x, U - .10, 0), (x, U - .10, 0), (x, U - .10, z), (-x, U - .10, z)], [[0, 1, 2, 3]], (0, -1, 0), dim(SOFF, .8)); lime(p, -x, x, 0, U - .08, z)
    front(p, 2 * x, .15, .10, dim(TIM, 1.05), 0, -.02, -.03, .015); p.box(2 * x, .20, .15, TIM, 0, U - .60, -.10, bev=.015); quad(p, (-x, U - .42, -.05), (x, U - .42, -.05), (x, U, -.05), (-x, U, -.05), T0(.9))
    p.push(0, 0, z); ring(p, rect(-2.52, -.86, .05, 2.02), rect(-2.42, -.96, .05, 1.92), 0, .08, TIM); leaf(p, 'scale', -2.06, .74, .06, 1.92, .0); leaf(p, 'scale', -1.32, .74, .06, 1.92, .03); window(p, 'scale', -.45, 2.30, .84, 1.74, 0, mull=(.93,)); p.pop()
    for q in (-.98, .98): post(p, q, -.10, .05, U - .60, .12, False)
    rail(p, -x, x, -.02, 'scale'); drape(p, 1.86, .87, .95, .56, .03, T3(1.)); [lantern(p, q, 1.80, -.34, .17, .5) for q in (-1.87, 1.87)]; leafy(p, -1.75, .90, .02, .42, 6, droop=2.); leafy(p, -.35, .88, .02, .32, 5, droop=2.1)
@part('upC', seed=246, reach=.5, gutter=1, ao=.85)                            # a room with one long low window, wave; two of its lower shutters are let down and are shelves
def _(p):
    lime(p, -3, 3, 0, U, 0); window(p, 'wave', -2.45, 2.45, .74, 1.76, .0, .17, mull=(-.82, .82), f=.09); front(p, 6, .10, .06, TIM, 0, -.02, 0, .012)
    for q in (-1.63, 1.63): shelf(p, q, .64, 1.35, .20)
@part('sideQ', seed=230, reach=.4, gutter=.8, ground=True)                    # the side of the lowest floor, 9 m: lime on a foot of stone
def _(p): foot(p, ((-4.5, 4.5),), d=.09); lime(p, -4.5, 4.5, .4, Q, 0)
@part('sideU', seed=234, reach=.4, gutter=1)                                  # the side of an upper floor, 9.45 m: calm lime
def _(p): lime(p, -4.725, 4.725, 0, U, 0)
@part('sideW', seed=235, reach=.4, gutter=1)                                  # the same with a small window high up
def _(p): lime(p, -4.725, 4.725, 0, U, 0); window(p, 'rope', .4, 2.0, 1.05, 1.68)
@part('backQ', seed=244, reach=.5, gutter=.8, ground=True)                    # towards the alley: the kitchen door, a barred window, a jar for the rain
def _(p):
    foot(p, ((-3, -1.7), (-.6, 3))); lime(p, -3, 3, 0, Q, 0); ring(p, rect(-1.8, -.5, 0, 2.1), rect(-1.7, -.6, .02, 2.0), 0, .09, TIM); [front(p, .355, 1.96, .04, [T2(.80), T2(.86), T2(.78)][i], -1.52 + i * .367, .03, 0, .012, sides='') for i in range(3)]
    ring(p, rect(.62, 1.88, 1.12, 1.88), rect(.7, 1.8, 1.2, 1.8), .02, .08, TIM); p.add([(.7, 1.2, .02), (1.8, 1.2, .02), (1.8, 1.8, .02), (.7, 1.8, .02)], [[0, 1, 2, 3]], PAPER_[0], 10, 2, True); [lath(p, [(.7 + (i + 1) * .157, 1.2), (.7 + (i + 1) * .157, 1.8)], .05, .045) for i in range(6)]
    p.lathe([(.22, 0), (.36, .24), (.38, .52), (.27, .72), (.30, .78), (0, .74)], 8, [0x7f6a5c, 0x86705f, 0x7a6455, 0x8a7463, 0x4a4f4c], 2.5, 0, .48, ang=60)
@part('backU', seed=245, reach=.5, gutter=1)                                  # a floor seen from the alley: a barred window, and one with a flap on a stick
def _(p):
    lime(p, -3, 3, 0, U, 0)
    for a in (-1.9, .7): ring(p, rect(a - .08, a + 1.28, .87, 1.73), rect(a, a + 1.2, .95, 1.65), .02, .08, TIM); p.add([(a, .95, .02), (a + 1.2, .95, .02), (a + 1.2, 1.65, .02), (a, 1.65, .02)], [[0, 1, 2, 3]], PAPER_[1], 10, 2, True)
    [lath(p, [(-1.9 + (i + 1) * .171, .95), (-1.9 + (i + 1) * .171, 1.65)], .05, .045) for i in range(6)]; p.push(1.3, 1.72, .08, .95); p.box(1.24, .035, .72, T2(.85), 0, 0, .36, bev=0); p.pop()
