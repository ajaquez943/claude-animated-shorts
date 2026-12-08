// Sets for "What If You Lived in a Ninja World?" (Crazy Theory #3). Times are video seconds matched to captions.json.
// An original anime-ninja world (no names, symbols or designs from any existing series). Shared engine: ../no-pain.
import * as THREE from "three";
import { Card, Cam, SetPiece, backdrop, blob, box, camLerp, ease, glowDisc, hash, lerp, paint, ramp, toon } from "../no-pain/kit";
import { POWER, drawYouAura, drawYouSide, you } from "../no-pain/mascot";
import { FrontOpts, Outfit, Pen, SKINS, bodyFront, fxBurst, fxPuff, fxRing } from "../no-pain/toon";
import { drawWord } from "../no-pain/props";
import { drawDragon, drawDummy, drawFireStream, drawHeadband, drawLantern, drawMask, drawPine, drawSeal, drawStar, drawWaterfall, drawWolf, holdSign } from "./props";

export const BLUE: string = POWER.size;
export const RED: string = "#ff3b3b";
const YOU_W = 1.05;
const fq = (T: number) => Math.round(T * 30);
/** extra per-frame look values the composition reads: white flash, red rage grade (0..1) */
export type Cam2 = Cam & { flash?: number; rage?: number };
export type Set2 = Omit<SetPiece, "update"> & { update: (t: number, T: number) => Cam2 };

// ---------------------------------------------------------------- you, dressed as a ninja
export const HB = { cx: 292, y: 262, w: 236 }; // headband on the standing pose
const ninja = (k: number, eye = BLUE, elite = false): Outfit => ({
  ...you("size", k), eyeGlow: eye, jacket: elite ? "#4f6b4a" : "#2a3350", shirt: "#3c4c72", pants: "#1f2230", boots: "#1a1c24",
});
const youCard = () => new Card(YOU_W, { res: 1.4 });
type YouOpts = { k: number; opts?: FrontOpts; col?: string; flicker?: number; elite?: boolean; seal?: number; extra?: (g: CanvasRenderingContext2D) => void };
const drawYouCard = (c: Card, T: number, o: YouOpts) =>
  c.draw(`${fq(T)}|${o.k.toFixed(3)}|${JSON.stringify(o.opts ?? {})}|${o.flicker}|${o.col}|${o.elite}|${(o.seal ?? 0).toFixed(2)}`, (g) => {
    const kk = o.flicker !== undefined ? o.k * [1, 0.15, 0.9, 0, 0.7, 0.1][o.flicker % 6] : o.k;
    const col = o.col ?? BLUE;
    drawYouAura(g, ninja(kk, col, o.elite), { mode: "stand", expr: "neutral", headTilt: -3, ...(o.opts ?? {}) }, { color: col, t: T, k: kk });
    if ((o.opts?.mode ?? "stand") !== "sit") drawHeadband(g, HB.cx, HB.y, HB.w);
    drawSeal(g, 296, 600, o.seal ?? 0);
    o.extra?.(g);
  });
const charCard = () => new Card(YOU_W, { res: 1.1 });
const lights = (root: THREE.Object3D, key: THREE.ColorRepresentation, keyI: number, sky: string, ground: string, hemiI: number, dir: [number, number, number]) => {
  const d = new THREE.DirectionalLight(key, keyI); d.position.set(...dir);
  root.add(d, new THREE.HemisphereLight(sky, ground, hemiI));
};
const fxCard = (w: number) => new Card(w, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true });
const shake = (c: Cam2, T: number, at: number, amp = 0.06, dur = 0.4) => {
  const k = T > at && T < at + dur ? 1 - (T - at) / dur : 0;
  c.pos[0] += Math.sin(T * 90) * amp * k; c.pos[1] += Math.cos(T * 77) * amp * k; return c;
};

// classmates / rivals / villagers
const KIDS: Outfit[] = [
  { jacket: "#8a4a3a", pants: "#2a2c36", boots: "#1a1c24", hat: "hair", hair: "#3a2a22", skin: SKINS[1] },
  { jacket: "#3a6a5a", pants: "#2a2c36", boots: "#1a1c24", hat: "hair", hair: "#c9a04a", skin: SKINS[2] },
  { jacket: "#5a4a7a", pants: "#2a2c36", boots: "#1a1c24", hat: "hair", hair: "#d65a8a", skin: SKINS[0] },
  { jacket: "#6a6a3a", pants: "#2a2c36", boots: "#1a1c24", hat: "hair", hair: "#1d1b2b", skin: SKINS[3] },
];
const RIVAL_COL = ["#ff4d6a", "#8a5aff", "#4dff9a", "#ffae3a", "#ff4d6a", "#8a5aff"];
const RIVAL: Outfit = { jacket: "#1c1e28", pants: "#15161e", boots: "#101016", hat: "hair", hair: "#101016", skin: SKINS[1] };
const VILLAGERS: Outfit[] = [
  { jacket: "#c0603a", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#3a2a22", skin: SKINS[1] },
  { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#c9a04a", dress: "#d9a441", skin: SKINS[2] },
  { jacket: "#3f8f6a", pants: "#2a2c36", boots: "#f4f1ea", hat: "hair", hair: "#d0d0d8", skin: SKINS[0], build: "stout" },
  { jacket: "#e2a03c", pants: "#2a2c36", boots: "#4a3426", hat: "hair", hair: "#1d1b2b", skin: SKINS[3], build: "kid" },
  { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#5a3b2a", skin: SKINS[2] },
];

// ---------------------------------------------------------------- the hidden village (shared scenery)
const roofMat = [toon("#3a4a6a"), toon("#6a3a3a"), toon("#3a5a4a")];
const wallMat = toon("#e8dcc4"), woodMat = toon("#6a4a32");
const house = (x: number, z: number, w: number, hgt: number, i: number, y0 = 0) => {
  const g = new THREE.Group();
  g.add(box(w, hgt, w * 0.8, wallMat, 0, 0, 0));
  g.add(box(w * 1.02, 0.12, w * 0.82, woodMat, 0, hgt * 0.45, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.85, w * 0.45, 4), roofMat[i % 3]);
  roof.rotation.y = Math.PI / 4; roof.scale.z = 0.85; roof.position.y = hgt + w * 0.22; g.add(roof);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.25, hgt * 0.5), toon("#4a3426")); door.position.set(0, hgt * 0.25, w * 0.401); g.add(door);
  g.position.set(x, y0, z); return g;
};
const pagoda = (x: number, z: number, y0 = 0) => {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const w = 3.0 - i * 0.55, y = i * 1.5;
    g.add(box(w * 0.7, 1.1, w * 0.7, wallMat, 0, y, 0));
    const r = new THREE.Mesh(new THREE.ConeGeometry(w * 0.9, 0.6, 4), roofMat[1]); r.rotation.y = Math.PI / 4; r.position.y = y + 1.3; g.add(r);
  }
  g.position.set(x, y0, z); return g;
};
const mountains = (root: THREE.Object3D, col = "#3a4a6a", snow = "#e8eef8", z = -60) => {
  for (let i = 0; i < 7; i++) {
    const hh = 18 + hash(i, 1) * 16, r = 14 + hash(i, 2) * 8, x = -70 + i * 23;
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, hh, 6), toon(col)); m.position.set(x, hh / 2 - 4, z - hash(i, 3) * 20); root.add(m);
    const s = new THREE.Mesh(new THREE.ConeGeometry(r * 0.3, hh * 0.3, 6), toon(snow)); s.position.set(x, hh - 4 - hh * 0.15 + 0.05, m.position.z); root.add(s);
  }
};
const village = (root: THREE.Object3D, y0: number, lanterns = true) => {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), toon("#5a6a4a")); ground.rotation.x = -Math.PI / 2; ground.position.y = y0; root.add(ground);
  for (let i = 0; i < 34; i++) {
    const x = (hash(i, 1) - 0.5) * 40, z = -6 - hash(i, 2) * 30;
    if (Math.abs(x) < 2.5 && z > -10) continue;
    root.add(house(x, z, 2 + hash(i, 3) * 1.4, 1.6 + hash(i, 4) * 1.4, i, y0));
  }
  root.add(pagoda(6, -22, y0));
  if (lanterns) for (let i = 0; i < 26; i++) {
    const l = glowDisc(0.7, "#ff7a3a"); l.position.set((hash(i, 7) - 0.5) * 36, y0 + 1.5 + hash(i, 8) * 2, -6 - hash(i, 9) * 28);
    (l.material as THREE.MeshBasicMaterial).color.set("#ff8a4a").multiplyScalar(1.6); root.add(l);
  }
  for (let i = 0; i < 16; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4, 7), toon("#2f4a3a")); t.position.set((i % 2 ? 1 : -1) * (22 + hash(i, 5) * 8), y0 + 2, -8 - i * 2.5); root.add(t); }
};

