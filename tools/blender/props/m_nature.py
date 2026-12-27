"""Wood of trees, and rocks. Limbs are put together as rough tubes, melted into one skin and thinned; a second, much coarser one is for the distance.
The crowns are painted cards placed by src/render/flora.ts: the tips here must be the tips there."""
from kit import *
def curve(P, n):                                                           # a smooth run through the points
    P = [np.array(q, float) for q in P]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; out = []
    for i in range(1, len(P) - 2):
        for k in range(n): t = k / n; a, b, c, d = P[i - 1:i + 3]; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out + [P[-2]])
class Wood:
    def __init__(s, seed): s.V, s.F, s.r = [], [], np.random.default_rng(seed)
    def limb(s, P, R, seg=14, groove=.0, turn=1.2, lobes=5, kink=.0):
        C = curve(P, 5); n = len(C); t = np.linspace(0, 1, n); r = np.interp(t, np.linspace(0, 1, len(R)), R); D = np.gradient(C, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; u = np.array([1., 0, 0]) if abs(D[0][0]) < .8 else np.array([0, 0, 1.]); o = len(s.V); ph = s.r.random() * TAU
        for i in range(n):
            u = u - D[i] * (u @ D[i]); u /= np.linalg.norm(u); w = np.cross(D[i], u)
            for k in range(seg): a = k / seg * TAU; g = 1 + groove * (math.cos(a * lobes + turn * i / 5 + ph) + .5 * math.cos(a * 2 - i * .3 + ph)) ; s.V.append(C[i] + (u * math.cos(a) + w * math.sin(a)) * r[i] * g)
        for i in range(n - 1): s.F += [[o + i * seg + k, o + i * seg + (k + 1) % seg, o + (i + 1) * seg + (k + 1) % seg, o + (i + 1) * seg + k] for k in range(seg)]
        s.F.append([o + k for k in range(seg)][::-1]); s.F.append([o + (n - 1) * seg + k for k in range(seg)])
    def knot(s, c, r):
        b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=2, radius=r); o = len(s.V); b.verts.index_update(); s.V += [np.array(v.co[:]) + c for v in b.verts]; s.F += [[o + v.index for v in f.verts] for f in b.faces]; b.free()
    def skin(s, voxel, tris, relax=2):
        me = bpy.data.meshes.new('w'); me.from_pydata([tuple(v) for v in s.V], [], s.F); me.update(); ob = bpy.data.objects.new('w', me); bpy.context.scene.collection.objects.link(ob); m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m = ob.modifiers.new('s', 'SMOOTH'); m.iterations = relax; m.factor = .5
        dg = bpy.context.evaluated_depsgraph_get(); n = sum(len(f.vertices) - 2 for f in ob.evaluated_get(dg).to_mesh().polygons); m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, tris / max(n, 1)); m.use_collapse_triangulate = True; dg = bpy.context.evaluated_depsgraph_get(); e = ob.evaluated_get(dg).to_mesh(); V = [v.co[:] for v in e.vertices]; F = [list(q.vertices) for q in e.polygons]; bpy.data.objects.remove(ob); return V, F
def snag(w, P, R, seg=11):                                                 # a dead branch: thick where it leaves, broken off aslant, with two thin twigs that go on from it
    P = [np.array(q, float) for q in P]; w.limb(P, R, seg, groove=.07); a, d = P[-1], P[-1] - P[-2]; L = np.linalg.norm(d); s = np.cross(d, [0, 1, 0]); s /= max(np.linalg.norm(s), 1e-6)
    w.limb([a - d * .25, a + d * .45 + s * L * .22 + [0, L * .10, 0], a + d * .85 + s * L * .30 + [0, L * .42, 0], a + d * 1.0 + s * L * .55 + [0, L * .55, 0]], [R[-1] * .85, R[-1] * .7, .032, .026], 7)
    w.limb([P[-2] + d * .35, P[-2] + d * .62 - s * L * .30 + [0, L * .28, 0], P[-2] + d * .85 - s * L * .42 + [0, L * .62, 0]], [R[-1] * .75, .038, .028], 7)
