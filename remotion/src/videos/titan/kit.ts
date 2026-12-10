// Kit for "What If You Were in Attack on Titan?" (Crazy Theory #8). Original designs only: a walled stone town,
// gear-harness soldiers in green cloaks, goofy-creepy giants. Built on the shared engine (../no-pain) + reaper aura.
import * as THREE from "three";
import { AuraRig } from "../reaper/aurafx";
import { Card, box, glowDisc, hash, paint, toon } from "../no-pain/kit";
import { drawYouAura } from "../no-pain/mascot";
import { FrontOpts, Outfit, Pen, SKINS, bodyFront } from "../no-pain/toon";

export const INK = "#1a1214";
export const RED = "#d8262e", GOLD = "#ffcf4d", GREEN = "#4dff9a", STEAM = "#fff4ec";
const TAN = "#a8743e", WHITE = "#efe8d6", BOOT = "#3a2416", STRAP = "#2e2420", CLOAK = "#2f6a3e";
const HERO_HAIR = "#3a2418";
/** you, in town clothes */
export const HERO: Outfit = { jacket: "#6a5a4a", shirt: "#efe6d2", pants: "#5a4a3a", boots: BOOT, hat: "spiky", hair: HERO_HAIR, skin: SKINS[0] };
/** you in the soldier gear: short tan jacket, white pants, harness straps, hip gear, green cloak */
const GEAR = { jacket: TAN, shirt: WHITE, pants: WHITE, boots: BOOT, straps: STRAP };
export const SOLDIER: Outfit = { ...GEAR, hat: "spiky", hair: HERO_HAIR, skin: SKINS[0], cape: CLOAK };
export const SOLDIER_NC: Outfit = { ...SOLDIER, cape: undefined };
export const MIKASA: Outfit = { ...GEAR, hat: "hair", hair: "#15151d", skin: SKINS[1], longHair: true, scarf: RED, cape: CLOAK };
export const MIKASA_NC: Outfit = { ...MIKASA, cape: undefined };
export const ARMIN: Outfit = { ...GEAR, hat: "hair", hair: "#f2d37a", skin: SKINS[0], cape: CLOAK };
export const MOM: Outfit = { jacket: "#e8d8b8", pants: "#6a4a3a", boots: "#5a3a2a", hat: "hair", hair: "#5a3420", skin: SKINS[1], longHair: true, dress: "#8a5a4a" };
export const DAD: Outfit = { jacket: "#3a3a46", shirt: "#e8e0cc", pants: "#2a2a34", boots: "#2a1a12", hat: "hair", hair: "#2a1e16", skin: SKINS[1], glasses: "#2a2a30", moustache: "#2a1e16", build: "stout" };
export const ZEKE: Outfit = { jacket: "#5a5a3a", shirt: "#d8d0b8", pants: "#4a4a32", boots: "#2a1a12", hat: "hair", hair: "#e0c070", beard: "#d6b45c", glasses: "#2a2a30", skin: SKINS[0] };
export const SOLDIERS = (i: number): Outfit => ({ ...GEAR, cape: CLOAK, hat: "hair", hair: ["#1a1a22", "#5a3a22", "#c8a050", "#8a5a2a"][i % 4], skin: SKINS[i % 4], longHair: i % 3 === 1 });
export const TOWNS = (i: number): Outfit => ({ jacket: ["#8a5a3a", "#5a6a8a", "#9a7a4a", "#6a4a5a"][i % 4], pants: "#4a3a2e", boots: "#2a1a12", hat: "hair", hair: ["#2a1e16", "#7a4a2a", "#c8a050", "#1a1a22"][i % 4], skin: SKINS[i % 4], dress: i % 2 ? ["#b06a5a", "#6a8a5a"][(i >> 1) % 2] : undefined });
/** a titan: bare body in skin colour, muscle lines; hair varies */
export const TITAN = (i: number): Outfit => {
  const skin = ["#f0c8a8", "#e8b490", "#f4d0b4", "#d8a080", "#ecc0a0"][i % 5];
  return { jacket: skin, pants: skin, boots: skin, legs: skin, skin, titan: true, hat: "hair", hair: ["#3a2a1e", "#8a6a4a", "#1a1a1a", "#c8a050", "#6a3a2a"][i % 5], build: i % 3 === 1 ? "stout" : "adult", longHair: i % 4 === 2 };
};
/** your titan: tan-red skin, long dark hair, glowing green eyes */
export const YOU_TITAN: Outfit = { jacket: "#c8826a", pants: "#c8826a", boots: "#c8826a", legs: "#c8826a", skin: "#c8826a", titan: true, hat: "hair", hair: "#1a1410", longHair: true, eyeGlow: GREEN, glow: 0.9 };
export const FEMALE_T: Outfit = { jacket: "#f0d0c0", pants: "#f0d0c0", boots: "#f0d0c0", legs: "#f0d0c0", skin: "#f0d0c0", titan: true, hat: "hair", hair: "#f0d07a", longHair: true, eyeGlow: "#7ad8ff", glow: 0.6 };
export const BEAST_T: Outfit = { jacket: "#8a6a48", pants: "#8a6a48", boots: "#8a6a48", legs: "#8a6a48", skin: "#c8a080", titan: true, hat: "hair", hair: "#7a5a38", beard: "#7a5a38", build: "stout", longHair: true, eyeGlow: GOLD, glow: 0.5 };

