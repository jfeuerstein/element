"""What people put up because of a page: gates, boards, letter boxes, cairns, tide marks, a fire of stakes. T0 is the paint of a gate."""
from kit import *
from m_well import ring
T0 = lambda k=1.0: ('T0', round(k, 2)); BRASS, RED, BLACK, PALE = 0xb8924a, 0xb8432f, 0x3a322f, 0xb5aa98; S = [0xa39a8c, 0xada496, 0x978e80, 0xb3aa9b, 0x8c8478]
def nails(p, P, r=.022, col=BLACK):                                         # round heads that look out along z
    for x, y, z in P: p.push(x, y, z, math.pi / 2); p.lathe([(r, 0), (r * .8, r * .5), (0, r * .75)], 7, col, ang=80); p.pop()
@part('gatepost', seed=130, reach=.5, gutter=1)                             # one post of a gate, 5 high, its foot 1.4 under the ground. The way goes along z, the lintel along x
def _(p):
    p.box(1.42, 1.50, 1.42, S[2], 0, -1.4, 0, bev=.05, tx=.94, tz=.94, seg=2); p.box(1.22, .17, 1.22, S[0], 0, .10, 0, bev=.03, seg=2)
    p.lathe([(.60, .27), (.66, .33), (.66, .39), (.56, .46), (.52, .47)], 28, S[1], ang=40)                                  # a cushion of stone between the block and the wood
    w = .82; cut = [(.47, .80, BLACK, 1.02), (.80, .87, BRASS, 1.07), (.87, 1.42, T0(.86), 1.0), (1.42, 3.02, T0(1), .985), (3.02, 3.30, BLACK, 1.09), (3.30, 4.28, T0(1), .95), (4.28, 5.02, T0(.93), .94)]
    for y0, y1, c, k in cut: p.box(w * k, y1 - y0 + .004, w * k, c, 0, y0, 0, bev=.05 if k <= 1.02 else .018, seg=2, wob=.12)
    for s in (-1, 1):
        for a in (0, 1):                                                    # a sunk field on each side of the shaft, framed by a thin moulding
            p.push(0, 0, 0, 0, a * math.pi / 2)
            for x0, x1, y0, y1 in ((-.25, .25, 1.55, 1.59), (-.25, .25, 2.86, 2.90), (-.25, -.215, 1.55, 2.90), (.215, .25, 1.55, 2.90)): p.box(x1 - x0, y1 - y0, .03, T0(.74), (x0 + x1) / 2, y0, s * (w * .985 / 2 + .004), bev=.006)
            p.pop()
        nails(p, [(x, 3.16, s * .45) for x in (-.28, -.09, .09, .28)] if s > 0 else [], .032, BRASS)
        p.push(0, 0, 0, 0, math.pi); nails(p, [(x, 3.16, .45) for x in (-.28, -.09, .09, .28)] if s < 0 else [], .032, BRASS); p.pop()
        P = [(0, 0), (.13, .02), (.22, .13), (.27, .27), (.38, .34), (.52, .40), (.60, .52), (.74, .57), (.86, .68), (.86, .80), (.0, .80)]        # a carved knee under the lintel, on both sides of the post
        p.push(s * .36, 4.24, 0, 0, 0 if s > 0 else math.pi); p.slab(P, .20, BLACK if False else 0x5a4438, bev=.018); p.slab([(x * .8 + .02, y * .78 + .13) for x, y in P[:-1]] + [(.02, .755)], .235, T0(.80), bev=.012); p.pop()
