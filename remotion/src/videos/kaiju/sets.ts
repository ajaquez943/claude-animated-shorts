// Test sets for an original giant monster (kaiju) in a city. All designs original.
import * as THREE from "three";
import { backdrop, camLerp, ease, hash, lerp, ramp, toon } from "../no-pain/kit";
import { Set2, fxCard, lights, shake } from "../pirate/sets";
import { puffyClouds } from "../luffy/sets";
import { TOWNS, charCard, drawChar, fq, ground } from "../titan/kit";
import { beam, beamCard, blast, makeKaiju, tower } from "./kit";

const city = (root: THREE.Object3D, z0: number, z1: number, street = 9) => {
  let i = 0;
  for (let z = z0; z > z1; z -= 14) for (const side of [-1, 1]) {
    const w = 9 + hash(i, 1) * 5, h = 14 + hash(i, 2) * 38;
    tower(root, side * (street + w / 2 + hash(i, 3) * 2), z, w, 11, h, i++);
  }
};
const dustCard = (root: THREE.Object3D, w: number) => { const c = fxCard(w); root.add(c.mesh); return c; };
const dust = (g: CanvasRenderingContext2D, k: number) => {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI, r = 60 + k * 220 * (0.6 + 0.4 * hash(i, 1));
    g.fillStyle = `rgba(150,135,115,${0.6 * (1 - k)})`; g.beginPath(); g.arc(300 + Math.cos(a) * r * 1.2, 420 - Math.sin(a) * r * 0.45, 40 + k * 70, 0, Math.PI * 2); g.fill();
  }
};

// street level: people run at you, the monster stomps up the avenue; every step shakes the camera
export const streetSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#3a8ae8", "#d8ecff", 300)); puffyClouds(root, 8, 70, -260);
  ground(root, "#5a5e66", 600, -150);
  for (const x of [-11.5, 11.5]) { const s = new THREE.Mesh(new THREE.BoxGeometry(3, 0.25, 400), toon("#b8b4aa")); s.position.set(x, 0.12, -150); root.add(s); }
  for (let z = 0; z > -300; z -= 8) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.02, 3), toon("#f4f0e0")); l.position.set(0, 0.02, z); root.add(l); }
  city(root, -6, -240, 13);
  const cars = Array.from({ length: 6 }, (_, i) => { const c = new THREE.Group(); const col = ["#d83a3a", "#3a6ad8", "#f0c030", "#e8e8e8"][i % 4];
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 4), toon(col)); b.position.y = 0.6; const t = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 2), toon("#2a3442")); t.position.set(0, 1.25, -0.2);
    c.add(b, t); c.position.set((i % 2 ? 1 : -1) * (2.2 + hash(i, 4) * 2), 0, -18 - i * 11); c.rotation.y = hash(i, 5) * 0.6 - 0.3; root.add(c); return c; });
  const ppl = Array.from({ length: 7 }, (_, i) => { const c = charCard(); c.mesh.position.set(-4 + (i % 4) * 2.4 + hash(i, 6), 0, 2 - Math.floor(i / 4) * 3); root.add(c.mesh); return c; });
  const K = makeKaiju(), mon = K.root; mon.scale.setScalar(95); mon.position.set(0, 0, -140); root.add(mon);
  const du = dustCard(root, 70); du.mesh.position.set(0, -6, -126);
  lights(root, "#fff1d6", 2.2, "#dcecff", "#6a6a6a", 1.1, [5, 9, 6]);
  const STEP = 1.1;
  return {
    root, light: "day", bg: "#3a8ae8", fog: new THREE.Fog("#a6cfff", 160, 520),
    update: (t, T) => {
      const w = (T - T0) / (STEP * 2), z = lerp(-150, -105, ease(ramp(T, T0, T1)));
      mon.position.z = z; du.mesh.position.z = z + 14;
      K.pose({ walk: w, roar: ramp(T, T1 - 1.6, T1 - 1.0), charge: 0, look: Math.sin(T * 0.7) * 0.15, T });
      const ph = ((T - T0) % STEP) / STEP;
      du.draw(`${fq(T)}`, (g) => dust(g, ph * 1.4));
      ppl.forEach((c, i) => { c.mesh.position.z = 2 - Math.floor(i / 4) * 3 + (T - T0) * 2.2; drawChar(c, T, TOWNS(i), { mode: "march", phase: T * 3 + i, expr: "shock", look: 0 }, undefined, `p${i}`); });
      cars.forEach((c, i) => { c.position.y = Math.max(0, Math.sin((T - T0) * 6 + i)) * (ph < 0.15 ? 0.3 : 0); });
      let c = camLerp({ pos: [0.6, 1.5, 12], look: [0, 40, -140], fov: 60, focus: 30, cInf: 0.6 }, { pos: [0.2, 1.3, 9], look: [0, 55, -105], fov: 62, focus: 30, cInf: 0.6 }, ease(ramp(T, T0, T1)));
      for (let k = 0; k < 6; k++) c = shake(c, T, T0 + k * STEP, 0.09, 0.45);
      return c;
    },
  };
};

