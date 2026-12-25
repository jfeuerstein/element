"""Five more of the named people: Jin, Liang, Una, Somi, Sanna. Their trade is in the clothes, and no outline is like another's. The garments come from folk.py and town.py; what only they wear is made here."""
from folk import *
from town import bib, bow, crossed, few, only, relabel, stocky
import town
F_ = PI / 2
def tape(name, path, surf, w, th, col, n=80, lift=.0010, calm=8, paint=None, line=True, wide=6):
    """A band sewn on that keeps one clean edge. It is laid on what is really there (the folded cloth, not the pattern it was cut by), as high all across as the highest point under it near by, so nothing of the cloth comes through and no edge waves."""
    c = curve(path, n)
    for _ in range(3):
        q, nn = zip(*[surf.near(p)[:2] for p in c]); q, nn = np.array(q), np.array(nn); c = q.copy()
        for _ in range(3): c[1:-1] = (c[:-2] + c[1:-1] * 2 + c[2:]) / 4
    q = c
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
def wrapped(sf, w, col='tn', low=((1.62, .262), (1.80, .354), (2.10, .435)), end=2.02, only_=False, share=.42):
    """A wrapped front: one bound band from under the crossing, up, along the edge of the neck itself and down over the other side; the shirt between and the inside of the neck. The coat is thinned here, before anything is sewn on it. only_: no band, just the neck: another one will run there. Returns the coat and the line of its neck."""
    m = lambda h: np.interp(h, [.300, .354, .441, .500], [0, .020, .052, .064]); q = PARTS['coat']; f = q['F']; c = q['P'][np.where(f >= 0, f, f[:, :1])].mean(1); h = c[:, 2] - HY; q['C'] = np.where((h > .300) & (np.abs(c[:, 0]) < m(h)) & (c[:, 1] < .0), PAL['under'], q['C'])
    nk, s = neckrim('coat', PI - .40, 2 * PI + .40, 44, in_=w * .68); throat(s, neckrim('coat', 0, 2 * PI * 43 / 44, 44, in_=.004, deep=.002)[0], 'under:45'); post(neckrim('coat', 0, 2 * PI, 45, in_=.007, deep=.0035)[0]); rim_ = neckrim('coat', -.30, PI + .30, 40, in_=.0030)[0]; thin('coat', share); faced('coat'); s = PS('coat')
    tape('shirtneck', rim_, s, .0042, .0026, 'under+35', n=40, lift=.0004, wide=2)
    if not only_: tape('lapelL', T(sf, *low) + list(nk) + T(sf, (1.03, .435), (1.33, .354), (1.76, .254), (end, .118)), s, w, .0040, col, n=110)
    return s, list(nk)
def leaned(name, surf, h0, h1, far=.0060):
    """A belt is a straight tube, a back is not: from h0 up to h1 it leans in until it stands no further than far off the coat."""
    q = PARTS[name]; k = sstep(h0, h1, q['P'][:, 2] - HY)
    for i in np.flatnonzero(k > 0):
        c, n, _, _ = surf.near(q['P'][i]); e = (q['P'][i] - c) @ n; q['P'][i] -= n * max(e - far, 0) * k[i]
    q['N'] = calm_normals(q['P'], q['F'], 2, .4)
# ---- small things people carry on them
def rigid(name, parts, hips=.92, **k):
    """A hard thing on the belt: it goes with the hips and never bends."""
    P, F, C = join(*parts); W = W0(len(P)); W[:, 0] = hips; W[:, 1] = 1 - hips; return add(name, P, F, C, W, **{**dict(N=calm_normals(P, F, 1, .3), L=np.full(len(P), .85)), **k})
def tube(a, b, r0, r1, n=10, m=5):
    """A round stick from a to b, closed at both ends."""
    a, b = np.array(a, float), np.array(b, float); d = (b - a) / np.linalg.norm(b - a); x = np.cross(d, [0, 0, 1.] if abs(d[2]) < .9 else [0, 1., 0]); x /= np.linalg.norm(x); y = np.cross(d, x); An = np.arange(n) / n * 2 * PI; rows = [(0, .02), (0, .85), (.03, 1)] + [(t, 1) for t in np.linspace(.2, .8, m - 3)] + [(.97, 1), (1, .85), (1, .02)]
    G, P, F = lathe(lambda i, j: a + (b - a) * rows[i][0] + (x * np.cos(An[j]) + y * np.sin(An[j])) * (r0 + (r1 - r0) * rows[i][0]) * rows[i][1], range(len(rows)), range(n)); return P, outward(P, F)
def side_of(surf, a, hs, least=0.):
    """How far out hanging cloth comes anywhere between two heights, at one angle: whatever hangs over it hangs there."""
    d = B2(np.cos(a), 0, np.sin(a)); q = [surf.ray(B(0, h, 0) + d * .7, -d, .7) for h in np.linspace(*hs, 9)]; return max([.7 - x for x in q if x is not None] + [least])
def ladle(surf, a, h0, h1, col='#b9793f', r=.045):
    """Hung by its hook over the apron string, the bowl looking out."""
    d = B2(np.cos(a), 0, np.sin(a)); s = B2(-np.sin(a), 0, np.cos(a)); R = side_of(surf, a, (h0, h1 - .03)) + .010; up = np.array([0, 0, 1.]); at = lambda h, o=0.: B(0, h, 0) + d * (R + o); q = [(*rope([at(h0 - .012, -.010), at(h0 + .012, -.004), at(h0 + .014, .006), at(h0 - .01, .008), at((h0 + h1) / 2, .004), at(h1 + r * .95, .006), at(h1 + r * .55, .012)], [.0036] * 4 + [.0044] * 14 + [.0062] * 6, n=24, m=7, up=s), PAL[col])]
    c = at(h1, .022); ax = d * .95 + up * .30; ax /= np.linalg.norm(ax); e1 = s; e2 = np.cross(ax, e1); n = 20; An = np.arange(n) / n * 2 * PI; rows = [(.02, -1.)] + [(np.sin(t), -np.cos(t)) for t in np.linspace(.3, PI / 2, 6)] + [(1.05, .06), (.96, .07)] + [(.93 * np.sin(t), -.93 * np.cos(t)) for t in np.linspace(PI / 2, .3, 6)] + [(.02, -.93)]; G, P, F = lathe(lambda i, j: c + (e1 * np.cos(An[j]) + e2 * np.sin(An[j])) * r * rows[i][0] + ax * r * .62 * rows[i][1], range(len(rows)), range(n)); m = normals(P, F)[:n * 7]; F = F if (m * (P[:n * 7] - c)).sum() > 0 else F[:, ::-1]; ri = np.repeat(np.arange(len(rows) - 1), n); q.append((P, F, np.where(ri >= 8, PAL[col + ':35'], np.where(ri == 7, PAL[col + '+25'], PAL[col])))); rigid('ladle', q)
