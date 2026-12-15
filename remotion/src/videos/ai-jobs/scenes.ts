// Scenes for "What If AI Took Every Job It's Better At?" (Crazy Theory #14), about 48 s.
// Full 3D on the Satoshi rig, same cel look as the school episode. Times are voice seconds.
// All robots and characters are original designs; no brands, logos or real people.
import * as THREE from "three";
import { backdrop, camLerp, ease, ramp, Card } from "../no-pain/kit";
import { Cam2, Set2 } from "../pirate/sets";
import { hash, toon } from "../satoshi/kit";
import { Look, Rig, makePerson, rbox } from "../satoshi/rig";
import { chair, glow, mug, FNT } from "../satoshi/props3d";
import { KIDS, TEACHER, bb, classroom, seatPose } from "../school/scenes";
import { awning, bench, building, city, clouds, cooler, deskMug, deskPlant, motes, pendant, poster, pottedPlant, rug, shelf, streetLamp, tree, wallClock } from "./decor";

type V3 = [number, number, number];
const cam = (pos: V3, look: V3, fov = 40, focus?: number, cInf = 2): Cam2 => ({ pos, look, fov, focus, cInf });
const fq = (T: number) => Math.round(T * 30);
const spike = (T: number, at: number, d = 0.3) => (T >= at && T < at + d ? 1 - (T - at) / d : 0);
const pop = (T: number, at: number, d = 0.35) => { const k = Math.max(0, Math.min(1, (T - at) / d)); return k <= 0 ? 0 : k >= 1 ? 1 : 1 + 0.25 * Math.sin(k * Math.PI) * (1 - k) * 2 + (ease(k) - 1); };
const INK = "#16121a", GREEN = "#2ed46a", RED = "#ff3a4a", GOLD = "#ffcf3a", CYAN = "#5af0ff";

// ---------------------------------------------------------------- cast
export const YOU: Look = { top: "#f4f2ec", jacket: "#3e465e", pants: "#2a3346", shoes: "#f0ece4", sole: "#ffffff", skin: "#d8a888", hair: "#141418", hairStyle: "spiky" };
export const YOU_WORK: Look = { top: "#2a6ad8", pants: "#2a5ac8", shoes: "#3a2a22", skin: "#d8a888", hair: "#141418", hairStyle: "spiky" };
export const NURSE: Look = { top: "#2ec8b8", pants: "#2ec8b8", shoes: "#f0ece4", skin: "#c88a5a", hair: "#1a1a1a", hairStyle: "long" };
export const PATIENT: Look = { top: "#a8d0ff", pants: "#a8d0ff", shoes: "#f0ece4", skin: "#f0c8a0", hair: "#8a8a8a", hairStyle: "side", glasses: true };
export const PLUMBER: Look = { top: "#ff6a2a", jacket: "#2a5ad8", pants: "#2a5ad8", shoes: "#3a2a22", skin: "#8a5a3a", hair: "#1a1a1a", hairStyle: "short", build: 1.1 };
export const COACH: Look = { top: "#ff3a4a", jacket: "#ff3a4a", pants: "#2a2a34", shoes: "#f0ece4", sole: "#ffffff", skin: "#f4d0b0", hair: "#c8843a", hairStyle: "short" };
export const WORKERS: Look[] = [
  { top: "#f0ece0", jacket: "#3a6ad8", pants: "#2a2a34", shoes: "#2a2a2e", skin: "#f0c8a0", hair: "#3a2414", hairStyle: "short" },
  { top: "#ffd23a", pants: "#3a3a4a", shoes: "#2a2a2e", skin: "#c88a5a", hair: "#141414", hairStyle: "long" },
  { top: "#f0ece0", jacket: "#c84aa8", pants: "#2a3a4a", shoes: "#2a2a2e", skin: "#e0b08a", hair: "#5a3420", hairStyle: "side", glasses: true },
  { top: "#2ec88a", pants: "#4a3a2e", shoes: "#f0ece4", skin: "#8a5a3a", hair: "#1a1a1a", hairStyle: "spiky" },
  { top: "#ff8ab0", pants: "#2a2a34", shoes: "#f0ece4", skin: "#f0c8a0", hair: "#2a1a10", hairStyle: "long" },
  { top: "#f0ece0", jacket: "#ff7a3a", pants: "#3a3e4a", shoes: "#2a2a2e", skin: "#c88a5a", hair: "#1a1a1a", hairStyle: "short" },
];

// ---------------------------------------------------------------- the robots
type Face = "happy" | "scan" | "error" | "dot" | "sad" | "think";
const drawFace = (g: CanvasRenderingContext2D, f: Face, T: number, col = CYAN) => {
  g.clearRect(0, 0, 400, 300);
  g.fillStyle = "#101a2e"; g.beginPath(); g.roundRect(6, 6, 388, 288, 60); g.fill();
  g.strokeStyle = f === "error" ? RED : col; g.fillStyle = g.strokeStyle; g.lineWidth = 26; g.lineCap = "round";
  const blink = (T * 0.7) % 3 < 0.12;
  if (f === "error") {
    for (const x of [120, 280]) { g.beginPath(); g.moveTo(x - 40, 90); g.lineTo(x + 40, 170); g.moveTo(x + 40, 90); g.lineTo(x - 40, 170); g.stroke(); }
    g.font = `900 46px ${FNT}`; g.textAlign = "center"; g.fillText("ERROR", 200, 245);
  } else if (f === "happy") {
    for (const x of [120, 280]) { g.beginPath(); g.arc(x, 150, 46, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    g.beginPath(); g.arc(200, 190, 50, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  } else if (f === "sad") {
    for (const x of [120, 280]) { g.beginPath(); g.arc(x, 110, 46, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }
    g.beginPath(); g.arc(200, 260, 50, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
  } else if (f === "scan") {
    const y = 80 + ((T * 260) % 150); g.globalAlpha = 0.35; g.fillRect(40, 60, 320, 180); g.globalAlpha = 1; g.fillRect(40, y, 320, 22);
  } else if (f === "think") {
    for (const x of [120, 280]) { g.beginPath(); g.arc(x + 14, 125, 30, 0, Math.PI * 2); g.fill(); }
    for (let i = 0; i < 3; i++) { g.globalAlpha = 0.3 + 0.7 * (Math.floor(T * 4) % 3 === i ? 1 : 0); g.beginPath(); g.arc(150 + i * 50, 220, 14, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
  } else {
    for (const x of [120, 280]) { g.beginPath(); if (blink) { g.moveTo(x - 36, 140); g.lineTo(x + 36, 140); g.stroke(); } else { g.ellipse(x, 140, 34, 46, 0, 0, Math.PI * 2); g.fill(); } }
  }
};
export type BotPose = { T: number; type?: number; face?: Face; tilt?: number; wave?: number; reach?: number; armsUp?: number; look?: number; freeze?: boolean };
export type Bot = { root: THREE.Group; head: THREE.Group; hand: THREE.Group; set: (p: BotPose) => void; extra: THREE.Group };
/** a chunky, friendly office robot (about 1.4 m), facing +z */
export const makeBot = (col = "#3ac8e8", s = 1): Bot => {
  const root = new THREE.Group(), white = toon("#f2f4f8"), dark = toon("#2a3040"), accent = toon(col);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.1, 24), accent); base.position.y = 0.05; root.add(base);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.55, 14), dark); pillar.position.y = 0.37; root.add(pillar);
  const body = new THREE.Group(); body.position.y = 0.66; root.add(body);
  const torso = rbox(0.44, 0.42, 0.3, white, 0.09); torso.position.y = 0.2; body.add(torso);
  const panel = rbox(0.26, 0.16, 0.02, accent, 0.03); panel.position.set(0, 0.22, 0.15); body.add(panel);
  const light = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), glow(CYAN, 2)); light.position.set(0.07, 0.24, 0.165); body.add(light);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.06, 12), dark); neck.position.y = 0.44; body.add(neck);
  const head = new THREE.Group(); head.position.y = 0.6; body.add(head);
  const skull = rbox(0.4, 0.3, 0.3, white, 0.08); head.add(skull);
  const scr = new Card(0.33, { dw: 400, dh: 300, ax: 200, ay: 150, res: 0.6 }); scr.mesh.position.z = 0.152; head.add(scr.mesh); scr.tint(1.3, 1.3, 1.3);
  for (const sx of [-1, 1]) { const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 16), accent); ear.rotation.z = Math.PI / 2; ear.position.x = sx * 0.21; head.add(ear); }
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6), dark); ant.position.y = 0.22; head.add(ant);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), glow(col, 1.8)); bulb.position.y = 0.3; head.add(bulb);
  const arms: THREE.Group[] = [];
  let hand = new THREE.Group();
  for (const sx of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(sx * 0.27, 0.34, 0); body.add(sh); arms.push(sh);
    const j = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), accent); sh.add(j);
    const up = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.34, 10), dark); up.position.y = -0.18; sh.add(up);
    const h = new THREE.Group(); h.position.y = -0.37; sh.add(h);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), white); palm.scale.set(1, 0.8, 0.8); h.add(palm);
    for (const fx of [-1, 1]) { const f = rbox(0.02, 0.06, 0.03, dark, 0.008); f.position.set(fx * 0.03, -0.05, 0); h.add(f); }
    if (sx > 0) hand = h;
  }
  const extra = new THREE.Group(); head.add(extra);
  root.scale.setScalar(s);
  let lastKey = "";
  const set = (p: BotPose) => {
    const T = p.freeze ? 0 : p.T, f = p.face ?? "dot", ty = p.type ?? 0, wv = p.wave ?? 0, re = p.reach ?? 0, up = p.armsUp ?? 0;
    const k = `${f}${f === "dot" || f === "scan" || f === "think" ? fq(T) : ""}`;
    if (k !== lastKey) { lastKey = k; scr.draw(k, (g) => drawFace(g, f, T)); }
    body.rotation.z = (p.tilt ?? 0) * 0.25; head.rotation.y = p.look ?? 0; head.rotation.z = (p.tilt ?? 0) * 0.3;
    body.position.y = 0.66 + (p.freeze ? 0 : Math.sin(T * 2.2) * 0.008);
    arms.forEach((a, i) => {
      const sx = i ? 1 : -1, tp = Math.sin(T * 26 + i * Math.PI) * 0.12 * ty;
      a.rotation.x = -1.25 * ty + tp - (i ? re * 1.4 : 0) - up * 2.7 - (i ? wv * 2.6 : 0);
      a.rotation.z = sx * (0.12 + 0.2 * up + (i ? wv * (0.4 + 0.3 * Math.sin(T * 12)) : 0));
    });
  };
  set({ T: 0 });
  return { root, head, hand, set, extra };
};

