"""What stands and floats along the water: granaries, the mill wheel, boats, the Warm Wall and the edges of the quays. What floats has the water line at y = 0; what turns has its axle at the origin."""
from base import *
STRAW1, STRAW2 = 0xb7a070, 0xa58e60
def turned(p, n, L, cols, ang=12, a0=0, a1=TAU, z=0., inward=False, mat=0): # staves: L gives (radius, height) from the foot up; every stave has a tone of its own and stands a finger in or out
    for i in range(n):
        a, b = lerp(a0, a1, i / n), lerp(a0, a1, (i + 1) / n); e = 0; c = cols[i % len(cols)] if not callable(cols) else cols(i, (a + b) / 2); V = [(math.sin(t) * (r + e), h, math.cos(t) * (r + e) + z) for r, h in L for t in (a, b)]; F = [[2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2] for k in range(len(L) - 1)]; p.add(V, F if not inward else [f[::-1] for f in F], c if not isinstance(c, list) else c[:len(F)], ang, mat)
def hoop(p, r, y, h=.16, d=.06, n=28, col=IRN, x=0, z=0): p.lathe([(r, y), (r + d, y + .01), (r + d, y + h - .01), (r, y + h)], n, col, x, 0, z, ang=40)
@part('granary', seed=301, reach=.8, gutter=.8, ground=True, ao=.8)           # one of the Aunts, 10 x 30 x 10: a barrel as high as five houses, in a wide straw hat with a ribbon (T1). On the side of the quay (+z) her staves are limed like an apron, so that spilled grain is seen
def _(p):
    B = [(3.72, 1.7), (3.50, 4.6), (3.06, 8.4), (2.62, 12.3), (2.86, 16.6), (2.94, 19.6), (2.50, 22.4), (2.0, 23.9)]; rad = lambda y: next(lerp(a, b, (y - u) / (v - u)) for (a, u), (b, v) in zip(B, B[1:]) if u - 1e-6 <= y <= v + 1e-6); wood = [0xa3967e, 0x968a74, 0xaca089, 0x9b8e77, 0x8f836e]
    def tone(i, a): w = wood[(i * 3) % 5]; a = (a + math.pi) % TAU - math.pi; l = T0([.95, 1.02, .98][i % 3]); return [l, l, l, w, w, w, w] if abs(a) < .80 else [w] * 7
    turned(p, 28, B, tone, 11); p.add([(math.sin(i / 18 * TAU) * 3.62, 1.72, math.cos(i / 18 * TAU) * 3.62) for i in range(18)], [list(range(18))[::-1]], dim(OLD, .8), 10)
    for y in (2.1, 5.2, 8.7, 12.12, 15.8, 19.2, 21.8): hoop(p, max(rad(y), rad(y + .2)) if y != 12.12 else 2.64, y, .20 if y != 12.12 else .46, .07 if y != 12.12 else .10, 28, IRN if y != 12.12 else T1(1))
    for s in (-1, 1): p.add([(s * .05, 12.45, -2.78), (s * .62, 12.95, -2.98), (s * .78, 12.40, -3.02), (s * .55, 11.95, -2.95)], [[0, 1, 2, 3], [3, 2, 1, 0]], T1(1.04), 10); p.add([(s * .05, 12.3, -2.80), (s * .34, 12.2, -2.86), (s * .62, 9.9, -3.12), (s * .22, 9.7, -3.12)], [[0, 1, 2, 3], [3, 2, 1, 0]], T1(.94), 10)      # an apron is tied behind
    for i in range(9): # feet of stone with wide heads: no rat climbs over them
        a = (i + .5) / 9 * TAU; p.lathe([(.42, 0), (.30, .72), (.34, .92), (.74, 1.02), (.66, 1.22), (.2, 1.32)], 7, [dim(STONE2, [.95, 1.05, 1][i % 3])] * 3 + [STONE1] * 2, math.sin(a) * 2.72, 0, math.cos(a) * 2.72, ang=40)
    for i in range(3): a = i / 3 * math.pi; p.beam([math.sin(a) * 3.5, 1.50, math.cos(a) * 3.5], [-math.sin(a) * 3.5, 1.50, -math.cos(a) * 3.5], .32, OLD, h=.34, bev=.03)
    # her hat: five coats of straw, the lowest a brim that hangs, all of it a little askew
    p.push(0, 22.3, 0, .035, 0, .05); H = [[(5.25, -1.05), (4.75, -.15), (3.3, .75)], [(3.75, .35), (3.30, 1.00), (2.45, 1.55)], [(2.62, 1.42), (2.46, 2.40), (2.22, 3.3)], [(2.42, 3.10), (2.12, 4.25), (1.68, 5.15)], [(1.88, 4.95), (1.25, 6.25), (.42, 7.2), (.30, 7.6)]]
    for k, L in enumerate(H):
        n = 26 - 3 * k; ph = p.r.random(n) * .5 + .5; V, F, C = [], [], []; L2 = [(L[0][0] - .22, L[0][1] + .10)] + L
        for j, (r, h) in enumerate(L2): V += [(math.sin(i / n * TAU) * (r + (.10 * ph[i] - .05 if j == 1 else 0)), h - (.16 * ph[i] if j == 1 else 0), math.cos(i / n * TAU) * (r + (.10 * ph[i] - .05 if j == 1 else 0))) for i in range(n)]
        for j in range(len(L2) - 1): F += [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for i in range(n)]; C += [dim(STRAW2, .72)] * n if j == 0 else [[STRAW1, STRAW2, dim(STRAW1, 1.07)][int(p.r.random() * 3)] for i in range(n)]
        p.add(V, F, C, 28)
    p.lathe([(4.8, -.62), (3.2, .32)], 20, dim(STRAW2, .6), ang=30) if False else p.add([(math.sin(i / 20 * TAU) * r, h, math.cos(i / 20 * TAU) * r) for r, h in ((5.06, -.96), (2.4, .25)) for i in range(20)], [[20 + i, 20 + (i + 1) % 20, (i + 1) % 20, i] for i in range(20)], dim(STRAW2, .66), 30)
    p.lathe([(2.62, 1.44), (2.68, 1.48), (2.58, 2.12), (2.46, 2.14)], 24, T1(1.05), ang=40); p.blob(.46, STRAW2, 0, 7.7, 0, sy=1.2, det=1, lump=.12); p.lathe([(.36, 7.32), (.40, 7.38), (.36, 7.5)], 10, T1(1.), ang=50)
    for s, L in ((-1, 2.6), (1, 1.9)): p.add([(s * .1, 2.0, 2.66), (s * .55, 2.0, 2.6), (s * .75, 1.05, 3.62), (s * .95, -.6 - L * .4, 5.40), (s * .35, -.6 - L * .5, 5.44), (s * .15, 1.05, 3.68)], [[0, 1, 2, 5][::s], [5, 2, 3, 4][::s], [5, 2, 1, 0][::s], [4, 3, 2, 5][::s]], T1(.95), 20)                                                 # the ends of the ribbon hang over the brim
    p.pop()
    for s in (-1, 1): # two round lights under the hat. Yes, everybody sees a face
        a = s * .36; y = 17.6; r0 = rad(y) + .02; p.push(math.sin(a) * r0, y, math.cos(a) * r0, 0, a); C = [(math.cos(i / 10 * TAU) * .52, math.sin(i / 10 * TAU) * .52) for i in range(10)]; ring(p, grow(C, .13), C, .02, .15, TIM); flat(p, C, .04, WINP[0], 2); bar(p, -.52, 0, .52, 0, .05, .04, .08, OLD); bar(p, 0, -.52, 0, .52, .05, .04, .075, OLD); p.pop()
    y = 13.4; r0 = rad(y); p.push(0, y, r0 - .02); I = arched(1.3, 1.8, .14, 4); ring(p, grow(I, .14), I, .02, .20, TIM); [plate(p, [(lerp(-.65, .65, i / 4) + .01, .02), (lerp(-.65, .65, (i + 1) / 4) - .01, .02), (lerp(-.65, .65, (i + 1) / 4) - .01, 1.62 + .16 * (i in (1, 2) or .0)), (lerp(-.65, .65, i / 4) + .01, 1.62 + .16 * (i in (1, 2) or .0))], .02, .07, dim(T1(.95), [1., 1.07, .94, 1.03][i]), .012) for i in range(4)]; p.box(1.7, .12, .75, TIM, 0, -.14, .38, bev=.02); [bracket(p, s * .7, -.14, .66, .62) for s in (-1, 1)]; p.pop()                                              # the door where the grain goes in
    r0 = rad(4.2); p.beam([0, 4.6, r0 - .3], [0, 2.75, r0 + 1.35], .62, 0x85735c, h=.10); [p.beam([s * .32, 4.72, r0 - .3], [s * .32, 2.87, r0 + 1.35], .07, TIM, h=.26, bev=0) for s in (-1, 1)]; p.box(.86, .75, .36, TIM, 0, 4.3, r0 - .02, bev=.03); p.box(.70, .55, .06, IRN, 0, 4.45, r0 + .17, bev=.01); p.box(.09, 1.0, .06, TIM, 0, 4.9, r0 + .14, bev=.01)   # and the chute where it comes out
    a = .98; p.push(math.sin(a) * rad(3), 1.7, math.cos(a) * rad(3), 0, a); I = arched(.96, 1.9, .16, 4); ring(p, grow(I, .13), I, .0, .16, TIM); flat(p, I, .05, T1(.9)); [front(p, .84, .07, .03, IRN, 0, v, .05, .006, sides='') for v in (.35, 1.35)]; p.box(1.2, .10, 1.1, TIM, 0, -.12, .55, bev=.02); [p.box(1.0, .07, .28, RAW, 0, -.42 - i * .32, 1.05 + i * .26, bev=0) for i in range(4)]; [p.beam([s * .52, -.05, .95], [s * .52, -1.7, 2.25], .08, OLD, h=.2, bev=0) for s in (-1, 1)]; p.pop()
