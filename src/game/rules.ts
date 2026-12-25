// The rules of the larger world: what fire, warmth, water, cold, wind, stone, tools and weight do to every stuff there is (docs/world/delta-stage1.md, part A).
// Numbers only: nothing is drawn here, nothing is left to chance, nothing knows the browser. The game and the solver (solve.ts) call the same functions.

// ---- types: section 3 of docs/ENGINE.md, with what part A adds. They move to world/contract.ts when that is there.
export type At = [x: number, z: number, yaw?: number, y?: number];
export type Stuff = 'dry' | 'grass' | 'wood' | 'cloth' | 'paper' | 'rope' | 'pitch' | 'water' | 'ice' | 'snow' | 'stone' | 'earth' | 'sand' | 'metal' | 'clay' | 'glass' | 'steam' | 'beast' | 'person';
export const STUFFS: Stuff[] = ['dry', 'grass', 'wood', 'cloth', 'paper', 'rope', 'pitch', 'water', 'ice', 'snow', 'stone', 'earth', 'sand', 'metal', 'clay', 'glass', 'steam', 'beast', 'person'];
/** The five disciplines by the names they have in player.ts (`air` is wind, `earth` is thrown and raised stone), and what comes from the world itself. */
export type Force = 'fire' | 'warm' | 'water' | 'cold' | 'air' | 'earth' | 'tools' | 'weight';
export const FORCES: Force[] = ['fire', 'warm', 'water', 'cold', 'air', 'earth', 'tools', 'weight'];
/** The twelve rules of A1: burn, warm, wet, freeze, melt, crack, push, lift, knock, float, hold, step aside. */
export const LETTERS = 'BWDFMCPLKOHS';
export interface Rule { /** which of the twelve answer, in this order */ r: string; to?: Stuff; /** seconds until it happens */ after?: number; gives?: Force; /** the farthest it goes, metres */ push?: number; /** metres a second it adds to a fire in dry grass */ spread?: number; /** how long it stays so, seconds; for weight: how much it bears */ holds?: number }
export type Rules = Record<Stuff, Partial<Record<Force, Rule>>>;
export interface Thing {
  stuff: Stuff; at: At; /** 0 to 1; dull red above 0.7 */ heat: number; /** 0 to 1; 1 is dripping */ wet: number;
  /** in its working state: fuel burns, a plate is down, a wheel turns, a bag is shut, clay is baked red */ on?: boolean;
  /** a game number: a person is 1 */ mass?: number; /** water in it, metres over its floor */ level?: number; cracks?: number;
  /** seconds of flame left in it */ fuel?: number; /** seconds its ice or its skin of ice will last */ cold?: number; /** seconds a wedge has been swelling, or a hole full of ice pushing */ soak?: number; /** driven in dry */ tight?: boolean;
  /** how the ground holds it just now, one of GRIP */ grip?: number; /** what casks under water take off its mass */ lift?: number; /** burnt up, melted or broken */ gone?: boolean;
}

// ---- A1 in numbers
/** How long each fuel burns, seconds. */
export const BURN: Partial<Record<Stuff, number>> = { dry: 6, rope: 8, cloth: 12, wood: 90, pitch: 120, paper: 3 };
/** A bundle of brushwood: loose, in a bowl, and in the hand as a torch. */
export const BRUSH = 40, BUNDLE = 90, TORCH = 40;
export const RED = 0.7, HOT = 0.4, HEATS = 10, COOLS = 0.01, DRIES = 60, DRIED = 20, OUT = 2.5, WARMS = 3;
export const PLATE = 6, COLUMN = 26, PLUG = 40, CREAK = 5, FROST = 20, SWELL = 45, BAKES = 20;
export const PILLAR = 26, RISES = 6.5, BEARS = 8, WET_SAND = 2, DEEP = 1.4, ICE_BEARS = 4;
/** Water something needs under it to float, and the depth at which hands can no longer work. */
export const DRAFT = 0.5, WADE = 1;
export const STRENGTH = { hands: 1, wind: 1, sling: 1, hook: 2, whip: 2, wheel: 3, stone: 5, winch: 6, beast: 6 } as const;
export const GRIP = { ground: 1, uphill: 1.3, rollers: 0.5, ice: 0.1, afloat: 0.05 } as const;
export const CARRY = 0.5, /** what weighs no more than this is carried at a run */ LIGHT = 0.1;
/** Something pulled moves at a walk that is not hurried, metres a second. */
export const DRAG = 1.5;
export const LIMITS = { cells: 64, columns: 12, plates: 27, skins: 8, floating: 24, pushed: 8, awake: 40, reach: 70, updrafts: 6 } as const;

