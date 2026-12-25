"""Broken stone for the earth attacks: the ground heaving up under somebody, the boulder that is thrown, loose lumps, and the column one rides on. Writes src/models/stone.data.ts.
blender -b --factory-startup --python-exit-code 1 --python tools/blender/fx/stone.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fxkit import *
from mathutils.bvhtree import BVHTree
# the palette (colours are in src/models/stone.ts): 0-3 stone, 4 a fresh break, 14 the same where it must not shine, 5 crack, 6 paving top, 7 paving side, 8 the hole, 9 a line in the floor, 10 11 ice, 12 its pale top, 13 a flaw in it
CR, HOLE, FLO = 5, 8, 9
R = random.Random(5)
def rnd(a, b): return R.uniform(a, b)
def rot(yaw, lean, roll=0.): return Matrix.Rotation(yaw, 4, 'Y') @ Matrix.Rotation(lean, 4, 'X') @ Matrix.Rotation(roll, 4, 'Z')
def seg(x0, x1, y0, y1, d, top, chips, crest=0):
    """One course of a slab: a box whose sides are none of them quite square, its corners knocked off by planes that run out along the edge."""
    bm = cube((x0 - .3, y0 - .5, -d - .3), (x1 + .3, y1 + .5, d + .3)); j = lambda k: rnd(-k, k); m = (y0 + y1) / 2
    cut(bm, (x1, m, 0), (1, j(.10), j(.10)), 0); cut(bm, (x0, m, 0), (-1, j(.10), j(.10)), 0); cut(bm, (0, m, d), (j(.07), j(.07), 1), 0); cut(bm, (0, m, -d), (j(.07), j(.07), -1), 0); cut(bm, (0, y0, 0), (j(.05), -1, j(.05)), 0); cut(bm, ((x0 + x1) / 2, y1, 0), (top[0], 1, top[1]), 0)
    for sx in (-1, 1):
        for sz in (-1, 1):
            if R.random() < chips: b = rnd(.012, .055); cut(bm, ((x1 if sx > 0 else x0) - sx * b, rnd(y0, y1), sz * (d - b * rnd(.5, 1.2))), (sx, j(.16), sz * rnd(.6, 1.5)))
    for _ in range(crest): # the top is broken: big pieces off the corners, never the same angle twice
        sx, sz = R.choice((-1, 1)), R.choice((-1, 1)); w = x1 - x0; cut(bm, ((x1 if sx > 0 else x0) - sx * w * rnd(.10, .34), y1, sz * d * rnd(.3, 1.)), (sx * rnd(.5, 1.2), rnd(.5, 1.1), sz * rnd(0, .9)))
    return bm
def crack(pk, bm, M, piece, long, wide, face=1):
    """A crack: starts at an edge as wide as a finger and thins to nothing, with one branch. Drawn in the face it runs through."""
    fs = sorted([f for f in bm.faces if abs(f.normal.y) < .5 and f.calc_area() > .03], key=lambda f: -f.calc_area())[:2 * face]
    for f in fs[:face + 1]:
        vs = [v.co.copy() for v in f.verts]; n = f.normal.copy(); top = sorted(range(len(vs)), key=lambda i: -(vs[i].y + vs[(i + 1) % len(vs)].y))[:2]; i = R.choice(top); p = vs[i].lerp(vs[(i + 1) % len(vs)], rnd(.25, .75)); c = f.calc_center_median(); down = (c - p).normalized(); side = n.cross(down).normalized()
        inside = lambda q: all((vs[(k + 1) % len(vs)] - vs[k]).cross(q - vs[k]).dot(n) > -.004 for k in range(len(vs)))
        def run(p, d0, L, w, steps):
            q = [p]; a = 0
            for k in range(steps):
                a = a * -.35 + rnd(-.75, .75); e = (d0 * math.cos(a) + side * math.sin(a)); s = q[-1] + e * L / steps * rnd(.45, 1.6)
                if not inside(s): break
                q.append(s)
            if len(q) < 3: return None
            lift = n * .0035
            for k in range(len(q) - 1):
                t = (q[k + 1] - q[k]).normalized(); o = n.cross(t).normalized(); w0, w1 = w * (1 - k / (len(q) - 1)) ** .8, w * (1 - (k + 1) / (len(q) - 1)) ** .8; A, B, C, D = [M @ (v + lift) for v in (q[k] - o * w0, q[k + 1] - o * w1, q[k + 1] + o * w1, q[k] + o * w0)]
                for tri in ((A, B, C), (A, C, D)):
                    if (tri[1] - tri[0]).cross(tri[2] - tri[0]).length > 1e-7: tri = tri if (tri[1] - tri[0]).cross(tri[2] - tri[0]).dot(M.to_3x3() @ n) > 0 else (tri[0], tri[2], tri[1]); pk.tri(*tri, CR, piece)
            return q
        q = run(p, down, long, wide, 6)
        if q and len(q) > 4: run(q[2], (down + side * R.choice((-1, 1)) * 1.1).normalized(), long * .45, wide * .55, 3)
def box(c, r, yaw, lean, roll, kind=1):
    """A cutter: a box with no square corner."""
    bm = cube([-q for q in r], r); [setattr(v, 'co', v.co * rnd(.88, 1.1)) for v in bm.verts]; lay = bm.faces.layers.int[KIND]
    for f in bm.faces: f[lay] = kind
    bm.transform(Matrix.Translation(c) @ rot(yaw, lean, roll)); bmesh.ops.triangulate(bm, faces=bm.faces); return bm
def copy(bm): return bm.copy()
def split(pk, bm, M, H, side, whose):
    """Where it has struck it is split: three dark cracks of unequal length start at the peak and run down over whatever faces they meet, one on each side, wide at the top and thinning to nothing. They belong to the rock: `whose` says which of its pieces a point lies on, so they part with it."""
    tree = BVHTree.FromBMesh(bm); top = max((v.co for v in bm.verts), key=lambda p: p.y).copy()
    def run(p, a, L, w, n):
        q = [tree.find_nearest(p)[:2]]
        for k in range(n):
            b = a + (.62 if k % 2 else -.62) * rnd(.5, 1.3); go = V((math.cos(b), -1.5, math.sin(b))); no = q[-1][1]; go = (go - no * go.dot(no)).normalized() * L / n * rnd(.6, 1.4)
            for j in range(3): c = tree.find_nearest(q[-1][0] + go / 3); q.append(c[:2])
        m = len(q) - 1
        for k in range(m):
            (A, na), (B, nb) = q[k], q[k + 1]; t = B - A
            if t.length < 1e-4: continue
            oa, ob = na.cross(t).normalized() * w * (1 - k / m) ** .8, nb.cross(t).normalized() * w * (1 - (k + 1) / m) ** .8; A, B = A + na * .007, B + nb * .007; pc = whose((A + B) / 2)
            for tri in ((A - oa, B - ob, B + ob), (A - oa, B + ob, A + oa)):
                e = (tri[1] - tri[0]).cross(tri[2] - tri[0])
                if e.length > 1e-7: tri = [M @ v for v in (tri if e.dot(na) > 0 else (tri[0], tri[2], tri[1]))]; pk.tri(*tri, CR, pc)
        return [c[0] for c in q]
    for i, (a, L, w) in enumerate(((3.1, .66, .046), (.1, .52, .038), (1.5, .36, .032))):
        a += rnd(-.25, .25); q = run(top + V((math.cos(a) * .05, -.05, math.sin(a) * .05)), a, H * L, w, 6)
        if i < 2: run(q[len(q) // 3], a + (.9 if i else -.9), H * L * .38, w * .6, 3)
def crag(pk, x, z, w, d, H, yaw, lean, roll, delay, col=0, side=1):
    """The stone that leads. Not a slab: rings of rough corners, wide at the root, each ring smaller, turned and pushed further to one side, up to a peak that stands off the middle. No two edges run alongside each other, so it is a rock and not a lid from every side. The old ground lies on its long slope.
    It comes up in one and breaks in three: the delays of the upper two carry 10 and 20 on top, and src/models/stone.ts throws them (`crackOff`) once the blow has landed."""
    M = Matrix.Translation((x, 0, z)) @ rot(yaw, lean, roll); pc = pk.piece(M.to_3x3() @ V((0, 1, 0)), H + .3, delay); p = []; tw = rnd(0, 6.28)
    for y, k, off, n in ((-.45, 1.12, .0, 6), (H * .16, 1.16, .02, 6), (H * .44, .84, -.10, 5), (H * .72, .58, -.26, 4), (H * .93, .26, -.44, 3), (H, .05, -.50, 1)):
        for i in range(n): a = tw + y * 1.1 + 6.283 * (i + rnd(-.22, .22)) / n; q = k * rnd(.84, 1.12); p.append((math.cos(a) * w * q + side * w * off, y + rnd(-.06, .06) * H * (n > 1), math.sin(a) * d * q * 1.15))
    bm = hull(p); cut(bm, (side * w * .02, H * .80, 0), (side * 1.25, 1, rnd(-.25, .10)), 3)
    cs = [box((-side * w * 1.02, H * rnd(.50, .58), rnd(-.2, .2) * d), (w * .34, H * .10, d * 1.5), rnd(-.3, .3), .15, side * .5), box((side * w * .98, H * .30, d * rnd(.3, .6)), (w * .26, H * .08, d), rnd(-.5, .5), .2, -side * .7)]
    bm.normal_update(); lay = bm.faces.layers.int[KIND]; c1 = col % 4; bm = bite(bm, cs); crack(Pack(), bm, M, 0, H * .55, .024, 2); was = R.getstate(); paint = lambda k, nn: {0: c1, 1: 14, 2: CR, 3: 6}.get(k, c1); no = [V((side * .34, 1, .22)), V((-side * .30, 1, -.26))]; at = [V((0, H * .40, 0)), V((-side * w * .2, H * .67, 0))]
    ids = [pc] + [pk.piece(M.to_3x3() @ V((0, 1, 0)), H + .3, delay + 10 * i) for i in (1, 2)]; split(pk, bm, M, H, side, lambda p: ids[2 if (p - at[1]).dot(no[1]) > 0 else 1 if (p - at[0]).dot(no[0]) > 0 else 0])
    for i in range(3):
        part = copy(bm)
        if i > 0: cut(part, at[i - 1], -no[i - 1], 1)
        if i < 2: cut(part, at[i], no[i], 1)
        part.normal_update(); q = ids[i]
        pk.add(part, M, q, paint)
    R.setstate(was); return pc
def tooth(pk, x, z, w, d, H, yaw, lean, roll, delay, col=0, side=1, skin='', steps=1, cr=1, base=.45, lead=False):
    """A piece torn out of the ground: broad at the root, narrower and thinner upward, its peak off the middle (toward -side), the long slope on the other hand. Every broad side is two planes that meet in a ridge, so it never has one flat tone.
    skin: where the old surface of the ground still lies on it, 'top' on the long slope of the crest, 'back' on the side that has come to look up."""
    M = Matrix.Translation((x, 0, z)) @ rot(yaw, lean, roll); pc = pk.piece(M.to_3x3() @ V((0, 1, 0)), H + .3, delay); j = lambda k: rnd(-k, k); bm = cube((-w * 2, -1.4, -d * 3), (w * 2, H * 1.3, d * 3)); y0 = H * .10
    cut(bm, (side * w, y0, 0), (side, base * rnd(.9, 1.3) * w / H * 1.5, j(.25)), 0); cut(bm, (-side * w, y0, 0), (-side, base * rnd(.3, .6) * w / H * 1.5, j(.25)), 0)
    px = -side * w * (rnd(.40, .52) if lead else rnd(.10, .30))                                    # the ridge down each broad side
    for sz in (-1, 1):
        t = d * base * rnd(.9, 1.4) / H
        if sz < 0 and skin == 'back': cut(bm, (0, y0, -d), (j(.05), t * .4, -1), 3); continue
        a, b = (rnd(.10, .20), rnd(.85, 1.25)) if lead else (rnd(.16, .34), rnd(.30, .55)); cut(bm, (px, y0, sz * d), (side * a, t, sz), 0); cut(bm, (px, y0, sz * d), (-side * b, t * rnd(.4, 1.2), sz), 0)
    cut(bm, (0, -.45, 0), (0, -1, 0), 0); cut(bm, (px, H, 0), (side * (rnd(.62, .80) if lead else rnd(.42, .72)), 1, rnd(-.30, -.10)), 3 if skin == 'top' else 1); cut(bm, (px, H, 0), (-side * (rnd(2.6, 3.6) if lead else rnd(1.0, 1.6)), 1, rnd(-.2, .5)), 1)
    for sx, sz in ((1, 1), (1, -1), (-1, 1), (-1, -1)):              # one or two long edges knocked off, wide at one end and nothing at the other
        if R.random() < .5: b = rnd(.10, .24) * w; cut(bm, (sx * (w - b), rnd(.05, .3) * H, sz * d), (sx, rnd(.05, .30), sz * rnd(.5, 1.1)), 0)
    bm.normal_update(); lay = bm.faces.layers.int[KIND]; c1 = col % 4; cap = None; sk = [f for f in bm.faces if f[lay] == 3]
    if sk:                                                            # the skin of the ground is a layer of its own, a little wider than the stone under it
        n = sk[0].normal.copy(); c = sk[0].calc_center_median(); th = .075 if skin == 'back' else .095; cap = copy(bm); cut(cap, c - n * th, -n, 0); cut(bm, c - n * (th + .004), n, 1); q = cap.verts; m = sum((v.co for v in q), V()) / len(q)
        for v in cap.verts: v.co = m + (v.co - m) * 1.045 + n * .004
        e = [g.verts[0].co.lerp(g.verts[1].co, .5) for g in cap.edges]; R.shuffle(e)
        for a in e[:3]: o = (a - m); o -= n * o.dot(n); cut(cap, a - o * .16, (o.normalized() + V((j(.4), j(.4), j(.4)))), 0)
        cap.normal_update(); cl = cap.faces.layers.int[KIND]
        for f in cap.faces: f[cl] = 3 if f.normal.dot(n) > .97 else 0
    cs = []; at = H * rnd(.52, .62)
    for i in range(steps):                                            # the steep side has broken away in steps
        big = w; dw = w * [.30, .20][i] * rnd(.85, 1.15); half = w * (1 - base * at / H); cs.append(box((-side * (half - dw + big), at + H * .6, 0), (big, H * .6, d * 3), j(.35), j(.15), -side * rnd(.10, .22))); at -= H * rnd(.24, .32)
    if lead: cs.append(box((side * w * .92, H * .46, 0), (w * .30, H * .075, d * 3), .1, 0, side * .55))                # and a wedge is gone out of the other side: no two sides of it are alike
    elif steps and R.random() < .8: cs.append(box((side * w * .98, H * rnd(.22, .42), R.choice((-1, 1)) * d), (w * rnd(.16, .26), H * rnd(.05, .10), d * rnd(.7, 1.2)), j(.6), j(.4), j(.6)))
    if cs: bm = bite(bm, cs)
    if cr: crack(pk, bm, M, pc, min(1.2, H * .68), .012 + .009 * min(H, 1.8), 2)
    pk.add(bm, M, pc, lambda k, nn: {0: c1, 1: 14, 2: CR}.get(k, c1))
    if cap: pk.add(cap, M, pc, lambda k, nn: 6 if k == 3 else 7)
    return pc
def lump(r, flat=.75, n=11, cuts=2):
    """A loose stone: a rough hull with two clean breaks."""
    p = [];
    for i in range(n): a, t = i * 2.4 + rnd(-.4, .4), 1 - 2 * (i + .5) / n; s = math.sqrt(1 - t * t); q = rnd(.80, 1.08); p.append((r * s * math.cos(a) * q * 1.12, r * t * flat * q, r * s * math.sin(a) * q * .92))
    bm = hull(p)
    for _ in range(cuts): no = V((rnd(-1, 1), rnd(-.2, 1), rnd(-1, 1))).normalized(); cut(bm, no * r * rnd(.58, .74), no)
    bm.normal_update(); return bm
def rubble(pk, x, z, r, delay, y=None):
    bm = lump(r, rnd(.6, .85), 10, 2); pc = pk.piece((0, 1, 0), r * 1.6, delay); M = Matrix.Translation((x, r * .35 if y is None else y, z)) @ Matrix.Rotation(rnd(0, 6.28), 4, 'Y') @ Matrix.Rotation(rnd(-.3, .3), 4, 'X'); c = R.randrange(4); pk.add(bm, M, pc, lambda k, n: 4 if k and n.y > 0 else c)
def plate(pk, x, z, w, d, h, yaw, tip, delay, lift=0.):
    """A paving stone prised up: the worn top it had in the floor, raw stone under it."""
    n = R.choice((4, 5)); bm = cube((-w, -h, -d), (w, 0, d)); j = lambda k: rnd(-k, k)
    for sx, sz in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
        if R.random() < .7: b = rnd(.18, .5); cut(bm, (sx * w * (1 - b * .5), 0, sz * d * (1 - b * .5)), (sx * d, j(.05), sz * w * rnd(.6, 1.5)), 0)
    cut(bm, (0, -h, 0), (j(.2), -1, j(.2)), 0); bm.normal_update(); M = Matrix.Translation((x, lift, z)) @ rot(yaw, tip); ax = V((0, 1, 0)); pc = pk.piece(ax, w + d * .6, delay)
    pk.add(bm, M, pc, lambda k, nn: 7); up = (M.to_3x3() @ V((0, 1, 0))).normalized()
    for i in range(len(pk.C)):
        if pk.B[i] == pc:
            a, b, c = [V(q) for q in pk.P[i]]
            if (b - a).cross(c - a).normalized().dot(up) > .96: pk.C[i] = 6
def floor(pk, holes, rays, seed):
    """Dark ground laid bare under it all, and the lines that run out through the paving."""
    pc = pk.piece((0, 1, 0), 0, 0); Q = random.Random(seed)
    for cx, cz, rx, rz in holes:
        n = 15; p = [V((cx + math.sin(-i / n * 6.283) * rx * Q.uniform(.80, 1.12), .012, cz + math.cos(-i / n * 6.283) * rz * Q.uniform(.80, 1.12))) for i in range(n)]
        for i in range(n):
            a, b = p[i], p[(i + 1) % n]; c = V((cx, .012, cz)); pk.tri(*((c, a, b) if (a - c).cross(b - c).y > 0 else (c, b, a)), HOLE, pc)
    for a, r0, L, w in rays:
        q = [V((math.sin(a) * r0, .017, math.cos(a) * r0 * 1.1))]; b = a; n = 7
        for k in range(n): b += Q.uniform(.25, .75) * (1 if k % 2 else -1); s = L / n * Q.uniform(.6, 1.4); q.append(q[-1] + V((math.sin(b), 0, math.cos(b))) * s)
        for k in range(n):
            t = (q[k + 1] - q[k]).normalized(); o = V((t.z, 0, -t.x)); w0, w1 = w * (1 - k / n) ** .9, w * (1 - (k + 1) / n) ** .9; A, B, C, D = q[k] - o * w0, q[k + 1] - o * w1, q[k + 1] + o * w1, q[k] + o * w0
            for tr in ((A, B, C), (A, C, D)):
                nn = (tr[1] - tr[0]).cross(tr[2] - tr[0])
                if nn.length > 1e-7: pk.tri(*(tr if nn.y > 0 else (tr[0], tr[2], tr[1])), FLO, pc)
def heave(v):
    """The ground coming up towards the foe, who stands at z .5 and beyond. One stone leads; the others are half its height or less, fan out from the same root and lean each its own way, so from no side is it a fence. +x is the side away from the camera of a bout and carries the leader; on the other side nothing reaches the belt, and nobody's chest is hidden."""
    global R; R = random.Random([11, 29][v]); pk = Pack(); t = lambda z: .008 + .045 * max(0, z + 1.2); k = [1., .94][v]
    floor(pk, [(0, -.35, .92, 1.02), (.05, .40, .62, .5)], [(a + rnd(-.2, .2), rnd(.75, .95), rnd(.7, 1.35), rnd(.020, .036)) for a in (.25, 1.0, 1.75, 2.6, 3.6, 4.4, 5.2, 5.9)], v)
    # x, z, half width, half depth, length, yaw, lean, roll
    if v == 0:
        crag(pk, .44, -.50, .52, .40, 1.92, -.04, .62, -.10, t(-.2), 0, 1)
        tooth(pk, -.32, -.74, .44, .24, 1.02, -.42, .66, .26, t(-.6), 3, -1, 'top', 1, 1); tooth(pk, .00, -.26, .46, .26, .72, .10, .92, .06, t(-.2), 1, 1, 'back', 0, 0, .55)
        tooth(pk, .92, -.36, .40, .28, .82, 1.02, .72, -.05, t(-.3), 2, -1, 'back', 1, 0, .55); tooth(pk, .10, -1.18, .50, .24, .64, -.14, .88, .04, t(-1.2), 2, -1, 'back', 0, 0, .50)
    else:
        crag(pk, .26, -.46, .50, .42, 1.84, -.10, .64, -.06, t(-.2), 3, -1); tooth(pk, .06, -.82, .40, .24, 1.26, .50, .44, .10, t(-.6), 0, 1, 'top', 1, 1)
        tooth(pk, -.48, -.48, .44, .26, .68, -.62, .90, .10, t(-.3), 1, 1, 'back', 0, 0, .55); tooth(pk, .10, -.16, .40, .24, .60, -.16, 1.0, .02, t(-.1), 2, -1, 'back', 0, 0, .55); tooth(pk, -.20, -1.22, .46, .24, .58, .22, .90, -.05, t(-1.2), 2, 1, 'back', 0, 0, .50)
    tooth(pk, -.92, -.30, .32, .21, .46, -1.25, .86, .05, t(-.3), 0, 1, 'back', 0, 0, .55); tooth(pk, .56, .40, .31, .20, .42, .80, .98, 0, t(.15), 1, -1, 'back', 0, 0, .55)
    for a, r, w, d in ((.05, 1.02, .27, .25), (-.72, 1.14, .25, .24), (1.45, 1.36, .25, .22), (2.45, 1.46, .24, .23), (-2.2, 1.42, .23, .22)): a += rnd(-.15, .15); plate(pk, math.sin(a) * r, math.cos(a) * r - .1, w, d, .09, a + rnd(-.35, .35), rnd(-.62, -.26), .05 + r * .02, .06)
    for i in range(12): a = i * 2.39 + rnd(-.4, .4); r = rnd(1.0, 1.85); rr = [.17, .075, .05, .10][i % 4] * rnd(.85, 1.2); rubble(pk, math.sin(a) * r, math.cos(a) * r - .15, rr, .05 + r * .03)
    return pk
