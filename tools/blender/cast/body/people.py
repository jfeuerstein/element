"""Who wears what. body: t 0 man to 1 woman; arm, fore, thigh, calf how thick beside the sculpt; trunk rows (height above the hip joint, width, depth ahead, depth behind); armline how thick along the arm (metres from the shoulder). wear: the garments, from the skin out."""
from sewn import *
from made import *
def garrison(legs, trap=.012, belly=.016, n=14, wide=1., cape_=None, top=.352):
    """The coat, padded jack, shoulder pieces, belt and hip plates of the garrison."""
    sf = shell('coat', G_, 60, trap=trap, ball=.049); coat('coat', sf, 'coat', end=top, hem=.118, S=pulls(sf, .35, 0, 0)); stand('collar', 'coat', 'trim', r=(.068, .064), h0=.480, foot=.022); post()
    SHELL['legs'] = LEGS[legs](); jk = jack('jack', sf, 'armor', 'trim', n=n, belly=belly, neck=.418); under('coat', 'jack'); settle('coat', 'jack')
    if cape_: cape('cape', jk, 'cape')
    for k in 'LR': gauntlet('glove', k, .318, .492, 'glove', flare=.012)
    hands('glove', .478, .0012)
    for k in 'LR': pauldron('plate', sf, k, 'steel', 'trim', t0=-.062, t1=.100, half=1.85, lift=(-.007, .026, .037, .046), thick=.008, lines=(.022,), rim=True)      # the same on both shoulders, as the rest of the garrison wears them: one of cloth and one of steel looks like a fault of the light
    b = girdle('belt', jk, 'sash', .064, .120, gap=.010, bulge=.003, line=True, out=True); clasp('clasp', b, 'trim', 'sash:35', .094); lg = SHELL['legs']; hem = -.295; fl = [(.42, .28, .010, .05), (1.02, .22, .009, .1)]; kw = dict(legs=lg, flare=(.034, .040), h0=.036, band=.014, hung=True, slit=True, over=0)
    # one straight skirt to the middle of the thigh, slit at the sides and in front, where the left side laps over the right: whatever the legs do its hem runs straight across
    hang('skirtL', jk, -.06, PI / 2 + .16, lambda u: hem, 'coat', 'coat:42', flutes=fl, sides=(True, 'line'), length=.35, lay=.004, **kw); hang('skirtR', jk, PI + .06, PI / 2 - .20, lambda u: hem, 'coat', 'coat:42', flutes=[(PI - c, w, g, s) for c, w, g, s in fl], sides=(True, False), length=.35, lay=-.003, **kw)
    hang('skirtB', jk, PI - .10, 2 * PI + .10, lambda u: hem - .004, 'coat', 'coat:42', flutes=[(PI + a, .3, g * (.4 if cape_ else 1), s) for a, g, s in ((.5, .012, .05), (1.3, .014, 0), (2.1, .012, .1), (2.8, .010, .05))], front=False, sides=(False, False), lay=-.006, length=.35, **{**kw, **({'flare': (.030, .008)} if cape_ else {})})
    hang('plates', jk, -PI / 2, PI * 1.5, lambda u: -.018, 'armor', 'armor:40', flare=(.034, .040), h0=.060, stiff=True, legs=lg, clear=.026, lay=.020, band=.007, length=.35, hung=True, seams=14, sides=(False, False), wrap=True)
    slim('trousers'); from folk import thin; [thin(k, v) for k, v in dict(coat=.5, trousers=.45, boots=.5, hand=.75).items()]
def slim(name, q=.14, crease=0., side=0.):
    """What lies under a skirt takes up less room there, or a raised thigh pushes it through the belt. side: how far the outer front of the hip gives way towards the bone of the thigh, where full trousers come through a short skirt when somebody sits (never the seat: it tears into slivers); the creases drawn on the cloth then go in with it, or they hang in the air."""
    def give(P):
        h = P[:, 2] - HY; P[:, 1] += crease * sstep(-.24, -.11, h) * np.clip(-P[:, 1] / .08, 0, 1)
        if side: d = np.stack([P[:, 0] - np.sign(P[:, 0]) * .070, P[:, 1]], 1); r = np.maximum(np.linalg.norm(d, axis=1), 1e-4); k = sstep(-.36, -.11, h) * np.clip((np.abs(P[:, 0]) - .070) / .060, 0, 1) * np.clip((.055 - P[:, 1]) / .06, 0, 1); P[:, :2] -= d / r[:, None] * (np.minimum(side, r * .6) * k)[:, None]
        P[:, :2] *= (1 - q * sstep(-.13, -.03, h))[:, None]
    give(PARTS[name]['P'])
    if side: marks(); MARK.clear(); m = PARTS['marks']['P']; low = m[:, 2] < HY + .060; x = m[low]; give(x); m[low] = x
