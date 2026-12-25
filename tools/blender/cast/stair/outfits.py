"""The outfits of the great city, for people without a name and for some with one. Terms and helpers as in ../body/town.py: a loose piece is made inside `with piece(k)`; what is always there must look finished alone.
Each is cut once, on a grown figure that is neither narrow nor wide, and fitted to men and women alike in the game (src/models/dress.ts)."""
from town import *
import town as _t; from town import _w, _dim
from city import *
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
    legs = limbs(); dn = lambda t: ty(t) - HY
    hem = dn(1.02); fl = [(.30, .27, .016, .05), (.98, .24, .014, .10), (1.70, .25, .016, .06), (2.45, .26, .015, .09), (3.0, .22, .012, .04)]; kw = dict(legs=legs, flare=(.112, .104), h0=.078, band=.022, hung=True, length=.40, dens=DENS)
    hang('skirtF', sf, -.12, PI + .12, lambda u: hem, 'coat', 'th', flutes=fl, sides=(True, True), lay=.003, **kw); hang('skirtB', sf, PI - .10, PI2 + .10, lambda u: hem - .006, 'coat', 'th', flutes=[(PI + a, w, g, s) for a, w, g, s in fl], front=False, sides=(False, False), lay=-.005, **{**kw, 'flare': (.112, .116)}); closed('skirtF')
    girdle('belt', sf, 'sash', .064, .128, gap=.0090, bulge=.004, out=True, even=.12, turned=.024, S=WOUND(.064, .128), n=48); snug('belt', sf, .064, .128, .0090)
    with piece(1):
        hang('apron', sf, F_ - 1.12, F_ + 1.12, lambda u: dn(.84) + .035 * abs(2 * u - 1) ** 5, 'over', 'over:30', flutes=fl[1:4], sides=(True, True), lay=.0135, over=70, **{**kw, 'band': .010, 'h0': .092}); closed('apron'); p = knot('knot', PS('belt'), 'sash', -.052, .098, ears=1); tails('ends', p, 'sash', [(-.044, -.085, .0110, .0185, 1, .024, 0), (-.076, -.135, .0110, .0185, -1, .028, .004)], out=PS('apron', 'skirtF'), on=.5)
    relabel('skirtF', -1, lambda c: (np.abs((np.arctan2(-c[:, 1], c[:, 0]) - F_ + PI) % PI2 - PI) < 1.02) & (c[:, 2] - HY > dn(.84) + .050))      # what an apron covers is left out while it is worn: both hang by the same threads
    with piece(2): shoulder_cloth('cloth2', sf, PS('coat', 'lapelL'), 'under:8', 'trim+20')
    with piece(3): carried(sf, -1, ('skirtF', 'skirtB'), col='wrap')
    limbs_done()      # higher up the closed bell covers them, whatever the legs do
    finish(**{**CALM, **THIN})
def bell_of(sf, legs, hem, col='coat', trim='th', flare=(.112, .104), fl=1., h0=.078, band=.022, back=.0, **k):
    """The closed skirt of a coat, front and back, hung by the same threads."""
    f = [(.30, .27, .016 * fl, .05), (.98, .24, .014 * fl, .10), (1.70, .25, .016 * fl, .06), (2.45, .26, .015 * fl, .09), (3.0, .22, .012 * fl, .04)]; kw = dict(legs=legs, flare=flare, h0=h0, band=band, hung=True, length=k.pop('length', .40), dens=DENS, **k)
    hang('skirtF', sf, -.12, PI + .12, lambda u: hem, col, trim, flutes=f, sides=(True, True), lay=.003, **kw); hang('skirtB', sf, PI - .10, PI2 + .10, lambda u: hem - .006 - back * np.sin(u * PI), col, trim, flutes=[(PI + a, w, g, s) for a, w, g, s in f], front=False, sides=(False, False), lay=-.005, **kw); closed('skirtF')
