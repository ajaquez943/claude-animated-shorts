// Original giant monster, built to read as SCARY at a glance (not a copy of any film monster):
// hunched predator stance, craggy charcoal hide, small low head with deep-set glowing eyes under a heavy brow,
// jagged teeth, long hooked claws, and rows of broken-glass spines that glow cold blue when it charges.
// Units: about 1 tall (feet on y = 0), faces +z. Scale it up to ~90 in a city.
import * as THREE from "three";
import { hash, paint, toon } from "../no-pain/kit";
import { skin } from "./skin";

// ---------------------------------------------------------------- noise (position based, so seams match)
const vn = (x: number, y: number, z: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const s = (t: number) => t * t * (3 - 2 * t), h = (a: number, b: number, c: number) => hash(a * 7.13 + b * 157.7, c * 113.3 + a * 0.37);
  const u = s(xf), v = s(yf), w = s(zf), L = (a: number, b: number, t: number) => a + (b - a) * t;
  return L(L(L(h(xi, yi, zi), h(xi + 1, yi, zi), u), L(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v),
    L(L(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), L(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v), w);
};
/** ridged fbm in -0.5..0.5: sharp crests read as rock-like ridges once inked */
const crag = (x: number, y: number, z: number) => {
  let a = 0, f = 1, amp = 0.55;
  for (let o = 0; o < 4; o++) { a += (1 - Math.abs(vn(x * f, y * f, z * f) * 2 - 1)) * amp; f *= 2.1; amp *= 0.5; }
  return a - 0.55;
};
/** push every vertex out along its normal by crag noise; world-ish coords via the given matrix so parts don't repeat */
const roughen = (geo: THREE.BufferGeometry, amp: number, freq: number, seed = 0, m?: THREE.Matrix4) => {
  geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal, v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); w.copy(v); if (m) w.applyMatrix4(m);
    const d = crag(w.x * freq + seed, w.y * freq, w.z * freq) * amp;
    p.setXYZ(i, v.x + n.getX(i) * d, v.y + n.getY(i) * d, v.z + n.getZ(i) * d);
  }
  geo.computeVertexNormals();
  return geo;
};
// merge seam duplicates so normals are smooth across UV seams after the displacement
const welded = (geo: THREE.BufferGeometry) => { geo.deleteAttribute("uv"); geo.deleteAttribute("normal"); const g = (geo as THREE.BufferGeometry); return mergeVerts(g); };
const mergeVerts = (geo: THREE.BufferGeometry) => {
  const p = geo.attributes.position, map = new Map<string, number>(), remap: number[] = [], pts: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
    let j = map.get(k); if (j === undefined) { j = pts.length / 3; map.set(k, j); pts.push(p.getX(i), p.getY(i), p.getZ(i)); } remap.push(j);
  }
  const idx = geo.index ? Array.from(geo.index.array as ArrayLike<number>).map((i) => remap[i]) : remap;
  const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const clean: number[] = []; for (let i = 0; i < idx.length; i += 3) if (idx[i] !== idx[i + 1] && idx[i + 1] !== idx[i + 2] && idx[i] !== idx[i + 2]) clean.push(idx[i], idx[i + 1], idx[i + 2]);
  out.setIndex(clean); out.computeVertexNormals(); return out;
};
/** triplanar-free hide: we give rough shapes a flat toon colour; detail comes from the displaced shape + ink lines */
const lump = (r: number, s: [number, number, number], at: [number, number, number], mat: THREE.Material, amp = 0.012, freq = 34, seg = 40, rot: [number, number, number] = [0, 0, 0]) => {
  // faceted rock: an indexed icosphere pushed in and out radially by ridged noise, drawn flat-shaded
  const g = mergeVerts(new THREE.IcosahedronGeometry(r, seg > 30 ? 10 : 7)), p = g.attributes.position, v = new THREE.Vector3(), d = new THREE.Vector3();
  const seed = at[0] * 3 + at[1] * 5 + at[2] * 7;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); d.copy(v).normalize(); const k = crag(d.x * freq * r * 1.7 + seed, d.y * freq * r * 1.7, d.z * freq * r * 1.7) * amp * 1.5; v.addScaledVector(d, k); p.setXYZ(i, v.x, v.y, v.z); }
  g.applyMatrix4(new THREE.Matrix4().makeScale(...s)); g.computeVertexNormals();
  const o = new THREE.Mesh(g, mat); o.position.set(...at); o.rotation.set(...rot); return o;
};
const tube = (pts: THREE.Vector3[], r0: number, r1: number, mat: THREE.Material, amp = 0.012, freq = 30, seg = 110, rad = 40) => {
  const curve = new THREE.CatmullRomCurve3(pts);
  let geo: THREE.BufferGeometry = new THREE.TubeGeometry(curve, seg, 1, rad, false);
  const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const c = curve.getPointAt(i / seg), r = r0 + (r1 - r0) * Math.pow(i / seg, 0.85);
    for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c); pos.setXYZ(k, v.x, v.y, v.z); }
  }
  geo = welded(geo); roughen(geo, amp * 2.2, freq, pts[0].z * 9);
  // cap the thick end so you can't see inside
  const cap = new THREE.Mesh(new THREE.SphereGeometry(r0 * 0.98, 20, 14), mat); cap.position.copy(pts[0]);
  const g = new THREE.Group(); g.add(new THREE.Mesh(geo, mat), cap); return { mesh: g, curve };
};
const claw = (len: number, r: number, mat: THREE.Material, bend = 0.5) => {
  // curved hooked claw: a cone bent along a quarter arc
  const geo = new THREE.ConeGeometry(r, len, 7, 6), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) + len / 2, t = y / len; p.setZ(i, p.getZ(i) + Math.pow(t, 2) * len * bend); }
  geo.computeVertexNormals(); geo.translate(0, len / 2, 0); return new THREE.Mesh(geo, mat);
};
/** a jagged broken-glass plate: dark stone rim + a glowing core that shows on both sides */
const spineShape = (h: number, seed: number) => {
  // broad leaf-shaped plate with serrated lobes: wide base, pointed tip
  const w = h * 0.8, r = (k: number) => 0.9 + 0.2 * hash(seed, k);
  const half: [number, number][] = [[0.5, 0], [0.47 * r(1), 0.2], [0.28, 0.3], [0.36 * r(2), 0.46], [0.17, 0.55], [0.22 * r(3), 0.7], [0.07, 0.8]];
  const s = new THREE.Shape(); s.moveTo(-w * 0.5, 0);
  half.slice(1).forEach(([x, y]) => s.lineTo(-x * w, y * h));
  s.lineTo(0, h);
  [...half].reverse().forEach(([x, y]) => s.lineTo(x * w, y * h));
  s.lineTo(-w * 0.5, 0);
  return s;
};
/** a body built from cross-sections: [y, half-width, half-depth, z-centre], smoothed with a spline, then roughened */
type Sec = [number, number, number, number];
const loft = (S: Sec[], mat: THREE.Material, amp: number, freq: number, rings = 70, rad = 56) => {
  const A = new THREE.CatmullRomCurve3(S.map(([y, w, d]) => new THREE.Vector3(w, y, d))), B = new THREE.CatmullRomCurve3(S.map(([, , , z]) => new THREE.Vector3(z, 0, 0)));
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= rings; i++) {
    const t = i / rings, a = A.getPoint(t), b = B.getPoint(t);
    for (let j = 0; j < rad; j++) { const th = (j / rad) * Math.PI * 2; pos.push(a.x * Math.cos(th), a.y, b.x + a.z * Math.sin(th)); }
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < rad; j++) { const a = i * rad + j, b = i * rad + ((j + 1) % rad), c = a + rad, d = b + rad; idx.push(a, c, b, b, c, d); }
  const bot = pos.length / 3, a0 = A.getPoint(0), b0 = B.getPoint(0); pos.push(0, a0.y - 0.01, b0.x);
  const top = pos.length / 3, a1 = A.getPoint(1), b1 = B.getPoint(1); pos.push(0, a1.y + 0.01, b1.x);
  for (let j = 0; j < rad; j++) { const n = (j + 1) % rad; idx.push(bot, j, n); idx.push(top, rings * rad + n, rings * rad + j); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  roughen(g, amp, freq, 3.7);
  /** point on the back surface (z min) at spline t */
  const backAt = (t: number) => { const a = A.getPoint(t), b = B.getPoint(t); return new THREE.Vector3(0, a.y, b.x - a.z); };
  return { mesh: new THREE.Mesh(g, mat), backAt };
};

