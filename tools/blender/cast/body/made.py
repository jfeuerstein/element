"""Garments cut after the costume sheets of the 28 (as Dao Mei's were after hers): boots with a sole and a heel, trousers that bag over them, skirts that open evenly to the hem with a few long folds, coats that blouse over the belt, belts with a buckle, sashes with ends in their own colour."""
from folk import *
import hang as _h
SHAFT = [(1.18, .0560, .0590), (1.30, .0565, .0605), (1.42, .0545, .0590), (1.55, .0505, .0550), (1.68, .0465, .0505), (1.79, .0440, .0480), (1.87, .0398, .0440), (1.95, .0378, .0450), (2.0, .0370, .0455), (2.11, .036, .046)]
def _foot(): q = D_['P'][np.unique(D_['F'][np.isin(D_['tag'], [288, 316, 317, 318, 319, 320, 321, 322])])]; q = q[q[:, 0] > 0]; return q[:, 1].max(), q[:, 1].min()
def boots(col='boot', top=1.55, shaft=None, wide=1., long=1., sole='sole', out=.036, folds=1., cuff=None, edge=None, strap=None, back=True, size=.0092, tall=1., th=.0165, name='boots'):
    """A boot as it is drawn: the shaft straight, two creases where the ankle bends, a round low toe, the sole a slab of its own that stands out all round and is notched before the heel. out: how far the toes turn out (m from heel to toe). cuff: dict(h, out, split, col, trim) turns the top of the shaft over, split: the angle of a V cut into it. edge: colour of a bound edge."""
    heel, toe = _foot(); mid = heel * .72 + toe * .28; heel, toe = mid + (heel - mid) * long, mid + (toe - mid) * long; L = heel - toe + .024; sh = np.array(sorted(shaft or SHAFT)); yt0 = ty(top); outp = []; SV = []; US = []
    xs = lambda z: np.interp(z, [0, .3, .6, .85, 1], [.080, .080 + out * .12, .080 + out * .46, .080 + out * .80, .080 + out]); hw_ = lambda z: np.interp(z, [0, .03, .10, .28, .46, .66, .82, .93, 1], (.012, .026, .0355, .0370, .0385, .0475, .0460, .0350, .0130)) * wide; yy = lambda z: heel + .008 - z * L
    for s in (1, -1):
        zs = np.concatenate([[0, .02], np.linspace(.05, .95, 24), [.985, 1]]); n = 36; ht = np.interp(zs, [0, .03, .10, .28, .42, .56, .70, .84, .94, 1], (.034, .066, .088, .099, .092, .073, .056, .0475, .0400, .022)) * tall; G = np.zeros((len(zs), n, 3))
        for i, t in enumerate(zs):
            for j in range(n): a = j / n * 2 * PI - PI / 2; c, sn = np.cos(a), np.sin(a); e = .92 if sn < 0 else 1.; wx = np.sign(c) * abs(c) ** (.55 if sn < 0 else .90); wy = (sn * .5 + .5) ** (1.3 if sn < 0 else 1.); G[i, j] = np.array([xs(t) * s + wx * hw_(t) * e, yy(t), th * .7 + wy * ht[i]])
        P, F = grid(G); m = len(zs); f = [tuple(x) for x in F] + [tuple(range(n - 1, -1, -1)), tuple(range((m - 1) * n, m * n))]; A_ = np.arange(40) / 40 * 2 * PI; ys = np.linspace(.040, yt0, max(16, int((yt0 - .04) / .012))); G2 = np.zeros((len(ys), 40, 3))
        for i, y in enumerate(ys):
            t = yt(y); k = wide * .5 + .5; rx, rz = np.interp(t, sh[:, 0], sh[:, 1]) * k, np.interp(t, sh[:, 0], sh[:, 2]) * k; zc = np.interp(t, [1.2, 1.5, 1.8, 2.1], [-.004, -.012, -.010, -.006])
            for j, a in enumerate(A_): G2[i, j] = B2(s * .0805 + np.cos(a) * rx, y, zc + np.sin(a) * rz)
        P2, F2 = grid(G2); k = len(ys); P, F = welded([(P, f), (P2, [tuple(x) for x in F2] + [tuple(range(39, -1, -1)), tuple(range((k - 1) * 40, k * 40))])], size, 3); sf = Surf(P, F); g = .0074 * folds; w = .0085
        S = [(V(sf, s, (1.855, 2.75), (1.905, 1.75), (1.865, .75)), w, g), (V(sf, s, (1.945, 2.45), (1.985, 1.60), (1.950, .85)), w, g * .9)] + ([(V(sf, s, (1.80, -2.5), (1.84, -1.7), (1.80, -.8)), w, g * .85)] if back else []) + ([(V(sf, s, (1.76, .15), (1.70, .9), (1.72, 1.7)), .0105, g * .9)] if top < 1.7 else []) + ([(V(sf, s, (1.62, 2.9), (1.58, 2.1), (1.50, 1.4)), .0115, g * .9), (V(sf, s, (1.52, -.3), (1.46, -1.2), (1.50, -2.0)), .0115, g * .85)] if top < 1.4 else [])
        W = np.zeros((len(P), 30)); N_ = foot_w(P); kn = np.interp(P[:, 2] - KNEE, [-.06, -.02, .02], [0, .15, .5]); q = 'L' if s > 0 else 'R'; W[:, J['s' + q]] = (1 - N_) * (1 - kn); W[:, J['l' + q]] = (1 - N_) * kn; W[:, J['t' + q]] = N_; P, v = folded(P, F, S, col=col, W=W, dark=.50, it=1)
        tp = P[:, 2].max(); C = np.full(len(F), PAL[col])
        if edge: P = snap(P, F, lambda p: p[:, 2] - (tp - .013), size * .6); fc = np.array([P[[i for i in f_ if i >= 0]].mean(0) for f_ in F]); C[fc[:, 2] > tp - .013] = PAL[edge]; P = P + normals(P, F) * (.0022 * (P[:, 2] > tp - .0132))[:, None]
        outp.append((P, F, C)); SV.append(v)
        # the sole: its outline is the foot's, a little wider; the heel is a block of its own height
        o = np.concatenate([np.stack([np.linspace(.0, 1, 30) ** 1.0, np.ones(30)], 1), np.stack([np.linspace(1, 0, 30), -np.ones(30)], 1)]); u = lambda z, sd, x: np.array([xs(z) * s + sd * (hw_(z) + .0042) * x, 0, 0]); no = len(o); cen = lambda z: xs(z) * s
        lift = lambda z: .0095 * sstep(.300, .315, z) * sstep(.50, .40, z) + .006 * sstep(.86, 1.02, z) ** 1.3; rows = [(.02, 'b', 0), (.93, 'b', 0), (1., 'b', .0014), (1.02, 'm', 0), (1.0, 't', -.0010), (.93, 't', 0), (.02, 't', 0)]; Gs = np.zeros((len(rows), no, 3))
        for i, (x, w_, dz) in enumerate(rows):
            for j, (z, sd) in enumerate(o): z2 = .5 + (z - .5) * (1 + .016 * (x > .5)) * (1 if x > .5 else x); b = lift(z); h = b + dz if w_ == 'b' else (b + th) / 2 if w_ == 'm' else th + dz; Gs[i, j] = np.array([cen(z) + sd * (hw_(z) * .97 + .0012) * x * (1 if s > 0 else -1), yy(.5 + (z - .5) * (1.014 if x > .5 else 1)), max(h, .0004)])
        Ps, Fs = grid(Gs); US.append((Ps, outward(Ps, Fs, np.stack([[cen(z) for z, _ in o] * len(rows), Ps[:, 1], np.full(len(Ps), th / 2)], 1)), np.full(len(Fs), PAL[sole])))
    P, F, C = join(*outp); W = W0(len(P)); N_ = foot_w(P); kn = np.interp(P[:, 2] - KNEE, [-.06, -.02, .02], [0, .15, .5]); v = np.concatenate(SV)
    def wt(P, N_=None):
        W = W0(len(P)); N_ = foot_w(P) if N_ is None else N_; kn = np.interp(P[:, 2] - KNEE, [-.06, -.02, .02], [0, .15, .5])
        for q, sg in (('L', 1), ('R', -1)): k = P[:, 0] * sg > 0; W[k, J['s' + q]] = (1 - N_[k]) * (1 - kn[k]); W[k, J['l' + q]] = (1 - N_[k]) * kn[k]; W[k, J['t' + q]] = N_[k]
        return W
    sf = add(name, P, F, C, wt(P), N=calm_normals(P, F, 4, .6), U=normals(P, F), L=np.clip(1 - .7 * v, .3, 1)); Ps, Fs, Cs = join(*US); add(name + 'sole', Ps, Fs, Cs, wt(Ps), N=calm_normals(Ps, Fs, 1, .3), L=np.full(len(Ps), .7))
    if strap:
        t, w, c_ = strap
        for s in (1, -1): band(name + 'strap' + ('L' if s > 0 else 'R'), round_path(sf, np.array([xs(t) * s, yy(t), .046]), (0, -.80, .60), m=40, far=.10), sf, w, .0036, c_, n=40, smooth=1)
    if cuff:
        c = dict(h=.055, out=.011, split=None, col=col + '+12', trim=None, gap=.24, low=0.); c.update(cuff); parts = []; X = []
        for s in (1, -1):
            n = 40; a0 = (c['split'] if c['split'] is not None else -1.7); a0 = a0 if s > 0 else PI - a0; rows = np.array([0, .02, .10, .30, .55, .80, 1 - .0135 / c['h'], 1 - .0118 / c['h'], 1.] if c['trim'] else [0, .02, .10, .30, .55, .80, .95, 1.]); G = np.zeros((len(rows), n + 1, 3)); ytop = yt0 + .004
            for i, u in enumerate(rows):
                g = (c['gap'] * max(0, u - .04) + .004) if c['split'] is not None else 0; t = yt(ytop - u * c['h']); k = wide * .5 + .5; rx, rz = np.interp(t, sh[:, 0], sh[:, 1]) * k, np.interp(t, sh[:, 0], sh[:, 2]) * k; zc = np.interp(t, [1.2, 1.5, 1.8, 2.1], [-.004, -.012, -.010, -.006]); e = .0035 + c['out'] * (.55 * sstep(0, .12, u) + .45 * u)
                for j in range(n + 1): a = a0 + g + (2 * PI - 2 * g) * j / n; wob = .0022 * np.sin(3 * a + 1) * u; G[i, j] = B2(s * .0805 + np.cos(a) * (rx + e + wob), ytop - u * c['h'] - c['low'] * (.5 - .5 * np.sin(a)) * u + .0025 * np.sin(2 * a + .6) * u, zc + np.sin(a) * (rz + e + wob))
            P, F = grid(G, False); cc = np.stack([np.full(len(P), s * .0805), np.full(len(P), .010), P[:, 2]], 1); F = outward(P, F, cc); ri = np.repeat(np.arange(len(rows) - 1), n); C = np.full(len(F), PAL[c['col']]); ri_ = ri
            if c['trim']: C[ri >= len(rows) - 2] = PAL[c['trim']]; C[ri == len(rows) - 3] = PAL['line']
            PP, FF, CC, x = cloth2(P, F, C, .0050, col + ':45', soft=(2, .5)); parts.append((PP, FF, CC)); X.append(x)
        P, F, C = join(*parts); add(name + 'cuff', P, F, C, wt(P), N=np.concatenate([x['N'] for x in X]), U=np.concatenate([x['U'] for x in X]), L=np.concatenate([x['L'] for x in X]), S=np.concatenate([x['S'] for x in X]))
    return sf
