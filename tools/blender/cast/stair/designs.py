"""Hair and what sits in it for the people of the great city, one function each, as in ../designs.py, and `carve`: what age does to the shape of a head before anything grows on it."""
from hair import *
from designs import who, two, line, pull, tuft, X
import straw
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
def flecks(h, L, c=SKIN, dark=.8):
    """Freckles: (degrees, height, half width in metres) of each, a flat dot on the skin. The shader has some of its own, too pale to be seen on a fair face."""
    P, F, N = [], [], []
    for a, y, r in L:
        c0 = h.at(a, y, .0006); o = unit(c0 - np.array([0, CY0 - .02, 0])); k = len(P); P.append(c0 + o * .0003); N.append(o)
        for t in np.arange(6) / 6 * 2 * np.pi: P.append(h.at(a + np.degrees(r * np.cos(t) / .085), y + r * .8 * np.sin(t), .0006)); N.append(o)
        for i in range(6): f = [k, k + 1 + i, k + 1 + (i + 1) % 6]; p = [P[j] for j in f]; F.append((f if np.dot(np.cross(p[1] - p[0], p[2] - p[0]), o) > 0 else f[::-1]) + [-1])
    n = len(P); W = np.zeros((n, 30)); W[:, 2] = 1; N = np.array(N); h.parts.append(dict(P=np.array(P), F=np.array(F), C=np.full(len(F), c), W=W, N=N, U=N, L=np.zeros(n), K=np.full(n, 2), G=np.zeros((n, 4)), S=np.full(n, float(dark))))
def stubble(h, top, low=None, end=74, step=3):
    """What a razor has not seen for a week: another colour on jaw and lip with a clean edge, as a brush would set it down. top, low: heights by angle; without low it goes round under the jaw."""
    A = np.arange(-end, end + .1, step); lo = low or (lambda a: h.p.cy - .004 + .030 * float(np.clip((abs(a) - 30) / 44, 0, 1)) ** 1.4); T = np.linspace(0, 1, 10 if low is None else 4); G = np.array([[h.at(a, lerp(top(a), min(lo(a), top(a) - .0002), t), .0018 * float(np.clip(min(t, 1 - t) * 8 + .35, 0, 1))) for a in A] for t in T]); P, F = grid(G, False); o = np.array([0, CY0 - .05, 0]); F = F if (normals(P, F) * (P - o)).sum() > 0 else F[:, ::-1]; N = unit(normals(P, F) * .8 + unit(P - o) * .2); k = len(P)
    h.parts.append(dict(P=P, F=np.array(F), C=np.full(len(F), STUB), W=h.jaww(P), N=N, U=N, L=np.zeros(k), K=np.full(k, 2), G=np.zeros((k, 4)), S=np.zeros(k)))
def fold(h, pts, w=.0010, dark=.9):
    """One line of an older face on both sides, as the pen would set it: thick where it begins, running out to nothing. pts in degrees and heights on her left."""
    for sg in (1, -1): patch(h, [(sg * a, y) for a, y in pts], w * (1 if sg > 0 else .88), n=14, m=3, dark=dark)
def skull(h):
    """(direction, height above the skin) -> point: the head as seen from its middle, for hair that lies in any direction over the crown."""
    c = np.array([0, .100, -.014]); P = np.asarray(h.d['H']) - c; r = np.linalg.norm(P, axis=1); D = P / r[:, None]
    def at(d, off=0.): d = unit(np.array(d, float)); q = D @ d; i = np.argsort(-q)[:5]; w = np.maximum(q[i] - q[i[-1]] + 1e-5, 1e-6) ** 2; return c + d * ((r[i] * w).sum() / w.sum() + off)
    return at
def cutter(h):
    """Short hair cut with a knife or a pair of shears, one tuft at a time: (degrees round, degrees up, way on the skin: 0 down, 90 to the front on her left, length, half width)."""
    at = skull(h); g = np.array([0, -1., 0]); C = np.array([0, .1, -.014])
    def cut(a, y, way, L, w, up=.0115, foot=.0070, th=.34, tip=.06, curl=0., c=HAIR):
        a, el = np.radians([a, y]); d = np.array([np.sin(a) * np.cos(el), np.sin(el), np.cos(a) * np.cos(el)]); dn = unit(g - d * (g @ d)); sd = np.cross(d, dn); w_ = np.radians(way); t = dn * np.cos(w_) + sd * np.sin(w_)
        h.tail([at(unit(d + t * L * k / .100), o) for k, o in ((0, foot - .004), (.35, up), (.72, up * .86 + curl * .5), (1, up * .40 + curl))], w, w * th, prof=((0, .7), (.25, 1.), (.62, .74), (1, tip)), n=7, m=6, up=d, cen=C, rad=.62, L=.86, c=c)
    return cut
