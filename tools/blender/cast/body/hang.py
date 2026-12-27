"""What is worn over the coat and what hangs: padded jack, shoulder pieces, belts, skirts, capes; and everything below the belt."""
from wear import *
from p_wound import wound
e4 = lambda x: np.interp(x, [0, .06, .13, .22, .34, .50], [0, .04, .15, .42, .76, 1])  # cloth that hangs leaves the belt along the hip and widens lower down
e3 = lambda x: np.interp(x, [0, .04, .10, .20, .33, .48], [0, .12, .36, .62, .83, 1])
# ---- a sleeveless padded coat, sewn in upright channels, cut out for neck and arms
def jack(name, surf, col, trim, n=14, gap=.012, puff=.0075, low=.085, neck=.415, pit=.318, belly=0., bandw=.011, phase=.5):
    m = 9; cols = []
    for i in range(n):                                                  # each channel: a seam as wide as a pen line, then seven rounds
        a0, a1 = (i + phase) / n * 2 * PI, (i + 1 + phase) / n * 2 * PI; w = .0014 / .15; cols += [(a0 - w, 'seam'), (a0 + w, 'cloth')] + [(a0 + (a1 - a0) * t, 'cloth') for t in (.10, .26, .42, .58, .74, .90)]
    k = len(cols) // n; ang = np.array([c[0] for c in cols]); fr = lambda a: np.arccos(np.clip(np.cos(a - PI / 2), -1, 1)); bk = lambda a: np.arccos(np.clip(np.cos(a + PI / 2), -1, 1))
    top = lambda a: max(np.interp(fr(a), [0, .28, .52, .74, .90, 1.0, 1.12, 1.25, 1.6], [neck, neck + .005, neck + .019, neck + .034, neck + .036, neck + .018, .372, pit + .012, pit]), np.interp(bk(a), [0, .48, .66, .80, .92, 1.08, 1.25, 1.6], [neck + .045, neck + .045, neck + .038, neck + .018, .386, .350, pit + .010, pit])); rows = np.concatenate([np.linspace(0, 1, 20)]); hs = np.linspace(.08, .46, 39); R = np.array([[reach(surf, a, h) for a in ang] for h in hs]); R = np.array([cyc(r, 4, 2) for r in R]); R = smooth_rows(R, 3)
    def rad(j, h): return np.interp(h, hs, R[:, j])
    G = []; kinds = []
    for q in [-2, -1] + list(range(20)) + [26, 27, 28, 29]:
        row = []
        for j, a in enumerate(ang):
            tp = top(a); tt = np.clip(q / 19, 0, 1) if q < 26 else 1.; lo = low; h = lo + (tp - bandw - lo) * tt; pf = puff * np.clip((h - lo) / .03, 0, 1) * np.clip((tp - bandw - h) / .025, 0, 1); u = ((j % k) - .5) / (k - 1); ch = 0 if j % k in (0, 1) else np.sin(PI * [0, 0, .10, .26, .42, .58, .74, .90][j % k]) ** .55; e = gap + pf * ch + belly * np.exp(-((h - .17) / .075) ** 2) * max(0, np.sin(a)) ** 1.5
            if q == -2: h, e = lo + .004, gap - .010
            if q == -1: h, e = lo - .0008, gap - .001
            if q == 26: h, e = tp - bandw, gap + .0006
            if q == 27: h, e = tp - bandw * .55, gap + .0036
            if q == 28: h, e = tp - .001, gap + .0030
            if q == 29: h, e = tp - .001, gap - .009
            r = rad(j, h) + e; row.append(B(np.cos(a) * r, h, np.sin(a) * r))
        G.append(row)
    G = np.array(G); P, F = grid(G); F = outward(P, F, P * [0, 0, 1]); rf = np.repeat(np.arange(len(G) - 1), len(ang)); cf = np.tile(np.arange(len(ang)), len(G) - 1); C = np.where(rf >= 22, PAL[trim], np.where(cf % k == 0, PAL['line'], PAL[col])); C = np.where(rf < 2, PAL[col + ':50'], C); C = np.where((rf == 21), PAL['line'], C); W = surf.weights(P); a_ = armw(W); W[:, 1] += a_ * .75
    for x in 'afhgku':
        for s in 'LR': W[:, J[x + s]] *= .25
    W = W / W.sum(1, keepdims=True); h_ = P[:, 2] - HY; ch = np.interp(h_, [.05, .15], [.20, .88]); lo = (1 - sstep(.115, .175, h_))[:, None]; B0 = W0(len(P)); B0[:, 1] = ch; B0[:, 0] = 1 - ch; W = W * (1 - lo) + B0 * lo  # its lower edge turns with the belt over it
    add(name, P, F, C, W, N=calm_normals(P, F, 60, 1.), L=np.where(np.tile(np.isin(np.arange(len(ang)) % k, (0, 1)), len(G)), .1, 1.) ); return Surf(P, F, W)
def smooth_rows(R, it):
    for _ in range(it): R = np.concatenate([R[:1], (R[:-2] + R[1:-1] * 2 + R[2:]) / 4, R[-1:]])
    return R
