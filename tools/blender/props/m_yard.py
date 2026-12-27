"""What stands in the yard beside a house of the delta (places.ts, yard): a bed of vegetables, sheaves, a drying rack, a chopping block, a barrow, a window box. All of it is seen from two steps away."""
from kit import *
from m_ship import rosette
from m_places import melt, lump, stonecol
from m_nature import Wood
EARTH, SPLIT, BARK = [0x564d46, 0x60564e, 0x4c443e], [0xb99a74, 0xc2a37c, 0xad8d69], [0x6f5a49, 0x7a6350]
def frond(p, x, y, z, h, lean, a, col, w=.05, n=3, fold=.3):                 # one long leaf that leans out and hangs over at its end
    G = []; s, c = math.sin(a), math.cos(a)
    for i in range(n + 1): t = i / n; r = lean * t ** 1.8; u = h * (t - fold * t ** 3); q = w * math.sin(math.pi * min(1, .16 + t * .84)) * .5 + .002; G.append([(x + s * r - c * q, y + u, z + c * r + s * q), (x + s * r + c * q, y + u, z + c * r - s * q)])
    p.sheet(G, [dim(col, .86 + .3 * i / n) for i in range(n)], ang=70)
@part('vegbed', seed=150, reach=.3, gutter=.9, ground=True)                 # 1.7 wide, 3.2 long: a frame of boards, three rows: leeks, cabbages, turnips; beans on canes at one end
def _(p):
    for s in (-1, 1):
        for q in (0, 1): p.box(.05, .13, 3.16, dim(BOARDS[(q + (s > 0)) % 4], .86), s * (.81 - .004 * q), .0 + q * .125, p.j(.02), bev=.008, rz=p.j(.02))
        p.box(1.62, .25, .05, dim(BOARDS[2], .8), 0, 0, s * 1.56, bev=.01)
        for z in (-1.1, 0, 1.1): p.box(.06, .42, .06, DARK, s * .865, -.08, z, bev=.01)
    m, n = 12, 7; G = [[(lerp(-.79, .79, j / m), .17 + .055 * math.cos((lerp(-.79, .79, j / m)) / .47 * TAU) + p.j(.012), lerp(1.54, -1.54, i / n)) for j in range(m + 1)] for i in range(n + 1)]; p.sheet(G, [EARTH[int(p.r.random() * 3)] for _ in range(m * n)], ang=60); p.ch[-1][5] = True
    for i in range(12): p.blob(.028 + p.r.random() * .02, dim(EARTH[i % 3], .9), p.j(.7), .21, p.j(1.4), .7, lump=.2, det=1)
    for i in range(5): rosette(p, p.j(.03), .22, -1.18 + i * .56 + p.j(.03), .235 + p.j(.03), 9, [0x7d9a5e, 0x8cab6a, 0x6f8f56], up=.2, w=.8, ruff=.10); p.blob(.075, 0xb4c98a, 0, .29, -1.18 + i * .56, .9, lump=.05, det=1)
    for i in range(9):                                                      # leeks
        z = -1.32 + i * .32 + p.j(.03); x = -.48 + p.j(.03); p.tube([[x, .19, z], [x + p.j(.01), .36, z]], [.020, .016], 5, 0xdfe3c4, cap=False)
        for k in range(4): frond(p, x, .33, z, .30 + p.j(.05), .16 + p.j(.05), k * 2.4 + i, 0x5f8a6c if k % 2 else 0x6f9a78, .04)
    for i in range(8):                                                      # turnips, their shoulders out of the earth
        z = -1.30 + i * .36 + p.j(.03); x = .48 + p.j(.03); p.lathe([(.05, .18), (.062, .215), (.030, .245), (0, .247)], 8, [0xd9c4cc, 0xb27a94, 0xa06a86], x, 0, z, ang=70)
        for k in range(4): frond(p, x, .235, z, .22 + p.j(.04), .12 + p.j(.04), k * 1.57 + i, 0x79964f if k % 2 else 0x688544, .085, 3, .2)
    for x in (-.34, 0, .34): p.tube([[x - .20, .15, 1.40], [x * .8, 1.42, 1.44]], .012, 5, 0xa98d5e); p.tube([[x + .20, .15, 1.44], [x * .8 + .02, 1.44, 1.44]], .012, 5, 0xb89c6c)
    p.tube([[-.42, 1.30, 1.44], [.42, 1.31, 1.44]], .012, 5, 0xa98d5e)
    for x in (-.34, 0, .34):
        for i in range(12): t = .1 + .85 * i / 12; a = i * 2.2; q = np.array([x * lerp(1, .8, t) + (-.2 + .2 * t) * (1 if i % 2 else -1), .15 + 1.27 * t, 1.42]); d = np.array([math.sin(a), .15, math.cos(a)]); s = np.array([math.cos(a), 0, -math.sin(a)]); l = .115 - .03 * t; p.sheet([[q - s * .01, q + s * .01], [q + d * l * .5 - s * l * .46, q + d * l * .5 + s * l * .46], [q + d * l + [0, -.03, 0] - s * .006, q + d * l + [0, -.03, 0] + s * .006]], [0x71904d, 0x809f5a], ang=40)
        p.tube([[x * .9, .75, 1.50], [x * .9 + .01, .62, 1.52], [x * .9 + .005, .52, 1.51]], [.009, .011, .004], 5, 0x9db36a)
