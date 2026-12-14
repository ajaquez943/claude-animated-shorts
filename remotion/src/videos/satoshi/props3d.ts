// Polished 3D props for the Satoshi episode (Crazy Theory #11). All designs original; the Bitcoin mark is public domain.
import * as THREE from "three";
import { FontLoader, Font } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import fontJson from "three/examples/fonts/helvetiker_bold.typeface.json";
import { Card, hash, paint, toon } from "../no-pain/kit";
import { rbox } from "./rig";
import { INK, ORANGE, coin } from "./kit";

export const FNT = "'Inter Display', Inter, Arial Black, sans-serif";
let font: Font | null = null;
/** extruded 3D letters, centred on x, sitting on y = 0 */
export const text3d = (txt: string, size: number, mat: THREE.Material, depth = size * 0.25) => {
  font ??= new FontLoader().parse(fontJson as never);
  const g = new TextGeometry(txt, { font, size, depth, curveSegments: 6, bevelEnabled: true, bevelThickness: size * 0.04, bevelSize: size * 0.03, bevelSegments: 2 });
  g.computeBoundingBox(); const bb = g.boundingBox!; g.translate(-(bb.max.x + bb.min.x) / 2, -bb.min.y, -depth / 2);
  return new THREE.Mesh(g, mat);
};
export const glow = (c: string, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });

// ---------------------------------------------------------------- coins
const faceTex = (() => { let t: THREE.Texture | null = null; return () => (t ??= paint(256, 256, (g) => { g.fillStyle = "#e88a12"; g.fillRect(0, 0, 256, 256); coin(g, 128, 128, 112, 0); })); })();
export const coinMats = () => [toon("#b0600a"), toon("#ffffff", faceTex()), toon("#ffffff", faceTex())];
export const coinGeo = (r = 0.05) => new THREE.CylinderGeometry(r, r, r * 0.16, 28);
/** n coins as one instanced mesh; place(i, m) sets each coin's matrix every frame you call set() */
export const coinPile = (n: number, r = 0.05) => {
  const mesh = new THREE.InstancedMesh(coinGeo(r), coinMats(), n);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  return {
    mesh,
    set: (fn: (i: number) => [number, number, number, number, number, number] | null) => {
      let k = 0;
      for (let i = 0; i < n; i++) {
        const v = fn(i); if (!v) continue;
        p.set(v[0], v[1], v[2]); e.set(v[3], v[4], v[5]); q.setFromEuler(e); m.compose(p, q, s); mesh.setMatrixAt(k++, m);
      }
      mesh.count = k; mesh.instanceMatrix.needsUpdate = true;
    },
  };
};
/** a mound of coins: cone-ish heap of radius R and height Hh, filled to `k` (0..1) */
export const heapPos = (i: number, n: number, R: number, Hh: number, k: number): [number, number, number, number, number, number] | null => {
  if (i > n * k) return null;
  // coins sit on the surface of a mound (a layer ~3 coins deep), so it reads as a solid heap, not confetti
  const a = hash(i, 1) * Math.PI * 2, rr = R * Math.sqrt(hash(i, 2));
  const h = Hh * Math.min(1, 0.25 + 0.75 * k) * Math.pow(Math.max(0, 1 - rr / R), 0.8);
  const y = Math.max(0.004, h - hash(i, 3) * 0.06);
  const sl = Math.atan2(Hh, R) * 0.8;
  return [Math.cos(a) * rr, y, Math.sin(a) * rr, Math.sin(a) * sl + (hash(i, 4) - 0.5) * 0.7, hash(i, 5) * 6, -Math.cos(a) * sl + (hash(i, 6) - 0.5) * 0.7];
};
/** one big hero coin, face toward +z */
export const bigCoin = (r: number) => { const m = new THREE.Mesh(coinGeo(r), coinMats()); m.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(m); return g; };

