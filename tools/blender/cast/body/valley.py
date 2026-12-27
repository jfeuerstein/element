"""Rilla, Sool, Jossa and Fen. Garments from the skin out, as in people.py; what only these wear stands first."""
from folk import *
from made import *
def skirt(sf, legs, hem, lap=.50, inner=-.22, trim='trim', flare=(.050, .056), band=.0135, fl=1., round_=.02, length=None, side=.24, h0=.058, lining=None, floor=.13, bottom=None, front=((.62, .36, .016, .04), (.55, .40, .015, .10)), back=((.70, .40, .017, .03), (2.05, .44, .018, .0)), dens=.76):
    """A skirt that goes round and laps in front: the left side over the right, as far past the middle as `lap` says (angles). inner below nought: the right side ends beyond the middle under it, above: it leaves a gap. bottom: a broad band of another colour along the hem. front, back: its few folds (angle from the side, width, depth, where it starts), plain cloth between them."""
    L = length or max(.28, .08 - hem); ed = lambda u: hem + round_ * max(0, 1 - 4 * (1 - u)) ** 2; kw = dict(legs=legs, flare=flare, h0=h0, length=L, lining=lining, hung=True, band=bottom or band, tw=band, dens=dens, wrap=lap > .2); (al, *l), (ar, *r) = front
    hang('skirtL', sf, -side, PI / 2 + lap, ed, 'coat', trim, flutes=[(al, l[0], l[1] * fl, l[2])], sides=(False, True), lay=.007, **kw); hang('skirtR', sf, PI + side, PI / 2 + inner, ed, 'coat', trim, flutes=[(PI - ar, r[0], r[1] * fl, r[2])], sides=(False, True), lay=-.003, over=0 if lap > .2 else None, **kw)      # the right one lies under the left round a raised thigh too
    hang('skirtB', sf, PI - .30, 2 * PI + .30, lambda u: hem - .004 + .012 * np.cos((u - .5) * PI), 'coat', trim, flutes=[(PI + a, w, g * fl, s) for a, w, g, s in back], front=False, sides=(False, False), lay=-.006, **kw)
    if floor and hem < -.40: underskirt('underskirt', ('skirtL', 'skirtR', 'skirtB'), hem + floor, 'coat:60')
    slim('trousers'); P = PARTS['trousers']['P']; h = P[:, 2] - HY; P[:, 1] -= .012 * sstep(.01, .05, P[:, 1]) * sstep(-.20, -.10, h)      # the seat keeps away from the back of the skirt
    hidden('trousers', lambda P: (P[:, 2] - HY < -.105) | (lap < 0) & (P[:, 1] < .02) & (np.abs(P[:, 0]) < .07))      # nor do they come through at the hip when a leg is raised: under a skirt they begin where its lining still hides them
def seen(x=.085, r=.10, h=.24, y=.030): hidden('shirt', lambda P: (P[:, 1] < .0) & (np.abs(P[:, 0]) < x) & (P[:, 2] > HY + h) | (P[:, 1] < y) & (np.hypot(P[:, 0], P[:, 1] - .012) < r) & (P[:, 2] > HY + .44))      # of a shirt under a coat only what the coat leaves to be seen, and none of it behind the neck
def blouse(r=.072, col='under+35'):
    """A shirt of which only the neck is ever seen."""
    un = still(shell('shirt', fitted(.0045), 50)); coat('shirt', un, 'under', bare=.02, hem=.20, hole=r - .001, S=(), marks_=False, soft=(9, .8)); band('shirtneck', neckline(un, r, a0=-.3, a1=PI + .3), un, .0050, .003, col, n=40); throat(un, r - .003, 'under:50'); post(neckline(un, lambda a: r - .003 - .018 * max(0, -np.sin(a)))); hidden('throat', lambda P: P[:, 1] < .012); return un
def crossed(un, gap=.010, col='tn', V=None, end=.17, gapw=dict(), pull=.15, lift=0., neck=.499, **k):
    """A coat that laps over in front, its two bound edges crossing over the shirt."""
    sf = still(shell('coat', fitted(gap, **gapw), 60)); v = wrap_neck(sf, un, **(V or {})); coat('coat', sf, 'coat', end=end, hem=.082, S=pulls(sf, pull), cuts=v, over=un, hole=.069, nape=(.026, .006), **k); under('shirt', 'coat'); settle('shirt', 'coat', .005, arm=.45); lapel('lapelR', sf, -1, 1.05, col, lift=lift, neck=neck); lapel('lapelL', sf, 1, 2.05, col, lift=lift + .0034, neck=neck); return sf