// ---- the world's two clocks: the same sums as in world.ts, which should read them from here
/** Height of the sea by the hour. High at 5.4 and 17.4, low at 11.4 and 23.4. */
export const tideAt = (hour: number) => Math.sin(((hour - 2.4) / 12) * Math.PI * 2) * 0.82;
/** Where the free breeze blows to and how fast, metres a second, by the seconds of the world's clock. It swings between north by east and east, once in ten and a half minutes. */
export const breezeAt = (time: number): [number, number] => { const a = swing(time); return [Math.sin(a) * 1.7, -Math.cos(a) * 1.7]; };
/** The same as an angle: 0 is north, a right angle is east. */
export const swing = (time: number) => Math.sin(time * 0.01) * 0.6 + 0.7;
export const SWING = (Math.PI * 2) / 0.01;
export const night = (hour: number) => { const h = ((hour % 24) + 24) % 24; return h < 5.6 || h > 20.4; };

// ---- A2: every stuff against every force. What is not listed is a dot: as today, sound and dust and no change.
const D: Rule = { r: 'D', holds: DRIES }, P: Rule = { r: 'P' }, H: Rule = { r: 'H' }, W: Rule = { r: 'W', after: HEATS, gives: 'warm' }, S3: Rule = { r: 'S', push: 3 }, skin: Rule = { r: 'F', holds: PLUG }, stiff: Rule = { r: 'F', holds: PLUG };
export const RULES: Rules = {
  dry: { fire: { r: 'B', after: 0, holds: 6, gives: 'fire', spread: 0.45 }, water: D, air: { r: 'B', spread: 0.6 } },
  grass: { fire: { r: 'W', after: HEATS, to: 'grass' /* scorched, for two days */ } },
  wood: { fire: { r: 'B', after: 4, holds: 90, gives: 'fire' }, warm: { r: 'W', after: HEATS }, water: { r: 'DO', holds: DRIES }, air: P, earth: { r: 'PL' }, tools: { r: 'PK' }, weight: H },
  cloth: { fire: { r: 'B', after: 1, holds: 12, gives: 'fire' }, warm: { r: 'W', after: HEATS }, water: D, cold: stiff, air: P, tools: P, weight: H },
  paper: { fire: { r: 'B', after: 0, holds: 3, gives: 'fire' }, water: D, air: P, tools: P },
  rope: { fire: { r: 'B', after: 1, holds: 8, gives: 'fire' }, warm: { r: 'W', after: HEATS }, water: { r: 'DO', holds: DRIES }, cold: stiff, tools: P, weight: H },
  pitch: { fire: { r: 'B', after: 0, holds: 120, gives: 'fire' }, warm: { r: 'W', after: HEATS }, water: { r: 'O' }, cold: stiff },
  water: { fire: { r: 'W', after: 40 }, warm: { r: 'W', after: 80 }, cold: { r: 'F', holds: PLATE, to: 'ice' }, weight: { r: 'O' } },
  ice: { fire: { r: 'M', to: 'water' }, warm: { r: 'M', to: 'water' }, cold: { r: 'F', holds: PLATE }, air: P, earth: { r: 'PK' }, tools: { r: 'PK' }, weight: { r: 'K', holds: ICE_BEARS } },
  snow: { fire: { r: 'M', to: 'water' }, warm: { r: 'M', to: 'water' }, water: { r: 'M', to: 'water' }, air: P, earth: P, tools: P, weight: H },
  stone: { fire: W, warm: W, water: { r: 'DC', holds: DRIES }, cold: { r: 'FC', holds: PLUG, after: FROST }, earth: { r: 'PL' }, weight: H, tools: P /* the table in A2 has a dot here, but proofs 2 and 6 pull stones with the hook */, air: P /* and what floats is stone too */ },
  earth: { fire: W, warm: W, water: D, cold: skin, earth: { r: 'L' }, weight: H },
  sand: { fire: W, warm: W, water: D, cold: skin, air: P, earth: { r: 'L' }, weight: { r: 'H', holds: WET_SAND } },
  metal: { fire: W, warm: W, water: D, earth: { r: 'PL' }, tools: P, weight: H },
  clay: { fire: { r: 'W', after: BAKES }, warm: { r: 'W', after: BAKES * 2 }, water: { r: 'DK', holds: DRIES }, cold: { r: 'K' }, earth: { r: 'K' }, tools: { r: 'K' }, weight: H },
  glass: { fire: { r: 'W', after: BAKES }, warm: { r: 'W', after: BAKES * 2 }, water: { r: 'DK', holds: DRIES }, cold: { r: 'K' }, earth: { r: 'K' }, tools: { r: 'K' }, weight: H },
  steam: {}, // only a puff
  beast: { fire: { r: 'S', push: 8 }, warm: { r: 'S', push: -1 }, water: S3, cold: S3, air: S3, earth: S3, tools: S3, weight: { r: 'S', push: 0 } },
  person: { fire: S3, warm: { r: 'S', push: -1 }, water: S3, cold: S3, air: S3, earth: S3, tools: S3, weight: S3 },
};
const FUEL = (s: Stuff) => BURN[s] !== undefined;

