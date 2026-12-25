// The stage and nothing on it, for pictures (shots.mjs).
import { Stage } from './stage';
import { F4, FRAMES } from '../../src/regions/stair/places/plan';
const s = new Stage(document.body); s.open().then(() => { (window as any).__s = Object.assign(s, { F4, FRAMES }); }, e => { console.error('stage: ' + (e.stack || e)); });
