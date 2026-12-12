// Original giant-lizard monster ("kaiju") for a test: drawn on a Canvas2D card. Not any existing character's design:
// slate-teal hide, horned brow, amber eyes, a ridge of cyan crystal shards that light up before the beam.
import * as THREE from "three";
import { Card, hash, paint, toon } from "../no-pain/kit";

export const INK = "#141016";
const HIDE = "#2f4f52", SHADE = "#1d3335", BELLY = "#7a8f74", BELLY2 = "#5f7460", CLAW = "#e8e0cc";
export type KPose = { walk: number; roar: number; charge: number; glowN?: number };

// 1000 x 1000 design space, feet on y = 975, monster faces LEFT
export const kaijuCard = (w: number) => new Card(w, { dw: 1000, dh: 1000, ax: 500, ay: 975, res: 1.1 });

const poly = (g: CanvasRenderingContext2D, pts: number[][], fill: string, lw = 9) => {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath();
  g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
};

const shard = (g: CanvasRenderingContext2D, x: number, y: number, h: number, ang: number, glow: number) => {
  g.save(); g.translate(x, y); g.rotate(ang);
  const c = glow > 0 ? `rgb(${Math.round(90 + 165 * glow)},${Math.round(200 + 55 * glow)},255)` : "#5fb8c8";
  if (glow > 0) { g.shadowColor = "#7ff4ff"; g.shadowBlur = 40 * glow; }
  poly(g, [[-h * 0.28, 0], [-h * 0.1, -h * 0.75], [0, -h], [h * 0.14, -h * 0.6], [h * 0.3, 0]], c, 7);
  g.shadowBlur = 0;
  g.strokeStyle = glow > 0 ? "#ffffff" : "#9ae4ee"; g.lineWidth = 4; g.beginPath(); g.moveTo(-h * 0.02, -h * 0.1); g.lineTo(-h * 0.04, -h * 0.8); g.stroke();
  g.restore();
};

export const kaiju = (g: CanvasRenderingContext2D, p: KPose) => {
  const lift = Math.max(0, Math.sin(p.walk * Math.PI * 2)), lift2 = Math.max(0, -Math.sin(p.walk * Math.PI * 2));
  const sway = Math.sin(p.walk * Math.PI * 2) * 10;
  // tail: a thick curl behind and around to the front
  g.save();
  g.beginPath(); g.moveTo(600, 600); g.bezierCurveTo(820, 640, 980, 820, 880, 940); g.bezierCurveTo(820, 990, 600, 985, 420, 968);
  g.bezierCurveTo(600, 950, 760, 930, 790, 870); g.bezierCurveTo(820, 790, 700, 730, 560, 720); g.closePath();
  g.fillStyle = HIDE; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  for (let i = 0; i < 7; i++) { const t = i / 7; shard(g, 700 + Math.sin(t * 3) * 210 - t * 60, 650 + t * 290, 46 - i * 5, 0.6 + t * 1.6, 0); }
  // back leg
  g.translate(sway * 0.3, 0);
  poly(g, [[540, 640], [660, 650], [650, 860 - lift2 * 30], [690, 960 - lift2 * 40], [520, 965 - lift2 * 40], [540, 860 - lift2 * 30]], SHADE);
  // body: hunched pear
  g.beginPath(); g.moveTo(330, 300); g.bezierCurveTo(470, 210, 620, 300, 660, 470); g.bezierCurveTo(690, 600, 660, 720, 560, 740);
  g.bezierCurveTo(440, 760, 330, 720, 300, 600); g.bezierCurveTo(280, 480, 290, 360, 330, 300); g.closePath();
  g.fillStyle = HIDE; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  // scale texture
  g.save(); g.clip(); g.strokeStyle = "rgba(10,20,22,0.35)"; g.lineWidth = 3;
  for (let i = 0; i < 90; i++) { const x = 300 + hash(i, 1) * 380, y = 250 + hash(i, 2) * 500; g.beginPath(); g.arc(x, y, 9 + hash(i, 3) * 8, Math.PI * 0.1, Math.PI * 0.9); g.stroke(); }
  g.restore();
  // belly plates
  g.beginPath(); g.moveTo(340, 340); g.bezierCurveTo(300, 470, 320, 640, 430, 720); g.bezierCurveTo(470, 600, 450, 430, 400, 330); g.closePath();
  g.fillStyle = BELLY; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = BELLY2; g.lineWidth = 5; for (let i = 0; i < 9; i++) { const y = 380 + i * 38; g.beginPath(); g.moveTo(318 + i * 3, y); g.lineTo(440 - Math.abs(i - 4) * 6, y + 6); g.stroke(); }
  // crystal ridge along the back (lights up one by one when charging)
  const N = 9;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1); const x = 470 + t * 210, y = 260 + t * 360 + Math.sin(t * 3) * -30;
    const on = p.charge > 0 ? Math.min(1, Math.max(0, p.charge * (N + 2) - (N - 1 - i))) : 0;
    shard(g, x, y, 120 - Math.abs(t - 0.35) * 70, 0.35 + t * 0.6, on);
  }
  // front leg
  poly(g, [[360, 640], [500, 650], [500, 850 - lift * 30], [530, 965 - lift * 40], [330, 965 - lift * 40], [360, 850 - lift * 30]], HIDE);
  for (let k = 0; k < 3; k++) poly(g, [[340 + k * 55, 962 - lift * 40], [322 + k * 55, 985 - lift * 40], [358 + k * 55, 962 - lift * 40]], CLAW, 5);
  // small arms reaching forward
  poly(g, [[350, 410], [260, 470], [210, 500], [225, 520], [280, 500], [370, 460]], HIDE, 8);
  for (let k = 0; k < 3; k++) poly(g, [[210 + k * 8, 500 + k * 8], [180 + k * 6, 512 + k * 12], [222 + k * 8, 514 + k * 8]], CLAW, 4);
  // head: blocky, low brow with horns, jaw opens for the roar
  const jaw = p.roar * 60;
  g.save(); g.translate(340, 250); g.rotate(-p.roar * 0.18);
  poly(g, [[-40, 40], [-200, 60 + jaw * 0.2], [-210, 100 + jaw], [-70, 120 + jaw * 0.6], [30, 90]], SHADE, 9);  // lower jaw
  if (p.roar > 0.1) { g.fillStyle = "#5a1a22"; g.beginPath(); g.moveTo(-190, 62); g.lineTo(-60, 60); g.lineTo(-70, 60 + jaw * 0.8); g.lineTo(-190, 60 + jaw * 0.9); g.closePath(); g.fill(); }
  poly(g, [[60, -40], [-60, -70], [-180, -30], [-230, 20], [-220, 62], [-40, 62], [40, 60]], HIDE, 10);  // skull + snout
  // teeth
  g.fillStyle = CLAW; g.strokeStyle = INK; g.lineWidth = 3;
  for (let k = 0; k < 7; k++) { const x = -210 + k * 24; g.beginPath(); g.moveTo(x, 60); g.lineTo(x + 8, 78); g.lineTo(x + 16, 60); g.closePath(); g.fill(); g.stroke(); }
  if (p.roar > 0.2) for (let k = 0; k < 6; k++) { const x = -198 + k * 24, y = 60 + jaw * 0.85; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y - 16); g.lineTo(x + 16, y); g.closePath(); g.fill(); g.stroke(); }
  // horns
  poly(g, [[-30, -60], [10, -140], [20, -55]], "#c8bca0", 7); poly(g, [[-90, -58], [-80, -120], [-50, -62]], "#c8bca0", 6);
  // brow + eye
  poly(g, [[-150, -26], [-60, -46], [-50, -24], [-140, -8]], SHADE, 6);
  g.save(); g.shadowColor = "#ffb030"; g.shadowBlur = 30; g.fillStyle = "#ffb52e"; g.beginPath(); g.ellipse(-100, -12, 22, 11, -0.15, 0, Math.PI * 2); g.fill(); g.restore();
  g.fillStyle = INK; g.beginPath(); g.ellipse(-100, -12, 4, 10, 0, 0, Math.PI * 2); g.fill();
  g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.ellipse(-100, -12, 22, 11, -0.15, 0, Math.PI * 2); g.stroke();
  // nostril + scars
  g.fillStyle = INK; g.beginPath(); g.ellipse(-205, 16, 7, 4, 0, 0, Math.PI * 2); g.fill();
  g.restore(); g.restore();
};