// ================================================================ hook: on the watchtower above the village at dusk
export const hookSet = (mode: "hook" | "elite" | "end"): Set2 => {
  const root = new THREE.Group();
  const night = mode === "end";
  root.add(backdrop(night ? "#070a1c" : "#2a1f4a", night ? "#1f2a4a" : "#ff9a5a"));
  mountains(root, night ? "#1c2440" : "#4a3f6a", night ? "#9aa8c8" : "#ffd6c0");
  village(root, mode === "elite" ? 0 : -6, true);
  const moon = glowDisc(14, "#fff2d0"); moon.position.set(-10, 22, -70); (moon.material as THREE.MeshBasicMaterial).color.set("#fff2d0").multiplyScalar(night ? 1.6 : 0.5);
  const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff6e0").multiplyScalar(night ? 1.3 : 0.9), fog: false }));
  moonDisc.position.set(-10, 22, -69.5); root.add(moonDisc, moon);
  if (night) for (let i = 0; i < 120; i++) { const s = glowDisc(0.25 + hash(i, 3) * 0.3, "#ffffff"); s.position.set((hash(i, 1) - 0.5) * 140, 10 + hash(i, 2) * 50, -75); root.add(s); }
  if (mode === "elite") lights(root, "#fff1d6", 2.2, "#dcecff", "#7a6a4a", 1.0, [3, 6, 3]);
  else lights(root, night ? "#8aa0ff" : "#ffb07a", night ? 1.0 : 2.0, night ? "#3a4a8a" : "#8a6aaa", "#1a1020", night ? 0.8 : 1.0, [-4, 5, 4]);
  // watchtower deck (hook / end) or the plaza stage (elite)
  if (mode !== "elite") {
    root.add(box(3, 0.25, 2.4, woodMat, 0, -0.25, -0.2));
    for (const [x, z] of [[-1.3, -1.2], [1.3, -1.2], [-1.3, 0.8], [1.3, 0.8]]) root.add(box(0.15, 6, 0.15, woodMat, x, -6.2, z));
    root.add(box(3, 0.08, 0.08, woodMat, 0, 0.9, -1.35), box(0.08, 0.9, 0.08, woodMat, -1.45, 0, -1.35), box(0.08, 0.9, 0.08, woodMat, 1.45, 0, -1.35));
  } else {
    root.add(box(5, 0.4, 3, woodMat, 0, -0.4, 0));
    const ban = new Card(3.2, { dw: 600, dh: 300, ax: 300, ay: 150, res: 0.8 }); ban.mesh.position.set(0, 3.0, -2.2);
    ban.draw("b", (g) => { const p = new Pen(g); p.ol = 8; p.poly([[20, 20], [580, 20], [560, 280], [40, 280]], "#c0353a"); p.ell(300, 150, 90, 90, "#f4e6b0", 6);
      p.line([[230, 190], [270, 120], [300, 160], [330, 110], [370, 190]], "#241726", 10, false); });
    root.add(ban.mesh);
  }
  const you_ = youCard();
  const pool = glowDisc(2.6, BLUE, true); pool.position.y = 0.02;
  const ring = fxCard(2.6); ring.mesh.position.set(0, 1.4, 0.05);
  root.add(you_.mesh, pool, blob(0.9, 0.3, 0.4), ring.mesh);
  // the crowd (elite)
  const crowd = mode === "elite" ? VILLAGERS.concat(VILLAGERS).map(() => charCard()) : [];
  const CX = [-3.0, -2.1, -1.3, 1.3, 2.1, 3.0, -2.6, -1.7, 1.7, 2.6];
  crowd.forEach((c, i) => { c.mesh.position.set(CX[i], -0.4, i < 6 ? 1.0 : 0.2); root.add(c.mesh); });
  const fx = fxCard(1.8); fx.mesh.position.set(0, 2.3, 0.2); root.add(fx.mesh);
  const confetti = new THREE.Group();
  if (mode === "elite") for (let i = 0; i < 90; i++) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.1), new THREE.MeshBasicMaterial({ color: ["#ff5a5a", "#ffcf4d", "#5fd6ff", "#6cf08a"][i % 4], side: THREE.DoubleSide }));
    c.position.set((hash(i, 1) - 0.5) * 6, 4 + hash(i, 2) * 3, (hash(i, 3) - 0.5) * 4); confetti.add(c);
  }
  root.add(confetti);
  const IGNITE = mode === "hook" ? 3.3 : 25.4;
  return {
    root, light: mode === "elite" ? "day" : "golden", bg: night ? "#070a1c" : "#2a1f4a",
    update: (t, T) => {
      let k = 0, opts: FrontOpts = {};
      if (mode === "hook") { k = ramp(T, IGNITE, IGNITE + 0.4); opts = { look: T < 2 ? 0.6 : 0, expr: T > IGNITE ? "smile" : "neutral" }; }
      if (mode === "elite") { k = 0.5 + 0.5 * ramp(T, IGNITE, IGNITE + 0.3); opts = { expr: T > IGNITE ? "grin" : "smile" }; }
      if (mode === "end") { k = 0.35; opts = { mode: "sit", expr: "neutral", look: -0.3, headTilt: -8 }; }
      const flare = mode !== "end" && T >= IGNITE ? Math.exp(-(T - IGNITE) * 5) : 0;
      drawYouCard(you_, T, { k, opts, elite: mode === "elite" && T > IGNITE });
      if (mode === "end") you_.mesh.position.set(0, -0.12, 0.5);
      ring.draw(`${fq(T)}`, (g) => { const r = (T - IGNITE) / 0.6; if (flare > 0 && r > 0 && r < 1) fxRing(new Pen(g), r); });
      ring.tint(1.0, 1.8, 2.2);
      (pool.material as THREE.MeshBasicMaterial).color.set(BLUE).multiplyScalar(0.9 * k + 1.5 * flare);
      crowd.forEach((c, i) => {
        const cheer = mode === "elite" && T > IGNITE ? Math.abs(Math.sin(T * 6 + i)) : 0;
        c.mesh.position.y = -0.4 + cheer * 0.12;
        c.draw(`${fq(T)}`, (g) => bodyFront(new Pen(g), VILLAGERS[i % 5], { mode: "stand", expr: cheer > 0 ? "laugh" : "smile", wave: cheer > 0 ? 0.6 + 0.4 * cheer : undefined, seed: 50 + i }));
      });
      fx.draw(`${fq(T)}`, (g) => { if (mode === "elite") drawWord(g, "ELITE!", 300, 300, (T - IGNITE) / 1.2, 90, BLUE); });
      confetti.visible = mode === "elite" && T > IGNITE;
      confetti.children.forEach((c, i) => { const d = Math.max(0, T - IGNITE); c.position.y = 4 + hash(i, 2) * 3 - d * (0.9 + hash(i, 4)); c.rotation.set(d * 5 + i, d * 3, 0); });
      let c: Cam2;
      if (mode === "hook") c = camLerp({ pos: [-1.2, 3.0, 7.0], look: [0, 0.4, -4], focus: 7.2, cInf: 6 }, { pos: [0.1, 1.3, 2.9], look: [0, 1.2, 0], focus: 2.9, cInf: 10 }, ease(T / 4.82));
      else if (mode === "elite") c = camLerp({ pos: [0, 1.3, 5.5], look: [0, 1.3, 0], focus: 5.5, cInf: 8 }, { pos: [0.3, 0.9, 3.4], look: [0, 1.4, 0], focus: 3.4, cInf: 10 }, ease((T - 24.0) / 2.92));
      else c = camLerp({ pos: [0.6, 1.2, 3.0], look: [0, 0.8, 0], focus: 2.6, cInf: 10 }, { pos: [1.5, 2.2, 7.5], look: [-1.5, 2.5, -8], focus: 7.5, cInf: 4 }, ease((T - 49.78) / 4.6));
      return shake(c, T, IGNITE, 0.04);
    },
  };
};