def bagged(col='pants', at=1.50, leg=.0700, bag=.0830, full=1., size=.0150, folds=1., hips=1., low=.0500, knee=1., name='trousers'):
    """Trousers that fall straight and bag over whatever holds them (at: how far down the leg, boot, wrap or tie), with creases rising from there."""
    d = .24 if at > 1.3 else .20; rows = [(-.12, .064), (.10, .0672), (.30, .0695), (.60, leg), (.85, leg * .985), (min(1.02, at - d - .02), leg * .985), (at - d + .02, leg + (bag - leg) * .55), (at - .110, bag), (at - .055, bag * .985), (at - .012, bag * .86), (at + .012, (bag + low) * .46), (at + .035, low), (at + .075, low * .92)]
    def S(sf):
        o = []; g = folds
        for s in (1, -1):
            o += [(V(sf, s, (-.02, 2.5), (.09, 1.75), (.17, .8)), .016, .0095 * g), (V(sf, s, (.10, -2.4), (.24, -1.6), (.30, -.7)), .017, .0100 * g), (V(sf, s, (-.06, .1), (.20, .5), (.46, .75)), .015, .0072 * g, -.2)]
            if knee and at > 1.2: o += [(V(sf, s, (.95, 2.6), (.90, 1.75), (.80, .8)), .014, .0085 * g * knee), (V(sf, s, (.96, -2.3), (1.01, -1.6), (.95, -.6)), .014, .0095 * g * knee)]
            o += [(V(sf, s, (at - .012, a), (at - .075, a + b * .35), (at - .165 * k, a + b)), .0105, .0082 * g, .35, .45) for a, b, k in ((1.62, .34, 1.15), (.62, .30, .80), (2.50, -.32, .95), (-.35, .35, 1.), (-1.35, -.30, .85), (-2.35, .34, 1.1))]
        return o
    return trousers(name, col, 'gather', full=full, hips=hips, size=size, folds=0, rows=rows, S=S, end=at + .030)
