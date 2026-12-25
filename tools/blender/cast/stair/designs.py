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
def patch(h, pts, w, n=22, m=5):
    """Skin of another colour lying on the skin, with no edge of its own: a healed burn. pts: (degrees, height) along it."""
    q = np.array(pts, float); t = np.linspace(0, 1, n); a, y = (np.interp(t, np.linspace(0, 1, len(q)), q[:, k]) for k in (0, 1)); a, y = (np.convolve(np.pad(v, 3, 'edge'), np.ones(7) / 7, 'valid') for v in (a, y)); r = w * np.sin(np.pi * np.clip(t * .97 + .015, 0, 1)) ** .55 * (1 + .22 * np.sin(t * 9)); G = np.array([[h.at(A, Y + R * u, .0010 - .0006 * abs(u)) for u in np.linspace(-1, 1, m)] for A, Y, R in zip(a, y, r)]); P, F = grid(G, False); N = normals(P, F); F = F if (N * (P - np.array([0, CY0, CZ]))).sum(1).mean() > 0 else F[:, ::-1]; N = unit(normals(P, F) * .4 + unit(P - np.array([0, CY0, CZ])) * .6)
    k = len(P); W = np.zeros((k, 30)); W[:, 2] = 1; h.parts.append(dict(P=P, F=np.array(F), C=np.full(len(F), HAIR), W=W, N=N, U=N, L=np.zeros(k), K=np.full(k, 2), G=np.zeros((k, 4)), S=np.zeros(k)))
def slab_(h, c, rx, rz, t, droop, col, edge, n=30, m=12, tilt=0., dome=0.):
    """One fold of a thick cloth lying flat: a rounded rectangle seen from above, soft at its rim, its two ends hanging a little. The rim is one round fold in front and shows its cut edge, a line, on the side that was laid under."""
    A = np.arange(n) / n * 2 * np.pi; e = .62; ex = np.sign(np.cos(A)) * np.abs(np.cos(A)) ** e * rx; ez = np.sign(np.sin(A)) * np.abs(np.sin(A)) ** e * rz; rows = [(.02, 1.), (.50, 1.), (.86, .94), (.97, .60), (1., .0), (.97, -.60), (.86, -.94), (.50, -1.), (.02, -1.)]
    G = np.array([[[x * r, y * t * .5 + dome * (1 - r * r) * (y > 0), z * r] for x, z in zip(ex, ez)] for r, y in rows]); G[..., 1] -= droop * (np.abs(G[..., 0]) / rx) ** 2.4; ct, st = np.cos(tilt), np.sin(tilt); G = np.stack([G[..., 0] * ct - G[..., 1] * st, G[..., 0] * st + G[..., 1] * ct, G[..., 2]], 2) + np.array(c)
    P, F = grid(G); F = F if (normals(P, F) * (P - np.array(c))).sum() > 0 else F[:, ::-1]; ri = np.repeat(np.arange(len(rows) - 1), n); h.add(P, F, np.where(ri == 4, edge, col), to='gear', K=0, rad=.05, L=.9, cen=np.array(c))
@who('stair.sela')
def sela(h):
    # the cloth on which the flat breads are carried out of the oven never leaves her head: folded three times, wide as a tray, tied behind; under it plain hair, scraped back into a knot
    e, l = h.p.ey, h.p.low; carve(h, [(.0350, l(.0050) - .004, .014, .009, .0042, .0), (.0, -.012, .030, .008, .0050, .02), (.0420, e - .040, .015, .014, .0030, .0), (.0185, e + .0060, .0070, .0075, -.0022, .03), (.0250, l(.0180), .0045, .0100, -.0022, .02), (.0240, e - .0190, .010, .0045, .0020, .03)])      # sixty-one, and well fed: weight at the jaw, a second chin
    inked(h, [[(.0118, e + .0110, .0002), (.0124, e + .0040, .0014), (.0136, e - .0020, .0002)]])
    p = h.p; h.cap([(0, .1580), (16, .1590), (32, .1560), (46, .1460), (58, .1290), (68, .1120), (76, .1030), (86, .1140), (100, .1160), (114, .1110), (121, .0900), (130, .0680), (145, .0560), (162, .0500), (180, .0470)], th=.0060, K=(180, .080), nphi=60, nth=7)
    for sg in (1, -1):
        for a, y, w in ((8, .160, .020), (30, .156, .020), (50, .141, .017), (66, .114, .012)): h.lock([(sg * a, y, .002), (sg * lerp(a, 128, .45), lerp(y, .120, .30) + .010, .0085), (sg * 128, .110 - .0004 * a, .009), (sg * 166, .080, .012)], [w * .6, w, w, w * .5], th=.0080, n=11, m=5)
        h.lock([(sg * 128, .066, .002), (sg * 146, .066, .008), (sg * 170, .072, .012)], [.012, .016, .009], th=.007, n=7, m=5)
    h.coil([0, .070, -.122], .0290, turns=1.4, w=.0125, ax=(0, -.1, -1), sq=.74)
    y = lambda a: lerp(.1610, .1150, float(sstep(20, 150, abs(a)))); h.strap(y, .0105, .0125, th=.0030, c=TRIM, n=40, press=False)
    b = np.array(h.at(180, .112, .017)); h.ball(b, (.0135, .0105, .0095), TRIM, m=10, n=6)
    for sg in (1, -1): h.tail([b, b + [sg * .012, -.020, -.010], b + [sg * .022, -.052, -.008], b + [sg * .019, -.082, -.010]], .0130, .0032, prof=((0, .5), (.3, .9), (1, 1)), n=7, m=6, c=TRIM, to='gear', lk=False, up=(0, 0, -1), rad=.1)
    top = .1880; slab_(h, [.001, top, -.010], .150, .099, .028, .036, HAT, TRIM, tilt=-.02, n=28); slab_(h, [-.005, top + .025, -.014], .157, .098, .022, .043, HAT, HATD, tilt=.03, n=28); slab_(h, [.006, top + .046, -.013], .137, .088, .026, .041, HAT, HATD, tilt=-.015, dome=.020, n=28)      # one long cloth laid double and double again: thick folds that do not lie exactly over each other, the uppermost round like a loaf
    # an oven door, forty years ago: smooth and lighter than the skin, from under the ear along the jaw
    patch(h, [(92, .058), (80, .047), (66, .0385), (52, .0330), (40, .0300)], .0034)
