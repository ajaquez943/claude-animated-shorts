// Sets for "What If You Became the Reaper in Bleach?" (Crazy Theory #6). Times are video seconds (captions.json).
// All designs original.
import * as THREE from "three";
import { Card, backdrop, box, camLerp, ease, glowDisc, hash, lerp, ramp, toon } from "../no-pain/kit";
import { YOU } from "../no-pain/mascot";
import { Pen, fxPuff, fxRing } from "../no-pain/toon";
import { drawWord } from "../no-pain/props";
import { Cam2, Set2, fxCard, lights, noink, shake } from "../pirate/sets";
import { puffyClouds } from "../luffy/sets";
import { BLUE, BRO, BRUTE, CALM, FINAL, FOX, FRIEND, GRUNT, INK, REAPER, RED, SIS, VIOLET, charCard, city, drawChar, fq, holdBlade, moon, roofHouse, stars, tower, townRoofs, whiteWall } from "./kit";

const ground = (root: THREE.Object3D, col: string, w = 120, d = 120, z = -30) => { const g = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon(col)); g.rotation.x = -Math.PI / 2; g.position.z = z; root.add(g); return g; };
const ring = (root: THREE.Object3D, w = 2.6) => { const r = fxCard(w); root.add(r.mesh); return r; };
const pulse = (r: Card, T: number, at: number, dur = 0.5, tint: [number, number, number] = [1.2, 1.8, 2.4]) => { r.draw(`${fq(T)}`, (g) => { const k = (T - at) / dur; if (k > 0 && k < 1) fxRing(new Pen(g), k); }); r.tint(...tint); };
const word = (root: THREE.Object3D) => { const w = fxCard(2.4); root.add(w.mesh); return w; };

// ================================================================ your town rooftop: you become a reaper (night) / the ending (sunset)
export const roofSet = (mode: "night" | "sunset", T0: number, TURN: number, FRIEND_AT: number): Set2 => {
  const night = mode === "night";
  const root = new THREE.Group();
  root.add(backdrop(night ? "#070b2a" : "#3a1f6a", night ? "#28306a" : "#ff8a4a"));
  if (night) { stars(root); moon(root, 8, 26, -95, 7); } else { const sun = glowDisc(44, "#ffc08a"); (sun.material as THREE.MeshBasicMaterial).color.set("#ffc08a").multiplyScalar(1.7); sun.position.set(-6, 6, -95); root.add(sun); puffyClouds(root, 7, 14, -80); }
  townRoofs(root, night);
  if (!night) { // a faint white city in the clouds: the place you left
    const ghost = new THREE.Group(); tower(ghost, 0, 0, 1.4); for (let i = 0; i < 9; i++) roofHouse(ghost, -14 + i * 3.5, 4, 2.8, 2.6, 2.4, i);
    ghost.traverse((o) => { const mesh = o as THREE.Mesh; if (mesh.isMesh) { const m = (mesh.material as THREE.MeshToonMaterial).clone(); m.transparent = true; m.opacity = 0.45; m.color.set("#fff4fa"); mesh.material = m; } });
    ghost.position.set(4, 14, -80); root.add(noink(ghost));
  }
  const roof = box(8, 0.4, 8, toon(night ? "#3a3a52" : "#8a5a5a"), 0, -0.2, 0); root.add(roof);
  root.add(box(8, 0.5, 0.2, toon(night ? "#4a4a62" : "#9a6a6a"), 0, 0.25, 3.9));
  const you_ = charCard(); you_.mesh.position.set(0, 0, 1.2); root.add(you_.mesh);
  const fr = charCard(0.95); fr.mesh.position.set(-1.1, 0, 0.6); root.add(fr.mesh); fr.mesh.visible = night;
  const r = ring(root); r.mesh.position.set(0, 1.2, 1.3);
  lights(root, night ? "#9ab0ff" : "#ffb07a", night ? 1.2 : 2.2, night ? "#4a5a9a" : "#8a6aaa", night ? "#0a0a18" : "#2a1a30", 0.9, night ? [4, 6, 3] : [-6, 3, 4]);
  return {
    root, light: night ? "golden" : "golden", bg: night ? "#070b2a" : "#3a1f6a",
    update: (t, T) => {
      if (night) {
        const on = T > TURN;
        drawChar(you_, T, on ? REAPER : YOU, { mode: "stand", expr: on ? (T < TURN + 0.6 ? "shock" : "grin") : "neutral", headTilt: -4, look: T > FRIEND_AT ? 0.5 : 0, prop: on ? ["hold", holdBlade(), 0.9] : null }, on ? { color: BLUE, k: 0.25 + 0.75 * Math.exp(-(T - TURN) * 1.5) } : undefined);
        fr.mesh.visible = T > FRIEND_AT - 0.1;
        drawChar(fr, T, FRIEND, { mode: "stand", expr: "smile", look: -0.5, prop: ["hold", () => undefined, 0.75] }, { color: BLUE, k: 0.35 }, "f");
        pulse(r, T, TURN);
        let c: Cam2;
        if (T < FRIEND_AT) c = camLerp({ pos: [0.4, 0.7, 4.6], look: [0, 1.5, 1.2], fov: 48, focus: 3.4, cInf: 4 }, { pos: [0.3, 0.8, 3.4], look: [0, 1.4, 1.2], fov: 48, focus: 2.2, cInf: 5 }, ease((T - T0) / (FRIEND_AT - T0)));
        else c = camLerp({ pos: [0.0, 1.0, 4.6], look: [-0.5, 1.2, 0.9], fov: 48, focus: 3.7, cInf: 4 }, { pos: [-0.2, 1.0, 4.0], look: [-0.5, 1.2, 0.9], fov: 48, focus: 3.1, cInf: 4 }, ease((T - FRIEND_AT) / 2.4));
        return shake(c, T, TURN, 0.06);
      }
      drawChar(you_, T, REAPER, { mode: "sit", expr: "smile_closed", headTilt: -10, look: -0.3 }, { color: BLUE, k: 0.15 });
      return camLerp({ pos: [0.6, 1.0, 3.8], look: [0, 0.9, 1.2], fov: 46, focus: 2.7, cInf: 5 }, { pos: [2.5, 2.2, 7.5], look: [0, 3.0, -10], fov: 52, focus: 6.5, cInf: 2 }, ease((T - T0) / 4.4));
    },
  };
};

