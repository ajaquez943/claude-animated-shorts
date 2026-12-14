// 3D toon people for the Satoshi episode: one rig, many looks. Feet on y = 0, faces +z, ~1.8 m tall.
// The hooded "Satoshi" look has a mirror for a face (a real reflection via a CubeCamera, see mirrorCam).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toon } from "../no-pain/kit";
import { NOINK } from "../no-pain/ink";

export type Look = {
  top: string; pants: string; shoes: string; skin: string;
  sole?: string; hair?: string; hairStyle?: "short" | "side" | "long" | "bald" | "spiky";
  hood?: boolean; sleeves?: boolean; jacket?: string; tie?: string; glasses?: boolean; build?: number; height?: number;
  bronze?: boolean; cup?: boolean;
};
export type Pose = {
  T: number; walk?: number; walkAmt?: number; sit?: number; seat?: number; type?: number; reach?: number; armsUp?: number;
  cupUp?: number; pocket?: number; look?: number; nod?: number; tilt?: number; face?: "smile" | "shock" | "flat" | "grin"; talk?: number; point?: number; lean?: number;
};
export type Rig = { root: THREE.Group; head: THREE.Group; face: THREE.Mesh | null; hand: THREE.Group; pose: (p: Pose) => void };

const cap = (r: number, len: number, m: THREE.Material, y: number, sx = 1, sz = 1) => {
  const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 16), m); o.position.y = y; o.scale.set(sx, 1, sz); return o;
};
const sph = (r: number, m: THREE.Material, s: [number, number, number], p: [number, number, number], seg = 24) => {
  const o = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), m); o.scale.set(...s); o.position.set(...p); return o;
};
export const rbox = (w: number, h: number, d: number, m: THREE.Material, r = 0.02) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), m);

/** a polished mirror: reflects whatever the set's CubeCamera sees */
export const mirrorMat = (env: THREE.Texture | null, tint = "#e8eef8") => new THREE.MeshStandardMaterial({ color: tint, metalness: 1, roughness: 0.05, envMap: env, envMapIntensity: 1.6 });

/** a hood: sphere of radius r with an oval face opening (half-angles ax, ay) cut around +z; rim = the opening's edge */
const hoodGeo = (r: number, ax: number, ay: number) => {
  const src = new THREE.SphereGeometry(r, 72, 54, 0, Math.PI * 2, 0, 2.35).toNonIndexed(), P = src.attributes.position;
  const keep: number[] = [], d = new THREE.Vector3(), off = -0.06;
  const inside = (x: number, y: number, z: number) => z > 0 && (Math.atan2(x, z) / ax) ** 2 + ((Math.atan2(y, z) - off) / ay) ** 2 < 1;
  for (let t = 0; t < P.count; t += 3) {
    d.set(0, 0, 0); for (let k = 0; k < 3; k++) d.x += P.getX(t + k), d.y += P.getY(t + k), d.z += P.getZ(t + k);
    if (inside(d.x, d.y, d.z)) continue;
    for (let k = 0; k < 3; k++) keep.push(P.getX(t + k), P.getY(t + k), P.getZ(t + k));
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(keep, 3)); geo.computeVertexNormals();
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2; pts.push(new THREE.Vector3(Math.tan(ax * Math.cos(a)), Math.tan(ay * Math.sin(a) + off), 1).normalize().multiplyScalar(r)); }
  return { geo, rim: new THREE.CatmullRomCurve3(pts, true) };
};

