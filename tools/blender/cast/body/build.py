"""Builds one person: blender -b --python build.py -- pao. Joints and look come from rigs/<id>.json (measure.mjs), clothes from people.py."""
import os, sys, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import figure, hang, people, pack, wear
sp = people.CAST[ID]; t0 = time.time(); wear.start(figure.make(sp)); print('body', round(time.time() - t0, 1)); sp['wear'](); wear.marks(); print('clothes', round(time.time() - t0, 1)); pack.pack(sp); print('done', round(time.time() - t0, 1))