# ---- a leaf that lies over the shoulder and lifts off the arm towards its edge: a plate, a padded roll or a cap of cloth
def pauldron(name, surf, k, col, trim, t0=-.050, t1=.076, half=1.92, lift=(.005, .014, .027, .043), edge=.0145, thick=.0065, lining=None, roll=0, tip=.020, w0=.55, share=(1, .74, .36, .20), centre=0., cap=(.120, .064, .056), lines=(), rim=False):
    """rim: its upper edge is bound like the rest and lies on the coat; otherwise it goes in under a seam."""
    lift = (.0045, *lift[1:]) if rim else lift; ax, U_, V_ = armf(k); o = JP['a' + k]; m = 18; Ts = np.concatenate([np.linspace(t0, t1 - edge - .0035, 13), [t1 - edge - .0024, t1 - edge - .0012, t1 - edge, t1 - .0013, t1]]); Ts = np.sort(np.concatenate([Ts] + [[x, x + .0019] for x in lines] + ([[t0 + .0013, t0 + edge * .8, t0 + edge * .8 + .0014, t0 + edge * .8 + .0028]] if rim else []))); an = np.linspace(-half, half, m) + centre; G = np.zeros((len(Ts), m, 3)); ts = [t0, t0 + (t1 - t0) * .25, t0 + (t1 - t0) * .62, t1]
    for i, t in enumerate(Ts):
        for j, a in enumerate(an):
            b = (a - centre) / half; wd = np.interp(t, [t0, t0 + .03, t0 + .07, t1], [w0, .82, .97, 1]); aa = centre + (a - centre) * wd; tt = t - tip * abs(b) ** 2.2 * np.interp(t, [t0, t1], [0, 1]); lie = sstep(.012, -.045, t); up_ = U_ * (1 - lie) + np.array([0, 0, 1.]) * lie; up_ /= np.linalg.norm(up_); dd = up_ * np.cos(aa) + V_ * np.sin(aa); c = o + (ax if tt > 0 else np.array([np.sign(ax[0]), 0, 0])) * tt; h = surf.ray(c + dd * .001, dd, .14); h = min(h if h is not None else .06, np.interp(t, [t0, 0, t1], cap)); l = np.interp(t, ts, lift) * (1 - .35 * abs(b) ** 2); tr = .0030 if t > t1 - edge - .0002 else .0012 if t > t1 - edge - .003 else .0026 if rim and t < t0 + edge * .8 - 1e-6 else 0; pf = roll * np.sin(PI * np.clip((t - t0) / (t1 - edge - t0), 0, 1) * 3) ** 2 if roll else 0; G[i, j] = c + dd * (h + l + tr + pf)
    for _ in range(10): Q = G.copy(); Q[:, 1:-1] = (G[:, :-2] + G[:, 2:]) / 2; Q[1:-6, 0] = (G[:-7, 0] + G[2:-5, 0]) / 2; Q[1:-6, -1] = (G[:-7, -1] + G[2:-5, -1]) / 2; G = G * .4 + Q * .6
    P, F = grid(G, False); F = F if normals(P, F)[m * 8 + m // 2] @ U_ > 0 else F[:, ::-1]; rf = np.repeat(np.arange(len(Ts) - 1), m - 1); cf = np.tile(np.arange(m - 1), len(Ts) - 1); k_ = len(Ts) - 5; C = np.where((rf >= k_) & (rf < k_ + 2), PAL['line'], np.where(rf >= k_ + 2, PAL[trim], PAL[col])); C = np.where(((cf == 0) | (cf == m - 2)) & ((rf >= 9) | rim), PAL[trim], C); tm = Ts[rf]
    if rim: C = np.where(tm < t0 + edge * .8 - 1e-6, PAL[trim], np.where((tm < t0 + edge * .8 + .0010) & (cf > 0) & (cf < m - 2), PAL['line'], C))
    for x in lines: C = np.where((rf == int(np.argmin(np.abs(Ts - x)))) & (cf > 0) & (cf < m - 2), PAL['line'], C)
    Pr, Fr, Cr, x = cloth2(P, F, C, thick, lining or col + ':50', soft=(3, .5)); ta = np.tile(np.repeat(Ts, m), 2); W = W0(len(Pr)); ca = np.interp(ta, [t0, t0 + .03, t0 + .07, t1], share); W[:, 1] = ca; W[:, J['a' + k]] = 1 - ca; u = sstep(t0 + .010, t0 + .055, ta)[:, None]; W = W * u + surf.weights(Pr) * (1 - u); return add(name + k, Pr, Fr, Cr, W, **x)
# ---- belts
def girdle(name, surf, col, h0, h1, gap=.006, bulge=.004, S=(), n=60, even=.5, turned=.010, line=False, soft=(2, .4), hips=True, tilt=.004, out=False):
    """A band round the waist, as even as a belt is: neither dents nor hips show through it."""
    hs = np.concatenate([[h0 - .0005, h0], np.linspace(h0 + .004, h1 - .004, 13), [h1, h1 + .0005]]); An = np.arange(n) / n * 2 * PI; R = np.array([np.mean([girth(surf, a, h) for h in np.linspace(h0, h1, 5)]) for a in An]); R = np.maximum(cyc(R, 3, 2) * (1 - even) + R.mean() * even, cyc(R, 1) - .002); up = lambda a: -tilt * np.sin(a)
    if out: e = env(surf, id(surf)); R = np.maximum(R, cyc(np.array([e(a, h1) for a in An]), 3, 2))
    G, P, F = lathe(lambda i, j: (lambda h, a, r: B(np.cos(a) * r, h + up(a), np.sin(a) * r))(hs[i], An[j], R[j] + gap + bulge * np.sqrt(np.clip(1 - ((hs[i] - (h0 + h1) / 2) / ((h1 - h0) / 2)) ** 2, 0, 1)) - (turned if i in (0, len(hs) - 1) else 0)), range(len(hs)), range(n)); F = outward(P, F, P * [0, 0, 1]); v = np.zeros(len(P)); at = lambda a, h, r=.13: B(np.cos(a) * r, h, np.sin(a) * r)
    if len(S): h, v = strokes(P, normals(P, F), [([at(a, y0), at(a + w * .5, (y0 + y1) / 2 + .002), at(a + w, y1)], ww, g) for a, w, y0, y1, ww, g in S]); P = P + normals(P, F) * h[:, None]
    ri = np.repeat(np.arange(len(hs) - 1), n); C = np.where((ri == 1) | (ri == len(hs) - 3), PAL['line'] if line else PAL[col], PAL[col]); ch = np.interp(P[:, 2] - HY, [.05, .15], [.20, .88]); W = W0(len(P)); W[:, 1] = ch; W[:, 0] = 1 - ch; add(name, P, F, C, W, N=calm_normals(P, F, *soft), L=np.clip(1 - .8 * v, .2, 1), S=ink(v)); return Surf(P, F, W)
WOUND = lambda h0, h1: [(a, w, h0 + (h1 - h0) * y0, h0 + (h1 - h0) * y1, .0075, g) for a, w, y0, y1, g in ((.2, 1.5, .30, .60, .0048), (1.75, 1.3, .70, .36, .0050), (2.7, 1.5, .28, .62, .0046), (4.0, 1.4, .68, .38, .0048), (5.1, 1.5, .33, .66, .0046), (1.1, .9, .84, .70, .0038), (3.4, .9, .17, .25, .0036), (0, .9, .82, .76, .0036), (4.6, .8, .85, .80, .0036))]
def cord(name, surf, col, h, r=.0052, tilt=.004):
    An = np.arange(64) / 64 * 2 * PI; ring = np.array([B2(np.cos(a), 0, np.sin(a)) * (reach(surf, a, h - tilt * np.sin(a)) + r * .55) + B(0, h - tilt * np.sin(a), 0) for a in An]); P, F = rope(ring, r, m=8, closed=True); W = W0(len(P)); W[:, 0] = .6; W[:, 1] = .4; return add(name, P, F, col, W, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .7))
