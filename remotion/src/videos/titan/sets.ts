// Sets for "What If You Were in Attack on Titan?" (Crazy Theory #8). Times are voice seconds. All designs original.
import * as THREE from "three";
import { Card, backdrop, camLerp, ease, lerp, ramp } from "../no-pain/kit";
import { drawWord } from "../no-pain/props";
import { Cam2, Set2, fxCard, lights, noink, shake } from "../pirate/sets";
import { puffyClouds } from "../luffy/sets";
import { FrontOpts, Outfit } from "../no-pain/toon";
import {
  ARMIN, BEAST_T, DAD, FEMALE_T, GOLD, GREEN, HERO, MIKASA, MIKASA_NC, MOM, RED, SOLDIER, SOLDIERS, TITAN, TOWNS, YOU_TITAN, ZEKE,
  bigCard, bigWall, bolt, box, charCard, cobbles, colossal, drawChar, fq, glowDisc, grassTex, ground, hash, house, keyArt, puffs, speedLines, toon, town, tree,
} from "./kit";

export type CamT = Cam2 & { red?: number };
const fx = (root: THREE.Object3D, w = 2.4) => { const c = fxCard(w); root.add(c.mesh); return c; };
const spike = (T: number, at: number, d = 0.25) => (T >= at && T < at + d ? 1 - (T - at) / d : 0);
const wide = (w: number, h: number) => new Card(w, { dw: 600, dh: h, ax: 300, ay: h, soft: true, res: 0.8 });
/** thin cable between two points (the gear's grapple lines) */
const cable = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 5), toon("#2a2a30")); return m; };
const aim = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
const storm = (root: THREE.Object3D) => { root.add(backdrop("#14102a", "#4a3a5a")); };
const day = (root: THREE.Object3D) => { root.add(backdrop("#2a7ae8", "#cfeaff")); puffyClouds(root, 8, 22, -110); };
const streetTown = (root: THREE.Object3D) => { ground(root, "#ffffff", 300, -40, cobbles()); town(root, 2, -34, 2.6, 4); };
const flick = (T: number, hits: number[]) => Math.max(0, ...hits.map((h) => spike(T, h, 0.18) + 0.6 * spike(T, h + 0.12, 0.14)));

// ================================================================ 1. you wake up in the town; a giant face peeks over the wall
export const hookSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); day(root); streetTown(root); bigWall(root, -40, 18, 260, true);
  const peek = bigCard(16); peek.mesh.position.set(-4.5, -3.5, -45); root.add(peek.mesh);
  const you = charCard(); you.mesh.position.set(0, 0, 0.6); root.add(you.mesh);
  tree(root, -1.8, -1.2, 0.7);
  const q = fx(root, 1.4); q.mesh.position.set(0.25, 1.7, 0.7);
  lights(root, "#fff1d6", 2.3, "#dcecff", "#c0a070", 1.1, [4, 7, 5]);
  return {
    root, light: "day", bg: "#2a7ae8",
    update: (t, T) => {
      const up = ease(ramp(T, T0 + 1.1, T0 + 2.4));
      drawChar(you, T, HERO, { mode: "sit", expr: T < T0 + 0.9 ? "dazed" : "shock", look: 0, headTilt: T < T0 + 0.9 ? 12 : -6 }, undefined, "y");
      drawChar(peek, T, TITAN(0), { mode: "stand", expr: "grin", look: 0.6, headTilt: -14 }, undefined, "p");
      peek.mesh.position.y = lerp(-6, 6.5, ease(ramp(T, T0 + 0.8, T0 + 2.6)));
      q.draw(`${fq(T)}`, (g) => drawWord(g, "!?", 300, 300, (T - T0 - 0.9) / 0.9, 150, "#ffffff"));
      const c: CamT = camLerp({ pos: [0.3, 0.75, 2.6], look: [0, 0.8, 0.6], fov: 44, focus: 2.0, cInf: 5 }, { pos: [0.6, 0.9, 4.4], look: [-0.5, 7.5, -20], fov: 52, focus: 3.8, cInf: 1 }, up);
      return c;
    },
  };
};

// ================================================================ 2. on top of the wall: the town inside, titans walking outside
export const wallsSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); day(root);
  ground(root, "#ffffff", 300, 151, cobbles()); town(root, 40, 4, 2.6, 6);
  const out = ground(root, "#ffffff", 300, -151, grassTex()); out.position.y = 0.005;
  bigWall(root, 0, 18, 400);
  const N = 7, ts = Array.from({ length: N }, (_, i) => { const c = bigCard(12 + hash(i, 1) * 6, 0.8); root.add(c.mesh); return c; });
  const POS: [number, number][] = [[-7, -4], [5, -3.5], [-1, -11], [10, -14], [-12, -16], [3, -22], [-6, -28]];
  for (let i = 0; i < 10; i++) tree(root, -40 + i * 9, -60 - hash(i, 5) * 20, 1.6);
  const me = charCard(); me.mesh.position.set(0, 18.6, -0.9); root.add(me.mesh);
  lights(root, "#fff1d6", 2.3, "#dcecff", "#7a9a5a", 1.1, [4, 9, 6]);
  return {
    root, light: "day", bg: "#2a7ae8",
    update: (t, T) => {
      ts.forEach((c, i) => {
        const [x, z] = POS[i], up = i < 2; // the two at the wall reach up it
        c.mesh.position.set(x + (up ? 0 : Math.sin(T * 0.3 + i) * 0.8), 0, z);
        drawChar(c, T, TITAN(i), { mode: up ? "stand" : "stroll", phase: T * 0.45 + i * 0.3, expr: i % 3 === 0 ? "shock" : "grin", look: (i % 2 ? -1 : 1) * 0.2, headTilt: up ? -10 : (i % 2 ? 9 : -7), wave: up ? 0.7 + 0.3 * Math.sin(T * 2 + i) : undefined }, undefined, `t${i}`);
      });
      drawChar(me, T, HERO, { mode: "stand", expr: "nervous", look: -0.4 }, undefined, "me");
      const k = ease(ramp(T, T0 + 1.2, T1 - 0.2));
      return camLerp({ pos: [0.4, 19.9, 2.2], look: [0, 19.5, -0.9], fov: 46, focus: 3.1, cInf: 4 }, { pos: [0.5, 31, 7], look: [0, 6, -20], fov: 56, focus: 26, cInf: 1 }, k);
    },
  };
};

