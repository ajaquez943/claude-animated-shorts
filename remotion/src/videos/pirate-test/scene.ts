// "Pirate World" detail test (5 s): a fully modelled ship in a storm, a moving ocean, a sea monster, a lightning strike.
// Everything here is an original design. Shared engine pieces (cards, toon world, mascot, post chain) come from ../no-pain.
import * as THREE from "three";
import { Card, Cam, backdrop, camLerp, ease, glowDisc, hash, lerp, paint, ramp, toon } from "../no-pain/kit";
import { NOINK } from "../no-pain/ink";
import { YOU, drawYouAura } from "../no-pain/mascot";
import { Outfit, Pen, SKINS, bodyFront } from "../no-pain/toon";
import { drawWord } from "../no-pain/props";
import { drawBolt } from "../stop-time/props";

export const STORM = "#7fdcff";
export type Cam2 = Cam & { flash?: number };
const fq = (T: number) => Math.round(T * 30);
const noink = <T extends THREE.Object3D>(o: T) => { o.traverse((c) => c.layers.set(NOINK)); return o; };

// ---------------------------------------------------------------- ocean: summed travelling waves
const WAVES: [number, number, number, number, number][] = [ // dirX, dirZ, amplitude, wavelength, speed
  [1, 0.3, 0.55, 14, 1.0], [0.6, 1, 0.35, 9, 1.3], [-0.4, 1, 0.22, 5.5, 1.7], [1, -0.7, 0.12, 3.2, 2.2], [0.2, 1, 0.07, 1.7, 2.8],
];
export const waveH = (x: number, z: number, t: number, amp = 1) => {
  let h = 0;
  for (const [dx, dz, a, l, s] of WAVES) { const n = Math.hypot(dx, dz), k = (Math.PI * 2) / l; h += a * Math.sin(k * ((dx * x + dz * z) / n) - k * s * t * 1.6 + l); }
  return h * amp;
};
export type SeaPal = { deep: string; mid: string; crest: string; foam: number };
export const STORM_SEA: SeaPal = { deep: "#0f2f4e", mid: "#22608c", crest: "#5fa8cc", foam: 0.72 };
/** look switches set before a video builds its sets */
export const LOOK = { vivid: 0 };
export const DAY_SEA: SeaPal = { deep: "#1a5f9a", mid: "#2f8fc8", crest: "#6cc8e8", foam: 0.62 };
export const ocean = (amp = 1, pal: SeaPal = STORM_SEA) => {
  const geo = new THREE.PlaneGeometry(160, 160, 220, 220); geo.rotateX(-Math.PI / 2);
  const n = geo.attributes.position.count;
  geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const foam = paint(512, 512, (g, w, h) => {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(20,60,90,0.35)"; g.lineWidth = 4; g.lineCap = "round";
    for (let i = 0; i < 120; i++) { const x = hash(i, 1) * w, y = hash(i, 2) * h, l = 10 + hash(i, 3) * 30; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 6, x + l, y); g.stroke(); }
  }, 24, 24);
  const mesh = new THREE.Mesh(geo, toon("#ffffff", foam, { vertexColors: true }));
  const base = (geo.attributes.position.array as Float32Array).slice();
  const deep = new THREE.Color(pal.deep), mid = new THREE.Color(pal.mid), crest = new THREE.Color(pal.crest), white = new THREE.Color("#eaf6ff"), c = new THREE.Color();
  /** cap(x, z, h): optional limit on the water height (local coords), e.g. keep it under a beach or out of a boat */
  const update = (t: number, cap?: (x: number, z: number, h: number) => number) => {
    const p = geo.attributes.position.array as Float32Array, col = geo.attributes.color.array as Float32Array;
    for (let i = 0; i < n; i++) {
      const x = base[i * 3], z = base[i * 3 + 2], w = waveH(x, z, t, amp), h = cap ? cap(x, z, w) : w;
      p[i * 3 + 1] = h;
      const k = (h / Math.max(amp, 0.05) + 1.0) / 2.0;
      if (k < 0.5) c.copy(deep).lerp(mid, k * 2); else c.copy(mid).lerp(crest, (k - 0.5) * 2);
      if (h > pal.foam * amp) c.lerp(white, Math.min(1, (h - pal.foam * amp) / Math.max(amp, 0.05) * 3));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
  };
  return { mesh: noink(mesh), update };
};

