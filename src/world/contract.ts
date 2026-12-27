/**
 * What the parts of the larger world say to each other (docs/ENGINE.md, section 3). Types and nothing else: no line of this file runs, so a worker, a region script, a test and the game can all hold it, and nothing it names may be a class, a mesh or a function that has to cross into a worker.
 * Where a name is marked (crosses), it is sent between threads and has to stay plain numbers, text and typed arrays.
 */
import type { Who } from '../data/cast';
import type { Object3D, Vector3 } from 'three';
import type { Landmark, Page } from '../data/landmarks';
import type { Talk } from '../data/story';
import type { Discipline } from '../game/player';
import type { Game } from '../game/game';
import type { Side, Tales } from '../game/tales';
import type { Save } from '../game/state';
import type { Kit, Swap } from '../models/kit';
import type { Pack } from '../models/parts';
import type { Over } from '../models/rooftop';
import type { Many } from '../render/copies';
import type { Sight } from '../render/field';
import type { End } from './ends';
import type { Site } from './layout';
import type { Mover, Rider } from './movers';
import type { Col, Physics } from './physics';
import type { Terrain } from './terrain';
import type { Grow } from './tile';
import type { Pool, Strip } from './waters';
import type { Weir } from '../render/weirs';

/** A place in true metres: +x east, +z south, 0, 0 the middle of the delta. The order `Who.at` has today. */
export type At = [x: number, z: number, yaw?: number, y?: number];

// ── ground ──────────────────────────────────────────────────────────────────────────────────────

/** The side of a sheet, how many tiles lie along it, how far two points of the ground lie apart, and how many points a tile has along a side: its own 320, the first row of the next tile, and one more row all round so that slopes at the edge come out the same from both sides. */
export type GroundSizes = { sheet: 1280; tiles: 2; cell: 2; row: 323; own: 320 };
export interface River { id: string; /** how deep under its level */ depth: number; /** x, z, level, half width */ pts: number[][]; bank?: number; /** its banks are walls of rock that climb in steps: how many metres lie between two ledges. `bank` has to reach to where they are higher than the land */ wall?: number }
export interface Road { id: string; /** half width */ w: number; /** how far its edges run out */ grade?: number; /** x, z, and the height it has there. In a new region every point has its height: one that is left out has to be looked up in the ground on both sides of a tile's edge, and only the delta may do that */ pts: number[][] }
/** How the ground of one sheet comes about, as data (crosses). `base` names the recipe: 'delta' is the code in terrain.ts and reads nothing of the rest. */
export interface GroundData { seed: number; base: string; sites: Site[]; rivers: River[]; roads: Road[]; lakes: { id: string; x: number; z: number; r: number; level: number; depth: number }[]; stamps: Stamp[]; /** for the base `relief`: how high the wide land lies, in metres, on a grid of `n` to a row whose first point is x, z. A tool writes it (`tools/world/relief.mjs`); all sheets of a region share one */ relief?: { x: number; z: number; step: number; n: number; h: number[]; /** how much small up and down lies on it: 1 for meadows */ rough?: number }; /** what grows on it. Without it: what grows in the delta */ wild?: Wild }
/** How much a tree likes a place: `much` against the others of its sheet, between which heights, and how many metres from water. `size` is times the delta's trees, `lone` how gladly it stands alone (0: never). */
export interface Taste { kind: string; much: number; high?: [number, number]; wet?: [number, number]; size?: number; lone?: number; /** only round here: x, z and how far, thinning out over the last third */ at?: [x: number, z: number, r: number] }
/**
 * What a sheet grows, as names and numbers (growth.ts makes the plants of it). `thick`: how much wood, against the delta. `top`: above this height no tree stands. `bloom`: how many flowers. `rows`: trees along its roads, on both sides in turn or on one, `off` metres from the middle; `gap` from 0 to 1 leaves stretches bare.
 * `clear`: circles (x, z, r) in which nothing grows, for doors and pages; the circles of `sites` are clear anyway, and so are towns and quarries (`stamps`); before a `sight` stands nothing that would hide it. `sights`: how many of a hundred squares of 128 m have a lone tree, a group of stones, a clearing (as parts of 1).
 */
