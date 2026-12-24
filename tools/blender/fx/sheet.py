"""Thin curved sheets with a drawn outline: what dust and splashes are made of. A sheet is a comet laid out flat (p forward from where it starts, q across), its edge scalloped like a cloud or drawn out into points,
then bent out along the ground and up, cupped like a spoon and rolled about its own line, so that among a handful of them some always face the eye. It is seen from both sides.
Two values are painted on: 0 at the edge and 1 inside (the pen line runs along it), and how light it is (the shade is cut hard where that passes a half)."""
from common import *
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1., max(0., (x - a) / (b - a))))
UP = np.array([0, 1., 0]); way = lambda a: np.array((math.sin(a), 0., math.cos(a)))
def outline(far, W, tail, seed, bumps, deep, point, K):
    """Down one side of the tail, round the head and back: K points (p, q), and where the middle line lies next to each. tail: where along the way it begins. bumps, deep: how the head is scalloped. point: 0 a round head, 1 drawn out to a tip."""
    m = max(5, K // 4); fr = np.array([0, .04, .14, .30, .50, .70, .86, .96] if K >= 26 else [0, .05, .22, .50, .78, .95]); hd = len(fr) * bumps + 1; pc = far - W * (1 - .1 * point); L = max(pc - tail, 1e-3); O, C = [], []
    for sg in (-1, 1):
        x = np.linspace(0, 1, m, endpoint=False) if sg < 0 else np.linspace(0, 1, m, endpoint=False)[::-1]; rag = .10 * np.sin(x * 9. + seed * 1.7 + sg) * np.sin(np.pi * x); side = [(tail + L * u, sg * W * (.05 + .95 * u ** .95 + g * (1 if u > .2 else 0))) for u, g in zip(x, rag)]; mid = [(tail + L * u, 0.) for u in x]
        if sg > 0:
            ed = np.cumsum([.35 + 1.0 * h(seed, i, 21) for i in range(bumps)]); ed = np.concatenate([[0], ed / ed[-1]]); u = np.append(np.concatenate([ed[k] + (ed[k + 1] - ed[k]) * fr for k in range(bumps)]), 1.); th = (u - .5) * math.pi; b = np.clip(np.searchsorted(ed, u, 'right') - 1, 0, bumps - 1); f = np.clip(np.sin(math.pi * (u - ed[b]) / (ed[b + 1] - ed[b])), 0, 1) ** .62; f = f if bumps > 1 else f * 0 + 1; wd = (ed[b + 1] - ed[b]) * bumps    # scallops of uneven width: the broad ones stand out, the narrow ones are nicks between them
            r = W * (1 - deep + deep * f * (.45 + .55 * np.clip(wd, 0, 1.6)) + .10 * np.sin(th * 1.5 + seed)) * (1 + 1.5 * point * np.clip(np.cos(th), 0, 1) ** 6)
            O += [(pc + a * math.cos(b), a * math.sin(b)) for a, b in zip(r, th)]; C += [(pc, 0.)] * hd
        O += side; C += mid
    return np.array(O), np.array(C), pc
def sheet(a, d, far, H, W, s, seed, roll=0., cup=.35, bumps=4, deep=.30, point=0., K=30, lift=1.9, shade=.5, eat=(.22, .95), keep=1.):
    """One sheet of a drawing. a where it starts, d the way it goes (level), far how far, H how high its head ends, W half its width, s 0-1 how old it is. From eat[0] on it lets go of its root and is hollowed from behind, until a crescent is left."""
    d = np.array(d, float); a = np.array(a, float); sd = np.cross(UP, d); e = 1 - (1 - min(1, .40 + s * 1.7)) ** 2.2; go = ss(eat[0], eat[1], s); far = far * (e + .16 * s); H = H * (e * .9 + .30 * s); W = W * (.58 + .42 * e) * (1 - .30 * go * keep)
    tail = (far - 1.9 * W) * ss(eat[0] - .10, .62, s) if far > 1.9 * W else 0.; O, C, pc = outline(far, W, tail, seed, bumps, deep, point, K); n = len(O)
    # hollow: the inner edge, at first the middle line itself, moves up against the head
    ctr = np.array([pc, 0.]); mo = ctr + np.array([-W * (.80 - .72 * go), W * .28 * (1 if h(seed, 3) > .5 else -1)]); v = O - mo; x = np.abs(np.arange(n) / (n - 1) * 2 - 1); win = 1.15 - .62 * go; pf = np.sqrt(np.clip(1 - (x / win) ** 2, 0, 1)); thick = (1 - .80 * go) * pf; I = C * (1 - ss(0, .3, go)) + (O - v * np.clip(thick, 0, 1)[:, None]) * ss(0, .3, go)            # it grows shorter as it grows thin, and its two ends run out to nothing
    rows = [(O, 0.), ((O * .55 + I * .45), .55 + .30 * (1 - go)), (I, 1 - ss(0, .2, go))]; bk = .5 * seed; V, A, N = [], [], []
    for Q, ed in rows:
        for p, q in Q:
            x = min(max(p, 0.) / far, 1.25); y = H * x ** lift; sl = H / far * lift * max(x, .02) ** (lift - 1); T = (d + UP * sl) / math.hypot(1, sl); ns = np.cross(T, sd); lat = sd * math.cos(roll) + ns * math.sin(roll); nr = ns * math.cos(roll) - sd * math.sin(roll); w = q / W
            P = a + d * p * (1 - .10 * x) + UP * y + lat * q + nr * (cup * W * (.5 - w * w)) + sd * .10 * far * math.sin(x * 2.4 + bk) * (h(seed, 5) - .5); V.append((P[0], max(P[1], .008 + .004 * (seed % 5)), P[2])); N.append(nr + T * .3 * w); A.append((ed, .5 + (p - pc) / W * .30 + w * .20 * math.copysign(1, math.sin(roll) + .01) + (shade - .5) + .10 * math.sin(p * 11 / W * .12 + bk)))
    T = []
    for r in range(2):
        for i in range(n - 1): b, c = r * n + i, (r + 1) * n + i; T += [(b, b + 1, c + 1), (b, c + 1, c)]
    V = np.array(V); T = np.array(T); T = np.concatenate([T, T[:, ::-1]]); return V, np.array(N), T, np.clip(np.array(A), 0, 1)
def join(L):
    """Puts sheets together and drops what has no area."""
    o, V, N, T, A = 0, [], [], [], []
    for v, n, t, a in L:
        c = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); t = t[np.linalg.norm(c, axis=1) > 2e-7]; use = np.unique(t); re = -np.ones(len(v), int); re[use] = np.arange(len(use)); V.append(v[use]); N.append(n[use] / np.maximum(np.linalg.norm(n[use], axis=1, keepdims=True), 1e-9)); A.append(a[use]); T.append(re[t] + o); o += len(use)
    return np.concatenate(V), np.concatenate(N), np.concatenate(T), np.concatenate(A)
