// The drawn contour of an animal. It follows the people's line near and far (`hullFor` in skin.ts) but is about twice as strong, takes a dark shade of the colour it goes round, and swells where a brush would lean: underneath and on the side away from the light.
import * as THREE from 'three';
import { U } from '../render/ink';
export const beastHull = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
beastHull.onBeforeCompile = s => {
  Object.assign(s.uniforms, { uSunDir: U.uSunDir, uPxM: U.uPxM, uPxK: U.uPxK, uLineW: U.uLineW });
  s.vertexShader = ('attribute vec4 aFace; attribute vec3 aHull; uniform vec3 uSunDir; uniform float uPxM, uPxK, uLineW;\n' + s.vertexShader).replace('#include <project_vertex>', `vec4 mvPosition = modelViewMatrix*vec4( transformed, 1. ); float hl = length( aHull ); vec3 hn = normalize( normalMatrix*( mat3( skinMatrix )*( hl > .001 ? aHull/hl : normal ) ) );
    float pm = uPxM/max( -mvPosition.z, .2 ), near = smoothstep( 20., 62., 900.*pm/uPxM ), pale = smoothstep( .45, .75, dot( color.rgb, vec3( .3, .59, .11 ) ) ); /* the people's width in pixels: thick as a pen close by, never under a pixel, thinner again a long way off */
    float w = clamp( uLineW*pm, .86*uPxK/900.*mix( .38, 1., near ), 5.6*uPxM/900. );
    vec3 sun = ( viewMatrix*vec4( uSunDir, 0. ) ).xyz, lit = normalize( vec3( clamp( sun.x*2.4, -.8, .8 ), .95, .30 ) ); /* lit from above and one side of the page, as the body is */
    w *= mix( 1.4, 2., near )*mix( mix( .68, 1.05, pale ) /* a white edge in the light still needs its line */, 1.42, smoothstep( -.75, .65, -dot( hn, lit ) ) )*( .94+.12*sin( position.y*23.+position.x*13.+position.z*17. ) );
    mvPosition.xyz += hn*( w/pm*hl ); gl_Position = aFace.x > 50. ? vec4( 2., 2., 2., 1. ) : projectionMatrix*mvPosition;`);
  s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float li = dot( diffuseColor.rgb, vec3( .3, .59, .11 ) ); vec3 hu = diffuseColor.rgb/max( li, 1e-3 ); /* round something white it is as dark as anywhere, only a little warm */
    diffuseColor.rgb = mix( vec3( 1.10, .96, 1.02 ), hu, .92 )*clamp( li*.30, .0045, .021 );`).replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a = .016;');
};
beastHull.customProgramCacheKey = () => 'beasthull';
