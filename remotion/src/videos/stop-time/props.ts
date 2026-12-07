// Flat cartoon props for "What If You Could Stop Time?" (plum ink, same hand as toon.ts).
import { INK, Pen, mix } from "../no-pain/toon";

const TAU = Math.PI * 2;
const F = "'Inter Display', Inter, sans-serif";

/** big round wall clock (design 600 x 600, centre 300, 300); a = seconds-hand angle in turns; k frozen tint 0..1 */
export const drawClockFace = (g: CanvasRenderingContext2D, sec: number, col = "#ffc94d") => {
  const p = new Pen(g); p.ol = 14;
  p.ell(300, 300, 270, 270, col);
  p.ell(300, 300, 230, 230, "#fff8e6");
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU, r0 = i % 3 ? 200 : 180;
    p.line([[300 + Math.sin(a) * r0, 300 - Math.cos(a) * r0], [300 + Math.sin(a) * 215, 300 - Math.cos(a) * 215]], INK, i % 3 ? 6 : 12, false);
  }
  const hand = (turns: number, len: number, w: number, c: string) => {
    const a = turns * TAU; p.line([[300, 300], [300 + Math.sin(a) * len, 300 - Math.cos(a) * len]], c, w, false);
  };
  hand(10 / 12 + sec / 43200, 120, 18, INK);
  hand(0.1 + sec / 3600, 170, 12, INK);
  hand(sec / 60, 195, 5, "#e2453c");
  p.ell(300, 300, 16, 16, "#e2453c", 5);
};

/** finger-snap spark at (x, y), k 0..1 */
export const drawSnap = (g: CanvasRenderingContext2D, x: number, y: number, k: number, col = "#ffc94d") => {
  if (k <= 0 || k >= 1) return;
  const p = new Pen(g); p.ol = 4;
  const r = 20 + 70 * k;
  g.globalAlpha = 1 - k;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    p.line([[x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5], [x + Math.cos(a) * r, y + Math.sin(a) * r]], col, 8);
  }
  g.globalAlpha = 1;
};

/** the freeze shockwave: a yellow ring expanding over the whole card (design 600 x 600), k 0..1 */
export const drawFreezeWave = (g: CanvasRenderingContext2D, k: number, col = "#ffc94d") => {
  if (k <= 0 || k >= 1) return;
  const r = 20 + 600 * k;
  g.save();
  g.globalAlpha = (1 - k) * 0.9;
  g.lineWidth = 30 * (1 - k) + 6; g.strokeStyle = col;
  g.beginPath(); g.arc(300, 300, r, 0, TAU); g.stroke();
  g.lineWidth = 6; g.strokeStyle = "#ffffff";
  g.beginPath(); g.arc(300, 300, r * 0.92, 0, TAU); g.stroke();
  g.restore();
};

/** lightning bolt from the top of a 400 x 1600 card down to (200, 1590); seeded zigzag, with branches */
export const drawBolt = (g: CanvasRenderingContext2D, seed = 3) => {
  const h = (i: number, k: number) => { const x = Math.sin((i + seed) * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const pts: [number, number][] = [];
  for (let i = 0; i <= 14; i++) pts.push([200 + (i === 14 ? 0 : (h(i, 1) - 0.5) * 180), 10 + (i / 14) * 1580]);
  const stroke = (ps: [number, number][], w: number, c: string) => { g.beginPath(); ps.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w; g.strokeStyle = c; g.lineJoin = "miter"; g.lineCap = "round"; g.stroke(); };
  g.save(); g.filter = "blur(14px)"; stroke(pts, 60, "rgba(255,240,150,0.55)"); g.filter = "none"; g.restore();
  for (const b of [4, 8]) {
    const br: [number, number][] = [pts[b]];
    for (let j = 1; j < 4; j++) br.push([pts[b][0] + (b === 4 ? -1 : 1) * j * 40 + (h(b, j) - 0.5) * 30, pts[b][1] + j * 70]);
    stroke(br, 9, "#fff6c8");
  }
  stroke(pts, 26, "#fff3a0");
  stroke(pts, 10, "#ffffff");
};

/** a frozen curling wave, design 1000 x 700, base along y = 690 */
export const drawWave = (g: CanvasRenderingContext2D) => {
  const p = new Pen(g); p.ol = 10;
  const body: [number, number][] = [];
  body.push([0, 690]);
  for (let i = 0; i <= 40; i++) { const t = i / 40; body.push([t * 820, 690 - Math.sin(t * Math.PI * 0.62) * 560]); }
  // the lip curls forward and down
  for (let i = 0; i <= 20; i++) { const a = -Math.PI * 0.1 + (i / 20) * Math.PI * 1.15; body.push([760 + Math.cos(a) * 150, 300 + Math.sin(a) * 150]); }
  body.push([700, 690]);
  const gr = g.createLinearGradient(0, 100, 0, 690); gr.addColorStop(0, "#5fd0e8"); gr.addColorStop(1, "#1a6fb0");
  p.path(body, true); g.fillStyle = gr; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  // inside of the barrel
  p.ell(735, 390, 95, 110, "#0f4f86", 8);
  // foam crest + frozen droplets
  for (let i = 0; i < 16; i++) { const t = 0.35 + i * 0.045, x = t * 820, y = 690 - Math.sin(t * Math.PI * 0.62) * 560; p.ell(x, y - 6, 26, 18, "#ffffff", 6); }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI, r = 210 + (i % 3) * 30; p.ell(760 + Math.cos(-a * 0.8) * r, 260 - Math.sin(a) * 120, 7 + (i % 3) * 3, 7 + (i % 3) * 3, "#e6faff", 3); }
  // streaks
  g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 8; g.lineCap = "round";
  for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(80 + i * 90, 660 - i * 20); g.quadraticCurveTo(150 + i * 90, 560 - i * 40, 200 + i * 90, 600 - i * 50); g.stroke(); }
};

