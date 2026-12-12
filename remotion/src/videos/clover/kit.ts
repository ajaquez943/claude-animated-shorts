// Kit for "What If You Were in Black Clover?" (Crazy Theory #10). Original designs only: a magic kingdom of timber towns,
// spiky-haired kid with a huge black slab sword, clover grimoires, a little one-horned imp. Built on the titan kit.
import * as THREE from "three";
import { Card, hash } from "../no-pain/kit";
import { Outfit, Pen } from "../no-pain/toon";
import { SKINS } from "../no-pain/toon";
export { box, toon, glowDisc, hash, paint, ground, cobbles, grassTex, tree, house, town, charCard, bigCard, drawChar, fq, puffs, speedLines, bolt, TOWNS, INK } from "../titan/kit";

export const GOLD = "#ffcf4d", RED = "#d8262e", VIOLET = "#9a5aff", GREEN = "#4dff9a";
const BOOT = "#3a2416";
export const YOU: Outfit = { jacket: "#2a2a30", shirt: "#2a2a30", pants: "#5a5a68", boots: BOOT, hat: "spiky", hair: "#e6e2d4", skin: SKINS[0], belt: "#8a6a3a", build: "kid" };
export const YOU_ROBE: Outfit = { ...YOU, cape: "#17171c" };
export const YOU_DEVIL: Outfit = { ...YOU_ROBE, hair: "#2a2430", eyeGlow: "#ff4a5a", glow: 0.8 };
export const RIVAL: Outfit = { jacket: "#e8e2d4", shirt: "#e8e2d4", pants: "#3a3a4a", boots: BOOT, hat: "hair", hair: "#1a1a26", skin: SKINS[0], build: "kid" };
export const RIVAL_GOLD: Outfit = { ...RIVAL, cape: "#d8b040" };
export const CAPTAIN: Outfit = { jacket: "#1e1e22", shirt: "#e8e0cc", pants: "#2a2a2e", boots: "#141414", hat: "hair", hair: "#141418", beard: "#3a3436", skin: SKINS[2], build: "stout", cape: "#17171c" };
export const THIEF: Outfit = { jacket: "#4a3a5a", pants: "#3a2e44", boots: "#1e1a22", hat: "hair", hair: "#7a5a9a", skin: SKINS[1], cape: "#2e2238" };
export const PRIEST: Outfit = { jacket: "#3a3a4a", shirt: "#f0ece0", pants: "#2e2e3a", boots: "#1e1a1a", hat: "hair", hair: "#9a9a9a", glasses: "#2a2a30", skin: SKINS[0], build: "stout" };
export const ELF = (i: number): Outfit => ({ jacket: ["#5a6a8a", "#8a5a6a", "#5a7a5a"][i % 3], pants: "#3a3a44", boots: "#1e1a1a", hat: "hair", hair: ["#e8e8f0", "#c8d8f0", "#f0e0c0"][i % 3], skin: "#e8eef4", longHair: i % 2 === 0, eyeGlow: "#7affd8", glow: 0.9 });
export const HOST = (i: number): Outfit => ({ jacket: ["#2a1a2e", "#1a1a2a", "#2e1a1a"][i % 3], pants: "#141018", boots: "#0e0a0e", hat: "hair", hair: ["#5a2a6a", "#2a2a4a", "#6a2a2a"][i % 3], skin: "#8a7a9a", longHair: i === 1, eyeGlow: RED, glow: 1, cape: "#1a1020" });
export const NOBLE = (i: number): Outfit => ({ jacket: ["#3a5a9a", "#8a3a3a", "#3a7a5a", "#7a5aa0", "#a07a3a"][i % 5], pants: "#2a2a34", boots: "#1a1414", hat: "hair", hair: ["#d8b060", "#3a2418", "#c86a3a", "#1a1a22", "#e8e0d0"][i % 5], skin: SKINS[i % 4], cape: ["#2a3a6a", "#5a1a1a", "#1a4a3a", "#4a2a6a", "#6a4a1a"][i % 5] });

