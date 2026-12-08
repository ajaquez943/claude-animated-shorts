// Sets for "What If You Lived in a Pirate World?" (Crazy Theory #4). Times are video seconds matched to captions.json.
// Built on the detailed pirate kit (../pirate-test/scene.ts: ship, ocean, sea monster) and the shared engine (../no-pain).
import * as THREE from "three";
import { Card, Cam, backdrop as kitBackdrop, blob, box, camLerp, ease, glowDisc, hash, lerp, paint, ramp, toon } from "../no-pain/kit";
import { NOINK } from "../no-pain/ink";
import { YOU, drawYouAura } from "../no-pain/mascot";
import { FrontOpts, Outfit, Pen, SKINS, bodyFront, fxPuff, fxRing, fxSplash } from "../no-pain/toon";
import { drawWord } from "../no-pain/props";
import { drawBolt } from "../stop-time/props";
import { DAY_SEA, LOOK, DECK, PIRATE, STORM, STORM_SEA, SeaPal, buildShip, drawBandana, ocean, pirateScene, tube, waveH } from "../pirate-test/scene";
// vivid anime look: deep saturated day skies
const DAY_TOPS = new Set(["#4aa0e8", "#3a90e0", "#5a9ae0"]);
const backdrop = (top: string, bottom: string, size?: number) =>
  LOOK.vivid > 0 && DAY_TOPS.has(top) ? kitBackdrop("#0650d8", "#9fe0ff", size) : kitBackdrop(top, bottom, size);
import { drawBeard, drawGust, drawPalmTop, drawParrot, drawPoster, drawTricorn, holdCompass, holdMap, holdPearl, holdSword } from "./props";

export type Cam2 = Cam & { flash?: number };
export type Set2 = { root: THREE.Object3D; update: (t: number, T: number) => Cam2; light: "day" | "golden"; bg: string; fog?: THREE.Fog | null };
const fq = (T: number) => Math.round(T * 30);
const noink = <T extends THREE.Object3D>(o: T) => { o.traverse((c) => c.layers.set(NOINK)); return o; };
const DUSK_SEA: SeaPal = { deep: "#1c1f48", mid: "#3a3f78", crest: "#b886a8", foam: 0.6 };
const NIGHT_SEA: SeaPal = { deep: "#081428", mid: "#12305a", crest: "#2a5a88", foam: 0.8 };
const CALM_SEA: SeaPal = { deep: "#5a7a90", mid: "#7a9ab0", crest: "#9ab8c8", foam: 2 };
const SUNSET_SEA: SeaPal = { deep: "#2a2a5a", mid: "#6a4a7a", crest: "#ffae6a", foam: 0.55 };

// ---------------------------------------------------------------- you in a captain's coat
const COAT: Outfit = { ...YOU, jacket: "#6a2230", shirt: "#e8e0d0" };
const youCard = () => new Card(1.05, { res: 1.5 });
type YO = { k: number; opts?: FrontOpts; flicker?: number; extra?: (g: CanvasRenderingContext2D) => void };
const drawYou = (c: Card, T: number, o: YO) => c.draw(`${fq(T)}|${o.k.toFixed(3)}|${JSON.stringify(o.opts ?? {})}|${o.flicker}`, (g) => {
  const kk = o.flicker !== undefined ? o.k * [1, 0.15, 0.9, 0, 0.7, 0.1][o.flicker % 6] : o.k;
  drawYouAura(g, { ...COAT, eyeGlow: STORM, glow: kk }, { mode: "stand", expr: "neutral", headTilt: -3, seed: 42, ...(o.opts ?? {}) }, { color: STORM, t: T, k: kk });
  o.extra?.(g);
});
const lights = (root: THREE.Object3D, key: THREE.ColorRepresentation, keyI: number, sky: string, ground: string, hemiI: number, dir: [number, number, number]) => {
  const d = new THREE.DirectionalLight(key, keyI); d.position.set(...dir); const h = new THREE.HemisphereLight(sky, ground, hemiI); root.add(d, h); return { d, h };
};
const fxCard = (w: number) => new Card(w, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true });
const shake = (c: Cam2, T: number, at: number, amp = 0.06, dur = 0.4) => { const k = T > at && T < at + dur ? 1 - (T - at) / dur : 0; c.pos[0] += Math.sin(T * 90) * amp * k; c.pos[1] += Math.cos(T * 77) * amp * k; return c; };
/** ship riding the swell: returns its bob height */
const ride = (ship: THREE.Object3D, x: number, z: number, T: number, amp: number, yaw = 0) => {
  const h0 = waveH(x, z, T, amp), hb = waveH(x + Math.sin(yaw) * 4, z + Math.cos(yaw) * 4, T, amp), hs = waveH(x - Math.sin(yaw) * 4, z - Math.cos(yaw) * 4, T, amp);
  const hp = waveH(x + Math.cos(yaw) * 1.5, z - Math.sin(yaw) * 1.5, T, amp), hq = waveH(x - Math.cos(yaw) * 1.5, z + Math.sin(yaw) * 1.5, T, amp);
  ship.position.set(x, h0 * 0.8 - 0.45, z); ship.rotation.set(-(hb - hs) * 0.07, yaw, (hp - hq) * 0.18); return ship.position.y;
};
const stars = (root: THREE.Object3D, n = 140) => { for (let i = 0; i < n; i++) { const s = glowDisc(0.4 + hash(i, 3) * 0.5, "#ffffff"); s.position.set((hash(i, 1) - 0.5) * 220, 12 + hash(i, 2) * 70, -100); root.add(s); } };
const cloudLayer = (root: THREE.Object3D, col: [string, string], n = 10, y = 20, z = -70) => {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const c = new Card(30 + hash(i, 1) * 20, { dw: 600, dh: 300, ax: 300, ay: 150, soft: true, res: 0.4 });
    c.draw("c", (gg) => { for (let k = 0; k < 10; k++) { const x = 80 + hash(i * 9 + k, 2) * 440, yy = 110 + hash(i * 9 + k, 3) * 90, r = 50 + hash(i * 9 + k, 4) * 70;
      const gr = gg.createRadialGradient(x, yy - r * 0.3, 0, x, yy, r); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]); gg.fillStyle = gr; gg.beginPath(); gg.arc(x, yy, r, 0, Math.PI * 2); gg.fill(); } });
    c.mesh.position.set(-80 + i * 17 + hash(i, 5) * 8, y + hash(i, 6) * 10, z - hash(i, 7) * 20); g.add(c.mesh);
  }
  root.add(g); return g;
};
const townsfolk = (i: number): Outfit => [PIRATE[0], PIRATE[1], { jacket: "#4a6a3a", pants: "#3a3046", boots: "#2a1a10", hat: "hair", hair: "#c9a04a", skin: SKINS[2] }, { jacket: "#8a6a3a", pants: "#2a2c36", boots: "#2a1a10", hat: "hair", hair: "#1d1b2b", skin: SKINS[3], build: "stout" as const }][i % 4];

