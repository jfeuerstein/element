"""The people who are neither soldiers nor pilots: elders, children, traders. What only they wear is cut here (bell sleeves, a shoulder cape, robes), and what age does to a body. Rows of CAST as in people.py, which reads them in."""
from sewn import *
def PS(*n): P, F, _ = join(*[(PARTS[k]['P'], PARTS[k]['F'], 0) for k in n]); return Surf(P, F, np.concatenate([PARTS[k]['W'] for k in n]))
SG = dict(L=1, R=-1)
dn = lambda t: ty(t) - HY                                                    # a place on the leg as a height for `hang`
# ---- age
def stoop(hump=.020, drop=.012, chest=.010, top=.385, small=.016):
    """An old back: round between the shoulders and straight below them, the chest sunk in, the shoulders let down. Called before anything is cut."""
    P = D_['P'].copy(); h = P[:, 2] - HY; a = np.clip(armw(D_['W']), 0, 1); y = P[:, 1].copy(); k = (1 - a); m = np.exp(-((h - top) / .105) ** 2) * k * (h < .50); P[:, 1] += hump * m * sstep(-.01, .06, y) * np.exp(-(P[:, 0] / (SH * .80)) ** 2) + chest * np.exp(-((h - .33) / .09) ** 2) * k * sstep(.0, -.06, y) + small * np.exp(-((h - .150) / .085) ** 2) * k      # the hollow of the back fills up, the belly goes in with it
    P[:, 2] -= drop * np.exp(-((np.abs(P[:, 0]) - SH * .86) / (SH * .30)) ** 2) * sstep(.36, .44, h) * (1 - .6 * a); D_['P'] = P; start({k: D_[k] for k in ('P', 'F', 'W', 'tag')})
def hidden(name, keep):
    """Leaves out what no one can ever see: cloth under a closed skirt or a cape. keep(points) says what stays."""
    q = PARTS[name]; k = keep(q['P']); ok = np.array([any(k[i] for i in f if i >= 0) for f in q['F']]); u = np.unique(q['F'][ok][q['F'][ok] >= 0]); r = np.full(len(k), -1); r[u] = np.arange(len(u)); q['C'] = np.asarray(q['C'])[ok]; q['F'] = np.where(q['F'][ok] >= 0, r[q['F'][ok]], -1); n = len(k); print(f'{name}: {int((~ok).sum())} faces never seen')
    for x in list(q):
        if x not in ('F', 'C') and q[x] is not None and len(q[x]) == n: q[x] = np.asarray(q[x])[u]
def linings(names, h):
    """The inside of a long skirt above its underskirt is never seen."""
    for n in names: up = PARTS[n]['P'][:, 2] > HY + h; inn = np.arange(len(up)) >= len(up) // 2; hidden(n, lambda P: ~(up & inn))
def light(names, free=False, front=None):
    """hung.ts moves hanging cloth out of a raised thigh as thick as a grown man's: over the lap of the thin and the small it stands like an arch. These pieces keep nearer to the leg (the fronts still over the back); free: the back, or all of a short jacket, is not moved at all."""
    for n in names: G = PARTS[n]['G']; k = len(G) // 2; a = np.concatenate([np.arctan2(-PARTS[n]['P'][:k, 1], PARTS[n]['P'][:k, 0]) % (2 * PI)] * 2); fr = float(np.median(G[:k, 0])) > 25; f_ = free and not (fr and front); G[:, 0] = a - np.where(np.arange(2 * k) < k, 100 if f_ else (front or 36) if fr else 58, 108 if f_ else 58)
def still(sf, r0=.090, r1=.150):
    """Cloth round the neck stays with the chest, whatever the arms do: with both hands behind the head it would be drawn off the neck."""
    p = sf.P; k = sstep(r1, r0, np.hypot(p[:, 0], p[:, 1] - .012)) * sstep(.38, .45, p[:, 2] - HY); W = sf.W; ix = [J[x + s] for x in 'afhgku' for s in 'LR']; m = W[:, ix].sum(1) * k; W[:, ix] *= (1 - k)[:, None]; W[:, 1] += m; t = sstep(.10, .02, sf.along)[:, None]; sf.W = W * (1 - t) + smooth_field(W, edges(sf.F), len(W), 14, .5) * t; return sf      # and it bends in broad planes, or the edge of a shade has teeth
