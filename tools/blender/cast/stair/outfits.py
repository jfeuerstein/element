"""The outfits of the great city, for people without a name and for some with one. Terms and helpers as in ../body/town.py: a loose piece is made inside `with piece(k)`; what is always there must look finished alone.
Each is cut once, on a grown figure that is neither narrow nor wide, and fitted to men and women alike in the game (src/models/dress.ts)."""
from town import *
import town as _t; from town import _w, _dim
from city import one_panel
PI2 = 2 * PI; F_ = PI / 2
DENS = .66; THIN = dict(coat=.17, skirt=.99, apron=.99, trousers=.26, hands=.50, arms=.50, boots=.36, cuffA=.60, tie=.36, marks=.34, belt=.42, lapelL=.40, knot=.36, ends=.40, bag=.5, bagstrap=.4, cloth2=.4, throat=.4)
def shoulder_cloth(name, sf, on, col, trim, s=1, low=.150, back=.215, w=.044):
    """A long folded cloth thrown over one shoulder: down the chest in front, a little shorter behind. Dropped onto the clothes, so it follows every fold of them."""
    m = (lambda a: a) if s > 0 else (lambda a: PI - a); path = [*T(sf, (m(F_ - .50), low), (m(F_ - .52), .240), (m(F_ - .56), .330), (m(F_ - .62), .400)), B(s * .110, .478, .034), B(s * .114, .488, -.020), *T(sf, (m(3 * F_ + .62), .420), (m(3 * F_ + .50), .330), (m(3 * F_ + .44), back))]
    from folk import shawl; shawl(name, on, path, [(0, w), (.35, w * .96), (.52, w * .80), (.70, w * .96), (1, w)], col, trim, n=46, m=9, folds=2, pleat=.0024, off=.0095, thick=.0060, even=3, ends=(True, True))
def mill():
    """For bakers and potters, whoever has flour or clay up to the elbow. A coat wrapped over in front, cut without a waist: from the sash it opens like a bell. Its own sleeves end at the upper arm; the wide white ones of the shirt are pushed up and tied over the elbow. Trousers drawn in at the ankle, cloth shoes."""
    _w.ID = 'c_clerk'; sf = shell('coat', easy(.0125, .013, .003, puff=(.215, .0085, .060), end=.330, tight=.0020), 60, ball=.052); coat('coat', sf, 'coat', end=.300, hem=.080, S=few(sf, .12), hole=.054, fore=.071, nape=-.004); crossed('coat', sf, .0155)
    q = PARTS['coat']; f = q['F']; v = np.where(f >= 0, f, f[:, :1]); q['C'] = np.where((q['C'] == PAL['coat']) & (along(q['P'][v].mean(1)) > .150) & (armw(q['W'])[v].mean(1) > .5), PAL['under'], q['C'])
    for k in 'LR':                                                        # under the cuff the shirt is drawn in, or it shows through
        ax, *_ = armf(k); P = q['P']; t = (P - JP['a' + k]) @ ax; rad = P - JP['a' + k] - np.outer(t, ax); w = (armw(q['W']) > .5) & (P[:, 0] * JP['a' + k][0] > 0); P -= rad * (.16 * sstep(.126, .140, t) * sstep(.196, .178, t) * w)[:, None]
    for k in 'LR': cuff('cuffA', sf, k, .132, .176, 'ts', gap=.0110, flare=.0110, fold=.0055, lining='trim:35'); cuff('tie', sf, k, .284, .303, 'sash', gap=.0035, flare=.0010, fold=.0030, lining='sash:40')
    hands('skin', .420, name='hands', kind=1); forearms(.270); legs = trousers('trousers', 'pants', 'loose', rows=[(-.12, .062), (.10, .0650), (.30, .0670), (.60, .0640), (.95, .0620), (1.30, .0610), (1.62, .0580), (1.80, .0500), (1.88, .0455)], full=1.0, folds=.8); shoes('boots', 'boot', 'slim', top=1.84, trim='boot:30', band=.010); dn = lambda t: ty(t) - HY
    hem = dn(1.02); fl = [(.30, .27, .016, .05), (.98, .24, .014, .10), (1.70, .25, .016, .06), (2.45, .26, .015, .09), (3.0, .22, .012, .04)]; kw = dict(legs=legs, flare=(.112, .104), h0=.078, band=.022, hung=True, length=.40, dens=DENS)
    hang('skirtF', sf, -.12, PI + .12, lambda u: hem, 'coat', 'th', flutes=fl, sides=(True, True), lay=.003, **kw); hang('skirtB', sf, PI - .10, PI2 + .10, lambda u: hem - .006, 'coat', 'th', flutes=[(PI + a, w, g, s) for a, w, g, s in fl], front=False, sides=(False, False), lay=-.005, **{**kw, 'flare': (.112, .116)})
    girdle('belt', sf, 'sash', .064, .128, gap=.0090, bulge=.004, out=True, even=.12, turned=.024, S=WOUND(.064, .128), n=48); snug('belt', sf, .064, .128, .0090)
    with piece(1):
        hang('apron', sf, F_ - 1.12, F_ + 1.12, lambda u: dn(.84) + .035 * abs(2 * u - 1) ** 5, 'over', 'over:30', flutes=fl[1:4], sides=(True, True), lay=.0135, over=70, **{**kw, 'band': .010, 'h0': .092}); one_panel('apron'); p = knot('knot', PS('belt'), 'sash', -.052, .098, ears=1); tails('ends', p, 'sash', [(-.044, -.085, .0110, .0185, 1, .024, 0), (-.076, -.135, .0110, .0185, -1, .028, .004)], out=PS('apron', 'skirtF'), on=.5)
    relabel('skirtF', -1, lambda c: (np.abs((np.arctan2(-c[:, 1], c[:, 0]) - F_ + PI) % PI2 - PI) < 1.02) & (c[:, 2] - HY > dn(.84) + .050))      # what an apron covers is left out while it is worn: both hang by the same threads
    with piece(2): shoulder_cloth('cloth2', sf, PS('coat', 'lapelL'), 'under:8', 'trim+20')
    with piece(3): carried(sf, -1, ('skirtF', 'skirtB'), col='wrap')
    only('trousers', PARTS['trousers']['P'][np.where(PARTS['trousers']['F'] >= 0, PARTS['trousers']['F'], PARTS['trousers']['F'][:, :1])][:, :, 2].min(1) < ty(.42))      # higher up the closed bell covers them, whatever the legs do
    finish(**{**CALM, **THIN})
_t.HIDES.pop('apron')      # done by hand above
CAST = {'s_mill': dict(wear=mill, armfree=.23, need=('coat', 'trousers', 'skirtF', 'skirtB', 'boots', 'belt', 'lapelL', 'hands'), dim=_t._dim(), body=MAN)}
