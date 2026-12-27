// The places of the Stair Country as the engine takes them (docs/ENGINE.md, section 5): `build` runs in the worker and gives kits and numbers, `live` in the page, once the kits stand, and brings whatever moves, glows or is drawn from lists.
// `city`: the houses and the water of all twelve basins, and what grows on them; it is there as soon as anybody can see the city. `b3`, `b4`: basins one walks about in. `far…`: a basin as it looks from the others; it steps aside while the real one stands.
import type { Here, Life, Place } from '../../../world/contract';
import { PEOPLE } from '../people';
import { calm, isShut, soaked, stoodMat, wallTop } from '../parts';
import { Faint, build, type Leaf, running, settle, third, trees, using, type Get, type Notes, type Peg, type Running } from './breadwater';
import { far, flight, gone, TONE, lids } from './city';
import type { Plant } from './dress';
import { first, second, Wetfoot } from './first';
import { Shut, shut, TWO } from './night';
import { sign } from '../rooms/fronts';
import { load, SECOND, THIRD, treads, Wardrobe } from './climb';
import { type Folk, people } from './folkshow';
import { low, Veil } from './veil';
import { Blue, Dog } from './small';
import { FIFTH, SIXTH } from './trades';
import { gullet, tail } from './gullet';
import { Blueing, fifth, floats } from './fifth';
import { HOLE, Rinse } from './rinse';
import { Haggle, seventh } from './seventh';
import { Hourwater, sixth } from './sixth';
import { aboard, facing } from './nine';
import { eighth, Softwater } from './eighth';
import { Gardens, greenlid } from './greenlid';
import { Meadow, twelfth } from './twelfth';
import { TW } from './twelve';
import { Hay, turf } from './hay';
import { ninth, Paperwater } from './ninth';
import * as THREE from 'three';
import { DAY, inkMat, U } from '../../../render/ink';
import { Smallfry, tenth } from './tenth';
import { EIGHTH, NINTH, SEVENTH, TENTH, ELEVENTH } from './upriver';
import { BELL, basin, F4, type Frame, FRAMES } from './plan';
import { Plants } from './plants';
import { type Distant, distant, fronts, homes, laid, many, streets, type Street } from './town';
import { bob, FIRST } from './waiting';
import { chamberOf, FOOT, HATCHED, levelOf, sheets, weirs } from './wet';
import { Locks } from './water';

/** The water of the whole city, one for all its places. `city` steps it; whoever stands in a basin, turns a peg or tells a story asks here. */
export const water = new Locks();
export interface FourthLife extends Life { run: Running; notes: Notes; /** the square peg somebody can reach from here */ peg(x: number, y: number, z: number): Peg | null; /** one turn of the windle on it: up lets water in. False: it does not move */ turn(q: Pick<Peg, 'kind' | 'n'>, up: boolean): boolean; folk: Folk }
/** Sets a mark and writes it down for the save; the bell of a gauge post puts the basin back to Standing. */
export function turn(here: Here, { kind, n }: Pick<Peg, 'kind' | 'n'>, up: boolean) { const did = kind === 'bell' ? (water.bell(n), true) : kind === 'lock' ? water.lift(n, up) : water.peg(n, up); if (did && kind !== 'lock') here.keep('water', water.kept); return did; }
const MID = { x: 0, z: -1280 }, /** from where on the city can be seen at all */ SIGHT = 1300;

/** Whether one looks down on the Fourth from the upper city. From the Bench it and the Third are the picture, and are there from six hundred metres off; from up here they lie behind and below everything else, a million triangles for two rows of roofs, so the plain model does as it does for every other basin. */
const ABOVE = { now: false };
type City = { streets: Street[]; wares: Street[]; far: Distant; plants: Plant[]; smoke: { x: number; y: number; z: number }[] };
const city: Place = {
  id: 'city', at: [636, -1918], r: 640, near: SIGHT, later: true,
  *build(): Generator<void, City> {
    const plants: Plant[] = []; gone(plants); yield; const S = yield* streets(MID, n => TONE[n].wash); return { streets: S, wares: yield* fronts(MID), far: distant(S), plants, smoke: homes().flatMap(({ h, n }, i) => (isShut(h.id) || (i * 7 + 3) % (n === 4 ? 9 : 15) ? [] : [{ x: h.x + Math.sin(h.ry) * -1.4, y: h.y + wallTop(h.id) + 3.4, z: h.z + Math.cos(h.ry) * -1.4 }])) };
  },
  *live(here): Generator<void, Life> {
    const D = here.data as City, N = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; water.put(here.kept('water')); here.level(levelOf(0), FOOT); const tell = () => { for (const n of N) here.level(levelOf(n), water.level(n)); here.level(HATCHED, HOLE.dry ? -99 : water.level(5)); for (const c of water.chambers) if (c.n < 12) here.level(chamberOf(c.n), c.y); }; tell(); for (const p of sheets()) here.pool(p); for (const w of weirs()) here.weir(w); for (const s of D.smoke) here.smoke(s.x, s.y, s.z); yield;
    for (const q of [...many(D.streets, D.far), ...laid(D.wares)]) { here.many(q); yield; } const P = yield* Plants.make(D.plants, here.mid); here.show(P.group); yield;
    return { step(dt) { water.step(dt); tell(); }, look(eye, sun) { ABOVE.now = F4.into(eye.x, eye.z)[1] < -180; P.look(eye, sun); } };
  },
};

