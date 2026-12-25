"""Tools for cutting clothes: rays against the body, tubes round a limb, pieces cut from the body's own surface, and folds that are
sculpted by hand as strokes. A stroke is a line on the cloth: a ridge along it, a hollow beside it, both running out to nothing."""
from common import *
from mathutils import Vector
from mathutils.bvhtree import BVHTree
PAL = dict(skin=0, hair=1, hair2=2, coat=3, lining=4, trim=5, under=6, sash=7, pants=8, wrap=9, boot=10, sole=11, scarf=12, stripe=13, tube=14, brass=15, strap=16, line=17)
class Surf:
    """A surface to measure against. With W it also says how each point of it moves."""
    def __init__(s, P, F, W=None): s.P, s.F, s.W = P, tris4(F) if not isinstance(F, list) else F, W; s.t = BVHTree.FromPolygons([tuple(p) for p in P], s.F)
    def ray(s, o, d, far=2.0):
        h = s.t.ray_cast(Vector(o), Vector(d), far); return h[3] if h[0] is not None else None
    def near(s, p): c, n, i, d = s.t.find_nearest(Vector(p)); return np.array(c), np.array(n), i, d
    def weights(s, pts):
        o = np.zeros((len(pts), s.W.shape[1]))
        for k, p in enumerate(pts):
            c, _, i, _ = s.near(p); f = list(s.F[i]); w = 1 / np.maximum(np.linalg.norm(s.P[f] - c, axis=1), 1e-5) ** 2; o[k] = (s.W[f] * w[:, None]).sum(0) / w.sum()
        return o
    def clear(s, pts, gap):
        """Pushes points that are inside, or nearer than `gap`, out to that distance."""
        q = np.array(pts, float)
        for k, p in enumerate(q):
            c, n, _, _ = s.near(p); e = (p - c) @ n
            if e < gap: q[k] = p + n * (gap - e)
        return q
def body(parts=None):
    d = np.load(work('figure.npz')); F = d['F']
    return Surf(d['P'], F if parts is None else F[np.isin(d['tag'], parts)], d['W'])
def grid(G, closed=True, flip=False):
    """Faces of a sheet of points, row by row. Closed: the last column joins the first."""
    r, c = G.shape[:2]; F = []; 
    for i in range(r - 1):
        for j in range(c if closed else c - 1): a, b = i * c + j, i * c + (j + 1) % c; f = (a, b, b + c, a + c); F.append(f[::-1] if flip else f)
    return G.reshape(-1, 3), np.array(F)
def tube(o, ax, up, rows, n, r, a0=0):
    """Rows of a tube: o a point of the axis, ax its direction, rows distances along it, r(i, angle, start, direction) the radius."""
    ax = np.array(ax, float); ax /= np.linalg.norm(ax); u = np.cross(ax, up); u /= np.linalg.norm(u); v = np.cross(u, ax); G = np.zeros((len(rows), n, 3)); A = a0 + np.arange(n) / n * 2 * np.pi
    for i, s in enumerate(rows):
        c = np.array(o) + ax * s
        for j, a in enumerate(A): d = u * np.cos(a) + v * np.sin(a); G[i, j] = c + d * r(i, a, c, d)
    return G, A
def join(*parts):
    """Several (P, F, C) into one."""
    P, F, C, b = [], [], [], 0
    for p, f, c in parts:
        f = np.array([list(x) + [-1] * (4 - len(x)) for x in f]); P.append(p); F.append(np.where(f >= 0, f + b, -1)); C.append(np.full(len(f), c) if np.isscalar(c) else np.asarray(c)); b += len(p)
    return np.concatenate(P), np.concatenate(F), np.concatenate(C)
def normals(P, F):
    t = np.array([x for f in tris4(F) for x in ([f] if len(f) == 3 else [(f[0], f[1], f[2]), (f[0], f[2], f[3])])]); c = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, t[:, k], c)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
def edges(F):
    E = set()
    for f in tris4(F):
        for i in range(len(f)): p, q = f[i], f[(i + 1) % len(f)]; E.add((min(p, q), max(p, q)))
    return np.array(sorted(E))
def curve(pts, n=24):
    p = np.array(pts, float); 
    if len(p) == 2: return p[0] + (p[1] - p[0]) * np.linspace(0, 1, n)[:, None]
    q = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]]); o = []
    for t in np.linspace(0, len(p) - 1 - 1e-6, n):
        i = int(t); u = t - i; a, b, c, d = q[i:i + 4]; o.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(o)