def on_front(surf, x, h):
    """The point of a cloth straight ahead of the body at a place across and a height."""
    r = surf.ray(B(x, h, .5), B2(0, 0, -1), .6); return B(x, h, .5 - (r or .4))
def knot(name, surf, col, x, h, r=(.0155, .0165, .0130), rot=.3, ears=0): p = on_front(surf, x, h) + B2(0, 0, .007); parts = [(*blob(p, r, rot=rot), PAL[col])]; parts += [(*blob(p + B2(s * r[0] * 1.35, s * .004, -.003), (r[0] * 1.0, r[1] * .62, r[2] * .55), rot=.45 * s), PAL[col]) for s in ((1, -1) if ears else ())]; P, F, C = join(*parts); W = W0(len(P)); W[:, 0] = .6; W[:, 1] = .4; add(name, P, F, C, W, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .7)); return p
def clasp(name, surf, col, eye, h, w=.030, t=.024):
    p = on_front(surf, 0, h); bl = lambda q, r, c, n=2.6: (*blob(q, r, 20, 9, n=n), PAL[c]); P, F, C = join(bl(p, (w, t, .0085), 'line'), bl(p + B2(0, 0, .0030), (w - .0035, t - .0035, .0085), col), bl(p + B2(0, 0, .0088), (w * .42, t * .42, .0052), eye, 2)); W = W0(len(P)); W[:, 0] = .65; W[:, 1] = .35; add(name, P, F, C, W, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .8))
def tails(name, p, col, L, out=None, z=.452, on=.53):
    """Ends of a sash that hang from its knot: (across at the end, height of the end, half width at the knot and at the end, slant, how far it stands out ahead, layer). on: .53 if it lies on the left front piece, .47 on the right; it goes wherever that goes."""
    parts = []; x0, y0, z0 = p[0], p[2], -p[1]
    for x1, h1, w0, w1, sw, z1, lay in L:
        y1 = HY + h1; n = 20; m = 7; G = np.zeros((n, m, 3)); c = curve([B2(x0, y0 - .004, z0 + .006 + lay), B2(x0 + x1 * .30, y0 - .045, z0 + .020 + lay), B2(x0 + x1 * .72, y0 + (y1 - y0) * .55, z0 + .020 + z1 * .5 + lay), B2(x0 + x1, y1, z0 + .016 + z1 + lay)], n)
        for i in range(n):
            t = i / (n - 1); w = np.interp(t, [0, .12, .4, 1], [w0 * .55, w0, (w0 + w1) * .55, w1])
            for j in range(m): u = j / (m - 1) * 2 - 1; G[i, j] = c[i] + B2(u * w, -(u * .5 + .5) * .020 * t ** 6 * sw, .0050 * np.cos(u * 4.2 + t * 3) * (1 - t * .5) + .004 * u * sw)
        if out is not None:                                             # it lies on whatever hangs under it, never in it
            for i in range(2, n):
                q = max((lambda h: (.5 - h) if h is not None else -1)(out.ray(np.array([G[i, j][0], -.5, G[i, j][2]]), np.array([0, 1., 0]), .6)) for j in range(0, m, 2)); d = q + .010 + lay - (-c[i][1]); G[i, :, 1] -= max(0, d) * min(1, (i - 1) / 4)
        P, F = grid(G, False); F = F if (normals(P, F) @ FR).mean() > 0 else F[:, ::-1]; Pb, Fb, Cb, x = cloth2(P, F, col, .0042, col, soft=(2, .5)); x['S'] *= .0; parts.append((Pb, Fb, Cb, x, np.tile(np.repeat(np.array(c)[:, 0], m), 2)))
    P, F, C = join(*[q[:3] for q in parts]); W = W0(len(P)); mid = np.concatenate([q[4] for q in parts]); W[:, 0] = .4; W[:, J['lL']] = .6 * on; W[:, J['lR']] = .6 * (1 - on); G4 = np.stack([70 + np.round(30 * mid, 2), TOP - P[:, 2], np.full(len(P), .04), np.full(len(P), z)], 1); add(name, P, F, C, W, G=G4, N=np.concatenate([q[3]['N'] for q in parts]), L=np.full(len(P), .8))
