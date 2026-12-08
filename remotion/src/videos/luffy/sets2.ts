// v2 sets for "You Randomly Turned Into Luffy": math class, waking on the beach with Mom's lunch,
// reading Mom's note, the crew pulling you out of the water. All designs original.
import * as THREE from "three";
import { Card, box, camLerp, ease, glowDisc, hash, lerp, paint, ramp, toon } from "../no-pain/kit";
import { YOU } from "../no-pain/mascot";
import { Pen, SKINS, bodyFront, Outfit } from "../no-pain/toon";
import { drawWord } from "../no-pain/props";
import { DAY_SEA, DECK, buildShip, ocean, tube } from "../pirate-test/scene";
import { Cam2, NAV, SWORD, Set2, backdrop, drawYou, fq, lights, noink, ride, shake, youCard } from "../pirate/sets";
import { drawParrot } from "../pirate/props";
import { puffyClouds } from "./sets";

const INK = "#0a0a12";
/** red lunchbox in the hand */
const holdLunch = (p: Pen, hx: number, hy: number, u: number) => {
  p.line([[hx - 8 * u, hy - 2 * u], [hx - 6 * u, hy - 8 * u], [hx + 6 * u, hy - 8 * u], [hx + 8 * u, hy - 2 * u]], INK, 2.2 * u, false);
  p.poly([[hx - 16 * u, hy - 2 * u], [hx + 16 * u, hy - 2 * u], [hx + 16 * u, hy + 20 * u], [hx - 16 * u, hy + 20 * u]], "#e8402e", 1.6 * u);
  p.poly([[hx - 16 * u, hy + 6 * u], [hx + 16 * u, hy + 6 * u], [hx + 16 * u, hy + 8 * u], [hx - 16 * u, hy + 8 * u]], "#ffcf4d", 0);
};
/** folded note in the hand */
const holdNote = (p: Pen, hx: number, hy: number, u: number) => {
  p.poly([[hx - 13 * u, hy - 20 * u], [hx + 13 * u, hy - 22 * u], [hx + 14 * u, hy + 2 * u], [hx - 12 * u, hy + 4 * u]], "#fffbea", 1.4 * u);
  p.line([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 13 * u]], "#3a5aa8", 1.4 * u, false);
  p.line([[hx - 8 * u, hy - 6 * u], [hx + 5 * u, hy - 7 * u]], "#3a5aa8", 1.4 * u, false);
};
const drawNote = (g: CanvasRenderingContext2D, k: number) => {
  const w = 800, h = 600; g.clearRect(0, 0, w, h);
  g.save(); g.translate(w / 2, h / 2); g.rotate(-0.04);
  g.fillStyle = "#fffbea"; g.strokeStyle = INK; g.lineWidth = 8; g.fillRect(-340, -240, 680, 480); g.strokeRect(-340, -240, 680, 480);
  g.strokeStyle = "rgba(90,140,220,0.45)"; g.lineWidth = 3; for (let y = -160; y < 230; y += 62) { g.beginPath(); g.moveTo(-320, y); g.lineTo(320, y); g.stroke(); }
  g.strokeStyle = "rgba(230,80,80,0.6)"; g.beginPath(); g.moveTo(-250, -240); g.lineTo(-250, 240); g.stroke();
  g.globalAlpha = Math.min(1, k * 2); g.fillStyle = "#2a3a8a"; g.font = "italic 700 92px 'Comic Sans MS', 'Segoe Print', cursive"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("Proud of you!", 20, -40);
  g.font = "italic 700 64px 'Comic Sans MS', 'Segoe Print', cursive"; g.fillText("Love, Mom", 110, 90);
  g.fillStyle = "#e8402e"; g.beginPath(); const hx = -150, hy = 100; g.moveTo(hx, hy + 30); g.bezierCurveTo(hx - 60, hy - 10, hx - 30, hy - 60, hx, hy - 25); g.bezierCurveTo(hx + 30, hy - 60, hx + 60, hy - 10, hx, hy + 30); g.fill();
  g.restore();
};

