"""Ice, drawn: src/models/ice.data.ts. A plate grows in four drawings (a star of frost, a star with a body, a plate with teeth, the whole plate), and goes in two (split along its flaw, then adrift). There are two plates, so that a road of them is not one plate many times. A column stands under whoever is lifted by water.
Kinds of face, coloured in src/models/ice.ts: 0 the top, 1 a facet that takes the light, 2 one that lies away from it, 3 the broken rim, 4 the band under the rim, 5 the body below, 6 the flaw, 7 foam, 8 the lip of the flaw, 9 the side of a column, 10 the inside where it broke."""
import bpy, bmesh, math, random, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fxkit import *
R = random.Random(1); I = Matrix.Identity(4); WATER = -.16
def rnd(a, b): return R.uniform(a, b)
def pol(a, r, y=0.): return V((math.sin(a) * r, y, math.cos(a) * r))
def slab(P, chords, rings, flat=False):
    """A solid from an outline seen from above, P = [(angle, radius)]. rings: (how far out, height) from the top down; chords: (angle, distance, how steeply, kind) of the facets laid on it."""
    bm = bmesh.new(); lay = bm.faces.layers.int.new(KIND); n = len(P); V_ = [[bm.verts.new(pol(a, r + o * min(1., r / .6), y)) for a, r in P] for o, y in rings]
    f = bm.faces.new(V_[0]); f[lay] = 0
    for k in range(len(rings) - 1):
        for i in range(n): f = bm.faces.new([V_[k][i], V_[k + 1][i], V_[k + 1][(i + 1) % n], V_[k][(i + 1) % n]]); f[lay] = [3, 4, 5, 5][k]
    f = bm.faces.new(V_[-1][::-1]); f[lay] = 5; bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for a, d, s, k in chords: bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-4, plane_co=pol(a, d), plane_no=pol(a, 1))
    for v in bm.verts:
        if v.co.y > -.13: v.co.y += top(chords, v.co.x, v.co.z)
    for f in bm.faces:
        if f[lay] == 0:
            c = f.calc_center_median()
            for a, d, s, k in chords:
                if c.dot(pol(a, 1)) > d: f[lay] = k
    bm.normal_update(); return bm
def top(chords, x, z): return -sum(max(0., x * math.sin(a) + z * math.cos(a) - d) * s for a, d, s, k in chords)
def outline(n, r, notch=None):
    P = [(i / n * 6.283 + rnd(-.24, .24), r * (rnd(.80, .88) if i % 3 == 1 else rnd(.98, 1.10))) for i in range(n)]
    if notch is not None: P = [p for p in P if abs((p[0] - notch + 3.1416) % 6.283 - 3.1416) > .30] + [(notch - .20, r * .97), (notch + .02, r * .70), (notch + .15, r * 1.02)]
    return sorted((a % 6.283, q) for a, q in P)
def rad(P, a):
    """How far the outline is from the middle at an angle."""
    a %= 6.283
    for i in range(len(P)):
        (a0, r0), (a1, r1) = P[i - 1], P[i]
        if i == 0: a0 -= 6.283
        for b in (a, a - 6.283):
            if a0 <= b < a1:
                p, q, d = pol(a0, r0), pol(a1, r1), pol(b, 1); e = q - p; k = d.x * e.z - d.z * e.x; return (p.x * e.z - p.z * e.x) / k
    return P[0][1]
def foam(pk, pc, P, y, wide, off=.0, runs=5, gap=.34):
    """Where it meets the water: runs of foam that swell and come to a point, with open water between them, and a few thinner ones farther out."""
    for ring in (0, 1):
        m = runs if ring == 0 else 3; at = rnd(0, 6.283)
        for j in range(m):
            L = 6.283 / m * (1 - gap * rnd(.5, 1.5)) * (1 if ring == 0 else .55); a0 = at + j / m * 6.283 + rnd(-.1, .1); N = max(6, int(L * 9)); prev = None
            for i in range(N + 1):
                u = i / N; a = a0 + L * u; w = wide * (.16 + .84 * math.sin(math.pi * u ** .8) ** .7) * (1 + .35 * math.sin(a * 7 + j)) * (1 if ring == 0 else .42) * (0 if i in (0, N) else 1); r = rad(P, a) + off + (0 if ring == 0 else .20 + .05 * math.sin(a * 3)); q = (pol(a, r - (.06 if ring == 0 else 0), y), pol(a, r + w, y))
                if prev: pk.poly([prev[0], prev[1], q[1], q[0]], 7, pc)
                prev = q