/** the little helper robot (the callback): a round body on one wheel with one big eye. About 0.55 m. */
export type Helper = { root: THREE.Group; hand: THREE.Group; set: (p: { T: number; face?: Face; tilt?: number; hop?: number; reach?: number; spin?: number }) => void };
export const makeHelper = (): Helper => {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const shell = toon("#ffb020"), dark = toon("#2a3040");
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.03, 10, 20), dark); wheel.position.y = 0.1; wheel.rotation.y = Math.PI / 2; root.add(wheel);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 20), shell); ball.position.y = 0.36; body.add(ball);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 32), toon("#ffffff")); band.position.y = 0.33; band.rotation.x = Math.PI / 2; body.add(band);
  const eye = new Card(0.24, { dw: 400, dh: 300, ax: 200, ay: 150, res: 0.5 }); eye.mesh.position.set(0, 0.4, 0.17); eye.mesh.rotation.x = -0.12; body.add(eye.mesh); eye.tint(1.3, 1.3, 1.3);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 6), dark); ant.position.y = 0.6; body.add(ant);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), glow(RED, 2)); bulb.position.y = 0.67; body.add(bulb);
  const arms: THREE.Group[] = []; let hand = new THREE.Group();
  for (const sx of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(sx * 0.2, 0.36, 0); body.add(sh); arms.push(sh);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 8), dark); a.position.y = -0.09; sh.add(a);
    const h = new THREE.Group(); h.position.y = -0.19; sh.add(h); const p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), toon("#ffffff")); h.add(p);
    if (sx > 0) hand = h;
  }
  let lastKey = "";
  const set = (p: { T: number; face?: Face; tilt?: number; hop?: number; reach?: number; spin?: number }) => {
    const f = p.face ?? "dot", k = `${f}${fq(p.T)}`;
    if (k !== lastKey) { lastKey = k; eye.draw(k, (g) => drawFace(g, f, p.T, "#ffe08a")); }
    body.position.y = Math.abs(Math.sin(p.T * 7)) * 0.03 * (p.hop ?? 0); body.rotation.z = (p.tilt ?? 0) * 0.3; body.rotation.y = p.spin ?? 0;
    wheel.rotation.x = p.T * 8;
    arms.forEach((a, i) => { a.rotation.x = -(p.reach ?? 0) * (i ? 1.5 : 0.4); a.rotation.z = (i ? 1 : -1) * 0.35; });
  };
  set({ T: 0 });
  return { root, hand, set };
};

// ---------------------------------------------------------------- props
/** a flat signboard card: drawn once */
const sign = (w: number, txt: string, bg: string, fg = "#ffffff", dw = 1200, dh = 300) => {
  const c = new Card(w, { dw, dh, ax: dw / 2, ay: dh / 2, res: 0.8 });
  c.draw("s", (g) => {
    g.fillStyle = bg; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.roundRect(8, 8, dw - 16, dh - 16, 40); g.fill(); g.stroke();
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; let fs = dh * 0.5; g.font = `900 ${fs}px ${FNT}`;
    while (g.measureText(txt).width > dw - 80) { fs -= 4; g.font = `900 ${fs}px ${FNT}`; }
    g.fillText(txt, dw / 2, dh / 2 + 6);
  });
  return c;
};
/** a tiny laptop (screen faces +z); screen card is 1000 x 625 */
const lap = () => {
  const g = new THREE.Group(), alu = toon("#c8ccd6"), dark = toon("#22242a");
  const base = rbox(0.34, 0.016, 0.235, alu, 0.008); base.position.y = 0.008; g.add(base);
  const lid = new THREE.Group(); lid.position.set(0, 0.016, -0.115); lid.rotation.x = -0.25; g.add(lid);
  const back = rbox(0.34, 0.225, 0.01, alu, 0.006); back.position.set(0, 0.1125, -0.004); lid.add(back);
  const bezel = rbox(0.33, 0.215, 0.004, dark, 0.004); bezel.position.set(0, 0.1125, 0.002); lid.add(bezel);
  const scr = new Card(0.31, { dw: 1000, dh: 625, ax: 500, ay: 625, res: 0.5 }); scr.mesh.position.set(0, 0.012, 0.0045); lid.add(scr.mesh); scr.tint(1.25, 1.25, 1.25);
  return { group: g, screen: scr };
};
const sheetUI = (g: CanvasRenderingContext2D, T: number, done: number, col = GREEN) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 1000, 625); g.fillStyle = "#1e9a5a"; g.fillRect(0, 0, 1000, 70);
  g.strokeStyle = "#c8ccd6"; g.lineWidth = 3;
  for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) {
    const i = r * 6 + c, on = i / 54 < done; g.strokeRect(20 + c * 160, 90 + r * 58, 160, 58);
    if (on) { g.fillStyle = (i * 7) % 5 ? "#e8f8ee" : col; g.globalAlpha = (i * 7) % 5 ? 1 : 0.5; g.fillRect(22 + c * 160, 92 + r * 58, 156, 54); g.globalAlpha = 1; g.fillStyle = INK; g.font = `700 30px ${FNT}`; g.fillText(String(((i * 7919) % 9000) + 100), 40 + c * 160, 130 + r * 58); }
  }
};
/** an office desk row unit: white desk, chair, laptop, and both a person and a robot in the seat (one is shown) */
type Desk = { x: number; z: number; person: Rig; bot: Bot; lap: ReturnType<typeof lap>; chair: THREE.Group; tag: Card; i: number };
const officeDesk = (root: THREE.Group, x: number, z: number, i: number, look: Look, botCol: string): Desk => {
  const top = rbox(1.0, 0.04, 0.62, toon("#f4f4f0"), 0.01); top.position.set(x, 0.74, z); root.add(top);
  const front = rbox(0.96, 0.5, 0.03, toon("#3a8aff"), 0.01); front.position.set(x, 0.45, z + 0.29); root.add(front);
  for (const sx of [-1, 1]) { const l = rbox(0.04, 0.72, 0.56, toon("#d8dce4"), 0.01); l.position.set(x + sx * 0.46, 0.36, z); root.add(l); }
  const l2 = lap(); l2.group.position.set(x, 0.76, z + 0.02); l2.group.rotation.y = Math.PI; root.add(l2.group);
  const ch = chair(); ch.group.position.set(x, 0, z - 0.5); root.add(ch.group);
  const person = makePerson(look); person.root.position.set(x, 0, z - 0.48); root.add(person.root);
  const bot = makeBot(botCol); bot.root.position.set(x, 0, z - 0.45); bot.root.scale.setScalar(0.95); root.add(bot.root);
  const tag = new Card(0.7, { dw: 600, dh: 220, ax: 300, ay: 220, res: 0.8 }); tag.mesh.position.set(x, 1.75, z - 0.4); tag.mesh.visible = false; root.add(tag.mesh);
  return { x, z, person, bot, lap: l2, chair: ch.group, tag, i };
};
const tagUI = (g: CanvasRenderingContext2D, txt: string, col: string) => {
  g.clearRect(0, 0, 600, 220); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(14, 14, 572, 150, 40); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(270, 162); g.lineTo(300, 205); g.lineTo(330, 162); g.fill(); g.stroke();
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; let fs = 86; g.font = `900 ${fs}px ${FNT}`; while (g.measureText(txt).width > 520) { fs -= 4; g.font = `900 ${fs}px ${FNT}`; } g.fillText(txt, 300, 92);
};
/** skyline boxes outside a window wall */
const skyline = (root: THREE.Group, z: number, spread = 16, n = 16, y0 = 0) => { city(root, z, spread, n, y0); clouds(root, z - 10, y0 + 12, spread * 1.4, 7); };
const dayLights = (root: THREE.Group, dir: V3 = [3, 6, 5], k = 2.6) => {
  const d = new THREE.DirectionalLight("#fff4dc", k); d.position.set(...dir); root.add(d);
  root.add(new THREE.HemisphereLight("#e8f4ff", "#c8b090", 1.15));
};

