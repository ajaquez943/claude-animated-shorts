// Sets for "What If You Couldn't Feel Pain?". Each set is built once when its shot starts and posed every frame.
// Times are video seconds (T), matched to captions.json: each reaction lands 0-3 frames before its caption.
import * as THREE from "three";
import { Card, SetPiece, backdrop, blob, box, camLerp, ease, glowDisc, paint, ramp, toon, Cam, lerp, hash } from "./kit";
import { POWER, YOU, drawYouAura, you } from "./mascot";
import { FrontOpts, Pen, fxBurst, fxRing } from "./toon";
import { drawAnt, drawClock, drawImpact, drawPainSpark, drawQuestion, drawZz } from "./props";

const GREEN = POWER.body;
const HEIGHT = 1.75; // You's card: 600 design units -> 1.05 m wide, so the 1000-unit height = 1.75 m
const YOU_W = (HEIGHT * 600) / 1000;
const FPS = 30;
const fq = (T: number) => Math.round(T * FPS); // frame-quantised keys (no redraw within a frame)

/** You with the aura, redrawn only when the pose changes */
const youCard = () => new Card(YOU_W, { res: 1.4 });
const drawYouCard = (c: Card, T: number, k: number, opts: FrontOpts, flicker?: number) =>
  c.draw(`${fq(T)}|${k.toFixed(3)}|${JSON.stringify(opts)}|${flicker}`, (g) =>
    drawYouAura(g, you("body", k, flicker), { mode: "stand", expr: "neutral", headTilt: -3, ...opts }, { color: GREEN, t: T, k }));

const lights = (root: THREE.Object3D, key: THREE.ColorRepresentation, keyI: number, sky: string, ground: string, hemiI: number, dir: [number, number, number]) => {
  const d = new THREE.DirectionalLight(key, keyI);
  d.position.set(...dir);
  root.add(d, new THREE.HemisphereLight(sky, ground, hemiI));
};