G_ = lambda P, s, a: .0085 + .003 * a * np.exp(-((s - .262) / .05) ** 2) + .004 * a * sstep(.02, .12, s) - .0085 * a * sstep(.310, .328, s) + .013 * np.exp(-((np.abs(P[:, 0]) - .070) / .036) ** 2) * sstep(.40, .47, P[:, 2] - HY)
def LG_WRAP(): r = trousers('trousers', 'pants', 'gather', size=.0160, full=1.08); shins(); shoes('boots', 'boot', 'heavy', wide=1.06, trim='boot:30'); return r
def LG_TALL(): r = trousers('trousers', 'pants', 'gather', size=.0160, full=1.16); shoes('boots', 'boot', 'heavy', top=1.27, trim='trim', band=.022, wide=1.08, shaft=[(a, b * 1.12, c * 1.10) for a, b, c in TALL]); return r
LEGS = dict(wrap=LG_WRAP, tall=LG_TALL)
def pao(): garrison('wrap', cape_=True)
def zhan(): garrison('tall', trap=.018, belly=.012, n=16)
def dao():
    shoulders(.0415)
    sf = shell('coat', fitted(.0060, sleeve=.0), 60, drop=.004, ball=.0465); coat('coat', sf, 'coat', bare=.028, hem=.082, S=pulls(sf, 0), hole=.045, nape=.010); stand('collar', 'coat', 'tn', h1=.540, r=(.060, .057), h0=.468, foot=-.009, band=.0085, notch=(.30, .479)); post(); tuck('coat', 'collar', vee=.479)
    for k in 'LR': armhole('armhole', sf, k, .028, 'coat:14', w=.0045)
    closing(sf, 'trim', S=((1.57, .486), (1.50, .474), (1.20, .452), (.78, .418), (.54, .366), (.44, .29), (.43, .20), (.46, .115)), w=.0054, toggles=6, bar=(.0150, .0021)); hands('skin', -.030, name='arms', kind=1)
    legs = trousers('trousers', 'pants', 'loose', full=1.10); calves(1.36, 1.86); cuffs = shoes('boots', 'boot', 'heavy', top=1.70, trim='wrap', band=.030, cuffw=.0035, shaft=[(1.55, .0440, .0455), (1.68, .0415, .0435), (1.78, .0385, .0410), (1.88, .0375, .0425), (2.0, .0350, .0445), (2.11, .034, .044)])
    for k in 'LR': gauntlet('glove', k, .312, .492, 'glove', flare=.010)
    hands('glove', .478, .0010, name='hands')
    b = girdle('belt', sf, 'sash', .062, .116, gap=.006, bulge=.003, line=True, out=True); clasp('clasp', b, 'trim', 'sash', .089, w=.026, t=.021)
    dn = lambda t: ty(t) - HY; s = 'coat:50'
    for n, a in (('L', 0), ('R', PI)): hang('side' + n, sf, a - .78, a + .78, lambda u: -.070 + .020 * abs(2 * u - 1) ** 3, 'coat:38', s, flare=(.050, .050), h0=.072, legs=legs, flutes=[(a - .3, .3, .008, .02), (a + .4, .3, .008, .03)], lay=-.002, front=True, length=.28, hung=True)
    hang('panelF', sf, PI / 2 - .60, PI / 2 + .60, lambda u: dn(.98) + .030 * abs(2 * u - 1) ** 2.4, 'panel', s, flare=(.10, .075), h0=.056, legs=legs, flutes=[(PI / 2 - .30, .19, .014, .02), (PI / 2 + .26, .20, .015, .06), (PI / 2, .16, .008, .10)], lay=.004, front=True, band=.012, hung=True); hang('panelB', sf, PI * 1.5 - .52, PI * 1.5 + .52, lambda u: dn(1.0) + .020 * abs(2 * u - 1) ** 2.4, 'coat', s, flare=(.10, .078), h0=.072, legs=legs, flutes=[(PI * 1.5 - .25, .20, .014, .03), (PI * 1.5 + .28, .20, .013, .0)], lay=.004, front=False, band=.012, hung=True)
