"""The moss tortoise: some of the smaller hills are asleep. The shell has worn into a shallow bowl where the rain stays: a pool with reeds, ferns and a few stones, and two small basins on the flanks that catch what runs over."""
from kit import *
EYE = A3([.121, .700, 1.300]); OUT = (.86, .10, .50); C0 = A3([0, .43, -.06]); R0 = A3([.93, .455, 1.09]); PC = A3([0, .93, -.10]); PR = A3([.565, .205, .665]); LEVEL = .838
B1, B2 = A3([.655, .660, .300]), A3([-.660, .640, -.520])                                 # the two small basins
def over(x, z): return .43 + .455 * (max(0, 1 - (abs(x) / .93) ** 2.5 - (abs(z + .06) / 1.09) ** 2.5)) ** (1 / 2.5)
CEN = A3([(x, over(x, z), z) for x, z in [(.78, .30), (.84, -.10), (.80, -.50), (.60, -.88), (.22, -1.08), (.60, .74), (.24, .98), (.60, .10), (.62, -.32), (.50, .52), (.45, -.72), (.0, .80), (.0, -.96)]])
def cells(x, y, z):
    """How far inside its own plate a point is: 0 on a seam."""
    x = np.abs(x); d = np.stack(np.broadcast_arrays(*[np.sqrt((x - c[0]) ** 2 + 1.4 * (y - c[1]) ** 2 + (z - c[2]) ** 2) for c in CEN])); d = np.partition(d, 1, axis=0); return d[1] - d[0]
def moss(x, y, z): a = np.arctan2(x, z + .06); return .690 + .050 * np.cos(a * 5 + .6) + .035 * np.cos(a * 8 + 2.2) + .020 * np.cos(a * 15) - y                 # below 0 under the moss
def pool(x, y, z): return np.sqrt((x / PR[0]) ** 2 + ((z - PC[2]) / PR[2]) ** 2)          # 1 at the edge of the bowl
def frond(H, p, d, L, w, col, alt, j, droop=.55, n=8):
    """One leaf of a fern: a spine that arches over, and leaflets in pairs that get smaller towards the tip."""
    p, d = A3(p), A3(d); u = unit(d * [1, 0, 1]); t = np.linspace(0, 1, n + 2); C = A3([p + (d * q + A3([0, -droop, 0]) * q ** 2.2) * L for q in t]); s = unit(np.cross([0, 1, 0], u)); T = unit(np.gradient(C, axis=0)); P, N, F, cc = [], [], [], []
    for i in range(1, n + 1):
        W = w * math.sin((1 - i / (n + 1)) * 2.35 + .25) ** .8
        for q in (1, -1):
            a = C[i]; b = a + s * q * W + T[i] * W * .45 - A3([0, W * .28, 0]); m = a + (b - a) * .45; k = T[i] * W * .22; nr = unit(np.cross(T[i], s)); nr = nr if nr[1] > 0 else -nr; up = unit(nr * .5 + A3([0, 1, 0]))
            for sg in (1, -1): o = len(P); e = nr * .003 * sg; P += [a + e, m + k + e, b + e, m - k + e]; N += [up * sg] * 4; f = [(o, o + 1, o + 2), (o, o + 2, o + 3)]; x = np.cross(P[o + 1] - P[o], P[o + 2] - P[o]) @ (nr * sg); F += f if x > 0 else [c[::-1] for c in f]; cc += [(alt if q * u[0] + .3 * q > 0 else col) if sg > 0 else col] * 2
    q = Part(np.array(P), np.array(F), None, line=.7); q.C[:] = cc; q.N = np.array(N); q.j = j; q.mir = False; return [sweep([tuple(c) for c in C[::3]], [.0075, .0025], seg=4, sub=2, col=col, j=j, mir=False, line=.5), q]