/** What it takes to move a thing where it stands: afloat hardly anything, else what its casks leave of its mass, times the ground's hold. */
export const need = (t: Thing) => { const m = t.mass ?? 1, l = t.lift ?? 0; return l > m ? m * GRIP.afloat : (m - l) * (t.grip ?? 1); };
/** Metres a throw of this strength moves it: one for every point over. */
export const thrown = (t: Thing, k: number) => Math.max(0, k - need(t));
/** Whether a steady pull or push of this strength moves it at all. */
export const moves = (t: Thing, k: number) => k + 1e-9 >= need(t);
/** What the ground bears before it gives way. Wet sand is hard to stand a load on, ice breaks. */
export const bears = (s: Stuff, wet: boolean) => (s === 'ice' ? ICE_BEARS : s === 'sand' && wet ? WET_SAND : s === 'water' ? 0 : 1e9);
/** What a pillar can raise there: nothing where the water is too deep for it to stand. */
export const raises = (s: Stuff, wet: boolean, depth: number) => (depth > DEEP ? 0 : Math.min(BEARS, bears(s, wet)));

const cap = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** One move along the line from `from`, away from it or (less than nothing) towards it, never past it. */
function slide(t: Thing, from: At, d: number) { const x = t.at[0] - from[0], z = t.at[1] - from[1], l = Math.hypot(x, z), u = l > 1e-6 ? x / l : 1, v = l > 1e-6 ? z / l : 0, k = Math.max(d, -l); t.at = [t.at[0] + u * k, t.at[1] + v * k, t.at[2], t.at[3]]; }

/**
 * One force on one thing for `dt` seconds. The thing given is not touched, the answer is a new one.
 * `k` is how strong it is: a full flame, a pail or a frost is 1; for wind, whip, stone, tools and weight it is points of STRENGTH or of mass; stone of BEARS or more is a pillar and not a throw.
 * What lasts (flame, warmth, pull, wind) adds up over dt. What happens at once (a pail, a frost, a throw, a knock) is called once and does not look at dt.
 * `from` is where it comes from: without it nothing changes its place.
 */
