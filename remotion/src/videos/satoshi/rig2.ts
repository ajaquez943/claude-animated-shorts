// Character rig v2: a drop-in upgrade of rig.ts (same joints, same Pose fields, same Rig shape), so any set can swap
// makePerson -> makePerson2. What is new:
//  - smooth bodies: a shaped torso, tapered limbs with rounded joints (no visible doll seams), mitten hands, sneakers
//  - faces: whites of the eyes with iris, pupil and a shine; eyebrows that move with the expression; a nose, ears, blush
//  - mouths: smile / grin (teeth) / shock / flat, plus a talking mouth that opens and closes in syllables
//  - fuller hair (bangs that never cover the eyes, a long fall at the back, side locks)
//  - life: blinking, breathing, a little weight shift and head movement when idle, eyes that drift, hand beats while talking
// Feet on y = 0, faces +z, ~1.8 m tall. Joint positions match rig.ts exactly (sit heights, hands holding props, etc.).
import * as THREE from "three";
import { toon } from "../no-pain/kit";
import { NOINK } from "../no-pain/ink";
import { Look, Pose, Rig, rbox } from "./rig";

export type Pose2 = Pose & {
  /** -1..1 where the eyes look (x = right of the character, y = up); default: a slow natural drift */
  eyes?: [number, number];
  /** override the eyebrows: up (surprised), down (angry), sad, or none (follow the face) */
  brow?: "up" | "down" | "sad";
  /** 0..1 a friendly wave with the right hand */
  wave?: number;
  /** 0..1 eyes shut (sleep / wince); blinking is automatic on top of this */
  shut?: number;
  /** 0..1 cheek blush */
  blush?: number;
  /** 0..1 right hand up to the face (pinch the nose, eat, think) */
  handFace?: number;
};
export type Rig2 = Rig & { pose: (p: Pose2) => void };

let SEED = 0;
const h1 = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1]) => {
  const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...s); return o;
};
const ball = (r: number, m: THREE.Material, p: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1], seg = 24) => mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), m, p, s);
/** a tapered limb from y=0 down to y=-len, radius r0 at the top and r1 at the bottom, with a rounded end at the bottom */
const limb = (r0: number, r1: number, len: number, m: THREE.Material) => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r0, r1, len, 20, 1, true), m, [0, -len / 2, 0]));
  g.add(ball(r1, m, [0, -len, 0], [1, 1, 1], 18));
  return g;
};