@part('gatebeam', seed=131, reach=.4, gutter=1)                             # the two beams of a gate whose posts stand 5 apart. y 0 is the under side of the lintel, 0.7 its top, where the roof sits
def _(p):
    L, n = 3.72, 24; up = lambda x: .20 * max(0, (abs(x) - 2.2) / 1.5) ** 2; X = [lerp(-L, L, i / n) for i in range(n + 1)]
    for z, th, y0, y1, c in ((0, .92, 0, .52, T0(1)), (0, 1.10, .50, .70, T0(.84))): p.slab([(x * (1 + (.0 if y0 < .1 else .02)), y0 + up(x)) for x in X] + [(x * 1.02, y1 + up(x)) for x in X[::-1]], th, c, bev=.03, ang=50)
    for s in (-1, 1):
        for z in (-1, 1):
            p.slab([(x, .055 + up(x)) for x in X[1:-1]] + [(x, .10 + up(x)) for x in X[1:-1][::-1]], .03, BRASS, 0, 0, z * .467, bev=.006) if s > 0 else None    # a line of gilt along the foot of the lintel
        p.push(s * (L + .012), .02 + up(L), 0, 0, 0); p.box(.05, .50, .86, CREAM, 0, 0, 0, bev=.012); p.box(.06, .30, .60, T0(.8), 0, .10, 0, bev=.01); p.pop()          # the cut ends are painted pale, as end grain is, against the rain
        p.push(s * 3.06, 0, 0); p.box(.12, .74, 1.16, BLACK, 0, .02, 0, bev=.012); p.pop()
    p.box(5.0 + 1.24, .40, .52, T0(.92), 0, -1.10, 0, bev=.03, seg=2)                                                              # the tie goes through both posts and is held by a wedge on the far side
    for s in (-1, 1): p.box(.10, .66, .20, 0x6b5240, s * 3.0, -1.23, 0, bev=.014, tx=.7); p.box(.04, .30, .42, CREAM, s * 3.125, -1.05, 0, bev=.01)
    for i in (-2, -1, 1, 2):                                                                                                      # struts like frogs' legs between the beams
        x = i * .86; P = [(-.34, 0), (-.20, .03), (-.12, .14), (0, .22), (.12, .14), (.20, .03), (.34, 0), (.36, .10), (.24, .17), (.20, .30), (.22, .42), (.24, .68), (-.24, .68), (-.22, .42), (-.20, .30), (-.24, .17), (-.36, .10)]
        p.slab(P, .20, T0(.80), x, -.70, 0, bev=.014)
        for z in (-1, 1): p.push(x, -.31, z * .10, 0 if z > 0 else math.pi, 0, 0); p.push(0, 0, 0, math.pi / 2); p.lathe([(.085, 0), (.085, .025), (.05, .035), (.03, .02), (0, .02)], 14, BRASS, ang=40); p.pop(); p.pop()
    p.box(1.06, .74, .14, BLACK, 0, -.72, .10, bev=.02, rx=.10); p.box(.88, .56, .06, 0x4b6a6a, 0, -.63, .185, bev=.01, rx=.10)                    # a small board leans out in the middle: a path that climbs between two hills, cut and gilt
    p.push(0, -.63, .218, .10); p.tube([[-.30, .10, 0], [-.10, .16, 0], [.10, .13, 0], [.02, .26, 0], [.10, .36, 0], [.03, .46, 0]], [.030, .028, .026, .022, .018, .012], 6, BRASS, flat=.5, ref=[0, 0, 1])
    for q in (-1, 1): p.tube([[q * .36, .14, 0], [q * .27, .30, 0], [q * .20, .38, 0], [q * .13, .26, 0]], [.012, .020, .022, .010], 6, BRASS, flat=.5, ref=[0, 0, 1])
    p.pop()
@part('board', seed=132, reach=.3, gutter=1)                                # a board to be read from the front (+z): 2.8 wide, planks from .95 to 2.72, posts up to 2.9
def _(p):
    for s in (-1, 1): p.box(.17, 3.3, .17, DARK, s * 1.26, -.4, -.03, bev=.02); p.beam([s * 1.26, .0, -.62], [s * 1.26, 1.05, -.08], .09, DARK); p.box(.36, .22, .36, S[2], s * 1.26, -.08, -.03, bev=.04, seg=2)
    y = .98; H = [.33, .29, .36, .31, .37]
    for i, h in enumerate(H): p.box(2.44 + p.j(.03), h - .012, .055, dim(BOARDS[i % 4], .92 + p.j(.05)), p.j(.012), y, .02 + p.j(.006), bev=.008, rz=p.j(.004)); y += h
    for yy, d in ((.90, .12), (2.63, .12)): p.box(2.86, .11, d, DARK, 0, yy, .025, bev=.014)
    for s in (-1, 1): p.box(.09, 1.64, .10, DARK, s * 1.22, 1.0, .035, bev=.012)
    nails(p, [(s * .95 + p.j(.02), .98 + sum(H[:i]) + h * q, .050) for i, h in enumerate(H) for s in (-1, 1) for q in (.28, .72)], .014)
def leaf(p, w, h, x, y, z, col=PAPER, rz=0, curl=.05, pins=2):              # a sheet pinned at its upper corners; the lower ones come away from the wood. What is drawn on it goes in its own measure: p.pop() when it is done
    p.push(x, y, z, 0, 0, rz); n, m = 7, 6; r = p.r.random(4)
    G = [[(-w / 2 + w * j / n, -h * i / m, .004 + curl * ((i / m) ** 3) * (abs(j / n - .5) * 2) ** 3 * (.4 + r[0 if j < n / 2 else 1]) + .010 * (1 + math.sin(j / n * 5 + r[2] * 6)) * (i / m)) for j in range(n + 1)] for i in range(m, -1, -1)]
    p.sheet(G, [dim(col, .97 + p.j(.03)) for _ in range(n * m)], th=.004, ang=70); f = lambda u, v: (-w / 2 + w * u, -h * v, .010 + curl * v ** 3 * (abs(u - .5) * 2) ** 3 * .5 + .010 * v)
    nails(p, [(-w / 2 + .05 + i * (w - .10) / max(1, pins - 1), -.05, .006) for i in range(pins)], .016, RED); return f
