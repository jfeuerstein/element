import * as THREE from 'three';
import type { Rig } from '../../../models/people';

/** How somebody sits in the bath: upright, the head level, the chin a hand's breadth over the water, so that one sees the neck and the collar. The seat is one step for everybody and people are not equally tall, so whoever is short sits higher, and whoever leans back does too: it goes by the chin and not by the feet. */
const C = new THREE.Vector3(), CHIN = 0.115, MORE = 0.02;
/** How high the chin is over the soles, as this body sits just now: one height less another, both out of the same drawing. */
const chin = (r: Rig) => { r.head.updateWorldMatrix(true, false); return C.set(0, 0, 0.07).applyMatrix4(r.head.matrixWorld).y - r.root.matrixWorld.elements[13]; };
/** At what height such a body has to stand, for water at `water`. `n` tells them apart: some have it a little nearer. */
export const seat = (r: Rig, water: number, n = 0) => water + CHIN + MORE * ((n * 0.37) % 1) - chin(r);
/** After the pose is drawn. `up`: how far the head goes back, in radians. */
export function afloat(r: Rig, water: number, n: number, up = 0) { r.head.rotation.x = -r.hips.rotation.x - r.chest.rotation.x - up; r.root.position.y = seat(r, water, n); }