def boulder():
    """What is thrown: a piece of the layered ground. Beds of unequal thickness, each standing out or worn back, corners gone, and one flat side where it broke loose."""
    global R; R = random.Random(29); pk = Pack(); pc = pk.piece(); I = Matrix.Identity(4); bm = lump(.40, .92, 13, 0); T = Matrix.Rotation(.42, 4, 'X') @ Matrix.Rotation(-.25, 4, 'Z')
    cut(bm, (.17, .02, .10), (1., .10, .55), 1); cut(bm, (-.10, .24, .05), (-.5, 1., .1), 0); cut(bm, (-.05, -.05, -.29), (-.25, -.2, -1.), 0); bm.normal_update(); ys = [-.6, -.20, -.075, -.03, .125, .165, .6]; wide = [.93, 1.04, .90, 1.02, .88, .98]; cs = [3, 0, 7, 2, 7, 1]
    for i in range(6):
        b = copy(bm)
        if ys[i] > -.5: cut(b, (0, ys[i], 0), (0, -1, 0), 0)
        if ys[i + 1] < .5: cut(b, (0, ys[i + 1], 0), (0, 1, 0), 0)
        if len(b.faces) < 4: continue
        for v in b.verts: v.co.x *= wide[i]; v.co.z *= wide[i]
        if i in (0, 1, 3, 5):
            for _ in range(3): a = rnd(0, 6.283); q = .36 * wide[i]; cut(b, (math.sin(a) * q * .80, rnd(ys[i], ys[i + 1]) if 0 < i < 5 else [-.27, 0, 0, 0, 0, .27][i], math.cos(a) * q * .80), (math.sin(a), rnd(-.5, .5), math.cos(a)), 0)
        b.normal_update()
        if i in (1, 3): crack(pk, b, T, pc, .34, .013, 2)
        pk.add(b, T, pc, lambda k, n, c=cs[i]: 4 if k == 1 else c)
    return pk
