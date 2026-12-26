"""More to wear: edges and closings sewn on a coat, open vests, bare arms and calves, sandals, and sets of pieces that belong together."""
from hang import *
def round_path(surf, o, n, m=44, far=.16, ref=(0, -1., 0)):
    """The line where a plane cuts a cloth, once round, seen from the point o in it."""
    n = np.array(n, float) / np.linalg.norm(n); u = np.cross(n, ref); u /= np.linalg.norm(u); v = np.cross(n, u); R = np.array([surf.ray(o, u * np.cos(a) + v * np.sin(a), far) or np.nan for a in np.arange(m) / m * 2 * PI]); g = ~np.isnan(R); R = np.interp(np.arange(m), np.where(g)[0], R[g], period=m); R = cyc(R, 1, 2); a = np.arange(m + 1) / m * 2 * PI; return np.array([o + (u * np.cos(x) + v * np.sin(x)) * R[i % m] for i, x in enumerate(a)])
def neckedge(name, out=.005):
    """How wide the neck of a finished garment really is, all round: a binding laid beside its edge leaves a strip of cloth inside."""
    q = PARTS[name]; f = tris4(q['F']); e = {}
    for t in f:
        for i in range(len(t)): k = (min(t[i], t[(i + 1) % len(t)]), max(t[i], t[(i + 1) % len(t)])); e[k] = e.get(k, 0) + 1
    p = q['P'][sorted({i for k, c in e.items() if c == 1 for i in k})]; x, y = p[:, 0], .012 - p[:, 1]; R = np.hypot(x, y); m = (R < .11) & (p[:, 2] > HY + .44); a = np.arctan2(y, x)[m]; R = R[m]
    return lambda t: (lambda w: float((w * R).sum() / w.sum()) + out)(np.exp(-(np.angle(np.exp(1j * (a - t))) / .16) ** 2) + 1e-9)
def neckrim(name, a0, a1, n=60, in_=.0045, deep=0.):
    """The finished edge of a neck itself, all round, for a binding: the edge is first drawn into one clean line, and the cloth beside it goes along. deep: under the cloth instead, for the skin that goes on there. Returns the line, a little inside the edge, and the cloth it lies on."""
    q = PARTS[name]; P = q['P']; e = {}
    for t in tris4(q['F']):
        for i in range(len(t)): k = (min(t[i], t[(i + 1) % len(t)]), max(t[i], t[(i + 1) % len(t)])); e[k] = e.get(k, 0) + 1
    b = np.array(sorted({i for k, c in e.items() if c == 1 for i in k})); y = .012 - P[:, 1]; b = b[(np.hypot(P[b, 0], y[b]) < .11) & (P[b, 2] > HY + .44)]; a = np.arctan2(y[b], P[b, 0])
    def line(t, V=P, w=.13): g = np.exp(-(np.angle(np.exp(1j * (a - t))) / w) ** 2) + 1e-9; return (g[:, None] * V[b]).sum(0) / g.sum()
    M = np.zeros_like(P); M[b] = np.array([line(t) for t in a]) - P[b]; E = edges(q['F']); D = np.stack([smooth_field(M[:, k], E, len(P), 10, .5, np.isin(np.arange(len(P)), b).astype(float)) for k in range(3)], 1); I = np.zeros_like(P); ib = np.isin(np.arange(len(P)), b)
    for u, v in ((E[:, 0], E[:, 1]), (E[:, 1], E[:, 0])): g = ib[u] & ~ib[v]; np.add.at(I, u[g], P[v[g]] - P[u[g]])
    I /= np.maximum(np.linalg.norm(I, axis=1, keepdims=True), 1e-9); q['P'] = P + D; s = Surf(q['P'], q['F'], q['W']); o = []
    for t in np.linspace(a0, a1, n): w = line(t, I); o.append(line(t) + w / max(np.linalg.norm(w), 1e-6) * in_); m = s.near(o[-1])[1]; o[-1] = o[-1] - m * deep
    return o, s
def stayed(*names, r0=.074, r1=.165):
    """Round the neck the cloth stays with the chest when an arm goes up: every layer there alike, so none comes through the next."""
    for m in names:
        q = PARTS[m]; P, W = q['P'], q['W'].copy(); k = ((1 - sstep(r0, r1, np.hypot(P[:, 0], P[:, 1] - .012))) * sstep(.36, .42, P[:, 2] - HY))[:, None]; h = W[:, [J['head']]] * k; W = W * (1 - k); W[:, 1:2] += k - h; W[:, [J['head']]] += h; q['W'] = W
