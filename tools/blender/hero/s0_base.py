"""First step. Takes the two stylised bodies out of Blender Studio's Human Base Meshes (CC0) and writes them, plain, to work/base.blend."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
bpy.ops.wm.open_mainfile(filepath=os.environ['HERO_BUNDLE']); keep = [o for o in bpy.data.objects if o.name.startswith(('GEO-body_male_stylized', 'GEO-body_female_stylized'))]; assert len(keep) >= 2, 'the stylised bodies are not in this file'
for o in list(bpy.data.objects):
    if o not in keep: bpy.data.objects.remove(o)
for n, x in (('GEO-body_male_stylized', -1), ('GEO-body_female_stylized', 0)):
    o = bpy.data.objects[n]; o.location = (x, 0, 0)
    for c in [o] + list(o.children): c.modifiers.clear(); c.animation_data_clear()
sc = bpy.context.scene
for o in keep:
    if o.name not in sc.collection.all_objects: sc.collection.objects.link(o)
bpy.context.view_layer.update(); bpy.ops.wm.save_as_mainfile(filepath=work('base.blend'))
