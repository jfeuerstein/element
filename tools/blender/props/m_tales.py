"""Things the side stories need (src/game/tales). bell: the tide post with its arm and its float, the beam that rings Low Water Bell, the weight on it, and three broken ledges to get down by.
What moves has its pivot at the origin: the arm stands upright here, the beam lies along z."""
from kit import *
CORAL, PALE, TAR = 0xcf5f45, 0xf2e6cc, 0x4b423c
OLD, GREEN = [0x8d7a4c, 0x84713f, 0x97845a], 0x5f7f6c
GREYS, WEEDS = [0xa79d8e, 0x9c9485, 0xb0a696], [0x6b7a44, 0x5b6b3c]

@part('tidepost', seed=210, reach=.5, gutter=1, ao=.85)
def _(p):
    """Stands in the mud: a tarred post in a ring of stones, a cage for the float, an iron fork for the arm at 3.60."""
    for i in range(8): a = i / 8 * TAU + p.j(.2); r = .44 + p.j(.06); p.box(.36 + p.j(.08), .34 + p.j(.10), .32, GREYS[i % 3], math.sin(a) * r, -.16, math.cos(a) * r, ry=a, bev=.07, wob=.9)
    p.box(.27, 4.10, .27, 0x7a5f49, 0, -.6, 0, bev=.035, tx=.80, tz=.80); p.box(.31, 1.15, .31, TAR, 0, -.3, 0, bev=.04, tx=.96, tz=.96)            # tarred as high as the sea comes
    p.lathe([(.235, .80), (.25, .84), (.24, .92), (.22, .95)], 9, WEEDS[0], ang=80, wob=.12)
    for y, c in ((1.70, PALE), (2.02, CORAL), (2.34, PALE)): p.box(.262, .30, .262, c, 0, y, 0, bev=.03, tx=.985, tz=.985)
    for s in (-1, 1): p.box(.06, .50, .16, IRON, s * .155, 3.32, .0, bev=.015); p.beam([s * .60, -.1, -.52], [s * .10, 1.20, -.08], .085, TAR, bev=.02)
    p.cyl(.034, .034, .46, 8, IRON, -.23, 3.60, 0, rz=-math.pi / 2)
    # the cage, on the side of the sea
    for x in (-.24, .24):
        for z in (.30, .76): p.box(.05, 1.75, .05, 0x8a7258, x, -.3, z, bev=.01)
    for y in (.02, .70, 1.38):
        for z in (.30, .76): p.box(.56, .05, .035, 0x9a8262, 0, y, z + (.03 if z > .5 else -.03), bev=.008)
        for x in (-.24, .24): p.box(.035, .05, .54, 0x9a8262, x + (.03 if x > 0 else -.03), y, .53, bev=.008)
    p.box(.10, .06, .34, IRON, 0, 1.40, .28, bev=.01)
@part('tidearm', seed=211, reach=.3, gutter=.4, ao=.6)
def _(p):
    """Upright, its paddle at 2.1; a stone lashed to the short end makes it fall over and not stop half way."""
    p.box(.13, 2.05, .075, 0x9a7a58, 0, -.42, 0, bev=.02, tx=.72, tz=.8); p.cyl(.10, .10, .13, 10, IRON, 0, 0, -.065, rx=math.pi / 2)
    # the paddle: a broad feather, half of it red
    q = [(0, 1.34), (.20, 1.44), (.285, 1.66), (.27, 1.94), (.16, 2.16), (0, 2.26), (-.16, 2.16), (-.27, 1.94), (-.285, 1.66), (-.20, 1.44)]
    p.slab(q, .05, PALE, bev=.014); p.slab([(.02, 1.36), (.20, 1.44), (.285, 1.66), (.27, 1.94), (.16, 2.16), (.02, 2.25)], .064, CORAL, bev=.012); p.box(.05, .94, .09, 0x9a7a58, 0, 1.32, 0, bev=.012)
    p.blob(.155, 0x8f867a, 0, -.42, 0, sy=1.15, sz=.8, lump=.10); [p.lathe([(.150, y), (.172, y + .02), (.150, y + .04)], 9, ROPE, y=0, sz=.82) for y in (-.50, -.40)]
