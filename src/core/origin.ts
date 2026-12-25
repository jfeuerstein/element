import * as THREE from 'three';

/** Where the middle of the drawing lies.
 *  The simulation keeps TRUE metres everywhere, however far out. A graphics card has only seven digits, so what is drawn is counted from a middle that moves with the player in steps: DRAWN = TRUE - O. The scene hangs at -O and the camera hangs in the scene, so every `modelMatrix`, `viewMatrix`, `cameraPosition` and `vWP` in a shader is a drawn place, and so is every `matrixWorld` and `getWorldPosition` in the code. In the delta O is 0 and both are the same.
 *  - From a world matrix to a true place: `trueAt`. From a true place to the picture or into a drawn frame: `toScreen`, `aim`, `drawn`.
 *  - A uniform that holds a place is a `Spot`: code reads and writes `.at` (true), the shader is given `.value` (drawn).
 *  - A pattern that lies on the world is looked up with `laid` in the shader (`LAID`), a list of true places is compared with `p+uOrg`, a picture of the land is read through its window (`inWin`), the end of the land is asked of `rimAt`.
 *  `tools/world/readers.mjs` finds whoever reads a place and does none of this. */
export const O = { x: 0, z: 0 };
/** Only for tools/world/origin.mjs, which carries the whole delta somewhere else to see whether it still looks the same: where what is written down as x, z in shaders then has its 0. Never set it in the game. */
export const HOME = { x: 0, z: 0 };
let scene: THREE.Object3D | null = null;
/** From here on the picture may be moved: the camera goes into the scene. */
export function root(sc: THREE.Object3D, cam: THREE.Object3D) { scene = sc; if (cam.parent !== sc) sc.add(cam); place(); }
function place() { if (!scene) { if (O.x || O.z) throw Error('origin: call root() first'); return; } scene.position.set(-O.x, 0, -O.z); scene.updateMatrixWorld(true); }
/** Put the middle of the drawing there, in true metres. Whole sheets (1280 m), or the patterns shift by a hair. */
export function shift(x: number, z: number) { if (x === O.x && z === O.z) return; if (!Number.isFinite(x + z)) throw Error(`origin: no place: ${x}, ${z}`); O.x = x; O.z = z; place(); }
export const STEP = 1280;
/** Let the middle follow somebody: always the middle of a sheet, and a new one only once he is well inside it, so that walking along a border does not make it jump to and fro. True when it moved. */
export function follow(x: number, z: number, slack = 90) { const go = (v: number, o: number) => (Math.abs(v - o) > STEP / 2 + slack ? Math.round(v / STEP) * STEP : o), X = go(x, O.x), Z = go(z, O.z); if (X === O.x && Z === O.z) return false; shift(X, Z); return true; }

/** A drawn place (out of a world matrix) becomes a true one, in place. */
export const trueAt = <T extends { x: number; z: number }>(v: T) => { v.x += O.x; v.z += O.z; return v; };
/** A true place becomes a drawn one, in place: copy it first if it is still needed. */
export const drawn = <T extends { x: number; z: number }>(v: T) => { v.x -= O.x; v.z -= O.z; return v; };
/** Turn something to look at a true place. */
export const aim = (o: THREE.Object3D, p: { x: number; y: number; z: number }) => o.lookAt(p.x - O.x, p.y, p.z - O.z);
/** Where in the picture a true place lies, -1 to 1; z over 1 is behind the eye. `v` is overwritten. */
export const toScreen = (v: THREE.Vector3, cam: THREE.Camera) => drawn(v).project(cam);

