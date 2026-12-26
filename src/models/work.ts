import * as THREE from 'three';
import { clamp, lerp } from '../core/math';
import { Geo } from './geo';
import { HELD_LINE, MATS, ownLine } from './kit';
import type { V3 } from './sdf';
import { between, type Draw, type Hand } from './moves';

/** Hands with something in them: what working people hold, and how they work with it. A tool with a handle runs from its foot (y = 0) up. */
export type Tool = 'book' | 'broom' | 'hoe' | 'rake' | 'pot' | 'peel' | 'sack';
/** Who does which work. Everybody else who sweeps has a broom. */
export const TOOL: Record<string, Tool> = { rilla: 'rake', t1: 'hoe', f1: 'rake', daro: 'pot' };
const mesh = (g: Geo) => { const q = g.build(), m = new THREE.Mesh(q, MATS.held); m.castShadow = true; m.add(new THREE.Mesh(ownLine(q), HELD_LINE)); m.renderOrder = m.children[0].renderOrder = 1; return m; };
const LEN: Record<string, number> = { broom: 1.42, hoe: 1.74, rake: 1.74, peel: 1.72 };
export function toolMesh(k: Tool): THREE.Object3D[] {
  const g = new Geo(); if (k === 'book') { /* a surveyor's notebook, open on the palm, and a brush */ g.box(0.27, 0.011, 0.185, 0x6d3526, 0, -0.011, 0); g.box(0.122, 0.014, 0.165, 0xefe3c4, -0.064, 0, 0, 0.98); g.box(0.122, 0.014, 0.165, 0xf4ead0, 0.064, 0, 0, 0.98); for (let i = 0; i < 4; i++) g.box(0.07 - (i % 2) * 0.02, 0.0012, 0.007, 0x5b4a4c, -0.066, 0.0142, -0.05 + i * 0.03); g.box(0.075, 0.0012, 0.055, 0xb9764a, 0.062, 0.0142, 0.015); const b = new Geo(); b.tube([[0, 0.012, 0], [0, 0.12, 0], [0, 0.2, 0]], 0.0065, 0.005, 6, 0xb98a4e); b.cyl(0.0085, 0.0055, 0.03, 6, 0x2b2226, 0, 0, 0); return [mesh(g), mesh(b)]; }
  if (k === 'pot') { g.lathe([[0.035, 0], [0.075, 0.012], [0.105, 0.06], [0.112, 0.1], [0.1, 0.135], [0.106, 0.15], [0.094, 0.15], [0.088, 0.12], [0.05, 0.03]], 14, [0xa5603f, 0xa5603f, 0xb46c48, 0xb46c48, 0x7c4430, 0x7c4430, 0x5e3426, 0x5e3426]); return [mesh(g)]; }
  if (k === 'sack') { /* across the shoulders of whoever carries it, tied at one end */ g.push(0, 0.12, -0.3, 0.12, 0.2, 0.1); g.blob(0.3, 0xd8c8a0, 0, 0.1, 0, 0.78, 0.09, 1); g.blob(0.24, 0xcdb98c, 0.2, 0.1, 0.01, 0.8, 0.09, 1); g.blob(0.08, 0xb39a6c, 0.44, 0.13, 0.02, 0.9, 0.05, 1); g.pop(); return [mesh(g)]; }
  g.tube([[0, 0.12, 0], [0.006, 0.6, 0], [-0.004, 1.0, 0], [0.004, LEN[k], 0]], 0.0135, 0.012, 7, 0x8a6238);
  if (k === 'broom') { g.cyl(0.028, 0.02, 0.1, 8, 0x6d3526, 0, 0.2, 0); g.cyl(0.088, 0.03, 0.22, 9, 0xc79a4c, 0, 0, 0, true, [0.72, 1]); g.cyl(0.036, 0.034, 0.018, 9, 0x4d3a36, 0, 0.19, 0); }
  if (k === 'hoe') { g.beam([0, 0.13, -0.01], [0, 0.0, 0.17], 0.13, 0x7d7a80, 0.014); g.cyl(0.022, 0.018, 0.07, 7, 0x4d4448, 0, 0.1, 0); }
  if (k === 'rake') { g.box(0.46, 0.03, 0.035, 0x7a5531, 0, 0.075, 0); for (let i = -4; i <= 4; i++) g.cyl(0.006, 0.009, 0.085, 5, 0x5d4028, i * 0.052, 0, 0); }
  if (k === 'peel') { g.box(0.3, 0.36, 0.014, 0xb08a5c, 0, 0.02, 0); g.box(0.2, 0.1, 0.014, 0xb08a5c, 0, 0.36, 0, 0.5); }
  return [mesh(g)];
}
const S = Math.sin, C = Math.cos, W2 = Math.PI * 2, ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
/** Both hands on a handle whose foot is at `foot` and which leans along `up`. */
function grip(foot: V3, up: V3, low: number, high: number, elL: V3, elR: V3): { L: Hand; R: Hand; staff: undefined; slide: number } { const n = Math.hypot(...up), p = (k: number): V3 => [foot[0] + (up[0] / n) * k, foot[1] + (up[1] / n) * k + 0.03, foot[2] + (up[2] / n) * k - 0.05]; const out = (v: V3, x: number): V3 => [v[0] + x, v[1], v[2]]; /* the hollow of the fist lies further in than the wrist */ return { L: { at: [0, 0, 0], to: out(p(high), 0.05), el: elL, fist: 1 }, R: { at: [0, 0, 0], to: out(p(low), -0.05), el: elR, fist: 1 }, staff: undefined, slide: -low }; }
const BASE = { l: { at: [0.17, 0.2] as [number, number], yaw: 0.25 }, r: { at: [-0.17, -0.14] as [number, number], yaw: -0.65 } };
/** A long pull across the front, the bristles staying down, and a short way back above the floor. */
function broom(t: number): Draw { const u = (t * 0.62) % 1, a = u < 0.58 ? ease(u / 0.58) : 1 - ease((u - 0.58) / 0.42), y = u < 0.58 ? 0 : 0.09 * S(Math.PI * clamp((u - 0.58) / 0.42)), x = lerp(-0.4, 0.2, a), k = a - 0.5; return { h: 0.95 - 0.012 * S(W2 * u), by: [0.05 * k * 2, 0], hip: [-0.12 + 0.24 * k, 0.1, 0.04 * k], chest: [-0.2 + 0.7 * k, 0.28, 0.1 * k], head: [0.7 * k * 0.6, 0.36, 0], ...grip([x, y - 0.08, 0.52 - 0.08 * Math.abs(k)], [0.02 - 0.36 * k, 1, -0.12] /* upright enough to stay in front of the chest */, 0.76, 1.1, [0.9, -0.5, -0.3], [-0.9, -0.3, -0.5]), foot: y, ...BASE, sk: 0.06 }; }
/** The two wrists where the arms can bring them, the handle going past the left hip and never through it; the blade is wherever that puts it, on the ground or above it (`foot`). */
const chop = (h: number, by: [number, number], hip: V3, chest: V3, head: V3, R: V3, L: V3, foot: number): Draw => ({ h, by, hip, chest, head, L: { at: [0, 0, 0], to: L, el: [0.9, -0.1, -0.7], fist: 1 }, R: { at: [0, 0, 0], to: R, el: [-0.9, -0.3, -0.5], fist: 1 }, l: { at: [0.17, 0.3], yaw: 0.2 }, r: { at: [-0.19, -0.2], yaw: -0.7 }, sk: 0.12, slide: -1.05, foot });
/** Up, down, and the earth drawn towards the toes. */
const HOE = [chop(0.95, [-0.03, -0.1], [-0.2, -0.05, 0], [-0.3, 0.04, 0], [-0.1, 0.26, 0], [0.0, 1.24, 0.34], [0.28, 1.42, 0.0], 0.7), chop(0.84, [0.02, 0.06], [-0.3, 0.3, 0], [-0.4, 0.5, 0.02], [0.1, 0.55, 0], [-0.02, 0.79, 0.54], [0.23, 1.08, 0.36], 0), chop(0.88, [-0.01, -0.06], [-0.3, 0.2, 0], [-0.45, 0.32, 0], [0.1, 0.5, 0], [0.03, 0.86, 0.34], [0.27, 1.21, 0.17], 0)];
function hoe(t: number): Draw { const u = (t * 0.5) % 1; return u < 0.3 ? between(HOE[2], HOE[0], ease(u / 0.26)) : u < 0.4 ? between(HOE[0], HOE[1], ((u - 0.3) / 0.1) ** 2) : u < 0.5 ? HOE[1] : between(HOE[1], HOE[2], ease((u - 0.5) / 0.35)); }
const TAKE = { ...HOE[1], foot: 0.1 };
function rake(t: number): Draw { const u = (t * 0.45) % 1; return u < 0.55 ? between(HOE[1], HOE[2], ease(u / 0.5)) : between(HOE[2], u < 0.95 ? TAKE : between(TAKE, HOE[1], (u - 0.95) / 0.05), ease((u - 0.55) / 0.4)); }
/** A loaf goes in on a long board: forward with both arms and half the body, a jerk so that it slides off, and back; then a look at how it is doing. */
export const pushes = (t: number) => { const u = (t * 0.17) % 1; return u < 0.2 ? ease(u / 0.2) : u < 0.3 ? 1 - 0.12 * S(Math.PI * (u - 0.2) / 0.1) : u < 0.44 ? 1 - ease((u - 0.3) / 0.14) : 0; };
function peel(t: number): Draw { const s = pushes(t), z = 0.36 * s; return { h: 0.93 - 0.03 * s, by: [0, 0.1 * s], hip: [-0.24, 0.05 + 0.16 * s, 0], chest: [-0.34, 0.08 + 0.3 * s, 0], head: [0.3, 0.14 - 0.1 * s + 0.02 * S(t * 0.7), 0], ...grip([0.08, 1.0, 1.52 + z], [0.12, 0.05, -1], 1.08, 1.4, [0.9, -0.3, -0.7], [-0.9, -0.5, -0.2]), l: { at: [0.16, 0.3], yaw: 0.2 }, r: { at: [-0.17, -0.22], yaw: -0.7, heel: 0.2 * s }, sk: 0.08 }; }
export const labour = (k: Tool, t: number): Draw => (k === 'peel' ? peel(t) : k === 'hoe' ? hoe(t) : k === 'rake' ? rake(t) : broom(t));