// ================================================================ 3. your dad gives you the basement key, then he's gone
export const keySet = (T0: number, GIVE: number, GONE: number, T1: number): Set2 => {
  const root = new THREE.Group(); day(root); streetTown(root); bigWall(root, -40, 18, 260, true);
  house(root, 0, -2.4, 4, 2.4, 3, 1);
  const you = charCard(0.9), dad = charCard(1.1); you.mesh.position.set(0.55, 0, 0.6); dad.mesh.position.set(-0.55, 0, 0.3); root.add(you.mesh, dad.mesh);
  const key = fx(root, 0.9); key.mesh.position.set(0, 1.0, 0.9);
  const sp = fx(root, 1.6); sp.mesh.position.set(0, 1.1, 0.95);
  lights(root, "#ffe2b8", 2.1, "#dcecff", "#c0a070", 1.1, [-4, 6, 5]);
  return {
    root, light: "golden", bg: "#2a7ae8",
    update: (t, T) => {
      const gone = ease(ramp(T, GONE, GONE + 0.9));
      drawChar(you, T, { ...HERO, build: "kid" }, { mode: "stand", expr: T > GONE ? "nervous" : "neutral", look: -0.5 }, undefined, "y");
      dad.mesh.position.x = lerp(-0.55, -1.6, gone); dad.mesh.position.z = lerp(0.3, -2.5, gone);
      (dad.mat as THREE.MeshBasicMaterial).opacity = 1 - gone; dad.mesh.visible = gone < 0.99;
      drawChar(dad, T, DAD, { mode: gone > 0 ? "stroll" : "stand", phase: T * 1.3, expr: "stern", look: gone > 0 ? -0.6 : 0.5, wave: T < GIVE ? 0.3 : undefined }, undefined, "d");
      const kk = ease(ramp(T, GIVE - 0.4, GIVE + 0.1));
      key.mesh.position.set(lerp(-0.25, 0.4, kk), lerp(1.25, 0.9, kk), 0.9);
      key.draw(`${fq(T)}`, (g) => keyArt(g, Math.sin(T * 3) * 0.25, 0.6 + 0.4 * Math.sin(T * 5)));
      sp.draw(`${fq(T)}`, (g) => { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + T; const r = 120 + 40 * Math.sin(T * 4 + i); g.fillStyle = "#fff6c0"; g.beginPath(); g.arc(300 + Math.cos(a) * r, 300 + Math.sin(a) * r, 6 * ramp(T, GIVE, GIVE + 0.3), 0, Math.PI * 2); g.fill(); } });
      return camLerp({ pos: [0.1, 1.25, 5.4], look: [0, 1.15, 0.4], fov: 44, focus: 5.0, cInf: 5 }, { pos: [0.2, 1.2, 4.4], look: [0.1, 1.1, 0.5], fov: 44, focus: 4.0, cInf: 6 }, ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ 4. lightning outside the wall, then the giant skinless titan looks over it and kicks the gate in
export const stormSet = (T0: number, RISE: number, KICK: number, T1: number): Set2 => {
  const root = new THREE.Group(); storm(root); streetTown(root); const wall = bigWall(root, -40, 18, 260, true);
  const gateBlk = box(5, 7, 3, toon("#6a4a2a"), 0, 0, -40); root.add(gateBlk);
  const bolts = [0, 1, 2, 3].map((i) => { const c = new Card(60, { dw: 600, dh: 900, ax: 300, ay: 900, soft: true, res: 0.6, additive: true }); c.mesh.position.set(-40 + i * 26, -2, -90); root.add(c.mesh); return c; });
  const HITS = [T0 + 0.5, T0 + 1.3, T0 + 1.9, T0 + 2.6, RISE - 0.15];
  const col = new Card(34, { dw: 600, dh: 600, ax: 300, ay: 600, res: 1.0 }); col.mesh.position.set(0, -10, -48); root.add(col.mesh);
  const steam = fx(root, 60); steam.mesh.position.set(0, 14, -44);
  const rocks = Array.from({ length: 26 }, (_, i) => { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4 + hash(i, 1) * 1.2), toon("#b0a088")); root.add(r); return r; });
  const dust = fx(root, 30); dust.mesh.position.set(0, 2, -30);
  const folk = [0, 1, 2, 3, 4].map((i) => { const c = charCard(); c.mesh.position.set(-2 + i * 1.0, 0, 2 - (i % 2) * 1.2); root.add(c.mesh); return c; });
  const you = charCard(0.9); you.mesh.position.set(0.3, 0, 4.2); root.add(you.mesh);
  const boom = fx(root, 3); boom.mesh.position.set(0, 1.6, 3.5);
  const { d, h } = lights(root, "#b8c0ff", 1.0, "#5a5a9a", "#2a2030", 0.9, [4, 7, 5]);
  return {
    root, light: "golden", bg: "#14102a", fog: new THREE.Fog("#2a2048", 40, 160),
    update: (t, T) => {
      const fl = flick(T, HITS);
      bolts.forEach((b, i) => b.draw(`${fq(T)}`, (g) => HITS.forEach((hh, j) => { if (j % 4 === i || (j === 4 && i === 1)) bolt(g, j * 13 + i, 300 + (hash(j, i) - 0.5) * 200, 300 + (hash(j, i + 5) - 0.5) * 240, 900, flick(T, [hh]) * 1.2); })));
      d.intensity = 1.0 + fl * 5; h.intensity = 0.9 + fl * 2;
      const rise = ease(ramp(T, RISE, RISE + 1.4));
      col.mesh.position.y = lerp(-14, 6, rise); col.draw(`${fq(T)}`, (g) => colossal(g, T, 0.9, rise));
      steam.draw(`${fq(T)}`, (g) => puffs(g, T, ramp(T, RISE - 0.3, RISE + 0.4), 18, 300, 420, 300, 300));
      const kick = T > KICK, kt = T - KICK;
      gateBlk.visible = !kick; void wall;
      rocks.forEach((r, i) => { r.visible = kick; if (!kick) return; const vx = (hash(i, 2) - 0.5) * 14, vz = 9 + hash(i, 3) * 16, vy = 6 + hash(i, 4) * 10; r.position.set(vx * kt, Math.max(0.4, 4 + vy * kt - 9.8 * kt * kt * 0.5), -40 + vz * kt); r.rotation.set(kt * 3 + i, kt * 2, 0); });
      dust.draw(`${fq(T)}`, (g) => puffs(g, T, kick ? Math.min(1, kt * 2) : 0, 16, 300, 420, 290, 200, "200,184,160"));
      const sh = T > RISE;
      folk.forEach((c, i) => drawChar(c, T, TOWNS(i), { mode: "stand", expr: sh ? "shock" : "nervous", look: 0, headTilt: -10 }, undefined, `f${i}`));
      drawChar(you, T, { ...HERO, build: "kid" }, { mode: "stand", expr: sh ? "shock" : "nervous", headTilt: -12 }, undefined, "y");
      boom.draw(`${fq(T)}`, (g) => drawWord(g, "BOOM!", 300, 300, kt / 0.8, 140, "#ffcf4d"));
      let c: CamT;
      if (T < RISE) c = camLerp({ pos: [0.6, 1.4, 9], look: [0, 6, -40], fov: 50, focus: 40, cInf: 1 }, { pos: [0.4, 1.3, 7.5], look: [0, 8, -40], fov: 50, focus: 40, cInf: 1 }, ease(ramp(T, T0, RISE)));
      else c = camLerp({ pos: [0.4, 1.2, 7.2], look: [0, 16, -40], fov: 60, focus: 40, cInf: 1 }, { pos: [0.3, 1.1, 8.4], look: [0, 19, -40], fov: 64, focus: 40, cInf: 1 }, ease(ramp(T, RISE, T1)));
      c = shake(c, T, KICK, 0.22, 1.0); c.flash = fl * 0.55;
      return c;
    },
  };
};

// ================================================================ 5. your mom is stuck under the house; a titan comes; cut to your face
export const momSet = (T0: number, LINE: number, EAT: number, T1: number): Set2 => {
  const root = new THREE.Group(); storm(root); streetTown(root); bigWall(root, -40, 18, 260, true);
  const wreck = new THREE.Group(), wood = toon("#6a4428"), roofM = toon("#a8402e");
  const slab = box(3.6, 0.25, 2.4, roofM, 0, 0, 0); slab.position.set(0.3, 1.0, -2.8); slab.rotation.set(-0.9, 0.2, 0.25); wreck.add(slab);
  for (let i = 0; i < 3; i++) { const b = box(2.6, 0.12, 0.12, wood, 0, 0, 0); b.position.set(0.4, 0.4 + i * 0.3, -2.0 - i * 0.2); b.rotation.set(0, 0.2, 0.5 - i * 0.4); wreck.add(b); }
  const beam = box(2.4, 0.3, 0.3, wood, 0, 0, 0); beam.position.set(0.3, 0.32, -0.25); beam.rotation.z = 0.12; wreck.add(beam);
  root.add(wreck);
  const mom = charCard(); mom.mesh.position.set(0.3, -0.15, -0.6); root.add(mom.mesh);
  const you = charCard(0.9); you.mesh.position.set(-0.75, 0, 0.3); root.add(you.mesh);
  const big = bigCard(11); big.mesh.position.set(1.5, 0, -7); root.add(big.mesh);
  const fire = fx(root, 14); fire.mesh.position.set(0, 1, -10);
  lights(root, "#ff9a6a", 1.6, "#5a4a7a", "#2a1a1a", 1.0, [-4, 6, 5]);
  return {
    root, light: "golden", bg: "#14102a", fog: new THREE.Fog("#3a2038", 30, 140),
    update: (t, T) => {
      const come = ease(ramp(T, EAT - 1.6, EAT + 0.2)), grab = T > EAT + 0.55;
      drawChar(mom, T, MOM, { mode: "sit", expr: T > LINE ? "pained" : "nervous", look: -0.5, headTilt: 10 }, undefined, "m");
      mom.mesh.visible = !grab;
      drawChar(you, T, { ...HERO, build: "kid" }, { mode: "stand", expr: T > EAT ? "shock" : "pained", look: 0.5, tilt: T < EAT ? 8 : 0, prop: ["hold", () => undefined, 0.6] }, undefined, "y");
      big.mesh.position.z = lerp(-14, -4.5, come); big.mesh.position.x = lerp(4, 1.2, come);
      drawChar(big, T, TITAN(3), { mode: come < 1 ? "stroll" : "stand", phase: T * 0.6, expr: "grin", look: -0.4, headTilt: 14, tilt: come * 10 }, undefined, "b");
      fire.draw(`${fq(T)}`, (g) => puffs(g, T, 0.7, 12, 300, 500, 300, 260, "255,140,90"));
      let c: CamT;
      if (!grab) c = camLerp({ pos: [-0.1, 0.95, 2.9], look: [-0.05, 0.7, -0.4], fov: 46, focus: 3.3, cInf: 5 }, { pos: [0.4, 1.4, 4.4], look: [0.6, 2.6, -3], fov: 52, focus: 4.4, cInf: 3 }, ease(ramp(T, LINE + 0.6, EAT + 0.5)));
      else c = camLerp({ pos: [-0.75, 1.0, 2.3], look: [-0.75, 1.0, 0.3], fov: 40, focus: 2.0, cInf: 8 }, { pos: [-0.75, 1.0, 1.9], look: [-0.75, 1.0, 0.3], fov: 40, focus: 1.6, cInf: 9 }, ease(ramp(T, EAT + 0.55, T1)));
      if (grab) c = shake(c, T, EAT + 0.55, 0.03, 0.5);
      c.red = grab ? 0.55 + 0.35 * Math.exp(-(T - EAT - 0.55) * 2) : T > LINE ? 0.25 : 0;
      c.flash = spike(T, EAT + 0.55, 0.2) * 0.8;
      return c;
    },
  };
};

// ================================================================ 6. the Survey Corps: you, her and him on the wall, then flying through town on the cables
export const corpsSet = (T0: number, FLY: number, T1: number): Set2 => {
  const root = new THREE.Group(); day(root); ground(root, "#ffffff", 300, 60, cobbles()); town(root, 60, -30, 3, 6); bigWall(root, -40, 18, 400);
  const crew = [charCard(), charCard(), charCard()], CREW: Outfit[] = [SOLDIER, MIKASA, ARMIN];
  root.add(...crew.map((c) => c.mesh));
  const cables = [0, 1, 2, 3, 4, 5].map(() => { const m = cable(); root.add(m); return m; });
  const lines = fx(root, 6);
  lights(root, "#fff1d6", 2.3, "#dcecff", "#c0a070", 1.1, [4, 7, 5]);
  return {
    root, light: "day", bg: "#2a7ae8",
    update: (t, T) => {
      const fly = T > FLY, ft = T - FLY;
      crew.forEach((c, i) => {
        const x = [0, -0.95, 0.95][i];
        if (!fly) { c.mesh.position.set(x, 18.6, -38.6); drawChar(c, T, CREW[i], { mode: "stand", expr: i === 0 ? "stern" : i === 1 ? "neutral" : "nervous", look: [0, 0.4, -0.4][i] }, undefined, `c${i}`); }
        else {
          const z = -10 + ft * 9 - i * 1.4, y = 4.5 + Math.sin(ft * 2.2 + i) * 1.2 - i * 0.3;
          c.mesh.position.set(x * 2.2 + Math.sin(ft * 1.5 + i) * 0.6, y, z); c.mesh.rotation.z = Math.sin(ft * 2 + i) * 0.25;
          drawChar(c, T, CREW[i], { mode: "fall", expr: i === 1 ? "stern" : "grin", look: 0 }, undefined, `f${i}`);
          const hand = c.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0));
          for (const s of [0, 1]) { const m = cables[i * 2 + s]; m.visible = true; aim(m, hand, new THREE.Vector3((s ? 1 : -1) * (6 + hash(i, s) * 4), 4 + hash(i, s + 2) * 2, z - 6 - hash(i, s + 4) * 6)); }
        }
      });
      if (!fly) cables.forEach((m) => (m.visible = false));
      lines.mesh.position.set(0, 4.8, (fly ? -10 + ft * 9 : 0) + 2.6); lines.mesh.visible = fly;
      lines.draw(`${fq(T)}`, (g) => speedLines(g, T, fly ? 0.9 : 0));
      if (!fly) return camLerp({ pos: [0.0, 18.2, -35.2], look: [0, 19.6, -38.6], fov: 48, focus: 3.4, cInf: 4 }, { pos: [0.0, 18.0, -35.8], look: [0, 19.7, -38.6], fov: 48, focus: 2.8, cInf: 4 }, ease(ramp(T, T0, FLY)));
      const z = -10 + ft * 9;
      return { pos: [0.5, 5.4, z + 4.2], look: [0, 4.6, z - 2], fov: 56, focus: 4.6, cInf: 2 };
    },
  };
};

