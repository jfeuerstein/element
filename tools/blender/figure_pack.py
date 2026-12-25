"""The one way people are packed: the hero (hero/s9_export.py), heads (cast/pack.py) and dressed bodies (cast/body/pack.py) all end here, and src/models/figure.ts reads them.
Needs numpy only. What is stored, and what is worked out again while loading:
  triangles   a walk over the surface, one letter each: a new corner, the next or the last edge of the rim, both, nothing here, an old corner, or a fresh start
  positions   whole steps of `step` metres, as the miss from the corner that would make two triangles a flat diamond
  outline     the direction is the mean of the triangles round a point, stored only where the sculpt says otherwise (off by less than LINE degrees)
  normals     guessed from the outline direction and from how the last points differed from theirs; the miss is stored (off by less than `shade` degrees). A face keeps the very numbers it was sculpted with
  the rest    joints, kind and the last two fold numbers are one entry of a short list; weights, fold, line width and painted shade are misses too
A point is told from another by everything it carries, never by its place alone: the inside of the mouth lies exactly on the upper lip and stays apart from it."""
import base64, json, math, zlib, numpy as np
LINE = 2.9                                                                # degrees; the edge of a shade shows far less than that, so `shade` is finer
FOLD = ((300, 10000), (512, 512))                                         # steps of the two fold numbers: cloth and skin, face and hair
KIND = dict(HERO=dict(step=1e-4, shade=.5), HEAD=dict(step=5e-5, shade=1., face=16), BODY=dict(step=1e-4, shade=.5),
            CITYHEAD=dict(step=1e-4, shade=1., face=16), CITYBODY=dict(step=2.5e-4, shade=1.))      # how finely each is stored: a head is seen from nearer, a coat has wide calm planes. CITY...: the regions beyond the delta, clothes to a quarter of a millimetre and one degree, heads to a tenth of a millimetre as the hero is, a sixth smaller and not to be told apart by eye
def oct(v):
    v = v / np.maximum(np.abs(v).sum(1, keepdims=True), 1e-9); x, y, z = v.T; f = z < 0; X = np.where(f, (1 - np.abs(y)) * np.where(x < 0, -1, 1), x); Y = np.where(f, (1 - np.abs(x)) * np.where(y < 0, -1, 1), y); return np.clip(np.round((np.stack([X, Y], 1) * .5 + .5) * 4095), 0, 4095).astype(np.int64)
def unoct(q):
    x, y = q[:, 0] / 2047.5 - 1, q[:, 1] / 2047.5 - 1; w = 1 - np.abs(x) - np.abs(y); f = w < 0; X = np.where(f, (1 - np.abs(y)) * np.where(x < 0, -1, 1), x); Y = np.where(f, (1 - np.abs(x)) * np.where(y < 0, -1, 1), y); v = np.stack([X, Y, w], 1); return v / np.linalg.norm(v, axis=1, keepdims=True)
def joints(W):
    """The three strongest joints of a point, in the order of the skeleton (255: none), and their weights in 255ths."""
    n = len(W); o = np.argsort(-W, 1)[:, :3]; w = np.take_along_axis(W, o, 1); w = w / w.sum(1, keepdims=True); j = np.where(w > .004, o, 255); w = np.where(j == 255, 0, w); s = np.argsort(j, 1, kind='stable'); j = np.take_along_axis(j, s, 1); w = np.take_along_axis(w, s, 1); q = np.round(w * 255).astype(int); q[np.arange(n), q.argmax(1)] += 255 - q.sum(1); return j, np.maximum(q, 0)
def split(parts):
    """Lists of parts (P N U C L S K G W per point, C per face, F faces of 3 or 4) as one set of arrays, every triangle with its colour."""
    out = {k: [] for k in 'PNULSKGWIC'}; base = 0
    for d in parts:
        I = []; c = []
        for f, q in zip(d['F'], d['C']):
            f = [int(i) for i in f if i >= 0]; I.append(f[:3]); c.append(int(q))
            if len(f) == 4: I.append([f[0], f[2], f[3]]); c.append(int(q))
        for k in 'PNULSKGW': out[k].append(np.asarray(d[k], float))
        out['I'].append(np.array(I) + base); out['C'].append(np.array(c)); base += len(d['P'])
    return {k: np.concatenate(v) for k, v in out.items()}
