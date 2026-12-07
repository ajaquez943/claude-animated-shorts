// Stage 3 sets: the catch. Catch sting, the alarm wire, tongue, broken leg, stove, the surprise montage.
// From "Here's the catch." on the light is golden/dusk and the eye glow sits at 0.25.
import * as THREE from "three";
import { Card, Cam, SetPiece, backdrop, blob, box, camLerp, ease, glowDisc, hash, lerp, paint, ramp, toon } from "./kit";
import { POWER, drawYouAura, drawYouSide, you } from "./mascot";
import { Expr, FrontOpts, Outfit, PARENT, Pen, bodyFront, fxRing } from "./toon";
import { drawBandage, drawBang, drawBell, drawCalendar, drawImpact, drawSmoke, drawWord, drawXray } from "./props";

const GREEN = POWER.body;
const YOU_W = 1.05;
const fq = (T: number) => Math.round(T * 30);
const LOW = 0.25;

const youCard = () => new Card(YOU_W, { res: 1.4 });
const drawYouCard = (c: Card, T: number, k: number, opts: FrontOpts, extra?: (g: CanvasRenderingContext2D) => void, flicker?: number) =>
  c.draw(`${fq(T)}|${k.toFixed(3)}|${JSON.stringify(opts)}|${flicker}`, (g) => {
    drawYouAura(g, you("body", k, flicker), { mode: "stand", expr: "neutral", headTilt: -3, ...opts }, { color: GREEN, t: T, k: flicker !== undefined ? k * [1, 0.15, 0.9, 0, 0.7, 0.1][flicker % 6] : k });
    extra?.(g);
  });
const lights = (root: THREE.Object3D, key: THREE.ColorRepresentation, keyI: number, sky: string, ground: string, hemiI: number, dir: [number, number, number]) => {
  const d = new THREE.DirectionalLight(key, keyI);
  d.position.set(...dir);
  root.add(d, new THREE.HemisphereLight(sky, ground, hemiI));
};
const fxCard = (w: number) => new Card(w, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true });
const warmFloor = (root: THREE.Object3D, col = "#6a4a5a") => {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon(col));
  f.rotation.x = -Math.PI / 2; root.add(f);
};
/** a dusk room: back wall with a glowing window, warm floor */
const duskRoom = (root: THREE.Object3D, wallCol = "#c98a7a") => {
  root.add(backdrop("#3a2a4a", "#f0a070"));
  const planks = paint(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ["#a8704a", "#9c6642", "#b07a52", "#a06a46"][i % 4]; g.fillRect(0, (i * h) / 8, w, h / 8); g.fillStyle = "rgba(40,20,20,0.35)"; g.fillRect(0, (i * h) / 8, w, 3); } }, 3, 3);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toon("#ffffff", planks));
  floor.rotation.x = -Math.PI / 2; root.add(floor);
  root.add(box(14, 4, 0.2, toon(wallCol), 0, 0, -2.2), box(0.2, 4, 8, toon(wallCol), -3.2, 0, 1.6));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffb070").multiplyScalar(1.7) }));
  win.position.set(1.6, 2.1, -2.09); root.add(win);
  lights(root, "#ffab5e", 2.2, "#d8b0b8", "#5a3a40", 0.9, [4, 2.5, 3]);
};

// ---------------------------------------------------------------- S9 catch sting (32.36 - 34.34)
export const catchSet = (): SetPiece => {
  const root = new THREE.Group();
  root.add(backdrop("#1e0b18", "#7a2430"));
  warmFloor(root, "#3a1a26");
  lights(root, "#ff7a5a", 1.4, "#8a3a5a", "#100408", 0.6, [3, 3, 3]);
  const rim = new THREE.PointLight("#ff4d4d", 4, 6, 1.5); rim.position.set(-1, 2, -1); root.add(rim);
  const you_ = youCard();
  const ring = fxCard(1.6); ring.mesh.position.set(0, 1.4, 0.1);
  root.add(you_.mesh, ring.mesh);
  const C = 32.36;
  return {
    root, light: "golden", bg: "#1e0b18",
    update: (t, T) => {
      const f = Math.floor((T - C) * 30);
      const flick = f < 18 ? f : undefined;
      drawYouCard(you_, T, f < 18 ? 1 : LOW, { expr: "shock", headTilt: 0 }, undefined, flick);
      ring.draw(`${fq(T)}`, (g) => { const k = (T - C) / 0.5; if (k > 0 && k < 1) fxRing(new Pen(g), k); });
      // flip-shake for 7 frames, then a slow creep
      const sh = f < 7 ? Math.sin(f * 2.6) * 0.05 * (1 - f / 7) : 0;
      const c = camLerp({ pos: [0, 1.42, 1.35], look: [0, 1.3, 0], focus: 1.35, cInf: 16 }, { pos: [0, 1.42, 1.05], look: [0, 1.32, 0], focus: 1.05, cInf: 16 }, ease((T - C) / 2));
      c.pos[0] += sh; c.roll = sh * 60;
      return c;
    },
  };
};

