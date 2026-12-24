"""Builds every part and packs them into src/models/parts.data.ts. blender -b --python pack.py -- [names...]: given names, only these are built again and the rest is taken from the last run."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import base64, zlib, json, pickle, time, glob
for f in sorted(glob.glob(os.path.join(HERE, 'm_*.py'))): __import__(os.path.basename(f)[:-3])
only = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []; out = {}
for name, f, k in PARTS:
    pk = os.path.join(WORK, name + '.pkl')
    if only and not any(name.startswith(o) for o in only) and os.path.exists(pk): out[name] = pickle.load(open(pk, 'rb')); continue
    t0 = time.time(); p = Part(name, **{a: b for a, b in k.items()}); f(p); d = p.bake(); keys, V, N, C, S, I = {}, [], [], [], [], []; order = np.argsort(d['M'], kind='stable'); pal = []; n_ = []
    for m in range(4): n_.append(int((d['M'] == m).sum()))
    for i in order:
        c = d['C'][i]; ci = pal.index(c) if c in pal else (pal.append(c) or len(pal) - 1)
        for q in range(3):
            v = d['V'][d['T'][i][q]]; n = d['N'][i][q]; s = int(round(d['S'][i][q] * 31)); key = (*np.round(v, 4), *np.round(n, 1), ci, s)
            if key not in keys: keys[key] = len(V); V.append(v); N.append(n); C.append(ci); S.append(s * 8)
            I.append(keys[key])
    out[name] = dict(V=np.array(V), N=np.array(N), C=C, S=S, I=np.array(I), n=n_, pal=pal); pickle.dump(out[name], open(pk, 'wb')); print(f"{name:12s} {len(V):6d} points {len(I) // 3:6d} triangles, {d['cut']} hidden, {time.time() - t0:.1f} s", flush=True)
def oct(v):
    v = v / np.maximum(np.abs(v).sum(1, keepdims=True), 1e-9); x, y, z = v.T; f = z < 0; X = np.where(f, (1 - np.abs(y)) * np.where(x < 0, -1, 1), x); Y = np.where(f, (1 - np.abs(x)) * np.where(y < 0, -1, 1), y); return np.clip(np.round((np.stack([X, Y], 1) * .5 + .5) * 254), 0, 254).astype(np.uint8)
def planes(a): a = np.ascontiguousarray(a); return a.view(np.uint8).reshape(len(a), -1).T.tobytes()
head, blobs = {}, []
for name, d in out.items():
    lo, hi = d['V'].min(0), d['V'].max(0); hi = np.maximum(hi, lo + 1e-3); P = np.round((d['V'] - lo) / (hi - lo) * 4095).astype(np.int64); dP = np.diff(P, axis=0, prepend=P[:1] * 0); dI = np.diff(d['I'].astype(np.int64), prepend=0)
    blobs += [planes((dP & 0xffff).astype('<u2')), planes(oct(d['N'])), np.array(d['C'], np.uint8).tobytes(), np.array(d['S'], np.uint8).tobytes(), planes((dI & 0xffff).astype('<u2'))]; assert len(d['V']) < 65536
    head[name] = [len(d['V']), d['n'], [round(float(x), 4) for x in lo], [round(float(x), 4) for x in hi], [c if isinstance(c, (int, np.integer)) else list(c) for c in d['pal']]]
z = zlib.compress(b''.join(blobs), 9); b = base64.b64encode(z).decode(); dst = os.environ.get('PARTS_OUT') or os.path.join(HERE, '..', '..', '..', 'src', 'models', 'parts.data.ts')
open(dst, 'w').write("// Made by tools/blender/props (blender -b --python pack.py). Do not edit by hand.\nexport const PARTS_HEAD: Record<string, [number, number[], number[], number[], (number | [string, number])[]]> = " + json.dumps(head, separators=(',', ':')) + ";\nexport const PARTS_Z = '" + b + "';\n")
print('parts', len(out), 'points', sum(len(d['V']) for d in out.values()), 'triangles', sum(len(d['I']) // 3 for d in out.values()), 'packed', len(b))
