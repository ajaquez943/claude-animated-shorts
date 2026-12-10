// Sets for "What If You Were in More Than a Married Couple, But Not Lovers?" (Crazy Theory #7).
// Times are voice seconds. All designs original.
import * as THREE from "three";
import { Card, backdrop, camLerp, ease, lerp, ramp } from "../no-pain/kit";
import { Pen, SKINS } from "../no-pain/toon";
import { drawBang, drawQuestion, drawWord } from "../no-pain/props";
import { Cam2, Set2, fxCard, lights, noink } from "../pirate/sets";
import { puffyClouds } from "../luffy/sets";
import {
  AKARI, AKARI_HOME, AKARI_PJ, INK, ME, MINAMI, PINK, SHIORI, STUDENT, WARM, box, charCard, drawChar, floorWood, fq, fridge, glowDisc, hands, hash, heart,
  paint, sparkles, sweat, toon, umbrella, wallMat, win,
} from "./kit";

export type CamM = Cam2 & { pink?: number };
const beat = (T: number, at: number) => { if (T < at) return 0; const t = (T - at) % 0.85; return Math.exp(-t * 14) + 0.6 * Math.exp(-Math.max(0, t - 0.22) * 14) * (t > 0.22 ? 1 : 0); };
const fx = (root: THREE.Object3D, w = 2.4) => { const c = fxCard(w); root.add(c.mesh); return c; };