def lay(p, f, P, r, col):                                                   # ink on a sheet: a flat line through points given in parts of its width and height
    p.tube([f(u, v) for u, v in P], r, 5, col, flat=.25, ref=[0, 0, 1], cap=False)
def patch(p, f, P, col, up=.002):                                           # a field of colour: a leaf of its own, a hair over the paper
    b = bmesh.new(); b.faces.new([b.verts.new((u, 1 - v, 0)) for u, v in P]); bmesh.ops.triangulate(b, faces=b.faces[:])
    for v in b.verts: v.co = Vector(f(v.co.x, 1 - v.co.y)) + Vector((0, 0, up))
    b.normal_update(); [q.normal_flip() for q in b.faces if q.normal.z < 0]; p.bm(b, col, 80, keep=True)
@part('mapsheet', seed=133, reach=.12, gutter=1)                            # the new map on a board (stand it where the board stands): sea, two shores, hills, the way in red. 2.1 wide
def _(p):
    f = leaf(p, 2.14, 1.42, 0, 2.60, .055, 0xeadfc2, curl=.07, pins=3); e = lambda *a: [(a[i], a[i + 1]) for i in range(0, len(a), 2)]
    patch(p, f, e(.05, .07, .05, .93, .30, .93, .34, .80, .28, .68, .36, .55, .33, .40, .42, .30, .38, .18, .44, .07), 0x9fbfbd); patch(p, f, e(.10, .45, .13, .56, .21, .58, .24, .48, .18, .40), 0xd9c08a, .004); patch(p, f, e(.62, .52, .60, .62, .68, .70, .78, .67, .80, .56, .71, .49), 0x9fbfbd)
    for c in ((.55, .20), (.63, .16), (.72, .22), (.82, .17), (.88, .27)): lay(p, f, [(c[0] - .035, c[1] + .07), (c[0], c[1]), (c[0] + .04, c[1] + .075)], .008, 0x6d5a48); lay(p, f, [(c[0] + .004, c[1] + .015), (c[0] + .014, c[1] + .055)], .005, 0x6d5a48)
    lay(p, f, e(.44, .07, .38, .18, .42, .30, .33, .40, .36, .55, .28, .68, .34, .80, .30, .93), .009, 0x4a5c62); lay(p, f, e(.62, .52, .60, .62, .68, .70, .78, .67, .80, .56, .71, .49, .62, .52), .007, 0x4a5c62); lay(p, f, e(.70, .49, .67, .38, .71, .28), .007, 0x6f9aa2)
    lay(p, f, e(.40, .86, .50, .80, .55, .70, .52, .58, .58, .46, .68, .43, .79, .47, .86, .40), .010, RED)
    for u, v in ((.40, .86), (.52, .58), (.86, .40)): p.push(*f(u, v), math.pi / 2); p.lathe([(.034, 0), (.034, .006), (0, .008)], 10, RED, ang=30); p.pop()
    for a, b in (((.05, .06), (.95, .06)), ((.95, .06), (.95, .94)), ((.95, .94), (.05, .94)), ((.05, .94), (.05, .06))): lay(p, f, [(lerp(a[0], b[0], t), lerp(a[1], b[1], t)) for t in np.linspace(0, 1, 7)], .006, 0x5a4a3c)
    for i, w in enumerate((.17, .13, .15)): lay(p, f, [(.62, .78 + i * .05), (.62 + w * .5, .782 + i * .05), (.62 + w, .78 + i * .05)], .006, 0x5a4a3c)
    p.pop()
@part('bills', seed=134, reach=.12, gutter=1)                               # five notices on a board, one of them torn off
def _(p):
    for x, y, w, h, c, rz, k in ((-.78, 2.56, .46, .64, PAPER, .03, 5), (-.20, 2.50, .54, .40, 0xe3d2a8, -.04, 3), (.50, 2.58, .60, .82, 0xf0e6cf, .015, 7), (-.66, 1.82, .62, .46, 0xf0e6cf, -.02, 4), (.06, 1.98, .40, .58, 0xdcc9a0, .05, 5)):
        f = leaf(p, w, h, x, y, .055, c, rz); lay(p, f, [(.22, .15), (.5, .15), (.78, .15)], .014, RED if k == 7 else 0x4a3d33)
        for i in range(k): lay(p, f, [(.13, .28 + i * .62 / k), (.5, .282 + i * .62 / k), (.87 - .3 * (i == k - 1) - .05 * p.r.random(), .28 + i * .62 / k)], .006, 0x5a4a3c)
        if k == 7: p.push(*f(.74, .86), math.pi / 2); p.lathe([(.05, 0), (.05, .005), (0, .006)], 12, RED, ang=30); p.pop()
        p.pop()
    p.add([(.92, 2.30, .062), (1.10, 2.28, .06), (1.10, 2.44, .058), (1.04, 2.40, .06), (.98, 2.45, .058), (.92, 2.42, .06)], [[0, 1, 2, 3, 4, 5]], PAPER, 80, keep=True); nails(p, [(.95, 2.36, .06), (1.07, 2.36, .06)], .016, BLACK)
