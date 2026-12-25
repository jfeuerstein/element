"""What only elders, children and traders wear (bell sleeves, a shoulder cape, robes), and what age does to a body. Who wears it is in elders.py."""
from sewn import *
def PS(*n): P, F, _ = join(*[(PARTS[k]['P'], PARTS[k]['F'], 0) for k in n]); return Surf(P, F, np.concatenate([PARTS[k]['W'] for k in n]))
SG = dict(L=1, R=-1)
dn = lambda t: ty(t) - HY                                                    # a place on the leg as a height for `hang`
# ---- age
def stoop(hump=.020, drop=.012, chest=.010, top=.385, small=.016):
    """An old back: round between the shoulders and straight below them, the chest sunk in, the shoulders let down. Called before anything is cut."""
    P = D_['P'].copy(); h = P[:, 2] - HY; a = np.clip(armw(D_['W']), 0, 1); y = P[:, 1].copy(); k = (1 - a); m = np.exp(-((h - top) / .105) ** 2) * k * (h < .50); P[:, 1] += hump * m * sstep(-.01, .06, y) * np.exp(-(P[:, 0] / (SH * .80)) ** 2) + chest * np.exp(-((h - .33) / .09) ** 2) * k * sstep(.0, -.06, y) + small * np.exp(-((h - .150) / .085) ** 2) * k      # the hollow of the back fills up, the belly goes in with it
    P[:, 2] -= drop * np.exp(-((np.abs(P[:, 0]) - SH * .86) / (SH * .30)) ** 2) * sstep(.36, .44, h) * (1 - .6 * a); D_['P'] = P; start({k: D_[k] for k in ('P', 'F', 'W', 'tag')})
def hidden(name, keep):
    """Leaves out what no one can ever see: cloth under a closed skirt or a cape. keep(points) says what stays."""
    q = PARTS[name]; k = keep(q['P']); ok = np.array([any(k[i] for i in f if i >= 0) for f in q['F']]); u = np.unique(q['F'][ok][q['F'][ok] >= 0]); r = np.full(len(k), -1); r[u] = np.arange(len(u)); q['C'] = np.asarray(q['C'])[ok]; q['F'] = np.where(q['F'][ok] >= 0, r[q['F'][ok]], -1); n = len(k); print(f'{name}: {int((~ok).sum())} faces never seen')
    for x in list(q):
        if x not in ('F', 'C') and q[x] is not None and len(q[x]) == n: q[x] = np.asarray(q[x])[u]
def unseen(name, w=0., hem=0., s0=.0, neck=0.):
    """What an outer garment always covers of an inner one: its back, sides and shoulders. Kept are the strip in front (half width w), all below hem, the arms from s0 metres on and a ring round the neck."""
    def keep(P):
        x, h = np.abs(P[:, 0]), P[:, 2] - HY; s = np.max([(P - JP['a' + k]) @ AX[k] for k in 'LR'], 0); return (h < hem) | (s > s0) & (x > SH * .8) | (np.hypot(x, P[:, 1] - .012) < neck) & (h > .42) | (P[:, 1] < .0) & (x < w)
    hidden(name, keep)
def linings(names, h):
    """The inside of a long skirt above its underskirt is never seen."""
    for n in names: up = PARTS[n]['P'][:, 2] > HY + h; inn = np.arange(len(up)) >= len(up) // 2; hidden(n, lambda P: ~(up & inn))
def still(sf, r0=.090, r1=.150):
    """Cloth round the neck stays with the chest, whatever the arms do: with both hands behind the head it would be drawn off the neck."""
    p = sf.P; k = sstep(r1, r0, np.hypot(p[:, 0], p[:, 1] - .012)) * sstep(.38, .45, p[:, 2] - HY); W = sf.W; ix = [J[x + s] for x in 'afhgku' for s in 'LR']; m = W[:, ix].sum(1) * k; W[:, ix] *= (1 - k)[:, None]; W[:, 1] += m; t = sstep(.10, .02, sf.along)[:, None]; sf.W = W * (1 - t) + smooth_field(W, edges(sf.F), len(W), 14, .5) * t; return sf      # and it bends in broad planes, or the edge of a shade has teeth
def flatback(name, it=60):
    """An even back: what is left of the sculpt in it gives the edge of the shade teeth."""
    q = PARTS[name]; P = q['P']; N = np.array(q['N'], float); w = sstep(-.02, .04, P[:, 1]) * sstep(SH + .03, SH - .03, np.abs(P[:, 0])); M = smooth_field(N, edges(q['F']), len(P), it, .5); N = N * (1 - w)[:, None] + M * w[:, None]; q['N'] = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
def calmback(blade=.012, spine=.002, it=30):
    """How much of a back the light may show, for `back` in wear.py, which build.py calls last: a child has no shoulder blades worth drawing, and in broad smooth normals the edge of the shade has no teeth."""
    import wear; old = wear.back
    def f(name): old(name, blade, spine); flatback(name, it)
    wear.back = f
def thin(name, share):
    """The same cloth or skin in fewer faces (share of them), for children. Open edges stay where they are; light, folds and weights are read off the full one."""
    q = PARTS[name]; P, F, n = q['P'], q['F'], len(q['P']); T = tris4(F); E = {}
    for f in T:
        for i in range(len(f)): a, b = f[i], f[(i + 1) % len(f)]; E[(min(a, b), max(a, b))] = E.get((min(a, b), max(a, b)), 0) + 1
    rim = {i for e, c in E.items() if c == 1 for i in e}; col = {i: c for f, c in zip(T, q['C']) for i in f}; rim |= {i for f, c in zip(T, q['C']) for i in f if col[i] != c}
    o = new_mesh('thin', P, [tuple(f) for f in T]); g = o.vertex_groups.new(name='k'); g.add([i for i in range(n) if i not in rim], 1., 'REPLACE'); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = share; m.vertex_group = 'k'; m.vertex_group_factor = 1.; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P2 = np.array([v.co[:] for v in e.vertices]); F2 = [list(f.vertices) for f in e.polygons]; bpy.data.objects.remove(o)
    tr = np.array([t for f in T for t in [[f[0], f[i], f[i + 1]] for i in range(1, len(f) - 1)]]); of = np.array([i for i, f in enumerate(T) for _ in range(len(f) - 2)]); from mathutils.bvhtree import BVHTree as BT; bt = BT.FromPolygons([tuple(p) for p in P], [tuple(t) for t in tr]); I = np.zeros((len(P2), 3), int); K = np.zeros((len(P2), 3))
    for i, p in enumerate(P2): c, _, t, _ = bt.find_nearest(Vector(p)); a, b, d = P[tr[t]]; c = np.array(c); v0, v1, v2 = b - a, d - a, c - a; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; z = max(d00 * d11 - d01 * d01, 1e-18); v = (d11 * d20 - d01 * d21) / z; w = (d00 * d21 - d01 * d20) / z; k = np.clip([1 - v - w, v, w], 0, 1); I[i] = tr[t]; K[i] = k / k.sum()
    new = dict(P=P2)
    for x in q:
        if x in ('P', 'F', 'C') or q[x] is None: continue
        d = np.asarray(q[x]); v = (d[I].astype(float) * (K if d.ndim == 1 else K[:, :, None])).sum(1); new[x] = np.round(v).astype(d.dtype) if d.dtype.kind in 'iu' else v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-9) if x in ('N', 'U') else v
    C = np.asarray(q['C']); new['C'] = np.array([C[of[bt.find_nearest(Vector(P2[f].mean(0)))[2]]] for f in F2]); new['F'] = np.array([list(f) + [-1] * (4 - len(f)) for f in F2]); PARTS[name] = new; print(f'{name}: {len(F)} faces thinned to {len(F2)}')