def felt(h, rows, tilt=(0., 0.), c=HAT, n=44, dark=(), wave=.0, K=0):
    """Something soft on a head, as rings from the rim up: (height, half width, how far forward, how far back, moved to the back). tilt: forward and to her left, in radians; dark: which rings lie in shade."""
    A = np.arange(n) / n * 2 * np.pi; G = np.array([[[np.sin(a) * rx * (1 + wave * np.sin(a * 5 + i)), y, -.014 - dz + np.cos(a) * (rf if np.cos(a) > 0 else rb) * (1 + wave * np.cos(a * 4 + i * 2))] for a in A] for i, (y, rx, rf, rb, dz) in enumerate(rows)]); o = np.array([0, rows[0][0], -.014]); P = G.reshape(-1, 3) - o; (cf, sf), (cs, ss) = [(np.cos(t), np.sin(t)) for t in tilt]
    P = np.stack([P[:, 0], P[:, 1] * cf - P[:, 2] * sf, P[:, 1] * sf + P[:, 2] * cf], 1); P = np.stack([P[:, 0] * cs + P[:, 1] * ss, P[:, 1] * cs - P[:, 0] * ss, P[:, 2]], 1) + o; m = len(rows); F = np.array([[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(m - 1) for j in range(n)]); mid = o + [0, .028, 0]
    F = F if (normals(P, F) * (P - mid)).sum() > 0 else F[:, ::-1]; S = np.zeros(len(P))
    for i in dark: S[i * n:(i + 1) * n] = .8
    h.add(P, F, c, to='gear', K=K, S=S, L=.9, rad=.25, cen=mid); return lambda a, i: P[i * n + int(round(a / 360 * n)) % n]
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
    R = h.R; cut = cutter(h)
    h.cap([(0, .1730), (18, .1700), (32, .1610), (46, .1500), (56, .1370), (62, .1200), (67, .1090), (74, .1070), (82, .1120), (90, .1180), (100, .1180), (114, .1110), (122, .0900), (131, .0700), (146, .0570), (163, .0520), (180, .0490)], th=.0030, K=(180, .190), nphi=66, nth=8, c=STUB)      # at the temples only what is left there
    h.cap([(0, .1750), (16, .1735), (30, .1700), (44, .1730), (58, .1640), (72, .1420), (86, .1300), (100, .1270), (114, .1180), (124, .0960), (134, .0760), (148, .0640), (164, .0580), (180, .0550)], th=lambda d: .0105 + .0028 * float(np.sin(d[0] * 13 + d[2] * 9)) + .0020 * float(np.sin(d[2] * 21 - d[0] * 6)), K=(180, .186), nphi=60, nth=9, soft_=.5)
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
@who('stair.kip')
def kip(h):
    # swept over from the right in one gust and never put back; what is too long for running goes into one plait on the left, through a ring of cork off a net
    h.cap([(0, .1640), (16, .1600), (34, .1560), (50, .1460), (60, .1270), (66, .1060), (71, .0900), (76, .0880), (83, .0980), (92, .1100), (104, .1110), (118, .1040), (128, .0820), (142, .0620), (160, .0520), (180, .0490)], th=.0110, K=(96, .150), nphi=72, nth=10, lineR=[(0, .1640), (14, .1700), (26, .1730), (40, .1640), (54, .1480), (62, .1270), (67, .1060), (72, .0900), (77, .0880), (84, .0980), (92, .1100), (104, .1110), (118, .1040), (128, .0820), (142, .0620), (160, .0520), (180, .0490)])
    h.slab([(-32, .1740, .006), (-14, .1780, .019), (8, .1690, .023), (28, .1500, .020), (44, .1290, .016)], [.012, .024, .024, .017, .001], th=.009, seat=.7); h.slab([(-30, .1780, .008), (0, .1880, .021), (26, .1780, .023), (48, .1560, .020), (62, .1300, .017), (70, .1050, .015)], [.014, .026, .029, .023, .014, .001], th=.010, seat=.7); h.slab([(-26, .1700, .005), (-22, .1560, .014), (-12, .1420, .013)], [.010, .013, .001], th=.007)
    h.slab([(-36, .1760, .007), (-52, .1620, .016), (-66, .1360, .015), (-73, .1080, .012), (-70, .0860, .010)], [.014, .021, .018, .010, .001], th=.009)
    for a, y, w in ((150, .180, .026), (176, .150, .026), (164, .100, .024), (-150, .178, .026), (-176, .090, .024), (-140, .110, .024)): h.lock([(a, y, .003), (lerp(a % 360, 104, .5), lerp(y, .108, .5) + .006, .013), (108, .100, .012)], [w * .6, w, w * .4], th=.008, n=9, m=5)
    b = np.array(h.at(104, .098, .016)); P = [b, b + [.012, -.006, .002], b + [.026, -.030, .006], b + [.030, -.066, .014], b + [.024, -.104, .026], b + [.018, -.140, .032]]; h.band(b + [.006, -.002, .0], [1, -.4, .1], .0125, .0050, TIE); p, k = h.plait(P, .0165, 7.0, taper=.72, sway=(.15, 1.)); e = p[-1]
    r = p[int(len(p) * .66)]; d = unit(p[int(len(p) * .66) + 2] - r); x = unit(np.cross(d, [0, 0, 1.])); y = np.cross(d, x); A = np.arange(18) / 18 * 2 * np.pi; prof = [(-.0125, .0125), (-.0125, .0205), (-.0095, .0235), (.0095, .0235), (.0125, .0205), (.0125, .0125)]; G = np.array([[r + d * q + (x * np.cos(a) + y * np.sin(a)) * w for a in A] for q, w in prof]); Q, F = grid(G); F = F if (normals(Q, F) * (Q - r)).sum() > 0 else F[:, ::-1]; sw = np.full(len(Q), .78); h.add(Q, F, HAT, to='gear', K=0, sway=sw, L=.9, rad=.1, cen=r)
    for q, l in (((.006, -.030, .006), .0062), ((-.007, -.026, .002), .0055), ((.0, -.034, -.004), .0058)): h.tail([e + [0, .008, 0], e + np.array(q) * .5, e + np.array(q)], .0095, .0070, prof=((0, .8), (.4, 1), (1, .05)), n=6, m=6, sway0=1., sway=1., cen=e)
@who('stair.min')
def min_(h):
    # a bowl of hair cut round a bowl, ears free, and at the crown the one lick that water does not help against
    h.cap([(0, .1500), (24, .1500), (44, .1450), (58, .1340), (68, .1230), (78, .1200), (92, .1220), (106, .1160), (120, .0940), (134, .0760), (150, .0660), (166, .0620), (180, .0610)], th=.0100, K=(168, .188), soft_=.35, nphi=66, nth=9)
    h.sheet([-62, -22, 18, 62], lambda a: .189, lambda a, i: (.1300, .1330, .1290)[i] + h.dy, [(0, .006), (.3, .015), (.7, .0180), (1, .0120)], notch=.0045, th=.0070, n=9, step=6., groove=.0022)
    for sg in (1, -1): h.lock([(sg * 60, .166, .006), (sg * 68, .142, .013), (sg * 73, .118, .010), (sg * 72, .102, .006)], [.013, .017, .012, .001], th=.0070, n=9, m=6)
    C = np.array([0, .10, -.014]); at = skull(h)      # two locks that turn up where they ought to lie down
    for q, w in (([(-.05, .97, -.22, .004), (-.20, .96, -.36, .012), (-.36, .92, -.44, .030), (-.46, .92, -.42, .044)], .0170), ([(.02, .97, -.28, .004), (-.08, .92, -.46, .011), (-.18, .84, -.58, .025), (-.22, .80, -.66, .036)], .0140), ([(.10, .97, -.20, .004), (.22, .93, -.34, .010), (.34, .86, -.44, .019)], .0130)): h.tail([at(k[:3], k[3]) for k in q], w, w * .42, prof=((0, .75), (.35, 1), (.7, .62), (1, .05)), n=9, m=6, up=(-.3, .9, .2), cen=C, rad=.4)
    for pts, w in (([(-26, .0600), (-32, .0570), (-38, .0560), (-43, .0580)], .0078), ([(3, h.p.ny + .0060), (5, h.p.ny + .0040)], .0036), ([(48, .1290), (53, .1240)], .0050)): patch(h, pts, w, n=18, m=6, c=DUST, rag=.42); patch(h, pts, w * .5, n=14, m=4, c=FLOUR, rag=.42, up=.0004)
@who('stair.suri')
def suri(h):
    # a broad soft loaf of hair with a small one on top of it, a strip of sacking between them; everything has been slept in, and there is soot where a wrist went over a cheek
    e, l = h.p.ey, h.p.low; carve(h, [(.0340, e - .0170, .0120, .0036, .0010, .03)]); full = lambda a: (.0290, .0270)
    h.cap([(0, .1620), (18, .1610), (36, .1560), (50, .1450), (60, .1260), (67, .1040), (73, .0880), (80, .0860), (90, .0980), (100, .1040), (114, .1000), (124, .0760), (138, .0560), (156, .0460), (180, .0430)], th=lambda d: .0170 + .0110 * float(sstep(.35, .95, abs(d[0]))) * float(sstep(.75, .1, d[1])), K=(180, .196), soft_=.42, nphi=72, nth=11)
    for sg in (1, -1):
        h.lock([(sg * 54, .1560, .010), (sg * 68, .1330, .026), (sg * 80, .1010, .031), (sg * 84, .0690, .024), (sg * 78, .0480, .013)], [.017, .029, .030, .021, .003], th=.013, n=12, m=7); h.lock([(sg * 96, .1450, .014), (sg * 108, .1080, .029), (sg * 112, .0700, .027), (sg * 118, .0400, .017)], [.018, .030, .027, .004], th=.012, n=11, m=7); h.lock([(sg * 140, .1300, .012), (sg * 146, .0860, .025), (sg * 150, .0440, .020), (sg * 156, .0270, .010)], [.020, .030, .025, .004], th=.012, n=11, m=7)
    y = lambda a: .1640 + .0100 * np.cos(np.radians(a)); at = skull(h); q = np.arange(0, 360, 7.5); ring = lambda e, o: [at((np.sin(np.radians(a)) * np.cos(np.radians(e(a))), np.sin(np.radians(e(a))), np.cos(np.radians(a)) * np.cos(np.radians(e(a)))), o) for a in q]
    e0 = lambda a: 53 - 13 * float(np.sin(np.radians(a / 2))) ** 2; G = np.array([ring(lambda a: e0(a) + d, o) for d, o in ((-5.6, .0165), (-5.0, .0212), (.0, .0236), (5.0, .0222), (5.6, .0165))]); P, F = grid(G); F = F if (normals(P, F) * (P - [0, .1, -.014])).sum() > 0 else F[:, ::-1]; h.add(P, F, HAT, to='gear', K=0, L=.9, rad=.5, cen=np.array([0, .1, -.014]))
    for i, (a, n) in enumerate(((-34, 5), (4, 6), (42, 5), (88, 5), (136, 5), (-176, 5), (-128, 5), (-80, 5))): d = lambda e: np.array([np.sin(np.radians(a)) * np.cos(np.radians(e)), np.sin(np.radians(e)), np.cos(np.radians(a)) * np.cos(np.radians(e))]); h.tail([at(d(e0(a) + 2), .012), at(d(e0(a) + 14), .0285), at(d(74), .0290), at(d(86), .0220)], .0300, .0120, prof=((0, .8), (.4, 1), (1, .7)), n=8, m=7, up=d(66), cen=np.array([0, .1, -.014]), rad=.5)
    c = np.array([.003, .2270, -.030]); h.ball(c, (.0400, .0265, .0385), HAIR, m=16, n=9); h.coil(c + [0, .0010, 0], .0405, turns=1.25, w=.0170, ax=(.12, .95, .30), sq=.58)
    h.lock([(-20, .163, .004), (-26, .146, .013), (-22, .128, .012), (-14, .118, .006)], [.0060, .0062, .0040, .0005], th=.0050, n=9, m=5); h.tail([c + [.030, .010, .006], c + [.046, .022, .008], c + [.054, .016, .012]], .0060, .0042, prof=((0, .8), (.4, 1), (1, .05)), n=6, m=5, cen=c)
    for pts, w in (([(24, .0585), (31, .0625), (39, .0650), (47, .0640)], .0066), ([(33, .0560), (41, .0580)], .0038), ([(-33, .1360), (-38, .1330)], .0042)): patch(h, pts, w, n=20, m=6, c=SLINE, rag=.13)
@who('stair.teel')
def teel(h):
    # a cap as flat as a loaf that did not rise, grey hair cut short below it, and a moustache like a yard brush, under which nobody has yet seen a smile coming
    e, l = h.p.ey, h.p.low; carve(h, [(.0600, e + .024, .014, .018, -.0022, -.01), (.0460, l(.0400), .0120, .0160, -.0018, .0), (.0370, e + .0150, .0170, .0050, .0020, .03), (.0470, l(.0230), .0140, .0110, .0058, .0), (.0, l(-.0060), .0380, .0090, .0090, .0)]); fold(h, [(35.5, e - .0030), (39.5, e - .0075), (42.5, e - .0140)], .0010); fold(h, [(17, h.p.ny - .0010), (23, h.p.ny - .0075), (26.5, h.p.my + .0020), (27, h.p.my - .0070)], .0013)
    h.cap([(0, .1660), (30, .1640), (46, .1560), (56, .1420), (63, .1220), (68, .1020), (73, .0880), (79, .0880), (86, .1010), (94, .1110), (106, .1110), (118, .1030), (128, .0820), (142, .0650), (160, .0560), (180, .0530)], th=.0065, K=(180, .186), nphi=60, nth=8); cut = cutter(h)
    for sg in (1, -1):
        for a, y, way, L, w in ((66, 29, -14, .030, .0095), (74, 14, -8, .028, .0085), (100, 23, 14, .028, .0120), (118, 14, 10, .030, .0130), (138, -2, 8, .028, .0135), (162, -10, 4, .026, .0135)): cut(a * sg, y, way * sg, L, w, up=.0095)
    h.stache([(.0008, .0100, .006), (.0140, .0104, .0090), (.0270, .0030, .0085), (.0350, -.0100, .0075), (.0375, -.0215, .0070)], [.0072, .0118, .0104, .0070, .0014], flat=.62)
    felt(h, [(.1555, .0800, .0880, .0880, .0), (.1545, .0850, .0940, .0930, .0), (.1600, .0880, .0980, .0960, .0), (.1660, .0940, .1070, .1000, -.001), (.1760, .1000, .1130, .1040, .0), (.1860, .0970, .1060, .1020, .002), (.1950, .0820, .0860, .0880, .004), (.2010, .0520, .0520, .0600, .006), (.2030, .0180, .0180, .0220, .008), (.2032, .0010, .0010, .0010, .008)], tilt=(.10, -.05), dark=(0,), wave=.010)
    A = np.arange(-56, 57, 7.); G = np.array([[[np.sin(np.radians(a)) * (.0850 + o * .6), .1590 - dy - o * .22 - .10 * (.0940 * np.cos(np.radians(a))), -.014 + np.cos(np.radians(a)) * (.0940 + o)] for a in A] for o, dy in ((.0, -.0020), (.0125 , -.0010), (.0225, .0), (.0235, .0030), (.0125, .0045), (.0, .0060))]); k = np.clip((57 - np.abs(A)) / 16, 0, 1) ** .6; G[:, :, [0, 2]] = G[:1, :, [0, 2]] + (G[:, :, [0, 2]] - G[:1, :, [0, 2]]) * k[None, :, None]; P, F = grid(G, False); F = F if (normals(P, F) * (P - G[2:4].reshape(-1, 3).mean(0) + [0, 0, .02])).sum() > 0 else F[:, ::-1]; h.add(P, F, HATD, to='gear', K=0, L=.9, rad=.1, cen=np.array([0, .155, .04]))
@who('stair.harrit')
def harrit(h):
    # a woollen cap pulled down to the ears, its rim rolled once, its top fallen to one side and darned; under it brown hair nobody has asked about for weeks
    e, l = h.p.ey, h.p.low; carve(h, [(.0600, e + .024, .014, .018, -.0032, -.01), (.0440, l(.0440), .0125, .0180, -.0036, .0), (.0540, e - .0215, .013, .0085, .0018, .0), (.0225, l(.0420), .0050, .0100, -.0016, .03)]); fold(h, [(17, h.p.ny - .0010), (22, h.p.ny - .0080), (24, h.p.my + .0010)], .0013); fold(h, [(31, e - .0125), (26, e - .0165), (19.5, e - .0160)], .0009)
    stubble(h, lambda a: np.interp(abs(a), [0, 15, 21, 30, 46, 60, 72], [h.p.my - .0055, h.p.my - .0050, h.p.my + .0040, h.p.my + .0100, h.p.my + .0150, h.p.my + .0340, e - .0120])); stubble(h, lambda a: np.interp(abs(a), [0, 3, 8, 17], [h.p.ny - .0062, h.p.ny - .0050, h.p.ny - .0058, h.p.my + .0048]), lambda a: np.interp(abs(a), [0, 10, 17], [h.p.my + .0046, h.p.my + .0044, h.p.my + .0030]), 17)
    h.cap([(0, .1640), (30, .1620), (46, .1540), (56, .1400), (63, .1200), (68, .0980), (73, .0800), (79, .0780), (86, .0960), (94, .1080), (106, .1080), (118, .1000), (128, .0760), (142, .0560), (160, .0460), (180, .0430)], th=.0070, K=(180, .186), nphi=60, nth=8); cut = cutter(h)
    for a, y, way, L, w in ((-22, 38, 14, .034, .0095), (-10, 40, -18, .028, .0080), (64, 30, -10, .044, .0105), (-63, 31, 6, .038, .0100), (76, 12, -4, .032, .0090), (-75, 14, 8, .036, .0095), (98, 20, 8, .038, .0125), (-100, 20, -12, .036, .0125), (120, 10, 6, .040, .0135), (-122, 10, -4, .038, .0135), (142, -4, 10, .036, .0140), (-144, -4, -6, .040, .0140), (166, -10, -8, .034, .0140), (-168, -10, 8, .038, .0140)): cut(a, y, way, L, w, up=.0100)
    q = felt(h, [(.1440, .0800, .0890, .0900, .0), (.1420, .0850, .0950, .0960, .0), (.1500, .0885, .0985, .0990, .0), (.1620, .0880, .0980, .0985, .0), (.1665, .0835, .0925, .0935, .0), (.1700, .0815, .0900, .0920, .0), (.1860, .0800, .0850, .0930, .004), (.2020, .0720, .0700, .0880, .012), (.2150, .0520, .0460, .0650, .020), (.2200, .0260, .0220, .0330, .026), (.2205, .0010, .0010, .0010, .028)], tilt=(-.10, .13), dark=(0, 5), wave=.012)
    a0 = 52; P = np.array([q(a0 + dx, 6 + dy) * [1.012, 1.004, 1.012] for dy in (0, 1) for dx in (-16, 0, 16)]); h.add(*(lambda F: (P, F if (normals(P, F) * (P - [0, .17, -.014])).sum() > 0 else F[:, ::-1]))(np.array([[0, 1, 4, 3], [1, 2, 5, 4]])), TRIM, to='gear', K=0, L=.5, rad=.3, cen=np.array([0, .17, -.014]))
@who('stair.ilo')
def ilo(h):
    # both hands are always full, so what he has to carry besides, he wears: the winnowing tray, flat and round, split bamboo with a bound rim. Under it fair hair that has seen no shade otherwise
    h.cap([(0, .1660), (20, .1640), (38, .1600), (52, .1460), (61, .1260), (67, .1060), (72, .0920), (78, .0920), (86, .1040), (95, .1120), (106, .1120), (118, .1040), (128, .0820), (142, .0640), (160, .0560), (180, .0530)], th=.0085, K=(180, .186), nphi=60, nth=8); cut = cutter(h)
    for a, y, way, L, w in ((-40, 46, 20, .038, .0120), (-26, 48, -6, .048, .0140), (-10, 49, 24, .040, .0125), (4, 50, -4, .054, .0145), (18, 48, -20, .044, .0125), (32, 47, 10, .050, .0135), (46, 42, -8, .036, .0110)): cut(a, y, way, L, w, up=.0135, curl=.002)
    for sg in (1, -1):
        for a, y, way, L, w in ((62, 32, -10, .036, .0110), (72, 16, 4, .030, .0085), (98, 24, 12, .036, .0125), (118, 16, 14, .038, .0135), (138, 0, 10, .038, .0140), (162, -8, 6, .036, .0140)): cut(a * sg, y + float(h.R.uniform(-2, 2)), way * sg + float(h.R.uniform(-8, 8)), L, w, up=.0105, curl=.003)
    e = h.p.ey; flecks(h, [(sg * a + da, e - y, r) for sg, da in ((1, 0), (-1, 1.6)) for a, y, r in ((13, .0165, .0009), (18, .0205, .0011), (22, .0160, .0008), (26, .0215, .0010), (31, .0175, .0009), (21, .0265, .0008), (35, .0230, .0008), (15, .0235, .0007))] + [(-2.5, e - .0120, .0008), (3.5, e - .0150, .0009), (.5, e - .0195, .0007)])
    winnow(h, [.004, .1960, -.020], .262, (-.05, .10))
def winnow(h, c, R, tilt, n=64, K=17):
    """A winnowing tray: strips of split bamboo laid over two and under two, so that the plait runs in steps across it, a shallow edge turned up all round and a rim of two hoops bound with cane. It lies upside down on a head."""
    c = np.array(c, float); (cf, sf), (cs, ss) = [(np.cos(t), np.sin(t)) for t in tilt]; rot = lambda P: (lambda P: np.stack([P[:, 0] * cs + P[:, 1] * ss, P[:, 1] * cs - P[:, 0] * ss, P[:, 2]], 1) + c)(np.stack([P[:, 0], P[:, 1] * cf - P[:, 2] * sf, P[:, 1] * sf + P[:, 2] * cf], 1)); r0 = R * .93; dome = lambda x, z: .0120 - .030 * (np.hypot(x, z) / R) ** 2
    s = 2 * r0 / K; V, F, S, C = [], [], [], []      # the plait: one field to a crossing, cut round at the edge; which strip lies on top steps on by one from row to row
    for side in (1, -1):
        g = np.linspace(-r0, r0, K + 1); id_ = {}
        def pt(i, j):
            if (i, j) not in id_: x, z = g[i], g[j]; r = np.hypot(x, z); k = min(1, r0 / max(r, 1e-6)); id_[i, j] = len(V); V.append([x * k, dome(x * k, z * k) + .0016 * side, z * k])
            return id_[i, j]
        for i in range(K):
            for j in range(K):
                m = np.hypot((g[i] + g[i + 1]) / 2, (g[j] + g[j + 1]) / 2)
                if m > r0 * 1.02 and min(np.hypot(g[a], g[b]) for a in (i, i + 1) for b in (j, j + 1)) > r0 * .995: continue
                q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)]; F.append(q if side < 0 else q[::-1]); C.append(STRAW if (i + j) % 4 < 2 else HAT)
    P = rot(np.array(V)); F = np.array(F); N = normals(P, F); u = rot(np.array([[0, 1., 0]]))[0] - c; half = len(V) // 2; ok = (N[:half] @ u).mean() > 0; F = F if ok else F[:, ::-1]; N = np.where(np.arange(len(P))[:, None] < half, u, -u); h.add(P, F, np.array(C), N=np.array(N, float), to='gear', K=0, S=np.where(np.arange(len(P)) < half, 0., .55), L=.6, cen=c)
    A = np.arange(n) / n * 2 * np.pi
    for r, y, w, col in ((R * .955, -.0165, .0068, HAT), (R * .985, -.0225, .0085, STRAW)):
        L = np.stack([np.cos(A) * r, np.full(n, y), np.sin(A) * r], 1); G = np.array([[q + (np.array([q[0], 0, q[2]]) / r * np.cos(b) + np.array([0, 1., 0]) * np.sin(b)) * w for b in np.arange(6) / 6 * 2 * np.pi] for q in L]); G = np.concatenate([G, G[:1]]); G = np.concatenate([G, G[:, :1]], 1); P, F = grid(G, False); mid = np.repeat(np.concatenate([L, L[:1]]), 7, 0); F = F if (normals(P, F) * (P - mid)).sum() > 0 else F[:, ::-1]; N = unit(P - mid); Q = rot(P); fi = np.where(F >= 0, F, F[:, :1]).min(1) // 7; h.add(Q, F, np.where(fi % 8 < 1, HATD, col), N=rot(N) - c, to='gear', K=0, L=.9, cen=c)

