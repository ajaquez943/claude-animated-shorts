// Flat cartoon props for "What If You Lived in a Ninja World?" (Crazy Theory #3). All original designs:
// a plain cloth headband with a mountain-peak plate, a serpent dragon, a shadow wolf, star blades.
import { INK, Pen, mix } from "../no-pain/toon";

const TAU = Math.PI * 2;
const h = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

/** headband across the forehead of a standing toon (design 600 x 1000); y = band centre */
export const drawHeadband = (g: CanvasRenderingContext2D, cx: number, y: number, w: number, cloth = "#2f6fd6", tails = true) => {
  const p = new Pen(g); p.ol = 5;
  if (tails) {
    p.poly([[cx + w * 0.48, y - 8], [cx + w * 0.75, y + 20], [cx + w * 0.7, y + 34], [cx + w * 0.46, y + 10]], cloth, 4);
    p.poly([[cx + w * 0.48, y], [cx + w * 0.66, y + 52], [cx + w * 0.56, y + 58], [cx + w * 0.44, y + 12]], mix(cloth, INK, 0.2), 4);
  }
  p.poly([[cx - w / 2, y - 13], [cx + w / 2, y - 13], [cx + w / 2 - 4, y + 13], [cx - w / 2 + 4, y + 13]], cloth, 5);
  p.poly([[cx - 34, y - 16], [cx + 34, y - 16], [cx + 34, y + 16], [cx - 34, y + 16]], "#c9d2dc", 4);
  // plate mark: two mountain peaks
  p.line([[cx - 22, y + 8], [cx - 8, y - 8], [cx + 2, y + 2], [cx + 12, y - 9], [cx + 24, y + 8]], INK, 4, false);
};

/** cloth mask over the lower face; y = top edge */
export const drawMask = (g: CanvasRenderingContext2D, cx: number, y: number, w: number, col = "#2a2c36") => {
  const p = new Pen(g); p.ol = 4;
  p.path([[cx - w / 2, y], [cx + w / 2, y], [cx + w / 2 - 6, y + 46], [cx, y + 62], [cx - w / 2 + 6, y + 46]], true);
  g.fillStyle = col; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
};

/** hand sign: two fingers up, other hand wrapped around (a HoldFn) */
export const holdSign = (p: Pen, hx: number, hy: number, u: number) => {
  p.poly([[hx - 4 * u, hy - 4 * u], [hx + 1 * u, hy - 4 * u], [hx + 1 * u, hy - 22 * u], [hx - 4 * u, hy - 22 * u]], "#ffe2c2", 1.4 * u);
  p.poly([[hx + 1.5 * u, hy - 4 * u], [hx + 6 * u, hy - 4 * u], [hx + 6 * u, hy - 20 * u], [hx + 1.5 * u, hy - 20 * u]], "#ffe2c2", 1.4 * u);
};

/** throwing star (design 200 x 200, centre 100, 100), spin a */
export const drawStar = (g: CanvasRenderingContext2D, a: number) => {
  const p = new Pen(g); p.ol = 5;
  const pts: [number, number][] = [];
  for (let i = 0; i < 8; i++) { const r = i % 2 ? 26 : 92, t = a + (i / 8) * TAU; pts.push([100 + Math.cos(t) * r, 100 + Math.sin(t) * r]); }
  p.poly(pts, "#b9c3cf"); p.ell(100, 100, 14, 14, "#3a3f4c", 4);
};

