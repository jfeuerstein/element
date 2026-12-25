"""Who wears what. body: t 0 man to 1 woman; arm, fore, thigh, calf how thick beside the sculpt; trunk rows (height above the hip joint, width, depth ahead, depth behind); armline how thick along the arm (metres from the shoulder). wear: the garments, from the skin out."""
from sewn import *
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
    un = shell('shirt', fitted(.0045, flare=(.165, .010)), 50, ball=.040); coat('shirt', un, 'under', end=.166, hem=.088, hole=.066, nape=(-.020, .014), S=pulls(un, .15, 0, 0), soft=(9, .8)); band('shirtneck', neckrim('shirt', 0, 2 * PI, 72, in_=.004)[0], un, .0060, .003, 'under+35', n=72, lift=.0020); throat(un, neckrim('shirt', 0, 2 * PI * 43 / 44, 44, in_=.004, deep=.002)[0], 'under:45'); post(neckrim('shirt', 0, 2 * PI, 45, in_=.007, deep=.0035)[0])
    for k in 'LR': cuff('cuff', un, k, .142, .170, 'trim', gap=.0015, flare=.002, fold=.0028, lining='under:50')
    sf = shell('coat', fitted(.0100, sleeve=.0), 60, ball=.046, tags=(6, 258, 259, 260, 263, 262, 256)); coat('coat', sf, 'coat', bare=.034, hem=.082, S=pulls(sf, 0), cuts=opening(.068, .505, .040, .06), over=un, hole=.076, nape=(-.020, .010)); under('shirt', 'coat', only=lambda p: np.hypot(p[0], p[1] - .012) > .087 and beside(p)); settle("shirt", "coat", .0075, arm=.45); nk = neckrim('coat', PI - .62, 2 * PI + .62)[0]; band('coatneck', nk, sf, .0062, .0035, 'trim', n=60, lift=.0022)
    stayed('shirt', 'coat', 'shirtneck', 'coatneck', 'throat')
    for k, s in (('L', 1), ('R', -1)): band('edge' + k, [nk[-1 if s > 0 else 0], *line_on(sf, s, .064, .513, .040, .110, n=18, out=.007)[2:]], sf, .0062, .0035, 'trim', n=40)
    X_ = lambda s: [on_front(un, *q) for q in ((s * .066, .468), (s * .057, .446), (s * .030, .385), (-s * .004, .300), (-s * .030, .210), (-s * .043, .104))]; strap('crossA', X_(-1), un, .0125, .0068, 'sash'); strap('crossB', X_(1), un, .0125, .0068, 'sash', over=.0066)
    for k in 'LR': pauldron('cap', sf, k, 'coat', 'trim', t0=-.056, t1=.074, half=1.75, lift=(-.007, .010, .024, .046), edge=.011, thick=.0042, tip=.026)
    hands('skin', .105, name='arms', kind=1)
    for k in 'LR': [cuff(f'bangle{i}', D_['body'], k, .430 + i * .014, .438 + i * .014, 'trim', gap=.0035, flare=0, fold=.0022) for i in (0, 1)]
    legs = trousers('trousers', 'pants', 'straight', full=.94, size=.0158); shoes('boots', 'boot', 'slim', top=1.58, trim='boot:30'); dn = lambda t: ty(t) - HY
    girdle('belt', sf, 'sash', .062, .112, gap=.008, bulge=.003, out=True); jacket_skirt(sf, legs, dn(1.72), trim='trim', flare=(.056, .062), band=.0135, split=-.30, fl=1.5, round_=.05, length=.60, lining='coat:22'); underskirt('underskirt', ('skirtL', 'skirtR', 'skirtB'), dn(1.72) + .13, 'coat:30'); slim('trousers', .20, .026); tied(PARTSURF('belt'), 'trim', .070, [(-.022, -.150, .0125, .0190, 1, .020, 0), (.034, -.215, .0125, .0200, -1, .024, .004)], out=PARTSURF('skirtL', 'skirtR', 'trousers'), on=.47)
