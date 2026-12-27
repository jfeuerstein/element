"""The draw-well in the middle of the harbour square: the round of paving it stands on, and the well itself. Both are set down once (places.ts), so they may be drawn out."""
from kit import *
S = [0xa39a8c, 0xada496, 0x978e80, 0xb3aa9b, 0x8c8478]; BED, POST, BRACE, IRON, ROPE = 0x5b5a48, 0x5c483b, 0x6d5644, 0x4c4a4c, 0xb39b6e
def wedge(p, r0, r1, a0, a1, y0, y1, col, bev=.018, seg=2, tilt=0, wob=.006, low=False, belly=0):
    """A stone between two circles, its upper edges worn off, or all of them (low). belly: how far the outer face stands out in the middle of its height."""
    b = bmesh.new(); A = [lerp(a0, a1, i / seg) for i in range(seg + 1)]; P = [(r0, a) for a in A] + [(r1, a) for a in A[::-1]]; tx, tz = p.j(tilt), p.j(tilt); up = []
    for r, a in P: q = r + p.j(wob); e = a + p.j(wob) / r; up.append((math.sin(e) * q, math.cos(e) * q))
    m = np.mean(up, 0); top = [b.verts.new((x, y1 + (x - m[0]) * tx + (z - m[1]) * tz, z)) for x, z in up]; foot = [b.verts.new((x, y0, z)) for x, z in up]; n = len(up)
    b.faces.new(top); b.faces.new(foot[::-1])
    for i in range(n): b.faces.new([foot[i], foot[(i + 1) % n], top[(i + 1) % n], top[i]])
    bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); E = [e for e in b.edges if low or all(v in top for v in e.verts)]
    bmesh.ops.bevel(b, geom=E, offset=bev, segments=1, affect='EDGES', clamp_overlap=True); bmesh.ops.triangulate(b, faces=[f for f in b.faces if len(f.verts) > 4])
    if belly:
        for v in b.verts:
            r = math.hypot(v.co.x, v.co.z)
            if r > (r0 + r1) / 2: k = 1 + belly * math.sin(math.pi * min(1, max(0, (v.co.y - y0) / (y1 - y0)))) / r; v.co.x *= k; v.co.z *= k
    p.bm(b, col, 32)
def ring(p, n, r0, r1, y0, y1, gap=.022, col=S, turn=0, uneven=.12, **k):
    cut = [turn + (i + (p.j(uneven) if uneven else 0)) / n * TAU for i in range(n)]; cut.append(cut[0] + TAU)
    for i in range(n): g = gap / 2 / r1; wedge(p, r0, r1, cut[i] + g, cut[i + 1] - g, y0 + 0, y1 + p.j(.005), dim(col[int(p.r.integers(len(col)))], 1 + p.j(.05)), **k)
@part('wellRound', seed=61, reach=.12, gutter=1, ao=.8)                    # 9.2 across, its top eight centimetres over the ground. Moss in the joints, a band of small dark stones, a kerb
def _(p):
    p.lathe([(4.5, .055), (.7, .055)], 40, BED); ring(p, 14, .93, 1.36, .03, .083, col=S[2:3] + S[4:], tilt=.01)
    ring(p, 17, 1.385, 2.34, .03, .08, tilt=.006, turn=.1); ring(p, 24, 2.365, 3.30, .03, .08, tilt=.006, turn=.05); ring(p, 48, 3.325, 3.52, .03, .082, col=[0x746c62, 0x7d756a, 0x6b645b], uneven=.08, seg=1, bev=.012)
    ring(p, 30, 3.545, 4.60, -.22, .08, tilt=.004, turn=.2, bev=.03)