def coiled(sf, over, side=1, r=.0125, strands=7, h=(-.075, .505)):
    """Rope laid up in one long coil and worn over one shoulder, down to the other hip. Seven turns lie in it as they fell, tight on the shoulder, loose at the hip; one end is wound round all of them there."""
    from folk import sling; s = side; m = (lambda a: a) if s > 0 else (lambda a: PI - a); f = F_
    path = [*T(over, (m(PI - .30), .035), (m(f + .62), .120), (m(f + .10), .235), (m(f - .38), .360)), B(s * .098, h[1], .010), *T(over, (m(3 * f + .52), .370), (m(3 * f + .02), .235), (m(3 * f - .52), .110))]; path = path + [path[0]]
    c = np.array(sling(over, path, 105, out=r * 1.6))[:-1]
    for _ in range(8): c = (np.roll(c, 1, 0) + c * 2 + np.roll(c, -1, 0)) / 4
    mid = c.mean(0); T_ = np.roll(c, -1, 0) - np.roll(c, 1, 0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True); d = c - mid; d -= T_ * (d * T_).sum(1)[:, None]; d /= np.linalg.norm(d, axis=1, keepdims=True); x = np.cross(T_, d); low = 1 - sstep(HY + .05, HY + .42, c[:, 2]); parts = []; n = len(c); tt = np.arange(n) / n * PI2
    for i in range(strands):
        a = i / (strands - 1) * PI2 if i else 0; q = 0 if i == 0 else 1; ph = i * 1.7; w = r * 1.95 * q * (1 + .55 * low); an = a + .5 * np.sin(tt + ph); p = c + d * (np.sin(an) * w * .80 + r * .9 + low * .010 * q * (1 + np.sin(ph)))[:, None] + x * (np.cos(an) * w)[:, None] - np.array([0, 0, 1.]) * (low * .030 * q * (.5 + .5 * np.sin(ph * 2.1)))[:, None]; parts.append(p)
    q = []
    for p in parts: P, F = rope(p, r, n=n, m=7, closed=True); k = len(F) // 7; a, b = np.repeat(np.arange(k), 7), np.tile(np.arange(7), k); q.append((P, F, np.where((a + b) % 7 == 0, PAL['#c9ad7a:45'], PAL['#c9ad7a'])))
    j = int(np.argmin(c[:, 2])); 
    for o in range(-2, 3): e = (j + o * 2) % n; q.append((*rope([c[e] + d[e] * r * .9 + (d[e] * np.sin(z) * .95 + x[e] * np.cos(z) * 1.15) * r * 3.7 - np.array([0, 0, .014]) for z in np.arange(14) / 14 * PI2], r * .72, m=5, closed=True), PAL['#c9ad7a:20']))
    P, F, C = join(*q); hh = P[:, 2] - HY; Wt = W0(len(P)); Wt[:, 1] = sstep(.02, .24, hh); Wt[:, 0] = 1 - Wt[:, 1]; add('coil', P, F, C, Wt, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .85))
def balloon(names, top, hem, out=.055, inn=.030, turn=.35):
    """A skirt whose hem has been tucked up under the sash: it stands out as a roll and goes in again below, fuller on one side."""
    for n in names:
        P = PARTS[n]['P']; a = np.arctan2(-P[:, 1], P[:, 0]); s = np.clip((top - (P[:, 2] - HY)) / (top - hem), 0, 1); d = np.stack([np.cos(a), -np.sin(a), 0 * a], 1); P += d * (out * np.sin(PI * np.minimum(1, s ** .85)) ** .85 * (1 + .22 * np.cos(a - turn)) - inn * sstep(.62, 1., s))[:, None]; PARTS[n]['N'] = PARTS[n]['U'] = calm_normals(P, PARTS[n]['F'], 2, .5)