// ---------------------------------------------------------------- the office (n01 hook, n08 race)
const office = () => {
  const root = new THREE.Group();
  root.add(backdrop("#6ab8ff", "#d8f0ff"));
  const floor = rbox(14, 0.1, 14, toon("#c8d4e4"), 0.01); floor.position.set(0, -0.05, 0); root.add(floor);
  for (let i = 0; i < 14; i++) { const ln = rbox(0.01, 0.002, 14, toon("#b4c2d6"), 0.001); ln.position.set(-7 + i, 0.001, 0); root.add(ln); }
  // window wall at the back, skyline outside
  const BZ = -4.2;
  for (const y of [0.25, 3.35]) { const w = rbox(14, y < 1 ? 0.5 : 0.5, 0.15, toon("#f4f4f0"), 0.01); w.position.set(0, y, BZ); root.add(w); }
  for (let i = 0; i < 8; i++) { const m = rbox(0.12, 3.6, 0.15, toon("#f4f4f0"), 0.01); m.position.set(-7 + i * 2, 1.8, BZ); root.add(m); }
  skyline(root, BZ - 6, 22, 18, -2);
  const desks: Desk[] = []; let i = 0;
  const ROWS = [-2.6, -1.2, 0.2, 1.6], COLS = [-2.4, -0.8, 0.8, 2.4], BOTC = ["#3ac8e8", "#ff6a9a", "#7a5aff", "#2ed46a"];
  ROWS.forEach((z, r) => COLS.forEach((x, c) => { desks.push(officeDesk(root, x, z, i, WORKERS[(i * 5 + r) % WORKERS.length], BOTC[(r + c) % 4])); i++; }));
  for (const x of [-4.2, 4.2]) { const pl = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), toon("#2ec85a")); pl.scale.set(1, 1.4, 1); pl.position.set(x, 1.0, -3.6); root.add(pl); const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.5, 16), toon("#ff7a3a")); pot.position.set(x, 0.25, -3.6); root.add(pot); }
  // dressing: side walls with posters, a shelf and a clock; pendant lamps; a rug; a water cooler; desk mugs and plants
  for (const sx of [-1, 1]) { const w = rbox(0.15, 3.6, 9, toon(sx < 0 ? "#ffcf3a" : "#ff8ab0"), 0.01); w.position.set(sx * 4.6, 1.8, -0.3); root.add(w); }
  ([["GOALS", "#3a8aff", "chart"], ["TEAM", "#2ec88a", "smile"], ["FOCUS", "#7a5aff", "bolt"]] as const).forEach(([t, c, ic], i) => { const pz = poster(0.8, t, c, "#ffffff", ic); pz.mesh.position.set(-4.5, 1.9, -2.4 + i * 1.5); pz.mesh.rotation.y = Math.PI / 2; root.add(pz.mesh); });
  ([["IDEAS", "#ff6a3a", "star"], ["WIN!", "#3ac8e8", "chart"]] as const).forEach(([t, c, ic], i) => { const pz = poster(0.8, t, c, "#ffffff", ic); pz.mesh.position.set(4.5, 1.9, -1.8 + i * 1.6); pz.mesh.rotation.y = -Math.PI / 2; root.add(pz.mesh); });
  const sh = shelf(1.4); sh.position.set(4.42, 1.2, 1.6); sh.rotation.y = -Math.PI / 2; root.add(sh);
  const clk = wallClock(0.32); clk.position.set(-4.5, 2.9, 0.6); clk.rotation.y = Math.PI / 2; root.add(clk);
  const lamps: THREE.Group[] = [];
  for (const x of [-2.4, -0.8, 0.8, 2.4]) for (const z of [-1.9, -0.5, 0.9]) { const pd = pendant(0.9, ["#ffcf3a", "#ff6a9a", "#3ac8e8"][(Math.round(x) + Math.round(z) + 9) % 3]); pd.position.set(x, 3.9, z); root.add(pd); lamps.push(pd); }
  root.add(Object.assign(rug(9, 7, "#9ab8e8", "#7a98d8"), {}));
  const cl = cooler(); cl.position.set(3.9, 0, 3.0); root.add(cl);
  const pp = pottedPlant(1.4); pp.position.set(-3.9, 0, 3.0); root.add(pp);
  desks.forEach((d) => { if (hash(d.i, 11) > 0.4) { const m = deskMug(["#ff3a4a", "#ffcf3a", "#3ac8e8", "#2ed46a"][d.i % 4]); m.position.set(d.x + 0.33, 0.76, d.z + 0.12); root.add(m); } if (hash(d.i, 12) > 0.55) { const pl = deskPlant(); pl.position.set(d.x - 0.36, 0.76, d.z + 0.15); root.add(pl); } });
  dayLights(root, [3, 6, 5]);
  const fill = new THREE.PointLight("#ffffff", 3, 10, 1.2); fill.position.set(0, 3, 4); root.add(fill);
  return { root, desks, lamps };
};
/** human (0) to robot (1) swap at time at: the person spins down, the robot pops up */
const flip = (d: Desk, T: number, at: number) => {
  const k = Math.max(0, Math.min(1, (T - at) / 0.25)), r = pop(T, at + 0.12, 0.35);
  d.person.root.visible = k < 1; d.person.root.scale.setScalar(1 - ease(k)); d.person.root.rotation.y = ease(k) * 4;
  d.bot.root.visible = r > 0; d.bot.root.scale.setScalar(0.95 * Math.max(0.001, r));
  return r;
};

// n01: the whole floor flips from people to robots, back row first; your desk (front row) flips last, while you stand in the aisle with your coffee
export const hookSet = (T0: number, CUT1: number, CUT2: number, T1: number): Set2 => {
  const o = office();
  const you = makePerson(YOU); you.root.position.set(1.6, 0, 3.0); you.root.rotation.y = Math.PI + 0.5; o.root.add(you.root);
  const m = mug("#ff3a4a"); you.hand.add(m); m.position.set(0, -0.08, 0.05);
  const mine = o.desks[14]; // front row, right of centre: your desk
  return {
    root: o.root, light: "day", bg: "#6ab8ff",
    update: (t, T) => {
      o.desks.forEach((d) => {
        const at = d === mine ? CUT1 + 0.5 : -0.35 + (3 - Math.floor(d.i / 4)) * 0.42 + (d.i % 4) * 0.09 + hash(d.i, 2) * 0.1;
        const r = flip(d, T, at);
        d.person.pose({ T, sit: 1, seat: 0.48, type: 0.9, face: "flat", nod: 0.1 });
        d.bot.set({ T: T + d.i, type: 1, face: T - at < 0.8 ? "happy" : "dot", look: d === mine && T > CUT1 + 0.9 ? 0.6 : 0, wave: d === mine && T > CUT1 + 1.0 ? 1 : 0 });
        const tk = T - at - 0.2; d.tag.mesh.visible = r > 0 && tk > 0 && tk < 1.6; d.tag.draw("gone", (g) => tagUI(g, "JOB GONE", RED));
        d.tag.mesh.position.y = 1.75 + Math.max(0, tk) * 0.35; d.tag.mesh.scale.setScalar(pop(T, at + 0.2, 0.3));
        d.lap.screen.draw(`${fq(T) % 3 === 0 ? fq(T) : fq(T) - (fq(T) % 3)}`, (g) => sheetUI(g, T, r > 0 ? (T * 0.8 + d.i * 0.1) % 1.2 : 0.3));
      });
      you.pose({ T, cupUp: 0.6, face: T > CUT1 + 0.4 ? "shock" : "flat", look: -0.3, lean: T > CUT1 + 0.4 ? -0.12 : 0 });
      let c: Cam2;
      if (T < CUT1) c = camLerp(cam([0.4, 4.6, 6.2], [0, 0.6, -0.8], 52, 6.4), cam([0.2, 4.0, 5.2], [0, 0.7, -0.9], 52, 5.6), ease(ramp(T, T0, CUT1)));
      else if (T < CUT2) c = camLerp(cam([mine.x - 1.1, 1.35, mine.z + 1.4], [mine.x + 0.1, 1.2, mine.z - 0.4], 44, 1.8), cam([mine.x - 0.85, 1.3, mine.z + 1.15], [mine.x + 0.1, 1.2, mine.z - 0.4], 44, 1.5), ease(ramp(T, CUT1, CUT2)));
      else c = camLerp(cam([0, 8.5, 2.0], [0, 0, -0.6], 50, 8.5), cam([0, 7.2, 1.6], [0, 0, -0.6], 54, 7.2), ease(ramp(T, CUT2, T1)));
      o.lamps.forEach((l) => (l.visible = T < CUT2));
      o.desks.forEach((d) => bb(d.tag.mesh, c));
      return c;
    },
  };
};