def openfront(un, gap=.0100, col='trim', gapw=dict(), end=.215, x=(.062, .505, .040, .06), w=.0100, hole=.072, **k):
    """A coat worn open: two straight edges with a broad binding, the shirt between them."""
    sf = still(shell('coat', fitted(gap, **gapw), 60, ball=.040)); coat('coat', sf, 'coat', end=end, hem=.082, S=pulls(sf, .15), cuts=opening(*x), over=un, hole=hole, nape=(-.020, .010), **k); under('shirt', 'coat', only=lambda p: np.hypot(p[0], p[1] - .012) > .087); settle('shirt', 'coat', .0065, arm=.45); nk = neckrim('coat', PI - .62, 2 * PI + .62)[0]; binding(sf, nk, x[0] - .004, x[1] + .008, x[2], .092, w, .0038, col)
    stayed('shirt', 'coat', 'shirtneck', 'coatneck', 'throat'); hidden('shirtneck', lambda P: (P[:, 1] < -.03) & (np.abs(P[:, 0]) < .056) | (P[:, 1] > .02)); seen(.070, .080, .05, 1.); return sf
def braces(un, col='sash', w=.0110):
    """Two bands that cross on the breast."""
    X_ = lambda s: [on_front(un, *q) for q in ((s * .064, .468), (s * .055, .446), (s * .029, .385), (-s * .004, .300), (-s * .029, .210), (-s * .041, .104))]; strap('crossA', X_(-1), un, w, .0060, col); strap('crossB', X_(1), un, w, .0060, col, over=.0060)
UP = [(1.55, .0440, .0480), (1.68, .0410, .0440), (1.80, .0378, .0415), (1.90, .0362, .0415), (2.0, .0345, .0440), (2.11, .034, .044)]
# ---- the one thing only this person wears
def clear_of(P, n, surf, gap=.004):
    """Moves a stiff thing out along n until none of it is in the cloth."""
    n = n / np.linalg.norm(n); q = [(.5 - h) for p in P for h in [surf.ray(p + n * .5, -n, .7)] if h is not None]; return P + n * (max(q) + gap) if q else P
def slope(surf, c, n, drop=.15):
    """Up along the cloth below c: a stiff thing lies on the slope of a skirt, or its foot sinks in."""
    q = [surf.ray(c - np.array([0, 0, y]) + n * .4, -n, .6) for y in (.04, drop)]; d = np.array([0, 0, drop - .04]) + n * (q[1] - q[0]); return d / np.linalg.norm(d)
def swings(name, P, F, C, x, on=.53, **k):
    """A stiff thing that hangs from the belt goes where the end of a sash would go, all of it by the one thread its foot lies on (.042, hung.ts)."""
    W = W0(len(P)); W[:, 0] = .4; W[:, J['lL']] = .6 * on; W[:, J['lR']] = .6 * (1 - on); y = TOP - P[:, 2]; low = float(np.mean(-P[y > y.max() - .02, 1])); G = [np.full(len(P), 70 + round(30 * x, 2)), y, np.full(len(P), .042), np.full(len(P), round(100 * y.max()) + round(low, 3))]
    add(name, P, F, C, W, G=np.stack(G, 1), N=calm_normals(P, F, 1, .2), **k)
def rides(name, P, F, C, surf, p, **k): add(name, P, F, C, np.tile(surf.weights(np.array([p])), (len(P), 1)), G=np.zeros((len(P), 4)), **k)      # stiff, with the belt
def bar_(a, b, w, t, up, n=2, cut=.18):
    """A squared piece of wood from a to b, w across and t thick, its edges taken off. w and t may run along it."""
    d = b - a; d = d / np.linalg.norm(d); u = up - d * (up @ d); u /= np.linalg.norm(u); v = np.cross(d, u); T_ = np.linspace(0, 1, n); f = lambda q, x: np.interp(x, np.linspace(0, 1, len(q)), q) if np.ndim(q) else q; ring = lambda c: [(1, 1 - c), (1 - c, 1), (-1 + c, 1), (-1, 1 - c), (-1, -1 + c), (-1 + c, -1), (1 - c, -1), (1, -1 + c)]; G = np.array([[a + (b - a) * x + u * p * f(w, x) / 2 + v * q * f(t, x) / 2 for p, q in ring(f(cut, x))] for x in T_]); P, F = grid(G); F = [tuple(q) for q in F] + [tuple(o + i for i in q) for o in (0, (n - 1) * 8) for q in ((0, 1, 2, 3), (0, 3, 4, 7), (4, 5, 6, 7))]; return P, F