// ================================================================ the school courtyard: the pair board, Akari, the crush, the fake couple
export type YardMode = "board" | "akari" | "crush" | "fake";
export const yardSet = (mode: YardMode, T0: number, E1: number, T1: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#3a8ae8", "#d8f0ff")); puffyClouds(root, 8, 16, -80);
  const pave = paint(512, 512, (g, w, h) => { g.fillStyle = "#e8dcc8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#cbbca4"; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(0, (i * h) / 8); g.lineTo(w, (i * h) / 8); g.stroke(); for (let j = 0; j < 4; j++) { const x = ((j + (i % 2) * 0.5) * w) / 4; g.beginPath(); g.moveTo(x, (i * h) / 8); g.lineTo(x, ((i + 1) * h) / 8); g.stroke(); } } }, 10, 10);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), toon("#ffffff", pave)); ground.rotation.x = -Math.PI / 2; ground.position.z = -20; root.add(ground);
  // school building with rows of windows and a clock
  const bld = new THREE.Group(), wm = toon("#f6efe2"), roof = toon("#c0504a");
  bld.add(box(30, 9, 4, wm, 0, 0, 0), box(31, 0.5, 4.6, roof, 0, 9, 0), box(6, 12, 4.2, wm, 0, 0, 0.1), box(6.6, 0.5, 4.8, roof, 0, 12, 0.1));
  for (let r = 0; r < 3; r++) for (let c = -6; c <= 6; c++) if (Math.abs(c) > 0) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.5), new THREE.MeshBasicMaterial({ color: new THREE.Color("#9fd8ff").multiplyScalar(1.1) })); w.position.set(c * 2.2, 1.6 + r * 2.6, 2.02); bld.add(w); }
  const clock = glowDisc(1.3, "#ffffff"); clock.position.set(0, 10, 2.3); bld.add(clock);
  bld.position.set(0, 0, -22); root.add(bld);
  // cherry trees
  const blossom = toon("#ffb8d0"), trunk = toon("#6a4434");
  const tree = (x: number, z: number, s: number) => { const t = new THREE.Group(); t.add(box(0.35, 2.2, 0.35, trunk, 0, 0, 0)); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1 + hash(i, x) * 0.5, 14, 10), blossom); b.position.set((hash(i, 1 + x) - 0.5) * 2.2, 2.6 + hash(i, 2 + z) * 1.2, (hash(i, 3) - 0.5) * 1.6); t.add(b); } t.position.set(x, 0, z); t.scale.setScalar(s); root.add(t); };
  tree(-6, -9, 1.2); tree(6.5, -11, 1.3); tree(-10, -15, 1.1); tree(11, -16, 1.2); tree(-3.5, -16, 1);
  // falling petals (3D, stateless)
  const petals: THREE.Mesh[] = []; const pm = new THREE.MeshBasicMaterial({ color: "#ffd0e0", side: THREE.DoubleSide });
  for (let i = 0; i < 60; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.06), pm); root.add(noink(p)); petals.push(p); }
  // the pair board
  const board = new Card(3.2, { dw: 800, dh: 900, ax: 400, ay: 900, res: 0.9 });
  board.draw("b", (g) => {
    g.fillStyle = "#6a4a2e"; g.fillRect(0, 0, 800, 900); g.fillStyle = "#fbf6ea"; g.fillRect(30, 30, 740, 640);
    g.fillStyle = "#c0304a"; g.font = "900 64px Arial Black, sans-serif"; g.textAlign = "center"; g.fillText("MARRIAGE PRACTICE", 400, 120);
    g.fillStyle = INK; g.font = "700 40px Arial, sans-serif"; g.fillText("Live together. Earn points.", 400, 180);
    const rows = [["Shiori", "Minami"], ["You", "Akari"], ["Kenji", "Mai"], ["Riku", "Hana"]];
    g.font = "800 50px Arial, sans-serif";
    rows.forEach(([a, b], i) => { const y = 280 + i * 100; if (i === 1) { g.fillStyle = "#ffe36a"; g.fillRect(70, y - 56, 660, 76); } g.fillStyle = INK; g.fillText(`${a}  +  ${b}`, 400, y); });
    g.fillStyle = "#6a4a2e"; g.fillRect(60, 670, 40, 230); g.fillRect(700, 670, 40, 230);
  });
  board.mesh.position.set(0.9, 0, -3.2); root.add(board.mesh);
  const me = charCard(), ak = charCard(), sh = charCard(), mi = charCard(1.1);
  const crowd = [0, 1, 2, 3, 4, 5, 6].map(() => charCard(1.0));
  root.add(me.mesh, ak.mesh, sh.mesh, mi.mesh, ...crowd.map((c) => c.mesh));
  const fxA = fx(root, 2.4), fxB = fx(root, 1.6), fxH = fx(root, 0.7);
  lights(root, "#fff1d6", 2.3, "#dcecff", "#c0a070", 1.15, [4, 7, 5]);
  return {
    root, light: "day", bg: "#3a8ae8",
    update: (t, T) => {
      petals.forEach((p, i) => { const ph = ((T * 0.12 + hash(i, 1)) % 1 + 1) % 1; p.position.set((hash(i, 2) - 0.5) * 14 + Math.sin(T + i) * 0.6, 6 - ph * 6.2, -8 + hash(i, 3) * 10); p.rotation.set(T * 2 + i, T * 3 + i * 0.5, 0); });
      sh.mesh.visible = mi.mesh.visible = mode === "crush"; ak.mesh.visible = mode !== "board"; board.mesh.visible = mode === "board";
      fxB.mesh.visible = fxH.mesh.visible = false;
      let c: CamM;
      if (mode === "board") {
        // you walk up to the board and see who you got
        const k = ease(ramp(T, T0, E1)), shocked = T > E1;
        me.mesh.position.set(lerp(-0.6, -0.15, k), 0, lerp(2.4, 0.9, k));
        drawChar(me, T, ME, { mode: k < 1 ? "march" : "stand", phase: T * 1.6, expr: shocked ? "shock" : "neutral", look: shocked ? 0.4 : 0.3 }, 0, "me");
        crowd.forEach((cc, i) => { cc.mesh.position.set(-3.2 + i * 1.1 + (i > 3 ? 1.2 : 0), 0, -1.4 - (i % 2) * 0.8); cc.mesh.visible = i !== 3; drawChar(cc, T, STUDENT(i), { mode: "stand", expr: i % 3 ? "neutral" : "smile", look: 0.2 }, 0, `c${i}`); });
        fxA.mesh.position.set(-0.15, 1.95, 1.0); fxA.draw(`${fq(T)}`, (g) => { drawQuestion(g, 330, 220, (T - E1) / 0.4, 110, "#ffffff"); drawBang(g, 230, 230, (T - E1 - 0.1) / 0.4, 100, "#ff4d6a"); });
        c = camLerp({ pos: [0.2, 1.5, 6.8], look: [0.35, 1.5, -1.5], fov: 46, focus: 5.8, cInf: 4 }, { pos: [0.35, 1.6, 4.6], look: [0.4, 1.7, -2], fov: 46, focus: 3.7, cInf: 6 }, ease(ramp(T, T0, T1)));
      } else if (mode === "akari") {
        // the most popular girl in school: sparkles, admirers with hearts; you sweat on the side
        ak.mesh.position.set(0, 0, 0);
        drawChar(ak, T, AKARI, { mode: "stand", expr: "grin", look: 0.1, wave: Math.sin(T * 6) * 0.5 + 0.5 }, 0, "ak");
        me.mesh.position.set(0.95, 0, 1.1);
        drawChar(me, T, ME, { mode: "stand", expr: "nervous", look: -0.6 }, 0, "me");
        crowd.forEach((cc, i) => { const a = (i / 6) * Math.PI - Math.PI; cc.mesh.visible = true; cc.mesh.position.set(Math.cos(a) * 2.4, 0, -1.2 + Math.sin(a) * 1.2); drawChar(cc, T, STUDENT(i), { mode: "stand", expr: i % 2 ? "relief" : "smile_closed", look: -Math.cos(a) * 0.5 }, 0.6, `c${i}`); });
        fxA.mesh.position.set(0, 1.0, 0.1); fxA.draw(`${fq(T)}`, (g) => { sparkles(g, T, Math.min(1, (T - T0) * 2), 14, 300, 240, 260, 230); for (let i = 0; i < 6; i++) { const ph = ((T * 0.5 + i / 6) % 1); heart(g, 60 + i * 95, 420 - ph * 380, 40 * Math.sin(ph * Math.PI), PINK); } });
        fxB.mesh.visible = true; fxB.mesh.position.set(0.95, 1.55, 1.2); fxB.draw(`${fq(T)}`, (g) => sweat(g, 380, 240, ramp(T, T0 + 0.8, T0 + 1.2)));
        c = camLerp({ pos: [0.45, 1.3, 5.6], look: [0.45, 1.2, 0], fov: 46, focus: 5.0, cInf: 6 }, { pos: [0.45, 1.35, 4.6], look: [0.45, 1.25, 0], fov: 46, focus: 4.0, cInf: 7 }, ease(ramp(T, T0, T1)));
      } else if (mode === "crush") {
        // you like Shiori, Akari likes Minami, and those two walk by together
        const walk = ramp(T, T0, T1);
        sh.mesh.position.set(lerp(-3.4, 0.2, walk), 0, -2.6); mi.mesh.position.set(lerp(-2.6, 1.0, walk), 0, -2.8);
        drawChar(sh, T, SHIORI, { mode: "stroll", phase: T * 1.3, expr: "smile", look: 0.6 }, 0, "sh");
        drawChar(mi, T, MINAMI, { mode: "stroll", phase: T * 1.3 + 0.3, expr: "smile_closed", look: -0.5 }, 0, "mi");
        const second = T > E1;
        me.mesh.position.set(-0.45, 0, 1.4); ak.mesh.position.set(0.45, 0, 1.4);
        drawChar(me, T, ME, { mode: "stand", expr: second ? "nervous" : "relief", look: -0.6 }, second ? 0 : 0.8, "me");
        drawChar(ak, T, AKARI, { mode: "stand", expr: second ? "relief" : "neutral", look: -0.5 }, second ? 0.8 : 0, "ak");
        crowd.forEach((cc) => (cc.mesh.visible = false));
        fxA.mesh.position.set(second ? 0.45 : -0.45, 1.75, 1.5); fxA.draw(`${fq(T)}|${second}`, (g) => { const k = second ? T - E1 : T - T0; for (let i = 0; i < 3; i++) { const ph = ((k * 0.9 + i / 3) % 1); heart(g, 250 + i * 60, 360 - ph * 260, 50 * Math.sin(ph * Math.PI)); } });
        c = camLerp({ pos: [-0.1, 1.45, 5.6], look: [-0.1, 1.2, -1], fov: 46, focus: 4.2, cInf: 5 }, { pos: [0.1, 1.45, 5.2], look: [0.1, 1.2, -1], fov: 46, focus: 3.8, cInf: 5 }, ease(ramp(T, T0, T1)));
      } else {
        // the fake couple: holding hands in front of everybody, stiff smiles, sweat
        me.mesh.position.set(-0.42, 0, 0.6); ak.mesh.position.set(0.42, 0, 0.6);
        drawChar(me, T, ME, { mode: "stand", expr: "nervous", look: 0.3 }, 0.3, "me");
        drawChar(ak, T, AKARI, { mode: "stand", expr: "grin", look: -0.3 }, 0.2, "ak");
        crowd.forEach((cc, i) => { const a = (i / 6) * Math.PI - Math.PI; cc.mesh.visible = true; cc.mesh.position.set(Math.cos(a) * 2.6, 0, -1.6 + Math.sin(a) * 1.4); drawChar(cc, T, STUDENT(i + 2), { mode: "stand", expr: i % 2 ? "shock" : "relief_open", look: -Math.cos(a) * 0.6 }, 0, `c${i}`); });
        fxH.mesh.visible = true; fxH.mesh.position.set(0, 0.72, 0.75); fxH.draw("h", (g) => hands(g, SKINS[0], SKINS[1], 1));
        fxB.mesh.visible = true; fxB.mesh.position.set(0, 1.55, 0.8); fxB.draw(`${fq(T)}`, (g) => { sweat(g, 140, 260, ramp(T, T0 + 0.4, T0 + 0.8)); sweat(g, 470, 240, ramp(T, T0 + 0.7, T0 + 1.1)); });
        fxA.mesh.position.set(0, 1.4, -1.6); fxA.draw(`${fq(T)}`, (g) => { drawWord(g, "OOOH~", 150, 160, (T - T0 - 0.2) / 0.4, 64, "#ffd0e0", -0.15); drawWord(g, "CUTE!", 450, 220, (T - T0 - 0.6) / 0.4, 60, "#ffd0e0", 0.12); });
        c = camLerp({ pos: [0, 1.0, 4.6], look: [0, 1.2, 0], fov: 46, focus: 4, cInf: 6 }, { pos: [0, 1.05, 3.6], look: [0, 1.15, 0.4], fov: 44, focus: 3.2, cInf: 7 }, ease(ramp(T, T0, T1)));
      }
      return c;
    },
  };
};

