import type { V3 } from './sdf';
import type { Draw, Foot, Hand } from './moves';

/** Over in a roll: a dive over one shoulder and once round as a ball, chin in, knees to the chest, the arms round the shins. The turn goes on by about a sixth in every drawing, so each is one clear step of it: hands out, on the shoulder, on the back, feet over, up. Terms as in moves.ts; drawn over the right shoulder with the left leg leading. */
const C = Math.cos, S = Math.sin, over = (v: V3, a: number): V3 => [v[0], v[1] * C(a) - v[2] * S(a), v[1] * S(a) + v[2] * C(a)];
/** Curled up and turned over by `a`: the hips are `h` over the ground and `z` ahead, `curl` is how far the back is rounded, `open` how far the shins have let go of the thighs, `side` how far it lies over the one shoulder. */
const ball = (a: number, h: number, z: number, curl: number, open: number, side: number): Draw => {
  const f = (s: number): Foot => { const q = over([s * 0.075, -0.13 - 0.12 * open, 0.2 + 0.2 * open], a); return { at: [q[0] + side * 0.1, z + q[2]], y: 0.01, ay: h * 0.874 + q[1], heel: a + 0.35 - 0.5 * open, yaw: s * 0.06, knee: C(a) * 0.25 + S(a) > 0 ? s * 0.06 : Math.PI - s * 0.06 }; };
  const g = (s: number): Hand => ({ at: over([-s * 0.1, -0.52, 0.5 + 0.1 * open], a + curl * 0.5), el: over([s, -0.25, 0.1], a + curl), fist: 0.45, f: over([-s, -0.2, 0.1], a + curl), p: over([0, 0.1, -1], a + curl) });
  return { h, by: [0, z], hip: [side * 0.15, a, side * 0.2], chest: [side * 0.5, a + curl, side * 0.5], head: [side * 0.6, a + curl + 0.8, side * 0.7], L: g(1), R: g(-1), l: f(1), r: f(-1), sk: 0 };
};
const F = (at: [number, number], y: number, heel: number, yaw: number, knee?: number): Foot => ({ at, y, heel, yaw, knee });
export const ROLL: Draw[] = [
  { h: 0.66, by: [0, 0.14], hip: [-0.15, 0.95, 0.05], chest: [0.35, 1.35, 0.1], head: [0.1, 1.2, 0], L: { at: [0.25, -0.62, 0.62], el: [1, 0.1, 0], fist: 0, f: [-0.3, -0.5, 0.8], p: [0, -0.9, -0.4] }, R: { at: [-0.12, -0.66, 0.72], el: [-1, 0.2, 0], fist: 0, f: [0.4, -0.5, 0.8], p: [0, -0.9, -0.4] }, l: F([0.1, -0.24], 0, 1.05, 0.1), r: F([-0.12, -0.52], 0.22, 1.5, -0.15), sk: 0.5 },
  ball(2.75, 0.72, 0.02, 1.1, 0.2, 0.5), ball(3.85, 0.31, 0.0, 1.0, 0, 0.2), ball(4.95, 0.11, 0.0, 0.85, 0.5, 0),
  { h: 0.5, by: [0, -0.02], hip: [-0.3, 0.42, 0.02], chest: [0.35, 0.95, 0.05], head: [0.05, 0.1, 0], L: { at: [0.62, -0.5, -0.35], el: [0.7, 0.3, -1], fist: 0.3, p: [-0.3, 0.9, 0] }, R: { at: [-0.3, -0.72, 0.5], el: [-1, 0.1, -0.2], fist: 0.1, f: [0, -0.8, 0.6], p: [0, -0.5, -0.9] }, l: F([0.14, 0.24], 0, 0, 0.12), r: F([-0.16, -0.42], 0, 1.1, -0.2), sk: 0.6 }];
/** When each of them comes, as shares of the roll: the ones on the floor are quick. */
const AT = [0.295, 0.415, 0.53, 0.765];
export const rollStep = (t: number) => { let i = 0; while (i < 4 && t >= AT[i]) i++; return i; };
/** A coat round somebody curled up. Its own rule (hung.ts) lets it fall, and upside down it stood off the belt like a bell turned over. Here it is wrapped: over the seat and along the back of the thighs behind, tucked in between thigh and belly in front, no wider than the two legs side by side. `uTuck` is 1 in those drawings and 0 in all others. Runs in DRAPE (skin.ts) after everything else that moves a coat. */
export const TUCK = `if(uTuck > 0. && hung > .5){ mat4 hm = bindMatrixInverse*getBoneMatrix(0.)*bindMatrix; mat3 h3 = mat3(hm); vec3 D = h3*vec3(0.,-1.,0.), Z = h3*vec3(0.,0.,1.); vec3 tl = mat3(bindMatrixInverse*getBoneMatrix(9.)*bindMatrix)*vec3(0.,-1.,0.), tr = mat3(bindMatrixInverse*getBoneMatrix(12.)*bindMatrix)*vec3(0.,-1.,0.);
 float ly = aFold.x > 64. ? .012 : aFold.x > 25. ? .006 : aFold.x < -50. ? -.010 : aFold.x < -20. ? -.004 : 0., px = step(64., aFold.x)*step(abs(aFold.z-.04), .003) > .5 ? (aFold.x-70.)/30. : position.x, fy = aFold.y, al = max(0., fy-.075), ph = mix(atan(dot(tr, Z), dot(tr, D)), atan(dot(tl, Z), dot(tl, D)), smoothstep(-.07, .07, px)); if(ph < 0.) ph += 6.2832*step(ph, -1.6);
 vec2 e = vec2(px/.186, position.z/.128), q = e/max(1., length(e)); float ro = q.y*(.128+ly), x = q.x*(.186+ly), r = max(.03, abs(ro)), bk = smoothstep(.02, -.03, ro); float th = mix(ph*smoothstep(0., .07, al), min(ph, al/r), bk), l = mix(al, max(0., al-r*ph), bk);
 vec3 p = vec3(x+position.x-px, position.y+fy-.075+max(0., .075-fy)+ro*sin(th)-l*cos(th), ro*cos(th)+l*sin(th)); transformed = mix(transformed, (hm*vec4(p, 1.)).xyz, uTuck); hungV = normalize(mix(hungV, h3*vec3(0., -cos(th), sin(th)), uTuck)); }
`;