/** Reading and writing on one's feet: whoever it is keeps the line that is theirs, the book lies on the left palm. Now and then the brush stops and the eyes go up to check. */
export function writing(d: Draw, t: number, k: number, front: number): Draw { const c = (t % 9.5) / 9.5, off = ease((c - 0.72) / 0.05) * (1 - ease((c - 0.93) / 0.05)), q = 1.06 * k, z = front + 0.2, w = S(t * 9) * 0.012 * (1 - off), x = ((t * 0.35) % 1) * 0.07 * (1 - off);
  return { ...d, chest: [d.chest[0] * 0.5, d.chest[1] + 0.06, d.chest[2] * 0.8], head: [lerp(0.04, d.head[0] - 0.25, off), lerp(0.44, 0.02, off), d.head[2] * 0.7], L: { at: [0, 0, 0], to: [0.045, q - 0.02, z - 0.02], el: [0.8, -1, -0.35], fist: 0, f: [-0.6, 0.02, 0.8], p: [0, 1, -0.12] }, R: { at: [0, 0, 0], to: [lerp(-0.12 + x, -0.13, off), lerp(q + 0.145 + w, q + 0.215, off), lerp(z + 0.0 + w * 0.5, z - 0.06, off)], el: [-1, -0.75, -0.2], fist: 0.75, f: [0.55, -0.5, 0.6], p: [0.6, -0.7, -0.3] } }; }
