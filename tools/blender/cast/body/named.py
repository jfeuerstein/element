"""Five more of the named people: Jin, Liang, Una, Somi, Sanna. Their trade is in the clothes, and no outline is like another's. The garments come from folk.py and town.py; what only they wear is made here."""
from folk import *
from town import bib, bow, crossed, few, only, relabel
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
        o = c[i] - np.array([0, .012, c[i][2]]); o /= np.linalg.norm(o); u = np.cross(T_[i], o); t = i / (n - 1); r = r0 * (.62 + .38 * np.sin(np.clip(t, .04, .96) * PI) ** .5)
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
# ---- one by one
def jin():
    """Stoker once, cook now. Bare arms and furnace gloves from the ship; over the vest a long canvas apron on crossed bands, a sweat cloth round the neck, a copper ladle at the hip. Eleven stitches on the bib, one for each of the crew still listed."""
    sf = shell('coat', fitted(.0090, sleeve=.001), 60, drop=-.006); coat('coat', sf, 'coat', bare=.030, hem=.082, S=pulls(sf, 0), hole=.069, nape=-.004); s = wrapped(sf, .0130, 'coat:25', share=.60)[0]      # arms this thick, crossed, fold a coarser shoulder over itself
    for k in 'LR': armhole('armhole', sf, k, .030, 'trim', w=.0060); gauntlet('glove', k, .296, .492, 'glove', flare=.019, edge='trim')
    hands('skin', -.030, name='arms', kind=1); hands('glove', .478, .0022, name='hands')
    legs = trousers('trousers', 'pants', 'gather', size=.0165, full=1.14); shoes('boots', 'boot', 'heavy', top=1.27, trim='boot:30', band=.022, wide=1.08, shaft=[(a, b * 1.10, c * 1.08) for a, b, c in people_().TALL])
    girdle('belt', sf, 'coat:40', .070, .102, gap=.005, bulge=.001, out=True, n=48); jacket_skirt(sf, legs, -.178, trim='th', flare=(.040, .042), band=.013, fl=1.2, h0=.066); kw = dict(legs=legs, h0=.070, hung=True)
    bib('bib', sf, 'under', a=.70, h1=.392, trim='trim', top=.50); hem = dn(1.52); hang('apron', sf, F_ - .94, F_ + .94, lambda u: hem + .075 * abs(2 * u - 1) ** 5, 'under', 'trim', flutes=[(F_ - .62, .24, .013, .05), (F_ - .08, .24, .012, .12), (F_ + .52, .24, .015, .03)], flare=(.060, .060), sides=(True, True), lay=.012, over=70, length=.60, band=.012, **kw)
    [PARTS.pop('bibS' + k) for k in 'LR']; q = PARTS['bib']; q['P'] = q['P'] + normals(q['P'], q['F'])[:len(q['P']) // 2].repeat(1, 0)[np.tile(np.arange(len(q['P']) // 2), 2)] * .0035; m = [(lambda a: a), (lambda a: PI - a)]
    for i, g in ((0, 1), (1, -1)): tape('bibS' + 'LR'[i], [*T(sf, (m[i](F_ - .40), .380), (m[i](F_ - .58), .427)), B(g * .096, .480, .012), B(g * .090, .490, -.030), *T(sf, (m[i](2 * PI - .92), .400), (m[i](2 * PI - 1.30), .300), (m[i](2 * PI - 1.80), .200), (m[i](2 * PI - 2.10), .098))], s, .0095, .0040, 'trim', n=56, lift=.0010 + .0036 * (1 - i), wide=4)
    girdle('strings', PS('coat', 'belt', 'bib'), 'under:20', .071, .101, gap=.0090, bulge=.003, out=True, n=56, S=WOUND(.070, .101)); bow('bow', Surf(sf.P, sf.F, sf.W), 'under:20', .086, kw, L=(-.150, -.210)); slim('trousers')
    hidden('lapelL', lambda P: P[:, 1] > .000); PARTS.pop('belt'); under('coat', 'bib')
    strokes_('tally', PS('bib'), [((x, .322), (x + .0016, .342)) for x in np.concatenate([np.arange(6) * .0085 - .052, np.arange(5) * .0085 + .010])], .0017, 'trim', lift=.0008)
    towel(sf, PS('coat', 'bib', 'bibSL', 'bibSR'), 'under+20', 'trim'); ladle(PS('skirtL', 'skirtR', 'skirtB', 'strings', 'apron'), PI + .26, .096, -.190); lean_(lambda P: (P[:, 2] > HY + .112) & (P[:, 2] < HY + .42) & (P[:, 1] > .030), trousers=.42, boots=.36, arms=.58, hands=.65, apron=.72, skirtL=.65, skirtR=.65, skirtB=.65, gloveL=.6, gloveR=.6)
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
def people_(): import people; return people
def faced(*names):
    """Thinning can turn a triangle over, and then the black outline shows through it: every face looks the way its points do."""
    for n in names:
        q = PARTS[n]; f = q['F']
        N = q['N'] if q.get('N') is not None else normals(q['P'], f)      # hanging cloth has no directions yet: its neighbours are the measure
        v = np.where(f >= 0, f, f[:, :1]); a = q['P'][v]; m = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]); bad = (m * N[v].mean(1)).sum(1) < 0; f[bad] = np.where(f[bad, 3:] >= 0, f[bad][:, [3, 2, 1, 0]], np.concatenate([f[bad][:, [2, 1, 0]], f[bad, 3:]], 1)) if f.shape[1] == 4 else f[bad][:, ::-1]
