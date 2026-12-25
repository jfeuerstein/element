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
def coiled(sf, over, side=1, r=.0145, strands=6):
    """Rope laid up in one long coil and worn over one shoulder, down to the other hip. Six turns lie in it as they fell, tight on the shoulder, loose at the hip; one end is wound round all of them there."""
    from folk import sling; s = side; m = (lambda a: a) if s > 0 else (lambda a: PI - a); f = F_
    path = [*T(over, (m(PI - .20), -.075), (m(f + .72), .030), (m(f + .14), .200), (m(f - .38), .360)), B(s * .098, .505, .010), *T(over, (m(3 * f + .52), .370), (m(3 * f + .06), .205), (m(3 * f - .58), .030))]; path = path + [path[0]]
    c = np.array(sling(over, path, 57, out=r * 1.5))[:-1]
    for _ in range(4): c = (np.roll(c, 1, 0) + c * 2 + np.roll(c, -1, 0)) / 4
    mid = c.mean(0); T_ = np.roll(c, -1, 0) - np.roll(c, 1, 0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True); d = c - mid; d -= T_ * (d * T_).sum(1)[:, None]; d /= np.linalg.norm(d, axis=1, keepdims=True); x = np.cross(T_, d); low = 1 - sstep(HY + .05, HY + .42, c[:, 2]); parts = []; n = len(c); tt = np.arange(n) / n * PI2
    for i in range(strands):
        a = i / (strands - 1) * PI2 if i else 0; q = 0 if i == 0 else 1; ph = i * 1.7; w = r * 1.75 * q * (1 + .75 * low); an = a + .5 * np.sin(tt + ph); p = c + d * (np.sin(an) * w * .80 + r * .9 + low * .010 * q * (1 + np.sin(ph)))[:, None] + x * (np.cos(an) * w)[:, None] - np.array([0, 0, 1.]) * (low * .055 * q * (.5 + .5 * np.sin(ph * 2.1)))[:, None]; parts.append(p)
    q = []
    for p in parts: P, F = rope(p, r, n=n, m=6, closed=True); k = len(F) // 6; a, b = np.repeat(np.arange(k), 6), np.tile(np.arange(6), k); q.append((P, F, np.where((a + b) % 6 == 0, PAL['#c9ad7a:45'], PAL['#c9ad7a'])))
    j = int(np.argmin(c[:, 2])); 
    for o in range(-2, 3): e = (j + o) % n; q.append((*rope([c[e] + d[e] * r * .9 + (d[e] * np.sin(z) * .95 + x[e] * np.cos(z) * 1.15) * r * 3.7 - np.array([0, 0, .014]) for z in np.arange(12) / 12 * PI2], r * .70, m=5, closed=True), PAL['#c9ad7a:20']))
    P, F, C = join(*q); hh = P[:, 2] - HY; Wt = W0(len(P)); Wt[:, 1] = sstep(.02, .24, hh); Wt[:, 0] = 1 - Wt[:, 1]; add('coil', P, F, C, Wt, N=calm_normals(P, F, 1, .3), L=np.full(len(P), .85))
def hitched(names, top, hem, a0, out=.034, inn=.012):
    """A skirt that has been pulled up through the sash at one place (a0): there it is short and lies in a heap, on the other side it bags. hem: how low it hangs, by the angle."""
    for n in names:
        P = PARTS[n]['P']; a = np.arctan2(-P[:, 1], P[:, 0]); s_ = np.clip((top - (P[:, 2] - HY)) / (top - hem(a)), 0, 1); d = np.stack([np.cos(a), -np.sin(a), 0 * a], 1); u = np.exp(-((((a - a0 + PI) % PI2) - PI) / .62) ** 2)
        P += d * (out * np.sin(PI * np.minimum(1, s_ ** .85)) ** .85 * (1 + .9 * u) - inn * sstep(.62, 1., s_) * (1 + .8 * u) + .006 * u * np.sin(s_ * 17 + 6 * a))[:, None]; PARTS[n]['N'] = PARTS[n]['U'] = calm_normals(P, PARTS[n]['F'], 2, .5)