/** the huge black slab sword, drawn in a character card at the hand (hold prop). ang: radians from straight up, clockwise */
export const swordHold = (ang: number, glow = 0) => (p: Pen, hx: number, hy: number, u: number) => {
  const g = p.g; g.save(); g.translate(hx, hy); g.rotate(ang);
  const L = 230 * u, W = 34 * u;
  if (glow > 0) { g.shadowColor = "#ff3a5a"; g.shadowBlur = 40 * glow * u; }
  g.fillStyle = "#1c1a1e"; g.strokeStyle = "#0a080a"; g.lineWidth = 3 * u;
  g.beginPath(); g.moveTo(-W * 0.45, -10 * u); g.lineTo(-W * 0.55, -L * 0.85); g.lineTo(-W * 0.2, -L); g.lineTo(W * 0.55, -L * 0.92); g.lineTo(W * 0.5, -10 * u); g.closePath(); g.fill(); g.stroke();
  g.shadowBlur = 0;
  g.fillStyle = "#4a4650"; for (let i = 0; i < 5; i++) { g.fillRect(W * 0.25, -L * (0.2 + i * 0.15), 5 * u, L * 0.08); }  // chips on the edge
  g.strokeStyle = "#6a6672"; g.lineWidth = 2.5 * u; g.beginPath(); g.moveTo(W * 0.52, -12 * u); g.lineTo(W * 0.5, -L * 0.9); g.stroke();
  g.fillStyle = "#2a2028"; g.fillRect(-W * 0.7, -14 * u, W * 1.4, 8 * u);
  g.fillStyle = "#6a4a2e"; g.fillRect(-5 * u, -8 * u, 10 * u, 30 * u);
  g.strokeStyle = "#e8e0cc"; g.lineWidth = 2 * u; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-5 * u, -4 * u + i * 7 * u); g.lineTo(5 * u, i * 7 * u); g.stroke(); }
  g.restore();
};

/** a clover with n leaves (n = 3, 4, 5); the fifth leaf is dark */
export const clover = (g: CanvasRenderingContext2D, x: number, y: number, r: number, n: number, col: string, dark = "#2a1a2a") => {
  g.save(); g.translate(x, y);
  for (let i = 0; i < n; i++) {
    g.save(); g.rotate((i / n) * Math.PI * 2); g.fillStyle = n === 5 && i === 2 ? dark : col;
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * 0.9, -r * 0.4, -r * 0.7, -r * 1.25, 0, -r * 0.85); g.bezierCurveTo(r * 0.7, -r * 1.25, r * 0.9, -r * 0.4, 0, 0); g.fill();
    g.restore();
  }
  g.restore();
};

/** grimoire (600x600 fx design): kind 0 = plain, 4 = four-leaf (blue-teal, gold), 5 = five-leaf (black, dirty); open 0..1 */
export const grimoire = (g: CanvasRenderingContext2D, kind: number, open: number, glow: number, T: number, cx = 300, cy = 300, s = 1) => {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  const black = kind === 5, cover = black ? "#1e1c22" : kind === 4 ? "#1e6a8a" : "#7a5a3a", trim = black ? "#5a5660" : GOLD;
  if (glow > 0) { const gr = g.createRadialGradient(0, 0, 20, 0, 0, 260); gr.addColorStop(0, black ? `rgba(255,70,90,${0.7 * glow})` : `rgba(255,240,170,${0.8 * glow})`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(-300, -300, 600, 600); }
  g.lineWidth = 10; g.strokeStyle = "#141016"; g.lineJoin = "round";
  if (open < 0.05) {
    g.fillStyle = "#efe6cc"; g.beginPath(); g.roundRect(-118, -148, 236, 300, 10); g.fill(); g.stroke();
    g.fillStyle = cover; g.beginPath(); g.roundRect(-130, -160, 250, 310, 16); g.fill(); g.stroke();
    g.strokeStyle = trim; g.lineWidth = 7; g.beginPath(); g.roundRect(-105, -135, 200, 260, 10); g.stroke();
    clover(g, -5, -5, 70, kind || 3, black ? "#6a6672" : GOLD);
    if (black) { g.fillStyle = "rgba(90,80,70,0.55)"; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(-110 + hash(i, 1) * 220, -140 + hash(i, 2) * 280, 6 + hash(i, 3) * 14, 0, Math.PI * 2); g.fill(); } g.strokeStyle = "#0a0a0a"; g.lineWidth = 4; g.beginPath(); g.moveTo(60, -150); g.lineTo(90, -60); g.lineTo(70, 10); g.stroke(); }
  } else {
    const a = open;
    for (const sd of [-1, 1]) {
      g.fillStyle = cover; g.strokeStyle = "#141016"; g.lineWidth = 10; g.beginPath(); g.roundRect(sd < 0 ? -250 * a - 10 : 10, -150, 250 * a, 300, 14); g.fill(); g.stroke();
      g.fillStyle = "#f4ecd4"; g.beginPath(); g.roundRect(sd < 0 ? -238 * a : 12, -138, 226 * a, 276, 8); g.fill();
      g.fillStyle = "rgba(90,70,50,0.5)"; for (let l = 0; l < 7; l++) g.fillRect(sd < 0 ? -210 * a : 40, -100 + l * 32, 170 * a * (0.6 + 0.4 * hash(l, sd + 3)), 8);
    }
  }
  if (glow > 0) for (let i = 0; i < 10; i++) { const an = (i / 10) * Math.PI * 2 + T * 1.5, r = 170 + 30 * Math.sin(T * 3 + i); g.fillStyle = black ? "#ff6a7a" : "#fff6c0"; g.globalAlpha = glow; g.beginPath(); g.arc(Math.cos(an) * r, Math.sin(an) * r, 7, 0, Math.PI * 2); g.fill(); }
  g.restore();
};