// ---------------------------------------------------------------- the ship
export const L = 10, BEAM = 1.7, DECK = 1.5;
const halfW = (z: number) => { const u = (z + L / 2) / L; return BEAM * (u < 0.15 ? 0.82 + u * 1.2 : u > 0.62 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.62) / 0.38, 2))) : 1); };
const sheer = (z: number) => { const u = (z + L / 2) / L; return DECK + 0.35 * Math.pow(Math.abs(u - 0.45) * 2, 2); };
const planks = () => paint(1024, 512, (g, w, h) => {
  g.fillStyle = "#6b4228"; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 16; r++) {
    const y = (r / 16) * h; g.fillStyle = r % 2 ? "#734a2e" : "#5f3a24"; g.fillRect(0, y, w, h / 16);
    g.fillStyle = "rgba(30,15,8,0.55)"; g.fillRect(0, y, w, 3);
    for (let i = 0; i < 6; i++) { const x = ((hash(r, i) + i) / 6) * w; g.fillRect(x, y, 3, h / 16); g.fillStyle = "rgba(20,10,5,0.6)"; g.fillRect(x + 10, y + h / 32 - 3, 5, 5); g.fillStyle = "rgba(30,15,8,0.55)"; }
  }
  g.fillStyle = "#c9a04a"; g.fillRect(0, 0, w, 14); g.fillStyle = "#2a1810"; g.fillRect(0, 14, w, 6);
  g.fillStyle = "#3a2216"; g.fillRect(0, h * 0.86, w, h * 0.14); // tarred bottom
}, 3, 1);
const deckTex = () => paint(512, 512, (g, w, h) => {
  g.fillStyle = "#b08a5a"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? "#a88050" : "#b89262"; g.fillRect((i / 20) * w, 0, w / 20, h); g.fillStyle = "rgba(60,35,15,0.55)"; g.fillRect((i / 20) * w, 0, 2, h);
    for (let j = 0; j < 3; j++) g.fillRect((i / 20) * w, ((hash(i, j) + j) / 3) * h, w / 20, 2); }
}, 2, 4);
const sailTex = (emblem: boolean, cloth = "#efe4c8", mark = "storm") => paint(512, 512, (g, w, h) => {
  g.fillStyle = cloth; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(120,95,60,0.35)"; g.lineWidth = 3;
  for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo((i / 6) * w, 0); g.lineTo((i / 6) * w, h); g.stroke(); }
  g.fillStyle = "#e2d3b0"; g.fillRect(w * 0.12, h * 0.62, w * 0.18, h * 0.14); g.strokeRect(w * 0.12, h * 0.62, w * 0.18, h * 0.14); // patch
  g.fillStyle = "rgba(90,70,40,0.2)"; g.fillRect(0, h - 18, w, 18); g.fillRect(0, 0, w, 10);
  if (emblem && mark === "skull") { // a rival mark: a horned skull
    g.fillStyle = "#e8e0d0"; g.beginPath(); g.ellipse(w / 2, h * 0.45, 90, 100, 0, 0, Math.PI * 2); g.fill(); g.fillRect(w / 2 - 55, h * 0.45 + 60, 110, 60);
    g.fillStyle = "#1a1418"; g.beginPath(); g.ellipse(w / 2 - 38, h * 0.45, 26, 32, 0, 0, Math.PI * 2); g.ellipse(w / 2 + 38, h * 0.45, 26, 32, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#e8e0d0"; g.beginPath(); g.moveTo(w / 2 - 80, h * 0.4); g.lineTo(w / 2 - 150, h * 0.22); g.lineTo(w / 2 - 70, h * 0.32); g.fill(); g.beginPath(); g.moveTo(w / 2 + 80, h * 0.4); g.lineTo(w / 2 + 150, h * 0.22); g.lineTo(w / 2 + 70, h * 0.32); g.fill();
  } else if (emblem) { // our crew mark: a storm cloud with a lightning bolt in a ring
    g.strokeStyle = "#2a2a3a"; g.lineWidth = 16; g.beginPath(); g.arc(w / 2, h * 0.45, 120, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "#2a2a3a"; for (const [x, y, r] of [[-50, -20, 50], [10, -45, 60], [60, -15, 45], [0, 5, 55]]) { g.beginPath(); g.arc(w / 2 + x, h * 0.45 + y, r, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#ffcf4d"; g.beginPath(); g.moveTo(w / 2 + 10, h * 0.45 + 20); g.lineTo(w / 2 - 30, h * 0.45 + 95); g.lineTo(w / 2 + 2, h * 0.45 + 90); g.lineTo(w / 2 - 20, h * 0.45 + 160); g.lineTo(w / 2 + 40, h * 0.45 + 70); g.lineTo(w / 2 + 8, h * 0.45 + 74); g.lineTo(w / 2 + 34, h * 0.45 + 20); g.fill();
  }
});
const hull = () => {
  const NZ = 48, NS = 10, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= NZ; i++) {
    const z = -L / 2 + (i / NZ) * L, w = halfW(z), top = sheer(z);
    for (let s = 0; s <= NS; s++) { // port deck edge -> keel -> starboard deck edge
      const a = (s / NS) * Math.PI, x = -Math.cos(a) * w, y = top - Math.sin(a) * (top + 0.25) * (0.35 + 0.65 * Math.min(1, w / BEAM * 1.5));
      pos.push(x, y, z); uv.push(i / NZ, Math.sin(a) );
    }
  }
  for (let i = 0; i < NZ; i++) for (let s = 0; s < NS; s++) { const a = i * (NS + 1) + s, b = a + NS + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  return new THREE.Mesh(geo, toon("#ffffff", planks(), { side: THREE.DoubleSide }));
};
const cyl = (r0: number, r1: number, h: number, mat: THREE.Material, seg = 10) => new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat);
const sail = (w: number, h: number, emblem: boolean, o: ShipOpts) => {
  const geo = new THREE.PlaneGeometry(w, h, 14, 14);
  const m = new THREE.Mesh(geo, toon("#ffffff", sailTex(emblem, o.cloth, o.mark), { side: THREE.DoubleSide }));
  const base = (geo.attributes.position.array as Float32Array).slice();
  const update = (t: number, wind: number) => {
    const p = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < base.length / 3; i++) {
      const x = base[i * 3], y = base[i * 3 + 1], u = x / w + 0.5, v = y / h + 0.5;
      p[i * 3 + 2] = Math.sin(Math.PI * u) * Math.sin(Math.PI * (0.15 + 0.85 * v)) * w * 0.28 * wind + Math.sin(t * 6 + u * 5 + v * 3) * 0.03 * (1 - v);
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  };
  return { mesh: m, update };
};
const flag = (mark = "storm") => {
  const geo = new THREE.PlaneGeometry(1.4, 0.9, 16, 6); geo.translate(0.7, 0, 0);
  const tex = paint(256, 160, (g, w, h) => { g.fillStyle = "#15151c"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffcf4d";
    if (mark === "skull") { g.fillStyle = "#e8e0d0"; g.beginPath(); g.arc(128, 70, 34, 0, Math.PI * 2); g.fill(); g.fillRect(108, 90, 40, 26); g.fillStyle = "#15151c"; g.beginPath(); g.arc(114, 68, 10, 0, Math.PI * 2); g.arc(142, 68, 10, 0, Math.PI * 2); g.fill(); return; }
    g.beginPath(); g.moveTo(140, 20); g.lineTo(100, 85); g.lineTo(128, 82); g.lineTo(108, 140); g.lineTo(165, 70); g.lineTo(136, 73); g.lineTo(160, 20); g.fill(); });
  const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: tex, side: THREE.DoubleSide }));
  const base = (geo.attributes.position.array as Float32Array).slice();
  const update = (t: number) => { const p = geo.attributes.position.array as Float32Array; for (let i = 0; i < base.length / 3; i++) { const x = base[i * 3]; p[i * 3 + 2] = Math.sin(t * 9 - x * 4) * 0.12 * x; p[i * 3 + 1] = base[i * 3 + 1] - x * 0.05 * Math.sin(t * 7 - x * 3); } geo.attributes.position.needsUpdate = true; };
  return { mesh: m, update };
};
export type ShipOpts = { cloth?: string; mark?: "storm" | "skull" | "none"; hull?: string; lights?: boolean };
export const buildShip = (o: ShipOpts = {}) => {
  const ship = new THREE.Group();
  const wood = toon("#5a3820"), dark = toon("#2a1a10"), brass = toon("#c9a04a"), iron = toon("#2a2c34");
  ship.add(hull());
  // deck
  const shape = new THREE.Shape(); const N = 40;
  for (let i = 0; i <= N; i++) { const z = -L / 2 + (i / N) * L; i ? shape.lineTo(halfW(z) * 0.97, z) : shape.moveTo(halfW(z) * 0.97, z); }
  for (let i = N; i >= 0; i--) { const z = -L / 2 + (i / N) * L; shape.lineTo(-halfW(z) * 0.97, z); }
  const deck = new THREE.Mesh(new THREE.ShapeGeometry(shape), toon("#ffffff", deckTex(), { side: THREE.DoubleSide })); deck.rotation.x = Math.PI / 2; deck.position.y = DECK; ship.add(deck);
  // railing posts + top rail along both sides
  for (const side of [-1, 1]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 1; i < 38; i++) { const z = -L / 2 + (i / 38) * L * 0.98, x = side * halfW(z) * 0.97, y = sheer(z); pts.push(new THREE.Vector3(x, y + 0.5, z));
      if (i % 2 === 0) { const p = cyl(0.03, 0.035, 0.5, wood, 6); p.position.set(x, y + 0.25, z); ship.add(p); } }
    ship.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.045, 6), wood));
    // cannons poking out of gun ports
    for (let i = 0; i < 4; i++) { const z = -2.6 + i * 1.5, x = side * halfW(z);
      const port = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.36), dark); port.position.set(x, DECK - 0.35, z); ship.add(port);
      const c = cyl(0.08, 0.11, 0.7, iron, 10); c.rotation.z = Math.PI / 2; c.position.set(x + side * 0.25, DECK - 0.35, z); ship.add(c); }
  }
  // stern castle with glowing windows and lanterns
  const castle = new THREE.Mesh(new THREE.BoxGeometry(BEAM * 1.6, 1.2, 2.2), toon("#ffffff", planks())); castle.position.set(0, DECK + 0.6, -L / 2 + 1.3); ship.add(castle);
  const cdeck = new THREE.Mesh(new THREE.BoxGeometry(BEAM * 1.7, 0.1, 2.3), toon("#b08a5a")); cdeck.position.set(0, DECK + 1.25, -L / 2 + 1.3); ship.add(cdeck);
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.4), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffc46a").multiplyScalar(1.6) })); w.position.set(-0.9 + i * 0.6, DECK + 0.65, -L / 2 + 0.19); w.rotation.y = Math.PI; ship.add(w); }
  for (const x of [-1.25, 1.25]) { const l = glowDisc(0.9, "#ffb05a"); (l.material as THREE.MeshBasicMaterial).color.set("#ffb05a").multiplyScalar(1.8); l.position.set(x, DECK + 1.7, -L / 2 + 0.3); ship.add(l);
    const lb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.16), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd28a").multiplyScalar(1.4) })); lb.position.copy(l.position); ship.add(lb); }
  // helm wheel
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.035, 6, 20), wood); wheel.position.set(0, DECK + 1.75, -L / 2 + 2.0); ship.add(wheel);
  for (let i = 0; i < 8; i++) { const s = cyl(0.015, 0.015, 0.9, wood, 4); s.rotation.z = (i / 8) * Math.PI; s.position.copy(wheel.position); ship.add(s); }
  // barrels, crates, coiled rope on deck
  for (let i = 0; i < 5; i++) { const b = cyl(0.22, 0.22, 0.5, toon("#7a5030"), 12); b.position.set(-1.1 + (i % 2) * 0.45, DECK + 0.25, -1.2 + i * 0.35); ship.add(b);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.015, 4, 16), iron); hoop.rotation.x = Math.PI / 2; hoop.position.copy(b.position); hoop.position.y += 0.12; ship.add(hoop); }
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, 0.45), toon("#9a7040")); c.position.set(1.0, DECK + 0.2 + (i === 2 ? 0.4 : 0), 0.4 + (i % 2) * 0.5); c.rotation.y = i * 0.3; ship.add(c); }
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 18), toon("#c8a870")); rope.rotation.x = Math.PI / 2; rope.position.set(0.9, DECK + 0.05, 2.4); ship.add(rope);
  // masts, yards, sails, crow's nest, flag
  const sails: ReturnType<typeof sail>[] = [];
  const rig: number[] = [];
  const mast = (z: number, h: number, sw: number) => {
    const m = cyl(0.11, 0.16, h, wood, 12); m.position.set(0, DECK + h / 2, z); ship.add(m);
    for (const [y, w, sh] of [[0.42, sw, 0.36], [0.75, sw * 0.75, 0.26]] as [number, number, number][]) {
      const yard = cyl(0.06, 0.06, w + 0.4, wood, 8); yard.rotation.z = Math.PI / 2; yard.position.set(0, DECK + h * (y + sh), z + 0.12); ship.add(yard);
      const s = sail(w, h * sh * 0.95, y < 0.5 && z > 0 && o.mark !== "none", o); s.mesh.position.set(0, DECK + h * (y + sh / 2), z + 0.16); ship.add(s.mesh); sails.push(s);
      for (const side of [-1, 1]) rig.push(side * w / 2, DECK + h * (y + sh), z + 0.12, side * halfW(z - 1.2), sheer(z - 1.2) + 0.5, z - 1.2);
    }
    const nest = cyl(0.42, 0.32, 0.4, wood, 14); nest.position.set(0, DECK + h * 0.72, z); ship.add(nest);
    for (const side of [-1, 1]) for (let k = 0; k < 4; k++) rig.push(0, DECK + h * 0.98, z, side * halfW(z) * 0.97, sheer(z) + 0.5, z - 0.6 + k * 0.4);
    return DECK + h;
  };
  const top1 = mast(1.0, 8.5, 3.6); mast(-2.2, 7.2, 3.0);
  const fl = flag(o.mark); fl.mesh.position.set(0, top1 + 0.35, 1.0); ship.add(fl.mesh);
  // bowsprit + jib
  const bs = cyl(0.06, 0.1, 3.4, wood, 8); bs.rotation.x = Math.PI / 2 - 0.35; bs.position.set(0, DECK + 0.9, L / 2 + 0.9); ship.add(bs);
  const jibG = new THREE.BufferGeometry(); jibG.setAttribute("position", new THREE.Float32BufferAttribute([0, DECK + 1.5, L / 2 + 2.4, 0, DECK + 7.0, 1.2, 0, DECK + 1.2, L / 2 - 0.6], 3)); jibG.setAttribute("uv", new THREE.Float32BufferAttribute([1, 0, 0, 1, 0, 0], 2)); jibG.computeVertexNormals();
  rig.push(0, DECK + 1.5, L / 2 + 2.4, 0, top1, 1.0);
  // figurehead: a carved gold storm bird at the bow
  const fh = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.7, 8), brass); fh.rotation.x = Math.PI / 2 + 0.4; fh.position.set(0, DECK + 0.25, L / 2 + 0.15); ship.add(fh);
  const lines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(rig, 3)), new THREE.LineBasicMaterial({ color: "#1e140e" }));
  ship.add(noink(lines));
  if (o.hull) ship.children[0].traverse((m) => { const mm = (m as THREE.Mesh).material as THREE.MeshToonMaterial; if (mm && mm.color) mm.color.set(o.hull!); });
  const setFlag = (mark: string) => { const nf = flag(mark); (fl.mesh.material as THREE.MeshToonMaterial).map = (nf.mesh.material as THREE.MeshToonMaterial).map; (fl.mesh.material as THREE.MeshToonMaterial).needsUpdate = true; };
  return { ship, setFlag, sails, update: (t: number) => { sails.forEach((s, i) => s.update(t + i, 0.9 + 0.1 * Math.sin(t * 2 + i))); fl.update(t); } };
};