// ================================================================ hook: a pirate port at dusk
export const portSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#1c1840", "#ff9a6a"));
  stars(root, 40);
  const sun = glowDisc(30, "#ffb07a"); sun.position.set(-20, 6, -95); (sun.material as THREE.MeshBasicMaterial).color.set("#ffb07a").multiplyScalar(1.2); root.add(sun);
  cloudLayer(root, ["rgba(255,170,150,0.9)", "rgba(120,80,130,0)"], 9, 16);
  const sea = ocean(0.25, DUSK_SEA); root.add(sea.mesh);
  // dock: planks on posts, running out to the ship
  const plank = paint(256, 256, (g, w, h) => { g.fillStyle = "#8a6440"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(40,20,10,0.6)"; for (let i = 0; i < 8; i++) g.fillRect(0, (i / 8) * h, w, 3); }, 1, 8);
  root.add(box(2.4, 0.18, 22, toon("#ffffff", plank), 0, 0.85, -3));
  for (let i = 0; i < 12; i++) for (const x of [-1.15, 1.15]) root.add(box(0.18, 2.2, 0.18, toon("#5a3820"), x, -1.3, 7 - i * 1.9));
  // a ship moored alongside + one out in the bay
  const s1 = buildShip(); s1.ship.rotation.y = 0; root.add(s1.ship);
  const s2 = buildShip({ cloth: "#d8c8a8", mark: "none" }); s2.ship.scale.setScalar(0.8); root.add(s2.ship);
  // the town along the shore: houses, a lighthouse, lanterns
  const shore = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), toon("#5a5040")); shore.rotation.x = -Math.PI / 2; shore.position.set(0, 0.8, -28); root.add(shore);
  const walls = ["#e8d8b8", "#d8b898", "#c8d0d8", "#e0c8a0"], roofs = ["#8a3a2a", "#3a4a6a", "#6a4a2a"];
  for (let i = 0; i < 22; i++) {
    const w = 2 + hash(i, 1) * 1.5, hh = 2 + hash(i, 2) * 3, x = -26 + i * 2.6, z = -16 - hash(i, 3) * 6;
    root.add(box(w, hh, w, toon(walls[i % 4]), x, 0.8, z));
    const r = new THREE.Mesh(new THREE.ConeGeometry(w * 0.8, 1.2, 4), toon(roofs[i % 3])); r.rotation.y = Math.PI / 4; r.position.set(x, 0.8 + hh + 0.6, z); root.add(r);
    for (let k = 0; k < 2; k++) { const win = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffc46a").multiplyScalar(1.4) })); win.position.set(x - 0.4 + k * 0.8, 0.8 + hh * 0.6, z + w / 2 + 0.01); root.add(win); }
  }
  root.add(box(1.6, 9, 1.6, toon("#e8e0d8"), 14, 0.8, -18)); const beam = glowDisc(4, "#fff2c0"); beam.position.set(14, 10.4, -17); (beam.material as THREE.MeshBasicMaterial).color.set("#fff2c0").multiplyScalar(2); root.add(beam);
  for (let i = 0; i < 6; i++) { const l = glowDisc(0.8, "#ffb05a"); (l.material as THREE.MeshBasicMaterial).color.set("#ffb05a").multiplyScalar(1.6); l.position.set(i % 2 ? 1.25 : -1.25, 2.3, 6 - i * 3.5); root.add(l); root.add(box(0.08, 1.4, 0.08, toon("#3a2a1a"), i % 2 ? 1.25 : -1.25, 0.9, 6 - i * 3.5)); }
  // gulls
  const gulls = [0, 1, 2].map((i) => { const c = new Card(0.6, { dw: 200, dh: 120, ax: 100, ay: 60, res: 1 }); c.mesh.position.set(-2 + i * 2.5, 6 + i, -6 - i * 2); root.add(c.mesh); return c; });
  const you_ = youCard(); you_.mesh.position.set(0.2, 0.94, 4.2);
  const folks = [0, 1, 2, 3].map(() => new Card(1.0, { res: 1.1 })); folks.forEach((f) => root.add(f.mesh));
  root.add(you_.mesh, blob(0.8, 0.3, 0.3));
  const { d } = lights(root, "#ffb88a", 1.8, "#8a7ab8", "#2a2030", 1.0, [-6, 4, 2]); void d;
  return {
    root, light: "golden", bg: "#1c1840",
    update: (t, T) => {
      sea.update(T);
      ride(s1.ship, -3.4, -1, T, 0.25); s1.update(T);
      ride(s2.ship, 9, -12, T, 0.25, 0.6); s2.update(T);
      gulls.forEach((c, i) => { c.mesh.position.x = -2 + i * 2.5 + T * 0.8; c.draw(`${fq(T) % 12}`, (g) => { const p = new Pen(g); p.ol = 5; const w = Math.sin(T * 9 + i) * 30; p.line([[100, 62], [50, 50 - w], [10, 60 - w]], "#ffffff", 9); p.line([[100, 62], [150, 50 - w], [190, 60 - w]], "#ffffff", 9); p.ell(100, 64, 22, 12, "#ffffff"); }); });
      drawYou(you_, T, { k: 0, opts: { look: Math.sin(T * 0.9) * 0.8, expr: T > 3.4 ? "grin" : "smile" } });
      folks.forEach((f, i) => { const z = 2 - i * 3.2 + (i % 2 ? 1 : -1) * T * 0.6, x = i % 2 ? 0.6 : -0.5; f.mesh.position.set(x, 0.94, z);
        f.draw(`${fq(T)}`, (g) => { bodyFront(new Pen(g), townsfolk(i), { mode: "stroll", phase: T * 1.3 + i * 0.4, look: i % 2 ? 1 : -1, expr: "smile", seed: 100 + i }); if (i < 2) drawBandana(g, 300, 268, 230, i ? "#c0353a" : "#2f5a7a"); }); });
      const c = camLerp({ pos: [6, 9, 18], look: [0, 2, -2], fov: 50, focus: 20, cInf: 4 }, { pos: [1.4, 2.2, 8.4], look: [-0.4, 2.0, 2], fov: 45, focus: 4.6, cInf: 8 }, ease(T / 4.72));
      return c;
    },
  };
};

