"""What stands and floats along the water: granaries, the mill wheel, boats, the Warm Wall and the edges of the quays. What floats has the water line at y = 0; what turns has its axle at the origin."""
from family import *
from m_house import moon, leaves, flatbread, steamer, verge
STRAW1, STRAW2 = 0xb7a070, 0xa58e60
def turned(p, n, L, cols, ang=12, a0=0, a1=TAU, z=0., inward=False, mat=0): # staves: L gives (radius, height) from the foot up; every stave has a tone of its own and stands a finger in or out
    for i in range(n):
        a, b = lerp(a0, a1, i / n), lerp(a0, a1, (i + 1) / n); e = 0; c = cols[i % len(cols)] if not callable(cols) else cols(i, (a + b) / 2); V = [(math.sin(t) * (r + e), h, math.cos(t) * (r + e) + z) for r, h in L for t in (a, b)]; F = [[2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2] for k in range(len(L) - 1)]; p.add(V, F if not inward else [f[::-1] for f in F], c if not isinstance(c, list) else c[:len(F)], ang, mat)
def hoop(p, r, y, h=.16, d=.06, n=28, col=IRN, x=0, z=0): p.lathe([(r, y), (r + d, y + .01), (r + d, y + h - .01), (r, y + h)], n, col, x, 0, z, ang=40)
@part('granary', seed=301, reach=.8, gutter=.8, ground=True, ao=.8)           # one of the Aunts, 10 x 30 x 10: three bellied bins one on the other, staves and hoops, an eave of tiles round each waist, and over all of it the wide hat of somebody who works in the rain, tied with a ribbon (T1). T0 is the lime of her apron on the side of the quay (+z), so that spilled grain is seen
def _(p):
    B = [[(3.30, 1.75), (3.92, 3.6), (4.02, 5.6), (3.66, 8.0), (3.16, 9.5)], [(2.98, 9.3), (3.40, 11.2), (3.42, 13.0), (3.06, 15.2), (2.66, 16.4)], [(2.50, 16.2), (2.80, 17.8), (2.80, 19.8), (2.46, 21.9), (2.10, 23.2)]]; allb = [q for b in B for q in b]
    rad = lambda y: next((lerp(a, b, (y - u) / (v - u)) for bb in B[::-1] for (a, u), (b, v) in zip(bb, bb[1:]) if u - 1e-6 <= y <= v + 1e-6), 3); wood = [0x9a8a6e, 0x8e7f65, 0xa3937a, 0x94866c, 0x877860]
    def tone(i, a): w = wood[(i * 3) % 5]; a = (a + math.pi) % TAU - math.pi; l = T0([.96, 1.0, .98][i % 3]); return [l] * 4 if abs(a) < .82 else [w] * 4
    turned(p, 24, B[0], tone, 14); [turned(p, n, b, lambda i, a: [wood[(i * 3) % 5]] * 4, 14) for n, b in ((22, B[1]), (20, B[2]))]; p.add([(math.sin(i / 18 * TAU) * 3.3, 1.76, math.cos(i / 18 * TAU) * 3.3) for i in range(18)], [list(range(18))[::-1]], dim(OLD, .8), 10)
    for y in (2.3, 4.5, 7.2, 10.2, 12.1, 14.4, 17.0, 18.8, 21.2): hoop(p, max(rad(y), rad(y + .18)) - .01, y, .18, .07, 24, 0x6d5a3e)
    def eaves(y, r0, r1, n): # a ring of tiles
        S = lambda q, t: (lambda a, R: A3(math.sin(a) * R, y + .95 * (.55 * t + .45 * t * t) + .16 * abs(((q % 3) - 1.5) / 1.5) ** 2.4 * (1 - t), math.cos(a) * R))(q / n * TAU, lerp(r1, r0, t)); m = n
        for i in range(m):
            o = A3(math.sin((i + .5) / n * TAU), 0, math.cos((i + .5) / n * TAU)); grid(p, [[S(i, t), S(i + 1, t)] for t in (0, .22, 1)], o + A3(0, 1, 0), [T1(.62), BED], 40, True); s = A3(o[2], 0, -o[0]); roll(p, [S(i + .5, 0), S(i + .5, .22), S(i + .5, 1)], s, .13, .12, T1(1.05), band=1); grid(p, [[S(i, 0), S(i + 1, 0)], [S(i, 0) - A3(0, .16, 0), S(i + 1, 0) - A3(0, .16, 0)]], o, TIM); a, b = i / n * TAU, (i + 1) / n * TAU; face(p, [S(i, 0) - A3(0, .16, 0), S(i + 1, 0) - A3(0, .16, 0), (math.sin(b) * r0, y - .10, math.cos(b) * r0), (math.sin(a) * r0, y - .10, math.cos(a) * r0)], [[0, 1, 2, 3]], (0, -1, 0), dim(SOFF, .8))
    eaves(8.62, 3.0, 4.72, 21); eaves(15.58, 2.52, 4.10, 18)
    for i in range(9): # feet of stone with wide heads: no rat climbs over them
        a = (i + .5) / 9 * TAU; p.lathe([(.44, 0), (.36, .3), (.30, .72), (.34, .92), (.70, .98), (.76, 1.06), (.70, 1.2), (.46, 1.29), (.2, 1.32)], 11, [dim(STONE2, [.95, 1.05, 1][i % 3])] * 4 + [STONE1] * 4, math.sin(a) * 2.72, 0, math.cos(a) * 2.72, ang=40)
    for i in range(3): a = i / 3 * math.pi; p.beam([math.sin(a) * 3.3, 1.54, math.cos(a) * 3.3], [-math.sin(a) * 3.3, 1.54, -math.cos(a) * 3.3], .32, OLD, h=.34, bev=0)
    # her hat: a low cone of straw, wider than she is, a little askew
    p.push(0, 22.2, 0, .035, 0, .045); H = [(5.35, -.35), (4.2, .62), (3.05, 1.72), (1.95, 2.95), (.95, 4.25), (.30, 5.25), (.12, 5.75)]; n = 24
    for k, (a, b) in enumerate(zip(H, H[1:])): V = [(math.sin((i + .5 * (k % 2) * 0) / n * TAU) * r, h, math.cos(i / n * TAU) * r) for r, h in (a, b) for i in range(n)]; p.add(V, [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)], [dim([STRAW1, STRAW2][(i + k) % 2], [.98, 1.05, 1.][int(p.r.random() * 3)]) for i in range(n)], 14)
    p.add([(math.sin(i / 20 * TAU) * r, h, math.cos(i / 20 * TAU) * r) for r, h in ((5.33, -.38), (1.9, .95)) for i in range(20)], [[20 + i, 20 + (i + 1) % 20, (i + 1) % 20, i] for i in range(20)], dim(STRAW2, .66), 30); p.lathe([(5.36, -.42), (5.44, -.34), (5.34, -.24)], 24, T1(1), ang=50); p.lathe([(3.10, 1.70), (3.16, 1.78), (2.96, 1.98)], 24, T1(1.05), ang=40)
    p.lathe([(.16, 5.6), (.13, 6.0), (.34, 6.25), (.46, 6.6), (.38, 6.6), (.28, 6.4), (0, 6.36)], 8, [T1(.9), T1(1), T1(1.), T1(1.1), T1(.7), 0x86a3a6], ang=40)
    for s in (-1, 1): p.add([(s * 2.30, .30, .9), (s * 2.44, .30, .42), (s * 1.02, -4.0, 2.62), (s * .72, -4.0, 2.80)], [[0, 1, 2, 3], [3, 2, 1, 0]], T1(.98), 20); p.add([(s * .06, -4.05, 2.84), (s * .86, -3.62, 2.92), (s * .94, -4.35, 2.96)], [[0, 1, 2], [2, 1, 0]], T1(1.05), 10); p.add([(s * .02, -4.1, 2.86), (s * .40, -4.2, 2.90), (s * .62, -5.9, 3.12), (s * .22, -6.05, 3.12)], [[0, 1, 2, 3], [3, 2, 1, 0]], T1(.92), 10)
    p.pop()
    for s in (-1, 1): a = s * .40; y = 19.9; r0 = rad(y) - .02; p.push(math.sin(a) * r0, y, math.cos(a) * r0, -.05, a); moon(p, 0, 0, .54, 0, 'wave', 12); p.pop() # two round windows under the hat. Yes, everybody sees a face
    y = 11.3; r0 = rad(y); p.push(0, y, r0 - .04); ring(p, rect(-.92, .92, 0, 1.92), rect(-.78, .78, .06, 1.78), 0, .24, TIM); leaves(p, -.78, .78, .06, 1.78, .06, 2, .45); p.box(2.1, .12, .85, TIM, 0, -.14, .38, bev=0); [bracket(p, s * .8, -.14, .72, .62) for s in (-1, 1)]; p.pop()                                              # the door where the grain goes in
    r0 = rad(4.2); p.beam([0, 4.6, r0 - .3], [0, 2.75, r0 + 1.35], .62, 0x85735c, h=.10, bev=0); [p.beam([s * .32, 4.72, r0 - .3], [s * .32, 2.87, r0 + 1.35], .07, TIM, h=.26, bev=0) for s in (-1, 1)]; p.box(.86, .75, .36, TIM, 0, 4.3, r0 - .02, bev=.03); p.box(.09, 1.0, .06, TIM, 0, 4.9, r0 + .14, bev=0)   # and the chute where it comes out
    a = .98; p.push(math.sin(a) * rad(3), 1.95, math.cos(a) * rad(3), .06, a); ring(p, rect(-.6, .6, 0, 1.94), rect(-.48, .48, .05, 1.82), -.2, .22, TIM); leaves(p, -.48, .48, .05, 1.82, .06, 1, .4); p.box(1.3, .10, 1.2, TIM, 0, -.12, .55, bev=0); [p.box(1.0, .07, .28, RAW, 0, -.50 - i * .36, 1.15 + i * .26, bev=0) for i in range(4)]; [p.beam([s * .52, -.05, 1.0], [s * .52, -1.95, 2.35], .08, OLD, h=.2, bev=0) for s in (-1, 1)]; p.pop()