// ================================================================ she's locked up; they're gonna execute her
export const cellSet = (T0: number, EXEC: number): Set2 => {
  const root = new THREE.Group();
  const room = new THREE.Mesh(new THREE.BoxGeometry(6, 6, 6), toon("#e8e0d4", undefined, { side: THREE.BackSide })); room.position.set(0, 3, -1); root.add(room);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.3), new THREE.MeshBasicMaterial({ color: new THREE.Color("#cfe6ff").multiplyScalar(1.5) })); win.position.set(0.6, 4.4, -3.98); root.add(win);
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color("#cfe6ff").multiplyScalar(0.35), transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })); shaft.position.set(0.3, 2.4, -3.4); shaft.rotation.z = 0.35; root.add(noink(shaft));
  root.add(box(2.0, 0.45, 0.6, toon("#9a8a7a"), 0, 0.22, -3.3));
  const fr = charCard(0.95); fr.mesh.position.set(0, 0.25, -2.6); root.add(fr.mesh);
  for (let i = 0; i < 9; i++) root.add(box(0.06, 4, 0.06, toon("#2a2a34"), -2 + i * 0.5, 2, 0.9));
  root.add(box(4.5, 0.1, 0.1, toon("#2a2a34"), 0, 3.6, 0.9), box(4.5, 0.1, 0.1, toon("#2a2a34"), 0, 0.3, 0.9));
  const red = new THREE.PointLight("#ff2a2a", 0, 10, 1.5); red.position.set(0, 3, 0); root.add(red);
  lights(root, "#cfe6ff", 1.8, "#b0b0c8", "#3a3a48", 1.2, [1, 6, 3]);
  return {
    root, light: "golden", bg: "#1a1a22",
    update: (t, T) => {
      const e = T > EXEC;
      drawChar(fr, T, FRIEND, { mode: "sit", expr: e ? "nervous" : "neutral", headTilt: e ? 8 : 14, look: e ? 0.3 : 0 }, undefined, "c");
      red.intensity = e ? 6 * (0.6 + 0.4 * Math.sin((T - EXEC) * 12)) : 0;
      const c: Cam2 = camLerp({ pos: [0.25, 1.1, 1.9], look: [0, 0.75, -2.6], fov: 46, focus: 4.5, cInf: 2 }, { pos: [0.1, 0.95, 0.0], look: [0, 0.62, -2.6], fov: 46, focus: 2.6, cInf: 4 }, ease((T - T0) / 4.0));
      return e ? shake(c, T, EXEC, 0.05, 0.4) : c;
    },
  };
};

