"""Shapes for effects: a field is built on a grid out of balls, tubes and shells, OpenVDB turns it into a mesh, Blender thins it out,
and each point gets a normal taken from a softened copy of the field and two painted values. pack() writes src/models/fx.<name>.data.ts,
which src/models/flip.ts reads. Axes are the game's: z the way it flies, y up, metres."""
import os, base64, zlib, math
import numpy as np, bpy, openvdb
HERE = os.path.dirname(os.path.abspath(__file__)); F32 = np.float32
def h(*k):
    """A number from 0 to 1 that is always the same for the same key."""
    v = 0.0
    for i, q in enumerate(k): v += math.sin((q + 1.37 * i + .71) * (91.7 + 37.3 * i)) * 4758.5
    return v - math.floor(v)
class Field:
    def __init__(s, lo, hi, vox):
        s.lo = np.array(lo, float); s.vox = vox; s.n = np.ceil((np.array(hi, float) - s.lo) / vox).astype(int) + 1
        s.ax = [(s.lo[k] + vox * np.arange(s.n[k])).astype(F32) for k in range(3)]; s.d = np.full(s.n, 9., F32); s.warp = None; s.one = s.two = None # with seams(): how near the nearest shape is, and the next
    def seams(s): s.one = np.full(s.n, 9., F32); s.two = np.full(s.n, 9., F32)
    def box(s, a, b):
        i0 = [max(0, int((a[k] - s.lo[k]) / s.vox)) for k in range(3)]; i1 = [min(s.n[k], int((b[k] - s.lo[k]) / s.vox) + 2) for k in range(3)]
        sl = tuple(slice(i0[k], max(i0[k], i1[k])) for k in range(3)); return sl
    def pts(s, sl):
        X, Y, Z = np.meshgrid(*[s.ax[k][sl[k]] for k in range(3)], indexing='ij')
        if s.warp is not None: X = X + s.warp[0][sl]; Y = Y + s.warp[1][sl]; Z = Z + s.warp[2][sl]
        return X, Y, Z
    def put(s, sl, v, k=0., cut=False):
        o = s.d[sl]
        if s.one is not None and not cut: a, b = s.one[sl], s.two[sl]; s.two[sl] = np.minimum(b, np.maximum(a, v)); s.one[sl] = np.minimum(a, v)
        if cut: o = -o
        if k > 0: q = np.clip(.5 + .5 * (o - v) / k, 0, 1); r = o + (v - o) * q - k * q * (1 - q)
        else: r = np.minimum(o, v)
        s.d[sl] = -r if cut else r
    def ball(s, c, r, k=0., sq=(1, 1, 1), cut=False):
        """A ball, squeezed by `sq` along the axes."""
        m = max(r) if hasattr(r, '__len__') else r * max(sq); pad = m + k + .12; sl = s.box([c[i] - pad for i in range(3)], [c[i] + pad for i in range(3)]); X, Y, Z = s.pts(sl)
        q = np.sqrt(((X - c[0]) / sq[0]) ** 2 + ((Y - c[1]) / sq[1]) ** 2 + ((Z - c[2]) / sq[2]) ** 2); s.put(sl, (q - r) * min(sq), k, cut)
    def tube(s, P, R, k=0., flat=1., side=(0, 1, 0), cut=False):
        """A tube through the points P with a radius R at each. flat under 1 presses it to a ribbon that is thin along `side`."""
        P = np.asarray(P, float); R = np.asarray(R, float); pad = R.max() + k + .10; sl = s.box(P.min(0) - pad, P.max(0) + pad)
        if min(q.stop - q.start for q in sl) <= 0: return
        X, Y, Z = s.pts(sl); best = np.full(X.shape, 9., F32); sd = np.asarray(side, float); sd /= np.linalg.norm(sd)
        for a, b, ra, rb in zip(P[:-1], P[1:], R[:-1], R[1:]):
            e = b - a; L = max(float(e @ e), 1e-9); t = np.clip(((X - a[0]) * e[0] + (Y - a[1]) * e[1] + (Z - a[2]) * e[2]) / L, 0, 1); dx, dy, dz = X - a[0] - e[0] * t, Y - a[1] - e[1] * t, Z - a[2] - e[2] * t
            r = ra + (rb - ra) * t; q2 = dx * dx + dy * dy + dz * dz
            if flat < 1: w = dx * sd[0] + dy * sd[1] + dz * sd[2]; q2 = q2 + w * w * (1 / flat ** 2 - 1); v = (np.sqrt(q2) - r) * (.5 + .5 * flat)
            else: v = np.sqrt(q2) - r
            best = np.minimum(best, v)
        s.put(sl, best, k, cut)
    def lick(s, a, b, c, w, k=.04, m=.3, flat=1., side=(0, 1, 0), n=14, tip=.004, cut=False, root=None):
        """One tongue from a over b to c (a curve), fat at a share m of the way and pointed at the end. root: how thick it starts."""
        t = np.linspace(0, 1, n)[:, None]; a, b, c = (np.asarray(q, float) for q in (a, b, c)); P = (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c; u = t[:, 0]
        up = np.sqrt(np.clip(1 - (1 - np.clip(u / m, 0, 1)) ** 2, 0, 1)); r0 = root if root is not None else tip / w
        R = w * np.where(u < m, r0 + (1 - r0) * up, 1 - np.clip((u - m) / (1 - m), 0, 1) ** 1.55); s.tube(P, np.maximum(R, tip), k, flat, side, cut)
    def hook(s, a, d, side, l, w, curl, k=.04, m=.25, root=.85, flat=1., pw=1.5, lift=(0, 0, 0), n=20, tip=.004, end=1.4, sway=0.):
        """One flame or finger of water that sets out from a along d and curls over towards `side` by `curl` radians, more and more as it goes. lift: how far its end is carried off. sway: it bends the other way first. Gives back its line."""
        a, d, side, lift = (np.asarray(q, float) for q in (a, d, side, lift)); d = d / np.linalg.norm(d); side = side - d * (side @ d); side /= max(np.linalg.norm(side), 1e-9); u = np.linspace(0, 1, n); th = curl * u ** pw - sway * np.sin(np.pi * u) * np.sign(curl); v = d[None] * np.cos(th)[:, None] + side[None] * np.sin(th)[:, None]
        P = a + np.concatenate([np.zeros((1, 3)), np.cumsum((v[1:] + v[:-1]) / 2, 0)]) * l / (n - 1) + lift[None] * (u * u)[:, None]; up = np.sqrt(np.clip(1 - (1 - np.clip(u / m, 0, 1)) ** 2, 0, 1)); R = w * np.where(u < m, root + (1 - root) * up, 1 - np.clip((u - m) / (1 - m), 0, 1) ** end); s.tube(P, np.maximum(R, tip), k, flat, np.cross(d, side)); return P
def noise(F, f, seed, off=(0, 0, 0)):
    """Smooth noise from -1 to 1 on the grid of F; f = how many lumps to a metre, one number or one for each axis."""
    f = np.broadcast_to(np.asarray(f, float), 3); rs = np.random.RandomState(int(seed * 977) % 100003); tab = rs.rand(32, 32, 32).astype(F32) * 2 - 1; ix = []
    for k in range(3): q = F.ax[k] * f[k] + off[k] + 40; i = np.floor(q).astype(int); t = (q - i).astype(F32); ix.append((i % 32, (i + 1) % 32, t * t * (3 - 2 * t)))
    (x0, x1, tx), (y0, y1, ty), (z0, z1, tz) = ix; g = lambda a, b, c: tab[np.ix_(a, b, c)]; tx, ty, tz = tx[:, None, None], ty[None, :, None], tz[None, None, :]
    a = g(x0, y0, z0) * (1 - tx) + g(x1, y0, z0) * tx; b = g(x0, y1, z0) * (1 - tx) + g(x1, y1, z0) * tx; c = g(x0, y0, z1) * (1 - tx) + g(x1, y0, z1) * tx; d = g(x0, y1, z1) * (1 - tx) + g(x1, y1, z1) * tx
    return (a * (1 - ty) + b * ty) * (1 - tz) + (c * (1 - ty) + d * ty) * tz
def flow(P, f, seed):
    """The same kind of noise at the points P, 0 to 1: painted into a drawing, its middle line gives strokes that run whichever way f is small."""
    rs = np.random.RandomState(int(seed * 977) % 100003); tab = rs.rand(32, 32, 32) * 2 - 1; q = P * np.asarray(f, float) + 40; i = np.floor(q).astype(int); t = q - i; t = t * t * (3 - 2 * t); o = 0
    for x in (0, 1):
        for y in (0, 1):
            for z in (0, 1): o = o + tab[(i[:, 0] + x) % 32, (i[:, 1] + y) % 32, (i[:, 2] + z) % 32] * (t[:, 0] if x else 1 - t[:, 0]) * (t[:, 1] if y else 1 - t[:, 1]) * (t[:, 2] if z else 1 - t[:, 2])
    return .5 + .5 * o
def soften(a, r):
    """Blur by about r cells, three boxes in a row."""
    w = max(1, int(round(r)))
    for _ in range(3):
        for k in range(3):
            p = np.concatenate([np.repeat(np.take(a, [0], k), w + 1, k), a, np.repeat(np.take(a, [-1], k), w, k)], k); c = np.cumsum(p, k, dtype=np.float64); n = a.shape[k]
            a = ((np.take(c, range(2 * w + 1, 2 * w + 1 + n), k) - np.take(c, range(0, n), k)) / (2 * w + 1)).astype(F32)
    return a
def at(F, a, P):
    """The value of grid a at the points P."""
    q = np.clip((P - F.lo) / F.vox, 0, np.array(F.n) - 1.001); i = q.astype(int); t = q - i; o = 0
    for x in (0, 1):
        for y in (0, 1):
            for z in (0, 1): o = o + a[i[:, 0] + x, i[:, 1] + y, i[:, 2] + z] * (t[:, 0] if x else 1 - t[:, 0]) * (t[:, 1] if y else 1 - t[:, 1]) * (t[:, 2] if z else 1 - t[:, 2])
    return o
def mesh(F, count, soft=.05, thick=.16, paint=None, small=.0004):
    """Field to drawing: P points, N normals, T triangles, A two painted values. count: about how many points to keep. thick: over what width a body counts as thick.
    paint(P, N, th) gives the two values; without it they are the thickness and nought. Crumbs of less than `small` cubic metres are dropped."""
    d = soften(F.d, .6) if soft else F.d; b = F.d.copy(); b[[0, -1]] = b[:, [0, -1]] = b[:, :, [0, -1]] = 1.; g = openvdb.FloatGrid(4.); g.copyFromArray(np.clip(b, -4, 4).astype(F32)); g.transform = openvdb.createLinearTransform(voxelSize=F.vox)
    V, tr, qd = g.convertToPolygons(isovalue=0.0, adaptivity=0.0); V = V + F.lo; f3 = [tuple(q[::-1]) for q in tr.tolist()] + [tuple(q[::-1]) for q in qd.tolist()]
    me = bpy.data.meshes.new('d'); me.from_pydata(V.tolist(), [], f3); ob = bpy.data.objects.new('d', me); bpy.context.scene.collection.objects.link(ob); m = ob.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = 3
    m = ob.modifiers.new('t', 'TRIANGULATE'); m = ob.modifiers.new('k', 'DECIMATE'); m.ratio = min(1., count / max(len(V), 1)); m.use_collapse_triangulate = True
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P = np.empty(len(ev.vertices) * 3, F32); ev.vertices.foreach_get('co', P); P = P.reshape(-1, 3).astype(float); T = np.empty(len(ev.loop_triangles) * 3, np.int32); ev.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    # loose crumbs away
    lab = np.arange(len(P))
    while True:
        l2 = lab.copy(); m3 = lab[T].min(1)
        for k in range(3): np.minimum.at(l2, T[:, k], m3)
        l2 = l2[l2]
        if (l2 == lab).all(): break
        lab = l2
    vol = np.zeros(len(P)); np.add.at(vol, lab[T[:, 0]], np.einsum('ij,ij->i', P[T[:, 0]], np.cross(P[T[:, 1]], P[T[:, 2]])) / 6)
    if vol.sum() < 0: T = T[:, ::-1]; vol = -vol
    T = T[vol[lab[T[:, 0]]] > small]; use = np.unique(T); re = -np.ones(len(P), int); re[use] = np.arange(len(use)); P = P[use]; T = re[T]
    s = soften(F.d, soft / F.vox); G = np.stack(np.gradient(s, F.vox), -1); N = np.stack([at(F, G[..., k], P) for k in range(3)], 1); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    # where the softened field points into the body (thin sheets), the mesh's own normal is right
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); M = np.zeros_like(P)
    for k in range(3): np.add.at(M, T[:, k], fn)
    M /= np.maximum(np.linalg.norm(M, axis=1, keepdims=True), 1e-12); q = (N * M).sum(1, keepdims=True); w = np.clip(.85 - q, 0, .6); N = N * (1 - w) + M * w; N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    F.crease = np.clip((at(F, soften((F.d < 0).astype(F32), .055 / F.vox), P) - .545) / .16, 0, 1) # 1 in the groove where two shapes meet, 0 on anything flat or round
    F.seam = np.clip(1 - at(F, F.two - F.one, P) / .055, 0, 1) if F.one is not None else 0 * F.crease # 1 on the line where one shape ends and the next begins
    ins = soften((F.d < 0).astype(F32), thick / F.vox); th = np.clip(at(F, ins, P) / .38, 0, 1); A = np.stack([th, th * 0], 1) if paint is None else np.clip(np.stack(paint(P, N, th), 1), 0, 1)
    return P, N, T, A
