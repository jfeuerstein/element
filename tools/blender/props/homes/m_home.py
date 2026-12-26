"""Rooms of the delta: a door whose leaves turn, and what stands behind it. Same hand as the props outside: worn timber with its edges taken off, few colours, nothing quite true."""
from kit import *
FR, SILL, BAR, LEAF = 0x5c4636, 0x8a6a50, 0x65412f, 0x7a5140
OAK, OLD, PALE, IRON, ASH, REED, STRAW, BRASS = 0x86664c, 0x5f4938, 0xa98a66, 0x45423f, 0xb9b0a2, 0xb5a272, 0xc9b27c, 0xb8924e
T0, T1 = (lambda k=1.: ('T0', k)), (lambda k=1.: ('T1', k))
def paper(p, w, h, x, y, z, back=False):
    F = [[0, 1, 2, 3]] if not back else [[3, 2, 1, 0]]; p.add([[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]], F, 0xffffff, mat=2, keep=True)
# ------------------------------------------------------------------ the door: 1.2 wide, 1.95 high, like the one in m_house.py
@part('doorway', seed=501, reach=.25, gutter=1)
def _(p):
    W, H = 1.2, 1.95
    for s in (-1, 1): p.box(.13, H + .02, .24, FR, s * (W / 2 + .06), 0, .04); p.box(.19, .14, .29, 0x8f8578, s * (W / 2 + .06), -.02, .05, bev=.02)
    p.box(W + .26, .07, .30, 0x7a5c46, 0, -.03, .05); p.box(W + .56, .16, .26, FR, 0, H + .01, .06, bev=.03)
    for s in (-1, 1): p.box(.14, .10, .24, FR, s * (W / 2 + .30), H + .10, .06, rz=s * .22)
    for i in range(4): p.push(-.42 + i * .28, H + .085, .19, math.pi / 2); p.cyl(.045, .035, .05, 6, SILL, bev=.01); p.pop()
def leaf(p, s):                                                                  # hung at x = 0, it reaches to s * .594; seen from both sides
    H, w = 1.95, .588; x = s * w / 2
    for q in (-1, 1): p.box(.075, H - .05, .055, LEAF, x + q * (w / 2 - .038), .03, 0, bev=.01)
    for y, h in ((.03, .12), (.70, .075), (.86, .075), (H - .13, .11)): p.box(w - .1, h, .05, LEAF, x, y, 0, bev=.008)
    for i in range(3): p.box((w - .16) / 3 - .006, .54, .028, dim(LEAF, .84 + .1 * (i % 2)), x + (i - 1) * (w - .16) / 3, .15, 0, bev=.006)
    p.box(w - .16, .09, .024, dim(LEAF, .8), x, .772, 0, bev=0); paper(p, w - .14, H - 1.05, x, .925, .004); paper(p, w - .14, H - 1.05, x, .925, -.004, True)
    for i in range(1, 3): p.box(.022, H - 1.05, .03, BAR, x - w / 2 + .07 + i * (w - .14) / 3, .925, 0, bev=0)
    for i in range(1, 4): p.box(w - .14, .022, .03, BAR, x, .925 + i * (H - 1.05) / 4, 0, bev=0)
    e = s * (w - .075)                                                           # a ring to pull by, on both sides
    for f in (1, -1): p.push(e, .98, f * .028, f * math.pi / 2); p.lathe([(0, 0), (.045, 0), (.045, .010), (.018, .024), (0, .024)], 10, BRASS, ang=40); p.pop(); p.tube([[e + math.sin(a) * .036, .95 + math.cos(a) * .036, f * .058] for a in [i / 10 * TAU for i in range(11)]], .008, 5, 0x9a7a40, cap=False)
