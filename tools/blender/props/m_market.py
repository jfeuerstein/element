"""What stands about in a market or beside a house."""
from kit import *
T = lambda k=1.: ('T0', k)
T1 = lambda k=1.: ('T1', k)
# ------------------------------------------------------------------ jars. The clay is the colour given; a darker glaze runs down from the shoulder and stops in drips
def jar(p, prof, seg=24, glaze=(4, 7), drip=.05, wob=.03, lip=None):
    n = len(prof); g0, g1 = glaze; ph = p.r.random(3) * TAU; cols = [T(.92 if i < g0 else 1) if not g0 <= i < g1 else T(.52) for i in range(n - 1)]; k, low = prof[g0][1], prof[g0 - 1][1]
    Q = curved(prof, 55)[0]; H, R = Q[:, 1], Q[:, 0]; o = np.argsort(H[:int(np.argmax(H)) + 1]); at = lambda h: float(np.interp(h, H[o], R[o]))
    def bend(a, r, h):                                                          # where the glaze stops, the ring of points runs down the belly in drips, and its neighbours give way
        d = drip * (.55 + .45 * math.sin(a * 2 + ph[0])) + drip * .9 * max(0, math.sin(a * 5 + ph[1])) ** 2 + drip * .35 * max(0, math.sin(a * 3 + ph[2])) ** 2; w = max(0, 1 - abs(h - k) / max(.16, 2.2 * drip)); d *= w * w * (3 - 2 * w)
        return (r, h) if d < 1e-4 or h > max(H) * .97 else (r + at(h - d) - at(h), h - d)
    p.lathe(prof, seg, cols, ang=75, wob=wob, bend=bend)
@part('jarA', seed=3, fine=.5, ground=True)                                         # wide, broad in the shoulder, a flared neck
def _(p): jar(p, [(0, .02), (.15, 0), (.19, .02), (.27, .13), (.325, .27), (.335, .36), (.30, .455), (.215, .54), (.155, .575), (.15, .61), (.185, .665), (.205, .685), (.2, .70), (.17, .69), (.135, .62), (.13, .50), (0, .46)], glaze=(6, 9))
@part('jarB', seed=4, fine=.5, ground=True)                                         # tall, with two ears and a cloth tied over its mouth
def _(p):
    jar(p, [(0, .02), (.13, 0), (.165, .015), (.215, .16), (.26, .36), (.27, .52), (.235, .66), (.165, .74), (.14, .765), (.14, .80), (0, .82)], glaze=(6, 9), drip=.07)
    p.lathe([(.225, .715), (.20, .765), (.165, .79), (.165, .815), (.15, .865), (.09, .895), (0, .90)], 16, 0xd9cdb4, ang=70, wob=.22, bend=lambda a, r, h: (-.035 * abs(math.sin(a * 4)) if r > .19 else 0)); p.lathe([(.17, .775), (.182, .79), (.17, .805)], 14, ROPE, ang=80)
    for q in (.6, .6 + math.pi): c, z = math.sin(q), math.cos(q); p.tube([[c * .235, .64, z * .235], [c * .31, .665, z * .31], [c * .325, .60, z * .325], [c * .262, .54, z * .262]], [.022, .024, .024, .02], 6, T(.8))
@part('jarC', seed=5, fine=.5, ground=True)                                         # squat, with a wooden lid
def _(p):
    jar(p, [(0, .02), (.2, 0), (.24, .02), (.315, .13), (.33, .23), (.30, .33), (.245, .395), (.235, .43), (0, .43)], glaze=(5, 7), drip=.03)
    p.cyl(.262, .255, .045, 16, WOOD, 0, .43, 0, wob=.02); p.box(.4, .035, .07, DARK, 0, .474, 0, ry=.4); p.cyl(.035, .045, .06, 8, DARK, 0, .5, 0)
# ------------------------------------------------------------------ crate, one metre on a side: scaled where it is put
@part('crate', seed=6, fine=1, ground=True, reach=.35)
def _(p):
    p.box(.86, .84, .86, DARK, 0, .07, 0, bev=0)
    for s in range(4):
        p.push(0, 0, 0, 0, s * math.pi / 2)
        for i in range(4): h = .195 + p.j(.008); p.box(.90 + p.j(.012), h, .045, T(.86 + .2 * p.r.random()), p.j(.004), .085 + i * .213, .445 + p.j(.006), rz=p.j(.008), bev=.012)
        if s % 2 == 0: p.beam([-.40, .13, .49], [.40, .87, .49], .105, T(.72), .03)
        p.box(.12, .93, .055, T(.66), -.44, .035, .477, bev=.014); p.box(.12, .93, .055, T(.66), .44, .035, .477, bev=.014)
        if s % 2: p.tube([[-.17, .66, .505], [-.13, .575, .555], [0, .54, .575], [.13, .575, .555], [.17, .66, .505]], .019, 6, ROPE); [p.blob(.032, ROPE, q, .665, .505, det=1) for q in (-.17, .17)]
        p.pop()
    for i in range(5): p.box(.19 + p.j(.008), .045, 1.0 + p.j(.03), T(.9 + .22 * p.r.random()), -.402 + i * .201, .925 + p.j(.006), 0, ry=p.j(.012), bev=.012)
    for z in (-.33, .33): p.box(.99, .035, .10, T(.7), 0, .968, z, bev=.012)