// ================================================================ academy: first hand sign, energy explodes
export const academySet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#6aa8e8", "#f2e6d0"));
  mountains(root, "#6a7a9a", "#ffffff");
  const dirt = new THREE.Mesh(new THREE.CircleGeometry(14, 48), toon("#c8a878")); dirt.rotation.x = -Math.PI / 2; root.add(dirt);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), toon("#6a9a5a")); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.01; root.add(grass);
  // academy hall behind
  root.add(house(0, -10, 8, 3.5, 0), house(-8, -9, 4, 2.4, 1), house(8, -9, 4, 2.4, 2));
  for (let i = 0; i < 9; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4, 7), toon("#3f6a4a")); t.position.set(-16 + i * 4, 2, -15 - hash(i, 1) * 3); root.add(t); }
  lights(root, "#fff1d6", 2.4, "#dcecff", "#8a7a5a", 1.0, [3, 6, 3]);
  const dummies = [-1.6, -0.6, 0.7, 1.7].map((x, i) => { const d = new Card(0.7, { dw: 300, dh: 600, ax: 150, ay: 590, res: 1 }); d.draw("d", drawDummy); d.mesh.position.set(x, 0, -1.6 - (i % 2) * 0.5); return d; });
  const kids = KIDS.map(() => charCard());
  kids.forEach((c, i) => { c.mesh.position.set(-2.6 + i * 1.7 + (i > 1 ? 0.9 : 0), 0, 0.6 - Math.abs(i - 1.5) * 0.3); root.add(c.mesh); });
  const you_ = youCard(); you_.mesh.position.set(0, 0, 0.2);
  const burst = fxCard(3.4); burst.mesh.position.set(0, 1.1, 0.3);
  const ring = fxCard(3.0); ring.mesh.position.set(0, 0.05, 0.2); ring.mesh.rotation.x = -Math.PI / 2;
  const pool = glowDisc(3, BLUE, true); pool.position.set(0, 0.02, 0.2);
  root.add(...dummies.map((d) => d.mesh), you_.mesh, blob(0.9, 0.3, 0.35), burst.mesh, ring.mesh, pool);
  const SIGN = 6.9, EXPLODE = 9.05;
  return {
    root, light: "day", bg: "#6aa8e8",
    update: (t, T) => {
      const reach = ease(ramp(T, SIGN, SIGN + 0.35));
      const k = T < EXPLODE ? 0.15 * ramp(T, SIGN, EXPLODE) : 1 - 0.4 * ramp(T, EXPLODE + 0.5, 10.2);
      drawYouCard(you_, T, { k, opts: { expr: T > EXPLODE ? "grin" : T > SIGN + 0.4 ? "stern" : "neutral", prop: reach > 0.02 ? ["hold", holdSign, 0.35 + 0.35 * reach] : null } });
      const blast = ease(ramp(T, EXPLODE, EXPLODE + 0.4));
      dummies.forEach((d, i) => { d.mesh.rotation.x = -blast * (1.2 + hash(i, 1) * 0.3); d.mesh.position.z = -1.6 - (i % 2) * 0.5 - blast * 0.8; });
      kids.forEach((c, i) => {
        const side = c.mesh.position.x > 0 ? 1 : -1;
        c.mesh.rotation.z = -side * blast * 0.25;
        c.draw(`${T > EXPLODE ? 1 : 0}|${fq(T) % 2}`, (g) => bodyFront(new Pen(g), KIDS[i], { mode: "stand", expr: T > EXPLODE ? "shock" : "neutral", look: side > 0 ? -0.6 : 0.6, seed: 60 + i }));
        c.mesh.position.x = (-2.6 + i * 1.7 + (i > 1 ? 0.9 : 0)) + side * blast * 0.4;
      });
      burst.draw(`${fq(T)}`, (g) => { const b = (T - EXPLODE) / 0.6; if (b > 0 && b < 1) fxBurst(new Pen(g), b, "#d8f6ff"); });
      burst.tint(1.4, 2.0, 2.4);
      ring.draw(`${fq(T)}`, (g) => { const r = (T - EXPLODE) / 0.7; if (r > 0 && r < 1) fxRing(new Pen(g), r); });
      (pool.material as THREE.MeshBasicMaterial).color.set(BLUE).multiplyScalar(1.2 * k + 2 * Math.exp(-Math.max(0, T - EXPLODE) * 4) * (T > EXPLODE ? 1 : 0));
      let c: Cam2 = T < SIGN - 0.2 ? camLerp({ pos: [0, 1.6, 6.5], look: [0, 1.0, -1], focus: 6.5, cInf: 6 }, { pos: [0, 1.5, 5.4], look: [0, 1.0, -1], focus: 5.4, cInf: 6 }, ease((T - 4.82) / 2))
        : camLerp({ pos: [0.4, 1.35, 2.4], look: [0, 1.25, 0], focus: 2.2, cInf: 12 }, { pos: [0.5, 1.2, 3.6], look: [0, 1.2, 0], focus: 3.4, cInf: 10 }, ease(ramp(T, EXPLODE, EXPLODE + 0.8)));
      c = shake(c, T, EXPLODE, 0.09, 0.6);
      c.flash = T > EXPLODE && T < EXPLODE + 0.15 ? 0.6 * (1 - (T - EXPLODE) / 0.15) : 0;
      return c;
    },
  };
};

