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
def patch(h, pts, w, n=22, m=5, c=SKIN, rag=0., up=0., dark=0.):
    """Another colour lying on the skin, with no edge of its own: a dab of flour. pts: (degrees, height) along it, w half its width in metres, up: over another one, dark: how deep in shade (with c=SKIN: a fold)."""
    q = np.array(pts, float); t = np.linspace(0, 1, n); a, y = (np.interp(t, np.linspace(0, 1, len(q)), q[:, k]) for k in (0, 1)); a, y = (np.convolve(np.pad(v, 3, 'edge'), np.ones(7) / 7, 'valid') for v in (a, y)); r = w * np.sin(np.pi * np.clip(t * .97 + .015, 0, 1)) ** .55 * (1 + .22 * np.sin(t * 9)); e = lambda i, u: 1 + rag * (np.sin(i * 1.9 + (1.3 if u > 0 else 0)) * .6 + np.sin(i * 3.1 + (2.1 if u > 0 else 0)) * .4); ta, ty = np.gradient(a) * .00175, np.gradient(y); tl = np.hypot(ta, ty); G = np.array([[h.at(A - R * u * e(i, u) * ty[i] / tl[i] / .00175, Y + R * u * e(i, u) * ta[i] / tl[i], .0010 + up - .0006 * abs(u)) for u in np.linspace(-1, 1, m)] for i, (A, Y, R) in enumerate(zip(a, y, r))]); P, F = grid(G, False); N = normals(P, F); F = F if (N * (P - np.array([0, CY0, CZ]))).sum(1).mean() > 0 else F[:, ::-1]; N = unit(normals(P, F) * .4 + unit(P - np.array([0, CY0, CZ])) * .6)
    k = len(P); W = np.zeros((k, 30)); W[:, 2] = 1; h.parts.append(dict(P=P, F=np.array(F), C=np.full(len(F), c), W=W, N=N, U=N, L=np.zeros(k), K=np.full(k, 2), G=np.zeros((k, 4)), S=np.full(k, float(dark))))
def fold(h, pts, w=.0010, dark=.9):
    """One line of an older face on both sides, as the pen would set it: thick where it begins, running out to nothing. pts in degrees and heights on her left."""
    for sg in (1, -1): patch(h, [(sg * a, y) for a, y in pts], w * (1 if sg > 0 else .88), n=14, m=3, dark=dark)
def skull(h):
    """(direction, height above the skin) -> point: the head as seen from its middle, for hair that lies in any direction over the crown."""
    c = np.array([0, .100, -.014]); P = np.asarray(h.d['H']) - c; r = np.linalg.norm(P, axis=1); D = P / r[:, None]
    def at(d, off=0.): d = unit(np.array(d, float)); q = D @ d; i = np.argsort(-q)[:5]; w = np.maximum(q[i] - q[i[-1]] + 1e-5, 1e-6) ** 2; return c + d * ((r[i] * w).sum() / w.sum() + off)
    return at
