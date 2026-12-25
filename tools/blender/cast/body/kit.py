"""Shared by every step of the cast. Loads one person's joints and look, then the tools the hero was made with, and adds the ones that dress anybody.
Heights are given above the hip joint (h), because above it all rigs are alike; along a leg t runs 0 hip, 1 knee, 2 ankle; along an arm s is metres from the shoulder joint (elbow .262, wrist .5)."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ID = sys.argv[sys.argv.index('--') + 1]
os.environ['HERO_RIG'] = os.path.join(os.environ.get('CAST_RIGS') or os.path.join(HERE, 'rigs'), ID + '.json'); os.environ['HERO_WORK'] = os.path.join(HERE, '..', 'work', ID); os.makedirs(os.environ['HERO_WORK'], exist_ok=True)
sys.path[:0] = [HERE, os.path.join(HERE, '..', '..', 'hero')]
import cloth
class Pal(dict):
    """Colours by name, in the order they are first used. A name is one of the look's own colours (coat, trim, ...), with :30 mixed 30 parts towards dark, with +30 towards white, or #rrggbb."""
    def __missing__(s, k): s[k] = len(s); return s[k]
PAL = cloth.PAL = Pal(line=0)
from cloth import *
from cloth import PAL as _p
HERE = os.path.dirname(os.path.abspath(__file__)); PAL = cloth.PAL; RIGD = RIG; LOOK, DIM = RIG['look'], RIG['dim']; HY = JP['hips'][2]; SH = JP['aL'][0]; TOP = HY + .075
HIPY, KNEE, ANK = JP['lL'][2], JP['sL'][2], JP['tL'][2]; LEG = (HIPY - KNEE) / .42
W0 = lambda n: np.zeros((n, 30))
B = lambda x, h, z: B2(x, HY + h, z)                                        # a point above the hips: across, up from the hip joint, ahead
def ty(t): return np.interp(t, [-1, 0, 1, 2, 3], [HIPY + (HIPY - KNEE), HIPY, KNEE, ANK, ANK - (KNEE - ANK)])
def yt(y): return np.interp(-np.asarray(y, float), [-(HIPY + (HIPY - KNEE)), -HIPY, -KNEE, -ANK, -(ANK - (KNEE - ANK))], [-1, 0, 1, 2, 3])
Lg = lambda s, t, x, z: B2(s * (.078 + x), ty(t), z)                        # a point by the leg: x outward from its middle, z ahead
AX = {k: (JP['h' + k] - JP['a' + k]) / np.linalg.norm(JP['h' + k] - JP['a' + k]) for k in 'LR'}
FR = np.array([0, -1., 0])                                                  # ahead
def armf(k):
    """The frame of an arm at rest: along it, outward (the side away from the body), ahead."""
    ax = AX[k]; o = np.cross(ax, FR); o /= np.linalg.norm(o); o = o if o[2] > 0 else -o; return ax, o, FR
def A(s, k, a, r): ax, o, f = armf(k); return JP['a' + k] + ax * s + (o * np.cos(a) + f * np.sin(a)) * r    # by the arm: a 0 its outer side, pi/2 ahead
PARTS = {}
def add(name, P, F, C, W, **k):
    """Keeps a finished part. C is a colour name, or one number a face."""
    P = np.asarray(P, float); F = np.array([list(f) + [-1] * (4 - len(f)) for f in F]) if not (isinstance(F, np.ndarray) and F.shape[1] == 4) else F
    C = np.full(len(F), PAL[C]) if isinstance(C, str) else np.asarray(C); assert len(C) == len(F) and len(W) == len(P), (name, len(C), len(F), len(W), len(P)); W = np.asarray(W, float); W = W / np.maximum(W.sum(1, keepdims=True), 1e-9); PARTS[name] = dict(P=P, F=F, C=C, W=W, **k); print(f'{name:10s} {len(P):6d} points {len(F):6d} faces'); return Surf(P, F, W)
def outward(P, F, c=None):
    """Turns the faces so that they look away from the axis (or the points c)."""
    c = P.mean(0) if c is None else c; return F if (normals(P, F) * (P - c)).sum(1).mean() > 0 else F[:, ::-1] if F.min() >= 0 else np.array([list(f[f >= 0][::-1]) + [-1] * (4 - (f >= 0).sum()) for f in F])
