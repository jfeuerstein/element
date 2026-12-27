"""Rock: the Needle's Eye, and the wedges that near cliffs are faced with (src/render/crags.ts lays those against the real ground).
It is all cut, never built up: a few big slabs that lean the way the cliffs lean, each a block of stone with flat sides, welded into one; then what the wind and the frost have taken is cut away."""
import math
import numpy as np
from kit import *
TURF = [0x8d9f52, 0x80934a]; CLIFF = [0xc4a686, 0xb4977d, 0xcdaf8d, 0xba9c81, 0xc0a181]                      # the ground's own rock (ink.ts)
def plane(x, y, z, yaw=0, up=0, n=None): return ((x, y, z), n or (math.sin(yaw) * math.cos(up), math.sin(up), math.cos(yaw) * math.cos(up)))      # a cut through (x, y, z) that looks along yaw (0 is the front) and up
CUTS = []                                                                    # the cuts of every block hewn for the part in hand, a, b, c, d (inside is where a*x + b*y + c*z < d): pack.py writes them down for the rocks one can run into (SOLID there)
def hewn(P, size=60):
    """What is left of a great block when everything outside the planes P (point, outward normal) is cut off."""
    def cut(co, no): l = math.sqrt(sum(q * q for q in no)); return [q / l for q in no] + [sum(q * w for q, w in zip(no, co)) / l]
    CUTS.append([cut(co, no) for co, no in P]); b = bmesh.new(); bmesh.ops.create_cube(b, size=size * 2)
    for co, no in P:
        g = bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=co, plane_no=no, clear_outer=True); e = [q for q in g['geom_cut'] if isinstance(q, bmesh.types.BMEdge)]
        if e: bmesh.ops.contextual_create(b, geom=e)
    bmesh.ops.triangulate(b, faces=b.faces[:]); bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); return b
def ob(b, name='q'): me = bpy.data.meshes.new(name); b.to_mesh(me); b.free(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def weld(A, cut=()):
    """All the blocks A as one stone, less the blocks in cut."""
    for q in A + list(cut): assert q.calc_volume() > .1 and all(e.is_manifold for e in q.edges), (A + list(cut)).index(q)
    o = ob(A[0])
    for q, how in [(a, 'UNION') for a in A[1:]] + [(c, 'DIFFERENCE') for c in cut]:
        t = ob(q); m = o.modifiers.new('b', 'BOOLEAN'); m.operation, m.solver, m.object = how, 'MANIFOLD', t; dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me; bpy.data.objects.remove(t)
    b = bmesh.new(); b.from_mesh(o.data); bpy.data.objects.remove(o); bmesh.ops.remove_doubles(b, verts=b.verts[:], dist=.02); bmesh.ops.dissolve_limit(b, angle_limit=.02, verts=b.verts[:], edges=b.edges[:]); bmesh.ops.triangulate(b, faces=b.faces[:]); return b
def finer(b, most):                                                         # long edges are halved, so shade has corners to lie on
    for _ in range(4):
        e = [q for q in b.edges if q.calc_length() > most]
        if not e: break
        bmesh.ops.subdivide_edges(b, edges=e, cuts=1); bmesh.ops.triangulate(b, faces=[f for f in b.faces if len(f.verts) > 3])
    return b
def prism(P, z0, z1, k=1, dx=0):                                             # an outline (x, y), against the clock seen from the front, from z0 to z1; at the back it is k as wide and dx further along
    b = bmesh.new(); c = sum(x for x, y in P) / len(P); A = [b.verts.new((x, y, z1)) for x, y in P]; B = [b.verts.new((c + (x - c) * k + dx, y, z0)) for x, y in P]; n = len(P); b.faces.new(A); b.faces.new(B[::-1])
    for i in range(n): b.faces.new([A[i], B[i], B[(i + 1) % n], A[(i + 1) % n]])
    bmesh.ops.triangulate(b, faces=b.faces[:]); bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); return b
def tone(f, g, turf=None):                                                  # each flat side is one tone of the rock, and what is nearly level has grown over
    n, c = f.normal, f.calc_center_median(); h = int(abs(math.sin(round(n.x * 9) * 12.9 + round(n.z * 9) * 78.2 + round(n.y * 5) * 3.1) * 4375.5) % 5)
    return TURF[h % 2] if n.y > .80 and (turf is None or turf(c)) else dim(CLIFF[h], .90 if n.y > .55 else 1)