@part('letterbox', seed=135, reach=.35, gutter=1)                           # the box for what one wants to say: a stone foot, a post, a red box of boards with a brass mouth and a small door. The roof sits at 2.2
def _(p):
    p.lathe([(.46, -.3), (.46, .10), (.40, .16), (.30, .17), (.27, .24), (0, .24)], 22, S[2], ang=40); p.box(.26, .62, .26, DARK, 0, .20, 0, bev=.025, seg=2)
    for a in range(4): p.push(0, 0, 0, 0, a * math.pi / 2); p.slab([(.10, 0), (.16, .02), (.22, .16), (.36, .22), (.38, .32), (.10, .32)], .10, DARK, 0, .42, 0, bev=.012); p.pop()
    p.box(1.00, .09, .90, DARK, 0, .72, 0, bev=.018); W, D, y0, y1 = .84, .74, .80, 2.12
    for a, w, d in ((0, W, D), (1, D, W)):                                  # boards upright on each side
        for s in (-1, 1):
            n = 4; p.push(0, 0, 0, 0, a * math.pi / 2)
            for i in range(n): x = -w / 2 + (i + .5) * w / n; p.box(w / n - .008, y1 - y0, .045, dim(RED, .94 + p.r.random() * .1), x, y0, s * (d / 2 - .02), bev=.007)
            p.pop()
    for x in (-1, 1):
        for z in (-1, 1): p.box(.09, y1 - y0 + .06, .09, 0x8a2f24, x * W / 2, y0 - .02, z * D / 2, bev=.014)
    for y in (y0 - .01, y1 - .02): p.box(W + .16, .07, D + .16, 0x8a2f24, 0, y, 0, bev=.014)
    p.box(W + .02, .03, D + .02, BLACK, 0, y1, 0, bev=0); z = D / 2 + .012
    p.box(.56, .16, .05, BRASS, 0, 1.80, z, bev=.02, seg=2); p.box(.44, .05, .03, 0x1c1614, 0, 1.845, z + .026, bev=.004); p.box(.48, .075, .016, dim(BRASS, 1.12), 0, 1.875, z + .045, bev=.006, rx=-.55); nails(p, [(-.25, 1.88, z + .026), (.25, 1.88, z + .026)], .014, dim(BRASS, .7))            # its flap stands a little open
    p.box(.62, .66, .035, 0xa63a2a, 0, .94, z + .004, bev=.012)
    for x0, y, w, h in ((0, .94, .62, .05), (0, 1.55, .62, .05), (-.285, .94, .05, .66), (.285, .94, .05, .66)): p.box(w, h, .05, 0x8a2f24, x0, y, z + .008, bev=.008)
    for y in (1.04, 1.44): p.box(.16, .045, .012, BLACK, -.25, y, z + .040, bev=.004); p.cyl(.018, .018, .09, 8, BLACK, -.325, y - .02, z + .035)
    p.box(.09, .12, .03, BRASS, .235, 1.19, z + .036, bev=.012); p.box(.014, .04, .006, 0x1c1614, .235, 1.225, z + .053, bev=0)
    p.box(.32, .22, .012, CREAM, 0, 1.17, z + .026, bev=.004); p.tube([[-.145, 1.375, z + .038], [0, 1.27, z + .040], [.145, 1.375, z + .038]], .007, 5, BLACK, flat=.4, ref=[0, 0, 1])                                   # the sign of a folded letter
    p.lathe([(.032, 0), (.032, .008), (0, .010)], 10, RED, 0, 0, 0) if False else None; nails(p, [(0, 1.272, z + .040)], .026, RED)
def stone(p, r, y, x=0, z=0, col=S[1], flat=.52, tip=.05):                    # a stone the river has rounded, laid flat
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=3, radius=1); q = p.r.random(6) * TAU; e = .82 + p.r.random() * .16
    for v in b.verts:
        c = v.co; k = 1 + .07 * math.sin(c.x * 2.3 + q[0]) * math.cos(c.z * 2.1 + q[1]) + .05 * math.sin(c.y * 3.7 + c.x * 1.7 + q[2]); s = abs(c.y) ** .72 * (1 if c.y > 0 else -1); v.co = Vector((c.x * k * r, s * k * r * flat, c.z * k * r * e))
    p.push(x, y + r * flat * .94, z, p.j(tip), p.r.random() * TAU, p.j(tip)); p.bm(b, col, 180); p.pop(); return y + r * flat * 1.80
