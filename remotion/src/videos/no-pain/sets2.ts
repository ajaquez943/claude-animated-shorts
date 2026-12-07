// Stage 2 sets: the wins. Court (Achilles), campsite (bear), hospital (twins), hero beat (UNBREAKABLE), bank (robbery).
import * as THREE from "three";
import { Card, Cam, SetPiece, backdrop, blob, box, camLerp, ease, glowDisc, hash, lerp, paint, ramp, toon } from "./kit";
import { POWER, drawYouAura, you } from "./mascot";
import { FrontOpts, INK, Outfit, Pen, SKINS, bodyFront, fxPuff, fxRing } from "./toon";
import { drawBag, drawBall, drawBear, drawFire, drawHole, drawImpact, drawPop, drawQuestion, drawTwins, holdBall, holdPhone, holdStick, holdToyPistol } from "./props";

const GREEN = POWER.body;
const YOU_W = 1.05;
const fq = (T: number) => Math.round(T * 30);

const youCard = () => new Card(YOU_W, { res: 1.4 });
const drawYouCard = (c: Card, T: number, k: number, opts: FrontOpts, extra?: (g: CanvasRenderingContext2D) => void) =>
  c.draw(`${fq(T)}|${k.toFixed(3)}|${JSON.stringify(opts)}`, (g) => {
    drawYouAura(g, you("body", k), { mode: "stand", expr: "neutral", headTilt: -3, ...opts }, { color: GREEN, t: T, k });
    extra?.(g);
  });
const charCard = () => new Card(YOU_W, { res: 1.2 });
const drawChar = (c: Card, key: string, o: Outfit, opts: FrontOpts, extra?: (g: CanvasRenderingContext2D) => void) =>
  c.draw(key, (g) => { bodyFront(new Pen(g), o, { mode: "stand", ...opts }); extra?.(g); });

const lights = (root: THREE.Object3D, key: THREE.ColorRepresentation, keyI: number, sky: string, ground: string, hemiI: number, dir: [number, number, number]) => {
  const d = new THREE.DirectionalLight(key, keyI);
  d.position.set(...dir);
  root.add(d, new THREE.HemisphereLight(sky, ground, hemiI));
};
const fxCard = (w: number) => new Card(w, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true });

