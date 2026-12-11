// Sets for "What If Japan Never Attacked Pearl Harbor?" (Crazy Theory #9). Times are voice seconds. All designs original.
import * as THREE from "three";
import { Card, backdrop, camLerp, ease, lerp, ramp } from "../no-pain/kit";
import { drawWord } from "../no-pain/props";
import { Cam2, Set2, fxCard, lights, shake } from "../pirate/sets";
import { puffyClouds } from "../luffy/sets";
import { Outfit } from "../no-pain/toon";
import {
  BRIT, DICT, EUR, GOLD, INK, PAC, PRES, PROF, RED, SAILOR2, SENATOR, SOVIET, TOWNS, arrow, battleship, bigX, box, calendar, cargoShip, charCard, drawChar,
  europe, fq, gauge, glowDisc, ground, hash, mapCard, pacific, palm, plane, pulseRing, seaMesh, sign, toon,
} from "./kit";

export type CamP = Cam2 & { red?: number };
const fx = (root: THREE.Object3D, w = 2.4) => { const c = fxCard(w); root.add(c.mesh); return c; };
const tall = (root: THREE.Object3D, w: number) => { const c = new Card(w, { dw: 600, dh: 1000, ax: 300, ay: 500, res: 1.0 }); root.add(c.mesh); return c; };
const OFFICER: Outfit = { jacket: "#5a6a4a", pants: "#4a5a3e", boots: "#1a1a1a", hat: "cap", cap: "#4a5a3e", skin: "#f2d2b0", belt: "#3a3020" };