// ================================================================ you fall asleep in math class
export const classSet = (WAKE: number): Set2 => {
  const root = new THREE.Group();
  const room = new THREE.Mesh(new THREE.BoxGeometry(12, 4, 14), toon("#f6e6c8", undefined, { side: THREE.BackSide })); room.position.set(0, 2, -3); root.add(room);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 14), toon("#c8925a")); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.01, -3); root.add(floor);
  const board = new Card(4.4, { dw: 880, dh: 400, ax: 440, ay: 200, res: 0.8 });
  board.draw("b", (g) => { g.fillStyle = "#1f5a3e"; g.fillRect(0, 0, 880, 400); g.strokeStyle = "#8a5a2a"; g.lineWidth = 24; g.strokeRect(0, 0, 880, 400);
    g.fillStyle = "#f4f4ea"; g.font = "700 64px 'Comic Sans MS', cursive"; g.textAlign = "left"; g.fillText("2x + 7 = 15", 70, 120); g.fillText("x = ?", 70, 220); g.font = "700 46px 'Comic Sans MS', cursive"; g.fillText("HOMEWORK: p. 212 #1-40", 70, 330); });
  board.mesh.position.set(0, 2.1, -9.9); root.add(board.mesh);
  for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#8fd4ff").multiplyScalar(1.3) })); w.rotation.y = -Math.PI / 2; w.position.set(5.98, 2.2, -1 - i * 3); root.add(w); }
  const desks: THREE.Object3D[] = [];
  const kids: Card[] = []; const KIDS: Outfit[] = [{ ...YOU, jacket: "#3a8a5a", hat: "hair", hair: "#d68a3a", skin: SKINS[0] }, { ...YOU, jacket: "#8a4ab0", hat: "hair", hair: "#1d1b2b", skin: SKINS[3] }, { ...YOU, jacket: "#e0b040", hat: "hair", hair: "#3a2216", skin: SKINS[2] }, { ...YOU, jacket: "#2e6ad0", hat: "hair", hair: "#5a3a22", skin: SKINS[1] }];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = (c - 1) * 1.8, z = -2 - r * 1.8; const d = box(1.0, 0.08, 0.6, toon("#e8c890"), x, 0.72, z + 0.45); root.add(d); desks.push(d);
    if (!(r === 0 && c === 1)) { const k = new Card(1.0, { res: 0.9 }); k.mesh.position.set(x, 0.42, z); root.add(k.mesh); kids.push(k); }
  }
  const you_ = youCard(); you_.mesh.position.set(0, 0.42, -2); root.add(you_.mesh);
  const zz = new Card(1.2, { dw: 300, dh: 300, ax: 150, ay: 150, soft: true }); zz.mesh.position.set(0.55, 1.75, -1.9); root.add(zz.mesh);
  lights(root, "#fff6e0", 2.0, "#ffffff", "#c0a080", 1.3, [3, 6, 4]);
  return {
    root, light: "day", bg: "#f6e6c8",
    update: (t, T) => {
      const nod = Math.sin(T * 2.2) * 6 + T * 4;
      you_.draw(`${fq(T)}`, (g) => bodyFront(new Pen(g), YOU, { mode: "sit", expr: "relief", blink: 1, headTilt: Math.min(18, nod), seed: 42 }));
      kids.forEach((k, i) => k.draw(`${Math.floor(T * 2) % 4}`, (g) => bodyFront(new Pen(g), KIDS[i % 4], { mode: "sit", expr: "neutral", look: 0, blink: Math.floor(T * 2 + i) % 7 === 0, seed: 300 + i })));
      zz.draw(`${fq(T)}`, (g) => { for (let i = 0; i < 3; i++) { const k = ((T * 0.8 + i / 3) % 1); g.globalAlpha = 1 - k; g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 8; g.font = `900 ${50 + i * 14}px Arial Black, sans-serif`; g.strokeText("Z", 60 + k * 120 + i * 20, 250 - k * 180); g.fillText("Z", 60 + k * 120 + i * 20, 250 - k * 180); } g.globalAlpha = 1; });
      const c: Cam2 = camLerp({ pos: [0.6, 1.35, 2.4], look: [0, 1.5, -2.4], fov: 46, focus: 4.4, cInf: 4 }, { pos: [0.3, 1.3, 0.7], look: [0, 1.55, -2.6], fov: 46, focus: 2.7, cInf: 5 }, ease(T / WAKE));
      c.flash = T > WAKE - 0.25 ? Math.min(1, (T - WAKE + 0.25) / 0.2) : 0;
      return c;
    },
  };
};