/** a seagull / bird, wings angle w (-1..1), design 200 x 120 centred (100, 60) */
export const drawBird = (g: CanvasRenderingContext2D, w: number, col = "#ffffff") => {
  const p = new Pen(g); p.ol = 6;
  const wy = -w * 40;
  p.line([[100, 62], [55, 50 + wy], [10, 58 + wy * 1.3]], col, 10);
  p.line([[100, 62], [145, 50 + wy], [190, 58 + wy * 1.3]], col, 10);
  p.ell(100, 64, 26, 14, col);
  p.poly([[124, 62], [140, 58], [124, 68]], "#ffb43a", 3);
};

/** one banknote (design 160 x 80 centred 80, 40) */
export const drawBill = (g: CanvasRenderingContext2D) => {
  const p = new Pen(g); p.ol = 5;
  p.poly([[6, 6], [154, 6], [154, 74], [6, 74]], "#8fd28a");
  p.ell(80, 40, 20, 24, "#bfeab8", 3);
  g.font = `900 34px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#2e6b2e"; g.fillText("$", 80, 42);
};

/** a heap of cash bundles and coins (design 1000 x 500, base at 490) */
export const drawMoneyPile = (g: CanvasRenderingContext2D) => {
  const p = new Pen(g); p.ol = 7;
  const h = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  p.path([[0, 490], [120, 330], [330, 190], [520, 150], [720, 210], [900, 340], [1000, 490]], true);
  g.fillStyle = "#6cbf66"; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  for (let i = 0; i < 70; i++) {
    const x = 60 + h(i, 1) * 880, top = 490 - Math.sin((x / 1000) * Math.PI) * 330, y = top + 20 + h(i, 2) * (470 - top);
    if (h(i, 3) > 0.35) {
      g.save(); g.translate(x, y); g.rotate((h(i, 4) - 0.5) * 0.9);
      p.poly([[-40, -16], [40, -16], [40, 16], [-40, 16]], h(i, 5) > 0.5 ? "#8fd28a" : "#7cc47a", 4);
      p.poly([[-8, -16], [8, -16], [8, 16], [-8, 16]], "#f4e6b0", 2);
      g.restore();
    } else p.ell(x, y, 16, 16, "#ffcf4d", 4);
  }
};

/** a mustache drawn by marker over the mouth at (x, y): k 0..1 progress of the stroke */
export const drawMustache = (g: CanvasRenderingContext2D, x: number, y: number, k: number, s = 1) => {
  if (k <= 0) return;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, a = t * TAU;
    // a curly handlebar: left curl -> centre -> right curl
    const u = t * 2 - 1;
    pts.push([x + u * 46 * s + Math.sin(a * 1.0) * 0 , y + (Math.abs(u) > 0.7 ? -Math.sin((Math.abs(u) - 0.7) / 0.3 * Math.PI) * 14 * s : Math.abs(u) * 8 * s)]);
  }
  const n = Math.max(2, Math.floor(pts.length * Math.min(1, k)));
  g.save(); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#141018"; g.lineWidth = 11 * s;
  g.beginPath(); pts.slice(0, n).forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke();
  g.restore();
};

/** marker pen in the hand */
export const holdMarker = (p: Pen, hx: number, hy: number, u: number) => {
  p.poly([[hx - 4 * u, hy - 30 * u], [hx + 4 * u, hy - 30 * u], [hx + 4 * u, hy + 6 * u], [hx - 4 * u, hy + 6 * u]], "#2a2f3a", 1.6 * u);
  p.poly([[hx - 4 * u, hy - 30 * u], [hx + 4 * u, hy - 30 * u], [hx, hy - 38 * u]], "#141018", 1.2 * u);
};

/** phone held up for a selfie (screen facing you, flash dot facing the camera) */
export const holdSelfie = (p: Pen, hx: number, hy: number, u: number) => {
  p.poly([[hx - 10 * u, hy - 30 * u], [hx + 10 * u, hy - 30 * u], [hx + 10 * u, hy + 4 * u], [hx - 10 * u, hy + 4 * u]], "#2b2f3a", 2 * u);
  p.ell(hx - 4 * u, hy - 24 * u, 2.2 * u, 2.2 * u, "#ffffff", 0);
};

/** a frozen sound ring in front of a shouting mouth (design 600 x 600), k strength */
export const drawSoundRing = (g: CanvasRenderingContext2D, k: number) => {
  if (k <= 0) return;
  g.save(); g.globalAlpha = k; g.strokeStyle = "#ffffff"; g.lineCap = "round";
  for (let i = 0; i < 3; i++) { g.lineWidth = 10 - i * 2; g.beginPath(); g.arc(200, 300, 60 + i * 50, -0.6, 0.6); g.stroke(); }
  g.restore();
};

export const mixc = mix;