def skewed(h, D):
    """A nose that was broken once and set by nobody: (height, half height, how far to his left) moves that part of the middle of the face sideways."""
    d = dict(h.d); P = np.array(d['H'], float); w = sstep(.055, .085, P[:, 2]) * Gs(P[:, 0], 0, .020) * (np.asarray(d['ear']) < .5)
    P[:, 0] += w * sum(m * Gs(P[:, 1], y, b) for y, b, m in D); d['H'] = P; h.__init__(h.p, d)
def quilt(h, at, cu, cv, inside, puff=.0045, thick=.0050, seam=.05, closed=False, c=HAT, edge=HATD, back=HATD, fine=(.32, .68)):
    """Padded cloth, stitched in squares: at(u, v) -> point, u round and v up, both 0 to 1; cu, cv how many squares; inside: a point (or a function of the points) on the side of the lining. Between two squares runs a narrow dark strip, the thread; a free edge is turned in."""
    U = np.array([(i + f) / cu for i in range(cu) for f in (seam, *fine, 1 - seam)]); V = np.array([(i + f) / cv for i in range(cv) for f in (seam, *fine, 1 - seam)]); V[0], V[-1] = 0, 1
    if not closed: U[0], U[-1] = 0, 1
    G = np.array([[at(u, v) for u in U] for v in V]); m, n = G.shape[:2]; P, F = grid(np.concatenate([G, G[:, :1]], 1) if closed else G, False); n_ = n + closed; mid = (lambda P: inside(P)) if callable(inside) else (lambda P: np.array(inside, float)); N = unit(normals(P, F)); s = 1 if (N * (P - mid(P))).sum() > 0 else -1
    if s < 0: F = F[:, ::-1]; N = -N
    if closed: r0 = np.arange(m) * n_; e = unit(N[r0] + N[r0 + n_ - 1]); N[r0] = N[r0 + n_ - 1] = e
    bump = lambda T, k: np.abs(np.sin(np.pi * np.clip(T, 0, 1) * k)) ** .7; B_ = np.outer(bump(V, cv), np.append(bump(U, cu), bump(U[:1], cu)) if closed else bump(U, cu)).reshape(-1); O = P + N * (puff * B_)[:, None]; I = P - N * thick
    ci = np.repeat(np.arange(m - 1), n_ - 1); cj = np.tile(np.arange(n_ - 1), m - 1); C = np.where((ci % 4 == 3) | (cj % 4 == 3), edge, c); rim = lambda L: [[a, b, b + len(P), a + len(P)] for a, b in zip(L, L[1:])]; R = rim(list(range(n_))) + rim([(m - 1) * n_ + j for j in range(n_)][::-1])
    if not closed: R += rim([i * n_ for i in range(m)][::-1]) + rim([i * n_ + n_ - 1 for i in range(m)])
    R = np.array(R); PP = np.concatenate([O, I]); R = R if (normals(PP, R)[R[:, 0]] * (PP[R[:, 0]] - PP.mean(0))).sum() > 0 else R[:, ::-1]; NN = np.concatenate([unit(normals(O, F) * .45 + N * .55), -N]); FF = np.concatenate([F, F[:, ::-1] + len(P), R]); CC = np.concatenate([C, np.full(len(F), back), np.full(len(R), edge)]); S = np.concatenate([np.zeros(len(P)), np.full(len(P), .55)]); h.add(PP, FF, CC, N=NN, to='gear', K=0, S=S, L=.75, rad=.2, cen=np.array([0, .12, -.014]))
