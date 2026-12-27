"""The little roof on a courtyard wall of the delta, by the length, and the post a wall ends in. T0 is the clay of the roof it belongs to."""
from kit import *
T = lambda k=1.: ('T0', k)
A3 = lambda *a: np.array(a, float)
RIM = [(-1, 0), (-.74, .68), (0, 1), (.74, .68), (1, 0)]
def faces(p, V, F, D, C, ang=60, keep=False):
    V = [np.array(v, float) for v in V]; G = []
    for f, d in zip(F, D): n = sum(np.cross(V[f[k]] - V[f[0]], V[f[k + 1]] - V[f[0]]) for k in range(1, len(f) - 1)); G.append(f if n @ d > 0 else f[::-1])
    p.add(V, G, C, ang, 0, keep)
def tiles(p, P, side, up, w, t, tones, lip=.012, low=(.80, 1.02, 1.05, .84)):
    """Round tiles along the points P: each narrower at its far end, where the next one lies over it."""
    V, F, D, C = [], [], [], []; o = P[0] - P[-1]; o /= np.linalg.norm(o); ring = lambda q, k, h: [q + side * a * w * k + up * (b * t * k + h) for a, b in RIM]
    for i in range(len(P) - 1):
        m = len(V); V += ring(P[i], 1.04, lip) + ring(P[i + 1], .92, 0)
        for k in range(4): a, b = RIM[k], RIM[k + 1]; F.append([m + k, m + k + 1, m + 6 + k, m + 5 + k]); D.append(side * (a[0] + b[0]) + up * (a[1] + b[1])); C.append(T(round(tones[i] * low[k] * 1.12, 2)))
        if i: F += [[m - 5 + k, m - 4 + k, m + k + 1, m + k] for k in range(4)]; D += [o] * 4; C += [T(.40)] * 4
    faces(p, V, F, D, C)
@part('cope', seed=171, ao=.7, reach=.3, gutter=1)                          # .9 long along z, y = 0 on top of the wall, which is .28 thick; it goes on without a seam
def _(p):
    L, E, R = .9, .40, .07; H = lambda x: .245 - .34 * abs(x) - .22 * (.40 - abs(x)) * abs(x); S = lambda s, u, z: A3(s * lerp(E, R, u), H(lerp(E, R, u)), z)
    p.box(.40, .07, L, 0xc7b795, 0, -.06, 0, bev=0); p.box(.50, .045, L, 0xa08f74, 0, .005, 0, bev=0)
    for s in (-1, 1):
        n = A3(s * .36, 1, 0); n /= np.linalg.norm(n); G = [S(s, u, z) for u in (0, .5, 1) for z in (-L / 2, L / 2)]
        faces(p, [G[0], G[1], G[2] + n * .018, G[3] + n * .018], [[0, 1, 3, 2]], [n], [T(.62)]); faces(p, [G[2], G[3], G[4] + n * .018, G[5] + n * .018], [[0, 1, 3, 2]], [n], [T(.54)]); faces(p, [G[2], G[3], G[2] + n * .018, G[3] + n * .018], [[0, 1, 3, 2]], [A3(s, 0, 0)], [T(.38)])
        faces(p, [G[0], G[1], G[0] - A3(0, .045, 0), G[1] - A3(0, .045, 0)], [[0, 1, 3, 2]], [A3(s, 0, 0)], [T(.70)]); faces(p, [G[0] - A3(0, .045, 0), G[1] - A3(0, .045, 0), A3(s * .25, .02, -L / 2), A3(s * .25, .02, L / 2)], [[0, 1, 3, 2]], [A3(0, -1, 0)], [T(.45)])
        for i in range(3):
            z = (i - 1) * L / 3 - L / 12; P = [S(s, 0, z) + A3(s * .02, .004, 0), S(s, .52 + (i % 2) * .05, z), S(s, 1, z)]; g = [(.96, 1.08), (1.06, .92), (.90, 1.02)][(i + (s > 0)) % 3]; tiles(p, P, A3(0, 0, 1), n, .082, .078, g)
            c = P[0] + A3(s * .012, .022, 0); r = [c + A3(0, math.sin(k / 8 * TAU) * .083, math.cos(k / 8 * TAU) * .083) for k in range(8)]; q = [c + A3(-s * .008, math.sin(k / 8 * TAU) * .058, math.cos(k / 8 * TAU) * .058) for k in range(8)]
            faces(p, r + q, [[k, (k + 1) % 8, 8 + (k + 1) % 8, 8 + k] for k in range(8)] + [list(range(8, 16))], [A3(s, 0, 0)] * 9, [0x9a917c] * 8 + [0x7d7564], 30)
            w = [(-.062, .012), (-.05, -.062), (0, -.088), (.05, -.062), (.062, .012)]; faces(p, [S(s, 0, z + L / 6) + A3(s * .012, y, x) for x, y in w], [list(range(5))], [A3(s, 0, 0)], [T(.90)])
    p.box(.15, .10, L, T(.60), 0, .19, 0, bev=0); p.box(.20, .03, L, T(.92), 0, .285, 0, bev=0)
    tiles(p, [A3(0, .298, z) for z in (-L / 2, -.01, L / 2)], A3(1, 0, 0), A3(0, 1, 0), .088, .085, (.96, 1.06), .009, (.82, 1.06, 1.06, .82))
