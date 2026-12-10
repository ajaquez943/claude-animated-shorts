import { AuraRig } from "./aurafx";
// Kit for "What If You Became the Reaper in Bleach?" (Crazy Theory #6). Everything here is an original design:
// black robes, a giant cleaver sword, a white walled spirit city. Built on the shared engine (../no-pain).
import * as THREE from "three";
import { Card, box, glowDisc, hash, toon } from "../no-pain/kit";
import { YOU, drawYouAura } from "../no-pain/mascot";
import { FrontOpts, Outfit, Pen, SKINS, bodyFront } from "../no-pain/toon";

export const INK = "#0a0a12";
export const BLUE = "#6ab8ff", RED = "#ff2a44", VIOLET = "#b06aff";
const ROBE = "#2a2a3a", WHITE = "#f4f1ea";
export const REAPER: Outfit = { ...YOU, jacket: ROBE, shirt: "#22222c", pants: ROBE, boots: WHITE, sash: WHITE, hat: "spiky", hair: "#1d1b2b" };
export const FINAL: Outfit = { ...REAPER, jacket: "#08080c", shirt: "#3a0a14", sash: RED };
export const FRIEND: Outfit = { jacket: ROBE, pants: ROBE, boots: WHITE, hat: "hair", hair: "#3a2a4e", skin: SKINS[2], dress: ROBE, sash: WHITE };
export const FOX: Outfit = { jacket: ROBE, vest: "#f6f6f6", pants: ROBE, boots: WHITE, hat: "hair", hair: "#d8dce8", skin: SKINS[2] };
export const BRUTE: Outfit = { jacket: ROBE, vest: "#ececec", pants: ROBE, boots: WHITE, hat: "spiky", hair: "#101018", skin: SKINS[3], build: "stout" };
export const CALM: Outfit = { jacket: ROBE, vest: "#f6f6f6", pants: ROBE, boots: WHITE, hat: "hair", hair: "#6a4428", glasses: "#2a2a30", skin: SKINS[1] };
export const SIS: Outfit = { jacket: "#c0352a", pants: "#2a2030", boots: "#2a1a10", hat: "hair", hair: "#1a1a22", skin: SKINS[1], dress: "#c0352a" };
export const BRO: Outfit = { jacket: "#e0a030", pants: "#2a2c36", boots: "#2a1a10", hat: "hair", hair: "#3a2216", skin: SKINS[3] };
export const GRUNT = (i: number): Outfit => ({ jacket: ROBE, pants: ROBE, boots: WHITE, sash: WHITE, hat: "hair", hair: ["#1a1a22", "#5a3a22", "#3a2a1a", "#8a8a8a"][i % 4], skin: SKINS[i % 4] });

/** the giant cleaver (or the slim black final-form blade) held up in the hand */
export const holdBlade = (final = false) => (p: Pen, hx: number, hy: number, u: number) => {
  p.poly([[hx - 4 * u, hy - 4 * u], [hx + 4 * u, hy - 4 * u], [hx + 4 * u, hy + 20 * u], [hx - 4 * u, hy + 20 * u]], "#f0f0f0", 1.2 * u);
  if (final) {
    p.poly([[hx - 5 * u, hy - 6 * u], [hx + 5 * u, hy - 6 * u], [hx + 4 * u, hy - 150 * u], [hx, hy - 162 * u], [hx - 4 * u, hy - 150 * u]], "#0c0c10", 1.6 * u);
    p.line([[hx + 3 * u, hy - 8 * u], [hx + 2 * u, hy - 150 * u]], RED, 1.6 * u, false);
  } else {
    p.poly([[hx - 12 * u, hy - 6 * u], [hx + 12 * u, hy - 6 * u], [hx + 12 * u, hy - 140 * u], [hx - 2 * u, hy - 158 * u], [hx - 12 * u, hy - 150 * u]], "#3a3a46", 1.6 * u);
    p.poly([[hx + 5 * u, hy - 6 * u], [hx + 12 * u, hy - 6 * u], [hx + 12 * u, hy - 140 * u], [hx + 5 * u, hy - 148 * u]], "#e8eef6", 0);
  }
};