@who('stair.gant')
def gant(h):
    # a cap stitched like a bed cover, its flaps so thick that one could sleep in them. The left one hangs. The right one is folded up and tied, because that is the ear that still works. Whatever hair there is, nobody has seen it
    e, l, n, m = h.p.ey, h.p.low, h.p.ny, h.p.my; skewed(h, [(n + .0270, .0100, .0034), (n + .0040, .0110, -.0026)])
    carve(h, [(.0440, l(.0440), .0120, .0170, -.0030, .0), (.0540, e - .0215, .013, .0085, .0014, .0), (.0600, e + .024, .014, .018, -.0024, -.01), (.0210, e - .0145, .0110, .0045, .0012, .04)])
    fold(h, [(17, n + .0010), (23, n - .0070), (26, m + .0020), (25.5, m - .0060)], .0016); fold(h, [(32, e - .0130), (25, e - .0185), (17, e - .0160)], .0013); fold(h, [(30, e - .0195), (24, e - .0235), (19, e - .0225)], .0009, .8); fold(h, [(35, e - .0060), (41, e - .0085)], .0009, .8); fold(h, [(35, e - .0100), (40, e - .0140)], .0008, .7); fold(h, [(40, n - .0060), (38, n - .0180), (34, n - .0270)], .0010, .6); patch(h, [(-6, n + .0250), (3.5, n + .0205), (8, n + .0160)], .0008, n=12, m=3, c=SLINE)
    stubble(h, lambda a: np.interp(abs(a), [0, 15, 22, 32, 48, 62, 72], [m - .0075, m - .0068, m + .0010, m + .0060, m + .0110, m + .0280, e - .0200]))
    c0 = np.array([0, .1, -.014]); sk = skull(h); P_ = np.asarray(h.d['H'])[np.asarray(h.d['ear']) < .5]; h_ = dict(h.d); keep = h_['H']; q = P_ - c0; r = np.linalg.norm(q, axis=1); D = q / r[:, None]
    def on(a, el, o): a, el = np.radians([a, el]); d = np.array([np.sin(a) * np.cos(el), np.sin(el), np.cos(a) * np.cos(el)]); w = np.exp((D @ d - 1) * 260); return c0 + d * ((r * w).sum() / w.sum() + o)
    low = lambda a: float(np.interp(abs((a + 180) % 360 - 180), [0, 30, 58, 78, 98, 122, 146, 180], [36, 34, 24, 17, 9, -8, -28, -34])); top_ = lambda v: .0170 + .0085 * np.sin(np.pi * min(v * 1.05, 1)) ** .8 - .0050 * v ** 4
    quilt(h, lambda u, v: on(360 * u, lerp(low(360 * u), 89.5, v ** .92), top_(v)), 9, 3, c0, closed=True, puff=.0050)
    G = np.array([[on(a, low(a) + de, o) for de, o in ((-3.5, .0060), (-5.0, .0130), (-3.0, .0215), (1.0, .0245), (3.8, .0215), (4.6, .0150))] for a in np.arange(0, 361, 8.)]); P, F = grid(G, False); mid = np.repeat(G.mean(1), 6, 0); F = F if (normals(P, F) * (P - mid)).sum() > 0 else F[:, ::-1]; h.add(P, F, HATD, to='gear', K=0, L=.9, rad=.2, cen=c0)
    def left(u, v): t = 1 - v; w = lerp(31, 21, t ** 1.4); a = 90 - w + 2 * w * u - 4 * t; y = lerp(.128, -.030, t); b = on(a, 2 - 8 * t, .0225 + .0030 * np.sin(np.pi * t)); k = 1 - .15 * sstep(.35, 1, t); return np.array([b[0] * k + .002, y + .016 * (abs(2 * u - 1) ** 2.4) * sstep(.55, 1, t), b[2] - .006 * t])
    quilt(h, left, 2, 4, lambda P: P * [0, 1, 0] + [0, 0, -.020], puff=.0050)
    def right(u, v): w = lerp(27, 17, v ** 1.6); a = -(96 - w + 2 * w * u); b = on(a, lerp(8, 50, v), .0285 + .010 * v); o = b - c0; o[1] = 0; o = unit(o); return b + o * (.004 + .016 * v ** 2) - np.array([0, .013 * abs(2 * u - 1) ** 2.4 * sstep(.5, 1, v), 0])
    quilt(h, right, 2, 3, c0 + [0, -.02, 0], puff=.0046)
    a, b = left(.5, 0) + [0, .004, .0], left(.5, 0) - [0, .040, -.004]; h.tail([a, (a + b) / 2 + [.003, 0, .003], b], .0030, .0026, prof=((0, 1.), (.5, .9), (.85, 1.), (1, 1.6)), n=6, m=5, c=TIE, L=.8)
    t = right(.5, .93); h.tail([t + [-.002, -.004, .0], t + [.004, .008, .002], *[on(-90 + 6 * q, 56 + q * 7, .0275 - .0016 * q) for q in range(5)]], .0026, .0020, prof=((0, 1.6), (.12, 1.), (.9, 1.), (1, 1.4)), n=14, m=5, c=TIE, L=.8); b = on(-60, 88, .0190); h.tail([b, b + [0, .0050, 0], b + [.0002, .0090, 0]], .0085, .0085, prof=((0, 1.), (.5, 1.), (1, .2)), n=5, m=8, c=TIE, L=.8)
