"""Fills the work folder from the pack as it is checked in, so that a few parts can be built or added without building all the others again: these then come out byte for byte as they were.
(Built again on another processor they do not: the last digit of a sum falls the other way, a corner moves by a step and the picture with it.)
  blender -b --factory-startup --python tools/blender/props/thaw.py            then build.sh with the names of the new parts
It overwrites what the work folder holds of the parts in the pack. The two lines pack.py prints about turned corners mean nothing for thawed parts."""
import sys, os, re, json, zlib, base64, pickle; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from kit import WORK, HERE
src = open(os.path.join(HERE, '..', '..', '..', 'src', 'models', 'parts.data.ts')).read(); head = json.loads(re.search(r'PARTS_HEAD[^=]*= (\{.*\});', src)[1]); cuts = json.loads(re.search(r'PARTS_CUTS[^=]*= (\{.*\});', src)[1]); b = np.frombuffer(zlib.decompress(base64.b64decode(re.search(r"PARTS_Z = '([^']*)'", src)[1])), np.uint8)
nv, nt, ns = sum(h[0] for h in head.values()), sum(sum(h[1]) for h in head.values()), sum(h[2] for h in head.values()); oi = nv * 6; os_ = oi + nt * 6; oc = os_ + ns; oa = oc + nt; v0 = t0 = s0 = 0
two = lambda o, n, i, m: b[o + i:o + i + m].astype(int) | (b[o + n + i:o + n + i + m].astype(int) << 8)
for name, (V, m, S, step, lo, pal) in head.items():
    T = sum(m); lo = [-1e-7 if str(x) == '-0.0' else x for x in lo]; X = np.stack([two(k * nv * 2, nv, v0, V) for k in range(3)], 1); X = np.where(X & 1, -((X + 1) >> 1), X >> 1).cumsum(0); back = two(oi, nt * 3, t0 * 3, T * 3); f = np.zeros(T * 3, int); top = -1
    for i, k in enumerate(back): f[i] = top + 1 - k; top = max(top, f[i])
    f = f.reshape(-1, 3); A, C, M = b[oa + t0:oa + t0 + T].astype(int), b[oc + t0:oc + t0 + T].astype(int), np.repeat(np.arange(4), m)
    # which corners share a shade: the same place and the same sum of sides (see corners() in pack.py)
    P = X[f].astype(float); e1, e2 = P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]; F = np.cross(e1, e2); L = np.sqrt((F * F).sum(1)); at = {}; seen = {}; s = np.zeros((T, 3)); cos = [round(np.cos(np.radians(a)) * 1000) / 1000 for a in range(181)]; N = np.zeros((T, 3, 3))
    for t, q in enumerate(f):
        for k in q: at.setdefault(k, []).append(t)
    for t, q in enumerate(f):
        for k, v in enumerate(q): js = np.array(at[v]); W = F[js[(F[js] @ F[t] > cos[A[t]] * L[t] * L[js]) | (js == t)]].sum(0); g = seen.setdefault((v, *W), len(seen)); s[t, k] = b[os_ + s0 + g] / 31; N[t, k] = W / max(np.linalg.norm(W), 1e-9)
    assert len(seen) == S, name
    size = (X.max(0) * step).max() if step in (.002, .012) else step * 8191          # two corners nobody uses keep the size, and with it the step
    pickle.dump(dict(V=np.concatenate([X * step + lo, [lo, np.array(lo) + [size, 0, 0]]]), T=f, N=N, S=s, A=A, M=M, C=C, pal=[c if isinstance(c, int) else tuple(c) for c in pal], cuts=cuts.get(name)), open(os.path.join(WORK, name + '.pkl'), 'wb')); v0 += V; t0 += T; s0 += S
print('thawed', len(head), 'parts, triangles', nt)