// ================================================================ the glowing pearl on the beach; storm power
export const beachSet = (): Set2 => {
  const root = new THREE.Group();
  const skyDay = backdrop("#4aa0e8", "#e8f6ff"), skyStorm = backdrop("#141a30", "#4a5a7a", 118);
  (skyStorm.material as THREE.MeshBasicMaterial).transparent = true; root.add(skyDay, skyStorm);
  const sea = ocean(0.3, DAY_SEA); sea.mesh.position.set(0, -0.15, -40); root.add(sea.mesh);
  const sandTex = paint(512, 512, (g, w, h) => { g.fillStyle = "#f0d8a0"; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = i % 2 ? "rgba(200,160,100,0.35)" : "rgba(255,240,210,0.5)"; g.fillRect(hash(i, 1) * w, hash(i, 2) * h, 3, 3); } }, 8, 8);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), toon("#ffffff", sandTex)); sand.rotation.x = -Math.PI / 2; sand.position.set(0, 0, 4); root.add(sand);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(80, 3), toon("#c8a870")); wet.rotation.x = -Math.PI / 2; wet.position.set(0, 0.005, -14.5); root.add(wet);
  // palms
  const palms: Card[] = [];
  for (let i = 0; i < 6; i++) {
    const x = (i % 2 ? 1 : -1) * (3 + i * 1.6), z = -2 - i * 1.5, hgt = 4 + hash(i, 1) * 2;
    const pts = [new THREE.Vector3(x, 0, z), new THREE.Vector3(x + 0.3 * (i % 2 ? -1 : 1), hgt * 0.5, z), new THREE.Vector3(x + 0.9 * (i % 2 ? -1 : 1), hgt, z)];
    root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.18, 8), toon("#8a6440")));
    const top = new Card(4, { dw: 600, dh: 400, ax: 300, ay: 200, res: 0.6 }); top.mesh.position.set(pts[2].x, hgt, z); root.add(top.mesh); palms.push(top);
  }
  for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 + hash(i, 1) * 0.6), toon("#8a8a8a")); r.position.set((hash(i, 2) - 0.5) * 20, 0.1, -6 - hash(i, 3) * 6); root.add(r); }
  // the shell and the pearl
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon("#f4c8c0")); shell.scale.set(1.3, 0.5, 1); shell.position.set(0.5, 0, 0.4); root.add(shell);
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#e8fbff").multiplyScalar(2.2) })); pearl.position.set(0.5, 0.1, 0.4); root.add(pearl);
  const pg = glowDisc(0.9, STORM); pg.position.copy(pearl.position); root.add(pg);
  const you_ = youCard(); root.add(you_.mesh, blob(0.8, 0.3, 0.3));
  const bolts = [0, 1, 2].map((i) => { const b = new Card(6, { dw: 400, dh: 1600, ax: 200, ay: 1590, res: 0.4, soft: true }); b.draw("b", (g) => drawBolt(g, 3 + i * 5)); b.tint(2.2, 2.3, 2.6); b.mesh.position.set([-6, 5, -2][i], 0, [-14, -12, -20][i]); root.add(b.mesh); return b; });
  const ring = fxCard(3); ring.mesh.position.set(0, 1.3, 0.2); root.add(ring.mesh);
  const swirl = fxCard(4); swirl.mesh.position.set(0, 1.4, -0.4); root.add(swirl.mesh);
  const { d, h } = lights(root, "#fff1d6", 2.4, "#dcecff", "#c8a870", 1.0, [3, 6, 4]);
  const TOUCH = 6.75, POWER = 8.65;
  return {
    root, light: "day", bg: "#4aa0e8",
    update: (t, T) => {
      sea.update(T, (x, z, h) => { const k = Math.min(1, Math.max(0, (z - 19) / 4)); return h * (1 - k) + Math.min(h, -0.1) * k; });
      const st = ease(ramp(T, POWER, POWER + 0.5));
      (skyStorm.material as THREE.MeshBasicMaterial).opacity = st;
      d.intensity = lerp(2.4, 0.9, st); h.intensity = lerp(1.0, 0.6, st); d.color.set(st > 0.5 ? "#9ab0e0" : "#fff1d6");
      palms.forEach((p, i) => p.draw(`${fq(T) % 30}|${st > 0.5 ? 1 : 0}`, (g) => drawPalmTop(g, T * (1 + st * 4) + i)));
      // walk up, crouch, pick it up, lift it, power
      const walk = ramp(T, 4.72, 6.2), pick = ramp(T, TOUCH - 0.3, TOUCH), lift = ease(ramp(T, TOUCH + 0.1, TOUCH + 0.6));
      you_.mesh.position.set(lerp(-1.8, 0.3, walk), 0, 0.2);
      const held = T > TOUCH;
      pearl.visible = !held; pg.visible = !held || false; shell.visible = true;
      (pg.material as THREE.MeshBasicMaterial).color.set(STORM).multiplyScalar(1.2 + 0.4 * Math.sin(T * 6));
      drawYou(you_, T, { k: held ? 0.15 + 0.85 * st : 0, opts: { mode: walk < 1 ? "stroll" : "stand", phase: T * 1.4, expr: st > 0 ? "grin" : held ? "shock" : "smile", look: walk < 1 ? 1 : 0, headTilt: pick > 0 && !held ? 8 : -3,
        prop: held ? ["hold", holdPearl, 0.35 + 0.5 * lift] : null } });
      you_.mesh.scale.y = 1 - 0.1 * pick * (held ? 1 - lift : 1);
      bolts.forEach((b, i) => { const at = POWER + 0.1 + i * 0.25; b.mesh.visible = T > at && T < at + 0.12 || (T > at + 0.6 && T < at + 0.68); });
      ring.draw(`${fq(T)}`, (g) => { const r = (T - POWER) / 0.6; if (r > 0 && r < 1) fxRing(new Pen(g), r); }); ring.tint(1.2, 1.8, 2.2);
      swirl.draw(`${fq(T)}`, (g) => { if (st > 0) drawGust(g, T, st); }); swirl.mesh.rotation.z = T * 0.6;
      let c: Cam2 = T < TOUCH + 0.4 ? camLerp({ pos: [0.6, 1.0, 4.6], look: [0, 0.6, 0], focus: 4.4, cInf: 6 }, { pos: [0.6, 0.55, 2.0], look: [0.4, 0.4, 0.3], focus: 1.7, cInf: 12 }, ease((T - 4.72) / 2.3))
        : camLerp({ pos: [0.5, 0.9, 3.2], look: [0.2, 1.3, 0], focus: 3.2, cInf: 8 }, { pos: [0.4, 0.5, 4.2], look: [0.2, 1.8, 0], focus: 4.2, cInf: 6 }, ease((T - TOUCH - 0.4) / 2.6));
      c = shake(c, T, POWER, 0.07, 0.6);
      c.flash = bolts.some((b) => b.mesh.visible) ? 0.35 : 0;
      return c;
    },
  };
};