/** A place given to shaders. `flat`: x and y of it are x and z on the ground. */
export class Spot<T extends THREE.Vector3 | THREE.Vector4> {
  private out: T; constructor(/** the true place: read and write this one */ public at: T, private flat = false) { this.out = at.clone() as T; }
  /** what the shader is given, never to be written */ get value(): T { if (!O.x && !O.z) return this.at; const o = this.out; (o as THREE.Vector4).copy(this.at as THREE.Vector4); o.x -= O.x; if (this.flat) o.y -= O.z; else o.z -= O.z; return o; }
}
/** The same for a list of places. */
export class Spots<T extends THREE.Vector3 | THREE.Vector4> { private s: Spot<T>[]; private v: T[]; constructor(public at: T[], flat = false) { this.s = at.map(a => new Spot(a, flat)); this.v = at.slice(); } get value(): T[] { if (!O.x && !O.z) return this.at; for (let i = 0; i < this.s.length; i++) this.v[i] = this.s[i].value; return this.v; } }
/** Many copies of one thing (an InstancedMesh, places written into a buffer) are written counted from a middle of their own, or the last digits are lost far out. Call it when the first copy is written, then write true - base. */
export const seat = (m: THREE.Object3D) => { m.position.set(O.x, 0, O.z); return m.position; };

/** Pictures of the land, read by place: which square of the world each one holds. The delta's own cover the whole delta. */
export const WIN = { land: { x: 0, z: 0, size: 1280 }, survey: { x: 0, z: 0, size: 1280 }, lamps: { x: 0, z: 0, size: 1280 } };
/** Where in such a picture a true place lies, 0 to 1; outside is less or more. */
export const inWin = (w: { x: number; z: number; size: number }, x: number, z: number): [number, number] => [(x - w.x) / w.size + 0.5, (z - w.z) / w.size + 0.5];
const win = (w: { x: number; z: number; size: number }) => { const v = new THREE.Vector3(); return { get value() { return v.set(O.x - w.x, O.z - w.z, w.size); } }; };
/** Where the drawn land ends in paper and mist. A side where a neighbour lies is `Infinity`. */
export const RIM = { x0: -640, x1: 640, z0: -640, z1: 640 };
const v2 = new THREE.Vector2(), n2 = new THREE.Vector2(), v4 = new THREE.Vector4(), far = (v: number) => Math.min(1e6, v);
/** What `LAID` needs. Goes into every material with the rest of `U`. */
export const ORIGIN_U = {
  /** drawn + uOrg = true */ uOrg: { get value() { return v2.set(O.x - HOME.x, O.z - HOME.z); } },
  /** what is left of it for patterns whose size changes with the distance: they are counted from the middle of the drawing, or far out they turn to dust. 0 but in the test */ uNear: { get value() { return near ? n2.set(O.x - HOME.x, O.z - HOME.z) : n2.set(0, 0); } },
  uWin: win(WIN.land), uWinS: win(WIN.survey), uWinL: win(WIN.lamps), uRim: { get value() { return v4.set(far(RIM.x1 - 640 - O.x), far(O.x - RIM.x0 - 640), far(RIM.z1 - 640 - O.z), far(O.z - RIM.z0 - 640)); } },
};
let near = false; /** for the test */ export const counted = (fromHome: boolean) => { near = fromHome; };

export const LAID = /* glsl */`
#ifndef LAID
#define LAID
uniform vec2 uOrg, uNear; uniform vec3 uWin, uWinS, uWinL; uniform vec4 uRim;
/** A picture that repeats, laid on the world and not on the drawing: p/s and p*k, p a drawn place. The whole turns are left out before they cost digits. */
vec2 laid(vec2 p, float s){ return p/s+fract(uOrg/s); }
vec2 laidK(vec2 p, vec2 k){ return p*k+fract(uOrg*k); }
vec2 laidK(vec2 p, float k){ return p*k+fract(uOrg*k); }
/** Where a drawn place lies in a picture of the land. */
vec2 inWin(vec2 p, vec3 w){ return (p+w.xy)/w.z+.5; }
/** How far out a drawn place lies, as the delta counts it: 640 is the end of the land. */
float rimAt(vec2 p){ return max(max(p.x-uRim.x, -p.x-uRim.y), max(p.y-uRim.z, -p.y-uRim.w)); }
#endif
`;
