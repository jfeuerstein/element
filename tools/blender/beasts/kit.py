"""Tools for sculpting an animal: soft-blended volumes meshed with OpenVDB, thinned out by Blender, coloured in cut shapes, and
drawn features (eyes, mouth, horns, ears, tufts) laid on as geometry. Everything is in the game's own space: x to the side, y up, z forward, metres.
Only the half with x >= 0 is made and packed; the game turns it over for the other side. A joint's second letter is its side: f1l here is f2l there."""
import bpy, bmesh, math, os, sys
import numpy as np
import openvdb
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('BEAST_WORK', os.path.join(HERE, 'work')); os.makedirs(WORK, exist_ok=True)
A3 = lambda v: np.asarray(v, float)
def unit(v): v = np.asarray(v, float); return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def sstep(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def rotm(r):
    x, y, z = (math.radians(a) for a in r); cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    return np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
def spline(P, m):
    """Catmull-Rom through the rows of P; m steps between two rows. Works for points and for radii alike."""
    P = A3(P); n = len(P)
    if n == 2: t = np.linspace(0, 1, m + 1)[:, None]; return P[0] * (1 - t) + P[1] * t
    Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
    for i in range(n - 1):
        a, b, c, d = Q[i:i + 4]
        for f in np.arange(m) / m: out.append(b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))))
    return np.array(out + [P[-1]])
def smin(d, r, k): h = np.maximum(k - np.abs(d - r), 0) / k; return np.minimum(d, r) - h * h * k * .25
other = lambda j: j[0] + {'1': '2', '2': '1'}[j[1]] + j[2:] if j[1:2] in ('1', '2') else j            # f1l is the left lower foreleg, f2l the right one
FX = A3([-1, 1, 1])

class Ell:
    def __init__(s, c, r, rot=(0, 0, 0), n=2, j='body', M=None): s.c, s.r, s.n, s.j = A3(c), A3(r), n, j; s.M = rotm(rot).T if M is None else M; e = np.sqrt(((s.M.T * s.r) ** 2).sum(1)) if n == 2 else np.abs(s.M.T * s.r).sum(1); s.lo, s.hi = s.c - e, s.c + e
    def ev(s, x, y, z):
        x, y, z = x - s.c[0], y - s.c[1], z - s.c[2]; q = [np.abs(s.M[i, 0] * x + s.M[i, 1] * y + s.M[i, 2] * z) / s.r[i] for i in range(3)]; n = s.n
        if n == 2: k0 = np.sqrt(q[0] ** 2 + q[1] ** 2 + q[2] ** 2); k1 = np.sqrt(sum((q[i] / s.r[i]) ** 2 for i in range(3))); return np.where(k1 > 1e-6, k0 * (k0 - 1) / np.maximum(k1, 1e-6), -s.r.min())
        S = np.maximum(q[0] ** n + q[1] ** n + q[2] ** n, 1e-9); k0 = S ** (1 / n); g = np.sqrt(sum((q[i] ** (n - 1) / s.r[i]) ** 2 for i in range(3))) * S ** (1 / n - 1); return (k0 - 1) / np.maximum(g, 1e-6)
    def flip(s): M = s.M * FX[None] * FX[:, None]; return Ell(s.c * FX, s.r, n=s.n, j=other(s.j), M=M)
class Seg:
    """A short piece of a tube with an oval section: half width r[0] along A, half height r[1] along B."""
    def __init__(s, a, b, A, B, r0, r1, n=2, j='body'): s.a, s.b, s.A, s.B, s.r0, s.r1, s.n, s.j = a, b, A, B, r0, r1, n, j; m = max(r0.max(), r1.max()); s.lo, s.hi = np.minimum(a, b) - m, np.maximum(a, b) + m; s.d = b - a; s.dd = max(s.d @ s.d, 1e-12); s.T = s.d / math.sqrt(s.dd)
    def ev(s, x, y, z):
        x, y, z = x - s.a[0], y - s.a[1], z - s.a[2]; t = np.clip((x * s.d[0] + y * s.d[1] + z * s.d[2]) / s.dd, 0, 1); x, y, z = x - s.d[0] * t, y - s.d[1] * t, z - s.d[2] * t
        ra = s.r0[0] + (s.r1[0] - s.r0[0]) * t; rb = s.r0[1] + (s.r1[1] - s.r0[1]) * t; rc = np.minimum(ra, rb); u = np.abs(x * s.A[0] + y * s.A[1] + z * s.A[2]) / ra; v = np.abs(x * s.B[0] + y * s.B[1] + z * s.B[2]) / rb; w = np.abs(x * s.T[0] + y * s.T[1] + z * s.T[2]) / rc; n = s.n
        if n == 2: k0 = np.sqrt(u * u + v * v + w * w); k1 = np.sqrt((u / ra) ** 2 + (v / rb) ** 2 + (w / rc) ** 2); return np.where(k1 > 1e-6, k0 * (k0 - 1) / np.maximum(k1, 1e-6), -rc)
        S = np.maximum(u ** n + v ** n + w ** n, 1e-9); k0 = S ** (1 / n); g = np.sqrt((u ** (n - 1) / ra) ** 2 + (v ** (n - 1) / rb) ** 2 + (w ** (n - 1) / rc) ** 2) * S ** (1 / n - 1); return (k0 - 1) / np.maximum(g, 1e-6)
    def flip(s): return Seg(s.a * FX, s.b * FX, s.A * FX, s.B * FX, s.r0, s.r1, s.n, other(s.j))
class Prim:
    def __init__(s, segs, op, k, col, dep=0., w=0.): s.segs, s.op, s.k, s.col, s.dep, s.w = segs, op, k, col, dep, w; s.lo = np.min([q.lo for q in segs], 0); s.hi = np.max([q.hi for q in segs], 0)
    def pts(s, P, far=9.):
        """Distance of points to this shape, exact only within `far` of its box."""
        out = np.full(len(P), 9.); 
        for q in s.segs:
            m = ((P > q.lo - far) & (P < q.hi + far)).all(1)
            if m.any(): X = P[m]; out[m] = np.minimum(out[m], q.ev(X[:, 0], X[:, 1], X[:, 2]))
        return out
    def joints(s, P):
        o = {}
        for q in s.segs: d = q.ev(P[:, 0], P[:, 1], P[:, 2]); o[q.j] = np.minimum(o[q.j], d) if q.j in o else d
        return o
