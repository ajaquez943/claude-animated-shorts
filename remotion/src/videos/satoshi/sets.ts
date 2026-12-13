// Sets for "What If You Were Secretly Satoshi Nakamoto?" (Crazy Theory #11). Times are voice seconds. All designs original.
import * as THREE from "three";
import { Card, backdrop, camLerp, ease, lerp, ramp } from "../no-pain/kit";
import { drawWord } from "../no-pain/props";
import { Cam2, Set2, fxCard, lights, shake } from "../pirate/sets";
import { puffyClouds } from "../luffy/sets";
import {
  CLAIM, GOLD, GREEN, GUY, INK, ORANGE, RED, SUIT, TOWNS, YOU, board, box, charCard, coin, drawChar, fq, glowDisc, ground, hash, laptop, newspaper,
  pizzaBox, screen, screenCard, speedLines, tag, toon, tower,
} from "./kit";

export type CamS = Cam2 & { red?: number };
const fx = (root: THREE.Object3D, w = 2.4) => { const c = fxCard(w); root.add(c.mesh); return c; };
const spike = (T: number, at: number, d = 0.25) => (T >= at && T < at + d ? 1 - (T - at) / d : 0);
const F = "'Inter Display', Inter, Arial Black, sans-serif";

/** your dark room: desk, chair, window onto a night city, the laptop glowing */
const room = (root: THREE.Object3D, dust = false) => {
  root.add(backdrop("#0a0c18", "#1a1c30"));
  root.add(box(8, 4, 0.2, toon(dust ? "#5a5248" : "#3a3a4a"), 0, 0, -1.4), box(8, 0.1, 6, toon("#4a3a30"), 0, -0.1, 0), box(0.2, 4, 6, toon(dust ? "#5a5248" : "#34344a"), -2.6, 0, 1));
  const win = new Card(1.8, { dw: 900, dh: 600, ax: 450, ay: 300, res: 0.6 }); win.mesh.position.set(1.4, 1.9, -1.28); root.add(win.mesh);
  win.draw("w", (g) => { g.fillStyle = "#141a3a"; g.fillRect(0, 0, 900, 600); for (let i = 0; i < 12; i++) { const h = 150 + hash(i, 1) * 300, x = i * 76; g.fillStyle = "#22284a"; g.fillRect(x, 600 - h, 70, h); g.fillStyle = "#ffd88a"; for (let k = 0; k < 14; k++) if (hash(i * 20 + k, 2) > 0.55) g.fillRect(x + 8 + (k % 3) * 20, 600 - h + 14 + Math.floor(k / 3) * 30, 10, 14); } g.strokeStyle = "#2a2a3a"; g.lineWidth = 24; g.strokeRect(0, 0, 900, 600); g.fillStyle = "#2a2a3a"; g.fillRect(440, 0, 20, 600); });
  if (dust) root.add(box(8, 4, 0.2, toon("#5a5248"), 0, 0, 1.3));
  root.add(box(1.6, 0.06, 0.8, toon("#6a4a30"), 0, 0.74, -0.2));
  for (const [x, z] of [[-0.75, -0.55], [0.75, -0.55], [-0.75, 0.15], [0.75, 0.15]]) root.add(box(0.06, 0.74, 0.06, toon("#4a3020"), x, 0, z));
  root.add(box(0.5, 0.06, 0.5, toon("#2a2a30"), 0.12, 0.6, -0.85), box(0.5, 0.7, 0.06, toon("#2a2a30"), 0.12, 0.63, -1.12), box(0.08, 0.6, 0.08, toon("#2a2a30"), 0.12, 0, -0.85));
  const lt = laptop(root, -0.28, 0.8, -0.1, 1); lt.group.rotation.y = Math.PI - 0.35;
  const glow = new THREE.PointLight("#7ab8ff", 6, 3, 1.5); glow.position.set(0, 1.05, -0.4); root.add(glow);
  const key = new THREE.PointLight("#c8d0ff", 5, 6, 1.2); key.position.set(1.2, 2.2, 1.6); root.add(key);
  return lt;
};