def lean_(seen_=None, **k): marks(); MARK.clear(); seen_ and hidden('marks', seen_); [(thin(n, v), faced(n)) for n, v in k.items()]      # folds are drawn on the full cloth first
CAST = dict(
    jin=dict(wear=jin, armfree=-.05, need=('coat', 'trousers', 'skirtL', 'skirtR', 'skirtB', 'apron', 'bib', 'boots', 'gloveL'), body=dict(waist=.92, t=.04, arm=1.10, fore=1.10, thigh=1.02, calf=1.04, hand=1.06, trunk=[(-.12, 1.04, 1.0, 1.02), (.0, 1.06, 1.04, 1.02), (.10, 1.08, 1.12, 1.02), (.20, 1.06, 1.12, 1.04), (.32, 1.04, 1.06, 1.06), (.45, 1.04, 1.02, 1.06)], armline=[(0, 1.10), (.10, 1.08), (.20, 1.0), (.262, .98), (.31, 1.08), (.38, 1.06), (.48, 1.0)])),
    liang=dict(wear=liang, armfree=.40, need=('coat', 'trousers', 'skirt', 'boots', 'sleeveL', 'sleeveR'), body=dict(waist=.96, t=.55, arm=.80, fore=.80, thigh=.80, calf=.84, hand=.98, trunk=[(-.12, .90, .92, .94), (.0, .90, .92, .94), (.10, .94, .92, .96), (.20, .96, .92, .98), (.36, .98, .90, 1.0)], armline=[(0, 1.02), (.08, .98), (.18, .92), (.262, .90), (.32, .95), (.42, 1.0), (.5, 1.0)])),
    una=dict(wear=una, armfree=.17, two=True, need=('coat', 'trousers', 'gown', 'skirtF', 'skirtB', 'boots', 'cuffL', 'belt'), body=dict(waist=.84, t=.92, arm=.86, fore=.88, thigh=.88, calf=.90, hand=1.0, trunk=[(-.12, 1.0, 1.0, 1.0), (.0, 1.0, 1.0, 1.02), (.10, 1.02, 1.02, 1.14), (.18, 1.02, 1.02, 1.16), (.27, 1.0, 1.0, 1.04), (.36, 1.0, .98, 1.0)])),
)