@part('tidefloat', seed=212, reach=.2, gutter=.3, ao=.6)
def _(p):
    """A ball of cork in a net, a rod standing in it."""
    p.blob(.17, 0xb98a5a, 0, 0, 0, sy=.86, lump=.04, det=2); p.lathe([(.170, -.02), (.184, 0), (.170, .02)], 10, ROPE); [p.tube([[math.sin(a) * .176 * math.cos(b), math.sin(b) * .152, math.cos(a) * .176 * math.cos(b)] for b in np.linspace(-1.3, 1.3, 6)], .013, 4, ROPE, cap=False) for a in np.arange(5) / 5 * TAU]
    p.cyl(.028, .024, .62, 6, IRON, 0, .10, 0)
@part('bellyoke', seed=213, reach=.35, gutter=.5, ao=.7)
def _(p):
    """Hangs from the lintel (y 0) and holds the beam at -1.30."""
    p.box(.62, .10, .34, IRON, 0, -.10, 0, bev=.02)
    for s in (-1, 1): p.box(.055, 1.30, .13, IRON, s * .17, -1.40, 0, bev=.014); p.lathe([(.0, -.02), (.075, -.02), (.075, .02), (0, .02)], 8, dim(IRON, 1.15), s * .205, -1.30, 0)
    p.cyl(.036, .036, .46, 8, IRON, -.23, -1.30, 0, rz=-math.pi / 2)
@part('bellbeam', seed=214, reach=.35, gutter=.5, ao=.7)
def _(p):
    """The weight hangs from the end at z -1.25; the mallet at z 1.75 falls on the bell, which is on the side of -x."""
    p.beam([0, .02, -1.42], [0, -.02, 1.90], .15, 0x86664a, h=.17, bev=.028); [p.box(.172, .195, .07, IRON, 0, -.10, z, bev=.012) for z in (-1.34, -.14, .14, 1.60)]
    p.tube([[0, -.08, -1.25], [.05, -.13, -1.25], [.055, -.19, -1.25], [0, -.235, -1.25], [-.055, -.19, -1.25], [-.05, -.13, -1.25], [0, -.08, -1.25]], .016, 5, IRON, cap=False, ref=(0, 0, 1))
    p.beam([.12, -.02, 1.76], [-.46, -.02, 1.76], .085, 0x6f5540, bev=.02); p.cyl(.135, .135, .24, 10, 0x9a7a58, -.42, -.02, 1.76, rz=math.pi / 2, bev=.03)
@part('bellweight', seed=215, reach=.4, gutter=.4, ao=.8)
def _(p):
    """A squat drum of old bronze, its flat top at y 0, on three rods that meet in a ring at 1.05."""
    P = [(0, -.36), (.16, -.36), (.27, -.34), (.345, -.29), (.35, -.25), (.330, -.23), (.335, -.10), (.36, -.08), (.375, -.04), (.36, 0), (.30, .0), (.29, -.02), (0, -.02)]
    p.lathe(P, 18, [OLD[1], OLD[1], GREEN, OLD[2], OLD[0], OLD[0], GREEN, OLD[2], OLD[2], OLD[2], OLD[1], OLD[1]], ang=38)
    for i in range(3): a = i / 3 * TAU + .52; s, c = math.sin(a), math.cos(a); p.tube([[s * .345, -.05, c * .345], [s * .36, .10, c * .36], [s * .30, .50, c * .30], [s * .03, 1.03, c * .03]], .015, 5, IRON); p.blob(.036, IRON, s * .35, -.02, c * .35, lump=0)
    p.tube([[0, 1.0, 0], [.05, 1.04, 0], [.05, 1.10, 0], [0, 1.14, 0], [-.05, 1.10, 0], [-.05, 1.04, 0], [0, 1.0, 0]], .016, 5, IRON, cap=False, ref=(0, 0, 1)); p.tube([[0, -.34, 0], [.04, -.39, 0], [0, -.44, 0], [-.04, -.39, 0], [0, -.34, 0]], .013, 5, IRON, cap=False, ref=(0, 0, 1))
