"""Garments, cut to whatever body is under them. Angles round the trunk: 0 the left side, pi/2 the front, 3pi/2 the back; round a limb: 0 its outer side, pi/2 the front, pi the inner side."""
from kit import *
PI = np.pi; D_ = {}; SHELL = {}; ENV = {}; MARK = []
def start(fig):
    D_.update(fig); D_['body'] = Surf(D_['P'], D_['F'], D_['W']); f = D_['F'][np.isin(D_['tag'], [258, 259, 260, 256])]; D_['trunk'] = Surf(D_['P'], f, D_['W'])
def patch(tags): f = D_['F'][np.isin(D_['tag'], tags)]; u = np.unique(f); r = np.full(len(D_['P']), -1); r[u] = np.arange(len(u)); return D_['P'][u], r[f], D_['W'][u]
armw = lambda W: W[:, [J[x + s] for x in 'afhgku' for s in 'LR']].sum(1)
def along(P): return np.where(P[:, 0] > 0, (P - JP['aL']) @ AX['L'], (P - JP['aR']) @ AX['R'])
def shell(name, gap, it=60, hold=.72, tags=(6, 258, 259, 260, 263, 262, 256), fill=60, slope=True, drop=0., trap=0., ball=None):
    """The trunk and arms in cloth: a calmed copy of the body's own surface. Hollows are bridged, and it stands gap(points, metres along the arm, share of arm) off the skin everywhere."""
    P0, F0, W0_ = patch(tags); P, F, W = subdivided(P0, F0, W0_); E = edges(F); aw = np.clip(armw(W), 0, 1); hh = P[:, 2] - HY; keep = np.maximum(aw * hold, 1 - np.clip((.545 - hh) / .05, 0, 1)); q = smooth_field(P, E, len(P), it, .5, keep); g = np.broadcast_to(gap(P, along(P), aw), (len(P),)); q = q + normals(q, F) * g[:, None]; q = D_['body'].clear(q, 0) ; bd = D_['body']
    for k, p in enumerate(q):
        c, n, _, _ = bd.near(p); e = (p - c) @ n
        if e < g[k] * .8: q[k] = p + n * (g[k] * .8 - e)
    up = sstep(.36, .43, hh) * sstep(.515, .49, hh) * (1 - .75 * aw) * sstep(.070, .095, np.abs(P[:, 0]))      # cloth spans the dip between neck and shoulder
    for _ in range(fill): N = normals(q, F); d = ((smooth_field(q, E, len(q), 2, .5) - q) * N).sum(1); q = q + N * (np.maximum(d, 0) * up)[:, None]
    if ball:      # an arm swung back turns the front of the shoulder up: as big as the cloth stands off the joint, so high it becomes
        for k in 'LR': s = (q - JP['a' + k]) @ AX[k]; o = JP['a' + k] + AX[k] * np.maximum(s, 0)[:, None]; d = q - o; R = np.linalg.norm(d, axis=1); m = np.clip(aw * 1.6, 0, 1) * sstep(.13, .05, s) * (P[:, 0] * JP['a' + k][0] > 0); m = smooth_field(m, E, len(m), 3, .5); q = o + d * (1 - m * (1 - np.minimum(1, ball / R)))[:, None]
    rad = lambda p: np.hypot(p[:, 0], p[:, 1] - .012); n = {}
    for f in tris4(F):
        for i in range(len(f)): a, b = f[i], f[(i + 1) % len(f)]; n[(min(a, b), max(a, b))] = n.get((min(a, b), max(a, b)), 0) + 1
    tip = JP['aL'][2] - HY + .030 - drop; ring = np.zeros(len(q), bool); ring[[i for e, c in n.items() if c == 1 for i in e]] = True; ring &= (hh > .48) & (rad(P) < .10); r = rad(q); off = float(np.median(g[(aw < .1) & (hh < .3)])) - .0065; line = lambda x: np.interp(x, [.058, .085, SH + .005, SH + .025, SH + .055], [.533, .521, tip + .004, tip - .004, tip - .026]) + off; fall = (sstep(SH + .09, SH + .05, r) if slope else sstep(SH * 1.16, SH * 1.0, r)); q[:, 2] -= np.maximum(q[:, 2] - HY - line(r), 0) * fall      # shoulders slope down from the neck in one line, to just above the joint
    def crest(q, r0):      # nor do they sink below that line: that is the muscle a neck stands on
        xs = np.linspace(.070, SH + .02, 16); ax_ = np.abs(q[:, 0]); lack = np.array([line(x) - max([v for v in (q[(np.abs(ax_ - x) < .010) & (rad(P) > .06)][:, 2] - HY)] or [0]) for x in xs]); return q + np.outer(np.interp(ax_, xs, cyc(np.maximum(lack, 0), 1)) * sstep(.44, .49, q[:, 2] - HY) * sstep(.058, r0, rad(q)) * ~ring, [0, 0, 1])
    q = crest(q, .086)
    a = np.arctan2(q[ring, 1] - .012, q[ring, 0]); q[ring] = np.stack([np.cos(a) * .056, np.sin(a) * .056 + .012, HY + .524 + .016 * np.sin(a)], 1); zone = ((hh > .497) & (rad(P) < .125) & ~ring).astype(float); q = smooth_field(q, E, len(q), 300, .9, 1 - zone)      # and the cloth lies flat round it instead of climbing up
    r = rad(q); q[:, 2] += trap * np.exp(-((r - .088) / .050) ** 2) * sstep(.45, .49, q[:, 2] - HY)      # a strong neck stands on a strong back
    q = smooth_field(q, E, len(q), 3, .4); q = crest(q, .100); q = smooth_field(q, E, len(q), 5, .4); s = Surf(q, F, W); s.along = along(P); s.aw = aw; s.line = line; SHELL[name] = s; return s
