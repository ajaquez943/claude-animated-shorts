// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  build?: Build;
  /** what-if mascot extras (all optional; unset = bridge cast unchanged): beanie pom colour + glow 0..1,
   *  round glasses frame colour, puffer vest colour (worn over `jacket`, which then reads as the shirt/sleeves) */
  pom?: string; glow?: number; glasses?: string; vest?: string;
  /** romcom blush on the cheeks 0..1 */
  blush?: number;
  /** long hair (with hat "hair"): a back layer down past the shoulders + two side locks framing the face */
  longHair?: boolean;
  /** school uniform bits: pleated skirt, sweater vest (V-neck over the shirt colour = jacket), collar bow, necktie,
   *  bare-leg colour, knee socks, hair buns (with longHair) */
  skirt?: string; knit?: string; bow?: string; tie?: string; legs?: string; socks?: string; buns?: boolean;
  /** open jacket look: torso shows `shirt`, plain front panels + collar in `jacket` (sleeves stay `jacket`) */
  shirt?: string;
  /** eye glow colour; brightness = `glow` (0..1). Used with hat "spiky" (messy hair with swept bangs, colour = `hair`) */
  eyeGlow?: string;
  /** titan-world extras: red neck scarf, gear harness straps (+ hip gear boxes), cloak behind the body, full beard,
   *  bare titan body (muscle lines, no buttons; set jacket/pants/boots to the skin colour) */
  scarf?: string; straps?: string; cape?: string; beard?: string; titan?: boolean;
  /** hooded, faceless: a hood in this colour over the head, the face a dark hollow with two small glints */
  hood?: string;
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, glasses?: string, eyeGlow?: string, glow = 0) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (eyeGlow && glow > 0) for (const side of [-1, 1]) glowEye(p, fx + side * ((F.eye[0] === "shock" ? 12 : 13) * u) + look * 3 * u, cy, u, eyeGlow, glow);
  if (glasses) { // round frames over the eyes, thin bridge, temples run to the head edge
    const r = 13.5 * u, gx = 15 * u;
    for (const side of [-1, 1]) {
      const x = fx + side * gx;
      p.arc(x, cy, r + 1.6 * u, r + 1.6 * u, 0, 360, 2 * u);
      p.arc(x, cy, r, r, 0, 360, 3.2 * u, glasses);
      p.arc(x, cy, r - 1.6 * u, r - 1.6 * u, 0, 360, 1 * u);
      p.stroke([[x + side * (r + u), cy - 2 * u], [cx + side * 47 * u, cy - 4 * u]], 3 * u);
    }
    p.arc(fx, cy - 1 * u, gx - r - u, 3 * u, 180, 360, 3 * u);
  }
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

/** titan faces. creepy (plain titans): too-wide staring eyes with pinprick pupils, sunken sockets, a huge stretched grin full of
 *  teeth. angry (shifters, eyeGlow set): heavy V brow, shadowed glowing slit eyes, clenched bared teeth, nose ridges. */