// ---------------------------------------------------------------- S4 court: Achilles (11.42 - 15.22)
export const courtSet = (): SetPiece => {
  const root = new THREE.Group();
  root.add(backdrop("#4f9be8", "#d6ecff"));
  const court = paint(1024, 1024, (g, w, h) => {
    g.fillStyle = "#3d6fa8"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#c8543a"; g.fillRect(w * 0.3, 0, w * 0.4, h * 0.45);
    g.strokeStyle = "#f4f1ea"; g.lineWidth = 10;
    g.strokeRect(w * 0.3, 0, w * 0.4, h * 0.45);
    g.beginPath(); g.arc(w / 2, h * 0.45, w * 0.2, 0, Math.PI); g.stroke();
    g.beginPath(); g.arc(w / 2, 0, w * 0.55, 0, Math.PI); g.stroke();
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), toon("#ffffff", court));
  floor.rotation.x = -Math.PI / 2; floor.position.set(-1.6, 0, 2.0);
  const around = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), toon("#5b6170"));
  around.rotation.x = -Math.PI / 2; around.position.y = -0.01;
  root.add(around, floor);
  // fence posts + top rail, city blocks far back
  const post = toon("#8a93a6");
  for (let i = 0; i < 9; i++) root.add(box(0.08, 3, 0.08, post, -7.6 + i * 1.5, 0, -4.2));
  root.add(box(12, 0.08, 0.08, post, -1.6, 3, -4.2));
  const fenceTex = paint(128, 128, (g) => { g.strokeStyle = "rgba(200,210,225,0.7)"; g.lineWidth = 3; for (let i = -128; i < 256; i += 22) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke(); g.beginPath(); g.moveTo(i + 128, 0); g.lineTo(i, 128); g.stroke(); } }, 24, 6);
  const fence = new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshBasicMaterial({ map: fenceTex, transparent: true, depthWrite: false }));
  fence.position.set(-1.6, 1.5, -4.2);
  root.add(fence);
  const bld = ["#e9b872", "#d27d5c", "#9fb4c7", "#c8a2c8", "#e6d3a3"];
  for (let i = 0; i < 9; i++) root.add(box(2.2 + hash(i, 1) * 2, 3 + hash(i, 2) * 6, 2, toon(bld[i % 5]), -12 + i * 3, 0, -14 - hash(i, 3) * 4));
  // hoop
  const hoopX = -1.6, hoopZ = -2.9;
  root.add(box(0.16, 3.05, 0.16, toon("#4a4f5c"), hoopX, 0, hoopZ - 0.35));
  root.add(box(1.3, 0.85, 0.06, toon("#f4f1ea"), hoopX, 2.75, hoopZ - 0.25));
  root.add(box(0.5, 0.36, 0.065, toon("#e2453c"), hoopX, 2.85, hoopZ - 0.245));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 24), toon("#ff6a2a"));
  rim.rotation.x = Math.PI / 2; rim.position.set(hoopX, 3.0, hoopZ + 0.05);
  root.add(rim);
  const net = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.15, 0.4, 12, 1, true), new THREE.MeshBasicMaterial({ color: "#ffffff", wireframe: true }));
  net.position.set(hoopX, 2.8, hoopZ + 0.05);
  root.add(net);
  lights(root, "#fff1d6", 2.6, "#dcecff", "#7a8090", 1.0, [3, 6, 3]);
  const you_ = youCard();
  const sh = blob(0.9, 0.3, 0.35);
  const ball = new Card(0.26, { dw: 100, dh: 100, ax: 50, ay: 50, res: 2 });
  const fx = fxCard(0.8);
  const swish = fxCard(1.0);
  swish.mesh.position.set(hoopX, 2.85, hoopZ + 0.15);
  root.add(you_.mesh, sh, ball.mesh, fx.mesh, swish.mesh);
  const JUMP = 11.5, LAND = 12.02, DRIB = 12.76 - 0.05, SHOOT = 13.9, SWISH = 14.5;
  return {
    root, light: "day", bg: "#4f9be8",
    update: (t, T) => {
      // position: jump, then a limp-dribble towards the hoop, then the shot
      const jt = (T - JUMP) / (LAND - JUMP), air = jt > 0 && jt < 1 ? 4 * jt * (1 - jt) * 0.55 : 0;
      const walk = ramp(T, DRIB, SHOOT - 0.2);
      const x = lerp(0.7, -0.2, walk), z = lerp(0.2, -0.6, walk);
      const limp = T > DRIB && T < SHOOT - 0.2 ? Math.abs(Math.sin((T - DRIB) * Math.PI * 2.2)) * 0.06 : 0;
      you_.mesh.position.set(x, air + limp, z);
      you_.mesh.rotation.z = T > DRIB && T < SHOOT ? Math.sin((T - DRIB) * Math.PI * 2.2) * 0.05 : 0;
      sh.position.set(x, 0.005, z);
      const reach = T < SHOOT - 0.25 ? 0.15 : ramp(T, SHOOT - 0.25, SHOOT);
      const hasBall = T < SHOOT;
      const dribble = T > DRIB && T < SHOOT - 0.3;
      drawYouCard(you_, T, 0.5, {
        mode: "stand", expr: "neutral", blink: T > LAND + 0.1 && T < LAND + 0.3 ? 1 : 0,
        prop: hasBall && !dribble ? ["hold", holdBall, reach] : null,
      });
      // ball: dribbled (bouncing beside you), then the arc to the rim and down through the net
      if (dribble) {
        const b = Math.abs(Math.sin((T - DRIB) * Math.PI * 2.2));
        ball.mesh.visible = true; ball.mesh.position.set(x + 0.42, 0.13 + b * 0.62, z + 0.05);
      } else if (T >= SHOOT && T < SWISH + 0.6) {
        const u = Math.min(1, (T - SHOOT) / (SWISH - SHOOT));
        const p0 = new THREE.Vector3(x + 0.4, 1.75, z + 0.05), p1 = new THREE.Vector3(hoopX, 3.12, hoopZ + 0.05);
        const pos = p0.clone().lerp(p1, u); pos.y += Math.sin(Math.PI * u) * 1.0;
        if (T > SWISH) pos.y = 3.12 - (T - SWISH) * 3.2;
        ball.mesh.visible = true; ball.mesh.position.copy(pos);
      } else ball.mesh.visible = false;
      ball.draw(`${fq(T)}`, (g) => drawBall(new Pen(g), 50, 50, 44, T * 6));
      // SNAP at the heel on landing
      fx.mesh.position.set(x - 0.12, 0.12, z + 0.1);
      fx.draw(`${fq(T)}`, (g) => {
        const k = (T - LAND) / 0.45;
        if (k > 0 && k < 1) { fxPuff(new Pen(g), k); drawImpact(g, 300, 330, k * 1.4, "#ff4d4d", 110); }
      });
      swish.draw(`${fq(T)}`, (g) => { const k = (T - SWISH - 0.05) / 0.5; if (k > 0 && k < 1) fxRing(new Pen(g), k); });
      // low side glide; follow the ball to the hoop
      const a: Cam = { pos: [2.4, 0.55, 3.4], look: [0.4, 0.9, 0], focus: 3.8, cInf: 10 };
      const b: Cam = { pos: [1.7, 0.6, 2.8], look: [0.0, 1.0, -0.4], focus: 3.2, cInf: 10 };
      const c: Cam = { pos: [1.4, 0.9, 2.4], look: [-1.0, 2.1, -2.0], focus: 4.6, cInf: 8 };
      return T < SHOOT ? camLerp(a, b, ease((T - 11.42) / (SHOOT - 11.42))) : camLerp(b, c, ease(ramp(T, SHOOT, SWISH)));
    },
  };
};