@part('sheaf', seed=151, reach=.3, gutter=1, ground=True)                    # rice, cut and bound: 1.25 high, its feet spread, its ears hanging over
def _(p):
    C = [0xcbae6c, 0xbd9e5c, 0xd8bd7e, 0xb39253]; p.lathe([(.24, 0), (.20, .35), (.135, .66), (.17, .82), (.19, .95), (0, 1.0)], 14, [0xa98a50, 0xb59655, 0xb59655, 0xa98a50, 0x8d7242], wob=.08)
    for i in range(54):
        a = i * 2.39996; r0 = .30 + p.r.random() * .06 - (i % 3) * .035; r1 = .135 + (i % 4) * .006; r2 = .22 + p.r.random() * .16; y = 1.04 + p.r.random() * .14; s, c = math.sin(a), math.cos(a); b = a + p.j(.25); S2, C2 = math.sin(b), math.cos(b); w = .019 + p.r.random() * .009
        P = [(s * r0, 0, c * r0), (s * (r0 * .55 + r1 * .5), .34, c * (r0 * .55 + r1 * .5)), (s * r1 * 1.03, .66, c * r1 * 1.03), (S2 * lerp(r1, r2, .5), .90, C2 * lerp(r1, r2, .5)), (S2 * r2, y, C2 * r2)]; p.tube(P, [w, w, w * .9, w * .8, w * .5], 3, C[i % 4], flat=.45, ref=[s, .05, c], cap=False)
        if i % 2: q = np.array(P[-1]); d = np.array([S2, 0, C2]); p.tube([q, q + d * .07 + [0, .01, 0], q + d * .13 + [0, -.05, 0], q + d * .15 + [0, -.13, 0]], [.010, .022, .024, .006], 4, 0xd9b45e if i % 4 == 1 else 0xc79d48, cap=False)
    for y in (.625, .655, .685): p.tube([[math.sin(t) * .158, y + .012 * math.sin(t * 2), math.cos(t) * .158] for t in np.linspace(0, TAU, 13)], .017, 4, 0x8f7340, cap=False)
    p.tube([[.03, .66, .165], [.10, .60, .22], [.14, .50, .22]], [.018, .014, .008], 5, 0x8f7340); p.tube([[-.02, .66, .165], [-.06, .58, .21], [-.05, .50, .22]], [.018, .014, .008], 5, 0x8f7340)