class Disp:
    op, k, w, dep, col = 'd', 0., 0., 0., None
    def __init__(s, fn, lo, hi): s.ev, s.lo, s.hi = fn, A3(lo), A3(hi); s.segs = [s]
    def pts(s, P, far=0): return s.ev(P[:, 0], P[:, 1], P[:, 2])
class Sculpt:
    """A list of soft-blended shapes. col, j, k are carried on from one call to the next."""
    def __init__(s, col='base', j='body', k=.05, soft=.045): s.P, s.col, s.j, s.k, s.soft = [], col, j, k, soft
    def set(s, col=None, j=None, k=None): s.col = col or s.col; s.j = j or s.j; s.k = k if k is not None else s.k; return s
    def _add(s, segs, op='u', k=None, col=None, m=False, **e):
        k = max(s.k if k is None else k, 1e-4); s.P.append(Prim(segs, op, k, col or s.col, **e))
        if m: s.P.append(Prim([q.flip() for q in segs], op, k, col or s.col, **e))
        return s
    def ell(s, c, r, rot=(0, 0, 0), n=2, j=None, **e): return s._add([Ell(c, (r, r, r) if np.isscalar(r) else r, rot, n, j or s.j)], **e)
    def _tube(s, pts, r, side, n, j, sub):
        r = [(q, q) if np.isscalar(q) else q for q in r]; r = r if len(r) == len(pts) else [tuple(A3(r[0]) + (A3(r[-1]) - A3(r[0])) * i / (len(pts) - 1)) for i in range(len(pts))]
        C = spline(pts, sub); R = np.maximum(spline(r, sub), 1e-3); j = j or s.j; js = [j] * (len(pts) - 1) if isinstance(j, str) else j; T = unit(np.gradient(C, axis=0)); side = A3(side); A = []
        for t in T: a = side - (side @ t) * t; a = a if np.linalg.norm(a) > .05 else np.cross(t, [0, 1, 0]); A.append(unit(a))
        A = np.array(A); return [Seg(C[i], C[i + 1], unit(A[i] + A[i + 1]), unit(np.cross(T[i] + T[i + 1], A[i] + A[i + 1])), R[i], R[i + 1], n, js[i // sub]) for i in range(len(C) - 1)]
    def tube(s, pts, r, side=(1, 0, 0), n=2, j=None, sub=6, **e):
        """A tube through pts. r: one radius, or (half width along `side`, half height), for each point. j: one joint, or one for each stretch."""
        return s._add(s._tube(pts, r, side, n, j, sub), **e)
    def groove(s, pts, w, dep, m=False, sub=5): """A soft crease (dep > 0) or ridge (dep < 0) along a line."""; return s._add(s._tube(pts, [1e-3] * len(pts), (1, 0, 0), 2, None, sub), op='g', m=m, dep=dep, w=w)
    def disp(s, fn, lo, hi): """Moves the surface out by fn(x, y, z) inside a box: for plates, scales, waves."""; s.P.append(Disp(fn, lo, hi)); return s
    def _mix(s, D, q, r):
        if q.op == 'd': return D - r
        if q.op == 'u': return smin(D, r, q.k)
        if q.op == 's': return -smin(-D, r, q.k)
        if q.op == 'i': return -smin(-D, -r, q.k)
        return D + q.dep * np.exp(-(r / q.w) ** 2)
    def field(s, P):
        D = np.full(len(P), 9.)
        for q in s.P:
            e = q.k + .06 if q.op != 'g' else q.w * 2.6; m = ((P > q.lo - e) & (P < q.hi + e)).all(1) if q.op != 'i' else np.ones(len(P), bool)
            if m.any(): D[m] = s._mix(D[m], q, q.pts(P[m]))
        return D
    def grad(s, P, e=.004): d = np.eye(3) * e; return unit(np.stack([s.field(P + d[i]) - s.field(P - d[i]) for i in range(3)], 1))
    def snap(s, P, it=3, lift=0., e=.003):
        P = A3(P).copy()
        for _ in range(it): P -= s.grad(P, e) * np.clip(s.field(P) - lift, -.03, .03)[:, None]
        return P
    def shoot(s, O, d, it=60):
        """Marches from points outside along d until the surface is met."""
        O = A3(O).copy(); d = unit(d)
        for _ in range(it): O += d * np.clip(s.field(O), -.02, .08)[:, None] * .75
        return O
    def grid(s, h, whole=False):
        u = [q for q in s.P if q.op == 'u']; lo = np.min([q.lo for q in u], 0) - 4 * h; hi = np.max([q.hi for q in u], 0) + 4 * h; lo[0] = lo[0] if whole else -2 * h; lo[1:] = np.floor(lo[1:] / h) * h; n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + np.arange(n[i]) * h for i in range(3)]; D = np.full(n, .5)
        for q in s.P:
            e = max(q.k, 0) + 3 * h if q.op != 'g' else q.w * 2.6; a = np.clip(np.floor((q.lo - e - lo) / h).astype(int), 0, n); b = np.clip(np.ceil((q.hi + e - lo) / h).astype(int) + 1, 0, n)
            if q.op == 'i': a, b = n * 0, n                                     # what is kept only inside this shape goes everywhere else
            if (b <= a).any(): continue
            r = np.full(b - a, .5 if q.op != 'd' else 0.)
            for g in q.segs:
                c = np.clip(np.floor((g.lo - e - lo) / h).astype(int), a, b); d = np.clip(np.ceil((g.hi + e - lo) / h).astype(int) + 1, a, b)
                if (d <= c).any(): continue
                sl = tuple(slice(c[i] - a[i], d[i] - a[i]) for i in range(3)); r[sl] = np.minimum(r[sl] if q.op != 'd' else 9., g.ev(ax[0][c[0]:d[0], None, None], ax[1][None, c[1]:d[1], None], ax[2][None, None, c[2]:d[2]]))
            sl = tuple(slice(a[i], b[i]) for i in range(3)); D[sl] = s._mix(D[sl], q, r)
        return D, lo
    def by_colour(s, P):
        o = {}
        for q in s.P:
            if q.op == 'u': d = q.pts(P); o[q.col] = np.minimum(o[q.col], d) if q.col in o else d
        return o
    def weights(s, P):
        o = {}
        for q in s.P:
            if q.op == 'u':
                for j, d in q.joints(P).items(): o[j] = np.minimum(o[j], d) if j in o else d
        k = list(o); D = np.stack([o[j] for j in k], 1); W = np.exp(-(D - D.min(1, keepdims=True)) / s.soft); W[W < .03] = 0; return k, W / W.sum(1, keepdims=True)
    def part(s, h, tris, e=.012, dens=None, whole=False, line=1., thin=None, res=.022):
        """Meshes the half, thins it to about `tris` triangles and gives each colour its own clean edge. e: how calm the light is. dens(P): 1 where triangles are wanted."""
        D, lo = s.grid(h, whole); full = np.concatenate([D[:2:-1], D[2:]], 0) if not whole else D            # x = 0 lies on a layer of its own, index 2 of the half
        g = openvdb.FloatGrid(background=.5); g.copyFromArray(full.astype(np.float32)); p, t, q = g.convertToPolygons(isovalue=0., adaptivity=0.); p = p * h + (np.array([-(D.shape[0] - 3) * h, lo[1], lo[2]]) if not whole else lo)
        me = bpy.data.meshes.new('v'); me.from_pydata(p.tolist(), [], q.tolist() + t.tolist()); ob = bpy.data.objects.new('v', me); bpy.context.scene.collection.objects.link(ob); bm = bmesh.new(); bm.from_mesh(me)
        if not whole: bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=h * .12, plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True)
        bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free(); P = co(me); print(f'  meshed {len(me.polygons)}', end='')
        if len(me.polygons) > tris:
            vg = ob.vertex_groups.new(name='d'); w = np.ones(len(P)) if dens is None else np.clip(1 - .92 * dens(P), .02, 1); w[np.abs(P[:, 0]) < 1e-5] *= .7
            for lv in range(1, 21): i = np.where(np.round(w * 20) == lv)[0]; len(i) and vg.add([int(a) for a in i], lv / 20, 'REPLACE')
            mo = ob.modifiers.new('d', 'DECIMATE'); mo.ratio = tris / len(me.polygons); mo.vertex_group = 'd'; mo.vertex_group_factor = 1.; me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); P = co(me)
        F = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', F); F = F.reshape(-1, 3); mid = np.abs(P[:, 0]) < h * .3 if not whole else np.zeros(len(P), bool); P = s.snap(P); P[mid, 0] = 0; print(' ->', len(F)); bpy.data.objects.remove(ob)
        pt = Part(P, F, s, e, line); pt.res = res; pt.mid = mid; pt.mir = not whole; cols = [c for c in dict.fromkeys(q.col for q in s.P if q.op == 'u')]; pt.C = np.array([cols[0]] * len(F), dtype=object)
        for c in cols[1:]:
            def f(P, N, c=c): d = s.by_colour(P); return d[c] - np.min([d[o] for o in d if o != c], 0)
            pt.cut(f, c)
        if thin: pt.thin = thin
        return pt