// ================================================================ 1. hook: a hooded figure, a laptop, a gold key on the screen
export const hookSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); const lt = room(root);
  const you = charCard(1.0); you.mesh.position.set(0.12, 0.2, -0.72); root.add(you.mesh);
  const q = fx(root, 0.8); q.mesh.position.set(0.35, 1.6, -0.6);
  lights(root, "#a8b4e0", 1.5, "#5a5a7a", "#241c20", 0.9, [2, 5, 4]);
  return {
    root, light: "golden", bg: "#0a0c18", fog: null,
    update: (t, T) => {
      lt.screen.draw(`${fq(T)}`, (g) => screen(g, "key", T, 1));
      drawChar(you, T, YOU, { mode: "sit", expr: "neutral", look: T < T0 + 1.1 ? 0 : 0.6, headTilt: 0 }, undefined, "y");
      q.draw(`${fq(T)}`, (g) => drawWord(g, "?", 300, 300, (T - T0 - 1.2) / 1.2, 220, "#ffffff"));
      you.mesh.visible = T > T0 + 0.5; return camLerp({ pos: [-0.17, 1.03, -0.38], look: [-0.335, 0.99, 0.05], fov: 46, focus: 0.47, cInf: 6 }, { pos: [0.5, 1.3, 2.0], look: [0.1, 1.2, -0.7], fov: 48, focus: 2.7, cInf: 3 }, ease(ramp(T, T0 + 0.5, T1)));
    },
  };
};

