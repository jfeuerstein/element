"""Button, the gecko-goat people ride: a mountain goat's horns, beard and shaggy front on a gecko's wide smile, fat ringed tail and climbing toes. The wild ones are the same animal without the tack, greyer and barred."""
from kit import *
TAIL = [(0, 1.05, -.56), (0, 1.00, -.80), (0, .90, -1.05), (0, .775, -1.29), (0, .69, -1.52), (0, .68, -1.75), (0, .76, -1.95), (0, .90, -2.06)]
EYE = A3([.094, 1.612, .945]); OUT = (.80, .20, .56)
def torso(S, o=0.): return S.tube([(0, .97, .56), (0, .965, .42), (0, .955, .20), (0, .96, -.06), (0, .97, -.30), (0, 1.0, -.50), (0, 1.03, -.64)], [(.165 + o, .195 + o), (.240 + o, .290 + o), (.262 + o, .295 + o), (.268 + o, .282 + o), (.248 + o, .270 + o), (.198 + o, .235 + o), (.11 + o, .14 + o)], n=2.15, j=['body', 'body', 'body', 'body', 'rump', 'rump'], k=.09)
def neck(S, o=0.): return S.tube([(0, 1.06, .34), (0, 1.24, .53), (0, 1.40, .68), (0, 1.52, .78)], [(.19 + o, .25 + o), (.145 + o, .185 + o), (.118 + o, .142 + o), (.105 + o, .120 + o)], j='neck', k=.10)
def make():
    S = Sculpt('base', soft=.045); torso(S); neck(S); T = Sculpt('base'); torso(T); neck(T)
    # head: a broad flat smile, eyes that stand out of the skull
    S.set(j='head', k=.05).ell((0, 1.575, .855), (.118, .118, .155)).ell((.055, 1.50, .87), (.07, .085, .11), m=1).tube([(0, 1.535, .93), (0, 1.50, 1.06), (0, 1.478, 1.165), (0, 1.472, 1.205)], [(.108, .088), (.104, .070), (.082, .050), (.050, .030)], n=2.5, k=.04)
    S.tube([(0, 1.455, .90), (0, 1.425, 1.04), (0, 1.420, 1.135), (0, 1.425, 1.17)], [(.096, .062), (.094, .046), (.074, .034), (.045, .020)], n=2.5, col='cream', k=.022)
    S.ell(EYE - A3([.007, .004, .007]), (.050, .053, .060), rot=(0, 28, 0), k=.026, m=1).tube([(.056, 1.652, .985), (.098, 1.668, .952), (.120, 1.654, .892)], [.011, .016, .010], k=.03, m=1)
    S.ell((0, 1.497, 1.212), (.036, .021, .018), col='nose', k=.010)
    S.tube([(0, 1.405, 1.09), (0, 1.33, 1.115), (0, 1.245, 1.075), (0, 1.185, 1.03)], [(.040, .034), (.034, .034), (.020, .022), (.003, .003)], col='cream', k=.02).tube([(.025, 1.41, 1.06), (.038, 1.35, 1.065), (.034, 1.275, 1.035)], [.026, .021, .003], col='cream', k=.012, m=1)
    # the shaggy front is one swell of the chest; its locks are laid on below
    S.set(col='cream', k=.05).tube([(0, 1.40, .775), (0, 1.27, .715), (0, 1.12, .665), (0, .99, .600)], [(.080, .050), (.115, .070), (.125, .075), (.075, .050)], j=['neck', 'neck', 'body'])
    # mane down the nape
    S.set(col='mane', j='neck', k=.02)
    for i, (y, z, L) in enumerate([(1.655, .800, .15), (1.585, .725, .19), (1.495, .645, .215), (1.405, .565, .22), (1.325, .475, .21), (1.265, .375, .19)]): e = (.022 if i % 2 else -.022); S.tube([(0, y - .03, z + .02), (e * .6, y + .055, z - .05), (e, y + .060, z - .05 - L * .55), (e * .6, y + .015, z - .06 - L)], [(.050, .050), (.050, .046), (.036, .030), (.004, .004)], j='head' if i == 0 else 'neck' if i < 5 else 'body')
    # legs: shoulder, elbow, wrist; hip, knee, hock
    S.set(col='base', k=.075).tube([(.165, 1.02, .34), (.212, .82, .325), (.248, .645, .262), (.238, .50, .300), (.222, .355, .335), (.230, .21, .335), (.240, .085, .335)], [(.105, .155), (.098, .135), (.074, .086), (.060, .066), (.053, .056), (.041, .042), (.046, .048)], j=['f1', 'f1', 'f1l', 'f1l', 'f1m', 'f1m'], m=1)
    S.tube([(.100, 1.02, -.40), (.172, .87, -.365), (.232, .70, -.27), (.218, .555, -.42), (.204, .405, -.590), (.210, .24, -.560), (.218, .085, -.520)], [(.095, .205), (.098, .175), (.073, .098), (.056, .070), (.045, .054), (.039, .041), (.045, .048)], j=['b1', 'b1', 'b1l', 'b1l', 'b1m', 'b1m'], m=1).ell((.206, .425, -.628), (.030, .045, .028), j='b1m', k=.03, m=1)
    S.ell((.214, .965, .335), (.082, .150, .128), rot=(0, 0, 10), j='f1', k=.06, m=1)          # the shoulder stands out past the ribs, so from in front there is a chest between two legs and not a post on two posts
    for x, z, j in [(.240, .335, 'f1p'), (.218, -.520, 'b1p')]:
        S.set(j=j, col='sock').ell((x, .050, z + .022), (.054, .042, .060), k=.03, m=1)
        for a in (-62, -20, 20, 58): d = A3([math.sin(math.radians(a + 14)), 0, math.cos(math.radians(a + 14))]); L = .128 if abs(a) < 30 else .108; c = A3([x, .036, z + .03]); S.tube([c, c + d * L * .7, c + d * L], [(.025, .021), (.021, .016), (.018, .013)], k=.016, side=np.cross([0, 1, 0], d), m=1).ell(c + d * (L + .010) - A3([0, .016, 0]), (.037, .018, .037), col='pad', k=.006, m=1)
    S.set(col='base', k=.07).tube(TAIL, [(.135, .145), (.135, .140), (.122, .126), (.098, .102), (.072, .076), (.046, .049), (.024, .026), (.006, .006)], j=['ta', 'tb', 'tc', 'td', 'te', 'tf', 'tg'])
    S.groove([(.262, 1.06, .20), (.285, .88, .20), (.255, .74, .235)], .024, .012, m=1).groove([(.255, 1.08, -.17), (.285, .90, -.15), (.265, .75, -.185)], .024, .014, m=1)                            # where shoulder and haunch leave the barrel
    p = S.part(.0105, 3500, e=.016, res=.055, dens=lambda P: sstep(1.36, 1.46, P[:, 1]) * sstep(.70, .85, P[:, 2]) + .8 * sstep(.15, .08, P[:, 1]))
    # markings
    on = ['base']; tor = lambda P: T.field(P); Pt = A3(TAIL); al = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Pt, axis=0), axis=1))]); tl = lambda P: np.interp(-P[:, 2], -Pt[:, 2], al)
    p.cut(lambda P, N: np.maximum(P[:, 1] - (.835 + .028 * np.cos(P[:, 2] * 13)), np.maximum(tor(P) - .035, P[:, 2] - .36)), 'cream', on)
    p.cut(lambda P, N: np.maximum(P[:, 1] - (1.488 + .16 * np.maximum(0, .99 - P[:, 2]) * 0 - .35 * np.maximum(0, .93 - P[:, 2])), .80 - P[:, 2]), 'cream', on)
    def bars(P, N):
        f = np.full(len(P), 9.); d = 1.30 - P[:, 1]
        for z, w, L in [(.235, .046, .36), (.085, .040, .30), (-.355, .046, .40), (-.500, .042, .34)]: f = np.minimum(f, np.abs(P[:, 2] - z + d * .16) - w * (1 - (np.maximum(0, d) / L)))
        return np.maximum(f, .80 - P[:, 1])
    p.cut(bars, 'rust', on)
    def rings(P, N):
        s = tl(P); a = (P[:, 1] - np.interp(s, al, Pt[:, 1])) / np.interp(s, al, [.14, .14, .126, .102, .076, .049, .026, .006]); f = np.full(len(P), 9.)
        for i, c in enumerate([.10, .325, .55, .775, 1.0, 1.21]): f = np.minimum(f, np.abs(s - c + .022 * a) - (.060 - i * .004) * np.clip(1.25 * (a + .82), -1, 1))
        return np.maximum(f, P[:, 2] + .58)
    p.cut(rings, 'rust', on); p.cut(lambda P, N: np.maximum(1.36 - tl(P), P[:, 2] + 1.5), 'rust', on)
    p.cut(lambda P, N: np.maximum(np.maximum(P[:, 1] + .22 * N[:, 1] - (.375 + .030 * np.cos(np.arctan2(N[:, 0], N[:, 2]) * 4)), P[:, 1] - .5), np.abs(P[:, 2] + .1) - .75), 'sock', on)
    p.cut(lambda P, N: np.maximum(np.maximum(np.abs(P[:, 0]) - (.012 + .042 * sstep(1.10, .90, P[:, 2])), 1.05 * 0 + .80 - P[:, 2]), 1.52 - P[:, 1]), 'rust', on)
    p.cut(lambda P, N: np.maximum(np.abs(P[:, 1] - (1.585 + .10 * (P[:, 2] - .88))) - .026 * sstep(.68, .80, P[:, 2]), np.maximum(P[:, 2] - .905, .60 - P[:, 2])), 'rust', on)
    R = rig(('body', '', (0, .98, .05)), ('rump', 'body', (0, 1.02, -.20)), ('neck', 'body', (0, 1.10, .40)), ('head', 'neck', (0, 1.50, .775)), ('e1', 'head', (.112, 1.605, .80)), ('k1', 'head', tuple(EYE - A3(OUT) * .03)), ('f1', 'body', (.180, 1.0, .34)), ('f1l', 'f1', (.246, .645, .265)), ('f1m', 'f1l', (.222, .355, .335)), ('f1p', 'f1m', (.240, .07, .335)), ('b1', 'rump', (.140, .99, -.41)), ('b1l', 'b1', (.230, .70, -.275)), ('b1m', 'b1l', (.204, .405, -.595)), ('b1p', 'b1m', (.218, .07, -.520)), *[('t' + 'abcdefg'[i], 't' + 'abcdefg'[i - 1] if i else 'rump', TAIL[i]) for i in range(7)]); sole = dict(f=[0, .40], b=[0, -.455])
    A = Animal('geckogoat', R, dict(base=0xd2a26c, cream=0xf4e7c9, cream2=0xe3cfa6, rust=0xa9552f, mane=0x8c3f28, sock=0x6b4130, pad=0xe9a184, nose=0x5a2f2c, horn=0x5b4a44, horn2=0x83695a, ink=0x2a1a1c, light=0xffffff, white=0xfff3d6, iris=0xe9a62f, iris2=0xb4641f, pink=0xe4a184, cloth=0xb8322f, gold=0xf0c25a, leather=0x6f3f28, leather2=0x4a2a20, roll=0x2f7f86, roll2=0x1f5a63), sole=sole)
    W = Animal('wildgecko', R, dict(base=0xb0a088, cream=0xe6ddc8, cream2=0xcfc4ac, rust=0x5f5a5c, mane=0x4c464c, sock=0x4b4342, pad=0xd8a08c, nose=0x4a3434, horn=0x4d4644, horn2=0x756a60, ink=0x241a1e, light=0xffffff, white=0xfdf3dc, iris=0xc9c04a, iris2=0x8a7a26, pink=0xcf9f8c), sole=sole)
    A.add(p, eye(S, EYE, OUT, .0415, ('iris', 'iris2'), ry=.0405, pupil='slit', lid=.07, droop=-.05, look=(.05, .0), front=1, lidj='k1', lash=.15, rim=.13))
    A.add(sweep([(.050, 1.670, .835), (.078, 1.80, .800), (.118, 1.915, .690), (.172, 1.945, .540), (.228, 1.880, .415), (.262, 1.780, .372), (.285, 1.700, .400)], [(.044, .052), (.043, .050), (.038, .044), (.032, .036), (.024, .027), (.015, .016), (.003, .003)], ridge=lambda t: 1 + .11 * (1 - t) * math.sin(t * 62), sub=6, seg=8, cols=lambda t, a: 'horn2' if (t * 62 / 6.283) % 1 > .55 and t < .8 else 'horn', j='head'))
    A.add(leaf((.108, 1.610, .800), (.335, 1.520, .725), .058, (.15, -.35, 1), cup=.55, th=.22, col='base', inner='pink', j='e1', bend=(0, .035, 0)))
    A.add(stroke(S, [(.004, 1.452, 1.205), (.055, 1.446, 1.180), (.092, 1.447, 1.09), (.108, 1.462, .985), (.112, 1.492, .925)], .0105, ends=(.8, .1), j='head'), stroke(S, [(.106, 1.476, .925), (.116, 1.496, .918), (.110, 1.518, .925)], .008, j='head'), stroke(S, [(.016, 1.494, 1.23), (.030, 1.503, 1.212), (.038, 1.498, 1.196)], .010, j='head'))
    A.add(row(S, [(.012, .985, .66), (.075, 1.00, .64), (.135, 1.05, .56), (.165, 1.12, .47)], 5, lambda t: (.25 * t, -1, .10 - .5 * t), .27, .052, 'cream', bend=(0, -.05, -.25), pk=.22))
    A.add(row(S, [(.0, 1.12, .735), (.075, 1.135, .715), (.140, 1.185, .620), (.160, 1.255, .520)], 5, lambda t: (.30 * t, -1, .16 - .5 * t), .27, .052, 'cream2', bend=(0, -.05, -.22), pk=.22, alt='cream'))
    A.add(row(S, [(.030, 1.27, .780), (.090, 1.29, .745), (.128, 1.345, .665)], 4, lambda t: (.35 * t, -1, .15 - .45 * t), .25, .050, 'cream', bend=(0, -.05, -.2), pk=.22, j='neck'))
    A.add(row(S, [(.010, 1.385, .815), (.065, 1.395, .800), (.102, 1.440, .745)], 3, lambda t: (.4 * t, -1, .05 - .4 * t), .19, .044, 'cream2', bend=(0, -.05, -.2), pk=.22, j='neck'))
    A.add(row(S, [(.108, 1.50, .845), (.112, 1.455, .855)], 2, (.45, -.55, -.85), .13, .034, 'cream', j='head', jag=.1))
    A.add(stroke(S, [(.235, 1.10, .185), (.268, .98, .170), (.262, .86, .180), (.235, .755, .215)], .0085, ends=(.0, .2)), stroke(S, [(.262, 1.03, -.150), (.272, .92, -.125), (.255, .81, -.130), (.225, .735, -.165)], .0085, ends=(.0, .2)), stroke(S, [(.225, 1.02, .345), (.205, .93, .40), (.180, .84, .415)], .007))
    W.add(A.parts).save(); tack(A, S); A.save()