// ================================================================ the gate of the white city; the fox-smile captain blocks it
export const gateSet = (T0: number, BLOCK: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#0650d8", "#9fe0ff")); puffyClouds(root, 8, 20, -85);
  ground(root, "#e8dcc0");
  const wall = new THREE.Group(); whiteWall(wall, -10, 7); root.add(wall);
  tower(root, 10, -40, 1.6); city(root, -14, -40, 2.5);
  const gl = box(2.4, 5.4, 0.4, toon("#c8a050"), -1.2, 2.7, -9.0), gr = box(2.4, 5.4, 0.4, toon("#c8a050"), 1.2, 2.7, -9.0); root.add(gl, gr);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 5.4), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff6e0").multiplyScalar(1.1) })); hole.position.set(0, 2.7, -10.85); root.add(hole);
  const crew = [charCard(), charCard(1.0), charCard(1.25), charCard(1.0)];
  const CREW = [REAPER, { ...GRUNT(0), jacket: "#c86a8a", dress: "#c86a8a", hair: "#ff9a4a" }, { ...GRUNT(1), jacket: "#3a3a2a", build: "stout" as const, skin: "#8a5a3a" }, { ...GRUNT(2), jacket: "#f4f4f4", hair: "#1a1a22", glasses: "#2a2a30" }];
  crew.forEach((c, i) => { c.mesh.position.set([0, -1.3, 1.4, -2.4][i], 0, [0, -0.5, -0.6, -1.2][i]); root.add(c.mesh); });
  const fox = charCard(1.2); fox.mesh.position.set(1.3, 0, -2.4); root.add(fox.mesh);
  const puff = fxCard(3); puff.mesh.position.set(1.3, 1.2, -2.2); root.add(puff.mesh);
  lights(root, "#fff1d6", 2.4, "#dcecff", "#c0a070", 1.1, [3, 6, 4]);
  return {
    root, light: "day", bg: "#0650d8",
    update: (t, T) => {
      const b = T > BLOCK, close = ease(ramp(T, BLOCK + 0.5, BLOCK + 1.1));
      gl.position.x = lerp(-3.6, -1.2, close); gr.position.x = lerp(3.6, 1.2, close);
      crew.forEach((c, i) => drawChar(c, T, CREW[i], { mode: b ? "stand" : "stroll", phase: T * 2 + i, expr: b ? "shock" : i === 0 ? "stern" : "neutral", look: 0 }, i === 0 ? { color: BLUE, k: 0.2 } : undefined, `${i}`));
      crew.forEach((c, i) => { c.mesh.position.z = [0, -0.5, -0.6, -1.2][i] + (b ? 0 : (T - BLOCK) * 0.6); });
      fox.mesh.visible = b; drawChar(fox, T, FOX, { mode: "stand", expr: "smile_closed", headTilt: 6, prop: ["hold", holdBlade(true), 0.5] }, undefined, "fox");
      puff.draw(`${fq(T)}`, (g) => { const k = (T - BLOCK) / 0.6; if (k > 0 && k < 1) fxPuff(new Pen(g), k); });
      const c: Cam2 = b ? camLerp({ pos: [0.6, 1.3, 5.2], look: [0.1, 1.5, -3], fov: 48, focus: 5.5, cInf: 3 }, { pos: [0.4, 1.3, 4.2], look: [0.1, 1.5, -3], fov: 46, focus: 4.6, cInf: 3 }, ease((T - BLOCK) / 1.8))
        : camLerp({ pos: [1.0, 2.2, 9.5], look: [0, 2.8, -9], fov: 52, focus: 9.5, cInf: 1 }, { pos: [0.6, 1.4, 5.6], look: [0, 2.4, -9], fov: 50, focus: 5.6, cInf: 2 }, ease((T - T0) / (BLOCK - T0)));
      return b ? shake(c, T, BLOCK + 1.1, 0.05) : c;
    },
  };
};

// ================================================================ blasted over the wall with a cannon; everybody gets split up
export const cannonSet = (T0: number, BOOM: number, SPLIT: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#0650d8", "#9fe0ff")); puffyClouds(root, 9, 18, -85);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 12), toon("#5ab04a")); hill.scale.y = 0.25; hill.position.set(0, -2.5, 4); root.add(hill);
  ground(root, "#e8dcc0", 200, 200, -60);
  const far = new THREE.Group(); whiteWall(far, -30, 10, 200); city(far, -34, -70, 1.5); tower(far, 6, -60, 2); root.add(far);
  const cannon = new THREE.Group(); const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 4.5, 20), toon("#4a4a5e")); barrel.rotation.x = -0.9; barrel.position.set(0, 2.3, 0); cannon.add(barrel);
  for (let k = 0; k < 3; k++) { const rg = new THREE.Mesh(new THREE.TorusGeometry(1.0 + k * 0.05, 0.12, 8, 24), toon("#e0b040")); rg.rotation.x = Math.PI / 2 - 0.9; rg.position.set(0, 1.4 + k * 0.85, -0.7 - k * 1.0); cannon.add(rg); }
  cannon.add(box(3, 1.0, 2.5, toon("#6a4a32"), 0, 0.5, 1)); cannon.position.set(0, 0.9, 0); root.add(cannon);
  const sis = charCard(1.0), bro = charCard(1.0); sis.mesh.position.set(-1.6, 0.9, 3.2); bro.mesh.position.set(1.6, 0.9, 3.2); root.add(sis.mesh, bro.mesh);
  const ball = glowDisc(2.4, "#9fd8ff"); (ball.material as THREE.MeshBasicMaterial).color.set("#bfe6ff").multiplyScalar(2.2); root.add(ball);
  const trail = new THREE.Group(); for (let i = 0; i < 24; i++) { const d = glowDisc(1.2, "#9fd8ff"); trail.add(d); } root.add(trail);
  const COLS = ["#9fd8ff", "#ffb04a", "#7aff9a", "#ff8ad0"];
  const bits = COLS.map((col) => { const d = glowDisc(1.6, col); (d.material as THREE.MeshBasicMaterial).color.set(col).multiplyScalar(2); root.add(d); return d; });
  const w = word(root); w.mesh.position.set(0, 4.2, 1.5);
  lights(root, "#fff1d6", 2.4, "#dcecff", "#4a8a3a", 1.1, [3, 6, 4]);
  const path = (k: number) => new THREE.Vector3(0, 3.5 + Math.sin(k * Math.PI) * 26 + k * 2, -k * 40);
  return {
    root, light: "day", bg: "#0650d8",
    update: (t, T) => {
      const fired = T > BOOM, k = ease(ramp(T, BOOM, SPLIT + 0.2)) * 0.8;
      drawChar(sis, T, SIS, { mode: "stand", expr: fired ? "laugh" : "grin", look: 0.5, prop: ["hold", () => undefined, fired ? 0.95 : 0.6] }, undefined, "s");
      drawChar(bro, T, BRO, { mode: "stand", expr: fired ? "shock" : "grin", look: -0.5 }, undefined, "b");
      const p = path(k); ball.position.copy(p); ball.visible = fired && T < SPLIT;
      trail.children.forEach((d, i) => { const kk = Math.max(0, k - i * 0.012); d.position.copy(path(kk)); d.visible = fired && T < SPLIT + 0.4; (d as THREE.Mesh).scale.setScalar(1 - i / 26); });
      const s = ease(ramp(T, SPLIT, SPLIT + 1.4));
      bits.forEach((d, i) => { const a = (i / 4) * Math.PI * 2 + 0.4; d.position.set(p.x + Math.cos(a) * s * 14, p.y + Math.sin(a) * s * 6 - s * s * 8, p.z - s * 6); d.visible = T > SPLIT; });
      w.draw(`${fq(T)}`, (g) => drawWord(g, "BOOM!", 300, 300, (T - BOOM) / 0.6, 130, "#ffcf4d"));
      let c: Cam2;
      if (!fired) c = camLerp({ pos: [7.5, 2.4, 11], look: [0, 2.4, 0.5], fov: 52, focus: 13, cInf: 2 }, { pos: [6.5, 2.2, 9.5], look: [0, 2.6, 0.5], fov: 52, focus: 10, cInf: 2 }, ease((T - T0) / (BOOM - T0)));
      else { const q = path(Math.max(0, k - 0.05)); c = { pos: [q.x + 6, q.y + 2, q.z + 14], look: [p.x, p.y, p.z], fov: 52, focus: 15, cInf: 1 }; }
      return fired ? shake(c, T, BOOM, 0.1, 0.5) : c;
    },
  };
};

