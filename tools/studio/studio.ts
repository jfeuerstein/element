// People on a plain ground, without the world: the game's own figures and shaders, many views in one picture, in seconds instead of minutes.
// Driven by tools/studio/shot.mjs. The last pass of the game (post.ts) is left out, so the fine pen inside a figure is missing here.
import * as THREE from 'three';
import { person, animate, type Rig, type Look } from '../../src/models/people';
import { CREW, NPCS, CROWD, CAME, PLAYER } from '../../src/data/cast'; import { HEADS } from '../../src/data/crowd';
import { U } from '../../src/render/ink'; import { FOLK } from '../folk';
import { faceOf, rowsOf } from '../../src/models/head';
import { TU } from '../../src/game/tuning';
const looks = new Map<string, Look>([['player', { id: 'player', ...PLAYER } as Look], ...[...CREW, ...NPCS, ...CROWD, ...CAME, ...FOLK].map(w => [w.id, w.look] as [string, Look]), ...HEADS.map(h => [h.id, { ...h.look, id: h.id }] as [string, Look]), ...HEADS.flatMap(h => h.wear.map((q, i) => [`${h.id}:${i}`, { ...h.look, beard: q.beard ?? 'none', head: { id: h.id, side: 1, wide: 1, tall: 1, on: q.on } }] as [string, Look])) /* every way to wear a head of the crowd */]);
const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); R.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.append(R.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(0xb9c4c8);
const sun = new THREE.DirectionalLight(0xfff0d2, 3.1), hemi = new THREE.HemisphereLight(0xa9c4dc, 0x9a8f80, 1.25); sc.add(sun, sun.target, hemi);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, depthTest: false, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D t; void main(){ gl_FragColor = vec4(pow(texture2D(t, u).rgb, vec3(1./2.2)), 1.); }' })), qs = new THREE.Scene(), qc = new THREE.Camera(); qs.add(quad); quad.frustumCulled = false;
const rigs = new Map<string, Rig>();
export interface Shot { id: string; an: number; el?: number; /** half height of the picture in head heights, and where its middle is above the head joint */ size?: number; mid?: number; /** and how far ahead of it: .07 for a look at nose and mouth */ mz?: number; body?: boolean; mood?: number; open?: number; pose?: any; t?: number; f?: number; /** where the sun stands, and whether angles count from where the face looks and not from the chest */ sun?: [number, number, number]; face?: boolean; /** the head held upright and straight, as on a model sheet */ rest?: boolean }
(window as any).studio = {
  ids: [...looks.keys()], look: (id: string) => looks.get(id),
  forget: () => { for (const r of rigs.values()) sc.remove(r.root); rigs.clear(); },
  rig: (id: string) => { let r = rigs.get(id); if (!r) { r = person(looks.get(id)!); r.u.uShade.value = 1; sc.add(r.root); rigs.set(id, r); } return r; },
  /** a figure as plain numbers, for the Blender scripts: mesh, joints at rest, and the measures its face is drawn with */
  dump(id: string) { const r = this.rig(id), geo = r.mesh.geometry, sk = r.mesh.skeleton, F = faceOf(r.look as any), attrs: any = {};
    const b64 = (a: any) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
    for (const k in geo.attributes) { const a = geo.attributes[k] as THREE.BufferAttribute; attrs[k] = { size: a.itemSize, type: a.array.constructor.name, data: b64(a.array) }; }
    return { bones: sk.boneInverses.map((m, i) => ({ i, parent: sk.bones.indexOf(sk.bones[i].parent as THREE.Bone), m: m.clone().invert().elements.slice(), s: sk.bones[i].scale.toArray() })), attrs, index: { type: geo.index!.array.constructor.name, data: b64(geo.index!.array) }, look: r.look, dim: r.dim, keep: r.root.scale.x, face: F, rows: rowsOf(F) }; },
  /** draws a sheet: one cell per shot */
  sheet(shots: Shot[], cols: number, cw: number, ch: number, ss = 2) {
    const rows = Math.ceil(shots.length / cols), W = cols * cw, H = rows * ch; R.setSize(W, H, false); R.autoClear = false; R.clear();
    const rt = new THREE.WebGLRenderTarget(cw * ss, ch * ss, { type: THREE.HalfFloatType, samples: 4 }); (quad.material as THREE.ShaderMaterial).uniforms.t.value = rt.texture; rt.texture.generateMipmaps = false;
    const dir = new THREE.Vector3(); U.uSunCol.value.copy(sun.color); U.uColorAll.value = 1; U.uGlow.value.set(0, 0, 0, 0);
    shots.forEach((s, i) => { dir.set(...(s.sun ?? [0.45, 0.78, 0.5])).normalize(); U.uSunDir.value.copy(dir); sun.position.copy(dir).multiplyScalar(50); const r = this.rig(s.id); for (const [k, q] of rigs) q.root.visible = k === s.id; r.root.position.set(0, 0, 0); r.root.rotation.y = 0.35;
      if (s.mood !== undefined) { r.face.fix = [s.mood, s.open ?? -1]; r.face.mood = s.mood; } const n = s.pose ? 1 : 14; for (let k = 0; k < n; k++) animate(r, s.pose ?? { mode: 'idle' }, (s.t ?? 2) + k / 30, 1 / 30); r.root.updateMatrixWorld(true);
      if (s.rest) { const q = new THREE.Quaternion(); r.head.parent!.getWorldQuaternion(q); r.head.quaternion.copy(q.invert().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.35))); if (s.mood !== undefined) r.head.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r.face.nod, 0, r.face.lean))); /* what a mood does to the way the head is carried belongs to the expression */ r.root.updateMatrixWorld(true); }
      const e = r.head.matrixWorld, hs = e.getMaxScaleOnAxis(), c = s.body ? new THREE.Vector3(0, (s.mid ?? 0.9) * 1, 0) : new THREE.Vector3(0, s.mid ?? 0.095, s.mz ?? 0).applyMatrix4(e), f = s.f ?? 11.5, half = s.body ? s.size ?? 1.0 : (s.size ?? 0.2) * hs, d = half / Math.tan((f * Math.PI) / 360), A = (s.face ? Math.atan2(e.elements[8], e.elements[10]) : 0.35) + (s.an * Math.PI) / 180, E = ((s.el ?? 0) * Math.PI) / 180;
      const cam = new THREE.PerspectiveCamera(f, cw / ch, 0.12, 200); cam.position.set(c.x + Math.sin(A) * Math.cos(E) * d, c.y + Math.sin(E) * d, c.z + Math.cos(A) * Math.cos(E) * d); cam.lookAt(c); cam.updateMatrixWorld();
      const h = ch * ss; U.uPxM.value = h * 0.5 * cam.projectionMatrix.elements[5]; U.uPxK.value = Math.min(U.uPxM.value, h * 1.4); U.uRimW.value = TU.rim; U.uLineW.value = TU.line * (0.66 + (s.body ? 0 : TU.lineClose)); U.uCam.value.copy(cam.position);
      R.setRenderTarget(rt); R.setViewport(0, 0, cw * ss, ch * ss); R.setScissorTest(false); R.autoClear = true; R.render(sc, cam); R.autoClear = false; R.setRenderTarget(null); R.setViewport((i % cols) * cw, H - (Math.floor(i / cols) + 1) * ch, cw, ch); R.render(qs, qc); });
    rt.dispose(); return R.domElement.toDataURL('image/png');
  },
};
