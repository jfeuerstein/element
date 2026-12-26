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
# ------------------------------------------------------------------ the second five rooms
CROWN, CLAY, FLOE = 0xa04a3a, 0x7c8a4c, 0x4f7890                                 # the three armies in the barn: red, green, blue
def solid(V, F):
    me = bpy.data.meshes.new('s'); me.from_pydata([tuple(v) for v in V], [], [list(f) for f in F]); b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts[:], dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); b.to_mesh(me); b.free(); ob = bpy.data.objects.new('s', me); bpy.context.scene.collection.objects.link(ob); return ob
def turned(prof, seg, a0=0):
    V, F = [], []; n = len(prof)
    for r, y in prof:
        for k in range(seg): a = a0 + k / seg * TAU; V.append((math.sin(a) * max(r, 1e-6), y, math.cos(a) * max(r, 1e-6)))
    for i in range(n - 1):
        for k in range(seg): F.append((i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k))
    return solid(V, F)
def minus(a, bs):
    for b in bs:
        m = a.modifiers.new('m', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = b; m.solver = 'EXACT'
    d = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(a.evaluated_get(d)); 
    for o in [a, *bs]: bpy.data.objects.remove(o)
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.triangulate(b, faces=[f for f in b.faces if len(f.verts) > 4]); b.to_mesh(me); b.free(); return me
@part('oven', seed=601, reach=.6, ground=True)                                   # clay, 3.4 across, 2.5 high, with three mouths, .82 wide, their sills at .92: towards +z and a third of the way round to each side. Through one mouth one sees out of the other two
def _(p):
    p.lathe([(0, 0), (1.62, 0), (1.66, .06), (1.58, .12), (1.56, .74), (1.70, .78), (1.72, .90), (1.40, .92), (0, .92)], 30, [0x6f675c, 0x7d7467, 0x857b6d, 0x786f62, 0x8b8172, 0x9a8f7e, 0x9a8f7e, 0x5a3a2c], ang=35, wob=.012)
    for i in range(30):
        a = i / 30 * TAU
        if i % 2: p.push(math.sin(a) * 1.575, .16 + .28 * (i % 4 == 1), math.cos(a) * 1.575, 0, a, 0); p.box(.36, .24, .05, [0x8a806f, 0x716859, 0x958a78][i % 3], bev=.02, wob=.6); p.pop()
    out = turned([(0, .90), (1.44, .90), (1.47, 1.05), (1.43, 1.35), (1.28, 1.70), (1.0, 2.02), (.62, 2.24), (.30, 2.34), (0, 2.36)], 36); hol = turned([(0, .915), (1.20, .915), (1.21, 1.05), (1.12, 1.38), (.86, 1.68), (.45, 1.86), (0, 1.90)], 24, .1); cut = []
    for q in range(3):
        a = q * TAU / 3; A = [(-.41, .921), (.41, .921)] + [(.41 * math.cos(t), 1.12 + .33 * math.sin(t)) for t in [i / 8 * math.pi for i in range(9)]]; c, s = math.cos(a), math.sin(a); V = [(x * c + z * s, y, -x * s + z * c) for z in (.7, 1.9) for x, y in A]; n = len(A); cut.append(solid(V, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]))
    me = minus(out, [hol, *cut]); V = [v.co[:] for v in me.vertices]; F = [list(f.vertices) for f in me.polygons]; C = []
    for f in F:
        x, y, z = (sum(V[i][k] for i in f) / len(f) for k in range(3)); r = math.hypot(x, z); q = np.cross(np.subtract(V[f[1]], V[f[0]]), np.subtract(V[f[2]], V[f[0]])); inn = q[0] * x + q[1] * (y - 1.0) + q[2] * z < 0 or r < 1.19 and y < 1.0
        C.append(dim(0xb8623a, max(.42, 1.25 - .55 * (y - .9) - .15 * r)) if inn else dim(0xc9a884, .9 + .10 * math.sin(math.atan2(x, z) * 9 + y * 5) * .6 + .05 * (y - 1.4)))
    p.add(V, F, C, 50)
    for q in range(3):
        p.push(0, 0, 0, 0, q * TAU / 3, 0); c = (CROWN, CLAY, FLOE)[q]
        for i in range(9): t = (i + .5) / 9 * math.pi; p.push(.51 * math.cos(t), 1.12 + .43 * math.sin(t), 1.385 - .06 * math.sin(t), -.12, 0, t - math.pi / 2); p.box(.155, .15, .17, dim(c, 1 + .14 * ((i * 5) % 3 - 1)), 0, -.07, 0, bev=.018, wob=.5); p.pop()
        for s in (-1, 1): p.box(.17, .22, .20, dim(c, .84), s * .50, .92, 1.40, bev=.018)
        p.box(1.16, .06, .44, 0xa39a88, 0, .90, 1.56, bev=.02); p.pop()
    for i in range(3): a = i * TAU / 3 + .9; p.push(math.sin(a) * .95, 1.98, math.cos(a) * .95, .75, a, 0); p.box(.30, .22, .03, dim(0xc9a884, .82), bev=.02, wob=.8); p.pop()
    p.cyl(.24, .20, .42, 12, 0x9a8266, 0, 2.28, 0, bev=.03)
