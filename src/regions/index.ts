import * as THREE from 'three';
import { engine, files, heads } from 'virtual:regions';
import { GUESTS } from '../data/cast';
import { MORE } from '../data/landmarks';
import { SHUT } from '../data/lexicon';
import { TALK } from '../data/story';
import { forShadow, Kit, letGo, PLAIN } from '../models/kit';
import { addingPack, dropPack } from '../models/parts';
import { Copies, type Many } from '../render/copies';
import type { Sight } from '../render/field';
import { type Built, middle } from '../world/builder';
import type { At, Door, Here, Job, Life, Place, Region, RegionHead, Spawn } from '../world/contract';
import { Mover, Movers, type Rider } from '../world/movers';
import { Ends, type End } from '../world/ends';
import type { Physics } from '../world/physics';
import type { Pool, Strip } from '../world/waters';
import { Pools } from '../render/pools';
import { type Chimney, type Fire, fires, smoke } from '../render/smoke';
import { type Weir, Weirs } from '../render/weirs';
import { ROOFS } from '../world/solids';
import type { Stream } from '../world/stream';
import type { Terrain } from '../world/terrain';
import { sheetOf, tileAt, tileOf, toSheet, within } from '../world/tiles';

/** Metres from the edge of the nearest sheet: a region is fetched this near, and thrown away this far off. The gap between them is wide, so that nobody who walks along a border has it come and go. */
export const COME = 420, GO = 800;
/** The same for a place, from the edge of its circle, if it does not say otherwise: as far as the ground is laid (`LOAD` in stream.ts), so houses never stand on nothing. It goes this much further off. */
export const NEAR = 660, FAR = 1.15;
/** Whatever lies lower is indoors. */
const DEEP = -100;
/** What the door needs of the world. */
export interface House {
  t: Terrain; ph: Physics; sc: THREE.Scene; cam: THREE.Camera; r: THREE.WebGLRenderer | null; stream: Stream | null; actors?: { join?(owner: string, people: Spawn[]): void | Job; leave?(owner: string): void | Job };
  /** where water is drawn, and with what */ water?: { group: THREE.Object3D; mat: THREE.Material } | null;
  /** takes a kit into the picture, and out of it */ place(name: string, k: Kit, g: THREE.Group): void; unplace(name: string): void; lamp(l: { x: number; y: number; z: number; r: number; d?: number }): () => void; updraft(u: { x: number; y: number; z: number; r: number; h: number; k: number }): () => void;
}
type Get = (id: string) => Promise<string>; type Run = (id: string, text: string) => Promise<(e: unknown) => Region>;
/** One place while it is there: what was built of it, and everything that has to be given back. */
class Stand implements Here {
  state: 'away' | 'asked' | 'raising' | 'here' | 'going' | 'failed' = 'away'; data: unknown = null; life?: Life; private kits = new Map<string, { k: Kit; g: THREE.Group }>(); private back: (() => void)[] = []; private own = new Set<THREE.Material>(); readonly mid: { x: number; z: number }; /** what `live` has shown so far: it comes into the picture in one go */ stage = new THREE.Group(); /** the same for its rooms, which lie far under the ground and are seen only by whoever is in one */ cellar = new THREE.Group(); d = Infinity; t: Terrain; ph: Physics; id: string; owner: string;
  private wet: Pool[] = []; pools: Pools | null = null; private sills: Weir[] = []; weirs: Weirs | null = null; private reek: Chimney[] = []; private burn: Fire[] = []; ways: Door[] = []; copies: Copies | null = null; private stone: Built['solids'] = []; /** it has stepped aside */ off = false;
  constructor(private w: House, private region: Held, public p: Place, private house: Regions) { this.t = w.t; this.ph = w.ph; this.id = p.id; this.owner = `${region.head.id}/${p.id}`; this.mid = middle(p.at); this.stage.name = this.owner; }
  get shared() { return this.region.shared; }
  kit(name: string) { const q = this.kits.get(name); if (!q) throw new Error(`${this.owner} has no kit called ${name}`); return { cols: q.k.cols, ph: this.ph, mesh: q.g }; }
  other(place: string) { const q = this.region.stands.find(s => s.id === place); return q?.state === 'here' ? q : undefined; }
  show(o: THREE.Object3D) { this.stage.add(o); o.traverse(q => { for (const m of [(q as THREE.Mesh).material ?? []].flat()) if (m.userData.region) this.own.add(m); }); }
  lamp(x: number, y: number, z: number, r: number, d?: number) { this.back.push(this.w.lamp({ x, y, z, r, d })); }
  updraft(x: number, y: number, z: number, r: number, h: number, k: number) { this.back.push(this.w.updraft({ x, y, z, r, h, k })); }
  level(of: string, y?: number) { const W = this.t.waters; if (y !== undefined) { if (W.level(of) < -90) this.back.push(() => W.forget(of)); W.set(of, y); } return W.level(of); }
  pool(p: Pool) { this.back.push(this.t.waters.pool(p)); this.wet.push(p); }
  many(q: Many) { if (!this.copies) { this.copies = new Copies(this.mid); this.copies.group.position.set(this.mid.x, 0, this.mid.z); this.stage.add(this.copies.group); } const had = new Set(this.copies.darks); this.copies.add(q); for (const m of this.copies.darks) if (!had.has(m)) forShadow(m); for (const f of q.forms) for (const b of f.bits) if (b.mat.userData.region) this.own.add(b.mat); }
  weir(w: Weir) { this.sills.push(w); return w; } smoke(x: number, y: number, z: number, big?: boolean) { this.reek.push({ x, y, z, big }); } fire(x: number, y: number, z: number, s = 1) { this.burn.push({ x, y, z, s }); }
  door(d: Door) { this.ways.push(d); }
  strip(s: Strip) { this.back.push(this.t.waters.strip(s)); }
  mover(name: string) { const q = this.kits.get(name); if (!q?.k.loose) throw new Error(`${this.owner}: ${name} is no kit that may move`); const m = new Mover(`${this.owner}/${name}`, q.k.cols, q.g); this.back.push(this.house.movers.add(m)); return m; }
  on(m: Mover) { return this.house.movers.on(m); }
  within(x: number, z: number, ry: number, hw: number, hd: number, y0: number, y1: number) { return [...this.house.movers.within(x, z, ry, hw, hd, y0, y1)]; }
  private thing(name: string) { return `${this.region.head.id}.${name}`; } kept(name: string) { return this.house.things[this.thing(name)]; } keep(name: string, what: number[]) { this.house.things[this.thing(name)] = what; }
  /** Sets up what was built: solids first, then what is seen of it, then what moves and glows. */
  *raise(b: Built, up: (g: THREE.BufferGeometry) => number): Job {
    this.data = b.data; this.off = false; if (this.p.instead) this.stone = b.solids; for (const [kit, s] of b.solids) { this.ph.put(`${this.owner}/${kit}`, s); yield; }
    for (const c of b.cuts) { const k = new Kit(this.t, this.ph, `${this.owner}/${c.name}`); if (this.region.region?.swap) k.swap = { ...PLAIN, ...this.region.region.swap }; const g = k.take(c), free = b.loose[c.name]; if (free) { k.loose = true; k.cols = free.map(q => this.ph.add({ ...q }, `${this.owner}/${c.name}`)); } this.kits.set(c.name, { k, g }); yield; const seen = new Set<unknown>(), M: THREE.Mesh[] = []; g.traverse(m => { if ((m as THREE.Mesh).geometry) M.push(m as THREE.Mesh); }); for (const m of M) { const a = m.geometry.attributes.position; if (seen.has(a)) continue; seen.add(a); yield up(m.geometry); } if (free) { this.stage.add(g); this.back.push(() => k.drop(g)); } else this.w.place(`${this.owner}/${c.name}`, k, g); for (const [x, y, z, r] of c.lamps) this.lamp(x, y, z, r); yield; }
    if (this.p.live) { const l = yield* this.p.live(this); if (l) this.life = l; }
    if (this.wet.length && this.w.water) { this.pools = yield* Pools.make(this.wet, this.t.waters, this.w.water.mat, this.mid); yield up(this.pools.mesh.geometry); }
    if (this.sills.length) { this.weirs = yield* Weirs.make(this.sills, n => this.t.waters.level(n), this.mid); this.show(this.weirs.mesh); yield up(this.weirs.mesh.geometry); } if (this.reek.length) this.show(smoke(this.reek, this.mid)); for (const deep of [false, true]) { const L = this.burn.filter(f => f.y < DEEP === deep); if (L.length) { const f = fires(L, this.mid); if (deep) this.cellar.add(f); else this.show(f); } }
  }
  /** Out of the way while what it stands for is there, and back again. Its meshes stay on the card: they are small, and it must be quick. */
  aside(on: boolean) { if (on === this.off || this.state !== 'here') return; this.off = on; for (const [kit, s] of this.stone) if (on) this.ph.drop(`${this.owner}/${kit}`); else this.ph.put(`${this.owner}/${kit}`, s); for (const [name, { k, g }] of this.kits) if (!k.loose) if (on) { this.w.unplace(`${this.owner}/${name}`); g.removeFromParent(); } else this.w.place(`${this.owner}/${name}`, k, g); this.stage.visible = !on && this.house.open; }
  /** Gives everything back, in the order in which nobody misses anything: what moves, what is seen, solids. */
  *raze(): Job {
    this.life?.close?.(); this.life = undefined; this.copies = null; this.stone = []; for (const f of this.back) f(); this.back = []; this.wet = []; this.pools?.close(); this.pools = null; this.sills = []; this.weirs = null; this.reek = []; this.burn = []; this.ways = []; yield; for (const [name, { k, g }] of this.kits) { if (k.loose) for (const c of k.cols) this.ph.remove(c); else { this.w.unplace(`${this.owner}/${name}`); k.drop(g); } this.ph.drop(`${this.owner}/${name}`); yield; } this.kits.clear(); letGo(this.stage, m => this.own.has(m)); letGo(this.cellar, m => this.own.has(m)); this.stage = new THREE.Group(); this.stage.name = this.owner; this.cellar = new THREE.Group(); this.own.clear(); this.data = null;
  }
}
/** People who stand on one tile, and in one place if there is one: they come when both are there and go before either does. */
interface Crowd { owner: string; tile: [number, number]; stand: Stand | null; people: Spawn[]; here: boolean }
interface Held { head: RegionHead; state: 'away' | 'fetched' | 'opening' | 'here' | 'going' | 'broken'; why?: string; region: Region | null; shared: unknown; stands: Stand[]; crowds: Crowd[]; d: number; ends?: Ends; /** when its script is asked for once more, and how long one waits after that */ again?: number; wait?: number }