def even(sf, legs, hem, col='coat', trim='trim', flare=.105, side=None, split=.05, gap=.0, front='meet', fl=1., h0=.058, band=.0135, round_=.015, corner=.0, lining=None, over=None, length=None, floor=None, clear=.012, lay=0., names='skirt', deep=.020, folds=None, back=None, dens=1., rise=0., nofront=False, slit=False, bottom=None, sides=None, dip=.010, inner=True, hemcol=None, nicks=()):
    """A skirt that opens evenly from the belt to the hem, in cloth with a few long folds that begin somewhere down and grow (hang(even=True)). front: 'meet' two fronts that part from `split` beside the middle and leave `gap` more at the hem, 'lap' the left one far over the right, 'open' (then split is where each front ends, as an angle from the middle). corner: how much the front corners are cut away. inner: whether the front that lies below has its own bound edge. hemcol: another colour for the hem than for the front edge ('' none: the cloth's own). nicks: small tears in the hem (angle, half width, height)."""
    L = length or max(.28, .08 - hem); side = flare if side is None else side; fo = folds or ((.42, .26, 1., .22), (1.02, .22, .8, .36)); bk = back or ((.62, .30, 1., .25), (1.50, .26, .8, .40), (2.25, .30, 1., .16), (2.85, .22, .7, .34)); Ln = h0 + .01 - hem
    F = lambda s: [((a if s > 0 else PI - a), w, deep * g * fl, st * Ln, s) for a, w, g, st in fo]; cut_ = lambda u: hem + round_ * max(0, 1 - 4 * (1 - u)) ** 2 + corner * max(0, 1 - 6 * (1 - u)); kw = dict(legs=legs, flare=(flare, side), h0=h0, length=L, lining=lining, hung=True, even=True, clear=clear, dens=dens, over=over, rise=rise, tw=band, band=bottom or band, slit=slit, hemcol=col if hemcol == '' else hemcol)
    lapped = front == 'lap' and split > .2
    if nicks: kw['dens'] = max(dens, 1.25)
    nk = lambda a: sum(h * max(0, 1 - abs(np.arctan2(np.sin(a - c), np.cos(a - c))) / w) for c, w, h in nicks)
    if not nofront:
        if front == 'lap': aL, aR, kw2 = PI / 2 + split, PI / 2 - .22, dict(wrap=split > .2)
        elif front == 'open': aL, aR, kw2 = PI / 2 - split, PI / 2 + split, {}
        else: aL, aR, kw2 = PI / 2 - split, PI / 2 + split * .6, {}
        hang(names + 'L', sf, -.24 if not slit else -.06, aL, (lambda u: cut_(u) + nk((-.24 if not slit else -.06) * (1 - u) + aL * u)) if nicks else cut_, col, trim, flutes=F(1), sides=(bool(slit), True), lay=lay + (.0065 if lapped else .004), swing=(0, -gap), **kw2, **kw); hang(names + 'R', sf, PI + (.24 if not slit else .06), aR, (lambda u: cut_(u) + nk((PI + (.24 if not slit else .06)) * (1 - u) + aR * u)) if nicks else cut_, col, trim, flutes=F(-1), sides=(bool(slit), inner), lay=lay - (.0035 if lapped else .002), swing=(0, gap), **kw2, **{**kw, **(dict(over=0) if lapped and over is None else {})})      # where the fronts lap far, the right one stays under the left round a raised thigh too
    hang(names + 'B', sf, PI - .30, 2 * PI + .30, lambda u: hem - .004 + dip * np.cos((u - .5) * PI) + nk(PI - .30 + (PI + .60) * u), col, trim, flutes=[(PI + a, w, deep * g * fl, st * Ln, 1 if a > PI / 2 else -1) for a, w, g, st in bk], front=False, sides=(False, False), lay=lay - .005, **kw)
    if floor: underskirt('underskirt', tuple(names + k for k in 'LRB'), hem + floor, col + ':28')