export const charCard = (w = 1.05) => new Card(w, { res: 1.3 });
export const fq = (T: number) => Math.round(T * 30);
/** a character with an aura (k > 0) or plain */
const RIGS = new WeakMap<Card, AuraRig>();
export const drawChar = (c: Card, T: number, o: Outfit, opts: FrontOpts, aura?: { color: string; k: number }, key = "") => {
  const k = aura?.k ?? 0;
  let rig = RIGS.get(c);
  if (!rig && k > 0.02) {
    const w = (c.mesh.geometry as THREE.PlaneGeometry).parameters.width;
    rig = new AuraRig(aura!.color, w * 1.5); RIGS.set(c, rig); c.mesh.add(rig.group);
  }
  rig?.update(T, opts.mode === "sit" ? k * 0.6 : k);
  drawCard(c, T, o, opts, aura, key);
};
const drawCard = (c: Card, T: number, o: Outfit, opts: FrontOpts, aura?: { color: string; k: number }, key = "") =>
  c.draw(`${fq(T)}|${key}|${JSON.stringify(opts)}|${aura?.k.toFixed(2)}`, (g) => {
    if (aura && aura.k > 0.01) drawYouAura(g, { ...o, eyeGlow: aura.color, glow: aura.k }, { seed: 42, ...opts }, { color: aura.color, t: T, k: aura.k });
    else bodyFront(new Pen(g), o, { seed: 42, ...opts });
  });

// ---------------------------------------------------------------- the white walled spirit city
const wallM = toon("#f4efe2"), roofCols = ["#2a3a5a", "#3a2a3a", "#2a4a4a"];
export const roofHouse = (root: THREE.Object3D, x: number, z: number, w: number, d: number, h: number, i: number) => {
  root.add(box(w, h, d, wallM, x, h / 2, z));
  const m = Math.max(w, d), r = new THREE.Mesh(new THREE.ConeGeometry(m * 0.82, 1.3, 4), toon(roofCols[i % 3]));
  r.rotation.y = Math.PI / 4; r.scale.set((w / m) * 1.05, 1, (d / m) * 1.05); r.position.set(x, h + 0.62, z); root.add(r);
};
export const tower = (root: THREE.Object3D, x: number, z: number, s = 1) => {
  for (let k = 0; k < 4; k++) {
    const w = (5 - k) * s, y0 = k * 4.2 * s;
    root.add(box(w, 3.6 * s, w, wallM, x, y0 + 1.8 * s, z));
    const r = new THREE.Mesh(new THREE.ConeGeometry(w * 0.95, 1.4 * s, 4), toon("#2a3a5a")); r.rotation.y = Math.PI / 4; r.position.set(x, y0 + 3.6 * s + 0.6 * s, z); root.add(r);
  }
};
/** a city block grid of white houses, leaving a street along x = 0 */
export const city = (root: THREE.Object3D, z0: number, z1: number, street = 3) => {
  let i = 0;
  for (let z = z0; z > z1; z -= 3.4) for (const s of [-1, 1]) for (let c = 0; c < 4; c++) {
    const w = 2.6 + hash(i, 1) * 0.8, h = 2.0 + hash(i, 2) * 1.6;
    roofHouse(root, s * (street + c * 3.3 + w / 2), z - hash(i, 3) * 0.6, w, 2.6, h, i); i++;
  }
};
export const whiteWall = (root: THREE.Object3D, z: number, h = 7, w = 120) => {
  root.add(box(w, h, 1.6, wallM, 0, h / 2, z));
  root.add(box(w, 0.5, 2.2, toon("#2a3a5a"), 0, h + 0.2, z));
};
export const moon = (root: THREE.Object3D, x: number, y: number, z = -95, r = 6) => {
  const g = glowDisc(r * 5, "#fff2d8"); g.position.set(x, y, z); root.add(g);
  const d = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff6e0").multiplyScalar(1.4), fog: false })); d.position.set(x, y, z + 0.5); root.add(d);
};
export const stars = (root: THREE.Object3D, n = 160) => { for (let i = 0; i < n; i++) { const s = glowDisc(0.4 + hash(i, 3) * 0.5, "#ffffff"); s.position.set((hash(i, 1) - 0.5) * 220, 8 + hash(i, 2) * 70, -100); root.add(s); } };
/** modern town rooftops at night (your home town) */
export const townRoofs = (root: THREE.Object3D, night = true) => {
  for (let i = 0; i < 26; i++) {
    const x = (hash(i, 1) - 0.5) * 60, z = -8 - hash(i, 2) * 50, w = 3 + hash(i, 3) * 4, h = 4 + hash(i, 4) * 14;
    root.add(box(w, h, w, toon(night ? ["#2a3050", "#30284a", "#222a40"][i % 3] : ["#c87a5a", "#b06a6a", "#9a6a8a"][i % 3]), x, h / 2 - 6, z));
    if (night) for (let k = 0; k < 6; k++) { const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd27a").multiplyScalar(1.3) })); win.position.set(x - w / 3 + (k % 3) * (w / 3), h - 7 - Math.floor(k / 3) * 1.6, z + w / 2 + 0.02); if (hash(i * 7 + k, 9) > 0.35) root.add(win); }
  }
};