/** Which regions a page knows: all that were built in, those with `only` when the address names them (`?trial`). Two that lie on the same sheets cannot both be there: one that is named goes before one that is not. */
export const known = (q = typeof location === 'undefined' ? '' : location.search) => { const P = new URLSearchParams(q), S = new Set<string>(); return [...heads.filter(h => P.has(h.id)), ...heads.filter(h => !P.has(h.id))].filter(h => { if ((h.only && !P.has(h.id)) || h.sheets.some((s: { id: string }) => S.has(s.id))) return false; for (const s of h.sheets) S.add(s.id); return true; }); };
/** The text of a region's script: out of the page itself where it is one file, or from beside it. */
export const fetched: Get = async id => { const e = typeof document === 'undefined' ? null : document.getElementById('r-' + id); if (e) return e.textContent ?? ''; const f = files[id], a = new AbortController(), t = setTimeout(() => a.abort(), 20000); try { const r = await fetch(new URL(f.url, document.baseURI), { signal: a.signal }); if (!r.ok) throw new Error(`${f.url}: ${r.status}`); return await r.text(); } finally { clearTimeout(t); } };
const MADE = new Map<string, (e: unknown) => Region>();
/** Runs it as a script with an address of its own, which the browser reads beside the game (docs/ENGINE.md: 3 ms at the most for 1.9 MB, 16 ms as part of the page). */
export const scripted: Run = async (id, text) => {
  (globalThis as { atlas?: unknown }).atlas ??= { region: (n: string, make: (e: unknown) => Region) => { MADE.set(n, make); } };
  const own = URL.createObjectURL(new Blob([text], { type: 'text/javascript' })), at = file(id), tried = (src: string) => new Promise<boolean>(done => { const s = document.createElement('script'), end = (ok: boolean) => { s.remove(); done(ok); }; s.onload = () => end(true); s.onerror = () => end(false); s.src = src; document.head.append(s); });
  /* a page with strict rules may refuse an address made in the page: then the file itself, and last as part of the page */ try { if (!(await tried(own)) && !(at && (await tried(at)))) { const s = document.createElement('script'); s.textContent = text; document.head.append(s); s.remove(); if (!MADE.has(id)) throw new Error('the script of ' + id + ' cannot be run'); } } finally { URL.revokeObjectURL(own); }
  const m = MADE.get(id); MADE.delete(id); if (!m) throw new Error('the script of ' + id + ' cannot be read'); return m;
};
/** Where a region's script lies as a file: nowhere, where everything is one file. */
const file = (id: string) => (typeof document === 'undefined' || !document.baseURI || document.getElementById('r-' + id) || !files[id] ? undefined : new URL(files[id].url, document.baseURI).href);