def co(me): a = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', a); return a.reshape(-1, 3)
def vnorm(P, F):
    """Smooth normals; points in the same place share one."""
    _, inv = np.unique(np.round(P * 2e4).astype(np.int64), axis=0, return_inverse=True); inv = inv.ravel(); a, b, c = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; N = np.zeros((inv.max() + 1, 3)); cr = np.cross(b - a, c - a); ar = np.linalg.norm(cr, axis=1, keepdims=True); cr = cr / np.maximum(ar, 1e-15)
    for i, (p, q, r) in enumerate([(a, b, c), (b, c, a), (c, a, b)]): w = np.arccos(np.clip((unit(q - p) * unit(r - p)).sum(1), -1, 1)); np.add.at(N, inv[F[:, i]], cr * w[:, None])
    return unit(N)[inv]
class Part:
    """Points, triangles and one colour for each triangle. S: the sculpt it lies on, for light and joints."""
    def __init__(s, P, F, S=None, e=.012, line=1.): s.P, s.F, s.S, s.e, s.line, s.thin = A3(P), np.asarray(F, int).reshape(-1, 3), S, e, line, None; s.C = np.array(['base'] * len(s.F), dtype=object); s.mid = None; s.mir = True; s.N = None; s.j = None; s.U = None; s.L = None; s.flat = False; s.res = .022; s.G = None
    def cut(s, f, col, on=None, off=None, snap=.16, res=None, fine=None):
        """Everything where f(P, N) < 0 takes colour `col`, with a clean edge cut through the triangles. fine: for marks smaller than a triangle, triangles near them are first split down to this. Those the edge runs through are first split until they are no longer than `res`."""
        res = fine or res or s.res; s.G = s.S.grad(s.P, .006) if s.G is None else s.G; val = lambda a: np.asarray(f(s.P[a:], s.G[a:]), float); v = val(0); is_on = lambda: (np.isin(s.C.astype(str), on) if on is not None else np.ones(len(s.C), bool)) & (~np.isin(s.C.astype(str), off) if off is not None else True)
        for _ in range(4 if fine is None else 5):
            ok = is_on(); m = np.zeros(len(s.F), bool); fv = v[s.F]; m[ok] = (fv[ok].min(1) < 0) & (fv[ok].max(1) > 0) if fine is None else (fv[ok].min(1) < fine); E = {}
            for t in s.F[m]:
                l = [np.linalg.norm(s.P[t[i]] - s.P[t[(i + 1) % 3]]) for i in range(3)]; i = int(np.argmax(l))
                if l[i] > res: a, b = t[i], t[(i + 1) % 3]; E[(min(a, b), max(a, b))] = .5
            if not E: break
            n = len(s.P); s._split(E, None, None); v = np.concatenate([v, val(n)])
        ok = is_on(); E = {}
        for a, b, c in s.F[ok]:
            for i, k in ((a, b), (b, c), (c, a)):
                if v[i] * v[k] < 0: E[(min(i, k), max(i, k))] = 1
        # a point that lies almost on the edge is moved onto it, so no slivers are left
        best = {}
        for i, k in E:
            t = v[i] / (v[i] - v[k])
            for a, b, q in ((i, k, t), (k, i, 1 - t)):
                if q < snap and (a not in best or q < best[a][0]) and not (s.mid is not None and s.mid[a] and not s.mid[b]): best[a] = (q, b)
        for a, (q, b) in best.items(): s.P[a] = s.P[a] + (s.P[b] - s.P[a]) * q; v[a] = 0
        X = {}
        for i, k in E:
            if v[i] * v[k] < 0: X[(i, k)] = v[i] / (v[i] - v[k])
        n = len(s.P); s._split(X, col, ok, v); return s
    def _split(s, X, col, ok, v=None):
        """Puts a point on each edge of X (at that share of its length) and splits the triangles round it."""
        new, at = [], {}; n = len(s.P)
        for (i, k), t in X.items(): at[(i, k)] = n + len(new); new.append((s.P[i] + (s.P[k] - s.P[i]) * t, bool(s.mid is not None and s.mid[i] and s.mid[k])))
        if new:
            s.P = np.vstack([s.P, [a for a, _ in new]]); v = None if v is None else np.concatenate([v, np.zeros(len(new))])
            if s.mid is not None: s.mid = np.concatenate([s.mid, [b for _, b in new]])
            Q = s.S.snap(s.P[n:], 2); s.P[n:] = np.where(np.linalg.norm(Q - s.P[n:], axis=1, keepdims=True) < .02, Q, s.P[n:])
            if s.mid is not None: s.P[s.mid, 0] = 0
            if s.G is not None: s.G = np.vstack([s.G, s.S.grad(s.P[n:], .006)])
        F, C = [], []; ok = np.zeros(len(s.F), bool) if ok is None else ok
        for fc, c, o in zip(s.F, s.C, ok):
            m = [at.get((min(fc[i], fc[(i + 1) % 3]), max(fc[i], fc[(i + 1) % 3]))) for i in range(3)]; k = [i for i in range(3) if m[i] is not None]; a, b, d = (int(x) for x in fc)
            if not k: T = [(a, b, d)]
            elif len(k) == 1: i = k[0]; p, q, r = int(fc[i]), int(fc[(i + 1) % 3]), int(fc[(i + 2) % 3]); T = [(p, m[i], r), (m[i], q, r)]
            elif len(k) == 2:
                i = ({0, 1, 2} - set(k)).pop(); p, q, r = int(fc[i]), int(fc[(i + 1) % 3]), int(fc[(i + 2) % 3]); x, y = m[(i + 1) % 3], m[(i + 2) % 3]; T = [(x, r, y), (p, q, x), (p, x, y)] if np.linalg.norm(s.P[p] - s.P[x]) < np.linalg.norm(s.P[q] - s.P[y]) else [(x, r, y), (p, q, y), (q, x, y)]
            else: T = [(a, m[0], m[2]), (m[0], b, m[1]), (m[2], m[1], d), (m[0], m[1], m[2])]
            for t in T: F.append(t); C.append(col if o and v is not None and v[list(t)].sum() < 0 else c)
        s.F = np.array(F); s.C = np.array(C, dtype=object); return s
    def recolour(s, a, b): s.C[s.C == a] = b; return s
