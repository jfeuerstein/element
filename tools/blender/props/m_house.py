"""Pieces of house. Doors and windows stand on the wall plane z = 0 and look along +z; the code stretches them to the opening."""
from kit import *
T = lambda k=1.: ('T0', k)
FR, BAR, SILL = 0x54402f, 0x6b5341, 0x86684c
def horn(p, L, h, d, x, y, z, col=FR, up=.05):                             # a lintel whose two ends are cut and lift a little
    a = L / 2; p.slab([(-a - .02, h * .45 + up), (-a + .06, h * .1 + up * .4), (-a + .16, 0), (a - .16, 0), (a - .06, h * .1 + up * .4), (a + .02, h * .45 + up), (a, h + up), (a - .16, h), (-a + .16, h), (-a, h + up)], d, col, x, y, z, bev=.012)
def paper(p, w, h, x, y, z): p.add([[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]], [[0, 1, 2, 3]], 0xf0bd74, mat=2, keep=True)
def bars(p, x0, x1, y0, y1, nx, ny, z, t=.028, col=BAR):
    for i in range(1, nx): p.box(t, y1 - y0, .03, col, lerp(x0, x1, i / nx), y0, z, bev=0)
    for i in range(1, ny): p.box(x1 - x0, t, .026, col, (x0 + x1) / 2, lerp(y0, y1, i / ny) - t / 2, z, bev=0)
# ------------------------------------------------------------------ a door of two leaves: opening 1.2 wide, 1.95 high
@part('door', seed=51, reach=.25, gutter=1)
def _(p):
    W, H = 1.2, 1.95; p.box(W, H, .03, 0x2f241e, 0, 0, .0, bev=0)
    for s in (-1, 1): p.box(.13, H + .02, .20, FR, s * (W / 2 + .06), 0, .06); p.box(.19, .14, .25, 0x8f8578, s * (W / 2 + .06), -.02, .07, bev=.02)
    p.box(W + .26, .12, .24, 0x7a5c46, 0, -.02, .08); horn(p, W + .56, .16, .22, 0, H + .01, .08); p.box(W + .1, .07, .05, SILL, 0, H - .075, .10)
    for i in range(4): p.push(-.42 + i * .28, H + .085, .19, math.pi / 2); p.cyl(.045, .035, .05, 6, SILL, bev=.01); p.pop()                    # four pegs through the lintel
    for s in (-1, 1):
        x = s * W / 4; w = W / 2 - .012; z = .075 + (0 if s > 0 else .012); C = 0x7a5140
        for q in (-1, 1): p.box(.075, H - .1, .055, C, x + q * (w / 2 - .04), .08, z, bev=.01)
        for y, h in ((.08, .10), (.70, .075), (.86, .075), (H - .16, .09)): p.box(w - .1, h, .05, C, x, y, z, bev=.008)
        for i in range(3): p.box((w - .16) / 3 - .006, .54, .025, dim(C, .84 + .1 * (i % 2)), x + (i - 1) * (w - .16) / 3, .17, z - .005, bev=.006)
        p.box(w - .16, .09, .02, dim(C, .8), x, .772, z, bev=0); paper(p, w - .14, H - 1.08, x, .925, z - .012); bars(p, x - (w - .15) / 2, x + (w - .15) / 2, .93, H - .16, 3, 5, z + .002, .024, 0x65412f)
        p.lathe([(0, 0), (.042, 0), (.046, .012), (.02, .022), (0, .022)], 10, 0xb8924e, -s * 0 + s * .075, 1.02, z + .03, ang=40) if False else None
        p.push(s * .062, .98, z + .032, math.pi / 2); p.lathe([(.0, 0), (.045, 0), (.045, .010), (.018, .024), (0, .024)], 10, 0xb8924e, ang=40); p.pop(); p.tube([[s * .062 + math.sin(a) * .036, .95 + math.cos(a) * .036, z + .062] for a in [i / 10 * TAU for i in range(11)]], .008, 5, 0x9a7a40, cap=False)
