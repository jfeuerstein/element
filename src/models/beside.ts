import type { Vector4 } from 'three';
/** A coat beside something round and upright that is carried on one arm (`Draw.pail`): whatever of it would hang into the bucket or over its rim is pushed back towards the body, as far as the staves reach and a finger more. `uPail`: its middle, counted from between the feet, and how wide it is; no width, no bucket. Below the rim the cloth keeps clear altogether, above it less and less, and beside it it comes round in a slope, so that nothing is torn. Runs in DRAPE (skin.ts), last of all that moves a coat, and so cloth, trim, ink and outline agree. */
export const PAIL = `if(uPail.w > 0. && cape < .5 && (aFold.w > .001 || aFold.x > 80.)){ vec2 n = -normalize(uPail.xz+vec2(1e-5, 0.)), d = transformed.xz-uPail.xz; float s = dot(d, n), q = abs(dot(d, vec2(-n.y, n.x))), R = uPail.w, wl = q < R ? sqrt(max(0., R*R-q*q)) : (R-q)*1.2, k = 1.-smoothstep(.15, .46, transformed.y-uPail.y); transformed.xz += n*max(0., wl-s)*k; }
`;
/** A width of 0 is no bucket. */
export const pailOf = (v: Vector4, p?: readonly [number, number, number, number]) => { if (p) v.set(p[0], p[1], p[2], p[3]); else v.w = 0; };