def towel(sf, over, col, stripe, L=(.285, .245)):
    """A cloth rolled round the neck against the sweat, both ends hanging down in front."""
    n, m, r0 = 44, 12, .0235; an = np.linspace(PI / 2 + .52, 2 * PI + PI / 2 - .52, n); top = lambda x, y: .7 - (sf.ray(np.array([x, y, .7 + HY]), np.array([0, 0, -1.]), .4) or .215); c = []
    for a in an: q = .086 + .004 * abs(np.cos(a)); x, y = np.cos(a) * q, .010 - np.sin(a) * q; c.append([x, y, HY + max(top(x, y), top(x * 1.12, y * 1.12)) + r0 * .62])
    c = np.array(c); [c.__setitem__(slice(1, -1), (c[:-2] + c[1:-1] * 2 + c[2:]) / 4) for _ in range(6)]; T_ = np.gradient(c, axis=0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True); G = np.zeros((n, m, 3))
    for i in range(n):
        o = c[i] - np.array([0, .012, c[i][2]]); o /= np.linalg.norm(o); u = np.cross(T_[i], o); t = i / (n - 1); r = r0 * (.62 + .38 * np.sin(np.clip(t, .04, .96) * PI) ** .5) * (.06 if i in (0, n - 1) else 1)      # the ends are closed: into an open one the black outline is seen
        for j in range(m): b = j / m * 2 * PI; G[i, j] = c[i] + (o * np.cos(b) * .92 + u * np.sin(b) * 1.06) * r * (1 + .13 * np.cos(3 * b + 7 * t))
    P, F = grid(G); F = outward(P, F, np.repeat(c, m, 0)); W = W0(len(P)); W[:, 1] = 1; add('towel', P, F, col, W, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .85))
    for i, (s, k) in enumerate(((1, 'L'), (-1, 'R'))):
        p = [c[0 if s < 0 else -1] + [0, -.004, -.004], *[on_front(over, s * x, h) for x, h in ((.050, .440), (.052, .400), (.049, .350), (.047, L[i]))]]; band('towel' + k, p, over, .0225, .0070, col, n=26, lift=.0062)
        for j, g in enumerate((.022, .036)): band(f'towel{k}{j}', [on_front(over, s * .0485 + x, L[i] + g) for x in (-.0215, 0, .0215)], over, .0036, .0016, stripe, n=8, lift=.0130)
def strokes_(name, surf, L, w, col, lift=.001):
    """Short stitches on a cloth, each from one place to another (across, height)."""
    q = []
    for i, (a, b) in enumerate(L): band('_s', [on_front(surf, *(np.array(a) * (1 - t) + np.array(b) * t)) for t in (0, .5, 1)], surf, w, .0014, col, n=5, lift=lift); d = PARTS.pop('_s'); q.append((d['P'], d['F'], d['C'], d['W']))
    P, F, C = join(*[x[:3] for x in q]); add(name, P, F, C, np.concatenate([x[3] for x in q]), N=calm_normals(P, F, 1, .3), L=np.full(len(P), .8))
