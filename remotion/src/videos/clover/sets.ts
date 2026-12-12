// Sets for "What If You Were in Black Clover?" (Crazy Theory #10). Times are voice seconds. All designs original.
import * as THREE from "three";
import { Card, backdrop, camLerp, ease, lerp, ramp } from "../no-pain/kit";
import { drawWord } from "../no-pain/props";
import { Cam2, Set2, fxCard, lights, shake } from "../pirate/sets";
import { puffyClouds } from "../luffy/sets";
import { Outfit } from "../no-pain/toon";
import {
  CAPTAIN, ELF, GOLD, HOST, NOBLE, PRIEST, RED, RIVAL, RIVAL_GOLD, THIEF, TOWNS, VIOLET, YOU, YOU_DEVIL, YOU_ROBE,
  banner, bigCard, bolt, bookCard, box, charCard, cobbles, drawChar, fq, glowDisc, grassTex, grimoire, ground, hash, house, imp, puffs, radiant,
  speedLines, spell, swordHold, toon, town, tree, wizardKing,
} from "./kit";

export type CamC = Cam2 & { red?: number };
const fx = (root: THREE.Object3D, w = 2.4) => { const c = fxCard(w); root.add(c.mesh); return c; };
const spike = (T: number, at: number, d = 0.25) => (T >= at && T < at + d ? 1 - (T - at) / d : 0);
const day = (root: THREE.Object3D) => { root.add(backdrop("#2a7ae8", "#cfeaff")); puffyClouds(root, 8, 22, -110); };
const night = (root: THREE.Object3D) => { root.add(backdrop("#0e1030", "#3a2a5a")); const m = glowDisc(10, "#fff4d8"); m.position.set(-14, 22, -90); root.add(m); };
const village = (root: THREE.Object3D) => { ground(root, "#ffffff", 300, -40, cobbles()); town(root, 2, -30, 2.8, 3); };
/** a little stone church with a bell tower */
const church = (root: THREE.Object3D, x: number, z: number) => {
  const g = new THREE.Group(), st = toon("#d8d0c0"), rf = toon("#5a4a6a");
  g.add(box(4, 3, 5, st, 0, 0, 0), box(1.6, 6.5, 1.6, st, 0, 0, 2.2));
  const r = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.4, 4), rf); r.position.set(0, 7.7, 2.2); r.rotation.y = Math.PI / 4; g.add(r);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.2, 2.2, 4, 1), rf); roof.position.set(0, 4.1, -0.3); roof.rotation.y = Math.PI / 4; roof.scale.z = 1.6; g.add(roof);
  g.add(box(0.12, 1.0, 0.12, toon("#e8d8a0"), 0, 8.8, 2.2), box(0.6, 0.12, 0.12, toon("#e8d8a0"), 0, 9.4, 2.2));
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.8), toon("#5a3a22")); door.position.set(0, 0.9, 3.03); g.add(door);
  g.add(box(2.4, 0.25, 1.0, st, 0, 0, 3.4), box(2.0, 0.25, 0.7, st, 0, 0.25, 3.35));
  g.position.set(x, 0, z); root.add(g); return g;
};
/** a tall magic tower (the grimoire ceremony) */
const towerHall = (root: THREE.Object3D) => {
  root.add(backdrop("#1a1430", "#3a2a5a"));
  const fl = new THREE.Mesh(new THREE.CircleGeometry(14, 40), toon("#6a5a7a")); fl.rotation.x = -Math.PI / 2; root.add(fl);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; if (Math.sin(a) > 0.6) continue; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 30, 10), toon("#8a7a9a")); p.position.set(Math.cos(a) * 11, 15, Math.sin(a) * 11 - 2); root.add(p); }
};
const crowd = (root: THREE.Object3D, n: number, z: number, span = 5, w = 1.0) => Array.from({ length: n }, (_, i) => { const c = charCard(w); c.mesh.position.set(-span / 2 + (i % 7) * (span / 6) + (Math.floor(i / 7) % 2) * 0.35, 0, z - Math.floor(i / 7) * 0.9); root.add(c.mesh); return c; });

// ================================================================ 1. hook: a magic village, you with a sword bigger than you
export const hookSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); day(root); village(root);
  const you = charCard(1.15); you.mesh.position.set(0, 0, 0.6); root.add(you.mesh);
  const vs = crowd(root, 5, -1.6, 6, 1.0);
  const sp = fx(root, 6); sp.mesh.position.set(0, 1.45, -1.4);
  const q = fx(root, 1.6); q.mesh.position.set(0.5, 1.9, 0.7);
  lights(root, "#fff1d6", 2.3, "#dcecff", "#c0a070", 1.1, [4, 7, 5]);
  return {
    root, light: "day", bg: "#2a7ae8",
    update: (t, T) => {
      const sw = T < T0 + 0.9 ? -0.5 : lerp(-0.5, 0.9, ease(ramp(T, T0 + 0.9, T0 + 1.2)));
      drawChar(you, T, YOU, { mode: "stand", expr: T < T0 + 0.9 ? "shock" : "grin", look: 0, prop: ["hold", swordHold(sw), 0.95] }, undefined, "y");
      vs.forEach((c, i) => drawChar(c, T, TOWNS(i), { mode: "stand", expr: i % 2 ? "smile" : "neutral", look: (i - 2) * 0.2, wave: 0.6 + 0.2 * Math.sin(T * 3 + i) }, undefined, `v${i}`));
      sp.draw(`${fq(T)}`, (g) => [0, 1, 2, 3, 0].forEach((k, i) => spell(g, k, T + i, 70 + i * 115, 220 + Math.sin(T * 2 + i) * 20, 1)));
      q.draw(`${fq(T)}`, (g) => drawWord(g, "!?", 300, 300, (T - T0 - 0.2) / 1.0, 150, "#ffffff"));
      let c: CamC = camLerp({ pos: [0.2, 1.1, 2.6], look: [0, 1.1, 0.4], fov: 46, focus: 2.2, cInf: 5 }, { pos: [0.5, 1.6, 6.5], look: [0, 1.5, -1], fov: 50, focus: 5.9, cInf: 2 }, ease(ramp(T, T0 + 1.3, T1)));
      c = shake(c, T, T0 + 1.15, 0.05, 0.3);
      return c;
    },
  };
};

