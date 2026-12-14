// Scenes for "What If You Were Secretly Satoshi Nakamoto?" v2 (Crazy Theory #11): full 3D, mirror-face Satoshi.
// Times are voice seconds. All designs original; nobody real is shown.
import * as THREE from "three";
import { backdrop, camLerp, ease, lerp, ramp } from "../no-pain/kit";
import { Cam2, Set2 } from "../pirate/sets";
import { hash, toon } from "./kit";
import { Look, Rig, makePerson, mirrorCam, rbox } from "./rig";
import {
  Laptop, books, calendar, chair, coinPile, desk, glow, heapPos, lamp, laptop3, mug, nightCity, papers, plant, ui, web, windowFrame,
} from "./props3d";

export type Set3 = Set2 & { pre?: (gl: THREE.WebGLRenderer) => void };
type V3 = [number, number, number];
const cam = (pos: V3, look: V3, fov = 40, focus?: number, cInf = 2): Cam2 => ({ pos, look, fov, focus, cInf });
export const fq = (T: number) => Math.round(T * 30);

// ---------------------------------------------------------------- looks
export const SATOSHI: Look = { top: "#3a3c46", pants: "#2a3346", shoes: "#e8e4dc", sole: "#ffffff", skin: "#d8a888", hood: true };
export const PEOPLE: Look[] = [
  { top: "#d8643a", pants: "#3a4a6a", shoes: "#2a2a2e", skin: "#f0c8a0", hair: "#3a2414", hairStyle: "short" },
  { top: "#4a8ad8", pants: "#2a2a34", shoes: "#f0ece4", skin: "#c88a5a", hair: "#141414", hairStyle: "long" },
  { top: "#f0e8d8", jacket: "#2a3040", tie: "#c83a3a", pants: "#22262e", shoes: "#141414", skin: "#e8b890", hair: "#8a8a8a", hairStyle: "side" },
  { top: "#5aa86a", pants: "#4a3a2e", shoes: "#5a3a2a", skin: "#8a5a3a", hair: "#1a1a1a", hairStyle: "spiky" },
  { top: "#e8c84a", pants: "#3a3a4a", shoes: "#f0ece4", skin: "#f4d0b0", hair: "#c8843a", hairStyle: "long" },
  { top: "#f0ece0", jacket: "#3a2a2a", tie: "#3a5ac8", pants: "#2a2228", shoes: "#141414", skin: "#d8a070", hair: "#2a1e16", hairStyle: "short", glasses: true },
  { top: "#a84a8a", pants: "#2a3a4a", shoes: "#2a2a2e", skin: "#e0b08a", hair: "#5a3420", hairStyle: "side" },
];
export const SUITS: Look[] = [2, 5].map((i) => PEOPLE[i]).concat([{ top: "#f0ece0", jacket: "#2a3a2a", tie: "#c8a03a", pants: "#22262e", shoes: "#141414", skin: "#c88a5a", hair: "#141414", hairStyle: "short" }]);

// ---------------------------------------------------------------- your room at night
export type Room = { root: THREE.Group; you: Rig; lt: Laptop; seat: ReturnType<typeof chair>; lampL: ReturnType<typeof lamp>; mc: ReturnType<typeof mirrorCam>; youAt: THREE.Vector3; cal: ReturnType<typeof calendar>; dust: THREE.Group };
export const room = (opts: { dusty?: boolean; heap?: boolean } = {}): Room => {
  const root = new THREE.Group();
  root.add(backdrop("#070a18", "#141a34"));
  const wallM = toon(opts.dusty ? "#4a4a56" : "#3a4450"), floorM = toon(opts.dusty ? "#5a4a3e" : "#4a3428");
  const floor = rbox(10, 0.1, 10, floorM, 0.01); floor.position.set(0, -0.05, 0); root.add(floor);
  const rug = rbox(2.4, 0.012, 1.8, toon(opts.dusty ? "#6a5a5a" : "#7a3a4a"), 0.006); rug.position.set(0, 0.006, -0.5); root.add(rug);
  // back wall with a window opening (x 0.25..1.65, y 0.95..2.05)
  const WZ = -1.75;
  for (const [x0, x1, y0, y1] of [[-4, 0.25, 0, 3.2], [1.65, 4, 0, 3.2], [0.25, 1.65, 2.05, 3.2], [0.25, 1.65, 0, 0.95]]) { const b = rbox(x1 - x0, y1 - y0, 0.15, wallM, 0.005); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, WZ); root.add(b); }
  const lw = rbox(0.15, 3.2, 6, wallM, 0.005); lw.position.set(-2.3, 1.6, 1.2); root.add(lw);
  const skirting = rbox(8, 0.1, 0.03, toon("#20243a"), 0.005); skirting.position.set(0, 0.05, WZ + 0.09); root.add(skirting);
  const win = windowFrame(1.4, 1.1); win.position.set(0.95, 1.5, WZ + 0.03); root.add(win);
  const city = nightCity(-10, 22, 16); city.position.x = 1; root.add(city);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.7, 32), glow("#f4f0dc", 1.4)); moon.position.set(2.5, 6, -20); root.add(moon);
  // shelf + framed picture on the walls
  const shelf = rbox(0.9, 0.04, 0.25, toon("#6a4632"), 0.008); shelf.position.set(-1.0, 1.55, WZ + 0.2); root.add(shelf);
  const bk = books(5); bk.rotation.z = Math.PI / 2; bk.position.set(-1.25, 1.57, WZ + 0.2); root.add(bk);
  const bk2 = books(3); bk2.position.set(-0.75, 1.57, WZ + 0.2); root.add(bk2);
  const frame = rbox(0.5, 0.36, 0.03, toon("#1a1a1e"), 0.008); frame.position.set(-1.0, 2.1, WZ + 0.09); root.add(frame);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), toon("#3a6ab8")); art.position.set(-1.0, 2.1, WZ + 0.107); root.add(art);
  const cal = calendar(); cal.group.position.set(-0.35, 2.0, WZ + 0.08); root.add(cal.group); cal.draw(opts.dusty ? 2020 : 2009, 0);
  // desk + things on it
  const dk = desk(1.5, 0.75); dk.position.set(0, 0, -0.2); root.add(dk);
  const lt = laptop3(1.0); lt.group.position.set(0, 0.75, -0.33); lt.group.rotation.y = Math.PI; root.add(lt.group);
  const lampL = lamp(!opts.dusty); lampL.group.position.set(-0.6, 0.75, -0.42); lampL.group.rotation.y = -0.4; root.add(lampL.group);
  const mg = mug(); mg.position.set(0.42, 0.75, -0.18); root.add(mg);
  const bs = books(3); bs.position.set(0.58, 0.75, -0.45); root.add(bs);
  const pp = papers(); pp.position.set(-0.28, 0.752, -0.05); root.add(pp);
  const pl = plant(); pl.position.set(-0.62, 0.75, 0.0); root.add(pl);
  const seat = chair(); seat.group.position.set(0, 0, -0.92); root.add(seat.group);
  // you
  const mc = mirrorCam(256);
  const you = makePerson(SATOSHI, mc.tex); you.root.position.set(0, 0, -0.84); root.add(you.root);
  // light: moonlight through the window (key, from behind), the lamp, the screen's glow on your face
  const key = new THREE.DirectionalLight("#8aa0ff", 1.3); key.position.set(1.5, 3, -6); root.add(key);
  root.add(new THREE.HemisphereLight("#6a74a8", "#3a2a24", 0.55));
  const scr = new THREE.PointLight("#9ad0ff", opts.dusty ? 0 : 1.4, 1.6, 1.4); scr.position.set(0, 1.0, -0.42); root.add(scr);
  const fill = new THREE.PointLight("#c8d0ff", 2.5, 7, 1.2); fill.position.set(1.4, 2.0, 2.2); root.add(fill);
  const dust = new THREE.Group(); root.add(dust);
  if (opts.dusty) {
    for (const [x, y, z, r] of [[-2.22, 3.1, WZ + 0.08, 0], [1.9, 1.9, WZ + 0.08, Math.PI / 2]] as const) { const w = web(0.5); w.position.set(x, y, z); w.rotation.z = r; dust.add(w); }
    for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 4), glow("#fff4d8", 1.2)); m.position.set((hash(i, 1) - 0.3) * 2, 0.8 + hash(i, 2) * 1.6, -1.6 + hash(i, 3) * 1.5); dust.add(m); }
  }
  return { root, you, lt, seat, lampL, mc, youAt: you.root.position.clone(), cal, dust };
};
/** keep the mirror face reflecting the room */
const pre = (r: Room) => (gl: THREE.WebGLRenderer) => { if (r.you.face && r.you.root.visible) r.mc.update(gl, r.root, [r.you.face], r.you.face); };
const sitPose = (r: Room, T: number, extra: Partial<Parameters<Rig["pose"]>[0]> = {}) => r.you.pose({ T, sit: 1, seat: 0.52, type: 1, nod: 0.18, ...extra });