def sleeve_cord(sf, col='trim', w=.0062):
    """Sleeves tied back for work: a cord that goes round each shoulder and crosses between the shoulder blades."""
    b = 3 * F_
    for s in (1, -1): m = (lambda a: a) if s > 0 else (lambda a: PI - a); strap(f'cord{"LR"[s < 0]}', [*T(sf, (m(b - .42), .250), (m(b + .02), .318), (m(b + .44), .405)), B(s * .112, .498, -.006), *T(sf, (m(F_ - .60), .390), (m(F_ - .84), .325), (m(.20), .288), (m(-.30), .282), (m(b + .66), .285), (m(b + .20), .300), (m(b - .30), .345))], sf, w, .0050, col, n=60)
def floats(sf, over, n=3, r=.092, t=.058):
    """Cork off a net, cut round and strung on a cord: worn on the back by everybody here who cannot swim yet."""
    back = max(reach(over, 3 * F_, h) for h in (.14, .20, .26, .32)); parts = []; b = np.arange(22) / 22 * PI2
    for i in range(n):
        k = (.94, 1.04, .84)[i]; z = -(back + r * .80); h = .135 + i * (t + .004); prof = [(.05, 0), (.90, 0), (1, .005), (1.02, t * .5), (1, t - .005), (.90, t), (.05, t)]; G = np.array([[B(np.cos(x) * r * k * q * (1 + .03 * np.sin(3 * x + i)), h + y + .004 * np.sin(x + i * 2), z + np.sin(x) * r * k * q) for x in b] for q, y in prof]); P, F = grid(G); parts.append((P, outward(P, F, B(0, h + t / 2, z) + 0 * P), np.where(np.repeat(np.arange(6), 22) % 5 == 0, PAL['#d8bd92'], PAL['#b99566' if i % 2 else '#c7a677'])))
    P, F, C = join(*parts); Wt = W0(len(P)); Wt[:, 1] = .85; Wt[:, 0] = .15; add('float', P, F, C, Wt, N=calm_normals(P, F, 1, .25), L=np.full(len(P), .85))
    for q, m in ((1, lambda a: a), (-1, lambda a: PI - a)): strap(f'floatstrap{"LR"[q < 0]}', [*T(sf, (m(3 * F_ + .10), .150), (m(-.20), .165), (m(.35), .215), (m(.95), .320)), B(q * .100, .497, .020), *T(sf, (m(3 * F_ + .62), .400), (m(3 * F_ + .16), .235))], sf, .0095, .0038, 'sash', n=60)
def roofed(name, slope=.46, top=.455):
    """Oiled paper is stiff: from the shoulder it runs down in a straight line all round, and does not follow the chest."""
    q = PARTS[name]; P = q['P']; d = P * [1, 1, 0]; d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6); P += d * (slope * np.maximum(0, top - (P[:, 2] - HY)) * (1 - .45 * np.abs(d[:, 0]) ** 2))[:, None]; q['N'] = np.where(((q['N'] * d).sum(1) > -.2)[:, None], calm_normals(P, q['F'], 1, .3), q['N'])