# ---- cloth that hangs from the belt
def hang(name, surf, a0, a1, hem, col, trim=None, flare=(.074, .076), flutes=(), front=True, lay=0., over=None, swing=(0, 0), sides=(True, True), band=.0135, h0=.085, gather=0., legs=None, stiff=False, length=None, lining=None, tw=None, wide=None, clear=.014, hipshare=None, wave=1., keep=0., hung=False, slit=False, seams=0, dens=1., wrap=False, rise=0., fall=0., even=False, hemcol=None):
    """One piece of a skirt from angle a0 to a1, hem(u) its lower edge above the hip joint. It falls from the widest part of the hips and opens into flutes (angle, width, how deep, where it starts). lay: how far outside its neighbours it lies. hung: it falls by its own weight instead of following the thigh bones (hung.ts); sides: which upright edges are bound, 'line' for a cut edge that only has its line. slit: open at the sides, front and back go each its own way. seams: so many plates laced side by side. wrap: one of two fronts that lap far over each other: both go with the leg they lie on, or the lower comes through the upper. rise: how much further up it starts at the sides and behind, where a belt lifts off when somebody bends; in front the buckle stays free. fall: so far down it falls straight along the hips before it opens at all; without it cloth widens right under the belt, which pinches the waist. even: it opens evenly all the way to the hem, flare is then what it gains there, and a flute (a fifth number: which side of it lies in shade) begins at its start and grows to the hem, a long triangle as it is drawn."""
    e = env(surf, id(surf)); tw = tw or band; opens = (lambda x: np.interp(x, [0, fall, fall + .07, fall + .16, fall + .28, fall + .42], [0, .03, .16, .44, .78, 1])) if fall else e4 if hung else e3; arc = abs(a1 - a0); na = max(6, int(arc * dens / (.10 if stiff else .072))); Rm = .17; ew = min(tw / (Rm * arc), .2); eg = np.array([0, .004 / tw * ew, ew - .0016 / tw * ew, ew]); u = np.concatenate([eg, np.linspace(ew * 1.6, 1 - ew * 1.6, na), 1 - eg[::-1]]); sm = np.arange(1, seams) / seams if seams else []; sw = .0011 / (Rm * arc); u = np.sort(np.concatenate([np.linspace(0, 1, seams * 3 + 1)] + [[q - sw, q + sw] for q in sm])) if seams else u; Lm = h0 + rise + .01 - min(hem(0), hem(.5), hem(1)); t = np.linspace(0, 1, max(8, int(Lm * dens / (.026 if stiff else max(.022, .037 * Lm))))); nr = len(t) + 4; nc = len(u); G = np.zeros((nr, nc, 3)); R = np.zeros((nr, nc)); HL = np.zeros((nr, nc)); ANG = np.zeros((nr, nc)); YY = np.zeros((nr, nc)); LG = np.zeros((nr, nc)); Lx = []
    for j in range(nc):
        top = h0 + rise * sstep(.90, .45, np.sin(a0 + (a1 - a0) * u[j])); L = top + .010 - hem(u[j]); td = np.concatenate([t * (1 - tw * 1.7 / L), 1 - np.array([tw, tw - .0016, .004, 0]) / L])
        for i, s in enumerate(td):
            h = top + .010 - s * L; dn = s * L; k = np.clip(s, 0, 1) ** (1.7 if even else .75); a = (a0 + swing[0] * k) * (1 - u[j]) + (a1 + swing[1] * k) * u[j]; ANG[i, j] = a; YY[i, j] = h; r = e(a, h) * (1 if not even else 1 - .05 * np.exp(-((dn - .11) / .05) ** 2)) + .004 + (.004 * sstep(.02, .14, dn) if even else .008 * sstep(.012, .06, dn)) + (np.clip(dn / L, 0, 1) ** .95 if even else opens(dn)) * (flare[0] * np.cos(a) ** 2 + flare[1] * np.sin(a) ** 2); fl = 0.; hv = 0.
            for c, w, g, st, *sd in flutes:
                q = ((a - c + PI) % (2 * PI) - PI) / w
                if even:
                    k2 = np.clip((dn - st) / max(L - st, .05), 0, 1); q = q / (.30 + .70 * k2); sd_ = sd[0] if sd else 1
                    if abs(q) < 2.2 and k2 > 0: k2 = k2 ** .8; ridge = np.exp(-(q / .60) ** 2); val = np.exp(-((q * sd_ + 1.05) / .42) ** 2); fl += g * k2 * (ridge - .45 * val); hv = max(hv, val * min(1, k2 * 1.6))
                    continue
                if abs(q) < 1.6: k2 = sstep(st, st + .24, dn) if st > 0 else sstep(-.02, .26, dn) * .75 + .25; ridge = np.exp(-(q / .52) ** 2); val = np.exp(-((abs(q) - 1) / .30) ** 2); fl += g * k2 * (ridge - .55 * val); hv = max(hv, val * k2 * min(1, g / .014))
            R[i, j] = r + fl + lay * (sstep(-.004, .010, dn) if seams else sstep(.0, .05, dn)); HL[i, j] = hv; Lx.append(L)
            if legs is not None and h < .055: d = B2(np.cos(a), 0, np.sin(a)); q = legs.ray(B(0, h, 0) + d * .5, -d, .5); LG[i, j] = (.5 - q + clear * (np.interp(dn, [.06, .20], [.1 if even else .5, 1]) if hung else 1) + lay) if q is not None else 0
    LG = np.maximum(LG, 0); 
    for _ in range(2): LG[1:-1, 1:-1] = np.maximum(LG[1:-1, 1:-1], (LG[:-2, 1:-1] + LG[2:, 1:-1] + LG[1:-1, :-2] + LG[1:-1, 2:]) / 4)
    R = np.maximum(R, LG)
    for i in range(nr):
        for j in range(nc): ed = u[j] < ew * .99 and sides[0] or u[j] > 1 - ew * .99 and sides[1] or i >= nr - 3; G[i, j] = B(np.cos(ANG[i, j]) * (R[i, j] + (.0024 if ed and trim else 0)), YY[i, j], np.sin(ANG[i, j]) * (R[i, j] + (.0024 if ed and trim else 0)))
    P, F = grid(G, False); F = outward(P, F, P * [0, 0, 1]); rf = np.repeat(np.arange(nr - 1), nc - 1); cf = np.tile(np.arange(nc - 1), nr - 1); C = np.full(len(F), PAL[col])
    if seams: C[np.isin(cf, [int(np.argmin(np.abs(u - q + sw))) for q in sm])] = PAL['line']
    if trim: eL, eR = (cf <= 1) & bool(sides[0]), (cf >= nc - 3) & bool(sides[1]); ee = eL | eR | (rf >= nr - 3); ln = ((cf == 2) & bool(sides[0]) | (cf == nc - 4) & bool(sides[1]) | (rf == nr - 4)) & ~ee; soft = ((cf <= 1) & (sides[0] == 'line') | (cf >= nc - 3) & (sides[1] == 'line')) & (rf < nr - 4); C[ee & ~soft] = PAL[trim]; C[ln] = PAL['line']
    if trim and hemcol: hr = (rf >= nr - 4) & ~eL & ~eR & ~((cf == 2) & bool(sides[0]) | (cf == nc - 4) & bool(sides[1])); C[hr & (rf >= nr - 3)] = PAL[hemcol]; C[hr & (rf == nr - 4)] = PAL[col if hemcol == col else 'line']
    hl = HL.ravel(); PP, FF, CC, x = cloth2(P, F, C, .0050 if not stiff else .0075, lining or col + ':50', soft=(5, .5) if not stiff else (2, .3), L=np.clip(1 - .8 * hl, .2, 1), hl=ink(hl, .34, .72)); k = len(P); ang = ANG.ravel(); y = PP[:, 2]; H = PP[:, 2] - HY; hipw = np.interp(H / LEG if True else H, [-.373, -.273, -.173, -.073, .027, .077], [.05, .17, .22, .44, .87, 1])
    if hipshare: hipw = np.interp(H, [-.16, -.02, .05], [hipshare, (hipshare + 1) / 2, 1])
    lft = sstep(-.075, .075, PP[:, 0]) if not front or arc > 1.9 else np.full(2 * k, 1. if np.cos((a0 + a1) / 2) > .05 else 0. if np.cos((a0 + a1) / 2) < -.05 else .5) if arc < 1.4 and abs(np.cos((a0 + a1) / 2)) > .05 else sstep(-.05, .05, PP[:, 0]); lft = sstep(-.11, .11, PP[:, 0]) if hung else lft; mid = np.cos((a0 + a1) / 2); lft = lft if wrap else np.maximum(lft, .53) if hung and front and mid > .2 else np.minimum(lft, .47) if hung and front and mid < -.2 else lft; hipw = np.minimum(hipw, .6) if hung else hipw; lft = bound(lft, nr, nc, ew, u) if hung else lft; W = W0(2 * k); W[:, 0] = hipw; W[:, J['lL']] = (1 - hipw) * lft; W[:, J['lR']] = (1 - hipw) * (1 - lft); x0 = 69.1 if stiff else .55 + (over if over is not None else 50 if front else 0); z = (.2 if front or stiff else -.2) * ((.3 if slit else .25 if abs(mid) <= .2 and arc < 1.9 else .225 if wrap else .2) if hung else 1); ln = length or max(Lx) - .012; xa = np.concatenate([ang + x0, ang + x0 - 50 if not stiff else ang + 69.1]); add(name, PP, FF, CC, W, G=np.stack([xa, TOP - PP[:, 2], np.full(2 * k, z), np.full(2 * k, ln)], 1), **x); return Surf(PP, FF, W)