# ------------------------------------------------------------------ windows: opening 1.2 wide, .8 high
def frame(p, W=1.2, H=.8, hood=True):
    p.box(W, H, .03, 0x2f241e, 0, 0, .0, bev=0); [p.box(.10, H + .1, .15, FR, s * (W / 2 + .045), -.05, .05) for s in (-1, 1)]; p.box(W + .16, .09, .15, FR, 0, H, .05); p.box(W + .16, .08, .15, FR, 0, -.08, .05); p.box(W + .40, .06, .27, SILL, 0, -.13, .10, bev=.016)
    for s in (-1, 1): p.slab([(0, 0), (.0, -.17), (.05, -.16), (.075, -.09), (.17, -.05), (.18, 0)], .06, FR, s * W * .38, -.13, .02, ry=-math.pi / 2, bev=.006)
    if hood: p.slab([(-W / 2 - .24, .02), (-W / 2 - .2, -.035), (W / 2 + .2, -.035), (W / 2 + .24, .02), (W / 2 + .16, .045), (-W / 2 - .16, .045)], .30, SILL, 0, H + .125, .11, rx=.12, bev=.01)
@part('winA', seed=52, reach=.2, gutter=1)                                 # a square grid with a smaller frame hung in the middle of it
def _(p):
    W, H = 1.2, .8; frame(p); paper(p, W, H, 0, 0, .035); w, h = W * .5, H * .5; [p.box(w + .03, .032, .034, BAR, 0, H / 2 + s * h / 2 - .016, .07, bev=0) for s in (-1, 1)]; [p.box(.032, h, .034, BAR, s * w / 2, H / 2 - h / 2, .07, bev=0) for s in (-1, 1)]
    for s in (-1, 1): [p.box((W - w) / 2, .026, .028, BAR, s * (W + w) / 4, y * H - .013, .066, bev=0) for y in (.25, .5, .75)]; [p.box(.026, (H - h) / 2, .028, BAR, x * W, (.0 if s < 0 else H - (H - h) / 2), .066, bev=0) for x in (-.25, -.083, .083, .25)]; p.box(.026, H, .026, BAR, s * W * .41, 0, .064, bev=0)
@part('winB', seed=53, reach=.2, gutter=1)                                 # upright bars, five and a rail
def _(p):
    W, H = 1.2, .8; frame(p); paper(p, W, H, 0, 0, .035)
    for i in range(1, 9): p.box(.04, H, .045, BAR, -W / 2 + i * W / 9, 0, .07, bev=.006)
    p.box(W, .045, .03, BAR, 0, H * .30, .075, bev=0); p.box(W, .045, .03, BAR, 0, H * .72, .075, bev=0)
@part('winC', seed=54, reach=.2, gutter=1)                                 # laths laid like cracked ice
def _(p):
    W, H = 1.2, .8; frame(p); paper(p, W, H, 0, 0, .035); q = lambda a, b: p.beam([a[0], a[1], .068], [b[0], b[1], .068], .028, BAR, bev=0)
    for s in (-1, 1): q((s * .6, .22), (s * .22, 0)); q((s * .6, .58), (s * .22, .8)); q((s * .41, .11), (s * .30, .40)); q((s * .30, .40), (s * .41, .69)); q((s * .6, .4), (s * .30, .40)); q((s * .30, .40), (0, .62)); q((s * .30, .40), (0, .18)); q((s * .22, 0), (0, .18)); q((s * .22, .8), (0, .62))
    q((0, 0), (0, .18)); q((0, .62), (0, .8))
@part('winD', seed=55, reach=.25, gutter=1)                                # at the back of the house: a boarded flap, propped open on a stick, bars behind it
def _(p):
    W, H = 1.2, .8; frame(p, hood=False); [p.box(.04, H, .04, BAR, -W / 2 + i * W / 6, 0, .05, bev=.006) for i in range(1, 6)]
    p.push(0, H + .05, .12, -.95)
    for i in range(5): p.box((W + .12) / 5 - .008, H + .06, .03, BOARDS[(i * 3) % 4], -W / 2 - .06 + (i + .5) * (W + .12) / 5, -H - .06, 0, rz=p.j(.01))
    for y in (-.18, -.66): p.box(W + .06, .07, .03, FR, 0, y, .028)
    p.pop(); p.beam([.42, .02, .16], [.46, H * .55, .66], .028, SILL); [p.box(.09, .05, .04, IRON, s * .4, H + .03, .12) for s in (-1, 1)]
