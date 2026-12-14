// Night city sets for the monster episode. Rain, haze, searchlights, fire glow: the monster is mostly silhouette + rim light.
import * as THREE from "three";
import { backdrop, camLerp, ease, hash, lerp, paint, ramp, toon } from "../no-pain/kit";
import { Cam2, Set2 } from "../pirate/sets";
import { NOINK } from "../no-pain/ink";
import { makeMonster } from "./rig";

const fq = (T: number) => Math.round(T * 30);
const noink = <T extends THREE.Object3D>(o: T) => { o.traverse((c) => c.layers.set(NOINK)); return o; };
const shake = (c: Cam2, T: number, at: number, amp = 0.06, dur = 0.4) => { const k = T > at && T < at + dur ? 1 - (T - at) / dur : 0; c.pos[0] += Math.sin(T * 90) * amp * k; c.pos[1] += Math.cos(T * 77) * amp * k; return c; };
void fq;

// ---------------------------------------------------------------- city pieces
const winTex = (i: number) => paint(128, 256, (g, w, h) => {
  g.fillStyle = ["#1a1f2c", "#20222a", "#161b26", "#232030"][i % 4]; g.fillRect(0, 0, w, h);
  for (let y = 10; y < h; y += 22) for (let x = 8; x < w; x += 20) {
    const r = hash(x + i * 31, y); g.fillStyle = r > 0.78 ? "#ffd27a" : r > 0.7 ? "#9ad0ff" : "#0e121a"; g.fillRect(x, y, 11, 13);
  }
}, 1, 1);
export const tower = (root: THREE.Object3D, x: number, z: number, w: number, d: number, h: number, i: number) => {
  const t = winTex(i); t.repeat.set(Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 11)));
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon("#ffffff", t, { emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.55 }));
  m.position.set(x, h / 2, z); root.add(m);
  if (hash(i, 9) > 0.5) { const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, h * 0.15, 6), toon("#2a2a30")); ant.position.set(x, h + h * 0.075, z); root.add(ant);
    const red = noink(new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshBasicMaterial({ color: "#ff2a2a" }))); red.position.set(x, h * 1.15, z); root.add(red); }
  return m;
};
const city = (root: THREE.Object3D, z0: number, z1: number, street: number, minH = 16, maxH = 60) => {
  let i = 0;
  for (let z = z0; z > z1; z -= 13) for (const side of [-1, 1]) {
    const w = 9 + hash(i, 1) * 6, h = minH + hash(i, 2) * (maxH - minH);
    tower(root, side * (street + w / 2 + hash(i, 3) * 2), z, w, 11, h, i++);
  }
};
const ground = (root: THREE.Object3D, w = 800) => {
  // wet asphalt: dark, slightly shiny so street lights streak in it
  const g = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshLambertMaterial({ color: "#15171e" }));
  g.rotation.x = -Math.PI / 2; g.position.z = -w / 3; root.add(g);
};
/** falling rain streaks that live around the camera */
const rain = (root: THREE.Object3D, n = 900, box = 40) => {
  const mat = new THREE.MeshBasicMaterial({ color: "#a8c4e8", transparent: true, opacity: 0.35, depthWrite: false });
  const m = noink(new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.9, 0.02), mat, n)); root.add(m);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.12)), s = new THREE.Vector3(1, 1, 1);
  return (T: number, at: THREE.Vector3, size = box) => {
    for (let i = 0; i < n; i++) {
      const y = ((hash(i, 2) * size - T * 26) % size + size) % size;
      M.compose(new THREE.Vector3(at.x + (hash(i, 1) - 0.5) * size + y * 0.12, at.y - size / 2 + y, at.z + (hash(i, 3) - 0.5) * size), q, s); m.setMatrixAt(i, M);
    }
    m.instanceMatrix.needsUpdate = true;
  };
};
/** a swinging searchlight beam (additive cone) */
const searchlight = (root: THREE.Object3D, x: number, z: number, len = 260) => {
  const geo = new THREE.ConeGeometry(6, len, 24, 1, true); geo.translate(0, -len / 2, 0); geo.rotateX(Math.PI);
  const m = noink(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#cfe0ff", transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
  m.position.set(x, 0, z); root.add(m); return m;
};
const glow = (root: THREE.Object3D, color: string, size: number, at: [number, number, number], op = 0.5) => {
  const t = paint(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const m = noink(new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
  m.scale.set(size, size, 1); m.position.set(...at); root.add(m); return m;
};
const nightLights = (root: THREE.Object3D, rimFrom: [number, number, number], fire = true) => {
  root.add(new THREE.HemisphereLight("#56607a", "#1a1414", 0.7));
  const key = new THREE.DirectionalLight("#d0dcf0", 2.2); key.position.set(-40, 120, 90); root.add(key);   // cold moonlight from the front-top (shadow key)
  const rim = new THREE.DirectionalLight("#c4dcf4", 3.0); rim.position.set(...rimFrom); root.add(rim);
  const fireL = new THREE.DirectionalLight("#ff7a3a", fire ? 0.35 : 0.15); fireL.position.set(20, -10, 60); root.add(fireL);     // city fires from below
  return { rim, key };
};

// ---------------------------------------------------------------- 1. street: looking up the avenue, rain, it's stalking toward you
export const streetSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#05070e", "#2a2240", 400));
  ground(root); city(root, -4, -300, 14, 18, 70);
  for (let z = -10; z > -260; z -= 9) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 3.5), toon("#c8c0a0")); l.position.set(0, 0.02, z); root.add(l); }
  // abandoned cars with hazard lights
  for (let i = 0; i < 5; i++) {
    const c = new THREE.Group(), col = ["#7a1a1a", "#1e2a44", "#555a60"][i % 3];
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.75, 4.2), toon(col)); b.position.y = 0.55; const t = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 2.1), toon("#0e1218")); t.position.set(0, 1.18, -0.2); c.add(b, t);
    c.position.set((i % 2 ? 1 : -1) * (3 + hash(i, 4) * 3), 0, -14 - i * 12); c.rotation.y = hash(i, 5) * 0.9 - 0.45; root.add(c);
    for (const s of [-1, 1]) glow(c, "#ff8a1a", 1.6, [s * 0.8, 0.7, -2.15], 0.9);
  }
  const K = makeMonster(), mon = K.root; mon.scale.setScalar(110); mon.position.set(0, 0, -150); root.add(mon);
  const sl = [searchlight(root, -60, -200), searchlight(root, 50, -230), searchlight(root, 10, -320)];
  glow(root, "#ff4a1a", 260, [0, 70, -300], 0.55); glow(root, "#ff7a2a", 90, [40, 6, -220], 0.3);
  nightLights(root, [10, 60, -400]);
  const rn = rain(root, 1200, 36);
  return {
    root, light: "day", bg: "#05070e", fog: new THREE.Fog("#1a1a2e", 60, 480),
    update: (t, T) => {
      const STEP = 1.25, w = (T - T0) / (STEP * 2);
      mon.position.z = lerp(-160, -120, ease(ramp(T, T0, T1)));
      K.pose({ T, walk: w, lean: 0.4, look: Math.sin(T * 0.6) * 0.12 - 0.05, charge: 0 });
      sl.forEach((m, i) => { m.rotation.z = Math.sin(T * 0.35 + i * 2) * 0.35 + (i - 1) * 0.15; m.rotation.x = 0.15 + Math.sin(T * 0.25 + i) * 0.12; });
      let c: Cam2 = camLerp({ pos: [1.5, 1.2, 10], look: [0, 46, -140], fov: 58, focus: 40, cInf: 0.5 }, { pos: [0.8, 0.9, 6], look: [0, 54, -120], fov: 62, focus: 40, cInf: 0.5 }, ease(ramp(T, T0, T1)));
      for (let k = 0; k < 4; k++) c = shake(c, T, T0 + 0.4 + k * STEP, 0.12, 0.5);
      rn(T, new THREE.Vector3(c.pos[0], c.pos[1] + 6, c.pos[2] - 10));
      return c;
    },
  };
};