@part('dryrack', seed=152, reach=.3, gutter=1)                               # two trestles, two rails: split fish above, persimmons on strings below. Along z, 2.4 long
def _(p):
    for q in (-1, 1):
        for e in (-1, 1): p.beam([e * .38, -.1, q * 1.02], [-e * .07, 1.72, q * 1.0], .062, 0x6c5545, bev=.01)
        p.beam([-.26, .52, q * 1.02], [.26, .52, q * 1.02], .045, 0x75604e, bev=.008); p.tube([[math.sin(t) * .055, 1.54 + math.cos(t * 2) * .02, q * 1.005 + math.cos(t) * .055] for t in np.linspace(0, TAU, 11)], .012, 5, ROPE, cap=False)
    p.tube([[0, 1.555, -1.25], [.01, 1.545, 0], [0, 1.56, 1.25]], .026, 7, 0x8b745c); p.tube([[.10, 1.12, -1.22], [.10, 1.11, 0], [.10, 1.125, 1.22]], .022, 7, 0x8b745c)
    for i in range(6):                                                      # fish, opened and hung by the tail over the rail, in pairs
        z = -.86 + i * .345 + p.j(.02)
        for e in (-1, 1):
            c, d = (0xc98a62, 0xb9b3a2) if i % 2 else (0xbdb7a6, 0xd09a72); x = e * .035; L = .40 + p.j(.03); W = [.055, .014, .055, .075, .066, .03, .006]; H = [.03, -.02, -.10, -.20, -.30, -.37, -.41]
            G = [[(x + e * (.012 + .03 * math.sin(k / 6 * 3.1)) + e * .014 * (1 - abs(o)), 1.555 + H[k] * L / .4, z + o * W[k]) for o in (-1, -.35, .35, 1)] for k in range(7)]; p.sheet([g[::-1] for g in G] if e > 0 else G, [(c if j == 1 else d) for k in range(6) for j in range(3)], th=.008, ang=60)
            p.blob(.008, 0x2a2624, x + e * .045, 1.555 - .355 * L / .4, z + .012, det=1)
    for i in range(7):                                                      # persimmons, four to a string
        z = -.90 + i * .30; p.tube([[.10, 1.12, z], [.10 + p.j(.01), .50, z + p.j(.01)]], .005, 4, ROPE, cap=False)
        for k in range(4): y = 1.0 - k * .135 + p.j(.01); c = [0xc8602c, 0xd4732f, 0xb9532a][(i + k) % 3]; p.lathe([(.022, -.046), (.052, -.010), (.046, .026), (0, .044)], 8, dim(c, 1 - .1 * (k % 2)), .10 + p.j(.008), y, z + p.j(.008), ang=80); p.lathe([(.028, .036), (0, .050)], 5, 0x6d7a45, .10, y, z, ang=30)
    p.lathe([(.33, .04), (.40, .16), (.42, .17), (.40, .185), (.32, .075), (0, .075)], 18, [0xb0925f, 0x9a7d4e, 0xc4a873, 0xa98a58, 0xb99b68], 0, 0, -.15, ang=40)            # a flat basket on the ground for what is ready
    for i in range(9): a = i * 2.4; r = .08 + .19 * (i / 9) ** .5; p.lathe([(.040, .008), (.05, .038), (.04, .062), (0, .068)], 7, [0xb85a2c, 0xa94f28][i % 2], math.sin(a) * r, .078, -.15 + math.cos(a) * r, ang=80)
def splitlog(p, x, y, z, L, r, a, ry, tip=0):                                 # a quarter of a round: two pale faces and the bark
    p.push(x, y, z, tip, ry); p.push(0, 0, -L / 2, math.pi / 2 if False else 0, 0, a); k = 5; P = [(0, 0)] + [(math.cos(t) * r, math.sin(t) * r) for t in np.linspace(0, math.pi * .62, k)]; V = [(q[0] + p.j(.004), q[1], e) for e in (0, L) for q in P]; m = k + 1; F = [[i, m + i, m + (i + 1) % m, (i + 1) % m][::-1] for i in range(m)] + [list(range(m)), list(range(m, 2 * m))[::-1]]
    b = bmesh.new(); vs = [b.verts.new(v) for v in V]; [b.faces.new([vs[i] for i in f]) for f in F]; bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); pale = SPLIT[int(p.r.random() * 3)]; bark = BARK[int(p.r.random() * 2)]
    p.bm(b, lambda f: pale if len(f.verts) > 4 or min(math.hypot(v.co.x, v.co.y) for v in f.verts) < r * .3 else bark, 40); p.pop(); p.pop()