// ================================================================ the harbour at Pearl: dawn (hook: the planes turn back), sunny day, sunset (the end)
export const harborSet = (mode: "hook" | "calm" | "end", T0: number, TURN: number, T1: number): Set2 => {
  const root = new THREE.Group(), dawn = mode === "hook", end = mode === "end";
  root.add(backdrop(dawn ? "#3a4a8a" : end ? "#4a2a6a" : "#2a7ae8", dawn ? "#ffb88a" : end ? "#ffa86a" : "#cfeaff", 300));
  puffyClouds(root, 7, 24, -140);
  if (dawn || end) { const sun = glowDisc(40, "#ffd0a0"); (sun.material as THREE.MeshBasicMaterial).color.set("#ffd0a0").multiplyScalar(1.6); sun.position.set(dawn ? -30 : 25, 8, -180); root.add(sun); }
  root.add(seaMesh(dawn ? "#3a5a9a" : end ? "#5a4a8a" : "#2a7ad8"));
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(18 + hash(i, 1) * 14, 16 + hash(i, 2) * 12, 7), toon("#3a7a4a")); m.position.set(-90 + i * 45, 6, -150 - hash(i, 3) * 20); root.add(m); }
  const pier = box(30, 0.5, 4, toon("#9a8a70"), 0, -0.2, 6); root.add(pier);
  const ships = [0, 1, 2, 3, 4].map((i) => { const s = battleship(9); s.position.set(-22 + i * 11, 0, -18 - (i % 2) * 6); s.rotation.y = 0.15; root.add(s); return s; });
  palm(root, -6, 5, 1.1); palm(root, 7.5, 6.5, 1.2); palm(root, 11, 4, 0.9);
  const planes = [0, 1, 2, 3, 4, 5].map((i) => { const p = plane(); p.scale.setScalar(1.6); root.add(p); return p; });
  const sailors = [0, 1, 2].map((i) => { const c = charCard(); c.mesh.position.set(-1.6 + i * 1.6, 0.05, 6.2 + (i % 2) * 0.5); root.add(c.mesh); return c; });
  const cal = fx(root, 1.6); cal.mesh.position.set(0.9, 1.6, 7.9);
  root.add(box(0.1, 0.95, 0.1, toon("#6a4a2a"), 0.9, 0, 7.8));
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), toon("#ffffff")); root.add(ball);
  lights(root, dawn ? "#ffc89a" : end ? "#ffb08a" : "#fff1d6", 2.2, dawn ? "#8a8ac8" : "#dcecff", "#3a4a3a", 1.1, [dawn ? -5 : 5, 6, 4]);
  return {
    root, light: dawn || end ? "golden" : "day", bg: dawn ? "#3a4a8a" : end ? "#4a2a6a" : "#2a7ae8",
    update: (t, T) => {
      ships.forEach((s, i) => { s.position.y = Math.sin(T * 0.8 + i) * 0.05; });
      const turn = ease(ramp(T, TURN, TURN + 1.6));
      planes.forEach((p, i) => {
        p.visible = dawn;
        if (!dawn) return;
        const ox = (i % 3 - 1) * 5, oy = 22 + Math.floor(i / 3) * 3 + (i % 3) * 0.6;
        const z = lerp(-120, -60, ease(ramp(T, T0, TURN))) - Math.floor(i / 3) * 5;
        const a = turn * Math.PI;
        p.position.set(ox + Math.sin(a) * 14 * (i % 2 ? 1 : -1) * 0.3, oy + Math.sin(a) * 3, z - (1 - Math.cos(a)) * 25 * turn);
        p.rotation.set(0, Math.PI / 2 + a, Math.sin(a) * 0.7);
      });
      sailors.forEach((c, i) => drawChar(c, T, SAILOR2(i), { mode: "stand", expr: dawn ? (i === 1 ? "dazed" : "neutral") : "grin", look: [0.5, 0, -0.5][i], wave: !dawn && i !== 1 ? 0.5 + 0.5 * Math.sin(T * 3 + i) : undefined }, `s${i}`));
      ball.visible = mode === "calm"; const bp = ((T * 0.8) % 1); ball.position.set(lerp(-1.4, 1.4, bp < 0.5 ? bp * 2 : 2 - bp * 2), 1.4 + Math.sin(Math.PI * ((bp * 2) % 1)) * 0.8, 6.4);
      cal.draw(`${mode}|${fq(T)}`, (g) => calendar(g, "7", dawn ? "1941" : "just a Sunday", 1, dawn && T > TURN + 1.2 ? "x" : dawn ? "circle" : ""));
      if (dawn) return camLerp({ pos: [1.0, 1.65, 9.4], look: [0.9, 1.6, 7.9], fov: 44, focus: 1.5, cInf: 6 }, { pos: [0.2, 3.2, 13.5], look: [0, 12, -40], fov: 54, focus: 12, cInf: 2 }, ease(ramp(T, T0 + 0.5, TURN + 0.6)));
      if (mode === "calm") return camLerp({ pos: [3, 2.6, 13], look: [0, 1.6, 4], fov: 50, focus: 8, cInf: 2 }, { pos: [1.2, 1.8, 10], look: [0.9, 1.6, 7.9], fov: 44, focus: 2.2, cInf: 5 }, ease(ramp(T, T0, T1 - 0.4)));
      return camLerp({ pos: [1.0, 1.7, 9.6], look: [0.9, 1.6, 7.9], fov: 44, focus: 1.7, cInf: 5 }, { pos: [0.5, 4, 16], look: [0, 3, -60], fov: 52, focus: 10, cInf: 1.5 }, ease(ramp(T, T0 + 0.6, T1)));
    },
  };
};

