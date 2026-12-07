// Flat cartoon props and effects for "What If You Couldn't Feel Pain?" (plum ink, same hand as toon.ts).
import { INK, Pen, mix, shade } from "./toon";

const TAU = Math.PI * 2;

/** giant cartoon bullet ant, side view facing LEFT. Design space 600 x 400, feet at y ~370.
 *  phase: walk cycle 0..1; sting 0..1 (gaster swings under and forward); confused 0..1 (head tilt + "?") */
export const drawAnt = (g: CanvasRenderingContext2D, phase: number, sting = 0, confused = 0) => {
  const p = new Pen(g);
  p.ol = 7;
  const body = "#5a2a1a", lit = "#8a4426", dark = shade(body, 0.75);
  const bob = Math.sin(phase * TAU * 2) * 4;
  const hx = 150, hy = 215 + bob; // head
  const tx = 285, ty = 230 + bob; // thorax
  // gaster pivots at the petiole; sting swings it under the body and forward
  const ga = (-0.25 + sting * 1.55), px = 360, py = 235 + bob;
  const gx = px + Math.cos(ga) * 110, gy = py + Math.sin(ga) * 110;
  // legs (3 pairs; far legs darker, drawn first)
  const legs = (far: boolean) => {
    for (let i = 0; i < 3; i++) {
      const ph = phase * TAU + i * 2.1 + (far ? Math.PI : 0);
      const root: [number, number] = [tx - 40 + i * 40, ty + 20];
      const foot: [number, number] = [root[0] - 50 + i * 40 + Math.cos(ph) * 26, 368 - Math.max(0, Math.sin(ph)) * 18];
      const knee: [number, number] = [(root[0] + foot[0]) / 2 + (i - 1) * 18, root[1] - 40];
      p.line([root, knee, foot], far ? dark : body, 9);
    }
  };
  legs(true);
  // gaster
  g.save();
  p.ell(gx, gy, 92, 66, body, undefined, 0, 360, (ga * 180) / Math.PI);
  p.ell(gx - 18, gy - 22, 46, 22, lit, 0, 0, 360, (ga * 180) / Math.PI - 10);
  // stripes on the gaster
  for (const k of [-0.35, 0.05, 0.45]) {
    const ox = gx + Math.cos(ga) * k * 90, oy = gy + Math.sin(ga) * k * 90;
    const nx = -Math.sin(ga), ny = Math.cos(ga);
    p.stroke([[ox - nx * 46, oy - ny * 46], [ox + Math.cos(ga) * 8, oy + Math.sin(ga) * 8], [ox + nx * 46, oy + ny * 46]], 5);
  }
  // stinger
  const sx = gx + Math.cos(ga) * 96, sy = gy + Math.sin(ga) * 96;
  p.poly([[sx - Math.sin(ga) * 9, sy + Math.cos(ga) * 9], [sx + Math.cos(ga) * 34, sy + Math.sin(ga) * 34], [sx + Math.sin(ga) * 9, sy - Math.cos(ga) * 9]], "#2a120c", 5);
  g.restore();
  // petiole
  p.ell(px - 18, py - 4, 22, 18, body);
  // thorax
  p.ell(tx, ty, 78, 44, body, undefined, 0, 360, -8);
  p.ell(tx - 10, ty - 18, 40, 14, lit, 0, 0, 360, -8);
  legs(false);
  // head (tilts when confused)
  const tilt = confused * 0.35;
  p.rot = [tilt, hx + 40, hy];
  // antennae
  const aw = Math.sin(phase * TAU * 2) * 8;
  p.line([[hx - 10, hy - 50], [hx - 40, hy - 120 + aw], [hx - 95, hy - 140 + aw]], body, 7);
  p.line([[hx + 15, hy - 52], [hx + 10, hy - 130 - aw], [hx - 30, hy - 165 - aw]], dark, 7);
  p.ell(hx, hy, 72, 60, body);
  p.ell(hx + 8, hy - 26, 34, 14, lit, 0);
  // mandibles
  p.poly([[hx - 58, hy + 18], [hx - 98, hy + 30], [hx - 92, hy + 44], [hx - 52, hy + 36]], dark, 5);
  // big white eye with a dot pupil (deadpan lid when confused)
  p.ell(hx - 22, hy - 8, 26, 30, "#ffffff", 5);
  p.ell(hx - 30, hy - 4, 9, 11, INK, 0);
  if (confused > 0) {
    p.poly([[hx - 50, hy - 40], [hx + 6, hy - 40], [hx + 6, hy - 8 - 6 * confused], [hx - 50, hy - 8 - 6 * confused]], body, 0);
    p.line([[hx - 50, hy - 8 - 6 * confused], [hx + 6, hy - 8 - 6 * confused]], INK, 3, false);
  }
  p.rot = null;
};

