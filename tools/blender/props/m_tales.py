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
