"""What the townspeople wear: six outfits for everybody without a name. They are cut on two grown figures and fitted to each person's joints, height and girth in the game (src/models/dress.ts), children too:
no child's figure is ever made, only clothes. `town.sh` builds and packs them. What is made inside `with piece(k)` is a loose piece that can be left off: its colours are called `sash@1`, and the game leaves out the pieces a person does not wear (src/data/outfits.ts).
What is always there must look finished alone. `thin` halves the points: these people are many, and seen from further off."""
from contextlib import contextmanager
from sewn import *
import os, pickle, re, pack, wear as _w
def PS(*n): P, F, _ = join(*[(PARTS[k]['P'], PARTS[k]['F'], 0) for k in n]); return Surf(P, F, np.concatenate([PARTS[k]['W'] for k in n]))
def relabel(name, k, only=None):
    """Colours of a part (or of the faces for which only(middle) holds) become those of loose piece k."""
    q = PARTS[name]; names = {v: n for n, v in PAL.items()}; f = q['F']; m = np.ones(len(f), bool) if only is None else only(q['P'][np.where(f >= 0, f, f[:, :1])].mean(1)); C = np.array(q['C']).copy()
    for c in np.unique(C[m]): C[m & (C == c)] = PAL[names[c].split('@')[0] + f'@{k}']
    q['C'] = C
@contextmanager
def piece(k):
    old = set(PARTS); yield
    for n in PARTS:
        if n not in old: relabel(n, k)
def thin(name, ratio):
    """Fewer points where a cloth is calm. Edges, and lines where two colours meet, stay as they are."""
    q = PARTS[name]; T_ = tris4(q['F']); cn = np.concatenate([[c] * (len(t) - 2) for t, c in zip(T_, q['C'])]); F = np.array([(t[0], t[i], t[i + 1]) for t in T_ for i in range(1, len(t) - 1)]); P = q['P']; n = len(P); ed = {}; dark = [v for k, v in PAL.items() if re.search(r':(45|50|60)$', k.split('@')[0])]; seen = np.zeros(n); seen[F[~np.isin(cn, dark)]] = 1; keep = .25 * seen
    for f, c in zip(F, cn):
        for i in range(3): e = (min(f[i], f[(i + 1) % 3]), max(f[i], f[(i + 1) % 3])); ed.setdefault(e, []).append(c)
    for e, c in ed.items():
        if len(c) == 1 or min(c) != max(c): keep[list(e)] = np.maximum(keep[list(e)], np.where(seen[list(e)] > 0, 1, .3))
    keep[keep == 0] = .10; deep = seen == 0; deep[np.unique(F[~np.isin(cn, dark)])] = False; near = np.zeros(n)
    for a, b in ed: near[a] += not deep[b]; near[b] += not deep[a]
    P = P + normals(P, q['F']) * (.0045 * (deep & (near == 0)))[:, None] * (1 if name.rstrip('LRFB') in ('skirt', 'under', 'shawl', 'apron', 'vest', 'cloth', 'pocket', 'hips') else 0)      # a thinned lining cuts corners: it lies a little further in
    me = bpy.data.meshes.new('t'); me.from_pydata(P.tolist(), [], F.tolist()); me.update(); D = {}; all_ = {**q, 'Z': normals(P, q['F'])}
    for k in ('N', 'U', 'L', 'S', 'K', 'G', 'W', 'Z'):
        if all_.get(k) is None: continue
        a = np.asarray(all_[k], float); D[k] = a.ndim; a = a[:, None] if a.ndim == 1 else a
        for j in range(a.shape[1]):
            if k == 'W' and not a[:, j].any(): continue
            me.attributes.new(f'{k}_{j}', 'FLOAT', 'POINT').data.foreach_set('value', a[:, j].astype(np.float32))
        D[k + 'w'] = a.shape[1]
    me.attributes.new('c', 'INT', 'FACE').data.foreach_set('value', cn.astype(np.int32)); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); g = o.vertex_groups.new(name='k'); [g.add([int(i) for i in np.where(keep == w)[0]], float(max(w, .01)), 'REPLACE') for w in np.unique(keep)]; m = o.modifiers.new('d', 'DECIMATE'); m.ratio = ratio; m.vertex_group = 'k'; m.invert_vertex_group = True; m.vertex_group_factor = 3.
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); k = len(e.vertices); P2 = coords(e); F2 = np.empty(len(e.loops), int); e.loops.foreach_get('vertex_index', F2); F2 = F2.reshape(-1, 3); C2 = np.empty(len(F2), int); e.attributes['c'].data.foreach_get('value', C2); r = dict(P=P2, F=np.concatenate([F2, np.full((len(F2), 1), -1)], 1), C=C2)
    for key in ('N', 'U', 'L', 'S', 'K', 'G', 'W', 'Z'):
        if key not in D: continue
        a = np.zeros((k, D[key + 'w']))
        for j in range(D[key + 'w']):
            if f'{key}_{j}' in e.attributes: v = np.empty(k, np.float32); e.attributes[f'{key}_{j}'].data.foreach_get('value', v); a[:, j] = v
        if key in ('N', 'U'): a /= np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-9)
        if key == 'W': a = np.maximum(a, 0); a /= a.sum(1, keepdims=True)
        if key == 'K': a = np.round(a)
        r[key] = a[:, 0] if D[key] == 1 else a
    f = r['F'][:, :3]; q = np.cross(P2[f[:, 1]] - P2[f[:, 0]], P2[f[:, 2]] - P2[f[:, 0]]); back_ = (q * r.pop('Z')[f].sum(1)).sum(1) < 0; r['F'][back_, :3] = r['F'][back_, 2::-1]      # a sliver turned over by the thinning would be a black speck
    bpy.data.objects.remove(o); PARTS[name] = r; inside(r, dark); print(f'thin {name:10s} {n} -> {k}, {back_.sum()} turned')