@part('cairn', seed=136, ground=True, reach=.35, gutter=.9)                  # a cairn, 2.9 high: flat stones, small ones wedged between, a round one on top
def _(p):
    y = -.12
    for i in range(9): a = i / 9 * TAU; stone(p, .20 + p.r.random() * .12, -.10, math.sin(a) * .86, math.cos(a) * .82, S[int(p.r.random() * 5)], .6)
    for i, (r, c) in enumerate(((.90, S[2]), (.76, S[1]), (.68, S[4]), (.58, S[3]), (.50, S[2]), (.40, S[0]), (.31, S[1]), (.21, 0xb48c55))):
        top = stone(p, r, y, p.j(.05), p.j(.05), dim(c, 1 + p.j(.06)), (.40, .44, .38, .46, .40, .46, .5, .72)[i], .04)
        for k in range(3): a = p.r.random() * TAU; stone(p, .07 + p.r.random() * .04, top - .09, math.sin(a) * r * .60, math.cos(a) * r * .60, S[4], .7) if i < 6 else None
        y = top - .035
@part('tidepole', seed=137, reach=.3, gutter=1)                             # a post out on the sand, painted in bands a man's stride apart so that one reads how high the water stands. 3.7 over the ground
def _(p):
    p.box(.20, 4.6, .20, 0x4d7f80, 0, -.9, 0, bev=.022, seg=2, tx=.92, tz=.92)
    for i in range(5): y = .55 + i * .58; p.box(.235, .30, .235, RED if i % 2 else CREAM, 0, y, 0, bev=.016); p.box(.16 if i % 2 else .24, .025, .012, BLACK, 0, y + .14, .122, bev=.003); p.box(.16 if i % 2 else .24, .025, .012, BLACK, 0, y + .14, -.122, bev=.003)
    p.lathe([(.16, 3.68), (.19, 3.72), (.15, 3.80), (.05, 3.86), (0, 3.87)], 14, BRASS, ang=50); p.lathe([(.14, 3.62), (.14, 3.70)], 12, BLACK)
    for i in range(7): a = i / 7 * TAU + p.j(.2); r = .30 + p.j(.05); stone(p, .15 + p.r.random() * .09, -.08, math.sin(a) * r, math.cos(a) * r, dim(S[i % 5], .82), .7)
    for i in range(16): a = int(p.r.random() * 4) * math.pi / 2; y = .06 + p.r.random() ** 1.6 * .50; p.push(0, y, 0, 0, a); p.push(p.j(.08), 0, .102, math.pi / 2); p.lathe([(.026, 0), (.018, .014), (.007, .018), (0, .012)], 6, 0xd8cdb8, ang=50); p.pop(); p.pop()          # barnacles, as high as the tide comes
    p.tube([[.10, 3.30, .06], [.16, 3.0, .10], [.13, 2.72, .12]], .012, 5, ROPE); p.lathe([(0, 2.50), (.06, 2.50), (.075, 2.53), (.045, 2.62), (.02, 2.70), (0, 2.71)], 10, BRASS, .13, 0, .12, ang=60)
