// Sets for "What If You Could Stop Time?" (Crazy Theory #2). Times are video seconds matched to captions.json.
// Shared engine pieces (cards, toon world, mascot, post chain) come from ../no-pain.
import * as THREE from "three";
import { Card, Cam, SetPiece, backdrop, blob, box, camLerp, ease, glowDisc, hash, lerp, paint, ramp, toon } from "../no-pain/kit";
import { POWER, drawYouAura, drawYouSide, you } from "../no-pain/mascot";
import { FrontOpts, Outfit, Pen, SKINS, bodyFront, fxRing } from "../no-pain/toon";
import { drawWord } from "../no-pain/props";
import { drawBill, drawBird, drawBolt, drawClockFace, drawFreezeWave, drawMoneyPile, drawMustache, drawSnap, drawSoundRing, drawWave, holdMarker, holdSelfie } from "./props";

export const GOLD = POWER.time;
const YOU_W = 1.05;
const fq = (T: number) => Math.round(T * 30);
/** extra per-frame look values the composition reads: white flash, freeze grade (0..1) */
export type Cam2 = Cam & { flash?: number; freeze?: number };
export type Set2 = Omit<SetPiece, "update"> & { update: (t: number, T: number) => Cam2 };

const youCard = () => new Card(YOU_W, { res: 1.4 });
/** eyes of the standing pose (headTilt -3) in design units, for drawing them over a darkened card */
const EYES: [number, number][] = [[262, 324], [322, 324]];
const drawYouCard = (c: Card, T: number, k: number, opts: FrontOpts, extra?: (g: CanvasRenderingContext2D) => void, flicker?: number, dark = 0) =>
  c.draw(`${fq(T)}|${k.toFixed(3)}|${JSON.stringify(opts)}|${flicker}|${dark.toFixed(2)}`, (g) => {
    const kk = flicker !== undefined ? k * [1, 0.15, 0.9, 0, 0.7, 0.1][flicker % 6] : k;
    drawYouAura(g, you("time", kk), { mode: "stand", expr: "neutral", headTilt: -3, ...opts }, { color: GOLD, t: T, k: kk });
    extra?.(g);
    if (dark > 0) { // the light is gone: only the glowing eyes remain
      g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(4,4,10,${dark})`; g.fillRect(0, 0, 600, 1000); g.restore();
      for (const [x, y] of EYES) {
        const gr = g.createRadialGradient(x, y, 0, x, y, 26); gr.addColorStop(0, "rgba(255,240,190,1)"); gr.addColorStop(0.25, "rgba(255,201,77,0.9)"); gr.addColorStop(1, "rgba(255,201,77,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, 26, 0, Math.PI * 2); g.fill();
      }
    }
  });
const charCard = () => new Card(YOU_W, { res: 1.1 });
const lights = (root: THREE.Object3D, key: THREE.ColorRepresentation, keyI: number, sky: string, ground: string, hemiI: number, dir: [number, number, number]) => {
  const d = new THREE.DirectionalLight(key, keyI);
  d.position.set(...dir);
  root.add(d, new THREE.HemisphereLight(sky, ground, hemiI));
};
const fxCard = (w: number) => new Card(w, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true });

/** scale every colour and light under root by k (the light leaving the world), skipping some objects */
const dimmer = (root: THREE.Object3D, skip: THREE.Object3D[]) => {
  const mats = new Map<THREE.Material, THREE.Color>(), ls: [THREE.Light, number][] = [];
  root.traverse((o) => {
    if (skip.includes(o)) return;
    if ((o as THREE.Light).isLight) { ls.push([o as THREE.Light, (o as THREE.Light).intensity]); return; }
    const m = (o as THREE.Mesh).material as (THREE.Material & { color?: THREE.Color }) | undefined;
    if (m && m.color && !mats.has(m)) mats.set(m, m.color.clone());
  });
  return (k: number) => {
    mats.forEach((c, m) => (m as THREE.Material & { color: THREE.Color }).color.copy(c).multiplyScalar(k));
    ls.forEach(([l, i]) => (l.intensity = i * k));
  };
};

const PEOPLE: Outfit[] = [
  { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#3a2a22", skin: SKINS[1] },
  { jacket: "#e2453c", pants: "#2a2c36", boots: "#4a3426", hat: "cap", cap: "#ffcc4d", skin: SKINS[3] },
  { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#c9a04a", dress: "#d9a441", skin: SKINS[2] },
  { jacket: "#3f8f6a", pants: "#2a2c36", boots: "#f4f1ea", hat: "hair", hair: "#1d1b2b", skin: SKINS[0] },
];

// ================================================================ the dark stage: hook, hero, the second snap, the end
export const stageSet = (mode: "hook" | "hero" | "again" | "end"): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#05070f", "#1c1a33"));
  const floorTex = paint(512, 512, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, "#332f58"); gr.addColorStop(0.6, "#1b1933"); gr.addColorStop(1, "#0a0a1c");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,210,120,0.16)"; g.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 70, h / 2 + Math.sin(a) * 70); g.lineTo(w / 2 + Math.cos(a) * 250, h / 2 + Math.sin(a) * 250); g.stroke(); }
    for (let r = 70; r < 256; r += 60) { g.beginPath(); g.arc(w / 2, h / 2, r, 0, Math.PI * 2); g.stroke(); }
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), toon("#ffffff", floorTex));
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);
  lights(root, "#9a8cff", 1.0, "#4a4aa0", "#0a0a18", 1.1, [-3, 6, 4]);
  // a giant clock face behind (ticks in the hook, frozen after)
  const clock = new Card(3.2, { dw: 600, dh: 600, ax: 300, ay: 300, res: 0.9 });
  clock.mesh.position.set(0, 2.3, -4.2);
  if (mode === "again" || mode === "end") { clock.mesh.scale.setScalar(0.75); clock.mesh.position.set(0, 2.6, -5); }
  clock.tint(0.55, 0.52, 0.6);
  const aura = new THREE.PointLight(GOLD, 0, 7, 1.6); aura.position.set(0, 1.0, 0.6);
  const pool = glowDisc(3.0, GOLD, true); pool.position.y = 0.01;
  const halo = glowDisc(1.9, GOLD); halo.position.set(0, 1.35, -0.3); halo.renderOrder = 0;
  const you_ = youCard();
  const ring = fxCard(2.6); ring.mesh.position.set(0, 1.42, 0.05);
  const snap = new Card(YOU_W, { res: 1, soft: true }); snap.mesh.position.set(0, 0, 0.02);
  const motes = new THREE.Group();
  for (let i = 0; i < 40; i++) {
    const m = glowDisc(0.05 + hash(i, 5) * 0.05, "#ffe2a0");
    m.position.set((hash(i, 6) - 0.5) * 6, hash(i, 7) * 3.5, (hash(i, 8) - 0.5) * 4 - 0.5);
    motes.add(m);
  }
  root.add(clock.mesh, aura, pool, halo, blob(1.0, 0.35, 0.5), you_.mesh, ring.mesh, snap.mesh, motes);
  const IGNITE = mode === "hook" ? 1.05 : 26.8 - 0.07, SNAP1 = 42.0, SNAP2 = 43.75, NOTHING = 42.84 - 0.07, FOREVER = 47.82 - 0.07;
  return {
    root, light: "day", bg: "#05070f",
    update: (t, T) => {
      let k = 0, flick: number | undefined, expr: FrontOpts["expr"] = "neutral", wave: number | undefined, closed = 0;
      if (mode === "hook") { k = ramp(T, IGNITE, IGNITE + 0.4); closed = T < IGNITE ? 1 : 0; }
      if (mode === "hero") k = 0.8 + 0.2 * ramp(T, IGNITE, IGNITE + 0.2);
      if (mode === "again") {
        k = 0.25;
        const raise = (s: number) => ramp(T, s - 0.35, s - 0.1) * (1 - ramp(T, s + 0.4, s + 0.7));
        wave = Math.max(raise(SNAP1), raise(SNAP2)) > 0.01 ? Math.max(raise(SNAP1), raise(SNAP2)) : undefined;
        if (T > NOTHING) { expr = "nervous"; const f = Math.floor((T - NOTHING) * 30); if (f < 18) flick = f; }
      }
      if (mode === "end") { k = 0.25 * (1 - ramp(T, FOREVER, FOREVER + 1.2)); closed = ramp(T, FOREVER + 0.5, FOREVER + 1.5); }
      const flare = mode === "hook" || mode === "hero" ? Math.exp(-Math.max(0, T - IGNITE) * 5) * (T >= IGNITE ? 1 : 0) : 0;
      drawYouCard(you_, T, k, { blink: closed, headTilt: closed > 0.5 ? 6 : -3, expr, wave }, undefined, flick);
      snap.draw(`${fq(T)}`, (g) => { drawSnap(g, 470, 300, (T - SNAP1) / 0.35); drawSnap(g, 470, 300, (T - SNAP2) / 0.35); });
      // the hook's clock ticks once a second until the power word, then stops dead
      const sec = mode === "hook" && T < IGNITE ? Math.floor(T * 2) / 2 * 6 + 12 : 18;
      clock.draw(`${sec}`, (g) => drawClockFace(g, sec));
      ring.draw(`${fq(T)}`, (g) => { const r = (T - IGNITE) / 0.6; if (flare > 0 && r > 0 && r < 1) fxRing(new Pen(g), r); });
      ring.tint(1.8, 1.6, 1.0);
      aura.intensity = 6 * k + 10 * flare;
      const c = new THREE.Color(GOLD);
      (pool.material as THREE.MeshBasicMaterial).color.copy(c).multiplyScalar(0.9 * k + 1.5 * flare);
      (halo.material as THREE.MeshBasicMaterial).color.copy(c).multiplyScalar(0.16 * k + 0.5 * flare);
      // the motes drift in the hook, then hang still (time has stopped)
      motes.children.forEach((m, i) => { const tt = mode === "hook" ? Math.min(T, IGNITE) : IGNITE; m.position.y = (hash(i, 7) * 3.5 + tt * (0.05 + 0.08 * hash(i, 9))) % 3.5; });
      const kick = flare * 0.06;
      let cam: Cam2;
      if (mode === "hook") cam = camLerp({ pos: [0, 1.1, 4.3], look: [0, 1.15, 0], focus: 4.3, cInf: 10 }, { pos: [0, 1.3, 3.0], look: [0, 1.2, 0], focus: 3.0, cInf: 12 }, ease(T / 3.58));
      else if (mode === "hero") cam = camLerp({ pos: [0.5, 0.45, 3.3], look: [0, 1.35, 0], roll: -2, focus: 3.3, cInf: 10 }, { pos: [0.35, 0.5, 2.6], look: [0, 1.4, 0], roll: -5, focus: 2.6, cInf: 12 }, ease((T - 26.0) / 2.34));
      else if (mode === "again") cam = camLerp({ pos: [0, 1.25, 2.8], look: [0, 1.0, 0], focus: 2.8, cInf: 12 }, { pos: [0, 1.25, 2.3], look: [0, 1.0, 0], focus: 2.3, cInf: 14 }, ease((T - 41.5) / 3));
      else cam = camLerp({ pos: [0, 1.35, 3.0], look: [0, 1.2, 0], focus: 3.0, cInf: 12 }, { pos: [0, 1.15, 6.2], look: [0, 1.05, 0], focus: 6.2, cInf: 10 }, ease((T - 44.56) / 6));
      cam.pos[1] += kick * Math.sin(T * 80);
      cam.freeze = mode === "hook" ? 0 : 0.5;
      return cam;
    },
  };
};

// ================================================================ the catch sting
export const catchSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#1e0b18", "#7a2430"));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon("#3a1a26")); f.rotation.x = -Math.PI / 2; root.add(f);
  lights(root, "#ff7a5a", 1.4, "#8a3a5a", "#100408", 0.6, [3, 3, 3]);
  const you_ = youCard();
  const ring = fxCard(1.6); ring.mesh.position.set(0, 1.4, 0.1);
  root.add(you_.mesh, ring.mesh);
  const C = 28.34;
  return {
    root, light: "golden", bg: "#1e0b18",
    update: (t, T) => {
      const fr = Math.floor((T - C) * 30);
      drawYouCard(you_, T, fr < 18 ? 1 : 0.25, { expr: "shock", headTilt: 0 }, undefined, fr < 18 ? fr : undefined);
      ring.draw(`${fq(T)}`, (g) => { const k = (T - C) / 0.5; if (k > 0 && k < 1) fxRing(new Pen(g), k); });
      const sh = fr < 7 ? Math.sin(fr * 2.6) * 0.05 * (1 - fr / 7) : 0;
      const c: Cam2 = camLerp({ pos: [0, 1.42, 1.35], look: [0, 1.22, 0], focus: 1.35, cInf: 16 }, { pos: [0, 1.42, 1.05], look: [0, 1.22, 0], focus: 1.05, cInf: 16 }, ease((T - C) / 2));
      c.pos[0] += sh; c.roll = sh * 60; c.freeze = 0.5;
      return c;
    },
  };
};

// ================================================================ the street: snap, everything stops, air, light, sound
export const streetSet = (mode: "snap" | "everything" | "air" | "light" | "sound"): Set2 => {
  const root = new THREE.Group();
  const sky = backdrop("#7ab8ee", "#e2f0ff");
  root.add(sky);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(7, 80), toon("#4a4a56")); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -30);
  const lane = paint(64, 512, (g, w, h) => { g.fillStyle = "#4a4a56"; g.fillRect(0, 0, w, h); g.fillStyle = "#f4e6b0"; for (let y = 0; y < h; y += 128) g.fillRect(26, y, 12, 64); }, 1, 10);
  const lines = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 80), toon("#ffffff", lane)); lines.rotation.x = -Math.PI / 2; lines.position.set(0, 0.003, -30);
  const walk = toon("#b9b2aa");
  root.add(road, lines, box(3, 0.12, 80, walk, -5, 0, -30), box(3, 0.12, 80, walk, 5, 0, -30));
  const cols = ["#e9b872", "#d27d5c", "#9fb4c7", "#c8a2c8", "#e6d3a3", "#8fbf9a"];
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
    const h = 4 + hash(i + side * 7, 2) * 7, z = -2 - i * 4.2;
    root.add(box(3.4, h, 3.8, toon(cols[(i + (side > 0 ? 3 : 0)) % 6]), side * 8.2, 0, z));
    for (let r = 0; r < 3; r++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.9), toon("#cfe6ff"));
      win.position.set(side * 6.48, 1.6 + r * 1.6, z); win.rotation.y = -side * Math.PI / 2; root.add(win);
    }
  }
  for (let i = 0; i < 6; i++) for (const side of [-1, 1]) { root.add(box(0.08, 3.0, 0.08, toon("#3a3a46"), side * 3.7, 0, -1 - i * 7)); }
  // a car driving towards us in the far lane
  const car = new THREE.Group();
  car.add(box(1.7, 0.6, 3.6, toon("#e2453c"), 0, 0.25, 0), box(1.5, 0.55, 1.8, toon("#cfe6ff"), 0, 0.85, -0.2));
  for (const [x, z] of [[-0.85, 1.1], [0.85, 1.1], [-0.85, -1.1], [0.85, -1.1]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.25, 16), toon("#22242a")); w.rotation.z = Math.PI / 2; w.position.set(x, 0.33, z); car.add(w); }
  const hl = glowDisc(0.5, "#fff2c0"); hl.position.set(-0.55, 0.55, 1.82); const hl2 = hl.clone(); hl2.position.x = 0.55; car.add(hl, hl2);
  root.add(car);
  lights(root, "#fff1d6", 2.4, "#dcecff", "#8a8a96", 1.0, [3, 6, 3]);
  // pedestrians crossing, a kid mid-jump, birds overhead
  const peds = PEOPLE.map(() => charCard());
  const pedPath = [[-3.6, -3.2, 0.9], [3.8, -5.5, -0.8], [-2.8, -8, 0.7], [2.6, -2.2, -0.6]];
  const birds = [0, 1, 2].map(() => new Card(0.5, { dw: 200, dh: 120, ax: 100, ay: 60, res: 1.2 }));
  const ball = glowDisc(0.01, "#000"); // placeholder so indices line up
  peds.forEach((p) => root.add(p.mesh));
  birds.forEach((b) => root.add(b.mesh));
  root.add(ball);
  const you_ = youCard();
  const yb = blob(0.9, 0.3, 0.3);
  const snap = new Card(YOU_W, { res: 1, soft: true });
  const wave = new Card(4.5, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true });
  wave.mesh.position.set(0, 1.4, 0.3);
  const side = new Card(YOU_W, { res: 1.3 }); // side view for pushing through the air
  root.add(you_.mesh, yb, snap.mesh, wave.mesh, side.mesh);
  // frozen rain + air molecules
  const drops = new THREE.Group();
  if (mode === "everything" || mode === "light") for (let i = 0; i < 260; i++) {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.09), new THREE.MeshBasicMaterial({ color: "#d6ecff", transparent: true, opacity: 0.85 }));
    d.position.set((hash(i, 1) - 0.5) * 5, hash(i, 2) * 3.2, -hash(i, 3) * 5 + 1.2); drops.add(d);
  }
  const air = new THREE.Group();
  if (mode === "air") for (let i = 0; i < 220; i++) {
    const d = glowDisc(0.035 + hash(i, 4) * 0.03, "#ffffff");
    d.position.set(0.25 + hash(i, 1) * 1.8, hash(i, 2) * 2.2, (hash(i, 3) - 0.5) * 1.2); air.add(d);
  }
  const ripple = fxCard(1.2); ripple.mesh.position.set(0.55, 1.15, 0.05);
  const sound = fxCard(1.0); sound.mesh.position.set(0.3, 1.22, 0.06);
  root.add(drops, air, ripple.mesh, sound.mesh);
  const dim = dimmer(root, [you_.mesh, sound.mesh, sky]);
  const skyDim = dimmer(sky, []);
  const SNAP = 4.92 - 0.06, FROZEN = SNAP;
  return {
    root, light: "day", bg: "#7ab8ee",
    update: (t, T) => {
      const tf = mode === "snap" ? Math.min(T, SNAP) : FROZEN; // the world's own clock
      const frozen = mode !== "snap" || T >= SNAP;
      peds.forEach((p, i) => {
        const [x0, z, v] = pedPath[i];
        p.mesh.position.set(x0 + v * (tf - 3.58), 0, z);
        p.draw(`${fq(tf)}`, (g) => bodyFront(new Pen(g), PEOPLE[i], { mode: "stroll", phase: tf * 1.3 + i * 0.3, look: v > 0 ? 1 : -1, expr: "smile", seed: 20 + i }));
      });
      birds.forEach((b, i) => {
        b.mesh.position.set(-2.5 + i * 1.4 + tf * 0.9, 3.2 + i * 0.35 + Math.sin(tf * 2 + i) * 0.1, -4 - i);
        b.draw(`${fq(tf)}`, (g) => drawBird(g, Math.sin(tf * 12 + i * 2)));
      });
      car.position.set(1.7, 0, -26 + (tf - 3.58) * 7);
      // you
      const raise = mode === "snap" ? ramp(T, SNAP - 0.35, SNAP - 0.1) * (1 - ramp(T, SNAP + 0.5, SNAP + 0.8)) : 0;
      const showFront = mode !== "air";
      you_.mesh.visible = showFront; side.mesh.visible = !showFront; yb.position.set(0, 0.005, 0);
      let dark = 0, k = mode === "snap" ? 0.6 + 0.4 * ramp(T, SNAP, SNAP + 0.2) : 0.25;
      if (mode === "light") dark = ramp(T, 36.6, 38.3) * 0.94;
      if (mode === "sound") dark = 0.8;
      const expr: FrontOpts["expr"] = mode === "everything" ? (T > 31.4 ? "nervous" : "neutral") : mode === "sound" ? "shock" : mode === "light" ? "nervous" : "neutral";
      if (showFront) drawYouCard(you_, T, k, { expr, wave: raise > 0.01 ? raise : undefined, look: mode === "everything" ? Math.sin(T * 1.5) : 0, headTilt: mode === "sound" ? -8 : -3 }, undefined, undefined, dark);
      snap.draw(`${fq(T)}`, (g) => drawSnap(g, 470, 300, (T - SNAP) / 0.35));
      wave.draw(`${fq(T)}`, (g) => drawFreezeWave(g, mode === "snap" ? (T - SNAP) / 0.9 : -1));
      wave.tint(1.6, 1.4, 1.0);
      // pushing through frozen air: side view, leaning in, barely moving
      if (!showFront) {
        const x = 0.15 * ease((T - 32.52) / 3.7);
        side.mesh.position.set(-0.3 + x, 0, 0); side.mesh.rotation.z = -0.12;
        side.draw(`${fq(T)}`, (g) => drawYouSide(new Pen(g), you("time", 0.25), { mode: "push", pose: 1, hand: [470, 470], expr: "pained", phase: T * 0.3 }));
        ripple.mesh.position.set(0.32 + x, 1.12, 0.05);
        ripple.draw(`${fq(T)}`, (g) => { const r = ((T - 32.6) % 0.9) / 0.6; if (r > 0 && r < 1) fxRing(new Pen(g), r); });
        air.children.forEach((d, i) => { const dx = d.position.x - (0.3 + x); d.scale.setScalar(dx < 0.4 ? 1.4 : 1); });
      } else ripple.draw("none", () => undefined);
      sound.draw(`${mode === "sound" ? fq(T) : 0}`, (g) => { if (mode === "sound") { drawSoundRing(g, ramp(T, 39.1, 39.3)); } });
      // light leaving the world
      const lk = mode === "light" ? 1 - ramp(T, 36.6, 38.3) * 0.97 : mode === "sound" ? 0.03 : 1;
      dim(lk); skyDim(lk);
      // cameras
      let c: Cam2;
      if (mode === "snap") c = camLerp({ pos: [0, 1.5, 4.4], look: [0, 1.2, -2], focus: 4.4, cInf: 8 }, { pos: [0, 1.45, 3.5], look: [0, 1.15, -1.5], focus: 3.5, cInf: 10 }, ease((T - 3.58) / 3.54));
      else if (mode === "everything") { const a = (T - 30.32) * 0.25 - 0.25; c = { pos: [Math.sin(a) * 2.8, 1.35, Math.cos(a) * 2.8], look: [0, 1.15, 0], focus: 2.8, cInf: 12 }; }
      else if (mode === "air") c = camLerp({ pos: [0.3, 1.25, 3.0], look: [0.3, 1.05, 0], focus: 3.0, cInf: 12 }, { pos: [0.25, 1.2, 2.3], look: [0.2, 1.0, 0], focus: 2.3, cInf: 14 }, ease((T - 32.52) / 3.76));
      else if (mode === "light") c = camLerp({ pos: [0, 1.4, 3.2], look: [0, 1.15, 0], focus: 3.2, cInf: 10 }, { pos: [0, 1.35, 2.2], look: [0, 1.2, 0], focus: 2.2, cInf: 12 }, ease((T - 36.28) / 2.72));
      else c = camLerp({ pos: [0.05, 1.3, 1.6], look: [0.05, 1.1, 0], focus: 1.6, cInf: 14 }, { pos: [0.05, 1.3, 1.25], look: [0.05, 1.1, 0], focus: 1.25, cInf: 14 }, ease((T - 39.0) / 2.5));
      c.freeze = frozen ? (mode === "snap" ? ramp(T, SNAP, SNAP + 0.5) : 1) : 0;
      return c;
    },
  };
};

// ================================================================ win 1: selfie with frozen lightning (7.12 - 10.1)
export const lightningSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#0c0f24", "#3a3a66"));
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), toon("#2f4a3a")); grass.rotation.x = -Math.PI / 2; root.add(grass);
  for (let i = 0; i < 6; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(4 + hash(i, 1) * 3, 16, 10), toon("#1f2a3a")); h.position.set(-14 + i * 6, -1.5, -22 - hash(i, 2) * 6); root.add(h); }
  // storm clouds: flat dark discs high up
  for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(2.5, 14, 8), toon("#3a3d5a")); c.scale.set(1.6, 0.5, 1); c.position.set(-8 + i * 2.6, 9 + hash(i, 3) * 1.5, -12 - hash(i, 4) * 4); root.add(c); }
  lights(root, "#c8d0ff", 1.6, "#5a5a90", "#101018", 1.0, [2, 6, 3]);
  const bolt = new Card(1.4, { dw: 400, dh: 1600, ax: 200, ay: 1590, res: 0.6, soft: true });
  bolt.mesh.position.set(1.2, 0, -3.2); bolt.tint(2.4, 2.3, 1.8);
  bolt.draw("b", (g) => drawBolt(g, 3));
  const strike = glowDisc(2.2, "#fff2a0", true); strike.position.set(1.2, 0.02, -3.2);
  (strike.material as THREE.MeshBasicMaterial).color.set("#fff2a0").multiplyScalar(2);
  const bl = new THREE.PointLight("#e8eaff", 18, 12, 1.4); bl.position.set(1.4, 3, -2.8);
  const drops = new THREE.Group();
  for (let i = 0; i < 320; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.1), new THREE.MeshBasicMaterial({ color: "#c8dcff", transparent: true, opacity: 0.8 })); d.position.set((hash(i, 1) - 0.5) * 6, hash(i, 2) * 4, -hash(i, 3) * 6 + 1.5); drops.add(d); }
  const you_ = youCard();
  you_.mesh.position.set(0.05, 0, 0);
  const fx = fxCard(1.2); fx.mesh.position.set(0.25, 1.75, 0.2);
  root.add(bolt.mesh, strike, bl, drops, you_.mesh, blob(0.9, 0.3, 0.3), fx.mesh);
  const POSE = 7.94 - 0.1, CLICK = 8.75;
  return {
    root, light: "golden", bg: "#0c0f24",
    update: (t, T) => {
      const reach = ramp(T, POSE - 0.2, POSE + 0.15);
      drawYouCard(you_, T, 0.6, { expr: T > CLICK - 0.4 ? "grin" : "neutral", look: T < POSE ? 1 : 0, prop: ["hold", holdSelfie, 0.4 + 0.6 * reach], headTilt: T > POSE ? -8 : -3 });
      fx.draw(`${fq(T)}`, (g) => drawWord(g, "CLICK!", 360, 260, (T - CLICK) / 0.7, 80));
      const flash = T > CLICK && T < CLICK + 0.25 ? 1 - (T - CLICK) / 0.25 : 0;
      const c: Cam2 = camLerp({ pos: [0.5, 1.2, 4.2], look: [0.5, 1.6, -1.5], focus: 4.2, cInf: 8 }, { pos: [0.3, 1.25, 3.3], look: [0.35, 1.5, -1.2], focus: 3.4, cInf: 8 }, ease((T - 7.12) / 2.98));
      c.flash = flash * 0.85; c.freeze = 0.6;
      return c;
    },
  };
};

// ================================================================ win 2: walking on frozen waves (10.1 - 13.08)
export const oceanSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#3f8fe0", "#dff1ff"));
  const water = paint(512, 512, (g, w, h) => {
    g.fillStyle = "#1f7fc0"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,0.45)"; g.lineWidth = 5; g.lineCap = "round";
    for (let i = 0; i < 70; i++) { const x = hash(i, 1) * w, y = hash(i, 2) * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y - 8, x + 36, y); g.stroke(); }
  }, 10, 10);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(80, 80, 60, 60), toon("#ffffff", water));
  const pos = sea.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 0.9) * 0.12 + Math.cos(pos.getY(i) * 0.7) * 0.1);
  sea.geometry.computeVertexNormals();
  sea.rotation.x = -Math.PI / 2;
  root.add(sea);
  lights(root, "#fff1d6", 2.4, "#dcecff", "#2a6a9a", 1.0, [3, 6, 3]);
  const wave = new Card(9, { dw: 1000, dh: 700, ax: 500, ay: 690, res: 0.6 });
  wave.mesh.position.set(-1.5, -0.2, -6); wave.draw("w", (g) => drawWave(g));
  const wave2 = new Card(6, { dw: 1000, dh: 700, ax: 500, ay: 690, res: 0.5 });
  wave2.mesh.position.set(6, -0.2, -10); wave2.mesh.scale.x = -1; wave2.draw("w", (g) => drawWave(g));
  const gulls = [0, 1].map(() => new Card(0.6, { dw: 200, dh: 120, ax: 100, ay: 60, res: 1.2 }));
  gulls[0].mesh.position.set(0.8, 2.6, -2); gulls[1].mesh.position.set(-1.6, 3.2, -4);
  gulls.forEach((b, i) => b.draw("g", (g) => drawBird(g, i ? -0.6 : 0.8)));
  const you_ = new Card(YOU_W, { res: 1.3 });
  const sh = blob(0.8, 0.3, 0.25);
  root.add(wave2.mesh, wave.mesh, ...gulls.map((b) => b.mesh), you_.mesh, sh);
  return {
    root, light: "day", bg: "#3f8fe0",
    update: (t, T) => {
      const x = (T - 10.1) * 0.95 - 1.2;
      you_.mesh.position.set(x, 0.12, 0); sh.position.set(x, 0.14, 0);
      you_.draw(`${fq(T)}`, (g) => drawYouSide(new Pen(g), you("time", 0.6), { mode: "march", phase: (T * 1.2) % 1, stride: 0.7 }));
      const c: Cam2 = camLerp({ pos: [x - 0.2, 1.0, 3.6], look: [x + 0.2, 1.3, -1.5], focus: 3.6, cInf: 8 }, { pos: [x + 0.2, 1.1, 3.4], look: [x + 0.3, 1.3, -1.5], focus: 3.4, cInf: 8 }, ease((T - 10.1) / 3));
      c.freeze = 0.6;
      return c;
    },
  };
};

// ================================================================ win 3: swimming in the bank vault (13.08 - 16.84)
export const vaultSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#3a3f4c", "#5a606e"));
  const steel = toon("#8a919e"), dark = toon("#5a606e"), gold = toon("#ffcf4d");
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toon("#6a707c")); fl.rotation.x = -Math.PI / 2; root.add(fl);
  root.add(box(14, 4.5, 0.2, dark, 0, 0, -3.2), box(0.2, 4.5, 10, dark, -3.6, 0, 1.5), box(0.2, 4.5, 10, dark, 3.6, 0, 1.5));
  // the round vault door, swung open on the left
  const door = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.45, 40), steel);
  door.rotation.set(Math.PI / 2, 0, 0); door.rotation.y = 1.2; door.position.set(-3.0, 1.6, -1.6); root.add(door);
  for (let i = 0; i < 6; i++) { const s = box(0.1, 1.2, 0.1, toon("#d9dde0")); s.position.set(-2.4, 1.6, -1.2); s.rotation.z = (i / 6) * Math.PI; root.add(s); }
  // gold bar shelves on the back wall
  for (let r = 0; r < 3; r++) {
    root.add(box(5, 0.08, 0.6, steel, 0.8, 0.9 + r * 0.9, -2.8));
    for (let i = 0; i < 9; i++) root.add(box(0.42, 0.18, 0.3, gold, -1.2 + i * 0.5, 0.98 + r * 0.9, -2.8));
  }
  lights(root, "#fff1d6", 2.2, "#e8e0d0", "#4a4a56", 1.0, [2, 5, 4]);
  const pile = new Card(4.2, { dw: 1000, dh: 500, ax: 500, ay: 490, res: 0.8 });
  pile.mesh.position.set(0.3, 0, -0.8); pile.draw("p", (g) => drawMoneyPile(g));
  const bills = new THREE.Group();
  for (let i = 0; i < 26; i++) {
    const b = new Card(0.24, { dw: 160, dh: 80, ax: 80, ay: 40, res: 1 }); b.draw("b", (g) => drawBill(g));
    b.mesh.position.set((hash(i, 1) - 0.5) * 2.4, 0.9 + hash(i, 2) * 1.5, -0.3 + (hash(i, 3) - 0.5) * 0.8);
    b.mesh.rotation.z = (hash(i, 4) - 0.5) * 2;
    bills.add(b.mesh);
  }
  const you_ = youCard();
  const fx = fxCard(1.0); fx.mesh.position.set(0.5, 1.9, 0);
  root.add(pile.mesh, you_.mesh, bills, fx.mesh);
  const DIVE = 14.94 - 0.15;
  return {
    root, light: "day", bg: "#3a3f4c",
    update: (t, T) => {
      // walk in, then a belly-flop into the pile and a frozen splash of cash
      const walk = ramp(T, 13.08, DIVE - 0.2);
      const dv = ease(ramp(T, DIVE, DIVE + 0.35));
      you_.mesh.position.set(lerp(-1.6, 0.2, walk), lerp(0, 0.95, dv), lerp(0.6, -0.2, dv));
      you_.mesh.rotation.z = lerp(0, -1.45, dv) + (T > DIVE + 0.4 ? Math.sin((T - DIVE) * 7) * 0.08 : 0);
      drawYouCard(you_, T, 0.6, { mode: T < DIVE ? "stroll" : "stand", phase: T * 1.4, expr: T > DIVE ? "laugh" : "grin" });
      bills.visible = T > DIVE + 0.25;
      bills.children.forEach((b, i) => b.scale.setScalar(ease(ramp(T, DIVE + 0.25 + hash(i, 5) * 0.2, DIVE + 0.45 + hash(i, 5) * 0.2))));
      fx.draw(`${fq(T)}`, (g) => drawWord(g, "SPLOOSH", 300, 300, (T - DIVE - 0.3) / 0.9, 80, "#8fd28a"));
      const c: Cam2 = camLerp({ pos: [0.2, 1.5, 4.0], look: [0, 1.0, -0.5], focus: 4.0, cInf: 8 }, { pos: [0.3, 1.6, 3.0], look: [0.2, 1.0, -0.5], focus: 3.0, cInf: 10 }, ease((T - 13.08) / 3.76));
      c.freeze = 0.6;
      return c;
    },
  };
};

// ================================================================ win 4: the train and the mustache (16.84 - 22.2)
const DRIVER: Outfit = { jacket: "#2f4f8a", pants: "#2a2c36", boots: "#2a2c36", hat: "cap", cap: "#2f4f8a", skin: SKINS[2] };
export const trainSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#6aa8e8", "#f2e6d0"));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), toon("#b9a27a")); ground.rotation.x = -Math.PI / 2; root.add(ground);
  const rail = toon("#8a919e"), wood = toon("#6a4a32");
  for (const x of [-0.72, 0.72]) root.add(box(0.08, 0.1, 60, rail, x, 0.12, -20));
  for (let i = 0; i < 70; i++) root.add(box(2.2, 0.08, 0.25, wood, 0, 0.04, 8 - i * 0.8));
  for (let i = 0; i < 8; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1 + hash(i, 1), 3 + hash(i, 2) * 2, 8), toon("#4f8a4a")); t.position.set((i % 2 ? 1 : -1) * (5 + hash(i, 3) * 4), 1.8, -6 - i * 4); root.add(t); }
  lights(root, "#fff1d6", 2.4, "#dcecff", "#9a8a6a", 1.0, [3, 6, 3]);
  // the train's nose, frozen a hand's width behind you
  const train = new THREE.Group();
  const red = toon("#d8433a"), cream = toon("#f4efe4");
  train.add(box(2.9, 3.0, 9, red, 0, 0.25, -4.5), box(2.95, 0.5, 9.02, cream, 0, 1.0, -4.5), box(2.6, 0.5, 0.4, toon("#3a3a46"), 0, 0.25, 0.1));
  const winBack = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95), new THREE.MeshBasicMaterial({ color: "#2a3a4a" }));
  winBack.position.set(0, 2.55, 0.01); train.add(winBack);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95), new THREE.MeshBasicMaterial({ color: "#a8d8f0", transparent: true, opacity: 0.25, depthWrite: false }));
  glass.position.set(0, 2.55, 0.06); train.add(glass);
  for (const [w, h, x, y] of [[1.7, 0.1, 0, 3.05], [1.7, 0.1, 0, 2.05], [0.1, 1.05, -0.8, 2.55], [0.1, 1.05, 0.8, 2.55]]) { const fr = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), toon("#3a3a46")); fr.position.set(x, y, 0.05); train.add(fr); }
  for (const x of [-0.95, 0.95]) { const l = glowDisc(0.7, "#fff2c0"); l.position.set(x, 1.0, 0.05); (l.material as THREE.MeshBasicMaterial).color.set("#fff2c0").multiplyScalar(1.8); train.add(l); }
  train.position.set(0, 0, -0.15);
  root.add(train);
  const driver = new Card(1.0, { res: 1.1 });
  driver.mesh.position.set(0, 1.42, -0.12);
  const you_ = youCard();
  const fx = fxCard(1.0);
  root.add(driver.mesh, you_.mesh, blob(0.9, 0.3, 0.3), fx.mesh);
  const STEP = 18.7 - 0.07, DRAW = 19.95, DONE = 21.3;
  return {
    root, light: "day", bg: "#6aa8e8",
    update: (t, T) => {
      const step = ease(ramp(T, STEP, STEP + 0.45));
      const atWin = ease(ramp(T, DRAW - 0.35, DRAW));
      // on the tracks -> step aside -> up on the buffer beside the window
      const x = lerp(0, 1.6, step) - 0.55 * atWin, y = 1.25 * atWin, z = lerp(0.35, 0.5, step) - 0.1 * atWin;
      you_.mesh.position.set(x, y, z);
      you_.mesh.scale.x = atWin > 0.5 ? -1 : 1; // at the window he faces left, marker towards the driver
      const k = ramp(T, DRAW, DONE);
      drawYouCard(you_, T, 0.6, { expr: T > DONE ? "grin" : T > STEP + 0.4 ? "smile" : "neutral", look: T < STEP ? -1 : -0.7, prop: T > DRAW - 0.3 ? ["hold", holdMarker, 0.75 + Math.sin(T * 14) * 0.04 * (k < 1 ? 1 : 0)] : null });
      driver.draw(`${Math.round(k * 30)}`, (g) => { bodyFront(new Pen(g), DRIVER, { mode: "stand", expr: "shock", seed: 31 }); g.clearRect(0, 560, 600, 440); drawMustache(g, 300, 352, k, 1.0); });
      fx.mesh.position.set(0.1, 3.35, 0.3);
      fx.draw(`${fq(T)}`, (g) => drawWord(g, "PERFECT.", 300, 300, (T - DONE) / 0.9, 70));
      let c: Cam2;
      if (T < DRAW - 0.4) c = camLerp({ pos: [3.0, 1.3, 6.8], look: [0.4, 1.5, -1.0], focus: 7.0, cInf: 6 }, { pos: [3.2, 1.35, 6.2], look: [0.6, 1.5, -1.0], focus: 6.5, cInf: 6 }, ease((T - 16.84) / 2.7));
      else c = camLerp({ pos: [0.45, 2.5, 3.8], look: [0.35, 2.3, -0.2], focus: 3.9, cInf: 10 }, { pos: [0.42, 2.48, 3.4], look: [0.33, 2.28, -0.2], focus: 3.5, cInf: 10 }, ease((T - DRAW) / 2.2));
      c.freeze = 0.6;
      return c;
    },
  };
};

// ================================================================ win 5: pushing away the meteor (22.2 - 26.0)
export const meteorSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#140c2a", "#ff8a4a"));
  const roof = toon("#5a5a66");
  root.add(box(6, 0.4, 6, roof, 0, -0.4, -1), box(6, 0.5, 0.15, toon("#4a4a56"), 0, 0, 1.95));
  const cols = ["#3a3a5a", "#4a3a5a", "#2f3a52"];
  for (let i = 0; i < 18; i++) {
    const h = 4 + hash(i, 1) * 12, x = -18 + i * 2.2, z = -10 - hash(i, 2) * 14;
    root.add(box(1.9, h, 1.9, toon(cols[i % 3]), x, -8, z));
    for (let r = 0; r < 4; r++) if (hash(i, r + 5) > 0.4) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd28a").multiplyScalar(1.3) })); w.position.set(x + (hash(i, r) - 0.5) * 1.2, -8 + h - 1 - r * 2.2, z + 0.97); root.add(w); }
  }
  lights(root, "#ff9a5e", 2.0, "#8a5aa8", "#1a1020", 0.8, [-2, 4, 3]);
  // the meteor: cracked rock, glowing seams, a frozen fire trail
  const rockTex = paint(512, 256, (g, w, h) => {
    g.fillStyle = "#3a2a2a"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#ff6a2a"; g.lineWidth = 6; g.lineCap = "round";
    for (let i = 0; i < 26; i++) { let x = hash(i, 1) * w, y = hash(i, 2) * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (hash(i, j + 3) - 0.5) * 60; y += (hash(i, j + 9) - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
  });
  const meteor = new THREE.Group();
  const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(5, 2), new THREE.MeshToonMaterial({ map: rockTex, emissive: new THREE.Color("#ff5a1a"), emissiveIntensity: 0.25 }));
  meteor.add(rock);
  for (let i = 0; i < 5; i++) { const gd = glowDisc(9 + i * 3, i % 2 ? "#ff7a2a" : "#ffb03a"); gd.position.set(4 + i * 3.2, 3 + i * 2.4, -2); (gd.material as THREE.MeshBasicMaterial).color.multiplyScalar(0.9 - i * 0.12); meteor.add(gd); }
  const glow = glowDisc(16, "#ff7a2a"); glow.position.z = -1; meteor.add(glow);
  meteor.position.set(-2, 15, -22);
  const ml = new THREE.PointLight("#ff7a3a", 30, 40, 1.2); ml.position.set(-2, 12, -16);
  root.add(meteor, ml);
  const you_ = youCard();
  const fx = fxCard(1.4); fx.mesh.position.set(0.4, 2.3, 0);
  root.add(you_.mesh, fx.mesh);
  const PUSH = 24.06 - 0.07;
  return {
    root, light: "golden", bg: "#140c2a",
    update: (t, T) => {
      const push = ease(ramp(T, PUSH + 0.15, PUSH + 1.2));
      meteor.position.set(-2 + push * 26, 15 + push * 6, -22 - push * 8);
      rock.rotation.set(0.3, 0.6 + push, 0);
      const arm = ramp(T, PUSH - 0.3, PUSH);
      drawYouCard(you_, T, 0.6 + 0.4 * Math.exp(-Math.max(0, T - PUSH) * 3) * (T > PUSH ? 1 : 0), { expr: T > PUSH + 0.8 ? "smile" : "neutral", look: -0.6, headTilt: -10, prop: ["hold", () => undefined, 0.6 + 0.4 * arm] });
      fx.draw(`${fq(T)}`, (g) => drawWord(g, "BOOP.", 300, 300, (T - PUSH - 0.1) / 0.8, 90));
      const c: Cam2 = camLerp({ pos: [0.8, 0.6, 4.0], look: [-0.4, 3.8, -6], focus: 4.2, cInf: 6 }, { pos: [0.9, 0.7, 3.6], look: [0.4, 3.6, -6], focus: 3.8, cInf: 6 }, ease((T - 22.2) / 3.8));
      c.freeze = 0.4;
      return c;
    },
  };
};
