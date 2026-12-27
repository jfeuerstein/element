"""Stone and gates: lock wall, rungs, parapet, wet stair, gate leaves, sluice frame, gauge post, culvert mouth.
A wall looks along +z; its foot is y = 0 and its middle x = 0. T0 is the stone: b9b4a2 dry, 97948a older, 6a6f6c below the water line."""
from base import *
def core(p, w, h, d, k=.62): p.box(w, h, d, T0(k), 0, 0, 0, bev=0)
def paving(p, w, d, y, nx, nz, x0=0, z0=0, cols=STONES, tooth=.4):
    for i in range(nz):
        t = tooth if i % 2 else 0
        for k in range(nx): front(p, w / nx - .02, d / nz - .02, .05 + p.j(.008), pick(p, cols), x0 - w / 2 + (k + .5) * w / nx + t, 0, 0, .03, sides='') if False else flag(p, x0 - w / 2 + k * w / nx + t, x0 - w / 2 + (k + 1) * w / nx + t, z0 - d / 2 + i * d / nz, z0 - d / 2 + (i + 1) * d / nz, y, pick(p, cols))
def flag(p, x0, x1, z0, z1, y, col, b=.03, g=.011):                          # one paving stone: a top and four edges that fall away into the joint
    x0, x1, z0, z1 = x0 + g, x1 - g, z0 + g, z1 - g; h = [p.j(.006) for _ in range(4)]; p.add([(x0 + b, y + h[0], z0 + b), (x1 - b, y + h[1], z0 + b), (x1 - b, y + h[2], z1 - b), (x0 + b, y + h[3], z1 - b), (x0, y - .035, z0), (x1, y - .035, z0), (x1, y - .035, z1), (x0, y - .035, z1)], [[3, 2, 1, 0], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], col, 25)
def lockwall(p, out, rung=False):
    core(p, 7.98, 3.96, 2.4); gap = (lambda x, y, w: abs(x) < .3 + w and False) if rung else None
    wall(p, -4, 4, 1.25, 1.55, out=out, skip=gap); wall(p, -4, 4, 1.25, 2.0, o=.03, flip=True, bev=.04); paving(p, 8, 2.5, 4., 5, 2)
@part('lockwall', seed=201, reach=.35, gutter=1, ao=.75)                     # 8 x 4 x 2.5. Every fifth stone is a step for cats: one in each bed, climbing to the right, and the next wall up goes on where it is moved on by one
def _(p): lockwall(p, [(0, .10), (1, .28), (2, .47), (3, .66), (4, .84)])
@part('lockwallB', seed=208, reach=.35, gutter=1, ao=.75)                    # the same without the cats' way, laid differently
def _(p): lockwall(p, [(3, .22)])
@part('lockrung', seed=203, reach=.35, gutter=1, ao=.75)                     # with rungs: old oar shafts, two of them with what is left of the blade
def _(p):
    thrift(p)
    lockwall(p, [], True)
    for s in (-1, 1): p.box(.17, 4.0, .16, OLD, s * .62, 0, 1.38, bev=.03)
    for i in range(10):
        y = .22 + i * .4; e = p.j(.06); c = [RAW, 0x7d6c56, 0x94826a][i % 3]; l = [(-.86 + e, y), (.86 + e, y)]; p.tube([[l[0][0], y, 1.52], [l[1][0], y + p.j(.02), 1.52]], .046, 5, c)
        if i in (2, 6): s = 1 if i == 2 else -1; p.box(.50, .20, .045, dim(c, 1.08), s * 1.06 + e, y - .10, 1.52, bev=.02); p.box(.10, .105, .105, 0x8c3f34 if i == 2 else 0x4d6a74, s * .74 + e, y - .052, 1.52, bev=.01)
