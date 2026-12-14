// Procedural armoured hide for the monster: a MeshStandardMaterial patched with
//  - Worley-cell scales (domed plates with deep grooves between them),
//  - a craggy fbm layer on top (scars, roughness),
//  - grooves darkened in the albedo so the scale pattern reads even in flat light.
// Everything is computed in the mesh's object space in the fragment shader (no UVs needed) and the
// normal is bumped with screen-space derivatives, so it works on every lumpy part. Detail fades out
// when the cells get smaller than a pixel to avoid shimmering in wide shots.
import * as THREE from "three";

export type SkinOpts = { color: string; rough?: number; cell?: number; depth?: number; crag?: number; groove?: number; stretch?: [number, number, number] };

const GLSL = /* glsl */ `
varying vec3 vOP;
uniform float uCell, uDepth, uCrag, uGroove;
uniform vec3 uStretch;
vec3 h33(vec3 p) { p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453123); }
float h31(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
vec2 worley(vec3 p) {
  vec3 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 g = vec3(float(x), float(y), float(z)), o = h33(i + g) * 0.85 + 0.075, r = g + o - f; float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return sqrt(vec2(d1, d2));
}
float vnoise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = 0.0, w = 0.5; for (int o = 0; o < 4; o++) { a += (1.0 - abs(vnoise(p) * 2.0 - 1.0)) * w; p *= 2.07; w *= 0.5; } return a; }
// x: height, y: groove mask (0 in the grooves), z: detail fade
vec3 skinH(vec3 op) {
  vec3 p = op * uStretch * uCell;
  float fw = length(fwidth(p));
  float fade = 1.0 - smoothstep(0.35, 1.1, fw);
  vec2 w = worley(p), w2 = worley(p * 2.3 + 7.1);
  float edge = smoothstep(0.0, 0.16, w.y - w.x), edge2 = smoothstep(0.0, 0.12, w2.y - w2.x);
  float dome = 1.0 - clamp(w.x * 0.9, 0.0, 1.0);
  float crag = fbm(op * uCrag);
  float h = edge * 0.55 + dome * 0.45 + edge2 * 0.18 + crag * 0.45;
  return vec3(h * fade + crag * 0.3 * (1.0 - fade), mix(1.0, edge * mix(0.75, 1.0, edge2), fade), fade);
}
vec3 bumpN(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection) {
  vec3 vSigmaX = dFdx(surf_pos.xyz), vSigmaY = dFdy(surf_pos.xyz), vN = surf_norm;
  vec3 R1 = cross(vSigmaY, vN), R2 = cross(vN, vSigmaX);
  float fDet = dot(vSigmaX, R1) * faceDirection;
  vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
  return normalize(abs(fDet) * surf_norm - vGrad);
}
`;

export const skin = (o: SkinOpts) => {
  const m = new THREE.MeshStandardMaterial({ color: o.color, roughness: o.rough ?? 0.62, metalness: 0.06 });
  const u = {
    uCell: { value: o.cell ?? 55 }, uDepth: { value: o.depth ?? 1.0 }, uCrag: { value: o.crag ?? 140 }, uGroove: { value: o.groove ?? 0.4 },
    uStretch: { value: new THREE.Vector3(...(o.stretch ?? [1, 1, 1])) },
  };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOP = position;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\n" + GLSL)
      .replace("#include <color_fragment>", "#include <color_fragment>\nvec3 sk = skinH(vOP);\ndiffuseColor.rgb *= mix(uGroove, 1.0, sk.y) * (0.82 + 0.3 * sk.x);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = bumpN(-vViewPosition, normal, vec2(dFdx(sk.x), dFdy(sk.x)) * uDepth, faceDirection);")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (1.0 - sk.y) * 0.3, 0.0, 1.0);");
  };
  m.customProgramCacheKey = () => "monster-skin";
  return m;
};