# ---- things that hang from a belt
def rides(name, parts, surf, L=.452):
    """Hard things on a cord that hang over a skirt go wherever the cloth under them goes, all of a piece across, like the end of a sash (`tail` in hung.ts)."""
    P, F, C = join(*parts); mid = float(P[:, 0].mean()); W = W0(len(P)); on = .53 if mid > 0 else .47; W[:, 0] = .4; W[:, J['lL']] = .6 * on; W[:, J['lR']] = .6 * (1 - on); add(name, P, F, C, W, N=calm_normals(P, F, 1, .3), G=np.stack([np.full(len(P), 70 + round(30 * mid, 2)), np.maximum(TOP - P[:, 2], .002), np.full(len(P), .04), np.full(len(P), L)], 1), L=np.full(len(P), .85)); return PS(name)
def frame_on(surf, a, h, out=0.):
    """A place on hanging cloth at an angle and a height, and the way out of it and along it."""
    d = B2(np.cos(a), 0, np.sin(a)); r = surf.ray(B(0, h, 0) + d * .5, -d, .5); return B(0, h, 0) + d * (.5 - (r if r is not None else .33) + out), d, B2(-np.sin(a), 0, np.cos(a))
def slab(p, d, x, r, seg=24, rings=10, n=7., lean=0.):
    """A flat case: half widths along, up and out from the cloth it lies on."""
    P, F = blob(np.zeros(3), (r[0], r[1], r[2]), seg, rings, n=n); X, Y, Z = P[:, 0], P[:, 2], -P[:, 1]; u = np.array([0, 0, 1.]) * np.cos(lean) + d * np.sin(lean); P = p + X[:, None] * x + Y[:, None] * u + Z[:, None] * d; return P, outward(P, F, p)
def mapcase(surf, belt, a=-.80, h=-.070, w=.058, tall=.078):
    """A flat leather case for one folded map, on two straps from the sash: a flap, a brass stud and a folding rule pushed in behind it."""
    q = np.max([(frame_on(surf, a, y)[0] - B(0, y, 0)) @ frame_on(surf, a, y)[1] for y in np.linspace(h - tall, h + tall, 5)]); d, x = frame_on(surf, a, h)[1:]; p = B(0, h, 0) + d * (q + .0165); up = np.array([0, 0, 1.]); parts = [(*slab(p, d, x, (w, tall, .0135)), PAL['leather']), (*slab(p + up * tall * .42 + d * .0022, d, x, (w + .0025, tall * .60, .0140)), PAL['leather:30']), (*slab(p - up * tall * .02 + d * .0165, d, x, (.0085, .0085, .0040), 12, 7, n=2.4), PAL['trim']), (*slab(p + up * (tall * .98) + x * .020 - d * .002, d, x, (.0125, .034, .0050), 14, 8), PAL['trim+30']), (*slab(p + up * (tall * .98 + .016) + x * .020 - d * .002, d, x, (.0130, .0020, .0054), 12, 5), PAL['line'])]
    for s in (-1, 1): t = belt.near(B(0, .075, 0) + d * .3 + x * s * w * .66)[0]; c = p + up * tall * .80 + x * s * w * .66 + d * .012; P, F = rope([t + d * .002, (t + c) / 2 + d * .004, c, c - up * .040 + d * .003], .0062, n=14, m=8, flat=1., up=tuple(d)); parts.append((P, F, PAL['leather:45']))
    return rides('mapcase', parts, surf)
def laid(name, pts, r, col, surf=None, W=None, n=90, m=10, closed=False, lay=2):
    """Rope one can see is rope: the strands go round it in a dark spiral. It goes with the cloth it lies on (surf) or with the bones in W."""
    P, F = rope(pts, r, n=n, m=m, closed=closed); k = len(F) // m; i, j = np.repeat(np.arange(k), m), np.tile(np.arange(m), k); C = np.where((i + j) % (m // lay) == 0, PAL[col + ':55'], PAL[col]); w = surf.weights(P) if W is None else np.tile(W, (len(P), 1)); return add(name, P, F, C, w, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .85))
def over_all(*names): return Surf(*join(*[(PARTS[k]['P'], PARTS[k]['F'], PARTS[k]['W']) for k in names if k in PARTS]))
def sling(surf, path, n=70, out=.0):
    """A strap round the trunk lies on whatever is outermost there: the path is dropped onto the clothes from outside, towards the middle of its own loop. The nearest cloth may be the shirt under an open jacket."""
    c = curve(path, n); m = c.mean(0); q = []
    for p in c: d = (p - m) / np.linalg.norm(p - m); r = surf.ray(p + d * .16, -d, .30); q.append(p + d * (.16 - r + out) if r is not None else p)
    q = np.array(q)
    for _ in range(2): q[1:-1] = (q[:-2] + q[1:-1] * 2 + q[2:]) / 4
    return list(q)