// ================================================================ 1. hook
/** A: wide, low and moving: you at the desk, mirror face lit by the screen, the heap of coins glowing behind you */
export const hookSet = (T0: number, B: number, C: number, T1: number): Set3 => {
  const r = room({ heap: true });
  const heap = coinPile(5000, 0.045); heap.mesh.position.set(0, 0, -1.72); r.root.add(heap.mesh);
  heap.set((i) => { const v = heapPos(i, 5000, 1.5, 1.7, 1); if (v) v[2] *= 0.35; return v; });
  const heapGlow = new THREE.PointLight("#ffb040", 1.0, 3, 1.4); heapGlow.position.set(0, 1.6, -1.1); r.root.add(heapGlow);
  return {
    root: r.root, light: "golden", bg: "#070a18", fog: null, pre: pre(r),
    update: (t, T) => {
      const bal = 1100000 * Math.min(1, 0.7 + 0.3 * ease(ramp(T, T0, T0 + 1.2)));
      const locked = T > C + 0.3;
      r.lt.screen.draw(`${fq(T)}`, (g) => ui(g, locked ? "locked" : "wallet", T, locked ? ramp(T, C + 0.3, C + 0.8) : 1, bal));
      const reach = T > C ? ease(ramp(T, C, C + 0.5)) * (1 - 0.35 * ease(ramp(T, C + 0.6, C + 1.0))) : 0;
      sitPose(r, T, { type: T < C ? 1 : 1 - reach, reach, nod: 0.12 }); r.you.root.visible = r.seat.group.visible = T < B || T >= C;
      if (T < B) return camLerp(cam([0.5, 0.7, 1.9], [0, 1.12, -0.8], 36, 2.6, 2), cam([0.28, 1.0, 0.95], [0, 1.18, -0.8], 32, 1.8, 2.5), ease(ramp(T, T0, B)));
      if (T < C) return camLerp(cam([0.0, 0.98, -1.15], [0, 0.87, -0.42], 40, 0.72, 4), cam([0.0, 0.96, -0.98], [0, 0.87, -0.42], 40, 0.56, 4), ease(ramp(T, B, C)));
      return camLerp(cam([0.62, 1.62, -1.32], [-0.05, 0.86, -0.4], 44, 1.2, 4), cam([0.56, 1.56, -1.22], [-0.05, 0.86, -0.4], 44, 1.1, 4), ease(ramp(T, C, T1)));
    },
  };
};

// ---------------------------------------------------------------- shared outdoor bits
import { Card } from "../no-pain/kit";
import { tower } from "./kit";
import { bigCoin, coinGeo, coinMats, text3d, FNT } from "./props3d";
const dayLights = (root: THREE.Object3D, k = 1, warm = "#fff1d6") => {
  const d = new THREE.DirectionalLight(warm, 2.4 * k); d.position.set(4, 7, 5); root.add(d);
  root.add(new THREE.HemisphereLight("#dcecff", "#c8a870", 1.0 * k)); return d;
};
const street = (root: THREE.Object3D, z0 = -60, z1 = 20, w = 9) => {
  const road = rbox(w, 0.05, z1 - z0, toon("#4a4c56"), 0.01); road.position.set(0, -0.025, (z0 + z1) / 2); root.add(road);
  for (const s of [-1, 1]) { const sw = rbox(3.2, 0.16, z1 - z0, toon("#b8b4ac"), 0.02); sw.position.set(s * (w / 2 + 1.6), 0.08 - 0.01, (z0 + z1) / 2); root.add(sw); }
  for (let z = z0; z < z1; z += 4) { const m = rbox(0.15, 0.01, 1.8, toon("#f0ece0"), 0.004); m.position.set(0, 0.006, z); root.add(m); }
  let i = 0;
  for (const s of [-1, 1]) for (let z = z0; z < z1; z += 7 + hash(i, 9) * 3, i++) tower(root, s * (w / 2 + 3.2 + 3 + hash(i, 1) * 2), z, 6 + hash(i, 2) * 3, 6, 10 + hash(i, 3) * 24, i);
  for (const s of [-1, 1]) for (let z = z0; z < z1; z += 10) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 10), toon("#2a2c34")); pole.position.set(s * (w / 2 + 0.4), 2.1, z); root.add(pole);
    const arm = rbox(0.9, 0.08, 0.1, toon("#2a2c34"), 0.02); arm.position.set(s * (w / 2 + 0.05), 4.15, z); root.add(arm);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), glow("#fff0c8", 1.8)); bulb.position.set(s * (w / 2 - 0.3), 4.05, z); root.add(bulb);
  }
};
/** walkers: people strolling along +-z on a sidewalk */
const crowd = (root: THREE.Object3D, n: number, x0: number, x1: number, z0: number, z1: number, seed = 1) => {
  const ps = Array.from({ length: n }, (_, i) => { const r = makePerson(PEOPLE[(i + seed) % PEOPLE.length]); root.add(r.root); return { r, x: x0 + hash(i, seed) * (x1 - x0), z: z0 + hash(i, seed + 1) * (z1 - z0), dir: hash(i, seed + 2) > 0.5 ? 1 : -1, sp: 1.1 + hash(i, seed + 3) * 0.4 }; });
  return (T: number) => ps.forEach((p) => {
    const L = z1 - z0, z = z0 + ((((p.z - z0 + p.dir * p.sp * T) % L) + L) % L);
    p.r.root.position.set(p.x, 0.15, z); p.r.root.rotation.y = p.dir > 0 ? 0 : Math.PI; p.r.pose({ T, walk: T * p.sp * 0.9 + p.x, face: "smile" });
  });
};
const spike = (T: number, at: number, d = 0.3) => (T >= at && T < at + d ? 1 - (T - at) / d : 0);
const shakeC = (c: Cam2, T: number, at: number, amp = 0.05, dur = 0.4) => { const k = spike(T, at, dur); c.pos = [c.pos[0] + Math.sin(T * 90) * amp * k, c.pos[1] + Math.cos(T * 77) * amp * k, c.pos[2]]; return c; };

