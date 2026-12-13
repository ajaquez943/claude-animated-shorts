// Kit for "What If You Were Secretly Satoshi Nakamoto?" (Crazy Theory #11). Original designs only. You are a hooded,
// faceless figure; nobody real is shown. The Bitcoin mark is public domain.
import * as THREE from "three";
import { Card, hash } from "../no-pain/kit";
import { Outfit, SKINS } from "../no-pain/toon";
export { box, toon, glowDisc, hash, paint, ground, charCard, bigCard, drawChar, fq, puffs, speedLines, TOWNS } from "../titan/kit";
export { tower } from "../kaiju/kit";

export const ORANGE = "#f7931a", GOLD = "#ffcf4d", INK = "#141016", GREEN = "#3ad86a", RED = "#e83a3a";
const F = "'Inter Display', Inter, Arial Black, sans-serif";
export const YOU: Outfit = { jacket: "#3e465e", shirt: "#3e465e", pants: "#3a3e4a", boots: "#1a1a1e", hat: null, hood: "#3e465e", skin: SKINS[1] };
export const GUY: Outfit = { jacket: "#c8743a", shirt: "#f0e8d8", pants: "#3a4a6a", boots: "#2a1a12", hat: "hair", hair: "#5a3a22", skin: SKINS[0], glasses: "#2a2a30" };
export const SUIT = (i: number): Outfit => ({ jacket: ["#2a3040", "#3a2a2a", "#2a3a2a"][i % 3], shirt: "#f0ece0", pants: "#22262e", boots: "#141414", hat: "hair", hair: ["#2a1e16", "#8a8a8a", "#c8a050"][i % 3], skin: SKINS[i % 4], tie: ["#c83a3a", "#3a5ac8", "#c8a03a"][i % 3] });
export const CLAIM = (i: number): Outfit => ({ jacket: ["#5a5a6a", "#6a4a3a", "#3a5a6a"][i % 3], pants: "#2a2a30", boots: "#141414", hat: "hair", hair: ["#3a2a1e", "#9a9a9a", "#1a1a1a"][i % 3], skin: SKINS[(i + 1) % 4] });