def brakka():
    sf = shell('coat', fitted(.0070, elbow=.001, tuck=.324), 60, ball=.050); coat('coat', sf, 'coat', end=.352, hem=.082, hole=.066); stand('collar', 'coat', 'tn', h1=.532, r=(.062, .059), h0=.480, foot=.022); post(); closing(sf, 'coat:45', w=.0065, knob='trim')
    for k in 'LR': gauntlet('glove', k, .322, .492, 'glove', flare=.011)
    hands('glove', .478, .0012); legs = trousers('trousers', 'pants', 'gather', full=1.10); shins(); shoes('boots', 'boot', 'heavy', wide=1.02, trim='boot:30')
    b = girdle('belt', sf, 'sash', .062, .116, gap=.008, bulge=.003, line=True, out=True); clasp('clasp', b, 'trim', 'sash', .089, w=.026, t=.021); jacket_skirt(sf, legs, -.100, trim='th', fl=1.25, flare=(.030, .030), rise=.018); slim('trousers', .16, .030, side=.060)
def tavik():
    sf = shell('coat', fitted(.0060, elbow=.0005, sleeve=.002), 60, ball=.042); coat('coat', sf, 'coat', end=.408, hem=.082); stand('collar', 'coat', 'tn', h1=.532, r=(.057, .054), h0=.480, foot=.012); post(); closing(sf, 'trim', toggles=0, w=.006)
    for k in 'LR': cuff('cuff', sf, k, .398, .452, 'ts', gap=.0010, flare=.0005, fold=.0026, lining='coat:50')
    hands('skin', .436, name='hands', kind=1); legs = trousers('trousers', 'pants', 'gather', full=1.0); shoes('boots', 'boot', 'slim', top=1.27, trim='bootband', band=.026, shaft=TALL)
    girdle('belt', sf, 'sash', .062, .118, gap=.010, bulge=.006, S=WOUND(.062, .118)); jacket_skirt(sf, legs, -.105, trim='th', fl=1.15, flare=(.036, .036), band=.030, cape=True); slim('trousers', .14, .026, side=.045); tied(sf, 'trim', .064, [(-.030, -.110, .0125, .020, 1, .02, 0), (.034, -.150, .0125, .021, -1, .024, .004)], out=PARTSURF('skirtL', 'skirtR'))
    cape('cape', sf, 'cape', low=-.34, edges=((0, .10), (.12, -.12), (.4, -.26), (.7, -.20), (1, -.12)), gap=.026, flare=.125)
def hanzei():
    sf = shell('coat', fitted(.0062, elbow=0., sleeve=.002), 60, ball=.046); coat('coat', sf, 'coat', end=.408, hem=.082); stand('collar', 'coat', 'tn', h1=.540, r=(.059, .056), h0=.462, foot=.024); post(); closing(sf, 'trim', w=.0085)
    for k in 'LR': cuff('cuff', sf, k, .398, .452, 'ts', gap=.0010, flare=.0005, fold=.0026, lining='coat:50')
    hands('skin', .436, name='hands', kind=1); legs = trousers('trousers', 'pants', 'gather', full=1.0); shoes('boots', 'boot', 'slim', top=1.27, trim='bootband', band=.026, long=1.03, shaft=TALL)
    girdle('belt', sf, 'sash', .064, .114, gap=.007, bulge=.003); jacket_skirt(sf, legs, -.085, trim='th', fl=1.35, flare=(.016, .018)); tied(PARTSURF('belt'), 'trim', .072, [(-.024, -.120, .0125, .019, 1, .018, 0), (.030, -.165, .0125, .020, -1, .022, .004)], out=PARTSURF('skirtL', 'skirtR'))