def reach(surf, a, h, lim=True, z0=0.):
    """How far the cloth stands from the middle of the trunk at an angle and a height."""
    d = B2(np.cos(a), 0, np.sin(a)); r = surf.ray(B(0, h, z0), d, .5); m = SH + .05 if lim and h > .30 else .5; return min(r if r is not None else m, m)
def girth(surf, a, h, z0=0.):
    """The same for hanging cloth: it lies on the widest of what is under it, and an arm that hangs beside the hip does not count."""
    d = B2(np.cos(a), 0, np.sin(a)); return max([q for q in (s.ray(B(0, h, z0), d, .5) for s in (surf, SHELL.get('legs'), D_['trunk']) if s) if q is not None and q < SH + .10] or [.12])
def env(surf, key, z0=0.):
    """The widest the figure is at or above each height below the ribs: hanging cloth falls straight down from there."""
    if key not in ENV: hs = np.linspace(.16, -.04, 21); an = np.arange(96) / 96 * 2 * PI; R = np.array([cyc(np.array([girth(surf, a, h, z0) for a in an]), 3, 2) for h in hs]); ENV[key] = (hs, np.maximum.accumulate(R, 0), an)
    hs, R, an = ENV[key]
    def f(a, h): j = (a % (2 * PI)) / (2 * PI) * 96; j0 = int(j) % 96; u = j - int(j); i = np.clip((.16 - h) / .01, 0, 20); i0 = min(int(i), 19); v = i - i0; g = lambda q: R[q, j0] * (1 - u) + R[q, (j0 + 1) % 96] * u; return g(i0) * (1 - v) + g(i0 + 1) * v
    return f
def settle(name, over, deep=.005, arm=.8):
    """What lies under another garment stays under it, and moves with it."""
    q = PARTS[name]; o = Surf(PARTS[over]['P'], PARTS[over]['F'], PARTS[over]['W']); N = normals(q['P'], q['F']); m = np.zeros(len(N)); W_ = armw(q['W'])
    for i, (p, n) in enumerate(zip(q['P'].copy(), N)):
        h = o.t.ray_cast(Vector(p - n * .014), Vector(n), .044)
        if h[0] is not None and np.array(h[1]) @ n > .3 and W_[i] < arm: m[i] = 1; q['P'][i] = p - n * max(0, deep - (h[3] - .014))
    m = (smooth_field(m, edges(q['F']), len(m), 5, .6) * sstep(arm, arm * .7, armw(q['W'])))[:, None]; q['W'] = q['W'] * (1 - m) + o.weights(q['P']) * m
def crumbs(name, least=60):
    """Cuts leave specks behind: pieces of a few faces that hang on nothing."""
    q = PARTS[name]; f = q['F']; up = np.arange(len(q['P']))
    for _ in range(400):
        v = up[np.where(f >= 0, f, f[:, :1])]; lo = v.min(1); w = up.copy()
        for k in range(f.shape[1]): np.minimum.at(w, np.where(f >= 0, f, f[:, :1])[:, k], lo)
        if (w == up).all(): break
        up = w
    c = up[f[:, 0]]; n = np.bincount(c, minlength=len(up))[c]; ok = n >= least; print(name, 'crumbs', (~ok).sum()); q['F'] = f[ok]; q['C'] = q['C'][ok]