// ================================================================ 2. 2008: the bank cracks
export const bankSet = (T0: number, CRACK: number, T1: number): Set3 => {
  const root = new THREE.Group(); root.add(backdrop("#8ab8e8", "#e8d8c8"));
  dayLights(root, 1.0, "#ffe8c8").position.set(-2, 6, 8);
  street(root, -70, 30);
  const stone = toon("#f6f0e2"), dark = toon("#d8ccb4");
  const halves = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(0, 0, -9); root.add(g);
    const base = rbox(6, 0.9, 3.2, dark, 0.04); base.position.set(s * 3, 0.45, 0); g.add(base);
    for (let k = 0; k < 3; k++) { const st = rbox(6, 0.18, 0.5, stone, 0.03); st.position.set(s * 3, 0.09 + k * 0.18, 1.85 - k * 0.3); g.add(st); }
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 5, 20), stone); c.position.set(s * (0.9 + k * 1.9), 3.4, 1.0); g.add(c); }
    const top = rbox(6, 1.0, 3.2, stone, 0.04); top.position.set(s * 3, 6.4, 0); g.add(top);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0, 1, 1, 3, 1), stone); roof.scale.set(3.4, 1.6, 1.8); roof.rotation.z = 0; roof.rotation.y = Math.PI / 2; roof.position.set(s * 1.5, 7.7, 0); g.add(roof);
    const wall = rbox(6, 5, 2.2, toon("#cfc6b0"), 0.03); wall.position.set(s * 3, 3.4, -0.6); g.add(wall);
    return g;
  });
  const sign = text3d("BANK", 0.7, toon("#3a3428")); sign.position.set(0, 6.05, 1.62); halves[0].add(sign);
  const ppl = Array.from({ length: 6 }, (_, i) => { const r = makePerson(i % 3 === 1 ? SUITS[i % 3] : PEOPLE[i]); r.root.position.set(-4 + i * 1.6, 0.15, -2 + hash(i, 3) * 2.5); root.add(r.root); return r; });
  const box2 = (r: Rig) => { const b = rbox(0.36, 0.26, 0.28, toon("#c8a878"), 0.02); b.position.set(0, -0.1, 0.12); r.hand.add(b); };
  ppl.forEach((r, i) => i % 2 && box2(r));
  return {
    root, light: "day", bg: "#8ab8e8",
    update: (t, T) => {
      const k = ease(ramp(T, CRACK, CRACK + 0.8));
      halves.forEach((g, i) => { const s = i ? 1 : -1; g.position.x = s * k * 0.9; g.rotation.z = -s * k * 0.12; g.position.y = -k * 0.4; });
      ppl.forEach((r, i) => { const run = T > CRACK ? 1 : 0; r.root.rotation.y = run ? (i % 2 ? 0.4 : -0.4) : Math.PI; r.root.position.z = -2 + hash(i, 3) * 2.5 + run * (T - CRACK) * 2.4; r.pose({ T, walk: run ? T * 1.8 + i : 0, walkAmt: run, armsUp: run && i % 2 === 0 ? 1 : 0, face: run ? "shock" : "flat", talk: run }); });
      if (T < CRACK) return camLerp(cam([2.2, 1.1, 9], [0, 4, -9], 44, 18, 1), cam([1.6, 1.2, 7.5], [0, 4.2, -9], 44, 16.5, 1), ease(ramp(T, T0, CRACK)));
      return shakeC(camLerp(cam([-2.4, 0.6, 5], [0, 3.5, -9], 50, 14, 1), cam([-2.0, 0.8, 4.4], [0, 3.6, -9], 52, 13.5, 1), ease(ramp(T, CRACK, T1))), T, CRACK + 0.1, 0.12, 0.6);
    },
  };
};

// ================================================================ 3/4. the paper, the name: hands, screen, the coin, your face
export const paperSet = (T0: number, A: number, BTC: number, T1: number): Set3 => {
  const r = room();
  const c = bigCoin(0.16); c.visible = false; r.root.add(c);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffb040").multiplyScalar(1.2), transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending })); halo.layers.set(3); r.root.add(halo);
  return {
    root: r.root, light: "golden", bg: "#070a18", fog: null, pre: pre(r),
    update: (t, T) => {
      r.lt.screen.draw(`${fq(T)}`, (g) => ui(g, "paper", T, ramp(T, A, BTC)));
      sitPose(r, T, { nod: 0.22 });
      const k = ease(ramp(T, BTC, BTC + 0.5));
      c.visible = halo.visible = T > BTC; c.position.set(0, 1.0 + 0.85 * k, -0.3 + 0.2 * k); c.rotation.y = T * 2.2; c.scale.setScalar(0.3 + 0.7 * k);
      halo.position.set(0, 1.0 + 0.85 * k, -0.36 + 0.2 * k); halo.scale.setScalar(0.3 + k);
      r.you.root.visible = r.seat.group.visible = !(T > A && T < BTC);
      if (T < A) return camLerp(cam([-0.62, 1.62, -1.32], [0.05, 0.86, -0.4], 44, 1.2, 4), cam([-0.56, 1.56, -1.22], [0.05, 0.86, -0.4], 44, 1.1, 4), ease(ramp(T, T0, A)));
      if (T < BTC) return camLerp(cam([0.0, 0.98, -1.15], [0, 0.87, -0.42], 40, 0.72, 4), cam([0.0, 0.94, -0.9], [0, 0.87, -0.42], 40, 0.5, 4), ease(ramp(T, A, BTC)));
      return camLerp(cam([0.0, 1.05, 1.6], [0, 1.5, -0.5], 40, 1.9, 3), cam([0.0, 1.1, 1.35], [0, 1.6, -0.4], 38, 1.6, 3), ease(ramp(T, BTC, T1)));
    },
  };
};
export const nameSet = (T0: number, FACE: number, T1: number): Set3 => {
  const r = room();
  return {
    root: r.root, light: "golden", bg: "#070a18", fog: null, pre: pre(r),
    update: (t, T) => {
      r.lt.screen.draw(`${fq(T)}`, (g) => ui(g, "name", T, ramp(T, T0 + 0.2, FACE - 0.3)));
      sitPose(r, T, { nod: T < FACE ? 0.22 : 0.05, type: T < FACE ? 1 : 0.3 });
      r.you.root.visible = r.seat.group.visible = T >= FACE;
      if (T < FACE) return camLerp(cam([0.0, 0.98, -1.12], [0, 0.87, -0.42], 40, 0.7, 4), cam([0.0, 0.95, -0.95], [0, 0.87, -0.42], 40, 0.53, 4), ease(ramp(T, T0, FACE)));
      return camLerp(cam([0.05, 1.3, 0.35], [0, 1.3, -0.8], 30, 1.15, 4), cam([0.02, 1.3, -0.1], [0, 1.3, -0.8], 30, 0.72, 4), ease(ramp(T, FACE, T1)));
    },
  };
};

// ================================================================ 5. the genesis block + the newspaper
const paperCard = () => {
  const c = new Card(1.4, { dw: 600, dh: 760, ax: 300, ay: 380, res: 1.2 });
  c.draw("news", (g) => {
    g.fillStyle = "#f2ecdc"; g.fillRect(0, 0, 600, 760); g.strokeStyle = "#1a1214"; g.lineWidth = 6; g.strokeRect(3, 3, 594, 754);
    g.fillStyle = "#1a1214"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `700 26px Georgia, serif`; g.fillText("03 / JANUARY / 2009", 300, 60); g.fillRect(40, 85, 520, 4);
    g.font = `900 70px Georgia, serif`; ["Chancellor", "on brink of", "second bailout", "for banks"].forEach((l, i) => g.fillText(l, 300, 170 + i * 82));
    g.fillStyle = "#9a9488"; for (let i = 0; i < 12; i++) g.fillRect(40 + (i % 2) * 270, 520 + Math.floor(i / 2) * 36, 250, 12);
  });
  return c;
};
let hexT: THREE.Texture | null = null;
const hexTex = () => (hexT ??= (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = "#1c1228"; g.fillRect(0, 0, 256, 256); g.font = "700 15px ui-monospace, Menlo, monospace"; g.fillStyle = "#ff9a1a";
  for (let y = 0; y < 14; y++) { let l = ""; for (let x = 0; x < 20; x++) l += "0123456789abcdef"[Math.floor(hash(y * 20 + x, 4) * 16)]; g.globalAlpha = 0.3 + 0.5 * hash(y, 8); g.fillText(l, 12, 22 + y * 17); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })());
