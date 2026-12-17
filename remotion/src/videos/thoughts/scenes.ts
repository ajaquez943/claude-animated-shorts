// Scenes for "What If You Could Hear Everyone's Thoughts?" (Crazy Theory #15), about 52 s.
// Full 3D on the Satoshi rig, dressed sets per what-if/LOOK.md. Times are voice seconds. All characters are original.
import * as THREE from "three";
import { backdrop, camLerp, ease, ramp, Card } from "../no-pain/kit";
import { Cam2, Set2 } from "../pirate/sets";
import { hash, toon } from "../satoshi/kit";
import { Look, Rig, makePerson, rbox } from "../satoshi/rig";
import { makePerson2 } from "../satoshi/rig2";
import { getInputProps } from "remotion";
/** rig v2 unless the render asks for the old one ({"rig":1}) */
const person = (L: Look): Rig => ((getInputProps() as { rig?: number }).rig === 1 ? makePerson(L) : makePerson2(L));
import { glow, FNT } from "../satoshi/props3d";
import { KIDS, bb } from "../school/scenes";
import { bench, city, clouds, deskMug, motes, pendant, poster, pottedPlant, rug, shelf, streetLamp, tree, wallClock } from "../ai-jobs/decor";

type V3 = [number, number, number];
const cam = (pos: V3, look: V3, fov = 40, focus?: number, cInf = 0.8): Cam2 => ({ pos, look, fov, focus, cInf });
const fq = (T: number) => Math.round(T * 30);
const pop = (T: number, at: number, d = 0.35) => { const k = Math.max(0, Math.min(1, (T - at) / d)); return k <= 0 ? 0 : k >= 1 ? 1 : ease(k) + 0.25 * Math.sin(k * Math.PI) * (1 - k) * 2; };
const INK = "#16121a", RED = "#ff3a4a", PINK = "#ff8ab8";

// ---------------------------------------------------------------- cast
export const YOU: Look = { top: "#f4f2ec", jacket: "#3e465e", pants: "#2a3346", shoes: "#f0ece4", sole: "#ffffff", skin: "#d8a888", hair: "#141418", hairStyle: "spiky" };
export const YOU_PJ: Look = { top: "#5a8aff", pants: "#5a8aff", shoes: "#f0ece4", skin: "#d8a888", hair: "#141418", hairStyle: "spiky" };
export const YOU_GYM: Look = { top: "#ff3a4a", pants: "#2a2a34", shoes: "#f0ece4", sole: "#ffffff", skin: "#d8a888", hair: "#141418", hairStyle: "spiky", build: 1.08 };
export const YOU_FIT: Look = { top: "#141418", jacket: "#2a6ad8", pants: "#2a2a34", shoes: "#f0ece4", sole: "#ffffff", skin: "#d8a888", hair: "#141418", hairStyle: "spiky", build: 1.22, height: 1.04 };
export const CRUSH: Look = { top: "#ff6a9a", pants: "#2a3346", shoes: "#f0ece4", skin: "#f0c8a0", hair: "#2a1a10", hairStyle: "long" };
export const OTHER: Look = { top: "#ffcf3a", jacket: "#7a5aff", pants: "#3a3a4a", shoes: "#f0ece4", skin: "#c88a5a", hair: "#141414", hairStyle: "long", glasses: true };
export const MOM: Look = { top: "#2ec88a", pants: "#3a3a4a", shoes: "#3a2a22", skin: "#d8a888", hair: "#3a2414", hairStyle: "long", height: 1.02 };