// ================================================================ 2. the church at night: two babies left on the steps
export const churchSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); night(root); ground(root, "#e8eef8", 300, -40);
  church(root, 0, -3.6);
  for (let i = 0; i < 6; i++) tree(root, -14 + i * 5.5, -14 - hash(i, 2) * 6, 1.1, "#2a4a5a");
  const babies = fx(root, 1.4); babies.mesh.position.set(0, 0.55, 0.15);
  const snow = Array.from({ length: 90 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 5, 4), new THREE.MeshBasicMaterial({ color: "#ffffff" })); root.add(m); return m; });
  const lamp = new THREE.PointLight("#ffc880", 12, 8, 1.5); lamp.position.set(0.6, 2.4, 0.4); root.add(lamp);
  lights(root, "#9ab0ff", 1.0, "#4a5a9a", "#1a1a2a", 0.7, [-4, 8, 5]);
  return {
    root, light: "golden", bg: "#0e1030", fog: new THREE.Fog("#1a1a40", 20, 90),
    update: (t, T) => {
      babies.draw(`${fq(T)}`, (g) => {
        for (const [x, col, hair] of [[190, "#e8d8b0", "#e6e2d4"], [410, "#c8d8e8", "#1a1a26"]] as const) {
          g.fillStyle = "#a8783e"; g.strokeStyle = "#141016"; g.lineWidth = 8; g.beginPath(); g.ellipse(x, 360, 110, 60, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          g.fillStyle = col; g.beginPath(); g.ellipse(x, 330, 90, 45, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#f4d4b0"; g.beginPath(); g.arc(x - 30, 300, 36, 0, Math.PI * 2); g.fill(); g.stroke();
          g.fillStyle = hair; g.beginPath(); g.arc(x - 30, 285, 30, Math.PI, 0); g.fill();
          g.fillStyle = "#141016"; for (const s of [-1, 1]) { g.beginPath(); g.arc(x - 30 + s * 12, 302 + Math.sin(T * 2) * 1, 4, 0, Math.PI * 2); g.fill(); }
          g.strokeStyle = "#a8783e"; g.lineWidth = 8; g.beginPath(); g.arc(x, 330, 90, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
        }
      });
      snow.forEach((m, i) => { const ph = ((T * 0.2 + hash(i, 1)) % 1); m.position.set((hash(i, 2) - 0.5) * 8, 4.5 - ph * 4.6, (hash(i, 3) - 0.5) * 5 + 1); });
      return camLerp({ pos: [0.6, 4, 11], look: [0, 3.5, -3], fov: 50, focus: 11, cInf: 1.5 }, { pos: [0.2, 0.9, 2.4], look: [0, 0.6, 0.1], fov: 44, focus: 2.3, cInf: 5 }, ease(ramp(T, T0, T1 - 0.3)));
    },
  };
};

// ================================================================ 3. everybody has magic; you try, and nothing
export const magicSet = (T0: number, FAIL: number, T1: number): Set2 => {
  const root = new THREE.Group(); day(root); village(root);
  const vs = [0, 1, 2].map((i) => { const c = charCard(); c.mesh.position.set(-1.5 + i * 1.5, 0, -1.2); root.add(c.mesh); return c; });
  const sp = fx(root, 5); sp.mesh.position.set(0, 1.75, -1.0);
  const you = charCard(); you.mesh.position.set(0.1, 0, 0.8); root.add(you.mesh);
  const dots = fx(root, 1.4); dots.mesh.position.set(0.5, 1.5, 0.9);
  lights(root, "#fff1d6", 2.3, "#dcecff", "#c0a070", 1.1, [4, 7, 5]);
  return {
    root, light: "day", bg: "#2a7ae8",
    update: (t, T) => {
      vs.forEach((c, i) => drawChar(c, T, TOWNS(i + 2), { mode: "stand", expr: "smile", look: 0, wave: 0.8 }, undefined, `v${i}`));
      sp.draw(`${fq(T)}`, (g) => [0, 1, 2].forEach((k) => spell(g, k, T, 120 + k * 180, 160 + Math.sin(T * 3 + k) * 15, ramp(T, T0 + k * 0.3, T0 + k * 0.3 + 0.3))));
      const strain = T > FAIL - 0.9;
      drawChar(you, T, YOU, { mode: "stand", expr: T > FAIL ? "dazed" : strain ? "pained" : "neutral", look: 0, wave: strain ? 0.9 + Math.sin(T * 30) * 0.05 : undefined, headTilt: T > FAIL ? 10 : 0 }, undefined, "y");
      dots.draw(`${fq(T)}`, (g) => { if (T > FAIL) for (let i = 0; i < 3; i++) if (T > FAIL + i * 0.25) { g.fillStyle = "#ffffff"; g.strokeStyle = "#141016"; g.lineWidth = 6; g.beginPath(); g.arc(200 + i * 100, 300, 22, 0, Math.PI * 2); g.fill(); g.stroke(); } });
      return T < FAIL - 1.0 ? camLerp({ pos: [0.2, 1.6, 6], look: [0, 1.5, -1], fov: 50, focus: 6, cInf: 2 }, { pos: [0.2, 1.6, 5.2], look: [0, 1.5, -1], fov: 50, focus: 5.2, cInf: 2 }, ease(ramp(T, T0, FAIL - 1)))
        : camLerp({ pos: [0.3, 1.25, 3.0], look: [0.1, 1.2, 0.8], fov: 44, focus: 2.2, cInf: 5 }, { pos: [0.25, 1.2, 2.5], look: [0.1, 1.15, 0.8], fov: 44, focus: 1.7, cInf: 6 }, ease(ramp(T, FAIL - 1, T1)));
    },
  };
};

// ================================================================ 4. the dream: both kids on a hill, the Wizard King in the sky over the capital
export const dreamSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#3a2a7a", "#ffae7a", 300)); puffyClouds(root, 6, 26, -120);
  ground(root, "#ffffff", 600, -100, grassTex());
  const hill = new THREE.Mesh(new THREE.SphereGeometry(16, 28, 14), toon("#6ab05a")); hill.scale.y = 0.18; hill.position.set(0, -2.2, 0); root.add(hill);
  // the capital far away
  for (let i = 0; i < 9; i++) { const h = 6 + hash(i, 1) * 14, x = -24 + i * 6; root.add(box(4, h, 4, toon(["#e8d8c8", "#d8c8e8", "#f0e0c0"][i % 3]), x, 0, -90)); const c = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5, 8), toon("#5a6ac8")); c.position.set(x, h + 2.5, -90); root.add(c); }
  const wk = fx(root, 50); wk.mesh.position.set(0, 34, -110);
  const a = charCard(0.95), b = charCard(0.95); a.mesh.position.set(-0.4, 0.62, 0.2); b.mesh.position.set(0.4, 0.62, 0.2); root.add(a.mesh, b.mesh);
  lights(root, "#ffc08a", 2.2, "#aa8acc", "#4a3a3a", 1.0, [-6, 3, 4]);
  return {
    root, light: "golden", bg: "#3a2a7a",
    update: (t, T) => {
      drawChar(a, T, YOU, { mode: "stand", expr: "grin", look: 0, wave: 0.9 + 0.1 * Math.sin(T * 6) }, undefined, "a");
      drawChar(b, T, RIVAL, { mode: "stand", expr: "smile", look: 0 }, undefined, "b");
      wk.draw(`${fq(T)}`, (g) => wizardKing(g, T, ramp(T, T0 + 0.4, T0 + 1.6)));
      return camLerp({ pos: [0.3, 1.4, 3.0], look: [0, 1.4, 0], fov: 46, focus: 2.8, cInf: 4 }, { pos: [0.2, 0.9, 4.6], look: [0, 12, -80], fov: 54, focus: 4.4, cInf: 1.2 }, ease(ramp(T, T0 + 0.3, T1 - 0.3)));
    },
  };
};