def flatback(name, it=60):
    """An even back: what is left of the sculpt in it gives the edge of the shade teeth."""
    q = PARTS[name]; P = q['P']; N = np.array(q['N'], float); w = sstep(-.02, .04, P[:, 1]) * sstep(SH + .03, SH - .03, np.abs(P[:, 0])); M = smooth_field(N, edges(q['F']), len(P), it, .5); N = N * (1 - w)[:, None] + M * w[:, None]; q['N'] = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
# ---- sleeves
def bell(name, surf, k, col, trim=None, s0=.200, s1=.470, wide=.066, deep=.088, back=.034, slant=.040, r0=None, flutes=.10, band=.013, thick=.0045, lining=None, n=36, ease=1.25):
    """A wide sleeve, let in below the elbow or above it. Its mouth hangs down behind the wrist: the side that is below when the forearm is held out. wide, deep: half the mouth across and from front to back; back: how far its middle lies behind the arm; slant: how much longer it is below."""
    ax, o, f = armf(k); An = np.arange(n) / n * 2 * PI; tr = band * 1.0; U_ = np.concatenate([[0, .04], np.linspace(.12, 1, 11)]); L = s1 - s0; ts = np.concatenate([U_ * (1 - (tr * 1.7) / L), 1 - np.array([tr, tr - .0016, .003, 0]) / L]); R = cyc(np.array([surf.ray(JP['a' + k] + ax * s0, o * np.cos(a) + f * np.sin(a), .14) or .05 for a in An]), 2, 2)
    G = np.zeros((len(ts), n, 3)); HL = np.zeros((len(ts), n))
    for i, t in enumerate(ts):
        e = sstep(0, 1, t) * .55 + .45 * t ** ease; hng = t ** 1.35
        for j, a in enumerate(An):
            c, s = np.cos(a), np.sin(a); fl = np.cos(3 * a + .9 + .5 * t) * .6 + np.cos(5 * a + 2.1) * .4; rad = np.array([c * wide, s * deep]) * (1 + flutes * fl * t ** 1.5); p = np.array([c, s]) * (R[j] + .0012) * (1 - e) + (rad + np.array([0, -back])) * e; sl = L * t + slant * hng * max(0, -s) ** 1.2 - slant * .35 * hng * max(0, s); G[i, j] = JP['a' + k] + ax * (s0 + sl) + o * p[0] + f * p[1]; HL[i, j] = np.clip(-fl, 0, 1) * t ** 1.5
    P, F = grid(G); c = JP['a' + k] + np.outer((P - JP['a' + k]) @ ax, ax); F = F if (normals(P, F) * (P - c)).sum() > 0 else F[:, ::-1]; rf = np.repeat(np.arange(len(ts) - 1), n); C = np.full(len(F), PAL[col])
    if trim: C[rf >= len(ts) - 3] = PAL[trim]; C[rf == len(ts) - 4] = PAL['line']; P = P + normals(P, F) * (np.repeat(np.arange(len(ts)), n) >= len(ts) - 3)[:, None] * .0016
    PP, FF, CC, x = cloth2(P, F, C, thick, lining or col + ':50', soft=(4, .55), L=np.clip(1 - .7 * HL.ravel(), .25, 1), hl=ink(HL.ravel(), .45, .95) * .8); s = (PP - JP['a' + k]) @ ax; e = s - .262; Aa = np.interp(e, [-.07, -.03, 0, .03, .07], [1, .83, .5, .19, 0]); W = W0(len(PP)); W[:, J['a' + k]] = Aa; W[:, J['f' + k]] = 1 - Aa; kp = len(P); W[kp:] = W[:kp]; at_ = (Aa[:kp] > 0) & (Aa[:kp] < 1); x['N'] = np.array(x['N'], float); x['N'][kp:][at_] = x['N'][:kp][at_]; return add(name + k, PP, FF, CC, W, **x)      # the lining moves with its cloth, and at the elbow it faces as its cloth does: the corner of a bent elbow is drawn out along the normals (DRAPE, skin.ts)