def lying(surf, path, off, n=60, side=0., turns=3):
    """A path laid on cloth: off above it, side to one side of itself."""
    c = curve(path, n); q, nn = zip(*[surf.near(p)[:2] for p in c]); q, nn = np.array(q), np.array(nn)
    for _ in range(turns): nn[1:-1] = (nn[:-2] + nn[1:-1] * 2 + nn[2:]) / 4; q[1:-1] = (q[:-2] + q[1:-1] * 2 + q[2:]) / 4
    nn /= np.linalg.norm(nn, axis=1, keepdims=True); X = np.cross(nn, np.gradient(q, axis=0)); X /= np.linalg.norm(X, axis=1, keepdims=True); return q + nn * off + X * side
def tallies(name, surf, belt, D, cord='leather:40'):
    """Small flat things on cords of different lengths, on one ring at the belt: (angle, how low its middle, half width, half height, half thickness, colour, lean)."""
    parts = []; up = np.array([0, 0, 1.])
    for a, h, w, t, th, col, lean in D:
        d, x = frame_on(surf, a, h)[1:]; q = max((frame_on(surf, a, y)[0] - B(0, y, 0)) @ d for y in np.linspace(h - t, h + t, 3)); p = B(0, h, 0) + d * (q + th + .003); X = x * np.cos(lean) + up * np.sin(lean); U_ = up * np.cos(lean) - x * np.sin(lean); P, F = blob(np.zeros(3), (w, t, th), 16, 8, n=6.); P = p + P[:, 0:1] * X + P[:, 2:3] * U_ - P[:, 1:2] * d; parts.append((P, outward(P, F, p), PAL[col])); parts.append((*blob(p + U_ * t * .72 + d * th, (.0036, .0036, .0016), 8, 5), PAL['line'])); q = belt.near(B(0, .066, 0) + d * .3)[0]; e = p + U_ * t * .72 + d * (th + .002); parts.append((*rope([q + d * .001, (q + e) / 2 + d * .006, e], .0026, n=9, m=6), PAL[cord]))
    return rides(name, parts, surf)
def around(surf, a0, a1, h, n=24): return T(surf, *[(a, h) for a in np.linspace(a0, a1, n)])
# ---- sleeves
def bell(name, surf, k, col, trim=None, s0=.200, s1=.470, wide=.066, deep=.088, back=.034, slant=.040, r0=None, flutes=.10, band=.013, thick=.0045, lining=None, n=36, ease=1.25):
    """A wide sleeve, let in below the elbow or above it. Its mouth hangs down behind the wrist: the side that is below when the forearm is held out. wide, deep: half the mouth across and from front to back; back: how far its middle lies behind the arm; slant: how much longer it is below."""
    ax, o, f = armf(k); An = np.arange(n) / n * 2 * PI; tr = band * 1.0; U_ = np.concatenate([[0, .04], np.linspace(.12, 1, 11)]); L = s1 - s0; ts = np.concatenate([U_ * (1 - (tr * 1.7) / L), 1 - np.array([tr, tr - .0016, .003, 0]) / L]); R = cyc(np.array([surf.ray(JP['a' + k] + ax * s0, o * np.cos(a) + f * np.sin(a), .14) or .05 for a in An]), 2, 2)
    G = np.zeros((len(ts), n, 3)); HL = np.zeros((len(ts), n))
    for i, t in enumerate(ts):
        e = sstep(0, 1, t) * .55 + .45 * t ** ease; hng = t ** 1.35
        for j, a in enumerate(An):
            c, s = np.cos(a), np.sin(a); fl = np.cos(3 * a + .9 + .5 * t) * .6 + np.cos(5 * a + 2.1) * .4; rad = np.array([c * wide, s * deep]) * (1 + flutes * fl * t ** 1.5); p = np.array([c, s]) * (R[j] + .0012) * (1 - e) + (rad + np.array([0, -back])) * e; sl = L * t + slant * hng * max(0, -s) ** 1.2 - slant * .35 * hng * max(0, s); G[i, j] = JP['a' + k] + ax * (s0 + sl) + o * p[0] + f * p[1]; HL[i, j] = np.clip(-fl, 0, 1) * t ** 1.5
    P, F = grid(G); c = JP['a' + k] + np.outer((P - JP['a' + k]) @ ax, ax); F = F if (normals(P, F) * (P - c)).sum() > 0 else F[:, ::-1]; rf = np.repeat(np.arange(len(ts) - 1), n); C = np.full(len(F), PAL[col])
    if trim: C[rf >= len(ts) - 3] = PAL[trim]; C[rf == len(ts) - 4] = PAL['line']; P = P + normals(P, F) * (np.repeat(np.arange(len(ts)), n) >= len(ts) - 3)[:, None] * .0016
    PP, FF, CC, x = cloth2(P, F, C, thick, lining or col + ':50', soft=(4, .55), L=np.clip(1 - .7 * HL.ravel(), .25, 1), hl=ink(HL.ravel(), .45, .95) * .8); s = (PP - JP['a' + k]) @ ax; m = JP['a' + k] + np.outer(s, ax); inn = np.arange(len(PP)) >= len(PP) // 2; PP = PP - (PP - m) * (inn * .20 * np.exp(-((s - .262) / .055) ** 2))[:, None]; e = s - .262; Aa = np.interp(e, [-.07, -.03, 0, .03, .07], [1, .83, .5, .19, 0]); W = W0(len(PP)); W[:, J['a' + k]] = Aa; W[:, J['f' + k]] = 1 - Aa; kp = len(P); W[kp:] = W[:kp]; at_ = (Aa[:kp] > 0) & (Aa[:kp] < 1); x['N'] = np.array(x['N'], float); x['N'][kp:][at_] = x['N'][:kp][at_]; return add(name + k, PP, FF, CC, W, **x)      # the lining moves with its cloth, and at the elbow it faces as its cloth does: the corner of a bent elbow is drawn out along the normals (DRAPE, skin.ts)