export function act(t: Thing, f: Force, k: number, dt: number, from?: At): Thing {
  const n: Thing = { ...t }, R = RULES[t.stuff][f]; if (R && !t.gone) apply(n, f, k, dt, from); return n;
}
/** The same written into the thing itself, for whoever has thousands of them (proof.ts). */
export function apply(n: Thing, f: Force, k: number, dt: number, from?: At): void {
  const R = RULES[n.stuff][f]; if (!R || n.gone || k <= 0) return;
  for (const c of R.r) switch (c) {
    case 'B': if (f !== 'fire' || n.on) break; /* wind only fans what burns: see Meadow */
      { let left = dt * k; if (n.wet > 0) { const w = Math.min(left, n.wet * DRIED); n.wet = cap(n.wet - w / DRIED); left -= w; if (n.wet > 0) break; }
        n.heat = cap(n.heat + left / HEATS); if (n.heat + 1e-9 >= (R.after ?? 0) / HEATS) { n.on = true; n.fuel ??= R.holds; } } break;
    case 'W': n.wet = cap(n.wet - (dt * k) / DRIED); { const top = f === 'warm' && n.stuff !== 'cloth' ? 0.5 : 1; if (n.heat < top) n.heat = Math.min(top, n.heat + (dt * k) / (R.after ?? HEATS)); if ((n.stuff === 'clay') && n.heat >= 1 - 1e-9) n.on = true; } break;
    case 'D': if (n.stuff === 'stone' && n.heat >= RED) { n.cracks = Math.min(3, (n.cracks ?? 0) + 1); } if ((n.stuff === 'clay' || n.stuff === 'glass') && n.heat >= HOT) { n.gone = true; return; }
      n.wet = 1; n.heat = 0; if (n.on && FUEL(n.stuff)) n.on = false; if (n.stuff === 'stone' && n.level !== undefined) n.level = Math.max(n.level, 1); break;
    case 'F': if (n.stuff === 'water' || n.stuff === 'ice' || n.stuff === 'snow' || R === stiff || n.wet > 0 || (n.level ?? 0) > 0) n.cold = Math.max(n.cold ?? 0, R.holds!); break;
    case 'M': n.cold = Math.max(0, (n.cold ?? (n.stuff === 'snow' ? PLUG : PLATE)) - (f === 'water' ? 10 : 3 * k * dt)); if (n.cold <= 0) n.gone = true; break;
    case 'C': break; // hot stone made wet is under D; a hole full of ice needs its time and is under rest()
    case 'P': if (!from || (f === 'earth' && k >= BEARS)) break; if (f === 'earth' || (f === 'tools' && k === STRENGTH.sling)) slide(n, from, thrown(n, k)); else if (moves(n, k)) slide(n, from, (f === 'tools' ? -1 : 1) * DRAG * dt); break;
    case 'L': if (f === 'earth' && k >= BEARS && (n.mass ?? 1) <= k) n.at = [n.at[0], n.at[1], n.at[2], (n.at[3] ?? 0) + RISES]; break;
    case 'K': if (f === 'weight' ? k > R.holds! : f === 'cold' ? n.heat >= HOT : f === 'water' ? false : n.stuff !== 'wood' || (n.mass ?? 1) <= LIGHT) n.gone = true; break; // of wood only thin boards
    case 'H': if (n.stuff === 'sand' ? n.wet > 0 && k > R.holds! : false) n.level = -0.5; else if (n.stuff === 'stone' || n.stuff === 'metal') n.on = k >= 1; break;
    case 'S': if (from && R.push) { const d = Math.hypot(n.at[0] - from[0], n.at[1] - from[1]); if (R.push > 0 && d < R.push) slide(n, from, Math.min(R.push - d, 3 * dt)); else if (R.push < 0 && d > 1.5) slide(n, from, -Math.min(d - 1.5, 0.45 * dt)); } break;
  }
}

