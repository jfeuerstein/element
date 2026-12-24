"""Hair, placed lock by lock. A lock is a line on the head (angle from the front, height, distance off the skull) with a width;
its section is a flat lens with a soft ridge, so that its edges are sharp enough to be drawn. Under the locks lies one plain cap."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cloth import *
d = np.load(work('figure.npz')); O = JP['head']; H = 1.37; fro = lambda h: g2b(np.asarray(h) * H) + O; F0 = d['F'][(d['head'][d['F'][:, 0]] > 0) & (d['tag'] != 29)]; hp = (b2g(d['P'] - O)) / H; sk = Surf(hp, F0); AX = np.array([0, 0, -.012])
def at(phi, y, off):
    """A point `off` from the skull at an angle (degrees, the hero's left is plus) and a height."""
    a = np.radians(phi); dr = np.array([np.sin(a), 0, np.cos(a)]); yy = np.clip(y, .012, .185); r = sk.ray(np.array([0, yy, 0]) + AX + dr * .30, -dr, .4); r = .30 - r if r is not None else 0; k = 0
    while r < .035 and k < 12: k += 1; h = sk.ray(np.array([0, yy + .006 * k, 0]) + AX + dr * .30, -dr, .4); r = (.30 - h if h is not None else 0) - .0022 * k      # under the skull: go on from its edge, drawing in to the neck
    if y > .185: r *= np.sqrt(max(0., 1 - ((y - .185) / .0125) ** 2)) if y < .1975 else 0
    return np.array([0, y, 0]) + AX + dr * (r + off)
parts = []; num = [0]; U_, V_, J_ = [], [], []
def lock(pts, w, th=.30, base=.55, tip=.0, twist=0., c='hair', sway=0., n=20, xyz=False, belly=.36, curl=0.):
    n = min(n, 12)
    num[0] += 1; p = curve([np.array(q, float) if xyz else at(*q) for q in pts], n); T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); m = 12; G = np.zeros((n, m, 3)); us = np.concatenate([np.linspace(-1, 1, 7), np.linspace(1, -1, 7)[1:-1]])
    cen = np.array([0, .105, -.015])
    for i in range(n):
        t = i / (n - 1); o = p[i] - cen; o /= np.linalg.norm(o); s = np.cross(T[i], o); s /= max(np.linalg.norm(s), 1e-6); nn = np.cross(s, T[i]); tw = twist * t; s, nn = s * np.cos(tw) + nn * np.sin(tw), nn * np.cos(tw) - s * np.sin(tw); wd = w * (np.interp(t, [0, belly], [base, 1]) if t < belly else (1 - tip) * (1 - ((t - belly) / (1 - belly)) ** 1.75) + tip); wd = max(wd, .0003)
        for j, u in enumerate(us): h = (th * wd * (1 - abs(u) ** 2.2) + .0004) if j < 7 else -th * .55 * wd * (1 - u * u); G[i, j] = p[i] + s * (u * wd) + nn * h
    P, F = grid(G); k = len(P); P = np.concatenate([P, [p[0] - T[0] * w * .05, p[-1] + T[-1] * w * .02]]); FF = [list(f) for f in F] + [[j, k, (j + 1) % m, -1] for j in range(m)] + [[(n - 1) * m + (j + 1) % m, k + 1, (n - 1) * m + j, -1] for j in range(m)]; FF = np.array(FF); N = normals(P, FF); q = P[:k] - np.repeat(p, m, 0); 
    if (N[:k] * q).sum(1).mean() < 0: FF = np.array([[f[0], f[2], f[1], -1] if f[3] < 0 else f[::-1] for f in FF])
    parts.append((P, FF, PAL[c])); tt = np.concatenate([np.repeat(np.linspace(0, 1, n), m), [0, 1]]); uu = np.concatenate([np.tile(us, n), [0, 0]]); U_.append(tt); V_.append(num[0] * 4 + uu * .98); J_.append(sway * tt ** 1.4)
# ---- the cap
nphi, nth = 56, 22; G = np.zeros((nth, nphi, 3)); C0 = np.array([0, .112, -.014])
def hairline(a):                                                         # how far down the cap reaches, as an angle from straight up
    f = abs(np.degrees(a)); return np.radians(np.interp(f, [0, 22, 45, 62, 78, 92, 108, 128, 150, 180], [52, 54, 62, 78, 104, 98, 112, 128, 134, 136]))
for j in range(nphi):
    a = j / nphi * 2 * np.pi - np.pi
    for i in range(nth):
        th = hairline(a) * (i + .15) / (nth - .85); dr = np.array([np.sin(a) * np.sin(th), np.cos(th), np.cos(a) * np.sin(th)]); r = .3 - (sk.ray(C0 + dr * .3, -dr, .4) or .2); e = np.interp(i / (nth - 1), [0, .5, .86, 1], [.0125, .0120, .0065, .0010]); G[i, j] = C0 + dr * (r + e)