@part('lockend', seed=209, reach=.35, gutter=1, ao=.75)                      # what closes the free end of a lock wall, at every gate: 2.7 x 4 x .1, its back on the end of the wall
def _(p): wall(p, -1.34, 1.34, 0, 1.0, tooth=0)
@part('parapet', seed=204, reach=.3, gutter=.8, ground=True)                 # 4 x .9 x .5. Worn hollow where people lean; water goes out below through a slot
def _(p):
    for x0, x1 in ((-2, -.72), (-.72, .62), (.62, 2)): w = x1 - x0; p.push((x0 + x1) / 2, 0, 0); p.box(w - .02, .64 - (.13 if x0 == -.72 else 0), .38, pick(p, STONES), 0, .13 if x0 == -.72 else 0, 0, bev=.03); p.pop()
    n = 11; X = [lerp(-2, 2, i / (n - 1)) for i in range(n)]; dip = lambda x: .12 * math.exp(-((x - .1) / .52) ** 2) + .02 * math.exp(-((x + 1.45) / .3) ** 2); P = lambda x: [(.26, .64), (.29, .69), (.27, .84 - dip(x) * .9), (.17, .90 - dip(x)), (-.17, .90 - dip(x) * .7), (-.27, .84), (-.29, .69), (-.26, .64)]; V = [(x, y, z) for x in X for z, y in P(x)]; m = 8; F, C = [], []
    for i in range(n - 1):
        for k in range(m): F.append([i * m + k, (i + 1) * m + k, (i + 1) * m + (k + 1) % m, i * m + (k + 1) % m]); C.append(T0(1.18) if k in (2, 3) and abs(X[i] + .2) < .7 else T0(1.06))
    p.add(V, F + [list(range(m)), [(n - 1) * m + k for k in range(m)][::-1]], C + [T0(1)] * 2, 38)
@part('wetstair', seed=205, reach=.35, gutter=1, ao=.8)                      # 2.4 x 4 x 6: twelve steps up towards -z, z from 3 to -3. Water runs down the middle beside you
def _(p):
    n = 12; dy, dz = 4 / n, 6 / n; c0 = .23
    for i in range(n):
        y, z = (i + 1) * dy, 3 - (i + 1) * dz; r = p.j(.01)
        for s in (-1, 1):
            a, b = s * c0, s * 1.0; x0, x1 = min(a, b), max(a, b); xm = (x0 + x1) / 2; k = T0([1.0, 1.06, .95][(i + (s > 0)) % 3]); h = .03                                        # a tread, hollow where feet go, its lip pale and rounded
            p.add([(x0, y - dy, z + dz), (x1, y - dy, z + dz), (x1, y - .05, z + dz + .025), (x0, y - .05, z + dz + .025), (x0, y, z + dz - .03), (xm, y - h, z + dz - .03), (x1, y, z + dz - .03), (x0, y, z), (xm, y - h * .5, z), (x1, y, z)], [[0, 1, 2, 3], [3, 2, 6, 5, 4], [4, 5, 8, 7], [5, 6, 9, 8]], [k, T0(1.2), k, k], 25)
            quad(p, *[(s * c0, yy, zz) for yy, zz in ([(y - dy - .10, z + dz), (y - .10, z), (y, z), (y, z + dz)] if s < 0 else [(y - .10, z), (y - dy - .10, z + dz), (y, z + dz), (y, z)])], T0(.72))
        w = y - .12 + r; p.add([(-c0, w - dy, z + dz + .07), (c0, w - dy, z + dz + .07), (c0, w - .06, z + dz + .05), (-c0, w - .06, z + dz + .05), (-c0, w, z + dz - .06), (c0, w, z + dz - .06), (c0, w, z + .05), (-c0, w, z + .05)], [[0, 1, 2, 3], [3, 2, 5, 4], [4, 5, 6, 7]], [RILL, FOAM, dim(RILL, .92)], 25)
        if i % 3 == 0: p.add([(-.14, w + .004, z + .06), (-.02, w + .004, z + .06), (-.05, w + .004, z + dz - .1), (-.12, w + .004, z + dz - .1)], [[0, 3, 2, 1]], FOAM, 10)
    for s in (-1, 1):                                                       # on both sides a string of stones as high as a hand above the treads, and a wall that carries it
        for i in range(4):
            z1, z0 = 3 - i * 1.5, 3 - (i + 1) * 1.5; y1, y0 = i * 1.0, (i + 1) * 1.0; g = .02; q = [(z1 - g, y1 - .02 + .12), (z1 - g, y1 + .42), (z0 + g, y0 + .42), (z0 + g, y0 + .10)]
            V = [(s * x, yy, zz) for x in (1.2, 1.0) for zz, yy in q]; k = [T0(1.08), T0(.98), T0(1.12), T0(1.02)][i]; f = [[0, 3, 2, 1], [4, 5, 6, 7], [1, 2, 6, 5], [0, 1, 5, 4], [2, 3, 7, 6]]; p.add(V, f if s > 0 else [g_[::-1] for g_ in f], k, 25)
        p.push(s * 1.17, 0, 0, 0, s * math.pi / 2)                           # u runs along the side: +z of the stair is -u on the right, u on the left
        for k in range(5):
            y0, y1 = COURSE[k], COURSE[k + 1]; e = -3 + y0 * 1.5; L = 3 - e; m = max(1, round(L / 1.5)); cut = [e] + [e + L * (j + p.j(.15)) / m for j in range(1, m)] + [3]
            for j in range(m):
                P = [(cut[j] + .012, y0 + .012), (cut[j + 1] - .012, y0 + .012), (cut[j + 1] - .012, y1 - .012), (cut[j] + .012, y1 - .012)]; top = lambda u: (u + 3) / 1.5 + .06
                if top(P[0][0]) < P[3][1]: # cut off along the slope
                    a, b = P[0][0], P[1][0]; ub = min(b, (P[3][1] - .06) * 1.5 - 3); P = [(a, P[0][1]), (b, P[0][1]), (b, min(P[3][1], top(b)))] + ([(ub, P[3][1])] if ub < b - .02 else []) + ([(a, top(a))] if top(a) > P[0][1] + .02 else [])
                P = [(-u, v) for u, v in P][::-1] if s < 0 else P; plate(p, P, -.05, .05 + p.j(.015), pick(p, STONES), .03)
        p.pop()
    p.push(0, 0, -2.99, 0, math.pi); [front(p, b - a - .02, COURSE[k + 1] - COURSE[k] - .02, .05 + p.j(.012), pick(p, STONES), (a + b) / 2, COURSE[k] + .01, -.05, .03, sides='') for k in range(5) for a, b in (((-1.17, .2), (.2, 1.17)) if k % 2 else ((-1.17, -.3), (-.3, 1.17)))]; p.pop(); quad(p, (-1.17, 0, -2.98), (-1.17, 4.0, -2.98), (1.17, 4.0, -2.98), (1.17, 0, -2.98), T0(.62)); quad(p, (1.16, 0, 3), (1.16, 0, -3), (1.16, 4.05, -3), (1.16, .05, 3), T0(.55)); quad(p, (-1.16, 0, -3), (-1.16, 0, 3), (-1.16, .05, 3), (-1.16, 4.05, -3), T0(.55))