@part('mill', fine=1, seed=302, reach=.45, gutter=1, ao=.8)                           # moves: 6 x 6 x 1.6, turns about z. Every paddle is a baker's shovel set a little aslant, so that it shows its face to the front; the rims are twelve straight boards each
def _(p):
    n = 12
    for i in range(n):
        a = i / n * TAU; p.push(0, 0, 0, 0, 0, a); p.box(.12, 2.35, .14, [RAW, 0x7d6c56, 0x94826a][i % 3], 0, .25, 0, bev=.0); P = [(-.62, 0), (.62, 0), (.70, .30), (.62, .72), (.34, .88), (-.34, .88), (-.62, .72), (-.70, .30)]; p.push(0, 2.12, 0, 0, math.pi / 2 - .62); p.slab(P, .07, [0x8d7a60, 0x7f6d56, 0x96836a][i % 3], bev=.012); p.box(.26, .5, .12, 0x6b5a48, 0, -.12, 0, bev=0); p.pop(); p.pop()
    for z in (-.48, .48):
        for r0, r1, c in ((2.30, 2.66, TIM), (.96, 1.16, OLD)): p.push(0, 0, z * (1.5 if r0 > 1.5 else 1), math.pi / 2); m = n if r0 > 1.5 else 14; p.lathe([(r0, -.06), (r1, -.06), (r1, .06), (r0, .06), (r0, -.06)], m, c, ang=30); p.pop()
    for i in range(n): a = (i + .5) / n * TAU; p.push(0, 0, 0, 0, 0, a); p.box(.12, .11, 1.36, OLD, 0, 2.36, 0, bev=0); [p.box(.17, 1.45, .10, TIM, 0, 1.02, e * .66, bev=0) for e in (-1, 1) if i % 3 == 0]; p.pop() if i % 2 else p.pop()
    p.push(0, 0, 0, math.pi / 2); p.lathe([(0, -.80), (.16, -.80), (.16, -.42), (.34, -.40), (.38, -.2), (.38, .2), (.34, .40), (.16, .42), (.16, .80), (0, .80)], 10, [IRN, IRN, OLD, TIM, dim(TIM, 1.1), TIM, OLD, IRN, IRN], ang=40); p.pop()
