"""Builds the clothes of one person of the great city with everything the cast's bodies are made with (../body), from the rows in people.py here, or one of its outfits (outfits.py).
What a person carries is made in the same run, in parts called `piece.<name>...`, and packed by itself as <id>.<name>.ts: the figure is dressed without it, and can be put together without it."""
import importlib.util, os, sys
if 's_' == sys.argv[sys.argv.index('--') + 1][:2]: os.environ.pop('HEAD_OUT', None)      # an outfit is cut round the neck of one of the crowd's heads
MINE = os.path.dirname(os.path.abspath(__file__)); BODY = os.path.join(MINE, '..', 'body'); sys.path.insert(0, BODY); sys.path.append(MINE)      # city.py is here; people.py there comes first
from kit import *
import people, pack
sp = importlib.util.spec_from_file_location('stair_people', os.path.join(MINE, 'outfits.py' if ID[:2] == 's_' else 'people.py')); mine = importlib.util.module_from_spec(sp); sp.loader.exec_module(mine); people.CAST.update(mine.CAST)
whole = pack.pack
def split(sp):
    """The figure first, which must be dressed; then each thing carried, which is no figure at all."""
    names = sorted({n.split('.')[1] for n in PARTS if n.startswith('piece.')}); carried = {n: {k: PARTS.pop(k) for k in list(PARTS) if k.startswith(f'piece.{n}.')} for n in names}; whole(sp)
    for n, parts in carried.items():
        assert not any((np.asarray(p.get('K', 0)) == 1).any() for p in parts.values()), 'a thing carried has no skin'
        PARTS.clear(); PARTS.update(parts); pack.ID = f'{ID}.{n}'; pack.covered = lambda sp: None; print('piece', n); whole({})
pack.pack = split; f = os.path.join(BODY, 'build.py'); exec(compile(open(f).read(), f, 'exec'), {'__file__': f, '__name__': '__main__'})