// ---------------------------------------------------------------- the laptop
/** stickers on the back of the lid: the gold key (the episode's callback object) and a small coin */
const lidTex = (() => { let t: THREE.Texture | null = null; return () => (t ??= paint(512, 336, (g) => {
  g.clearRect(0, 0, 512, 336);
  g.save(); g.translate(230, 168); g.rotate(-0.25); g.fillStyle = "#ffcf4d"; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.arc(-60, 0, 46, 0, Math.PI * 2); g.fill(); g.stroke(); g.beginPath(); g.rect(-16, -14, 150, 28); g.fill(); g.stroke(); g.beginPath(); g.rect(100, 12, 18, 30); g.rect(66, 12, 18, 22); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(-60, 0, 16, 0, Math.PI * 2); g.fill(); g.restore();
  coin(g, 410, 90, 40, 0);
})); })();
export type Laptop = { group: THREE.Group; lid: THREE.Group; screen: Card };
export const laptop3 = (s = 1): Laptop => {
  const alu = toon("#7a7e88"), dark = toon("#22242a");
  const g = new THREE.Group();
  const base = rbox(0.34, 0.016, 0.235, alu, 0.008); base.position.y = 0.008; g.add(base);
  const keys = paint(512, 256, (c) => { c.fillStyle = "#2a2c33"; c.fillRect(0, 0, 512, 256); c.fillStyle = "#4a4d57"; for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) c.fillRect(8 + k * 35.8, 10 + r * 48, 31, 42); c.fillRect(140, 10 + 4 * 48, 230, 42); });
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.12), toon("#ffffff", keys)); kb.rotation.x = -Math.PI / 2; kb.position.set(0, 0.0165, -0.035); g.add(kb);
  const pad = rbox(0.11, 0.002, 0.065, toon("#a4a8b2"), 0.001); pad.position.set(0, 0.0165, 0.07); g.add(pad);
  const lid = new THREE.Group(); lid.position.set(0, 0.016, -0.115); lid.rotation.x = -0.28; g.add(lid);
  const back = rbox(0.34, 0.225, 0.01, alu, 0.006); back.position.set(0, 0.1125, -0.004); lid.add(back);
  const bezel = rbox(0.33, 0.215, 0.004, dark, 0.004); bezel.position.set(0, 0.1125, 0.002); lid.add(bezel);
  const scr = new Card(0.31, { dw: 1000, dh: 625, ax: 500, ay: 625, res: 0.9 }); scr.mesh.position.set(0, 0.012, 0.0045); lid.add(scr.mesh);
  scr.tint(1.25, 1.25, 1.25);
  // a little key sticker on the back of the lid (the callback object)
  const stk = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.21), new THREE.MeshToonMaterial({ map: lidTex(), transparent: true, alphaTest: 0.5 })); stk.position.set(0, 0.1125, -0.0095); stk.rotation.y = Math.PI; lid.add(stk);
  g.scale.setScalar(s);
  return { group: g, lid, screen: scr };
};