// ---------------------------------------------------------------- the sea monster: tapered animated tentacles + a head
export const tube = (seg: number, rad: number, r0: number, r1: number, mat: THREE.Material) => {
  const geo = new THREE.BufferGeometry(), n = (seg + 1) * (rad + 1);
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) for (let j = 0; j <= rad; j++) uv.push(i / seg, j / rad);
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false;
  const set = (pts: THREE.Vector3[]) => {
    const curve = new THREE.CatmullRomCurve3(pts), fr = curve.computeFrenetFrames(seg, false), p = geo.attributes.position.array as Float32Array;
    for (let i = 0; i <= seg; i++) {
      const c = curve.getPointAt(i / seg), r = lerp(r0, r1, Math.pow(i / seg, 0.8));
      for (let j = 0; j <= rad; j++) { const a = (j / rad) * Math.PI * 2, N = fr.normals[i], B = fr.binormals[i], k = (i * (rad + 1) + j) * 3;
        p[k] = c.x + r * (Math.cos(a) * N.x + Math.sin(a) * B.x); p[k + 1] = c.y + r * (Math.cos(a) * N.y + Math.sin(a) * B.y); p[k + 2] = c.z + r * (Math.cos(a) * N.z + Math.sin(a) * B.z); }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  };
  return { mesh, set };
};
const skinTex = () => paint(512, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#5a2e7a"); gr.addColorStop(0.5, "#7a3e9a"); gr.addColorStop(1, "#5a2e7a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(40,15,60,0.5)"; g.beginPath(); g.ellipse(hash(i, 1) * w, hash(i, 2) * h * 0.45, 6 + hash(i, 3) * 10, 4 + hash(i, 4) * 6, 0, 0, Math.PI * 2); g.fill(); }
  for (let i = 0; i < 22; i++) { const x = (i / 22) * w + 10; g.fillStyle = "#e8b8d8"; g.beginPath(); g.arc(x, h * 0.75, 9 - i * 0.25, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#8a4a7a"; g.lineWidth = 3; g.stroke(); }
});
export const buildMonster = () => {
  const g = new THREE.Group();
  const mat = toon("#ffffff", skinTex());
  const ts = [0, 1, 2, 3, 4].map(() => tube(40, 12, 0.55, 0.06, mat));
  ts.forEach((t) => g.add(t.mesh));
  const head = new THREE.Mesh(new THREE.SphereGeometry(2.6, 32, 20), toon("#ffffff", skinTex())); head.scale.set(1.2, 0.9, 1); g.add(head);
  const eyes = [-1, 1].map((s) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe14a").multiplyScalar(1.8) })); e.position.set(s * 1.0, 0.8, 2.15); head.add(e);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: "#100a00" })); pu.scale.set(0.5, 1.2, 0.5); pu.position.set(s * 1.0, 0.8, 2.52); head.add(pu);
    const gl = glowDisc(2.0, "#ffd84a"); (gl.material as THREE.MeshBasicMaterial).color.set("#ffd84a").multiplyScalar(0.9); gl.position.set(s * 1.0, 0.8, 2.7); head.add(gl); return e; });
  const roots: [number, number][] = [[-3.2, 1.2], [-1.4, 2.4], [1.6, 2.2], [3.4, 1.0], [0.2, 2.9]];
  const update = (t: number, rise: number, hit: number) => {
    head.position.set(0, -2.8 + rise * 3.6 + Math.sin(t * 1.3) * 0.15, 0);
    ts.forEach((tb, i) => {
      const [rx, rz] = roots[i], pts: THREE.Vector3[] = [], len = (5 + hash(i, 1) * 3) * (0.25 + 0.75 * rise);
      for (let k = 0; k <= 7; k++) { const u = k / 7;
        const sway = Math.sin(t * (1.6 + i * 0.3) + u * 3 + i) * u * 1.6 + hit * u * u * (rx > 0 ? 1.5 : -1.5);
        pts.push(new THREE.Vector3(rx + sway + rx * u * 0.4, -1.5 + u * len, rz + Math.cos(t * 1.2 + u * 2 + i) * u * 1.0 + u * 0.8)); }
      tb.set(pts);
    });
    eyes.forEach((e) => (e.scale.y = hit > 0.3 ? 0.35 : 1));
  };
  return { group: g, update };
};