/** stream of fire from the left edge (x 0, y 300) to the right (design 1000 x 600), k 0..1 length, t flicker */
export const drawFireStream = (g: CanvasRenderingContext2D, t: number, k: number) => {
  if (k <= 0) return;
  const L = 980 * Math.min(1, k);
  const blob = (x: number, r: number, col: string, ph: number) => {
    g.fillStyle = col; g.beginPath();
    g.arc(x, 300 + Math.sin(t * 13 + ph) * r * 0.3, r, 0, TAU); g.fill();
  };
  g.save(); g.filter = "blur(6px)";
  for (let i = 0; i < 30; i++) { const u = i / 29, x = u * L, r = 20 + u * 150 * (0.8 + 0.3 * h(i, 1)); blob(x, r, "#ff5a1f", i); }
  g.filter = "none";
  for (let i = 0; i < 30; i++) { const u = i / 29, x = u * L, r = 14 + u * 105 * (0.8 + 0.3 * h(i, 2)); blob(x, r, "#ff9a2a", i + 3); }
  for (let i = 0; i < 30; i++) { const u = i / 29, x = u * L * 0.92, r = 8 + u * 60; blob(x, r, "#ffd75a", i + 7); }
  for (let i = 0; i < 20; i++) { const u = i / 19, x = u * L * 0.7, r = 5 + u * 26; blob(x, r, "#fff6c8", i + 9); }
  g.restore();
};

/** waterfall sheet (design 600 x 1400); ice 0..1 freezes it into a crystal wall */
export const drawWaterfall = (g: CanvasRenderingContext2D, t: number, ice: number) => {
  const water = mix("#3f9fe0", "#bfeaff", ice), deep = mix("#1f6fb0", "#7fc8ec", ice);
  const gr = g.createLinearGradient(0, 0, 600, 0); gr.addColorStop(0, deep); gr.addColorStop(0.5, water); gr.addColorStop(1, deep);
  g.fillStyle = gr; g.fillRect(40, 0, 520, 1400);
  g.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = 60 + h(i, 1) * 480, len = 120 + h(i, 2) * 220, sp = 900;
    const y = ((h(i, 3) * 1400 + (1 - ice) * t * sp) % 1600) - 200;
    g.strokeStyle = ice > 0.5 ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.55)"; g.lineWidth = 6 + h(i, 4) * 8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + len); g.stroke();
  }
  if (ice > 0) { // crystal facets
    g.globalAlpha = ice; g.strokeStyle = "#ffffff"; g.lineWidth = 5;
    for (let i = 0; i < 18; i++) { const x = 60 + h(i, 6) * 480, y = h(i, 7) * 1350; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40, y + 70); g.lineTo(x - 20, y + 120); g.stroke(); }
    g.globalAlpha = 1;
  }
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(40, -10, 520, 1420);
  // foam at the base
  const p = new Pen(g); p.ol = 6;
  for (let i = 0; i < 9; i++) p.ell(60 + i * 60, 1370 - (1 - ice) * Math.abs(Math.sin(t * 9 + i)) * 20, 50, 34, ice > 0.5 ? "#e8f8ff" : "#ffffff");
};

/** serpent dragon rising (design 1000 x 1400, base at y 1390); k 0..1 rise, t time; original design: jade body,
 *  cream belly plates, coral fins, gold horns */
