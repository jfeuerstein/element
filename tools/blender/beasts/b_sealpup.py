"""The heron-seal's young, in two shapes. `sealpup` is awake: a ball of down on two short flippers, a round head with next to no neck, and a beak it has not grown into. `puploaf` is asleep, rolled up like bread, the beak laid along its back and under the flipper. The game shows one or the other, and changes them while nobody looks.
It is no small heron-seal: no neck, no crest, no spots, milk-white down instead of the grey, dark round eyes, and more beak than anything else."""
from kit import *
PAL = dict(base=0xd5d6d2, cream=0xf6f1e4, dark=0x55627a, down=0xe9e6dc, down2=0xbcc3c8, flip=0x7c8c9c, flip2=0x5d6d80, beak=0xe0a04a, beak2=0xb87832, tip=0x4a4650, ink=0x1c1c26, light=0xffffff, ring=0xf6f1e4, iris=0x3b3440, iris2=0x241f2a, blush=0xe3b9a0)
def flat_(ps, mir=False):
    for q in ps: q.mir = mir
    return ps
def awake():
    S = Sculpt('base', soft=.045, k=.07); S.tube([(0, .190, .165), (0, .205, .060), (0, .190, -.080), (0, .140, -.215), (0, .095, -.300)], [(.135, .130), (.196, .188), (.190, .172), (.120, .100), (.045, .038)], j=['body', 'body', 'rump', 'ta'])
    S.ell((0, .165, .040), (.200, .150, .200), j='body', k=.06).set(j='neck').tube([(0, .270, .130), (0, .345, .160)], [(.128, .122), (.108, .106)], k=.07).set(j='head', k=.05).ell((0, .425, .175), (.138, .126, .140)).ell((.062, .398, .235), (.070, .060, .062), k=.05, m=1)
    EYE, OUT = A3([.100, .438, .256]), (.80, .04, .60); S.ell(EYE - A3([.014, .002, .012]), (.036, .036, .036), k=.022, m=1)
    S.set(col='flip', k=.035).tube([(.150, .120, .110), (.225, .070, .120), (.275, .028, .125), (.300, .018, .085)], [(.056, .036), (.062, .024), (.050, .017), (.018, .008)], side=(0, 0, 1), j=['w1', 'w1', 'w1'], m=1)
    S.tube([(.018, .075, -.280), (.060, .050, -.345), (.098, .040, -.405)], [(.030, .020), (.042, .014), (.020, .008)], side=(1, 0, .4), j='ta', k=.03, m=1)
    p = S.part(.0085, 2300, e=.018, res=.03, dens=lambda P: .8 * sstep(.36, .40, P[:, 1]) + .4 * sstep(.20, .24, P[:, 0])); wob = lambda P: .009 * np.sin(P[:, 0] * 52) + .006 * np.sin(P[:, 2] * 47)
    p.cut(lambda P, N: np.maximum(P[:, 1] - (.150 + .17 * sstep(.02, .17, P[:, 2]) + wob(P)), P[:, 0] - .30), 'cream', ['base']); p.cut(lambda P, N: np.maximum(np.sqrt((P[:, 0] / .125) ** 2 + ((P[:, 1] - .385) / .085) ** 2) - 1, .20 - P[:, 2]), 'cream', ['base'])
    p.cut(lambda P, N: np.maximum(np.sqrt((P[:, 0] / .086) ** 2 + ((P[:, 2] - .165) / .120) ** 2) - 1 + 1.2 * wob(P) * 10, .478 - P[:, 1]), 'dark', ['base', 'cream'])   # a cap, a size too small
    A = Animal('sealpup', rig(('body', '', (0, .19, .02)), ('rump', 'body', (0, .17, -.12)), ('neck', 'body', (0, .27, .125)), ('head', 'neck', (0, .345, .155)), ('k1', 'head', tuple(EYE - A3(OUT) * .016)), ('w1', 'body', (.155, .120, .115)), ('ta', 'rump', (0, .09, -.27))), dict(PAL), small=1, out=[round(float(v), 4) for v in unit(A3(OUT))])   # out: which way a lid has to come to cover the eye
    A.add(p, eye(S, EYE, OUT, .0330, ('iris', 'iris2'), ry=.0345, white='ring', pupil='big', lid=.06, droop=.10, look=(.06, 0), size=.90, lash=.08, lidj='k1', lidc='cream', glint=1.25, lift=.0011, rim=.08))
    beak(A, S, [(0, .408, .285), (0, .400, .375), (0, .380, .480), (0, .352, .570), (0, .338, .598)])
    A.add(decal(S, (.118, .392, .232), (.9, -.05, .5), (0, 1, 0), oval(.026, .013), 'blush', .0012, 2, j='head'))
    A.add(row(S, [(.020, .545, .150), (.055, .535, .130)], 2, (.10, .75, -.75), .125, .0165, 'dark', j='head', bend=(.02, -.30, 0), th=.5, clear=.02, jag=.3))
    A.add(row(S, [(.128, .400, .160), (.138, .372, .120), (.110, .350, .070)], 3, lambda t: (.8 - .4 * t, -.55, -.5), .080, .028, 'down', j='head', bend=(0, -.2, 0), jag=.2))
    A.add(row(S, [(.012, .300, .272), (.070, .295, .255), (.125, .280, .205)], 4, lambda t: (.30 * t, -1, .35 - .3 * t), .105, .030, 'cream', j='neck', bend=(0, 0, -.15), jag=.25, alt='down'))
    A.add(row(S, [(.060, .375, -.020), (.130, .335, -.030), (.180, .265, -.040)], 3, lambda t: (.2 + .3 * t, -.05 - .4 * t, -1), .110, .030, 'down', bend=(0, -.3, 0), jag=.2, alt='down2')); A.add(row(S, [(.045, .300, -.150), (.105, .245, -.160)], 2, (.25, -.15, -1), .115, .028, 'down2', j='rump', bend=(0, -.25, 0), jag=.2, alt='down'))
    A.add(tuft(S, (.0, .175, -.262), (0, .75, -.8), .080, .024, 'down', j='ta', th=.6, mir=False))
    for i, (x, y, z, a) in enumerate([(.300, .016, .095, .30), (.302, .018, .120, .80), (.290, .022, .145, 1.25)]): A.add(tuft(S, (x, y, z), (math.sin(a), -.05, -math.cos(a) * .9), .058 - i * .006, .0145, 'flip2', j='w1', n=(0, 1, 0), th=.34, bend=(0, -.05, 0), sink=.6, clear=0))
    A.save()