def underskirt(name, parts, h, col, scale=.955):
    """A dark floor inside a long skirt, some way above the hem, so that from below it is no open tube. It hangs as the skirt does."""
    Q = np.concatenate([PARTS[p]['P'] for p in parts]); Q = Q[np.abs(Q[:, 2] - HY - h) < .03]; an = np.arange(40) / 40 * 2 * PI; aq = np.arctan2(-Q[:, 1], Q[:, 0]); rq = np.hypot(Q[:, 0], Q[:, 1]); R = np.array([rq[m].min() if (m := np.abs((aq - a + PI) % (2 * PI) - PI) < .12).any() else 0 for a in an]); R = np.interp(an, an[R > 0], R[R > 0], period=2 * PI)      # across an open front it runs on from side to side
    R = np.minimum(cyc(R, 1), R) * scale
    G = np.array([[B(np.cos(a) * r * k, h + .03 * (1 - k), np.sin(a) * r * k) for a, r in zip(an, R)] for k in (1, .7, .4, .1)]); P, F = grid(G); F = np.array(F); n0 = np.cross(P[F[0][1]] - P[F[0][0]], P[F[0][2]] - P[F[0][0]])[2]; F = F if n0 < 0 else F[:, ::-1]
    lft = sstep(-.11, .11, P[:, 0]); W = W0(len(P)); W[:, 0] = .5; W[:, J['lL']] = .5 * lft; W[:, J['lR']] = .5 * (1 - lft); add(name, P, F, np.full(len(F), PAL[col]), W, G=np.stack([np.full(len(P), -100.), np.full(len(P), TOP - HY - h), np.full(len(P), -.04), np.full(len(P), .6)], 1), L=np.zeros(len(P)), S=np.zeros(len(P)))
def bound(q, nr, nc, ew, u):
    """A bound edge keeps its width: all of it goes with the thread it is sewn to."""
    q = np.array(q).reshape(2, nr, nc); a, b = np.where(u <= ew * 1.01)[0], np.where(u >= 1 - ew * 1.01)[0]; q[:, :, a] = q[:, :, [a[-1]]]; q[:, :, b] = q[:, :, [b[0]]]; return q.ravel()
def loose(name, z=.452):
    """Lets a narrow piece hang from the belt like the ends of a sash: straight down however wide the legs stand, and only pushed forward by a thigh that comes up."""
    q = PARTS[name]; P = q['P']; W = W0(len(P)); W[:, J['skirt']] = .42 * np.clip((TOP + .02 - P[:, 2]) / .30, 0, 1); W[:, 0] = 1 - W[:, J['skirt']]; q['W'] = W; q['G'] = np.stack([np.full(len(P), 90.), TOP + .02 - P[:, 2], np.zeros(len(P)), np.full(len(P), z)], 1)