@part('pontoon', fine=1, seed=303, reach=.4, gutter=1)                                # 3 x 1.2 x 8, water at y = 0, deck at .45. It floats on sealed jars
def _(p):
    thrift(p)
    for i in range(12): p.box(3.0 - .10 * p.r.random(), .07, .645, BOARD3[(i * 5) % 4], p.j(.04), .38, -3.67 + i * .667, bev=0)
    for s in (-1, 1): p.box(.16, .16, 7.9, TIM, s * 1.28, .22, 0, bev=.0); p.box(.14, .14, 7.9, OLD, s * .28, .24, 0, bev=0)
    for s in (-1, 1):
        for i in range(5):
            z = -3.2 + i * 1.6; p.push(s * .78, -.18, z, math.pi / 2, 0, 0); p.lathe([(0, -.70), (.18, -.68), (.43, -.28), (.43, .22), (.19, .62), (0, .64)], 6, [0x8a6e5c, 0x957763, 0x9c7e6a, 0x957763, 0xc9b78a], ang=60); p.pop(); p.tube([[s * 1.36, .34, z], [s * 1.24, -.10, z], [s * .98, -.52, z]], .024, 3, CORD, cap=False)
    for s in (-1, 1): p.cyl(.11, .09, .50, 7, TIM, s * 1.2, .44, s * 3.5, bev=.02); p.lathe([(.15, .58), (.16, .62), (.15, .66)], 8, CORD, s * 1.2, 0, s * 3.5)