// ---------------------------------------------------------------- S10 the alarm wire (34.34 - 38.66)
export const alarmSet = (): SetPiece => {
  const root = new THREE.Group();
  duskRoom(root, "#b9786e");
  const you_ = youCard(); you_.mesh.position.set(-0.45, 0, -0.6);
  const sh = blob(0.9, 0.3, 0.3); sh.position.set(-0.45, 0.005, -0.6);
  const bell = new Card(0.75, { dw: 400, dh: 400, ax: 200, ay: 200, res: 1.3 });
  bell.mesh.position.set(0.75, 2.05, -2.05);
  const lamp = glowDisc(1.6, "#ff3030"); lamp.position.set(0.75, 2.05, -2.0);
  // the pain wire: head -> bell, cut in the middle on "Without it,"
  const a = new THREE.Vector3(-0.45, 1.62, -0.62), b = new THREE.Vector3(0.62, 1.95, -2.0), mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, 0.35, 0));
  const half = (p0: THREE.Vector3, p1: THREE.Vector3, p2: THREE.Vector3) =>
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0, p1, p2), 20, 0.018, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff4d4d").multiplyScalar(1.3) }));
  const m1 = a.clone().lerp(mid, 0.5), m2 = mid.clone().lerp(b, 0.5);
  const w1 = half(a, m1, mid), w2 = half(mid, m2, b);
  const snip = fxCard(0.6); snip.mesh.position.copy(mid).add(new THREE.Vector3(0, 0, 0.05));
  const bang = fxCard(0.9); bang.mesh.position.set(-0.45, 2.15, -0.5);
  root.add(you_.mesh, sh, bell.mesh, lamp, w1, w2, snip.mesh, bang.mesh);
  const CUT = 35.94 - 0.07, STOP = 36.76 - 0.07;
  return {
    root, light: "golden", bg: "#3a2a4a",
    update: (t, T) => {
      const dead = ramp(T, CUT, CUT + 0.35);
      bell.draw(`${fq(T)}`, (g) => drawBell(g, T, dead));
      (lamp.material as THREE.MeshBasicMaterial).color.set("#ff3030").multiplyScalar((1 - dead) * (0.6 + 0.6 * (Math.sin(T * 18) > 0 ? 1 : 0)));
      // after the cut, both halves sag and drop away from the gap
      const sag = ramp(T, CUT, CUT + 0.5);
      w1.position.set(-0.05 * sag, -0.25 * sag, 0); w1.rotation.z = -0.12 * sag;
      w2.position.set(0.05 * sag, -0.2 * sag, 0); w2.rotation.z = 0.1 * sag;
      (w1.material as THREE.MeshBasicMaterial).color.set("#ff4d4d").multiplyScalar(1.3 - 0.8 * dead);
      (w2.material as THREE.MeshBasicMaterial).color.set("#ff4d4d").multiplyScalar(1.3 - 0.8 * dead);
      snip.draw(`${fq(T)}`, (g) => { drawImpact(g, 300, 300, (T - CUT) / 0.3, "#fff3b0", 120); drawWord(g, "SNIP", 300, 150, (T - CUT) / 0.8, 90); });
      drawYouCard(you_, T, LOW, { expr: "neutral", look: T < CUT ? 0.8 : 0 });
      bang.draw(`${fq(T)}`, (g) => {
        // warnings keep firing, nothing answers them: little "!" pop and fade over your head
        for (let i = 0; i < 3; i++) { const st = STOP + 0.25 + i * 0.45, k = (T - st) / 0.5; if (k > 0 && k < 1) { g.globalAlpha = 1 - k; drawBang(g, 200 + i * 110, 320 - k * 120, Math.min(1, k * 2), 90); g.globalAlpha = 1; } }
      });
      const c1: Cam = { pos: [0.15, 1.45, 3.9], look: [0.15, 1.3, -1.0], focus: 4.4, cInf: 8 };
      const c2: Cam = { pos: [0.12, 1.45, 3.5], look: [0.12, 1.3, -1.0], focus: 4.0, cInf: 8 };
      const c3: Cam = { pos: [-0.35, 1.3, 1.6], look: [-0.45, 1.15, -0.6], focus: 2.2, cInf: 12 };
      return T < STOP ? camLerp(c1, c2, ease((T - 34.34) / (STOP - 34.34))) : camLerp(c2, c3, ease(ramp(T, STOP, STOP + 0.8)));
    },
  };
};