def solid(P, F): c = P.mean(0); return [f if np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]]) @ (P[list(f)].mean(0) - c) > 0 else tuple(reversed(f)) for f in F]
def seedlings(belt, a=PI * 1.5 + .55, h=.066):
    """A bunch of seedlings for the next terrace, stuck in the back of the sash, blades up."""
    rng = np.random.default_rng(7); o = B2(np.cos(a), 0, np.sin(a)); p = T(belt, (a, h))[0] + o * .010; s = np.cross([0, 0, 1.], o); parts = []; up = np.array([0, 0, 1.])
    for i in range(11):      # the blades: narrow, folded along the middle, the outer ones bent over
        f = (i / 10 - .5) * 2; q = f + rng.uniform(-.12, .12); L = .275 - .070 * abs(f) + rng.uniform(-.02, .02); z = (i % 3 - 1) * .5; b = p + s * q * .011 + o * z * .010; n = 9; G = np.zeros((n, 3, 3))
        for j in range(n): t = j / (n - 1); c = b + up * L * (t - .16 * abs(q) * t * t) + s * q * (.040 * t + .100 * t * t) + o * (z * .020 * t + (.012 + .030 * (i % 4 == 1)) * t * t); w = .0078 * np.interp(t, [0, .25, .6, 1], [.55, .9, 1, .04]); e = s * np.cos(z * .9) + o * np.sin(z * .9); G[j] = c - e * w, c + np.cross(e, up) * w * .45, c + e * w
        P, F = grid(G, False); m = len(P); parts.append((np.concatenate([P, P]), [tuple(x) for x in F] + [tuple(x + m for x in reversed(x_)) for x_ in F.tolist()], PAL['#7fa646' if i % 3 else '#a3bf5a']))
    P, F = rope([p - up * .046 + s * .002, p - up * .020, p + up * .012, p + up * .040], np.interp(np.linspace(0, 3, 12), range(4), [.0085, .0125, .0125, .0110]), n=12, m=10); parts.append((P, F, PAL['#c9c98a']))
    for d in (.026, .032): q = np.arange(16) / 16 * 2 * PI; P, F = rope([p + up * d + (s * np.cos(x) + o * np.sin(x)) * .0128 for x in q], .0022, n=24, m=6, closed=True); parts.append((P, F, PAL['trim']))
    for i in range(6): x = s * np.cos(i) * .008 + o * np.sin(i) * .006; P, F = rope([p - up * .040 + x * .6, p - up * .058 + x * 1.6, p - up * (.070 + .012 * (i % 3)) + x * 2.4], np.linspace(.0028, .0006, 6), n=6, m=5); parts.append((P, F, PAL['#8a6a48']))
    P, F, C = join(*parts); rides('seedlings', P, F, C, belt, p - o * .010, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .95))
def tokens(belt, over, x=.098, h=.052):
    """A brass hoop of stall tokens: who has one, has a place in the market tonight."""
    c = on_front(belt, x, h); n = belt.near(c)[1]; n = B2(n[0], 0, -n[1]); n /= np.linalg.norm(n); up = slope(over, c, n, .12); s = np.cross(n, up); s /= np.linalg.norm(s); n = np.cross(up, s); r = .029; o = c - up * (r + .004) + n * .006; parts = [(*rope([o + (s * np.cos(q) + up * np.sin(q)) * r for q in np.arange(24) / 24 * 2 * PI], .0026, n=36, m=8, closed=True), PAL['#b8893a'])]
    for i, q in enumerate((-1.25, -.62, -.12, .50, 1.05)):
        d = s * np.sin(q) - up * np.cos(q); k = o + d * r; L = .056 + .012 * (i % 2); e = np.cross(d, n); lift = n * (.0045 * ((i % 3) - 1)); d = d * .8 - up * .35; d /= np.linalg.norm(d); e = np.cross(d, n); P, F = bar_(k - d * .008 + lift, k + d * L + lift, [.0150, .0200, .0215, .0200], .0050, e, n=6, cut=.30); parts.append((P, solid(P, F), PAL[('#a8703f', '#cf9f63', '#8b5533')[i % 3]])); y = k + d * L * .62 + lift + n * .0029; P, F = bar_(y - e * .0050, y + e * .0050, .0024, .0010, d, n=2); parts.append((P, solid(P, F), PAL['line']))
    P, F, C = join(*parts); P = clear_of(P, n, over, .006); swings('tokens', P, F, C, x, L=np.full(len(P), .95))