BOARD3 = [0x85735c, 0x79684f, 0x907e66, 0x6f5f4b]
@part('barge', fine=1, seed=304, reach=.5, gutter=1, ao=.8)                           # 16 x 2.6 x 4, bow along +z, water at y = 0. Folded, not bent: flat sides and sharp creases, a bow like the flap of a letter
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
        quad(p, *[(s * w, a, b) for a, b in ([(.3, 1.6), (.3, -1.5), (1.7, -1.5), (1.7, 1.6)] if s > 0 else [(.3, -1.5), (.3, 1.6), (1.7, 1.6), (1.7, -1.5)])], T0(.97)); p.push(s * w, 0, 0, 0, s * math.pi / 2); window(p, 'wave', -.8, .8, .92, 1.40, 0, .07, f=.06); p.pop()
        p.push(0, 0, 1.6 if s > 0 else -1.5, 0, 0 if s > 0 else math.pi); K = [(0, 1.), (.13, .765), (.42, .605), (.74, .32), (1., .01)]; flat(p, [(-w, .3), (w, .3), (w, 1.7)] + [(a * w, 1.68 + b * .85) for a, b in K[::-1]][1:] + [(-a * w, 1.68 + b * .85) for a, b in K[1:-1]] + [(-w, 1.7)], 0, T0(1.)); (leaves(p, -.42, .42, .34, 1.62, .02, 1, .4) if s > 0 else window(p, 'wave', -.5, .5, .92, 1.42, 0, .07, f=.06)); p.pop()
        for (a, u), (b, v) in zip(K, K[1:]): r = 1.55; V = [(s * a * r, 1.68 + u * .95, 1.95), (s * b * r, 1.68 + v * .95 - .05, 1.95), (s * b * r, 1.68 + v * .95 - .05, -1.85), (s * a * r, 1.68 + u * .95, -1.85)]; V += [(x, y - .10, z) for x, y, z in V]; F = [[0, 1, 2, 3], [4, 5, 1, 0], [3, 2, 6, 7], [7, 6, 5, 4]]; F += [[1, 5, 6, 2]] if b == 1. else []; p.add(V, F if s > 0 else [f[::-1] for f in F], [dim(TILE, [1., 1.10, .94, 1.04][K.index((a, u))]), TIM, TIM, 0x5d4f40, T1(1)][:len(F)], 12)
    p.box(.14, .12, 3.9, OLD, 0, 2.62, .05, bev=0); p.pop()
    p.tube([[.0, 1.35, -7.2], [.25, 1.55, -8.0], [.7, .4, -9.3], [.95, -.35, -9.9]], [.05, .055, .05, .045], 6, RAW); p.push(.95, -.35, -9.9, .5, -.3); p.box(.10, .75, .5, 0x7d6c56, 0, -.5, 0, bev=.02); p.pop()
@part('tub', fine=1, seed=305, reach=.3, gutter=1)                                    # 2 x .9 x 1.4, water at y = 0: half a barrel with one oar
def _(p):
    sx, sz, n = 1.0, .70, 25; R = [(.80, -.32), (.92, .05), (.97, .50)]
    for i in range(n):
        a, b = i / n * TAU, (i + 1) / n * TAU; c = [0x85735c, 0x79684f, 0x907e66, 0x6f5f4b][(i * 3) % 4]; V = [(math.sin(t) * r * sx, h + (.05 if i % 5 == 0 and h > .4 else 0), math.cos(t) * r * sz) for r, h in R for t in (a, b)] + [(math.sin(t) * (r - .06) * sx, h + (.05 if i % 5 == 0 and h > .4 else 0), math.cos(t) * (r - .06) * sz) for r, h in ((.97, .50), (.80, -.24)) for t in (a, b)]; p.add(V, [[0, 1, 3, 2], [2, 3, 5, 4], [4, 5, 7, 6], [6, 7, 9, 8]], [c, c, dim(c, 1.1), dim(c, .85)], 14)
    p.add([(math.sin(i / n * TAU) * .76, -.24, math.cos(i / n * TAU) * .53) for i in range(n)], [list(range(n))], 0x5d4f40, 10); p.add([(math.sin(i / n * TAU) * .80, -.32, math.cos(i / n * TAU) * .56) for i in range(n)], [list(range(n))[::-1]], OLD, 10)
    for r, y in ((.905, -.05), (.965, .30)): p.lathe([(r, y), (r + .03, y + .005), (r + .03, y + .075), (r, y + .08)], n, IRN, sx=sx, sz=sz + .006, ang=40)
    p.box(1.5, .05, .26, RAW, 0, .20, .08, bev=.012); p.push(.30, .54, .16, 0, .5, .06); p.tube([[-1.15, .06, 0], [.62, .0, 0]], .025, 6, RAW); p.slab([(0, -.05), (.36, -.09), (.42, 0), (.36, .09), (0, .05)], .035, 0x96836a, .58, 0, 0, math.pi / 2, bev=.008); p.pop()
    p.tube(sag((-.86, .56, .1), (-.4, -.16, .2), .1, 4), .016, 4, CORD); p.lathe([(.10, -.2), (.13, -.18), (.10, -.14)], 8, CORD, -.36, 0, .2)