def wick():
    from folk import still, unseen
    un = still(shell('shirt', fitted(.0045, w=.4), 50)); coat('shirt', un, 'under', bare=.02, hem=.20, hole=.072, S=(), marks_=False, soft=(9, .8)); band('shirtneck', neckline(un, .074, a0=-.3, a1=PI + .3), un, .0050, .003, 'under+35', n=40); throat(un, .071, 'under:50')
    sf = still(shell('coat', fitted(.0085, sleeve=.006, flare=(.168, .012), w=.5), 60), .102, .150); V = [(B(s * .070, .505, 0), (lambda n: n if n[0] * s < 0 else -n)(np.cross([-s * .050, 0, -.175], [0, 1., 0])), (lambda s: lambda c: c[1] < .01 and c[0] * s > -1e-6 and c[2] > HY + .33)(s)) for s in (1, -1)]
    coat('coat', sf, 'coat', end=.168, hem=.082, S=pulls(sf, .15), cuts=V, over=un, hole=.069, nape=.012); under('shirt', 'coat'); settle('shirt', 'coat', .005, arm=.45); unseen('shirt', w=.082, hem=.0, s0=9., neck=.090); lapel('lapelR', sf, -1, 1.05, 'tn', lift=.0); lapel('lapelL', sf, 1, 2.05, 'tn', lift=.0034)
    on = Surf(*join(*[(PARTS[k]['P'], PARTS[k]['F'], PARTS[k]['W']) for k in ('coat', 'lapelL', 'lapelR')])); f = PI / 2; strap('strap', [*T(sf, (3 * f + .02, .300), (3 * f + .30, .375), (3 * f + .60, .445)), B(.080, .500, .010), *T(sf, (f - .66, .43), (f - .25, .36), (f + .25, .285), (f + .90, .215), (2 * f, .178), (2 * f + .7, .186), (3 * f - .4, .222), (3 * f, .295), (3 * f + .36, .390))], on, .0125, .0050, 'strap', n=84)
    for k in 'LR': cuff('cuff', sf, k, .150, .172, 'ts', gap=.0015, flare=.002, fold=.0028, lining='coat:50')
    hands('skin', .105, name='arms', kind=1); legs = trousers('trousers', 'pants', 'loose', rows=[(-.12, .064), (.10, .0690), (.30, .0720), (.60, .0740), (.85, .0750), (1.02, .0770), (1.20, .0800), (1.36, .0830), (1.42, .0835)], full=1.0); calves(1.36); sandals()
    girdle('sash', sf, 'sash', .062, .108, gap=.008, bulge=.005, S=WOUND(.062, .108)); jacket_skirt(sf, legs, -.070, trim='th', flare=(.032, .030), band=.009); p = knot('knot', SHELLSURF('sash'), 'sash', .030, .084, ears=1); tails('ends', p, 'sash', [(-.020, -.125, .0125, .0210, 1, .020, 0), (.036, -.090, .0120, .0195, -1, .022, .004)], out=PARTSURF('skirtL', 'skirtR'))