// ---------------------------------------------------------------- S11 tongue (38.66 - 41.38)
export const tongueSet = (): SetPiece => {
  const root = new THREE.Group();
  duskRoom(root, "#d39a70");
  root.add(box(1.6, 0.8, 0.8, toon("#8a5a3a"), 0, 0, -0.1)); // table
  const you_ = youCard(); you_.mesh.position.set(0, 0, -0.75);
  const fx = fxCard(0.9); fx.mesh.position.set(0.32, 1.6, -0.6);
  root.add(you_.mesh, fx.mesh);
  const BAND = 40.26 - 0.1;
  return {
    root, light: "golden", bg: "#3a2a4a",
    update: (t, T) => {
      const chew = Math.floor(T * 7) % 2 === 0;
      const expr: Expr = chew ? "whistle" : "neutral";
      const band = ramp(T, BAND, BAND + 0.12);
      drawYouCard(you_, T, LOW, { expr, look: 0.3 }, (g) => drawBandage(g, 302, 352, -0.25, 54, band));
      fx.draw(`${fq(T)}`, (g) => {
        for (let i = 0; i < 4; i++) { const st = 38.75 + i * 0.6; drawWord(g, "CHOMP", 300 + (i % 2 ? 60 : -40), 300 - i * 20, (T - st) / 0.55, 70); }
      });
      return camLerp({ pos: [0.1, 1.2, 1.05], look: [0, 1.0, -0.75], focus: 1.8, cInf: 16 }, { pos: [0.06, 1.18, 0.85], look: [0, 0.98, -0.75], focus: 1.6, cInf: 16 }, ease((T - 38.66) / 2.7));
    },
  };
};

// ---------------------------------------------------------------- S12 broken leg (41.38 - 44.36)
export const legSet = (): SetPiece => {
  const root = new THREE.Group();
  root.add(backdrop("#4a3a6a", "#f2a878"));
  const walk = paint(512, 128, (g, w, h) => { g.fillStyle = "#b8a8a0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8a7a74"; g.lineWidth = 4; for (let x = 0; x < w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, 16, 1);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(64, 2.4), toon("#ffffff", walk));
  side.rotation.x = -Math.PI / 2; side.position.set(10, 0.01, 0);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(64, 10), toon("#4a4652")); road.rotation.x = -Math.PI / 2; road.position.set(10, 0, 5);
  root.add(road, side);
  const cols = ["#d9876a", "#e8b06a", "#a87aa8", "#7a9ab8", "#c86a6a"];
  for (let i = 0; i < 14; i++) {
    const h = 3 + hash(i, 1) * 3;
    root.add(box(2.6, h, 2, toon(cols[i % 5]), -4 + i * 3, 0, -2.4));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd28a").multiplyScalar(1.2) }));
    win.position.set(-4 + i * 3, 1.9, -1.39); root.add(win);
  }
  for (let i = 0; i < 6; i++) { const x = -2 + i * 6; root.add(box(0.08, 3.2, 0.08, toon("#3a3a46"), x, 0, 1.1)); const l = glowDisc(0.5, "#ffd28a"); l.position.set(x, 3.25, 1.1); root.add(l); }
  lights(root, "#ffab5e", 2.4, "#d8b0b8", "#5a4048", 0.9, [-4, 2.5, 3]);
  const you_ = new Card(YOU_W, { res: 1.3 });
  const sh = blob(0.8, 0.3, 0.3);
  const xray = new Card(0.36, { dw: 300, dh: 600, ax: 150, ay: 580, res: 1.2 });
  const cal = new Card(0.6, { dw: 300, dh: 300, ax: 150, ay: 150, res: 1.2 });
  const bang = fxCard(0.6);
  root.add(you_.mesh, sh, xray.mesh, cal.mesh, bang.mesh);
  const XRAY = 41.7, DAYS = 43.24 - 0.07, V = 1.0;
  return {
    root, light: "golden", bg: "#4a3a6a",
    update: (t, T) => {
      const x = (T - 41.38) * V;
      you_.mesh.position.set(x, 0, 0);
      sh.position.set(x, 0.005, 0);
      const phase = (T * 1.25) % 1;
      you_.draw(`${fq(T)}`, (g) => drawYouSide(new Pen(g), you("body", LOW), { mode: "march", phase, stride: 0.7 }));
      const xk = T > XRAY && T < XRAY + 1.2 ? 1 : 0;
      xray.mesh.visible = xk > 0;
      xray.mesh.position.set(x + 0.04, 0.0, 0.08);
      xray.draw(`${xk}`, (g) => drawXray(g, xk));
      bang.mesh.position.set(x + 0.35, 0.75, 0.1);
      bang.draw(`${fq(T)}`, (g) => drawBang(g, 300, 300, (T - XRAY - 0.15) / 0.4, 110));
      // "for days.": a calendar on the wall tears through the week as you walk past
      cal.mesh.position.set(x + 0.9, 1.85, -1.38);
      const dt = Math.max(0, T - DAYS), days = ["MON", "TUE", "WED", "THU", "FRI"], i = Math.min(3, Math.floor(dt / 0.22));
      cal.mesh.visible = T > DAYS - 0.1;
      cal.draw(`${fq(T)}`, (g) => drawCalendar(g, days[i], days[i + 1], T < DAYS ? 1 : Math.min(1, (dt - i * 0.22) / 0.2)));
      return camLerp({ pos: [x + 0.2, 1.0, 3.1], look: [x + 0.25, 0.9, 0], focus: 3.1, cInf: 10 }, { pos: [x + 0.4, 1.15, 3.0], look: [x + 0.5, 1.1, 0], focus: 3.0, cInf: 10 }, ease((T - 41.38) / 3));
    },
  };
};

