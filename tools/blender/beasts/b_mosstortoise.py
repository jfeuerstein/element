"""The moss tortoise: some of the smaller hills are asleep. A mossy bank with a little tree on it, carried by a very old, very kind face."""
from kit import *
EYE = A3([.128, .728, 1.262]); OUT = (.80, .14, .58); C0 = A3([0, .44, -.04]); R0 = A3([.80, .60, .98])
def onshell(x, z): return (x, .44 + .60 * math.sqrt(max(0, 1 - (x / .80) ** 2 - ((z + .04) / .98) ** 2)), z)
CEN = A3([onshell(*q) for q in [(0, .60), (0, .20), (0, -.24), (0, -.70), (.47, .43), (.50, -.03), (.47, -.50), (0, .93), (.40, .80), (.68, .47), (.79, .14), (.79, -.24), (.66, -.60), (.36, -.92), (0, -1.01)]])
def cells(x, y, z):
    """How far inside its own plate a point is: 0 on a seam."""
    x = np.abs(x); d = np.stack(np.broadcast_arrays(*[np.sqrt((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2) for c in CEN])); d = np.partition(d, 1, axis=0); return d[1] - d[0]
def moss(x, y, z): a = np.arctan2(x, z + .04); return .820 + .050 * np.cos(a * 5 + .6) + .035 * np.cos(a * 9 + 2) + .018 * np.cos(a * 14) - y          # below 0 under the moss
def make():
    H = Sculpt('plate', k=.07); H.ell(C0, R0).ell((0, .02, -.04), (1.15, .40, 1.4), op='s', k=.05); n = 22
    H.tube([(.82 * math.sin(a), .455, -.04 + 1.0 * math.cos(a)) for a in np.linspace(0, np.pi, n)], [(.075, .050)] * n, side=(0, 1, 0), sub=2, k=.05, col='rim')
    H.disp(lambda x, y, z: np.where(y > .50, 1, 0) * (.030 * np.clip(cells(x, y, z) / .10, 0, 1) ** .7 - .018), (-.9, .50, -1.1), (.9, 1.2, 1.1)); H.disp(lambda x, y, z: .034 * sstep(.012, -.012, moss(x, y, z)), (-.9, .60, -1.1), (.9, 1.2, 1.1))
    h = H.part(.0160, 2300, e=.03, res=.075); h.cut(lambda P, N: moss(*P.T) , 'moss', ['plate']); h.cut(lambda P, N: moss(*P.T) + .055 + .02 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 11), 'moss3', ['moss']); h.cut(lambda P, N: np.maximum(cells(*P.T) - .022, .51 - P[:, 1]), 'seam', ['plate']); h.cut(lambda P, N: np.maximum(.120 - cells(*P.T), .53 - P[:, 1]), 'plate2', ['plate'])
    S = Sculpt('skin', soft=.05, k=.07); S.ell((0, .43, -.04), (.70, .22, .88), col='belly')
    S.set(j='neck').tube([(0, .46, .72), (0, .52, .92), (0, .62, 1.08)], [(.19, .19), (.155, .165), (.140, .145)], col='skin', k=.06).set(j='head', k=.05).ell((0, .690, 1.175), (.168, .140, .190)).tube([(0, .660, 1.28), (0, .635, 1.39), (0, .612, 1.455)], [(.130, .095), (.092, .068), (.036, .032)], k=.05).tube([(0, .600, 1.22), (0, .578, 1.34), (0, .582, 1.41)], [(.110, .058), (.075, .038), (.030, .018)], col='belly', k=.018)
    S.ell(EYE - A3([.010, .004, .008]), (.042, .046, .046), rot=(0, 34, 0), k=.03, m=1).tube([(.085, .800, 1.285), (.130, .800, 1.245), (.150, .770, 1.180)], [.016, .024, .014], k=.03, m=1)
    S.set(col='skin', k=.07).tube([(.44, .45, .47), (.57, .32, .545), (.60, .18, .555), (.605, .065, .565)], [(.19, .20), (.168, .180), (.138, .146), (.152, .160)], j=['f1', 'f1l', 'f1p'], m=1).tube([(.44, .45, -.52), (.56, .32, -.50), (.59, .18, -.545), (.595, .065, -.555)], [(.19, .20), (.165, .180), (.136, .146), (.150, .158)], j=['b1', 'b1l', 'b1p'], m=1)
    for x, z, j in ((.605, .565, 'f1p'), (.595, -.555, 'b1p')): S.ell((x, .035, z), (.160, .035, .168), j=j, m=1, k=.03); [S.ell((x + .150 * math.sin(a), .040, z + .158 * math.cos(a)), (.036, .034, .040), col='nail', j=j, k=.006, m=1) for a in (-.62, 0, .62)]
    S.ell((.6, -.50, 0), (4, .50, 4), op='s', k=.02)
    S.set(col='skin').tube([(0, .42, -.86), (0, .36, -1.02), (0, .27, -1.17)], [(.115, .085), (.066, .052), (.006, .006)], j='ta')
    p = S.part(.0140, 2400, e=.022, res=.055, dens=lambda P: .95 * sstep(1.05, 1.15, P[:, 2]) + .3 * sstep(.12, .08, P[:, 1])); on = ['skin']
    p.cut(lambda P, N: np.min([np.sqrt((P[:, 0] - x) ** 2 + (P[:, 1] - y) ** 2 + (P[:, 2] - z) ** 2) - r for x, y, z, r in [(.70, .33, .62, .040), (.74, .24, .55, .030), (.62, .26, .70, .034), (.72, .20, .66, .024), (.68, .32, -.56, .038), (.70, .22, -.62, .030), (.71, .24, -.48, .026), (.60, .24, -.69, .028), (.05, .825, 1.12, .026), (.085, .800, 1.06, .020), (.0, .83, 1.19, .022), (.135, .66, 1.02, .024), (.12, .72, 1.07, .018), (.15, .58, .95, .028), (.10, .68, .95, .024)]], 0), 'spot', on)
    p.cut(lambda P, N: np.maximum(np.maximum(P[:, 1] - (.632 - .16 * np.maximum(0, 1.26 - P[:, 2])), 1.02 - P[:, 2]), 0 * P[:, 0] - 1), 'belly', on)
    A = Animal('mosstortoise', rig(('body', '', (0, .50, 0)), ('neck', 'body', (0, .48, .74)), ('head', 'neck', (0, .63, 1.08)), ('k1', 'head', tuple(EYE - A3(OUT) * .024)), ('f1', 'body', (.44, .45, .47)), ('f1l', 'f1', (.585, .25, .560)), ('f1p', 'f1l', (.605, .075, .555)), ('b1', 'body', (.44, .45, -.55)), ('b1l', 'b1', (.575, .25, -.500)), ('b1p', 'b1l', (.595, .075, -.550)), ('ta', 'body', (0, .42, -.88)), ('p1', 'body', (0, 1.04, -.22))),
        dict(skin=0xa39a6a, spot=0x7b7448, belly=0xe2d8ac, nail=0xf3e8c8, plate=0x86694a, plate2=0xa98a5e, rim=0x6f5740, seam=0x4b3a30, moss=0x5f8a3c, moss3=0x86ab4a, moss2=0xa9c65a, ink=0x2a2118, light=0xffffff, white=0xfdf4d6, iris=0xc98a34, iris2=0x8a5620, bark=0x5a3b30, bark2=0x7d5846, bloom=0xf2a9b0, bloom2=0xd8798f, bloom3=0xfbd3cf, cap=0xd8603f, cream=0xf8ecd4), sole=dict(f=[0, .565], b=[0, -.555]))
    A.add(p, h, eye(S, EYE, OUT, .036, ('iris', 'iris2'), ry=.038, white='white', pupil='big', lid=.34, droop=-.24, look=(.04, -.10), lidj='k1', lidc='skin', size=.94, lash=.15, rim=.12))
    A.add(stroke(S, [(.0, .606, 1.470), (.045, .604, 1.440), (.088, .612, 1.360), (.125, .634, 1.270), (.148, .668, 1.215)], .0115, ends=(.8, .1), j='head'), decal(S, (.022, .655, 1.45), (.4, .4, 1), (0, 1, 0), oval(.0055, .0085, 8, tilt=20), 'ink', .002, 1, j='head'), stroke(S, [(.150, .700, 1.300), (.168, .688, 1.260), (.166, .692, 1.225)], .0065, j='head'), stroke(S, [(.10, .64, .90), (.140, .56, .915), (.142, .47, .90)], .008, j='neck'), stroke(S, [(.09, .69, .98), (.128, .62, 1.0), (.13, .53, .985)], .008, j='neck'))
    # moss hangs from under the rim and from the chin, thick and uneven
    ra = lambda a, k=.965: (k * .835 * math.sin(a), .425, -.04 + k * 1.015 * math.cos(a))
    for i in range(17):
        a = .08 + i * (np.pi - .16) / 16; L = .215 + .070 * math.sin(i * 2.3) + (.05 if i % 3 == 0 else 0)
        if abs(a - .98) > .20 and abs(a - 2.22) > .20: A.add(tuft(H, ra(a), (math.sin(a) * .06, -1, math.cos(a) * .06), L, .062, ('moss', 'moss3', 'moss', 'moss2')[i % 4], bend=(-math.sin(a) * .10, 0, -math.cos(a) * .10), j='body', sink=0, clear=0, th=.4, pk=.3, rows=4, base=.9))
    A.add(row(S, [(.0, .555, 1.33), (.045, .560, 1.29), (.085, .575, 1.22)], 3, lambda t: (.15 * t, -1, .05), lambda t: .15 - .03 * t, .034, 'moss3', j='head', bend=(0, 0, -.2), jag=.2, alt='moss', pk=.3))
    top = lambda x, z: H.snap(A3([onshell(x, z)]), 4)[0]
    for x, z, s, c in [(.24, .42, 1.1, 'moss2'), (.44, .10, .9, 'moss2'), (.14, -.62, 1.2, 'moss2'), (.36, -.42, 1., 'moss3'), (.08, .62, .8, 'moss3')]:
        for d in ((.45, 1, .1), (-.35, 1, .3), (.05, 1, -.4)): A.add(tuft(H, top(x, z), d, .13 * s, .016, c, bend=(d[0] * .5, -.1, d[2] * .5), j='body', n=(0, .3, 1), sink=0, clear=0, th=.3, rows=3))
    # the tree, leaning the way the wind has always blown
    t0 = top(0, -.22); K = lambda x, y, z: tuple(t0 + A3([x, y, z])); A.add(sweep([K(.05, -.05, .03), K(.03, .12, 0), K(.09, .28, -.05), K(.02, .43, -.06), K(-.06, .58, -.02)], [.070, .042, .034, .028, .018], seg=7, sub=4, col='bark', j='p1', mir=False), sweep([K(.075, .24, -.045), K(.19, .37, .02), K(.27, .47, .06)], [.024, .018, .010], seg=6, sub=3, col='bark', j='p1', mir=False), sweep([K(.05, -.01, .04), K(.13, -.012, .10), K(.20, -.055, .17)], [.034, .022, .004], seg=6, sub=2, col='bark', j='p1', mir=False), sweep([K(.02, -.01, -.02), K(-.08, -.015, -.06), K(-.17, -.05, -.05)], [.032, .020, .004], seg=6, sub=2, col='bark', j='p1', mir=False))
    B = Sculpt('bloom', j='p1', k=.035)
    for x, y, z, r in [(-.06, .66, -.02, .21), (.16, .60, .05, .165), (-.27, .60, .04, .150), (.02, .60, -.20, .155), (-.05, .62, .17, .160), (.29, .53, .12, .105), (-.12, .78, -.05, .130)]: B.ell(K(x, y, z), (r, r * .72, r), n=2)
    bx, by, bz = t0; B.disp(lambda x, y, z: .014 * np.sin((x - bx) * 34) * np.sin((y - by) * 38 + 1) * np.sin((z - bz) * 34 + .5), tuple(t0 + [-.5, .4, -.5]), tuple(t0 + [.5, 1., .5]))
    q = B.part(.0130, 1200, e=.045, whole=True, res=.07); wv = lambda P: .020 * np.sin(P[:, 0] * 31) + .020 * np.sin(P[:, 2] * 27 + 1); q.cut(lambda P, N: N[:, 1] + .22 + 6 * wv(P) * .8, 'bloom2'); q.cut(lambda P, N: .62 - N[:, 1] + 6 * wv(P) * .6, 'bloom3', ['bloom']); A.add(q)
    for x, z in [(.30, .28), (.52, -.16), (-.16, .46), (-.42, -.34), (.12, -.86), (-.36, .12)]:                                # fallen petals
        o = top(abs(x), z) * [math.copysign(1, x), 1, 1]; A.add(decal(H, tuple(o), (o - C0) / R0 ** 2, (.3, 0, 1), oval(.030, .018, 8, tilt=x * 200), 'bloom3', .004, 1, mir=False, j='body'))
    for x, z, s in [(.50, .30, 1.), (.565, .245, .7)]:
        o = top(x, z); A.add(sweep([tuple(o - [0, .02, 0]), tuple(o + A3([.01, .05, 0]) * s), tuple(o + A3([.012, .085, 0]) * s)], [.016 * s, .012 * s, .012 * s], seg=6, sub=2, col='cream', j='body', mir=False), sweep([tuple(o + A3([.012, y, 0]) * s) for y in (.070, .076, .095, .112, .120)], [.034 * s, .054 * s, .048 * s, .026 * s, .004 * s], seg=9, sub=2, col='cap', j='body', mir=False))
    o = S.snap(A3([[0, .84, 1.17]]), 3)[0]; A.add(sweep([tuple(o - [0, .01, 0]), tuple(o + [.006, .05, 0]), tuple(o + [.0, .09, .008])], [.008, .006, .005], seg=5, sub=2, col='moss', j='head', mir=False), leaf(o + [.0, .085, .006], o + [.085, .135, .03], .030, (0, 1, .6), cup=.4, th=.1, col='moss3', inner='moss2', j='head', rows=4), )
    A.save()