def hauler():
    """For whoever pulls: hauliers, rope hands, stonecutters. Felt, cut short so that nothing hangs in the way of the legs, a broad strap to lean into, bare calves. Nobody else wears a coil of rope."""
    _w.ID = 'c_clerk'; sf = shell('coat', easy(.0180, .015, .003, puff=(.16, .006, .07), end=.335, tight=.0060), 60, ball=.052); coat('coat', sf, 'coat', end=.300, hem=.080, S=few(sf, .12), hole=.056, fore=.072, nape=-.004); crossed('coat', sf, .0165)
    for k in 'LR': cuff('cuffA', sf, k, .268, .304, 'ts', gap=.0040, flare=.0060, fold=.0060, lining='trim:35')
    hands('skin', .420, name='hands', kind=1); forearms(.270); dn = lambda t: ty(t) - HY; legs = trousers('trousers', 'pants', 'gather', rows=[(-.12, .066), (.10, .0700), (.30, .0740), (.60, .0760), (.80, .0780), (.95, .0760), (1.04, .0600), (1.10, .0530)], full=1.0, end=1.08, folds=.9); calves(1.04, 1.93); shoes('boots', 'boot', 'slim', top=1.84, trim='boot:30', band=.010)
    bell_of(sf, legs, dn(.34), flare=(.050, .046), fl=.6, length=.25); girdle('belt', sf, 'sash', .056, .128, gap=.0090, bulge=.004, out=True, even=.12, turned=.024, S=WOUND(.056, .128), n=48); snug('belt', sf, .056, .128, .0090)
    over = PS('coat', 'lapelL', 'belt', 'skirtF', 'skirtB'); m = lambda a: PI - a; strap('pull', [*T(over, (m(PI - .25), .080), (m(F_ + .50), .150), (m(F_ + .02), .265), (m(F_ - .42), .375)), B(-.104, .492, .016), *T(over, (m(3 * F_ + .52), .385), (m(3 * F_ + .02), .250), (m(3 * F_ - .52), .130))], over, .0250, .0070, 'trim', n=72)
    with piece(1): coiled(sf, PS('coat', 'lapelL', 'belt', 'skirtF', 'skirtB', 'pull'), 1)
    finish(**{**CALM, **THIN, 'trousers': .30, 'coil': .9, 'pull': .5})
def clerk():
    """For whoever writes: guilds, counting houses, sickrooms. One straight tube from the shoulders to the ankles, wrapped over like every coat here but without a waist, a cord slung low round it; and over the sleeves cuffs of stiff oiled paper, wide as a trumpet, against the ink."""
    from folk import robe as ring
    _w.ID = 'c_clerk'; g0 = easy(.0095, .0050, .003, puff=(.30, .0, .07), end=.60); sf = shell('coat', lambda P, s, a: g0(P, s, a) + (1 - a) * .024 * np.exp(-((P[:, 2] - HY - .125) / .085) ** 2), 60, ball=.046); coat('coat', sf, 'coat', end=.400, hem=.050, S=few(sf, .34, up=False), hole=.054, fore=.071, nape=-.004); crossed('coat', sf, .0150)
    for k in 'LR': cuff('paper', sf, k, .312, .456, 'under', gap=.0050, flare=.0480, fold=.0022, lining='under:20')
    legs = limbs(False); dn = lambda t: ty(t) - HY; ring('skirt', sf, dn(1.76), 'coat', legs=legs, trim='th', flare=(.006, .012), heavy=.002, deep=.006, hip=.0, h0=.056, band=.018, slit=.34, clear=.008, panel=(.36, dn(1.45), 'over', .86), flutes=[(.18, .24, .7, .04), (3.4, .24, .8, .03), (4.2, .22, .8, .09), (5.0, .22, .8, .05), (5.8, .22, .7, .1)])
    girdle('belt', sf, 'sash', .034, .062, gap=.0075, bulge=.004, out=True, even=.12, turned=.016, n=48); limbs_done(); finish(**{**CALM, **THIN, 'skirt': .5, 'paper': .6})