/** a "?" that pops in (k 0..1), centred at (x, y), design units */
export const drawQuestion = (g: CanvasRenderingContext2D, x: number, y: number, k: number, size = 90, col = "#ffffff") => {
  if (k <= 0) return;
  const s = k < 0.5 ? k * 2.3 : 1.15 - (k - 0.5) * 0.3;
  g.save();
  g.translate(x, y); g.scale(s, s); g.rotate(0.12);
  g.font = `900 ${size}px 'Inter Display', Inter, sans-serif`;
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = size * 0.22; g.strokeStyle = INK; g.strokeText("?", 0, 0);
  g.fillStyle = col; g.fillText("?", 0, 0);
  g.restore();
};

/** the pain-wire spark: a red zigzag bolt travelling up a dotted nerve, fizzling into grey smoke.
 *  Design space of the effect card: 300 x 600, nerve from (150, 560) up to (150, 60). t 0..1 */
export const drawPainSpark = (g: CanvasRenderingContext2D, t: number) => {
  const p = new Pen(g);
  p.ol = 4;
  const travel = Math.min(1, t / 0.45), fizz = Math.max(0, (t - 0.45) / 0.55);
  const y0 = 560, y1 = 60, yc = y0 + (y1 - y0) * 0.55 * travel;
  // dotted nerve
  g.save();
  g.setLineDash([10, 14]); g.lineCap = "round";
  g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(150, y0); g.bezierCurveTo(120, 420, 185, 250, 150, y1); g.stroke();
  g.restore();
  if (fizz < 1) {
    // the spark (shrinks while it fizzles)
    const r = 34 * (1 - fizz * 0.9);
    const jag: [number, number][] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU, rr = i % 2 ? r * 0.45 : r;
      jag.push([150 + Math.cos(a) * rr, yc + Math.sin(a) * rr]);
    }
    p.poly(jag, fizz > 0 ? mix("#ff4d4d", "#9a9aa4", fizz) : "#ff4d4d");
    p.ell(150, yc, r * 0.3, r * 0.3, "#fff3b0", 0);
  }
  // smoke puffs
  if (fizz > 0) {
    for (let i = 0; i < 4; i++) {
      const a = fizz, ox = 150 + (i - 1.5) * 26 * a + Math.sin(i * 2.3) * 8, oy = yc - 30 * a - i * 18 * a;
      const r = (14 + i * 4) * (0.4 + a);
      g.globalAlpha = Math.max(0, 1 - a * 1.1);
      p.ell(ox, oy, r, r * 0.85, "#d8d8e0", 4);
    }
    g.globalAlpha = 1;
  }
};

/** star-shaped impact (sting / hit), k 0..1 */
export const drawImpact = (g: CanvasRenderingContext2D, x: number, y: number, k: number, col = "#fff3b0", r = 60) => {
  if (k <= 0 || k >= 1) return;
  const p = new Pen(g);
  p.ol = 5;
  const s = Math.sin(Math.PI * k) * r, pts: [number, number][] = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + 0.2, rr = i % 2 ? s * 0.45 : s; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  p.poly(pts, col);
};

/** bedside alarm clock face (design 300 x 300, centred), shows "SAT" */
export const drawClock = (g: CanvasRenderingContext2D, ring = 0) => {
  const p = new Pen(g);
  p.ol = 8;
  const j = Math.sin(ring * 60) * 6 * (ring > 0 ? 1 : 0);
  p.line([[90 + j, 70], [60 + j, 40]], "#e2453c", 14);
  p.line([[210 + j, 70], [240 + j, 40]], "#e2453c", 14);
  p.ell(150 + j, 160, 110, 110, "#e2453c");
  p.ell(150 + j, 160, 84, 84, "#fff8ea");
  g.font = "900 54px 'Inter Display', Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = INK; g.fillText("SAT", 150 + j, 160);
  p.line([[100, 268], [80, 290]], INK, 8, false); p.line([[200, 268], [220, 290]], INK, 8, false);
};