/** The basins as they look from afar. */
const afar = (id: string, basins: number[], instead?: string): Place => ({
  id, at: FRAMES[basins[0] - 1].out(0, 0), r: 170, near: SIGHT, later: true, instead,
  *build(kit): Generator<void, Plant[]> { const plants: Plant[] = []; for (const n of basins) { far(kit('city.' + n), n, plants); yield; } trees(kit('trees'), plants); return plants; },
  *live(here): Generator<void, Life | void> { for (const n of basins) calm(here.kit('city.' + n).mesh); const all = here.data as Plant[]; if (!all.length) return; const P = yield* Plants.make(all, here.mid); here.show(P.group); return { look(eye, sun) { P.look(eye, sun); } }; },
});

/** The green lids on the Eleventh, seen from elsewhere. */
const lidsAfar: Place = { id: 'far11l', at: FRAMES[10].out(0, 0), r: 170, near: SIGHT, later: true, instead: 'b11', *build(kit): Generator<void, null> { lids(kit('city.11l')); return null; }, *live(): Generator<void, void> {} };

/** From below the river comes down in falls, one over the other, and over the topmost there is a gap that does not glitter: the wall at the back of the dry harbour, bleached. Near by it is as green as stone is that has stood under water, so the pale goes with the distance. */
const gapAfar: Place = { id: 'far12gap', at: FRAMES[11].out(0, 0), r: 170, near: SIGHT, later: true, instead: 'b12', *build(): Generator<void, null> { return null; },
  *live(here): Generator<void, Life> { const f = FRAMES[11], g = new THREE.PlaneGeometry(286, 12.4), far = { value: 0 }, m = new THREE.Mesh(g, inkMat({ paint: 0.1, key: 'dry wall', uniforms: { uFar: far }, pre: 'uniform float uFar;', colorFrag: 'diffuseColor.rgb = mix( vec3( .25, .31, .20 ), vec3( .97, .93, .82 ), uFar );' })), [x, z] = f.out(0, -f.b.len / 2 + 0.9); (m.material as THREE.Material).userData.region = true; m.position.set(x, 171.3, z); m.rotation.y = f.ry; m.name = 'the dry weir from afar'; here.show(m); return { look(eye) { const d = Math.hypot(eye.x - x, eye.z - z); far.value = Math.min(1, Math.max(0, (d - 420) / 380)); m.visible = d > 420; } }; } };

/** What every basin one walks about in has in common: its own walls keep their broad stains, its plants, smoke, fires and lamps come out of the notes. */
function* dressed(here: Here, kits: string[], N: Notes): Generator<void, Plants | null> { for (const k of kits) { calm(here.kit(k).mesh); yield; } for (const s of N.smoke) here.smoke(s.x, s.y, s.z, s.big); for (const f of N.fires) here.fire(f.x, f.y, f.z, f.s); for (const l of N.lamps) here.lamp(...l); for (const d of N.doors) here.door(d); if (!N.plants.length) return null; const P = yield* Plants.make(N.plants, here.mid); here.show(P.group); yield; return P; }
const names = (g: Get, to: string[]): Get => id => { if (!to.includes(id)) to.push(id); return g(id); };
type Built = { kits: string[]; notes: Notes };

