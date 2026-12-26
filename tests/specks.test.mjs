import test from 'node:test'; import assert from 'node:assert/strict'; import { ssr } from '../tools/stair/ssr.mjs';
test('small things a region away are left out, and are back as soon as one comes home', async () => {
  const { load, close } = await ssr(), THREE = await load('three'), { Specks } = await load('/src/render/specks.ts'), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(), S = new Specks(); sc.add(cam);
  const put = (r, x, up = sc) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 6, 4)); m.position.set(x, 0, 0); up.add(m); return m; }, stone = put(0.5, 0), found = put(0.5, 0), tower = put(20, 0), near = put(0.5, 1900), pot = put(0.3, 0, new THREE.Group()), many = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 4, 3), undefined, 2); sc.add(pot.parent, many); found.visible = false;
  const at = (x, out) => { cam.position.x = x; sc.updateMatrixWorld(true); S.look(sc, cam, out, () => false); }, drawn = m => cam.layers.test(m.layers);
  at(2000, true); assert.deepEqual([stone, tower, near, pot, many].map(drawn), [false, true, true, false, true]); assert.equal(stone.visible, true); assert.equal(found.visible, false);
  /* the middle of the world moves along: nothing changes */ sc.position.x = -2000; at(2000, true); assert.equal(drawn(near), true); assert.equal(drawn(stone), false);
  /* a jump over the map is seen in the very next picture */ at(900, true); assert.equal(drawn(stone), true); at(2000, true); at(10, false); assert.deepEqual([stone, tower, near, pot].map(drawn), [true, true, true, true]); assert.equal(S.count, 0); assert.equal(found.visible, false); await close();
});