// ================================================================ the tiny boat blasted by your own wind
export const boatSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#3a90e0", "#e8f6ff"));
  cloudLayer(root, ["rgba(255,255,255,0.95)", "rgba(230,240,255,0)"], 12, 14);
  const sea = ocean(0.55, DAY_SEA); root.add(sea.mesh);
  const boat = new THREE.Group();
  const hullG = new THREE.CylinderGeometry(0.75, 0.75, 2.6, 16, 1, true, Math.PI / 2, Math.PI); hullG.rotateX(Math.PI / 2);
  const bh = new THREE.Mesh(hullG, toon("#8a5a34", undefined, { side: THREE.DoubleSide })); bh.scale.set(1, 0.6, 1); bh.position.y = 0.45; boat.add(bh);
  boat.add(box(1.4, 0.06, 0.3, toon("#6a4428"), 0, 0.35, 0.3), box(1.4, 0.06, 0.3, toon("#6a4428"), 0, 0.35, -0.6));
  const prow = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 4), toon("#8a5a34")); prow.rotation.x = Math.PI / 2; prow.position.set(0, 0.3, 1.6); prow.scale.y = 1; boat.add(prow);
  root.add(boat);
  const you_ = youCard(); you_.mesh.position.set(0, 0.35, -0.2); boat.add(you_.mesh);
  const gust = new Card(3.2, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true, res: 0.8 }); root.add(gust.mesh);
  const wake = new THREE.Group(); for (let i = 0; i < 40; i++) { const w = glowDisc(0.5 + hash(i, 1) * 0.6, "#ffffff", true); (w.material as THREE.MeshBasicMaterial).color.set("#ffffff").multiplyScalar(0.8); wake.add(w); } root.add(wake);
  const spray = new THREE.Group(); for (let i = 0; i < 30; i++) { const w = glowDisc(0.25 + hash(i, 1) * 0.3, "#ffffff"); (w.material as THREE.MeshBasicMaterial).color.set("#e8f8ff").multiplyScalar(0.9); spray.add(w); } root.add(noink(spray));
  for (let i = 0; i < 4; i++) { const isl = new THREE.Mesh(new THREE.SphereGeometry(5 + hash(i, 1) * 4, 16, 10), toon("#4f9a4a")); isl.scale.y = 0.4; isl.position.set(-30 + i * 22, -1, -60 - hash(i, 2) * 20); root.add(isl); }
  lights(root, "#fff1d6", 2.4, "#dcecff", "#2a6a9a", 1.0, [3, 6, 4]);
  return {
    root, light: "day", bg: "#3a90e0",
    update: (t, T) => {
      const bz = (T - 10.12) * 9, by = waveH(0, bz, T, 0.55) * 0.9 - 0.25;
      sea.update(T, (x, z, h) => { const d = Math.hypot(x / 1.3, (z - bz) / 2.2); return d < 1 ? Math.min(h, by - 0.3) : d < 1.6 ? Math.min(h, by - 0.3 + (d - 1) * 2) : h; });
      const x = 0, z = (T - 10.12) * 9;
      const h = waveH(x, z, T, 0.55); boat.position.set(x, h * 0.9 - 0.25, z); boat.rotation.set(-0.12 + Math.sin(T * 3) * 0.05, 0, Math.sin(T * 2.3) * 0.06);
      drawYou(you_, T, { k: 0.8, opts: { expr: "laugh", look: -0.6, headTilt: -8, prop: ["hold", () => undefined, 0.95], wave: undefined } });
      you_.mesh.rotation.y = Math.PI * 0.5; // side-on to the camera, arm back
      gust.mesh.position.set(0.0, 1.6 + boat.position.y, z - 2.2); gust.mesh.rotation.y = Math.PI / 2;
      gust.draw(`${fq(T)}`, (g) => drawGust(g, T * 1.5, 1)); gust.tint(1.3, 1.6, 1.9);
      wake.children.forEach((w, i) => { const k = ((T * 2 + hash(i, 1)) % 1); w.position.set((hash(i, 2) - 0.5) * (0.6 + k * 3), waveH(0, z - k * 9, T, 0.55) + 0.02, z - 1.3 - k * 9); (w as THREE.Mesh).scale.setScalar(0.5 + k * 1.2); ((w as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 1 - k; });
      spray.children.forEach((w, i) => { const k = ((T * 2.5 + hash(i, 3)) % 1); w.position.set((hash(i, 4) - 0.5) * 2.4 * (0.5 + k), boat.position.y + 0.4 + k * 1.2 - k * k * 1.4, z + 1.7 - k * 1.5); (w as THREE.Mesh).scale.setScalar(1 - k); });
      const c = camLerp({ pos: [7.5, 2.4, z + 4.5], look: [0, 1.0, z - 0.3], fov: 42, focus: 8.6, cInf: 5 }, { pos: [6.2, 1.9, z + 2.0], look: [0, 1.1, z], fov: 42, focus: 6.5, cInf: 6 }, ease((T - 10.12) / 4.3));
      return c;
    },
  };
};

// ================================================================ beat the captain, take his ship
const CAPTAIN: Outfit = { jacket: "#8a2a2a", shirt: "#e8d8b8", pants: "#2a2230", boots: "#1a1210", hat: "hair", hair: "#3a2216", skin: SKINS[1], build: "stout", buttons: "#e0b040", belt: "#3a2216" };
export const captainSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#5a9ae0", "#f2e6d0"));
  cloudLayer(root, ["rgba(255,255,255,0.95)", "rgba(230,240,255,0)"], 10, 16);
  const sea = ocean(0.35, DAY_SEA); root.add(sea.mesh);
  const sh = buildShip({ cloth: "#4a3a44", mark: "skull", hull: "#6a5a5a" }); root.add(sh.ship);
  const you_ = youCard(); you_.mesh.position.set(0.5, DECK, 2.6); sh.ship.add(you_.mesh);
  const cap = new Card(1.25, { res: 1.3 }); sh.ship.add(cap.mesh);
  const goons = [0, 1].map(() => new Card(1.0, { res: 1.1 })); goons[0].mesh.position.set(-1.0, DECK, 0.3); goons[1].mesh.position.set(1.1, DECK, -0.4); goons.forEach((g) => sh.ship.add(g.mesh));
  const splash = new Card(3, { dw: 600, dh: 600, ax: 300, ay: 500, soft: true }); root.add(splash.mesh);
  const boltMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#e8f8ff").multiplyScalar(4) });
  const bolt = tube(24, 6, 0.06, 0.04, boltMat); root.add(noink(bolt.mesh));
  const word = fxCard(2.0); root.add(word.mesh);
  lights(root, "#fff1d6", 2.4, "#dcecff", "#2a6a9a", 1.0, [3, 6, 4]);
  const PUNCH = 15.35, FLAG = 16.95;
  const tmp = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  return {
    root, light: "day", bg: "#5a9ae0",
    update: (t, T) => {
      sea.update(T); ride(sh.ship, 0, 0, T, 0.35); sh.update(T);
      if (T > FLAG && !(sh as unknown as { _f?: boolean })._f) { sh.setFlag("storm"); (sh as unknown as { _f?: boolean })._f = true; }
      const fly = ease(ramp(T, PUNCH + 0.05, PUNCH + 1.1));
      // captain: stands at mid-deck, then flies over the rail into the sea
      const cx = lerp(0.5, 6.5, fly), cy = DECK + Math.sin(fly * Math.PI) * 3 - fly * fly * 3.4, cz = lerp(0.2, -1.5, fly);
      cap.mesh.position.set(cx, cy, cz); cap.mesh.rotation.z = -fly * 5;
      cap.draw(`${T > PUNCH ? 1 : 0}|${fq(T) % 2}`, (g) => { bodyFront(new Pen(g), CAPTAIN, { mode: T > PUNCH ? "fall" : "stand", expr: T > PUNCH ? "dazed" : "stern", seed: 7, prop: T < PUNCH ? ["hold", holdSword, 0.7] : null }); drawBeard(g, 300, 368, 150); drawTricorn(g, 300, 252, 240); });
      cap.mesh.visible = !(fly >= 1);
      const reach = ease(ramp(T, PUNCH - 0.25, PUNCH));
      drawYou(you_, T, { k: 0.5 + 0.5 * Math.exp(-Math.max(0, T - PUNCH) * 3) * (T > PUNCH ? 1 : 0), opts: { expr: T > FLAG ? "grin" : T > PUNCH ? "laugh" : "stern", look: -0.6, prop: ["hold", () => undefined, 0.3 + 0.6 * reach] } });
      goons.forEach((gg, i) => gg.draw(`${T > PUNCH ? 1 : 0}`, (g) => { bodyFront(new Pen(g), PIRATE[i], { mode: "stand", expr: T > PUNCH ? "shock" : "stern", look: i ? -0.7 : 0.7, seed: 110 + i, prop: T < PUNCH ? ["hold", holdSword, 0.6] : null }); drawBandana(g, 300, 268, 230, "#3a3038"); }));
      // the hit: a short bolt from your fist to the captain
      const on = T > PUNCH - 0.03 && T < PUNCH + 0.25; bolt.mesh.visible = on;
      if (on) { you_.mesh.updateWorldMatrix(true, false); a.set(0.33, 1.4, 0.05).applyMatrix4(you_.mesh.matrixWorld); cap.mesh.updateWorldMatrix(true, false); b.set(0, 1.0, 0).applyMatrix4(cap.mesh.matrixWorld);
        const s = Math.floor(T * 30), pts: THREE.Vector3[] = []; for (let i = 0; i <= 8; i++) { tmp.lerpVectors(a, b, i / 8); pts.push(tmp.clone().add(new THREE.Vector3((hash(s, i) - 0.5) * 0.3 * (i % 8 ? 1 : 0), (hash(s, i + 9) - 0.5) * 0.3 * (i % 8 ? 1 : 0), 0))); } bolt.set(pts); }
      const sp = ramp(T, PUNCH + 1.1, PUNCH + 2.0); splash.mesh.position.set(sh.ship.position.x + 6.5, 0, sh.ship.position.z - 1.5); splash.mesh.visible = sp > 0 && sp < 1;
      splash.draw(`${fq(T)}`, (g) => { if (sp > 0 && sp < 1) fxSplash(new Pen(g), sp); });
      word.mesh.position.set(0.2, DECK + 3.0 + sh.ship.position.y, 1.5);
      word.draw(`${fq(T)}`, (g) => { drawWord(g, "WHAM!", 300, 300, (T - PUNCH) / 0.8, 100, STORM); drawWord(g, "MINE.", 300, 300, (T - FLAG - 0.1) / 0.9, 100, "#ffcf4d"); });
      let c: Cam2 = T < FLAG - 0.3 ? camLerp({ pos: [4.6, DECK + 1.6, 6.0], look: [0.6, DECK + 1.0, 1.2], fov: 46, focus: 6.4, cInf: 6 }, { pos: [4.2, DECK + 1.5, 5.4], look: [1.2, DECK + 1.2, 1.0], fov: 48, focus: 5.6, cInf: 6 }, ease((T - 14.44) / 2.4))
        : camLerp({ pos: [2.0, DECK + 1.0, 6.4], look: [0, 5.5, 1.0], fov: 52, focus: 5.5, cInf: 5 }, { pos: [1.6, DECK + 0.9, 6.0], look: [0, 6.5, 1.0], fov: 52, focus: 5.5, cInf: 5 }, ease((T - FLAG + 0.3) / 1.5));
      c.pos[1] += sh.ship.position.y * 0.7; c.look[1] += sh.ship.position.y * 0.7;
      c = shake(c, T, PUNCH, 0.07);
      return c;
    },
  };
};