STRAW, DUST, FLOUR = 12, 13, 14                                                 # three colours more, see `colours` in src/models/heads.ts
def ring_(h, c, R, r, tilt=0., n=78, m=12, strands=3, turns=8, tied=(2.25, 2.85)):
    """The pad a load stands on: rice straw twisted into a thick rope and closed to a ring, narrower above than below, where it sits on the head. At one place it is bound with cord, whose end hangs down: by that end a hand steadies it."""
    A = np.arange(n) / n * 2 * np.pi; B_ = np.arange(m) / m * 2 * np.pi; G = np.zeros((n, m, 3)); S = np.zeros((n, m))
    for i, a in enumerate(A):
        k = 1. if not tied[0] < a < tied[1] else .0      # under the cord it is round
        for j, b in enumerate(B_):
            w = np.cos((b * strands - a * turns * strands) / 1.) if k else .2; w = np.sign(w) * abs(w) ** .7; q = r * (.95 + .095 * w); up = np.sin(b); G[i, j] = [np.cos(a) * (R - .10 * r * up + q * np.cos(b)), q * .92 * up, np.sin(a) * (R - .10 * r * up + q * np.cos(b)) * 1.04]; S[i, j] = clamp((-.25 - w) * 1.5) * k
    G = np.concatenate([G, G[:, :1]], 1); S = np.concatenate([S, S[:, :1]], 1); m += 1      # the tube is closed as well as the ring
    ct, st = np.cos(tilt), np.sin(tilt); G = np.stack([G[..., 0], G[..., 1] * ct - G[..., 2] * st, G[..., 1] * st + G[..., 2] * ct], 2) + np.array(c); P, F = grid(G.transpose(1, 0, 2)); mid = np.array([np.array(c) + [np.cos(a) * R, 0, np.sin(a) * R] for a in A]); mid = np.tile(mid, (m, 1)); F = F if (normals(P, F) * (P - mid)).sum() > 0 else F[:, ::-1]
    f0 = np.where(F >= 0, F, F[:, :1]); aa = (A[(f0 % n).max(1)]); h.add(P, F, np.where((aa > tied[0]) & (aa < tied[1]), TRIM, STRAW), N=unit(normals(P, F) * .7 + unit(P - mid) * .3), to='gear', K=0, S=S.T.ravel() * .8, L=.9, cen=np.array(c)); return lambda a, b=0.: np.array(c) + [np.cos(a) * (R + r * np.cos(b)), r * np.sin(b), np.sin(a) * (R + r * np.cos(b))]
@who('stair.sela')
def sela(h):
    # full cheeks that hang over the line of the jaw, a small chin set in a second soft one, laughing folds under the eyes
    e, l = h.p.ey, h.p.low; carve(h, [(.0470, l(.0370), .0175, .0150, .0082, .0), (.0540, l(.0140), .0200, .0060, -.0050, -.02), (.0, l(-.0085), .0420, .0100, .0185, .0), (.0, l(.0015), .0240, .0032, -.0034, .02), (.0, l(.0105), .0105, .0062, .0030, .04), (.0350, e - .0165, .0120, .0036, .0016, .03), (.0225, l(.0420), .0050, .0100, -.0022, .03)])
    inked(h, [[(.0500, l(.0205), .0), (.0430, l(.0140), .0016), (.0330, l(.0100), .0)]])
    # a cloth over all her hair, drawn back tight over the ears and knotted at the nape; its two ends hang to the shoulder blades
    top = [(0, .1560), (16, .1560), (32, .1520), (46, .1440), (58, .1330), (68, .1230), (78, .1180), (90, .1180), (102, .1110), (114, .0960), (128, .0720), (145, .0560), (162, .0480), (180, .0450)]
    for sg in (1, -1):                                                    # what shows below it: iron-grey hair at the temple, and the hair of the nape drawn down into a knot
        h.lock([(sg * 58, .1420, .001), (sg * 66, .1180, .0050), (sg * 71, .0980, .0045), (sg * 68, .0830, .0030)], [.012, .0115, .0075, .0010], th=.0060, n=10, m=5); h.lock([(sg * 50, .1480, .001), (sg * 58, .1290, .0050), (sg * 62, .1130, .0045)], [.009, .0075, .0010], th=.0050, n=8, m=5)
    h.cap(top, th=.0085, K=(180, .085), nphi=56, nth=9, c=HAT, L=.9); q = h.parts[-1]; q['S'] = q['S'] * 0; q['K'] = q['K'] * 0; q['G'] = q['G'] * 0; q['N'] = unit(unit(q['P'] - np.array([0, .095, -.014])) * .86 + q['N'] * .14); y = lambda a: float(np.interp(abs(a), *zip(*top))) + .0010; h.strap(y, .0080, .0046, th=.0022, c=TRIM, n=48, press=False)
    b = np.array(h.at(180, .078, .015)); h.ball(b, (.0190, .0140, .0125), HAT, m=12, n=7)
    for sg, way, w in ((1, [(.006, .002, -.004), (.024, -.014, -.014), (.033, -.050, -.014), (.030, -.112, -.006)], .0160), (1, [(.008, .000, -.006), (.030, -.004, -.014), (.047, -.022, -.012), (.056, -.052, -.004)], .0140)): h.tail([b + np.array(q) for q in way], w, .0042, prof=((0, .35), (.25, .8), (1, 1)), n=9, m=8, c=HAT, to='gear', lk=False, up=(sg * .3, 0, -1), rad=.1, sway=.35)
    h.coil([0, .040, -.103], .0270, turns=1.4, w=.0115, ax=(0, -.15, -1), sq=.78)
    at = ring_(h, [.001, .1990, -.0170], .0560, .0205, tilt=-.05); q = at(2.55, -.4); d = np.array([-1, 0, -.35])
    h.tail([q - d * .004, q + [-.020, -.018, -.006], q + [-.026, -.070, -.010], q + [-.024, -.135, -.010]], .0040, .0040, prof=((0, 1), (1, .9)), n=10, m=6, c=TRIM, to='gear', lk=False, rad=.1, sway=.3); k = q + [-.024, -.138, -.010]; h.ball(k, (.0072, .0066, .0072), TRIM, m=8, n=5, sway=.3); h.tail([k, k + [-.001, -.014, 0], k + [0, -.030, 0]], .0085, .0080, prof=((0, .5), (.6, 1), (1, .8)), n=5, m=7, c=TRIM, to='gear', lk=False, rad=.1, sway=.3)
    # flour, where the back of a hand has wiped a cheek: a thin dust, and in the middle of it a thicker one
    for pts, w in (([(33, .0560), (38, .0520), (44, .0495), (49, .0480)], .0074), ([(39, .0400), (44, .0375), (48, .0365)], .0044)): patch(h, pts, w, n=22, m=6, c=DUST, rag=.42); patch(h, pts, w * .50, n=16, m=4, c=FLOUR, rag=.42, up=.0004)