const blockMesh = (s = 1, hot = 1) => {
  const g = new THREE.Group(), edge = glow("#ff9a1a", 1.2 + hot), core = new THREE.MeshBasicMaterial({ map: hexTex(), color: new THREE.Color().setScalar(0.6 + 0.5 * hot) });
  g.add(rbox(0.94 * s, 0.94 * s, 0.94 * s, core, 0.05 * s));
  const e = 0.05 * s, h = 0.5 * s;
  for (const [x, y, z, w, hh, d] of [[0, h, h, 1, 0, 0], [0, -h, h, 1, 0, 0], [0, h, -h, 1, 0, 0], [0, -h, -h, 1, 0, 0], [h, 0, h, 0, 1, 0], [-h, 0, h, 0, 1, 0], [h, 0, -h, 0, 1, 0], [-h, 0, -h, 0, 1, 0], [h, h, 0, 0, 0, 1], [-h, h, 0, 0, 0, 1], [h, -h, 0, 0, 0, 1], [-h, -h, 0, 0, 0, 1]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w ? s + e : e, hh ? s + e : e, d ? s + e : e), edge); b.position.set(x, y, z); g.add(b);
  }
  return g;
};
export const blockSet = (T0: number, NEWS: number, IN: number, T1: number): Set3 => {
  const root = new THREE.Group(); root.add(backdrop("#05040c", "#1a0e24"));
  const grid = new THREE.GridHelper(80, 80, "#ff8a1a", "#3a2450"); (grid.material as THREE.Material).transparent = true; (grid.material as THREE.LineBasicMaterial).opacity = 0.5; root.add(grid);
  root.add(new THREE.HemisphereLight("#8a6ab8", "#1a1020", 0.8)); const d = new THREE.DirectionalLight("#ffc890", 1.6); d.position.set(3, 5, 4); root.add(d);
  const b0 = blockMesh(1.2, 1); b0.position.set(0, 1.2, 0); root.add(b0);
  const label = text3d("BLOCK 0", 0.28, glow("#ffb040", 1.4)); label.position.set(0, 2.05, 0); root.add(label);
  const chain = Array.from({ length: 6 }, (_, i) => { const b = blockMesh(1.0, 0.4); b.position.set(2.1 + i * 1.9, 1.2, -0.2 - i * 0.4); root.add(b); const l = rbox(0.9, 0.08, 0.08, glow("#ff9a1a", 1.4), 0.03); l.position.set(1.15 + i * 1.9, 1.2, -0.1 - i * 0.4); root.add(l); return [b, l]; });
  const np = paperCard(); root.add(np.mesh);
  return {
    root, light: "golden", bg: "#05040c", fog: new THREE.Fog("#05040c", 8, 30),
    update: (t, T) => {
      const form = ease(ramp(T, T0, T0 + 0.9));
      b0.scale.setScalar(0.2 + 0.8 * form); b0.rotation.y = 0.6 + (1 - form) * 2 + T * 0.15; label.visible = form > 0.95;
      const n = ease(ramp(T, NEWS, NEWS + 0.7)), sink = ease(ramp(T, IN, IN + 0.6));
      np.mesh.visible = T > NEWS && sink < 1; np.mesh.position.set(lerp(1.8, 0, n), lerp(3.2, 1.9, n) - sink * 0.7, lerp(0.4, 1.0, n) - sink * 0.9); np.mesh.scale.setScalar(1 - 0.85 * sink); np.mesh.rotation.set(0, -0.2 * (1 - n), (1 - n) * 0.4);
      chain.forEach(([b, l], i) => { const k = ease(ramp(T, IN + 0.5 + i * 0.22, IN + 0.75 + i * 0.22)); b.scale.setScalar(Math.max(0.001, k)); l.scale.setScalar(Math.max(0.001, k)); b.rotation.y = 0.6; });
      if (T < NEWS) return camLerp(cam([2.6, 1.6, 4.2], [0, 1.3, 0], 40, 4.9, 2), cam([1.6, 1.8, 3.6], [0, 1.35, 0], 40, 4.0, 2), ease(ramp(T, T0, NEWS)));
      if (T < IN + 0.4) return camLerp(cam([0.1, 1.95, 4.4], [0, 1.9, 1.0], 36, 3.4, 3), cam([0.05, 1.95, 4.0], [0, 1.85, 0.9], 36, 3.1, 3), ease(ramp(T, NEWS, IN + 0.4)));
      return camLerp(cam([-1.2, 1.8, 4.5], [1.5, 1.2, -0.5], 42, 5, 1.5), cam([-2.2, 2.6, 6.5], [3.5, 1.2, -1.5], 44, 7, 1), ease(ramp(T, IN + 0.4, T1)));
    },
  };
};