@who('stair.imrae')
def imrae(h):
    # combed once in the morning, with water, to a knot as flat as a coin; only over the ears a strand has got away from him on each side, grey as a gull's wing, and lies back
    e, l, n, m = h.p.ey, h.p.low, h.p.ny, h.p.my; carve(h, [(.0600, e + .026, .014, .020, -.0034, -.01), (.0440, l(.046), .0125, .0185, -.0030, .0), (.0540, e - .0215, .013, .0085, .0016, .0), (.0185, e + .0060, .0070, .0075, -.0016, .03)])
    fold(h, [(17, n - .0010), (21, n - .0065), (22.5, n - .0110)], .0011); fold(h, [(31, e - .0125), (25, e - .0165), (18.5, e - .0155)], .0009); fold(h, [(36, e - .0010), (40, e - .0045)], .0007, .7); patch(h, [(-16, .1700), (0, .1716), (16, .1698)], .0006, n=12, m=3, dark=.7); patch(h, [(-10, .1782), (0, .1794), (11, .1780)], .0005, n=12, m=3, dark=.6)
    K = (180, .1720); h.cap([(0, .1890), (20, .1885), (34, .1850), (46, .1765), (55, .1630), (62, .1480), (68, .1320), (73, .1180), (79, .1010), (86, .1060), (94, .1120), (106, .1110), (118, .1030), (128, .0830), (142, .0620), (160, .0500), (180, .0460)], th=.0060, K=K, nphi=72, nth=10)
    for a, w in ((36, .020), (58, .020), (112, .022), (140, .022), (163, .020)): two(h, [(a, float(np.interp(a, [36, 58, 112, 140, 163], [.1835, .1540, .1060, .0660, .0500])), .0015), (lerp(a, 180, .5), lerp(.13, .1720, .8) if a < 90 else .1180, .0100), (174, .1680, .0135)], [w * .5, w, w * .5], wild=.2, th=.0075)
    c = h.at(180, .1720, .0120); o = unit(c - np.array([0, .110, -.014])); s1 = np.array([1., 0, 0]); s2 = np.cross(o, s1); R = .0215; T = np.linspace(0, 2 * np.pi * 1.9, 34); C_ = np.array([c + (s1 * np.cos(t) + s2 * np.sin(t)) * R * (1 - .30 * i / 33) + o * (.0015 + .0105 * i / 33) for i, t in enumerate(T)]); h.tail([*C_[::3], c + s1 * .0050 + s2 * .0020 + o * .0128], .0098, .0066, prof=((0, .3), (.1, 1.), (.8, .95), (1, .2)), n=34, m=7, up=o, cen=c - o * .02, rad=.5, L=.9)
    p0, p1 = c + o * .0050 - unit(s1 + s2 * .25) * .0370, c + o * .0050 + unit(s1 + s2 * .25) * .0370; h.tail([p0, (p0 + p1) / 2, p1], .0024, .0024, prof=((0, 1.), (.5, .9), (.92, 1.), (.97, 1.9), (1, 1.2)), n=9, m=6, c=TIE, L=.8)
    for sg, k in ((1, 1.), (-1, .92)):
        h.lock([(60 * sg, .1500, .0020), (74 * sg, .1470, .0095), (92 * sg, .1330, .0135), (108 * sg, .1080, .0150), (118 * sg, .0800, .0140 * k)], [.0040, .0085, .0095, .0072, .0008], th=.0060, c=GREY); h.lock([(66 * sg, .1330, .0015), (80 * sg, .1310, .0085), (97 * sg, .1170, .0125), (110 * sg, .0920, .0140), (117 * sg, .0660, .0135 * k)], [.0026, .0056, .0064, .0050, .0006], th=.0050, c=GREY)
