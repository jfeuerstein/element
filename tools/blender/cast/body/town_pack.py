"""Packs the outfits of the crowd (town.py): python3 town_pack.py. Those cut on one figure share a file, src/models/bodies/town_<figure>.ts, and what they have in common (hands, trousers, shoes) is in it once.
Every loose piece and every outfit's own part is a group, `coat@7` its colour; `sets` says which groups an outfit always has (0), which each of its loose pieces adds (5) and what is left out under it (-5, or -45: under either). src/models/dress.ts reads them."""
import glob, os, pickle, sys, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..')); import figure_pack as fp
GRAIN = dict(step=float(os.environ.get('STEP', 4e-4)), shade=float(os.environ.get('SHADE', 2)))                                        # people seen from further off than the named ones: 0.4 mm, two degrees
SHARE = int(os.environ.get('SHARE', 8))                                      # joints' shares in steps of 8/255
WORK = os.environ.get('TOWN_WORK') or os.path.join(HERE, '..', 'work'); OUT = os.environ.get('BODY_OUT') or os.path.join(HERE, '..', '..', '..', '..', 'src', 'models', 'bodies'); NAME = os.environ.get('TOWN_NAME', 'town')      # a region keeps its outfits with itself (../stair)
SHARED = ('hands', 'arms', 'trousers', 'shinwrap', 'boots')
def same(a, b): return a['P'].shape == b['P'].shape and len(a['F']) == len(b['F']) and np.abs(a['P'] - b['P']).max() < 1e-4 and list(a['C']) == list(b['C'])
TUCK = dict(o_tunic=(-.13, -.19), o_robe=(-.13, -.19), o_skirt=(-.27, -.34), o_smock=(-.27, -.34), o_apron=(-.045, -.09), o_child=(-.10, -.15), s_rope=(-.08, -.13), s_vat=(-.04, -.08))      # heights over the hips; outfits that share their trousers share a row
def tuck(o, by=.014, hip=.016):
    """Trousers are cut on their own, as full under a skirt as below it. Where a skirt always covers them they are drawn in, or a hip or a raised thigh comes through it."""
    q = o['parts']['trousers'] = dict(o['parts']['trousers']); P, N = q['P'], np.asarray(q['N'], float); a, b = TUCK.get(o['id'], (-.27, -.34)); h = P[:, 1] - o['dim']['cut'][0]; k = np.clip((h - b) / (a - b), 0, 1); out = np.clip((N[:, 0] * np.sign(P[:, 0]) * np.clip(np.abs(P[:, 0]) / .08, 0, 1) + np.abs(N[:, 2])) * 1.3, 0, 1); q['P'] = P - N * ((by + hip * np.clip((h + .16) / .08, 0, 1) * np.clip((np.abs(P[:, 0]) - .07) / .05, 0, 1)) * k * k * (3 - 2 * k) * out)[:, None]
def main():
    all_ = [pickle.load(open(f, 'rb')) for f in sorted(glob.glob(os.path.join(WORK, 'town_*.pkl')))]; total = 0; [tuck(o) for o in all_]
    for fig in sorted({o['figure'] for o in all_}):
        group = {}; stock = {}; parts = []; sets = {}; dims = {}; back = {}
        for o in (o for o in all_ if o['figure'] == fig):
            mine = sets[o['id']] = {}; dims[o['id']] = o['dim']
            for name, d in o['parts'].items():
                d = dict(d); bare = [c.split('@')[0] for c in d['C']]; loose = [c.split('@')[1] if '@' in c else '0' for c in d['C']]
                if name in SHARED:
                    k = next((k for k, q in stock.items() if k[0] == name and same(q, dict(d, C=bare))), None)
                    if k: [mine.setdefault(x, []).append(g) for x in sorted(set(loose)) for g in [group[k]] if g not in mine.setdefault(x, [])]; continue
                    k = (name, o['id']); stock[k] = dict(d, C=bare); g = group[k] = len(group) + 1; mine.setdefault(loose[0], []).append(g); d['C'] = [f'{b}@{g}' for b in bare]
                else:
                    for x in set(loose):
                        k = (o['id'], x); g = group.setdefault(k, len(group) + 1); g in mine.setdefault(x, []) or mine[x].append(g)
                    d['C'] = [f"{b}@{group[(o['id'], x)]}" for b, x in zip(bare, loose)]
                parts.append(d)
            twice = sorted({c.split('~')[1] for n in o['parts'] for c in o['parts'][n]['C'] if '~' in c})
            for d in parts:                              # `coat~coat:50~@7` is drawn from both sides: a name of its own for the same colour (`+0` changes nothing), and which colour its back has
                if d.get('seen'): continue
                d['seen'] = 1
                for i, c in enumerate(d['C']):
                    if '~' in c: a, b, g = c.split('~'); n = a + '+0' * (1 + twice.index(b)) + g; back[n] = b + g; d['C'][i] = n
        pal = sorted({c for d in parts for c in d['C']} | set(back.values())); at = {c: i for i, c in enumerate(pal)}; assert len(pal) < 256, len(pal)
        for d in parts: d['C'] = [at[c] for c in d['C']]
        A = fp.split(parts); J, W = fp.joints(A['W']); W = np.round(W / SHARE).astype(int) * SHARE; W[np.arange(len(W)), W.argmax(1)] += 255 - W.sum(1); J = np.where(W > 0, J, 255); s = np.argsort(J, 1, kind='stable'); A['J'], A['W'] = np.take_along_axis(J, s, 1), np.take_along_axis(W, s, 1); A['L'] = np.round(A['L'] * 12.5) / 12.5
        head, z, _ = fp.pack(**A, **GRAIN); assert head['n'] < 160000 and head['t'] < 200000, (head['n'], head['t'])
        b = fp.write(os.path.join(OUT, f'{NAME}_{fig}.ts'), 'BODY', "// Made by tools/blender/cast/body/town.sh (see the README there). Do not edit by hand.\n// Hands start from the CC0 stylised sculpts of Blender Studio's Human Base Meshes, by Julien Kaspar.", head, z, pal=pal, back={at[a]: at[b] for a, b in sorted(back.items())}, dim=dims, sets=sets); total += b
        print(fig, 'points', head['v'], 'triangles', head['t'], 'groups', len(group), 'packed', b // 1024, 'KB', {k: {x: len(g) for x, g in s.items()} for k, s in sets.items()})
    print('together', total // 1024, 'KB')
main()