// the beam: an additive card, mouth at the right end (x = 1000, y = 100), fired to the left
export const beamCard = (w: number) => new Card(w, { dw: 1000, dh: 200, ax: 1000, ay: 100, res: 0.8, soft: true, additive: true });
export const beam = (g: CanvasRenderingContext2D, k: number, T: number) => {
  if (k <= 0) return;
  const x0 = 1000 - 1000 * k;
  for (const [h, a, c] of [[90, 0.25, "60,200,255"], [50, 0.5, "120,230,255"], [22, 0.9, "220,250,255"], [8, 1, "255,255,255"]] as const) {
    const gr = g.createLinearGradient(0, 100 - h, 0, 100 + h); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(0.5, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.fillRect(x0, 100 - h + Math.sin(T * 40) * 3, 1000 - x0, h * 2);
  }
  for (let i = 0; i < 14; i++) { const x = x0 + ((hash(i, 1) + T * 3) % 1) * (1000 - x0); g.fillStyle = "rgba(200,250,255,0.8)"; g.beginPath(); g.arc(x, 100 + (hash(i, 2) - 0.5) * 80, 4 + hash(i, 3) * 6, 0, Math.PI * 2); g.fill(); }
};

// glowing blast cloud
export const blast = (g: CanvasRenderingContext2D, k: number, T: number) => {
  if (k <= 0) return;
  const r = 80 + 200 * Math.min(1, k);
  const gr = g.createRadialGradient(300, 300, 0, 300, 300, r); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(140,230,255,0.9)"); gr.addColorStop(1, "rgba(40,120,255,0)");
  g.fillStyle = gr; g.beginPath(); g.arc(300, 300, r, 0, Math.PI * 2); g.fill();
};

const winTex = (base: string, lit: string) => paint(128, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let y = 10; y < h; y += 24) for (let x = 10; x < w; x += 22) { g.fillStyle = hash(x, y) > 0.7 ? lit : "#2a3a52"; g.fillRect(x, y, 12, 14); }
}, 1, 1);
const BLD = [["#c8ccd4", "#ffe6a0"], ["#8a9ab0", "#fff0c0"], ["#d8c0a8", "#ffd890"], ["#a8b8c8", "#e8f4ff"], ["#b09080", "#ffe0a0"]];
export const tower = (root: THREE.Object3D, x: number, z: number, w: number, d: number, h: number, i: number) => {
  const [b, l] = BLD[i % BLD.length];
  const t = winTex(b, l); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(h / 8)));
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon("#ffffff", t)); m.position.set(x, h / 2, z); root.add(m);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.4, 1.5, d * 0.4), toon("#6a6a72")); roof.position.set(x + w * 0.15, h + 0.75, z); root.add(roof);
  return m;
};