// ---------------------------------------------------------------- the whole shot
export const PIRATE: Outfit[] = [
  { jacket: "#7a2a2a", shirt: "#e8e0d0", pants: "#3a3046", boots: "#2a1a10", hat: "hair", hair: "#3a2a22", skin: SKINS[1] },
  { jacket: "#2f5a7a", pants: "#4a3a2a", boots: "#2a1a10", hat: "cap", cap: "#c0353a", skin: SKINS[3] },
];
export const drawBandana = (g: CanvasRenderingContext2D, cx: number, y: number, w: number, col: string) => {
  const p = new Pen(g); p.ol = 5;
  p.poly([[cx - w / 2, y + 6], [cx - w / 2 + 20, y - 40], [cx + w / 2 - 20, y - 40], [cx + w / 2, y + 6]], col, 5);
  p.poly([[cx + w / 2 - 10, y - 4], [cx + w / 2 + 40, y + 30], [cx + w / 2 + 14, y + 40]], col, 4);
  for (let i = 0; i < 5; i++) p.ell(cx - w / 3 + i * (w / 6), y - 16, 6, 6, "#ffffff", 0);
};
export const pirateScene = () => {
  const root = new THREE.Group();
  root.add(backdrop("#0a0f1e", "#3a4a66"));
  const fog = new THREE.Fog("#2a3550", 30, 120);
  const sea = ocean(); root.add(sea.mesh);
  const { ship, update: shipUpd } = buildShip(); root.add(ship);
  // a second ship far off, for scale
  const far = buildShip(); far.ship.scale.setScalar(0.8); far.ship.position.set(-26, 0, -40); far.ship.rotation.y = 0.9; root.add(far.ship);
  const mon = buildMonster(); mon.group.position.set(4.5, 0, 15); mon.group.rotation.y = Math.atan2(-4.5, -15); root.add(mon.group);
  // storm clouds: soft painted layers
  const clouds = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const c = new Card(30 + hash(i, 1) * 20, { dw: 600, dh: 300, ax: 300, ay: 150, soft: true, res: 0.5 });
    c.draw("c", (g) => { for (let k = 0; k < 12; k++) { const x = 80 + hash(i * 9 + k, 2) * 440, y = 110 + hash(i * 9 + k, 3) * 90, r = 50 + hash(i * 9 + k, 4) * 70;
      const gr = g.createRadialGradient(x, y - r * 0.3, 0, x, y, r); gr.addColorStop(0, "rgba(90,105,135,0.95)"); gr.addColorStop(0.7, "rgba(45,55,80,0.85)"); gr.addColorStop(1, "rgba(30,38,60,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } });
    c.mesh.position.set(-60 + i * 9 + hash(i, 5) * 6, 18 + hash(i, 6) * 10, -55 - hash(i, 7) * 20); clouds.add(c.mesh);
  }
  root.add(clouds);
  const farBolts = [0, 1].map((i) => { const b = new Card(5, { dw: 400, dh: 1600, ax: 200, ay: 1590, res: 0.4, soft: true }); b.draw("b", (g) => drawBolt(g, 5 + i * 4)); b.mesh.position.set(i ? 30 : -18, -1, -70); b.tint(2.2, 2.2, 2.6); root.add(b.mesh); return b; });
  // rain
  const NR = 3000, rainPos = new Float32Array(NR * 6), rain0: number[] = [];
  for (let i = 0; i < NR; i++) rain0.push((hash(i, 1) - 0.5) * 40, hash(i, 2) * 22, (hash(i, 3) - 0.5) * 40);
  const rain = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(rainPos, 3)), new THREE.LineBasicMaterial({ color: "#9ab8d8", transparent: true, opacity: 0.55 }));
  rain.frustumCulled = false; root.add(noink(rain));
  // spray off the bow
  const spray = new THREE.Group(); for (let i = 0; i < 40; i++) { const d = glowDisc(0.35 + hash(i, 1) * 0.4, "#dff2ff"); (d.material as THREE.MeshBasicMaterial).color.set("#dff2ff").multiplyScalar(0.6); spray.add(d); } root.add(spray);
  // you (bow), two crew
  const you_ = new Card(1.05, { res: 2.0 }); you_.mesh.position.set(0, DECK + 0.05, 3.3); ship.add(you_.mesh);
  const crew = PIRATE.map(() => new Card(1.0, { res: 1.6 })); crew[0].mesh.position.set(-0.8, DECK, 1.8); crew[1].mesh.position.set(0.9, DECK, 2.0); crew.forEach((c) => ship.add(c.mesh));
  // the strike: a jagged bolt rebuilt every 2 frames from your fist to the monster
  const boltMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#e8f8ff").multiplyScalar(4) });
  const bolt = tube(60, 6, 0.09, 0.05, boltMat); const bolt2 = tube(30, 5, 0.05, 0.02, boltMat); const bolt3 = tube(30, 5, 0.05, 0.02, boltMat);
  root.add(noink(bolt.mesh), noink(bolt2.mesh), noink(bolt3.mesh));
  const boltGlow = new THREE.Group(); for (let i = 0; i < 14; i++) { const d = glowDisc(2.2, STORM); boltGlow.add(d); } root.add(boltGlow);
  const impact = glowDisc(9, "#ffffff"); root.add(impact);
  const fistGlow = glowDisc(1.8, STORM); root.add(fistGlow);
  const sparks = new Card(1.6, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true, res: 1 }); root.add(sparks.mesh);
  const boom = new Card(4, { dw: 600, dh: 600, ax: 300, ay: 300, soft: true, res: 1 }); root.add(boom.mesh);
  const key = new THREE.DirectionalLight("#9ab0e0", 1.4); key.position.set(-6, 10, 8);
  const hemi = new THREE.HemisphereLight("#6a7aa8", "#0a1424", 1.0);
  const flashL = new THREE.PointLight("#cfeeff", 0, 60, 1.2);
  root.add(key, hemi, flashL);
  const RAISE = 2.3, STRIKE = 3.55;
  const fist = new THREE.Vector3(), tmp = new THREE.Vector3();
  return {
    root, fog, light: "golden" as const, bg: "#0a0f1e",
    update: (_t: number, T: number): Cam2 => {
      sea.update(T);
      // ship rides the swell
      const h0 = waveH(0, 0, T), hb = waveH(0, 4, T), hs = waveH(-4, -4, T), hp = waveH(1.5, 0, T), hq = waveH(-1.5, 0, T);
      ship.position.set(0, h0 * 0.8 - 0.45, 0); ship.rotation.set(-(hb - hs) * 0.07, 0, (hp - hq) * 0.18);
      shipUpd(T); far.ship.position.y = waveH(-26, -40, T) * 0.8 - 0.4; far.update(T);
      clouds.children.forEach((c, i) => { c.position.x += 0; c.rotation.z = 0; (c as THREE.Mesh).position.x = -60 + i * 9 + hash(i, 5) * 6 + T * 0.6; });
      // distant lightning flickers
      const fl1 = (T > 0.55 && T < 0.65) || (T > 0.72 && T < 0.78) ? 1 : 0, fl2 = T > 1.55 && T < 1.68 ? 1 : 0;
      farBolts[0].mesh.visible = fl1 > 0; farBolts[1].mesh.visible = fl2 > 0;
      // rain falls and slants with the wind
      for (let i = 0; i < NR; i++) { const x0 = rain0[i * 3], y0 = rain0[i * 3 + 1], z0 = rain0[i * 3 + 2], y = ((y0 - T * 16) % 22 + 22) % 22 - 2, x = x0 + (22 - y) * 0.25;
        rainPos.set([x, y, z0, x + 0.12, y + 0.5, z0], i * 6); }
      rain.geometry.attributes.position.needsUpdate = true;
      spray.children.forEach((d, i) => { const k = ((T * 1.5 + hash(i, 1)) % 1); d.position.set((hash(i, 2) - 0.5) * 3, 0.6 + k * 2.5 - k * k * 2, 5.4 + k * 1.5); (d as THREE.Mesh).scale.setScalar(1 - k); });
      // monster rises from 0.4 s, hit at the strike
      const rise = ease(ramp(T, 0.3, 1.8)), hit = ease(ramp(T, STRIKE, STRIKE + 0.25)) * (1 - ease(ramp(T, STRIKE + 0.9, STRIKE + 1.4)) * 0.5);
      mon.update(T, rise, hit);
      // you: power charges up, fist raised, aura crackling
      const raise = ease(ramp(T, RAISE - 0.3, RAISE + 0.1)), k = 0.35 + 0.65 * ramp(T, RAISE, RAISE + 0.4);
      you_.draw(`${fq(T)}`, (g) => {
        drawYouAura(g, { ...YOU, jacket: "#6a2230", shirt: "#e8e0d0", eyeGlow: STORM, glow: k }, { mode: "stand", expr: T > STRIKE ? "grin" : T > RAISE ? "stern" : "neutral", headTilt: T > RAISE ? -10 : -3, look: T < RAISE ? 0.7 : 0.3, prop: ["hold", () => undefined, 0.4 + 0.6 * raise], seed: 42 }, { color: STORM, t: T, k });
      });
      crew.forEach((c, i) => c.draw(`${T > STRIKE ? 2 : rise > 0.5 ? 1 : 0}|${fq(T) % 3}`, (g) => { bodyFront(new Pen(g), PIRATE[i], { mode: "stand", expr: T > STRIKE ? "laugh" : rise > 0.5 ? "shock" : "neutral", look: 0.8, wave: T > STRIKE ? 0.9 : rise > 0.5 ? 0.5 : undefined, seed: 90 + i }); drawBandana(g, 300, 268, 230, i ? "#c0353a" : "#2f5a7a"); }));
      // fist position in the world (the raised hand of the card, up and to the right)
      you_.mesh.updateWorldMatrix(true, false); fist.set(0.33, 1.55, 0.05).applyMatrix4(you_.mesh.matrixWorld);
      (fistGlow.material as THREE.MeshBasicMaterial).color.set(STORM).multiplyScalar(raise * (1.2 + 0.6 * Math.sin(T * 40)));
      fistGlow.position.copy(fist);
      sparks.mesh.position.copy(fist); sparks.mesh.lookAt(tmp.set(0, fist.y, 30));
      sparks.draw(`${fq(T)}`, (g) => { if (raise < 0.1) return; g.strokeStyle = "#e8faff"; g.lineWidth = 6; g.lineCap = "round"; g.shadowColor = STORM; g.shadowBlur = 18;
        for (let i = 0; i < 7; i++) { const a = hash(fq(T), i) * Math.PI * 2; let x = 300, y = 300; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 4; s++) { x += Math.cos(a + (hash(i, s + fq(T)) - 0.5)) * 50; y += Math.sin(a + (hash(i, s + fq(T)) - 0.5)) * 50; g.lineTo(x, y); } g.stroke(); } });
      sparks.tint(1.4, 1.8, 2.0);
      // the bolt
      const target = mon.group.children[5].getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(-0.8, 1.2, -1.2));
      const on = T > STRIKE - 0.05 && T < STRIKE + 0.9;
      [bolt, bolt2, bolt3].forEach((b) => (b.mesh.visible = on));
      boltGlow.visible = on;
      if (on) {
        const seed = Math.floor(T * 15), main: THREE.Vector3[] = [];
        for (let i = 0; i <= 12; i++) { const u = i / 12; tmp.lerpVectors(fist, target, u); const j = u > 0 && u < 1 ? 0.5 : 0;
          main.push(tmp.clone().add(new THREE.Vector3((hash(seed, i) - 0.5) * j, (hash(seed, i + 20) - 0.5) * j + Math.sin(u * Math.PI) * 0.7, (hash(seed, i + 40) - 0.5) * j))); }
        bolt.set(main);
        for (const [b, s] of [[bolt2, 4], [bolt3, 8]] as [ReturnType<typeof tube>, number][]) { const p0 = main[s], br: THREE.Vector3[] = [p0];
          for (let i = 1; i <= 5; i++) br.push(p0.clone().add(new THREE.Vector3((hash(seed, s + i) - 0.3) * i * 0.6, -i * 0.5 + hash(seed, s + i + 9) * 0.4, (hash(seed, s + i + 3) - 0.5) * i * 0.5))); b.set(br); }
        boltGlow.children.forEach((d, i) => { const p = main[Math.min(12, i)]; d.position.copy(p); (d as THREE.Mesh).material = (d as THREE.Mesh).material; ((d as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(STORM).multiplyScalar(0.9); });
      }
      const flash = T > STRIKE && T < STRIKE + 0.5 ? Math.pow(1 - (T - STRIKE) / 0.5, 2) : 0;
      impact.position.copy(target); (impact.material as THREE.MeshBasicMaterial).color.set("#e8f8ff").multiplyScalar(2.5 * flash);
      boom.mesh.position.copy(target).add(new THREE.Vector3(-2.2, 2.6, -2.5)); boom.mesh.lookAt(tmp.set(0, 3, 12));
      boom.draw(`${fq(T)}`, (g) => drawWord(g, "KRA-KOOM!", 300, 300, (T - STRIKE - 0.05) / 1.1, 100, STORM, 0.1));
      flashL.position.copy(target); flashL.intensity = 120 * flash + 40 * (fl1 + fl2) * 0;
      key.intensity = 1.4 + 2.5 * flash + 1.5 * (fl1 + fl2); hemi.intensity = 1.0 + 1.2 * (fl1 + fl2) + 1.5 * flash;
      // cameras
      let c: Cam2;
      if (T < 1.75) c = camLerp({ pos: [7.5, 10.5, -13], look: [1.5, 2.5, 6], fov: 55, focus: 21, cInf: 3 }, { pos: [6.5, 8.5, -10.5], look: [1.6, 2.8, 6.5], fov: 55, focus: 18, cInf: 3 }, ease(T / 1.75));
      else if (T < STRIKE - 0.15) c = camLerp({ pos: [1.2, DECK + 0.9, 7.6], look: [0.1, DECK + 1.5, 3.3], focus: 4.4, cInf: 8 }, { pos: [1.0, DECK + 0.7, 6.6], look: [0.1, DECK + 1.6, 3.3], focus: 3.4, cInf: 9 }, ease((T - 1.75) / 1.65));
      else c = camLerp({ pos: [-0.9, DECK + 2.3, 1.3], look: [2.2, 1.7, 9.5], fov: 54, focus: 6, cInf: 3 }, { pos: [-1.0, DECK + 2.4, 1.1], look: [2.2, 1.9, 9.5], fov: 56, focus: 6.5, cInf: 3 }, ease((T - STRIKE) / 1.4));
      // follow the ship's bob a little, shake on the strike
      c.pos[1] += ship.position.y * 0.6; c.look[1] += ship.position.y * 0.6;
      const sh = T > STRIKE && T < STRIKE + 0.5 ? (1 - (T - STRIKE) / 0.5) * 0.18 : 0;
      c.pos[0] += Math.sin(T * 95) * sh; c.pos[1] += Math.cos(T * 83) * sh;
      c.flash = flash * 0.55 + 0.25 * (fl1 + fl2);
      return c;
    },
  };
};