/** "Zz" for sleeping (k 0..1 rise) */
export const drawZz = (g: CanvasRenderingContext2D, x: number, y: number, t: number) => {
  g.save();
  g.font = "900 64px 'Inter Display', Inter, sans-serif"; g.textAlign = "center"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const l = (t * 0.6 + i / 3) % 1, a = Math.sin(Math.PI * l);
    g.globalAlpha = a; g.lineWidth = 12; g.strokeStyle = INK;
    const xx = x + l * 60 + Math.sin(l * 6) * 10, yy = y - l * 160, s = 0.6 + l * 0.6;
    g.save(); g.translate(xx, yy); g.scale(s, s); g.strokeText("z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("z", 0, 0); g.restore();
  }
  g.restore();
};

// ---------------------------------------------------------------- stage 2 props

/** basketball, centred at (x, y), radius r, spin angle a */
export const drawBall = (p: Pen, x: number, y: number, r: number, a = 0) => {
  p.ell(x, y, r, r, "#f07a2a", Math.max(2, r * 0.12));
  const g = p.g, w = Math.max(1.5, r * 0.09);
  g.save(); g.translate(x, y); g.rotate(a);
  g.strokeStyle = INK; g.lineWidth = w; g.lineCap = "round";
  g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke();
  g.beginPath(); g.moveTo(0, -r); g.lineTo(0, r); g.stroke();
  g.beginPath(); g.ellipse(-r * 0.95, 0, r * 0.55, r * 0.85, 0, -1.2, 1.2); g.stroke();
  g.beginPath(); g.ellipse(r * 0.95, 0, r * 0.55, r * 0.85, 0, Math.PI - 1.2, Math.PI + 1.2); g.stroke();
  g.restore();
};

/** marshmallow on a long stick (held at the hand, pointing out to screen right and up) */
export const holdStick = (toast = 0) => (p: Pen, hx: number, hy: number, u: number) => {
  const ex = hx + 120 * u, ey = hy - 40 * u;
  p.line([[hx - 10 * u, hy + 3 * u], [ex, ey]], "#9a6a3a", 2.4 * u, true);
  p.ell(ex + 5 * u, ey - 1 * u, 9 * u, 7 * u, mix("#fbf6ee", "#c98a4a", toast), 2 * u, 0, 360, -18);
};

/** phone held up in front of the chest, screen facing You */
export const holdPhone = (p: Pen, hx: number, hy: number, u: number) => {
  p.poly([[hx - 9 * u, hy - 26 * u], [hx + 9 * u, hy - 26 * u], [hx + 9 * u, hy + 4 * u], [hx - 9 * u, hy + 4 * u]], "#2b2f3a", 2 * u);
  p.poly([[hx - 6.5 * u, hy - 23 * u], [hx + 6.5 * u, hy - 23 * u], [hx + 6.5 * u, hy - 2 * u], [hx - 6.5 * u, hy - 2 * u]], "#7fd3ff", 0);
};

/** basketball in the hand */
export const holdBall = (p: Pen, hx: number, hy: number, u: number) => drawBall(p, hx + 4 * u, hy - 10 * u, 15 * u, 0.3);

/** toy-like pistol, aimed to screen LEFT (held by the screen-right hand of a character facing us) */
export const holdToyPistol = (p: Pen, hx: number, hy: number, u: number) => {
  p.poly([[hx + 4 * u, hy - 8 * u], [hx - 34 * u, hy - 8 * u], [hx - 34 * u, hy - 1 * u], [hx - 6 * u, hy - 1 * u], [hx - 2 * u, hy + 12 * u], [hx + 7 * u, hy + 12 * u], [hx + 6 * u, hy - 1 * u]], "#3a3f4c", 2 * u);
  p.poly([[hx - 40 * u, hy - 9 * u], [hx - 33 * u, hy - 9 * u], [hx - 33 * u, hy], [hx - 40 * u, hy]], "#ff8a1f", 1.8 * u); // orange toy tip
};