// ---------------------------------------------------------------- 2. window: its eye, right outside your 40th-floor window
export const windowSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#05070e", "#1c1a30", 400));
  ground(root); city(root, 60, -260, 18, 30, 110);
  // the room: dark wall with a big window hole, camera inside
  const wallM = toon("#2a2630"), WZ = 0;
  const wall = (w: number, h: number, x: number, y: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.4), wallM); m.position.set(x, y, WZ); root.add(m); };
  const FY = 160; // floor height: 40th floor
  wall(30, 10, 0, FY + 11.6); wall(30, 2, 0, FY + 0.2); wall(8, 8, -7, FY + 4); wall(8, 8, 7, FY + 4);
  const frame = toon("#c8c4bc");
  for (const [w, h, x, y] of [[6.2, 0.2, 0, FY + 6.6], [6.2, 0.25, 0, FY + 1.3], [0.2, 5.3, -3.0, FY + 3.95], [0.2, 5.3, 3.0, FY + 3.95], [0.12, 5.3, 0, FY + 3.95]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.3), frame); b.position.set(x, y, WZ + 0.1); root.add(b); }
  const floor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.3, 12), toon("#3a3038")); floor.position.set(0, FY, 6); root.add(floor);
  // the monster: standing in the street, head level with your floor, peering in
  const K = makeMonster(), mon = K.root; mon.rotation.y = 0.55; root.add(mon);
  const P0 = { T: T0, walk: 0.1, lean: 0.2, lookUp: 0.25, look: -0.12, breathe: 2 };
  K.pose(P0); mon.scale.setScalar(1); mon.position.set(0, 0, 0); root.updateMatrixWorld(true);
  const H1 = K.head.getWorldPosition(new THREE.Vector3()), SC = (FY + 2.5) / H1.y;
  mon.scale.setScalar(SC); mon.position.set(-4 - H1.x * SC, 0, -120 - H1.z * SC);
  glow(root, "#ff6a1a", 40, [0, 40, -150], 0.25);
  nightLights(root, [-40, 200, -300]);
  const lamp = new THREE.PointLight("#ffb070", 3, 14, 1.5); lamp.position.set(2.5, FY + 4, 4); root.add(lamp);
  const rn = rain(root, 250, 20);
  return {
    root, light: "day", bg: "#05070e", fog: new THREE.Fog("#141428", 40, 420),
    update: (t, T) => {
      const k = ease(ramp(T, T0, T1));
      K.pose({ T, walk: 0.1, lean: 0.2, lookUp: 0.25, look: -0.12 + 0.18 * ramp(T, T0 + 0.6, T0 + 1.6), roar: 0.08 * ramp(T, T1 - 0.8, T1), breathe: 2 });
      root.updateMatrixWorld(true); const H = K.head.getWorldPosition(new THREE.Vector3());
      const c: Cam2 = camLerp({ pos: [1.4, FY + 3.6, 7], look: [H.x - 3, H.y - 1, H.z], fov: 50, focus: 40, cInf: 0.35 }, { pos: [0.7, FY + 3.7, 4.5], look: [H.x - 4, H.y - 1, H.z], fov: 46, focus: 38, cInf: 0.35 }, k);
      rn(T, new THREE.Vector3(0, FY + 4, -8), 18);
      return c;
    },
  };
};