/** What stands round a thing: whether it is night, and whether there is a flame beside it. */
export interface Air { night?: boolean; warm?: boolean }
/** What a thing does by itself in dt seconds: burns down, cools, dries, thaws, swells. */
export function rest(t: Thing, dt: number, air: Air = {}): Thing { const n = { ...t }; if (!n.gone) idle(n, dt, air); return n; }
export function idle(n: Thing, dt: number, air: Air): void {
  if (n.on && (n.fuel ?? 0) > 0) { n.fuel = n.fuel! - dt; if (FUEL(n.stuff)) n.heat = cap(n.heat + dt / HEATS); if (n.fuel <= 1e-9) { n.fuel = 0; n.on = false; if (FUEL(n.stuff)) n.gone = true; } }
  else if (n.heat > 0 && !air.warm) n.heat = cap(n.heat - dt * COOLS * (n.stuff === 'cloth' && n.on ? 0.5 : 1));
  const was = n.wet; if (n.wet > 0) n.wet = cap(n.wet - dt / (n.heat > 0.3 || air.warm ? DRIED : DRIES));
  if (n.cold !== undefined && n.cold > 0) {
    const v = (air.night ? 0.5 : 1) * (air.warm ? 4 : 1), left = Math.min(dt, n.cold / v); n.cold -= dt * v; if (n.cold < 1e-9) n.cold = 0;
    if (n.stuff === 'stone' && (n.level ?? 0) > 0 && !n.cracks) { n.soak = (n.soak ?? 0) + left; if (n.soak >= FROST - 1e-9) n.cracks = 1; }
    if (!n.cold) { if (n.stuff === 'ice' || n.stuff === 'snow') n.gone = true; if (n.stuff === 'stone' && !n.cracks) n.soak = 0; }
  }
  if (n.tight && was > 0 && !n.cracks) { n.soak = (n.soak ?? 0) + Math.min(dt, was * (n.heat > 0.3 || air.warm ? DRIED : DRIES)); if (n.soak >= SWELL - 1e-9) n.cracks = 1; }
}
/** Seconds until something about it turns, if nothing new comes: a step no longer than that is exact. */
export function next(n: Thing, air: Air = {}): number {
  if (n.gone) return 1e9; let s = 1e9; const c = COOLS * (n.stuff === 'cloth' && n.on ? 0.5 : 1);
  if (n.on && (n.fuel ?? 0) > 0) s = Math.min(s, n.fuel!); else if (n.heat > 0) for (const h of [RED, HOT, 0.3, 0]) if (n.heat > h + 1e-9) { s = Math.min(s, (n.heat - h) / c); break; }
  if (n.wet > 0) s = Math.min(s, n.wet * (n.heat > 0.3 || air.warm ? DRIED : DRIES));
  if (n.cold) { const v = (air.night ? 0.5 : 1) * (air.warm ? 4 : 1); s = Math.min(s, n.cold / v, n.cold > CREAK + 1e-6 ? (n.cold - CREAK) / v : 1e9); if (n.stuff === 'stone' && (n.level ?? 0) > 0 && !n.cracks) s = Math.min(s, FROST - (n.soak ?? 0)); }
  if (n.tight && n.wet > 0 && !n.cracks) s = Math.min(s, SWELL - (n.soak ?? 0)); return Math.max(s, 1e-3);
}