export const drawDragon = (g: CanvasRenderingContext2D, t: number, roar: number) => {
  const p = new Pen(g); p.ol = 10;
  const body: [number, number][] = [];
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    body.push([500 + Math.sin(u * 7.5 + t * 1.5) * 230 * (1 - u * 0.5), 1390 - u * 1000]);
  }
  const wid = (u: number) => 70 - u * 18;
  // fins along the back
  for (let i = 4; i < 58; i += 5) {
    const [x, y] = body[i], [x2, y2] = body[i + 1], nx = -(y2 - y), ny = x2 - x, l = Math.hypot(nx, ny);
    const w = wid(i / 60);
    p.poly([[x + (nx / l) * w * 0.8, y + (ny / l) * w * 0.8], [x + (nx / l) * (w + 55), y + (ny / l) * (w + 55) - 20], [x2 + (nx / l) * w * 0.8, y2 + (ny / l) * w * 0.8]], "#ff7a6a", 6);
  }
  const left: [number, number][] = [], right: [number, number][] = [];
  for (let i = 0; i < body.length - 1; i++) {
    const [x, y] = body[i], [x2, y2] = body[i + 1], nx = -(y2 - y), ny = x2 - x, l = Math.hypot(nx, ny), w = wid(i / 60);
    left.push([x + (nx / l) * w, y + (ny / l) * w]); right.push([x - (nx / l) * w, y - (ny / l) * w]);
  }
  p.path([...left, ...right.reverse()], true); g.fillStyle = "#2fae7a"; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  // belly plates
  for (let i = 2; i < 58; i += 3) { const [x, y] = body[i]; p.ell(x, y, wid(i / 60) * 0.55, 14, "#f4e6b0", 4); }
  // head at the top
  const [hx, hy] = body[60];
  const jaw = 20 + roar * 40;
  p.poly([[hx - 30, hy - 10], [hx - 90, hy - 140], [hx - 60, hy - 30]], "#ffcf4d", 6); // horns
  p.poly([[hx + 30, hy - 10], [hx + 90, hy - 140], [hx + 60, hy - 30]], "#ffcf4d", 6);
  p.poly([[hx - 120, hy + 20 + jaw], [hx + 120, hy + 20 + jaw], [hx + 60, hy + 70 + jaw], [hx - 60, hy + 70 + jaw]], "#249066", 8); // lower jaw
  p.poly([[hx - 110, hy + 25 + jaw], [hx + 110, hy + 25 + jaw], [hx, hy + 40 + jaw * 0.6]], "#c0353a", 0);
  p.ell(hx, hy, 105, 75, "#2fae7a", 10);
  p.poly([[hx - 140, hy + 30], [hx + 140, hy + 30], [hx + 90, hy - 20], [hx - 90, hy - 20]], "#2fae7a", 8); // snout
  for (let i = -3; i <= 3; i++) p.poly([[hx + i * 34 - 10, hy + 30], [hx + i * 34 + 10, hy + 30], [hx + i * 34, hy + 50]], "#ffffff", 3);
  p.ell(hx - 50, hy - 20, 22, 16, "#ffe36a", 5); p.ell(hx + 50, hy - 20, 22, 16, "#ffe36a", 5);
  p.ell(hx - 50, hy - 20, 6, 12, INK, 0); p.ell(hx + 50, hy - 20, 6, 12, INK, 0);
  // whiskers
  g.strokeStyle = "#f4e6b0"; g.lineWidth = 7; g.lineCap = "round";
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx + s * 120, hy + 20); g.bezierCurveTo(hx + s * 220, hy - 10 + Math.sin(t * 3) * 20, hx + s * 260, hy + 80, hx + s * 330, hy + 40 + Math.sin(t * 3 + 1) * 30); g.stroke(); }
};

/** shadow wolf head + shoulders, front view (design 1000 x 1000, centre x 500, chin ~720); eyes 0..1 */
export const drawWolf = (g: CanvasRenderingContext2D, t: number, eyes: number, alpha = 1, col = "#140a1e") => {
  g.save(); g.globalAlpha = alpha;
  const sm = (i: number) => Math.sin(t * 3 + i) * 10;
  // smoky outer edge
  g.filter = "blur(18px)"; g.fillStyle = "rgba(60,20,80,0.8)";
  g.beginPath(); g.ellipse(500, 640, 470, 360, 0, 0, TAU); g.fill(); g.filter = "none";
  g.fillStyle = col;
  g.beginPath();
  // shoulders -> left ear -> crown -> right ear -> shoulders, with fur tufts
  const pts: [number, number][] = [[20, 1000], [80, 780], [190, 620], [230, 470], [200, 230 + sm(1)], [330, 360], [500, 330], [670, 360], [800, 230 + sm(2)], [770, 470], [810, 620], [920, 780], [980, 1000]];
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
  // cheek tufts + snout
  g.beginPath(); g.moveTo(250, 560); g.lineTo(160, 640); g.lineTo(290, 640); g.lineTo(210, 720); g.lineTo(390, 700); g.lineTo(440, 800); g.lineTo(500, 830);
  g.lineTo(560, 800); g.lineTo(610, 700); g.lineTo(790, 720); g.lineTo(710, 640); g.lineTo(840, 640); g.lineTo(750, 560); g.closePath(); g.fill();
  // inner ears + muzzle shading
  g.fillStyle = mix(col, "#5a2a6a", 0.5);
  g.beginPath(); g.moveTo(230, 300); g.lineTo(320, 400); g.lineTo(250, 440); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(770, 300); g.lineTo(680, 400); g.lineTo(750, 440); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(420, 600); g.lineTo(580, 600); g.lineTo(540, 780); g.lineTo(460, 780); g.closePath(); g.fill();
  // fangs
  g.fillStyle = "#e8e0f0";
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(500 + s * 50, 770); g.lineTo(500 + s * 70, 770); g.lineTo(500 + s * 58, 830); g.closePath(); g.fill(); }
  g.fillStyle = "#0a0410"; g.beginPath(); g.ellipse(500, 640, 34, 24, 0, 0, TAU); g.fill(); // nose
  // eyes
  if (eyes > 0) for (const s of [-1, 1]) {
    const x = 500 + s * 135, y = 500;
    const gr = g.createRadialGradient(x, y, 0, x, y, 120); gr.addColorStop(0, `rgba(255,80,60,${0.8 * eyes})`); gr.addColorStop(1, "rgba(255,40,40,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, 120, 0, TAU); g.fill();
    g.fillStyle = `rgba(255,${200 - 120 * eyes},${160 - 120 * eyes},${eyes})`;
    g.beginPath(); g.moveTo(x - s * 70, y - 10); g.quadraticCurveTo(x, y - 40, x + s * 60, y + 18); g.quadraticCurveTo(x, y + 16, x - s * 70, y - 10); g.fill();
    g.fillStyle = `rgba(30,0,0,${eyes})`; g.beginPath(); g.ellipse(x, y, 7, 18, 0, 0, TAU); g.fill();
  }
  g.restore();
};