@part('chopblock', seed=153, reach=.3, gutter=1, ground=True)                # a stump with an axe in it, and what has been split
def _(p):
    p.lathe([(.44, -.06), (.40, .02), (.355, .10), (.34, .30), (.345, .44), (.32, .462), (0, .465)], 20, [BARK[0], BARK[0], BARK[1], BARK[1], 0x9b8062, 0xbd9f78], wob=.10, flute=.014, ang=35)
    for r in (.10, .18, .26): p.lathe([(r - .006, .466), (r, .469), (r + .006, .466)], 18, 0x9c7f5d, wob=.06)
    for a in (.4, 2.2, 3.7): p.beam([math.sin(a) * .08, .468, math.cos(a) * .08], [math.sin(a) * .30, .468, math.cos(a) * .30], .008, 0x7d6448, bev=0)
    p.push(.03, .55, .02, 0, .6); h = [[0, .02, 0], [.20, .16, 0], [.42, .33, 0], [.60, .44, 0], [.70, .46, 0]]; p.tube(h, [.020, .018, .018, .020, .026], 8, 0x9a7a56, flat=.75, ref=[0, 0, 1]); p.slab([(-.055, .06), (-.075, -.10), (-.055, -.105), (.035, -.02), (.05, .07)], .05, 0x5d6166, 0, .02, 0, bev=.008, rz=.25); p.slab([(-.062, -.055), (-.075, -.10), (-.055, -.105), (-.020, -.066)], .024, 0xa8adb0, .0, .02, 0, bev=.004, rz=.25); p.pop()
    for i in range(6): splitlog(p, -.62 + p.j(.02), .02 + (.0 if i < 3 else .13), .10 + (i % 3) * .19 - (i > 2) * .06, .42 + p.j(.02), .12, p.r.random() * 1.2 + (0 if i < 3 else 1.6), math.pi / 2 + p.j(.12))
    for i in range(7): a = .5 + i * .72; r = .60 + p.r.random() * .28; splitlog(p, math.sin(a) * r, .02, math.cos(a) * r, .40, .105, p.r.random() * 2.4, p.r.random() * 3.1) if not (3.6 < a % TAU < 5.6) else None
    for i in range(26): a = p.r.random() * TAU; r = .38 + p.r.random() * .6; p.box(.03 + p.r.random() * .05, .008, .02 + p.r.random() * .02, SPLIT[i % 3], math.sin(a) * r, .004, math.cos(a) * r, bev=0, ry=p.r.random() * 3, rx=p.j(.2), rz=p.j(.2))
