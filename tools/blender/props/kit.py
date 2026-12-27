"""Tools for modelling props. Axes are the game's own: x right, y up, z towards the front; one unit is one metre.
A Part collects pieces; every piece is a closed little mesh with a colour, a material and an angle under which its edges are shaded round.
At the end hidden faces are taken out, and how shut-in each corner lies (nooks, undersides, the foot) is baked in as shade, the way a background painter would put it.
Colours: a number is a colour; ('T0', k) is a colour given when the part is placed, times k.
A part with fine=1 stands where one walks right up to it: what is turned or bent in it gets its curves drawn out, with more points round and along, and corners that are meant stay corners. Of what stands about by the dozen (jars, baskets) fine=.5 is enough: half the points, and no outline is off by more than two millimetres."""
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); TAU = math.tau
WORK = os.environ.get('PROPS_WORK', os.path.join(HERE, 'work')); os.makedirs(WORK, exist_ok=True)
WOOD, DARK, IRON, ROPE, STRAW, STONE, PAPER, CREAM = 0x8b6c52, 0x5c483b, 0x55504c, 0xb89f74, 0xc4a565, 0xa39a8c, 0xe9dcc0, 0xf2e6cc
BOARDS = [0x9a7350, 0x8b6646, 0xa67e58, 0x7f5c40]
def dim(c, k):
    if isinstance(c, tuple): return (c[0], round(c[1] * k, 2))
    return sum(max(0, min(255, round(((c >> s) & 255) * k))) << s for s in (16, 8, 0))