def beside(p): k = 'L' if p[0] > 0 else 'R'; d = p - JP['a' + k]; s = d @ AX[k]; return s < -.004 or np.linalg.norm(d - AX[k] * s) > .064   # on the trunk, not on the arm
def neckline(name, r=.076, n=44, a0=0, a1=2 * PI): surf = Surf(PARTS[name]['P'], PARTS[name]['F']) if isinstance(name, str) else name; return [np.array([x, y, .7 + HY - (surf.ray(np.array([x, y, .7 + HY]), np.array([0, 0, -1.]), .4) or .215)]) for a in np.linspace(a0, a1, n + 1) for q in [r(a) if callable(r) else r] for x, y in [(np.cos(a) * q, .012 - np.sin(a) * q)]]
def post(edge=None, z=-.012, n=44, low=.476):
    """The neck below the head pack's own, which draws in soon after the jaw: from a little inside that neck down into the coat, or, with an open neck, on into the slope of the shoulders as far as the neckline `edge` (points all round). It turns with the head as much as the neck above it does."""
    nk = neck_(); s = RIG['bind'][RIG['names'].index('head')][0]; jh = JP['head'][2] - HY; A = np.arange(n) / n * 2 * PI; rows = []; ys = (.006, -.002, -.009, -.015)
    R = [np.array([nk(jh + y * s, a, z) for a in A]) for y in ys]; R = [cyc(np.interp(A, A[q > 0], q[q > 0], period=2 * PI), 2, 2) for q in R]; R = [np.minimum(q, R[-1] + .0010) for q in R]; at = lambda r, h: np.array([B(np.cos(a) * q, h, z + np.sin(a) * q) for a, q in zip(A, r)])
    for y, r, d in zip(ys, R, (.0040, .0022, .0008, -.0002)): rows.append(at(r - d, jh + y * s))
    r, h = R[-1] + .0002, jh + ys[-1] * s
    if edge is None:
        for t in np.linspace(.15, 1, 6): rows.append(at(r + .12 * (h - low) * t, h + (low - h) * t))
    else:
        e = np.array(edge); bk = sstep(.012, .045, e[:, 1]); e[:, :2] *= (1 - .30 * bk)[:, None]; e[:, 2] = e[:, 2] * (1 - bk) + (HY + .456) * bk; ae = np.arctan2(-e[:, 1] - z, e[:, 0]) % (2 * PI); o = np.argsort(ae); E = np.stack([np.interp(A, ae[o], e[o, k], period=2 * PI) for k in range(3)], 1); P0 = rows[-1]; out = (E - np.array([0, -z, 0])) * [1, 1, 0]; out /= np.linalg.norm(out, axis=1)[:, None]; H = (P0[:, 2] - E[:, 2])[:, None]; D = np.linalg.norm((E - P0)[:, :2], axis=1)[:, None]
        for t in np.linspace(.12, 1, 9): b = 1 - t; rows.append(P0 * b ** 3 + (P0 - [0, 0, 1] * H * .55) * 3 * b * b * t + (E - out * D * .5 + [0, 0, 1] * H * .12) * 3 * b * t * t + E * t ** 3)
    P, F = grid(np.array(rows)); F = outward(P, F, np.array([0, -z, 0]) + P * [0, 0, 1]); y = (P[:, 2] - HY - jh) / s; W = W0(len(P)); W[:, J['head']] = np.clip((y + .050) / .069, 0, 1); W[:, 1] = 1 - W[:, J['head']]; k = np.repeat(np.arange(len(rows)), n); a = np.tile(A, len(rows))
    N = calm_normals(P, F, 6, .5); m = (.7 * np.clip((y + .055) / .03, 0, 1))[:, None]; N = N * (1 - m) + np.stack([np.cos(a), -np.sin(a), 0 * a], 1) * m; N /= np.linalg.norm(N, axis=1)[:, None]      # lit as one post, like the neck above
    return add('neck', P, F, 'skin', W, N=N, K=np.ones(len(P)), L=np.where(k < 4, 0, 1.), S=np.clip(.5 + (y - nk.chin + .012 + .036 * (1 - np.sin(a)) ** 1.15) / .020, 0, 1))      # the shade the jaw throws ends in one curve that runs round the neck
