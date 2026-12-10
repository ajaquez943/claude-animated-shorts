// Kit for "What If You Were in More Than a Married Couple, But Not Lovers?" (Crazy Theory #7).
// Original designs only: a school with a "marriage practice" program, a small shared apartment, a rainy street.
import * as THREE from "three";
import { Card, box, glowDisc, hash, paint, toon } from "../no-pain/kit";
import { YOU } from "../no-pain/mascot";
import { FrontOpts, Outfit, Pen, SKINS, bodyFront } from "../no-pain/toon";

export const INK = "#241726";
export const PINK = "#ff7aa8", WARM = "#ffd08a";
const NAVY = "#2c3552", WHITE = "#f4f1ea";
const SHIRT = "#cfe6ff", LOAFER = "#6a3a22";
export const ME: Outfit = { ...YOU, jacket: NAVY, shirt: WHITE, pants: "#3a3f52", tie: "#c0304a" };
const GIRL = (hair: string, knit: string, bow: string, skirt: string, socks: string, skin: string): Outfit =>
  ({ jacket: SHIRT, knit, bow, skirt, pants: skirt, legs: skin, socks, boots: LOAFER, hat: "hair", hair, skin, longHair: true });
export const AKARI: Outfit = { ...GIRL("#ff8ad8", "#fbf8f2", "#2c3a8a", "#2c3a7a", "#3a2a2a", SKINS[1]), buns: true };
/** at home: white sweater, navy ribbon, navy skirt, warm socks */
export const AKARI_HOME: Outfit = { ...AKARI, jacket: "#fbf8f2", knit: undefined, socks: "#8a5a3a", boots: "#8a5a3a" };
/** sick night: pink pajamas */
export const AKARI_PJ: Outfit = { jacket: "#ffc0d4", pants: "#ffc0d4", boots: "#ffc0d4", hat: "hair", hair: "#ff8ad8", skin: SKINS[1], longHair: true, buns: false };
export const SHIORI: Outfit = GIRL("#8a5230", "#f2dd96", "#5a5ad0", "#4a4ab0", "#f6f6f6", SKINS[0]);
export const MINAMI: Outfit = { jacket: NAVY, shirt: WHITE, pants: "#3a3f52", boots: "#2a1a22", hat: "hair", hair: "#e8d48a", skin: SKINS[2], tie: "#2c3a8a" };
export const STUDENT = (i: number): Outfit => i % 2
  ? { jacket: NAVY, shirt: WHITE, pants: "#3a3f52", boots: "#2a1a22", hat: "hair", hair: ["#1a1a22", "#5a3a22", "#8a5a2a"][i % 3], skin: SKINS[i % 4], tie: ["#c0304a", "#2c3a8a"][i % 2 === 1 ? (i >> 1) % 2 : 0] }
  : GIRL(["#1a1a22", "#c08a4a", "#5a3a22", "#2a2a3a"][(i >> 1) % 4], ["#f2dd96", "#fbf8f2", "#cfe0f0"][(i >> 1) % 3], "#c0304a", "#3a3a7a", "#f6f6f6", SKINS[i % 4]);

export const charCard = (w = 1.05) => new Card(w, { res: 1.3 });
export const fq = (T: number) => Math.round(T * 30);
export const drawChar = (c: Card, T: number, o: Outfit, opts: FrontOpts, blush = 0, key = "") =>
  c.draw(`${fq(T)}|${key}|${JSON.stringify(opts)}|${blush.toFixed(2)}`, (g) => bodyFront(new Pen(g), { ...o, blush }, { seed: 42, ...opts }));