def snug(name, k, s0, s1, col, gap=.004, n=28, lining=None):
    """The narrow sleeve of a shirt inside a wide one: a tube with a turned edge at the wrist."""
    ax, o, f = armf(k); An = np.arange(n) / n * 2 * PI; bd = D_['body']; ss = np.concatenate([np.linspace(s0, s1 - .014, 7), [s1 - .0135, s1 - .012, s1 - .001, s1, s1 - .002]]); e = [0] * 7 + [.0004, .0022, .0022, .0008, -.0030]; R = np.array([cyc(np.array([bd.ray(JP['a' + k] + ax * s, o * np.cos(a) + f * np.sin(a), .12) or .03 for a in An]), 2, 2) for s in ss]); R = R * .5 + R.mean(1, keepdims=True) * .5
    G, P, F = lathe(lambda i, j: JP['a' + k] + ax * ss[i] + (o * np.cos(An[j]) + f * np.sin(An[j])) * (R[i, j] + gap + e[i]), range(len(ss)), range(n)); c = JP['a' + k] + np.outer((P - JP['a' + k]) @ ax, ax); F = F if (normals(P, F) * (P - c)).sum() > 0 else F[:, ::-1]; ri = np.repeat(np.arange(len(ss) - 1), n); return add(name + k, P, F, np.where(ri == 6, PAL['line'], PAL[col]), fore_w(P, k), N=calm_normals(P, F, 2, .5))
def slim(*a): import people; people.slim(*a)
def shirtfront(): hidden('shirt', lambda P: (P[:, 1] < .0) & (np.abs(P[:, 0]) < .085) & (P[:, 2] > HY + .24) | (np.hypot(P[:, 0], P[:, 1] - .012) < .10) & (P[:, 2] > HY + .46))      # all of a shirt that a coat cut to a V leaves to be seen
def patch(name, surf, s, t, a, w, h, col, turn=.12, lift=.0024):
    """A piece of other cloth sewn on a trouser leg, with a pen line round it: t down the leg, a round it."""
    c = V(surf, s, (t, a))[0]; n = surf.near(c)[1]; X = np.cross(n, [0, 0, 1.]); X /= np.linalg.norm(X); Y = np.cross(X, n); X, Y = X * np.cos(turn) + Y * np.sin(turn), Y * np.cos(turn) - X * np.sin(turn); u = np.array([-1.07, -1, -.93, -.5, 0, .5, .93, 1, 1.07]); hh = np.array([0, .3, 1, 1, 1, 1, 1, .3, 0]); G = np.array([[(lambda q, m: q + m * lift * min(p, r))(*surf.near(c + X * i * w + Y * j * h)[:2]) for i, p in zip(u, hh)] for j, r in zip(u, hh)]); P, F = grid(G, False); F = F if (normals(P, F) @ n).mean() > 0 else F[:, ::-1]; f = np.arange(8); e = (f == 0) | (f == 7); C = np.where((e[:, None] | e[None, :]).ravel(), PAL['line'], PAL[col]); return add(name, P, F, C, surf.weights(P), N=calm_normals(P, F, 1, .3))
# ---- the skirt of a long robe
def robe(name, surf, hem, col, trim='th', flare=(.075, .085), heavy=.020, flutes=None, deep=.020, h0=.060, band=.016, legs=None, panel=None, n=84, clear=.016, lining=None, floor=.15, wavy=.004, hip=.012, slit=None, mark=0):
    """One closed ring of cloth from the belt to the ankles. A panel down the front is sewn into it, not hung over it: cloth that lies further out swings less in a stride, and what is under it bites through. heavy: how much more it opens at the hem. panel: (half its width as an angle, its lower end, colour, how wide it is under the belt beside that). slit: how far up it is open at both sides, with bound edges: a heel that comes up behind takes the back along and not the front, and a closed hem breaks there. mark: 58 for thin legs, the cloth lies 1.6 cm nearer."""
    e = env(surf, id(surf)); flutes = flutes or [(.18, .24, 1., .04), (.72, .22, .8, .10), (1.28, .17, .45, .16), (1.86, .17, .5, .12), (2.42, .22, .9, .06), (2.98, .24, 1., .12), (3.52, .22, .9, .03), (4.02, .20, 1., .09), (4.50, .19, .8, .0), (4.98, .20, 1., .07), (5.50, .22, .9, .02), (6.0, .20, .7, .12)]
    A_ = np.arange(n) / n * 2 * PI + .01; Lm = h0 + .01 - hem; k0 = 1 / .17
    ed = []
    if panel: pw, pl, pc, pt = panel; ed += [PI / 2 + sg * (pw - x * k0) for sg in (1, -1) for x in (-.0008, .0008, .0105, .0120)]      # columns stand where its edges are: line, border, border
    SL = (.12, PI - .12) if slit else (); ed += [a + sg * x * k0 for a in SL for sg in (1, -1) for x in (.0005, .0030, .0040)]
    if ed: ed = np.array(ed); A_ = A_[np.min(np.abs(A_[:, None] - ed[None]), 1) > .030]; A_ = np.sort(np.concatenate([A_, ed]))
    def warp(a, h):
        if not panel: return a
        d = (a - PI / 2 + PI) % (2 * PI) - PI; k = pt + (1 - pt) * sstep(h0, pl, h); return PI / 2 + np.sign(d) * np.interp(abs(d), [0, pw - .0125 * k0, pw + .0015 * k0, PI], [0, pw * k - .0125 * k0, pw * k + .0015 * k0, PI])
    n = len(A_); t = np.linspace(0, 1, max(10, int(Lm / .033))); tw = band; td = np.concatenate([t * (1 - tw * 1.7 / Lm), 1 - np.array([tw, tw - .0016, .003, 0]) / Lm]); low = [h0 + .010 - x * Lm for x in td]
    if panel: ph = [pl + .0120, pl + .0105, pl + .0008, pl - .0008]; low = sorted([h for h in low if min(abs(h - q) for q in ph) > .010 or h < hem + tw * 1.2] + ph, reverse=True)
    if slit: low = sorted([h for h in low if abs(h - hem - slit) > .012] + [hem + slit], reverse=True)
    m = len(low); G = np.zeros((m, n, 3)); HL = np.zeros((m, n)); LG = np.zeros((m, n)); R = np.zeros((m, n)); AN = np.array([[warp(a, h) for a in A_] for h in low])
    for i, h in enumerate(low):
        dn_ = h0 + .010 - h; s = dn_ / Lm
        for j, a in enumerate(AN[i]):
            r = e(a, h) + .004 + .010 * sstep(.0, .05, dn_) + hip * sstep(.0, .11, dn_) * abs(np.cos(a)) + dn_ / Lm * (flare[0] * np.cos(a) ** 2 + flare[1] * np.sin(a) ** 2) + heavy * s ** 3; fl = hv = 0.
            for c, w, g, st in flutes:
                q = ((a - c + PI) % (2 * PI) - PI) / w
                if abs(q) < 1.8: k2 = sstep(st, st + .30, dn_) * (.55 + .45 * s); ridge = np.exp(-(q / .55) ** 2); val = np.exp(-((abs(q) - 1) / .32) ** 2); fl += deep * g * k2 * (ridge - .55 * val); hv = max(hv, val * k2 * g)
            pin = panel and abs(A_[j] - PI / 2) < pw and h > pl - .0001; fl = fl * (.35 if panel and abs(A_[j] - PI / 2) < pw * 1.15 else 1); R[i, j] = r + fl + (.0032 if pin else 0); HL[i, j] = hv * (.3 if pin else 1)
            if legs is not None and h < .055: d = B2(np.cos(a), 0, np.sin(a)); q = legs.ray(B(0, h, 0) + d * .5, -d, .5); LG[i, j] = .5 - q + clear if q is not None else 0
    LG = np.maximum(smooth_rows(np.array([cyc(r, 2) for r in LG]), 2), 0); R = np.maximum(R, LG)
    for i, h in enumerate(low):
        for j, a in enumerate(AN[i]): rr = R[i, j] + (.0020 if i >= m - 3 else 0); G[i, j] = B(np.cos(a) * rr, h + wavy * np.sin(3 * a + .7) * sstep(.75, 1, (h0 + .01 - h) / Lm), np.sin(a) * rr)
    P, F = grid(G); F = outward(P, F, P * [0, 0, 1]); rf = np.repeat(np.arange(m - 1), n); cf = np.tile(np.arange(n), m - 1); C = np.full(len(F), PAL[col]); am = (A_ + np.roll(A_, -1)) / 2; am[-1] = A_[-1] + .02; hm = (np.array(low)[:-1] + np.array(low)[1:]) / 2
    if panel:
        x = np.abs(am[cf] - PI / 2) / k0; w = pw / k0; y = hm[rf] - pl; q = np.minimum(w - x, y); C = np.where(q > -.0007, PAL[pc], C); C = np.where((q > .0) & (q < .0106), PAL[trim], C); C = np.where((np.abs(q) < .0007) | (np.abs(q - .01125) < .0006), PAL['line'], C)
    if slit: q = np.min(np.abs(am[cf][:, None] - np.array(SL)[None]), 1) / k0; lo = hm[rf] < hem + slit; C = np.where(lo & (q < .0030), PAL[trim], C); C = np.where(lo & (q > .0030) & (q < .0040) & (rf < m - 4), PAL['line'], C)
    C[rf >= m - 3] = PAL[trim]; C[rf == m - 4] = PAL['line']
    if slit: ok = ~(lo & (q < .0005)); F, C = F[ok], C[ok]
    hl = HL.ravel(); PP, FF, CC, x = cloth2(P, F, C, .0050, lining or col + ':50', soft=(5, .5), L=np.clip(1 - .8 * hl, .2, 1), hl=ink(hl, .34, .80)); k = len(P); H = PP[:, 2] - HY; hipw = np.minimum(np.interp(H / LEG, [-.373, -.273, -.173, -.073, .027, .077], [.05, .17, .22, .44, .87, 1]), .6); lft = sstep(-.11, .11, PP[:, 0]); W = W0(2 * k); W[:, 0] = hipw; W[:, J['lL']] = (1 - hipw) * lft; W[:, J['lR']] = (1 - hipw) * (1 - lft); ang = np.tile(AN.ravel(), 2) % (2 * PI) - mark
    add(name, PP, FF, CC, W, G=np.stack([ang, TOP - PP[:, 2], np.full(2 * k, .04), np.full(2 * k, Lm - .012)], 1), **x); underskirt('underskirt', (name,), hem + floor, col + ':60'); linings((name,), hem + floor + .045); return PS(name)