def throat(surf, r, col, deep=(), lap=0.):
    """The inside of an open neck: without it one looks past the neck into nothing. `deep`: more rows further in, for a neck that may be thin. `lap`: it begins this many times further out, under the cloth, whose clean edge then lies on it; at the same height the two cut each other into teeth."""
    p = np.array(neckline(surf, r, a1=2 * PI * 43 / 44, n=43) if np.isscalar(r) else r); c = np.array([0, .012]); rows = []
    for k, d in (((1.02, -.0016), (.95, .001)) if not lap else ((1.0, .0035), (.95, .0040))) + ((.84, .012), (.62, .034), *deep): q = p.copy(); q[:, :2] = c + (p[:, :2] - c) * k; q[:, 2] -= d; rows.append(q)
    if lap: q = np.array(neckline(surf, r * lap, a1=2 * PI * 43 / 44, n=43)); q[:, 2] -= .0055; rows.insert(0, q)
    P, F = grid(np.array(rows)); F = F if normals(P, F)[44:88, 2].mean() > 0 else F[:, ::-1]; return add('throat', P, F, col, surf.weights(P), S=np.ones(len(P)), L=np.zeros(len(P)))
def tuck(coat, collar, dip=.010, top=.405, vee=9):
    """A coat climbs the neck nearly as steeply as the collar that stands in it, and two such faces cut each other to rags. What lies behind the collar is drawn in out of its way, so the one line left is the foot of the collar; and round the neck the cloth takes the light as one calm form."""
    q, c = PARTS[coat], PARTS[collar]['P']; P = q['P']; z0 = c[:, 1].mean(); ang = lambda p: np.arctan2(p[:, 1] - z0, p[:, 0]); rad = lambda p: np.hypot(p[:, 0], p[:, 1] - z0); ac, rc, hc = ang(c), rad(c), c[:, 2] - HY; hid = np.zeros(len(P), bool); near = np.where((P[:, 2] - HY > hc.min() - .012) & (rad(P) < rc.max() + .02))[0]; n = 0
    for i in near:
        d = np.abs(np.angle(np.exp(1j * (ac - ang(P[i:i + 1])[0])))) * .06; e = np.hypot(d, hc - (P[i, 2] - HY)); k = e < .009
        if not k.any(): continue
        r = rad(P[i:i + 1])[0]; R_ = rc[k].max(); g = r - R_; m = float(1 - sstep(.000, .008, g)) * float(sstep(hc.min() - .010, hc.min() + .002, P[i, 2] - HY))
        if m > 0: k2 = max(min(r, R_) - dip * m, .044) / r; k2 = 1 - (1 - k2) * m; P[i, 0] *= k2; P[i, 1] = z0 + (P[i, 1] - z0) * k2; n += 1
    N = smooth_field(q['N'], edges(q['F']), len(P), 14, .6); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); w = sstep(top, top + .05, P[:, 2] - HY)[:, None]; N = q['N'] * (1 - w) + N * w; q['N'] = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); s_ = Surf(PARTS[collar]['P'], PARTS[collar]['F'])
    for i in np.where((P[:, 2] - HY > hc.min() + .004) & (rad(P) < rc.max() + .01))[0]:      # only what the collar covers from outside, and a margin of it stays
        v = (P[i] - [0, z0, 0]) * [1, 1, 0]; v /= max(np.linalg.norm(v), 1e-9); hid[i] = all(s_.ray(P[i], d / np.linalg.norm(d), .05) is not None for d in (v, v + [0, 0, .7], v - [0, 0, .5])) or (P[i, 2] - HY > hc.min() + .030 and rad(P[i:i + 1])[0] < np.interp(P[i, 2] - HY, np.sort(hc), rc[np.argsort(hc)]) - .004)
    f = q['F']; hid = smooth_field((~hid).astype(float), edges(f), len(P), 3, .9) < .02; hid |= (P[:, 2] - HY > vee + .003) & (P[:, 1] < z0) & (np.abs(P[:, 0]) < .026) & (rad(P) < np.interp(P[:, 2] - HY, np.sort(hc), rc[np.argsort(hc)]) + .002); ok = np.array([any(not hid[i] for i in x if i >= 0) for x in f]); u = np.unique(f[ok][f[ok] >= 0]); r = np.full(len(P), -1); r[u] = np.arange(len(u)); q['C'] = q['C'][ok]; q['F'] = np.where(f[ok] >= 0, r[f[ok]], -1); m_ = len(P)
    for k in list(q):
        if k not in ('F', 'C') and q[k] is not None and len(q[k]) == m_: q[k] = np.asarray(q[k])[u]
    # the foot of the collar takes the light as the coat it stands in does: where the two cross there is then nothing to see
    g = PARTS[collar]; G_ = g.get('N'); G_ = normals(g['P'], g['F']) if G_ is None else np.array(G_, float); cp, cn = q['P'], q['N']; o_ = Surf(cp, q['F']); u_ = c - [0, z0, 0]; u_[:, 2] = 0; u_ /= np.maximum(np.linalg.norm(u_, axis=1, keepdims=True), 1e-9); lo = c[[o_.ray(p, v, .06) is not None and p[2] - HY < hc.min() + .055 for p, v in zip(c, u_)]]; hf = np.array([np.linalg.norm(lo - p, axis=1).min() for p in c]) if len(lo) else c[:, 2] * 0 + 9; w = 1 - sstep(.003, .020, hf); s_ = np.where(w > 0)[0]; hc2 = 0
    for i in s_:
        d = np.linalg.norm(cp - c[i], axis=1); k = np.argsort(d)[:24]; e = np.exp(-(d[k] / .010) ** 2) + 1e-9; m = (cn[k] * e[:, None]).sum(0); m /= max(np.linalg.norm(m), 1e-9)
        if G_[i] @ m < -.1: continue
        v = G_[i] * (1 - w[i]) + m * w[i]; G_[i] = v / max(np.linalg.norm(v), 1e-9); hc2 += 1
    g['N'] = G_; print('collar: foot lit as the coat', hc2)
    print('collar: tucked', n, 'faces left out', int((~ok).sum()))