// ---------------------------------------------------------------- screen UI (1000 x 625), clean flat design
export type UI = "wallet" | "locked" | "paper" | "name" | "mine" | "mail" | "sent" | "off" | "key";
const round = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const ui = (g: CanvasRenderingContext2D, mode: UI, T: number, k = 1, n = 0) => {
  const W = 1000, H = 625;
  g.textBaseline = "middle"; g.textAlign = "left";
  if (mode === "off") { g.fillStyle = "#05060a"; g.fillRect(0, 0, W, H); return; }
  if (mode === "paper") {
    g.fillStyle = "#dfe3ea"; g.fillRect(0, 0, W, H);
    round(g, 170, 30 - k * 40, 660, 900, 6, "#ffffff");
    g.fillStyle = "#111"; g.textAlign = "center"; g.font = `700 40px Georgia, serif`;
    g.fillText("Bitcoin: A Peer-to-Peer", 500, 110 - k * 40); g.fillText("Electronic Cash System", 500, 160 - k * 40);
    g.font = `400 26px Georgia, serif`; g.fillStyle = "#333"; g.fillText("Satoshi Nakamoto", 500, 215 - k * 40);
    g.font = `700 22px Georgia, serif`; g.fillText("Abstract", 500, 275 - k * 40);
    g.fillStyle = "#8a8f99"; for (let i = 0; i < 9; i++) g.fillRect(230, 305 + i * 30 - k * 40, 540 * (i === 8 ? 0.5 : 0.9 + 0.1 * hash(i, 2)), 9);
    return;
  }
  // dark desktop
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#141a2c"); bg.addColorStop(1, "#0a0d18"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (mode === "key") {
    g.save(); g.translate(500, 312); const sc = 1 + 0.04 * Math.sin(T * 3); g.scale(sc, sc);
    g.shadowColor = "#ffcf4d"; g.shadowBlur = 60; g.fillStyle = "#ffcf4d";
    g.beginPath(); g.arc(-110, 0, 80, 0, Math.PI * 2); g.fill(); g.fillRect(-40, -22, 250, 44); g.fillRect(150, 18, 30, 50); g.fillRect(95, 18, 30, 38);
    g.shadowBlur = 0; g.fillStyle = "#141a2c"; g.beginPath(); g.arc(-110, 0, 32, 0, Math.PI * 2); g.fill(); g.restore(); return;
  }
  round(g, 40, 36, 920, 553, 22, "#1b2236");
  round(g, 40, 36, 920, 64, 22, "#252e48"); g.fillStyle = "#252e48"; g.fillRect(40, 70, 920, 30);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(76 + i * 30, 68, 9, 0, Math.PI * 2); g.fill(); });
  g.fillStyle = "#c8d0e4"; g.font = `700 26px ${FNT}`;
  const title: Record<string, string> = { wallet: "Wallet", locked: "Wallet", name: "Sign up", mine: "Bitcoin — Mining", mail: "New Message", sent: "New Message" };
  g.fillText(title[mode] ?? "", 190, 68);
  if (mode === "wallet" || mode === "locked") {
    g.fillStyle = "#8a93ad"; g.font = `700 30px ${FNT}`; g.fillText("BALANCE", 100, 170);
    g.fillStyle = "#ffffff"; g.font = `900 92px ${FNT}`; g.fillText(`${Math.round(n).toLocaleString("en-US")}`, 96, 262);
    g.fillStyle = ORANGE; g.font = `900 60px ${FNT}`; g.fillText("BTC", 100 + g.measureText(`${Math.round(n).toLocaleString("en-US")}`).width * (92 / 60) * 0.98 + 20, 270);
    // a rising chart
    g.strokeStyle = "#3ad86a"; g.lineWidth = 8; g.lineJoin = "round"; g.beginPath();
    for (let i = 0; i <= 40; i++) { const x = 100 + i * 20, y = 520 - Math.pow(i / 40, 2.4) * 170 * k - Math.sin(i * 1.7) * 8; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    if (mode === "locked") {
      g.fillStyle = "rgba(10,12,20,0.72)"; g.fillRect(40, 100, 920, 489);
      g.save(); g.translate(500, 330); const s = 0.6 + 0.4 * Math.min(1, k * 1.6); g.scale(s, s);
      g.strokeStyle = "#ff4a4a"; g.lineWidth = 26; g.beginPath(); g.arc(0, -40, 62, Math.PI, 0); g.stroke();
      round(g, -100, -40, 200, 150, 24, "#ff4a4a"); g.fillStyle = "#1b2236"; g.beginPath(); g.arc(0, 20, 20, 0, Math.PI * 2); g.fill(); g.fillRect(-8, 20, 16, 45);
      g.restore();
    }
  } else if (mode === "name") {
    g.fillStyle = "#c8d0e4"; g.font = `700 34px ${FNT}`; g.fillText("Name", 110, 230);
    round(g, 104, 262, 792, 96, 16, "#ffffff");
    const full = "Satoshi Nakamoto", m = Math.floor(full.length * Math.min(1, k));
    g.fillStyle = "#111"; g.font = `800 50px ${FNT}`; g.fillText(full.slice(0, m) + (Math.sin(T * 9) > 0 ? "|" : ""), 134, 312);
    round(g, 640, 430, 256, 80, 16, "#3a7bff"); g.fillStyle = "#fff"; g.font = `800 34px ${FNT}`; g.textAlign = "center"; g.fillText("Continue", 768, 471);
  } else if (mode === "mine") {
    g.font = `700 30px ui-monospace, Menlo, monospace`;
    for (let i = 0; i < 9; i++) { const b = Math.floor(T * 18) - 8 + i; g.globalAlpha = 0.35 + 0.65 * (i / 8); g.fillStyle = "#8a93ad"; g.fillText(`block ${b.toLocaleString("en-US")}`, 100, 140 + i * 48); g.fillStyle = "#3ad86a"; g.fillText("mined  +50 BTC", 520, 140 + i * 48); }
    g.globalAlpha = 1;
  } else if (mode === "mail" || mode === "sent") {
    g.fillStyle = "#8a93ad"; g.font = `700 28px ${FNT}`; g.fillText("To:", 100, 160); g.fillText("Subject:", 100, 214);
    g.fillStyle = "#3a4560"; g.fillRect(100, 240, 800, 3);
    g.fillStyle = "#ffffff"; g.font = `700 44px ${FNT}`; const full = "I've moved on to other things.";
    g.fillText(full.slice(0, Math.floor(full.length * Math.min(1, k))), 100, 320);
    if (mode === "mail") { round(g, 700, 470, 200, 80, 18, "#3a7bff"); g.fillStyle = "#fff"; g.font = `800 36px ${FNT}`; g.textAlign = "center"; g.fillText("Send", 800, 511); }
    else { g.fillStyle = "#3ad86a"; g.font = `800 40px ${FNT}`; g.textAlign = "center"; g.fillText("✓ Sent", 800, 511); }
  }
};