@part('copePost', seed=172, ground=True, ao=.8, reach=.3, gutter=1)         # stands at the end of a wall: .46 square, 1.7 high, half a metre of it in the ground
def _(p):
    C = [0x968a7a, 0x8a7e6e, 0xa39786]; y = -.55
    for i, (h, w) in enumerate(((.62, .50), (.36, .46), (.30, .455), (.34, .46), (.30, .45))): p.box(w, h - .012, w * .98, C[(i * 2) % 3], p.j(.008), y, p.j(.008), bev=.022, ry=p.j(.02)); y += h
    p.box(.56, .06, .56, 0xaca08c, 0, y, 0, bev=.014); p.box(.64, .05, .64, 0x9c9080, 0, y + .06, 0, bev=.014); y += .11
    e, q = .34, .09; V = [[-e, y + .035, -e], [0, y, -e * .97], [e, y + .035, -e], [e * .97, y, 0], [e, y + .035, e], [0, y, e * .97], [-e, y + .035, e], [-e * .97, y, 0]] + [[math.sin(k / 8 * TAU + math.pi * 1.25) * q * (1.35 if k % 2 == 0 else 1), y + .125, math.cos(k / 8 * TAU + math.pi * 1.25) * q * (1.35 if k % 2 == 0 else 1)] for k in range(8)]
    V[8:] = [[a * q / e * (1.0), y + .125, c * q / e] for a, b, c in V[:8]]
    faces(p, V, [[k, (k + 1) % 8, 8 + (k + 1) % 8, 8 + k] for k in range(8)], [A3(0, .5, -1), A3(0, .5, -1), A3(1, .5, 0), A3(1, .5, 0), A3(0, .5, 1), A3(0, .5, 1), A3(-1, .5, 0), A3(-1, .5, 0)], [T(k) for k in (1.04, 1.04, 1.16, 1.16, 1.10, 1.10, 1.0, 1.0)], 30)
    faces(p, [[a, b - .03, c] for a, b, c in V[:8]] + V[:8], [[k, (k + 1) % 8, 8 + (k + 1) % 8, 8 + k] for k in range(8)], [A3(0, 0, -1), A3(0, 0, -1), A3(1, 0, 0), A3(1, 0, 0), A3(0, 0, 1), A3(0, 0, 1), A3(-1, 0, 0), A3(-1, 0, 0)], [T(.66)] * 8, 30)
    p.lathe([(.115, y + .11), (.115, y + .145), (.07, y + .16), (.092, y + .195), (.09, y + .225), (.052, y + .255), (.048, y + .265), (.062, y + .29), (.052, y + .32), (.012, y + .35), (0, y + .352)], 10, T(.84), 0, 0, 0, ang=45)