def armhole(name, surf, k, bare, col, w=.0055, th=.003):
    ax = AX[k]; n = hole_dir(k); return band(name + k, round_path(surf, JP['a' + k] + ax * bare - n * w * .8, n), surf, w, th, col, n=44)
def lapel(name, surf, s, end, col, w=.0145, th=.0045, lift=0., neck=.499, start=-1.57):
    """A collar that comes round the back of the neck, over the shoulder beside it, and crosses to the belt at angle `end`."""
    m = lambda a: a if s > 0 else PI - a; e = end; return band(name, [B(np.cos(m(a)) * q, neck + h, np.sin(m(a)) * q * .95 - .012) for a, q, h in ((start, .070, .005), (-.7, .070, .005), (.1, .069, .004), (.66, .072, -.010))] + T(surf, (m(1.0), neck - .058), (m(PI / 2 - (PI / 2 - .98) * .42), neck - .145), (m(PI / 2 + (e - PI / 2) * .42), neck - .245), (m(e), .118)), surf, w, th, col, n=64, lift=lift, L=.7)
def closing(surf, col, S=((1.39, .478), (1.18, .455), (.80, .425), (.52, .37), (.42, .29), (.43, .20), (.46, .115)), w=.0062, toggles=3, knob=None, name='closing', bar=(.013, .0030)):
    """How a jacket is done up: over the chest to one side and down, held by a few toggles."""
    p = T(surf, *S); band(name, p, surf, w, .0032, col, n=56, lift=.0024, smooth=12); c = curve(p, 60); out = []
    for i in np.linspace(13, 48, toggles).astype(int): a, n, _, _ = surf.near(c[i]); t = c[i + 1] - c[i]; t /= np.linalg.norm(t); x = np.cross(n, t); q, f = rope([a + n * .0050 - x * bar[0], a + n * .0068, a + n * .0050 + x * bar[0]], [bar[1]] * 6 + [bar[1] * 1.45] * 4 + [bar[1]] * 6, n=16, m=7); out.append((q, f, PAL[knob or col]))
    if out: P, F, C = join(*out); add(name + 'T', P, F, C, surf.weights(P), N=calm_normals(P, F, 1, .3), L=np.full(len(P), .6))