// ---------------------------------------------------------------- S1 hook: the dark stage (0 - 4.14)
/** the dark stage. hook: eyes ignite on "ANY pain?"; hero: full aura, flare on "UNBREAKABLE."; end: the aura dies on "die" */
export const stageSet = (mode: "hook" | "hero" | "end" = "hook"): SetPiece => {
  const root = new THREE.Group();
  root.add(backdrop("#05070f", "#141a33"));
  const floorTex = paint(512, 512, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, "#2a3158"); gr.addColorStop(0.6, "#161b33"); gr.addColorStop(1, "#0a0d1c");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(120,140,220,0.18)"; g.lineWidth = 3;
    for (let r = 60; r < 256; r += 48) { g.beginPath(); g.arc(w / 2, h / 2, r, 0, Math.PI * 2); g.stroke(); }
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), toon("#ffffff", floorTex));
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);
  // a ring of low stone blocks far back (silhouettes for the ink to catch)
  const stone = toon("#232a4a");
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.15 + 0.7 * (i / 8)), r = 7.5 + hash(i, 1) * 1.5, h = 0.6 + hash(i, 2) * 2.4;
    const b = box(0.9 + hash(i, 3), h, 0.9, stone, Math.cos(a) * r * 1.2, 0, -Math.sin(a) * r);
    b.rotation.y = hash(i, 4) * 2;
    root.add(b);
  }
  lights(root, "#7a8cff", 1.0, "#4a5aa0", "#0a0c18", 1.1, [-3, 6, 4]);
  const aura = new THREE.PointLight(GREEN, 0, 7, 1.6);
  aura.position.set(0, 1.0, 0.6);
  root.add(aura);
  const pool = glowDisc(3.2, GREEN, true);
  pool.position.y = 0.01;
  const halo = glowDisc(1.9, GREEN);
  halo.position.set(0, 1.35, -0.3); halo.renderOrder = 0;
  root.add(pool, halo);
  const sh = blob(1.0, 0.35, 0.5);
  const you_ = youCard();
  const burst = new Card(2.4, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true });
  burst.mesh.position.set(0, 1.42, 0.05);
  root.add(sh, you_.mesh, burst.mesh);
  // dust motes drifting in the dark
  const motes = new THREE.Group();
  for (let i = 0; i < 40; i++) {
    const m = glowDisc(0.05 + hash(i, 5) * 0.05, "#9fb0ff");
    m.position.set((hash(i, 6) - 0.5) * 6, hash(i, 7) * 3.5, (hash(i, 8) - 0.5) * 4 - 0.5);
    motes.add(m);
  }
  root.add(motes);
  const IGNITE = mode === "hero" ? 24.68 - 0.07 : 2.42 - 0.07, DIE = 53.6 - 0.07;
  return {
    root, light: "day", bg: "#05070f",
    update: (t, T) => {
      const k = mode === "hook" ? ramp(T, IGNITE, IGNITE + 0.5) : mode === "hero" ? 0.8 + 0.2 * ramp(T, IGNITE, IGNITE + 0.2) : 0.25 * (1 - ramp(T, DIE, DIE + 1.2));
      const flare = mode === "end" ? 0 : Math.exp(-Math.max(0, T - IGNITE) * 5) * (T >= IGNITE ? 1 : 0);
      // hook: head down + eyes closed until the ignition, then the eyes snap open. end: the eyes slowly close after "die"
      const closed = mode === "hook" ? (T < IGNITE ? 1 : 0) : mode === "end" ? ramp(T, DIE + 0.6, DIE + 1.6) : 0;
      drawYouCard(you_, T, k, { blink: closed, headTilt: closed > 0.5 ? 6 : -3, expr: "neutral" });
      burst.draw(`${fq(T)}`, (g) => {
        const bt = (T - IGNITE) / 0.6;
        if (bt > 0 && bt < 1) fxRing(new Pen(g), bt);
      });
      burst.tint(1.6, 2.4, 1.7);
      aura.intensity = 6 * k + 10 * flare;
      const c = new THREE.Color(GREEN);
      (pool.material as THREE.MeshBasicMaterial).color.copy(c).multiplyScalar(0.9 * k + 1.5 * flare);
      (halo.material as THREE.MeshBasicMaterial).color.copy(c).multiplyScalar(0.16 * k + 0.5 * flare);
      motes.children.forEach((m, i) => { m.position.y = (hash(i, 7) * 3.5 + T * (0.05 + 0.08 * hash(i, 9))) % 3.5; });
      // very slow push-in, a small kick on the ignition
      const kick = flare * 0.06;
      const cam = mode === "hook" ? camLerp(
        { pos: [0, 1.1, 4.3], look: [0, 1.05, 0], fov: 40, focus: 4.3, cInf: 10 },
        { pos: [0, 1.3, 3.0], look: [0, 1.2, 0], fov: 40, focus: 3.0, cInf: 12 }, ease(T / 4.14))
        : mode === "hero" ? camLerp(
        { pos: [0.5, 0.45, 3.3], look: [0, 1.35, 0], fov: 40, roll: -2, focus: 3.3, cInf: 10 },
        { pos: [0.35, 0.5, 2.6], look: [0, 1.4, 0], fov: 40, roll: -5, focus: 2.6, cInf: 12 }, ease((T - 23.86) / 2.32))
        : camLerp(
        { pos: [0, 1.35, 3.0], look: [0, 1.3, 0], fov: 40, focus: 3.0, cInf: 12 },
        { pos: [0, 1.15, 5.8], look: [0, 1.05, 0], fov: 40, focus: 5.8, cInf: 10 }, ease((T - 51.92) / 6));
      cam.pos[1] += kick * Math.sin(T * 80);
      return cam;
    },
  };
};

