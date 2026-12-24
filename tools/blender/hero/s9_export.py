"""Last step. Packs every part into src/models/hero.data.ts: one string the game unpacks without loading anything."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
sys.path.append(os.path.join(HERE, '..')); import figure_pack as fp
"""A part is an .npz: P points (Blender space), F faces, C palette entry per face, W weights (n x 30). Optional, per point:
N shading normal, U outline normal, L line width (1 = normal, 0 = none), S painted shade 0-1, K kind (0 cloth, 1 skin, 2 face, 3 hair, 4 skirt), G fold data (n x 4)."""
def normals(P, F):
    t = np.array([x for f in tris4(F) for x in ([f] if len(f) == 3 else [(f[0], f[1], f[2]), (f[0], f[2], f[3])])]); c = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, t[:, k], c)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12), t
names = sys.argv[sys.argv.index('--') + 1:]; assert {'shirt', 'coat', 'trousers', 'skirtL', 'skirtR', 'skirtB', 'shoes'} <= set(names), 'the figure is only ever packed dressed'
parts = []; M = []
for name in names:
    d = np.load(work(name + '.npz')); P, F = d['P'], d['F']; M = d['M'] if 'M' in d else M; n = len(P); N0, _ = normals(P, F); C = d['C'] if 'C' in d else np.zeros(len(F), int); N = d['N'] if 'N' in d else N0; U = d['U'] if 'U' in d else N0
    L = d['L'] if 'L' in d else np.ones(n); S = d['S'] if 'S' in d else np.zeros(n); K = d['K'] if 'K' in d else np.zeros(n, int); G = d['G'] if 'G' in d else np.zeros((n, 4)); W = d['W']
    parts.append(dict(P=b2g(P), F=F, C=C, N=b2g(N), U=b2g(U), L=L, S=S, K=K, G=G, W=W)); print(f'{name:10s} {n:6d} points {len(F):6d} faces')
A = fp.split(parts); p = A['P']; lo = np.array([-.8, -.1, -.6]); hi = np.array([.8, 1.9, .6]); assert (p > lo).all() and (p < hi).all(), (p.min(0), p.max(0)); A['J'], A['W'] = fp.joints(A['W']); head, z, _ = fp.pack(**A, **fp.KIND['HERO']); assert head['n'] < 80000, head['n']
b = fp.write(os.path.join(HERE, '..', '..', '..', 'src', 'models', 'hero.data.ts'), 'HERO', "// Made by tools/blender/hero (see its README). Do not edit by hand.\n// The body, head, hands and ears start from the CC0 stylised sculpts of Blender Studio's Human Base Meshes, by Julien Kaspar.", head, z, m=[float(x) for x in M])
print('points', head['n'], 'triangles', head['t'], 'packed', b)