// ================================================================ 5. grimoire tower: books float down; the rival gets a four-leaf one, you get nothing
export const towerSet = (T0: number, GIVE: number, NOPE: number, T1: number): Set2 => {
  const root = new THREE.Group(); towerHall(root);
  const kids = crowd(root, 6, -1.8, 5, 0.95);
  const you = charCard(0.95), riv = charCard(0.95); you.mesh.position.set(0.45, 0, 0.6); riv.mesh.position.set(-0.55, 0, 0.6); root.add(you.mesh, riv.mesh);
  const books = Array.from({ length: 14 }, (_, i) => { const c = bookCard(0.5); c.draw(`b${i}`, (g) => grimoire(g, 0, 0, 0, 0)); root.add(c.mesh); return c; });
  const gold = bookCard(1.1); root.add(gold.mesh);
  const nope = fx(root, 1.3); nope.mesh.position.set(0.45, 1.6, 0.8);
  const shaft = glowDisc(6, "#fff0b0"); shaft.position.set(-0.55, 2, 0.3); root.add(shaft);
  lights(root, "#ffe2b8", 1.6, "#8a7ac8", "#2a2030", 0.9, [3, 8, 5]);
  return {
    root, light: "golden", bg: "#1a1430", fog: null,
    update: (t, T) => {
      kids.forEach((c, i) => drawChar(c, T, NOBLE(i), { mode: "stand", expr: "smile", look: 0, wave: 0.7 }, undefined, `k${i}`));
      books.forEach((c, i) => { const a = T * 0.4 + (i / 14) * Math.PI * 2; c.mesh.position.set(Math.cos(a) * 5, 5 + i * 0.4 + Math.sin(T + i) * 0.3, Math.sin(a) * 3 - 2); });
      const k = ease(ramp(T, T0 + 0.2, GIVE));
      gold.mesh.position.set(lerp(-0.2, -0.45, k), lerp(5.5, 1.45, k), 0.85);
      gold.draw(`${fq(T)}`, (g) => grimoire(g, 4, 0, 0.6 + 0.4 * Math.sin(T * 5), T));
      (shaft.material as THREE.MeshBasicMaterial).opacity = ramp(T, GIVE - 0.5, GIVE) * (1 - ramp(T, NOPE, NOPE + 0.5));
      drawChar(riv, T, RIVAL, { mode: "stand", expr: T > GIVE ? "smile" : "neutral", look: 0.3, wave: T > GIVE - 0.3 ? 0.4 : undefined }, undefined, "r");
      drawChar(you, T, YOU, { mode: "stand", expr: T > NOPE + 0.3 ? "dazed" : "grin", look: T > NOPE ? 0 : -0.4, wave: T > NOPE - 0.4 ? 0.7 : undefined, headTilt: T > NOPE + 0.3 ? 12 : 0 }, undefined, "y");
      nope.draw(`${fq(T)}`, (g) => drawWord(g, "...nothing", 300, 300, (T - NOPE) / 1.6, 80, "#ffffff"));
      return T < NOPE - 0.2 ? camLerp({ pos: [0, 1.6, 6], look: [0, 3.4, -1], fov: 54, focus: 6, cInf: 2 }, { pos: [-0.4, 1.4, 3.2], look: [-0.45, 1.4, 0.6], fov: 46, focus: 2.6, cInf: 4 }, ease(ramp(T, T0 + 0.5, GIVE + 0.2)))
        : camLerp({ pos: [0.6, 1.3, 2.6], look: [0.45, 1.25, 0.6], fov: 44, focus: 2.0, cInf: 5 }, { pos: [0.55, 1.3, 2.2], look: [0.45, 1.25, 0.6], fov: 44, focus: 1.6, cInf: 6 }, ease(ramp(T, NOPE, T1)));
    },
  };
};