def blouse(amount=.012, top=.116, wide=.030, n=1.):
    """How a coat stands out over its belt: use inside `fitted_` below."""
    return lambda P, a: amount * n * (1 - a) * np.where(P[:, 2] - HY > top, np.exp(-((P[:, 2] - HY - top - wide * .75) / wide) ** 2), np.exp(-(.75) ** 2) * sstep(top - .020, top, P[:, 2] - HY))
def fitted_(gap=.0065, bl=.012, top=.116, wide=.030, **k): f = fitted(gap, **k); b = blouse(bl, top, wide); return lambda P, s, a: f(P, s, a) + b(P, a)
def rises(sf, top=.116, n=1., less=()):
    """The creases that rise from under a belt where the cloth is bloused."""
    S = []
    for i, (a, b, h, w) in enumerate(((1.20, 1.10, .072, .0100), (.62, .74, .055, .0095), (.10, -.02, .070, .0100), (PI - 1.24, PI - 1.10, .058, .0095), (PI - .70, PI - .56, .075, .0100), (PI - .05, PI + .10, .060, .0095), (-.70, -.80, .066, .0100), (-1.25, -1.16, .052, .0095), (-1.95, -2.06, .068, .0100), (-2.50, -2.40, .056, .0095))): S += [] if i in less else [(T(sf, (a, top + .006), ((a + b) / 2 + .02, top + h * .45), (b, top + h)), w, .0080 * n, .35, .45)]
    return S
