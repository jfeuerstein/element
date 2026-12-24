"""blender -b --factory-startup --python-exit-code 1 --python build.py -- geckogoat foxhen ...   builds these animals and packs all that are in work/"""
import importlib, os, sys, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
for n in sys.argv[sys.argv.index('--') + 1:]: t = time.time(); importlib.import_module('b_' + n).make(); print(f'  {n} took {time.time() - t:.1f} s')
import pack