@part('leafL', seed=502, reach=.2, gutter=1)
def _(p): leaf(p, 1)
@part('leafR', seed=503, reach=.2, gutter=1)
def _(p): leaf(p, -1)
@part('flap', seed=504, reach=.2, gutter=1)                                     # a boarded flap that hangs from y = 0 over a window of 1.2 by .8; its stick hangs behind it
def _(p):
    W, H = 1.36, .92
    for i in range(6): p.box(W / 6 - .008, H + (.02 if i % 2 else 0), .028, dim(OLD, [1.12, .98, 1.2, 1.05, .92, 1.15][i]), -W / 2 + (i + .5) * W / 6, -H, .02, rz=p.j(.008), bev=.006)
    for y in (-.16, -.74): p.box(W - .04, .075, .03, FR, 0, y, .046, bev=.008); p.box(W - .04, .06, .02, FR, 0, y, -.004, bev=0)
    for s in (-1, 1): p.box(.09, .07, .05, IRON, s * .42, -.05, .03, bev=0)
    p.beam([.52, -.80, -.02], [.50, -.12, -.03], .026, SILL)
# ------------------------------------------------------------------ bowls: T0 the glaze, T1 where it has run
def bowl(p, prof, inner, seg=16):
    n = len(prof); col = [0x9a7f62] * 2 + [T0(.92)] * max(1, n - 4) + [T1(1.)] * 2; p.lathe(prof + inner, seg, col[:n - 1] + [T1(1.05)] + [T0(.8)] * len(inner), ang=70, wob=.035)
@part('bowlA', seed=511, reach=.05, ground=True)                                 # wide and low
def _(p): bowl(p, [(0, 0), (.032, 0), (.034, .012), (.052, .02), (.074, .045), (.080, .066)], [(.074, .066), (.05, .028), (0, .022)])
@part('bowlB', seed=512, reach=.05, ground=True)                                 # upright, a dent for the thumb
def _(p): bowl(p, [(0, 0), (.030, 0), (.032, .010), (.055, .016), (.062, .050), (.060, .086)], [(.054, .086), (.052, .03), (0, .022)])
@part('bowlC', seed=513, reach=.05, ground=True)                                 # round in the belly, drawn in at the lip
def _(p): bowl(p, [(0, 0), (.026, 0), (.028, .010), (.056, .026), (.068, .052), (.058, .078)], [(.052, .078), (.056, .05), (0, .02)])
# ------------------------------------------------------------------ the hearth, let into the floor
@part('hearth', seed=521, reach=.4, gutter=1)
def _(p):
    W, D = 1.7, 1.25
    for s in (-1, 1): p.box(W + .24, .10, .17, OLD, 0, -.02, s * (D / 2 + .04), bev=.02); p.box(.17, .10, D - .09, OLD, s * (W / 2 + .04), -.02, 0, bev=.02)
    n = 12; G = [[[-W / 2 + W * i / n, -.05 + .05 * math.sin(i * 1.7) * math.sin(j * 1.3) * (0 < i < n and 0 < j < 8) - .02 + (.045 if (i - 6) ** 2 + (j - 4) ** 2 < 7 else 0), D / 2 - D * j / 8] for j in range(9)] for i in range(n + 1)]; p.sheet(G, ASH)
    for i in range(9): a = i / 9 * TAU; r = .30 + p.j(.02); p.blob(.085 + p.j(.015), [0x7d776c, 0x6d675e, 0x8c867a][i % 3], math.sin(a) * r, .0, math.cos(a) * r * .92, .75, 1.15)
    for a in (.3, 1.4, 2.5): p.tube([[math.sin(a) * -.24, .03, math.cos(a) * -.24], [math.sin(a) * .24, .06, math.cos(a) * .24]], .035, 7, [0x4a3a30, 0x3a2f29, 0x55433a][int(a)], lump=.1)
    p.lathe([(.17, .015), (.11, .055), (0, .07)], 9, 0xff8a3c, ang=80, wob=.1, mat=1)
@part('hook', seed=522, reach=.3, gutter=1)                                      # comes down from a beam: y = 0 is where the pot hangs, 2.4 above it the beam. The lever that holds it is carved like a gull with its wings half shut
def _(p):
    p.tube([[0, 2.45, 0], [0, .42, 0]], .022, 7, OLD); p.tube([[.05, .95, 0], [.05, .06, 0], [.03, .0, 0], [-.01, -.015, 0], [-.03, .02, 0]], .011, 6, IRON)
    p.slab([(-.27, -.02), (-.12, -.075), (.06, -.07), (.20, -.02), (.33, .055), (.20, .05), (.10, .045), (.03, .11), (-.08, .10), (-.05, .05), (-.16, .045), (-.24, .03)], .07, PALE, 0, .66, 0, bev=.014); p.blob(.012, 0x2a2420, -.205, .665, .036)