// ================================================================ the shared apartment (living room + kitchen corner)
export type AptMode = "arrive" | "deal" | "note" | "final" | "end";
const drawNote = (g: CanvasRenderingContext2D, pts: number, dont: number) => {
  g.fillStyle = "#fff59a"; g.fillRect(0, 0, 600, 600);
  g.fillStyle = "rgba(0,0,0,0.06)"; g.fillRect(0, 0, 600, 60);
  g.fillStyle = "#c0304a"; g.beginPath(); g.arc(300, 30, 18, 0, Math.PI * 2); g.fill();
  g.fillStyle = INK; g.textAlign = "center"; g.font = "800 62px 'Comic Sans MS', cursive";
  g.fillText("OUR POINTS", 300, 150);
  if (dont <= 0) {
    g.font = "900 150px 'Comic Sans MS', cursive"; g.fillText(`${Math.round(pts)}`, 300, 340);
    g.lineWidth = 8; g.strokeStyle = INK; for (let i = 0; i < Math.min(8, Math.floor(pts / 12)); i++) { const x = 140 + i * 42; g.beginPath(); g.moveTo(x, 400); g.lineTo(x + (i % 5 === 4 ? -150 : 0), i % 5 === 4 ? 460 : 470); g.stroke(); }
    if (pts >= 100) { g.fillStyle = "#c0304a"; g.font = "900 56px Arial Black, sans-serif"; g.fillText("ENOUGH TO SWITCH!", 300, 540); }
  } else {
    g.globalAlpha = 0.35; g.font = "900 120px 'Comic Sans MS', cursive"; g.fillText("100", 300, 300); g.globalAlpha = 1;
    g.save(); g.globalAlpha = Math.min(1, dont * 2); g.fillStyle = "#d0304a"; g.font = "900 96px 'Comic Sans MS', cursive"; g.translate(300, 430); g.rotate(-0.06); g.fillText("DON'T", 0, 0); g.fillText("SWITCH.", 0, 100); g.restore();
    heart(g, 520, 520, 46 * Math.min(1, dont * 2));
  }
};
export const aptSet = (mode: AptMode, T0: number, E1: number, T1: number): Set2 => {
  const gold = mode === "end";
  const root = new THREE.Group();
  root.add(backdrop(gold ? "#ff8a5a" : "#7ac0ff", gold ? "#ffd8a0" : "#e8f6ff"));
  const room = new THREE.Group(); root.add(room);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), toon("#ffffff", floorWood(3))); floor.rotation.x = -Math.PI / 2; room.add(floor);
  const wm = wallMat("#fff4ea");
  room.add(box(10, 3.2, 0.2, wm, 0, 0, -2.6), box(0.2, 3.2, 8, wm, -3.6, 0, 0.6), box(0.2, 3.2, 8, wallMat("#ffe8e0"), 3.6, 0, 0.6));
  win(room, -1.2, 1.75, -2.48, 1.8, 1.4, gold ? "#ffb070" : "#bfe6ff");
  // kitchen corner: counter, stove, fridge
  room.add(box(2.4, 0.9, 0.6, toon("#e8e2d6"), 2.2, 0, -2.2), box(2.5, 0.06, 0.68, toon("#5a5f6a"), 2.2, 0.9, -2.2));
  const fr = fridge(room, 3.0, -1.0); fr.rotation.y = -Math.PI / 2;
  // low table, cushions, lamp, plant, moving boxes
  room.add(box(1.3, 0.4, 0.8, toon("#b07a4a"), -0.4, 0, 0.2), box(0.5, 0.1, 0.5, toon("#ff9ab0"), -1.25, 0, 0.2), box(0.5, 0.1, 0.5, toon("#8ab0ff"), 0.45, 0, 0.2));
  room.add(box(0.35, 0.5, 0.35, toon("#c07a4a"), -3.0, 0, -2.0)); const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), toon("#5ab06a")); leaf.position.set(-3.0, 0.85, -2.0); room.add(leaf);
  const boxes = new THREE.Group(); boxes.add(box(0.7, 0.5, 0.5, toon("#d8a868"), 0, 0, 0), box(0.6, 0.45, 0.45, toon("#c89858"), 0.1, 0.5, 0), box(0.6, 0.5, 0.5, toon("#d8a868"), 0.8, 0, 0.2)); boxes.position.set(-2.6, 0, -0.6); room.add(boxes);
  boxes.visible = mode === "arrive";
  const lampL = new THREE.PointLight(WARM, gold ? 3 : 1.5, 6, 1.5); lampL.position.set(-2.8, 2.2, 0); room.add(lampL);
  const me = charCard(), ak = charCard();
  root.add(me.mesh, ak.mesh);
  const note = new Card(0.36, { dw: 600, dh: 600, ax: 300, ay: 300, res: 1.0 }); note.mesh.rotation.y = -Math.PI / 2; note.mesh.position.set(2.62, 1.45, -1.05); root.add(note.mesh);
  const big = new Card(0.9, { dw: 600, dh: 1000, ax: 300, ay: 500, res: 1.3 }); big.mesh.position.set(0, 30, 40); root.add(big.mesh);
  const door = (g: CanvasRenderingContext2D, pts: number, dont: number) => {
    const gr = g.createLinearGradient(0, 0, 600, 0); gr.addColorStop(0, "#dfe8ee"); gr.addColorStop(0.5, "#f4f8fa"); gr.addColorStop(1, "#d6e0e8"); g.fillStyle = gr; g.fillRect(0, 0, 600, 1000);
    g.fillStyle = "#9aa8b4"; g.fillRect(540, 640, 26, 300);
    [["#6ac0ff", 80, 880], ["#ffd04a", 200, 930], ["#7ae08a", 430, 900]].forEach(([c, x, y]) => { g.fillStyle = c as string; g.beginPath(); g.arc(x as number, y as number, 26, 0, Math.PI * 2); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); });
    g.save(); g.translate(45, 70); g.rotate(-0.03); g.scale(0.85, 0.85); g.shadowColor = "rgba(0,0,0,0.25)"; g.shadowBlur = 30; g.shadowOffsetY = 12; drawNote(g, pts, dont); g.restore();
  };
  const fxA = fx(root, 2.4), fxH = fx(root, 0.6);
  if (gold) lights(root, "#ffa860", 2.2, "#ffc8a0", "#6a3a3a", 1.0, [-5, 3, 3]); else lights(root, "#fff4e0", 2.0, "#ffffff", "#c0a080", 1.25, [-3, 6, 4]);
  const ptsAt = (T: number) => (mode === "note" ? 12 : mode === "final" ? Math.min(100, 60 + 40 * ramp(T, T0, E1 - 0.4)) : 0);
  return {
    root, light: gold ? "golden" : "day", bg: gold ? "#ff8a5a" : "#7ac0ff",
    update: (t, T) => {
      fxH.mesh.visible = false; big.mesh.visible = false;
      const dont = mode === "final" ? ramp(T, E1, E1 + 0.6) : mode === "end" ? 1 : 0;
      note.mesh.visible = mode !== "arrive" && mode !== "deal";
      if (note.mesh.visible) note.draw(`${Math.round(ptsAt(T))}|${dont.toFixed(2)}`, (g) => drawNote(g, ptsAt(T), dont));
      let c: CamM;
      if (mode === "arrive") {
        // you move in with a box; her stuff is already everywhere
        const k = ease(ramp(T, T0, T0 + 1.6));
        me.mesh.position.set(lerp(1.4, 0.1, k), 0, 1.6); ak.mesh.visible = false;
        drawChar(me, T, ME, { mode: k < 1 ? "march" : "stand", phase: T * 1.6, expr: k < 1 ? "neutral" : "nervous", look: -0.5, prop: ["hold", (p, hx, hy, u) => { p.poly([[hx - 40 * u, hy - 50 * u], [hx + 40 * u, hy - 50 * u], [hx + 40 * u, hy + 10 * u], [hx - 40 * u, hy + 10 * u]], "#d8a868", 2 * u); p.line([[hx - 40 * u, hy - 30 * u], [hx + 40 * u, hy - 30 * u]], "#a87838", 2 * u, false); }, 0.5] }, 0, "me");
        fxA.mesh.position.set(-2.4, 1.2, -0.3); fxA.draw(`${fq(T)}`, (g) => { drawWord(g, "AKARI'S", 300, 200, (T - T0 - 1.0) / 0.4, 54, "#ffd0e0", -0.1); drawWord(g, "STUFF", 300, 270, (T - T0 - 1.2) / 0.4, 54, "#ffd0e0", -0.1); });
        c = camLerp({ pos: [0.4, 1.45, 5.8], look: [-0.3, 1.1, -0.2], fov: 48, focus: 4.2, cInf: 4 }, { pos: [0.1, 1.4, 5.0], look: [-0.4, 1.1, -0.2], fov: 48, focus: 3.4, cInf: 5 }, ease(ramp(T, T0, T1)));
      } else if (mode === "deal") {
        // the deal at the table: a handshake, a points meter
        const shake = T > E1;
        me.mesh.position.set(-0.85, 0.1, 0.9); ak.mesh.position.set(0.05, 0.1, 0.9); ak.mesh.visible = true;
        drawChar(me, T, ME, { mode: "sit", expr: shake ? "smile" : "stern", look: 0.5 }, 0, "me");
        drawChar(ak, T, AKARI_HOME, { mode: "sit", expr: shake ? "grin" : "stern", look: -0.5 }, 0, "ak");
        fxH.mesh.visible = shake; fxH.mesh.position.set(-0.4, 0.6, 1.05); fxH.draw(`${fq(T)}`, (g) => hands(g, SKINS[0], SKINS[1], 0.4 + 0.3 * Math.sin(T * 18)));
        fxA.mesh.position.set(-0.4, 1.35, 0.95); fxA.draw(`${fq(T)}`, (g) => { drawWord(g, "DEAL!", 300, 160, (T - E1) / 0.35, 96, "#ffe36a", -0.08); const k = ramp(T, T0 + 0.3, T0 + 1.0); if (k > 0) { g.globalAlpha = k; g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 8; g.fillRect(110, 250, 380, 60); g.strokeRect(110, 250, 380, 60); g.fillStyle = "#ff7aa8"; g.fillRect(114, 254, 372 * 0.04 + 372 * 0.96 * ramp(T, E1 + 0.4, T1), 52); g.fillStyle = INK; g.font = "900 40px Arial Black, sans-serif"; g.textAlign = "center"; g.fillText(`POINTS → SWITCH`, 300, 236); g.globalAlpha = 1; } });
        c = camLerp({ pos: [-0.4, 1.1, 5.0], look: [-0.4, 0.85, 0.6], fov: 44, focus: 4.1, cInf: 5 }, { pos: [-0.4, 1.05, 4.3], look: [-0.4, 0.85, 0.6], fov: 44, focus: 3.4, cInf: 6 }, ease(ramp(T, T0, T1)));
      } else if (mode === "note" || mode === "final") {
        // at the fridge: she sticks the points note on it (note) / you read it (final)
        const insert = mode === "note" ? T > E1 : T > E1 - 1.4;
        me.mesh.position.set(1.7, 0, -0.2); ak.mesh.position.set(1.6, 0, -1.0);
        ak.mesh.visible = mode === "note"; me.mesh.visible = mode === "final" || T < E1;
        if (mode === "note") { ak.mesh.position.set(2.05, 0, -0.45); me.mesh.position.set(0.9, 0, 0.6); drawChar(me, T, ME, { mode: "stand", expr: "neutral", look: 0.6 }, 0, "me"); drawChar(ak, T, AKARI_HOME, { mode: "stand", expr: "grin", look: 0.8, prop: ["hold", () => undefined, 0.75] }, 0, "ak"); }
        else drawChar(me, T, ME, { mode: "stand", expr: T > E1 ? "shock" : "neutral", look: 0.8 }, T > E1 ? 0.8 : 0, "me");
        if (insert) {
          big.mesh.visible = true; big.draw(`${Math.round(ptsAt(T))}|${dont.toFixed(2)}`, (g) => door(g, ptsAt(T), dont));
          const k = ease(ramp(T, mode === "note" ? E1 : E1 - 1.4, T1));
          c = { pos: [0, 30, 41.95 - k * 0.15], look: [0, 30, 40], fov: 40, focus: 1.9, cInf: 0 };
          if (mode === "final") (c as CamM).pink = 0.35 * dont * (0.6 + 0.4 * Math.sin(T * 8));
        } else c = camLerp({ pos: [0.6, 1.45, 3.6], look: [2.0, 1.15, -0.8], fov: 46, focus: 3.4, cInf: 5 }, { pos: [1.0, 1.45, 2.8], look: [2.2, 1.2, -0.8], fov: 46, focus: 2.6, cInf: 6 }, ease(ramp(T, T0, mode === "note" ? E1 : E1 - 1.4)));
      } else {
        // the end: golden hour, you hold the note, she peeks from the kitchen, both blushing
        me.mesh.position.set(-0.25, 0, 1.0); ak.mesh.visible = true; ak.mesh.position.set(0.75, 0, -0.1);
        note.mesh.visible = false;
        drawChar(me, T, ME, { mode: "stand", expr: "smile_closed", look: 0.5, prop: ["hold", (p, hx, hy, u) => { p.poly([[hx - 22 * u, hy - 40 * u], [hx + 22 * u, hy - 40 * u], [hx + 22 * u, hy + 4 * u], [hx - 22 * u, hy + 4 * u]], "#fff59a", 1.6 * u); }, 0.6] }, 0.9, "me");
        drawChar(ak, T, AKARI_HOME, { mode: "stand", expr: "smile", look: -0.6, headTilt: 8 }, 1, "ak");
        fxA.mesh.position.set(0.5, 1.2, 0.3); fxA.draw(`${fq(T)}`, (g) => sparkles(g, T, 1, 14, 300, 240, 280, 220));
        c = camLerp({ pos: [0.25, 1.35, 4.8], look: [0.25, 1.2, 0], fov: 46, focus: 4, cInf: 5 }, { pos: [0.25, 1.3, 4.1], look: [0.25, 1.2, 0], fov: 46, focus: 3.3, cInf: 6 }, ease(ramp(T, T0, T1)));
      }
      return c;
    },
  };
};

