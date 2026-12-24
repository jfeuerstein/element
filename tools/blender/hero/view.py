"""Clay views of finished parts, to judge a step without the game. Always shown dressed.
usage: blender -b --python view.py -- out_name height size part part ...   (AN=0,35,90 for the angles, RES=460x700, EL=10)"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import *
import cloth
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
a = sys.argv[sys.argv.index('--') + 1:]; out, z, size, names = a[0], float(a[1]), float(a[2]), a[3:]; M = {}
hexc = dict(skin=0xc68b61, hair=0x4a2c20, hair2=0x2f1a14, coat=0x2f7a68, lining=0x1c4a42, trim=0xe8bf62, under=0xe9dcbc, sash=0x9a2f52, pants=0x6b4d66, wrap=0xe6d8b6, boot=0x7a4632, sole=0x40281e, scarf=0xe08a4a, stripe=0xf4d8b0, tube=0x7a4a2c, brass=0xc9a25e, strap=0x5a3422, line=0x2a1c1e)
for k, i in cloth.PAL.items(): h = hexc[k]; M[i] = clay(k, tuple((((h >> s) & 255) / 255) ** 2.2 for s in (16, 8, 0)))
for name in names:
    d = np.load(work(name + '.npz')); F = tris4(d['F']); C = d['C'] if 'C' in d else np.zeros(len(F), int); o = new_mesh(name, d['P'], F); u = list(np.unique(C)); [o.data.materials.append(M[int(c)]) for c in u]; o.data.polygons.foreach_set('material_index', np.array([u.index(c) for c in C]))
    if 'N' in d: o.data.normals_split_custom_set_from_vertices([tuple(x) for x in d['N']])
cam = stage(tuple(int(x) for x in os.environ.get('RES', '420x600').split('x')))
for i, x in enumerate(float(x) for x in os.environ.get('AN', '0,35,90,180').split(',')): shoot(cam, work(f'{out}_{i}.png'), x, z, size, float(os.environ.get('EL', '0')))