def twisted(h, C_, r, col=STRAW, closed=True, spacing=.022, m=7, stroke=.20, to='gear', sway=0.):
    """A rope along C_: the net runs slanting round it, so that every stroke between two strands is one clean dark band (as `laid` in outfits.py)."""
    C_ = np.array(C_, float); n = len(C_); nx = np.roll(C_, -1, 0) if closed else np.concatenate([C_[1:], C_[-1:]]); T = nx - (np.roll(C_, 1, 0) if closed else np.concatenate([C_[:1], C_[:-1]])); T = unit(T); D = C_ - np.array([0, .100, -.014]); D = unit(D - T * (D * T).sum(1)[:, None]); X_ = np.cross(T, D); L = np.linalg.norm(nx - C_, axis=1).sum(); K = max(3, int(L / spacing)); tw = 2
    rows = [q + e for q in range(K) for e in (0, stroke)]; R = len(rows); top = n if closed else n - 1; at = lambda A, u: A[int(u) % n] * (1 - u % 1) + A[(int(u) + 1) % n] * (u % 1) if closed else np.array([np.interp(np.clip(u, 0, n - 1), np.arange(n), A[:, k]) for k in range(3)])
    P = np.array([(lambda u, a: at(C_, u) + (at(D, u) * np.cos(a) + at(X_, u) * np.sin(a)) * r)((q + tw * j / m) / K * top, j / m * 2 * np.pi) for q in rows for j in range(m)]); id_ = lambda i, j: ((i + (2 * tw if j == m else 0)) % R) * m + j % m
    F = np.array([[id_(i, j), id_(i, j + 1), id_(i + 1, j + 1), id_(i + 1, j)] for i in range(R if closed else R - 1 - 2 * tw) for j in range(m)]); mid = np.array([at(C_, (q + tw * j / m) / K * top) for q in rows for j in range(m)]); F = F if (normals(P, F) * (P - mid)).sum() > 0 else F[:, ::-1]
    S = np.where(np.repeat(np.arange(R), m) % 2 == 0, .75, .0); h.add(P, F, col, N=unit(P - mid), to=to, K=0, S=S, L=.9, cen=np.array([0, .1, -.014]), sway=sway)