// the beam: the crystal plates light up one by one, then a blue beam blasts a tower
export const beamSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#4a5ab8", "#ffb08a", 300)); puffyClouds(root, 8, 70, -260);
  ground(root, "#4a4e56", 600, -150); city(root, 40, -260, 16);
  const K = makeKaiju(), mon = K.root; mon.scale.setScalar(95); mon.position.set(8, 0, -150); mon.rotation.y = -Math.PI / 2 + 0.35; root.add(mon);
  K.pose({ walk: 0.25, roar: 1, charge: 0, T: 0 }); root.updateMatrixWorld(true);
  const M = K.mouth.getWorldPosition(new THREE.Vector3());
  const bm = beamCard(30); bm.tint(2.6, 2.6, 2.6); bm.mesh.scale.y = 3.2; root.add(bm.mesh);
  const tgt = tower(root, M.x - 34, M.z - 4, 14, 14, M.y + 14, 2);
  const bl = dustCard(root, 60); bl.mesh.position.set(M.x - 30, M.y, M.z + 6);
  lights(root, "#ffc8a0", 2.0, "#8a9ae8", "#4a4a5a", 1.0, [-6, 8, 5]);
  const CH = T0 + 0.4, FIRE = T0 + 2.0;
  return {
    root, light: "golden", bg: "#2a3a8a", fog: new THREE.Fog("#c8a8c8", 120, 460),
    update: (t, T) => {
      const charge = ramp(T, CH, FIRE), k = ramp(T, FIRE, FIRE + 0.35);
      K.pose({ walk: 0.25, roar: Math.max(0.35, ramp(T, FIRE - 0.5, FIRE)), charge: T > FIRE + 2 ? 1 : charge, T }); root.updateMatrixWorld(true);
      K.mouth.getWorldPosition(M); bm.mesh.position.set(M.x, M.y, M.z);
      bm.draw(`${fq(T)}`, (g) => beam(g, k, T));
      bl.draw(`${fq(T)}`, (g) => blast(g, ramp(T, FIRE + 0.3, FIRE + 0.9) * (1 - 0.3 * ramp(T, FIRE + 1.5, T1)), T));
      tgt.scale.y = 1 - 0.55 * ramp(T, FIRE + 0.4, FIRE + 1.4); tgt.position.y = tgt.scale.y * (M.y + 14) / 2;
      let c = camLerp({ pos: [6, 8, 30], look: [0, 62, -150], fov: 56, focus: 60, cInf: 0.6 }, { pos: [2, 10, 22], look: [-16, 58, -150], fov: 58, focus: 60, cInf: 0.6 }, ease(ramp(T, FIRE - 0.3, T1)));
      c = shake(c, T, FIRE, 0.25, 1.4);
      return { ...c, flash: Math.max(0, 0.6 - (T - FIRE - 0.35) * 1.5) * (T > FIRE + 0.35 ? 1 : 0) };
    },
  };
};