/** Whoever stands where a gate goes stops it, one that opens waits for whoever is walking along its top, and a chamber stays up while somebody is in it. `box`: the chamber of basin `n` if it is ours: its middle and half its length. */
const guard = (here: Here, f: Frame, leaves: Leaf[], box: (n: number) => [x: number, z: number, hd: number] | null) => ({
  busy: (n: number, what: string) => what !== 'basin' && leaves.some(l => l.n === n && (what[1] === 'n' ? l.gate === what.slice(3) && here.on(l.m) : l.gate === what && here.within(l.m.x + 4.7 * Math.cos(l.m.ry), l.m.z - 4.7 * Math.sin(l.m.ry), l.m.ry, 4.95, 0.95, l.m.y - 0.3, l.m.y + 12).length > 0)),
  inside: (n: number) => { const b = box(n); if (!b) return false; const [x, z] = f.out(b[0], b[1]); return here.within(x, z, f.ry, 9.6, b[2], (n > 1 ? basin(n - 1).level : FOOT) - 4, basin(n).level + 6).length > 0; },
});
const near = (N: Notes) => (x: number, y: number, z: number) => N.pegs.find(q => Math.hypot(q.at[0] - x, q.at[1] - z) < 2.4 && Math.abs(q.at[3]! - y) < 1.5) ?? null;
export interface FirstLife extends Life { notes: Notes; /** the three who wait, and the lift */ run: Wetfoot; folk: Folk; peg(x: number, y: number, z: number): Peg | null; turn(q: Pick<Peg, 'kind' | 'n'>, up: boolean): boolean }
const b1: Place = {
  id: 'b1', at: FRAMES[0].out(0, 0), r: 150, near: 60,
  *build(kit): Generator<void, Built> { const kits: string[] = []; return { notes: yield* first(names(kit, kits)), kits }; },
  *live(here): Generator<void, FirstLife> {
    const D = here.data as Built, P = yield* dressed(here, D.kits, D.notes), R = new Wetfoot(here), own = guard(here, FRAMES[0], R.leaves, n => (n === 1 ? [-19.05, 60.5, 13.6] : null)), watch = { busy: (n: number, what: string) => own.busy(n, what) || (n === 1 && (what === 'low' || what === 'high') && R.at(what)), inside: (n: number) => own.inside(n) || (n === 1 && R.held) }, at = (x: number, z: number) => Math.max(here.t.waters.at(x, z), tail(x, z)); water.watch.add(watch); R.step(water, 0, at); yield; const C = yield* people(here, FIRST, () => bob(water.level(1), R.t), () => R.t);
    return { notes: D.notes, run: R, folk: C.folk, peg: near(D.notes), turn: (q, up) => turn(here, q, up), step(dt, me) { R.step(water, dt, at); C.step(dt, me); }, look(eye, sun) { P?.look(eye, sun); C.look(eye, sun); R.look(eye); }, close() { water.watch.delete(watch); } };
  },
};
const b2: Place = {
  id: 'b2', at: FRAMES[1].out(0, 0), r: 80, near: 47, /* from the foot of the stair out of the First: what stands on its wall must not come while one looks */
  *build(kit): Generator<void, Built> { const kits: string[] = []; return { notes: yield* second(names(kit, kits)), kits }; },
  *live(here): Generator<void, Life | void> { const D = here.data as Built, P = yield* dressed(here, D.kits, D.notes); let t = 0, d = 0; const C = yield* people(here, SECOND, () => 0, () => t), W = new Wardrobe(here.mover('the wardrobe'), C.folk); return { step(dt, me) { t += dt; d += dt; C.step(dt, me); }, look(eye, sun) { P?.look(eye, sun); C.look(eye, sun); W.look(d); d = 0; } }; },
};
const b3: Place = {
  id: 'b3', at: FRAMES[2].out(0, 0), r: 130, get near() { return ABOVE.now ? 250 : 425; },
  *build(kit): Generator<void, Built> { const kits: string[] = [], get = names(kit, kits), notes = yield* third(get), k = using(get, 'stair.3.walls', FRAMES[2])('stair.3.walls'); load(k); treads(k, 3); sign(k); k.at(0, 0, 0, 0); yield; /* the stair up from the Second lies on this wall: it goes with it, or there is none while one stands before it */ flight(get('city.3'), 3); yield; return { notes, kits }; },
  *live(here): Generator<void, Life | void> { const D = here.data as Built, P = yield* dressed(here, D.kits, D.notes); let t = 0; const C = yield* people(here, THIRD, () => 0, () => t), [x, z] = b3.at, dark = new Faint(D.kits.map(k => ({ x, z, mesh: here.kit(k).mesh })), 180, 1e9), veil = yield* Veil.over(here, D.kits); return { step(dt, me) { t += dt; C.step(dt, me); }, look(eye, sun) { P?.look(eye, sun); C.look(eye, sun); dark.look(eye); veil.look(eye); } }; },
};
const b4: Place = {
  id: 'b4', at: F4.out(0, 0), r: 170, /* from the Bench it is there; down in the gorge, where rock stands before it, it would be a million triangles for nothing */ get near() { return ABOVE.now ? 250 : 425; },
  *build(kit): Generator<void, Built> { const kits: string[] = []; const get = names(kit, kits), notes = yield* build(get); shut(kit('under cloth')); yield; return { notes, kits }; },
  *live(here): Generator<void, FourthLife> {
    const D = here.data as Built, N = D.notes, P = yield* dressed(here, D.kits, N), R = running(id => here.mover(id)); yield; let t = 0;
    const watch = guard(here, F4, R.leaves, n => (n === 5 ? [58, -77.5, 13.6] : n === 4 ? [58, 50.5, 13.6] : null));
    const free = (u: number, v: number) => { const [x, z] = F4.out(u, v), y = water.level(4); return !here.within(x, z, F4.ry, 3.4, 3.4, y - 3, y + 9).some(r => r.swims); }, at = (x: number, z: number) => here.t.waters.at(x, z), step = (dt: number) => { t += dt; settle(R, water, t, dt, at, free); }; water.watch.add(watch); step(0); yield;
    const far = new Faint([...R.boats.filter(b => b.kind !== 'tub').map(b => b.m), ...R.wheels.map(w => w.m), ...R.five.wings, R.five.beam, ...R.leaves.map(l => l.m), R.load, R.rope, R.ferry.m], 70, 230, undefined, low), tubs = new Faint(R.boats.filter(b => b.kind === 'tub').map(b => b.m), 50, 95, undefined, low), fleet = new Faint([R.fleet], 70, 330, F4, low), cloth = new Shut(here.mover('under cloth')), C = yield* people(here, TWO, () => water.level(4), () => t, Object.fromEntries(PEOPLE.map(w => [w.id, w.look]))), veil = yield* Veil.over(here, D.kits);
    return {
      run: R, notes: N, folk: C.folk, peg: near(N), turn: (q, up) => turn(here, q, up),
      step(dt, me) { C.step(dt, me); step(dt); }, look(eye, s) { P?.look(eye, s); C.look(eye, s); cloth.look(eye); far.look(eye); tubs.look(eye); fleet.look(eye); veil.look(eye); }, close() { water.watch.delete(watch); },
    };
  },
};
export interface FifthLife extends Life { notes: Notes; run: Blueing; folk: Folk; small: Blue; rinse: Rinse; peg(x: number, y: number, z: number): Peg | null; turn(q: Pick<Peg, 'kind' | 'n'>, up: boolean): boolean }
const b5: Place = {
  id: 'b5', at: FRAMES[4].out(0, 0), r: 90, near: 330, /* with the Fourth, or cloth would come up over its wall while one looks */
  *build(kit): Generator<void, Built> { const kits: string[] = []; return { notes: yield* fifth(names(kit, kits)), kits }; },
  *live(here): Generator<void, FifthLife> { const D = here.data as Built, P = yield* dressed(here, D.kits, D.notes), R = new Blueing(here); let t = 0; const C = yield* people(here, FIFTH, () => floats(water.level(5)), () => t), B = new Blue(here, C.folk, () => water.level(5)), S = new Rinse(here), watch = { busy: (n: number, what: string) => n === 5 && what === 'basin' && S.holds(), inside: () => false }, far = new Faint([...R.rollers, R.stage, S.tub, S.lid, S.beam, S.weight], 28, 150), rafts = new Faint([R.rafts], 90, 400, FRAMES[4], low), veil = yield* Veil.over(here, D.kits); R.step(water, 0); water.watch.add(watch); yield; return { notes: D.notes, run: R, folk: C.folk, small: B, rinse: S, peg: near(D.notes), turn: (q, up) => turn(here, q, up), step(dt, me) { t += dt; R.step(water, dt); S.step(dt, water.level(5)); C.step(dt, me); B.step(dt); }, look(eye, sun) { P?.look(eye, sun); C.look(eye, sun); B.look(eye); far.look(eye); rafts.look(eye); veil.look(eye); S.look(eye, water.level(5)); }, close() { R.close(); water.watch.delete(watch); } }; },
};
export interface SixthLife extends Life { notes: Notes; run: Hourwater; folk: Folk; dog: Dog; peg(x: number, y: number, z: number): Peg | null; turn(q: Pick<Peg, 'kind' | 'n'>, up: boolean): boolean }
const b6: Place = {
  id: 'b6', at: FRAMES[5].out(0, 0), r: 190, near: 150,
  *build(kit): Generator<void, Built> { const kits: string[] = []; return { notes: yield* sixth(names(kit, kits)), kits }; },
  *live(here): Generator<void, SixthLife> { const D = here.data as Built, P = yield* dressed(here, D.kits, D.notes), R = new Hourwater(here), few = R.boats, far = new Faint(few.sails, 60, 330), wide = new Faint([few.still, ...R.floats], 70, 330, FRAMES[5]), /* a dozen small things on the Lily: from the walls above nobody can tell them from it */ bits = new Faint([...R.pieces.map(q => q.m)], 56, 185), tiny = new Faint(R.little, 45, 125), [bx, bz] = FRAMES[5].out(BELL.x, BELL.z), house = here.kit('stair.6.in').mesh, dark = here.kit('stair.6.dark').mesh; let inside: boolean | null = null; R.step(water, 0); yield; let t = 0; const C = yield* people(here, SIXTH, () => water.level(6), () => t), dog = new Dog(here); yield; return { notes: D.notes, run: R, folk: C.folk, dog, peg: near(D.notes), turn: (q, up) => turn(here, q, up), step(dt, me) { t += dt; R.step(water, dt, me); C.step(dt, me); dog.step(dt); }, look(eye, sun) { P?.look(eye, sun); C.look(eye, sun); dog.look(eye); R.look(eye); far.look(eye); wide.look(eye); bits.look(eye); tiny.look(eye); const n = Math.hypot(eye.x - bx, eye.z - bz) < 62; if (n !== inside) { inside = n; house.visible = n; } dark.visible = !n && Math.hypot(eye.x - bx, eye.z - bz) < 130; } }; },
};
export interface SeventhLife extends Life { notes: Notes; run: Haggle; folk: Folk }
const b7: Place = {
  id: 'b7', at: FRAMES[6].out(0, 0), r: 100, near: 170,
  *build(kit): Generator<void, Built> { const kits: string[] = []; return { notes: yield* seventh(names(kit, kits)), kits }; },
  *live(here): Generator<void, SeventhLife> { const D = here.data as Built, P = yield* dressed(here, D.kits, D.notes), R = new Haggle(here, o => here.show(o)), far = new Faint(R.things, 80, 420), bits = new Faint(R.little, 45, 100); R.step(water, 0); yield; const C = yield* people(here, { ...SEVENTH, ride: ([i, x, z, yaw]) => [...aboard(i, R.now[i], x, z), facing(i, R.now[i], yaw)] }, () => water.level(7), () => R.t); return { notes: D.notes, run: R, folk: C.folk, step(dt, me) { R.step(water, dt); C.step(dt, me); }, look(eye, sun) { P?.look(eye, sun); C.look(eye, sun); R.look(eye); far.look(eye); bits.look(eye); }, close() { R.close(); } }; },
};
export interface EighthLife extends Life { notes: Notes; run: Softwater; folk: Folk }
const b8: Place = {
  id: 'b8', at: FRAMES[7].out(0, 0), r: 120, near: 90,
  *build(kit): Generator<void, Built> { const kits: string[] = []; return { notes: yield* eighth(names(kit, kits)), kits }; },
  *live(here): Generator<void, EighthLife> { const D = here.data as Built, P = yield* dressed(here, D.kits, D.notes), R = new Softwater(here, o => here.show(o)); /* the lid lies over the shade of its own roof */ here.kit('its lid').mesh.traverse(o => { o.castShadow = false; }); R.step(0); yield; const C = yield* people(here, { ...EIGHTH, heave: () => R.lean }, () => water.level(8), () => R.t, Object.fromEntries(PEOPLE.map(w => [w.id, w.look]))); return { notes: D.notes, run: R, folk: C.folk, step(dt, me) { R.step(dt); C.step(dt, me); }, look(eye, sun) { P?.look(eye, sun); C.look(eye, sun); R.look(sun); }, close() { R.close(); } }; },
};
export interface NinthLife extends Life { notes: Notes; run: Paperwater; folk: Folk }
const b9: Place = {
  id: 'b9', at: FRAMES[8].out(0, 0), r: 110, near: 90,
  *build(kit): Generator<void, Built> { const kits: string[] = []; return { notes: yield* ninth(names(kit, kits)), kits }; },
  *live(here): Generator<void, NinthLife> { const D = here.data as Built, P = yield* dressed(here, D.kits, D.notes), R = new Paperwater(here), bits = new Faint(R.little, 40, 130); R.step(0); yield; const C = yield* people(here, NINTH, () => water.level(9), () => R.t); return { notes: D.notes, run: R, folk: C.folk, step(dt, me) { R.step(dt); C.step(dt, me); }, look(eye, sun) { P?.look(eye, sun); C.look(eye, sun); R.look(); bits.look(eye); }, close() { R.close(); } }; },
};
export interface TenthLife extends Life { notes: Notes; run: Smallfry; folk: Folk }
const b10: Place = {
  id: 'b10', at: FRAMES[9].out(0, 0), r: 110, near: 90,
  *build(kit): Generator<void, Built> { const kits: string[] = []; return { notes: yield* tenth(names(kit, kits)), kits }; },
  *live(here): Generator<void, TenthLife> { const D = here.data as Built, P = yield* dressed(here, D.kits, D.notes), R = new Smallfry(here), bits = new Faint(R.little, 40, 110); R.step(0); yield; const C = yield* people(here, TENTH, () => water.level(10), () => R.t); return { notes: D.notes, run: R, folk: C.folk, step(dt, me) { R.step(dt); C.step(dt, me); }, look(eye, sun) { P?.look(eye, sun); C.look(eye, sun); R.look(); bits.look(eye); } }; },
};
export interface EleventhLife extends Life { notes: Notes; run: Gardens; folk: Folk }
/** The banks of the Eleventh and its gardens as pieces. What one sees of the basin itself stays the plain model until somebody lays the gardens out. */
const b11: Place = {
  id: 'b11', at: FRAMES[10].out(0, 0), r: 125, near: 60,
  *build(kit): Generator<void, Built> { const kits: string[] = []; return { notes: yield* greenlid(names(kit, kits)), kits }; },
  *live(here): Generator<void, EleventhLife> { const D = here.data as Built, P = yield* dressed(here, D.kits, D.notes); const R = new Gardens(here, U.uNight); R.level = () => water.level(11); R.step(0); yield; const C = yield* people(here, { ...ELEVENTH, ride: ([i, x, z, yaw]) => { const q = R.near[i], c = Math.cos(q.ry), s = Math.sin(q.ry); return [q.x + x * c + z * s, q.z - x * s + z * c, q.ry + yaw]; } }, () => water.level(11), () => R.t); return { notes: D.notes, run: R, folk: C.folk, step(dt, me) { R.step(dt); C.step(dt, me); }, look(eye, sun) { P?.look(eye, sun); C.look(eye, sun); R.look(DAY.hour, eye); } }; },
};
export interface TwelfthLife extends Life { notes: Notes; run: Meadow }
const b12: Place = {
  id: 'b12', at: FRAMES[11].out(0, 0), r: 190, near: 90,
  *build(kit): Generator<void, Built & { turf: Uint8Array }> { const kits: string[] = [], N = yield* twelfth(names(kit, kits)), T = yield* turf(); return { notes: N, kits, turf: T }; },
  *live(here): Generator<void, TwelfthLife> { const D = here.data as Built & { turf: Uint8Array }, P = yield* dressed(here, D.kits, D.notes); for (const [id, seams] of [['city.12', true], ['stair.12', true], ['stair.12.jetty', false]] as const) soaked(here.kit(id).mesh, stoodMat(TW.stood, seams)); yield; const H = new Hay(here, D.turf); yield; const R = new Meadow(here, U.uNight); return { notes: D.notes, run: R, step(dt, me) { R.step(dt); H.step(me); }, look(eye, sun) { P?.look(eye, sun); H.look(eye); }, close() { H.close(); } }; },
};
export const PLACES: Place[] = [city, b4, b3, b1, b2, b5, b6, b7, b8, b9, b10, b11, b12, gullet, afar('far4', [4, 5], 'b4'), afar('far3', [3], 'b3'), afar('far1', [1], 'b1'), afar('far2', [2], 'b2'), afar('far6', [6], 'b6'), afar('far7', [7], 'b7'), afar('far8', [8], 'b8'), afar('far9', [9], 'b9'), afar('far10', [10], 'b10'), afar('far11', [11]), lidsAfar, gapAfar, afar('far12', [12], 'b12')];