// ================================================================ 7. lightning hits you and you turn into a titan
export const shiftSet = (T0: number, HIT: number, T1: number): Set2 => {
  const root = new THREE.Group(); storm(root); streetTown(root); bigWall(root, -40, 18, 260, true);
  const you = charCard(); you.mesh.position.set(0, 0, 0); root.add(you.mesh);
  const tit = bigCard(9, 1.1); tit.mesh.position.set(0, 0, -1.5); root.add(tit.mesh);
  const b = new Card(30, { dw: 600, dh: 900, ax: 300, ay: 900, soft: true, res: 0.6, additive: true }); b.mesh.position.set(0, 0, 0.2); root.add(b.mesh);
  const steam = fx(root, 16); steam.mesh.position.set(0, 4, -0.5);
  const roar = fx(root, 6); roar.mesh.position.set(0, 9, 0);
  const { d } = lights(root, "#b8c0ff", 1.2, "#5a5a9a", "#2a2030", 0.9, [4, 7, 5]);
  return {
    root, light: "golden", bg: "#14102a", fog: new THREE.Fog("#2a2048", 40, 160),
    update: (t, T) => {
      const on = T > HIT, k = ease(ramp(T, HIT + 0.15, HIT + 1.4));
      you.mesh.visible = !on || T < HIT + 0.15;
      drawChar(you, T, SOLDIER, { mode: "stand", expr: "stern", headTilt: -4, prop: ["hold", () => undefined, 0.9] }, { color: GREEN, k: ramp(T, T0, HIT) * 0.6 }, "y");
      tit.mesh.visible = on; tit.mesh.scale.setScalar(lerp(0.3, 1, k));
      drawChar(tit, T, YOU_TITAN, { mode: "stand", expr: T < HIT + 1.2 ? "pained" : "shock", headTilt: -8, look: 0 }, { color: GREEN, k: on ? 1 - 0.4 * k : 0 }, "t");
      b.draw(`${fq(T)}`, (g) => bolt(g, 7, 300, 300, 900, spike(T, HIT, 0.5) * 1.3, "#c8ffd8"));
      steam.draw(`${fq(T)}`, (g) => puffs(g, T, on ? 1 - 0.5 * k : 0, 18, 300, 480, 280, 340));
      roar.draw(`${fq(T)}`, (g) => drawWord(g, "RAAAH!", 300, 300, (T - HIT - 1.1) / 1.2, 120, "#ffcf4d"));
      d.intensity = 1.2 + spike(T, HIT, 0.4) * 6;
      let c: CamT = on ? camLerp({ pos: [0.3, 2.4, 9], look: [0, 4.5, -1], fov: 54, focus: 9, cInf: 2 }, { pos: [0.2, 1.4, 11.5], look: [0, 7, -1], fov: 58, focus: 11.5, cInf: 2 }, k)
        : camLerp({ pos: [0.2, 1.3, 3.0], look: [0, 1.25, 0], fov: 44, focus: 3.0, cInf: 5 }, { pos: [0.15, 1.35, 2.4], look: [0, 1.3, 0], fov: 44, focus: 2.4, cInf: 6 }, ease(ramp(T, T0, HIT)));
      c = shake(c, T, HIT, 0.25, 1.2); c.flash = spike(T, HIT, 0.35);
      return c;
    },
  };
};