def stroke(pk, pc, Q, W, chords, kind, lift=.006, side=0.):
    """A line drawn on the top through the points Q, as wide at each as W says."""
    for k in range(len(Q) - 1):
        t = (Q[k + 1] - Q[k]).normalized(); o = V((t.z, 0, -t.x)); L = []
        for p, w, s in ((Q[k], W[k], -1), (Q[k], W[k], 1), (Q[k + 1], W[k + 1], 1), (Q[k + 1], W[k + 1], -1)): c = p + o * (side * .5 + s * w * .5); L.append(V((c.x, top(chords, c.x, c.z) + lift, c.z)))
        pk.poly(L[::-1], kind, pc)
def flaw(pk, pc, a, chords, r):
    """The one crack: it runs in from the notch, stops, goes on, throws off a branch, and stops short of the far side."""
    p = pol(a, r * .74); d = a + math.pi + rnd(-.18, .18); Q = [p]
    for k in range(7): d += [.42, -.50, .34, .22, -.46, .30, -.20][k] * rnd(.8, 1.2); p = p + V((math.sin(d), 0, math.cos(d))) * r * rnd(.17, .23); Q.append(p)
    W = [.050, .040, .034, .012, .030, .024, .014, .0]; stroke(pk, pc, Q[:4], W[:4], chords, 6); s = Q[4] + (Q[3] - Q[4]) * .55; stroke(pk, pc, [s, *Q[4:]], [.010, *W[4:]], chords, 6)
    stroke(pk, pc, Q[:3], [.030, .026, .0], chords, 8, .005, .062); b = d + 1.1; q = Q[2]; stroke(pk, pc, [q, q + pol(b + 3.0, r * .2), q + pol(b + 3.0, r * .2) + pol(b + 2.5, r * .17)], [.026, .018, .0], chords, 6)
def frost(pk, pc, n, r0, r1, y, w=.10):
    """Blades that lie on the water, each folded along its middle: one half light, the other not."""
    for i in range(n):
        a = i / n * 6.283 + rnd(-.16, .16); r = rnd(r0, r1); e = pol(a, r, y - .02); m = pol(a, r * .34, y + .035); s = pol(a + 1.5708, w * rnd(.7, 1.2)); o = pol(a, 0, y); pk.poly([o, m - s, e], 1, pc); pk.poly([o, e, m + s], 2, pc)
FULL = ((0, 0), (.045, -.030), (.030, -.075), (.0, -.125), (-.34, -.46))
def plate(seed, chords, notch):
    """All the drawings of one plate."""
    global R; R = random.Random(seed); D = []; P = outline(8, 1.48, notch)
    pk = Pack(); pc = pk.piece(); frost(pk, pc, 9, .62, 1.10, -.10); D.append(pk) # 1: a star of frost shoots out over the water
    pk = Pack(); pc = pk.piece(); S = [((i + rnd(-.18, .18)) / 18 * 6.283, rnd(1.02, 1.34) if i % 2 else rnd(.56, .72)) for i in range(18)]; pk.add(slab(sorted(S), [(a, d * .62, s, k) for a, d, s, k in chords], ((0, -.05), (.03, -.075), (.015, -.105), (-.01, -.128), (-.2, -.30))), I, pc, lambda k, n: k); foam(pk, pc, [(a, r * .86) for a, r in sorted(S)], WATER, .06, .02); D.append(pk) # 2: it closes from the middle, all points still
    pk = Pack(); pc = pk.piece(); T = [];
    for i, (a, r) in enumerate(P): a1 = P[(i + 1) % len(P)][0] + (6.283 if i == len(P) - 1 else 0); T += [(a, r * .92), ((a + a1) / 2 - .04, r * .74), ((a + a1) / 2 + .10, r * rnd(.90, 1.06))]
    pk.add(slab(sorted(T), chords, ((0, -.015), (.035, -.045), (.02, -.085), (.0, -.127), (-.3, -.40))), I, pc, lambda k, n: k); foam(pk, pc, sorted(T), WATER, .09, .03); D.append(pk) # 3: a plate with teeth
    full = slab(P, chords, FULL); pk = Pack(); pc = pk.piece(); pk.add(full.copy(), I, pc, lambda k, n: k); flaw(pk, pc, notch, chords, 1.5); foam(pk, pc, P, WATER, .115, .03); D.append(pk) # 4: whole
    for far, tip, sc, dy in ((.045, .03, 1., 0.), (.20, .10, .84, -.05)): # it parts along the flaw, then the parts drift
        pk = Pack(); pc = pk.piece(); d = V((math.cos(notch), 0, -math.sin(notch))); c = pol(notch + math.pi, .30)
        for q in ([(c * 0, d)], [(c * 0, -d), (c, pol(notch - .25, 1))], [(c * 0, -d), (c, -pol(notch - .25, 1))]):
            bm = full.copy(); [cut(bm, co, no, 10) for co, no in q]; m = sum((v.co for v in bm.verts), V()) / max(1, len(bm.verts)); m.y = 0; o = m.normalized(); ax = V((o.z, 0, -o.x)); M = Matrix.Translation(m + o * far + V((0, dy, 0))) @ Matrix.Rotation(tip * rnd(.7, 1.3), 4, ax) @ Matrix.Scale(sc, 4) @ Matrix.Translation(-m); pk.add(bm, M, pc, lambda k, n: k)
        foam(pk, pc, [(a, r * (1 + far * .4)) for a, r in P], WATER, .10, .05); D.append(pk)
    return D