def yoke(P): return .010 * np.exp(-((np.abs(P[:, 0]) - .066) / .034) ** 2) * sstep(.40, .47, P[:, 2] - HY)      # the muscle that runs from the neck to the shoulder
def shoulders(r=.0415, s1=.13):
    """Smaller shoulders that slope, for somebody whose arms are bare to the top. Called before anything is cut, as `stoop` is: the ball of the joint is made r thick, and coat and arm are both cut from what is left. `ball` in `shell` narrows only the coat, and the arm comes through it."""
    P = D_['P'].copy(); aw = np.clip(armw(D_['W']), 0, 1); E = edges(D_['F'])
    for k in 'LR': s = (P - JP['a' + k]) @ AX[k]; o = JP['a' + k] + AX[k] * np.maximum(s, 0)[:, None]; d = P - o; R = np.maximum(np.linalg.norm(d, axis=1), 1e-6); m = np.clip(aw * 1.6, 0, 1) * sstep(s1, .05, s) * (P[:, 0] * JP['a' + k][0] > 0); m = smooth_field(m, E, len(m), 3, .5); P = o * m[:, None] + (d * np.minimum(1, r / R)[:, None]) * m[:, None] + P * (1 - m)[:, None]
    D_['P'] = P; start({k: D_[k] for k in ('P', 'F', 'W', 'tag')})
def fitted(gap=.0065, elbow=.0028, sleeve=.004, tuck=None, flare=None, w=1.):
    """How far a coat stands off the body: a little more at the elbow, less where a glove goes over it, more at the end of a short sleeve."""
    def f(P, s, a):
        g = gap + elbow * a * np.exp(-((s - .262) / .05) ** 2) + sleeve * a * sstep(.02, .12, s) + yoke(P) * w
        if tuck: g = g - (gap + sleeve - .002) * a * sstep(tuck - .010, tuck + .010, s)
        if flare: g = g + a * flare[1] * sstep(flare[0] - .10, flare[0], s)
        return g
    return f
def jacket_skirt(surf, legs, hem, col='coat', trim='th', flare=(.046, .046), fl=1., h0=.058, band=.012, over=None, length=None, split=.10, wide=1.38, side=.24, back=.012, sides=(True, True), clear=.014, lay=.0, cape=False, names='skirt', round_=.02, lining=None, hung=True, rise=.0):
    """The part of a coat below the belt, cut like the hero's: two fronts that meet a little off the middle, and a back that lies under them at the sides."""
    L = length or max(.28, .08 - hem); F = lambda s: [((lambda a: a if s > 0 else PI - a)(a), w, g * fl, st) for a, w, g, st in ((.28, .27, .013, .04), (.92, .22, .011, .08))]; ed = lambda u: hem + round_ * max(0, 1 - 4 * (1 - u)) ** 2
    hang(names + 'L', surf, -side, PI / 2 + split, ed, col, trim, flutes=F(1), legs=legs, flare=flare, h0=h0, band=band, over=over, length=L, sides=(False, sides[1]), clear=clear, lay=lay, lining=lining, hung=hung, rise=rise); hang(names + 'R', surf, PI + side, PI / 2 + split * .55, ed, col, trim, flutes=F(-1), legs=legs, flare=flare, h0=h0, band=band, over=over, length=L, sides=(False, sides[1]), lay=lay - .003, clear=clear, lining=lining, hung=hung, rise=rise)
    hang(names + 'B', surf, PI - .30, 2 * PI + .30, lambda u: hem - .004 + back * np.cos((u - .5) * PI), col, trim, flutes=[(PI + a, w, g * fl, s) for a, w, g, s in ((.5, .30, .012, .05), (1.25, .28, .015, .0), (1.95, .30, .013, .08), (2.7, .26, .011, .04))], front=False, legs=legs, flare=flare, h0=h0, band=band, sides=(False, False), lay=lay - .006, over=over, length=L * (3 if cape else 1), clear=clear, lining=lining, hung=hung, rise=rise)
