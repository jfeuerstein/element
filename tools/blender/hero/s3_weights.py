"""Step 3. Which joint of the game moves which point of the body. Hands, hips and shoulders come from Blender's bone heat,
elbows, wrists, knees, ankles and the waist from the short bands the game's own bending code was written for."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
d = dict(np.load(work('figure.npz'))); P, w, gn, F = d['P'], d['w'], list(d['gn']), d['F']; n = len(P); W = np.zeros((n, 30)); g = lambda k: w[:, gn.index(k)]
E_ = np.array(sorted({(min(f[i], f[(i + 1) % len(f)]), max(f[i], f[(i + 1) % len(f)])) for f in tris4(F) for i in range(len(f))}))
y = P[:, 2]; hipch = g('hips') + g('chest'); c = np.interp(y - JP['hips'][2], [-.055, -.01, .039, .063, .09], [0, .39, .78, .93, 1]); W[:, J['hips']] = hipch * (1 - c); W[:, J['chest']] = hipch * c
hy = (y - JP['head'][2]) / 1.37; t = np.clip((hy + .05) / .065, 0, 1); hv = np.maximum(d['head'], 0); nk = g('neck') + g('head') * (1 - hv); W[:, J['head']] = np.where(hv > 0, 1, nk * t); W[:, J['chest']] += nk * (1 - t)
for s, sg in (('L', 1), ('R', -1)):
    ax = JP['hL'] - JP['aL']; ax = ax / np.linalg.norm(ax) * [sg, 1, 1]; e = (P - JP['f' + s]) @ ax; h = (P - JP['h' + s]) @ ax; arm = g('a' + s) + g('f' + s) + g('h' + s) + g('u0' + s) + g('u' + s) + g('g' + s) + g('k' + s)
    A = np.interp(e, [-.06, -.027, 0, .027, .055], [1, .83, .5, .19, 0]); H = np.interp(h, [-.04, -.022, 0, .013, .03], [0, .17, .56, .82, 1]); fin = {k: g(k + s) for k in 'gk'}; th = g('u' + s); hand = g('h' + s) + g('u0' + s); rest = fin['g'] + fin['k'] + hand; cl = np.interp(h, [.066, .090], [0, 1]); tip = np.interp(h, [.108, .134], [0, 1]); fin = {'g': rest * cl * (1 - tip), 'k': rest * cl * tip}; hand = rest * (1 - cl); tot = np.maximum(rest + th, 1e-9)          # the knuckles and the middle joints bend where the game's own joints lie
    W[:, J['a' + s]] += arm * A; W[:, J['f' + s]] += arm * (1 - A) * (1 - H); hh = arm * (1 - A) * H
    for k, q in (('g', fin['g']), ('k', fin['k']), ('u', th), ('h', hand)): W[:, J[k + s]] += hh * np.where(h > .012, q / tot, k == 'h')
    leg = g('l' + s) + g('s' + s) + g('t' + s); kn = y - JP['s' + s][2]; an = y - JP['t' + s][2]; K = np.interp(-kn, [-.05, 0, .027, .06], [1, .5, .14, 0]); N = np.interp(-an, [-.06, -.038, 0, .033], [0, .33, .83, 1])
    W[:, J['l' + s]] += leg * K; W[:, J['s' + s]] += leg * (1 - K) * (1 - N); W[:, J['t' + s]] += leg * (1 - K) * N
# the jaw: what lies below the mouth line in front, fading out towards the ear
hd = (b2g(P) - b2g(JP['head'])) / 1.37; jw = hv * (1 - sstep(.0325, .0420, hd[:, 1])) * sstep(-.015, .045, hd[:, 2]); jw = smooth_field(jw, E_, n, 3); W[:, J['jaw']] = W[:, J['head']] * jw * .8; W[:, J['head']] *= 1 - jw * .8
W /= W.sum(1, keepdims=True); k = np.argsort(-W, 1)[:, 3:]; np.put_along_axis(W, k, 0, 1); W /= W.sum(1, keepdims=True)
print('most joints on a point', (W > .01).sum(1).max(), 'left/right', W[:, J['aL']].sum().round(1), W[:, J['aR']].sum().round(1)); d['W'] = W; np.savez(work('figure.npz'), **d)