export const makePerson = (L: Look, env: THREE.Texture | null = null): Rig => {
  const B = L.build ?? 1, H = L.height ?? 1;
  const bronze = L.bronze ? toon("#a8743a") : null;
  const M = (c: string) => bronze ?? toon(c);
  const topM = M(L.top), pantsM = M(L.pants), shoeM = M(L.shoes), soleM = M(L.sole ?? "#f0ece4"), skinM = M(L.skin);
  const sleeveM = L.jacket ? M(L.jacket) : L.sleeves === false ? skinM : topM;
  const dark = new THREE.MeshBasicMaterial({ color: "#0b0a10" });
  const root = new THREE.Group(); root.scale.setScalar(H);
  const hips = new THREE.Group(); hips.position.y = 0.93; root.add(hips);
  hips.add(sph(0.15, pantsM, [1.12 * B, 0.72, 0.82], [0, 0.02, 0]));
  const chest = new THREE.Group(); chest.position.y = 0.04; hips.add(chest);
  // torso: hoodie / shirt, with a jacket shell on top for suits
  chest.add(cap(0.15, 0.26, topM, 0.26, 1.05 * B, 0.74));
  if (L.jacket) {
    const j = cap(0.166, 0.27, M(L.jacket), 0.25, 1.17 * B, 0.78); chest.add(j);
    const v = sph(0.07, topM, [0.85, 2.1, 0.4], [0, 0.36, 0.105], 16); chest.add(v);
    if (L.tie) { const t = rbox(0.045, 0.2, 0.02, M(L.tie), 0.01); t.position.set(0, 0.33, 0.128); t.rotation.x = -0.12; chest.add(t); }
    for (const s of [-1, 1]) { const lap = rbox(0.05, 0.16, 0.015, M(L.jacket), 0.006); lap.position.set(s * 0.05, 0.4, 0.118); lap.rotation.set(-0.15, 0, s * 0.35); chest.add(lap); }
  }
  if (L.hood) {
    const pocket = rbox(0.22 * B, 0.09, 0.035, topM, 0.017); pocket.position.set(0, 0.13, 0.1); pocket.rotation.x = 0.12; chest.add(pocket);
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.12, 6), M("#4a4a52")); st.position.set(s * 0.035, 0.36, 0.116); st.rotation.x = 0.1; chest.add(st); }
  }
  // neck + head
  const neck = new THREE.Group(); neck.position.y = 0.5; chest.add(neck);
  neck.add(cap(0.05, 0.06, skinM, 0.03));
  const head = new THREE.Group(); head.position.y = 0.16; neck.add(head);
  let face: THREE.Mesh | null = null;
  const mouths: Record<string, THREE.Mesh> = {};
  if (L.hood) {
    // hood: a sphere with a face-shaped opening cut out, dark inside, a rolled hem along the opening, a soft peak; the mirror face sits recessed
    const { geo, rim } = hoodGeo(0.16, 0.6, 0.8);
    const hoodG = new THREE.Group(); hoodG.scale.set(0.95, 1.12, 1.1); hoodG.position.set(0, 0.012, -0.025); head.add(hoodG);
    hoodG.add(new THREE.Mesh(geo, topM));
    hoodG.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#060609", side: THREE.BackSide })));
    hoodG.add(new THREE.Mesh(new THREE.TubeGeometry(rim, 80, 0.011, 8, true), topM));
    const peak = sph(0.08, topM, [1.1, 0.5, 1.05], [0, 0.14, -0.01], 20); head.add(peak);
    const drape = sph(0.13, topM, [1.15 * B, 0.5, 0.9], [0, -0.03, -0.06]); neck.add(drape);
    const fg = new THREE.SphereGeometry(0.1, 48, 36), fp = fg.attributes.position;
    for (let i = 0; i < fp.count; i++) { const y = fp.getY(i); if (y < 0) fp.setX(i, fp.getX(i) * (1 + 0.32 * (y / 0.1))); }
    fg.computeVertexNormals();
    face = new THREE.Mesh(fg, L.bronze ? mirrorMat(env, "#f4e6cc") : mirrorMat(env)); face.scale.set(0.84, 1.18, 0.4); face.position.set(0, -0.012, 0.07);
    head.add(face);
  } else {
    head.add(sph(0.12, skinM, [0.94, 1.06, 1], [0, 0, 0], 32));
    for (const s of [-1, 1]) {
      head.add(sph(0.026, skinM, [0.6, 1, 0.8], [s * 0.112, -0.005, 0]));
      const eye = sph(0.019, dark, [1, 1.45, 0.55], [s * 0.043, 0.01, 0.106], 12); head.add(eye);
      head.add(sph(0.006, new THREE.MeshBasicMaterial({ color: "#ffffff" }), [1, 1, 0.5], [s * 0.043 + 0.006, 0.022, 0.116], 8));
      const br = rbox(0.04, 0.011, 0.012, M(L.hair ?? "#2a2018"), 0.005); br.position.set(s * 0.045, 0.055, 0.108); br.rotation.z = -s * 0.12; head.add(br);
    }
    head.add(sph(0.016, skinM, [1, 0.9, 1], [0, -0.022, 0.118], 12));
    const sm = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 16, Math.PI), dark); sm.position.set(0, -0.052, 0.104); sm.rotation.z = Math.PI; mouths.smile = sm;
    const gr = new THREE.Mesh(new THREE.CircleGeometry(0.03, 20, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: "#3a0c14" })); gr.position.set(0, -0.045, 0.113); mouths.grin = gr;
    const o = sph(0.018, dark, [0.8, 1.15, 0.4], [0, -0.058, 0.108], 12); mouths.shock = o;
    const fl = rbox(0.04, 0.008, 0.01, dark, 0.004); fl.position.set(0, -0.055, 0.11); mouths.flat = fl;
    Object.values(mouths).forEach((m) => head.add(m));
    if (L.glasses) for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.004, 6, 20), dark); r.position.set(s * 0.043, 0.012, 0.118); head.add(r); }
    const hs = L.hairStyle ?? "short";
    if (hs !== "bald") {
      const hm = M(L.hair ?? "#2a2018");
      const capG = new THREE.SphereGeometry(0.128, 28, 18, 0, Math.PI * 2, 0, hs === "long" ? 1.9 : 1.45);
      const hc = new THREE.Mesh(capG, hm); hc.rotation.x = -0.42; hc.position.set(0, 0.012, -0.01); hc.scale.set(1, 1.04, 1.04); head.add(hc);
      if (hs === "side") { const f = sph(0.06, hm, [1.5, 0.45, 0.7], [0.03, 0.085, 0.08]); f.rotation.z = -0.3; head.add(f); }
      if (hs === "spiky") for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 6), hm); const a = (i / 5 - 0.5) * 2.2; c.position.set(Math.sin(a) * 0.09, 0.1, Math.cos(a) * 0.04); c.rotation.set(0.3, 0, -a * 0.5); head.add(c); }
      if (hs === "long") { const bk = sph(0.12, hm, [1.05, 1.35, 0.6], [0, -0.06, -0.065]); head.add(bk); }
    }
  }
  // arms
  const arms = [-1, 1].map((s) => {
    const sh = new THREE.Group(); sh.position.set(s * 0.18 * B, 0.43, 0); chest.add(sh);
    sh.add(sph(0.05, L.jacket ? M(L.jacket) : topM, [1, 1, 1], [0, 0, 0], 16));
    sh.add(cap(0.046, 0.2, L.sleeves === false ? topM : sleeveM, -0.13));
    const el = new THREE.Group(); el.position.y = -0.28; sh.add(el);
    el.add(cap(0.041, 0.18, sleeveM, -0.11));
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.011, 8, 18), L.jacket ? M(L.jacket) : sleeveM); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.22; el.add(cuff);
    const hand = new THREE.Group(); hand.position.y = -0.27; el.add(hand);
    hand.add(sph(0.036, skinM, [0.85, 1.15, 0.6], [0, -0.02, 0], 16));
    const th = cap(0.014, 0.03, skinM, -0.01); th.position.set(-s * 0.03, -0.005, 0.02); th.rotation.z = s * 0.6; hand.add(th);
    return { sh, el, hand };
  });
  let cup: THREE.Group | null = null;
  if (L.cup) {
    cup = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.12, 16), toon("#f4efe4")); cup.add(body);
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.0415, 0.037, 0.05, 16), toon("#a8743a")); sl.position.y = -0.005; cup.add(sl);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.018, 16), toon("#3a3030")); lid.position.y = 0.068; cup.add(lid);
    cup.position.set(0, -0.06, 0.03); arms[1].hand.add(cup);
  }
  // legs
  const legs = [-1, 1].map((s) => {
    const hp = new THREE.Group(); hp.position.set(s * 0.085 * B, -0.02, 0); hips.add(hp);
    hp.add(cap(0.068, 0.3, pantsM, -0.2));
    const kn = new THREE.Group(); kn.position.y = -0.43; hp.add(kn);
    kn.add(cap(0.056, 0.3, pantsM, -0.19));
    const ft = new THREE.Group(); ft.position.y = -0.43; kn.add(ft);
    const shoe = rbox(0.11, 0.075, 0.25, shoeM, 0.035); shoe.position.set(0, -0.035, 0.045); ft.add(shoe);
    const sole = rbox(0.115, 0.025, 0.255, soleM, 0.01); sole.position.set(0, -0.068, 0.045); ft.add(sole);
    return { hp, kn, ft };
  });
  const hand = arms[1].hand;
  return {
    root, head, face, hand,
    pose: (p) => {
      const T = p.T, wa = p.walkAmt ?? (p.walk !== undefined ? 1 : 0), ph = (p.walk ?? 0) * Math.PI * 2, sit = p.sit ?? 0, seat = p.seat ?? 0.5;
      const breathe = Math.sin(T * 2.1) * 0.012;
      hips.position.y = THREE.MathUtils.lerp(0.93 - Math.abs(Math.cos(ph)) * 0.03 * wa, seat + 0.07, sit);
      hips.rotation.y = Math.sin(ph) * 0.08 * wa; chest.rotation.y = -Math.sin(ph) * 0.14 * wa;
      chest.rotation.x = (p.lean ?? 0) + 0.05 * wa + breathe + sit * 0.05; chest.rotation.z = (p.tilt ?? 0) * 0.3;
      legs.forEach(({ hp, kn, ft }, i) => {
        const s = i ? 1 : -1, w = Math.sin(ph + (i ? Math.PI : 0));
        hp.rotation.x = -w * 0.5 * wa - (Math.PI / 2) * sit; hp.rotation.z = 0;
        kn.rotation.x = Math.max(0, Math.sin(ph + (i ? Math.PI : 0) - 1.4)) * 0.9 * wa + (Math.PI / 2) * sit;
        ft.rotation.x = -kn.rotation.x * 0.2 * wa; void s;
      });
      const ty = p.type ?? 0, re = p.reach ?? 0, up = p.armsUp ?? 0, cu = p.cupUp ?? 0, pt = p.point ?? 0;
      arms.forEach(({ sh, el, hand }, i) => {
        const s = i ? 1 : -1, w = Math.sin(ph + (i ? 0 : Math.PI));
        let rx = w * 0.45 * wa + 0.05, rz = s * 0.08, ex = -0.15 - 0.25 * wa * Math.max(0, w);
        // typing: forearms forward onto the keyboard, little taps
        rx = THREE.MathUtils.lerp(rx, -0.55, ty); ex = THREE.MathUtils.lerp(ex, -1.05 + Math.max(0, Math.sin(T * 17 + i * 2.1)) * 0.12, ty); rz = THREE.MathUtils.lerp(rz, s * 0.1, ty); const ey = -s * (0.55 * ty + 0.6 * (p.pocket ?? 0));
        if (i === 1) { rx = THREE.MathUtils.lerp(rx, -1.25, re); ex = THREE.MathUtils.lerp(ex, -0.2, re); }
        if (i === 1 && L.cup) { rx = THREE.MathUtils.lerp(rx, -0.6 - 0.5 * cu, 1); ex = THREE.MathUtils.lerp(ex, -1.3 - 0.4 * cu, 1); }
        if (i === 1) { rx = THREE.MathUtils.lerp(rx, -1.5, pt); ex = THREE.MathUtils.lerp(ex, 0, pt); }
        const pk = p.pocket ?? 0; rx = THREE.MathUtils.lerp(rx, -0.25, pk); rz = THREE.MathUtils.lerp(rz, -s * 0.05, pk); ex = THREE.MathUtils.lerp(ex, -1.25, pk);
        rx = THREE.MathUtils.lerp(rx, -2.7 + Math.sin(T * 9 + i) * 0.15, up); rz = THREE.MathUtils.lerp(rz, s * 0.35, up); ex = THREE.MathUtils.lerp(ex, -0.3, up);
        sh.rotation.set(rx, 0, rz); el.rotation.order = "YXZ"; el.rotation.set(ex, ey, 0); hand.rotation.set(0, 0, 0);
      });
      neck.rotation.y = (p.look ?? 0) * 0.5; head.rotation.y = (p.look ?? 0) * 0.5; head.rotation.x = (p.nod ?? 0) + Math.sin(T * 1.3) * 0.015; head.rotation.z = (p.tilt ?? 0) * 0.5;
      const fc = p.face ?? "smile"; const talk = p.talk ?? 0;
      for (const [k, m] of Object.entries(mouths)) { m.visible = k === fc; if (k === "shock") m.scale.set(0.8, 1.15 * (1 + talk * Math.abs(Math.sin(T * 14)) * 0.6), 0.4); }
    },
  };
};

/** a CubeCamera for mirror faces: call update(gl, root, at) once a frame, before the frame is drawn */
export const mirrorCam = (size = 256) => {
  const rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cam = new THREE.CubeCamera(0.03, 200, rt);
  cam.children.forEach((c) => c.layers.enable(NOINK));
  const wp = new THREE.Vector3();
  return {
    tex: rt.texture as THREE.Texture,
    update: (gl: THREE.WebGLRenderer, root: THREE.Object3D, faces: THREE.Object3D[], at: THREE.Object3D) => {
      root.updateMatrixWorld(true);
      at.getWorldPosition(wp); cam.position.copy(wp);
      if (!cam.parent) root.add(cam);
      cam.updateMatrixWorld(true);
      faces.forEach((f) => (f.visible = false));
      cam.update(gl, root as unknown as THREE.Scene);
      faces.forEach((f) => (f.visible = true));
    },
  };
};