def strokes(P, N, L, depth=1.0):
    """How far each point rises for a list of strokes (points, width, height[, lean]). The points of a stroke need only be near the cloth."""
    h = np.zeros(len(P)); v = np.zeros(len(P))
    for st in L:
        pts, w, g = st[:3]; lean = st[3] if len(st) > 3 else .35; c = curve(pts); d = np.linalg.norm(P[:, None] - c[None], axis=2); k = d.argmin(1); near = d[np.arange(len(P)), k] < w * 4.5; i = np.where(near)[0]
        if not len(i): continue
        k = k[i]; T = np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); q = P[i] - c[k]; t = k / (len(c) - 1); S = np.cross(N[i], T[k]); S /= np.maximum(np.linalg.norm(S, axis=1, keepdims=True), 1e-9); u = (q * S).sum(1) / w; al = (q * T[k]).sum(1) / w; off = np.linalg.norm(q - (q * S).sum(1)[:, None] * S - (q * T[k]).sum(1)[:, None] * T[k], axis=1); ok = (off < .05) & ((q * T[k]).sum(1) ** 2 < (1.6 * w) ** 2)
        tp = np.sin(np.pi * np.clip(t, 0, 1) ** (.62 if st[4:] == () else st[4])) ** .8 * np.exp(-np.maximum(np.abs(al) - .3, 0) ** 2 * 3); a = u - lean * np.sign(u) * 0; ridge = np.where(a > 0, np.exp(-(a / .72) ** 2), np.exp(-(a / (.72 + lean)) ** 2)); hol = np.exp(-((a - 1.25) / .62) ** 2)
        e = (ridge - .62 * hol) * tp * ok; h[i] += g * e * depth; v[i] = np.maximum(v[i], hol * tp * ok)
    return h, v
def ink(v, lo=.30, hi=.80):
    """The hollow beside a fold as painted shade: it stays dark wherever the light stands."""
    return np.clip((v - lo) / (hi - lo), 0, 1)
def rim(P, F, C, depth, inward, col=None):
    """Turns every open edge in: a strip `depth` long, so cloth has a thickness and its edge an outline. inward(points) gives the direction."""
    cnt = {}
    for k, f in enumerate(tris4(F)):
        for i in range(len(f)): p, q = f[i], f[(i + 1) % len(f)]; cnt.setdefault((min(p, q), max(p, q)), []).append((p, q, k))
    B = [v[0] for v in cnt.values() if len(v) == 1]; vs = sorted({x for p, q, _ in B for x in (p, q)}); ix = {v: len(P) + i for i, v in enumerate(vs)}; Q = P[vs] + inward(np.array(vs)) * depth
    F2 = [(q, p, ix[p], ix[q]) for p, q, _ in B]; C2 = [C[k] if col is None else col for _, _, k in B]; return np.concatenate([P, Q]), np.concatenate([F, np.array(F2)]), np.concatenate([C, C2]), np.array(vs)
def calm_normals(P, F, it=6, k=.6):
    """Normals for shading: those of a smoothed copy, mixed in, so that small dents never break the light into tiles."""
    E = edges(F); n = len(P); return (lambda v: v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-9))(smooth_field(normals(P, F), E, n, it, .5) * k + normals(P, F) * (1 - k))
def save(name, P, F, C, W, **k): np.savez(work(name + '.npz'), P=P, F=F, C=np.asarray(C), W=W, **k); print(f'{name}: {len(P)} points, {len(F)} faces, y {P[:, 2].min():.3f} to {P[:, 2].max():.3f}')
def waist(P, W):
    """Round the waist everything turns as the sash does, whatever the skin under it would do: otherwise the coat comes out through the sash as soon as the hips are tilted."""
    ch = np.interp(P[:, 2] - JP['hips'][2], [.05, .15], [.20, .88]); k = 1 - sstep(1.02, 1.09, P[:, 2]); V = np.zeros_like(W); V[:, J['chest']] = ch; V[:, J['hips']] = 1 - ch; return W + (V - W) * k[:, None]
def voxel(P, F, size, it=2, name='v'):
    """One skin round everything that overlaps."""
    o = new_mesh(name, P, tris4(F)); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = size; m.adaptivity = 0; dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg).to_mesh(); co = coords(e); Q = quads(e) if all(p.loop_total == 4 for p in e.polygons) else np.array([list(p.vertices) + [-1] * (4 - p.loop_total) for p in e.polygons]); bpy.data.objects.remove(o); co = smooth_field(co, edges(Q), len(co), it, .5); return co, Q
B2 = lambda x, y, z: np.array([x, -z, y])                                  # a point given in the game's axes
def snap(P, F, f, size, dirs=None):
    """Moves the points nearest to the line f = 0 onto it, so that a colour that ends there has a clean edge. f gives a distance."""
    v = f(P); k = np.abs(v) < size * .52; e = 1e-4; g = np.stack([(f(P + np.eye(3)[i] * e) - v) / e for i in range(3)], 1); N = normals(P, F); g -= N * (g * N).sum(1, keepdims=True); g /= np.maximum((g * g).sum(1, keepdims=True), .05); Q = P.copy(); Q[k] -= (g * v[:, None])[k]; return Q