def roots(w, n, r, R, seed, y=-.35, up=.75):
    g = np.random.default_rng(seed)
    for i in range(n): a = i / n * TAU + g.random() * .7; q = r * (.8 + .45 * g.random()); c, s = math.cos(a), math.sin(a); c2, s2 = math.cos(a + .3 * (g.random() - .5)), math.sin(a + .3 * (g.random() - .5)); w.limb([[c * R * .35, up, s * R * .35], [c * R * .95, up * .38, s * R * .95], [c * q * .72, .03, s * q * .72], [c2 * q, y, s2 * q]], [R * .55, R * .50, R * .30, R * .12], 9)
def tree(name, col, dark, seed, build, hi, lo, voxel=.055):
    def bark(V, F, p):
        out = []
        for f in F: c = np.mean([V[i] for i in f], axis=0); q = math.sin(math.atan2(c[2], c[0]) * 7 + c[1] * 2.1) + .7 * math.sin(c[1] * 3.7 + c[0] * 5); out.append(dark if q > 1.0 else dim(col, 1.10) if q < -1.0 else col)
        return out
    def f(p): w = Wood(seed); build(w, True); V, F = w.skin(voxel, hi); p.add(V, F, bark(V, F, p), 62)
    def g(p): w = Wood(seed); build(w, False); V, F = w.skin(voxel * 2, lo, 1); p.add(V, F, col, 80)
    PARTS.append((name, f, dict(seed=seed, ground=False, reach=.45, gutter=1, ao=.85))); PARTS.append((name + 'Lo', g, dict(seed=seed, reach=.6, gutter=1, ao=.7)))
def broad(w, near):                                                        # a short twisted trunk that opens like a hand
    w.limb([[0, -.55, 0], [.10, .4, .04], [.36, 1.25, .10], [.20, 2.1, -.04], [.02, 2.75, .04]], [.50, .40, .33, .31, .27], groove=.10, turn=1.0); B = [[.02, 2.6, .04]]
    for P, R in (([[.1, 2.35, 0], [.75, 3.0, .32], [1.35, 3.25, .45], [2.25, 4.0, .85]], [.24, .19, .15, .06]), ([[.1, 2.2, 0], [-.62, 2.95, -.16], [-1.25, 3.5, -.18], [-2.3, 4.35, -.45]], [.25, .20, .15, .06]), ([[.03, 2.5, .04], [.12, 3.2, .7], [.38, 3.35, 1.35], [.5, 3.75, 2.2]], [.20, .16, .13, .05]), ([[.03, 2.5, 0], [-.10, 3.4, -.55], [-.35, 3.75, -1.2], [-.4, 4.4, -2.15]], [.21, .17, .13, .05]), ([[.02, 2.6, .02], [.28, 3.6, .10], [.12, 4.4, .14], [.35, 5.6, .1]], [.22, .18, .14, .06])): w.limb(P, R, 10, groove=.05)
    if near: snag(w, [[.3, 1.50, .1], [.72, 1.80, .27], [1.10, 1.80, .47]], [.155, .105, .062]); w.knot([.42, 1.15, .32], .13); w.knot([-.02, 2.05, -.28], .13); [w.limb(P, R, 7) for P, R in (([[1.3, 3.25, .45], [1.6, 3.75, .05], [1.75, 4.3, -.2]], [.09, .07, .03]), ([[-1.2, 3.45, -.18], [-1.45, 3.75, .45], [-1.5, 4.2, .95]], [.09, .07, .03]))]
    roots(w, 6, 1.15, .42, 4)