@part('terrstair', seed=214, reach=.35, gutter=1, ao=.8)                     # 2.4 x 5.2 x 7.8: sixteen steps from one terrace to the next, up towards -z, z from 3.9 to -3.9. Dry, worn on the side where one goes up; the strings are broad enough to sit on
def _(p):
    n, H, D = 16, 5.2, 7.8; dy, dz, z0 = H / n, D / n, D / 2; k = D / H
    for i in range(n):
        y, z = (i + 1) * dy, z0 - (i + 1) * dz; m = (-.12, .16, .04)[i % 3] + p.j(.05)
        for a, b, wear in ((-1.0, m, .035), (m, 1.0, .02)):
            xm = (a + b) / 2; c = T0([1.0, 1.07, .94, 1.03][(i * 2 + (a > -1)) % 4]); a, b = a + .006, b - .006
            p.add([(a, y - dy, z + dz), (b, y - dy, z + dz), (b, y - .05, z + dz + .03), (a, y - .05, z + dz + .03), (a, y, z + dz - .03), (xm, y - wear, z + dz - .03), (b, y, z + dz - .03), (a, y, z), (xm, y - wear * .5, z), (b, y, z)], [[0, 1, 2, 3], [3, 2, 6, 5, 4], [4, 5, 8, 7], [5, 6, 9, 8]], [c, T0(1.2), c, c], 25)
    ys = COURSE + [4.6, H]
    for s in (-1, 1):
        for i in range(5):
            z1, z2 = z0 - i * D / 5, z0 - (i + 1) * D / 5; y1, y2 = i * H / 5, (i + 1) * H / 5; g = .02; q = [(z1 - g, y1 + .10), (z1 - g, y1 + .44), (z2 + g, y2 + .44), (z2 + g, y2 + .10)]
            V = [(s * x, yy, zz) for x in (1.2, .98) for zz, yy in q]; f = [[0, 3, 2, 1], [4, 5, 6, 7], [1, 2, 6, 5], [0, 1, 5, 4], [2, 3, 7, 6]]; p.add(V, f if s > 0 else [g_[::-1] for g_ in f], T0([1.08, .98, 1.12, 1.02, 1.06][i]), 25)
        p.push(s * 1.17, 0, 0, 0, s * math.pi / 2)
        for j in range(len(ys) - 1):
            y0, y1 = ys[j], ys[j + 1]; e = -z0 + y0 * k; L = z0 - e; m = max(1, round(L / 1.6)); cut = [e] + [e + L * (q + p.j(.15)) / m for q in range(1, m)] + [z0]; top = lambda u: (u + z0) / k + .08
            for q in range(m):
                a, b, c, d = cut[q] + .012, cut[q + 1] - .012, y0 + .012, y1 - .012; ub = min(b, (d - .08) * k - z0); P = [(a, c), (b, c), (b, min(d, top(b)))] + ([(ub, d)] if a < ub < b - .02 else []) + ([(a, min(d, top(a)))] if top(a) > c + .02 else [])
                P = [(-u, v) for u, v in P][::-1] if s < 0 else P; plate(p, P, -.05, .05 + p.j(.015), pick(p, STONES), .03)
        p.pop()
    quad(p, (-1.17, 0, -z0), (-1.17, H, -z0), (1.17, H, -z0), (1.17, 0, -z0), T0(.72)); quad(p, (1.16, 0, z0), (1.16, 0, -z0), (1.16, H + .05, -z0), (1.16, .05, z0), T0(.55)); quad(p, (-1.16, 0, -z0), (-1.16, 0, z0), (-1.16, .05, z0), (-1.16, H + .05, -z0), T0(.55))
