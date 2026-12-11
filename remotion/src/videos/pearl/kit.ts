// Kit for "What If Japan Never Attacked Pearl Harbor?" (Crazy Theory #9). History explainer: maps with moving arrows,
// toy-like ships and planes, generic cartoon people (no real likenesses, no party symbols). Built on the shared engine.
import * as THREE from "three";
import { Card, box, glowDisc, hash, paint, toon } from "../no-pain/kit";
import { FrontOpts, Outfit, Pen, SKINS, bodyFront } from "../no-pain/toon";

export const INK = "#1a1418";
export const RED = "#d8262e", GOLD = "#ffcf4d", SEA = "#2a6ad0";
export const SAILOR: Outfit = { jacket: "#f4f4f0", pants: "#f4f4f0", boots: "#2a2a30", hat: "cap", cap: "#f4f4f0", skin: SKINS[0], tie: "#1a2a5a" };
export const SAILOR2 = (i: number): Outfit => ({ ...SAILOR, skin: SKINS[i % 4] });
export const PRES: Outfit = { jacket: "#2a3048", shirt: "#f2eee4", pants: "#2a3048", boots: "#1a1a1a", hat: "hair", hair: "#b8b8b8", skin: SKINS[0], glasses: "#2a2a30", tie: "#8a1a2a", build: "stout" };
export const DICT: Outfit = { jacket: "#5a5a4e", pants: "#4a4a40", boots: "#1a1a1a", hat: "hair", hair: "#1a1a1a", skin: SKINS[0], moustache: "#1a1a1a", belt: "#3a3020", buttons: "#c8b060" };
export const BRIT: Outfit = { jacket: "#8a7a4e", pants: "#7a6a44", boots: "#3a2a1a", hat: "cap", cap: "#6a5a3a", skin: SKINS[0], belt: "#5a4a2a" };
export const SOVIET: Outfit = { jacket: "#6a7048", pants: "#5a603e", boots: "#2a2a1a", hat: "cap", cap: "#5a603e", skin: SKINS[2], belt: "#4a3a2a" };
export const PROF: Outfit = { jacket: "#6a4a3a", shirt: "#f0ead8", pants: "#4a3a30", boots: "#2a1a12", hat: "hair", hair: "#e8e8e8", skin: SKINS[1], glasses: "#2a2a30", moustache: "#e0e0e0", build: "stout" };
export const TOWNS = (i: number): Outfit => ({ jacket: ["#8a5a3a", "#5a6a8a", "#9a7a4a", "#6a4a5a", "#4a6a5a"][i % 5], shirt: i % 3 ? "#efe8d8" : undefined, pants: "#4a3a2e", boots: "#2a1a12", hat: i % 4 === 1 ? "cap" : "hair", cap: "#4a4a52", hair: ["#2a1e16", "#7a4a2a", "#c8a050", "#1a1a22", "#9a9a9a"][i % 5], skin: SKINS[i % 4], dress: i % 3 === 2 ? ["#b06a5a", "#6a8a5a", "#5a6aa0"][(i >> 1) % 3] : undefined, longHair: i % 3 === 2 });
export const SENATOR = (i: number): Outfit => ({ jacket: ["#2a2a34", "#3a3428", "#2a3444"][i % 3], shirt: "#f2eee4", pants: "#2a2a34", boots: "#1a1a1a", hat: "hair", hair: ["#9a9a9a", "#2a1e16", "#e8e8e8", "#5a3a22"][i % 4], skin: SKINS[i % 4], tie: ["#8a1a2a", "#1a2a5a"][i % 2], build: i % 3 === 0 ? "stout" : "adult" });

export const charCard = (w = 1.05) => new Card(w, { res: 1.3 });
export const fq = (T: number) => Math.round(T * 30);
export const drawChar = (c: Card, T: number, o: Outfit, opts: FrontOpts, key = "") =>
  c.draw(`${fq(T)}|${key}|${JSON.stringify(opts)}`, (g) => bodyFront(new Pen(g), o, { seed: 42, ...opts }));