/** the little one-horned imp that lives in your book (600x600 fx design) */
export const imp = (g: CanvasRenderingContext2D, T: number, k: number, grin = 1) => {
  if (k <= 0) return;
  g.save(); g.translate(300, 330 + (1 - k) * 120 + Math.sin(T * 3) * 8); g.scale(k, k); g.globalAlpha = Math.min(1, k * 1.5);
  g.lineWidth = 9; g.strokeStyle = "#ff3a4a"; g.lineJoin = "round";
  g.fillStyle = "#16121a";
  // wings
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 60, -20); g.lineTo(s * 170, -110 + Math.sin(T * 8) * 15); g.lineTo(s * 150, -30); g.lineTo(s * 190, 10); g.lineTo(s * 70, 30); g.closePath(); g.fill(); g.stroke(); }
  // body + head blob
  g.beginPath(); g.ellipse(0, 40, 70, 80, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, -60, 95, 85, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  // one horn
  g.beginPath(); g.moveTo(-30, -130); g.quadraticCurveTo(-60, -210, -10, -235); g.quadraticCurveTo(-25, -180, 10, -138); g.closePath(); g.fillStyle = "#e8e0d0"; g.fill(); g.strokeStyle = "#141016"; g.lineWidth = 7; g.stroke();
  // eyes + grin
  g.fillStyle = "#ffffff"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 38, -70, 22, 28, s * 0.2, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = RED; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 36, -66, 9, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(-55, -25); g.quadraticCurveTo(0, 10 + 25 * grin, 55, -25); g.quadraticCurveTo(0, -5, -55, -25); g.fill();
  g.strokeStyle = "#16121a"; g.lineWidth = 4; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 14, -15); g.lineTo(i * 14, -15 + 14 * grin); g.stroke(); }
  g.restore();
};

/** a crowned wizard silhouette in a robe and wide hat (600 x 600), glowing outline */
export const wizardKing = (g: CanvasRenderingContext2D, T: number, k: number, col = "#fff4c8") => {
  if (k <= 0) return;
  g.save(); g.globalAlpha = k; g.translate(300, 330);
  g.shadowColor = col; g.shadowBlur = 50;
  g.fillStyle = "rgba(40,30,70,0.92)";
  g.beginPath(); g.moveTo(-40, -110); g.lineTo(-170, 250); g.lineTo(170, 250); g.lineTo(40, -110); g.closePath(); g.fill();
  g.beginPath(); g.arc(0, -150, 48, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(0, -185, 130, 26, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(-60, -190); g.lineTo(10, -300); g.lineTo(55, -190); g.closePath(); g.fill();
  g.shadowBlur = 0; g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.moveTo(-40, -110); g.lineTo(-170, 250); g.moveTo(40, -110); g.lineTo(170, 250); g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + T * 0.5; g.fillStyle = col; g.beginPath(); g.arc(Math.cos(a) * 220, -40 + Math.sin(a) * 220, 5, 0, Math.PI * 2); g.fill(); }
  g.restore();
};

/** the real villain: a huge radiant figure with a halo ring and spread arms (600 x 600) */
export const radiant = (g: CanvasRenderingContext2D, T: number, k: number) => {
  if (k <= 0) return;
  g.save(); g.globalAlpha = Math.min(1, k); g.translate(300, 300);
  const gr = g.createRadialGradient(0, -60, 10, 0, -60, 300); gr.addColorStop(0, "rgba(255,250,220,0.95)"); gr.addColorStop(0.4, "rgba(255,220,140,0.45)"); gr.addColorStop(1, "rgba(255,200,120,0)");
  g.fillStyle = gr; g.fillRect(-300, -300, 600, 600);
  g.strokeStyle = "#fff4c8"; g.lineWidth = 10; g.beginPath(); g.ellipse(0, -170, 90, 22, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#fffaf0";
  g.beginPath(); g.arc(0, -105, 38, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(-36, -60); g.lineTo(-210, -40 - Math.sin(T * 2) * 10); g.lineTo(-200, -20); g.lineTo(-50, -10); g.lineTo(-90, 260); g.lineTo(90, 260); g.lineTo(50, -10); g.lineTo(200, -20); g.lineTo(210, -40 - Math.sin(T * 2) * 10); g.lineTo(36, -60); g.closePath(); g.fill();
  g.fillStyle = "#ffcf4d"; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 14, -108, 6, 0, Math.PI * 2); g.fill(); }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + T * 0.3; g.strokeStyle = "rgba(255,240,190,0.5)"; g.lineWidth = 6; g.beginPath(); g.moveTo(Math.cos(a) * 120, -60 + Math.sin(a) * 120); g.lineTo(Math.cos(a) * 290, -60 + Math.sin(a) * 290); g.stroke(); }
  g.restore();
};