export const charCard = (w = 1.05) => new Card(w, { res: 1.3 });
export const bigCard = (w: number, res = 0.9) => new Card(w, { res });
export const fq = (T: number) => Math.round(T * 30);
const RIGS = new WeakMap<Card, AuraRig>();
/** a character (aura k > 0 only at power moments) */
export const drawChar = (c: Card, T: number, o: Outfit, opts: FrontOpts, aura?: { color: string; k: number }, key = "") => {
  const k = aura?.k ?? 0;
  let rig = RIGS.get(c);
  if (!rig && k > 0.02) { const w = (c.mesh.geometry as THREE.PlaneGeometry).parameters.width; rig = new AuraRig(aura!.color, w * 1.5); RIGS.set(c, rig); c.mesh.add(rig.group); }
  rig?.update(T, k);
  c.draw(`${fq(T)}|${key}|${JSON.stringify(opts)}|${k.toFixed(2)}`, (g) => {
    if (aura && k > 0.01) drawYouAura(g, { ...o, eyeGlow: aura.color, glow: k }, { seed: 42, ...opts }, { color: aura.color, t: T, k });
    else bodyFront(new Pen(g), o, { seed: 42, ...opts });
  });
};

// ---------------------------------------------------------------- 2D effect drawings (fx card design space 600 x 600)
/** jagged lightning bolt from the top down to (x1, y1), with a few side forks; k = brightness 0..1 */
export const bolt = (g: CanvasRenderingContext2D, seed: number, x0: number, x1: number, y1: number, k: number, col = "#dff0ff") => {
  if (k <= 0.01) return;
  const pts: [number, number][] = []; const n = 14;
  for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t + (i && i < n ? (hash(seed, i) - 0.5) * 90 : 0), t * y1]); }
  const path = (p: [number, number][], w: number, c: string, blur: number) => { g.save(); g.globalAlpha = k; g.strokeStyle = c; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; g.shadowColor = col; g.shadowBlur = blur; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore(); };
  path(pts, 26, col, 60); path(pts, 9, "#ffffff", 20);
  for (let f = 0; f < 3; f++) { const i = 3 + Math.floor(hash(seed, 40 + f) * (n - 6)), dir = hash(seed, 50 + f) > 0.5 ? 1 : -1, b: [number, number][] = [pts[i]];
    for (let j = 1; j < 4; j++) b.push([pts[i][0] + dir * j * 40 + (hash(seed, 60 + f * 5 + j) - 0.5) * 30, pts[i][1] + j * 45]); path(b, 6, col, 30); path(b, 2.5, "#ffffff", 8); }
};
/** soft steam / dust puffs around a point */
export const puffs = (g: CanvasRenderingContext2D, T: number, k: number, n = 14, cx = 300, cy = 420, rx = 260, rise = 260, col = "255,244,236") => {
  if (k <= 0.01) return;
  for (let i = 0; i < n; i++) {
    const ph = ((T * (0.25 + hash(i, 1) * 0.3) + hash(i, 2)) % 1 + 1) % 1, r = (50 + 70 * hash(i, 3)) * (0.6 + ph * 0.8);
    const x = cx + (hash(i, 4) - 0.5) * 2 * rx * (0.6 + ph * 0.5), y = cy - ph * rise;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${0.75 * k * Math.sin(ph * Math.PI)})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
};
/** speed lines radiating out from the centre */
export const speedLines = (g: CanvasRenderingContext2D, T: number, k: number, cx = 300, cy = 300) => {
  if (k <= 0.01) return;
  g.save(); g.strokeStyle = "rgba(255,255,255,0.85)"; g.globalAlpha = k;
  for (let i = 0; i < 40; i++) { const a = hash(i, Math.floor(T * 15)) * Math.PI * 2, r0 = 220 + hash(i, 7) * 60, r1 = r0 + 80 + hash(i, 8) * 140; g.lineWidth = 2 + hash(i, 9) * 5;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); }
  g.restore();
};