// ---------------------------------------------------------------- 3. charge: side-on, the spines light up one by one, it rears up and roars
export const chargeSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#05070e", "#30203a", 400));
  ground(root); city(root, 40, -300, 30, 14, 55);
  const K = makeMonster(), mon = K.root; mon.scale.setScalar(110); mon.position.set(10, 0, -150); mon.rotation.y = -Math.PI / 2 + 0.3; root.add(mon);
  const sl = [searchlight(root, -40, -120), searchlight(root, 60, -180)];
  glow(root, "#ff5a1a", 140, [20, 8, -180], 0.2);
  nightLights(root, [80, 80, -300]);
  const blue = new THREE.PointLight("#7ad8ff", 0, 260, 1.2); root.add(blue);
  const rn = rain(root, 900, 34);
  const CH = T0 + 0.15, ROAR = T0 + (T1 - T0) * 0.55;
  return {
    root, light: "day", bg: "#05070e", fog: new THREE.Fog("#1a1a2e", 70, 520),
    update: (t, T) => {
      const charge = ramp(T, CH, ROAR + 0.4);
      K.pose({ T, walk: 0.25, lean: 0.1, roar: ramp(T, ROAR - 0.3, ROAR + 0.3), lookUp: 0.3 * ramp(T, ROAR - 0.3, ROAR + 0.3), charge });
      root.updateMatrixWorld(true); const hp = K.head.getWorldPosition(new THREE.Vector3()); blue.position.set(hp.x, hp.y - 10, hp.z); blue.intensity = charge * 260;
      sl.forEach((m, i) => { m.rotation.z = Math.sin(T * 0.3 + i * 2) * 0.3; m.rotation.x = 0.1; });
      let c: Cam2 = camLerp({ pos: [-22, 8, 30], look: [6, 82, -150], fov: 58, focus: 60, cInf: 0.5 }, { pos: [-20, 6, 18], look: [8, 92, -150], fov: 60, focus: 60, cInf: 0.5 }, ease(ramp(T, T0, T1)));
      c = shake(c, T, ROAR, 0.22, 1.2);
      rn(T, new THREE.Vector3(c.pos[0], c.pos[1] + 6, c.pos[2] - 10));
      return c;
    },
  };
};

// ---------------------------------------------------------------- model sheet: dusk light, full body, to judge the design
export const sheetSet = (T0: number, T1: number, view = 0): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#5a6068", "#b8b0a8", 400));
  const g = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshLambertMaterial({ color: "#45464a" })); g.rotation.x = -Math.PI / 2; root.add(g);
  const K = makeMonster(), mon = K.root; mon.scale.setScalar(100); root.add(mon);
  root.add(new THREE.HemisphereLight("#c8ccd4", "#3a3634", 1.0));
  const key = new THREE.DirectionalLight("#fff0e0", 2.6); key.position.set(60, 120, 120); root.add(key);
  const rim = new THREE.DirectionalLight("#9cdcff", 2.4); rim.position.set(-80, 60, -160); root.add(rim);
  return {
    root, light: "day", bg: "#5a6068", fog: null,
    update: (t, T) => {
      K.pose({ T, walk: 0.1, charge: 0.6 });
      const a = [0.75, 1.57, 0.0][view];
      return { pos: [Math.sin(a) * 260, 70, Math.cos(a) * 260], look: [0, 55, -10], fov: 40, focus: 260, cInf: 0.2 };
    },
  };
};