# ------------------------------------------------------------------ the Warm Wall: eleven ovens in a row, and people who lean on them
CLAY = [0xb58a5c, 0xc39a6a, 0xcfae80, 0xc8a474, 0xbd9767, 0xa9824f]
BRICK = [0xa8644a, 0x97573f, 0xb57a5e, 0x8c5240, 0xa36a4c]
def hearth(p, y0, z1):
    """What one sees through the mouth: a vault of clay, light where the fire is, a floor of stone, and round loaves behind and beside the fire. The flames themselves are drawn by the game (fires.ts), at x 0, y .99, z .66."""
    O = [(-.80, .90), (-.80, 1.45), (-.62, 1.87), (-.25, 2.12), (.25, 2.12), (.62, 1.87), (.80, 1.45), (.80, .90)]; fl = lambda z: .90 + .11 * (z1 - z) / 1.1; Z = [(z1, 1.), (.85, .98), (.18, .90)]; R = [[(x * k, y if y > 1 else fl(z), z) for x, y in O] for z, k in Z]
    for q, col in ((0, [0x35170f, 0x2e1510, 0x27120f]), (1, [0x5f2814, 0x4f2013, 0x3f1a11])): A, B = R[q], R[q + 1]; p.add(A + B, [[i, i + 8, i + 9, i + 1] for i in range(7)], [col[[0, 0, 1, 2, 1, 0, 0][i]] for i in range(7)], 30, 1, True)
    p.add(R[2], [list(range(8))[::-1]], 0x732f16, 10, 1, True); flat(p, [(math.cos(i / 9 * TAU) * .46, 1.30 + math.sin(i / 9 * TAU) * .44) for i in range(9)], .19, 0x98431c, 1, True)
    X, S = [-.80, -.27, .30, .80], [z1, .93, .55, .18]
    for i in range(3): [quad(p, *[(x * (1 if z > .8 else .95), fl(z), z) for x, z in ((X[i] + .008, S[j] - .008), (X[i + 1] - .008, S[j] - .008), (X[i + 1] - .008, S[j + 1] + .008), (X[i] + .008, S[j + 1] + .008))], [0x7c4c32, 0x6d422c, 0x89573a][(i * 2 + j) % 3], True, 1) for j in range(3)]
    quad(p, (-.80, fl(z1) - .012, z1), (.80, fl(z1) - .012, z1), (.76, fl(.18) - .012, .18), (-.76, fl(.18) - .012, .18), 0x4a2a1e, True, 1)
    for x, z, k in ((-.47, .99, .185), (.48, .95, .19), (-.42, .55, .19), (.40, .52, .18), (-.02, .33, .17)): p.lathe([(k * .94, 0), (k, .05), (k * .84, .105), (k * .45, .145), (0, .15)], 8, [0x9c5626, 0xc98440, 0xe3a75c, 0xf0c17c], x, fl(z), z, mat=1); p.push(x, fl(z) + .149, z, 0, x * 5); [p.box(k * .9, .006, .022, 0xa8662f, 0, 0, 0, bev=0, ry=q, mat=1) for q in (.5, 2.1)]; p.pop()
    p.lathe([(.27, 0), (.22, .06), (.12, .10), (0, .115)], 9, [0x5e2114, 0xb8421e, 0xe8742c], 0, fl(.66), .66, sz=.8, mat=1); [p.beam(a, b, .085, c, mat=1) for a, b, c in (((-.27, .985, .60), (.16, 1.10, .74), 0x3a1a14), ((.28, .985, .78), (-.12, 1.13, .58), 0x4c2018), ((-.05, .98, .90), (.02, 1.12, .60), 0x31160f))]