/** the Bitcoin coin (public-domain mark) */
export const coin = (g: CanvasRenderingContext2D, x: number, y: number, r: number, tilt = 0) => {
  g.save(); g.translate(x, y); g.scale(Math.cos(tilt) || 0.05, 1);
  g.fillStyle = "#c86a0a"; g.beginPath(); g.arc(0, r * 0.06, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = ORANGE; g.strokeStyle = INK; g.lineWidth = r * 0.08; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = "#ffb04a"; g.lineWidth = r * 0.05; g.beginPath(); g.arc(0, 0, r * 0.82, 0, Math.PI * 2); g.stroke();
  g.rotate(0.24); g.fillStyle = "#ffffff"; g.font = `900 ${r * 1.25}px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("B", r * 0.02, r * 0.04);
  g.fillRect(-r * 0.2, -r * 0.72, r * 0.1, r * 0.22); g.fillRect(r * 0.04, -r * 0.72, r * 0.1, r * 0.22); g.fillRect(-r * 0.2, r * 0.5, r * 0.1, r * 0.22); g.fillRect(r * 0.04, r * 0.5, r * 0.1, r * 0.22);
  g.restore();
};

/** laptop screen contents (1000 x 640): mode picks what shows */
export type Screen = "key" | "paper" | "name" | "mine" | "mail" | "dusty";
export const screen = (g: CanvasRenderingContext2D, mode: Screen, T: number, k: number, extra = 0) => {
  g.fillStyle = mode === "paper" ? "#f4f2ec" : "#101820"; g.fillRect(0, 0, 1000, 640);
  g.font = `800 34px ${F}`; g.textBaseline = "middle";
  if (mode === "key" || mode === "dusty") {
    g.fillStyle = "#3ad86a"; g.globalAlpha = 0.35; for (let i = 0; i < 14; i++) g.fillRect(40, 40 + i * 42, 200 + hash(i, 1) * 600, 14); g.globalAlpha = 1;
    const s = 1 + 0.06 * Math.sin(T * 3);
    g.save(); g.translate(500, 320); g.scale(s, s); g.shadowColor = GOLD; g.shadowBlur = 40;
    g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(-90, 0, 70, 0, Math.PI * 2); g.fill(); g.stroke();
    g.shadowBlur = 0; g.fillStyle = "#101820"; g.beginPath(); g.arc(-90, 0, 28, 0, Math.PI * 2); g.fill();
    g.fillStyle = GOLD; g.beginPath(); g.rect(-24, -18, 220, 36); g.fill(); g.stroke(); g.beginPath(); g.rect(130, 18, 26, 44); g.rect(80, 18, 26, 34); g.fill(); g.stroke();
    g.restore();
    if (mode === "dusty") { g.fillStyle = "rgba(160,150,130,0.45)"; g.fillRect(0, 0, 1000, 640); }
  } else if (mode === "paper") {
    const sc = (T * 90) % 300;
    g.fillStyle = INK; g.textAlign = "center"; g.font = `900 46px ${F}`; g.fillText("Bitcoin: A Peer-to-Peer", 500, 80 - sc * 0.2); g.fillText("Electronic Cash System", 500, 136 - sc * 0.2);
    g.fillStyle = "#6a6a72"; g.font = `700 28px ${F}`; g.fillText("Satoshi Nakamoto", 500, 190 - sc * 0.2);
    g.fillStyle = "#9a9aa2"; for (let i = 0; i < 9; i++) g.fillRect(120, 250 + i * 40 - sc * 0.2, 760 * (0.6 + 0.4 * hash(i, 3)), 14);
    if (k > 0) { g.save(); g.translate(820, 520); g.rotate(-0.2); g.globalAlpha = Math.min(1, k * 3); g.fillStyle = RED; g.font = `900 64px ${F}`; g.fillText("9 PAGES", 0, 0); g.restore(); }
  } else if (mode === "name") {
    g.fillStyle = "#e8eef4"; g.font = `700 36px ${F}`; g.textAlign = "left"; g.fillText("Your name:", 90, 230);
    g.fillStyle = "#ffffff"; g.fillRect(90, 270, 820, 90); g.strokeStyle = "#3a8aff"; g.lineWidth = 6; g.strokeRect(90, 270, 820, 90);
    const full = extra ? "Satoshi Nakamoto" : "";
    const n = Math.floor(full.length * Math.min(1, k)); g.fillStyle = INK; g.font = `900 52px ${F}`; g.fillText(full.slice(0, n) + (Math.sin(T * 10) > 0 ? "|" : ""), 115, 318);
  } else if (mode === "mine") {
    g.textAlign = "left"; g.fillStyle = "#3ad86a";
    for (let i = 0; i < 12; i++) { const y = 50 + i * 46, txt = `block ${Math.floor(T * 40) - 11 + i}  mined  +50 BTC`; g.globalAlpha = 0.4 + 0.6 * (i / 11); g.fillText(txt, 60, y); }
    g.globalAlpha = 1;
  } else if (mode === "mail") {
    g.fillStyle = "#e8eef4"; g.fillRect(60, 60, 880, 520); g.fillStyle = "#3a8aff"; g.fillRect(60, 60, 880, 70);
    g.fillStyle = "#ffffff"; g.textAlign = "left"; g.font = `800 34px ${F}`; g.fillText("New message", 90, 96);
    g.fillStyle = INK; g.font = `800 44px ${F}`; const full = "I've moved on to other things."; g.fillText(full.slice(0, Math.floor(full.length * Math.min(1, k))), 100, 260);
    if (extra) { g.fillStyle = "#3a8aff"; g.beginPath(); g.roundRect(700, 470, 200, 70, 14); g.fill(); g.fillStyle = "#fff"; g.fillText("SEND", 745, 506); }
  }
};

/** a laptop: base + lid with a live screen card. returns the screen card */
export const laptop = (root: THREE.Object3D, x: number, y: number, z: number, s = 1) => {
  const g = new THREE.Group(); const body = new THREE.MeshToonMaterial({ color: "#8a8e98" });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.025, 0.34), body); base.position.y = 0.0125; g.add(base);
  const lid = new THREE.Group(); lid.position.set(0, 0.025, -0.16); lid.rotation.x = -0.25; g.add(lid);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.33, 0.015), body); back.position.set(0, 0.165, -0.008); lid.add(back);
  const scr = new Card(0.46, { dw: 1000, dh: 640, ax: 500, ay: 640, res: 0.6 }); scr.mesh.position.set(0, 0.018, 0.001); lid.add(scr.mesh);
  scr.tint(1.4, 1.4, 1.4);
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.18), new THREE.MeshToonMaterial({ color: "#3a3e48" })); kb.rotation.x = -Math.PI / 2; kb.position.set(0, 0.026, -0.03); g.add(kb);
  g.position.set(x, y, z); g.scale.setScalar(s); root.add(g); return { group: g, screen: scr };
};

/** newspaper (600 x 600) with a paraphrased bailout headline (no real masthead) */
export const newspaper = (g: CanvasRenderingContext2D, k: number) => {
  if (k <= 0) return;
  g.save(); g.globalAlpha = Math.min(1, k * 2); g.translate(300, 300); g.rotate(-0.05);
  g.fillStyle = "#f0ead8"; g.strokeStyle = INK; g.lineWidth = 8; g.fillRect(-230, -280, 460, 560); g.strokeRect(-230, -280, 460, 560);
  g.fillStyle = INK; g.textAlign = "center"; g.font = `900 40px Georgia, serif`; g.fillText("THE DAILY NEWS", 0, -230); g.fillRect(-200, -205, 400, 5);
  g.font = `900 54px ${F}`; g.fillText("BANKS NEED", 0, -140); g.fillText("ANOTHER", 0, -80); g.fillText("BAILOUT", 0, -20);
  g.font = `700 22px ${F}`; g.fillText("JANUARY 3, 2009", 0, 30);
  g.fillStyle = "#9a9488"; for (let i = 0; i < 8; i++) g.fillRect(-200 + (i % 2) * 210, 70 + Math.floor(i / 2) * 44, 190, 14);
  g.restore();
};

export const pizzaBox = (g: CanvasRenderingContext2D, x: number, y: number, s: number, open: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = "#e8d8b0"; g.strokeStyle = INK; g.lineWidth = 7; g.fillRect(-110, -20, 220, 40); g.strokeRect(-110, -20, 220, 40);
  if (open > 0) {
    g.fillStyle = "#f0b040"; g.beginPath(); g.ellipse(0, -24, 100, 30, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#d84a2a"; g.beginPath(); g.ellipse(0, -26, 84, 22, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#a82a1a"; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(-55 + i * 22, -28 + (i % 2) * 8, 9, 5, 0, 0, Math.PI * 2); g.fill(); }
  } else { g.fillStyle = "#e8d8b0"; g.fillRect(-110, -60, 220, 40); g.strokeRect(-110, -60, 220, 40); g.fillStyle = RED; g.font = `900 26px ${F}`; g.textAlign = "center"; g.fillText("PIZZA", 0, -38); }
  g.restore();
};

/** detective board: question-mark silhouettes linked by red string */
export const board = (g: CanvasRenderingContext2D, T: number, k: number) => {
  g.fillStyle = "#a8784a"; g.fillRect(0, 0, 1000, 640); g.strokeStyle = "#6a4a2a"; g.lineWidth = 20; g.strokeRect(10, 10, 980, 620);
  const P: [number, number][] = [[180, 160], [500, 120], [820, 170], [260, 440], [560, 400], [830, 470]];
  g.strokeStyle = RED; g.lineWidth = 5;
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if ((i + j) % 2 === 1 && k > (i + j) / 12) { g.beginPath(); g.moveTo(...P[i]); g.lineTo(...P[j]); g.stroke(); }
  P.forEach(([x, y], i) => {
    g.save(); g.translate(x, y); g.rotate((hash(i, 2) - 0.5) * 0.2);
    g.fillStyle = "#f4f0e4"; g.fillRect(-80, -90, 160, 180); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-80, -90, 160, 180);
    g.fillStyle = "#3a3a44"; g.beginPath(); g.arc(0, -25, 34, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(0, 50, 55, 40, 0, Math.PI, 0); g.fill();
    g.fillStyle = "#ffffff"; g.font = `900 52px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 0, -22);
    g.fillStyle = RED; g.beginPath(); g.arc(0, -82, 9, 0, Math.PI * 2); g.fill();
    g.restore();
  });
};

export const tag = (g: CanvasRenderingContext2D, txt: string, sub: string, k: number, col = GREEN) => {
  if (k <= 0) return;
  g.save(); g.translate(300, 300); const s = Math.min(1, k * 3); g.scale(s, s); g.rotate(-0.06);
  g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(-270, -90, 540, 180, 24); g.fill(); g.stroke();
  g.fillStyle = col; g.font = `900 76px ${F}`; g.textAlign = "center"; g.textBaseline = "middle";
  const tw = g.measureText(txt).width; if (tw > 500) g.font = `900 ${Math.floor(76 * 500 / tw)}px ${F}`; g.fillText(txt, 0, sub ? -20 : 0);
  if (sub) { g.fillStyle = "#6a6a72"; g.font = `800 36px ${F}`; g.fillText(sub, 0, 50); }
  g.restore();
};
export const screenCard = (w: number) => new Card(w, { dw: 1000, dh: 640, ax: 500, ay: 320, res: 0.7 });
