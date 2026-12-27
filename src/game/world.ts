import { hedge } from '../render/hedge';
import { fires as flames } from '../render/smoke';
import { TU } from './tuning';
import * as THREE from 'three';
import { Sight } from '../render/field';
import { clamp, damp } from '../core/math';
import { castPlain, Kit } from '../models/kit';
import { FIRES, SHIP } from '../models/places'; import { type House, Regions } from '../regions'; import type { Rider } from '../world/movers'; import { Rivers } from '../render/pools'; import { DELTA } from '../regions/delta';
import { Flora, Grass } from '../render/flora';
import { mixPaint, U } from '../render/ink';
import { lampMap, LampWindow } from '../render/lamps';
import { Post } from '../render/post';
import { Sky } from '../render/sky';
import { Fall } from '../render/fall';
import { bakeTextures, TerrainMesh } from '../render/terrainMesh';
import { Water, DIP, dipAt } from '../render/water';
import { Falls } from '../render/falls'; import { Specks } from '../render/specks';
import { BEHIND, HARP, outside, RING } from '../world/layout';
import { Physics } from '../world/physics';
import { Terrain } from '../world/terrain';
import { cover } from './herds'; import { Actors } from './actors';
import { Effects } from './effects';
import { Breeze } from './breeze'; import { breezeAt, tideAt } from './rules';
import type { Env } from './player';
import type { Save } from './state';

export { tideAt };
/** A person or a beast as somebody who is taken along. Where he wants to go, and where he belongs, come along if they are on the same deck: near him. */
/** What a room throws back, from above and from below. */ const ROOM = [new THREE.Color(0xffe6c4), new THREE.Color(0x9a7a58)], PALE = new THREE.Color(0xf3efe8);
const SEATS = new WeakMap<object, Rider>();
function aboard(a: { x: number; y: number; z: number; yaw: number; hx: number; hz: number; tx: number; tz: number; hy?: number; hyaw?: number }): Rider {
  let r = SEATS.get(a); if (!r) SEATS.set(a, (r = { get x() { return a.x; }, get y() { return a.y; }, get z() { return a.z; }, stands: true, carried(go, dy, turn) { const near = (x: number, z: number) => Math.hypot(x - a.x, z - a.z) < 2.5, home = near(a.hx, a.hz), goal = near(a.tx, a.tz); if (home) { [a.hx, a.hz] = go(a.hx, a.hz); if (a.hy !== undefined) a.hy += dy; if (a.hyaw !== undefined) a.hyaw += turn; } if (goal) [a.tx, a.tz] = go(a.tx, a.tz); [a.x, a.z] = go(a.x, a.z); a.y += dy; a.yaw += turn; } })); return r;
}