export interface Wild { trees: Taste[]; thick?: number; top?: number; bloom?: number; rows?: { road?: string; kind: string; every: number; off: number; size?: number; sides?: 1 | 2; gap?: number }[]; clear?: [x: number, z: number, r: number][]; sights?: [number, number, number] }
/** Something large that is cut into the ground in one piece. All in true metres; an angle is `ry`, as everywhere.
 * `terrace`: a basin with a town on both banks, in its own frame (x to the right as one looks up the river, z down the river). Half its length and half its width of water, how deep the banks are left and right, the bed, how low the ground lies under the banks, where walls have their feet, and how high it lies behind the last house left and right.
 * `quarry`: a horseshoe of steps. Radius at its rim, floor, rim, how many steps, how wide a ring they take, the way it is open (`ry`) and half of that opening.
 * `sight`: keeps the view clear from a place at height y, for directions from a0 to a1 (0 north, clockwise, degrees) out to r: the ground falls away before it by so much a metre at first. */
export type Stamp = [kind: 'terrace', x: number, z: number, ry: number, long: number, wide: number, left: number, right: number, bed: number, under: number, topLeft: number, topRight: number] | [kind: 'quarry', x: number, z: number, r: number, floor: number, rim: number, steps: number, ring: number, open: number, half: number] | [kind: 'sight', x: number, z: number, y: number, a0: number, a1: number, r: number, fall: number];
/** `id` is where it lies in the atlas: '6,5' is the delta, '6,4' the sheet north of it. Its middle is ((a - 6) * 1280, (b - 5) * 1280). Where two sheets meet, the one that comes first in `RegionHead.sheets` of the older region owns the row of points between them; the delta owns all of its own. */
export interface Sheet { id: string; region: string; ground: GroundData }
/** What stands in somebody's way, as it crosses: `Col` without the one function in it. A roof is named by its kind and measures (`hipOver`, `gableOver` in models/rooftop.ts). A stone's cuts are planes in world coordinates. */
export interface Solid extends Omit<Col, 'over'> { roof?: ['hip', w: number, d: number, h: number, ridge: number, lift: number] | ['gable', d: number, h: number, over: number] | /** a shape of a region's own: `Region.roofs` */ [name: `${string}.${string}`, ...n: number[]]; /** how a roof lies on a tower that leans: how much it rises to the east, how much of its height is left, how much it rises to the south */ lean?: [number, number, number] }
/** Many solids as numbers (crosses). An object each would have to be unpacked on the main thread in one go, before any clock is asked (3,400 of them, one tile of wood: 4 to 9 ms here): `n` is what every solid has (x, z, y0, y1, hw, hd, s, c, r, ramp, and which row of `kind` it is), 11 a solid, NaN where there is none; `cuts` those of its stones, one after the other. */
export interface Solids { n: Float64Array; cuts: Float64Array; /** for each row of `kind`: what all of them share, how many cuts and heads each has, and for a roof its shape; `lean` is how it lies on a tower that leans: how much it rises to the east, how much of its height is left, how much it rises to the south */ kind: (Pick<Col, 'climb' | 'solid' | 'tag' | 'surf' | 'group' | 'heads'> & { planes?: number; roof?: Solid['roof']; lean?: Solid['lean'] })[]; /** Worked out where the tile is made, so that taking it in costs nothing: what each solid is like in one byte (`OFF`, `SOFT`, `HULL`, `ROOF` in solids.ts), where its cuts begin, and who lies in which square of 12 m, walls and roofs apart. Without it `Physics.put` works it out itself: 0.4 ms for 3,400 of them, 9 ms the first time */ grid?: { flag: Uint8Array; at: Int32Array; walls: Squares; roofs: Squares } }
/** A chain of solids for every square: `head` and `tail` by square (`ni` to a row, the first is `i0`, `j0`, counted from 0, 0 of the world), `next` and `item` by link, -1 where a chain ends. */
export interface Squares { i0: number; j0: number; ni: number; nj: number; n: number; head: Int32Array; tail: Int32Array; next: Int32Array; item: Int32Array }
export type Tint = 'sand' | 'field' | 'path' | 'wood';
/** One quarter of a sheet, 640 m, as the worker hands it over (crosses, every array by handing over and not by copying). `i`, `j` are 0 or 1 inside the sheet. */
export interface Tile {
  sheet: string; i: number; j: number; ms: number;
  /** heights, 323 x 323, the first of them one row outside the tile */ h: Float32Array;
  /** sand, field, path, wood, 320 x 320 x 4 */ paint: Uint8Array;
  /** the same ground for the card, 320 x 320 x 4 half floats: height, slope east, slope south, and what the height lacks (a half float knows a height above 512 m only to half a metre). Let go once it is on the card */ look: Uint16Array;
  /** level of rivers, 323 x 323, -99 where there is none. Empty where the tile has no river */ fresh: Float32Array;
  /** lowest and highest point of each of its 25 pieces of 128 m, so that what is behind the eye is not drawn */ span: Float32Array;
  /** by kind, 16 numbers a plant, as `Flora.plants()` gives them, in the order of the 16 x 16 plots of 40 m */ plants: Record<string, Float32Array>;
  /** by kind, where each plot begins in that list, and at the end how many there are: so a plot near the eye can be picked out without looking at the rest */ starts: Record<string, Uint32Array>;
  solids: Solids;
  /** how much shade its crowns lay on the ground, 320 x 320: far off, where the sun throws no real shadow. Let go once it is on the card */ shade?: Uint8Array;
}
/**
 * What the simulation asks of the ground, whoever keeps it. `Terrain` answers all but the last three today.
 * Where nothing is loaded, `height` gives the last known edge, as today, and `ready` is false: whoever sets somebody down asks `ready` first.
 */