def dandelion(h, hl, c, R, cuts, tw=-34., nr=20):
    """A ball of frizz as one drawn mass: a few deep cuts, all raked the same way as if somebody had just blown on it, run from the face over to a whorl at the back. hl: the hairline, (angle seen from the front, degrees round the head, height). c, R: middle and half axes of the ball, R[2] = (depth in front over the brow, beside the cheek, below, behind). cuts: (angle, how deep, how wide it opens)."""
    c = np.array(c, float); H = np.array(hl, float); n = len(cuts); U = []      # one turn round the ball: (angle, radius, which cut, how much of its depth, is it the wall)
    for i, (a, d, w) in enumerate(cuts):
        a1 = cuts[(i + 1) % n][0] + (360 if i == n - 1 else 0); U += [(a - 26 * d, 0., i, 1., 1), (a + w * .34, 0., i, .80, 0), (a + w * .74, -.012, i, .34, 0), (a + w, -.018, i, .0, 0)]
        for k in range(1, 7): u = k / 7; U.append((lerp(a + w, a1, u), .034 * np.sin(np.pi * u) - .018 * (1 - u) ** 2, i, 0., 0))
        U += [(a1 - 1.2, .012, i, 0., 0), (a1 + .4, -.012, (i + 1) % n, .0, 1), (a1 - 4, -.010, (i + 1) % n, .50, 1)]
    m = len(U); t = np.concatenate([[0, .02, .07], np.linspace(.14, 1, nr)]); G = np.zeros((len(t), m, 3)); sm = lambda x: x * x * (3 - 2 * x)
    for j, (a, r0, i, k, _) in enumerate(U):
        d = cuts[i][1]; f = (a + 90) % 360 - 90; g = abs(f - 90) if f > -90 else 180; g = min(g, 360 - g); sg = 1 if np.cos(np.radians(a)) >= 0 else -1; az, y = (np.interp(g, H[:, 0], H[:, q]) for q in (1, 2)); y += .0045 * np.sin(a * .105 + 1.) * (g < 95); up = np.sin(np.radians(a)); fz = lerp(R[2][1], R[2][0], up ** 1.) if up > 0 else lerp(R[2][1], R[2][2], (-up) ** 1.4); q0 = h.at(sg * az, y, -.0030); q1 = h.at(sg * az, y, .0075)
        x_, y_ = q1[0] - c[0], q1[1] - c[1]; p0 = np.arcsin(np.clip(np.hypot(x_ / R[0], y_ / R[1]), 0, .98)); p0 = p0 if q1[2] > c[2] else np.pi - p0; b0 = np.arctan2(y_, x_)
        for v, s in enumerate(t):
            if v == 0: G[v, j] = q0; continue
            psi = lerp(p0, np.pi, sm(s) * .35 + s * .65); e = np.degrees(psi) - 90; b = np.radians(a + tw * max(0, (e - 12) / 78) ** 1.5 * 1.3); dep = sstep(.03, .22, s) * sstep(1., .80, s) * lerp(1, .55, sstep(.55, .80, s)); r = 1 + (r0 - d * k) * dep; cz = np.cos(psi); q = c + np.array([R[0] * np.sin(psi) * np.cos(b) * r, R[1] * np.sin(psi) * np.sin(b) * r, (fz if cz > 0 else R[2][3]) * cz * (1 - (1 - r) * .6)]); w = sstep(.30, .0, s) ; G[v, j] = lerp(q, q1 + (q - q1) * sstep(-.02, .30, s), w)
    P, F = grid(np.concatenate([G, G[:, :1]], 1), False); m1 = m + 1; o = c + [0, 0, -.01]; N = normals(P, F); s = 1 if (N * (P - o)).sum() > 0 else -1; F = F if s > 0 else F[:, ::-1]; N = normals(P, F); r0 = np.arange(len(t)) * m1; e = unit(N[r0] + N[r0 + m]); N[r0] = N[r0 + m] = e; N[-m1:] = [0, 0, -1.]; cj = np.tile(np.arange(m), len(t) - 1); ri = np.repeat(np.arange(len(t) - 1), m); wall = np.array([U[j][4] and U[(j + 1) % m][4] or U[j][3] == 1. for j in range(m)]); C = np.where(wall[cj] & (ri > 4) & (ri < len(t) - 4), DARK, HAIR); L = np.array([1 - .75 * U[j % m][3] if j < m else 1 - .75 * U[0][3] for j in range(m1)]); h.add(P, F, C, N=unit(N * .55 + unit(P - o) * .45), L=np.tile(L, len(t)) * .85, cen=o, K=0); return lambda a, r, z=0.: c + np.array([np.cos(np.radians(a)) * R[0] * r, np.sin(np.radians(a)) * R[1] * r, z])