@part('weirbay', seed=215, reach=.45, gutter=1, ao=.8)                       # 8 x 2.7 x 8: one opening of a weir under the way over a lock wall. y = 0 is the sill, the paving on top lies at 2.3; z = 4 is the face down the river. The sill is worn round, the pier (half at each end) has a nose towards the water that comes
def _(p):
    n = 7; prof = [(-4.0, -.55), (-3.3, -.10), (-1.0, .0), (2.6, .0), (3.55, -.06), (3.95, -.30), (4.08, -.80)]; X = [-3.35, -2.0, -.7, .75, 2.1, 3.35]
    for a, b in zip(X, X[1:]):
        c = T0(p.j(.05) + .62); V = [(x, y + p.j(.012), z) for z, y in prof for x in (a + .01, b - .01)]; p.add(V, [[i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1] for i in range(len(prof) - 1)], [c] * (len(prof) - 1), 30)
    for s in (-1, 1): # half a pier: beds of dressed stone, its nose to the water
        for j, (y0, y1) in enumerate(((-.8, .0), (0, .72), (.72, 1.40), (1.40, 1.98))): P = [(3.36, 3.9), (3.36, -3.2), (3.62, -3.85), (4.0, -4.15), (4.0, 3.9)]; c = T0([.70, .82, 1.0, 1.06][j] + p.j(.03)); V = [(s * (x + (.02 if j % 2 else 0)), y, z) for y in (y0 + .01, y1 - .01) for x, z in P]; f = [[0, 5, 6, 1], [1, 6, 7, 2], [2, 7, 8, 3], [4, 9, 5, 0], [5, 9, 8, 7, 6]]; p.add(V, f if s < 0 else [g_[::-1] for g_ in f], c, 25)
    for i, z in enumerate((-3.4, -1.75, -.1, 1.55, 3.2)): p.box(8.0, .22, .30, dim(TIM, .9 + .05 * (i % 3)), 0, 1.86, z, bev=.02)
    for i in range(5): # slabs from pier to pier, their edge towards the river is seen from below
        a = -4 + i * 1.6; p.box(1.585, .24, 8.0, T0([1.0, .93, 1.06, .97, 1.03][i]), a + .8, 2.06, 0, bev=.03)