export interface Ground {
  height(x: number, z: number): number;
  normal(x: number, z: number, e?: number): [number, number, number];
  fresh(x: number, z: number): number;
  clear(ax: number, ay: number, az: number, bx: number, by: number, bz: number, margin?: number): boolean;
  /** what is painted on the ground, 0 to 1. Today: `t.sample(t.path, x, z)`, which needs one array for the whole world */ tint(what: Tint, x: number, z: number): number;
  ready(x: number, z: number, r?: number): boolean;
  drop(sheet: string): void;
}

// ── loading ─────────────────────────────────────────────────────────────────────────────────────

/** One piece of load work, cut into steps by `yield`. A step takes a millisecond at the most, and says how many bytes it has sent to the card. */
export type Job = Generator<number | void, void, void>;
/** The only clock for load work. `run` starts no step that would not fit any more, by time or by bytes, and gives back what the frame's work cost. */
export interface Jobs { add(owner: string, job: Job, /** the smaller, the sooner */ far?: number): void; drop(owner: string): void; run(ms: number, bytes: number): { ms: number; bytes: number; left: number } }

/**
 * All that is known of a region before it is loaded. It is small and always there, for every region of the world (`src/regions/<id>/head.ts`).
 * The ground is part of it, because neighbouring sheets go over into each other: a tile can only be made once the ground of all sheets round it is known.
 */
export interface RegionHead { id: string; name: string; /** where its drawn land ends for now, if that is not the rim of its sheets */ ends?: End[]; /** roads that go on over that line: a bar with a board stands there. `yaw` looks along the road, away from whoever comes. `text`: something of the region's own stands there already, and this is what one reads on it */ stops?: { at: At; wide: number; label?: string; text?: string[] }[]; /** not finished: a page knows it only if its address names it (`?stair`), and a build has it only if it is asked for (`STAIR=1`) */ only?: true; /** it lies there once one has begun: before that its roads are shut at `gates`, as if it could not be loaded, and nothing of it is fetched (`Regions.may`, set by the game). A page whose address names the region does not ask */ later?: true; /** how one hears that it is open: the road is shown once, from `eye` to `look` (x, metres above the ground, z), with a title and a line */ news?: { eye: [number, number, number]; look: [number, number, number]; title: string; line: string }; sheets: Sheet[]; /** the model that shows from afar (package 8) */ far?: string; /** where its roads come in: they are shut there when the region cannot be loaded. `yaw` looks along the road, out of the region */ gates?: { at: At; wide: number }[]; /** tiles that are laid from further off than all others, because a lookout sees them: how many metres (960 at the most: further off, the window of the card does not reach), by the tile's name, `7,3/0,1` */ early?: Record<string, number> }
/** What `Place.build` finds on the ground: the ground itself (in the worker only `height`, `normal`, `fresh` and what is painted as `path`), and the solids of this place so far. */
export interface Plot { t: Terrain; ph: Physics }
/**
 * A piece of a region that comes and goes by itself: a village, a basin of the city, a mill. It is brought in when somebody is nearer to its circle than `near`, and let go a little further off.
 * `build` runs in the worker, or in the page if there is none: kits and numbers, no mesh, no texture, nothing that remembers. As a generator it can stop between two houses. What it returns has to be plain (crosses) and comes back as `here.data`; arrays of numbers in it are handed over and not copied, so return none that you keep for the next time.
 * `live` runs in the page, when the kits stand there: whatever moves, glows or is drawn in a way of its own. Each step takes a millisecond at the most.
 */