/** spiral seal glowing on the belly, centre (x, y), k 0..1 */
export const drawSeal = (g: CanvasRenderingContext2D, x: number, y: number, k: number, col = "#c86bff") => {
  if (k <= 0) return;
  g.save(); g.globalAlpha = k; g.strokeStyle = col; g.lineWidth = 5; g.lineCap = "round";
  g.shadowColor = col; g.shadowBlur = 20;
  g.beginPath(); g.arc(x, y, 34, 0, TAU); g.stroke();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); g.lineTo(x + Math.cos(a + 0.6) * 30, y + Math.sin(a + 0.6) * 30); g.stroke(); }
  g.beginPath(); g.arc(x, y, 6, 0, TAU); g.stroke();
  g.restore();
};

/** training dummy: a post with a straw head (design 300 x 600, base 590) */
export const drawDummy = (g: CanvasRenderingContext2D) => {
  const p = new Pen(g); p.ol = 6;
  p.poly([[135, 590], [165, 590], [165, 200], [135, 200]], "#8a5a3a");
  p.poly([[60, 300], [240, 300], [240, 330], [60, 330]], "#8a5a3a");
  p.ell(150, 160, 70, 80, "#e8c070"); p.ell(150, 330, 70, 110, "#d8a858");
  p.line([[110, 300], [190, 360]], "#c0353a", 8, false); p.line([[190, 300], [110, 360]], "#c0353a", 8, false);
};

/** paper lantern (design 120 x 180, centre) */
export const drawLantern = (g: CanvasRenderingContext2D) => {
  const p = new Pen(g); p.ol = 5;
  p.poly([[40, 10], [80, 10], [80, 26], [40, 26]], INK);
  p.ell(60, 90, 50, 64, "#ff5a3a");
  for (const x of [35, 60, 85]) p.line([[x, 30], [x, 150]], "#c0353a", 3, false);
  p.poly([[40, 150], [80, 150], [80, 166], [40, 166]], INK);
};

/** cherry-blossom-free plain pine tree silhouette (design 300 x 600, base 590) */
export const drawPine = (g: CanvasRenderingContext2D, col = "#1f3a2a") => {
  const p = new Pen(g); p.ol = 6;
  p.poly([[140, 590], [160, 590], [160, 420], [140, 420]], "#3a2a22");
  for (let i = 0; i < 4; i++) { const y = 460 - i * 100, w = 130 - i * 26; p.poly([[150 - w, y], [150 + w, y], [150, y - 160]], col); }
};