def back(name, blade=.026, spine=.006):
    """Shoulder blades and the furrow of the spine, for the light only: on a plain round back the edge of the shade is a ruled line."""
    q = PARTS[name]; P = q['P']; k = SH / .15; x, h = P[:, 0], P[:, 2] - HY; f = lambda x, h: blade * np.exp(-((np.abs(x) - .070 * k) / (.040 * k)) ** 2 - ((h - .330 + .10 * (np.abs(x) - .07 * k)) / .072) ** 2) - spine * np.exp(-(x / (.017 * k)) ** 2) * sstep(.05, .14, h) * sstep(.47, .40, h); e = .001
    w = sstep(.01, .05, P[:, 1]) * sstep(SH + .02, SH - .03, np.abs(x)); N = smooth_field(np.array(q['N'], float), edges(q['F']), len(P), 14, .5, 1 - w); N[:, 2] *= 1 - .75 * w * sstep(.32, .20, h); N[:, 0] -= w * (f(x + e, h) - f(x - e, h)) / (2 * e); N[:, 2] -= w * (f(x, h + e) - f(x, h - e)) / (2 * e); q['N'] = N / np.linalg.norm(N, axis=1, keepdims=True)
# ---- places on cloth, so that a fold is drawn where it lies on every body: T round the trunk, U on an arm, V on a leg
def T(surf, *q): return [B2(np.cos(a) * r, HY + h, np.sin(a) * r) for a, h in q for r in [reach(surf, a, h)]]
def U(surf, k, *q):
    ax, o, f = armf(k); r = []
    for s, a in q: c = JP['a' + k] + ax * s; d = o * np.cos(a) + f * np.sin(a); h = surf.ray(c, d, .14); r.append(c + d * (h or .05))
    return r
def V(surf, s, *q):
    r = []
    for t, a in q: c = Lg(s, t, 0, 0); d = B2(s * np.cos(a), 0, np.sin(a)); h = surf.ray(c, d, .2); r.append(c + d * (h or .08))
    return r
def folded(P, F, S, soft=None, depth=1.0, col=None, W=None, dark=.62, it=2):
    """Presses the strokes S into a cloth; the big ones (marked by a col) also get their shadow, cut as a shape. Returns points and the depth of the hollows."""
    N = normals(P, F); h, v = strokes(P, N, S, depth); k = 1 if soft is None else soft; Q = P + N * (h * k)[:, None]
    if it: Q = smooth_field(Q, edges(F), len(Q), it, .4, None if soft is None else 1 - soft)
    if col:
        sf = Surf(Q, F, W)
        for s in S:
            if s[2] >= .0062: MARK.append((sf, col, s[0], s[1], dark))
    return Q, v * k
def leaf(sf, col, pts, w, k, lift=.0016, n=13):
    c0 = curve(pts, n); c = c0[1:-1] if n < 9 else c0; q = []; nn = []; n = len(c)
    for p in c: a, m, _, _ = sf.near(p); q.append(a); nn.append(m)
    q, nn = np.array(q), np.array(nn); T_ = np.gradient(q, axis=0); T_ /= np.maximum(np.linalg.norm(T_, axis=1, keepdims=True), 1e-9); X = np.cross(nn, T_); q2 = q + X * w * .55; r = []; nn = []
    for p in q2: a, m, _, _ = sf.near(p); r.append(a); nn.append(m)
    q, nn = np.array(r), np.array(nn)
    for _ in range(3): q[1:-1] = (q[:-2] + q[1:-1] * 2 + q[2:]) / 4; nn[1:-1] = (nn[:-2] + nn[1:-1] * 2 + nn[2:]) / 4
    nn /= np.linalg.norm(nn, axis=1, keepdims=True); T_ = np.gradient(q, axis=0); T_ /= np.maximum(np.linalg.norm(T_, axis=1, keepdims=True), 1e-9); X = np.cross(nn, T_); t = np.linspace(0, 1, n); wd = w * k * np.sin(PI * t ** .62) ** 1.15; G = np.zeros((n, 3, 3))
    for j, (u, z) in enumerate(((-.18, 0), (.42, 1), (1., 0))):
        for i in range(n): p = q[i] + X[i] * u * wd[i]; a, m, _, _ = sf.near(p); m = m if m @ nn[i] > 0 else -m; G[i, j] = a + m * lift
    P, F = grid(G, False); F = F if (normals(P, F) * np.repeat(nn, 3, 0)).sum() > 0 else F[:, ::-1]; return P, F, PAL[col], sf.weights(P), np.repeat(nn, 3, 0)
def marks():
    if not MARK: return
    out = [leaf(*m) for m in MARK]; P, F, C = join(*[o[:3] for o in out]); N = np.concatenate([o[4] for o in out]); add('marks', P, F, C, np.concatenate([o[3] for o in out]), N=N, U=N, L=np.zeros(len(P)), S=np.ones(len(P)))