/** loot bag with a "$" (left hand prop, drawn by the set at a given point) */
export const drawBag = (p: Pen, x: number, y: number, s = 1) => {
  p.ell(x, y, 46 * s, 52 * s, "#c9b48a", 6 * s);
  p.poly([[x - 16 * s, y - 50 * s], [x + 16 * s, y - 50 * s], [x + 10 * s, y - 62 * s], [x - 10 * s, y - 62 * s]], "#b49c70", 5 * s);
  p.g.font = `900 ${50 * s}px 'Inter Display', Inter, sans-serif`; p.g.textAlign = "center"; p.g.textBaseline = "middle";
  p.g.fillStyle = INK; p.g.fillText("$", x, y + 4 * s);
};

/** "POP" muzzle flash, design space 600 x 400 centred at (300, 200), k 0..1 */
export const drawPop = (g: CanvasRenderingContext2D, k: number) => {
  if (k <= 0 || k >= 1) return;
  const p = new Pen(g); p.ol = 7;
  const s = k < 0.25 ? k / 0.25 : 1 - (k - 0.25) * 0.4, pts: [number, number][] = [];
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, r = (i % 2 ? 70 : 150) * s; pts.push([300 + Math.cos(a) * r * 1.3, 200 + Math.sin(a) * r * 0.8]); }
  g.globalAlpha = Math.min(1, (1 - k) * 2.5);
  p.poly(pts, "#ffe066");
  g.save(); g.translate(300, 205); g.rotate(-0.12); g.scale(s, s);
  g.font = "900 110px 'Inter Display', Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = 22; g.strokeStyle = INK; g.strokeText("POP", 0, 0); g.fillStyle = "#ffffff"; g.fillText("POP", 0, 0);
  g.restore(); g.globalAlpha = 1;
};

/** round cartoon grizzly, side view facing LEFT, biting at (60, 250) in its 600 x 600 design space (feet at 580).
 *  shake: head-shake angle in radians; chomp 0..1 (jaw closed); confused 0..1 */
export const drawBear = (g: CanvasRenderingContext2D, shake = 0, chomp = 1, confused = 0) => {
  const p = new Pen(g); p.ol = 9;
  const fur = "#8a5a36", dark = "#6c4428", muzzle = "#d9b38a";
  // far legs
  p.line([[380, 450], [390, 575]], dark, 46); p.line([[230, 455], [215, 575]], dark, 46);
  // body
  p.ell(330, 380, 210, 160, fur);
  p.ell(300, 330, 110, 60, mix(fur, "#ffffff", 0.18), 0, 0, 360, -10);
  // near legs
  p.line([[450, 470], [470, 578]], fur, 52); p.line([[280, 480], [260, 578]], fur, 52);
  // tail
  p.ell(540, 340, 26, 24, fur);
  // head: pivots at the neck
  p.rot = [shake, 190, 280];
  p.ell(225, 140, 34, 34, fur); p.ell(225, 140, 16, 16, dark, 0); // ear
  p.ell(160, 230, 115, 100, fur);
  const jaw = (1 - chomp) * 26;
  p.ell(78, 268 + jaw * 0.5, 62, 34, muzzle, undefined, 0, 360, 8); // lower jaw
  p.ell(70, 238, 70, 42, muzzle);
  p.ell(18, 222, 18, 14, INK, 0); // nose
  p.poly([[40, 258], [60, 258], [50, 274]], "#ffffff", 3); p.poly([[80, 258 + jaw * 0.4], [100, 258 + jaw * 0.4], [90, 272 + jaw * 0.4]], "#ffffff", 3); // teeth
  p.ell(140, 190, 18, 21, "#ffffff", 5); p.ell(134, 194, 7, 8, INK, 0); // eye
  if (confused > 0) p.line([[118, 168 - 6 * confused], [160, 160 + 6 * confused]], INK, 6, false);
  p.rot = null;
};

/** two swaddled babies side by side, centred at (x, y), scale s */
export const drawTwins = (p: Pen, x: number, y: number, s: number) => {
  for (const [dx, col] of [[-34, "#bfe0ff"], [34, "#ffc9de"]] as const) {
    const cx = x + dx * s;
    p.ell(cx, y + 18 * s, 30 * s, 44 * s, col, 4 * s);
    p.ell(cx, y - 22 * s, 20 * s, 19 * s, "#ffe2c2", 4 * s);
    p.stroke([[cx - 8 * s, y - 22 * s], [cx - 3 * s, y - 22 * s]], 2.5 * s); p.stroke([[cx + 3 * s, y - 22 * s], [cx + 8 * s, y - 22 * s]], 2.5 * s);
    p.stroke([[cx - 20 * s, y + 4 * s], [cx + 20 * s, y + 10 * s]], 3 * s, mix(col, INK, 0.3));
  }
};