const titanFace = (p: Pen, cx: number, cy: number, W: number, look: number, angry: boolean, expr: Expr, skin: string, eyeGlow?: string, glow = 0) => {
  const u = W / 100, sock = mul(skin, [0.62, 0.5, 0.5]), gum = "#7a1a22", tooth = "#f4ecd8";
  if (!angry) {
    for (const side of [-1, 1]) { // sunken sockets, bulging eyes (one a bit bigger), pinprick pupils
      const x = cx + side * 17 * u, r = side < 0 ? 12.5 : 11;
      { const g = p.g; g.save(); g.globalAlpha = 0.55; p.ell(x, cy - 1 * u, (r + 6) * u, (r + 4) * u, "#3a1424", 0); g.globalAlpha = 0.6; p.ell(x, cy, (r + 3) * u, (r + 1.5) * u, "#2a0a18", 0); g.restore(); }
      p.ell(x, cy - 1 * u, r * u, (r - 1.5) * u, "#fffaf0", 2.6 * u);
      for (let v = 0; v < 3; v++) { const a0 = (side * 0.4 + v * 0.9) % 6.28; p.stroke([[x + Math.cos(a0) * r * 0.95 * u, cy - u + Math.sin(a0) * r * 0.8 * u], [x + Math.cos(a0) * r * 0.55 * u, cy - u + Math.sin(a0) * r * 0.45 * u]], 0.8 * u, "#d04040"); }
      p.ell(x + look * 4 * u + side * 1.2 * u, cy - 1.5 * u, 2.2 * u, 2.2 * u, "#120808", 0);
      p.stroke([[x - 9 * u, cy + (r + 2) * u], [x + 9 * u, cy + (r + 3.5) * u]], 1.6 * u, mul(skin, [0.55, 0.45, 0.45]));
    }
    p.stroke([[cx - 2 * u, cy + 4 * u], [cx - 5 * u, cy + 12 * u], [cx + 1 * u, cy + 13 * u]], 2.4 * u);
    // the grin: a wide crescent from cheek to cheek, two rows of square teeth
    const L = 38 * u, top = cy + 16 * u, open = expr === "shock" ? 16 * u : 11 * u, pts: P2[] = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16, x = cx - L + 2 * L * t; pts.push([x, top + Math.pow(Math.abs(t - 0.5) * 2, 2) * -9 * u + 3 * u * Math.sin(t * Math.PI)]); }
    for (let i = 16; i >= 0; i--) { const t = i / 16, x = cx - L + 2 * L * t; pts.push([x, top + Math.pow(Math.abs(t - 0.5) * 2, 2) * -9 * u + (3 * u + open) * Math.sin(t * Math.PI)]); }
    p.poly(pts, gum, 0);
    p.g.save(); p.clip(pts, () => {
      for (let i = 0; i < 14; i++) { const t = (i + 0.5) / 14, x = cx - L + 2 * L * t, y0 = top + Math.pow(Math.abs(t - 0.5) * 2, 2) * -9 * u + 3 * u * Math.sin(t * Math.PI), h = open * 0.42 * Math.sin(t * Math.PI) + 2 * u;
        p.poly([[x - 2.4 * u, y0 - u], [x + 2.4 * u, y0 - u], [x + 2.4 * u, y0 + h], [x - 2.4 * u, y0 + h]], tooth, 1 * u);
        const yb = top + Math.pow(Math.abs(t - 0.5) * 2, 2) * -9 * u + (3 * u + open) * Math.sin(t * Math.PI);
        p.poly([[x - 2.4 * u, yb + u], [x + 2.4 * u, yb + u], [x + 2.4 * u, yb - h * 0.8], [x - 2.4 * u, yb - h * 0.8]], tooth, 1 * u); }
    }); p.g.restore();
    p.poly(pts, null, 2.6 * u);
    for (const side of [-1, 1]) p.stroke([[cx + side * (L + 1 * u), top - 10 * u], [cx + side * (L + 5 * u), top - 2 * u]], 1.8 * u, mul(skin, [0.55, 0.45, 0.45]));
    return;
  }
  for (const side of [-1, 1]) { // shadowed sockets, glowing slits, heavy brow
    const x = cx + side * 15 * u;
    p.ell(x, cy, 14 * u, 9 * u, sock, 0);
    p.poly([[x - 9 * u, cy - side * 0 * u + 1 * u], [x + 9 * u, cy + 1 * u], [x + side * 6 * u, cy + 4 * u], [x - side * 6 * u, cy + 4 * u]], "#fff8e0", 1.6 * u);
    p.poly([[cx + side * 3 * u, cy - 6 * u], [cx + side * 29 * u, cy - 14 * u], [cx + side * 30 * u, cy - 9 * u], [cx + side * 5 * u, cy - 1 * u]], mul(skin, [0.5, 0.4, 0.4]), 2 * u);
  }
  if (eyeGlow && glow > 0) for (const side of [-1, 1]) glowEye(p, cx + side * 15 * u, cy + 1 * u, u, eyeGlow, glow);
  for (const side of [-1, 1]) p.stroke([[cx + side * 3 * u, cy + 3 * u], [cx + side * 6 * u, cy + 12 * u]], 1.8 * u, mul(skin, [0.55, 0.45, 0.45]));
  const mw = 24 * u, my = cy + 20 * u, mh = expr === "pained" || expr === "shock" ? 12 * u : 8 * u;
  const mp: P2[] = [[cx - mw, my - 2 * u], [cx + mw, my - 2 * u], [cx + mw * 0.9, my + mh], [cx - mw * 0.9, my + mh]];
  p.poly(mp, gum, 0);
  p.clip(mp, () => { p.poly([[cx - mw, my - 3 * u], [cx + mw, my - 3 * u], [cx + mw, my + mh + u], [cx - mw, my + mh + u]], tooth, 0);
    for (let i = -5; i <= 5; i++) p.stroke([[cx + i * 4.4 * u, my - 2 * u], [cx + i * 4.4 * u, my + mh]], 1.2 * u, "#8a7a6a");
    p.stroke([[cx - mw, my + mh * 0.48], [cx + mw, my + mh * 0.48]], 1.6 * u, "#5a2a2a"); });
  p.poly(mp, null, 2.6 * u);
  for (const side of [-1, 1]) p.stroke([[cx + side * (mw + 2 * u), my - 8 * u], [cx + side * (mw + 4 * u), my + mh + 2 * u]], 1.8 * u, mul(skin, [0.55, 0.45, 0.45]));
};