def root_at(t):                                                                  # the same line as rootAt() in src/models/plans2.ts: the cups follow it
    return -4.6 + 8.8 * t, 1.08 - .80 * t - 16 * max(0, t - .8) ** 2, -1.45 + 1.1 * t + .16 * math.sin(t * 7) + 3 * max(0, t - .8), .48 - .20 * t
@part('root', seed=602, reach=.35)                                               # comes in through the left wall, crosses the room as a counter and goes into the floor on the right; flat and polished on top, with a groove; a branch of it runs along the back wall
def _(p):
    n, m = 46, 20; V, F, C = [], [], []; BARK, RUB = 0x6d5644, 0xb48d62
    for i in range(n):
        t = i / (n - 1); x, y, z, r = root_at(t); x2, y2, z2, _r = root_at(t + .002); h = math.atan2(z2 - z, x2 - x)
        for k in range(m):
            a = k / m * TAU; c, s = math.cos(a), math.sin(a); q = r * (1 + .07 * math.sin(a * 3 + t * 9) + .035 * math.sin(a * 7 - t * 23) + p.j(.018)); u, v = q * c, q * s; top = .72 * r
            if t < .9 and v > top * .86: v = top; w = abs(u) / r; v -= .024 if w < .22 else 0
            V.append((x - math.sin(h) * u, y + v, z + math.cos(h) * u))
    for i in range(n - 1):
        for k in range(m):
            F.append([i * m + k, (i + 1) * m + k, (i + 1) * m + (k + 1) % m, i * m + (k + 1) % m]); a = (k + .5) / m * TAU; up = math.sin(a) > .80 and i / n < .88; mid = abs(math.cos(a)) < .22
            C.append(dim(RUB, 1.16 if mid else .98 + .06 * ((i * 7) % 3 - 1)) if up else dim(BARK, .92 + .07 * math.sin(k * 1.9 + i * .35) + .05 * ((k * 5 + i) % 3 - 1)))
    p.add(V, F, C, 48)
    def arm(P, a, b, seg=9, c=BARK): k = len(P); p.tube(P, [a + (b - a) * (i / (k - 1)) for i in range(k)], seg, dim(c, .96), lump=.10)
    arm([[-1.3, .80, -1.05], [-1.62, 1.15, -1.62], [-1.75, 1.75, -2.35], [-1.35, 2.30, -3.02], [-.5, 2.52, -3.30], [.8, 2.50, -3.36], [2.2, 2.60, -3.34], [3.3, 2.42, -3.42], [4.1, 2.46, -3.5]], .19, .055, 10); arm([[-1.70, 1.60, -2.2], [-2.3, 2.1, -2.75], [-3.1, 2.35, -3.25], [-4.1, 2.8, -3.45]], .10, .04); arm([[2.0, 2.58, -3.34], [2.5, 2.9, -3.3], [3.2, 3.05, -3.35], [4.0, 3.3, -3.4]], .05, .025, 7)
    arm([[-3.0, .75, -.95], [-3.1, .42, -.45], [-3.05, .12, -.12], [-2.9, -.12, .02]], .20, .13); arm([[-.55, .55, -.75], [-.7, .30, -1.25], [-.65, .05, -1.55], [-.5, -.12, -1.7]], .17, .10); arm([[1.2, .42, -.5], [1.15, .22, -.05], [1.3, .02, .22], [1.5, -.12, .3]], .14, .08); arm([[-3.6, .7, -1.5], [-3.75, .35, -1.95], [-3.7, -.1, -2.2]], .16, .11); arm([[2.6, .3, -.5], [2.75, .12, -.95], [3.0, -.1, -1.2]], .12, .07)
    for i in range(11): x = -.2 + i * .37; p.tube([[x, 2.50, -3.30], [x + .01, 2.36, -3.24], [x, 2.30, -3.17], [x, 2.34, -3.12]], [.022, .016, .013, .009], 6, dim(BARK, 1.1))