def ovenwall(p, open_, w=4., h=4.05):
    """A bay: the belly of a clay oven, tall as a room, grown out of the wall. Bread wide as a tray is slapped to the inside of it. The ring round the belly is the baker's stamp, the same as on the bread."""
    Y = [0, .28, .62, 1.0, 1.5, 2.1, 2.7, 3.2, 3.62, 3.86]; RR = [1.50, 1.60, 1.70, 1.76, 1.78, 1.70, 1.50, 1.18, .72, .30]; n = 12; P = lambda i, k: A3(-math.cos(i / n * math.pi) * RR[k], Y[k], .04 + math.sin(i / n * math.pi) ** .85 * RR[k] * .80)
    c = [dim(CLAY[0], .84), CLAY[0], dim(CLAY[2], 1.06), CLAY[2], CLAY[3], CLAY[3], CLAY[4], dim(CLAY[4], .94), CLAY[5]]; V = [P(i, k) for k in range(len(Y)) for i in range(n + 1)]; W = [(k, i) for k in range(len(Y) - 1) for i in range(n) if not (open_ and 2 <= k <= 4 and 4 <= i <= 7)]; p.add(V, [[k * (n + 1) + i, k * (n + 1) + i + 1, (k + 1) * (n + 1) + i + 1, (k + 1) * (n + 1) + i] for k, i in W], [c[k] for k, i in W], 60, 0, True)       # backs have polished one band for three hundred years
    quad(p, (-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, h, 0), (-w / 2, h, 0), T0(1), keep=True); foot(p, ((-w / 2, -1.52), (1.52, w / 2)), .46, .10); quad(p, (w / 2, 0, -.9), (-w / 2, 0, -.9), (-w / 2, h, -.9), (w / 2, h, -.9), T0(.94))
    def on(a, y): # a point on the belly and the way it looks
        k = next(k for k in range(len(Y) - 1) if y <= Y[k + 1]); u = (y - Y[k]) / (Y[k + 1] - Y[k]); r = lerp(RR[k], RR[k + 1], u); return A3(math.sin(a) * r, y, .04 + abs(math.cos(a)) ** .85 * r * .80), A3(math.sin(a), (RR[k] - RR[k + 1]) / (Y[k + 1] - Y[k]), math.cos(a))
    for i in range(11): # the stamp: a wreath of dents over the mouth
        t = lerp(-.62, .62, i / 10); q, o = on(t * 1.05, 2.52 + .34 * math.cos(t * 2.4)); o /= np.linalg.norm(o); s = np.cross((0, 1, 0), o); s /= np.linalg.norm(s); u = np.cross(o, s); face(p, [q + o * .035 + s * math.cos(k / 5 * TAU + .3) * .085 + u * math.sin(k / 5 * TAU + .3) * .11 for k in range(5)], [[0, 1, 2, 3, 4]], o, 0x7d5836 if i % 2 else dim(CLAY[2], 1.12))
    y0 = 1.42; q, _o = on(0, y0); p.push(0, y0, q[2] - .06, -.10); r = .56; m = 12; C = lambda R: [(math.cos(i / m * TAU) * R, math.sin(i / m * TAU) * R) for i in range(m)]
    for i in range(14): a = (i + .5) / 14 * TAU; p.push(math.cos(a) * (r + .005), math.sin(a) * (r + .005), .055 + p.j(.012), 0, 0, a - math.pi / 2 + p.j(.02)); p.box(.240, .235 + p.j(.012), .34, BRICK[(i * 3) % 5], bev=.022, tx=1.42); p.pop()   # a ring of bricks set on edge
    if open_:
        p.pop(); B = [P(i, 2) for i in range(4, 9)] + [P(8, 3), P(8, 4)] + [P(i, 5) for i in range(8, 3, -1)] + [P(4, 4), P(4, 3)]; zc = q[2] - .06; T = [math.atan2(b[1] - y0, b[0]) for b in B]; F = lambda R, d: [(math.cos(a) * R, y0 + math.sin(a) * R * .995 - d * .10, zc + d - math.sin(a) * R * .10) for a in T]; m = len(B)
        A_, B_, C_ = F(.62, .09), F(.575, .10), F(.55, -.12); p.add(B + A_, [[i, (i + 1) % m, m + (i + 1) % m, m + i] for i in range(m)], [CLAY[2]] * m, 60, 0, True); p.add(B_ + C_, [[i, (i + 1) % m, m + (i + 1) % m, m + i] for i in range(m)], 0x5a2c1c, 60, 1, True); hearth(p, y0, 1.28); p.push(0, y0, zc, -.10)
    else: p.push(0, 0, .16); p.lathe([(0, 0)], 3, 0) if False else flat(p, C(r + .06), .10, T2(1.)); A_ = C(r + .06); p.add([(*a, .0) for a in A_] + [(*a, .10) for a in A_], [[i, (i + 1) % m, m + (i + 1) % m, m + i] for i in range(m)], T2(.8), 40); front(p, 1.02, .10, .06, TIM, 0, -.05, .10, .01); p.tube([[-.14, .05, .15], [-.10, .05, .25], [.10, .05, .25], [.14, .05, .15]], .026, 4, OLD); [quad(p, *[(x + a, r + .02 + b, .18) for a, b in ((-.035, 0), (.035, 0), (.035, .07), (-.035, .07))], 0xffa040, mat=1) for x in (-.16, 0, .16)]; p.pop()
    p.pop(); p.box(1.7, .12, .56, STONE1, 0, .60, q[2] + .10, bev=.03); [p.box(.22, .60, .34, STONE2, s * .58, 0, q[2] + .10, bev=.02) for s in (-1, 1)]
    # the wall wears an eave of tiles like any house; the smoke comes out under it
    for s, y1, z1 in ((1, h - .10, .80), (-1, h - .10, -1.45)):
        z_ = -.35; S = lambda x, t: A3(x, y1 + .80 * rise(t) + .10 * abs(x / 2) ** 2.4, lerp(z1, z_, t)); X = [-2, -1.2, 0, 1.2, 2]; grid(p, [[S(x, t) for x in X] for t in (0, .22, 1)], (0, 1, 0), [T1(.62)] * 4 + [BED] * 4, 40, True); [roll(p, [S(x, 0), S(x, .22), S(x, .97)], (1, 0, 0), disc=T1(1.05) if s > 0 else None, band=1) for x in [lerp(-1.8, 1.8, i / 9) for i in range(10)]]; eave(p, [S(x, 0) - A3(0, .02, 0) for x in X], [A3(x, y1 + .05, 0 if s > 0 else -.9) for x in X], (0, 0, s), 6 if s > 0 else 0, .13)
    ridge(p, [(x, h + .68 + .10 * abs(x / 2) ** 2.4, -.35) for x in (-2, -1, 0, 1, 2)], k=.8); [quad(p, (x - .16, h - .36, .012), (x + .16, h - .36, .012), (x + .16, h - .18, .012), (x - .16, h - .18, .012), 0x3a2e28) for x in (-1.7, 1.7)]