def yun():
    un = shell('shirt', fitted(.0060, flare=(.145, .016)), 50, ball=.040); coat('shirt', un, 'under', end=.182, hem=.088, hole=.066, nape=(-.020, .014), S=pulls(un, .17, 0, 0), soft=(9, .8)); band('shirtneck', neckrim('shirt', 0, 2 * PI, 72, in_=.004)[0], un, .0060, .003, 'under+35', n=72, lift=.0020); throat(un, neckrim('shirt', 0, 2 * PI * 43 / 44, 44, in_=.004, deep=.002)[0], 'under:45'); post(neckrim('shirt', 0, 2 * PI, 45, in_=.007, deep=.0035)[0])
    for k in 'LR': cuff('cuff', un, k, .148, .186, 'under+25', gap=.0030, flare=.003, fold=.0040, lining='under:50')
    sf = shell('coat', fitted_(.0100, .013, .124, .034, sleeve=.0), 60, ball=.050, tags=(6, 258, 259, 260, 263, 262, 256)); coat('coat', sf, 'coat', bare=.044, hem=.082, S=pulls(sf, 0, 0) + rises(sf, .124, less=(0, 3)), cuts=opening(.068, .505, .040, .06), over=un, hole=.071, nape=(.004, .010)); under('shirt', 'coat', only=lambda p: np.hypot(p[0], p[1] - .012) > .082 and beside(p)); settle("shirt", "coat", .0075, arm=.45); nk = neckrim('coat', PI - .62, 2 * PI + .62)[0]; binding(sf, nk, .064, .513, .040, .110, .0066, .0036, 'trim')
    stayed('shirt', 'coat', 'shirtneck', 'coatneck', 'throat')
    for k in 'LR': armhole('armhole', sf, k, .044, 'trim', w=.0060, th=.0036)
    X_ = lambda s: [on_front(un, *q) for q in ((s * .066, .468), (s * .057, .446), (s * .030, .385), (-s * .004, .300), (-s * .026, .240), (-s * .046, .180))]; strap('crossA', X_(-1), un, .0125, .0068, 'sash'); strap('crossB', X_(1), un, .0125, .0068, 'sash', over=.0066)
    hands('skin', .105, name='arms', kind=1)
    for k in 'LR': [cuff(f'bangle{i}', D_['body'], k, .430 + i * .014, .438 + i * .014, 'trim', gap=.0035, flare=0, fold=.0022) for i in (0, 1)]
    legs = bagged('pants', at=1.66, leg=.0660, bag=.0790, full=.94); boots('boot', top=1.60, wide=.90); dn = lambda t: ty(t) - HY
    b = girdle('belt', sf, 'sash', .058, .124, gap=.004, bulge=.004, S=WOUND(.058, .124), out=True); even(sf, legs, dn(1.60), trim='trim', flare=.112, side=.092, split=.0, gap=.17, corner=.045, round_=0., length=.62, lining='coat:22'); slim('trousers', .20, .026); tied(b, 'trim', .100, [(-.040, -.135, .0160, .0240, 1, .020, 0), (-.012, -.185, .0160, .0240, -1, .024, .004)], x=-.030, r=.0062, out=PARTSURF('skirtL', 'skirtR', 'trousers'), on=.47); [thin(k, v) for k, v in dict(coat=.6, shirt=.6, trousers=.5, boots=.6, arms=.8).items()]
def brakka():
    sf = shell('coat', fitted(.0070, elbow=.001, tuck=.324), 60, ball=.050); coat('coat', sf, 'coat', end=.352, hem=.082, hole=.066); stand('collar', 'coat', 'tn', h1=.532, r=(.062, .059), h0=.480, foot=.022); post(); closing(sf, 'coat:45', w=.0065, knob='trim')
    for k in 'LR': gauntlet('glove', k, .322, .492, 'glove', flare=.011)
    hands('glove', .478, .0012); legs = trousers('trousers', 'pants', 'gather', full=1.10); shins(); shoes('boots', 'boot', 'heavy', wide=1.02, trim='boot:30')
    b = girdle('belt', sf, 'sash', .062, .116, gap=.008, bulge=.003, line=True, out=True); clasp('clasp', b, 'trim', 'sash', .089, w=.026, t=.021); jacket_skirt(sf, legs, -.100, trim='th', fl=1.25, flare=(.030, .030), rise=.018); slim('trousers', .16, .030, side=.060)