def snug(name, k, s0, s1, col, gap=.004, n=28, lining=None):
    """The narrow sleeve of a shirt inside a wide one: a tube with a turned edge at the wrist."""
    ax, o, f = armf(k); An = np.arange(n) / n * 2 * PI; bd = D_['body']; ss = np.concatenate([np.linspace(s0, s1 - .014, 7), [s1 - .0135, s1 - .012, s1 - .001, s1, s1 - .002]]); e = [0] * 7 + [.0004, .0022, .0022, .0008, -.0030]; R = np.array([cyc(np.array([bd.ray(JP['a' + k] + ax * s, o * np.cos(a) + f * np.sin(a), .12) or .03 for a in An]), 2, 2) for s in ss]); R = R * .5 + R.mean(1, keepdims=True) * .5
    G, P, F = lathe(lambda i, j: JP['a' + k] + ax * ss[i] + (o * np.cos(An[j]) + f * np.sin(An[j])) * (R[i, j] + gap + e[i]), range(len(ss)), range(n)); c = JP['a' + k] + np.outer((P - JP['a' + k]) @ ax, ax); F = F if (normals(P, F) * (P - c)).sum() > 0 else F[:, ::-1]; ri = np.repeat(np.arange(len(ss) - 1), n); return add(name + k, P, F, np.where(ri == 6, PAL['line'], PAL[col]), fore_w(P, k), N=calm_normals(P, F, 2, .5))
def slim(name): import people; people.slim(name)
def hemmed(name='coat', h=.045):
    """Nothing of a coat goes on below its belt. coat() cuts the hem no wider than the shoulders, and on a child, as wide in the hip as there, a tongue of it is left hanging at each side."""
    hidden(name, lambda P: P[:, 2] > HY + h)
def shirtfront(): hidden('shirt', lambda P: (P[:, 1] < .0) & (np.abs(P[:, 0]) < .085) & (P[:, 2] > HY + .24) | (np.hypot(P[:, 0], P[:, 1] - .012) < .10) & (P[:, 2] > HY + .46))      # all of a shirt that a coat cut to a V leaves to be seen
def patch(name, surf, s, t, a, w, h, col, turn=.12, lift=.0024):
    """A piece of other cloth sewn on a trouser leg, with a pen line round it: t down the leg, a round it."""
    c = V(surf, s, (t, a))[0]; n = surf.near(c)[1]; X = np.cross(n, [0, 0, 1.]); X /= np.linalg.norm(X); Y = np.cross(X, n); X, Y = X * np.cos(turn) + Y * np.sin(turn), Y * np.cos(turn) - X * np.sin(turn); u = np.array([-1.07, -1, -.93, -.5, 0, .5, .93, 1, 1.07]); hh = np.array([0, .3, 1, 1, 1, 1, 1, .3, 0]); G = np.array([[(lambda q, m: q + m * lift * min(p, r))(*surf.near(c + X * i * w + Y * j * h)[:2]) for i, p in zip(u, hh)] for j, r in zip(u, hh)]); P, F = grid(G, False); F = F if (normals(P, F) @ n).mean() > 0 else F[:, ::-1]; f = np.arange(8); e = (f == 0) | (f == 7); C = np.where((e[:, None] | e[None, :]).ravel(), PAL['line'], PAL[col]); return add(name, P, F, C, surf.weights(P), N=calm_normals(P, F, 1, .3))