WHITE, GREYF, BILL = 0xf0ead8, 0xb9b3a4, 0xd98a3a
@part('goose', seed=603, reach=.18, ground=True)                                 # she sits, looks along +z, .62 long; without neck and head, which stand at (0, .20, .20)
def _(p):
    P = [[0, .20, -.34], [0, .17, -.24], [0, .155, -.10], [0, .165, .06], [0, .19, .19], [0, .22, .25]]; p.tube(P, [.05, .125, .172, .178, .135, .075], 14, WHITE, ang=80, lump=.02)
    for s in (-1, 1):
        for i, (l, y, c) in enumerate(((.40, .20, GREYF), (.36, .235, dim(WHITE, .97)), (.28, .265, dim(GREYF, 1.08)))): p.tube([[s * (.145 - .012 * i), y, .12 - .02 * i], [s * (.178 - .016 * i), y - .01, -.04], [s * (.135 - .02 * i), y + .02, -.02 - l * .62], [s * (.055 - .008 * i), y + .055, .02 - l]], [.045, .062, .05, .012], 8, c, ang=80, flat=1.0)
    for i in range(5): a = (i - 2) * .20; p.slab([(-.026, 0), (.026, 0), (.03, .13), (0, .165), (-.03, .13)], .012, dim(WHITE, .92 + .04 * (i % 2)), math.sin(a) * .03, .215, -.315, -1.05, a, 0, bev=.004)
    for s in (-1, 1): p.slab([(-.05, 0), (.05, 0), (.06, .09), (.02, .10), (0, .085), (-.02, .10), (-.06, .09)], .016, BILL, s * .07, .012, .16, 1.45, s * .2, 0, bev=.004)
@part('goosehead', seed=604, reach=.10, gutter=1)                                # neck and head, y = 0 is where the neck leaves the body; the horns of a ram, ringed, curled once round
def _(p):
    p.tube([[0, -.05, -.02], [0, .06, .035], [0, .17, .035], [0, .27, .005], [0, .345, .015]], [.085, .062, .046, .042, .046], 12, WHITE, ang=80); p.blob(.066, WHITE, 0, .375, .035, .92, .84, 1.18, lump=.01, det=2)
    p.tube([[0, .368, .085], [0, .364, .135], [0, .352, .178]], [.038, .030, .017], 8, BILL, ang=70, flat=.8); p.tube([[-.030, .356, .10], [0, .350, .165], [.030, .356, .10]], .0042, 4, 0x7a4420)
    for s in (-1, 1):
        p.blob(.0135, 0x2a1d18, s * .046, .388, .072, 1.05, .6, 1.05, lump=0, det=2); p.tube([[s * .046, .398, .054], [s * .054, .404, .072], [s * .046, .398, .092]], .0042, 4, 0x3a2a20)
        n = 17; H = []; R = []
        for i in range(n): u = i / (n - 1); a = 1.9 - u * 5.6; r = .088 - .040 * u; H.append([s * (.042 + .052 * u), .395 + math.sin(a) * r * .95 - .012, -.022 + math.cos(a) * r]); R.append((.030 - .021 * u) * (1.13 if i % 2 else .93))
        p.tube(H, R, 9, [0xa88a5c, 0x8f7349][s > 0], ang=60)
@part('pbell', seed=605, reach=.05, gutter=1)                                    # a small bell that people used to wake the lake with; it hangs from y = 0, its mouth is at -.20. T0 the wool round its clapper
def _(p):
    p.tube([[0, 0, 0], [.002, -.05, 0], [0, -.098, 0]], .0045, 4, 0xa09070, cap=False); p.lathe([(.0, -.090), (.016, -.094), (.034, -.108), (.040, -.135), (.044, -.168), (.058, -.190), (.053, -.190), (.036, -.165), (0, -.13)], 10, [0xb8924e, 0xc7a25c, 0xb8924e, 0xa98545, 0xcaa662, 0x8a6a38, 0x5f4a2a, 0x4a3a24], ang=50); p.blob(.026, T0(1.), 0, -.192, 0, 1.0, lump=.10); p.tube([[.024, -.186, 0], [.03, -.21, .012], [.02, -.245, .02]], .004, 4, T0(.8))