def under(name, over, deep=.006, far=.055, only=lambda p: True):
    """Leaves out the cloth that is always covered by another garment moving with it: every way one could look at it is closed."""
    q = PARTS[name]; o = Surf(PARTS[over]['P'], PARTS[over]['F']); N = normals(q['P'], q['F']); keep = np.ones(len(q['P']), bool)
    for i, (p, n) in enumerate(zip(q['P'], N)):
        if not only(p): continue
        a = np.cross(n, [0, 0, 1.]); a /= max(np.linalg.norm(a), 1e-6); b = np.cross(n, a); keep[i] = not all((h := o.ray(p, d / np.linalg.norm(d), far)) is not None and h > deep * .3 for d in [n] + [n + .9 * (a * np.cos(t) + b * np.sin(t)) for t in np.arange(8) / 8 * 2 * PI])
    f = q['F']; keep = smooth_field(keep.astype(float), edges(f), len(keep), 3, .9) > .02                                              # and a margin round it
    ok = np.array([any(keep[i] for i in x if i >= 0) for x in f]); u = np.unique(f[ok][f[ok] >= 0]); r = np.full(len(q['P']), -1); r[u] = np.arange(len(u)); q['C'] = q['C'][ok]; q['F'] = np.where(f[ok] >= 0, r[f[ok]], -1)
    n = len(q['P'])
    for k in list(q):
        if k not in ('F', 'C') and q[k] is not None and len(q[k]) == n: q[k] = np.asarray(q[k])[u]
    print(f'{name} under {over}: {int((~ok).sum())} faces left out')
# ---- coats, shirts, jackets
def rimmed(P, F, C, W, N, v, depth, name, soft=(5, .6), fold=1):
    Pr, Fr, Cr, b = rim(P, F, C, depth, lambda i: -N[i]); return add(name, Pr, Fr, Cr, np.concatenate([W, W[b]]), N=calm_normals(Pr, Fr, *soft), L=np.concatenate([np.clip(1 - .8 * v, .2, 1), np.ones(len(b))]))
def pulls(surf, sleeve=.5, waist=1, chest=1, n=1.):
    """The folds every fitted coat has: from the armpit towards the breastbone, up out of the belt, round the inside of the elbow, and where the sleeve is caught at the armpit."""
    S = []; w = 1.0 + .25 * (SH / .1295 - 1)
    for s in (1, -1):
        m = lambda a: a if s > 0 else PI - a
        if chest: S += [(T(surf, (m(.42), .372), (m(.78), .325), (m(1.10), .285)), .017 * w, .0100 * n), (T(surf, (m(.30), .335), (m(.62), .265), (m(.92), .205)), .015 * w, .0085 * n), (T(surf, (m(-.45), .375), (m(-.82), .315), (m(-1.20), .275)), .017 * w, .0100 * n), (T(surf, (m(-.38), .30), (m(-.75), .235), (m(-1.05), .190)), .015 * w, .0080 * n)]
        if waist: S += [(T(surf, (m(1.12), .125), (m(1.02), .175), (m(.80), .235)), .012 * w, .0080 * n, -.2), (T(surf, (m(.62), .125), (m(.52), .175), (m(.34), .225)), .011 * w, .0068 * n), (T(surf, (m(-1.15), .125), (m(-1.05), .175), (m(-.9), .235)), .012 * w, .0076 * n), (T(surf, (m(-.55), .125), (m(-.50), .17), (m(-.42), .215)), .010 * w, .0065 * n)]
        k = 'L' if s > 0 else 'R'
        if sleeve > .24: S += [(U(surf, k, (.236, 2.7), (.252, 1.7), (.232, .7)), .0115 * w, .0075 * n), (U(surf, k, (.288, 2.6), (.272, 1.75), (.292, .8)), .0105 * w, .0068 * n), (U(surf, k, (.262, -.2), (.226, -.9), (.178, -1.5)), .0115 * w, .0066 * n), (U(surf, k, (.275, .1), (.322, .6), (.358, 1.4)), .0110 * w, .0062 * n)]
        if sleeve > .1: S += [(U(surf, k, (.062, 2.5), (.095, 1.75), (.125, .9)), .0125 * w, .0070 * n), (U(surf, k, (.070, -2.5), (.105, -1.8), (.138, -1.0)), .0125 * w, .0068 * n)]
    return S