@part('pot', seed=523, reach=.15)                                                # hangs by its handle at y = 0; what is in it stands four fingers under the rim
def _(p):
    p.push(0, -.50, 0); p.lathe([(0, 0), (.13, .01), (.22, .06), (.262, .15), (.255, .24), (.268, .27), (.268, .285), (.24, .285), (.238, .235)], 18, [IRON] * 5 + [dim(IRON, 1.2)] * 3, ang=50); p.lathe([(.24, .225), (.12, .228), (0, .23)], 14, 0xc08a4a, ang=80)
    for x, z, c in ((-.10, .05, 0xd8c08a), (.07, .11, 0x7f8f4c), (.04, -.09, 0xb4532f), (-.03, -.02, 0x8fa05c), (.13, -.02, 0xd8c08a)): p.blob(.032, c, x, .232, z, .4, 1.2)
    for s in (-1, 1): p.tube([[s * .262, .22, -.03], [s * .30, .25, 0], [s * .262, .22, .03]], .012, 6, IRON)
    a = [i / 12 * math.pi for i in range(13)]; p.tube([[math.cos(q) * .295, .245 + math.sin(q) * .255, 0] for q in a], .010, 6, dim(IRON, .9)); p.beam([-.05, .23, .06], [.24, .50, .20], .022, PALE); p.pop()
# ------------------------------------------------------------------ furniture
@part('lowtable', seed=531, reach=.3, ground=True)
def _(p):
    L, W, H = 2.1, .86, .36
    for i, z in enumerate((-.285, 0, .285)): p.box(L + p.j(.02), .05, .278, [OAK, dim(OAK, 1.08), dim(OAK, .94)][i], 0, H - .05, z, bev=.012)
    for s in (-1, 1): p.slab([(-.36, 0), (-.22, 0), (-.18, .10), (.18, .10), (.22, 0), (.36, 0), (.31, H - .05), (-.31, H - .05)], .06, OLD, s * (L / 2 - .24), 0, 0, 0, math.pi / 2, 0, bev=.012)
    p.beam([-L / 2 + .2, .2, 0], [L / 2 - .2, .2, 0], .05, OLD, .07)
@part('cushion', seed=532, reach=.15, ground=True)                               # woven of rush, round, sat hollow
def _(p): p.lathe([(0, 0), (.24, 0), (.285, .035), (.28, .075), (.22, .095), (.10, .078), (0, .07)], 18, [T0(.7), T0(.82), T0(.95), T0(1.05), T0(.98), T0(.92)], ang=50, wob=.03)
@part('mat', seed=533, reach=.1, gutter=1)                                       # 1.8 by .9, edges bound
def _(p):
    p.box(1.8, .022, .9, STRAW, 0, 0, 0, bev=.006)
    for i in range(17): p.box(.012, .004, .82, dim(STRAW, .86), -.8 + i * .1, .022, 0, bev=0)
    for s in (-1, 1): p.box(1.8, .008, .06, T0(1.), 0, .02, s * .42, bev=0)
@part('platform', seed=534, reach=.4, ground=True)                               # to sleep on: 2.7 long, 1.9 deep, its front at +z, .46 high; two doors to what lies under it
def _(p):
    L, D, H = 2.7, 1.9, .46
    for i in range(7): p.box(L, .05, D / 7 - .006, dim(OAK, [1, 1.07, .95, 1.02, .92, 1.05, .98][i]), 0, H - .05, -D / 2 + (i + .5) * D / 7, bev=.008)
    p.box(L + .06, .10, .09, OLD, 0, H - .085, D / 2, bev=.02); p.box(L, .06, .06, OLD, 0, 0, D / 2 - .03)
    for x in (-L / 2 + .05, -.02, L / 2 - .05): p.box(.09, H - .08, .08, OLD, x, 0, D / 2 - .03)
    for s in (-1, 1): p.box(L / 2 - .16, H - .15, .03, PALE, s * L / 4, .05, D / 2 - .045, bev=.01); p.box(.12, .035, .02, OLD, s * .16, .24, D / 2 - .025, bev=.008)
    p.box(.04, H - .06, D - .1, OAK, -L / 2 + .02, 0, 0); p.box(.04, H - .06, D - .1, OAK, L / 2 - .02, 0, 0)