def slate(belt, over, x=.102, h=.060, w=.106, t=.130):
    """A school slate on a cord, the morning's count still on it: thirty-one."""
    c = on_front(belt, x, h + .012); n = belt.near(c)[1]; n = B2(n[0] * .5, 0, -n[1]); n /= np.linalg.norm(n); up = slope(over, c, n); s = np.cross(up, n); s /= np.linalg.norm(s); s = s if s[0] > 0 else -s; n = np.cross(s, up); n = n if n @ belt.near(c)[1] > 0 else -n; o = c - up * (.034 + t / 2) + n * .021; roll = .0; s, up = s * np.cos(roll) + up * np.sin(roll), up * np.cos(roll) - s * np.sin(roll); at = lambda i, j, k=0.: o + s * i * w / 2 + up * j * t / 2 + n * k; e = .0100; wd = '#b07c4a'; parts = []
    for a, b, u in ((at(-1, 1), at(1, 1), up), (at(-1, -1), at(1, -1), up), (at(-1, -1), at(-1, 1), s), (at(1, -1), at(1, 1), s)): d = (b - a) / np.linalg.norm(b - a) * e * .5 * (1 if u is up else -1); P, F = bar_(a - d, b + d, e, .0085 if u is up else .0075, u, n=2, cut=.25); parts.append((P, solid(P, F), PAL[wd]))
    P, F = bar_(at(0, -.96), at(0, .96), w * .96, .0040, s, n=2, cut=.02); parts.append((P, solid(P, F), PAL['#39434a'])); q = lambda a, b, w_=.0036: parts.append((*(lambda P, F: (P, solid(P, F)))(*bar_(a, b, w_, .0012, np.cross(n, b - a), n=2, cut=.1)), PAL['#e9ead8']))
    for g in range(7):      # six bundles of five and one
        i0, j0 = -.84 + .57 * (g % 3), .84 - .60 * (g // 3)
        for m_ in range(4 if g < 6 else 1): q(at(i0 + .125 * m_, j0, .0026), at(i0 + .125 * m_ + .02, j0 - .44, .0026))
        if g < 6: q(at(i0 - .05, j0 - .34, .0031), at(i0 + .43, j0 - .10, .0031))
    for i in (-.62, .62): parts.append((*rope([at(i, .94, .004), at(i, 1.06, .006), at(i * .45, 1.22, .003), c + n * .004 + up * .004], .0017, n=14, m=6), PAL['trim']))
    P, F, C = join(*parts); P = clear_of(P, n, over, .008); swings('slate', P, F, C, x, L=np.full(len(P), .95))
def doorbar(belt, h=.088, L=.65):
    """The bar of the barn door. Nine days nobody could open it from outside; now nobody can shut it."""
    b = T(belt, (PI * 1.5, h))[0]; y = b + B2(0, 0, -.0165); d = B2(1, .030, 0); d /= np.linalg.norm(d); up = np.array([0, 0, 1.]); a0, a1 = y - d * L * .5, y + d * L * .5; N_ = 25; u = np.linspace(-1, 1, N_); worn = np.exp(-((np.abs(u) - .56) / .16) ** 2); parts = []; P, F = bar_(a0, a1, (.0390 - .0028 * worn), (.0300 - .0020 * worn), up, n=N_, cut=.16 + .22 * worn); F = solid_long(P, F, a0, d); C = np.array([PAL['#c9b08a'] if worn[min(i // 8, N_ - 1)] < .5 else PAL['#d3bc97'] for i in range(len(F) - 6)] + [PAL['#a98e68']] * 6); parts.append((P, F, C))
    P, F = bar_(a1 - d * .062, a1 + d * .006, .0440, .0350, up, n=5, cut=.16); parts.append((P, solid_long(P, F, a0, d), PAL['#4a4d55']))
    for s_ in (1, -1): P, F = blob(a1 - d * .040 + up * .010 * s_ + B2(0, 0, -.0178), (.0042, .0042, .0026), 10, 6); parts.append((P, F, PAL['#6d717b']))
    P, F, C = join(*parts); rides('doorbar', P, F, C, belt, b, N=calm_normals(P, F, 1, .1), L=np.full(len(P), .95))
    n, m = 28, 13; X = np.linspace(-.062, .062, m); G = np.array([[y + d * (x + .010 * np.sin(q * 2 + 1)) + (B2(0, 0, -1) * np.cos(q) * .0208 + up * np.sin(q) * .0262) * (1 + .10 * np.cos(x * 105 + q * 1.4)) / max(abs(np.cos(q)) ** 6 + abs(np.sin(q)) ** 6, 1e-3) ** (1 / 6) * (1.0 - .10 * (abs(x) / .062) ** 6) for x in X] for q in np.arange(n) / n * 2 * PI]); P = G.reshape(-1, 3); F = np.array([[i * m + j, i * m + j + 1, ((i + 1) % n) * m + j + 1, ((i + 1) % n) * m + j] for i in range(n) for j in range(m - 1)]); c = y + np.outer((P - y) @ d, d); F = F if (normals(P, F) * (P - c)).sum() > 0 else F[:, ::-1]; rides('barloop', P, F, np.full(len(F), PAL['sash']), belt, b, N=calm_normals(P, F, 2, .5))      # the sash goes over it
def solid_long(P, F, a, d): return [f if np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]]) @ ((lambda q: q - a - d * ((q - a) @ d))(P[list(f)].mean(0)) if i < len(F) - 6 else (-d if i < len(F) - 3 else d)) > 0 else tuple(reversed(f)) for i, f in enumerate(F)]
# ---- who
def rilla():
    """Plants the terraces. From afar a wide flat disc on a thin stalk, a short bell of a jacket, bare shins; hers alone: seedlings in the back of the sash. Her hat stays in src/models."""
    un = blouse(.074); sf = crossed(un, .0088, gapw=dict(sleeve=.008), end=.172, V=dict(x0=.070, h0=.505, x1=.018, h1=.26))
    for k in 'LR': cuff('cuff', sf, k, .150, .178, 'ts', gap=.0014, flare=.002, fold=.0022, lining='coat:50')
    hands('skin', .11, name='arms', kind=1); legs = trousers('trousers', 'pants', 'loose', rows=[(-.12, .064), (.10, .0700), (.30, .0730), (.60, .0740), (.85, .0760), (1.02, .0790), (1.20, .0830), (1.38, .0870), (1.44, .0875)], full=1.0); calves(1.38); sandals()
    girdle('belt', sf, 'sash', .056, .112, gap=.012, bulge=.004, S=WOUND(.056, .108), out=True); skirt(sf, legs, -.155, trim='th', lap=.30, inner=-.05, flare=(.042, .044), band=.012, dens=1., front=((.55, .34, .011, .03), (.70, .34, .011, .02)), back=((.80, .40, .012, .02), (2.20, .40, .012, .04))); tied(PS('belt'), 'trim', .066, [(-.026, -.165, .0135, .0210, 1, .020, 0), (.030, -.215, .0135, .0220, -1, .024, .004)], out=PS('skirtL', 'skirtR')); seen(); flatback('coat'); seedlings(PS('belt'))
def rolled(name, cape, col, r=.0062, n=84):
    """A rolled edge round the neck of a cape. The first row of the cape runs into the neck when the head leans, and a flat trim there looks torn; a roll lies on the skin and stays one line."""
    q = PARTS['mantle']['P'][n:2 * n].copy(); c = np.array([0, .012, 0]); d = (q - c) * [1, 1, 0]; q += d / np.linalg.norm(d, axis=1, keepdims=True) * r * .35 + [0, 0, r * .45]
    for _ in range(6): q[1:-1] = (q[:-2] + q[1:-1] * 2 + q[2:]) / 4
    P, F = rope(q, [r * .55] * 2 + [r] * (n - 4) + [r * .55] * 2, n=n, m=8); add(name, P, F, np.full(len(F), PAL[col]), cape.weights(P), N=calm_normals(P, F, 1, .3), L=np.full(len(P), .75))
def sool():
    """Runs the market. From afar a tall pale bell under a short dark cape, two sleeves like hanging wings; hers alone: the hoop of stall tokens."""
    un = blouse(.070, 'trim'); sf = crossed(un, .0080, 'trim', end=.215, V=dict(h1=.26), lift=.0030, neck=.494)
    for k in 'LR': bell('sleeve', PS('coat'), k, 'coat', 'trim', s0=.198, s1=.455, wide=.066, deep=.096, back=.040, slant=.050, band=.014, lining='trim:35'); snug('cuff', k, .345, .474, 'under')
    hands('skin', .455, name='hands', kind=1); legs = trousers('trousers', 'pants', 'slim', full=.96, folds=0, size=.0175); shoes('boots', 'boot', 'slim', top=1.72, trim=None, long=1.02, shaft=UP); hidden('trousers', lambda P: P[:, 2] < ty(.62))
    girdle('belt', sf, 'sash', .056, .122, gap=.008, bulge=.005, S=WOUND(.056, .122), out=True, even=.15); skirt(sf, legs, dn(1.88), lap=.60, flare=(.060, .066), band=.0150, round_=.070, length=.60); tied(PS('belt'), 'sash', .086, [(-.020, -.150, .0135, .0220, 1, .018, 0), (.040, -.205, .0135, .0220, -1, .022, .004)], out=PS('skirtL', 'skirtR'))
    flatback('coat'); cape = mantle('mantle', PS('coat'), 'mantle', 'trim', length=.165, deep=.004, r0=.058, rb=.050, rise=.008, filled=True); rolled('mantleneck', cape, 'trim'); under('coat', 'mantle', only=lambda p: p[2] > HY + .455 and abs(p[0]) < SH * .75); seen(); tokens(PS('belt'), PS('skirtL', 'skirtR', 'skirtB'))
def knot(surf, a, h, col='trim:20', out=.0085):
    """One cloth knot where a closing goes under the collar: it holds the two together and hides the end."""
    p = T(surf, (a, h), (a, h - .004)); q, n, _, _ = surf.near(np.asarray(p[0])); x = np.cross(n, [0, 0, 1.]); x /= np.linalg.norm(x); y = np.cross(n, x); P, F, C = join(*[(*rope([q + n * (out - .004) - x * .0145 + y * k, q + n * out + y * k * .3, q + n * (out - .004) + x * .0145 - y * k], [.0030] * 5 + [.0052] * 6 + [.0030] * 5, n=16, m=8), PAL[col]) for k in (-.004, .004)]); add('knot', P, F, C, surf.weights(P), N=calm_normals(P, F, 1, .3), L=np.full(len(P), .6))
def jossa():
    """Speaks for the valley. From afar a blunt wedge planted wide, collar shut, elbows out, a cone to the knee; hers alone: the bar of the barn door through the back of her sash."""
    sf = shell('coat', fitted(.0070, elbow=.001, sleeve=.003), 60, ball=.046); coat('coat', sf, 'coat', end=.300, hem=.082, hole=.055); stand('collar', 'coat', 'trim', h1=.536, r=(.061, .058), h0=.476, foot=.024); post(); closing(sf, 'trim', S=((1.36, .500), (1.31, .482), (1.18, .454), (.80, .425), (.52, .37), (.42, .29), (.43, .20), (.46, .100)), w=.0095, toggles=0); knot(sf, 1.335, .480)
    for k in 'LR': cuff('cuff', sf, k, .286, .334, 'coat:20', gap=.0022, flare=.003, fold=.0040, lining='coat:50')
    hands('skin', .285, name='arms', kind=1); legs = trousers('trousers', 'pants', 'straight', full=1.04, size=.0158); shoes('boots', 'boot', 'slim', top=1.62, trim='boot:30', shaft=UP)
    girdle('belt', sf, 'sash', .060, .112, gap=.008, bulge=.005, S=WOUND(.060, .112), out=True); skirt(sf, legs, dn(1.00), trim='th', lap=.55, flare=(.064, .064), band=.013, round_=.018, front=((.80, .38, .017, .03), (.70, .36, .014, .08)), back=((.95, .42, .018, .02), (2.35, .36, .015, .06))); tied(PS('belt'), 'sash', .082, [(-.026, -.185, .0140, .0230, 1, .020, 0), (.030, -.235, .0140, .0230, -1, .024, .004)], out=PS('skirtL', 'skirtR')); flatback('coat'); doorbar(PS('belt'))
def fen():
    """Teaches thirty-one children. From afar a long open coat leaning ahead like a sail, trousers in the gap; theirs alone: the slate on a cord."""
    un = shell('shirt', fitted(.0045), 50, ball=.040); coat('shirt', un, 'under', bare=.02, hem=.088, hole=.066, nape=(-.020, .014), S=pulls(un, 0, 0, 0), soft=(9, .8)); band('shirtneck', neckrim('shirt', 0, 2 * PI, 72, in_=.004)[0], un, .0060, .003, 'under+35', n=72, lift=.0020); throat(un, neckrim('shirt', 0, 2 * PI * 43 / 44, 44, in_=.004, deep=.002)[0], 'under:45'); post(neckrim('shirt', 0, 2 * PI, 45, in_=.007, deep=.0035)[0])
    sf = openfront(un, .0090, 'trim', w=.0125); braces(un)
    for k in 'LR': bell('sleeve', PS('coat'), k, 'coat', 'th', s0=.198, s1=.440, wide=.060, deep=.082, back=.036, slant=.040, band=.013); snug('cuff', k, .345, .470, 'under')
    hands('skin', .450, name='hands', kind=1); legs = trousers('trousers', 'pants', 'straight', full=.98, size=.0158); shoes('boots', 'boot', 'slim', top=1.62, trim='boot:30', shaft=UP)
    girdle('belt', sf, 'sash', .066, .114, gap=.009, bulge=.004, S=WOUND(.066, .114), out=True, turned=.003); skirt(sf, legs, dn(1.50), trim='th', lap=-.24, inner=.24, flare=(.054, .060), round_=.045, length=.60, floor=None, dens=.70, front=((.45, .36, .015, .05), (.70, .40, .017, .02)), back=((1.00, .44, .018, .0), (2.45, .36, .014, .10))); tied(PS('belt'), 'sash', .080, [(-.026, -.180, .0135, .0220, 1, .020, 0), (.032, -.230, .0135, .0220, -1, .024, .004)], out=PS('skirtL', 'skirtR', 'trousers'), on=.47); flatback('coat'); slate(PS('belt'), PS('skirtL', 'skirtB'))
SLIM = [(0, 1.04), (.08, 1.0), (.18, .93), (.262, .92), (.32, .97), (.42, 1.02), (.5, 1.0)]
CAST = dict(
    rilla=dict(wear=rilla, armfree=.09, footfree=1.30, need=('coat', 'shirt', 'trousers', 'skirtL', 'skirtR', 'skirtB', 'belt'), body=dict(waist=.80, t=.95, arm=.84, fore=.86, thigh=.88, calf=.92, hand=.98, trunk=[(-.12, .98, .98, .98), (.0, .98, .98, .98), (.12, .98, .98, 1.0), (.36, .98, .96, 1.0)], armline=SLIM)),
    sool=dict(wear=sool, armfree=.40, need=('coat', 'shirt', 'trousers', 'skirtL', 'skirtR', 'skirtB', 'boots', 'sleeveL', 'sleeveR', 'mantle'), body=dict(waist=.82, t=1., arm=.84, fore=.84, thigh=.88, calf=.90, hand=.96, trunk=[(-.12, 1.0, .98, 1.0), (.0, 1.0, .98, 1.0), (.12, 1.0, 1.0, 1.0), (.36, 1.0, 1.0, 1.0)], armline=SLIM)),
    jossa=dict(wear=jossa, armfree=.26, need=('coat', 'trousers', 'skirtL', 'skirtR', 'skirtB', 'boots', 'collar'), body=dict(waist=.90, t=.80, arm=.98, fore=1.0, thigh=.98, calf=1.0, hand=1.03, trunk=[(-.12, 1.06, 1.02, 1.04), (.0, 1.08, 1.04, 1.04), (.10, 1.08, 1.10, 1.04), (.20, 1.06, 1.06, 1.04), (.36, 1.0, 1.0, 1.02)])),
    fen=dict(wear=fen, armfree=.40, need=('coat', 'shirt', 'trousers', 'skirtL', 'skirtR', 'skirtB', 'boots', 'sleeveL', 'sleeveR'), body=dict(waist=.88, t=.72, arm=.82, fore=.84, thigh=.86, calf=.88, hand=.98, trunk=[(-.12, .96, .96, .98), (.0, .96, .96, .98), (.12, .98, .98, 1.0), (.36, .98, .94, 1.04)], armline=SLIM)),
)