def walk(T, col):
    """The triangles as a walk. Letters: 0 a new corner, 1 the corner after the next edge of the rim, 2 the one before the last, 3 both (a hole closes), 4 nothing beyond this edge, 5 an old corner,
    6 + 1, 2, 4 a new start, the bits telling which corners are old; 16 more where the colour changes. figure.ts takes the same steps."""
    he = {}
    for t, (a, b, c) in enumerate(T):
        for e in ((a, b), (b, c), (c, a)): he.setdefault(e, []).append(t)
    done = bytearray(len(T)); ids = {}; order = []; ops = []; refs = []; par = []; cols = []; A = []; B = []; C = []; Q = []; nx = []; pv = []; dead = []; out = {}; tris = []; last = 0
    def edge(a, b, c, q): A.append(a); B.append(b); C.append(c); Q.append(q); nx.append(-1); pv.append(-1); dead.append(0); return len(A) - 1
    def link(i, j): nx[i] = j; pv[j] = i
    def vert(v, p):
        if v in ids: refs.append(len(order) - 1 - ids[v]); return 1
        ids[v] = len(order); order.append(v); par.append([ids[q] for q in p] if p else [len(order) - 2] * 3); return 0
    def say(o, q, was): ops.append(o + 16 * (q != was)); q != was and cols.append(q)
    for s in range(len(T)):
        if done[s]: continue
        a, b, c = T[s]; q = col[s]; done[s] = 1; tris.append(s); k = vert(a, None); k |= vert(b, None) << 1; k |= vert(c, None) << 2; say(6 + k, q, last); last = q
        i, j, k = edge(a, b, c, q), edge(b, c, a, q), edge(c, a, b, q); link(i, j); link(j, k); link(k, i); out[a], out[b], out[c] = i, j, k; st = [k, j, i]
        while st:
            e = st.pop()
            if dead[e]: continue
            a, b, c = A[e], B[e], C[e]; dead[e] = 1; t = next((t for t in he.get((b, a), ()) if not done[t]), -1)
            if t < 0: ops.append(4); continue
            done[t] = 1; tris.append(t); q = last = col[t]; x = next(v for v in T[t] if v != a and v != b); i, j = pv[e], nx[e]; l = i != e and not dead[i] and A[i] == x and B[i] == a; r = j != e and not dead[j] and B[j] == x and A[j] == b; k = out.get(x, -1)
            if l and r and i != j: say(3, q, Q[e]); dead[i] = dead[j] = 1; out[a] = out[b] = out[x] = -1; link(pv[i], nx[j])
            elif r: say(1, q, Q[e]); dead[j] = 1; g = edge(a, x, b, q); out[b] = -1; out[a] = g; link(i, g); link(g, nx[j]); st.append(g)
            elif l: say(2, q, Q[e]); dead[i] = 1; g = edge(x, b, a, q); out[a] = -1; out[x] = g; link(pv[i], g); link(g, j); st.append(g)
            else:
                say(5 if vert(x, (a, b, c)) else 0, q, Q[e]); g, h = edge(a, x, b, q), edge(x, b, a, q); out[a] = g; out[x] = h; link(i, g); link(h, j)
                if k >= 0: p = pv[k]; link(g, k); link(p, h)
                else: link(g, h)
                st += [g, h]
    assert len(A) <= 2 * len(T) + len(order), 'more edges than figure.ts has room for'; return np.array(order), par, ops, refs, cols, tris
def frame(x, y, z): s = 1. if z >= 0 else -1.; a = -1 / (s + z); b = x * y * a; return 1 + s * x * x * a, s * b, -s * x, b, s + y * y * a, -y
def miss(g, v, st):
    """How far `v` lies from the guess `g`, as two whole numbers, and what the reader makes of them."""
    x, y, z = g; a, b, c, d, e, f = frame(x, y, z); t = 1 + x * v[0] + y * v[1] + z * v[2]
    if t < 1e-5: v = (a, b, c); t = 1e-3                                   # straight back: a thousand steps to any side is as good
    k = 1 / t / st; p = round((a * v[0] + b * v[1] + c * v[2]) * k); q = round((d * v[0] + e * v[1] + f * v[2]) * k)
    if not p and not q: return 0, 0, g
    u = p * st; w = q * st; s = u * u + w * w; i = 1 / (1 + s); r = (1 - s) * i; u = 2 * u * i; w = 2 * w * i; return p, q, (r * x + u * a + w * d, r * y + u * b + w * e, r * z + u * c + w * f)