// ================================================================ 2. 2008: the banks are collapsing, everybody's losing money
export const bankSet = (T0: number, CRACK: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#5a6a8a", "#c8c0b0")); ground(root, "#7a7a82", 300, -40);
  for (let i = 0; i < 10; i++) tower(root, (i % 2 ? 1 : -1) * (14 + hash(i, 1) * 6), -10 - Math.floor(i / 2) * 14, 10, 10, 20 + hash(i, 2) * 30, i);
  const bank = new THREE.Group(); const st = toon("#e8e0d0");
  bank.add(box(9, 0.6, 4, st, 0, 0, 0), box(9, 1.2, 3.6, st, 0, 5.2, 0));
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 4.6, 14), st); c.position.set(-3.6 + i * 1.44, 2.9, 1.4); bank.add(c); }
  const pd = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 5.2, 1.6, 4), st); pd.rotation.y = Math.PI / 4; pd.scale.z = 0.4; pd.position.set(0, 7.2, 0.4); bank.add(pd);
  bank.position.set(0, 0, -6); root.add(bank);
  const sign = new Card(4, { dw: 800, dh: 160, ax: 400, ay: 80, res: 0.8 }); sign.mesh.position.set(0, 5.8, -4.15); root.add(sign.mesh);
  sign.draw("s", (g) => { g.fillStyle = INK; g.font = `900 120px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BANK", 400, 84); });
  const crack = fx(root, 6); crack.mesh.position.set(0, 3.4, -4.1);
  const ppl = Array.from({ length: 7 }, (_, i) => { const c = charCard(); c.mesh.position.set(-3 + i * 1.0, 0, 0.5 + (i % 2) * 0.8); root.add(c.mesh); return c; });
  const chart = fx(root, 2.6); chart.mesh.position.set(2.8, 2.6, -1);
  lights(root, "#e8e0d0", 1.8, "#a8b0c8", "#4a4a4a", 1.0, [4, 7, 5]);
  return {
    root, light: "day", bg: "#5a6a8a",
    update: (t, T) => {
      crack.draw(`${fq(T)}`, (g) => { const k = ramp(T, CRACK, CRACK + 0.4); if (k <= 0) return; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(300, 40); let x = 300; for (let i = 1; i <= 8; i++) { x += (hash(i, 5) - 0.5) * 120; g.lineTo(x, 40 + i * 64 * k); } g.stroke(); });
      bank.rotation.z = ramp(T, CRACK, CRACK + 1.5) * 0.04; bank.position.y = -ramp(T, CRACK, CRACK + 1.5) * 0.5;
      ppl.forEach((c, i) => drawChar(c, T, i % 3 === 0 ? SUIT(i) : TOWNS(i), { mode: "stand", expr: i % 2 ? "shock" : "nervous", look: 0, headTilt: Math.sin(T * 6 + i) * 4, wave: i % 2 ? 0.8 + 0.2 * Math.sin(T * 9 + i) : undefined }, undefined, `p${i}`));
      chart.draw(`${fq(T)}`, (g) => { g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(60, 120, 480, 360, 18); g.fill(); g.stroke(); const k = ramp(T, T0 + 0.3, T1 - 0.5); g.strokeStyle = RED; g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); for (let i = 0; i <= 20 * k; i++) { const x = 100 + i * 20, y = 170 + i * 13 + Math.sin(i * 1.7) * 18; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
      let c: CamS = camLerp({ pos: [0.4, 1.8, 9.5], look: [0, 3.4, -5], fov: 54, focus: 9, cInf: 1.5 }, { pos: [0.2, 1.5, 7.5], look: [0, 2.6, -5], fov: 54, focus: 7, cInf: 1.5 }, ease(ramp(T, T0, T1)));
      c = shake(c, T, CRACK, 0.06, 0.6);
      return c;
    },
  };
};

// ================================================================ 3/4. the laptop screen: the paper, then your fake name
export const screenSet = (mode: "paper" | "name", T0: number, HIT: number, T1: number): Set2 => {
  const root = new THREE.Group(); const lt = room(root);
  const you = charCard(1.0); you.mesh.position.set(0.12, 0.2, -0.72); root.add(you.mesh);
  const pop = fx(root, 0.32); pop.mesh.position.set(-0.2, 1.06, -0.15); pop.mesh.rotation.y = Math.PI - 0.35;
  lights(root, "#a8b4e0", 1.5, "#5a5a7a", "#241c20", 0.9, [2, 5, 4]);
  return {
    root, light: "golden", bg: "#0a0c18", fog: null,
    update: (t, T) => {
      lt.screen.draw(`${fq(T)}`, (g) => mode === "paper" ? screen(g, "paper", T, ramp(T, T0 + 1.0, T0 + 1.4)) : screen(g, "name", T, ramp(T, HIT, HIT + 1.3), T > HIT ? 1 : 0));
      you.mesh.visible = mode === "name" && T < HIT - 0.3;
      drawChar(you, T, YOU, { mode: "sit", expr: "neutral", look: 0 }, undefined, "y");
      pop.draw(`${fq(T)}`, (g) => { if (mode !== "paper") return; const k = ease(ramp(T, HIT, HIT + 0.4)); if (k <= 0) return; g.save(); g.globalAlpha = k; coin(g, 300, 260, 150 * k, Math.sin(T * 4) * 0.6); g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 8; g.font = `900 80px ${F}`; g.textAlign = "center"; g.strokeText("BITCOIN", 300, 500); g.fillText("BITCOIN", 300, 500); g.restore(); });
      const over: Cam2 = { pos: [-0.11, 1.03, -0.56], look: [-0.335, 0.97, 0.05], fov: 68, focus: 0.66, cInf: 6 };
      return camLerp(over, { pos: [-0.12, 1.03, -0.53], look: [-0.335, 0.97, 0.05], fov: 62, focus: 0.62, cInf: 6 }, ease(ramp(T, T0, HIT)));
    },
  };
};

// ================================================================ 5. the very first block, with a newspaper headline hidden inside
export const blockSet = (T0: number, NEWS: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#080a1a", "#1a1a3a"));
  const grid = new THREE.GridHelper(80, 40, "#2a5aa8", "#1a3a6a"); root.add(grid);
  const cube = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(ORANGE).multiplyScalar(1.2), transparent: true, opacity: 0.35, depthWrite: false })); cube.position.y = 1.6; root.add(cube);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2, 2, 2)), new THREE.LineBasicMaterial({ color: new THREE.Color(GOLD).multiplyScalar(2) })); edges.position.y = 1.6; root.add(edges);
  const news = fx(root, 1.7); news.mesh.position.set(0, 1.6, 0);
  const lbl = new Card(2.4, { dw: 600, dh: 150, ax: 300, ay: 75, res: 0.8 }); lbl.mesh.position.set(0, 3.0, 0.2); root.add(lbl.mesh);
  lbl.draw("l", (g) => { g.fillStyle = GOLD; g.font = `900 96px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BLOCK #0", 300, 78); });
  const chain = [1, 2, 3].map((i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), new THREE.MeshBasicMaterial({ color: "#2a5aa8", transparent: true, opacity: 0.35 })); m.position.set(i * 2.6, 1.6, -i * 1.5); root.add(m); return m; });
  return {
    root, light: "golden", bg: "#080a1a", fog: new THREE.Fog("#080a1a", 8, 40),
    update: (t, T) => {
      const k = ease(ramp(T, T0, T0 + 0.6)); cube.scale.setScalar(k); edges.scale.setScalar(k); edges.rotation.y = cube.rotation.y = T * 0.3;
      chain.forEach((m, i) => { m.visible = T > T0 + 0.8 + i * 0.3; });
      news.draw(`${fq(T)}`, (g) => newspaper(g, ramp(T, NEWS - 0.3, NEWS + 0.2)));
      return camLerp({ pos: [2.5, 2.4, 6], look: [0, 1.7, 0], fov: 50, focus: 6.4, cInf: 1.5 }, { pos: [0.2, 1.7, 2.6], look: [0, 1.6, 0], fov: 46, focus: 2.6, cInf: 2 }, ease(ramp(T, NEWS - 0.6, NEWS + 0.6)));
    },
  };
};