// ---------------------------------------------------------------- bubbles
/** a comic thought bubble (cloud + trailing dots). Card anchored at the bottom-left trailing dot. */
export const thought = (w = 1.2) => new Card(w, { dw: 700, dh: 480, ax: 110, ay: 470, res: 0.7 });
export const drawThought = (g: CanvasRenderingContext2D, txt: string, opt: { fill?: string; ink?: string; text?: string; icon?: "bacon" | "notes" } = {}) => {
  g.clearRect(0, 0, 700, 480);
  const fill = opt.fill ?? "#ffffff", ink = opt.ink ?? INK;
  g.fillStyle = fill; g.strokeStyle = ink; g.lineWidth = 12;
  const bumps: V3[] = [[200, 180, 95], [320, 120, 110], [460, 130, 105], [570, 200, 90], [500, 290, 95], [350, 310, 100], [220, 280, 90]];
  g.beginPath(); for (const [x, y, r] of bumps) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.stroke();
  for (const [x, y, r] of bumps) { g.beginPath(); g.arc(x, y, r - 6, 0, Math.PI * 2); g.fill(); }
  g.beginPath(); g.ellipse(380, 215, 230, 120, 0, 0, Math.PI * 2); g.fill();
  for (const [x, y, r] of [[160, 395, 34], [115, 445, 20]] as V3[]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke(); }
  g.fillStyle = opt.text ?? ink; g.textAlign = "center"; g.textBaseline = "middle";
  if (opt.icon === "bacon") {
    g.save(); g.translate(380, 215); g.rotate(-0.15);
    for (let i = 0; i < 2; i++) { g.fillStyle = i ? "#ffb08a" : "#c8442a"; g.beginPath(); for (let x = -170; x <= 170; x += 10) g.lineTo(x, -30 + i * 30 + Math.sin(x / 25) * 14); for (let x = 170; x >= -170; x -= 10) g.lineTo(x, i * 30 + Math.sin(x / 25) * 14); g.fill(); }
    g.restore(); return;
  }
  if (opt.icon === "notes") {
    g.font = `900 120px ${FNT}`; g.fillText("\u266A \u266B \u266A", 380, 220); return;
  }
  const lines = txt.split("\n"); let fs = lines.length > 1 ? 74 : 86; g.font = `900 ${fs}px ${FNT}`;
  while (Math.max(...lines.map((l) => g.measureText(l).width)) > 400) { fs -= 4; g.font = `900 ${fs}px ${FNT}`; }
  lines.forEach((l, i) => g.fillText(l, 380, 215 + (i - (lines.length - 1) / 2) * fs * 1.05));
};
/** a speech bubble (rounded box + tail), anchored at the tail tip */
export const speech = (w = 0.8, txt = "HI!") => {
  const c = new Card(w, { dw: 500, dh: 300, ax: 150, ay: 290, res: 0.7 });
  c.draw(txt, (g) => {
    g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(14, 14, 472, 200, 60); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(130, 210); g.lineTo(150, 285); g.lineTo(210, 210); g.fill(); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(126, 196, 90, 20);
    g.fillStyle = INK; g.font = `900 110px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 250, 118);
  });
  return c;
};
const FLOOD = ["LATE!", "COFFEE", "UGH", "LOL", "TACOS?", "MONDAY...", "MY KEYS?", "SO TIRED", "PIZZA", "WHY ME", "NAP?", "OOPS"];

// ---------------------------------------------------------------- props
const dog = () => {
  const g = new THREE.Group(), fur = toon("#c8843a"), dark = toon("#5a3a22"), white = toon("#fbf2dc");
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.32, 6, 16), fur); body.rotation.x = Math.PI / 2; body.position.set(0, 0.32, 0); g.add(body);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), white); chest.position.set(0, 0.32, 0.2); g.add(chest);
  for (const [x, z] of [[-0.08, 0.17], [0.08, 0.17], [-0.08, -0.17], [0.08, -0.17]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 8), fur); l.position.set(x, 0.12, z); g.add(l); const p = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), white); p.position.set(x, 0.02, z + 0.01); g.add(p); }
  const head = new THREE.Group(); head.position.set(0, 0.52, 0.27); g.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14), fur); head.add(skull);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), white); snout.scale.set(1, 0.8, 1.2); snout.position.set(0, -0.03, 0.12); head.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), toon(INK)); nose.position.set(0, -0.01, 0.2); head.add(nose);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), toon(INK)); e.position.set(sx * 0.05, 0.04, 0.11); head.add(e); const ear = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), dark); ear.scale.set(0.5, 1.3, 0.8); ear.position.set(sx * 0.11, 0.0, -0.01); ear.rotation.z = sx * 0.4; head.add(ear); }
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), toon("#ff6a8a")); tongue.scale.set(1, 0.4, 1.4); tongue.position.set(0, -0.08, 0.15); head.add(tongue);
  const tail = new THREE.Group(); tail.position.set(0, 0.38, -0.3); g.add(tail);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.2, 8), fur); t.position.y = 0.1; t.rotation.x = -0.5; tail.add(t);
  return { group: g, head, tail };
};
const bedroom = () => {
  const root = new THREE.Group();
  root.add(backdrop("#6ab8ff", "#d8f0ff"));
  const fl = rbox(8, 0.1, 8, toon("#c8945a"), 0.01); fl.position.y = -0.05; root.add(fl);
  for (let i = 0; i < 8; i++) { const ln = rbox(0.01, 0.002, 8, toon("#b07e48"), 0.001); ln.position.set(-4 + i, 0.001, 0); root.add(ln); }
  const wallM = toon("#7a5aff");
  const back = rbox(8, 3.2, 0.15, wallM, 0.01); back.position.set(0, 1.6, -2.2); root.add(back);
  // left wall with a big window onto the street
  for (const [z0, z1] of [[-2.2, -1.2], [0.6, 3]]) { const w = rbox(0.15, 3.2, z1 - z0, wallM, 0.01); w.position.set(-2.6, 1.6, (z0 + z1) / 2); root.add(w); }
  for (const [y0, y1] of [[0, 0.9], [2.5, 3.2]]) { const w = rbox(0.15, y1 - y0, 1.8, wallM, 0.01); w.position.set(-2.6, (y0 + y1) / 2, -0.3); root.add(w); }
  const fr = rbox(0.12, 0.06, 1.8, toon("#ffffff"), 0.01); fr.position.set(-2.58, 1.7, -0.3); root.add(fr);
  const fr2 = rbox(0.12, 1.6, 0.06, toon("#ffffff"), 0.01); fr2.position.set(-2.58, 1.7, -0.3); root.add(fr2);
  for (const sz of [-1.35, 0.75]) { const ct = rbox(0.06, 1.9, 0.35, toon("#ffcf3a"), 0.02); ct.position.set(-2.45, 1.65, sz); root.add(ct); }
  const outside = new THREE.Group(); outside.position.set(-9, 0, -0.3); outside.rotation.y = Math.PI / 2; root.add(outside); city(outside, -2, 14, 10, -3); clouds(outside, -8, 6, 16, 4);
  // bed
  const bed = new THREE.Group(); bed.position.set(0.4, 0, -1.1); root.add(bed);
  const bf = rbox(1.5, 0.3, 2.1, toon("#ffffff"), 0.04); bf.position.y = 0.2; bed.add(bf);
  const mat = rbox(1.42, 0.16, 2.0, toon("#f4f4f0"), 0.06); mat.position.y = 0.42; bed.add(mat);
  const blanket = rbox(1.46, 0.1, 1.3, toon("#ff6a3a"), 0.05); blanket.position.set(0, 0.52, 0.35); bed.add(blanket);
  const pil = rbox(0.6, 0.12, 0.35, toon("#ffffff"), 0.06); pil.position.set(-0.3, 0.55, -0.75); bed.add(pil); const pil2 = pil.clone(); pil2.position.x = 0.3; bed.add(pil2);
  const hb = rbox(1.55, 0.9, 0.08, toon("#3a8aff"), 0.04); hb.position.set(0, 0.6, -1.05); bed.add(hb);
  // nightstand + lamp, desk + laptop + mug, posters, shelf, clock, rug, plant, sneakers
  const ns = rbox(0.45, 0.5, 0.4, toon("#ffffff"), 0.03); ns.position.set(1.55, 0.25, -1.7); root.add(ns);
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.25, 12), toon("#ffcf3a")); lb.position.set(1.55, 0.62, -1.7); root.add(lb);
  const ls = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.18, 16, 1, true), toon("#ffffff", undefined, { side: THREE.DoubleSide })); ls.position.set(1.55, 0.82, -1.7); root.add(ls);
  const desk = rbox(1.3, 0.05, 0.6, toon("#ffffff"), 0.01); desk.position.set(1.7, 0.74, 0.6); root.add(desk);
  for (const sx of [-1, 1]) { const l = rbox(0.05, 0.72, 0.55, toon("#3a3e48"), 0.01); l.position.set(1.7 + sx * 0.6, 0.36, 0.6); root.add(l); }
  const lap = rbox(0.34, 0.22, 0.02, toon("#2a2c33"), 0.01); lap.position.set(1.8, 0.88, 0.45); lap.rotation.x = -0.2; root.add(lap);
  const m = deskMug("#ff3a4a"); m.position.set(1.4, 0.765, 0.7); root.add(m);
  ([["GAME ON", "#ff3a4a", "bolt"], ["DREAM", "#2ec88a", "star"], ["CHILL", "#3ac8e8", "smile"]] as const).forEach(([t, c, ic], i) => { const p = poster(0.62, t, c, "#ffffff", ic); p.mesh.position.set(-1.2 + i * 0.9, 2.1, -2.1); root.add(p.mesh); });
  const sh = shelf(1.2); sh.position.set(1.6, 1.7, -2.05); root.add(sh);
  const clk = wallClock(0.25); clk.position.set(2.4, 2.4, -2.1); root.add(clk);
  root.add(rug(2.4, 1.6, "#ffcf3a", "#ff8a2a"));
  const pp = pottedPlant(1.2, "#2ec88a"); pp.position.set(-2.1, 0, -1.8); root.add(pp);
  for (const sx of [0, 0.22]) { const sn = rbox(0.12, 0.08, 0.26, toon("#ffffff"), 0.03); sn.position.set(-0.6 + sx, 0.04, 0.6); sn.rotation.y = 0.3; root.add(sn); const sl = rbox(0.13, 0.025, 0.27, toon(RED), 0.01); sl.position.set(-0.6 + sx, 0.012, 0.6); sl.rotation.y = 0.3; root.add(sl); }
  const d = new THREE.DirectionalLight("#fff4dc", 2.4); d.position.set(-6, 5, 1); root.add(d);
  root.add(new THREE.HemisphereLight("#e8f4ff", "#d8b080", 1.15));
  const fill = new THREE.PointLight("#ffffff", 3, 8, 1.2); fill.position.set(1, 2.6, 3); root.add(fill);
  return { root, bed };
};

// n01 + n02: you wake up, thoughts flood in through the window; you panic; the dog thinks about bacon
export const bedroomSet = (T0: number, C1: number, C2: number, P: number, DOG: number, T1: number): Set2 => {
  const b = bedroom();
  const you = person(YOU_PJ); you.root.position.set(0.4, 0, -0.5); b.root.add(you.root);
  const pup = dog(); pup.group.position.set(1.1, 0, 0.4); pup.group.rotation.y = -0.9; b.root.add(pup.group);
  const bacon = thought(0.7); bacon.mesh.position.set(0.72, 1.02, 0.45); b.root.add(bacon.mesh); bacon.draw("b", (g) => drawThought(g, "", { icon: "bacon" }));
  const flood = Array.from({ length: 26 }, (_, i) => { const c = thought(0.34 + hash(i, 1) * 0.12); c.draw(`f${i}`, (g) => drawThought(g, FLOOD[i % FLOOD.length], { fill: ["#ffffff", "#fff2c0", "#d8f0ff", "#ffe0ee"][i % 4] })); b.root.add(c.mesh); return { c, i }; });
  return {
    root: b.root, light: "day", bg: "#6ab8ff",
    update: (t, T) => {
      const panic = T > P;
      you.pose({ T, sit: 1, seat: 0.5, face: T < C1 ? "flat" : "shock", armsUp: T > P && T < DOG ? 0.95 : 0, look: panic ? Math.sin(T * 3) * 0.6 : 0, nod: T < C1 ? 0.15 : -0.05, talk: 0 });
      flood.forEach(({ c, i }) => {
        const st = T0 + 0.2 + i * 0.12, k = Math.max(0, T - st);
        c.mesh.visible = k > 0 && T < DOG;
        // in through the window, then orbit around your head
        const a = i * 2.4 + T * (0.4 + hash(i, 2) * 0.5), r = 0.7 + hash(i, 3) * 0.9, inK = ease(Math.min(1, k / 1.2));
        const ox = 0.4 + Math.cos(a) * r, oz = -0.5 + Math.sin(a) * r * 0.7, oy = 1.4 + hash(i, 4) * 1.0 + Math.sin(T * 2 + i) * 0.08;
        c.mesh.position.set(THREE.MathUtils.lerp(-2.8, ox, inK), THREE.MathUtils.lerp(1.6 + hash(i, 5) * 0.6, oy, inK), THREE.MathUtils.lerp(-0.3 + (hash(i, 6) - 0.5) * 1.2, oz, inK));
        c.mesh.scale.setScalar(pop(T, st, 0.3));
      });
      pup.tail.rotation.z = Math.sin(T * 14) * 0.6; pup.head.rotation.z = T > DOG ? Math.sin(T * 2) * 0.2 : 0;
      bacon.mesh.visible = T > DOG; bacon.mesh.scale.setScalar(pop(T, DOG + 0.15, 0.35));
      let c: Cam2;
      if (T < C1) c = camLerp(cam([1.6, 1.9, 3.2], [-0.2, 1.1, -0.8], 50, 3.6), cam([1.3, 1.7, 2.6], [-0.1, 1.15, -0.8], 50, 3.0), ease(ramp(T, T0, C1)));
      else if (T < C2) c = camLerp(cam([0.75, 1.25, 1.0], [0.35, 1.25, -0.5], 46, 1.4), cam([0.65, 1.22, 0.75], [0.38, 1.27, -0.5], 46, 1.2), ease(ramp(T, C1, C2)));
      else if (T < P) c = camLerp(cam([2.2, 2.6, 2.6], [0.2, 1.6, -0.6], 54, 3.4), cam([1.9, 2.3, 2.2], [0.2, 1.6, -0.6], 54, 3.0), ease(ramp(T, C2, P)));
      else if (T < DOG) c = camLerp(cam([-0.6, 1.0, 1.4], [0.4, 1.15, -0.5], 50, 2.0), cam([-0.4, 1.0, 1.1], [0.4, 1.2, -0.5], 50, 1.7), ease(ramp(T, P, DOG)));
      else c = camLerp(cam([0.2, 0.9, 2.7], [0.95, 0.85, 0.4], 46, 2.4), cam([0.35, 0.85, 2.3], [0.95, 0.87, 0.4], 46, 2.0), ease(ramp(T, DOG, T1)));
      flood.forEach(({ c: cc }) => bb(cc.mesh, c)); bb(bacon.mesh, c);
      return c;
    },
  };
};

// ---------------------------------------------------------------- the school hallway
const hallway = (later = false) => {
  const root = new THREE.Group();
  root.add(backdrop("#6ab8ff", "#e0f4ff"));
  const tiles = new THREE.Group(); root.add(tiles);
  const fl = rbox(4.4, 0.1, 20, toon("#e8e4dc"), 0.01); fl.position.set(0, -0.05, -2); root.add(fl);
  for (let i = 0; i < 20; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { const t = rbox(1.1, 0.004, 1, toon("#d4ccc0"), 0.001); t.position.set(-1.65 + j * 1.1, 0.002, 7.5 - i); tiles.add(t); }
  const stripe = rbox(0.2, 0.006, 20, toon("#3a8aff"), 0.001); stripe.position.set(0, 0.004, -2); root.add(stripe);
  const LC = ["#3a8aff", "#ff6a3a", "#2ec88a", "#ffcf3a", "#7a5aff"];
  for (const sx of [-1, 1]) {
    const wall = rbox(0.15, 3.2, 20, toon(sx < 0 ? "#f4e8d8" : "#e8f0f8"), 0.01); wall.position.set(sx * 2.25, 1.6, -2); root.add(wall);
    const band = rbox(0.16, 0.3, 20, toon(sx < 0 ? "#3a8aff" : "#ff6a3a"), 0.01); band.position.set(sx * 2.24, 2.75, -2); root.add(band);
    for (let i = 0; i < 26; i++) {
      const z = 7 - i * 0.55; if (sx > 0 && i % 9 === 4) continue;
      const lk = rbox(0.4, 1.9, 0.5, toon(LC[(Math.floor(i / 4) + (sx > 0 ? 2 : 0)) % LC.length]), 0.02); lk.position.set(sx * 2.0, 0.95, z); root.add(lk);
      for (let v = 0; v < 3; v++) { const vt = rbox(0.01, 0.02, 0.3, toon("#16121a"), 0.002); vt.position.set(sx * 1.795, 1.55 + v * 0.06, z); root.add(vt); }
      const hd = rbox(0.02, 0.12, 0.03, toon("#c8ccd6"), 0.005); hd.position.set(sx * 1.79, 1.0, z + 0.15); root.add(hd);
    }
    // classroom doors with little windows (right wall), a bulletin board and posters
    if (sx > 0) for (const z of [4.6, -0.4, -5.4]) { const dr = rbox(0.06, 2.1, 0.95, toon("#c8843a"), 0.02); dr.position.set(2.17, 1.05, z); root.add(dr); const w = rbox(0.07, 0.5, 0.35, toon("#bfe4ff"), 0.01); w.position.set(2.15, 1.55, z); root.add(w); }
  }
  ([["GO TEAM!", "#ff3a4a", "star"], ["READ", "#3a8aff", "bolt"], ["BE KIND", "#2ec88a", "heart"], ["ART CLUB", "#ff8ab8", "smile"]] as const).forEach(([t, c, ic], i) => { const p = poster(0.55, t, c, "#ffffff", ic); p.mesh.position.set(i % 2 ? 2.16 : -1.74, 2.3, 5 - i * 3.2); p.mesh.rotation.y = i % 2 ? -Math.PI / 2 : Math.PI / 2; root.add(p.mesh); });
  const banner = new Card(3.6, { dw: 1600, dh: 260, ax: 800, ay: 130, res: 0.6 }); banner.mesh.position.set(0, 2.85, -11.8); root.add(banner.mesh);
  banner.draw("b", (g) => { g.fillStyle = "#2a6ad8"; g.beginPath(); g.roundRect(0, 0, 1600, 260, 40); g.fill(); g.fillStyle = "#ffcf3a"; g.font = `900 150px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(later ? "WELCOME BACK!" : "HAVE A GREAT DAY", 800, 138); });
  const end = rbox(4.4, 3.2, 0.15, toon("#bfe4ff"), 0.01); end.position.set(0, 1.6, -12); root.add(end);
  for (let i = 0; i < 3; i++) { const mul = rbox(0.06, 3.2, 0.16, toon("#ffffff"), 0.01); mul.position.set(-1.1 + i * 1.1, 1.6, -11.95); root.add(mul); }
  const trophy = rbox(0.4, 1.4, 1.2, new THREE.MeshToonMaterial({ color: "#bfe4ff", transparent: true, opacity: 0.55 }), 0.02); trophy.position.set(-1.98, 0.95, -3.4); root.add(trophy);
  for (let i = 0; i < 3; i++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.04, 0.2, 12), glow("#ffcf3a", 1.1)); cup.position.set(-1.98, 0.9 + (i % 2) * 0.4, -3.75 + i * 0.35); root.add(cup); }
  const ceil = rbox(4.7, 0.12, 20, toon("#f6f4ee"), 0.01); ceil.position.set(0, 3.26, -2); root.add(ceil);
  for (let i = 0; i < 7; i++) { const lp = rbox(1.2, 0.03, 0.45, glow("#ffffff", 1.3), 0.01); lp.position.set(0, 3.19, 6 - i * 3); root.add(lp); }
  const fount = rbox(0.35, 0.3, 0.4, toon("#c8ccd6"), 0.03); fount.position.set(2.0, 0.9, -2.9); root.add(fount);
  const pp = pottedPlant(1.3, "#ff6a3a"); pp.position.set(-1.8, 0, -10.8); root.add(pp); const pp2 = pottedPlant(1.3, "#3a8aff"); pp2.position.set(1.8, 0, -10.8); root.add(pp2);
  // background students with their own little thoughts
  const extras = [[-1.3, -5.2, 0.6], [1.2, -6.4, -2.4], [-0.9, -8.6, 2.6], later ? [-1.4, -7.2, 1.4] : [1.4, -3.6, -1.8]].map(([x, z, ry], i) => {
    const p = person(KIDS[(i * 2 + 1) % KIDS.length]); p.root.position.set(x, 0, z); p.root.rotation.y = ry; root.add(p.root);
    const th = thought(0.45); th.draw(`e${i}`, (g) => drawThought(g, ["PIZZA?", "SO TIRED", "TEST??", "LOL"][i])); th.mesh.position.set(x + 0.1, 1.95, z); root.add(th.mesh);
    return { p, th, i };
  });
  const d = new THREE.DirectionalLight("#fff4dc", 2.4); d.position.set(3, 6, 4); root.add(d);
  root.add(new THREE.HemisphereLight("#e8f4ff", "#d8c8b0", 1.2));
  for (const z of [3, -3, -9]) { const pl = new THREE.PointLight("#ffffff", 2.5, 7, 1.2); pl.position.set(0, 3, z); root.add(pl); }
  return { root, extras };
};
type Hall = ReturnType<typeof hallway>;
const extrasPose = (h: Hall, T: number, c: Cam2, show = true) => h.extras.forEach(({ p, th, i }) => { p.pose({ T: T + i, talk: 0.4, face: i % 2 ? "grin" : "smile", look: Math.sin(T + i) * 0.3 }); th.mesh.visible = show; th.mesh.scale.setScalar(0.9 + 0.08 * Math.sin(T * 3 + i)); bb(th.mesh, c); });
const walkTo = (r: Rig, T: number, a: [number, number], b: [number, number], t0: number, t1: number, speed = 1) => {
  const k = ramp(T, t0, t1); r.root.position.set(THREE.MathUtils.lerp(a[0], b[0], k), 0, THREE.MathUtils.lerp(a[1], b[1], k));
  r.root.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);
  return k > 0 && k < 1 ? T * 1.6 * speed : 0;
};