// ---------------------------------------------------------------- 3D toys
/** grey battleship along x (bow at +x), waterline at y = 0 */
export const battleship = (len = 8, col = "#8a929c") => {
  const g = new THREE.Group(), m = toon(col), d = toon("#6a727c"), deck = toon("#b8a888");
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(len * 0.11, len * 0.09, len, 8, 1), m); hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, 0.55); hull.position.y = 0.15; g.add(hull);
  g.add(box(len * 0.85, 0.08, len * 0.11, deck, 0, len * 0.1, 0));
  g.add(box(len * 0.18, len * 0.12, len * 0.08, d, -len * 0.02, len * 0.1, 0), box(len * 0.08, len * 0.12, len * 0.05, d, -len * 0.04, len * 0.22, 0));
  g.add(box(0.05, len * 0.22, 0.05, d, len * 0.05, len * 0.22, 0));
  for (const x of [0.26, 0.15, -0.22, -0.32]) { const t = box(len * 0.07, len * 0.04, len * 0.07, d, x * len, len * 0.1, 0); g.add(t); g.add(box(len * 0.09, 0.03, 0.03, d, x * len + Math.sign(x) * len * 0.06, len * 0.12, 0)); }
  return g;
};
/** cargo ship with crates on deck */
export const cargoShip = (len = 9) => {
  const g = new THREE.Group();
  const hull = box(len, 1.0, len * 0.16, toon("#3a3a44"), 0, -0.3, 0); g.add(hull, box(len, 0.25, len * 0.165, toon("#a82a2a"), 0, -0.45, 0));
  g.add(box(len * 0.16, 1.2, len * 0.12, toon("#e8e2d4"), -len * 0.34, 0.7, 0), box(0.4, 1.0, 0.4, toon("#2a2a30"), -len * 0.34, 1.9, 0));
  const cm = [toon("#8a6a3a"), toon("#6a7a4a"), toon("#7a5a3a")];
  for (let i = 0; i < 10; i++) g.add(box(0.7 + hash(i, 1) * 0.3, 0.5 + hash(i, 2) * 0.3, 0.7, cm[i % 3], -len * 0.18 + (i % 5) * len * 0.11, 0.7 + Math.floor(i / 5) * 0.55, (hash(i, 3) - 0.5) * 0.4));
  return g;
};
/** small propeller plane (nose at +x) with a red disc roundel */
export const plane = (col = "#4a5a3a") => {
  const g = new THREE.Group(), m = toon(col);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.08, 1.8, 10), m); body.rotation.z = Math.PI / 2; g.add(body);
  g.add(box(0.5, 0.04, 2.2, m, 0.15, -0.04, 0), box(0.3, 0.03, 0.8, m, -0.8, 0.02, 0), box(0.25, 0.35, 0.03, m, -0.8, 0.02, 0));
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), new THREE.MeshBasicMaterial({ color: RED })); r.rotation.x = -Math.PI / 2; r.position.set(0.15, 0.005, s * 0.75); g.add(r); }
  const prop = box(0.02, 0.5, 0.06, toon("#2a2a2a"), 0.92, -0.25, 0); g.add(prop);
  const can = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), toon("#9fd0ff")); can.scale.set(1.6, 0.8, 0.8); can.position.set(0.05, 0.14, 0); g.add(can);
  return g;
};
export const palm = (root: THREE.Object3D, x: number, z: number, s = 1) => {
  const t = new THREE.Group(); const tr = toon("#7a5a3a"), lf = toon("#3a9a4a");
  for (let i = 0; i < 6; i++) { const seg = box(0.28 - i * 0.02, 0.6, 0.28 - i * 0.02, tr, i * 0.06, i * 0.6, 0); t.add(seg); }
  for (let i = 0; i < 7; i++) { const l = box(1.6, 0.05, 0.4, lf, 0, 0, 0); l.geometry.translate(0.8, 0, 0); l.position.set(0.36, 3.6, 0); l.rotation.set(0, (i / 7) * Math.PI * 2, -0.35); t.add(l); }
  t.position.set(x, 0, z); t.scale.setScalar(s); root.add(t); return t;
};
export const seaMesh = (col = SEA, size = 600) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), toon(col)); m.rotation.x = -Math.PI / 2; m.position.y = -0.02; return m; };
export const ground = (root: THREE.Object3D, col: string, size = 300, z = -40, map?: THREE.Texture) => { const g = new THREE.Mesh(new THREE.PlaneGeometry(size, size), toon(col, map)); g.rotation.x = -Math.PI / 2; g.position.z = z; root.add(g); return g; };

