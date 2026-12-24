// How the sculpted fire and water are coloured (`Flip` in flip.ts). Tones come from which way a face turns to the eye and from what was painted into the points, so they hold from every side.
/** Fire: airbrushed bands from a pale heart to an orange edge, then a halo that dies away. uA: cooled 0-1, streaks 0-1, stretch behind the head, where the head ends. */
export const FIRE = `
vec3 fcol(float g){ vec3 q = mix(vec3(1.30,.075,.004), vec3(1.66,.22,.005), smoothstep(-.10,.10,g)); q = mix(q, vec3(1.82,.50,.010), smoothstep(.12,.34,g)); q = mix(q, vec3(1.92,.98,.030), smoothstep(.32,.60,g)); q = mix(q, vec3(1.97,1.40,.095), smoothstep(.56,.94,g)); q = mix(q, vec3(1.99,1.72,.46), smoothstep(.90,1.14,g)); return mix(q, vec3(2.0,1.93,1.28), smoothstep(1.12,1.42,g)); }
vec4 look(){ float nv = clamp(dot(normalize(vN), normalize(vE)), 0., 1.), th = vT.x, g = (.06+1.40*th)*(.40+.60*nv*nv)-uA.x*.50; /* th is how hot it is there: white in the heart, orange in the grooves */
  float t = vT.y-.5, k = uA.y*smoothstep(.15,.5,nv); g += (.16*smoothstep(.0,.025,t)*smoothstep(.20,.05,t)-.52*smoothstep(-.17,-.012,t)*smoothstep(.012,-.004,t))*k*(1.-.45*smoothstep(.85,1.2,g)); /* one flame lies over the next: a clean bright edge, and behind it the airbrush falls off into orange */
  return vec4(fcol(max(g, .01)), 1.); }`;
export const FIRE_HALO = `vec4 halo(float f){ f = min(1., f/mix(.96, .62, vT.x)); float a = pow(f, 3.6)*.74*(1.-uA.x*.5); return vec4(mix(vec3(.84,.17,.012), vec3(1.60,.30,.010), smoothstep(.35,1.,f)), a); }`;
/** What happens to a thrown body: behind the head (uA.w) it is drawn out to uA.z times its length, its end is led to the fist (uB.xyz, as sculpted; uB.w how long it is), and on the way it swings out in an arc by uC.xy, so that it shows past whoever threw it. */
export const TRAIL = `{ float b = -p.z-uA.w; if(b > 0.){ p.z = -uA.w-b*uA.z; n = normalize(vec3(n.xy, n.z/max(uA.z,.2))); float q = clamp(b/max(uB.w,.01), 0., 1.2); p += uB.xyz*q*q*(3.-2.*min(q,1.)); } { float L = uA.w+uB.w*uA.z, a = clamp(-p.z/max(L,.01), 0., 1.), s = sin(3.14159*a); p.xy += uC.xy*s*s; n.z += dot(uC.xy, n.xy)*3.14159*sin(6.28318*a)/max(L,.01); n = normalize(n); } }`;
/** The wide soft light round a burst or a ball: a round body that is clear at its edge, so it looks the same from every side. */
export const GLOW = { vert: `varying vec3 vN, vE; uniform float uR; void main(){ vec4 w = modelMatrix*vec4(position,1.), e = viewMatrix*w, c = viewMatrix*modelMatrix*vec4(0.,0.,0.,1.); vN = mat3(modelMatrix)*normal; vE = cameraPosition-w.xyz; gl_Position = projectionMatrix*e; vec4 f = projectionMatrix*vec4(e.xy, min(c.z+uR, -.2), 1.); gl_Position.z = f.z/f.w*gl_Position.w; }`,
  frag: `varying vec3 vN, vE; uniform float uK; void main(){ float f = clamp(dot(normalize(vN), normalize(vE)), 0., 1.), a = uK*f*f*(.35+.65*f*f); if(a < .004) discard; gl_FragColor = vec4(mix(vec3(1.10,.20,.012), vec3(1.75,.46,.03), f*f), a); }` };
export const WATER = `
float h3i(vec2 p){ vec2 q = fract(floor(p+.5)*vec2(.1031,.1130)); q += dot(q, q.yx+3.33); return fract((q.x+q.y)*q.x*7.); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h3i(i),h3i(i+vec2(1.,0.)),f.x), mix(h3i(i+vec2(0.,1.)),h3i(i+1.),f.x), f.y); }
vec4 look(){ vec3 n = normalize(vN), e = normalize(vE); float nv = clamp(dot(n,e), 0., 1.), up = n.y*.8+.30*dot(n, normalize(cross(e, vec3(0.,1.,0.)))), s = vT.y;
  vec3 o = mix(vec3(.010,.075,.60), vec3(.018,.22,.98), smoothstep(-.16,-.06,up)); o = mix(o, vec3(.04,.42,1.12), smoothstep(.36,.46,up)*.9);
  o = mix(o, vec3(.008,.050,.42), .85*smoothstep(.040, .022, abs(s-.42)-.030)*smoothstep(.15,.35,nv)); /* the dark current */ o = mix(o, vec3(.26,.74,1.2), .85*smoothstep(.012, .0, abs(s-.60)-.010)); o = mix(o, vec3(.05,.46,1.14), .7*smoothstep(.66,.70,s)); /* and two light strokes beside it */
  o = mix(o, vec3(.16,.62,1.18), .85*smoothstep(.40,.26,nv)); /* thin at the edge, so it is paler there */
  float f = vT.x; o = mix(o, vec3(.30,.78,1.2), smoothstep(.30,.36,f)); o = mix(o, mix(vec3(.56,.86,1.18), vec3(1.2,1.3,1.34), smoothstep(-.42,-.30,up)), smoothstep(.47,.53,f)); return vec4(o, mix(.90, 1., smoothstep(.30,.50,f))); }`;
