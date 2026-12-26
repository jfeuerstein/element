"""Builds every part and packs them into src/models/parts.data.ts. blender -b --python pack.py -- [names...]: given names, only these are built again and the rest is taken from the last run.
In the pack of the rooms everything is `fine`: one stands beside it.
A region has a pack of its own: with REGION=stair the models are tools/blender/props/stair/m_*.py and the file is src/regions/stair/parts.data.ts, in the same form. Nothing of one pack is in the other."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import base64, zlib, json, pickle, time, glob
REGION = os.environ.get('REGION', ''); FROM = os.path.join(HERE, REGION); sys.path.insert(0, FROM)
for f in sorted(glob.glob(os.path.join(FROM, 'm_*.py'))): __import__(os.path.basename(f)[:-3])
if REGION: CUTS, WORK = [], os.path.join(FROM, 'work'); os.makedirs(WORK, exist_ok=True)
else: from m_rock import CUTS
SOLID = ('fall', 'fallfoot', 'cliffA', 'cliffB', 'cliffC')                    # rocks whose cuts are packed too, as the bodies one runs into (src/world/stones.ts)
only = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []; out = {}
for name, f, k in PARTS:
    pk = os.path.join(WORK, name + '.pkl')
    if only and not any(name.startswith(o) for o in only) and os.path.exists(pk): out[name] = pickle.load(open(pk, 'rb')); continue
    t0 = time.time(); p = Part(name, **{'fine': int(REGION == 'homes'), **k}); CUTS.clear(); f(p); hulls = [list(q) for q in CUTS] if name in SOLID else None; d = p.bake(); order = np.argsort(d['M'], kind='stable'); pal = []; ci = []
    for i in order: c = d['C'][i]; ci.append(pal.index(c) if c in pal else (pal.append(c) or len(pal) - 1))
    out[name] = dict(V=d['V'], T=d['T'][order], N=d['N'][order], S=d['S'][order], A=d['A'][order], M=d['M'][order], C=np.array(ci), pal=pal, cuts=hulls); pickle.dump(out[name], open(pk, 'wb')); print(f"{name:12s} {len(ci):6d} triangles, {d['cut']} hidden, {time.time() - t0:.1f} s", flush=True)
# What is written down: the corners, each place once (a whole number of steps from the last one); the triangles, each corner as how many places back from the newest; a colour and a rounding angle for each triangle; and the shade, once for every place and side. Which way a surface looks is not written: src/models/parts.ts works it out again, by the same sums as here, so whoever changes one changes both (tests/game.test.mjs counts them).
def corners(Q, T, A):
    """For every corner of every triangle the sum of the sides that round into it, and a number for each different (place, sum), in order of first use."""
    e1, e2 = Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]]; F = np.stack([e1[:, 1] * e2[:, 2] - e1[:, 2] * e2[:, 1], e1[:, 2] * e2[:, 0] - e1[:, 0] * e2[:, 2], e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]], 1).astype(float); L = np.sqrt(F[:, 0] * F[:, 0] + F[:, 1] * F[:, 1] + F[:, 2] * F[:, 2])
    c = T.ravel(); by = np.argsort(c, kind='stable'); n = np.bincount(c, minlength=len(Q)); at = np.concatenate([[0], np.cumsum(n)]); m = n[c]; a = np.repeat(np.arange(len(c)), m); k = np.arange(len(a)) - np.repeat(np.cumsum(m) - m, m); j = by[at[c[a]] + k] // 3; i = a // 3
    ok = F[i, 0] * F[j, 0] + F[i, 1] * F[j, 1] + F[i, 2] * F[j, 2] > COS[A[i]] * L[i] * L[j]; ok |= i == j; W = np.stack([np.bincount(a[ok], F[j[ok], q], len(c)) for q in range(3)], 1); key = np.concatenate([c[:, None], W], 1); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); rank = np.empty(len(first), int); rank[np.argsort(first)] = np.arange(len(first)); return W, rank[inv.ravel()]
COS = np.array([round(math.cos(math.radians(a)) * 1000) / 1000 for a in range(181)]); zz = lambda a: np.where(a < 0, -2 * a - 1, 2 * a); planes = lambda a: a.astype('<u2').view(np.uint8).reshape(-1, 2).T.tobytes()
head, X, I, S, C, A, far = {}, [], [], [], [], [], []
for name, d in out.items():
    lo, hi = d['V'].min(0), d['V'].max(0); step = min(.012, max(.002, round(float((hi - lo).max()) / 8191, 4))); P, inv = np.unique(np.round((d['V'] - lo) / step).astype(np.int64), axis=0, return_inverse=True); T = inv.ravel()[d['T']]; ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]); T = T[ok]
    ok[ok] = np.any(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]) != 0, axis=1); T = inv.ravel()[d['T']][ok]; f = T.ravel(); _, first = np.unique(f, return_index=True); order = f[np.sort(first)]; back = np.zeros(len(P), int); back[order] = np.arange(len(order)); Q, T = P[order], back[T]; f = T.ravel()
    ang = np.round(d['A'][ok]).astype(int); W, g = corners(Q, T, ang); s = np.round(np.bincount(g, d['S'][ok].ravel()) / np.bincount(g) * 31).astype(int); X.append(zz(np.diff(Q, axis=0, prepend=0))); I.append(np.maximum.accumulate(np.concatenate([[-1], f]))[:-1] + 1 - f); S.append(s); C.append(d['C'][ok]); A.append(ang)
    N = W / np.linalg.norm(W, axis=1, keepdims=True); far.append(np.degrees(np.arccos(np.clip((N * d['N'][ok].reshape(-1, 3)).sum(1), -1, 1))))
    head[name] = [len(Q), [int((d['M'][ok] == m).sum()) for m in range(4)], len(s), step, [round(float(x), 4) for x in lo], [c if isinstance(c, (int, np.integer)) else list(c) for c in d['pal']]]
X, I = np.concatenate(X), np.concatenate(I); assert X.max() < 65536 and I.max() < 65536; z = zlib.compress(b''.join([planes(X[:, k]) for k in range(3)] + [planes(I)] + [np.concatenate(q).astype(np.uint8).tobytes() for q in (S, C, A)]), 9); b = base64.b64encode(z).decode(); dst = os.environ.get('PARTS_OUT') or os.path.join(HERE, '..', '..', '..', 'src', *(['regions', REGION] if REGION else ['models']), 'parts.data.ts')
open(dst, 'w').write("// Made by tools/blender/props (blender -b --python pack.py). Do not edit by hand.\n/** places, triangles of each kind, shades, step, lowest corner, colours */\nexport const PARTS_HEAD: Record<string, [number, number[], number, number, number[], (number | [string, number])[]]> = " + json.dumps(head, separators=(',', ':')) + ";\n/** the rocks one runs into, as blocks: for each its cuts a, b, c, d, inside where a*x + b*y + c*z < d */\nexport const PARTS_CUTS: Record<string, number[][][]> = " + json.dumps({n: [[[round(v, 4) + 0. for v in c] for c in q] for q in d['cuts']] for n, d in out.items() if d.get('cuts')}, separators=(',', ':')) + ";\nexport const PARTS_Z = '" + b + "';\n")
far = np.concatenate(far); print('parts', len(out), 'places', len(X), 'triangles', len(I) // 3, 'shades', sum(len(s) for s in S), 'packed', len(b)); print('corners turned by leaving out hidden sides: over 5 degrees %.1f%%, over 15 %.1f%%' % (100 * (far > 5).mean(), 100 * (far > 15).mean()))
