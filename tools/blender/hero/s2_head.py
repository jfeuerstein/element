"""Step 2. The head. The stylised sculpt keeps its planes (cheek, jaw, brow, ear) but is redrawn for a pen: the eye holes and the
mouth are closed over smoothly, because the game draws eyes and mouth itself; the nose is a small clean wedge; the landmarks go
where the drawn face expects them. Head space: origin at the head joint, one unit = 1.37 of the figure, y up, z forward."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import base64
D = np.load(work('body.npz')); P, Q, fs, w, gn = D['P'], D['Q'], D['fs'], D['w'], list(D['gn'])
H = 1.37; O = b2g(JP['head']); to = lambda p: (b2g(p) - O) / H; fro = lambda h: g2b(h * H + O)
EY, NY, MY, CY, EX = 0.0921, 0.0555, 0.0412, 0.0077, 0.0323               # what faceOf() gives for this face
reg = lambda *s: np.unique(Q[np.isin(fs, s)])
# ---- cut out the inside of eyes and mouth and close them
keepf = ~np.isin(fs, (37, 49)); up = np.intersect1d(reg(47), reg(49)); lo = np.intersect1d(reg(48), reg(49)); X = to(P)
F = [tuple(q) for q in Q[keepf]]; tag = list(fs[keepf]); X = list(X); 
a, b = up[np.argsort([X[i][0] for i in up])], lo[np.argsort([X[i][0] for i in lo])]; print('mouth', len(a), len(b), 'shared', len(np.intersect1d(a, b)))
ai, bi = list(a), list(b)
if ai[0] == bi[0]: pass
for i in range(len(ai) - 1):
    q = [ai[i], ai[i + 1], bi[i + 1], bi[i]]; q = [v for k, v in enumerate(q) if v not in q[:k]]
    if len(q) > 2: F.append(tuple(q)); tag.append(47)
for side in (1, -1):                                                     # an eye: rings that shrink to a point
    ring = [i for i in np.intersect1d(reg(28), reg(37)) if X[i][0] * side > 0]; c = np.mean([X[i] for i in ring], 0); ring.sort(key=lambda i: np.arctan2(X[i][1] - c[1], X[i][0] - c[0])); n = len(ring); prev = ring
    for k in range(1, 6):
        cur = []
        for i in ring: X.append(c + (X[i] - c) * (1 - k / 6)); cur.append(len(X) - 1)
        for i in range(n): F.append((prev[i], prev[(i + 1) % n], cur[(i + 1) % n], cur[i])); tag.append(28)
        prev = cur
    X.append(c); m = len(X) - 1
    for i in range(n): F.append((prev[i], prev[(i + 1) % n], m)); tag.append(28)
X = np.array(X); tag = np.array(tag); n = len(X)
E_ = set()
for f in F:
    for i in range(len(f)): p, q = f[i], f[(i + 1) % len(f)]; E_.add((min(p, q), max(p, q)))
E_ = np.array(sorted(E_)); nb = [[] for _ in range(n)]
for p, q in E_: nb[p].append(q); nb[q].append(p)
def reg2(*s): return np.unique([i for f, t in zip(F, tag) if t in s for i in f])
def grow(r, k=1):
    r = set(int(i) for i in r)
    for _ in range(k): r |= {j for i in r for j in nb[i]}
    return np.array(sorted(r))
def plate(X, free):
    """The smoothest skin that joins up with everything outside `free`."""
    free = np.array(sorted(set(int(i) for i in free))); rows = grow(free, 1); allv = grow(rows, 1); ix = {v: i for i, v in enumerate(allv)}; A = np.zeros((len(rows), len(allv)))
    for r, v in enumerate(rows): A[r, ix[v]] = 1; A[r, [ix[j] for j in nb[v]]] -= 1 / len(nb[v])
    fr = np.array([ix[v] for v in free]); fx = np.setdiff1d(np.arange(len(allv)), fr); s = np.linalg.lstsq(A[:, fr], -A[:, fx] @ X[allv[fx]], rcond=None)[0]; Y = X.copy(); Y[free] = s; return Y
def soft(mask, it): return smooth_field(mask, E_, n, it)
headv = np.zeros(n); headv[reg2(27, 28, 29, 44, 45, 46, 47, 48)] = 1; ears = reg2(29)
print('raw landmarks: eye', X[reg2(28)][X[reg2(28)][:, 0] > 0].mean(0).round(4), 'nose tip', X[reg2(45)][X[reg2(45)][:, 2].argmax()].round(4), 'nose low', X[reg2(45)][:, 1].min().round(4), 'mouth', X[ai].mean(0).round(4), 'crown', X[headv > 0][:, 1].max().round(4))
def drum(X, free, k):
    """The same, but stretched like a drum skin, so nothing can bulge; k mixes the two."""
    Y = plate(X, free); m = np.zeros(n); m[free] = 1; Z = smooth_field(Y, E_, n, 400, .9, 1 - m); return Y * (1 - k) + Z * k
def calm(X, r, it, w=3): m = np.zeros(n); m[r] = 1; return smooth_field(X, E_, n, it, .5, 1 - soft(m, w))
eye = grow(reg2(27, 28), 1); X = calm(drum(X, eye, .75), grow(eye, 1), 12)
lips = grow(reg2(47, 48), 1); flat = calm(drum(X, lips, .6), grow(lips, 1), 10); lipz = X[ai + bi][:, 1].mean(); mouth_y = X[reg2(47, 48)][:, 1][np.argsort(-X[reg2(47, 48)][:, 2])[:40]].mean(); X = flat
nose = grow(reg2(45), 2); base = plate(X, nose); tip = X[reg2(45)][X[reg2(45)][:, 2].argmax()]; nlow = X[reg2(45)][:, 1].min()
# ---- put the landmarks in place, height by height
eye_y = X[reg2(28)][:, 1].mean(); mid = np.where((headv > 0) & (np.abs(X[:, 0]) < .004) & (X[:, 2] > .02))[0]; chin = X[mid][:, 1].min(); crown = X[headv > 0][:, 1].max()
src = [chin - .1, chin, mouth_y, nlow + .003, eye_y, crown]; dst = [CY - .1, CY, MY, NY - .001, EY, .1965]; print('heights', np.round(src, 4), '->', np.round(dst, 4))
def ymap(y):                                                             # monotone cubic through the pairs
    s, d = np.array(src), np.array(dst); h = np.diff(s); m = np.diff(d) / h; t = np.empty(len(s)); t[0], t[-1] = m[0], m[-1]; t[1:-1] = 2 * m[:-1] * m[1:] / (m[:-1] + m[1:]); i = np.clip(np.searchsorted(s, y) - 1, 0, len(h) - 1); u = (y - s[i]) / h[i]
    return d[i] * (1 + 2 * u) * (1 - u) ** 2 + t[i] * h[i] * u * (1 - u) ** 2 + d[i + 1] * u * u * (3 - 2 * u) + t[i + 1] * h[i] * u * u * (u - 1)
hw = soft(headv, 14); hw[headv > 0] = np.maximum(hw[headv > 0], .0)
def mv(X): Y = X.copy(); Y[:, 1] = ymap(X[:, 1]); return Y
Xn, Bn = mv(X), mv(base)
# ---- widths and depths, height by height, from the rows the drawn faces were tuned on
old = json.load(open(os.environ['HERO_OLD'])); arr = lambda k: np.frombuffer(base64.b64decode(old['attrs'][k]['data']), dtype=dict(Float32Array=np.float32, Uint16Array=np.uint16)[old['attrs'][k]['type']]).reshape(-1, old['attrs'][k]['size'])
op, of, od, ow = arr('position'), arr('aFace'), arr('aFold'), arr('skinWeight'); oj = arr('skinIndex'); s = (of[:, 2] > .85) & (od[:, 3] > -.5) & (oj[:, 1] != 1)
ys = np.linspace(CY + .001, .194, 48); band = .0035
def prof(p, noear=None):
    r = []
    for y in ys:
        q = p[np.abs(p[:, 1] - y) < band]; c = q[np.abs(q[:, 0]) < .010]; r.append((np.abs(q[:, 0]).max() if len(q) else np.nan, c[:, 2].max() if len(c) else np.nan, c[:, 2].min() if len(c) else np.nan))
    r = np.array(r)
    for k in range(3): g = np.isfinite(r[:, k]); r[:, k] = np.interp(ys, ys[g], r[g, k])
    return r
def fill(p, faces, k=7):
    """Points spread all over the faces, so that a height is never measured between two rows."""
    q = np.array([list(f) + [f[-1]] * (4 - len(f)) for f in faces]); u, v = [g.ravel()[:, None, None] for g in np.meshgrid(np.linspace(0, 1, k), np.linspace(0, 1, k))]; return ((p[q[:, 0]] * (1 - u) + p[q[:, 1]] * u) * (1 - v) + (p[q[:, 3]] * (1 - u) + p[q[:, 2]] * u) * v).reshape(-1, 3)
skullv = np.setdiff1d(np.where(headv > 0)[0], grow(ears, 2)); sk = np.zeros(n, bool); sk[skullv] = True; A = prof(fill(Bn, [f for f in F if all(sk[i] for i in f)]))
ox = np.frombuffer(base64.b64decode(old['index']['data']), dtype=dict(Uint32Array=np.uint32, Uint16Array=np.uint16)[old['index']['type']]).reshape(-1, 3); T = prof(fill((op - O) / H, ox[s[ox].all(1)], 5))
K = .62                                                                  # how far the widths and depths go to the rows of the drawn faces
print('  y    src w f b | want w f b')
for i in range(0, 48, 4): print(ys[i].round(3), A[i].round(4), T[i].round(4))
def warp(Y, Z):
    """Moves Y so that the outline of Z, at every height, becomes the wanted one."""
    y = np.clip(Y[:, 1], ys[0], ys[-1]); a = [np.interp(y, ys, A[:, k]) for k in range(3)]; t = [np.interp(y, ys, A[:, k] * (1 - K) + T[:, k] * K) for k in range(3)]; R = Y.copy()
    R[:, 0] = Y[:, 0] * t[0] / a[0]; c0, c1 = -.012, -.012; z = Y[:, 2] - c0; f = sstep(-.03, .03, z); R[:, 2] = c1 + z * (f * (t[1] - c1) / (a[1] - c0) + (1 - f) * (t[2] - c1) / (a[2] - c0)); return R
chinw = (sstep(CY - .006, CY + .012, Xn[:, 1]) * (1 - (1 - sstep(-.03, .01, Xn[:, 2])) * (1 - sstep(.045, .080, Xn[:, 1]))))[:, None]                     # under the jaw nothing is stretched; the neck hangs on
Xw, Bw = warp(Xn, Bn), warp(Bn, Bn); Xw = Xn + (Xw - Xn) * chinw; Bw = Bn + (Bw - Bn) * chinw
# ---- a small clean nose: the sculpted one, narrower and lower, with its nostrils smoothed over
dn = Xw - Bw; dn = smooth_field(dn, E_, n, 3); side = np.abs(Bw[:, 0]); NW, ND = .74, .60
N = Bw + dn * [NW, .55, ND]; Y = Xw.copy(); Y[nose] = N[nose]; Y[nose, 0] = Bw[nose, 0] * NW + dn[nose, 0] * NW; e = soft(np.isin(np.arange(n), nose).astype(float), 2)[:, None]; Y = Xw * (1 - e) + (Bw * [NW * .5 + .5, 1, 1] + dn * [NW, .5, ND]) * e
# ---- lips: hardly there; a drawn mouth sits on them
G = lambda x, m, s: np.exp(-((x - m) / s) ** 2); ax = np.abs(Y[:, 0]); front = sstep(.03, .05, Y[:, 2])
Y[:, 2] += front * (.0009 * G(ax, 0, .0165) * G(Y[:, 1], MY + .0042, .0046) + .0010 * G(ax, 0, .0140) * G(Y[:, 1], MY - .0056, .0046) - .0007 * G(ax, 0, .016) * G(Y[:, 1], MY, .0018) - .0018 * G(ax, 0, .017) * G(Y[:, 1], MY - .0148, .0052))
# ---- ears: a little smaller, closer to the skull, top at the brow and lobe at the nose
for sg in (1, -1):
    r = grow([i for i in ears if Y[i][0] * sg > 0], 1); m = np.zeros(n); m[r] = 1; m = soft(m, 3); inner = np.setdiff1d(r, ears); c = Y[inner].mean(0); q = (Y - c); q[:, 1] *= .86; q[:, 2] *= .86; q[:, 0] *= .62; c2 = c + [0, (EY * .5 + NY * .5 + .004) - c[1], 0]; Y = Y * (1 - m[:, None]) + (c2 + q) * m[:, None]
nape = (1 - sstep(-.03, .0, Y[:, 2])) * (1 - sstep(.05, .075, Y[:, 1])) * sstep(-.05, -.02, Y[:, 1]) * (1 - soft(np.isin(np.arange(n), ears).astype(float), 3)); Y = smooth_field(Y, E_, n, 30, .5, 1 - nape); Wv = np.zeros((n, w.shape[1])); Wv[:len(w)] = w; Wv[len(w):, gn.index('head')] = 1
ns = Wv[:, gn.index('head')]; k = np.maximum(ns, headv)[:, None]; Z = X * (1 - k) + Y * k                                       # the neck follows as far as it belongs to the head
Pn = P; full = np.concatenate([P, np.zeros((n - len(P), 3))]); mvd = k[:, 0] > 0; full[mvd] = fro(Z)[mvd]
for s, sg in (('L', 1), ('R', -1)):                                       # the hands a tenth smaller, or a fist hides the face
    h = JP['h' + s]; ax = (JP['h' + s] - JP['f' + s]); ax /= np.linalg.norm(ax); k = full[:, 0] * sg > .38; e = (full[k] - h) @ ax; full[k] = h + (full[k] - h) * (1 - .10 * sstep(-.012, .030, e))[:, None]
used = np.zeros(n, bool); used[np.unique([i for f in F for i in f])] = True; ren = np.cumsum(used) - 1
F4 = np.array([[ren[i] for i in f] + ([-1] if len(f) == 3 else []) for f in F]); print('verts', used.sum(), 'faces', len(F4), 'head from', Z[headv > 0][:, 1].min().round(4), 'to', Z[headv > 0][:, 1].max().round(4), 'half width', np.abs(Z[skullv][:, 0]).max().round(4), 'ear', np.abs(Z[ears][:, 0]).max().round(4), 'nose', Z[headv > 0][:, 2].max().round(4))
np.savez(work('figure.npz'), P=full[used], F=F4, tag=tag, w=Wv[used], gn=np.array(gn), head=headv[used])
