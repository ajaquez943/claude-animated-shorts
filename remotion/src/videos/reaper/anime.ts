// Anime cel shader for the 3D sets: patches every MeshToonMaterial in a set after it is built.
// - two-tone light/shadow with an anti-aliased edge (fwidth) instead of the stepped gray ramp
// - hue-shifted shadows: the shadow side is tinted cool (violet-blue), with a darker core band
// - a soft sky-coloured rim on surfaces that turn away from the camera
import * as THREE from "three";

export type AnimeLook = { shadow: string; core: number; rim: string; rimK: number; edge: number; grain: number };
export const ANIME_DAY: AnimeLook = { shadow: "#9a90d8", core: 0.8, rim: "#bfe8ff", rimK: 0.3, edge: 0.03, grain: 0.14 };
export const ANIME_NIGHT: AnimeLook = { shadow: "#6e62b8", core: 0.75, rim: "#9a8cff", rimK: 0.35, edge: 0.03, grain: 0.12 };

const GRADIENT = /* glsl */ `
uniform vec3 uShadowTint;
uniform float uCore;
uniform float uEdge;
uniform float uGrain;
uniform float uWood;
varying vec3 vWPos;
float h3( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float vnoise( vec3 x ) {
  vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( mix( h3( i ), h3( i + vec3( 1, 0, 0 ) ), f.x ), mix( h3( i + vec3( 0, 1, 0 ) ), h3( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
              mix( mix( h3( i + vec3( 0, 0, 1 ) ), h3( i + vec3( 1, 0, 1 ) ), f.x ), mix( h3( i + vec3( 0, 1, 1 ) ), h3( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z );
}
// painted surface: soft blotches + fine brush streaks; wood: warped grain rings and plank seams
vec3 paintTex( vec3 c ) {
  vec3 p = vWPos;
  float blot = vnoise( p * 0.9 ) * 0.6 + vnoise( p * 2.7 ) * 0.4;
  float streak = vnoise( vec3( p.x * 9.0, p.y * 1.2, p.z * 9.0 ) );
  float k = ( blot - 0.5 ) * 1.0 + ( streak - 0.5 ) * 0.5;
  c *= 1.0 + k * uGrain;
  if ( uWood > 0.5 ) {
    float along = abs( p.x ) > 0.0 ? p.x : 0.0;
    float g = sin( ( p.y * 14.0 + p.z * 3.0 + vnoise( p * vec3( 0.6, 3.0, 3.0 ) ) * 6.0 ) ) * 0.5 + 0.5;
    float seam = smoothstep( 0.04, 0.0, abs( fract( p.y * 2.2 + p.z * 0.0 ) - 0.5 ) - 0.46 );
    c *= 0.86 + 0.2 * g;
    c *= 1.0 - 0.35 * seam;
  }
  return c;
}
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
  const hsl = m.color.getHSL({ h: 0, s: 0, l: 0 });
  const wood = !m.map && hsl.h > 0.02 && hsl.h < 0.11 && hsl.s > 0.3 && hsl.l > 0.12 && hsl.l < 0.42;
  const shadow = new THREE.Color(look.shadow), rim = new THREE.Color(look.rim).multiplyScalar(look.rimK);
  m.onBeforeCompile = (s) => {
    s.uniforms.uShadowTint = { value: shadow };
    s.uniforms.uCore = { value: look.core };
    s.uniforms.uEdge = { value: look.edge };
    s.uniforms.uRim = { value: rim };
    s.uniforms.uGrain = { value: look.grain };
    s.uniforms.uWood = { value: wood ? 1 : 0 };
    s.vertexShader = s.vertexShader
      .replace("void main() {", "varying vec3 vWPos;\nvoid main() {")
      .replace("#include <project_vertex>", "#include <project_vertex>\n  vWPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <gradientmap_pars_fragment>", GRADIENT)
      .replace("void main() {", "uniform vec3 uRim;\nvoid main() {")
      .replace("#include <color_fragment>", "#include <color_fragment>\n  diffuseColor.rgb = paintTex( diffuseColor.rgb );")
      .replace("#include <opaque_fragment>", RIM);
  };
  m.customProgramCacheKey = () => `anime2-${wood ? 1 : 0}`;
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

/** soft cast shadows from the set's key light: toon meshes cast and receive, character cards cast their silhouettes */
export const animeShadows = (root: THREE.Object3D) => {
  let key: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!key && (o as THREE.DirectionalLight).isDirectionalLight) key = o as THREE.DirectionalLight; });
  if (!key) return;
  const d = key as THREE.DirectionalLight;
  d.position.normalize().multiplyScalar(40);
  d.castShadow = true;
  d.shadow.mapSize.set(4096, 4096);
  const sc = d.shadow.camera as THREE.OrthographicCamera;
  sc.left = sc.bottom = -24; sc.right = sc.top = 24; sc.near = 1; sc.far = 100; sc.updateProjectionMatrix();
  d.shadow.bias = -0.0006; d.shadow.normalBias = 0.03; d.shadow.radius = 5;
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mat = m.material as THREE.Material & { map?: THREE.Texture | null; alphaTest?: number };
    if ((mat as THREE.MeshToonMaterial).isMeshToonMaterial) { m.castShadow = true; m.receiveShadow = true; return; }
    const basic = mat as THREE.MeshBasicMaterial;
    if (basic.isMeshBasicMaterial && basic.map && (basic.map as THREE.CanvasTexture).isCanvasTexture && basic.alphaTest > 0 && basic.blending === THREE.NormalBlending && basic.depthWrite && m.geometry.type === "PlaneGeometry") {
      m.castShadow = true;
      m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: basic.map, alphaTest: 0.5, side: THREE.DoubleSide });
    }
  });
};

/** key light direction in view space (xy), updated each frame by the comp; shared by every character card */
export const CARD_LIGHT = { value: new THREE.Vector2(-0.6, 0.8) };

const CARD_PARS = /* glsl */ `
uniform vec2 uKey;
uniform sampler2D uBlur;
uniform vec3 uCardShadow;
uniform vec3 uCardRim;
float bA( vec2 uv ) { return texture2D( uBlur, uv ).a; }
`;
// 2.5D volume: a blurred copy of the silhouette acts as a soft height field, lit from the key light direction
const CARD_SHADE = /* glsl */ `
#include <map_fragment>
{
  vec2 L = normalize( uKey ) * vec2( 1.0, 0.6 );
  float b = bA( vMapUv );
  float d = bA( vMapUv + L * 0.05 ) - bA( vMapUv - L * 0.05 );
  float edge = clamp( 1.0 - b, 0.0, 1.0 );
  float lum = dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) );
  float body = smoothstep( 0.07, 0.14, lum );
  float away = smoothstep( 0.02, 0.22, d ), toward = smoothstep( 0.02, 0.22, -d );
  diffuseColor.rgb *= mix( vec3( 1.0 ), uCardShadow * 0.92, away * body );
  diffuseColor.rgb *= mix( 0.92, 1.05, clamp( vMapUv.y * 1.4 - 0.2, 0.0, 1.0 ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * 1.15 + 0.03, toward * ( 1.0 - smoothstep( 0.35, 0.6, edge ) ) * body );
  diffuseColor.rgb += uCardRim * toward * smoothstep( 0.3, 0.55, edge ) * body * ( 0.5 + 0.5 * lum );
}
`;

type CardShade = { src: THREE.Texture; cv: HTMLCanvasElement; g: CanvasRenderingContext2D; tmp: HTMLCanvasElement; tg: CanvasRenderingContext2D; tex: THREE.CanvasTexture; ver: number };
const SHADED: CardShade[] = [];

/** volume shading for character cards (opaque canvas cards that cast shadows) */
export const animeCards = (root: THREE.Object3D, look: AnimeLook) => {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mat = m.material as THREE.MeshBasicMaterial;
    if (!(mat.isMeshBasicMaterial && mat.map && (mat.map as THREE.CanvasTexture).isCanvasTexture && mat.alphaTest > 0 && mat.blending === THREE.NormalBlending && mat.depthWrite && m.geometry.type === "PlaneGeometry")) return;
    if (mat.userData.animeCard) return;
    mat.userData.animeCard = true;
    const img = mat.map!.image as HTMLCanvasElement;
    const cv = document.createElement("canvas"); cv.width = Math.round(img.width / 4); cv.height = Math.round(img.height / 4);
    const tex = new THREE.CanvasTexture(cv);
    const tmp = document.createElement("canvas"); tmp.width = cv.width; tmp.height = cv.height;
    const cs: CardShade = { src: mat.map!, cv, g: cv.getContext("2d")!, tmp, tg: tmp.getContext("2d", { willReadFrequently: true })!, tex, ver: -1 };
    SHADED.push(cs);
    const sh = new THREE.Color(look.shadow).lerp(new THREE.Color("#ffffff"), 0.1), rim = new THREE.Color(look.rim).lerp(new THREE.Color("#fff2c0"), 0.4).multiplyScalar(0.8);
    mat.onBeforeCompile = (s) => {
      s.uniforms.uKey = CARD_LIGHT; s.uniforms.uBlur = { value: tex };
      s.uniforms.uCardShadow = { value: sh }; s.uniforms.uCardRim = { value: rim };
      s.fragmentShader = s.fragmentShader.replace("void main() {", CARD_PARS + "\nvoid main() {").replace("#include <map_fragment>", CARD_SHADE);
    };
    mat.customProgramCacheKey = () => "animeCard4";
    mat.needsUpdate = true;
  });
};

/** refresh the blurred silhouettes of cards that were redrawn this frame */
export const updateCardShading = () => {
  for (const c of SHADED) {
    if (c.src.version === c.ver) continue;
    c.ver = c.src.version;
    const w = c.cv.width, h = c.cv.height;
    // solid silhouette only (auras and glows are semi-transparent), then blurred into a soft height field
    c.tg.clearRect(0, 0, w, h);
    c.tg.drawImage(c.src.image as HTMLCanvasElement, 0, 0, w, h);
    const id = c.tg.getImageData(0, 0, w, h), px = id.data;
    for (let i = 3; i < px.length; i += 4) px[i] = px[i] > 235 ? 255 : 0;
    c.tg.putImageData(id, 0, 0);
    c.g.clearRect(0, 0, w, h);
    c.g.filter = `blur(${Math.round(w * 0.07)}px)`;
    c.g.drawImage(c.tmp, 0, 0);
    c.g.filter = "none";
    c.tex.needsUpdate = true;
  }
};
