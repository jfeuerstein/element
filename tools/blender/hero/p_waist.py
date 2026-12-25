"""The sash with its cord and hanging ends, and the skirt of the coat: two halves in front, one piece behind, split over the hips."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cloth import *
rng = np.random.default_rng(5); bd = body(); d = np.load(work('figure.npz')); TOP = .948                                 # where the game counts hanging cloth from
f0 = d['F'][np.isin(d['tag'], [258, 259])]; q0 = smooth_field(d['P'], edges(f0), len(d['P']), 40, .5); trunk = Surf(q0, f0, d['W'])
def round_trunk(y, a, gap):
    dd = B2(np.cos(a), 0, np.sin(a)); h = trunk.ray(B2(0, y, -.004), dd, .3); return (h or .1) + gap
# ---- sash: wound twice, creased where it is pulled tight
ys = np.concatenate([[.9355, .936], np.linspace(.940, 1.014, 17), [1.018, 1.0185]]); n = 72; A = np.arange(n) / n * 2 * np.pi; G = np.zeros((len(ys), n, 3)); co = np.load(work('coat.npz')); Sct = Surf(co['P'], co['F'])
for j, a in enumerate(A):
    r = np.mean([[round_trunk(np.clip(y, .94, 1.01) + e, a, .0265) for y in ys] for e in (-.012, 0, .012)], 0); r = np.maximum(r * .45 + r.mean() * .55, r - .0045); over = max((Sct.ray(B2(0, y, -.004) + B2(np.cos(a), 0, np.sin(a)) * .3, -B2(np.cos(a), 0, np.sin(a)), .3) or .3) * -1 + .3 for y in (.955, .975, .995, 1.010)) + .0065; r = np.maximum(r, over)   # it is wound round the coat, not through it
    for i, y in enumerate(ys): bul = .0045 * np.sqrt(np.clip(1 - ((y - .977) / .0425) ** 2, 0, 1)); inn = -.010 if i in (0, len(ys) - 1) else 0; G[i, j] = B2(0, y + .006 * np.sin(a) * -1 + .003 * np.sin(a * 2 + .5), -.004) + B2(np.cos(a), 0, np.sin(a)) * (r[i] + bul + inn)
G = np.apply_along_axis(lambda v: np.convolve(np.concatenate([v[-4:], v, v[:4]]), np.ones(9) / 9, 'valid'), 1, G)
P, F = grid(G); F = F if (normals(P, F) * (P - B2(0, .977, -.004)) * [1, 1, 0]).sum(1).mean() > 0 else F[:, ::-1]; N = normals(P, F); at = lambda a, y, r=.13: B2(np.cos(a) * r, y, np.sin(a) * r * .9)
S = [([at(a, y0), at(a + w * .5, (y0 + y1) / 2 + .002), at(a + w, y1)], .0075, h) for a, w, y0, y1, h in ((.2, 1.5, .962, .984, .0048), (1.75, 1.3, .992, .966, .0050), (2.7, 1.5, .960, .986, .0046), (4.0, 1.4, .990, .968, .0048), (5.1, 1.5, .964, .990, .0046), (1.1, .9, 1.002, .992, .0038), (3.4, .9, .952, .958, .0036), (.0, .9, 1.001, .996, .0036), (4.6, .8, 1.003, .999, .0036))]
h, v = strokes(P, N, S); P += N * h[:, None]; C = np.full(len(F), PAL['sash']); W = trunk.weights(P); ch = np.interp(P[:, 2] - JP['hips'][2], [.05, .15], [.20, .88]); W[:] = 0; W[:, J['chest']] = ch; W[:, J['hips']] = 1 - ch
save('sash', P, F, C, W, N=calm_normals(P, F, 2, .4), L=np.clip(1 - .8 * v, .2, 1), S=ink(v)); Ssa = Surf(P, F, W)
# ---- cord, knot and the two yellow ends
K = [];  cy = .953
def rope(pts, r, n=80, m=10, closed=False, twist=0, flat=1.0):
    c = curve(pts, n) if not closed else np.array(pts); T = np.gradient(c, axis=0) if not closed else np.roll(c, -1, 0) - np.roll(c, 1, 0); T /= np.linalg.norm(T, axis=1, keepdims=True); up = np.array([0, 0, 1.]); S_ = np.cross(T, up); S_ /= np.maximum(np.linalg.norm(S_, axis=1, keepdims=True), 1e-6); V = np.cross(S_, T); r = np.broadcast_to(r, (len(c),)); a = np.arange(m) / m * 2 * np.pi; G = np.zeros((len(c), m, 3))
    for i in range(len(c)): G[i] = c[i] + (S_[i][None] * np.cos(a)[:, None] * flat + V[i][None] * np.sin(a)[:, None]) * r[i]
    if closed: G = np.concatenate([G, G[:1]])
    return grid(G)
ring = np.array([Ssa.ray(B2(0, cy + .004 * np.sin(a) * -1, -.004), B2(np.cos(a), 0, np.sin(a)), .3) * B2(np.cos(a), 0, np.sin(a)) + B2(0, cy - .004 * np.sin(a), -.004) for a in np.arange(64) / 64 * 2 * np.pi]); ring += (ring - B2(0, cy, -.004)) * [.022, .022, 0]
P1, F1 = rope(ring, .0052, m=8, closed=True)
kp = Ssa.ray(B2(0, cy, -.004), B2(np.cos(1.36), 0, np.sin(1.36)), .3) * B2(np.cos(1.36), 0, np.sin(1.36)) + B2(0, cy, -.004)
def blob(c, r, seg=20, rings=12, rot=0.):
    G = np.zeros((rings, seg, 3))
    for i in range(rings):
        p = np.pi * (i + .02) / (rings - .96)
        for j in range(seg): a = j / seg * 2 * np.pi; q = np.array([np.sin(p) * np.cos(a) * r[0], np.cos(p) * r[1], np.sin(p) * np.sin(a) * r[2]]); q = np.array([q[0] * np.cos(rot) - q[1] * np.sin(rot), q[0] * np.sin(rot) + q[1] * np.cos(rot), q[2]]); G[i, j] = c + B2(*q)
    P, F = grid(G); return P, (F if (normals(P, F) * (P - c)).sum(1).mean() > 0 else F[:, ::-1])
def out(P, F, c): return F if (normals(P, F) * (P - c)).sum(1).mean() > 0 else F[:, ::-1]
P2, F2 = blob(kp + B2(0, .001, .008), (.0145, .0155, .0125), rot=.3); F1 = out(P1, F1, B2(0, cy, -.004)) if True else F1
rr = P1 - np.repeat(np.concatenate([ring, ring[:1]]), 8, 0); F1 = F1 if (normals(P1, F1) * rr).sum(1).mean() > 0 else F1[:, ::-1]
P, F, C = join((P1, F1, PAL['trim']), (P2, F2, PAL['trim'])); W = np.zeros((len(P), 30)); W[:, J['hips']] = .60; W[:, J['chest']] = .40; save('cord', P, F, C, W, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .7))
def tail(x1, y1, w0, w1, sw, z1, lift):
    """One hanging end: a folded strip that widens downwards, with a slanting cut."""
    n = 20; m = 7; G = np.zeros((n, m, 3)); c = curve([kp + B2(0, -.004, .012 + lift), kp + B2(x1 * .30, -.045, .030 + lift), kp + B2(x1 * .72, (y1 - cy) * .55, .032 + z1 * .5 + lift), B2(kp[0] + x1, y1, -kp[1] + .026 + z1 + lift)], n)
    for i in range(n):
        t = i / (n - 1); w = np.interp(t, [0, .12, .4, 1], [w0 * .55, w0, (w0 + w1) * .55, w1]); 
        for j in range(m): u = j / (m - 1) * 2 - 1; G[i, j] = c[i] + B2(u * w, -(u * .5 + .5) * .020 * t ** 6 * sw, .0050 * np.cos(u * 4.2 + t * 3) * (1 - t * .5) + .004 * u * sw)
    P, F = grid(G, False); N = normals(P, F); F = F if (N @ B2(0, 0, 1)).mean() > 0 else F[:, ::-1]; N = normals(P, F); Pb = P - N * .0042; k = len(P); FF = [list(f) for f in F] + [[x + k for x in f[::-1]] for f in F]; ed = {}
    for f in F:
        for i in range(4): a, b = f[i], f[(i + 1) % 4]; ed[(a, b)] = 1
    for (a, b) in list(ed):
        if (b, a) not in ed: FF.append([b, a, a + k, b + k])
    return np.concatenate([P, Pb]), np.array(FF), np.tile(np.repeat(np.array(c)[:, 0], m), 2)
T1, T2 = tail(-.030, .700, .013, .020, 1, .040, 0), tail(.040, .640, .013, .021, -1, .036, .007); P, F, C = join((*T1[:2], PAL['trim']), (*T2[:2], PAL['trim'])); L_ = np.clip((TOP + .02 - P[:, 2]) / .30, 0, 1); W = np.zeros((len(P), 30)); W[:, J['hips']] = .4; W[:, J['lL']] = .6 * .53; W[:, J['lR']] = .6 * .47; G4 = np.stack([70 + np.round(30 * np.concatenate([T1[2], T2[2]]), 2), TOP - P[:, 2], np.full(len(P), .04), np.full(len(P), .452)], 1); save('ends', P, F, C, W, G=G4, N=calm_normals(P, F, 2, .5), L=np.full(len(P), .8))
# ---- skirt: it hangs clear of the trousers
tr = np.load(work('trousers.npz')); Str = Surf(tr['P'], tr['F'])
def legs(y, a): dd = B2(np.cos(a), 0, np.sin(a)); o = B2(0, y, -.002); h = Str.ray(o + dd * .4, -dd, .4); return .4 - h if h is not None else 0.
tw = .0135                                                              # width of the sewn edge
def panel(a0, a1, hem, front, flutes, name, a1h=None):
    """One piece of the skirt from angle a0 to a1. The cloth is gathered under the sash and opens into flutes: round ridges, sharp hollows, each starting at its own height."""
    na = int(abs(a1 - a0) / .056); u = np.linspace(0, 1, na); ew = tw / (.175 * abs(a1 - a0)); eg = np.array([0, .004 / tw * ew, ew - .0016 / tw * ew, ew]); u = np.concatenate([eg, np.linspace(ew * 1.6, 1 - ew * 1.6, na), 1 - eg[::-1]]); AA = a0 + (a1 - a0) * u; a1h = a1 if a1h is None else a1h; AN = []
    t = np.concatenate([np.linspace(0, 1, 25)]); nr = len(t) + 4; G = np.zeros((nr, len(AA), 3)); hl = np.zeros((nr, len(AA))); ANG = hl.copy()
    for j, _ in enumerate(AA):
        L = TOP + .010 - hem(u[j]); td = np.concatenate([t * (1 - (tw * 1.7) / L), 1 - np.array([tw, tw - .0016, .004, 0]) / L])
        for i, s in enumerate(td):
            y = TOP + .010 - s * L; dn = s * L; a = a0 + (a1 + (a1h - a1) * np.clip(s, 0, 1) ** .75 - a0) * u[j]; ANG[i, j] = a; e = np.interp(dn, [0, .04, .10, .20, .33, .48], [0, .12, .36, .62, .83, 1]); rx = .1140 + e * .074; rz = .0985 + e * .076; r = 1 / np.sqrt((np.cos(a) / rx) ** 2 + (np.sin(a) / rz) ** 2); fl = 0.; hv = 0.
            for c, w, g, st in flutes:
                q = (a - c) / w
                if abs(q) < 1.6: k = sstep(st, st + .24, dn) if st > 0 else sstep(-.02, .26, dn) * .75 + .25; ridge = np.exp(-(q / .52) ** 2); val = np.exp(-((abs(q) - 1) / .30) ** 2); fl += g * k * (ridge - .55 * val); hv = max(hv, val * k)
            if front: fl -= .011 * (1 - sstep(0, .13, u[j]))                # its side edge goes under the piece behind
            edge_t = (u[j] < ew * .99 or u[j] > 1 - ew * .99 or dn > L - tw * .99); under = (.0045 if name == 'skirtL' else 0) if front else -.0065; fl = max(fl, legs(y, a) + (.014 if front else .0155) * np.interp(dn, [.06, .20], [.45, 1]) - r) if y < .93 else fl
            G[i, j] = B2(np.cos(a) * (r + fl + under), y, -.002 + np.sin(a) * (r + fl + under)) + B2(np.cos(a), 0, np.sin(a)) * (.0026 if edge_t else 0); hl[i, j] = hv
    P, F = grid(G, False); N = normals(P, F); outd = P - np.array([0, .002, 0]) * 1; outd[:, 2] = 0; F = F if (N * outd).sum(1).mean() > 0 else F[:, ::-1]; nc = len(AA); rf = np.repeat(np.arange(nr - 1), nc - 1); cf = np.tile(np.arange(nc - 1), nr - 1); C = np.full(len(F), PAL['coat'])
    e_ = (cf <= 1) | (cf >= nc - 3) | (rf >= nr - 3); ln = ((cf == 2) | (cf == nc - 4) | (rf == nr - 4)) & ~e_; C[e_] = PAL['trim']; C[ln] = PAL['line']; C[(rf < nr - 4) & ((cf <= 2) | (not front))] = PAL['coat']; N = normals(P, F); k = len(P); hl = hl.ravel()
    # (only the open front and the hem are edged: where the pieces overlap at the side, a trim would flicker through)
    # the lining: the same sheet, a little inside, and the edge between the two
    Pi = P - N * .0050; Pi[:, 2] += 0; FF = [list(f) for f in F] + [[x + k for x in f[::-1]] for f in F]; CC = list(C) + [PAL['lining']] * len(F); ed = {}
    for f, c in zip(F, C):
        for i in range(4): ed[(f[i], f[(i + 1) % 4])] = c
    for (a, b), c in list(ed.items()):
        if (b, a) not in ed: FF.append([b, a, a + k, b + k]); CC.append(PAL['trim'] if c != PAL['coat'] else PAL['coat'])
    PP = np.concatenate([P, Pi]); FF = np.array(FF); ang = ANG.ravel(); y = P[:, 2]; hipw = np.interp(y, [.5, .6, .7, .8, .9, .95], [.05, .17, .22, .44, .87, 1]); hipw = np.minimum(hipw, .6); lft = sstep(-.11, .11, P[:, 0]); lft = lft if not front else np.maximum(lft, .53) if name == 'skirtL' else np.minimum(lft, .47); W = np.zeros((k, 30)); W[:, J['hips']] = hipw; W[:, J['lL']] = (1 - hipw) * lft; W[:, J['lR']] = (1 - hipw) * (1 - lft); W = np.concatenate([W, W])
    x = ang + .55 + (50 if front else 0); z = np.full(k, .04 if front else -.04); Ln = np.full(k, round(TOP - min(hem(q) for q in u), 3)); G4 = np.stack([x, TOP - y, z, Ln], 1); Gi = G4.copy(); Gi[:, 0] -= 50; Gi[:, 1] = TOP - Pi[:, 2]
    sh = np.concatenate([ink(hl, .34, .72), np.ones(k)]); NN = np.concatenate([calm_normals(P, F, 5, .5), -N]); save(name, PP, FF, CC, W, G=np.concatenate([G4, Gi]), N=NN, U=np.concatenate([N, -N]), L=np.concatenate([np.clip(1 - .8 * hl, .2, 1), np.full(k, .0)]), S=sh)
hf = lambda u: .518 - .062 * u ** 2.2 + .005 * np.sin(u * 9); hb = lambda u: .515 + .010 * np.cos((u - .5) * np.pi) - .012 + .006 * np.sin(u * 14 + 1)
fL = [(.06, .27, .019, .04), (.72, .25, .015, .14), (1.12, .12, .006, .22)]
panel(-.38, 1.60, hf, True, fL, 'skirtL', 1.24)
fR = [(np.pi - .02, .28, .018, .08), (np.pi - .66, .24, .016, .0), (np.pi - 1.08, .13, .006, .20)]
panel(np.pi + .38, np.pi - 1.52, hf, True, fR, 'skirtR', np.pi - 1.24)
fB = [(np.pi + .30, .27, .015, .10), (np.pi + 1.02, .30, .021, .0), (np.pi + 1.72, .22, .012, .18), (np.pi + 2.44, .30, .019, .04), (np.pi + 3.02, .20, .010, .16)]
panel(np.pi - .30, 2 * np.pi + .30, hb, False, fB, 'skirtB')