def tack(A, S):
    B = Sculpt('cloth', soft=.045, k=.02); torso(B, .017); B.P[0].k = .001; box = Sculpt('x'); box.ell((0, 1.32, -.085), (.60, .400, .235), n=6); B._add(box.P[0].segs, op='i', k=.012); b = B.part(.0095, 560, e=.016); d = lambda P: box.P[0].pts(P)
    b.cut(lambda P, N: -d(P) - .026, 'gold'); A.add(b)
    L = Sculpt('leather', k=.03, soft=.02); L.tube([(0, 1.262, .125), (0, 1.262, .02), (0, 1.262, -.12), (0, 1.285, -.225)], [(.085, .030), (.135, .040), (.150, .042), (.140, .040)], n=2.6).tube([(.0, 1.335, .145), (.055, 1.318, .140), (.098, 1.262, .130)], [(.024, .030), (.024, .028), (.020, .024)], m=1).tube([(0, 1.352, -.235), (.075, 1.338, -.232), (.138, 1.275, -.218)], [(.026, .040), (.026, .036), (.022, .026)], m=1).ell((0, 1.350, .150), (.024, .026, .028), k=.02)
    L.set(col='leather', k=.012).ell((.292, 1.045, -.315), (.058, .118, .108), n=4.5, m=1, j='body').ell((.303, 1.105, -.315), (.060, .066, .116), n=4.5, col='leather2', k=.004, m=1); l = L.part(.0085, 900, e=.010); A.add(l)
    R = Sculpt('roll', k=.006, soft=.02); R.tube([(0, 1.330, -.385), (.12, 1.330, -.385), (.235, 1.325, -.385)], [.066, .066, .064], n=3.2, sub=3).P.append(None); R.P.pop(); R.tube([(.13, 1.33, -.385), (.165, 1.33, -.385)], [.072, .072], sub=2, col='leather2', k=.003, n=4); r = R.part(.0085, 300, e=.010); r.cut(lambda P, N: .226 - P[:, 0], 'roll2', ['roll']); A.add(r)
    G = Sculpt('leather2', soft=.045); torso(G, .012); G.P[0].k = .001; G._add([Ell((0, .95, .125), (.6, .6, .024), n=8)], op='i', k=.004); A.add(G.part(.0085, 260, e=.016))
    K = Sculpt('leather2', soft=.045); neck(K, .016); K.P[0].k = .001; K._add([Ell((0, 1.115, .43), (.6, .024, .6), rot=(38, 0, 0), n=8)], op='i', k=.004); A.add(K.part(.0085, 260, e=.016))
    q = Sculpt('gold', j='neck', k=.004); c = A3([0, 1.045, .700]); q.tube([c, c + A3([0, -.006, .034])], [.046, .044], sub=2, n=2, side=(1, 0, 0)); m = q.part(.006, 160, e=.006); D = unit([0, -.18, 1.]); A.add(m, decal(q, (.0145, 1.055, .735), D, (0, 1, 0), oval(.0075, .0075, 8), 'ink', .0015, 1, j='neck'), decal(q, (.0145, 1.026, .735), D, (0, 1, 0), oval(.0075, .0075, 8), 'ink', .0015, 1, j='neck'))
