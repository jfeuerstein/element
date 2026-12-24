"""Single things the map is known for: stone, bone and masonry. Each stands in the space src/models/places.ts builds it in."""
from kit import *
from m_nature import Wood, curve
T = lambda k=1.: ('T0', k)
T1 = lambda k=1.: ('T1', k)
def melt(p, w, voxel, tris, col, ang=45, relax=1, **k): V, F = w.skin(voxel, tris, relax); C = [col(np.mean([V[i] for i in f], axis=0), face_n(V, f)) for f in F] if callable(col) else col; return p.add(V, F, C, ang, **k)
def face_n(V, f): q = np.cross(np.subtract(V[f[1]], V[f[0]]), np.subtract(V[f[2]], V[f[0]])); return q / max(np.linalg.norm(q), 1e-9)
def lump(w, c, r, rx=0, ry=0, rz=0, f=None, det=3):                        # an ellipsoid to be melted in
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=det, radius=1); R = rot(rx, ry, rz); o = len(w.V); b.verts.index_update()
    for v in b.verts: q = np.array(v.co[:]); q = f(q) if f else q; w.V.append(R @ (q * r) + c)
    w.F += [[o + v.index for v in g.verts] for g in b.faces]; b.free()
def stonecol(base, moss=0x7d8460, up=.72, y0=-99): return lambda c, n: moss if n[1] > up and c[1] > y0 else dim(base, 1.06) if n[1] > .35 else base if n[1] > -.2 else dim(base, .86)
def course(p, a, b, y, h, t, cols, L=.85, z=0, out=.0, ry=0, skip=None):   # a row of blocks from x=a to x=b
    n = max(1, round((b - a) / L)); cut = [a] + sorted(a + (b - a) * (i + p.j(.18)) / n for i in range(1, n)) + [b]
    for i in range(n):
        if skip and skip((cut[i] + cut[i + 1]) / 2, y): continue
        p.box(cut[i + 1] - cut[i] - .025, h - .022, t + p.j(.02), cols[int(p.r.random() * len(cols))], (cut[i] + cut[i + 1]) / 2, y, z + p.j(.012) + out, bev=.028)
STN = [0xa39a8c, 0x978d80, 0xada494, 0x9d9384]
# ------------------------------------------------------------------ the Needle's Eye
@part('needle', seed=101, reach=3, gutter=1, ao=.8)
def _(p):
    w = Wood(4); P = [[-8.2, -4.5, 0], [-7.6, 2, .2], [-6.6, 7.4, 0], [-3.9, 11.6, .4], [.2, 13.8, .6], [4.4, 11.8, .3], [6.7, 6.2, .1], [7.6, 1, 0], [8.6, -4.5, 0]]; w.limb(P, [3.3, 2.9, 2.55, 2.5, 2.35, 2.45, 2.5, 2.8, 3.1], 18, groove=.07, lobes=4, turn=.35); w.limb([[1.2, 13.2, .5], [1.5, 16.2, .5], [1.1, 18.8, .55], [1.45, 21.4, .5]], [1.9, 1.25, .75, .12], 10, groove=.10, lobes=3); lump(w, [-7.4, 8.6, .8], [2.2, 1.6, 2.1]); lump(w, [5.4, 10.4, -.6], [2.3, 1.4, 2.0]); lump(w, [-8.4, -.5, 1.0], [3.4, 2.2, 3.2]); lump(w, [8.6, -1.2, -.6], [3.3, 2.4, 3.3]); lump(w, [-1.6, 14.6, .6], [2.0, .9, 1.9])
    for i, v in enumerate(w.V): y = v[1] + .18 * v[0]; k = 1 + .07 * (1 if math.sin(y * 2.1) > .45 else 0) + .03 * math.sin(y * 5.3); w.V[i] = np.array([v[0], v[1], v[2] * k])
    melt(p, w, .34, 1150, stonecol(0xa38f80, y0=4), 32)
# ------------------------------------------------------------------ the Long Lady
BONE = 0xe6dbc2
@part('rib', seed=102, reach=.8, gutter=.7, ground=True)                    # nine high, foot on the ground, its head at the spine
def _(p):
    w = Wood(5); P = [[2.0, -.9, 0], [3.7, 1.3, .15], [4.95, 3.6, .45], [4.75, 5.9, .75], [3.3, 7.7, 1.0], [1.5, 8.7, 1.15], [.28, 9.0, 1.2]]; w.limb(P, [.50, .47, .42, .36, .30, .27, .36], 10, groove=.05, lobes=2, turn=.3); w.knot([.55, 8.98, 1.2], .36); w.knot([1.7, 8.88, 1.15], .28)
    for i, v in enumerate(w.V): w.V[i] = np.array([v[0], v[1], v[2] + (v[2] - .12 * v[1]) * .35])
    melt(p, w, .14, 330, lambda c, n: 0xcdbf9f if math.sin(c[1] * 2.3 + c[0]) > .82 else BONE if c[1] > .7 else 0xb7a988, 60)