def inside(r, dark):
    """A thinned lining cuts corners: wherever it comes out through its own cloth it is pushed back in."""
    lin = np.isin(r['C'], dark); f = r['F'][lin][:, :3]
    if not len(f) or lin.all(): return
    out = Surf(r['P'], [tuple(int(i) for i in q[:3]) for q in r['F'][~lin]]); P = r['P']
    for _ in range(10):
        n = np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); bad = set()
        for q, m in zip(f, n):
            for w in ((1, 1, 1), (4, 1, 1), (1, 4, 1), (1, 1, 4)):
                c = (P[q] * np.array(w)[:, None]).sum(0) / sum(w); h = out.ray(c + m * .025, -m, .06)
                if h is not None and h < .0265: bad.update((int(i), tuple(m)) for i in q); break
        if not bad: break
        for i, m in bad: P[i] = P[i] + np.array(m) * .0014
def finish(**r):
    """Folds are drawn, then every part is thinned: by its own number, or by `rest`. What comes out is not packed at once but kept, dressed as it is, for town_pack.py."""
    marks(); MARK.clear(); crumbs('coat')
    for q in (q for n, q in PARTS.items() if n != 'hips'):                # the back of hanging cloth lies a layer further in than its face, see hung.ts
        if q.get('G') is not None and np.abs(q['G'][:, 2]).min() > .03 and q['G'][0, 0] > -99 and not q.pop('open', False): G = q['G']; k = len(G) // 2; G[k:, 0] = np.where(G[:k, 0] < -60, -100, np.where(G[:k, 0] > 25, -30, G[k:, 0]))
    for n in list(PARTS): thin(n, r.get(n, r.get(n.rstrip('LRFB'), r.get('rest', .55))))
    pack.pack = keep
HIDES = dict(shawl=('coat', 'collar', 'collarB', 'lapelL', 'lapelR', 'close', 'closeT', 'vest', 'marks'), vest=('coat', 'close', 'closeT', 'marks'), jack=('coat', 'close', 'closeT', 'marks'), plateL=('coat', 'marks'), plateR=('coat', 'marks'))
def hidden():
    """Cloth that lies wholly under a loose piece moving with it is called `coat@-5`: the game leaves it out while piece 5 is worn, so nothing can come through."""
    names = {v: n for n, v in PAL.items()}
    for over, low in HIDES.items():
        if over not in PARTS: continue
        o = Surf(PARTS[over]['P'], PARTS[over]['F']); k = names[int(PARTS[over]['C'][0])].split('@')[1]
        for name in low:
            if name not in PARTS: continue
            q = PARTS[name]; N = normals(q['P'], q['F']); s = np.zeros(len(N), bool)
            for i, (p, n) in enumerate(zip(q['P'], N)):
                a = np.cross(n, [0, 0, 1.]); a /= max(np.linalg.norm(a), 1e-6); b = np.cross(n, a); s[i] = all(o.ray(p - n * .006, d / np.linalg.norm(d), .062) is not None for d in [n] + [n + .8 * (a * np.cos(t) + b * np.sin(t)) for t in np.arange(8) / 8 * 2 * PI])
            f = q['F']; m = s[np.where(f >= 0, f, f[:, :1])].all(1) & np.array(['@' not in names[int(c)] for c in q['C']])
            if m.any(): C = np.array(q['C']).copy(); [C.__setitem__(m & (q['C'] == c), PAL[names[int(c)] + f'@-{k}']) for c in np.unique(q['C'][m])]; q['C'] = C
            print(f'{name} under {over}: {m.sum()} of {len(f)}')
def upto(name, h):
    """A lower skirt is only made where it can be seen: what lies high under the upper one is left out."""
    q = PARTS[name]; f = q['F']; ok = q['P'][np.where(f >= 0, f, f[:, :1])][:, :, 2].min(1) - HY < h; u = np.unique(f[ok][f[ok] >= 0]); r = np.full(len(q['P']), -1); r[u] = np.arange(len(u)); n = len(q['P']); q['F'] = np.where(f[ok] >= 0, r[f[ok]], -1); q['C'] = q['C'][ok]
    for k in list(q):
        if k not in ('F', 'C') and q[k] is not None and len(q[k]) == n: q[k] = np.asarray(q[k])[u]
def keep(sp):
    pack.covered(sp); hidden(); names = {v: n for n, v in PAL.items()}; out = {}
    for name, d in PARTS.items(): n = len(d['P']); N0 = normals(d['P'], d['F']); g = lambda k, v: np.asarray(d[k], float) if d.get(k) is not None else v; out[name] = dict(P=b2g(d['P']), F=d['F'], C=[names[int(c)] for c in d['C']], N=b2g(g('N', N0)), U=b2g(g('U', N0)), L=g('L', np.ones(n)), S=g('S', np.zeros(n)), K=g('K', np.zeros(n)), G=g('G', np.zeros((n, 4))), W=d['W'])
    f = lambda v: [round(float(x), 5) for x in v] if isinstance(v, (list, tuple)) else round(float(v), 4); fig = 'f' if LOOK.get('fem', 0) > .5 else 'm'
    pickle.dump(dict(id=ID, figure=fig, parts=out, dim={k: f(v) for k, v in sp['dim'].items()}), open(os.path.join(HERE, '..', 'work', f'town_{ID}.pkl'), 'wb')); print('points', sum(len(d['P']) for d in PARTS.values()), 'kept')