def lumps():
    out = []
    for i in range(3):
        global R; R = random.Random(41 + i); pk = Pack(); pc = pk.piece(); bm = lump(1., [.72, .55, .85][i], [10, 9, 12][i], 2); pk.add(bm, Matrix.Identity(4), pc, lambda k, n: 4 if k else 1); out.append(pk)
    return out
def pillar():
    """Six metres and a half of living rock with a level top to stand on: courses of unequal height, ribs that start and stop, ledges and one long crack. Its own height is 7.1, and the game stretches it to what is asked."""
    global R; R = random.Random(77); pk = Pack(); pc = pk.piece(); I = Matrix.Identity(4); H = 7.1; y = 0; k = 0
    core = cube((-2, -.3, -2), (2, H - .06, 2))
    for i in range(9): a = i / 9 * 6.283 + rnd(-.1, .1); cut(core, (math.sin(a) * .80, 3, math.cos(a) * .80), (math.sin(a), rnd(-.012, .012), math.cos(a)), 0)
    core.normal_update(); pk.add(core, I, pc, lambda k, n: 0)
    for i in range(8): # ribs: tall shafts round it, each broken into courses
        a = i / 8 * 6.283 + rnd(-.12, .12); M = Matrix.Translation((math.sin(a) * .74, 0, math.cos(a) * .74)) @ Matrix.Rotation(a, 4, 'Y'); y = -.3; w = rnd(.34, .46); tops = H - rnd(0, .02) if i % 3 else H - rnd(.5, 1.4)
        while y < tops - .1:
            h = min(rnd(.75, 1.9), tops - y); h = tops - y if tops - y - h < .5 else h; last = y + h >= tops - .01; ww = w * rnd(.86, 1.05); bm = seg(-ww, ww, y, y + h, rnd(.26, .36), (0, 0) if last and i % 3 else (rnd(-.1, .1), rnd(.05, .5) if last else rnd(-.05, .12)), .8, 0 if last and i % 3 else 1); bm.normal_update()
            if R.random() < .6: crack(pk, bm, M, pc, rnd(.6, 1.2), .017, 1)
            c = R.randrange(4); pk.add(bm, M, pc, lambda k, n, c=c: 4 if k else c); y += h
    for i in range(7): a = i / 7 * 6.283 + .4; r = rnd(1.05, 1.3); bm = lump(rnd(.18, .34), .7, 10, 2); pk.add(bm, Matrix.Translation((math.sin(a) * r, .66, math.cos(a) * r)), pc, lambda k, n: 4 if k and n.y > 0 else 2)
    return pk
