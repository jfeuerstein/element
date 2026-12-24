"""The crane that crosses the sky over the harbour: a white bird with the long flowing tail of a pond fish. It is seen from below and far off, so it is all outline."""
from kit import *
def make():
    S = Sculpt('base', soft=.02, k=.03); S.tube([(0, .005, .16), (0, .0, .08), (0, -.004, -.02), (0, .002, -.13), (0, .008, -.22)], [(.040, .042), (.064, .066), (.070, .072), (.048, .046), (.018, .014)])
    S.set(j='neck').tube([(0, .010, .12), (0, -.012, .215), (0, -.002, .315), (0, .030, .405), (0, .042, .435)], [(.046, .048), (.028, .031), (.0215, .024), (.0215, .024), (.022, .024)], col='base', k=.03)
    S.set(j='head').ell((0, .046, .455), (.0275, .0285, .040), k=.012).tube([(0, .044, .480), (0, .036, .545), (0, .028, .625)], [(.0135, .0130), (.0085, .0080), (.0018, .0018)], col='beak', k=.004)
    S.set(col='leg', j='leg', k=.008).tube([(.020, -.030, -.10), (.024, -.024, -.22), (.024, -.012, -.33), (.024, -.012, -.45)], [.016, .0085, .0095, .0060], m=1).tube([(.024, -.012, -.45), (.034, -.015, -.52)], [.0055, .0035], sub=2, m=1).tube([(.024, -.012, -.45), (.016, -.016, -.525)], [.0055, .0035], sub=2, m=1)
    S.set(col='base', j='w1', k=.03).tube([(.035, .025, .060), (.16, .050, .110), (.30, .056, .125), (.42, .058, .125), (.54, .054, .095)], [(.040, .026), (.030, .021), (.024, .018), (.021, .015), (.010, .007)], side=(0, 0, 1), j=['w1', 'w1', 'w1b', 'w1b'], m=1)
    p = S.part(.0050, 3200, e=.010, res=.016, dens=lambda P: .8 * sstep(.38, .42, P[:, 2]))
    on = ['base']; p.cut(lambda P, N: np.maximum(np.maximum(.395 - P[:, 2], .058 - P[:, 1] - .25 * (P[:, 2] - .44)), np.abs(P[:, 0]) - .03), 'crown', on)
    p.cut(lambda P, N: np.maximum(np.maximum(np.abs(P[:, 2] - .30) - .135, P[:, 0] - .06), (P[:, 1] - np.interp(P[:, 2], [.215, .315, .405, .44], [-.010, -.002, .030, .040])) * 1. + .10 * (P[:, 2] - .33) - .004), 'dark', on)
    EY = A3([.0215, .050, .468]); OUT = (.93, .06, .34)
    A = Animal('crane', rig(('body', '', (0, 0, 0)), ('neck', 'body', (0, .005, .13)), ('head', 'neck', (0, .034, .415)), ('w1', 'body', (.045, .028, .065)), ('w1b', 'w1', (.300, .056, .125)), ('w1c', 'w1b', (.530, .055, .098)), ('leg', 'body', (0, -.02, -.10)), ('ta', 'body', (0, .008, -.17)), ('tb', 'ta', (0, .010, -.36)), ('tc', 'tb', (0, .010, -.54))),
        dict(base=0xf7f3ea, soft=0xd3dde2, dark=0x35505f, tip=0x2c3440, crown=0xe0512f, beak=0xe0a23c, leg=0x3a3f4a, fin=0x4fa3ae, fin2=0x8fd0cc, fin3=0x2f7385, ink=0x241c22, light=0xffffff), small=1)
    A.add(p, decal(S, EY, OUT, (0, 1, 0), oval(.0105, .0085, 12, tilt=-8), 'ink', .0008, 1, j='head'), decal(S, EY + A3([0, .0022, .003]), OUT, (0, 1, 0), oval(.0026, .0026, 6), 'light', .0014, 1, j='head'), stroke(S, [(.0125, .043, .490), (.0085, .0345, .545), (.004, .029, .59)], .0030, lift=.0006, j='head', ends=(1, 0)))
    # feathers: a short row over a long one on the arm, then the open hand with its dark fingers
    N = A3([0, 1, .0]); top = lambda x: .034 + .045 * math.sin(min(1, x / .62) * 1.7)
    def quill(x, z, a, L, w, c, y=0., j='w1', tip=None, th=.13, line=1.): d = A3([math.sin(a), -.035 * math.cos(a), -math.cos(a)]); return tuft(S, (x, top(x) + y, z), d, L, w, c, bend=(0, -.02, 0), j=j, n=(0, 1, 0), th=th, pk=.55, base=.62, tip=tip, calm=.75, sink=0, clear=0, rows=5, line=line, two=True)
    for i in range(7): x = .075 + i * .062; A.add(quill(x, .085 + .03 * math.sin(x * 5), .02 + i * .045, .250 - .008 * abs(i - 2), .042, 'base' if i % 2 else 'soft', -.010, 'w1' if x < .30 else 'w1b', 'soft' if i < 2 else 'tip'))
    for i in range(5): x = .095 + i * .078; A.add(quill(x, .098 + .03 * math.sin(x * 5), .05 + i * .05, .125, .050, 'base', .009, 'w1' if x < .30 else 'w1b', th=.10, line=.7))
    for i in range(8): t = i / 7; a = .42 + t * 1.12; A.add(quill(.475 + .062 * t ** .7, .118 - .020 * t, a, .315 + .135 * math.sin(t * 2.3), .0265, 'base', -.004 - .002 * i, 'w1c', 'tip', th=.14))
    # the tail: two long fins that wave behind it, with rays
    for s, mir in ((1, True),):
        Q = ring_([(0, .022), (.10, .040), (.24, .062), (.40, .088), (.56, .118), (.50, .060), (.60, .028), (.46, .008), (.30, -.012), (.12, -.016)], 5); 
        f = panel(Q, .030, 'fin', [(lambda x, y: .30 - x + 1.1 * y, 'fin2', None)]); fn = lambda x, y: (.006 + y * .92 + x * .05, .010 + y * .30 - .05 * x * x + .012 * math.sin(x * 11), -.165 - x); jf = lambda P: (lambda u: {'ta': 1 - sstep(.10, .24, u), 'tb': sstep(.10, .24, u) * (1 - sstep(.28, .42, u)), 'tc': sstep(.28, .42, u)})(-P[:, 2] - .16)
        A.add(bent(f, fn, .004, jf), rays([[(.04, .012), (.25, .045), (.54, .105)], [(.04, .008), (.25, .028), (.48, .062)], [(.04, .003), (.25, .010), (.56, .026)]], fn, .0065, 'fin3', .004, jf))
    A.save()