@part('loafA', seed=606, reach=.06, ground=True)                                 # flat and wide, pressed with ten fingers. T0 how brown it is
def _(p):
    p.lathe([(0, 0), (.16, 0), (.185, .018), (.175, .042), (.12, .046), (0, .042)], 18, T0(1.), ang=60, wob=.05)
    for i in range(10): a = i * .628 + .3 * (i % 2); r = .055 + .065 * (i % 2); p.blob(.017, T0(.72), math.sin(a) * r, .046, math.cos(a) * r, .4)
@part('loafB', seed=607, reach=.08, ground=True)                                 # a plait
def _(p):
    for q in range(3): p.tube([[math.sin(i * .95 + q * TAU / 3) * .055 * min(1, (i + .6) / 2, (12.6 - i) / 2), .052 + .022 * math.cos(2 * (i * .95 + q * TAU / 3)), -.20 + i * .0333] for i in range(13)], [.022, .036, .042, .045, .046, .046, .046, .046, .046, .045, .042, .036, .022], 8, T0(1. + .1 * (q - 1)), ang=70)
@part('loafC', seed=608, reach=.08, ground=True)                                 # high and round, cut crosswise
def _(p):
    p.lathe([(0, 0), (.12, 0), (.152, .03), (.150, .07), (.115, .115), (.06, .135), (0, .138)], 16, [T0(.7), T0(.85), T0(1.), T0(1.05), T0(1.1), T0(1.1)], ang=70, wob=.03)
    for r in (0, math.pi / 2): p.tube([[math.sin(r) * k * .095, .137 - .55 * k * k * .06, math.cos(r) * k * .095] for k in (-1, -.5, 0, .5, 1)], [.004, .010, .012, .010, .004], 5, T0(1.45), flat=1)