export interface Place { id: string; at: [x: number, z: number]; r: number; near?: number; /** for what is only seen: one may walk there before it stands */ later?: boolean; /** it is what one sees from afar of the place with this id: it steps aside, solids and all, while that one stands. Give it a `near` that is larger */ instead?: string; build?(k: (name: string) => Kit, plot: Plot): unknown | Generator<void, unknown>; live?(here: Here): Generator<void, Life | void> }
/** What a place has to do while it is there. `who`: whoever is played. */
export interface Life { step?(dt: number, who: { x: number; y: number; z: number }): void; look?(eye: Sight, sun: Vector3): void; close?(): void }
export interface Door { at: At; to: At; /** what one reads before it: 'Go in' if nothing is said */ label?: string }
/** A place in the page. What is shown through `show` and `lamp` goes when the place goes. Everything is written in true metres. Buffers of your own are built round `mid`, with their object standing there, or their numbers would be too coarse far from the middle of the world. A material of your own that shall go with the place says so: `material.userData.region = true`. */
export interface Here {
  t: Terrain; ph: Physics; id: string; /** the middle of its sheet */ mid: { x: number; z: number }; /** what `build` returned */ data: unknown; /** what `Region.open` returned: one for the whole region */ shared: unknown;
  /** a kit of this place. Only one with `loose` has `cols` here */ kit(name: string): { cols: Col[]; ph: Physics; mesh: Object3D }; /** the same of another place of this region, if it is there */ other(place: string): Here | undefined; life?: Life;
  show(o: Object3D): void; lamp(x: number, y: number, z: number, r: number, d?: number): void; updraft(x: number, y: number, z: number, r: number, h: number, k: number): void;
  /** A room that lies far under the ground (y below -100), where there is no sky and no land: kits, fires and people down there are seen only by whoever is inside. One goes in and comes out standing at `to` and `at`, looking along their `yaw`; both have to say their y if it is not the bare ground's. The room lies under its own door, or its ground would go while somebody is in it */ door(d: Door): void;
  /** Water with a level of its own. The level first (`level('b4', 106)`), then every piece that has it: whoever swims, throws or sails knows of it at once, and all pieces of one place are drawn as one mesh. `strip` is not drawn: it is for water that has its own look, a fall or a race. Later on only `level` is called, in each step of a level that moves */ level(of: string, y?: number): number; pool(p: Pool): void; strip(s: Strip): void;
  /** Water that comes down over a sill, by the levels above and below it. What is given back is what was given: `open` may be changed later */ weir(w: Weir): Weir; /** a chimney that smokes, and a fire that burns, by their mouth and their foot. `big` for an oven, `s` 1 for a flame of 0.7 m */ smoke(x: number, y: number, z: number, big?: boolean): void; fire(x: number, y: number, z: number, s?: number): void;
  /** One thing in very many places, for what `Kit.many` cannot do: forms of its own (houses in three of them), a colour for each copy. `rows` puts the places in order; in `build` that costs the page nothing */ many(q: Many): void;
  /** Makes a kit with `loose` something that moves and takes along whoever stands on it: `to(x, y, z, turn)` in `step`, and nothing at all while it stands still */ mover(kit: string): Mover; /** does anybody stand on it: it had better wait */ on(m: Mover): boolean; /** everybody in an upright box, for a gate or a culvert */ within(x: number, z: number, ry: number, hw: number, hd: number, y0: number, y1: number): Rider[];
  /** What a save remembers of this region: a few numbers by name (`Save.things`), and always whole, never a thing half way (`[1, 2, 0]`: which mark each basin stands at). Undefined in a new game */ kept(name: string): number[] | undefined; keep(name: string, what: number[]): void;
}
/**
 * A region as its script gives it back. The script runs twice: in the page, which keeps `people`, `pages`, `talk` and what is played, and in the worker, which calls `build` and `grow`. So nothing of a `Region` ever crosses, and its functions can stay functions.
 * `open` puts what the engine keeps in tables of its own (heads, bodies, stances) into them, in the page alone, and `close` takes it out again; what `open` returns is there for every place of the region (`Here.shared`).
 */