export type MonsterPose = { T: number; walk?: number; roar?: number; charge?: number; look?: number; lookUp?: number; lean?: number; reach?: number; breathe?: number };
export type MonsterRig = { root: THREE.Group; mouth: THREE.Object3D; eyes: THREE.Object3D[]; head: THREE.Object3D; pose: (p: MonsterPose) => void };

export const HIDE = "#55585e", HIDE_DK = "#3a3c41";
export const makeMonster = (): MonsterRig => {
  const hideTex = paint(256, 256, (g, w, h) => {
    g.fillStyle = "#4a4f58"; g.fillRect(0, 0, w, h);
    // cracked hide: dark irregular cells
    g.strokeStyle = "#22252b"; g.lineWidth = 3;
    for (let i = 0; i < 70; i++) { const x = hash(i, 1) * w, y = hash(i, 2) * h, r = 8 + hash(i, 3) * 16; g.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + hash(i, k); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8); } g.closePath(); g.stroke(); }
  }, 3, 3);
  const rock = (c: string, r = 0.8, cell = 42) => skin({ color: c, rough: r, cell, depth: 0.75, crag: 120, groove: 0.35 });
  const hide = rock(HIDE), hideDk = rock(HIDE_DK), chestM = rock("#6a6a68", 0.7);
  void hideTex;
  const bone = new THREE.MeshStandardMaterial({ color: "#f2ecdc", roughness: 0.4, emissive: "#4a4436" }), gum = new THREE.MeshStandardMaterial({ color: "#6a1a22", roughness: 0.3 }), throat = new THREE.MeshBasicMaterial({ color: "#2a0606" });
  const root = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 0.4; root.add(hips);

  // ---------- torso (pivot at the hips, leaned forward like a predator)
  const torso = new THREE.Group(); hips.add(torso);
  // one continuous trunk: hips -> pot belly -> broad chest -> sloped shoulders -> thick neck leaning forward
  const trunk = loft([
    [-0.1, 0.17, 0.15, 0.0], [0.02, 0.2, 0.19, 0.02], [0.14, 0.2, 0.2, 0.035], [0.25, 0.215, 0.18, 0.025],
    [0.33, 0.22, 0.155, 0.0], [0.4, 0.17, 0.13, 0.0], [0.46, 0.12, 0.115, 0.03], [0.52, 0.09, 0.095, 0.08],
  ], hide, 0.014, 34);
  torso.add(trunk.mesh);
  for (const s of [-1, 1]) torso.add(lump(0.1, [1.1, 0.72, 0.45], [s * 0.085, 0.28, 0.13], hide, 0.008, 40, 40, [0.2, s * 0.25, 0]));   // pecs
  // gills: three dark slits on each side of the neck
  const gillM = new THREE.MeshBasicMaterial({ color: "#14090a" });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const g = new THREE.Mesh(new THREE.CapsuleGeometry(0.004, 0.055 - k * 0.008, 4, 8), gillM); g.position.set(s * (0.112 - k * 0.006), 0.465 - k * 0.004, 0.045 - k * 0.02); g.rotation.set(0.35, 0, s * 0.15); torso.add(g); }

  // ---------- neck + head (small and low, so the body feels huge)
  const neck = new THREE.Group(); neck.position.set(0, 0.49, 0.06); torso.add(neck);
  neck.add(lump(0.085, [1.05, 1.0, 1.1], [0, 0.02, 0.03], hide, 0.01, 40));
  const head = new THREE.Group(); head.position.set(0, 0.05, 0.09); head.scale.setScalar(0.95); neck.add(head);
  // long, narrow, wedge-shaped head: skull -> tapering snout; heavy brow shelf overhangs side-set eyes
  head.add(
    lump(0.07, [1.05, 0.8, 1.0], [0, 0.012, 0], hide, 0.009, 50),
    lump(0.056, [0.9, 0.62, 1.2], [0, 0.0, 0.06], hide, 0.007, 60),
    lump(0.042, [0.95, 0.62, 1.1], [0, -0.006, 0.105], hide, 0.006, 70),
    lump(0.03, [2.6, 0.45, 1.5], [0, 0.046, 0.03], hideDk, 0.006, 80, 24, [0.12, 0, 0]),   // brow shelf
  );
  for (const s of [-1, 1]) {
    head.add(lump(0.026, [1.2, 0.7, 2.0], [s * 0.05, 0.045, 0.045], hideDk, 0.005, 90, 24, [0.25, s * 0.3, -s * 0.5]));  // brow horn over each eye
    const cs = claw(0.085, 0.012, bone, 0.3); cs.position.set(s * 0.055, 0.03, -0.03); cs.rotation.set(-2.3, 0, s * 0.6); head.add(cs);
    const cs2 = claw(0.06, 0.009, bone, 0.25); cs2.position.set(s * 0.06, 0.0, -0.01); cs2.rotation.set(-2.0, 0, s * 1.1); head.add(cs2);
  }
  // nostrils on top of the snout tip, heavy jowls behind the mouth
  const nosM = new THREE.MeshBasicMaterial({ color: "#0c0708" });
  for (const s of [-1, 1]) {
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 8), nosM); n.scale.set(0.8, 0.5, 1.4); n.position.set(s * 0.017, 0.022, 0.138); head.add(n);
    head.add(lump(0.034, [0.9, 0.85, 1.4], [s * 0.05, -0.03, 0.035], hide, 0.006, 70));
  }
  const eyes: THREE.Object3D[] = [];
  const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff6a1a").multiplyScalar(2.2) });
  for (const s of [-1, 1]) {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 12), new THREE.MeshBasicMaterial({ color: "#0a0506" })); socket.scale.set(0.6, 0.7, 1.5); socket.position.set(s * 0.058, 0.024, 0.055); head.add(socket);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.013, 16, 12), eyeMat); e.scale.set(0.5, 0.5, 1.5); e.position.set(s * 0.065, 0.024, 0.057); e.rotation.set(0, s * 0.35, s * 0.2); head.add(e); eyes.push(e);
  }
  // teeth along the outer edge of the snout, long and thin, a few big fangs
  const teeth = (parent: THREE.Object3D, y: number, dir: 1 | -1, n: number, z0: number, z1: number, w0: number, w1: number) => {
    for (let k = 0; k < n; k++) for (const s of [-1, 1]) {
      const t = k / (n - 1), fang = k === 1 || k === n - 3, len = (0.018 + hash(k, s + 3) * 0.012) * (fang ? 1.9 : 1) * (1 - t * 0.3);
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.0035 + (fang ? 0.0015 : 0), len, 6), bone);
      c.position.set(s * (w0 + (w1 - w0) * t), y - (dir * len) / 2, z0 + (z1 - z0) * t); c.rotation.set(dir > 0 ? Math.PI : 0, 0, s * (0.08 + 0.1 * hash(k, 7))); parent.add(c);
    }
  };
  teeth(head, -0.03, 1, 10, -0.005, 0.145, 0.042, 0.03);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.03, 0.0); head.add(jaw);
  jaw.add(lump(0.05, [0.95, 0.42, 1.6], [0, -0.012, 0.065], hideDk, 0.006, 70), lump(0.042, [0.85, 0.2, 1.5], [0, 0.002, 0.065], gum, 0, 1, 20));
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 10), throat); tongue.scale.set(0.8, 0.25, 2); tongue.position.set(0, 0.006, 0.06); jaw.add(tongue);
  teeth(jaw, 0.004, -1, 9, 0.0, 0.13, 0.04, 0.028);
  const mouthIn = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), throat); mouthIn.scale.set(0.75, 0.35, 1.7); mouthIn.position.set(0, -0.028, 0.06); head.add(mouthIn);
  const mouth = new THREE.Object3D(); mouth.position.set(0, -0.03, 0.17); head.add(mouth);

  // ---------- arms: long, heavy, ending in hooked claws
  const arms = [-1, 1].map((s) => {
    const sh = new THREE.Group(); sh.position.set(s * 0.215, 0.3, 0.05); sh.scale.setScalar(0.95); torso.add(sh);
    sh.add(lump(0.075, [1, 1.8, 1], [0, -0.08, 0.01], hide, 0.01, 40));
    const el = new THREE.Group(); el.position.set(0, -0.2, 0.02); sh.add(el);
    el.add(lump(0.052, [1, 2.2, 1], [0, -0.1, 0.02], hide, 0.008, 50));
    const hand = new THREE.Group(); hand.position.set(0, -0.21, 0.04); el.add(hand);
    hand.add(lump(0.04, [1.1, 0.8, 1.2], [0, 0, 0.01], hideDk, 0.006, 60));
    for (let k = 0; k < 4; k++) { const c = claw(0.075, 0.008, bone, 0.55); c.position.set((k - 1.5) * 0.017, -0.02, 0.03); c.rotation.set(Math.PI - 0.35, 0, (k - 1.5) * 0.12); hand.add(c); }
    return { sh, el, hand };
  });
  // ---------- legs: thick thighs, column shins, clawed feet
  const legs = [-1, 1].map((s) => {
    const l = new THREE.Group(); l.position.set(s * 0.125, 0, 0); hips.add(l);
    l.add(loft([[0.08, 0.1, 0.11, 0.0], [-0.02, 0.125, 0.135, 0.015], [-0.12, 0.115, 0.125, 0.025], [-0.24, 0.08, 0.09, 0.03]], hide, 0.012, 36, 30, 40).mesh);
    const kn = new THREE.Group(); kn.position.set(0, -0.2, 0.03); l.add(kn);
    kn.add(loft([[0.07, 0.07, 0.08, 0.0], [0.0, 0.095, 0.105, 0.0], [-0.08, 0.092, 0.1, -0.01], [-0.16, 0.088, 0.096, -0.005], [-0.21, 0.098, 0.104, 0.0]], hide, 0.01, 40, 24, 40).mesh);
    kn.add(lump(0.088, [0.98, 1.25, 1.05], [0, 0.0, 0.01], hide, 0.01, 40));   // knee cap hides the joint
    const ft = new THREE.Group(); ft.position.set(0, -0.19, 0); kn.add(ft);
    ft.add(lump(0.1, [1.2, 0.42, 1.4], [0, -0.005, 0.04], hideDk, 0.01, 40));
    for (let k = 0; k < 3; k++) { const c = claw(0.06, 0.016, bone, 0.4); c.position.set((k - 1) * 0.05, 0.0, 0.14); c.rotation.set(Math.PI / 2 + 0.25, 0, 0); ft.add(c); }
    return { l, kn, ft };
  });
  // ---------- tail: long and heavy, dragged low
  const tailG = new THREE.Group(); tailG.position.set(0, 0.0, -0.12); hips.add(tailG);
  const tail = tube([new THREE.Vector3(0, 0.02, 0.02), new THREE.Vector3(0, -0.12, -0.28), new THREE.Vector3(0.05, -0.3, -0.6), new THREE.Vector3(0.16, -0.38, -0.95), new THREE.Vector3(0.36, -0.39, -1.25), new THREE.Vector3(0.58, -0.39, -1.42)], 0.16, 0.01, hide, 0.014, 26, 64);
  tailG.add(tail.mesh);

  // ---------- spines: three rows down the back and along the tail
  const spines: { core: THREE.MeshBasicMaterial; order: number }[] = [];
  const stoneM = skin({ color: "#9a9ca2", rough: 0.5, cell: 60, depth: 0.9, crag: 200, groove: 0.5, stretch: [1.8, 0.45, 1.8] });
  const addSpine = (parent: THREE.Object3D, p: THREE.Vector3, h: number, tilt: number, side: number, order: number) => {
    const sh = spineShape(h, order * 13 + side * 5);
    const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: h * 0.07, bevelEnabled: true, bevelThickness: h * 0.025, bevelSize: h * 0.02, bevelSegments: 1 }), stoneM);
    const coreMat = new THREE.MeshBasicMaterial({ color: "#1e3a52" });
    const core = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: h * 0.13, bevelEnabled: false }), coreMat); core.scale.set(0.62, 0.62, 1.2); core.position.set(0, h * 0.06, -h * 0.03);
    plate.position.z = -h * 0.035; core.position.z = -h * 0.08;
    const inner = new THREE.Group(); inner.add(plate, core); inner.rotation.y = Math.PI / 2;
    const g = new THREE.Group(); g.add(inner); g.position.copy(p); g.rotation.set(-tilt, 0, -side * 0.5);
    parent.add(g); spines.push({ core: coreMat, order });
  };
  for (let i = 0; i < 10; i++) {
    const t = 0.12 + (i / 9) * 0.86, p = trunk.backAt(1 - t).add(new THREE.Vector3(0, 0, 0.02)), h = 0.18 + 0.16 * Math.sin(Math.PI * (0.25 + (i / 9) * 0.55));
    addSpine(torso, p, h, -0.35 + (i / 9) * 0.5, 0, i);
    for (const s of [-1, 1]) addSpine(torso, p.clone().add(new THREE.Vector3(s * 0.045, -0.02, 0.02)), h * 0.8, -0.35 + (i / 9) * 0.5, s, i + 0.3);
  }
  for (let i = 0; i < 11; i++) { const t = 0.06 + i * 0.075, p = tail.curve.getPointAt(t), r = 0.16 + (0.01 - 0.16) * Math.pow(t, 0.85); const tan = tail.curve.getTangentAt(t); addSpine(tailG, p.clone().add(new THREE.Vector3(0, r * 0.85, 0)), 0.15 * (1 - t * 0.85), Math.atan2(-tan.y, -tan.z) * 0 + 0.6, 0, 8 + i); }

  const N = 21, idle = new THREE.Color("#1e3a52"), hot = new THREE.Color("#bff4ff");
  return {
    root, mouth, eyes, head,
    pose: ({ T, walk = 0, roar = 0, charge = 0, look = 0, lookUp = 0, lean = 0, reach = 0, breathe = 1 }) => {
      const ph = walk * Math.PI * 2, br = Math.sin(T * 1.3) * 0.02 * breathe;
      // heavy gait: big hip drop on each footfall
      legs.forEach(({ l, kn, ft }, i) => {
        const s = i ? 1 : -1, sw = Math.sin(ph) * s;
        l.rotation.x = sw * 0.38 - 0.15; kn.rotation.x = Math.max(0, -Math.cos(ph) * s) * 0.5 + 0.25; ft.rotation.x = -(l.rotation.x + kn.rotation.x) * 0.9;
        l.position.y = Math.max(0, sw) * 0.04;
      });
      hips.position.y = 0.4 - Math.abs(Math.cos(ph)) * 0.025; hips.rotation.z = Math.sin(ph) * 0.05; hips.rotation.y = Math.sin(ph) * 0.06;
      torso.rotation.x = 0.12 + lean * 0.2 - roar * 0.2 + br; torso.rotation.z = -Math.sin(ph) * 0.03;
      tailG.rotation.y = Math.sin(ph + 1) * 0.15 + Math.sin(T * 0.6) * 0.06; tailG.rotation.x = -0.05 + roar * 0.1;
      arms.forEach(({ sh, el, hand }, i) => {
        const s = i ? 1 : -1;
        sh.rotation.x = -0.35 + Math.sin(ph + i * Math.PI) * 0.15 - reach * 0.9 - roar * 0.4; sh.rotation.z = s * (0.15 + roar * 0.35);
        el.rotation.x = -0.7 + reach * 0.4 + Math.sin(T * 1.1 + i) * 0.04; hand.rotation.x = -0.2 - roar * 0.3;
      });
      // the head stays level and forward even with the torso leaned: that's what makes it stalk
      neck.rotation.x = 0.12 - roar * 0.45 - lookUp * 0.35 - lean * 0.15; head.rotation.x = -0.02 - roar * 0.3 - lookUp * 0.25;
      neck.rotation.y = look * 0.5; head.rotation.y = look * 0.6; head.rotation.z = -look * 0.08;
      jaw.rotation.x = 0.06 + roar * 0.85 + Math.sin(T * 40) * 0.025 * roar;
      const lit = charge * (N + 3);
      spines.forEach(({ core, order }) => { const k = Math.min(1, Math.max(0, lit - (N - order))); core.color.copy(idle).lerp(hot, k).multiplyScalar(1 + 2.4 * k); });
      eyeMat.color.set("#ff6a1a").multiplyScalar(2.2 + charge * 1.5);
    },
  };
};