// ---------------------------------------------------------------- S5 campsite: the bear (15.22 - 19.02)
export const campSet = (): SetPiece => {
  const root = new THREE.Group();
  root.add(backdrop("#2a2350", "#f09a64"));
  const dirt = paint(512, 512, (g, w, h) => {
    g.fillStyle = "#4f6b3a"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { g.fillStyle = hash(i, 1) > 0.5 ? "#5d7a44" : "#435c31"; g.fillRect(hash(i, 2) * w, hash(i, 3) * h, 6, 3); }
  }, 8, 8);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), toon("#ffffff", dirt));
  ground.rotation.x = -Math.PI / 2;
  root.add(ground);
  const pine = toon("#2f5a3c"), bark = toon("#5a3a26");
  for (let i = 0; i < 14; i++) {
    const a = Math.PI * (0.05 + 0.9 * (i / 13)), r = 6 + hash(i, 1) * 5, h = 3 + hash(i, 2) * 3;
    const x = Math.cos(a) * r * 1.4, z = -Math.sin(a) * r - 1;
    root.add(box(0.25, 0.8, 0.25, bark, x, 0, z));
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.9 + hash(i, 3) * 0.5, h, 8), pine);
    c.position.set(x, 0.8 + h / 2, z);
    root.add(c);
  }
  // tent
  const tent = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.2, 3, 1), toon("#e8a23a"));
  tent.rotation.set(0, 0, Math.PI / 2); tent.rotation.y = 0.3; tent.position.set(-2.2, 0.55, -2.6);
  root.add(tent);
  // log seat + fire ring
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.6, 12), toon("#7a5032"));
  log.rotation.z = Math.PI / 2; log.position.set(-0.2, 0.2, -0.3);
  root.add(log);
  const stone = toon("#8a8a96");
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11), stone); s.position.set(1.1 + Math.cos(a) * 0.38, 0.06, 0.25 + Math.sin(a) * 0.3); root.add(s); }
  for (const r of [0.5, -0.6]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 8), toon("#5a3a26")); l.rotation.set(Math.PI / 2, 0, r); l.position.set(1.1, 0.08, 0.25); root.add(l); }
  const fire = new Card(0.7, { dw: 400, dh: 500, ax: 200, ay: 470, soft: true, additive: true });
  fire.mesh.position.set(1.1, 0.06, 0.3);
  const fireGlow = glowDisc(2.4, "#ff9a3a");
  fireGlow.position.set(1.1, 0.5, 0.2);
  const fireLight = new THREE.PointLight("#ff9a4a", 6, 8, 1.4);
  fireLight.position.set(1.1, 0.6, 0.4);
  root.add(fire.mesh, fireGlow, fireLight);
  lights(root, "#ff9a5e", 1.0, "#8a6fa8", "#2a2030", 0.7, [-4, 3, 2]);
  const you_ = youCard();
  you_.mesh.position.set(-0.2, 0.12, -0.2);
  const bear = new Card(1.3, { dw: 600, dh: 600, ax: 300, ay: 580, res: 1.1 });
  bear.mesh.scale.x = -1; // faces right, towards You
  const bsh = blob(1.5, 0.5, 0.35);
  const fx = fxCard(1.0);
  root.add(you_.mesh, bear.mesh, bsh, fx.mesh);
  const LUNGE = 15.25, GIVEUP = 18.25;
  return {
    root, light: "golden", bg: "#2a2350",
    update: (t, T) => {
      const lunge = ease(ramp(T, LUNGE, LUNGE + 0.35));
      const bx = lerp(-2.4, -0.98, lunge);
      bear.mesh.position.set(bx, 0, -0.45);
      bsh.position.set(bx, 0.005, -0.45);
      const shaking = T > LUNGE + 0.4 && T < GIVEUP;
      const shake = shaking ? Math.sin((T - LUNGE) * 22) * 0.12 : 0;
      bear.mesh.rotation.z = shaking ? Math.sin((T - LUNGE) * 22) * 0.025 : 0;
      const conf = ramp(T, GIVEUP, GIVEUP + 0.3);
      bear.draw(`${fq(T)}`, (g) => drawBear(g, shake, T < LUNGE + 0.3 ? 0.2 : 1 - conf * 0.7, conf));
      // you: calm, slowly turning the marshmallow over the fire
      const toast = ramp(T, 15.6, 18.8);
      drawYouCard(you_, T, 0.5, { mode: "sit", expr: "neutral", look: 0.6, prop: ["hold", holdStick(toast), 0.55 + Math.sin(T * 2) * 0.04], tilt: shaking ? Math.sin((T - LUNGE) * 22) * 1.2 : 0 });
      fire.draw(`${fq(T)}`, (g) => drawFire(g, T));
      fire.tint(1.7, 1.5, 1.3);
      const fl = 0.85 + 0.15 * Math.sin(T * 13) * Math.sin(T * 7.3);
      fireLight.intensity = 6 * fl;
      (fireGlow.material as THREE.MeshBasicMaterial).color.set("#ff9a3a").multiplyScalar(0.8 * fl);
      fx.mesh.position.set(-0.95, 1.35, -0.3);
      fx.draw(`${fq(T)}`, (g) => drawQuestion(g, 300, 300, (T - GIVEUP - 0.15) / 0.4, 150));
      const a: Cam = { pos: [0.1, 0.95, 3.9], look: [-0.25, 0.6, -0.3], focus: 4.1, cInf: 10 };
      const b: Cam = { pos: [-0.05, 0.9, 3.1], look: [-0.3, 0.6, -0.3], focus: 3.3, cInf: 12 };
      const cam = camLerp(a, b, ease((T - 15.22) / 3.8));
      if (shaking) { cam.pos[0] += Math.sin(T * 40) * 0.008; }
      return cam;
    },
  };
};

