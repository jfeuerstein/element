/**
 * What the parts of the larger world say to each other (docs/ENGINE.md, section 3). Types and nothing else: no line of this file runs, so a worker, a region script, a test and the game can all hold it, and nothing it names may be a class, a mesh or a function that has to cross into a worker.
 * Where a name is marked (crosses), it is sent between threads and has to stay plain numbers, text and typed arrays.
 */
import type { Who } from '../data/cast';
import type { Page } from '../data/landmarks';
import type { Talk } from '../data/story';
import type { Discipline } from '../game/player';
import type { Save } from '../game/state';
import type { Kit } from '../models/kit';
import type { Site } from './layout';
import type { Col } from './physics';

/** A place in true metres: +x east, +z south, 0, 0 the middle of the delta. The order `Who.at` has today. */
export type At = [x: number, z: number, yaw?: number, y?: number];

// ── ground ──────────────────────────────────────────────────────────────────────────────────────

/** The side of a sheet, how many tiles lie along it, how far two points of the ground lie apart, and how many points a tile has along a side: its own 320, the first row of the next tile, and one more row all round so that slopes at the edge come out the same from both sides. */
export type GroundSizes = { sheet: 1280; tiles: 2; cell: 2; row: 323; own: 320 };
export interface River { id: string; /** how deep under its level */ depth: number; /** x, z, level, half width */ pts: number[][]; bank?: number }
export interface Road { id: string; /** half width */ w: number; /** how far its edges run out */ grade?: number; /** x, z, and the height it has there. In a new region every point has its height: one that is left out has to be looked up in the ground on both sides of a tile's edge, and only the delta may do that */ pts: number[][] }
/** How the ground of one sheet comes about, as data (crosses). `base` names the recipe: 'delta' is the code in terrain.ts and reads nothing of the rest. */
export interface GroundData { seed: number; base: string; sites: Site[]; rivers: River[]; roads: Road[]; lakes: { id: string; x: number; z: number; r: number; level: number; depth: number }[]; stamps: [kind: string, ...n: number[]][] }
/** `id` is where it lies in the atlas: '6,5' is the delta, '6,4' the sheet north of it. Its middle is ((a - 6) * 1280, (b - 5) * 1280). Where two sheets meet, the one that comes first in `Region.sheets` of the older region owns the row of points between them; the delta owns all of its own. */
export interface Sheet { id: string; region: string; ground: GroundData }
/** What stands in somebody's way, as it crosses: `Col` without the one function in it. A roof is named by its kind and measures (`hipOver`, `gableOver` in models/rooftop.ts). A stone's cuts are planes in world coordinates. */
export interface Solid extends Omit<Col, 'over'> { roof?: ['hip', w: number, d: number, h: number, ridge: number, lift: number] | ['gable', d: number, h: number, over: number] }
/** Many solids as numbers (crosses). An object each would have to be unpacked on the main thread in one go, before any clock is asked (3,400 of them, one tile of wood: 4 to 9 ms here): `n` is what every solid has (x, z, y0, y1, hw, hd, s, c, r, ramp, and which row of `kind` it is), 11 a solid, NaN where there is none; `cuts` those of its stones, one after the other. */
export interface Solids { n: Float64Array; cuts: Float64Array; /** for each row of `kind`: what all of them share, how many cuts and heads each has, and for a roof its shape; `lean` is how it lies on a tower that leans: how much it rises to the east, how much of its height is left, how much it rises to the south */ kind: (Pick<Col, 'climb' | 'solid' | 'tag' | 'surf' | 'group' | 'heads'> & { planes?: number; roof?: Solid['roof']; lean?: [number, number, number] })[]; /** Worked out where the tile is made, so that taking it in costs nothing: what each solid is like in one byte (`OFF`, `SOFT`, `HULL`, `ROOF` in solids.ts), where its cuts begin, and who lies in which square of 12 m, walls and roofs apart. Without it `Physics.put` works it out itself: 0.4 ms for 3,400 of them, 9 ms the first time */ grid?: { flag: Uint8Array; at: Int32Array; walls: Squares; roofs: Squares } }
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