@part('mill', seed=302, reach=.45, gutter=1, ao=.8)                           # moves: 6 x 6 x 1.6, turns about z. Every paddle is a baker's shovel set a little aslant, so that it shows its face to the front; the rims are twelve straight boards each
def _(p):
    n = 12
    for i in range(n):
        a = i / n * TAU; p.push(0, 0, 0, 0, 0, a); p.box(.12, 2.35, .14, [RAW, 0x7d6c56, 0x94826a][i % 3], 0, .25, 0, bev=.0); P = [(-.62, 0), (.62, 0), (.70, .30), (.62, .72), (.34, .88), (-.34, .88), (-.62, .72), (-.70, .30)]; p.push(0, 2.12, 0, 0, math.pi / 2 - .62); p.slab(P, .07, [0x8d7a60, 0x7f6d56, 0x96836a][i % 3], bev=.012); p.box(.26, .5, .12, 0x6b5a48, 0, -.12, 0, bev=0); p.pop(); p.pop()
    for z in (-.48, .48):
        for r0, r1, c in ((2.30, 2.66, TIM), (.96, 1.16, OLD)): p.push(0, 0, z * (1.5 if r0 > 1.5 else 1), math.pi / 2); m = n if r0 > 1.5 else 14; p.lathe([(r0, -.06), (r1, -.06), (r1, .06), (r0, .06), (r0, -.06)], m, c, ang=30); p.pop()
    for i in range(n): a = (i + .5) / n * TAU; p.push(0, 0, 0, 0, 0, a); p.box(.12, .11, 1.36, OLD, 0, 2.36, 0, bev=0); [p.box(.17, 1.45, .10, TIM, 0, 1.02, e * .66, bev=0) for e in (-1, 1) if i % 3 == 0]; p.pop() if i % 2 else p.pop()
    p.push(0, 0, 0, math.pi / 2); p.lathe([(0, -.80), (.16, -.80), (.16, -.42), (.34, -.40), (.38, -.2), (.38, .2), (.34, .40), (.16, .42), (.16, .80), (0, .80)], 10, [IRN, IRN, OLD, TIM, dim(TIM, 1.1), TIM, OLD, IRN, IRN], ang=40); p.pop()