/** squad banner with an emblem (bull horns / gold sun / others) */
export const banner = (g: CanvasRenderingContext2D, x: number, y: number, kind: number, xk: number, glow: number) => {
  g.save(); g.translate(x, y);
  const cols = ["#1a1a1e", "#d8b040", "#3a6aa8", "#a83a3a", "#3a8a5a"], c = cols[kind % 5];
  if (glow > 0) { g.shadowColor = "#ffffff"; g.shadowBlur = 40 * glow; }
  g.fillStyle = c; g.strokeStyle = "#141016"; g.lineWidth = 7; g.beginPath(); g.moveTo(-60, -110); g.lineTo(60, -110); g.lineTo(60, 90); g.lineTo(0, 60); g.lineTo(-60, 90); g.closePath(); g.fill(); g.stroke();
  g.shadowBlur = 0;
  g.fillStyle = kind === 0 ? "#e8e0cc" : "rgba(255,255,255,0.85)";
  if (kind === 0) { // bull horns and a skull-ish face
    g.beginPath(); g.ellipse(0, -10, 24, 30, 0, 0, Math.PI * 2); g.fill();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 18, -30); g.quadraticCurveTo(s * 55, -40, s * 48, -80); g.quadraticCurveTo(s * 40, -50, s * 14, -18); g.fill(); }
    g.fillStyle = "#1a1a1e"; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 10, -14, 6, 0, Math.PI * 2); g.fill(); }
  } else if (kind === 1) { g.beginPath(); g.arc(0, -20, 26, 0, Math.PI * 2); g.fill(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; g.fillRect(Math.cos(a) * 36 - 4, -20 + Math.sin(a) * 36 - 4, 8, 8); } }
  else { g.beginPath(); g.moveTo(0, -60); g.lineTo(30, 0); g.lineTo(0, 30); g.lineTo(-30, 0); g.closePath(); g.fill(); }
  if (xk > 0) { g.strokeStyle = RED; g.lineWidth = 16; g.lineCap = "round"; const r = 55 * Math.min(1, xk * 2); g.beginPath(); g.moveTo(-r, -20 - r); g.lineTo(r, -20 + r); g.stroke(); if (xk > 0.5) { const r2 = 55 * Math.min(1, (xk - 0.5) * 2); g.beginPath(); g.moveTo(r2, -20 - r2); g.lineTo(-r2, -20 + r2); g.stroke(); } }
  g.restore();
};

/** colourful little magic effects for villagers (600 x 600): 0 water ball, 1 fire, 2 leaves, 3 sparkles */
export const spell = (g: CanvasRenderingContext2D, kind: number, T: number, x: number, y: number, k: number) => {
  if (k <= 0) return;
  g.save(); g.translate(x, y); g.globalAlpha = Math.min(1, k);
  if (kind === 0) { const r = 40 + 4 * Math.sin(T * 6); g.fillStyle = "#4ab8ff"; g.strokeStyle = "#1a5a9a"; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, r * 1.05, r * 0.95, Math.sin(T * 3) * 0.3, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = "#e8f8ff"; g.beginPath(); g.arc(-12, -14, 10, 0, Math.PI * 2); g.fill(); }
  else if (kind === 1) { for (let i = 0; i < 3; i++) { const s = 1 - i * 0.3; g.fillStyle = ["#ff6a2a", "#ffb02a", "#fff0a0"][i]; g.beginPath(); g.moveTo(-36 * s, 20); g.quadraticCurveTo(-40 * s, -30 * s, 0, -80 * s + Math.sin(T * 14 + i) * 8); g.quadraticCurveTo(40 * s, -30 * s, 36 * s, 20); g.closePath(); g.fill(); } }
  else if (kind === 2) { for (let i = 0; i < 7; i++) { const a = T * 3 + (i / 7) * Math.PI * 2, r = 50; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r * 0.6); g.rotate(a); g.fillStyle = i % 2 ? "#6ad84a" : "#3aa83a"; g.beginPath(); g.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2); g.fill(); g.restore(); } }
  else { for (let i = 0; i < 9; i++) { const a = T * 2 + i, r = 20 + ((T * 40 + i * 15) % 50); g.fillStyle = ["#ffe066", "#ff8ad8", "#8affd8"][i % 3]; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 6, 0, Math.PI * 2); g.fill(); } }
  g.restore();
};

export const bookCard = (w: number) => new Card(w, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true, res: 1.0 });
export { SKINS };
