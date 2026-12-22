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
  const L: any[] = [
    { skin: 0xc98d62, hair: 0x3a2418, eye: 0x6f8f3f, hairStyle: 'short', coat: 0x55794a, trim: 0xd9bb72, under: 0xefe2c4, pants: 0x7a6546, sash: 0x8f5c34, age: 'teen', gear: 'tube' },
    { skin: 0xa8704a, hair: 0x2a1a16, eye: 0x4f8fc8, fem: 1, hairStyle: 'loops', coat: 0x3f6fa8, trim: 0xe9eef2, under: 0xdfe8ee, pants: 0x2f4a72, sash: 0x24406a, wrap: 0xe6e0d2, fur: 0xf2efe8, boot: 0x5a4030 },
    { skin: 0xe8bd98, hair: 0x1c1416, eye: 0xc98a2c, hairStyle: 'topknot', coat: 0x7a2a26, armor: 0x8f332a, trim: 0xd2a24a, pants: 0x3a2626, sash: 0x2a1c1e, wrap: 0x3a2a2a, boot: 0x2a1c1c, brow: 0.8, beard: 'goatee' },
    { skin: 0xd3a27e, hair: 0xd8d4cc, eye: 0x6a6a50, hairStyle: 'topknot', age: 'elder', beard: 'long', coat: 0x5c4a6c, trim: 0xcaa864, length: 'long', sleeve: 'wide', gear: 'cane' },
    { skin: 0xc58a5e, hair: 0x2c1c18, eye: 0x7a5a34, hairStyle: 'spiky', age: 'child', coat: 0xc9893a, trim: 0x8f3a2a, pants: 0x6a5a40, length: 'short', sleeve: 'short', hat: 'band', hatCol: 0xb0402e, gear: 'kite' },
    { skin: 0xe2b48c, hair: 0x4a2f20, eye: 0x5f8f4a, fem: 1, hairStyle: 'braid', coat: 0x7d8a4c, trim: 0xe0cc92, sleeve: 'none', pants: 0x6a5a3c, stout: 1.12, brow: 0.7 },
    { skin: 0xdba67a, hair: 0x2a1d1c, eye: 0x8a7a60, hairStyle: 'crop', coat: 0xd98a34, trim: 0xf2cf6a, under: 0xf2cf6a, sash: 0xb0522a, mantle: 0xe0a03c, pants: 0xe8c46a, length: 'long' }];
  const m = ['idle', 'walk', 'talk', 'idle', 'spy', 'lean', 'idle'];
  if (set === 0) L.forEach((l, i) => { const p = person(l); p.root.position.set(x + i * 0.95, t.height(x + i * 0.95, z), z); if (m[i] === 'glide') { const g = gliderMesh(0xcf5f45, 0xf2e6cc); g.position.set(0, 1.75, 0.2); p.root.add(g); p.root.position.y += 1; } for (let k = 0; k < 60; k++) animate(p, { mode: m[i] as any, speed: m[i] === 'walk' ? 6 : 0 }, k / 30, 1 / 30); sc.add(p.root); });
  else ['geckogoat', 'mothdeer', 'paddyox', 'mosstortoise', 'heronseal', 'tidehare', 'lanterncrab', 'bellowl', 'foxhen', 'crane'].forEach((k, i) => { const T0 = performance.now(); const b = beast(k); console.log(k, Math.round(performance.now() - T0), b.hull.geometry.index!.count / 3); const big = i < 4; const X = x + (big ? i * 2.7 : i * 0.95 - 3.4), Z = z + (big ? 0 : 3.2); b.root.position.set(X, t.height(X, Z) + (k === 'crane' ? 1 : 0), Z); b.root.rotation.y = 0.75; animBeast(b, 2, 2); sc.add(b.root); });
};
(window as any).__spike = (o: any) => {
  const [x, y, z, yaw, pitch] = o.cam; cam.position.set(x, Math.max(y, t.height(x, z) + 1.7), z); cam.fov = o.fov ?? 58; cam.updateProjectionMatrix(); cam.rotation.set(pitch, yaw, 0, 'YXZ'); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position);
  for (let j = 0; j < SURVEY_N; j++) for (let i = 0; i < SURVEY_N; i++) { const wx = (i / SURVEY_N - .5) * 1280, wz = (j / SURVEY_N - .5) * 1280; let v = 0; for (const [a, b, q] of o.rev) v = Math.max(v, 1 - Math.max(0, Math.hypot(wx - a, wz - b) - q * .6) / (q * .4)); surveyData[j * SURVEY_N + i] = Math.max(0, Math.min(1, v)) * 255; } surveyTex.needsUpdate = true;
  U.uTime.value = o.time ?? 10; for (let i = 0; i < 40; i++) tm.update(x, z); fl.update(x, z); sky.set(o.hour, cam.position, o.sky ?? .5); wat.update(o.tide ?? 0); const t0 = performance.now(); r.info.reset(); post.render(sc, cam); r.getContext().finish(); return [performance.now() - t0, r.info.render.triangles, r.info.render.calls];
};
(window as any).__ready = true;
