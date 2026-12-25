import * as THREE from 'three';
import { HAVE, WIN } from '../core/origin';
import type { Job } from '../world/contract';
import { CELL } from '../world/layout';
import type { Stream } from '../world/stream';
import { LEAVE, LOAD } from '../world/stream';
import { ACROSS, away, OWN, TILE, type Held } from '../world/tiles';
import { U } from './ink';

/** So many tiles on a side, and so many rows of one that go to the card in one step. */
const WIDE = 4, ROWS = 64;
/**
 * The land round the eye as pictures for the card: height and slope (`uHeight`), what the ground is made of (`uMat`). 2560 m on a side, one point every 2 m.
 * The picture repeats, so a tile always lies in the same one of its 16 places and nothing is moved when somebody walks on: what comes is written where something has gone. Which places are filled stands in `HAVE`; what is not is sea for the water and bare for the grass.
 * Only what is everywhere reads it: grass, water, smoke, and the ground of the tiles. The delta's own ground keeps its own picture (`bakeTextures`), so it is right from any distance; the points of the delta are copied in here for the grass and the water.
 */
export class LandWindow {
  readonly height: THREE.DataTexture; readonly paint: THREE.DataTexture; /** what the crowns of the tiles shade, for their ground far off. The delta has its own (`uShadeMap`), so its places stay empty here */ readonly shade: THREE.DataTexture; private who: string[] = new Array(WIDE * WIDE).fill(''); private open = false;
  constructor(private r: THREE.WebGLRenderer, private delta: { height: THREE.DataTexture; paint: THREE.DataTexture }, private s: Stream) {
    const mk = (type: THREE.TextureDataType, f: THREE.PixelFormat = THREE.RGBAFormat) => { const x = new THREE.DataTexture(null, WIDE * OWN, WIDE * OWN, f, type); x.magFilter = x.minFilter = THREE.LinearFilter; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.source.dataReady = false; x.needsUpdate = true; return x; }; this.height = mk(THREE.HalfFloatType); this.paint = mk(THREE.UnsignedByteType); this.shade = mk(THREE.UnsignedByteType, THREE.RedFormat);
  }
  /** Before anything else comes in: room on the card, the delta as far as it is near, and only then everybody is told to read here. */
  *opening(x: number, z: number): Job {
    this.r.initTexture(this.height); yield; this.r.initTexture(this.paint); this.r.initTexture(this.shade); yield; for (let b = 0; b < ACROSS; b++) for (let a = 0; a < ACROSS; a++) if (away(a, b, x, z) <= LOAD) yield* this.own(a, b);
    U.uHeight.value = this.height; U.uMat.value = this.paint; WIN.land.x = WIN.land.z = TILE - HALF_POINT; WIN.land.size = WIDE * TILE; HAVE.size = (WIDE * TILE) / 2; HAVE.mask = this.mask; this.open = true; this.at(x, z);
  }
  private mask = 0; private slot(a: number, b: number) { return (b & (WIDE - 1)) * WIDE + (a & (WIDE - 1)); }
  private *put(a: number, b: number, owner: string, h: THREE.Texture, p: THREE.Texture, u: number, v: number, dark?: Uint8Array): Job {
    const s = this.slot(a, b), B = new THREE.Box2(), P = new THREE.Vector2(), X = (a & (WIDE - 1)) * OWN, Y = (b & (WIDE - 1)) * OWN; const c = dark ? red(dark, OWN) : (NONE ??= red(new Uint8Array(OWN * ROWS), ROWS)); this.who[s] = owner; this.set(s, false);
    for (let y = 0; y < OWN; y += ROWS) { B.min.set(u, v + y); B.max.set(u + OWN, v + y + ROWS); P.set(X, Y + y); this.r.copyTextureToTexture(h, this.height, B, P); this.r.copyTextureToTexture(p, this.paint, B, P); B.min.set(0, dark ? y : 0); B.max.set(OWN, (dark ? y : 0) + ROWS); this.r.copyTextureToTexture(c, this.shade, B, P); yield ROWS * OWN * 13; } if (dark) c.dispose(); this.set(s, true);
  }
  private set(s: number, on: boolean) { this.mask = on ? this.mask | (1 << s) : this.mask & ~(1 << s); if (this.open) HAVE.mask = this.mask; }
  /** A quarter of the delta, out of its own picture. */
  private own(a: number, b: number) { return this.put(a, b, `delta ${a},${b}`, this.delta.height, this.delta.paint, a * OWN, b * OWN); }
  /** A tile that has come. What was made for the card is let go once it is there. */
  *take(h: Held): Job {
    if (!h.t.look.length) return; const src = (d: Uint16Array | Uint8Array, type: THREE.TextureDataType) => new THREE.DataTexture(d as Uint8Array, OWN, OWN, THREE.RGBAFormat, type), p = src(h.t.look, THREE.HalfFloatType), q = src(h.t.paint, THREE.UnsignedByteType); yield* this.put(h.a, h.b, h.owner, p, q, 0, 0, h.t.shade); p.dispose(); q.dispose(); h.t.look = new Uint16Array(0); h.t.shade = undefined;
  }
  lift(owner: string) { const s = this.who.indexOf(owner); if (s < 0) return; this.who[s] = ''; this.set(s, false); }
  /** Once a frame, with the place of whoever is played. */
  update(x: number, z: number) {
    if (!this.open) return; this.at(x, z); for (let b = 0; b < ACROSS; b++) for (let a = 0; a < ACROSS; a++) { const o = `delta ${a},${b}`, d = away(a, b, x, z), here = this.who.includes(o); if (here && d > LEAVE) { this.s.clock.drop(o); this.lift(o); } else if (!here && d <= LOAD && !this.s.clock.has(o)) this.s.clock.add(o, this.own(a, b), 0, 'draw'); }
  }
  /** The 4 x 4 tiles that can be meant here: a tile comes at 680 m and goes at 760 m, so two that share a place are never there together. */
  private at(x: number, z: number) { HAVE.x = Math.round(x / TILE) * TILE; HAVE.z = Math.round(z / TILE) * TILE; }
}
let NONE: THREE.DataTexture | null = null; const red = (d: Uint8Array, rows: number) => new THREE.DataTexture(d, OWN, rows, THREE.RedFormat, THREE.UnsignedByteType);
/** A point lies in the middle of its dot, and the picture begins with the delta's corner. */
const HALF_POINT = CELL / 2;