def easy(gap=.0095, sleeve=.0055, elbow=.004, puff=(.36, .0, .07), end=.44, tight=.004, w=.8):
    """How far everyday cloth stands off the body: a sleeve hangs full, bags (puff: where, how much, how wide) and is drawn in at its end."""
    return lambda P, s, a: gap + a * (sleeve * sstep(.03, .13, s) + elbow * np.exp(-((s - .262) / .05) ** 2) + puff[1] * np.exp(-((s - puff[0]) / puff[2]) ** 2)) * (1 - sstep(end - .045, end - .004, s)) - a * (gap - tight) * sstep(end - .045, end - .004, s) + yoke(P) * w
def few(sf, sleeve=.4, n=1., up=True):
    """The folds of a plain coat: from each armpit, a different way on each side, and one or two up out of the belt."""
    f, w = PI / 2, 1.0 + .25 * (SH / .1295 - 1); S = [(T(sf, (.42, .372), (.78, .322), (1.12, .275)), .017 * w, .0100 * n), (T(sf, (PI - .34, .345), (PI - .66, .285), (PI - .90, .215)), .016 * w, .0095 * n), (T(sf, (-.42, .365), (-.80, .300), (-1.12, .235)), .017 * w, .0100 * n), (T(sf, (PI + .45, .372), (PI + .86, .325), (PI + 1.22, .290)), .016 * w, .0095 * n)]
    if up: S += [(T(sf, (1.00, .125), (.92, .172), (.72, .228)), .012 * w, .0080 * n, -.2), (T(sf, (PI - .58, .125), (PI - .48, .165), (PI - .34, .200)), .011 * w, .0068 * n), (T(sf, (-1.10, .125), (-1.00, .172), (-.84, .222)), .012 * w, .0076 * n)]
    for k, q in (('L', 1), ('R', -1)):
        if sleeve > .24: S += [(U(sf, k, (.236, 2.7), (.252, 1.7), (.232, .7)), .0115 * w, .0075 * n), (U(sf, k, (.288, 2.6), (.272, 1.75), (.292, .8)), .0105 * w, .0068 * n), (U(sf, k, (.262, -.2), (.226, -.9), (.178, -1.5)), .0115 * w, .0060 * n)]
        if sleeve > .1 and q > 0: S += [(U(sf, k, (.062, 2.5), (.095, 1.75), (.125, .9)), .0125 * w, .0070 * n)]
        if sleeve > .1 and q < 0: S += [(U(sf, k, (.070, -2.5), (.105, -1.8), (.138, -1.0)), .0125 * w, .0068 * n)]
    return S
def forearms(s0, s1=.452):
    """What a rolled sleeve leaves bare."""
    hands('skin', s0, name='arms', kind=1); q = PARTS['arms']; f = q['F']; ok = along(q['P'][np.where(f >= 0, f, f[:, :1])].mean(1)) < s1; q['F'] = f[ok]; q['C'] = q['C'][ok]
    u = np.unique(q['F'][q['F'] >= 0]); r = np.full(len(q['P']), -1); r[u] = np.arange(len(u)); n = len(q['P']); q['F'] = np.where(q['F'] >= 0, r[q['F']], -1)
    for k in list(q):
        if k not in ('F', 'C') and q[k] is not None and len(q[k]) == n: q[k] = np.asarray(q[k])[u]
def sleeves(sf, at, long, roll, col, end=.462, lining='coat:45', wide=.034):
    """One sleeve, two ways to wear it: long to a cuff (piece `long`), or rolled above the elbow (piece `roll`) with the forearm bare."""
    relabel('coat', long, lambda c: along(c) > at)
    with piece(long):
        for k in 'LR': cuff('cuff', sf, k, end - wide, end, col, gap=.0030, flare=.0015, lining=lining)
    with piece(roll):
        for k in 'LR': cuff('rollA', sf, k, at - .020, at + .012, 'coat:14', gap=.0050, flare=.0030, fold=.0060, lining=lining); cuff('rollB', sf, k, at + .006, at + .030, 'coat:22', gap=.0010, flare=.0020, fold=.0050, lining=lining)
        forearms(.228)
def bag(name, skirts, side, h, col='leather', size=(.030, .066, .082), at=.0):
    """A soft bag at the hip with a flap, on a strap over the other shoulder. It lies on the skirt."""
    s = side; r = max((.6 - (skirts.ray(B(s * .6, h - q, 0), np.array([-s, 0, 0]), .6) or .6) for q in (.02, .06, .10))) - .004; c = B(s * (r + size[0] * .62), h - .045, at - .012); a = blob(c, size, 20, 11, n=3.2); b = blob(c + B2(s * .004, size[1] * .30, 0), (size[0] * 1.10, size[1] * .76, size[2] * 1.05), 20, 9, n=3.4); t = blob(c + B2(s * (size[0] * 1.12), -size[1] * .30, 0), (.006, .010, .008), 10, 6)
    P, F, C = join((*a, PAL[col]), (*b, PAL[col + ':25']), (*t, PAL['brass'])); W = W0(len(P)); W[:, 0] = .9; W[:, 1] = .1; add(name, P, F, C, W, N=calm_normals(P, F, 2, .4), L=np.full(len(P), .8))
def carried(sf, side, skirts, col='leather', h=.0):
    m = (lambda a: a) if side > 0 else (lambda a: PI - a); f = PI / 2; bag('bag', PS(*skirts), side, h, col); strap('bagstrap', [*T(sf, (m(-.10), .070), (m(.35), .150), (m(1.05), .270), (m(1.75), .390)), B(-side * .078, .500, .012), *T(sf, (m(3 * f - .42), .445), (m(3 * f + .02), .360), (m(3 * f + .55), .250), (m(2 * PI - .35), .130), (m(2 * PI - .10), .072))], sf, .0105, .0040, col + ':20', n=64)