def buckled(surf, h0=.066, h1=.110, col='leather', metal='trim', x=.0, tongue=.105, side=1, gap=.007, loop=True, even=.5, w=.0225, name='belt', out=True, end=.062):
    """A leather belt: an even band, the frame of a buckle with its pin, and the free end pushed through a loop and hanging."""
    b = girdle(name, surf, col, h0, h1, gap=gap, bulge=.0015, line=True, out=out, even=even); hm, t = (h0 + h1) / 2, (h1 - h0) / 2 + .0035; q = []
    for i in range(33): a = i / 32 * 2 * PI; c, s = np.cos(a), np.sin(a); e = lambda v: np.sign(v) * abs(v) ** .42; u = e(s) * .62; p0, p1 = on_front(b, x + e(c) * w, hm + u * (h1 - h0) / 2), on_front(b, x + e(c) * w, hm); q.append(np.array([p1[0], p1[1] + (p0[1] - p1[1]) / .62, HY + hm + e(s) * t]) + B2(0, 0, .0052))
    P, F = rope(np.array(q[:-1]), .0036, m=8, closed=True); W = W0(len(P)); W[:, 0] = .65; W[:, 1] = .35; add(name + 'frame', P, F, metal, W, N=calm_normals(P, F, 1, .4), L=np.full(len(P), .85))
    P, F = rope([on_front(b, x - w * .9 * side, hm) + B2(0, 0, .0060), on_front(b, x, hm) + B2(0, 0, .0075), on_front(b, x + w * .95 * side, hm) + B2(0, 0, .0060)], .0024, n=8, m=6); W = W0(len(P)); W[:, 0] = .65; W[:, 1] = .35; add(name + 'pin', P, F, metal, W, N=calm_normals(P, F, 1, .4), L=np.full(len(P), .85))
    pt = [on_front(b, x + side * (w * .6 + (end - w * .6) * i / 9), hm + .001) for i in range(10)]; band(name + 'end', pt, b, t - .0045, .0040, col, n=16, lift=.0016, smooth=1)
    if loop: band(name + 'loop', [on_front(b, x + side * end * .80, h) for h in np.linspace(h0 + .001, h1 - .001, 7)], b, .0050, .0036, col + '+12', n=10, lift=.0050, smooth=1)
    if tongue: p = on_front(b, x + side * end, hm + .004) + B2(0, 0, .002); tails(name + 'tongue', p, col, [(side * .010, hm - tongue, t - .006, t - .008, side * .1, .004, 0)], on=.53 if side > 0 else .47)
    return b
def sash(surf, h0=.060, h1=.118, col='sash', x=.0, ends=((-.018, -.170, .0150, .0250, 1, .018, 0), (.030, -.215, .0150, .0240, -1, .022, .004)), out=None, gap=.007, bulge=.0045, k=1., on=None, over=None, ears=1, tcol=None, name='belt', even=.5, z=.452, belt=None):
    """A cloth wound twice, its knot and its ends all in one colour."""
    b = belt or girdle(name, surf, col, h0, h1, gap=gap, bulge=bulge, S=WOUND(h0, h1), out=True, even=even); p = knot(name + 'knot', b, tcol or col, x, (h0 + h1) / 2 - .002, r=(.0175 * k, .0190 * k, .0140 * k), ears=ears); tails(name + 'ends', p, tcol or col, list(ends), out=out, z=z, on=(.53 if x + ends[0][0] > 0 else .47) if on is None else on); return b
def pouch(over, belt, a, h, w=.040, tall=.085, d=.024, col='leather', flap='leather+10', button='trim', name='pouch', drop=.010):
    """A bag on the belt: a squarish body, a flap over its upper half, a button."""
    f = frame_on(over, a, h - tall / 2, .0) if False else None; p = B(np.cos(a) * .3, h - tall / 2 - drop, np.sin(a) * .3); dr = -np.array([np.cos(a), -np.sin(a), 0]); r = over.ray(p, dr, .5); c = p + dr * (r if r is not None else .15) - dr * (d * .80); up = np.array([0, 0, 1.]); o = -dr; xx = np.cross(up, o)
    def put(rx, ry, rz, q, n): Q, F = blob(np.zeros(3), (rx, ry, rz), 28, 14, n=n); R = np.stack([xx, up, o], 1); Q = np.stack([Q[:, 0], Q[:, 2], -Q[:, 1]], 1) @ R.T + c + q; return Q, outward(Q, F, c + q)
    A_ = [(*put(w, tall / 2, d, 0, 4.5), PAL[col]), (*put(w * 1.06, tall * .30, d * 1.12, up * tall * .235 + o * .001, 4.), PAL[flap])]; A_ += [(*put(.0065, .0065, .0045, up * tall * .02 + o * (d * 1.10), 2.), PAL[button])] if button else []
    P, F, C = join(*A_); W = np.tile(belt.weights(np.array([c]))[0], (len(P), 1)); return rides_(name, P, F, C, belt, c)