// ================================================================ elements: fire breath, then the frozen waterfall
export const elementSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#5a9ae0", "#e8f2ff"));
  const rock = toon("#7a7a8a");
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), toon("#5a8a5a")); gnd.rotation.x = -Math.PI / 2; root.add(gnd);
  root.add(box(4, 9, 4, rock, -4.4, 0, -6), box(4, 9, 4, rock, 4.4, 0, -6), box(80, 10, 3, toon("#6a6a7a"), 0, 0, -9));
  const pond = new THREE.Mesh(new THREE.CircleGeometry(3.4, 40), toon("#2f7fc0")); pond.rotation.x = -Math.PI / 2; pond.position.set(0, 0.01, -4.2); root.add(pond);
  const fall = new Card(4.0, { dw: 600, dh: 1400, ax: 300, ay: 1390, res: 0.5 }); fall.mesh.position.set(0, 0, -7.4);
  root.add(fall.mesh);
  for (let i = 0; i < 6; i++) { const p = new Card(2.2, { dw: 300, dh: 600, ax: 150, ay: 590, res: 0.6 }); p.draw("p", (g) => drawPine(g, "#2f5a3a")); p.mesh.position.set((i % 2 ? 1 : -1) * (3 + i * 0.8), 0, -3 - i * 0.5); root.add(p.mesh); }
  lights(root, "#fff1d6", 2.4, "#dcecff", "#4a6a5a", 1.0, [3, 6, 3]);
  const you_ = youCard(); you_.mesh.position.set(-1.6, 0, 0.6); you_.mesh.rotation.y = 0.5;
  const fire = new Card(3.6, { dw: 1000, dh: 600, ax: 0, ay: 300, res: 0.5 });
  fire.mesh.position.set(-1.57, 1.09, 0.66); fire.mesh.rotation.y = 0.65; fire.tint(1.8, 1.4, 1.0); fire.mesh.renderOrder = 5;
  const fl = new THREE.PointLight("#ff8a3a", 0, 8, 1.4); fl.position.set(0, 1.5, -1);
  const frost = fxCard(5); frost.mesh.position.set(0, 2.5, -7.2);
  root.add(you_.mesh, blob(0.9, 0.3, 0.3), fire.mesh, fl, frost.mesh);
  const FIRE = 10.55, FIRE_END = 11.4, FREEZE = 11.85;
  return {
    root, light: "day", bg: "#5a9ae0",
    update: (t, T) => {
      const fk = ramp(T, FIRE, FIRE + 0.35) * (1 - ramp(T, FIRE_END, FIRE_END + 0.25));
      const ice = ease(ramp(T, FREEZE, FREEZE + 0.5));
      drawYouCard(you_, T, { k: 0.7, opts: { expr: fk > 0.1 ? "shock" : T > FREEZE ? "grin" : "stern", look: 0.6, headTilt: -6, prop: T > FREEZE - 0.3 ? ["hold", holdSign, 0.75] : null } });
      fire.draw(`${fq(T)}`, (g) => drawFireStream(g, T, fk > 0 ? Math.min(1, (T - FIRE) / 0.35) * (fk > 0.05 ? 1 : 0) : 0));
      fl.intensity = 14 * fk;
      fall.draw(`${fq(ice < 1 ? T : 0)}|${ice.toFixed(2)}`, (g) => drawWaterfall(g, T, ice));
      (pond.material as THREE.MeshToonMaterial).color.set(ice > 0.5 ? "#a8e0f8" : "#2f7fc0");
      frost.draw(`${fq(T)}`, (g) => { const b = (T - FREEZE) / 0.7; if (b > 0 && b < 1) fxBurst(new Pen(g), b, "#e8faff"); });
      frost.tint(1.6, 1.9, 2.2);
      const c: Cam2 = T < FIRE_END + 0.2 ? camLerp({ pos: [-1.0, 1.5, 4.6], look: [-1.25, 1.35, 0], focus: 4.4, cInf: 6 }, { pos: [-1.1, 1.45, 4.0], look: [-1.25, 1.35, 0], focus: 3.8, cInf: 6 }, ease((T - 10.22) / 1.4))
        : camLerp({ pos: [-2.6, 1.3, 2.6], look: [0, 2.6, -7], focus: 9.5, cInf: 4 }, { pos: [-2.2, 1.2, 2.0], look: [0, 3.0, -7], focus: 9.0, cInf: 4 }, ease((T - 11.6) / 1.6));
      return shake(c, T, FREEZE, 0.05);
    },
  };
};

