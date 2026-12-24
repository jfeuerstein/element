"""Shared by the steps that make the cast's heads. Everything here is in HEAD SPACE: origin at the head joint, not yet scaled, x to the person's
left, y up, z ahead, the axes and units of src/models/head.ts. `Person` knows one member of the cast as the game builds them in code (dump.mjs)."""
import os, sys, json, base64
HERE_C = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE_C, '..', 'hero')); os.environ.setdefault('HERO_WORK', os.path.join(HERE_C, '..', 'hero', 'work'))
import cloth
from cloth import *
WORK_C = os.path.join(HERE_C, 'work')
clamp = lambda x, a=0., b=1.: np.clip(x, a, b)
Gs = lambda x, m, s: np.exp(-((x - m) / s) ** 2)
lerp = lambda a, b, t: a + (b - a) * t
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
class Person:
    def __init__(s, id):
        s.id = id; s.dir = os.path.join(WORK_C, id); s.old = o = json.load(open(os.path.join(s.dir, 'old.json'))); s.look = o['look']; s.F = f = o['face']; s.q = f['q']
        s.kid, s.oldy, s.f, s.st, s.ey, s.ny, s.my, s.cy, s.ex = (f[k] for k in ('kid', 'old', 'f', 'st', 'ey', 'ny', 'my', 'cy', 'ex')); s.low = lambda y: s.ey - (.0925 - y) * f['len']
        s.B = [np.array(b['m']).reshape(4, 4).T for b in o['bones']]; s.M = s.B[J['head']]; s.scale = np.linalg.norm(s.M[:3, 0]); s.rows = np.array(o['rows'])
        T = dict(Float32Array=np.float32, Uint16Array=np.uint16, Uint32Array=np.uint32); s.at = {k: np.frombuffer(base64.b64decode(v['data']), dtype=T[v['type']]).reshape(-1, v['size']) for k, v in o['attrs'].items()}; s.ix = np.frombuffer(base64.b64decode(o['index']['data']), dtype=T[o['index']['type']]).reshape(-1, 3); s.op = s.to(s.at['position'])
    def fig(s, h): return g2b(np.asarray(h) @ s.M[:3, :3].T + s.M[:3, 3])               # head space to the figure, in Blender's axes, as the hero's parts have it
    def to(s, g): return (np.asarray(g, float) - s.M[:3, 3]) @ np.linalg.inv(s.M[:3, :3]).T   # the game's figure space to head space
    def row(s, y):
        """Half width, face line, back line at a height: the skull the face is drawn for, with its back drawn in as `shallow` does."""
        r = s.rows; w, zf, zb = (np.interp(y, r[:, 0], r[:, k]) for k in (1, 2, 3)); k = clamp((y - .035) / .05); zb = np.where(zb < -.03, -.03 + (zb + .03) * (1 - .15 * k * k * (3 - 2 * k)), zb); return w, zf, zb
    # the neck of the coded figure: its half width, how it widens downwards, and where its axis runs
    def nw(s): return s.q['nk'] + .0412 - s.f * .0078 - s.kid * .0098 + s.st * .022
    def nf(s, y): return 1 + .04 * clamp((y - .01) / .05) + (.2 - .1 * s.f - .1 * s.kid) * clamp((0. - y) / .085) ** 1.9
    def nz(s, y): return lerp(-.031 + s.kid * .015, -.0075, clamp((y + .04) / .1))
def arg_ids(): return [a for a in sys.argv[sys.argv.index('--') + 1:] if not a.startswith('-')]
def keep(p, name, H, F, **k):
    """A part of a head. H points in head space, F faces; the rest as in the hero's parts (see s9_export.py), directions in head space too."""
    np.savez(os.path.join(p.dir, name + '.npz'), H=H, P=p.fig(H), F=F, **k)