# ---- a cloak that hangs from the shoulders down the back
def cape(name, surf, col, low=-.36, top=.497, edges=((0, -.10), (.25, .16), (.6, .10), (1, -.10)), flutes=((PI * 1.5, .20, .014, .02), (PI * 1.5 - .52, .24, .026, .0), (PI * 1.5 + .50, .25, .028, .10), (PI * 1.5 - 1.05, .22, .024, .06), (PI * 1.5 + 1.02, .22, .022, .0)), flare=.115, tw=.014, gap=.030, trim=None, slant=.03, z0=-.012, one=False, drape=(), hem=.010, nc=46, rows=24, spread=.58):
    e = env(surf, id(surf)); t = np.linspace(0, 1, rows) if not drape else np.concatenate([np.linspace(0, .32, rows - 13), np.linspace(.32, 1, 14)[1:]]); nr = len(t) + 3; G = np.zeros((nr, nc, 3)); HL = np.zeros((nr, nc)); an = np.arange(96) / 96 * 2 * PI; hs = np.linspace(.50, .10, 41); R0 = np.array([cyc(np.array([min(girth(surf, a, h) if h < .3 else max([q for q in (s.ray(B(0, h, z0), B2(np.cos(a), 0, np.sin(a)), .5) for s in (surf, SHELL['coat'])) if q is not None] or [SH]), SH + .035) for a in an]), 4, 2) for h in hs]); R0 = np.maximum.accumulate(R0 * (1 - 0) - np.maximum(0, np.array([[max(0, abs(np.cos(a)) - .55) for a in an] for _ in hs])) * .0, 0)
    def base(a, h): i = np.clip((.50 - h) / .01, 0, 39.99); j = (a % (2 * PI)) / (2 * PI) * 96; i0, j0 = int(i), int(j) % 96; v, w = i - i0, j - int(j); g = lambda q: R0[q, j0] * (1 - w) + R0[q, (j0 + 1) % 96] * w; return g(i0) * (1 - v) + g(i0 + 1) * v
    for i in range(nr):
        for j in range(nc):
            u = j / (nc - 1); s = t[i] * (1 - .02) if i < len(t) else [.985, .994, 1][i - len(t)]; ea = np.interp(s, *zip(*edges)); a0, a1 = PI + ea, 2 * PI - ea; w_ = u; a = a0 + (a1 - a0) * w_; tp = min(top, SHELL['coat'].line(base(a, .47)) + .006); L = tp - low + slant * (u - .5); h = tp - s * L - .012 * np.sin(u * PI) * (1 - s); back = max(0, -np.sin(a)); dn = top - h; bl = base(a, max(h, .10)); side = 1 - back; r = bl + gap * sstep(0, .06, dn) + .006 + flare * (dn / .85) ** 1.15 * (1 - spread + spread * back); fl = 0; hv = 0
            for c, w, g, st in flutes: q = (a - c) / (w * (1 + .10 * s)); k = sstep(st, st + .34, dn) * (.35 + .75 * s); ridge = np.exp(-(q / .52) ** 2); val = np.exp(-(((abs(q) if not one else q * one) - 1) / (.30 if not one else .42)) ** 2); fl += g * k * (ridge - .7 * val); hv = max(hv, val * k)
            for c, w, y0, d, g, side_ in drape:      # cloth that hangs slack between two shoulders: arcs one below the other
                x = (a - c) / w
                if abs(x) < 1: q = (h - (y0 - d * (1 - x * x))) / .022; k = (1 - x * x) ** .7 * (1 if side_ == 0 else np.clip(.5 + x * side_, 0, 1)); fl += g * k * np.exp(-(q / .8) ** 2); hv = max(hv, min(1, 1.25 * np.exp(-((q + 1.05) / .62) ** 2)) * k)
            fl += .010 * np.exp(-(min(u, 1 - u) / .03) ** 2) * sstep(.1, .3, dn); r += fl; G[i, j] = B(np.cos(a) * r, h + hem * np.cos(u * 11 + .6) * s ** 3, np.sin(a) * r); HL[i, j] = hv
    P, F = grid(G, False); F = outward(P, F, P * [0, 0, 1] - np.array([0, .02, 0])); rf = np.repeat(np.arange(nr - 1), nc - 1); C = np.where(rf >= nr - 3, PAL[trim or col + ':30'], PAL[col]); C = np.where(rf == nr - 4, PAL['line'], C) if trim != col else C; hl = HL.ravel(); PP, FF, CC, x = cloth2(P, F, C, .0055, col + (':24' if one else ':42'), soft=(5, .5), L=np.clip(1 - .8 * hl, .2, 1), hl=ink(hl, .42, .80)); k = np.clip((HY + .4 - PP[:, 2]) / .62, 0, 1); W = W0(len(PP)); W[:, 1] = 1 - k * .9; W[:, J['tail']] = k * .42; W[:, J['skirt']] = k * .48; add(name, PP, FF, CC, W, G=np.stack([np.zeros(len(PP)), HY + .5 - PP[:, 2], np.full(len(PP), -.2), np.zeros(len(PP))], 1), **x); return Surf(PP, FF, W)
# ---- trousers
CUT = dict(  # radius of a leg by t (0 hip, 1 knee, 2 ankle)
    gather=[(-.12, .064), (.10, .0672), (.30, .0690), (.60, .0700), (.85, .0705), (1.02, .0760), (1.16, .0800), (1.25, .0715), (1.295, .0560), (1.33, .0450)],
    straight=[(-.12, .064), (.10, .0672), (.30, .0685), (.60, .0670), (.85, .0635), (1.02, .0620), (1.30, .0600), (1.60, .0570), (1.76, .0585), (1.82, .0590)],
    loose=[(-.12, .066), (.10, .0720), (.30, .0780), (.60, .0850), (.85, .0910), (1.02, .0950), (1.20, .1010), (1.34, .1070), (1.40, .1085)],
    slim=[(-.12, .062), (.10, .0650), (.30, .0640), (.60, .0600), (.85, .0565), (1.02, .0560), (1.16, .0585), (1.25, .0560), (1.295, .0500), (1.33, .0450)])