// ================================================================ the streets: reaper after reaper, then the brute
export const streetSet = (T0: number, BRUTE_AT: number, HIT: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#0650d8", "#9fe0ff")); puffyClouds(root, 8, 22, -85);
  ground(root, "#e8dcc0");
  city(root, 6, -60, 2.4); tower(root, -8, -70, 1.8);
  const you_ = charCard(); you_.mesh.position.set(0, 0, 0); root.add(you_.mesh);
  const grunts = [0, 1, 2, 3].map((i) => { const c = charCard(1.0); root.add(c.mesh); return c; });
  const brute = charCard(1.6); brute.mesh.position.set(0.7, 0, -3.2); root.add(brute.mesh);
  const slash = new Card(4, { dw: 800, dh: 800, ax: 400, ay: 400, soft: true }); slash.mesh.position.set(0, 1.3, 0.4); root.add(slash.mesh);
  const w = word(root); w.mesh.position.set(0.4, 2.4, -0.5);
  lights(root, "#fff1d6", 2.4, "#dcecff", "#c0a070", 1.1, [3, 6, 4]);
  const HITS = [0.5, 1.25, 2.0, 2.7].map((d) => T0 + d);
  return {
    root, light: "day", bg: "#0650d8",
    update: (t, T) => {
      const b = T > BRUTE_AT, down = T > HIT;
      const sw = HITS.some((h) => T > h - 0.15 && T < h + 0.1);
      drawChar(you_, T, REAPER, { mode: down ? "fall" : "stand", expr: down ? "dazed" : b ? "shock" : "stern", look: -0.2, prop: down ? null : ["hold", holdBlade(), sw ? 0.95 : 0.45] }, { color: BLUE, k: down ? 0 : 0.35 }, "y");
      you_.mesh.position.set(b ? -0.55 : 0, 0, down ? 0.9 * ease(ramp(T, HIT, HIT + 0.4)) : 0); you_.mesh.rotation.z = down ? -0.25 * ease(ramp(T, HIT, HIT + 0.4)) : 0;
      grunts.forEach((g, i) => {
        const h = HITS[i], k = ease(ramp(T, h, h + 0.8)), app = ramp(T, h - 0.9, h - 0.1);
        g.mesh.visible = !b && T > h - 0.9 && k < 1;
        g.mesh.position.set(lerp(i % 2 ? 2.4 : -2.4, i % 2 ? 0.6 : -0.6, app) + (i % 2 ? 1 : -1) * k * 6, Math.sin(k * Math.PI) * 2.5, lerp(-2.0, -0.8, app) - k * 4); g.mesh.rotation.z = (i % 2 ? -1 : 1) * k * 4;
        drawChar(g, T, GRUNT(i), { mode: k > 0 ? "fall" : "march", phase: T * 3, expr: k > 0 ? "dazed" : "stern", prop: k > 0 ? null : ["hold", holdBlade(true), 0.6] }, undefined, `g${i}`);
      });
      brute.mesh.visible = b; brute.mesh.position.z = lerp(-6, -1.6, ease(ramp(T, BRUTE_AT, HIT - 0.1)));
      drawChar(brute, T, BRUTE, { mode: T < HIT - 0.1 ? "march" : "stand", phase: T * 1.5, expr: "grin", prop: ["hold", holdBlade(true), T > HIT - 0.2 && T < HIT + 0.2 ? 0.95 : 0.5] }, { color: "#ffcf4d", k: b ? 0.5 : 0 }, "br");
      slash.draw(`${fq(T)}`, (g) => { const k = (T - HIT) / 0.35; if (k > 0 && k < 1) { g.strokeStyle = `rgba(255,255,255,${1 - k})`; g.lineWidth = 40 * (1 - k); g.lineCap = "round"; g.beginPath(); g.moveTo(120, 140); g.quadraticCurveTo(420, 380, 700, 660); g.stroke(); g.strokeStyle = `rgba(255,40,60,${1 - k})`; g.lineWidth = 14 * (1 - k); g.stroke(); } });
      w.draw(`${fq(T)}`, (g) => { for (const h of HITS) if (T > h && T < h + 0.6) drawWord(g, ["WHAM!", "BAM!", "POW!", "WHAM!"][HITS.indexOf(h)], 300, 300, (T - h) / 0.6, 100, BLUE); });
      let c: Cam2 = !b ? camLerp({ pos: [1.2, 1.1, 4.8], look: [0, 1.2, -1], fov: 50, focus: 4.8, cInf: 3 }, { pos: [-1.0, 1.0, 4.2], look: [0, 1.2, -1], fov: 50, focus: 4.2, cInf: 3 }, ease((T - T0) / (BRUTE_AT - T0)))
        : camLerp({ pos: [1.6, 0.6, 4.6], look: [0, 1.9, -1.6], fov: 50, focus: 5.6, cInf: 3 }, { pos: [1.2, 0.5, 3.8], look: [0, 1.8, -1.0], fov: 50, focus: 4.4, cInf: 3 }, ease((T - BRUTE_AT) / 3));
      for (const h of HITS) c = shake(c, T, h, 0.04, 0.2);
      return shake(c, T, HIT, 0.1, 0.6);
    },
  };
};