/** the giant skinless titan: head + shoulders over the wall (design 600 x 600, chin at y ~470). steam 0..1, eye glow 0..1 */
export const colossal = (g: CanvasRenderingContext2D, T: number, steam: number, eye: number) => {
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  const M = "#c0302c", MD = "#7a1a1e", ML = "#e85a4a", SK = "#f0d8c8";
  // shoulders + neck muscle bands
  g.fillStyle = M; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath(); g.moveTo(40, 600); g.bezierCurveTo(60, 500, 180, 470, 230, 440); g.lineTo(370, 440); g.bezierCurveTo(420, 470, 540, 500, 560, 600); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = MD; g.lineWidth = 5; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(90 + i * 22, 600); g.quadraticCurveTo(170 + i * 8, 520, 240, 450 + i * 3); g.stroke(); g.beginPath(); g.moveTo(510 - i * 22, 600); g.quadraticCurveTo(430 - i * 8, 520, 360, 450 + i * 3); g.stroke(); }
  // head: long skull, no skin
  g.fillStyle = M; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath(); g.moveTo(300, 70); g.bezierCurveTo(420, 70, 440, 200, 425, 300); g.bezierCurveTo(415, 400, 380, 470, 300, 478); g.bezierCurveTo(220, 470, 185, 400, 175, 300); g.bezierCurveTo(160, 200, 180, 70, 300, 70); g.closePath(); g.fill(); g.stroke();
  // muscle fibres
  g.strokeStyle = MD; g.lineWidth = 4;
  for (let i = 0; i < 9; i++) { const x = 200 + i * 25; g.beginPath(); g.moveTo(x, 110 + Math.abs(i - 4) * 12); g.quadraticCurveTo(x + (i - 4) * 4, 250, 300 + (i - 4) * 18, 340); g.stroke(); }
  g.strokeStyle = ML; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(230 + i * 30, 130); g.quadraticCurveTo(236 + i * 30, 200, 245 + i * 26, 250); g.stroke(); }
  // deep brow + eye sockets
  g.fillStyle = MD; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(300 + sd * 62, 262, 46, 30, sd * 0.15, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#2a0a0c"; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(300 + sd * 62, 266, 30, 20, sd * 0.15, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = `rgba(255,240,200,${0.5 + 0.5 * eye})`; g.shadowColor = "#fff0c0"; g.shadowBlur = 30 * eye;
  for (const sd of [-1, 1]) { g.beginPath(); g.arc(300 + sd * 60, 268, 9, 0, Math.PI * 2); g.fill(); }
  g.shadowBlur = 0;
  g.strokeStyle = INK; g.lineWidth = 7; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(300 + sd * 20, 236); g.quadraticCurveTo(300 + sd * 62, 222, 300 + sd * 104, 244); g.stroke(); }
  // nose holes
  g.fillStyle = "#2a0a0c"; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(300 + sd * 12, 330, 7, 12, 0, 0, Math.PI * 2); g.fill(); }
  // lipless teeth: long row of tall teeth, gums in muscle red
  g.fillStyle = MD; g.beginPath(); g.roundRect(208, 366, 184, 74, 24); g.fill();
  g.fillStyle = SK; g.strokeStyle = INK; g.lineWidth = 3.5;
  for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { const x = 216 + i * 14.4; g.beginPath(); g.roundRect(x, r ? 404 : 372, 13, 30, 4); g.fill(); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(208, 403); g.lineTo(392, 403); g.stroke();
  // cheek muscle straps reaching the jaw
  g.strokeStyle = MD; g.lineWidth = 8; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(300 + sd * 112, 300); g.quadraticCurveTo(300 + sd * 120, 380, 300 + sd * 96, 420); g.stroke(); }
  g.restore();
  puffs(g, T, steam, 16, 300, 420, 300, 380);
};

