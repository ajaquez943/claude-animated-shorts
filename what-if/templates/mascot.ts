// "You": the recurring What If mascot. The viewer's stand-in in every short, always in the same outfit.
// Copy this file next to toon.ts (src/videos/<name>/). It only uses optional Outfit fields
// (hat "spiky" / hair / shirt / eyeGlow / glow), so the bridge cast is unaffected.
//
// Signature (an original "cool anime lead" design, not any existing character):
//   - messy midnight-navy hair with irregular swept spikes and a jagged fringe
//   - EYES GLOW in the power's colour while the power is on (the power meter): they ignite on the power word,
//     flicker at "Here's the catch", dim through the explanation
//   - dark slate open jacket over a white tee, charcoal jeans, white sneakers
//   - skin is a normal SKINS tone, the house bean head and deadpan lidded eyes
import { bodyFront, bodySide, FrontOpts, Outfit, Pen, SideOpts, SKINS } from "./toon";

export const YOU: Outfit = {
  jacket: "#33384f", // slate open jacket (sleeves + front panels)
  shirt: "#f3f1ec", // white tee
  pants: "#2a2c36",
  boots: "#f4f1ea",
  hat: "spiky",
  hair: "#1d1b2b",
  skin: SKINS[0],
};

/** one colour per power family; the eyes glow in it and fx cards (bursts, rings) reuse it */
export const POWER = {
  size: "#5fd6ff", // shrink / grow
  mind: "#b78cff", // read minds, perfect memory, genius
  time: "#ffc94d", // pause, rewind, never sleep
  body: "#6cf08a", // strength, speed, senses
  world: "#ff6f9c", // everyone else changes, rules of physics change
} as const;
export type PowerKind = keyof typeof POWER;

/** YOU with the power state applied. glow: 0 off .. 1 full. flicker: pass the frame to strobe it (the catch beat). */
export const you = (power: PowerKind | null, glow = 1, flickerFrame?: number): Outfit => {
  if (!power) return YOU;
  let g = glow;
  if (flickerFrame !== undefined) g *= [1, 0.15, 0.9, 0, 0.7, 0.1][flickerFrame % 6];
  return { ...YOU, eyeGlow: POWER[power], glow: g };
};

export const drawYou = (p: Pen, o: Outfit, opts: FrontOpts) => bodyFront(p, o, { seed: 42, ...opts });
export const drawYouSide = (p: Pen, o: Outfit, opts: SideOpts) => bodySide(p, o, { seed: 42, ...opts });

// ---------------- power aura ----------------
// Drawn around "You" while a power is on: ground light pool, wide soft glow, animated flame tongues rising off the
// silhouette, a coloured rim on the outline, and rising sparks. Pure Canvas2D (blur via ctx.filter, Chromium/Remotion).
// The card must have headroom: flames reach ~120 design units above the hair, so keep the 600 x 1000 design canvas.
export type Aura = {
  color: string;
  /** seconds (frame / fps): drives the flame flicker and the sparks */
  t: number;
  /** strength 0..1 (follow the GLOW track; 0 draws the plain body) */
  k: number;
};

const hash = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const mkCanvas = (w: number, h: number): HTMLCanvasElement => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
/** full-resolution soft layers for stills (logo, banner, thumbnails); video frames use the faster reduced layers */
let HQ = false;
export const auraHQ = (on: boolean) => { HQ = on; };
/** scratch canvases reused between frames (cleared and reset on every use) */
const scratch = new Map<string, HTMLCanvasElement>();
const tmp = (name: string, w: number, h: number) => {
  const key = `${name}:${w}x${h}`;
  let c = scratch.get(key);
  if (!c) { c = mkCanvas(w, h); scratch.set(key, c); }
  const x = c.getContext("2d")!;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.filter = "none";
  x.clearRect(0, 0, w, h);
  return c;
};
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/** outline of a standing "You" in design units (feet -> left side -> over the hair -> right side), for flame roots */
const AURA_PATH: [number, number][] = [
  [245, 975], [238, 860], [232, 740], [196, 690], [186, 560], [196, 450], [176, 380], [172, 290], [192, 215],
  [240, 168], [300, 150], [360, 168], [408, 215], [428, 290], [424, 380], [404, 450], [414, 560], [404, 690],
  [368, 740], [362, 860], [355, 975],
];