// ================================================================ 8. crazier titans: a woman titan running through a forest, then a furry beast one
export const anomalySet = (T0: number, BEAST: number, T1: number): Set2 => {
  const root = new THREE.Group(); day(root); ground(root, "#ffffff", 300, -40, grassTex());
  const trunk = toon("#6a4a30"), leaf = toon("#2f7a3a");
  for (let i = 0; i < 24; i++) { const x = (hash(i, 1) - 0.5) * 50, z = -4 - hash(i, 2) * 50; if (Math.abs(x) < 5 && z > -30) continue; const tr = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 40, 10), trunk); tr.position.set(x, 20, z); root.add(tr); const c = new THREE.Mesh(new THREE.SphereGeometry(8, 12, 8), leaf); c.position.set(x, 38, z); root.add(c); }
  const fem = bigCard(10, 1.1); fem.mesh.position.set(0, 0, -14); root.add(fem.mesh);
  const beast = bigCard(14, 1.1); beast.mesh.position.set(0, 0, -16); root.add(beast.mesh);
  const dust = fx(root, 14); dust.mesh.position.set(0, 1.5, -12);
  lights(root, "#fff1d6", 2.2, "#dcecff", "#4a7a3a", 1.1, [4, 7, 5]);
  return {
    root, light: "day", bg: "#2a7ae8",
    update: (t, T) => {
      const b = T > BEAST;
      fem.mesh.visible = !b; beast.mesh.visible = b;
      fem.mesh.position.z = lerp(-26, -10, ease(ramp(T, T0, BEAST)));
      drawChar(fem, T, FEMALE_T, { mode: "march", phase: T * 1.6, expr: "stern", look: 0 }, undefined, "f");
      drawChar(beast, T, BEAST_T, { mode: "stand", expr: "smile_closed", look: 0, headTilt: -4, prop: ["hold", () => undefined, 0.95] }, undefined, "b");
      dust.mesh.position.z = b ? -14 : fem.mesh.position.z + 1.5;
      dust.draw(`${fq(T)}`, (g) => puffs(g, T, b ? 0.4 : 0.7, 12, 300, 520, 280, 160, "220,200,170"));
      if (!b) return shake(camLerp({ pos: [0.3, 1.6, 6], look: [0, 6, -14], fov: 56, focus: 16, cInf: 1 }, { pos: [0.3, 1.4, 5], look: [0, 7, -10], fov: 60, focus: 15, cInf: 1 }, ease(ramp(T, T0, BEAST))), T, T0 + ((T * 1.6) % 1) / 1.6, 0.04, 0.2);
      return camLerp({ pos: [1.5, 2.0, 12], look: [0, 10, -16], fov: 56, focus: 28, cInf: 1 }, { pos: [1.2, 1.6, 9], look: [0, 11, -16], fov: 56, focus: 25, cInf: 1 }, ease(ramp(T, BEAST, T1)));
    },
  };
};