/** A bowl on the left palm, turned slowly, the right thumb going round the rim. */
export function potting(d: Draw, t: number, k: number, front: number): Draw { const q = 1.0 * k, z = front + 0.19, a = t * 1.7; return { ...d, chest: [d.chest[0] * 0.5, d.chest[1] + 0.08, d.chest[2] * 0.8], head: [-0.08 + 0.05 * S(t * 0.6), 0.46, d.head[2]], L: { at: [0, 0, 0], to: [0.05, q, z - 0.03], el: [0.9, -0.9, -0.3], fist: 0.2, f: [-0.6, 0, 0.8], p: [0, 1, 0] }, R: { at: [0, 0, 0], to: [-0.11 + 0.02 * C(a), q + 0.21 + 0.008 * S(a * 2), z + 0.0 + 0.025 * S(a)], el: [-1, -0.5, -0.2], fist: 0.3, f: [0.5, -0.8, 0.35], p: [0.8, 0.4, -0.2] } }; }

const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), e = new THREE.Euler();
/** Lays the book on the palm and puts the brush between the fingers; or the bowl. */
export function place(root: THREE.Object3D, hL: THREE.Object3D, hR: THREE.Object3D, k: Tool, m: THREE.Object3D[], t: number) {
  root.updateWorldMatrix(true, true); const R = root.getWorldQuaternion(q0), sc = root.getWorldScale(v1).y, set = (o: THREE.Object3D, h: THREE.Object3D, at: THREE.Vector3, w: THREE.Quaternion) => { if (o.parent !== h) h.add(o); o.quaternion.copy(h.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(w); o.position.copy(h.worldToLocal(at)); };
  const palm = hL.localToWorld(v0.set(-0.012, -0.085, 0.004)).addScaledVector(Y, 0.024 * sc); if (k === 'pot') { set(m[0], hL, palm.addScaledVector(Y, -0.004 * sc), q1.copy(R).multiply(new THREE.Quaternion().setFromEuler(e.set(0.1, t * 1.7, 0.05)))); return; }
  /* it rests on the thumb and the finger joints: lower, they come up through the page */ set(m[0], hL, palm.addScaledVector(Y, 0.036 * sc), q1.copy(R).multiply(new THREE.Quaternion().setFromEuler(e.set(0.12, 0.06, 0.15)))); if (m[1]) { const tip = hR.localToWorld(v0.set(0.02, -0.1, 0.012)), up = new THREE.Vector3(-0.3, 1, -0.12).normalize().applyQuaternion(R); set(m[1], hR, tip.addScaledVector(up, -0.075 * sc), q1.setFromUnitVectors(Y, up)); }
}