for nm, sd, w, d in (('bellstepA', 216, 2.60, 1.25), ('bellstepB', 217, 1.55, 1.15), ('bellstepC', 218, 1.90, 1.20)):
    def make(p, w=w, d=d):
        """A ledge that is left of a stair: its top at y 0, the wall at z 0, broken off in front."""
        n = max(2, round(w / .75)); x = -w / 2
        for i in range(n):
            e = (w / n) * (1 + p.j(.22)) if i < n - 1 else w / 2 - x; D = d * (1 - abs(p.j(.24))); p.box(e - .03, .30 + p.j(.03), D + .5, GREYS[i % 3], x + e / 2, -.30, (D - .5) / 2, bev=.055, wob=.8, tx=1.0, tz=1.0); x += e
        for s in (-1, 1): p.box(.30, .42, .62, GREYS[1], s * w * .30, -.70, .10, bev=.05, tz=1.35, wob=.6)                       # what it rests on
        for i in range(4): p.blob(.15 + abs(p.j(.10)), WEEDS[i % 2], p.j(w * .46), -.02, .25 + abs(p.j(d * .8)), sy=.22, lump=.2)
    part(nm, seed=sd, reach=.4, gutter=.8, ao=.8)(make)

# ---- the case under the map table (src/game/tales/case.ts)
OAKS, INK = [0x6f5840, 0x7a6046, 0x665039], 0x3c3a40
LOCKX, LOCKY = (-.41, -.205, 0, .205, .41), .072
@part('casebody', seed=220, reach=.18, gutter=.12, ao=.8)
def _(p):
    """A flat case of old oak, 1.10 by .75, without its lid; its five locks look to the front. Every lock is by another hand: river stone, whalebone, black iron, plain brass, driftwood."""
    for i in range(3): p.box(.355, .022, .70, OAKS[i], -.362 + i * .362, .006, 0, bev=.004)
    for s in (-1, 1):
        for i, (y, h) in enumerate(((.0, .076), (.079, .066))): p.box(1.10, h, .034, OAKS[(i + (s > 0)) % 3], 0, y, s * .358, bev=.006, wob=.2); p.box(.034, h, .684, OAKS[(i + 1) % 3], s * .533, y, 0, bev=.006, wob=.2)
        for z in (-1, 1): p.box(.05, .150, .012, IRON, s * .533, .001, z * .377, bev=.003); p.box(.012, .150, .05, IRON, s * .552, .001, z * .352, bev=.003)       # corner irons
    hole = lambda x, z: (p.cyl(.0085, .0085, .006, 8, INK, x, LOCKY + .004, z, rx=math.pi / 2, bev=.001), p.box(.008, .022, .006, INK, x, LOCKY - .018, z + .003, bev=.001))
    F = .375
    # river stone: square and heavy
    p.box(.128, .118, .042, 0x8f8d88, LOCKX[0], LOCKY - .060, F + .006, bev=.014, rz=.035, wob=.9); p.box(.070, .064, .012, 0xa3a19a, LOCKX[0], LOCKY - .032, F + .027, bev=.004, rz=.035); hole(LOCKX[0], F + .034)
    # whalebone: a white tongue with a wave scratched round it
    q = [(math.sin(a) * .058 * (1 + .12 * math.cos(a * 2)), math.cos(a) * -.060) for a in np.arange(12) / 12 * TAU]; p.slab(q, .020, 0xeee6d2, LOCKX[1], LOCKY - .002, F + .008, rz=-.075, bev=.006)
    w = [[LOCKX[1] + math.cos(a) * .038 * (1 + .10 * math.sin(a * 7)), LOCKY - .002 + math.sin(a) * .041 * (1 + .10 * math.sin(a * 7)), F + .0185] for a in np.linspace(0, TAU, 36)]; p.tube(w, .0021, 4, 0x6f7f86, cap=False, ref=(0, 0, 1)); hole(LOCKX[1], F + .019)
    # black iron, and the wood round it scorched: brown at the edge, black only at the iron. The iron is blue where the light falls on it and bare where hands have rubbed it
    q = [(math.sin(a) * (.088 + p.j(.012)), math.cos(a) * -(.066 + p.j(.008))) for a in np.arange(14) / 14 * TAU]
    for r, c, z in ((1.03, 0x6e4426, .0002), (.88, 0x4d3323, .0008), (.74, 0x35291f, .0014)): p.slab([(x * r, y * r) for x, y in q], .004, c, LOCKX[2], LOCKY, F + z, bev=0)
    p.slab([(math.sin(a) * .056, math.cos(a) * -.056) for a in np.arange(8) / 8 * TAU + .39], .020, 0x4b505c, LOCKX[2], LOCKY, F + .011, rz=.05, bev=.007)
    e = [[LOCKX[2] + math.sin(a) * .0505, LOCKY - math.cos(a) * .0505, F + .0205] for a in np.arange(9) / 8 * TAU + .44]; p.tube(e, .0017, 4, 0x98a3b4, cap=False, ref=(0, 0, 1))
    p.cyl(.0235, .0225, .006, 12, 0x5d6472, LOCKX[2], LOCKY - .003, F + .019, rx=math.pi / 2, bev=.002)
    for i in range(4): a = i / 4 * TAU + .84; p.blob(.0068, 0x8a94a4, LOCKX[2] + math.sin(a) * .040, LOCKY + math.cos(a) * .040, F + .021, lump=0)
    hole(LOCKX[2], F + .025)
    # plain brass: dead level
    p.box(.104, .084, .014, 0xc39a4e, LOCKX[3], LOCKY - .042, F + .007, bev=.004, wob=0); hole(LOCKX[3], F + .014)
    for sx in (-1, 1):
        for sy in (-1, 1): p.cyl(.0055, .0055, .004, 7, 0x8a6a34, LOCKX[3] + sx * .041, LOCKY + sy * .031, F + .013, rx=math.pi / 2, bev=.001)
    # driftwood, with a yellow thread round it
    p.slab([(-.066, -.030), (-.020, -.044), (.040, -.038), (.070, -.014), (.062, .022), (.022, .044), (-.034, .038), (-.068, .012)], .026, 0xcbbfa8, LOCKX[4], LOCKY, F + .012, rz=.10, bev=.009)
    for i, x in enumerate((-.040, -.033, -.026)): p.tube([[LOCKX[4] + x + .004 * math.sin(i * 2), LOCKY - .046 + .012 * i, F + .012], [LOCKX[4] + x, LOCKY - .044, F + .027], [LOCKX[4] + x - .008, LOCKY + .036, F + .027], [LOCKX[4] + x - .008, LOCKY + .040, F + .010]], .0028, 5, 0xe8b93c)
    p.tube([[LOCKX[4] - .037, LOCKY - .040, F + .026], [LOCKX[4] - .044, LOCKY - .052, F + .030], [LOCKX[4] - .040, LOCKY - .066, F + .024]], [.0026, .0024, .0016], 5, 0xe8b93c); hole(LOCKX[4] + .010, F + .026)
    # how far the others are out of level, in pencil
    for i, k in ((0, 3), (1, 4), (2, 2), (4, 5)):
        for n in range(k): p.box(.0022, .013, .0016, 0x2e2a28, LOCKX[i] + .083 + n * .0052, LOCKY + .040, F + .0005, bev=0, rz=.12)
