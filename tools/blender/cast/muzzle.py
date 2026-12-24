"""Mouth and nose of anybody, cast or hero. Each mark of the lower face is made once: here, on the mesh.
The skin round the mouth is cut out and laid again as rings round a real slit, whose two edges lie on one level line, y = my, from corner to corner. The
two edges are joined by a strip that is folded shut at rest: the inside of the mouth. The game moves these points by the numbers of the drawn mouth (`uMo`), so
line, colour, outline and form are always the same mouth. The underside of the nose is marked as shade and the nostrils are two small leaves on it."""
from kit import *
E_ = (0, .0005, .0013, .0023, .0035, .0049, .0066, .0088)                 # how far each ring lies from the slit
T_ = (0, .06, .20, .50, .80, .94, 1)                                      # the strip inside, from the upper edge to the lower
def width(look, F):
    """Half the width of the resting mouth, as faceSet() in face.ts has it."""
    q = F['q']; return (.0160 + (1 - look['fem']) * .0022 - F['kid'] * .0024) * (1 + (0 if look.get('own') else .13) * np.sin(look['seed'] * 1.3) + q['mw'])
def heights(f, kid, lip):
    """How high the upper and the lower lip are; face.ts colours exactly these (lipSize)."""
    return (.0040 + .0004 * f) * (1 - .22 * kid) * (1 + lip * .5), (.0052 + .0006 * f) * (1 - .22 * kid) * (1 + lip * .5)
bow = lambda u: np.maximum(1 - np.abs(u) ** 2.4, 0)                       # an edge of a lip, from corner to corner ...
cupid = lambda u: 1 - .22 * np.exp(-(u / .13) ** 2)                       # ... and the dip in the middle of the upper one
def lay(X, F, tag, my, w0):
    """Cuts the mouth in. X points in head space, y already where the game wants it and the lips flat; F faces with -1 for the missing fourth. Returns
    X, F, tag and T: 0, or 1 + how far down the inside of the mouth a point lies."""
    n0 = len(X); f = lambda q: [int(i) for i in q if i >= 0]; sf = Surf(X, F); on = lambda x, y: .20 - sf.ray(np.array([x, y, .20]), np.array([0, 0, -1.]), .3)
    e = (np.maximum(np.abs(X[:, 0]) - w0 * .55, 0) / (w0 * .45 + .0115)) ** 2 + ((X[:, 1] - my) / np.where(X[:, 1] > my, .0105, .0125)) ** 2; inn = (e < 1) & (X[:, 2] > .03)
    cut = np.array([all(inn[i] for i in f(q)) for q in F])
    for _ in range(40):                                                   # the hole has to be one plain ring: whatever pinches it is taken out too
        ed, out = {}, set()
        for q, c in zip(F, cut):
            q = f(q)
            for a, b in zip(q, q[1:] + q[:1]):
                if c: ed[(a, b)] = 1
                else: out.add((min(a, b), max(a, b)))
        rim = {}; cnt = {}
        for a, b in ed:
            if (min(a, b), max(a, b)) in out: rim[a] = b; cnt[a] = cnt.get(a, 0) + 1
        bad = {a for a, c in cnt.items() if c > 1}; a = max(rim, key=lambda i: X[i][1]); loop = [a]
        while rim.get(loop[-1], a) != a and len(loop) < 999: loop.append(rim[loop[-1]])
        if not bad and len(loop) == len(rim): break
        more = bad or set(rim) - set(loop); cut |= np.array([any(i in more for i in f(q)) for q in F])
    else: raise SystemExit('no plain ring round the mouth')
    L = np.array(loop); ccw = np.sum(X[L][:, 0] * np.roll(X[L][:, 1], -1) - np.roll(X[L][:, 0], -1) * X[L][:, 1]) > 0; L = L if ccw else L[::-1]                      # round from the person's left over the top
    if len(L) % 2: raise SystemExit('odd ring round the mouth')
    m = len(L); h = m // 2; ang = np.arctan2(X[L][:, 1] - my, X[L][:, 0] / 1.7); i0 = min(range(m), key=lambda i: abs(np.angle(np.exp(1j * ang[i]))) + abs(np.angle(np.exp(1j * (ang[(i + h) % m] - np.pi))))); L = np.roll(L, -i0); ph = np.concatenate([np.linspace(0, np.pi, h + 1)[:-1], np.linspace(np.pi, 2 * np.pi, h + 1)[:-1]])
    P, R = [], []
    for k, d in enumerate(E_):
        g = (d / E_[-1]) ** 1.6 * .62; r = []
        for j in range(m):
            q = np.array([(w0 + d * .9) * np.cos(ph[j]), my + d * np.sin(ph[j]) + (.00012 * np.sign(np.round(np.sin(ph[j]), 6)) if k == 0 else 0)]) * (1 - g) + X[L[j]][:2] * g; r.append(n0 + len(P)); P.append([q[0], q[1], on(*q)])
        R.append(r)
    R.append(list(L)); FF, TG = [], []
    for a, b in zip(R, R[1:]):
        for j in range(m): FF.append([a[j], b[j], b[(j + 1) % m], a[(j + 1) % m]]); TG.append(47)
    # the inside: from one corner to the other, each column between two points of the slit that stand over each other
    T = [0.] * len(P); C = [(R[0][j], R[0][-j % m]) for j in range(h + 1)]; I = []
    for up, lo in C: I.append([n0 + len(P) + i for i in range(len(T_))]); P += [P[up - n0]] * len(T_); T += [1 + t for t in T_]
    for j in range(h):
        for i in range(len(T_) - 1): FF.append([I[j][i], I[j + 1][i], I[j + 1][i + 1], I[j][i + 1]]); TG.append(49)
    F2 = np.concatenate([F[~cut], np.array(FF)]); X2 = np.concatenate([X, np.array(P)]); return X2, F2, np.concatenate([tag[~cut], TG]), np.concatenate([np.zeros(n0), T])