# ------------------------------------------------------------------ roof furniture. The clay is the colour given
@part('ridgeA', seed=56, ao=.6, reach=.3, gutter=1)                        # the end of a ridge: a breaking wave that looks outward along +x; origin at the ridge line
def _(p):
    p.box(.46, .30, .40, T(.86), -.05, -.10, 0, bev=.03); p.box(.52, .07, .46, T(1.1), -.04, .18, 0, bev=.02)
    body = [(-.27, .22), (.17, .22), (.24, .32), (.24, .46), (.31, .57), (.43, .60), (.485, .53), (.45, .455), (.385, .47), (.37, .415), (.44, .355), (.555, .40), (.60, .54), (.53, .69), (.37, .745), (.17, .70), (.02, .58), (-.10, .43), (-.24, .37)]
    p.slab(body, .20, T(1.0), bev=.022); inner = [(-.17, .25), (.09, .25), (.13, .36), (.14, .47), (.21, .585), (.12, .57), (.03, .47), (-.06, .37), (-.16, .32)]; p.slab(inner, .27, T(.88), bev=.014)
    for i, (x, y, r) in enumerate(((.02, .30, .05), (.075, .40, .04))): p.push(x, y, 0, math.pi / 2); p.cyl(r, r, .32, 10, T(1.15), 0, -.16, 0, bev=.012); p.pop()
@part('toe', seed=57, ao=.6, reach=.3, gutter=1)                           # the turned-up end of a hip; it runs out along +z and up from the origin
def _(p):
    p.tube([[0, -.03, -.16], [0, .0, 0], [0, .05, .14], [0, .15, .27], [0, .29, .36], [0, .41, .38]], [.105, .118, .12, .115, .095, .055], 9, T(1.0), ang=55); [p.lathe([(r, -.024), (r + .022, -.012), (r + .022, .012), (r, .024)], 9, T(.78), 0, y, z) for r, y, z in ()]
    p.push(0, .09, .19, -1.12); p.lathe([(.112, -.03), (.142, -.02), (.142, .02), (.112, .03)], 10, T(1.16), ang=40); p.pop(); p.push(0, .02, .02, -1.38); p.lathe([(.115, -.03), (.142, -.02), (.142, .02), (.115, .03)], 10, T(1.16), ang=40); p.pop()
@part('pendant', seed=58, ao=.6, reach=.3, gutter=1)                       # hangs where two bargeboards meet
def _(p): p.slab([(0, -.52), (.055, -.44), (.10, -.36), (.075, -.29), (.17, -.25), (.25, -.17), (.21, -.09), (.13, -.08), (.12, .1), (-.12, .1), (-.13, -.08), (-.21, -.09), (-.25, -.17), (-.17, -.25), (-.075, -.29), (-.10, -.36), (-.055, -.44)], .055, 0x6b5341, bev=.012); p.push(0, -.17, 0, math.pi / 2); p.cyl(.05, .05, .11, 8, 0xa8854a, 0, -.055, 0); p.pop()
@part('bracket', seed=59, ao=.8, reach=.3, gutter=1)                       # an arm out of the wall under the eave: along +z, its top at y = 0
def _(p): p.slab([(0, -.02), (0, -.30), (.10, -.27), (.17, -.19), (.25, -.205), (.33, -.13), (.43, -.145), (.52, -.09), (.545, -.02)], .11, 0x5c483b, ry=-math.pi / 2, bev=.012); p.box(.17, .07, .15, 0x7a5c46, 0, -.03, .45, bev=.014)
# ------------------------------------------------------------------ what a house has at its back
@part('tools', seed=60, reach=.3, gutter=1)                                # a rail with pegs: hoe, broom, rake, hat, a coil of rope. 1.7 wide, hangs from y = 0 down to -1.6
def _(p):
    p.box(1.75, .09, .04, SILL, 0, -.045, .02); [p.beam([-.75 + i * .3, .0, .03], [-.75 + i * .3, .02, .13], .025, DARK) for i in range(6)]
    p.tube([[-.72, .12, .10], [-.70, -.7, .10], [-.72, -1.35, .11]], .019, 6, 0x9a7a54); p.box(.045, .06, .09, IRON, -.72, .08, .13); p.box(.20, .025, .15, IRON, -.72, .10, .235, rx=.5, bev=.006)
    p.tube([[-.40, .06, .10], [-.41, -.62, .10]], .018, 6, 0x8a6a48); p.lathe([(0, -1.18), (.125, -1.16), (.105, -.95), (.05, -.72), (.028, -.60), (0, -.6)], 11, [STRAW, dim(STRAW, .9), dim(STRAW, .9), 0x7a4b30], -.41, 0, .11, sz=.45, flute=.012, ang=50)
    p.tube([[-.11, .10, .10], [-.10, -.6, .10], [-.11, -1.2, .10]], .018, 6, 0x9a7a54); p.box(.36, .035, .035, WOOD, -.11, -1.24, .10); [p.beam([-.27 + i * .065, -1.24, .10], [-.27 + i * .065, -1.36, .13], .014, WOOD, bev=0) for i in range(6)]
    p.push(.22, -.16, .075, math.pi / 2 - .08); p.lathe([(.29, .0), (.30, .008), (.16, .07), (.06, .135), (0, .15)], 16, [STRAW, STRAW, dim(STRAW, .9), dim(STRAW, .8)], ang=50, wob=.02); p.lathe([(.165, .07), (.155, .078)], 16, 0x7a4b30); p.pop()
    for r, z in ((.17, .06), (.15, .085), (.175, .11)): p.tube([[.74 + math.sin(i / 16 * TAU) * r * .8, -.18 + math.cos(i / 16 * TAU) * r + p.j(.006), z] for i in range(17)], .017, 5, ROPE, cap=False)
    p.box(.62, .04, .22, SILL, .52, -.86, .12); [p.slab([(0, 0), (0, -.17), (.05, -.15), (.18, 0)], .035, FR, x, -.86, .02, ry=-math.pi / 2, bev=0) for x in (.28, .76)]; p.lathe([(0, 0), (.05, 0), (.075, .08), (.06, .13), (.045, .15), (.055, .17), (.04, .17), (0, .13)], 10, 0x7f6a5c, .36, -.82, .12); p.lathe([(0, 0), (.06, 0), (.08, .10), (.07, .13), (.055, .13), (0, .1)], 10, 0x9a5a44, .56, -.82, .12); p.box(.14, .10, .13, 0xb0885f, .73, -.82, .12)