tree('broad', 0x74584a, 0x5a443b, 81, broad, 2300, 110, .046)
def pine(w, near):                                                         # swept to and fro by wind, bare up to the first pad
    w.limb([[0, -.5, 0], [.12, .5, .02], [.62, 1.7, .10], [.42, 2.75, .32], [-.22, 3.8, .28], [-.30, 4.9, .08], [.26, 5.9, -.06], [.30, 7.5, 0]], [.42, .34, .29, .26, .22, .18, .14, .06], groove=.08, turn=.7)
    for P, R in (([[.45, 2.6, .28], [1.05, 2.85, .30], [1.45, 3.25, .36], [1.95, 3.32, .42]], [.15, .12, .09, .04]), ([[-.18, 3.7, .28], [-.9, 3.85, .42], [-1.4, 4.28, .5], [-2.05, 4.34, .62]], [.15, .12, .09, .04]), ([[-.28, 4.6, .1], [.0, 4.85, -.7], [.3, 5.05, -1.2], [.5, 5.12, -1.8]], [.12, .10, .07, .04]), ([[.05, 5.5, 0], [.7, 5.6, .3], [1.1, 5.92, .55], [1.7, 5.96, .8]], [.11, .09, .07, .03]), ([[.28, 6.1, -.05], [-.2, 6.4, -.2], [-.8, 6.75, -.4]], [.09, .07, .03])): w.limb(P, R, 9, groove=.04)
    if near: snag(w, [[.58, 1.85, .1], [.96, 2.02, -.10], [1.28, 2.0, -.2]], [.11, .08, .05]); w.knot([.56, 1.6, .32], .10)
    roots(w, 5, .95, .34, 6)
tree('pine', 0x83644c, 0x634938, 82, pine, 1900, 100, .046)
def blossom(w, near):                                                      # two stems from one foot, black and crooked
    w.limb([[0, -.45, 0], [.16, .35, .05], [.52, 1.05, .12], [.34, 1.75, .28], [-.10, 2.35, .24], [-.45, 2.9, .35], [-1.05, 3.25, .6], [-1.75, 3.75, .8]], [.36, .30, .25, .21, .17, .13, .10, .04], groove=.10, turn=1.3)
    for P, R in (([[.42, 1.0, .1], [.85, 1.6, -.1], [.78, 2.4, -.22], [1.15, 3.1, -.75], [.95, 3.6, -1.65]], [.19, .16, .13, .09, .04]), ([[.8, 2.2, -.2], [1.25, 2.7, .25], [1.9, 3.0, .6], [2.2, 3.5, 1.0]], [.11, .09, .07, .03]), ([[.2, 2.0, .28], [.42, 2.8, .30], [.25, 3.6, .1], [.6, 4.5, .1]], [.13, .11, .08, .04]), ([[.34, 3.2, .2], [-.05, 3.8, .3], [-.35, 4.7, .3]], [.08, .06, .03])): w.limb(P, R, 9, groove=.05)
    if near: snag(w, [[.84, 1.72, -.1], [1.25, 1.85, -.32], [1.5, 2.12, -.4]], [.085, .062, .04]); w.knot([.5, 1.0, .33], .11)
    roots(w, 5, .85, .30, 9)
tree('blossom', 0x64504e, 0x463839, 83, blossom, 1900, 100, .042)
def mangrove(w, near):                                                     # a trunk that stands on the arches of its roots
    w.limb([[0, .95, 0], [.05, 1.6, .03], [.34, 2.4, .10], [.02, 3.1, .20], [.0, 3.7, .1]], [.16, .30, .26, .22, .17], groove=.09); g = np.random.default_rng(3)
    for i in range(8):
        a = i / 8 * TAU + .3; q = 1.35 + (i % 3) * .42; c, s = math.cos(a), math.sin(a); y = 1.25 + (i % 3) * .28; w.limb([[c * .05, y + .15, s * .05], [c * q * .36, y + .02, s * q * .36], [c * q * .74, y * .62, s * q * .74], [c * q * .96, -.05, s * q * .96], [c * q * 1.05, -.95, s * q * 1.05]], [.13, .11, .085, .07, .055], 8)
    for P, R in (([[.05, 2.95, .18], [.55, 3.4, .35], [1.0, 3.5, .5], [1.65, 4.0, .7]], [.14, .11, .09, .04]), ([[.03, 3.0, .18], [-.55, 3.35, .1], [-1.1, 3.75, -.15], [-1.7, 4.05, -.3]], [.14, .11, .09, .04]), ([[.03, 3.2, .15], [.10, 3.55, -.5], [.05, 3.7, -1.1], [.2, 4.05, -1.65]], [.12, .10, .08, .04]), ([[.03, 3.2, .18], [-.2, 3.6, .7], [-.3, 3.7, 1.1], [-.5, 4.1, 1.6]], [.12, .10, .08, .04]), ([[.0, 3.5, .15], [.15, 4.1, .05], [.0, 4.9, 0]], [.15, .11, .05])): w.limb(P, R, 9, groove=.04)