def kerchief(name, sf, col, r0=.056, front=.360, back=.250, side=.445, thick=.0040, trim=None, lift=.004):
    """A three-cornered cloth round the neck and over the shoulders: its point hangs down the back, its ends are knotted on the chest."""
    n = 56; An = PI / 2 + .16 + np.arange(n + 1) / n * (2 * PI - .32); low = lambda a: np.interp(abs(np.angle(np.exp(1j * (a + PI / 2)))), [0, .55, 1.25, 1.75, 2.4, 2.98], [back, back + .085, side, side + .006, front + .066, front]); G = np.zeros((14, n + 1, 3)); ts = np.linspace(0, 1, 14)
    for j, a in enumerate(An):
        for i, t in enumerate(ts):
            q = min(1, t / .30); d = np.array([np.cos(a), np.sin(a)]); r1 = .088 + .012 * abs(d[0])
            if t <= .30: x = d * (r0 + (r1 - r0) * q); y = .012 * 0 + (sf.ray(np.array([x[0], .012 - x[1], .7 + HY]), np.array([0, 0, -1.]), .4) or .215); h = .7 - y + .008 + lift + (.016 + .010 * max(0, -d[1])) * (1 - q) ** 2; G[i, j] = np.array([x[0], .012 - x[1], HY + h])
            else: u = (t - .30) / .70; hs = np.interp(u, [0, 1], [.7 - (sf.ray(np.array([d[0] * r1, .012 - d[1] * r1, .7 + HY]), np.array([0, 0, -1.]), .4) or .215), low(a)]); rr = reach(sf, a, min(hs, .478), z0=-.012); g = B(0, 0, -.012) + B2(d[0] * rr, 0, d[1] * rr); G[i, j] = np.array([g[0], g[1], HY + hs]) + B2(d[0], 0, d[1]) * (.010 + lift + .004 * np.sin(a * 9 + 1.) * u)
    for _ in range(3): G[1:-1, 1:-1] = (G[1:-1, 1:-1] * 2 + G[:-2, 1:-1] + G[2:, 1:-1] + G[1:-1, :-2] + G[1:-1, 2:]) / 6
    P, F = grid(G, False); F = outward(P, F, np.array([0, .012, HY + .40]) + 0 * P); rf = np.repeat(np.arange(13), n); C = np.where(rf >= 12, PAL[trim or col + ':25'], PAL[col]); PP, FF, CC, x = cloth2(P, F, C, thick, col + ':45', soft=(4, .5)); W = sf.weights(PP)
    add(name, PP, FF, CC, W, **x); p = knot(name + 'K', PS(name, 'coat'), col, 0, front + .012, r=(.0150, .0150, .0120), ears=0); parts = []
    for s in (1, -1): q, f = blob(p + B2(s * .017, -.030, .002), (.0105, .030, .0050), 12, 7, rot=-s * .38); parts.append((q, f, PAL[col]))
    P, F, C = join(*parts); add(name + 'E', P, F, C, sf.weights(P), N=calm_normals(P, F, 1, .3), L=np.full(len(P), .8))
def waistcoat(sf, col, trim, hem=.110, x0=.050, x1=.052, gap=.0185):
    """A sleeveless over-jacket, open in front: one broad band runs round the neck and down both edges."""
    s = shell('vest', lambda P, u, a: gap + yoke(P) * .8 + .001 * a, 60, ball=.055, tags=(6, 258, 259, 260, 263, 262, 256)); coat('vest', s, col, bare=.022, hem=hem, S=few(s, 0, .8, False), cuts=opening(x0, .505, x1, hem - .02), hole=.074, nape=-.006, depth=.0055)
    for k in 'LR': armhole('vestarm', s, k, .022, trim, w=.0048)
    for k, u in (('L', 1), ('R', -1)): band('vestedge' + k, line_on(s, u, x0 - .003, .492, x1, hem + .004, n=16, out=.006), s, .0092, .0034, trim, n=36)
    band('vestneck', neckline(s, neckedge('vest', .001), a0=PI - .62, a1=2 * PI + .62), s, .0082, .0034, trim, n=40, lift=.0022); return s
def sash(sf, h0, h1, x, out, L=(-.130, -.180), on=.53, more=True):
    """A broad sash, wound twice and tied at the side. Its knot and ends are piece 1: without them the end is tucked in."""
    girdle('belt', sf, 'sash', h0, h1, gap=.007, bulge=.004, out=True, S=WOUND(h0, h1), n=48)
    with piece(1): p = knot('knot', PS('belt'), 'sash', x, (h0 + h1) / 2 - .002, ears=1); d = -1 if x < 0 else 1; tails('ends', p, 'sash', [(x - .012, L[0], .0125, .0215, 1, .022, 0), (x + .026 * d, L[1], .0125, .0205, -1, .026, .004)], out=PS(*out), on=on)