def dyer():
    """For whoever stands at a vat: dyers, papermakers, washers. Everything that could get wet is out of the way: at one hip the skirt has been pulled up through the sash, where it lies in a heap and hangs over; a cord that crosses on the back holds the sleeves up."""
    _w.ID = 'c_clerk'; sf = shell('coat', easy(.0110, .010, .003, puff=(.150, .0170, .055), end=.290, tight=.0020), 60, ball=.052); coat('coat', sf, 'coat', end=.284, hem=.080, S=few(sf, .12), hole=.054, fore=.071, nape=-.004); crossed('coat', sf, .0150)
    for k in 'LR': cuff('tie', sf, k, .262, .288, 'ts', gap=.0045, flare=.0020, fold=.0050, lining='trim:35')
    sleeve_cord(PS('coat', 'lapelL')); legs = limbs(); dn = lambda t: ty(t) - HY; a0 = 2.35; hem = lambda a: dn(.96) + (dn(.40) - dn(.96)) * np.exp(-((((a - a0 + PI) % PI2) - PI) / .80) ** 2); kw = dict(legs=legs, flare=(.050, .050), h0=.078, band=.012, hung=True, length=.40, dens=DENS); f = [(.30, .27, .016, .05), (.98, .24, .014, .10), (1.70, .20, .020, .02), (2.15, .16, .024, .0), (2.60, .16, .024, .0), (3.0, .20, .016, .02)]
    hang('skirtF', sf, -.12, PI + .12, lambda u: hem(-.12 + (PI + .24) * u), 'coat', 'th', flutes=f, sides=(True, True), lay=.003, **kw); hang('skirtB', sf, PI - .10, PI2 + .10, lambda u: hem(PI - .10 + (PI + .20) * u) - .006, 'coat', 'th', flutes=[(PI + a, w, g * .8, s) for a, w, g, s in f[:3] + [(2.45, .26, .015, .09), (3.0, .22, .012, .04)]], front=False, sides=(False, False), lay=-.005, **kw); closed('skirtF'); hitched(('skirtF', 'skirtB'), .070, hem, a0)
    girdle('belt', sf, 'sash', .064, .128, gap=.0090, bulge=.004, out=True, even=.12, turned=.024, S=WOUND(.064, .128), n=48); snug('belt', sf, .064, .128, .0090)
    p = T(PS('belt', 'skirtF'), (a0, .100))[0]; d = B2(np.cos(a0), 0, np.sin(a0)); parts = [(*blob(p + d * .010 + np.array([0, 0, .012]), (.034, .024, .020), 14, 8), PAL['coat:12']), (*blob(p + d * .014 + B2(.020, -.004, .004), (.022, .030, .018), 12, 8, rot=.4), PAL['coat'])]; P, F, C = join(*parts); Wt = W0(len(P)); Wt[:, 0] = .6; Wt[:, 1] = .4; add('heap', P, F, C, Wt, N=calm_normals(P, F, 1, .4), L=np.full(len(P), .85)); tails('corner', p + d * .012, 'coat', [(-.016, -.095, .0260, .0440, 1, .034, .010)], out=PS('skirtF'), on=.42)
    limbs_done(); finish(**{**CALM, **THIN, 'cordL': .5, 'cordR': .5, 'corner': .6})