// ================================================================ 6. worth nothing: one coin, $0.00; then two pizzas outweigh 10,000 coins
const pizza = () => {
  const g = new THREE.Group();
  const bx = rbox(0.62, 0.06, 0.62, toon("#d8c4a0"), 0.01); bx.position.y = 0.03; g.add(bx);
  const lid = new THREE.Group(); lid.position.set(0, 0.06, -0.31); g.add(lid);
  const lt = rbox(0.62, 0.012, 0.62, toon("#d8c4a0"), 0.004); lt.position.set(0, 0, 0.31); lid.add(lt); lid.rotation.x = -1.9;
  const crust = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 40), toon("#e8a84a")); crust.position.y = 0.075; g.add(crust);
  const sauce = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.032, 40), toon("#e8c050")); sauce.position.y = 0.077; g.add(sauce);
  for (let i = 0; i < 9; i++) { const a = hash(i, 1) * Math.PI * 2, rr = 0.06 + hash(i, 2) * 0.15; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.01, 16), toon("#c8402a")); p.position.set(Math.cos(a) * rr, 0.095, Math.sin(a) * rr); g.add(p); }
  for (let i = 0; i < 4; i++) { const cut = rbox(0.56, 0.004, 0.006, toon("#b87a3a"), 0.002); cut.rotation.y = (i * Math.PI) / 4; cut.position.y = 0.094; g.add(cut); }
  return g;
};
export const pizzaSet = (T0: number, PIZZA: number, T1: number): Set3 => {
  const root = new THREE.Group(); root.add(backdrop("#ffd8a8", "#f0a87a"));
  dayLights(root, 1.0, "#ffe8c8");
  const floor = rbox(30, 0.1, 30, toon("#e8b48a"), 0.01); floor.position.y = -0.05; root.add(floor);
  const table = rbox(2.4, 0.08, 1.4, toon("#8a5a3a"), 0.02); table.position.set(0, 0.76, 0); root.add(table);
  for (const [x, z] of [[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]]) { const l = rbox(0.08, 0.76, 0.08, toon("#6a4228"), 0.02); l.position.set(x, 0.38, z); table.add(l); l.position.y -= 0.76; }
  // one lonely coin and its price tag
  const one = bigCoin(0.08); one.position.set(-0.12, 0.95, 0.2); root.add(one);
  const tagC = new Card(0.26, { dw: 400, dh: 220, ax: 200, ay: 110, res: 1.2 }); tagC.draw("t", (g) => { g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(10, 10, 380, 200, 26); g.fill(); g.strokeStyle = "#1a1214"; g.lineWidth = 8; g.stroke(); g.fillStyle = "#e83a3a"; g.font = `900 110px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$0.00", 200, 115); });
  tagC.mesh.position.set(0.15, 1.0, 0.22); tagC.mesh.rotation.z = -0.12; root.add(tagC.mesh);
  // the scale: a beam on a post, pans on rods
  const sc = new THREE.Group(); sc.position.set(0, 0.8, -0.1); root.add(sc); sc.visible = false;
  const gold = toon("#d8a83a");
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 1.3, 16), gold); post.position.y = 0.65; sc.add(post);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.06, 28), gold); foot.position.y = 0.03; sc.add(foot);
  const beam = new THREE.Group(); beam.position.y = 1.3; sc.add(beam);
  beam.add(rbox(1.9, 0.06, 0.06, gold, 0.02));
  const pans = [-1, 1].map((s) => {
    const p = new THREE.Group(); beam.add(p); p.position.x = s * 0.9;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.6, 6), gold); rod.position.y = -0.3; p.add(rod);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.06, 32), gold); dish.position.y = -0.62; p.add(dish);
    return p;
  });
  const pz = [pizza(), pizza()]; pz[0].position.set(0, -0.59, 0); pz[1].position.set(0.02, -0.52, 0.01); pz[1].rotation.y = 0.4; pz.forEach((z) => { z.scale.setScalar(0.85); pans[0].add(z); });
  const heap = coinPile(700, 0.035); heap.mesh.position.set(0, -0.59, 0); pans[1].add(heap.mesh); heap.set((i) => heapPos(i, 700, 0.36, 0.5, 1));
  const guy = makePerson(PEOPLE[3]); guy.root.position.set(-1.6, 0, 0.5); guy.root.rotation.y = 0.6; root.add(guy.root);
  return {
    root, light: "day", bg: "#ffd8a8",
    update: (t, T) => {
      const scaleOn = T > PIZZA - 0.2; sc.visible = scaleOn; one.visible = tagC.mesh.visible = !scaleOn; guy.root.visible = scaleOn; table.visible = !scaleOn;
      one.rotation.set(-0.15 + Math.sin(T * 6) * 0.05, Math.sin(T * 1.5) * 0.4, Math.sin(T * 3) * 0.06); one.position.y = 0.95 + Math.abs(Math.sin(T * 3)) * 0.02;
      const tip = ease(ramp(T, PIZZA + 0.6, PIZZA + 1.3)) * 0.22; beam.rotation.z = tip; pans.forEach((p) => (p.rotation.z = -tip));
      guy.pose({ T, face: "grin", point: ease(ramp(T, PIZZA + 1.0, PIZZA + 1.5)), look: 0.6 });
      if (!scaleOn) return camLerp(cam([0.05, 1.3, 1.75], [0.02, 0.97, 0.2], 34, 1.6, 4), cam([0.03, 1.25, 1.45], [0.02, 0.97, 0.2], 34, 1.3, 4), ease(ramp(T, T0, PIZZA)));
      return camLerp(cam([0.2, 1.8, 7.2], [-0.15, 1.45, -0.1], 44, 7.3, 1.2), cam([0.3, 1.75, 6.4], [-0.15, 1.45, -0.1], 44, 6.5, 1.2), ease(ramp(T, PIZZA, T1)));
    },
  };
};

// ================================================================ 7. mining: coins pour off the laptop into the heap behind you
export const mineSet = (T0: number, WIDE: number, T1: number): Set3 => {
  const r = room({ heap: true });
  const N = 6000, heap = coinPile(N, 0.045); heap.mesh.position.set(0, 0, -1.72); r.root.add(heap.mesh);
  const fly = coinPile(36, 0.045); r.root.add(fly.mesh);
  const hg = new THREE.PointLight("#ffb040", 1.0, 3, 1.4); hg.position.set(0, 1.6, -1.1); r.root.add(hg);
  return {
    root: r.root, light: "golden", bg: "#070a18", fog: null, pre: pre(r),
    update: (t, T) => {
      const k = 0.15 + 0.85 * ease(ramp(T, T0, T1 - 0.4));
      heap.set((i) => { const v = heapPos(i, N, 1.5, 1.7, k); if (v) v[2] *= 0.35; return v; });
      fly.set((i) => { const u = (T * 0.8 + i / 36) % 1; const a = hash(i, 3) * 2 - 1; return [a * 0.15 + a * 0.7 * u, 1.1 + Math.sin(u * Math.PI) * 1.8, -0.45 - u * 1.2, T * 6 + i, i, T * 4]; });
      r.lt.screen.draw(`${fq(T)}`, (g) => ui(g, "mine", T));
      sitPose(r, T);
      if (T < WIDE) return camLerp(cam([0.4, 1.05, 1.0], [0, 1.25, -0.8], 36, 1.85, 3), cam([0.3, 1.1, 0.8], [0, 1.25, -0.8], 36, 1.65, 3), ease(ramp(T, T0, WIDE)));
      return camLerp(cam([0.9, 1.6, 2.4], [0, 1.0, -1.0], 40, 3.4, 1.5), cam([1.1, 2.4, 3.0], [0, 0.9, -1.1], 42, 4.4, 1), ease(ramp(T, WIDE, T1)));
    },
  };
};

// ================================================================ 8. 2011: the last message, then you vanish
export const goneSet = (T0: number, MAIL: number, SEND: number, T1: number): Set3 => {
  const r = room({ heap: true });
  const heap = coinPile(6000, 0.045); heap.mesh.position.set(0, 0, -1.72); r.root.add(heap.mesh); heap.set((i) => { const v = heapPos(i, 6000, 1.5, 1.7, 1); if (v) v[2] *= 0.35; return v; });
  const sparks = coinPile(60, 0.02); r.root.add(sparks.mesh);
  return {
    root: r.root, light: "golden", bg: "#070a18", fog: null, pre: pre(r),
    update: (t, T) => {
      const yr = T < T0 + 0.5 ? 2009 : T < T0 + 0.8 ? 2010 : 2011; r.cal.draw(yr, ramp(T, T0 + 0.3, T0 + 0.9) % 0.5);
      r.lt.screen.draw(`${fq(T)}`, (g) => ui(g, T < SEND ? "mail" : "sent", T, ramp(T, MAIL + 0.1, SEND - 0.3)));
      const up = ease(ramp(T, SEND + 0.35, SEND + 0.9)), go = ease(ramp(T, SEND + 1.0, SEND + 1.35));
      sitPose(r, T, { nod: 0.2 - 0.25 * up, sit: 1 - up, type: 1 - up }); r.you.root.position.z = -0.84 + 0.12 * up;
      r.you.root.scale.set(1 - 0.9 * go, 1 + 0.25 * go, 1 - 0.9 * go); r.you.root.visible = go < 0.99 && !(T > MAIL && T < SEND + 0.2);
      r.seat.spin.rotation.y = up * 0.5;
      sparks.set((i) => { const k = ramp(T, SEND + 1.0, SEND + 2.2); if (k <= 0 || k >= 1) return null; const a = hash(i, 1) * 6.283, rr = 0.15 + k * (0.3 + hash(i, 2) * 0.5); return [Math.cos(a) * rr, 0.4 + hash(i, 3) * 1.4 + k * 0.4, -0.72 + Math.sin(a) * rr * 0.6, T * 5 + i, i, 0]; });
      sparks.mesh.scale.setScalar(1);
      r.lampL.light.intensity = T > SEND + 1.5 ? 0 : 2.2; (r.lampL.bulb.material as THREE.MeshBasicMaterial).color.setScalar(T > SEND + 1.5 ? 0.3 : 2.2);
      if (T < MAIL) return camLerp(cam([0.3, 1.7, 0.5], [-0.25, 1.85, -1.7], 40, 2.3, 2), cam([0.25, 1.75, 0.2], [-0.3, 1.9, -1.7], 40, 2.0, 2), ease(ramp(T, T0, MAIL)));
      if (T < SEND + 0.2) return camLerp(cam([0.0, 0.98, -1.12], [0, 0.87, -0.42], 40, 0.7, 4), cam([0.0, 0.95, -0.95], [0, 0.87, -0.42], 40, 0.53, 4), ease(ramp(T, MAIL, SEND)));
      return camLerp(cam([0.2, 1.3, 1.4], [0, 1.0, -0.8], 38, 2.2, 2), cam([0.15, 1.4, 1.9], [0, 1.0, -0.8], 38, 2.7, 1.5), ease(ramp(T, SEND, T1)));
    },
  };
};

// ================================================================ 9. untouched: dust, cobwebs, the laptop shut, the years flip
export const dustSet = (T0: number, T1: number): Set3 => {
  const r = room({ dusty: true });
  const heap = coinPile(6000, 0.045); heap.mesh.position.set(0, 0, -1.72); r.root.add(heap.mesh); heap.set((i) => { const v = heapPos(i, 6000, 1.5, 1.7, 1); if (v) v[2] *= 0.35; return v; });
  r.you.root.visible = false; r.lt.lid.rotation.x = -Math.PI / 2 + 0.02; r.seat.spin.rotation.y = 0.7;
  return {
    root: r.root, light: "golden", bg: "#0e0c14", fog: null,
    update: (t, T) => {
      const yr = 2012 + Math.min(13, Math.floor(ramp(T, T0 + 0.2, T1 - 0.4) * 14)); r.cal.draw(yr, 0);
      r.dust.children.forEach((m, i) => { if ((m as THREE.Mesh).isMesh) m.position.y = 0.8 + ((hash(i, 2) * 1.6 + T * 0.05) % 1.6); });
      r.lt.screen.draw("off", (g) => ui(g, "off", T));
      return camLerp(cam([-0.9, 1.5, 1.6], [0, 1.1, -0.9], 40, 2.6, 2), cam([-0.6, 1.4, 1.1], [0, 1.15, -0.9], 40, 2.1, 2), ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ 10. tens of billions: the heap blazes, the number rises
export const richSet = (T0: number, T1: number): Set3 => {
  const root = new THREE.Group(); root.add(backdrop("#1a0a24", "#ff9a3a"));
  root.add(new THREE.HemisphereLight("#ffd8a8", "#3a1a2a", 1.2)); const d = new THREE.DirectionalLight("#ffe0a8", 2.2); d.position.set(-3, 6, 4); root.add(d);
  const N = 14000, heap = coinPile(N, 0.09); root.add(heap.mesh); heap.set((i) => heapPos(i, N, 7, 4.2, 1));
  const mc = mirrorCam(128); const you = makePerson(SATOSHI, mc.tex); you.root.position.set(0, 4.15, 0); you.root.scale.setScalar(1.0); root.add(you.root);
  const num = text3d("$10,000,000,000+", 0.36, glow("#3ad86a", 1.5)); root.add(num);
  const rays = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 30), new THREE.MeshBasicMaterial({ color: "#ffcf6a", transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.layers.set(3); m.position.set(0, 4, -3); m.rotation.z = (i / 10 - 0.5) * 1.6; root.add(m); return m; });
  return {
    root, light: "golden", bg: "#1a0a24", fog: null,
    pre: (gl) => { if (you.face) mc.update(gl, root, [you.face], you.face); },
    update: (t, T) => {
      you.pose({ T, armsUp: ease(ramp(T, T0 + 0.6, T0 + 1.2)) });
      const k = ease(ramp(T, T0 + 0.3, T0 + 1.3)); num.position.set(0, 5.6 + 1.8 * k, 0.5); num.scale.setScalar(0.2 + 0.8 * k); num.rotation.y = Math.sin(T * 0.8) * 0.15;
      rays.forEach((m, i) => (m.rotation.z = (i / 10 - 0.5) * 1.6 + T * 0.05));
      return camLerp(cam([0.5, 1.5, 13], [0, 4.8, 0], 46, 13, 1), cam([0.4, 4.2, 6.5], [0, 5.4, 0], 48, 6.6, 1.2), ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ 11. the hunt: a detective board, then a fake at a podium -> NO PROOF
const boardCard = () => {
  const c = new Card(2.6, { dw: 1000, dh: 680, ax: 500, ay: 340, res: 0.9 });
  c.draw("b", (g) => {
    g.fillStyle = "#b07c4a"; g.fillRect(0, 0, 1000, 680); g.strokeStyle = "#6a4426"; g.lineWidth = 26; g.strokeRect(13, 13, 974, 654);
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(80,50,20,${0.08 + hash(i, 1) * 0.1})`; g.fillRect(hash(i, 2) * 1000, hash(i, 3) * 680, 6, 6); }
    const P: [number, number][] = [[170, 170], [500, 140], [830, 180], [250, 470], [560, 450], [840, 490]];
    g.strokeStyle = "#d82a2a"; g.lineWidth = 5; [[0, 1], [1, 2], [0, 4], [1, 3], [2, 4], [3, 4], [4, 5], [1, 5]].forEach(([a, b]) => { g.beginPath(); g.moveTo(...P[a]); g.lineTo(...P[b]); g.stroke(); });
    P.forEach(([x, y], i) => {
      g.save(); g.translate(x, y); g.rotate((hash(i, 2) - 0.5) * 0.2);
      g.fillStyle = "#f4f0e4"; g.fillRect(-85, -100, 170, 200);
      g.fillStyle = "#2a2c36"; g.beginPath(); g.ellipse(0, -10, 52, 64, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#a8b4c8"; g.beginPath(); g.ellipse(0, -4, 30, 42, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#2a2c36"; g.fillRect(-70, 50, 140, 40);
      g.fillStyle = "#d82a2a"; g.font = `900 54px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 0, -2);
      g.beginPath(); g.arc(0, -92, 10, 0, Math.PI * 2); g.fill(); g.restore();
    });
  });
  return c;
};
export const huntSet = (T0: number, POD: number, NO: number, T1: number): Set3 => {
  const root = new THREE.Group(); root.add(backdrop("#1a1c2a", "#2a2a3a"));
  // office: the board on a wall, two investigators
  const off = new THREE.Group(); root.add(off);
  const wall = rbox(10, 4, 0.2, toon("#5a6472"), 0.01); wall.position.set(0, 2, -1.2); off.add(wall);
  const fl = rbox(10, 0.1, 8, toon("#4a3a30"), 0.01); fl.position.y = -0.05; off.add(fl);
  const bd = boardCard(); bd.mesh.position.set(0, 1.85, -1.08); off.add(bd.mesh);
  const lampO = new THREE.PointLight("#ffd8a0", 3, 6, 1.2); lampO.position.set(0.5, 3, 0.5); off.add(lampO);
  const inv = [makePerson(PEOPLE[5]), makePerson(PEOPLE[1])]; inv[0].root.position.set(-0.75, 0, 0.1); inv[1].root.position.set(0.85, 0, 0.3); inv.forEach((p) => { p.root.rotation.y = Math.PI * 0.92; off.add(p.root); });
  off.add(new THREE.HemisphereLight("#c8d0ff", "#3a2a24", 0.8));
  // press room: podium, mics, banner, reporters with flashes
  const pr = new THREE.Group(); root.add(pr);
  const back = rbox(12, 5, 0.2, toon("#2a3a6a"), 0.01); back.position.set(0, 2.5, -2.4); pr.add(back);
  const ban = new Card(3.6, { dw: 1000, dh: 240, ax: 500, ay: 120, res: 0.9 }); ban.draw("ban", (g) => { g.fillStyle = "#f4f0e4"; g.beginPath(); g.roundRect(0, 0, 1000, 240, 30); g.fill(); g.fillStyle = "#1a1214"; g.font = `900 120px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("I AM SATOSHI", 500, 125); });
  ban.mesh.position.set(0, 3.0, -2.28); pr.add(ban.mesh);
  const pod = rbox(1.0, 1.15, 0.6, toon("#5a3a2a"), 0.03); pod.position.set(0, 0.575, -0.6); pr.add(pod);
  for (let i = 0; i < 4; i++) { const m = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 6), toon("#222")); st.position.y = 0.2; m.add(st); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), toon(["#d83a3a", "#3a6ad8", "#222", "#3ad86a"][i])); hd.position.y = 0.42; m.add(hd); m.position.set(-0.24 + i * 0.16, 1.15, -0.36); m.rotation.x = 0.5; pr.add(m); }
  const claim = makePerson(SUITS[0]); claim.root.position.set(0, 0, -1.15); pr.add(claim.root);
  const reps = Array.from({ length: 5 }, (_, i) => { const p = makePerson(PEOPLE[(i + 2) % 7]); p.root.position.set((i < 3 ? -1 : 1) * (1.3 + (i % 3) * 0.6), 0, 1.2 + hash(i, 2) * 0.6); p.root.rotation.y = Math.PI + (i < 3 ? 0.35 : -0.35); pr.add(p.root); const camB = rbox(0.18, 0.12, 0.1, toon("#1a1a1e"), 0.02); camB.position.set(0, -0.02, 0.06); p.hand.add(camB); return p; });
  const flashes = reps.map(() => { const f = new THREE.PointLight("#ffffff", 0, 4, 1.5); pr.add(f); return f; });
  pr.add(new THREE.HemisphereLight("#d0d8ff", "#2a2030", 0.9)); const pd = new THREE.DirectionalLight("#fff4e0", 1.6); pd.position.set(2, 5, 4); pr.add(pd);
  const stamp = text3d("NO PROOF", 0.2, glow("#ff3a3a", 1.6), 0.05); pr.add(stamp);
  return {
    root, light: "golden", bg: "#1a1c2a",
    update: (t, T) => {
      const press = T >= POD; off.visible = !press; pr.visible = press;
      inv.forEach((p, i) => p.pose({ T, point: i === 0 ? ease(ramp(T, T0 + 0.5, T0 + 1.0)) : 0, look: i ? -0.3 : 0.3, nod: -0.15, face: "shock" }));
      claim.pose({ T, face: T < NO ? "grin" : "shock", talk: T < NO ? 1 : 0, point: T < NO ? 0.7 + 0.3 * Math.sin(T * 5) : 0, nod: -0.05 });
      reps.forEach((p, i) => { p.pose({ T, cupUp: 0, reach: 0.9, nod: -0.1 }); const on = Math.sin(T * 13 + i * 2.7) > 0.93 && T < NO; flashes[i].intensity = on ? 6 : 0; flashes[i].position.set(p.root.position.x, 1.6, p.root.position.z - 0.3); });
      const sk = ease(ramp(T, NO, NO + 0.18)); stamp.visible = T > NO; stamp.position.set(0, 1.55, 0.6); stamp.scale.setScalar(2.2 - 1.4 * sk); stamp.rotation.z = -0.18;
      if (!press) return camLerp(cam([0.3, 1.5, 3.2], [0, 1.8, -1.1], 42, 4.3, 2), cam([0.2, 1.7, 2.4], [0, 1.85, -1.1], 42, 3.5, 2), ease(ramp(T, T0, POD)));
      return shakeC(camLerp(cam([0.3, 1.5, 4.2], [0, 1.45, -1.0], 42, 5.2, 1.5), cam([0.2, 1.5, 3.6], [0, 1.45, -1.0], 42, 4.6, 1.5), ease(ramp(T, POD, T1))), T, NO + 0.1, 0.08, 0.35);
    },
  };
};