// ================================================================ 100 clones
export const cloneSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#6aa8e8", "#f2e6d0"));
  mountains(root, "#6a7a9a", "#ffffff");
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), toon("#c8a878")); dirt.rotation.x = -Math.PI / 2; root.add(dirt);
  root.add(house(0, -16, 8, 3.5, 0));
  lights(root, "#fff1d6", 2.4, "#dcecff", "#8a7a5a", 1.0, [3, 6, 3]);
  // clones on a widening fan behind you (cheap: one shared drawing per row of distance)
  const N = 42;
  const cl: { c: Card; x: number; z: number; at: number }[] = [];
  for (let i = 0; i < N; i++) {
    const row = Math.floor(Math.sqrt(i * 2)), x = ((i * 0.618) % 1 - 0.5) * (2.5 + row * 2.2), z = -0.8 - row * 1.1 - hash(i, 2) * 0.4;
    const c = new Card(YOU_W, { res: i < 12 ? 0.9 : 0.6 }); c.mesh.position.set(x, 0, z); root.add(c.mesh);
    cl.push({ c, x, z, at: 13.55 + (Math.abs(x) + -z) * 0.08 + hash(i, 3) * 0.15 });
  }
  const puffs = cl.slice(0, 24).map((p) => { const f = new Card(1.4, { dw: 300, dh: 300, ax: 150, ay: 220, soft: true, res: 0.6 }); f.mesh.position.set(p.x, 0, p.z + 0.05); root.add(f.mesh); return f; });
  // the class, charging in from the front, then sent flying
  const kids = KIDS.concat(KIDS).map(() => charCard());
  kids.forEach((c) => root.add(c.mesh));
  const you_ = youCard(); you_.mesh.position.set(0, 0, 0.6);
  const pows = [0, 1, 2].map(() => fxCard(1.2)); pows.forEach((p) => root.add(p.mesh));
  root.add(you_.mesh, blob(0.9, 0.3, 0.3));
  const HIT = 15.35;
  return {
    root, light: "day", bg: "#6aa8e8",
    update: (t, T) => {
      const charge = T > HIT - 0.3;
      drawYouCard(you_, T, { k: 0.75, opts: { expr: T > HIT ? "grin" : "smile", prop: T < 14.4 ? ["hold", holdSign, 0.7] : null } });
      cl.forEach((p, i) => {
        const on = T > p.at; p.c.mesh.visible = on;
        if (!on) return;
        const hit = ease(ramp(T, HIT - 0.2, HIT + 0.2));
        p.c.mesh.position.set(p.x * (1 - 0.35 * hit), 0, p.z + hit * (2.2 + hash(i, 4)));
        p.c.draw(`${charge ? 1 : 0}`, (g) => { drawYouAura(g, ninja(0, BLUE), { mode: charge ? "march" : "stand", phase: i * 0.13, expr: charge ? "grin" : "smile", headTilt: -3, prop: !charge ? ["hold", holdSign, 0.7] : null }, { color: BLUE, t: 0, k: 0 }); drawHeadband(g, HB.cx, HB.y, HB.w); });
      });
      puffs.forEach((f, i) => f.draw(`${fq(T)}`, (g) => { const k = (T - cl[i].at) / 0.5; if (k > 0 && k < 1) fxPuff(new Pen(g), k); }));
      kids.forEach((c, i) => {
        const fly = ease(ramp(T, HIT + i * 0.03, HIT + 0.5 + i * 0.03));
        const x0 = -2.4 + (i % 4) * 1.6, z0 = 3.0 + Math.floor(i / 4) * 0.8;
        const run = Math.min(T, HIT) - 14.5;
        c.mesh.visible = T > 14.5;
        c.mesh.position.set(x0 + (x0 > 0 ? 1 : -1) * fly * 2.5, fly * (1 - fly) * 4 * 1.2, z0 - Math.max(0, run) * 1.4 + fly * 3);
        c.mesh.rotation.z = (x0 > 0 ? -1 : 1) * fly * 2.4; c.mesh.rotation.y = Math.PI;
        c.draw(`${fly > 0 ? 9 : fq(T) % 10}`, (g) => bodyFront(new Pen(g), KIDS[i % 4], { mode: fly > 0 ? "fall" : "march", phase: T * 1.6 + i * 0.2, expr: fly > 0 ? "dazed" : "stern", seed: 70 + i }));
      });
      pows.forEach((p, i) => { p.mesh.position.set(-1.6 + i * 1.6, 1.5 + (i % 2) * 0.4, 1.6); p.draw(`${fq(T)}`, (g) => drawWord(g, ["POW!", "BAM!", "WHAM!"][i], 300, 300, (T - HIT - i * 0.12) / 0.8, 90, BLUE)); });
      let c: Cam2;
      if (T < 14.54) c = camLerp({ pos: [0, 1.3, 3.2], look: [0, 1.3, -2], focus: 3.0, cInf: 8 }, { pos: [0, 2.4, 5.2], look: [0, 1.0, -3], focus: 5.0, cInf: 5 }, ease((T - 13.2) / 1.34));
      else c = camLerp({ pos: [2.6, 1.0, 6.4], look: [0, 1.0, 0.5], focus: 6.0, cInf: 5 }, { pos: [2.2, 1.1, 6.0], look: [0, 1.2, 0.5], focus: 5.8, cInf: 5 }, ease((T - 14.54) / 2.4));
      return shake(c, T, HIT, 0.05);
    },
  };
};

// ================================================================ summon: slam the ground, the dragon rises
export const summonSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#2a3a6a", "#9ab8e0"));
  mountains(root, "#3a4a6a", "#e8eef8", -50);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), toon("#7a6a5a")); gnd.rotation.x = -Math.PI / 2; root.add(gnd);
  for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + hash(i, 1) * 1.2), toon("#6a6a7a")); r.position.set((hash(i, 2) - 0.5) * 20, 0.2, -4 - hash(i, 3) * 12); root.add(r); }
  lights(root, "#d8e0ff", 2.0, "#8aa0d8", "#3a3040", 1.0, [3, 6, 3]);
  const dragon = new Card(9, { dw: 1000, dh: 1400, ax: 500, ay: 1390, res: 0.55 });
  dragon.mesh.position.set(0.5, 0, -5.5);
  const seal = new Card(4, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true, res: 0.6 }); seal.mesh.rotation.x = -Math.PI / 2; seal.mesh.position.set(0, 0.03, -0.2);
  const smoke = new Card(9, { dw: 300, dh: 300, ax: 150, ay: 220, soft: true, res: 0.8 }); smoke.mesh.position.set(0.4, 0, -4.5);
  const you_ = youCard(); you_.mesh.position.set(0, 0, 0.4);
  const dl = new THREE.PointLight("#9affd0", 0, 14, 1.4); dl.position.set(0, 4, -3);
  root.add(dragon.mesh, smoke.mesh, seal.mesh, you_.mesh, blob(0.9, 0.3, 0.3), dl);
  const SLAM = 17.85, RISE = 18.5, ROAR = 19.35;
  return {
    root, light: "golden", bg: "#2a3a6a",
    update: (t, T) => {
      const crouch = ramp(T, SLAM - 0.3, SLAM);
      drawYouCard(you_, T, { k: 0.6 + 0.4 * ramp(T, SLAM, SLAM + 0.2), opts: { expr: T > RISE ? "grin" : "stern", look: T > ROAR ? 0 : 0, prop: ["hold", () => undefined, 0.2 + 0.5 * (1 - crouch)], headTilt: T > RISE ? -12 : -3 } });
      you_.mesh.scale.y = 1 - 0.12 * crouch * (1 - ramp(T, SLAM + 0.2, SLAM + 0.5));
      seal.draw(`${fq(T)}`, (g) => {
        const k = ramp(T, SLAM, SLAM + 0.3) * (1 - ramp(T, RISE + 0.6, RISE + 1.2)); if (k <= 0) return;
        g.save(); g.globalAlpha = k; g.strokeStyle = "#bff6ff"; g.lineWidth = 10; g.shadowColor = BLUE; g.shadowBlur = 30;
        for (const r of [120, 200, 260]) { g.beginPath(); g.arc(300, 300, r * (0.6 + 0.4 * k), 0, Math.PI * 2); g.stroke(); }
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + T; g.beginPath(); g.moveTo(300 + Math.cos(a) * 120, 300 + Math.sin(a) * 120); g.lineTo(300 + Math.cos(a) * 260, 300 + Math.sin(a) * 260); g.stroke(); }
        g.restore();
      });
      seal.tint(1.4, 2.0, 2.2);
      const rise = ease(ramp(T, RISE, RISE + 0.9));
      dragon.mesh.position.y = -9 * (1 - rise) * 1.25;
      dragon.mesh.visible = rise > 0;
      dragon.draw(`${fq(T)}`, (g) => drawDragon(g, T, ramp(T, ROAR, ROAR + 0.2) * (1 - ramp(T, ROAR + 0.6, ROAR + 0.9))));
      smoke.draw(`${fq(T)}`, (g) => { const k = (T - RISE + 0.1) / 1.2; if (k > 0 && k < 1) fxPuff(new Pen(g), k); });
      dl.intensity = 10 * rise;
      let c: Cam2 = T < RISE ? camLerp({ pos: [0.6, 1.2, 3.0], look: [0, 0.8, 0], focus: 3.0, cInf: 10 }, { pos: [0.4, 1.0, 2.6], look: [0, 0.6, 0], focus: 2.6, cInf: 10 }, ease((T - 16.96) / 1.5))
        : camLerp({ pos: [1.2, 0.4, 4.0], look: [0, 3.0, -4], focus: 4.0, cInf: 5 }, { pos: [1.5, 0.3, 4.8], look: [0.4, 5.5, -5], focus: 4.6, cInf: 4 }, ease((T - RISE) / 2));
      c = shake(c, T, SLAM, 0.07); c = shake(c, T, ROAR, 0.08, 0.6);
      c.flash = T > SLAM && T < SLAM + 0.12 ? 0.5 : 0;
      return c;
    },
  };
};