// n08: people and robots race at spreadsheets; the robots finish instantly, the humans go red
export const raceSet = (T0: number, LOSE: number, T1: number): Set2 => {
  const o = office();
  return {
    root: o.root, light: "day", bg: "#6ab8ff",
    update: (t, T) => {
      o.desks.forEach((d) => {
        const isBot = (d.i + Math.floor(d.i / 4)) % 2 === 0;
        d.person.root.visible = !isBot; d.bot.root.visible = isBot; d.person.root.scale.setScalar(1); d.bot.root.scale.setScalar(0.95);
        const lost = T > LOSE + hash(d.i, 3) * 0.3;
        d.person.pose({ T: T + d.i, sit: 1, seat: 0.48, type: lost ? 0.2 : 1, face: lost ? "shock" : "flat", nod: lost ? 0.35 : 0.15, lean: lost ? -0.1 : 0.15 });
        d.bot.set({ T: T + d.i, type: T < T0 + 0.6 + hash(d.i, 1) * 0.4 ? 1 : 0, face: T > T0 + 0.7 ? "happy" : "dot" });
        const bdone = T > T0 + 0.6 + hash(d.i, 1) * 0.4;
        d.tag.mesh.visible = isBot ? bdone : lost;
        d.tag.draw(isBot ? "done" : "slow", (g) => tagUI(g, isBot ? "DONE" : "TOO SLOW", isBot ? GREEN : RED));
        d.tag.mesh.scale.setScalar(pop(T, isBot ? T0 + 0.6 + hash(d.i, 1) * 0.4 : LOSE + hash(d.i, 3) * 0.3, 0.3));
        d.lap.screen.draw(`${isBot ? (bdone ? "d" : fq(T)) : lost ? "l" : Math.floor(T * 3)}`, (g) => sheetUI(g, T, isBot ? (bdone ? 1.2 : (T - T0) * 1.5) : 0.15 + (T - T0) * 0.03, isBot ? GREEN : RED));
      });
      const c = camLerp(cam([-3.6, 3.0, 4.4], [0.2, 0.9, -0.8], 46, 5.2), cam([-2.8, 2.6, 3.4], [0.3, 1.0, -0.8], 46, 4.3), ease(ramp(T, T0, T1)));
      o.desks.forEach((d) => bb(d.tag.mesh, c));
      return c;
    },
  };
};