def trousers(name, col, cut='gather', full=1., hips=1., end=None, S=None, size=.0140, folds=1., rows=None, hemline=None):
    prof = np.array(rows or CUT[cut]); b = Surf(D_['P'], D_['F'][np.isin(D_['tag'], [256, 257, 258, 259, 288])], D_['W']); q = np.abs(D_['P'][(np.abs(D_['P'][:, 2] - HY) < .012) & (np.abs(D_['P'][:, 0]) < .3)][:, 0]).max(); y_ = D_['P'][(np.abs(D_['P'][:, 2] - HY) < .012) & (np.abs(D_['P'][:, 0]) < .3)][:, 1]; wx = (q + .010) / .120 * hips; wz = ((y_.max() - y_.min()) / 2 + .010) / .089; zc0 = -(y_.max() + y_.min()) / 2; print('hip half', q.round(3), 'depth', wz.round(2))
    def leg(sg):
        t1 = prof[-1, 0]; ts = np.linspace(-.12, t1, 62); A_ = np.arange(56) / 56 * 2 * PI; G = np.zeros((62, 56, 3))
        for i, t in enumerate(ts):
            k = np.interp(t, prof[:, 0], prof[:, 1]) * np.interp(t, [.0, .3], [1, full]); zc = np.interp(t, [-.1, .12, .57, .88, 1.16, 1.33, 2], [0, .002, .004, .002, -.004, -.012, -.012]); thin = np.interp(t, [.2, .72, 1.22, 1.33], [.94, .84, .84, .90]) if cut in ('gather', 'slim') else np.interp(t, [.2, .72, 1.4], [.94, .88, .90])
            for j, a in enumerate(A_): G[i, j] = B2(sg * .078 + np.cos(a) * k * (1.05 if np.cos(a) * sg > 0 else thin), ty(t), zc + np.sin(a) * k * 1.03)
        apart = (.0010 + size * .97) * sstep(.12, .30, yt(G[..., 2])); G[..., 0] = np.where(G[..., 0] * sg < apart, sg * apart, G[..., 0]); P, F = grid(G); return P, [tuple(f) for f in F] + [tuple(range(55, -1, -1)), tuple(range(61 * 56, 62 * 56))]
    hs = np.linspace(.112, -.098, 24); A_ = np.arange(72) / 72 * 2 * PI; G = np.array([[B(np.cos(a) * np.interp(h, [-.098, -.073, -.033, .027, .112], [.050, .090, .122, .118, .104]) * wx, h, zc0 - .002 + np.sin(a) * np.interp(h, [-.098, -.073, -.033, .027, .112], [.050, .078, .088, .090, .084]) * wz) for a in A_] for h in hs]); Pp, Fp = grid(G); P, F = welded([leg(1), leg(-1), (Pp, [tuple(f) for f in Fp] + [tuple(range(71, -1, -1)), tuple(range(23 * 72, 24 * 72))])], size, 5); P = b.clear(P, .0045); P = smooth_field(P, edges(F), len(P), 2, .4); sf = Surf(P, F); low = prof[-1, 0]; S = S(sf) if callable(S) else []
    if folds:
        for s in (1, -1):
            f = folds; S += [(V(sf, s, (-.02, 2.5), (.09, 1.75), (.15, .8)), .016, .0100 * f), (V(sf, s, (.09, 2.5), (.24, 1.8), (.36, 1.0)), .017, .0110 * f), (V(sf, s, (-.10, .1), (.11, .8), (.31, 1.4)), .015, .0075 * f, -.2), (V(sf, s, (.12, -2.4), (.26, -1.6), (.32, -.7)), .017, .0110 * f), (V(sf, s, (.05, .05), (.34, .0), (.60, .1)), .016, .0085 * f), (V(sf, s, (.93, 2.5), (.89, 1.7), (.81, .6)), .015, .0105 * f), (V(sf, s, (.94, -2.3), (.99, -1.6), (.95, -.6)), .014, .0110 * f)]
            if cut in ('gather', 'slim'): S += [(V(sf, s, (.95, -.1), (1.05, .8), (1.10, 1.6)), .014, .0100 * f, -.2), (V(sf, s, (1.07, 2.4), (1.15, 1.7), (1.20, 1.0)), .012, .0085 * f), (V(sf, s, (1.06, -2.3), (1.10, -1.6), (1.075, -.6)), .012, .0090 * f)]; S += [([V(sf, s, (1.315, a))[0], V(sf, s, (1.26, a + .08))[0], V(sf, s, (1.18, a + .14))[0]], .0085, .0050 * f) for a in np.linspace(0, 2 * PI, 12)[:-1] + .2 * s]
            if cut in ('loose', 'straight'): S += [(V(sf, s, (low - .02, a), (low - .22, a + .05), (low - w, a + .10 * g)), .015, d * f) for a, w, d, g in ((.35, .62, .0100, 1), (1.35, .50, .0110, -1), (2.5, .42, .0080, 1), (-.75, .55, .0100, -1), (-1.75, .62, .0110, 1), (-2.7, .40, .0080, 1))]
    P, v = folded(P, F, S, col=col, W=b.weights(P)); v0 = Surf(P, F, v[:, None]); P, F, _ = cloth.cut(P, F, np.ones((len(P), 1)), [((0, 0, ty(end or (min(1.34, low - .012) if cut in ('gather', 'slim') else low - .012))), (0, 0, -1)), ((0, 0, HY + .045), (0, 0, 1))]); v = v0.weights(P)[:, 0]; W = smooth_field(b.weights(P), edges(F), len(P), 10, .5); SHELL['legs'] = Surf(P, F, W)
    if cut in ('loose', 'straight'):                                    # an open hem: turned in, dark inside
        N = normals(P, F); C = np.full(len(F), PAL[col]); Pr, Fr, Cr, b_ = rim(P, F, C, .0050, lambda i: -N[i]); low_ = np.isin(np.arange(len(b_)), np.where(P[b_][:, 2] < HY - .2)[0]); r0 = len(P); inn = Pr[r0:].copy(); inn[low_] += (np.stack([np.sign(P[b_][:, 0]) * .078, np.zeros(len(b_)), P[b_][:, 2]], 1) - P[b_])[low_] * .10 + np.array([0, 0, .035]); m = len(Pr); d = {x: i for i, x in enumerate(b_)}; cnt = {}
        for f in tris4(F):
            for i in range(len(f)): a, c = f[i], f[(i + 1) % len(f)]; cnt.setdefault((min(a, c), max(a, c)), []).append((a, c))
        ex = [(r0 + d[q], r0 + d[p], m + d[p], m + d[q]) for l in cnt.values() if len(l) == 1 for p, q in l if low_[d[p]] and low_[d[q]]]; Pq = np.concatenate([Pr, inn]); Fq = np.concatenate([Fr, np.array(ex)]); Cq = np.concatenate([Cr, np.full(len(ex), PAL[col + ':50'])]); Wq = np.concatenate([W, W[b_], W[b_]]); add(name, Pq, Fq, Cq, Wq, N=calm_normals(Pq, Fq, 4, .55), L=np.concatenate([np.clip(1 - .75 * v, .25, 1), np.zeros(2 * len(b_))]), S=np.concatenate([np.zeros(len(P) + len(b_)), np.ones(len(b_))]))
    else: add(name, P, F, col, W, N=calm_normals(P, F, 4, .55), U=normals(P, F), L=np.clip(1 - .75 * v, .25, 1))
    return SHELL['legs']