// ================================================================ 12. the proof: the early coins behind a vault door you never open
export const proofSet = (T0: number, BACK: number, T1: number): Set3 => {
  const root = new THREE.Group(); root.add(backdrop("#0e1018", "#1a1e2a"));
  root.add(new THREE.HemisphereLight("#a8b8d8", "#2a2420", 0.7)); const d = new THREE.DirectionalLight("#e8f0ff", 1.8); d.position.set(2, 4, 5); root.add(d);
  const wall = rbox(10, 6, 0.6, toon("#6a6e78"), 0.02); wall.position.set(0, 1.2, -0.3); root.add(wall);
  const fl = rbox(10, 0.1, 8, toon("#4a4c54"), 0.01); fl.position.y = -0.05; root.add(fl);
  const steel = toon("#a8acb6"), dark = toon("#5a5e68");
  const door = new THREE.Group(); door.position.set(0, 1.7, 0.05); root.add(door);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.12, 16, 64), dark); door.add(ring);
  const slab = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.3, 64), steel); slab.rotation.x = Math.PI / 2; slab.position.z = 0.05; door.add(slab);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 12), dark); b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0.22); door.add(b); }
  const win = new THREE.Mesh(new THREE.CircleGeometry(0.32, 40), new THREE.MeshBasicMaterial({ color: "#1a1408" })); win.position.set(0, 0.5, 0.205); door.add(win);
  const winRim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 10, 40), dark); winRim.position.set(0, 0.5, 0.21); door.add(winRim);
  const peek = coinPile(60, 0.06); peek.mesh.position.set(0, 0.32, 0.15); door.add(peek.mesh); peek.set((i) => { const v = heapPos(i, 60, 0.28, 0.25, 1); return v ? [v[0], v[1], v[2] * 0.2, Math.PI / 2 + v[3], v[4], v[5]] : null; });
  const glowIn = new THREE.PointLight("#ffb040", 1.5, 1.2, 1.5); glowIn.position.set(0, 0.5, 0.35); door.add(glowIn);
  const wheel = new THREE.Group(); wheel.position.set(0, -0.15, 0.32); door.add(wheel);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 12, 48), steel));
  for (let i = 0; i < 3; i++) { const s = rbox(0.8, 0.05, 0.05, steel, 0.02); s.rotation.z = (i * Math.PI) / 3; wheel.add(s); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 24), dark); hub.rotation.x = Math.PI / 2; wheel.add(hub);
  const plate = text3d("2009", 0.14, toon("#ffcf4d"), 0.03); plate.position.set(0, -1.0, 0.24); door.add(plate);
  const mc = mirrorCam(128); const you = makePerson(SATOSHI, mc.tex); you.root.position.set(0.55, 0, 1.6); you.root.rotation.y = Math.PI * 0.94; root.add(you.root);
  const bars = [-1, 0, 1].map((i) => { const b = rbox(0.12, 2.8, 0.12, toon("#3a3c44"), 0.03); b.position.set(i * 0.6, 1.7, 0.75); root.add(b); return b; });
  return {
    root, light: "golden", bg: "#0e1018",
    pre: (gl) => { if (you.face) mc.update(gl, root, [you.face], you.face); },
    update: (t, T) => {
      const rch = ease(ramp(T, T0 + 0.3, BACK - 0.2)) * (1 - ease(ramp(T, BACK, BACK + 0.5)));
      you.pose({ T, reach: rch, nod: -0.05, look: 0 }); you.root.position.z = 1.6 - 0.3 * rch;
      wheel.rotation.z = Math.sin(T * 1.2) * 0.02;
      const shut = ease(ramp(T, BACK + 0.6, BACK + 0.85)); bars.forEach((b, i) => { b.visible = shut > 0; b.position.y = 1.7 + (1 - shut) * 3.2 + i * 0; });
      if (T < BACK) return camLerp(cam([-1.6, 1.6, 4.6], [0.1, 1.5, 0.3], 42, 4.6, 2), cam([-1.2, 1.55, 3.9], [0.1, 1.5, 0.3], 42, 3.8, 2), ease(ramp(T, T0, BACK)));
      return shakeC(camLerp(cam([2.6, 1.5, 3.0], [0.1, 1.45, 0.6], 38, 3.6, 2), cam([2.3, 1.55, 2.7], [0.1, 1.5, 0.6], 38, 3.2, 2), ease(ramp(T, BACK, T1))), T, BACK + 0.85, 0.05, 0.3);
    },
  };
};