@part('well', seed=62, ground=True, reach=.3, gutter=.8)                   # its foot is at .05. The coping is at .75, the axle at 1.30, the posts end at 1.97 under the roof
def _(p):
    p.push(0, 0, 0); p.lathe([(.90, .05), (.90, .60), (.70, .60), (.70, .30)], 36, [0x5d564d, 0x5d564d, 0x57514a], ang=30)
    for k, (y0, y1, n) in enumerate(((.05, .245, 11), (.255, .435, 11), (.445, .615, 11))): ring(p, n, .80, .945 - .018 * k, y0, y1, gap=.016, turn=.28 * k + .1, bev=.016, seg=3, low=True, belly=.014, wob=.004, col=S if k != 1 else S[2:3] + S[4:])
    for k, (y0, y1) in enumerate(((.33, .46), (.47, .61))): ring(p, 9, .665, .75, y0, y1, gap=.016, turn=.35 * k, bev=.01, seg=3, low=True, wob=.004, col=[0x827a6e, 0x776f64, 0x8a8275])
    ring(p, 9, .645, 1.0, .615, .752, gap=.014, turn=.17, uneven=.06, bev=.03, seg=4, low=True, wob=.004, col=S[:2] + S[3:4])
    p.lathe([(.69, .40), (.55, .40), (.33, .40), (.30, .40), (0, .40)], 30, [0x1f4a55, 0x2f6670, 0x74a9a8, 0x3b7780], ang=80, wob=.06)                       # the water, a hand's length under the edge: darker where the wall shades it
    for s in (-1, 1):
        x = s * .815; p.box(.20, .05, .22, dim(POST, .85), x, .745, 0, bev=.012); p.beam([x, .78, 0], [x, 1.98, 0], .125, POST, bev=.018)
        for z in (-1, 1): p.beam([x, 1.62, z * .04], [x, 1.93, z * .40], .07, BRACE, bev=.01)
        p.beam([x, 1.95, -.78], [x, 1.95, .78], .11, POST, .10)
        p.push(x - s * .075, 1.30, 0, 0, 0, s * math.pi / 2); p.lathe([(.048, 0), (.085, .004), (.085, .02), (.048, .024)], 12, IRON, ang=40); p.pop()
        p.beam([s * .70, 1.66, 0], [s * .44, 1.93, 0], .06, BRACE, bev=.01)
    p.beam([-.95, 1.945, 0], [.95, 1.945, 0], .10, POST, .11)
    p.push(-.92, 1.30, 0, 0, 0, -math.pi / 2); p.lathe([(0, 0), (.036, 0), (.036, .14), (.05, .16), (.088, .19), (.092, .24), (.092, 1.60), (.088, 1.65), (.05, 1.68), (.036, 1.70), (.036, 1.98), (0, 1.98)], 14, [IRON, IRON, IRON, BRACE, BRACE, BRACE, BRACE, BRACE, IRON, IRON, IRON], ang=40)
    n = 9; p.lathe([q for i in range(n) for q in ((.098, .68 + i * .032), (.112, .68 + i * .032 + .009), (.112, .68 + i * .032 + .021), (.098, .68 + i * .032 + .030))], 14, ROPE, ang=60); p.pop()                                              # the rope on the roller
    p.beam([1.04, 1.30, 0], [1.04, 1.12, .20], .034, IRON, bev=.006); p.push(1.02, 1.12, .20, 0, 0, -math.pi / 2); p.lathe([(0, 0), (.022, 0), (.028, .03), (.024, .08), (.028, .14), (0, .145)], 10, BRACE, ang=60); p.pop()
    p.tube([[.10, 1.30, .108], [.11, 1.17, .17], [.14, 1.08, .34], [.18, 1.07, .52], [.22, 1.15, .68], [.255, 1.285, .79]], .014, 6, ROPE)       # and slack over to the pail, whose handle stands at (.25, 1.30, .80)
    p.tube([[.235, 1.325, .765], [.262, 1.335, .80], [.27, 1.30, .825], [.25, 1.275, .80], [.24, 1.30, .77]], .017, 6, ROPE); p.pop()