def floats(sf, over, n=4, r=.052, t=.031):
    """Cork off a net, cut round and strung on a cord: worn on the back by everybody here who cannot swim yet."""
    back = max(.5 - (over.ray(B(0, h, -.5), B2(0, 0, 1), .6) or .5) for h in (.12, .17, .22, .27)); parts = []; b = np.arange(22) / 22 * PI2
    for i in range(n):
        k = (.86, 1.06, 1., .84, .7)[i]; z = -(back + r * .80); h = .105 + i * (t + .004); prof = [(.05, 0), (.90, 0), (1, .005), (1.02, t * .5), (1, t - .005), (.90, t), (.05, t)]; G = np.array([[B(np.cos(x) * r * k * q * (1 + .03 * np.sin(3 * x + i)), h + y + .004 * np.sin(x + i * 2), z + np.sin(x) * r * k * q) for x in b] for q, y in prof]); P, F = grid(G); parts.append((P, outward(P, F, B(0, h + t / 2, z) + 0 * P), PAL['#b98a56' if i % 2 else '#a87a4a']))
    P, F, C = join(*parts); Wt = W0(len(P)); Wt[:, 1] = .85; Wt[:, 0] = .15; add('float', P, F, C, Wt, N=calm_normals(P, F, 1, .25), L=np.full(len(P), .85))
    for q, m in ((1, lambda a: a), (-1, lambda a: PI - a)): strap(f'floatstrap{"LR"[q < 0]}', [*T(sf, (m(3 * F_ + .10), .150), (m(-.20), .165), (m(.35), .215), (m(.95), .320)), B(q * .100, .497, .020), *T(sf, (m(3 * F_ + .62), .400), (m(3 * F_ + .16), .235))], sf, .0095, .0038, 'sash', n=60)
def hauler():
    """For whoever pulls: hauliers, rope hands, stonecutters. Felt, cut short so that nothing hangs in the way of the legs, a broad strap to lean into, bare calves. Nobody else wears a coil of rope."""
    _w.ID = 'c_clerk'; sf = shell('coat', easy(.0180, .015, .003, puff=(.16, .006, .07), end=.335, tight=.0060), 60, ball=.052); coat('coat', sf, 'coat', end=.300, hem=.080, S=few(sf, .12), hole=.056, fore=.072, nape=-.004); crossed('coat', sf, .0165)
    for k in 'LR': cuff('cuffA', sf, k, .268, .304, 'ts', gap=.0040, flare=.0060, fold=.0060, lining='trim:35')
    hands('skin', .420, name='hands', kind=1); forearms(.270); dn = lambda t: ty(t) - HY; legs = trousers('trousers', 'pants', 'gather', rows=[(-.12, .066), (.10, .0700), (.30, .0740), (.60, .0760), (.80, .0780), (.95, .0760), (1.04, .0600), (1.10, .0530)], full=1.0, end=1.08, folds=.9); calves(1.04, 1.93); shoes('boots', 'boot', 'slim', top=1.84, trim='boot:30', band=.010)
    bell_of(sf, legs, dn(.34), flare=(.050, .046), fl=.6, length=.25); girdle('belt', sf, 'sash', .056, .128, gap=.0090, bulge=.004, out=True, even=.12, turned=.024, S=WOUND(.056, .128), n=48); snug('belt', sf, .056, .128, .0090)
    over = PS('coat', 'lapelL', 'belt', 'skirtF', 'skirtB'); m = lambda a: PI - a; strap('pull', [*T(over, (m(PI - .25), .080), (m(F_ + .50), .150), (m(F_ + .02), .265), (m(F_ - .42), .375)), B(-.104, .492, .016), *T(over, (m(3 * F_ + .52), .385), (m(3 * F_ + .02), .250), (m(3 * F_ - .52), .130))], over, .0250, .0070, 'trim', n=72)
    with piece(1): coiled(sf, PS('coat', 'lapelL', 'belt', 'skirtF', 'skirtB', 'pull'), 1)
    finish(**{**CALM, **THIN, 'trousers': .30, 'coil': .8, 'pull': .5})