def beak(A, S, C, j='head', mir=False, side=(1, 0, 0)):
    """Deep at the root, straight as a ruler, and blunt, with a dark end like something dipped in ink."""
    up = unit(np.cross(unit(A3(C[-1]) - A3(C[0])), A3(side))); up = up if up[1] > -.2 else -up; T = lambda t, a: 'tip' if t > .80 else 'beak'
    a = sweep([tuple(A3(c) + up * .007) for c in C], [(.052, .040), (.040, .031), (.027, .022), (.016, .014), (.004, .004)], side=side, seg=10, sub=3, j=j, mir=mir, cols=T, n=2.3); D = [A3(c) - up * (.022 - .004 * i) for i, c in enumerate(C)]; D[-1] = A3(C[-1]) - unit(A3(C[-1]) - A3(C[-2])) * .022 - up * .009
    b = sweep([tuple(c) for c in D], [(.046, .024), (.034, .019), (.022, .013), (.012, .008), (.003, .003)], side=side, seg=10, sub=3, j=j, mir=mir, cols=lambda t, q: 'tip' if t > .84 else 'beak2', n=2.3); A.add(a, b)
def loaf():
    S = Sculpt('base', soft=.05, k=.07, j='body'); S.ell((.015, .128, -.02), (.262, .136, .325), n=2.4).ell((.035, .105, -.13), (.235, .112, .225), k=.05).ell((.050, .150, .130), (.170, .135, .150), k=.06)
    H, Q0, Q1 = A3([.052, .290, .185]), A3([-.030, .285, .112]), A3([-.292, .176, -.140]); D = unit(Q1 - Q0); R = unit(A3([D[2], 0, -D[0]])); R = R if R[0] < 0 else -R; S.set(j='head', k=.045).ell(tuple(H), (.134, .118, .134), rot=(0, 40, 0))    # R: the side of the face that looks out
    OUT = unit(R * .86 + A3([0, .40, 0]) + D * .16); EYE = S.shoot((H + D * .056 + A3([0, .010, 0]) + OUT * .5)[None], (-OUT)[None])[0]; S.ell(tuple(EYE - OUT * .018), (.036, .034, .036), k=.02)
    S.set(col='flip', k=.022, j='w1').tube([(-.225, .120, .085), (-.292, .126, .000), (-.330, .150, -.090), (-.312, .178, -.170), (-.262, .200, -.225)], [(.048, .028), (.064, .024), (.066, .018), (.052, .014), (.020, .008)], side=(-.15, 1, 0)); S.tube([(.10, .050, -.310), (.165, .036, -.345), (.235, .030, -.335)], [(.040, .022), (.052, .016), (.020, .008)], side=(.4, 0, 1), j='rump')
    p = S.part(.0092, 3500, e=.020, res=.032, whole=True, dens=lambda P: .6 * sstep(.23, .29, P[:, 1]) + .4 * sstep(-.25, -.28, P[:, 0])); wob = lambda P: .008 * np.sin(P[:, 0] * 45) + .006 * np.sin(P[:, 2] * 41 + 1); q = lambda P: P - H
    p.cut(lambda P, N: P[:, 1] - (.075 + wob(P)), 'cream', ['base']); p.cut(lambda P, N: np.maximum(np.maximum(-(q(P) @ R) + .012, -(q(P) @ D) - .020) + .6 * wob(P), .228 - P[:, 1]), 'cream', ['base'])
    p.cut(lambda P, N: np.maximum(np.sqrt(((q(P) @ D + .035) / .100) ** 2 + ((q(P) @ R - .006) / .084) ** 2) - 1 + 5 * wob(P), .350 - P[:, 1]), 'dark', ['base', 'cream'])
    A = Animal('puploaf', rig(('body', '', (0, .02, 0)), ('rump', 'body', (0, .09, -.20)), ('neck', 'body', (.02, .16, .12)), ('head', 'neck', (.05, .215, .175)), ('k1', 'head', tuple(EYE - OUT * .016)), ('w1', 'body', (-.225, .120, .085))), dict(PAL), small=1, out=[round(float(v), 4) for v in OUT]); A.bones = [b if b[0] not in ('k2', 'w2') else (b[0], b[1], (-.9, 0., 0.)) for b in A.bones]
    A.add(p); A.add(flat_(eye(S, EYE, OUT, .0330, ('iris', 'iris2'), ry=.0335, up=(0, 1, 0), white='ring', pupil='big', lid=.10, droop=.10, size=.90, lash=.10, lidj='k1', lidc='cream', glint=1.2, lift=.0011, rim=.08)))
    beak(A, S, [tuple(Q0 + (Q1 - Q0) * a + A3([-b * .55, b, b * .25])) for a, b in ((-.08, 0), (.24, .016), (.55, .018), (.88, .004), (.97, 0))], side=tuple(unit(np.cross(D, R))))
    for x, y, z, d, L, w, c, j in [(.075, .392, .215, (.55, .6, .6), .12, .018, 'dark', 'head'), (.035, .398, .220, (.10, .8, .7), .090, .016, 'dark', 'head'), (.170, .300, .190, (.7, -.7, -.1), .075, .030, 'down', 'head'), (.140, .270, .270, (.45, -.8, .45), .070, .028, 'down', 'head'), (.225, .195, .020, (.7, -.5, -.6), .10, .034, 'down', 'body'), (.150, .250, -.060, (.45, -.1, -1), .11, .034, 'down', 'body'), (.030, .262, -.110, (.1, -.05, -1), .12, .036, 'down', 'body'), (.170, .200, -.190, (.45, -.35, -1), .11, .034, 'down2', 'body'), (-.080, .245, -.200, (-.15, -.2, -1), .11, .034, 'down2', 'body'), (.050, .205, -.285, (.15, -.6, -1), .09, .032, 'down', 'rump')]: A.add(tuft(S, (x, y, z), d, L, w, c, j=j, bend=(0, -.25, 0), th=.4, mir=False, line=.6))
    for x, y, z, d in [(-.262, .206, -.232, (.55, .42, -1)), (-.280, .186, -.236, (.25, .1, -1)), (-.244, .216, -.214, (.9, .5, -.7))]: A.add(tuft(S, (x, y, z), d, .060, .0150, 'flip2', j='w1', n=(-1, .4, -.2), th=.34, bend=(.1, -.05, 0), sink=.5, clear=0, mir=False))
    A.save()
def make(): awake(); loaf()