// ---------------------------------------------------------------- S13 hot stove (44.36 - 48.12)
const FRIEND: Outfit = { ...PARENT, jacket: "#3f8f6a", hair: "#2a1a14" };
export const stoveSet = (): SetPiece => {
  const root = new THREE.Group();
  root.add(backdrop("#3a2a4a", "#f0a070"));
  const tiles = paint(256, 256, (g, w, h) => { g.fillStyle = "#f2e6d0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d6c6aa"; g.lineWidth = 4; for (let i = 0; i <= w; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, 8, 3);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toon("#7a6a62")); floor.rotation.x = -Math.PI / 2; root.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 4), toon("#ffffff", tiles)); wall.position.set(0, 2, -1.6); root.add(wall);
  root.add(box(0.2, 4, 8, toon("#c9a48a"), 2.6, 0, 2.0));
  root.add(box(0.1, 2.3, 1.1, toon("#5a3a26"), 2.48, 0, 0.6)); // doorway frame
  // counter + stove top with a glowing ring
  root.add(box(3.2, 0.9, 0.7, toon("#e8e2d6"), -0.4, 0, -1.2), box(3.3, 0.06, 0.78, toon("#5a5f6a"), -0.4, 0.9, -1.2));
  root.add(box(0.8, 0.03, 0.6, toon("#22242a"), 0.15, 0.96, -1.15));
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff3a1a").multiplyScalar(2.2) });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 8, 28), ringMat);
  ring.rotation.x = Math.PI / 2; ring.position.set(0.15, 1.0, -1.05); root.add(ring);
  const ringGlow = glowDisc(0.7, "#ff5a2a", true); ringGlow.position.set(0.15, 1.01, -1.05); root.add(ringGlow);
  lights(root, "#ffab5e", 2.0, "#d8b0b8", "#4a3438", 0.9, [-3, 3, 3]);
  const you_ = youCard(); you_.mesh.position.set(0.05, 0.14, -0.95);
  const friend = new Card(YOU_W, { res: 1.2 }); friend.mesh.position.set(2.0, 0, 0.6); friend.mesh.scale.x = -1;
  const smoke = fxCard(0.8); smoke.mesh.position.set(0.15, 1.05, -0.9);
  smoke.mesh.geometry.translate(0, 0.3, 0);
  const sniff = fxCard(0.9); sniff.mesh.position.set(1.7, 1.75, 0.6);
  root.add(you_.mesh, friend.mesh, smoke.mesh, sniff.mesh);
  const SMELL = 46.22 - 0.07;
  return {
    root, light: "golden", bg: "#3a2a4a",
    update: (t, T) => {
      // leaning on the stove, scrolling the other way, calm
      drawYouCard(you_, T, LOW, { expr: "neutral", look: -0.6, tilt: 3, prop: ["hold", () => undefined, 0.05] });
      smoke.draw(`${fq(T)}`, (g) => drawSmoke(g, 300, 520, T, ramp(T, 44.6, 45.4), 1));
      const smelled = T > SMELL;
      friend.draw(`${smelled ? (T > SMELL + 0.5 ? "shock" : "nervous") : "neutral"}`, (g) => {
        bodyFront(new Pen(g), FRIEND, { mode: "stand", expr: smelled ? (T > SMELL + 0.5 ? "shock" : "nervous") : "neutral", look: 1, seed: 9 });
      });
      sniff.draw(`${fq(T)}`, (g) => { drawWord(g, "SNIFF", 300, 300, (T - SMELL) / 0.5, 70, "#ffffff", 0.1); drawWord(g, "SNIFF", 330, 230, (T - SMELL - 0.4) / 0.5, 70, "#ffffff", -0.1); drawBang(g, 300, 260, (T - SMELL - 0.9) / 0.4, 100); });
      const a: Cam = { pos: [1.55, 1.45, 3.1], look: [1.95, 0.98, 0.6], focus: 2.5, cInf: 10 };
      const b: Cam = { pos: [0.7, 1.55, 1.2], look: [0.15, 1.0, -1.05], focus: 2.2, cInf: 12 };
      const c: Cam = { pos: [1.1, 1.5, 4.4], look: [1.05, 1.1, -0.3], focus: 4.4, cInf: 8 };
      // start on the hand + smoke, swing to the friend for the sniff, then the wide reveal
      return T < SMELL - 0.2 ? camLerp(b, b, 0) : T < SMELL + 1.0 ? camLerp(b, a, ease(ramp(T, SMELL - 0.2, SMELL + 0.3))) : camLerp(a, c, ease(ramp(T, SMELL + 1.0, SMELL + 1.5)));
    },
  };
};