@part('tidetower', seed=138, reach=.6, gutter=1)                            # a tower that says how far the sea will come: 9.3 to the floor of its bell, bands of paint, a door, rungs, a gallery. The roof sits at 10.6
def _(p):
    ring(p, 14, 1.05, 1.62, -1.2, .16, gap=.02, col=S, bev=.04, low=True); ring(p, 13, .9, 1.40, .17, .46, gap=.016, col=S, bev=.03, low=True, turn=.2); n = 9; y0, y1 = .46, 8.42; R = lambda y: lerp(1.20, .74, ((y - y0) / (y1 - y0)) ** .85)
    p.lathe([(R(y0) - .035, y0), (R(4) - .035, 4), (R(y1) - .035, y1)], 28, 0x5a5148)
    for k in range(n * 2):                                                  # courses of dressed stone, two to each band of paint
        a, b = y0 + k * (y1 - y0) / n / 2, y0 + (k + 1) * (y1 - y0) / n / 2; c = CREAM if (k // 2) % 2 == 0 else RED; ring(p, 12, R(a) - .16, (R(a) + R(b)) / 2 + p.j(.006), a, b - .012, gap=.012, col=[dim(c, q) for q in (.93, 1, 1.03, .97)], bev=.014, seg=3, turn=(k % 2) * .26, uneven=.06, low=True, wob=.003)
    p.push(0, .46, 1.10, -.055); p.slab([(-.44, 0), (.44, 0), (.44, 1.35), (.30, 1.66), (0, 1.80), (-.30, 1.66), (-.44, 1.35)], .34, S[2], bev=.03); p.slab([(-.31, .02), (.31, .02), (.31, 1.30), (.20, 1.52), (0, 1.62), (-.20, 1.52), (-.31, 1.30)], .37, 0x5f7f7c, bev=.01)
    for x in (-.155, 0, .155): p.box(.012, 1.42, .01, BLACK, x, .06, .187, bev=0)
    for y in (.34, 1.14): p.box(.56, .06, .02, BLACK, 0, y, .190, bev=.006)
    p.push(.20, .78, .20, math.pi / 2); p.lathe([(.05, 0), (.05, .014), (.03, .02), (0, .02)], 10, BRASS); p.pop(); p.pop(); p.box(1.0, .16, .5, S[0], 0, .30, 1.42, bev=.03)
    for i in range(13): y = 2.55 + i * .42; r = R(y); p.tube([[-.19, y, r - .05], [-.19, y, r + .15], [.19, y, r + .15], [.19, y, r - .05]], .020, 6, BLACK)                   # iron rungs over the door up to the gallery
    for a, y in ((1.9, 3.3), (4.3, 5.2), (2.2, 6.9)): p.push(0, 0, 0, 0, a); r = R(y + .3); p.box(.42, .70, .22, S[2], 0, y, r - .02, bev=.02); p.box(.24, .50, .24, 0x2a2421, 0, y + .10, r - .01, bev=.004); p.box(.03, .5, .03, BLACK, 0, y + .10, r + .11, bev=.004); p.pop()
    p.lathe([(.74, 8.30), (.80, 8.42), (1.02, 8.60), (1.10, 8.62), (1.10, 8.70), (.80, 8.70)], 28, S[1], ang=35)
    for i in range(12): a = (i + .5) / 12 * TAU; p.push(0, 0, 0, 0, a); p.slab([(0, 0), (.10, .02), (.20, .14), (.44, .24), (.46, .32), (0, .32)], .10, DARK, .74, 8.40, 0, bev=.012, ry=-math.pi / 2) if False else p.beam([0, 8.44, .74], [0, 8.70, 1.32], .09, DARK); p.pop()
    for i in range(16): a = i / 16 * TAU; p.push(0, 0, 0, 0, a); p.box(.50, .055, .66, dim(BOARDS[i % 4], .95), 0, 8.72, 1.06, bev=.008, tx=1); p.pop()
    for i in range(8): a = (i + .5) / 8 * TAU; p.box(.06, .76, .06, DARK, math.sin(a) * 1.32, 8.74, math.cos(a) * 1.32, bev=.01, ry=a)
    for y in (9.10, 9.46): p.tube([[math.sin(i / 32 * TAU) * 1.32, y, math.cos(i / 32 * TAU) * 1.32] for i in range(33)], .028, 6, DARK, cap=False)
    for x in (-1, 1):
        for z in (-1, 1): p.box(.13, 1.92, .13, DARK, x * .78, 8.74, z * .78, bev=.016); p.beam([x * .78, 10.2, z * .78], [x * .40, 10.6, z * .78], .07, DARK)
    for z in (-1, 1): p.beam([-.95, 10.58, z * .78], [.95, 10.58, z * .78], .13, DARK)
    p.beam([0, 10.5, -.8], [0, 10.5, .8], .12, DARK); p.tube([[0, 10.45, 0], [0, 10.20, 0]], .03, 6, IRON)
    p.lathe([(0, 9.30), (.30, 9.30), (.42, 9.30), (.44, 9.35), (.38, 9.46), (.33, 9.70), (.31, 9.95), (.24, 10.12), (.10, 10.20), (0, 10.21)], 26, [0x5a4526, 0x5a4526, BRASS, BRASS, BRASS, dim(BRASS, .92), BRASS, BRASS, BRASS], ang=50); p.lathe([(.352, 9.60), (.362, 9.62), (.352, 9.64)], 26, dim(BRASS, .7)); p.tube([[0, 9.5, 0], [.02, 9.1, .03]], .02, 6, ROPE)
    p.push(0, 0, 0, 0, .9); p.box(.86, .56, .05, CREAM, 0, 1.62, 1.22, bev=.012); [p.box(.94, .05, .08, DARK, 0, y, 1.225, bev=.01) for y in (1.58, 2.16)]; p.tube([[-.30, 1.80, 1.25], [-.15, 1.90, 1.25], [0, 1.80, 1.25], [.15, 1.90, 1.25], [.30, 1.80, 1.25]], .014, 5, 0x3f6f78, flat=.4, ref=[0, 0, 1]); p.tube([[-.30, 1.94, 1.25], [-.15, 2.04, 1.25], [0, 1.94, 1.25], [.15, 2.04, 1.25], [.30, 1.94, 1.25]], .014, 5, 0x3f6f78, flat=.4, ref=[0, 0, 1]); p.pop()
@part('gateleaf', seed=139, reach=.3, gutter=1)                             # one leaf of a water gate, hung on its left edge (x 0): 1.5 wide, 3 high, looks out along +z
def _(p):
    for i in range(6): p.box(.236, 2.96, .075, dim(RED, .92 + p.r.random() * .12), .13 + i * .247, .02, 0, bev=.010, wob=.2)
    for z in (-1, 1):
        for y in (.34, 1.42, 2.50): p.box(1.50, .16, .05, 0x54392f if z < 0 else BLACK, .75, y, z * .055, bev=.012)
    p.beam([.10, .50, -.055], [1.40, 1.44, -.055], .13, 0x54392f, h=.05); p.beam([.10, 1.58, -.055], [1.40, 2.52, -.055], .13, 0x54392f, h=.05)
    nails(p, [(.13 + i * .247, y + .08, .080) for i in range(6) for y in (.34, 1.42, 2.50)], .034, BRASS); p.box(.09, 3.10, .12, 0x54392f, .03, -.05, 0, bev=.014)
    p.push(1.30, 1.50, .080, math.pi / 2); p.lathe([(.12, 0), (.12, .02), (.08, .05), (.04, .055), (0, .05)], 18, BRASS, ang=45); p.pop(); p.tube([[1.30 + math.sin(a) * .105, 1.41 - math.cos(a) * .105, .155 - .02 * math.cos(a)] for a in np.linspace(0, TAU, 15)], .016, 6, BRASS, cap=False)
@part('strawrope', seed=140, reach=.3, gutter=1)                            # a rope of straw as thick as a leg, hung across a gate 5 wide: from (-2.5, 3.1) down to 2.3 and up again
def _(p):
    n = 60; c = lambda x: 2.3 + .8 * (x / 2.5) ** 2; r = lambda x: .10 + .11 * math.cos(x / 2.5 * 1.35)
    for k in range(3): p.tube([(x, c(x) + math.sin(k * TAU / 3 + x * 5.2) * r(x) * .52, .6 + math.cos(k * TAU / 3 + x * 5.2) * r(x) * .52) for x in np.linspace(-2.62, 2.62, n)], [r(x) * .62 for x in np.linspace(-2.62, 2.62, n)], 9, [0xd9bd7c, 0xcaa965, 0xe2ca90][k], ang=80)
    for x in (-1.65, -.55, .55, 1.65):                                       # tufts bound in
        for i in range(16): a = i / 16 * TAU; q = .035 + .03 * (i % 2); p.tube([[x + math.sin(a) * q, c(x) - r(x) * .7, .6 + math.cos(a) * q], [x + math.sin(a) * q * 1.5, c(x) - r(x) - .22, .6 + math.cos(a) * q * 1.5], [x + math.sin(a) * q * 2.5, c(x) - r(x) - .46 - .05 * (i % 3), .6 + math.cos(a) * q * 2.5]], [.016, .018, .006], 4, [0xd9bd7c, 0xc9a762, 0xe2ca90][i % 3])
        p.lathe([(.075, c(x) - r(x) - .12), (.085, c(x) - r(x) - .09), (.075, c(x) - r(x) - .06)], 12, 0xa8864a, x, 0, .6)
@part('pyre', seed=141, ground=True, reach=.5, gutter=1)                     # all the red survey stakes of the hill in one heap, burning: 2 high. Flames stand at the middle (places.ts)
def _(p):
    p.lathe([(1.25, .02), (1.0, .07), (.5, .12), (0, .13)], 26, [0x4a443f, 0x3a3533, 0x57504a], wob=.10, ang=70)
    for i in range(15): a = i / 15 * TAU + p.j(.08); stone(p, .19 + p.r.random() * .09, -.07, math.sin(a) * 1.42, math.cos(a) * 1.42, dim(S[i % 5], .85), .72)
    def stake(a, b, burnt):                                                  # a pointed square stake, red with a white head; the end in the fire is coal
        a, b = np.array(a, float), np.array(b, float); d = b - a; m = a + d * (1 - burnt); q = a + d * .16; tip = a - d / np.linalg.norm(d) * .14; p.beam(a, q, .085, CREAM, bev=.010); p.beam(q, m, .085, 0xc23a2e, bev=.010); p.beam(m - d * .01, b, .076, 0x2b2422, bev=.012); t = a + (q - a) * .02; p.tube([t, tip], [.055, .004], 4, CREAM, ang=20)
    for i in range(22): a = i / 22 * TAU + p.j(.10); r = .92 + p.r.random() * .28; h = 1.35 + p.r.random() * .65; stake([math.sin(a) * r, .10, math.cos(a) * r] if i % 3 else [math.sin(a) * r * 1.05, .08, math.cos(a) * r * 1.05], [math.sin(a + 2.8) * .22, h, math.cos(a + 2.8) * .22], .34 + p.r.random() * .3)
    for i in range(7): a = p.r.random() * TAU; x, z = math.sin(a) * .5, math.cos(a) * .5; e = a + 1.4 + p.j(.5); stake([x + math.sin(e) * .9, .16 + i * .035, z + math.cos(e) * .9], [x - math.sin(e) * .5, .20 + i * .05, z - math.cos(e) * .5], .5)
    for i in range(6): a = 1.0 + i * 1.02; x, z = math.sin(a) * 1.95, math.cos(a) * 1.95; e = a + p.j(1.2); stake([x + math.sin(e) * .55, .05, z + math.cos(e) * .55], [x - math.sin(e) * .55, .055, z - math.cos(e) * .55], .02) if i % 2 else None
    for i in range(20): a = p.r.random() * TAU; r = p.r.random() ** .6 * .9; p.blob(.05 + p.r.random() * .05, [0x2b2422, 0x3a302c, 0xc8521f, 0xe8862e][i % 4], math.sin(a) * r, .12, math.cos(a) * r, .7, lump=.2)
@part('barred', seed=142, reach=.35, gutter=1)                              # the way is closed: planks nailed across two props, a cross in red paint. 4.6 wide, 5.4 high; looks out along -z
def _(p):
    for s in (-1, 1): p.beam([s * 2.55, -.3, .55], [s * 1.75, 5.35, -.05], .24, DARK, bev=.03); p.beam([s * 1.9, -.2, 1.7], [s * 1.95, 3.6, .22], .16, DARK, bev=.02); stone(p, .42, -.1, s * 2.6, .5, S[2], .6)
    for i, (y, h, a) in enumerate(((2.05, .34, .03), (3.02, .36, -.02), (3.42, .38, .015), (3.84, .34, -.012), (4.22, .40, .02), (4.66, .36, -.01), (1.28, .30, -.05))): p.box(4.5 + p.j(.25), h - .02, .07, dim(BOARDS[i % 4], .82 + p.j(.05)), p.j(.12), y, -.13 + .05 * (3.6 - y) * .55 + p.j(.01), bev=.012, rz=a)
    for a, b in (((-1.55, 3.12), (1.55, 4.95)), ((1.5, 3.10), (-1.5, 4.98))):
        n = 7; P = [(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)) for i in range(n + 1)]; d = np.array([b[0] - a[0], b[1] - a[1]]); d = d / np.linalg.norm(d); w = [.10, .15, .17, .16, .17, .15, .16, .09]; U = [(x - d[1] * q * -1, y - d[0] * q) for (x, y), q in zip(P, w)]; V = [(x + d[1] * q * -1, y + d[0] * q) for (x, y), q in zip(P, w)]
        p.slab([(x, y) for x, y in U] + [(x, y) for x, y in V[::-1]] if d[0] > 0 else [(x, y) for x, y in V] + [(x, y) for x, y in U[::-1]], .012, 0xb8392b, 0, 0, -.178, bev=0, rx=.028); q = P[2]; p.box(.045, .34, .010, 0xb8392b, q[0], q[1] - .42, -.176, bev=.003)
