// Small toolkit for the What If sets: flat Canvas2D cards in a simple procedural 3D toon world.
// - Card: a plane carrying a Canvas2D drawing (characters, props, effects), anchored at a design point (default the
//   soles of a toon.ts character, x 300 / y 975 in the 600 x 1000 design space). Cards live on the NOINK layer.
// - toon(): cel-shaded MeshToonMaterial (3 bands) for set pieces, optionally with a painted canvas texture.
// - paint(): canvas texture helper (planks, wallpaper, grass ...), sRGB, repeatable.
// - glowDisc(): additive radial glow quad whose colour can exceed 1, so the bloom picks it up (aura light, lamps).
import * as THREE from "three";
import { NOINK } from "./ink";

export const mkCanvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
export const hash = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** 0..1 ramp from a to b (seconds), smoothstepped */
export const ramp = (t: number, a: number, b: number) => { const x = clamp01((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

export type CardOpts = {
  /** design space size (default 600 x 1000, the toon.ts character space) */
  dw?: number; dh?: number;
  /** design point that sits at the card's local origin (default soles: 300, 975) */
  ax?: number; ay?: number;
  /** canvas pixels per design unit (resolution) */
  res?: number;
  /** soft edges (glows): no depth write */
  soft?: boolean;
  additive?: boolean;
};

export class Card {
  readonly cv: HTMLCanvasElement;
  readonly g: CanvasRenderingContext2D;
  readonly tex: THREE.CanvasTexture;
  readonly mesh: THREE.Mesh;
  readonly mat: THREE.MeshBasicMaterial;
  private key = "";
  private o: Required<CardOpts>;
  /** widthM: world width of the whole design space in metres */
  constructor(widthM: number, opts: CardOpts = {}) {
    const o = (this.o = { dw: 600, dh: 1000, ax: 300, ay: 975, res: 1.2, soft: false, additive: false, ...opts });
    this.cv = mkCanvas(Math.round(o.dw * o.res), Math.round(o.dh * o.res));
    this.g = this.cv.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(this.cv);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;
    const hM = (widthM * o.dh) / o.dw;
    const geo = new THREE.PlaneGeometry(widthM, hM);
    // move the anchor design point to the origin
    geo.translate(widthM * (0.5 - o.ax / o.dw), hM * (o.ay / o.dh - 0.5), 0);
    this.mat = new THREE.MeshBasicMaterial({
      map: this.tex, transparent: true, alphaTest: o.soft ? 0 : 0.004, depthWrite: !o.soft,
      blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.layers.set(NOINK);
    this.mesh.renderOrder = o.soft ? 2 : 1;
  }
  /** redraw with fn in design units; skipped when key is unchanged */
  draw(key: string, fn: (g: CanvasRenderingContext2D) => void) {
    if (key === this.key) return;
    this.key = key;
    const g = this.g, s = this.o.res;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.cv.width, this.cv.height);
    g.setTransform(s, 0, 0, s, 0, 0);
    fn(g);
    this.tex.needsUpdate = true;
  }
  /** multiply the drawing by a light colour (values > 1 brighten / bloom) */
  tint(r: number, g: number, b: number) { this.mat.color.setRGB(r, g, b); return this; }
}

const gradMap = (() => {
  let tex: THREE.DataTexture | null = null;
  return () => {
    if (tex) return tex;
    const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
    tex = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
    tex.minFilter = tex.magFilter = THREE.NearestFilter;
    tex.needsUpdate = true;
    return tex;
  };
})();

export const toon = (color: THREE.ColorRepresentation, map?: THREE.Texture, extra: THREE.MeshToonMaterialParameters = {}) =>
  new THREE.MeshToonMaterial({ color, map, gradientMap: gradMap(), ...extra });

export const paint = (w: number, h: number, fn: (g: CanvasRenderingContext2D, w: number, h: number) => void, rx = 1, ry = 1) => {
  const c = mkCanvas(w, h), g = c.getContext("2d")!;
  fn(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  return t;
};

const discTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = mkCanvas(256, 256), g = c.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    t = new THREE.CanvasTexture(c);
    return t;
  };
})();

/** additive glow quad (size in metres); set .material.color to an HDR colour to make it bloom */
export const glowDisc = (size: number, color: THREE.ColorRepresentation, flat = false) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({
    map: discTex(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  if (flat) m.rotation.x = -Math.PI / 2;
  m.layers.set(NOINK);
  m.renderOrder = 3;
  return m;
};

/** soft contact shadow under a card (on the ground plane) */
export const blob = (w: number, d: number, opacity = 0.35) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({
    map: discTex(), color: "#000000", transparent: true, depthWrite: false, opacity,
  }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.004;
  m.layers.set(NOINK); m.renderOrder = 0;
  return m;
};

export const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y + h / 2, z);
  return m;
};

/** a vertical gradient backdrop (sky / void) that never gets inked */
export const backdrop = (top: string, bottom: string, size = 120) => {
  const t = paint(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.SphereGeometry(size, 24, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, depthWrite: false, fog: false }));
  m.layers.set(NOINK); m.renderOrder = -1; m.frustumCulled = false;
  return m;
};

/** shot camera state */
export type Cam = { pos: [number, number, number]; look: [number, number, number]; fov?: number; roll?: number; focus?: number; cInf?: number };
export const camLerp = (a: Cam, b: Cam, t: number): Cam => ({
  pos: a.pos.map((v, i) => lerp(v, b.pos[i], t)) as Cam["pos"],
  look: a.look.map((v, i) => lerp(v, b.look[i], t)) as Cam["look"],
  fov: lerp(a.fov ?? 40, b.fov ?? 40, t), roll: lerp(a.roll ?? 0, b.roll ?? 0, t),
  focus: a.focus !== undefined && b.focus !== undefined ? lerp(a.focus, b.focus, t) : b.focus ?? a.focus,
  cInf: lerp(a.cInf ?? 0, b.cInf ?? 0, t),
});

/** a set: built once per shot, posed every frame from the shot-local time t (s) */
export type SetPiece = {
  root: THREE.Object3D;
  update: (t: number, T: number) => Cam;
  light: "day" | "golden";
  bg: string;
};

/** smooth in-out on 0..1 (clamped) */
export const ease = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