// ================================================================ 6/7. worth basically nothing; ten thousand bitcoin for two pizzas
export const pizzaSet = (T0: number, PIZZA: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#3a8ae8", "#e8f0ff")); puffyClouds(root, 6, 18, -80); ground(root, "#a8a098", 300, -40);
  for (let i = 0; i < 6; i++) tower(root, (i % 2 ? 1 : -1) * (9 + hash(i, 1) * 5), -10 - Math.floor(i / 2) * 12, 8, 8, 14 + hash(i, 2) * 20, i + 3);
  const guy = charCard(1.05), del = charCard(1.05); guy.mesh.position.set(-0.6, 0, 0.3); del.mesh.position.set(0.7, 0, 0.3); root.add(guy.mesh, del.mesh);
  const price = fx(root, 1.6); price.mesh.position.set(0, 2.15, 0.3);
  const pile = fx(root, 1.6); pile.mesh.position.set(-0.55, 0.9, 0.5);
  const pz = fx(root, 1.4); pz.mesh.position.set(0.7, 1.0, 0.5);
  lights(root, "#fff1d6", 2.2, "#dcecff", "#8a8a7a", 1.1, [4, 7, 5]);
  return {
    root, light: "day", bg: "#3a8ae8",
    update: (t, T) => {
      price.draw(`${fq(T)}`, (g) => T < PIZZA - 0.4 ? tag(g, "1 BTC = $0", "basically nothing", ramp(T, T0 + 0.2, T0 + 0.5), "#6a6a72") : tag(g, "10,000 BTC", "= 2 pizzas", ramp(T, PIZZA, PIZZA + 0.3), ORANGE));
      drawChar(guy, T, GUY, { mode: "stand", expr: T > PIZZA + 0.6 ? "grin" : "smile", look: 0.4, wave: T > PIZZA - 0.2 && T < PIZZA + 0.6 ? 0.5 : undefined }, undefined, "g");
      drawChar(del, T, { ...TOWNS(2), cap: "#d83a3a", hat: "cap" }, { mode: "stand", expr: "smile", look: -0.4 }, undefined, "d");
      const give = ease(ramp(T, PIZZA, PIZZA + 0.7));
      pile.mesh.position.x = lerp(-0.55, 0.45, give);
      pile.draw(`${fq(T)}`, (g) => { if (T < PIZZA - 0.4) return; for (let i = 0; i < 18; i++) coin(g, 200 + (i % 6) * 40 + (Math.floor(i / 6) % 2) * 20, 420 - Math.floor(i / 6) * 50, 40, 0); });
      pz.mesh.position.x = lerp(0.7, -0.45, give);
      pz.draw(`${fq(T)}`, (g) => { if (T < PIZZA - 0.4) return; pizzaBox(g, 300, 380, 1, 0); pizzaBox(g, 300, 310, 1, give); });
      return T < PIZZA - 0.4 ? camLerp({ pos: [0.1, 1.9, 3.6], look: [0, 2.0, 0], fov: 48, focus: 3.6, cInf: 3 }, { pos: [0.1, 1.8, 3.2], look: [0, 1.9, 0], fov: 48, focus: 3.2, cInf: 3 }, ease(ramp(T, T0, PIZZA - 0.4)))
        : camLerp({ pos: [0.1, 1.5, 4.2], look: [0.05, 1.35, 0.3], fov: 50, focus: 3.9, cInf: 3 }, { pos: [0.1, 1.4, 3.6], look: [0.05, 1.3, 0.3], fov: 50, focus: 3.3, cInf: 3 }, ease(ramp(T, PIZZA - 0.4, T1)));
    },
  };
};

