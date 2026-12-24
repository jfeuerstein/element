"""The bell owl: it sits on roofs in the shape of a bell, and rings like one. Rings run down its tail."""
from kit import *
EYE = A3([.0475, .5560, .1000]); OUT = (.36, .02, .93); TAIL = [(0, .215, -.090), (0, .130, -.165), (0, .060, -.250), (0, .015, -.345), (0, .0, -.440), (0, .012, -.500)]
def make():
    S = Sculpt('base', soft=.022, k=.035); S.tube([(0, .150, .0), (0, .195, .002), (0, .275, .005), (0, .365, .008), (0, .440, .010), (0, .490, .010)], [(.158, .150), (.148, .140), (.122, .117), (.106, .102), (.096, .092), (.080, .078)], side=(1, 0, 0)).ell((0, .040, 0), (.24, .100, .24), op='s', k=.02)
    S.tube([(.166 * math.sin(a), .150, .157 * math.cos(a)) for a in np.linspace(0, np.pi, 14)], [(.016, .018)] * 14, side=(0, 1, 0), sub=2, k=.02)
    S.set(j='head', k=.03).ell((0, .555, .016), (.118, .098, .102)).ell((0, .600, .000), (.080, .070, .075)).ell(EYE - A3([.002, 0, .010]), (.0480, .0480, .0240), rot=(0, 22, 0), k=.014, m=1)
    S.tube([(0, .556, .106), (0, .535, .137), (0, .508, .134)], [(.0150, .013), (.0125, .012), (.0020, .002)], col='beak', k=.006)
    S.set(col='foot', k=.006).tube([(.048, .135, .010), (.050, .070, .014), (.050, .026, .018)], [.0135, .0125, .0125], j='b1', m=1)
    for a, L in ((-30, .060), (4, .066), (36, .058), (180, .036)): d = A3([math.sin(math.radians(a)), 0, math.cos(math.radians(a))]); c = A3([.050, .015, .018]); S.tube([c, c + d * L * .6 + [0, .004, 0], c + d * L - [0, .006, 0]], [.0125, .0110, .0050], j='b1', m=1, sub=3)
    S.set(col='base', k=.03).tube(TAIL, [(.055, .045), (.046, .040), (.042, .037), (.040, .035), (.034, .030), (.006, .006)], j=['ta', 'ta', 'tb', 'tb', 'tc'])
    p = S.part(.0050, 3600, e=.009, res=.017, dens=lambda P: .75 * sstep(.47, .50, P[:, 1]) * sstep(.02, .06, P[:, 2]) + .4 * sstep(.05, .03, P[:, 1])); on = ['base']; T = A3(TAIL); al = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(T, axis=0), axis=1))]); C = spline(T, 10); ca = np.interp(np.linspace(0, 5, len(C)), np.arange(6), al); s = lambda P: ca[np.argmin(((P[:, None] - C[None]) ** 2).sum(2), 1)] + ((P - C[np.argmin(((P[:, None] - C[None]) ** 2).sum(2), 1)]) * unit(np.gradient(C, axis=0))[np.argmin(((P[:, None] - C[None]) ** 2).sum(2), 1)]).sum(1)
    p.cut(lambda P, N: np.maximum(np.min([np.abs(s(P) - c) - .0165 for c in (.125, .200, .275, .350)], 0), P[:, 2] + .120 - 9 * (P[:, 1] > .22)), 'dark', on); p.cut(lambda P, N: np.maximum(.412 - s(P), P[:, 2] + .3), 'dark', on)
    p.cut(lambda P, N: np.maximum(np.maximum(np.abs(P[:, 0]) - (.080 + .16 * np.maximum(0, .33 - P[:, 1]) - .12 * np.maximum(0, P[:, 1] - .36)), .02 - P[:, 2]), np.maximum(P[:, 1] - .505, .185 - P[:, 1])), 'cream', on)
    fd = lambda P, r: np.minimum(np.hypot(np.abs(P[:, 0]) - .048, (P[:, 1] - .555) * .96) - r, np.maximum(np.abs(P[:, 0]) - .035, np.abs(P[:, 1] - .535) - .050)); p.cut(lambda P, N: np.maximum(fd(P, .0660), .02 - P[:, 2]), 'dark', ['base', 'cream']); p.cut(lambda P, N: np.maximum(fd(P, .0565), .02 - P[:, 2]), 'cream', ['dark']); p.cut(lambda P, N: np.maximum(np.abs(P[:, 0]) - .0135 * sstep(.545, .60, P[:, 1]) - .004, np.maximum(.548 - P[:, 1], .03 - P[:, 2])), 'dark', ['cream', 'dark'])
    # the band round the mouth of the bell
    ang = lambda P: np.arctan2(P[:, 0], P[:, 2]); p.cut(lambda P, N: np.maximum(P[:, 1] - .1645, .10 - P[:, 1]) + 9 * (P[:, 2] < -.19), 'gold', ['base', 'cream'])
    W = Sculpt('wing', j='w1', k=.02, soft=.02); W.tube([(.096, .455, .012), (.122, .400, .002), (.136, .320, -.012), (.150, .235, -.035)], [(.030, .040), (.026, .064), (.022, .060), (.008, .020)], side=(1, .3, 0)); w = W.part(.0050, 650, e=.009, whole=False)
    A = Animal('bellowl', rig(('body', '', (0, .165, 0)), ('head', 'body', (0, .485, .010)), ('k1', 'head', tuple(EYE - A3(OUT) * .020)), ('e1', 'head', (.066, .620, .040)), ('w1', 'body', (.100, .440, .005)), ('b1', '', (.048, .120, .010)), ('ta', 'body', (0, .20, -.105)), ('tb', 'ta', (0, .060, -.250)), ('tc', 'tb', (0, .0, -.440))),
        dict(base=0xb98242, cream=0xf8ead0, cream2=0xe6cda0, dark=0x5c3626, wing=0x9c6234, wing1=0xb57840, wing2=0x7d4a2a, gold=0xe8b04a, beak=0xe0932f, foot=0xd98d33, ink=0x2a1a16, light=0xffffff, white=0xfff4d8, iris=0xf4b533, iris2=0xc97a1c), sole=dict(b=[0, .03]), small=1)
    A.add(p, w, eye(S, EYE, OUT, .0340, ('iris', 'iris2'), ry=.0340, white=None, pupil='round', lid=.10, droop=.10, look=(-.03, 0), lidj='k1', lidc='cream2', lift=.0009, rim=.10, size=1.0, glint=1.1))
    for i, (y, z, L) in enumerate([(.315, -.070, .165), (.300, -.050, .180), (.290, -.026, .180), (.285, .000, .165), (.290, .024, .140)]): A.add(tuft(W, (.150, y, z), (.16, -1, -.20 - .10 * (4 - i) * .3), L, .0225, 'wing2', bend=(.05, 0, -.05), j='w1', th=.22, pk=.5, rows=4, tip='dark', two=True))
    for i in range(4): A.add(tuft(W, (.150, .392 - (i % 2) * .012, .034 - i * .027), (.12, -1, -.22), .105, .0215, ('wing1', 'wing')[i % 2], j='w1', th=.22, pk=.5, rows=4, tip='wing2', two=True))
    # the skirt of the bell, a ring of round feathers
    for i in range(9): a = .16 + i * (np.pi - .32) / 8; A.add(tuft(S, (.165 * math.sin(a), .165, .156 * math.cos(a)), (.24 * math.sin(a), -1, .24 * math.cos(a)), .082 if i % 2 else .096, .0300, ('gold', 'cream2')[i % 2] if False else ('base', 'wing1')[i % 2], j='body', th=.25, pk=.55, rows=4, tip='dark', sink=.3, clear=.02))
    A.add(stroke(S, [(.149 * math.sin(a), .196, .142 * math.cos(a)) for a in np.linspace(0, 2.72, 12)], .0100, 'dark', lift=.0014, sub=2, ends=(1, 1), j='body'))
    # a mantle of long feathers down the back
    for y, r, k, L, c in ((.300, .128, 4, .135, 'wing'), (.385, .108, 4, .135, 'wing1'), (.455, .098, 3, .120, 'wing')):
        for i in range(k): a = 1.95 + (i + (.5 if k == 3 else 0)) * (np.pi - 1.98) / 3.4; A.add(tuft(S, (r * math.sin(a), y, r * math.cos(a)), (.30 * math.sin(a), -1, .30 * math.cos(a)), L, .0330, c, j='body', th=.22, pk=.5, rows=4, tip='dark' if c == 'wing' else 'wing2', clear=.03))
    # three rows of marks on the breast
    for y, n, x0 in ((.425, 1, .026), (.375, 2, .0), (.322, 2, .028), (.268, 3, .0)):
        for i in range(n): x = x0 + i * .054; z = .10 + .03; q = S.shoot(A3([[x, y, .3]]), (0, 0, -1))[0]; A.add(stroke(S, [tuple(q + [-.017, .010, 0]), tuple(q + [0, -.008, .001]), tuple(q + [.017, .010, 0])], .0085, 'wing1', lift=.0012, sub=3, ends=(.2, .2), mir=x > .01, j='body'))
    A.add(tuft(S, (.046, .612, .090), (.80, .62, -.18), .165, .0240, 'dark', bend=(0, .28, -.08), j='e1', n=(-.2, .4, 1), th=.45, pk=.3, clear=.03), tuft(S, (.056, .618, .070), (.72, .85, -.35), .130, .0220, 'wing1', bend=(0, .22, -.05), j='e1', n=(-.2, .4, 1), th=.45, pk=.3, clear=.03))
    A.add(row(S, [(.012, .470, .098), (.050, .474, .085), (.082, .480, .050)], 3, lambda t: (.3 * t, -1, .25 - .2 * t), .062, .0205, 'cream2', j='head', jag=.1, bend=(0, 0, -.1)), row(S, [(.104, .520, .055), (.112, .515, .015), (.100, .505, -.035)], 3, lambda t: (.45, -1, -.3 * t), .065, .0220, 'wing1', j='head', jag=.1, bend=(-.1, 0, 0)))
    A.add(tuft(S, (.0, .668, -.005), (0, 1, -.35), .062, .0200, 'dark', j='head', n=(0, .3, 1), th=.5, mir=False, bend=(0, -.1, -.4), sink=.3, clear=0))
    A.save()