def rides_(name, P, F, C, belt, p, **k): add(name, P, F, C, np.tile(belt.weights(np.array([p])), (len(P), 1)), G=np.zeros((len(P), 4)), N=calm_normals(P, F, 1, .35), L=np.full(len(P), .85), **k); return PARTSURF_(name)
def PARTSURF_(*n): return PS(*n)
def fasten(surf, col, pts, w=.0052, bars=(), bar=(.0125, .0025), th=.0030, lift=.0022, name='closing', knob=None, turn=.012):
    """How a jacket is done up, in places in front (across, height): a trim that runs straight and turns in corners, and bars across it at these heights."""
    q = np.array(pts, float); o = [q[0]]
    for i in range(1, len(q) - 1): u, v = q[i - 1] - q[i], q[i + 1] - q[i]; u, v = u / np.linalg.norm(u), v / np.linalg.norm(v); o += [q[i] + u * turn, q[i] + (u + v) * turn * .22, q[i] + v * turn]
    o.append(q[-1]); o = np.array(o); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(o, axis=0), axis=1))]); n = max(24, int(L[-1] / .006)); t = np.linspace(0, L[-1], n); P = [on_front(surf, x, h) for x, h in zip(np.interp(t, L, o[:, 0]), np.interp(t, L, o[:, 1]))]; band(name, P, surf, w, th, col, n=n, lift=lift, smooth=2); out = []; c = np.array(P)
    for h in bars:
        i = min(max(int(np.argmin(np.abs(c[:, 2] - HY - h))), 1), len(c) - 2); a, m, _, _ = surf.near(c[i]); d = c[i + 1] - c[i - 1]; d /= np.linalg.norm(d); x = np.cross(m, d); k, f = rope([a + m * .0046 - x * bar[0], a + m * .0064, a + m * .0046 + x * bar[0]], [bar[1]] * 6 + [bar[1] * 1.5] * 4 + [bar[1]] * 6, n=16, m=7); out.append((k, f, PAL[knob or col]))
    if out: P, F, C = join(*out); add(name + 'T', P, F, C, surf.weights(P), N=calm_normals(P, F, 1, .3), L=np.full(len(P), .6))
def sandal(col='boot', sole='sole', th=.0165, wide=1.):
    """A sandal one can see: a thick sole, a broad strap over the toes, one over the instep, a loop round the ankle and what ties it down behind."""
    n0 = set(PARTS); sandals(col, None, sole, th); [PARTS.pop(k) for k in list(PARTS) if k not in n0 and k.startswith('strap')]; f = D_['F'][np.isin(D_['tag'], [288, 316, 317, 318, 319, 320, 321, 322])]; ft = Surf(D_['P'], f, D_['W']); q = D_['P'][np.unique(f)]
    for k, s in (('L', 1), ('R', -1)):
        heel, toe = q[:, 1].max(), q[:, 1].min(); a = lambda t, z=0: np.array([s * .088, heel + (toe - heel) * t, .030 + z]); m = dict(m=36, far=.09)
        band('strapA' + k, round_path(ft, a(.71), (0, -1, .12), **m), ft, .0092 * wide, .0040, col, n=36, smooth=1); band('strapB' + k, round_path(ft, a(.50, .006), (0, -.93, .38), **m), ft, .0082 * wide, .0040, col, n=36, smooth=1); band('strapC' + k, round_path(D_['body'], B2(s * .080, ANK + .014, -.012), (0, .12, 1), m=32, far=.08), D_['body'], .0075 * wide, .0042, col, n=32, smooth=1)
def lean(**k):
    """thin() for several parts at once, by the start of their names: lean(skirt=.6, coat=.7)."""
    from folk import thin
    for a, v in k.items(): [thin(n, v) for n in list(PARTS) if n.startswith(a) and len(PARTS[n]['F']) > 200]
def guard(k, s0=.300, s1=.462, col='leather', strap='leather:22', flare=.010):
    """A leather guard on the forearm over a sleeve, the hand bare: one shell with a turned edge at both ends and two straps round it."""
    g = gauntlet('guard', k, s0, s1 + .004, col, flare=flare, gap=.0050); kw = dict(gap=.0010, flare=0., fold=.0020, line=False)
    for i, (a, w) in enumerate(((s0 + .052, .0135), (s1 - .040, .0125), (s1 - .010, .0140))): cuff('guard%d' % i, g, k, a, a + w, strap if i < 2 else col, **kw)
    return g
def turncuff(name, surf, k, s0, s1, col, trim=None, gap=.006, flare=.006, fold=.0045, lining=None, tw=.010):
    """A sleeve's end turned back wide: the cuff, and a trim along the edge that points to the elbow."""
    cuff(name, surf, k, s0, s1, col, gap=gap, flare=flare, fold=fold, lining=lining)
    if trim: cuff(name + 't', PS(name + k), k, s0 - .001, s0 + tw, trim, gap=.0012, flare=.0, fold=.0024, lining=trim)
# ---- small things tied, for elders.py and named.py
def set_at(parts, p, x, o):
    """Small shapes made round the origin (across, up, ahead as `blob` has them) set down at p: x across, o out of the cloth."""
    o = np.array(o, float) / np.linalg.norm(o); x = np.array(x, float) - o * (np.array(x, float) @ o); x /= np.linalg.norm(x); u = np.cross(o, x); u = u if u[2] > 0 else -u; R = np.stack([x, -o, u], 1); return [(q := p + P @ R.T, outward(q, F, q.mean(0)), C) for P, F, C in parts]