def tavik():
    """Ice pilot. A slim violet jacket under a half cape that hangs from the rope round his neck. The one thing: the rope."""
    sf = shell('coat', fitted_(.0072, .012, .124, .030, elbow=.002, sleeve=.004, flare=(.30, .006)), 60, ball=.045); coat('coat', sf, 'coat', end=.408, hem=.082, S=pulls(sf, .5, 0, 0) + rises(sf, .124, less=(1,))); stand('collar', 'coat', 'tn', h1=.532, r=(.057, .054), h0=.480, foot=.012); post(); fasten(sf, 'trim', ((.036, .470), (.072, .424), (.069, .112)), w=.0060)
    for k in 'LR': turncuff('cuff', sf, k, .392, .450, 'trim', gap=.0040, flare=.002, fold=.0042, lining='coat:50')
    hands('skin', .436, name='hands', kind=1)
    legs = bagged('pants', at=1.24, leg=.0690, bag=.0830); boots('boot', top=1.20, wide=.96, edge='bootband'); b = girdle('belt', sf, 'sash', .058, .124, gap=.005, bulge=.005, S=WOUND(.058, .124), out=True); even(sf, legs, -.128, trim='trim', flare=.030, side=.022, front='lap', split=.17, round_=0., band=.022, folds=((.62, .20, .5, .30),), back=((.9, .26, .5, .2), (2.2, .26, .6, .1)), deep=.012); slim('trousers', .14, .026, side=.045)
    p = knot('beltknot', b, 'sash', .034, .086, r=(.0165, .0185, .0130), ears=1); tails('beltends', p, 'sash', [(-.012, -.135, .0155, .0215, 1, .018, 0), (.030, -.165, .0155, .0225, -1, .022, .004)], out=PARTSURF('skirtL', 'skirtR', 'trousers'))
    cape('cape', sf, 'cape', low=-.40, edges=((0, -.02), (.12, -.10), (.4, -.12), (.7, -.10), (1, -.06)), gap=.020, flare=.085, one=1, trim='cape', flutes=((PI * 1.5 - .12, .30, .014, .34), (PI * 1.5 - .84, .30, .016, .16), (PI * 1.5 + .74, .30, .016, .22)), drape=((PI * 1.5, .62, .455, .085, .010, 0), (PI * 1.5 + .05, .50, .435, .125, .008, 1)), hem=.006, nc=60, rows=34, spread=.40)
def hanzei():
    """Once an army mapmaker. A plain olive jacket buttoned to one side with bars, a brown cloth belt. The one thing: the glass on his forehead."""
    sf = shell('coat', fitted_(.0076, .012, .122, .030, elbow=.002, sleeve=.004, flare=(.30, .008)), 60, ball=.047); coat('coat', sf, 'coat', end=.408, hem=.082, S=pulls(sf, .5, 0, 0) + rises(sf, .122, less=(0,)), hole=.047); stand('collar', 'coat', 'tn', h1=.540, r=(.060, .057), h0=.466, foot=.006, band=.0075, notch=(.30, .476)); post(); tuck('coat', 'collar', vee=.476); fasten(sf, 'trim', ((.004, .474), (.066, .418), (.056, .112)), w=.0056, bars=(.448, .408, .340, .272, .205))
    for k in 'LR': turncuff('cuff', sf, k, .372, .448, 'coat+4', 'trim', gap=.0050, flare=.003, fold=.0048, lining='coat:50', tw=.0062)
    hands('skin', .436, name='hands', kind=1); legs = bagged('pants', at=1.24, leg=.0770, bag=.0880); boots('boot', top=1.20, wide=.98, long=1.02); b = girdle('belt', sf, 'sash', .058, .122, gap=.005, bulge=.005, S=WOUND(.058, .122), out=True)
    even(sf, legs, -.118, trim='trim', flare=.026, side=.020, front='lap', split=.03, round_=0., band=.0085, folds=((.70, .20, .5, .30),), back=((.9, .26, .5, .2), (2.2, .26, .6, .1)), deep=.012, hemcol='coat'); slim('trousers', .14, .026, side=.045)
    p = knot('beltknot', b, 'sash', -.046, .092, r=(.0165, .0185, .0130), ears=1); tails('beltends', p, 'sash', [(-.016, -.140, .0150, .0205, 1, .018, 0), (.012, -.172, .0150, .0205, -1, .024, .004)], out=PARTSURF('skirtL', 'skirtR', 'trousers'), on=.47)