// ---------------------------------------------------------------- S2 bedroom wake-up (4.14 - 8.52)
export const bedroomSet = (): SetPiece => {
  const root = new THREE.Group();
  root.add(backdrop("#9fd0ff", "#e8f4ff"));
  const planks = paint(512, 512, (g, w, h) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = ["#c98d5a", "#bf8350", "#d39765", "#c48a55"][i % 4]; g.fillRect(0, (i * h) / 8, w, h / 8);
      g.fillStyle = "rgba(60,30,20,0.35)"; g.fillRect(0, (i * h) / 8, w, 3);
      g.fillRect(((i * 197) % w), (i * h) / 8, 3, h / 8);
    }
  }, 3, 3);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), toon("#ffffff", planks));
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);
  const paper = paint(256, 256, (g, w, h) => {
    g.fillStyle = "#7fb0c9"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#8fbdd4"; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 28, h);
  }, 6, 2);
  const wallM = toon("#ffffff", paper);
  root.add(box(12, 4, 0.2, wallM, 0, 0, -2.2)); // back wall
  const side = box(0.2, 4, 8, wallM, -3.2, 0, 1.6);
  root.add(side);
  // window on the back wall: frame + bright sky panel (blooms a little)
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.3), new THREE.MeshBasicMaterial({ color: new THREE.Color("#bfe6ff").multiplyScalar(1.6) }));
  win.position.set(1.4, 2.15, -2.09);
  const frameM = toon("#f4efe4");
  root.add(win, box(1.8, 0.1, 0.12, frameM, 1.4, 1.45, -2.06), box(1.8, 0.1, 0.12, frameM, 1.4, 2.8, -2.06),
    box(0.1, 1.4, 0.12, frameM, 0.55, 1.45, -2.06), box(0.1, 1.4, 0.12, frameM, 2.25, 1.45, -2.06), box(0.06, 1.3, 0.1, frameM, 1.4, 1.5, -2.05));
  // poster
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.0), toon("#ffffff", paint(140, 200, (g) => {
    g.fillStyle = "#ffcc4d"; g.fillRect(0, 0, 140, 200); g.fillStyle = "#e2453c"; g.beginPath(); g.arc(70, 90, 40, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#241726"; g.font = "900 26px Inter"; g.textAlign = "center"; g.fillText("BALL", 70, 175);
  })));
  poster.position.set(-1.5, 2.2, -2.09);
  root.add(poster);
  // bed: frame, mattress, pillow, blanket (the blanket hides You's legs)
  const wood = toon("#8a5a3a"), white = toon("#f6f3ec"), blanket = toon("#4f74c8");
  root.add(box(1.5, 0.35, 2.3, wood, 0, 0, -0.95), box(1.5, 1.0, 0.12, wood, 0, 0, -2.08));
  root.add(box(1.4, 0.22, 2.2, white, 0, 0.35, -0.95));
  const pillow = box(0.9, 0.2, 0.45, white, 0, 0.57, -1.75);
  root.add(pillow);
  const blanketM = box(1.46, 0.16, 1.45, blanket, 0, 0.57, -0.38);
  root.add(blanketM);
  // nightstand + alarm clock card
  root.add(box(0.55, 0.6, 0.5, wood, 1.1, 0, -1.6));
  const clock = new Card(0.3, { dw: 300, dh: 300, ax: 150, ay: 290, res: 1.5 });
  clock.mesh.position.set(1.1, 0.6, -1.5);
  root.add(clock.mesh);
  lights(root, "#fff1d6", 2.4, "#dcecff", "#b49a78", 1.0, [3, 5, 2]);
  // sunbeam from the window
  const beam = glowDisc(2.5, "#fff2c0");
  beam.position.set(0.9, 1.4, -1.0); beam.rotation.set(-0.4, 0, 0.5);
  root.add(beam);
  // You sits up in bed: the card pivots at the hips (design y ~ 900 in sit mode)
  const pivot = new THREE.Group();
  pivot.position.set(0, 0.6, -1.1);
  const you_ = youCard();
  you_.mesh.position.set(0, -0.2, 0); // soles slightly under the blanket
  pivot.add(you_.mesh);
  root.add(pivot);
  const fx = new Card(1.2, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true });
  fx.mesh.position.set(0.25, 1.75, -0.9);
  root.add(fx.mesh);
  const SIT = 4.45, OPEN = 5.45, ZERO = 7.12 - 0.07;
  return {
    root, light: "day", bg: "#9fd0ff",
    update: (t, T) => {
      const up = ramp(T, SIT, SIT + 0.45);
      pivot.rotation.x = lerp(-1.25, 0, up);
      const zero = ramp(T, ZERO, ZERO + 0.15);
      const k = 0.5 + 0.5 * Math.exp(-Math.max(0, T - ZERO) * 3) * (T >= ZERO ? 1 : 0);
      const eyesClosed = T < OPEN - 0.5 ? 1 : T < OPEN ? 1 - ramp(T, OPEN - 0.5, OPEN) : 0;
      drawYouCard(you_, T, T < SIT ? 0 : k * up, { mode: "sit", blink: eyesClosed, expr: T >= ZERO ? "neutral" : "neutral", look: T > 6.3 && T < 7.0 ? 1 : 0 });
      clock.draw(`${fq(T)}`, (g) => drawClock(g, T < SIT + 0.3 ? T : 0));
      fx.draw(`${fq(T)}`, (g) => {
        if (T < SIT) drawZz(g, 330, 380, T);
        const rt = (T - ZERO) / 0.5;
        if (rt > 0 && rt < 1) fxRing(new Pen(g), rt);
      });
      // push-in on "ZERO."
      const a: Cam = { pos: [1.5, 1.9, 1.7], look: [0, 0.95, -1.1], focus: 3.2, cInf: 8 };
      const b: Cam = { pos: [0.9, 1.65, 1.0], look: [0, 1.15, -1.1], focus: 2.3, cInf: 10 };
      const c: Cam = { pos: [0.12, 1.25, 0.45], look: [0, 0.98, -1.0], focus: 1.5, cInf: 14 };
      const cam = T < ZERO ? camLerp(a, b, ease((T - 4.14) / (ZERO - 4.14))) : camLerp(b, c, ease(zero));
      return cam;
    },
  };
};