/** glowing eye: additive halo + bright core over whatever eye shape is drawn */
const glowEye = (p: Pen, x: number, y: number, u: number, col: string, k: number) => {
  const g = p.g, M = g.getTransform(), [qx, qy] = p.P(x, y + 1.5 * u), sc = Math.hypot(M.a, M.b), R = 20 * u * sc;
  const px = M.a * qx + M.c * qy + M.e, py = M.b * qx + M.d * qy + M.f; // design -> device pixels
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.6 * clamp(k, 0, 1);
  const gr = g.createRadialGradient(px, py, 0, px, py, R);
  gr.addColorStop(0, col); gr.addColorStop(0.35, col + "88"); gr.addColorStop(1, col + "00");
  g.fillStyle = gr; g.beginPath(); g.arc(px, py, R, 0, Math.PI * 2); g.fill(); g.restore();
  g.save(); g.globalAlpha = clamp(k, 0, 1);
  p.ell(x, y + 1.5 * u, 5.2 * u, 3.6 * u, col, 0); p.ell(x, y + 1.5 * u, 2.6 * u, 1.9 * u, mix(col, WHITE, 0.8), 0);
  g.restore();
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false, glasses?: string, eyeGlow?: string, glow = 0) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (eyeGlow && glow > 0) glowEye(p, ex + 1.8 * u, ey, u, eyeGlow, glow);
  if (glasses) {
    p.ell(ex + 2 * u, ey, 7 * u, 13 * u, null, 3.2 * u);
    p.stroke([[ex - 5 * u, ey - 2 * u], [hx - 10 * u, ey - 4 * u]], 3 * u);
  }
  if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair" || o.hat === "beanie") {
    const beanie = o.hat === "beanie";
    if (beanie && o.glow) { // glowing pom halo behind the knit (sits on the crown, drawn first)
      const [gx, gy] = R([[cx + 5 * u, crown - 19 * u]])[0], gr = p.g.createRadialGradient(...p.P(gx, gy), 0, ...p.P(gx, gy), 46 * u);
      gr.addColorStop(0, mix(o.pom ?? "#fff3b0", WHITE, 0.4) + "cc"); gr.addColorStop(1, (o.pom ?? "#fff3b0") + "00");
      p.g.save(); p.g.globalAlpha = clamp(o.glow, 0, 1); p.g.fillStyle = gr; p.path(ellPts(gx, gy, 46 * u, 46 * u), true); p.g.fill(); p.g.restore();
    }
    const cut = crown + (o.hat === "cap" ? 0.3 : beanie ? 0.235 : 0.42) * HH;
    const keep = (x: number, y: number) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const grow = beanie ? 1.06 : 1.03;
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * grow, hc + (y - hc) * grow - (beanie ? Math.max(0, cut - y) * 0.5 : 0)] as P2);
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "hair" ? o.hair! : o.cap!;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    if (beanie) { // knit ribs, folded cuff, pom
      p.clip(arc, () => { for (let i = -4; i <= 4; i++) p.stroke(R([[cx + i * 11 * u, cut], [cx + i * 9 * u, crown - 8 * u]]), 1.3 * u, shade(col, 0.82)); });
      p.poly(arc, null, ow);
      const cw = 0.99 * H.a, cuff: P2[] = [];
      for (let i = 0; i <= 16; i++) { const t = (2 * i) / 16 - 1; cuff.push([cx + cw * 1.03 * t, cut - 14 * u + 4 * u * (1 - t * t)]); }
      for (let i = 16; i >= 0; i--) { const t = (2 * i) / 16 - 1; cuff.push([cx + cw * t, cut + 2 * u + 5 * u * (1 - t * t)]); }
      cuff.splice(0, cuff.length, ...R(cuff));
      p.gradFill(cuff, shade(col, 0.92), mul(col, SH_FELT), light);
      p.clip(cuff, () => { for (let i = -9; i <= 9; i++) p.stroke(R([[cx + i * 11 * u, cut - 14 * u], [cx + i * 11 * u, cut + 4 * u]]), 1.2 * u, shade(col, 0.72)); });
      p.poly(cuff, null, ow);
      const [px, py] = R([[cx + 5 * u, crown - 19 * u]])[0], pc = o.pom ?? "#f4efe2";
      const lit = o.glow ? mix(pc, WHITE, 0.55 * clamp(o.glow, 0, 1)) : pc;
      const pom: P2[] = []; // fluffy scalloped ball
      for (let i = 0; i < 40; i++) { const t = (i / 40) * Math.PI * 2, r = 15 * u * (1 + 0.09 * Math.cos(t * 9 + seed)); pom.push([px + r * Math.cos(t), py + r * Math.sin(t)]); }
      p.shadedFill(pom, lit, o.glow ? lit : mul(pc, SH_FELT), light, 15 * u, 0.4);
      p.poly(pom, null, ow * 0.85);
    } else p.poly(arc, null, ow);
    if (o.hat === "hair" && !o.longHair) {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "spiky") {
    // messy hair: head contour above the temples pushed out into irregular swept spikes, then a jagged fringe
    // across the forehead whose locks sweep toward `sw` (screen side). All shapes our own.
    const col = o.hair ?? "#1d1b2b", sw = side ? 1 : facing || 1, cutY = hc - (side ? 0.05 : 0.32) * H.b;
    const n = hp.length, keep = (q: P2) => q[1] < cutY;
    const startIdx = Math.max(0, hp.findIndex((q, i) => keep(q) && !keep(hp[(i + n - 1) % n])));
    const run = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(keep);
    if (run.length < 3) return;
    const outl: P2[] = [];
    run.forEach(([x, y], i) => {
      const t = i / (run.length - 1), up = clamp((hc - y) / H.b, 0, 1);
      const spike = (i % 4 === 2 ? 1 : 0) * (0.12 + 0.1 * rnd(seed, 40 + i)) * (0.3 + up);
      const r = 1.1 + spike, dx = (x - cx) * r, dy = (y - hc) * r;
      outl.push([cx + dx + sw * spike * 30 * u * up, hc + dy - spike * 10 * u * (1 - t * 0)]);
    });
    // fringe: from the last kept point back to the first, 5 locks pointing down, swept toward sw
    const [x0, y0] = outl[outl.length - 1], [x1, y1] = outl[0], locks = 5;
    for (let i = 1; i < 2 * locks; i++) {
      const t = i / (2 * locks), x = x0 + (x1 - x0) * t, yb = y0 + (y1 - y0) * t;
      const tip = i % 2 === 1, len = tip ? (0.2 + 0.12 * rnd(seed, 60 + i)) * H.b : 0;
      outl.push([x + (tip ? sw * 9 * u : 0), yb + (tip ? len : -0.04 * H.b)]);
    }
    p.shadedFill(outl, col, mul(col, [0.7, 0.7, 0.8]), light, H.a, 0.35);
    p.clip(outl, () => { // two soft sheen strokes
      p.stroke(curve([cx - 30 * u * sw, crown + 14 * u], [cx, crown + 6 * u], [cx + 26 * u * sw, crown + 18 * u]), 3 * u, mix(col, "#8a90c0", 0.45));
    });
    p.poly(outl, null, ow);
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
/** "hold": a custom prop in the screen-right hand. reach 0 = hand low in front of the belly .. 1 = arm out and up
 *  (pointing / aiming); the draw callback gets the hand point and the head unit u, and the hand dot is drawn over it */
export type HoldFn = (p: Pen, hx: number, hy: number, u: number) => void;
export type Prop = null | "icecream" | "shako" | ["hammer", number] | ["hold", HoldFn, number];

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: -1 | 0 | 1; seed?: number;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = o.legs ?? mix(o.pants, INK, 0.55), armCol = o.titan ? mul(skin, [0.96, 0.92, 0.9]) : mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = (o.titan ? 26 : 5.8) * u, footW = (o.titan ? 17 : 7.5) * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  const leg = (pts: P2[]) => {
    if (o.legs) p.stroke(pts, legW + 3 * u, INK);
    p.stroke(pts, legW, legCol);
    if (o.socks) { const q = pts.slice(Math.floor(pts.length * 0.5)); p.stroke(q, legW + 3.4 * u, INK); p.stroke(q, legW + 0.6 * u, o.socks); }
    if (o.straps) for (const f of [0.18, 0.4]) { const i = Math.floor(pts.length * f), [x, y] = pts[i]; p.stroke([[x - legW * 0.62, y], [x + legW * 0.62, y + 1.2 * u]], 2.6 * u + 2 * u, INK); p.stroke([[x - legW * 0.6, y], [x + legW * 0.6, y + 1.2 * u]], 2.6 * u, o.straps); }
  };
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      leg(curve(h, k, f));
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      leg(curve([hx, hipY], k, [fx, fy]));
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  if (o.longHair && o.hair) { // back layer of long hair, behind the torso and head
    const col = o.hair, hx = 300, R0 = H.a * 1.1, bot = chin + 0.62 * HH, top = hc - H.b * 1.02, pts: P2[] = [];
    for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; pts.push([hx + Math.cos(a) * R0, hc + Math.sin(a) * (hc - top)]); }
    pts.push([hx + R0 * 1.04, hc + 0.5 * H.b], [hx + R0 * 1.12, bot - 0.2 * HH]);
    for (let i = 0; i <= 8; i++) { const t = i / 8, x = hx + R0 * 1.12 * (1 - 2 * t); pts.push([x, bot + (i % 2 ? -7 * u : 5 * u) + 6 * u * Math.sin(t * Math.PI)]); }
    pts.push([hx - R0 * 1.12, bot - 0.2 * HH], [hx - R0 * 1.04, hc + 0.5 * H.b]);
    if (o.buns) for (const sd of [-1, 1]) { const bp = ellPts(hx + sd * 0.58 * H.a, top - 0.02 * H.b, 0.25 * H.a, 0.23 * H.a); p.shadedFill(bp, col, mul(col, SH_FELT), light, 0.25 * H.a, 0.35); p.poly(bp, null, ow); p.arc(hx + sd * 0.58 * H.a, top - 0.02 * H.b, 0.13 * H.a, 0.11 * H.a, 200, 470, 1.6 * u, mul(col, SH_FELT)); }
    p.shadedFill(pts, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(pts, null, ow);
    for (const sd of [-1, 1]) p.stroke([[hx + sd * R0 * 0.75, hc + 0.6 * H.b], [hx + sd * R0 * 0.88, bot - 0.15 * HH]], 1.4 * u, mul(col, SH_FELT));
  }
  if (o.cape && mode !== "sit" && mode !== "fall") { // cloak behind the body: hood bunched behind the neck, sides peeking out past the arms down to the hips
    const c = o.cape, sy = chin - 0.02 * HH, by = torsoBot + 0.08 * HH, sx = 0.4 * W, bx = 0.5 * W;
    const cp: P2[] = [[300 - sx, sy], [300 + sx, sy], [300 + bx, by], [300 + bx * 0.3, by + 5 * u], [300 - bx * 0.3, by + 5 * u], [300 - bx, by]];
    p.shadedFill(cp, c, mul(c, SH_CLOTH), light, W * 0.6, 0.3); p.poly(cp, null, ow);
    const hood = ellPts(300, chin + 0.02 * HH, 0.44 * W, 0.12 * HH);
    p.shadedFill(hood, shade(c, 0.9), mul(c, SH_CLOTH), light, W * 0.5, 0.3); p.poly(hood, null, ow * 0.8);
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];
  if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  if (mode === "sit" && Array.isArray(prop) && prop[0] === "hold") { // seated, right hand holding: same arm as standing
    const S = sh(1), r = clamp(prop[2], 0, 1);
    arms.pop();
    arms.push({ pts: [S, lerp2([tcx + 1.1 * T.a + 6 * u, S[1] + 0.32 * HH], [tcx + 1.2 * T.a + 14 * u, S[1] + 0.02 * HH], r), lerp2([tcx + 0.55 * T.a, S[1] + 0.42 * HH], [tcx + 1.3 * T.a + 34 * u, S[1] - 0.12 * HH], r)], front: true });
  }
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop) && prop[0] === "hold") {
      const S = sh(1), r = clamp(prop[2], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 6 * u, S[1] + 0.32 * HH], [tcx + 1.2 * T.a + 14 * u, S[1] + 0.02 * HH], r);
      const Hd = lerp2([tcx + 0.55 * T.a, S[1] + 0.42 * HH], [tcx + 1.3 * T.a + 34 * u, S[1] - 0.12 * HH], r);
      arms.push({ pts: [S, E, Hd], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1] as number, 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const drawArm = (a: Arm) => { const aw = o.titan ? 15 : 5.2; if (o.titan) p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), (aw + 3) * u, INK); p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), aw * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], (o.titan ? 11 : 5.5) * u); };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.shirt ?? o.jacket, mul(o.shirt ?? o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.titan) { // bare titan torso: pecs, abs, collarbones
        const mc = mul(skin, SH_SKIN);
        for (const sd of [-1, 1]) {
          p.stroke([[tcx + sd * 2 * u, chin + 0.3 * HH], [tcx + sd * 0.45 * T.a, chin + 0.36 * HH], [tcx + sd * 0.82 * T.a, chin + 0.22 * HH]], 2.4 * u, mc);
          p.stroke([[tcx + sd * 6 * u, chin + 0.06 * HH], [tcx + sd * 0.7 * T.a, chin + 0.02 * HH]], 1.8 * u, mc);
          for (let i = 0; i < 3; i++) p.stroke([[tcx + sd * 2.5 * u, chin + (0.5 + i * 0.16) * HH], [tcx + sd * 0.32 * T.a, chin + (0.49 + i * 0.16) * HH]], 1.8 * u, mc);
        }
        p.stroke([[tcx, chin + 0.38 * HH], [tcx, torsoBot - 0.12 * HH]], 1.8 * u, mc);
        return;
      }
      if (o.knit) { // sweater vest: knit body, V-neck showing the shirt, ribbed hem
        p.gradFill(tp, o.knit, mul(o.knit, SH_CLOTH), light);
        p.poly([[tcx - 13 * u, chin - 0.12 * HH], [tcx + 13 * u, chin - 0.12 * HH], [tcx, chin + 0.36 * HH]], o.jacket, 2 * u);
        p.band([[tcx - 1.3 * T.a, torsoBot - 0.06 * HH], [tcx + 1.3 * T.a, torsoBot - 0.06 * HH]], shade(o.knit, 0.9), 0.08 * HH, 1.4 * u);
        for (let i = -6; i <= 6; i++) p.stroke([[tcx + i * 7 * u, torsoBot - 0.1 * HH], [tcx + i * 7 * u, torsoBot - 0.02 * HH]], 1 * u, shade(o.knit, 0.75));
        return;
      }
      if (o.shirt) { // open jacket: plain panels, lapel V at the collar
        for (const s of [-1, 1]) {
          const panel: P2[] = [[tcx + s * 4 * u, chin - 0.1 * HH], [tcx + s * 1.3 * T.a, chin - 0.1 * HH], [tcx + s * 1.3 * T.a, torsoBot + 0.1 * HH], [tcx + s * 13 * u, torsoBot + 0.1 * HH], [tcx + s * 12 * u, chin + 0.35 * HH]];
          p.gradFill(panel, o.jacket, mul(o.jacket, SH_CLOTH), light);
          p.stroke([[tcx + s * 4 * u, chin - 0.1 * HH], [tcx + s * 12 * u, chin + 0.35 * HH], [tcx + s * 13 * u, torsoBot + 0.1 * HH]], 2.4 * u);
        }
        return;
      }
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.vest) { // puffer vest: two quilted front panels leaving a shirt strip down the middle
      const v = o.vest;
      p.clip(tp, () => {
        for (const s of [-1, 1]) {
          const panel: P2[] = [[tcx + s * 7 * u, chin - 0.05 * HH], [tcx + s * 1.3 * T.a, chin - 0.05 * HH], [tcx + s * 1.3 * T.a, torsoBot + 0.1 * HH], [tcx + s * 5 * u, torsoBot + 0.1 * HH]];
          p.gradFill(panel, v, mul(v, SH_CLOTH), light);
          for (let i = 1; i < 5; i++) { const y = chin + i * 0.22 * HH; p.stroke([[tcx + s * 6 * u, y], [tcx + s * 1.3 * T.a, y + 2 * u]], 1.6 * u, shade(v, 0.7)); }
          p.stroke([[tcx + s * 6 * u, chin - 0.05 * HH], [tcx + s * 5 * u, torsoBot + 0.1 * HH]], 2.4 * u);
        }
      });
    }
    if (o.straps) { // gear harness: two chest straps crossing down to the belt + a waist belt
      const st = o.straps;
      p.clip(tp, () => {
        for (const sd of [-1, 1]) p.band([[tcx + sd * 0.55 * T.a, chin - 0.05 * HH], [tcx - sd * 0.25 * T.a, torsoBot - 0.18 * HH]], st, 3.2 * u, 1.2 * u);
        p.band([[tcx - 1.3 * T.a, torsoBot - 0.14 * HH], [tcx + 1.3 * T.a, torsoBot - 0.14 * HH]], st, 4.5 * u, 1.4 * u);
      });
    }
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
    if (o.straps && mode !== "fall") for (const sd of [-1, 1]) { // gear boxes on the hips
      const gx = tcx + sd * 1.02 * T.a, gy = torsoBot - 0.04 * HH;
      p.poly([[gx - 8 * u, gy - 10 * u], [gx + 8 * u, gy - 10 * u], [gx + 9 * u, gy + 16 * u], [gx - 9 * u, gy + 16 * u]], "#8a96a4", 2.2 * u);
      p.stroke([[gx - 6 * u, gy - 2 * u], [gx + 6 * u, gy - 2 * u]], 1.4 * u, "#5a6470");
      p.stroke([[gx, gy - 10 * u], [gx + sd * 4 * u, gy - 26 * u]], 3 * u, "#3a3a44");
    }
    if (o.skirt && mode !== "fall") { // pleated skirt flaring from the waist
      const wy = torsoBot - 0.26 * HH, hy = torsoBot + (mode === "sit" ? 0.1 : 0.3) * HH, w0 = 0.98 * T.a, w1 = (mode === "sit" ? 1.35 : 1.22) * T.a, n = 7;
      const sk: P2[] = [[tcx - w0, wy], [tcx + w0, wy]];
      for (let i = n; i >= 0; i--) { const t = i / n; sk.push([tcx - w1 + 2 * w1 * t, hy + (i % 2 ? 4 * u : 0)]); }
      p.gradFill(sk, o.skirt, mul(o.skirt, SH_CLOTH), light);
      for (let i = 1; i < n; i++) { const t = i / n; p.stroke([[tcx - w0 + 2 * w0 * t, wy + 4 * u], [tcx - w1 + 2 * w1 * t, hy + (i % 2 ? 4 * u : 0)]], 1.6 * u, shade(o.skirt, 0.62)); }
      p.poly(sk, null, ow);
    }
    if (o.tie) { const ty = chin - 0.06 * HH; p.poly([[tcx - 5 * u, ty], [tcx + 5 * u, ty], [tcx + 3 * u, ty + 7 * u], [tcx + 7 * u, ty + 0.62 * HH], [tcx, ty + 0.7 * HH], [tcx - 7 * u, ty + 0.62 * HH], [tcx - 3 * u, ty + 7 * u]], o.tie, 1.8 * u); }
    if (o.bow) { // big collar bow: two loops, knot, two tails
      const bx = tcx, by = chin + 0.04 * HH;
      for (const sd of [-1, 1]) {
        p.poly([[bx + sd * 26 * u, by + 30 * u], [bx + sd * 8 * u, by + 4 * u], [bx + sd * 4 * u, by + 34 * u]], o.bow, 1.8 * u);
        p.poly([[bx, by], [bx + sd * 30 * u, by - 12 * u], [bx + sd * 33 * u, by + 4 * u], [bx + sd * 28 * u, by + 14 * u]], o.bow, 1.8 * u);
      }
      p.ell(bx, by + 1 * u, 7 * u, 7 * u, shade(o.bow, 0.85), 1.8 * u);
    }
  }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop) && prop[0] === "hold") {
      prop[1](p, hx, hy, u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1] as number, 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap" && o.hat !== "beanie" && o.hat !== "spiky";
  if (o.titan) titanFace(p, 300, hc, W, look, !!o.eyeGlow, expr, skin, o.eyeGlow, o.glow ?? 0);
  else faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", o.glasses, o.eyeGlow, o.glow ?? 0);
  if (o.hood) {
    const hc2 = hc - 0.04 * H.b, outer = blobPts(300, hc2, { ...H, a: H.a * 1.24, b: H.b * 1.2, asym: 0, egg: 0.08, seed: H.seed + 7 });
    p.shadedFill(outer, o.hood, mul(o.hood, SH_CLOTH), light, H.a * 1.24); p.inkRing(outer, ow, thick);
    p.ell(300, hc + 0.1 * H.b, 0.8 * H.a, 0.8 * H.b, "#0e0c12", 2 * u);
    for (const sd of [-1, 1]) p.ell(300 + sd * 0.3 * H.a + look * 0.12 * H.a, hc + 0.05 * H.b, 0.07 * H.a, 0.05 * H.b, "#f4f0e0", 0);
  }
  if (o.longHair && o.hair) { // side locks framing the face, over the cheeks' outer edge
    const col = o.hair;
    for (const sd of [-1, 1]) {
      const lock: P2[] = [[300 + sd * 0.7 * H.a, hc - 0.62 * H.b], [300 + sd * 1.08 * H.a, hc - 0.2 * H.b], [300 + sd * 1.1 * H.a, chin + 0.2 * HH],
        [300 + sd * 1.0 * H.a, chin + 0.42 * HH], [300 + sd * 0.86 * H.a, chin + 0.16 * HH], [300 + sd * 0.82 * H.a, hc + 0.3 * H.b]];
      p.shadedFill(lock, col, mul(col, SH_FELT), light, H.a, 0.35); p.poly(lock, null, ow);
    }
  }
  if (o.beard) { // beard over the lower face (clipped to the head) + sideburns, mouth left clear
    const bc = o.beard, top = hc + 0.42 * H.b;
    p.clip(hp, () => {
      const pts: P2[] = [[300 - 1.2 * H.a, hc - 0.1 * H.b], [300 - 0.86 * H.a, hc - 0.1 * H.b], [300 - 0.8 * H.a, top]];
      for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([300 - 0.8 * H.a + 1.6 * H.a * t, top + (i % 2 ? 4 * u : -2 * u) + Math.sin(t * Math.PI) * 0.08 * H.b]); }
      pts.push([300 + 0.86 * H.a, hc - 0.1 * H.b], [300 + 1.2 * H.a, hc - 0.1 * H.b], [300 + 1.2 * H.a, hc + 1.3 * H.b], [300 - 1.2 * H.a, hc + 1.3 * H.b]);
      p.shadedFill(pts, bc, mul(bc, SH_FELT), light, H.a, 0.35); p.poly(pts, null, ow * 0.6);
      p.ell(300, top + 0.12 * H.b, 0.2 * H.a, 0.08 * H.b, "#5a2a2a", 1.6 * u);
    });
    p.inkRing(hp, ow, thick);
  }
  if (o.scarf) { // scarf wrapped up round the neck, one tail hanging over the chest
    const sc = o.scarf, y = chin + 0.02 * HH;
    const tail: P2[] = [[300 - 0.32 * W, y], [300 - 0.16 * W, y], [300 - 0.2 * W, y + 0.5 * HH], [300 - 0.34 * W, y + 0.46 * HH]];
    p.gradFill(tail, sc, mul(sc, SH_CLOTH), light); p.poly(tail, null, ow * 0.8);
    p.stroke([[300 - 0.26 * W, y + 0.42 * HH], [300 - 0.3 * W, y + 0.48 * HH]], 1.4 * u, shade(sc, 0.6));
    const wrap: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; wrap.push([300 - 0.42 * W + 0.84 * W * t, y - 0.1 * HH + Math.sin(t * Math.PI) * 0.04 * HH]); }
    for (let i = 12; i >= 0; i--) { const t = i / 12; wrap.push([300 - 0.44 * W + 0.88 * W * t, y + 0.12 * HH + Math.sin(t * Math.PI) * 0.06 * HH]); }
    p.gradFill(wrap, sc, mul(sc, SH_CLOTH), light); p.poly(wrap, null, ow * 0.8);
    p.stroke([[300 - 0.3 * W, y + 0.02 * HH], [300 + 0.3 * W, y + 0.03 * HH]], 1.4 * u, shade(sc, 0.65));
  }
  if (o.blush && o.blush > 0) { // romcom blush: soft pink ovals + three tiny hatch marks per cheek
    const g = p.g; g.save(); g.globalAlpha = 0.75 * Math.min(1, o.blush);
    for (const side of [-1, 1]) {
      const bx = 300 + side * 27 * u + facing * 6 * u, by = hc + 11 * u;
      p.ell(bx, by, 11 * u, 6 * u, "#ff7a9a", 0);
      for (let i = -1; i <= 1; i++) p.stroke([[bx + i * 5 * u + 2 * u, by - 3 * u], [bx + i * 5 * u - 2 * u, by + 3 * u]], 1.6 * u, "#e0406a");
    }
    g.restore();
  }
  p.rot = null;
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push"; blink?: boolean | number; stomp?: number; pose?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress && !o.shirt) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
    if (o.shirt) { // side: jacket covers the back, shirt shows at the open front
      const x1 = tcx + 0.62 * T.a;
      p.gradFill([[x1, chin - 0.1 * HH], [tcx + 1.3 * T.a, chin - 0.1 * HH], [tcx + 1.3 * T.a, torsoBot + 0.1 * HH], [x1 - 3 * u, torsoBot + 0.1 * HH]], o.shirt, mul(o.shirt, SH_CLOTH), light);
      p.stroke([[x1, chin - 0.1 * HH], [x1 - 3 * u, torsoBot + 0.1 * HH]], 2.4 * u);
    }
    if (o.vest) { // side: vest covers all but a thin shirt edge at the front
      const v = o.vest, x1 = tcx + 0.78 * T.a, panel: P2[] = [[tcx - 1.3 * T.a, chin - 0.1 * HH], [x1, chin - 0.1 * HH], [x1 - 2 * u, torsoBot + 0.1 * HH], [tcx - 1.3 * T.a, torsoBot + 0.1 * HH]];
      p.gradFill(panel, v, mul(v, SH_CLOTH), light);
      for (let i = 1; i < 5; i++) { const y = chin + i * 0.22 * HH; p.stroke([[tcx - 1.3 * T.a, y + 2 * u], [x1, y]], 1.6 * u, shade(v, 0.7)); }
      p.stroke([[x1, chin - 0.1 * HH], [x1 - 2 * u, torsoBot + 0.1 * HH]], 2.4 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap" && o.hat !== "beanie" && o.hat !== "spiky";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout", o.glasses, o.eyeGlow, o.glow ?? 0);
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};