// ================================================================ your inner world: meeting your sword's spirit
const drawSpirit = (g: CanvasRenderingContext2D, T: number, k: number) => {
  const w = 600, h = 1000; g.clearRect(0, 0, w, h);
  const gr = g.createRadialGradient(300, 450, 40, 300, 450, 380); gr.addColorStop(0, `rgba(200,235,255,${0.5 * k})`); gr.addColorStop(1, "rgba(120,180,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = `rgba(235,248,255,${0.92 * k})`;
  g.beginPath(); g.moveTo(300, 210); g.bezierCurveTo(190, 230, 150, 360, 140, 520);
  for (let i = 0; i <= 8; i++) g.lineTo(110 + i * 47.5, 960 - (i % 2) * 70 - Math.sin(T * 3 + i) * 20);
  g.lineTo(460, 520); g.bezierCurveTo(450, 360, 410, 230, 300, 210); g.fill();
  g.beginPath(); g.arc(300, 170, 62, 0, Math.PI * 2); g.fill();
  g.fillStyle = `rgba(20,40,90,${0.9 * k})`; g.beginPath(); g.ellipse(278, 168, 9, 5, 0, 0, Math.PI * 2); g.ellipse(322, 168, 9, 5, 0, 0, Math.PI * 2); g.fill();
};
export const innerSet = (T0: number, RISE: number, BOND: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#020418", "#0a2a6a"));
  const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.MeshBasicMaterial({ color: "#0a1a40" })); floor.rotation.x = -Math.PI / 2; root.add(floor);
  const swords = new THREE.Group();
  for (let i = 0; i < 26; i++) { const s = new THREE.Group(); s.add(box(0.25, 3.2, 0.05, toon("#c8d4e8"), 0, 1.6, 0), box(0.6, 0.12, 0.12, toon("#e0b040"), 0, 0, 0), box(0.12, 0.7, 0.12, toon("#2a2a34"), 0, -0.4, 0)); s.position.set((hash(i, 1) - 0.5) * 30, 1 + hash(i, 2) * 12, -6 - hash(i, 3) * 25); s.rotation.set(Math.PI + (hash(i, 4) - 0.5) * 0.6, hash(i, 5) * 3, (hash(i, 6) - 0.5) * 0.4); swords.add(s); }
  root.add(swords);
  const spirit = new Card(2.4, { res: 0.8, soft: true }); spirit.mesh.position.set(0.3, 0, -1.2); root.add(spirit.mesh);
  const you_ = charCard(); you_.mesh.position.set(0, 0, 0.3); root.add(you_.mesh);
  const r = ring(root, 3.2); r.mesh.position.set(0, 1.2, 0.5);
  lights(root, "#9ab8ff", 1.2, "#3a5aaa", "#020418", 0.8, [2, 6, 4]);
  return {
    root, light: "golden", bg: "#020418",
    update: (t, T) => {
      swords.children.forEach((s, i) => { s.position.y = 1 + hash(i, 2) * 12 + Math.sin(T * 0.8 + i) * 0.3; });
      const sk = ramp(T, T0 + 0.3, T0 + 1.3), up = T > RISE, bond = ramp(T, BOND, BOND + 0.6);
      spirit.draw(`${fq(T) % 30}|${sk.toFixed(2)}`, (g) => drawSpirit(g, T, sk));
      drawChar(you_, T, REAPER, { mode: up ? "stand" : "sit", expr: up ? (T > BOND ? "smile" : "neutral") : "pained", headTilt: up ? -4 : 14, look: up ? 0.2 : 0, prop: up ? ["hold", holdBlade(), 0.45 + 0.5 * bond] : null }, { color: BLUE, k: 0.1 + 0.9 * bond }, "y");
      pulse(r, T, BOND, 0.7);
      const c: Cam2 = camLerp({ pos: [2.6, 1.2, 5.2], look: [0, 1.4, -0.4], fov: 48, focus: 5, cInf: 3 }, { pos: [-1.4, 1.0, 3.8], look: [0, 1.5, -0.4], fov: 48, focus: 3.8, cInf: 3 }, ease((T - T0) / 5.6));
      return shake(c, T, BOND, 0.04);
    },
  };
};

