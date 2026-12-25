"""Last step for a head. Packs the parts of one person into src/models/heads/<id>.ts, in head space, the way everybody is packed (../figure_pack.py).
usage: python3 pack.py dao tavik ...     Needs numpy only. A part with no points left (all under a hat) is skipped."""
import os, sys, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); PARTS = ('head', 'lines', 'hair', 'beard', 'gear'); sys.path.append(os.path.join(HERE, '..')); import figure_pack as fp
def tris4(F): return [tuple(int(i) for i in f if i >= 0) for f in F]
def normals(P, F):
    t = np.array([x for f in tris4(F) for x in ([f] if len(f) == 3 else [(f[0], f[1], f[2]), (f[0], f[2], f[3])])]); c = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, t[:, k], c)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
total = 0
for id in sys.argv[1:]:
    parts = []; say = []
    for name in PARTS:
        fn = os.path.join(HERE, 'work', id, name + '.npz')
        if not os.path.exists(fn): continue
        d = np.load(fn); P, F = d['H'], d['F']
        if name == 'head': M = d['M']
        if not len(F): continue
        n = len(P); N0 = normals(P, F); C = d['C']; N, U = (d[k] if k in d else N0 for k in 'NU'); L = d['L'] if 'L' in d else np.ones(n); S = d['S'] if 'S' in d else np.zeros(n); K = d['K'] if 'K' in d else np.zeros(n, int); G = d['G'] if 'G' in d else np.zeros((n, 4)); W = d['W']; parts.append(dict(P=P, F=F, C=C, N=N, U=U, L=L, S=S, K=K, G=G, W=W)); say.append(f'{name} {n}/{len(F)}')
    A = fp.split(parts); assert len(A['P']) < 60000; A['J'], A['W'] = fp.joints(A['W']); head, z, _ = fp.pack(**A, **fp.KIND[os.environ.get('CAST_KIND', '') + 'HEAD']); dst = os.path.join(os.environ.get('HEAD_OUT') or os.path.join(HERE, '..', '..', '..', 'src', 'models', 'heads'), id + '.ts'); os.makedirs(os.path.dirname(dst), exist_ok=True)
    b = fp.write(dst, 'HEAD', "// Made by tools/blender/cast (see its README). Do not edit by hand. The skull starts from the CC0 stylised heads of Blender Studio's Human Base Meshes, by Julien Kaspar.", head, z, m=[float(x) for x in M]); total += b; print(f"{id:8s} {b / 1024:6.0f} KB  points {head['n']} triangles {head['t']}  " + ', '.join(say))
if len(sys.argv) > 2: print('all', round(total / 1024), 'KB')
