"""Clay views of any step: python look.py out.png name=npz ..."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import math, mathutils
def stage(res=(560, 860)):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = False; sc.render.resolution_x, sc.render.resolution_y = res; sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .58, .62, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .75
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = 2.6; l.angle = .1; o = bpy.data.objects.new('sun', l); o.rotation_euler = (math.radians(48), 0, math.radians(38)); sc.collection.objects.link(o)
    c = bpy.data.cameras.new('cam'); c.type = 'ORTHO'; co = bpy.data.objects.new('cam', c); sc.collection.objects.link(co); sc.camera = co; return co
def clay(name, rgb):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = .8; return m
def shoot(cam, out, an, z=.9, size=1.95, el=0, x=0, y=0):
    a, e = math.radians(an), math.radians(el); d = mathutils.Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))); t = mathutils.Vector((x, y, z)); cam.location = t + d * 5; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); cam.data.ortho_scale = size; bpy.context.scene.render.filepath = out; bpy.ops.render.render(write_still=True)