# ---- the skirt of a long robe
def robe(name, surf, hem, col, trim='th', flare=(.075, .085), heavy=.020, flutes=None, deep=.020, h0=.060, band=.016, legs=None, panel=None, n=84, clear=.016, lining=None, floor=.15, wavy=.004, hip=.012):
    """One closed ring of cloth from the belt to the ankles, without slits. A panel down the front is sewn into it, not hung over it: cloth that lies further out swings less in a stride, and what is under it bites through. heavy: how much more it opens at the hem. panel: (half its width as an angle, its lower end, colour, depth of the point)."""
    e = env(surf, id(surf)); flutes = flutes or [(.18, .24, 1., .04), (.72, .22, .8, .10), (1.28, .17, .45, .16), (1.86, .17, .5, .12), (2.42, .22, .9, .06), (2.98, .24, 1., .12), (3.52, .22, .9, .03), (4.02, .20, 1., .09), (4.50, .19, .8, .0), (4.98, .20, 1., .07), (5.50, .22, .9, .02), (6.0, .20, .7, .12)]
    A_ = np.arange(n) / n * 2 * PI + .01; Lm = h0 + .01 - hem; k0 = 1 / .17
    if panel: # columns stand where its edges are: line, border, border
        pw, pl, pc, pt = panel; ed = np.array([sg * (pw - x * k0) for sg in (1, -1) for x in (-.0008, .0008, .0105, .0120)]) + PI / 2; A_ = A_[np.min(np.abs(A_[:, None] - ed[None]), 1) > .030]; A_ = np.sort(np.concatenate([A_, ed]))
    n = len(A_); t = np.linspace(0, 1, max(10, int(Lm / .033))); tw = band; td = np.concatenate([t * (1 - tw * 1.7 / Lm), 1 - np.array([tw, tw - .0016, .003, 0]) / Lm]); low = [h0 + .010 - x * Lm for x in td]
    if panel: ph = [pl + .0120, pl + .0105, pl + .0008, pl - .0008]; low = sorted([h for h in low if min(abs(h - q) for q in ph) > .010 or h < hem + tw * 1.2] + ph, reverse=True)
    m = len(low); G = np.zeros((m, n, 3)); HL = np.zeros((m, n)); IN = np.zeros((m, n), bool); LG = np.zeros((m, n)); R = np.zeros((m, n))
    for i, h in enumerate(low):
        dn_ = h0 + .010 - h; s = dn_ / Lm
        for j, a in enumerate(A_):
            r = e(a, h) + .004 + .010 * sstep(.0, .05, dn_) + hip * sstep(.0, .11, dn_) * abs(np.cos(a)) + dn_ / Lm * (flare[0] * np.cos(a) ** 2 + flare[1] * np.sin(a) ** 2) + heavy * s ** 3; fl = hv = 0.
            for c, w, g, st in flutes:
                q = ((a - c + PI) % (2 * PI) - PI) / w
                if abs(q) < 1.8: k2 = sstep(st, st + .30, dn_) * (.55 + .45 * s); ridge = np.exp(-(q / .55) ** 2); val = np.exp(-((abs(q) - 1) / .32) ** 2); fl += deep * g * k2 * (ridge - .55 * val); hv = max(hv, val * k2 * g)
            pin = panel and abs(a - PI / 2) < pw and h > pl - .0001; fl = fl * (.35 if panel and abs(a - PI / 2) < pw * 1.15 else 1); R[i, j] = r + fl + (.0032 if pin else 0); HL[i, j] = hv * (.3 if pin else 1); IN[i, j] = bool(pin)
            if legs is not None and h < .055: d = B2(np.cos(a), 0, np.sin(a)); q = legs.ray(B(0, h, 0) + d * .5, -d, .5); LG[i, j] = .5 - q + clear if q is not None else 0
    LG = np.maximum(smooth_rows(np.array([cyc(r, 2) for r in LG]), 2), 0); R = np.maximum(R, LG)
    for i, h in enumerate(low):
        for j, a in enumerate(A_): rr = R[i, j] + (.0020 if i >= m - 3 else 0); G[i, j] = B(np.cos(a) * rr, h + wavy * np.sin(3 * a + .7) * sstep(.75, 1, (h0 + .01 - h) / Lm), np.sin(a) * rr)
    P, F = grid(G); F = outward(P, F, P * [0, 0, 1]); rf = np.repeat(np.arange(m - 1), n); cf = np.tile(np.arange(n), m - 1); C = np.full(len(F), PAL[col]); am = (A_ + np.roll(A_, -1)) / 2; am[-1] = A_[-1] + .02; hm = (np.array(low)[:-1] + np.array(low)[1:]) / 2
    if panel:
        x = np.abs(am[cf] - PI / 2) / k0; w = pw / k0; y = hm[rf] - pl; q = np.minimum(w - x, y); C = np.where(q > -.0007, PAL[pc], C); C = np.where((q > .0) & (q < .0106), PAL[trim], C); C = np.where((np.abs(q) < .0007) | (np.abs(q - .01125) < .0006), PAL['line'], C)
    C[rf >= m - 3] = PAL[trim]; C[rf == m - 4] = PAL['line']; hl = HL.ravel(); PP, FF, CC, x = cloth2(P, F, C, .0050, lining or col + ':50', soft=(5, .5), L=np.clip(1 - .8 * hl, .2, 1), hl=ink(hl, .34, .80)); k = len(P); H = PP[:, 2] - HY; hipw = np.minimum(np.interp(H / LEG, [-.373, -.273, -.173, -.073, .027, .077], [.05, .17, .22, .44, .87, 1]), .6); lft = sstep(-.11, .11, PP[:, 0]); W = W0(2 * k); W[:, 0] = hipw; W[:, J['lL']] = (1 - hipw) * lft; W[:, J['lR']] = (1 - hipw) * (1 - lft); ang = np.tile(np.tile(A_, m), 2)
    add(name, PP, FF, CC, W, G=np.stack([ang, TOP - PP[:, 2], np.full(2 * k, .04), np.full(2 * k, Lm - .012)], 1), **x); underskirt('underskirt', (name,), hem + floor, col + ':60'); linings((name,), hem + floor + .045); return PS(name)