def tied(surf, col, h, L, x=.012, r=.0050, z=.452, out=None, on=.53): cord('tie', surf, col, h, r); p = knot('tieknot', surf, col, x, h, r=(.0115, .0125, .0100), ears=1); tails('ties', p, col, L, out=out, z=z, on=on)
def strap(name, path, surf, w, th, col, over=0., n=52):
    """A band of folded cloth with a thickness of its own: it bends with what it lies on, and goes flat under other cloth at both ends. over: how far it rises where it crosses another, half way."""
    c = curve(path, n); q = []; nn = []
    for p in c: a, m, _, _ = surf.near(p); q.append(a); nn.append(m)
    q, nn = np.array(q), np.array(nn)
    for _ in range(4): nn[1:-1] = (nn[:-2] + nn[1:-1] * 2 + nn[2:]) / 4; q[1:-1] = (q[:-2] + q[1:-1] * 2 + q[2:]) / 4
    nn /= np.linalg.norm(nn, axis=1, keepdims=True); t = np.linspace(0, 1, n); X = np.cross(nn, np.gradient(q, axis=0)); X /= np.linalg.norm(X, axis=1, keepdims=True); k = sstep(.05, .16, t); G = np.zeros((n, 9, 3)); sec = [(-1, -.35), (-1.02, .45), (-.84, .90), (-.42, 1.0), (0, 1.06), (.42, 1.0), (.84, .90), (1.02, .45), (1, -.35)]
    for i in range(n):
        for j, (u, h) in enumerate(sec): a, _, _, _ = surf.near(q[i] + X[i] * u * w); G[i, j] = a + nn[i] * ((h * th + over * np.exp(-((t[i] - .5) / .13) ** 2)) * k[i] + .0008 - .0035 * (1 - k[i]))
    P, F = grid(G, False); F = F if (normals(P, F) * np.repeat(nn, 9, 0)).sum() > 0 else F[:, ::-1]; cf = np.tile(np.arange(8), n - 1); return add(name, P, F, np.where((cf == 0) | (cf == 7), PAL[col + ':45'], PAL[col]), surf.weights(P), N=calm_normals(P, F, 1, .3), L=np.full(len(P), .8))
def calves(t0, t1=3, name='calves', tags=(256, 257, 288, 316, 317, 318, 319, 320, 321, 322)):
    P, F, W = D_['P'], D_['F'], D_['W']; c = P[F].mean(1)[:, 2]; ok = np.isin(D_['tag'], tags) & (c < ty(t0)) & (c > ty(t1)); F = F[ok]; u = np.unique(F); r = np.full(len(P), -1); r[u] = np.arange(len(u)); q = P[u].copy(); q[:, 2] = np.maximum(q[:, 2], .010); return add(name, q, r[F], 'skin', W[u], K=np.ones(len(u), int))
def sandals(col='boot', strap=None, sole='sole', th=.013):
    f = D_['F'][np.isin(D_['tag'], [288, 316, 317, 318, 319, 320, 321, 322])]; ft = Surf(D_['P'], f, D_['W']); q = D_['P'][np.unique(f)]; parts = []; n = 40
    for s in (1, -1):
        p = q[(q[:, 0] * s > 0) & (q[:, 2] < .035)]; c = (p.max(0) + p.min(0)) / 2; A_ = np.arange(n) / n * 2 * PI; R = np.array([max(((p[:, :2] - c[:2]) @ np.array([np.cos(a), np.sin(a)])).max(), .02) for a in A_]); R2 = np.array([min(R[j] / max(np.cos(A_[j] - a), .2) for j in range(n) if np.cos(A_[j] - a) > .2) for a in A_]); R2 = cyc(R2, 1, 2) + .0035      # the outline of the foot
        G = np.array([[[c[0] + np.cos(a) * r * k, c[1] + np.sin(a) * r * k, z] for a, r in zip(A_, R2)] for k, z in ((.02, .0006), (.94, .0006), (1, .0030), (1.012, th * .55), (1, th - .0012), (.95, th), (.02, th - .0010))]); P, F = grid(G); parts.append((P, outward(P, F, c * [1, 1, 0] + [0, 0, th / 2]), np.repeat([PAL[sole]] * 4 + [PAL[col]] * 2, n)))
    P, F, C = join(*parts); W = W0(len(P)); W[P[:, 0] > 0, J['tL']] = 1; W[P[:, 0] <= 0, J['tR']] = 1; add('soles', P, F, C, W, N=calm_normals(P, F, 1, .3))
    for k, s in (('L', 1), ('R', -1)):
        heel, toe = q[:, 1].max(), q[:, 1].min(); a = lambda t: np.array([s * .088, heel + (toe - heel) * t, .030]); band('strapA' + k, round_path(ft, a(.66), (0, -1, .15), m=36, far=.09), ft, .0068, .0036, strap or col, n=36, smooth=1); band('strapB' + k, round_path(ft, a(.40) + [0, 0, .016], (0, -.75, .66), m=36, far=.09), ft, .0055, .0036, strap or col, n=36, smooth=1); band('strapC' + k, round_path(D_['body'], B2(s * .080, ANK + .012, -.012), (0, 0, 1), m=32, far=.08), D_['body'], .0055, .0036, strap or col, n=32, smooth=1)