LEAN = .20                                                                  # how far the breaks in the cliffs lean from upright
@part('needle', seed=101, reach=2.6, gutter=1, ao=.62)                         # a fin of the cliff that has been worn through: one stone, thick on the left, thin on the right, and its breaks run the way they run in the wall beside it
def _(p):
    S = lambda x, back=0, l=LEAN: plane(x, 7, 0, n=(-1 if back else 1, l * (-1 if back else 1), 0))           # the side of a slab at x (where y = 7): it leans to the left as it goes up
    #        from    to    front (z at y 2, yaw, how far it leans back)   back                     top: height at the middle, which way it falls
    T = [(-12.2, -9.2, (2.2, -.40, .15), (-2.0, .30, .10), (12.6, -.75, .75)), (-9.6, -5.7, (2.6, .10, .11), (-2.6, -.16, .13), (15.6, .34, .9)), (-6.2, -1.0, (1.7, -.14, .06), (-2.0, .14, .08), (14.4, .03, 1.5)), (-1.5, 2.7, (2.3, .14, .07), (-1.7, -.16, .05), (16.4, -.62, .8)),
         (2.2, 5.2, (1.8, -.20, .03), (-2.2, .10, .05), (19.6, .62, .8)), (4.7, 6.9, (2.4, .10, .10), (-1.6, .24, .07), (13.8, .45, .9)), (6.4, 8.7, (2.0, .42, .10), (-2.3, -.30, .12), (10.6, .8, .7))]; A = []; L = [.13, .22, .17, .24, .18, .21, .15, .06]
    for i, (a, b, f, q, (h, sl, up)) in enumerate(T):
        m = (a + b) / 2; mx = m - LEAN * (h - 7); A.append(hewn([S(a, 1, L[i]), S(b, 0, L[i + 1]), plane(m, 2, f[0], f[1], f[2]), plane(m, 2, q[0], math.pi - q[1], q[2]), plane(mx, h, 0, n=(sl, up, [.16, -.13][i % 2])), plane(0, -5, 0, n=(0, -1, 0))]
            + ([plane(m + .8, h - 1.2, f[0] * .5, .5, .5)] if i in (1, 4) else [plane(m - .6, h - 1, q[0] * .5, math.pi + .4, .6)] if i in (3, 5) else [])))
    A.append(hewn([S(-12.6, 1, -.1), S(-8.2), plane(-10, 0, 2.9, -.25, .40), plane(-10, 0, -2.9, math.pi - .1, .36), plane(-11, 5.0, 0, n=(-.75, .6, .15)), plane(0, -5, 0, n=(0, -1, 0))]))     # a skirt of broken rock leans on the thick leg
    eye = [(-4.4, -7), (4.9, -7), (4.9, 1.2), (4.45, 5.0), (3.3, 8.9), (1.0, 11.8), (-1.2, 12.3), (-2.6, 10.4), (-3.2, 6.8), (-4.1, 3.0)]
    K = [prism([(x - 1.9, y) for x, y in eye], -6, 6, .96, 3.8)]                 # it was worn through aslant, so the road sees sky through it on the way up as well
    K += [hewn([S(-8.7, 1, .3), S(-6.0, 0, .12), plane(-7.4, 6, 1.75, n=(.12, .10, -1)), plane(-7.4, 9.6, 2, n=(-.5, 1, .35)), plane(-7.4, 3.2, 2, n=(-.35, -.8, .55)), plane(0, 0, 9, n=(0, 0, 1))]),                 # a slab has come off the thick leg, and one off the back of it
          hewn([S(-5.2, 1, .25), S(-1.9, 0, .1), plane(-3.8, 6, -1.7, n=(.1, .08, 1)), plane(-3.6, 11, -2, n=(.6, 1, -.3)), plane(-3.6, 4.4, -2, n=(.4, -.8, -.5)), plane(0, 0, -9, n=(0, 0, -1))])]
    b = finer(weld(A, K), 5.5); g = p.r; dip = lambda c: False; p.bm(b, lambda f: tone(f, g, dip), 14)
    p.bm(hewn([plane(-6.3, 14.05, 0, n=(-.8, 1.5, .2)), plane(-1.1, 14.05, 0, n=(.7, 1.7, -.1)), plane(-4, 14.55, 0, n=(.10, 1.5, .16)), plane(-5, 13.6, 0, n=(-.05, -1, -.05)), plane(-5, 14.05, 1.35, -.10, .85), plane(-3, 14.2, 1.2, .5, .8), plane(-5, 14.05, -1.6, math.pi - .2, .9)], 30), lambda f: TURF[0] if f.normal.y > .5 else dim(TURF[1], .8), 14)      # turf in the one dip: a low cushion that thins out towards the rock on every side
    # what has come down lies about its feet: wedges, half sunk
    for x, z, w, h, yaw, sl in ((-11.8, 2.9, 2.6, 1.0, .5, .5), (-5.6, 3.7, 1.8, .7, -.6, -.4), (9.6, 1.8, 2.2, .9, .9, -.5), (8.0, -3.0, 1.6, .7, 2.2, .4), (-9.6, -3.9, 2.4, .9, 3.3, .6)): wedge(p, x, z, w, h, yaw, sl)
