// The stage for Breadwater: the game's own renderer, light, ink and hero round the place code of src/regions/stair/places. Opened by shots.mjs and, as one file, by the owner (build.mjs). Not part of the game: the ground (land.ts) and the loop here stand in for the engine.
import * as THREE from 'three';
import { clamp, damp, wrapAngle } from '../../src/core/math';
import { Input } from '../../src/core/input';
import { aim, RIM, root, shift, WIN, HAVE, settle } from '../../src/core/origin';
import { PLAYER } from '../../src/data/cast';
import { Effects } from '../../src/game/effects';
import { TU } from '../../src/game/tuning';
import { thinNow } from '../../src/models/far';
import { castPlain, type Kit } from '../../src/models/kit';
import { fly, gliderMesh } from '../../src/models/glider';
import { animate, GLIDER, person, type Pose, type Rig } from '../../src/models/people';
import { calm } from '../../src/regions/stair/parts';
import { TONE } from '../../src/regions/stair/places/city';
import { smoke } from '../../src/regions/stair/places/smoke';
import { Folk } from '../../src/regions/stair/places/folkshow';
import { open as people, PEOPLE } from '../../src/regions/stair/people';
import { Waterfalls } from '../../src/regions/stair/places/falls';
import { FRAMES } from '../../src/regions/stair/places/plan';
import { fires } from '../../src/regions/stair/places/fires';
import { Tiling } from '../../src/regions/stair/places/tiles';
import { Town } from '../../src/regions/stair/places/town';
import { mixPaint, U } from '../../src/render/ink';
import { Sight } from '../../src/render/field';
import { lampMap } from '../../src/render/lamps';
import { Post } from '../../src/render/post';
import { Sky } from '../../src/render/sky';
import { bakeTextures, TerrainMesh } from '../../src/render/terrainMesh';
import { Grass } from '../../src/render/flora';
import { Water } from '../../src/render/water';
import { HALF } from '../../src/world/layout';
import { CELL, N } from '../../src/world/terrain';
import { ground, MID, RACE } from './land';
import { hills, Plants } from './plants';
import { Play } from './play';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), STEP = 1 / 120;
export class Stage {
  r: THREE.WebGLRenderer; sc = new THREE.Scene(); cam: THREE.PerspectiveCamera; sky!: Sky; post!: Post; play!: Play; fx!: Effects; inp!: Input; water!: Water; land!: TerrainMesh; far!: THREE.Mesh; town!: Town; tiling!: Tiling; plants!: Plants; grass!: Grass; smoke!: THREE.Mesh; folk!: Folk; falls!: Waterfalls; rig!: Rig; glider!: THREE.Group; kits: { k: Kit; m: THREE.Group; room: boolean }[] = []; pools: { m: THREE.Mesh; of: number; chamber: boolean }[] = []; hour = 12; time = 0; yaw = 0; pitch = -0.12; dist = 5; aim = V(0, 0, -1); private acc = 0; private lens = new Sight(0, 0); /** a lens that is set down by hand, and nobody's */ held: { p: THREE.Vector3; l: THREE.Vector3; f: number } | null = null; stop = false; grey = false; lamps: { x: number; y: number; z: number; r: number }[] = []; private pool: THREE.PointLight[] = []; private poolT = 0; tasks: ((dt: number) => void)[] = []; made: [string, number][] = [];
  constructor(canvasIn: HTMLElement) {
    this.r = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', stencil: false }); const c = this.r.domElement; c.className = 'view'; c.tabIndex = 0; canvasIn.prepend(c); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.info.autoReset = false; castPlain(this.r); this.cam = new THREE.PerspectiveCamera(60, 1, 0.12, 2400); this.inp = new Input(c);
  }
  /** Everything is made in pieces, so that the page can say how far it is. */
  async open(say: (k: number, t: string) => void | Promise<void> = () => {}) {
    let t0 = performance.now(); const did = (n: string) => { this.made.push([n, Math.round(performance.now() - t0)]); t0 = performance.now(); };
    await say(0.05, 'Cutting the steps'); root(this.sc, this.cam); shift(0, -1280); for (const w of [WIN.delta, WIN.land, WIN.survey, WIN.lamps, HAVE]) { w.x = MID.x; w.z = MID.z; } settle(); RIM.x0 = RIM.z0 = -Infinity; RIM.x1 = RIM.z1 = Infinity; U.uColorAll.value = 1; mixPaint(); this.sky = new Sky(this.sc); did('light');
    this.play = await Play.open(ph => (this.fx = new Effects(ph)), true); did('place and solids'); await say(0.35, 'Letting the water in'); const T = this.play.land; this.bed(); this.water = new Water(T as any); this.water.group.clear(); this.pour(); this.falls = new Waterfalls(this.play.place.falls, { x: FRAMES[3].b.x, z: FRAMES[3].b.z }); this.sc.add(this.water.group, this.falls.mesh); did('water');
    await say(0.5, 'Raising the hills'); this.land = new TerrainMesh(T as any); this.land.group.position.set(MID.x, 0, MID.z); this.sc.add(this.land.group); this.hills(); did('ground');
    await say(0.6, 'Building the houses'); for (const [n, k] of this.play.place.kits) { const m = calm(k.mesh()); this.kits.push({ k, m, room: n.endsWith('room') }); this.sc.add(m); } for (const v of this.play.place.movers) { v.mesh = calm(v.k.mesh()); v.show(); this.sc.add(v.mesh); } did('walls'); this.town = new Town(this.play.place.houses, { x: FRAMES[3].b.x, z: FRAMES[3].b.z }, i => TONE[this.play.place.basinOf[i]].wash); this.tiling = new Tiling(this.play.place.tiles, { x: FRAMES[3].b.x, z: FRAMES[3].b.z }); this.sc.add(this.town.group, this.tiling.group); did('houses');
    this.lamps = this.play.place.lamps.map(([x, y, z, r]) => ({ x, y, z, r })); this.light(); for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffa95a, 0, 17, 1.6); this.pool.push(l); this.sc.add(l); } this.sc.add(this.fx.group);
    await say(0.7, 'Planting trees'); this.plants = new Plants([...this.play.place.plants, ...hills(T)], this.play.ph); this.grass = new Grass(26000, T as any); this.smoke = smoke(this.play.place.smoke, { x: FRAMES[3].b.x, z: FRAMES[3].b.z }); this.sc.add(fires(this.play.place.fires, { x: FRAMES[3].b.x, z: FRAMES[3].b.z }), this.plants.group, this.grass.mesh, this.smoke); did('plants'); people(); this.folk = new Folk({ lit: (x, y, z) => { const d = U.uSunDir.value; return this.play.ph.ray(x, y, z, d.x, d.y, d.z, 26, 0.6) < 26 ? 0 : 1; }, level: () => this.play.locks.level(4), land: y => (x, z, up = 0.2) => this.play.ph.ground(x, z, y, up).y, now: () => this.play.t }, { x: FRAMES[3].b.x, z: FRAMES[3].b.z }, Object.fromEntries(PEOPLE.map(w => [w.id, w.look]))); this.sc.add(this.folk.group);
    await say(0.8, 'Waking everyone up'); this.rig = person(PLAYER); this.sc.add(this.rig.root); this.rig.root.rotation.order = 'YXZ'; this.fx.breath.hands = [this.rig.hL, this.rig.hR]; this.fx.breath.feet = [this.rig.tL, this.rig.tR, this.rig.root]; this.fx.me = this.rig; this.glider = gliderMesh((x, z) => T.height(x, z)); this.glider.position.set(...GLIDER); this.glider.visible = false; this.rig.root.add(this.glider); did('hero');
    this.post = new Post(this.r, 640, 360, 4); this.resize(1); addEventListener('resize', () => this.resize()); this.stand('quay'); did('rest');
  }
  light() { lampMap(this.lamps.map(l => ({ ...l, x: l.x - MID.x, z: l.z - MID.z }))); }
  /** The picture of the ground that water and grass read. Under the city it holds the beds of the basins, not the hollow the walls stand in. */
  private bed() {
    const T = this.play.land, h = T.h.slice(), path = T.path.slice(), pools = this.play.place.pools.filter(p => !p.chamber), K = [...FRAMES.map(f => ({ f, hw: f.b.wide / 2, hl: f.b.len / 2 }))]; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = MID.x - HALF + i * CELL, z = MID.z - HALF + j * CELL, k = j * N + i; for (const { f, hw, hl } of K) { const [u, v] = f.into(x, z); if (Math.abs(v) > hl + 5 || Math.abs(u) > 160) continue; path[k] = 1; const inn = Math.min(hw - Math.abs(u), hl + 8 - Math.abs(v)) + 0.7, w = clamp(inn / 2.4), low = f.b.level - 4.6 + (f.b.n === 4 ? this.mud(u, v) : 0); h[k] = f.b.level + 1.8 - (f.b.level + 1.8 - low) * w; break; } } void pools;
    bakeTextures({ h, sand: T.sand, field: T.field, path, wood: T.wood } as any);
  }
  private mud(u: number, v: number) { return 0.6 * clamp((-94.8 - u) / 3) * clamp((v + 59) / 1.5) * clamp((-10 - v) / 1.5); }
  /** One sheet for each water that moves, and one for all that always stands at Standing. */
  private pour() {
    const still: { p: number[]; f: number[]; i: number[] } = { p: [], f: [], i: [] }, sheet = (g: THREE.BufferGeometry) => { const m = new THREE.Mesh(g, this.water.mat); m.renderOrder = 2; this.water.group.add(m); return m; };
    for (const p of this.play.place.pools) { const f = FRAMES[p.frame - 1], w = p.x1 - p.x0, d = p.z1 - p.z0, g = new THREE.PlaneGeometry(w, d, Math.max(1, Math.round(w / 8)), Math.max(1, Math.round(d / 8))), [x, z] = f.out((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2); g.rotateX(-Math.PI / 2); g.rotateY(f.ry); if (p.of === 4 || p.of === 5) { g.setAttribute('flow', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(0.1), 1)); const m = sheet(g); m.position.set(x, 0, z); this.pools.push({ m, of: p.of, chamber: !!p.chamber }); } else { const at = still.p.length / 3, a = g.attributes.position; for (let i = 0; i < a.count; i++) { still.p.push(a.getX(i) + x - MID.x, f.b.level, a.getZ(i) + z - MID.z); still.f.push(0.1); } for (const i of g.index!.array) still.i.push(at + i); } }
    { const L = RACE, at = still.p.length / 3; let n = 0; for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, m = Math.ceil(l / 6); for (let q = 0; q <= m; q++) { const t = q / m; for (const s of [-1, 1]) { still.p.push(a[0] + (b[0] - a[0]) * t + nx * s * 3.2 - MID.x, a[2] + (b[2] - a[2]) * t, a[1] + (b[1] - a[1]) * t + nz * s * 3.2 - MID.z); still.f.push(0.1); } if (q) still.i.push(at + n - 2, at + n - 1, at + n, at + n, at + n - 1, at + n + 1); n += 2; } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(still.p, 3)); g.setAttribute('flow', new THREE.Float32BufferAttribute(still.f, 1)); g.setIndex(still.i); this.rest = sheet(g); this.rest.position.set(MID.x, 0, MID.z);
  }
  private rest!: THREE.Mesh;
  /** The ground beyond the square of 1280 m, coarse. */
  private hills() {
    const S = 32, R = 1600, n = (2 * R) / S, pos: number[] = [], nor: number[] = [], ix: number[] = [], at = (x: number, z: number) => ground(x, z); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = MID.x - R + i * S, z = MID.z - R + j * S, inn = Math.max(Math.abs(x - MID.x), Math.abs(z - MID.z)) < HALF - 24, a = at(x - 9, z) - at(x + 9, z), b = at(x, z - 9) - at(x, z + 9), l = Math.hypot(a, 18, b); pos.push(x - MID.x, at(x, z) - (inn ? 30 : 0.4), z - MID.z); nor.push(a / l, 18 / l, b / l); if (i < n && j < n && Math.max(Math.abs(x + S / 2 - MID.x), Math.abs(z + S / 2 - MID.z)) > HALF - S) { const q = j * (n + 1) + i; ix.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aKn', new THREE.BufferAttribute(new Float32Array(pos.length / 3), 1)); g.setIndex(ix); this.far = new THREE.Mesh(g, (this.land.group.children[0] as THREE.Mesh).material); this.far.position.set(MID.x, 0, MID.z); this.far.receiveShadow = true; this.sc.add(this.far);
  }
  scale = 1; resize(q = this.scale) { this.scale = q; const w = innerWidth, h = innerHeight; this.r.setPixelRatio(q); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.post.resize(Math.max(2, Math.round(w * q)), Math.max(2, Math.round(h * q))); }
  /** Down at a place with a name (`Place.spots`), looking its way. */
  stand(name: string) { const s = this.play.place.spots[name]; if (!s) throw new Error('no such place: ' + name); this.play.ph.indoor = s[1] < -100; this.play.pl.place(s[0], s[1] + 0.02, s[2], s[3]); this.yaw = s[3] + Math.PI; this.pitch = -0.1; this.snap = true; }
  private snap = true; private camD = 5;
  /** The camera of the game (`Game.camera`, `Game.room`): over the shoulder, never in a wall. */
  private camera(dt: number, P: THREE.Vector3) {
    const c = this.cam, ph = this.play.ph, m = this.play.pl.mode; if (this.held) { c.position.copy(this.held.p); c.fov = this.held.f; c.updateProjectionMatrix(); c.updateMatrixWorld(); aim(c, this.held.l); return; }
    const dist = this.dist * (m === 'glide' ? 1.45 : 1) * (ph.indoor ? 0.7 : 1), hh = m === 'swim' ? 1.7 : TU.camHeight, back = this.aim.clone().multiplyScalar(-1), sx = Math.cos(this.yaw), sz = -Math.sin(this.yaw), pv = V(), from = (y: number) => { const s = clamp(ph.ray(P.x, y, P.z, sx, 0, sz, 0.64, 0.04) - 0.28, 0, 0.36); pv.set(P.x + sx * s, y, P.z + sz * s); const L = ph.ray(pv.x, y, pv.z, back.x, back.y, back.z, dist + 0.3, 0.25, 0.1) - 0.3; return L < 0.9 ? clamp(ph.ray(pv.x, y, pv.z, back.x, back.y, back.z, 1.3, 0.04, 0.1) - 0.2, 0.02, 1.1) : Math.min(L, dist); };
    let L = from(P.y + hh); if (L < 0.5) { const up = Math.min(ph.ray(P.x, P.y + hh, P.z, 0, 1, 0, 0.8, 0.05) - 0.25, (0.5 - L) * 0.9); if (up > 0) L = from(P.y + hh + up); } this.camD = L < this.camD || this.snap ? L : damp(this.camD, L, 5, dt); const want = pv.clone().addScaledVector(back, this.camD); if (!ph.indoor) want.y = Math.max(want.y, this.play.land.height(want.x, want.z) + 0.35, this.play.level(want.x, want.z) + 0.3);
    c.position.lerp(want, this.snap ? 1 : 1 - Math.exp(-TU.camK * 3 * dt)); if (c.position.distanceTo(want) > 14) c.position.copy(want); this.snap = false; c.rotation.set(this.pitch, this.yaw, 0, 'YXZ'); const f = 60 + clamp((this.play.pl.speed - 8) * 0.9, 0, 11); c.fov = damp(c.fov, f, 5, dt); c.updateProjectionMatrix();
  }
  private roll = 0;
  private pose(dt: number, P: THREE.Vector3) {
    const p = this.play.pl, R = this.rig.root; let m: Pose['mode'] = p.mode === 'ground' ? (p.speed > 0.25 ? 'walk' : 'idle') : p.mode === 'swim' ? 'swim' : p.mode === 'glide' ? 'glide' : p.mode === 'climb' ? 'climb' : 'air'; if (p.dodge > 0.42 && p.mode === 'ground') m = 'dash'; R.position.copy(P); const dy = wrapAngle(p.yaw - R.rotation.y); R.rotation.y = p.yaw; this.roll = damp(this.roll, m === 'glide' ? clamp((-dy / Math.max(dt, 0.004)) * 0.35, -0.6, 0.6) : m === 'walk' ? clamp((-dy / Math.max(dt, 0.004)) * 0.05 * clamp(p.speed / 9), -0.22, 0.22) : 0, 6, dt); R.rotation.z = this.roll; R.rotation.x = m === 'glide' ? clamp(-p.v.y * 0.03, -0.3, 0.4) : damp(R.rotation.x, m === 'climb' ? p.slope : 0, 11, dt); if ((this.glider.visible = p.mode === 'glide')) fly(this.glider, this.time, p.speed);
    animate(this.rig, { mode: m, speed: m === 'climb' ? (Math.abs(p.v.y) + Math.hypot(p.v.x, p.v.z) > 0.4 ? 1 : 0) : p.speed, vy: p.v.y, cast: p.cast, castKind: p.castKind, disc: p.disc, land: (x: number, z: number, up = 0.2) => this.play.ph.ground(x, z, P.y, up).y }, this.time, dt);
  }
  frame(dt: number) {
    dt = Math.min(dt, 0.1); const I = this.inp, pl = this.play.pl; this.fx.real = dt; if (!this.stop) { this.acc += dt; let n = 0; while (this.acc >= STEP && n++ < 14) { this.acc -= STEP; I.poll(STEP); this.yaw = wrapAngle(this.yaw - I.lookX); this.pitch = clamp(this.pitch - I.lookY, -1.25, 0.95); this.dist = clamp(this.dist * Math.exp(I.wheelNow * 0.0016), 2.6, 11); this.aim.set(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch)); this.play.tick(STEP, this.held ? null : I, this.yaw, this.pitch, this.aim); if (pl.rescue) { pl.rescue = false; this.stand('quay'); } } if (n >= 14) this.acc = 0; }
    const al = clamp(this.acc / STEP), P = pl.prev.clone().lerp(pl.p, al); if (P.distanceTo(pl.p) > 3) P.copy(pl.p); this.time += dt; this.pose(dt, P); this.camera(dt, P); for (const f of this.tasks) f(dt); this.update(dt, P); this.draw(); I.edges.clear();
  }
  update(dt: number, P: { x: number; y: number; z: number }) {
    const c = this.cam.position, out = !this.play.ph.indoor, me = this.held ? this.held.l : P; U.uTime.value = this.time; U.uCam.at.copy(c); U.uIndoor.value = out ? 0 : 1; U.uFog.value = out ? 0.0011 - 0.00035 * clamp((c.y - 14) / 30) - 0.0004 * clamp((c.y - 70) / 40) : 0.012; this.sky.set(this.hour, V(me.x, me.y, me.z), 0); this.water.update(-60, P); this.land.update(c.x - MID.x, c.z - MID.z); for (const p of this.pools) { p.m.position.y = p.chamber ? this.play.locks.chamber(p.of).y : this.play.locks.level(p.of); p.m.visible = out; } this.folk.group.visible = out; if (out) { this.folk.pump(); this.folk.update(dt, this.time, c, me, this.lens.set(this.cam)); } this.falls.look(n => this.play.locks.level(n)); this.falls.mesh.visible = this.land.group.visible = this.far.visible = this.town.group.visible = this.tiling.group.visible = this.plants.group.visible = this.smoke.visible = out; this.sky.sun.visible = out; this.fx.update(dt, P.x, P.z, this.time);
    const N = out ? Math.min(1, U.uNight.value * 2.6) : 1; U.uLampOn.value = out ? N : 0; if ((this.poolT -= dt) < 0) { this.poolT = 0.4; const L = this.lamps.map(l => ({ l, d: Math.hypot(l.x - me.x, l.y - me.y, l.z - me.z) - l.r * 10 })).sort((a, b) => a.d - b.d), used: typeof this.lamps = []; if (N > 0.05) for (const q of L) { if (used.length >= 3 || q.d > 60) break; if (used.every(u => Math.hypot(u.x - q.l.x, u.z - q.l.z) > 6)) used.push(q.l); } this.pool.forEach((p, i) => { p.userData.t = used[i]; }); }
    for (const p of this.pool) { const l = p.userData.t as (typeof this.lamps)[0] | undefined, at = l && Math.hypot(p.position.x - l.x, p.position.z - l.z) < 0.1; if (l && !at && p.intensity < 0.3) p.position.set(l.x, l.y, l.z); p.intensity = damp(p.intensity, l && at ? N * (16 + l.r * 14) : 0, at ? 4 : 12, dt); p.distance = l ? 15 + l.r * 14 : 15; }
  }
  draw() {
    this.r.info.reset(); const c = this.cam.position, E = this.lens.set(this.cam), S = V().copy(this.sky.sun.position).sub(this.sky.sun.target.position).normalize(), out = !this.play.ph.indoor; for (const { k, m, room } of this.kits) { m.visible = room !== out; if (m.visible) k.view(c.x, c.y, c.z, false, E, S); } for (const v of this.play.place.movers) if (v.mesh) { v.mesh.visible = out && Math.hypot(v.x - c.x, v.z - c.z) < 420; if (v.mesh.visible) v.k.view(c.x - v.x, c.y - v.y, c.z - v.z, false); } if (out) { this.town.look(E, S); this.tiling.look(E, S); this.plants.look(E, this.sky.sun, S); this.grass.look(this.cam); } else this.grass.mesh.visible = false;
    this.fx.surface.flush(this.r, this.sc, o => o === this.land.group || o === this.far || this.kits.some(q => q.m === o), this.fx.group); this.post.render(this.sc, this.cam); return [this.r.info.render.triangles, this.r.info.render.calls];
  }
  /** One still picture from here to there, in true metres: triangles and calls. */
  look(p: number[], l: number[], f = 50, hour = this.hour, settle = 1.5) { while (this.folk.pump()); this.hour = hour; this.held = { p: V(...(p as [number, number, number])), l: V(...(l as [number, number, number])), f }; for (let i = 0; i < 4; i++) { this.poolT = 0; this.camera(0, V()); this.time += settle / 4; this.update(settle / 4, this.play.pl.p); } this.camera(0, V()); this.draw(); thinNow(); return this.draw(); }
}
