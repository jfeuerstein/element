"""Cloth wound round a limb."""
from cloth import *
def wound(o, ax, up, s0, s1, turns, n, base, lift=.0046, rows=8, taper=0.):
    """A strip wound round a limb: every turn is a shallow cone, thickest at its lower edge; the step between two turns is a line of ink."""
    m = turns * rows; ss = []; hh = []; cc = []
    for k in range(turns):
        for q in range(rows): t = q / (rows - 1); ss.append(k + t * .985); hh.append(np.interp(t, [0, .10, .5, 1], [.55, 1.0, .72, .28])); cc.append(PAL['wrap'])
    ss.append(turns); hh.append(.6); ss = np.array(ss) / turns; hh = np.array(hh); L = s1 - s0; pitch = L / turns; G = np.zeros((len(ss), n, 3)); ax = np.array(ax, float) / np.linalg.norm(ax); u = np.cross(ax, up); u /= np.linalg.norm(u); w = np.cross(u, ax)
    for j in range(n):
        a = j / n * 2 * np.pi; d = u * np.cos(a) + w * np.sin(a)
        for i, s in enumerate(ss): t = s0 + s * L + np.sin(a + 1.1) * pitch * .30; c = np.array(o) + ax * t; r = base.ray(c, d, .2) or .03; G[i, j] = c + d * (r + .0016 + hh[i] * lift)
    P, F = grid(G); rowsF = np.repeat(np.arange(len(ss) - 1), n); C = np.array([PAL['sole'] if (i + 1) % rows == 0 and i < len(ss) - 2 else PAL['wrap'] for i in rowsF]); return P, F, C