@who('stair.anka')
def anka(h):
    # she cuts it herself, with the knife that cuts rope: short tufts of any length, all lying forward, thin at the temples, and no two of them end on one line
    e, l = h.p.ey, h.p.low; carve(h, [(.0600, e + .024, .014, .018, -.0030, -.01), (.0470, l(.0420), .0125, .0170, -.0030, .0), (.0560, e - .0205, .013, .0080, .0020, .0), (.0370, e + .0150, .0170, .0050, .0026, .03), (.0220, l(.0420), .0050, .0100, -.0022, .03),
        (.0450, l(.0205), .0130, .0110, .0072, .0), (.0290, l(.0120), .0060, .0080, -.0034, .02), (.0560, l(.0060), .0200, .0060, -.0040, -.02)])
    fold(h, [(35.5, e - .0035), (39.5, e - .0080), (43, e - .0150), (44, e - .0215)], .0011); fold(h, [(38, e + .0010), (43, e - .0015), (47.5, e - .0070)], .0009)      # from the outer corner of the eye down: thirty years of looking up a river into the light
    fold(h, [(15.5, h.p.ny - .0010), (20.5, h.p.ny - .0075), (24.0, h.p.my + .0010), (24.5, h.p.my - .0085), (22.5, h.p.my - .0165)], .0015)      # one line from the nose round the mouth and down, over which the cheek begins to hang
    at = skull(h); R = h.R; g = np.array([0, -1., 0]); C = np.array([0, .1, -.014])
    h.cap([(0, .1730), (18, .1700), (32, .1610), (46, .1500), (56, .1370), (62, .1200), (67, .1090), (74, .1070), (82, .1120), (90, .1180), (100, .1180), (114, .1110), (122, .0900), (131, .0700), (146, .0570), (163, .0520), (180, .0490)], th=.0030, K=(180, .190), nphi=66, nth=8, c=STUB)      # at the temples only what is left there
    h.cap([(0, .1750), (16, .1735), (30, .1700), (44, .1730), (58, .1640), (72, .1420), (86, .1300), (100, .1270), (114, .1180), (124, .0960), (134, .0760), (148, .0640), (164, .0580), (180, .0550)], th=lambda d: .0105 + .0028 * float(np.sin(d[0] * 13 + d[2] * 9)) + .0020 * float(np.sin(d[2] * 21 - d[0] * 6)), K=(180, .186), nphi=60, nth=9, soft_=.5)
    def cut(a, y, way, L, w, up=.0115, foot=.0070, th=.34, tip=.06):      # one tuft: from a place on the head (degrees round, degrees up) along `way` (degrees on the skin: 0 down, 90 to the front on her left)
        a, el = np.radians([a, y]); d = np.array([np.sin(a) * np.cos(el), np.sin(el), np.cos(a) * np.cos(el)]); dn = unit(g - d * (g @ d)); sd = np.cross(d, dn); w_ = np.radians(way); t = dn * np.cos(w_) + sd * np.sin(w_)
        h.tail([at(unit(d + t * L * k / .100), o) for k, o in ((0, foot - .004), (.35, up), (.72, up * .86), (1, up * .40))], w, w * th, prof=((0, .7), (.25, 1.), (.62, .74), (1, tip)), n=7, m=6, up=d, cen=C, rad=.62, L=.86)
    for a, y, way, L, w in ((-45, 50, 30, .036, .0100), (-31, 57, -16, .054, .0145), (-15, 58, 30, .045, .0120), (-2, 61, -20, .062, .0160), (12, 57, 14, .040, .0110), (24, 58, -28, .058, .0145), (39, 51, 6, .032, .0095)): cut(a, y, way, L, w)      # single ends over the brow, with skin between them, some short and some long, two of them crossed
    for a, y, way, L, w in ((-64, 70, 30, .046, .0170), (6, 80, 8, .050, .0180), (72, 68, -34, .044, .0165), (-160, 74, 6, .046, .0175), (150, 66, -12, .044, .0165)): cut(a, y, way, L, w, up=.0165, foot=.0110, tip=.45)      # what sticks up a little on the crown
    for sg in (1, -1):
        for a, y, way, L, w in ((66, 39, -46, .024, .0085), (80, 31, -34, .030, .0110), (97, 29, -22, .027, .0120), (114, 22, -8, .032, .0130), (131, 5, -10, .030, .0125), (150, -8, 6, .028, .0135), (171, -14, 10, .026, .0125)): cut(a * sg, y + float(R.uniform(-3, 3)), way * sg + float(R.uniform(-9, 9)), L * float(R.uniform(.85, 1.2)), w, up=.0105)
    # the wind up there split a lip once, to the teeth: a pale seam from the nose to the chin that crosses the mouth, and a dark notch where the lip never closed again
    for pts in ([(5.0, h.p.my + .0010), (7.6, h.p.my + .0080), (8.6, h.p.my + .0165)], [(4.4, h.p.my - .0030), (2.6, h.p.my - .0100), (3.4, h.p.my - .0185)]): patch(h, pts, .0034, n=12, m=5, c=DUST, up=.0002); patch(h, pts, .0013, n=12, m=3, c=FLOUR, up=.0004)
    patch(h, [(6.2, h.p.my + .0046), (5.4, h.p.my + .0006), (4.6, h.p.my - .0036)], .0019, n=9, m=4, c=SLINE, up=.0006)