// ---------------------------------------------------------------- S3 bullet ant (8.52 - 11.42)
export const antSet = (): SetPiece => {
  const root = new THREE.Group();
  root.add(backdrop("#5aa6ee", "#cfe8ff"));
  const grass = paint(512, 512, (g, w, h) => {
    g.fillStyle = "#6cbf4a"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const x = hash(i, 1) * w, y = hash(i, 2) * h;
      g.strokeStyle = hash(i, 3) > 0.5 ? "#5aa83c" : "#82d15c"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hash(i, 4) - 0.5) * 8, y - 10 - hash(i, 5) * 10); g.stroke();
    }
  }, 6, 6);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon("#ffffff", grass));
  ground.rotation.x = -Math.PI / 2;
  root.add(ground);
  // background park: round bushes and a couple of trees
  const bush = toon("#3f9a43"), trunk = toon("#7a5032"), leaf = toon("#4caf50");
  for (let i = 0; i < 7; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.7 + hash(i, 1) * 0.6, 20, 14), bush);
    s.position.set(-6 + i * 2 + hash(i, 2), 0.3, -6 - hash(i, 3) * 3);
    root.add(s);
  }
  for (const [x, z] of [[-3, -9], [4, -11]]) {
    root.add(box(0.45, 2.6, 0.45, trunk, x, 0, z));
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8, 1), leaf);
    c.position.set(x, 3.6, z);
    root.add(c);
  }
  // picnic blanket
  const check = paint(256, 256, (g, w, h) => {
    g.fillStyle = "#fff3ea"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(226,69,60,0.85)";
    for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 32, h); g.fillRect(0, i * 64, w, 32); }
  }, 2, 2);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), toon("#ffffff", check));
  cloth.rotation.x = -Math.PI / 2; cloth.position.set(0, 0.006, -0.3);
  root.add(cloth);
  lights(root, "#fff1d6", 2.6, "#dcecff", "#7a9a58", 1.0, [3, 6, 3]);
  const you_ = youCard();
  you_.mesh.position.set(0, 0, -0.5);
  const sh = blob(1.2, 0.5, 0.3); sh.position.set(0, 0.008, -0.5);
  // the ant: 0.55 m long cartoon, walking in from the right towards your sneaker
  const ant = new Card(0.42, { dw: 600, dh: 400, ax: 300, ay: 372, res: 1.4 });
  const antSh = blob(0.5, 0.18, 0.35);
  const fx = new Card(0.9, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true });
  const spark = new Card(0.36, { dw: 300, dh: 600, ax: 150, ay: 560, soft: true });
  spark.mesh.position.set(0.18, 0.1, -0.42);
  root.add(you_.mesh, sh, ant.mesh, antSh, fx.mesh, spark.mesh);
  const STING = 9.35, NOTHING = 10.12 - 0.07;
  return {
    root, light: "day", bg: "#5aa6ee",
    update: (t, T) => {
      const walk = ramp(T, 8.52, STING - 0.1);
      const ax = lerp(1.0, 0.42, walk);
      ant.mesh.position.set(ax, 0, -0.25);
      antSh.position.set(ax - 0.05, 0.008, -0.25);
      const sting = T < STING ? ramp(T, STING - 0.25, STING) : 1 - ramp(T, STING + 0.25, STING + 0.6);
      const conf = ramp(T, NOTHING + 0.25, NOTHING + 0.5);
      ant.draw(`${fq(T)}`, (g) => drawAnt(g, walk < 1 ? T * 2.2 : 0, sting, conf));
      // sit on the blanket, deadpan; one slow blink on "Nothing."
      const bl = T > NOTHING + 0.15 && T < NOTHING + 0.45 ? Math.sin(((T - NOTHING - 0.15) / 0.3) * Math.PI) : 0;
      drawYouCard(you_, T, 0.5, { mode: "sit", blink: bl, look: T > STING && T < NOTHING ? 0.8 : 0 });
      fx.mesh.position.set(0.25, 0.12, -0.2);
      fx.draw(`${fq(T)}`, (g) => {
        drawImpact(g, 300, 300, (T - STING) / 0.3, "#ff4d4d", 90);
        drawQuestion(g, 470, 140, (T - NOTHING - 0.3) / 0.4, 130);
      });
      spark.draw(`${fq(T)}`, (g) => { const st = (T - STING - 0.08) / 0.85; if (st > 0 && st < 1) drawPainSpark(g, st); });
      // macro: low, close to the ground, shallow focus on the ant; drifts up to your face for "Nothing."
      const a: Cam = { pos: [0.9, 0.35, 1.9], look: [0.3, 0.55, -0.35], fov: 40, focus: 2.2, cInf: 14 };
      const b: Cam = { pos: [0.7, 0.35, 1.55], look: [0.3, 0.5, -0.35], fov: 40, focus: 1.9, cInf: 14 };
      const c: Cam = { pos: [0.25, 0.85, 1.0], look: [0.05, 0.5, -0.5], fov: 40, focus: 1.55, cInf: 14 };
      return T < NOTHING - 0.15 ? camLerp(a, b, ease((T - 8.52) / (NOTHING - 8.67))) : camLerp(b, c, ease(ramp(T, NOTHING - 0.15, NOTHING + 0.35)));
    },
  };
};

export { YOU };

export const hookSet = () => stageSet("hook");
export const heroSet = () => stageSet("hero");
export const endSet = () => stageSet("end");
