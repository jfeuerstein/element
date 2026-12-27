// A bare stage for looking at one prop, house or tree from all round, in the game's own light, material and pen. Opened by look.mjs; not part of the game.
import * as THREE from 'three';
import { castPlain, Kit, MATS } from '../../src/models/kit';
import { PARTS } from '../../src/models/places';
import { animate, person } from '../../src/models/people'; import { CREW, NPCS, PLAYER } from '../../src/data/cast';
import { furnish } from '../../src/models/rooms';
import { FLORA } from '../../src/render/flora';
import { mixPaint, U } from '../../src/render/ink';
import { Post } from '../../src/render/post';
import { Sky } from '../../src/render/sky';
const T: any = { height: () => 0, sample: () => 0, fresh: () => -99, normal: () => [0, 1, 0], path: null }, P: any = { near: () => [], add: (c: any) => c, all: [] };
const r = new THREE.WebGLRenderer({ antialias: false }); document.body.style.margin = '0'; document.body.prepend(r.domElement); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false; castPlain(r);
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.12, 2400); mixPaint(); const sky = new Sky(sc), post = new Post(r, innerWidth, innerHeight, 4); r.setSize(innerWidth, innerHeight, false); post.resize(innerWidth, innerHeight); U.uColorAll.value = 1; U.uFog.value = 0.0011;
sky.set(10, new THREE.Vector3(), 1);
const fl = new Kit(T, P, 'floor'); fl.at(0, 0); fl.g.quad([-60, 0, 60], [60, 0, 60], [60, 0, -60], [-60, 0, -60], 0xb3a184); sc.add(fl.mesh()); let cur: THREE.Object3D | null = null, kit: Kit | null = null, tris = 0;
furnish(); // what stands in rooms can be looked at as well
const api = {
  PARTS, FLORA, Kit, THREE, MATS, U, hour(h: number) { sky.set(h, new THREE.Vector3(), 1); },
  /** `f` builds into a kit standing on flat ground at x, z (houses vary by where they stand). */
  show(f: (k: Kit, parts: typeof PARTS, who: (id: string, x: number, z: number, yaw?: number) => void) => void, x = 0, z = 0, ry = 0) { if (cur) sc.remove(cur); const k = new Kit(T, P, 'x'); k.at(x, z, ry); cur = new THREE.Group(); const g = cur; f(k, PARTS, (id, a, b, yaw = 0) => { /* somebody beside it, for its size */ const r = person((id === 'player' ? { id, ...PLAYER } : [...CREW, ...NPCS].find(n => n.id === id)!.look) as any); r.u.uShade.value = 1; r.root.position.set(a, 0, b); r.root.rotation.y = yaw; for (let i = 0; i < 14; i++) animate(r, { mode: 'idle' }, 2 + i / 30, 1 / 30); g.add(r.root); }); const m = k.mesh(); kit = k; m.position.set(-x, 0, -z); cur.add(m); sc.add(cur); tris = 0; m.traverseVisible((o: any) => { if (o.geometry) tris += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; }); return Math.round(tris); },
  /** how it is drawn from `d` metres off (kit.ts, PLAIN): 0 in full, 30 its small things thinned, 60 plainly */ off(d: number) { for (const q of (kit as any)?.squares ?? []) kit!.view(q.x + q.r + d, q.y, q.z); },
  tree(n: string, lo = false, s = 1, count = 1) { if (cur) sc.remove(cur); const g = (FLORA.MODELS as any)[n][lo ? 'lo' : 'hi'](), im = new THREE.InstancedMesh(g, FLORA.mat(), count); for (let i = 0; i < count; i++) im.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(i * 7, 0, 0), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), i * 2.1), new THREE.Vector3(s, s, s))); im.castShadow = im.receiveShadow = true; im.customDepthMaterial = FLORA.depth(); im.frustumCulled = false; cur = im; sc.add(im); return (g.index?.count ?? g.attributes.position.count) / 3; },
  cam(px: number, py: number, pz: number, lx: number, ly: number, lz: number, f = 40) { cam.fov = f; cam.position.set(px, py, pz); cam.lookAt(lx, ly, lz); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); U.uCam.value.copy(cam.position); U.uTime.value = 3; r.info.reset(); sc.updateMatrixWorld(true); post.render(sc, cam); },
};
(window as any).__s = api;
