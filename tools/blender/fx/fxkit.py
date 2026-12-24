"""Shared by the effect scripts. Everything is written in the game's own axes (x side, y up, z the way the blow goes); nothing here needs Blender's scene, only its mesh tools."""
import bpy, bmesh, math, random, base64, zlib, os, sys
import numpy as np
from mathutils import Vector as V, Matrix, noise
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', '..', 'src', 'models')
KIND = 'kind'
def cube(lo, hi):
    bm = bmesh.new(); vs = [bm.verts.new((x, y, z)) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]
    for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)): bm.faces.new([vs[i] for i in f])
    bm.faces.layers.int.new(KIND); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm
def cut(bm, co, no, kind=1):
    """Breaks off everything on the far side of a plane and closes the wound."""
    no = V(no).normalized(); co = V(co); s = [(v.co - co).dot(no) for v in bm.verts]
    if max(s) < 1e-4 or min(s) > -1e-4: return False
    r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=co, plane_no=no, clear_outer=True); ed = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
    if len(ed) > 2:
        lay = bm.faces.layers.int[KIND]
        for f in bmesh.ops.contextual_create(bm, geom=ed)['faces']:
            f[lay] = kind; f.normal_update()
            if f.normal.dot(no) < 0: f.normal_flip()
    return True
def hull(pts, kind=0):
    bm = bmesh.new(); [bm.verts.new(p) for p in pts]; bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(9), verts=bm.verts, edges=bm.edges); bm.faces.layers.int.new(KIND); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm
def bite(bm, cutters):
    """Takes other shapes out of one with Blender's exact boolean; what they leave bare is of their own kind. Unlike a plane this leaves steps and hollows."""
    mats = [bpy.data.materials.get(f'k{i}') or bpy.data.materials.new(f'k{i}') for i in range(4)]; obs = []
    for b in [bm, *cutters]:
        lay = b.faces.layers.int[KIND]
        for f in b.faces: f.material_index = f[lay]
        me = bpy.data.meshes.new('b'); b.to_mesh(me); [me.materials.append(m) for m in mats]; o = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(o); obs.append(o)
    for c in obs[1:]: m = obs[0].modifiers.new('b', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.object = c; m.material_mode = 'INDEX'
    me = bpy.data.meshes.new_from_object(obs[0].evaluated_get(bpy.context.evaluated_depsgraph_get())); r = bmesh.new(); r.from_mesh(me); lay = r.faces.layers.int.get(KIND) or r.faces.layers.int.new(KIND)
    for f in r.faces: f[lay] = f.material_index
    for o in obs: bpy.data.objects.remove(o)
    bmesh.ops.remove_doubles(r, verts=r.verts, dist=.002); bmesh.ops.dissolve_limit(r, angle_limit=.02, verts=r.verts, edges=r.edges, delimit={'MATERIAL'}); r.normal_update(); return r
class Pack:
    """Collects flat triangles: where they are, which colour of the palette, which piece they move with."""
    def __init__(s): s.P = []; s.C = []; s.B = []; s.pc = []
    def piece(s, axis=(0, 1, 0), run=0., delay=0.): s.pc.append([*axis, run, delay]); return len(s.pc) - 1
    def tri(s, a, b, c, col, piece): s.P.append([tuple(a), tuple(b), tuple(c)]); s.C.append(col); s.B.append(piece)
    def add(s, bm, M, piece, col):
        """col: a colour for each kind of face"""
        lay = bm.faces.layers.int[KIND]; bmesh.ops.triangulate(bm, faces=bm.faces)
        for f in bm.faces: s.tri(*[M @ v.co for v in f.verts], col(f[lay], (M.to_3x3() @ f.normal).normalized()), piece)
    def poly(s, pts, col, piece):
        for i in range(1, len(pts) - 1): s.tri(pts[0], pts[i], pts[i + 1], col, piece)
    def data(s, name):
        P = np.array(s.P, float).reshape(-1, 3); q = np.round(P * 1000).astype(np.int64); u, ix = np.unique(q, axis=0, return_inverse=True); ix = ix.reshape(-1, 3); ok = (ix[:, 0] != ix[:, 1]) & (ix[:, 1] != ix[:, 2]) & (ix[:, 0] != ix[:, 2]); ix = ix[ok]; C = np.array(s.C, np.uint8)[ok]; B = np.array(s.B, np.uint8)[ok]
        def planes(a): a = np.ascontiguousarray(a); return a.view(np.uint8).reshape(len(a), -1).T.tobytes()
        d = np.diff(u, axis=0, prepend=u[:1] * 0) & 0xffff; raw = planes(d.astype('<u2')) + planes((np.diff(ix.ravel(), prepend=0) & 0xffff).astype('<u2')[:, None]) + C.tobytes() + B.tobytes(); z = base64.b64encode(zlib.compress(raw, 9)).decode()
        print(f'{name:10s} {len(u):5d} points {len(ix):5d} triangles {len(z):6d} bytes  x {P[:,0].min():.2f}..{P[:,0].max():.2f} y {P[:,1].min():.2f}..{P[:,1].max():.2f} z {P[:,2].min():.2f}..{P[:,2].max():.2f}')
        pc = [[round(float(v), 3) for v in p] for p in s.pc]; return f"{{ n: {len(u)}, t: {len(ix)}, pc: {pc}, z: '{z}' }}"
