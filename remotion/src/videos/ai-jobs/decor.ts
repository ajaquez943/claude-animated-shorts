// Set dressing for the AI jobs episode: buildings with lit windows, trees, lamps, clouds, posters and room props.
// Everything is simple geometry plus small canvas textures, so it stays cheap to render.
import * as THREE from "three";
import { paint, Card } from "../no-pain/kit";
import { hash, toon } from "../satoshi/kit";
import { rbox } from "../satoshi/rig";
import { glow, FNT } from "../satoshi/props3d";

const INK = "#16121a";
type V3 = [number, number, number];

/** a building facade texture: wall colour with a grid of windows (some lit) */
const facadeCache = new Map<string, THREE.Texture>();
export const facade = (wall: string, win = "#bfe4ff", lit = "#ffe9a8", seed = 0) => {
  const key = `${wall}${win}${seed}`; const hit = facadeCache.get(key); if (hit) return hit;
  const t = paint(128, 256, (g) => {
    g.fillStyle = wall; g.fillRect(0, 0, 128, 256);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {
      g.fillStyle = hash(r * 4 + c, seed + 3) > 0.78 ? lit : win; g.fillRect(10 + c * 29, 10 + r * 31, 20, 22);
      g.fillStyle = "rgba(255,255,255,0.55)"; g.fillRect(10 + c * 29, 10 + r * 31, 6, 22);
    }
  });
  facadeCache.set(key, t); return t;
};
/** a building with a windowed facade on all sides and a roof cap */
export const building = (w: number, h: number, d: number, wall: string, seed = 0) => {
  const g = new THREE.Group();
  const t = facade(wall, "#bfe4ff", "#ffe9a8", seed % 5).clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w / 1.2)), Math.max(1, Math.round(h / 2.4)));
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon("#ffffff", t)); b.position.y = h / 2; g.add(b);
  const cap = rbox(w + 0.15, 0.2, d + 0.15, toon(new THREE.Color(wall).multiplyScalar(0.8)), 0.03); cap.position.y = h + 0.1; g.add(cap);
  if (hash(seed, 9) > 0.5) { const ac = rbox(w * 0.3, 0.35, d * 0.3, toon("#d8dce4"), 0.03); ac.position.set(w * 0.2, h + 0.35, 0); g.add(ac); }
  if (hash(seed, 8) > 0.6) { const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6), toon("#4a4e58")); ant.position.set(-w * 0.25, h + 0.8, 0); g.add(ant); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), glow("#ff3a4a", 2)); tip.position.set(-w * 0.25, h + 1.5, 0); g.add(tip); }
  return g;
};
const CITY = ["#7ab8ff", "#a8c8f0", "#8aa8e8", "#c8d8f8", "#6a98e8", "#ffb08a", "#9ad8c8", "#d8b8f0"];
/** a skyline of windowed buildings along x, centred at z */
export const city = (root: THREE.Object3D, z: number, spread = 16, n = 16, y0 = 0, depth = 4) => {
  for (let i = 0; i < n; i++) {
    const h = 3 + hash(i, 1) * 9, w = 1.2 + hash(i, 2) * 1.6;
    const b = building(w, h, w, CITY[i % CITY.length], i); b.position.set(-spread / 2 + (i / (n - 1)) * spread + (hash(i, 3) - 0.5), y0, z - hash(i, 4) * depth); root.add(b);
  }
};
/** a puffy cartoon cloud */
export const cloud = (s = 1) => {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  for (const [x, y, r] of [[-0.6, 0, 0.45], [0, 0.18, 0.6], [0.6, 0, 0.45], [0.25, -0.1, 0.4], [-0.25, -0.1, 0.4]] as V3[]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); b.position.set(x, y, 0); b.scale.z = 0.6; g.add(b); }
  g.scale.setScalar(s); return g;
};
export const clouds = (root: THREE.Object3D, z: number, y: number, spread = 20, n = 6) => {
  const list: THREE.Group[] = [];
  for (let i = 0; i < n; i++) { const c = cloud(1 + hash(i, 5) * 1.2); c.position.set(-spread / 2 + (i / Math.max(1, n - 1)) * spread, y + hash(i, 6) * 3, z - hash(i, 7) * 6); root.add(c); list.push(c); }
  return list;
};
/** a round cartoon tree */
export const tree = (s = 1, leaf = "#2ec85a") => {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.2, 10), toon("#8a5a3a")); trunk.position.y = 0.6; g.add(trunk);
  for (const [x, y, r] of [[0, 1.6, 0.6], [-0.35, 1.3, 0.42], [0.38, 1.35, 0.45], [0.05, 2.0, 0.4]] as V3[]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), toon(hash(x * 10, y) > 0.5 ? leaf : "#5ae07a")); b.position.set(x, y, 0); g.add(b); }
  g.scale.setScalar(s); return g;
};
/** a street lamp with a glowing head */
export const streetLamp = (h = 3) => {
  const g = new THREE.Group(), m = toon("#2a3a5a");
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, h, 10), m); p.position.y = h / 2; g.add(p);
  const arm = rbox(0.5, 0.05, 0.05, m, 0.01); arm.position.set(0.22, h, 0); g.add(arm);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), glow("#fff2c0", 1.6)); head.position.set(0.45, h - 0.08, 0); g.add(head);
  return g;
};
export const bench = () => {
  const g = new THREE.Group(), wood = toon("#c8843a"), metal = toon("#2a3a5a");
  for (let i = 0; i < 3; i++) { const s = rbox(1.2, 0.04, 0.1, wood, 0.01); s.position.set(0, 0.45, -0.12 + i * 0.12); g.add(s); }
  for (let i = 0; i < 2; i++) { const b = rbox(1.2, 0.08, 0.04, wood, 0.01); b.position.set(0, 0.65 + i * 0.12, -0.2); g.add(b); }
  for (const sx of [-1, 1]) { const l = rbox(0.05, 0.45, 0.35, metal, 0.01); l.position.set(sx * 0.5, 0.225, -0.05); g.add(l); }
  return g;
};
/** a striped shop awning */
export const awning = (w: number, a: string, b = "#ffffff") => {
  const t = paint(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 32, 0, 32, 64); } });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.8), toon("#ffffff", t)); m.rotation.x = 0.35; return m;
};
/** a potted plant (floor size) */
export const pottedPlant = (s = 1, pot = "#ff7a3a") => {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 16), toon(pot)); p.position.y = 0.2; g.add(p);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), toon(i % 2 ? "#2ec85a" : "#5ae07a")); l.scale.set(0.6, 2.2, 0.35); l.position.set(Math.sin(a) * 0.12, 0.65 + (i % 3) * 0.08, Math.cos(a) * 0.12); l.rotation.set(Math.cos(a) * 0.5, a, -Math.sin(a) * 0.5); g.add(l); }
  g.scale.setScalar(s); return g;
};
/** a small desk plant */
export const deskPlant = () => pottedPlant(0.35, "#ffffff");
/** a framed poster with a simple drawing and a word */
export const poster = (w: number, word: string, bg: string, fg = "#ffffff", icon: "chart" | "star" | "heart" | "bolt" | "smile" = "star") => {
  const c = new Card(w, { dw: 400, dh: 520, ax: 200, ay: 260, res: 0.6 });
  c.draw("p", (g) => {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 400, 520); g.fillStyle = bg; g.fillRect(18, 18, 364, 484);
    g.fillStyle = fg; g.strokeStyle = fg; g.lineWidth = 18; g.lineCap = "round"; g.lineJoin = "round";
    if (icon === "chart") { g.beginPath(); g.moveTo(80, 330); g.lineTo(160, 250); g.lineTo(230, 290); g.lineTo(320, 150); g.stroke(); }
    else if (icon === "heart") { g.beginPath(); g.moveTo(200, 330); g.bezierCurveTo(40, 230, 110, 110, 200, 190); g.bezierCurveTo(290, 110, 360, 230, 200, 330); g.fill(); }
    else if (icon === "bolt") { g.beginPath(); g.moveTo(220, 100); g.lineTo(140, 250); g.lineTo(200, 250); g.lineTo(170, 360); g.lineTo(270, 200); g.lineTo(210, 200); g.closePath(); g.fill(); }
    else if (icon === "smile") { g.beginPath(); g.arc(200, 230, 110, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(200, 240, 60, 0.2, Math.PI - 0.2); g.stroke(); g.beginPath(); g.arc(160, 200, 12, 0, 7); g.arc(240, 200, 12, 0, 7); g.fill(); }
    else { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, r = i % 2 ? 50 : 120; g.lineTo(200 + Math.cos(a) * r, 240 + Math.sin(a) * r); } g.closePath(); g.fill(); }
    g.font = `900 64px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 200, 440);
  });
  return c;
};
/** a wall shelf with books and a little plant */
export const shelf = (w = 1.2) => {
  const g = new THREE.Group();
  const b = rbox(w, 0.04, 0.25, toon("#c8843a"), 0.01); g.add(b);
  let x = -w / 2 + 0.06;
  for (let i = 0; x < w / 2 - 0.3; i++) { const bw = 0.05 + hash(i, 1) * 0.04, bh = 0.2 + hash(i, 2) * 0.1; const bk = rbox(bw, bh, 0.18, toon(["#ff3a4a", "#3a8aff", "#ffcf3a", "#2ec88a", "#7a5aff"][i % 5]), 0.008); bk.position.set(x + bw / 2, 0.02 + bh / 2, 0); g.add(bk); x += bw + 0.01; }
  const pl = pottedPlant(0.3, "#ffffff"); pl.position.set(w / 2 - 0.15, 0.02, 0); g.add(pl);
  return g;
};
/** a round wall clock (static) */
export const wallClock = (r = 0.3) => {
  const g = new THREE.Group();
  const f = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.04, 32), toon("#ffffff")); f.rotation.x = Math.PI / 2; g.add(f);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.1, 8, 32), toon(INK)); g.add(rim);
  const h1 = rbox(0.03, r * 0.55, 0.01, toon(INK), 0.005); h1.geometry.translate(0, r * 0.27, 0); h1.position.z = 0.03; h1.rotation.z = -0.8; g.add(h1);
  const h2 = rbox(0.02, r * 0.8, 0.01, toon(INK), 0.005); h2.geometry.translate(0, r * 0.4, 0); h2.position.z = 0.035; h2.rotation.z = 2.2; g.add(h2);
  return g;
};
/** a hanging pendant lamp (glowing) */
export const pendant = (len = 0.8, col = "#ffcf3a") => {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 6), toon(INK)); cord.position.y = -len / 2; g.add(cord);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 20, 1, true), toon(col, undefined, { side: THREE.DoubleSide })); shade.position.y = -len - 0.05; g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), glow("#fff2c0", 2)); bulb.position.y = -len - 0.12; g.add(bulb);
  return g;
};
/** a water cooler */
export const cooler = () => {
  const g = new THREE.Group();
  const b = rbox(0.35, 1.0, 0.35, toon("#f4f4f0"), 0.04); b.position.y = 0.5; g.add(b);
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.4, 16), new THREE.MeshToonMaterial({ color: "#7ac8ff", transparent: true, opacity: 0.8 })); jug.position.y = 1.2; g.add(jug);
  return g;
};
/** a floor rug */
export const rug = (w: number, d: number, a: string, b: string) => {
  const t = paint(256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.strokeStyle = b; g.lineWidth = 16; g.strokeRect(20, 20, 216, 216); g.strokeRect(50, 50, 156, 156); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon("#ffffff", t)); m.rotation.x = -Math.PI / 2; m.position.y = 0.004; return m;
};
/** floating dust / sparkle motes; call update(T) */
export const motes = (root: THREE.Object3D, n: number, box: [number, number, number], centre: V3, col = "#fff2c0") => {
  const m: THREE.Mesh[] = []; const mat = glow(col, 1.6);
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.012 + hash(i, 2) * 0.012, 6, 4), mat); root.add(s); m.push(s); }
  return (T: number) => m.forEach((s, i) => s.position.set(centre[0] + (hash(i, 3) - 0.5) * box[0] + Math.sin(T * 0.6 + i) * 0.1, centre[1] + ((hash(i, 4) * box[1] + T * 0.12 * (0.5 + hash(i, 5))) % box[1]) - box[1] / 2, centre[2] + (hash(i, 6) - 0.5) * box[2]));
};
/** a coffee mug for desks */
export const deskMug = (c: string) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.1, 14), toon(c)); b.position.y = 0.05; g.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.008, 6, 12), toon(c)); h.position.set(0.045, 0.05, 0); g.add(h); return g; };
