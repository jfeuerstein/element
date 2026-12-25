"""Hair and what sits in it for the people of the great city, one function each, as in ../designs.py, and `carve`: what age does to the shape of a head before anything grows on it."""
from hair import *
from designs import who, two, line, pull, tuft, X
def carve(h, D, gain=1.5, soft_=2):
    """Presses hollows into the skull and raises ridges: (x, y, half width, half height, how far out, z it has to lie ahead of), on both sides. The light follows the new shape a little more than it should, or it would be lost under a drawn face. Mouth, nose and lids are left alone: the game draws them."""
    d = dict(h.d); P = d["H"]; F = d['F']; p = h.p; N0 = normals(P, F); q = P * [1, 0, 1] + [0, 0, .012]; q = unit(np.stack([P[:, 0], np.where(P[:, 1] < .02, 0, (P[:, 1] - .09) * .5), P[:, 2] + .012], 1)); o = np.zeros(len(P))
    for x, y, a, b, m, z in D: o += m * Gs(np.abs(P[:, 0]), x, a) * Gs(P[:, 1], y, b) * sstep(z - .012, z + .006, P[:, 2])
    o *= (np.asarray(d['ear']) < .5) * (1 - Gs(P[:, 0], 0, .012) * Gs(P[:, 1], p.ny, .020) * (P[:, 2] > .05)); E = edges(F); o = smooth_field(o, E, len(P), soft_, .5); d['H'] = P + q * o[:, None]; d['N'] = unit(np.asarray(d['N']) + gain * (smooth_field(normals(d['H'], F), E, len(P), 3, .5) - smooth_field(N0, E, len(P), 3, .5))); h.__init__(p, d)
def inked(h, L, soft_=.0060):
    """Shade painted on the skin where an artist would ink a hollow: strokes [(x, y, half width), ...] on both sides of the face, sharp-edged and running out to a point. It stays when the light turns, so there are few and they are small."""
    d = dict(h.d); P = d['H']; S = np.array(d['S'], float); a = np.abs(P[:, 0]); m = (P[:, 2] > -.02) & (np.asarray(d['ear']) < .5)
    for pts in L:
        q = np.array(pts, float); t = np.linspace(0, 1, 40); c = np.stack([np.interp(t, np.linspace(0, 1, len(q)), q[:, k]) for k in range(3)], 1); e = np.stack([np.hypot(a - x, P[:, 1] - y) - w for x, y, w in c], 1).min(1); S = np.where(m, np.maximum(S, np.clip(.5 - e / soft_, 0, .95)), S)
    d['S'] = S; h.__init__(h.p, d)
def aged(h, k=1., more=()):
    """An old head: no flesh over the bone of temple and cheek, the eyes back in their corners, a fold of skin beside the chin, two cords in the neck."""
    e, l = h.p.ey, h.p.low; carve(h, [(.0600, e + .026, .014, .020, -.0042 * k, -.01), (.0440, l(.046), .0125, .0185, -.0046 * k, .0), (.0540, e - .0215, .013, .0085, .0024 * k, .0), (.0185, e + .0060, .0070, .0075, -.0028 * k, .03), (.0345, l(.0125), .0100, .0085, .0026 * k, .0), (.0205, l(.0130), .0050, .0080, -.0016 * k, .03), (.0135, -.045, .0050, .034, .0034 * k, -.02), (.0, -.045, .0060, .034, -.0020 * k, -.02), *more])
    inked(h, [[(.0640, e - .0270, .0050), (.0560, e - .0400, .0062), (.0470, l(.0420), .0050), (.0400, l(.0330), .0024), (.0370, l(.0270), .0)], [(.0118, e + .0120, .0002), (.0122, e + .0050, .0020), (.0134, e - .0020, .0002)], [(.0150, h.p.ny + .0010, .0002), (.0200, h.p.ny - .0050, .0013), (.0262, h.p.my + .0010, .0009), (.0285, h.p.my - .0060, .0)], [(.0, -.030, .0010), (.0, -.050, .0034), (.0, -.080, .0040)]])
def thistle(h, a, y, sg, d, L=.046, n=10, w=.0080):
    """A knot of white hair bound in cloth, and above the cloth it flies apart like a thistle: a hard round foot, then spikes to all sides, none as long as the next."""
    c = np.array(h.at(a, y, .010)); d = unit(np.array(d, float) * [sg, 1, 1]); u = unit(np.cross(d, [0, 0, 1.])); v = np.cross(d, u); h.ball(c + d * .001, (.0180, .0165, .0180), HAIR, m=12, n=7); f = c + d * .0120; h.band(f, d, .0142, .0078, TIE); g = f + d * .0050; out = []
    for i in range(n): t = i / n * 2 * np.pi + .4 * sg; s = 1.10 + .30 * (i % 2); l = .82 + .24 * np.sin(i * 2.7 + sg); out.append((d * .80 + (u * np.cos(t) + v * np.sin(t)) * s) * l)
    for i in range(5): t = i / 5 * 2 * np.pi + .9; out.append((d * 1.15 + (u * np.cos(t) + v * np.sin(t)) * .50) * (.98 + .12 * (i % 2)))
    for q in out: l = np.linalg.norm(q) * L; q = unit(q); h.tail([g, g + q * l * .5 + [0, l * .03, 0], g + q * l - [0, l * .02, 0]], w, w * .95, prof=((0, .7), (.38, 1), (1, 0)), n=5, m=5, up=(0, 0, -1) if abs(q[2]) < .8 else (0, 1, 0), cen=g)
@who('stair.eda')
def eda(h):
    # fifty years of wind off cold water: what is left is white and thin, high over the brow, scraped back from every side into two knots
    aged(h, 1.1); h.cap([(0, .1800), (18, .1810), (34, .1770), (46, .1660), (54, .1440), (62, .1220), (70, .1040), (76, .1000), (82, .1040), (86, .1140), (100, .1150), (114, .1110), (121, .0900), (130, .0680), (145, .0560), (162, .0500), (180, .0460)], th=.0045, K=(180, .185), nphi=66, nth=7)
    K = (106, .164)
    for sg in (1, -1):
        for a, y, w in ((6, .182, .017), (24, .181, .019), (42, .170, .018), (56, .142, .016), (70, .110, .013), (124, .088, .020), (142, .060, .024), (168, .050, .026)):
            d = K[0] - a; m = (sg * (a + d * .5), min(.1935, lerp(y, K[1], .5) + .012 * float(a < 50)), .0070); r = 1 + float(h.R.uniform(-.10, .10)); h.lock([(sg * a, y, .002), m, (sg * K[0], K[1], .009)], [w * .55 * r, w * r, w * .42 * r], th=.0075, n=9, m=5)
    thistle(h, 106, .165, 1, (.95, .55, -.55)); thistle(h, -103, .169, -1, (.90, .72, -.50), L=.043)
    two(h, [(58, .134, .003), (66, .104, .009), (64, .080, .010), (70, .058, .016)], [.0028, .0044, .0034, .0004], th=.0035, wild=1., n=9, m=5); two(h, [(150, .050, .004), (158, .030, .010), (150, .012, .016)], [.005, .007, .0005], th=.005, wild=1., n=7, m=5)