// ---- water finds its level
export interface Basin { /** metres over the common floor */ level: number; /** square metres */ area: number; /** cubic metres a second that run in */ feed?: number }
/** A place where a basin runs over: whose it is and how high. */
export interface Lip { of: number; y: number }
/** Cubic metres a second a lip lets out while more stands over it than comes in, and the seconds two basins need to agree. */
export const SPILL = 0.4, AGREE = 2;
/** Moves the water of all basins by dt. What pipes join is one water: it has one level whatever the sizes, and only its lowest lip runs. Answers which lips run now, and for how many of these seconds. */
export function settle(b: Basin[], pipes: [number, number][], lips: Lip[], dt: number): number[] {
  const g = b.map((_, i) => i), top = (i: number): number => (g[i] === i ? i : (g[i] = top(g[i]))), ran = lips.map(() => 0); for (const [i, j] of pipes) g[top(i)] = top(j);
  for (let r = 0; r < b.length; r++) { if (top(r) !== r) continue; let A = 0, V = 0, F = 0; b.forEach((q, i) => { if (top(i) === r) { A += q.area; V += q.area * q.level; F += q.feed ?? 0; } });
    let lo = -1; lips.forEach((l, i) => { if (top(l.of) === r && (lo < 0 || l.y < lips[lo].y - 1e-9)) lo = i; });
    const was = V / A, k = Math.exp(-dt / AGREE); let m = was, left = dt; const y = lo < 0 ? 1e9 : lips[lo].y;
    if (m > y + 1e-9) { const v = (SPILL - F) / A, s = v > 0 ? Math.min(left, (m - y) / v) : left; m -= v * s; ran[lo] += s; left -= s; }
    if (left > 0) { const s = F > 0 ? Math.min(left, Math.max(0, y - m) / (F / A)) : left; m += (F / A) * s; left -= s; if (left > 1e-9 && F > 0) ran[lo] += left; }
    b.forEach((q, i) => { if (top(i) === r) q.level = Math.max(0, m + (q.level - was) * k); }); }
  return ran;
}
/** Seconds until the water reaches its lowest lip, or sinks to it. */
export function fills(b: Basin[], pipes: [number, number][], lips: Lip[]): number { let s = 1e9; const c = b.map(q => ({ ...q })), g = b.map((_, i) => i), top = (i: number): number => (g[i] === i ? i : (g[i] = top(g[i]))); for (const [i, j] of pipes) g[top(i)] = top(j); for (let r = 0; r < b.length; r++) if (top(r) === r) { let A = 0, V = 0, F = 0, y = 1e9; c.forEach((q, i) => { if (top(i) === r) { A += q.area; V += q.area * q.level; F += q.feed ?? 0; } }); for (const l of lips) if (top(l.of) === r) y = Math.min(y, l.y); const m = V / A; if (y < 1e8 && Math.abs(m - y) > 1e-7) s = Math.min(s, m > y ? (m - y) / Math.max(1e-6, (SPILL - F) / A) : F > 0 ? (y - m) / (F / A) : 1e9); } return s; }

