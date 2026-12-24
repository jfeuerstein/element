"""The bell owl: it sits on roofs with wings and tail folded round it in layers, so that the whole bird has the shape of a bell, and rings like one."""
from kit import *
EYE = A3([.0475, .5560, .1000]); OUT = (.36, .02, .93); TAIL = [(0, .215, -.090), (0, .130, -.165), (0, .060, -.250), (0, .015, -.345), (0, .0, -.440), (0, .012, -.500)]
def make():
    S = Sculpt('base', soft=.022, k=.035); S.tube([(0, .150, .0), (0, .195, .002), (0, .275, .005), (0, .365, .008), (0, .440, .010), (0, .490, .010)], [(.158, .150), (.148, .140), (.122, .117), (.106, .102), (.096, .092), (.080, .078)], side=(1, 0, 0)).ell((0, .040, 0), (.24, .100, .24), op='s', k=.02)
    S.set(j='head', k=.03).ell((0, .555, .016), (.118, .098, .102)).ell((0, .600, .000), (.080, .070, .075)).ell(EYE - A3([.002, 0, .012]), (.0520, .0540, .0230), rot=(0, 22, 0), k=.018, m=1)
    S.tube([(0, .545, .108), (0, .524, .132), (0, .500, .127)], [(.0100, .009), (.0088, .009), (.0020, .002)], col='beak', k=.006)
    FC, FR = A3([.0470, .5480]), .0660; arc = [S.shoot(A3([[FC[0] + FR * math.cos(a), FC[1] + FR * 1.02 * math.sin(a), .3]]), (0, 0, -1))[0] for a in np.linspace(1.95, -2.05, 15)]; S.groove(arc, .0085, -.0052, m=True, sub=2)          # the raised edge of the disc
    S.set(col='foot', k=.006).tube([(.048, .135, .010), (.050, .070, .014), (.050, .026, .018)], [.0135, .0125, .0125], j='b1', m=1)
    for a, L in ((-30, .060), (4, .066), (36, .058), (180, .036)): d = A3([math.sin(math.radians(a)), 0, math.cos(math.radians(a))]); c = A3([.050, .015, .018]); S.tube([c, c + d * L * .6 + [0, .004, 0], c + d * L - [0, .006, 0]], [.0125, .0110, .0050], j='b1', m=1, sub=3)
    S.set(col='base', k=.03).tube(TAIL, [(.055, .045), (.046, .040), (.042, .037), (.040, .035), (.034, .030), (.006, .006)], j=['ta', 'ta', 'tb', 'tb', 'tc'])
    p = S.part(.0050, 3600, e=.009, res=.017, dens=lambda P: .75 * sstep(.47, .50, P[:, 1]) * sstep(.02, .06, P[:, 2]) + .4 * sstep(.05, .03, P[:, 1])); on = ['base']; T = A3(TAIL); al = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(T, axis=0), axis=1))]); C = spline(T, 10); ca = np.interp(np.linspace(0, 5, len(C)), np.arange(6), al); s = lambda P: ca[np.argmin(((P[:, None] - C[None]) ** 2).sum(2), 1)] + ((P - C[np.argmin(((P[:, None] - C[None]) ** 2).sum(2), 1)]) * unit(np.gradient(C, axis=0))[np.argmin(((P[:, None] - C[None]) ** 2).sum(2), 1)]).sum(1)
    p.cut(lambda P, N: np.maximum(np.min([np.abs(s(P) - c) - .0165 for c in (.125, .200, .275, .350)], 0), P[:, 2] + .120 - 9 * (P[:, 1] > .22)), 'dark', on); p.cut(lambda P, N: np.maximum(.412 - s(P), P[:, 2] + .3), 'dark', on)
    p.cut(lambda P, N: np.maximum(np.maximum(np.abs(P[:, 0]) - (.094 + .13 * np.maximum(0, .33 - P[:, 1]) - .12 * np.maximum(0, P[:, 1] - .36) + .010 * np.sign(np.sin(P[:, 1] * 95))), .02 - P[:, 2]), np.maximum(P[:, 1] - .505, .185 - P[:, 1])), 'cream', on)
    fd = lambda P, r: np.minimum(np.hypot(np.abs(P[:, 0]) - FC[0], (P[:, 1] - FC[1]) / 1.02) - r, np.maximum(np.abs(P[:, 0]) - .040, np.abs(P[:, 1] - .536) - .056)); p.cut(lambda P, N: np.maximum(fd(P, .0700), .02 - P[:, 2]), 'wing', ['base', 'cream']); p.cut(lambda P, N: np.maximum(fd(P, .0625), .02 - P[:, 2]), 'cream', ['wing'])
    p.cut(lambda P, N: np.maximum(np.maximum(np.hypot(np.abs(P[:, 0]) - .0475, P[:, 1] - .5555) - .0435, .02 - P[:, 2]), .0135 - np.abs(P[:, 0])), 'cream2', ['cream'])
    W = Sculpt('wing', j='w1', k=.02, soft=.02); W.tube([(.096, .455, .012), (.122, .400, .002), (.136, .320, -.012), (.150, .235, -.035)], [(.030, .040), (.026, .064), (.022, .060), (.008, .020)], side=(1, .3, 0)); w = W.part(.0050, 650, e=.009, whole=False)
    A = Animal('bellowl', rig(('body', '', (0, .165, 0)), ('head', 'body', (0, .485, .010)), ('k1', 'head', tuple(EYE - A3(OUT) * .020)), ('e1', 'head', (.066, .620, .040)), ('w1', 'body', (.100, .440, .005)), ('b1', '', (.048, .120, .010)), ('ta', 'body', (0, .20, -.105)), ('tb', 'ta', (0, .060, -.250)), ('tc', 'tb', (0, .0, -.440))),
        dict(base=0xb98242, cream=0xf8ead0, cream2=0xe9d6b0, cream3=0xc9a678, dark=0x5c3626, wing=0x9c6234, wing1=0xb57840, wing2=0x7d4a2a, beak=0xe0932f, foot=0xd98d33, ink=0x2a1a16, light=0xffffff, white=0xfff4d8, iris=0xd8902c, iris2=0xa9651c), sole=dict(b=[0, .03]), small=1)
    A.add(p, w, eye(S, EYE, OUT, .0265, ('iris', 'iris2'), ry=.0265, pupil='round', lid=.045, droop=.0, lidj='k1', lidc='cream2', lift=.0009, rim=.16, glint=.85, lash=.10))
    for i, (y, z, L) in enumerate([(.315, -.070, .165), (.300, -.050, .180), (.290, -.026, .180), (.285, .000, .165), (.290, .024, .140)]): A.add(tuft(W, (.150, y, z), (.16, -1, -.20 - .10 * (4 - i) * .3), L, .0225, 'wing2', bend=(.05, 0, -.05), j='w1', th=.22, pk=.5, rows=4, tip='dark', two=True))
    for i in range(4): A.add(tuft(W, (.150, .392 - (i % 2) * .012, .034 - i * .027), (.12, -1, -.22), .105, .0215, ('wing1', 'wing')[i % 2], j='w1', th=.22, pk=.5, rows=4, tip='wing2', two=True))
    # rows of feathers round the disc, laid like the spokes of a wheel
    for r0, r1, m, off in ((.0405, .0505, 11, 0.), (.0530, .0610, 12, .5)):
        for i in range(m):
            a = 1.75 - (i + off) * (3.75 / m); d = A3([math.cos(a), 1.02 * math.sin(a), 0]); q = [S.shoot(A3([[FC[0] + d[0] * r, FC[1] + d[1] * r, .3]]), (0, 0, -1))[0] for r in (r0, r1)]; A.add(stroke(S, [tuple(x) for x in q], .0056, 'wing1' if r0 > .05 else 'cream3', lift=.0011, sub=2, ends=(.25, .9), j='head'))
    # the bell: three layers of broad round feathers from the waist down, each lying over the next, the lowest standing a little out
    for y, r, m, L, w, off, cs, tip, fl in ((.176, .146, 9, .098, .0370, .0, ('wing2', 'wing2'), 'dark', .34), (.222, .134, 8, .104, .0360, .5, ('wing1', 'cream2'), 'wing2', .27), (.282, .120, 7, .100, .0340, .0, ('base', 'cream'), 'wing1', .20)):
        for i in range(m):
            a = (i + off) * np.pi / (m - (0 if off else 1)); s_, c_ = math.sin(a), math.cos(a); A.add(tuft(S, (r * s_ + 1e-4, y, r * c_), (fl * s_, -1, fl * c_), L * (1 + .06 * (i % 2)), w, cs[1] if a < .85 else cs[0], j='body', th=.20, pk=.6, rows=4, base=.80, tip=tip, sink=.2, clear=.03, two=True, mir=abs(s_) > .02))
    # a mantle of long feathers down the back
    for y, r, k, L, c in ((.300, .128, 4, .135, 'wing'), (.385, .108, 4, .135, 'wing1'), (.455, .098, 3, .120, 'wing')):
        for i in range(k): a = 1.95 + (i + (.5 if k == 3 else 0)) * (np.pi - 1.98) / 3.4; A.add(tuft(S, (r * math.sin(a), y, r * math.cos(a)), (.30 * math.sin(a), -1, .30 * math.cos(a)), L, .0330, c, j='body', th=.22, pk=.5, rows=4, tip='dark' if c == 'wing' else 'wing2', clear=.03))
    # three rows of marks on the breast
    for y, n, x0 in ((.425, 1, .026), (.375, 2, .0), (.322, 2, .028), (.268, 3, .0)):
        for i in range(n): x = x0 + i * .054; z = .10 + .03; q = S.shoot(A3([[x, y, .3]]), (0, 0, -1))[0]; A.add(stroke(S, [tuple(q + [-.017, .010, 0]), tuple(q + [0, -.008, .001]), tuple(q + [.017, .010, 0])], .0085, 'wing1', lift=.0012, sub=3, ends=(.2, .2), mir=x > .01, j='body'))
    # the crown and the nape: short feathers in rows, each with a darker tip
    for y, z, r, m, L, off in ((.628, -.030, .070, 3, .060, .4), (.590, .0, .108, 4, .066, .0), (.545, .006, .116, 4, .064, .5)):
        for i in range(m): a = 1.55 + (i + off) * 1.6 / (m - .5); A.add(tuft(S, (r * math.sin(a), y, z + r * math.cos(a) * .92), (.42 * math.sin(a), -1, .42 * math.cos(a)), L, .0230, ('base', 'wing1')[i % 2], j='head', th=.22, pk=.55, rows=3, tip='wing', clear=.03, two=False))
    for x, z in ((.0, .055), (.030, .040), (.022, -.005), (.052, .005)): q = S.shoot(A3([[x, .8, z]]), (0, -1, 0))[0]; A.add(stroke(S, [tuple(q + [0, 0, .014]), tuple(q), tuple(q - [0, 0, .018])], .0075, 'wing', lift=.0012, sub=2, ends=(.15, .5), mir=x > .005, j='head'))
    # pale brows that rise and fall in a quiet curve, and two short tufts laid back from them
    for x, y, d, L, w, c in ((.012, .592, (.45, .90, -.05), .048, .0110, 'cream'), (.034, .610, (.88, .48, -.15), .052, .0115, 'cream'), (.062, .616, (.98, .10, -.40), .046, .0105, 'cream')): z = S.shoot(A3([[x, y, .3]]), (0, 0, -1))[0]; A.add(tuft(S, tuple(z), d, L, w, c, j='head', th=.35, pk=.35, rows=3, sink=.1, clear=.03, bend=(0, -.10, 0)))
    A.add(tuft(S, (.062, .634, .050), (.52, .80, -.50), .100, .0190, 'wing', bend=(.10, -.16, -.20), j='e1', n=(-.2, .5, 1), th=.45, pk=.3, clear=.03, tip='dark'), tuft(S, (.072, .632, .030), (.62, .70, -.62), .080, .0180, 'wing1', bend=(.10, -.18, -.18), j='e1', n=(-.2, .5, 1), th=.45, pk=.3, clear=.03))
    A.add(row(S, [(.012, .470, .098), (.050, .474, .085), (.082, .480, .050)], 3, lambda t: (.3 * t, -1, .25 - .2 * t), .062, .0205, 'cream2', j='head', jag=.1, bend=(0, 0, -.1)), row(S, [(.104, .520, .055), (.112, .515, .015), (.100, .505, -.035)], 3, lambda t: (.45, -1, -.3 * t), .065, .0220, 'wing1', j='head', jag=.1, bend=(-.1, 0, 0)))
    A.save()
