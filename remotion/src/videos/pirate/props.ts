// Flat cartoon props for "What If You Lived in a Pirate World?" (Crazy Theory #4). All original designs.
import { INK, Pen } from "../no-pain/toon";
import { YOU, drawYouAura } from "../no-pain/mascot";
import { mkCanvas } from "../no-pain/kit";

const TAU = Math.PI * 2;
const F = "'Inter Display', Inter, sans-serif";

/** big tricorn hat with gold trim and a feather, on a standing toon's head (design 600 x 1000); y = brim line */
export const drawTricorn = (g: CanvasRenderingContext2D, cx: number, y: number, w: number) => {
  const p = new Pen(g); p.ol = 6;
  p.path([[cx + w * 0.2, y - 60], [cx + w * 0.55, y - 150], [cx + w * 0.62, y - 140], [cx + w * 0.3, y - 50]], true); g.fillStyle = "#e8e0d0"; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  p.poly([[cx - w * 0.3, y - 30], [cx + w * 0.3, y - 30], [cx + w * 0.22, y - 120], [cx - w * 0.22, y - 120]], "#1e1a22");
  p.path([[cx - w * 0.62, y - 10], [cx - w * 0.3, y - 60], [cx, y - 40], [cx + w * 0.3, y - 60], [cx + w * 0.62, y - 10], [cx + w * 0.3, y + 14], [cx, y + 4], [cx - w * 0.3, y + 14]], true);
  g.fillStyle = "#24202a"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = "#e0b040"; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - w * 0.58, y - 10); g.quadraticCurveTo(cx - w * 0.3, y - 52, cx, y - 34); g.quadraticCurveTo(cx + w * 0.3, y - 52, cx + w * 0.58, y - 10); g.stroke();
  p.ell(cx, y - 40, 22, 22, "#e8e0d0", 4); p.ell(cx - 7, y - 44, 5, 5, INK, 0); p.ell(cx + 7, y - 44, 5, 5, INK, 0);
};

/** big beard under the chin */
export const drawBeard = (g: CanvasRenderingContext2D, cx: number, y: number, w: number, col = "#3a2216") => {
  const p = new Pen(g); p.ol = 5;
  p.path([[cx - w / 2, y], [cx - w * 0.4, y + 70], [cx - w * 0.15, y + 120], [cx, y + 140], [cx + w * 0.15, y + 120], [cx + w * 0.4, y + 70], [cx + w / 2, y], [cx, y + 30]], true);
  g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
};

/** cutlass held upright (a HoldFn) */
export const holdSword = (p: Pen, hx: number, hy: number, u: number) => {
  p.path([[hx - 3 * u, hy - 6 * u], [hx - 4 * u, hy - 60 * u], [hx + 4 * u, hy - 72 * u], [hx + 5 * u, hy - 6 * u]], true); p.g.fillStyle = "#d8dee6"; p.g.fill(); p.g.lineWidth = 1.4 * u; p.g.strokeStyle = INK; p.g.stroke();
  p.poly([[hx - 9 * u, hy - 6 * u], [hx + 9 * u, hy - 6 * u], [hx + 9 * u, hy - 2 * u], [hx - 9 * u, hy - 2 * u]], "#e0b040", 1.2 * u);
};
/** brass compass held out (a HoldFn) */
export const holdCompass = (p: Pen, hx: number, hy: number, u: number) => {
  p.ell(hx, hy - 10 * u, 12 * u, 12 * u, "#e0b040", 1.6 * u); p.ell(hx, hy - 10 * u, 9 * u, 9 * u, "#f4efe4", 1 * u);
  p.poly([[hx, hy - 18 * u], [hx + 2.5 * u, hy - 10 * u], [hx - 2.5 * u, hy - 10 * u]], "#c0353a", 0);
};
/** rolled map in the hand (a HoldFn) */
export const holdMap = (p: Pen, hx: number, hy: number, u: number) => {
  p.poly([[hx - 16 * u, hy - 12 * u], [hx + 16 * u, hy - 16 * u], [hx + 16 * u, hy - 4 * u], [hx - 16 * u, hy]], "#e8d4a0", 1.4 * u);
  p.line([[hx - 4 * u, hy - 10 * u], [hx + 6 * u, hy - 8 * u]], "#c0353a", 1.6 * u, false);
};
/** glowing pearl in the hand */
export const holdPearl = (p: Pen, hx: number, hy: number, u: number) => {
  const g = p.g; const gr = g.createRadialGradient(hx, hy - 10 * u, 0, hx, hy - 10 * u, 16 * u); gr.addColorStop(0, "rgba(220,250,255,1)"); gr.addColorStop(0.5, "rgba(127,220,255,0.9)"); gr.addColorStop(1, "rgba(127,220,255,0)");
  g.fillStyle = gr; g.beginPath(); g.arc(hx, hy - 10 * u, 16 * u, 0, TAU); g.fill();
  p.ell(hx, hy - 10 * u, 6 * u, 6 * u, "#f4fcff", 1.2 * u);
};