/** a neat sleeve hole: dark core, lighter fabric ring, tiny smoke curl (k 0..1 grows) */
export const drawHole = (g: CanvasRenderingContext2D, x: number, y: number, r: number, k = 1, smoke = 0) => {
  if (k <= 0) return;
  const p = new Pen(g); p.ol = Math.max(2, r * 0.25);
  p.ell(x, y, r * 1.5 * k, r * 1.3 * k, "#4a4f66", 0);
  p.ell(x, y, r * k, r * 0.85 * k, "#120c14");
  if (smoke > 0 && smoke < 1) {
    g.globalAlpha = 1 - smoke;
    g.strokeStyle = "#cfd0d8"; g.lineWidth = r * 0.5; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y - r); g.bezierCurveTo(x - r * 2, y - r * 3, x + r * 2, y - r * 4, x, y - r * 6 * (0.4 + smoke)); g.stroke();
    g.globalAlpha = 1;
  }
};

/** campfire flames (design 400 x 500, base centre at 200, 470), t seconds */
export const drawFire = (g: CanvasRenderingContext2D, t: number) => {
  const p = new Pen(g); p.ol = 0;
  const tongue = (cx: number, w: number, h: number, col: string, ph: number) => {
    const sw = Math.sin(t * 7 + ph) * w * 0.35, hh = h * (0.85 + 0.15 * Math.sin(t * 11 + ph * 2));
    p.poly([[cx - w, 470], [cx - w * 0.6 + sw * 0.3, 470 - hh * 0.5], [cx + sw, 470 - hh], [cx + w * 0.6 + sw * 0.3, 470 - hh * 0.5], [cx + w, 470]], col, 0);
  };
  tongue(200, 120, 380, "#ff6a2a", 0); tongue(140, 70, 250, "#ff8a2a", 1.3); tongue(265, 70, 270, "#ff8a2a", 2.1);
  tongue(200, 75, 260, "#ffc23d", 0.7); tongue(200, 38, 150, "#fff3b0", 1.9);
};

// ---------------------------------------------------------------- stage 3 props

/** red alarm bell (design 400 x 400, centre 200, 200). ring: shake phase; dead 0..1 greys it out; light 0..1 lamp on */
export const drawBell = (g: CanvasRenderingContext2D, ring: number, dead: number) => {
  const p = new Pen(g); p.ol = 9;
  const red = mix("#e2453c", "#7a7a86", dead), j = Math.sin(ring * 50) * 10 * (1 - dead);
  p.ell(200, 200, 150, 150, mix("#c8323a", "#5a5a66", dead));
  p.ell(200 + j, 200, 118, 118, red);
  p.ell(200 + j - 30, 170, 40, 26, mix("#ff8a80", "#9a9aa4", dead), 0, 0, 360, -30);
  p.ell(200 + j * 2, 200, 22, 22, "#d9d9e0");
  if (dead < 0.5) for (const s of [-1, 1]) {
    p.line([[200 + s * 175, 120], [200 + s * 215, 80]], "#ffffff", 8);
    p.line([[200 + s * 185, 200], [200 + s * 235, 200]], "#ffffff", 8);
    p.line([[200 + s * 175, 280], [200 + s * 215, 320]], "#ffffff", 8);
  }
};

