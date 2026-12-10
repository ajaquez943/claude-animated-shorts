// Anime cel shader for the 3D sets: patches every MeshToonMaterial in a set after it is built.
// - two-tone light/shadow with an anti-aliased edge (fwidth) instead of the stepped gray ramp
// - hue-shifted shadows: the shadow side is tinted cool (violet-blue), with a darker core band
// - a soft sky-coloured rim on surfaces that turn away from the camera
import * as THREE from "three";

export type AnimeLook = { shadow: string; core: number; rim: string; rimK: number; edge: number };
export const ANIME_DAY: AnimeLook = { shadow: "#9a90d8", core: 0.8, rim: "#bfe8ff", rimK: 0.22, edge: 0.02 };
export const ANIME_NIGHT: AnimeLook = { shadow: "#6e62b8", core: 0.75, rim: "#9a8cff", rimK: 0.3, edge: 0.02 };

const GRADIENT = /* glsl */ `
uniform vec3 uShadowTint;
uniform float uCore;
uniform float uEdge;
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
  float d = dot( normal, lightDirection );
  float aa = max( fwidth( d ), 1e-4 ) + uEdge;
  float lit = smoothstep( 0.02 - aa, 0.02 + aa, d );
  float core = smoothstep( -0.45 - aa, -0.45 + aa, d );
  vec3 sh = uShadowTint * mix( uCore, 1.0, core );
  return mix( sh, vec3( 1.0 ), lit );
}
`;

const RIM = /* glsl */ `
{
  vec3 vdir = normalize( vViewPosition );
  float rimF = pow( 1.0 - clamp( dot( normalize( normal ), vdir ), 0.0, 1.0 ), 3.0 );
  outgoingLight += uRim * rimF * ( 0.35 + 0.65 * diffuseColor.rgb );
}
#include <opaque_fragment>
`;

const patch = (m: THREE.MeshToonMaterial, look: AnimeLook) => {
  if (m.userData.anime) return;
  m.userData.anime = true;
  const shadow = new THREE.Color(look.shadow), rim = new THREE.Color(look.rim).multiplyScalar(look.rimK);
  m.onBeforeCompile = (s) => {
    s.uniforms.uShadowTint = { value: shadow };
    s.uniforms.uCore = { value: look.core };
    s.uniforms.uEdge = { value: look.edge };
    s.uniforms.uRim = { value: rim };
    s.fragmentShader = s.fragmentShader
      .replace("#include <gradientmap_pars_fragment>", GRADIENT)
      .replace("void main() {", "uniform vec3 uRim;\nvoid main() {")
      .replace("#include <opaque_fragment>", RIM);
  };
  m.customProgramCacheKey = () => `anime-${look.shadow}-${look.rim}`;
  m.needsUpdate = true;
};

/** apply the anime cel shader to every toon material under root */
export const animeShade = (root: THREE.Object3D, look: AnimeLook) => {
  root.traverse((o) => {
    const mats = (o as THREE.Mesh).material;
    if (!mats) return;
    (Array.isArray(mats) ? mats : [mats]).forEach((m) => { if ((m as THREE.MeshToonMaterial).isMeshToonMaterial) patch(m as THREE.MeshToonMaterial, look); });
  });
};