def clerk():
    """For whoever writes: guilds, counting houses, sickrooms. One narrow line from a high collar to the ankles, open at the sides to walk in; over the sleeves cuffs of stiff oiled paper, wide as a trumpet, against the ink."""
    from folk import robe as ring
    _w.ID = 'c_clerk'; sf = shell('coat', easy(.0095, .0045, .003, puff=(.30, .0, .07), end=.60), 60, ball=.044); coat('coat', sf, 'coat', end=.400, hem=.060, S=few(sf, .34), hole=.054, fore=.071, nape=-.004); stand('collar', 'coat', 'tn', h0=.462, h1=.556); closing(sf, 'trim', toggles=0)
    for k in 'LR': cuff('paper', sf, k, .322, .452, 'under', gap=.0065, flare=.0300, fold=.0022, lining='under:20')
    legs = limbs(False); dn = lambda t: ty(t) - HY; ring('skirt', sf, dn(1.74), 'coat', legs=legs, trim='th', flare=(.012, .020), heavy=.006, deep=.007, hip=.002, h0=.066, band=.018, slit=.46, clear=.008, flutes=[(.18, .24, .7, .04), (.95, .22, .6, .10), (1.75, .20, .6, .08), (2.55, .22, .7, .06), (3.4, .24, .8, .03), (4.2, .22, .8, .09), (5.0, .22, .8, .05), (5.8, .22, .7, .1)])
    girdle('belt', sf, 'sash', .062, .092, gap=.0070, bulge=.003, out=True, even=.12, turned=.016, n=48); limbs_done(); finish(**{**CALM, **THIN, 'skirt': .5, 'collar': .5, 'paper': .6})
def dyer():
    """For whoever stands at a vat: dyers, papermakers, washers. Everything that could get wet is tied up: the skirt is tucked up under the sash and stands round the hips like a cushion, the sleeves are drawn up by a cord that crosses on the back."""
    _w.ID = 'c_clerk'; sf = shell('coat', easy(.0110, .008, .003, puff=(.176, .0300, .055), end=.290, tight=.0020), 60, ball=.052); coat('coat', sf, 'coat', end=.284, hem=.080, S=few(sf, .12), hole=.054, fore=.071, nape=-.004); crossed('coat', sf, .0150)
    for k in 'LR': cuff('tie', sf, k, .262, .286, 'sash', gap=.0035, flare=.0010, fold=.0030, lining='sash:40')
    legs = limbs(); dn = lambda t: ty(t) - HY; hem = dn(.62); bell_of(sf, legs, hem, trim=None, flare=(.060, .060), fl=1.3, band=.014); balloon(('skirtF', 'skirtB'), .070, hem)
    girdle('belt', sf, 'sash', .064, .128, gap=.0090, bulge=.004, out=True, even=.12, turned=.024, S=WOUND(.064, .128), n=48); snug('belt', sf, .064, .128, .0090); limbs_done(); finish(**{**CALM, **THIN})