// n03 + n04 + n05: the crush says hi and thinks "HE'S CHOPPED"; the other girl walks by thinking "HE'S ACTUALLY SO CUTE"; you walk off, the word follows you
export const hallDay1Set = (T0: number, HI: number, BUT: number, OTHER_AT: number, N05: number, T1: number): Set2 => {
  const h = hallway(false);
  const you = person(YOU); h.root.add(you.root);
  const crush = person(CRUSH); crush.root.position.set(-1.45, 0, 0); crush.root.rotation.y = Math.PI / 2 - 0.3; h.root.add(crush.root);
  const other = person(OTHER); h.root.add(other.root);
  const books = rbox(0.24, 0.08, 0.3, toon("#ff3a4a"), 0.02); other.hand.add(books); books.position.set(0, -0.05, 0.06);
  const hi = speech(0.6, "HI!"); hi.mesh.position.set(-1.2, 1.75, 0.05); h.root.add(hi.mesh);
  const chop = thought(0.85); chop.draw("c", (g) => drawThought(g, "HE'S\nCHOPPED", { text: RED })); chop.mesh.position.set(-1.5, 1.93, -0.06); h.root.add(chop.mesh);
  const cute = thought(1.05); cute.draw("q", (g) => drawThought(g, "HE'S ACTUALLY\nSO CUTE", { fill: "#ffe0ee", ink: "#c8306a", text: "#c8306a" })); h.root.add(cute.mesh);
  const ghost = thought(0.7); ghost.draw("g", (g) => drawThought(g, "CHOPPED", { fill: "#e8e4f4", text: RED })); h.root.add(ghost.mesh);
  return {
    root: h.root, light: "day", bg: "#6ab8ff",
    update: (t, T) => {
      // you walk up the hall and stop in front of her; at n05 you turn and walk away, head down
      let wph = walkTo(you, T, [0.3, 4.0], [-0.55, 0.45], T0 - 1.2, HI - 0.1, 1.2);
      if (T < N05) { if (T >= HI - 0.1) you.root.rotation.y = -Math.PI / 2 - 0.5; }
      else wph = walkTo(you, T, [-0.55, 0.45], [0.4, -6.0], N05 + 0.2, T1 + 1.5, 0.7);
      const MID = BUT + (OTHER_AT - BUT) * 0.6, hurt = T > MID;
      you.pose({ T, walk: wph, walkAmt: wph ? 1 : 0, face: T < HI ? "smile" : hurt ? "shock" : "grin", nod: T > N05 ? 0.4 : 0, pocket: T > N05 ? 1 : 0 });
      crush.pose({ T, face: "grin", reach: T > HI && T < HI + 1.2 ? 0.6 : 0, point: 0, talk: T > HI && T < HI + 0.6 ? 1 : 0, look: 0.2 });
      crush.root.position.set(-1.45, 0, 0); crush.root.rotation.y = Math.PI / 2 - 0.2;
      hi.mesh.visible = T > HI && T < BUT + 0.3; hi.mesh.scale.setScalar(pop(T, HI, 0.3));
      chop.mesh.visible = T > BUT && T < N05; chop.mesh.scale.setScalar(pop(T, BUT + 0.25, 0.35) * (1 + 0.04 * Math.sin(T * 6)));
      // the other girl walks past behind you, glancing over; her pink thought follows her
      const ow = walkTo(other, T, [1.2, -3.0], [1.1, 4.5], OTHER_AT - 0.8, N05 + 0.6, 0.9);
      other.pose({ T, walk: ow, walkAmt: 1, face: "grin", look: T > OTHER_AT - 0.2 ? -0.8 : 0, nod: 0.05 });
      cute.mesh.visible = T > OTHER_AT && T < N05 + 0.4; cute.mesh.position.set(other.root.position.x - 0.05, 2.0, other.root.position.z); cute.mesh.scale.setScalar(pop(T, OTHER_AT + 0.1, 0.35));
      ghost.mesh.visible = T > N05 + 0.3; ghost.mesh.position.set(you.root.position.x + 0.15, 2.0 + Math.sin(T * 3) * 0.05, you.root.position.z + 0.2); ghost.mesh.scale.setScalar(pop(T, N05 + 0.3, 0.3));
      let c: Cam2;
      if (T < HI) c = camLerp(cam([0.6, 1.5, 6.4], [-0.3, 1.3, 1.0], 46, 5.6), cam([0.5, 1.45, 5.2], [-0.4, 1.35, 0.6], 46, 4.6), ease(ramp(T, T0, HI)));
      else if (T < BUT) c = camLerp(cam([0.4, 1.55, 1.6], [-1.3, 1.5, 0.0], 44, 2.0), cam([0.25, 1.55, 1.35], [-1.3, 1.55, 0.0], 44, 1.8), ease(ramp(T, HI, BUT)));
      else if (T < MID) c = camLerp(cam([0.5, 1.75, -1.45], [-1.55, 1.55, -0.25], 50, 2.3), cam([0.35, 1.75, -1.25], [-1.55, 1.58, -0.25], 50, 2.1), ease(ramp(T, BUT, MID)));
      else if (T < OTHER_AT) c = camLerp(cam([-1.05, 1.55, -1.3], [-0.5, 1.6, 0.6], 50, 2.0), cam([-1.0, 1.6, -1.1], [-0.45, 1.7, 0.6], 50, 1.8), ease(ramp(T, MID, OTHER_AT)));
      else if (T < N05) c = camLerp(cam([-1.2, 1.5, -1.8], [0.6, 1.5, 1.2], 50, 2.6), cam([-1.1, 1.5, -1.5], [0.6, 1.55, 1.5], 50, 2.4), ease(ramp(T, OTHER_AT, N05)));
      else c = camLerp(cam([0.2, 1.7, -8.2], [0.0, 1.3, -1.0], 44, 6.5), cam([0.2, 1.65, -8.0], [0.2, 1.3, -2.6], 44, 5.0), ease(ramp(T, N05, T1)));
      [hi, chop, cute, ghost].forEach((x) => bb(x.mesh, c)); extrasPose(h, T, c);
      return c;
    },
  };
};

