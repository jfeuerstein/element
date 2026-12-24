"""Hair, hats that sit in it, and beards, for anybody in the cast. A hairdo is a function in designs.py: it lays a close cap with a drawn hairline and
then, over it, big locks that begin inside the mass and leave it in points. usage: blender -b --python hair.py -- dao tavik ...
Places on a head are (angle, height, off): degrees round from the front (their left is plus), height in head space (.0 chin .. .0925 eyes .. .1965 crown),
distance off the skin. X(x, y, z) is a free point."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
SKIN, HAIR, DARK, SLINE, TIE, STUB, GREY, HAT, TRIM, HATD, INK = range(11)
CY0, CZ = .105, -.014; RT = .0915
class X(tuple):
    def __new__(c, x, y, z): return tuple.__new__(c, (x, y, z))
class Do:
    """One head of hair in the making."""
    def __init__(s, p):
        s.p = p; d = np.load(os.path.join(p.dir, 'skull.npz')); s.d = d; s.HV = d['H']; bare = np.array([d['ear'][f[f >= 0]].max() < .5 for f in d['F']]); s.sk = Surf(d['H'], d['F'][bare]); s.parts = []; s.num = 0; s.line = None; s.K = None; s.R = np.random.default_rng(sum(map(ord, p.id))); s.dy = p.ey - .0925; s.memo = {}; s.beard = []; s.gear = []; s.cast = []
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
    def add(s, P, F, c=HAIR, N=None, G=None, sway=None, L=.85, to='parts', K=3, S=None, rad=.45, cen=None):
        n = len(P); N0 = normals(P, F); o = unit(P - (np.array([0, .100, -.012]) if cen is None else cen)); N = unit(N0 * (1 - rad) + o * rad) if N is None else N; W = np.zeros((n, 30)); sw = np.zeros(n) if sway is None else sway; W[:, J['tail']] = sw; W[:, J['head']] = 1 - sw
        getattr(s, to).append(dict(P=P, F=np.array([list(f) + [-1] * (4 - len(f)) for f in F]), C=np.full(len(F), c) if np.isscalar(c) else np.asarray(c), W=W, N=N, U=N0, L=np.full(n, L) if np.isscalar(L) else L, K=np.full(n, K), G=np.zeros((n, 4)) if G is None else G, S=np.zeros(n) if S is None else S))
    # ---- the cap: hair combed towards one point, with a hairline that is drawn
    def cap(s, line, th=.010, K=(180, .190), lineR=None, edge=.0022, c=HAIR, rise=None, nphi=72, nth=13, grey=None, soft_=.24, L=.85, name=True):
        """line: (angle, height) from the front round to 180, for both sides (lineR for their right side). th may be a function of the direction."""
        C0 = np.array([0, CY0, CZ]); dK = unit(s.at(K[0], K[1]) - C0); A = -np.pi + np.arange(nphi) / nphi * 2 * np.pi; G = np.zeros((nth + 1, nphi, 3)); ln = np.array(line, float); lr = np.array(lineR if lineR is not None else line, float)
        sm = lambda T, x: (lambda i: (lambda t: T[i - 1, 1] + (T[i, 1] - T[i - 1, 1]) * t * t * (3 - 2 * t))((x - T[i - 1, 0]) / (T[i, 0] - T[i - 1, 0])))(int(np.clip(np.searchsorted(T[:, 0], x), 1, len(T) - 1)))
        s.liney = lambda deg: sm(ln if deg >= 0 else lr, abs(deg)); s.K = dK; D0 = []
        for j, a in enumerate(A):
            deg = np.degrees(a); y = s.liney(deg); d0 = unit(s.at(deg, y) - C0); D0.append(d0); ang = np.arccos(clamp(d0 @ dK, -1, 1)); sn = max(np.sin(ang), 1e-4)
            for i in range(nth + 1):
                t = max(0, i - 1) / (nth - .85); u = t ** .85; d = unit((d0 * np.sin((1 - u) * ang) + dK * np.sin(u * ang)) / sn); far = u * ang; h = th(d) if callable(th) else th; h *= 1 + (rise or 0) * float(clamp((d[1] - .25) / .6)); e = -.003 if i == 0 else edge + (h - edge) * float(clamp(far / soft_)) ** .6; G[i, j] = C0 + d * (s.R0(C0, d) + e)
        s.D0 = np.array(D0); s.A = A; P, F = grid(G); F = F if (normals(P, F) * (P - C0)).sum(1).mean() > 0 else F[:, ::-1]; k = len(P); P = np.concatenate([P, [G[-1].mean(0)]]); o = [(j, (j + 1) % nphi) for j in range(nphi)]; b = nth * nphi; q = [[b + x, b + y, k] for x, y in o]
        t = np.cross(P[q[0][1]] - P[q[0][0]], P[q[0][2]] - P[q[0][0]]) @ (P[k] - C0); q = q if t > 0 else [[x[1], x[0], x[2]] for x in q]; F = [list(f) for f in F] + q; G4 = np.zeros((len(P), 4)); 
        if grey is not None: G4[:, 3] = np.array([-.3 if grey(p) else 0 for p in P])
        Lw = np.full(len(P), L); Lw[:2 * nphi] = L * .8; s.add(P, F, c, G=G4, rad=.6, L=Lw); s.capn = len(s.parts) - 1; s.C0 = C0
    # ---- a lock that lies on the head and leaves it at its tip
    def lock(s, pts, w, th=.010, base=.6, tip=0., belly=.40, tp=1.75, twist=0., c=HAIR, sway=0., n=12, m=7, seat=.55, rad=.45, fan=None, ridge=2.2, shade=None, to='parts', L=.85, skew=0., wave=0.):
        """w half width; th how thick it stands; base and tip its width at both ends (parts of w), belly where it is widest, tp how late it narrows; seat how far along it stays joined to the head; skew leans its ridge to one side."""
        s.num += 1; foot, off = [], []
        for q in pts:
            if isinstance(q, X): v = np.array(q, float); c_, d_, R_, r_ = s.foot(v); foot.append(c_ + d_ * R_); off.append(r_ - R_)
            else: foot.append(s.at(q[0], q[1], 0)); off.append(q[2] if len(q) > 2 else .004)
        f = curve(foot, n) if len(pts) > 2 else foot[0] + (foot[1] - foot[0]) * np.linspace(0, 1, n)[:, None]; of = curve([[o, 0, 0] for o in off], n)[:, 0] if len(pts) > 2 else np.linspace(off[0], off[1], n); T_ = np.linspace(0, 1, n); us = np.linspace(-1, 1, m); ub = us[::-1][1:-1]; M = m + len(ub); G = np.zeros((n, M, 3)); p = np.zeros((n, 3)); D = np.zeros((n, 3)); CC = np.zeros((n, 3))
        for i in range(n): c_, d_, R_, _ = s.foot(f[i]); p[i] = c_ + d_ * (R_ + of[i]); D[i] = d_; CC[i] = c_
        T = unit(np.gradient(p, axis=0)); W = np.interp(T_, np.linspace(0, 1, len(w)), w) if not np.isscalar(w) else w * np.where(T_ < belly, lerp(base, 1, np.sin(np.minimum(T_ / belly, 1) * np.pi / 2)), (1 - tip) * (1 - (np.maximum(T_ - belly, 0) / (1 - belly)) ** tp) + tip); W = np.maximum(W, .0004)
        H = th * np.minimum(1, .45 + .55 * np.sin(np.minimum(T_ / .4, 1) * np.pi / 2)) * np.minimum(1, (W / W.max()) ** .75); S_ = unit(np.cross(T, D))
        for i in range(n):
            wd = W[i]; hug = 1 - float(sstep(.018, .050, of[i])); sit = float(1 - sstep(seat * .6, seat, T_[i])); tw = twist * T_[i]
            def base_at(u):
                q = p[i] + S_[i] * u * wd; flat = q - D[i] * (u * wd) ** 2 / .20
                if hug > .01: c_, d_, R_, _ = s.foot(q); flat = lerp(flat, c_ + d_ * (R_ + of[i]), hug); return flat + D[i] * np.sin(tw) * u * wd, d_
                return flat + D[i] * np.sin(tw) * u * wd, D[i]
            for j, u in enumerate(us): q, d_ = base_at(u); x = abs(u - skew * (1 - u * u)); G[i, j] = q + d_ * (H[i] * (1 - min(1, abs(u)) ** ridge) * (1 + skew * u) + .0003)
            for j, u in enumerate(ub): q, d_ = base_at(u); lo = -min(H[i] * .55, wd * .5) * (1 - u * u); lo = lerp(lo, min(lo, -of[i] - .001), sit); G[i, m + j] = q + d_ * lo
        P, F = grid(G); k = len(P); P = np.concatenate([P, [p[0] - T[0] * W[0] * .05, p[-1] + T[-1] * max(W[-1], .001) * .5]]); FF = [list(x) for x in F] + [[j, k, (j + 1) % M] for j in range(M)] + [[(n - 1) * M + (j + 1) % M, k + 1, (n - 1) * M + j] for j in range(M)]; N = normals(P, np.array([x + [-1] * (4 - len(x)) for x in FF])); q = P[:k] - np.repeat(p, M, 0)
        if (N[:k] * q).sum() < 0: FF = [x[::-1] for x in FF]
        tt = np.concatenate([np.repeat(T_, M), [0, 1]]); uu = np.concatenate([np.tile(np.concatenate([us, ub]), n), [0, 0]]); G4 = np.zeros((len(P), 4)); G4[:, 0] = tt; G4[:, 1] = s.num * 4 + uu * .98; cen = np.array([0, .100, -.012]); s.add(P, FF, c, G=G4, sway=sway * tt ** 1.4, rad=rad, to=to, L=L)
        front = p[-1][2] > .035 and p[-1][1] > .055 + s.dy and p[-1][1] < .150
        if front if shade is None else shade: s.cast.append((p, S_, W))
        return p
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
    def band(s, c, ax, r, h, col=TIE, m=16, th=.45, sway=0., to='parts', sq=1.):
        """A tie: a short soft ring round `ax` at c."""
        ax = unit(np.array(ax, float)); x = unit(np.cross(ax, [0, 0, 1.]) if abs(ax[2]) < .9 else np.cross(ax, [1., 0, 0])); y = np.cross(ax, x); rows = [(-1, .72), (-.8, 1), (0, 1.12), (.8, 1), (1, .72)]; A = np.arange(m) / m * 2 * np.pi; G = np.array([[np.array(c) + ax * a * h + (x * np.cos(b) + y * np.sin(b) * sq) * r * q for b in A] for a, q in rows]); P, F = grid(G); F = F if (normals(P, F) * (P - np.array(c))).sum() > 0 else F[:, ::-1]; s.add(P, F, col, sway=np.full(len(P), sway), rad=0, to=to, K=0, cen=np.array(c), L=.7)
    def ball(s, c, r, col=HAIR, m=16, n=9, tilt=0., sway=0.):
        G = np.zeros((n, m, 3)); r = np.broadcast_to(np.array(r, float), (3,)); ct, st = np.cos(tilt), np.sin(tilt)
        for i in range(n):
            a = (i + .5) / n * np.pi
            for j in range(m): b = j / m * 2 * np.pi; v = np.array([np.sin(a) * np.cos(b), np.cos(a), np.sin(a) * np.sin(b)]) * r; G[i, j] = np.array(c) + [v[0] * ct - v[1] * st, v[0] * st + v[1] * ct, v[2]]
        P, F = grid(G); F = F if (normals(P, F) * (P - np.array(c))).sum() > 0 else F[:, ::-1]; s.add(P, F, col, rad=.1, sway=np.full(len(P), sway), cen=np.array(c))
    # ---- shade that hair throws on the forehead: cut as shapes on the skin, or its edge is ragged
    def shadows(s, drop=.0055, side=.0012):
        out = []; sk = Surf(s.HV, s.d['F'])
        def on(q):
            q = np.array(q); h = sk.ray(np.array([q[0], q[1], .16]), np.array([0, 0, -1.]), .3); return np.array([q[0], q[1], .16 - h + .0005]) if h is not None and .16 - h > .012 else None
        def strip(rows):
            P, F = [], []; prev = None
            for r in rows:
                cur = [on(q) for q in r]
                if any(q is None for q in cur): prev = None; continue
                i = len(P); P += cur
                if prev is not None: F += [[prev + j, prev + j + 1, i + j + 1, i + j] for j in range(len(r) - 1)]
                prev = i
            if F: P, F = np.array(P), np.array(F); N = normals(P, F); F = F if N[:, 2].mean() > 0 else F[:, ::-1]; out.append((P, F))
        for p, S_, W in s.cast:
            k = [i for i in range(len(p)) if p[i][2] > .02 and p[i][1] < .176]; 
            if len(k) > 1: k = [k[0] - 1] * (k[0] > 0) + k; strip([[p[i] + S_[i] * W[i] * 1.04 * u + [side, -drop - .002 * (i == k[-1]), 0] for u in (-1, -.5, 0, .5, 1)] for i in k])
        if s.line is not False and s.K is not None:
            Q = []
            for a in np.arange(-66, 67, 4): y = s.liney(a); q = s.at(a, y); Q.append([q + [0, .004, 0], q + [side, -drop * .5, 0], q + [side, -drop * (.95 + .3 * np.sin(a * .21)), 0]])
            strip(Q)
        for P, F in out: n = len(P); W = np.zeros((n, 30)); W[:, 2] = 1; N = np.tile([0, .3, .95], (n, 1)); s.parts.append(dict(P=P, F=np.array(F), C=np.full(len(F), SKIN), W=W, N=N, U=N, L=np.zeros(n), K=np.full(n, 2), G=np.zeros((n, 4)), S=np.ones(n)))
    def finish(s, shade=True):
        p = s.p
        if shade: s.shadows()
        for name, L in (('hair', s.parts), ('beard', s.beard), ('gear', s.gear)):
            fn = os.path.join(p.dir, name + '.npz')
            if not L:
                if os.path.exists(fn): os.remove(fn)
                continue
            b = 0; F = []
            for q in L: F.append(np.where(q['F'] >= 0, q['F'] + b, -1)); b += len(q['P'])
            k = {a: np.concatenate([q[a] for q in L]) for a in 'CWNULKGS'}; keep(p, name, np.concatenate([q['P'] for q in L]), np.concatenate(F), **k)
        # the scalp under the cap is not packed
        d = dict(s.d); H = d.pop('H'); F = d.pop('F'); d.pop('P'); live = np.ones(len(F), bool)
        if s.K is not None:
            v = unit(H - s.C0); az = np.degrees(np.arctan2(v[:, 0], v[:, 2])); ang = np.arccos(clamp(v @ s.K, -1, 1)); la = np.array([np.arccos(clamp(unit(s.at(a, s.liney(a)) - s.C0) @ s.K, -1, 1)) for a in np.arange(-180, 181, 3)]); lim = np.interp(az, np.arange(-180, 181, 3), la) - .13; hid = (ang < lim) & (d['ear'] < .5); live = ~np.array([hid[f[f >= 0]].all() for f in F])
        F = F[live]; u = np.unique(F[F >= 0]); r = np.full(len(H), -1); r[u] = np.arange(len(u)); F = np.where(F >= 0, r[F], -1); d['C'] = d['C'][live]; d['tag'] = d['tag'][live]
        for k in ('W', 'N', 'U', 'L', 'S', 'K', 'G', 'ear'): d[k] = d[k][u]
        keep(p, 'head', H[u], F, **d); a = [sum(len(q['P']) for q in L) for L in (s.parts, s.beard, s.gear)]; print(f'{p.id:8s} locks {s.num} hair points {a[0]} beard {a[1]} gear {a[2]}, scalp left {len(u)} of {len(H)}')
if __name__ == '__main__':
    import designs
    for i in arg_ids(): h = Do(Person(i)); designs.DO[i](h); h.finish()