def bowlet(col, k=1., drop=1.):
    """A small bow with two loops and two ends."""
    return [(*blob(np.zeros(3), (.0075 * k, .0070 * k, .0060 * k), 12, 7), PAL[col])] + [(*blob(B2(s * .0155 * k, .0030 * k, .001), (.0125 * k, .0068 * k, .0042 * k), 12, 7, rot=s * .35), PAL[col]) for s in (1, -1)] + [(*blob(B2(s * .0085 * k, -.0190 * k * drop, .0005), (.0042 * k, .0170 * k * drop, .0030 * k), 8, 7, rot=s * .30), PAL[col]) for s in (1, -1)]
def stuck(name, parts, surf, p):
    """Hard small things that go with the cloth at one point."""
    P, F, C = join(*parts); return add(name, P, F, C, np.tile(surf.weights(np.array([p]))[0], (len(P), 1)), N=calm_normals(P, F, 1, .3), L=np.full(len(P), .85))
def sleevetie(name, surf, k, s, a, col, r=.0034, k_=1., bow=True):
    """A cord round a sleeve with its bow at the angle a round the arm."""
    ax, o, f = armf(k); An = np.arange(32) / 32 * 2 * PI; R = np.array([surf.ray(JP['a' + k] + ax * s, o * np.cos(t) + f * np.sin(t), .16) or .05 for t in An]); R = cyc(R, 1, 1) + r * .55; ring = np.array([JP['a' + k] + ax * s + (o * np.cos(t) + f * np.sin(t)) * q for t, q in zip(An, R)]); parts = [(*rope(ring, r, m=7, closed=True), PAL[col])]
    P, F, C = join(*parts); add(name + k, P, F, C, surf.weights(P), N=calm_normals(P, F, 1, .3), L=np.full(len(P), .85))
    if bow: d = o * np.cos(a) + f * np.sin(a); p = JP['a' + k] + ax * s + d * ((surf.ray(JP['a' + k] + ax * s, d, .16) or .05) + r * 1.6); stuck(name + 'bow' + k, set_at(bowlet(col, k_), p, np.cross(ax, d) if k_ else ax, d), surf, p)
def hoodroll(name, surf, col, r=.021, r1=.006, ring=.090, a0=PI * .02, z=.012, lift=.004, n=48):
    """A hood laid back: the roll of cloth it makes round the nape, thin beside the throat."""
    a = np.linspace(-a0, -PI + a0, n); q = []
    for t in a: k = max(0, -np.sin(t)); x = np.cos(t) * ring; y = .012 - np.sin(t) * (ring + .012 * k); h = surf.ray(np.array([x, y, HY + .75]), np.array([0, 0, -1.]), .5); q.append(np.array([x, y, (HY + .75 - h if h is not None else HY + .49)]))
    q = np.array(q)
    for _ in range(3): q[1:-1] = (q[:-2] + q[1:-1] * 2 + q[2:]) / 4
    rr = r1 + (r - r1) * np.sin(np.linspace(0, PI, n)) ** .7; q[:, 2] += rr * .55 + lift; P, F = rope(q, rr, n=n, m=12); return add(name, P, F, col, np.tile(np.eye(30)[1], (len(P), 1)), N=calm_normals(P, F, 2, .4), L=np.full(len(P), .9))
def laces(name='laces', col='boot', t0=1.62, t1=1.93, turns=1.5, r=.0030):
    """The straps of a sandal wound crosswise up the shin and tied."""
    f = D_['F'][np.isin(D_['tag'], [256, 257, 288])]; sh = Surf(D_['P'], f, D_['W']); out = []
    for s in (1, -1):
        for g in (1, -1): q = np.array([V(sh, s, (t1 + (t0 - t1) * u, PI / 2 + g * u * turns * 2 * PI))[0] + (V(sh, s, (t1 + (t0 - t1) * u, PI / 2 + g * u * turns * 2 * PI))[0] - B2(s * .078, ty(t1 + (t0 - t1) * u), 0)) * [.04, .04, 0] for u in np.linspace(0, 1, 34)]); out.append((*rope(q, r, n=46, m=6), PAL[col]))
        q = np.array([V(sh, s, (t0, a))[0] * [1, 1, 1] + (V(sh, s, (t0, a))[0] - B2(s * .078, ty(t0), 0)) * [.05, .05, 0] for a in np.arange(20) / 20 * 2 * PI]); out.append((*rope(q, r * 1.15, m=6, closed=True), PAL[col]))
    P, F, C = join(*out); W = D_['body'].weights(P); W[:, 0] = 0; add(name, P, F, C, W, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .85))
def crossed_(name, surf, s, low, col, w=.0145, th=.0045, lift=0., neck=.499, start=-1.57):
    """A collar like `lapel`, but laid through the places in `low` (angle from the left for s 1, height): for a coat that opens wider or crosses lower."""
    m = lambda a: a if s > 0 else PI - a; return band(name, [B(np.cos(m(a)) * q, neck + h, np.sin(m(a)) * q * .95 - .012) for a, q, h in ((start, .070, .005), (-.7, .070, .005), (.1, .069, .004), (.66, .072, -.010))] + T(surf, *[(m(a), h) for a, h in low]), surf, w, th, col, n=64, lift=lift, L=.7)