@part('vertebra', seed=103, reach=.5, gutter=1)                             # one, along z; the ribs hang on its wings
def _(p):
    p.push(0, 0, 0, math.pi / 2); p.lathe([(0, -.5), (.40, -.5), (.47, -.42), (.36, -.12), (.35, .12), (.47, .42), (.40, .5), (0, .5)], 10, [0xcdbf9f, BONE, BONE, BONE, BONE, BONE, 0xcdbf9f], ang=48); p.pop()
    p.slab([(-.34, .30), (.30, .30), (.18, .75), (.36, 1.30), (.24, 1.42), (-.02, 1.38), (-.22, .85)], .17, BONE, 0, 0, 0, ry=math.pi / 2, bev=.035)
    for s in (-1, 1): p.tube([[s * .3, .12, 0], [s * .72, .22, .06], [s * 1.08, .12, .16]], [.20, .13, .09], 6, BONE, flat=.6)
@part('skull', seed=104, reach=1.2, gutter=.7, ground=True)                 # it faces -z
def _(p):
    w = Wood(6); lump(w, [0, 2.0, 0], [2.6, 1.75, 2.5]); lump(w, [0, 2.7, -.6], [1.7, 1.5, 2.2]); w.limb([[0, 2.2, -1], [0, 1.95, -4], [0, 1.45, -7], [0, .9, -9.2]], [1.5, 1.0, .62, .22], 12)
    for s in (-1, 1): lump(w, [s * 2.0, 2.25, -1.6], [.95, .42, 1.35], ry=s * .3); lump(w, [s * 2.2, 1.2, .3], [.8, 1.0, 1.1]); w.limb([[s * 2.3, .55, .2], [s * 2.75, .28, -2.8], [s * 1.75, .2, -6.2], [s * .35, .3, -8.6]], [.42, .40, .30, .18], 9); w.limb([[s * .55, 2.75, -2.2], [s * .42, 2.35, -4.6], [s * .2, 1.7, -7]], [.36, .24, .12], 8)
    def dent(v):                                                            # eye holes and the blow hole
        for c, r in (([2.35, 1.65, -1.9], .95), ([-2.35, 1.65, -1.9], .95), ([0, 3.75, -1.9], .55)):
            d = v - np.array(c); L = np.linalg.norm(d)
            if L < r: v = v - d / max(L, 1e-6) * (r - L) * 0 + np.array([-np.sign(c[0]) * (r - L) * .95, -(r - L) * .9 if c[0] == 0 else 0, 0])
        return v
    w.V = [dent(np.array(v)) for v in w.V]; melt(p, w, .17, 1150, lambda c, n: 0x7a6d5a if any(np.linalg.norm(c - np.array(q)) < r for q, r in (([1.75, 1.65, -1.9], .62), ([-1.75, 1.65, -1.9], .62), ([0, 3.45, -1.9], .42))) else 0xcdbf9f if n[1] < -.2 else BONE if c[1] > .5 else 0xb7a988, 48)