@part('lampfoot', seed=143, reach=.4, gutter=1)                             # what the great lantern of the square stands in: a round of dressed stone with a moulding, four posts with knees up to the roof at 4.5
def _(p):
    ring(p, 12, .6, 1.52, -.3, .10, gap=.018, col=S, bev=.03); ring(p, 11, .5, 1.22, .10, .30, gap=.016, col=S, bev=.02, turn=.2, low=True)
    p.lathe([(1.16, .30), (1.20, .36), (1.10, .43), (1.00, .48), (.96, .74), (1.02, .80), (1.16, .84), (1.18, .92), (1.10, .96), (0, .96)], 32, [S[1], S[1], S[2], S[2], S[1], S[1], S[0], S[0], S[4]], ang=38)
    for i in range(8): p.push(0, 0, 0, 0, i / 8 * TAU); p.box(.30, .20, .03, S[4], 0, .50, .985, bev=.012, rx=-.05); p.pop()
    for x in (-1, 1):
        for z in (-1, 1): p.box(.34, .34, .34, S[2], x * 1.42, -.2, z * 1.42, bev=.04, seg=2); p.box(.15, 4.56, .15, DARK, x * 1.42, .10, z * 1.42, bev=.02); p.beam([x * 1.42, 3.95, z * 1.42], [x * .92, 4.42, z * 1.42], .09, DARK); p.beam([x * 1.42, 3.95, z * 1.42], [x * 1.42, 4.42, z * .92], .09, DARK)
    for a in range(4): p.push(0, 0, 0, 0, a * math.pi / 2); p.beam([-1.62, 4.50, 1.42], [1.62, 4.50, 1.42], .13, DARK, .15); p.pop()
    p.beam([-1.42, 4.44, 0], [1.42, 4.44, 0], .12, DARK); p.tube([[0, 4.42, 0], [0, 4.10, 0]], .03, 6, IRON)