# ---- the six
CALM = dict(coat=.30, trousers=.34, hands=.62, arms=.6, shinwrap=.7, boots=.42, skirt=.46, under=.40, vest=.25, jack=.34, plate=.34, hips=.42, belt=.55, collar=.42, marks=.6, bag=.6, bagstrap=.5, shawl=.5, strings=.5, apron=.5, bib=.6)      # how much of each part is kept
def tunic():
    """A man's short coat: a narrow standing collar, closed on a slant from the throat to the armpit and tied there, sleeves that widen to the wrist, a broad sash; loose trousers bound at the shin, low shoes."""
    _w.ID = 'c_clerk'; g0 = easy(end=.80); sf = shell('coat', lambda P, s, a: g0(P, s, a) + a * .0125 * sstep(.27, .440, s), 60, ball=.050); coat('coat', sf, 'coat', end=.436, hem=.080, S=few(sf, .40)); stand('collar', 'coat', 'tn', h1=.522, r=(.058, .054), h0=.480, foot=.016, band=.0085)
    closing(sf, 'trim', S=((1.42, .482), (1.16, .452), (.84, .410), (.55, .362), (.33, .312), (.22, .262), (.20, .190), (.22, .110)), w=.0088, toggles=0, name='close')
    for i, (a, h) in enumerate(((.86, .412), (.40, .330))):              # tied with two short cloth bands, their ends hang
        p = T(sf, (a, h))[0]; n = sf.near(p)[1]; q = [(*blob(p + n * .0052, (.0085, .0062, .0070), 10, 7), PAL['trim'])] + [(*blob(p + n * .0044 + B2(s * .0085, -.0190, 0), (.0046, .0170, .0026), 8, 6, rot=-s * .36), PAL['trim']) for s in (1, -1)]
        P, F, C = join(*q); add(f'tie{i}', P, F, C, sf.weights(P), N=calm_normals(P, F, 1, .3), L=np.full(len(P), .8))
    hands('skin', .420, name='hands', kind=1); sleeves(sf, .238, 2, 3, 'ts', end=.440, wide=.030); legs = trousers('trousers', 'pants', 'gather', full=1.10); shins(t0=1.24, turns=5, n=10); shoes('boots', 'boot', 'boot', top=1.84, trim='boot:30', band=.012)
    hem = -.215; fl = [(.35, .30, .012, .04), (1.15, .26, .010, .08), (2.0, .27, .012, .05), (2.8, .28, .011, .06)]; kw = dict(legs=legs, flare=(.040, .042), h0=.070, band=.020, slit=True, hung=True, length=.29)
    hang('skirtF', sf, -.20, PI + .20, lambda u: hem + .006 * abs(2 * u - 1) ** 3, 'coat', 'th', flutes=fl, sides=(True, True), lay=.003, **kw); hang('skirtB', sf, PI - .16, 2 * PI + .16, lambda u: hem - .006, 'coat', 'th', flutes=[(PI + a, w, g, s) for a, w, g, s in fl], front=False, sides=(False, False), lay=-.005, **kw)
    sash(sf, .060, .112, .072, ('skirtF',), (-.110, -.165))
    with piece(4): waistcoat(sf, 'over', 'over:40')
    with piece(5): kerchief('shawl', sf, 'shawl')
    with piece(6): carried(sf, -1, ('skirtF', 'skirtB'))
    with piece(7): plates(sf, legs)
    finish(**CALM)
def plates(sf, legs):
    """What the garrison puts over it: a quilted jack, a plate on each shoulder, and a stiff ring of hip plates under the belt."""
    jk = jack('jack', sf, 'armor', 'trim', n=10, gap=.010, puff=.0065, belly=.006, neck=.418, low=.100)
    for k in 'LR': pauldron('plate', sf, k, 'steel', 'trim', t0=-.058, t1=.090, half=1.80, lift=(-.007, .022, .038, .054), thick=.007, lines=(.020,))
    hang('hips', PS('coat', 'belt'), -PI / 2, PI * 1.5, lambda u: -.040, 'armor', 'armor:40', flare=(.034, .040), h0=.060, stiff=True, legs=legs, clear=.020, lay=.018, band=.008, length=.35, hung=True, seams=12, sides=(False, False))
def skirt():
    """A woman's long wrapped coat with crossed collar and widening sleeves, and over it from the waist a shorter skirt that wraps round and laps over in front; a broad sash tied at the side, slim trousers."""
    _w.ID = 'c_weaver'; g0 = easy(.0070, .004, .0, end=.80, w=.6); sf = shell('coat', lambda P, s, a: g0(P, s, a) + a * .0155 * sstep(.24, .430, s), 60, ball=.046); coat('coat', sf, 'layer', end=.424, hem=.080, S=few(sf, .40), hole=.069, nape=.012); crossed('coat', sf, .0125)
    hands('skin', .420, name='hands', kind=1); sleeves(sf, .238, 2, 3, 'ts', end=.430, lining='layer:45', wide=.028)
    for n in ('rollA', 'rollB'):
        for k in 'LR': PARTS[n + k]['C'] = np.where(np.isin(PARTS[n + k]['C'], [PAL['coat:14@3'], PAL['coat:22@3']]), PAL['layer:14@3'], PARTS[n + k]['C'])
    legs = trousers('trousers', 'pants', 'slim', full=1.0); shins(t0=1.24, turns=5, n=10); shoes('boots', 'boot', 'slim', top=1.84, trim='boot:30', band=.012)
    dn = lambda t: ty(t) - HY; low = dn(1.62); top = dn(1.02); FL = lambda g, d=0.: [(a + d, .30, g, s) for a, s in ((.30, .06), (.95, .02), (1.57, .09), (2.2, .03), (2.85, .06))]
    kw = dict(legs=legs, h0=.056, hung=True); hang('underF', sf, -.06, PI + .06, lambda u: low, 'layer', 'th', flutes=FL(.013), flare=(.068, .066), sides=(False, False), lay=-.008, over=-82, length=.52, band=.012, **kw); hang('underB', sf, PI - .06, 2 * PI + .06, lambda u: low, 'layer', 'th', flutes=FL(.015, PI), flare=(.068, .072), front=False, sides=(False, False), lay=-.010, over=-82, length=.52, band=.012, **kw)
    underskirt('floor', ('underF', 'underB'), low + .12, 'layer:60')
    for n in ('underF', 'underB'): G = PARTS[n]['G']; k = len(G) // 2; G[k:, 0] = -100; upto(n, top + .085); PARTS[n]['open'] = True
    jacket_skirt(sf, legs, top, trim='trim', flare=(.073, .077), fl=1.35, h0=.056, band=.0150, over=50, length=.40, split=.52, lay=.010, round_=.055, back=.0)
    sash(sf, .050, .120, -.070, ('skirtL', 'skirtR'), (-.150, -.215), on=.47)
    with piece(4): kerchief('shawl', sf, 'shawl', r0=.050, front=.330, back=.190, side=.430, trim='shawl:30', lift=.008)
    with piece(5): hang('apron', sf, PI / 2 - .74, PI / 2 + .74, lambda u: top + .115, 'shawl', 'shawl:30', flutes=[(PI / 2 - .3, .25, .010, .03), (PI / 2 + .35, .25, .010, .05)], flare=(.076, .078), sides=(True, True), lay=.022, over=74.5, length=.30, band=.008, **kw)
    with piece(6): carried(sf, 1, ('skirtL', 'skirtR', 'skirtB'))
    finish(**CALM)