def flat(X, F, my, ny):
    """Before the lips are set on: from under the nose to the chin the middle of the face is one calm slope with a little fullness, with none of the dips and
    steps of the skull it came from. Each upright section is drawn anew between a point under the nose and one on the chin, so it stays as round across as it was."""
    ax = np.abs(X[:, 0]); y = X[:, 1]; y1, y0 = ny - .0062, my - .0235; w = np.clip((.029 - ax) / .015, 0, 1) * np.minimum(sstep(y0 - .001, y0 + .004, y), 1 - sstep(y1 - .003, y1 + .001, y)) * (X[:, 2] > .045); w = w * w * (3 - 2 * w); sf = Surf(X, F); X = X.copy(); xs = np.linspace(0, .029, 16)
    def at(yy):
        h = [(x, .20 - r) for x in xs for o in (-.0012, 0, .0012) for r in [sf.ray(np.array([x, yy + o, .20]), np.array([0, 0, -1.]), .3)] if r is not None]; x, z = np.array(h).T; k = np.linalg.lstsq(np.stack([x ** 0, x ** 2 * 1e3, x ** 4 * 1e6], 1), z, rcond=None)[0]; return lambda x: k[0] + k[1] * x ** 2 * 1e3 + k[2] * x ** 4 * 1e6
    A, B = at(y0), at(y1); t = np.clip((y - y0) / (y1 - y0), 0, 1); q = A(ax) * (1 - t) + B(ax) * t + .0022 * np.sin(np.pi * t) ** 1.2 * np.exp(-(ax / .022) ** 2); X[:, 2] += np.clip(q - X[:, 2], -.007, .007) * w; return X
def lips(X, my, w0, f, kid, lip, chin):
    """What the lips add to a flat mouth, ahead: two rolls that meet in a crease on the line, a soft dip under the lower one."""
    hu, hl = heights(f, kid, lip); u = X[:, 0] / w0; v = X[:, 1] - my; a = bow(np.clip(u, -1, 1)) * (np.abs(u) < 1); fr = sstep(.02, .05, X[:, 2]); up = np.maximum(hu * cupid(u) * a, 1e-5); lo = np.maximum(hl * a, 1e-5); r = np.where(v >= 0, v / up, -v / lo)
    roll = (1 - np.exp(-(r / .30) ** 1.1)) * np.exp(-(r / 1.12) ** 4); full = (1 + lip * .8) * (1 - .25 * kid); d = np.where(v >= 0, (.0018 + .0004 * f) * full, (.0021 + .0005 * f) * full) * roll * a ** .7
    d -= .0008 * np.exp(-(v / .0011) ** 2) * np.clip(1 - (np.abs(u) / 1.05) ** 8, 0, 1)                    # the crease
    d -= (.0014 - .0005 * kid) * Gs(X[:, 0], 0, .018) * Gs(v, -(hl + .0055), .0052) * np.clip(chin, 0, 1)
    return d * fr
