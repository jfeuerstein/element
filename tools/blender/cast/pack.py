"""Last step for a head. Packs the parts of one person into src/models/heads/<id>.ts, in head space, the way s9_export.py packs the hero.
usage: python3 pack.py dao tavik ...     Needs numpy only. A part with no points left (all under a hat) is skipped."""
import os, sys, base64, zlib, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); PARTS = ('head', 'lines', 'hair', 'beard', 'gear')
def tris4(F): return [tuple(int(i) for i in f if i >= 0) for f in F]
def normals(P, F):
    t = np.array([x for f in tris4(F) for x in ([f] if len(f) == 3 else [(f[0], f[1], f[2]), (f[0], f[2], f[3])])]); c = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, t[:, k], c)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
def oct(v):
    v = v / np.maximum(np.abs(v).sum(1, keepdims=True), 1e-9); x, y, z = v.T; f = z < 0; X = np.where(f, (1 - np.abs(y)) * np.where(x < 0, -1, 1), x); Y = np.where(f, (1 - np.abs(x)) * np.where(y < 0, -1, 1), y); return np.clip(np.round((np.stack([X, Y], 1) * .5 + .5) * 4095), 0, 4095).astype(np.uint16)
step = lambda a, k: np.minimum(np.round(a.astype(int) / k).astype(int) * k, 4095)          # coarser steps in the same scale: smaller packed, read by the same reader
def planes(a): a = np.ascontiguousarray(a); return a.view(np.uint8).reshape(len(a), -1).T.tobytes()
def delta(a): a = a.astype(np.int64); return (np.diff(a, axis=0, prepend=a[:1] * 0) & 0xffff).astype('<u2')
total = 0
for id in sys.argv[1:]:
    out = {k: [] for k in 'PNUCLSKGWI'}; base = tris = 0; say = []
    for name in PARTS:
        fn = os.path.join(HERE, 'work', id, name + '.npz')
        if not os.path.exists(fn): continue
        d = np.load(fn); P, F = d['H'], d['F']
        if name == 'head': M = d['M']
        if not len(F): continue
        n = len(P); N0 = normals(P, F); C = d['C']; N, U = (d[k] if k in d else N0 for k in 'NU'); L = d['L'] if 'L' in d else np.ones(n); S = d['S'] if 'S' in d else np.zeros(n); K = d['K'] if 'K' in d else np.zeros(n, int); G = d['G'] if 'G' in d else np.zeros((n, 4)); W = d['W']; key = {}; vi = []; idx = []
        for f, c in zip(tris4(F), C):
            q = []
            for v in f:
                if (v, c) not in key: key[(v, c)] = len(vi); vi.append((v, c))
                q.append(key[(v, c)])
            idx.append((q[0], q[1], q[2]))
            if len(q) == 4: idx.append((q[0], q[2], q[3]))
        vi = np.array(vi); v = vi[:, 0]; idx = np.array(idx)
        for k, a in zip('PNUCLSKGWI', (P[v], N[v], U[v], vi[:, 1], L[v], S[v], K[v], G[v], W[v], idx + base)): out[k].append(a)
        base += len(v); tris += len(idx); say.append(f'{name} {len(v)}/{len(idx)}')
    A = {k: np.concatenate(v) for k, v in out.items()}; n = len(A['P']); assert n < 60000, n; p = A['P']; lo = np.floor(p.min(0) * 100 - 1) / 100; hi = np.ceil(p.max(0) * 100 + 1) / 100
    W = A['W']; o = np.argsort(-W, 1)[:, :3]; w = np.take_along_axis(W, o, 1); w = w / w.sum(1, keepdims=True); jj = np.where(w > .004, o, 99); s = np.argsort(jj, 1, kind='stable'); jj = np.take_along_axis(jj, s, 1); w = np.take_along_axis(w, s, 1); q = np.round(w * 255).astype(int); q[np.arange(n), q.argmax(1)] += 255 - q.sum(1); jj = np.where(jj == 99, 0, jj); q = np.maximum(q, 0)
    G = np.round(A['G'] * 512) / 512
    parts = [delta(np.round((p - lo) / (hi - lo) * 65535 / 4) * 4), step(oct(A['N']), 16).astype('<u2'), step(oct(A['U']), 16).astype('<u2'), A['C'].astype(np.uint8)[:, None], np.clip(np.round(A['L'] * 100), 0, 255).astype(np.uint8)[:, None], np.clip(np.round(A['S'] * 255), 0, 255).astype(np.uint8)[:, None], A['K'].astype(np.uint8)[:, None], G.astype('<f4'), jj.astype(np.uint8), q.astype(np.uint8), (np.diff(A['I'].ravel().astype(np.int64), prepend=0) & 0xffffffff).astype('<u4')[:, None]]
    b = base64.b64encode(zlib.compress(b''.join(planes(a) for a in parts), 9)).decode(); dst = os.path.join(HERE, '..', '..', '..', 'src', 'models', 'heads', id + '.ts'); os.makedirs(os.path.dirname(dst), exist_ok=True)
    open(dst, 'w').write(f"// Made by tools/blender/cast (see its README). Do not edit by hand. The skull starts from the CC0 stylised heads of Blender Studio's Human Base Meshes, by Julien Kaspar.\nexport const HEAD = {{ n: {n}, t: {tris}, lo: {[round(float(x), 2) for x in lo]}, hi: {[round(float(x), 2) for x in hi]}, m: {[float(x) for x in M]}, z: '{b}' }};\n"); total += len(b); print(f'{id:8s} {len(b) / 1024:6.0f} KB  points {n} triangles {tris}  ' + ', '.join(say))
if len(sys.argv) > 2: print('all', round(total / 1024), 'KB')