// ================================================================ run up the cliff, across the lake
const WALL = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0));
export const runSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#4a8ae0", "#f2e6d0"));
  mountains(root, "#5a6a8a", "#ffffff", -70);
  const water = paint(512, 512, (g, w, h) => { g.fillStyle = "#2f7fc0"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,0.4)"; g.lineWidth = 5; for (let i = 0; i < 60; i++) { const x = hash(i, 1) * w, y = hash(i, 2) * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y - 8, x + 36, y); g.stroke(); } }, 12, 12);
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), toon("#ffffff", water)); lake.rotation.x = -Math.PI / 2; lake.position.set(0, -12, -20); root.add(lake);
  // the cliff: a tall wall the run goes up (local x = along the wall)
  const cliffTex = paint(256, 512, (g, w, h) => { g.fillStyle = "#8a7a6a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? "#7a6a5a" : "#9a8a78"; g.beginPath(); g.ellipse(hash(i, 3) * w, hash(i, 4) * h, 14 + hash(i, 5) * 24, 8 + hash(i, 6) * 12, 0, 0, Math.PI * 2); g.fill(); } }, 2, 4);
  const cliff = box(6, 14, 4, toon("#ffffff", cliffTex), 0, -12, -2.0);
  root.add(cliff);
  root.add(box(6, 0.3, 6, toon("#5a8a4a"), 0, 2, -3));
  lights(root, "#fff1d6", 2.4, "#dcecff", "#4a6a7a", 1.0, [3, 6, 5]);
  const side = new Card(YOU_W, { res: 1.3 });
  const trail = new THREE.Group();
  for (let i = 0; i < 8; i++) { const g = glowDisc(0.35, BLUE); (g.material as THREE.MeshBasicMaterial).color.set(BLUE).multiplyScalar(1.4); trail.add(g); }
  const rings = [0, 1, 2, 3, 4].map(() => { const r = fxCard(1.1); r.mesh.rotation.x = -Math.PI / 2; root.add(r.mesh); return r; });
  root.add(side.mesh, trail);
  const LAKE = 22.36;
  return {
    root, light: "day", bg: "#4a8ae0",
    update: (t, T) => {
      let c: Cam2;
      if (T < LAKE) {
        // running straight up the cliff face (z = 0 plane), body rotated so the feet are on the wall
        const y = -10 + (T - 20.5) * 6.2;
        side.mesh.position.set(2.95, y, 0.02); side.mesh.quaternion.setFromRotationMatrix(WALL);
        side.draw(`${fq(T)}`, (g) => drawYouSide(new Pen(g), ninja(0.7), { mode: "march", phase: (T * 3.2) % 1, stride: 1.2, expr: "grin" }));
        trail.children.forEach((d, i) => { d.position.set(3.0, y - 0.3 - i * 0.35, 0.7); d.scale.setScalar(1 - i * 0.1); });
        rings.forEach((r) => r.draw("none", () => undefined));
        c = { pos: [8.0, y - 0.6, 1.3], look: [2.95, y + 0.5, 0.8], focus: 5.1, cInf: 7 };
      } else {
        const x = -4 + (T - LAKE) * 5.0;
        side.mesh.position.set(x, -12, -6); side.mesh.quaternion.identity();
        side.draw(`${fq(T)}`, (g) => drawYouSide(new Pen(g), ninja(0.7), { mode: "march", phase: (T * 3.2) % 1, stride: 1.3, expr: "laugh" }));
        trail.children.forEach((d, i) => { d.position.set(x - 0.3 - i * 0.35, -11.2, -6.05); d.scale.setScalar(1 - i * 0.1); });
        rings.forEach((r, i) => { const at = LAKE + i * 0.25; r.mesh.position.set(-4 + (at - LAKE) * 5 + 0.2, -11.98, -6); r.draw(`${fq(T)}`, (g) => { const k = (T - at) / 0.9; if (k > 0 && k < 1) fxRing(new Pen(g), k); }); });
        c = { pos: [x - 1.2, -11.1, -2.6], look: [x + 0.6, -11.3, -6], focus: 3.8, cInf: 8 };
      }
      return c;
    },
  };
};

// ================================================================ the secret: a shrine at night, the shadow wolf behind you
export const secretSet = (mode: "secret" | "hero" | "control"): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop(mode === "control" ? "#1a0408" : "#070612", mode === "control" ? "#5a0a14" : "#1a1430"));
  const floor = new THREE.Mesh(new THREE.CircleGeometry(10, 48), toon(mode === "control" ? "#3a1218" : "#2a2238")); floor.rotation.x = -Math.PI / 2; root.add(floor);
  for (let i = 0; i < 8; i++) { const a = -Math.PI * 0.85 + (i / 7) * Math.PI * 0.7 - Math.PI * 0.15; root.add(box(0.35, 5, 0.35, toon("#6a2a2a"), Math.cos(a) * 5, 0, Math.sin(a) * 5)); }
  const candles = new THREE.Group();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2, r = 1.8;
    const cd = box(0.06, 0.25, 0.06, toon("#f4efe4"), Math.cos(a) * r, 0, Math.sin(a) * r - 0.2);
    const fl = glowDisc(0.25, "#ffb03a"); fl.position.set(Math.cos(a) * r, 0.33, Math.sin(a) * r - 0.2); (fl.material as THREE.MeshBasicMaterial).color.set("#ffb03a").multiplyScalar(2);
    candles.add(cd, fl);
  }
  if (mode === "secret") root.add(candles);
  const cl = new THREE.PointLight("#ffb03a", mode === "secret" ? 6 : 0, 6, 1.5); cl.position.set(0, 0.8, 0.6);
  lights(root, mode === "control" ? "#ff5a4a" : "#8a7aff", 0.8, mode === "control" ? "#5a1a1a" : "#3a3a7a", "#050308", 0.6, [-2, 5, 4]);
  const wolf = new Card(7.5, { dw: 1000, dh: 1000, ax: 500, ay: 1000, res: 0.6 });
  wolf.mesh.position.set(0, -0.6, -3.2);
  const elder = charCard(); elder.mesh.position.set(-1.6, 0, -0.6);
  const you_ = youCard(); you_.mesh.position.set(0, 0, 0.2);
  const ring = fxCard(2.6); ring.mesh.position.set(0, 1.4, 0.3);
  const pool = glowDisc(3.0, BLUE, true); pool.position.y = 0.02;
  root.add(cl, wolf.mesh, you_.mesh, blob(0.9, 0.3, 0.4), ring.mesh, pool);
  if (mode === "secret") root.add(elder.mesh);
  const WOLF = 29.6, SEAL = 30.6, HERO = 33.1, LOSE = 47.0, TAKE = 48.25;
  const ELDER: Outfit = { jacket: "#8a3a3a", pants: "#3b2a2a", boots: "#2a1a1a", hat: "hair", hair: "#e8e8f0", skin: SKINS[1], build: "stout", moustache: "#e8e8f0" };
  return {
    root, light: "golden", bg: "#070612",
    update: (t, T) => {
      let k = 0.5, col = BLUE, wolfA = 0, eyes = 0, seal = 0, expr: FrontOpts["expr"] = "neutral", flare = 0, rage = 0, look = 0;
      if (mode === "secret") {
        wolfA = ease(ramp(T, WOLF - 0.2, WOLF + 0.8)); eyes = ramp(T, WOLF + 0.5, WOLF + 0.8); seal = ramp(T, SEAL, SEAL + 0.4);
        expr = T > WOLF ? "shock" : "neutral"; k = 0.3; look = T < 28.4 ? -0.7 : 0;
      } else if (mode === "hero") {
        k = 0.85 + 0.15 * ramp(T, HERO, HERO + 0.2); wolfA = 0.55; eyes = 0.6; seal = 0.8; expr = "grin";
        flare = T > HERO ? Math.exp(-(T - HERO) * 5) : 0;
      } else {
        const lose = ramp(T, LOSE, TAKE);
        col = lose > 0.5 ? RED : BLUE; k = 0.6 + 0.4 * lose; wolfA = 0.3 + 0.7 * ease(ramp(T, LOSE - 0.6, TAKE)); eyes = ramp(T, TAKE - 0.1, TAKE + 0.2);
        seal = 1; expr = T > TAKE ? "stern" : "pained"; rage = ramp(T, LOSE, TAKE + 0.3); flare = T > TAKE ? Math.exp(-(T - TAKE) * 4) : 0;
      }
      drawYouCard(you_, T, { k, col, seal, opts: { expr, look, headTilt: mode === "hero" ? -6 : -3 } });
      wolf.draw(`${fq(T)}|${wolfA.toFixed(2)}`, (g) => drawWolf(g, T, eyes, wolfA));
      wolf.tint(1, 1, 1);
      if (mode === "control") wolf.mesh.scale.setScalar(1 + 0.25 * ease(ramp(T, LOSE, TAKE + 0.5)));
      elder.draw(`${T > WOLF ? 1 : 0}`, (g) => bodyFront(new Pen(g), ELDER, { mode: "stand", expr: T > WOLF ? "nervous" : "stern", look: 0.6, seed: 9 }));
      ring.draw(`${fq(T)}`, (g) => { const r = (T - (mode === "hero" ? HERO : TAKE)) / 0.6; if (flare > 0 && r > 0 && r < 1) fxRing(new Pen(g), r); });
      ring.tint(...((col === RED ? [2.2, 0.8, 0.7] : [1.0, 1.8, 2.2]) as [number, number, number]));
      (pool.material as THREE.MeshBasicMaterial).color.set(col).multiplyScalar(0.9 * k + 1.5 * flare);
      let c: Cam2;
      if (mode === "secret") c = T < WOLF - 0.3 ? camLerp({ pos: [0.8, 1.4, 3.6], look: [-0.5, 1.2, 0], focus: 3.6, cInf: 8 }, { pos: [0.6, 1.4, 3.2], look: [-0.4, 1.2, 0], focus: 3.2, cInf: 8 }, ease((T - 26.92) / 2.4))
        : camLerp({ pos: [0, 1.0, 3.4], look: [0, 1.8, -1], focus: 3.2, cInf: 8 }, { pos: [0, 0.8, 4.6], look: [0, 2.2, -1], focus: 4.4, cInf: 6 }, ease((T - WOLF) / 2.6));
      else if (mode === "hero") c = camLerp({ pos: [0.5, 0.45, 3.4], look: [0, 1.6, 0], roll: -2, focus: 3.3, cInf: 8 }, { pos: [0.35, 0.5, 2.8], look: [0, 1.7, 0], roll: -5, focus: 2.8, cInf: 10 }, ease((T - 32.26) / 2.32));
      else c = camLerp({ pos: [0, 1.3, 2.6], look: [0, 1.3, 0], focus: 2.6, cInf: 12 }, { pos: [0, 0.9, 5.4], look: [0, 2.2, -1], focus: 5.0, cInf: 6 }, ease(ramp(T, 46.6, TAKE + 0.4)));
      c = shake(c, T, mode === "hero" ? HERO : mode === "control" ? TAKE : WOLF, 0.06, 0.6);
      c.rage = rage;
      return c;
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
  const C = 34.58;
  return {
    root, light: "golden", bg: "#1e0b18",
    update: (t, T) => {
      const fr = Math.floor((T - C) * 30);
      drawYouCard(you_, T, { k: fr < 18 ? 1 : 0.3, flicker: fr < 18 ? fr : undefined, opts: { expr: "shock", headTilt: 0 } });
      ring.draw(`${fq(T)}`, (g) => { const k = (T - C) / 0.5; if (k > 0 && k < 1) fxRing(new Pen(g), k); });
      const sh = fr < 7 ? Math.sin(fr * 2.6) * 0.05 * (1 - fr / 7) : 0;
      const c: Cam2 = camLerp({ pos: [0, 1.42, 1.35], look: [0, 1.22, 0], focus: 1.35, cInf: 16 }, { pos: [0, 1.42, 1.05], look: [0, 1.22, 0], focus: 1.05, cInf: 16 }, ease((T - C) / 2));
      c.pos[0] += sh; c.roll = sh * 60;
      return c;
    },
  };
};

// ================================================================ enemies: masked rival ninjas on the night rooftops
export const enemySet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#05060f", "#1a2040"));
  const moon = new THREE.Mesh(new THREE.CircleGeometry(4, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe8c8").multiplyScalar(1.3), fog: false }));
  moon.position.set(8, 16, -60); root.add(moon);
  const mg = glowDisc(20, "#ffe8c8"); mg.position.copy(moon.position); root.add(mg);
  village(root, -6, true);
  // a ring of rooftops around you
  const roofs: [number, number, number][] = [[-1.5, -3.4, 0.8], [1.6, -3.8, 1.5], [-2.6, -7, 2.8], [2.7, -7.5, 2.2], [0.2, -10, 4.0], [-0.4, -13, 5.4]];
  for (const [x, z, y] of roofs) { root.add(box(2.4, 0.3, 2.4, toon("#3a4a6a"), x, y - 0.3, z)); root.add(box(2.0, 6 + y, 2.0, wallMat, x, -6.3, z)); }
  root.add(box(3, 0.3, 3, toon("#6a3a3a"), 0, -0.3, 0), box(2.6, 5.7, 2.6, wallMat, 0, -6, 0));
  lights(root, "#8aa0ff", 1.0, "#3a4a8a", "#05060f", 0.7, [4, 6, 2]);
  const rivals = roofs.map(() => new Card(YOU_W, { res: 1.0 }));
  const glows = roofs.map((_, i) => { const g = glowDisc(2.4, RIVAL_COL[i]); return g; });
  rivals.forEach((r, i) => { const [x, z, y] = roofs[i]; r.mesh.position.set(x, y, z); glows[i].position.set(x, y + 1.0, z - 0.2); root.add(glows[i], r.mesh); });
  const you_ = youCard();
  root.add(you_.mesh, blob(0.9, 0.3, 0.4));
  const ARRIVE = 37.95, ENEMIES = 39.5, REV = 40.56, WANT = 41.7;
  return {
    root, light: "golden", bg: "#05060f",
    update: (t, T) => {
      drawYouCard(you_, T, { k: 0.4, seal: T > WANT ? 0.9 : 0, opts: { expr: T > ENEMIES ? "nervous" : "neutral", look: Math.sin(T * 1.3) * 0.8 } });
      rivals.forEach((r, i) => {
        const at = ARRIVE + i * 0.18, on = ease(ramp(T, at, at + 0.25));
        r.mesh.visible = on > 0; r.mesh.scale.setScalar(Math.max(0.01, on));
        const col = RIVAL_COL[i];
        r.draw(`${T > WANT ? 1 : 0}`, (g) => {
          drawYouAura(g, { ...RIVAL, eyeGlow: col, glow: 1 }, { mode: "stand", expr: "stern", headTilt: -3, seed: 80 + i } as FrontOpts, { color: col, t: i, k: 0.7 });
          drawHeadband(g, HB.cx, HB.y + 4, HB.w, "#3a3a46", true);
          drawMask(g, 292, 336, 190, "#22242e");
        });
        (glows[i].material as THREE.MeshBasicMaterial).color.set(col).multiplyScalar(0.5 * on);
      });
      let c: Cam2;
      if (T < REV) { const a = (T - 36.56) * 0.12 - 0.15; c = { pos: [Math.sin(a) * 5.2, 2.0, Math.cos(a) * 5.2], look: [0, 1.5, -2.5], focus: 5.2, cInf: 4 }; }
      else c = camLerp({ pos: [0.9, 6.0, 4.2], look: [0, 1.0, -3], focus: 7.0, cInf: 4 }, { pos: [0.7, 5.4, 3.6], look: [0, 1.0, -3], focus: 6.4, cInf: 4 }, ease((T - REV) / 2.72));
      rivals.forEach((r) => { r.mesh.lookAt(c.pos[0], r.mesh.position.y, c.pos[2]); });
      return c;
    },
  };
};

// ================================================================ every mission could be your last: the forest ambush
export const missionSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#0a1210", "#2a3a30"));
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), toon("#2a3a2a")); gnd.rotation.x = -Math.PI / 2; root.add(gnd);
  for (let i = 0; i < 30; i++) {
    const p = new Card(3 + hash(i, 1) * 2, { dw: 300, dh: 600, ax: 150, ay: 590, res: 0.4 }); p.draw("p", (g) => drawPine(g, "#1a2e22"));
    p.mesh.position.set((hash(i, 2) - 0.5) * 18, 0, -2 - hash(i, 3) * 16); root.add(p.mesh);
  }
  lights(root, "#9ac0b0", 1.0, "#3a5a4a", "#050805", 0.7, [3, 6, 2]);
  const stars = Array.from({ length: 9 }, () => new Card(0.32, { dw: 200, dh: 200, ax: 100, ay: 100, res: 0.8 }));
  stars.forEach((s) => root.add(s.mesh));
  const you_ = youCard(); you_.mesh.position.set(0, 0, 0);
  root.add(you_.mesh, blob(0.9, 0.3, 0.3));
  const LAST = 44.95;
  return {
    root, light: "golden", bg: "#0a1210",
    update: (t, T) => {
      const dodge = Math.sin((T - 43.28) * 9) * 0.25 * (1 - ramp(T, LAST - 0.3, LAST));
      you_.mesh.position.x = dodge; you_.mesh.rotation.z = -dodge * 0.4;
      drawYouCard(you_, T, { k: 0.35, opts: { expr: T > LAST ? "shock" : "nervous", look: dodge * 3, headTilt: -3 } });
      stars.forEach((s, i) => {
        const at = 43.3 + i * 0.17, u = (T - at) / 0.5;
        // flying past you from the dark, the last one stops right in front of the lens
        const last = i === stars.length - 1;
        const from = new THREE.Vector3((hash(i, 1) - 0.5) * 8, 0.6 + hash(i, 2) * 1.6, -9), to = last ? new THREE.Vector3(0.05, 1.42, 1.7) : new THREE.Vector3((hash(i, 3) - 0.5) * 3, 0.5 + hash(i, 4) * 1.6, 5);
        const k = last ? ease(Math.min(1, Math.max(0, (T - (LAST - 0.35)) / 0.35))) : Math.max(0, Math.min(1, u));
        s.mesh.visible = last ? T > LAST - 0.35 : u > 0 && u < 1;
        s.mesh.position.lerpVectors(last ? new THREE.Vector3(0.6, 1.6, -6) : from, to, k);
        const spin = last && k >= 1 ? 0 : T * 25;
        s.draw(`${Math.round(spin * 4) % 16}`, (g) => drawStar(g, spin));
      });
      const c: Cam2 = camLerp({ pos: [0, 1.4, 3.6], look: [0, 1.25, 0], focus: 3.6, cInf: 8 }, { pos: [0, 1.42, 2.6], look: [0, 1.4, 0], focus: T > LAST ? 1.0 : 2.6, cInf: 10 }, ease((T - 43.28) / 2.76));
      return shake(c, T, LAST, 0.03, 0.3);
    },
  };
};