/** a parrot in a chef hat holding a ladle (design 300 x 400, base at 390) */
export const drawParrot = (g: CanvasRenderingContext2D, t: number, talk = 0) => {
  const p = new Pen(g); p.ol = 6;
  p.poly([[130, 300], [170, 300], [190, 390], [110, 390]], "#2fae5a"); // tail
  p.poly([[120, 390], [140, 390], [140, 360], [120, 360]], "#e8a030", 4); p.poly([[160, 390], [180, 390], [180, 360], [160, 360]], "#e8a030", 4);
  p.ell(150, 270, 70, 100, "#3fc06a");
  p.ell(150, 290, 40, 60, "#f4e080", 0);
  const wing = Math.sin(t * 8) * 0.15;
  g.save(); g.translate(95, 250); g.rotate(-0.3 + wing); p.ell(0, 30, 28, 60, "#e2453c"); g.restore();
  g.save(); g.translate(205, 250); g.rotate(0.6 - wing); p.ell(0, 30, 28, 60, "#e2453c"); g.restore();
  // ladle in the right wing
  p.line([[225, 300], [265, 190]], "#9aa2ac", 8, false); p.ell(268, 182, 20, 14, "#b8c0ca", 5);
  p.ell(150, 150, 62, 58, "#3fc06a");
  p.ell(130, 140, 14, 16, "#ffffff", 4); p.ell(132, 142, 6, 8, INK, 0); p.ell(172, 140, 14, 16, "#ffffff", 4); p.ell(170, 142, 6, 8, INK, 0);
  p.poly([[140, 160], [200, 168 + talk * 6], [150, 195]], "#f4b030", 5); p.poly([[148, 178], [190, 176 + talk * 14], [152, 196]], "#d89020", 4);
  // chef hat
  p.poly([[100, 105], [200, 105], [196, 80], [104, 80]], "#ffffff");
  for (const [x, y, r] of [[110, 60, 30], [150, 45, 38], [192, 60, 30]]) p.ell(x, y, r, r, "#ffffff");
};

/** a wanted poster (design 600 x 800) with your face; k: stamp progress of the bounty */
let faceCv: HTMLCanvasElement | null = null;
const face = () => {
  if (faceCv) return faceCv;
  faceCv = mkCanvas(600, 1000); const g = faceCv.getContext("2d")!;
  drawYouAura(g, { ...YOU, jacket: "#6a2230", shirt: "#e8e0d0" }, { mode: "stand", expr: "grin", headTilt: -3, seed: 42 }, { color: "#7fdcff", t: 0, k: 0 });
  return faceCv;
};
export const drawPoster = (g: CanvasRenderingContext2D, bounty: number, sz = 1) => {
  const p = new Pen(g); p.ol = 8;
  p.poly([[20, 20], [580, 30], [575, 780], [25, 770]], "#e8d4a0");
  g.fillStyle = "rgba(120,80,30,0.25)"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(80 + i * 60, 60 + (i % 3) * 300, 30 + (i % 4) * 10, 0, TAU); g.fill(); }
  g.fillStyle = "#3a2216"; g.font = `900 110px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("WANTED", 300, 110);
  g.fillStyle = "#fff8e6"; g.fillRect(110, 175, 380, 330); g.lineWidth = 8; g.strokeStyle = "#3a2216"; g.strokeRect(110, 175, 380, 330);
  g.save(); g.beginPath(); g.rect(114, 179, 372, 322); g.clip(); g.drawImage(face(), 120, 160, 360, 400, 114, 179, 372, 413); g.restore();
  g.fillStyle = "#3a2216"; g.font = `800 52px ${F}`; g.fillText("DEAD OR ALIVE", 300, 560);
  if (bounty > 0) {
    g.save(); g.translate(300, 680); const s = bounty < 0.2 ? 1.6 - bounty * 3 : 1; g.scale(s * sz, s * sz);
    g.font = `900 78px ${F}`; g.lineWidth = 14; g.strokeStyle = "#3a2216"; g.lineJoin = "round"; g.strokeText("500,000,000", 0, 0); g.fillStyle = "#ffcf4d"; g.fillText("500,000,000", 0, 0);
    g.restore();
  }
  for (const [x, y] of [[50, 50], [550, 58], [545, 745], [55, 740]]) p.ell(x, y, 12, 12, "#8a8a96", 4);
};

/** a palm tree crown (design 600 x 400, centre 300, 200) */
export const drawPalmTop = (g: CanvasRenderingContext2D, t: number) => {
  const p = new Pen(g); p.ol = 6;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + (i / 6) * Math.PI + Math.sin(t * 2 + i) * 0.05, L = 230;
    const tip: [number, number] = [300 + Math.cos(a) * L, 200 + Math.sin(a) * L * 0.5 + 90];
    const mid: [number, number] = [300 + Math.cos(a) * L * 0.5, 200 + Math.sin(a) * L * 0.4 - 10];
    p.path([[300, 200], [mid[0] - 30 * Math.sin(a), mid[1] - 30], tip, [mid[0] + 30 * Math.sin(a), mid[1] + 20]], true);
    g.fillStyle = i % 2 ? "#3f9a4a" : "#4fb05a"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  }
  p.ell(285, 215, 22, 22, "#7a5030"); p.ell(315, 220, 22, 22, "#6a4428");
};

/** wind gust swirls (design 600 x 600), t phase */
export const drawGust = (g: CanvasRenderingContext2D, t: number, a = 1) => {
  g.save(); g.lineCap = "round"; g.strokeStyle = `rgba(235,250,255,${0.85 * a})`;
  for (let i = 0; i < 6; i++) {
    const y = 120 + i * 70, ph = (t * 2.2 + i * 0.37) % 1, x0 = 560 - ph * 600;
    g.lineWidth = 12 - i; g.beginPath(); g.moveTo(x0, y); g.bezierCurveTo(x0 - 80, y - 30, x0 - 160, y + 30, x0 - 230, y);
    if (i % 2 === 0) g.arc(x0 - 250, y - 22, 22, 0.5 * Math.PI, 2.2 * Math.PI);
    g.stroke();
  }
  g.restore();
};
