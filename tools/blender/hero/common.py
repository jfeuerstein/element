"""Shared by every step of the hero. Units are the game's own: one unit is one metre before the figure is scaled.
Blender is z up and the hero looks along -y, so a point (x, y, z) of the game is (x, -z, y) here."""
import bpy, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.environ.get('HERO_WORK', os.path.join(HERE, 'work'))
RIG = json.load(open(os.environ.get('HERO_RIG', os.path.join(HERE, 'rig.json'))))
NAMES = RIG['names']; J = {n: i for i, n in enumerate(NAMES)}
BIND = [np.array(m).reshape(4, 4).T for m in RIG['bind']]            # game space, column vectors
g2b = lambda p: np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1)
b2g = lambda p: np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1)
JP = {n: g2b(BIND[i][:3, 3]) for n, i in J.items()}                   # where each joint is, in Blender space
def work(*a): return os.path.join(WORK, *a)
def coords(me): a = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', a); return a.reshape(-1, 3)
def quads(me): a = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', a); return a.reshape(-1, 4)
def set_coords(me, c): me.vertices.foreach_set('co', np.asarray(c, float).ravel()); me.update()
def new_mesh(name, co, faces, col=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, c)) for c in co], [], [tuple(int(i) for i in f) for f in faces]); me.update()
    o = bpy.data.objects.new(name, me); (col or bpy.context.scene.collection).objects.link(o); me.shade_smooth(); return o
def edges_of(faces):
    e = np.concatenate([faces[:, [i, (i + 1) % faces.shape[1]]] for i in range(faces.shape[1])]); e.sort(1); return np.unique(e, axis=0)
def smooth_field(f, E, n, it=1, k=.5, keep=None):
    """Evens a value (or a position) out over the mesh. `keep` is 1 where it must stay."""
    f = np.array(f, float); deg = np.bincount(E.ravel(), minlength=n).astype(float); deg[deg == 0] = 1
    for _ in range(it):
        s = np.zeros_like(f); np.add.at(s, E[:, 0], f[E[:, 1]]); np.add.at(s, E[:, 1], f[E[:, 0]]); m = s / (deg[:, None] if f.ndim > 1 else deg); d = (m - f) * k
        f += d if keep is None else d * ((1 - keep)[:, None] if f.ndim > 1 else (1 - keep))
    return f
def sstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def frame(d, ref):
    """An upright frame whose second axis runs along d."""
    y = d / np.linalg.norm(d); x = np.cross(y, ref); x /= np.linalg.norm(x); return np.stack([x, y, np.cross(x, y)], 1)

def tris4(F): return [tuple(int(i) for i in f if i >= 0) for f in F]
def load_old():
    """The hero as the game builds it now, as a mesh to compare with."""
    import base64
    o = json.load(open(os.environ['HERO_OLD'])); T = dict(Float32Array=np.float32, Uint16Array=np.uint16, Uint32Array=np.uint32); a = {k: np.frombuffer(base64.b64decode(v['data']), dtype=T[v['type']]).reshape(-1, v['size']) for k, v in o['attrs'].items()}
    return a, np.frombuffer(base64.b64decode(o['index']['data']), dtype=T[o['index']['type']]).reshape(-1, 3)