// ================================================================ walking home in the rain, one umbrella; she grabs your hand
export const rainSet = (T0: number, GRAB: number, T1: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#2a2a5a", "#8a7ab0"));
  const street = new THREE.Mesh(new THREE.PlaneGeometry(40, 80), toon("#4a4a64")); street.rotation.x = -Math.PI / 2; street.position.z = -20; root.add(street);
  const walkM = toon("#7a7a90");
  root.add(box(3, 0.15, 80, walkM, -4.5, 0, -20), box(3, 0.15, 80, walkM, 4.5, 0, -20));
  // houses with warm windows both sides
  const hm = [toon("#e8d8c8"), toon("#d8c8d8"), toon("#c8d8e0")], rm = toon("#5a4a6a");
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) {
    const z = 2 - i * 5, x = s * 8.5, h = 4 + hash(i, s + 3) * 2;
    root.add(box(5, h, 4.5, hm[(i + (s > 0 ? 1 : 0)) % 3], x, 0, z), box(5.4, 0.4, 4.9, rm, x, h, z));
    for (let k = 0; k < 2; k++) { const w = glowDisc(0.7, WARM); w.position.set(x - s * 2.52, 1.6 + k * 1.8, z + (k - 0.5) * 1.4); root.add(w); }
  }
  // street lamps + puddles with lamp reflections
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
    const z = -1 - i * 8; root.add(box(0.1, 3.4, 0.1, toon("#2a2a3a"), s * 3.4, 0, z));
    const l = glowDisc(1.1, "#ffe0a0"); (l.material as THREE.MeshBasicMaterial).color.set("#ffe0a0").multiplyScalar(2); l.position.set(s * 3.4, 3.45, z); root.add(l);
    const r = glowDisc(1.4, "#ffe0a0"); r.rotation.x = -Math.PI / 2; r.position.set(s * 2.6, 0.03, z + 0.8); root.add(r);
  }
  const pl = new THREE.PointLight("#ffd8a0", 4, 7, 1.4); pl.position.set(1.2, 3.2, 1.5); root.add(pl);
  // rain streaks (stateless) + splash rings
  const rainM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#cfe0ff").multiplyScalar(1.2), transparent: true, opacity: 0.55, depthWrite: false, fog: false });
  const drops: THREE.Mesh[] = []; for (let i = 0; i < 260; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.45), rainM); root.add(noink(d)); drops.push(d); }
  const splashM = new THREE.MeshBasicMaterial({ color: "#cfe0ff", transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
  const splashes: THREE.Mesh[] = []; for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.06, 16), splashM.clone()); s.rotation.x = -Math.PI / 2; root.add(noink(s)); splashes.push(s); }
  const me = charCard(), ak = charCard(); root.add(me.mesh, ak.mesh);
  const umb = umbrella("#ff8ab0"); root.add(umb);
  const fxA = fx(root, 2.6), fxH = fx(root, 1.0);
  const big = new Card(0.9, { dw: 600, dh: 1000, ax: 300, ay: 500, res: 1.3 }); big.mesh.position.set(0, 30, 40); root.add(big.mesh);
  lights(root, "#a8b0ff", 1.0, "#6a6aa0", "#1a1a2a", 1.0, [-3, 6, 4]);
  return {
    root, light: "golden", bg: "#2a2a5a", fog: new THREE.Fog("#5a5080", 12, 48),
    update: (t, T) => {
      const z = lerp(-1.0, 0.6, ramp(T, T0, T1)), grabbed = T > GRAB;
      me.mesh.position.set(-0.36, 0, z); ak.mesh.position.set(0.36, 0, z);
      umb.position.set(0.05, 0, z - 0.05); umb.rotation.z = -0.08 + Math.sin(T * 3) * 0.02;
      const laugh = !grabbed && Math.sin(T * 2.2) > -0.3;
      drawChar(me, T, ME, { mode: "stroll", phase: T * 1.1, expr: grabbed ? "smile" : laugh ? "laugh" : "relief", look: 0.4 }, grabbed ? 0.9 : 0.25, "me");
      drawChar(ak, T, AKARI, { mode: "stroll", phase: T * 1.1 + 0.5, expr: grabbed ? "smile_closed" : laugh ? "laugh" : "relief_open", look: -0.4, prop: ["hold", () => undefined, 0.92] }, grabbed ? 1 : 0.3, "ak");
      drops.forEach((d, i) => { const ph = ((T * 1.6 + hash(i, 1)) % 1 + 1) % 1; d.position.set((hash(i, 2) - 0.5) * 9, 5 - ph * 5.4, z + 2.5 - hash(i, 3) * 9); d.visible = !(Math.abs(d.position.x - 0.05) < 1.0 && Math.abs(d.position.z - z) < 1.0 && d.position.y < 2.1); });
      splashes.forEach((s, i) => { const ph = ((T * 2 + hash(i, 5)) % 1 + 1) % 1; s.position.set((hash(i, 6) - 0.5) * 7, 0.03, z + 2 - hash(i, 7) * 7); s.scale.setScalar(1 + ph * 3); (s.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - ph); });
      fxH.mesh.visible = false; big.mesh.visible = false;
      let c: CamM;
      if (!grabbed) {
        fxA.mesh.position.set(0, 1.7, z + 0.2); fxA.draw(`${fq(T)}`, (g) => { if (laugh) { drawWord(g, "HAHA", 190, 250, ((T - T0) % 1.4) / 0.4, 52, "#ffffff", -0.12); drawWord(g, "HAHA", 420, 200, ((T - T0 - 0.5) % 1.4) / 0.4, 52, "#ffffff", 0.12); } });
        c = camLerp({ pos: [0.2, 1.2, z + 4.2], look: [0, 1.35, z], fov: 44, focus: 4.2, cInf: 7 }, { pos: [0.1, 1.25, z + 3.3], look: [0, 1.4, z], fov: 44, focus: 3.3, cInf: 8 }, ease(ramp(T, T0, GRAB)));
      } else if (T < GRAB + 1.4) {
        // close-up insert: her hand finds yours, rain behind, sparkles
        big.mesh.visible = true;
        big.draw(`${fq(T)}`, (g) => {
          const gr = g.createLinearGradient(0, 0, 0, 1000); gr.addColorStop(0, "#2a2060"); gr.addColorStop(1, "#8a5a9a"); g.fillStyle = gr; g.fillRect(0, 0, 600, 1000);
          g.strokeStyle = "rgba(220,230,255,0.45)"; g.lineWidth = 3; for (let i = 0; i < 60; i++) { const ph = ((T * 1.4 + hash(i, 1)) % 1); const x = hash(i, 2) * 600, y = ph * 1100 - 80; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 50); g.stroke(); }
          g.translate(0, 120);
          const glo = g.createRadialGradient(300, 300, 0, 300, 300, 260); glo.addColorStop(0, `rgba(255,140,190,${0.55 * ramp(T, GRAB + 0.3, GRAB + 0.8)})`); glo.addColorStop(1, "rgba(255,140,190,0)"); g.fillStyle = glo; g.fillRect(0, 0, 600, 600);
          g.save(); g.translate(300, 310); g.scale(1.15, 1.15); g.translate(-300, -300); hands(g, SKINS[0], SKINS[1], ease(ramp(T, GRAB, GRAB + 0.5))); g.restore();
          sparkles(g, T, ramp(T, GRAB + 0.3, GRAB + 0.7), 14, 300, 300, 260, 240);
        });
        const k = ease(ramp(T, GRAB, GRAB + 1.4));
        c = { pos: [0, 30, 41.95 - k * 0.15], look: [0, 30, 40], fov: 40, focus: 1.9, cInf: 0 };
        (c as CamM).pink = 0.25 * beat(T, GRAB + 0.2);
      } else {
        fxA.mesh.position.set(0, 1.4, z + 0.2); fxA.draw(`${fq(T)}`, (g) => { sparkles(g, T, 1, 16, 300, 240, 280, 240); heart(g, 300, 120 - 20 * Math.sin(T * 3), 60 * (1 + 0.15 * beat(T, GRAB + 1.4))); });
        c = camLerp({ pos: [0.1, 1.4, z + 3.0], look: [0, 1.4, z], fov: 44, focus: 3, cInf: 8 }, { pos: [0.1, 1.45, z + 2.4], look: [0, 1.45, z], fov: 44, focus: 2.4, cInf: 9 }, ease(ramp(T, GRAB + 1.4, T1)));
      }
      return c;
    },
  };
};