def hole_dir(k): n = AX[k] * .35 + np.array([1. if k == 'L' else -1., 0, 0]); return n / np.linalg.norm(n)      # an armhole stands nearly upright, or it cuts into the side of the chest
def coat(name, surf, col, end=.36, hem=.06, neck=.497, tilt=-.16, S=None, bare=None, colour=None, depth=.007, cuts=(), marks_=True, soft=(9, .82), zneck=-.02, hole=.058, over=None, nape=.026, fore=None, arm=False):
    """The body of a coat with its sleeves, in one piece of cloth: neck the height it is cut at the throat, end how far the sleeves come (bare: an armhole at this distance instead). nape: how much higher the hole for the neck starts behind and lower in front, one number or (behind, in front); below nought behind, where the cloth is steep, the edge is one clean curve. fore: how wide the hole is in front, where it is not `hole`. arm: the sleeve's end cuts nothing but the arm, for a trunk that is wider than the shoulders."""
    w_ = surf.W[:, :2].sum(1) + surf.W[:, [J[x + s] for x in 'ls' for s in 'LR']].sum(1); wide = np.abs(surf.P[(w_ > .6) & (surf.P[:, 2] < HY + .16), 0]).max(initial=0) + .006      # a child is as wide in the hip as in the shoulder: the hem runs round all of it
    pl = [(B(0, hem, 0), B2(0, -1, 0), lambda c: abs(c[0]) < max(SH + .02, wide) and c[2] < HY + .2)]
    for k, s in (('L', 1), ('R', -1)):
        ax = AX[k]; o = JP['a' + k]
        if bare is not None: n = hole_dir(k); pl.append((o + ax * bare, n, (lambda s, o, ax: lambda c: c[0] * s > SH * .55 and (c[2] > HY + .372 or np.linalg.norm(np.cross(c - o, ax)) < .10 and armw(D_['body'].weights([c]))[0] > .5))(s, o, ax)))
        else: pl.append((o + ax * end, ax, (lambda s: lambda c: c[0] * s > SH + .05 and (not arm or armw(D_['body'].weights([c]))[0] > .5))(s)))
    P, F, W = cut(surf.P, surf.F, surf.W, pl + list(cuts)); Eb = {}; nb, nf = nape if np.ndim(nape) else (nape, nape); nr = lambda p: np.where(p[:, 2] > HY + .468 + np.where(p[:, 1] > .012, nb, nf) * np.clip((p[:, 1] - .012) / .07, -1, 1), np.hypot(p[:, 0], p[:, 1] - .012) * (1 if fore is None else 1 + (hole / fore - 1) * sstep(.020, -.030, p[:, 1] - .012)), 9); F = F[nr(P[np.maximum(F, 0)].mean(1)) > hole]
    for f in tris4(F):
        for i in range(len(f)): a, b = f[i], f[(i + 1) % len(f)]; Eb[(min(a, b), max(a, b))] = Eb.get((min(a, b), max(a, b)), 0) + 1
    bv = np.zeros(len(P)); bv[[i for e, c in Eb.items() if c == 1 for i in e]] = 1; ring = (bv > 0) & (nr(P) < hole + .016); k = hole / np.maximum(nr(P), 1e-6); P[ring, :2] = (P[ring, :2] - [0, .012]) * k[ring, None] + [0, .012]; soft_ = np.clip(1 - smooth_field(bv, edges(F), len(P), 3, .7) * 2.0, 0, 1); S = pulls(surf, end if bare is None else 0) if S is None else S; P, v = folded(P, F, S, soft_, col=col if marks_ else None, W=W); P = over.clear(P, .0025) if over else P; h_ = P[:, 2] - HY; lo = ((1 - sstep(.115, .175, h_)) * (W[:, 0] + W[:, 1] > .5))[:, None]; B0 = W0(len(P)); B0[:, 1] = np.interp(h_, [.05, .15], [.20, .88]); B0[:, 0] = 1 - B0[:, 1]; W = W / W.sum(1, keepdims=True) * (1 - lo) + B0 * lo      # at the waist it turns with the belt over it
    c = P[np.maximum(F, 0)].mean(1); C = np.array([PAL[colour(q)] for q in c]) if colour else np.full(len(F), PAL[col]); return rimmed(P, F, C, W, normals(P, F), v, depth, name, soft)
def neck_():
    """The neck of this person's modelled head (src/models/heads), as wide as it is at a height above the hips and an angle round (x, z): a collar must clear it. Nothing if there is no such head."""
    sys.path.append(os.path.join(HERE, '..', '..')); import figure_pack
    f = os.path.join(os.environ.get('HEAD_OUT') or os.path.join(HERE, '..', '..', '..', '..', 'src', 'models', 'heads'), ID + '.ts')
    if not os.path.exists(f): return lambda h, a, z: 0.
    p, c = figure_pack.points(f); skin = c == 0; bs = RIG['bind'][RIG['names'].index('head')][0]; at_chin = p[skin & (p[:, 2] > .07)][:, 1].min(); p = g2b(p) * bs + JP['head']; h = p[:, 2] - HY; jh = JP['head'][2] - HY; p = p[skin & (h > jh - .104) & (h < jh + .017) & (np.hypot(p[:, 0], p[:, 1]) < .09)]; h = p[:, 2] - HY; x, y = p[:, 0], -p[:, 1]
    def at(H, a, z):
        low = jh - .014 * bs; w = max(0, low - H) * .12; H = max(H, low); r = np.hypot(x, y - z); m = (np.abs(h - H) < .010) & (np.abs(np.angle(np.exp(1j * (np.arctan2(y - z, x) - a)))) < .22); return float(np.quantile(r[m], .9)) + w if m.sum() > 2 else 0.      # under the jaw's root the pack draws in; the neck goes on (post)
    at.chin = at_chin; return at