def order(T, n):
    """Neighbours one after the other, so that the list packs small."""
    ed = {}
    for i, t in enumerate(T):
        for k in range(3): ed.setdefault((min(t[k], t[(k + 1) % 3]), max(t[k], t[(k + 1) % 3])), []).append(i)
    done = np.zeros(len(T), bool); out = []
    for s in range(len(T)):
        if done[s]: continue
        st = [(s, None)]
        while st:
            i, e = st.pop()
            if done[i]: continue
            done[i] = True; t = T[i]; k0 = 0
            if e is not None:
                for k in range(3):
                    if t[k] not in e: k0 = (k + 1) % 3
            t = (t[k0], t[(k0 + 1) % 3], t[(k0 + 2) % 3]); out.append(t)
            for k in (0, 2, 1):
                q = (min(t[k], t[(k + 1) % 3]), max(t[k], t[(k + 1) % 3]))
                for j in ed[q]:
                    if not done[j]: st.append((j, q))
    return out
def pack(name, frames, note=''):
    """Writes the drawings as one string."""
    lo = np.min([f[0].min(0) for f in frames], 0) - 1e-3; hi = np.max([f[0].max(0) for f in frames], 0) + 1e-3; Ps, Is, Ns, As, F = [], [], [], [], []
    for P, N, T, A in frames:
        new = -np.ones(len(P), int); seq = []; ix = []
        for t in order(T, len(P)):
            for v in t:
                if new[v] < 0: new[v] = len(seq); seq.append(v); ix.append(0)
                else: ix.append(len(seq) - new[v])
        seq = np.array(seq); q = np.round((P[seq] - lo) / (hi - lo) * 1023).astype(np.int64) * 4 # ten bits are enough for a flame and pack a good deal smaller
        q = np.minimum(q, 4095); Ps.append(np.diff(q, axis=0, prepend=np.zeros((1, 3), np.int64)) & 4095); Is.append(np.array(ix)); m = N[seq] / np.abs(N[seq]).sum(1, keepdims=True); x, y, z = m.T; f = z < 0
        X = np.where(f, (1 - np.abs(y)) * np.where(x < 0, -1, 1), x); Y = np.where(f, (1 - np.abs(x)) * np.where(y < 0, -1, 1), y); Ns.append(np.clip(np.round((np.stack([X, Y], 1) * .5 + .5) * 85) * 3, 0, 255)); As.append(np.round(A[seq] * 85) * 3); F.append([len(seq), len(T)]); assert len(seq) < 65000
    Pq = np.concatenate(Ps); I = np.concatenate(Is); two = lambda a: (a & 255).astype(np.uint8).tobytes() + (a >> 8).astype(np.uint8).tobytes()
    raw = b''.join([two(Pq[:, k]) for k in range(3)] + [two(I)] + [np.concatenate(Ns)[:, k].astype(np.uint8).tobytes() for k in (0, 1)] + [np.concatenate(As)[:, k].astype(np.uint8).tobytes() for k in (0, 1)]); z = base64.b64encode(zlib.compress(raw, 9)).decode()
    r = lambda a: [round(float(q), 4) for q in a]; dst = os.path.join(HERE, '..', '..', '..', 'src', 'models', f'fx.{name}.data.ts')
    # the box is written rounded, so the points must be read back with the very same numbers
    open(dst, 'w').write(f"// Made by tools/blender/fx/{name}.py. Do not edit by hand.{' ' + note if note else ''}\nexport const {name.upper()} = {{ f: {str(F).replace(' ', '')}, lo: {r(lo)}, hi: {r(hi)}, z: '{z}' }};\n"); print(f'{name}: {len(frames)} drawings, {len(Pq)} points, {sum(f[1] for f in F)} triangles, {len(z) // 1024} KB; each', [f[0] for f in F])