@who('stair.nesu')
def nesu(h):
    # a dandelion: one round mass of dark frizz with a few deep cuts in its edge, all blown the same way, and in it the soft pencil she rubs with. The pencil hangs on a joint she has no other use for (half a moustache), so the game can take it out of her hair: `rig.mL.scale`
    e, l, n, m = h.p.ey, h.p.low, h.p.ny, h.p.my; h.line = False
    on = dandelion(h, [(0, 0, .1640), (30, 24, .1625), (52, 42, .1560), (72, 56, .1420), (90, 65, .1240), (108, 72, .0960), (124, 82, .0640), (140, 104, .0360), (155, 132, .0200), (180, 180, .0140)], (0, e + .0640, -.0500), (.1860, .1800, (.1230, .0830, .0300, .1250)), [(-32, .09, 9), (30, .29, 15), (84, .17, 11), (137, .32, 16), (206, .11, 9)])
    for a, y, da, dy, w in ((-31, .1650, -10, -.0200, .0135), (-10, .1690, -11, -.0190, .0165), (13, .1690, -10, -.0225, .0165), (35, .1640, -8, -.0220, .0145)): h.lock([(a, y + .012, .0040), (a + da * .2, y, .0130), (a + da * .7, y + dy * .7, .0115), (a + da, y + dy, .0040)], [w * .8, w, w * .74, w * .10], th=.0085, n=9, m=7)
    h.parts[1:] = [{**q, 'K': np.zeros(len(q['P']))} for q in h.parts[1:]]
    a, b = on(56, .60, .012), on(50, 1.33, .030); d = unit(b - a); k = len(h.parts); h.tail([a, (a + b) / 2, b], .0068, .0068, prof=((0, 1.), (.5, 1.), (1, 1.)), n=5, m=6, c=STRAW, L=.9, rad=.1, cen=(a + b) / 2 - [0, 0, .02]); h.tail([b, b + d * .0070, b + d * .0180], .0068, .0068, prof=((0, 1.), (.4, .95), (1, .12)), n=5, m=6, c=INK, L=.9, rad=.1, cen=b - [0, 0, .02])
    for q in h.parts[k:]: q['W'][:] = 0; q['W'][:, J['mL']] = 1
    patch(h, [(-7, n + .0150), (0, n + .0185), (8, n + .0205), (15, n + .0250)], .0034, n=14, m=4, c=INK, rag=.30); patch(h, [(33, e - .0240), (41, e - .0190)], .0016, n=8, m=3, c=INK, rag=.2)
@who('stair.hask')
def hask(h):
    # cropped to a finger's breadth, because of the steam; grey where the ears begin. Nothing in this face is loud
    e, l, n, m = h.p.ey, h.p.low, h.p.ny, h.p.my; carve(h, [(.0600, e + .024, .014, .018, -.0026, -.01), (.0440, l(.0440), .0125, .0190, -.0032, .0), (.0540, e - .0215, .013, .0085, .0020, .0), (.0180, e + .0125, .0100, .0050, .0012, .03)])
    fold(h, [(17, n - .0010), (21.5, n - .0070), (23, n - .0110)], .0012); fold(h, [(32, e - .0125), (26, e - .0165), (19, e - .0160)], .0010); fold(h, [(13.5, e + .0150), (22, e + .0190), (31, e + .0175), (37, e + .0110)], .0009, .8); patch(h, [(-15, .1640), (1, .1655), (15, .1645)], .0006, n=12, m=3, dark=.6)
    h.cap([(0, .1760), (16, .1765), (28, .1800), (38, .1745), (45, .1600), (52, .1490), (60, .1440), (65, .1240), (70, .1010), (75, .0880), (80, .0900), (87, .1040), (95, .1100), (106, .1060), (118, .0920), (128, .0640), (142, .0420), (160, .0330), (180, .0310)], th=.0100, K=(180, .186), nphi=80, nth=10, rise=.35, paint=lambda q, a: GREY if 54 < abs(a) < 118 and q[1] < .150 - .0011 * abs(abs(a) - 72) - .010 * np.sin(a * .38) else HAIR); cut = cutter(h)
    for a, y, way, L, w in ((-30, 48, 78, .052, .0085), (-9, 53, 74, .056, .0095), (12, 52, 64, .046, .0085)): cut(a, y, way, L, w, up=.0100, th=.34)
    for a, y, way, L, w in ((122, 6, -6, .030, .0150), (-122, 6, 6, .030, .0150), (146, -8, -8, .030, .0155), (-144, -8, 8, .030, .0155), (170, -14, -4, .030, .0150), (-168, -14, 6, .028, .0150)): cut(a, y, way, L, w, up=.0095, th=.22)