// ================================================================ 9. the basement: the key, the door, what's inside
export const basementSet = (T0: number, OPEN: number, T1: number): Set2 => {
  const root = new THREE.Group();
  const room = new THREE.Mesh(new THREE.BoxGeometry(6, 4, 10), toon("#5a4a3a", undefined, { side: THREE.BackSide })); room.position.set(0, 2, -3); root.add(room);
  root.add(box(1.4, 2.4, 0.2, toon("#3a2a1e"), 0, 0, -6.9));
  const door = new THREE.Group(); const dp = box(1.3, 2.3, 0.12, toon("#7a5232"), 0.65, 0, 0); door.add(dp); door.position.set(-0.65, 0, -6.75); root.add(door);
  const glow = glowDisc(5, "#ffd890"); glow.position.set(0, 1.2, -7.0); root.add(glow);
  const shelf = new THREE.Group(); for (let r = 0; r < 4; r++) { shelf.add(box(2.2, 0.08, 0.5, toon("#6a4428"), 0, 0.4 + r * 0.55, 0)); for (let i = 0; i < 9; i++) shelf.add(box(0.18, 0.4, 0.3, toon(["#8a2a2a", "#2a4a6a", "#6a5a2a", "#3a5a3a"][(i + r) % 4]), -0.9 + i * 0.22, 0.62 + r * 0.55, 0)); }
  shelf.position.set(0, 0, -8.2); root.add(shelf);
  const you = charCard(); you.mesh.position.set(-0.6, 0, -5.0); root.add(you.mesh);
  const key = fx(root, 1.0); key.mesh.position.set(0.0, 1.0, -6.0);
  const lamp = new THREE.PointLight("#ffc070", 6, 9, 1.5); lamp.position.set(0.8, 2.2, -4); root.add(lamp);
  lights(root, "#ffd8a0", 0.6, "#5a4a3a", "#1a1410", 0.6, [2, 5, 4]);
  return {
    root, light: "golden", bg: "#0a0806", fog: null,
    update: (t, T) => {
      const o = ease(ramp(T, OPEN, OPEN + 1.0));
      door.rotation.y = -o * 1.7; glow.visible = o > 0.05; (glow.material as THREE.MeshBasicMaterial).opacity = o;
      key.mesh.visible = T < OPEN + 0.4; key.draw(`${fq(T)}`, (g) => keyArt(g, -1.4 * ease(ramp(T, OPEN - 0.6, OPEN)), 1));
      drawChar(you, T, SOLDIER, { mode: "stand", expr: T > OPEN + 0.6 ? "shock" : "stern", look: 0 }, undefined, "y");
      return camLerp({ pos: [0.4, 1.35, -1.6], look: [-0.3, 1.15, -6.6], fov: 48, focus: 4.4, cInf: 3 }, { pos: [0.2, 1.3, -2.6], look: [-0.2, 1.2, -7.5], fov: 48, focus: 3.6, cInf: 3 }, ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ 10. there's a whole world out there, and you're just on an island
export const worldSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#2a7ae8", "#cfeaff", 300));
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), toon("#1a6ad8")); sea.rotation.x = -Math.PI / 2; sea.position.y = -0.05; root.add(sea);
  const isl = new THREE.Mesh(new THREE.CylinderGeometry(6, 7, 0.6, 28), toon("#5aa84a")); root.add(isl);
  for (const r of [1.5, 3, 4.5]) { const w = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09, 6, 48), toon("#e8dcc0")); w.rotation.x = Math.PI / 2; w.position.y = 0.4; w.scale.z = 2.5; root.add(w); }
  const land = toon("#c8b070"), land2 = toon("#6aa85a");
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(30 + hash(i, 1) * 40, 40 + hash(i, 1) * 40, 0.8, 18), i % 2 ? land : land2); m.scale.z = 0.6 + hash(i, 2) * 0.6; m.position.set(-180 + i * 60, 0, -90 - hash(i, 3) * 80); root.add(m); }
  const ring = fx(root, 20); ring.mesh.rotation.x = -Math.PI / 2; ring.mesh.position.y = 0.6;
  lights(root, "#fff1d6", 2.3, "#dcecff", "#1a5aa8", 1.1, [4, 7, 5]);
  return {
    root, light: "day", bg: "#2a7ae8", fog: new THREE.Fog("#a6dcff", 200, 600),
    update: (t, T) => {
      const k = ease(ramp(T, T0 + 0.3, T1 - 0.3));
      ring.draw(`${fq(T)}`, (g) => { g.strokeStyle = "#ffcf4d"; g.lineWidth = 10; g.setLineDash([30, 20]); g.beginPath(); g.arc(300, 300, 240 + 10 * Math.sin(T * 6), 0, Math.PI * 2); g.stroke(); });
      return { pos: [lerp(0, 0, k), lerp(12, 260, k), lerp(14, 160, k)], look: [0, 0, lerp(0, -40, k)], fov: 50, focus: lerp(18, 300, k), cInf: 0 };
    },
  };
};