tree('mangrove', 0x64544e, 0x4b3e3b, 84, mangrove, 1900, 130, voxel=.045)
# ------------------------------------------------------------------ rocks: a lump cut by a few planes, so it has faces, ledges and split edges
def rock(p, seed, r, x=0, y=0, z=0, sy=.75, cuts=9, det=4, tris=240, col=0xa99583, moss=True, layers=.35):
    g = np.random.default_rng(seed); b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=det, radius=1); N = [np.array([math.cos(a) * math.cos(e), math.sin(e), math.sin(a) * math.cos(e)]) for a, e in ((i * 2.4 + g.random() * .9, [-.1, .5, .15, .95, .3, 0, .7, .2, 1.3, .45, .1, .6][i % 12] + g.random() * .2) for i in range(cuts))]; D = [.58 + .30 * g.random() for _ in N]; ph = g.random(3) * TAU
    for v in b.verts:
        c = np.array(v.co[:]); c *= 1 + .10 * math.sin(c[0] * 3.1 + ph[0]) * math.sin(c[2] * 2.7 + ph[1])
        for n, d in zip(N, D):
            q = c @ n - d
            if q > 0: c = c - n * q * .94
        st = math.sin((c[1] + .16 * c[0] + .1 * c[2]) * 9 + ph[2]); k = 1 + layers * .10 * (1 if st > .55 else 0); c = c * [k, 1, k]; v.co = Vector((c[0] * r + x, c[1] * r * sy + y, c[2] * r + z))
    me = bpy.data.meshes.new('r'); b.to_mesh(me); b.free(); ob = bpy.data.objects.new('r', me); bpy.context.scene.collection.objects.link(ob); m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = tris / len(me.polygons); m.use_collapse_triangulate = True; e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); V = [v.co[:] for v in e.vertices]; F = [list(q.vertices) for q in e.polygons]; C = []
    for f in F: q = np.cross(np.subtract(V[f[1]], V[f[0]]), np.subtract(V[f[2]], V[f[0]])); q /= max(np.linalg.norm(q), 1e-9); C.append(0x7d8460 if moss and q[1] > .80 and V[f[0]][1] > r * .28 else dim(col, 1.05) if q[1] > .5 else col if q[1] > -.1 else dim(col, .88))
    bpy.data.objects.remove(ob); p.add(V, F, C, 34)
@part('rockA', seed=91, ground=False, reach=.6, gutter=1)
def _(p): rock(p, 5, 1.25, 0, .22, 0, .80, tris=230); rock(p, 8, .66, 1.12, .02, .5, .85, tris=110, col=0x9b8a7c); rock(p, 11, .36, -.95, .0, .85, .8, 7, 3, 60, col=0xb09c88, moss=False)
@part('rockB', seed=92, ground=False, reach=.6, gutter=1)                  # one that has split and leans apart
def _(p): rock(p, 21, 1.05, -.32, .42, -.1, 1.12, tris=220, col=0xa08d7d); rock(p, 25, .78, .82, .15, .30, .95, tris=130); rock(p, 27, .40, .15, -.02, 1.15, .7, 7, 3, 60, moss=False)
