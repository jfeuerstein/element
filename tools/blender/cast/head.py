"""Skull, face, ears and neck of anybody in the cast. The stylised CC0 heads (Blender Studio, Julien Kaspar) are blended man to woman, eyes and mouth
closed over because the game draws them, and then carried height by height to the skull that person's face is drawn for: `own`, `face`, age and build
in cast.ts are the only controls. usage: blender -b --python head.py -- dao tavik ..."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import muzzle
from moulds import MOULD
bpy.ops.wm.open_mainfile(filepath=os.environ.get('HERO_BASE', cloth.work('base.blend')))
ME, FE = (bpy.data.objects[f'GEO-body_{s}_stylized'].data for s in ('male', 'female')); Q = quads(ME); fs = np.empty(len(ME.polygons), int); ME.attributes['.sculpt_face_set'].data.foreach_get('value', fs); VM, VF = b2g(coords(ME)), b2g(coords(FE))
HEADT = (27, 28, 29, 44, 45, 46, 47, 48); IN = (37, 49)
def post_(p, Y, F4, tag, nk, em_, headv, T_in, y0=.004):
    """The crowd wears coats cut in code, and an open one shows the whole neck. The sculpted neck ends in rags at the shoulders, so it is cut off above them and
    the neck these coats were cut for grows out of its edge."""
    f = np.where(F4 >= 0, F4, F4[:, :1]); live = ~((Y[f][:, :, 1].min(1) < y0) & (nk[f].min(1) > .3)); e = {}
    for q in F4[live]:
        q = [int(i) for i in q if i >= 0]
        for a, b in zip(q, q[1:] + q[:1]): e[(a, b)] = 1
    nx = {b: a for a, b in e if (b, a) not in e and Y[a][1] < .05 and nk[a] > .2}; best = []
    while nx:
        a0 = next(iter(nx)); loop = [a0]
        while loop[-1] in nx: loop.append(nx.pop(loop[-1]))
        if len(loop) > len(best): best = loop
    loop = best[:-1] if best[0] == best[-1] else best; m = len(loop); L = Y[loop]; a = np.arctan2(L[:, 0], L[:, 2] - p.nz(L[:, 1])); ys = [-.006, -.018, -.031, -.045, -.060, -.074, -.088] if p.kid < 1 else [-.006, -.016, -.026, -.036, -.046]; R = []; top = L[:, 1]
    for k, yb in enumerate(ys):
        y = np.full(m, yb); w = p.nw() * p.nf(y) * (1 - .06 * clamp((.012 - y) / .03) - .42 * clamp((-.024 - y) / .035)); inn = clamp((.012 - y) / .03); z = p.nz(y) + np.cos(a) * (p.nw() * .98 + .002) * p.nf(y); z = lerp(z, np.maximum(lerp(-.0525 + .038 * clamp((-.018 - y) / .036), -.0375, p.kid), z), inn); q = np.stack([np.sin(a) * w, y, z], 1)
        if k == 0: q = q * .6 + np.stack([L[:, 0], y, L[:, 2]], 1) * .4
        R.append(q)
    n = len(Y); N = np.concatenate(R); idx = [np.array(loop)] + [n + k * m + np.arange(m) for k in range(len(ys))]; j = np.roll(np.arange(m), -1); G = np.concatenate([np.stack([u[j], u, d, d[j]], 1) for u, d in zip(idx[:-1], idx[1:])]); c = np.cross(np.concatenate([Y, N])[G[:, 1]] - np.concatenate([Y, N])[G[:, 0]], np.concatenate([Y, N])[G[:, 2]] - np.concatenate([Y, N])[G[:, 0]])
    if (c * (np.concatenate([Y, N])[G].mean(1) * [1, 0, 1] - [0, 0, -.015])).sum() < 0: G = G[:, ::-1]
    x = np.zeros(len(N)); return np.concatenate([Y, N]), np.concatenate([F4[live], G]), np.concatenate([tag[live], np.full(len(G), 6)]), np.concatenate([nk, x + 1]), np.concatenate([em_, x]), np.concatenate([headv, x]), np.concatenate([T_in, x])
def mould(p, Y, F4, E, headv, ears, nosev, m, tip):
    """Brings a head to the measures of a model sheet (moulds.py): the width from in front, the edge of the far cheek when it is turned, the profile, and single
    places seen in two views. Every correction is spread softly over the skin, so nothing that was one smooth form is dented. Heights count from the chin; `free` are
    those where a beard hides the profile. Where these windows sit was set on a head with chin, mouth, nose and eye at 0, 36, 52 and 92 mm: `at` brings any other to it."""
    c0 = m.get('chin', p.cy); at = (lambda y: y) if 'chin' in m else (lambda y: np.interp(y, [c0 - .1, c0, p.my, p.ny, p.ey, .1965], [-.1, 0, .0356, .0523, .0925, .1965])); eyex = m.get('eye', 31.) / 1000
    n = len(Y); G = lambda t: (c0 + np.array([a for a, _ in t]) / 1000, np.array([b for _, b in t]) / 1000); hd = smooth_field(((headv > 0) & ~np.isin(np.arange(n), ears)).astype(float), E, n, 2); ink = .0013          # the drawing was measured to the middle of its ink, which here is laid round the outside
    on = np.array([f[f >= 0][:3] for f in F4 if (headv[f[f >= 0]] > 0).all() and not np.isin(f[f >= 0], ears).any()]); g = [(a, b) for a in np.linspace(0, 1, 8) for b in np.linspace(0, 1 - a, 8)]; cloud = lambda: np.concatenate([Y[on[:, 0]] * (1 - a - b) + Y[on[:, 1]] * a + Y[on[:, 2]] * b for a, b in g]); calm = lambda D, it=4: smooth_field(D, E, n, it); blur = lambda e: np.convolve(np.pad(e, 2, mode='edge'), [.1, .2, .4, .2, .1], 'valid'); said = {}
    def front():
        fy, fw = G(m['front']); ys = np.linspace(c0 + .002, .186, 60); C = cloud(); w = np.array([np.abs(C[(np.abs(C[:, 1] - y) < .0022) & (C[:, 2] > -.045)][:, 0]).max(initial=.004) for y in ys]); e = np.where((ys > fy[0] - .001) & (ys < fy[-1] + .003), np.interp(ys, fy, fw - ink) - w, 0); k = blur(e / w); said['front'] = e; D = np.zeros_like(Y); D[:, 0] = Y[:, 0] * np.interp(Y[:, 1], ys, k) * sstep(-.004, .004, Y[:, 1] - c0) * hd * sstep(-.050, -.006, Y[:, 2]); Y[:] += calm(D)
    def turn():                                                          # the edge of the far cheek, which neither of the other two views shows
        a = np.radians(m['turn'][0]); ty, tw = G(m['turn'][1]); ca, sa = np.cos(a), np.sin(a); az = np.radians(90 - m['turn'][0]); C = cloud(); o = np.abs(C[:, 0]) * ca + (C[:, 2] - .045) * sa; yt = np.linspace(ty[0], ty[-1], 40); w = np.array([o[(np.abs(C[:, 1] - y) < .0022)].max(initial=0) for y in yt]); e = np.interp(yt, ty, tw - ink) - w; e = e - np.median(e) * .7; said['turn'] = e          # (its shape counts more than where it stands: a drawing is turned about no exact axis)
        N = unit(smooth_field(normals(Y, F4), E, n, 24)); th = np.arctan2(np.abs(N[:, 0]), N[:, 2]); k = .6 * np.interp(Y[:, 1], yt, blur(e)) * np.exp(-((th - az) / .40) ** 2) * hd * sstep(ty[0], ty[0] + .012, Y[:, 1]) * (1 - sstep(ty[-1], ty[-1] + .02, Y[:, 1])) * sstep(.0, .02, Y[:, 2]) * sstep(.030, .046, np.abs(Y[:, 0])); D = np.zeros_like(Y); D[:, 0] = np.sign(Y[:, 0]) * np.sin(az) * k; D[:, 2] = np.cos(az) * k; Y[:] += calm(D)
    def spots():                                                         # places that both views show: how far across, how high, how far ahead
        q = np.array(m['spots']) / 1000 + [0, c0, 0]; C = cloud(); D = np.zeros_like(Y); K = np.array([[np.exp(-(((a[0] - b[0]) / .013) ** 2 + ((a[1] - b[1]) / .013) ** 2)) for b in q] for a in q]); e = []
        for x, y, z in q: r = np.hypot(np.abs(C[:, 0]) - x, C[:, 1] - y); k = C[(r < .0025) & (C[:, 2] > -.02)]; e.append(z - k[:, 2].max(initial=-.02))
        said['spots'] = np.array(e); w = np.linalg.solve(K + np.eye(len(q)) * .15, np.array(e)); D[:, 2] = sum(w_ * np.exp(-(((np.abs(Y[:, 0]) - x) / .013) ** 2 + ((Y[:, 1] - y) / .013) ** 2)) for w_, (x, y, z) in zip(w, q)) * hd * sstep(-.01, .02, Y[:, 2]); Y[:] += calm(D)
    def line():                                                          # the profile. Under the tip of the nose it turns back on itself: there it goes along with what is above and below
        ly, lz = G(m['line']); C = cloud(); C = C[np.abs(C[:, 0]) < .0016]; yl = np.concatenate([np.linspace(c0 + .0015, p.ny - .0045, 26), np.linspace(tip + .0005, .154, 46)]); z = np.array([C[np.abs(C[:, 1] - y) < .0014][:, 2].max(initial=-1) for y in yl]); ok = z > 0; e = np.interp(yl, ly, lz - .0006) - z; e = np.interp(yl, yl[ok], e[ok]); e = np.where([any(a / 1000 < v - c0 < b / 1000 for a, b in m.get('free', ())) for v in yl], 0, e); e = blur(e) if 'free' in m else e; said['line'] = e; ax = np.abs(Y[:, 0]); y = at(Y[:, 1])
        broad = np.interp(y, [0, .010, .024, .030, .042, .052, .060, .086, .098, .112, .130], [.017, .019, .024, .022, .022, .018, .0095, .0095, .016, .034, .045]); D = np.zeros_like(Y); D[:, 2] = np.interp(Y[:, 1], yl, e) * np.exp(-(ax / broad) ** 2) * hd * sstep(.02, .045, Y[:, 2]) * sstep(-.004, .002, y); Y[:] += calm(D, 1)
    if 'back' in m:
        by, bz = G(m['back']); C = cloud(); zb = np.array([C[np.abs(C[:, 1] - y) < .003][:, 2].min(initial=0) for y in by]); k = np.interp(Y[:, 1], by, (bz + .012) / np.minimum(zb + .012, -.01)); Y[:, 2] = np.where(Y[:, 2] < -.012, -.012 + (Y[:, 2] + .012) * lerp(1, k, hd * sstep(.055, .075, at(Y[:, 1]))), Y[:, 2])
    for i in range(8): [f() for k, f in (('spots', spots), ('turn', turn), ('front', front), ('line', line)) if k in m and (i < 6 or k in ('front', 'line'))]
    e_ = np.abs(Y[:, 0]); soft_ = hd * np.exp(-(((e_ - eyex) / .017) ** 2 + ((Y[:, 1] - p.ey) / .014) ** 2) ** 2) * (Y[:, 2] > .02); Y[:] = smooth_field(Y, E, n, 26, .5, 1 - soft_)          # the ball of the eye is one calm swelling: the eye is drawn on it, and a dent would show it twice
    if 'crown' in m: Y[:, 1] += m['crown'] / 1000 * hd * sstep(.135, .1965, Y[:, 1])                # a bald head that stands higher than the rest
    if '-v' in sys.argv: [print('mould', k, np.round(v[::1 if k == 'spots' else 4] * 1000, 1).tolist()) for k, v in said.items()]
    return Y
def make(p):
    q, kid, old, f = p.q, p.kid, p.oldy, p.f; t = float(np.interp(f, [0, 1], [.12, .9])); t = lerp(t, .6, kid); V = VM * (1 - t) + VF * t
    reg0 = lambda *s: np.unique(Q[np.isin(fs, s)]); hv0 = reg0(*HEADT, *IN); chin_y = V[reg0(47, 48, 46, 27, 28, 45, 44)]; 
    low = V[hv0][:, 1].min(); top = V[hv0][:, 1].max(); s = (.1965 - p.cy) / (top - low * 1.0); cenz = V[hv0][:, 2].mean()
    # only head, neck and a hand's breadth below
    pick = np.isin(fs, HEADT + IN + (6,)) | (np.isin(fs, (259,)) & (V[Q][:, :, 1].min(1) > low - .115 / s) & (np.abs(V[Q][:, :, 0]).max(1) < .085 / s)); q4, fset = Q[pick], fs[pick]; u = np.unique(q4); ren = np.full(len(V), -1); ren[u] = np.arange(len(u)); q4 = ren[q4]; X = V[u] * s; X[:, 1] -= X[:, 1].max() - .1965; X[:, 2] -= X[:, 2].mean() + .010
    reg = lambda *s: np.unique(q4[np.isin(fset, s)])
    keepf = ~np.isin(fset, IN); up, lo = np.intersect1d(reg(47), reg(49)), np.intersect1d(reg(48), reg(49)); F = [tuple(int(i) for i in x) for x in q4[keepf]]; tag = list(fset[keepf]); X = list(X); ai, bi = (list(r[np.argsort([X[i][0] for i in r])]) for r in (up, lo))
    for i in range(len(ai) - 1):
        g = [ai[i], ai[i + 1], bi[i + 1], bi[i]]; g = [v for k, v in enumerate(g) if v not in g[:k]]
        if len(g) > 2: F.append(tuple(int(i) for i in g)); tag.append(47)
    for side in (1, -1):                                                 # an eye: rings that shrink to a point
        ring = [int(i) for i in np.intersect1d(reg(28), reg(37)) if X[i][0] * side > 0]; c = np.mean([X[i] for i in ring], 0); ring.sort(key=lambda i: np.arctan2(X[i][1] - c[1], X[i][0] - c[0])); n = len(ring); prev = ring
        a, b = ring[0], ring[1]; ccw = any((b, a) == (f[i], f[(i + 1) % len(f)]) for f in F for i in range(len(f)))
        def tri(*v): F.append(v if ccw else v[::-1]); tag.append(28)
        for k in range(1, 6):
            cur = []
            for i in ring: X.append(c + (X[i] - c) * (1 - k / 6)); cur.append(len(X) - 1)
            for i in range(n): tri(prev[i], prev[(i + 1) % n], cur[(i + 1) % n], cur[i])
            prev = cur
        X.append(c); m = len(X) - 1
        for i in range(n): tri(prev[i], prev[(i + 1) % n], m)
    X = np.array(X); tag = np.array(tag); n = len(X); F4 = np.array([list(f) + [-1] * (4 - len(f)) for f in F]); E = edges(F4); nb = [[] for _ in range(n)]
    for a, b in E: nb[a].append(b); nb[b].append(a)
    rg = lambda *s: np.unique([i for f, t in zip(F, tag) if t in s for i in f])
    def grow(r, k=1):
        r = set(int(i) for i in r)
        for _ in range(k): r |= {j for i in r for j in nb[i]}
        return np.array(sorted(r))
    def plate(X, free):
        free = np.array(sorted(set(int(i) for i in free))); rows = grow(free, 1); allv = grow(rows, 1); ix = {v: i for i, v in enumerate(allv)}; A = np.zeros((len(rows), len(allv)))
        for r, v in enumerate(rows): A[r, ix[v]] = 1; A[r, [ix[j] for j in nb[v]]] -= 1 / len(nb[v])
        fr = np.array([ix[v] for v in free]); fx = np.setdiff1d(np.arange(len(allv)), fr); Y = X.copy(); Y[free] = np.linalg.lstsq(A[:, fr], -A[:, fx] @ X[allv[fx]], rcond=None)[0]; return Y
    msk = lambda r: np.isin(np.arange(n), r).astype(float); soft = lambda m, it: smooth_field(m, E, n, it)
    def drum(X, free, k): Y = plate(X, free); Z = smooth_field(Y, E, n, 400, .9, 1 - msk(free)); return Y * (1 - k) + Z * k
    calm = lambda X, r, it, w=3: smooth_field(X, E, n, it, .5, 1 - soft(msk(r), w))
    headv = msk(rg(*HEADT)); ears = rg(29); eye = grow(rg(27, 28), 1); eye_y = X[rg(28)][:, 1].mean(); X = calm(drum(X, eye, .75), grow(eye, 1), 12)
    lipv = X[rg(47, 48)]; mouth_y = lipv[np.argsort(-lipv[:, 2])[:40]][:, 1].mean(); lips = grow(rg(47, 48), 1); X = calm(drum(X, lips, .6), grow(lips, 1), 10); nose = grow(rg(45), 2); base = plate(X, nose); nlow = X[rg(45)][:, 1].min()
    # ---- heights: every landmark goes where the drawn face expects it
    mid = np.where((headv > 0) & (np.abs(X[:, 0]) < .004) & (X[:, 2] > .02))[0]; chin = X[mid][:, 1].min(); src = [chin - .1, chin, mouth_y, nlow + .003, eye_y, X[headv > 0][:, 1].max()]; dst = [p.cy - .1, p.cy, p.my, p.ny - .001, p.ey, .1965]
    def ymap(y):
        a, d = np.array(src), np.array(dst); h = np.diff(a); m = np.diff(d) / h; t = np.empty(len(a)); t[0], t[-1] = m[0], m[-1]; t[1:-1] = 2 * m[:-1] * m[1:] / (m[:-1] + m[1:]); i = np.clip(np.searchsorted(a, y) - 1, 0, len(h) - 1); u = (y - a[i]) / h[i]
        return d[i] * (1 + 2 * u) * (1 - u) ** 2 + t[i] * h[i] * u * (1 - u) ** 2 + d[i + 1] * u * u * (3 - 2 * u) + t[i + 1] * h[i] * u * u * (u - 1)
    Xn, Bn = X.copy(), base.copy(); Xn[:, 1], Bn[:, 1] = ymap(X[:, 1]), ymap(base[:, 1])
    # ---- widths and depths, from the rows of the drawn skull
    ys = np.linspace(p.cy + .001, .194, 48); skull = np.setdiff1d(np.where(headv > 0)[0], grow(ears, 2)); sk = msk(skull) > 0; ff = np.array([f for f in F4 if sk[f[f >= 0]].all()]); ff = np.where(ff < 0, ff[:, 2:3], ff)
    g = np.linspace(0, 1, 7); gu, gv = [a.ravel()[:, None, None] for a in np.meshgrid(g, g)]; fill = lambda P: ((P[ff[:, 0]] * (1 - gu) + P[ff[:, 1]] * gu) * (1 - gv) + (P[ff[:, 3]] * (1 - gu) + P[ff[:, 2]] * gu) * gv).reshape(-1, 3)
    def prof(P):
        r = []
        for y in ys: k = P[np.abs(P[:, 1] - y) < .0035]; c = k[np.abs(k[:, 0]) < .010]; r.append((np.abs(k[:, 0]).max(), c[:, 2].max(), c[:, 2].min()))
        r = np.array(r); return np.stack([np.convolve(np.pad(r[:, k], 2, mode='edge'), [.1, .2, .4, .2, .1], 'valid') for k in range(3)], 1)
    T = np.stack(p.row(ys), 1); A = prof(fill(Bn)); dz = np.interp(p.my, ys, T[:, 1]) * .5 + np.interp(p.ey + .02, ys, T[:, 1]) * .5 - np.interp(p.my, ys, A[:, 1]) * .5 - np.interp(p.ey + .02, ys, A[:, 1]) * .5
    Xn[:, 2] += dz; Bn[:, 2] += dz; A[:, 1:] += dz; KK = np.array([lerp(.86, .92, kid), .90, .80]); W3 = A * (1 - KK) + T * KK; W3[:, 1] -= .0010
    def warp(Y):
        y = np.clip(Y[:, 1], ys[0], ys[-1]); a = [np.interp(y, ys, A[:, k]) for k in range(3)]; t = [np.interp(y, ys, W3[:, k]) for k in range(3)]; R = Y.copy(); R[:, 0] = Y[:, 0] * t[0] / np.maximum(a[0], .004); c0 = -.012; z = Y[:, 2] - c0; fr = sstep(-.03, .03, z)
        R[:, 2] = c0 + z * (fr * (t[1] - c0) / (a[1] - c0) + (1 - fr) * (t[2] - c0) / np.minimum(a[2] - c0, -.01)); return R
    cw = (sstep(p.cy - .006, p.cy + .012, Xn[:, 1]) * (1 - (1 - sstep(-.03, .01, Xn[:, 2])) * (1 - sstep(.045, .080, Xn[:, 1]))))[:, None]; Xw = Xn + (warp(Xn) - Xn) * cw; Bw = Bn + (warp(Bn) - Bn) * cw
    # ---- the nose: the sculpted form, its ridge brought to this person's own line (reach, scoop, hump, tip)
    dn = smooth_field(Xw - Bw, E, n, 3); top = p.ey + .008; tip = p.ny + .0052 + q['nt'] + kid * .001 + f * .0006 - old * .001; bs = p.ny - .0044; Hn = .0178 + q['nl'] * .8 - f * .0018 - kid * .005 + old * .0012
    def side(v): u = clamp((top - v) / (top - tip)); return np.where(v > tip, lerp(.0008, Hn, u ** (1.25 + f * .2 + kid * .45 + q['np'])) + q['hump'] * .0052 * Gs((top - v) / (top - tip), .42, .26), Hn * np.sqrt(clamp((v - bs) / (tip - bs))))
    want = lambda y: (side(y - .004) + 2 * side(y - .002) + 2 * side(y) + 2 * side(y + .002) + side(y + .004)) / 8 * .98
    yn = np.linspace(bs - .004, top, 40); rid = np.array([dn[nose][(np.abs(Xw[nose][:, 1] - y) < .0035) & (np.abs(Xw[nose][:, 0]) < .006)][:, 2].max(initial=.0005) for y in yn]); ratio = clamp(want(yn) / np.maximum(rid, .0022), .25, 3.0); ratio = np.convolve(np.pad(ratio, 2, mode='edge'), [.1, .2, .4, .2, .1], 'valid'); rz = np.interp(Xw[:, 1], yn, ratio)
    if '-v' in sys.argv: print('nose', np.round(np.stack([yn, rid, want(yn), ratio], 1)[::4], 4).tolist())
    NW = MOULD[p.id]['nose'] / 15.8 if 'nose' in MOULD.get(p.id, ()) else (.80 + q['nw'] * 34 - .05 * f) * lerp(1, .84, kid); e = soft(msk(nose), 2)[:, None]; Y = Xw * (1 - e) + np.stack([Bw[:, 0] * (NW * .5 + .5) + dn[:, 0] * NW, Bw[:, 1] + dn[:, 1] * .5, Bw[:, 2] + np.where(dn[:, 2] > 0, dn[:, 2] * rz, dn[:, 2] * .4)], 1) * e
    # ---- what the drawing asks of the front of the face: small lips, a dip under them, sockets, cheekbone and the hollow below it
    ax = np.abs(Y[:, 0]); y = Y[:, 1]; fr = sstep(.02, .05, Y[:, 2]); full = 1 - clamp(q['fat'] * 60)
    # a profile goes down in steps: the brow stands out, the root of the nose falls back, the chin comes forward again. Without them it is one flat board
    d = (1 - kid * .6) * ((.0028 - .0014 * f) * Gs(ax, 0, .034) * Gs(y, p.ey + .0200, .0076) - (.0038 - .0006 * f) * Gs(ax, 0, .0125) * Gs(y, p.ey + .0045, .0076)) + (.0044 - .0014 * f) * (1 - kid * .5) * Gs(ax, 0, .0170) * Gs(y, p.cy + .0095, .0080)
    d += (1 - kid * .45) * (-.0022 * Gs(ax, .053, .0145) * Gs(y, p.ey + .0015, .0105) - .0014 * full * Gs(ax, .041, .0135) * Gs(y, p.low(.0345), .0125)) + .0020 * Gs(ax, .05, .017) * Gs(y, p.ey - .0225 - kid * .004, .0115) + .0012 * (1 - f * .65) * (1 - kid) * Gs(ax, .024, .02) * Gs(y, p.ey + .0165, .006) - full * (.0004 + .0010 * q['hol'] * (1 - kid) + old * .0014) * Gs(ax, .041, .013) * Gs(y, p.low(.048), .014) - .0020 * Gs(ax, p.ex, .016) * Gs(y, p.ey, .010); Y[:, 2] += d * fr
    # and a woman's far cheek, turned half away: in at the socket, out over the cheekbone, in again to the mouth. One straight slope from brow to chin is a mask
    wo = float(sstep(.5, .85, f)) * (1 - kid) * (1 - old * .4); o2 = wo * (-.0044 * Gs(ax, .061, .0120) * Gs(y, p.ey + .0030, .0092) + .0024 * Gs(ax, .055, .0160) * Gs(y, p.ey - .0235, .0095) - .0012 * Gs(ax, .040, .0120) * Gs(y, p.low(.036), .0085)); r2 = np.hypot(Y[:, 0], Y[:, 2] + .004); Y[:, 2] += o2 * (Y[:, 2] + .004) / np.maximum(r2, .01) * fr; Y[:, 0] += o2 * Y[:, 0] / np.maximum(r2, .01) * fr; Y = calm(Y, lips, 5, 2); tv = np.where(headv > 0)[0]; tv = tv[Y[tv][:, 2].argmax()]; Y = calm(Y, np.where(np.linalg.norm(Y - Y[tv], axis=1) < .0105)[0], 5, 2)          # nothing left of the sculpted lips, and a soft tip
    nw = .0104 + q['nw'] * .9 - .0010 * kid; Y = muzzle.under(Y, F4, E, nose, p.ny, tip, nw)
    # ---- the mouth is cut in: from here on there are more points than before
    w0 = muzzle.width(p.look, p.F); Y, F4, tag, T_in = muzzle.lay(Y, F4, tag, p.my, w0); n = len(Y); F = tris4(F4); E = edges(F4); nb = [[] for _ in range(n)]
    for a, b in E: nb[a].append(b); nb[b].append(a)
    headv = msk(rg(*HEADT, 49)); ears = rg(29); lips = rg(47, 49); Y = muzzle.flat(Y, F4, p.my, p.ny); Y[:, 2] += muzzle.lips(Y, p.my, w0, f, kid, q['lip'], 1 - old * .2); m_ = MOULD.get(p.id)
    if m_: Y = mould(p, Y, F4, E, headv, ears, nose, m_, tip)
    # ---- ears: as tall as from the brow to under the nose, close to the head, their top leaning back
    eh = ((p.ey - p.ny) * .58 + .0066) * (1 + q['er']); em = (p.ey + p.ny) / 2 + .0050; ez = -.0300 + .004 * kid
    if m_ and 'ear' in m_: ez, em, eh = m_['ear'][0] / 1000, m_['ear'][1] / 1000, m_['ear'][2] / 2000
    for sg in (1, -1):
        r = np.array([i for i in ears if Y[i][0] * sg > 0]); m = soft(msk(grow(r, 1)), 3)[:, None]; inner = np.setdiff1d(grow(r, 1), ears); c = Y[inner].mean(0); hgt = np.ptp(Y[r][:, 1]); k = 2 * eh * .97 / hgt; o = (Y - c) * [.70 * k, k, k * .96]; zn = ez + c[2] - Y[r][:, 2].mean(); sk2 = (np.abs(Y[:, 1] - em) < .010) & (headv > 0) & (msk(grow(r, 1)) < 1) & (Y[:, 0] * sg > .03); cf = np.polyfit(Y[sk2][:, 2], Y[sk2][:, 0], 3); xs = lambda z: np.polyval(cf, z); c2 = np.array([c[0] + xs(zn) - xs(c[2]), em + (c[1] - Y[r][:, 1].mean()) * k, zn]); Y = Y * (1 - m) + (c2 + o) * m
        if m_: Y[:, 0] += sg * m[:, 0] * m_.get('ear', (0, 0, 0, 9.))[3] / 1000 * sstep(ez + .010, ez - .012, Y[:, 2])
        if sg > 0: info = f'ear z {Y[r][:, 2].min():.3f}..{Y[r][:, 2].max():.3f} x {Y[r][:, 0].max():.3f} skull {np.interp(em, ys, W3[:, 0]):.3f}'
    # ---- the neck: its own muscles, as wide and where the drawn neck is
    back = 1 - sstep(-.02, .015, Y[:, 2]); em_ = soft(msk(ears), 3); nk = (1 - sstep(p.cy - .030, p.cy + .004, Y[:, 1])) * (1 - back) + (1 - sstep(-.010, .050, Y[:, 1])) * back; nk *= 1 - em_; nk = soft(nk, 4); yy = Y[:, 1]; bins = np.linspace(-.10, .03, 14); st = (nk > .3) & (np.abs(Y[:, 0]) < .075)
    zc = np.array([(lambda z: (z.max() + z.min()) / 2)(Y[st & (np.abs(yy - b) < .012)][:, 2]) if (st & (np.abs(yy - b) < .012)).sum() > 8 else np.nan for b in bins]); ok = np.isfinite(zc); zc = np.interp(bins, bins[ok], zc[ok]); zs = np.interp(yy, bins, zc); rr = np.hypot(Y[:, 0], Y[:, 2] - zs)
    rm = np.array([np.median(rr[st & (np.abs(yy - b) < .012)]) if (st & (np.abs(yy - b) < .012)).sum() > 8 else np.nan for b in bins]); ok = np.isfinite(rm); rm = np.interp(yy, bins[ok], rm[ok]); rt = clamp(rr / rm, .80, 1.22); dirx = Y[:, 0] / np.maximum(rr, 1e-6), (Y[:, 2] - zs) / np.maximum(rr, 1e-6); R = p.nw() * p.nf(yy); a = np.arctan2(dirx[0], dirx[1])
    cord = .0021 * (1 - .75 * kid) * (1 - .35 * f) * sum(Gs(a, sg * lerp(.22, 1.05, clamp((yy + .056) / .070)), .15) for sg in (1, -1)) * sstep(.018, -.004, yy) * sstep(-.088, -.050, yy)
    if f < .5 and kid < .5: cord += .0022 * (1 - f) * Gs(a, 0, .16) * Gs(yy, p.cy - .030, .009)       # the throat
    Z = Y.copy(); rr2 = R * lerp(1, rt, .8) + cord; Z[:, 0] = dirx[0] * rr2; Z[:, 2] = p.nz(yy) + dirx[1] * rr2
    inn = clamp((.012 - yy) / .03); lim = lerp(-.0525 + .038 * clamp((-.018 - yy) / .036), -.0375, kid); Z[:, 2] = np.maximum(Z[:, 2], lerp(Z[:, 2].min(), lim, inn)); Z[:, 0] *= 1 - inn * .06 - .42 * clamp((-.024 - yy) / .035)          # inside the collar it draws in, or it comes out through the coat behind
    Y = Y * (1 - nk[:, None]) + Z * nk[:, None]
    seam = soft(((nk > .02) & (nk < .98)).astype(float), 2) * (1 - em_) * (1 - sstep(p.cy + .012, p.cy + .03, Y[:, 1]) * (1 - back)); Y = smooth_field(Y, E, n, 14, .5, 1 - seam * .8)
    if p.id.startswith('c_') or p.look.get('dress'):                       # and whoever has a head of their own over one of the outfits
        Y, F4, tag, nk, em_, headv, T_in = post_(p, Y, F4, tag, nk, em_, headv, T_in); n = len(Y); F = tris4(F4); E = edges(F4); nb = [[] for _ in range(n)]
        for a, b in E: nb[a].append(b); nb[b].append(a)
        Y = smooth_field(Y, E, n, 6, .5, 1 - (Gs(Y[:, 1], .002, .010) * (nk > .3)))
    # ---- shades that are drawn: under the jaw, the shadow the chin throws on the neck, the hollows of the ear
    N0 = normals(Y, F4); yy = Y[:, 1]; a = np.arctan2(Y[:, 0], Y[:, 2] - p.nz(yy)); neck = nk * (1 - headv) + nk * headv * .0; isneck = headv < .5
    edge = p.cy - .0065 - np.cos(a) * .0065 + np.sin(a) * .004 - .09 * clamp((.25 - np.cos(a)) / .7) ** 1.4; under = clamp((-unit(smooth_field(N0, E, n, 8, .5))[:, 1] - .44) / .30) * clamp((p.low(.05) - yy) / .008) * clamp((Y[:, 2] + .046) / .012) * clamp(.5 + (p.cy + .005 + .012 * sstep(.016, .048, np.abs(Y[:, 0])) - yy) / .008); S = np.where(isneck, clamp(.5 + (yy - edge) / .024), under); S = np.where(isneck & (yy > p.cy - .004) & (np.cos(a) > .1), 1, S); S = np.maximum(S, 0); jo = np.where(isneck, soft(S, 1), soft(S, 4)); S = np.where(em_ > .4, 0, jo); ch = sstep(p.cy - .024, p.cy - .014, yy) * (1 - sstep(p.cy + .012, p.cy + .020, yy)) * sstep(-.01, .02, Y[:, 2]); S = S * (1 - ch) + soft(S, 9) * ch          # from below, the edge of the shade under the chin is one curve
    sm = smooth_field(Y, E, n, 10, .5); cav = ((sm - Y) * N0).sum(1); es = msk(ears) * sstep(-.45, -.1, -np.abs(N0[:, 0]) * -1 * np.sign(N0[:, 0] * Y[:, 0])); S = np.maximum(S, clamp(.5 + (cav - .0011) / .0010) * msk(ears) * (N0[:, 0] * np.sign(Y[:, 0]) > .05))
    if m_: S = np.where(msk(ears) > 0, 0, S)                              # the hollow of the ear is drawn (sideM, face.ts)
    U = normals(calm(Y, grow(lips, 1), 24, 3), F4)                       # over the mouth the outline follows the calm form, or it leaves blots in the corners
    # ---- which joint moves what: as in people.ts
    w = clamp((yy + .05) / .065); sm_ = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(clamp((x - a) / (b - a))); jw = sm_(p.my - .0005, p.my - .013, yy) * sm_(.012, .048, Y[:, 2] + np.abs(Y[:, 0]) * .12) * sm_(p.cy - .05, p.cy - .012, yy); W = np.zeros((n, 30)); W[:, J['head']] = w * (1 - jw); W[:, J['jaw']] = w * jw; W[:, J['chest']] = 1 - w
    # ---- light: the head takes it as one egg with a hint of its planes, so no small bump ever cuts the edge of the shade; the neck as a post
    b0 = unit(smooth_field(N0, E, n, 12, .5)); eg = unit(np.stack([Y[:, 0] / .0056, np.maximum(-.03, yy - .105) / .021, (Y[:, 2] + .02) / .0105], 1)); un = np.maximum(clamp((-b0[:, 1] - .45) / .3) * clamp((p.low(.05) - yy) / .012), .22)[:, None]; hn = unit(N0 * .14 + (eg * (1 - un) + b0 * un) * .86); post = unit(np.stack([np.sin(a), a * 0, np.cos(a)], 1) * .7 + b0 * .3); k = np.clip(nk + em_ * 0, 0, 1)[:, None]; cn = unit(hn * (1 - k) + post * k); k = np.clip(msk(ears), 0, 1)[:, None]; open_ = unit(smooth_field(N0, E, n, 30, .5))[:, 0] * np.sign(Y[:, 0]) > .10; cn = unit(cn * (1 - k) + (unit(hn * .8 + unit(smooth_field(N0, E, n, 40, .5)) * .2) if m_ else unit(N0 * .7 + b0 * .3)) * k); cut = -.088 + kid * .042; live = np.array([(yy[f[f >= 0]] > cut).any() for f in F4]) & ~((np.abs(Y[np.maximum(F4, 0)][:, :, 0]).max(1) > .085) & (yy[np.maximum(F4, 0)].max(1) < 0)); F5 = F4[live]; tag = tag[live]; Y[:, 1] = np.maximum(Y[:, 1], cut); us = np.unique(F5[F5 >= 0]); ren = np.full(n, -1); ren[us] = np.arange(len(us)); F5 = np.where(F5 >= 0, ren[F5], -1); G4 = np.zeros((len(us), 4)); G4[msk(ears)[us] > 0, 3] = -1; G4[(msk(ears) > 0)[us] & ~open_[us] & bool(m_), 3] = -.3; G4[:, 0] = T_in[us]; Lw = np.where(T_in > 0, 0, 1)
    if (T_in > 0).any(): cn[T_in > 0] = unit(cn[T_in > 0] * [1, .2, 1])
    keep(p, 'skull', Y[us], F5, C=np.zeros(len(F5), int), W=W[us], N=cn[us], U=U[us], L=np.where(msk(ears)[us] > 0, .7, 1. - .75 * soft(msk(lips), 2)[us] * sstep(.008, .016, np.abs(Y[us][:, 0]))) * Lw[us], S=S[us], K=np.full(len(us), 2), G=G4, tag=tag, ear=msk(ears)[us], M=muzzle.measure(Y[us], F5, p.ny, tip, nw, kid, f))
    print(f'{p.id:8s} points {len(us)} faces {len(F5)} {info} nose {Y[headv > 0][:, 2].max():.4f} want {.08 + Hn:.4f} chin {p.cy:.4f} ear shade {(S[ears] > .5).mean():.2f}')
for i in arg_ids(): make(Person(i))