export const drawYouAura = (ctx: CanvasRenderingContext2D, o: Outfit, opts: FrontOpts, aura: Aura) => {
  let g = ctx;
  const k = Math.max(0, Math.min(1, aura.k));
  const W = g.canvas.width, H = g.canvas.height, m = g.getTransform(), sc = Math.hypot(m.a, m.b);
  // the body on its own layer (needed for glow + rim)
  const body = tmp("body", W, H), bg = body.getContext("2d")!;
  bg.setTransform(m);
  drawYou(new Pen(bg), o, opts);
  if (k <= 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(body, 0, 0); g.restore(); return; }
  const sil = tmp("sil", W, H), sg = sil.getContext("2d")!;
  sg.drawImage(body, 0, 0); sg.globalCompositeOperation = "source-in"; sg.fillStyle = aura.color; sg.fillRect(0, 0, W, H);
  const { color, t } = aura, hot = mixHex(color, "#ffffff", 0.75);
  // seated: the outline drops with the head (torso bottom moves from the hip line to just above the soles)
  const sit = opts.mode === "sit", sq = sit ? 0.678 : 1;
  const path = AURA_PATH.map(([x, y]) => [x, 975 - (975 - y) * sq] as [number, number]);

  g.save();
  // 1. ground light pool
  g.setTransform(m);
  const pool = g.createRadialGradient(300, 975, 0, 300, 975, 210);
  pool.addColorStop(0, rgba(color, 0.55 * k)); pool.addColorStop(1, rgba(color, 0));
  g.fillStyle = pool; g.beginPath(); g.ellipse(300, 975, 210, 46, 0, 0, Math.PI * 2); g.fill();
  // 2. wide soft glow from the silhouette
  // (blurred at 1/4 and 1/2 resolution, then scaled up: same look, a fraction of the cost)
  g.setTransform(1, 0, 0, 1, 0, 0);
  const soft = (q0: number, r: number, a: number, times: number) => {
    const q = HQ ? 1 : q0;
    const w = Math.ceil(W * q), h = Math.ceil(H * q), c = tmp(`soft${q}`, w, h), cg = c.getContext("2d")!;
    cg.filter = `blur(${r * sc * q}px)`; cg.drawImage(sil, 0, 0, w, h);
    g.globalAlpha = a; for (let i = 0; i < times; i++) g.drawImage(c, 0, 0, W, H);
  };
  soft(0.25, 46, 0.9 * k, 2);
  soft(0.5, 16, 0.8 * k, 1);
  g.globalAlpha = 1;
  // 3. flame tongues along the outline, leaning up, flickering
  // drawn on a half-resolution layer (its upscale gives the soft edge the old 1.5 px blur did)
  const fr = HQ ? 1 : 2, fl = tmp("flames", Math.ceil(W / fr), Math.ceil(H / fr)), flg = fl.getContext("2d")!;
  const gMain = g;
  g = flg;
  g.setTransform(m.a / fr, m.b / fr, m.c / fr, m.d / fr, m.e / fr, m.f / fr);
  if (HQ) g.filter = `blur(${1.5 * sc}px)`;
  const tongues: { x: number; y: number; dx: number; dy: number; w: number; h: number }[] = [];
  for (let s = 0; s < path.length - 1; s++) {
    const [ax, ay] = path[s], [bx, by] = path[s + 1], segs = 3;
    for (let j = 0; j < segs; j++) {
      const i = s * segs + j, u = (j + 0.5) / segs, x = ax + (bx - ax) * u, y = ay + (by - ay) * u;
      let nx = by - ay, ny = -(bx - ax); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      if (nx * (x - 300) + ny * (y - (975 - 415 * sq)) < 0) { nx = -nx; ny = -ny; } // outward
      const up = 0.35 + 0.65 * (1 - y / 1000); // flames near the top are taller
      const flick = 0.55 + 0.45 * Math.sin(t * 9 + i * 1.9) * Math.sin(t * 5.3 + i * 0.7) + 0.25 * hash(i, Math.floor(t * 12));
      const h = (60 + 90 * up) * flick * k, sway = Math.sin(t * 4 + i * 1.3) * 0.35;
      let dx = nx * 0.45 + sway, dy = ny * 0.45 - 1; const dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
      tongues.push({ x, y, dx, dy, w: 20 + 10 * hash(i, 3), h });
    }
  }
  const tongue = (q: (typeof tongues)[number], scale: number, fill: string | CanvasGradient) => {
    const h = q.h * scale, w = q.w * scale, px = -q.dy, py = q.dx;
    const tx = q.x + q.dx * h, ty = q.y + q.dy * h;
    g.beginPath();
    g.moveTo(q.x + px * w, q.y + py * w);
    g.quadraticCurveTo(q.x + q.dx * h * 0.55 + px * w * 0.9, q.y + q.dy * h * 0.55 + py * w * 0.9, tx, ty);
    g.quadraticCurveTo(q.x + q.dx * h * 0.55 - px * w * 0.9, q.y + q.dy * h * 0.55 - py * w * 0.9, q.x - px * w, q.y - py * w);
    g.closePath(); g.fillStyle = fill; g.fill();
  };
  for (const q of tongues) {
    const gr = g.createLinearGradient(q.x, q.y, q.x + q.dx * q.h, q.y + q.dy * q.h);
    gr.addColorStop(0, rgba(color, 0.85 * k)); gr.addColorStop(0.6, rgba(color, 0.45 * k)); gr.addColorStop(1, rgba(color, 0));
    tongue(q, 1, gr);
  }
  for (const q of tongues) {
    const gr = g.createLinearGradient(q.x, q.y, q.x + q.dx * q.h * 0.5, q.y + q.dy * q.h * 0.5);
    gr.addColorStop(0, rgba(hot, 0.8 * k)); gr.addColorStop(1, rgba(hot, 0));
    tongue(q, 0.5, gr);
  }
  flg.filter = "none";
  g = gMain;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(fl, 0, 0, W, H);
  // 4. the body
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(body, 0, 0);
  // 5. rim light: outer edge bands of the silhouette (left + right + top) in a hot tint of the colour
  const rim = tmp("rim", W, H), rg = rim.getContext("2d")!, d = 5 * sc;
  for (const [ox, oy] of [[d, 0], [-d, 0], [0, d]] as const) {
    const band = tmp("band", W, H), b2 = band.getContext("2d")!;
    b2.drawImage(sil, 0, 0); b2.globalCompositeOperation = "destination-out"; b2.drawImage(sil, ox, oy);
    rg.drawImage(band, 0, 0);
  }
  rg.globalCompositeOperation = "source-in"; rg.fillStyle = hot; rg.fillRect(0, 0, W, H);
  // rim only on hair, head and torso (on thin legs it turns them into white sticks)
  if (!sit) { rg.setTransform(m); rg.globalCompositeOperation = "destination-out"; rg.fillStyle = "#000"; rg.fillRect(0, 760, 600, 300); } rg.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 0.9 * k; g.drawImage(rim, 0, 0);
  { const w = Math.ceil(W / 2), h = Math.ceil(H / 2), c = tmp("rimsoft", w, h), cg = c.getContext("2d")!;
    cg.filter = `blur(${2 * sc}px)`; cg.drawImage(rim, 0, 0, w, h); g.globalAlpha = 0.7 * k; g.drawImage(c, 0, 0, W, H); }
  g.globalAlpha = 1;
  // 6. sparks rising in front
  g.setTransform(m);
  for (let i = 0; i < 18; i++) {
    const life = (t * (0.45 + 0.35 * hash(i, 1)) + hash(i, 2)) % 1;
    const x = 300 + (hash(i, 3) - 0.5) * 340 + Math.sin(t * 3 + i) * 14, y = 960 - life * 860 * sq, r = (3 + 4 * hash(i, 4)) * (1 - life * 0.6);
    const a = k * Math.sin(Math.PI * life);
    g.fillStyle = rgba(color, 0.5 * a); g.beginPath(); g.arc(x, y, r * 2.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = rgba(hot, a); g.beginPath(); g.moveTo(x, y - r * 1.8); g.lineTo(x + r, y); g.lineTo(x, y + r * 1.8); g.lineTo(x - r, y); g.closePath(); g.fill();
  }
  g.restore();
};

const mixHex = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};

/** the hero pose with the aura: calm neutral face, slight head tilt, eyes + aura in the power colour */
export const drawYouPowered = (g: CanvasRenderingContext2D, power: PowerKind, t: number, k = 1, opts: FrontOpts = {}) =>
  drawYouAura(g, you(power, k), { mode: "stand", expr: "neutral", headTilt: -3, ...opts }, { color: POWER[power], t, k });