@part('caselid', seed=221, reach=.18, gutter=.12, ao=.7)
def _(p):
    """Its hinge is the origin, at the back; it lies towards the front."""
    for i in range(4): p.box(.279, .026, .770, OAKS[(i * 2) % 3], -.42 + i * .28, .002, .378, bev=.006, wob=.3)
    for s in (-1, 1): p.box(.050, .010, .775, IRON, s * .40, .025, .380, bev=.003); p.box(.050, .034, .010, IRON, s * .40, .000, .766, bev=.003); p.cyl(.013, .013, .11, 8, IRON, s * .40 - .055, .004, -.004, rz=-math.pi / 2); p.box(.06, .020, .62, OAKS[1], s * .28, -.017, .378, bev=.005)
    for x in (-.40, .40):
        for z in (.10, .38, .66): p.blob(.009, dim(IRON, 1.2), x, .035, z, sy=.6, lump=0)
@part('casecovers', seed=222, reach=.12, gutter=.1, ao=.7)
def _(p):
    """Eight covers of blue-grey card lying on each other, a little wider than a page. Titles in five hands are only strokes."""
    CARD = [0x8296a4, 0x778b9b, 0x8b9ca6, 0x7f909c]
    for i in range(8): x, z, a = p.j(.022), p.j(.020), p.j(.05); p.box(.66, .0075, .47, CARD[i % 4], x, i * .0085, z, bev=.0015, ry=a, wob=.4)
    y = 8 * .0085; p.box(.66, .002, .030, 0x5f7382, 0, y - .001, -.205, bev=0, ry=.02)
    for i, (w, z) in enumerate(((.13, .02), (.17, .055))):
        for k in range(5): p.box(w / 6, .0012, .006 + (k % 2) * .008, INK, -.07 + k * w / 4.4, y, z, bev=0, ry=.02 + p.j(.2))