def prism(r, y0, y1, n, top, turn=0., tap=.0, bev=.0):
    """A crystal: n flat sides, no two alike, the top laid over by `top`, its rim knocked off by `bev`."""
    bm = cube((-r * 2, y0, -r * 2), (r * 2, y1 + r, r * 2))
    for i in range(n): a = turn + i / n * 6.283 + rnd(-.16, .16); q = r * rnd(.90, 1.06); cut(bm, (math.sin(a) * q, y0, math.cos(a) * q), (math.sin(a), tap, math.cos(a)), 0)
    cut(bm, (0, y1, 0), (top[0], 1, top[1]), 1)
    if bev:
        for i in range(n): a = turn + (i + .5) / n * 6.283; cut(bm, (math.sin(a) * r * .93, y1 - bev * .4, math.cos(a) * r * .93), (math.sin(a), 1.1, math.cos(a)), 1)
    bm.normal_update(); return bm
ICE = lambda c: (lambda k, n: 12 if k or n.y > .5 else c)
def icicle():
    """Ice that has grown out of the sea: crystals that stand against one another, a few let go below the top, small ones at its foot that lean away. As tall as the pillar, its top level."""
    global R; R = random.Random(31); pk = Pack(); pc = pk.piece(); I = Matrix.Identity(4); H = 7.1; pk.add(prism(.74, -.4, H, 7, (0, 0), 0, .004), I, pc, ICE(10))
    for i in range(7):
        a = i / 7 * 6.283 + rnd(-.15, .15); full = i % 7 in (0, 2, 3, 5); y1 = H - rnd(0, .05) if full else H * rnd(.55, .86); lean = 0 if full else rnd(.01, .035); bm = prism(rnd(.36, .46), -.4, y1, 6, (0, 0) if full else (rnd(-.3, .3), rnd(.5, 1.1)), rnd(0, 1), rnd(.002, .02), 0 if full else .05); M = Matrix.Rotation(a, 4, 'Y') @ Matrix.Translation((0, 0, .72)) @ Matrix.Rotation(lean, 4, 'X')
        if i % 2: crack(pk, bm, M, pc, rnd(.7, 1.3), .013, 1)
        pk.add(bm, M, pc, ICE(10 + i % 2))
    for i in range(9): a = i / 9 * 6.283 + rnd(-.2, .2); h = rnd(.45, 1.5); pk.add(prism(rnd(.13, .24), -.3, h, 5, (rnd(-.5, .5), rnd(.5, 1.4)), rnd(0, 1), .06, .04), Matrix.Rotation(a, 4, 'Y') @ Matrix.Translation((0, 0, rnd(1.0, 1.16))) @ Matrix.Rotation(rnd(.12, .42), 4, 'X'), pc, ICE(10 + i % 2))
    return pk