// ================================================================ building the crew
const SWORD: Outfit = { jacket: "#2f6a4a", shirt: "#e8e0d0", pants: "#2a2c36", boots: "#1a1210", hat: "hair", hair: "#1d1b2b", skin: SKINS[1] };
const NAV: Outfit = { jacket: "#e2a03c", shirt: "#f4efe4", pants: "#3b5b9a", boots: "#5a3b2a", hat: "hair", hair: "#d65a3a", dress: "#3b5b9a", skin: SKINS[2] };
export const crewSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#5a9ae0", "#f2e6d0"));
  cloudLayer(root, ["rgba(255,255,255,0.95)", "rgba(230,240,255,0)"], 10, 16);
  const sea = ocean(0.3, DAY_SEA); root.add(sea.mesh);
  const sh = buildShip(); root.add(sh.ship);
  const you_ = youCard(); you_.mesh.position.set(0, DECK, 1.6); sh.ship.add(you_.mesh);
  const sw = new Card(1.05, { res: 1.3 }), nav = new Card(1.0, { res: 1.3 }), par = new Card(0.55, { dw: 300, dh: 400, ax: 150, ay: 390, res: 1.4 });
  sw.mesh.position.set(-0.85, DECK, 1.3); nav.mesh.position.set(0.9, DECK, 1.3); par.mesh.position.set(-1.1, DECK + 0.5, 0.2); sh.ship.add(sw.mesh, nav.mesh, par.mesh);
  const puffs = [0, 1, 2].map(() => { const p = new Card(1.4, { dw: 300, dh: 300, ax: 150, ay: 220, soft: true }); sh.ship.add(p.mesh); return p; });
  puffs[0].mesh.position.set(-0.85, DECK, 1.35); puffs[1].mesh.position.set(0.9, DECK, 1.35); puffs[2].mesh.position.set(-1.1, DECK + 0.4, 0.25);
  lights(root, "#fff1d6", 2.4, "#dcecff", "#2a6a9a", 1.0, [3, 6, 4]);
  const AT = [19.45, 20.25, 21.25];
  return {
    root, light: "day", bg: "#5a9ae0",
    update: (t, T) => {
      sea.update(T); ride(sh.ship, 0, 0, T, 0.3); sh.update(T);
      drawYou(you_, T, { k: 0.4, opts: { expr: T > 21.4 ? "laugh" : "grin", look: T < 20 ? -0.7 : T < 21 ? 0.7 : -0.5 } });
      const pop = (i: number) => ease(ramp(T, AT[i], AT[i] + 0.2));
      sw.mesh.scale.setScalar(Math.max(0.01, pop(0))); nav.mesh.scale.setScalar(Math.max(0.01, pop(1))); par.mesh.scale.setScalar(Math.max(0.01, pop(2)));
      sw.draw(`${T > AT[0] + 0.5 ? 1 : 0}`, (g) => { bodyFront(new Pen(g), SWORD, { mode: "stand", expr: "stern", seed: 120, prop: ["hold", holdSword, 0.75] }); drawBandana(g, 300, 268, 230, "#2f6a4a"); });
      nav.draw(`${fq(T) % 15}`, (g) => bodyFront(new Pen(g), NAV, { mode: "stand", expr: "smile", seed: 121, look: -0.3, prop: ["hold", T % 2 < 1 ? holdCompass : holdMap, 0.65] }));
      par.draw(`${fq(T) % 20}`, (g) => drawParrot(g, T, Math.abs(Math.sin(T * 9))));
      puffs.forEach((p, i) => p.draw(`${fq(T)}`, (g) => { const k = (T - AT[i]) / 0.5; if (k > 0 && k < 1) fxPuff(new Pen(g), k); }));
      let c: Cam2 = camLerp({ pos: [0, DECK + 1.4, 5.6], look: [0, DECK + 0.9, 1.0], fov: 44, focus: 4.2, cInf: 6 }, { pos: [0.1, DECK + 1.2, 4.6], look: [-0.1, DECK + 0.9, 1.0], fov: 44, focus: 3.3, cInf: 7 }, ease((T - 18.14) / 4.6));
      c.pos[1] += sh.ship.position.y * 0.7; c.look[1] += sh.ship.position.y * 0.7;
      return c;
    },
  };
};

// ================================================================ the sea monster (the storm shot from the detail test, retimed)
export const monsterSet = (): Set2 => {
  const s = pirateScene();
  return { root: s.root, light: s.light, bg: s.bg, fog: s.fog, update: (t, T) => { const lt = 1.2 + (T - 22.72); return s.update(lt, lt); } };
};