// ================================================================ 11. the whole world hates you: warships and soldiers across the sea
export const hateSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#3a2a4a", "#e88a6a", 300));
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), toon("#2a4a8a")); sea.rotation.x = -Math.PI / 2; sea.position.y = -0.6; root.add(sea);
  for (let i = 0; i < 7; i++) {
    const s = new THREE.Group(), hull = toon("#4a4a58"), x = -30 + i * 10 + hash(i, 1) * 4, z = -30 - hash(i, 2) * 40;
    s.add(box(9, 1.6, 2.4, hull, 0, 0, 0), box(4, 1.6, 1.8, toon("#5a5a68"), -0.5, 1.6, 0), box(0.6, 2.4, 0.6, toon("#2a2a30"), 0.5, 3.2, 0), box(0.6, 2.0, 0.6, toon("#2a2a30"), -1.5, 3.2, 0), box(3, 0.3, 0.3, toon("#2a2a30"), 4, 1.9, 0));
    s.position.set(x, 0, z); s.rotation.y = 0.2 * (hash(i, 3) - 0.5); root.add(s);
  }
  const army = Array.from({ length: 9 }, (_, i) => { const c = charCard(); c.mesh.position.set(-3.6 + i * 0.9, 0, -1 - (i % 2) * 0.8); root.add(c.mesh); return c; });
  const dock = box(30, 0.5, 6, toon("#7a6a5a"), 0, -0.5, -1); root.add(dock);
  lights(root, "#ffb08a", 2.0, "#8a6aaa", "#2a2030", 1.0, [-4, 6, 5]);
  const GRAY: Outfit = { jacket: "#6a6a58", pants: "#5a5a48", boots: "#2a1a12", hat: "hair", hair: "#3a2a1e", belt: "#3a3020" };
  return {
    root, light: "golden", bg: "#3a2a4a",
    update: (t, T) => {
      army.forEach((c, i) => drawChar(c, T, { ...GRAY, skin: ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067"][i % 4], hair: ["#3a2a1e", "#1a1a1a", "#8a6a3a"][i % 3] }, { mode: "stand", expr: i % 3 ? "stern" : "shock", look: 0, wave: i % 2 ? 0.6 + 0.4 * Math.sin(T * 7 + i) : undefined }, undefined, `a${i}`));
      const c: CamT = camLerp({ pos: [0.4, 1.4, 6], look: [0, 1.6, -4], fov: 50, focus: 6.5, cInf: 3 }, { pos: [0.3, 1.5, 4.6], look: [0, 1.6, -4], fov: 50, focus: 5.2, cInf: 3 }, ease(ramp(T, T0, T1)));
      c.red = 0.35; return c;
    },
  };
};

// ================================================================ 12. your brother with the beard and glasses
export const zekeSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#1a2a2a", "#6a8a7a")); ground(root, "#ffffff", 300, -40, grassTex());
  const z = charCard(1.1); z.mesh.position.set(0, 0, 0); root.add(z.mesh);
  const beast = bigCard(16); beast.mesh.position.set(3, 0, -22); root.add(beast.mesh);
  const fog = fx(root, 30); fog.mesh.position.set(3, 4, -18);
  lights(root, "#d8f0e0", 1.6, "#4a6a6a", "#1a2a1a", 0.9, [-4, 5, 4]);
  return {
    root, light: "golden", bg: "#1a2a2a", fog: new THREE.Fog("#3a5048", 18, 90),
    update: (t, T) => {
      drawChar(z, T, ZEKE, { mode: "stand", expr: "smile", look: 0.15, headTilt: 4 }, undefined, "z");
      drawChar(beast, T, BEAST_T, { mode: "stand", expr: "smile_closed", look: 0 }, undefined, "b");
      fog.draw(`${fq(T)}`, (g) => puffs(g, T, 0.5, 12, 300, 460, 300, 120, "200,220,210"));
      return camLerp({ pos: [0.3, 1.6, 3.4], look: [0.1, 1.55, 0], fov: 44, focus: 3.4, cInf: 5 }, { pos: [0.15, 1.6, 2.4], look: [0.05, 1.6, 0], fov: 44, focus: 2.4, cInf: 6 }, ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ 13. the founding power: a glowing tree of light in a starry sand world
export const founderSet = (T0: number, POWER: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#0a0a2a", "#3a4a8a"));
  for (let i = 0; i < 140; i++) { const s = glowDisc(0.4 + hash(i, 3) * 0.6, "#ffffff"); s.position.set((hash(i, 1) - 0.5) * 220, 6 + hash(i, 2) * 70, -100); root.add(s); }
  ground(root, "#e8e0f0", 400, -40);
  const treeG = new THREE.Group(), lm = new THREE.MeshBasicMaterial({ color: new THREE.Color("#bfe0ff").multiplyScalar(2.2), fog: false });
  const limb = (a: THREE.Vector3, b: THREE.Vector3, r: number, depth: number) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, 1, 6), lm); aim(m as THREE.Mesh, a, b); treeG.add(m);
    if (depth <= 0) return;
    for (let i = 0; i < 3; i++) { const d = b.clone().sub(a).normalize(), side = new THREE.Vector3(Math.cos(i * 2.1 + depth), 0, Math.sin(i * 2.1 + depth)).multiplyScalar(0.8); limb(b, b.clone().addScaledVector(d.add(side).normalize(), b.distanceTo(a) * 0.62), r * 0.55, depth - 1); }
  };
  limb(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 30, 0), 1.6, 3);
  treeG.position.set(0, 0, -60); root.add(noink(treeG));
  const halo = glowDisc(90, "#9fd0ff"); halo.position.set(0, 36, -64); root.add(halo);
  const you = charCard(); you.mesh.position.set(0, 0, 0); root.add(you.mesh);
  lights(root, "#cfe0ff", 1.4, "#6a7ab0", "#2a2a4a", 1.0, [0, 6, -6]);
  return {
    root, light: "golden", bg: "#0a0a2a", fog: new THREE.Fog("#2a3060", 60, 260),
    update: (t, T) => {
      const p = ramp(T, POWER, POWER + 0.8);
      drawChar(you, T, SOLDIER, { mode: T < POWER ? "stroll" : "stand", phase: T * 1.2, expr: T > POWER ? "stern" : "neutral", look: 0 }, { color: GOLD, k: p }, "y");
      you.mesh.position.z = -ease(ramp(T, T0, POWER)) * 1.2;
      let c: CamT = camLerp({ pos: [0.4, 1.0, 5.4], look: [0, 5, -40], fov: 54, focus: 5.2, cInf: 3 }, { pos: [0.5, 1.2, 2.6], look: [0, 1.3, -1.2], fov: 46, focus: 3.6, cInf: 4 }, ease(ramp(T, POWER - 0.2, T1)));
      c = shake(c, T, POWER, 0.06, 0.6); c.flash = spike(T, POWER, 0.3) * 0.7;
      return c;
    },
  };
};

// ================================================================ 14. the Rumbling: rows and rows of giant titans walking across the world
export const rumbleSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#3a1a2a", "#ff9a4a", 300)); ground(root, "#c8a070", 600, -100);
  const rows: { c: Card; x: number; z: number; ph: number }[] = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) {
    const c = new Card(26, { dw: 600, dh: 600, ax: 300, ay: 600, res: 0.5 }); const x = -110 + i * 27 + (r % 2) * 13, z = -50 - r * 40;
    c.draw("c", (g) => colossal(g, 0, 0, 0.6)); root.add(c.mesh); rows.push({ c, x, z, ph: hash(r, i) });
  }
  const dust = Array.from({ length: 4 }, (_, i) => { const d = fx(root, 150); d.mesh.position.set(0, 4, -45 - i * 40); return d; });
  const town_ = new THREE.Group(); for (let i = 0; i < 10; i++) house(town_, -14 + i * 3, 0, 2.4, 2.4, 2.4, i); town_.position.z = 0; root.add(town_);
  lights(root, "#ffb08a", 2.0, "#aa6a8a", "#3a2030", 1.0, [-4, 6, 5]);
  return {
    root, light: "golden", bg: "#3a1a2a", fog: new THREE.Fog("#c87a5a", 60, 320),
    update: (t, T) => {
      rows.forEach((r) => { r.c.mesh.position.set(r.x, 6 + Math.abs(Math.sin((T * 0.7 + r.ph) * Math.PI)) * 1.6, r.z + (T - T0) * 6); });
      dust.forEach((d, i) => { d.mesh.position.z = -45 - i * 40 + (T - T0) * 6; d.draw(`${fq(T)}`, (g) => puffs(g, T + i, 0.9, 14, 300, 520, 300, 120, "230,190,150")); });
      const c: CamT = camLerp({ pos: [0, 3, 12], look: [0, 18, -80], fov: 58, focus: 60, cInf: 1 }, { pos: [0, 2, 10], look: [0, 22, -80], fov: 62, focus: 60, cInf: 1 }, ease(ramp(T, T0, T1)));
      return shake(c, T, T0 + Math.floor((T - T0) / 0.7) * 0.7, 0.08, 0.3);
    },
  };
};