# ---- a short cape that lies on the shoulders all round
def mantle(name, surf, col, trim, length=.150, r0=.080, gap=.010, flare=.020, front=(.20, .50), flutes=((2.50, .32), (3.35, .36), (4.20, .34), (5.00, .36), (5.85, .34), (6.90, .32)), deep=.009, band=.012, lining=None, rise=.004, thick=.005, n=84, filled=False, rb=None, sink=0.):
    """Cut as a ring: as long at every side, so its hem rises over the shoulders and hangs lower in front and behind. front: how far it stands open, at the neck and at the hem (angles from the middle). The arms push it up from below (skin.ts). filled: where the coat leaves the neck free, the cape runs up to it all the same (a slight person's neck is all the back there is, and the cape split there)."""
    tb = band; L = length; ts = np.concatenate([[0, .0085 / L, .0100 / L], np.linspace(.09, 1, 13) * (1 - tb * 1.7 / L), 1 - np.array([tb, tb - .0016, .003, 0]) / L]); ph = np.linspace(PI / 2 * .985, -.62, 90); C0 = B(0, .352, 0); lim = SH + .036; m = len(ts); G = np.zeros((m, n, 3)); HL = np.zeros((m, n)); AA = np.zeros((m, n)); tk = D_['trunk']
    An = np.linspace(0, 2 * PI, 97)[:-1]; SEC = []
    for a in An:      # the outline of the shoulders in the upright plane at this angle, arms left out
        d = B2(np.cos(a), 0, np.sin(a)); q = []
        for p in ph:
            v = d * np.cos(p) + np.array([0, 0, 1.]) * np.sin(p); h = surf.ray(C0, v, .5); h = (np.nan if filled else .14) if h is None else h; h = min(h, lim * (1 - .10 * abs(np.sin(a))) / max(np.cos(p), .05)); q.append(h)
        if filled: q = np.array(q); q[0] = .150 if np.isnan(q[0]) else q[0]; g_ = ~np.isnan(q); q = list(np.interp(np.arange(len(q)), np.flatnonzero(g_), q[g_]))
        SEC.append(cyc(np.array(q + q[::-1]), 2, 1)[:90])
    SEC = np.array([cyc(c, 3, 3) for c in np.array(SEC).T]).T
    def sect(a): j = (a % (2 * PI)) / (2 * PI) * 96; j0 = int(j) % 96; w = j - int(j); return SEC[j0] * (1 - w) + SEC[(j0 + 1) % 96] * w
    for j in range(n):
        u = j / (n - 1)
        am = PI / 2 + front[1] + (2 * PI - 2 * front[1]) * u; h = sect(am); X, Y = np.cos(ph) * h, .352 + np.sin(ph) * h; k = np.maximum.accumulate(X) > X + 1e-9; X = np.maximum.accumulate(X); i0 = int(np.argmax(X >= r0 - (r0 - (rb or r0)) * max(0, -np.sin(am)) ** 2)); X, Y = X[i0:], Y[i0:]; s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(X), np.diff(Y)))])
        for i, t in enumerate(ts):
            l = t * L; x, y = np.interp(l, s, X), np.interp(l, s, Y); fo = front[0] + (front[1] - front[0]) * t ** .8; a = PI / 2 + fo + (2 * PI - 2 * fo) * u; tx, ty_ = np.interp(l + .004, s, X) - np.interp(l - .004, s, X), np.interp(l + .004, s, Y) - np.interp(l - .004, s, Y); z = max(np.hypot(tx, ty_), 1e-6); nx, ny = -ty_ / z, tx / z; g = gap * sstep(-.05, .25, t) + rise * (1 - sstep(0, .2, t)); fl = 0; hv = 0
            for c, w in flutes: q = (a - c) / w; ridge = np.exp(-(q / .62) ** 2); val = np.exp(-((abs(q) - 1.1) / .42) ** 2); fl += ridge - .45 * val; hv = max(hv, val)
            kk = sstep(.15, 1, t); r = x + nx * g + flare * t ** 2.2 + deep * fl * kk + .006 * np.exp(-(min(u, 1 - u) / .02) ** 2) * kk; G[i, j] = B(np.cos(a) * r, y + ny * g - .006 * (1 - np.cos(3 * a)) * .0, np.sin(a) * r); HL[i, j] = hv * kk; AA[i, j] = a
    P, F = grid(G, False); F = outward(P, F, np.array([0, 0, HY + .30])); rf = np.repeat(np.arange(m - 1), n - 1); cf = np.tile(np.arange(n - 1), m - 1); C = np.full(len(F), PAL[col]); ed = (rf >= m - 3) | (rf == 0); sd = (cf == 0) | (cf == n - 2); C[ed | sd] = PAL[trim]; C[((rf == m - 4) | (rf == 1)) & ~sd] = PAL['line']; hl = HL.ravel()
    far = np.repeat((1 - ts) * L, n); PP, FF, CC, x = cloth2(P, F, C, thick + sink * sstep(.010, .032, far), lining or col + ':50', soft=(4, .5), L=np.clip(1 - .8 * hl, .2, 1), hl=ink(hl, .42, .85)); ca = np.abs(np.tile(np.cos(AA.ravel()), 2)); h = PP[:, 2] - HY; k = ca ** 4 * np.clip((.48 - h) / .12, 0, 1) * .22; s = np.where(PP[:, 0] > 0, 1, 0); W = W0(len(PP)); W[:, 1] = 1 - k; W[:, J['aL']] = k * s; W[:, J['aR']] = k * (1 - s)
    inn = (np.arange(len(PP)) >= len(PP) // 2).astype(float); add(name, PP, FF, CC, W, G=np.stack([np.tile(AA.ravel(), 2), .515 - h - .010 * inn, np.zeros(len(PP)), -.2 - SH * .5 + .007 * inn], 1), **x); return Surf(PP, FF, W)      # an arm lifts both sides of the cloth to the same height, and the lining would show in spots: it is told of an arm a little lower and nearer in
def wrap_neck(sf, un, x0=.068, h0=.506, x1=.016, h1=.27, right=1.05, left=2.05, col='tn', w=.0150, hole=.069, nape=.012, col2=None):
    """A coat that laps over in front: cut to a V, the two bound edges crossing, the left over the right."""
    return [(B(s * x0, h0, 0), (lambda n: n if n[0] * s < 0 else -n)(np.cross([-s * (x0 - x1 * -1), 0, h1 - h0], [0, 1., 0])), (lambda s: lambda c: c[1] < .01 and c[0] * s > -1e-6 and c[2] > HY + h1 - .04)(s)) for s in (1, -1)]
# ---- what one person alone wears
def stick_to(name, P, F, C, parts, up=0., **k):
    """Things sewn to hanging cloth or caught in it take the marks of the cloth next to them, so they go wherever it goes. up: 50 lays them one layer further out."""
    Q, W, G = (np.concatenate([PARTS[q][x] for q in parts]) for x in 'PWG'); from mathutils.kdtree import KDTree as KD; t = KD(len(Q)); [t.insert(Vector(q), i) for i, q in enumerate(Q)]; t.balance(); i = np.array([t.find(Vector(p))[1] for p in P]); g = G[i].copy(); g[:, 0] += up; g[:, 1] = np.maximum(TOP - P[:, 2], .002); k.setdefault('N', calm_normals(P, F, 1, .3)); return add(name, P, F, C, W[i], G=g, L=k.pop('L', np.full(len(P), .85)), **k)
def backed(*names):
    """The back of a piece that hangs in front lies a layer further in than its face (hung.ts), or a raised knee brings it out on top, black."""
    from town import level
    for n in names: q = PARTS[n]; k = len(q['P']) // 2; q['G'][k:, 0] = -65; level(q, k)
def bindings(name, k, s0, s1, turns=5, n=14, lift=.0044):
    """Cloth wound round a forearm, the way `shins` winds it round a leg."""
    ax, o, f = armf(k); a = JP['a' + k]; P, F, C = wound(a + ax * s0, ax, o, 0, s1 - s0, turns, n, D_['body'], lift=lift); c = a + np.outer((P - a) @ ax, ax); F = F if (normals(P, F) * (P - c)).sum() > 0 else F[:, ::-1]; return add(name + k, P, F, C, fore_w(P, k), N=calm_normals(P, F, 3, .8), L=np.full(len(P), .8))
def netting(name, parts, belt, a=PI * 1.5 - .20, top=.30, low=.74, h1=-.290, col='trim', cork='leather+20', strands=16, cross=2.0, r=.0026, n=30):
    """A fishing net folded over the back of the belt: real cords that cross in diamonds, drawn together where it goes under the belt and wider below, corks along its lower edge. top, low: half its width as an angle."""
    on = PS(*parts, belt, 'coat'); h0 = .120; tri = lambda x: 1 - abs((x + 1) % 4 - 2)
    def at(u, v, o=0.):
        h = h0 + (h1 + .022 * u * u - h0) * v; w = top + (low - top) * v ** .8; d = B2(np.cos(a + u * w), 0, np.sin(a + u * w)); q = on.ray(B(0, max(h, -.20), 0) + d * .5, -d, .5); return B(0, h, 0) + d * (.5 - (q if q is not None else .33) + .0062 + o + .010 * v * np.cos(u * 7 + 2 * v) ** 2)
    ps = []
    for i in range(strands): u0 = -1 + 4 * (i + .5) / strands; ps.append((*rope([at(tri(u0 + cross * v), v, .0016 * (i % 2)) for v in np.linspace(0, 1, n)], r, n=n, m=4), PAL[col]))      # thrown back at both sides, one cord makes both slants
    edge = [at(u, 1, .002) for u in np.linspace(-1, 1, 22)]; ps.append((*rope(edge, r * 1.5, n=30, m=6), PAL[col + ':25']))
    for u in np.linspace(-.94, .94, 7): p = at(u, 1.0, .0060); ps.append((*blob(p, (.0135, .0100, .0095), 12, 7, n=2.6), PAL[cork]))
    P, F, C = join(*ps); return stick_to(name, P, F, C, parts, 50.)
def evened(name, on, m, n, k=5, off=.0060):
    """A sheet of m rows laid over a gap (a bib over an open neck) dips into it; its rows are drawn tight again, the top one level, and lie clear of what is below."""
    q = PARTS[name]; G = q['P'].reshape(2, m, n, 3)
    for _ in range(k): G[:, :, 1:-1] = (G[:, :, :-2] + 2 * G[:, :, 1:-1] + G[:, :, 2:]) / 4
    d = G[0] - G[1]; p = on.clear(G[0].reshape(-1, 3), off).reshape(m, n, 3); q['P'] = np.stack([p, p - d]).reshape(-1, 3); f = q['F'][(q['F'].max(1) < m * n) & (q['F'].min(1) >= 0)]; N = calm_normals(q['P'][:m * n], f, 3, .4); q['N'][:m * n] = q['U'][:m * n] = N; q['N'][m * n:] = q['U'][m * n:] = -N
def raised(name, on, d):
    """A finished band is lifted off the cloth it crosses."""
    q = PARTS[name]; q['P'] = q['P'] + np.array([on.near(p)[1] for p in q['P']]) * d
def cowl(name, sf, col, trim, open=.5, r0=.064, front=.372, back=.215, side=.405, lift=.004, thick=.0034, n=64):
    """What a shawl covers of the shoulders: open in front, with a level hem and whole edges, its point down the back. Its two ends are laid on afterwards with `shawl`."""
    An = PI / 2 + open + np.linspace(0, 1, n + 1) * (2 * PI - 2 * open); low = np.interp(np.abs(np.angle(np.exp(1j * (An + PI / 2)))), [0, .55, 1.25, 1.75, 2.4, 2.98], [back, back + .085, side, side + .006, front + .050, front]); low[1:-1] = np.convolve(np.pad(low, 3, 'edge'), np.ones(7) / 7, 'valid')[1:-1]; ts = np.r_[np.linspace(0, .94, 14), .97, 1]; m = len(ts); G = np.zeros((m, n + 1, 3)); top = lambda x, y: .7 - (sf.ray(np.array([x, y, .7 + HY]), np.array([0, 0, -1.]), .4) or .215)
    for j, a in enumerate(An):
        c, d = np.cos(a), np.sin(a); r1 = .088 + .012 * abs(c); hr = top(c * r1, .012 - d * r1)
        for i, t in enumerate(ts):
            if t <= .30: q = t / .30; r = r0 + (r1 - r0) * q; G[i, j] = [c * r, .012 - d * r, HY + top(c * r, .012 - d * r) + .006 + lift + .008 * (1 - q) ** 2]
            else: h = hr + (low[j] - hr) * (t - .30) / .70; r = reach(sf, a, min(h, .478), z0=-.012) + .007 + lift; G[i, j] = [c * r, .012 - d * r, HY + h]
    for _ in range(4):
        G[1:-1, 1:-1] = (G[1:-1, 1:-1] * 2 + G[:-2, 1:-1] + G[2:, 1:-1] + G[1:-1, :-2] + G[1:-1, 2:]) / 6; G[[0, -1], 1:-1] = (G[[0, -1], :-2] + 2 * G[[0, -1], 1:-1] + G[[0, -1], 2:]) / 4; G[1:-1, [0, -1]] = (G[:-2, [0, -1]] + 2 * G[1:-1, [0, -1]] + G[2:, [0, -1]]) / 4
    for _ in range(6): G[-1, 1:-1] = (G[-1, :-2] + 2 * G[-1, 1:-1] + G[-1, 2:]) / 4
    P, F = grid(G, False); F = outward(P, F, np.array([0, .012, HY + .40]) + 0 * P); P = sf.clear(P, lift * .6); rf = np.repeat(np.arange(m - 1), n); PP, FF, CC, x = cloth2(P, F, np.where(rf >= m - 3, PAL[trim], PAL[col]), thick, col + ':45', soft=(4, .5)); k = len(P); f = np.where(FF >= 0, FF, FF[:, :1]); ok = (f.min(1) < k) | (f.max(1) >= k + (m - 2) * (n + 1)); return add(name, PP, FF[ok], CC[ok], sf.weights(PP), **x)
def shawl(name, on, path, w, col, trim=None, n=64, m=13, folds=3, pleat=.0035, off=.0045, thick=.0042, lining=None, ends=(False, False), even=0):
    """A broad cloth laid along a path on the clothes: pleated lengthwise, w (half its width) by the way along it. It is dropped onto them from outside, never pushed in."""
    c = curve(path, n); t = np.linspace(0, 1, n); nn = np.array([on.near(p)[1] for p in c]); T_ = np.gradient(c, axis=0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True)
    for _ in range(10): nn[1:-1] = (nn[:-2] + nn[1:-1] * 2 + nn[2:]) / 4
    nn -= T_ * (nn * T_).sum(1)[:, None]; nn /= np.linalg.norm(nn, axis=1, keepdims=True); X = np.cross(nn, T_); wd = np.interp(t, *zip(*w)); us = np.linspace(-1, 1, m); G = np.zeros((n, m, 3)); HL = np.zeros((n, m))
    for i in range(n):
        for j, u in enumerate(us): p = c[i] + X[i] * u * wd[i]; h = on.ray(p + nn[i] * .07, -nn[i], .14); q = on.near(p)[0] if h is None else p + nn[i] * (.07 - h); G[i, j] = q
    for _ in range(4): G[1:-1, 1:-1] = (G[1:-1, 1:-1] * 2 + G[:-2, 1:-1] + G[2:, 1:-1] + G[1:-1, :-2] + G[1:-1, 2:]) / 6; G[1:-1, [0, -1]] = (G[:-2, [0, -1]] + G[1:-1, [0, -1]] * 2 + G[2:, [0, -1]]) / 4
    for _ in range(even): G[1:-1] = (G[:-2] + 2 * G[1:-1] + G[2:]) / 4
    for i in range(n):
        for j, u in enumerate(us): v = np.cos(u * PI * folds + 1.7 * t[i] * PI); G[i, j] += nn[i] * (off + pleat * v * (1 - .75 * abs(u) ** 4)); HL[i, j] = np.clip(-v - .35, 0, 1) * (abs(u) < .93)
    P, F = grid(G, False); P = on.clear(P, off * .55); F = F if (normals(P, F) * np.repeat(nn, m, 0)).sum() > 0 else F[:, ::-1]; rf, cf = np.repeat(np.arange(n - 1), m - 1), np.tile(np.arange(m - 1), n - 1); C = np.full(len(F), PAL[col])
    if trim: C[(cf == 0) | (cf == m - 2) | ends[0] & (rf < 2) | ends[1] & (rf > n - 4)] = PAL[trim]
    hl = HL.ravel(); PP, FF, CC, x = cloth2(P, F, C, thick, lining or col + ':45', soft=(3, .5), L=np.clip(1 - .8 * hl, .2, 1), hl=ink(hl, .40, .80) * .8); return add(name, PP, FF, CC, on.weights(PP), **x)
def feathers(name, on, path, D):
    """Feathers in a row under a strap, each tied on by its quill and stiff: (how far along the strap, length, colour, colour of the tip, lean)."""
    c = np.array(path); up = np.array([0, 0, 1.]); ps, Ws = [], []
    for t, L, col, tip, lean in D:
        p = c[int(t * (len(c) - 1))]; q, d = on.near(p)[:2]; d = d - up * (d @ up) * .7; d /= np.linalg.norm(d); x = np.cross(d, up); x /= np.linalg.norm(x); U_ = up * np.cos(lean) + x * np.sin(lean); Y = np.cross(d, U_); rows = np.linspace(0, 1, 9); G = np.zeros((9, 5, 3)); far = [max([.10 - (on.ray(p - U_ * L * v + Y * L * .19 * u + d * .10, -d, .2) or .10) for u in (-1, 0, 1)]) for v in rows]; far = np.maximum.accumulate(far); far = np.convolve(np.pad(far, 1, 'edge'), (.25, .5, .25), 'valid')      # it rests on what swells out furthest, and hangs straight from there
        for i, v in enumerate(rows):
            w = L * .19 * np.sin(PI * min(1, .06 + .94 * v ** .75)) ** .7 * (1 if v < .99 else .1)
            for j, u in enumerate((-1, -.12, 0, .12, 1)): G[i, j] = p - U_ * L * v + Y * u * w + d * (.0075 + max(far[i], 0) + .0045 * (1 - abs(u)))
        P, F = grid(G, False); F = F if (normals(P, F) @ d).mean() > 0 else F[:, ::-1]; rf, cf = np.repeat(np.arange(8), 4), np.tile(np.arange(4), 8); C = np.where(rf > 4, PAL[tip], PAL[col]); C = np.where((cf == 1) | (cf == 2), PAL['trim' if tip != 'trim' else 'under'], C); C = np.where(rf == 4, PAL['line'], C); k = len(P); Q = P - d * .0022; f = [list(a) for a in F] + [[y + k for y in a[::-1]] for a in F]; ps.append((np.concatenate([P, Q]), np.array(f), np.concatenate([C, C]))); Ws.append(np.tile(on.weights([p])[0], (2 * k, 1)))
    P, F, C = join(*ps); return add(name, P, F, C, np.concatenate(Ws), N=calm_normals(P, F, 1, .3), L=np.full(len(P), .9))
def smears(name, parts, marks_, col, out=.0022):
    """Paint or clay on hanging cloth: flat rounded patches (across as an angle, height, half width, half height, lean), a finger's breadth each, that lie just on it."""
    on = PS(*parts); ps = []
    for a, h, w, t, lean in marks_:
        m = 9; G = np.zeros((4, m, 3)); An = np.arange(m) / m * 2 * PI; r0 = frame_on(on, a, h)[0]; d, x = frame_on(on, a, h)[1:]; up = np.array([0, 0, 1.])
        for i, k in enumerate((.05, .55, 1., 1.08)):
            for j, b in enumerate(An): e = lambda v: np.sign(v) * abs(v) ** .7; X, Y = e(np.cos(b)) * w * k, e(np.sin(b)) * t * k; X, Y = X * np.cos(lean) - Y * np.sin(lean), X * np.sin(lean) + Y * np.cos(lean); q = on.ray(r0 + x * X + up * Y + d * .06, -d, .12); G[i, j] = r0 + x * X + up * Y + d * (.06 - (q if q is not None else .06) + (out if i < 3 else -.001))
        P, F = grid(G); F = F if (normals(P, F) @ d).mean() > 0 else F[:, ::-1]; ps.append((P, F, np.full(len(F), PAL[col])))
    P, F, C = join(*ps); return stick_to(name, P, F, C, parts)
def handprint(a, h, k=1., lean=0., side=1):
    """A hand wiped on a cloth, for `smears`: the heel of it, four fingers and a thumb. a is an angle: a finger is about .1 wide on a belly."""
    f = lambda x, y: (a + (x * np.cos(lean) - y * np.sin(lean)) * k / .20, h + (x * np.sin(lean) + y * np.cos(lean)) * k); return [(*f(0, -.002), .0265 * k, .026 * k, lean)] + [(*f(side * x, y), .0066 * k, t * k, lean + side * q) for x, y, t, q in ((-.0215, .044, .030, .17), (-.0072, .051, .034, .05), (.0078, .050, .033, -.05), (.0215, .041, .027, -.18), (-.034, .008, .023, .80))]
def turned(p, prof, up, d, seg=14):
    """Something made on a wheel: (radius, height) rows round an axis through p."""
    x = np.cross(up, d); G = np.array([[p + up * y + (x * np.cos(a) + np.cross(up, x) * np.sin(a)) * r for a in np.arange(seg) / seg * 2 * PI] for r, y in prof]); P, F = grid(G); return P, F
