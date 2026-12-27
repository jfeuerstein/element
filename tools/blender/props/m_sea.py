"""What stands and lies on the bed of the sea, seen when somebody holds the water apart (src/game/seabed.ts). Everything has just come out of the water: weed hangs and lies, all of it combed towards +x, the way the tide last ran."""
from kit import *
from m_nature import rock
OLIVE, OCHRE, WINE, LEEK = [0x5b5a34, 0x6c683a, 0x7b7443, 0x4d5031], [0xa98b4e, 0x9a7c45, 0xb99c5f], [0x6f3f44, 0x824c4c, 0x5c363d], [0x6d7f58, 0x7d8d62, 0x5f7350]
def ribbon(p, P, w, col, wave=.02, n=2, ph=0, nose=.25):
    """A leaf of weed along P: a midrib with two frilled sides, thin at the root, blunt at the tip."""
    P, _ = curved(P, 80, 9, 3); P = np.array(P); D = np.gradient(P, axis=0); D /= np.maximum(np.linalg.norm(D, axis=1, keepdims=True), 1e-9); G = []; m = len(P)
    for i, (q, d) in enumerate(zip(P, D)):
        t = i / (m - 1); s = np.cross([0, 1, 0], d); l = np.linalg.norm(s); s = s / l if l > .15 else np.array([0, 0, 1.]); up = np.cross(d, s); k = w * smooth(-.12, .3, t) * math.sqrt(max(.04, 1 - smooth(1 - nose, 1.05, t)))
        G.append([q + s * k * e + up * (wave * math.sin(t * 17 + ph + (2.1 if e > 0 else 0)) * abs(e) + (0 if e else .010)) for e in (-1, 0, 1)])
    G = np.array(G); G[:, :, 1] = np.maximum(G[:, :, 1], .012); p.sheet(G, [dim(col, 1.10 if j else .92) for i in range(m - 1) for j in range(2)], ang=50)
@part('seaRock', seed=301, ground=True, reach=.5, gutter=.8)                 # a stone with a head of weed that hangs down all round it, and limpets
def _(p):
    rock(p, 41, .62, 0, .20, 0, .78, tris=190, col=0x7d7468, moss=False); rock(p, 44, .34, .60, .04, .26, .8, 7, 3, 70, col=0x71695f, moss=False); g = p.r
    for i in range(34):                                                        # in tufts, from three heights: a parting here, bare stone there
        tuft = [.2, .9, 1.5, 2.6, 3.3, 4.1, 5.0, 5.7][i % 8]; a = tuft + p.j(.30); c, s = math.cos(a), math.sin(a); top = (.63, .60, .50)[i % 3]; r0 = (.10, .30, .50)[i % 3] + p.j(.05); r = .61 + p.j(.03); L = .45 + .55 * g.random(); col = WINE[i % 3] if i % 8 in (2, 6) and i % 3 else OLIVE[i % 4] if i % 7 else OCHRE[1]; w = p.j(.30); e = a + w; ce, se = math.cos(e), math.sin(e)
        P = [[c * r0, top - .02, s * r0], [c * lerp(r0, r, .55), top + .015 - .05 * (i % 3 == 2), s * lerp(r0, r, .55)], [c * r * 1.03, top - .20 - p.j(.03), s * r * 1.03], [ce * (r * 1.10 + .02), max(.03, top - .20 - .34 * L), se * (r * 1.10 + .02)], [ce * r * 1.18 + .22 * L, max(.02, top - .30 - .5 * L), se * r * 1.18]]; ribbon(p, P, .034 + .028 * g.random(), col, .018, ph=i * 1.7, nose=.4)
    for i in range(6): a = 2.4 * i + .4; p.lathe([(.045, 0), (.030, .022), (0, .040)], 8, [0xb8ab92, 0xcabfa6], .60 * math.cos(a), .10 + .05 * (i % 3), .58 * math.sin(a), ang=30)