// ---- A3: fire in dry grass
/** A solid thing in the wind: half its width, its height, and which way its broad side looks (without `yaw` it is round). */
export interface Shelter { x: number; z: number; w: number; h: number; yaw?: number }
/** Whether a place lies behind one of them: no farther than five times its height. */
export function lee(x: number, z: number, wind: [number, number], all: Shelter[]): boolean { const l = Math.hypot(wind[0], wind[1]); if (l < 1e-6) return false; const u = wind[0] / l, v = wind[1] / l; for (const s of all) { const a = x - s.x, b = z - s.z, on = a * u + b * v; if (on < -0.5 || on > s.h * 5) continue; const w = s.yaw === undefined ? s.w : s.w * Math.abs(Math.sin(s.yaw) * u + Math.cos(s.yaw) * v); if (Math.abs(a * v - b * u) <= w + 0.25) return true; } return false; }
/** Metres a second a fire runs from one place to the next. Below a third of a metre it has burnt out before the next catches. */
export const runs = (wind: number, rise: number) => RULES.dry.fire!.spread! + RULES.dry.air!.spread! * wind + 0.9 * rise;
export const CELL = 2, DRY = 0, FIRE = 1, BLACK = 2, GREEN = 3;
/** An ellipse of dry grass: middle, half length, half width, and the angle of its length from +x. */
export interface Field { id: string; x: number; z: number; a: number; b: number; yaw?: number }
/** Where dry grass grows in the delta, and nowhere else: under 900 m² each, so a fire has an end. Belongs in layout.ts once the picture knows of it. */
export const MEADOWS: Field[] = [
  { id: 'liar-ne', x: -493.2, z: 265.2, a: 10.5, b: 3.2, yaw: Math.PI * 0.75 }, { id: 'liar-sw', x: -546.5, z: 318.5, a: 13, b: 4, yaw: -Math.PI / 4 },
  { id: 'tern-a', x: -430, z: 70, a: 17, b: 14 }, { id: 'tern-b', x: -452, z: 48, a: 15, b: 11, yaw: 0.7 }, { id: 'tern-c', x: -424, z: 104, a: 15, b: 10, yaw: -0.4 },
  { id: 'downs', x: 226, z: -10, a: 19, b: 14, yaw: 1.3 }, { id: 'north-road', x: -30, z: -420, a: 18, b: 13, yaw: 0.3 },
];
/** Ground a meadow is laid on: the terrain is one. */
export interface Land { height(x: number, z: number): number; bar?(x: number, z: number): boolean }
export class Meadow {
  n = 0; x!: Float32Array; z!: Float32Array; y!: Float32Array; /** eight neighbours each, -1 for none */ by!: Int32Array;
  st!: Uint8Array; /** seconds a cell still burns */ left!: Float32Array; /** how much of the way to it the fire has run */ got!: Float32Array; /** seconds it stays too wet */ wet!: Float32Array; lit: number[] = []; /** seconds until the last of its cells is dry again */ damp = 0; /** ready to catch, but the limit is reached */ waiting = 0;
  /** Lays cells of 2 m on the terrain's own grid. `bar` says where none may lie: roads, fields, sand, woods, and within 12 m of a house. */
  static lay(land: Land, f: Field): Meadow {
    const m = new Meadow(), c = Math.cos(f.yaw ?? 0), s = Math.sin(f.yaw ?? 0), R = Math.max(f.a, f.b), cells: [number, number][] = [], at = new Map<string, number>();
    for (let z = Math.ceil((f.z - R) / CELL) * CELL; z <= f.z + R; z += CELL) for (let x = Math.ceil((f.x - R) / CELL) * CELL; x <= f.x + R; x += CELL) { const a = (x - f.x) * c + (z - f.z) * s, b = -(x - f.x) * s + (z - f.z) * c; if ((a / f.a) ** 2 + (b / f.b) ** 2 > 1 || land.bar?.(x, z)) continue; at.set(x + ',' + z, cells.length); cells.push([x, z]); }
    const n = (m.n = cells.length); m.x = new Float32Array(n); m.z = new Float32Array(n); m.y = new Float32Array(n); m.by = new Int32Array(n * 8).fill(-1); m.st = new Uint8Array(n); m.left = new Float32Array(n); m.got = new Float32Array(n); m.wet = new Float32Array(n);
    cells.forEach(([x, z], i) => { m.x[i] = x; m.z[i] = z; m.y[i] = land.height(x, z); NEXT.forEach(([a, b], k) => { m.by[i * 8 + k] = at.get(x + a * CELL + ',' + (z + b * CELL)) ?? -1; }); }); return m;
  }
  /** One of its own to burn, sharing the ground. */
  copy(): Meadow { const m = new Meadow(); m.n = this.n; m.x = this.x; m.z = this.z; m.y = this.y; m.by = this.by; m.st = this.st.slice(); m.left = this.left.slice(); m.got = this.got.slice(); m.wet = this.wet.slice(); m.lit = this.lit.slice(); m.damp = this.damp; m.waiting = this.waiting; return m; }
  /** The cell a place lies in, or -1. */
  cell(x: number, z: number): number { let b = -1, d = 1.45; for (let i = 0; i < this.n; i++) { const q = Math.hypot(this.x[i] - x, this.z[i] - z); if (q < d) { d = q; b = i; } } return b; }
  private kindle(i: number) { this.st[i] = FIRE; this.left[i] = BURN.dry!; this.got[i] = 0; this.lit.push(i); }
  light(x: number, z: number): boolean { const i = this.cell(x, z); if (i < 0 || this.st[i] !== DRY || this.wet[i] > 0 || this.lit.length >= LIMITS.cells) return false; this.kindle(i); return true; }
  /** Water: what burns within reach goes out, and all of it stays too wet to catch for a minute. */
  douse(x: number, z: number, r = OUT) { for (let i = 0; i < this.n; i++) if (Math.hypot(this.x[i] - x, this.z[i] - z) <= r) { this.damp = this.wet[i] = DRIES; this.got[i] = 0; if (this.st[i] === FIRE) { this.st[i] = this.left[i] < 2 ? BLACK : DRY; this.left[i] = 0; this.lit.splice(this.lit.indexOf(i), 1); } } }
  /** Runs the fire on by dt (a tenth of a second in the game). `wind` is the free breeze, metres a second. */
  step(dt: number, wind: [number, number], cover: Shelter[] = []) {
    if (this.damp > 0) { this.damp -= dt; if (this.damp < 1e-6) { this.damp = 0; this.wet.fill(0); } else for (let i = 0; i < this.n; i++) if (this.wet[i] > 0) this.wet[i] = Math.max(0, this.wet[i] - dt); } if (!this.lit.length) return;
    // how fast it runs to each neighbour that is still dry: the fastest counts
    if (rate.length < this.n) rate = new Float64Array(this.n * 2); const on: number[] = []; for (const i of this.lit) { const still = cover.length > 0 && lee(this.x[i], this.z[i], wind, cover); for (let k = 0; k < 8; k++) { const j = this.by[i * 8 + k]; if (j < 0 || this.st[j] !== DRY || this.wet[j] > 0) continue; const d = k < 4 ? CELL : CELL * Math.SQRT2, q = runs(still ? 0 : ((wind[0] * NEXT[k][0] + wind[1] * NEXT[k][1]) * CELL) / d, (this.y[j] - this.y[i]) / d) / d; if (q > 0 && q > rate[j]) { if (!rate[j]) on.push(j); rate[j] = q; } } }
    for (let i = 0; i < this.n; i++) if (this.got[i] > 0 && !rate[i] && this.st[i] === DRY) this.got[i] = 0;
    let n = 0; for (const i of this.lit) { this.left[i] -= dt; if (this.left[i] > 1e-6) this.lit[n++] = i; else { this.st[i] = BLACK; this.left[i] = 0; } } this.lit.length = n;
    this.waiting = 0; for (const j of on) { this.got[j] = Math.min(1, this.got[j] + rate[j] * dt); rate[j] = 0; if (this.got[j] >= 1 - 1e-6) { if (this.lit.length < LIMITS.cells) this.kindle(j); else this.waiting++; } }
  }
  count(s: number) { let c = 0; for (let i = 0; i < this.n; i++) if (this.st[i] === s) c++; return c; }
}
let rate = new Float64Array(256);
const NEXT: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
/** What a meadow is by the days since it burned: black for one, green for two more, then dry again. */
export const turf = (days: number) => (days < 1 ? BLACK : days < 3 ? GREEN : DRY);
/** Where no dry grass may grow, from the terrain's own paint. Give it what `Physics` knows of houses as `walls`. */
export function barred(t: { sample(a: Float32Array, x: number, z: number): number; path: Float32Array; field: Float32Array; sand: Float32Array; wood: Float32Array }, walls: { x: number; z: number; hw: number; hd: number; r?: number }[]) {
  return (x: number, z: number) => t.sample(t.path, x, z) > 0.2 || t.sample(t.field, x, z) > 0.2 || t.sample(t.sand, x, z) > 0.4 || t.sample(t.wood, x, z) > 0.5 || walls.some(c => Math.hypot(c.x - x, c.z - z) - (c.r ?? Math.hypot(c.hw, c.hd)) < 12 + CELL * 0.71);
}

// ---- A5: only what is near is awake
export const awake = <T extends { at: At }>(all: T[], x: number, z: number, most: number = LIMITS.awake, reach: number = LIMITS.reach): T[] => all.map(t => ({ t, d: Math.hypot(t.at[0] - x, t.at[1] - z) })).filter(q => q.d < reach).sort((a, b) => a.d - b.d).slice(0, most).map(q => q.t);
/** Ten steps a second: a twelfth of all things in every step of the simulation, each with a tenth of a second to go. */
export const TURN = 12, TENTH = 0.1;
export const turnOf = (i: number, tick: number) => i % TURN === tick % TURN;