// ================================================================ the sick night: her room, a lamp, you stay up taking care of her
export const sickSet = (T0: number, ASK: number, KNOW: number, REAL: number, T1: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#0a1030", "#2a3a7a"));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), toon("#ffffff", floorWood(3))); floor.rotation.x = -Math.PI / 2; root.add(floor);
  const wm = wallMat("#e8d8f0");
  root.add(box(10, 3.2, 0.2, wm, 0, 0, -2.2), box(0.2, 3.2, 8, wm, -3.2, 0, 1.6));
  win(root, 1.5, 1.9, -2.08, 1.4, 1.2, "#2a4aa0");
  const moonD = glowDisc(0.6, "#fff2d8"); moonD.position.set(1.8, 2.25, -2.05); root.add(moonD);
  // bed + blanket + pillow, nightstand with a lamp, a bowl and towel
  const wood = toon("#8a5a3a"), white = toon("#f6f3ec");
  root.add(box(1.5, 0.35, 2.3, wood, -0.6, 0, -0.95), box(1.5, 1.0, 0.12, wood, -0.6, 0, -2.08), box(1.4, 0.22, 2.2, white, -0.6, 0.35, -0.95), box(0.9, 0.2, 0.45, white, -0.6, 0.57, -1.75));
  root.add(box(1.46, 0.16, 1.45, toon("#ff9ab8"), -0.6, 0.57, -0.38));
  root.add(box(0.5, 0.6, 0.45, wood, 0.6, 0, -1.6), box(0.12, 0.4, 0.12, toon("#f4efe4"), 0.6, 0.6, -1.6));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.25, 16, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(WARM).multiplyScalar(1.6), side: THREE.DoubleSide })); shade.position.set(0.6, 1.1, -1.6); root.add(shade);
  const glow = glowDisc(1.6, WARM); glow.position.set(0.6, 1.1, -1.55); root.add(glow);
  const lamp = new THREE.PointLight(WARM, 6, 6, 1.4); lamp.position.set(0.6, 1.2, -1.3); root.add(lamp);
  const ak = charCard(), me = charCard(); root.add(ak.mesh, me.mesh);
  ak.mesh.position.set(-0.6, 0.38, -1.25); me.mesh.position.set(0.55, 0.05, -0.1);
  const towel = new Card(0.36, { dw: 600, dh: 300, ax: 300, ay: 150, res: 0.8 }); towel.draw("t", (g) => { g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.roundRect(40, 60, 520, 180, 50); g.fill(); g.stroke(); g.strokeStyle = "#9fd8ff"; g.lineWidth = 10; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(140 + i * 100, 90); g.lineTo(140 + i * 100, 210); g.stroke(); } });
  root.add(towel.mesh);
  const fxA = fx(root, 2.0), fxB = fx(root, 1.4);
  lights(root, "#8aa0ff", 0.8, "#4a4a8a", "#120a1a", 0.8, [3, 5, 3]);
  return {
    root, light: "golden", bg: "#0a1030",
    update: (t, T) => {
      const asking = T > ASK && T < KNOW, real = T > REAL;
      drawChar(ak, T, AKARI_PJ, { mode: "sit", expr: asking ? "smile" : T < ASK ? "pained" : "smile_closed", look: asking || real ? 0.6 : 0.2, headTilt: 8 }, T < ASK ? 0.7 : 0.9, "ak");
      // towel rests on her forehead (head is ~1.45 m up when sitting in bed)
      towel.mesh.position.set(-0.6, 0.38 + 0.86, -1.18); towel.mesh.visible = T < ASK + 0.3;
      drawChar(me, T, ME, { mode: "sit", expr: real ? "smile_closed" : T > KNOW ? "neutral" : T < ASK ? "nervous" : "shock", look: -0.6, headTilt: real ? -6 : 0 }, real ? 0.4 + 0.6 * ramp(T, REAL, REAL + 0.8) : 0, "me");
      fxB.mesh.visible = !asking; fxB.mesh.position.set(0.55, 1.25, 0); fxB.draw(`${fq(T)}`, (g) => { if (T < ASK) sweat(g, 420, 200, ramp(T, T0 + 0.3, T0 + 0.7)); if (real) { const b = beat(T, REAL); heart(g, 300, 220, 70 * (1 + 0.35 * b)); } else if (T > KNOW) drawQuestion(g, 300, 220, (T - KNOW) / 0.4, 80, "#ffffff"); });
      fxA.mesh.position.set(-0.1, 0.9, -0.8); fxA.draw(`${fq(T)}`, (g) => sparkles(g, T, real ? ramp(T, REAL, REAL + 0.6) : 0.25, 10, 300, 240, 260, 220));
      let c: CamM;
      if (T < ASK) c = camLerp({ pos: [1.6, 1.5, 2.6], look: [-0.2, 0.95, -0.9], fov: 46, focus: 3.2, cInf: 6 }, { pos: [1.2, 1.4, 1.9], look: [-0.3, 1.0, -1.0], fov: 46, focus: 2.6, cInf: 7 }, ease(ramp(T, T0, ASK)));
      else if (T < KNOW) c = camLerp({ pos: [0.2, 1.3, 0.7], look: [-0.55, 1.18, -1.25], fov: 42, focus: 2.0, cInf: 9 }, { pos: [0.0, 1.3, 0.35], look: [-0.58, 1.2, -1.25], fov: 42, focus: 1.7, cInf: 10 }, ease(ramp(T, ASK, KNOW)));
      else {
        c = camLerp({ pos: [-0.5, 1.15, 1.6], look: [0.5, 1.0, -0.1], fov: 42, focus: 1.9, cInf: 9 }, { pos: [-0.25, 1.1, 1.15], look: [0.52, 1.02, -0.1], fov: 42, focus: 1.45, cInf: 10 }, ease(ramp(T, KNOW, T1)));
        if (real) { const b = beat(T, REAL); c.fov = (c.fov ?? 42) * (1 - 0.035 * b); (c as CamM).pink = 0.3 * b; }
      }
      return c;
    },
  };
};