/**
 * The door: brings regions in and lets them go, by how far away the eye is. A region is fetched long before anybody can see its border; then its ground is laid (`Stream`), then its places are raised one by one, solids before what is seen, and people come last. Whatever that costs the page goes through the clock of the ground (`Stream.clock`).
 * A region that is missing or broken is never laid down: the ground ends there as it does everywhere else, its roads are shut (`gates`), and everything else goes on.
 */
export class Regions {
  /** everything that moves and takes people along; `movers.riders` is set by whoever knows who is there */ movers: Movers; /** what a save remembers of all regions, by name (`Here.keep`): the game puts the save's own here */ things: Record<string, number[]> = {};
  /** whoever keeps the stories that are played (`Tales`): set by the game */ story: { join(id: string, make: NonNullable<Region['side']>): void; leave(id: string): void } | null = null;
  /** What a region itself calls the spot at which one stands, as soon as its script is here. */ called(region: string, x: number, z: number, y?: number) { return this.all.find(h => h.head.id === region)?.region?.called?.(x, z, y) ?? null; }
  /** A place of a region, if it stands: for the region's own story. */ place(region: string, id: string): Here | undefined { const s = this.all.find(h => h.head.id === region)?.stands.find(s => s.id === id); return s?.state === 'here' ? s : undefined; }
  /** whether a region that comes `later` is open already (set by the game) */ may: (id: string) => boolean = () => true; private named = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
  /** The regions that are open and have something to tell about it. */ *news() { for (const h of this.all) if (h.head.news && h.state !== 'broken' && !this.closedTo(h)) yield { id: h.head.id, ...h.head.news }; }
  private closedTo(h: Held) { return !!h.head.later && !this.named.has(h.head.id) && !this.may(h.head.id); }
  private all: Held[]; /** while this says so nobody comes and nothing goes: a talk, a bout, a cut, a proof (set by the game) */ busy: () => boolean = () => false; private x = 0; private z = 0; private up: ((g: THREE.BufferGeometry) => number); private pending = 0; /** what has happened, for the tools */ log: string[] = [];
  constructor(private w: House, H: RegionHead[] = known(), private get: Get = fetched, private run: Run = scripted) {
    this.movers = new Movers(w.ph); this.all = H.map(head => ({ head, state: 'away', region: null, shared: null, stands: [], crowds: [], d: Infinity })); this.up = w.r ? uploader(w.r) : () => 0; /* its shader is made now, behind the loading picture, and not in the first frame that needs it */ if (w.r && H.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); this.up(g); g.dispose(); }
    if (w.stream) { w.stream.may = s => { const h = this.of(s); return !h || h.state === 'here'; }; w.stream.hold = () => this.busy(); }
  }
  /** What the ground has to know from the start: all sheets of all regions. Nothing if there is only the delta. */
  static beside(H: RegionHead[] = known()) { return H.length ? { sheets: Object.fromEntries(H.flatMap(h => h.sheets.map(s => [s.id, s.ground]))), early: Object.assign({}, ...H.map(h => h.early ?? {})) as Record<string, number> } : null; }
  private of(sheet: string) { return this.all.find(h => h.head.sheets.some(s => s.id === sheet)); }
  private get clock() { return this.w.stream!.clock; }

  /** The sheets one can be on just now. */
  sheets(): string[] { const S = new Set(['6,5']); for (const h of this.w.t.tiles?.held ?? []) S.add(h.t.sheet); return [...S]; }
  /** Whether one can stand there: ground, solids and houses are in place. Always so in the delta. */
  ready(x: number, z: number, r = 0): boolean { if (!this.w.t.ready(x, z, r)) return false; if (this.pending) for (const h of this.all) for (const s of h.stands) if (s.p.build && !s.p.later && s.state !== 'here' && s.state !== 'failed' && Math.hypot(x - s.p.at[0], z - s.p.at[1]) < s.p.r + r) return false; return true; }
  /** Where the drawn land of the region ends that one is in, or just before. */
  get ends(): Ends | null { for (const h of this.all) if (h.head.ends && h.d < 40 && (h.state === 'here' || h.state === 'going')) return (h.ends ??= new Ends(h.head.ends, h.head.sheets)); return null; }
  /** The land goes on: from now on it ends there instead, and other roads are barred. The region's own story says so, each time it comes (`Side`). */ reach(id: string, ends: End[], stops: RegionHead['stops']) { const h = this.all.find(h => h.head.id === id); if (!h || h.head.ends === ends) return; this.stops(h, false); h.head.ends = ends; h.head.stops = stops; h.ends = undefined; }
  /** A road that is shut, for whoever stands before it: what there is to read. */
  closed(x: number, z: number) { for (const h of this.all) for (const g of ((h.state === 'broken' || this.boards.has(h.head.id + ' shut') ? h.head.gates : h.state === 'here' ? h.head.stops : null) ?? []) as NonNullable<RegionHead['stops']>) { const [X, Z, , y] = g.at; if (Math.hypot(x - X, z - Z) < 9) return { x: X, y: (y ?? this.w.t.height(X, Z)) + 1.2, z: Z, r: 5, label: g.label ?? SHUT.label, text: g.text ?? SHUT.text }; } return null; }
  /** Indoors nothing of the open country is drawn. */ show(on: boolean) { this.open = on; for (const h of this.all) for (const s of h.stands) { s.stage.visible = on && !s.off; s.cellar.visible = !on; } } open = true;
  /** Doors in reach: into a room, or out of it again. */
  *doors(p: { x: number; y: number; z: number }): Generator<{ at: At; to: At; label: string }> { for (const h of this.all) for (const s of h.stands) if (s.state === 'here') for (const d of s.ways) for (const [at, to, label] of [[d.at, d.to, d.label ?? 'Go in'], [d.to, d.at, 'Go outside']] as const) if (Math.hypot(at[0] - p.x, at[1] - p.z) < 2.2 && Math.abs((at[3] ?? this.w.t.height(at[0], at[1])) - p.y) < 2) yield { at, to, label }; }
  /** For the tools: what is there. */
  get state() { return this.all.map(h => ({ id: h.head.id, state: h.state, why: h.why, places: Object.fromEntries(h.stands.map(s => [s.id, s.state])), people: h.crowds.filter(c => c.here).flatMap(c => c.people.map(p => p.id)) })); }

  /** Once a frame, with the place of the eye, before the ground is asked. */
  update(x: number, z: number) {
    if (!this.w.stream || !this.all.length) return; this.x = x; this.z = z; const busy = this.busy(); this.pending = 0;
    for (const h of this.all) {
      h.d = Math.min(...h.head.sheets.map(s => toSheet(s.id, x, z))); if (h.head.later) { const no = this.closedTo(h); if (h.state === 'away') this.shut(h, no && h.d < 620); if (no) { if (h.state === 'here' && h.d > 0 && !busy) this.go(h); if (h.state !== 'here') continue; } } if (h.state === 'away' && h.d < COME) this.come(h); if (h.state === 'here' && h.d > GO && !busy) this.go(h); if (h.state === 'broken' && h.d > GO) /* another try the next time */ { h.state = 'away'; h.why = undefined; this.shut(h, false); } else if (h.state === 'broken' && h.again && performance.now() > h.again && !busy) /* the line was dead, or the machine asleep: the bar stays until it has come */ { h.again = undefined; h.why = undefined; this.come(h); } if (h.state !== 'here') continue; if (h.head.stops) this.stops(h);
      for (const s of h.stands) { s.d = Math.hypot(x - s.p.at[0], z - s.p.at[1]) - s.p.r; const near = s.p.near ?? NEAR; if (s.state === 'away' && s.d < near) this.pending++; if (s.state === 'here' && s.d > near * FAR && !busy) this.raze(h, s); }
      /* ground first: a place is only asked for when no tile is missing any more, one at a time, the nearest first */ const next = h.stands.filter(s => s.state === 'away' && s.d < (s.p.near ?? NEAR)).sort((a, b) => a.d - b.d)[0], work = h.stands.filter(s => s.state === 'asked' || s.state === 'raising').length; this.pending += work; if (next && !work && !this.w.stream.missing) this.raise(h, next);
      for (const c of h.crowds) { const there = !!this.w.t.tiles?.has(...c.tile) && (!c.stand || c.stand.state === 'here'); if (there && !c.here && !busy) this.join(c); if (!there && c.here && !busy) /* their ground has gone from under them */ { this.part(c); break; } }
    }
  }
  /** Whoever is played, for whatever moves (the game says it once). */ me: Rider | null = null; private stepped = false;
  /** One step of the world for what moves in a region. It belongs before anybody walks, so the game calls it at the start of a frame; where nobody has, `late` makes up for it. */
  step(dt: number, who: { x: number; y: number; z: number }) { this.stepped = true; this.movers.step(() => { for (const h of this.all) for (const s of h.stands) if (s.state === 'here') s.life?.step?.(dt, who); }); for (const h of this.all) for (const s of h.stands) s.pools?.update(); }
  late(dt: number, who: { x: number; y: number; z: number }) { if (!this.stepped) this.step(dt, who); this.stepped = false; }
  /** Once a frame: how it is looked at. */
  look(eye: Sight, sun: THREE.Vector3) { for (const h of this.all) for (const s of h.stands) if (s.state === 'here') { s.life?.look?.(eye, sun); if (s.stage.visible) { s.copies?.look(eye, sun); s.weirs?.look(); } } }

  // ── coming ──
  private come(h: Held) {
    const id = h.head.id, me = this; h.state = 'fetched'; this.log.push(id + ' is fetched'); let text = '';
    this.get(id).then(t => this.run(id, (text = t))).then(make => { if (h.state !== 'fetched') return; h.state = 'opening'; this.clock.add(id, (function* (): Job {
      try {
        const R = make(engine); if (R.id !== id) throw new Error(`the script of ${id} brings ${R.id}`); h.region = R; yield; for (const [n, p] of Object.entries(R.packs ?? {})) yield* addingPack(n, p); Object.assign(ROOFS, R.roofs); Object.assign(TALK, R.talk); GUESTS.push(...R.people.flatMap(p => p.who ?? [])); MORE.pages.push(...R.pages); MORE.lm.push(...R.landmarks ?? []); yield; h.shared = R.open?.(); if (R.side) me.story?.join(id, R.side); yield;
        h.stands = R.places.map(p => new Stand(me.w, h, p, me)); h.crowds = me.crowds(h); yield;
      } catch (e) { me.break(h, e); return; }
      me.w.stream!.bring(h.region!, text, h.head.sheets.map(s => s.id), file(h.head.id)).then(() => { if (h.state === 'opening') { h.state = 'here'; h.wait = undefined; me.shut(h, false); me.log.push(id + ' is open'); } }, e => me.break(h, e));
    })(), 1, 'open'); }).catch(e => this.break(h, e));
  }
  private crowds(h: Held): Crowd[] { const M = new Map<string, Crowd>(); for (const p of h.region!.people) { const [x, z] = p.at, a = tileAt(x), b = tileAt(z), s = h.stands.filter(s => s.p.build && !s.p.later && !s.p.instead && Math.hypot(x - s.p.at[0], z - s.p.at[1]) < s.p.r).sort((q, r) => q.p.r - r.p.r)[0] ?? null, owner = `${h.head.id}/${s?.id ?? ''}/${sheetOf(a, b)}/${within(a)},${within(b)}`; let c = M.get(owner); if (!c) M.set(owner, (c = { owner, tile: [a, b], stand: s, people: [], here: false })); c.people.push(p); } return [...M.values()]; }
  private raise(h: Held, s: Stand) {
    const me = this; s.state = 'asked'; this.w.stream!.build(h.head.id, s.id).then(b => {
      if (s.state !== 'asked') return; s.state = 'raising'; const w = this.w, stand = s, part = function* (): Job { try { yield* s.raise(b, me.up); } catch (e) { me.miss(h, s, e); return; } const on = () => { if (stand.state !== 'raising') return; me.clock.add(s.owner, (function* (): Job { w.sc.add(stand.stage); stand.stage.visible = me.open; if (stand.cellar.children.length) w.sc.add(stand.cellar); stand.cellar.visible = !me.open; if (stand.pools) { w.water!.group.add(stand.pools.mesh); stand.pools.mesh.updateMatrixWorld(true); } stand.stage.updateMatrixWorld(true); yield; stand.state = 'here'; me.stead(h); me.log.push(`${s.owner} stands`); })(), 2, 'show'); }; /* new kinds of surface are made ready beside the game, before anything of them is seen */ if (!w.r) { on(); return; } const kids = [...stand.stage.children], apart = w.r.extensions.has('KHR_parallel_shader_compile'), made: Promise<unknown>[] = []; const L: THREE.Mesh[] = [], kinds = new Set<string>(), ready = (l: THREE.Mesh[]) => { const few = { traverse: (f: (o: THREE.Object3D) => void) => l.forEach(f), traverseVisible: () => {} } as unknown as THREE.Object3D; if (apart) made.push(w.r!.compileAsync(few, w.cam, w.sc)); else w.r!.compile(few, w.cam, w.sc); }; for (const k of kids) k.traverse(o => { if ((o as THREE.Mesh).material) L.push(o as THREE.Mesh); }); /* a kind of surface that may be new to the card goes alone, the others a dozen at a time: a crowd has a hundred of them */ let rest: THREE.Mesh[] = []; for (const m of L) { const I = m as THREE.InstancedMesh, kind = [m.material].flat().map(q => q.type + q.customProgramCacheKey() + q.vertexColors + q.transparent + q.alphaTest).join() + !!I.isInstancedMesh + !!I.instanceColor + !!(m as THREE.SkinnedMesh).isSkinnedMesh + m.receiveShadow; if (!kinds.has(kind)) { kinds.add(kind); yield; ready([m]); } else if (rest.push(m) > 11) { yield; ready(rest); rest = []; } } if (rest.length) { yield; ready(rest); } if (made.length) Promise.all(made).then(on, on); else on(); };
      this.clock.add(s.owner, part(), 2, 'raise'); }, e => { if (s.state === 'asked') this.miss(h, s, e); });
  }
  private join(c: Crowd) { c.here = true; const me = this; this.clock.add(c.owner, (function* (): Job { const r = me.w.actors?.join?.(c.owner, c.people); if (r) yield* r; me.log.push(`${c.owner}: ${c.people.length} people`); })(), 3, 'join'); }

  // ── going ──
  private part(c: Crowd) { if (!c.here) return; c.here = false; this.clock.drop(c.owner); const r = this.w.actors?.leave?.(c.owner); if (r) for (const _ of r); }
  private *down(h: Held, s: Stand): Job { for (const c of h.crowds) if (c.stand === s) { this.part(c); yield; } yield* s.raze(); }
  /** What stands for another place steps aside for it, and comes back before that one goes. */
  private stead(h: Held) { for (const s of h.stands) if (s.p.instead) s.aside(h.stands.some(q => q.id === s.p.instead && q.state === 'here')); }
  private raze(h: Held, s: Stand, then: Stand['state'] = 'away') { this.clock.drop(s.owner); s.state = 'going'; this.stead(h); const me = this; this.clock.add(s.owner, (function* (): Job { yield* me.down(h, s); s.state = then; me.log.push(`${s.owner} has gone`); })(), 0, 'raze'); }
  /** All of a region, in steps: people, places, ground, and at last what the engine kept of it in its tables. */
  private go(h: Held, then: Held['state'] = 'away', why?: string) {
    const id = h.head.id, me = this, R = h.region; h.state = 'going'; this.stops(h, false); this.clock.drop(id); for (const s of h.stands) { this.clock.drop(s.owner); s.state = 'going'; }
    this.clock.add(id, (function* (): Job {
      for (const c of h.crowds) { me.part(c); yield; } for (const s of h.stands) { yield* s.raze(); yield; } h.stands = []; h.crowds = []; me.w.stream!.leave(id); yield;
      if (R) { if (R.side) me.story?.leave(id); R.close?.(); for (const n in R.packs) dropPack(n); for (const n in R.roofs) delete ROOFS[n]; for (const n in R.talk) delete TALK[n]; const out = <T>(L: T[], own: T[]) => { for (const q of own) { const i = L.indexOf(q); if (i >= 0) L.splice(i, 1); } }; out(GUESTS, R.people.flatMap(p => p.who ?? [])); out(MORE.pages, R.pages); out(MORE.lm, R.landmarks ?? []); }
      h.region = null; h.shared = null; h.state = then; h.why = why; me.log.push(`${id} has gone`); if (then === 'broken') me.shut(h, true);
    })(), 0, 'leave');
  }

  // ── when something is wrong ──
  /** A region that cannot be had: everything of it that is there goes again, and its roads are shut. The player is told by a board at the road, the builder by a line in the console. */
  private break(h: Held, e: unknown) { if (h.state === 'going' || h.state === 'broken') return; const why = String((e as Error)?.message ?? e); console.warn(`region ${h.head.id}: ${why}`); this.log.push(`${h.head.id} is broken: ${why}`); if (h.region) this.go(h, 'broken', why); else { h.state = 'broken'; h.why = why; this.shut(h, true); h.again = performance.now() + (h.wait = Math.min(60000, (h.wait ?? 7500) * 2)); } }
  /** A place that cannot be built. Whoever is not on the region's ground yet finds the road shut; whoever is there already keeps the ground and misses the place. */
  private miss(h: Held, s: Stand, e: unknown) { if (h.d > 0) { this.break(h, e); return; } console.warn(`place ${s.owner}: ${String((e as Error)?.message ?? e)}`); this.log.push(`${s.owner} is missing`); this.raze(h, s, 'failed'); }
  private boards = new Map<string, () => void>();
  /** Puts a bar with a board across every road into a region, or takes it away again. */
  private shut(h: Held, on: boolean) { this.bar(h.head.id + ' shut', on ? h.head.gates : undefined); }
  /** The bars across its roads that go on into land that is not drawn: each comes when its ground has, and goes when nobody can see it. */
  private stops(h: Held, on = true) { h.head.stops?.forEach((q, i) => { if (q.text) return; const name = `${h.head.id} stop ${i}`, [x, z] = q.at, d = Math.hypot(x - this.x, z - this.z), has = this.boards.has(name); if (has ? !on || d > 560 : on && d < 420 && this.w.t.ready(x, z, 6)) this.bar(name, has ? undefined : [q]); }); }
  private bar(name: string, L?: { at: At; wide: number }[]) {
    const was = this.boards.get(name); if (!L?.length) { was?.(); this.boards.delete(name); return; } if (was) return; const k = new Kit(this.w.t, this.w.ph, name), own = this.w.ph.owner; this.w.ph.owner = name;
    for (const { at: [x, z, yaw, y], wide } of L) { k.at(x, z, yaw ?? 0, y); const W = wide / 2, g = k.g; for (const s of [-1, 1]) { const b = k.gy(s * W, 0); g.cyl(0.13, 0.1, 1.5 - b + 0.4, 7, 0x5a4334, s * W, b - 0.4, 0); k.colCyl(0.16, 1.5, s * W, b, 0); g.cyl(0.09, 0.09, 0.9, 6, 0x5a4334, s * W, b - 0.1, 0.55); } g.beam([-W - 0.3, 1.0, 0], [W + 0.3, 1.12, 0], 0.13, 0x7a5a42, 0.15); g.beam([-W - 0.2, 0.55, 0.06], [W + 0.2, 0.48, 0.06], 0.1, 0x6a4e3a, 0.12); k.col(wide + 0.6, 1.2, 0.3, 0, 0, 0, { climb: false }); g.box(1.5, 0.72, 0.06, 0xb99a6a, 0, 0.72, -0.12); for (const [q, w] of [[0.58, 1.1], [0.42, 1.24], [0.26, 0.8]]) g.box(w, 0.045, 0.02, 0x4a3a30, (w - 1.24) / 2, 0.72 + q, -0.155); }
    this.w.ph.owner = own; const g = k.mesh(); this.w.place(name, k, g); this.boards.set(name, () => { this.w.unplace(name); k.drop(g); this.w.ph.drop(name); });
  }
}

/** Sends one buffer after the other to the card before anything of it is shown, so that no frame has to take a whole village at once: each is drawn once, into a picture of one pixel. Gives back how many bytes went. */
function uploader(r: THREE.WebGLRenderer) {
  const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(), m = new THREE.Mesh(undefined, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false })), to = new THREE.WebGLRenderTarget(1, 1); m.frustumCulled = false; sc.add(m);
  return (g: THREE.BufferGeometry) => { let n = 0; for (const k in g.attributes) { const a = g.attributes[k] as THREE.BufferAttribute & { data?: THREE.InterleavedBuffer }; n += (a.data?.array ?? a.array).byteLength; } const was = r.getRenderTarget(), { start, count } = g.drawRange, auto = r.shadowMap.autoUpdate; g.setDrawRange(start, 3); m.geometry = g; r.shadowMap.autoUpdate = false; r.setRenderTarget(to); r.render(sc, cam); r.setRenderTarget(was); r.shadowMap.autoUpdate = auto; g.setDrawRange(start, count); m.geometry = NONE; return n; };
}
const NONE = new THREE.BufferGeometry();