def openlegs(col='pants', at=1.50, leg=.0760, hem=.0980, full=1., size=.0155, folds=1., hips=1., name='trousers'):
    """Wide trousers cut off open at `at`: the hem runs level and stands open. The tube runs on below it while the folds are pressed, so the cut goes through straight cloth and has no teeth."""
    r = lambda t: np.interp(t, [.0, .3, at], [.062, leg, hem]); rows = [(-.12, .064), (.10, max(.066, r(.1))), (.30, r(.3)), (.60, r(.6)), (.90, r(.9)), (1.15, r(1.15)), (at, hem), (at + .16, hem + .001)] if at > 1.2 else [(-.12, .064), (.10, r(.1)), (.30, r(.3)), (.60, r(.6)), (.90, r(.9)), (at, hem), (at + .16, hem + .001)]
    def S(sf):
        o = []; g = folds
        for s in (1, -1): o += [(V(sf, s, (-.02, 2.5), (.09, 1.75), (.17, .8)), .016, .0095 * g), (V(sf, s, (.10, -2.4), (.24, -1.6), (.30, -.7)), .017, .0100 * g), (V(sf, s, (-.06, .1), (.20, .5), (.46, .75)), .015, .0072 * g, -.2)] + [(V(sf, s, (at - .10, a), (at - .10 - w * .5, a + .06 * q), (at - .10 - w, a + .12 * q)), .015, d * g) for a, w, d, q in ((.40, .52, .0085, 1), (1.45, .40, .0095, -1), (2.6, .36, .0070, 1), (-.75, .46, .0085, -1), (-1.80, .50, .0095, 1))]
        return o
    return trousers(name, col, 'loose', full=full, hips=hips, size=size, folds=0, rows=rows, S=S, end=at)
def legtie(t, col, r=.0032, a=0., k=1.1, name='legtie', surf=None):
    """A cord round the end of a gathered trouser leg, its bow at the angle a (0 outside)."""
    sh = surf or SHELL['legs']; ps = []
    for s in (1, -1):
        c = np.array([s * .078, -.004, ty(t)]); R = np.array([sh.ray(c, B2(np.cos(b), 0, np.sin(b)), .14) or .05 for b in np.arange(26) / 26 * 2 * PI]); R = cyc(R, 1, 1) + r * .6; ring = np.array([c + B2(np.cos(b), 0, np.sin(b)) * q for b, q in zip(np.arange(26) / 26 * 2 * PI, R)]); ps.append((*rope(ring, r, m=6, closed=True), PAL[col])); d = B2(s * np.cos(a), 0, np.sin(a)); ps += set_at(bowlet(col, k), c + d * ((sh.ray(c, d, .14) or .05) + r * 1.5), B2(-np.sin(a), 0, s * np.cos(a)), d)
    P, F, C = join(*ps); add(name, P, F, C, sh.weights(P), N=calm_normals(P, F, 1, .3), L=np.full(len(P), .85))
def backbow(surf, col, h, k=2., L=(-.150, -.205), kw=None, name='bow', w=.075, x=.0):
    """An apron or a sash tied at the back: a bow one can read from ten metres, and its two ends on the skirt under it."""
    from named import faced, side_of; f = 3 * PI / 2 + x; r = max(side_of(o, f + d, (h - .050, h + .010)) for o in (surf, PS('skirtB') if 'skirtB' in PARTS else surf) for d in (-.3, 0, .3)); p = B2(np.cos(f), 0, np.sin(f)) * (r + .006) + B(0, h - .004, 0); q = [(*blob(np.zeros(3), (.0085 * k, .0080 * k, .0065 * k), 14, 8), PAL[col])] + [(*blob(B2(s * .0165 * k, -.0095 * k, .0035), (.0175 * k, .0085 * k, .0056 * k), 16, 9, rot=-s * .66), PAL[col]) for s in (1, -1)] + [(*blob(B2(s * .0185 * k, -.0112 * k, .0035 + .0050 * k), (.0085 * k, .0032 * k, .0010 * k), 10, 5, rot=-s * .66), PAL[col + ':35']) for s in (1, -1)]
    P, F, C = join(*set_at(q, p, B2(1, 0, 0), B2(np.cos(f), 0, np.sin(f)))); W = W0(len(P)); W[:, 0] = .75; W[:, 1] = .25; add(name, P, F, C, W, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .85))
    for i, (s, l) in enumerate(zip((1, -1), L)): m = f + s * w * 1.7; hang(f'{name}{i}', surf, m - w, m + w, lambda u, l=l, s=s: l + .016 * s * (u - .5), col, None, flare=(.030, .036), flutes=[(m, .05, .006, .0)], front=False, sides=(False, False), lay=.012 + .003 * i, over=60, length=h - l + .03, band=.006, **{**(kw or {}), 'h0': h - .010, 'hung': True}); faced(f'{name}{i}')