// ================================================================ 6. the thief chains up the rival; you're losing; a dirty black grimoire flies to you
export const thiefSet = (T0: number, BOOK: number, T1: number): Set2 => {
  const root = new THREE.Group(); night(root); ground(root, "#5a5a6a", 300, -40);
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 22, 12), toon("#6a5a7a")); p.position.set(-6 + i * 6, 11, -8 - i * 2); root.add(p); }
  const th = charCard(1.1), riv = charCard(0.95), you = charCard(0.95);
  th.mesh.position.set(-1.0, 0, -0.4); riv.mesh.position.set(-0.1, 0, -0.6); you.mesh.position.set(0.9, 0, 0.6); root.add(th.mesh, riv.mesh, you.mesh);
  const chains = fx(root, 2.4); chains.mesh.position.set(-0.4, 1.0, -0.3);
  const bk = bookCard(1.0); root.add(bk.mesh);
  const burst = fx(root, 4); burst.mesh.position.set(0.9, 1.2, 0.8);
  lights(root, "#9ab0ff", 1.3, "#4a5a9a", "#1a1a2a", 0.8, [3, 7, 5]);
  return {
    root, light: "golden", bg: "#0e1030", fog: new THREE.Fog("#1a1a40", 20, 90),
    update: (t, T) => {
      drawChar(th, T, THIEF, { mode: "stand", expr: "grin", look: 0.4, wave: 0.6 }, { color: VIOLET, k: 0.5 }, "t");
      drawChar(riv, T, RIVAL, { mode: "stand", expr: "pained", look: 0.2 }, undefined, "r");
      drawChar(you, T, YOU, { mode: T < BOOK ? "fall" : "stand", expr: T < BOOK ? "pained" : "shock", look: -0.3 }, undefined, "y");
      chains.draw(`${fq(T)}`, (g) => { g.strokeStyle = "#b88aff"; g.lineWidth = 16; g.shadowColor = "#b88aff"; g.shadowBlur = 20; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(300 + (i - 1.5) * 30, 300 + (i - 1.5) * 60, 150, 40, 0.2, 0, Math.PI * 2); g.stroke(); } });
      const k = ease(ramp(T, BOOK - 0.8, BOOK));
      bk.mesh.position.set(lerp(3, 0.9, k), lerp(4.5, 1.25, k), lerp(-3, 0.9, k)); bk.mesh.rotation.z = (1 - k) * 4;
      bk.draw(`${fq(T)}`, (g) => grimoire(g, 5, 0, T > BOOK ? 1 : 0.4, T));
      burst.draw(`${fq(T)}`, (g) => { const s = spike(T, BOOK, 0.8); if (s > 0) { speedLines(g, T, s, 300, 300); } });
      let c: CamC = T < BOOK - 0.9 ? camLerp({ pos: [0, 1.4, 5.0], look: [-0.2, 1.1, -0.3], fov: 48, focus: 5, cInf: 3 }, { pos: [0.1, 1.3, 4.2], look: [-0.1, 1.0, -0.3], fov: 48, focus: 4.2, cInf: 3 }, ease(ramp(T, T0, BOOK - 0.9)))
        : camLerp({ pos: [1.3, 1.3, 3.0], look: [0.9, 1.15, 0.6], fov: 46, focus: 2.5, cInf: 5 }, { pos: [1.1, 1.25, 2.4], look: [0.9, 1.15, 0.7], fov: 46, focus: 1.8, cInf: 6 }, ease(ramp(T, BOOK - 0.9, T1)));
      c = shake(c, T, BOOK, 0.05, 0.4); c.flash = spike(T, BOOK, 0.3) * 0.7;
      return c;
    },
  };
};