export interface Region {
  id: string; places: Place[]; people: Spawn[]; pages: Page[]; talk: Record<string, Talk>; proofs: Proof[]; fires: Record<string, At>; keys: unknown; air: unknown; landmarks?: Landmark[];
  /** one walks right up to its small things: what is turned or bent in its places gets its curves drawn out (`Geo.round`) */ round?: boolean;
  /** models of its own, by name, on both sides (`addPack`) */ packs?: Record<string, Pack>; /** roofs one stands on, by name: they are made from their numbers where they are needed, since a function cannot cross */ roofs?: Record<string, (...n: number[]) => Over>; /** what grows on its sheets */ grow?: Grow; /** from how far off its places are drawn plainly, and so on: what differs from the delta (`PLAIN` in kit.ts) */ swap?: Partial<Swap>;
  /** What the place is called in which one stands, where it has borders of its own; without an answer the page counts whose marks are near. Its id begins with that of the region and a dot, unless it is a page. */ called?(x: number, z: number, y?: number): { id: string; title: string; blurb: string } | null;
  open?(): unknown; close?(): void;
  /** Its part in what is played: answers the questions of its talks, does what they tell the world, shows its papers, says lines in passing. The same form as a tale of the delta (`Side` in game/tales/index.ts), and there as long as the region is. */ side?(g: Game, t: Tales): Side;
}
/** What a region's script is given, since it can import nothing: `atlas.region('stair', engine => ({ ... }))`. Nobody writes that by hand: a region imports what it needs like everything else, and the build turns it into this (`tools/pack.mjs`). */
export interface Atlas<Engine = unknown> { region(id: string, make: (engine: Engine) => Region): void }
/** Somebody or a herd. Ids of the delta stay as they are, others carry their region: 'stair.una'. For a beast `herd` is the kind, `n` how many, `spread` how far from `at`. */
export interface Spawn { id: string; kind: 'person' | 'beast'; sheet: string; at: At; who?: Who; herd?: string; n?: number; spread?: number; when?: string }

// ── the rules of the world, and proofs (docs/world/delta-stage1.md) ─────────────────────────────

/** `grass` is green and does not burn, `dry` does; `glass` stands for everything fired from clay; `steam` is only a puff. */
export type Stuff = 'stone' | 'earth' | 'sand' | 'clay' | 'wood' | 'cloth' | 'paper' | 'rope' | 'pitch' | 'dry' | 'grass' | 'water' | 'ice' | 'snow' | 'steam' | 'metal' | 'glass' | 'beast' | 'person';
/** The five things a hand can do (air is the wind, earth a thrown or raised stone), and three that nobody does. */
export type Force = Discipline | 'warm' | 'cold' | 'weight';
export interface Rule { /** which of the twelve answer, by their letters in rules.ts, in this order */ r: string; to?: Stuff; /** seconds until it happens */ after?: number; gives?: Force; /** the farthest it goes, metres */ push?: number; /** metres a second it adds to a fire in dry grass */ spread?: number; /** how long it stays so, seconds; for weight: how much it bears */ holds?: number }
export type Rules = Record<Stuff, Partial<Record<Force, Rule>>>;
export interface Thing {
  stuff: Stuff; at: At; /** 0 to 1; dull red above 0.7 */ heat: number; /** 0 to 1; 1 is dripping */ wet: number;
  /** in its working state: fuel burns, a plate is down, a wheel turns, a bag is shut, clay is baked red */ on?: boolean;
  /** a game number: a person is 1 */ mass?: number; /** water in it, metres over its floor */ level?: number; cracks?: number;
  /** seconds of flame left in it */ fuel?: number; /** seconds its ice or its skin of ice will last */ cold?: number; /** seconds a wedge has been swelling, or a hole full of ice pushing */ soak?: number; /** driven in dry */ tight?: boolean;
  /** how the ground holds it just now, one of GRIP */ grip?: number; /** what casks under water take off its mass */ lift?: number; /** burnt up, melted or broken */ gone?: boolean;
}
/** Pure: the game and the solver call the same one. `from` is where the force comes from: only the side that is warm on a stone needs it. */
export type Act = (t: Thing, f: Force, k: number, dt: number, from?: At) => Thing;