// ---------------------------------------------------------------- S6 hospital: twins (19.02 - 23.86)
const NURSE: Outfit = { jacket: "#5fb7b0", pants: "#5fb7b0", boots: "#f4f1ea", hat: "hair", hair: "#3a2a22", skin: SKINS[3] };
export const hospitalSet = (): SetPiece => {
  const root = new THREE.Group();
  root.add(backdrop("#cfe8e4", "#eaf6f4"));
  const tiles = paint(256, 256, (g, w, h) => { g.fillStyle = "#e6ece9"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9d3cf"; g.lineWidth = 4; for (let i = 0; i <= w; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, 6, 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), toon("#ffffff", tiles));
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);
  const wall = toon("#a9d8cf");
  root.add(box(12, 4, 0.2, wall, 0, 0, -2.2), box(0.2, 4, 8, wall, -3.0, 0, 1.6));
  root.add(box(12, 0.12, 0.06, toon("#7fbfb3"), 0, 1.0, -2.08));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshBasicMaterial({ color: new THREE.Color("#cfeeff").multiplyScalar(1.5) }));
  win.position.set(-1.7, 2.1, -2.09);
  root.add(win);
  // bed with rails, heart monitor
  const white = toon("#f4f4f2"), metal = toon("#b8c0c8"), sheet = toon("#d6eef5");
  root.add(box(1.4, 0.5, 2.2, metal, 0, 0, -1.0), box(1.36, 0.2, 2.1, white, 0, 0.5, -1.0), box(1.4, 0.9, 0.08, metal, 0, 0, -2.1));
  root.add(box(0.85, 0.2, 0.42, white, 0, 0.7, -1.75));
  root.add(box(1.42, 0.14, 1.4, sheet, 0, 0.7, -0.45));
  root.add(box(0.05, 0.25, 1.0, metal, 0.72, 0.7, -0.9), box(0.05, 0.25, 1.0, metal, -0.72, 0.7, -0.9));
  root.add(box(0.08, 1.5, 0.08, metal, -1.2, 0, -1.7), box(0.55, 0.42, 0.25, toon("#3a4050"), -1.2, 1.5, -1.7));
  const screen = new Card(0.44, { dw: 440, dh: 300, ax: 220, ay: 300, res: 1 });
  screen.mesh.position.set(-1.2, 1.55, -1.57);
  root.add(screen.mesh);
  lights(root, "#ffffff", 2.0, "#e8fff8", "#9ab0aa", 1.2, [2, 5, 3]);
  const you_ = youCard();
  const pivot = new THREE.Group(); pivot.position.set(0, 0.72, -1.15);
  you_.mesh.position.set(0, -0.2, 0); pivot.add(you_.mesh);
  const nurse = charCard();
  nurse.mesh.position.set(1.25, 0, -0.5);
  const nsh = blob(0.8, 0.3, 0.3); nsh.position.set(1.25, 0.005, -0.5);
  const fx = fxCard(0.9);
  fx.mesh.position.set(0.3, 1.75, -0.9);
  root.add(pivot, nurse.mesh, nsh, fx.mesh);
  const LOOKUP = 20.62 - 0.07, ASK = 21.96 - 0.07;
  return {
    root, light: "day", bg: "#cfe8e4",
    update: (t, T) => {
      const looking = T >= LOOKUP;
      drawYouCard(you_, T, 0.5, { mode: "sit", expr: "neutral", look: looking ? 1 : 0, headTilt: looking ? -3 : 5, prop: ["hold", holdPhone, looking ? 0.05 : 0.2] });
      const nexpr = T >= ASK + 0.15 ? "shock" : "smile";
      drawChar(nurse, `${nexpr}|${fq(T) % 2}`, NURSE, { expr: nexpr, look: -1, prop: ["hold", (p, hx, hy, u) => drawTwins(p, hx - 18 * u, hy - 28 * u, 1.2 * u / 2.36), 0.3], facing: -1, seed: 7 });
      screen.draw(`${fq(T)}`, (g) => {
        g.fillStyle = "#16202a"; g.fillRect(0, 0, 440, 300);
        g.strokeStyle = "#5fffa0"; g.lineWidth = 6; g.beginPath();
        for (let x = 0; x <= 440; x += 4) { const ph = (x / 440 + T * 0.8) % 1, beat = ph > 0.45 && ph < 0.55 ? Math.sin((ph - 0.45) * 31.4) * 90 : 0; g.lineTo(x, 160 - beat); }
        g.stroke();
      });
      fx.draw(`${fq(T)}`, (g) => drawQuestion(g, 300, 300, (T - ASK) / 0.4, 150));
      const a: Cam = { pos: [0.75, 1.55, 3.7], look: [0.62, 1.0, -0.8], focus: 4.4, cInf: 8 };
      const b: Cam = { pos: [0.7, 1.5, 3.1], look: [0.62, 1.0, -0.8], focus: 3.8, cInf: 10 };
      return camLerp(a, b, ease((T - 19.02) / 4.8));
    },
  };
};

