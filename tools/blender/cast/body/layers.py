"""One rule for a layer over a layer, for everybody (run by build.py, nothing to call): cloth further than 28 mm inside the edge of what lies over it is left out;
the strip that stays moves exactly as the cloth above it does and lies 7 mm below. LAYERS=1 paints that strip magenta, for layers.mjs, which counts what of it is ever seen (LAYERS=before: without the rule)."""
from kit import *
import heapq
PAIRS = (('shirt', 'coat'), ('coat', 'jack')); STRIP, DEEP, RAMP = .028, .007, .012
def border(F):
    """Points on the open edge of a sheet."""
    n = {}
    for f in tris4(F):
        for i in range(len(f)): a, b = f[i], f[(i + 1) % len(f)]; k = (min(a, b), max(a, b)); n[k] = n.get(k, 0) + 1
    return {p for k, c in n.items() if c == 1 for p in k}
def covered(q, o, rim, far=.060):
    """For each point: is there cloth of the upper layer outside it (not only its edge), where, and which way out."""
    n = len(q); yes, C, M = np.zeros(n, bool), np.zeros((n, 3)), np.zeros((n, 3))
    for i, p in enumerate(q): c, m, f, d = o.near(p); C[i], M[i] = c, m; yes[i] = d < far and (p - c) @ m < .001 and sum(v in rim for v in o.F[f]) < 2
    return yes, C, M
def shut(o, q, N):
    """Points no one can see from anywhere: every way out ends in the upper layer (an armpit, where the nearest cloth may be the wrong side of a fold). Only the upper layer counts: a sleeve that hangs beside the trunk is hidden by it today and seen tomorrow."""
    i = np.arange(72) + .5; z = 1 - 2 * i / 72; a = i * np.pi * (3 - 5 ** .5); D = np.stack([np.cos(a) * np.sqrt(1 - z * z), np.sin(a) * np.sqrt(1 - z * z), z], 1); return np.array([np.mean([o.ray(p - n * .001, d, 2.) is not None for d in D if d @ n > -.1]) > .9 for p, n in zip(q, N)])      # one way in ten may lead out along a sleeve
def inside(P, F, yes):
    """How far each covered point lies in from the nearest one that is not, along the cloth."""
    d = np.where(yes, 9., 0.); nb = [[] for _ in P]
    for a, b in edges(F): l = float(np.linalg.norm(P[a] - P[b])); nb[a].append((b, l)); nb[b].append((a, l))
    h = [(0., int(i)) for i in np.flatnonzero(~yes)]; heapq.heapify(h)
    while h:
        x, i = heapq.heappop(h)
        if x > d[i]: continue
        for j, l in nb[i]:
            if x + l < d[j]: d[j] = x + l; heapq.heappush(h, (x + l, int(j)))
    return d
def rule():
    for name, over in PAIRS:
        if name not in PARTS or over not in PARTS: continue
        q, u = PARTS[name], PARTS[over]; o = Surf(u['P'], u['F'], u['W']); near, C, M = covered(q['P'], o, border(u['F'])); yes = near | shut(o, q['P'], normals(q['P'], q['F'])); d = inside(q['P'], q['F'], yes); k = sstep(0, RAMP, d) * near
        if os.environ.get('LAYERS') == 'before': q['C'] = np.where([all(yes[i] and d[i] > .006 for i in f if i >= 0) for f in q['F']], PAL['#ff00ff'], q['C']); continue
        out = ((q['P'] - C) * M).sum(1); w = o.weights(q['P']); q['W'] = q['W'] * (1 - k)[:, None] + w * k[:, None]; q['P'] = q['P'] - M * (np.maximum(0, out + DEEP) * k)[:, None]
        if os.environ.get('LAYERS'): q['C'] = np.where([all(yes[i] and d[i] > .006 for i in f if i >= 0) for f in q['F']], PAL['#ff00ff'], q['C'])
        stay = np.array([any(d[i] < STRIP for i in f if i >= 0) for f in q['F']]); v = np.unique(q['F'][stay][q['F'][stay] >= 0]); r = np.full(len(d), -1); r[v] = np.arange(len(v)); n = len(d); q['C'] = np.asarray(q['C'])[stay]; q['F'] = np.where(q['F'][stay] >= 0, r[q['F'][stay]], -1)
        for x in list(q):
            if x not in ('F', 'C') and q[x] is not None and len(q[x]) == n: q[x] = np.asarray(q[x])[v]
        print(f'{name} under {over}: {int((~stay).sum())} faces left out, {int(stay.sum())} stay')