@part('warmA', fine=1, seed=311, reach=.6, gutter=.8, ground=True, ao=.8)             # one bay of the Warm Wall, 4 x 5.2: an oven at work. Set them side by side, 4 m apart; z = 0 is the wall, the belly comes forward 1.46
def _(p):
    ovenwall(p, True); p.push(-1.62, 0, 1.0, -.16, 0, .06); p.tube([[0, 0, 0], [0, 2.1, 0]], .028, 4, RAW); p.box(.34, .46, .03, PALE, 0, 2.05, 0, bev=0); p.pop()                # the long hook and the paddle
    [flatbread(p, .50 + p.j(.02), .725 + i * .05, 1.58, .22, 0, i < 3) for i in range(4)]; steamer(p, -.52, .72, 1.58, True, .235)
@part('warmB', seed=312, reach=.6, gutter=.8, ground=True, ao=.8)             # the same with its lid on: bread is in. A bench for those who come at five
def _(p):
    ovenwall(p, False)
    for s in (-1, 1): p.box(1.0, .08, .40, RAW, s * 1.45, .42, 1.36, bev=.02); [p.box(.10, .42, .32, OLD, s * 1.45 + e * .38, 0, 1.36, bev=0) for e in (-1, 1)]
@part('warmend', seed=313, reach=.6, gutter=.8, ground=True)                  # a pier between the wall and what stands next to it, .8 x 5.6: stone, with a small roof
def _(p):
    ys = [0, .92, 1.54, 2.50, 3.16, 4.0, 4.7]; [p.box(.80 - .03 * (i % 2), b - a - .015, 1.75 - .05 * (i % 2), [STONE1, STONE2, dim(STONE1, .94)][i % 3], 0, a, 0, bev=.04) for i, (a, b) in enumerate(zip(ys, ys[1:]))]
    for s in (-1, 1): S = lambda x, t: A3(x, 4.66 + .62 * rise(t) + .10 * abs(x / .62) ** 2.4, s * 1.22 * (1 - t)); X = [-.62, 0, .62]; grid(p, [[S(x, t) for x in X] for t in (0, .25, 1)], (0, 1, 0), [T1(.62)] * 2 + [BED] * 2, 40, True); [roll(p, [S(x, 0), S(x, .25), S(x, .96)], (1, 0, 0), disc=T1(1.05), band=1) for x in (-.48, -.16, .16, .48)]; eave(p, [S(x, 0) - A3(0, .02, 0) for x in X], [A3(x, 4.72, s * .8) for x in X], (0, 0, s), 0, .12); [verge(p, [S(e * .62, t) for t in (0, .5, 1)], e, .14) for e in (-1, 1)]
    ridge(p, [(x, 5.26 + .10 * abs(x / .62) ** 2.4, 0) for x in (-.62, -.3, 0, .3, .62)], k=.7)