/** The fourteen a proof is made of, and what else can stand by one: a hole or a wedge in a stone, a cord something hangs on, a trough, a meadow, a beast, a place where one looks. */
export type Piece = 'plate' | 'weight' | 'basin' | 'pipe' | 'gate' | 'runnel' | 'wheel' | 'winch' | 'rope' | 'bowl' | 'sail' | 'cask' | 'bag' | 'waystone' | 'hole' | 'wedge' | 'cord' | 'trough' | 'field' | 'beast' | 'sign';
export interface Part extends Thing {
  id: string; kit?: Piece; loose?: boolean; /** where it stands, a name from `spots` */ spot?: string; /** where else it can be set down, pushed or pulled to: names of spots */ fits?: string;
  /** what its free end, or its eyes, can be made fast to; and what they are made fast to now */ ties?: string; tied?: string; /** a rope: what its other end hangs on */ of?: string;
  /** one of several that are the same: the solver tries only the first of them */ like?: string; /** a hole or a half: what it is part of */ in?: string;
  /** a cask or a bag: what it lifts */ lifts?: number; /** a basin: square metres, and what runs into it */ area?: number; feed?: number; /** a bowl: bundles left beside it */ stock?: number;
  /** a basin: how high its water has stood, metres: the wet strip on its wall. It never goes down, only the water does */ mark?: number;
  /** a ball: its number; a trough: the numbers that lie in it, in the order they came */ reads?: string; /** a trough: the meadow by it is straw laid by hand, fresh whenever the balls are hung up again */ straw?: string; /** it can be moved anywhere, not only from spot to spot */ free?: boolean;
  /** a sight line: how far the worst of its stones stands off it, metres */ off?: number; /** the side its warmth came from */ side?: [number, number]; /** seconds it has been adrift, a ball still rolls, or a bag flies */ away?: number;
}
export interface Link { from: string; to: string;
  /** `pipe`: one water. `flow`: what runs over here wets that. `sight`: the stone belongs to a line that runs to that mark. `leg`: something heavy can be moved from this spot to that one. `falls`: what hangs on the one ends up in the other. `halves`: what it splits into. `drift`: where it goes aground if nothing holds it. `rolls`: where a half ends up that nothing stops.
   *  Ropes are not links but things with two ends (`of`, `tied`), and what lies in the lee of what is measured, not listed. */
  how: 'pipe' | 'flow' | 'sight' | 'leg' | 'falls' | 'halves' | 'drift' | 'rolls';
  /** flow: how high the lip is, the gap in it, and how high it is with something in the gap */ y?: number; gap?: string; shut?: number; /** a leg that goes uphill */ up?: boolean; /** rolls: the spot that has to be filled to stop it */ stop?: string }
export interface Goal { /** or several names with | between them: any of these */ part: string; key: keyof Part; min?: number; max?: number; is?: unknown; /** seconds it has to stay so; once it has, it counts for good */ hold?: number }
export interface Proof {
  id: string; sheet: string; at: At; by: string; line: string; truth: 'true' | 'false' | 'once';
  parts: Part[]; /** x, z, yaw, and the height of its floor where that matters */ spots: Record<string, At>; links: Link[]; goal: Goal[];
  /** Deeds that must not solve it, and one list of deeds for every way the text names. */ naive: string[][]; shown: string[][];
  ways: number; min: number; /** ids of small scenes */ help: [string, string, string]; /** the kit that is switched on for good */ after: string;
  /** Hour of the day the solver comes at. */ hour: number;
  /** The nearest fire a torch can be lit at, and water a pail can be filled from. */ fire?: At; water?: At;
  /** Meadows it stands in. */ grass?: string[]; /** Whether the tide, or the wind, has a say in it: the solver then looks at them */ sea?: boolean; windy?: boolean; /** Where one can sit down until the water turns. */ sit?: At[];
  /** Places on foot apart from each other: which spot lies where, and the ways between, with seconds and a name. */ zone?: Record<string, string>; trips?: [from: string, to: string, secs: number, how: string][];
  /** Where a pillar makes sense, and where somebody would light the grass. */ posts?: string[]; lights?: string[]; /** The solver looks no deeper than so many deeds. */ deep?: number;
}
/** Breadth first, in node; `solve.ts` gives back more than this. A way is a list of deeds in words ("light s5 fire"), `least` how few there were. */
export type Solve = (p: Proof, o?: { gear?: string[]; limit?: number; hour?: number; clock?: number }) => { ways: { ideas: string[]; with: string[]; deeds: string[]; least: number }[]; states: number };

// ── the save ────────────────────────────────────────────────────────────────────────────────────

export interface Growth { breath: number; moves: string[]; wear: { head: string; body: string; feet: string }; bag: Record<string, number> }
/** Written out in src/game/state.ts. `pos` is in true metres. `seen` holds 128 x 128 bits a sheet as base64. Every other field of version 3 stays, with `fire0` to `fire8` in `flags` and the numbers in `stones`: both are places in a list of the delta, so these lists may only grow at the end. */
export type Save4 = Save;
/** From any older version, or nothing if it is none. */
export type Lift = (s: { v: number }) => Save4 | null;