// ================================================================ the treasure map in the captain's cabin
export const cabinSet = (): Set2 => {
  const root = new THREE.Group();
  const planks = paint(512, 512, (g, w, h) => { g.fillStyle = "#6a4428"; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? "#734a2e" : "#5f3a24"; g.fillRect(0, (i / 12) * h, w, h / 12); g.fillStyle = "rgba(30,15,8,0.6)"; g.fillRect(0, (i / 12) * h, w, 3); } }, 3, 2);
  const room = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 8), toon("#ffffff", planks, { side: THREE.BackSide })); room.position.y = 2; root.add(room);
  // stern windows with the night sea outside
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshBasicMaterial({ color: "#1a2a50" })); w.position.set(-2.1 + i * 1.4, 2.3, -3.98); root.add(w);
    root.add(box(1.2, 0.08, 0.06, toon("#3a2216"), -2.1 + i * 1.4, 1.62, -3.95), box(1.2, 0.08, 0.06, toon("#3a2216"), -2.1 + i * 1.4, 2.96, -3.95)); }
  // table, candle, lantern, chest, globe
  root.add(box(2.6, 0.12, 1.5, toon("#7a5030"), 0, 0.9, -0.6));
  for (const [x, z] of [[-1.15, -1.2], [1.15, -1.2], [-1.15, 0], [1.15, 0]]) root.add(box(0.12, 0.9, 0.12, toon("#5a3820"), x, 0, z - 0.0));
  const candle = box(0.08, 0.25, 0.08, toon("#f4efe4"), 0.95, 1.02, -0.9); root.add(candle);
  const flame = glowDisc(0.9, "#ffb03a"); flame.position.set(0.95, 1.34, -0.9); root.add(flame);
  const cl = new THREE.PointLight("#ffb05a", 6, 8, 1.5); cl.position.set(0.95, 1.5, -0.7); root.add(cl);
  const chest = new THREE.Group(); chest.add(box(0.9, 0.5, 0.55, toon("#8a5a2a"), 0, 0, 0), box(0.94, 0.06, 0.58, toon("#e0b040"), 0, 0.22, 0)); chest.position.set(-2.6, 0, -2.6); root.add(chest);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 14), toon("#4a8ab0")); globe.position.set(-0.95, 1.3, -1.0); root.add(globe, box(0.06, 0.1, 0.06, toon("#e0b040"), -0.95, 0.96, -1.0));
  const map = new Card(1.6, { dw: 600, dh: 420, ax: 300, ay: 210, res: 1.2 }); map.mesh.rotation.x = -Math.PI / 2; map.mesh.position.set(0, 1.035, -0.55); root.add(map.mesh);
  const xg = glowDisc(1.2, "#ffcf4d"); root.add(xg);
  const you_ = youCard(); you_.mesh.position.set(0, 0, -1.65); root.add(you_.mesh);
  lights(root, "#ffc88a", 0.6, "#8a6a4a", "#1a1008", 0.5, [2, 4, 3]);
  const GLOW = 28.9;
  return {
    root, light: "golden", bg: "#1a1008",
    update: (t, T) => {
      const un = ease(ramp(T, 25.9, 26.6)), gl = ramp(T, GLOW, GLOW + 0.4);
      map.mesh.scale.set(un, 1, 1);
      map.draw(`${gl > 0 ? Math.round(gl * 10) : 0}`, (g) => {
        const p = new Pen(g); p.ol = 6;
        p.poly([[10, 20], [590, 10], [585, 410], [15, 400]], "#e8d4a0");
        g.fillStyle = "#6aa8d8"; g.globalAlpha = 0.35; g.fillRect(20, 20, 560, 380); g.globalAlpha = 1;
        for (const [x, y, r] of [[150, 150, 70], [420, 260, 90], [300, 330, 40]]) { g.fillStyle = "#c8b070"; g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0.3, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#6a4a2a"; g.lineWidth = 4; g.stroke(); }
        g.setLineDash([12, 12]); g.strokeStyle = "#8a3a2a"; g.lineWidth = 6; g.beginPath(); g.moveTo(150, 150); g.bezierCurveTo(250, 80, 330, 260, 420, 260); g.stroke(); g.setLineDash([]);
        g.strokeStyle = gl > 0 ? "#ffcf4d" : "#c0353a"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(400, 240); g.lineTo(440, 280); g.moveTo(440, 240); g.lineTo(400, 280); g.stroke();
        p.ell(520, 80, 40, 40, "#f4efe4", 4); p.line([[520, 44], [520, 116]], "#3a2216", 4, false); p.line([[484, 80], [556, 80]], "#3a2216", 4, false);
      });
      xg.position.set(0.32, 1.06, -0.55 - 0.13); (xg.material as THREE.MeshBasicMaterial).color.set("#ffcf4d").multiplyScalar(gl * (1.6 + 0.3 * Math.sin(T * 8)));
      (flame.material as THREE.MeshBasicMaterial).color.set("#ffb03a").multiplyScalar(1.6 + 0.3 * Math.sin(T * 13));
      cl.intensity = 6 + Math.sin(T * 13) + gl * 6; cl.color.set(gl > 0.5 ? "#ffd27a" : "#ffb05a");
      drawYou(you_, T, { k: 0.35 + 0.4 * gl, opts: { expr: gl > 0 ? "laugh" : T > 26.6 ? "grin" : "neutral", headTilt: 10 } });
      const c: Cam2 = T < 27.3 ? camLerp({ pos: [1.6, 2.4, 2.6], look: [0, 1.1, -0.8], focus: 3.6, cInf: 8 }, { pos: [1.2, 2.2, 2.0], look: [0, 1.0, -0.8], focus: 3.0, cInf: 9 }, ease((T - 25.74) / 1.6))
        : camLerp({ pos: [0.2, 2.0, 0.6], look: [0.15, 0.95, -0.6], focus: 1.5, cInf: 12 }, { pos: [0.25, 1.75, 0.2], look: [0.25, 0.95, -0.6], focus: 1.1, cInf: 14 }, ease((T - 27.3) / 2.6));
      return c;
    },
  };
};

