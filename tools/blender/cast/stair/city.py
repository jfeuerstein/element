"""What the clothes of the great city have in common, for the named ones (people.py) and for the outfits (outfits.py)."""
from town import *
def closed(*names):
    """A bell of cloth that has no opening in front, and the apron over it. Left as `hang` marks them, the skirt would part in a wide step, and the apron, which lies above everything else (over=70), would be moved by one single thread like the end of a sash: it stood off the skirt, and at a table like a board. So marked, both fall by the same threads, the apron further out."""
    for n in names: PARTS[n]['G'][:, 2] = .045
def beneath(*names):
    """A skirt that something else of cloth lies on. By its own mark it would be held off a bent thigh as far as that is, and the two came through each other in flakes."""
    for n in names: PARTS[n]['G'][:, 0] -= 50
def sleeve_free(name, t0=.105, t1=.150, r=.092):
    """Cloth round the upper arm goes with the arm alone from t1 on. On a body wider than its shoulders the inner side of a sleeve would else hang on the ribs, and tear when the arm is lifted. A band round a sleeve goes with the arm all round."""
    q = PARTS[name]; W, P = q['W'], q['P']; band = name not in ('coat', 'shirt')
    for k in 'LR':
        ax, *_ = armf(k); t = (P - JP['a' + k]) @ ax; rad = np.linalg.norm(P - JP['a' + k] - np.outer(t, ax), axis=1); i = [J[x + k] for x in 'afh']; s = W[:, i].sum(1); mine = P[:, 0] * JP['a' + k][0] > 0; p = mine * 1. if band else sstep(t0, t1, t) * (mine & (rad < r) & (s > .5)); A_ = np.zeros_like(W); A_[:, i] = W[:, i] / np.maximum(s, 1e-6)[:, None]; A_[s < .05] = 0; A_[s < .05, J['a' + k]] = 1; W[:] = W * (1 - p)[:, None] + A_ * p[:, None]
def limbs(fore=True, shod=True):
    """Hands, forearms, trousers and shoes: the same for every outfit, so that the city keeps them once (SHARED in ../body/town_pack.py finds what is equal to the last point). fore=False: long sleeves; shod=False: boots of its own. Trousers are drawn in at the ankle; `limbs_done` keeps of them what is below `low` of the leg: higher up a closed bell covers them.
    Do not give one outfit its own number here: that costs a second pair of trousers. What must be shorter or wider lies over them. Call `limbs_done` at the end, before `finish`."""
    hands('skin', .420, name='hands', kind=1)
    if fore: forearms(.270)
    legs = trousers('trousers', 'pants', 'loose', rows=[(-.12, .062), (.10, .0650), (.30, .0670), (.60, .0640), (.95, .0620), (1.30, .0610), (1.62, .0580), (1.80, .0500), (1.88, .0455)], full=1.0, folds=.8)
    if shod: shoes('boots', 'boot', 'slim', top=1.84, trim='boot:30', band=.010)
    return legs
def limbs_done(low=.42):
    q = PARTS['trousers']; only('trousers', q['P'][np.where(q['F'] >= 0, q['F'], q['F'][:, :1])][:, :, 2].min(1) < ty(low))
PI2 = 2 * PI; F_ = PI / 2
def full(g, w=.015, at=.120, r=.085):
    """Fills the waist: cloth goes from the chest to the hips in one line."""
    return lambda P, s, a: g(P, s, a) + (1 - a) * w * np.exp(-((P[:, 2] - HY - at) / r) ** 2)
def laid(c, d, x, r, spacing=.050, m=6, tw=2, stroke=.17, col='#c9ad7a'):
    """One turn of thick laid rope along a closed line c (d outwards, x across). The net itself runs slanting round the rope, so each stroke between two strands is one clean dark band; painted on a straight net it was a speckle."""
    n = len(c); L = np.linalg.norm(np.roll(c, -1, 0) - c, axis=1).sum(); K = max(12, int(L / spacing)); rows = np.array([q + e for q in range(K) for e in (0, stroke)]); R = len(rows); at = lambda A_, u: A_[int(u) % n] * (1 - u % 1) + A_[(int(u) + 1) % n] * (u % 1)
    P = np.array([(lambda u, a: at(c, u) + (at(d, u) * np.cos(a) + at(x, u) * np.sin(a)) * r)((q + tw * j / m) / K * n, j / m * PI2) for q in rows for j in range(m)]); id_ = lambda i, j: ((i + (2 * tw if j == m else 0)) % R) * m + j % m
    F = np.array([[id_(i, j), id_(i, j + 1), id_(i + 1, j + 1), id_(i + 1, j)] for i in range(R) for j in range(m)]); mid = np.array([at(c, (q + tw * j / m) / K * n) for q in rows for j in range(m)]); a = (np.tile(np.arange(m), R) + .5) / m * PI2; dark = np.repeat(np.arange(R), m) % 2 == 0
    return P, outward(P, F, mid), np.where(dark, PAL[col + ':55'], np.where(np.cos(a) < -.4, PAL[col + ':40'], PAL[col]))