# ------------------------------------------------------------------ edges
@part('quayrim', seed=321, reach=.35, gutter=1)                               # the edge of an ordinary quay, 4 x .35 x 1: y = 0 is the paving, the wall below stands at z = 0 and the rim hangs a hand over it (+z). A ring to tie up to
def _(p):
    for a, b in ((-2, -.86), (-.86, .52), (.52, 2)): p.box(b - a - .015, .34, 1.0, pick(p, [dim(STONE1, .90), dim(STONE1, .84), dim(STONE1, .96)]), (a + b) / 2, -.30, -.40, bev=.045)
    p.push(-.2, -.12, .11, .35); P = [[math.sin(i / 10 * TAU) * .13, -.13 + math.cos(i / 10 * TAU) * .13, 0] for i in range(11)]; p.tube(P, .020, 4, IRN, cap=False); p.pop(); p.box(.12, .12, .06, IRN, -.2, -.18, .11, bev=.01)
@part('auntsrim', fine=1, seed=322, reach=.45, gutter=1, ao=.8)                       # the Aunts' loading quay, 8 x 4.6 x 1.8: y = 0 is the paving. A heavy kerb with grooves worn by ropes, fenders of whole trunks down to -4.2, a post to moor to, and slots where spilled grain is swept through to the fish
def _(p):
    X = [-4, -2.55, -1.1, .4, 1.85, 4]; n = 17
    for a, b in zip(X, X[1:]): p.box(b - a - .02, .52, 1.25, pick(p, [STONE1, dim(STONE1, .93), dim(STONE1, 1.05), STONE2]), (a + b) / 2, -.36, -.48, bev=.05)
    for i, x in enumerate((-3.55, -1.35, 1.15, 3.4)):                        # trunks that take the knocks
        r = .19 + .02 * (i % 2); p.tube([[x, .30, .34], [x + .02, -1.2, .36], [x - .02, -2.8, .35], [x, -4.2, .33]], [r * .95, r, r * 1.03, r * .92], 7, [0x6b5a48, 0x5d4f40, 0x74624e, 0x63543f][i]); [p.lathe([(r + .01, y), (r + .035, y + .01), (r + .035, y + .13), (r + .01, y + .14)], 8, IRN if k else CORD, x, 0, .355, ang=40) for k, y in enumerate((-.35, -3.0))]; p.box(.16, .16, .36, OLD, x, -.75, .10, bev=0)
    for x in (-2.0, 2.3): p.box(.9, .13, .10, 0x3b3833, x, -.02, .125, bev=0); quad(p, (x - .45, .165, -.7), (x - .45, .165, .12), (x + .45, .165, .12), (x + .45, .165, -.7)[:3] if False else (x + .45, .165, -.7), 0xc2a868)
    p.lathe([(.30, .16), (.26, .30), (.24, .62), (.36, .78), (.40, .92), (.30, 1.06), (0, 1.12)], 10, [STONE2, 0x5a5650, 0x5a5650, 0x66625b, 0x706b63, 0x66625b], .1, 0, -.52, ang=45); [p.lathe([(.265, y), (.315, y + .03), (.315, y + .06), (.265, y + .09)], 9, CORD, .1, 0, -.52, ang=60) for y in (.32, .41, .50)]; rope(p, sag((.36, .40, -.45), (.62, .12, .16), .02, 4) + [np.array([.66, -.6, .20]), np.array([.62, -1.6, .20])], .035, 5)
    for i, x in enumerate((-3.0, -2.72, 3.0)): p.push(x, .16, -.72 + .1 * i, 0, i * .7); p.blob(.30, [0xcfc0a0, 0xbfae8c][i % 2], 0, .26 if i != 1 else .26, 0, sy=.95, sx=1., det=1, lump=.08); p.lathe([(.10, .48), (.07, .54), (.14, .62)], 6, 0xbfae8c); p.pop() if i != 1 else p.pop()
@part('setts', seed=327, reach=.25, gutter=1)                                 # the paving of a street, 4 x 4: half as large as `flags`, in rows of uneven depth, rubbed smooth and pale along the middle
def _(p):
    from m_walls import flag
    zs = [-2, -1.44, -.95, -.36, .12, .74, 1.22, 2]; cols = [dim(STONE1, k) for k in (.74, .81, .86, .78, .9)]
    for r, (a, b) in enumerate(zip(zs, zs[1:])):
        x = -2 + (.31 if r % 2 else 0); n = 5 + (r % 3 == 1); w = 4 / n
        for k in range(n): u = x + k * w + (p.j(.07) if k else 0); v = x + (k + 1) * w + (p.j(.05) if k < n - 1 else 0); flag(p, u, max(v, u + .3), a, b, 0., dim(pick(p, cols), 1.08 if abs((a + b) / 2) < .7 else 1.), b=.028, g=.012)
@part('flags', seed=323, reach=.3, gutter=1)                                  # paving, 4 x 4: y = 0 is its top
def _(p):
    from m_walls import paving
    paving(p, 4, 4, 0., 4, 5, cols=[dim(STONE1, k) for k in (.76, .82, .87, .79, .91)], tooth=.42)