def cloth2(P, F, C, thick, lining, edge=None, soft=(4, .5), L=None, hl=None, flatlining=True):
    """A sheet given a back and an edge: the back is `thick` inside, in the lining's colour and wholly in shade. Returns everything a part needs but its weights; the second half of the points mirrors the first."""
    N = normals(P, F); k = len(P); Pi = P - N * (thick if np.isscalar(thick) else np.asarray(thick)[:, None]); T = tris4(F); FF = [list(f) for f in T] + [[x + k for x in f[::-1]] for f in T]; C = np.full(len(T), PAL[C]) if isinstance(C, str) else np.asarray(C); CC = list(C) + [PAL[lining]] * len(T); ed = {}
    for f, c in zip(T, C):
        for i in range(len(f)): ed[(f[i], f[(i + 1) % len(f)])] = c
    for (a, b), c in ed.items():
        if (b, a) not in ed: FF.append([b, a, a + k, b + k]); CC.append(PAL[edge] if edge else c)
    Nc = calm_normals(P, F, *soft); L = np.ones(k) if L is None else L; hl = np.zeros(k) if hl is None else hl
    return np.concatenate([P, Pi]), np.array([list(f) + [-1] * (4 - len(f)) for f in FF]), np.array(CC), dict(N=np.concatenate([Nc, -N]), U=np.concatenate([N, -N]), L=np.concatenate([L, np.zeros(k)]), S=np.concatenate([hl, np.ones(k)]))
def lathe(at, rows, cols, closed=True):
    """A grid from at(row, column) -> point."""
    G = np.array([[at(r, c) for c in cols] for r in rows]); return G, *grid(G, closed)
def cyc(v, k, it=1):
    """Evens out a ring of values."""
    for _ in range(it): v = np.convolve(np.concatenate([v[-k:], v, v[:k]]), np.ones(2 * k + 1) / (2 * k + 1), 'valid')
    return v
def rope(pts, r, n=80, m=10, closed=False, flat=1.0, up=(0, 0, 1.)):
    """A round cord along a path; r one number or one for each place along it."""
    c = np.array(pts) if closed else curve(pts, n); T = np.roll(c, -1, 0) - np.roll(c, 1, 0) if closed else np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); S = np.cross(T, np.array(up)); S /= np.maximum(np.linalg.norm(S, axis=1, keepdims=True), 1e-6); V = np.cross(S, T); r = np.broadcast_to(np.array(r, float), (len(c),)); a = np.arange(m) / m * 2 * np.pi; G = np.zeros((len(c), m, 3))
    for i in range(len(c)): G[i] = c[i] + (S[i][None] * np.cos(a)[:, None] * flat + V[i][None] * np.sin(a)[:, None]) * r[i]
    if closed: G = np.concatenate([G, G[:1]])
    P, F = grid(G); q = np.repeat(np.concatenate([c, c[:1]]) if closed else c, m, 0); return P, outward(P, F, q)
def blob(c, r, seg=20, rings=12, rot=0., n=2.0):
    """An egg, or with n above 2 a squarer cushion: half widths across, up, ahead."""
    G = np.zeros((rings, seg, 3)); e = lambda v: np.sign(v) * np.abs(v) ** (2 / n)
    for i in range(rings):
        p = np.pi * (i + .02) / (rings - .96)
        for j in range(seg): a = j / seg * 2 * np.pi; q = np.array([e(np.sin(p)) * e(np.cos(a)) * r[0], e(np.cos(p)) * r[1], e(np.sin(p)) * e(np.sin(a)) * r[2]]); q = np.array([q[0] * np.cos(rot) - q[1] * np.sin(rot), q[0] * np.sin(rot) + q[1] * np.cos(rot), q[2]]); G[i, j] = c + B2(*q)
    P, F = grid(G); return P, outward(P, F, c)
def fine(P, F, v, lo=.2): return dict(L=np.clip(1 - .8 * v, lo, 1), S=np.zeros(len(P)))
def welded(parts, size, it=4):
    """Several closed shapes made one skin."""
    import bmesh
    bm = bmesh.new()
    for p, f in parts: o = new_mesh('w', p, [tuple(x) for x in f]); bm.from_mesh(o.data); bpy.data.objects.remove(o)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('j'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('j', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = size; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P = coords(e); F = quads(e); bpy.data.objects.remove(o); return smooth_field(P, edges(F), len(P), it, .5), F
def prune(P, F, keepv, *more):
    """Only the faces all of whose points are kept."""
    F = np.asarray(F); ok = np.array([all(keepv[i] for i in f if i >= 0) for f in F]); F = F[ok]; u = np.unique(F[F >= 0]); r = np.full(len(P), -1); r[u] = np.arange(len(u)); return (P[u], np.where(F >= 0, r[F], -1), ok, u) + tuple(m[u] for m in more)