// ================================================================ waking up on the beach, Mom's lunch in your hand
export const lunchBeachSet = (T0: number, STAND: number, LUNCH: number, T1: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#3a90e0", "#e8f6ff"));
  puffyClouds(root, 8, 14, -70);
  const sun = glowDisc(16, "#fff4c0"); sun.position.set(-18, 26, -88); root.add(sun);
  const sea = ocean(0.3, DAY_SEA); sea.mesh.position.set(0, -0.15, -40); root.add(sea.mesh);
  const sandTex = paint(512, 512, (g, w, h) => { g.fillStyle = "#ffe0a0"; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = i % 2 ? "rgba(220,170,100,0.35)" : "rgba(255,245,215,0.6)"; g.fillRect(hash(i, 1) * w, hash(i, 2) * h, 3, 3); } }, 8, 8);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), toon("#ffffff", sandTex)); sand.rotation.x = -Math.PI / 2; sand.position.set(0, 0, 10); root.add(sand);
  for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 + hash(i, 1) * 0.6), toon("#8a8a9a")); r.position.set((hash(i, 2) - 0.5) * 16, 0.1, -3 - hash(i, 3) * 5); root.add(r); }
  const you_ = youCard(); you_.mesh.position.set(0, 0, 0); root.add(you_.mesh);
  const word = new Card(2.4, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true }); word.mesh.position.set(0.9, 1.9, 0.2); root.add(word.mesh);
  lights(root, "#fff1d6", 2.4, "#dcecff", "#c0a070", 1.1, [3, 6, 4]);
  return {
    root, light: "day", bg: "#3a90e0",
    update: (t, T) => {
      sea.update(T, (x, z, h) => { const k = Math.min(1, Math.max(0, (z - 26) / 4)); return h * (1 - k) + Math.min(h, -0.1) * k; });
      const up = T > STAND, lift = ramp(T, LUNCH - 0.2, LUNCH + 0.2);
      drawYou(you_, T, { k: 0.15, opts: { mode: up ? "stand" : "sit", expr: T < STAND + 0.6 ? "shock" : T < LUNCH ? "nervous" : "smile", look: up && T < LUNCH ? Math.sin(T * 1.5) * 0.8 : 0, headTilt: -4, prop: ["hold", holdLunch, 0.35 + 0.55 * lift] } });
      word.draw(`${fq(T)}`, (g) => drawWord(g, "?!", 300, 300, (T - T0 - 0.15) / 0.8, 150, "#ffcf4d"));
      let c: Cam2;
      if (T < STAND + 0.9) c = camLerp({ pos: [0.3, 0.9, 2.2], look: [0, 0.8, 0], fov: 46, focus: 2.2, cInf: 6 }, { pos: [0.3, 1.0, 2.6], look: [0, 0.9, 0], fov: 46, focus: 2.6, cInf: 6 }, ease((T - T0) / (STAND + 0.9 - T0)));
      else if (T < LUNCH - 0.3) c = camLerp({ pos: [0.4, 1.4, 4.5], look: [0, 1.0, 0], fov: 50, focus: 4.5, cInf: 3 }, { pos: [0.6, 2.6, 8.5], look: [0, 1.2, -2], fov: 52, focus: 8.5, cInf: 2 }, ease((T - STAND - 0.9) / (LUNCH - 0.3 - STAND - 0.9)));
      else c = camLerp({ pos: [0.5, 1.5, 3.0], look: [0.2, 1.2, 0], fov: 46, focus: 3, cInf: 5 }, { pos: [0.45, 1.35, 2.1], look: [0.25, 1.2, 0], fov: 46, focus: 2.1, cInf: 6 }, ease((T - LUNCH + 0.3) / (T1 - LUNCH + 0.3)));
      return c;
    },
  };
};