// ---------------------------------------------------------------- room furniture
export const desk = (w = 1.5, d = 0.75, h = 0.75) => {
  const g = new THREE.Group(), wood = toon("#6a4632"), metal = toon("#2a2c32");
  const top = rbox(w, 0.04, d, wood, 0.012); top.position.y = h - 0.02; g.add(top);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = rbox(0.045, h - 0.04, 0.045, metal, 0.01); l.position.set(x * (w / 2 - 0.06), (h - 0.04) / 2, z * (d / 2 - 0.06)); g.add(l); }
  const dr = rbox(0.4, 0.14, d - 0.1, wood, 0.01); dr.position.set(w / 2 - 0.28, h - 0.11, 0); g.add(dr);
  return g;
};
export const chair = () => {
  const g = new THREE.Group(), fab = toon("#30343e"), metal = toon("#1c1d22");
  const spin = new THREE.Group(); g.add(spin);
  const seat = rbox(0.48, 0.08, 0.46, fab, 0.035); seat.position.y = 0.48; spin.add(seat);
  const back = rbox(0.46, 0.58, 0.07, fab, 0.035); back.position.set(0, 0.86, -0.22); back.rotation.x = -0.1; spin.add(back);
  for (const s of [-1, 1]) { const arm = rbox(0.05, 0.03, 0.3, metal, 0.012); arm.position.set(s * 0.27, 0.66, -0.03); spin.add(arm); const p = rbox(0.03, 0.16, 0.03, metal, 0.01); p.position.set(s * 0.27, 0.57, -0.08); spin.add(p); }
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.36, 12), metal); post.position.y = 0.26; g.add(post);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2, leg = rbox(0.04, 0.03, 0.3, metal, 0.01); leg.position.set(Math.sin(a) * 0.15, 0.07, Math.cos(a) * 0.15); leg.rotation.y = a; g.add(leg);
    const wh = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), metal); wh.position.set(Math.sin(a) * 0.28, 0.03, Math.cos(a) * 0.28); g.add(wh);
  }
  return { group: g, spin };
};
export const lamp = (on = true) => {
  const g = new THREE.Group(), m = toon("#2e3440");
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.02, 24), m); base.position.y = 0.01; g.add(base);
  const a1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 8), m); a1.position.set(0, 0.17, 0); a1.rotation.z = 0.25; g.add(a1);
  const a2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 8), m); a2.position.set(0.12, 0.38, 0); a2.rotation.z = 1.25; g.add(a2);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.12, 24, 1, true), toon("#e8a63a", undefined, { side: THREE.DoubleSide })); shade.position.set(0.24, 0.36, 0); shade.rotation.z = 0.5; g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), glow("#fff0c8", on ? 2.2 : 0.3)); bulb.position.set(0.255, 0.33, 0); g.add(bulb);
  const L = new THREE.PointLight("#ffc87a", on ? 2.2 : 0, 3, 1.6); L.position.set(0.27, 0.3, 0); g.add(L);
  return { group: g, light: L, bulb };
};
export const mug = (c = "#e8e2d4") => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.1, 18), toon(c)); b.position.y = 0.05; g.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 8, 16), toon(c)); h.position.set(0.045, 0.05, 0); g.add(h); const cf = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), toon("#3a2214")); cf.rotation.x = -Math.PI / 2; cf.position.y = 0.09; g.add(cf); return g; };
export const books = (n = 4) => { const g = new THREE.Group(); let y = 0; for (let i = 0; i < n; i++) { const h = 0.03 + hash(i, 1) * 0.025, b = rbox(0.2 + hash(i, 2) * 0.06, h, 0.15, toon(["#3a5a8a", "#8a3a3a", "#3a7a5a", "#c89a3a", "#5a4a7a"][i % 5]), 0.005); b.position.y = y + h / 2; b.rotation.y = (hash(i, 3) - 0.5) * 0.3; g.add(b); y += h; } return g; };
export const papers = () => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.002, 0.29), toon("#f2efe6")); p.position.set((hash(i, 1) - 0.5) * 0.05, 0.001 + i * 0.002, (hash(i, 2) - 0.5) * 0.05); p.rotation.y = (hash(i, 3) - 0.5) * 0.5; g.add(p); } return g; };
export const plant = () => { const g = new THREE.Group(); const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.12, 18), toon("#c8643a")); pot.position.y = 0.06; g.add(pot); for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), toon("#3a9a5a")); const a = (i / 7) * Math.PI * 2; l.scale.set(0.5, 1.6, 0.25); l.position.set(Math.sin(a) * 0.04, 0.2, Math.cos(a) * 0.04); l.rotation.set(Math.cos(a) * 0.5, a, -Math.sin(a) * 0.5); g.add(l); } return g; };