@part('barrow', seed=154, reach=.35, gutter=1)                               # a wheelbarrow, standing: the wheel in front (+z), the handles behind. Pumpkins and a cabbage in it
def _(p):
    for q in (-1, 1): p.beam([q * .20, .27, .84], [q * .33, .62, -1.06], .055, DARK, bev=.01); p.tube([[q * .325, .605, -.90], [q * .336, .63, -1.12]], [.026, .022], 8, 0x9a7a56); p.beam([q * .30, .46, -.42], [q * .33, 0, -.50], .05, DARK, bev=.008); p.beam([q * .25, .37, .30], [q * .34, .80, .46], .045, DARK, bev=.008)
    p.beam([-.33, .16, -.475], [.33, .16, -.475], .04, DARK, bev=.006)
    for i in range(5): p.box(.115, .025, .98, dim(BOARDS[i % 4], .95), -.25 + i * .125, .435, -.02, bev=.006, rx=.185)
    for q in (-1, 1):
        for k in range(2): p.push(q * (.325 + k * .035), .50 + k * .135, -.02, .185, 0, -q * .26); p.box(.025, .13, 1.0, dim(BOARDS[(k + 1 + (q > 0)) % 4], 1), 0, 0, 0, bev=.006); p.pop()
    for z, y in ((.48, .38), (-.52, .56)): [p.box(.66 + k * .07, .13, .025, dim(BOARDS[(k + 2) % 4], .92), 0, y + k * .132 + (.03 if z < 0 else 0), z + (.02 * k if z > 0 else -.02 * k), bev=.006) for k in range(2)]
    p.push(0, .24, .80, 0, 0, math.pi / 2); p.lathe([(.20, -.035), (.24, -.035), (.24, .035), (.20, .035), (.20, -.035)], 22, DARK, ang=35); p.lathe([(.241, -.030), (.249, -.026), (.249, .026), (.241, .030)], 22, IRON); p.cyl(.05, .05, .12, 10, BOARDS[1], 0, -.06, 0); p.cyl(.018, .018, .46, 8, IRON, 0, -.23, 0)
    for i in range(6): a = i / 6 * TAU; p.beam([math.sin(a) * .04, 0, math.cos(a) * .04], [math.sin(a) * .21, 0, math.cos(a) * .21], .032, BOARDS[2], bev=.004)
    p.pop()
    def pumpkin(x, y, z, r, c):
        n = 16; p.push(x, y, z, p.j(.3), p.r.random() * 3, p.j(.3)); V = [(0, -.62), (.52, -.60), (.90, -.32), (1.0, .02), (.88, .36), (.50, .58), (.16, .52), (0, .48)]; p.lathe([(a * r, b * r) for a, b in V], n, c, ang=80, flute=r * .10); p.tube([[0, r * .46, 0], [r * .04, r * .68, 0], [r * .16, r * .84, 0]], [r * .11, r * .08, r * .10], 6, 0x7a7a4a); p.pop()
    for x, y, z, r, c in ((-.15, .66, .20, .185, 0xc9762e), (.17, .67, .24, .155, 0xb86428), (.12, .70, -.12, .175, 0xd08a3a), (-.18, .70, -.18, .14, 0x9b8a4a), (0, .87, .05, .15, 0xc46a2c)): pumpkin(x, y, z, r, c)
    rosette(p, .10, .72, -.38, .17, 9, [0x7d9a5e, 0x8cab6a], up=.35, w=.85, ruff=.10); p.blob(.085, 0xb4c98a, .10, .77, -.38, .9, det=1)
@part('planter', seed=155, reach=.18, gutter=1)                              # a window box, 1 wide: its top at 0, its back at z 0. Leaves with red and white flowers
def _(p):
    p.box(1.0, .18, .03, 0x7a5a44, 0, -.18, .215, bev=.008); p.box(1.0, .18, .03, 0x6a4c3a, 0, -.18, .02, bev=.006); [p.box(.03, .18, .20, 0x6a4c3a, s * .485, -.18, .117, bev=.006) for s in (-1, 1)]; p.box(.94, .02, .18, 0x57493f, 0, -.045, .117, bev=0); p.box(1.04, .03, .05, 0x8b6850, 0, -.03, .215, bev=.006)
    for s in (-1, 1): p.slab([(0, -.24), (.03, -.24), (.21, -.20), (.21, -.18), (0, -.18)], .035, DARK, s * .34, 0, .01, bev=.005, ry=-math.pi / 2)
    for i in range(58):
        x = -.45 + i / 57 * .90 + p.j(.02); z = .12 + p.j(.06); h = .05 + p.r.random() * .13; a = p.r.random() * TAU if i % 3 else p.j(.9); q = np.array([x, -.03 + h, z]); d = np.array([math.sin(a), .25 - h, math.cos(a)]); d /= np.linalg.norm(d); s = np.array([math.cos(a), 0, -math.sin(a)]); l = .085 + p.r.random() * .035; c = [0x6c8652, 0x7f9659, 0x5d7a4a][i % 3]
        p.sheet([[q - s * l * .18, q + s * l * .18], [q + d * l * .45 - s * l * .52, q + d * l * .45 + s * l * .52], [q + d * l - s * l * .30 - [0, .012, 0], q + d * l + s * l * .30 - [0, .012, 0]]], [c, dim(c, 1.12)], ang=50)
    for i in range(7):
        x = -.40 + i * .133 + p.j(.03); y = .14 + p.r.random() * .06; z = .14 + p.j(.05); c = 0xc9493a if i % 3 else 0xf0e6d8; p.tube([[x, 0, z], [x + p.j(.02), y, z + .02]], .005, 4, 0x6c8652, cap=False)
        for k in range(5): a = k * 1.257 + i; q = np.array([x, y, z + .02]); d = np.array([math.sin(a), .35, math.cos(a)]); t = np.array([math.cos(a), 0, -math.sin(a)]); p.sheet([[q - t * .006, q + t * .006], [q + d * .026 - t * .017, q + d * .026 + t * .017], [q + d * .042 - t * .008 - [0, .006, 0], q + d * .042 + t * .008 - [0, .006, 0]]], [dim(c, .82), c], ang=50)
        p.blob(.009, 0xe2b64a, x, y + .008, z + .02, .7, det=1)