// ---------------------------------------------------------------- romcom fx (canvas, design space 600 x 600)
export const sparkle = (g: CanvasRenderingContext2D, x: number, y: number, r: number, col = "#ffffff") => {
  g.save(); g.translate(x, y); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = r * 0.8;
  g.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.22 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath(); g.fill(); g.restore();
};
export const heart = (g: CanvasRenderingContext2D, x: number, y: number, s: number, col = PINK, ink = true) => {
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-60, -10, -40, -60, 0, -30); g.bezierCurveTo(40, -60, 60, -10, 0, 30); g.closePath();
  g.fillStyle = col; g.fill(); if (ink) { g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
  g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.ellipse(-18, -22, 8, 5, -0.6, 0, Math.PI * 2); g.fill();
  g.restore();
};
/** floating sparkles around a point, k = strength */
export const sparkles = (g: CanvasRenderingContext2D, T: number, k: number, n = 10, cx = 300, cy = 260, rx = 230, ry = 200) => {
  for (let i = 0; i < n; i++) {
    const ph = ((T * (0.6 + hash(i, 1) * 0.6) + hash(i, 2)) % 1 + 1) % 1, tw = Math.sin(ph * Math.PI);
    sparkle(g, cx + (hash(i, 3) - 0.5) * 2 * rx, cy + (hash(i, 4) - 0.5) * 2 * ry - ph * 40, (10 + 18 * hash(i, 5)) * tw * k, i % 3 ? "#ffffff" : "#ffe0f0");
  }
};
export const sweat = (g: CanvasRenderingContext2D, x: number, y: number, k: number) => {
  if (k <= 0) return;
  g.save(); g.translate(x, y + (1 - k) * -20); g.globalAlpha = Math.min(1, k * 2);
  g.beginPath(); g.moveTo(0, -36); g.bezierCurveTo(18, -6, 22, 18, 0, 22); g.bezierCurveTo(-22, 18, -18, -6, 0, -36);
  g.fillStyle = "#9fd8ff"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore();
};
/** two hands holding: her hand comes in from the right and wraps its fingers over yours (k = 0 apart .. 1 holding) */
export const hands = (g: CanvasRenderingContext2D, skinA: string, skinB: string, k: number) => {
  g.save(); g.translate(300, 300); g.lineJoin = "round"; g.lineCap = "round";
  const off = (1 - k) * 90;
  const sleeve = (x: number, col: string, dir: number) => { g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(dir < 0 ? x - 200 : x, -48, 200, 96, 30); g.fill(); g.stroke(); };
  sleeve(-150 - off, "#2c3552", -1); sleeve(150 + off, "#2c3552", 1);
  // your hand (left): palm + fingers pointing right
  g.fillStyle = skinA; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath(); g.ellipse(-95 - off, 0, 70, 52, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-50 - off, -40 + i * 22, 80, 24, 12); g.fill(); g.stroke(); }
  g.beginPath(); g.roundRect(-90 - off, -66, 60, 26, 13); g.fill(); g.stroke(); // thumb
  // her hand (right): palm + fingers wrapping over yours
  g.fillStyle = skinB;
  g.beginPath(); g.ellipse(95 + off, 6, 68, 50, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) { const w = 60 + 50 * k; g.beginPath(); g.roundRect(40 + off - w, -34 + i * 22, w + 20, 24, 12); g.fill(); g.stroke(); }
  g.beginPath(); g.roundRect(30 + off, 48, 64, 26, 13); g.fill(); g.stroke(); // thumb under
  g.restore();
};

// ---------------------------------------------------------------- building bits
const plaster = () => paint(256, 256, (g, w, h) => { g.fillStyle = "#fff6ea"; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${200 + hash(i, 1) * 40},${180 + hash(i, 2) * 40},170,0.12)`; g.fillRect(hash(i, 3) * w, hash(i, 4) * h, 6 + hash(i, 5) * 20, 2 + hash(i, 6) * 6); } });
export const floorWood = (rep = 4) => paint(512, 512, (g, w, h) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = ["#c98d5a", "#bf8350", "#d39765", "#c48a55"][i % 4]; g.fillRect(0, (i * h) / 8, w, h / 8); g.fillStyle = "rgba(60,30,20,0.35)"; g.fillRect(0, (i * h) / 8, w, 3); g.fillRect((i * 197) % w, (i * h) / 8, 3, h / 8); }
}, rep, rep);
export const wallMat = (tint = "#ffffff") => toon(tint, plaster());
/** window: frame + glowing panel (day sky, dusk or night) */
export const win = (root: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, sky: string, ry = 0) => {
  const g = new THREE.Group();
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(sky).multiplyScalar(1.4) }));
  const fm = toon("#f4efe4");
  g.add(pane, box(w + 0.2, 0.1, 0.12, fm, 0, -h / 2 - 0.05, 0.03), box(w + 0.2, 0.1, 0.12, fm, 0, h / 2 - 0.05, 0.03), box(0.1, h, 0.12, fm, -w / 2 - 0.05, -h / 2, 0.03), box(0.1, h, 0.12, fm, w / 2 + 0.05, -h / 2, 0.03), box(0.06, h, 0.1, fm, 0, -h / 2, 0.03));
  g.position.set(x, y, z); g.rotation.y = ry; root.add(g); return g;
};
export const fridge = (root: THREE.Object3D, x: number, z: number) => {
  const g = new THREE.Group(), body = toon("#e8f0f4"), trim = toon("#9aa8b4");
  g.add(box(0.8, 1.9, 0.7, body, 0, 0, 0), box(0.82, 0.03, 0.72, trim, 0, 1.25, 0), box(0.04, 0.4, 0.05, trim, 0.3, 1.4, 0.37), box(0.04, 0.5, 0.05, trim, 0.3, 0.6, 0.37));
  for (let i = 0; i < 4; i++) { const m = glowDisc(0.06, ["#ff6a6a", "#6ac0ff", "#ffd04a", "#7ae08a"][i]); m.position.set(-0.25 + i * 0.13, 1.75 - (i % 2) * 0.08, 0.36); g.add(m); }
  g.position.set(x, 0, z); root.add(g); return g;
};
export const umbrella = (col = "#ff8ab0") => {
  const g = new THREE.Group();
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.42, 8, 1, true), toon(col, undefined, { side: THREE.DoubleSide }));
  canopy.position.y = 2.05; g.add(canopy);
  g.add(box(0.03, 1.2, 0.03, toon("#3a2a2a"), 0, 0.9, 0));
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), toon("#3a2a2a")); tip.position.y = 2.3; g.add(tip);
  return g;
};
export { box, toon, glowDisc, hash, paint };