def shins(name='shinwrap', t0=1.20, t1=1.87, turns=7, lift=.0046, n=14):
    f = D_['F'][np.isin(D_['tag'], [256, 257, 288])]; sh = Surf(smooth_field(D_['P'], edges(f), len(D_['P']), 14, .5), f, D_['W']); out = []
    for s in (1, -1): y0, y1 = ty(t0), ty(t1); P, F, C = wound(B2(s * .080, y0, -.004), B2(s * .004, -1, -.02), B2(0, 0, 1), 0, y0 - y1, turns, n, sh, lift=lift); f = F if normals(P, F)[len(P) // 2] @ (P[len(P) // 2] - P[len(P) // 2:len(P) // 2 + n].mean(0)) > 0 else F[:, ::-1]; out.append((P, f, C))
    P, F, C = join(*out); W = D_['body'].weights(P); W[:, 0] = 0; add(name, P, F, C, W, N=calm_normals(P, F, 3, .8), L=np.full(len(P), .8))
def foot_w(P): W = W0(len(P)); N_ = np.interp(-(P[:, 2] - ANK), [-.06, -.038, 0, .033], [0, .33, .83, 1]); return np.stack([N_], 1)[:, 0]
SHOE = dict(boot=dict(hw=(.006, .021, .033, .035, .036, .0435, .0405, .027, .006), ht=(.030, .062, .085, .097, .092, .072, .054, .043, .034, .020), lo=(.006, .001, 0, 0, .004, .012), long=.020), heavy=dict(hw=(.010, .027, .038, .039, .041, .0495, .0480, .036, .012), ht=(.034, .066, .088, .099, .095, .077, .062, .054, .046, .026), lo=(.003, 0, 0, 0, .001, .005), long=.022), slim=dict(hw=(.006, .020, .030, .032, .032, .0375, .0335, .020, .003), ht=(.028, .058, .080, .092, .086, .064, .046, .037, .031, .022), lo=(.006, .001, 0, 0, .004, .014), long=.034))
def shoes(name, col, kind='boot', top=1.82, band=.018, trim='trim', shaft=None, wide=1., long=1., sole='sole', folds=1, strap=None, cuffw=.0022):
    """Boots and shoes. top: how far up the leg they reach (t); shaft: radii of the shaft by t. A sole that stands out all round, a rounded toe, a bound edge at the top."""
    K = SHOE[kind]; q = D_['P'][np.unique(D_['F'][np.isin(D_['tag'], [288, 316, 317, 318, 319, 320, 321, 322])])]; q = q[q[:, 0] > 0]; heel, toe = q[:, 1].max(), q[:, 1].min(); mid = heel * .72 + toe * .28; heel, toe = mid + (heel - mid) * long, mid + (toe - mid) * long; shaft = shaft or [(1.62, .0395, .0420), (1.75, .0375, .0400), (1.88, .0365, .0420), (2.0, .0350, .0445), (2.11, .034, .044)]; sh = np.array(sorted(shaft)); yt0 = ty(top); out = []; Ls = []
    for s in (1, -1):
        zs = np.linspace(0, 1, 26); L = heel - toe; n = 36; x0 = np.interp(zs, [0, .3, .6, .85, 1], [.082, .083, .088, .095, .099]) * s; hw = np.interp(zs, [0, .03, .10, .28, .48, .68, .84, .94, 1], K['hw']) * wide; ht = np.interp(zs, [0, .03, .10, .28, .42, .56, .70, .84, .94, 1], K['ht']); lo = np.interp(zs, [0, .06, .2, .75, .9, 1], K['lo']); G = np.zeros((26, n, 3))
        for i, t in enumerate(zs):
            yv = heel + .008 - t * (L + K['long'])
            for j in range(n): a = j / n * 2 * PI - PI / 2; c, sn = np.cos(a), np.sin(a); e = .86 if sn < 0 else 1.; wx = np.sign(c) * abs(c) ** (.62 if sn < 0 else .92); wy = (sn * .5 + .5) ** (1.35 if sn < 0 else 1.); G[i, j] = np.array([x0[i] + wx * hw[i] * e, yv, -.0005 + lo[i] + wy * ht[i]])
        P, F = grid(G); f = [tuple(x) for x in F] + [tuple(range(n - 1, -1, -1)), tuple(range(25 * n, 26 * n))]; A_ = np.arange(40) / 40 * 2 * PI; ys = np.linspace(.040, yt0, 18 if top > 1.6 else 34); G2 = np.zeros((len(ys), 40, 3))
        for i, y in enumerate(ys):
            t = yt(y); rx, rz = np.interp(t, sh[:, 0], sh[:, 1]) * (wide * .5 + .5), np.interp(t, sh[:, 0], sh[:, 2]); zc = np.interp(t, [1.2, 1.5, 1.8, 2.1], [-.004, -.012, -.010, -.006])
            for j, a in enumerate(A_): G2[i, j] = B2(s * .081 + np.cos(a) * rx, y, zc + np.sin(a) * rz)
        P2, F2 = grid(G2); m = len(ys); f2 = [tuple(x) for x in F2] + [tuple(range(39, -1, -1)), tuple(range((m - 1) * 40, m * 40))]; P, F = welded([(P, f), (P2, f2)], .0098 if top > 1.6 else .0100, 4); sx = lambda x, y, z: B2(s * x, y, z)
        S = [([sx(.048, .078, .018), sx(.083, .086, .046), sx(.118, .078, .016)], .0085, .0045 * folds), ([sx(.050, .060, .040), sx(.088, .066, .064), sx(.124, .054, .040)], .008, .0040 * folds), ([sx(.122, .100, -.03), sx(.121, .075, -.006), sx(.125, .045, .02)], .008, .0032 * folds), ([sx(.042, .100, -.03), sx(.044, .072, -.005), sx(.046, .045, .02)], .008, .0032 * folds)]
        if top < 1.6: sf = Surf(P, F); S += [(V(sf, s, (1.80, 2.4), (1.76, 1.6), (1.80, .7)), .010, .0055 * folds), (V(sf, s, (1.68, .2), (1.72, 1.1), (1.66, 1.9)), .010, .0050 * folds), (V(sf, s, (1.78, -2.4), (1.73, -1.6), (1.78, -.6)), .010, .0055 * folds)]
        h, v = strokes(P, normals(P, F), S); P = P + normals(P, F) * h[:, None]; N = normals(P, F); z = P[:, 2]; so = (z < .0165) & (N[:, 2] < .55); P[so, :2] += N[so, :2] / np.maximum(np.linalg.norm(N[so, :2], axis=1, keepdims=True), .2) * .0042; P[z < .0045, 2] = .0008 + np.maximum(P[z < .0045, 2] - .0045, -.004) * .2; tp = P[:, 2].max(); cf = lambda q: q[:, 2] - (tp - band - .010 * np.clip((-q[:, 1] + .006) / .043, -1, 1) * (top > 1.6))
        P = snap(P, F, lambda q: q[:, 2] - .0165, .0060); P = snap(P, F, cf, .0060) if trim else P; N = normals(P, F); P = P + N * (cuffw * (cf(P) > -.0002) * bool(trim))[:, None]; fc = P[F].mean(1); C = np.where(fc[:, 2] < .0165, PAL[sole], PAL[col]); C = np.where(cf(fc) > 0, PAL[trim or col], C); out.append((P, F, C)); Ls.append(np.clip(1 - .7 * v, .3, 1))
    P, F, C = join(*out); W = W0(len(P)); N_ = foot_w(P); kn = np.interp(P[:, 2] - KNEE, [-.06, -.02, .02], [0, .15, .5])
    for s, sg in (('L', 1), ('R', -1)): k = P[:, 0] * sg > 0; W[k, J['s' + s]] = (1 - N_[k]) * (1 - kn[k]); W[k, J['l' + s]] = (1 - N_[k]) * kn[k]; W[k, J['t' + s]] = N_[k]
    add(name, P, F, C, W, N=calm_normals(P, F, 6, .7), U=normals(P, F), L=np.concatenate(Ls))