TALL = [(1.18, .0535, .0560), (1.30, .0540, .0575), (1.42, .0535, .0585), (1.55, .0480, .0530), (1.68, .0420, .0460), (1.80, .0378, .0415), (1.90, .0362, .0415), (2.0, .0345, .0440), (2.11, .034, .044)]
def PARTSURF(*n): P, F, _ = join(*[(PARTS[k]['P'], PARTS[k]['F'], 0) for k in n]); return Surf(P, F)
SHELLSURF = PARTSURF
CAST = dict(
    pao=dict(wear=pao, need=('coat', 'jack', 'trousers', 'skirtB', 'boots', 'gloveL', 'collar'), body=dict(waist=0.95, t=.05, arm=1.10, fore=1.10, thigh=1.02, calf=1.0, hand=1.08, chest=1.0, trunk=[(-.12, 1.04, 1.02, 1.02), (.0, 1.12, 1.12, 1.06), (.10, 1.24, 1.42, 1.14), (.18, 1.20, 1.44, 1.14), (.27, 1.06, 1.26, 1.10), (.36, 1.0, 1.14, 1.08), (.45, 1.0, 1.06, 1.06)], armline=[(0, 1.06), (.08, 1.0), (.262, 1.0), (.32, 1.08), (.45, 1.04)])),
    dao=dict(wear=dao, armfree=-.05, footfree=1.30, need=('coat', 'trousers', 'panelF', 'panelB', 'boots', 'collar'), body=dict(waist=0.8, t=.72, arm=1.10, fore=1.16, thigh=1.0, calf=1.08, hand=1.04, trunk=[(-.12, 1.06, 1.0, 1.02), (.0, 1.06, 1.0, 1.02), (.10, .96, .98, 1.0), (.18, .94, .98, 1.0), (.30, 1.0, 1.0, 1.0)], armline=[(0, .94), (.05, .97), (.11, 1.04), (.20, 1.0), (.262, 1.0), (.31, 1.10), (.38, 1.06), (.48, 1.0)])),
    tavik=dict(wear=tavik, need=('coat', 'trousers', 'skirtB', 'boots', 'collar'), body=dict(waist=0.84, t=.45, arm=.84, fore=.84, thigh=.88, calf=.90, hand=.98, trunk=[(-.12, .96, .96, .98), (.10, .96, .96, .98), (.35, 1.0, .96, .98)], armline=[(0, 1.04), (.08, 1.0), (.18, .95), (.262, .92), (.32, .97), (.42, 1.02), (.5, 1.0)])),
    hanzei=dict(wear=hanzei, need=('coat', 'trousers', 'skirtB', 'boots', 'collar'), body=dict(waist=0.86, t=.12, arm=.84, fore=.86, thigh=.86, calf=.88, hand=1.0, trunk=[(-.12, .96, .94, .98), (.10, .92, .90, .96), (.20, .94, .90, 1.0), (.36, 1.0, .92, 1.04)], armline=[(0, 1.04), (.08, 1.0), (.18, .93), (.262, .89), (.32, .96), (.42, 1.02), (.5, 1.0)])),
    wick=dict(wear=wick, armfree=.09, footfree=1.30, need=('coat', 'shirt', 'trousers', 'skirtB', 'sash'), body=dict(waist=0.9, t=.50, arm=.80, fore=.80, thigh=.82, calf=.84, hand=1.0, trunk=[(-.12, .92, .96, .92), (.0, .92, .98, .92), (.10, 1.02, 1.02, .98), (.20, 1.04, 1.0, 1.0), (.36, 1.0, .94, 1.0)])),
    yun=dict(wear=yun, armfree=.09, need=('coat', 'shirt', 'trousers', 'skirtL', 'skirtR', 'skirtB', 'boots'), body=dict(waist=0.82, t=.92, arm=.84, fore=.84, thigh=.86, calf=.90, hand=.98, trunk=[(-.12, 1.0, .98, .98), (.0, 1.0, .98, .98), (.12, 1.02, 1.0, 1.0), (.36, 1.0, .96, 1.0)])),
    zhan=dict(wear=zhan, need=('coat', 'jack', 'trousers', 'skirtB', 'boots', 'gloveL', 'collar'), body=dict(waist=0.95, t=0, arm=1.06, fore=1.12, thigh=1.06, calf=1.06, hand=1.08, trunk=[(-.12, 1.12, 1.06, 1.06), (.0, 1.20, 1.10, 1.10), (.10, 1.20, 1.18, 1.10), (.20, 1.08, 1.14, 1.08), (.32, .98, 1.08, 1.05)], armline=[(0, 1.02), (.10, 1.04), (.262, 1.0), (.32, 1.08), (.45, 1.02)])),
    brakka=dict(wear=brakka, need=('coat', 'trousers', 'skirtB', 'boots', 'gloveL', 'collar'), body=dict(waist=0.88, t=.70, arm=1.12, fore=1.10, thigh=1.04, calf=1.04, hand=1.05, trunk=[(-.12, 1.08, 1.04, 1.06), (.0, 1.10, 1.06, 1.06), (.10, 1.10, 1.12, 1.06), (.20, 1.08, 1.10, 1.06), (.34, 1.02, 1.02, 1.04)])),
)
import elders; CAST.update(elders.CAST)      # elders, children, traders: elders.py, their clothes folk.py
import valley; CAST.update(valley.CAST)      # Rilla, Sool, Jossa, Fen
import town; CAST.update(town.CAST)      # the outfits of the crowd
import named; CAST.update(named.CAST)    # Jin, Liang, Una, Somi, Sanna
