"""The fox-hen: a fat hen with a fox's face, ears and brush. It holds the brush up the way a cock holds his tail."""
from kit import *
TAIL = [(0, .325, -.135), (0, .385, -.225), (0, .480, -.285), (0, .585, -.285), (0, .680, -.240), (0, .748, -.140)]
EYE = A3([.0455, .500, .196]); OUT = (.74, .12, .66)
def make():
    S = Sculpt('base', soft=.016, k=.035); S.ell((0, .262, -.012), (.112, .112, .150), rot=(-12, 0, 0)).ell((0, .272, .060), (.100, .108, .098)).tube([(0, .30, -.08), (0, .345, -.165)], [(.062, .058), (.040, .036)], k=.04)
    S.set(j='neck').tube([(0, .315, .075), (0, .385, .118), (0, .445, .138)], [(.080, .080), (.062, .062), (.052, .054)], k=.04)
    S.set(j='head', k=.018).ell((0, .487, .150), (.070, .061, .066)).ell((.034, .462, .165), (.040, .034, .042), m=1).tube([(0, .474, .195), (0, .462, .240), (0, .458, .274)], [(.036, .030), (.022, .019), (.012, .011)], k=.020).tube([(0, .448, .190), (0, .441, .232), (0, .443, .254)], [(.028, .014), (.017, .009), (.009, .005)], col='cream', k=.006).ell((0, .467, .280), (.0125, .0100, .0095), col='nose', k=.003)
    S.ell(EYE - A3([.003, .001, .003]), (.0205, .0215, .021), rot=(0, 40, 0), k=.010, m=1)
    S.set(col='base', k=.022).tube([(.048, .245, -.005), (.060, .190, .024), (.060, .135, -.012), (.058, .108, -.026)], [(.040, .052), (.043, .046), (.027, .027), (.0135, .0135)], j=['b1', 'b1l', 'b1l'], m=1)
    S.set(col='leg', k=.004).tube([(.058, .125, -.020), (.058, .108, -.026), (.058, .062, -.010), (.058, .020, .006)], [.0110, .0125, .0095, .0110], j='b1m', m=1)
    for a, L in ((-34, .058), (0, .066), (34, .058), (180, .034)): d = A3([math.sin(math.radians(a)), 0, math.cos(math.radians(a))]); c = A3([.058, .0125, .008]); S.tube([c, c + d * L * .6 + [0, .003, 0], c + d * L - [0, .003, 0]], [.0105, .0090, .0068], j='b1p', m=1, sub=3)
    S.set(col='base', k=.03).tube(TAIL, [(.034, .034), (.056, .056), (.082, .080), (.088, .085), (.066, .064), (.003, .003)], j=['ta', 'ta', 'tb', 'tb', 'tc'])
    p = S.part(.0045, 4200, e=.007, res=.013, dens=lambda P: .9 * sstep(.44, .46, P[:, 1]) * sstep(.10, .14, P[:, 2]) + .7 * sstep(.04, .02, P[:, 1]))
    on = ['base']; T = A3(TAIL); al = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(T, axis=0), axis=1))]); C = spline(T, 12); ca = np.interp(np.linspace(0, 5, len(C)), np.arange(6), al)
    s = lambda P: ca[np.argmin(((P[:, None] - C[None]) ** 2).sum(2), 1)]; ang = lambda P, N: np.arctan2(N[:, 0], N[:, 2] * .7 + N[:, 1] * .7)
    zz = lambda x, n: np.abs(((x * n / (2 * np.pi)) % 1) - .5) * 4 - 1
    tail = lambda P: P[:, 2] + .150
    def sm(P): i = np.argsort(((P[:, None] - C[None]) ** 2).sum(2), 1)[:, :2]; a, b = C[i[:, 0]], C[i[:, 1]]; d = b - a; t = np.clip(((P - a) * d).sum(1) / np.maximum((d * d).sum(1), 1e-9), -1, 1); return ca[i[:, 0]] + (ca[i[:, 1]] - ca[i[:, 0]]) * t
    p.cut(lambda P, N: np.maximum(.345 + .020 * zz(ang(P, N), 7) - sm(P), tail(P)), 'cream', on); p.cut(lambda P, N: np.maximum(.675 - P[:, 1], P[:, 2] + .02), 'cream', on); p.cut(lambda P, N: np.maximum(.285 + .016 * zz(ang(P, N) + .4, 7) - sm(P), tail(P)), 'dark', on)
    p.cut(lambda P, N: np.maximum(np.abs(P[:, 0]) - (.070 - .30 * np.maximum(0, .26 - P[:, 1]) - .10 * np.maximum(0, P[:, 1] - .30)), np.maximum(.035 - P[:, 2], np.maximum(P[:, 1] - .43, .165 - P[:, 1]))), 'cream', on)
    p.cut(lambda P, N: np.maximum(P[:, 1] - (.476 - .10 * np.maximum(0, P[:, 2] - .20) - .55 * np.maximum(0, .165 - P[:, 2])), .125 - P[:, 2]), 'cream', on)

    # wings folded along the side: three rows of feathers
    W = Sculpt('wing', j='w1', k=.02, soft=.02); W.tube([(.088, .322, .070), (.108, .300, .005), (.106, .272, -.065), (.084, .262, -.135)], [(.020, .040), (.024, .060), (.019, .048), (.007, .014)], side=(1, .25, 0)); w = W.part(.0045, 700, e=.008, whole=False)
    A = Animal('foxhen', rig(('body', '', (0, .27, 0)), ('neck', 'body', (0, .335, .085)), ('head', 'neck', (0, .445, .140)), ('e1', 'head', (.040, .530, .135)), ('k1', 'head', tuple(EYE - A3(OUT) * .010)), ('w1', 'body', (.085, .315, .060)), ('b1', 'body', (.050, .245, -.005)), ('b1l', 'b1', (.060, .190, .030)), ('b1m', 'b1l', (.058, .108, -.026)), ('b1p', 'b1m', (.058, .018, .006)), ('ta', 'body', (0, .335, -.135)), ('tb', 'ta', (0, .480, -.285)), ('tc', 'tb', (0, .630, -.270))),
        dict(base=0xdb7430, cream=0xf8ead0, cream2=0xe8d0a8, dark=0x54291f, wing=0xb64d22, wing2=0x8a3519, leg=0x3b2626, nose=0x2a181a, ink=0x2a1518, light=0xffffff, white=0xfff6de, iris=0xf0b030, iris2=0xb8661c, pink=0xe7a890), sole=dict(b=[0, .020]), small=1)
    A.add(p, w, eye(S, EYE, OUT, .0165, ('iris', 'iris2'), ry=.0180, white='white', pupil='round', lid=.08, droop=.07, look=(.12, .02), lidj='k1', lift=.0006, size=.90, rim=.12))
    for i, (y, z, L, c) in enumerate([(.292, -.045, .150, 'wing2'), (.276, -.050, .155, 'wing2'), (.258, -.050, .150, 'wing2')]): A.add(tuft(W, (.112, y, z), (.02, -.10 - i * .10, -1), L, .0195, c, bend=(-.10, .10, 0), j='w1', th=.22, pk=.5, rows=4, tip='dark', two=True))
    for i in range(4): A.add(tuft(W, (.118, .318 - i * .021, .012 - i * .004), (.02, -.18 - i * .10, -1), .098, .0190, 'wing' if i % 2 else 'wing1', bend=(-.05, .05, 0), j='w1', th=.22, pk=.5, rows=4, tip='wing2', two=True))
    A.pal['wing1'] = 0xc95c28
    A.add(leaf((.041, .528, .140), (.082, .634, .108), .0335, (.32, .05, 1), cup=.5, th=.22, col='base', inner='cream2', j='e1', tipc='dark', tipt=.62, bend=(.004, 0, 0)))
    A.add(row(S, [(.063, .492, .125), (.070, .466, .135), (.060, .440, .150)], 3, lambda t: (.75, -.35 - .5 * t, -.65), .054, .0225, 'cream', j='head', jag=.1), row(S, [(.012, .398, .172), (.045, .402, .160), (.070, .418, .120)], 3, lambda t: (.45 * t, -1, .25 - .4 * t), .070, .0205, 'cream', j='neck', jag=.2, bend=(0, -.05, -.2)), row(S, [(.0, .345, .172), (.040, .350, .160), (.076, .368, .118)], 3, lambda t: (.45 * t, -1, .25 - .4 * t), .075, .0215, 'cream2', jag=.2, bend=(0, -.05, -.2)))
    A.add(row(S, [(.030, .155, .045), (.075, .160, .035), (.098, .165, -.01), (.070, .160, -.045)], 4, lambda t: (.25, -1, .1 - .3 * t), .052, .0165, 'base', j='b1l', jag=.2, sink=.6))
    A.add(row(S, [(0, .565, .135), (0, .555, .100), (0, .525, .075)], 3, lambda t: (0, .75 - .4 * t, -.8), lambda t: .062 - .008 * t, .0115, 'dark', j='head', jag=0, n=(1, .4, 0), th=.6, mir=True))
    for i, (y, z, a) in enumerate([(.40, -.292, 0), (.44, -.322, 1), (.50, -.358, 0), (.56, -.368, 1)]): A.add(tuft(S, (.030 * a + .004, y, z), (.12 * a, .82, -.62 + i * .10), .092, .024, 'base', j='tb', bend=(0, .1, .22), sink=.8, th=.5))
    A.add(row(S, [(.045, .615, -.318), (.080, .625, -.270), (.050, .625, -.205)], 3, lambda t: (.45, 1, -.4 + .9 * t), .085, .024, 'cream', j='tc', bend=(-.2, 0, .1), sink=.8, th=.5, jag=.2), tuft(S, (.006, .60, -.355), (0, 1, -.42), .10, .026, 'cream', j='tc', bend=(0, 0, .3), sink=.8, th=.5))
    A.add(stroke(S, [(.002, .4495, .268), (.018, .4500, .240), (.031, .4530, .212), (.041, .4600, .196)], .0042, ends=(.6, .1), lift=.0008, j='head'))
    A.save()