@who('stair.veck')
def veck(h):
    # nut-brown and bare, and on the very top four white hairs, each with a mind of its own
    aged(h, 1.0, more=()); l = h.p.low; carve(h, [(.0, l(.0235), .0160, .0060, -.0022, .03), (.0400, l(.0300), .0120, .0140, -.0020, .0)], gain=1.2)      # the lips have gone in with the teeth
    for (a, y), w in zip(((20, .190), (-60, .192), (150, .191), (-150, .188)), (((.010, .022, .006), (.034, .032, .014), (.062, .018, .020)), ((-.006, .026, .004), (-.012, .050, .008), (.004, .070, .014)), ((.008, .030, -.008), (.026, .054, -.018), (.056, .058, -.030)), ((-.012, .018, -.012), (-.036, .024, -.028), (-.058, .004, -.040)))): q = np.array(h.at(a, y, -.001)); h.tail([q, *[q + np.array(k) for k in w]], .0015, .0015, prof=((0, 1), (.6, .9), (1, .35)), n=9, m=4, rad=.1, L=.45)
    two(h, [(104, .092, .002), (112, .088, .012), (118, .076, .020)], [.006, .0085, .0006], th=.005, wild=1., n=7, m=5)
@who('stair.rin')
def rin(h):
    # one bell of hair, cut along a board: straight above the brows, straight below the ears. Round it a rope end, against the wind that blows it into her eyes
    h.cap(line(h, mid=.152, high=.156, temple=.144, burn=.100, low=.050), th=.0115, K=(180, .1900), soft_=.3, nphi=60, nth=8)
    out = lambda a, t: float(np.interp(t, [0, .25, .5, .8, 1], [.006, .0165, .0190, .0270, .0340])) + .004 * t * float(np.exp(-((abs((a + 180) % 360 - 180) - 95) / 30) ** 2))
    h.sheet([64, 112, 158, 206, 250, 296], lambda a: .186, lambda a, i: (.0300, .0265, .0290, .0255, .0310)[i], out, notch=.006, hang=.080, tuck=.02, th=.010, n=11, step=9., groove=.0024, sway=.22)
    h.sheet([-66, -24, 20, 66], lambda a: .189, lambda a, i: (.1130, .1165, .1140)[i] + h.dy + .0000 * a, [(0, .006), (.3, .017), (.7, .0205), (1, .0135)], notch=.004, th=.0075, n=9, step=6., groove=.0022)
    y = lambda a: .1520 - .004 * np.cos(np.radians(a)) + .005 * np.sin(np.radians(a)); C_ = [h.at(a, y(a), .0212 - .0026 * float(abs(a - 180) < 115)) for a in np.arange(0, 360, 7.5)]; twisted(h, C_, .0074)
    k = np.array(h.at(58, y(58), .0270)); h.ball(k, (.0110, .0100, .0110), STRAW, m=9, n=6)
    for w in ([(0, 0, 0), (.010, .012, .006), (.013, .024, .003)], [(0, 0, 0), (.011, -.004, .008), (.016, -.024, .006)]): h.tail([k + np.array(q) for q in w], .0058, .0058, prof=((0, .9), (.75, 1), (1, 1.25)), n=6, m=7, c=STRAW, to='gear', lk=False, rad=.1)
