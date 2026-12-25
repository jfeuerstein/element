"""Scarf, wound cloth on the forearms, the map tube with its strap, and the skin that shows."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cloth import *
sys.argv = sys.argv[:1] + ['--']; d = np.load(work('figure.npz')); bd = body(); co = np.load(work('shell.npz')); Sco = Surf(co['P'], co['F'], co['W'])
# ---- scarf: two loose turns, the upper one tipped forward, merged into one mass of cloth and creased along its run
def turn(R, h, tilt, r, ph, dz, n=76, grooves=3):
    """One turn of the cloth. Three deep creases run round it and wander once about its section, so each comes up from below, crosses the front and goes under again."""
    m = grooves * 6; per = 2 * np.pi / grooves; bs = np.array([per * g + o * per for g in range(grooves) for o in (-.085, 0, .085, .28, .50, .72)]); G = np.zeros((n, m, 3)); sh = np.zeros((n, m))
    for i in range(n):
        a = i / n * 2 * np.pi; c = np.array([np.cos(a) * R[0], h + tilt * np.sin(a) + .004 * np.sin(a * 2 + ph), np.sin(a) * R[1] + dz]); o = np.array([np.cos(a), 0, np.sin(a)]); rr = r * (1 + .10 * np.sin(a * 3 + ph) + .26 * np.sin(a))
        for j in range(m):
            b = bs[j] + per * i / n + ph; g, k = divmod(j, 6); dp = np.clip(.62 + .5 * np.sin(a * 2 + g * 2.1 + ph), 0, 1); q = 1 - .30 * dp if k == 1 else 1 + .05 * dp if k in (0, 2) else 1 + (.07 if k == 4 else .05)
            G[i, j] = B2(*(c + o * np.cos(b) * rr * q + np.array([0, 1, 0]) * np.sin(b) * rr * q * .92 - o * .35 * np.sin(b) * rr * q)); sh[i, j] = dp if k == 1 else 0
    idx = np.arange(n * m).reshape(n, m); nx = np.concatenate([idx[1:], np.roll(idx[:1], -6, 1)]); F = np.stack([idx, np.roll(idx, -1, 1), np.roll(nx, -1, 1), nx], -1).reshape(-1, 4); P = G.reshape(-1, 3); cc = np.repeat(G.mean(1), m, 0); F = F if (normals(P, F) * (P - cc)).sum(1).mean() > 0 else F[:, ::-1]; return P, F, sh.ravel()
t1, t2 = turn((.082, .079), 1.368, -.026, .0275, .5, -.012), turn((.066, .066), 1.408, -.024, .0235, 2.3, -.008); P, F, _ = join((*t1[:2], 0), (*t2[:2], 0)); v = np.concatenate([t1[2], t2[2]])
W = np.zeros((len(P), 30)); t = sstep(1.375, 1.455, P[:, 2]) * .62; W[:, J['head']] = t; W[:, J['chest']] = 1 - t; save('scarf', P, F, np.full(len(F), PAL['scarf']), W, N=calm_normals(P, F, 1, .4), U=normals(P, F), L=np.clip(1 - .8 * v, .2, 1), S=np.clip(v * 1.1, 0, 1))
# ---- its two ends down the back: strips folded once along their length, with two pale bands
def end(x0, x1, y1, w0, w1, z0, z1, cut_, ph):
    n = 34; m = 9; c = curve([B2(x0, 1.372, -.092), B2(x0 * .9 + x1 * .1, 1.318, z0 - .020), B2((x0 + x1) / 2, 1.18, (z0 + z1) / 2 - .012), B2(x1, y1, z1)], n); G = np.zeros((n, m, 3)); T = np.linspace(0, 1, n)
    for b0 in (.720, .775, .840, .895): T[np.abs(T - b0).argmin()] = b0
    c = np.stack([np.interp(T, np.linspace(0, 1, n), c[:, k]) for k in range(3)], 1)
    for i, t in enumerate(T):
        w = np.interp(t, [0, .10, .5, 1], [w0 * .5, w0, (w0 + w1) / 2, w1])
        for j in range(m): u = j / (m - 1) * 2 - 1; G[i, j] = c[i] + B2(u * w, -(u * .5 + .5) * .030 * t ** 8 * cut_, -.0075 * np.cos(u * 3.6 + ph + t * 2.2) - .0035 * np.sin(t * 9 + ph) * t)
    P, F = grid(G, False); N = normals(P, F); F = F if (N @ B2(0, 0, -1)).mean() > 0 else F[:, ::-1]; N = normals(P, F); k = len(P); rf = np.repeat(np.arange(n - 1), m - 1); tm = (T[:-1] + T[1:])[rf] / 2; C = np.where((tm > .720) & (tm < .775) | (tm > .840) & (tm < .895), PAL['stripe'], PAL['scarf']); FF = [list(f) for f in F] + [[x + k for x in f[::-1]] for f in F]; CC = list(C) + list(C); ed = {}
    for f, cc in zip(F, C):
        for i in range(4): ed[(f[i], f[(i + 1) % 4])] = cc
    for (a, b), cc in list(ed.items()):
        if (b, a) not in ed: FF.append([b, a, a + k, b + k]); CC.append(cc)
    P = np.concatenate([P, P - N * .0048]); y = P[:, 2]; W = np.zeros((len(P), 30)); a_ = np.interp(y, [1.27, 1.345], [1, 0]); b_ = np.interp(y, [1.06, 1.20], [1, 0]); W[:, J['chest']] = 1 - a_; W[:, J['wA']] = a_ * (1 - b_); W[:, J['wB']] = a_ * b_; return P, np.array(FF), np.array(CC), W
e1, e2 = end(.016, .030, .925, .021, .030, -.125, -.150, 1, .3), end(-.018, -.040, 1.000, .020, .028, -.119, -.140, -1, 1.7); P, F, C = join(e1[:3], e2[:3]); save('scarfends', P, F, C, np.concatenate([e1[3], e2[3]]), N=calm_normals(P, F, 3, .5))
# ---- forearms
from p_wound import wound
fl = d['F'][np.isin(d['tag'], [262, 273, 263])]; fore = Surf(d['P'], fl, d['W']); out = []
for s, k in ((1, 'L'), (-1, 'R')):
    ax = (JP['h' + k] - JP['f' + k]) / np.linalg.norm(JP['h' + k] - JP['f' + k]); P, F, C = wound(JP['f' + k], ax, np.array([0, -1., 0]), .070, .232, 6, 22, fore, lift=.0036); i = len(P) // 2; c = JP['f' + k] + ax * ((P[i] - JP['f' + k]) @ ax); F = F if normals(P, F)[i] @ (P[i] - c) > 0 else F[:, ::-1]; out.append((P, F, C))
P, F, C = join(*out); save('armwrap', P, F, C, bd.weights(P), N=calm_normals(P, F, 3, .8), L=np.full(len(P), .7))
# ---- the tube across the back, brass at both ends, held by a strap
a, b = B2(.128, 1.415, -.158), B2(-.140, 1.070, -.150); ax = b - a; Ln = np.linalg.norm(ax); ax /= Ln; R = .0345
prof = [(-.022, .004, 'brass'), (-.0215, .014, 'brass'), (-.018, .026, 'brass'), (-.010, .0355, 'brass'), (.0, .0392, 'brass'), (.026, .0392, 'brass'), (.0285, .0378, 'brass'), (.0290, .0350, 'line'), (.0305, .0347, 'tube'), (.1500, .0352, 'tube'), (.1510, .0353, 'line'), (.1530, .0370, 'strap'), (.1560, .0382, 'strap'), (.1840, .0382, 'strap'), (.1870, .0370, 'strap'), (.1890, .0353, 'line'), (.1900, .0352, 'tube')]; q = [(Ln - s, r, None) for s, r, _ in prof[:9]][::-1]; rows = prof + [(q[0][0], q[0][1], 'tube')] + [(s, r, c) for (s, r, _), c in zip(q[1:], ['line'] + ['brass'] * 7)]
cols = [c for _, _, c in prof] + ['line'] + ['brass'] * 7; G, _ = tube(a, ax, np.array([0, 1., 0]), [r[0] for r in rows], 32, lambda i, *_: rows[i][1]); P, F = grid(G); c = a + ax * Ln / 2; k = 32 * 9; F = F if normals(P, F)[k] @ (P[k] - (a + ax * rows[9][0])) > 0 else F[:, ::-1]; C = np.repeat([PAL[x] for x in cols[:len(rows) - 1]], 32); W = np.zeros((len(P), 30)); W[:, J['chest']] = 1; save('tube', P, F, C, W, N=normals(P, F))
strap = [B2(.024, 1.281, -.115), B2(.066, 1.335, -.112), B2(.098, 1.385, -.050), B2(.100, 1.385, .015), B2(.070, 1.300, .10), B2(.010, 1.175, .11), B2(-.050, 1.080, .10), B2(-.098, 1.030, .05), B2(-.112, 1.030, -.03), B2(-.108, 1.075, -.095), B2(-.078, 1.150, -.112), B2(-.030, 1.212, -.115), B2(.024, 1.281, -.115)]      # all the way round: it lies on the back under the tube, which its band holds
P, F, C = ribbon(strap, Sco, .0118, .0050, 'strap', 104, lift=.0095, smooth=10); W = Sco.weights(P); q = W[:, J['aL']] + W[:, J['aR']]; W[:, [J['aL'], J['aR']]] *= .3; W[:, J['chest']] += q * .7; save('strap', P, F, C, W, N=calm_normals(P, F, 2, .5), L=np.full(len(P), .8))
# ---- skin: head and neck, and the arms between sleeve and wrap, wrap and fingertips. What cloth hides is left out.
tg = d['tag']; F = d['F']; P = d['P']; cen = np.array([P[list(f)].mean(0) for f in tris4(F)]); keep = (d['head'][F[:, 0]] > 0) | np.isin(tg, [27, 28, 29, 44, 45, 46, 47, 48])
keep |= np.isin(tg, [6]) | (np.isin(tg, [259]) & (cen[:, 2] > 1.27) & (np.abs(cen[:, 0]) < .075) & (cen[:, 1] < .0))
for s, k in ((1, 'L'), (-1, 'R')): e = (cen - JP['a' + k]) @ ((JP['h' + k] - JP['a' + k]) / np.linalg.norm(JP['h' + k] - JP['a' + k])); keep |= (cen[:, 0] * s > .15) & (e > .085) & ~((e > .352) & (e < .478)) & (np.isin(tg, [262, 263, 273, 359]) | (tg >= 272) & (tg <= 286))
hy = (cen - JP['head']) / 1.37; keep &= ~((tg == 44) & (hy[:, 2] > .130) & (hy[:, 1] > -.018))          # under the cap of hair, well behind its edge: any nearer the front and a hole shows at the temple
F = F[keep]; u = np.unique(F[F >= 0]); r = np.full(len(P), -1); r[u] = np.arange(len(u)); F = np.where(F >= 0, r[F], -1); hd = d['head'][u]; ny = (P[u][:, 2] - JP['head'][2]) / 1.37; er = np.isin(u, np.unique(d['F'][tg == 29])); G4 = np.zeros((len(u), 4)); G4[er, 3] = -1
# mouth and nose are cut the way everybody's are (tools/blender/cast/muzzle.py); the jaw hangs on them by the same rule the game reckons with
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cast')); import muzzle; from kit import Person, unit
p = Person('player'); X, F, t_, T, M = muzzle.dress(p, p.to(b2g(P[u])), F, tg[keep]); new = len(X) - len(u); W = np.concatenate([d['W'][u], np.zeros((new, 30))]); W[len(u):, J['head']] = 1; K = np.concatenate([np.where(hd > 0, 2, 1), np.full(new, 2)]); G4 = np.concatenate([G4, np.zeros((new, 4))]); G4[:, 0] = np.where(T > 0, T, G4[:, 0])
jw = (1 - sstep(p.my - .013, p.my - .0005, X[:, 1])) * sstep(.012, .048, X[:, 2] + np.abs(X[:, 0]) * .12) * sstep(p.cy - .05, p.cy - .012, X[:, 1]); tt = W[:, J['head']] + W[:, J['jaw']]; W[:, J['jaw']] = tt * jw; W[:, J['head']] = tt * (1 - jw)
used = np.unique(F[F >= 0]); r = np.full(len(X), -1); r[used] = np.arange(len(used)); F = np.where(F >= 0, r[F], -1); X, W, K, G4, T = X[used], W[used], K[used], G4[used], T[used]; P = p.fig(X); N = normals(P, F); ax = np.abs(X[:, 0]); e_ = edges(F); m = np.zeros(len(X)); m[np.unique([i for q in F[t_ == 47] for i in q if i >= 0])] = 1
Q = smooth_field(X, e_, len(X), 24, .5, 1 - np.clip(smooth_field(m, e_, len(X), 3) * (T == 0), 0, 1)); U = normals(p.fig(Q), F); i = T > 0; N[i] = U[i] = g2b(unit(np.stack([X[i][:, 0] * 14, X[i][:, 0] * 0, X[i][:, 0] * 0 + 1], 1))); save('skin', P, F, np.zeros(len(F), int), W, N=N, U=U, L=np.where(i, 0, 1 - .75 * np.clip(smooth_field(m, e_, len(X), 2), 0, 1) * sstep(.008, .016, ax)), K=K, G=G4, M=M)