// ---------------------------------------------------------------- S14 surprise montage (48.12 - 51.92)
export const surpriseSet = (): SetPiece => {
  const root = new THREE.Group();
  duskRoom(root, "#9a7aa0");
  const you_ = youCard(); you_.mesh.position.set(0, 0, -0.6);
  const sh = blob(0.9, 0.3, 0.3); sh.position.set(0, 0.005, -0.6);
  const bangs = new Card(YOU_W, { res: 1, soft: true }); bangs.mesh.position.set(0, 0, -0.55); // same design space as You
  root.add(you_.mesh, sh, bangs.mesh);
  // each injury found later: [time, design x, y, angle] (bandage on the card) + where the camera snaps
  const FOUND: [number, number, number, number][] = [[48.4, 214, 560, 1.2], [49.2, 272, 870, -0.3], [49.95, 348, 300, 0.4], [50.75, 205, 655, -0.6]];
  const SNAPS: Cam[] = [
    { pos: [0, 1.2, 2.6], look: [0, 1.0, -0.6], focus: 3.2, cInf: 10 },
    { pos: [-0.35, 1.05, 0.7], look: [-0.15, 1.0, -0.6], focus: 1.35, cInf: 14 },
    { pos: [-0.1, 0.45, 0.8], look: [-0.05, 0.35, -0.6], focus: 1.4, cInf: 14 },
    { pos: [0.1, 1.45, 0.6], look: [0.05, 1.4, -0.6], focus: 1.2, cInf: 16 },
    { pos: [-0.3, 0.95, 0.75], look: [-0.15, 0.85, -0.6], focus: 1.35, cInf: 14 },
  ];
  return {
    root, light: "golden", bg: "#3a2a4a",
    update: (t, T) => {
      const found = FOUND.filter((f) => T > f[0]);
      const last = found.length ? found[found.length - 1] : null;
      const sur = last && T - last[0] < 0.6;
      drawYouCard(you_, T, LOW, { expr: sur ? "shock" : "neutral", look: sur ? -0.5 : 0, headTilt: sur ? 6 : -3 }, (g) => {
        for (const f of found) drawBandage(g, f[1], f[2], f[3], 48, ramp(T, f[0], f[0] + 0.1));
      });
      bangs.draw(`${fq(T)}`, (g) => {
        for (const f of FOUND) drawBang(g, f[1] - 60, f[2] - 70, (T - f[0]) / 0.35, 70);
      });
      const i = found.length, base = SNAPS[Math.min(i, SNAPS.length - 1)];
      // a little push inside each snap
      const since = last ? T - last[0] : T - 48.12;
      const c = { ...base, pos: [base.pos[0], base.pos[1], base.pos[2] - Math.min(0.12, since * 0.08)] as Cam["pos"] };
      return c;
    },
  };
};