def project(S, P, lift): Q = S.snap(P, 3, lift=0); return Q + S.grad(Q, .004) * lift
def decal(S, c, out, up, shape, col, lift=.002, rings=2, N=None, j=None, mir=True, dome=None):
    """A flat drawn shape, laid on the surface: `shape` is a closed curve of (right, up) in metres round c, seen from `out`. N: one normal for all of it, so it stays one tone."""
    D = unit(out); U = unit(A3(up) - (A3(up) @ D) * D); R = np.cross(U, D); q = A3(shape); m = q.mean(0); n = len(q); loops = [m + (q - m) * (k / rings) for k in range(1, rings + 1)]; flat = np.vstack([[m]] + loops); O = A3(c) + flat[:, :1] * R + flat[:, 1:] * U + D * .09; P = S.shoot(O, -D); P = P + S.grad(P, .006) * lift; F = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    for k in range(rings - 1):
        a, b = 1 + k * n, 1 + (k + 1) * n
        for i in range(n): i2 = (i + 1) % n; F += [(a + i, b + i, b + i2), (a + i, b + i2, a + i2)]
    p = Part(P, F, S); p.C[:] = col; p.N = np.tile(unit(N if N is not None else D * .45 + A3([0, .8, 0])), (len(P), 1)); p.flat = True; p.j = j; p.mir = mir; return face(p, D)
def face(p, D):
    a, b, c = (p.P[p.F[:, i]] for i in range(3))
    if (np.cross(b - a, c - a) @ D).sum() < 0: p.F = p.F[:, ::-1]
    return p
def dots(S, L, squash=.8):
    """Round marks for `cut`: L holds (x, y, z, radius). Each is first put on the surface."""
    Q = S.snap(A3([q[:3] for q in L]), 14); R = [q[3] for q in L]; return lambda P, N: np.min([np.sqrt((P[:, 0] - x) ** 2 + (P[:, 1] - y) ** 2 + ((P[:, 2] - z) * squash) ** 2) - r for (x, y, z), r in zip(Q, R)], 0)
def oval(rx, ry, n=20, tilt=0., pw=2., c=(0, 0)):
    a = np.arange(n) / n * 2 * np.pi; x, y = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** (2 / pw) * rx, np.sign(np.sin(a)) * np.abs(np.sin(a)) ** (2 / pw) * ry; t = math.radians(tilt); return np.stack([x * math.cos(t) - y * math.sin(t) + c[0], x * math.sin(t) + y * math.cos(t) + c[1]], 1)
def stroke(S, pts, w, col='ink', lift=.0022, sub=5, ends=(0, 0), j=None, mir=True):
    """A pen line on the surface through pts, w wide in the middle and thinning to `ends` (shares of w)."""
    C = S.snap(spline(pts, sub), 3); n = len(C); T = unit(np.gradient(C, axis=0)); N = S.grad(C, .006); B = unit(np.cross(T, N)); t = np.linspace(0, 1, n); W = w * (np.sin(np.pi * t) ** .6 * (1 - (1 - t) * ends[0] - t * ends[1]) + (1 - t) * ends[0] + t * ends[1]); P = np.vstack([project(S, C + B * W[:, None] * .5, lift), project(S, C - B * W[:, None] * .5, lift)]); F = []
    for i in range(n - 1): F += [(i, i + 1, n + i), (i + 1, n + i + 1, n + i)]
    p = Part(P, F, S); p.C[:] = col; p.N = np.vstack([N, N]); p.flat = True; p.j = j; p.mir = mir; a, b, c = (P[p.F[:, i]] for i in range(3))
    if (np.cross(b - a, c - a) * N[p.F[:, 0] % n]).sum() < 0: p.F = p.F[:, ::-1]
    return p