/** a speech-free "!" bubble, centred at (x, y), k 0..1 pop */
export const drawBang = (g: CanvasRenderingContext2D, x: number, y: number, k: number, size = 90, col = "#ff4d4d") => {
  if (k <= 0) return;
  const s = k < 0.4 ? k * 2.9 : 1.16 - Math.min(0.16, (k - 0.4) * 0.5);
  g.save(); g.translate(x, y); g.scale(s, s);
  const p = new Pen(g); p.ol = size * 0.08;
  p.ell(0, 0, size * 0.62, size * 0.62, "#ffffff");
  g.font = `900 ${size}px 'Inter Display', Inter, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = col; g.fillText("!", 0, size * 0.04);
  g.restore();
};

/** cartoon bandage, centred at (x, y), angle a (rad), length l */
export const drawBandage = (g: CanvasRenderingContext2D, x: number, y: number, a: number, l: number, k = 1) => {
  if (k <= 0) return;
  g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k);
  const p = new Pen(g); p.ol = l * 0.06;
  const w = l * 0.36;
  p.poly([[-l / 2, -w / 2], [l / 2, -w / 2], [l / 2, w / 2], [-l / 2, w / 2]], "#f2c9a0");
  p.poly([[-l * 0.16, -w / 2], [l * 0.16, -w / 2], [l * 0.16, w / 2], [-l * 0.16, w / 2]], "#fbe9d6", l * 0.03);
  g.fillStyle = "rgba(36,23,38,0.35)";
  for (const dx of [-0.32, 0.32]) for (const dy of [-0.2, 0.2]) { g.beginPath(); g.arc(dx * l, dy * w, l * 0.02, 0, Math.PI * 2); g.fill(); }
  g.restore();
};

/** x-ray panel of a shin bone with a crack (design 300 x 600, centred 150, 300), k 0..1 flash */
export const drawXray = (g: CanvasRenderingContext2D, k: number) => {
  if (k <= 0) return;
  const p = new Pen(g); p.ol = 6;
  g.globalAlpha = Math.min(1, k * 3);
  p.poly([[20, 20], [280, 20], [280, 580], [20, 580]], "#1c2f5a");
  g.strokeStyle = "rgba(160,200,255,0.25)"; g.lineWidth = 2;
  for (let y = 40; y < 580; y += 30) { g.beginPath(); g.moveTo(24, y); g.lineTo(276, y); g.stroke(); }
  const bone = "#eaf2ff";
  p.ell(150, 70, 70, 42, bone, 5); p.ell(150, 530, 64, 38, bone, 5);
  p.poly([[118, 80], [182, 80], [176, 520], [124, 520]], bone, 5);
  p.line([[124, 270], [146, 296], [138, 312], [170, 340], [180, 334]], "#ff4d4d", 5, false);
  g.globalAlpha = 1;
};

/** tear-off calendar page (design 300 x 300) showing a day name, flipping (f 0..1 = the old page tearing off) */
export const drawCalendar = (g: CanvasRenderingContext2D, day: string, next: string, f: number) => {
  const p = new Pen(g); p.ol = 7;
  const page = (txt: string, dy: number, rot: number, a: number) => {
    g.save(); g.globalAlpha = a; g.translate(150, 60 + dy); g.rotate(rot);
    p.poly([[-110, 0], [110, 0], [110, 210], [-110, 210]], "#fffaf0");
    p.poly([[-110, 0], [110, 0], [110, 50], [-110, 50]], "#e2453c");
    g.font = "900 64px 'Inter Display', Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = INK; g.fillText(txt, 0, 135);
    g.restore();
  };
  page(next, 0, 0, 1);
  if (f < 1) page(day, f * 260, f * 0.8, 1 - f);
};

/** smoke wisps rising from (x, y), t seconds, strength k */
export const drawSmoke = (g: CanvasRenderingContext2D, x: number, y: number, t: number, k = 1, size = 1) => {
  if (k <= 0) return;
  const p = new Pen(g); p.ol = 4 * size;
  for (let i = 0; i < 6; i++) {
    const l = (t * 0.7 + i / 6) % 1, r = (14 + l * 30) * size;
    g.globalAlpha = k * Math.sin(Math.PI * l) * 0.9;
    p.ell(x + Math.sin(l * 7 + i) * 26 * size, y - l * 260 * size, r, r * 0.8, "#d4d4dc");
  }
  g.globalAlpha = 1;
};

/** comic sound word ("CHOMP", "SNIFF"), centred at (x, y), k 0..1 pop */
export const drawWord = (g: CanvasRenderingContext2D, txt: string, x: number, y: number, k: number, size = 70, col = "#ffffff", rot = -0.1) => {
  if (k <= 0 || k >= 1) return;
  const s = k < 0.2 ? k * 5.5 : 1.1 - (k - 0.2) * 0.15;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 4);
  g.font = `900 ${size}px 'Inter Display', Inter, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = size * 0.22; g.strokeStyle = INK; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0);
  g.restore();
};