// ================================================================ 15. your own friends fly at you; she says goodbye
export const stopSet = (T0: number, LINE: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#5a1a2a", "#ff8a4a", 300)); puffyClouds(root, 6, 30, -120); ground(root, "#c8a070", 600, -100);
  const tit = bigCard(26, 0.9); tit.mesh.position.set(0, 0, -30); root.add(tit.mesh);
  const crew = [MIKASA, ARMIN, SOLDIERS(0), SOLDIERS(2)].map(() => { const c = charCard(); root.add(c.mesh); return c; });
  const cables = crew.map(() => { const m = cable(); root.add(m); return m; });
  const mk = charCard(); root.add(mk.mesh);
  lights(root, "#ffb08a", 2.0, "#aa6a8a", "#3a2030", 1.0, [-4, 6, 5]);
  return {
    root, light: "golden", bg: "#5a1a2a",
    update: (t, T) => {
      const close = T > LINE;
      drawChar(tit, T, YOU_TITAN, { mode: "stand", expr: "stern", look: 0 }, undefined, "t");
      tit.mesh.visible = !close;
      crew.forEach((c, i) => {
        const k = ramp(T, T0 + i * 0.25, LINE), z = lerp(6 - i, -24, k), y = lerp(2 + i * 0.6, 14 + i * 2, k), x = [-1.2, 1.4, -3, 3][i] * (1 - k * 0.6);
        c.mesh.position.set(x, y, z); c.mesh.rotation.z = (i % 2 ? -1 : 1) * 0.2;
        drawChar(c, T, [MIKASA, ARMIN, SOLDIERS(0), SOLDIERS(2)][i], { mode: "fall", expr: i === 0 ? "pained" : "stern" }, undefined, `c${i}`);
        aim(cables[i], c.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), new THREE.Vector3(x * 0.4, 18 + i, -29)); cables[i].visible = !close;
      });
      mk.mesh.visible = close; mk.mesh.position.set(0, 0, 0);
      drawChar(mk, T, MIKASA_NC, { mode: "stand", expr: "smile_closed", headTilt: 8, look: 0 }, undefined, "m");
      if (!close) return camLerp({ pos: [0.5, 1.4, 10], look: [0, 10, -24], fov: 58, focus: 10, cInf: 1 }, { pos: [0.3, 2.4, 8], look: [0, 14, -26], fov: 58, focus: 12, cInf: 1 }, ease(ramp(T, T0, LINE)));
      return camLerp({ pos: [0.25, 1.45, 2.2], look: [0, 1.45, 0], fov: 40, focus: 2.2, cInf: 7 }, { pos: [0.15, 1.5, 1.7], look: [0, 1.5, 0], fov: 40, focus: 1.7, cInf: 8 }, ease(ramp(T, LINE, T1)));
    },
  };
};

