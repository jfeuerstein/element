// A bare stage for the kit of the Stair Country: one part or house on an empty floor, or the street they make beside still water, in the game's own light, material and pen. Opened by look.mjs and street.mjs; not part of the game.
import * as THREE from 'three';
import { castPlain, Kit, MATS } from '../../../../src/models/kit';
import { part } from '../../../../src/models/parts';
import { PARTS } from '../../../../src/models/places';
import * as STAIR from '../../../../src/regions/stair/parts';
import { mixPaint, U } from '../../../../src/render/ink';
import { Post } from '../../../../src/render/post';
import { Sky } from '../../../../src/render/sky';
const T: any = { height: () => 0, sample: () => 0, fresh: () => -99, normal: () => [0, 1, 0], path: null }, P: any = { near: () => [], add: (c: any) => c, all: [] };
const r = new THREE.WebGLRenderer({ antialias: false }); document.body.style.margin = '0'; document.body.prepend(r.domElement); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false; castPlain(r);
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.12, 2400); mixPaint(); const sky = new Sky(sc), post = new Post(r, innerWidth, innerHeight, 4); r.setSize(innerWidth, innerHeight, false); post.resize(innerWidth, innerHeight); U.uColorAll.value = 1; U.uFog.value = 0.0011;
sky.set(10, new THREE.Vector3(), 1);
const fl = new Kit(T, P, 'floor'); fl.at(0, 0); fl.g.quad([-60, 0, 60], [60, 0, 60], [60, 0, -60], [-60, 0, -60], 0xb3a184); const floor = fl.mesh(); sc.add(floor); let cur: THREE.Object3D | null = null;
const size = (o: THREE.Object3D) => { let n = 0; o.traverseVisible((m: any) => { if (m.geometry) n += Math.min(m.geometry.drawRange.count, m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); }); return Math.round(n); };
const api = {
  STAIR, PARTS, Kit, THREE, MATS, U, T, P, sc, sky, part, floor, size, r,
  hour(h: number) { sky.set(h, new THREE.Vector3(), 1); },
  show(f: (k: Kit, parts: typeof PARTS, s: typeof STAIR) => void) { if (cur) sc.remove(cur); const k = new Kit(T, P, 'x'); k.at(0, 0, 0); f(k, PARTS, STAIR); const m = k.mesh(); cur = m; sc.add(m); return size(m); },
  put(o: THREE.Object3D | null) { if (cur) sc.remove(cur); cur = o; if (o) sc.add(o); },
  cam(px: number, py: number, pz: number, lx: number, ly: number, lz: number, f = 40) { cam.fov = f; cam.position.set(px, py, pz); cam.lookAt(lx, ly, lz); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); U.uCam.value.copy(cam.position); U.uTime.value = 3; r.info.reset(); sc.updateMatrixWorld(true); post.render(sc, cam); return [r.info.render.triangles, r.info.render.calls]; },
};
STAIR.loadStair().then(() => { (window as any).__s = api; });
