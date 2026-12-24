"""The lantern crab: a round red crab that has moved into a tall ribbed shell and keeps a light burning behind its little windows."""
from kit import *
EYE = A3([.074, .425, .262]); OUT = (.32, .04, .95)
def make():
    S = Sculpt('base', soft=.022, k=.04); S.ell((0, .230, .045), (.205, .074, .170), n=2.3).ell((0, .215, .165), (.130, .056, .080), k=.05).ell((.105, .245, .130), (.070, .052, .070), k=.05, m=1)
    S.set(k=.012).tube([(.052, .260, .205), (.064, .330, .235), (.073, .395, .252)], [.020, .0155, .019], j='s1', m=1).ell(EYE - A3([.001, .001, .008]), (.0385, .0410, .0385), col='white', j='s1', k=.004, m=1)
    S.set(col='base', k=.016).tube([(.140, .205, .170), (.215, .190, .245), (.262, .212, .325)], [.036, .041, .034], j='w1', m=1).ell((.258, .236, .395), (.066, .054, .092), rot=(0, -10, 14), j='w1', m=1, k=.022)
    S.tube([(.262, .222, .450), (.274, .216, .525), (.236, .216, .590)], [(.036, .032), (.027, .025), (.004, .004)], j='w1', col='tip', k=.016, m=1).tube([(.212, .262, .440), (.188, .270, .510), (.206, .258, .572)], [(.029, .029), (.022, .022), (.004, .004)], j='w1b', col='tip', k=.010, m=1)
    for n, z, a, L in (('a1', .115, .42, 1.), ('d1', .015, -.08, 1.06), ('g1', -.080, -.58, .96)):
        d = A3([math.cos(a), 0, math.sin(a)]); b = A3([.150, .205, z]); k = b + d * .175 * L + [0, .110, 0]; m = b + d * .265 * L + [0, .015, 0]; f = b + d * .315 * L; f[1] = .004
        S.set(col='base', k=.010).tube([b, b + d * .09 * L + [0, .075, 0], k], [.033, .030, .0265], j=n, m=1).tube([k, m, f], [.0270, .0215, .0045], j=n + 'l', m=1).ell(k, (.029, .029, .029), j=n, m=1, k=.006)
    p = S.part(.0062, 4200, e=.012, res=.024, dens=lambda P: .4 * sstep(.33, .36, P[:, 1]) + .4 * sstep(.36, .42, P[:, 2]))
    p.cut(lambda P, N: P[:, 1] - (.196 + .02 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 7)) + 9 * ((P[:, 0] > .24) | (P[:, 2] > .26)), 'pale', ['base']); p.cut(lambda P, N: np.maximum(P[:, 1] - .085 - .012 * np.sin(np.arctan2(N[:, 2], N[:, 0]) * 3), .28 - P[:, 0]), 'dark', ['base'])
    p.cut(lambda P, N: np.min([np.sqrt((P[:, 0] - x) ** 2 + (P[:, 1] - y) ** 2 + (P[:, 2] - z) ** 2) - r for x, y, z, r in [(.150, .285, .125, .016), (.118, .292, .165, .010), (.180, .262, .085, .012), (.262, .290, .385, .017), (.290, .270, .345, .012), (.300, .268, .415, .010), (.060, .275, .195, .009)]], 0), 'spot', ['base']); p.cut(lambda P, N: np.maximum(.2620 + .10 * np.abs(P[:, 0]) - P[:, 2] + 1.2 * np.maximum(0, P[:, 1] - .215) + .6 * np.maximum(0, .215 - P[:, 1]), P[:, 0] - .10) * 0 + 1, 'pale', ['base'])
    # the shell: one tube wound up into a tower, each turn a rib of a paper lantern
    T = Sculpt('shell', soft=.03, k=.012); n = 34; t = np.linspace(0, 1, n); a = -t * 2 * np.pi * 3.05 + 2.4; R = .098 * (1 - t) ** 1.0; r = .152 * (1 - t) ** .92 + .014; y = .345 + .515 * t ** .86; lean = -.060 * t; T.tube([(R[i] * math.sin(a[i]), y[i], -.070 + R[i] * math.cos(a[i]) + lean[i]) for i in range(n)], [(q, q * .92) for q in r], sub=3)
    T.ell((0, .300, -.045), (.150, .085, .150), k=.05); q = T.part(.0075, 2400, e=.018, res=.026, whole=True); at = lambda P: np.arctan2(P[:, 0], P[:, 2] + .070)
    CL = spline([(R[i] * math.sin(a[i]), y[i], -.070 + R[i] * math.cos(a[i]) + lean[i]) for i in range(n)], 4); rl = np.interp(np.linspace(0, n - 1, len(CL)), np.arange(n), r)
    def rib(P, N, at=((.42, .085), (-.12, .085))): d = np.linalg.norm(P[:, None] - CL[None], axis=2) / rl; k = d.argmin(1); u = (P[:, 1] - CL[k, 1]) / rl[k]; return np.maximum(np.min([np.abs(u - c) - w for c, w in at], 0) * rl[k], P[:, 1] - .80)
    q.cut(rib, 'shell2', ['shell']); q.cut(lambda P, N: P[:, 1] - .335 - .012 * np.sin(at(P) * 9), 'rim', ['shell', 'shell2'])
    A = Animal('lanterncrab', rig(('body', '', (0, .24, 0)), ('k1', 's1', tuple(EYE - A3(OUT) * .022)), ('s1', 'body', (.055, .265, .205)), ('w1', 'body', (.140, .205, .170)), ('w1b', 'w1', (.226, .250, .400)), *[(n, 'body', (.150, .205, z)) for n, z in (('a1', .115), ('d1', .015), ('g1', -.080))], *[(n + 'l', n, (.150 + math.cos(a) * .175 * L, .315, z + math.sin(a) * .175 * L)) for n, z, a, L in (('a1', .115, .42, 1.), ('d1', .015, -.08, 1.06), ('g1', -.080, -.58, .96))]),
        dict(base=0xd4543a, pale=0xf1c39a, dark=0x8a2f2a, spot=0xf0b08a, tip=0xf6dcb4, shell=0xf6b04e, shell2=0xd98a35, rim=0x7a4630, glow=0xfff0a8, frame=0x5a3022, ink=0x2a1517, light=0xffffff, white=0xfdf6e6, iris=0x3a2024, iris2=0x241318), small=1)
    A.add(p, q, eye(S, EYE, OUT, .0290, ('iris', 'iris2'), ry=.0310, white=None, pupil='round', lid=.0, look=(0, 0), lidj='k1', lidc='base', lift=.0009, rim=.02, glint=1.35, lash=.0001, j='s1'))
    for (x, y, z), D, rr in (((.120, .455, .055), (.70, .12, .72), .048), ((-.135, .470, .010), (-.90, .10, .42), .043), ((.060, .485, -.250), (.25, .15, -1), .046), ((-.020, .640, .030), (-.10, .25, 1), .032)):
        arch = np.array([(-1, -1), (-.45, -1.04), (0, -1.05), (.45, -1.04), (1, -1), (1.04, -.4), (1.02, .25), (.80, .80), (.42, 1.12), (0, 1.22), (-.42, 1.12), (-.80, .80), (-1.02, .25), (-1.04, -.4)]) * rr * .82; c = (x, y, z)
        A.add(decal(T, c, D, (0, 1, 0), arch * 1.24, 'frame', .0016, 2, mir=False, j='body'), decal(T, c, D, (0, 1, 0), arch, 'glow', .0030, 2, mir=False, j='body', N=(0, 1, .1)))
        w = rr * .075; A.add(decal(T, c, D, (0, 1, 0), [(-w, -rr * .85), (w, -rr * .85), (w, rr * .98), (-w, rr * .98)], 'frame', .0046, 1, mir=False, j='body'), decal(T, c, D, (0, 1, 0), [(-rr * .84, -w), (0, -w), (rr * .84, -w), (rr * .84, w), (0, w), (-rr * .84, w)], 'frame', .0046, 1, mir=False, j='body'))
    A.add(stroke(S, [(.0, .204, .250), (.030, .206, .245), (.055, .216, .230)], .0070, ends=(.9, .1), lift=.0012, j='body')); 
    for dx, L in ((.026, .15), (.016, .11)): A.add(sweep([(dx, .262, .225), (dx * 1.6, .300, .290), (dx * 3.0, .330, .290 + L * .8), (dx * 4.4, .322, .290 + L * 1.5)], [.0050, .0035, .0024, .0006], seg=5, sub=3, col='dark', j='body', line=.6))
    A.save()
