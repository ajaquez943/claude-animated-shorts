// Scenes for "What If You Were Jynxzi for a Day?" (Crazy Theory #16), ~42 s. A fan-made what-if: "you" are our own
// cartoon character (not his likeness) in a messy streamer room. The shooter on screen is an original drawing, no real
// game art, no logos. Characters use rig v2. Times are voice seconds.
import * as THREE from "three";
import { backdrop, camLerp, ease, ramp, Card } from "../no-pain/kit";
import { Cam2, Set2 } from "../pirate/sets";
import { hash, toon } from "../satoshi/kit";
import { Look, rbox } from "../satoshi/rig";
import { makePerson2, Rig2 } from "../satoshi/rig2";
import { glow, FNT } from "../satoshi/props3d";
import { KIDS, bb } from "../school/scenes";
import { city, clouds, poster, pottedPlant, rug, shelf, streetLamp, tree, wallClock } from "../ai-jobs/decor";

type V3 = [number, number, number];
const cam = (pos: V3, look: V3, fov = 46, focus?: number, cInf = 0.6): Cam2 => ({ pos, look, fov, focus, cInf });
const pop = (T: number, at: number, d = 0.35) => { const k = Math.max(0, Math.min(1, (T - at) / d)); return k <= 0 ? 0 : k >= 1 ? 1 : ease(k) + 0.25 * Math.sin(k * Math.PI) * (1 - k) * 2; };
const INK = "#16121a";
export const YOU: Look = { top: "#4a4e5a", pants: "#2a2c34", shoes: "#f0ece4", sole: "#ffffff", skin: "#e0b48c", hair: "#2a1a10", hairStyle: "short" };
const DRIVER: Look = { top: "#ff3a3a", pants: "#2a2a34", shoes: "#2a2a2e", skin: "#c88a5a", hair: "#141414", hairStyle: "short" };

// ---------------------------------------------------------------- screens (all original drawings)
const W = 1280, H = 720;
const shooter = (g: CanvasRenderingContext2D, T: number, intense = 0) => {
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#3a5a8a"); sky.addColorStop(1, "#c8a070"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // a corridor in perspective
  const vx = 640 + Math.sin(T * 0.8) * 60, vy = 330;
  g.fillStyle = "#8a7a6a"; g.beginPath(); g.moveTo(0, 0); g.lineTo(vx - 120, vy - 90); g.lineTo(vx - 120, vy + 90); g.lineTo(0, H); g.fill();
  g.fillStyle = "#7a6a5a"; g.beginPath(); g.moveTo(W, 0); g.lineTo(vx + 120, vy - 90); g.lineTo(vx + 120, vy + 90); g.lineTo(W, H); g.fill();
  g.fillStyle = "#5a5048"; g.beginPath(); g.moveTo(0, H); g.lineTo(vx - 120, vy + 90); g.lineTo(vx + 120, vy + 90); g.lineTo(W, H); g.fill();
  g.fillStyle = "#2a2a3a"; g.fillRect(vx - 120, vy - 90, 240, 180);
  // boarded windows + barricade
  g.strokeStyle = "#c89a5a"; g.lineWidth = 14; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(vx - 110, vy - 60 + i * 50); g.lineTo(vx + 110, vy - 40 + i * 50); g.stroke(); }
  // enemies: blocky armoured silhouettes popping out
  for (let i = 0; i < 2; i++) {
    const ph = (T * 0.9 + i * 0.5) % 2; if (ph > 1.3) continue;
    const ex = vx - 60 + i * 120 + Math.sin(T * 3 + i) * 20, ey = vy + 20, s = 1 + i * 0.2;
    g.fillStyle = "#ff7a2a"; g.fillRect(ex - 18 * s, ey - 60 * s, 36 * s, 60 * s); g.fillStyle = "#2a2a2a"; g.beginPath(); g.arc(ex, ey - 72 * s, 15 * s, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#ff3a3a"; g.fillRect(ex - 22 * s, ey - 92 * s, 44 * s, 6 * s);
  }
  // your gun (first person) with muzzle flash
  const fire = Math.sin(T * 22) > 0.3 && (intense > 0 || Math.sin(T * 2.3) > 0);
  g.fillStyle = "#2a2c34"; g.beginPath(); g.moveTo(820, H); g.lineTo(900, 470); g.lineTo(980, 470); g.lineTo(1060, H); g.fill();
  g.fillStyle = "#4a4e5a"; g.fillRect(890, 440, 110, 50);
  if (fire) { g.fillStyle = "#ffe27a"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2, r = k % 2 ? 30 : 70; g.lineTo(945 + Math.cos(a) * r, 420 + Math.sin(a) * r); } g.fill(); }
  // crosshair + hit marker
  g.strokeStyle = "#5aff7a"; g.lineWidth = 5; g.beginPath(); g.moveTo(620, 360); g.lineTo(605, 360); g.moveTo(660, 360); g.lineTo(675, 360); g.moveTo(640, 340); g.lineTo(640, 325); g.moveTo(640, 380); g.lineTo(640, 395); g.stroke();
  if (fire && Math.sin(T * 5) > 0.5) { g.strokeStyle = "#ffffff"; g.lineWidth = 6; g.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.moveTo(640 + a * 12, 360 + b * 12); g.lineTo(640 + a * 26, 360 + b * 26); } g.stroke(); }
  // HUD
  g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(30, 620, 300, 70); g.fillStyle = "#5aff7a"; g.fillRect(40, 640, 220 - (T * 7 % 120), 30);
  g.fillStyle = "#ffffff"; g.font = `900 54px ${FNT}`; g.textAlign = "right"; g.fillText(`${30 - (Math.floor(T * 8) % 30)}/90`, 1240, 680);
  g.textAlign = "left"; g.font = `800 30px ${FNT}`;
  ["YOU  \u25B8  enemy_42", "YOU  \u25B8  sniperX", "teammate  \u25B8  enemy_9"].forEach((t, i) => { g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(860, 30 + i * 44, 390, 38); g.fillStyle = i < 2 ? "#ffd23a" : "#ffffff"; g.fillText(t, 875, 60 + i * 44); });
  if (intense > 0) { g.fillStyle = `rgba(255,40,40,${0.25 * intense})`; g.fillRect(0, 0, W, H); }
};
const chessBoard = (g: CanvasRenderingContext2D, T: number, t0: number) => {
  g.fillStyle = "#2a2e3a"; g.fillRect(0, 0, W, H);
  const s = 78, x0 = 640 - s * 4, y0 = 50;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = (r + c) % 2 ? "#7a9a5a" : "#eef0d8"; g.fillRect(x0 + c * s, y0 + r * s, s, s); }
  // pieces as round tokens with letters (no font glyph dependence)
  const piece = (c: number, r: number, white: boolean, l: string) => {
    const x = x0 + c * s + s / 2, y = y0 + r * s + s / 2;
    g.fillStyle = white ? "#ffffff" : "#1a1a22"; g.strokeStyle = white ? "#1a1a22" : "#ffffff"; g.lineWidth = 4; g.beginPath(); g.arc(x, y, s * 0.36, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = white ? "#1a1a22" : "#ffffff"; g.font = `900 34px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(l, x, y + 2);
  };
  const back = ["R", "N", "B", "Q", "K", "B", "N", "R"];
  back.forEach((l, c) => { piece(c, 0, false, l); piece(c, 7, true, l); });
  const k = ease(Math.max(0, Math.min(1, (T - t0 - 0.6) / 0.5)));
  for (let c = 0; c < 8; c++) { piece(c, 1, false, "P"); if (c !== 4) piece(c, 6, true, "P"); }
  piece(4, 6 - 2 * k, true, "P");
  g.textBaseline = "alphabetic";
};
const dashboard = (g: CanvasRenderingContext2D, k: number) => {
  g.fillStyle = "#141822"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#ffffff"; g.font = `900 52px ${FNT}`; g.textAlign = "center"; g.fillText("STREAM SUMMARY", 640, 110);
  g.font = `700 36px ${FNT}`; g.fillStyle = "#9aa4c0"; g.fillText("Live for 8:02:11   \u2022   Peak 51,240 viewers", 640, 170);
  const v = Math.round(20000 * ease(Math.min(1, k)));
  g.fillStyle = "#5aff7a"; g.font = `900 190px ${FNT}`; g.fillText(`$${v.toLocaleString("en-US")}`, 640, 420);
  g.fillStyle = "#9aa4c0"; g.font = `700 34px ${FNT}`; g.fillText("Subs  \u2022  Donations  \u2022  Ads", 640, 500);
  g.fillStyle = "#2a3040"; g.fillRect(140, 560, 1000, 30); g.fillStyle = "#5aff7a"; g.fillRect(140, 560, 1000 * Math.min(1, k), 30);
};
const button = (g: CanvasRenderingContext2D, txt: string, col: string, press: number) => {
  g.fillStyle = "#141822"; g.fillRect(0, 0, W, H);
  const s = 1 - 0.08 * press;
  g.save(); g.translate(640, 360); g.scale(s, s);
  g.fillStyle = col; g.beginPath(); g.roundRect(-330, -110, 660, 220, 60); g.fill();
  g.fillStyle = "#ffffff"; g.font = `900 110px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, 8);
  g.restore(); g.textBaseline = "alphabetic";
  // cursor
  g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(700, 400); g.lineTo(700, 470); g.lineTo(718, 452); g.lineTo(732, 482); g.lineTo(744, 476); g.lineTo(730, 446); g.lineTo(756, 446); g.closePath(); g.fill(); g.stroke();
};
const MSGS: [string, string][] = [["tacoking", "W STREAM"], ["nightowl", "LETS GOOO"], ["gg_ez", "CHESS??"], ["big_mike", "first"], ["user4421", "W"], ["pixelpup", "LMAOOO"], ["sniperX", "clip that"], ["froggo", "HE'S EATING"], ["luna", "wings look fire"], ["zed", "MY EARS"], ["coolkid", "bro screamed"], ["max", "+1 sub"], ["kai", "GG"], ["ana", "W W W"]];
const UCOL = ["#ff6a6a", "#5ad8ff", "#ffd23a", "#8aff6a", "#d88aff", "#ff9a3a"];
const chat = (g: CanvasRenderingContext2D, T: number, speed: number) => {
  g.fillStyle = "#18161e"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#26222e"; g.fillRect(0, 0, W, 90); g.fillStyle = "#ffffff"; g.font = `900 46px ${FNT}`; g.textAlign = "left"; g.fillText("STREAM CHAT", 40, 62);
  const off = T * speed; const first = Math.floor(off);
  for (let i = 0; i < 9; i++) {
    const n = first + i, [u, m] = MSGS[(n * 7) % MSGS.length], y = 160 + (i - (off - first)) * 66;
    if (y < 110 || y > 700) continue;
    g.font = `900 40px ${FNT}`; g.fillStyle = UCOL[n % UCOL.length]; g.fillText(u + ":", 40, y); const w = g.measureText(u + ": ").width;
    g.fillStyle = "#ffffff"; g.font = `800 40px ${FNT}`; g.fillText(m, 40 + w, y);
  }
};
const wallpaper = (g: CanvasRenderingContext2D, hue: number) => {
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, `hsl(${hue},80%,45%)`); gr.addColorStop(1, `hsl(${hue + 60},80%,30%)`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
};