def forewrap(name, k, s0, s1, col='wrap', turns=8, gap=.0042, n=30):
    """A strip of cloth wound round the forearm: every turn lies on the one before it, slanting."""
    ax, o, f = armf(k); An = np.arange(n) / n * 2 * PI; bd = D_['body']; L = s1 - s0; pr = ((0, -.0002), (.10, .0026), (.80, .0020), (.90, -.0006)); ss = [(0, -.004)] + [((i + u) / turns, e) for i in range(turns) for u, e in pr] + [(1, .0016), (1.0, -.006)]; m = len(ss); R0 = np.array([cyc(np.array([bd.ray(JP['a' + k] + ax * (s0 + L * u), o * np.cos(a) + f * np.sin(a), .12) or .03 for a in An]), 2, 2) for u, _ in ss]); G = np.zeros((m, n, 3))
    for i, (u, e) in enumerate(ss):
        for j, a in enumerate(An): G[i, j] = JP['a' + k] + ax * (s0 + L * u + (.0045 * np.sin(a + .8) if 0 < i < m - 1 else .0045 * np.sin(a + .8))) + (o * np.cos(a) + f * np.sin(a)) * (R0[i, j] * .7 + R0[i].mean() * .3 + gap + e)
    P = G.reshape(-1, 3); F = np.array([[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(m - 1) for j in range(n)]); c = JP['a' + k] + np.outer((P - JP['a' + k]) @ ax, ax); q = slice(n * 4, n * 9); F = F if (normals(P, F)[q] * (P - c)[q]).sum() > 0 else F[:, ::-1]; ri = np.repeat(np.arange(m - 1), n); C = np.where((ri % 4 == 0) & (ri > 0) & (ri < m - 2), PAL[col + ':50'], PAL[col]); add(name + k, P, F, C, fore_w(P, k), N=calm_normals(P, F, 1, .4), L=np.full(len(P), .9))
def drawn_up(name, share, h0=.045, edge=0.):
    """A closed skirt whose hem does not run level: share(angle) is how much of its length each thread keeps. Its points, its weights and where each point hangs (hung.ts) go together. edge: so much above the hem keeps its height, or the trim gets thin where the cloth is drawn up most."""
    q = PARTS[name]; P = q['P']; k = share(np.arctan2(-P[:, 1], P[:, 0])); h = P[:, 2] - HY; L = h0 - h.min(); d = np.maximum(h - h.min() - edge, 0) / (L - edge); P[:, 2] = HY + np.where(h < h0, h0 - L * k + np.minimum(h - h.min(), edge) + d * (L * k - edge), h); H = P[:, 2] - HY; q['G'][:, 1] = TOP - P[:, 2]      # how long the piece is (the last number) is told once for all of it, and stays
    hip = np.minimum(np.interp(H / LEG, [-.373, -.273, -.173, -.073, .027, .077], [.05, .17, .22, .44, .87, 1]), .6); l = sstep(-.11, .11, P[:, 0]); W = W0(len(P)); W[:, 0] = hip; W[:, J['lL']] = (1 - hip) * l; W[:, J['lR']] = (1 - hip) * (1 - l); q['W'] = W; q['N'] = None if q.get('N') is None else calm_normals(P, q['F'], 5, .5)
def painted(name, base, col, where):
    """Other cloth in the same piece: where(angle, height) picks the faces that are now of the colour base."""
    q = PARTS[name]; c = q['P'][np.where(q['F'] >= 0, q['F'], q['F'][:, :1])].mean(1); q['C'] = np.where((q['C'] == PAL[base]) & where(np.arctan2(-c[:, 1], c[:, 0]), c[:, 2] - HY), PAL[col], q['C'])
def tucked(name, deep=.052, frm=.50):
    """Cloth pulled up through a belt falls over it as a pouch: its lower edge turns back in and is not seen."""
    q = PARTS[name]; P = q['P']; n = len(P) // 2; h = P[:, 2] - HY; a = np.arctan2(-P[:, 1], P[:, 0]); lo = np.array([h[:n][np.abs(a[:n] - x) < .06].min() for x in a[:n]]); s = np.clip((h[:n].max() - h[:n]) / np.maximum(h[:n].max() - lo, 1e-3), 0, 1); k = np.tile(np.sin(np.clip((s - frm) / (1 - frm), 0, 1) * PI / 2 - PI / 2) + 1, 2); P -= np.stack([np.cos(a), -np.sin(a), np.zeros(len(a))], 1) * (k * deep)[:, None]
def around_(a, b): return np.abs((a - b + PI) % (2 * PI) - PI)
def book(surf, a, h, w=.056, t=.074, out=.040):
    """A fat notebook on a cord from the sash, stuffed with loose slips."""
    d = B2(np.cos(a), 0, np.sin(a)); x = B2(-np.sin(a), 0, np.cos(a)); up = np.array([0, 0, 1.]); X = x * np.cos(.10) + up * np.sin(.10); U_ = up * np.cos(.10) - x * np.sin(.10); c = B(0, h, 0) + d * (side_of(surf, a, (h - t, h + t)) + out)
    def bl(o, r, col, n=8., seg=16, rings=8, tilt=0.): Q, F = blob(np.zeros(3), r, seg, rings, n=n); A_ = X * np.cos(tilt) + U_ * np.sin(tilt); V_ = U_ * np.cos(tilt) - X * np.sin(tilt); P = c + X * o[0] + U_ * o[1] + d * o[2] + Q[:, 0:1] * A_ + Q[:, 2:3] * V_ - Q[:, 1:2] * d; return P, outward(P, F), PAL[col]
    q = [bl((.002, 0, 0), (w * .93, t * .95, .0125), '#ece2cb'), bl((0, 0, .0135), (w, t, .0026), 'leather'), bl((0, 0, -.0135), (w, t, .0026), 'leather'), bl((-w * .97, 0, 0), (.0040, t, .0145), 'leather:30'), bl((w * .30, 0, 0), (.0055, t * 1.03, .0172), 'sash')]
    q += [bl((x0, y0, z0), (.0095, .024, .0012), col, 6., 12, 6, ti) for x0, y0, z0, col, ti in ((-.030, t * 1.00, .004, '#f6f0e0', .10), (-.008, t * 1.10, -.003, '#f6f0e0', -.16), (.030, t * 1.02, .002, 'sash', .22), (w * 1.02, t * .45, .005, '#f6f0e0', PI / 2 - .2), (w * 1.05, -t * .12, -.004, 'trim', PI / 2 + .12), (w * 1.00, -t * .60, .002, '#f6f0e0', PI / 2 + .3))]
    e = c + U_ * t * .96 - X * w * .5; q += [(*rope([B(0, .080, 0) + d * (side_of(surf, a, (.07, .09)) + .004) + x * s * .016, e + U_ * .020 + d * .006 + X * s * .006, e + d * .002], .0032, n=10, m=6), PAL['leather:40']) for s in (-1, 1)]; rigid('book', q, .92)
def rubbings(p0, p1, paper='#ece2cb', coal='#55505a'):
    """Rolls of paper pushed through the back of the sash: charcoal rubbings of one carved line, taken again and again."""
    a, b = np.array(p0), np.array(p1); ax = b - a; L = np.linalg.norm(ax); ax /= L; e1 = np.cross(ax, B2(0, 0, 1.)); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1); q = []
    for x, z, r, u, v, tilt in ((-.019, .004, .0185, .0, .93, -.05), (.017, -.004, .0165, .07, 1.0, .05), (.002, -.029, .0150, .13, .84, .01)):
        g = ax + e1 * tilt; g /= np.linalg.norm(g); o = a + e1 * x + e2 * z + ax * L * u; l = L * (v - u); n = 14; An = np.arange(n) / n * 2 * PI; rows = [(.05, .02), (.05, .62), (.0, .80), (.0, .97), (.012, 1.)] + [(t, 1.) for t in (.12, .16, .30, .34, .46, .60, .64, .80, .84)] + [(.988, 1.), (1., .97), (1., .80), (.95, .62), (.95, .02)]
        G, P, F = lathe(lambda i, j: o + g * l * rows[i][0] + (e1 * np.cos(An[j]) + e2 * np.sin(An[j])) * r * rows[i][1] * (1 + .05 * (An[j] / 2 / PI)), range(len(rows)), range(n)); m = o + np.outer((P - o) @ g, g); k = slice(n * 5, n * 9); F = F if (normals(P, F)[k] * (P - m)[k]).sum() > 0 else F[:, ::-1]; ri = np.repeat(np.arange(len(rows) - 1), n); C = np.where(np.isin(ri, (5, 7, 11)), PAL[coal], PAL[paper]); C = np.where((ri < 2) | (ri >= len(rows) - 3), PAL[paper + ':50'], C); q.append((P, F, C))
    c = a + ax * L * .5 - e2 * .006; q.append((*rope([c + (e1 * np.cos(t) * .041 + e2 * np.sin(t) * .034) for t in np.arange(20) / 20 * 2 * PI], .0042, m=6, closed=True), PAL['sash:20'])); rigid('rubbings', q, .75)