def wick():
    """Kite maker, eleven. A green wrap tunic with a broad violet edge that runs on below the sash, wide knee breeches. The one thing: the folded kite on the back."""
    from folk import still, unseen
    un = still(shell('shirt', fitted(.0045, w=.4), 50)); coat('shirt', un, 'under', bare=.02, hem=.20, hole=.072, S=(), marks_=False, soft=(9, .8)); band('shirtneck', neckline(un, .074, a0=-.3, a1=PI + .3), un, .0050, .003, 'under+35', n=40); throat(un, .071, 'under:50')
    sf = still(shell('coat', fitted_(.0085, .010, .114, .028, sleeve=.006, flare=(.10, .026), w=.5), 60), .102, .150); V_ = [(B(s * .070, .505, 0), (lambda n: n if n[0] * s < 0 else -n)(np.cross([-s * .050, 0, -.175], [0, 1., 0])), (lambda s: lambda c: c[1] < .01 and c[0] * s > -1e-6 and c[2] > HY + .33)(s)) for s in (1, -1)]
    coat('coat', sf, 'coat', end=.182, hem=.082, S=pulls(sf, .15, 0, 0) + rises(sf, .114, less=(2, 4)), cuts=V_, over=un, hole=.069, nape=.012); under('shirt', 'coat'); settle('shirt', 'coat', .005, arm=.45); unseen('shirt', w=.082, hem=.0, s0=9., neck=.090); lapel('lapelR', sf, -1, 1.05, 'tn', lift=.0, w=.0160); lapel('lapelL', sf, 1, 2.05, 'tn', lift=.0034, w=.0160)
    on = Surf(*join(*[(PARTS[k]['P'], PARTS[k]['F'], PARTS[k]['W']) for k in ('coat', 'lapelL', 'lapelR')])); f = PI / 2; strap('strap', [*T(sf, (3 * f + .02, .300), (3 * f + .30, .375), (3 * f + .60, .445)), B(.080, .500, .010), *T(sf, (f - .66, .43), (f - .25, .36), (f + .25, .285), (f + .90, .215), (2 * f, .178), (2 * f + .7, .186), (3 * f - .4, .222), (3 * f, .295), (3 * f + .36, .390))], on, .0125, .0050, 'strap', n=84)
    for k in 'LR': cuff('cuff', sf, k, .160, .190, 'ts', gap=.0020, flare=.003, fold=.0032, lining='coat:50')
    hands('skin', .105, name='arms', kind=1); legs = bagged('pants', at=1.40, leg=.0790, bag=.0890, low=.0520); calves(1.36); sandal('boot')
    b = girdle('sash', sf, 'sash', .056, .114, gap=.006, bulge=.005, S=WOUND(.056, .114), even=.3); even(sf, legs, -.098, trim='tn', flare=.030, side=.020, front='lap', split=.52, round_=0., band=.020, hemcol='coat', folds=((.62, .20, .5, .30),), back=((.9, .26, .5, .2), (2.2, .26, .6, .1)), deep=.012); slim('trousers', .14, .02)
    p = knot('knot', b, 'sash', .046, .086, r=(.0155, .0175, .0125), ears=1); tails('ends', p, 'sash', [(-.016, -.150, .0140, .0210, 1, .020, 0), (.022, -.120, .0140, .0200, -1, .024, .004)], out=PARTSURF('skirtL', 'skirtR', 'trousers'))