// ================================================================ 8. you keep mining: a mountain of coins behind the laptop, ~1,000,000 BTC
export const mineSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); const lt = room(root);
  const you = charCard(1.0); you.mesh.position.set(0.12, 0.2, -0.72); root.add(you.mesh);
  const pile = new Card(2.6, { dw: 1000, dh: 700, ax: 500, ay: 700, res: 0.7 }); pile.mesh.position.set(0, 0.0, -1.22); root.add(pile.mesh);
  const cnt = fx(root, 1.2); cnt.mesh.position.set(0, 1.75, -0.2);
  lights(root, "#ffcf8a", 1.2, "#5a4a3a", "#141018", 0.7, [2, 5, 4]);
  return {
    root, light: "golden", bg: "#0a0c18", fog: null,
    update: (t, T) => {
      const k = ease(ramp(T, T0 + 0.2, T1 - 0.6));
      lt.screen.draw(`${fq(T)}`, (g) => screen(g, "mine", T, 1));
      drawChar(you, T, YOU, { mode: "sit", expr: "neutral", look: 0 }, undefined, "y");
      const pn = Math.floor(10 + 150 * k), pk = (pn - 10) / 150; pile.draw(`p${pn}`, (g) => { const n = pn; for (let i = 0; i < n; i++) { const row = Math.floor(Math.sqrt(i * 2)), x = 500 + (hash(i, 1) - 0.5) * (900 - row * 40), y = 690 - row * 28 * (0.4 + pk) - hash(i, 3) * 20; coin(g, x, y, 34, hash(i, 2) * 1.2 - 0.6); } });
      cnt.draw(`${fq(T)}`, (g) => tag(g, `${Math.round(1000000 * k).toLocaleString("en-US")} BTC`, "", ramp(T, T0 + 0.4, T0 + 0.7), ORANGE));
      return camLerp({ pos: [0.4, 1.3, 1.8], look: [0, 1.15, -0.6], fov: 48, focus: 2.5, cInf: 3 }, { pos: [0.2, 1.5, 2.8], look: [0, 1.35, -0.8], fov: 50, focus: 3.6, cInf: 2 }, ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ 9. one last message, then you disappear (the chair spins, empty)
export const goneSet = (T0: number, SEND: number, T1: number): Set2 => {
  const root = new THREE.Group(); const lt = room(root);
  const you = charCard(1.0); you.mesh.position.set(0.12, 0.2, -0.72); root.add(you.mesh);
  lights(root, "#a8b4e0", 1.5, "#5a5a7a", "#241c20", 0.9, [2, 5, 4]);
  return {
    root, light: "golden", bg: "#0a0c18", fog: null,
    update: (t, T) => {
      lt.screen.draw(`${fq(T)}`, (g) => screen(g, "mail", T, ramp(T, T0 + 0.3, SEND - 0.3), T < SEND ? 1 : 0));
      const go = ease(ramp(T, SEND + 0.3, SEND + 1.3));
      you.mesh.visible = go < 0.99; (you.mat as THREE.MeshBasicMaterial).opacity = 1 - go; you.mat.transparent = true;
      you.mesh.position.set(lerp(0.12, 1.6, go), lerp(0.2, 0.0, go), lerp(-0.72, -0.6, go));
      drawChar(you, T, YOU, { mode: go > 0 ? "stroll" : "sit", phase: T * 1.3, expr: "neutral", look: go > 0 ? 0.8 : 0 }, undefined, "y");
      you.mesh.visible = you.mesh.visible && T > SEND + 0.1; return T < SEND + 0.1 ? camLerp({ pos: [-0.11, 1.03, -0.56], look: [-0.335, 0.97, 0.05], fov: 68, focus: 0.66, cInf: 6 }, { pos: [-0.12, 1.03, -0.53], look: [-0.335, 0.97, 0.05], fov: 62, focus: 0.62, cInf: 6 }, ease(ramp(T, T0, SEND)))
        : camLerp({ pos: [0.3, 1.3, 2.2], look: [0.2, 1.0, -0.6], fov: 50, focus: 2.9, cInf: 3 }, { pos: [0.2, 1.4, 2.8], look: [0.3, 1.0, -0.6], fov: 50, focus: 3.4, cInf: 3 }, ease(ramp(T, SEND, T1)));
    },
  };
};

// ================================================================ 10. you never touch the coins: the dusty laptop, years flip by
export const dustSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); const lt = room(root, true);
  const cal = fx(root, 0.7); cal.mesh.position.set(-0.55, 1.5, 0.9); cal.mesh.rotation.y = Math.PI;
  const web = fx(root, 1.0); web.mesh.position.set(0.5, 1.4, 0.95); web.mesh.rotation.y = Math.PI;
  lights(root, "#d8c8a8", 1.3, "#6a6a7a", "#2a2018", 0.8, [2, 5, 4]);
  return {
    root, light: "golden", bg: "#0a0c18", fog: null,
    update: (t, T) => {
      lt.screen.draw(`${fq(T)}`, (g) => screen(g, "dusty", T, 1));
      const yr = 2011 + Math.min(15, Math.floor(Math.max(0, T - T0) / ((T1 - T0 - 0.4) / 15)));
      cal.draw(`${yr}`, (g) => { g.fillStyle = "#fbf8ef"; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(110, 150, 380, 300, 20); g.fill(); g.stroke(); g.fillStyle = RED; g.fillRect(115, 155, 370, 70); g.fillStyle = INK; g.font = `900 110px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`${yr}`, 300, 340); });
      web.draw("w", (g) => { g.strokeStyle = "rgba(230,230,230,0.7)"; g.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI / 2 + Math.PI; g.beginPath(); g.moveTo(300, 300); g.lineTo(300 + Math.cos(a) * 280, 300 + Math.sin(a) * 280); g.stroke(); } for (let r = 50; r < 280; r += 45) { g.beginPath(); g.arc(300, 300, r, Math.PI, Math.PI * 1.5); g.stroke(); } });
      return camLerp({ pos: [0.2, 1.35, -1.1], look: [-0.3, 1.05, 0.5], fov: 52, focus: 1.3, cInf: 4 }, { pos: [0.05, 1.2, -0.75], look: [-0.3, 1.0, 0.3], fov: 50, focus: 0.9, cInf: 5 }, ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ 11. tens of billions: you on top of a mountain of coins
export const richSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#3a2a7a", "#ffb87a", 300)); puffyClouds(root, 6, 26, -120);
  const hill = new THREE.Mesh(new THREE.ConeGeometry(12, 9, 40), toon(ORANGE)); hill.position.set(0, 4.5 - 9, -2); root.add(hill);
  const coins = Array.from({ length: 70 }, (_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.07, 20), new THREE.MeshToonMaterial({ color: ORANGE })); const a = hash(i, 1) * Math.PI * 2, r = 0.5 + hash(i, 2) * 9; m.position.set(Math.cos(a) * r, -0.2 - r * 0.72 + 0.12, -2 + Math.sin(a) * r); m.rotation.set(hash(i, 3) * 1.5, 0, hash(i, 4) * 1.5); root.add(m); return m; });
  const you = charCard(1.05); you.mesh.position.set(0, -0.15, -1.6); root.add(you.mesh);
  const val = fx(root, 2.2); val.mesh.position.set(0, 2.2, -1.0);
  lights(root, "#ffd8a0", 2.2, "#c8a8e8", "#6a4a3a", 1.1, [-4, 6, 5]);
  return {
    root, light: "golden", bg: "#3a2a7a",
    update: (t, T) => {
      coins.forEach((m, i) => { m.rotation.y = T * (0.5 + hash(i, 5)); });
      drawChar(you, T, YOU, { mode: "stand", expr: "neutral", look: 0, wave: 0.6 }, { color: GOLD, k: 0.4 }, "y");
      const k = ease(ramp(T, T0 + 0.2, T0 + 2.2));
      val.draw(`${fq(T)}`, (g) => tag(g, `$${Math.round(10000 * k).toLocaleString("en-US")},000,000+`, "tens of billions", ramp(T, T0 + 0.1, T0 + 0.4), GREEN));
      return camLerp({ pos: [0.4, 1.2, 3.6], look: [0, 1.0, -1.6], fov: 50, focus: 5.2, cInf: 3 }, { pos: [0.8, 3.0, 9], look: [0, 0.8, -2], fov: 52, focus: 10, cInf: 1.5 }, ease(ramp(T, T0 + 0.4, T1)));
    },
  };
};

// ================================================================ 12. everyone hunting you; people claiming to be you, PROVE IT
export const huntSet = (T0: number, CLAIMS: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#2a2a3a", "#4a4a5a"));
  root.add(box(10, 5, 0.2, toon("#5a5a6a"), 0, 0, -1.5), box(10, 0.1, 6, toon("#3a3a44"), 0, -0.1, 0));
  const bd = new Card(3.2, { dw: 1000, dh: 640, ax: 500, ay: 320, res: 0.7 }); bd.mesh.position.set(0, 2.0, -1.35); root.add(bd.mesh);
  const det = [0, 1].map((i) => { const c = charCard(); c.mesh.position.set(-1.2 + i * 2.4, 0, -0.4); root.add(c.mesh); return c; });
  const cl = [0, 1, 2].map((i) => { const c = charCard(1.05); c.mesh.position.set(-1.0 + i * 1.0, 0, 0.8); root.add(c.mesh); return c; });
  const signs = fx(root, 3); signs.mesh.position.set(0, 2.0, 0.9);
  const stamp = fx(root, 2.0); stamp.mesh.position.set(0, 1.4, 1.0);
  lights(root, "#e8e0d0", 1.6, "#8a8aa8", "#2a2a2a", 0.9, [3, 6, 5]);
  return {
    root, light: "golden", bg: "#2a2a3a", fog: null,
    update: (t, T) => {
      bd.draw(`${fq(T)}`, (g) => board(g, T, ramp(T, T0, CLAIMS)));
      det.forEach((c, i) => drawChar(c, T, SUIT(i), { mode: "stand", expr: "stern", look: i ? -0.5 : 0.5, wave: Math.sin(T * 2 + i) > 0 ? 0.5 : undefined }, undefined, `d${i}`));
      const on = T > CLAIMS - 0.3;
      cl.forEach((c, i) => { c.mesh.visible = on; drawChar(c, T, CLAIM(i), { mode: "stand", expr: T > CLAIMS + 1.3 ? "nervous" : "grin", look: 0, wave: 0.9 }, undefined, `c${i}`); });
      signs.draw(`${fq(T)}`, (g) => { if (!on) return; for (let i = 0; i < 3; i++) { g.save(); g.translate(110 + i * 190, 300 + Math.sin(T * 5 + i) * 10); g.rotate((i - 1) * 0.1); g.fillStyle = "#fbf8ef"; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(-85, -50, 170, 100, 10); g.fill(); g.stroke(); g.fillStyle = INK; g.font = `900 30px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("I'M", 0, -18); g.fillText("SATOSHI!", 0, 18); g.restore(); } });
      stamp.draw(`${fq(T)}`, (g) => { const k = ramp(T, CLAIMS + 1.1, CLAIMS + 1.35); if (k <= 0) return; g.save(); g.translate(300, 300); g.rotate(-0.18); const s = 2 - k; g.scale(s, s); g.globalAlpha = k; g.strokeStyle = RED; g.lineWidth = 16; g.beginPath(); g.roundRect(-230, -75, 460, 150, 16); g.stroke(); g.fillStyle = RED; g.font = `900 88px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("PROVE IT", 0, 6); g.restore(); });
      let c: CamS = T < CLAIMS - 0.3 ? camLerp({ pos: [0.2, 2.0, 3.0], look: [0, 2.0, -1.3], fov: 50, focus: 4.3, cInf: 2 }, { pos: [0.1, 1.6, 4.2], look: [0, 1.6, -1], fov: 50, focus: 5, cInf: 2 }, ease(ramp(T, T0, CLAIMS)))
        : camLerp({ pos: [0.1, 1.4, 4.2], look: [0, 1.4, 0.8], fov: 50, focus: 3.4, cInf: 3 }, { pos: [0.1, 1.4, 3.7], look: [0, 1.4, 0.8], fov: 50, focus: 2.9, cInf: 3 }, ease(ramp(T, CLAIMS, T1)));
      c = shake(c, T, CLAIMS + 1.2, 0.04, 0.3);
      return c;
    },
  };
};

// ================================================================ 13. the only real proof: moving the early coins (a locked vault; nobody opens it)
export const proofSet = (T0: number, NEVER: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#0a1020", "#1a2a40"));
  const grid = new THREE.GridHelper(60, 30, "#2a5aa8", "#1a3a6a"); root.add(grid);
  const vault = new THREE.Group(); const vm = toon("#8a8e98");
  vault.add(box(2.6, 2.6, 1.6, vm, 0, 0, 0));
  const door = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 40), toon("#b8bcc6")); door.rotation.x = Math.PI / 2; door.position.set(0, 1.3, 0.86); vault.add(door);
  const wheel = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = box(1.1, 0.08, 0.08, toon("#4a4e58"), 0, -0.04, 0); b.rotation.z = (i / 3) * Math.PI; wheel.add(b); } wheel.position.set(0, 1.3, 0.96); vault.add(wheel);
  vault.position.set(0, 0, -1); root.add(vault);
  const lbl = fx(root, 2.2); lbl.mesh.position.set(0, 2.75, -0.4);
  const claim = charCard(1.05); claim.mesh.position.set(1.4, 0, 0.2); root.add(claim.mesh);
  const lock = fx(root, 1.2); lock.mesh.position.set(0, 1.3, 0.1);
  lights(root, "#c8d8ff", 1.5, "#4a5a8a", "#1a1a2a", 0.8, [3, 6, 5]);
  return {
    root, light: "golden", bg: "#0a1020", fog: new THREE.Fog("#0a1020", 8, 40),
    update: (t, T) => {
      wheel.rotation.z = Math.sin(T * 6) * 0.15 * (T < NEVER ? 1 : 0);
      lbl.draw(`${fq(T)}`, (g) => { g.fillStyle = "#ffffff"; g.font = `900 64px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("THE FIRST COINS", 300, 250); for (let i = 0; i < 5; i++) coin(g, 140 + i * 80, 340, 32, Math.sin(T * 2 + i) * 0.8); });
      drawChar(claim, T, CLAIM(1), { mode: "stand", expr: T > NEVER ? "nervous" : "pained", look: -0.8, wave: T < NEVER ? 0.6 + 0.3 * Math.sin(T * 12) : undefined }, undefined, "c");
      lock.draw(`${fq(T)}`, (g) => { const k = ramp(T, NEVER, NEVER + 0.3); if (k <= 0) return; g.save(); g.translate(300, 320); g.scale(k, k); g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(-120, -40, 240, 180, 22); g.fill(); g.stroke(); g.lineWidth = 30; g.strokeStyle = "#9a9aa2"; g.beginPath(); g.arc(0, -40, 80, Math.PI, 0); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(0, 40, 22, 0, Math.PI * 2); g.fill(); g.fillRect(-8, 40, 16, 50); g.restore(); });
      let c: CamS = camLerp({ pos: [1.6, 2.2, 5.6], look: [0.2, 1.6, -0.6], fov: 50, focus: 5.6, cInf: 1.5 }, { pos: [0.3, 1.5, 3.8], look: [0, 1.4, -0.4], fov: 50, focus: 3.8, cInf: 2 }, ease(ramp(T, T0, T1)));
      c = shake(c, T, NEVER, 0.03, 0.3);
      return c;
    },
  };
};