def bedroll(surf, path, r=.043, col='#b7a27c', dark='#6e4450', n=104, m=14, ties=(.0, .36, .66)):
    """A blanket rolled up and worn from one shoulder to the other hip, tied end to end there. A few stripes go round it, the free edge of the cloth runs along it. The path starts and ends at the hip."""
    c = np.array(sling(surf, path, n + 1, out=r * .84))[:-1]
    for _ in range(6): c = (np.roll(c, 1, 0) + c * 2 + np.roll(c, -1, 0)) / 4
    d_ = np.linalg.norm(np.roll(c, -1, 0) - c, axis=1); l = np.concatenate([[0], np.cumsum(d_)[:-1]]); t = l / d_.sum(); near = lambda x, w: np.exp(-(((t - x + .5) % 1 - .5) / w) ** 2); top = np.exp(-((c[:, 2] - HY - .50) / .06) ** 2); R = r * (1 - .20 * top) * (1 - .30 * sum(near(x, .013) for x in ties)) * (1 + .12 * near(0, .05)); T_ = np.roll(c, -1, 0) - np.roll(c, 1, 0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True); mid = c.mean(0); an = np.arange(m) / m * 2 * PI; G = np.zeros((n + 1, m, 3))
    for i in range(n): d = c[i] - mid; d = d - T_[i] * (d @ T_[i]); d /= np.linalg.norm(d); x = np.cross(T_[i], d); G[i] = c[i] + (d * np.cos(an)[:, None] * .94 + x * np.sin(an)[:, None] * 1.05) * R[i] * (1 + .035 * np.cos(3 * an + 5 * t[i]))[:, None]
    G[n] = G[0]; P, F = grid(G); F = outward(P, F, np.repeat(np.concatenate([c, c[:1]]), m, 0)); ri, ci = np.repeat(np.arange(n), m), np.tile(np.arange(m), n); u = np.minimum.reduce([np.abs((t[ri] - x + .5) % 1 - .5) for x in (.18, .51, .83)]) * d_.sum(); C = np.full(len(F), PAL[col]); C = np.where(ci == 2, PAL[col + ':45'], C); C = np.where((u < .010) | (u > .021) & (u < .042), PAL[dark], C)
    h = P[:, 2] - HY; W = W0(len(P)); W[:, 1] = sstep(.02, .24, h); W[:, 0] = 1 - W[:, 1]; add('bedroll', P, F, C, W, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .85))
    q = []; tt = np.arange(18) / 18 * 2 * PI
    for x in ties:
        for o in ((-.0048, .0048) if x == 0 else (0,)): i = int(np.argmin(np.abs((t - x + .5) % 1 - .5))); d = c[i] - mid; d = d - T_[i] * (d @ T_[i]); d /= np.linalg.norm(d); y = np.cross(T_[i], d); q.append((*rope([c[i] + T_[i] * o + (d * np.cos(z) * .94 + y * np.sin(z) * 1.05) * R[i] * 1.04 for z in tt], .0046, m=6, closed=True), PAL['leather:30']))
    d = c[0] - mid; d[2] = 0; d /= np.linalg.norm(d); s = np.cross([0, 0, 1.], d); up = np.array([0, 0, 1.]); p = c[0] + d * R[0] * 1.10; q += [(*blob(p, (.0095, .0095, .0080), 12, 8), PAL['leather:30'])] + [(*rope([p, p + s * g * .014 + d * .012 - up * .016, p + s * g * .026 + d * .014 - up * .050, p + s * g * .024 + d * .010 - up * k], .0034, n=10, m=6), PAL['leather:30']) for g, k in ((1, .105), (-1, .078))]
    P, F, C = join(*q); h = P[:, 2] - HY; W = W0(len(P)); W[:, 1] = sstep(.02, .24, h); W[:, 0] = 1 - W[:, 1]; add('rollties', P, F, C, W, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .85)); return c, R, t
def keepsake(p, d, x, col='#c4472f', L=(.085, .062)):
    """A child's ribbon tied round something: a knot, two small loops, two ends."""
    up = np.array([0, 0, 1.]); parts = [(*blob(p, (.0095, .0095, .0075)), PAL[col])]
    for s in (1, -1): Q, F = blob(np.zeros(3), (.0165, .0085, .0050), 14, 8); A_ = x * s * .92 + up * .30; A_ /= np.linalg.norm(A_); V_ = np.cross(d, A_); P = p + A_ * .0205 + Q[:, 0:1] * A_ + Q[:, 2:3] * V_ - Q[:, 1:2] * d; parts.append((P, outward(P, F), PAL[col]))
    for s, l in zip((1, -1), L):
        n = 9; G = np.zeros((n, 5, 3)); tt = np.linspace(0, 1, n)
        for i, t in enumerate(tt): m = p - up * l * t + x * s * (.006 + .016 * t) + d * (.004 + .004 * np.sin(4 * t + s)); G[i] = [m + x * u * (.0055 + .0035 * t) + up * (abs(u) * .007 * t ** 6) for u in (-1, -.5, 0, .5, 1)]
        P, F = grid(G, False); F = F if (normals(P, F) @ d).mean() > 0 else F[:, ::-1]; PP, FF, CC, _ = cloth2(P, F, col, .0028, col + ':30', soft=(1, .3)); parts.append((PP, FF, CC))
    P, F, C = join(*parts); W = W0(len(P)); W[:, 1] = 1; add('keepsake', P, F, C, W, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .85))
def gourd(surf, a, h, r=.037, col='#a8682f'):
    """A bottle gourd with a wooden stopper, on a cord from the belt."""
    d = B2(np.cos(a), 0, np.sin(a)); s = B2(-np.sin(a), 0, np.cos(a)); up = np.array([0, 0, 1.]); ax = up * .97 + s * .24; ax /= np.linalg.norm(ax); e1 = np.cross(ax, s); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1); c = B(0, h, 0) + d * (side_of(surf, a, (h - r, h + r * 1.6)) + r * .92); n = 18; An = np.arange(n) / n * 2 * PI
    prof = [(-1.0, .02), (-.97, .30), (-.80, .66), (-.45, .94), (0, 1.0), (.40, .88), (.78, .56), (1.02, .42), (1.28, .50), (1.58, .58), (1.85, .48), (2.05, .26), (2.20, .20), (2.21, .27), (2.44, .25), (2.46, .02)]; G, P, F = lathe(lambda i, j: c + (ax * prof[i][0] + (e1 * np.cos(An[j]) + e2 * np.sin(An[j])) * prof[i][1]) * r, range(len(prof)), range(n)); F = outward(P, F, c + np.outer((P - c) @ ax, ax)); ri = np.repeat(np.arange(len(prof) - 1), n); q = [(P, F, np.where(ri >= 12, PAL['leather:40'], np.where(ri == 7, PAL['trim'], PAL[col])))]
    e = c + ax * r * 1.04; q.append((*rope([B(0, .082, 0) + d * (side_of(surf, a, (.07, .09)) + .004), e + up * .03 + d * .012 - s * .012, e + d * r * .46], .0034, n=10, m=6), PAL['trim'])); rigid('gourd', q, .9)