def ribbon(path, surf, w, th, col, n=60, line=.0015, lift=0., rows=None, ends=True, smooth=3):
    """A band sewn on: a flat strip with a soft edge and a line of ink on both sides, lying on the surface all along."""
    c = curve(path, n) if len(path) < n else np.array(path); w = np.broadcast_to(np.array(w, float), (len(c),)); q = []; nn = []
    for p in c: a, m, _, _ = surf.near(p); q.append(a); nn.append(m)
    q, nn = np.array(q), np.array(nn)
    for _ in range(smooth): nn[1:-1] = (nn[:-2] + nn[1:-1] * 2 + nn[2:]) / 4; q[1:-1] = (q[:-2] + q[1:-1] * 2 + q[2:]) / 4
    nn /= np.linalg.norm(nn, axis=1, keepdims=True); T = np.gradient(q, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); S = np.cross(nn, T); S /= np.linalg.norm(S, axis=1, keepdims=True); G = np.zeros((len(c), 9, 3))
    for i in range(len(c)):
        for j, (u, h) in enumerate(((-w[i] - line, .0004), (-w[i], .0012), (-w[i] + .0010, th * .85), (-w[i] * .5, th), (0, th * 1.06), (w[i] * .5, th), (w[i] - .0010, th * .85), (w[i], .0012), (w[i] + line, .0004))): p = q[i] + S[i] * u; a, m, _, d = surf.near(p); G[i, j] = (a if d < .012 else p) + nn[i] * (h + lift)
    P, F = grid(G, False); C = np.tile([PAL['line'], *[PAL[col]] * 6, PAL['line']], len(c) - 1); N = normals(P, F); o = (N * np.repeat(nn, 9, 0)).sum(1).mean() < 0; return P, (F[:, ::-1] if o else F), C
def subdivided(P, F, W, times=1):
    o = new_mesh('s', P, tris4(F)); g = [o.vertex_groups.new(name=str(k)) for k in range(W.shape[1])]
    for k in range(W.shape[1]):
        for i in np.where(W[:, k] > .001)[0]: g[k].add([int(i)], float(W[i, k]), 'REPLACE')
    m = o.modifiers.new('s', 'SUBSURF'); m.levels = times; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); p = coords(e); f = np.array([list(x.vertices) + [-1] * (4 - x.loop_total) for x in e.polygons]); w = np.zeros((len(p), W.shape[1]))
    for v in e.vertices:
        for x in v.groups: w[v.index, x.group] = x.weight
    bpy.data.objects.remove(o); return p, f, w / np.maximum(w.sum(1, keepdims=True), 1e-9)
def cut(P, F, W, planes):
    """Cuts a sheet with planes (point, normal) and keeps the side the normals point away from. `planes` may name a test for which faces they touch."""
    import bmesh
    bm = bmesh.new(); [bm.verts.layers.float.new(f'w{k}') for k in range(W.shape[1])]; lay = [bm.verts.layers.float[f'w{k}'] for k in range(W.shape[1])]; vs = [bm.verts.new(p) for p in P]
    for v, w in zip(vs, W):
        for k in np.where(w > .001)[0]: v[lay[k]] = float(w[k])
    for f in tris4(F):
        try: bm.faces.new([vs[i] for i in f])
        except ValueError: pass
    for pl in planes:
        o, n = np.array(pl[0], float), np.array(pl[1], float); n /= np.linalg.norm(n); test = pl[2] if len(pl) > 2 else (lambda c: True); fs = [f for f in bm.faces if test(np.array(f.calc_center_median()))]; geo = list({v for f in fs for v in f.verts}) + list({e for f in fs for e in f.edges}) + fs; bmesh.ops.bisect_plane(bm, geom=geo, dist=1e-6, plane_co=Vector(o), plane_no=Vector(n)); dead = [f for f in bm.faces if test(np.array(f.calc_center_median())) and (np.array(f.calc_center_median()) - o) @ n > 1e-7]; bmesh.ops.delete(bm, geom=dead, context='FACES')
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bm.verts.ensure_lookup_table(); lay = [bm.verts.layers.float[f'w{k}'] for k in range(W.shape[1])]; ix = {v: i for i, v in enumerate(bm.verts)}; p = np.array([v.co[:] for v in bm.verts]); w = np.array([[v[l] for l in lay] for v in bm.verts]); f = np.array([[ix[v] for v in x.verts] + [-1] * (4 - len(x.verts)) for x in bm.faces]); bm.free(); return p, f, w / np.maximum(w.sum(1, keepdims=True), 1e-9)