@part('ladder', seed=61, ground=True, reach=.3)                            # leaning back against a wall at z = 0; 2.9 high
def _(p):
    a, b = np.array([0, 0, .75]), np.array([0, 2.9, .06])
    for s in (-1, 1): p.tube([a + [s * .24, 0, 0], a * .5 + b * .5 + [s * .215, 0, 0], b + [s * .19, 0, 0]], [.038, .034, .03], 6, 0x8a6f55)
    for i in range(8): q = lerp(a, b, .08 + i * .12); w = lerp(.24, .19, .08 + i * .12); p.beam(q - [w + .04, 0, 0], q + [w + .04, 0, 0], .036, 0x9a7a54)
@part('logs', seed=62, ground=True, reach=.25)                             # split logs stacked against a wall on its +x side; 1.3 long, .85 high
def _(p):
    for z in (-.66, .66): p.beam([.36, 0, z], [.34, .92, z], .055, DARK)
    for r in range(5):
        for i in range(7 - (r % 2)):
            z = -.56 + i * .185 + (r % 2) * .09; q = .088 + p.j(.008); n = 5 + int(p.r.random() * 2); L = .62 + p.j(.06); c = [0x8a6a50, 0x7a5c46, 0x94745a][int(p.r.random() * 3)]; ph = p.r.random() * TAU; R = [q * (.86 + .22 * p.r.random()) for _ in range(n)]; V = [[x, math.sin(ph + k / n * TAU) * R[k] * .92, math.cos(ph + k / n * TAU) * R[k]] for x in (.35 - L / 2 + p.j(.02), .35 + L / 2) for k in range(n)]
            p.push(0, .10 + r * .165, z); p.add(V, [[k, k + n, (k + 1) % n + n, (k + 1) % n] for k in range(n)][::1] + [list(range(n)), list(range(2 * n - 1, n - 1, -1))], [c] * n + [0xb99a74, 0xc4a67e], 20); p.pop()
@part('leanroof', seed=63, reach=.3, gutter=1)                             # boards on two battens, held down with stones: x from 0 to 1 down the slope, z from -.5 to .5; stretched by the code to about 3 by 4
def _(p):
    p.push(0, 0, 0, 0, 0, 0); X, Z = 3., 4.; q = lambda *a: a
    for i in range(13): z = -Z / 2 + (i + .5) * Z / 13; p.box(X + .06 + p.j(.07), .055, Z / 13 * .97, T([1, .88, 1.08, .8, .95][(i * 3) % 5]), X / 2 + p.j(.02), .0 + (.028 if i % 2 else 0), z, ry=p.j(.006), rx=p.j(.02), bev=.012)
    for x in (.5, 1.7, 2.78): p.box(.09, .08, Z - .1, DARK, x, -.08, 0); 
    for x in (.62, 2.55): p.box(.10, .05, Z + .12, T(.66), x, .083, 0, ry=p.j(.01))
    for x, z, r in ((.7, -1.3, .16), (.64, .9, .13), (2.5, -.4, .17), (2.56, 1.45, .14), (2.5, -1.6, .12)): p.blob(r, [0x9a9082, 0x8c8072][int(r * 100) % 2], x, .15, z, .62, lump=.12, det=1, ang=40)
    p.pop()