def under(X, F, E, nosev, ny, tip, nw):
    """Makes one clean plane of the underside of the nose: the sculpted nostrils are closed (they are drawn), and the plane falls far enough towards the lip to
    be seen from in front, its lower end where the drawn face has it."""
    n = len(X); ax = np.abs(X[:, 0]); k = np.zeros(n); k[nosev] = 1; N = normals(X, F); m = k * (ax < nw * .92) * (X[:, 1] < tip + .0005) * (X[:, 1] > ny - .006); m = smooth_field(m, E, n, 1); X = smooth_field(X, E, n, 26, .5, 1 - m * .9)
    r, b, _ = rims(X, F, ny, tip, nw); d = (ny + .0002) - b[0]; top = max(r[0], b[0] + .0030); y = X[:, 1]; w = np.where(y > b[0], np.clip((top - y) / (top - b[0]), 0, 1), np.clip(1 - (b[0] - y) / .0095, 0, 1)); w = w * w * (3 - 2 * w) * np.clip((nw + .0070 - ax) / .0070, 0, 1) * (X[:, 2] > .05); X = X.copy(); X[:, 1] += np.clip(d, -.0060, .002) * smooth_field(w, E, n, 2); return X
def rims(X, F, ny, tip, nw, lim=.45):
    """Looking at the face from in front, column by column: where the nose turns under, where that plane meets the lip, and how far ahead both lie."""
    sf = Surf(X, F); r, b, z = [], [], []
    for x in np.linspace(0, nw * .84, 9):
        ys = np.arange(tip + .0070, ny - .0090, -.0003); h = [sf.t.ray_cast(Vector((float(x), float(y), .2)), Vector((0, 0, -1.)), .3) for y in ys]; dn = np.array([q[1][1] if q[0] else 0 for q in h]); zz = np.array([q[0][2] if q[0] else 0 for q in h]); dn = np.convolve(np.pad(dn, 2, mode='edge'), [.1, .2, .4, .2, .1], 'valid'); lo = np.where(dn < -lim)[0]
        if len(lo) < 3: continue
        i = lo[0]; j = i
        while j + 1 < len(dn) and (dn[j + 1] < -lim * .93 or (dn[j + 2:j + 6] < -lim * 1.1).any()): j += 1
        r.append((x, ys[i])); b.append((x, ys[j])); z.append((zz[i], zz[j]))
    if len(r) < 4:
        if lim > .2: return rims(X, F, ny, tip, nw, lim - .08)
        raise SystemExit('no underside of the nose found')
    fit = lambda a: np.linalg.lstsq(np.stack([np.ones(len(a)), (a[:, 0] / nw) ** 2], 1), a[:, 1], rcond=None)[0]; r, b = np.array(r), np.array(b); return fit(r), fit(b), z
def measure(X, F, ny, tip, nw, kid, f):
    """What the shader has to know to shade the underside and set the nostrils on it: rim and foot as curves of x / width, the width, and the two leaves."""
    r, b, z = rims(X, F, ny, tip, nw); k = 1 - .26 * kid - .08 * f; return np.round([r[0], r[1], b[0], b[1], min(nw * .92, .0126), nw * .47, 0, .0027 * k], 5)
def dress(p, X, F, tag):
    """All of the above for a head that was built elsewhere: the hero's. X in head space. Returns X, F, tag, how far down the mouth each point lies, and the measures."""
    q, f, kid = p.q, p.f, p.kid; n = len(X); E = edges(F); k = np.zeros(n); k[np.unique([i for f_ in F[tag == 45] for i in f_ if i >= 0])] = 1; nosev = np.where(smooth_field(k, E, n, 2, 1.) > 0)[0]; tip = p.ny + .0052 + q['nt'] + kid * .001 + f * .0006 - p.oldy * .001; nw = .0104 + q['nw'] * .9 - .0010 * kid; w0 = width(p.look, p.F)
    X = under(X, F, E, nosev, p.ny, tip, nw); X, F, tag, T = lay(X, F, tag, p.my, w0); X = flat(X, F, p.my, p.ny); X[:, 2] += lips(X, p.my, w0, f, kid, q['lip'], 1); return X, F, tag, T, measure(X, F, p.ny, tip, nw, kid, f)