// ================================================================ 7. the giant sword cancels a magic blast: ANTI-MAGIC
export const swordSet = (T0: number, CUT: number, T1: number): Set2 => {
  const root = new THREE.Group(); night(root); ground(root, "#5a5a6a", 300, -40);
  const you = charCard(1.1), th = charCard(1.1); you.mesh.position.set(0.3, 0, 0.6); th.mesh.position.set(-0.4, 0, -3.5); root.add(you.mesh, th.mesh);
  const orb = fx(root, 2.2); const shards = fx(root, 4); shards.mesh.position.set(-0.1, 1.3, 0.2);
  const word = fx(root, 1.6); word.mesh.position.set(0.15, 1.85, 1.0);
  lights(root, "#c8c0ff", 1.4, "#4a5a9a", "#1a1a2a", 0.8, [3, 7, 5]);
  return {
    root, light: "golden", bg: "#0e1030", fog: new THREE.Fog("#1a1a40", 20, 90),
    update: (t, T) => {
      const sw = T < CUT - 0.15 ? -0.7 : lerp(-0.7, 1.5, ease(ramp(T, CUT - 0.15, CUT + 0.05)));
      drawChar(you, T, YOU, { mode: "stand", expr: "stern", look: -0.2, prop: ["hold", swordHold(sw, 0.3), 1] }, undefined, "y");
      drawChar(th, T, THIEF, { mode: "stand", expr: T > CUT ? "shock" : "grin", look: 0.2, wave: 0.8 }, undefined, "t");
      const k = ramp(T, T0 + 0.2, CUT); orb.mesh.position.set(lerp(-0.4, -0.05, k), lerp(1.4, 1.2, k), lerp(-3.2, 0.3, k)); orb.mesh.visible = T < CUT;
      orb.draw(`${fq(T)}`, (g) => { const gr = g.createRadialGradient(300, 300, 10, 300, 300, 200); gr.addColorStop(0, "rgba(255,240,255,1)"); gr.addColorStop(0.4, "rgba(184,138,255,0.9)"); gr.addColorStop(1, "rgba(120,60,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(300, 300, 200, 0, Math.PI * 2); g.fill(); });
      shards.draw(`${fq(T)}`, (g) => { const s = ramp(T, CUT, CUT + 0.6); if (s <= 0 || s >= 1) return; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = 30 + s * 240; g.fillStyle = `rgba(200,160,255,${1 - s})`; g.save(); g.translate(300 + Math.cos(a) * r, 300 + Math.sin(a) * r); g.rotate(a); g.fillRect(-14, -5, 28, 10); g.restore(); } });
      word.draw(`${fq(T)}`, (g) => drawWord(g, "ANTI-MAGIC!", 300, 300, (T - CUT - 0.1) / 1.8, 58, "#ff5a6a"));
      let c: CamC = camLerp({ pos: [1.2, 1.2, 3.4], look: [-0.2, 1.2, -1], fov: 48, focus: 2.9, cInf: 3 }, { pos: [0.4, 1.0, 3.0], look: [0.1, 1.4, 0], fov: 52, focus: 2.4, cInf: 4 }, ease(ramp(T, CUT - 0.3, CUT + 0.4)));
      c = shake(c, T, CUT, 0.08, 0.5); c.flash = spike(T, CUT, 0.25) * 0.8;
      return c;
    },
  };
};

// ================================================================ 8. squad tryouts: every banner says no, except the black bull
export const squadSet = (T0: number, BULL: number, T1: number): Set2 => {
  const root = new THREE.Group(); day(root); ground(root, "#ffffff", 300, -40, grassTex());
  root.add(box(14, 1.2, 4, toon("#c8b8a0"), 0, 0, -5));
  const caps = [0, 1, 2, 3, 4].map((i) => { const c = charCard(); c.mesh.position.set(-4 + i * 2, 1.2, -4.6); root.add(c.mesh); return c; });
  const ban = new Card(11, { dw: 1100, dh: 300, ax: 550, ay: 150, res: 0.8 }); ban.mesh.position.set(0, 4.4, -6.2); root.add(ban.mesh);
  const you = charCard(); you.mesh.position.set(0.2, 0, 1.2); root.add(you.mesh);
  lights(root, "#fff1d6", 2.3, "#dcecff", "#7a9a5a", 1.1, [4, 7, 5]);
  const ORDER = [1, 2, 3, 4], BULLI = 0;
  return {
    root, light: "day", bg: "#2a7ae8",
    update: (t, T) => {
      caps.forEach((c, i) => drawChar(c, T, i === BULLI ? CAPTAIN : NOBLE(i), { mode: "stand", expr: i === BULLI ? (T > BULL ? "grin" : "neutral") : "stern", look: 0, wave: i === BULLI && T > BULL ? 0.9 : undefined }, undefined, `c${i}`));
      ban.draw(`${fq(T)}`, (g) => [0, 1, 2, 3, 4].forEach((k, i) => banner(g, 150 + i * 200, 150, k, k === 0 ? 0 : ramp(T, T0 + 0.4 + ORDER.indexOf(k) * 0.35, T0 + 0.75 + ORDER.indexOf(k) * 0.35), k === 0 ? ramp(T, BULL, BULL + 0.3) : 0)));
      drawChar(you, T, YOU, { mode: "stand", expr: T > BULL ? "grin" : "nervous", look: 0, wave: T > BULL + 0.3 ? 0.9 : undefined }, undefined, "y");
      return T < BULL ? camLerp({ pos: [0.2, 2.2, 8], look: [0, 3, -5], fov: 54, focus: 10, cInf: 1 }, { pos: [0.1, 2.2, 7], look: [0, 3, -5], fov: 54, focus: 10, cInf: 1 }, ease(ramp(T, T0, BULL)))
        : camLerp({ pos: [-3.4, 2.4, -0.5], look: [-4, 2.4, -4.6], fov: 46, focus: 4, cInf: 3 }, { pos: [-3.6, 2.5, -1.4], look: [-4, 2.4, -4.6], fov: 46, focus: 3.2, cInf: 4 }, ease(ramp(T, BULL, T1)));
    },
  };
};

// ================================================================ 9. the captain: terrifying, dark aura, SURPASS YOUR LIMITS
export const captainSet = (T0: number, LIMIT: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#2a1e2a", "#5a3a3a"));
  root.add(box(12, 6, 0.3, toon("#6a4a3a"), 0, 0, -3), box(12, 0.1, 8, toon("#4a3424"), 0, -0.1, 0));
  for (let i = 0; i < 3; i++) root.add(box(0.8, 1.2, 0.6, toon("#8a5a3a"), -3 + i * 3, 0, -2.3));
  const cap = bigCard(1.6), you = charCard(0.95); cap.mesh.position.set(-0.5, 0, -0.6); you.mesh.position.set(0.7, 0, 0.6); root.add(cap.mesh, you.mesh);
  const word = fx(root, 2.3); word.mesh.position.set(0, 2.55, 0.4);
  lights(root, "#ffc89a", 1.6, "#6a5a7a", "#2a1a1a", 0.8, [-3, 6, 5]);
  return {
    root, light: "golden", bg: "#2a1e2a", fog: null,
    update: (t, T) => {
      drawChar(cap, T, CAPTAIN, { mode: "stand", expr: T > LIMIT ? "grin" : "stern", look: 0.3, wave: T > LIMIT - 0.2 ? 0.6 : undefined }, { color: VIOLET, k: 0.5 + 0.4 * ramp(T, LIMIT - 0.3, LIMIT) }, "c");
      drawChar(you, T, YOU_ROBE, { mode: "stand", expr: T > LIMIT + 0.4 ? "grin" : "nervous", look: -0.4, headTilt: T < LIMIT ? Math.sin(T * 20) * 3 : 0 }, undefined, "y");
      word.draw(`${fq(T)}`, (g) => { drawWord(g, "SURPASS", 300, 250, (T - LIMIT) / 2.0, 90, "#ffcf4d"); drawWord(g, "YOUR LIMITS!", 300, 350, (T - LIMIT - 0.1) / 1.9, 80, "#ffcf4d"); });
      let c: CamC = camLerp({ pos: [-0.5, 0.9, 3.0], look: [-0.5, 2.3, -0.6], fov: 52, focus: 3.2, cInf: 3 }, { pos: [0.3, 1.5, 4.8], look: [0, 1.7, -0.3], fov: 50, focus: 4.8, cInf: 2 }, ease(ramp(T, LIMIT - 0.4, LIMIT + 0.6)));
      c = shake(c, T, LIMIT, 0.04, 0.4);
      return c;
    },
  };
};

// ================================================================ 10. the rival in the golden squad; you training alone at night
export const trainSet = (T0: number, CUT: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#0e1030", "#3a2a5a"));
  // left: golden hall (x = 0); right: a dark field (x = 60)
  root.add(box(10, 0.1, 8, toon("#e8d8a0"), 0, -0.1, 0), box(10, 6, 0.3, toon("#f4e4b0"), 0, 0, -3));
  for (let i = 0; i < 4; i++) root.add(box(0.5, 6, 0.5, toon("#e8c870"), -3.6 + i * 2.4, 0, -2.6));
  const riv = charCard(0.95); riv.mesh.position.set(0, 0, 0); root.add(riv.mesh);
  const halo = glowDisc(4, "#ffe08a"); halo.position.set(0, 1.0, -0.5); root.add(halo);
  ground(root, "#2a3a2a", 60, 0).position.x = 60;
  const you = charCard(1.0); you.mesh.position.set(60, 0, 0); root.add(you.mesh);
  tree(root, 57, -4, 1.0, "#1a3a2a"); tree(root, 64, -5, 1.2, "#1a3a2a");
  const sweat = fx(root, 1.6); sweat.mesh.position.set(60.3, 1.4, 0.2);
  const m = glowDisc(8, "#fff4d8"); m.position.set(54, 12, -40); root.add(m);
  lights(root, "#fff0c8", 1.8, "#8a8ac8", "#2a2a3a", 1.0, [3, 7, 5]);
  return {
    root, light: "golden", bg: "#0e1030", fog: null,
    update: (t, T) => {
      drawChar(riv, T, RIVAL_GOLD, { mode: "stand", expr: "smile", look: 0.2 }, { color: GOLD, k: 0.6 }, "r");
      const sw = Math.sin(T * 7) * 1.0;
      drawChar(you, T, YOU_ROBE, { mode: "stand", expr: "pained", look: 0, prop: ["hold", swordHold(sw), 0.9] }, undefined, "y");
      sweat.draw(`${fq(T)}`, (g) => { for (let i = 0; i < 4; i++) { const ph = (T * 1.5 + i * 0.25) % 1; g.fillStyle = `rgba(160,220,255,${1 - ph})`; g.beginPath(); g.ellipse(160 + i * 90, 200 + ph * 160, 10, 16, 0, 0, Math.PI * 2); g.fill(); } });
      return T < CUT ? camLerp({ pos: [0.2, 1.3, 3.2], look: [0, 1.2, 0], fov: 46, focus: 3.2, cInf: 3 }, { pos: [0.1, 1.3, 2.6], look: [0, 1.2, 0], fov: 46, focus: 2.6, cInf: 4 }, ease(ramp(T, T0, CUT)))
        : camLerp({ pos: [61.2, 1.2, 3.4], look: [60, 1.2, 0], fov: 46, focus: 3.5, cInf: 3 }, { pos: [60.6, 1.3, 2.7], look: [60, 1.25, 0], fov: 46, focus: 2.7, cInf: 4 }, ease(ramp(T, CUT, T1)));
    },
  };
};

// ================================================================ 11. there's a devil in your grimoire
export const devilSet = (T0: number, OUT: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#140e1a", "#3a1a2a"));
  root.add(box(3, 0.9, 1.6, toon("#4a3020"), 0, 0, 0));
  const bk = bookCard(1.3); bk.mesh.rotation.x = -1.2; bk.mesh.position.set(0, 0.92, 0.1); root.add(bk.mesh);
  const smoke = fx(root, 3); smoke.mesh.position.set(0, 1.6, 0);
  const dv = fx(root, 1.6); dv.mesh.position.set(0, 1.55, 0.15);
  const candle = new THREE.PointLight("#ff8a5a", 8, 6, 1.5); candle.position.set(0.8, 1.4, 0.6); root.add(candle);
  lights(root, "#a88ac8", 0.8, "#3a2a4a", "#140a10", 0.6, [2, 5, 4]);
  return {
    root, light: "golden", bg: "#140e1a", fog: null,
    update: (t, T) => {
      bk.draw(`${fq(T)}`, (g) => grimoire(g, 5, ramp(T, T0, T0 + 0.6), 0.5 + 0.5 * ramp(T, OUT - 0.5, OUT), T));
      smoke.draw(`${fq(T)}`, (g) => puffs(g, T, ramp(T, T0 + 0.5, OUT), 12, 300, 420, 160, 240, "60,30,60"));
      dv.draw(`${fq(T)}`, (g) => imp(g, T, ease(ramp(T, OUT, OUT + 0.6)), 1));
      candle.intensity = 8 + Math.sin(T * 13) * 1.5;
      return camLerp({ pos: [0, 2.0, 2.0], look: [0, 0.95, 0.1], fov: 46, focus: 2.0, cInf: 4 }, { pos: [0, 1.6, 2.3], look: [0, 1.4, 0.1], fov: 46, focus: 2.2, cInf: 4 }, ease(ramp(T, OUT - 0.4, OUT + 0.6)));
    },
  };
};

// ================================================================ 12. ancient elves come back and take over people's bodies
export const elfSet = (T0: number, IN: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#2a1a4a", "#6a4a8a")); village(root);
  const ppl = [0, 1, 2].map((i) => { const c = charCard(); c.mesh.position.set(-1.4 + i * 1.4, 0, 0); root.add(c.mesh); return c; });
  const ghosts = [0, 1, 2].map((i) => { const c = charCard(); c.mesh.position.set(-1.4 + i * 1.4, 3, -0.1); (c.mat as THREE.MeshBasicMaterial).opacity = 0.55; c.mat.transparent = true; root.add(c.mesh); return c; });
  lights(root, "#c8a8ff", 1.4, "#6a5aa8", "#2a2a3a", 0.9, [3, 7, 5]);
  return {
    root, light: "golden", bg: "#2a1a4a", fog: new THREE.Fog("#3a2a5a", 20, 90),
    update: (t, T) => {
      ppl.forEach((c, i) => { const took = T > IN + i * 0.25; drawChar(c, T, took ? { ...TOWNS(i), eyeGlow: "#7affd8", glow: 1 } : TOWNS(i), { mode: "stand", expr: took ? "stern" : "shock", look: 0, headTilt: took ? 0 : 6 }, took ? { color: "#7affd8", k: 0.5 } : undefined, `p${i}`); });
      ghosts.forEach((c, i) => { const k = ease(ramp(T, T0 + i * 0.2, IN + i * 0.25)); c.mesh.position.y = lerp(3.2, 0.1, k); c.mesh.visible = k < 0.98; drawChar(c, T, ELF(i), { mode: "stand", expr: "stern", look: 0 }, undefined, `g${i}`); });
      return camLerp({ pos: [0.2, 2.2, 6.5], look: [0, 2.2, -0.5], fov: 50, focus: 6.5, cInf: 2 }, { pos: [0.1, 1.5, 4.6], look: [0, 1.45, 0], fov: 50, focus: 4.6, cInf: 3 }, ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ 13. the dark kingdom attacks; three devil hosts drag your captain away
export const spadeSet = (T0: number, GRAB: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#1a0a14", "#7a1a2a")); ground(root, "#3a2a30", 300, -40);
  for (let i = 0; i < 7; i++) { const h = 10 + hash(i, 1) * 16, x = -18 + i * 6; root.add(box(3, h, 3, toon("#2a1a24"), x, 0, -40)); const c = new THREE.Mesh(new THREE.ConeGeometry(2, 5, 4), toon("#1a0a14")); c.position.set(x, h + 2.5, -40); root.add(c); }
  const hosts = [0, 1, 2].map((i) => { const c = charCard(1.25); c.mesh.position.set(-1.6 + i * 1.6, 0, -1.6 - (i === 1 ? 0.5 : 0)); root.add(c.mesh); return c; });
  const cap = charCard(1.05); root.add(cap.mesh);
  const dark = fx(root, 3); const you = charCard(0.95); you.mesh.position.set(0.6, 0, 1.6); root.add(you.mesh);
  lights(root, "#ff8a8a", 1.3, "#6a2a3a", "#1a0a10", 0.8, [3, 7, 5]);
  return {
    root, light: "golden", bg: "#1a0a14", fog: new THREE.Fog("#3a0a1a", 20, 80),
    update: (t, T) => {
      hosts.forEach((c, i) => drawChar(c, T, HOST(i), { mode: "stand", expr: "grin", look: 0, wave: i === 1 && T > GRAB - 0.4 ? 0.8 : undefined }, { color: RED, k: 0.5 }, `h${i}`));
      const k = ease(ramp(T, GRAB, T1 - 0.2));
      cap.mesh.position.set(lerp(-0.4, 0, k), lerp(0, 1.2, k), lerp(0, -1.9, k));
      drawChar(cap, T, CAPTAIN, { mode: T > GRAB ? "fall" : "stand", expr: T > GRAB ? "pained" : "stern", look: 0 }, undefined, "c");
      dark.mesh.position.copy(cap.mesh.position).add(new THREE.Vector3(0, 0.9, 0.1));
      dark.draw(`${fq(T)}`, (g) => { const s = ramp(T, GRAB - 0.2, GRAB + 0.4); if (s <= 0) return; for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + T * 2; g.fillStyle = `rgba(20,0,20,${0.75 * s})`; g.beginPath(); g.ellipse(300 + Math.cos(a) * 90, 300 + Math.sin(a) * 120, 120 * s, 60 * s, a, 0, Math.PI * 2); g.fill(); } });
      drawChar(you, T, YOU_ROBE, { mode: "stand", expr: T > GRAB ? "shock" : "stern", look: -0.3, wave: T > GRAB + 0.3 ? 0.9 : undefined }, undefined, "y");
      return camLerp({ pos: [0.8, 1.4, 5.6], look: [-0.2, 1.4, -1.2], fov: 50, focus: 5.5, cInf: 2 }, { pos: [0.6, 1.2, 4.4], look: [-0.1, 1.6, -1.4], fov: 52, focus: 4.4, cInf: 3 }, ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ 14. a deal with the devil: fist bump, you change
export const dealSet = (T0: number, BUMP: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#0a060c", "#2a0a1a"));
  const fl = new THREE.Mesh(new THREE.CircleGeometry(6, 40), toon("#1a1018")); fl.rotation.x = -Math.PI / 2; root.add(fl);
  const you = charCard(1.05); you.mesh.position.set(0.25, 0, 0.3); root.add(you.mesh);
  const dv = fx(root, 1.5); dv.mesh.position.set(-0.55, 1.35, 0.35);
  const burst = fx(root, 4); burst.mesh.position.set(0, 1.0, 0.5);
  lights(root, "#ff8a9a", 1.2, "#4a1a2a", "#0a0406", 0.6, [2, 6, 4]);
  return {
    root, light: "golden", bg: "#0a060c", fog: null,
    update: (t, T) => {
      const on = T > BUMP + 0.2;
      drawChar(you, T, on ? YOU_DEVIL : YOU_ROBE, { mode: "stand", expr: on ? "grin" : "stern", look: -0.4, wave: !on ? 0.4 : undefined, prop: on ? ["hold", swordHold(0.5, 1), 0.85] : undefined }, on ? { color: RED, k: 0.8 } : undefined, "y");
      dv.mesh.position.x = lerp(-0.6, -0.4, ease(ramp(T, T0, BUMP))); dv.mesh.visible = !on;
      dv.draw(`${fq(T)}`, (g) => imp(g, T, 1, 1));
      burst.draw(`${fq(T)}`, (g) => { const s = spike(T, BUMP + 0.2, 0.7); if (s > 0) speedLines(g, T, s, 300, 300); });
      let c: CamC = camLerp({ pos: [0.0, 1.3, 3.2], look: [-0.05, 1.25, 0.3], fov: 46, focus: 2.9, cInf: 4 }, { pos: [0.3, 1.1, 3.4], look: [0.25, 1.3, 0.3], fov: 50, focus: 3.1, cInf: 4 }, ease(ramp(T, BUMP, BUMP + 0.6)));
      c = shake(c, T, BUMP + 0.2, 0.06, 0.5); c.flash = spike(T, BUMP + 0.2, 0.3) * 0.6; c.red = on ? 0.35 : 0;
      return c;
    },
  };
};

// ================================================================ 15. you go save the captain and beat the devils
export const saveSet = (T0: number, CUT: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#1a0a14", "#7a1a2a")); ground(root, "#3a2a30", 300, -40);
  const you = charCard(1.15), cap = charCard(1.05); you.mesh.position.set(0.5, 0, 0.6); cap.mesh.position.set(-0.9, 0, -0.6); root.add(you.mesh, cap.mesh);
  const hosts = [0, 1, 2].map((i) => { const c = charCard(1.2); c.mesh.position.set(-1.6 + i * 1.3, 0, -2.4); root.add(c.mesh); return c; });
  const slash = fx(root, 5); slash.mesh.position.set(-0.4, 1.3, -1.0);
  lights(root, "#ff8a8a", 1.4, "#6a2a3a", "#1a0a10", 0.8, [3, 7, 5]);
  return {
    root, light: "golden", bg: "#1a0a14", fog: new THREE.Fog("#3a0a1a", 20, 80),
    update: (t, T) => {
      const sw = T < CUT - 0.15 ? -0.9 : lerp(-0.9, 1.6, ease(ramp(T, CUT - 0.15, CUT + 0.05)));
      drawChar(you, T, YOU_DEVIL, { mode: "stand", expr: "stern", look: -0.3, prop: ["hold", swordHold(sw, 1), 1] }, { color: RED, k: 0.7 }, "y");
      const down = ramp(T, CUT, CUT + 0.5);
      hosts.forEach((c, i) => { c.mesh.position.y = -down * 0.2; c.mesh.rotation.z = down * (i - 1) * 0.6; drawChar(c, T, HOST(i), { mode: T > CUT ? "fall" : "stand", expr: T > CUT ? "shock" : "grin", look: 0 }, undefined, `h${i}`); });
      drawChar(cap, T, CAPTAIN, { mode: "stand", expr: T > CUT + 0.5 ? "grin" : "pained", look: 0.4, wave: T > CUT + 0.8 ? 0.7 : undefined }, undefined, "c");
      slash.draw(`${fq(T)}`, (g) => { const s = ramp(T, CUT, CUT + 0.35); if (s <= 0 || s >= 1) return; g.strokeStyle = `rgba(255,80,100,${1 - s})`; g.lineWidth = 40 * (1 - s); g.lineCap = "round"; g.beginPath(); g.arc(300, 380, 260, Math.PI * (1.1 + 0.0 * s), Math.PI * (1.1 + 0.8 * s)); g.stroke(); });
      let c: CamC = camLerp({ pos: [1.4, 1.3, 4.0], look: [-0.3, 1.2, -1], fov: 50, focus: 3.8, cInf: 3 }, { pos: [0.4, 1.4, 5.4], look: [-0.4, 1.2, -1.2], fov: 52, focus: 5.2, cInf: 2 }, ease(ramp(T, CUT - 0.2, CUT + 0.5)));
      c = shake(c, T, CUT, 0.1, 0.5); c.flash = spike(T, CUT, 0.25) * 0.8; c.red = 0.25 * (1 - ramp(T, CUT + 0.3, CUT + 1.2));
      return c;
    },
  };
};

// ================================================================ 16. the real villain in the sky, light pouring over the kingdom
export const villainSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#3a2a6a", "#ffe0b0", 300)); ground(root, "#ffffff", 300, -40, cobbles()); town(root, 0, -40, 3, 3);
  const v = fx(root, 40); v.mesh.position.set(0, 24, -60);
  const you = charCard(0.95); you.mesh.position.set(0.3, 0, 1.5); root.add(you.mesh);
  lights(root, "#fff0c8", 2.2, "#d8c8ff", "#6a5a5a", 1.1, [0, 8, -5]);
  return {
    root, light: "golden", bg: "#3a2a6a", fog: new THREE.Fog("#e8d0c0", 30, 160),
    update: (t, T) => {
      v.draw(`${fq(T)}`, (g) => radiant(g, T, ramp(T, T0 + 0.2, T0 + 1.4)));
      drawChar(you, T, YOU_ROBE, { mode: "stand", expr: "shock", look: 0, headTilt: -8 }, undefined, "y");
      return camLerp({ pos: [0.6, 1.1, 4.6], look: [0, 3, -10], fov: 56, focus: 3.2, cInf: 2 }, { pos: [0.4, 1.0, 6.4], look: [0, 12, -60], fov: 56, focus: 5, cInf: 1 }, ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ 17. zero magic: you, the sword, NEVER GIVE UP
export const standSet = (T0: number, WORD: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#3a2a6a", "#ffb08a", 300)); ground(root, "#ffffff", 300, -40, cobbles()); town(root, -3, -40, 3, 3);
  const you = charCard(1.15); you.mesh.position.set(0, 0, 0.6); root.add(you.mesh);
  const word = fx(root, 1.7); word.mesh.position.set(0, 1.95, 1.0);
  lights(root, "#ffd0a0", 2.2, "#c8a8e8", "#5a4a4a", 1.1, [-3, 6, 5]);
  return {
    root, light: "golden", bg: "#3a2a6a",
    update: (t, T) => {
      drawChar(you, T, YOU_ROBE, { mode: "stand", expr: T > WORD ? "grin" : "stern", look: 0, prop: ["hold", swordHold(T > WORD - 0.2 ? 0.15 : 0.9, 0.4 * ramp(T, WORD - 0.2, WORD + 0.3)), T > WORD - 0.2 ? 1 : 0.8] }, undefined, "y");
      word.draw(`${fq(T)}`, (g) => { drawWord(g, "NEVER", 300, 240, (T - WORD) / 2.2, 110, "#ffcf4d"); drawWord(g, "GIVE UP!", 300, 360, (T - WORD - 0.12) / 2.1, 100, "#ffcf4d"); });
      return camLerp({ pos: [0.2, 0.8, 3.2], look: [0, 1.3, 0.6], fov: 50, focus: 2.6, cInf: 4 }, { pos: [0.1, 1.0, 3.8], look: [0, 1.5, 0.6], fov: 52, focus: 3.2, cInf: 3 }, ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ 18. the ending: the black grimoire on the church roof at sunset, both kids
export const endSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#3a2a6a", "#ffa86a", 300)); puffyClouds(root, 6, 26, -120);
  ground(root, "#ffffff", 600, -100, grassTex());
  root.add(box(4, 0.3, 3, toon("#5a4a6a"), 0, 0.3, 0));
  const a = charCard(0.95), b = charCard(0.95); a.mesh.position.set(-0.35, 0.6, 0.4); b.mesh.position.set(0.4, 0.6, 0.4); root.add(a.mesh, b.mesh);
  const bk = bookCard(0.6); bk.mesh.position.set(0.0, 0.85, 0.9); root.add(bk.mesh);
  for (let i = 0; i < 8; i++) tree(root, -20 + i * 6, -20 - hash(i, 3) * 10, 1.4, "#3a7a3a");
  lights(root, "#ffc08a", 2.2, "#aa8acc", "#4a3a3a", 1.0, [-6, 3, 4]);
  return {
    root, light: "golden", bg: "#3a2a6a",
    update: (t, T) => {
      drawChar(a, T, YOU_ROBE, { mode: "sit", expr: "grin", look: 0.2 }, undefined, "a");
      drawChar(b, T, RIVAL_GOLD, { mode: "sit", expr: "smile_closed", look: -0.2 }, undefined, "b");
      bk.draw(`${fq(T)}`, (g) => grimoire(g, 5, 0, 0.3 + 0.2 * Math.sin(T * 2), T));
      return camLerp({ pos: [0.0, 0.95, 1.8], look: [0, 0.85, 0.9], fov: 44, focus: 0.9, cInf: 6 }, { pos: [0.6, 1.6, 5.6], look: [0, 1.4, -10], fov: 50, focus: 5, cInf: 2 }, ease(ramp(T, T0 + 0.6, T1)));
    },
  };
};
export { PRIEST, bolt, house };