def keeper():
    """For whoever stands in the spray: lock keepers, bargemen, bell-ringers. A roof of oiled paper on the shoulders, folded like an umbrella; under it one long narrow cloth in front and one behind, and boots to over the knee."""
    from folk import mantle
    _w.ID = 'c_clerk'; sf = shell('coat', easy(.0115, .010, .003, puff=(.215, .004, .060), end=.330, tight=.0040), 60, ball=.052); coat('coat', sf, 'coat', end=.300, hem=.080, S=few(sf, .12), hole=.054, fore=.071, nape=-.004); crossed('coat', sf, .0140)
    for k in 'LR': cuff('cuffA', sf, k, .262, .304, 'ts', gap=.0060, flare=.0040, fold=.0070, lining='trim:35')
    legs = limbs(shod=False); dn = lambda t: ty(t) - HY; shoes('boots', 'boot', 'heavy', top=.86, trim='boot+16', band=.020, wide=1.12, shaft=[(.80, .0900, .0930), (.95, .0860, .0900), (1.15, .0740, .0800), (1.5, .0680, .0760), (1.8, .0600, .0660), (2.0, .0460, .0540), (2.11, .040, .048)])
    bell_of(sf, legs, dn(.52), flare=(.055, .050), fl=.7, length=.25); girdle('belt', sf, 'sash', .064, .118, gap=.0090, bulge=.004, out=True, even=.12, turned=.020, S=WOUND(.064, .118), n=48); snug('belt', sf, .064, .118, .0090)
    kw = dict(legs=legs, flare=(.05, .075), h0=.092, band=.014, hung=True, length=.40, dens=DENS, over=70, lay=.013); hang('tabF', sf, F_ - .55, F_ + .55, lambda u: dn(1.02), 'over', 'th', flutes=[(F_ - .2, .2, .008, .05), (F_ + .25, .2, .008, .08)], sides=(True, True), **kw); hang('tabB', sf, 3 * F_ - .60, 3 * F_ + .60, lambda u: dn(1.10), 'over', 'th', flutes=[(3 * F_ - .25, .2, .010, .05), (3 * F_ + .22, .2, .010, .08)], front=False, sides=(True, True), **kw)
    mantle('cape', PS('coat', 'lapelL'), 'over', 'trim', length=.262, r0=.082, gap=.017, flare=.082, front=(.16, .26), flutes=[(F_ + .40 + i * (PI2 - .80) / 15, .150) for i in range(16)], deep=.0085, band=.010, rise=.008); closed('tabF'); PARTS['tabB']['G'][:, 2] = -.04; limbs_done(); finish(**{**CALM, **THIN, 'cape': .8, 'boots': .45})
def child_():
    """For children, whatever their parents do: somebody grown wore this jacket out first. The sleeves are rolled twice and still too long, it comes to the knees, and a cord holds it together. On the back, corks. Cut on the grown figure like the rest and only fitted to a child in the game."""
    _w.ID = 'c_clerk'; sf = shell('coat', easy(.0210, .020, .006, puff=(.30, .010, .10), end=.60), 60, ball=.066); coat('coat', sf, 'coat', end=.392, hem=.080, S=few(sf, .34), hole=.062, fore=.076, nape=-.002); crossed('coat', sf, .0180)
    for k in 'LR': cuff('rollA', sf, k, .322, .366, 'ts', gap=.0070, flare=.0030, fold=.0120, lining='trim:35'); cuff('rollB', sf, k, .358, .402, 'trim+14', gap=.0050, flare=.0050, fold=.0120, lining='trim:35')
    legs = limbs(False); dn = lambda t: ty(t) - HY; bell_of(sf, legs, dn(.92), flare=(.125, .110), fl=1.2, h0=.050); girdle('belt', sf, 'sash', .036, .062, gap=.0060, bulge=.005, out=True, even=.12, turned=.012, n=48); limbs_done()
    floats(sf, PS('coat', 'lapelL')); finish(**{**CALM, **THIN, 'float': .9})
_t.HIDES.pop('apron')      # done by hand above
NEED = ('coat', 'trousers', 'skirtF', 'skirtB', 'boots', 'belt', 'hands'); row = lambda f, *n, fr=.23, foot=1.9, need=NEED: dict(wear=f, armfree=fr, footfree=foot, need=(*need, *n), dim=_t._dim(), body=MAN)
CAST = {'s_mill': row(mill, 'lapelL'), 's_rope': row(hauler, 'lapelL', 'arms', foot=1.0), 's_desk': row(clerk, 'skirt', 'collar', need=('coat', 'trousers', 'boots', 'belt', 'hands')), 's_vat': row(dyer, 'lapelL', 'arms'), 's_oil': row(keeper, 'lapelL', 'arms', 'cape'), 's_small': row(child_, 'lapelL', fr=.20)}