TALL = [(1.18, .0535, .0560), (1.30, .0540, .0575), (1.42, .0535, .0585), (1.55, .0480, .0530), (1.68, .0420, .0460), (1.80, .0378, .0415), (1.90, .0362, .0415), (2.0, .0345, .0440), (2.11, .034, .044)]
def PARTSURF(*n): P, F, _ = join(*[(PARTS[k]['P'], PARTS[k]['F'], 0) for k in n]); return Surf(P, F)
SHELLSURF = PARTSURF
CAST = dict(
    pao=dict(wear=pao, need=('coat', 'jack', 'trousers', 'skirtB', 'boots', 'gloveL', 'collar'), body=dict(waist=0.95, t=.05, arm=1.10, fore=1.10, thigh=1.02, calf=1.0, hand=1.08, chest=1.0, trunk=[(-.12, 1.04, 1.02, 1.02), (.0, 1.12, 1.12, 1.06), (.10, 1.24, 1.42, 1.14), (.18, 1.20, 1.44, 1.14), (.27, 1.06, 1.26, 1.10), (.36, 1.0, 1.14, 1.08), (.45, 1.0, 1.06, 1.06)], armline=[(0, 1.06), (.08, 1.0), (.262, 1.0), (.32, 1.08), (.45, 1.04)])),
    dao=dict(wear=dao, armfree=-.05, footfree=1.30, need=('coat', 'trousers', 'panelF', 'panelB', 'boots', 'collar'), body=dict(waist=0.8, t=.72, arm=1.10, fore=1.16, thigh=1.0, calf=1.08, hand=1.04, trunk=[(-.12, 1.06, 1.0, 1.02), (.0, 1.06, 1.0, 1.02), (.10, .96, .98, 1.0), (.18, .94, .98, 1.0), (.30, 1.0, 1.0, 1.0)], armline=[(0, .94), (.05, .97), (.11, 1.04), (.20, 1.0), (.262, 1.0), (.31, 1.10), (.38, 1.06), (.48, 1.0)])),
    tavik=dict(wear=tavik, need=('coat', 'trousers', 'skirtB', 'boots', 'collar'), body=dict(waist=0.90, t=.45, arm=.84, fore=.84, thigh=.88, calf=.90, hand=.98, trunk=[(-.12, .96, .98, .98), (.10, .98, 1.02, 1.0), (.24, 1.03, 1.12, 1.06), (.36, 1.04, 1.10, 1.08)], armline=[(0, 1.04), (.08, 1.0), (.18, .95), (.262, .92), (.32, .97), (.42, 1.02), (.5, 1.0)])),
    hanzei=dict(wear=hanzei, need=('coat', 'trousers', 'skirtB', 'boots', 'collar'), body=dict(waist=0.94, t=.12, arm=.84, fore=.86, thigh=.86, calf=.88, hand=1.0, trunk=[(-.12, .98, .98, 1.0), (.10, 1.0, 1.0, 1.0), (.22, 1.06, 1.12, 1.08), (.36, 1.04, 1.14, 1.12), (.44, 1.0, 1.05, 1.06)], armline=[(0, 1.04), (.08, 1.0), (.18, .93), (.262, .89), (.32, .96), (.42, 1.02), (.5, 1.0)])),
    wick=dict(wear=wick, armfree=.09, footfree=1.30, need=('coat', 'shirt', 'trousers', 'skirtB', 'sash'), body=dict(waist=0.9, t=.50, arm=.80, fore=.80, thigh=.82, calf=.84, hand=1.0, trunk=[(-.12, .96, 1.0, .96), (.0, .98, 1.04, .98), (.10, 1.10, 1.18, 1.06), (.20, 1.12, 1.16, 1.10), (.36, 1.04, 1.08, 1.10)])),
    yun=dict(wear=yun, armfree=.09, need=('coat', 'shirt', 'trousers', 'skirtL', 'skirtR', 'skirtB', 'boots'), body=dict(waist=0.90, t=.92, arm=.92, fore=.90, thigh=.86, calf=.90, hand=.98, trunk=[(-.12, .95, .98, .96), (.0, .95, .98, .96), (.12, 1.02, 1.08, 1.06), (.24, 1.05, 1.16, 1.12), (.36, 1.02, 1.12, 1.16), (.44, 1., 1.04, 1.10)])),
    zhan=dict(wear=zhan, need=('coat', 'jack', 'trousers', 'skirtB', 'boots', 'gloveL', 'collar'), body=dict(waist=0.95, t=0, arm=1.06, fore=1.12, thigh=1.06, calf=1.06, hand=1.08, trunk=[(-.12, 1.12, 1.06, 1.06), (.0, 1.20, 1.10, 1.10), (.10, 1.20, 1.18, 1.10), (.20, 1.08, 1.14, 1.08), (.32, .98, 1.08, 1.05)], armline=[(0, 1.02), (.10, 1.04), (.262, 1.0), (.32, 1.08), (.45, 1.02)])),
    brakka=dict(wear=brakka, need=('coat', 'trousers', 'skirtB', 'boots', 'gloveL', 'collar'), body=dict(waist=0.88, t=.70, arm=1.12, fore=1.10, thigh=1.04, calf=1.04, hand=1.05, trunk=[(-.12, 1.08, 1.04, 1.06), (.0, 1.10, 1.06, 1.06), (.10, 1.10, 1.12, 1.06), (.20, 1.08, 1.10, 1.06), (.34, 1.02, 1.02, 1.04)])),
)
import elders; CAST.update(elders.CAST)      # elders, children, traders: elders.py, their clothes folk.py
import valley; CAST.update(valley.CAST)      # Rilla, Sool, Jossa, Fen
import town; CAST.update(town.CAST)      # the outfits of the crowd
import named; CAST.update(named.CAST)    # Jin, Liang, Una, Somi, Sanna
