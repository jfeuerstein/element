// A bare stage for the kit of the Stair Country: one part or house on an empty floor, or the street they make beside still water, in the game's own light, material and pen. Opened by look.mjs and street.mjs; not part of the game.
import * as THREE from 'three';
import { castPlain, Kit, MATS } from '../../../../src/models/kit';
import { part } from '../../../../src/models/parts';
import { PARTS } from '../../../../src/models/places';
import * as STAIR from '../../../../src/regions/stair/parts';
import { mixPaint, U } from '../../../../src/render/ink';
import { Post } from '../../../../src/render/post';
import { lampMap } from '../../../../src/render/lamps';
import { Sky } from '../../../../src/render/sky';
import { bakeTextures } from '../../../../src/render/terrainMesh';
import { Water } from '../../../../src/render/water';
import { HALF } from '../../../../src/world/layout';
import { CELL, N } from '../../../../src/world/terrain';
const T: any = { height: () => 0, sample: () => 0, fresh: () => -99, normal: () => [0, 1, 0], path: null }, P: any = { near: () => [], add: (c: any) => c, all: [] };
const r = new THREE.WebGLRenderer({ antialias: false }); document.body.style.margin = '0'; document.body.prepend(r.domElement); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false; castPlain(r);
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.12, 2400); mixPaint(); const sky = new Sky(sc), post = new Post(r, innerWidth, innerHeight, 4); r.setSize(innerWidth, innerHeight, false); post.resize(innerWidth, innerHeight); U.uColorAll.value = 1; U.uFog.value = 0.0011;
sky.set(10, new THREE.Vector3(), 1);
const fl = new Kit(T, P, 'floor'); fl.at(0, 0); fl.g.quad([-60, 0, 60], [60, 0, 60], [60, 0, -60], [-60, 0, -60], 0xb3a184); const floor = fl.mesh(); sc.add(floor); let cur: THREE.Object3D | null = null;
const size = (o: THREE.Object3D) => { let n = 0; o.traverseVisible((m: any) => { if (m.geometry) n += Math.min(m.geometry.drawRange.count, m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); }); return Math.round(n); };
/** Houses as a place would set them down: one InstancedMesh for each stamp, form and surface. [stamp, form, x, y, z, ry, lime] */
type H = [string, STAIR.Form, number, number, number, number, number]; const made = new Map<string, ReturnType<typeof STAIR.houseGeo>>();
function houses(list: H[]) {
  const by = new Map<string, H[]>(), o = new THREE.Group(), M = new THREE.Matrix4(), S = new THREE.Vector3(1, 1, 1), Qn = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), C = new THREE.Color(); for (const h of list) { const k = h[0] + ':' + h[1]; by.get(k)?.push(h) ?? by.set(k, [h]); }
  for (const [k, L] of by) { let g = made.get(k); if (!g) made.set(k, (g = STAIR.houseGeo(L[0][0], L[0][1]))); for (const [geo, mat] of [[g.solid, STAIR.wallMat()], [g.win, MATS.win]] as const) { if (!geo.attributes.position.count) continue; const m = new THREE.InstancedMesh(geo, mat, L.length); L.forEach((h, i) => { M.compose(new THREE.Vector3(h[2], h[3], h[4]), Qn.setFromAxisAngle(Y, h[5]), S); m.setMatrixAt(i, M); const t = STAIR.LIMES[h[6] % 5]; m.setColorAt(i, C.setRGB(t[0], t[1], t[2])); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); o.add(m); } }
  return o;
}
/** The picture that decides: 60 m of quay on both sides of still water, twelve houses, the wall of the next basin behind. y = 0 is the water at Standing, the quay lies at 1.8, the wall top at 9.8. `city` adds what would stand behind: the second terrace and the basin above, each house in the form the rule gives it for somebody on the quay: far beyond 160 m. */
type V3 = [number, number, number]; let sea: Water | null = null;
function street(city: boolean) {
  const W = 12, Y = 1.8, F = W + 4.5, C = F + 4.5, P = Math.PI, o = new THREE.Group(), k = new Kit(T, P0, 'street'), P_ = Math.PI, dry = [0xb9b4a2], old = [0x97948a], list: H[] = []; k.at(0, 0, 0, 0); const part_ = k.part.bind(k), g = k.g;
  if (!sea) { const h = new Float32Array(N * N), z0 = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) h[j * N + i] = Math.abs(-HALF + i * CELL) > W + 0.6 ? 1.5 : -4.4; const line = (a: number, b: number) => [[0, a, -60, 1], [0, b, -60, 1]]; const bed: any = { h, sand: z0, field: z0, path: z0, wood: z0, course: { head: line(-600, -500), run: line(-500, -490), rest: line(-490, -400) } }; bakeTextures(bed); sea = new Water(bed); sea.update(0, { x: 0, y: 0, z: 90 }); }
  o.add(sea.group);
  for (const s of [-1, 1]) { const ry = (-s * P) / 2;
    for (let i = 0; i < 8; i++) part_(i === (s < 0 ? 2 : 5) ? 'lockrung' : i % 3 ? 'lockwallB' : 'lockwall', s * (W + 1.25), Y - 4, -28 + i * 8, ry, 1, old);
    for (let i = 0; i < 16; i++) { part_('quayrim', s * W, Y, -30 + i * 4, ry); for (let q = 0; q < 2; q++) part_('flags', s * (W + 2.9 + q * 4), Y, -30 + i * 4, P / 2 + (((i * 7 + q * 3) % 2) * P)); }
    g.box(70, 0.4, 64, 0x8f8a7c, s * (W + 1 + 35), Y - 0.47, 0); }
  // left: the Warm Wall, then two rows of three with a gap; right: an Aunt, two rows of three, a wet stair in the gap
  const put = (id: string, s: number, z: number, lime: number) => list.push([id, 'near', s * C, Y, z, (-s * P) / 2, lime]);
  ([['C3', 7, 1], ['A2', 1, 0], ['K3', -5, 3], ['B4', -13.6, 2], ['A3', -19.6, 0], ['C5', -25.6, 4]] as const).forEach(([id, z, l]) => put(id, -1, z, l)); ([['K3', 7, 0], ['B2', 1, 1], ['C4', -5, 2], ['A4', -13.6, 0], ['B3', -19.6, 4], ['C2', -25.6, 3]] as const).forEach(([id, z, l]) => put(id, 1, z, l));
  for (let i = 0; i < 4; i++) part_(i % 3 === 1 ? 'warmB' : 'warmA', -(F + 1.4), Y, 27.2 - i * 4 - 1.2, P / 2, 1, TINT); for (const z of [28.5, 11.6]) part_('warmend', -(F + 1.1), Y, z, P / 2, 1, TINT); part_('granary', C + 1.2, Y, 20.5, -P / 2, 1, TINT); for (const z of [26, 18]) part_('auntsrim', W, Y + 0.02, z, -P / 2);
  part_('wetstair', F + 3, Y, -9.3, -P / 2, 1, dry); part_('wetstair', -(F + 3), Y, -9.3, P / 2, 1, dry);
  // the wall of the next basin with its two low gates, and the Long Stair up to it
  for (const s of [-1, 1]) for (let q = 0; q < 5; q++) for (let r = 0; r < 3; r++) part_(r === 1 && q === 0 && s > 0 ? 'lockrung' : (q + r) % 2 ? 'lockwallB' : 'lockwall', s * (9.5 + 4 + q * 8), Y - 4 + r * 4, -33.25, 0, 1, r ? dry : old);
  for (const s of [-1, 1]) for (let r = 0; r < 3; r++) part_('lockend', s * 9.5, Y - 4 + r * 4, -33.25, -s * P / 2, 1, r ? dry : old);
  for (const s of [-1, 1]) { g.box(9.6, 2, 1.6, 0x6a6f6c, s * 4.8, -4.4, -32.6); part_('gatelow', s * 9.43, -2.4, -32.6, s < 0 ? -0.12 : P + 0.12); for (let q = 0; q < 10; q++) part_('parapet', s * (11.5 + q * 4), Y + 8, -32.3, 0, 1, dry); part_('sluice', s * 10.4, Y + 8, -33.6, 0); }
  part_('wetstair', -(W + 2.5), Y, -23, 0, 1, dry); part_('wetstair', -(W + 2.5), Y + 4, -29, 0, 1, dry); part_('lockwallB', -(W + 2.5), Y, -30, P / 2, [1, 1, 0.92], dry); part_('gauge', 11.4, 0, -30.4, 0);
  part_('barge', 4.6, 0, -6, 0.06, 1, TINT); part_('tub', -7.6, 0.02, 11, 0.7); part_('tub', -9.8, 0.02, 3.4, 2.2); part_('pontoon', -10.2, 0, -13, 0); part_('barge', 9.2, 0, 21.5, P + 0.03, 1, TINT);
  // what the shared pack brings to any street: lanterns under the jetties, a stall and an awning, casks and crates, washing across the alley
  const lamps: { x: number; y: number; z: number; r: number }[] = [], lamp = (x: number, z: number, cord = 0.5, y = 4.3) => { k.lantern(x, y, z, 0.22, 0xffb45a, cord); lamps.push({ x, y, z, r: 0.4 }); };
  for (const [s, z] of [[-1, 4], [-1, -2], [-1, -16.6], [-1, -22.6], [1, 4], [1, -2], [1, -16.6], [1, -22.6]]) lamps.push({ x: s * (F - .35), y: 4, z, r: 0.4 }); for (const z of [26, 22, 18]) lamps.push({ x: -14.9, y: 3.1, z, r: 0.3 });
  const line = (a: V3, b: V3, cols: number[]) => { const P: V3[] = []; for (let i = 0; i <= 12; i++) { const t = i / 12; P.push([0, 1, 2].map(c => a[c] + (b[c] - a[c]) * t - (c === 1 ? Math.sin(t * P_) * 0.5 : 0)) as V3); } g.tube(P, 0.016, 0.016, 3, 0x8d7a60); cols.forEach((c, i) => { if (!c) return; const p = P[i + 2], q = P[i + 3], h = 0.75 + ((i * 5) % 3) * 0.24, d = (v: V3): V3 => [v[0], v[1] - h, v[2]]; k.cloth.quad(d(p), d(q), q, p, c); k.cloth.quad(d(q), d(p), p, q, c); }); };
  for (const s of [-1, 1]) { line([s * 16.7, 8.3, -8], [s * 16.7, 8.6, -10.7], s < 0 ? [0xf2e6cc, 0, 0xc9785a, 0xf2e6cc, 0, 0x7d93a0] : [0xe0c98f, 0xf2e6cc, 0, 0x8fa07c, 0xf2e6cc]); line([s * 18.4, 10.6, -8], [s * 18.4, 10.2, -10.7], [0xf2e6cc, 0xb8a27c, 0, 0xf2e6cc, 0xc9785a]); }
  const stall = (x: number, z: number, ry: number, c: number[], goods: number[]) => { g.push(x, Y, z, ry); for (const n of ['stall', 'awning']) part_(n, 0, 0, 0, 0, 1, c); part_('stallcloth', 0.52, 0, 0, 0, 1, c); for (let i = 0; i < 9; i++) part_(['goodsA', 'goodsB', 'goodsA', 'goodsD'][i % 4], -1.12 + (i % 5) * 0.56 + (i > 4 ? 0.27 : 0), 0.846, 0.62 - Math.floor(i / 5) * 0.46, i * 2.4, 1, [goods[i % 3], goods[(i + 1) % 3]]); g.pop(); };
  stall(14.9, 6.6, -P / 2, [0xc9785a, 0xf2e6cc], [0xb06a3c, 0xd9a860, 0xc98a4a]); stall(-14.8, 9.6, P / 2, [0x6f8f86, 0xf2e6cc], [0xd9a860, 0x8fa05c, 0xc98a4a]); part_('barrel', 15.7, Y, 10.4, 0.4, 1, [0x8a5a3c]); part_('barrel', 15.5, Y, 11.2, 1.4, 1, [0x8a5a3c]); part_('crate', -15.5, Y, -17.6, 0.2, 0.9, [0xa67b52]); part_('crate', -15.4, Y, -18.6, -0.1, 0.8, [0xb8895c]); part_('barrel', 13.1, Y, -14.4, 0.2, 1, [0x8a5a3c]); part_('crate', 13.2, Y, -16, 0.1, 0.8, [0xa67b52]);
  // free sides wear eaves; ways and washing from house to house, sails let out over the quay
  // (done at the end, when all houses are known)
  part_('housebridge', -(C + 0.6), Y + 5.9, -9.5, P / 2, 1, [...TINT, 0xa9503a]); part_('housebridge', C - 1.6, Y + 5.9, -9.3, P / 2, 1, [...TINT, 0x3f6272]);
  for (const [x, y, z, c] of [[-(C - 2.6), 9.4, -9.4, 0], [-(C + 2.8), 7.2, -9.4, 1], [C - 3.4, 10.9, -9.3, 1], [C + 1.5, 8.4, -9.3, 0]]) part_('washpole', x, y, z, P / 2, 1, c ? [0xefe6cf, 0x3f6272, 0xb0862c] : [0xefe6cf, 0xa9503a, 0x5f7f5a]);
  for (const [s, z, c] of [[-1, 1, 0xb08a4a], [-1, -19.6, 0xa9503a], [1, -5, 0x3f6272], [1, -13.6, 0xb08a4a]]) part_('sunsail', s * (F - 0.35), Y, z, (-s * P) / 2, 1, [c]);
  // poles with washing out over the quay, and a row of lanterns along each row of houses
  for (const [s, z, y, c] of [[-1, 4.4, 8.2, 1], [-1, -1.8, 5.7, 0], [-1, -22.4, 8.2, 0], [1, -2.2, 8.2, 0], [1, -16.4, 10.8, 1], [1, -10.9, 5.7, 1]]) part_('washpole', s * (F - 1.5), Y + y - 1.2, z, 0, 1, c ? [0xefe6cf, 0x3a6478, 0xe6d3a0] : [0xb0523a, 0xefe6cf, 0x5c8460]);
  for (const s of [-1, 1]) for (const [a, b] of [[10, -8], [-10.6, -28.6]]) k.lanternString([s * (F - .75), Y + 3.35, a], [s * (F - .75), Y + 3.35, b], 11);
  k.lanternString([-(F - 1.2), 6.3, -8.2], [F - 1.2, 6.6, -10.2], 15); k.lanternString([-(F - 1.2), 7.1, 10.4], [-(F - 1.3), 6.6, 27.6], 12);
  lampMap(lamps);
  if (city) { const ids = STAIR.STAMPS, near = (i: number) => ids[(i * 7 + 3) % 15], form = (x: number, z: number) => Math.hypot(x, z - 20) > 160 ? 'far' : 'middle'; let i = 0;
    for (const s of [-1, 1]) { const ry = (-s * P) / 2; for (let q = 0; q < 8; q++) { part_('lockwallB', s * (C + 7.9), Y, -28 + q * 8, ry, 1, dry); part_('parapet', s * (C + 7), Y + 5.2, -30 + q * 8, ry, 1, dry); part_('parapet', s * (C + 7), Y + 5.2, -26 + q * 8, ry, 1, dry); } g.box(60, 1.25, 64, 0xa8a493, s * (C + 6.8 + 30), Y + 3.95, 0);
      for (let z = 28; z > -31; z -= 6.4) list.push([near(i++), 'middle', s * (C + 13.6), Y + 5.2, z, ry, i % 5]); for (let z = 28; z > -31; z -= 6.7) list.push([near(i++), form(C + 27, z), s * (C + 27), Y + 10.4, z, ry, i % 5]);
      g.box(60, 0.4, 210, 0xa8a493, s * (W + 1 + 30), Y + 7.6, -139); for (let z = -43; z > -236; z -= 6.4) { const id = near(i++); list.push([id, form(C, z), s * C, Y + 8, z, ry, i % 5]); list.push([near(i++), form(C + 14, z - 2), s * (C + 14), Y + 13.2, z - 2, ry, i % 5]); } } }
  for (const [id, form, x, y, z, ry] of list) for (const side of [1, -1] as const) { const e = side * Math.sign(x), b = list.find(q => q[2] === x && q[3] === y && (q[4] - z) * e > 0 && Math.abs(q[4] - z) < 6.9); g.push(x, y, z, ry); for (const [n, a, h, c, d] of STAIR.freeSide(id, side, form as any, b ? +b[0][1] : -1)) part_(n, a, h, c, d, 1, TINT); g.pop(); }
  o.add(STAIR.calm(k.mesh()), houses(list)); return o;
}
const TINT = [STAIR.LIME, ...STAIR.GLAZES.fourth], P0: any = { near: () => [], add: (c: any) => c, all: [] };
const api = { houses, street(city = false) { floor.visible = false; api.put(street(city)); return size(cur!); },
  STAIR, PARTS, Kit, THREE, MATS, U, T, P, sc, sky, part, floor, size, r,
  hour(h: number) { sky.set(h, new THREE.Vector3(), 0 /* mapped land: a painted sky */); U.uLampOn.value = Math.min(1, U.uNight.value * 2.6); },
  show(f: (k: Kit, parts: typeof PARTS, s: typeof STAIR, hs: typeof houses) => void | THREE.Object3D) { if (cur) sc.remove(cur); const k = new Kit(T, P, 'x'); k.at(0, 0, 0); const own = f(k, PARTS, STAIR, houses), m = k.mesh(); if (own) m.add(own); cur = m; sc.add(m); return size(m); },
  put(o: THREE.Object3D | null) { if (cur) sc.remove(cur); cur = o; if (o) sc.add(o); },
  /** black shapes on white: does it stand like one of the family? */
  black(px: number, py: number, pz: number, lx: number, ly: number, lz: number, f = 30) { cam.fov = f; cam.position.set(px, py, pz); cam.lookAt(lx, ly, lz); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); const only = new THREE.Scene(); only.background = new THREE.Color(0xffffff); only.overrideMaterial = new THREE.MeshBasicMaterial({ color: 0, side: THREE.DoubleSide }); const home = cur!.parent!; only.add(cur!); r.setRenderTarget(null); r.setViewport(0, 0, innerWidth, innerHeight); r.render(only, cam); home.add(cur!); },
  cam(px: number, py: number, pz: number, lx: number, ly: number, lz: number, f = 40) { cam.fov = f; cam.position.set(px, py, pz); cam.lookAt(lx, ly, lz); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); U.uCam.value.copy(cam.position); U.uTime.value = 3; r.info.reset(); sc.updateMatrixWorld(true); post.render(sc, cam); return [r.info.render.triangles, r.info.render.calls]; },
};
STAIR.loadStair().then(() => { (window as any).__s = api; });