// ---------------------------------------------------------------- S8 bank robbery (26.18 - 32.36)
const ROBBER: Outfit = { jacket: "#2b2b33", pants: "#24242c", boots: INK, hat: "beanie", cap: "#1e1e24", hair: "#2a1a14", skin: SKINS[1] };
const LADY: Outfit = { jacket: "#c25a7a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#c9c9d4", dress: "#7b5ac9", skin: SKINS[2] };
export const bankSet = (): SetPiece => {
  const root = new THREE.Group();
  root.add(backdrop("#e8dcc4", "#f4eee0"));
  const marble = paint(256, 256, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#e9e3d6" : "#b9a98c"; g.fillRect(i * 64, j * 64, 64, 64); } }, 6, 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toon("#ffffff", marble));
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);
  const wall = toon("#efe4cc");
  root.add(box(14, 5, 0.2, wall, 0, 0, -3.2), box(0.2, 5, 10, wall, 4.2, 0, 1.0));
  const col = toon("#f7f1e3");
  for (const x of [-3.2, -1.2, 0.8]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 4.6, 16), col); c.position.set(x, 2.3, -2.9); root.add(c); }
  // teller counter + sign
  root.add(box(6, 1.1, 0.7, toon("#7a4b2e"), -1.2, 0, -2.2), box(6.1, 0.08, 0.8, toon("#d9b25a"), -1.2, 1.1, -2.2));
  const sign = new Card(1.6, { dw: 400, dh: 120, ax: 200, ay: 60, res: 1.2 });
  sign.draw("s", (g) => { g.fillStyle = "#2a5a3a"; g.fillRect(0, 0, 400, 120); g.strokeStyle = "#d9b25a"; g.lineWidth = 8; g.strokeRect(6, 6, 388, 108); g.font = "900 70px 'Inter Display', Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#f4e6b0"; g.fillText("BANK", 200, 64); });
  sign.mesh.position.set(-1.2, 3.2, -3.05);
  root.add(sign.mesh);
  // door on the right wall
  root.add(box(0.1, 2.4, 1.3, toon("#5a3a26"), 4.1, 0, 0.8));
  // queue posts + rope
  const brass = toon("#d9b25a"), rope = toon("#b8323a");
  for (const x of [-1.0, 0.45, 1.9]) root.add(box(0.07, 0.95, 0.07, brass, x, 0, 0.55));
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.9, 8), rope); r.rotation.z = Math.PI / 2; r.position.set(0.45, 0.85, 0.55); root.add(r);
  lights(root, "#fff4e0", 2.2, "#fff8ec", "#a89878", 1.1, [-2, 5, 4]);
  const you_ = youCard();
  you_.mesh.position.set(0, 0, 0);
  const lady = charCard(); lady.mesh.position.set(0.95, 0, -0.15); lady.mesh.scale.x = -1;
  const robber = charCard();
  const shs = [blob(0.8, 0.3, 0.3), blob(0.8, 0.3, 0.3), blob(0.8, 0.3, 0.3)];
  shs[0].position.set(0, 0.005, 0); shs[1].position.set(0.95, 0.005, -0.15);
  const pop = new Card(0.9, { dw: 600, dh: 400, ax: 300, ay: 200, soft: true });
  root.add(you_.mesh, lady.mesh, robber.mesh, pop.mesh, ...shs);
  const ENTER = 26.2, BANG = 27.3, ASK = 27.78 - 0.07, HOLE = 29.64 - 0.07;
  return {
    root, light: "day", bg: "#e8dcc4",
    update: (t, T) => {
      const rin = ease(ramp(T, ENTER, ENTER + 0.5));
      const rx = lerp(3.6, 1.85, rin);
      robber.mesh.position.set(rx, Math.abs(Math.sin(T * 9)) * 0.04 * (rin < 1 ? 1 : 0), 0.9);
      shs[2].position.set(rx, 0.005, 0.9);
      const recoil = T > BANG && T < BANG + 0.2 ? 1 - (T - BANG) / 0.2 : 0;
      drawChar(robber, `${fq(T)}`, ROBBER, { expr: T > BANG + 0.4 ? "nervous" : "stern", look: -1, facing: -1, seed: 11, phase: T * 2, mode: rin < 1 ? "stroll" : "stand",
        prop: ["hold", holdToyPistol, 0.95 + recoil * 0.1] }, (g) => drawBag(new Pen(g), 170, 690, 1.1));
      // the hole appears on the shot
      const hole = T > BANG + 0.05 ? 1 : 0;
      const smoke = (T - HOLE) / 1.4;
      drawYouCard(you_, T, 1, { mode: "stand", expr: "neutral", headTilt: T > HOLE + 0.2 ? 9 : -3, look: T > HOLE + 0.2 ? -0.6 : T > BANG ? 0.5 : 0 },
        (g) => drawHole(g, 222, 520, 13, hole, smoke));
      const pointing = T > ASK;
      drawChar(lady, `${pointing}|${fq(T) % 2}`, LADY, { expr: pointing ? "shock" : "nervous", look: 1, seed: 5, prop: pointing ? ["hold", () => undefined, 0.9] : null });
      // POP at the toy pistol's muzzle
      pop.mesh.position.set(rx + 0.2, 1.0, 0.95);
      pop.mesh.scale.setScalar(1);
      pop.draw(`${fq(T)}`, (g) => drawPop(g, (T - BANG) / 0.45));
      // wide on the queue with the robber at the door; then the lady; then a close-up of the sleeve
      if (T < ASK) {
        const kick = T > BANG && T < BANG + 0.25 ? Math.sin((T - BANG) * 90) * 0.03 : 0;
        const c = camLerp({ pos: [1.0, 1.35, 6.2], look: [0.95, 0.95, 0.2], focus: 5.6, cInf: 6 }, { pos: [1.0, 1.3, 5.8], look: [0.95, 0.95, 0.2], focus: 5.3, cInf: 6 }, ease((T - ENTER) / 1.5));
        c.pos[0] += kick; c.pos[1] += kick;
        return c;
      }
      if (T < HOLE) return camLerp({ pos: [0.7, 1.4, 2.4], look: [0.55, 1.05, -0.1], focus: 2.5, cInf: 12 }, { pos: [0.65, 1.38, 2.0], look: [0.55, 1.05, -0.1], focus: 2.15, cInf: 12 }, ease((T - ASK) / (HOLE - ASK)));
      return camLerp({ pos: [-0.3, 1.2, 1.5], look: [-0.14, 1.14, 0], focus: 1.5, cInf: 14 }, { pos: [-0.28, 1.18, 1.3], look: [-0.14, 1.12, 0], focus: 1.3, cInf: 14 }, ease((T - HOLE) / 2.7));
    },
  };
};