# ------------------------------------------------------------------ barrel
@part('barrel', seed=7, fine=.5, ground=True, reach=.3)
def _(p):
    R = lambda h: .292 + .088 * math.sin(math.pi * (h / .9 * .84 + .08)) ** 1.0; hs = [0, .1, .3, .45, .6, .8, .9]; n = 13
    for i in range(n):
        a = i / n * TAU; w = TAU / n * .5 * .965; k = .9 + .2 * p.r.random(); V, F = [], []
        for h in hs:
            r = R(h)
            for (q, d) in ((-w, -.006), (-w * .72, .008), (w * .72, .008), (w, -.006)): V.append((math.sin(a + q) * (r + d), h + (p.j(.006) if h in (0, .9) else 0), math.cos(a + q) * (r + d)))
        for j in range(len(hs) - 1):
            for c in range(3): F.append([j * 4 + c, j * 4 + c + 1, j * 4 + c + 5, j * 4 + c + 4])
        m = (len(hs) - 1) * 4; b = len(V)
        for q in (-w, w): r = R(.9) - .035; V.append((math.sin(a + q) * r, .895, math.cos(a + q) * r)); V.append((math.sin(a + q) * r, .83, math.cos(a + q) * r))
        F += [[m, m + 1, m + 2, m + 3, b + 2, b], [b, b + 2, b + 3, b + 1]]; p.add(V, F, T(k), 30)
    for i in range(4): x = -.225 + i * .15; L = 2 * math.sqrt(max(.27 ** 2 - x * x, .01)); p.box(.1495, .03, L, T(.82 + .2 * p.r.random()), x, .842, 0, bev=.008)
    p.lathe([(0, .848), (.31, .848)], 20, DARK, ang=30)                          # under the lid it is dark: no daylight between its boards
    p.cyl(.035, .03, .045, 10, DARK, .08, .867, .05)
    for h, w in ((.10, .055), (.27, .045), (.63, .045), (.79, .055)): r0, r1 = R(h) + .004, R(h + w) + .004; p.lathe([(r0, h), (r0 + .017, h + .006), (r1 + .017, h + w - .006), (r1, h + w)], 26, IRON if w > .05 else ROPE, ang=40)