def straw_hood(h, rows, door, layers, strokes=()):
    """A hood of straw that stands by itself round a head, open in front. rows from the foot up: (height, half width, how far forward, how far back); door: how far round it is open at a height (height, degrees to each side); layers, from the top down, as in straw.py: (upper edge, lower edge, tufts, how many rows of points between). A shell of its own carries them, of which one sees the inside. t runs from one side of the door round the back to the other."""
    q = np.array(rows, float); y = q[:, 0]; Y = np.concatenate([y[:1], np.linspace(y[0] + .012, y[-2], 14), y[-1:]]); R = np.stack([np.interp(Y, y, q[:, k]) for k in (1, 2, 3)], 1); d = np.array(door, float); z0 = -.014; n = 40; mid = np.array([0, .08, z0])
    for _ in range(2): R[1:-1] = (R[:-2] + 2 * R[1:-1] + R[2:]) / 4
    def at(a, Y_, off=0.):      # a in degrees from the front, + to her left
        r = np.array([np.interp(Y_, Y, R[:, k]) for k in range(3)]) + max(0, Y[0] - Y_) * .25; w = np.radians(a); c = np.cos(w); return np.array([np.sin(w) * (r[0] + off), Y_, z0 + c * ((r[1] if c > 0 else r[2]) + off)])
    a0 = lambda v: np.interp(v, d[:, 0], d[:, 1]); pos = lambda t, v, off: at(a0(v) + (360 - 2 * a0(v)) * t, v, off)
    G = np.array([[pos(j / (n - 1), v, -.008) for j in range(n)] for v in Y[1:]]); P, F = grid(G, False); F = F if (normals(P, F) * (P - mid)).sum() < 0 else F[:, ::-1]; N = normals(P, F); F = F[np.array([len({tuple(np.round(P[v], 5)) for v in f}) > 2 for f in F])]; h.add(P, F, HATD, N=N, to='gear', K=0, L=.35, cen=mid)
    over = None
    for i, (top, hem, T, m) in enumerate(layers):
        P, F, C, over = straw.row(pos, top, hem, T, .75, over=over, strokes=strokes, band=.0045, shade=.018, lift=(.0, .012), bulge=.010, mids=m, seed=i, uneven=.007); F = np.array(F); F = F if (normals(P, F) * (P - mid)).sum() > 0 else F[:, ::-1]; N = unit(normals(P, F) * .8 + unit(P - mid) * .2); C = np.array([str(c) if isinstance(c, str) else 'straw' for c in C]); ok = np.array([len({tuple(np.round(P[v], 5)) for v in f}) > 2 for f in F])
        for what, c, L in (('straw', HAT, .95), ('shade', HATD, .8), ('stroke', HATD, .9), ('line', HATD, .3)):
            f = F[ok & (C == what)]; f = f[np.linalg.norm(np.cross(P[f[:, 2]] - P[f[:, 0]], P[f[:, 3]] - P[f[:, 1]]), axis=1) > 2e-7]
            if len(f): u = np.unique(f); k = np.full(len(P), -1); k[u] = np.arange(len(u)); z = np.linalg.norm(normals(P[u], k[f]), axis=1) < .5; print(what, len(f), 'flat', int(z.sum())); h.add(P[u], k[f], c, N=N[u], to='gear', K=0, L=L, cen=mid)
    return at, a0
@who('stair.miryel')
def miryel(h):
    # a haystack with a door in it. The hood stands by itself, three rows of straw laid one over the other; its top is tied off with a green cord and has fallen over. Under it one fringe, cut straight across with garden shears, and no longer all brown. Forty years, most of them out of doors: the weight of the face has gone down to the jaw
    e, l, n, m = h.p.ey, h.p.low, h.p.ny, h.p.my; h.line = False; carve(h, [(.0540, l(.050) + .014, .018, .017, .0066, -.01), (.0400, l(.034) + .010, .014, .012, .0044, .0), (.0600, e - .030, .016, .014, .0026, .0), (.0500, e - .046, .012, .008, -.0016, .0), (.0, l(-.004), .030, .009, .0030, .0)])
    fold(h, [(18, n + .0005), (24, n - .0065), (28.5, m + .0025), (29.5, m - .0055)], .0014); fold(h, [(42.5, e - .0005), (48.5, e + .0030)], .0009, .85); fold(h, [(42.0, e - .0055), (48.0, e - .0085)], .0009, .85); fold(h, [(36, e - .0130), (29, e - .0175), (20, e - .0165)], .0009, .7)
    h.cap([(0, .1580), (24, .1560), (44, .1480), (58, .1300), (70, .1100), (84, .0980), (100, .1000), (120, .0700), (150, .0520), (180, .0500)], th=.0070, K=(180, .186), nphi=48, nth=6)
    w = [(-41, .1330), (-28, .1300), (-13, .1262), (4, .1240), (20, .1252), (34, .1290), (45, .1360)]
    for i, (a, y) in enumerate(w): h.lock([(a * .72, .1800, .0040), (a * .92, .1600, .0130), (a, y + .010, .0110), (a * 1.01, y, .0040)], [.0150, .0165, .0155, .0110], th=.0075, n=8, m=7)
    for a, y, w_ in ((-33, .1318, .0046), (-20, .1290, .0030), (12, .1254, .0050), (17, .1262, .0026), (39, .1318, .0052)): h.lock([(a * .74, .1800, .0060), (a * .93, .1600, .0152), (a, y + .010, .0134), (a * 1.01, y + .0012, .0060)], [w_ * .7, w_, w_ * .9, w_ * .45], th=.0062, n=7, m=5, c=GREY)
    top = e + .1440; T = straw.tufts; at, a0 = straw_hood(h, [(e - .152, .158, .138, .160), (e - .120, .150, .133, .156), (e - .070, .141, .127, .150), (e - .010, .133, .121, .145), (e + .035, .127, .118, .139), (e + .075, .113, .110, .126), (e + .105, .090, .092, .103), (e + .130, .054, .057, .066), (top, .012, .014, .016)],
        [(e - .200, 36), (e - .152, 38), (e - .120, 48), (e - .085, 58), (e - .030, 66), (e + .010, 66), (e + .040, 60), (e + .062, 46), (e + .076, 24), (e + .083, .0), (1., 0)], [(top, e + .030, T(9, 31, long=(.014, .032), wide=.030), 4), (e + .066, e - .058, T(8, 32, long=(.016, .036), wide=.034), 2), (e - .022, e - .140, T(9, 33, long=(.020, .046), wide=.034), 2)],
        [(.09, e + .12, e - .13, .0130), (.27, e + .11, e - .05, .0090), (.42, e + .12, e - .13, .0135), (.60, e + .11, e - .03, .0090), (.74, e + .12, e - .13, .0135), (.91, e + .10, e - .13, .0125)])
    ys = np.concatenate([np.linspace(e - .150, e + .076, 15)]); twisted(h, curve([at(-a0(v), v, .004) for v in ys] + [at(0, e + .0850, .004)] + [at(a0(v), v, .004) for v in ys[::-1]], 40), .0125, col=HAT, closed=False, spacing=.027, m=7, stroke=.22)
    c = np.array([0, top - .006, -.014]); a = np.arange(10) / 10 * 2 * np.pi; twisted(h, [c + [np.cos(q) * .0190, -.004, np.sin(q) * .0190] for q in a], .0050, col=TRIM, spacing=.014, m=5)
    for p, w_ in (([(0, -.010, 0), (.004, .020, .002), (.022, .038, .004), (.050, .030, .004)], .0190), ([(.004, .004, .006), (.016, .026, .014), (.040, .028, .022), (.062, .010, .026)], .0130), ([(-.004, .004, -.006), (.008, .028, -.012), (.030, .036, -.020), (.056, .020, -.028)], .0125)): h.tail([c + np.array(q) for q in p], w_, w_ * .85, prof=((0, .75), (.35, 1.), (.7, .8), (1, .05)), n=10, m=8, c=HAT, L=.95, rad=.2, to='gear', cen=c + [.02, .01, 0])
    patch(h, [(-30, e - .0190), (-18, e - .0185), (-7, e - .0165), (0, e - .0135), (7, e - .0165), (18, e - .0185), (30, e - .0195)], .0085, n=26, m=5, c=TIE, rag=.10)      # sunburnt, and that is all: over the bridge of the nose and the tops of the cheekbones (the colour of `sash`, which the body does not use)