/** The delta: ground, weather, light, places and their consequences. */
export class World implements Env {
  /** the shade the hills throw over the land */ hills!: Fall; t = new Terrain(); ph!: Physics; sc = new THREE.Scene(); cam: THREE.PerspectiveCamera; r: THREE.WebGLRenderer; places!: Map<string, Kit>; mesh = new Map<string, THREE.Group>(); private kits = new Set<THREE.Object3D>(); flora!: Flora; grass!: Grass; ground!: TerrainMesh; sky!: Sky; water!: Water; falls!: Falls; post!: Post; fx!: Effects; actors!: Actors; air!: Breeze; tide = 0; hour = 7; lamps: { live?: boolean; /** it belongs to what this answer has left in the world */ of?: string; /** how strong, 1 is a street lantern */ k?: number; x: number; y: number; z: number; r: number; /** how far its light reaches, if not by its size */ d?: number }[] = []; private pool: THREE.PointLight[] = []; hand!: THREE.PointLight; scale = 1; lampOn = false; private poolT = 0; lampReach = 1; time = 0; canvas: HTMLCanvasElement; fires = new Set<number>();
  constructor() {
    this.r = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', stencil: false }); this.canvas = this.r.domElement; this.canvas.className = 'view'; this.canvas.tabIndex = 0; document.body.prepend(this.canvas); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.info.autoReset = false; castPlain(this.r); this.cam = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.12, 2400);
  }
  *build(): Generator<[number, string]> {
    yield [0.08, 'Pressing the hills flat, then not']; mixPaint(); bakeTextures(this.t); this.ph = new Physics(this.t); U.uRingY.value = this.t.height(RING.x, RING.z); yield [0.2, 'Raising the towns']; this.places = new Map(); for (const p of DELTA.places) p.build!(n => { const k = new Kit(this.t, this.ph, n); this.places.set(n, k); return k; }, { t: this.t, ph: this.ph }); { const m = U.uMat.value as THREE.DataTexture, d = m.image.data as Uint8Array; for (const k of this.places.values()) for (const c of k.cols) for (const i of this.t.unsow(c.x, c.z, Math.hypot(c.hw, c.hd) + 0.8)) d[i * 4 + 1] = this.t.field[i] * 255; } for (const [n, k] of this.places) { const m = k.mesh(); if (k.green.length) m.add(hedge(k.green, k.mid)); if (k.burn.length) m.add(flames(k.burn.map(([x, y, z, s]) => ({ x: x - k.mid.x, y, z: z - k.mid.z, s })), { x: 0, z: 0 })); this.mesh.set(n, m); this.kits.add(m); this.sc.add(m); for (const [x, y, z, r] of k.lamps) if (!n.includes(':') && n !== 'past') this.lamps.push({ x, y, z, r, ...(Math.hypot(x - RING.x, z - RING.z) < 17 ? { d: 14 } : {}) }); } lampMap(this.lamps);
    yield [0.42, 'Planting']; this.flora = new Flora(this.t, this.ph); for (const c of this.places.get('ringside')!.cols) this.ph.add(c); this.grass = new Grass(this.t); this.sc.add(this.flora.group, this.grass.mesh); yield [0.58, 'Filling the river']; this.ground = new TerrainMesh(this.t, Regions.beside()); this.sky = new Sky(this.sc); this.hills = new Fall(this.r); this.water = new Water(this.t); this.falls = new Falls(this.t); Falls.solids(this.ph, this.t); this.sc.add(this.ground.group, this.water.group, this.falls.group); this.post = new Post(this.r, 640, 360, 4);
    yield [0.7, 'Waking everyone up']; this.fx = new Effects(this.ph); this.actors = new Actors(this.ph); for (const c of this.actors.beasts) if (c.kind === 'lanterncrab') /* it carries its lamp with it */ this.lamps.push({ get x() { return c.x; }, get y() { return c.y + 0.55; }, get z() { return c.z; }, r: 0.1, live: true, k: 0.28 }); this.actors.herds.lvl = (x, z, s) => this.level(x, z, s); this.actors.herds.sea = () => this.tide; this.actors.herds.settle(cover(this.flora), 0.82); this.sc.add(this.fx.group, this.actors.group); for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffa95a, 0, 17, 1.6); this.pool.push(l); this.sc.add(l); } this.hand = new THREE.PointLight(0xffc27a, 0, 20, 1.5); this.sc.add(this.hand);
    for (const [x, z] of FIRES) this.fx.statics.push({ x, z, y: this.t.height(x, z), r: 2.6, h: 30, life: 1e9, k: 7.5 }); this.fx.statics.push({ x: 412, z: -380, y: this.t.height(412, -380) + 10, r: 5, h: 60, life: 1e9, k: 10 }, { x: -520, z: 292, y: this.t.height(-520, 292), r: 5, h: 70, life: 1e9, k: 10 }, { x: 30, z: -214, y: 17, r: 9, h: 62, life: 1e9, k: 10 }, { x: 78, z: -446, y: 33, r: 9, h: 70, life: 1e9, k: 10 }); for (let i = 0; i < 6; i++) { const a = 0.5 + i * 1.25, R = 104 - i * 9; this.fx.statics.push({ x: HARP.x + Math.cos(a) * R, z: HARP.z + Math.sin(a) * R, y: 34 + i * 14, r: 8, h: 56, life: 1e9, k: 10 }); }
    this.regions = this.door(); if (this.ground.stream) this.lampsAt = new LampWindow(this.lamps, this.r); this.air = new Breeze([...FIRES.map(([x, z]) => ({ x, z, y: this.t.height(x, z) + 0.5, size: 1 })), { x: -520, z: 292, y: this.t.height(-520, 292) + 1, size: 1.7, roll: 0.8 }], this.t, this.lamps); this.sc.add(this.air.group);
    this.resize();
  }
  resize(q = this.scale) { this.scale = q; const w = innerWidth, h = innerHeight; this.r.setPixelRatio(q); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.post?.resize(Math.max(2, Math.round(w * q)), Math.max(2, Math.round(h * q))); }
  /** Moored boats ride the tide, and so does whoever stands on one. */
  private rode = 0; private afloat() { const m = this.mesh.get('afloat'), k = this.places.get('afloat'), d = this.tide - this.rode; if (!m || !k || Math.abs(d) < 0.004) return; this.rode = this.tide; m.position.y = this.tide; m.updateMatrixWorld(true); for (const c of k.cols) { c.y0 += d; c.y1 += d; } }
  level(x: number, z: number, sea = this.tide) { const f = this.t.fresh(x, z); return f > 0.25 ? f : DIP.k ? sea - dipAt(x, z) : sea; }
  column(x: number, y: number, z: number) { return this.fx.column(x, y, z); }
  updraft(x: number, y: number, z: number) { let u = this.fx.updraft(x, y, z); const h = this.t.height(x, z); if (y - h < 34) { const n = this.t.normal(x, z, 6), w = this.breeze(); u = Math.max(u, clamp(-(n[0] * w[0] + n[2] * w[1]) * 1.6, 0, 3.4) * clamp((36 - (y - h)) / 20)); } return u; }
  private breeze() { return breezeAt(this.time); }
  /** The glider's ceiling lies as high over high land as over the delta. */
  ceiling(x: number, z: number) { return TU.skyTop + this.t.lift(x, z); }
  wind(x: number, y: number, z: number): [number, number, number] { const b = this.breeze(), k = clamp((y - this.t.lift(x, z)) / 90, 0.15, 1); return [b[0] * k, 0, b[1] * k]; }
  setKit(n: string, on: boolean) { const k = this.places.get(n), m = this.mesh.get(n); if (k && m) { k.setOn(m, on); if (m.userData.was !== undefined) { m.userData.was = on; m.visible = false; } } }
  /** Show what the player's choices have done to each place. */
  consequences(s: Save) { this.actors?.pages(s.pages); for (const n of this.places.keys()) if (n.includes(':')) { const [p, c] = n.split(':'); this.setKit(n, s.pages[p] === c); } for (let i = this.lamps.length; i--; ) if (this.lamps[i].of) this.lamps.splice(i, 1); for (const [n, k] of this.places) if (n.includes(':') && this.mesh.get(n)!.visible) for (const [x, y, z, r] of k.lamps) this.lamps.push({ x, y, z, r, live: true, of: n }); this.setKit('past', false); this.setKit('stakes', s.pages.terns === undefined || s.pages.terns === 'publish'); this.setKit('harbour:war', !s.pages.harbour || s.pages.harbour === 'publish'); }
  /** How finely everything is drawn for the eye as it is now, right before the picture is taken: a cut may have moved it since the last step. In a bout no shade falls into the ring from what is only its backdrop. */
  private lens = new Sight(0, 0); private toSun = new THREE.Vector3();
  private specks = new Specks(); private choose() { this.sky.before(this.cam); const c = this.cam.position, out = outside(c.x, c.z) > 0, dark = U.uFore.value >= 0.02, E = this.lens.set(this.cam), S = this.toSun.copy(this.sky.sun.position).sub(this.sky.sun.target.position).normalize(); for (const [n, k] of this.places) { const g = this.mesh.get(n)!; if (this.room(n)) g.visible = this.ph.indoor && (!this.inside || n === this.inside); else if (!n.includes('/')) k.behind(g, out && k.off(c.x - g.position.x, c.z - g.position.z) > BEHIND); if (g.visible) k.view(c.x - g.position.x, c.y - g.position.y, c.z - g.position.z, dark && n === 'ringside', E, S); } this.regions.look(E, S); this.specks.look(this.sc, this.cam, out, o => o === this.flora.group || o === this.ground.group || o === this.fx.group || this.kits.has(o)); if (!this.ph.indoor) { this.flora.look(this.cam, this.sky.sun); this.grass.look(this.cam); } }
  update(dt: number, me: { x: number; y: number; z: number; speed: number }, talking = '', still = false) {
    this.time += dt; const c = this.cam.position; U.uTime.value = this.time; U.uCam.at.copy(c); this.air.update(dt, this.time, c, me); U.uIndoor.value = this.ph.indoor ? 1 : 0; this.tide = tideAt(this.hour); this.afloat(); this.water.update(this.tide, me); this.regions.update(c.x, c.z); this.ground.update(c.x, c.z); this.regions.late(dt, me); this.grass.foot(me.x, me.y, me.z); this.sky.set(this.hour, new THREE.Vector3(me.x, me.y, me.z), 1 - this.inkSky, dt); U.uPlain.value = this.inside ? this.plain : 0; if (this.inside) { /* under a roof the light has been round the walls and the wood: warm in the evening, and by night only a little less blue */ const h = this.sky.hemi, k = 0.75 - 0.5 * (U.uNight.value as number); h.color.lerp(ROOM[0], k); h.groundColor.lerp(ROOM[1], k); if (this.plain > 0.01) { h.color.lerp(PALE, 0.6 * this.plain); this.sky.sun.color.lerp(PALE, 0.62 * this.plain); this.sky.sun.intensity *= 1 - 0.16 * this.plain; U.uSunCol.value.copy(this.sky.sun.color); } U.uLow.value = U.uGraze.value = 0; /* no low sun reaches the walls in here: what it does is painted by the windows */ } this.actors.hold = still; this.actors.herds.lamp = this.lampOn; this.actors.update(dt, this.time, c, me, talking, still); this.actors.pump(); this.fx.update(dt, me.x, me.z, this.time); this.water.under(this.fx.breath.backed || this.fx.blast.backed); this.outdoor(!this.ph.indoor);
    const N = this.ph.indoor ? 1 : Math.min(1, U.uNight.value * 2.6); if ((this.poolT -= dt) < 0) { this.poolT = 0.4; if (this.ground.stream) this.lampsAt?.update(c.x, c.z, this.ground.stream.clock); if (N > 0.05) { const L = this.lamps.map(l => ({ l, d: Math.hypot(l.x - me.x, l.y - me.y, l.z - me.z) - l.r * 10 })).sort((a, b) => a.d - b.d); const used: typeof this.lamps = []; for (const q of L) { if (used.length >= 3 || q.d > 60) break; if (used.every(u => Math.hypot(u.x - q.l.x, u.z - q.l.z) > 6)) used.push(q.l); } this.pool.forEach((p, i) => { p.userData.t = used[i]; }); } } for (const p of this.pool) { const l = p.userData.t as (typeof this.lamps)[0] | undefined; const at = l && (l.live ? p.userData.on === l : Math.hypot(p.position.x - l.x, p.position.z - l.z) < 0.1); if (l && (at ? l.live : p.intensity < 0.3)) { p.position.set(l.x, l.y, l.z); p.userData.on = l; } p.intensity = damp(p.intensity, l && at ? N * (16 + l.r * 14) * (l.k ?? 1) : 0, this.snap > 0 ? 400 : at ? 4 : 12, dt); p.distance = l ? (l.k ? (l.live && l.d) || 6 : l.d ?? 15 + l.r * 14) : 15; } if (this.snap > 0) this.snap--; U.uLampOn.value = this.ph.indoor ? 0 : N;
    this.hand.intensity = damp(this.hand.intensity, this.lampOn ? 5.5 * (0.35 + 0.65 * N) : 0, 6, dt); this.hand.distance = 17 * this.lampReach;
  }
  private lampsAt: LampWindow | null = null; /** What comes and goes beside the delta (`src/regions`). */ regions!: Regions;
  /** Everybody who can be taken along by something that moves: whoever is played, people, beasts. */
  private *afoot(): Generator<Rider> { if (this.regions.me) yield this.regions.me; for (const a of this.actors.list) if (!a.hide && !a.indoor) yield aboard(a); for (const c of this.actors.beasts) if (!c.fly) yield aboard(c); }
  private door() {
    const put = <T>(L: T[], q: T) => { L.push(q); return () => { const i = L.indexOf(q); if (i >= 0) L.splice(i, 1); }; };
    const R = new Regions({ water: this.water, t: this.t, ph: this.ph, sc: this.sc, cam: this.cam, r: this.r, stream: this.ground.stream, actors: this.actors as unknown as House['actors'], lamp: l => put(this.lamps, l), updraft: u => put(this.fx.statics, { ...u, life: 1e9 }),
      place: (n, k, g) => { this.places.set(n, k); this.mesh.set(n, g); this.kits.add(g); this.sc.add(g); g.updateMatrixWorld(true); if (!this.out && !k.deep) { g.userData.was = true; g.visible = false; } }, unplace: n => { const g = this.mesh.get(n); this.places.delete(n); this.mesh.delete(n); if (g) this.kits.delete(g); } }); R.movers.riders = () => this.afoot(); if (this.ground.stream) new Rivers(this.ground.stream, this.t, this.water.group, this.water.mat); return R;
  }
  inkSky = 0;
  /** A room under a house of the delta (houses.ts), and the one somebody is in: then no other is drawn. */ inside = ''; bring(n: string, k: Kit, g: THREE.Group) { this.places.set(n, k); this.mesh.set(n, g); this.kits.add(g); g.visible = false; this.sc.add(g); g.updateMatrixWorld(true); }
  private snap = 0; /** The lamps of where one is now, at once: behind a door nobody waits for the light. */ relight() { this.poolT = 0; this.snap = 4; for (const p of this.pool) { p.intensity = 0; p.userData.t = p.userData.on = undefined; } }
  unbring(n: string, k: Kit) { const g = this.mesh.get(n); this.places.delete(n); this.mesh.delete(n); if (g) { this.kits.delete(g); k.drop(g); } }
  /** How much of its warmth the light in a room gives up, 0 to 1: for whoever looks at their own hands from close by. */ plain = 0;
  /** Seen only by whoever is indoors: the tunnel, and the rooms of a region. */ private room(n: string) { return n === 'tunnel' || !!this.places.get(n)?.deep; }
  private out = true; private outdoor(b: boolean) { if (b === this.out) return; this.out = b; for (const g of [this.air.group, this.flora.group, this.grass.mesh, this.ground.group, this.water.group]) g.visible = b; for (const [n, g] of this.mesh) if (this.room(n)) continue; else if (!b) { g.userData.was = g.visible; g.visible = false; } else if (g.userData.was !== undefined) { g.visible = g.userData.was; delete g.userData.was; } this.regions?.show(b); this.sky.sun.visible = b; }
  render() { this.r.info.reset(); this.choose(); this.fx.surface.flush(this.r, this.sc, o => o === this.flora.group || o === this.ground.group || this.kits.has(o), this.fx.group); { const c = this.cam.position; this.hills.update(c.x, c.y, c.z, this.ph.indoor ? 0 : 1 - U.uFore.value); this.post.sun = this.sky.sun; } this.post.render(this.sc, this.cam); }
}
export { FIRES, SHIP };