export const makePerson2 = (L: Look): Rig2 => {
  const seed = SEED++;
  const B = L.build ?? 1, H = L.height ?? 1;
  const M = (c: string) => toon(c);
  const topM = M(L.top), pantsM = M(L.pants), shoeM = M(L.shoes), soleM = M(L.sole ?? "#f4f0e8"), skinM = M(L.skin);
  const sleeveM = L.jacket ? M(L.jacket) : L.sleeves === false ? skinM : topM;
  const hairM = M(L.hair ?? "#2a2018");
  const ink = new THREE.MeshBasicMaterial({ color: "#16121a" });
  const white = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const root = new THREE.Group(); root.scale.setScalar(H);
  const hips = new THREE.Group(); hips.position.y = 0.93; root.add(hips);
  hips.add(ball(0.15, pantsM, [0, 0.02, 0], [1.12 * B, 0.7, 0.8]));
  // belt
  if (L.top !== L.pants) { const belt = mesh(new THREE.CylinderGeometry(0.162, 0.162, 0.035, 28, 1, true), M("#2a2630"), [0, 0.085, 0], [1.05 * B, 1, 0.74]); hips.add(belt); }

  const chest = new THREE.Group(); chest.position.y = 0.04; hips.add(chest);
  const breath = new THREE.Group(); chest.add(breath);
  // torso: a lathe with a narrow waist and rounded shoulders
  const prof = [[0.128, 0.0], [0.134, 0.07], [0.13, 0.15], [0.138, 0.26], [0.158, 0.36], [0.162, 0.42], [0.14, 0.48], [0.08, 0.525], [0.0, 0.535]].map(([r, y]) => new THREE.Vector2(r, y));
  const torsoG = new THREE.LatheGeometry(prof, 32);
  const torso = mesh(torsoG, topM, [0, 0.0, 0], [1.05 * B, 1, 0.72]); breath.add(torso);
  if (L.jacket) {
    const jk = mesh(torsoG, M(L.jacket), [0, 0.0, -0.004], [1.11 * B, 1.0, 0.78]); breath.add(jk);
    const v = ball(0.07, topM, [0, 0.39, 0.112], [0.8, 2.0, 0.22], 16); breath.add(v);
    if (L.tie) { const t = rbox(0.045, 0.2, 0.02, M(L.tie), 0.01); t.position.set(0, 0.34, 0.124); t.rotation.x = -0.12; breath.add(t); }
    for (const s of [-1, 1]) { const lap = rbox(0.05, 0.17, 0.015, M(L.jacket), 0.006); lap.position.set(s * 0.05, 0.41, 0.112); lap.rotation.set(-0.15, 0, s * 0.35); breath.add(lap); }
  } else {
    // a crew collar and a hem so the shirt reads as clothing
    const col = mesh(new THREE.TorusGeometry(0.062, 0.012, 8, 24), topM, [0, 0.505, 0.0], [1, 1, 0.9]); col.rotation.x = Math.PI / 2; breath.add(col);
    const hem = mesh(new THREE.CylinderGeometry(0.137, 0.14, 0.03, 28, 1, true), topM, [0, 0.01, 0], [1.06 * B, 1, 0.74]); breath.add(hem);
  }
  // neck + head
  const neck = new THREE.Group(); neck.position.y = 0.5; chest.add(neck);
  neck.add(mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.12, 16), skinM, [0, 0.04, 0]));
  const head = new THREE.Group(); head.position.y = 0.17; neck.add(head);
  const R = 0.138;
  head.add(ball(R, skinM, [0, 0, 0], [0.95, 1.0, 0.96], 36));
  for (const s of [-1, 1]) head.add(ball(0.03, skinM, [s * 0.132, -0.005, -0.005], [0.55, 1, 0.8], 14));
  { const nose = ball(0.013, skinM, [0, -0.02, 0.133], [1.1, 0.8, 1], 14); nose.layers.set(NOINK); head.add(nose); }
  // eyes: white, iris, pupil, shine; a gaze group moves the coloured part; blinking squashes the whole eye
  const eyeG: THREE.Group[] = [], gaze: THREE.Group[] = [];
  const irisM = M("#3a2414");
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.05, 0.008, 0.112); head.add(e);
    e.add(ball(0.031, white, [0, 0, 0], [0.86, 1.18, 0.5], 20));
    const g = new THREE.Group(); e.add(g);
    g.add(ball(0.019, irisM, [0, -0.002, 0.012], [1, 1.12, 0.4], 16));
    g.add(ball(0.0105, ink, [0, -0.002, 0.016], [1, 1.1, 0.4], 12));
    const sh = ball(0.0055, white, [0.0065, 0.008, 0.019], [1, 1, 0.4], 10); sh.layers.set(NOINK); g.add(sh);
    // upper lash line
    const lash = mesh(new THREE.TorusGeometry(0.029, 0.0045, 6, 16, Math.PI), ink, [0, 0.003, 0.004], [0.9, 1.15, 1]); e.add(lash);
    eyeG.push(e); gaze.push(g);
  }
  // brows
  const brows = [-1, 1].map((s) => { const b = rbox(0.052, 0.013, 0.014, hairM, 0.006); b.position.set(s * 0.051, 0.064, 0.118); head.add(b); return b; });
  // blush
  const blushM = new THREE.MeshBasicMaterial({ color: "#ff7a9a", transparent: true, opacity: 0.0, depthWrite: false });
  for (const s of [-1, 1]) { const b = ball(0.024, blushM, [s * 0.08, -0.03, 0.108], [1.3, 0.7, 0.3], 14); b.layers.set(NOINK); head.add(b); }
  // mouths
  const mouths: Record<string, THREE.Object3D> = {};
  const MZ = 0.122;
  const sm = mesh(new THREE.TorusGeometry(0.024, 0.0055, 6, 18, Math.PI), ink, [0, -0.052, MZ]); sm.rotation.z = Math.PI; mouths.smile = sm;
  const gr = new THREE.Group(); gr.position.set(0, -0.047, MZ + 0.002);
  gr.add(mesh(new THREE.CircleGeometry(0.031, 24, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: "#5a1420" })));
  gr.add(mesh(new THREE.PlaneGeometry(0.05, 0.008), white, [0, -0.005, 0.0005]));
  const tg = mesh(new THREE.CircleGeometry(0.014, 16, 0, Math.PI), new THREE.MeshBasicMaterial({ color: "#ff6a7a" }), [0, -0.029, 0.0006], [1.2, 0.6, 1]); gr.add(tg);
  mouths.grin = gr;
  mouths.shock = ball(0.017, new THREE.MeshBasicMaterial({ color: "#5a1420" }), [0, -0.058, MZ - 0.004], [0.85, 1.2, 0.4], 14);
  const fl = rbox(0.036, 0.007, 0.008, ink, 0.0035); fl.position.set(0, -0.055, MZ); mouths.flat = fl;
  const open = new THREE.Group(); open.position.set(0, -0.054, MZ - 0.002);
  open.add(ball(0.022, new THREE.MeshBasicMaterial({ color: "#5a1420" }), [0, 0, 0], [1.05, 1, 0.35], 16));
  open.add(ball(0.011, new THREE.MeshBasicMaterial({ color: "#ff6a7a" }), [0, -0.012, 0.002], [1.3, 0.6, 0.3], 12));
  mouths.open = open;
  Object.values(mouths).forEach((m) => head.add(m));
  if (L.glasses) for (const s of [-1, 1]) {
    const r = mesh(new THREE.TorusGeometry(0.03, 0.0045, 6, 24), ink, [s * 0.05, 0.01, 0.13]); head.add(r);
    if (s > 0) { const br = rbox(0.03, 0.006, 0.006, ink, 0.003); br.position.set(0, 0.018, 0.134); head.add(br); }
  }
  // hair
  const hs = L.hairStyle ?? "short";
  const swayers: THREE.Object3D[] = [];
  if (hs !== "bald") {
    const cap = mesh(new THREE.SphereGeometry(R * 1.06, 36, 24, 0, Math.PI * 2, 0, 1.5), hairM); cap.rotation.x = -0.45; cap.position.set(0, 0.01, -0.008); cap.scale.set(0.97, 1.03, 1.0); head.add(cap);
    // fringe along the hairline (stays above the brows)
    const n = hs === "spiky" ? 0 : 5;
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - 0.5) * 1.6 + (hs === "side" ? 0.25 : 0);
      const f = ball(0.042, hairM, [Math.sin(a) * 0.105, 0.088 - Math.abs(a) * 0.02, Math.cos(a) * 0.098], [1.2, 0.62, 0.7], 14); f.rotation.z = -a * 0.5 + (hs === "side" ? -0.3 : 0); head.add(f);
    }
    if (hs === "spiky") for (let i = 0; i < 9; i++) {
      const a = (i / 8 - 0.5) * 2.6, row = i % 2;
      const c = mesh(new THREE.ConeGeometry(0.04, 0.1, 8), hairM, [Math.sin(a) * 0.1, 0.11 + row * 0.02, Math.cos(a) * 0.05 - row * 0.03]); c.rotation.set(0.5 - row * 0.3, 0, -a * 0.55); head.add(c);
    }
    if (hs === "long") {
      const back = new THREE.Group(); back.position.set(0, 0.02, -0.06); head.add(back); swayers.push(back);
      back.add(ball(0.13, hairM, [0, -0.1, -0.02], [1.1, 1.55, 0.62], 24));
      for (const s of [-1, 1]) { const lock = ball(0.034, hairM, [s * 0.128, -0.085, -0.035], [0.6, 2.1, 0.85], 14); lock.rotation.z = s * 0.1; head.add(lock); }
    }
  }
  // arms
  const arms = [-1, 1].map((s) => {
    const sh = new THREE.Group(); sh.position.set(s * 0.18 * B, 0.43, 0); chest.add(sh);
    sh.add(ball(0.054, sleeveM, [0, 0, 0], [1, 1, 1], 18));
    sh.add(limb(0.05, 0.043, 0.28, sleeveM));
    const el = new THREE.Group(); el.position.y = -0.28; sh.add(el);
    el.add(limb(0.042, 0.036, 0.22, sleeveM));
    const cuff = mesh(new THREE.TorusGeometry(0.037, 0.01, 8, 18), L.jacket ? M(L.jacket) : sleeveM, [0, -0.215, 0]); cuff.rotation.x = Math.PI / 2; el.add(cuff);
    const hand = new THREE.Group(); hand.position.y = -0.27; el.add(hand);
    hand.add(mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.05, 12), skinM, [0, 0.03, 0]));
    const palm = rbox(0.07, 0.08, 0.034, skinM, 0.016); palm.position.set(0, -0.015, 0.004); hand.add(palm);
    const th = new THREE.Group(); th.position.set(-s * 0.032, 0.005, 0.014); th.rotation.z = s * 0.55; hand.add(th);
    th.add(mesh(new THREE.CapsuleGeometry(0.012, 0.026, 4, 10), skinM, [0, -0.02, 0]));
    return { sh, el, hand };
  });
  // legs
  const legs = [-1, 1].map((s) => {
    const hp = new THREE.Group(); hp.position.set(s * 0.085 * B, -0.02, 0); hips.add(hp);
    hp.add(ball(0.072, pantsM, [0, 0, 0], [1, 1, 1], 18));
    hp.add(limb(0.072, 0.058, 0.43, pantsM));
    const kn = new THREE.Group(); kn.position.y = -0.43; hp.add(kn);
    kn.add(limb(0.057, 0.05, 0.38, pantsM));
    const pc = mesh(new THREE.CylinderGeometry(0.052, 0.055, 0.04, 16, 1, true), pantsM, [0, -0.37, 0]); kn.add(pc);
    const ft = new THREE.Group(); ft.position.y = -0.43; kn.add(ft);
    ft.add(mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.06, 12), M("#f4f0e8"), [0, 0.02, 0]));
    const shoe = rbox(0.112, 0.08, 0.23, shoeM, 0.038); shoe.position.set(0, -0.032, 0.035); ft.add(shoe);
    ft.add(ball(0.056, shoeM, [0, -0.036, 0.12], [1, 0.72, 1.0], 16));
    const sole = rbox(0.118, 0.028, 0.27, soleM, 0.012); sole.position.set(0, -0.066, 0.05); ft.add(sole);
    const stripe = rbox(0.004, 0.026, 0.1, M(L.top), 0.002); stripe.position.set(s * 0.057, -0.03, 0.03); ft.add(stripe);
    return { hp, kn, ft };
  });
  const hand = arms[1].hand;
  // blinking: every 2.4-4.6 s, 0.16 s long, sometimes a double blink
  const blinks: number[] = []; { let t = h1(seed) * 2; for (let i = 0; i < 80; i++) { blinks.push(t); if (h1(seed * 7 + i) < 0.15) blinks.push(t + 0.3); t += 2.4 + h1(seed * 13 + i) * 2.2; } }
  const blinkAt = (T: number) => { let k = 0; for (const b of blinks) { const d = T - b; if (d >= 0 && d < 0.16) k = Math.max(k, Math.sin((d / 0.16) * Math.PI)); } return k; };

  return {
    root, head, face: null, hand,
    pose: (p: Pose2) => {
      const T = p.T, wa = p.walkAmt ?? (p.walk !== undefined ? 1 : 0), ph = (p.walk ?? 0) * Math.PI * 2, sit = p.sit ?? 0, seat = p.seat ?? 0.5;
      const idle = (1 - Math.min(1, wa)) * (1 - sit);
      const breathe = Math.sin(T * 2.1 + seed);
      // body: bob and sway while walking; a slow weight shift while standing
      const shift = Math.sin(T * 0.7 + seed * 1.7) * idle;
      hips.position.y = THREE.MathUtils.lerp(0.93 - Math.abs(Math.cos(ph)) * 0.035 * wa + 0.005 * shift, seat + 0.07, sit);
      hips.position.x = shift * 0.012;
      hips.rotation.y = Math.sin(ph) * 0.1 * wa; hips.rotation.z = Math.sin(ph) * 0.03 * wa + shift * 0.02;
      chest.rotation.y = -Math.sin(ph) * 0.16 * wa;
      chest.rotation.x = (p.lean ?? 0) + 0.06 * wa + breathe * 0.012 + sit * 0.05; chest.rotation.z = (p.tilt ?? 0) * 0.3 - shift * 0.025;
      breath.scale.set(1 + breathe * 0.008, 1 + breathe * 0.01, 1 + breathe * 0.012);
      legs.forEach(({ hp, kn, ft }, i) => {
        const w = Math.sin(ph + (i ? Math.PI : 0));
        hp.rotation.x = -w * 0.5 * wa - (Math.PI / 2) * sit; hp.rotation.z = (i ? 1 : -1) * 0.02 * idle;
        kn.rotation.x = Math.max(0, Math.sin(ph + (i ? Math.PI : 0) - 1.4)) * 0.95 * wa + (Math.PI / 2) * sit;
        ft.rotation.x = -kn.rotation.x * 0.25 * wa + Math.max(0, -w) * 0.25 * wa;
      });
      const ty = p.type ?? 0, re = p.reach ?? 0, up = p.armsUp ?? 0, pt = p.point ?? 0, wv = p.wave ?? 0, talk = p.talk ?? 0;
      arms.forEach(({ sh, el, hand: hd }, i) => {
        const s = i ? 1 : -1, w = Math.sin(ph + (i ? 0 : Math.PI));
        // relaxed arms hang slightly away from the body with a soft elbow; beat gestures while talking
        const beat = talk * (0.5 + 0.5 * Math.sin(T * 3.1 + i * 1.9)) * (i ? 1 : 0.6);
        let rx = w * 0.5 * wa + 0.05 - beat * 0.35, rz = s * (0.1 + 0.02 * breathe), ex = -0.2 - 0.3 * wa * Math.max(0, w) - beat * 0.7;
        rx = THREE.MathUtils.lerp(rx, -0.55, ty); ex = THREE.MathUtils.lerp(ex, -1.05 + Math.max(0, Math.sin(T * 17 + i * 2.1)) * 0.12, ty); rz = THREE.MathUtils.lerp(rz, s * 0.1, ty); const ey = -s * (0.55 * ty + 0.6 * (p.pocket ?? 0));
        if (i === 1) { rx = THREE.MathUtils.lerp(rx, -1.25, re); ex = THREE.MathUtils.lerp(ex, -0.2, re); }
        if (i === 1) { rx = THREE.MathUtils.lerp(rx, -1.5, pt); ex = THREE.MathUtils.lerp(ex, 0, pt); }
        let ry = 0; if (i === 1) { const hf = p.handFace ?? 0; rx = THREE.MathUtils.lerp(rx, -1.2, hf); rz = THREE.MathUtils.lerp(rz, 0, hf); ex = THREE.MathUtils.lerp(ex, -2.35, hf); ry = -0.7 * hf; }
        if (i === 1) { rx = THREE.MathUtils.lerp(rx, -0.3, wv); rz = THREE.MathUtils.lerp(rz, 2.5 + Math.sin(T * 12) * 0.25, wv); ex = THREE.MathUtils.lerp(ex, -0.4, wv); }
        const pk = p.pocket ?? 0; rx = THREE.MathUtils.lerp(rx, -0.25, pk); rz = THREE.MathUtils.lerp(rz, -s * 0.05, pk); ex = THREE.MathUtils.lerp(ex, -1.25, pk);
        rx = THREE.MathUtils.lerp(rx, -2.7 + Math.sin(T * 9 + i) * 0.15, up); rz = THREE.MathUtils.lerp(rz, s * 0.35, up); ex = THREE.MathUtils.lerp(ex, -0.3, up);
        sh.rotation.order = "YXZ"; sh.rotation.set(rx, ry, rz); el.rotation.order = "YXZ"; el.rotation.set(ex, ey, 0);
        hd.rotation.set(-0.15 * (1 - ty), 0, s * 0.1);
      });
      // head: follows look/nod plus a tiny life wobble
      const wob = idle * 0.6 + 0.4;
      neck.rotation.y = (p.look ?? 0) * 0.5 + Math.sin(T * 0.9 + seed) * 0.03 * wob;
      head.rotation.y = (p.look ?? 0) * 0.5 + Math.sin(T * 0.6 + seed * 3) * 0.04 * wob;
      head.rotation.x = (p.nod ?? 0) + Math.sin(T * 1.3 + seed) * 0.02 + talk * Math.sin(T * 6.5) * 0.025;
      head.rotation.z = (p.tilt ?? 0) * 0.5 + Math.sin(T * 0.8 + seed * 5) * 0.025 * wob;
      swayers.forEach((o) => { o.rotation.x = Math.sin(ph) * 0.05 * wa + Math.sin(T * 1.5) * 0.015; o.rotation.z = -head.rotation.z * 0.5; });
      // eyes: gaze + saccades; blink
      const ex0 = p.eyes?.[0] ?? (Math.round(Math.sin(T * 0.37 + seed) * 2) / 2) * 0.35, ey0 = p.eyes?.[1] ?? Math.round(Math.sin(T * 0.23 + seed * 2)) * 0.15;
      gaze.forEach((g) => g.position.set(ex0 * 0.009, ey0 * 0.007, 0));
      const fc = p.face ?? "smile";
      const shut = Math.max(p.shut ?? 0, blinkAt(T)), wide = fc === "shock" ? 1.15 : 1;
      eyeG.forEach((e) => e.scale.set(1, Math.max(0.08, (1 - shut) * wide), 1));
      // brows follow the expression unless overridden
      const bm = p.brow ?? (fc === "shock" ? "up" : fc === "flat" ? undefined : fc === "grin" ? "up" : undefined);
      brows.forEach((b, i) => {
        const s = i ? 1 : -1;
        let y = 0.064, rz = -s * 0.08;
        if (bm === "up") { y = 0.078; rz = -s * 0.18; }
        if (bm === "down") { y = 0.058; rz = s * 0.3; }
        if (bm === "sad") { y = 0.066; rz = -s * 0.35; }
        if (fc === "grin" && !p.brow) { y = 0.07; rz = -s * 0.12; }
        b.position.y = y + talk * Math.max(0, Math.sin(T * 4.3)) * 0.004; b.rotation.z = rz;
      });
      blushM.opacity = (p.blush ?? 0) * 0.55;
      // mouth: base expression, or flapping in syllables while talking
      const syl = talk > 0 ? Math.max(0, Math.sin(T * 13.5) * 0.6 + Math.sin(T * 7.1 + 1) * 0.5) * talk : 0;
      const isOpen = syl > 0.25;
      for (const [k, m] of Object.entries(mouths)) m.visible = isOpen ? k === "open" : k === fc;
      if (isOpen) open.scale.set(0.9 + 0.2 * syl, 0.35 + 0.9 * syl, 1);
      if (fc === "shock" && !isOpen) (mouths.shock as THREE.Mesh).scale.set(0.85, 1.2, 0.4);
    },
  };
};