@part('pontoon', seed=303, reach=.4, gutter=1)                                # 3 x 1.2 x 8, water at y = 0, deck at .45. It floats on sealed jars
def _(p):
    for i in range(12): p.box(3.0 - .10 * p.r.random(), .07, .645, BOARD3[(i * 5) % 4], p.j(.04), .38, -3.67 + i * .667, bev=0)
    for s in (-1, 1): p.box(.16, .16, 7.9, TIM, s * 1.28, .22, 0, bev=.0); p.box(.14, .14, 7.9, OLD, s * .28, .24, 0, bev=0)
    for s in (-1, 1):
        for i in range(5):
            z = -3.2 + i * 1.6; p.push(s * .78, -.18, z, math.pi / 2, 0, 0); p.lathe([(0, -.71), (.16, -.70), (.43, -.30), (.43, .22), (.18, .56), (.20, .68), (0, .70)], 7, [0x8a6e5c, 0x957763, 0x9c7e6a, 0x957763, CORD, 0xc9b78a], ang=60); p.pop(); p.tube([[s * 1.36, .34, z], [s * 1.24, -.10, z], [s * .98, -.52, z]], .024, 3, CORD, cap=False)
    for s in (-1, 1): p.cyl(.11, .09, .50, 7, TIM, s * 1.2, .44, s * 3.5, bev=.02); p.lathe([(.15, .58), (.16, .62), (.15, .66)], 8, CORD, s * 1.2, 0, s * 3.5)