# ------------------------------------------------------------------ gates: x runs from the hinge (0) to the edge where the two leaves meet (9.5); the side that looks down the river is +z
def ribs(p, x0, x1, y0, y1, z, face, rise, pitch, zones, seed=0):
    """Planks laid like fish ribs: from the backbone in the middle outward and down. zones: (up to this height, colours): wet below, dry above."""
    xm = (x0 + x1) / 2
    for s in (-1, 1):
        a, b = (xm + s * .22), (x1 if s > 0 else x0); w = abs(b - a); k0 = int((y0 - y1) / pitch) - 1; n = int((y1 - y0 + w * rise) / pitch) + 2
        for i in range(n):
            lo = y0 + i * pitch - .02; q = [(a, lo), (b, lo - w * rise), (b, lo - w * rise + pitch - .035), (a, lo + pitch - .035)]; base = y0
            for top, cols in zones:
                P = clip(q, base, min(top, y1) - (.0 if top >= y1 else .012)); base = min(top, y1)
                if len(P) > 2 and max(v for _, v in P) - min(v for _, v in P) > .05:
                    P = [(u * face, v) for u, v in P]; ar = sum(P[j - 1][0] * P[j][1] - P[j][0] * P[j - 1][1] for j in range(len(P))); P = P if ar > 0 else P[::-1]; p.push(0, 0, 0, 0, 0 if face > 0 else math.pi); plate(p, P, z, .05 + .035 * (i % 2), cols[(i * 3 + (s > 0) + seed) % len(cols)], .022); p.pop()
def wetline(p, x0, x1, y, z, face, col, h=.07):                              # where the water stands long, lime and weed stay
    n = 7; p.push(0, 0, 0, 0, 0 if face > 0 else math.pi)
    for i in range(n): a, b = lerp(x0, x1, i / n), lerp(x0, x1, (i + .82 + p.j(.15)) / n); a, b = (a, b) if face > 0 else (-b, -a); e = p.j(.03); q = .5 + p.r.random(); p.add([(a, y - h * q, z), (lerp(a, b, .5), y - h * (1.3 * q + .3), z), (b, y - h * q * .6, z), (b, y + .02 + e, z), (a, y + .035, z)], [[0, 1, 2, 3, 4]], col, 10)
    p.pop()
DRY, DAMP, SUNK = [0x7a6852, 0x6b5a48, 0x73624e, 0x665543], [0x5f5142, 0x564a3d, 0x64563f, 0x5a4d3e], [0x47423a, 0x3f3b34, 0x4b4a3e, 0x434037]
def leaf(p, H, Y, thick, marks, zones, bands):
    """Y: heights of the cross beams."""
    W = 9.5; t = thick / 2; E = [0, *[m for m in marks], H]
    p.box(W - .5, H - .1, .16, 0x3a342d, W / 2, .05, 0, bev=0); p.ch[-1][5] = True
    cut = [q for q in marks if .3 < q < H - .3]; seg = [0] + cut + [H]; tone = lambda y: 0x4a443b if y < zones[0][0] else 0x5a4c3e if len(zones) > 2 and y < zones[1][0] else TIM
    for a, b in zip(seg, seg[1:]): p.cyl(.33, .33, b - a, 10, tone((a + b) / 2), .33, a, 0, bev=.0); p.box(.42, b - a - .01, thick, tone((a + b) / 2), W - .21, a, 0, bev=.04); p.box(.42, b - a - .01, thick + .10, dim(tone((a + b) / 2), 1.1), W / 2, a, 0, bev=.05)
    for f in (1, -1): ribs(p, .62, W - .40, .30, H - .34, .08, f, .42, .64, zones)
    for y, h in Y: p.box(W - .5, h, thick - .06, tone(y + h / 2), W / 2 + .02, y, 0, bev=.04)
    for f in (1, -1):
        for y in marks: wetline(p, .66, W - .42, y, .185, f, 0xb7b7a2 if y > 3 else 0x8d9680)
    for y in bands: p.lathe([(.33, y - .12), (.375, y - .11), (.375, y + .11), (.33, y + .12)], 10, IRN, .33, 0, 0, ang=40); [p.box(1.5, .15, .03, IRN, 1.36, y - .075, f * (t + .0), bev=.01) for f in (1, -1)]; [p.box(.08, .08, .03, 0x66635c, x, y - .04, f * (t + .045), bev=0) for f in (1, -1) for x in (1.0, 1.85)]
@part('gatelow', seed=206, reach=.4, gutter=1, ao=.8)                        # 9.5 x 12 x .7. Lower water at 2.4 (hand) and 4.0 (bird), upper water at 10.4; the top is bird
def _(p):
    thrift(p)
    leaf(p, 12, [(0, .42), (3.9, .34), (7.5, .34), (11.58, .42)], .62, (2.4, 4.0, 10.4), [(2.4, SUNK), (10.4, DAMP), (12, DRY)], (.75, 5.8, 11.0))
    for f in (1,):                                                          # a small trap low down, for the last of the water: a board in two rails with a rod up to the top
        x = 6.9; p.box(1.5, 1.35, .10, 0x3b3731, x, .55, .36, bev=.02); [p.box(.15, 1.9, .20, 0x4b443a, x + s * .72, .5, .38, bev=.03) for s in (-1, 1)]; [p.box(1.24, .07, .05, IRN, x, .55 + q, .42, bev=.008) for q in (.2, .95)]
        p.tube([[x, 1.9, .42], [x, 11.7, .42]], .035, 5, IRN); [p.box(.24, .10, .16, IRN, x, y, .37, bev=.015) for y in (5.7, 9.6)]