// ================================================================ king of the seas: the bow at sunset; also the night ending
export const bowSet = (mode: "king" | "end"): Set2 => {
  const root = new THREE.Group();
  const night = mode === "end";
  root.add(backdrop(night ? "#060a1c" : "#2a1f4a", night ? "#1a2a4a" : "#ff8a4a"));
  if (night) { stars(root); const moon = new THREE.Mesh(new THREE.CircleGeometry(4, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff2d8").multiplyScalar(1.3), fog: false })); moon.position.set(10, 24, -95); root.add(moon); const mg = glowDisc(22, "#fff2d8"); mg.position.copy(moon.position); root.add(mg); }
  else { const sun = glowDisc(40, "#ffb07a"); sun.position.set(-8, 4, -95); (sun.material as THREE.MeshBasicMaterial).color.set("#ffc08a").multiplyScalar(1.6); root.add(sun); const sd = new THREE.Mesh(new THREE.CircleGeometry(5, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe0a0").multiplyScalar(1.4), fog: false })); sd.position.set(-8, 4, -94.5); root.add(sd); cloudLayer(root, ["rgba(255,160,140,0.9)", "rgba(120,70,120,0)"], 10, 14); }
  const sea = ocean(night ? 0.25 : 0.35, night ? NIGHT_SEA : SUNSET_SEA); root.add(sea.mesh);
  const sh = buildShip(); root.add(sh.ship);
  const you_ = youCard(); you_.mesh.position.set(0, DECK + 0.05, 3.4); sh.ship.add(you_.mesh);
  const ring = fxCard(2.6); sh.ship.add(ring.mesh); ring.mesh.position.set(0, DECK + 1.3, 3.5);
  const crew = night ? [new Card(1.0, { res: 1 }), new Card(1.0, { res: 1 }), new Card(0.5, { dw: 300, dh: 400, ax: 150, ay: 390, res: 1 })] : [];
  if (night) { crew[0].mesh.position.set(-0.9, DECK, 2.2); crew[1].mesh.position.set(0.9, DECK, 2.1); crew[2].mesh.position.set(-0.5, DECK + 0.02, 3.0); crew.forEach((c) => sh.ship.add(c.mesh)); }
  if (night) lights(root, "#8aa0ff", 1.0, "#3a4a8a", "#05060f", 0.8, [4, 6, 2]); else lights(root, "#ffb07a", 2.2, "#8a6aaa", "#2a1a30", 1.0, [-6, 3, 4]);
  const KING = 30.78;
  return {
    root, light: "golden", bg: night ? "#060a1c" : "#2a1f4a",
    update: (t, T) => {
      sea.update(T); ride(sh.ship, 0, 0, T, night ? 0.25 : 0.35); sh.update(T);
      const flare = !night && T > KING ? Math.exp(-(T - KING) * 5) : 0;
      if (night) drawYou(you_, T, { k: 0.3, opts: { mode: "sit", expr: "neutral", look: -0.4, headTilt: -10, prop: ["hold", holdMap, 0.5] } });
      else drawYou(you_, T, { k: 0.85 + 0.15 * ramp(T, KING, KING + 0.2), opts: { expr: "grin", headTilt: -8, prop: ["hold", () => undefined, T > KING - 0.2 ? 0.95 : 0.4] } });
      if (night) { crew[0].draw("a", (g) => { bodyFront(new Pen(g), SWORD, { mode: "sit", expr: "smile_closed", seed: 120 }); }); crew[1].draw("b", (g) => bodyFront(new Pen(g), NAV, { mode: "sit", expr: "smile", seed: 121, look: 0.4 })); crew[2].draw(`${fq(T) % 20}`, (g) => drawParrot(g, T, 0)); }
      ring.draw(`${fq(T)}`, (g) => { const r = (T - KING) / 0.6; if (flare > 0 && r > 0 && r < 1) fxRing(new Pen(g), r); }); ring.tint(1.2, 1.8, 2.2);
      let c: Cam2;
      if (!night) c = camLerp({ pos: [0.7, DECK + 0.5, 7.0], look: [0, DECK + 1.6, 3.4], roll: -2, fov: 46, focus: 3.7, cInf: 7 }, { pos: [0.5, DECK + 0.4, 6.0], look: [0, DECK + 1.7, 3.4], roll: -5, fov: 46, focus: 2.7, cInf: 8 }, ease((T - 29.96) / 2.86));
      else c = camLerp({ pos: [0.8, DECK + 1.2, 6.4], look: [0, DECK + 0.7, 3.0], fov: 44, focus: 3.5, cInf: 8 }, { pos: [3.5, DECK + 4.5, 12], look: [0, DECK + 2.5, 0], fov: 46, focus: 10, cInf: 4 }, ease((T - 49.04) / 4.0));
      c.pos[1] += sh.ship.position.y * 0.7; c.look[1] += sh.ship.position.y * 0.7;
      return shake(c, T, KING, 0.05);
    },
  };
};

// ================================================================ the catch sting
export const catchSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#1e0b18", "#7a2430"));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon("#3a1a26")); f.rotation.x = -Math.PI / 2; root.add(f);
  lights(root, "#ff7a5a", 1.4, "#8a3a5a", "#100408", 0.6, [3, 3, 3]);
  const you_ = youCard(); const ring = fxCard(1.6); ring.mesh.position.set(0, 1.4, 0.1); root.add(you_.mesh, ring.mesh);
  const C = 32.82;
  return {
    root, light: "golden", bg: "#1e0b18",
    update: (t, T) => {
      const fr = Math.floor((T - C) * 30);
      drawYou(you_, T, { k: fr < 18 ? 1 : 0.3, flicker: fr < 18 ? fr : undefined, opts: { expr: "shock", headTilt: 0 } });
      ring.draw(`${fq(T)}`, (g) => { const k = (T - C) / 0.5; if (k > 0 && k < 1) fxRing(new Pen(g), k); });
      const sh = fr < 7 ? Math.sin(fr * 2.6) * 0.05 * (1 - fr / 7) : 0;
      const c: Cam2 = camLerp({ pos: [0, 1.42, 1.35], look: [0, 1.22, 0], focus: 1.35, cInf: 16 }, { pos: [0, 1.42, 1.05], look: [0, 1.22, 0], focus: 1.05, cInf: 16 }, ease((T - C) / 2));
      c.pos[0] += sh; c.roll = sh * 60; return c;
    },
  };
};

// ================================================================ every pirate wants it: a fleet on the horizon, then the posters
export const fleetSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#1a1430", "#c0604a"));
  cloudLayer(root, ["rgba(180,90,90,0.9)", "rgba(60,30,50,0)"], 10, 14);
  const sea = ocean(0.4, DUSK_SEA); root.add(sea.mesh);
  const own = buildShip(); root.add(own.ship);
  const fleet = [0, 1, 2, 3, 4, 5].map((i) => { const s = buildShip({ cloth: i % 2 ? "#3a2a34" : "#5a2a2a", mark: "skull", hull: "#4a3a3a" }); s.ship.scale.setScalar(0.9); root.add(s.ship); return s; });
  const FP: [number, number, number][] = [[-10, -28, 0.5], [-3, -34, 0.2], [5, -30, -0.3], [12, -38, -0.5], [-16, -42, 0.7], [18, -26, -0.7]];
  const reds = fleet.map(() => { const l = glowDisc(1.6, "#ff4a3a"); (l.material as THREE.MeshBasicMaterial).color.set("#ff4a3a").multiplyScalar(1.6); root.add(l); return l; });
  const you_ = youCard(); you_.mesh.position.set(0.3, DECK, 2.8); you_.mesh.rotation.y = Math.PI; own.ship.add(you_.mesh);
  const posters = [0, 1, 2, 3].map(() => { const p = new Card(1.0, { dw: 600, dh: 800, ax: 300, ay: 400, res: 0.7 }); p.draw("p", (g) => drawPoster(g, 0)); root.add(p.mesh); return p; });
  lights(root, "#ff9a7a", 1.6, "#8a5a8a", "#1a1020", 0.9, [-5, 3, -6]);
  const FACE = 36.35;
  return {
    root, light: "golden", bg: "#1a1430",
    update: (t, T) => {
      sea.update(T); ride(own.ship, 0, 0, T, 0.4); own.update(T);
      fleet.forEach((s, i) => { const [x, z, y] = FP[i]; ride(s.ship, x, z + (T - 34.7) * 1.2, T, 0.4, Math.PI + y); s.update(T + i); reds[i].position.set(x, s.ship.position.y + 3, z + (T - 34.7) * 1.2 + 4); });
      drawYou(you_, T, { k: 0.3, opts: { expr: T > FACE ? "shock" : "nervous", look: Math.sin(T) * 0.5 } });
      // wanted posters blow past the lens on "face"
      posters.forEach((p, i) => { const k = (T - FACE - i * 0.12) / 1.5; p.mesh.visible = k > 0 && k < 1;
        p.mesh.position.set(lerp(-3, 3, k) + (i - 1.5) * 0.5, DECK + 2.6 + Math.sin(k * 6 + i) * 0.4 + (i % 2) * 0.8 + own.ship.position.y, 5.0 + i * 0.4); p.mesh.rotation.set(Math.sin(k * 5 + i) * 0.4, Math.sin(k * 4 + i) * 0.6, Math.sin(k * 7 + i) * 0.3); });
      let c: Cam2 = camLerp({ pos: [1.5, DECK + 2.0, 7.5], look: [0, DECK + 1.8, -20], fov: 48, focus: 30, cInf: 3 }, { pos: [1.2, DECK + 1.9, 6.8], look: [0, DECK + 1.6, -20], fov: 48, focus: 30, cInf: 3 }, ease((T - 34.7) / 3.7));
      c.pos[1] += own.ship.position.y * 0.7; c.look[1] += own.ship.position.y * 0.7;
      return c;
    },
  };
};

// ================================================================ the bounty: a poster nailed to the mast
export const bountySet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#1a1430", "#c0604a"));
  const sea = ocean(0.4, DUSK_SEA); root.add(sea.mesh);
  const own = buildShip(); root.add(own.ship);
  const poster = new Card(1.0, { dw: 600, dh: 800, ax: 300, ay: 400, res: 1.6 }); poster.mesh.position.set(0, DECK + 1.9, 1.0 + 0.19); own.ship.add(poster.mesh);
  const coins = new THREE.Group(); for (let i = 0; i < 40; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffcf4d").multiplyScalar(1.3) })); coins.add(c); } own.ship.add(coins);
  lights(root, "#ff9a7a", 1.6, "#8a5a8a", "#1a1020", 0.9, [2, 3, 6]);
  const STAMP = 39.3;
  return {
    root, light: "golden", bg: "#1a1430",
    update: (t, T) => {
      sea.update(T); ride(own.ship, 0, 0, T, 0.4); own.update(T);
      const k = ramp(T, STAMP, STAMP + 0.35);
      poster.draw(`${Math.round(k * 20)}`, (g) => drawPoster(g, k > 0 ? Math.max(0.01, k) : 0));
      coins.visible = T > STAMP; coins.children.forEach((c, i) => { const d = Math.max(0, T - STAMP); c.position.set((hash(i, 1) - 0.5) * 1.6 + (hash(i, 4) - 0.5) * d, DECK + 2.6 + hash(i, 2) * 0.6 - d * d * 2.2, 1.45 + hash(i, 3) * 0.3); c.rotation.set(d * 9 + i, d * 5, i); });
      let c: Cam2 = camLerp({ pos: [0.1, DECK + 1.95, 4.2], look: [0, DECK + 1.9, 1.0], fov: 40, focus: 3.0, cInf: 8 }, { pos: [0.05, DECK + 1.9, 3.7], look: [0, DECK + 1.85, 1.0], fov: 40, focus: 2.5, cInf: 10 }, ease((T - 38.46) / 2.5));
      c.pos[1] += own.ship.position.y; c.look[1] += own.ship.position.y;
      return shake(c, T, STAMP, 0.03, 0.3);
    },
  };
};

// ================================================================ calm water drains the power
export const calmSet = (): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#8a9aaa", "#d8dee4"));
  const sea = ocean(0.025, CALM_SEA); root.add(sea.mesh);
  const own = buildShip(); root.add(own.ship);
  const fog = new THREE.Fog("#c8d0d8", 18, 70);
  const you_ = youCard(); you_.mesh.position.set(0, DECK, 3.0); own.ship.add(you_.mesh);
  const drain = new THREE.Group(); for (let i = 0; i < 24; i++) { const d = glowDisc(0.18, STORM); drain.add(d); } own.ship.add(drain);
  lights(root, "#e8ecf0", 1.6, "#c8d0d8", "#6a7a88", 1.0, [2, 6, 4]);
  const CALM = 42.9;
  return {
    root, light: "day", bg: "#8a9aaa", fog,
    update: (t, T) => {
      sea.update(T); ride(own.ship, 0, 0, T, 0.025); own.sails.forEach((s) => s.update(T, 0.1)); 
      const dr = ramp(T, CALM, CALM + 1.2), fr = Math.floor((T - CALM) * 30);
      drawYou(you_, T, { k: lerp(0.6, 0.02, dr), flicker: fr > 0 && fr < 24 ? fr : undefined, opts: { expr: dr > 0.3 ? "pained" : "nervous", look: T < CALM ? Math.sin(T * 1.2) * 0.8 : 0, headTilt: dr * 10 } });
      you_.mesh.scale.y = 1 - 0.12 * dr;
      drain.children.forEach((d, i) => { const k = ((T - CALM) * 0.8 + hash(i, 1)) % 1; d.visible = T > CALM; d.position.set((hash(i, 2) - 0.5) * 0.8, DECK + 1.6 - k * 1.8, 3.05 + (hash(i, 3) - 0.5) * 0.3); ((d as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(STORM).multiplyScalar(1 - k); });
      const c: Cam2 = T < 42.82 ? camLerp({ pos: [6, 4, 14], look: [0, 2, 0], fov: 44, focus: 15, cInf: 3 }, { pos: [5, 3.5, 12], look: [0, 2.2, 0], fov: 44, focus: 13, cInf: 3 }, ease((T - 40.96) / 1.9))
        : camLerp({ pos: [0.2, DECK + 1.35, 5.2], look: [0, DECK + 1.1, 3.0], fov: 42, focus: 2.2, cInf: 10 }, { pos: [0.2, DECK + 1.3, 4.7], look: [0, DECK + 1.0, 3.0], fov: 42, focus: 1.7, cInf: 12 }, ease((T - 42.82) / 1.9));
      return c;
    },
  };
};

// ================================================================ one wrong step: overboard, then sinking
export const sinkSet = (): Set2 => {
  const root = new THREE.Group();
  const above = new THREE.Group(), below = new THREE.Group();
  root.add(above, below);
  above.add(backdrop("#5a9ae0", "#e8f6ff"));
  const sea = ocean(0.35, DAY_SEA); above.add(sea.mesh);
  const own = buildShip(); above.add(own.ship);
  const youA = youCard(); youA.mesh.position.set(0, 0, 0); above.add(youA.mesh);
  const splash = new Card(4.5, { dw: 600, dh: 600, ax: 300, ay: 500, soft: true }); above.add(splash.mesh);
  // underwater: blue gradient, light shafts, bubbles, seaweed, you sinking
  below.add(backdrop("#3a8ac8", "#041428"));
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color("#bfe8ff").multiplyScalar(0.25), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })); r.position.set(-4 + i * 1.8, 2, -6 - i); r.rotation.z = 0.25; below.add(noink(r)); }
  const bubbles = new THREE.Group(); for (let i = 0; i < 50; i++) { const b = glowDisc(0.08 + hash(i, 1) * 0.12, "#e8f8ff"); (b.material as THREE.MeshBasicMaterial).color.set("#e8f8ff").multiplyScalar(0.8); bubbles.add(b); } below.add(bubbles);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), toon("#1a3a4a")); floor.rotation.x = -Math.PI / 2; floor.position.y = -14; below.add(floor);
  const youB = youCard(); below.add(youB.mesh);
  lights(above, "#fff1d6", 2.4, "#dcecff", "#2a6a9a", 1.0, [3, 6, 4]);
  lights(below, "#8ac8ff", 1.2, "#3a8ac8", "#041428", 0.8, [0, 8, 2]);
  const STEP = 46.0, IN = 46.75, UNDER = 47.0;
  return {
    root, light: "day", bg: "#5a9ae0",
    update: (t, T) => {
      const under = T > UNDER; above.visible = !under; below.visible = under;
      if (!under) {
        sea.update(T); ride(own.ship, 0, 0, T, 0.35); own.update(T);
        own.ship.updateWorldMatrix(true, false);
        const st = ease(ramp(T, STEP, STEP + 0.25)), fall = ramp(T, STEP + 0.2, IN);
        const p = new THREE.Vector3(lerp(1.3, 2.3, st) + fall * 0.4, DECK + 0.6 * st * (1 - fall) - fall * fall * (DECK + 0.55), 1.5).applyMatrix4(own.ship.matrixWorld);
        youA.mesh.position.copy(p); youA.mesh.rotation.z = -fall * 1.2;
        drawYou(youA, T, { k: 0.05, opts: { mode: T > STEP + 0.15 ? "fall" : "stroll", phase: T * 1.4, expr: T > STEP + 0.1 ? "shock" : "neutral", look: 0.8 } });
        youA.mesh.visible = T < IN + 0.05;
        const sp = ramp(T, IN, IN + 0.6); splash.mesh.position.set(p.x, 0, 1.5); splash.mesh.visible = sp > 0 && sp < 1; splash.draw(`${fq(T)}`, (g) => { if (sp > 0 && sp < 1) fxSplash(new Pen(g), sp); });
        const c: Cam2 = camLerp({ pos: [7.2, 4.8, 7.4], look: [1.6, 1.6, 1.2], fov: 44, focus: 9, cInf: 4 }, { pos: [6.4, 4.6, 6.4], look: [2.4, 0.6, 1.4], fov: 44, focus: 7.4, cInf: 4 }, ease((T - 44.72) / 2.3));
        return c;
      }
      const d = T - UNDER;
      youB.mesh.position.set(0, -1 - d * 1.1, 0); youB.mesh.rotation.z = 0.3 + Math.sin(d * 1.5) * 0.15;
      drawYou(youB, T, { k: 0, opts: { expr: d > 0.8 ? "dazed" : "shock", headTilt: 10 } });
      bubbles.children.forEach((b, i) => { const k = ((d * 0.6 + hash(i, 1)) % 1); b.position.set((hash(i, 2) - 0.5) * 1.4 + Math.sin(d * 3 + i) * 0.1, youB.mesh.position.y + 1.3 + k * 5, (hash(i, 3) - 0.5) * 0.8); });
      const c: Cam2 = { pos: [0.6, youB.mesh.position.y + 1.6, 3.6], look: [0, youB.mesh.position.y + 0.9, 0], fov: 44, focus: 3.7, cInf: 8 };
      return c;
    },
  };
};

// shared with later pirate-world episodes
export { drawYou, youCard, lights, fxCard, shake, ride, cloudLayer, noink, fq, backdrop, COAT, SWORD, NAV };
