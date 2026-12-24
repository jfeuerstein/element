"""Trousers, wound cloth on the shins, shoes."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cloth import *
b = body([256, 257, 258, 259, 288]); parts = []
# ---- trousers: wide at the thigh, caught in under the knee and hanging a little over the binding
def leg(sg):
    x = .078 * sg; ys = np.linspace(.885, .322, 60); G = np.zeros((60, 56, 3)); A = np.arange(56) / 56 * 2 * np.pi
    for i, y in enumerate(ys):
        k = np.interp(y, [.322, .335, .352, .385, .43, .50, .60, .72, .80, .885], [.044, .054, .070, .0785, .0745, .0690, .0690, .0685, .0670, .0640]); zc = np.interp(y, [.322, .39, .50, .62, .80, .9], [-.012, -.004, .002, .004, .002, .0]); sx = np.interp(y, [.34, .45, .8], [1, .97, .94])
        for j, a in enumerate(A): G[i, j] = B2(x + np.cos(a) * k * sx * (1.06 if np.cos(a) * sg > 0 else np.interp(y, [.33, .37, .56, .72], [.86, .80, .82, .94])), y, zc + np.sin(a) * k * 1.02)
    P, F = grid(G); n = len(P); cap = [tuple(range(55, -1, -1)), tuple(range(59 * 56, 60 * 56))]; return P, [tuple(f) for f in F] + cap
def pelvis():
    ys = np.linspace(.985, .775, 24); A = np.arange(72) / 72 * 2 * np.pi; G = np.zeros((24, 72, 3))
    for i, y in enumerate(ys):
        rx = np.interp(y, [.775, .80, .84, .90, .985], [.050, .090, .122, .118, .104]); rz = np.interp(y, [.775, .80, .84, .90, .985], [.050, .078, .088, .090, .084])
        for j, a in enumerate(A): G[i, j] = B2(np.cos(a) * rx, y, -.004 + np.sin(a) * rz)
    P, F = grid(G); return P, [tuple(f) for f in F] + [tuple(range(71, -1, -1)), tuple(range(23 * 72, 24 * 72))]
def solid(p, f):                                                         # n-gon caps need a real mesh
    o = new_mesh('s', p, f); return o
obs = [solid(*leg(1)), solid(*leg(-1)), solid(*pelvis())]
import bmesh
bm = bmesh.new(); [bm.from_mesh(o.data) for o in obs]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('j'); bm.to_mesh(me); [bpy.data.objects.remove(o) for o in obs]
o = bpy.data.objects.new('j', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .0088; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P = coords(e); F = quads(e); E_ = edges(F); n = len(P); P = smooth_field(P, E_, n, 5, .5); N = normals(P, F); y = P[:, 2]
print('trousers', n)
fr = lambda x, y, z=.09: B2(x, y, z); S = []
for s in (1, -1):                                                        # folds: they start where the cloth is pinched and run out over the open thigh
    S += [([fr(s * .012, .800, .070), fr(s * .060, .770, .100), fr(s * .125, .752, .085)], .016, .0100), ([fr(s * .016, .772, .060), fr(s * .052, .715, .096), fr(s * .098, .672, .098)], .017, .0110), ([fr(s * .150, .840, .030), fr(s * .125, .775, .080), fr(s * .080, .700, .100)], .015, .0075, -.2)]
    S += [([fr(s * .028, .470, .065), fr(s * .070, .487, .088), fr(s * .125, .520, .062)], .015, .0105), ([fr(s * .150, .470, .010), fr(s * .125, .432, .066), fr(s * .075, .415, .088)], .014, .0100, -.2), ([fr(s * .030, .420, .060), fr(s * .062, .392, .084), fr(s * .105, .372, .078)], .012, .0085)]
    S += [([fr(s * .020, .775, -.070), fr(s * .070, .735, -.092), fr(s * .125, .715, -.070)], .017, .0110), ([fr(s * .035, .470, -.060), fr(s * .080, .452, -.082), fr(s * .130, .468, -.056)], .014, .0110), ([fr(s * .040, .425, -.070), fr(s * .080, .410, -.086), fr(s * .125, .420, -.060)], .012, .0090), ([fr(s * .165, .800, .0), fr(s * .172, .700, .006), fr(s * .158, .600, .010)], .016, .0085)]
    for a in np.linspace(0, 2 * np.pi, 12)[:-1] + .2 * s: r = .083; S.append(([B2(s * .078 + np.cos(a) * r, .330, np.sin(a) * r - .010), B2(s * .078 + np.cos(a + .1) * (r + .004), .352, np.sin(a + .1) * r - .006), B2(s * .078 + np.cos(a + .16) * (r + .006), .382, np.sin(a + .16) * r - .004)], .0085, .0050))
h, v = strokes(P, N, S); P = P + N * h[:, None]; P = smooth_field(P, E_, n, 2, .4)
keep = (y > .316) & (y < .915); ren = np.cumsum(keep) - 1; F = np.array([[ren[i] for i in f] for f in F if all(keep[i] for i in f)]); P = P[keep]; v = v[keep]; n = len(P); E_ = edges(F)
W = smooth_field(b.weights(P), E_, n, 10, .5); save('trousers', P, F, np.full(len(F), PAL['pants']), W, N=calm_normals(P, F, 4, .55), U=normals(P, F), L=np.clip(1 - .75 * v, .25, 1))
# ---- the binding: one strip wound upwards, each turn lying on the one below
from p_wound import wound
def smooth_limb(tags, it=30): d = np.load(work('figure.npz')); f = d['F'][np.isin(d['tag'], tags)]; q = d['P'].copy(); return Surf(smooth_field(q, edges(f), len(q), it, .5), f, d['W'])
shin = smooth_limb([256, 257, 288], 14); out = []
for s in (1, -1):
    P, F, C = wound(B2(s * .080, .365, -.004), B2(s * .004, -1, -.02), B2(0, 0, 1), 0, .250, 7, 24, shin); f = F if normals(P, F)[len(P) // 2] @ (P[len(P) // 2] - P[len(P) // 2:len(P) // 2 + 24].mean(0)) > 0 else F[:, ::-1]; out.append((P, f, C))
P, F, C = join(*out); W = b.weights(P); W[:, J['hips']] = 0; W /= W.sum(1, keepdims=True); save('shinwrap', P, F, C, W, N=calm_normals(P, F, 3, .8), L=np.full(len(P), .8))
# ---- shoes: soft leather, a rounded toe that turns up a little, a flat sole that stands out all round, a cuff and one strap
def shoe(s):
    b0 = body([288, 316, 317, 318, 319, 320, 321, 322]); q = b0.P[np.unique([i for f in b0.F for i in f])]; q = q[q[:, 0] * s > 0]; heel, toe = q[q[:, 1].argmax()], q[q[:, 1].argmin()]; 
    zs = np.linspace(0, 1, 26); L = heel[1] - toe[1]; O = []; n = 36; x0 = np.array([np.interp(t, [0, .3, .6, .85, 1], [.082, .083, .088, .095, .099]) for t in zs]) * s
    # sections across the foot, from heel to toe: half width, height of the top, both for a shoe and not for the foot in it
    hw = np.interp(zs, [0, .03, .10, .28, .48, .68, .84, .94, 1], [.006, .021, .033, .035, .036, .0435, .0405, .027, .006]); ht = np.interp(zs, [0, .03, .10, .28, .42, .56, .70, .84, .94, 1], [.030, .062, .085, .097, .092, .072, .054, .043, .034, .020]); lo = np.interp(zs, [0, .06, .2, .75, .9, 1], [.006, .001, 0, 0, .004, .012])
    G = np.zeros((26, n, 3))
    for i, t in enumerate(zs):
        yv = heel[1] + .008 - t * (L + .020)
        for j in range(n):
            a = j / n * 2 * np.pi - np.pi / 2; c, sn = np.cos(a), np.sin(a); e = .86 if sn < 0 else 1.0; wx = np.sign(c) * abs(c) ** (.62 if sn < 0 else .92); wy = (sn * .5 + .5) ** (1.35 if sn < 0 else 1.0); G[i, j] = np.array([x0[i] + wx * hw[i] * e, yv, -.0005 + lo[i] + wy * ht[i]])
    P, F = grid(G); f = [tuple(x) for x in F] + [tuple(range(n - 1, -1, -1)), tuple(range(25 * n, 26 * n))]
    # the shaft
    A = np.arange(40) / 40 * 2 * np.pi; ys = np.linspace(.040, .146, 18); G2 = np.zeros((18, 40, 3))
    for i, y in enumerate(ys):
        rx = np.interp(y, [.04, .08, .11, .146], [.034, .0365, .0365, .0405]); rz = np.interp(y, [.04, .08, .11, .146], [.044, .0445, .0405, .0430])
        for j, a in enumerate(A): G2[i, j] = B2(s * .081 + np.cos(a) * rx, y + .010 * np.cos(a - np.pi / 2) * (i / 17) ** 3 * -1, -.006 + np.sin(a) * rz)
    P2, F2 = grid(G2); f2 = [tuple(x) for x in F2] + [tuple(range(39, -1, -1)), tuple(range(17 * 40, 18 * 40))]; return P, f, P2, f2
out = []; Ls = []
for s in (1, -1):
    P, f, P2, f2 = shoe(s); obs = [solid(P, f), solid(P2, f2)]; bm = bmesh.new(); [bm.from_mesh(o.data) for o in obs]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('j'); bm.to_mesh(me); [bpy.data.objects.remove(o) for o in obs]; o = bpy.data.objects.new('j', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .0066; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P = coords(e); F = quads(e); E_ = edges(F); n = len(P); P = smooth_field(P, E_, n, 4, .5); bpy.data.objects.remove(o)
    N = normals(P, F); S = [([B2(s * .048, .078, .018), B2(s * .083, .086, .046), B2(s * .118, .078, .016)], .0085, .0045), ([B2(s * .050, .060, .040), B2(s * .088, .066, .064), B2(s * .124, .054, .040)], .008, .0040), ([B2(s * .122, .100, -.03), B2(s * .121, .075, -.006), B2(s * .125, .045, .02)], .008, .0032), ([B2(s * .042, .100, -.03), B2(s * .044, .072, -.005), B2(s * .046, .045, .02)], .008, .0032)]
    h, v = strokes(P, N, S); P = P + N * h[:, None]; z = P[:, 2]; so = (z < .0165) & (N[:, 2] < .55); P[so, :2] += (N[so, :2] / np.maximum(np.linalg.norm(N[so, :2], axis=1, keepdims=True), .2)) * .0042; P[z < .0045, 2] = .0008 + np.maximum(P[z < .0045, 2] - .0045, -.004) * .2
    cf = lambda q: q[:, 2] - (.131 - .010 * np.clip((-q[:, 1] + .006) / .043, -1, 1)); P = snap(P, F, cf, .0060); P = snap(P, F, lambda q: q[:, 2] - .0165, .0060); N = normals(P, F); P = P + N * (.0022 * (cf(P) > -.0002))[:, None]; fc = P[F].mean(1); C = np.where(fc[:, 2] < .0165, PAL['sole'], PAL['boot']); C = np.where(cf(fc) > 0, PAL['trim'], C); out.append((P, F, C)); Ls.append(np.clip(1 - .7 * v, .3, 1))
P, F, C = join(*out); W = np.zeros((len(P), 30)); an = P[:, 2] - JP['tL'][2]; N_ = np.interp(-an, [-.06, -.038, 0, .033], [0, .33, .83, 1])
for s, sg in (('L', 1), ('R', -1)): k = P[:, 0] * sg > 0; W[k, J['s' + s]] = 1 - N_[k]; W[k, J['t' + s]] = N_[k]
save('shoes', P, F, C, W, N=calm_normals(P, F, 6, .7), U=normals(P, F), L=np.concatenate(Ls))
