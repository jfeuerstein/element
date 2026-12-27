"""Hair, hats that sit in it, and beards, for anybody in the cast. A hairdo is a function in designs.py: it lays a close cap with a drawn hairline and
then, over it, big locks that begin inside the mass and leave it in points. usage: blender -b --python hair.py -- dao tavik ...
Places on a head are (angle, height, off): degrees round from the front (their left is plus), height in head space (.0 chin .. .0925 eyes .. .1965 crown),
distance off the skin. X(x, y, z) is a free point."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from outlines import OUTLINE
SKIN, HAIR, DARK, SLINE, TIE, STUB, GREY, HAT, TRIM, HATD, INK, STRAP = range(12)
CY0, CZ = .105, -.014; RT = .0915
def smooth1(a, k=2):
    for _ in range(k): b = np.concatenate([a[:1], a, a[-1:]]); a = (b[:-2] + 2 * b[1:-1] + b[2:]) / 4
    return a
class X(tuple):
    def __new__(c, x, y, z): return tuple.__new__(c, (x, y, z))
class Do:
    """One head of hair in the making."""
    def __init__(s, p, d=None):
        s.p = p; d = np.load(os.path.join(p.dir, 'skull.npz')) if d is None else d; s.d = d; s.HV = d['H']; s.sk = Surf(s.bare(d['H'], d['F'], d['ear'] > .5), d['F']); s.parts = []; s.num = 0; s.line = None; s.K = None; s.R = np.random.default_rng(sum(map(ord, p.id))); s.dy = p.ey - .0925; s.memo = {}; s.beard = []; s.gear = []; s.cast = []; s.held = None; s.under = None; s.loose = False; s.vol = None; s.liney = None; s.soft = .24; s.opt = 0          # opt: the number of the loose piece being made, 0 for what is always there (the crowd: crowd.py)
    def bare(s, H, F, ear):
        "The head with its ears pressed flat, or hair beside an ear would fall into the hole behind it."
        nb = [set() for _ in H]
        for a, b in edges(F): nb[a].add(b); nb[b].add(a)
        fr = set(np.where(ear)[0]); fr |= {j for i in fr for j in nb[i]}; fr = np.array(sorted(fr)); ix = {v: i for i, v in enumerate(fr)}; A = np.eye(len(fr)); B = np.zeros((len(fr), 3))
        for r, v in enumerate(fr):
            for j in nb[v]:
                if j in ix: A[r, ix[j]] -= 1 / len(nb[v])
                else: B[r] += H[j] / len(nb[v])
        Y = H.copy(); Y[fr] = np.linalg.solve(A, B); return Y
    # ---- the skull as a field: from a middle line, how far is the skin
    def mid(s, y): y = min(y, CY0); return np.array([0, y, lerp(float(s.p.nz(y)), CZ, float(sstep(-.01, .05, y)))])
    def R0(s, c, d):
        h = s.sk.ray(c + d * .3, -d, .3); return .3 - h if h is not None else .045
    def foot(s, q):
        c = s.mid(max(q[1], -.080)); v = q - (c if q[1] > -.080 else np.array([0, q[1], c[2]])); r = np.linalg.norm(v); d = v / max(r, 1e-6); return (c if q[1] > -.080 else np.array([0, q[1], c[2]])), d, s.R0(c, d), r
    def at(s, az, y, off=0.):
        a = np.radians(az)
        if y >= CY0: e = np.arcsin(min(1, (y - CY0) / RT)); d = np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)]); c = s.mid(CY0)
        else: d = np.array([np.sin(a), 0, np.cos(a)]); c = s.mid(max(y, -.08))
        return np.array([0, y - c[1] if y < -.08 else 0, 0]) + c + d * (s.R0(c, d) + off)
    # ---- places read off a model sheet, in millimetres of head space
    def see(s, o, d, off, air):
        """The first place along a line of sight that stands `off` from the skin (or the nearest there is); as (angle, height, off), or as a free point."""
        T = np.arange(0, .36, .004); g = []; far = (lambda q, x: x[3] - x[2] - (s.over(q, x) if s.vol and not air else 0.))
        for t in T: q = o + d * t; g.append(far(q, s.foot(q)))
        g = np.array(g); k = int(np.argmin(g)); t = o + d * T[k]
        if g[k] < .0005:                                                # the line meets the head: the place in front of it; if it goes past, the nearest there is
            i = int(np.argmax(g <= off)); a, b = o + d * T[max(0, i - 1)], o + d * T[i]
            for _ in range(5): m = (a + b) / 2; a, b = (a, m) if far(m, s.foot(m)) <= off else (m, b)
            t = b
        if air: return X(*t)
        c, dd, R, r = s.foot(t); y = CY0 + RT * float(np.sin(np.arcsin(clamp((t[1] - CY0) / max(1e-6, r)))) ) if t[1] >= CY0 else t[1]
        return (float(np.degrees(np.arctan2(t[0], t[2] - (c[2])))), float(y), float(max(0., r - R)))
    # ---- the volume of the hair as it was drawn: the cap itself takes it, and locks lie a little over the cap
    def drawn(s, under=2.5, most=60., less=None, own=None):
        """From outlines.py: how far the hair stands from the skull, seen from the front and from the side. `under` mm are left for the locks; less(direction) takes away more; own is an outline given by hand (somebody under a hat)."""
        front, side = own or OUTLINE[s.p.id]; C0 = np.array([0, CY0, CZ]); v = s.HV[s.d['ear'] < .5] - C0
        def table(T, x):
            a = np.degrees(np.arctan2(x, v[:, 1])); q = np.hypot(x, v[:, 1]); t = np.array([p[0] for p in T], float); e = np.array([r - 1000 * q[np.abs(a - A) < 7].max(initial=0.) for A, r in T]); e = np.clip(e, 1., most); e = np.convolve(np.pad(e, 1, mode='edge'), [.25, .5, .25], 'valid'); return t, e
        F, S = table(front, v[:, 0]), table(side, -v[:, 2])
        def vol(q):
            w = q - C0; a, b = np.interp(np.degrees(np.arctan2(w[0], w[1])), *F), np.interp(np.degrees(np.arctan2(-w[2], w[1])), *S); x, z = w[0] ** 2 + 1e-7, w[2] ** 2 + 1e-7; k = float((a * x + b * z) / (x + z)) / 1000; up = clamp((w[1] / np.linalg.norm(w) - .55) / .4); return max(.0015, lerp(k, min(k, float(min(a, b)) / 1000 + .002), up) - under / 1000 - (less(w / np.linalg.norm(w)) if less else 0.))
        s.vol = vol
    def rise(s, deg, y, e0=.0030):
        "How far the cap stands from the skin there."
        if s.liney is None: return 0.
        y0 = s.liney(deg); g = lambda y: RT * float(np.arcsin(min(1., (y - CY0) / RT))) if y > CY0 else y - CY0; far = g(y) - g(y0)
        if far <= 0: return 0.
        h = s.vol(s.at(deg, y)); return e0 + (h - e0) * float(clamp(far / RT / s.soft)) ** .6
    def over(s, q, x): c, d, R, r = x; b = c + d * R; y = CY0 + RT * float(d[1]) if b[1] >= CY0 else b[1]; return s.rise(float(np.degrees(np.arctan2(b[0], b[2] - CZ))), y)
    def f(s, x, y, off=2., air=False): return s.see(np.array([x / 1000, y / 1000, .20]), np.array([0, 0, -1.]), off / 1000, air)          # seen from the front, x + their left
    def b(s, x, y, off=2., air=False): return s.see(np.array([x / 1000, y / 1000, -.22]), np.array([0, 0, 1.]), off / 1000, air)         # from behind
    def l(s, z, y, off=2., air=False): return s.see(np.array([.18, y / 1000, z / 1000]), np.array([-1., 0, 0]), off / 1000, air)         # their left side, z + towards the face
    def r(s, z, y, off=2., air=False): return s.see(np.array([-.18, y / 1000, z / 1000]), np.array([1., 0, 0]), off / 1000, air)         # their right side
    def add(s, P, F, c=HAIR, N=None, G=None, sway=None, L=.85, to='parts', K=3, S=None, rad=.45, cen=None, U=None):
        if cen is None and to == 'beard': y = np.asarray(P)[:, 1]; cen = np.stack([y * 0, np.minimum(y, .030) - .020, y * 0 + .005], 1)      # a beard is round about its own middle, not about that of the head, or it looks at the ground
        n = len(P); N0 = normals(P, F); o = unit(P - (np.array([0, .100, -.012]) if cen is None else cen)); N = unit(N0 * (1 - rad) + o * rad) if N is None else N; W = np.zeros((n, 30)); sw = np.zeros(n) if sway is None else sway; W[:, J['tail']] = sw; W[:, J['head']] = 1 - sw
        if to == 'beard': W = s.jaww(P)
        if to == 'stache': t = clamp((np.abs(P[:, 0]) - .001) / .006); W[:] = 0; W[:, J['head']] = 1 - t; W[P[:, 0] > 0, J['mL']] = t[P[:, 0] > 0]; W[P[:, 0] <= 0, J['mR']] = t[P[:, 0] <= 0]; to = 'beard'
        getattr(s, to).append(dict(air=cen is not None or s.loose, P=P, F=np.array([list(f) + [-1] * (4 - len(f)) for f in F]), C=(np.full(len(F), c) if np.isscalar(c) else np.asarray(c)) + 16 * s.opt, W=W, N=N, U=N0 if U is None else U, L=np.full(n, L) if np.isscalar(L) else L, K=np.full(n, K), G=np.zeros((n, 4)) if G is None else G, S=np.zeros(n) if S is None else S))
    def jaww(s, P):
        p = s.p; f = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(clamp((x - a) / (b - a))); jw = f(p.my - .0005, p.my - .013, P[:, 1]) * f(.012, .048, P[:, 2] + np.abs(P[:, 0]) * .12 + np.maximum(0, p.cy - P[:, 1]) * .6); W = np.zeros((len(P), 30)); W[:, J['jaw']] = jw; W[:, J['head']] = 1 - jw; return W
    def face(s, x, y, off=0.):
        "A place on the front of the face, straight behind (x, y)."
        h = s.sk.ray(np.array([x, y, .20]), np.array([0, 0, -1.]), .3); return X(x, y, (.20 - h if h is not None else .05) + off)
    # ---- the cap: hair combed towards one point, with a hairline that is drawn
    def cap(s, line, th=.010, K=(180, .190), lineR=None, edge=.0030, c=HAIR, rise=None, nphi=84, nth=14, soft_=.24, L=.85, paint=None):
        """line: (angle, height) from the front round to 180, for both sides (lineR for their right side). th may be a function of the direction."""
        C0 = np.array([0, CY0, CZ]); ln = np.array(line, float); lr = np.array(lineR if lineR is not None else line, float)
        def az_(T):                                                      # the grid has a line through every corner of the hairline, so a sideburn keeps its shape
            o = [T[0, 0]]
            for a, b in zip(T[:-1, 0], T[1:, 0]): k = max(1, int(np.ceil((b - a) / (360 / nphi)))); o += [a + (b - a) * (i + 1) / k for i in range(k)]
            return o
        A = np.radians(np.array(sorted([-a for a in az_(lr) if 0 < a < 180] + [a for a in az_(ln) if a < 180] + [-180.]))); nphi = len(A); G = np.zeros((nth + 1, nphi, 3))
        sm = lambda T, x: (lambda i: (lambda t: T[i - 1, 1] + (T[i, 1] - T[i - 1, 1]) * (t * t * (3 - 2 * t) if x < 99 else t))((x - T[i - 1, 0]) / (T[i, 0] - T[i - 1, 0])))(int(np.clip(np.searchsorted(T[:, 0], x), 1, len(T) - 1)))
        # every line of the grid climbs straight to the crown, wherever the hair is combed to: a sideburn or a nape seen from behind would fold over itself
        s.liney = lambda deg: sm(ln if deg >= 0 else lr, abs(deg)); s.K = True; s.soft = soft_
        if s.vol: th = None
        for j, a in enumerate(A):
            deg = np.degrees(a); y = s.liney(deg); lo = max(0., CY0 - y); e0 = np.arcsin(clamp((max(y, CY0) - CY0) / RT)); arc = lo + RT * (np.pi / 2 - e0)
            for i in range(nth + 1):
                far = max(0, i - 1) / (nth - .85); far = far ** .9 * arc; yy = y + far if far < lo else CY0 + RT * np.sin(min(np.pi / 2, e0 + (far - lo) / RT)); q = s.at(deg, yy); d = unit(q - C0); h = s.vol(q) if s.vol else th(d) if callable(th) else th; h *= 1 + (rise or 0) * float(clamp((d[1] - .25) / .6)); e = -.0035 if i == 0 else edge + (h - edge) * float(clamp(far / RT / soft_)) ** .6; G[i, j] = s.at(deg, yy, e)
        P, F = grid(G); F = F if (normals(P, F) * (P - C0)).sum(1).mean() > 0 else F[:, ::-1]; k = len(P); P = np.concatenate([P, [G[-1].mean(0)]]); o = [(j, (j + 1) % nphi) for j in range(nphi)]; b = nth * nphi; q = [[b + x, b + y, k] for x, y in o]
        t = np.cross(P[q[0][1]] - P[q[0][0]], P[q[0][2]] - P[q[0][0]]) @ (P[k] - C0); q = q if t > 0 else [[x[1], x[0], x[2]] for x in q]; F = [list(f) for f in F] + q; G4 = np.zeros((len(P), 4)); 
        if paint is not None: fc = [P[[i for i in f if i >= 0]].mean(0) for f in F]; c = np.array([paint(q, np.degrees(np.arctan2(q[0], q[2] - CZ))) for q in fc])
        Lw = np.full(len(P), L); Lw[:2 * nphi] = L * .8; s.add(P, F, c, G=G4, rad=.6, L=Lw); s.capn = len(s.parts) - 1; s.C0 = C0
    # ---- a lock that lies on the head and leaves it at its tip
    def lock(s, pts, w, th=.010, base=.6, tip=0., belly=.40, tp=1.75, twist=0., c=HAIR, sway=0., n=12, m=7, seat=.55, rad=.45, fan=None, ridge=2.2, shade=None, to='parts', L=.85, skew=0., wave=0., free=False, blunt=.5, fine=0.):
        """w half width; th how thick it stands; base and tip its width at both ends (parts of w), belly where it is widest, tp how late it narrows; seat how far along it stays joined to the head; skew leans its ridge to one side."""
        s.num += 1; foot, off, real, fl = [], [], [], []
        for q in pts:
            if isinstance(q, X): v = np.array(q, float); c_, d_, R_, r_ = s.foot(v); foot.append(c_ + d_ * R_); off.append(r_ - R_); real.append(v); fl.append(1.)
            else: foot.append(s.at(q[0], q[1], 0)); off.append(q[2] if len(q) > 2 else .004); real.append(s.at(*q[:2], off[-1])); fl.append(1. if free else 0.)
        f = curve(foot, n) if len(pts) > 2 else foot[0] + (foot[1] - foot[0]) * np.linspace(0, 1, n)[:, None]; of = curve([[o, 0, 0] for o in off], n)[:, 0] if len(pts) > 2 else np.linspace(off[0], off[1], n); T_ = np.linspace(0, 1, n); us = np.linspace(-1, 1, m); ub = us[::-1][1:-1]; M = m + len(ub); G = np.zeros((n, M, 3)); p = np.zeros((n, 3)); D = np.zeros((n, 3)); CC = np.zeros((n, 3))
        for i in range(n): c_, d_, R_, _ = s.foot(f[i]); p[i] = c_ + d_ * (R_ + of[i]); D[i] = d_; CC[i] = c_
        # where the points are given in the air, the lock runs through them and not along the skin, whose chin and neck would throw it about
        fr = np.interp(np.linspace(0, len(pts) - 1, n), np.arange(len(pts)), fl); fr = fr * fr * (3 - 2 * fr)
        if fr.max() > 0:
            q = curve(real, n) if len(pts) > 2 else real[0] + (real[1] - real[0]) * np.linspace(0, 1, n)[:, None]; p = p * (1 - fr[:, None]) + q * fr[:, None]
            for i in range(n):
                if fr[i] > 0 and to == 'parts':
                    c_, d_, R_, r_ = s.foot(p[i]); D[i] = d_; CC[i] = c_; of[i] = max(r_ - R_, .003 * T_[i]); p[i] = c_ + d_ * (R_ + of[i])
        D = unit(smooth1(D)) if fr.max() > 0 else D; T = unit(np.gradient(p, axis=0)); W = np.interp(T_, np.linspace(0, 1, len(w)), w) if not np.isscalar(w) else w * np.where(T_ < belly, lerp(base, 1, np.sin(np.minimum(T_ / belly, 1) * np.pi / 2)), (1 - tip) * (1 - (np.maximum(T_ - belly, 0) / (1 - belly)) ** tp) + tip); W = np.maximum(W, .0004)
        H = th * np.minimum(1, .45 + .55 * np.sin(np.minimum(T_ / .4, 1) * np.pi / 2)) * np.minimum(1, (W / W.max()) ** .75); S_ = unit(np.cross(T, D))
        if s.held is not None and to == 'parts':
            yf, hh, of_ = s.held
            for i in range(n): az = np.degrees(np.arctan2(f[i][0], f[i][2] - CZ)); o_ = of_(az) if callable(of_) else of_; k = float(np.exp(-(max(0, abs(f[i][1] - yf(az)) - hh - W[i] * .35 * abs(S_[i][1])) / .010) ** 2)); lim = o_ * .92 - .0008; of[i] = lerp(of[i], min(of[i], lim * .45), k); H[i] = lerp(H[i], min(H[i], lim * .5), k); p[i] = CC[i] + D[i] * (np.linalg.norm(f[i] - CC[i]) + of[i])
        for i in range(n):
            wd = W[i]; hug = (1 - float(sstep(.018, .050, of[i]))) * (1 - fr[i]); sit = float(1 - sstep(seat * .6, seat, T_[i])) * (1 - fr[i]); tw = twist * T_[i]
            def base_at(u):
                q = p[i] + S_[i] * u * wd; flat = q - D[i] * (u * wd) ** 2 / .20
                if hug > .01: c_, d_, R_, _ = s.foot(q); flat = lerp(flat, c_ + d_ * (R_ + of[i]), hug); return flat + D[i] * np.sin(tw) * u * wd, d_
                return flat + D[i] * np.sin(tw) * u * wd, D[i]
            for j, u in enumerate(us): q, d_ = base_at(u); x = abs(u - skew * (1 - u * u)); G[i, j] = q + d_ * (H[i] * (1 - min(1, abs(u)) ** ridge) * (1 + skew * u) + .0003)
            for j, u in enumerate(ub): q, d_ = base_at(u); lo = -min(H[i] * .55, wd * .5) * (1 - u * u); lo = lerp(lo, min(lo, -min(of[i], .05) - .001), sit); G[i, m + j] = q + d_ * lo
        P, F = grid(G); k = len(P); P = np.concatenate([P, [p[0] - T[0] * W[0] * .05, p[-1] + T[-1] * max(W[-1], .001) * blunt]]); FF = [list(x) for x in F] + [[j, k, (j + 1) % M] for j in range(M)] + [[(n - 1) * M + (j + 1) % M, k + 1, (n - 1) * M + j] for j in range(M)]; N = normals(P, np.array([x + [-1] * (4 - len(x)) for x in FF])); q = P[:k] - np.repeat(p, M, 0)
        if (N[:k] * q).sum() < 0: FF = [x[::-1] for x in FF]
        tt = np.concatenate([np.repeat(T_, M), [0, 1]]); uu = np.concatenate([np.tile(np.concatenate([us, ub]), n), [0, 0]]); G4 = np.zeros((len(P), 4)); G4[:, 0] = tt; G4[:, 1] = s.num * 4 + uu * .98; cen = np.array([0, .100, -.012]); s.add(P, FF, c, G=G4, sway=sway * tt ** 1.4, rad=rad, to=to, L=L * (1 - fine * sstep(.62, 1., tt)))          # fine: the outline thins out towards the point, or a sharp tip comes out blunt
        front = (to == 'parts') and any(q[2] > .035 and .060 + s.dy < q[1] < .152 and abs(q[0]) < .05 for q in p)
        if front if shade is None else shade: s.cast.append((p, S_, W))
        return p
    def slab(s, pts, w, th=.007, **k):
        """A big part of the whole: a broad, nearly flat lock with a crisp edge, shaded as one with the head. Two or three unequal ones make a head of hair; rows of round ones make a pumpkin."""
        return s.lock(pts, w, **{**dict(th=th, n=16, m=11, ridge=5., seat=.7, rad=.80, belly=.45), **k})
    # ---- hair that is one surface: a bob, a bowl, a wave. Cut in unequal parts by thin grooves, never into a row of equal ones
    def lay(s, cuts, fn, n=14, step=6., th=.007, groove=.0022, rad=.80, sway=0., L=.85, lift=0.):
        """fn(angle, t, u, i) gives the outer point at t of the way down (0..1), u of the way across (-1..1) part i. Closed below and behind, th thick."""
        for i, (a0, a1) in enumerate(zip(cuts[:-1], cuts[1:])):
            s.num += 1; m = max(5, int(np.ceil((a1 - a0) / step)) + 1); us = np.linspace(-1, 1, m); T = np.linspace(0, 1, n); G = np.zeros((n, 2 * m, 3))
            for r, tt in enumerate(T):
                for j, u in enumerate(us):
                    q = np.array(fn(lerp(a0, a1, (u + 1) / 2), tt, u, i), float); c, d, _, _ = s.foot(q); k = abs(u) ** 7 * min(1, .3 + tt * 2.5); G[r, j] = q + d * (lift * (1 - u * u) - groove * k); G[r, 2 * m - 1 - j] = q - d * th * min(1, .25 + 1.5 * (1 - tt) + .35)
            P, F = grid(G); M = 2 * m; F = [list(x) for x in F]; w = [[r0 + j, r0 + j + 1, r0 + M - 2 - j, r0 + M - 1 - j] for r0 in (0, (n - 1) * M) for j in range(m - 1)]; F = F + [x[::-1] for x in w[:m - 1]] + w[m - 1:]; N = normals(P, np.array(F)); o = P.reshape(n, M, 3)[:, :m] - P.reshape(n, M, 3)[:, m:][:, ::-1]
            if (N.reshape(n, M, 3)[1:-1, 1:m - 1] * o[1:-1, 1:-1]).sum() < 0: F = [x[::-1] for x in F]
            t2 = np.repeat(T, M); uu = np.tile(np.concatenate([us, us[::-1]]), n); G4 = np.zeros((len(P), 4)); G4[:, 0] = t2; G4[:, 1] = s.num * 4 + uu * .98; s.add(P, F, HAIR, G=G4, sway=sway * t2 ** 1.4, rad=rad, L=L)
            e = P.reshape(n, M, 3)[-1, :m]; az = np.degrees(np.arctan2(e[:, 0], e[:, 2] - CZ))
            if e[:, 2].max() > .035 and .060 + s.dy < e[:, 1].min() < .152: s.cast.append((e, np.tile([0, 1., 0], (m, 1)), np.full(m, .004)))
    def sheet(s, cuts, top, hem, off, notch=.005, hang=None, tuck=.10, **k):
        """Hair combed straight down from the crown to one cut edge. top and hem heights (hem(angle, part)), off how far it stands from the skin: (t, off) pairs or a function of angle and t, notch how far the edge steps up where two parts meet, hang the height from which it falls free."""
        arc = lambda y: y - CY0 if y < CY0 else RT * float(np.arcsin(min(1, (y - CY0) / RT))); inv = lambda g: CY0 + g if g < 0 else CY0 + RT * float(np.sin(min(np.pi / 2, g / RT)))
        def fn(a, t, u, i):
            y = inv(lerp(arc(top(a)), arc(hem(a, i) + notch * abs(u) ** 9), t)); o = off(a, t) if callable(off) else float(np.interp(t, *zip(*off)))
            if hang is None or y >= hang: return s.at(a, y, o)
            q = np.array(s.at(a, hang, o)); k = 1 - tuck * ((hang - y) / .08) ** 2; return np.array([q[0] * k, y, CZ + (q[2] - CZ) * k])
        s.lay(cuts, fn, **k)
    def wave(s, cuts, line, full, prof, lean=0., **k):
        """One roll from temple to temple. prof: (way back from the hairline along the skull, height) as parts of full(angle), a curve through them; lean how many degrees it is drawn over to one side on its way back."""
        arc = lambda y: y - CY0 if y < CY0 else RT * float(np.arcsin(min(1, (y - CY0) / RT)))
        def at(a, g, o): return s.at(a, CY0 + g, o) if g < 0 else s.at(a, CY0 + RT * float(np.sin(min(np.pi / 2, g / RT))), o)
        n = k.get('n', 14); C = curve([np.array([x, y, 0.]) for x, y in prof], n); T = np.linspace(0, 1, n)
        def fn(a, t, u, i):
            L_, H_ = full(a); x, y = np.interp(t, T, C[:, 0]), np.interp(t, T, C[:, 1]); return at(a + lean * max(0, x), min(arc(line(a)) + L_ * x, RT * np.pi / 2 - .004), H_ * y - .002 * (t < .01))
        s.lay(cuts, fn, **k)
    # ---- hair in the air: a tail, a plait, a coil, a band
    def tail(s, pts, w, th=None, prof=((0, .6), (.35, 1), (1, 0)), n=18, m=10, c=HAIR, sway=.0, sway0=0., up=(0, 0, -1), rad=.25, twist=0., to='parts', lk=True, cen=None, L=.85, caps=True):
        """A mass along a free line: w half width, th half thickness (seen from `up`), prof its fullness along the way."""
        s.num += 1; p = curve([np.array(q, float) for q in pts], n); T = unit(np.gradient(p, axis=0)); th = th or w * .7; pr = np.array(prof, float); t = np.linspace(0, 1, n); k = np.interp(t, pr[:, 0], pr[:, 1]); k = np.maximum(k, .015); o = np.array(up, float); G = np.zeros((n, m, 3)); A = np.arange(m) / m * 2 * np.pi
        for i in range(n):
            S_ = np.cross(T[i], o); S_ = unit(S_) if np.linalg.norm(S_) > 1e-3 else S_p; S_p = S_; nn = unit(np.cross(S_, T[i])); o = nn; a = twist * t[i]; e1, e2 = S_ * np.cos(a) + nn * np.sin(a), nn * np.cos(a) - S_ * np.sin(a)
            for j, x in enumerate(A): G[i, j] = p[i] + e1 * np.cos(x) * w * k[i] + e2 * np.sin(x) * th * k[i] * (.62 + .38 * abs(np.sin(x)))
        P, F = grid(G); q = len(P); FF = [list(x) for x in F]; P = np.concatenate([P, [p[0] - T[0] * w * k[0] * .3, p[-1] + T[-1] * w * k[-1] * .5]]); FF += [[j, q, (j + 1) % m] for j in range(m)] + [[(n - 1) * m + (j + 1) % m, q + 1, (n - 1) * m + j] for j in range(m)]
        if (normals(P, np.array([x + [-1] * (4 - len(x)) for x in FF]))[:q] * (P[:q] - np.repeat(p, m, 0))).sum() < 0: FF = [x[::-1] for x in FF]
        tt = np.concatenate([np.repeat(t, m), [0, 1]]); uu = np.concatenate([np.tile(np.cos(A), n), [0, 0]]); G4 = np.zeros((len(P), 4))
        if lk: G4[:, 0] = tt; G4[:, 1] = s.num * 4 + uu * .98
        s.add(P, FF, c, G=G4, sway=sway0 + (sway - sway0) * tt ** 1.2, rad=rad, to=to, cen=cen, L=L); return p
    def plait(s, pts, w, turns, n=None, taper=.45, sway=(.2, 1.), c=HAIR, up=(0, 0, -1), th=.75):
        """Three strands laid over each other in turn along a line."""
        n = n or int(turns * 9); p = curve([np.array(q, float) for q in pts], n); T = unit(np.gradient(p, axis=0)); t = np.linspace(0, 1, n); o = np.array(up, float); SS = np.zeros((n, 3)); NN = np.zeros((n, 3))
        for i in range(n): x = unit(np.cross(T[i], o)); nn = unit(np.cross(x, T[i])); o = nn; SS[i], NN[i] = x, nn
        k = lerp(1, taper, t ** 1.3) * np.minimum(1, .62 + t * 6)
        for q in range(3):
            s.num += 1; ph = t * turns * np.pi + q * 2 * np.pi / 3; x, z = np.sin(ph) * .56, np.sin(2 * ph) * .34; c0 = p + SS * (x * w * k)[:, None] + NN * (z * w * th * k)[:, None]; t0 = unit(np.gradient(c0, axis=0)); m = 8; G = np.zeros((n, m, 3)); A = np.arange(m) / m * 2 * np.pi; fat = .92 + .16 * np.cos(2 * ph)
            for i in range(n):
                e1 = unit(np.cross(t0[i], NN[i])); e2 = np.cross(e1, t0[i])
                for j, a in enumerate(A): G[i, j] = c0[i] + (e1 * np.cos(a) * .50 + e2 * np.sin(a) * .44 * th / .75) * w * k[i] * fat[i]
            P, F = grid(G); 
            if (normals(P, F) * (P - np.repeat(c0, m, 0))).sum() < 0: F = F[:, ::-1]
            tt = np.repeat(t, m); G4 = np.zeros((len(P), 4)); G4[:, 0] = .2 + .5 * ((tt * turns) % 1); G4[:, 1] = s.num * 4 + np.tile(np.cos(A), n) * .9; s.add(P, F, c, G=G4, sway=sway[0] + (sway[1] - sway[0]) * tt, rad=.25, cen=np.array([0, .05, -.05]))
        return p, k
    def knots(s, pts, w, step, taper=.75, sway=(.1, 1.), c=HAIR, up=(0, 0, -1), th=.62):
        """A plait as it is drawn: fat lobes that fall in turn from either side to the middle, each over the last. step: how far apart two of them lie."""
        p = curve([np.array(q, float) for q in pts], 60); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); T = unit(np.gradient(p, axis=0)); S_ = unit(np.cross(T, np.array(up, float))); N_ = unit(np.cross(S_, T)); at = lambda a: [np.array([np.interp(a, d, q[:, k]) for k in range(3)]) for q in (p, S_, N_)]; num = int((d[-1] - step * .6) / step)
        for k in range(num + 1):
            a0 = k * step; sd = 1 if k % 2 else -1; f = lerp(1, taper, a0 / d[-1]); W = w * f * (.80 if k == 0 else 1); Q = []
            for u, x, z in ((-.55, .50, -.02), (.10, .66, .10), (.80, .52, .16), (1.45, .16, .10), (1.95, -.18, -.04)): b, n1, n2 = at(min(d[-1], max(0, a0 + u * step))); Q.append(b + n1 * sd * x * W - n2 * z * W * th * -1)
            t0, t1 = [clamp((a0 + u * step) / d[-1]) for u in (-.5, 1.9)]; s.tail(Q, W * .50, W * th * .92, prof=((0, .45), (.30, 1), (.62, .92), (1, .25)), n=11, m=10, sway0=lerp(*sway, t0), sway=lerp(*sway, t1), up=up, cen=np.array([0, .05, -.05]), rad=.35)
        return p, None
    def band(s, c, ax, r, h, col=TIE, m=16, th=.45, sway=0., to='parts', sq=1.):
        """A tie: a short soft ring round `ax` at c."""
        ax = unit(np.array(ax, float)); x = unit(np.cross(ax, [0, 0, 1.]) if abs(ax[2]) < .9 else np.cross(ax, [1., 0, 0])); y = np.cross(ax, x); rows = [(-1, .72), (-.8, 1), (0, 1.12), (.8, 1), (1, .72)]; A = np.arange(m) / m * 2 * np.pi; G = np.array([[np.array(c) + ax * a * h + (x * np.cos(b) + y * np.sin(b) * sq) * r * q for b in A] for a, q in rows]); P, F = grid(G); F = F if (normals(P, F) * (P - np.array(c))).sum() > 0 else F[:, ::-1]; s.add(P, F, col, sway=np.full(len(P), sway), rad=0, to=to, K=0, cen=np.array(c), L=.7)
    def ball(s, c, r, col=HAIR, m=16, n=9, tilt=0., sway=0.):
        G = np.zeros((n, m, 3)); r = np.broadcast_to(np.array(r, float), (3,)); ct, st = np.cos(tilt), np.sin(tilt)
        for i in range(n):
            a = (i + .5) / n * np.pi
            for j in range(m): b = j / m * 2 * np.pi; v = np.array([np.sin(a) * np.cos(b), np.cos(a), np.sin(a) * np.sin(b)]) * r; G[i, j] = np.array(c) + [v[0] * ct - v[1] * st, v[0] * st + v[1] * ct, v[2]]
        P, F = grid(G); F = F if (normals(P, F) * (P - np.array(c))).sum() > 0 else F[:, ::-1]; s.add(P, F, col, rad=.1, sway=np.full(len(P), sway), cen=np.array(c))
    def turn(s, rows, c=(0, 0, 0), rx=1., rz=1., tilt=0., m=40, clear=.0025, wave=None, to='parts', step=.012, close=True):
        """A hat, turned like a pot. rows: (height, half width, colour) from the inside of the brim, up over the outside, to the top; heights and widths in metres over c, rx and rz how broad and how deep it is, tilt how far it leans back (degrees). A row standing twice makes a hard edge. Where the head is bigger, the hat gives way. wave(angle in rad, height, r) -> (height, r)."""
        fin = []; rows = [tuple(q) for q in rows]; run = lambda i: 0 < i < len(rows) - 2 and rows[i - 1][2] == rows[i][2] == rows[i + 1][2]
        for i, q in enumerate(rows[:-1]):
            fin.append(q)
            if run(i) and rows[i + 1][0] > rows[i][0] + .004:
                a_, b_, c_, d_ = [np.array(rows[max(0, min(len(rows) - 1, k))][:2]) for k in (i - 1, i, i + 1, i + 2)]
                if rows[min(len(rows) - 1, i + 2)][2] == q[2]:
                    for u in (.25, .5, .75): v = .5 * ((2 * b_) + (-a_ + c_) * u + (2 * a_ - 5 * b_ + 4 * c_ - d_) * u * u + (-a_ + 3 * b_ - 3 * c_ + d_) * u ** 3); fin.append((float(v[0]), float(max(v[1], .0004)), q[2]))
        rows = fin + [rows[-1]]; t = np.radians(tilt); R_ = np.array([[1, 0, 0], [0, np.cos(t), np.sin(t)], [0, -np.sin(t), np.cos(t)]]); c = np.array(c, float); A = np.arange(m) / m * 2 * np.pi; Q = []
        for i, (y, r, col) in enumerate(rows[:-1]):
            y1, r1 = rows[i + 1][:2]; k = max(1, int(np.ceil(np.hypot(y1 - y, r1 - r) / step))); Q += [(lerp(y, y1, u / k), lerp(r, r1, u / k), col) for u in range(k)]
        Q.append(rows[-1]); G = np.zeros((len(Q), m, 3))
        for i, (y, r, col) in enumerate(Q):
            for j, a in enumerate(A):
                yy, rr = wave(a, y, r) if wave else (y, r); q = c + R_ @ np.array([np.sin(a) * rr * rx, yy, np.cos(a) * rr * rz]); G[i, j] = q
                if clear is not None and q[1] > .06:
                    d = q - np.array([0, CY0, CZ]); g = float(np.degrees(np.arctan2(d[0], d[2]))); b = s.at(g, min(q[1], .185), clear) - np.array([0, CY0, CZ]); need = np.linalg.norm(b); have = np.linalg.norm(d)
                    if have < need: G[i, j] = np.array([0, CY0, CZ]) + d / have * need
        P, F = grid(G); n = len(F) // (len(Q) - 1); C = np.repeat([q[2] for q in Q[:-1]], n); out = (normals(P, F) * (P - c - np.array([0, np.mean([q[0] for q in Q]), 0])))[-m * 3:].sum() > 0; F = F if out else F[:, ::-1]; s.num += 1; s.add(P, F, C, rad=0, K=0, cen=c, L=.85, to=to)
    # ---- things round the head
    def strap(s, y, off, hh, th=.0022, c=STRAP, n=48, press=True, now=True):
        """A band round the head at height y(angle), standing `off` from the skin; locks made after it go under it unless they are laid outside."""
        if press: s.held = (y, hh, off)
        if not now: return
        R = []
        for i in range(n):
            a = -180 + 360 * i / n; r = [(-hh, -.002), (-hh, th * .6), (-hh * .72, th), (hh * .72, th), (hh, th * .6), (hh, -.002)]; R.append([s.at(a, y(a) + d, (off(a) if callable(off) else off) + o) for d, o in r])
        G = np.array(R).transpose(1, 0, 2); P, F = grid(G); F = F if (normals(P, F)[2 * n:4 * n] * (P[2 * n:4 * n] - np.array([0, .14, -.014]))).sum() > 0 else F[:, ::-1]; s.add(P, F, c, to='gear', K=0, rad=.5, L=.8)
    def coil(s, c, r, turns=1.6, w=.010, ax=(0, 0, -1), sq=.8, col=HAIR, sway=0., core=.86, flip=1):
        """A knot of hair: a ball with one thick strand wound over it from the outside in. ax points out of its face."""
        c = np.array(c, float); ax = unit(np.array(ax, float)); x = unit(np.cross([0, 1, 0], ax)) if abs(ax[1]) < .9 else np.array([1., 0, 0]); y = np.cross(ax, x); A = np.arange(14) / 14 * 2 * np.pi; n = 8
        G = np.array([[c + (x * np.cos(b) + y * np.sin(b)) * r * core * np.sin(a) + ax * r * sq * core * np.cos(a) for b in A] for a in (np.arange(n) + .6) / (n + .2) * np.pi]); P, F = grid(G); F = F if (normals(P, F) * (P - c)).sum() > 0 else F[:, ::-1]; s.add(P, F, col, rad=.2, cen=c, sway=np.full(len(P), sway))
        T = np.linspace(0, 1, int(12 * turns)); pts = [c + (x * np.cos(t * turns * 2 * np.pi + .6) * flip + y * np.sin(t * turns * 2 * np.pi + .6)) * (r * lerp(1.0, .30, t)) + ax * r * sq * lerp(.10, .92, np.sin(t * np.pi / 2)) for t in T]
        s.tail(pts, w, w * .9, prof=((0, .5), (.12, 1), (.8, .9), (1, .25)), n=int(16 * turns) + 6, m=8, up=ax, sway0=sway, sway=sway, cen=c, c=col, rad=.15)
    def pin(s, a, b, r=.0024, c=TRIM, knob=0.):
        a, b = np.array(a, float), np.array(b, float); s.tail([a, a + (b - a) / 3, a + (b - a) * 2 / 3, b], r, r, prof=((0, 1), (.8, 1), (1, .6)), n=6, m=6, c=c, to='gear', lk=False, rad=0, cen=a - (b - a))
        if knob: s.ball(a, knob, c, m=8, n=6)
    def curl(s, az, y, r, off=.004, flat=.62):
        """One round curl lying on the head: a short thick strand wound once and a bit, its end tucked into the middle."""
        c = s.at(az, y, off + r * .18); d = unit(c - s.at(az, y, -.05)); x = unit(np.cross([0, 1, .01], d)); z = np.cross(d, x); a0 = s.R.uniform(0, 6.28); fl = 1 if s.R.uniform() > .5 else -1; T = np.linspace(0, 1, 9)
        s.tail([c + (x * np.cos(a0 + t * 7.4) * fl + z * np.sin(a0 + t * 7.4)) * r * lerp(.62, .10, t ** 1.2) + d * r * lerp(-.05, .42, t) for t in T], r * .46, r * .46, prof=((0, .55), (.15, 1), (.75, .95), (1, .55)), n=13, m=7, up=d, cen=c - d * r * 2.2, rad=.55)
    # ---- beards
    def shell(s, top, drop, wide=1., out=.012, fwd=.0, end=82, step=5, n=12, chin=None):
        """The body of a beard. top(a) its upper edge on the cheek, drop(a) how far it hangs under the jaw, a the angle without its sign; wide how broad its foot is, fwd how far that stands forward."""
        p = s.p; A = np.arange(-end, end + .1, step); G = []; chin = p.cy if chin is None else chin
        for a in A:
            b = abs(a); jy = chin + .004 + .030 * float(clamp((b - 28) / 45)); yt = top(b); sd = np.sin(np.radians(a)); t = out * float(clamp(1.25 - b / 80, .30)); m = s.at(a, (yt * .5 + jy * .5), t * .85 + .0022); low = s.at(a, jy, t); e = drop(b); k = min(1, e / .05); foot = low * [lerp(1, wide, k), 1, 1] + [0, -e, fwd * k - .010 * k * (b > 30)]; inn = s.at(a, max(jy - .006 - e * .1, -.03), -.004 - .010 * float(clamp(1 - b / 40)))
            pts = [s.at(a, yt, -.0015), s.at(a, yt - .0030, t * .50 + .0016), m, low, (low + foot) / 2 + [0, 0, .003 * k], foot, (foot + inn) / 2 + [0, -.002, -.004], inn]; c = curve(pts, n); on = [i for i in range(1, n - 3) if p.cy + .001 < c[i][1] < yt - .001]
            for i in on:                                                        # between its points the curve must not dip under the cheek
                q = s.at(a, c[i][1], .0034); c[i] = q if np.hypot(q[0], q[2] - .01) > np.hypot(c[i][0], c[i][2] - .01) else c[i]
            G.append(c)
        G = np.array(G).transpose(1, 0, 2); m = len(A); P = G.reshape(-1, 3); F = [[i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j] for i in range(n - 1) for j in range(m - 1)]; N = normals(P, np.array(F)); F = F if (N * (P - np.array([0, .02, .02]))).sum() > 0 else [f[::-1] for f in F]; s.num += 1; s.under = (top, end, chin); tt = np.repeat(np.linspace(0, 1, n), m); G4 = np.zeros((len(P), 4)); s.add(P, F, HAIR, G=G4, to='beard', rad=.35, cen=np.array([0, .04, .01]))
    def mass(s, top, hem, out, cuts, jaw=None, n=17, step=3.4, point=.008, groove=.0022, full=.005, cut=.0030, from_=.42, L=.85, brim=False):
        """A beard as it is drawn: one body with a clean edge on the cheek, a hem cut into points of unequal length, and a few short lines running up from between them. top: (angle, height) of its upper edge; hem: (angle, half width, height, depth) of its lower edge; out: (angle, how far it stands off at the jaw), all without the sign of the angle; cuts: signed angles where one point ends and the next begins; full how round it is between the jaw and the hem. brim: top holds a drawn, frayed edge (h.brim), so every corner of it is kept."""
        p = s.p; tab = lambda T, x, k=1: float(np.interp(abs(x), [q[0] for q in T], [q[k] for q in T])); end = max(abs(cuts[0]), abs(cuts[-1])); s.under = (lambda b: tab(top, b), end, p.cy); jaw = jaw or [(0, p.cy + .004), (30, p.cy + .007), (55, p.cy + .022), (75, p.cy + .038), (90, p.cy + .046)]
        cols, G, idn = [], [], []; rnd = np.random.default_rng(len(cuts) * 7 + 3)
        for i, (a0, a1) in enumerate(zip(cuts[:-1], cuts[1:])):
            s.num += 1; m = max(4, int(np.ceil((a1 - a0) / step)) + 1); ln = rnd.uniform(-.45, .45); pt = point * (a1 - a0) / 15 * rnd.uniform(.75, 1.25)
            us = np.linspace(-1, 1, m)
            if brim: us = np.unique(np.round(np.concatenate([us, [(z * g - a0) / (a1 - a0) * 2 - 1 for z, _ in top for g in (1, -1)]]), 4)); us = us[(us >= -1) & (us <= 1)]
            for u in us:
                a = lerp(a0, a1, (u + 1) / 2); sg = 1 if a >= 0 else -1; b = abs(a); d = abs(u - ln) / (1 + ln if u < ln else 1 - ln); edge = float(clamp((end - b) / 6)); yt = tab(top, b) + cut * (abs(((a / 6.5 + 50) % 1) * 2 - 1) - .5) * float(clamp((b - 24) / 10)); o = tab(out, b) * (.25 + .75 * edge); yj = min(tab(jaw, b), yt - .004); o *= float(clamp((yt - yj) / .024, .35, 1)) if brim else 1
                h = np.array([sg * tab(hem, b, 1), tab(hem, b, 2) + pt * d ** 1.25, tab(hem, b, 3)]); q0 = s.at(a, yt, -.0006); q1 = s.at(a, lerp(yt, yj, .22), o * .55 + .0008); q2 = s.at(a, lerp(yt, yj, .62), o * .92); q3 = s.at(a, yj, o)
                if brim and b < 62: j_ = s.at(a, max(yj, p.cy + .012), o); q3 = X(max(abs(j_[0]), abs(q3[0])) * sg, yj, max(j_[2], q3[2]))      # hair does not follow the chin in under itself
                w = unit(np.array([q3[0], 0, q3[2] - .015])); q4 = lerp(np.array(q3), h, .5) + w * full * edge; inn = s.at(a, max(yj - .004, -.03), -.004); mid = [q2, q3, q4] if not brim else [lerp(np.array(q1), h, u_) + w * (full + .003) * 4 * u_ * (1 - u_) * edge for u_ in (.3, .6)]; c = curve([q0, q1, *mid, h, lerp(h, np.array(inn), .4) + [0, .001, -.002], inn], 3 * n)[::3]; c = np.array(c)
                k = int(np.argmin(np.abs(c - h).sum(1))); c[k] = h; T = np.arange(n) / max(1, k)
                for j in range(1, k + 1):
                    if c[j][1] > p.cy + .001: g_ = s.at(a, c[j][1], .0030); c[j] = g_ if np.hypot(g_[0], g_[2] - .01) > np.hypot(c[j][0], c[j][2] - .01) else c[j]
                for _ in range(3 if brim else 0): c[2:k - 1] = c[2:k - 1] * .5 + (c[1:k - 2] + c[3:k]) * .25                # one sweep from the cheek to the hem, no shelf at the jaw
                for j in range(1, k + 1):
                    c[j] = c[j] - w * groove * abs(u) ** 6 * float(sstep(from_, .8, T[j])) * (0 if (i == 0 and u < 0) or (i == len(cuts) - 2 and u > 0) else 1)
                cols.append(c); idn.append((s.num, u, T))
        M = len(cols); P = np.array(cols).transpose(1, 0, 2).reshape(-1, 3); F = [[r_ * M + j, r_ * M + j + 1, (r_ + 1) * M + j + 1, (r_ + 1) * M + j] for r_ in range(n - 1) for j in range(M - 1) if not (idn[j][0] != idn[j + 1][0])]; N = normals(P, np.array(F)); F = F if (N * (P - np.array([0, .02, .02]))).sum() > 0 else [f[::-1] for f in F]
        G4 = np.zeros((len(P), 4))
        for j, (k, u, T) in enumerate(idn): G4[j::M, 0] = np.minimum(T, 1); G4[j::M, 1] = k * 4 + u * .98
        s.add(P, F, HAIR, G=G4, to='beard', rad=.92 if brim else .55, L=L)
    def wool(s, top, low, cuts, n=15, step=4.2, point=.010, cut=0., groove=.0020, L=.85, rad=.80, lo=.0045, hi=.024, lift=8., body=None):
        """Short thick hair as one body: from its upper edge down to a hem that is cut into points of unequal length. top and low: (angle without its sign, height); cuts: angles from one side of the head round behind to the other (74 .. 286) where one point ends and the next begins; it stands off as the drawing says (h.drawn first), lift mm below its upper edge it has reached its body; cut lets the upper edge run in small points too."""
        tab = lambda T, x: float(np.interp(x, [q[0] for q in T], [q[1] for q in T])); arc = lambda y: y - CY0 if y < CY0 else RT * float(np.arcsin(min(1, (y - CY0) / RT))); inv = lambda g: CY0 + g if g < 0 else CY0 + RT * float(np.sin(min(np.pi / 2, g / RT))); un = lambda a: a if a <= 180 else 360 - a; rnd = np.random.default_rng(len(cuts) * 5 + 1); cols, idn = [], []
        body = body or (lambda a, y: s.vol(s.at(a, y)) if s.vol else .010)
        for i, (a0, a1) in enumerate(zip(cuts[:-1], cuts[1:])):
            s.num += 1; m = max(4, int(np.ceil((a1 - a0) / step)) + 1); ln = rnd.uniform(-.5, .5); pt = point * (a1 - a0) / 17 * rnd.uniform(.7, 1.3)
            for u in np.linspace(-1, 1, m):
                a = lerp(a0, a1, (u + 1) / 2); b = un(a); d = abs(u - ln) / (1 + ln if u < ln else 1 - ln); q = (a / 11.) % 1; y0 = tab(top, b) + cut * ((q / .75 if q < .75 else (1 - q) / .25) - .5); y1 = min(tab(low, b) + pt * d ** 1.3, y0 - .006); en = .22 + .78 * float(sstep(0, 9, min(a - cuts[0], cuts[-1] - a))); g0, g1 = arc(y0), arc(y1); c = []
                T = np.linspace(0, 1, n - 2) ** 1.25
                for t in T: y = inv(lerp(g0, g1, t)); o = float(clamp(body(a, y), lo, hi)) * en * float(sstep(-.25, 1., (g0 - lerp(g0, g1, t)) * 1000 / lift)) * (1 - .30 * float(sstep(.72, 1., t))); c.append(s.at(a, y, o - groove * abs(u) ** 6 * float(sstep(.45, .85, t)) if t > 0 else -.0008))
                c += [s.at(a, y1 + .0025, .0022), s.at(a, y1 + .012, -.003)]; cols.append(c); idn.append((s.num, u, np.append(T, [1, 1])))
        M = len(cols); P = np.array(cols).transpose(1, 0, 2).reshape(-1, 3); F = [[r_ * M + j, r_ * M + j + 1, (r_ + 1) * M + j + 1, (r_ + 1) * M + j] for r_ in range(n - 1) for j in range(M - 1) if idn[j][0] == idn[j + 1][0]]; N = normals(P, np.array(F)); F = F if (N * (P - np.array([0, .10, -.012]))).sum() > 0 else [f[::-1] for f in F]; G4 = np.zeros((len(P), 4))
        for j, (k, u, T) in enumerate(idn): G4[j::M, 0] = T; G4[j::M, 1] = k * 4 + u * .98
        s.add(P, F, HAIR, G=G4, rad=rad, L=L)
    def brim(s, pts, more=(), side=()):
        """The upper edge of a beard read off the front of a drawing: (x, height) in mm on one half of the face -> (angle, height) for mass(); side: where it goes on, read off the side drawing as (depth, height) in mm; more: what follows after that."""
        o = []
        for x, y in pts: q = s.face(x / 1000, y / 1000); o.append((float(np.degrees(np.arctan2(q[0], q[2] - CZ))), y / 1000))
        for z, y in side: o.append((abs(float(s.l(z, y, .3)[0])), y / 1000))
        for i in range(1, len(o)): o[i] = (max(o[i][0], o[i - 1][0] + .15), o[i][1])
        return o + [q for q in more if q[0] > o[-1][0] + 1]
    def strip(s, up, lo, th=.0060, n=30, rows=8, to='stache', hang=None, cuts=None, groove=.0014, dent=.45, L=.8, rad=.35, side=.12, prof=None, deep=None):
        """Hair cut out as it is drawn from the front: up and lo are its two edges, (x, height) in mm from the middle outwards on one half of the face, with every point and notch of a frayed edge written down. It lies on the face and is th thick in the middle. A moustache runs along the strip; with hang (|x| mm, depth m) of the lower edge it is a beard that runs from one edge to the other and hangs free below the chin; cuts: where one lock ends and the next begins, 0 middle .. 1 outer end. What the side drawing says comes with prof (for a beard: its front and its back line, each (height, depth) in mm from top to bottom) and deep (for a moustache: (|x|, depth) in mm: nowhere does it lie further back than that)."""
        p = s.p; U, W = np.array(up, float) / 1000, np.array(lo, float) / 1000
        def par(Q):
            q = Q.copy()
            for _ in range(3): q[1:-1] = q[1:-1] * .5 + (q[:-2] + q[2:]) * .25
            d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); return d / d[-1]
        cu, cw = par(U), par(W); t = np.unique(np.round(np.concatenate([cu, cw, np.linspace(0, 1, n)]), 4)); keep = set(np.round(np.concatenate([cu, cw]), 4)); t = np.array([a for i, a in enumerate(t) if a in keep or not any(abs(a - b) < .35 / n for b in keep)]); m = len(t); R = np.linspace(0, 1, rows); beard = hang is not None or prof is not None; to = 'beard' if beard else to; yc = p.cy + .006; cuts = list(cuts or [])
        def soft(Q, c, sig):                                                # the run of an edge without its teeth
            g = np.linspace(0, 1, 121); q = np.stack([np.interp(g, c, Q[:, k]) for k in (0, 1)], 1); e = np.arange(-30, 31); w = np.exp(-(e / sig) ** 2 / 2); w /= w.sum(); a = np.concatenate([2 * q[0] - q[30:0:-1], q, 2 * q[-1] - q[-2:-32:-1]]); a = np.stack([np.convolve(a[:, k], w, 'valid') for k in (0, 1)], 1); return lambda t: np.array([np.interp(t, g, a[:, 0]), np.interp(t, g, a[:, 1])])
        us, ws = soft(U, cu, 2.4 if beard else 5.), soft(W, cw, 2.4 if beard else 5.)
        if prof:                                                            # two outlines make a body: at every height a half ellipse from the front line round to the back line
            pf, pb = (np.array(q, float)[::-1] / 1000 for q in prof); gy = np.linspace(min(W[:, 1]), max(U[:, 1]), 60); hw = np.array([max([0.] + [lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])) for q in (U, W) for a, b in zip(q[:-1], q[1:]) if min(a[1], b[1]) <= y <= max(a[1], b[1]) and a[1] != b[1]]) for y in gy]); hw = np.maximum.accumulate(hw); e = np.exp(-(np.arange(-12, 13) / 4.) ** 2 / 2); hw = np.maximum(hw, np.convolve(np.pad(hw, 12, 'edge'), e / e.sum(), 'valid'))
            def body(x, y):
                w_, f_, b_ = float(np.interp(y, gy, hw)) - .0020, float(np.interp(y, pf[:, 0], pf[:, 1])), float(np.interp(y, pb[:, 0], pb[:, 1])); return b_ + (f_ - b_) * float(max(0., 1 - min(1., abs(x) / w_) ** 2.2)) ** .5, w_, b_, f_ - b_
        for sg in (1, -1):
            P = np.zeros((rows + 3, m, 3)); G4 = np.zeros((rows + 3, m, 4)); NN = np.zeros((rows + 3, m, 3)); OO = np.zeros((rows + 3, m, 3)); LL = np.full((rows + 3, m), L); zl = np.zeros(rows + 3); s.num += 1; nk = s.num; s.num += len(cuts) + 1
            for j, a in enumerate(t):
                A = np.array([np.interp(a, cu, U[:, 0]), np.interp(a, cu, U[:, 1])]); B = np.array([np.interp(a, cw, W[:, 0]), np.interp(a, cw, W[:, 1])]); As, Bs = us(a), ws(a); wd = float(np.linalg.norm(B - A)); end = float(clamp((1 - a) / side)) ** .5; k = sum(a >= c for c in cuts); ends = [0] + cuts + [1]; v = (a - ends[k]) / max(1e-6, ends[k + 1] - ends[k]) * 2 - 1
                zc = zo = None
                for i, r in enumerate(R):
                    a_, b_ = lerp(A, As, min(1, r / .22)), lerp(B, Bs, min(1, (1 - r) / .16)); x, y = a_ + (b_ - a_) * r; d0, d1 = r * wd, (1 - r) * wd
                    if not beard: h = th * min(1, wd / .010) ** .6 * (float(np.sin(np.pi * clamp(r * .92 + .04))) ** .62) * (.35 + .65 * end) * (1 - dent * float(np.exp(-(a / .055) ** 2))); h = -.0007 if i in (0, rows - 1) else h + .0008
                    else:
                        h = th * float(clamp(d0 / .012)) ** .5 * (.30 + .70 * float(clamp(d1 / .022)) ** .7) * (.25 + .75 * end); h -= groove * abs(v) ** 5 * float(sstep(.25, .7, r)) * (0 if (k == 0 and v < 0) or (k == len(cuts) and v > 0) else 1); h = -.0007 if i == 0 else h
                    if prof:
                        z, w_, b_, d_ = body(x, y); sk = s.face(x, y)[2] if y > p.cy + .001 else -9.; z = max(z - th * .8, sk) if i else (max(sk, b_) if sk > -1 else z - th)
                    elif y > yc or not beard: q = s.face(x, y); q = [0, 0, max(q[2], float(np.interp(x * 1000, [e[0] for e in deep], [e[1] for e in deep])) / 1000)] if deep else q; z = q[2]; z = max(z, zo - 1.1 * abs(y - yo)) if beard and zo is not None else z; zc = (y, z); zo, yo = z, y
                    else:
                        if zc is None: zc = (yc, max(s.face(x, yc)[2], s.face(x * .96, yc + .009)[2] - .004))
                        f = clamp((zc[0] - y) / max(.004, zc[0] - B[1])); z = lerp(zc[1], float(np.interp(abs(B[0]) * 1000, [e[0] for e in hang], [e[1] for e in hang])), f * f * (3 - 2 * f)) + .004 * float(np.sin(np.pi * f))
                    if j and a > .4 and not prof and not deep and (not beard or y > yc - .012): z = max(z, zl[i] - (.35 if beard else .15) * float(np.hypot(x - P[i, j - 1, 0], y - P[i, j - 1, 1])))
                    zl[i] = z; w = unit(np.array([x * 1.1, 0, max(.012, z - CZ - .012)])) if not prof else unit(np.array([x / w_ ** 2 * (.5 if i == 0 else 1), 0, max(z - b_, d_ * .16) / d_ ** 2])); P[i, j] = np.array([x, y, z]) + w * h; dr = unit(np.append(Bs - As, 0.)); f_ = lerp(-1, 1, r)
                    NN[i, j] = unit(w + dr * f_ * .85 - dr * .10) if not beard else unit(unit(np.array([x * 1.5, 0, .045])) + np.array([0, -1, 0]) * (.55 * max(0, r - .45) - .30 * max(0, .2 - r) * 5)); NN[i, j] = unit(w + np.array([0, -1, 0]) * (.45 * max(0, r - .5) - .22 * max(0, .2 - r) * 5)) if prof else NN[i, j]; OO[i, j] = unit(w * .55 + dr * f_ * 1.) if abs(f_) > .6 else unit(w + dr * f_ * .5); LL[i, j] = L * (.0 if i == rows - 1 and not beard else 1)
                    G4[i, j, 0] = a if not beard else r; G4[i, j, 1] = (nk + (k if beard else 0)) * 4 + (v if beard else r * 2 - 1) * .98
                a0, b0 = P[0, j].copy(), P[rows - 1, j].copy(); w = np.array([0, 0, -1.])
                for e, r in enumerate((.92, .5, .04)):
                    x, y = A + (B - A) * r; q = lerp(a0, b0, r)
                    if prof and e == 0: x, y = Bs if Bs[1] < B[1] else B + (A - B) * .04       # behind the notches there is more hair, not the neck
                    if beard: i0 = min(rows - 1, int(round(r * (rows - 1)))); q = P[i0, j].copy(); q[:2] = [x, y] if prof else q[:2]; q[2] = min(q[2] - th * .5, lerp(q[2], body(q[0], y)[2] + .004, .0 if r > .9 else .85) if y < p.cy + .001 else max(s.face(q[0], y)[2] - .003, body(q[0], y)[2] - .001)) if prof else q[2] - (th * (.5 if r > .9 else 1.5) if y < yc else th + .003)
                    else: q = q + w * .005
                    P[rows + e, j] = q; NN[rows + e, j] = NN[min(rows - 1, int(round(r * (rows - 1)))), j]; OO[rows + e, j] = unit(np.array([x, 0, -.03])) if beard else unit(np.array([0, 0, -1.])); LL[rows + e, j] = L if beard else 0; G4[rows + e, j] = G4[min(rows - 1, int(round(r * (rows - 1)))), j]
            P[:, :, 0] *= sg; NN[:, :, 0] *= sg; OO[:, :, 0] *= sg; Q = P.reshape(-1, 3); H = rows + 3; F = [[(i % H) * m + j, (i % H) * m + j + 1, ((i + 1) % H) * m + j + 1, ((i + 1) % H) * m + j] for i in range(H) for j in range(m - 1)]; N = normals(Q, np.array(F)); fr = N[m:(rows - 1) * m]; F = F if (fr[:, 2]).sum() > 0 else [f[::-1] for f in F]
            s.add(Q, F, HAIR, G=G4.reshape(-1, 4), to=to, L=LL.reshape(-1), N=NN.reshape(-1, 3), U=OO.reshape(-1, 3), cen=np.array([0, p.my + .01, .03]) if to == 'stache' else None)
        if beard and s.under is None: s.under = (lambda b, T=s.brim([(max(.5, x), y) for x, y in up]): float(np.interp(b, [q[0] for q in T], [q[1] for q in T])), float(np.degrees(np.arctan2(U[-1, 0], .06))), p.cy)
    def stache(s, pts, r, flat=.62, L=.8):
        """Both halves of a moustache: points (x, height over the mouth, off the face), r their half height along the way. It follows the lip all the way, not only where a point is given."""
        if all(len(q) < 4 for q in pts): t = np.linspace(0, 1, len(pts)); u = np.linspace(0, 1, 3 * len(pts) - 2); r = np.interp(u, t, r); pts = [(x, y, o + .0018) for x, y, o in curve(pts, len(u))]
        for sg in (1, -1):
            P = [s.face(q[0] * sg, s.p.my + q[1], q[2]) if len(q) < 4 else X(q[0] * sg, s.p.my + q[1], q[3]) for q in pts]; rr = np.array(r, float); w = rr.max(); s.tail([np.array(q) for q in P], w, w * flat, prof=[(i / (len(rr) - 1), v / w) for i, v in enumerate(rr)], n=14, m=8, up=(0, 0, 1), to='stache', cen=np.array([0, s.p.my + .01, .03]), L=L, rad=.35)
    # ---- shade that hair throws on the forehead: cut as shapes on the skin, or its edge is ragged
    def shadows(s, drop=.0065, low=.022):
        """One shape for the whole forehead: from the hairline down to a line that follows the lowest hair in front of each place. Its ends run out to nothing at the temples."""
        if s.line is False or s.K is None: return
        A = np.arange(-60, 60.1, 1.5); top = np.array([s.liney(a) for a in A]); lo = top - drop * .8
        for p, S_, W in s.cast:
            P = np.concatenate([p + S_ * W[:, None] * u for u in (-1, 0, 1)]); k = len(p); az = np.degrees(np.arctan2(P[:, 0], P[:, 2] - CZ)).reshape(3, k); y = P[:, 1].reshape(3, k); ok = (p[:, 2] > .020) & (p[:, 1] < .180)
            for i in range(k - 1):
                if not (ok[i] and ok[i + 1]): continue
                q = np.array([[az[u, i + v], y[u, i + v]] for u, v in ((0, 0), (0, 1), (1, 1), (2, 1), (2, 0), (1, 0))])
                for a, b in zip(q, np.roll(q, -1, 0)):
                    m = (A >= min(a[0], b[0])) & (A <= max(a[0], b[0]))
                    if m.any() and abs(a[0] - b[0]) > 1e-6: lo[m] = np.minimum(lo[m], a[1] + (b[1] - a[1]) * (A[m] - a[0]) / (b[0] - a[0]) - drop)
        lo = np.maximum(lo, s.p.ey + low); e = np.minimum(1, (60 - np.abs(A)) / 9); lo = top + .004 - (top + .004 - np.minimum(lo, top)) * e; n = 11; T = np.linspace(0, 1, n); G = np.array([[s.at(a, lerp(t + .004, l, q), .0009) for a, t, l in zip(A, top, lo)] for q in T]); P, F = grid(G); N = normals(P, F); F = F if (N * (P - np.array([0, CY0, CZ]))).sum(1).mean() > 0 else F[:, ::-1]
        n = len(P); W = np.zeros((n, 30)); W[:, 2] = 1; N = np.tile([0, .3, .95], (n, 1)); s.parts.append(dict(P=P, F=np.array(F), C=np.full(len(F), SKIN), W=W, N=N, U=N, L=np.zeros(n), K=np.full(n, 2), G=np.zeros((n, 4)), S=np.ones(n)))
    # ---- the volume: what lies on the head swells or shrinks until its outline is the one that was drawn
    def fit(s, front, side, lo=.22, hi=1.7, rounds=4, least=.0022):
        """front: (angle from straight up, + their left; reach in mm) seen from the front, side: (angle, + the back; reach) from the side, both from the middle of the skull. Tails, knots and things in the air keep their places."""
        L = [q for q in s.parts + s.gear if not q['air']]; C0 = np.array([0, CY0, CZ]); f = lambda T, a: np.interp(a, *zip(*T)) / 1000; H = s.sk.P if hasattr(s.sk, 'P') else s.HV
        def reach(P, ax, T):
            v = P - C0; a = np.degrees(np.arctan2(v[:, 0] if ax == 0 else -v[:, 2], v[:, 1])); r = np.hypot(v[:, 0] if ax == 0 else v[:, 2], v[:, 1]); return np.array([r[np.abs(a - t) < 4.5].max(initial=0.) for t in T])
        fa, sa = np.array([q[0] for q in front], float), np.array([q[0] for q in side], float); FP = []
        for q in L:
            o = []
            for x in q['P']: c, d, R, r = s.foot(x); o.append([*(c + d * R), *d, r - R])
            FP.append(np.array(o))
        kf, ks = np.ones(len(fa)), np.ones(len(sa)); sf, ss = reach(H, 0, fa), reach(H, 2, sa); tf, ts = f(front, fa), f(side, sa); A = np.concatenate(FP); O = A[:, 6].copy(); D = A[:, 3:6]; v = A[:, :3] + D * O[:, None] - C0; af = np.degrees(np.arctan2(v[:, 0], v[:, 1])); as_ = np.degrees(np.arctan2(-v[:, 2], v[:, 1])); wf = v[:, 0] ** 2 + 1e-7; ws = v[:, 2] ** 2 + 1e-7
        for _ in range(rounds):
            k = (np.interp(af, fa, kf) * wf + np.interp(as_, sa, ks) * ws) / (wf + ws); o = np.where(O > least, np.maximum(least, O * k), O); P = A[:, :3] + D * o[:, None]; mf, ms = reach(P, 0, fa), reach(P, 2, sa)
            kf = np.clip(kf * np.clip((tf - sf + .001) / np.maximum(mf - sf + .001, .001), .4, 2.), lo, hi); ks = np.clip(ks * np.clip((ts - ss + .001) / np.maximum(ms - ss + .001, .001), .4, 2.), lo, hi)
        k = (np.interp(af, fa, kf) * wf + np.interp(as_, sa, ks) * ws) / (wf + ws); o = np.where(O > least, np.maximum(least, O * k), O)
        for _ in range(3):                                               # and no point may stand outside either outline: where the two do not agree the smaller one counts, or the crown gets a peak
            P = A[:, :3] + D * o[:, None]
            for ax, T in ((0, front), (2, side)):
                sg = 1 if ax == 0 else -1; q = lambda P: (lambda v: (np.degrees(np.arctan2(sg * v[:, ax], v[:, 1])), np.hypot(v[:, ax], v[:, 1])))(P - C0); an, r1 = q(P); r0 = q(A[:, :3])[1]; ok = (an > T[0][0] - 5) & (an < T[-1][0] + 5) & (r1 > r0 + 1e-4) & (O > least); lim = f(T, an) + .0006; o = np.where(ok & (r1 > lim), np.maximum(least, o * np.clip((lim - r0) / np.maximum(r1 - r0, 1e-4), 0, 1)), o)
        P = A[:, :3] + D * o[:, None]; b = 0
        for q in L: n = len(q['P']); q['P'] = P[b:b + n]; b += n
        print(f'{s.p.id:8s} fit front', *[f'{x:.1f}' for x in kf[::3]], '| side', *[f'{x:.1f}' for x in ks[::3]])
    def finish(s, shade=True):
        p = s.p
        if p.id in OUTLINE and not s.vol: s.fit(*OUTLINE[p.id])
        if shade: s.shadows()
        for name, L in (('hair', s.parts), ('beard', s.beard), ('gear', s.gear)):
            fn = os.path.join(p.dir, name + '.npz')
            if not L:
                if os.path.exists(fn): os.remove(fn)
                continue
            b = 0; F = []
            for q in L: F.append(np.where(q['F'] >= 0, q['F'] + b, -1)); b += len(q['P'])
            k = {a: np.concatenate([q[a] for q in L]) for a in 'CWNULKGS'}; keep(p, name, np.concatenate([q['P'] for q in L]), np.concatenate(F), **k)
        # the skin behind the ear and behind the jaw is one plane of shade with a straight front edge, from the lobe to the corner of the jaw: under the hair it never catches the light in rags
        d = dict(s.d); H = d['H']; e = H[d['ear'] > .5]; y1, z1 = e[:, 1].min() + .018, e[:, 2].max() - .006; y2, z2 = p.cy + .006, lerp(.026, .010, p.kid); zl = np.where(H[:, 1] > y1, z1, z1 + (z2 - z1) * (y1 - H[:, 1]) / (y1 - y2)); back = clamp(.5 + (zl - H[:, 2]) / .014) * (d['ear'] < .5) * clamp((H[:, 1] + .060) / .02) * np.maximum(clamp((np.abs(H[:, 0]) - .008) / .01), H[:, 2] < -.02) * clamp(.5 + (.106 - H[:, 1]) / .010); d['S'] = np.maximum(d['S'], back)
        # the scalp under the cap is not packed
        H = d.pop('H'); F = d.pop('F'); d.pop('P'); live = np.ones(len(F), bool)
        if s.K is not None:
            az = np.degrees(np.arctan2(H[:, 0], H[:, 2] - CZ)); ys = np.array([s.liney(a) for a in np.arange(-180, 181, 3)]); ys = np.min([np.roll(ys[:-1], k) for k in (-2, -1, 0, 1, 2)], 0) * 0 + np.max([np.roll(ys[:-1], k) for k in (-2, -1, 0, 1, 2)], 0); hid = (H[:, 1] > np.interp(az, np.arange(-180, 181, 3), np.append(ys, ys[0])) + .012) & (d['ear'] < .5); live = ~np.array([hid[f[f >= 0]].all() for f in F])
        if s.under is not None:                                                # nor the skin well inside a beard: wherever it bulges it would show between the locks
            top, end, cy = s.under; az = np.abs(np.degrees(np.arctan2(H[:, 0], H[:, 2] - CZ))); hid = (az < end - 16) & (H[:, 1] > cy - .003) & (H[:, 1] < np.array([top(a) for a in az]) - .009) & (d['ear'] < .5) & (d['S'] < 9); live &= ~np.array([hid[f[f >= 0]].all() for f in F])
        F = F[live]; u = np.unique(F[F >= 0]); r = np.full(len(H), -1); r[u] = np.arange(len(u)); F = np.where(F >= 0, r[F], -1); d['C'] = d['C'][live]; d['tag'] = d['tag'][live]
        for k in ('W', 'N', 'U', 'L', 'S', 'K', 'G', 'ear'): d[k] = d[k][u]
        keep(p, 'head', H[u], F, **d); a = [sum(len(q['P']) for q in L) for L in (s.parts, s.beard, s.gear)]; print(f'{p.id:8s} locks {s.num} hair points {a[0]} beard {a[1]} gear {a[2]}, scalp left {len(u)} of {len(H)}')
if __name__ == '__main__':
    import hair, designs                                                 # through the module and not this script, or there would be two kinds of X
    for i in arg_ids(): h = hair.Do(Person(i)); designs.DO[i](h); h.finish()