// ================================================================ Japan runs out of oil: tanks, an officer, the gauge falls to E, the US valve locks
export const oilSet = (T0: number, CUT: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#5a6a9a", "#e8c8a0")); ground(root, "#b8a888");
  for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 4, 20), toon("#c8ccd0")); t.position.set(-10 + i * 5, 2, -10 - (i % 2) * 4); root.add(t); root.add(box(4.6, 0.2, 0.2, toon("#8a8a8a"), -10 + i * 5, 4, -10 - (i % 2) * 4)); }
  const drums = Array.from({ length: 9 }, (_, i) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 14), toon(["#2a4a7a", "#7a2a2a", "#3a5a3a"][i % 3])); d.position.set(-2.4 + (i % 5) * 0.7, 0.45, -2 - Math.floor(i / 5) * 0.8); root.add(d); return d; });
  const off = charCard(); off.mesh.position.set(0.55, 0, -0.7); root.add(off.mesh);
  const gC = fx(root, 1.15); gC.mesh.position.set(-0.35, 1.55, 0.2);
  const lock = fx(root, 0.8); lock.mesh.position.set(0.5, 2.45, -0.5);
  lights(root, "#ffe2b8", 2.0, "#a8b8e8", "#8a7a60", 1.1, [4, 6, 5]);
  return {
    root, light: "golden", bg: "#5a6a9a",
    update: (t, T) => {
      const v = lerp(0.85, 0.04, ease(ramp(T, CUT, T1 - 0.4))), warn = v < 0.25 ? 0.5 + 0.5 * Math.sin(T * 14) : 0;
      gC.draw(`${fq(T)}`, (g) => gauge(g, v, warn));
      drums.forEach((d, i) => { d.visible = i / 9 < v + 0.1; });
      drawChar(off, T, OFFICER, { mode: "stand", expr: v < 0.4 ? "shock" : "nervous", look: -0.6 }, "o");
      lock.draw(`${fq(T)}`, (g) => {
        const k = ramp(T, CUT - 0.2, CUT + 0.2); if (k <= 0) return;
        g.save(); g.globalAlpha = k; g.translate(300, 300 + (1 - k) * -80);
        g.fillStyle = "#d8b040"; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(-110, -30, 220, 170, 20); g.fill(); g.stroke();
        g.lineWidth = 26; g.strokeStyle = "#8a8a92"; g.beginPath(); g.arc(0, -30, 70, Math.PI, 0); g.stroke();
        g.fillStyle = INK; g.font = "900 70px 'Inter Display', Inter, Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("USA", 0, 60);
        g.restore();
      });
      return camLerp({ pos: [0.3, 1.5, 4.6], look: [0.1, 1.4, -0.4], fov: 46, focus: 4.6, cInf: 3 }, { pos: [0.1, 1.5, 3.7], look: [0.1, 1.45, -0.4], fov: 46, focus: 3.7, cInf: 4 }, ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ the Pacific map on a table: south for oil / skip Pearl / the Philippines / the crash
export type MapMode = "south" | "skip" | "phil" | "crash";
export const mapSet = (mode: MapMode, T0: number, E1: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#2a1e18", "#5a4030"));
  const table = box(20, 0.6, 13, toon("#6a4428"), 0, -0.62, 0); root.add(table);
  const map = mapCard(18); map.mesh.rotation.x = -Math.PI / 2; map.mesh.position.y = 0.01; root.add(map.mesh);
  const lamp = new THREE.PointLight("#ffd8a0", 30, 30, 1.6); lamp.position.set(0, 8, 2); root.add(lamp);
  const boom = fx(root, 3); boom.mesh.position.set(0, 1.6, 0);
  lights(root, "#ffe8c8", 1.4, "#8a7a6a", "#2a1a10", 0.8, [2, 8, 4]);
  // map design point -> world (x, z): card width 18 for 1800 units -> 0.01 m per unit
  const W = (p: readonly number[]): [number, number] => [(p[0] - 900) * 0.01, (p[1] - 550) * 0.01];
  const look = (p: readonly number[], h: number, back: number, fov = 50): Cam2 => { const [x, z] = W(p); return { pos: [x, h, z + back], look: [x, 0, z - 0.2], fov, focus: Math.hypot(h, back), cInf: 2 }; };
  return {
    root, light: "golden", bg: "#2a1e18",
    update: (t, T) => {
      const k1 = ramp(T, E1, E1 + 1.6), oilK = ramp(T, T0 + 0.6, T0 + 2.2);
      map.draw(`${mode}|${fq(T)}`, (g) => {
        if (mode === "south") { pacific(g, { DEI: T > T0 + 0.4 ? "#ffd04a" : undefined }); pulseRing(g, PAC.DEI[0], PAC.DEI[1], T); arrow(g, PAC.JAPAN, PAC.DEI, oilK, RED, -0.2); for (let i = 0; i < 4; i++) { const ph = (T * 0.8 + i / 4) % 1; g.fillStyle = "#1a1a1a"; g.beginPath(); g.ellipse(180 + i * 40, 700 - ph * 60, 10, 14, 0, 0, Math.PI * 2); g.fill(); } }
        if (mode === "skip") { pacific(g); arrow(g, PAC.JAPAN, PAC.HAWAII, ramp(T, T0, T0 + 1.0), "#ffffff", 0.15, 16); bigX(g, PAC.HAWAII[0] - 60, PAC.HAWAII[1], 70, ramp(T, E1 - 0.6, E1)); arrow(g, PAC.JAPAN, PAC.DEI, k1, RED, -0.2); pulseRing(g, PAC.DEI[0], PAC.DEI[1], T); }
        if (mode === "phil") { pacific(g, { PHIL: "#7ab0ff", USA: "#7ab0ff" }); arrow(g, PAC.JAPAN, PAC.DEI, 1, RED, -0.2); pulseRing(g, PAC.PHIL[0], PAC.PHIL[1], T, "#7ab0ff", 70); if (T > E1) { g.save(); g.font = "900 70px Arial Black, sans-serif"; g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 12; g.textAlign = "center"; g.strokeText("!", PAC.PHIL[0] + 80, PAC.PHIL[1] - 40); g.fillText("!", PAC.PHIL[0] + 80, PAC.PHIL[1] - 40); g.restore(); } }
        if (mode === "crash") { pacific(g, { PHIL: "#7ab0ff", USA: "#7ab0ff" }); const m = [PAC.PHIL[0] + 70, PAC.PHIL[1] - 30]; arrow(g, PAC.JAPAN, m, ramp(T, T0, E1), RED, -0.25); arrow(g, PAC.HAWAII, m, ramp(T, T0, E1), "#4a8aff", 0.2); if (T > E1) pulseRing(g, m[0], m[1], T * 2, "#ffffff", 80); }
      });
      boom.mesh.visible = mode === "crash"; if (mode === "crash") { const [x, z] = W([PAC.PHIL[0] + 70, PAC.PHIL[1] - 30]); boom.mesh.position.set(x, 1.4, z); boom.draw(`${fq(T)}`, (g) => drawWord(g, "CRASH!", 300, 300, (T - E1) / 1.0, 120, GOLD)); }
      let c: CamP;
      if (mode === "south") c = camLerp(look(PAC.JAPAN, 6, 4), look([300, 560], 6.5, 4.5), ease(ramp(T, T0 + 0.3, T1 - 0.3)));
      else if (mode === "skip") c = camLerp(look([850, 310], 13, 7.5, 54), look([360, 480], 8, 5.5, 52), ease(ramp(T, E1 - 0.3, T1)));
      else if (mode === "phil") c = camLerp(look([400, 420], 7, 4.5), look(PAC.PHIL, 4.2, 3.2), ease(ramp(T, T0, T1)));
      else c = camLerp(look([700, 420], 9, 6, 54), look([430, 430], 5, 3.6), ease(ramp(T, T0, E1 + 0.4)));
      if (mode === "crash") c = shake(c, T, E1, 0.12, 0.6);
      return c;
    },
  };
};

// ================================================================ Europe map: Britain and the Soviet Union on their own, the years tick by
export const europeSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#2a1e18", "#5a4030"));
  root.add(box(20, 0.6, 13, toon("#6a4428"), 0, -0.62, 0));
  const map = mapCard(9); map.mesh.rotation.x = -Math.PI / 2; map.mesh.position.y = 0.01; root.add(map.mesh);
  const cal = fx(root, 2.3); cal.mesh.position.set(1.5, 1.8, 2.0); cal.mesh.lookAt(0.6, 9.5, 5.5);
  lights(root, "#ffe8c8", 1.6, "#8a7a6a", "#2a1a10", 0.9, [2, 8, 4]);
  return {
    root, light: "golden", bg: "#2a1e18",
    update: (t, T) => {
      map.draw(`${fq(T)}`, (g) => { europe(g, { UK: "#ffd04a", USSR: "#ffb04a" }); arrow(g, EUR.GER, EUR.UK, ramp(T, T0, T0 + 1.2), "#5a5a5a", 0.2); arrow(g, EUR.GER, EUR.USSR, ramp(T, T0 + 0.3, T0 + 1.5), "#5a5a5a", -0.15); });
      const yr = 1942 + Math.min(4, Math.floor(Math.max(0, T - T0 - 0.6) / 0.7));
      cal.draw(`${yr}`, (g) => { g.save(); g.fillStyle = "#fbf8ef"; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(150, 180, 300, 200, 20); g.fill(); g.stroke(); g.fillStyle = INK; g.font = "900 110px 'Inter Display', Inter, Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`${yr}`, 300, 285); g.restore(); });
      return camLerp({ pos: [-0.8, 10, 5], look: [-0.8, 0, -0.4], fov: 58, focus: 10, cInf: 1.5 }, { pos: [0.6, 9.2, 5.2], look: [0.4, 0, -0.4], fov: 58, focus: 9.5, cInf: 1.5 }, ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ most Americans did not want another war: a small-town crowd with signs
export const crowdSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#2a7ae8", "#cfeaff")); puffyClouds(root, 7, 20, -100); ground(root, "#c8b89a");
  const bm = [toon("#b85a4a"), toon("#d8c8a8"), toon("#8a9aaa")];
  for (let i = 0; i < 8; i++) { const h = 4 + hash(i, 1) * 4; root.add(box(4.2, h, 4, bm[i % 3], -16 + i * 4.4, 0, -12)); for (let k = 0; k < 6; k++) root.add(box(0.7, 0.9, 0.05, toon("#3a4a6a"), -17.2 + i * 4.4 + (k % 3) * 1.2, 1.2 + Math.floor(k / 3) * 1.8, -9.97)); }
  const crowd = Array.from({ length: 11 }, (_, i) => { const c = charCard(); c.mesh.position.set(-3 + (i % 6) * 1.2 + (i > 5 ? 0.6 : 0), 0, i > 5 ? -1.4 : 0); root.add(c.mesh); return c; });
  const signs = fx(root, 3.6); signs.mesh.position.set(0, 2.05, 0.3);
  lights(root, "#fff1d6", 2.3, "#dcecff", "#c0a070", 1.1, [4, 7, 5]);
  const S = ["NO WAR!", "NOT OUR|FIGHT", "STAY|OUT"];
  return {
    root, light: "day", bg: "#2a7ae8",
    update: (t, T) => {
      crowd.forEach((c, i) => drawChar(c, T, TOWNS(i), { mode: "stand", expr: ["stern", "nervous", "stern", "neutral", "stern"][i % 5] as "stern", look: 0, headTilt: Math.sin(T * 3 + i) * 3 }, `c${i}`));
      signs.draw(`${fq(T)}`, (g) => { g.save(); g.translate(300, 300); g.scale(0.72, 0.72); g.translate(-300, -300); S.forEach((s, i) => sign(g, s, 60 + i * 240, 330 + (i % 2) * 50 + Math.sin(T * 4 + i) * 8, Math.sin(T * 3 + i) * 0.1)); g.restore(); });
      return camLerp({ pos: [0.4, 1.5, 7.5], look: [0, 1.4, 0], fov: 46, focus: 7.4, cInf: 2 }, { pos: [0.2, 1.5, 6.3], look: [0, 1.5, 0], fov: 46, focus: 6.2, cInf: 3 }, ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ the President wants to help; Congress has to vote (and it's a NO)
export const congressSet = (T0: number, VOTE: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#3a2a22", "#6a5040"));
  // the office (near) and the chamber (far, behind the office wall when the camera moves)
  const office = new THREE.Group(); office.add(box(6, 4, 0.2, toon("#d8cfb8"), 0, 0, -2), box(3.2, 0.9, 1.2, toon("#5a3a22"), 0, 0, -0.4), box(6, 0.1, 6, toon("#8a2a2a"), 0, -0.1, 0));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#cfe6ff").multiplyScalar(1.3) })); win.position.set(-1.6, 2.2, -1.88); office.add(win);
  const pres = charCard(1.15); pres.mesh.position.set(0, 0, -0.9); office.add(pres.mesh);
  root.add(office);
  const ch = new THREE.Group(); ch.position.set(40, 0, 0); root.add(ch);
  ch.add(box(16, 8, 0.3, toon("#e8dcc0"), 0, 0, -8), box(16, 0.1, 18, toon("#6a3a2a"), 0, -0.1, -2));
  const board = fx(ch, 4.2); board.mesh.position.set(0, 4.6, -7.7);
  const seats = Array.from({ length: 12 }, (_, i) => { const c = charCard(); c.mesh.position.set(-4.5 + (i % 6) * 1.8, Math.floor(i / 6) * 0.5, -1.5 - Math.floor(i / 6) * 2); ch.add(c.mesh); return c; });
  for (let r = 0; r < 2; r++) ch.add(box(12, 0.6 + r * 0.5, 0.6, toon("#5a3a22"), 0, 0, -1.1 - r * 2));
  lights(root, "#ffe8c8", 1.8, "#cfc0a8", "#3a2a1a", 1.0, [3, 7, 6]);
  return {
    root, light: "golden", bg: "#3a2a22",
    update: (t, T) => {
      const v = T > VOTE;
      drawChar(pres, T, PRES, { mode: "stand", expr: T > VOTE - 1.2 ? "nervous" : "stern", look: 0, wave: !v && T > T0 + 0.6 && T < VOTE - 1.2 ? 0.4 + 0.3 * Math.sin(T * 5) : undefined }, "p");
      const vk = ramp(T, VOTE + 0.3, VOTE + 2.0);
      seats.forEach((c, i) => drawChar(c, T, SENATOR(i), { mode: "stand", expr: i % 3 === 0 ? "nervous" : "stern", look: 0, wave: v && i % 3 === 0 && T > VOTE + 0.4 ? 0.8 : undefined }, `s${i}`));
      board.draw(`${fq(T)}`, (g) => {
        g.save(); g.fillStyle = "#1a2a22"; g.strokeStyle = "#8a6a3a"; g.lineWidth = 16; g.beginPath(); g.roundRect(20, 60, 560, 480, 18); g.fill(); g.stroke();
        g.fillStyle = "#ffffff"; g.font = "900 64px 'Inter Display', Inter, Arial Black, sans-serif"; g.textAlign = "center"; g.fillText("DECLARE WAR?", 300, 150);
        g.font = "900 52px 'Inter Display', Inter, Arial Black, sans-serif"; g.textAlign = "left";
        g.fillStyle = "#7ae07a"; g.fillText("YES", 60, 270); g.fillStyle = RED; g.fillText("NO", 60, 400);
        g.fillStyle = "#7ae07a"; g.fillRect(190, 230, 330 * 0.3 * vk, 50); g.fillStyle = RED; g.fillRect(190, 360, 330 * 0.9 * vk, 50);
        g.restore();
      });
      if (!v) return camLerp({ pos: [0.3, 1.5, 3.4], look: [0, 1.35, -0.9], fov: 46, focus: 4.3, cInf: 4 }, { pos: [0.2, 1.55, 2.6], look: [0, 1.45, -0.9], fov: 46, focus: 3.5, cInf: 5 }, ease(ramp(T, T0, VOTE)));
      return camLerp({ pos: [40.5, 2.6, 7], look: [40, 2.6, -6], fov: 52, focus: 8, cInf: 2 }, { pos: [40.2, 3.2, 5.2], look: [40, 3.6, -7], fov: 50, focus: 6.8, cInf: 2 }, ease(ramp(T, VOTE, T1)));
    },
  };
};

// ================================================================ weapons and ships go to Britain, but no soldiers
export const cargoSet = (T0: number, NO: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#5a7aa8", "#d8e0e8")); puffyClouds(root, 7, 22, -120);
  root.add(seaMesh("#3a5a8a"));
  const dock = box(40, 0.6, 6, toon("#8a7a62"), 0, -0.3, 5); root.add(dock);
  const ship = cargoShip(14); ship.position.set(0, 0, -3); root.add(ship);
  const tag = fx(root, 3.2); tag.mesh.position.set(0, 3.4, -2.2);
  const crane = new THREE.Group(); crane.add(box(0.4, 9, 0.4, toon("#c8a030"), 0, 0, 0), box(7, 0.4, 0.4, toon("#c8a030"), -2.5, 9, 0)); crane.position.set(6, 0, 3); root.add(crane);
  const hook = box(1.2, 0.8, 1.2, toon("#6a7a4a"), 0, 0, 0); root.add(hook);
  const cable = box(0.05, 1, 0.05, toon("#3a3a3a"), 0, 0, 0); root.add(cable);
  const sol = [0, 1].map((i) => { const c = charCard(); c.mesh.position.set(-1.6 + i * 1.0, 0, 5.4); root.add(c.mesh); return c; });
  const no = fx(root, 2); no.mesh.position.set(-1.1, 2.3, 5.5);
  lights(root, "#fff1d6", 2.0, "#cfd8e8", "#6a6a6a", 1.1, [4, 7, 5]);
  return {
    root, light: "day", bg: "#5a7aa8",
    update: (t, T) => {
      ship.position.y = Math.sin(T * 0.9) * 0.08;
      const hk = ease(ramp(T, T0, NO - 0.3)); hook.position.set(lerp(3.5, 0.5, hk), lerp(5.5, 1.6, hk), lerp(3, -3, hk)); hook.visible = cable.visible = hk < 0.98; { const top = hook.position.y + 0.4; cable.scale.y = Math.max(0.01, 9.2 - top); cable.position.set(hook.position.x, (top + 9.2) / 2, hook.position.z); }
      tag.draw("t", (g) => { g.save(); g.fillStyle = "#fbf8ef"; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(60, 200, 480, 150, 14); g.fill(); g.stroke(); g.fillStyle = INK; g.font = "900 70px 'Inter Display', Inter, Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TO BRITAIN", 300, 278); g.restore(); });
      sol.forEach((c, i) => drawChar(c, T, { ...BRIT, jacket: "#6a7a5a", pants: "#5a6a4a", cap: "#5a6a4a" }, { mode: "stand", expr: T > NO ? "nervous" : "neutral", look: 0.4, headTilt: T > NO ? Math.sin(T * 9) * 6 : 0 }, `s${i}`));
      no.draw(`${fq(T)}`, (g) => drawWord(g, "NO SOLDIERS", 300, 300, (T - NO) / 1.6, 64, "#ff6a5a"));
      return camLerp({ pos: [4, 3, 13], look: [0, 1.6, -2], fov: 50, focus: 15, cInf: 1 }, { pos: [-0.6, 1.7, 9.4], look: [-1.0, 1.4, 5.4], fov: 46, focus: 4.0, cInf: 3 }, ease(ramp(T, NO - 0.6, T1 - 0.3)));
    },
  };
};

// ================================================================ the dictator never declares war on America: he reads the paper, a big X
export const dictSet = (T0: number, NO: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#2a2a36", "#5a5a68"));
  root.add(box(8, 5, 0.2, toon("#7a7a88"), 0, 0, -2), box(3.4, 0.9, 1.3, toon("#3a2a1e"), 0, 0, -0.3), box(8, 0.1, 6, toon("#2a2a30"), 0, -0.1, 0));
  const d = charCard(1.1); d.mesh.position.set(0, 0, -0.9); root.add(d.mesh);
  const paper = fx(root, 0.85); paper.mesh.position.set(0.05, 0.98, 0.45);
  const lamp = new THREE.PointLight("#ffd8a0", 10, 6, 1.5); lamp.position.set(1.2, 2.2, 0.5); root.add(lamp);
  lights(root, "#e0e0ec", 1.7, "#7a7a8a", "#2a2a2a", 0.9, [2, 5, 4]);
  return {
    root, light: "golden", bg: "#1a1a22", fog: null,
    update: (t, T) => {
      drawChar(d, T, DICT, { mode: "stand", expr: T > NO ? "stern" : "neutral", look: 0, headTilt: T > NO ? 0 : 10 }, "d");
      paper.draw(`${fq(T)}`, (g) => {
        g.save(); g.translate(300, 300); g.rotate(-0.06); g.fillStyle = "#f4efe0"; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(-200, -150, 400, 300, 10); g.fill(); g.stroke();
        g.fillStyle = INK; g.font = "900 44px 'Inter Display', Inter, Arial Black, sans-serif"; g.textAlign = "center"; g.fillText("DECLARE WAR", 0, -50); g.fillText("ON AMERICA?", 0, 10);
        g.fillStyle = "#9a9a9a"; for (let i = 0; i < 3; i++) g.fillRect(-150, 60 + i * 24, 300 - i * 60, 8);
        g.restore(); bigX(g, 300, 300, 150, ramp(T, NO, NO + 0.5));
      });
      return camLerp({ pos: [0.3, 1.5, 3.4], look: [0, 1.25, -0.6], fov: 46, focus: 3.6, cInf: 4 }, { pos: [0.1, 1.45, 2.4], look: [0, 1.15, -0.2], fov: 46, focus: 2.4, cInf: 5 }, ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ British and Soviet soldiers, tired, alone
export const frontSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#5a6070", "#b8b8b0")); ground(root, "#e8e8e8");
  const b = charCard(), s = charCard(); b.mesh.position.set(-0.6, 0, 0); s.mesh.position.set(0.6, 0, 0); root.add(b.mesh, s.mesh);
  const snow = Array.from({ length: 80 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.02, 5, 4), new THREE.MeshBasicMaterial({ color: "#ffffff" })); root.add(m); return m; });
  for (let i = 0; i < 6; i++) root.add(box(1.6, 0.6, 0.6, toon("#c8b88a"), -5 + i * 2, 0, -1.2));
  lights(root, "#d8e0f0", 1.4, "#a8b0c0", "#6a6a6a", 1.0, [3, 6, 5]);
  return {
    root, light: "day", bg: "#5a6070",
    update: (t, T) => {
      drawChar(b, T, BRIT, { mode: "stand", expr: "nervous", look: 0.4, headTilt: 8 }, "b");
      drawChar(s, T, SOVIET, { mode: "stand", expr: "stern", look: -0.4, headTilt: -6 }, "s");
      snow.forEach((m, i) => { const ph = ((T * 0.25 + hash(i, 1)) % 1); m.position.set((hash(i, 2) - 0.5) * 6, 3.2 - ph * 3.3, (hash(i, 3) - 0.5) * 4); });
      return camLerp({ pos: [0.2, 1.4, 4.2], look: [0, 1.3, 0], fov: 46, focus: 4.2, cInf: 4 }, { pos: [0.1, 1.45, 3.3], look: [0, 1.35, 0], fov: 46, focus: 3.3, cInf: 5 }, ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ some historians think: a professor at a chalkboard timeline
export const profSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#3a3028", "#6a5848"));
  root.add(box(10, 5, 0.2, toon("#d8c8a8"), 0, 0, -2), box(10, 0.1, 6, toon("#7a5a3a"), 0, -0.1, 0));
  const board = new Card(3.0, { dw: 1000, dh: 600, ax: 500, ay: 300, res: 0.9 }); board.mesh.position.set(0.45, 1.95, -1.85); root.add(board.mesh);
  const p = charCard(1.1); p.mesh.position.set(-0.6, 0, -0.3); root.add(p.mesh);
  lights(root, "#ffe8c8", 1.9, "#cfc0a8", "#3a2a1a", 1.0, [3, 6, 5]);
  return {
    root, light: "golden", bg: "#3a3028",
    update: (t, T) => {
      drawChar(p, T, PROF, { mode: "stand", expr: "smile", look: 0.6, wave: 0.55 + 0.15 * Math.sin(T * 3) }, "p");
      const k = ramp(T, T0 + 0.3, T1 - 0.6);
      board.draw(`${fq(T)}`, (g) => {
        g.fillStyle = "#2a4a3a"; g.fillRect(0, 0, 1000, 600); g.strokeStyle = "#8a6a3a"; g.lineWidth = 24; g.strokeRect(12, 12, 976, 576);
        g.strokeStyle = "#f4f4ec"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(100, 320); g.lineTo(100 + 800 * k, 320); g.stroke();
        g.fillStyle = "#f4f4ec"; g.font = "800 58px 'Inter Display', Inter, Arial, sans-serif"; g.textAlign = "center";
        const Y = [["1941", 0.0], ["1942", 0.33], ["1943?", 0.66], ["1944?", 1.0]] as const;
        Y.forEach(([y, f]) => { if (k >= f) { g.beginPath(); g.arc(100 + 800 * f, 320, 14, 0, Math.PI * 2); g.fill(); g.fillText(y, 100 + 800 * f, 260); } });
        if (k > 0.66) { g.fillStyle = GOLD; g.font = "900 54px 'Inter Display', Inter, Arial Black, sans-serif"; g.fillText("USA JOINS?", 100 + 800 * 0.8, 430); }
      });
      return camLerp({ pos: [0.1, 1.75, 4.7], look: [0.2, 1.65, -1.5], fov: 48, focus: 5.4, cInf: 3 }, { pos: [0.2, 1.8, 4.0], look: [0.25, 1.7, -1.5], fov: 48, focus: 4.6, cInf: 3 }, ease(ramp(T, T0, T1)));
    },
  };
};
export { SOVIET };