// ---------------------------------------------------------------- n02 montage: spreadsheets / driving / customer service
export const montageSet = (T0: number, B: number, C: number, D: number, T1: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#5ab0ff", "#e0f4ff"));
  // A: a giant spreadsheet wall, two robots with 4 arms each, the helper robot steals your laptop
  const A = new THREE.Group(); root.add(A);
  const fA = rbox(8, 0.1, 6, toon("#c8d4e4"), 0.01); fA.position.set(0, -0.05, 0); A.add(fA);
  const wall = rbox(8, 3.6, 0.15, toon("#2a3a5a"), 0.01); wall.position.set(0, 1.8, -2); A.add(wall);
  const big = new Card(5.2, { dw: 1000, dh: 625, ax: 500, ay: 312, res: 1 }); big.mesh.position.set(0, 1.9, -1.9); big.tint(1.2, 1.2, 1.2); A.add(big.mesh);
  const longDesk = rbox(3.6, 0.05, 0.7, toon("#f4f4f0"), 0.01); longDesk.position.set(0, 0.74, 0); A.add(longDesk);
  for (const x of [-3.4, 3.4]) { const pp = pottedPlant(1.5, "#ffcf3a"); pp.position.set(x, 0, -1.4); A.add(pp); }
  for (const x of [-1.2, 0, 1.2]) { const pd = pendant(0.6, "#ff6a3a"); pd.position.set(x, 3.6, 0.4); A.add(pd); }
  { const m = deskMug("#3ac8e8"); m.position.set(-0.55, 0.765, 0.15); A.add(m); const pl = deskPlant(); pl.position.set(0.6, 0.765, 0.1); A.add(pl); }
  const lf = rbox(3.5, 0.5, 0.03, toon("#ff6a3a"), 0.01); lf.position.set(0, 0.45, 0.33); A.add(lf);
  const bots = [-1.1, 0.0].map((x, i) => { const b = makeBot(i ? "#ff6a9a" : "#3ac8e8"); b.root.position.set(x, 0, -0.5); A.add(b.root); return b; });
  // second pair of arms on each robot
  const you = makePerson(YOU); you.root.position.set(1.25, 0, -0.5); A.add(you.root);
  const ych = chair(); ych.group.position.set(1.25, 0, -0.52); A.add(ych.group);
  const yl = lap(); yl.group.position.set(1.25, 0.765, -0.05); yl.group.rotation.y = Math.PI; A.add(yl.group);
  const helper = makeHelper(); A.add(helper.root);
  // B: the road and a driverless truck with a robot behind the wheel
  const Bg = new THREE.Group(); Bg.position.x = 60; root.add(Bg);
  const road = rbox(6, 0.1, 80, toon("#3a3e48"), 0.01); road.position.set(0, -0.05, -20); Bg.add(road);
  for (const sx of [-1, 1]) { const side = rbox(10, 0.1, 80, toon("#5ac85a"), 0.01); side.position.set(sx * 8, -0.06, -20); Bg.add(side); }
  const dashes: THREE.Mesh[] = []; for (let i = 0; i < 20; i++) { const d = rbox(0.15, 0.02, 1.6, toon("#ffd23a"), 0.004); d.position.set(0, 0.005, 10 - i * 4); Bg.add(d); dashes.push(d); }
  skyline(Bg, -40, 50, 22, 0);
  for (const sx of [-1, 1]) { const sw = rbox(1.6, 0.16, 80, toon("#d8d0c4"), 0.01); sw.position.set(sx * 3.8, 0.02, -20); Bg.add(sw); }
  for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) { const tr = tree(1.1 + hash(i, sx + 3) * 0.4); tr.position.set(sx * (5.2 + hash(i, sx) * 0.8), 0, 6 - i * 6); Bg.add(tr); if (i % 2 === 0) { const lp2 = streetLamp(3.4); lp2.position.set(sx * 3.3, 0, 3 - i * 6); lp2.rotation.y = sx > 0 ? Math.PI : 0; Bg.add(lp2); } }
  const truck = new THREE.Group(); Bg.add(truck);
  const cab = rbox(2.2, 1.7, 1.8, toon("#ff3a4a"), 0.12); cab.position.set(0, 1.35, 0); truck.add(cab);
  const wind = rbox(1.9, 0.75, 0.05, toon("#bfe4ff"), 0.02); wind.position.set(0, 1.65, 0.9); truck.add(wind);
  const trailer = rbox(2.3, 2.5, 6, toon("#f4f4f0"), 0.08); trailer.position.set(0, 1.75, -4.2); truck.add(trailer);
  const stripe = rbox(2.32, 0.3, 5.6, toon("#3a8aff"), 0.02); stripe.position.set(0, 1.2, -4.2); truck.add(stripe);
  const wheels: THREE.Mesh[] = []; for (const [x, z] of [[-1, 0.3], [1, 0.3], [-1, -3], [1, -3], [-1, -6], [1, -6]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.35, 20), toon("#1a1a1e")); w.rotation.z = Math.PI / 2; w.position.set(x * 1.05, 0.45, z); truck.add(w); wheels.push(w); }
  for (const sx of [-1, 1]) { const hl = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), glow("#fff6c8", 2)); hl.position.set(sx * 0.75, 0.85, 0.91); truck.add(hl); }
  const driver = makeBot("#ffd23a", 0.9); driver.root.position.set(0.35, 0.3, 0.1); truck.add(driver.root);
  // C: the call center: robots with headsets, speech bubbles, a clock that spins, the break room sign
  const Cg = new THREE.Group(); Cg.position.x = 120; root.add(Cg);
  const fC = rbox(9, 0.1, 6, toon("#e8d4f4"), 0.01); fC.position.set(0, -0.05, 0); Cg.add(fC);
  const wC = rbox(9, 3.6, 0.15, toon("#7a5aff"), 0.01); wC.position.set(0, 1.8, -2); Cg.add(wC);
  const callers = [-1.4, 0, 1.4].map((x, i) => {
    const d = rbox(1.1, 0.05, 0.6, toon("#f4f4f0"), 0.01); d.position.set(x, 0.74, 0); Cg.add(d);
    const fr = rbox(1.06, 0.5, 0.03, toon("#ffd23a"), 0.01); fr.position.set(x, 0.45, 0.28); Cg.add(fr);
    const b = makeBot(["#3ac8e8", "#2ed46a", "#ff6a9a"][i]); b.root.position.set(x, 0, -0.45); Cg.add(b.root);
    const hs = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 8, 24, Math.PI), toon("#2a2a30")); hs.position.y = 0.05; b.extra.add(hs);
    const mic = rbox(0.02, 0.02, 0.16, toon("#2a2a30"), 0.005); mic.position.set(-0.2, -0.08, 0.1); b.extra.add(mic);
    const bub = new Card(0.9, { dw: 600, dh: 260, ax: 300, ay: 260, res: 0.8 }); bub.mesh.position.set(x, 1.9, -0.3); Cg.add(bub.mesh);
    const txt = ["HOW CAN I HELP?", "REFUND DONE!", "ANYTHING ELSE?"][i];
    bub.draw("b", (g) => { g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(14, 14, 572, 170, 50); g.fill(); g.stroke(); g.beginPath(); g.moveTo(260, 182); g.lineTo(300, 240); g.lineTo(330, 182); g.fill(); g.stroke(); g.fillStyle = INK; g.font = `900 64px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 300, 100); });
    return { b, bub, i };
  });
  const clk = new THREE.Group(); clk.position.set(2.6, 2.6, -1.9); Cg.add(clk);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 32), toon("#ffffff")); face.rotation.x = Math.PI / 2; clk.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.04, 8, 32), toon(INK)); clk.add(rim);
  const hh = rbox(0.04, 0.22, 0.02, toon(INK), 0.01); hh.geometry.translate(0, 0.11, 0); hh.position.z = 0.04; clk.add(hh);
  const mh = rbox(0.03, 0.32, 0.02, toon(RED), 0.01); mh.geometry.translate(0, 0.16, 0); mh.position.z = 0.05; clk.add(mh);
  ([["SMILE", "#ff6a9a", "smile"], ["5 STARS", "#ffcf3a", "star"]] as const).forEach(([tx, c2, ic], i) => { const pz = poster(0.75, tx, c2, "#ffffff", ic); pz.mesh.position.set(-2.4 + i * 1.0, 2.3, -1.9); Cg.add(pz.mesh); });
  for (const x of [-3.6, 3.6]) { const pp = pottedPlant(1.4, "#ff6a3a"); pp.position.set(x, 0, -1.4); Cg.add(pp); }
  for (const x of [-1.4, 0, 1.4]) { const pd = pendant(0.5, "#ffcf3a"); pd.position.set(x, 3.6, 0.2); Cg.add(pd); }
  const brk = sign(1.1, "BREAK ROOM: CLOSED", "#ff3a4a"); brk.mesh.position.set(1.9, 1.9, -1.9); Cg.add(brk.mesh);
  dayLights(root, [3, 6, 5]);
  return {
    root, light: "day", bg: "#5ab0ff",
    update: (t, T) => {
      big.draw(`${fq(T)}`, (g) => sheetUI(g, T, (T - T0) * 0.9));
      bots.forEach((b, i) => b.set({ T: T * 1.6 + i, type: 1, face: "scan" }));
      const gr = ease(ramp(T, T0 + 0.5, T0 + 1.0));
      you.pose({ T, sit: 1, seat: 0.46, type: 1 - gr, face: gr > 0.3 ? "shock" : "flat", look: -0.4 * gr, lean: -0.1 * gr });
      helper.root.position.set(THREE.MathUtils.lerp(2.3, 1.45, ease(ramp(T, T0, T0 + 0.5))) + gr * 0.5, 0.3, 0.62); helper.root.rotation.y = -Math.PI / 2 + 0.5;
      helper.set({ T, face: gr > 0 ? "happy" : "dot", reach: 1 - gr * 0.5, hop: 1 });
      if (gr > 0) { yl.group.position.set(helper.root.position.x - 0.1, 0.9 + 0.15 * Math.sin(gr * Math.PI), 0.55); yl.group.rotation.z = gr * 0.4; } else { yl.group.position.set(1.25, 0.765, -0.05); yl.group.rotation.z = 0; }
      yl.screen.draw(`${Math.floor(T * 2)}`, (g) => sheetUI(g, T, 0.2, RED));
      // road
      const sp = 14; dashes.forEach((d, i) => { d.position.z = 10 - ((i * 4 + (T - B) * sp) % 80); });
      truck.position.set(0.8, 0, -18 + (T - B) * 6.5); wheels.forEach((w) => (w.rotation.x = T * 9));
      driver.set({ T, face: "happy", type: 0.3, wave: T > B + 0.6 ? 1 : 0 });
      // call center
      callers.forEach(({ b, bub, i }) => { b.set({ T: T + i, type: 0.8, face: "happy", tilt: Math.sin(T * 3 + i) * 0.3 }); bub.mesh.scale.setScalar(pop(T, C + 0.15 + i * 0.25, 0.3)); });
      mh.rotation.z = -(T - C) * 14 - Math.max(0, T - D) * 30; hh.rotation.z = -(T - C) * 1.2 - Math.max(0, T - D) * 2.5;
      let c: Cam2;
      if (T < B) c = camLerp(cam([1.2, 1.5, 3.1], [0.85, 1.25, -0.5], 50, 3.4), cam([1.4, 1.4, 2.5], [1.15, 1.1, -0.3], 50, 2.8), ease(ramp(T, T0, B)));
      else if (T < C) c = camLerp(cam([62.6, 0.7, 6.0], [60.6, 1.6, -6], 44, 9), cam([62.2, 0.6, 5.0], [60.6, 1.7, -2], 46, 5), ease(ramp(T, B, C)));
      else if (T < D) c = camLerp(cam([120.4, 1.6, 4.4], [120, 1.5, -0.6], 50, 4.6), cam([120.2, 1.5, 3.6], [120, 1.6, -0.6], 50, 4.0), ease(ramp(T, C, D)));
      else c = camLerp(cam([121.2, 1.7, 1.6], [122.2, 2.3, -1.9], 46, 3.4), cam([121.5, 1.9, 1.0], [122.4, 2.45, -1.9], 46, 2.9), ease(ramp(T, D, T1)));
      return c;
    },
  };
};

// ---------------------------------------------------------------- n03 the short list (a tease): a glowing scroll unrolls with blurred jobs
export const listSet = (T0: number, MID: number, T1: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#3a1a6a", "#1a0a3a"));
  const fl = new THREE.Mesh(new THREE.CircleGeometry(4, 48), toon("#2a1a4a")); fl.rotation.x = -Math.PI / 2; root.add(fl);
  const scroll = new Card(1.5, { dw: 600, dh: 1000, ax: 300, ay: 0, res: 0.8 }); scroll.mesh.position.set(0, 2.9, -0.6); scroll.tint(1.2, 1.2, 1.2); root.add(scroll.mesh);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 16), toon(GOLD)); rod.rotation.z = Math.PI / 2; rod.position.set(0, 2.92, -0.58); root.add(rod);
  const rod2 = rod.clone(); root.add(rod2);
  const helper = makeHelper(); helper.root.position.set(0.2, 0, 0.6); root.add(helper.root);
  const spot = new THREE.SpotLight("#ffe8b0", 40, 10, 0.5, 0.6, 1); spot.position.set(0, 5, 2); spot.target.position.set(0, 1.6, -0.6); root.add(spot, spot.target);
  root.add(new THREE.HemisphereLight("#8a6aff", "#2a1a4a", 1.0));
  for (let i = 0; i < 60; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.02 + hash(i, 1) * 0.03, 6, 4), glow("#fff2c0", 1.4 + hash(i, 2))); st.position.set((hash(i, 3) - 0.5) * 12, 0.5 + hash(i, 4) * 6, -3 - hash(i, 5) * 4); root.add(st); }
  const dust = motes(root, 40, [3, 3, 2], [0, 1.8, 0], "#ffe08a");
  const halo = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), new THREE.MeshBasicMaterial({ color: "#ffcf3a", transparent: true, opacity: 0.25 })); halo.position.set(0, 2.0, -0.8); root.add(halo);
  return {
    root, light: "day", bg: "#2a1050",
    update: (t, T) => {
      const u = ease(ramp(T, T0 + 0.1, T0 + 1.3));
      scroll.mesh.scale.set(1, Math.max(0.01, u), 1); rod2.position.set(0, 2.9 - 2.5 * u, -0.58);
      scroll.draw(`${fq(T)}`, (g) => {
        g.fillStyle = "#fbf2dc"; g.fillRect(0, 0, 600, 1000); g.strokeStyle = "#c89a4a"; g.lineWidth = 10; g.strokeRect(10, 10, 580, 980);
        g.fillStyle = "#c8203a"; g.font = `900 66px ${FNT}`; g.textAlign = "center"; g.fillText("JOBS AI", 300, 110); g.fillText("CAN'T DO", 300, 185);
        g.filter = "blur(14px)"; g.fillStyle = INK; g.font = `900 70px ${FNT}`;
        ["NURSE", "TEACHER", "PLUMBER", "COACH"].forEach((s, i) => { g.globalAlpha = 0.85; g.fillText(s, 300, 330 + i * 160 + Math.sin(T * 3 + i) * 3); });
        g.filter = "none"; g.globalAlpha = 1;
        g.fillStyle = GOLD; g.font = `900 120px ${FNT}`; for (let i = 0; i < 4; i++) g.fillText("?", 70, 340 + i * 160);
      });
      halo.scale.setScalar(1 + 0.05 * Math.sin(T * 4)); dust(T);
      helper.set({ T, face: "think", tilt: 0.3 * Math.sin(T * 1.5), hop: 0.3 });
      helper.root.rotation.y = 0.2 * Math.sin(T);
      return T < MID
        ? camLerp(cam([0.2, 1.1, 4.4], [0, 1.9, -0.6], 48, 4.6), cam([0.1, 1.2, 3.6], [0, 2.0, -0.6], 48, 4.0), ease(ramp(T, T0, MID)))
        : camLerp(cam([-0.9, 0.5, 2.2], [0.1, 1.3, -0.4], 50, 2.4), cam([-0.7, 0.55, 1.8], [0.1, 1.35, -0.4], 50, 2.0), ease(ramp(T, MID, T1)));
    },
  };
};

// ---------------------------------------------------------------- n04 the hospital: the robot reads the X-ray, the nurse holds the patient's hand
export const hospitalSet = (T0: number, BUT: number, T1: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#8ad0ff", "#f0faff"));
  const fl = rbox(10, 0.1, 10, toon("#d8eef0"), 0.01); fl.position.y = -0.05; root.add(fl);
  const wall = rbox(10, 3.4, 0.15, toon("#7ad8d0"), 0.01); wall.position.set(0, 1.7, -2.2); root.add(wall);
  const lw = rbox(0.15, 3.4, 8, toon("#a8e8e0"), 0.01); lw.position.set(-3, 1.7, 1); root.add(lw);
  // the bed
  const bed = new THREE.Group(); bed.position.set(0.6, 0, -0.6); root.add(bed);
  const frame = rbox(1.0, 0.12, 2.1, toon("#e8ecf4"), 0.03); frame.position.y = 0.5; bed.add(frame);
  const mat = rbox(0.92, 0.14, 2.0, toon("#ffffff"), 0.06); mat.position.y = 0.62; bed.add(mat);
  const blanket = rbox(0.96, 0.08, 1.2, toon("#5a9aff"), 0.04); blanket.position.set(0, 0.7, 0.4); bed.add(blanket);
  const head = rbox(1.0, 0.9, 0.08, toon("#e8ecf4"), 0.03); head.position.set(0, 0.85, -1.05); bed.add(head);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = rbox(0.05, 0.45, 0.05, toon("#8a9aaa"), 0.01); l.position.set(x * 0.44, 0.22, z * 0.95); bed.add(l); }
  const patient = makePerson(PATIENT); patient.root.position.set(0.6, 0.2, -1.05); root.add(patient.root);
  const nurse = makePerson(NURSE); nurse.root.position.set(-0.25, 0, -0.75); nurse.root.rotation.y = Math.PI / 2 - 0.1; root.add(nurse.root);
  // the X-ray light box and the robot reading it
  const box = rbox(1.3, 1.0, 0.08, toon("#e8ecf4"), 0.02); box.position.set(-1.6, 1.8, -2.08); root.add(box);
  const xr = new Card(1.15, { dw: 600, dh: 480, ax: 300, ay: 240, res: 0.8 }); xr.mesh.position.set(-1.6, 1.8, -2.03); xr.tint(1.4, 1.4, 1.4); root.add(xr.mesh);
  xr.draw("x", (g) => {
    g.fillStyle = "#0a1a2e"; g.fillRect(0, 0, 600, 480); g.strokeStyle = "#e8f4ff"; g.lineCap = "round";
    g.lineWidth = 16; g.beginPath(); g.moveTo(300, 40); g.lineTo(300, 440); g.stroke();
    g.lineWidth = 10; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(300, 90 + i * 55); g.quadraticCurveTo(300 + s * 170, 70 + i * 55, 300 + s * 200, 120 + i * 55); g.stroke(); }
  });
  const scanner = makeBot("#3ac8e8"); scanner.root.position.set(-1.3, 0, -1.2); scanner.root.rotation.y = Math.PI - 0.3; root.add(scanner.root);
  // dressing: monitor, IV stand, curtain, window with clouds, poster, clock, plant, cabinet
  const mon = new Card(0.5, { dw: 500, dh: 360, ax: 250, ay: 180, res: 0.6 }); mon.mesh.position.set(1.45, 1.55, -1.3); mon.mesh.rotation.y = -0.5; mon.tint(1.3, 1.3, 1.3); root.add(mon.mesh);
  const monB = rbox(0.56, 0.42, 0.06, toon("#2a3040"), 0.02); monB.position.set(1.47, 1.55, -1.33); monB.rotation.y = -0.5; root.add(monB);
  const monP = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.35, 8), toon("#8a9aaa")); monP.position.set(1.5, 0.68, -1.36); root.add(monP);
  const iv = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.9, 8), toon("#c8ccd6")); iv.position.set(-0.1, 0.95, -1.6); root.add(iv);
  const bag = rbox(0.16, 0.24, 0.04, new THREE.MeshToonMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.85 }), 0.03); bag.position.set(-0.1, 1.75, -1.6); root.add(bag);
  const cur = rbox(0.05, 2.4, 1.8, toon("#ffd8e8"), 0.02); cur.position.set(2.2, 1.3, -1.1); root.add(cur);
  for (let i = 0; i < 6; i++) { const f = rbox(0.06, 2.4, 0.04, toon("#ffb8d0"), 0.01); f.position.set(2.18, 1.3, -1.9 + i * 0.32); root.add(f); }
  const win = rbox(0.05, 1.0, 1.4, toon("#9ad8ff"), 0.01); win.position.set(-2.9, 1.9, 0.2); root.add(win);
  const wfr = rbox(0.06, 0.06, 1.4, toon("#ffffff"), 0.01); wfr.position.set(-2.88, 1.9, 0.2); root.add(wfr);
  const ps = poster(0.6, "CARE", "#ff6a9a", "#ffffff", "heart"); ps.mesh.position.set(0.3, 2.3, -2.1); root.add(ps.mesh);
  const hc = wallClock(0.25); hc.position.set(1.2, 2.7, -2.1); root.add(hc);
  const hp = pottedPlant(1.2, "#3a8aff"); hp.position.set(-2.5, 0, -1.7); root.add(hp);
  const cab2 = rbox(0.8, 0.9, 0.45, toon("#ffffff"), 0.03); cab2.position.set(-2.4, 0.45, -0.6); root.add(cab2);
  const ok = sign(0.9, "SCAN: 100%", GREEN, "#ffffff", 800, 220); ok.mesh.position.set(-1.6, 2.55, -1.95); root.add(ok.mesh);
  const heart = sign(0.5, "<3", "#ff6a9a", "#ffffff", 400, 260); heart.mesh.position.set(0.1, 1.9, -0.7); root.add(heart.mesh);
  dayLights(root, [3, 6, 5]);
  return {
    root, light: "day", bg: "#8ad0ff",
    update: (t, T) => {
      scanner.set({ T, face: T < BUT ? "scan" : "dot", reach: 0.5, look: 0 });
      mon.draw(`${fq(T)}`, (g) => { g.fillStyle = "#0a1a1a"; g.fillRect(0, 0, 500, 360); g.strokeStyle = "#3aff8a"; g.lineWidth = 8; g.beginPath(); for (let x = 0; x <= 500; x += 5) { const ph = (x / 500 * 3 + T * 1.2) % 1; const y = ph > 0.45 && ph < 0.5 ? 120 : ph >= 0.5 && ph < 0.55 ? 260 : 190; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = "#3aff8a"; g.font = `900 56px ${FNT}`; g.fillText("72", 380, 80); });
      ok.mesh.scale.setScalar(pop(T, T0 + 0.9, 0.3));
      const h = ease(ramp(T, BUT + 0.15, BUT + 0.8));
      patient.pose({ T, sit: 1, seat: 0.5, face: h > 0.5 ? "smile" : "shock", look: -0.6 * h, reach: 0.35 * h, tilt: 0.1 });
      nurse.pose({ T, reach: 0.6 * h, face: "smile", look: 0.15, lean: 0.12 * h, nod: 0.05 });
      heart.mesh.scale.setScalar(pop(T, BUT + 0.9, 0.3)); heart.mesh.position.y = 1.9 + Math.max(0, T - BUT - 0.9) * 0.15;
      const c = T < BUT
        ? camLerp(cam([-0.2, 1.6, 1.4], [-1.5, 1.6, -1.8], 46, 2.8), cam([-0.5, 1.65, 0.8], [-1.55, 1.7, -1.9], 46, 2.2), ease(ramp(T, T0, BUT)))
        : camLerp(cam([0.6, 1.3, 1.9], [0.15, 1.05, -0.85], 46, 2.8), cam([0.5, 1.25, 1.5], [0.15, 1.05, -0.85], 46, 2.4), ease(ramp(T, BUT, T1)));
      bb(heart.mesh, c);
      return c;
    },
  };
};

// ---------------------------------------------------------------- n05 the classroom: the robot fills the board with a lesson plan, the teacher notices the sad kid
export const lessonSet = (T0: number, BUT: number, T1: number): Set2 => {
  const r = classroom();
  const bot = makeBot("#7a5aff"); bot.root.position.set(-0.9, 0, -2.0); bot.root.rotation.y = 0.3; r.root.add(bot.root);
  r.teacher.root.visible = true;
  const kid = r.seats[2], cloud = new Card(0.6, { dw: 500, dh: 320, ax: 250, ay: 320, res: 0.6 }); cloud.mesh.position.set(kid.x, 1.4, kid.z); r.root.add(cloud.mesh);
  cloud.draw("c", (g) => { g.fillStyle = "#8a94a8"; for (const [x, y, rr] of [[130, 170, 90], [250, 130, 110], [370, 170, 90], [250, 200, 90]]) { g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); } g.strokeStyle = "#5aa8ff"; g.lineWidth = 12; g.lineCap = "round"; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(150 + i * 60, 270); g.lineTo(140 + i * 60, 310); g.stroke(); } });
  return {
    root: r.root, light: "day", bg: "#8ad0ff",
    update: (t, T) => {
      const n = Math.floor(ramp(T, T0, BUT) * 14);
      r.board.draw(`${n}`, (g) => {
        g.clearRect(0, 0, 1700, 660); g.fillStyle = "#ffffff"; g.font = `900 80px ${FNT}`; g.textAlign = "left"; g.fillText("LESSON PLAN", 80, 110);
        g.font = `700 40px ${FNT}`; for (let i = 0; i < n; i++) { const c = i % 2, rr = Math.floor(i / 2); g.fillStyle = c ? "#7affb0" : "#e8f4ec"; g.fillText(`${rr + 1}${c ? "b" : "a"}. ${["FRACTIONS", "VOLCANOES", "ESSAY", "QUIZ", "GRAPHS", "MAP", "READING"][rr]} ${"-".repeat(6 + (i * 3) % 8)}`, 80 + c * 800, 200 + rr * 62); }
      });
      bot.set({ T, face: T < BUT ? "scan" : "happy", reach: T < BUT ? 0.9 : 0, type: 0 });
      const h = ease(ramp(T, BUT, BUT + 0.7));
      r.seats.forEach((s) => seatPose(s, T, s === kid ? { face: "flat", nod: 0.45 - 0.3 * h, look: 0.5 * h, tilt: -0.1 } : { face: "smile", nod: 0.1 }));
      r.teacher.root.position.set(kid.x + 0.62, 0, kid.z + 0.3); r.teacher.root.rotation.y = -Math.PI / 2 - 0.2;
      r.teacher.pose({ T, lean: 0.35 * h, reach: 0.5 * h, face: "smile", nod: 0.15, look: 0 });
      cloud.mesh.visible = T < BUT + 1.4; cloud.mesh.scale.setScalar(1 - ease(ramp(T, BUT + 0.9, BUT + 1.4)));
      const c = T < BUT
        ? camLerp(cam([0.6, 1.5, 0.9], [-0.6, 1.6, -2.6], 46, 3.2), cam([0.4, 1.55, 0.3], [-0.6, 1.65, -2.6], 46, 2.7), ease(ramp(T, T0, BUT)))
        : camLerp(cam([kid.x - 0.15, 1.35, kid.z - 1.5], [kid.x + 0.3, 1.2, kid.z], 54, 1.7), cam([kid.x - 0.1, 1.32, kid.z - 1.35], [kid.x + 0.3, 1.2, kid.z], 54, 1.5), ease(ramp(T, BUT, T1)));
      bb(cloud.mesh, c); return c;
    },
  };
};

// ---------------------------------------------------------------- n06 2 a.m., under the sink; the helper robot holds the flashlight and shrugs
export const sinkSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#1a2a5a", "#0a1430"));
  const fl = rbox(8, 0.1, 8, toon("#e8d8b8"), 0.01); fl.position.y = -0.05; root.add(fl);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) { const t = rbox(1, 0.004, 1, toon("#d0bc98"), 0.001); t.position.set(-3.5 + i, 0.002, -3.5 + j); root.add(t); }
  const wall = rbox(8, 3, 0.15, toon("#4a7ad8"), 0.01); wall.position.set(0, 1.5, -1.6); root.add(wall);
  const cab = rbox(2.4, 0.86, 0.6, toon("#ffffff"), 0.02); cab.position.set(0, 0.45, -1.2); root.add(cab);
  const hole = rbox(0.9, 0.62, 0.62, toon("#1a1a24"), 0.01); hole.position.set(0, 0.36, -1.18); root.add(hole);
  for (const sx of [-1, 1]) { const door = rbox(0.45, 0.62, 0.03, toon("#ffffff"), 0.01); door.position.set(sx * 0.68, 0.37, -0.65); door.rotation.y = sx * 1.2; root.add(door); }
  const counter = rbox(2.5, 0.06, 0.66, toon("#ffcf3a"), 0.01); counter.position.set(0, 0.9, -1.2); root.add(counter);
  const tap = rbox(0.05, 0.3, 0.05, toon("#c8ccd6"), 0.01); tap.position.set(0, 1.08, -1.4); root.add(tap);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 12), toon("#c8ccd6")); pipe.position.set(0, 0.55, -1.35); root.add(pipe);
  // dressing: upper cabinets, fridge, stove, fruit bowl, hanging pans, a plant, a curtain on the window
  for (const x of [-0.85, 0.85]) { const up = rbox(0.8, 0.7, 0.35, toon("#ffffff"), 0.02); up.position.set(x, 2.35, -1.38); root.add(up); const kn = rbox(0.04, 0.12, 0.02, toon("#c8ccd6"), 0.005); kn.position.set(x + (x < 0 ? 0.3 : -0.3), 2.15, -1.19); root.add(kn); }
  const fr = rbox(0.8, 1.9, 0.7, toon("#e8f4ff"), 0.05); fr.position.set(-1.75, 0.95, -1.15); root.add(fr);
  const frl = rbox(0.78, 0.02, 0.02, toon("#8a9aaa"), 0.005); frl.position.set(-1.75, 1.3, -0.79); root.add(frl);
  ["#ff3a4a", "#ffcf3a", "#3ac8e8"].forEach((c, i) => { const mg = rbox(0.08, 0.08, 0.01, toon(c), 0.02); mg.position.set(-1.9 + i * 0.12, 1.55 - i * 0.07, -0.79); root.add(mg); });
  const stove = rbox(0.7, 0.9, 0.62, toon("#2a3040"), 0.02); stove.position.set(1.6, 0.45, -1.2); root.add(stove);
  for (const x of [1.45, 1.75]) { const bn = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 16), toon("#4a4e58")); bn.position.set(x, 0.91, -1.2); root.add(bn); }
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), toon("#ff8a5a", undefined, { side: THREE.DoubleSide })); bowl.position.set(-0.75, 1.08, -1.1); root.add(bowl);
  ["#ff3a4a", "#ffcf3a", "#2ec85a", "#ff8a2a"].forEach((c, i) => { const fu = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), toon(c)); fu.position.set(-0.8 + (i % 2) * 0.1, 1.0 + Math.floor(i / 2) * 0.06, -1.12 + (i % 2) * 0.04); root.add(fu); });
  const pl2 = pottedPlant(0.55, "#ff6a9a"); pl2.position.set(0.75, 0.93, -1.3); root.add(pl2);
  for (const x of [-0.3, 0.1]) { const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.05, 16), toon("#c8843a")); pan.rotation.x = Math.PI / 2; pan.position.set(x + 1.3, 2.0, -1.5); root.add(pan); }
  const ct = rbox(0.5, 0.9, 0.03, toon("#ff8ab0"), 0.02); ct.position.set(-2.15, 1.9, -1.46); root.add(ct);
  const clock = sign(0.7, "2:00 AM", "#1a1a24", RED, 600, 260); clock.mesh.position.set(1.4, 2.0, -1.5); root.add(clock.mesh);
  const win = rbox(1.0, 0.8, 0.05, toon("#0a1430"), 0.01); win.position.set(-1.6, 1.9, -1.5); root.add(win);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), glow("#fff4c8", 1.6)); moon.position.set(-1.4, 2.05, -1.46); root.add(moon);
  // you, lying on your back with your head in the cabinet, a wrench in your hand
  const you = makePerson(YOU_WORK); you.root.rotation.x = -Math.PI / 2; you.root.position.set(0, 0.14, 0.72); root.add(you.root);
  const wr = new THREE.Group(); const wh = rbox(0.03, 0.22, 0.02, toon("#c8ccd6"), 0.006); wr.add(wh); const wj = rbox(0.07, 0.04, 0.03, toon("#c8ccd6"), 0.006); wj.position.y = 0.12; wr.add(wj); you.hand.add(wr);
  const drips: THREE.Mesh[] = []; for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), glow("#7ac8ff", 1.2)); root.add(d); drips.push(d); }
  const helper = makeHelper(); helper.root.position.set(0.75, 0, -0.45); helper.root.rotation.y = -2.2; root.add(helper.root);
  const torch = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.16, 12), toon("#2a2a30")); torch.rotation.x = Math.PI / 2; helper.hand.add(torch);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff4c8", transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })); root.add(beam);
  const spot = new THREE.SpotLight("#fff4c8", 30, 4, 0.45, 0.5, 1); root.add(spot, spot.target); spot.target.position.set(0, 0.4, -1.15);
  root.add(new THREE.HemisphereLight("#5a7ad8", "#2a1a3a", 0.9));
  const lamp = new THREE.PointLight("#ffd08a", 4, 6, 1.4); lamp.position.set(1.5, 2.4, 0.5); root.add(lamp);
  const under = new THREE.PointLight("#ffe8b0", 2, 2.5, 1.5); under.position.set(0, 1.9, -1.1); root.add(under);
  return {
    root, light: "golden", bg: "#0a1430",
    update: (t, T) => {
      you.pose({ T, armsUp: 0.75 + 0.1 * Math.sin(T * 9), face: "flat", nod: 0 });
      helper.set({ T, face: Math.floor(T) % 2 ? "dot" : "happy", reach: 0.9, tilt: 0.5 * Math.sin(T * 1.6) * ramp(T, T0 + 1.5, T0 + 2) });
      const hp = helper.hand.getWorldPosition(new THREE.Vector3());
      spot.position.copy(hp); beam.position.copy(hp.clone().lerp(new THREE.Vector3(0, 0.35, -1.15), 0.5)); beam.lookAt(0, 0.35, -1.15); beam.rotateX(Math.PI / 2);
      drips.forEach((d, i) => { const k = ((T + i * 0.35) % 1.4) / 1.4; d.position.set(0.05 - i * 0.03, 0.5 - k * 0.4, -1.3); d.visible = k < 0.9; });
      return camLerp(cam([-1.5, 0.95, 1.6], [0.15, 0.35, -0.6], 46, 2.4), cam([-1.2, 0.85, 1.2], [0.15, 0.35, -0.6], 46, 2.0), ease(ramp(T, T0, T1)));
    },
  };
};

// ---------------------------------------------------------------- n07 the new dream jobs: nurse, teacher, plumber, coach on a sunny street under HIRING: HUMANS
const street = () => {
  const root = new THREE.Group();
  root.add(backdrop("#4aa8ff", "#d8f0ff"));
  const fl = rbox(16, 0.1, 10, toon("#d8d0c4"), 0.01); fl.position.set(0, -0.05, 0); root.add(fl);
  const road = rbox(16, 0.1, 3, toon("#3a3e48"), 0.01); road.position.set(0, -0.04, 3.6); root.add(road);
  const fronts = ["#ff6a3a", "#2ec88a", "#ffd23a", "#7a5aff", "#ff6a9a"];
  fronts.forEach((c, i) => {
    const h = 4.5 + hash(i, 1) * 2.5, b = building(3, h, 1.5, c, i + 20); b.position.set(-6 + i * 3, 0, -2.6); root.add(b);
    const base = rbox(3.02, 1.9, 1.52, toon(c), 0.03); base.position.set(-6 + i * 3, 0.95, -2.6); root.add(base);
    const w = rbox(2, 1.3, 0.05, toon("#bfe4ff"), 0.02); w.position.set(-6 + i * 3 - 0.3, 1.0, -1.82); root.add(w);
    const dr = rbox(0.6, 1.5, 0.05, toon("#2a3a5a"), 0.02); dr.position.set(-6 + i * 3 + 1.0, 0.75, -1.82); root.add(dr);
    const aw = awning(2.9, ["#ff3a4a", "#2ec88a", "#3a8aff", "#ff8a2a", "#7a5aff"][i]); aw.position.set(-6 + i * 3, 1.95, -1.55); root.add(aw);
  });
  city(root, -9, 26, 14, 0); clouds(root, -14, 7, 22, 6);
  for (const x of [-2.8, 2.8]) { const tr = tree(1.2); tr.position.set(x, 0, -0.9); root.add(tr); }
  for (const x of [-4.6, 4.6]) { const lp2 = streetLamp(3.2); lp2.position.set(x, 0, 2.0); root.add(lp2); }
  const bn = bench(); bn.position.set(2.2, 0, -1.2); root.add(bn);
  for (const x of [-1.6, 1.6]) { const pp = pottedPlant(1.0, "#ffcf3a"); pp.position.set(x, 0, -1.5); root.add(pp); }
  const hire = sign(2.0, "HIRING: HUMANS", "#ffffff", "#c8203a", 1200, 300); hire.mesh.position.set(0, 2.9, -1.7); root.add(hire.mesh);
  dayLights(root, [3, 6, 5]);
  return { root, hire };
};
export const jobsSet = (T0: number, POPS: number[], HANDS: number, T1: number): Set2 => {
  const s = street();
  const looks = [NURSE, TEACHER, PLUMBER, COACH], names = ["NURSE", "TEACHER", "PLUMBER", "COACH"], cols = ["#2ec8b8", "#ff7a3a", "#2a5ad8", "#ff3a4a"];
  const ppl = looks.map((L, i) => {
    const p = makePerson(L); p.root.position.set(i % 2 ? 0.42 : -0.42, 0, 1.1 - i * 0.75); p.root.rotation.y = (i % 2 ? -0.15 : 0.15); s.root.add(p.root);
    const tg = sign(0.8, names[i], cols[i], "#ffffff", 800, 240); tg.mesh.position.set(i % 2 ? 0.42 : -0.42, 2.05, 1.1 - i * 0.75); s.root.add(tg.mesh);
    return { p, tg, i };
  });
  const wr = rbox(0.03, 0.25, 0.02, toon("#c8ccd6"), 0.006); ppl[2].p.hand.add(wr);
  const clip = rbox(0.18, 0.24, 0.02, toon("#8a5a3a"), 0.006); ppl[3].p.hand.add(clip);
  return {
    root: s.root, light: "day", bg: "#4aa8ff",
    update: (t, T) => {
      ppl.forEach(({ p, tg, i }) => {
        const k = pop(T, POPS[i], 0.35); p.root.scale.setScalar(Math.max(0.001, k)); p.root.visible = k > 0;
        p.pose({ T: T + i, armsUp: T > HANDS + i * 0.08 ? 1 : 0, face: "grin", reach: T < HANDS ? 0.25 : 0, nod: -0.05, look: Math.sin(T + i) * 0.15 });
        tg.mesh.scale.setScalar(pop(T, POPS[i] + 0.1, 0.3));
      });
      s.hire.mesh.scale.setScalar(1 + 0.04 * Math.sin(T * 5));
      // pan along the line-up as each job pops in, then pull back wide for "real hands"
      const c = T < HANDS
        ? camLerp(cam([0.15, 2.3, 4.9], [0, 1.2, -0.1], 46, 4.6), cam([0.1, 2.2, 4.4], [0, 1.25, -0.1], 46, 4.2), ease(ramp(T, T0, HANDS)))
        : camLerp(cam([0, 1.3, 4.4], [0, 1.6, -0.1], 50, 4.4), cam([0, 1.2, 5.0], [0, 1.75, -0.1], 52, 5.0), ease(ramp(T, HANDS, T1)));
      ppl.forEach(({ tg }) => bb(tg.mesh, c)); bb(s.hire.mesh, c);
      return c;
    },
  };
};

// ---------------------------------------------------------------- n09 the question: you in work clothes with the wrench, the helper robot at your side
export const endSet = (T0: number, T1: number): Set2 => {
  const s = street();
  const you = makePerson(YOU_WORK); you.root.position.set(-0.2, 0, 0.6); s.root.add(you.root);
  const wr = new THREE.Group(); const wh = rbox(0.03, 0.26, 0.02, toon("#c8ccd6"), 0.006); wr.add(wh); const wj = rbox(0.08, 0.045, 0.03, toon("#c8ccd6"), 0.006); wj.position.y = 0.14; wr.add(wj); you.hand.add(wr);
  const tb = rbox(0.5, 0.5, 0.36, toon("#ff3a4a"), 0.04); tb.position.set(0.55, 0.25, 0.8); s.root.add(tb); const tbh = rbox(0.24, 0.05, 0.05, toon("#2a2a30"), 0.02); tbh.position.set(0.55, 0.53, 0.8); s.root.add(tbh);
  const helper = makeHelper(); helper.root.position.set(0.55, 0.5, 0.8); helper.root.rotation.y = -0.4; s.root.add(helper.root);
  return {
    root: s.root, light: "day", bg: "#4aa8ff",
    update: (t, T) => {
      you.pose({ T, reach: 0.35, face: "grin", tilt: 0.12 * Math.sin(T * 1.5), nod: -0.05, look: 0.05 });
      helper.set({ T, face: "happy", hop: 0.6, tilt: 0.2 * Math.sin(T * 2) });
      const c = camLerp(cam([0.35, 1.45, 3.4], [0.2, 1.15, 0.6], 44, 2.8), cam([0.35, 1.45, 2.5], [0.2, 1.2, 0.6], 44, 1.9), ease(ramp(T, T0, T1)));
      bb(s.hire.mesh, c); return c;
    },
  };
};
void Card; void spike; void GOLD; void KIDS;