// ---------------------------------------------------------------- 2D art (fx card design space 600 x 600 unless noted)
/** paper wall calendar: month, big day number, year; x = crossed out */
export const calendar = (g: CanvasRenderingContext2D, day: string, sub: string, k = 1, mark: "" | "x" | "circle" = "") => {
  g.save(); g.globalAlpha = k; g.lineJoin = "round";
  g.fillStyle = "#fbf8ef"; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(110, 70, 380, 460, 22); g.fill(); g.stroke();
  g.fillStyle = RED; g.beginPath(); g.roundRect(110, 70, 380, 120, [22, 22, 0, 0]); g.fill(); g.stroke();
  g.fillStyle = "#3a3a3a"; for (const x of [190, 410]) { g.beginPath(); g.roundRect(x - 10, 40, 20, 60, 8); g.fill(); }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffffff"; g.font = "900 64px 'Inter Display', Inter, Arial Black, sans-serif"; g.fillText("DECEMBER", 300, 132);
  g.fillStyle = INK; g.font = "900 210px 'Inter Display', Inter, Arial Black, sans-serif"; g.fillText(day, 300, 330);
  g.font = "800 54px 'Inter Display', Inter, Arial, sans-serif"; g.fillText(sub, 300, 470);
  if (mark === "circle") { g.strokeStyle = RED; g.lineWidth = 12; g.beginPath(); g.ellipse(300, 330, 150, 120, -0.1, 0, Math.PI * 2); g.stroke(); }
  if (mark === "x") { g.strokeStyle = RED; g.lineWidth = 18; g.lineCap = "round"; g.beginPath(); g.moveTo(170, 220); g.lineTo(430, 440); g.moveTo(430, 220); g.lineTo(170, 440); g.stroke(); }
  g.restore();
};
/** fuel gauge, v = 1 full .. 0 empty; warn blinks */
export const gauge = (g: CanvasRenderingContext2D, v: number, warn: number) => {
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  g.fillStyle = "#2a2a30"; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.arc(300, 330, 240, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#f4efe0"; g.beginPath(); g.arc(300, 330, 205, 0, Math.PI * 2); g.fill();
  const A0 = Math.PI * 0.8, A1 = Math.PI * 2.2;
  g.strokeStyle = RED; g.lineWidth = 26; g.beginPath(); g.arc(300, 330, 168, A0, A0 + (A1 - A0) * 0.18); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 6;
  for (let i = 0; i <= 8; i++) { const a = A0 + ((A1 - A0) * i) / 8; g.beginPath(); g.moveTo(300 + Math.cos(a) * 150, 330 + Math.sin(a) * 150); g.lineTo(300 + Math.cos(a) * 185, 330 + Math.sin(a) * 185); g.stroke(); }
  g.fillStyle = INK; g.font = "900 64px 'Inter Display', Inter, Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("E", 300 + Math.cos(A0) * 110, 330 + Math.sin(A0) * 110); g.fillText("F", 300 + Math.cos(A1) * 110, 330 + Math.sin(A1) * 110);
  g.font = "900 54px 'Inter Display', Inter, Arial Black, sans-serif"; g.fillText("OIL", 300, 440);
  const a = A0 + (A1 - A0) * v;
  g.strokeStyle = RED; g.lineWidth = 12; g.beginPath(); g.moveTo(300, 330); g.lineTo(300 + Math.cos(a) * 170, 330 + Math.sin(a) * 170); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(300, 330, 26, 0, Math.PI * 2); g.fill();
  if (warn > 0) { g.globalAlpha = warn; g.fillStyle = RED; g.shadowColor = RED; g.shadowBlur = 40; g.beginPath(); g.arc(300, 230, 30, 0, Math.PI * 2); g.fill(); }
  g.restore();
};
/** a hand-made protest sign */
export const sign = (g: CanvasRenderingContext2D, txt: string, x: number, y: number, rot: number, col = "#fbf8ef") => {
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = "#7a5a3a"; g.fillRect(-8, 0, 16, 170);
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(-120, -110, 240, 120, 10); g.fill(); g.stroke();
  g.fillStyle = RED; g.font = "900 46px 'Inter Display', Inter, Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  const w = txt.split("|"); w.forEach((t, i) => g.fillText(t, 0, -50 + (i - (w.length - 1) / 2) * 46));
  g.restore();
};

// ---------------------------------------------------------------- maps (drawn into a big card each frame)
export type MapLayer = (g: CanvasRenderingContext2D) => void;
const blob = (g: CanvasRenderingContext2D, pts: [number, number][], col: string, lw = 6) => {
  g.fillStyle = col; g.strokeStyle = "#3a5a2a"; g.lineWidth = lw; g.lineJoin = "round"; g.beginPath();
  const n = pts.length;
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (i === 0) g.moveTo(mx, my); else g.quadraticCurveTo(p[0], p[1], mx, my); }
  const p = pts[0], q = pts[1 % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  g.closePath(); g.fill(); g.stroke();
};
const label = (g: CanvasRenderingContext2D, t: string, x: number, y: number, size = 38, col = "#ffffff") => {
  g.save(); g.font = `900 ${size}px 'Inter Display', Inter, Arial Black, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = size * 0.22; g.strokeStyle = INK; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); g.restore();
};
/** the Pacific, 1800 x 1100 design units. hl = highlighted places */
export const PAC = { JAPAN: [490, 210], DEI: [240, 610], PHIL: [355, 450], HAWAII: [1200, 360], USA: [1660, 200], CHINA: [200, 230], AUS: [460, 860] } as const;
export const pacific = (g: CanvasRenderingContext2D, hl: Partial<Record<keyof typeof PAC, string>> = {}) => {
  const sea = g.createLinearGradient(0, 0, 0, 1100); sea.addColorStop(0, "#3a8ae0"); sea.addColorStop(1, "#1a5ab8"); g.fillStyle = sea; g.fillRect(0, 0, 1800, 1100);
  g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 3; for (let x = 0; x < 1800; x += 150) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1100); g.stroke(); } for (let y = 0; y < 1100; y += 150) { g.beginPath(); g.moveTo(0, y); g.lineTo(1800, y); g.stroke(); }
  const L = "#8ac46a", c = (k: keyof typeof PAC) => hl[k] ?? L;
  blob(g, [[0, 0], [420, 0], [470, 90], [420, 170], [440, 260], [380, 330], [300, 370], [240, 440], [150, 470], [60, 420], [0, 380]], c("CHINA"));
  blob(g, [[395, 150], [430, 140], [445, 220], [415, 250]], c("CHINA"), 4);
  blob(g, [[520, 110], [565, 120], [560, 180], [530, 230], [480, 270], [450, 300], [430, 280], [470, 240], [510, 190]], c("JAPAN"), 5);
  blob(g, [[330, 380], [380, 400], [390, 470], [370, 530], [340, 500], [320, 440]], c("PHIL"), 5);
  blob(g, [[50, 520], [110, 560], [170, 640], [150, 660], [90, 610], [40, 550]], c("DEI"), 5);
  blob(g, [[200, 500], [300, 500], [320, 560], [290, 620], [220, 620], [190, 560]], c("DEI"), 5);
  blob(g, [[160, 650], [270, 655], [270, 675], [160, 672]], c("DEI"), 4);
  blob(g, [[350, 560], [400, 545], [390, 610], [360, 620]], c("DEI"), 4);
  blob(g, [[440, 580], [560, 590], [650, 640], [620, 690], [520, 670], [440, 630]], c("DEI"), 5);
  blob(g, [[260, 720], [420, 690], [560, 700], [660, 760], [680, 900], [600, 1000], [460, 990], [330, 960], [250, 860]], c("AUS"));
  for (const [x, y, r] of [[1180, 345, 10], [1200, 352, 12], [1222, 365, 16], [1165, 338, 7]] as const) { g.fillStyle = c("HAWAII"); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#3a5a2a"; g.lineWidth = 4; g.stroke(); }
  blob(g, [[1600, 0], [1800, 0], [1800, 520], [1700, 470], [1650, 380], [1590, 260], [1570, 120]], c("USA"));
  label(g, "CHINA", 200, 200, 44); label(g, "JAPAN", 600, 230, 40); label(g, "PHILIPPINES", 380, 400, 30); label(g, "DUTCH EAST INDIES", 300, 720, 34, "#ffe07a");
  label(g, "AUSTRALIA", 460, 860, 40); label(g, "HAWAII", 1200, 300, 36); label(g, "USA", 1690, 260, 50);
};
/** Europe, 1800 x 1100 design units */
export const EUR = { UK: [300, 470], GER: [700, 560], USSR: [1300, 380] } as const;
export const europe = (g: CanvasRenderingContext2D, hl: Partial<Record<keyof typeof EUR | "EU", string>> = {}) => {
  g.fillStyle = "#2a74d0"; g.fillRect(0, 0, 1800, 1100);
  const c = (k: keyof typeof EUR | "EU", d: string) => hl[k] ?? d;
  blob(g, [[380, 1100], [400, 860], [520, 760], [600, 640], [700, 480], [860, 430], [980, 320], [1000, 200], [1100, 120], [1800, 60], [1800, 1100]], c("EU", "#b8c890"));
  blob(g, [[960, 900], [1000, 640], [1060, 480], [1100, 260], [1250, 100], [1800, 40], [1800, 900], [1400, 820], [1200, 980]], c("USSR", "#c86a5a"));
  blob(g, [[560, 640], [640, 520], [820, 470], [900, 560], [880, 720], [760, 780], [620, 760]], c("GER", "#9a9a8a"));
  blob(g, [[240, 380], [320, 330], [360, 420], [350, 560], [250, 600], [210, 520], [260, 460]], c("UK", "#6ab0e8"));
  blob(g, [[150, 450], [210, 440], [220, 520], [160, 530]], c("UK", "#6ab0e8"), 4);
  label(g, "BRITAIN", 300, 640, 44); label(g, "SOVIET UNION", 1380, 420, 54); label(g, "GERMANY", 730, 640, 34);
};
/** an animated arrow from a to b (progress k), bulging sideways by bend */
export const arrow = (g: CanvasRenderingContext2D, a: readonly number[], b: readonly number[], k: number, col = RED, bend = 0.25, w = 22) => {
  if (k <= 0) return;
  const mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  const P = (t: number): [number, number] => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * mx + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * my + t * t * b[1]];
  const kk = Math.min(1, k), N = 40;
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  for (const [ww, cc] of [[w + 10, INK], [w, col]] as const) { g.strokeStyle = cc; g.lineWidth = ww; g.setLineDash([]); g.beginPath(); for (let i = 0; i <= N; i++) { const p = P((i / N) * kk * 0.94); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); } g.stroke(); }
  const e = P(kk), d = P(Math.max(0, kk - 0.04)), ang = Math.atan2(e[1] - d[1], e[0] - d[0]);
  g.translate(e[0], e[1]); g.rotate(ang); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.moveTo(w * 1.6, 0); g.lineTo(-w * 1.1, -w * 1.5); g.lineTo(-w * 1.1, w * 1.5); g.closePath(); g.fill(); g.stroke();
  g.restore();
};
export const bigX = (g: CanvasRenderingContext2D, x: number, y: number, r: number, k: number) => {
  if (k <= 0) return; const kk = Math.min(1, k);
  g.save(); g.strokeStyle = RED; g.lineCap = "round"; g.lineWidth = r * 0.28; g.shadowColor = "rgba(0,0,0,0.4)"; g.shadowBlur = 10;
  g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x - r + 2 * r * Math.min(1, kk * 2), y - r + 2 * r * Math.min(1, kk * 2));
  if (kk > 0.5) { const t = (kk - 0.5) * 2; g.moveTo(x + r, y - r); g.lineTo(x + r - 2 * r * t, y - r + 2 * r * t); }
  g.stroke(); g.restore();
};
export const pulseRing = (g: CanvasRenderingContext2D, x: number, y: number, T: number, col = GOLD, r = 60) => {
  for (let i = 0; i < 2; i++) { const ph = ((T * 0.9 + i * 0.5) % 1); g.save(); g.globalAlpha = 1 - ph; g.strokeStyle = col; g.lineWidth = 10; g.beginPath(); g.arc(x, y, r * (0.6 + ph * 1.2), 0, Math.PI * 2); g.stroke(); g.restore(); }
};
export const mapCard = (w: number) => new Card(w, { dw: 1800, dh: 1100, ax: 900, ay: 550, res: 0.75 });
export { box, toon, glowDisc, hash, paint };