# ---- one by one
def jin():
    """Stoker once, cook now. Bare arms and furnace gloves from the ship; over the vest a long canvas apron on crossed bands, a sweat cloth round the neck, a copper ladle at the hip. Eleven stitches on the bib, one for each of the crew still listed."""
    sf = shell('coat', fitted(.0090, sleeve=.001), 60, drop=-.006); coat('coat', sf, 'coat', bare=.030, hem=.082, S=pulls(sf, 0), hole=.069, nape=-.004); s = wrapped(sf, .0130, 'coat:25', share=.55)[0]; PARTS.pop('lapelL'); stocky('coat')      # arms this thick, crossed, fold a coarser shoulder over itself; the band of the neck lies under the towel
    for k in 'LR': armhole('armhole', sf, k, .030, 'trim', w=.0060); gauntlet('glove', k, .296, .492, 'glove', flare=.019, edge='trim')
    hands('skin', -.030, name='arms', kind=1); hands('glove', .478, .0022, name='hands')
    legs = trousers('trousers', 'pants', 'gather', size=.0165, full=1.14); shoes('boots', 'boot', 'heavy', top=1.27, trim='boot:30', band=.022, wide=1.08, shaft=[(a, b * 1.10, c * 1.08) for a, b, c in people_().TALL])
    girdle('belt', sf, 'coat:40', .070, .102, gap=.005, bulge=.001, out=True, n=48); jacket_skirt(sf, legs, -.178, trim='th', flare=(.040, .042), band=.013, fl=1.2, h0=.066); kw = dict(legs=legs, h0=.070, hung=True)
    bib('bib', sf, 'under', a=.70, h1=.392, trim='trim', top=.50); hem = dn(1.52); hang('apron', sf, F_ - .94, F_ + .94, lambda u: hem + .075 * abs(2 * u - 1) ** 5, 'under', 'trim', flutes=[(F_ - .62, .24, .013, .05), (F_ - .08, .24, .012, .12), (F_ + .52, .24, .015, .03)], flare=(.060, .060), sides=(True, True), lay=.012, over=70, length=.60, band=.012, **kw)
    [PARTS.pop('bibS' + k) for k in 'LR']; q = PARTS['bib']; q['P'] = q['P'] + normals(q['P'], q['F'])[:len(q['P']) // 2].repeat(1, 0)[np.tile(np.arange(len(q['P']) // 2), 2)] * .0035; m = [(lambda a: a), (lambda a: PI - a)]
    for i, g in ((0, 1), (1, -1)): tape('bibS' + 'LR'[i], [*T(sf, (m[i](F_ - .40), .380), (m[i](F_ - .58), .427)), B(g * .096, .480, .012), B(g * .090, .490, -.030), *T(sf, (m[i](2 * PI - .92), .400), (m[i](2 * PI - 1.30), .300), (m[i](2 * PI - 1.80), .200), (m[i](2 * PI - 2.10), .098))], s, .0095, .0040, 'trim', n=56, lift=.0010 + .0036 * (1 - i), wide=4)
    girdle('strings', PS('coat', 'belt', 'bib'), 'under:20', .071, .101, gap=.0090, bulge=.003, out=True, n=56, S=WOUND(.070, .101)); bow('bow', Surf(sf.P, sf.F, sf.W), 'under:20', .086, kw, L=(-.150, -.210)); slim('trousers')
    PARTS.pop('belt'); under('coat', 'bib')
    strokes_('tally', PS('bib'), [((x, .322), (x + .0016, .342)) for x in np.concatenate([np.arange(6) * .0085 - .052, np.arange(5) * .0085 + .010])], .0017, 'trim', lift=.0008)
    towel(sf, PS('coat', 'bib', 'bibSL', 'bibSR'), 'under+20', 'trim'); ladle(PS('skirtL', 'skirtR', 'skirtB', 'strings', 'apron'), PI + .26, .096, -.190); lean_(lambda P: (P[:, 2] > HY + .112) & (P[:, 2] < HY + .42) & (P[:, 1] > .030), trousers=.40, boots=.32, arms=.54, hands=.60, apron=.66, skirtL=.60, skirtR=.60, skirtB=.60, gloveL=.52, gloveR=.52)
def stole(sf, nk, col, ink_, w=.0205, L=(-.420, -.365), kw=None):
    """The measure of the office: a flat band round the neck, down both sides of the chest, under the belt and on to the knee, marked along its outer edge like the scale of a map. The two ends are not alike."""
    q = nk[4:-4]; p = T(sf, (F_ + .56, .100), (F_ + .53, .200), (F_ + .51, .300), (F_ + .56, .400), (F_ + .70, .450)) + q + T(sf, (F_ - .70, .450), (F_ - .56, .400), (F_ - .51, .300), (F_ - .53, .200), (F_ - .56, .100))
    tape('stole', p, PS('coat', 'lapelL', 'lapelR'), w, .0045, col, n=121, lift=.0012, calm=10, paint=lambda r, c, C: np.where((c >= 1) & (c <= 2) & (r // 2 % 2 == 0), PAL[ink_], C))
    for i, (sg, l) in enumerate(zip((1, -1), L)):
        m = F_ - sg * .335; nm = f'stole{"LR"[i]}'; hang(nm, sf, m - .150, m + .150, lambda u, l=l: l, col, None, flare=(.052, .052), sides=(False, False), lay=.016 + .002 * i, over=60, band=.006, **{**kw, 'length': .07 - l}); q = PARTS[nm]; k = len(q['P']) // 2; mid = q['P'][:, 0].mean(); q['G'][:, 0] = 70 + 30 * np.round(mid, 3); f = q['F']; fr = f.max(1) < k; c = q['P'][f[:, :3]].mean(1); e = sg * c[:, 0]; hi = np.quantile(e[fr], .66); q['C'] = np.where(fr & (e > hi) & (np.floor((c[:, 2] - HY + 1.) / .0225).astype(int) % 2 == 0), PAL[ink_], q['C']); print(nm, 'mid', mid, 'rows', fr.sum())
def pegs(surf, a, h, col='#b23a2c', case='leather'):
    """Survey pegs in a case at the back of the hip: they stand up slanting behind the elbow."""
    d = B2(np.cos(a), 0, np.sin(a)); s = B2(-np.sin(a), 0, np.cos(a)); up = np.array([0, 0, 1.]); R = side_of(surf, a, (h - .10, h + .05)) + .020; c = B(0, h, 0) + d * R; ax = up + d * .20 - s * .34; ax /= np.linalg.norm(ax); e1 = s - ax * (s @ ax); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1); q = []; An = np.arange(20) / 20 * 2 * PI; sq = lambda t: 1 / max(abs(np.cos(t)) ** 3.2 + abs(np.sin(t)) ** 3.2, .05) ** (1 / 3.2)
    rows = [(-.110, .02), (-.110, .86), (-.106, .98), (-.02, 1.0), (.040, 1.02), (.0405, 1.10), (.052, 1.10), (.053, .94), (.030, .90), (.030, .02)]; G, P, F = lathe(lambda i, j: c + ax * rows[i][0] + (e1 * np.cos(An[j]) * .040 + e2 * np.sin(An[j]) * .0185) * sq(An[j]) * rows[i][1], range(len(rows)), range(20)); m = normals(P, F)[60:80]; F = F if (m * (P[60:80] - c - ax * (-.02))).sum() > 0 else F[:, ::-1]; ri = np.repeat(np.arange(9), 20); q.append((P, F, np.where(ri >= 7, PAL[case + ':60'], np.where((ri >= 4) & (ri <= 6), PAL[case + ':30'], PAL[case]))))
    for i, (x, z, t, l) in enumerate(((-.026, .004, -.10, .205), (-.012, -.005, -.02, .235), (.002, .005, .03, .190), (.015, -.004, .09, .222), (.028, .004, .17, .175))):
        o = c + e1 * x + e2 * z + ax * .02; g = ax + e1 * t; g /= np.linalg.norm(g); top = o + g * (l - .02); q += [(*tube(o, top, .0052, .0062, 8, 5), PAL[col]), (*tube(top - g * .004, top + g * .013, .0082, .0070, 8, 4), PAL['under'])]
    rigid('pegs', q, .80)
def liang():
    """Assessor of Claims: ruled with a ruler. A narrow gown straight to the ankles, sleeves of an office, and over it the measure, a band marked like the scale of a map. Red survey pegs in a case behind the hip."""
    sf = still(shell('coat', fitted(.0080, sleeve=.003), 60, ball=.046)); coat('coat', sf, 'coat', end=.215, hem=.082, S=pulls(sf, .15), hole=.069, nape=-.004); s, nk = wrapped(sf, .0180, only_=True)
    tape('lapelR', T(sf, (1.60, .262), (1.80, .354), (2.12, .436)), s, .0105, .0030, 'coat:30', n=26, wide=4); tape('lapelL', T(sf, (1.02, .436), (1.33, .354), (1.70, .262), (2.02, .118)), s, .0105, .0030, 'coat:30', n=36, lift=.0036, wide=4)
    for k in 'LR': bell('sleeve', PS('coat'), k, 'coat', 'ts', s0=.198, s1=.452, wide=.062, deep=.104, back=.046, slant=.050, band=.020, flutes=.06); snug('cuff', k, .30, .474, 'under')
    hands('skin', .455, name='hands', kind=1); legs = trousers('trousers', 'pants', 'slim', full=.94, folds=0, size=.0165); shoes('boots', 'boot', 'slim', top=1.80, trim=None, long=1.03); hidden('trousers', lambda P: P[:, 2] < ty(1.0))
    girdle('belt', sf, 'sash', .072, .118, gap=.0125, bulge=.004, S=WOUND(.072, .118), out=True); rb = robe('skirt', sf, dn(1.90), 'coat', legs=legs, trim='trim', flare=(.028, .034), heavy=.006, deep=.011, hip=.006, band=.022, h0=.076); kw = dict(legs=legs, h0=.078, hung=True); stole(sf, nk, 'trim', 'under+20', kw=kw)
    calmback(.012, .002); pegs(PS('skirt', 'belt'), PI + 1.02, .085); lean_(skirt=.62, trousers=.5, boots=.5, hands=.8)
def rolls(surf, L, col='under+40'):
    """Rolled bandages in loops on the belt: (angle, height, half width, half height)."""
    q = []
    for a, h, r, hh in L: d = B2(np.cos(a), 0, np.sin(a)); c = B(0, h, 0) + d * (side_of(surf, a, (h - .012, h + .012)) + r * .80); up = np.array([0, 0, 1.]); q += [(*tube(c - up * hh, c + up * hh, r, r, 14, 6), PAL[col]), (*tube(c + up * (hh + .0002), c + up * (hh + .0010), r * .55, r * .5, 12, 4), PAL[col + ':35']), (*tube(c - up * hh * .42, c + up * hh * .30, r * 1.09, r * 1.09, 14, 5), PAL['ts'])]
    rigid('rolls', q, .55)
def jar(surf, a, h, r=.0215, col='#c98a2e', lid='under'):
    """A small jar with a cloth tied over it, on a loop from the belt."""
    d = B2(np.cos(a), 0, np.sin(a)); up = np.array([0, 0, 1.]); c = B(0, h, 0) + d * (side_of(surf, a, (h - .03, h + .02)) + r * .95); q = [(*blob(c, (r, r * 1.12, r), 16, 9, n=2.8), PAL[col]), (*blob(c + up * r * 1.05, (r * .98, r * .34, r * .98), 14, 7, n=2.4), PAL[lid]), (*tube(c + up * r * .72, c + up * r * .86, r * .92, r * .92, 14, 4), PAL['ts']), (*rope([c + up * r * 1.0, c + up * r * 1.45 - d * .003, c + up * r * 1.75 - d * .012], .0030, n=8, m=6), PAL['ts'])]; return q
def una():
    """Healer from the Floes. A short felt coat that stands out like a bell, over a long, very clean gown; sleeves turned up to the elbow with broad clean cuffs, forearms bare for washing. Rolled bandages and a jar of honey at the belt."""
    stoop(0, 0, 0, small=.020); g0 = fitted(.0105, sleeve=.006, elbow=.001); sf = still(shell('coat', g0, 60, ball=.044)); coat('coat', sf, 'coat', end=.226, hem=.080, S=few(sf, .20), hole=.069, nape=-.004); wrapped(sf, .0150)
    for k in 'LR': cuff('cuff', sf, k, .176, .240, 'under+40', gap=.0050, flare=.0060, fold=.0070, lining='under:40')
    hands('skin', .205, name='arms', kind=1); legs = trousers('trousers', 'pants', 'slim', full=.94, folds=0, size=.0165); shoes('boots', 'boot', 'slim', top=1.80, trim='trim', band=.010); hidden('trousers', lambda P: P[:, 2] < ty(1.0)); low = dn(1.84); hem = -.212
    robe('gown', sf, low, 'under+40', legs=legs, trim='trim', flare=(.036, .044), heavy=.022, deep=.015, hip=.004, band=.018); q = PARTS['gown']; k = len(q['P']) // 2; q['G'][:k, 0] = -82 + q['G'][:k, 0] * 0; q['G'][k:, 0] = -88; only('gown', q['P'][np.where(q['F'] >= 0, q['F'], q['F'][:, :1])][:, :, 2].min(1) - HY < hem + .075)
    FL = lambda g, d=0.: [(a + d, .30, g, s) for a, s in ((.30, .05), (.98, .02), (1.62, .08), (2.25, .03), (2.88, .06))]; kw = dict(legs=legs, h0=.078, hung=True, over=50, length=.30, band=.026, flare=(.108, .104)); hang('skirtF', sf, -.10, PI + .10, lambda u: hem, 'coat', 'th', flutes=FL(.012), sides=(False, False), lay=.008, **kw); hang('skirtB', sf, PI - .08, 2 * PI + .08, lambda u: hem - .003, 'coat', 'th', flutes=FL(.013, PI), front=False, sides=(False, False), lay=.006, **kw)
    b = girdle('belt', sf, 'sash', .070, .124, gap=.0090, even=.10, bulge=.005, S=WOUND(.070, .124), out=True); leaned('belt', PS('coat'), .080, .108); bs = PS('belt', 'coat'); rolls(bs, [(.16, .092, .0165, .0290), (.46, .090, .0180, .0320), (.77, .093, .0155, .0270)]); rigid('jar', jar(PS('belt', 'skirtF', 'skirtB'), PI - .30, .026, r=.0290), .8)
    p = knot('knot', PS('belt'), 'sash', -.036, .094, ears=1); tails('ends', p, 'sash', [(-.012, -.150, .0125, .0205, 1, .040, 0), (-.040, -.205, .0125, .0205, -1, .046, .004)], out=PS('skirtF'), on=.47); calmback(.012, .002); lean_(gown=.75, boots=.5, trousers=.5, arms=.62, skirtF=.75, skirtB=.75)
SWAG = lambda u: .036 - .165 * np.interp(np.clip(u, 0, 1), np.linspace(0, 1, 60), np.convolve(np.pad(np.interp(np.linspace(0, 1, 60), [0, .30, 1], [0, 1, 0]), 6, mode='edge'), np.hanning(13) / np.hanning(13).sum(), 'valid'))      # low at the hip, then one long slant up to the knot: a round edge in the middle of the front looks like a pocket
def somi():
    """Not a windhand; asked anyway. Somebody else's long robe, hitched up through the sash on one side to have a leg free for the stairs: there the trousers are rolled, the shin bare. Sleeves shoved up over wound forearms, a notebook that will not close, a hand broom in the back of the sash."""
    sf = still(shell('coat', fitted(.0105, sleeve=.007, elbow=.001), 60, ball=.044)); coat('coat', sf, 'coat', end=.226, hem=.080, S=few(sf, .30), hole=.069, nape=-.004); wrapped(sf, .0125, 'trim')
    for k in 'LR': cuff('cuff', sf, k, .172, .238, 'coat+22', gap=.0060, flare=.0050, fold=.0085, lining='coat:40'); forewrap('wrap', k, .302, .470)
    hands('skin', .205, name='arms', kind=1); legs = trousers('trousers', 'pants', 'loose', rows=[(-.12, .062), (.10, .0650), (.30, .0670), (.60, .0650), (.85, .0650), (1.02, .0670), (1.14, .0690), (1.22, .0700)], full=.96, folds=.7); calves(1.18); sandals()
    low = dn(1.80); up = lambda a: 1 - .38 * (.5 + .5 * np.cos(a - .12)); knee = .045 + (low - .045) * .62      # one plane cut through the skirt from the right shin to the left knee: a slant all round, no dent at one place
    robe('skirt', sf, low, 'coat', legs=legs, trim='trim', flare=(.044, .050), heavy=.020, deep=.018, hip=.006, band=.034, h0=.070, floor=knee - low + .10); drawn_up('skirt', up, edge=.060)
    hang('swag', sf, -1.05, 1.50, SWAG, 'coat', None, flutes=[(-.10, .24, .011, .0), (.36, .20, .015, .0), (.78, .18, .010, .0), (1.12, .20, .012, .0)], flare=(.170, .170), sides=(False, False), lay=.014, over=50, h0=.084, hung=True, legs=legs, length=.28, band=.006, lining='coat:35'); tucked('swag', .034)
    girdle('belt', sf, 'sash', .070, .124, gap=.0120, even=.10, bulge=.005, S=WOUND(.070, .124), out=True); leaned('belt', PS('coat'), .084, .112, .008); p = knot('knot', PS('belt'), 'sash', -.034, .096, ears=1); tails('ends', p, 'sash', [(-.020, -.160, .0125, .0205, 1, .034, 0), (-.048, -.225, .0125, .0205, -1, .040, .004)], out=PS('skirt'), on=.47)
    book(PS('skirt', 'belt', 'swag'), PI - .10, -.066, .056, .076); z = lambda x, h: B(x, h, 0) - B2(0, 0, side_of(PS('belt', 'coat'), -F_, (.06, .13)) + .026); rubbings(z(-.150, .040), z(.190, .185)); calmback(.010, .002); lean_(trousers=.55, arms=.56, calves=.50, skirt=.72, swag=.8)
def sanna():
    """Walked eleven days for her son's cough. Everything that could chafe is bound; the coat has been slept in, its hem is dusty and mended. A blanket rolled up from shoulder to hip, a gourd, and round the roll a ribbon that is not hers."""
    stoop(.005, .006, .004, small=.014); sf = still(shell('coat', fitted(.0085, sleeve=.003), 60, ball=.044)); coat('coat', sf, 'coat', end=.345, hem=.082, S=few(sf, .35), hole=.069, nape=-.004); s = wrapped(sf, .0135, 'coat:40')[0]
    for k in 'LR': cuff('cuff', sf, k, .322, .352, 'coat:40', gap=.0018, flare=.003, fold=.0028, lining='coat:50'); forewrap('wrap', k, .338, .474)
    hands('skin', .462, name='hands', kind=1); legs = trousers('trousers', 'pants', 'gather', full=.98); shins(); shoes('boots', 'boot', 'slim', trim='boot:30')
    low = dn(1.04); robe('skirt', sf, low, 'coat', legs=legs, trim='coat:40', flare=(.050, .054), heavy=.016, deep=.017, hip=.006, band=.014, h0=.066, floor=.10); drawn_up('skirt', lambda a: 1 - .020 * np.sin(5 * a + .6) - .016 * np.sin(9 * a + 2.) - .03 * np.exp(-(around_(a, 2.3) / .30) ** 2)); painted('skirt', 'coat', '#7a6870', lambda a, h: h < low + .095); painted('skirt', 'coat', '#4a4866', lambda a, h: (around_(a, 1.05) < .22) & (h < -.165) & (h > -.262))
    girdle('belt', sf, 'sash', .066, .116, gap=.0110, even=.10, bulge=.005, S=WOUND(.066, .116), out=True); leaned('belt', PS('coat'), .078, .104, .007); calmback(.010, .002); on = PS('coat', 'belt', 'lapelL')
    c, R, t = bedroll(on, [B(-.170, .040, .0), *T(sf, (PI - .50, .105), (F_ + .62, .195), (F_ + .10, .295), (F_ - .45, .405)), B(.088, .500, .030), B(.090, .505, -.030), *T(sf, (PI * 1.5 + .55, .420), (PI * 1.5 + .05, .310), (PI * 1.5 - .55, .190), (PI + .45, .100)), B(-.170, .040, .0)]); i = int(np.argmin(np.abs(t - .36))); d = B2(c[i][0] * 1.2, 0, 1.); d /= np.linalg.norm(d); keepsake(c[i] + d * R[i] * 1.22, d, np.cross([0, 0, 1.], d))
    gourd(PS('skirt', 'belt'), .42, -.050); lean_(boots=.5, trousers=.5, hands=.75, shinwrap=.62, skirt=.8)
def people_(): import people; return people
def faced(*names):
    """Thinning can turn a triangle over, and then the black outline shows through it: every face looks the way its points do."""
    for n in names:
        q = PARTS[n]; f = q['F']
        N = q['N'] if q.get('N') is not None else normals(q['P'], f)      # hanging cloth has no directions yet: its neighbours are the measure
        v = np.where(f >= 0, f, f[:, :1]); a = q['P'][v]; m = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]); bad = (m * N[v].mean(1)).sum(1) < 0; f[bad] = np.where(f[bad, 3:] >= 0, f[bad][:, [3, 2, 1, 0]], np.concatenate([f[bad][:, [2, 1, 0]], f[bad, 3:]], 1)) if f.shape[1] == 4 else f[bad][:, ::-1]
def lean_(seen_=None, **k): marks(); MARK.clear(); seen_ and hidden('marks', seen_); [(thin(n, v), faced(n)) for n, v in k.items()]      # folds are drawn on the full cloth first
SLIM_ = [(0, 1.04), (.08, 1.0), (.18, .93), (.262, .92), (.32, .97), (.42, 1.02), (.5, 1.0)]
CAST = dict(
    jin=dict(wear=jin, armfree=-.05, need=('coat', 'trousers', 'skirtL', 'skirtR', 'skirtB', 'apron', 'bib', 'boots', 'gloveL'), body=dict(waist=.92, t=.04, arm=1.10, fore=1.10, thigh=1.02, calf=1.04, hand=1.06, trunk=[(-.12, 1.04, 1.0, 1.02), (.0, 1.06, 1.04, 1.02), (.10, 1.08, 1.12, 1.02), (.20, 1.06, 1.12, 1.04), (.32, 1.04, 1.06, 1.06), (.45, 1.04, 1.02, 1.06)], armline=[(0, 1.10), (.10, 1.08), (.20, 1.0), (.262, .98), (.31, 1.08), (.38, 1.06), (.48, 1.0)])),
    liang=dict(wear=liang, armfree=.40, need=('coat', 'trousers', 'skirt', 'boots', 'sleeveL', 'sleeveR'), body=dict(waist=.96, t=.55, arm=.80, fore=.80, thigh=.80, calf=.84, hand=.98, trunk=[(-.12, .90, .92, .94), (.0, .90, .92, .94), (.10, .94, .92, .96), (.20, .96, .92, .98), (.36, .98, .90, 1.0)], armline=[(0, 1.02), (.08, .98), (.18, .92), (.262, .90), (.32, .95), (.42, 1.0), (.5, 1.0)])),
    una=dict(wear=una, armfree=.17, two=True, need=('coat', 'trousers', 'gown', 'skirtF', 'skirtB', 'boots', 'cuffL', 'belt'), body=dict(waist=.84, t=.92, arm=.86, fore=.88, thigh=.88, calf=.90, hand=1.0, trunk=[(-.12, 1.0, 1.0, 1.0), (.0, 1.0, 1.0, 1.02), (.10, 1.02, 1.02, 1.14), (.18, 1.02, 1.02, 1.16), (.27, 1.0, 1.0, 1.04), (.36, 1.0, .98, 1.0)])),
    somi=dict(wear=somi, armfree=.17, footfree=1.10, need=('coat', 'trousers', 'skirt', 'belt', 'cuffL', 'wrapL', 'soles'), body=dict(waist=.92, t=.55, arm=.80, fore=.84, thigh=.84, calf=.90, hand=1.0, trunk=[(-.12, .94, .96, .94), (.0, .94, .96, .94), (.12, .98, .98, .98), (.36, .98, .94, 1.0)], armline=SLIM_)),
    sanna=dict(wear=sanna, armfree=.42, need=('coat', 'trousers', 'skirt', 'boots', 'wrapL', 'belt', 'shinwrap'), body=dict(waist=.86, t=.90, arm=.80, fore=.82, thigh=.86, calf=.90, hand=.98, trunk=[(-.12, .96, .96, .98), (.0, .96, .96, .98), (.12, .98, .96, .98), (.36, .98, .94, 1.02)], armline=SLIM_)),
)