# ---- a short cape that lies on the shoulders all round
def mantle(name, surf, col, trim, length=.150, r0=.080, gap=.010, flare=.020, front=(.20, .50), flutes=((2.50, .32), (3.35, .36), (4.20, .34), (5.00, .36), (5.85, .34), (6.90, .32)), deep=.009, band=.012, lining=None, rise=.004, thick=.005, n=84, filled=False, rb=None):
    """Cut as a ring: as long at every side, so its hem rises over the shoulders and hangs lower in front and behind. front: how far it stands open, at the neck and at the hem (angles from the middle). The arms push it up from below (skin.ts). filled: where the coat leaves the neck free, the cape runs up to it all the same (a slight person's neck is all the back there is, and the cape split there)."""
    tb = band; L = length; ts = np.concatenate([[0, .0085 / L, .0100 / L], np.linspace(.09, 1, 13) * (1 - tb * 1.7 / L), 1 - np.array([tb, tb - .0016, .003, 0]) / L]); ph = np.linspace(PI / 2 * .985, -.62, 90); C0 = B(0, .352, 0); lim = SH + .036; m = len(ts); G = np.zeros((m, n, 3)); HL = np.zeros((m, n)); AA = np.zeros((m, n)); tk = D_['trunk']
    An = np.linspace(0, 2 * PI, 97)[:-1]; SEC = []
    for a in An:      # the outline of the shoulders in the upright plane at this angle, arms left out
        d = B2(np.cos(a), 0, np.sin(a)); q = []
        for p in ph:
            v = d * np.cos(p) + np.array([0, 0, 1.]) * np.sin(p); h = surf.ray(C0, v, .5); h = (np.nan if filled else .14) if h is None else h; h = min(h, lim * (1 - .10 * abs(np.sin(a))) / max(np.cos(p), .05)); q.append(h)
        if filled: q = np.array(q); q[0] = .150 if np.isnan(q[0]) else q[0]; g_ = ~np.isnan(q); q = list(np.interp(np.arange(len(q)), np.flatnonzero(g_), q[g_]))
        SEC.append(cyc(np.array(q + q[::-1]), 2, 1)[:90])
    SEC = np.array([cyc(c, 3, 3) for c in np.array(SEC).T]).T
    def sect(a): j = (a % (2 * PI)) / (2 * PI) * 96; j0 = int(j) % 96; w = j - int(j); return SEC[j0] * (1 - w) + SEC[(j0 + 1) % 96] * w
    for j in range(n):
        u = j / (n - 1)
        am = PI / 2 + front[1] + (2 * PI - 2 * front[1]) * u; h = sect(am); X, Y = np.cos(ph) * h, .352 + np.sin(ph) * h; k = np.maximum.accumulate(X) > X + 1e-9; X = np.maximum.accumulate(X); i0 = int(np.argmax(X >= r0 - (r0 - (rb or r0)) * max(0, -np.sin(am)) ** 2)); X, Y = X[i0:], Y[i0:]; s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(X), np.diff(Y)))])
        for i, t in enumerate(ts):
            l = t * L; x, y = np.interp(l, s, X), np.interp(l, s, Y); fo = front[0] + (front[1] - front[0]) * t ** .8; a = PI / 2 + fo + (2 * PI - 2 * fo) * u; tx, ty_ = np.interp(l + .004, s, X) - np.interp(l - .004, s, X), np.interp(l + .004, s, Y) - np.interp(l - .004, s, Y); z = max(np.hypot(tx, ty_), 1e-6); nx, ny = -ty_ / z, tx / z; g = gap * sstep(-.05, .25, t) + rise * (1 - sstep(0, .2, t)); fl = 0; hv = 0
            for c, w in flutes: q = (a - c) / w; ridge = np.exp(-(q / .62) ** 2); val = np.exp(-((abs(q) - 1.1) / .42) ** 2); fl += ridge - .45 * val; hv = max(hv, val)
            kk = sstep(.15, 1, t); r = x + nx * g + flare * t ** 2.2 + deep * fl * kk + .006 * np.exp(-(min(u, 1 - u) / .02) ** 2) * kk; G[i, j] = B(np.cos(a) * r, y + ny * g - .006 * (1 - np.cos(3 * a)) * .0, np.sin(a) * r); HL[i, j] = hv * kk; AA[i, j] = a
    P, F = grid(G, False); F = outward(P, F, np.array([0, 0, HY + .30])); rf = np.repeat(np.arange(m - 1), n - 1); cf = np.tile(np.arange(n - 1), m - 1); C = np.full(len(F), PAL[col]); ed = (rf >= m - 3) | (rf == 0); sd = (cf == 0) | (cf == n - 2); C[ed | sd] = PAL[trim]; C[((rf == m - 4) | (rf == 1)) & ~sd] = PAL['line']; hl = HL.ravel()
    PP, FF, CC, x = cloth2(P, F, C, thick, lining or col + ':50', soft=(4, .5), L=np.clip(1 - .8 * hl, .2, 1), hl=ink(hl, .42, .85)); ca = np.abs(np.tile(np.cos(AA.ravel()), 2)); h = PP[:, 2] - HY; k = ca ** 4 * np.clip((.48 - h) / .12, 0, 1) * .22; s = np.where(PP[:, 0] > 0, 1, 0); W = W0(len(PP)); W[:, 1] = 1 - k; W[:, J['aL']] = k * s; W[:, J['aR']] = k * (1 - s)
    add(name, PP, FF, CC, W, G=np.stack([np.tile(AA.ravel(), 2), .515 - h, np.zeros(len(PP)), np.full(len(PP), -.2 - SH * .5)], 1), **x); return Surf(PP, FF, W)