def prism(r, y0, y1, n, lean, turn, tap):
    """A crystal: flat sides of unequal width, a sharp lit edge between some of them, its head cut off aslant."""
    bm = cube((-r * 2, y0, -r * 2), (r * 2, y1 + r, r * 2)); L = [(turn + i / n * 6.283 + rnd(-.18, .18), r * rnd(.90, 1.06)) for i in range(n)]
    for a, q in L: cut(bm, pol(a, q, y0), V((math.sin(a), tap, math.cos(a))), 9)
    for i in range(n):
        (a, q), (b, p) = L[i], L[(i + 1) % n]; b += 6.283 if b < a else 0; m = (a + b) / 2; h = (b - a) / 2; w = (q + p) / 2 / math.cos(h)
        if i % 2 == 0: cut(bm, pol(m, w - .030 * r / .5, y0), V((math.sin(m), tap, math.cos(m))), 3)
    cut(bm, (0, y1, 0), (lean[0], 1, lean[1]), 1)
    for a, q in L[::2]: cut(bm, pol(a, q * .86, y1 - (lean[0] * math.sin(a) + lean[1] * math.cos(a)) * q * .86), V((math.sin(a) + lean[0], 1.0, math.cos(a) + lean[1])), 0)
    bm.normal_update(); return bm
def column():
    """Crystals grown out of the water against one another, those in front let go below the top. 7.1 m, its top level."""
    global R; R = random.Random(31); pk = Pack(); pc = pk.piece(); H = 7.1; K = lambda k, n: k; pk.add(prism(.76, -.4, H, 7, (0, 0), 0, .004), I, pc, K)
    for i in range(7):
        a = i / 7 * 6.283 + rnd(-.15, .15); full = i in (0, 2, 3, 5); y1 = H - rnd(.01, .05) if full else H * (.52 + .11 * i % .33); lean = 0 if full else rnd(.01, .03); M = Matrix.Rotation(a, 4, 'Y') @ Matrix.Translation((0, 0, .72)) @ Matrix.Rotation(lean, 4, 'X'); pk.add(prism(rnd(.34, .48), -.4, y1, 6, (0, 0) if full else (rnd(-.3, .3), rnd(.6, 1.1)), rnd(0, 1), rnd(.002, .02)), M, pc, K)
    for i in range(8): a = i / 8 * 6.283 + rnd(-.2, .2); h = rnd(.5, 1.9) if i % 3 else rnd(1.8, 2.8); pk.add(prism(rnd(.14, .25), -.3, h, 5, (rnd(-.5, .5), rnd(.6, 1.4)), rnd(0, 1), .05), Matrix.Rotation(a, 4, 'Y') @ Matrix.Translation((0, 0, rnd(.98, 1.12))) @ Matrix.Rotation(rnd(.10, .34), 4, 'X'), pc, K)
    return pk
A = plate(12, [(.7, .42, .055, 1), (3.5, .62, .085, 2), (5.2, .98, .15, 1)], 2.2); B = plate(27, [(2.4, .50, .075, 2), (4.6, .38, .05, 1)], .3)
with open(os.path.join(OUT, 'ice.data.ts'), 'w') as f:
    f.write('// Made by tools/blender/fx/ice.py. Do not edit by hand.\n'); f.write('export const FLOES = [' + ',\n'.join('[' + ',\n'.join(d.data(f'floe {i} {j}') for j, d in enumerate(D)) + ']' for i, D in enumerate((A, B))) + '];\n'); f.write('export const COLUMN = ' + column().data('column') + ';\n')