def bib(name, sf, col, a=.62, h0=.080, h1=.385, top=.40, trim=None):
    """The upper part of an apron: a flat piece on the chest, narrower above, on a band round the neck."""
    n, m = 16, 14; hs = np.linspace(h0, h1, m); us = np.linspace(-1, 1, n); G = np.zeros((m, n, 3))
    for i, h in enumerate(hs):
        w = np.interp(h, [h0, (h0 + h1) / 2, h1], [a, a * .86, top]); r = [reach(sf, PI / 2 + u * w, h) for u in us]; r = [max(r[j], (r[max(0, j - 1)] + r[min(n - 1, j + 1)]) / 2) for j in range(n)]
        for j, u in enumerate(us): G[i, j] = B(np.cos(PI / 2 + u * w) * (r[j] + .0075), h, np.sin(PI / 2 + u * w) * (r[j] + .0075))
    for _ in range(3): G[1:-1, 1:-1] = (G[1:-1, 1:-1] * 2 + G[:-2, 1:-1] + G[2:, 1:-1] + G[1:-1, :-2] + G[1:-1, 2:]) / 6
    P, F = grid(G, False); F = outward(P, F, np.array([0, .03, HY + .25]) + 0 * P); rf = np.repeat(np.arange(m - 1), n - 1); PP, FF, CC, x = cloth2(P, F, np.where(rf >= m - 2, PAL[trim or col], PAL[col]), .0042, col + ':45', soft=(3, .4)); add(name, PP, FF, CC, sf.weights(PP), **x)
    for s, k in ((1, 'L'), (-1, 'R')): q = PI / 2 - s * top * .86; band(name + 'S' + k, [*T(sf, (q, h1 - .010), (q - s * .06, h1 + .035)), B(s * .066, .492, .030), B(s * .066, .507, -.020), B(s * .030, .507, -.074), B(0, .500, -.084)], sf, .0068, .0036, trim or col + ':25', n=30, lift=.0024)
def bow(name, sf, col, h, kw, L=(-.130, -.170)):
    """Apron strings tied at the back: a knot, two loops, and two ends that hang on the skirt there."""
    r = reach(sf, 3 * PI / 2, h); c = B(0, h, -r - .010); q = [(*blob(c, (.0110, .0095, .0115), 12, 8), PAL[col])] + [(*blob(c + B2(s * .031, .004, -.003), (.0240, .0070, .0135), 14, 8, rot=s * .32), PAL[col]) for s in (1, -1)]
    P, F, C = join(*q); W = W0(len(P)); W[:, 0] = .75; W[:, 1] = .25; add(name, P, F, C, W, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .8)); k = {**kw, 'h0': h - .012}
    for i, (s, l) in enumerate(zip((1, -1), L)): m = 3 * PI / 2 + s * .10; hang(f'{name}{i}', sf, m - .062, m + .062, lambda u, l=l, s=s: l + .012 * s * u, col, None, flare=(.030, .032), front=False, sides=(False, False), lay=.010 + .003 * i, over=60, length=h - l + .03, band=.006, **k)
def crossed(name, sf, w, ends=(1.10, 2.02)):
    """Two edges that cross over the chest, the shirt between them, and the inside of the open neck."""
    for s, e, l in ((-1, ends[0], 0), (1, ends[1], .0032)): lapel('lapel' + 'R L'[s + 1], sf, s, e, 'tn', w=w, lift=l)
    m = lambda h: np.interp(h, [.300, .354, .441, .500], [0, .029, .061, .072]); q = PARTS[name]; f = q['F']; c = q['P'][np.where(f >= 0, f, f[:, :1])].mean(1); h = c[:, 2] - HY; q['C'] = np.where((h > .300) & (np.abs(c[:, 0]) < m(h)) & (c[:, 1] < .0), PAL['under'], q['C']); throat(sf, .073, 'under')