// ---------------------------------------------------------------- props
const can = (i: number) => {
  const g = new THREE.Group(); const cols = ["#3ad86a", "#ff3a6a", "#3a8aff", "#ffd23a", "#ffffff", "#ff8a2a"];
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.12, 14), toon(cols[i % cols.length])); b.position.y = 0.06; g.add(b);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.0335, 0.0335, 0.03, 14), toon(INK)); st.position.y = 0.065; g.add(st);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.033, 0.01, 14), toon("#c8ccd6")); top.position.y = 0.125; g.add(top);
  return g;
};
const headset = () => {
  const g = new THREE.Group(), blk = toon("#1a1a22"), red = toon("#ff2a3a");
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.016, 8, 28, Math.PI), blk); g.add(band);
  const pad = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.009, 6, 20, Math.PI * 0.5), red); pad.rotation.z = Math.PI * 0.25; g.add(pad);
  const cups = [-1, 1].map((s) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 20), blk); c.rotation.z = Math.PI / 2; c.position.set(s * 0.155, -0.01, 0); g.add(c); const r = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.007, 6, 20), red); r.rotation.y = Math.PI / 2; r.position.set(s * 0.182, -0.01, 0); g.add(r); return c; });
  const lightM = new THREE.MeshBasicMaterial({ color: "#3a3a44" });
  const light = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), lightM); light.position.set(-0.186, -0.01, 0); light.scale.x = 0.5; g.add(light);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), blk); boom.rotation.x = Math.PI / 2; boom.rotation.y = 0.35; boom.position.set(-0.13, -0.06, 0.08); g.add(boom);
  const mic = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), blk); mic.position.set(-0.1, -0.06, 0.155); g.add(mic);
  void cups;
  return { g, light: lightM };
};
const neon = (txt: string) => {
  const c = new Card(1.5, { dw: 900, dh: 240, ax: 450, ay: 120, res: 0.8 });
  c.draw(txt, (g) => { g.font = `italic 900 170px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#ff3aa8"; g.lineWidth = 26; g.strokeText(txt, 450, 125); g.strokeStyle = "#ffd0f0"; g.lineWidth = 7; g.strokeText(txt, 450, 125); });
  c.tint(1.6, 1.6, 1.6);
  return c;
};
const stinkCard = () => { const c = new Card(0.35, { dw: 200, dh: 300, ax: 100, ay: 290, res: 0.8, soft: true }); c.draw("s", (g) => { g.strokeStyle = "#7ad84a"; g.lineWidth = 16; g.lineCap = "round"; for (let i = 0; i < 3; i++) { g.beginPath(); for (let y = 280; y > 20; y -= 10) g.lineTo(50 + i * 50 + Math.sin(y / 30 + i) * 18, y); g.stroke(); } }); return c; };

// ---------------------------------------------------------------- the room
export type RoomTimes = {
  WIDE: number; SMELL: number; DIRTY: number; CANS: number; CARRY: number; N03: number; RB: number; HRS: number; N04: number; FIFTY: number; CHESS: number;
  N05: number; WINGS: number; CHAT: number; N06: number; SCREAM: number; OUT: number; N07: number; END: number; N08: number; MONEY: number; ONE: number;
  N09: number; TUE: number; N10: number; T1: number;
};
export const roomSet = (K: RoomTimes): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#6ab8ff", "#d8f0ff"));
  const wallM = toon("#2a2440"), floorM = toon("#5a4a58");
  const fl = rbox(6.2, 0.1, 6.4, floorM, 0.01); fl.position.set(0, -0.05, 0.4); root.add(fl);
  root.add(rug(2.6, 1.8, "#3a2a5a", "#6a3aa8"));
  const back = rbox(6.2, 2.9, 0.15, wallM, 0.01); back.position.set(0, 1.45, -2.6); root.add(back);
  // left wall with a window
  for (const [z0, z1] of [[-2.6, -0.6], [0.9, 3.6]]) { const w = rbox(0.15, 2.9, z1 - z0, wallM, 0.01); w.position.set(-3.05, 1.45, (z0 + z1) / 2); root.add(w); }
  for (const [y0, y1] of [[0, 1.0], [2.2, 2.9]]) { const w = rbox(0.15, y1 - y0, 1.5, wallM, 0.01); w.position.set(-3.05, (y0 + y1) / 2, 0.15); root.add(w); }
  const fr = rbox(0.12, 0.05, 1.5, toon("#ffffff"), 0.01); fr.position.set(-3.02, 1.6, 0.15); root.add(fr);
  const outside = new THREE.Group(); outside.position.set(-9, 0, 0.15); outside.rotation.y = Math.PI / 2; root.add(outside); city(outside, -2, 14, 10, -3); clouds(outside, -8, 6, 16, 4);
  const skyM = new THREE.MeshBasicMaterial({ color: "#8ad0ff" }); const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), skyM); sky.position.set(-22, 4, 0.15); sky.rotation.y = Math.PI / 2; root.add(sky);
  // right wall with the door
  for (const [z0, z1] of [[-2.6, 0.82], [1.78, 3.6]]) { const w = rbox(0.15, 2.9, z1 - z0, wallM, 0.01); w.position.set(3.05, 1.45, (z0 + z1) / 2); root.add(w); }
  const lintel = rbox(0.15, 0.8, 0.96, wallM, 0.01); lintel.position.set(3.05, 2.5, 1.3); root.add(lintel);
  const doorPivot = new THREE.Group(); doorPivot.position.set(3.0, 0, 0.82); root.add(doorPivot);
  const door = rbox(0.06, 2.1, 0.95, toon("#ffffff"), 0.02); door.position.set(0, 1.05, 0.475); doorPivot.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), toon("#c8ccd6")); knob.position.set(-0.05, 1.0, 0.85); doorPivot.add(knob);
  const front = rbox(6.2, 2.9, 0.15, wallM, 0.01); front.position.set(0, 1.45, 3.6); root.add(front);
  const closet = rbox(1.6, 2.2, 0.5, toon("#3a3458"), 0.03); closet.position.set(-1.4, 1.1, 3.3); root.add(closet);
  for (const sx of [-0.2, 0.2]) { const hd = rbox(0.03, 0.2, 0.03, toon("#c8ccd6"), 0.01); hd.position.set(-1.4 + sx, 1.1, 3.04); root.add(hd); }
  { const p = poster(0.7, "W", "#ffd23a", "#16121a", "star"); p.mesh.position.set(0.6, 1.7, 3.52); p.mesh.rotation.y = Math.PI; root.add(p.mesh); }
  const ceil = rbox(6.4, 0.1, 6.6, toon("#221e34"), 0.01); ceil.position.set(0, 2.95, 0.4); root.add(ceil);
  // RGB strips along the top of the walls (hue cycles)
  const rgbM = new THREE.MeshBasicMaterial({ color: "#ff3aa8" });
  const s1 = rbox(6.0, 0.04, 0.04, rgbM, 0.01); s1.position.set(0, 2.8, -2.5); root.add(s1);
  const s2 = rbox(0.04, 0.04, 6.0, rgbM, 0.01); s2.position.set(-2.95, 2.8, 0.4); root.add(s2);
  const s3 = rbox(6.0, 0.04, 0.04, rgbM, 0.01); s3.position.set(0, 0.06, -2.5); root.add(s3);
  const s4 = rbox(6.0, 0.04, 0.04, rgbM, 0.01); s4.position.set(0, 2.8, 3.5); root.add(s4);
  const rgbL = new THREE.PointLight("#ff3aa8", 6, 7, 1.4); rgbL.position.set(0, 2.7, -2.4); root.add(rgbL);
  const rgbL2 = new THREE.PointLight("#3ad8ff", 4, 7, 1.4); rgbL2.position.set(-2.2, 2.4, 0.5); root.add(rgbL2);
  // desk, chair, monitors, mic, neon sign
  const desk = rbox(2.4, 0.06, 0.85, toon("#1a1a22"), 0.02); desk.position.set(0, 0.76, -2.1); root.add(desk);
  for (const sx of [-1, 1]) { const l = rbox(0.06, 0.74, 0.75, toon("#2a2a34"), 0.01); l.position.set(sx * 1.1, 0.37, -2.1); root.add(l); }
  const deskStrip = rbox(2.4, 0.02, 0.02, rgbM, 0.005); deskStrip.position.set(0, 0.73, -1.68); root.add(deskStrip);
  const kb = rbox(0.5, 0.025, 0.16, toon("#2a2a34"), 0.008); kb.position.set(0, 0.79, -1.82); root.add(kb);
  const kbg = rbox(0.47, 0.006, 0.13, rgbM, 0.003); kbg.position.set(0, 0.805, -1.82); root.add(kbg);
  const mouse = rbox(0.06, 0.03, 0.1, toon("#1a1a22"), 0.015); mouse.position.set(0.42, 0.79, -1.8); root.add(mouse);
  const pad = rbox(0.4, 0.005, 0.3, toon("#3a2a5a"), 0.002); pad.position.set(0.42, 0.765, -1.8); root.add(pad);
  const screens = [[-1.02, 0.4], [0, 0], [1.02, -0.4]].map(([x, ry], i) => {
    const grp = new THREE.Group(); grp.position.set(x, 1.22, -2.3 + Math.abs(x) * 0.12); grp.rotation.y = ry; root.add(grp);
    const bez = rbox(i === 1 ? 1.06 : 0.94, i === 1 ? 0.62 : 0.56, 0.05, toon("#0e0e14"), 0.02); bez.position.z = -0.03; grp.add(bez);
    const st = rbox(0.06, 0.4, 0.06, toon("#1a1a22"), 0.01); st.position.set(0, -0.42, -0.06); grp.add(st);
    const c = new Card(i === 1 ? 1.0 : 0.88, { dw: W, dh: H, ax: W / 2, ay: H / 2, res: 0.55 }); c.mesh.position.z = 0.0; grp.add(c.mesh); c.tint(1.25, 1.25, 1.25);
    return c;
  });
  const webcam = rbox(0.1, 0.05, 0.05, toon("#1a1a22"), 0.02); webcam.position.set(0, 1.58, -2.3); root.add(webcam);
  const camLed = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: "#3a3a44" })); camLed.position.set(0.03, 1.58, -2.27); root.add(camLed);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 6), toon("#1a1a22")); arm.position.set(-0.65, 1.15, -1.95); arm.rotation.set(0.6, 0, -0.5); root.add(arm);
  const mic = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.09, 6, 12), toon("#2a2a34")); mic.position.set(-0.45, 1.3, -1.72); mic.rotation.x = 0.9; root.add(mic);
  const sign = neon("JYNXZI"); sign.mesh.position.set(0, 2.25, -2.5); root.add(sign.mesh);
  const chairG = new THREE.Group(); chairG.position.set(0, 0, -1.2); root.add(chairG);
  { const red = toon("#e8263a"), blk = toon("#1a1a22");
    const seat = rbox(0.55, 0.1, 0.52, blk, 0.04); seat.position.y = 0.45; chairG.add(seat);
    const bk = rbox(0.55, 0.85, 0.1, blk, 0.05); bk.position.set(0, 0.95, 0.27); bk.rotation.x = -0.12; chairG.add(bk);
    const st = rbox(0.2, 0.6, 0.11, red, 0.03); st.position.set(0, 1.0, 0.26); st.rotation.x = -0.12; chairG.add(st);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 8), toon("#8a8a94")); post.position.y = 0.22; chairG.add(post);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const l = rbox(0.3, 0.04, 0.05, blk, 0.015); l.position.set(Math.cos(a) * 0.15, 0.05, Math.sin(a) * 0.15); l.rotation.y = -a; chairG.add(l); } }
  // bed (left), nightstand, shelves, posters
  const bed = new THREE.Group(); bed.position.set(-2.05, 0, 0.6); root.add(bed);
  { const bf = rbox(1.3, 0.3, 2.1, toon("#2a2a34"), 0.04); bf.position.y = 0.2; bed.add(bf);
    const mat = rbox(1.22, 0.16, 2.0, toon("#e8e4dc"), 0.06); mat.position.y = 0.42; bed.add(mat);
    const blanket = rbox(1.26, 0.09, 1.2, toon("#3a8aff"), 0.04); blanket.position.set(0.05, 0.53, 0.35); blanket.rotation.y = 0.12; bed.add(blanket);
    const pil = rbox(0.55, 0.12, 0.32, toon("#ffffff"), 0.06); pil.position.set(0, 0.56, -0.78); bed.add(pil); }
  const sh = shelf(1.2); sh.position.set(1.8, 1.75, -2.45); root.add(sh);
  const clk = wallClock(0.22); clk.position.set(1.75, 2.3, -2.5); root.add(clk);
  ([["GG", "#ff3a6a", "bolt"], ["NO SLEEP", "#3a8aff", "star"]] as const).forEach(([t, c, ic], i) => { const p = poster(0.6, t, c, "#ffffff", ic); p.mesh.position.set(-2.95, 1.9, -1.7 + i * 2.4); p.mesh.rotation.y = Math.PI / 2; root.add(p.mesh); });
  const pp = pottedPlant(0.9, "#3a8aff"); pp.position.set(2.5, 0, -2.2); root.add(pp);
  // the mess: cans everywhere, pizza boxes, clothes, a trash bag, stink + flies
  const cans: THREE.Group[] = [];
  for (let i = 0; i < 110; i++) {
    const c = can(i); let x = -2.7 + hash(i, 1) * 5.4, z = -1.6 + hash(i, 2) * 4.6;
    if (i >= 64) { x = -1.0 + hash(i, 1) * 2.0; z = 0.2 + hash(i, 2) * 1.6; }
    if (Math.abs(x) < 0.45 && z < -0.5 && z > -1.7) x += 0.9;
    c.position.set(x, 0, z); if (hash(i, 3) < 0.55) { c.rotation.z = Math.PI / 2; c.rotation.y = hash(i, 4) * 6; c.position.y = 0.033; } root.add(c); cans.push(c);
  }
  for (let i = 0; i < 7; i++) { const c = can(i + 3); c.position.set(-0.95 + i * 0.3 + hash(i, 9) * 0.1, 0.79, -1.85 - hash(i, 8) * 0.25); if (i === 3) c.position.x = 0.75; root.add(c); }
  for (const [x, z, ry] of [[-0.9, 1.6, 0.3], [-0.6, 1.9, 1.0], [1.4, 0.2, -0.4]]) { const pb = rbox(0.42, 0.05, 0.42, toon("#e8c89a"), 0.01); pb.position.set(x, 0.025 + (z > 1.8 ? 0.05 : 0), z); pb.rotation.y = ry; root.add(pb); }
  for (const [x, z, c] of [[-1.1, 1.1, "#3a8aff"], [1.0, 1.0, "#ff6a3a"], [0.6, -0.3, "#2ec88a"], [-1.3, -1.0, "#7a5aff"], [2.2, 0.4, "#ffd23a"]] as [number, number, string][]) { const cl = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10), toon(c)); cl.scale.set(1.3, 0.3, 1.0); cl.position.set(x, 0.06, z); root.add(cl); }
  const bag = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), toon("#1a1a22")); bag.scale.set(1, 1.2, 1); bag.position.set(2.5, 0.32, 2.3); root.add(bag);
  const stinks = [[-1.0, 1.3], [1.1, 1.0], [-0.7, 1.8], [0.5, -0.2]].map(([x, z], i) => { const c = stinkCard(); root.add(c.mesh); return { c, x, z, i }; });
  const flies = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), new THREE.MeshBasicMaterial({ color: "#0a0a0e" })); root.add(m); return { m, i }; });
  // floating viewer counter
  const viewers = new Card(0.85, { dw: 700, dh: 160, ax: 350, ay: 80, res: 0.7 }); viewers.mesh.position.set(0.25, 1.92, -2.0); root.add(viewers.mesh);
  // wings: a bucket on the desk, one in your hand, bones on a plate
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.18, 16), toon("#ff3a3a")); bucket.position.set(0.7, 0.88, -1.95); root.add(bucket);
  const bucketTop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), toon("#c8642a")); bucketTop.scale.y = 0.4; bucketTop.position.set(0.7, 0.97, -1.95); root.add(bucketTop);
  const bones = Array.from({ length: 6 }, (_, i) => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.06, 4, 8), toon("#f4ead8")); b.rotation.z = Math.PI / 2; b.rotation.y = i; b.position.set(-0.55 + (i % 3) * 0.05, 0.79 + Math.floor(i / 3) * 0.02, -1.8 + (i % 2) * 0.04); root.add(b); return b; });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.01, 18), toon("#ffffff")); plate.position.set(-0.52, 0.775, -1.8); root.add(plate);
  const bagHand = rbox(0.3, 0.26, 0.2, toon("#e8263a"), 0.03); bagHand.position.set(0, -0.12, 0.1);
  // people
  const you = makePerson2(YOU); root.add(you.root);
  const hs = headset(); hs.g.position.set(0, 0.02, -0.005); you.head.add(hs.g);
  const hsDesk = headset(); hsDesk.g.position.set(0.6, 0.93, -1.8); hsDesk.g.rotation.set(0.15, -0.5, 0); root.add(hsDesk.g);
  const wing = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.05, 6, 10), toon("#c8642a")); wing.position.set(0, -0.03, 0.04); wing.rotation.x = 1.2; you.hand.add(wing);
  const driver = makePerson2(DRIVER); driver.root.position.set(3.15, 0, 1.4); driver.root.rotation.y = -1.22; root.add(driver.root);
  const dBag = bagHand.clone(); driver.hand.add(dBag);
  you.hand.add(bagHand);
  // lights
  const key = new THREE.DirectionalLight("#fff0dc", 1.6); key.position.set(-6, 5, 1); root.add(key);
  const hemi = new THREE.HemisphereLight("#d8e0ff", "#5a4a58", 1.0); root.add(hemi);
  const monL = new THREE.PointLight("#9ad8ff", 3, 3.5, 1.4); monL.position.set(0, 1.25, -1.8); root.add(monL);
  const fill = new THREE.PointLight("#ffffff", 2.2, 8, 1.2); fill.position.set(1, 2.5, 2.5); root.add(fill);
  const lamp = new THREE.PointLight("#ffd8a8", 0, 2.2, 1.2); lamp.position.set(0.85, 1.2, -1.45); root.add(lamp);

  const lie = (r: Rig2) => { r.root.position.set(-2.05, 0.64, 1.5); r.root.rotation.set(-Math.PI / 2, 0, 0); };
  return {
    root, light: "day", bg: "#6ab8ff",
    update: (t, T) => {
      const night = T > K.N06 - 0.2, dark = T > K.N09 + 0.6;
      // the day: bright morning -> evening -> night; lights off at bed time
      skyM.color.set(T < K.N05 ? "#8ad0ff" : !night ? "#ffb070" : "#141a3a");
      key.intensity = night ? 0.45 : 1.6; hemi.intensity = dark ? 0.55 : night ? 1.0 : 1.3; fill.intensity = dark ? 0.6 : night ? 2.0 : 3.0;
      const hue = (T * 40) % 360; rgbM.color.setHSL(hue / 360, 1, 0.55).multiplyScalar(dark ? 0.6 : 1.6); const lh = (300 + 40 * Math.sin(T * 0.9)) / 360; rgbL.color.setHSL(lh, 0.9, 0.6); rgbL2.color.setHSL(lh - 0.08, 0.9, 0.6);
      rgbL.intensity = dark ? 2.5 : 2.2; monL.intensity = T > K.N03 - 0.3 && T < K.N09 ? 0.9 : 0;
      clk.children[2].rotation.z = -T * (T > K.HRS && T < K.N04 ? 3 : T > K.N07 && T < K.END ? 6 : 0.02) - 0.8; clk.children[3].rotation.z = -T * (T > K.HRS && T < K.N04 ? 36 : T > K.N07 && T < K.END ? 72 : 0.3) + 2.2;
      // where you are
      const atDesk = (T >= K.N03 && T < K.WINGS) || (T >= K.CHAT && T < K.N09);
      const live = T > K.N04 + 0.6 && T < K.END + 0.45;
      hs.g.visible = T >= K.N03 && T < K.N09; hsDesk.g.visible = !hs.g.visible;
      hs.light.color.set(live ? "#ff1a2a" : "#3a3a44"); if (live) hs.light.color.multiplyScalar(2.2 + 0.6 * Math.sin(T * 6));
      hsDesk.light.color.set(T > K.N10 + 1.2 && Math.sin((T - K.N10) * 7) > 0 ? "#ff1a2a" : "#3a3a44"); if (T > K.N10 + 1.2) hsDesk.light.color.multiplyScalar(2.2);
      lamp.intensity = T >= K.N10 && T < K.N10 + 2.0 ? 7 : 0;
      (camLed.material as THREE.MeshBasicMaterial).color.set(live ? "#ff1a2a" : "#3a3a44");
      bagHand.visible = T > K.WINGS + 1.0 && T < K.CHAT; dBag.visible = T < K.WINGS + 1.0;
      wing.visible = T >= K.CHAT && T < K.N06; bucket.visible = bucketTop.visible = T >= K.CHAT; plate.visible = T >= K.CHAT;
      bones.forEach((b, i) => (b.visible = T > K.CHAT + 0.4 + i * 0.35));
      doorPivot.rotation.y = T > K.WINGS && T < K.CHAT ? -ease(ramp(T, K.WINGS, K.WINGS + 0.5)) * 1.4 : 0;
      driver.root.visible = T > K.WINGS - 0.1 && T < K.CHAT;
      driver.root.position.x = THREE.MathUtils.lerp(3.7, 3.15, ease(ramp(T, K.WINGS + 0.15, K.WINGS + 0.6)));
      driver.pose({ T, reach: T > K.WINGS + 0.55 ? 1 : 0, face: "smile" });
      chairG.rotation.y = T > K.SCREAM && T < K.OUT ? Math.sin((T - K.SCREAM) * 9) * 0.15 : 0;
      if (T < K.SMELL || T >= K.N09) {
        lie(you);
        you.pose({ T, face: T < K.WIDE ? "flat" : T < K.SMELL ? "shock" : "smile", shut: T < 0.7 ? 1 : T >= K.N09 ? ramp(T, K.TUE - 0.4, K.TUE + 0.6) : 0, eyes: T < K.SMELL ? [Math.sin(T * 2.2), 0] : undefined, look: T > K.WIDE && T < K.SMELL ? Math.sin(T * 2) * 0.5 : 0, nod: 0.1 });
      } else if (T < K.CARRY) {
        you.root.rotation.set(0, Math.PI / 2, 0); you.root.position.set(-1.5, 0, 0.6);
        you.pose({ T, sit: 1, seat: 0.55, face: T < K.CANS ? "shock" : "flat", handFace: T < K.CANS ? 1 : 0, brow: "down", look: T > K.DIRTY && T < K.CANS ? -0.4 : 0, nod: T > K.CANS ? 0.25 : 0 });
      } else if (T < K.N03) {
        const k = ramp(T, K.CARRY, K.N03 + 0.2); you.root.position.set(THREE.MathUtils.lerp(-1.4, -0.2, k), 0, THREE.MathUtils.lerp(0.6, -0.6, k)); you.root.rotation.set(0, Math.atan2(1.2, -1.2), 0);
        you.pose({ T, walk: T * 1.5, walkAmt: 1, face: "flat", pocket: 0.6 });
      } else if (atDesk) {
        you.root.position.set(0, 0, -1.2); you.root.rotation.set(0, Math.PI, 0);
        const eating = T >= K.CHAT && T < K.N06, scream = T > K.SCREAM && T < K.OUT, money = T >= K.N08;
        const gaming = (T < K.N04) || (T >= K.N06 && T < K.N07);
        you.pose({
          T, sit: 1, seat: 0.5,
          type: gaming && !scream ? 1 : T > K.CHESS && T < K.N05 ? 0.6 : 0,
          reach: (T > K.N04 + 0.1 && T < K.N04 + 0.7) || (T > K.END - 0.2 && T < K.END + 0.5) ? 0.55 : 0,
          handFace: eating ? 0.55 + 0.45 * Math.max(0, Math.sin(T * 4)) : 0,
          talk: eating ? 0.5 : scream ? 1 : T > K.FIFTY && T < K.N05 ? 0.35 : 0,
          armsUp: scream ? 1 : T > K.END + 0.6 && T < K.N08 ? 0.85 : 0,
          lean: money ? 0.18 : scream ? -0.15 : 0.08,
          face: scream ? "shock" : money && T < K.ONE ? "shock" : money ? "grin" : T > K.N07 && T < K.N08 ? "flat" : eating ? "grin" : T < K.N04 ? "flat" : "smile",
          brow: scream ? "up" : gaming ? "down" : undefined,
          shut: T > K.N07 && T < K.END ? 0.35 : 0,
          eyes: [0, 0],
        });
      } else {
        // at the door
        you.root.position.set(2.2, 0, 1.75); you.root.rotation.set(0, 1.92, 0);
        you.pose({ T, reach: T > K.WINGS + 0.5 ? 0.8 : 0, face: "grin", eyes: [0.2, 0] });
      }
      // screens
      const [left, mid, right] = screens; const q = Math.floor(T * 15);
      if (T < K.N03 - 0.3 || T >= K.N09) mid.draw("off", (g) => { g.fillStyle = "#0a0a10"; g.fillRect(0, 0, W, H); });
      else if (T < K.N04) mid.draw(`sh${q}`, (g) => shooter(g, T));
      else if (T < K.N04 + 0.7) mid.draw(`gl${q}`, (g) => button(g, "GO LIVE", "#e8263a", Math.max(0, Math.sin((T - K.N04) * 9))));
      else if (T < K.N06) mid.draw(`ch${q}`, (g) => chessBoard(g, T, K.CHESS));
      else if (T < K.N07) mid.draw(`sh${q}`, (g) => shooter(g, T, T > K.SCREAM ? 1 : 0));
      else if (T < K.N08) mid.draw(`end${T > K.END ? 1 : 0}`, (g) => button(g, T > K.END ? "ENDED" : "END STREAM", T > K.END ? "#3a3a44" : "#e8263a", 0));
      else mid.draw(`d${q}`, (g) => dashboard(g, ramp(T, K.MONEY - 0.2, K.ONE)));
      if (live) left.draw(`c${q}`, (g) => chat(g, T, T > K.SCREAM && T < K.OUT ? 14 : T > K.CHAT && T < K.N06 ? 6 : 3)); else if (T < K.N09) left.draw(`w${Math.floor(T)}`, (g) => wallpaper(g, 260)); else left.draw("off", (g) => { g.fillStyle = "#0a0a10"; g.fillRect(0, 0, W, H); });
      if (T < K.N09) right.draw(live ? `v${q}` : `w2`, (g) => { if (!live) return wallpaper(g, 180); g.fillStyle = "#141822"; g.fillRect(0, 0, W, H); g.fillStyle = "#ffffff"; g.font = `900 60px ${FNT}`; g.textAlign = "left"; g.fillText("VIEWERS", 60, 100); g.strokeStyle = "#5aff7a"; g.lineWidth = 10; g.beginPath(); for (let x = 0; x <= 1100; x += 20) g.lineTo(80 + x, 620 - Math.min(1, x / 500) * 420 - Math.sin(x / 60 + T) * 20); g.stroke(); });
      else right.draw("off", (g) => { g.fillStyle = "#0a0a10"; g.fillRect(0, 0, W, H); });
      const vN = Math.round(50000 * ease(ramp(T, K.FIFTY - 0.3, K.CHESS)) + (T > K.CHESS ? Math.sin(T * 3) * 300 + (T - K.CHESS) * 40 : 0));
      viewers.mesh.visible = live && T < K.N07; viewers.mesh.scale.setScalar(pop(T, K.N04 + 0.6, 0.35));
      viewers.draw(`${vN}`, (g) => { g.fillStyle = "#e8263a"; g.beginPath(); g.roundRect(0, 10, 700, 140, 70); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(80, 80, 22, 0, Math.PI * 2); g.fill(); g.font = `900 80px ${FNT}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(`LIVE  ${Math.max(0, vN).toLocaleString("en-US")}`, 130, 86); });
      // mess FX
      const showStink = T < K.N03;
      stinks.forEach(({ c, x, z, i }) => { const k = ((T * 0.5 + i * 0.27) % 1); c.mesh.visible = showStink; c.mesh.position.set(x, 0.15 + k * 0.6, z); c.mat.opacity = Math.sin(k * Math.PI) * 0.9; });
      flies.forEach(({ m, i }) => { const a = T * (5 + i) + i * 2, cx = i % 2 ? -1.0 : 1.1, cz = i % 2 ? 1.3 : 1.0; m.position.set(cx + Math.cos(a) * 0.25, 0.4 + Math.sin(a * 1.7) * 0.15, cz + Math.sin(a) * 0.25); m.visible = T < K.N09; });
      // ---------------------------------------------------------------- cameras
      const hp = you.head.getWorldPosition(new THREE.Vector3());
      const shake = T > K.SCREAM && T < K.OUT ? 0.03 : 0, sx = Math.sin(T * 61) * shake, sy = Math.cos(T * 53) * shake;
      let c: Cam2;
      const R = (a: number, b: number) => ease(ramp(T, a, b));
      const bedTop = (a: number, b: number) => camLerp(cam([hp.x, hp.y + 1.05, hp.z + 0.32], [hp.x, hp.y, hp.z + 0.2], 44, 1.05), cam([hp.x, hp.y + 0.92, hp.z + 0.3], [hp.x, hp.y, hp.z + 0.2], 44, 0.95), R(a, b));
      if (T < K.WIDE) c = bedTop(0, K.WIDE);
      else if (T < K.SMELL) c = camLerp(cam([2.4, 2.1, 3.2], [-0.6, 1.1, -1.0], 56, 4.2), cam([2.1, 1.95, 2.8], [-0.6, 1.1, -1.1], 56, 3.8), R(K.WIDE, K.SMELL));
      else if (T < K.DIRTY) c = camLerp(cam([0.1, 1.35, 1.9], [-1.4, 1.05, 0.55], 48, 1.9), cam([-0.1, 1.3, 1.7], [-1.45, 1.1, 0.55], 48, 1.7), R(K.SMELL, K.DIRTY));
      else if (T < K.CANS) c = camLerp(cam([1.6, 1.4, 2.3], [0.6, 0.3, 0.6], 50, 2.2), cam([0.2, 1.35, 2.5], [-0.6, 0.3, 0.6], 50, 2.2), R(K.DIRTY, K.CANS));
      else if (T < K.CARRY) c = camLerp(cam([1.3, 0.22, 2.2], [-0.8, 0.35, 0.2], 52, 2.0), cam([1.0, 0.2, 2.0], [-0.9, 0.4, 0.2], 52, 1.8), R(K.CANS, K.CARRY));
      else if (T < K.N03) c = camLerp(cam([1.7, 1.55, 1.5], [-0.6, 1.0, -0.2], 50, 2.4), cam([1.5, 1.5, 1.2], [-0.4, 1.0, -0.5], 50, 2.2), R(K.CARRY, K.N03));
      else if (T < K.RB) c = camLerp(cam([0.55, 1.5, -0.35], [0, 1.2, -2.3], 50, 1.9), cam([0.45, 1.48, -0.55], [0, 1.2, -2.3], 50, 1.7), R(K.N03, K.RB));
      else if (T < K.HRS) c = camLerp(cam([0.12, 1.25, -1.35], [0, 1.22, -2.3], 44, 0.95), cam([0.1, 1.24, -1.5], [0, 1.22, -2.3], 44, 0.8), R(K.RB, K.HRS));
      else if (T < K.N04) c = camLerp(cam([-1.8, 1.55, -0.4], [0.6, 1.5, -2.1], 52, 2.6), cam([-1.6, 1.5, -0.6], [0.7, 1.55, -2.1], 52, 2.4), R(K.HRS, K.N04));
      else if (T < K.FIFTY) { const a: V3 = [hp.x + 0.62, hp.y + 0.08, hp.z - 0.35], b: V3 = [hp.x + 0.05, hp.y - 0.02, hp.z]; c = camLerp(cam(a, b, 40, 0.55), cam([a[0] - 0.08, a[1], a[2] - 0.03], b, 40, 0.48), R(K.N04, K.FIFTY)); }
      else if (T < K.CHESS) c = camLerp(cam([-0.35, 1.55, -0.3], [0.25, 1.75, -2.1], 50, 1.9), cam([-0.3, 1.52, -0.5], [0.25, 1.75, -2.1], 50, 1.7), R(K.FIFTY, K.CHESS));
      else if (T < K.N05) c = camLerp(cam([0.4, 1.45, -1.0], [0, 1.2, -2.3], 46, 1.4), cam([0.35, 1.42, -1.15], [0, 1.2, -2.3], 46, 1.3), R(K.CHESS, K.N05));
      else if (T < K.WINGS) c = camLerp(cam([0.45, 1.32, -1.95], [0, 1.3, -1.15], 46, 0.9), cam([0.4, 1.32, -1.9], [0, 1.32, -1.15], 46, 0.85), R(K.N05, K.WINGS));
      else if (T < K.CHAT) c = camLerp(cam([1.45, 1.6, 3.4], [2.75, 1.25, 1.45], 50, 2.4), cam([1.6, 1.55, 3.25], [2.75, 1.25, 1.45], 50, 2.2), R(K.WINGS, K.CHAT));
      else if (T < K.N06) c = camLerp(cam([0, 1.55, -2.15], [0, 1.25, -1.2], 54, 0.95), cam([0, 1.55, -2.1], [0, 1.27, -1.2], 50, 0.9), R(K.CHAT, K.N06));
      else if (T < K.SCREAM) c = camLerp(cam([0.55, 1.5, -0.35], [0, 1.2, -2.3], 50, 1.9), cam([0.45, 1.48, -0.55], [0, 1.2, -2.3], 50, 1.7), R(K.N06, K.SCREAM));
      else if (T < K.N07) c = camLerp(cam([0.3 + sx, 1.35 + sy, -1.95], [0, 1.3, -1.2], 50, 0.8), cam([0.25 + sx, 1.35 + sy, -1.9], [0, 1.32, -1.2], 56, 0.75), R(K.SCREAM, K.OUT));
      else if (T < K.END) c = camLerp(cam([-1.8, 1.55, -0.4], [0.6, 1.5, -2.1], 52, 2.6), cam([-1.6, 1.5, -0.6], [0.7, 1.55, -2.1], 52, 2.4), R(K.N07, K.END));
      else if (T < K.N08) { const a: V3 = [hp.x + 0.62, hp.y + 0.08, hp.z - 0.35], b: V3 = [hp.x + 0.05, hp.y - 0.02, hp.z]; c = camLerp(cam(a, b, 40, 0.55), cam([a[0] - 0.08, a[1], a[2] - 0.03], b, 40, 0.48), R(K.END, K.N08)); }
      else if (T < K.MONEY) c = camLerp(cam([0.55, 1.5, -0.35], [0, 1.2, -2.3], 50, 1.9), cam([0.4, 1.45, -0.7], [0, 1.2, -2.3], 50, 1.6), R(K.N08, K.MONEY));
      else if (T < K.ONE) c = camLerp(cam([0.42, 1.42, -0.95], [0.05, 1.22, -2.3], 40, 1.45), cam([0.38, 1.4, -1.05], [0.05, 1.22, -2.3], 40, 1.35), R(K.MONEY, K.ONE));
      else if (T < K.N09) c = camLerp(cam([0.42, 1.32, -1.95], [0, 1.3, -1.15], 46, 0.9), cam([0.36, 1.32, -1.92], [0, 1.32, -1.15], 46, 0.85), R(K.ONE, K.N09));
      else if (T < K.TUE) c = camLerp(cam([2.4, 2.1, 3.2], [-0.8, 0.9, -0.4], 56, 4.2), cam([2.1, 1.95, 2.8], [-1.0, 0.9, -0.2], 56, 3.8), R(K.N09, K.TUE));
      else if (T < K.N10) c = bedTop(K.TUE, K.N10);
      else if (T < K.N10 + 2.0) c = camLerp(cam([1.0, 1.22, -1.25], [0.6, 0.97, -1.82], 36, 0.75), cam([0.92, 1.18, -1.35], [0.6, 0.97, -1.82], 36, 0.62), R(K.N10, K.N10 + 2.0));
      else c = bedTop(K.N10 + 2.0, K.T1 + 2.2);
      stinks.forEach(({ c: cc }) => bb(cc.mesh, c)); bb(viewers.mesh, c);
      return c;
    },
  };
};

