"""Last step. Packs every part into src/models/hero.data.ts: one string the game unpacks without loading anything."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import base64, zlib
"""A part is an .npz: P points (Blender space), F faces, C palette entry per face, W weights (n x 30). Optional, per point:
N shading normal, U outline normal, L line width (1 = normal, 0 = none), S painted shade 0-1, K kind (0 cloth, 1 skin, 2 face, 3 hair, 4 skirt), G fold data (n x 4)."""
def normals(P, F):
    t = np.array([x for f in tris4(F) for x in ([f] if len(f) == 3 else [(f[0], f[1], f[2]), (f[0], f[2], f[3])])]); c = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, t[:, k], c)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12), t
names = sys.argv[sys.argv.index('--') + 1:]; assert {'shirt', 'coat', 'trousers', 'skirtL', 'skirtR', 'skirtB', 'shoes'} <= set(names), 'the figure is only ever packed dressed'
out = {k: [] for k in 'PNUCLSKGWI'}; base = 0; tris = 0; M = []
for name in names:
    d = np.load(work(name + '.npz')); P, F = d['P'], d['F']; M = d['M'] if 'M' in d else M; n = len(P); N0, _ = normals(P, F); C = d['C'] if 'C' in d else np.zeros(len(F), int); N = d['N'] if 'N' in d else N0; U = d['U'] if 'U' in d else N0
    L = d['L'] if 'L' in d else np.ones(n); S = d['S'] if 'S' in d else np.zeros(n); K = d['K'] if 'K' in d else np.zeros(n, int); G = d['G'] if 'G' in d else np.zeros((n, 4)); W = d['W']
    key = {}; vi = []; idx = []                                          # a point on the edge of two colours is there twice
    for f, c in zip(tris4(F), C):
        q = []
        for v in f:
            if (v, c) not in key: key[(v, c)] = len(vi); vi.append((v, c))
            q.append(key[(v, c)])
        idx.append((q[0], q[1], q[2]))
        if len(q) == 4: idx.append((q[0], q[2], q[3]))
    vi = np.array(vi); v = vi[:, 0]; idx = np.array(idx); out['P'].append(P[v]); out['N'].append(N[v]); out['U'].append(U[v]); out['C'].append(vi[:, 1]); out['L'].append(L[v]); out['S'].append(S[v]); out['K'].append(K[v]); out['G'].append(G[v]); out['W'].append(W[v]); out['I'].append(idx + base); base += len(v); tris += len(idx); print(f'{name:10s} {len(v):6d} points {len(idx):6d} triangles')
A = {k: np.concatenate(v) for k, v in out.items()}; n = len(A['P']); assert n < 80000, n
p = b2g(A['P']); lo = np.array([-.8, -.1, -.6]); hi = np.array([.8, 1.9, .6]); assert (p > lo).all() and (p < hi).all(), (p.min(0), p.max(0))
def oct(v):
    v = b2g(v); v = v / np.maximum(np.abs(v).sum(1, keepdims=True), 1e-9); x, y, z = v.T; f = z < 0; X = np.where(f, (1 - np.abs(y)) * np.where(x < 0, -1, 1), x); Y = np.where(f, (1 - np.abs(x)) * np.where(y < 0, -1, 1), y); return np.clip(np.round((np.stack([X, Y], 1) * .5 + .5) * 4095), 0, 4095).astype(np.uint16)
W = A['W']; o = np.argsort(-W, 1)[:, :3]; w = np.take_along_axis(W, o, 1); w = w / w.sum(1, keepdims=True); jj = np.where(w > .004, o, 99); s = np.argsort(jj, 1, kind='stable'); jj = np.take_along_axis(jj, s, 1); w = np.take_along_axis(w, s, 1); q = np.round(w * 255).astype(int); q[np.arange(n), q.argmax(1)] += 255 - q.sum(1); jj = np.where(jj == 99, 0, jj)
G = A['G']; gu = np.unique(np.round(G, 4), axis=0)
def planes(a): a = np.ascontiguousarray(a); b = a.view(np.uint8).reshape(len(a), -1); return b.T.tobytes()          # like bytes together: packs smaller
def delta(a): a = a.astype(np.int64); d = np.diff(a, axis=0, prepend=a[:1] * 0); return (d & 0xffff).astype('<u2')
parts = [delta(np.round((p - lo) / (hi - lo) * 65535)), oct(A['N']).astype('<u2'), oct(A['U']).astype('<u2'), A['C'].astype(np.uint8)[:, None], np.clip(np.round(A['L'] * 100), 0, 255).astype(np.uint8)[:, None], np.clip(np.round(A['S'] * 255), 0, 255).astype(np.uint8)[:, None], A['K'].astype(np.uint8)[:, None], G.astype('<f4'), jj.astype(np.uint8), q.astype(np.uint8), (np.diff(A['I'].ravel().astype(np.int64), prepend=0) & 0xffffffff).astype('<u4')[:, None]]
raw = b''.join(planes(a) for a in parts); z = zlib.compress(raw, 9); b = base64.b64encode(z).decode()
dst = os.path.join(HERE, '..', '..', '..', 'src', 'models', 'hero.data.ts')
open(dst, 'w').write(f"// Made by tools/blender/hero (see its README). Do not edit by hand.\n// The body, head, hands and ears start from the CC0 stylised sculpts of Blender Studio's Human Base Meshes, by Julien Kaspar.\nexport const HERO = {{ n: {n}, t: {tris}, lo: {lo.tolist()}, hi: {hi.tolist()}, m: {[float(x) for x in M]}, z: '{b}' }};\n")
print('points', n, 'triangles', tris, 'raw', len(raw), 'packed', len(b))
