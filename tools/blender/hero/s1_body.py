"""Step 1. A slim body for a hero of about fifteen: the CC0 stylised man and woman of Blender Studio's Human Base Meshes
(by Julien Kaspar; same points, same faces) blended, then fitted joint by joint to the skeleton of the game."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
T = .50                                                                 # 0 the man, 1 the woman
bpy.ops.wm.open_mainfile(filepath=os.environ['HERO_BASE'])
M, F = (bpy.data.objects[f'GEO-body_{s}_stylized'].data for s in ('male', 'female')); Q = quads(M)
fs = np.empty(len(M.polygons), int); M.attributes['.sculpt_face_set'].data.foreach_get('value', fs)
V = coords(M) * (1 - T) + coords(F) * T; reg = {s: set(np.unique(Q[fs == s]).tolist()) for s in np.unique(fs)}
bord = lambda a, b: (lambda i: V[i][V[i][:, 0] > .02].mean(0))(np.array(sorted(reg[a] & reg[b])))
cen = lambda *s: (lambda i: V[i][V[i][:, 0] > 0].mean(0))(np.array(sorted(set().union(*[reg[k] for k in s]))))
elbow, wrist, knee, ankle = bord(262, 263), bord(262, 273), bord(256, 257), bord(257, 288)
cap = bord(260, 263); ax = cap - elbow; sho = elbow + ax * 1.26        # the joint lies inside the round of the shoulder
roots = np.mean([bord(273, k) for k in (277, 278, 280, 281)], 0); mids = np.mean([bord(277, 279), bord(278, 283), bord(280, 274), bord(281, 286)], 0); tips = cen(272, 275, 276, 282)
th0, th1, th2 = bord(273, 359), bord(284, 285), cen(284); th2 = th1 + (th2 - th1) * 1.9
crotch = V[sorted(reg[258])][:, 2].min(); hip = np.array([knee[0] * .5 + .044, knee[1] * .3 + .003, crotch + .055]); toe = cen(318, 319, 320); heel = V[sorted(reg[316])]; heel = heel[heel[:, 0] > 0]
nb = V[sorted(reg[6] & reg[259])].mean(0); nt = V[sorted(reg[6] & reg[44])].mean(0); hd = np.array([0, nb[1] * .3 + nt[1] * .7 - .012, nb[2] * .35 + V[sorted(reg[6] & reg[46])].mean(0)[2] * .65])
print('source joints', dict(sho=sho.round(3), elbow=elbow.round(3), wrist=wrist.round(3), roots=roots.round(3), mids=mids.round(3), tips=tips.round(3), hip=hip.round(3), knee=knee.round(3), ankle=ankle.round(3), nb=nb.round(3), hd=hd.round(3), top=V[:, 2].max().round(3)))
# bones of the source: name, from, to, parent, radial scale at the target
S = dict(hips=(np.array([0, 0, hip[2] + .02]), np.array([0, 0, hip[2] + .14])), chest=(np.array([0, 0, hip[2] + .14]), nb), neck=(nb, hd), head=(hd, np.array([0, hd[1], V[:, 2].max()])),
  aL=(sho, elbow), fL=(elbow, wrist), hL=(wrist, roots), gL=(roots, mids), kL=(mids, tips), u0L=(th0 * .75 + wrist * .25, th1), uL=(th1, th2), lL=(hip, knee), sL=(knee, ankle), tL=(ankle, np.array([ankle[0], toe[1], .02])))
for k in [k for k in S if k.endswith('L')]: S[k[:-1] + 'R'] = tuple(p * [-1, 1, 1] for p in S[k])
par = dict(chest='hips', neck='chest', head='neck'); 
for s in 'LR': par.update({'a' + s: 'chest', 'f' + s: 'a' + s, 'h' + s: 'f' + s, 'g' + s: 'h' + s, 'k' + s: 'g' + s, 'u0' + s: 'h' + s, 'u' + s: 'u0' + s, 'l' + s: 'hips', 's' + s: 'l' + s, 't' + s: 's' + s})
# the same bones in the game's rest pose
arm = (JP['hL'] - JP['aL']) / np.linalg.norm(JP['hL'] - JP['aL']); W = JP['hL']; sc = 1.0
D = dict(hips=(np.array([0, 0, JP['lL'][2] + .02]), np.array([0, 0, JP['lL'][2] + .14])), chest=(np.array([0, 0, JP['lL'][2] + .14]), np.array([0, .012, 1.378])), neck=(np.array([0, .012, 1.378]), np.array([0, .002, 1.452])), head=(np.array([0, .002, 1.452]), np.array([0, .000, 1.72])),
  aL=(JP['aL'], JP['fL']), fL=(JP['fL'], JP['hL']), hL=(JP['hL'], JP['gL']), gL=(JP['gL'], JP['kL']), kL=(JP['kL'], JP['kL'] + arm * .043), lL=(JP['lL'], JP['sL']), sL=(JP['sL'], JP['tL']), tL=(JP['tL'], JP['tL'] + np.array([0, -.125, -.055])))
hs = np.linalg.norm(JP['gL'] - JP['hL']) / np.linalg.norm(roots - wrist); RS = dict(hips=.86, chest=.90, neck=.76, head=.90, a=.90, f=.88, h=hs * 1.02, g=hs * 1.02, k=hs * 1.02, u0=hs, u=hs, l=.88, s=.86, t=.86)
print('hand scale', round(hs, 3))
for k in [k for k in D if k.endswith('L')]: D[k[:-1] + 'R'] = tuple(p * [-1, 1, 1] for p in D[k])
# weights by bone heat
arm_d = bpy.data.armatures.new('src'); ao = bpy.data.objects.new('src', arm_d); bpy.context.scene.collection.objects.link(ao)
body = new_mesh('body', V, Q)
for o in bpy.data.objects: o.select_set(False)
bpy.context.view_layer.objects.active = ao; ao.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
for n, (a, b) in S.items(): e = arm_d.edit_bones.new(n); e.head, e.tail = a, b
for n, p in par.items(): arm_d.edit_bones[n].parent = arm_d.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT'); body.select_set(True); bpy.ops.object.parent_set(type='ARMATURE_AUTO')
gn = [g.name for g in body.vertex_groups]; w = np.zeros((len(V), len(gn)))
for v in body.data.vertices:
    for g in v.groups: w[v.index, g.group] = g.weight
E_ = edges_of(Q)
rs = {n: i for i, n in enumerate(gn)}; headv = np.zeros(len(V)); 
for s in (27, 28, 29, 37, 44, 45, 46, 47, 48, 49): headv[list(reg[s])] = 1
for n, i in rs.items():                                                 # the skull is rigid; only the neck bends
    if n not in ('head', 'neck'): w[:, i] *= 1 - headv
w[:, rs['head']] = np.maximum(w[:, rs['head']], headv); w[headv > 0, rs['neck']] *= .0
w = smooth_field(w, E_, len(V), 4, .5); w /= w.sum(1, keepdims=True)
print('unweighted', int((w.sum(1) < .99).sum()))
# carry every bone over: along it by its new length, across it by RS
P = np.zeros_like(V)
for n, i in rs.items():
    a, b = S[n]; key = n if n in RS else n[:-1]; r = RS[key]; front = np.array([0., -1, 0]) if key != 't' else np.array([0., 0, 1])
    if key in ('u0', 'u'):                                              # the thumb goes with the hand
        ha, hb = S['h' + n[-1]]; hA, hB = D['h' + n[-1]]; R0, R1 = frame(hb - ha, front), frame(hB - hA, front); q = (V - ha) @ R0 * hs; p = hA + q @ R1.T
    else:
        A, B = D[n]; R0, R1 = frame(b - a, front), frame(B - A, front); L = np.linalg.norm(B - A) / np.linalg.norm(b - a); q = (V - a) @ R0 * [r, L, r]; p = A + q @ R1.T
    P += w[:, i:i + 1] * p
P = (P + (P * [-1, 1, 1])[np.array(list(range(len(P))))] * 0)            # (left and right are treated alike above)
print('height', P[:, 2].max().round(3), 'low', P[:, 2].min().round(3), 'hand tip', P[sorted(reg[272])].mean(0).round(3), 'shoulder half', P[sorted(reg[260])][:, 0].max().round(3), 'waist half', P[(P[:, 2] > .99) & (P[:, 2] < 1.01) & (abs(P[:, 0]) < .17)][:, 0].max().round(3), 'hip half', P[(P[:, 2] > .86) & (P[:, 2] < .9) & (abs(P[:, 0]) < .2)][:, 0].max().round(3))
np.savez(work('body.npz'), P=P, Q=Q, fs=fs, w=w, gn=np.array(gn), head=headv)