def bow(P, r, c, **k): return lambda p: p.tube(P, r, 6, c, **k)
@part('casekey1', seed=223, reach=.1, gutter=.05, ao=.5)
def _(p):
    """The keys: the lock at the origin, the bow towards you, standing upright; turned, they lie over."""
    p.cyl(.0085, .0085, .055, 7, 0x8f8d88, 0, 0, -.006, rx=math.pi / 2); p.box(.062, .062, .017, 0x9b9992, 0, -.031, .072, bev=.006, rx=0, wob=.8); p.box(.018, .018, .019, 0x5d5b58, 0, .006, .072, bev=.004)
@part('casekey2', seed=224, reach=.1, gutter=.05, ao=.5)
def _(p):
    p.tube([[0, 0, -.006], [.002, .002, .030], [0, .000, .052]], [.0075, .0068, .0080], 7, 0xeee6d2); p.tube([[math.sin(a) * .026, .004 + math.cos(a) * -.034, .056 + .006 * math.cos(a)] for a in np.linspace(.0, TAU, 15)], .0072, 6, 0xf3ecdb, cap=False, ref=(0, 0, 1))
@part('casekey3', seed=225, reach=.1, gutter=.05, ao=.5)
def _(p):
    q = [(-.010, -.026), (.010, -.026), (.028, -.006), (.026, .012), (.017, .004), (.012, .030), (0, .044), (-.011, .024), (-.017, .006), (-.027, .014), (-.028, -.006)]
    p.cyl(.0072, .0072, .060, 8, 0x7c8596, 0, 0, -.006, rx=math.pi / 2); p.slab(q, .010, 0x68707f, 0, 0, .058, bev=.003)
    p.tube([[x * .88, y * .90 + .001, .0634] for x, y in q + q[:1]], .0014, 4, 0xc3ccd8, cap=False, ref=(0, 0, 1)); p.tube([[0, -.016, .0632], [.001, .010, .0650], [0, .032, .0632]], [.0016, .0032, .0012], 5, 0xa9b4c4)      # bare metal along the edges and the rib
@part('casekey4', seed=226, reach=.1, gutter=.05, ao=.5)
def _(p):
    p.cyl(.0065, .0065, .060, 10, 0xc9a153, 0, 0, -.006, rx=math.pi / 2); p.tube([[math.sin(a) * .026, math.cos(a) * .026, .058] for a in np.linspace(0, TAU, 21)], .0056, 6, 0xd0a95a, cap=False, ref=(0, 0, 1)); p.box(.044, .006, .006, 0xc9a153, 0, -.003, .058, bev=.001)