def sweep(pts, r, side=(1, 0, 0), seg=8, sub=4, col='horn', j='head', ridge=None, tip=True, n=2., mir=True, cols=None, line=1., S=None, calm=0.):
    """A free tube with an oval section, for horns, legs of birds, plumes. ridge(t): how much thicker at t. cols(t, a): the colour."""
    r = [(q, q) if np.isscalar(q) else q for q in r]; r = r if len(r) == len(pts) else [tuple(A3(r[0]) + (A3(r[-1]) - A3(r[0])) * i / (len(pts) - 1)) for i in range(len(pts))]; C = spline(pts, sub); R = np.maximum(spline(r, sub), 4e-4); m = len(C); T = unit(np.gradient(C, axis=0)); t = np.linspace(0, 1, m); side = A3(side)
    if ridge: R = R * np.array([ridge(x) for x in t])[:, None]
    P, F, col_ = [], [], []; a = np.arange(seg) / seg * 2 * np.pi
    for i in range(m):
        A = unit(side - (side @ T[i]) * T[i]); B = np.cross(T[i], A); x, y = np.cos(a), np.sin(a)
        if n != 2: x, y = np.sign(x) * np.abs(x) ** (2 / n), np.sign(y) * np.abs(y) ** (2 / n)
        P.append(C[i] + np.outer(x * R[i, 0], A) + np.outer(y * R[i, 1], B))
    P = np.vstack(P)
    for i in range(m - 1):
        for k in range(seg): p, q = i * seg + k, i * seg + (k + 1) % seg; F += [(p, q, q + seg), (p, q + seg, p + seg)]; c = cols(t[i], a[k]) if cols else col; col_ += [c, c]
    for e, i in ((0, 0), (1, m - 1)): b = len(P); P = np.vstack([P, C[i] + T[i] * (R[i].min() * (.3 if e else -.3))]); F += [(b, i * seg + k, i * seg + (k + 1) % seg) for k in range(seg)]; col_ += [cols(t[min(i, m - 2)], 0) if cols else col] * seg
    p = Part(P, F, S, line=line); p.C[:] = col_; p.j = j; p.mir = mir; outw(p, C[m // 2] if False else None, seg, m)
    return p
def outw(p, c, seg, m):
    """Turns every triangle of a tube outwards."""
    F = p.F; mid = np.array([p.P[i * seg:(i + 1) * seg].mean(0) for i in range(m)]); T = unit(np.gradient(mid, axis=0)); ring = np.minimum(F.min(1) // seg, m - 1); a, b, d = (p.P[F[:, i]] for i in range(3)); n = np.cross(b - a, d - a); o = (a + b + d) / 3 - mid[ring]; bad = (n * o).sum(1) < 0; k = 2 * seg * (m - 1); cap = np.arange(len(F)) >= k; capn = np.where((np.arange(len(F)) < k + seg)[:, None], -T[0], T[-1]); bad = np.where(cap, (n * capn).sum(1) < 0, bad); p.F[bad] = p.F[bad][:, ::-1]
def tuft(S, p, d, L, w, col, bend=(0, -.25, 0), j=None, n=None, th=.3, tip=None, rows=4, pk=.3, base=.72, calm=.6, sink=.25, mir=True, line=1., clear=.06, two=False):
    """A pointed lock of fur or a feather that grows out of the surface near p. d: where it points, L long, w half wide, bend: how it curves. tip: colour of the last part."""
    p = A3(p); g = S.grad(S.snap(p[None], 4), .02)[0]; n = unit(A3(n)) if n is not None else g; D = unit(d); o = S.snap(p[None], 4)[0] - g * w * sink - D * L * .10; C, W = [], []; t = np.linspace(0, 1, rows + 1); bd = A3(bend)
    for q in t: C.append(o + D * L * q + bd * L * q * q); W.append(w * (base + (1 - base) * math.sin(q / pk * 1.5708) if q < pk else max(.02, 1 - ((q - pk) / (1 - pk)) ** 1.6)))
    C = np.array(C)
    for _ in range(3): f = S.field(C[1:]); m = f < np.array(W[1:]) * th * .5 + t[1:] * clear * L; C[1:][m] += (S.grad(C[1:], .01) * (np.array(W[1:]) * th * .5 + t[1:] * clear * L - f)[:, None])[m]       # a lock lies on what is under it, never in it
    T = unit(np.gradient(C, axis=0)); P, N, F, cc = [], [], [], []
    for i in range(rows + 1):
        B = unit(np.cross(T[i], n)); M = np.cross(B, T[i]); 
        for x, y, o in (((1, 0, 1), (0, 1, 1), (-1, 0, 1), (0, -1, 1)) if not two else ((1, 0, 1), (0, 1, 1), (-1, 0, 1), (-1, 0, -1), (0, -1, -1), (1, 0, -1))): P.append(C[i] + B * x * W[i] + M * y * W[i] * th); N.append(unit(unit(B * x * .8 + M * y) * (1 - calm) + n * o * calm))
    m = 6 if two else 4                                                          # two: a feather seen from both sides has a light side and an under side
    for i in range(rows):
        for k in ((0, 1, 3, 4) if two else range(4)): a, b = i * m + k, i * m + (k + 1) % m; F += [(a, b, b + m), (a, b + m, a + m)]; c = tip if tip and t[i] >= .55 else col; cc += [c, c]
    q = Part(P, F, S, line=line); q.C[:] = cc; q.N = np.array(N); q.j = j; q.mir = mir; outw(q, None, m, rows + 1); q.L = np.repeat(sstep(0, .45, t) * .85 + .15, m); return q
def row(S, line, num, d, L, w, col, jag=.25, alt=None, **e):
    """A row of locks along a line on the surface. d, L, w: fixed, or functions of 0 to 1 along it. Every other one is shorter by `jag` (and takes the colour `alt`)."""
    C = spline(line, 8); u = np.linspace(0, 1, len(C)); g = lambda v, t: v(t) if callable(v) else v; out = []
    for i in range(num): t = i / max(1, num - 1); p = [np.interp(t, u, C[:, k]) for k in range(3)]; out.append(tuft(S, p, g(d, t), g(L, t) * (1 - jag * (i % 2)), g(w, t), alt if alt and i % 2 else col, **e))
    return out
def leaf(base, tip, w, face_, cup=.25, th=.05, col='base', inner='pink', j='head', rows=8, prof=None, bend=(0, 0, 0), rim=.74, mir=True, S=None, calm=0., hem=.0, tipc=None, tipt=.62):
    """An ear, a leaf, a fin: a cupped blade with a front and a back. face_: where the hollow side looks. prof(t): half width along it (0 to 1)."""
    base, tip = A3(base), A3(tip); T0 = tip - base; L = np.linalg.norm(T0); prof = prof or (lambda t: math.sin(min(1., t * 1.35 + .28) * math.pi * .5) * (1 - max(0, (t - .45) / .55) ** 2.2)); s = np.array([-1, -rim, -rim * .45, 0, rim * .45, rim, 1]); m = len(s); t = np.linspace(0, 1, rows + 1); C = base + np.outer(t, T0) + np.outer(np.sin(t * np.pi) + 0 * t, A3(bend)); T = unit(np.gradient(C, axis=0)); Fr, Bk = [], []
    for i in range(rows + 1):
        f = unit(A3(face_) - (A3(face_) @ T[i]) * T[i]); R = np.cross(T[i], f); W = max(prof(t[i]) * w, w * .02); hol = cup * W * (1 - s ** 2); X = C[i] + np.outer(s * W, R); Fr.append(X - np.outer(hol, f)); Bk.append(X - np.outer(hol + th * w * np.sqrt(np.maximum(0, 1 - s ** 2)) + (th * w * .001), f))
    P = np.vstack(Fr + Bk); n = (rows + 1) * m; F, cc = [], []
    for i in range(rows):
        for k in range(m - 1):
            a, b, c, d = i * m + k, i * m + k + 1, (i + 1) * m + k + 1, (i + 1) * m + k; F += [(a, b, c), (a, c, d), (n + a, n + c, n + b), (n + a, n + d, n + c)]; oc = tipc if tipc and t[i] >= tipt else col; ic = inner if 0 < k < m - 2 and t[i] < .93 and t[i] >= hem else oc; cc += [ic, ic, oc, oc]
    p = Part(P, F, S); p.C[:] = cc; p.j = j; p.mir = mir; f = unit(A3(face_)); a, b, c = (P[p.F[::4, i]] for i in range(3))
    if (np.cross(b - a, c - a) @ f).sum() < 0: p.F = p.F[:, ::-1]
    return p
def sheet(G, col, th=.003, j='body', mir=True, cols=None, jf=None, S=None, N=None):
    """A thin skin through a grid of points (rows x columns): wings and fins. cols(i, k): the colour of a cell."""
    G = A3(G); a, b = G.shape[:2]; du = np.gradient(G, axis=0); dv = np.gradient(G, axis=1); nr = unit(np.cross(dv, du)); P = np.vstack([(G + nr * th).reshape(-1, 3), (G - nr * th).reshape(-1, 3)]); n = a * b; F, cc = [], []
    for i in range(a - 1):
        for k in range(b - 1): p, q, r, s_ = i * b + k, i * b + k + 1, (i + 1) * b + k + 1, (i + 1) * b + k; F += [(p, q, r), (p, r, s_), (n + p, n + r, n + q), (n + p, n + s_, n + r)]; c = cols(i, k) if cols else col; cc += [c] * 4
    edge = [i * b for i in range(a)] + [(a - 1) * b + k for k in range(1, b)] + [i * b + b - 1 for i in range(a - 2, -1, -1)] + [k for k in range(b - 2, 0, -1)]
    for i in range(len(edge)): p, q = edge[i], edge[(i + 1) % len(edge)]; F += [(p, n + q, q), (p, n + p, n + q)]; cc += [cc[0]] * 2
    x = Part(P, F, S); x.C[:] = cc; x.j = j; x.mir = mir; A, B, C = (P[x.F[0, i]] for i in range(3))
    if np.cross(B - A, C - A) @ nr[0, 0] < 0: x.F = x.F[:, ::-1]
    x.N = np.vstack([nr.reshape(-1, 3), -nr.reshape(-1, 3)]) if N is None else np.tile(unit(N), (2 * n, 1)); x.sheet = True; return x
class Flat:
    """A sheet of paper to cut shapes from."""
    grad = staticmethod(lambda P, e=0: np.tile(A3([0, 0, 1]), (len(P), 1))); snap = staticmethod(lambda P, *a, **k: P)
def inpoly(P, Q):
    """Signed distance of points to a closed outline in the plane: below 0 inside."""
    P = P[:, :2]; A = A3(Q); B = np.roll(A, -1, 0); d = np.full(len(P), 1e9); c = np.zeros(len(P), bool)
    for a, b in zip(A, B):
        e = b - a; w = P - a; t = np.clip((w @ e) / max(e @ e, 1e-12), 0, 1); d = np.minimum(d, np.linalg.norm(w - t[:, None] * e, axis=1)); m = (a[1] > P[:, 1]) != (b[1] > P[:, 1])
        with np.errstate(divide='ignore', invalid='ignore'): c ^= m & (P[:, 0] < (b[0] - a[0]) * (P[:, 1] - a[1]) / (b[1] - a[1]) + a[0])
    return np.where(c, -d, d)
def ring_(Q, m=4): Q = A3(Q); return spline(np.vstack([Q, Q[:1]]), m)[:-1]
def panel(outline, h, col, cuts=(), res=None):
    """A flat shape cut from a sheet of triangles h wide, with drawn regions: cuts are (f(x, y), colour, on what). Bend it afterwards with `bend`."""
    Q = A3(outline); lo, hi = Q.min(0) - h, Q.max(0) + h; nx, ny = np.ceil((hi - lo) / [h, h * .866]).astype(int) + 1; P = np.array([[lo[0] + (i + .5 * (k % 2)) * h, lo[1] + k * h * .866, 0] for k in range(ny) for i in range(nx)]); F = []
    for k in range(ny - 1):
        for i in range(nx - 1): a, b, c, d = k * nx + i, k * nx + i + 1, (k + 1) * nx + i, (k + 1) * nx + i + 1; F += [(a, b, c), (b, d, c)] if k % 2 == 0 else [(a, b, d), (a, d, c)]
    p = Part(P, F, Flat()); p.res = res or h * .7; p.C[:] = col; p.cut(lambda P, N: -inpoly(P, Q), '_x'); k = p.C != '_x'; p.F, p.C = p.F[k], p.C[k]
    for f, c, on in cuts: p.cut(lambda P, N, f=f: f(P[:, 0], P[:, 1]), c, on)
    u, inv = np.unique(p.F, return_inverse=True); p.P = p.P[u]; p.F = inv.reshape(-1, 3); p.G = None; return p
def bent(p, fn, th, j, back=None, mir=True, line=1.):
    """The sheet in its place: fn(x, y) gives points in space. It gets a back (back: other colours there) and a rim th thick."""
    X = A3([fn(x, y) for x, y, _ in p.P]); N = vnorm(X, p.F); n = len(X); P = np.vstack([X + N * th / 2, X - N * th / 2]); F = np.vstack([p.F, p.F[:, ::-1] + n]); C = list(p.C) + [(back or {}).get(c, c) for c in p.C]; e = {}
    for f, c in zip(p.F, p.C):
        for i in range(3): a, b = int(f[i]), int(f[(i + 1) % 3]); e.pop((b, a)) if (b, a) in e else e.__setitem__((a, b), c)
    R = []; 
    for (a, b), c in e.items(): R += [(a, n + b, b), (a, n + a, n + b)]; C += [c, c]
    q = Part(P, np.vstack([F, R]), None, line=line); q.C[:] = C; q.N = np.vstack([N, -N]); q.j = j; q.mir = mir; return q
def rays(lines, fn, w, col, th, j, mir=True, ends=(1, .15), sub=4):
    """Pen lines on both faces of a bent sheet. lines: rows of (x, y); fn as in `bent`."""
    O = []
    for L in lines:
        C = spline(L, sub); n = len(C); T = unit(np.gradient(C, axis=0)); B = np.stack([-T[:, 1], T[:, 0]], 1); t = np.linspace(0, 1, n)[:, None]; W = w * (ends[0] + (ends[1] - ends[0]) * t) / 2; a, b = A3([fn(*q) for q in C + B * W]), A3([fn(*q) for q in C - B * W]); m = A3([fn(*q) for q in C]); N = unit(np.cross(np.gradient(m, axis=0), a - b)); e = th / 2 + w * .12
        for s in (1, -1):
            F = []; [F.extend([(i, i + 1, n + i), (i + 1, n + i + 1, n + i)]) for i in range(n - 1)]; p = Part(np.vstack([a + N * s * e, b + N * s * e]), F, None); p.C[:] = col; p.N = np.vstack([N, N]) * s; p.flat = True; p.j = j; p.mir = mir; x, y, z = (p.P[p.F[:, i]] for i in range(3)); p.F = p.F[:, ::-1] if (np.cross(y - x, z - x) * p.N[p.F[:, 0]]).sum() < 0 else p.F; O.append(p)
    return O
class Animal:
    def __init__(s, name, bones, pal, **meta): s.name, s.bones, s.pal, s.meta, s.parts = name, bones, pal, meta, []; s.J = {b[0]: i for i, b in enumerate(bones)}
    def warp(s, fn, e=1e-4):
        """Bends the finished animal: fn(points) gives the new points; light, line and joints follow."""
        for p in s.parts:
            N = p.N if p.N is not None else (p.S.grad(p.P, p.e) if p.S is not None and p.j is None else vnorm_mid(p)); U = p.U if p.U is not None else vnorm_mid(p)
            if p.j is None: k, w = p.S.weights(p.P); p.j = (lambda k, w: lambda P: {j: w[:, i] for i, j in enumerate(k)})(k, w)
            M = np.stack([(fn(p.P + d) - fn(p.P - d)) / (2 * e) for d in np.eye(3) * e], 2); I = np.linalg.inv(M); p.N, p.U = unit(np.einsum('nij,ni->nj', I, N)), unit(np.einsum('nij,ni->nj', I, U)); p.P = fn(p.P)
        s.bones = [(n, q, tuple(fn(A3([w]))[0])) for n, q, w in s.bones]; return s
    def add(s, *p): s.parts += [q for x in p for q in (x if isinstance(x, (list, tuple)) else [x])]; return s
    def save(s):
        """One set of arrays: first what is turned over for the other side, then what is not."""
        cols = list(s.pal); out = {k: [] for k in 'PNUCLWIB'}; base = 0; half = 0; halft = 0; big = sorted(((len(p.F), str(p.C[0]), len(p.P)) for p in s.parts), reverse=True); print('  biggest parts:', ', '.join(f'{c} {t}' for t, c, _ in big[:6]), f'and {len(big) - 6} more with', sum(b[0] for b in big[6:]))
        for mir in (True, False):
            for p in (q for q in s.parts if q.mir == mir):
                U = p.U if p.U is not None else vnorm_mid(p); n = len(p.P)
                N = p.N if p.N is not None else (p.S.grad(p.P, p.e) if p.S is not None and p.j is None else U)
                if p.mid is not None: N = N.copy(); U = U.copy(); N[p.mid, 0] = 0; U[p.mid, 0] = 0; N, U = unit(N), unit(U)
                W = np.zeros((n, len(s.bones)))
                if p.j is None: k, w = p.S.weights(p.P); [W.__setitem__((slice(None), s.J[j]), w[:, i]) for i, j in enumerate(k)]
                elif callable(p.j): [W.__setitem__((slice(None), s.J[j]), w) for j, w in p.j(p.P).items()]
                else: W[:, s.J[p.j]] = 1
                if p.mid is not None and mir:                                   # on the seam both sides pull alike
                    X = W.copy(); [X.__setitem__((slice(None), s.J[j]), W[:, s.J[other(j)]]) for j in s.J if other(j) in s.J]; W[p.mid] = (W + X)[p.mid] / 2
                L = np.zeros(n) if p.flat else (p.L if p.L is not None else np.ones(n)) * p.line * (p.thin(p.P) if p.thin else 1); key, vi, idx = {}, [], []; fi = [cols.index(c) for c in p.C]
                for f, c in zip(p.F, fi):
                    for v in f:
                        if (v, c) not in key: key[(v, c)] = len(vi); vi.append((v, c))
                        idx.append(key[(v, c)])
                vi = np.array(vi); v = vi[:, 0]; [out[k].append(x) for k, x in zip('PNUCLWI', (p.P[v], N[v], U[v], vi[:, 1], L[v], W[v], np.array(idx) + base))]; base += len(v)
            if mir: half = base; halft = sum(len(i) for i in out['I']) // 3
        A = {k: np.concatenate(v) for k, v in out.items() if v}; np.savez(os.path.join(WORK, s.name + '.npz'), half=half, halft=halft, **A); import json; lit = s.meta.pop('lit', None); s.meta.update(lit=[lit.get(c, 0) for c in cols]) if lit else None; json.dump(dict(name=s.name, bones=s.bones, pal=[s.pal[c] for c in cols], **s.meta), open(os.path.join(WORK, s.name + '.json'), 'w')); print(f'{s.name}: {base} points ({half} mirrored), {len(A["I"]) // 3} triangles packed, {(halft + len(A["I"]) // 3)} drawn')
def vnorm_mid(p):
    N = vnorm(p.P, p.F)
    if p.mid is not None: N[p.mid, 0] = 0; N = unit(N)
    return N
def rig(*b):
    """Joints as (name, parent, place). A name with a 1 for its second letter gets its other side. Places 3 and 6 in the list are kept for ears or lids: the people's shader treats what hangs on them as arms."""
    b = [q for n, p, w in b for q in ([(n, p, w)] if n[1:2] != '1' else [(n, p, w), (other(n), other(p), (-w[0], w[1], w[2]))])]; at = [q[2] for q in b if q[0] == 'body'][0]; D = {q[0]: q for q in b}; pair = 'e' if 'e1' in D else 'k' if 'k1' in D else None; no = lambda i: (f'_{i}', 'body', at); out = []
    pop = lambda n, i: D.pop(n) if n in D else no(i)
    out = [pop('body', 0), pop('neck', 1), pop('head', 2), pop(f'{pair}1', 3), pop('rump', 4), no(5), pop(f'{pair}2', 6), no(7)]; return out + list(D.values())
def eye(S, c, out, r, iris, ry=None, up=(0, 1, 0), j='head', pupil='slit', lid=0., droop=0., white=None, lift=.0016, look=(0., 0.), size=.86, lash=.17, dark='ink', lidj=None, lidc='base', glint=1., rim=.10, front=1):
    """A drawn eye on the swelling already sculpted at c, laid in thin layers so it reads from the side and from in front: dark rim, white, iris with its upper part in shade, pupil, two lights and a heavy upper lid.
    lid: how far the upper lid is lowered (0 to 1). droop: tilts the lid down towards the back. front: 1 if the nose is towards +right of the drawing. lidj: the joint that swells a hidden lid for a blink."""
    ry = ry or r; n = 28; a = np.arange(n) / n * 2 * np.pi; top = 1 - 2 * lid; O = []; N = unit(unit(out) * .30 + A3([0, .9, .15])); f = front
    def clip(q, k=0.):                                                          # nothing of the ball shows over the lid
        t = ry * top + droop * ry * q[:, 0] / r * f + k; q = q.copy(); q[:, 1] = np.minimum(q[:, 1], t); return q
    ring = lambda kx, ky, dx=0., dy=0.: np.stack([np.cos(a) * r * kx + dx, np.sin(a) * ry * ky + dy], 1); L = lambda s, col, l, rings=2: O.append(decal(S, c, out, up, s, col, lift * l, rings, N=N, j=j))
    dx, dy = look[0] * r * f, look[1] * ry; k = size if white else 1.
    L(clip(ring(1 + rim, 1 + rim), rim * ry), dark, 1); 
    if white: L(clip(ring(1, 1)), white, 2)
    L(clip(ring(k, k, dx, dy)), iris[0], 3); q = ring(k * .96, k * .96, dx, dy); q[:, 1] = np.maximum(q[:, 1], dy + ry * k * (.10 + .16 * np.cos(a) ** 2)); L(clip(q), iris[1], 4)
    p = {'slit': (.20, .70), 'bar': (.60, .24), 'round': (.44, .44), 'big': (.66, .66)}[pupil]; L(clip(ring(p[0] * k / .86, p[1] * k / .86, dx, dy)), dark, 5)
    hy = min(.42, top - .30); L(oval(r * .19 * glint, ry * .21 * glint, 10, c=(dx + f * r * .30, dy + ry * hy)), 'light', 6, 1); L(oval(r * .09 * glint, ry * .09 * glint, 8, c=(dx - f * r * .26, dy - ry * .36)), 'light', 6, 1)
    x = np.linspace(-1.16, 1.16, 13); arc = np.sqrt(np.maximum(0, 1.35 - x ** 2)) * ry * .98; y0 = np.minimum(arc, ry * top + droop * ry * x * f); th = lash * ry * (1 - np.abs(x / 1.16) ** 3 * .75) * (1 + .35 * -x * f); L(np.vstack([np.stack([x * r, y0 + th], 1), np.stack([x * r, y0 - th * .55], 1)[::-1]]), dark, 7, 1)
    if lidj: g = S.grad(S.snap((A3(c) + unit(out) * r)[None], 3), .02)[0]; O.append(decal(S, c, out, up, ring(1.12, 1.12), lidc, .0008, 3, N=g, j=lidj)); x = np.linspace(-1.02, 1.02, 11); y = -np.sqrt(np.maximum(0, 1.2 - x ** 2)) * ry * .50; w = .10 * ry * (1 - np.abs(x) ** 3 * .7); O.append(decal(S, c, out, up, np.vstack([np.stack([x * r, y + w], 1), np.stack([x * r, y - w], 1)[::-1]]), dark, .0030, 1, N=N, j=lidj))
    return O