// ================================================================ 13. the statue: bronze, hooded, a mirror for a face; a passer-by sees themselves
export const statueSet = (T0: number, LOOK: number, T1: number): Set3 => {
  const root = new THREE.Group(); root.add(backdrop("#7ab8f0", "#e8f4ff"));
  dayLights(root, 1.0);
  const grass = rbox(60, 0.1, 60, toon("#5aa84a"), 0.01); grass.position.y = -0.05; root.add(grass);
  const path = rbox(3, 0.02, 40, toon("#d8ccb4"), 0.005); path.position.set(0, 0.01, 0); root.add(path);
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 0.03, 48), toon("#cfc4ae")); plaza.position.y = 0.015; root.add(plaza);
  const ped = rbox(1.1, 1.1, 1.1, toon("#c8c4bc"), 0.04); ped.position.set(0, 0.55, 0); root.add(ped);
  const cap2 = rbox(1.25, 0.1, 1.25, toon("#b8b4ac"), 0.03); cap2.position.set(0, 1.12, 0); root.add(cap2);
  const plq = new Card(0.7, { dw: 600, dh: 160, ax: 300, ay: 80, res: 1.2 }); plq.draw("p", (g) => { g.fillStyle = "#3a2a1a"; g.beginPath(); g.roundRect(0, 0, 600, 160, 14); g.fill(); g.fillStyle = "#e8c87a"; g.font = `800 60px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SATOSHI", 300, 82); });
  plq.mesh.position.set(0, 0.6, 0.556); root.add(plq.mesh);
  const mc = mirrorCam(256);
  const st = makePerson({ ...SATOSHI, bronze: true, height: 1.35 }, mc.tex); st.root.position.set(0, 1.17, 0); root.add(st.root);
  st.pose({ T: 0, nod: 0.38, pocket: 1 });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.3, rr = 7 + hash(i, 1) * 5; const tr = new THREE.Group(); const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.8, 10), toon("#6a4a2a")); trunk.position.y = 0.9; tr.add(trunk); for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.9 + hash(i, k) * 0.4, 14, 10), toon(["#3a9a4a", "#4aa85a", "#2a8a3a"][k % 3])); b.position.set((hash(i, k + 3) - 0.5) * 1.2, 2.3 + hash(i, k + 5) * 0.8, (hash(i, k + 7) - 0.5) * 1.2); tr.add(b); } tr.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr - 2); root.add(tr); }
  for (const s of [-1, 1]) { const bench = rbox(1.6, 0.08, 0.45, toon("#8a5a3a"), 0.02); bench.position.set(s * 3.6, 0.45, 0.5); root.add(bench); }
  const kid = makePerson(PEOPLE[4]); root.add(kid.root);
  return {
    root, light: "day", bg: "#7ab8f0",
    pre: (gl) => { if (st.face) mc.update(gl, root, [st.face], st.face); },
    update: (t, T) => {
      const w = ease(ramp(T, T0, LOOK - 0.2));
      kid.root.position.set(lerp(-2.4, -0.2, w), 0, lerp(3.4, 1.0, w)); kid.root.rotation.y = lerp(2.4, Math.PI, w);
      kid.pose({ T, walk: T * 1.4, walkAmt: 1 - ramp(T, LOOK - 0.5, LOOK - 0.1), nod: -0.45 * ease(ramp(T, LOOK - 0.3, LOOK + 0.3)), face: T > LOOK ? "shock" : "smile" });
      if (T < LOOK) return camLerp(cam([3.0, 1.2, 6.8], [0, 2.4, 0], 42, 7, 1.5), cam([2.2, 1.3, 5.6], [0, 2.5, 0], 42, 5.8, 1.5), ease(ramp(T, T0, LOOK)));
      return camLerp(cam([-0.4, 2.7, 1.45], [0, 3.05, 0.1], 32, 1.45, 3), cam([-0.3, 2.8, 1.15], [0, 3.08, 0.12], 28, 1.12, 3), ease(ramp(T, LOOK, T1)));
    },
  };
};

// ================================================================ 14. every day: you walk down a busy street with a coffee; nobody knows
export const walkSet = (T0: number, CUT: number, T1: number): Set3 => {
  const root = new THREE.Group(); root.add(backdrop("#f0a878", "#ffe0b8"));
  dayLights(root, 0.95, "#ffd8a8").position.set(-1.5, 12, 6); root.add(new THREE.HemisphereLight("#fff0e0", "#c8a890", 0.8));
  street(root, -80, 30);
  const mc = mirrorCam(128);
  const you = makePerson({ ...SATOSHI, cup: true }, mc.tex); root.add(you.root);
  const walkers = crowd(root, 14, 6.4, 7.4, -40, 10, 3);
  const walkers2 = crowd(root, 12, -7.2, -4.8, -40, 10, 7);
  const bb = new Card(5, { dw: 1000, dh: 500, ax: 500, ay: 250, res: 0.6 });
  bb.draw("bb", (g) => { g.fillStyle = "#101828"; g.fillRect(0, 0, 1000, 500); g.strokeStyle = "#3ad86a"; g.lineWidth = 14; g.beginPath(); for (let i = 0; i <= 30; i++) { const x = 60 + i * 30, y = 420 - Math.pow(i / 30, 2.2) * 300 - Math.sin(i * 1.3) * 14; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); coin(g, 820, 150, 90, 0); g.fillStyle = "#fff"; g.font = `900 70px ${FNT}`; g.textBaseline = "middle"; g.fillText("BTC", 80, 90); });
  bb.tint(1.3, 1.3, 1.3); bb.mesh.position.set(-7.4, 9, -14); bb.mesh.rotation.y = 0.5; root.add(bb.mesh);
  return {
    root, light: "day", bg: "#f0a878",
    pre: (gl) => { if (you.face) mc.update(gl, root, [you.face], you.face); },
    update: (t, T) => {
      const z = -6 + (T - T0) * 1.25; you.root.position.set(5.2, 0.15, z); you.pose({ T, walk: T * 1.2, cupUp: 0.2 * Math.max(0, Math.sin(T * 0.9)), face: "smile" });
      walkers(T); walkers2(T);
      if (T < CUT) return camLerp(cam([5.0, 1.55, z + 3.4], [5.2, 1.35, z], 40, 3.4, 2), cam([5.0, 1.5, z + 2.8], [5.2, 1.35, z], 40, 2.8, 2), ease(ramp(T, T0, CUT)));
      return cam([2.2, 1.3, z + 2.6], [5.4, 1.5, z - 0.6], 40, 4.0, 2);
    },
  };
};
import { coin } from "./kit";

// ================================================================ 15. the end: back at the desk; you turn and the mirror looks at us
export const endSet = (T0: number, TURN: number, T1: number): Set3 => {
  const r = room({ heap: true });
  const heap = coinPile(6000, 0.045); heap.mesh.position.set(0, 0, -1.72); r.root.add(heap.mesh); heap.set((i) => { const v = heapPos(i, 6000, 1.5, 1.7, 1); if (v) v[2] *= 0.35; return v; });
  return {
    root: r.root, light: "golden", bg: "#070a18", fog: null, pre: pre(r),
    update: (t, T) => {
      r.lt.screen.draw(`${fq(T)}`, (g) => ui(g, "key", T));
      const k = ease(ramp(T, TURN, TURN + 0.8));
      sitPose(r, T, { type: 1 - k, nod: 0.18 - 0.22 * k });
      return camLerp(cam([0.6, 1.2, 1.4], [0, 1.15, -0.6], 34, 2.1, 2.5), cam([0.0, 1.3, -0.05], [0, 1.3, -0.8], 30, 0.78, 4), ease(ramp(T, T0, T1)));
    },
  };
};