@part('seaKelp', seed=302, ground=True, reach=.3, gutter=.85)                # one plant: a claw on a pebble, a stalk that has laid itself down, long leaves over one another
def _(p):
    g = p.r; p.blob(.13, 0x82786b, 0, .05, 0, .6, det=2, lump=.05)
    for i in range(6): a = i / 6 * TAU; p.tube([[0, .15, 0], [math.cos(a) * .08, .12, math.sin(a) * .08], [math.cos(a) * .15, .02, math.sin(a) * .15]], [.022, .016, .008], 5, OLIVE[3])
    for i in range(9):
        z = (i - 4) * .085 + p.j(.03); L = 1.0 + .75 * g.random(); h = .30 + .10 * g.random() - abs(i - 4) * .025; col = OLIVE[i % 3] if i % 4 else OCHRE[1]
        ribbon(p, [[0, .13, 0], [.12, h, z * .4], [.36 * L, h * .62, z * 1.3], [.62 * L, .05, z * 1.9 + p.j(.05)], [.86 * L, .035, z * 2.2 + p.j(.10)], [1.12 * L, .022, z * 2.1 + p.j(.18)]], .062 + .02 * g.random(), col, .017, ph=i * 1.3)
@part('seaGrass', seed=303, ground=True, reach=.25, gutter=.9)               # a tuft of eelgrass, combed flat
def _(p):
    g = p.r
    for i in range(20):
        x, z = p.j(.16), p.j(.28); L = .55 + .45 * g.random(); a = p.j(.35); c, s = math.cos(a), math.sin(a); h = .10 + .16 * g.random(); ribbon(p, [[x, 0, z], [x + .10 * c, h, z + .1 * s], [x + .45 * L * c, h * .7, z + .45 * L * s], [x + L * c, .02 + .012 * (i % 3), z + L * s]], .020 + .008 * g.random(), LEEK[i % 3], .003, ph=i, nose=.5)
def branch(p, a, d, r, n, col, g, flat=.35):
    L = (.105 + .05 * g.random()) * (.82 ** (5 - n)); b = a + d * L; tip = n == 0; m = lerp(a, b, .5) + np.array([p.j(.010), 0, p.j(.010)]); p.tube([a, m, b], [r, r * .92, r * (.8 if not tip else .55)], 6, col if not tip else dim(col, 1.28), ang=80, cap=tip)
    if tip: return
    k = 2 if n < 5 else 3
    for i in range(k):
        t = (i - (k - 1) / 2) * (.95 if k == 2 else .75) + p.j(.18); q = np.array([d[0] * math.cos(t) - d[1] * math.sin(t), d[0] * math.sin(t) + d[1] * math.cos(t), d[2] + p.j(flat)]); q[1] = max(q[1], .12); branch(p, b, q / np.linalg.norm(q), r * .80, n - 1, col, g, flat)
@part('seaFan', seed=304, ground=True, reach=.25, gutter=.8)                 # coral that forks and forks again
def _(p): p.blob(.11, 0x8a7f72, 0, .02, 0, .5, det=2); branch(p, np.array([0, .04, 0]), np.array([0, 1., 0]), .034, 5, 0xb5736a, p.r)
@part('seaPipes', seed=305, ground=True, reach=.22, gutter=.8)               # a stand of pipes, open at the top
def _(p):
    p.blob(.24, 0x8a7a58, 0, .0, 0, .35, det=2, lump=.05)
    for i, (x, z, h, r) in enumerate(((0, 0, .46, .068), (.13, .05, .34, .058), (-.12, .06, .30, .060), (.03, -.13, .25, .052), (-.09, -.10, .37, .056), (.16, -.08, .20, .045), (.02, .16, .17, .044), (-.21, -.02, .16, .040))):
        p.push(x, .03, z, z * 1.1, 0, -x * 1.1); c = OCHRE[i % 3]; p.lathe([(r * .82, 0), (r * .9, h * .35), (r * 1.02, h * .8), (r * 1.16, h * .97), (r * 1.05, h), (r * .70, h * .97), (r * .5, h * .72), (0, h * .7)], 10, [c, c, dim(c, 1.06), dim(c, 1.25), dim(c, 1.2), 0x6a5434, 0x4a3c2a], wob=.08, ang=50); p.pop()