P, F = grid(G); F = F if (normals(P, F) * (P - C0)).sum(1).mean() > 0 else F[:, ::-1]; k = len(P); top = G[0].mean(0) + [0, .0004, 0]; Pc = np.concatenate([P, [top]]); FF = [list(f) for f in F]
cap = [[j, (j + 1) % nphi, k, -1] for j in range(nphi)]; q = normals(Pc, np.array(cap))[k]; FF += cap if q[1] > 0 else [[x[1], x[0], x[2], -1] for x in cap]; parts.append((Pc, np.array(FF), PAL['hair'])); U_.append(np.zeros(len(Pc))); V_.append(np.zeros(len(Pc))); J_.append(np.zeros(len(Pc)))
# ---- behind: three layers, the lowest first; the tips turn out from the neck
for phi, tip, y1, w, o in ((-104, -100, .050, .021, .018), (-124, -121, .018, .026, .022), (-148, -145, .004, .027, .020), (-172, -178, -.012, .026, .022), (163, 160, .002, .027, .020), (140, 135, .012, .026, .023), (118, 112, .036, .024, .019)): lock([(phi, .120, .006), (phi, .085, .014), (tip, y1 * .55 + .040, .013), (tip + np.sign(phi) * -5, y1, o)], w, base=.8, sway=.14, belly=.45)
for phi, tip, y1, w, o in ((-110, -104, .078, .027, .034), (-139, -131, .052, .033, .036), (-168, -176, .040, .034, .034), (161, 171, .062, .031, .037), (135, 126, .046, .033, .036), (109, 102, .074, .027, .033)): lock([(phi * .97, .182, .010), (phi, .150, .021), (phi, .112, .024), (tip, y1, o)], w, base=.6, sway=.12, belly=.42)
# ---- the sides, over the top of the ear and in front of it
lock([(-62, .176, .010), (-78, .150, .020), (-88, .118, .020), (-91, .068, .030)], .024, sway=.10); lock([(66, .176, .010), (80, .150, .020), (90, .120, .020), (92, .076, .030)], .023, sway=.10)
lock([(-46, .172, .010), (-61, .142, .018), (-69, .100, .014), (-62, .040, .010)], .0205, sway=.12, belly=.4); lock([(50, .172, .010), (62, .142, .018), (70, .102, .014), (63, .050, .011)], .0190, sway=.12, belly=.4)
# ---- four that leave the head and break its outline, and one that closes the temple
lock([(-72, .168, .014), (-92, .135, .026), (-101, .100, .034), (-109, .074, .056)], .0225, sway=.2, belly=.45); lock([(74, .165, .014), (96, .130, .026), (106, .096, .036), (115, .078, .060)], .0225, sway=.2, belly=.45)
lock([(150, .150, .018), (158, .100, .030), (163, .055, .036), (170, .024, .058)], .0245, sway=.2, belly=.45); lock([(-150, .140, .020), (-152, .090, .032), (-150, .045, .038), (-146, .018, .056)], .0235, sway=.2, belly=.45)
for s in (1, -1): lock([(s * 50, .186, .010), (s * 57, .160, .017), (s * 62, .130, .014), (s * 60, .096, .012)], .0165, sway=.05)
# ---- the crown: broad locks that fall from the whorl to both sides
for a, b, y1, w in ((-150, -128, .118, .034), (170, 178, .112, .036), (125, 108, .122, .034), (-95, -82, .126, .032)): lock([(a, .1955, .012), (a * .55 + b * .45, .184, .017), (b, .158, .021), (b * 1.02, y1, .025)], w, base=.5, sway=.05)
# ---- the front: a parting over the left brow; most of it is swept to the right, in three strokes of different length
lock([(60, .1935, .012), (38, .184, .019), (42, .156, .021), (52, .112, .016)], .0245, base=.5, sway=.05)
lock([(40, .1925, .012), (26, .182, .020), (27, .154, .021), (33, .118, .015)], .0215, base=.5, sway=.05)
lock([(30, .1930, .012), (4, .186, .021), (-24, .163, .022), (-49, .104, .018)], .0300, base=.5, sway=.05, curl=1)
lock([(28, .1925, .013), (8, .184, .023), (-8, .158, .023), (-25, .114, .016)], .0265, base=.5, sway=.05)
lock([(30, .1920, .014), (18, .183, .024), (9, .158, .023), (-2, .121, .016)], .0215, base=.5, sway=.05)
# ---- the tuft on the crown, three points that never lie down
X = lambda *p: p
lock([X(.010, .190, -.018), X(.012, .210, -.040), X(.004, .222, -.074), X(-.014, .220, -.112)], .0250, .38, base=.95, xyz=True, sway=.45, belly=.25); lock([X(-.014, .190, -.012), X(-.026, .208, -.026), X(-.044, .216, -.048), X(-.070, .206, -.072)], .0215, .38, base=.95, xyz=True, sway=.4, belly=.25); lock([X(.024, .189, -.030), X(.036, .204, -.052), X(.044, .207, -.084), X(.040, .194, -.118)], .0220, .38, base=.95, xyz=True, sway=.4, belly=.25)
P, F, C = join(*parts); n = len(P); sw = np.concatenate(J_); W = np.zeros((n, 30)); W[:, J['tail']] = sw; W[:, J['head']] = 1 - sw; G4 = np.stack([np.concatenate(U_), np.concatenate(V_), np.zeros(n), np.zeros(n)], 1); N0 = normals(P, F); rd = P - np.array([0, .100, -.012]); rd /= np.linalg.norm(rd, axis=1, keepdims=True); N = N0 * .55 + rd * .45; N /= np.linalg.norm(N, axis=1, keepdims=True)
gb = lambda v: g2b(v); save('hair', fro(P), F, C, W, K=np.full(n, 3), G=G4, N=gb(N), U=gb(N0), L=np.full(n, .85)); print('locks', num[0])