# ------------------------------------------------------------------ baskets and what is in them
def basket(p, r, h, col=0xb0925f, rows=4, seg=28, rim=1.0):
    """Woven: every strand goes behind one stake and in front of the next, and the row above it the other way about."""
    V, F, C = [(0, .01, 0)], [], []; R = lambda t: lerp(r * .8, r, t ** .8); n = rows + 1; ph = p.r.random() * TAU
    for k in range(n + 1):
        for q in (0, 1) if k < n else (0,):                                      # each row of the weave has a foot that is drawn in and a belly
            t = min(1, (k + (.5 if q else 0)) / n)
            for i in range(seg): a = i / seg * TAU; o = (.013 if q else 0) + (0 if i % 2 else (.009 if (i // 2 + k) % 2 else -.007) * q); d = R(t) * (1 + .012 * math.sin(a * 2 + ph)) + o; V.append((math.sin(a) * d, lerp(.0, h, t) + p.j(.0012), math.cos(a) * d))
    m = (len(V) - 1) // seg; F += [[0, 1 + (i + 1) % seg, 1 + i] for i in range(seg)]; C += [dim(col, .6)] * seg
    for k in range(m - 1):
        for i in range(seg): a, b = 1 + k * seg + i, 1 + k * seg + (i + 1) % seg; F.append([a, b, b + seg, a + seg]); C.append(dim(col, [.80, 1.04][(((i + 1) // 2) + k // 2) % 2] * (1 if k % 2 else .93)))
    p.add(V, F, C, 70); q = 26                                                    # the rim is a rope of straw laid round, and inside it is dark
    p.lathe([(r - .02, h - .01), (r + .022, h - .012), (r + .03, h + .012), (r + .008, h + .03), (r - .022, h + .018), (r - .03, h - .05), (0, h - .06)], q, [dim(col, 1.02)] * 4 + [dim(col, .62)] * 2, ang=70)
    for i in range(q // 2): a = i / (q // 2) * TAU; c, z = math.sin(a), math.cos(a); p.tube([[c * (r + .028), h - .014, z * (r + .028)], [math.sin(a + .16) * (r + .012), h + .034, math.cos(a + .16) * (r + .012)]], .006, 3, dim(col, .72), cap=False)
FRUIT = dict(apple=[(0, -.80), (.36, -.86), (.76, -.60), (1, -.04), (.95, .42), (.64, .78), (.30, .82), (.10, .70), (0, .60)], kaki=[(0, -.60), (.5, -.66), (.9, -.34), (1, .04), (.88, .42), (.52, .62), (.2, .58), (0, .54)], lemon=[(0, -.95), (.22, -.90), (.7, -.58), (1, 0), (.72, .58), (.24, .90), (.12, 1.04), (0, 1.06)], pear=[(0, -.84), (.4, -.88), (.86, -.58), (1, -.12), (.82, .36), (.52, .74), (.36, 1.02), (.14, 1.14), (0, 1.08)], bulb=[(0, -.80), (.6, -.76), (.94, -.45), (1, -.1), (.86, .36), (.46, .76), (.22, 1.02), (.12, 1.36), (0, 1.40)], bun=[(0, -.50), (.62, -.56), (.95, -.34), (1, .0), (.86, .34), (.52, .58), (.16, .62), (0, .56)])
def fruit(p, kind, r, col, x, y, z, lean=.5, seg=14, leaf=False):
    """One fruit, no two at the same slant: a hollow at the stalk, the stalk itself, now and then a leaf."""
    P, f = FRUIT[kind], p.fine; p.fine = 0; p.push(x, y, z, p.j(lean), p.r.random() * TAU, p.j(lean), k=r); p.lathe(P, seg, col, ang=85, wob=.05, bend=(lambda a, q, h: (q * (1 + .085 * math.cos(a * 6) * smooth(-.8, 0, h)), h)) if kind == 'bulb' else None); top = P[-1][1]
    if kind in ('apple', 'pear'): p.tube([[0, top - .06, 0], [.03, top + .26, .02], [.12, top + .46, .04]], [.075, .055, .085], 5, 0x5a4634)
    if kind == 'kaki':                                                           # four dry sepals that curl up
        for q in range(4): p.push(0, top, 0, 0, q * math.pi / 2 + .4); p.sheet([[[-.10, .0, .04], [.10, .0, .04]], [[-.26, .10, .30], [.26, .10, .30]], [[-.05, .16, .58], [.05, .16, .58]]], 0x7b7a48); p.pop()
        p.tube([[0, top, 0], [.02, top + .28, 0]], .07, 5, 0x5a4634)
    if leaf: p.push(.08, top + .32, .03, 0, p.r.random() * TAU); p.sheet([[[0, 0, -.02], [0, -.02, 0], [0, 0, .02]], [[.34, .24, -.24], [.36, .13, 0], [.34, .24, .24]], [[.74, .24, -.26], [.78, .12, 0], [.74, .24, .26]], [[1.16, .02, -.03], [1.2, -.03, 0], [1.16, .02, .03]]], 0x6f8a48, ang=20); p.pop()
    p.pop(); p.fine = f
@part('goodsA', seed=11, fine=.5, reach=.12)                                        # a basket heaped with round fruit
def _(p):
    basket(p, .235, .13); n = 0
    for ring, m, y in ((.155, 7, .150), (.085, 4, .215), (0, 1, .262)):
        for i in range(m): a = i / m * TAU + ring * 9; r = .068 + p.j(.006); fruit(p, 'kaki' if ring == .085 and i == 1 else 'apple', r, T([1, .86, 1.1][n % 3]), math.cos(a) * ring, y, math.sin(a) * ring, leaf=n % 4 == 0); n += 1
@part('goodsE', seed=18, fine=.5, reach=.12)                                        # a basket of buns, each pinched together on top
def _(p):
    basket(p, .235, .10); n = 0
    for ring, m, y in ((.158, 6, .130), (.062, 3, .195)):
        for i in range(m):
            a = i / m * TAU + ring * 7; r = .078 + p.j(.005); x, z = math.cos(a) * ring, math.sin(a) * ring; fruit(p, 'bun', r, T([1, .92, 1.06][n % 3]), x, y, z, lean=.25, seg=16); n += 1
            for q in range(5): b = q / 5 * TAU + n; p.tube([[x + math.sin(b) * r * .10, y + r * .60, z + math.cos(b) * r * .10], [x + math.sin(b + .5) * r * .46, y + r * .60, z + math.cos(b + .5) * r * .46]], [r * .07, r * .03], 3, T(.74), cap=False)
@part('goodsB', seed=12, fine=1, reach=.12)                                        # a flat tray of fish, or roots
def _(p):
    p.box(.5, .05, .36, 0xa8875c, 0, 0, 0); [p.box(.54, .055, .035, 0x8f6f4a, 0, .03, s * .175) for s in (-1, 1)]; [p.box(.035, .055, .36, 0x8f6f4a, s * .255, .03, 0) for s in (-1, 1)]
    for i in range(5):
        z = -.125 + i * .062; y = .078 + (i % 2) * .018; s = 1 if i % 3 else -1; P = [[s * x, y + .012 * math.sin(x * 9 + i), z + .014 * math.sin(x * 7 + i)] for x in (-.2, -.16, -.08, .02, .11, .155, .175)]; p.tube(P, [.006, .028, .040, .038, .020, .010, .012], 7, T([1, .84, 1.1][i % 3]), flat=1.0, ang=80)
        p.sheet([[[s * .165, y + .012, z - .004], [s * .165, y - .006, z + .006]], [[s * .235, y + .04, z - .012], [s * .235, y - .02, z + .014]]], T(.7)); 
@part('goodsC', seed=13, fine=.5, reach=.12)                                        # rolls of cloth
def _(p):
    for i, (x, y, z, c) in enumerate(((-.09, .055, 0, T()), (.04, .055, .01, T1()), (.165, .05, -.01, T(.75)), (-.02, .148, 0, T1(.86)), (.10, .145, .012, T(1.12)))):
        L = .2 + p.j(.015); p.push(x, y, z, math.pi / 2, p.j(.06)); E = [(0, .03), (.012, .03), (.014, .001), (.022, 0), (.024, .008), (.031, .006), (.032, .010), (.039, .007), (.040, .011), (.047, .008), (.054, .015)]; e = [dim(CREAM, .4), dim(CREAM, .6), CREAM, dim(CREAM, .6), dim(c, .84), dim(c, .62), dim(c, .84), dim(c, .62), dim(c, .84), c]     # rolled up: one sees the turns at the end
        p.fine = 0; p.lathe([(q, h - L) for q, h in E] + [(q, L - h) for q, h in E[::-1]], 18, e + [c] + e[::-1], ang=50); p.fine = .5; p.pop()
        p.sheet([[[x + .05, y + .02, z - L * .9], [x + .05, y + .02, z + L * .9]], [[x + .062, y - .02, z - L * .88], [x + .062, y - .02, z + L * .88]]], c if i % 2 else (c[0], c[1] * .9))
@part('goodsD', seed=14, fine=.5, reach=.12)                                        # stacked bowls and a small jar
def _(p):
    for x, z, m, r in ((-.13, .02, 4, .1), (.09, .08, 3, .085)):
        for i in range(m): p.push(x + p.j(.006), i * .034, z + p.j(.006), p.j(.05), 0, p.j(.05)); p.lathe([(0, .012), (r * .42, 0), (r * .48, .012), (r * .92, .055), (r, .085), (r * .95, .088), (r * .8, .05), (0, .03)], 13, [CREAM, CREAM, T(), T(), T(.7), CREAM, dim(CREAM, .8)], ang=70); p.pop()
    p.push(.06, 0, -.1, k=.42); jar(p, [(0, .02), (.13, 0), (.165, .015), (.215, .16), (.26, .36), (.27, .52), (.235, .66), (.165, .74), (.12, .8), (.13, .86), (.1, .87), (0, .8)], seg=16, glaze=(6, 9)); p.pop()
@part('basket', seed=15, fine=.5, ground=True)                                      # a big carrying basket with a handle, half full
def _(p):
    basket(p, .27, .32, rows=6, seg=20); p.tube([[-.265, .31, 0], [-.27, .5, .01], [-.16, .66, .015], [0, .70, .01], [.16, .66, 0], [.27, .5, .01], [.265, .31, 0]], .021, 6, 0x9a7a4c); n = 0
    for i in range(9): a = i * 2.4; q = .05 + .16 * math.sqrt(i / 9); fruit(p, ['apple', 'pear', 'apple'][i % 3], .082, T([1, .86, 1.1][i % 3]), math.cos(a) * q, .325 + .04 * (1 - q / .2), math.sin(a) * q, lean=.8, leaf=i % 5 == 1)
@part('sack', seed=16, fine=.5, ground=True)
def _(p):
    P = [(0, .01), (.2, 0), (.272, .05), (.298, .16), (.285, .29), (.235, .41), (.14, .495), (.082, .525), (.075, .545), (.10, .575), (.145, .635), (.162, .668), (.14, .668), (.06, .59), (0, .575)]; ph = p.r.random(4) * TAU
    def bend(a, r, h):                                                           # gathered at the neck: folds run down from the cord and up into the mouth, and the belly sags to one side
        f = math.sin(a * 7 + ph[0]) + .5 * math.sin(a * 11 + ph[1]); n = math.exp(-((h - .50) / .085) ** 2) * (.13 if h < .53 else 0); u = .10 * smooth(.56, .64, h); w = smooth(0, .12, h) * (1 - smooth(.3, .5, h))
        return r * (1 + f * (n + u) + .05 * w * math.sin(a + ph[2]) + .03 * w * math.sin(a * 3 + ph[3])), h + (.018 * math.sin(a * 5 + ph[0]) if h > .59 else -.012 * w * math.cos(a + ph[2]))
    p.lathe(P, 20, [T(.9)] * 7 + [ROPE] + [T(1.05)] * 4 + [T(.7)] * 2, ang=80, bend=bend); p.lathe([(.082, .512), (.098, .522), (.098, .536), (.086, .543), (.098, .550), (.096, .562), (.08, .568)], 14, 0x7a5f3e, ang=60); p.tube([[.085, .535, .03], [.12, .50, .06], [.125, .43, .075], [.15, .37, .11]], .009, 5, 0x7a5f3e)
@part('sackL', seed=17, fine=1, ground=True)                                       # one lying on its side
def _(p):
    p.push(0, .17, 0, 0, 0, 0); P = [[-.42, -.02, 0], [-.36, 0, 0], [-.2, .02, .01], [.05, .0, 0], [.24, .0, -.01], [.31, .03, 0], [.35, .045, 0], [.42, .05, 0]]; p.tube(P, [.05, .17, .215, .21, .15, .06, .055, .1], 14, [T(.92)] * 14 * 5 + [ROPE] * 14 + [T(1.05)] * 14 + [T(.9), T(.6)], flat=.80, ang=80); p.pop()
# ------------------------------------------------------------------ lantern: paper over ribs, a wooden cap and foot, a cord and a tassel. Radius .22 at its widest; the cord ends .52 over the middle
def lantern(p, n, sg):
    pr = []; R = .22; H = .23; f = lambda t: R * (1 - .52 * abs(t) ** 2.6)
    for i in range(n + 1):
        t = i / n * 2 - 1; pr.append((f(t), t * H))
        if i < n: t2 = (i + .5) / n * 2 - 1; pr.append((f(t2) - .013, t2 * H))
    q = p.fine; p.fine = 0; p.lathe(pr, 14 if q else sg, T(), ang=80, mat=1); p.fine = q                      # the paper is flat between the ribs: more points along it would show nothing
    for i in range(1, n): t = i / n * 2 - 1; r = f(t) + .004; p.lathe([(r, t * H - .006), (r, t * H + .006)], sg, 0x7a4b30, ang=60)
    r = R * .48; p.lathe([(r + .02, H - .012), (r + .02, H + .032), (0, H + .05)], sg, 0x3a2a24, ang=40); p.lathe([(0, -H - .04), (r + .018, -H - .03), (r + .018, -H + .010)], sg, 0x3a2a24, ang=40)
    p.tube([[0, H + .03, 0], [0, H + .29, 0]], .010, 3, 0x4a382c, cap=False); p.lathe([(0, -H - .235), (.03, -H - .235), (.024, -H - .15), (0, -H - .03)], 6, T(.6), ang=50)
@part('lantern', seed=21, fine=.5, ao=.5, gutter=1)
def _(p): lantern(p, 6, 10)
@part('lanternS', seed=21, ao=.5, gutter=1)                                # the same for the strings, which hang higher and farther off
def _(p): lantern(p, 4, 8)
# ------------------------------------------------------------------ a stone lamp, a man's chest high, six-sided
@part('stoneLamp', seed=22, fine=1, ground=True, reach=.35)
def _(p):
    S, S2, S3 = 0x9a9082, 0xa79d8e, 0xb3a896; hexa = lambda pr, c, y=0, a=0: p.lathe(pr, 6, c, 0, y, 0, ang=34, a0=a)
    hexa([(0, -.08), (.40, -.08), (.40, .06), (.36, .10), (.30, .115), (0, .115)], S); p.lathe([(.27, .11), (.285, .14), (.25, .175), (.155, .20), (.12, .24), (.105, .42), (.105, .55), (.125, .66), (.145, .70), (.155, .725), (.14, .75), (0, .75)], 12, [S3, S3, S2, S2, S2, S2, S2, S2, S, S, S], ang=50)
    for i in range(6): a = i / 6 * TAU + .52; p.push(math.sin(a) * .20, .135, math.cos(a) * .20, -.45, a); p.slab([(-.075, -.06), (.075, -.06), (.085, .02), (.045, .08), (0, .10), (-.045, .08), (-.085, .02)], .03, S2); p.pop()          # leaves round the foot
    hexa([(0, .74), (.14, .74), (.27, .80), (.29, .83), (.29, .875), (.265, .89), (0, .89)], S3)
    for i in range(6):
        a = i / 6 * TAU; p.push(math.sin(a) * .20, .885, math.cos(a) * .20, 0, a); p.box(.07, .27, .06, S2, 0, 0, 0, bev=.01); p.pop(); a += TAU / 12; p.push(math.sin(a) * .178, .885, math.cos(a) * .178, 0, a); p.box(.16, .055, .045, S, 0, 0, 0, bev=.008); p.box(.16, .05, .045, S, 0, .22, 0, bev=.008)
        if i % 2: p.box(.018, .19, .02, S, 0, .04, .008, bev=0); p.box(.15, .018, .02, S, 0, .13, .008, bev=0)
        p.pop()
    p.lathe([(.158, .90), (.158, 1.14)], 6, 0xffc46a, mat=1, ang=30, a0=0)
    lift = lambda a, r, h: .075 * (r / .45) ** 3 * (abs(math.cos(a * 3)) ** 3); p.lathe([(0, 1.15), (.26, 1.145), (.45, 1.165), (.465, 1.21), (.34, 1.265), (.20, 1.345), (.12, 1.42), (0, 1.43)], 24, [S, S, S3, S2, S2, S2, S2], ang=38, bend=lift)
    for i in range(6): a = i / 6 * TAU * 1; q = [math.sin(a), math.cos(a)]; p.tube([[q[0] * .11, 1.43, q[1] * .11], [q[0] * .22, 1.36, q[1] * .22], [q[0] * .36, 1.30, q[1] * .36], [q[0] * .475, 1.30, q[1] * .475], [q[0] * .51, 1.335, q[1] * .51]], [.026, .026, .027, .03, .018], 6, S3)
    p.lathe([(.125, 1.41), (.135, 1.44), (.075, 1.47), (.07, 1.49), (.115, 1.53), (.12, 1.575), (.07, 1.635), (.02, 1.68), (0, 1.685)], 10, S3, ang=60)
# ------------------------------------------------------------------ the market stall: a counter that is a set of shelves from behind, four posts tied and braced, a stool. Same size as before: three metres by two
@part('stall', seed=31, ground=True, reach=.45)
def _(p):
    B = BOARDS
    for i in range(9): p.box(.285, .75 + p.j(.012), .035, B[(i * 3) % 4], -1.2 + i * .3, .02, .765 + p.j(.004), rz=p.j(.008))
    for s in (-1, 1): [p.box(.035, .75, .27, B[(i + 1) % 4], s * 1.31, .02, .08 + i * .28 - .02) for i in range(3)]
    for x in (-1.28, 0, 1.28): [p.box(.08, .80, .08, DARK, x, 0, z) for z in (.0, .70)]
    for y in (.10, .44): p.box(2.56, .03, .70, 0x86684c, 0, y, .36); p.box(2.6, .055, .03, DARK, 0, y - .012, -.005)
    for i in range(4): p.box(.71 + p.j(.01), .045, 1.04 + p.j(.02), [0xa67e58, 0xb0885f, 0x9d7651, 0xab835c][i], -1.07 + i * .714, .80, .36, ry=p.j(.004))
    p.box(2.9, .05, .04, DARK, 0, .775, .875); [p.box(.04, .05, 1.02, DARK, s * 1.445, .775, .36) for s in (-1, 1)]
    p.fine = 1 # what stands on the shelves is looked at from a step away
    for x, y, r, h, c in ((-1.05, .13, .13, .24, 0x9a6a4c), (-.74, .13, .15, .2, 0x7f6a5c), (-.2, .47, .1, .2, 0xb79a78), (.28, .13, .13, .25, 0x6a7f86), (.05, .47, .085, .16, 0x9a5a44)): p.lathe([(0, 0), (r * .6, 0), (r, h * .45), (r * .85, h * .75), (r * .5, h * .88), (r * .6, h), (r * .45, h), (0, h * .8)], 12, c, x + .0, y, .3, ang=70)
    p.box(.42, .22, .34, 0xb0885f, .85, .13, .3); p.box(.44, .03, .36, 0x86684c, .85, .345, .3); [p.box(.30 + p.j(.03), .055, .3, c, .55 + p.j(.02), .47 + i * .056, .32, bev=.02) for i, c in enumerate((T(), T1(), T(.8), T1(.9)))]; [p.box(.28, .05, .28, c, 1.0 + p.j(.02), .47 + i * .052, .32, bev=.02) for i, c in enumerate((T1(.85), T(.9), T1()))]
    for i in range(5): p.push(-.95 + i * .13 + (-.32 if i > 2 else 0), .525 + (.1 if i > 2 else 0), .3, math.pi / 2); p.cyl(.055, .055, .5, 9, [CREAM, 0xd9cdb4, T1(.9)][i % 3], 0, -.25, 0); p.pop()
    p.fine = 0
    for s in (-1, 1):
        x = s * 1.5; p.beam([x, -.12, 1.0], [x - s * .02, 2.28, 1.0], .085, DARK); p.beam([x, -.12, -1.05], [x - s * .02, 2.70, -1.05], .085, DARK); p.beam([x - s * .02, 2.18, 1.12], [x - s * .02, 2.62, -1.17], .07, WOOD); p.beam([x - s * .01, 1.75, 1.0], [x - s * .015, 2.27, .55], .05, WOOD); p.beam([x - s * .01, 2.1, -1.05], [x - s * .015, 2.50, -.6], .05, WOOD)
        for z, y in ((1.0, 2.2), (-1.05, 2.6)): p.lathe([(.055, 0), (.068, .01), (.068, .06), (.055, .07)], 8, ROPE, x - s * .015, y - .13, z, ang=80)
        p.beam([x - s * .03, .86, .72], [x - s * .03, .86, -.02], .045, WOOD)
    p.beam([-1.6, 2.235, 1.0], [1.6, 2.235, 1.0], .07, WOOD); p.beam([-1.6, 2.64, -1.05], [1.6, 2.64, -1.05], .07, WOOD); p.beam([-1.49, .5, -1.05], [1.49, .5, -1.05], .05, WOOD)
    for i, (x, c) in enumerate(((-1.1, 0xc9805a), (-.92, 0xc9ab6a), (.92, 0xb0925f), (1.12, 0xc9805a))): p.tube([[x, 2.6, -1.05], [x, 2.3, -1.05]], .008, 4, ROPE); [fruit(p, 'bulb', .056, dim(c, .85 + .15 * (k % 2)), x + p.j(.02), 2.3 - k * .085, -1.05 + p.j(.02), lean=.9, seg=16) for k in range(4)]
    p.cyl(.17, .15, .045, 12, WOOD, .6, .43, -.55); [p.beam([.6 + math.cos(a) * .19, 0, -.55 + math.sin(a) * .19], [.6 + math.cos(a) * .1, .44, -.55 + math.sin(a) * .1], .04, DARK) for a in (.4, 2.5, 4.6)]
@part('awning', seed=32, ao=.35, gutter=1)                                 # its cloth: striped, sagging between the poles, a scalloped edge with a dark hem, turned over at the back
def _(p):
    n, M = 6, 5; w, d = 3.1, 2.2; sag = lambda x, t: 2.29 + .42 * t - math.sin(t * math.pi) * .15 - math.sin((x / w + .5) * math.pi) * .05
    for i in range(n):
        a, b = -w / 2 + i * w / n, -w / 2 + (i + 1) * w / n; c = T() if i % 2 else T1(); X = [a, lerp(a, b, .5), b]
        p.sheet([[[x, sag(x, r / M) + (-.012 if k == 1 else 0), 1.12 - 2.28 * r / M] for k, x in enumerate(X)] for r in range(M + 1)], c, mat=3)
        U = [0, .14, .34, .5, .66, .86, 1]; H = [.15, .245, .30, .315, .30, .245, .15]; top = [[lerp(a, b, u), sag(lerp(a, b, u), 0) + .004, 1.125] for u in U]; p.sheet([[[q[0], q[1] - h, q[2] + .02] for q, h in zip(top, H)], [[q[0], q[1] - h + .035, q[2] + .018] for q, h in zip(top, H)], top], [('T0', .62)] * 6 + [c] * 6, mat=3)
        U, H = [0, .5, 1], [.18, .22, .18]; top = [[lerp(b, a, u), sag(lerp(b, a, u), 1), -1.165] for u in U]; p.sheet([[[q[0], q[1] - h, q[2]] for q, h in zip(top, H)], top], c, mat=3)
@part('stallcloth', seed=33, ao=.3, gutter=1)                              # a cloth thrown over the counter
def _(p):
    W = .95; e = lambda v: .42 - abs(v / W * 2) * .13
    for i in range(4): a, b = -W / 2 + i * W / 4, -W / 2 + (i + 1) * W / 4; c = T() if i % 2 else T1(); p.sheet([[[a, e(a), .905], [b, e(b), .905]], [[a, e(a) + .04, .902], [b, e(b) + .04, .902]], [[a, .80, .893], [b, .80, .893]], [[a, .858, .885], [b, .858, .885]], [[a, .856, .1], [b, .856, .1]]], [T(.6), c, c, c], mat=0)
# ------------------------------------------------------------------ cart
def wheel(p, R=.6, x=0, y=0, z=0, side=1):
    p.push(x, y, z, 0, math.pi / 2 * side); n = 8; p.push(0, 0, 0)                                  # in its own plane: x, y, the axle along z
    m = 40; pr = lambda a, r, t: [math.cos(a) * r, math.sin(a) * r, t]; V, F, C = [], [], []; prof = [(R - .115, -.035), (R - .115, .035), (R - .1, .045), (R - .02, .045), (R - .02, .048), (R + .004, .040), (R + .004, -.040), (R - .02, -.048), (R - .02, -.045), (R - .1, -.045)]; q = len(prof)
    for i in range(32):
        for r, t in prof: V.append(pr(i / 32 * TAU, r + (.0), t))
    for i in range(32):
        for k in range(q): F.append([i * q + k, i * q + (k + 1) % q, ((i + 1) % 32) * q + (k + 1) % q, ((i + 1) % 32) * q + k]); C.append(IRON if k in (4, 5, 6) else dim(WOOD, .74 if i % 4 else .55))
    p.add(V, F, C, 40); p.pop(); 
    for i in range(n): a = i / n * TAU + .2; c, s = math.cos(a), math.sin(a); p.tube([[c * .08, s * .08, 0], [c * .16, s * .16, 0], [c * .30, s * .30, 0], [c * (R - .1), s * (R - .1), 0]], [.026, .036, .027, .022], 6, WOOD)
    p.push(0, 0, 0, math.pi / 2); p.lathe([(0, -.15), (.05, -.15), (.062, -.12), (.10, -.065), (.115, 0), (.10, .065), (.075, .10), (.07, .14), (.045, .155), (0, .155)], 12, [IRON, IRON, WOOD, DARK, DARK, WOOD, IRON, IRON, IRON], ang=45); p.pop(); p.pop()
@part('cart', seed=41, fine=1, ground=True, reach=.45)
def _(p):
    R = .6; zc = -.15; [wheel(p, R, s * .98, R, zc, s) for s in (-1, 1)]; p.beam([-.95, R, zc], [.95, R, zc], .1, DARK)
    for s in (-1, 1): p.beam([s * .6, .74, -1.42], [s * .6, .80, 1.35], .1, DARK, .11); p.tube([[s * .6, .80, 1.3], [s * .59, .80, 1.8], [s * .56, .70, 2.4], [s * .53, .60, 3.05]], [.048, .045, .042, .036], 8, WOOD); p.box(.16, .16, .2, DARK, s * .6, .62, zc)
    p.beam([-.6, .66, 2.75], [.6, .66, 2.75], .055, WOOD); [p.lathe([(.05, 0), (.062, .012), (.062, .07), (.05, .08)], 8, ROPE, s * .545, .63, 2.70) for s in (-1, 1)]
    for i in range(6): p.box(.268, .045, 2.74 + p.j(.05), BOARDS[(i * 3 + 1) % 4], -.70 + i * .28, .845, 0, ry=p.j(.004))
    for z in (-1.2, 0, 1.2): p.beam([-.86, .82, z], [.86, .82, z], .07, DARK)
    for s in (-1, 1):
        for y, h in ((.90, .19), (1.12, .17)): p.box(.04, h, 2.72 + p.j(.03), BOARDS[int(y * 10 + s) % 4], s * .84, y, 0, rz=-s * .05, bev=.012)
        for z in (-1.28, -.45, .45, 1.28): p.beam([s * .87, .78, z], [s * .92, 1.42, z], .06, DARK)
        p.beam([s * .915, 1.38, -1.4], [s * .915, 1.38, 1.4], .055, WOOD)
    for z in (-1.34, 1.34): [p.box(1.62, h, .04, BOARDS[int(y * 7) % 4], 0, y, z, rx=(-.05 if z > 0 else .05), bev=.012) for y, h in ((.90, .19), (1.12, .17))]
    p.beam([.0, .80, 1.05], [.0, .0, 1.3], .06, DARK); p.tube([[-.88, 1.2, -1.42], [-.4, 1.02, -1.47], [.2, 1.0, -1.47], [.88, 1.22, -1.42]], .016, 5, ROPE)
@part('loadB', seed=43, reach=.4)                                          # a heap of cut grass under a net of rope, a fork stuck in it
def _(p):
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=3, radius=1)
    for v in b.verts:
        c = v.co; q = max(abs(c.x), abs(c.z), 1e-6); k = lerp(1, math.hypot(c.x, c.z) / q, .5); y = c.y; n = .05 * math.sin(c.x * 9 + c.y * 4) + .05 * math.sin(c.z * 11 - c.y * 5) + p.j(.03); c.x *= .80 * k * (1 + n + (.08 if y > .1 else 0)); c.z *= 1.28 * k * (1 + n); c.y = .93 + (y * .78 if y > 0 else y * .1) * (1 + n)
    p.bm(b, lambda f: [STRAW, dim(STRAW, .86), dim(STRAW, 1.08), 0xb5a45c][int(p.r.random() * 4)], 60)
    for i in range(120): a = i * 2.4; v = (i + .5) / 120; y = .98 + v * .72; q = math.sqrt(max(0, 1 - (v * .97) ** 2)); x, z = math.cos(a) * .80 * q, math.sin(a) * 1.24 * q; L = .16 + .14 * p.r.random(); tx, tz = -math.sin(a) * .03, math.cos(a) * .03; o = (.25 + .75 * q); p.sheet([[[x - tx, y + .03, z - tz], [x + tx, y + .03, z + tz]], [[x + math.cos(a) * L * o + p.j(.07), y - L * (.35 + .5 * v) + .05, z + math.sin(a) * L * o + p.j(.07)], [x + math.cos(a) * L * o + tx * .3, y - L * (.35 + .5 * v) + .05, z + math.sin(a) * L * o + tz * .3]]], dim(STRAW, .72 + .42 * p.r.random()))
    for z in (-.55, .45): p.tube([[-.86, 1.36, z], [-.72, 1.5, z], [-.35, 1.71, z + .02], [.1, 1.745, z], [.45, 1.66, z], [.75, 1.47, z], [.86, 1.36, z]], .02, 6, ROPE)
    p.beam([.12, 1.55, .1], [.42, 2.62, .35], .045, WOOD); 
@part('sheet', seed=44, reach=.4, ao=.5)                                    # a cloth tied down over the front half of a load
def _(p):
    G = [[None] * 7 for _ in range(6)]
    for i in range(6):
        for j_ in range(7): x = -.80 + j_ * 1.6 / 6; z = 1.30 - i * .19; e = min(j_, 6 - j_, i + .6, 5.4 - i); G[i][j_] = [x, .93 + .56 * smooth(0, 2, e) + .05 * math.sin(x * 7 + z * 3) + p.j(.02), z]
    p.sheet(G, T(), th=.02); p.tube([[-.88, 1.36, .85], [-.78, 1.18, .86], [-.4, 1.53, .85], [.1, 1.56, .84], [.5, 1.52, .85], [.8, 1.15, .85], [.88, 1.36, .85]], .018, 5, ROPE); p.tube([[-.88, 1.36, .45], [-.7, 1.4, .45], [0, 1.56, .45], [.7, 1.4, .45], [.88, 1.36, .45]], .018, 5, ROPE)