@part('seaStar', seed=306, ground=True, reach=.1, gutter=.95)                # a starfish, one arm a little curled
def _(p):
    V, F, C = [[0, .052, 0]], [], []; n = 5; R = [.150, .160, .145, .158, .138]
    for i in range(n):
        a = i / n * TAU; b = (i + .5) / n * TAU; bend = .16 if i == 2 else .05 * (-1) ** i; at = lambda a, r, y: [math.sin(a) * r, y, math.cos(a) * r]; V += [at(a, .075, .042), at(a - .30, .070, .006), at(a + .30, .070, .006), at(a + bend * .6, .118, .028), at(a + bend * .6 - .13, .115, .005), at(a + bend * .6 + .13, .115, .005), at(a + bend, R[i], .008), at(b, .046, .034), at(b, .055, .004)]
    c0, c1 = 0xb7683f, 0xd08c58
    for i in range(n):
        o = 1 + i * 9; w = 1 + (i - 1) % n * 9; q = [([0, o + 7, o], c1), ([0, o, w + 7], c1), ([o, o + 7, o + 8, o + 2], c0), ([w + 7, o, o + 1, w + 8], c0), ([o, o + 2, o + 5, o + 3], c0), ([o + 1, o, o + 3, o + 4], c0), ([o + 3, o + 5, o + 6], c1), ([o + 4, o + 3, o + 6], c1)]
        for f, c in q: F.append(f[::-1]); C.append(c)
    p.add(V, F, C, 38)
    for i in range(5):
        for r in (.055, .092): a = i / 5 * TAU; p.blob(.008, 0xe7c08c, math.sin(a) * r, .047 - (r - .055) * .3, math.cos(a) * r, .7, det=1)
@part('seaShell', seed=307, ground=True, reach=.08, gutter=.95)              # two halves of a scallop, one the right way up, and a whelk
def _(p):
    def half(x, z, ry, rx, k, c):
        p.push(x, .0, z, rx, ry, 0, k); n = 14; V, F, C = [], [], []
        for j, (r, h) in enumerate(((.012, .012), (.045, .036), (.080, .034), (.100, .012))):
            for i in range(n + 1): a = (i / n - .5) * 2.5; q = r * (1 + (.03 if i % 2 else -.03) * (j > 0)); V.append([math.sin(a) * q, h + (.006 if i % 2 else 0) * (j > 0), math.cos(a) * q])
        for j in range(3):
            for i in range(n): a = j * (n + 1) + i; F.append([a, a + n + 1, a + n + 2, a + 1]); C.append(dim(c, (1.0, .90, 1.06)[j] * (1 + .05 * (i % 2))))
        m = len(V); V += [[v[0] * .97, v[1] - .005, v[2] * .97] for v in V]; F += [[q + m for q in f[::-1]] for f in F]; C += [0xe9dccb] * len(C); p.add(V, F, C, 35); p.pop()
    half(0, 0, .3, 0, 1.0, 0xc98a72); p.push(0, .012, 0); half(.17, .11, 2.2, -.28, .86, 0xc39a80); p.pop()
    p.push(-.15, .035, .06, 0, .8, 1.35); P, R = [], []
    for i in range(34): t = i / 33; a = t * TAU * 3.2; r = .034 * (1 - t) ** 1.1; P.append([math.cos(a) * r, .13 * t ** .85, math.sin(a) * r]); R.append(.003 + .026 * (1 - t) ** 1.15)
    p.tube(P, R, 7, 0xc9b290, ang=80); p.pop()
@part('seaUrchins', seed=308, ground=True, reach=.12, gutter=.9)             # three urchins together, their spines at rest
def _(p):
    for x, z, k, c in ((0, 0, 1, 0x4f3a4d), (.17, .07, .72, 0x5d4458), (.03, .19, .60, 0x46344a)):
        p.push(x, .0, z, 0, 0, 0, k); p.blob(.055, c, 0, .042, 0, .75, det=2, lump=.02)
        for i in range(46):
            e = math.asin(1 - (i + .5) / 46 * 1.05); a = i * 2.39996; d = np.array([math.cos(a) * math.cos(e), math.sin(e), math.sin(a) * math.cos(e)]); o = np.array([0, .042, 0]) + d * .045; L = .052 + .018 * p.r.random(); p.tube([o, o + d * L], [.0045, .0012], 3, dim(c, 1.35 if i % 3 else 1.6), ang=80, cap=False)
        p.pop()
