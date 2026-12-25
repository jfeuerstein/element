"""Shirt, open coat, shoulder pieces, short sleeves and their bands. Everything on the trunk starts as a calmed copy of the body's own surface."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cloth import *
d = np.load(work('figure.npz')); tg = d['tag']; bd = body(); F0 = d['F'][np.isin(tg, [6, 258, 259, 260, 263, 256])]; used = np.unique(F0[F0 >= 0]); ren = np.full(len(d['P']), -1); ren[used] = np.arange(len(used)); F0 = np.where(F0 >= 0, ren[F0], -1); P0, W0 = d['P'][used], d['W'][used]
P1, F1, W1 = subdivided(P0, F0, W0); E1 = edges(F1); y1 = P1[:, 2]
def shell(gap, it):
    """The trunk in cloth: hollows are bridged, and it stands `gap` off the skin everywhere."""
    q = smooth_field(P1, E1, len(P1), it, .5, 1 - np.clip((1.44 - y1) / .05, 0, 1)); N = normals(q, F1); q = q + N * gap; q = bd.clear(q, gap * .8); return smooth_field(q, E1, len(q), 5, .4)
base_sh, base_co = shell(.0055, 40), shell(.0135, 70); Ssh, Sco = Surf(base_sh, F1, W1), Surf(base_co, F1, W1); print('shells', len(P1))
arm = {s: (JP['h' + s] - JP['a' + s]) / np.linalg.norm(JP['h' + s] - JP['a' + s]) for s in 'LR'}; mir = np.array([-1, 1, 1])
hole = lambda s, o=0.: (B2(s * (.150 + o), 1.385, 0), B2(s * .99, -.14, 0), lambda c: c[2] > 1.212 and c[0] * s > 0)
front = lambda c: c[1] < -.005
parts, Ps = [], []
def add(name, P, F, C, W, **k): save(name, P, F, C, waist(P, W), **k); parts.append(name)
# ---- shirt: only what the open coat shows
P, F, W = cut(base_sh, F1, W1, [hole(1, .02), hole(-1, .02), (B2(.158, 1.1, 0), B2(1, 0, 0)), (B2(-.158, 1.1, 0), B2(-1, 0, 0)), (B2(0, 1.352, .055), B2(0, 1, .52)), (B2(0, .93, 0), B2(0, -1, 0)), (B2(.020, 1.27, 0), B2(-1, .36, 0), lambda c: front(c) and c[0] > -.0001 and c[2] > 1.215 and c[0] < .06), (B2(-.020, 1.27, 0), B2(1, .36, 0), lambda c: front(c) and c[0] < .0001 and c[2] > 1.215 and c[0] > -.06)])
P, F, W = P, F, W; keep = (np.abs(P[:, 0]) < .075) & (P[:, 1] < 0) | (np.abs(P[:, 0]) > .085) & (P[:, 2] > 1.17); f2 = np.array([f for f in F if all(keep[i] for i in f if i >= 0)]); u = np.unique(f2[f2 >= 0]); r = np.full(len(P), -1); r[u] = np.arange(len(u)); F = np.where(f2 >= 0, r[f2], -1); P, W = P[u], W[u]
N = normals(P, F); S = [([B2(.060, 1.20, .09), B2(.028, 1.15, .1), B2(.004, 1.12, .1)], .012, .0045), ([B2(-.058, 1.16, .09), B2(-.030, 1.11, .1), B2(-.006, 1.09, .1)], .012, .0045), ([B2(.040, 1.045, .1), B2(.020, 1.075, .1), B2(-.002, 1.12, .1)], .010, .0040)]; h, v = strokes(P, N, S); P = P + N * (h - .0050 * sstep(.080, .100, np.abs(P[:, 0])))[:, None]
add('shirt', P, F, np.where(np.array([np.abs(P[list(f), 0]).mean() for f in tris4(F)]) > .082, PAL['coat'], PAL['under']), W, N=calm_normals(P, F, 6, .6), L=np.clip(1 - .8 * v, .2, 1) * .7)
# crossed collar of the shirt: the right side lies under the left
def on(surf, pts, out=.03):
    """Drops a line drawn on the front of the figure onto the cloth."""
    o = []
    for p in curve(pts, 50): q = np.array(p, float); h = surf.ray(q + np.array([0, -.3 if q[1] < 0 else .3, 0]), np.array([0, 1. if q[1] < 0 else -1., 0]), .6); o.append(q + np.array([0, (-.3 + h) if q[1] < 0 else (.3 - h), 0]) if h is not None else surf.near(q)[0])
    return np.array(o)
def band(name, path, surf, w, th, col, lift=0., n=60, L=.7): P, F, C = ribbon(path, surf, w, th, col, n, lift=lift); W = surf.weights(P); add(name, P, F, C, W, N=calm_normals(P, F, 2, .5), L=np.full(len(P), L))
back_neck = [B2(-.052, 1.392, -.030), B2(-.030, 1.402, -.066), B2(0, 1.404, -.078), B2(.030, 1.402, -.066), B2(.052, 1.392, -.030)]
band('collarR', on(Ssh, [B2(-.050, 1.375, .020), B2(-.036, 1.315, .06), B2(-.010, 1.235, .09), B2(.014, 1.130, .1), B2(.034, .975, .1)]), Ssh, .0105, .0030, 'sash', .0030)
band('collarL', on(Ssh, [B2(.050, 1.375, .020), B2(.036, 1.315, .06), B2(.010, 1.235, .09), B2(-.014, 1.130, .1), B2(-.034, .975, .1)]), Ssh, .0105, .0030, 'sash', .0066)
# ---- the coat above the sash
edge = lambda s: [B2(s * .064, 1.392, -.010), B2(s * .070, 1.345, .04), B2(s * .064, 1.26, .09), B2(s * .046, 1.14, .1), B2(s * .0255, 1.007, .1)]
def open_front(c):                                                       # how far a point lies inside the opening
    y = np.clip(c[2], .945, 1.392); x = np.interp(y, [.945, 1.0, 1.14, 1.26, 1.345, 1.392], [.014, .024, .046, .064, .070, .064]); return x
steps = [.93, 1.0, 1.07, 1.14, 1.20, 1.26, 1.30, 1.345, 1.392, 1.47]; pl = [hole(1), hole(-1), (B2(.158, 1.1, 0), B2(1, 0, 0)), (B2(-.158, 1.1, 0), B2(-1, 0, 0)), (B2(0, 1.398, -.045), B2(0, 1, -.10), lambda c: c[1] > -.012), (B2(0, .950, 0), B2(0, -1, 0))]
for a, b in zip(steps[:-1], steps[1:]):
    for s in (1, -1): xa, xb = open_front([0, 0, a]), open_front([0, 0, b]); n = np.array([-(b - a), 0, (xb - xa)]) * [s, 1, 1]; pl.append(((s * xa, 0, a), n, (lambda a, b, s: lambda c: front(c) and a <= c[2] < b and c[0] * s > 0 and abs(c[0]) < .10)(a, b, s)))
Pc, Fc, Wc = cut(base_co, F1, W1, [(B2(0, z, 0), B2(0, 1, 0), lambda c: False) for z in []] + pl)
N = normals(Pc, Fc); S = []
for s in (1, -1):
    S += [([B2(s * .128, 1.245, .055), B2(s * .100, 1.20, .1), B2(s * .066, 1.155, .11)], .017, .0100), ([B2(s * .130, 1.205, .05), B2(s * .108, 1.13, .09), B2(s * .078, 1.065, .1)], .016, .0085), ([B2(s * .062, .985, .1), B2(s * .074, 1.045, .1), B2(s * .094, 1.115, .09)], .013, .0085, -.2), ([B2(s * .106, .980, .06), B2(s * .112, 1.040, .055), B2(s * .122, 1.100, .04)], .012, .0070)]
    S += [([B2(s * .126, 1.25, -.06), B2(s * .090, 1.19, -.11), B2(s * .040, 1.15, -.11)], .018, .0100), ([B2(s * .120, 1.17, -.06), B2(s * .088, 1.105, -.1), B2(s * .050, 1.060, -.1)], .016, .0085), ([B2(s * .040, .985, -.1), B2(s * .046, 1.045, -.1), B2(s * .058, 1.10, -.11)], .012, .0080), ([B2(s * .088, .985, -.08), B2(s * .092, 1.035, -.08), B2(s * .100, 1.075, -.08)], .011, .0065)]
Eb = {}
for f in tris4(Fc):
    for i in range(len(f)): a, b = f[i], f[(i + 1) % len(f)]; Eb[(min(a, b), max(a, b))] = Eb.get((min(a, b), max(a, b)), 0) + 1
bv = np.zeros(len(Pc)); bv[[i for e, c in Eb.items() if c == 1 for i in e]] = 1; Ec = edges(Fc); soft = np.clip(1 - smooth_field(bv, Ec, len(Pc), 3, .7) * 2.2, 0, 1); h, v = strokes(Pc, N, S); soft *= sstep(1.012, 1.040, Pc[:, 2]); Pc = Pc + N * (h * soft)[:, None]; Pc = smooth_field(Pc, Ec, len(Pc), 2, .4, np.maximum(bv, 0))
v = v * soft; np.savez(work('shell.npz'), P=base_co, F=F1, W=waist(base_co, W1)); Pr, Fr, Cr, bvs = rim(Pc, Fc, np.full(len(Fc), PAL['coat']), .008, lambda i: -N[i]); Wr = np.concatenate([Wc, Wc[bvs]]); add('coat', Pr, Fr, Cr, Wr, N=calm_normals(Pr, Fr, 5, .6), L=np.concatenate([np.clip(1 - .8 * v, .2, 1), np.ones(len(bvs))])); Scc = Surf(Pr, Fr, Wr)
for s, k in ((1, 'L'), (-1, 'R')): band('front' + k, on(Sco, edge(s)), Sco, .0095, .0040, 'trim', .0010, 70, .9)
# ---- sleeves and the pieces over the shoulders: tubes round the upper arm
limb = body([260, 263, 262, 259])
for s, k in ((1, 'L'), (-1, 'R')):
    ax = arm[k]; o = JP['a' + k]; up = np.array([0, -1., 0])
    def r0(c, d): h = limb.ray(c, d, .12); return h if h is not None else .05
    rows = np.concatenate([np.linspace(-.035, .128, 24), [.1290, .1300, .1312, .146, .1475]]); n = 44; raw, A = tube(o, ax, up, rows, n, lambda i, a, c, dd: r0(c, dd)); G = raw.copy()
    top = np.array([np.cross(ax, up)]); u = np.cross(ax, up); u /= np.linalg.norm(u); outw = 1 if u[2] > 0 else -1
    for i, t in enumerate(rows):
        c = o + ax * t; rr = np.linalg.norm(raw[i] - c, axis=1); lim = np.interp(t, [-.035, .0, .05, .15], [.060, .056, .050, .046]); rr = np.minimum(rr, lim); rr = np.convolve(np.concatenate([rr[-3:], rr, rr[:3]]), np.ones(7) / 7, 'valid'); ease = np.interp(t, [-.035, .0, .06, .128, .15], [.004, .008, .012, .019, .021]); dirs = (raw[i] - c) / np.linalg.norm(raw[i] - c, axis=1, keepdims=True); tr = .0032 if t > .1305 else .0015 if t > .1285 else 0
        G[i] = c + dirs * (rr + ease + tr)[:, None]
    P, F = grid(G); flip = (normals(P, F)[n * 12] @ (P[n * 12] - (o + ax * rows[12]))) < 0; F = F[:, ::-1] if flip else F; rf = np.repeat(np.arange(len(rows) - 1), n); C = np.where((rf >= 24) & (rf < 26), PAL['line'], np.where(rf >= 26, PAL['trim'], PAL['under'])); N = normals(P, F); pt = lambda t, a, r=.075: o + ax * t + (np.cross(ax, up) / np.linalg.norm(np.cross(ax, up)) * np.cos(a) * outw + np.array([0, -1., 0]) * np.sin(a)) * r
    S = [([pt(.040, 2.6), pt(.070, 1.9), pt(.095, 1.1)], .012, .0065), ([pt(.075, 2.9), pt(.100, 2.2), pt(.118, 1.6)], .010, .0055), ([pt(.045, -2.5), pt(.075, -1.8), pt(.10, -1.0)], .012, .0065), ([pt(.120, .5), pt(.085, .7), pt(.055, 1.0)], .010, .0050), ([pt(.120, -.4), pt(.090, -.6), pt(.060, -.9)], .010, .0050)]
    h, v = strokes(P, N, S); hold = np.repeat(np.interp(rows, [.10, .128], [1, .25]), n); P = P + N * (h * hold)[:, None]
    # turned in at the hem: a dark lining
    G2 = P.reshape(len(rows), n, 3); inn = [G2[-1] - (G2[-1] - (o + ax * rows[-1])) * .045 + ax * -.0005, *(G2[-1 - q] - (G2[-1 - q] - (o + ax * rows[-1 - q])) * .10 for q in (3, 6, 9))]; Pi, Fi = grid(np.stack([G2[-1], *inn])); Fi = Fi[:, ::-1] if flip else Fi; Ci = np.where(np.repeat(np.arange(4), n) < 1, PAL['trim'], PAL['lining' if False else 'under']); P, F, C = join((P, F, C), (Pi, Fi, Ci)); sh = np.zeros(len(P)); sh[len(rows) * n + 2 * n:] = 1
    ra = np.concatenate([np.repeat(rows, n), np.repeat([rows[-1], rows[-1], rows[-4], rows[-7], rows[-10]], n)]); W = np.zeros((len(P), 30)); ca = np.interp(ra, [-.035, .0, .035, .06], [.75, .42, .10, 0]); W[:, J['chest']] = ca; W[:, J['a' + k]] = 1 - ca
    add('sleeve' + k, P, F, C, W, N=calm_normals(P, F, 4, .55), S=sh, L=np.concatenate([np.clip(1 - .8 * v, .2, 1), np.ones(len(P) - len(v))]))
    # shoulder piece: a stiff leaf that lies on the shoulder and lifts off the arm towards its edge
    m = 34; T = np.concatenate([np.linspace(-.050, .058, 16), [.0592, .0604, .0616, .0745, .0758]]); an = np.linspace(-1.92, 1.92, m); G = np.zeros((len(T), m, 3)); U = np.cross(ax, up); U /= np.linalg.norm(U); U *= outw; V = np.array([0, -1., 0])
    for i, t in enumerate(T):
        for j, a in enumerate(an):
            wd = np.interp(t, [-.050, -.02, .02, .076], [.55, .82, .97, 1.0]); aa = a * wd; dd = U * np.cos(aa) + V * np.sin(aa); tt = t - .020 * (abs(a) / 1.92) ** 2.2 * np.interp(t, [-.05, .076], [0, 1]); c = o + ax * tt; h = Sco.ray(c + dd * .001, dd, .12); h = min(h if h is not None else .06, np.interp(t, [-.05, 0, .076], [.12, .064, .056])); lift = np.interp(t, [-.05, -.01, .03, .076], [.0050, .0140, .0270, .0430]) * (1 - .35 * (abs(a) / 1.92) ** 2); tr = .0030 if t > .061 else .0012 if t > .0588 else 0; G[i, j] = c + dd * (h + lift + tr)
    for _ in range(6):
        Q = G.copy(); Q[1:-6, 1:-1] = (G[:-7, 1:-1] + G[2:-5, 1:-1] + G[1:-6, :-2] + G[1:-6, 2:]) / 4; G = G * .4 + Q * .6
    P, F = grid(G, False); N = normals(P, F); flip = (N[m * 8 + m // 2] @ U) < 0; F = F[:, ::-1] if flip else F; N = normals(P, F); rf = np.repeat(np.arange(len(T) - 1), m - 1); cf = np.tile(np.arange(m - 1), len(T) - 1); C = np.where((rf >= 16) & (rf < 18), PAL['line'], np.where(rf >= 18, PAL['trim'], PAL['coat'])); C = np.where(((cf == 0) | (cf == m - 2)) & (rf >= 2), PAL['trim'], C)
    nP = len(P); Pr, Fr, Cr, bvs = rim(P, F, C, .0065, lambda i: -N[i]); In = P - N * .0065; F_in = F[:, ::-1] + 0; vv = len(Pr); Pr = np.concatenate([Pr, In]); Fr = np.concatenate([Fr, np.where(F_in >= 0, F_in + vv, -1)]); Cr = np.concatenate([Cr, np.full(len(F_in), PAL['lining'])]); ta = np.repeat(T, m); ta = np.concatenate([ta, ta[bvs], ta]); W = np.zeros((len(Pr), 30)); ca = np.interp(ta, [-.05, -.02, .02, .076], [1, .74, .36, .20]); W[:, J['chest']] = ca; W[:, J['a' + k]] = 1 - ca; sh = np.zeros(len(Pr)); sh[vv:] = 1
    add('cap' + k, Pr, Fr, Cr, W, N=calm_normals(Pr, Fr, 3, .5), S=sh)
open(work('torso.txt'), 'w').write(' '.join(parts))