// ================================================================ 14. you walk around like a normal person; nobody knows
export const normalSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#3a8ae8", "#e8f0ff")); puffyClouds(root, 6, 18, -80); ground(root, "#a8a098", 300, -40);
  for (let i = 0; i < 10; i++) tower(root, (i % 2 ? 1 : -1) * (7 + hash(i, 1) * 4), -4 - Math.floor(i / 2) * 11, 7, 7, 12 + hash(i, 2) * 22, i + 1);
  const you = charCard(1.05); you.mesh.position.set(0, 0, 0); root.add(you.mesh);
  const ppl = Array.from({ length: 8 }, (_, i) => { const c = charCard(); root.add(c.mesh); return c; });
  const cup = fx(root, 0.5); cup.mesh.position.set(0.3, 1.0, 0.1);
  lights(root, "#fff1d6", 2.2, "#dcecff", "#8a8a7a", 1.1, [4, 7, 5]);
  return {
    root, light: "day", bg: "#3a8ae8",
    update: (t, T) => {
      const z = -(T - T0) * 0.9;
      you.mesh.position.z = z; cup.mesh.position.z = z + 0.12;
      drawChar(you, T, YOU, { mode: "stroll", phase: T * 1.2, expr: "neutral", look: 0 }, undefined, "y");
      cup.draw("c", (g) => { g.fillStyle = "#f4f0e8"; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(220, 200); g.lineTo(380, 200); g.lineTo(355, 460); g.lineTo(245, 460); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#7a4a2a"; g.fillRect(222, 170, 156, 36); g.strokeRect(222, 170, 156, 36); });
      ppl.forEach((c, i) => { const dir = i % 2 ? 1 : -1, x = (i % 4 - 1.5) * 1.1, zz = z + (((dir * (T - T0) * 1.4 + i * 1.7) % 6.5) + 6.5) % 6.5 - 5; c.mesh.position.set(x, 0, zz); drawChar(c, T, i % 3 ? TOWNS(i) : SUIT(i), { mode: "stroll", phase: T * 1.3 + i * 0.3, expr: "neutral", look: dir * 0.3 }, undefined, `p${i}`); });
      return { pos: [0.6, 1.4, z + 3.4], look: [0, 1.2, z], fov: 48, focus: 3.4, cInf: 3 };
    },
  };
};

// ================================================================ 15. the ending: back at the laptop at night, the gold key glowing; you close it
export const endSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); const lt = room(root);
  const you = charCard(1.0); you.mesh.position.set(0.12, 0.2, -0.72); root.add(you.mesh);
  lights(root, "#a8b4e0", 1.5, "#5a5a7a", "#241c20", 0.9, [2, 5, 4]);
  const lid = lt.group.children[1] as THREE.Group;
  return {
    root, light: "golden", bg: "#0a0c18", fog: null,
    update: (t, T) => {
      lt.screen.draw(`${fq(T)}`, (g) => screen(g, "key", T, 1));
      drawChar(you, T, YOU, { mode: "sit", expr: "neutral", look: 0.3 }, undefined, "y");
      lid.rotation.x = lerp(-0.25, -1.5, ease(ramp(T, T1 - 2.2, T1 - 1.2)));
      you.mesh.visible = T > T0 + 1.6; return camLerp({ pos: [-0.17, 1.03, -0.38], look: [-0.335, 0.99, 0.05], fov: 46, focus: 0.47, cInf: 6 }, { pos: [0.9, 1.7, 3.2], look: [0.4, 1.3, -0.8], fov: 48, focus: 3.8, cInf: 2 }, ease(ramp(T, T0 + 1.6, T1)));
    },
  };
};
export { speedLines, glowDisc };
