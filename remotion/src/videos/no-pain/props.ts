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