// ================================================================ reading Mom's note (night on deck, or sunset at the bow)
export const noteSet = (mode: "night" | "sunset", T0: number, NOTE: number, T1: number): Set2 => {
  const night = mode === "night";
  const root = new THREE.Group();
  root.add(backdrop(night ? "#060a2c" : "#3a1f6a", night ? "#1a3a7a" : "#ff8a3a"));
  if (night) { for (let i = 0; i < 160; i++) { const s = glowDisc(0.4 + hash(i, 3) * 0.5, "#ffffff"); s.position.set((hash(i, 1) - 0.5) * 220, 8 + hash(i, 2) * 70, -100); root.add(s); } const moon = glowDisc(26, "#fff2d8"); moon.position.set(-12, 22, -95); root.add(moon); const md = new THREE.Mesh(new THREE.CircleGeometry(4.5, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff6e0").multiplyScalar(1.4), fog: false })); md.position.set(-12, 22, -94.5); root.add(md); }
  else { const sun = glowDisc(44, "#ffc08a"); (sun.material as THREE.MeshBasicMaterial).color.set("#ffc08a").multiplyScalar(1.7); sun.position.set(-4, 5, -95); root.add(sun); const sd = new THREE.Mesh(new THREE.CircleGeometry(6, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe8a8").multiplyScalar(1.5), fog: false })); sd.position.set(-4, 5, -94.5); root.add(sd); puffyClouds(root, 7, 12, -80); }
  const sea = ocean(night ? 0.22 : 0.3, night ? { deep: "#04102a", mid: "#0c2a6a", crest: "#3a7ad0", foam: 0.85 } : { deep: "#2a1a5a", mid: "#8a3a7a", crest: "#ffb06a", foam: 0.6 }); root.add(sea.mesh);
  const sh = buildShip(); root.add(sh.ship);
  const you_ = youCard(); you_.mesh.position.set(0, DECK + (night ? 0 : 0.05), night ? 1.2 : 3.4); sh.ship.add(you_.mesh);
  const lan = glowDisc(1.6, "#ffb05a"); (lan.material as THREE.MeshBasicMaterial).color.set("#ffb05a").multiplyScalar(1.8); lan.position.set(0.7, DECK + 0.6, 1.3); if (night) sh.ship.add(lan);
  const pl = new THREE.PointLight("#ffb05a", night ? 5 : 0, 6, 1.5); pl.position.set(0.7, DECK + 0.8, 1.6); sh.ship.add(pl);
  const note = new Card(1.0, { dw: 800, dh: 600, ax: 400, ay: 300, res: 1.4 }); root.add(note.mesh);
  if (night) lights(root, "#8aa0ff", 0.9, "#3a4a8a", "#05060f", 0.7, [4, 6, 2]); else lights(root, "#ffb07a", 2.2, "#8a6aaa", "#2a1a30", 1.0, [-6, 3, 4]);
  return {
    root, light: night ? "golden" : "golden", bg: night ? "#060a2c" : "#3a1f6a",
    update: (t, T) => {
      sea.update(T); ride(sh.ship, 0, 0, T, night ? 0.22 : 0.3); sh.update(T);
      const reading = T > NOTE - 0.6;
      drawYou(you_, T, { k: night ? 0.08 : 0.35, opts: { mode: night ? "sit" : "stand", expr: night ? (T > NOTE ? "smile_closed" : "neutral") : "smile", headTilt: night ? -12 : -6, look: night ? 0.3 : -0.3, prop: ["hold", holdNote, reading ? 0.85 : 0.5] } });
      let c: Cam2;
      const insert = T > NOTE && T < NOTE + (night ? 99 : 1.6);
      if (insert) {
        const k = ease(ramp(T, NOTE, NOTE + 1.2));
        c = { pos: [0, 29.62, 42.8 - k * 0.3], look: [0, 29.62, 40], fov: 40, focus: 2.6, cInf: 0 };
        note.mesh.position.set(0, 30, 40); note.mesh.rotation.set(0, 0, -0.03); note.mesh.visible = true;
        note.draw(`${Math.round(k * 20)}`, (g) => drawNote(g, k));
      } else {
        note.mesh.visible = false;
        if (night) c = camLerp({ pos: [2.2, DECK + 1.2, 4.6], look: [0, DECK + 0.6, 1.2], fov: 44, focus: 3.9, cInf: 6 }, { pos: [1.2, DECK + 0.9, 3.0], look: [0, DECK + 0.7, 1.2], fov: 44, focus: 2.1, cInf: 8 }, ease((T - T0) / (NOTE - T0)));
        else if (T < NOTE) c = camLerp({ pos: [0.7, DECK + 0.6, 6.6], look: [0, DECK + 1.3, 3.4], fov: 46, focus: 3.2, cInf: 6 }, { pos: [0.5, DECK + 0.6, 5.4], look: [0, DECK + 1.4, 3.4], fov: 46, focus: 2.0, cInf: 7 }, ease((T - T0) / (NOTE - T0)));
        else c = camLerp({ pos: [1.5, DECK + 2.0, 9.0], look: [0, DECK + 1.6, 2.0], fov: 48, focus: 5.6, cInf: 3 }, { pos: [6, DECK + 7, 22], look: [0, DECK + 3, -4], fov: 50, focus: 20, cInf: 1 }, ease((T - NOTE - 1.6) / (T1 - NOTE - 1.6)));
        c.pos[1] += sh.ship.position.y * 0.7; c.look[1] += sh.ship.position.y * 0.7;
      }
      return c;
    },
  };
};

// ================================================================ the crew drags you out of the water
export const rescueSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#3a90e0", "#e8f6ff"));
  puffyClouds(root, 8, 16, -80);
  const sea = ocean(0.3, DAY_SEA); root.add(sea.mesh);
  const sh = buildShip(); root.add(sh.ship);
  const you_ = youCard(); sh.ship.add(you_.mesh); you_.mesh.rotation.y = Math.PI / 2;
  const sw = new Card(1.05, { res: 1.2 }), nav = new Card(1.0, { res: 1.2 }), par = new Card(0.5, { dw: 300, dh: 400, ax: 150, ay: 390, res: 1.2 });
  [sw, nav, par].forEach((c) => { c.mesh.rotation.y = Math.PI / 2; sh.ship.add(c.mesh); });
  sw.mesh.position.set(1.35, DECK, -0.45); nav.mesh.position.set(1.35, DECK, 0.55); par.mesh.position.set(1.45, DECK + 1.05, 1.15);
  const rope = tube(10, 5, 0.025, 0.025, toon("#c9a46a")); sh.ship.add(rope.mesh);
  const drips = new THREE.Group(); for (let i = 0; i < 16; i++) { const d = glowDisc(0.08, "#bfefff"); drips.add(d); } sh.ship.add(noink(drips));
  lights(root, "#fff1d6", 2.4, "#dcecff", "#2a6a9a", 1.0, [6, 6, 2]);
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  return {
    root, light: "day", bg: "#3a90e0",
    update: (t, T) => {
      sea.update(T); ride(sh.ship, 0, 0, T, 0.3); sh.update(T);
      const u = ease(ramp(T, T0 + 0.2, T1 - 0.6)), safe = T > T1 - 0.6;
      const x = lerp(2.1, 1.75, u), y = lerp(-1.2, DECK + 0.05, u);
      you_.mesh.position.set(x, y, 0.05);
      you_.draw(`${safe ? 1 : 0}|${fq(T) % 4}`, (g) => bodyFront(new Pen(g), { ...YOU, jacket: "#6a2230", shirt: "#e8e0d0" }, { mode: safe ? "stand" : "fall", expr: safe ? "relief" : "dazed", seed: 42, headTilt: safe ? -6 : 10 }));
      sw.draw(`${safe ? 1 : 0}`, (g) => bodyFront(new Pen(g), SWORD, { mode: "stand", expr: safe ? "grin" : "pained", seed: 120, prop: ["hold", () => undefined, 0.9], look: 0.5 }));
      nav.draw(`${safe ? 1 : 0}`, (g) => bodyFront(new Pen(g), NAV, { mode: "stand", expr: safe ? "relief_open" : "nervous", seed: 121, prop: ["hold", () => undefined, 0.9], look: -0.5 }));
      par.draw(`${fq(T) % 20}`, (g) => drawParrot(g, T, 1));
      a.set(1.4, DECK + 1.25, 0.05); b.set(x, y + 1.35, 0.05);
      const pts: THREE.Vector3[] = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pts.push(new THREE.Vector3(lerp(a.x, b.x, k), lerp(a.y, b.y, k) - Math.sin(k * Math.PI) * 0.08, 0.05)); } rope.set(pts);
      drips.children.forEach((d, i) => { const k = ((T * 1.6 + hash(i, 1)) % 1); d.position.set(x + 0.1 + (hash(i, 2) - 0.5) * 0.4, y + 0.6 + hash(i, 3) * 0.6 - k * 1.5, 0.05 + (hash(i, 4) - 0.5) * 0.3); d.visible = !safe || k < 0.4; });
      let c: Cam2 = camLerp({ pos: [7.5, DECK + 0.2, 1.4], look: [1.8, DECK - 0.2, 0.1], fov: 46, focus: 5.7, cInf: 3 }, { pos: [6.2, DECK + 0.8, 1.0], look: [1.6, DECK + 0.9, 0.1], fov: 46, focus: 4.6, cInf: 3 }, ease((T - T0) / (T1 - T0)));
      c.pos[1] += sh.ship.position.y * 0.7; c.look[1] += sh.ship.position.y * 0.7;
      return safe ? shake(c, T, T1 - 0.6, 0.03, 0.25) : c;
    },
  };
};