@part('stool', seed=156, reach=.3, gutter=1)                                 # .4 high, round, three legs
def _(p):
    p.lathe([(0, .36), (.19, .36), (.205, .375), (.205, .40), (.19, .413), (0, .415)], 18, 0x9a7b5c, ang=35)
    for i in range(3): a = i * 2.094 + .4; p.beam([math.sin(a) * .19, 0, math.cos(a) * .19], [math.sin(a) * .11, .37, math.cos(a) * .11], .042, 0x7a5f49, bev=.008)
@part('heron', seed=157, reach=1.2, gutter=.7, ground=True)                  # the Old Heron: a rock in the tideway that has the shape of a bird asleep on one leg. Fourteen high, looks along +x
def _(p):
    w = Wood(9); lump(w, [0, .2, 0], [5.6, 2.6, 4.7]); lump(w, [-2.1, 1.7, .9], [3.0, 1.9, 2.6]); lump(w, [1.8, 1.3, -1.5], [2.8, 2.0, 2.3])
    w.limb([[-.2, 1.5, 0], [-.5, 3.6, .1], [-.2, 5.0, .1]], [2.4, 1.9, 2.1], 12, groove=.05, lobes=3, turn=.5); lump(w, [.1, 6.6, .2], [3.7, 2.15, 2.15], rz=.42); lump(w, [-2.5, 5.1, .15], [2.0, .85, 1.0], rz=.62)
    w.limb([[2.2, 7.4, .2], [3.0, 8.7, .25], [2.7, 10.0, .3], [2.0, 11.1, .35], [2.2, 12.2, .4]], [1.75, 1.35, 1.08, .95, .95], 12, groove=.04, lobes=2, turn=.3); lump(w, [2.6, 12.5, .42], [1.25, .86, .78], rz=-.15); lump(w, [3.9, 11.9, .44], [1.75, .42, .40], rz=-.55); lump(w, [1.3, 12.7, .4], [1.05, .34, .36], rz=-.38)
    q = p.r.random(6) * 6
    def cut(v):                                                             # beds of rock run through it, leaning a little; the weather has taken the soft ones back
        b = v[1] * 1.0 + v[0] * .16 + v[2] * .08; s = math.sin(b * 2.6 + q[0]) + .5 * math.sin(b * 5.1 + q[1]); r = np.array([v[0] - .4, 0, v[2] - .2]); L = np.linalg.norm(r); return v + (r / max(L, 1e-6)) * .34 * s * min(1, L) + np.array([.10 * math.sin(v[1] * 1.7 + v[2] * 2.1 + q[2]), 0, .10 * math.sin(v[1] * 1.9 + v[0] * 1.6 + q[3])])
    w.V = [cut(np.array(v)) for v in w.V]
    def col(c, n):
        if c[1] < .9: return 0x5f625a if c[1] < .35 else 0x73706a              # wet, with weed, as high as the tide comes
        if n[1] > .62 and c[1] > 3: return 0xd8d2c4 if c[1] > 11 or (c[1] > 7.3 and math.sin(c[0] * 3 + c[2] * 4) > .2) else 0x87906a     # what birds and moss leave on its back
        b = math.sin((c[1] + c[0] * .16 + c[2] * .08) * 2.6 + q[0]); return 0xa39385 if b > .45 else 0x8a7d76 if b < -.55 else 0x978a80
    melt(p, w, .26, 1500, col, 22)
    p.lathe([(.12, 0), (.13, .02), (.10, .05), (0, .055)], 12, 0x2f2a28, 0, 0, 0) if False else None