def wrap_neck(sf, un, x0=.068, h0=.506, x1=.016, h1=.27, right=1.05, left=2.05, col='tn', w=.0150, hole=.069, nape=.012, col2=None):
    """A coat that laps over in front: cut to a V, the two bound edges crossing, the left over the right."""
    return [(B(s * x0, h0, 0), (lambda n: n if n[0] * s < 0 else -n)(np.cross([-s * (x0 - x1 * -1), 0, h1 - h0], [0, 1., 0])), (lambda s: lambda c: c[1] < .01 and c[0] * s > -1e-6 and c[2] > HY + h1 - .04)(s)) for s in (1, -1)]
# ---- one by one
def ruyen():
    """Head of the house: tall, dry and upright, a deep robe to the ankles, the sleeves of an office and a short cape with a clasp."""
    stoop(.022, .010, .008)
    un = still(shell('shirt', fitted(.0045, w=.4), 50)); coat('shirt', un, 'under', bare=.02, hem=.20, hole=.070, S=(), marks_=False, soft=(9, .8)); band('shirtneck', neckline(un, .071, a0=-.3, a1=PI + .3), un, .0050, .003, 'trim', n=40); throat(un, .068, 'under:50'); post(neckline(un, .068))
    sf = still(shell('coat', fitted(.0080, sleeve=.004), 60, ball=.050)); V = wrap_neck(sf, un); coat('coat', sf, 'coat', end=.215, hem=.082, S=pulls(sf, .15), cuts=V, over=un, hole=.069, nape=.012); under('shirt', 'coat'); settle('shirt', 'coat', .005, arm=.45); lapel('lapelR', sf, -1, 1.05, 'tn', lift=.0); lapel('lapelL', sf, 1, 2.05, 'tn', lift=.0034)
    for k in 'LR': bell('sleeve', PS('coat'), k, 'coat', 'ts', s0=.198, s1=.462, wide=.072, deep=.112, back=.056, slant=.062, band=.015); snug('cuff', k, .30, .478, 'sash:20')
    hands('skin', .455, name='hands', kind=1); legs = trousers('trousers', 'pants', 'slim', full=.96, folds=0, size=.0175); shoes('boots', 'boot', 'slim', top=1.72, trim=None, long=1.04); hidden('trousers', lambda P: P[:, 2] < ty(1.0))
    girdle('belt', sf, 'sash', .056, .126, gap=.009, bulge=.005, S=WOUND(.056, .126), out=True); robe('skirt', sf, dn(1.88), 'coat', legs=legs, panel=(.42, dn(1.50), 'panel', 0)); tied(PS('belt'), 'trim', .090, [(-.024, -.190, .0125, .019, 1, .018, 0), (.030, -.250, .0125, .020, -1, .022, .004)], out=PS('skirt'))
    mt = mantle('mantle', PS('coat'), 'mantle', 'trim', length=.165); under('coat', 'mantle', only=lambda p: p[2] > HY + .455 and abs(p[0]) < SH * .75); shirtfront(); hemmed(); flatback('coat'); s = [on_front(mt, x, .452) for x in (-.034, .034)]; parts = [(*blob(p + B2(0, 0, .003), (.0115, .0115, .0070), 18, 9), PAL['trim']) for p in s]; P, F = rope([s[0], (s[0] + s[1]) / 2 + B2(0, -.012, .010), s[1]], .0032, n=20, m=7); P, F, C = join(*parts, (P, F, PAL['trim'])); W = W0(len(P)); W[:, 1] = 1; add('clasp', P, F, C, W, N=calm_normals(P, F, 1, .3), G=np.tile([0, 0, 0, 0.], (len(P), 1)), L=np.full(len(P), .8))