@part('gatehigh', seed=207, reach=.4, gutter=1, ao=.8)                       # 9.5 x 7.3 x .6. It stands on the bed: water at 4.6 (hand) and 6.2 (bird); the walkway at 6.4 is level with the quay
def _(p):
    thrift(p)
    leaf(p, 6.2, [(0, .36), (3.0, .30), (5.86, .34)], .52, (4.6,), [(4.6, SUNK), (6.2, DRY)], (.8, 4.9)); n = 9
    for i in range(n): p.box(9.5 / n - .02, .07, 1.06, BOARDS2[(i * 5) % 4], (i + .5) * 9.5 / n, 6.33, -.12, bev=.014)
    for i in range(5): x = .5 + i * 2.12; p.beam([x, 5.72, -.24], [x, 6.32, -.60], .09, OLD, bev=.012); p.box(.085, .98, .085, TIM, x, 6.36, -.58, bev=.012)
    p.beam([.05, 7.28, -.58], [9.45, 7.28, -.58], .10, RAW, h=.08); rope(p, [q for i in range(4) for q in sag((.5 + i * 2.12, 6.92, -.58), (2.62 + i * 2.12, 6.92, -.58), .10, 3)[(1 if i else 0):]], .02, 4)
BOARDS2 = [0x85735c, 0x79684f, 0x907e66, 0x6f5f4b]
def arrow(p, x, y, z, s, up):                                               # brass, broad, no writing
    k = 1 if up else -1; P = [(0, .15), (.11, .03), (.045, .03), (.045, -.13), (-.045, -.13), (-.045, .03), (-.11, .03)]; P = [(x + a * s, y + b * s * k) for a, b in P]; plate(p, P if not up else P[::-1], z, .025, BRASS, .008)
@part('sluice', fine=1, seed=209, reach=.25, gutter=.7, ground=True)                 # 1.6 x 2.4 x .8. Two square pegs to put the windle on, at the height of the chest: arrow up lets water in, arrow down lets it out
def _(p):
    thrift(p)
    p.box(1.6, .26, .8, STONE1, 0, 0, 0, bev=.05); p.box(1.34, .10, .58, STONE2, 0, .26, 0, bev=.03)
    for s in (-1, 1): p.box(.21, 1.86, .30, TIM, s * .60, .34, 0, bev=.03, tx=.86); p.slab([(s * a, b) for a, b in ((.52, 0), (.80, 0), (.72, .16), (.62, .52), (.52, .56))][::s], .16, OLD, 0, .34, 0, bev=.02)
    p.slab([(-.80, .02), (-.74, 0), (.74, 0), (.80, .02), (.78, .15), (.42, .20), (.20, .31), (0, .34), (-.20, .31), (-.42, .20), (-.78, .15)], .40, TIM, 0, 2.04, 0, bev=.03)          # the crosshead, bowed like a yoke
    p.box(1.06, .98, .12, OLD, 0, .74, 0, bev=.02); p.box(1.02, .10, .22, TIM, 0, 1.70, 0, bev=.02); p.box(1.02, .10, .22, TIM, 0, .68, 0, bev=.02)
    p.box(.13, 1.72, .07, IRN, 0, .36, .095, bev=.01)                       # the rod with teeth, and a brass pointer that goes with it
    for i in range(11): p.box(.13, .05, .05, 0x5c5953, 0, .80 + i * .085, .13, bev=.008)
    for s in (-1, 1):
        x = s * .285; p.push(x, 1.13, .06, math.pi / 2); p.cyl(.155, .145, .05, 12, BRASS, bev=.012); p.cyl(.075, .07, .05, 8, 0x8a6c3a, 0, .05, 0, bev=.01); p.pop(); p.push(x, 1.13, .12, 0, 0, .2 * s); p.box(.075, .075, .20, 0x7d7a72, 0, -.0375, .10, bev=.012); p.pop()
        arrow(p, x, 1.47, .06, .86, s < 0)
        for i in range(6): a = i / 6 * TAU; p.blob(.014, 0x8a6c3a, x + math.cos(a) * .115, 1.13 + math.sin(a) * .115, .112, det=0, lump=0) if i % 3 == 0 else None
    p.push(0, 1.56, .16); p.slab([(-.06, 0), (.0, -.10), (.06, 0), (.0, .10)], .03, BRASS, bev=.006); p.pop()
    for s in (-1, 1): p.push(s * .60, 1.86, .15); p.box(.10, .10, .03, IRN, 0, 0, .01, bev=.01); p.pop()
    p.box(.9, .06, .02, 0x57564f, 0, .30, .30, bev=0); [p.box(.23, .16, .035, IRN, s * .60, 1.30, -.155, bev=.01) for s in (-1, 1)]; p.box(.9, .74, .05, 0x5d4f40, 0, .86, -.075, bev=.012)
