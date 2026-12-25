// A bare stage for one person: the game's own body, shaders, light and pen on a plain floor, without the world. It opens in a second,
// so a figure can be judged from many sides and in many poses while it is being made. Used by sheet.mjs and measure.mjs.
import * as THREE from 'three';
import { CAME, CREW, CROWD, NPCS, PLAYER } from '../../../../src/data/cast'; import { dressAs, OUTFITS } from '../../../../src/data/outfits'; import type { Look } from '../../../../src/models/people';
import { cutOn, dressIn, FOLK, ladenAs } from '../../../regions';
import { animate, person, Pose, Rig } from '../../../../src/models/people';
import { FAR, thinNow } from '../../../../src/models/far';
import { mixPaint, U } from '../../../../src/render/ink';
import { Post } from '../../../../src/render/post';
import { Sky } from '../../../../src/render/sky';
const r = new THREE.WebGLRenderer({ antialias: false }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.prepend(r.domElement);
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(10, 1, 0.5, 200), size = new THREE.Vector2(); mixPaint(); const sky = new Sky(sc); sky.dome.visible = false; sky.set(10, new THREE.Vector3(), 0); sc.background = new THREE.Color(0xc9d0d2); U.uColorAll.value = 1; U.uFog.value = 0; U.uStage.value = 0; U.uGlow.value.set(0, 0, 0, 0);
const post = new Post(r, 640, 360, 4), rigs = new Map<string, Rig>(); let now: Rig | null = null, t = 0;
/** Somebody by id. `h1:o_tunic:2` is a person of the crowd in the second way to wear an outfit (src/data/outfits.ts), `o_tunic` the grown figure it is cut on. `h1:s_mill:2:1` an outfit of a region, in its second dye; `stair.eda!` is somebody without what they carry. */
const lookOf = (id: string): Look => { if (id.endsWith('!')) return { ...lookOf(id.slice(0, -1)), piece: undefined }; if (id.endsWith('*')) return ladenAs(lookOf(id.slice(0, -1))); const [who, fit, way, dye] = id.split(':'), o = OUTFITS.find(o => o.id === who), far = cutOn(who); if (far) return dressIn({ ...far, id }, who, 0, 0)!; return o ? dressAs({ ...o.look, id }, id) : (l => (fit ? dressIn(l, fit, +(way ?? 0), +(dye ?? 0)) ?? dressAs(l, fit, +(way ?? 0)) : l))(who === 'player' ? PLAYER : [...CREW, ...NPCS, ...CROWD, ...CAME, ...FOLK].find(w => w.id === who)!.look); };
const rigOf = (id: string) => { let q = rigs.get(id); if (!q) { q = person(lookOf(id)); q.root.traverse(o => (o.frustumCulled = false)); rigs.set(id, q); } return q; };
export interface Shot { id: string; /** degrees round the figure: 0 its front */ an: number; el?: number; /** the height looked at, and how much of it is in the picture, in metres */ y?: number; span?: number; x?: number; z?: number; w: number; h: number; pose?: Partial<Pose>; /** how long the pose runs before the picture, and after a blow has begun */ warm?: number; at?: number; /** look at a joint of the rig */ on?: keyof Rig; /** the head bent forward, turned and tilted by hand */ head?: [number, number, number] }
Object.assign(window, { rigOf, stage(s: Shot) {
  const q = rigOf(s.id); if (now !== q) { if (now) sc.remove(now.root); sc.add(q.root); now = q; }
  const p: Pose = { mode: 'idle', ...s.pose }; if (s.warm !== 0) { const n = Math.round((s.warm ?? 1.2) * 30); for (let i = 0; i < n; i++) animate(q, { ...p, cast: 0 }, (t += 1 / 30), 1 / 30); } if (s.at) for (let i = 0; i < Math.round(s.at * 60); i++) animate(q, { ...p, cast: Math.max(0.01, 1 - i / 60) }, (t += 1 / 60), 1 / 60); if (s.head) q.head.rotation.set(...s.head); q.root.updateMatrixWorld(true);
  const a = (s.an * Math.PI) / 180, e = ((s.el ?? 4) * Math.PI) / 180, d = 14, f = new THREE.Vector3(s.x ?? 0, s.y ?? 0.92, s.z ?? 0); if (s.on) (q[s.on] as THREE.Object3D).localToWorld(f.set(s.x ?? 0, s.y ?? 0, s.z ?? 0)); cam.position.set(f.x + Math.sin(a) * Math.cos(e) * d, f.y + Math.sin(e) * d, f.z + Math.cos(a) * Math.cos(e) * d); cam.lookAt(f); cam.aspect = s.w / s.h; cam.fov = (2 * Math.atan((s.span ?? 2) / 2 / d) * 180) / Math.PI; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  if (size.x !== s.w || size.y !== s.h) { size.set(s.w, s.h); r.setSize(s.w, s.h); post.resize(s.w, s.h); } U.uCam.value.copy(cam.position); sky.set(10, new THREE.Vector3(), 0); post.render(sc, cam); if (FAR.pin > 0) { thinNow(); post.render(sc, cam); } return true;
}, /** which list of triangles is drawn: 0 all, 1 and 2 the shorter ones, -1 by distance */ far: (k: number) => void (FAR.pin = k), ready: true, tris: (id: string) => rigs.get(id)!.mesh.geometry.index!.count / 3 });