def opening(x0, h0, x1, h1):
    """Cuts a coat open in front along two lines, from (x0, h0) at the throat to (x1, h1) at the belt."""
    r = []
    for s in (1, -1): d = np.array([s * (x1 - x0), 0, h1 - h0]); n = np.cross(d, [0, 1., 0]); n = n if n[0] * s < 0 else -n; r.append((B(s * x0, h0, 0), n, (lambda s: lambda c: c[1] < -.01 and c[0] * s > -1e-6 and c[2] > HY + .02)(s)))
    return r
def line_on(surf, s, x0, h0, x1, h1, n=14, out=.004): return [on_front(surf, s * (x0 + (x1 - x0) * t + out), h0 + (h1 - h0) * t) for t in np.linspace(0, 1, n)]
def tape(name, path, surf, w, th, col, n=80, lift=.0010, calm=8, paint=None, line=True, wide=6, by=None):
    """A band sewn on that keeps one clean edge. It is laid on what is really there (the folded cloth, not the pattern it was cut by), as high all across as the highest point under it near by, so nothing of the cloth comes through and no edge waves."""
    c = curve(path, n)
    for _ in range(3):
        q, nn = zip(*[surf.near(p)[:2] for p in c]); q, nn = np.array(q), np.array(nn); c = q.copy()
        for _ in range(3): c[1:-1] = (c[:-2] + c[1:-1] * 2 + c[2:]) / 4
    q = c; nn = np.array([by.near(p)[1] for p in q]) if by else nn      # by: the pattern it was cut from says which way is out, where the edge of the cloth is turned in
    for _ in range(calm * 2): nn[1:-1] = (nn[:-2] + nn[1:-1] * 2 + nn[2:]) / 4
    nn /= np.linalg.norm(nn, axis=1, keepdims=True); X = np.cross(nn, np.gradient(q, axis=0)); X /= np.linalg.norm(X, axis=1, keepdims=True); us = np.linspace(-1, 1, wide + 1); H = np.zeros((n, wide + 1))
    for i in range(n):
        for j, u in enumerate(us): h = surf.ray(q[i] + X[i] * u * w + nn[i] * .030, -nn[i], .060); H[i, j] = .030 - h if h is not None else -.004
    H = np.maximum(H, (H.max(1, keepdims=True) * 2 + H) / 3); H = np.max([np.roll(H, k, 0) if 0 else np.concatenate([H[:1]] * max(k, 0) + [H[max(-k, 0):n - max(k, 0)]] + [H[-1:]] * max(-k, 0)) for k in (-2, -1, 0, 1, 2)], 0)
    for _ in range(calm): H[1:-1] = (H[:-2] + H[1:-1] * 2 + H[2:]) / 4
    us = np.concatenate([[-1 - .0016 / w, -1], us[1:-1], [1, 1 + .0016 / w]]); H = np.concatenate([H[:, :1], H, H[:, -1:]], 1) ; T_ = np.full(len(us), th); T_[[0, -1]] = 0; T_[[1, -2]] = th * .80; G = q[:, None] + X[:, None] * us[None, :, None] * w + nn[:, None] * (H + T_ + lift)[:, :, None]; m = len(us)
    P, F = grid(G, False); F = F if (normals(P, F) * np.repeat(nn, m, 0)).sum() > 0 else F[:, ::-1]; cf = np.tile(np.arange(m - 1), n - 1); rf = np.repeat(np.arange(n - 1), m - 1); C = np.full(len(F), PAL[col]); C = paint(rf, cf, C) if paint else C
    if line: C[(cf == 0) | (cf == m - 2)] = PAL['line']
    return add(name, P, F, C, surf.weights(P), N=calm_normals(P, F, 2, .5), L=np.full(len(P), .8))
def binding(sf, nk, x0, h0, x1, h1, w, th, col, n=130, out=.007):
    """The bound edge of a coat worn open: one tape, up one side, round the neck, down the other. Two bands meeting at the neck show their ends and sink into the cloth there."""
    side = lambda s: line_on(sf, s, x0, h0, x1, h1, n=18, out=out)[2:]; q = PARTS['coat']; return tape('coatneck', [*side(-1)[::-1], *nk, *side(1)], Surf(q['P'], q['F'], q['W']), w, th, col, n=n, by=sf)