/** All that is known of a region before it is loaded. Always there. */
export interface RegionHead { id: string; name: string; sheets: string[]; bytes: number; /** the model that shows from afar */ far: string }
/**
 * A region as its script gives it back. The script runs twice: in the page, which keeps `people`, `pages`, `talk` and what is played, and in the worker, which calls `build` and makes the ground. So nothing of a `Region` ever crosses, and its functions can stay functions.
 * `build` may not make a mesh: `Kit.mesh()` has to be cut into a half that fills arrays (worker) and a half that wraps them (page).
 */
export interface Region { id: string; sheets: Sheet[]; build(k: (name: string) => Kit): void; people: Spawn[]; pages: Page[]; talk: Record<string, Talk>; proofs: Proof[]; fires: Record<string, At>; keys: unknown; air: unknown }
/** What a region's script is given, since it can import nothing: `atlas.region('stair', engine => ({ ... }))`. */
export interface Atlas<Engine = unknown> { region(id: string, make: (engine: Engine) => Region): void }
/** Somebody or a herd. Ids of the delta stay as they are, others carry their region: 'stair.una'. For a beast `herd` is the kind, `n` how many, `spread` how far from `at`. */
export interface Spawn { id: string; kind: 'person' | 'beast'; sheet: string; at: At; who?: Who; herd?: string; n?: number; spread?: number; when?: string }

// ── the rules of the world, and proofs (docs/world/delta-stage1.md) ─────────────────────────────

/** `grass` is green and does not burn, `dry` does; `glass` stands for everything fired from clay; `steam` is only a puff. */
export type Stuff = 'stone' | 'earth' | 'sand' | 'clay' | 'wood' | 'cloth' | 'paper' | 'rope' | 'pitch' | 'dry' | 'grass' | 'water' | 'ice' | 'snow' | 'steam' | 'metal' | 'glass' | 'beast' | 'person';
/** The five things a hand can do (air is the wind, earth a thrown or raised stone), and three that nobody does. */
export type Force = Discipline | 'warm' | 'cold' | 'weight';
export interface Rule { to?: Stuff; after?: number; gives?: Force; push?: number; spread?: number; holds?: number }
export type Rules = Record<Stuff, Partial<Record<Force, Rule>>>;
export interface Thing { stuff: Stuff; at: At; heat: number; wet: number; on?: boolean; mass?: number; level?: number; cracks?: number }
/** Pure: the game and the solver call the same one. */
export type Act = (t: Thing, f: Force, k: number, dt: number) => Thing;

export type Piece = 'plate' | 'weight' | 'basin' | 'pipe' | 'gate' | 'runnel' | 'wheel' | 'winch' | 'rope' | 'bowl' | 'sail' | 'cask' | 'bag' | 'waystone';
export interface Part extends Thing { id: string; kit?: Piece; loose?: boolean; spot?: string }
export interface Link { from: string; to: string; how: 'rope' | 'pipe' | 'flow' | 'lee' | 'sight' | 'fuel' }
export interface Goal { part: string; key: keyof Part; min?: number; is?: unknown; /** seconds */ hold?: number }
export interface Proof {
  id: string; sheet: string; at: At; by: string; line: string; truth: 'true' | 'false' | 'once';
  parts: Part[]; spots: Record<string, At>; links: Link[]; goal: Goal[];
  /** moves that must not solve it */ naive: string[][]; ways: number; min: number;
  /** ids of small scenes */ help: [string, string, string]; /** the kit that is switched on for good */ after: string;
}
/** Breadth first, in node. */
export type Solve = (p: Proof, gear: Force[], limit: number) => { ways: string[][]; states: number };

// ── the save ────────────────────────────────────────────────────────────────────────────────────

export interface Grow { breath: number; moves: string[]; wear: { head: string; body: string; feet: string }; bag: Record<string, number> }
/** `pos` is in true metres. `seen` holds 128 x 128 bits a sheet as base64. Every other field of version 3 stays, with `fire0` to `fire8` in `flags` and the numbers in `stones`: both are places in a list of the delta, so these lists may only grow at the end. */
export interface Save4 extends Omit<Save, 'v' | 'seen'> { v: 4; region: string; sheet: string; seen: Record<string, string>; things: Record<string, number[]>; proofs: string[]; grow: Grow }
/** From any older version, or nothing if it is none. */
export type Lift = (s: { v: number }) => Save4 | null;