def rot(rx=0, ry=0, rz=0): return np.array(Euler((rx, ry, rz), 'ZXY').to_matrix())     # like the game: turn about y last
def lerp(a, b, t): return a + (b - a) * t
def smooth(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def curved(P, corner=45, least=7, most=3):
    """More points along a bent line, on a smooth curve through the old ones. A turn over `corner` degrees stays a corner, a straight stretch stays as it is. Gives the points and, for each stretch, which one of the old it came from."""
    P = np.asarray(P, float); n = len(P); d = np.diff(P, axis=0); L = np.linalg.norm(d, axis=1); u = d / np.maximum(L, 1e-9)[:, None]; turn = np.zeros(n)
    for i in range(1, n - 1): turn[i] = math.degrees(math.acos(max(-1, min(1, float(u[i - 1] @ u[i])))))
    def way(i, k):                                                                                                   # the direction of the curve at point i, for the stretch k beside it
        if i in (0, n - 1) or turn[i] > corner or (turn[i] > 18 and max(L[i - 1], L[i]) > 4 * min(L[i - 1], L[i])): return None        # a short stretch between two long ones is an edge that was taken off, not a curve
        w = u[i - 1] * L[i] + u[i] * L[i - 1]; return w / max(np.linalg.norm(w), 1e-9)
    Q, of = [P[0]], []
    for k in range(n - 1):
        a, b = way(k, k), way(k + 1, k); t0 = turn[k] if a is not None else 0; t1 = turn[k + 1] if b is not None else 0; m = min(most, 1 + int((t0 + t1) / 2 / least)) if L[k] > 1e-6 else 1
        if a is None: a = u[k] if b is None else (2 * (u[k] @ b) * u[k] - b)
        if b is None: b = 2 * (u[k] @ a) * u[k] - a
        for q in range(1, m + 1): t = q / m; Q.append(P[k + 1] if q == m else P[k] * (2 * t ** 3 - 3 * t * t + 1) + a * L[k] * (t ** 3 - 2 * t * t + t) + P[k + 1] * (3 * t * t - 2 * t ** 3) + b * L[k] * (t ** 3 - t * t)); of.append(k)
    return np.array(Q), of
class Part:
    def __init__(s, name, seed=1, ground=False, ao=.9, reach=.5, gutter=.62, fine=0):
        s.fine = fine; s.name, s.r, s.ground, s.ao, s.reach, s.gutter, s.ch, s.st = name, np.random.default_rng(seed), ground, ao, reach, gutter, [], [(np.eye(3), np.zeros(3))]
    # ---- placing
    def push(s, x=0, y=0, z=0, rx=0, ry=0, rz=0, k=1):
        M, t = s.st[-1]; s.st.append((M @ rot(rx, ry, rz) * k, M @ np.array([x, y, z], float) + t)); return s
    def pop(s): s.st.pop(); return s
    def j(s, a): return (s.r.random() - .5) * 2 * a
    def add(s, V, F, col, ang=40, mat=0, keep=False):
        """V points, F faces (any length). col: one colour, or one for each face."""
        M, t = s.st[-1]; V = np.asarray(V, float) @ M.T + t; T, C = [], []; cs = col if isinstance(col, list) else None
        for i, f in enumerate(F):
            for k in range(1, len(f) - 1): T.append((f[0], f[k], f[k + 1])); C.append(cs[i] if cs else col)
        s.ch.append([V, np.array(T, int).reshape(-1, 3), C, ang, mat, keep]); return s
    def bm(s, b, col, ang=40, mat=0, keep=False, layer=None):
        b.verts.index_update(); V = np.array([v.co[:] for v in b.verts]).reshape(-1, 3); F = [[v.index for v in f.verts] for f in b.faces]; c = [col(f) for f in b.faces] if callable(col) else col; b.free(); return s.add(V, F, c, ang, mat, keep)
    # ---- pieces
    def box(s, w, h, d, col, x=0, y=0, z=0, bev=.014, rx=0, ry=0, rz=0, tx=1, tz=1, wob=.35, seg=1, mat=0, ang=50):
        """A piece of timber or stone standing on y: edges taken off, no corner quite true. tx, tz narrow the top."""
        b = bmesh.new(); bmesh.ops.create_cube(b, size=1); q = min(bev, w * .3, h * .3, d * .3)
        for v in b.verts:
            c = v.co; ty = c.y + .5; c.x *= w * lerp(1, tx, ty); c.z *= d * lerp(1, tz, ty); c.y = ty * h; c += Vector((s.j(q * wob), s.j(q * wob), s.j(q * wob)))
        if q > .002: bmesh.ops.bevel(b, geom=b.edges[:], offset=q, segments=seg, affect='EDGES', clamp_overlap=True)
        s.push(x, y, z, rx, ry, rz); s.bm(b, col, ang, mat, keep=bev == 0 and min(w, h, d) > 1); return s.pop()                  # the core of a wall shows through its joints, however small they are
    def beam(s, a, b, w, col, h=None, bev=.014, roll=0, **k):
        """Timber from a to b; w across, h deep."""
        a, b = np.array(a, float), np.array(b, float); d = b - a; L = np.linalg.norm(d); d /= L; ry, rx = math.atan2(d[0], d[2]), -math.asin(max(-1, min(1, d[1]))); h = h or w
        s.push(*a, rx, ry, 0); s.push(0, 0, L / 2, 0, 0, roll); s.box(w, h, L, col, 0, -h / 2, 0, bev, **k); s.pop(); return s.pop()
    def lathe(s, prof, seg, col, x=0, y=0, z=0, ang=60, wob=0, mat=0, sx=1, sz=1, flute=0, a0=0, arc=TAU, bend=None):
        """prof: (radius, height) from the foot up, a radius of 0 closes it. col: one colour or one for each ring of faces. flute: how far every other point is drawn in."""
        if s.fine and seg > 6 and not a0:
            q, of = curved(prof, min(ang, 55), 7 / s.fine); prof = [(max(0, float(r)), float(h)) for r, h in q]; seg = seg if flute else max(seg, round(seg * (1 + .7 * s.fine) / 2) * 2)
            if isinstance(col, list): col = [col[min(k, len(col) - 1)] for k in of]
        n = len(prof); V, F, C = [], [], []; full = arc > TAU - 1e-6; ph = s.r.random(4) * TAU
        for (r, h) in prof:
            for i in range(seg):
                a = a0 + i / (seg if full else seg - 1) * arc; e = bend(a, r, h) if bend else 0; (r_, h_) = e if isinstance(e, tuple) else (r, h + e); q = r_ * (1 + wob * (math.sin(a * 2 + ph[0] + h * 3) + .6 * math.sin(a * 3 + ph[1] - h * 5)) * .5) - (flute * min(1, r / .1) if i % 2 else 0); V.append((math.sin(a) * q * sx, h_, math.cos(a) * q * sz))
        for k in range(n - 1):
            for i in range(seg if full else seg - 1):
                a, b, c, d = k * seg + i, k * seg + (i + 1) % seg, (k + 1) * seg + (i + 1) % seg, (k + 1) * seg + i
                f = [a, b, c, d]; f = f if prof[k][0] > 1e-6 else [a, c, d]; f = f if prof[k + 1][0] > 1e-6 else [a, b, c]
                if prof[k][0] < 1e-6 and prof[k + 1][0] < 1e-6: continue
                F.append(f); C.append(col[min(k, len(col) - 1)] if isinstance(col, list) else col)
        s.push(x, y, z); s.add(V, F, C, ang, mat); return s.pop()
    def tube(s, P, r, seg, col, ang=70, mat=0, cap=True, flat=1, twist=0, lump=0, ref=None):
        """A round bar along points P; r one radius or one for each point. flat squeezes it."""
        P = np.array(P, float); n = len(P); R = np.broadcast_to(np.asarray(r, float), n) if np.ndim(r) else np.full(n, r)
        if s.fine and n > 2 and not lump:
            q, of = curved(np.column_stack([P, R]), 80, 7 / s.fine); P, R, m, was = q[:, :3], q[:, 3], n - 1, seg; n = len(P); seg = max(seg, 6 if R.max() < .02 else round(seg * (1 + .4 * s.fine)))
            if isinstance(col, list): col = [col[min(k * was + i * was // seg, len(col) - 1)] for k in of for i in range(seg)] + col[m * was:]                # one colour a face, then the two ends
        D = np.gradient(P, axis=0); D /= np.maximum(np.linalg.norm(D, axis=1, keepdims=True), 1e-9)
        u = np.array(ref if ref is not None else ([0, 1, 0] if abs(D[0][1]) < .9 else [1, 0, 0]), float); u = u - D[0] * (u @ D[0]); u /= np.linalg.norm(u); V, F = [], []
        for i in range(n):
            u = u - D[i] * (u @ D[i]); u /= np.linalg.norm(u); w = np.cross(D[i], u)
            for k in range(seg): a = k / seg * TAU + twist * i; q = R[i] * (1 + s.j(lump)); V.append(P[i] + (u * math.cos(a) * flat + w * math.sin(a)) * q)
        for i in range(n - 1):
            for k in range(seg): F.append([i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k])
        if cap: F.append([k for k in range(seg)][::-1]); F.append([(n - 1) * seg + k for k in range(seg)])
        return s.add(V, F, col, ang, mat)
    def cyl(s, r0, r1, h, seg, col, x=0, y=0, z=0, rx=0, ry=0, rz=0, bev=.012, ang=50, mat=0, wob=0):
        b = min(bev, h * .3, r0 * .5, r1 * .5); s.push(x, y, z, rx, ry, rz); s.lathe([(0, 0), (r0 - b, 0), (r0, b), (r1, h - b), (r1 - b, h), (0, h)], seg, col, ang=ang, mat=mat, wob=wob); return s.pop()
    def blob(s, r, col, x=0, y=0, z=0, sy=1, sx=1, sz=1, lump=.06, det=1, mat=0, ang=80):
        b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=max(det, 2) if s.fine and r > .02 else det, radius=1)
        for v in b.verts: q = r * (1 + s.j(lump)); v.co = Vector((v.co.x * q * sx, v.co.y * q * sy, v.co.z * q * sz))
        s.push(x, y, z, 0, s.r.random() * TAU); s.bm(b, col, ang, mat); return s.pop()
    def sheet(s, G, col, th=0, ang=60, mat=0):
        """A cloth or board from a grid of points G[i][j]; with a thickness it gets a back and edges, without one it is seen from both sides."""
        G = np.array(G, float); m, n = G.shape[:2]; V = G.reshape(-1, 3); N = np.zeros_like(V); F = [[i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j] for i in range(m - 1) for j in range(n - 1)]; c = col if isinstance(col, list) else [col] * len(F)
        for f in F:
            q = np.cross(V[f[1]] - V[f[0]], V[f[3]] - V[f[0]]); N[f] += q
        N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); k = len(V); W = V - N * max(th, .003); E = []; rim = [i for i in range(n)] + [i * n + n - 1 for i in range(1, m)] + [(m - 1) * n + i for i in range(n - 2, -1, -1)] + [i * n for i in range(m - 2, 0, -1)]
        for a, b in zip(rim, rim[1:] + rim[:1]): E.append([b, a, a + k, b + k])
        s.add(np.concatenate([V, W]), F + [[x + k for x in f[::-1]] for f in F] + (E if th else []), c + c + ([dim(c[0], .8)] * len(E) if th else []), ang, mat); return s
    def slab(s, poly, th, col, x=0, y=0, z=0, rx=0, ry=0, rz=0, bev=.01, ang=45, mat=0):
        """A flat shape cut out of a board: poly are (x, y) going round against the clock, seen from the front."""
        b = bmesh.new(); f = b.faces.new([b.verts.new((p[0], p[1], th / 2)) for p in poly]); g = bmesh.ops.extrude_face_region(b, geom=[f]); 
        for v in [e for e in g['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co.z -= th
        bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); q = [e for e in b.edges if len({round(v.co.z, 5) for v in e.verts}) == 1]
        if bev: bmesh.ops.bevel(b, geom=q, offset=bev, segments=1, affect='EDGES', clamp_overlap=True)
        bmesh.ops.triangulate(b, faces=[f for f in b.faces if len(f.verts) > 4]); s.push(x, y, z, rx, ry, rz); s.bm(b, col, ang, mat); return s.pop()
    def mesh(s, ob, col, ang=60, mat=0):
        me = ob.data; return s.add([v.co[:] for v in me.vertices], [list(p.vertices) for p in me.polygons], col, ang, mat)
    # ---- baking
    def bake(s, rays=40):
        V = np.concatenate([c[0] for c in s.ch]); off = np.cumsum([0] + [len(c[0]) for c in s.ch]); T = np.concatenate([c[1] + o for c, o in zip(s.ch, off)]); col = [c for q in s.ch for c in q[2]]; mat = np.concatenate([np.full(len(q[1]), q[4]) for q in s.ch]); ang = np.concatenate([np.full(len(q[1]), q[3]) for q in s.ch]); keep = np.concatenate([np.full(len(q[1]), q[5]) for q in s.ch]).astype(bool)
        fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); ar = np.linalg.norm(fn, axis=1); ok = ar > 1e-9; T, fn, ar, mat, ang, keep = T[ok], fn[ok], ar[ok], mat[ok], ang[ok], keep[ok]; col = [c for c, k in zip(col, ok) if k]; un = fn / ar[:, None]
        # corner normals: round only where neighbours turn less than the piece's angle
        key = np.unique(np.round(V, 5), axis=0, return_inverse=True)[1].ravel(); at = {}
        for i, t in enumerate(T):
            for k in range(3): at.setdefault((key[t[k]],), []).append(i)
        N = np.zeros((len(T), 3, 3)); which = np.searchsorted(off, T[:, 0], 'right')
        for i, t in enumerate(T):
            c = math.cos(math.radians(ang[i]))
            for k in range(3):
                q = [j for j in at[(key[t[k]],)] if which[j] == which[i] and un[j] @ un[i] > c]; v = (un[q] * ar[q, None]).sum(0); N[i, k] = v / max(np.linalg.norm(v), 1e-9)
        solid = mat != 1; TV, TI = V, T[solid | True]; G = float(V[:, 1].min()) - .001; Vg, Tg = list(map(tuple, V)), [tuple(map(int, t)) for t in TI]
        if s.ground: n0 = len(Vg); Vg += [(-40, G, -40), (40, G, -40), (40, G, 40), (-40, G, 40)]; Tg += [(n0, n0 + 2, n0 + 1), (n0, n0 + 3, n0 + 2)]
        tree = BVHTree.FromPolygons(Vg, Tg); R = np.random.default_rng(5); u = R.random((rays, 2)); ph = u[:, 0] * TAU; r0 = np.sqrt(u[:, 1]); D = np.stack([r0 * np.cos(ph), r0 * np.sin(ph), np.sqrt(1 - u[:, 1])], 1); cache = {}
        def open_(p, n):
            k = (*np.round(p, 3), *np.round(n, 1))
            if k in cache: return cache[k]
            a = np.array([1., 0, 0]) if abs(n[0]) < .8 else np.array([0, 1., 0]); x = np.cross(n, a); x /= np.linalg.norm(x); y = np.cross(n, x); o = Vector(p + n * .004); lit = near = 0.
            for d in D:
                h = tree.ray_cast(o, Vector(d[0] * x + d[1] * y + d[2] * n), 12.)
                if h[0] is None: lit += 1; near += 1
                else: near += min(1, h[3] / s.reach) ** .7 * .92
            cache[k] = (lit / len(D), near / len(D)); return cache[k]
        S = np.ones((len(T), 3)); see = np.zeros(len(T), bool)
        for i, t in enumerate(T):
            P = V[t]; c = P.mean(0); lit = 0
            for k in range(3): l, q = open_(lerp(P[k], c, .12), un[i]); S[i, k] = q; lit += l
            if lit < .02: lit += open_(c, un[i])[0]
            if lit < .02 and ar[i] > .02: lit += sum(open_(lerp(P[k], P[(k + 1) % 3], .5) * .8 + c * .2, un[i])[0] for k in range(3))
            see[i] = lit > (.03 if not s.ground else .02)
        see |= keep; S = 1 - s.ao * (1 - np.clip(S, 0, 1)); S = np.clip(S, .34, 1); down = np.clip(-N[:, :, 1], 0, 1); S *= 1 - .22 * down                                   # undersides sink
        if s.gutter < 1 and s.ground: y = (V[T][:, :, 1] - G) / .3; S *= lerp(s.gutter, 1, np.clip(y, 0, 1) ** .6)                                                       # and so does the foot
        return dict(V=V, T=T[see], N=N[see], S=S[see], C=[c for c, k in zip(col, see) if k], M=mat[see], A=ang[see], cut=int((~see).sum()))
PARTS = []
def part(name, **k):
    """@part('jar') def f(p): ... registers a prop."""
    def deco(f): PARTS.append((name, f, k)); return f
    return deco