/** a night city seen through a window: real 3D blocks with lit windows */
const winTex = (lit: number, seed: number) => paint(128, 256, (g) => { g.fillStyle = "#1c2240"; g.fillRect(0, 0, 128, 256); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { g.fillStyle = hash(seed * 999 + y * 7 + x, 3) < lit ? (hash(y, x + seed) > 0.3 ? "#ffd88a" : "#9ad0ff") : "#2a3050"; g.fillRect(8 + x * 20, 8 + y * 15.5, 12, 9); } });
export const nightCity = (z0 = -8, n = 18, spread = 14) => {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const w = 1.2 + hash(i, 1) * 1.6, h = 3 + hash(i, 2) * 9, d = 1.5, x = (hash(i, 3) - 0.5) * spread, z = z0 - hash(i, 4) * 10;
    const t = winTex(0.35 + hash(i, 5) * 0.3, i); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(w)), Math.max(1, Math.round(h / 2.5)));
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.25, 1.25, 1.25) })); b.position.set(x, h / 2 - 2, z); g.add(b);
  }
  return g;
};
export const windowFrame = (w = 1.4, h = 1.1) => {
  const g = new THREE.Group(), m = toon("#e8e4dc");
  for (const [x, y, ww, hh] of [[0, h / 2, w + 0.08, 0.06], [0, -h / 2, w + 0.12, 0.08], [-w / 2, 0, 0.06, h], [w / 2, 0, 0.06, h], [0, 0, 0.04, h], [0, 0.05, w, 0.035]] as const) { const b = rbox(ww, hh, 0.08, m, 0.01); b.position.set(x, y, 0); g.add(b); }
  const sill = rbox(w + 0.2, 0.04, 0.2, m, 0.01); sill.position.set(0, -h / 2 - 0.04, 0.08); g.add(sill);
  return g;
};

/** a wall calendar with a big year that flips */
export const calendar = () => {
  const c = new Card(0.34, { dw: 400, dh: 460, ax: 200, ay: 0, res: 1 });
  const g = new THREE.Group(); const hook = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), toon("#888")); g.add(hook, c.mesh);
  return { group: g, card: c, draw: (year: number, flip: number) => c.draw(`${year}-${Math.round(flip * 10)}`, (x) => {
    x.fillStyle = "#ffffff"; x.beginPath(); x.roundRect(10, 20, 380, 430, 16); x.fill(); x.strokeStyle = "#1a1214"; x.lineWidth = 6; x.stroke();
    x.fillStyle = "#e8403a"; x.beginPath(); x.roundRect(10, 20, 380, 100, [16, 16, 0, 0]); x.fill();
    x.fillStyle = "#1a1214"; x.font = `900 140px ${FNT}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(year), 200, 280 - flip * 30);
    for (let i = 0; i < 2; i++) { x.fillStyle = "#888"; x.beginPath(); x.arc(130 + i * 140, 30, 10, 0, Math.PI * 2); x.fill(); }
  }) };
};

/** cobwebs: thin lines in a corner (NOINK cards would be overkill) */
export const web = (s = 0.4) => {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < 6; i++) { const a = (i / 5) * (Math.PI / 2); pts.push(new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * s, -Math.sin(a) * s, 0)); }
  for (let r = 1; r <= 4; r++) for (let i = 0; i < 5; i++) { const a0 = (i / 5) * (Math.PI / 2), a1 = ((i + 1) / 5) * (Math.PI / 2), rr = (r / 4.5) * s; pts.push(new THREE.Vector3(Math.cos(a0) * rr, -Math.sin(a0) * rr, 0), new THREE.Vector3(Math.cos(a1) * rr * 0.96, -Math.sin(a1) * rr * 0.96, 0)); }
  return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#d8d4cc", transparent: true, opacity: 0.6 }));
};
export { INK, ORANGE };