def make():
    H = Sculpt('plate', k=.06); H.ell(C0, R0, n=2.5).ell((0, .02, -.06), (1.3, .40, 1.5), op='s', k=.05); n = 40; A_ = np.linspace(0, 2 * np.pi, n + 1)
    H.tube([(.945 * math.sin(a), .455 + .018 * math.sin(a * 6), -.06 + 1.105 * math.cos(a)) for a in A_], [(.070, .052)] * (n + 1), side=(0, 1, 0), sub=1, k=.05, col='rim')
    lip = lambda a: .855 + .030 * math.sin(a * 3 + .5) + .018 * math.sin(a * 7 + 1) - .045 * math.exp(-((a - .55) / .28) ** 2); H.tube([(PR[0] * 1.10 * math.sin(a), lip(a), PC[2] + PR[2] * 1.10 * math.cos(a)) for a in A_], [(.085, .070)] * (n + 1), side=(1, 0, 0), sub=1, k=.07, col='plate')
    for b, r in ((B1, .190), (B2, .170)): o = unit(b * [1, 0, 1]); H.ell(b + o * .02 - [0, .035, 0], (r * 1.18, .105, r * 1.18), k=.06, col='plate')
    H.disp(lambda x, y, z: np.where((y > .50) & (y < .84), 1, 0) * (.026 * np.clip(cells(x, y, z) / .10, 0, 1) ** .7 - .016), (-1.1, .50, -1.3), (1.1, .84, 1.2)); H.disp(lambda x, y, z: .026 * sstep(.012, -.012, moss(x, y, z)), (-1.1, .60, -1.3), (1.1, 1.2, 1.2))
    H.ell(PC, PR, op='s', k=.05)
    for b, r in ((B1, .190), (B2, .170)): H.ell(b + [0, .060, 0], (r * .84, .100, r * .84), op='s', k=.025)
    H.ell((0, .500, 1.100), (.315, .150, .190), op='s', k=.05)                             # the mouth of the shell: a dark hollow round the neck, so that the pale head stands out from it when it faces you
    h = H.part(.0210, 1900, e=.03, res=.16, whole=True); h.cut(lambda P, N: moss(*P.T), 'moss', ['plate']); h.cut(lambda P, N: np.maximum(np.sqrt((P[:, 0] / .345) ** 2 + ((P[:, 1] - .500) / .185) ** 2) - 1, .80 - P[:, 2]) * .2, 'hollow', ['plate', 'rim']); bas = lambda P: np.minimum(np.linalg.norm((P - B1) * [1, .6, 1], axis=1) - .150, np.linalg.norm((P - B2) * [1, .6, 1], axis=1) - .135)
    h.cut(lambda P, N: np.minimum(np.maximum(pool(*P.T) - .93, P[:, 1] - .853), np.maximum(bas(P), .3 - N[:, 1])), 'bed', ['moss', 'plate'])
    h.cut(lambda P, N: moss(*P.T) + .070 + .02 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 11), 'moss3', ['moss']); h.cut(lambda P, N: np.maximum(cells(*P.T) - .024, .51 - P[:, 1]), 'seam', ['plate']); h.cut(lambda P, N: np.maximum(.125 - cells(*P.T), .53 - P[:, 1]), 'plate2', ['plate'])
    S = Sculpt('skin', soft=.05, k=.07); S.ell((0, .42, -.06), (.80, .21, .96), col='belly')
    S.set(j='neck').tube([(0, .45, .82), (0, .50, 1.00), (0, .595, 1.15)], [(.200, .185), (.158, .160), (.136, .140)], col='skin', k=.06).set(j='head', k=.05).ell((0, .668, 1.225), (.150, .116, .180)).tube([(0, .652, 1.32), (0, .634, 1.42), (0, .616, 1.480)], [(.120, .088), (.084, .070), (.040, .046)], k=.05).tube([(0, .580, 1.25), (0, .568, 1.36), (0, .574, 1.435)], [(.104, .050), (.072, .036), (.032, .020)], col='belly', k=.018)
    S.ell((0, .596, 1.492), (.026, .030, .016), k=.02, col='beak')                         # the hook of the beak
    S.ell(EYE - A3([.016, .003, .008]), (.036, .038, .042), rot=(0, 30, 0), k=.03, m=1).tube([(.092, .744, 1.345), (.118, .742, 1.300), (.126, .728, 1.235)], [.010, .014, .008], k=.03, m=1)
    S.set(col='skin', k=.07).tube([(.50, .45, .50), (.64, .32, .585), (.685, .18, .600), (.690, .065, .610)], [(.22, .23), (.200, .212), (.172, .180), (.186, .196)], j=['f1', 'f1l', 'f1p'], m=1).tube([(.50, .45, -.60), (.625, .32, -.585), (.660, .18, -.630), (.665, .065, -.640)], [(.22, .23), (.198, .212), (.170, .180), (.184, .194)], j=['b1', 'b1l', 'b1p'], m=1)
    for x, z, j in ((.690, .610, 'f1p'), (.665, -.640, 'b1p')): S.ell((x, .035, z), (.194, .035, .204), j=j, m=1, k=.03); [S.ell((x + .180 * math.sin(a), .042, z + .190 * math.cos(a)), (.043, .040, .047), col='nail', j=j, k=.006, m=1) for a in (-.70, -.23, .23, .70)]
    S.ell((.6, -.50, 0), (4, .50, 4), op='s', k=.02)
    S.set(col='skin').tube([(0, .42, -.98), (0, .36, -1.14), (0, .26, -1.27)], [(.115, .085), (.066, .052), (.006, .006)], j='ta')
    p = S.part(.0140, 1650, e=.022, res=.075, dens=lambda P: .95 * sstep(1.10, 1.20, P[:, 2]) + .3 * sstep(.12, .08, P[:, 1])); on = ['skin']
    # big overlapping scales down the front of the leg, small plates on the crown
    def scale(P, N):
        f = P[:, 2] > 0; a = np.arctan2(P[:, 0] - .665, np.where(f, P[:, 2] - .590, .610 - P[:, 2])); u = a / .62; v = (P[:, 1] - .085) / .078; r = np.floor(v); s = (u + .5 * (r % 2)) % 1 - .5; t = v - r; d = np.sqrt((s * .105) ** 2 + ((t - .62) * .078) ** 2) - .036 + .016 * (t < .3); return np.maximum.reduce([d, .10 - P[:, 1], P[:, 1] - .385, np.abs(a) - 1.75, .42 - P[:, 0], 2.0 * (np.abs(P[:, 2]) > .95) - 1])
    p.cut(scale, 'scale', on, res=.050); p.cut(dots(S, [(.0, .785, 1.27, .040), (.055, .775, 1.20, .034), (.0, .775, 1.165, .030), (.105, .735, 1.17, .026), (.050, .765, 1.345, .022), (.115, .655, 1.18, .022), (.13, .58, 1.04, .030), (.10, .62, 1.00, .026)]), 'scale', on, res=.040)
    p.cut(lambda P, N: np.maximum(np.maximum(P[:, 1] - (.612 - .16 * np.maximum(0, 1.31 - P[:, 2])), 1.10 - P[:, 2]), 0 * P[:, 0] - 1), 'belly', on); p.cut(lambda P, N: np.maximum(1.425 - P[:, 2] + .35 * np.abs(P[:, 1] - .62), P[:, 1] - .70), 'beak', ['skin', 'belly'])
    bones = rig(('body', '', (0, .47, 0)), ('neck', 'body', (0, .47, .84)), ('head', 'neck', (0, .605, 1.14)), ('k1', 'head', tuple(EYE - A3(OUT) * .020)), ('f1', 'body', (.50, .45, .50)), ('f1l', 'f1', (.665, .25, .595)), ('f1p', 'f1l', (.690, .075, .600)), ('b1', 'body', (.50, .45, -.63)), ('b1l', 'b1', (.640, .25, -.585)), ('b1p', 'b1l', (.665, .075, -.635)), ('ta', 'body', (0, .42, -1.00)), ('p1', 'body', (.30, LEVEL, -.52)))
    A = Animal('mosstortoise', bones, dict(skin=0xbcb286, scale=0x978d64, belly=0xf0e6c2, hollow=0x33291f, nail=0xc8ba92, beak=0x625641, plate=0x7f6c58, plate2=0x9c886c, rim=0x6a5747, seam=0x483b34, moss=0x5c7a40, moss3=0x7a954d, moss2=0x9cae62, bed=0x3d4a3c, deep=0x2f6068, water=0x4d8c8c, sky=0xb9dcd2, reed=0x8aa24c, reed2=0x64803e, spike=0x7c4a33, fern=0x4d7440, fern2=0x769a4b, stone=0x8b8d86, stone2=0xb0b1a6, ink=0x2a2118, light=0xffffff, iris=0x4a3222, iris2=0x33211a), sole=dict(f=[0, .610], b=[0, -.640]), big=dict(head=1.26))
    A.add(p, h, eye(S, EYE, OUT, .0270, ('iris', 'iris2'), ry=.0255, pupil='big', lid=.17, droop=-.10, lidj='k1', lidc='skin', lash=.17, rim=.14, glint=1.1))
    A.add(stroke(S, [(.0, .590, 1.505), (.036, .592, 1.470), (.078, .590, 1.390), (.112, .600, 1.310), (.134, .624, 1.245)], .0095, ends=(.8, .1), j='head'), decal(S, (.020, .650, 1.49), (.4, .4, 1), (0, 1, 0), oval(.0045, .0075, 8, tilt=20), 'ink', .002, 1, j='head'), stroke(S, [(.112, .668, 1.342), (.134, .660, 1.300), (.137, .668, 1.255)], .0055, j='head'))
    for z in (.96, 1.02, 1.08): A.add(stroke(S, [(.08, .66 - (1.1 - z) * .5, z + .02), (.130, .55 - (1.1 - z) * .3, z + .03), (.125, .47, z + .02)], .007, j='neck'))
    # still water, each pool a flat cut shape: dark in the middle, a band of sky, a paler edge
    def flat(P, F, cs): q = Part(P, F, None, line=.0); a_, b_, c_ = (q.P[q.F[:, i]] for i in range(3)); up = np.cross(b_ - a_, c_ - a_)[:, 1] < 0; q.F[up] = q.F[up][:, ::-1]; q.C[:] = cs; q.N = np.tile(A3([0, 1, 0]), (len(P), 1)); q.flat = True; q.j = 'body'; q.mir = False; return q
    def disc(c, rx, rz, y, big):
        k = 26 if big else 14; t = np.arange(k) / k * 2 * np.pi; e = lambda f, h: np.stack([c[0] + np.cos(t) * rx * f, np.full(k, y + h), c[2] + np.sin(t) * rz * f], 1); P = np.vstack([e(1, 0), e(.80 + .05 * np.cos(t * 3), 0), [[c[0], y, c[2]]]]); F, cs = [], []
        for i in range(k): n = (i + 1) % k; F += [(i, n, k + n), (i, k + n, k + i), (k + i, k + n, 2 * k)]; cs += ['water', 'water', 'deep']
        O = [flat(P, F, cs)]
        for x0, z0, L, w in (((-.08, -.16, .25, .036), (.10, .05, .17, .020), (-.02, .21, .09, .014)) if big else ((0, -.02, .06, .013),)):          # bands of sky
            m = 7; u = np.linspace(-1, 1, m); x = c[0] + x0 + u * L; z = c[2] + z0 + .12 * u * L + .022 * np.sin(u * 4.5 + x0 * 9); h = w * np.sqrt(1 - .96 * u ** 2); P = np.vstack([np.stack([x, np.full(m, y + .005), z - h], 1), np.stack([x, np.full(m, y + .005), z + h * .7], 1)]); F = [f for i in range(m - 1) for f in ((i, i + 1, m + i + 1), (i, m + i + 1, m + i))]; O.append(flat(P, F, ['sky'] * len(F)))
        return O
    A.add(disc(PC, PR[0] * 1.0, PR[2] * 1.0, LEVEL, True), disc(B1, .175, .175, B1[1] + .022, False), disc(B2, .155, .155, B2[1] + .022, False))
    # moss hangs from the lip over the plates, and from under the rim as a ragged curtain
    M4 = ('moss', 'moss3', 'moss', 'moss2'); W2 = 2 * np.pi
    def curtain(a0, a1, k, top, long, seed, cols, step=.057):
        """A ragged cloth of moss that follows the rim from angle a0 to a1: strands of uneven length, run together at the top."""
        r = np.random.RandomState(seed); m = max(3, int((a1 - a0) / step)); P, N, F, cc = [], [], [], []
        # clumps of uneven width and depth, each leaning a little to one side; strands long and short in turn look like teeth
        dp = []
        while len(dp) <= m: w = r.randint(3, 7); d = r.uniform(.50, 1.12); c = r.uniform(.35, .65); dp += [d * (.34 + .66 * math.sin(math.pi * ((j / w) ** (math.log(.5) / math.log(c)))) ** .8) for j in range(w)]
        for i in range(m + 1):
            a = a0 + (a1 - a0) * i / m; o = A3([math.sin(a), 0, math.cos(a)]); base = A3([k * .945 * math.sin(a), top, -.06 + k * 1.105 * math.cos(a)]); e = min(1, 2.4 * min(i, m - i) / m + .25); L = long * e * dp[i] * r.uniform(.90, 1.10); wob = r.uniform(-.018, .018)
            tl = A3([math.cos(a), 0, -math.sin(a)]) * r.uniform(-.02, .02)
            for q, y in ((-.012, 0), (.020, -.42), (.012 + wob, -1.)): P.append(base + o * q + [0, y * L, 0] + tl * (y < -.9)); N.append(unit(o * .8 + [0, .25, 0]))
        n = len(P); P += [p - unit(q) * .010 for p, q in zip(P, N)]; N += [-q * .6 + A3([0, .1, 0]) for q in N]
        for i in range(m):
            for y in (0, 1): b = i * 3 + y; F += [(b, b + 1, b + 4), (b, b + 4, b + 3), (n + b, n + b + 4, n + b + 1), (n + b, n + b + 3, n + b + 4)]; c = cols[1] if y and (i // 2) % 3 == 1 else cols[0]; cc += [c, c, cols[0], cols[0]]
        q = Part(np.array(P), np.array(F), None); q.C[:] = cc; q.N = unit(np.array(N)); q.j = 'body'; q.mir = False; A, B, C = q.P[q.F[0]]
        if np.cross(B - A, C - A) @ N[0] < 0: q.F = q.F[:, ::-1]
        return q
    for i, (a0, a1) in enumerate(((.33, .74), (1.12, 2.08), (2.55, 3.70), (4.22, 5.18), (-.74, -.33))): A.add(curtain(a0, a1, 1.050, .455, .230 * (1 if i % 4 else .74), i, ('moss', 'moss3')), curtain(a0 + .10, a1 - .13, 1.010, .430, .300 * (1 if i % 4 else .70), i + 9, ('moss', 'moss')))
    for i in range(15):
        a = i * 2 * np.pi / 15 + .2; k = 1 + .05 * math.sin(i * 2.7); L = .17 + .07 * math.sin(i * 1.9 + 1); q = (.72 * k * math.sin(a), .76, -.08 + .86 * k * math.cos(a)); A.add(tuft(H, q, (math.sin(a) * .55, -.85, math.cos(a) * .55), L, .060, ('moss', 'moss3')[i % 2], bend=(0, -.35, 0), j='body', sink=.1, clear=.05, th=.35, pk=.35, rows=3, base=.8, mir=False))
    A.add(row(S, [(.0, .540, 1.38), (.040, .545, 1.34), (.075, .555, 1.28)], 3, lambda t: (.15 * t, -1, .05), lambda t: .115 - .03 * t, .026, 'moss3', j='head', bend=(0, 0, -.2), jag=.2, alt='moss', pk=.3, rows=3))
    # reeds at one end of the pool
    rng = np.random.RandomState(4)
    for i in range(13):
        a = rng.uniform(0, 6.28); r = .125 * math.sqrt(rng.uniform(0, 1)); x, z = .30 + r * 1.1 * math.cos(a), -.50 + r * math.sin(a); L = rng.uniform(.42, .74); lx, lz = (x - .30) * 1.1 + .05, (z + .50) * 1.1 - .04; sp = i % 4 == 0; top = (x + lx * 1.5, LEVEL + L, z + lz * 1.5) if not sp else (x + lx * .8, LEVEL + L * 1.12, z + lz * .8)
        A.add(sweep([(x, LEVEL - .04, z), (x + lx * .35, LEVEL + L * .5, z + lz * .35), top], [(.0125, .006), (.0115, .005), (.0012, .0012)] if not sp else [.0060, .0055, .0045], side=(math.cos(a + 1.3), 0, math.sin(a + 1.3)), seg=4, sub=3, col='reed' if i % 3 else 'reed2', j='p1', mir=False, line=.8))
        if sp: t = A3(top); d = unit(A3([lx * .45, L * .6, lz * .45])); A.add(sweep([tuple(t - d * .115), tuple(t - d * .06), tuple(t)], [(.017, .017), (.019, .019), (.013, .013)], seg=6, sub=2, col='spike', j='p1', mir=False), sweep([tuple(t), tuple(t + d * .05)], [.004, .001], seg=4, sub=1, col='reed2', j='p1', mir=False, line=.5))
    # a fern on the far lip, three stones, a few round leaves afloat
    fc = A3([-.36, .855, -.66])
    for i, (a, L, e) in enumerate([(-2.6, .50, .72), (-1.9, .56, .66), (-1.2, .46, .80), (2.9, .44, .85), (-.4, .34, 1.0), (2.0, .34, 1.0)]): A.add(frond(H, fc + A3([math.sin(a), 0, math.cos(a)]) * .03, (math.sin(a), e, math.cos(a)), L, .088, 'fern', 'fern2', 'p2'))
    for i, (a, L, e) in enumerate([(1.35, .30, .75), (.60, .26, .8), (2.2, .24, .9)]): A.add(frond(H, A3([.60, .80, .16]) + A3([math.sin(a), 0, math.cos(a)]) * .02, (math.sin(a), e, math.cos(a)), L, .058, 'fern', 'fern2', 'body', n=6))
    Q = Sculpt('stone', j='body', k=.02); Q.ell((-.375, .850, .16), (.135, .100, .115), rot=(6, 20, -8), n=2.6).ell((-.235, .830, .315), (.085, .062, .075), rot=(0, 50, 6), n=2.6, k=.006).ell((-.445, .835, -.02), (.072, .070, .080), rot=(10, 0, 0), n=2.6, k=.006); q = Q.part(.0160, 230, e=.02, whole=True, res=.09); q.cut(lambda P, N: .50 - N[:, 1] + 1.2 * np.sin(P[:, 0] * 19) * .12, 'stone2'); q.cut(lambda P, N: P[:, 1] - LEVEL - .012, 'bed', ['stone', 'stone2']); A.add(q)
    for x, z, r, a in ((.10, .22, .070, .4), (-.02, .33, .052, 2.0), (.22, .10, .046, 4.2), (-.10, -.42, .056, 1.0)):
        k = 12; an = a + np.linspace(.22, 2 * np.pi - .22, k); P = np.vstack([[[x, LEVEL + .008, z]], np.stack([x + r * np.cos(an), np.full(k, LEVEL + .010), z + r * np.sin(an)], 1)]); F = [(0, i + 2, i + 1) for i in range(k - 1)]; A.add(flat(P, F, ['reed' if i < 6 else 'moss3' for i in range(len(F))]))
    A.save()