FISH = [(-.34, .02), (-.20, .115), (.0, .135), (.15, .07), (.22, .03), (.36, .15), (.33, .0), (.36, -.13), (.22, -.03), (.12, -.08), (-.02, -.13), (-.20, -.10)]
HAND = [(-.10, -.20), (.10, -.20), (.13, -.03), (.21, .06), (.175, .11), (.10, .06), (.105, .20), (.06, .205), (.05, .07), (.035, .245), (-.015, .245), (-.02, .07), (-.045, .225), (-.09, .215), (-.075, .05), (-.125, .13), (-.16, .10), (-.12, -.06)]
BIRD = [(-.33, .03), (-.22, .10), (-.10, .055), (.0, .10), (.10, .27), (.16, .26), (.13, .09), (.22, .05), (.36, .11), (.30, -.02), (.12, -.09), (-.05, -.10), (-.18, -.02)]
@part('gauge', fine=1, seed=210, reach=.25, gutter=1)                               # .5 x 7 x .5, from -4.4 to 2.6: y = 0 is the water at Standing. Fish at -4, hand at 0, bird at 1.6, a small bell on top. The marks look along +z
def _(p):
    thrift(p)
    for a, b, c in ((-4.4, -.02, 0x4b463d), (-.02, 1.58, 0x5d5142), (1.58, 2.36, TIM)): p.box(.34, b - a, .34, c, 0, a, 0, bev=.045)
    p.box(.46, .16, .46, OLD, 0, 2.34, 0, bev=.03, tx=.5, tz=.5)
    for y, P, c in ((-4., FISH, 0xd9d2b4), (0, HAND, 0xe6dfc8), (1.6, BIRD, 0xe6dfc8)):
        p.box(1.16, .78, .08, 0x3e4a4c, 0, y - .39, .20, bev=.03); [p.box(1.22, .08, .12, dim(TIM, .9), 0, y + e, .20, bev=.012) for e in (-.45, .37)]; P = [(a * 1.42, y + b * 1.42) for a, b in P]; plate(p, P if poly(P) > 0 else P[::-1], .24, .035, c, .012)
    p.blob(.03, 0x2c2a26, -.31, .05 - 4, .275, det=0, lump=0)
    for i in range(28):
        y = -3.6 + i * .2
        if abs(y) > .46 and abs(y - 1.6) > .46: quad(p, *[(a, b, .19) for a, b in ((-.02 if i % 5 else -.12, y), (.13, y), (.13, y + .045), (-.02 if i % 5 else -.12, y + .045))], 0xcfc7ac)
    p.tube([[0, 2.26, .14], [0, 2.40, .38], [0, 2.32, .52]], .022, 5, IRN); p.lathe([(.04, 2.30), (.08, 2.26), (.12, 2.12), (.19, 2.05), (.16, 2.045), (0, 2.15)], 9, [BRASS, BRASS, BRASS, 0x8a6c3a, 0x5a4a30], 0, 0, .52, ang=50); p.tube([[0, 2.12, .52], [0, 1.84, .53]], .013, 3, CORD); p.blob(.03, 0x8a6c3a, 0, 2.02, .52, det=0, lump=0)

