"""The lantern crab: a hermit crab that carries a tall old sea shell, worn so thin that the light inside comes through the whorls, and out at every hole."""
from kit import *
ST = {'s1': (A3([.062, .285, .200]), A3([.085, .395, .262])), 's2': (A3([-.054, .285, .205]), A3([-.090, .372, .275]))}            # the two eye stalks: foot and bead
U = unit(A3([-.36, .62, -.70])); D_ = A3([0, -.10, 1]); E2 = -unit(D_ - (D_ @ U) * U); E1 = np.cross(E2, U); Q0 = .715; C0 = A3([.022, .318, -.112]) - E1 * .098; TURNS = 4.35          # the tower points back and to one side
DOOR = A3([.005, .292, .010]); DF = unit(A3([.02, -.30, 1])); DR = .134          # its mouth: the last of the winding tube bends round to the front and closes round the crab's loins
def coil(t):
    """The middle of the winding tube t turns up from the mouth, how thick it is there, and how far along the tower."""
    k = Q0 ** t; a = t * 2 * np.pi; return C0 + U * .60 * (1 - k) + (E1 * math.cos(a) + E2 * math.sin(a)) * .098 * k, .121 * k
LEGS = dict(a1=((.115, .205, .150), (.300, .318, .262), (.418, .006, .392)), d1=((.130, .200, .055), (.345, .335, .075), (.505, .006, .110)), a2=((-.110, .205, .155), (-.262, .300, .292), (-.352, .006, .430)), d2=((-.128, .200, .060), (-.330, .318, .100), (-.470, .006, .165)))      # hip, knee, tip: no two alike
def make():
    S = Sculpt('base', soft=.020, k=.035); S.ell((.004, .238, .110), (.118, .070, .135), n=2.3).ell((.004, .255, .175), (.096, .056, .060), k=.03).tube([(0, .240, .03), (.004, .275, -.050), (.012, .318, -.130)], [(.106, .080), (.098, .084), (.070, .065)], k=.04, col='soft')
    for n, (f, e) in ST.items(): S.set(k=.008).tube([tuple(f), tuple((f + e) / 2 + A3([.004, .004, .006])), tuple(e - unit(e - f) * .012)], [.0135, .0105, .0165], j=n, col='base').ell(tuple(e), (.0205, .0225, .0205), j=n, col='bead', k=.002)
    # the great claw, held like a door in front of the shell
    S.set(col='base', k=.016).tube([(.100, .215, .165), (.175, .175, .235), (.205, .205, .315)], [.036, .046, .042], j='w1').ell((.176, .216, .405), (.082, .066, .108), rot=(6, -20, 16), j='w1', k=.024)
    S.tube([(.150, .196, .475), (.108, .182, .560), (.040, .200, .622)], [(.052, .042), (.040, .034), (.007, .007)], j='w1', col='tip', k=.020).tube([(.108, .256, .450), (.062, .262, .535), (.022, .232, .596)], [(.037, .036), (.030, .028), (.006, .006)], j='w1b', col='tip', k=.010)
    for x, y, z, r in ((.200, .278, .372, .020), (.150, .284, .420, .018), (.235, .262, .430, .017), (.178, .270, .470, .015), (.222, .246, .345, .014)): S.ell((x, y, z), r, j='w1', col='knob', k=.010)
    for q in (.30, .55, .78): S.ell((.150 - q * .095, .222, .478 + q * .125), (.012, .012, .013), j='w1', col='tip', k=.010)
    # the small one, for picking things up
    S.set(col='base', k=.012).tube([(-.095, .205, .165), (-.150, .150, .220), (-.158, .128, .290)], [.024, .028, .024], j='w2').ell((-.142, .126, .340), (.030, .026, .054), rot=(8, 16, 0), j='w2', k=.014).tube([(-.146, .116, .380), (-.130, .102, .425), (-.104, .096, .456)], [.016, .012, .003], j='w2', col='tip', k=.008).tube([(-.122, .136, .374), (-.106, .122, .420), (-.092, .104, .450)], [.013, .010, .003], j='w2b', col='tip', k=.004)
    for n, (h, k, f) in LEGS.items():
        h, k, f = A3(h), A3(k), A3(f); m = k + (f - k) * .46 + [0, .030, 0] + unit((f - k) * [1, 0, 1]) * .020; S.set(col='base', k=.010).tube([h, h + (k - h) * .5 + [0, .012, 0], k], [(.027, .032), (.026, .034), (.020, .024)], j=n).tube([k, m], [(.021, .025), (.0165, .020)], j=n + 'l').tube([m, m + (f - m) * .55 + [0, .010, 0], f], [(.0165, .019), (.012, .013), (.0025, .0025)], j=n + 'l', col='tip', k=.006).ell(k, .0235, j=n, k=.006)
    p = S.part(.0062, 4300, e=.012, res=.040, whole=True, dens=lambda P: .45 * sstep(.30, .33, P[:, 1]) * sstep(.15, .18, P[:, 2]) + .35 * sstep(.36, .42, P[:, 2]))
    on = ['base']; p.cut(lambda P, N: np.maximum(P[:, 1] - (.202 + .016 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 7)), np.hypot(P[:, 0], P[:, 2] - .11) - .15), 'soft', on)
    def bands(P, N):
        o = np.full(len(P), 9.)
        for h, k, f in LEGS.values(): h, k, f = A3(h), A3(k), A3(f); e = k - h; t = ((P - h) @ e) / (e @ e); d = np.linalg.norm(P - h - np.clip(t, 0, 1)[:, None] * e, axis=1); o = np.minimum(o, np.maximum(np.abs(t - .60) - .13, (d - .055) * 5)); e = f - k; t = ((P - k) @ e) / (e @ e); d = np.linalg.norm(P - k - np.clip(t, 0, 1)[:, None] * e, axis=1); o = np.minimum(o, np.maximum(np.abs(t - .22) - .07, (d - .055) * 5))
        return o
    p.cut(bands, 'dark', on); p.cut(dots(S, [(.030, .310, .150, .013), (-.040, .306, .120, .016), (.055, .300, .095, .011), (-.012, .312, .188, .009), (.205, .250, .300, .010)]), 'knob', on, res=.012); p.cut(lambda P, N: np.maximum(np.maximum(.150 - P[:, 1] * 1., P[:, 1] - .206), np.maximum(.330 - P[:, 2], .06 - P[:, 0])), 'soft', ['base'])
    # the shell: one tube wound up into a tower, lying on its side, its mouth to the front
    T = Sculpt('shell', k=.010); t = np.linspace(0, TURNS, 72); K = [coil(x) for x in t]; pts = [tuple(DOOR), tuple(DOOR - DF * .035), tuple(DOOR * .5 + (coil(0)[0] - DF * .006) * .5 + A3([0, .012, 0]))] + [tuple(a) for a, _ in K]; r = [DR, .125, .121] + [b for _, b in K]; T.tube(pts, [(q, q * .94) for q in r], side=tuple(U), sub=1); CL = np.array([coil(x)[0] for x in np.linspace(0, TURNS, 400)]); TL = np.linspace(0, TURNS, 400)
    def where(P):
        """For points of the shell: how many turns up they are, how far across the whorl (-1 at the lower seam, 1 at the upper), and round the axis."""
        o = np.empty(len(P)); 
        for a in range(0, len(P), 4000): o[a:a + 4000] = ((P[a:a + 4000, None] - CL[None]) ** 2).sum(2).argmin(1)
        i = o.astype(int); rr = .121 * Q0 ** TL[i]; return TL[i], ((P - CL[i]) @ U) / rr, rr
    T0 = Sculpt('shell', k=.010); T0.P = list(T.P); out = lambda t, v: unit((E1 * math.cos(t * 2 * np.pi) + E2 * math.sin(t * 2 * np.pi)) * math.sqrt(1 - v * v) + U * v)
    for i in range(24): tt = .16 + i / 7.6; c, rr = coil(tt); o = out(tt, .52); T.ell(tuple(c + o * rr * .93), (rr * .23, rr * .23, rr * .27), k=rr * .20)          # a row of blunt knobs round each turn
    for v, d in ((-.42, .0050), (.10, .0040)): T.groove([tuple(coil(x)[0] + out(x, v) * coil(x)[1]) for x in np.linspace(-.02, 3.4, 60)], .0085, d, sub=1)          # two old growth lines
    m0, mr, fw = DOOR, DR, DF; T.ell(tuple(m0 + fw * .040), (mr * .86, mr * .86, mr * .86), op='s', k=.012, col='bed')
    top, tr = coil(TURNS); T.ell(tuple(top + U * .020 + E1 * .010), (.036, .030, .036), op='s', k=.004); lipd = unit(A3([.75, .60, 0])); T.ell(tuple(m0 + lipd * mr * 1.02 + fw * .030), .036, op='s', k=.006)
    HOLES = []
    for tt, v, s, w in ((.36, .15, .040, .9), (.64, .55, .030, 1.4), (.88, -.1, .036, 1.), (1.28, .2, .034, 1.2), (1.62, .35, .027, .8), (1.93, .05, .024, 1.3), (2.30, .3, .021, 1.), (2.72, .1, .017, 1.), (3.25, .2, .013, 1.)):
        c, rr = coil(tt); a = tt * 2 * np.pi; o = unit((E1 * math.cos(a) + E2 * math.sin(a)) * math.sqrt(max(0, 1 - v * v)) + U * v); tg = unit(np.cross(U, o)); q = c + o * rr * 1.03; M = np.stack([tg, np.cross(o, tg), o]); HOLES.append((q, o, s, w)); T._add([Ell(q, (s * w, s / math.sqrt(w), s * .62), M=M), Ell(q + tg * s * w * .75 + np.cross(o, tg) * s * .35, (s * .55, s * .42, s * .5), M=M)], op='s', k=.004)
    q = T.part(.0072, 3300, e=.012, res=.034, whole=True); q.N = None
    def hole(P, N):
        o = np.full(len(P), 9.)
        for c, d, s, w in HOLES: k = P - c; o = np.minimum(o, np.where(np.linalg.norm(k, axis=1) < s * 1.9, T0.field(P) + .0075 + .0 * s, 9.))
        return np.minimum(o, np.where(np.linalg.norm(P - top, axis=1) < .05, T0.field(P) + .006, 9.))
    q.cut(hole, 'glow'); q.cut(lambda P, N: np.where((np.linalg.norm(P - m0 - fw * .04, axis=1) < mr * 1.1) & ((P - m0) @ fw > -.03), T0.field(P) + .010, 9.), 'bed', ['shell'], res=.02)
    def thin(P, N): tt, v, rr = where(P); return np.maximum.reduce([np.abs(v - .02 + .16 * np.sin(tt * 9.7) + .08 * np.sin(tt * 23)) - (.34 + .20 * np.sin(tt * 5.3 + 1)), .10 - tt, tt * 0 - 1]) * rr
    q.cut(thin, 'thin', ['shell']); q.cut(lambda P, N: (lambda w: np.maximum(np.abs(w[1] + .90) - .13, .15 - w[0]) * w[2])(where(P)), 'seam', ['shell', 'thin'], res=.02); q.cut(lambda P, N: -(P - DOOR) @ DF - .030 - .008 * np.sin(np.arctan2(P[:, 0], P[:, 1] - .29) * 5), 'lip', ['shell', 'thin'])
    q.cut(lambda P, N: P[:, 1] - .110 - .014 * np.sin(np.arctan2(P[:, 0], P[:, 2] + .2) * 6), 'weed', ['shell', 'thin', 'seam', 'lip'])
    J = [('body', '', (0, .24, 0)), ('w1', 'body', (.100, .215, .165)), ('w1b', 'w1', (.118, .246, .430)), ('w2', 'body', (-.095, .205, .165)), ('w2b', 'w2', (-.126, .130, .365)), ('s1', 'body', tuple(ST['s1'][0])), ('s2', 'body', tuple(ST['s2'][0])), ('q1', 'body', (.028, .268, .232)), ('q2', 'body', (-.024, .268, .232))] + [x for n, (h, k, f) in LEGS.items() for x in ((n, 'body', h), (n + 'l', n, k))]
    D = {n: (n, p, w) for n, p, w in J}; no = lambda i: (f'_{i}', 'body', (0, .24, 0)); L = list(D.values()); bones = [L[0], L[1], L[2], no(3), L[3], no(5), no(6), no(7)] + L[4:]                       # places 3 and 6 stay empty (see `rig`)
    A = Animal('lanterncrab', bones, dict(base=0xb05a42, soft=0xe3b691, dark=0x7c3630, knob=0xe7a27c, tip=0xecd9b8, bead=0x231619, shell=0xa8967d, thin=0xc79a62, seam=0x7f6c5c, lip=0xd9cdb4, weed=0x7d7a5e, bed=0x55382c, glow=0xffb347, ink=0x2a1517, light=0xffffff), small=1, lit=dict(glow=2.2, thin=.75, bed=.5), feet={n: list(f) for n, (h, k, f) in LEGS.items()})
    A.add(p, q)
    for n, (f, e) in ST.items(): g = unit(A3([.45 * np.sign(e[0]), .5, .75])); A.add(decal(S, tuple(e + g * .021), g, (0, 1, 0), oval(.0050, .0058, 8), 'light', .0012, 1, mir=False, j=n), stroke(S, [tuple(e + A3([.0185 * math.cos(a), -.016, .0185 * math.sin(a)])) for a in np.linspace(-.6, 3.7, 7)], .0065, 'soft', lift=.0010, sub=2, ends=(.6, .6), mir=False, j=n))
    # feelers: two long whips and a short pair
    for n, x, L in (('q1', .028, .34), ('q2', -.024, .30)): s = math.copysign(1, x); A.add(sweep([(x, .262, .228), (x + s * .030, .300, .300), (x + s * .100, .352, .300 + L * .55), (x + s * .215, .340, .300 + L * .95)], [.0062, .0045, .0030, .0007], seg=5, sub=4, col='dark', j=n, line=.6, mir=False), sweep([(x * .5, .262, .232), (x * .7, .290, .285), (x * 1.1, .282, .330)], [.0045, .0036, .0010], seg=4, sub=2, col='knob', j='body', line=.6, mir=False))
    # bristles on the shins and the hand
    for n, (h, k, f) in LEGS.items():
        h, k, f = A3(h), A3(k), A3(f); o = unit((f - h) * [1, 0, 1])
        for i, u in enumerate((.16, .34, .52)): c = k + (f - k) * u + [0, .030 * math.sin(u * 3), 0] + o * .012; A.add(tuft(S, tuple(c), tuple(o * .8 + A3([0, .55, (.5, -.5, .3)[i]])), .040, .0060, 'dark', j=n + 'l', th=.5, rows=2, sink=.3, clear=0, mir=False, line=.6))
    A.save()
