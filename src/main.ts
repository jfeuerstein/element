import * as THREE from 'three';
import { Terrain } from './world/terrain';
import { Physics } from './world/physics';
import { bakeTextures, TerrainMesh } from './render/terrainMesh';
import { surveyData, surveyTex, SURVEY_N, U } from './render/ink';
import { Sky } from './render/sky'; import { Water } from './render/water'; import { Post } from './render/post';
import { buildPlaces } from './models/places'; import { Flora, Grass } from './render/flora'; import { person, animate, gliderMesh } from './models/people'; import { beast, animBeast } from './models/animals';
const r = new THREE.WebGLRenderer({ antialias: false }); document.body.style.margin = '0'; document.body.append(r.domElement); r.setSize(innerWidth, innerHeight); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.15, 2400), t = new Terrain(); bakeTextures(t); const T0 = performance.now();
const ph = new Physics(t), pl = buildPlaces(t, ph); const T1 = performance.now(); for (const [n, k] of pl) { const m = k.mesh(); sc.add(m); if (n.includes(':') || n === 'past') k.setOn(m, false); (k as any).m = m; } const T2 = performance.now(); const fl = new Flora(t, ph), gr = new Grass(60000); sc.add(fl.group, gr.mesh); const T3 = performance.now(); console.log('places', T1 - T0, 'mesh', T2 - T1, 'flora', T3 - T2, fl.count);
const tm = new TerrainMesh(t), sky = new Sky(sc), wat = new Water(t), post = new Post(r, innerWidth, innerHeight, 4); sc.add(tm.group, wat.group);
const line: any[] = []; (window as any).__line = (x: number, z: number, set: number) => {
  const L: any[] = [{}, { skin: 0xe0b48c, hair: 0x4a3a34, coat: 0xcf5f45, hat: 'cone', hairStyle: 'bun' }, { skin: 0x8a5a40, coat: 0x35507e, trim: 0xd8b06a, hairStyle: 'braid', gear: 'satchel', robe: 0.7, scarf: 0xf2e6cc }, { skin: 0xd8a47c, hair: 0xd8d2c8, coat: 0x6a4468, beard: true, gear: 'cane', robe: 0.75, hairStyle: 'bun' }, { skin: 0xb87a55, coat: 0xd79a3e, gear: 'kite', scale: 0.82, hairStyle: 'tuft', hat: 'band', hatCol: 0xcf5f45 }, { coat: 0x5a9a78, hat: 'wide', gear: 'tube', hairStyle: 'long' }, { coat: 0x4c545d, hat: 'cap', hatCol: 0x9a5a3e, stout: 1.2 }];
  const m = ['idle', 'walk', 'talk', 'idle', 'spy', 'glide', 'write'];
  if (set === 0) L.forEach((l, i) => { const p = person(l); p.root.position.set(x + i * 1.3, t.height(x + i * 1.3, z), z); if (m[i] === 'glide') { const g = gliderMesh(0xcf5f45, 0xf2e6cc); g.position.set(0, 1.75, 0.2); p.root.add(g); p.root.position.y += 1; } for (let k = 0; k < 60; k++) animate(p, { mode: m[i] as any, speed: m[i] === 'walk' ? 6 : 0 }, k / 30, 1 / 30); sc.add(p.root); });
  else ['geckogoat', 'lanterncrab', 'heronseal', 'tidehare', 'paddyox', 'mosstortoise', 'bellowl', 'mothdeer', 'crane'].forEach((k, i) => { const b = beast(k); const X = x + (i % 5) * 2.6, Z = z - Math.floor(i / 5) * 3.4; b.root.position.set(X, t.height(X, Z) + (k === 'crane' ? 1.5 : 0), Z); b.root.rotation.y = 0.5; animBeast(b, 2, 2); sc.add(b.root); });
};
(window as any).__spike = (o: any) => {
  const [x, y, z, yaw, pitch] = o.cam; cam.position.set(x, Math.max(y, t.height(x, z) + 1.7), z); cam.rotation.set(pitch, yaw, 0, 'YXZ'); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position);
  for (let j = 0; j < SURVEY_N; j++) for (let i = 0; i < SURVEY_N; i++) { const wx = (i / SURVEY_N - .5) * 1280, wz = (j / SURVEY_N - .5) * 1280; let v = 0; for (const [a, b, q] of o.rev) v = Math.max(v, 1 - Math.max(0, Math.hypot(wx - a, wz - b) - q * .6) / (q * .4)); surveyData[j * SURVEY_N + i] = Math.max(0, Math.min(1, v)) * 255; } surveyTex.needsUpdate = true;
  U.uTime.value = o.time ?? 10; for (let i = 0; i < 40; i++) tm.update(x, z); fl.update(x, z); sky.set(o.hour, cam.position, o.sky ?? .5); wat.update(o.tide ?? 0); const t0 = performance.now(); r.info.reset(); post.render(sc, cam); r.getContext().finish(); return [performance.now() - t0, r.info.render.triangles, r.info.render.calls];
};
(window as any).__ready = true;
