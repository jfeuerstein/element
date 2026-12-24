"""Packs the clothes of one person into src/models/bodies/<id>.ts. Refuses a figure that is not dressed."""
from kit import *
import base64, zlib
def oct(v, bits):
    """A direction as two numbers."""
    v = b2g(v); v = v / np.maximum(np.abs(v).sum(1, keepdims=True), 1e-9); x, y, z = v.T; f = z < 0; X = np.where(f, (1 - np.abs(y)) * np.where(x < 0, -1, 1), x); Y = np.where(f, (1 - np.abs(x)) * np.where(y < 0, -1, 1), y); return np.clip(np.round((np.stack([X, Y], 1) * .5 + .5) * (2 ** bits - 1)), 0, 2 ** bits - 1).astype(np.int64)
def planes(a): a = np.ascontiguousarray(a); return a.view(np.uint8).reshape(len(a), -1).T.tobytes()
def zig(d): return np.where(d >= 0, 2 * d, -2 * d - 1)                     # small numbers of either sign as small numbers
def delta(a): a = a.astype(np.int64); return zig(np.diff(a, axis=0, prepend=a[:1] * 0)).astype('<u2')
def fans(I):
    """Corners by how long ago their point was new: 0 is the next new one."""
    o = np.zeros(len(I), np.int64); h = 0
    for i, v in enumerate(I): o[i] = h - v; h += v == h
    assert (o >= 0).all(); return o.astype('<u4')[:, None]
def covered(sp):
    """Dressed or nothing: every garment named in `need` is there, and bare skin is only hands and the part of the arm, foot or neck the design leaves free."""
    need = set(sp['need']); assert {'coat', 'trousers'} <= need or {'robe'} <= need, 'a figure needs a coat and trousers'; assert need <= set(PARTS), ('the figure is only ever packed dressed; missing', need - set(PARTS))
    for n, p in PARTS.items():
        q = p['P'][np.asarray(p.get('K', np.zeros(len(p['P'])))) == 1]
        if not len(q): continue
        s = np.where(q[:, 0] > 0, (q - JP['aL']) @ AX['L'], (q - JP['aR']) @ AX['R']); ok = (np.abs(q[:, 0]) > SH * .7) & (s > sp.get('armfree', .40)) | (q[:, 2] > HY + sp.get('neckfree', .44)) & (np.abs(q[:, 0]) < .1) | (q[:, 2] < ty(sp.get('footfree', 1.9))); assert ok.all(), (n, 'shows skin that belongs under cloth', q[~ok][:3])
def pack(sp):
    covered(sp); out = {k: [] for k in 'PNUCLSKGWI'}; base = tris = 0
    for name, d in PARTS.items():
        P, F, C, W = d['P'], d['F'], d['C'], d['W']; n = len(P); N0 = normals(P, F); g = lambda k, v: np.asarray(d[k], float) if k in d and d[k] is not None else v; N, U, L, S, K, G = g('N', N0), g('U', N0), g('L', np.ones(n)), g('S', np.zeros(n)), g('K', np.zeros(n)), g('G', np.zeros((n, 4))); key = {}; vi = []; idx = []
        for f, c in zip(tris4(F), C):
            q = []
            for v in f:
                if (v, c) not in key: key[(v, c)] = len(vi); vi.append((v, c))
                q.append(key[(v, c)])
            idx.append((q[0], q[1], q[2])); len(q) == 4 and idx.append((q[0], q[2], q[3]))
        vi = np.array(vi); v = vi[:, 0]; idx = np.array(idx)
        for k, a in zip('PNUCLSKGWI', (P[v], N[v], U[v], vi[:, 1], L[v], S[v], K[v], G[v], W[v], idx + base)): out[k].append(a)
        base += len(v); tris += len(idx); print(f'  {name:10s} {len(v):6d} points {len(idx):6d} triangles')
    A = {k: np.concatenate(v) for k, v in out.items()}; n = len(A['P']); p = b2g(A['P']); assert np.isfinite(p).all() and n < 80000 and tris < 80000, (n, tris); lo, hi = p.min(0) - .001, p.max(0) + .001; W = A['W']; o = np.argsort(-W, 1)[:, :3]; w = np.take_along_axis(W, o, 1); w = w / w.sum(1, keepdims=True); jj = np.where(w > .004, o, 99); s = np.argsort(jj, 1, kind='stable'); jj = np.take_along_axis(jj, s, 1); w = np.take_along_axis(w, s, 1); q = np.round(w * 255).astype(int); q[np.arange(n), q.argmax(1)] += 255 - q.sum(1); jj = np.where(jj == 99, 0, jj); by = lambda a, m: np.clip(np.round(a * m), 0, 255).astype(np.uint8)[:, None]
    parts = [delta(np.round((p - lo) / (hi - lo) * 16383)), delta(oct(A['N'], 9)), zig(oct(A['U'], 7) - (oct(A['N'], 9) >> 2)).astype(np.uint8), A['C'].astype(np.uint8)[:, None], by(A['L'], 100), by(A['S'], 255), by(A['K'], 1), delta(np.round(A['G'] * [300, 20000, 20000, 20000]) + 0), jj.astype(np.uint8), q.astype(np.uint8), fans(A['I'].ravel())]
    z = base64.b64encode(zlib.compress(b''.join(planes(a) for a in parts), 9)).decode(); dst = os.path.join(HERE, '..', '..', '..', '..', 'src', 'models', 'bodies'); os.makedirs(dst, exist_ok=True); r = lambda v: [round(float(x), 5) for x in v]
    open(os.path.join(dst, ID + '.ts'), 'w').write(f"// Made by tools/blender/cast/body (see its README). Do not edit by hand.\n// Hands start from the CC0 stylised sculpts of Blender Studio's Human Base Meshes, by Julien Kaspar.\nexport const BODY = {{ n: {n}, t: {tris}, lo: {r(lo)}, hi: {r(hi)}, pal: {json.dumps(list(PAL))}, dim: {json.dumps({k: r(v) if isinstance(v, (list, tuple)) else round(float(v), 4) for k, v in sp.get('dim', {}).items()})}, z: '{z}' }};\n"); print('points', n, 'triangles', tris, 'packed', len(z) // 1024, 'KB')