// ================================================================ training in the cave: three days to your final form
export const caveSet = (T0: number, FORM: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#3a2416", "#c08a4a"));
  ground(root, "#b88a5a", 80, 80, -10);
  for (let i = 0; i < 30; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + hash(i, 1) * 2.2), toon(["#9a7a5a", "#8a6a4a", "#a88a62"][i % 3])); r.position.set((hash(i, 2) - 0.5) * 30, 0.3, -4 - hash(i, 3) * 22); r.scale.y = 0.6 + hash(i, 4) * 1.4; root.add(r); }
  const you_ = charCard(); root.add(you_.mesh);
  const counter = new Card(2.2, { dw: 600, dh: 300, ax: 300, ay: 150, res: 1 }); counter.mesh.position.set(0, 2.9, -0.3); root.add(counter.mesh);
  const r = ring(root, 3.6); r.mesh.position.set(0, 1.2, 0.2);
  const dust = fxCard(3.4); dust.mesh.position.set(0.6, 0.6, -1.2); root.add(dust.mesh);
  lights(root, "#ffd8a0", 2.0, "#ffd8a0", "#3a2416", 1.0, [3, 6, 4]);
  return {
    root, light: "day", bg: "#3a2416",
    update: (t, T) => {
      const f = T > FORM, beat = (T - T0) * 3.4, hit = beat % 1, day = Math.min(3, 1 + Math.floor((T - T0) / ((FORM - T0) / 3)));
      drawChar(you_, T, f ? FINAL : REAPER, { mode: "stand", expr: f ? "stern" : "pained", look: -0.2, prop: ["hold", holdBlade(f), f ? 0.6 : hit < 0.35 ? 0.95 : 0.4] }, { color: f ? RED : BLUE, k: f ? 0.6 + 0.4 * Math.exp(-(T - FORM) * 2) : 0.2 + 0.2 * (T - T0) / (FORM - T0) }, "y");
      counter.mesh.visible = !f; counter.draw(`${day}`, (g) => { g.clearRect(0, 0, 600, 300); g.font = "900 120px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 26; g.strokeStyle = INK; g.strokeText(`DAY ${day}`, 300, 150); g.fillStyle = "#ffcf4d"; g.fillText(`DAY ${day}`, 300, 150); });
      dust.draw(`${fq(T)}`, (g) => { if (!f && hit < 0.5) fxPuff(new Pen(g), hit / 0.5); });
      pulse(r, T, FORM, 0.6, [2.6, 0.5, 0.6]);
      const c: Cam2 = f ? camLerp({ pos: [0.3, 0.6, 3.0], look: [0, 1.5, 0], fov: 48, focus: 3, cInf: 4 }, { pos: [0.2, 0.5, 2.4], look: [0, 1.5, 0], fov: 48, focus: 2.4, cInf: 5 }, ease((T - FORM) / 1)) : camLerp({ pos: [2.8, 1.3, 5.2], look: [0, 1.2, 0], fov: 48, focus: 5.8, cInf: 3 }, { pos: [-2.4, 1.2, 4.8], look: [0, 1.3, 0], fov: 48, focus: 5.4, cInf: 3 }, ease((T - T0) / (FORM - T0)));
      return shake(hit < 0.1 && !f ? shake(c, T, T - hit, 0.03, 0.1) : c, T, FORM, 0.1, 0.6);
    },
  };
};

// ================================================================ the execution hill: the rescue, the twist, the fake death, the orb
export const hillSet = (LAND: number, TWIST: number, FAKE: number, ORB: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#0650d8", "#9fe0ff")); puffyClouds(root, 9, 18, -85);
  ground(root, "#d8ccb0");
  const far = new THREE.Group(); city(far, -16, -60, 1.5); tower(far, -10, -55, 1.6); root.add(far);
  const pillar = new THREE.Group(); pillar.add(box(2.4, 6, 2.4, toon("#f4efe2"), 0, 3, 0), box(3.2, 0.4, 3.2, toon("#2a3a5a"), 0, 6.2, 0)); pillar.position.set(0, 0, -3); root.add(pillar);
  const fr = charCard(0.95); fr.mesh.position.set(0, 6.4, -2.6); root.add(fr.mesh);
  const you_ = charCard(); root.add(you_.mesh);
  const calm = charCard(1.1); root.add(calm.mesh);
  const crowd = [0, 1, 2, 3, 4, 5].map((i) => { const c = new Card(1.0, { res: 0.8 }); c.mesh.position.set((i - 2.5) * 1.5, 0, -6 - (i % 2) * 1.2); root.add(c.mesh); return c; });
  const fakeWall = box(4, 6, 0.4, toon("#f4efe2"), 14, 3, -14); root.add(fakeWall);
  const fake = charCard(1.1); fake.mesh.position.set(14, 1.6, -13.7); root.add(fake.mesh);
  const petals = new THREE.Group(); for (let i = 0; i < 30; i++) { const p = glowDisc(0.18, "#ffffff"); petals.add(p); } root.add(noink(petals));
  const orb = glowDisc(0.9, VIOLET); (orb.material as THREE.MeshBasicMaterial).color.set(VIOLET).multiplyScalar(2.4); root.add(orb);
  const r = ring(root, 3); r.mesh.position.set(0, 1.2, 0.3);
  lights(root, "#fff1d6", 2.4, "#dcecff", "#c0a070", 1.1, [3, 6, 4]);
  return {
    root, light: "day", bg: "#0650d8",
    update: (t, T) => {
      const land = ease(ramp(T, LAND, LAND + 0.7)), tw = T > TWIST, orbOn = T > ORB;
      you_.mesh.position.set(0, lerp(9, 0, land), lerp(4, 0.4, land));
      drawChar(you_, T, FINAL, { mode: land < 1 ? "fall" : "stand", expr: tw ? "shock" : "stern", look: tw ? 0.6 : 0, prop: ["hold", holdBlade(true), tw ? 0.4 : 0.7] }, { color: RED, k: 0.5 }, "y");
      fr.mesh.position.set(orbOn ? 0.9 : 0, orbOn ? 0 : 6.4, orbOn ? -0.6 : -2.6);
      drawChar(fr, T, { ...FRIEND, jacket: "#f4f4f4", dress: "#f4f4f4", pants: "#f4f4f4" }, { mode: "stand", expr: orbOn ? "shock" : "nervous", look: -0.2 }, orbOn ? { color: VIOLET, k: 0.4 } : undefined, "f");
      calm.mesh.visible = tw; calm.mesh.position.set(orbOn ? -1.0 : 1.4, 0, orbOn ? -0.4 : -1.4);
      drawChar(calm, T, CALM, { mode: "stand", expr: "smile", look: orbOn ? 0.6 : -0.4, prop: orbOn ? ["hold", () => undefined, 0.85] : null }, orbOn ? { color: VIOLET, k: 0.35 } : undefined, "c");
      crowd.forEach((c, i) => drawChar(c, T, GRUNT(i), { mode: "stand", expr: tw ? "shock" : "stern", look: (i - 2.5) * -0.2 }, undefined, `cr${i}`));
      const fk = ease(ramp(T, FAKE + 0.7, FAKE + 1.8));
      fake.mesh.visible = T > FAKE && fk < 1; drawChar(fake, T, CALM, { mode: "fall", expr: "dazed", headTilt: 20 }, undefined, `fake${Math.round(fk * 6)}`); (fake.mesh.material as THREE.MeshBasicMaterial).opacity = 1 - fk;
      petals.children.forEach((p, i) => { const k = ((fk + hash(i, 1) * 0.3)); p.position.set(14 + (hash(i, 2) - 0.5) * 1.2 + k * 2, 1.4 + hash(i, 3) * 1.6 + k * 3, -13.5); p.visible = fk > 0 && fk < 1; });
      orb.visible = orbOn; orb.position.set(0.9, 1.15, -0.45); orb.scale.setScalar(0.8 + 0.2 * Math.sin(T * 6));
      pulse(r, T, LAND + 0.7, 0.6, [2.6, 0.5, 0.6]);
      let c: Cam2;
      if (T < TWIST) c = camLerp({ pos: [0.6, 2.4, 14], look: [0, 4.4, -3], fov: 52, focus: 14, cInf: 1 }, { pos: [0.4, 1.4, 4.6], look: [0, 1.6, -1], fov: 48, focus: 4.4, cInf: 3 }, ease((T - LAND) / (TWIST - LAND)));
      else if (T < FAKE) c = camLerp({ pos: [0.6, 1.3, 4.0], look: [0.8, 1.3, -1.2], fov: 46, focus: 4.4, cInf: 4 }, { pos: [1.2, 1.5, 1.6], look: [1.4, 1.6, -1.4], fov: 46, focus: 3, cInf: 5 }, ease((T - TWIST) / (FAKE - TWIST)));
      else if (T < ORB) c = camLerp({ pos: [14.4, 1.8, -10.2], look: [14, 2.0, -13.7], fov: 46, focus: 3.5, cInf: 4 }, { pos: [14.3, 1.9, -11.2], look: [14, 2.1, -13.7], fov: 46, focus: 2.5, cInf: 4 }, ease((T - FAKE) / (ORB - FAKE)));
      else c = camLerp({ pos: [0.0, 1.3, 3.6], look: [0, 1.3, -0.5], fov: 46, focus: 4, cInf: 4 }, { pos: [0.3, 1.25, 2.4], look: [0.4, 1.2, -0.5], fov: 46, focus: 2.9, cInf: 5 }, ease((T - ORB) / 2.7));
      return shake(c, T, LAND + 0.7, 0.08, 0.5);
    },
  };
};

// ================================================================ he takes off his glasses
export const glassesSet = (T0: number, OFF: number): Set2 => {
  const root = new THREE.Group();
  const bg = backdrop("#0a0418", "#3a1a5a"); root.add(bg);
  for (let i = 0; i < 40; i++) { const s = glowDisc(0.3 + hash(i, 1) * 0.5, VIOLET); s.position.set((hash(i, 2) - 0.5) * 12, hash(i, 3) * 8, -6 - hash(i, 4) * 6); root.add(s); }
  const calm = charCard(1.1); calm.mesh.position.set(0, 0, 0); root.add(calm.mesh);
  const r = ring(root, 3); r.mesh.position.set(0, 1.5, 0.2);
  lights(root, "#c0a0ff", 1.4, "#5a3a8a", "#0a0610", 0.8, [2, 5, 4]);
  return {
    root, light: "golden", bg: "#0a0418",
    update: (t, T) => {
      const off = T > OFF, reach = ramp(T, OFF - 0.6, OFF - 0.1);
      drawChar(calm, T, off ? { ...CALM, glasses: undefined, hair: "#3a2416" } : CALM, { mode: "stand", expr: off ? "grin" : "smile", headTilt: off ? -6 : 2, prop: ["hold", () => undefined, off ? 0.4 : 0.4 + 0.55 * reach] }, off ? { color: VIOLET, k: 0.3 + 0.7 * Math.min(1, (T - OFF) / 0.8) } : undefined, "c");
      pulse(r, T, OFF, 0.6, [1.6, 0.8, 2.6]);
      const c: Cam2 = camLerp({ pos: [0.3, 1.5, 2.4], look: [0, 1.5, 0], fov: 44, focus: 2.4, cInf: 6 }, { pos: [0.1, 1.55, 1.25], look: [0, 1.52, 0], fov: 44, focus: 1.25, cInf: 8 }, ease((T - T0) / 4.9));
      return shake(c, T, OFF, 0.04, 0.4);
    },
  };
};

// ================================================================ you save her, but you got to go back home
export const homeGateSet = (T0: number, GO: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#2a1f6a", "#ff9a6a")); puffyClouds(root, 7, 14, -80);
  ground(root, "#d8c8a8");
  const far = new THREE.Group(); city(far, -12, -50, 1.5); tower(far, 8, -45, 1.6); root.add(far);
  const door = new THREE.Group(); door.add(box(0.3, 4.2, 0.3, toon("#c0303a"), -1.3, 2.1, 0), box(0.3, 4.2, 0.3, toon("#c0303a"), 1.3, 2.1, 0), box(3.4, 0.35, 0.4, toon("#c0303a"), 0, 4.3, 0), box(3.0, 0.2, 0.3, toon("#c0303a"), 0, 3.7, 0));
  const light = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.6), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fffbe8").multiplyScalar(2.2) })); light.position.set(0, 1.85, 0); door.add(light);
  door.position.set(0.6, 0, -2.2); root.add(door);
  const you_ = charCard(), fr = charCard(0.95); root.add(you_.mesh, fr.mesh);
  lights(root, "#ffb07a", 2.2, "#8a6aaa", "#2a1a30", 1.0, [-6, 3, 4]);
  return {
    root, light: "golden", bg: "#2a1f6a",
    update: (t, T) => {
      const go = ease(ramp(T, GO + 0.4, GO + 2.4));
      you_.mesh.position.set(lerp(0.4, 0.6, go), 0, lerp(0.4, -2.0, go));
      fr.mesh.position.set(-0.6, 0, 0.7);
      drawChar(you_, T, REAPER, { mode: go > 0 && go < 1 ? "stroll" : "stand", phase: T * 2, expr: T > GO ? "smile_closed" : "smile", look: T > GO ? -0.4 : -0.5 }, { color: BLUE, k: 0.15 }, "y");
      drawChar(fr, T, FRIEND, { mode: "stand", expr: T > GO ? "smile_closed" : "laugh", look: 0.5, wave: T > GO + 0.6 ? T * 6 : undefined }, undefined, "f");
      return camLerp({ pos: [0.1, 1.4, 6.0], look: [0, 1.6, -0.5], fov: 48, focus: 5.6, cInf: 3 }, { pos: [-0.6, 1.5, 5.4], look: [0.3, 1.6, -1.6], fov: 48, focus: 6.4, cInf: 3 }, ease((T - T0) / 3.5));
    },
  };
};