# ------------------------------------------------------------------ the culvert looks out of the wall like an eye: the grille is its lid
EYE = [(1.12 * math.cos(a), .78 * math.sin(a) * (1 - .10 * math.cos(a) ** 2)) for a in [i / 14 * TAU for i in range(14)]]
@part('culvert', seed=211, reach=.45, gutter=1, ao=.85)                      # a piece of lock wall, 8 x 4 x 2.5, with the eye in it: the hole is 2.2 wide and 1.5 high, its middle at y = 1.7; the lid is culvertlid, set down at (0, 1.7, 1.50)
def _(p):
    cy, zf, n = 1.7, 1.25, 14; ring = lambda k, z: [(x * k, cy + y * k, z) for x, y in EYE]
    A, B = ring(1.0, zf + .1), ring(.90, -.4); p.add(A + B, [[i, (i + 1) % n, (i + 1) % n + n, i + n] for i in range(n)], [T0(.62) if i % 2 else T0(.55) for i in range(n)], 20); p.add([(x, y, -.4) for x, y, _ in ring(.90, 0)], [list(range(n))], 0x26282a, 10, keep=True)
    for i in range(n):                                                     # stones round the eye, those of the brow heavier and further out
        a, b = [(i + q) / n * TAU for q in (.02, .98)]; up = math.sin((a + b) / 2); r1 = 1.36 + .20 * max(0, up) + .05 * (i % 2); z = .10 + .22 * max(0, up); e = lambda t, r: (math.cos(t) * 1.12 * r, cy + math.sin(t) * .78 * r * (1.10 if r > 1 else 1) * (1 - .10 * math.cos(t) ** 2)); P = [e(a, 1.0), e(a, r1), e((a + b) / 2, r1 + .02), e(b, r1), e(b, 1.0)]; plate(p, P if poly(P) > 0 else P[::-1], zf - .02, .16 + z, [T0(1.05), T0(.95), T0(1.12)][i % 3], .035)
    hole = lambda k: 1.42 * math.sqrt(max(0, 1 - (max(0, abs((COURSE[k] + COURSE[k + 1]) / 2 - cy) - (COURSE[k + 1] - COURSE[k]) * .35) / 1.06) ** 2)); wall(p, -4, 4, zf, 1.55, gap=hole); wall(p, -4, 4, zf, 2.0, o=.03, flip=True, bev=.04); paving(p, 8, 2.5, 4., 5, 2)
    for s in (-1, 1): p.box(2.9, 3.96, 2.4, T0(.62), s * 2.54, 0, 0, bev=0)                     # the core on both sides of the hole, below it, above it and behind
    p.box(2.3, .9, 2.4, T0(.62), 0, 0, 0, bev=0); p.box(2.3, 1.4, 2.4, T0(.62), 0, 2.52, 0, bev=0); p.box(2.3, 3.9, .7, T0(.62), 0, 0, -.85, bev=0)
    p.box(1.9, .14, .44, T0(1.02), 0, .50, zf + .24, bev=.04, tz=.8); quad(p, (-.5, .58, zf + .10), (.45, .58, zf + .10), (.62, .66, zf + .46), (-.7, .66, zf + .46), T0(.7))
    for s in (-1, 1): p.push(s * 1.22, cy, zf + .28, 0, 0, math.pi / 2); p.cyl(.13, .13, .16, 8, IRN, 0, -.08, 0, bev=.02); p.pop()
@part('culvertlid', seed=212, reach=.3, gutter=1, ao=.8)                     # moves. The hinge runs through both corners of the eye: x is its axis. Turned back by 1.5 about x it lies up under the brow
def _(p):
    thrift(p)
    arc = lambda x, a: (x, math.sin(a) * R(x), math.cos(a) * R(x)); R = lambda x: .80 * math.sqrt(max(0, 1 - (x / 1.17) ** 2)) * (1 - .08 * (x / 1.1) ** 2) + .03
    for k in range(5): a = -1.32 + k * .66; p.tube([arc(x, a) for x in (-1.14, -.86, -.45, 0, .45, .86, 1.14)], [.03, .038, .042, .045, .042, .038, .03], 4, IRN if k != 4 else 0x5c5a54)
    for x in (-.78, -.39, 0, .39, .78): p.tube([arc(x, a) for a in (-1.32, -.80, -.27, .27, .80, 1.32)], .034, 4, 0x55524c)
    a = 1.32; p.tube([arc(x, a + .06) for x in (-1.12, -.80, -.40, 0, .40, .80, 1.12)], [.05, .085, .10, .105, .10, .085, .05], 6, OLD); p.tube([[-.13, *arc(0, 1.0)[1:]], [-.13, .80, .58], [.13, .80, .58], [.13, *arc(0, 1.0)[1:]]], .024, 5, BRASS)