def floe():
    """A plate of ice to stand on, its top at nought: a broken edge, a thinner sheet frozen on to it, flaws running in, crumbs beside it."""
    global R; R = random.Random(12); pk = Pack(); pc = pk.piece(); I = Matrix.Identity(4)
    def sheet(r, y0, y1, n, turn):
        bm = cube((-2, y0, -2), (2, y1, 2))
        for i in range(n): a = turn + i / n * 6.283 + rnd(-.2, .2); q = r * rnd(.84, 1.06); cut(bm, (math.sin(a) * q, y1, math.cos(a) * q), (math.sin(a), -rnd(.25, .8), math.cos(a)), 0); cut(bm, (math.sin(a) * (q - .035), y1, math.cos(a) * (q - .035)), (math.sin(a), 1.1, math.cos(a)), 1)
        bm.normal_update(); return bm
    pk.add(sheet(1.42, -.26, -.03, 9, 0), I, pc, ICE(11)); pk.add(sheet(1.12, -.06, 0, 7, .4), Matrix.Translation((.06, 0, -.05)), pc, ICE(10))
    for i in range(5):
        a = i * 1.257 + rnd(-.3, .3); p = [V((math.sin(a) * 1.06, .003, math.cos(a) * 1.06))]; d = a + 3.14 + rnd(-.5, .5); w = .022
        for k in range(4): d += rnd(-.6, .6); p.append(p[-1] + V((math.sin(d), 0, math.cos(d))) * rnd(.12, .26))
        for k in range(4): t = (p[k + 1] - p[k]).normalized(); o = V((t.z, 0, -t.x)); w0, w1 = w * (1 - k / 4), w * (1 - (k + 1) / 4); pk.poly([p[k] - o * w0, p[k] + o * w0, p[k + 1] + o * w1, p[k + 1] - o * w1][:4 if w1 > 0 else 3], 13, pc)
    for i in range(4): a = i * 1.57 + rnd(-.4, .4); bm = lump(rnd(.10, .19), .5, 9, 1); pk.add(bm, Matrix.Translation((math.sin(a) * 1.56, -.10, math.cos(a) * 1.56)), pc, ICE(10))
    return pk
parts = {'HEAVE': [heave(0), heave(1)], 'BOULDER': boulder(), 'LUMPS': lumps(), 'PILLAR': pillar(), 'ICE': icicle(), 'FLOE': floe()}
with open(os.path.join(OUT, 'stone.data.ts'), 'w') as f:
    f.write('// Made by tools/blender/fx/stone.py. Do not edit by hand.\n')
    for k, p in parts.items(): f.write(f"export const {k} = " + ('[' + ',\n'.join(q.data(k) for q in p) + ']' if isinstance(p, list) else p.data(k)) + ';\n')
