"""Packs every animal in work/ into src/models/beasts.data.ts (BEAST_WORK and BEAST_OUT name another folder and another file). Runs in Blender's own Python or any other that has numpy."""
import base64, glob, json, os, sys, zlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('BEAST_WORK', os.path.join(HERE, 'work')); DST = os.environ.get('BEAST_OUT') or os.path.join(HERE, '..', '..', '..', 'src', 'models', 'beasts.data.ts')
def oct(v, m): v = v / np.maximum(np.abs(v).sum(1, keepdims=True), 1e-9); x, y, z = v.T; f = z < 0; X = np.where(f, (1 - np.abs(y)) * np.where(x < 0, -1, 1), x); Y = np.where(f, (1 - np.abs(x)) * np.where(y < 0, -1, 1), y); return np.clip(np.round((np.stack([X, Y], 1) * .5 + .5) * m), 0, m)
def planes(a): a = np.ascontiguousarray(a); return a.view(np.uint8).reshape(len(a), -1).T.tobytes()          # like bytes together: packs smaller
def zig(a, m=0):
    """The step from the row before, small whichever way it goes; m: values that run round, as on a clock."""
    d = np.diff(a.astype(np.int64), axis=0, prepend=a[:1].astype(np.int64) * 0); d = (d + m // 2) % m - m // 2 if m else d; return np.where(d < 0, -2 * d - 1, 2 * d)
def order(P, I):
    """Triangles near each other come one after another, and points in the order they are first used."""
    c = P[I].mean(1); lo, hi = c.min(0), c.max(0); q = ((c - lo) / np.maximum(hi - lo, 1e-9) * 63).astype(int); code = sum((((q[:, i] >> b) & 1) << (3 * b + i)) for b in range(6) for i in range(3)); s = np.argsort(code, kind='stable'); adj = {}
    for t, f in enumerate(I):
        for v in f: adj.setdefault(int(v), []).append(t)
    done = np.zeros(len(I), bool); out = []                                    # walk from each triangle to a neighbour that shares two points while there is one
    for t0 in s:
        t = int(t0)
        while not done[t]:
            done[t] = True; out.append(t); best = -1; f = [int(v) for v in I[t]]
            for a, b in ((1, 2), (2, 0), (0, 1)):
                n = [u for u in adj[f[a]] if not done[u] and f[b] in I[u]]
                if n: best = n[0]; break
            if best < 0: break
            t = best
    I = I[out]; seen = {}; new = np.empty_like(I)
    for i, f in enumerate(I):
        for k, v in enumerate(f): new[i, k] = seen.setdefault(int(v), len(seen))
    return np.array(list(seen)), new
def pack(f):
    d = np.load(f); m = json.load(open(f[:-4] + '.json')); n0, t0 = int(d['half']), int(d['halft']); I = d['I'].reshape(-1, 3); P = d['P']; pi, ti = [], []
    for a, b, i in ((0, n0, I[:t0]), (n0, len(P), I[t0:])):
        if len(i): v, t = order(P[a:b], i - a); pi.append(v + a); ti.append(t + a)
    v = np.concatenate(pi); I = np.concatenate(ti); P = P[v]; assert len(v) == len(P) and n0 == (len(pi[0]) if n0 else 0); lo = P.min(0) - 1e-4; hi = lo + (P.max(0) + 1e-4 - lo).max(); N = oct(d['N'][v], 127); U = oct(d['U'][v], 127); # one step for all three axes; the line leaves the body nearly along its normal, so only the difference is kept
    W = d['W'][v]; o = np.argsort(-W, 1)[:, :3]; w = np.take_along_axis(W, o, 1); w = w / w.sum(1, keepdims=True); q = np.round(w * 255).astype(int); q[:, 0] += 255 - q.sum(1); o = np.where(q > 0, o, 0)
    parts = [zig(np.round((P - lo) / (hi - lo) * 8191)).astype('<u2'), zig(N, 128).astype(np.uint8), ((U - N) % 256).astype(np.uint8), d['C'][v].astype(np.uint8)[:, None], np.clip(np.round(d['L'][v] * 50), 0, 255).astype(np.uint8)[:, None], o.astype(np.uint8), q[:, 1:].astype(np.uint8), zig(I.ravel()).astype('<u2')[:, None]]; z = zlib.compress(b''.join(planes(a) for a in parts), 9); b = base64.b64encode(z).decode()
    meta = {k: x for k, x in m.items() if k not in ('name', 'bones', 'pal')}; print(f"{m['name']:14s} {len(v):6d} points {len(I):6d} triangles {len(b) / 1024:6.1f} KB"); r = lambda a: [round(float(x), 5) for x in a]
    return m['name'], f"{{ n: {len(v)}, h: {n0}, t: {len(I)}, ht: {t0}, lo: {json.dumps(r(lo))}, hi: {json.dumps(r(hi))}, pal: {json.dumps(m['pal'])}, bones: {json.dumps([[a, b, r(c)] for a, b, c in m['bones']])}, meta: {json.dumps(meta)}, z: '{b}' }}"
out = dict(pack(f) for f in sorted(glob.glob(os.path.join(WORK, '*.npz'))))
open(DST, 'w').write('// Made by tools/blender/beasts (see its README). Do not edit by hand.\nexport interface BeastPack { n: number; h: number; t: number; ht: number; lo: number[]; hi: number[]; pal: number[]; bones: [string, string, number[]][]; meta: Record<string, any>; z: string }\nexport const BEASTS: Record<string, BeastPack> = {\n' + ',\n'.join(f'  {k}: {v}' for k, v in out.items()) + '\n} as any;\n')
print('packed', round(os.path.getsize(DST) / 1024), 'KB')