def smock():
    """A woman's tunic: crossed at the throat, wide short sleeves, slit at both sides to the hip, narrow trousers to the ankle."""
    _w.ID = 'c_weaver'; g0 = easy(.0070, .004, .0, end=.60, w=.6); sf = shell('coat', lambda P, s, a: g0(P, s, a) + a * .0190 * sstep(.10, .345, s), 60, ball=.046); coat('coat', sf, 'coat', end=.340, hem=.080, S=few(sf, .30), hole=.069, nape=.012); crossed('coat', sf, .0120)
    for k in 'LR': cuff('cuff', sf, k, .318, .344, 'ts', gap=.0030, flare=.0022, lining='coat:50')
    hands('skin', .420, name='hands', kind=1); forearms(.228); legs = trousers('trousers', 'pants', 'slim', full=1.0); shins(t0=1.24, turns=5, n=10); shoes('boots', 'boot', 'slim', top=1.84, trim='boot:30', band=.012)
    hem = ty(.86) - HY; fl = [(.35, .30, .012, .04), (1.10, .27, .012, .08), (1.95, .28, .014, .04), (2.75, .28, .012, .07)]; kw = dict(legs=legs, flare=(.050, .054), h0=.068, band=.016, slit=True, hung=True, length=.36)
    hang('skirtF', sf, -.16, PI + .16, lambda u: hem + .008 * abs(2 * u - 1) ** 3, 'coat', 'th', flutes=fl, sides=(True, True), lay=.003, **kw); hang('skirtB', sf, PI - .14, 2 * PI + .14, lambda u: hem - .008, 'coat', 'th', flutes=[(PI + a, w, g, s) for a, w, g, s in fl], front=False, sides=(False, False), lay=-.005, **kw)
    sash(sf, .054, .116, -.068, ('skirtF',), (-.140, -.200), on=.47)
    with piece(4): kerchief('shawl', sf, 'shawl', r0=.050, front=.330, back=.190, side=.430, lift=.010)
    with piece(5): waistcoat(sf, 'over', 'over:40', hem=.084)
    with piece(6): carried(sf, 1, ('skirtF', 'skirtB'))
    finish(**CALM)
def robe():
    """A long robe, crossed over the chest, with wide sleeves: for elders, and for anybody whose work is done sitting."""
    _w.ID = 'c_clerk'; g0 = easy(.0095, .006, .0, end=.80, w=.8); sf = shell('coat', lambda P, s, a: g0(P, s, a) + a * .0230 * sstep(.14, .440, s), 60, ball=.050); coat('coat', sf, 'coat', end=.436, hem=.080, S=few(sf, .30), hole=.069, nape=.012); crossed('coat', sf, .0135)
    for k in 'LR': cuff('cuff', sf, k, .404, .440, 'ts', gap=.0030, flare=.0025, lining='coat:50')
    hands('skin', .420, name='hands', kind=1); legs = trousers('trousers', 'pants', 'gather', full=1.10); shins(t0=1.24, turns=5, n=10); shoes('boots', 'boot', 'boot', top=1.84, trim='boot:30', band=.012); dn = lambda t: ty(t) - HY
    jacket_skirt(sf, legs, dn(1.66), trim='th', flare=(.060, .064), band=.0160, split=-.30, fl=1.4, round_=.03, length=.58); underskirt('floor', ('skirtL', 'skirtR', 'skirtB'), dn(1.66) + .12, 'coat:60')
    sash(sf, .058, .114, .068, ('skirtL', 'skirtR'), (-.170, -.245))
    with piece(4): waistcoat(sf, 'over', 'over:40', hem=.090, gap=.0170)
    with piece(5): kerchief('shawl', sf, 'shawl', r0=.058, front=.300, back=.150, side=.415, trim='shawl:30', lift=.011)
    with piece(6): carried(sf, -1, ('skirtL', 'skirtR', 'skirtB'))
    finish(**CALM)
def apron():
    """For work: sleeves rolled above the elbow, loose trousers, and an apron from the chest to the knee, tied at the back."""
    _w.ID = 'c_clerk'; sf = shell('coat', easy(.0095, .008, .004, puff=(.18, .004, .06), end=.80), 60, ball=.050); coat('coat', sf, 'coat', end=.236, hem=.080, S=few(sf, .20), hole=.069, nape=.012); crossed('coat', sf, .0115)
    for k in 'LR': cuff('rollA', sf, k, .206, .240, 'coat:14', gap=.0045, flare=.0030, fold=.0060, lining='coat:45'); cuff('rollB', sf, k, .232, .258, 'coat:22', gap=.0010, flare=.0020, fold=.0050, lining='coat:45')
    hands('skin', .420, name='hands', kind=1); forearms(.228); legs = trousers('trousers', 'pants', 'straight', full=1.08, end=1.70); shoes('boots', 'boot', 'heavy', top=1.70, trim='boot:30', band=.012); fl = [(.35, .30, .010, .04), (1.15, .26, .008, .08), (2.0, .27, .010, .05), (2.8, .28, .009, .06)]; kw = dict(legs=legs, h0=.070, hung=True)
    girdle('belt', sf, 'coat:40', .078, .098, gap=.004, bulge=.001, out=True, n=40); hang('skirtF', sf, -.10, PI + .10, lambda u: -.105, 'coat', None, flutes=fl, sides=(False, False), lay=.0, flare=(.030, .030), band=.012, slit=True, length=.19, **kw); hang('skirtB', sf, PI - .10, 2 * PI + .10, lambda u: -.115, 'coat', None, flutes=[(PI + a, w, g, s) for a, w, g, s in fl], front=False, sides=(False, False), lay=-.004, flare=(.030, .032), band=.012, slit=True, length=.19, **kw)
    bib('bib', sf, 'over', trim='over:30'); hem = ty(1.06) - HY; hang('apron', sf, PI / 2 - 1.24, PI / 2 + 1.24, lambda u: hem + .05 * abs(2 * u - 1) ** 6, 'over', 'over:30', flutes=[(.75, .28, .013, .04), (1.45, .26, .011, .08), (2.25, .28, .014, .05)], flare=(.036, .036), sides=(True, True), lay=.008, over=70, length=.44, band=.010, **kw)
    girdle('strings', PS('coat', 'belt', 'bib'), 'over:22', .072, .096, gap=.005, bulge=.002, out=True, n=48); bow('bow', Surf(sf.P, sf.F, sf.W), 'over:22', .084, kw)
    with piece(1): hang('cloth', sf, .18, .74, lambda u: -.135 + .03 * u, 'under', 'under:20', flutes=[(.46, .16, .010, .02)], flare=(.036, .036), sides=(True, True), lay=.022, over=74.5, length=.22, band=.010, **kw)
    with piece(2): hang('pocket', sf, PI / 2 - .30, PI / 2 + .52, lambda u: -.165, 'over:16', 'over:36', flutes=[], flare=(.036, .036), sides=(True, True), lay=.0135, over=74.5, length=.24, band=.008, legs=legs, h0=-.045, hung=True)
    with piece(4): kerchief('shawl', sf, 'shawl', r0=.056, front=.385, back=.290, side=.455, lift=.012)
    finish(**CALM)