// ---------------------------------------------------------------- n06: the scream reaches the whole street
export const outsideSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#0a0e2a", "#2a2a5a"));
  const ground = rbox(60, 0.1, 40, toon("#2a3a2a"), 0.01); ground.position.set(0, -0.05, -5); root.add(ground);
  const road = rbox(60, 0.02, 4, toon("#2a2a30"), 0.005); road.position.set(0, 0.01, 4); root.add(road);
  for (let i = 0; i < 10; i++) { const ln = rbox(1.2, 0.022, 0.12, toon("#ffd23a"), 0.005); ln.position.set(-14 + i * 3.2, 0.015, 4); root.add(ln); }
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), glow("#fff2c8", 1.4)); moon.position.set(8, 12, -30); root.add(moon);
  for (let i = 0; i < 60; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), glow("#ffffff", 1.5)); st.position.set(-30 + hash(i, 1) * 60, 6 + hash(i, 2) * 16, -35); root.add(st); }
  const houses = [[-7, "#5a7aa8"], [0, "#c86a5a"], [7, "#6aa86a"]].map(([x, col], i) => {
    const g = new THREE.Group(); g.position.set(x as number, 0, -2); root.add(g);
    const body = rbox(4.4, 3.4, 4, toon(col as string), 0.04); body.position.y = 1.7; g.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.8, 4), toon("#3a2a2a")); roof.position.y = 4.3; roof.rotation.y = Math.PI / 4; g.add(roof);
    const winM = new THREE.MeshBasicMaterial({ color: "#1a1a2a" });
    const wins = [[-1.1, 2.3], [1.1, 2.3], [-1.1, 0.9]].map(([wx, wy]) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), winM); w.position.set(wx, wy, 2.01); g.add(w); return w; });
    const dr = rbox(0.9, 1.6, 0.06, toon("#3a2a22"), 0.02); dr.position.set(1.1, 0.8, 2.0); g.add(dr);
    void wins;
    return { g, winM, i };
  });
  for (const x of [-11, -3.5, 3.5, 11]) { const tr = tree(1.6, "#2a6a3a"); tr.position.set(x, 0, 0.5); root.add(tr); }
  for (const x of [-5, 5]) { const lp = streetLamp(3.2); lp.position.set(x, 0, 2.2); root.add(lp); }
  const rings = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff3aa8").multiplyScalar(2), transparent: true })); m.position.set(1.1 - 0, 2.3, 0.05); root.add(m); return { m, i }; });
  const word = new Card(3.6, { dw: 900, dh: 300, ax: 450, ay: 150, res: 0.8 }); word.draw("w", (g) => { g.font = `italic 900 230px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = 30; g.strokeText("AAAA!!", 450, 160); g.fillStyle = "#ffd23a"; g.fillText("AAAA!!", 450, 160); }); word.mesh.position.set(0.5, 5.6, 0.5); root.add(word.mesh);
  root.add(new THREE.HemisphereLight("#6a7aff", "#1a2a1a", 0.8));
  const d = new THREE.DirectionalLight("#9ab0ff", 1.2); d.position.set(5, 8, 6); root.add(d);
  return {
    root, light: "day", bg: "#0a0e2a",
    update: (t, T) => {
      const k = T - T0;
      houses.forEach(({ winM, i }) => { const on = i === 1 || k > 0.35 + Math.abs(i - 1) * 0.25; winM.color.set(on ? (i === 1 ? "#ff3aa8" : "#ffe08a") : "#1a1a2a"); if (on) winM.color.multiplyScalar(i === 1 ? 2 : 1.4); });
      rings.forEach(({ m, i }) => { const p = ((k * 1.6 + i * 0.2) % 1); m.scale.setScalar(0.5 + p * 9); (m.material as THREE.MeshBasicMaterial).opacity = 1 - p; m.visible = k > i * 0.08; });
      word.mesh.scale.setScalar(pop(T, T0 + 0.05, 0.3) * (1 + Math.sin(T * 30) * 0.03));
      return camLerp(cam([0.5, 2.8, 16], [0.5, 3.2, -1], 50, 16), cam([0.5, 2.7, 14.5], [0.5, 3.3, -1], 50, 14.5), ease(ramp(T, T0, T1)));
    },
  };
};
void KIDS; void shelf; void Card;
