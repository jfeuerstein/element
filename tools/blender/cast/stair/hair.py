"""Runs the hair step of the cast with the designs of the great city (designs.py here) added to it."""
import importlib.util, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..')); sys.path.append(HERE)
import hair, designs
sp = importlib.util.spec_from_file_location('stair_designs', os.path.join(HERE, 'designs.py')); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
from kit import Person, arg_ids
for i in arg_ids(): h = hair.Do(Person(i)); designs.DO[i](h); print('hair', [len(q['P']) for q in h.parts]); h.finish()
