// New sets for "You Randomly Turned Into Luffy" (Crazy Theory #5): the school hallway, training on deck,
// the giant warlord and the shadow on the throne. All designs are original. Times are video seconds.
import * as THREE from "three";
import { Card, box, camLerp, ease, glowDisc, hash, lerp, ramp, toon } from "../no-pain/kit";
import { YOU } from "../no-pain/mascot";
import { Pen, SKINS, bodyFront, fxRing, Outfit } from "../no-pain/toon";
import { drawWord } from "../no-pain/props";
import { DAY_SEA, DECK, buildShip, ocean } from "../pirate-test/scene";
import { drawTricorn } from "../pirate/props";
import { Cam2, Set2, backdrop, cloudLayer, drawYou, fq, fxCard, lights, noink, ride, shake, youCard } from "../pirate/sets";

const INK = "#0a0a12";
const label = (g: CanvasRenderingContext2D, txt: string, x: number, y: number, size: number, col: string) => {
  g.font = `900 ${size}px Arial Black, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineJoin = "round"; g.lineWidth = size * 0.22; g.strokeStyle = INK; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y);
};
/** big puffy anime clouds: white tops, blue-shaded bellies */
export const puffyClouds = (root: THREE.Object3D, n = 8, y = 18, z = -75) => {
  for (let i = 0; i < n; i++) {
    const c = new Card(26 + hash(i, 1) * 18, { dw: 600, dh: 360, ax: 300, ay: 180, res: 0.5 });
    c.draw("c", (g) => {
      const blobs = [...Array(9)].map((_, k) => ({ x: 90 + hash(i * 11 + k, 2) * 420, y: 150 + hash(i * 11 + k, 3) * 110 - Math.sin((k / 8) * Math.PI) * 60, r: 55 + hash(i * 11 + k, 4) * 60 }));
      g.fillStyle = "#7fb6f0"; for (const b of blobs) { g.beginPath(); g.arc(b.x, b.y + 14, b.r, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = "#ffffff"; for (const b of blobs) { g.beginPath(); g.arc(b.x - 4, b.y - 6, b.r * 0.92, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = "#d8ecff"; for (const b of blobs) { g.beginPath(); g.arc(b.x + 6, b.y + 12, b.r * 0.55, 0, Math.PI * 2); g.fill(); }
    });
    c.mesh.position.set(-70 + i * 19 + hash(i, 5) * 8, y + hash(i, 6) * 14, z - hash(i, 7) * 15); root.add(c.mesh);
  }
};

// ================================================================ walking to class... and boom
export const hallSet = (LUFFY: number, BOOM: number): Set2 => {
  const root = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 60), toon("#e8d8b0")); floor.rotation.x = -Math.PI / 2; root.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(6, 60), toon("#f4f0e8", undefined, { side: THREE.DoubleSide })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.4; root.add(ceil);
  const wallM = toon("#f2e2c4");
  for (const s of [-1, 1]) {
    root.add(box(0.2, 3.4, 60, wallM, s * 3, 1.7, -20));
    for (let i = 0; i < 40; i++) { // lockers
      const z = 4 - i * 0.62, col = ["#1e8be8", "#ff5a3c", "#ffc21e"][Math.floor(i / 8) % 3];
      root.add(box(0.35, 1.9, 0.58, toon(col), s * 2.78, 0.95, z));
      const vent = box(0.02, 0.25, 0.4, toon("#0a0a12"), s * 2.6, 1.6, z); root.add(vent);
    }
  }
  for (let i = 0; i < 8; i++) { const l = glowDisc(0.9, "#ffffff"); l.position.set(0, 3.35, 2 - i * 5); l.rotation.x = Math.PI / 2; root.add(l); }
  lights(root, "#fff6e0", 2.0, "#ffffff", "#c0a080", 1.3, [1, 6, 4]);
  const kids = [0, 1, 2].map((i) => { const c = new Card(1.0, { res: 1 }); c.mesh.position.set([-1.6, 1.5, -1.2][i], 0, [-6, -9, -12][i]); root.add(c.mesh); return c; });
  const KID: Outfit[] = [{ ...YOU, jacket: "#3a8a5a", hat: "hair", hair: "#d68a3a", skin: SKINS[0] }, { ...YOU, jacket: "#8a4ab0", hat: "hair", hair: "#1d1b2b", skin: SKINS[3] }, { ...YOU, jacket: "#e0b040", hat: "hair", hair: "#3a2216", skin: SKINS[2] }];
  const you_ = youCard(); root.add(you_.mesh);
  const ring = fxCard(2.6); root.add(ring.mesh);
  const word = fxCard(2.4); root.add(word.mesh);
  return {
    root, light: "day", bg: "#f4f0e8",
    update: (t, T) => {
      const z = 1.2 - T * 0.9;
      you_.mesh.position.set(0, 0, z);
      if (T < LUFFY) you_.draw(`s${fq(T)}`, (g) => bodyFront(new Pen(g), YOU, { mode: "stroll", phase: T * 2.2, expr: "neutral", seed: 42, look: 0.2 }));
      else drawYou(you_, T, { k: 0.6 * Math.exp(-(T - LUFFY) * 2) + 0.15, opts: { mode: T < LUFFY + 0.6 ? "stand" : "stroll", phase: T * 2.2, expr: T < LUFFY + 0.8 ? "shock" : "grin" } as never, extra: (g) => drawTricorn(g, 300, 230, 250) });
      kids.forEach((k, i) => k.draw(`${T > LUFFY ? 1 : 0}`, (g) => bodyFront(new Pen(g), KID[i], { mode: "stand", expr: T > LUFFY + 0.2 ? "shock" : "neutral", look: i % 2 ? -0.5 : 0.5, seed: 200 + i })));
      ring.mesh.position.set(0, 1.2, z + 0.05); ring.draw(`${fq(T)}`, (g) => { const r = (T - LUFFY) / 0.5; if (r > 0 && r < 1) fxRing(new Pen(g), r); }); ring.tint(1.2, 1.8, 2.2);
      word.mesh.position.set(0, 2.1, z + 0.3); word.draw(`${fq(T)}`, (g) => drawWord(g, "BOOM!", 300, 300, (T - BOOM) / 0.5, 120, "#ffcf4d"));
      const c: Cam2 = camLerp({ pos: [0.3, 1.25, z + 3.4], look: [0, 1.0, z], fov: 48, focus: 3.4, cInf: 3 }, { pos: [0.2, 1.2, z + 2.4], look: [0, 1.15, z], fov: 48, focus: 2.4, cInf: 3 }, ease(T / BOOM));
      c.flash = T > BOOM - 0.05 ? Math.min(1, (T - BOOM + 0.05) / 0.12) : 0;
      return shake(c, T, LUFFY, 0.05);
    },
  };
};

// ================================================================ training on deck, every single day
export const trainSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#3a90e0", "#e8f6ff"));
  puffyClouds(root);
  const sun = glowDisc(18, "#fff4c0"); sun.position.set(14, 30, -90); root.add(sun);
  const sea = ocean(0.3, DAY_SEA); root.add(sea.mesh);
  const sh = buildShip(); root.add(sh.ship);
  const you_ = youCard(); you_.mesh.position.set(0, DECK, 2.2); sh.ship.add(you_.mesh);
  const ring = fxCard(2.2); ring.mesh.position.set(0.35, DECK + 1.25, 2.4); sh.ship.add(ring.mesh);
  const counter = new Card(2.2, { dw: 600, dh: 300, ax: 300, ay: 150, res: 1 }); sh.ship.add(counter.mesh); counter.mesh.position.set(0, DECK + 2.6, 2.0);
  lights(root, "#fff1d6", 2.4, "#dcecff", "#2a6a9a", 1.0, [3, 6, 4]);
  return {
    root, light: "day", bg: "#3a90e0",
    update: (t, T) => {
      sea.update(T); ride(sh.ship, 0, 0, T, 0.3); sh.update(T);
      const u = ramp(T, T0, T1), beat = (T - T0) * 3.2, hit = beat % 1, n = Math.floor(beat);
      const day = Math.max(1, Math.round(Math.pow(u, 1.6) * 365));
      drawYou(you_, T, { k: 0.1 + 0.9 * u, opts: { expr: u > 0.6 ? "grin" : "stern", look: -0.2, headTilt: -4, prop: ["hold", () => undefined, hit < 0.35 ? 0.95 : 0.35] } });
      ring.draw(`${fq(T)}`, (g) => { if (hit < 0.4 && u > 0.15) fxRing(new Pen(g), hit / 0.4); }); ring.tint(1.0 + u, 1.4 + u, 1.8 + u);
      counter.draw(`${day}`, (g) => label(g, `DAY ${day}`, 300, 150, 110, u > 0.95 ? "#7fdcff" : "#ffcf4d"));
      void n;
      let c: Cam2 = camLerp({ pos: [3.2, DECK + 1.4, 6.4], look: [0, DECK + 1.3, 2.2], fov: 46, focus: 4.6, cInf: 3 }, { pos: [-2.6, DECK + 1.2, 5.6], look: [0, DECK + 1.5, 2.2], fov: 46, focus: 4.2, cInf: 3 }, ease(u));
      c.pos[1] += sh.ship.position.y * 0.7; c.look[1] += sh.ship.position.y * 0.7;
      if (hit < 0.12) c = shake(c, T, T - hit, 0.03 * u, 0.12);
      return c;
    },
  };
};

// ================================================================ the giant warlord on the horizon (original design)
const drawGiant = (g: CanvasRenderingContext2D, T: number) => {
  const w = 1000, h = 1400; g.clearRect(0, 0, w, h);
  g.fillStyle = "#14101c"; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = "round";
  g.beginPath(); // body: wide shoulders, flaring coat
  g.moveTo(500, 260); g.bezierCurveTo(330, 270, 180, 330, 150, 460); g.lineTo(90, 1400); g.lineTo(910, 1400); g.lineTo(850, 460); g.bezierCurveTo(820, 330, 670, 270, 500, 260); g.fill(); g.stroke();
  g.beginPath(); g.arc(500, 220, 110, 0, Math.PI * 2); g.fill(); g.stroke(); // head
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(500 + s * 70, 150); g.bezierCurveTo(500 + s * 170, 90, 500 + s * 210, -10, 500 + s * 160, -90); g.bezierCurveTo(500 + s * 150, 10, 500 + s * 120, 80, 500 + s * 30, 120); g.fill(); g.stroke(); } // horns
  g.save(); g.translate(820, 520); g.rotate(-0.5); g.fillRect(-30, -620, 60, 760); g.strokeRect(-30, -620, 60, 760); g.beginPath(); g.ellipse(0, -640, 95, 140, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); // club
  const gl = 0.75 + 0.25 * Math.sin(T * 9);
  g.fillStyle = `rgba(255,214,60,${gl})`; g.shadowColor = "#ffd23c"; g.shadowBlur = 40;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(500 + s * 30, 215); g.lineTo(500 + s * 80, 200); g.lineTo(500 + s * 75, 228); g.closePath(); g.fill(); }
  g.shadowBlur = 0; g.fillStyle = "#ff3b3b"; g.fillRect(380, 380, 240, 18); // sash
};
export const giantSet = (T0: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#2a0a1e", "#ff5a3a"));
  const sea = ocean(0.45, { deep: "#1a0a2a", mid: "#4a1a3a", crest: "#ff7a4a", foam: 0.7 }); root.add(sea.mesh);
  const giant = new Card(26, { dw: 1000, dh: 1400, ax: 500, ay: 1300, res: 0.7 }); giant.mesh.position.set(-1, -3, -58); root.add(giant.mesh);
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3), toon("#4a3a44")); rock.scale.set(1.2, 0.7, 1); rock.position.set(0, 0.1, 0); root.add(rock);
  const you_ = youCard(); you_.mesh.position.set(0, 0.95, 0.2); root.add(you_.mesh);
  lights(root, "#ff8a5a", 2.0, "#8a3a6a", "#100410", 0.9, [-4, 4, 6]);
  return {
    root, light: "golden", bg: "#2a0a1e",
    update: (t, T) => {
      sea.update(T, (x, z, h) => (Math.hypot(x, z) < 1.6 ? Math.min(h, 0) : h));
      const u = T - T0;
      giant.draw(`${fq(T) % 12}`, (g) => drawGiant(g, T)); giant.mesh.position.y = -3 + ease(ramp(u, 0, 1.2)) * 4;
      drawYou(you_, T, { k: 0.7 + 0.3 * Math.sin(T * 6), opts: { expr: "stern", look: -0.2, headTilt: -6, prop: ["hold", () => undefined, 0.55] } });
      const c: Cam2 = camLerp({ pos: [0.6, 1.3, 5.2], look: [0, 5.5, -40], fov: 52, focus: 5, cInf: 2 }, { pos: [0.4, 1.2, 4.2], look: [0, 7, -40], fov: 52, focus: 4, cInf: 2 }, ease(u / 2));
      return shake(c, T, T0 + 1.0, 0.06, 0.5);
    },
  };
};

// ================================================================ the shadow on the throne (original design)
const drawShadow = (g: CanvasRenderingContext2D, T: number, eyes: number) => {
  const w = 600, h = 1000; g.clearRect(0, 0, w, h);
  g.fillStyle = "#050308";
  g.beginPath(); g.moveTo(300, 260); g.bezierCurveTo(170, 280, 120, 420, 110, 980); g.lineTo(490, 980); g.bezierCurveTo(480, 420, 430, 280, 300, 260); g.fill();
  g.beginPath(); g.arc(300, 210, 75, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 5; i++) { const x = 230 + i * 35; g.beginPath(); g.moveTo(x - 14, 160); g.lineTo(x, 70 + (i % 2) * 30 + (i === 2 ? -30 : 0)); g.lineTo(x + 14, 160); g.fill(); }
  if (eyes > 0) { g.fillStyle = `rgba(255,255,255,${eyes})`; g.shadowColor = "#d0e8ff"; g.shadowBlur = 30; g.beginPath(); g.ellipse(272, 212, 16, 6, 0.15, 0, Math.PI * 2); g.ellipse(328, 212, 16, 6, -0.15, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0; }
  void T;
};
export const throneSet = (T0: number): Set2 => {
  const root = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 60), toon("#3a2a4a")); floor.rotation.x = -Math.PI / 2; root.add(floor);
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 40), toon("#b01e2e")); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.01, -10); root.add(carpet);
  root.add(box(30, 20, 0.5, toon("#1a1226"), 0, 10, -24));
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { root.add(box(1.0, 14, 1.0, toon("#e8dcc8"), s * 4.2, 7, -2 - i * 4)); root.add(box(1.4, 0.4, 1.4, toon("#d4b04a"), s * 4.2, 0.2, -2 - i * 4)); }
  for (const s of [-1, 1]) { const cur = box(3, 16, 0.3, toon("#7a1020"), s * 6.5, 8, -22); root.add(cur); }
  const throne = new THREE.Group(); throne.add(box(3.4, 1.2, 2.4, toon("#d4b04a"), 0, 0.6, 0), box(3.4, 6.5, 0.6, toon("#d4b04a"), 0, 3.6, -1.0), box(2.6, 5.6, 0.2, toon("#8a1424"), 0, 3.6, -0.65), box(0.6, 2.0, 2.4, toon("#c49a3a"), -1.7, 1.6, 0), box(0.6, 2.0, 2.4, toon("#c49a3a"), 1.7, 1.6, 0));
  throne.position.set(0, 0.6, -20); root.add(throne); root.add(box(6, 0.6, 5, toon("#4a3a5a"), 0, 0.3, -20));
  const fig = new Card(2.4, { res: 1 }); fig.mesh.position.set(0, 1.8, -19.4); root.add(fig.mesh);
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 26), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe8c0").multiplyScalar(0.35), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
  shaft.position.set(0, 10, -18); shaft.rotation.z = 0.18; root.add(noink(shaft));
  lights(root, "#c0a0ff", 1.0, "#5a3a8a", "#0a0610", 0.7, [2, 8, -10]);
  return {
    root, light: "golden", bg: "#0a0610",
    update: (t, T) => {
      const u = T - T0, eyes = ramp(u, 1.0, 1.25);
      fig.draw(`${eyes.toFixed(2)}`, (g) => drawShadow(g, T, eyes));
      const c: Cam2 = camLerp({ pos: [0, 2.0, 4], look: [0, 3.2, -20], fov: 40, focus: 20, cInf: 2 }, { pos: [0, 2.6, -11], look: [0, 3.4, -20], fov: 40, focus: 8.6, cInf: 2 }, ease(u / 2));
      return eyes > 0 ? shake(c, T, T0 + 1.0, 0.04, 0.3) : c;
    },
  };
};