zig = lambda d: 2 * d if d >= 0 else -2 * d - 1                            # small numbers of either sign as small numbers
def pour(streams):
    """Numbers as bytes, like bytes together, and the sizes: two for each stream, how many bytes a number takes and how many numbers there are. 0 bytes: one each, and 255 stands for the next
    of the rare large ones, which come first of all, three bytes each. A stream of nothing but zeros is left out."""
    size = []; raw = []; big = []
    for q in streams:
        q = np.array(q, np.int64); m = 1; large = q > 254
        if not q.any(): size += [1, 0]; continue
        while q.max() >> 8 * m: m += 1
        if m > 1 and large.sum() * 40 < len(q): big += (q[large] - 255).tolist(); size += [0, len(q)]; raw.append(np.minimum(q, 255).astype(np.uint8).tobytes()); continue
        size += [m, len(q)]; raw += [((q >> 8 * i) & 255).astype(np.uint8).tobytes() for i in range(m)]
    big = np.array(big, np.int64); return [len(big), *size], [((big >> 8 * i) & 255).astype(np.uint8).tobytes() for i in range(3)] + raw
def squeeze(b):
    """One stream after another, each with the setting that packs it best."""
    out = []
    for q in b:
        best = None
        for s in (zlib.Z_DEFAULT_STRATEGY, zlib.Z_FILTERED, zlib.Z_HUFFMAN_ONLY):
            for m in (8, 9): c = zlib.compressobj(9, zlib.DEFLATED, -15, m, s); r = c.compress(q) + c.flush(zlib.Z_SYNC_FLUSH); best = r if best is None or len(r) < len(best) else best
        out.append(best)
    return b''.join(out) + b'\x03\x00'