# ------------------------------------------------------------------ the mouth of the tunnel: +z looks out
@part('portal', seed=105, reach=.9, gutter=.75, ground=False)
def _(p):
    for s in (-1, 1):
        for k in range(8): y = -.8 + k * .675; w = 1.6; [p.box(w - .02 + p.j(.03), .655, .84 + p.j(.02), STN[int(p.r.random() * 4)], s * 2.9 + p.j(.02), y, .48 - q * .86 + (.0 if k % 2 else .0), bev=.03) for q in range(1)]; p.box(1.62, .66, 4.2, dim(STN[k % 4], .92), s * 2.9, y, -2.06, bev=.02)
        p.box(1.95, .34, 1.15, 0xb3aa9a, s * 2.9, -.55, .42, bev=.05); p.box(1.8, .22, 1.02, 0xb3aa9a, s * 2.9, 2.42, .44, bev=.04)
        p.box(.24, 3.6, .24, DARK, s * 1.92, -.4, -.35); p.beam([s * 1.92, 2.5, -.35], [s * 1.1, 3.25, -.35], .17, DARK)
    n = 11; R0, R1 = 2.1, 2.75                                              # voussoirs
    for i in range(n):
        a0, a1 = [math.pi * (i + q) / n for q in (.012, .988)]; r1 = R1 + (.28 if i == n // 2 else .0 if i % 2 else .1); pt = lambda a, r: (math.cos(a) * r, 2.62 + math.sin(a) * r * .86); p.slab([pt(a0, R0), pt(a0, r1), pt((a0 + a1) / 2, r1 + .02), pt(a1, r1), pt(a1, R0)], 1.0, STN[(i * 3) % 4] if i != n // 2 else 0xb9b0a0, 0, 0, .46 + (.07 if i == n // 2 else 0), bev=.03)
    for s in (-1, 1): p.add([(s * 2.12, 2.6, .30), (s * 3.7, 2.6, .30), (s * 3.7, 4.7, .30), (0, 4.7, .30), (0, 4.42, .30), (s * 1.0, 4.2, .30), (s * 1.75, 3.55, .30)], [[0, 1, 2, 3, 4, 5, 6]] if s > 0 else [[6, 5, 4, 3, 2, 1, 0]], 0x8c8276, 20)
    for i in range(6): p.box(1.38, .62, .9, STN[(i * 3 + 1) % 4], -3.45 + i * 1.38, 4.42 + (0 if abs(i - 2.5) > 1 else .16), .42 - (.0), bev=.03) if abs(i - 2.5) > .6 else None
    p.box(8.3, .22, 1.35, 0xb3aa9a, 0, 5.02, .42, bev=.05); p.box(8.0, 1.0, 4.5, 0x8f8578, 0, 4.24, -2.1, bev=.04); [p.box(.86, .55, .62, STN[i % 4], -3.6 + i * 1.8, 5.23, .5, bev=.04, tx=.92, tz=.92) for i in range(5)]; p.box(8.2, .25, .7, 0xa39a8c, 0, 5.20, -.3, bev=.04)
    p.box(4.3, 4.9, .3, 0x1c1a20, 0, -.6, -2.15, bev=0); [p.box(.22, 3.9, .22, DARK, x, -.5, -1.55) for x in (-1.75, 1.75)]; p.box(3.9, .26, .26, DARK, 0, 3.2, -1.55); p.box(4.2, .2, 3.4, 0x7a7065, 0, -.62, -.6); [p.box(4.1, .07, .3, 0x6b5341, 0, 3.55, -1.6 + i * .55, bev=0) for i in range(4)]
    for k in range(7): course(p, -3.6, 3.6, -.8 + k * .72, .72, .4, STN, L=1.25, z=-4.05)                                                                          # the back is walled, and earth lies over it
    w = Wood(7); lump(w, [0, 1.6, -5.3], [4.3, 4.0, 2.9]); lump(w, [0, 4.9, -2.7], [4.2, 1.15, 2.2]); [lump(w, [s * 4.35, 1.1, -2.7], [1.75, 3.7, 2.3]) for s in (-1, 1)]; lump(w, [1.6, .4, -7.2], [2.9, 2.2, 1.9]); lump(w, [-2.6, .2, -6.6], [2.4, 2.4, 2.2]); melt(p, w, .26, 620, lambda c, n: 0x8c9a62 if n[1] > .30 else 0x7d8a58 if n[1] > -.1 else 0x8d7862, 70)
# ------------------------------------------------------------------ the kiln
@part('kiln', seed=106, reach=.8, gutter=.7, ground=True)
def _(p):
    B = [0xb0694a, 0xa4603f, 0xba7452, 0x9a5a3e]; pr = [(2.72, -.4), (2.78, .3), (2.74, .9), (2.6, 1.5), (2.34, 2.1), (1.98, 2.62), (1.55, 3.05), (1.18, 3.45)]
    q = [];
    for (r0, y0), (r1, y1) in zip(pr, pr[1:]):
        for k in range(2): t = k / 2; a, b = lerp(r0, r1, t), lerp(y0, y1, t); c, d = lerp(r0, r1, t + .5), lerp(y0, y1, t + .5); q += [(a - .03, b), (a + .015, b + .03), (c + .015, d - .03)]
    p.lathe(q + [(1.1, 3.5)], 24, [0x7a4632, B[0], 0x8a5038] * 16, ang=40, wob=.02)
    g = p.r                                                                  # proud bricks, one here and one there
    for i in range(54):
        a = g.random() * TAU; k = int(g.random() * 6); t = g.random(); r, y = lerp(pr[k][0], pr[k + 1][0], t), lerp(pr[k][1], pr[k + 1][1], t); tilt = math.atan2(pr[k][0] - pr[k + 1][0], pr[k + 1][1] - pr[k][1])
        if abs((a + math.pi) % TAU - math.pi) < .42 and y < 2.3: continue
        p.push(math.sin(a) * (r - .02), y, math.cos(a) * (r - .02), -tilt, a); p.box(.44, .17, .12, B[i % 4], 0, 0, 0, bev=.02); p.pop()
    for r, y in ((2.80, .52), (2.42, 1.98)): p.lathe([(r - .02, y), (r + .05, y + .02), (r + .02, y + .14), (r - .06, y + .15)], 24, IRON, ang=40)
    ch = [(1.12, 3.35), (1.02, 3.6), (.9, 4.4), (.80, 7), (.68, 11.3), (.70, 11.42), (.86, 11.55), (.86, 11.82), (.94, 11.9), (.94, 12.12), (.80, 12.16), (.62, 12.14), (.58, 11.4), (0, 11.2)]; p.lathe(ch, 14, [B[3], B[3], B[0], B[3], 0x6d3f36, 0x8a5038, B[1], 0x6d3f36, 0x7a4632, 0x5a3830, 0x2a1f20, 0x2a1f20, 0x2a1f20], ang=45)
    for y, r in ((4.6, .895), (6.4, .83), (8.2, .775), (10, .725)): p.lathe([(r, y), (r + .045, y + .02), (r + .04, y + .15), (r - .01, y + .17)], 14, IRON, ang=40)
    for i in range(22): a = i * 2.4; y = 4.0 + i * .33; r = lerp(.93, .69, (y - 4) / 7.3); p.push(math.sin(a) * (r - .035), y, math.cos(a) * (r - .035), -.035, a); p.box(.34, .13, .08, B[(i * 3) % 4], bev=.015); p.pop()
    for i in range(9):                                                      # the mouth
        a0, a1 = [math.pi * (i + u) / 9 for u in (.02, .98)]; pt = lambda a, r: (math.cos(a) * r, .82 + math.sin(a) * r); p.slab([pt(a0, .62), pt(a0, .98), pt(a1, .98), pt(a1, .62)], .55, 0xa39a8c if i % 2 else 0x978d80, 0, 0, 2.62, bev=.025)
    for s in (-1, 1): [p.box(.36, .39, .55, STN[k], s * .80, .02 + k * .4, 2.62, bev=.025) for k in range(2)]
    p.box(1.3, 1.5, .1, 0x2a1f20, 0, 0, 2.42, bev=0); p.box(2.2, .18, 1.0, 0x9a9082, 0, -.1, 2.95, bev=.04); p.box(.72, .62, .08, 0xff8a40, 0, .22, 2.50, bev=.1, mat=1); [p.box(.045, .8, .045, IRON, -.32 + i * .16, .16, 2.68, bev=0) for i in range(5)]; p.box(1.2, .07, .12, IRON, 0, .74, 2.70, bev=.01)
    p.push(-1.55, 0, 2.75, 0, .5); [p.tube([[-.45, .1 + r * .19, .1 + (i - (2 - r) / 2) * .21], [.45, .1 + r * .19, .1 + (i - (2 - r) / 2) * .21]], .095, 6, [0x8a6a50, 0x7a5c46][(i + r) % 2]) for r in range(3) for i in range(3 - r)]; p.pop()
# ------------------------------------------------------------------ the windharp: bone-white wood, bound with cord. Its strings are drawn by the code
@part('harp', seed=107, reach=.8, gutter=.8, ground=True)
def _(p):
    H = 0xd9cdb4
    for s in (-1, 1):
        w = Wood(8); w.limb([[s * 5.1, -.5, 0], [s * 5.75, 2.2, 0], [s * 6.12, 5.2, 0], [s * 5.75, 8.6, 0], [s * 4.7, 11.8, 0], [s * 3.15, 14.1, 0]], [.74, .60, .55, .48, .42, .38], 12, groove=.06, lobes=3, turn=.5); w.limb([[s * 4.7, 11.8, 0], [s * 3.9, 13.2, 0], [s * 3.0, 14.5, 0], [s * 3.3, 15.4, 0], [s * 4.1, 15.5, 0], [s * 4.25, 14.95, 0], [s * 3.85, 14.75, 0]], [.36, .36, .33, .27, .21, .15, .09], 10); w.limb([[s * 5.2, .2, 0], [s * 5.9, -.1, .75], [s * 6.2, -.6, 1.3]], [.5, .36, .15], 8); w.limb([[s * 5.2, .2, 0], [s * 5.9, -.1, -.75], [s * 6.2, -.6, -1.3]], [.5, .36, .15], 8); melt(p, w, .15, 760, lambda c, n: 0xbfb294 if math.sin(c[1] * 1.7 + c[2] * 4 + c[0]) > .86 else H, 55)
        for t in range(5): p.tube([[s * 6.10 + math.cos(a) * .60, 5.0 + t * .13, math.sin(a) * .60] for a in np.linspace(0, TAU, 13)], .065, 5, ROPE, cap=False)
        for t in range(3): p.tube([[s * 5.72 + math.cos(a) * .53, 8.7 + t * .13, math.sin(a) * .53] for a in np.linspace(0, TAU, 13)], .06, 5, ROPE, cap=False)
        p.sheet([[[s * 5.6 - .16, 4.9, .62], [s * 5.6 + .16, 4.9, .62]], [[s * 5.6 - .2, 4.1, .70], [s * 5.6 + .2, 4.1, .70]], [[s * 5.6 - .12, 3.2, .66], [s * 5.6 + .22, 3.3, .66]]][::-1], 0xcf5f45); p.blob(.44, 0xd79a3e, s * 3.72, 15.05, 0, det=2, lump=0)
    p.tube(curve([[-3.7, 13.75, 0], [-2, 13.15, 0], [0, 12.75, 0], [2, 13.15, 0], [3.7, 13.75, 0]], 4), [.34] * 8 + [.30] + [.34] * 8, 9, H, lump=.03)
    for i in range(9): x = -4 + i; x2 = x * .72; y = 12.95 + abs(x) * .16; p.push(x2, y - .1, 0, math.pi / 2); p.lathe([(0, -.46), (.055, -.46), (.075, -.40), (.05, -.3), (.05, .42), (0, .42)], 7, 0x8b5a3a); p.pop()
    p.box(11.0, .34, 1.1, H, 0, -.05, 0, bev=.05); p.box(10.2, .34, .86, 0xcfc4ae, 0, .27, 0, bev=.05); [p.box(.5, .22, .06, 0x5e5346, -4.2 + i * 1.2, .32, .435, bev=0) for i in range(8)]; [p.box(.12, .1, .5, 0x8b5a3a, -4 + i, .60, 0) for i in range(9)]
# ------------------------------------------------------------------ the round waystation, half fallen in. Angles run from +z towards +x, as in the code
@part('waystation', seed=108, reach=.8, gutter=.7, ground=True)
def _(p):
    A0, A1 = .4, 5.3; C = [0xd9cdb4, 0xcfc2a8, 0xe0d5be, 0xc7baa0]; top = lambda a: 2.65 if a < 3.75 else lerp(2.65, .5, smooth(3.75, 5.2, a)) + .16 * math.sin(a * 13)
    for k in range(7):
        y = -.4 + k * .435; n = 19; off = .5 if k % 2 else 0
        for i in range(n + (k % 2)):
            a = A0 + (A1 - A0) * min(max((i + .5 - off) / n, .012), .988)
            if y + .3 > top(a): continue
            if 1.35 < y + .2 < 2.3 and min(abs(a - 1.2), abs(a - 2.6)) < .17: continue
            w = (A1 - A0) / n * 2.45 * (.5 if k % 2 and i in (0, n) else 1); p.push(math.sin(a) * 2.45, y, math.cos(a) * 2.45, 0, a); p.box(w * 1.03, .42, .34 + p.j(.02), C[int(p.r.random() * 4)], p.j(.0), 0, p.j(.015), bev=.028); p.pop()
    for a in (1.2, 2.6): p.push(math.sin(a) * 2.45, 1.80, math.cos(a) * 2.45, 0, a); p.tube([[math.cos(t) * .44, math.sin(t) * .44, .14] for t in np.linspace(0, TAU, 15)], .065, 6, 0x6b5341, cap=False); p.tube([[math.cos(t) * .44, math.sin(t) * .44, -.14] for t in np.linspace(0, TAU, 15)], .065, 6, 0x6b5341, cap=False); p.beam([-.44, 0, 0], [.44, 0, 0], .06, 0x6b5341); p.beam([0, -.44, 0], [0, .44, 0], .06, 0x6b5341); p.pop()
    R0, R1 = .55, 4.4; T = [0x7a94a0, 0x6d8792, 0x88a2ad]; pr = [(3.35, 2.42), (2.85, 2.98), (2.15, 3.58), (1.25, 4.14), (.12, 4.52)]; n = 17   # slates on boards, on rafters that run to a post
    for i in range(n):
        a0, a1 = lerp(R0, R1, i / n), lerp(R0, R1, (i + 1) / n)
        for k in range(4):
            if i >= n - 3 and k < (i - n + 4): continue
            (r0, y0), (r1, y1) = pr[k], pr[k + 1]; P = lambda a, r, y: (math.sin(a) * r, y, math.cos(a) * r); h = .03 + p.j(.01); V = [P(a0 + .008, r0, y0 + .10 + h), P(a1 - .008, r0, y0 + .10 + h), P(a1 - .008, r1 * .98, y1 + .035), P(a0 + .008, r1 * .98, y1 + .035), P(a0 + .008, r0, y0), P(a1 - .008, r0, y0), P(a1 - .008, r1, y1 - .09), P(a0 + .008, r1, y1 - .09)]; p.add(V, [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [0, 3, 7, 4], [3, 2, 6, 7]], [T[int(p.r.random() * 3)], 0x6b5341, 0x5c483b, 0x5c483b, 0x5c483b, 0x5c483b], 30)
    for i in range(7): a = lerp(R0 + .1, R1 + (.25 if i == 6 else -.1), i / 6); p.beam([math.sin(a) * 3.2, 2.42, math.cos(a) * 3.2], [math.sin(a) * .1, 4.40, math.cos(a) * .1], .11, DARK)
    p.beam([0, -.2, 0], [0, 4.5, 0], .22, DARK); p.lathe([(0, 4.35), (.3, 4.42), (.34, 4.55), (.14, 4.70), (.18, 4.85), (.08, 5.05), (0, 5.12)], 9, 0x6d8792)
    for a, r, q in ((4.75, 3.3, .30), (5.2, 3.0, .24), (5.75, 2.5, .34), (5.4, 1.7, .22), (6.0, 1.5, .27), (4.5, 2.0, .2)): p.push(math.sin(a) * r, -.12, math.cos(a) * r, p.j(.3), a * 3, p.j(.3)); p.box(q * 2, q * 1.2, q * 1.3, C[int(q * 100) % 4], bev=.04); p.pop()
    p.push(1.0, 0, -1.2, 0, .8); p.box(1.4, .10, .5, WOOD, 0, .42, 0); [p.box(.12, .42, .4, DARK, x, 0, 0) for x in (-.5, .5)]; p.pop()
# ------------------------------------------------------------------ the Stone Listener: a head in the ground, eyes shut, a hand behind its ear
@part('listener', seed=109, reach=1.6, gutter=.8, ground=True)
def _(p):
    w = Wood(9); S = 0x9a958a
    def egg(q): k = 1 - .20 * max(0, -q[1]) ** 1.5; return np.array([q[0] * k, q[1], q[2] * (1 - .05 * q[1])])
    lump(w, [0, 2.7, 0], [2.95, 4.0, 3.05], f=egg, det=4); lump(w, [0, 4.55, 2.35], [2.0, .42, .75]); w.limb([[0, 4.5, 2.6], [0, 3.6, 3.15], [0, 2.75, 3.55], [0, 2.5, 3.25]], [.34, .40, .56, .30], 10)
    for s in (-1, 1):
        lump(w, [s * .42, 2.55, 3.10], [.36, .30, .42]); lump(w, [s * 1.18, 3.72, 2.42], [.80, .46, .55], rz=-s * .10); lump(w, [s * 1.45, 2.2, 2.2], [.85, .9, .7]); w.limb([[s * 1.95, 4.15, 1.75], [s * 1.2, 4.85, 2.62], [s * .4, 4.62, 2.92]], [.18, .28, .20], 8)
        w.limb([[s * 2.72, 2.3, .15], [s * 3.12, 3.0, -.05], [s * 3.30, 3.9, -.25], [s * 3.05, 4.55, -.05], [s * 2.75, 4.3, .45]], [.26, .34, .34, .28, .18], 9); lump(w, [s * 2.9, 3.3, -.05], [.26, .7, .55])
    lump(w, [0, 1.55, 2.85], [.95, .23, .42]); lump(w, [0, 1.17, 2.80], [.78, .26, .42]); lump(w, [0, .25, 2.25], [1.1, .7, .8])                        # mouth and chin
    w.limb([[5.6, -1.6, .2], [5.25, .6, -.1], [4.75, 2.0, -.35]], [1.0, .82, .78], 12, groove=.04); lump(w, [4.42, 2.95, -.55], [.62, 1.15, 1.0], rz=.22)             # wrist and palm
    for i in range(4): z = -1.35 + i * .52; L = [.85, 1.05, 1.0, .80][i]; w.limb([[4.35, 3.6, z * .8 - .15], [4.12, 4.15 + L * .30, z - .1], [3.78, 4.45 + L * .75, z * .95 - .05], [3.40, 4.55 + L * .98, z * .9 + .05]], [.33, .31, .27, .20], 9)
    w.limb([[4.5, 2.3, .3], [4.1, 2.85, .95], [3.72, 3.45, 1.05]], [.38, .31, .22], 9)
    def col(c, n):
        if n[1] > .55 and c[1] > 4.7: return 0x7f8a6a
        if n[1] > .72: return 0x7f8a6a
        q = math.sin(c[1] * 1.3 + c[0] * 1.9) + math.sin(c[2] * 2.1 - c[1] * .7)
        return dim(S, .84) if c[1] < .2 else 0x8a8a72 if q > 1.35 else dim(S, 1.06) if n[1] > .1 else S if n[1] > -.35 else dim(S, .85)
    melt(p, w, .105, 3000, col, 40)
    for s in (-1, 1): p.tube([[s * .52, 3.62, 2.98], [s * .85, 3.47, 3.02], [s * 1.25, 3.45, 2.93], [s * 1.62, 3.53, 2.70], [s * 1.86, 3.68, 2.44]], [.02, .045, .05, .045, .015], 5, 0x4f4a45)
    p.tube([[-.85, 1.42, 2.98], [-.4, 1.36, 3.20], [0, 1.39, 3.26], [.4, 1.36, 3.20], [.85, 1.42, 2.98]], [.015, .045, .05, .045, .015], 5, 0x4f4a45)
    cap = Wood(10); lump(cap, [0, 5.35, -.35], [2.75, 1.75, 2.75]); [lump(cap, [math.cos(a) * 2.35, 5.0 + .35 * math.sin(a * 3), -.4 + math.sin(a) * 2.25], [.75, .5, .75]) for a in np.linspace(.35, TAU - .5, 9)]; lump(cap, [-1.3, 5.6, 1.35], [.7, .4, .6]); lump(cap, [1.1, 5.75, 1.2], [.8, .4, .6]); lump(cap, [.2, 6.75, -.6], [1.1, .6, 1.1]); melt(p, cap, .16, 620, lambda c, n: 0x8a9670 if n[1] > .45 else 0x7f8a6a if n[1] > -.1 else 0x687356, 70)
    for x, z, L in ((-2.35, 1.0, 1.5), (-1.95, 1.65, .9), (2.15, 1.35, 1.1), (-2.7, -.3, 2.0), (1.9, -1.9, 1.5), (-1.2, -2.5, 1.8)): p.tube([[x, 5.1, z], [x * 1.10, 5.1 - L * .5, z * 1.14], [x * 1.10, 5.1 - L, z * 1.16]], [.11, .09, .03], 5, 0x7f8a6a)
# ------------------------------------------------------------------ the great tree, twice in the world: trunk, buttress roots and nine limbs; the crowns are cards
@part('banyan', seed=110, reach=2.0, gutter=.8, ao=.8)
def _(p):
    w = Wood(11); w.limb([[0, -1.4, 0], [.20, 1.6, .1], [.42, 3.4, .1], [.5, 6, -.2], [-.2, 9, .45], [.1, 12, .1], [.2, 14.8, 0]], [2.75, 2.2, 2.05, 1.8, 1.55, 1.25, .8], 26, groove=.06, lobes=7, turn=.55); g = np.random.default_rng(12)
    for i in range(11): a = i / 11 * TAU + .2; q = 4.6 + (i % 3); b = a + .12 + .2 * (g.random() - .5); w.limb([[math.cos(a) * .9, 5.4, math.sin(a) * .9], [math.cos(a) * 1.75, 2.9, math.sin(a) * 1.75], [math.cos(b) * q * .62, .62, math.sin(b) * q * .62], [math.cos(a) * q, -1.4, math.sin(a) * q]], [.40, .68, .52, .26], 10, groove=.05, lobes=3)
    for i in range(9): a = i / 9 * TAU + .4; h = 8 + (i % 4) * 1.6; L = 6 + (i % 3) * 1.6; c, s = math.cos(a), math.sin(a); t = .3 * (1 if i % 2 else -1); w.limb([[0, h - 1.9, 0], [c * L * .28, h - .9, s * L * .28], [math.cos(a + t * .5) * L * .62, h + .2, math.sin(a + t * .5) * L * .62], [c * L, h + 2.0, s * L]], [.95, .72, .50, .20], 11, groove=.05, lobes=3); w.limb([[math.cos(a + t * .5) * L * .58, h + .0, math.sin(a + t * .5) * L * .58], [math.cos(a + .3) * L * .66, h + 2.2, math.sin(a + .3) * L * .66], [math.cos(a + .3) * L * .62, h + 3.9, math.sin(a + .3) * L * .62]], [.34, .26, .12], 8)
    def col(c, n): q = math.sin(math.atan2(c[2], c[0]) * 9 + c[1] * .9) + .7 * math.sin(c[1] * 1.9 + c[0] * 2.7); return 0x5e4a40 if q > 1.05 else 0x957b69 if q < -1.15 else 0x7d655a
    melt(p, w, .20, 3400, col, 60)
@part('leanpine', seed=111, reach=.8, gutter=.8)
def _(p):
    w = Wood(13); w.limb([[-.15, -.7, 0], [.3, .55, .05], [1.35, 1.55, .15], [3.1, 2.45, .32], [5.2, 3.35, .05], [7.1, 4.65, 0]], [.62, .47, .38, .31, .22, .10], 12, groove=.09, turn=.9)
    for P, R in (([[2.2, 2.0, .25], [2.4, 2.8, .6], [2.6, 3.6, .8]], [.18, .13, .05]), ([[3.6, 2.65, .28], [4.1, 3.3, -.3], [4.4, 4.1, -.65]], [.17, .13, .05]), ([[5.0, 3.25, .08], [5.6, 3.8, .35], [6.0, 4.6, .5]], [.14, .11, .05]), ([[1.4, 1.6, .15], [1.9, 1.75, -.5], [2.15, 2.2, -.8]], [.12, .09, .04])): w.limb(P, R, 8)
    for a, q in ((2.2, 1.4), (3.4, 1.7), (4.3, 1.3), (.9, 1.0), (5.4, 1.0)): w.limb([[-.05 + math.cos(a) * .15, .5, math.sin(a) * .15], [math.cos(a) * q * .55, .12, math.sin(a) * q * .55], [math.cos(a) * q, -.45, math.sin(a) * q]], [.34, .24, .08], 8)
    melt(p, w, .075, 1050, lambda c, n: 0x634938 if math.sin(c[0] * 5 + c[1] * 7 + c[2] * 6) > .75 else 0x83644c, 60)
# ------------------------------------------------------------------ the broken bridge: four metres of it, its top at y = .9, parapets at z = ±2.3
def bridge(p, end):
    cut = lambda x, z: end and x > 1.15 + .65 * math.sin(z * 2.3 + 1) - .25 * z * .3
    for i in range(6):
        for j in range(5):
            x, z = -1.71 + i * .683, -2.0 + j * 1.0
            if cut(x, z): continue
            p.box(.665, .30 + p.j(.012), .98, STN[int(p.r.random() * 4)], x + (.0 if j % 2 else .0), .60, z, bev=.03)
    p.box(4.1 if not end else 2.6, .5, 4.7, 0x857b6e, 0 if not end else -.75, .12, 0, bev=.03); 
    for s in (-1, 1):
        for i in range(5):
            x = -1.64 + i * .82
            if cut(x, s * 2): continue
            p.box(.30, .42, .62, STN[i % 4], x, .20, s * 2.42, bev=.03, tz=1.0); p.box(.80, .30, .30, STN[(i * 3) % 4], x, .62, s * 2.48, bev=.03)
        for k in range(2):
            n = 4 if k else 5; e = 2.05 if not end else (.95 if s > 0 else .3) - k * .5
            for i in range(n):
                x0, x1 = -2.05 + 4.1 * i / n, -2.05 + 4.1 * (i + 1) / n
                if (x0 + x1) / 2 > e: continue
                p.box(x1 - x0 - .02, .37, .44 + p.j(.02), STN[int(p.r.random() * 4)], (x0 + x1) / 2, .9 + k * .38, s * 2.3, bev=.035)
        if not end: p.box(4.08, .20, .62, 0xb3aa9a, 0, 1.66, s * 2.3, bev=.05)
@part('bridge', seed=112, reach=.6, gutter=1)
def _(p): bridge(p, False)
@part('bridgeEnd', seed=113, reach=.6, gutter=1)                            # broken off on its +x side
def _(p): bridge(p, True)
# ------------------------------------------------------------------ a camp: fire, seats, a tent three across and five high
@part('firepit', seed=121, ground=True, reach=.3)
def _(p):
    for i in range(9): a = i / 9 * TAU + p.j(.12); r = .62 + p.j(.04); p.push(math.cos(a) * r, -.03, math.sin(a) * r, p.j(.2), a, p.j(.2)); p.box(.30 + p.j(.05), .20 + p.j(.04), .23, STN[i % 4], bev=.055, wob=.8); p.pop()
    p.cyl(.52, .45, .06, 11, 0x4a433e, 0, -.01, 0, wob=.08)
    for i in range(5): a = i * 1.27 + .3; c, z = math.cos(a), math.sin(a); p.tube([[c * .52, .07, z * .52], [c * .25, .17, z * .25], [-c * .06, .34, -z * .06]], [.062, .066, .05], 7, [0x5c483b, 0x4a3a32, 0x6b5341][i % 3], lump=.08)
    for a in (.5, 2.6, 4.7): p.beam([math.cos(a) * .86, -.05, math.sin(a) * .86], [-math.cos(a) * .06, 1.36, -math.sin(a) * .06], .05, WOOD)
    p.lathe([(.06, 1.20), (.075, 1.22), (.075, 1.29), (.06, 1.31)], 8, ROPE); p.tube([[0, 1.24, 0], [0, .86, 0]], .012, 4, IRON); p.tube([[math.cos(t) * .17, .72 + math.sin(t) * .15, 0] for t in np.linspace(0, math.pi, 8)], .012, 4, IRON); p.lathe([(0, .45), (.11, .46), (.19, .54), (.205, .64), (.17, .73), (.19, .75), (.15, .74), (0, .70)], 12, IRON, ang=60)
@part('logseat', seed=122, ground=True, reach=.3)                            # a log to sit on, along x
def _(p):
    p.tube([[-.68, .19, 0], [-.3, .20, .01], [.2, .195, -.01], [.68, .19, 0]], [.19, .185, .18, .17], 11, [0x6b5445, 0x745c4b, 0x634d40] * 12, lump=.05, ang=50)
    for s in (-1, 1): p.push(s * .684, .19, 0, 0, s * math.pi / 2); p.cyl(.15, .145, .012, 11, 0xb99a74, 0, 0, 0, rx=math.pi / 2, bev=.003); p.cyl(.07, .065, .018, 9, 0x9a7a54, 0, 0, 0, rx=math.pi / 2, bev=.003); p.pop()
    p.tube([[.1, .3, .05], [.16, .42, .10]], [.05, .035], 6, 0x634d40); [p.box(.14, .12, .42, 0x5c483b, x, -.03, 0) for x in (-.42, .44)]
@part('tent', seed=123, ground=False, reach=1, ao=.5, gutter=1)
def _(p):
    n = 12; R, E, H = 3.0, 2.3, 5.0
    for i in range(n):
        a, b = i / n * TAU, (i + 1) / n * TAU; c = T1() if i % 2 == 0 else T(); m = 4; G = []
        for r in range(m + 1):
            t = r / m; q = lerp(.10, R, t); y = H - (H - E) * (t ** .82) - .16 * math.sin(t * math.pi) * 0 ; row = []
            for u in (0, .5, 1): w = lerp(a, b, u); k = q * (1 if u != .5 else .985 + .01 * t); row.append([math.sin(w) * k, y - (.09 * math.sin(t * math.pi) if u == .5 else 0) - (.07 * t if u == .5 else 0), math.cos(w) * k])
            G.append(row)
        p.sheet(G[::-1], c, mat=3); top = G[-1]; U = [0, .17, .34, .5, .66, .83, 1]; dep = [.36, .50, .57, .59, .57, .50, .36]; pt = lambda u: [lerp(top[0][k], top[1][k], u * 2) if u < .5 else lerp(top[1][k], top[2][k], u * 2 - 1) for k in range(3)]; Q = [pt(u) for u in U]; p.sheet([[[x * 1.02, y - d, z * 1.02] for (x, y, z), d in zip(Q, dep)], [[x * 1.018, y - d + .06, z * 1.018] for (x, y, z), d in zip(Q, dep)], [[x * 1.004, y + .01, z * 1.004] for x, y, z in Q]], [T(.62)] * 6 + [c] * 6, mat=3)
        x, z = math.sin(a), math.cos(a); p.tube([[x * .13, H - .02, z * .13], [x * R * .5, H - (H - E) * .5 ** .82 + .02, z * R * .5], [x * R * 1.01, E + .02, z * R * 1.01]], .022, 4, ROPE)
        if i % 2: p.beam([x * R, -.3, z * R], [x * R, E + .12, z * R], .10, DARK); p.blob(.075, 0xd79a3e, x * R, E + .17, z * R, det=1, lump=0); p.tube([[x * R, E, z * R], [x * (R + .55), 1.2, z * (R + .55)], [x * (R + 1.15), .02, z * (R + 1.15)]], .014, 4, ROPE); p.beam([x * (R + 1.05), .22, z * (R + 1.05)], [x * (R + 1.2), -.2, z * (R + 1.2)], .05, WOOD)
    p.tube([[0, -.3, 0], [0, H + 1.3, 0]], [.13, .08], 8, DARK); p.lathe([(.12, H - .08), (.22, H - .04), (.22, H + .06), (.10, H + .20)], 10, T(.62)); p.blob(.12, 0xd79a3e, 0, H + 1.32, 0, det=1, lump=0); p.lathe([(.14, 1.5), (.155, 1.52), (.155, 1.72), (.14, 1.74)], 8, ROPE)
@part('mooring', seed=124, reach=.3, gutter=1)                               # the head of a pile, wound with rope; y = 0 is the deck
def _(p):
    p.cyl(.125, .115, .5, 8, DARK, 0, .0, 0, bev=.03, wob=.04); [p.tube([[math.cos(t) * .135, .16 + k * .055, math.sin(t) * .135] for t in np.linspace(0, TAU, 10)], .032, 5, ROPE, cap=False) for k in range(3)]; p.tube([[.13, .2, .03], [.2, .08, .08], [.26, .02, .2], [.12, .02, .3], [.0, .02, .24]], .028, 5, ROPE)