// ---------------------------------------------------------------- n06 the year: a home gym, a sunrise run in the park, the calendar flipping
export const workoutSet = (T0: number, B: number, C: number, T1: number): Set2 => {
  const root = new THREE.Group();
  root.add(backdrop("#ffb06a", "#ffe8c8"));
  // A: garage gym
  const A = new THREE.Group(); root.add(A);
  const fA = rbox(7, 0.1, 6, toon("#b8c0d0"), 0.01); fA.position.y = -0.05; A.add(fA);
  const mats = rbox(3, 0.02, 2, toon("#3a8aff"), 0.005); mats.position.set(0, 0.01, 0); A.add(mats);
  const wA = rbox(7, 3.2, 0.15, toon("#ff6a3a"), 0.01); wA.position.set(0, 1.6, -1.8); A.add(wA);
  const mirror = rbox(2.2, 1.6, 0.04, toon("#a8d8ff"), 0.01); mirror.position.set(0.6, 1.5, -1.7); A.add(mirror);
  const mf = rbox(2.3, 1.7, 0.03, toon("#16121a"), 0.01); mf.position.set(0.6, 1.5, -1.72); A.add(mf);
  for (const [dx, w] of [[-0.3, 0.12], [0.0, 0.05], [0.5, 0.09]]) { const sh = rbox(w, 1.9, 0.01, glow("#ffffff", 1.0), 0.002); sh.position.set(0.6 + dx, 1.5, -1.67); sh.rotation.z = 0.6; sh.scale.y = 0.75; A.add(sh); }
  const rack = rbox(1.4, 0.06, 0.4, toon("#16121a"), 0.01); rack.position.set(-1.9, 0.6, -1.4); A.add(rack);
  for (let i = 0; i < 5; i++) { const db = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 12), toon(["#ff3a4a", "#3a8aff", "#ffcf3a", "#2ec88a", "#7a5aff"][i])); db.rotation.z = Math.PI / 2; db.position.set(-2.45 + i * 0.27, 0.7, -1.4); A.add(db); }
  const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.0, 16), toon("#ff3a4a")); bag.position.set(-3.0, 1.3, -0.9); A.add(bag);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.2, 6), toon("#c8ccd6")); chain.position.set(-3.0, 2.4, -0.9); A.add(chain);
  const nd = poster(0.75, "NO DAYS OFF", "#16121a", "#ffcf3a", "bolt"); nd.mesh.position.set(-0.9, 2.1, -1.7); A.add(nd.mesh);
  const cal = new Card(1.0, { dw: 500, dh: 560, ax: 250, ay: 280, res: 0.7 }); cal.mesh.position.set(2.3, 1.9, -1.7); A.add(cal.mesh);
  const you = person(YOU_GYM); you.root.position.set(0.2, 0, 0); A.add(you.root);
  const dumb = new THREE.Group(); const dbar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 8), toon("#c8ccd6")); dbar.rotation.z = Math.PI / 2; dumb.add(dbar); for (const sx of [-1, 1]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 12), toon("#16121a")); pl.rotation.z = Math.PI / 2; pl.position.x = sx * 0.1; dumb.add(pl); } you.hand.add(dumb);
  const sweat = Array.from({ length: 5 }, (_, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), glow("#9ad8ff", 1.2)); s.scale.y = 1.5; A.add(s); return { s, i }; });
  // B: the park at sunrise
  const Bg = new THREE.Group(); Bg.position.x = 60; root.add(Bg);
  const grass = rbox(30, 0.1, 30, toon("#5ac85a"), 0.01); grass.position.set(0, -0.05, -5); Bg.add(grass);
  const path = rbox(2, 0.02, 30, toon("#e8d8b8"), 0.005); path.position.set(0, 0.01, -5); Bg.add(path);
  for (let i = 0; i < 8; i++) for (const sx of [-1, 1]) { const tr = tree(1 + hash(i, sx + 4) * 0.5, i % 2 ? "#2ec85a" : "#4ad86a"); tr.position.set(sx * (2.4 + hash(i, sx) * 1.5), 0, 6 - i * 3.2); Bg.add(tr); }
  for (let i = 0; i < 4; i++) { const lp = streetLamp(2.8); lp.position.set(i % 2 ? 1.3 : -1.3, 0, 4 - i * 4); lp.rotation.y = i % 2 ? Math.PI : 0; Bg.add(lp); }
  const bn = bench(); bn.position.set(-1.6, 0, -1); bn.rotation.y = Math.PI / 2; Bg.add(bn);
  city(Bg, -26, 40, 18, 0); clouds(Bg, -30, 8, 30, 6);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), glow("#ffd08a", 1.4)); sun.position.set(3, 4, -40); Bg.add(sun);
  const runner = person(YOU_GYM); Bg.add(runner.root);
  const dust = motes(Bg, 30, [4, 2, 6], [0, 1, 0], "#fff2c0");
  root.add(new THREE.HemisphereLight("#fff0d8", "#8a6a4a", 1.1));
  const d = new THREE.DirectionalLight("#ffd8a8", 2.6); d.position.set(3, 4, 6); root.add(d);
  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  return {
    root, light: "day", bg: "#ffb06a",
    update: (t, T) => {
      const rep = Math.sin(T * 4.4), sq = 0.4 * (1 - Math.cos(T * 4.4));
      you.pose({ T, sit: sq, seat: 0.45, armsUp: 0.48, lean: 0.12 * sq, face: sq > 0.5 ? "shock" : "flat", nod: -0.05 });
      you.root.scale.setScalar(1 + 0.08 * ramp(T, T0, T1));
      sweat.forEach(({ s, i }) => { const k = ((T * 1.3 + i * 0.2) % 1); s.position.set(0.2 + (i - 2) * 0.06, 1.75 - k * 0.6, 0.12); s.visible = T > C - 0.2; });
      const m = T < C ? 0 : Math.min(11, Math.floor((T - C) / ((T1 - C) / 12)));
      cal.draw(`${m}`, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 500, 560); g.fillStyle = RED; g.fillRect(0, 0, 500, 140); g.fillStyle = "#ffffff"; g.font = `900 100px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(MONTHS[m], 250, 75); g.strokeStyle = "#c8ccd6"; g.lineWidth = 3; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { g.strokeRect(20 + c * 66, 160 + r * 76, 66, 76); g.strokeStyle = RED; g.lineWidth = 8; g.beginPath(); g.moveTo(30 + c * 66, 170 + r * 76); g.lineTo(76 + c * 66, 226 + r * 76); g.stroke(); g.strokeStyle = "#c8ccd6"; g.lineWidth = 3; } });
      const rz = 3 - (T - B) * 3.2; runner.root.position.set(0.2, 0, rz); runner.root.rotation.y = Math.PI;
      runner.pose({ T, walk: T * 2.6, walkAmt: 1, face: "grin", lean: 0.15 });
      dust(T);
      let c: Cam2;
      if (T < B) c = camLerp(cam([2.7, 1.55, 2.0], [0.2, 0.95, -0.1], 50, 3.2), cam([2.4, 1.5, 1.7], [0.2, 0.95, -0.1], 50, 2.8), ease(ramp(T, T0, B)));
      else if (T < C) c = cam([60.9, 1.1, rz - 2.4], [60.2, 1.3, rz + 0.5], 50, 2.4);
      else c = camLerp(cam([1.9, 1.85, 0.6], [2.25, 1.9, -1.7], 42, 2.3), cam([2.05, 1.88, 0.1], [2.3, 1.9, -1.7], 42, 1.8), ease(ramp(T, C, T1)));
      return c;
    },
  };
};

// ---------------------------------------------------------------- n07..n10 a year later: you walk in; she freezes; the other girl, same thought; you choose
export const hallYearSet = (T0: number, FREEZE: number, N08: number, N09: number, N10: number, T1: number): Set2 => {
  const h = hallway(true);
  const you = person(YOU_FIT); h.root.add(you.root);
  const crush = person(CRUSH); crush.root.position.set(-1.45, 0, -1.0); crush.root.rotation.y = Math.PI / 2; h.root.add(crush.root);
  const other = person(OTHER); other.root.position.set(1.45, 0, -2.6); other.root.rotation.y = -Math.PI / 2; h.root.add(other.root);
  const books = rbox(0.24, 0.08, 0.3, toon("#ff3a4a"), 0.02); other.hand.add(books); books.position.set(0, -0.05, 0.06);
  const wait = thought(1.05); wait.draw("w", (g) => drawThought(g, "WAIT...\nWHO IS THAT?", { text: "#2a6ad8" })); wait.mesh.position.set(-1.65, 1.95, -1.15); h.root.add(wait.mesh);
  const cute = thought(0.85); cute.draw("q", (g) => drawThought(g, "HE'S ACTUALLY\nSO CUTE", { fill: "#ffe0ee", ink: "#c8306a", text: "#c8306a" })); cute.mesh.position.set(1.3, 1.92, -2.7); h.root.add(cute.mesh);
  const hearts = Array.from({ length: 8 }, (_, i) => { const hc = new Card(0.13 + 0.04 * (i % 3), { dw: 120, dh: 110, ax: 60, ay: 55, res: 1 }); hc.draw("h", (g) => { g.fillStyle = i % 2 ? "#ff4a8a" : PINK; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(60, 100); g.bezierCurveTo(-10, 50, 15, -5, 60, 30); g.bezierCurveTo(105, -5, 130, 50, 60, 100); g.fill(); g.stroke(); }); h.root.add(hc.mesh); return { m: hc.mesh, i }; });
  const shine = motes(h.root, 30, [1.4, 2.4, 1.4], [0, 1.2, 2.5], "#fff2c0");
  return {
    root: h.root, light: "day", bg: "#6ab8ff",
    update: (t, T) => {
      // slow-motion walk in from the doors, past her, then over to the other girl's locker
      let ph = 0;
      if (T < N09) ph = walkTo(you, T, [0.0, 6.0], [0.0, 0.2], T0, N08 + 0.4, 0.55);
      else ph = walkTo(you, T, [0.0, 0.2], [0.9, -2.5], N09, N09 + 2.0, 1.0);
      if (T > N09 + 2.0) you.root.rotation.y = Math.PI / 2 - 0.45;
      // she turns her head and body to follow you as you pass
      const cx = -1.45, cz = -1.0, faceYou = Math.atan2(you.root.position.x - cx, you.root.position.z - cz);
      crush.root.rotation.y = THREE.MathUtils.lerp(Math.PI / 2, Math.min(1.3, faceYou), ease(ramp(T, FREEZE - 0.3, FREEZE + 0.4)));
      // the other girl turns toward you when you come over
      const ox = 1.45, oz = -2.6, toYou = Math.atan2(you.root.position.x - ox, you.root.position.z - oz);
      other.root.rotation.y = T > N09 + 2.0 ? -Math.PI / 2 + 0.45 : THREE.MathUtils.lerp(-Math.PI / 2, toYou, ease(ramp(T, N08 - 0.4, N08 + 0.3)));
      you.pose({ T, walk: ph, walkAmt: ph ? 1 : 0, face: T > N09 + 1.2 ? "grin" : "smile", look: 0, nod: -0.03 });
      crush.pose({ T, face: T > FREEZE + 0.2 ? "shock" : "smile", look: 0, nod: -0.05, lean: T > FREEZE ? -0.06 : 0 });
      wait.mesh.visible = T > FREEZE && T < N09 + 1.0; wait.mesh.scale.setScalar(pop(T, FREEZE + 0.15, 0.35));
      other.pose({ T, face: T > N09 + 1.2 ? "grin" : "smile", look: 0, reach: 0.2, talk: T > N10 ? 0.3 : 0 });
      cute.mesh.visible = T > N08 + 0.6 && T < N10 + 0.2; cute.mesh.scale.setScalar(pop(T, N08 + 0.6, 0.35));
      hearts.forEach(({ m, i }) => { const k = ((T - N09 - 1.4) * 0.5 + i / 8) % 1; m.visible = T > N09 + 1.4; m.position.set(1.15 + Math.sin(i * 2 + T) * 0.35, 1.5 + k * 1.1, -2.5 + Math.cos(i * 3) * 0.15); m.scale.setScalar(Math.sin(k * Math.PI)); });
      shine(T);
      let c: Cam2;
      if (T < FREEZE) c = camLerp(cam([0.25, 0.9, -1.2], [0.0, 1.45, 3.5], 48, 3.8), cam([0.25, 0.95, -1.0], [0.0, 1.5, 2.6], 48, 3.0), ease(ramp(T, T0, FREEZE)));
      else if (T < N08) c = camLerp(cam([-0.3, 1.7, 1.15], [-1.35, 1.5, -1.05], 46, 2.5), cam([-0.4, 1.7, 0.9], [-1.4, 1.52, -1.05], 46, 2.2), ease(ramp(T, FREEZE, N08)));
      else if (T < N09) c = camLerp(cam([0.0, 1.55, -0.4], [1.4, 1.55, -2.7], 46, 2.6), cam([0.15, 1.55, -0.65], [1.4, 1.58, -2.7], 46, 2.3), ease(ramp(T, N08, N09)));
      else if (T < N10) c = camLerp(cam([-1.3, 1.5, 1.4], [0.6, 1.3, -2.0], 48, 3.8), cam([-1.0, 1.5, 0.9], [0.8, 1.35, -2.3], 48, 3.4), ease(ramp(T, N09, N10)));
      else c = camLerp(cam([1.12, 1.5, 0.1], [1.15, 1.45, -2.55], 40, 2.6), cam([1.14, 1.5, -0.2], [1.15, 1.48, -2.55], 40, 2.3), ease(ramp(T, N10, T1)));
      [wait, cute].forEach((x) => bb(x.mesh, c)); hearts.forEach(({ m }) => bb(m, c)); extrasPose(h, T, c, T < FREEZE || (T > N09 && T < N10));
      return c;
    },
  };
};
void MOM; void pendant; void Card;