@part('casekey5', seed=227, reach=.1, gutter=.05, ao=.5)
def _(p):
    p.tube([[0, 0, -.006], [.003, -.002, .025], [-.002, .003, .050], [.002, .012, .074], [.014, .026, .086]], [.0072, .0080, .0090, .0085, .0040], 7, 0xcbbfa8, lump=.12); p.tube([[-.001, .003, .052], [-.012, -.012, .066], [-.026, -.018, .070]], [.0065, .0055, .0030], 6, 0xbfb29a)
    for i in range(3): z = .036 + i * .005; p.tube([[math.cos(a) * .0102, .002 + math.sin(a) * .0102, z] for a in np.linspace(0, TAU, 9)], .0024, 4, 0xe8b93c, cap=False, ref=(0, 0, 1))

# ---- the twenty-first stone (src/game/tales/stone.ts)
@part('pebble21', seed=240, reach=.08, gutter=.03, ao=.5)
def _(p):
    """A flat grey pebble, as long as a hand. On it stands 21, painted twice: the first time the paint ran."""
    P = [(math.sin(a) * .088 * (1 + .06 * math.sin(a * 2 + 1)), math.cos(a) * -.066 * (1 + .05 * math.cos(a * 3))) for a in np.arange(18) / 18 * TAU]; p.slab(P, .040, 0xa9a7a4, 0, .020, 0, rx=-math.pi / 2, bev=.013); p.slab([(x * .80, y * .80) for x, y in P], .006, 0xb7b5b0, 0, .0415, 0, rx=-math.pi / 2, bev=.003)
    Y = .0455; dig = lambda pts, r, c, y=Y: p.tube([[x, y, z] for x, z in pts], r, 5, c, ref=(0, 1, 0), flat=.35)
    TWO, ONE = [(-.050, -.020), (-.040, -.034), (-.024, -.034), (-.016, -.022), (-.022, -.006), (-.052, .026), (-.012, .024)], [(.014, -.020), (.030, -.035), (.030, .027)]
    for q in (TWO, ONE): dig([(x + .003, z + .003) for x, z in q], .0036, 0xc98a7c, Y - .001); dig(q, .0046, 0xa8382a)
    dig([(-.030, .026), (-.031, .040), (-.030, .049)], .0026, 0xc98a7c, Y - .001)

@part('cranerail', seed=241, reach=.3, gutter=.4, ao=.6)
def _(p):
    """A rope beside the ladder of a crane (m_towers.py), on both sides, with a knot for every half Bo; above it closes the gap in the railing."""
    z = lambda y: -1.58 + (y + 1.0) / 13.9 * 1.06 - .13; R = 0xd2b983
    for s in (-1, 1):
        for i in range(11): y0, y1 = .55 + i * 1.18, .55 + (i + 1) * 1.18; p.tube([[s * .46, y0, z(y0)], [s * .475, (y0 * .7 + y1 * .3), z(y0) - .045], [s * .475, (y0 * .3 + y1 * .7), z(y1) - .045], [s * .46, y1, z(y1)]], .021, 6, R, cap=False); p.blob(.046, dim(R, .9), s * .465, (y0 + y1) / 2, z((y0 + y1) / 2) - .045, sy=1.2, lump=.1)
        for i in range(0, 12, 2): y = .55 + i * 1.18; p.beam([s * .24, y, z(y) + .13], [s * .50, y + .02, z(y)], .055, DARK, bev=.01); p.blob(.052, R, s * .46, y, z(y), lump=.08)
        p.beam([s * .58, 12.9, -1.08], [s * .58, 13.92, -1.08], .075, DARK, bev=.012); p.tube([[s * .46, 13.53, z(13.53)], [s * .56, 13.80, -1.14], [s * .82, 13.62, -.98], [s * 1.08, 13.80, -.30]], .021, 6, R); p.blob(.05, R, s * .58, 13.78, -1.10, lump=.08)