/** the old basement key on a string (design 600 x 600) */
export const keyArt = (g: CanvasRenderingContext2D, swing: number, glow = 0) => {
  g.save(); g.translate(300, 60); g.rotate(swing); g.lineJoin = "round"; g.lineCap = "round";
  g.strokeStyle = "#6a4a2a"; g.lineWidth = 6; g.beginPath(); g.moveTo(-60, -60); g.lineTo(0, 170); g.lineTo(60, -60); g.stroke();
  if (glow > 0) { g.shadowColor = GOLD; g.shadowBlur = 60 * glow; }
  g.fillStyle = "#e0b040"; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath(); g.arc(0, 220, 52, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "rgba(0,0,0,0)"; g.beginPath(); g.arc(0, 220, 22, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#e0b040"; g.beginPath(); g.roundRect(-14, 268, 28, 200, 10); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(14, 400, 44, 22, 6); g.fill(); g.stroke(); g.beginPath(); g.roundRect(14, 438, 32, 22, 6); g.fill(); g.stroke();
  g.shadowBlur = 0; g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.ellipse(-24, 200, 10, 6, -0.7, 0, Math.PI * 2); g.fill();
  g.restore();
};

// ---------------------------------------------------------------- 3D: the stone wall, the town, the fields
const stone = (base = "#cfc2a8") => paint(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const rows = 10, rh = h / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < 6; c++) {
    const x = ((c + (r % 2) * 0.5) * w) / 6, v = hash(r * 7 + c, 3);
    g.fillStyle = `rgba(${150 + v * 50},${135 + v * 45},${110 + v * 40},0.55)`; g.fillRect(x + 3, r * rh + 3, w / 6 - 6, rh - 6);
  }
  g.strokeStyle = "rgba(80,64,50,0.6)"; g.lineWidth = 4;
  for (let r = 0; r <= rows; r++) { g.beginPath(); g.moveTo(0, r * rh); g.lineTo(w, r * rh); g.stroke(); for (let c = 0; c <= 6; c++) { const x = ((c + (r % 2) * 0.5) * w) / 6; g.beginPath(); g.moveTo(x, r * rh); g.lineTo(x, (r + 1) * rh); g.stroke(); } }
}, 8, 3);
/** the giant wall along x at depth z (height h); returns the group (gate opening at x = 0 when gate) */
export const bigWall = (root: THREE.Object3D, z: number, h = 18, w = 260, gate = false) => {
  const g = new THREE.Group(), m = toon("#ffffff", stone()), cap = toon("#a89a80");
  if (gate) { const gw = 5; g.add(box((w - gw) / 2, h, 3, m, -(w + gw) / 4, 0, 0), box((w - gw) / 2, h, 3, m, (w + gw) / 4, 0, 0), box(gw, h - 7, 3, m, 0, 7, 0)); }
  else g.add(box(w, h, 3, m, 0, 0, 0));
  g.add(box(w, 0.6, 3.6, cap, 0, h, 0));
  for (let i = -20; i <= 20; i++) g.add(box(0.8, 0.8, 0.6, cap, i * 6, h + 0.6, 1.4));
  g.position.z = z; root.add(g); return g;
};
const roofM = [toon("#c0503a"), toon("#a8402e"), toon("#b8603e")], plasterMs = ["#f0e2c4", "#e8cca8", "#f4e8d8", "#dcc0a0"].map((c) => toon(c)), timberM = toon("#5a3a22");
/** a timber-frame house with a red roof */
export const house = (root: THREE.Object3D, x: number, z: number, w: number, d: number, h: number, i: number, ry = 0) => {
  const g = new THREE.Group(), pm = plasterMs[i % 4], rm = roofM[i % 3];
  g.add(box(w, h, d, pm, 0, 0, 0));
  for (const sx of [-1, 1]) g.add(box(0.12, h, 0.1, timberM, sx * (w / 2 - 0.06), 0, d / 2 + 0.02));
  g.add(box(w, 0.12, 0.1, timberM, 0, h * 0.55, d / 2 + 0.02));
  const a = 0.62, sl = d / 2 / Math.cos(a) + 0.25;
  for (const sd of [-1, 1]) { const r = box(w + 0.35, 0.14, sl, rm, 0, 0, 0); r.position.set(0, h + Math.tan(a) * d / 4 - 0.02, sd * d / 4); r.rotation.x = sd * a; g.add(r); }
  const sh = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, Math.tan(a) * d / 2)]);
  const tg = new THREE.ExtrudeGeometry(sh, { depth: w - 0.04, bevelEnabled: false }); tg.translate(0, 0, -(w - 0.04) / 2); tg.rotateY(Math.PI / 2);
  const tri = new THREE.Mesh(tg, pm); tri.position.y = h; g.add(tri);
  for (const [wx, wy] of [[-w * 0.25, h * 0.3], [-w * 0.25, h * 0.78], [w * 0.22, h * 0.78]]) { const win = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.55), toon("#3a4a6a")); win.position.set(wx, wy, d / 2 + 0.03); g.add(win); g.add(box(0.6, 0.08, 0.1, timberM, wx, wy - 0.33, d / 2 + 0.04)); }
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.1), toon("#6a4428")); door.position.set(w * 0.2, 0.55, d / 2 + 0.03); g.add(door);
  g.position.set(x, 0, z); g.rotation.y = ry; root.add(g); return g;
};
/** rows of houses on both sides of a street running along z */
export const town = (root: THREE.Object3D, z0: number, z1: number, street = 2.4, cols = 4) => {
  let i = 0;
  for (let z = z0; z > z1; z -= 3) for (const s of [-1, 1]) for (let c = 0; c < cols; c++) {
    const w = 2.4 + hash(i, 1) * 0.6, h = 2.4 + hash(i, 2) * 1.8; house(root, s * (street + 1.3 + c * 3.1), z - hash(i, 3) * 0.4, w, 2.6, h, i, -s * Math.PI / 2); i++;
  }
};
export const ground = (root: THREE.Object3D, col: string, size = 300, z = -40, map?: THREE.Texture) => { const g = new THREE.Mesh(new THREE.PlaneGeometry(size, size), toon(col, map)); g.rotation.x = -Math.PI / 2; g.position.z = z; root.add(g); return g; };
export const cobbles = () => paint(512, 512, (g, w, h) => {
  g.fillStyle = "#8a7c68"; g.fillRect(0, 0, w, h);
  const n = 16, cs = w / n;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const v = hash(r * 31 + c, 2); g.fillStyle = `rgb(${176 + v * 26},${164 + v * 22},${140 + v * 18})`; g.beginPath(); g.roundRect(c * cs + ((r % 2) * cs) / 2 + 2, r * cs + 2, cs - 4, cs - 4, 7); g.fill(); }
}, 90, 90);
export const grassTex = () => paint(256, 256, (g, w, h) => { g.fillStyle = "#5aa84a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${40 + hash(i, 1) * 40},${120 + hash(i, 2) * 60},${40 + hash(i, 3) * 30},0.5)`; g.fillRect(hash(i, 4) * w, hash(i, 5) * h, 2, 6 + hash(i, 6) * 6); } }, 40, 40);
/** round-crowned tree */
export const tree = (root: THREE.Object3D, x: number, z: number, s = 1, col = "#3a8a3a") => {
  const t = new THREE.Group(), leaf = toon(col);
  t.add(box(0.4, 2.4, 0.4, toon("#5a3a22"), 0, 0, 0));
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1.1 + hash(i, x) * 0.5, 14, 10), leaf); b.position.set((hash(i, 1 + x) - 0.5) * 1.8, 2.8 + hash(i, 2 + z) * 1.0, (hash(i, 3) - 0.5) * 1.4); t.add(b); }
  t.position.set(x, 0, z); t.scale.setScalar(s); root.add(t); return t;
};
export { box, toon, glowDisc, hash, paint };