@part('quilt', seed=535, reach=.2, gutter=1)                                     # a bed made up: pillow at -x, the quilt turned back once. T0 the cloth, T1 its lining
def _(p):
    p.box(1.95, .09, .92, 0xd9cdb2, 0, 0, 0, bev=.035, seg=2); p.push(-.78, .09, 0); p.lathe([(0, -.31), (.07, -.30), (.095, -.24), (.10, 0), (.095, .24), (.07, .30), (0, .31)], 10, 0xe6dcc4, ang=70) if False else None; p.pop()
    p.push(-.76, .15, 0, math.pi / 2); p.lathe([(0, -.31), (.06, -.305), (.09, -.25), (.095, 0), (.09, .25), (.06, .305), (0, .31)], 12, 0xe6dcc4, ang=70, sz=.75); p.pop()
    n, m = 11, 8; G = []
    for i in range(n + 1):
        u = i / n; x = -.42 + u * 1.46; row = []
        for j in range(m + 1): v = j / m * 2 - 1; e = abs(v); row.append([x, .165 + .028 * math.sin(u * 9 + v * 3) * (1 - e) + .03 * math.cos(v * 1.4) - .15 * max(0, e - .78) / .22 - (.10 * max(0, u - .92) / .08), -v * .54])
        G.append(row)
    cols = [T0(.94 + .1 * ((i // 2 + j // 2) % 2)) for i in range(n) for j in range(m)]; p.sheet(G, cols, .03)
    p.sheet([[[-.46 + .24 * a, .215 + .025 * math.sin(a * math.pi), -(b / 6 * 2 - 1) * .53 ] for b in range(7)] for a in (0, .5, 1)], T1(1.), .03)
@part('rack', seed=536, reach=.3, gutter=1)                                      # five boards for bowls, 3.0 wide, 1.95 high, its back on the wall at z = 0; boards at .02, .42, .82, 1.22, 1.62
def _(p):
    for s in (-1, 0, 1): p.box(.07, 1.95, .28, OLD, s * 1.47, 0, .15, bev=.012)
    for k in range(5):
        for s in (-1, 1): p.box(1.41, .035, .27, dim(OAK, [1, .93, 1.06, .97, 1.03][k]), s * .735, k * .4, .15, bev=.008); p.box(1.41, .045, .022, OLD, s * .735, k * .4 + .02, .285, bev=.006)
    p.box(3.16, .08, .36, OLD, 0, 1.95, .16, bev=.02)
@part('chest', seed=537, reach=.25, ground=True)                                 # 1.0 by .56, .5 high, no lid
def _(p):
    W, D, H = 1.0, .56, .5
    for y in range(3):
        for s in (-1, 1): p.box(W, H / 3 - .006, .035, dim(OAK, [.95, 1.05, 1][y]), 0, y * H / 3, s * (D / 2 - .018), bev=.008); p.box(.035, H / 3 - .006, D - .07, dim(OAK, [1, .93, 1.04][y]), s * (W / 2 - .018), y * H / 3, 0, bev=.008)
    p.box(W - .06, .03, D - .06, OLD, 0, .02, 0, bev=0)
    for x in (-.36, .36):
        for s in (-1, 1): p.box(.06, H + .01, .02, IRON, x, 0, s * D / 2, bev=.004)
    p.box(.12, .14, .03, BRASS, 0, H - .16, D / 2, bev=.01)
@part('chestlid', seed=538, reach=.2, gutter=1)                                  # turns about its back edge: y = 0, z = 0 there, it reaches to z = .58
def _(p):
    for i in range(4): p.box(1.04, .04, .142, dim(OAK, [1.02, .94, 1.06, .98][i]), 0, .0 + [0, .022, .022, 0][i], .075 + i * .144, bev=.01)
    for x in (-.36, .36): p.box(.06, .015, .57, IRON, x, .052, .29, bev=.004)
@part('standlamp', seed=539, reach=.2, ground=True)                              # a paper lamp on a stand, 1.05 high; its paper glows by itself
def _(p):
    p.box(.30, .04, .30, OLD, 0, 0, 0, bev=.012)
    for a in range(4): q = a * math.pi / 2 + math.pi / 4; p.beam([math.sin(q) * .15, .03, math.cos(q) * .15], [math.sin(q) * .125, 1.05, math.cos(q) * .125], .022, OLD)
    for y in (.42, 1.0): p.box(.215, .022, .215, OLD, 0, y, 0, bev=.005)
@part('lampshade', seed=540, reach=.2, gutter=1)
def _(p): p.push(0, .44, 0, 0, math.pi / 4); p.lathe([(.142, 0), (.134, .56)], 4, 0xffe0a0, ang=10, mat=1); p.pop()
# ------------------------------------------------------------------ whoever sleeps on the warm side
FUR, FURB = 0xa2673f, 0xe4d2b4
@part('cat', seed=551, reach=.15, ground=True)                                   # curled up, nose to the tail that lies round it; without its head. Tail ringed
def _(p):
    n = 13; P, R = [], []
    for i in range(n): u = i / (n - 1); a = -.9 + u * 3.7; r = .135; P.append([math.sin(a) * r, .085 + .02 * math.sin(u * math.pi), math.cos(a) * r]); R.append(.058 + .052 * math.sin(min(1, u * 1.15) * math.pi) ** .7)
    p.tube(P, R, 12, FUR, ang=80); p.blob(.085, FUR, .03, .07, .02, .85)
    t = [[math.sin(a) * (.215 + .012 * math.sin(a * 2)), .035, math.cos(a) * .215] for a in [2.7 + i * .34 for i in range(9)]]; R2 = [.03, .034, .036, .036, .036, .034, .032, .028, .012]
    for i in range(8): p.tube([t[i], t[i + 1]], [R2[i], R2[i + 1]], 8, FURB if i in (3, 5, 7) else dim(FUR, .86), ang=80, cap=i == 7)
    for x, z in ((-.075, .215), (-.02, .235)): p.blob(.03, FURB, x, .025, z, .7, 1, 1.4)
@part('cathead', seed=552, reach=.08, gutter=1)                                  # looks along +z; y = 0 is its throat. One ear is short of its tip
def _(p):
    p.blob(.072, FUR, 0, .045, .02, .86, 1.08, 1., lump=.015, det=2); p.blob(.036, FURB, 0, .024, .078, .72, 1.15, .8, lump=.02, det=2); p.blob(.010, 0x7a4438, 0, .036, .108, .7, 1.2)
    for s in (-1, 1):
        h = .075 if s > 0 else .055; p.slab([(-.032, 0), (.032, 0), (.018, h * .8), (.004, h) if s > 0 else (-.012, h * .9)], .018, FUR, s * .046, .088, .0, -.15, -s * .25, -s * .28, bev=.004); p.tube([[s * .046, .056, .083], [s * .034, .050, .091], [s * .022, .054, .093]], .0035, 4, 0x3a261c)
# ------------------------------------------------------------------ small things that say somebody lives here
@part('dipper', seed=561, reach=.1, gutter=1)
def _(p): p.cyl(.045, .05, .07, 10, PALE); p.tube([[.04, .05, 0], [.36, .10, 0]], .011, 6, OAK)
@part('towels', seed=562, reach=.15, gutter=1)                                   # a bar on the wall, 1.0 long, three cloths over it
def _(p):
    p.tube([[-.52, 0, .09], [.52, 0, .09]], .015, 7, PALE)
    for s in (-1, 1): p.box(.05, .09, .10, OLD, s * .48, -.05, .05)
    for i, (x, h) in enumerate(((-.27, .34), (.05, .42), (.31, .29))): w = .13; p.sheet([[[x - w + w * 2 * a / 3, .018 - (h if b == 3 else h * .5 if b == 2 else .02 if b == 1 else 0) , .108 + .008 * math.sin(a * 2.3 + b)] for b in range(3, -1, -1)] for a in range(4)], [0xe6dcc4, T0(1.), 0xd2c4a4][i], .012)
@part('teabox', seed=563, reach=.12, ground=True)
def _(p): p.box(.24, .20, .18, T0(1.), 0, 0, 0, bev=.012); p.box(.26, .05, .20, T0(.82), 0, .2, 0, bev=.014); p.box(.10, .09, .006, 0xe6dcc4, 0, .06, .091, bev=0)