def keeper():
    """For whoever stands in the spray: lock keepers, bargemen, bell-ringers. A roof of oiled paper on the shoulders, folded like an umbrella; under it one long narrow cloth in front and one behind, and boots to over the knee."""
    from folk import mantle
    _w.ID = 'c_clerk'; sf = shell('coat', easy(.0115, .010, .003, puff=(.215, .004, .060), end=.330, tight=.0040), 60, ball=.052); coat('coat', sf, 'coat', end=.300, hem=.080, S=few(sf, .12), hole=.054, fore=.071, nape=-.004); crossed('coat', sf, .0140)
    for k in 'LR': cuff('cuffA', sf, k, .262, .304, 'ts', gap=.0060, flare=.0040, fold=.0070, lining='trim:35')
    legs = limbs(shod=False); dn = lambda t: ty(t) - HY; shoes('boots', 'boot', 'heavy', top=.86, trim='boot+16', band=.020, wide=1.12, shaft=[(.80, .0900, .0930), (.95, .0860, .0900), (1.15, .0740, .0800), (1.5, .0680, .0760), (1.8, .0600, .0660), (2.0, .0460, .0540), (2.11, .040, .048)])
    bell_of(sf, legs, dn(.52), flare=(.055, .050), fl=.7, length=.25); girdle('belt', sf, 'sash', .064, .118, gap=.0090, bulge=.004, out=True, even=.12, turned=.020, S=WOUND(.064, .118), n=48); snug('belt', sf, .064, .118, .0090)
    kw = dict(legs=legs, flare=(.05, .075), h0=.092, band=.014, hung=True, length=.40, dens=DENS, over=70, lay=.013); hang('tabF', sf, F_ - .55, F_ + .55, lambda u: dn(1.02), 'over', 'th', flutes=[(F_ - .2, .2, .008, .05), (F_ + .25, .2, .008, .08)], sides=(True, True), **kw); hang('tabB', sf, 3 * F_ - .60, 3 * F_ + .60, lambda u: dn(1.10), 'over', 'th', flutes=[(3 * F_ - .25, .2, .010, .05), (3 * F_ + .22, .2, .010, .08)], front=False, sides=(True, True), **kw)
    mantle('cape', PS('coat', 'lapelL'), 'over', 'trim', length=.330, r0=.082, gap=.020, flare=.0, front=(.14, .24), flutes=[(F_ + .40 + i * (PI2 - .80) / 15, .150) for i in range(16)], deep=.0100, band=.010, rise=.008, n=66); roofed('cape'); closed('tabF'); PARTS['tabB']['G'][:, 2] = -.04; limbs_done(); finish(**{**CALM, **THIN, 'cape': .6, 'boots': .30})
def child_():
    """For children, whatever their parents do: somebody grown wore this jacket out first. The sleeves are rolled twice and still too long, it comes to the knees, and a cord holds it together. On the back, corks. Cut on the grown figure like the rest and only fitted to a child in the game."""
    _w.ID = 'c_clerk'; sf = shell('coat', easy(.0330, .024, .006, puff=(.30, .012, .10), end=.60), 60, ball=.078); coat('coat', sf, 'coat', end=.398, hem=.080, S=few(sf, .34), hole=.062, fore=.076, nape=-.002); crossed('coat', sf, .0180)
    for k in 'LR': cuff('rollA', sf, k, .318, .368, 'ts', gap=.0090, flare=.0030, fold=.0160, lining='trim:35'); cuff('rollB', sf, k, .360, .412, 'trim+14', gap=.0070, flare=.0060, fold=.0160, lining='trim:35')
    legs = limbs(False); dn = lambda t: ty(t) - HY; bell_of(sf, legs, dn(1.16), flare=(.120, .105), fl=1.2, h0=.050); girdle('belt', sf, 'sash', .036, .062, gap=.0060, bulge=.005, out=True, even=.12, turned=.012, n=48); limbs_done()
    floats(sf, PS('coat', 'lapelL')); finish(**{**CALM, **THIN, 'float': .9})
_t.HIDES.pop('apron')      # done by hand above
NEED = ('coat', 'trousers', 'skirtF', 'skirtB', 'boots', 'belt', 'hands'); row = lambda f, *n, fr=.23, foot=1.9, need=NEED: dict(wear=f, armfree=fr, footfree=foot, need=(*need, *n), dim=_t._dim(), body=MAN)
CAST = {'s_mill': row(mill, 'lapelL'), 's_rope': row(hauler, 'lapelL', 'arms', foot=1.0), 's_desk': row(clerk, 'skirt', 'lapelL', 'paperL', 'paperR', need=('coat', 'trousers', 'boots', 'belt', 'hands')), 's_vat': row(dyer, 'lapelL', 'arms'), 's_oil': row(keeper, 'lapelL', 'arms', 'cape'), 's_small': row(child_, 'lapelL', fr=.20)}