def pack(P, N, U, L, S, K, G, J, W, I, C, step, shade, face=1):
    """Points in metres with everything they carry, triangles I with their colours C. `shade`: how far a normal may be off, in degrees; `face`: how coarsely a face keeps its own, in 4095ths. `sum` adds up the normals, so that a test can tell whether figure.ts still arrives at the same ones. Returns the head of the pack, its string, and for tests the points and triangles in their new order."""
    J = np.array(J, int); W = np.array(W, int); K = np.asarray(K, int); r = np.arange(len(P)); W[r, W.argmax(1)] += np.where((J == 0) & (W == 1) & (np.arange(3) > 0), 1, 0).sum(1); W = np.where((J == 0) & (W == 1) & (np.arange(3) > 0), 0, W); J = np.where(W > 0, J, 255); assert (W.sum(1) == 255).all(), 'weights do not add up'
    X = np.round(np.asarray(P) / step).astype(np.int64); o = X.min(0); X -= o; L = np.round(np.clip(L, 0, 2.5) * 25).astype(int); S = np.clip(np.round(np.asarray(S) * 255), 0, 255).astype(int); G = np.asarray(G, float); F = np.round(G[:, :2] * np.array(FOLD)[(K > 1).astype(int)]).astype(np.int64); Z = np.round(G[:, 2:], 4) + 0.
    O = np.minimum(np.round(oct(N) / face).astype(int) * face, 4095); fn = K == 2; full = np.concatenate([np.round(np.asarray(P) * 1e6), O, oct(U), L[:, None], S[:, None], K[:, None], F, np.round(Z * 1e4), J, W], 1).astype(np.int64)
    _, first, inv = np.unique(full, axis=0, return_index=True, return_inverse=True); T = first[inv.ravel()][np.asarray(I)]; C = np.asarray(C, int); ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 2] != T[:, 0]); T = T[ok]; C = C[ok]; order, par, ops, refs, cols, tris = walk(T.tolist(), C.tolist()); n = len(order)
    at = np.zeros(len(P), int); at[order] = np.arange(n); T = at[T][tris]; C = C[tris]; X, L, S, K, F, Z, J, W, O = (a[order] for a in (X, L, S, K, F, Z, J, W, O)); unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-12); N = unit(np.asarray(N, float)[order]); U = unit(np.asarray(U, float)[order]); O = np.round(O / face).astype(int)
    y = X[T].astype(float); e, f = y[:, 1] - y[:, 0], y[:, 2] - y[:, 0]; c = np.stack([e[:, 1] * f[:, 2] - e[:, 2] * f[:, 1], e[:, 2] * f[:, 0] - e[:, 0] * f[:, 2], e[:, 0] * f[:, 1] - e[:, 1] * f[:, 0]], 1); M = np.zeros((n, 3))
    for k in range(3): np.add.at(M, T[:, k], c)
    fold = (F != 0).any(1); key = np.concatenate([J, K[:, None], np.round(Z * 1e4).astype(int), np.zeros((n, 1), int)], 1); has = {tuple(q) for q in key[fold]}; key[:, 6] = [tuple(q) in has for q in key]; names, cl = np.unique(key, axis=0, return_inverse=True); cl = cl.ravel(); assert len(names) < 250, 'the last two numbers of a fold are kept by kind, not by point: give each piece one of its own'; out = {k: [] for k in ('x', 'y', 'z', 'c', 'w', 'v', 'l', 's', 'f', 'g', 'u', 'U', 'n', 'N', 'o', 'O')}
    stU, stN = round(math.radians(LINE) / 2 ** .5, 5), round(math.radians(shade) / 2 ** .5, 5); D = [(0., 0., 0.)] * (n + 1); X_, L_, S_, F_, O_, W_, J_ = ([list(map(int, q)) for q in a] + [[0] * a.shape[1]] for a in (X, L[:, None], S[:, None], F, np.where((K == 2)[:, None], O, 0), W, J)); byte = lambda d: zig((d + 128) % 256 - 128); err = [0., 0.]; seen = 0
    wt = lambda v, j: sum(w for w, k in zip(W_[v], J_[v]) if k == j and w)
    for i in range(n):
        a, b, c = par[i] if i else (n, n, n); k = int(K[i])
        for q, m in enumerate('xyz'): out[m].append(zig(X_[i][q] - X_[a][q] - X_[b][q] + X_[c][q]))
        out['c'].append(0 if a < n and cl[a] == cl[i] else 1 if b < n and cl[b] == cl[i] else 2 + int(cl[i]))
        for m, q in (('w', 0), ('v', 1)):
            if W_[i][q + 1]: j = J_[i][q]; out[m].append(byte(W_[i][q] - min(255, max(0, wt(a, j) + wt(b, j) - wt(c, j)))))
        out['l'].append(byte(L_[i][0] - L_[a][0])); out['s'].append(byte(S_[i][0] - S_[a][0]))
        if key[i, 6]:
            for m, q in (('f', 0), ('g', 1)): out[m].append(zig(F_[i][q] - F_[a][q] - F_[b][q] + F_[c][q]))
        x, y, z = M[i].tolist(); l = math.sqrt(x * x + y * y + z * z); g = (x / l, y / l, z / l) if l else (0., 0., 1.); v = U[i].tolist(); p, q, u = miss(g, v, stU); out['u'].append(zig(p)); out['U'].append(zig(q)); err[0] = max(err[0], 1 - sum(s * t for s, t in zip(u, v)))
        if k == 2:
            for m, q in (('o', 0), ('O', 1)): out[m].append(zig(O_[i][q] - O_[a][q] - O_[b][q] + O_[c][q]))
            w = unoct(np.minimum(O[i:i + 1] * face, 4095))[0].tolist()
        else: h = .5 if k == 3 else .25; d, e = D[a], D[b]; x, y, z = (u[q] + h * (d[q] + e[q]) for q in range(3)); l = math.sqrt(x * x + y * y + z * z); v = N[i].tolist(); p, q, w = miss((x / l, y / l, z / l) if l > 1e-6 else (0., 0., 1.), v, stN); out['n'].append(zig(p)); out['N'].append(zig(q)); err[1] = max(err[1], 1 - sum(s * t for s, t in zip(w, v)))
        D[i] = (w[0] - u[0], w[1] - u[1], w[2] - u[2]); seen += sum(math.floor(float(np.float32(q)) * 1000 + .5) for q in w)
    deg = [math.degrees(math.acos(max(-1, 1 - e))) for e in err]; assert deg[0] < 3 and deg[1] < 3, deg; size, raw = pour([ops, cols, refs, *out.values()])
    cls = [[int(j), int(k), int(l), int(q), float(z), float(w), int(h)] for (j, k, l, q, z, w, h) in ((*q[:4], q[4] / 1e4, q[5] / 1e4, q[6]) for q in names.tolist())]; num = lambda v: int(v) if v == int(v) else v
    head = dict(n=len(np.unique(T.ravel() * 256 + np.repeat(C, 3))), t=len(T), v=n, step=step, o=o.tolist(), face=face, miss=[stU, stN], cls=[num(v) for q in cls for v in q], s=size, sum=seen); return head, base64.b64encode(squeeze(raw)).decode(), dict(order=order, tris=T, col=C, deg=deg, sizes=[len(squeeze([r])) for r in raw])