// ================================================================ 16. the ending: a tree on a hill at sunset, the walls far away
export const endSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#3a2a6a", "#ffa86a", 300)); puffyClouds(root, 6, 26, -120);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(20, 28, 14), toon("#6ab05a")); hill.scale.y = 0.2; hill.position.set(0, -3.2, 0); root.add(hill);
  ground(root, "#ffffff", 600, -100, grassTex());
  bigWall(root, -120, 18, 600);
  tree(root, -0.8, -0.6, 1.4, "#3a8a3a");
  const mk = charCard(); mk.mesh.position.set(0.2, 0.75, 0.4); root.add(mk.mesh);
  lights(root, "#ffc08a", 2.2, "#aa8acc", "#4a3a3a", 1.0, [-6, 3, 4]);
  return {
    root, light: "golden", bg: "#3a2a6a",
    update: (t, T) => {
      drawChar(mk, T, MIKASA_NC, { mode: "sit", expr: "smile_closed", headTilt: -6, look: -0.3 }, undefined, "m");
      return camLerp({ pos: [0.5, 1.6, 3.6], look: [0, 1.4, 0], fov: 46, focus: 3.4, cInf: 5 }, { pos: [1.2, 2.0, 6.0], look: [0, 2.4, -30], fov: 50, focus: 5.8, cInf: 2 }, ease(ramp(T, T0 + 0.5, T1)));
    },
  };
};

// ================================================================ cast lineup (preview only)
export const castSet = (): Set2 => {
  const root = new THREE.Group(); day(root); streetTown(root); bigWall(root, -40, 18, 260, true);
  const P: [Outfit, FrontOpts][] = [[HERO, { expr: "stern" }], [SOLDIER, { expr: "grin" }], [MIKASA, { expr: "neutral" }], [ARMIN, { expr: "smile" }], [MOM, { expr: "smile_closed" }], [DAD, { expr: "stern" }], [ZEKE, { expr: "smile" }]];
  const cs = P.map((_, i) => { const c = charCard(); c.mesh.position.set([-1, 0, 1, -0.5, 0.5, -0.5, 0.5][i], 0, [0.6, 0.6, 0.6, -9.4, -9.4, -19.4, -19.4][i]); root.add(c.mesh); return c; });
  const ts: [Outfit, number][] = [[TITAN(0), 5], [TITAN(1), 6], [YOU_TITAN, 7], [FEMALE_T, 6.5], [BEAST_T, 8]];
  const tc = ts.map(([, w], i) => { const c = bigCard(w); c.mesh.position.set(-11 + i * 5.5, 0, -10); root.add(c.mesh); return c; });
  const col = new Card(16, { dw: 600, dh: 600, ax: 300, ay: 600, res: 1 }); col.mesh.position.set(11, 9, -30); root.add(col.mesh);
  lights(root, "#fff1d6", 2.3, "#dcecff", "#c0a070", 1.1, [4, 7, 5]);
  return {
    root, light: "day", bg: "#2a7ae8",
    update: (t, T) => {
      cs.forEach((c, i) => drawChar(c, T, P[i][0], { mode: "stand", look: 0, ...P[i][1] }, undefined, `p${i}`));
      tc.forEach((c, i) => drawChar(c, T, ts[i][0], { mode: "stand", expr: i < 2 ? "grin" : "stern", look: 0 }, undefined, `t${i}`));
      col.draw("c", (g) => colossal(g, T, 0.3, 1));
      return T < 1 ? { pos: [0, 4.5, 15], look: [0, 4.5, -10], fov: 58, focus: 14, cInf: 0.5 } : ((z: number) => ({ pos: [0, 1.0, z + 5.6], look: [0, 0.95, z], fov: 34, focus: 5.6, cInf: 3 }))(T < 2 ? 0.6 : T < 3 ? -9.4 : -19.4);
    },
  };
};
export { RED };