WOUND = lambda h0, h1: [(a, w, h0 + (h1 - h0) * y0, h0 + (h1 - h0) * y1, .0075, g) for a, w, y0, y1, g in ((.2, 1.5, .30, .60, .0048), (1.75, 1.3, .70, .36, .0050), (2.7, 1.5, .28, .62, .0046), (4.0, 1.4, .68, .38, .0048), (5.1, 1.5, .33, .66, .0046), (1.1, .9, .84, .70, .0038), (3.4, .9, .17, .25, .0036), (0, .9, .82, .76, .0036), (4.6, .8, .85, .80, .0036))]
def bo():
    """Seven and three quarters: somebody's old jacket with the sleeves turned up, a belt too long for him, short trousers and bare shins."""
    un = still(shell('shirt', fitted(.0045, w=.4), 50)); coat('shirt', un, 'under', bare=.02, hem=.20, hole=.072, S=(), marks_=False, soft=(9, .8)); band('shirtneck', neckline(un, .074, a0=-.3, a1=PI + .3), un, .0050, .003, 'under+35', n=40); throat(un, .071, 'under:50'); post(neckline(un, .071))
    sf = still(shell('coat', fitted(.0105, sleeve=.010, flare=(.200, .010), w=.5), 60)); V = wrap_neck(sf, un, x0=.070, h0=.505, x1=.020, h1=.30); coat('coat', sf, 'coat', end=.196, hem=.082, S=pulls(sf, .15), cuts=V, over=un, hole=.069, nape=.012); under('shirt', 'coat'); settle('shirt', 'coat', .005, arm=.45); lapel('lapelR', sf, -1, 1.05, 'tn', lift=.0); lapel('lapelL', sf, 1, 2.05, 'tn', lift=.0034)
    for k in 'LR': cuff('cuff', sf, k, .172, .204, 'ts', gap=.0020, flare=.003, fold=.0034, lining='coat:50')
    hands('skin', .13, name='arms', kind=1); legs = trousers('trousers', 'pants', 'loose', rows=[(-.12, .062), (.10, .0650), (.30, .0670), (.60, .0740), (.85, .0800), (1.02, .0850), (1.12, .0870), (1.16, .0875)], full=1.04); calves(1.12); sandals('leather'); patch('patch', PS('trousers'), 1, .93, 1.25, .027, .030, 'coat')
    b = girdle('belt', sf, 'sash', .052, .088, gap=.010, bulge=.003, line=True, out=True); clasp('clasp', b, 'trim', 'sash', .070, w=.020, t=.019); jacket_skirt(sf, legs, -.165, trim='th', flare=(.046, .046), band=.012, fl=1.6, h0=.046); light(('skirtL', 'skirtR', 'skirtB'), free=True, front=58); slim('trousers'); p = on_front(b, .040, .070); tails('beltend', p, 'sash', [(.014, -.050, .0085, .0095, 1, .016, 0)], out=PS('skirtL', 'skirtR'))
    shirtfront(); hemmed(); flatback('coat')
CAST = dict(
    ruyen=dict(wear=ruyen, armfree=.40, need=('coat', 'shirt', 'trousers', 'skirt', 'boots', 'sleeveL', 'sleeveR'), body=dict(waist=1.04, t=.10, arm=.80, fore=.82, thigh=.84, calf=.86, hand=1.0, trunk=[(-.12, .92, .94, .98), (.0, .92, .96, .98), (.10, .98, .98, 1.04), (.20, .98, .94, 1.06), (.36, .97, .90, 1.10), (.45, .95, .90, 1.12)], armline=[(0, 1.04), (.08, 1.0), (.18, .93), (.262, .92), (.32, .96), (.42, 1.0), (.5, 1.0)])),
    bo=dict(wear=bo, armfree=.09, footfree=1.05, need=('coat', 'shirt', 'trousers', 'skirtL', 'skirtR', 'skirtB', 'belt'), body=dict(waist=1.0, t=.50, arm=.84, fore=.86, thigh=.88, calf=.92, hand=.98, trunk=[(-.12, .98, 1.02, .96), (.0, 1.0, 1.08, .96), (.10, 1.10, 1.16, 1.0), (.20, 1.06, 1.08, 1.0), (.36, .96, .94, .98)])),
)