def stand(name, col, trim, h0=.462, h1=.545, foot=.030, r=(.062, .058), z=-.016, lean=.012, band=.013, thick=.0045, back=.010, gap=.0028, lap=1.40, n=44, notch=None):
    """A standing collar: a flat band that lies close round this person's own neck, grows out of the shoulders and is lower in front, where one end laps over the other; its edge is bound. notch (half its angle at the top, how high it begins): the two ends do not meet but stand open in a V, and the binding runs down both sides of it."""
    if notch: lap = None
    A_ = np.arange(n) / n * 2 * PI; hs = np.concatenate([np.linspace(h0, h1 - band - .002, 9), [h1 - band - .0008, h1 - band, h1 - band * .5, h1 - .001, h1]]); prof = lambda h, a=0.: foot * (1 - .7 * max(0, np.sin(a))) * (1 - sstep(h0, h0 + .042, h)); nk = neck_(); lap = lap if lap is None else lap % (2 * PI)
    if lap is not None: A_ = np.sort(np.concatenate([A_[np.abs(A_ - lap) > .075], [lap - .05, lap - .004, lap + .004, lap + .07]])); n = len(A_)      # one end laps over the other here, and its edge is bound too
    F0 = PI / 2
    if notch: A_ = np.sort(np.concatenate([A_[np.abs(A_ - F0) > .17], F0 + np.array([-.15, -.105, -.10, -.05, -.004, .004, .05, .10, .105, .15])])); n = len(A_)
    def rm(h, a):
        """where a post of the collar stands once the V is open"""
        if not notch: return a
        d = np.arctan2(np.sin(a - F0), np.cos(a - F0)); o = notch[0] * float(sstep(notch[1], h1, h)) ** .8; return F0 + np.sign(d) * (o + abs(d) * (1 - o / 1.2)) if abs(d) < 1.2 else a
    hw = h1 - .5 * lean; NK = np.array([[nk(min(h, hw), a, z) for a in A_] for h in hs]); own = NK.max() > 0
    if own: NK = np.array([cyc(np.interp(A_, A_[q > 0], q[q > 0], period=2 * PI) if (q > 0).any() else np.full(n, r[0]), 2, 2) for q in NK]); NK = np.minimum(np.maximum.accumulate(NK[::-1], 0)[::-1], NK[-1] + .010)
    base = lambda i, a, q: NK[i, int(np.argmin(np.abs(A_ - a)))] + gap + thick if own else q; lp = lambda a: 0. if lap is None else .0034 * float(sstep(lap - .9, lap - .3, a) * (a < lap)); vert = lambda j: lap is not None and A_[j] < lap - .001 and A_[j] > lap - .055 or bool(notch) and abs(A_[j] + .001 - F0) < .101; col_ = lambda i, j=0: trim if hs[i] >= h1 - band - .0001 and hs[i + 1] > h1 - band else 'line' if i == 8 or lap is not None and abs(A_[j] - lap + .004) < .001 and h0 + .032 < hs[i] < h1 - band - .002 else trim if vert(j) and hs[i] > (notch[1] - .001 if notch else h0 + .032) else col
    def at(i, a, d=0.): h = hs[i]; a = rm(h, a); q = (h - h0) / (h1 - h0); e = (.0014 if h > h1 - band - .0005 else 0) - (.0016 if i == len(hs) - 1 else 0) - d + lp(a) * (d == 0); return B(np.cos(a) * (base(i, a, r[0]) + prof(h, a) + e), h - lean * np.sin(a) * q + back * max(0, -np.sin(a)) * q, z + (0 if own else lean * .55 * q) + np.sin(a) * (base(i, a, r[1]) + prof(h, a) * .8 + e))
    G, P, F = lathe(at, range(len(hs)), A_); F = outward(P, F); jv = int(np.argmin(np.abs(A_ - F0 + .004))); C = np.array([PAL[col_(i, j)] for i in range(len(hs) - 1) for j in range(n)]); lin = lambda i, a: at(i, a, thick) if i >= 0 else (lambda q, k: B(q[0] * k, q[2] - HY - .010 * -i, z + .004 + (-q[1] - z - .004) * k))(at(5, a, thick), (.93, .76, .50)[-i - 1]) # it closes round the neck: whoever looks in sees lining, never the inside of the coat
    Gi, Pi, Fi = lathe(lin, [*range(len(hs) - 1, 4, -1), -1, -2, -3], A_); Fi = Fi if (normals(Pi, Fi) * (Pi - Pi.mean(0))).sum() < 0 else Fi[:, ::-1]; k = len(P); top = [(len(hs) - 1) * n + j for j in range(n)]; lip = [(top[j], top[(j + 1) % n], k + (j + 1) % n, k + j) for j in range(n)]; P2, F2, C2 = join((P, F, C), (Pi, Fi, PAL[col + ':50'])); L2 = np.array(lip); m = (np.cross(P2[L2[:, 1]] - P2[L2[:, 0]], P2[L2[:, 2]] - P2[L2[:, 0]])[:, 2]).mean(); L2 = L2 if m > 0 else L2[:, ::-1]; F2 = np.concatenate([F2, L2]); C2 = np.concatenate([C2, np.full(n, PAL[trim])])
    if notch: # nothing stands in the V, and both ends of the band are closed
        i0 = next(i for i, h in enumerate(hs) if h >= notch[1]); a_, b_ = jv, (jv + 1) % n; gone = np.array([{a_, b_} <= {int(v) % n for v in f if v < k} and min(int(v) // n for v in f) >= i0 if (f < k).all() else {a_, b_} <= {(int(v) - k) % n for v in f} and min((int(v) - k) // n for v in f) <= len(hs) - 1 - i0 - 1 if (f >= k).all() else {a_, b_} <= {(int(v) - (k if v >= k else 0)) % n for v in f} for f in F2]); q = []
        for j, s_ in ((a_, 1), (b_, -1)):
            for i in range(i0, len(hs) - 1): o0, o1, in0, in1 = i * n + j, (i + 1) * n + j, k + (len(hs) - 1 - i) * n + j, k + (len(hs) - 2 - i) * n + j; q.append((o0, o1, in1, in0) if s_ > 0 else (o0, in0, in1, o1))
        q = np.array(q); mid = np.array([np.cross(P2[f[1]] - P2[f[0]], P2[f[2]] - P2[f[0]])[0] for f in q]); print('collar: open faces', int(gone.sum()), 'ends', len(q), 'face', np.sign(mid[:len(q) // 2]).mean(), np.sign(mid[len(q) // 2:]).mean()); F2 = np.concatenate([F2[~gone], q]); C2 = np.concatenate([C2[~gone], np.full(len(q), PAL[trim])])
    h = P2[:, 2] - HY; W = W0(len(P2)); hd = .45 * np.clip(((h - JP['head'][2] + HY) / RIG['bind'][RIG['names'].index('head')][0] + .050) / .069, 0, 1); W[:, J['head']] = hd; W[:, 1] = 1 - hd; L = np.where(np.arange(len(P2)) < k, sstep(h0 + .010, h0 + .035, h), 0); return add(name, P2, F2, C2, W, N=calm_normals(P2, F2, 2, .4), L=L, S=(np.arange(len(P2)) >= k).astype(float))
def band(name, path, surf, w, th, col, lift=0., n=60, L=.8, smooth=3): P, F, C = ribbon(path, surf, w, th, col, n, lift=lift, smooth=smooth); return add(name, P, F, C, surf.weights(P), N=calm_normals(P, F, 2, .5), L=np.full(len(P), L))
def cuff(name, surf, k, s0, s1, col, gap=.004, flare=.004, fold=.0035, lining=None, line=True):
    """A turned-back end of a sleeve, or any short tube round an arm: fold is how thick its edges are."""
    ax, o, f = armf(k); n = 32; An = np.arange(n) / n * 2 * PI; R = np.array([cyc(np.array([surf.ray(JP['a' + k] + ax * s, o * np.cos(a) + f * np.sin(a), .12) or .04 for a in An]), 2, 2) for s in (s0, (s0 + s1) / 2, s1)]); rows = [(s0 + .0015, -fold), (s0, 0), (s0 + .003, fold), ((s0 + s1) / 2, fold), (s1 - .003, fold), (s1, fold * .3), (s1 - .001, -fold * .7), (s1 - .012, -fold * 1.4 - .004)]
    def at(i, j): s, e = rows[i]; u = (s - s0) / (s1 - s0); r = np.interp(u, [0, .5, 1], R[:, j]) * .5 + R.mean(0)[j] * .5 + gap + flare * u + e; return JP['a' + k] + ax * s + (o * np.cos(An[j]) + f * np.sin(An[j])) * r
    G, P, F = lathe(at, range(len(rows)), range(n)); c = JP['a' + k] + np.outer((P - JP['a' + k]) @ ax, ax); m = slice(n * 2, n * 4); F = F if (normals(P, F)[m] * (P - c)[m]).sum() > 0 else F[:, ::-1]; ri = np.repeat(np.arange(len(rows) - 1), n); C = np.where(ri < 1, PAL['line'], np.where(ri < 5, PAL[col], PAL[lining or col + ':50'])); return add(name + k, P, F, C, surf.weights(P) if s1 < .43 else fore_w(P, k), N=calm_normals(P, F, 1, .4), S=np.repeat([0, 0, 0, 0, 0, 0, 1, 1], n).astype(float))
def fore_w(P, k): W = W0(len(P)); s = (P - JP['a' + k]) @ AX[k]; hh = np.interp(s - .5, [-.05, -.022, 0, .013], [0, .12, .5, .8]) * .6; W[:, J['f' + k]] = 1 - hh; W[:, J['h' + k]] = hh; return W
def hands(col='skin', s0=.44, fat=0., name='hand', kind=None, arm=None):
    """The hands (and as much arm as shows, from s0 on). In gloves they are the same hands a little thicker, and cloth: marked as skin, warm light would turn them another colour than their cuffs."""
    kind = int(col == 'skin') if kind is None else kind
    P, F, W = D_['P'], D_['F'], D_['W']; c = P[F].mean(1); s = np.where(c[:, 0] > 0, (c - JP['aL']) @ AX['L'], (c - JP['aR']) @ AX['R']); lim = s0 if np.isscalar(s0) else np.where(c[:, 0] > 0, s0[0], s0[1]); t = D_['tag']; ok = (s > lim) & (np.isin(t, [260, 262, 263, 273, 359]) | (t >= 272) & (t <= 286)) & (np.abs(c[:, 0]) > SH * .8); F = F[ok]; u = np.unique(F); r = np.full(len(P), -1); r[u] = np.arange(len(u)); q = P + normals(P, D_['F']) * fat; ln = getattr(SHELL.get('coat'), 'line', None)
    if ln and np.min(s0) < .05: x = np.hypot(q[:, 0], q[:, 1] - .012); q[:, 2] -= np.maximum(q[:, 2] - HY - ln(x) + .0035, 0) * sstep(SH + .10, SH + .05, x)      # a bare shoulder keeps under the line of the coat
    return add(name, q[u], r[F], col, W[u], K=np.full(len(u), kind))
def gauntlet(name, k, s0, s1, col, flare=.012, gap=.0035, edge=None, n=36):
    """A long glove's shaft: close at the wrist, wide at the open end, with a turned edge and two creases above the wrist."""
    ax, o, f = armf(k); bd = D_['body']; An = np.arange(n) / n * 2 * PI; ss = np.concatenate([[s0 + .010, s0 + .001, s0, s0 + .004, s0 + .0165, s0 + .0175, s0 + .0190], np.linspace(s0 + .026, s1, 16)]); e = [-.006, -.0015, .0018, .0040, .0040, .0010, 0] + [0] * 16; R = np.array([cyc(np.array([bd.ray(JP['a' + k] + ax * s, o * np.cos(a) + f * np.sin(a), .12) or .03 for a in An]), 2, 2) for s in ss]); R = R * .6 + R.mean(1, keepdims=True) * .4
    G, P, F = lathe(lambda i, j: JP['a' + k] + ax * ss[i] + (o * np.cos(An[j]) + f * np.sin(An[j])) * (R[i, j] + gap + e[i] + flare * (1 - (ss[i] - s0) / (s1 - s0)) ** 1.6), range(len(ss)), range(n)); c = JP['a' + k] + np.outer((P - JP['a' + k]) @ ax, ax); m = slice(n * 8, n * 14); F = F if (normals(P, F)[m] * (P - c)[m]).sum() > 0 else F[:, ::-1]; sf = Surf(P, F); S = [(U(sf, k, (s1 - .060, 2.5), (s1 - .045, 1.6), (s1 - .062, .6)), .0085, .0040), (U(sf, k, (s1 - .025, -2.4), (s1 - .040, -1.5), (s1 - .022, -.5)), .0085, .0040), (U(sf, k, (s0 + .035, .4), (s0 + .065, 1.0), (s0 + .105, 1.5)), .0095, .0040)]
    h, v = strokes(P, normals(P, F), S); P = P + normals(P, F) * h[:, None]; ri = np.repeat(np.arange(len(ss) - 1), n); C = np.where(ri < 2, PAL[col + ':50'], np.where(ri < 5, PAL[edge or col], np.where(ri == 5, PAL['line'], PAL[col]))); return add(name + k, P, F, C, fore_w(P, k), N=calm_normals(P, F, 2, .5), L=np.clip(1 - .8 * v, .2, 1), S=(np.repeat(np.arange(len(ss)), n) < 1).astype(float))