def write(path, name, note, head, z, **more):
    """`more`: plain fields that travel with the pack: the measured nose `m`, the colours' names `pal`, the sizes `dim`."""
    line = lambda v: json.dumps(v, separators=(',', ':')) if not isinstance(v, dict) else json.dumps(v); open(path, 'w').write(note.rstrip('\n') + '\nexport const ' + name + ' = { ' + ', '.join(f'{k}: {line(v)}' for k, v in {**head, **more}.items()) + f", z: '{z}' }};\n"); return len(z)
def points(path):
    """Where the points of a packed figure rest, in metres, and the colour each has first: for steps that build on what another has packed. The walk of figure.ts, without the rest."""
    src = open(path).read(); h = {}; J = json.JSONDecoder(); raw = zlib.decompressobj(-15).decompress(base64.b64decode(src[src.index("z: '") + 4:src.rindex("'")]))
    for k in ('v', 'step', 'o', 's'): h[k] = J.raw_decode(src, src.index(f' {k}: ') + len(k) + 3)[0]
    byte = lambda at, n: np.frombuffer(raw, np.uint8, n, at).astype(np.int64); E = h['s'][0]; big = sum(byte(i * E, E) << 8 * i for i in range(3)); out = []; at = 3 * E; got = 0
    for m, n in list(zip(h['s'][1::2], h['s'][2::2]))[:6]:
        q = byte(at, n) if n else np.zeros(h['v'], np.int64)
        for i in range(1, m): q = q + (byte(at + i * n, n) << 8 * i)
        if not m: w = q == 255; q[w] += big[got:got + w.sum()]; got += w.sum()
        out.append(q); at += max(m, 1) * n
    ops, cols, refs, *d = out; ops, cols, refs = ops.tolist(), iter(cols.tolist()), iter(refs.tolist()); d = np.stack([(q >> 1) ^ -(q & 1) for q in d], 1).tolist(); P = []; col = []; A = []; B = []; C = []; Q = []; nx = []; pv = []; dead = []; edge_at = {}; st = []; last = 0
    def edge(a, b, c, q): A.append(a); B.append(b); C.append(c); Q.append(q); nx.append(-1); pv.append(-1); dead.append(0); return len(A) - 1
    def link(i, j): nx[i] = j; pv[j] = i
    def born(a, b, c, q): i = len(P); P.append([d[i][k] + (P[a][k] + P[b][k] - P[c][k] if a >= 0 else 0) for k in range(3)]); col.append(q); return i
    for o in ops:
        e = -1
        while st:
            e = st.pop()
            if not dead[e]: break
            e = -1
        if o == 4: dead[e] = 1; continue
        q = last = next(cols) if o & 16 else last if e < 0 else Q[e]; o &= 15
        if e < 0: a, b, c = [len(P) - 1 - next(refs) if o - 6 >> k & 1 else born(*[len(P) - 1] * 3, q) for k in range(3)]; i, j, k = edge(a, b, c, q), edge(b, c, a, q), edge(c, a, b, q); link(i, j); link(j, k); link(k, i); edge_at[a], edge_at[b], edge_at[c] = i, j, k; st = [k, j, i]; continue
        a, b, i, j = A[e], B[e], pv[e], nx[e]; dead[e] = 1
        if o == 3: dead[i] = dead[j] = 1; edge_at[a] = edge_at[b] = edge_at[A[i]] = -1; link(pv[i], nx[j])
        elif o == 1: dead[j] = 1; g = edge(a, B[j], b, q); edge_at[b] = -1; edge_at[a] = g; link(i, g); link(g, nx[j]); st.append(g)
        elif o == 2: x = A[i]; dead[i] = 1; g = edge(x, b, a, q); edge_at[a] = -1; edge_at[x] = g; link(pv[i], g); link(g, j); st.append(g)
        else:
            x = len(P) - 1 - next(refs) if o else born(a, b, C[e], q); k = edge_at.get(x, -1); g, h_ = edge(a, x, b, q), edge(x, b, a, q); edge_at[a] = g; edge_at[x] = h_; link(i, g); link(h_, j)
            if k >= 0: p = pv[k]; link(g, k); link(p, h_)
            else: link(g, h_)
            st += [g, h_]
    assert len(P) == h['v'], (len(P), h['v']); return (np.array(P) + h['o']) * h['step'], np.array(col)