BOARD3 = [0x85735c, 0x79684f, 0x907e66, 0x6f5f4b]
@part('barge', seed=304, reach=.5, gutter=1, ao=.8)                           # 16 x 2.6 x 4, bow along +z, water at y = 0. Folded, not bent: flat sides and sharp creases, a bow like the flap of a letter
def _(p):
    Z = [-7.6, -5.6, 0., 4.2, 8.0]; top = [(1.55, 1.12), (1.92, .92), (2.0, .84), (1.86, 1.0), (.04, 2.05)]; bot = [(1.05, -.62), (1.42, -.74), (1.52, -.74), (1.30, -.70), (.02, .10)]; zt = [-7.95, -5.7, 0, 4.4, 8.05]; zb = [-7.1, -5.5, 0, 4.0, 6.4]; m = 5; c = [0x5a5145, 0x675b4c, 0x7a6b57, 0x877660, T1(.98)]
    L = [[(lerp(bot[i][0], top[i][0], k / m), lerp(bot[i][1], top[i][1], k / m), lerp(zb[i], zt[i], k / m)) for k in range(m + 1)] for i in range(5)]
    for s in (-1, 1):
        for i in range(4):
            for k in range(m): # lapped boards outside, plain ones inside
                a, b, d, e = L[i][k], L[i + 1][k], L[i + 1][k + 1], L[i][k + 1]; o = .045; V = [(s * (a[0] + o), a[1] - .02, a[2]), (s * (b[0] + o * (i < 3)), b[1] - .02, b[2]), (s * d[0], d[1], d[2]), (s * e[0], e[1], e[2]), (s * a[0], a[1] - .02, a[2]), (s * b[0], b[1] - .02, b[2])]; F = [[3, 2, 1, 0], [0, 1, 5, 4]]; p.add(V, F if s > 0 else [f[::-1] for f in F], [c[k], dim(c[k], .7)], 12)
            for k in range(1, m, 2): a, b, d, e = L[i][k], L[i + 1][k], L[i + 1][min(m, k + 2)], L[i][min(m, k + 2)]; V = [(s * (q[0] - .10 * (j not in (1, 2) or i < 3)), q[1], q[2] - (.12 if i == 3 and j in (1, 2) else 0)) for j, q in enumerate((a, b, d, e))]; p.add(V, [[0, 1, 2, 3]] if s > 0 else [[3, 2, 1, 0]], dim(TIM, 1.05), 12)
        G = [(s * (t[0] - .03), t[1] + .03, z) for t, z in zip(top, zt)]
        for i in range(4): p.beam(G[i], G[i + 1], .16, OLD, h=.12, bev=.015)
        for i in (1, 2, 3): p.beam([s * (L[i][m][0] - .10), L[i][m][1] - .02, zt[i]], [s * (L[i][1][0] - .10), L[i][1][1], zb[i]], .14, OLD, h=.12, bev=0)
        p.add([(s * L[3][m][0] * .99, L[3][m][1] + .02, zt[3]), (0, 2.02, zt[4] - .10), (0, 1.02, zt[3] + .35)], [[0, 1, 2]] if s < 0 else [[2, 1, 0]], T1(1.06), 10); p.add([(s * L[3][m][0] * .99, L[3][m][1] + .02, zt[3]), (0, 1.02, zt[3] + .35), (0, .60, zt[3]), (s * L[3][m][0] * .97, .60, zt[3])], [[0, 1, 2, 3]] if s < 0 else [[3, 2, 1, 0]], dim(T1(1), .8), 10)      # the flap: two triangles folded down to the middle
    p.beam([0, 2.10, 8.10], [0, -.05, 6.35], .14, OLD, h=.14, bev=.02); C = [(math.cos(i / 9 * TAU) * .2, math.sin(i / 9 * TAU) * .2) for i in range(9)]; p.push(0, 1.06, zt[3] + .42, -.62); plate(p, C, 0, .05, 0x8c3f34, .02); p.pop()                                  # and the seal that shuts it
    b2 = [(q[0] * 1., q[1], z) for q, z in zip(bot, zb)]; p.add([(x, y, z) for x, y, z in b2] + [(-x, y, z) for x, y, z in b2], [[i, i + 1, i + 6, i + 5][::-1] for i in range(4)][::1], 0x453d34, 15) if False else p.add([(x, y, z) for x, y, z in b2] + [(-x, y, z) for x, y, z in b2], [[i, i + 1, i + 6, i + 5] for i in range(4)], 0x453d34, 15)
    q = [(s * L[0][k][0], L[0][k][1], L[0][k][2]) for s, k in ((1, 0), (-1, 0), (-1, m), (1, m))]; p.add(q, [[0, 1, 2, 3]], TIM, 10); p.add([(a, b, z + .12) for a, b, z in q], [[3, 2, 1, 0]], dim(TIM, 1.1), 10); p.beam([-1.6, 1.16, -7.96], [1.6, 1.16, -7.96], .16, OLD, h=.12)
    quad(p, (-1.80, .30, -7.5), (-1.80, .30, 4.35), (1.80, .30, 4.35), (1.80, .30, -7.5), 0x7a6852)                    # floor of the hold; over it the grain, heaped and not quite even
    X = np.linspace(-1, 1, 6); W = np.linspace(0, 1, 8); p.sheet([[(x * 1.72, .34 + .62 * (1 - x * x) ** .8 * min(1, 4 * min(w, 1 - w)) + p.j(.05), lerp(-3.1, 3.9, w)) for x in X] for w in W][::-1], [0xc9ad6c if (i // 5 + i) % 3 else 0xbfa263 for i in range(35)], ang=50)
    for z in (-3.2, .3, 4.0): p.beam([-1.88, .84, z], [1.88, .84, z], .18, TIM, h=.12, bev=.02)
    for i in range(5): p.push(-1.1 + (i % 3) * .95, .92 if i < 3 else 1.24, 3.0 + (i // 3) * .1 - .1 * i, 0, .4 * i); p.blob(.42, [0xcfc0a0, 0xbfae8c, 0xd6c9ac][i % 3], 0, 0, 0, sy=.55, sx=1.15, det=1, lump=.08); p.pop()
    p.push(0, 0, -5.5); w, h = 1.36, 1.35 # the cabin aft: a house of this city, only smaller
    for s in (-1, 1):
        quad(p, *[(s * w, a, b) for a, b in ([(.3, 1.6), (.3, -1.5), (1.7, -1.5), (1.7, 1.6)] if s > 0 else [(.3, -1.5), (.3, 1.6), (1.7, 1.6), (1.7, -1.5)])], T0(.97)); p.push(s * w, 0, 0, 0, s * math.pi / 2); window(p, 0, .95, .8, .48, .10, None, bars=(1, 0)); p.pop()
        p.push(0, 0, 1.6 if s > 0 else -1.5, 0, 0 if s > 0 else math.pi); K = [(0, 1.), (.13, .765), (.42, .605), (.74, .32), (1., .01)]; flat(p, [(-w, .3), (w, .3), (w, 1.7)] + [(a * w, 1.68 + b * .85) for a, b in K[::-1]][1:] + [(-a * w, 1.68 + b * .85) for a, b in K[1:-1]] + [(-w, 1.7)], 0, T0(1.)); (door(p, 0, .72, 1.35, .32) if s > 0 else window(p, 0, .95, .8, .5, .1, None, bars=(1, 0))); p.pop()
        for (a, u), (b, v) in zip(K, K[1:]): r = 1.55; V = [(s * a * r, 1.68 + u * .95, 1.95), (s * b * r, 1.68 + v * .95 - .05, 1.95), (s * b * r, 1.68 + v * .95 - .05, -1.85), (s * a * r, 1.68 + u * .95, -1.85)]; V += [(x, y - .10, z) for x, y, z in V]; F = [[0, 1, 2, 3], [4, 5, 1, 0], [3, 2, 6, 7], [7, 6, 5, 4]]; F += [[1, 5, 6, 2]] if b == 1. else []; p.add(V, F if s > 0 else [f[::-1] for f in F], [dim(ROOF, [1., 1.12, .94, 1.06][K.index((a, u))]), TIM, TIM, 0x5d4f40, ROOF][:len(F)], 12)
    p.box(.14, .12, 3.9, OLD, 0, 2.62, .05, bev=0); p.pop()
    p.tube([[.0, 1.35, -7.2], [.25, 1.55, -8.0], [.7, .4, -9.3], [.95, -.35, -9.9]], [.05, .055, .05, .045], 6, RAW); p.push(.95, -.35, -9.9, .5, -.3); p.box(.10, .75, .5, 0x7d6c56, 0, -.5, 0, bev=.02); p.pop()
def door(p, x, w, h, y=.56, col=None, port=True):
    c = col or T1(.9); I = arched(w, h, .17); O = grow(I, .13); at = lambda P: [(x + a, y + b) for a, b in P]; ring(p, at(O), at(I), .0, .13, TIM); n = 4
    for i in range(n): a, b = lerp(-w / 2, w / 2, i / n), lerp(-w / 2, w / 2, (i + 1) / n); t = lambda u: h - .17 * w * (2 * u / w) ** 2; plate(p, at([(a + .006, .02), (b - .006, .02), (b - .006, t(b)), (a + .006, t(a))]), 0, .05, dim(c, [1., 1.08, .95, 1.03][i]), .010)
    for v in (.30, h - .62): front(p, w * .82, .07, .02, IRN, x - w * .06, y + v, .05, .006, sides='')
    if port: r = .17; C = [(math.cos(i / 8 * TAU) * r, math.sin(i / 8 * TAU) * r) for i in range(8)]; P = [(x + a, y + h * .70 + b) for a, b in C]; ring(p, grow(P, .05), P, .055, .085, BRASS, .05); flat(p, P, .058, WINP[0], 2)
    p.tube([[x + w * .33, y + 1.0, .05], [x + w * .33, y + 1.0, .11], [x + w * .33, y + .88, .12]], .016, 4, BRASS)
@part('tub', seed=305, reach=.3, gutter=1)                                    # 2 x .9 x 1.4, water at y = 0: half a barrel with one oar
def _(p):
    sx, sz, n = 1.0, .70, 18; R = [(.80, -.32), (.92, .05), (.97, .50)]
    for i in range(n):
        a, b = i / n * TAU, (i + 1) / n * TAU; c = [0x85735c, 0x79684f, 0x907e66, 0x6f5f4b][(i * 3) % 4]; V = [(math.sin(t) * r * sx, h + (.05 if i % 5 == 0 and h > .4 else 0), math.cos(t) * r * sz) for r, h in R for t in (a, b)] + [(math.sin(t) * (r - .06) * sx, h + (.05 if i % 5 == 0 and h > .4 else 0), math.cos(t) * (r - .06) * sz) for r, h in ((.97, .50), (.80, -.24)) for t in (a, b)]; p.add(V, [[0, 1, 3, 2], [2, 3, 5, 4], [4, 5, 7, 6], [6, 7, 9, 8]], [c, c, dim(c, 1.1), dim(c, .85)], 14)
    p.add([(math.sin(i / n * TAU) * .76, -.24, math.cos(i / n * TAU) * .53) for i in range(n)], [list(range(n))], 0x5d4f40, 10); p.add([(math.sin(i / n * TAU) * .80, -.32, math.cos(i / n * TAU) * .56) for i in range(n)], [list(range(n))[::-1]], OLD, 10)
    for r, y in ((.905, -.05), (.965, .30)): p.lathe([(r, y), (r + .03, y + .005), (r + .03, y + .075), (r, y + .08)], n, IRN, sx=sx, sz=sz + .006, ang=40)
    p.box(1.5, .05, .26, RAW, 0, .20, .08, bev=.012); p.push(.30, .54, .16, 0, .5, .06); p.tube([[-1.15, .06, 0], [.62, .0, 0]], .025, 6, RAW); p.slab([(0, -.05), (.36, -.09), (.42, 0), (.36, .09), (0, .05)], .035, 0x96836a, .58, 0, 0, math.pi / 2, bev=.008); p.pop()
    p.tube(sag((-.86, .56, .1), (-.4, -.16, .2), .1, 4), .016, 4, CORD); p.lathe([(.10, -.2), (.13, -.18), (.10, -.14)], 8, CORD, -.36, 0, .2)
# ------------------------------------------------------------------ the Warm Wall: eleven ovens in a row, and people who lean on them
CLAY = [0xc9ab82, 0xc2a278, 0xd0b48c]
def loafwall(p, open_, w=4., h=5.2): # each bay swells like a loaf in its tin
    n, m = 10, 8; bulge = lambda u, v: 1.30 * (max(0, 1 - abs(u) ** 2.2)) ** .5 * (1 - .30 * max(0, .25 - v) / .25 - .92 * max(0, (v - .62) / .38) ** 2.2) + .06; X = [-1, -.93, -.78, -.55, -.24, 0, .24, .55, .78, .93, 1]; Y = [0, .10, .20, .33, .50, .66, .80, .92, 1.0]; hole = lambda u, v: abs(u) < .24 and .19 < v < .5
    P = lambda i, j: (X[i] * w / 2, Y[j] * h * (1.02 - .13 * abs(X[i]) ** 3 * min(1, Y[j] * 1.6)), bulge(X[i], Y[j]))
    V = [P(i, j) for j in range(m + 1) for i in range(n + 1)]; F, C = [], []
    for j in range(m):
        for i in range(n):
            um, vm = (X[i] + X[i + 1]) / 2, (Y[j] + Y[j + 1]) / 2; F.append([j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i]); C.append([0x9c8264, 0xb89a72, 0xdcc7a2, 0xc4ab86, 0xc0a682, 0xb3946c, 0xa3835c, 0x90734f][j])       # backs have polished one band for three hundred years
    p.add(V, F, C, 48, 0, True)
    for k in range(3): # cut across the top like a loaf
        x0 = -.95 + k * .78; q = [(x0 + t * .50, 3.30 + t * .95) for t in (0, .33, .66, 1)]; W = [.02, .14, .14, .02]; z = lambda x, y: bulge(x / (w / 2), y / h / 1.02) + .05; p.add([(x + s * d * .8, y - s * d * .5, z(x, y) - .0 * s) for (x, y), d in zip(q, W) for s in (-1, 1)], [[2 * i + 1, 2 * i + 3, 2 * i + 2, 2 * i] for i in range(3)], 0xe2d2b0, 20)
    p.push(0, 0, bulge(0, .28) - .10); I = arched(1.30, .92, .26, 6); I = [(a, b + 1.12) for a, b in I]; O = grow(I, .24); nI = len(I); O[0] = (O[0][0], 1.02); O[1] = (O[1][0], 1.02)
    for i in range(1, nI): # stones round the mouth
        j = (i + 1) % nI; plate(p, [I[i], O[i], O[j], I[j]][::1] if poly([I[i], O[i], O[j], I[j]]) > 0 else [I[j], O[j], O[i], I[i]], .0, .22 + .03 * (i % 2), [STONE2, dim(STONE1, .92), dim(STONE2, .9)][i % 3], .025)
    if open_:
        flat(p, I, .06, 0x2c211c, 0, True); G = [(a * .86, 1.12 + (b - 1.12) * .84) for a, b in I]; flat(p, G, .075, 0xd8703a, 1); G = [(a * .62, 1.14 + (b - 1.12) * .55) for a, b in I]; flat(p, G, .09, 0xffb45a, 1)
        for x, r in ((-.32, .12), (.05, .15), (.36, .11)): p.blob(r, 0x7a4a2c, x, 1.16 + r * .4, .16, sy=.6, sx=1.2, det=1, lump=.03)
        p.push(-.74, 1.12, .26, 0, -1.9); A = [(a + .65, b - 1.12) for a, b in I]; plate(p, A, 0, .05, IRN, .012, back=0); p.add([(a, b, 0) for a, b in A], [list(range(nI))[::-1]], dim(IRN, .8), 10); [p.box(.9, .06, .03, 0x5c5953, .6, v, .05, bev=0) for v in (.2, .6)]; p.pop()
    else: plate(p, I, .06, .10, IRN, .02); [front(p, 1.1, .07, .03, 0x5c5953, 0, v, .16, .01, sides='') for v in (1.32, 1.72)]; p.tube([[-.16, 1.50, .16], [-.16, 1.50, .24], [.16, 1.50, .24], [.16, 1.50, .16]], .022, 5, BRASS); [quad(p, *[(x + a, 1.92 + b, .172) for a, b in ((-.03, 0), (.03, 0), (.03, .1), (-.03, .1))], 0xffa040, mat=1) for x in (-.2, 0, .2)]
    p.box(1.9, .15, .62, STONE1, 0, .96, .22, bev=.035); [bracket(p, s * .66, .96, .46, .42, .02, .18, STONE2) for s in (-1, 1)]; p.pop()
    y = h - .02; [p.box(w / 2 - .015, .24, .95, pick(p, [STONE1, dim(STONE1, .94), STONE2]), s * w / 4, y, -.52, bev=.035) for s in (-1, 1)]; quad(p, (-w / 2, 0, -.9), (-w / 2, h, -.9), (w / 2, h, -.9), (w / 2, 0, -.9), 0x97806a); quad(p, (-w / 2, h * .80, -.02), (w / 2, h * .80, -.02), (w / 2, h, -.02), (-w / 2, h, -.02), dim(STONE2, .8), keep=True)
    p.lathe([(.30, y + .15), (.26, y + .85), (.34, y + 1.0), (.32, y + 1.12), (.20, y + 1.12), (0, y + 1.0)], 8, [0x97806f, 0x9d8574, 0x826d5e, 0x826d5e, 0x2f2b28], .95, .04, -.52, ang=45)
    for i, d in enumerate((.05, .30)): pass
@part('warmA', seed=311, reach=.6, gutter=.8, ground=True, ao=.8)             # one bay of the Warm Wall, 4 x 5.2: an oven at work. Set them side by side, 4 m apart; z = 0 is the back of the swelling, which comes forward 1.36
def _(p): loafwall(p, True)
@part('warmB', seed=312, reach=.6, gutter=.8, ground=True, ao=.8)             # the same with its door shut: bread is in. A bench for those who come at five
def _(p):
    loafwall(p, False)
    for s in (-1, 1): p.box(1.05, .09, .42, RAW, s * 1.36, .44, 1.42, bev=.02); [p.box(.10, .44, .34, OLD, s * 1.36 + e * .4, 0, 1.42, bev=0) for e in (-1, 1)]
@part('warmend', seed=313, reach=.6, gutter=.8, ground=True)                  # a pier of stone between the wall and what stands next to it, .8 x 5.6
def _(p): ys = [0, .92, 1.54, 2.50, 3.16, 4.0, 4.7, 5.4]; [p.box(.80 - .03 * (i % 2), b - a - .015, 1.75 - .05 * (i % 2), [STONE1, STONE2, dim(STONE1, .94)][i % 3], 0, a, 0, bev=.04) for i, (a, b) in enumerate(zip(ys, ys[1:]))]; p.box(1.0, .18, 1.95, STONE1, 0, 5.4, 0, bev=.05)
# ------------------------------------------------------------------ edges
@part('quayrim', seed=321, reach=.35, gutter=1)                               # the edge of an ordinary quay, 4 x .35 x 1: y = 0 is the paving, the wall below stands at z = 0 and the rim hangs a hand over it (+z). A ring to tie up to
def _(p):
    for a, b in ((-2, -.86), (-.86, .52), (.52, 2)): p.box(b - a - .015, .34, 1.0, pick(p, [dim(STONE1, .90), dim(STONE1, .84), dim(STONE1, .96)]), (a + b) / 2, -.30, -.40, bev=.045)
    p.push(-.2, -.12, .11, .35); P = [[math.sin(i / 10 * TAU) * .13, -.13 + math.cos(i / 10 * TAU) * .13, 0] for i in range(11)]; p.tube(P, .020, 4, IRN, cap=False); p.pop(); p.box(.12, .12, .06, IRN, -.2, -.18, .11, bev=.01)
@part('auntsrim', seed=322, reach=.45, gutter=1, ao=.8)                       # the Aunts' loading quay, 8 x 4.6 x 1.8: y = 0 is the paving. A heavy kerb with grooves worn by ropes, fenders of whole trunks down to -4.2, a post to moor to, and slots where spilled grain is swept through to the fish
def _(p):
    X = [-4, -2.55, -1.1, .4, 1.85, 4]; n = 17
    for a, b in zip(X, X[1:]): p.box(b - a - .02, .52, 1.25, pick(p, [STONE1, dim(STONE1, .93), dim(STONE1, 1.05), STONE2]), (a + b) / 2, -.36, -.48, bev=.05)
    for i, x in enumerate((-3.55, -1.35, 1.15, 3.4)):                        # trunks that take the knocks
        r = .19 + .02 * (i % 2); p.tube([[x, .30, .34], [x + .02, -1.2, .36], [x - .02, -2.8, .35], [x, -4.2, .33]], [r * .95, r, r * 1.03, r * .92], 7, [0x6b5a48, 0x5d4f40, 0x74624e, 0x63543f][i]); [p.lathe([(r + .01, y), (r + .035, y + .01), (r + .035, y + .13), (r + .01, y + .14)], 8, IRN if k else CORD, x, 0, .355, ang=40) for k, y in enumerate((-.35, -3.0))]; p.box(.16, .16, .36, OLD, x, -.75, .10, bev=0)
    for x in (-2.0, 2.3): p.box(.9, .13, .10, 0x3b3833, x, -.02, .125, bev=0); quad(p, (x - .45, .165, -.7), (x - .45, .165, .12), (x + .45, .165, .12), (x + .45, .165, -.7)[:3] if False else (x + .45, .165, -.7), 0xc2a868)
    p.lathe([(.30, .16), (.26, .30), (.24, .62), (.36, .78), (.40, .92), (.30, 1.06), (0, 1.12)], 10, [STONE2, 0x5a5650, 0x5a5650, 0x66625b, 0x706b63, 0x66625b], .1, 0, -.52, ang=45); [p.lathe([(.265, y), (.315, y + .03), (.315, y + .06), (.265, y + .09)], 9, CORD, .1, 0, -.52, ang=60) for y in (.32, .41, .50)]; rope(p, sag((.36, .40, -.45), (.62, .12, .16), .02, 4) + [np.array([.66, -.6, .20]), np.array([.62, -1.6, .20])], .035, 5)
    for i, x in enumerate((-3.0, -2.72, 3.0)): p.push(x, .16, -.72 + .1 * i, 0, i * .7); p.blob(.30, [0xcfc0a0, 0xbfae8c][i % 2], 0, .26 if i != 1 else .26, 0, sy=.95, sx=1., det=1, lump=.08); p.lathe([(.10, .48), (.07, .54), (.14, .62)], 6, 0xbfae8c); p.pop() if i != 1 else p.pop()
@part('flags', seed=323, reach=.3, gutter=1)                                  # paving, 4 x 4: y = 0 is its top
def _(p):
    from m_walls import paving
    paving(p, 4, 4, 0., 4, 5, cols=[dim(STONE1, k) for k in (.76, .82, .87, .79, .91)], tooth=.42)