def wedge(p, x, z, w, h, yaw, sl, d=.7, sunk=.9):                                      # one block of the cliff on the ground: three broad sides and a sloping top, its foot in the earth
    p.push(x, 0, z, 0, yaw); b = hewn([plane(-w / 2, 0, 0, n=(-1, .25, .15)), plane(w / 2, 0, 0, n=(1, .12, -.2)), plane(0, 0, w * d / 2, .12, .30), plane(0, 0, -w * d / 2, math.pi - .2, .2), plane(0, h, 0, n=(sl, 1, .28)), plane(w * .2, h * .8, w * d * .3, .5, .75), plane(0, -sunk, 0, n=(0, -1, 0))], 12); s, c = math.sin(yaw), math.cos(yaw); CUTS[-1] = [[q := a * c + e * s, y, w := e * c - a * s, d + q * x + w * z] for a, y, e, d in CUTS[-1]]; g = p.r; p.bm(b, lambda f: tone(f, g, lambda c: False), 14); p.pop()
# ------------------------------------------------------------------ the foot of a cliff: a few big wedges of it that have slipped and stand half in the ground and half in the hill, all leaning one way. The hill comes out at z = 0 where y = 0 and goes back by COT for every step up (the game stretches z to fit its own slope)
COT = .62
def slipped(p, W):
    """W: for each wedge from, to (at y = 1.5), how high, which way its top falls, how proud it stands and how it is turned: one edge comes out of the hill, the other goes into it."""
    A = []
    for i, (a, b, h, sl, out, yaw) in enumerate(W):
        m = (a + b) / 2; y = h * .45; l = LEAN + [.05, -.04, .08][i % 3]; z = -COT * y + out
        A.append(hewn([plane(a, 1.5, 0, n=(-1, -l, .10)), plane(b, 1.5, 0, n=(1, l * .7, .06)), plane(m, y, z, yaw, .40 + .05 * (i % 2)), plane(m + (.30 if yaw > 0 else -.30) * (b - a), y * .8, z, yaw + (.55 if yaw > 0 else -.55), .30), plane(m, h, -COT * h, n=(sl, 1, .22 - .3 * (i % 2))), plane(m - .2 * sl, h * .82, -COT * h * .82 + out * .75, yaw * .5, .95), plane(0, 0, -COT * h - 2.2, n=(0, 0, -1)), plane(0, -1.3, 0, n=(0, -1, 0))], 12))
    g = p.r; p.bm(finer(weld(A), 3.2), lambda f: tone(f, g, lambda c: f.normal.y > .93), 14)
@part('cliffA', seed=151, ground=True, reach=1.2, gutter=1, ao=.6)
def _(p): slipped(p, [(-3.3, -1.0, 2.3, -.45, .70, -.35), (-1.3, 1.5, 4.0, .50, .95, .22), (1.2, 3.3, 2.4, .60, .55, .40)])
@part('cliffB', seed=152, ground=True, reach=1.2, gutter=1, ao=.6)
def _(p): slipped(p, [(-2.2, .7, 3.1, -.55, .85, -.28), (.4, 2.4, 1.9, .30, .65, .36)])
@part('cliffC', seed=153, ground=True, reach=1.2, gutter=1, ao=.6)
def _(p): slipped(p, [(-1.4, 1.5, 2.2, .55, .80, .26)])
@part('scree', seed=154, ground=False, reach=.4, gutter=1)                   # what has fallen: none of it higher than a shin, so nobody trips on what is only drawn
def _(p):
    for i in range(6): a = i * 2.4; q = .15 + .34 * i ** .6; s = [.62, .40, .50, .28, .34, .24][i]; wedge(p, math.cos(a) * q * 1.4, math.sin(a) * q, s, s * .42, a * 1.7, [.5, -.4, .3][i % 3], .75, .10)
