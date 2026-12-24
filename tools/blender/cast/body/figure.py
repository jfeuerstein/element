"""The body under the clothes: Blender Studio's CC0 stylised man and woman (Julien Kaspar) blended, fitted bone by bone to a person's joints, then given
that person's build. It lives only in memory while clothes are cut on it: it is never saved, drawn or packed, but for the hands and what a sleeve leaves bare. After hero/s1_body and s3_weights."""
from kit import *
def make(sp):
    b = sp['body']; bpy.ops.wm.open_mainfile(filepath=os.environ['HERO_BASE']); M, Fm = (bpy.data.objects[f'GEO-body_{s}_stylized'].data for s in ('male', 'female')); Q = quads(M); T = b['t']
    fs = np.empty(len(M.polygons), int); M.attributes['.sculpt_face_set'].data.foreach_get('value', fs); V = coords(M) * (1 - T) + coords(Fm) * T; reg = {s: set(np.unique(Q[fs == s]).tolist()) for s in np.unique(fs)}
    bord = lambda a, c: (lambda i: V[i][V[i][:, 0] > .02].mean(0))(np.array(sorted(reg[a] & reg[c]))); cen = lambda *s: (lambda i: V[i][V[i][:, 0] > 0].mean(0))(np.array(sorted(set().union(*[reg[k] for k in s]))))
    elbow, wrist, knee, ankle = bord(262, 263), bord(262, 273), bord(256, 257), bord(257, 288); cap = bord(260, 263); sho = elbow + (cap - elbow) * 1.26
    roots = np.mean([bord(273, k) for k in (277, 278, 280, 281)], 0); mids = np.mean([bord(277, 279), bord(278, 283), bord(280, 274), bord(281, 286)], 0); tips = cen(272, 275, 276, 282); th0, th1, th2 = bord(273, 359), bord(284, 285), cen(284); th2 = th1 + (th2 - th1) * 1.9
    crotch = V[sorted(reg[258])][:, 2].min(); hip = np.array([knee[0] * .5 + .044, knee[1] * .3 + .003, crotch + .055]); toe = cen(318, 319, 320); nb = V[sorted(reg[6] & reg[259])].mean(0); nt = V[sorted(reg[6] & reg[44])].mean(0); hd = np.array([0, nb[1] * .3 + nt[1] * .7 - .012, nb[2] * .35 + V[sorted(reg[6] & reg[46])].mean(0)[2] * .65])
    S = dict(hips=(np.array([0, 0, hip[2] + .02]), np.array([0, 0, hip[2] + .14])), chest=(np.array([0, 0, hip[2] + .14]), nb), neck=(nb, hd), head=(hd, np.array([0, hd[1], V[:, 2].max()])), aL=(sho, elbow), fL=(elbow, wrist), hL=(wrist, roots), gL=(roots, mids), kL=(mids, tips), u0L=(th0 * .75 + wrist * .25, th1), uL=(th1, th2), lL=(hip, knee), sL=(knee, ankle), tL=(ankle, np.array([ankle[0], toe[1], .02])))
    for k in [k for k in S if k.endswith('L')]: S[k[:-1] + 'R'] = tuple(p * [-1, 1, 1] for p in S[k])
    par = dict(chest='hips', neck='chest', head='neck')
    for s in 'LR': par.update({'a' + s: 'chest', 'f' + s: 'a' + s, 'h' + s: 'f' + s, 'g' + s: 'h' + s, 'k' + s: 'g' + s, 'u0' + s: 'h' + s, 'u' + s: 'u0' + s, 'l' + s: 'hips', 's' + s: 'l' + s, 't' + s: 's' + s})
    arm = AX['L']; D = dict(hips=(np.array([0, 0, HIPY + .02]), np.array([0, 0, HIPY + .14])), chest=(np.array([0, 0, HIPY + .14]), np.array([0, .012, HY + .5046])), neck=(np.array([0, .012, HY + .5046]), np.array([0, .002, HY + .5786])), head=(np.array([0, .002, HY + .5786]), np.array([0, 0, HY + .85])), aL=(JP['aL'], JP['fL']), fL=(JP['fL'], JP['hL']), hL=(JP['hL'], JP['gL']), gL=(JP['gL'], JP['kL']), kL=(JP['kL'], JP['kL'] + arm * .043), lL=(JP['lL'], JP['sL']), sL=(JP['sL'], JP['tL']), tL=(JP['tL'], JP['tL'] + np.array([0, -.125, -.055])))
    hs = np.linalg.norm(JP['gL'] - JP['hL']) / np.linalg.norm(roots - wrist); hr = hs * 1.02 * b.get('hand', 1); a, f, l, c = b['arm'], b['fore'], b['thigh'], b['calf']; RS = dict(hips=.86, chest=.98 * SH / sho[0] * b.get('chest', 1), neck=.80, head=.9, a=a, f=f, h=hr, g=hr, k=hr, u0=hs, u=hs, l=l, s=c, t=.86); RZ = dict(chest=.92)
    for k in [k for k in D if k.endswith('L')]: D[k[:-1] + 'R'] = tuple(p * [-1, 1, 1] for p in D[k])
    ad = bpy.data.armatures.new('src'); ao = bpy.data.objects.new('src', ad); bpy.context.scene.collection.objects.link(ao); body = new_mesh('body', V, Q)
    for o in bpy.data.objects: o.select_set(False)
    bpy.context.view_layer.objects.active = ao; ao.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
    for n, (p, q) in S.items(): e = ad.edit_bones.new(n); e.head, e.tail = p, q
    for n, p in par.items(): ad.edit_bones[n].parent = ad.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT'); body.select_set(True); bpy.ops.object.parent_set(type='ARMATURE_AUTO'); gn = [g.name for g in body.vertex_groups]; w = np.zeros((len(V), len(gn)))
    for v in body.data.vertices:
        for g in v.groups: w[v.index, g.group] = g.weight
    E_ = edges_of(Q); rs = {n: i for i, n in enumerate(gn)}; headv = np.zeros(len(V))
    for s in (27, 28, 29, 37, 44, 45, 46, 47, 48, 49): headv[list(reg[s])] = 1
    for n, i in rs.items():
        if n not in ('head', 'neck'): w[:, i] *= 1 - headv
    w[:, rs['head']] = np.maximum(w[:, rs['head']], headv); w[headv > 0, rs['neck']] = 0; w = smooth_field(w, E_, len(V), 4, .5); w /= w.sum(1, keepdims=True); P = np.zeros_like(V)
    for n, i in rs.items():
        p, q0 = S[n]; key = n if n in RS else n[:-1]; r = RS[key]; front = FR if key != 't' else np.array([0., 0, 1])
        if key in ('u0', 'u'): ha, hb = S['h' + n[-1]]; hA, hB = D['h' + n[-1]]; R0, R1 = frame(hb - ha, front), frame(hB - hA, front); q = (V - ha) @ R0 * hs; o = hA + q @ R1.T
        else: X, Y = D[n]; R0, R1 = frame(q0 - p, front), frame(Y - X, front); L = np.linalg.norm(Y - X) / np.linalg.norm(q0 - p); q = (V - p) @ R0 * [r, L, RZ.get(key, r)]; o = X + q @ R1.T
        P += w[:, i:i + 1] * o
    g = lambda k: w[:, rs[k]]; trunk = g('hips') + g('chest') + g('lL') * .4 + g('lR') * .4; h = P[:, 2] - HY                                  # the build: the trunk wider or deeper height by height, arms and legs thicker along their length
    if 'trunk' in b: r = np.array(b['trunk']); sx, sf, sb = [np.interp(h, r[:, 0], r[:, k]) for k in (1, 2, 3)]; front = sstep(.03, -.03, P[:, 1] - .004); sz = sf * front + sb * (1 - front); P[:, 0] *= 1 + (sx - 1) * trunk; P[:, 1] = .004 + (P[:, 1] - .004) * (1 + (sz - 1) * trunk)
    if 'waist' in b:      # how wide the waist is, measured against the chest: the sculpt is an hourglass, and most grown people are not
        hc = g('hips') + g('chest') + g('lL') + g('lR'); q = np.where(hc > .8, np.abs(P[:, 0]), .01); hb = np.arange(-.06, .40, .02); wb = np.array([q[np.abs(h - x) < .013].max() for x in hb]); wb[1:-1] = (wb[:-2] + wb[1:-1] * 2 + wb[2:]) / 4; wc = np.interp(.31, hb, wb)
        sx = np.interp(h, hb, np.clip(np.interp(hb, [-.04, .02, .09, .31], [wb[1], max(wb[4], min(wb[4] * 1.12, wc * b['waist'] * .97)), wc * b['waist'], wc]) / wb, 1, 1.7)); P[:, 0] *= 1 + (sx - 1) * trunk; P[:, 1] = .004 + (P[:, 1] - .004) * (1 + (sx - 1) * .35 * trunk)
    for s, sg in (('L', 1), ('R', -1)):
        ax = AX[s]; e = (P - JP['a' + s]) @ ax; m = np.clip(g('a' + s) + g('f' + s) + g('h' + s) * .5, 0, 1); k = np.interp(e, *zip(*b.get('armline', [(0, 1)]))); q = JP['a' + s] + np.outer(e, ax); P = q + (P - q) * (1 + (k - 1) * m)[:, None]
        hh = (P - JP['h' + s]) @ ax; far = P[:, 0] * sg > SH + .22; P[far] = JP['h' + s] + (P[far] - JP['h' + s]) * (1 - .06 * sstep(-.012, .03, hh[far]))[:, None]
    # ---- which joint of the game moves which point (the bands of hero/s3_weights)
    n = len(P); W = W0(n); y = P[:, 2]; hc = g('hips') + g('chest'); c = np.interp(y - HY, [-.055, -.01, .039, .063, .09], [0, .39, .78, .93, 1]); W[:, 0] = hc * (1 - c); W[:, 1] = hc * c; t = np.clip(((y - JP['head'][2]) / 1.3 + .05) / .065, 0, 1); nk = g('neck') + g('head'); W[:, J['head']] = nk * t; W[:, 1] += nk * (1 - t)
    for s, sg in (('L', 1), ('R', -1)):
        ax = AX[s]; e = (P - JP['f' + s]) @ ax; hh = (P - JP['h' + s]) @ ax; ar = g('a' + s) + g('f' + s) + g('h' + s) + g('u0' + s) + g('u' + s) + g('g' + s) + g('k' + s); Aa = np.interp(e, [-.06, -.027, 0, .027, .055], [1, .83, .5, .19, 0]); H = np.interp(hh, [-.04, -.022, 0, .013, .03], [0, .17, .56, .82, 1]); th = g('u' + s); hand = g('h' + s) + g('u0' + s); rest = g('g' + s) + g('k' + s) + hand; cl = np.interp(hh, [.066, .090], [0, 1]); tip = np.interp(hh, [.108, .134], [0, 1]); fin = {'g': rest * cl * (1 - tip), 'k': rest * cl * tip}; hand = rest * (1 - cl); tot = np.maximum(rest + th, 1e-9)
        W[:, J['a' + s]] += ar * Aa; W[:, J['f' + s]] += ar * (1 - Aa) * (1 - H); m = ar * (1 - Aa) * H
        for k, q in (('g', fin['g']), ('k', fin['k']), ('u', th), ('h', hand)): W[:, J[k + s]] += m * np.where(hh > .012, q / tot, k == 'h')
        leg = g('l' + s) + g('s' + s) + g('t' + s); kn = y - KNEE; an = y - ANK; K = np.interp(-kn, [-.05, 0, .027, .06], [1, .5, .14, 0]); N = np.interp(-an, [-.06, -.038, 0, .033], [0, .33, .83, 1]); W[:, J['l' + s]] += leg * K; W[:, J['s' + s]] += leg * (1 - K) * (1 - N); W[:, J['t' + s]] += leg * (1 - K) * N
    W /= W.sum(1, keepdims=True); k = np.argsort(-W, 1)[:, 3:]; np.put_along_axis(W, k, 0, 1); W /= W.sum(1, keepdims=True); ok = ~np.isin(fs, (27, 28, 29, 37, 44, 45, 46, 47, 48, 49)); F = Q[ok]; tag = fs[ok]; u = np.unique(F); r = np.full(n, -1); r[u] = np.arange(len(u)); P, F, W = P[u], r[F], W[u]
    q = np.abs(P[:, 0]); print('body', ID, len(P), 'chest', q[(np.abs(P[:, 2] - HY - .33) < .01) & (q < SH - .01)].max().round(3), 'waist', q[(np.abs(P[:, 2] - HY - .14) < .01) & (q < .3)].max().round(3), 'hips', q[(np.abs(P[:, 2] - HY) < .01) & (q < .3)].max().round(3)); bpy.ops.wm.read_factory_settings(use_empty=True); return dict(P=P, F=F, tag=tag, W=W)