@part('hearship', seed=609, reach=.5, ground=True)                               # a ship as told to a child by eleven people: ribs (outside), a nose and a face, a door with a knocker, a letterbox, a roof, one wheel, four chimneys, a crow in its nest. 4.1 long, bow at +x; the bunk is open to +z, its boards at .56
def _(p):
    B = [0x8a6a4c, 0x7a5c44, 0x9b7a56, 0x6f8a86, 0x866649, 0xa8623f, 0x94714e, 0xb59a62, 0x75604a, 0xc2ad84]
    X = lambda u: -1.85 + 3.55 * u; W = lambda u: .82 * (1 - max(0, u - .25) ** 2.6 * 2.05); Y = lambda u: .10 * (2 * u - .8) ** 2
    def strake(s, j, u0, u1, c):
        k = 9; A = [[X(u), .16 + j * .20 + Y(u), s * W(u) * (.74 + .26 * min(1, (j + .2) / 3.2))] for u in [u0 + (u1 - u0) * i / (k - 1) for i in range(k)]]; D = [[a[0], a[1] + .205, s * W(u0 + (u1 - u0) * i / (k - 1)) * (.74 + .26 * min(1, (j + 1.1) / 3.2)) + s * .012] for i, a in enumerate(A)]; p.sheet([A, D] if s < 0 else [D, A], c, .034, 40)
    for s in (-1, 1):
        for j in range(5):
            cut = [.34, .62, .48, .22, .7][(j + (s > 0) * 2) % 5]
            if s > 0 and j >= 3: strake(s, j, .56, 1., B[(j * 3 + 1) % 10]); strake(s, j, 0, .08, B[j]); continue
            strake(s, j, 0, cut - .004, B[(j * 3 + (s > 0)) % 10]); strake(s, j, cut + .004, 1., B[(j * 5 + 4 + (s > 0)) % 10])
        for i, u in enumerate((.10, .30, .52, .72, .88)):
            if s > 0 and i in (1, 2): continue
            p.tube([[X(u), .10, s * W(u) * .70], [X(u), .45, s * (W(u) * .90 + .05)], [X(u), .85, s * (W(u) + .055)], [X(u), 1.24 + Y(u), s * (W(u) + .05)]], [.045, .05, .045, .035], 7, 0xcdbf9c)
    for i in range(7): p.box(.235, 1.12, .05, B[(i * 3 + 2) % 10], -1.87, .14, -.70 + i * .235, bev=.012, ry=math.pi / 2)
    p.box(3.2, .10, .34, 0x5f4938, -.15, .02, 0); [p.box(.12, .16, 1.0, 0x6b5442, x, 0, 0) for x in (-1.3, .7)]
    # the bow: it comes to a point; on each side an eye, not quite the same size, and in the middle a turnip for a nose, because a ship has a nose
    for s in (-1, 1):
        for j in range(6):
            y = .16 + j * .20 + Y(1); w0 = W(1) * (.74 + .26 * min(1, (j + .2) / 3.2)); w1 = W(1) * (.74 + .26 * min(1, (j + 1.1) / 3.2)); x1 = 2.02 + .05 * j; A = [[X(1) - .02, y, s * w0], [x1, y + .03, s * .03]]; D = [[X(1) - .02, y + .205, s * w1 + s * .012], [x1 + .04, y + .235, s * .03]]; p.sheet([A, D] if s < 0 else [D, A], B[(j * 3 + 6 + (s > 0) * 2) % 10], .034, 40)
        e = .125 if s > 0 else .098; m = np.array([1.80, .98 + .03 * s, s * .205]); d = np.array([2.17 - 1.68, 0, s * (.03 - .30)]); d /= np.linalg.norm(d); ry = math.atan2(-d[2], d[0]) + (math.pi if s < 0 else 0)
        p.push(m[0], m[1], m[2] + s * .055, 0, ry, 0); p.cyl(e, e, .016, 16, 0xf4ecd4, 0, 0, 0, math.pi / 2); p.cyl(e * .46, e * .46, .022, 12, 0x33292a, .02 * s, -.012, 0, math.pi / 2); [p.tube([[(k * .5 - .75) * e * .9, e * 1.02 - .02 * abs(k - 1.5), .006], [(k * .5 - .75) * e * 1.5, e * 1.52 - .03 * abs(k - 1.5), .006]], .010, 4, 0x33292a) for k in range(4)]; p.pop()
    p.beam([2.03, .12, 0], [2.33, 1.52, 0], .085, 0x5f4938); p.push(2.22, .80, 0, 0, 0, -math.pi / 2 - .1); p.lathe([(0, -.05), (.06, -.04), (.115, .02), (.12, .08), (.075, .16), (.028, .24), (.010, .34), (0, .36)], 12, [0x8a5a6e, 0x8a5a6e, 0x9a6a7e, 0xe8dcc4, 0xe8dcc4, 0xe0d2b4, 0xd8c8a4], wob=.05); p.pop()
    p.tube([[1.72, .50, .27], [1.95, .43, .16], [2.12, .42, .06], [2.12, .42, -.06], [1.95, .47, -.16]], .016, 5, 0x8a3a30)
    # a deck, four chimneys in a row, each from another stove
    for i in range(7): p.box(.20, .035, 1.30 - .13 * max(0, i - 2) ** 1.25, B[(i * 7 + 3) % 10], .35 + i * .205, 1.05 + .012 * (i % 2), 0, bev=.008)
    for i, (r, h, c) in enumerate(((.085, .62, 0x5a5a58), (.07, .86, 0x7a4a38), (.095, .52, 0x6b7a78), (.06, .74, 0x45423f))): p.cyl(r, r * .96, h, 10, c, .92 + i * .185, 1.08, -.17 + .05 * (i % 2)); p.lathe([(r * .98, 0), (r * 1.32, .01), (r * 1.32, .05), (r * .98, .06)], 10, dim(c, 1.25), .92 + i * .185, 1.08 + h - .05, -.17 + .05 * (i % 2))
    # behind, a roof like on a house, with shingles; under it the bunk
    for x, z in ((-1.72, -.72), (-.28, -.76), (-1.72, .74), (-.28, .80)): p.beam([x, .3, z], [x, 1.95, z * .96], .075, 0x5f4938)
    for s in (-1, 1):
        for r in range(5):
            for i in range(7): t = (r + .5) / 5; p.push(-1.86 + i * .285 + .07 * (r % 2), 2.44 - t * .50, s * t * .98, s * .47, 0, p.j(.05)); p.box(.27, .025, .28, dim([0x7a5a48, 0x8a6650, 0x6b5a4c, 0x4f7f74, 0x94694c][(i * 3 + r * 5 + (s > 0)) % 5], 1), 0, 0, 0, bev=.006, wob=.8); p.pop()
        p.beam([-1.95, 2.46, s * .02], [-1.95, 1.93, s * 1.02], .06, 0x5f4938); p.beam([.02, 2.46, s * .02], [.02, 1.93, s * 1.02], .06, 0x5f4938)
    p.beam([-2.0, 2.47, 0], [.08, 2.47, 0], .07, 0x5f4938); p.box(1.52, .06, 1.42, 0xa98a66, -1.0, .52, 0); p.box(1.46, .10, 1.24, 0xe2d6b8, -1.0, .58, -.02, bev=.03); p.box(1.02, .10, 1.30, 0x5f7f86, -.80, .66, .0, bev=.035, wob=.8); p.box(.98, .025, .16, 0xe0cc92, -.80, .755, .5, bev=.008); p.box(.32, .11, .62, 0xf0e6cc, -1.52, .68, -.1, bev=.04, wob=.8)
    # what a ship has: a door, a knocker, a letterbox, a number, one wheel
    p.push(.62, .30, .855, 0, .17, 0); p.box(.46, .72, .04, 0x4d7f6e, 0, 0, 0, bev=.012); p.box(.54, .05, .06, 0x3a2c22, 0, .72, 0); [p.box(.05, .74, .06, 0x3a2c22, s * .255, 0, 0) for s in (-1, 1)]; p.lathe([(.028, 0), (.045, .008), (.028, .016)], 10, BRASS, 0, 0, 0); p.push(0, .46, .03, math.pi / 2, 0, 0); p.lathe([(.030, 0), (.048, .008), (.030, .018)], 10, BRASS); p.pop(); p.box(.17, .045, .02, BRASS, 0, .24, .022, bev=.004); p.box(.13, .012, .006, 0x3a2c22, 0, .255, .034, bev=0); p.box(.05, .10, .012, 0xf4ecd4, .15, .58, .022, bev=0); p.pop()
    p.push(1.22, .62, .60, 0, .62, 0); p.push(0, 0, 0, math.pi / 2, 0, 0); p.lathe([(.25, -.02), (.30, -.025), (.30, .025), (.25, .02), (.25, -.02)], 16, [0x86664c, 0x5f4938, 0x86664c, 0x7a5c44], ang=40); p.cyl(.055, .055, .07, 8, 0x5f4938, 0, -.035, 0); p.pop(); [p.beam([math.cos(i * 1.047) * .05, math.sin(i * 1.047) * .05, 0], [math.cos(i * 1.047) * .26, math.sin(i * 1.047) * .26, 0], .03, 0xa98a66) for i in range(6)]; p.pop()
    # the mast is a tree, because somebody said that ships have trees; and up there lives a crow, knitted
    p.tube([[.52, .9, .12], [.50, 1.6, .10], [.55, 2.2, .13], [.51, 2.75, .10], [.54, 3.2, .12]], [.07, .062, .052, .04, .022], 8, 0x7d6a52, lump=.06)
    for a, h, l in ((.4, 1.95, .55), (2.5, 2.2, .62), (4.3, 2.45, .50), (1.3, 2.65, .42), (3.3, 2.85, .36)):
        e = [.52 + math.sin(a) * l, h + .30, .11 + math.cos(a) * l]; p.tube([[.52, h, .11], [.52 + math.sin(a) * l * .5, h + .12, .11 + math.cos(a) * l * .5], e], [.028, .02, .008], 6, 0x7d6a52)
        for i in range(9): q = i * 2.4; r = .06 + .022 * i; p.push(e[0] + math.sin(q) * r, e[1] + .05 * math.cos(i * 1.7), e[2] + math.cos(q) * r, .5 + .3 * math.sin(i), q, 0); p.slab([(-.03, 0), (0, -.045), (.045, 0), (.035, .075), (0, .11), (-.035, .07)], .006, [0x6f8f4c, 0x84a058, 0xb59a4a][i % 3], bev=0); p.pop()
    p.push(.53, 2.60, .22); 
    for i in range(14): a = i * .45; p.tube([[math.sin(a) * .15, .01 + .012 * (i % 4), math.cos(a) * .15], [math.sin(a + .7) * .17, .04 + .012 * (i % 3), math.cos(a + .7) * .17], [math.sin(a + 1.4) * .14, .02 + .014 * (i % 4), math.cos(a + 1.4) * .14]], .012, 4, [0x8a6e4a, 0xa88a5c, 0x6f5a40][i % 3])
    p.blob(.085, 0x3f3d4a, 0, .10, 0, .95, .85, 1.15); p.blob(.055, 0x3f3d4a, 0, .20, .06, 1., lump=.04); p.tube([[0, .195, .10], [0, .185, .165]], [.018, .004], 6, 0xd8a048); [p.blob(.009, 0xf4ecd4, s * .035, .215, .098, 1.) for s in (-1, 1)]; p.tube([[-.05, .145, .05], [0, .135, .075], [.05, .145, .05]], .016, 5, 0xb5483c); p.pop()