def child():
    """A child's smock over wide trousers to the calf, soft shoes. Cut on the same slight grown figure as the rest and only fitted to a child in the game."""
    _w.ID = 'c_clerk'; g0 = easy(.0120, .008, .002, puff=(.30, .004, .07), end=.80); sf = shell('coat', lambda P, s, a: g0(P, s, a) + a * .0140 * sstep(.20, .390, s), 60, ball=.050); coat('coat', sf, 'coat', end=.398, hem=.080, S=few(sf, .34), hole=.069, nape=.012); crossed('coat', sf, .0125)
    for k in 'LR': cuff('cuff', sf, k, .378, .404, 'ts', gap=.0030, flare=.0015, lining='coat:45')
    hands('skin', .420, name='hands', kind=1); forearms(.228); legs = trousers('trousers', 'pants', 'loose', full=1.05, end=1.36); shins(t0=1.24, turns=5, n=10); shoes('boots', 'boot', 'boot', top=1.84, trim='boot:30', band=.012)
    hem = -.165; fl = [(.35, .30, .015, .02), (1.10, .26, .014, .04), (1.95, .27, .016, .03), (2.75, .28, .014, .03)]; kw = dict(legs=legs, flare=(.054, .056), h0=.070, band=.020, hung=True, length=.25, sides=(False, False))
    hang('skirtF', sf, -.10, PI + .10, lambda u: hem, 'coat', 'th', flutes=fl, lay=.0, **kw); hang('skirtB', sf, PI - .10, 2 * PI + .10, lambda u: hem - .006, 'coat', 'th', flutes=[(PI + a, w, g, s) for a, w, g, s in fl], front=False, lay=-.003, **kw)
    sash(sf, .062, .110, .066, ('skirtF',), (-.100, -.145))
    with piece(4): waistcoat(sf, 'over', 'over:40', gap=.0170)
    with piece(5): kerchief('shawl', sf, 'shawl', r0=.058, front=.350, back=.260, side=.440)
    finish(**CALM)
def _dim():
    """The joints it was cut on (hips, leg, shoulder across and up, head), what the same person measures in code, and half the width of the neck: what src/models/dress.ts fits it by."""
    d = DIM; return dict(cut=[float(x) for x in (HY, (HIPY - ANK) / .82, SH, JP['aL'][2] - HY, JP['head'][2] - HY)], was=[d['hip'], *d['hem'][:2], d['front'], d['belly'], d['back']], neck=(.0265 if LOOK.get('fem', 0) > .5 else .0300) * RIG['bind'][RIG['names'].index('head')][0])
MAN = dict(waist=.94, t=.12, arm=.94, fore=.94, thigh=.94, calf=.94, hand=1.03, trunk=[(-.12, 1., 1., 1.), (.10, 1., 1.02, 1.), (.36, 1., .98, 1.)], armline=[(0, 1.04), (.08, 1.), (.262, .96), (.45, 1.)])
WOMAN = dict(waist=.80, t=.95, arm=.88, fore=.88, thigh=.90, calf=.92, hand=.98, trunk=[(-.12, 1., .98, .98), (.0, 1., .98, .98), (.12, 1., 1., 1.), (.36, 1., .97, 1.)])
CAST = {
    'o_tunic': dict(wear=tunic, armfree=.20, need=('coat', 'trousers', 'skirtF', 'skirtB', 'boots', 'collar', 'belt'), dim=_dim(), body=MAN),
    'o_skirt': dict(wear=skirt, armfree=.20, need=('coat', 'trousers', 'skirtL', 'skirtR', 'skirtB', 'underF', 'underB', 'boots', 'belt'), dim=_dim(), body=WOMAN),
    'o_smock': dict(wear=smock, armfree=.20, need=('coat', 'trousers', 'skirtF', 'skirtB', 'boots', 'belt'), dim=_dim(), body=WOMAN),
    'o_robe': dict(wear=robe, need=('coat', 'trousers', 'skirtL', 'skirtR', 'skirtB', 'boots', 'belt'), dim=_dim(), body=MAN),
    'o_apron': dict(wear=apron, armfree=.20, need=('coat', 'trousers', 'skirtF', 'skirtB', 'apron', 'bib', 'boots', 'lapelL', 'lapelR'), dim=_dim(), body=MAN),
    'o_child': dict(wear=child, armfree=.20, need=('coat', 'trousers', 'skirtF', 'skirtB', 'boots', 'belt'), dim=_dim(), body=MAN),
}
