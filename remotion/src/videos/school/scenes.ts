// Scenes for "What If School Only Taught You What You Actually Need in Life?" (Crazy Theory #13).
// Full 3D on the Satoshi rig. Times are voice seconds. All characters are original; nobody real is shown.
import * as THREE from "three";
import { backdrop, camLerp, ease, ramp, Card } from "../no-pain/kit";
import { Cam2, Set2 } from "../pirate/sets";
import { hash, toon } from "../satoshi/kit";
import { Look, Pose, Rig, makePerson, rbox } from "../satoshi/rig";
import { chair, books, glow, FNT } from "../satoshi/props3d";

type V3 = [number, number, number];
const cam = (pos: V3, look: V3, fov = 40, focus?: number, cInf = 2): Cam2 => ({ pos, look, fov, focus, cInf });
const fq = (T: number) => Math.round(T * 30);
const spike = (T: number, at: number, d = 0.3) => (T >= at && T < at + d ? 1 - (T - at) / d : 0);
const shake = (c: Cam2, T: number, at: number, amp = 0.04, dur = 0.35) => { const k = spike(T, at, dur); c.pos = [c.pos[0] + Math.sin(T * 90) * amp * k, c.pos[1] + Math.cos(T * 77) * amp * k, c.pos[2]]; return c; };
const INK = "#16121a", GREEN = "#2ed46a", RED = "#ff3a4a", GOLD = "#ffcf3a";

// ---------------------------------------------------------------- cast
export const YOU: Look = { top: "#f4f2ec", jacket: "#3e465e", pants: "#2a3346", shoes: "#f0ece4", sole: "#ffffff", skin: "#d8a888", hair: "#141418", hairStyle: "spiky" };
export const QUIET: Look = { top: "#6a7a6a", pants: "#2a2a30", shoes: "#2a2a2e", skin: "#c88a5a", hair: "#1a1a1a", hairStyle: "side", glasses: true };
export const TEACHER: Look = { top: "#f0e8d8", jacket: "#b8443a", pants: "#2a2a34", shoes: "#3a2a22", skin: "#8a5a3a", hair: "#1a1a1a", hairStyle: "short", glasses: true, height: 1.04 };
export const PRINCIPAL: Look = { top: "#f0ece0", jacket: "#2a3040", tie: "#ffcf3a", pants: "#22262e", shoes: "#141414", skin: "#f0c8a0", hair: "#9a9a9a", hairStyle: "side", height: 1.05, build: 1.15 };
export const KIDS: Look[] = [
  { top: "#ff6a3a", pants: "#3a4a6a", shoes: "#f0ece4", skin: "#f0c8a0", hair: "#3a2414", hairStyle: "short" },
  { top: "#3a9aff", pants: "#2a2a34", shoes: "#f0ece4", skin: "#c88a5a", hair: "#141414", hairStyle: "long" },
  { top: "#ffd23a", pants: "#3a3a4a", shoes: "#2a2a2e", skin: "#f4d0b0", hair: "#c8843a", hairStyle: "long" },
  { top: "#2ec88a", pants: "#4a3a2e", shoes: "#f0ece4", skin: "#8a5a3a", hair: "#1a1a1a", hairStyle: "spiky" },
  { top: "#c84aa8", pants: "#2a3a4a", shoes: "#2a2a2e", skin: "#e0b08a", hair: "#5a3420", hairStyle: "side" },
  { top: "#ff8ab0", pants: "#2a2a34", shoes: "#f0ece4", skin: "#f0c8a0", hair: "#2a1a10", hairStyle: "long" },
  { top: "#8a6aff", pants: "#3a3e4a", shoes: "#2a2a2e", skin: "#c88a5a", hair: "#1a1a1a", hairStyle: "short" },
];

// ---------------------------------------------------------------- props
/** a student desk (tabletop + legs + book shelf) */
const sdesk = () => {
  const g = new THREE.Group(), top = toon("#e8c88a"), metal = toon("#3a4a6a");
  const t = rbox(0.7, 0.035, 0.5, top, 0.01); t.position.y = 0.72; g.add(t);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = rbox(0.035, 0.7, 0.035, metal, 0.008); l.position.set(x * 0.3, 0.35, z * 0.2); g.add(l); }
  const sh = rbox(0.62, 0.02, 0.4, metal, 0.005); sh.position.y = 0.55; g.add(sh);
  return g;
};
const schoolChair = () => {
  const g = new THREE.Group(), m = toon("#ff7a3a"), metal = toon("#3a3e48");
  const s = rbox(0.42, 0.04, 0.4, m, 0.015); s.position.y = 0.46; g.add(s);
  const b = rbox(0.42, 0.3, 0.035, m, 0.015); b.position.set(0, 0.72, -0.2); g.add(b);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = rbox(0.03, 0.46, 0.03, metal, 0.008); l.position.set(x * 0.18, 0.23, z * 0.17); g.add(l); }
  return g;
};
/** a houseplant that grows: grow 0..1 (sprout) .. 4 (a tree) */
export const growPlant = () => {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.058, 0.12, 18), toon("#e8643a")); pot.position.y = 0.06; g.add(pot);
  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.068, 18), toon("#4a2e1e")); soil.rotation.x = -Math.PI / 2; soil.position.y = 0.118; g.add(soil);
  const top = new THREE.Group(); top.position.y = 0.12; g.add(top);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 1, 8), toon("#5a3a22")); top.add(stem);
  const leaves: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), toon(i % 3 ? "#2ec85a" : "#5ae07a")); l.scale.set(0.55, 1.5, 0.3); top.add(l); leaves.push(l); }
  const set = (k: number, T = 0) => {
    const h = 0.06 + 0.16 * Math.min(1, k) + 0.5 * Math.max(0, k - 1); stem.scale.set(1 + Math.max(0, k - 1) * 2, h, 1 + Math.max(0, k - 1) * 2); stem.position.y = h / 2;
    leaves.forEach((l, i) => {
      const a = (i / 14) * Math.PI * 2 * 2.3, lvl = (i % 5) / 4, r = 0.03 + 0.05 * Math.min(1, k) + 0.12 * Math.max(0, k - 1);
      l.position.set(Math.sin(a) * r, h * (0.45 + 0.55 * lvl), Math.cos(a) * r); l.rotation.set(Math.sin(a) * 0.6, a, Math.cos(a) * 0.6 + Math.sin(T * 2 + i) * 0.05);
      l.scale.setScalar(0.4 + 0.6 * Math.min(1, k) + 0.9 * Math.max(0, k - 1)); l.scale.y *= 2.4; l.scale.z *= 0.5;
      l.visible = i < 4 + 10 * Math.min(1, k);
    });
  };
  set(1); return { group: g, set };
};
/** a floating balance tag over someone's head (billboard card). draw(n, col) */
export const tagCard = () => {
  const c = new Card(0.62, { dw: 640, dh: 220, ax: 320, ay: 220, res: 1 });
  return {
    mesh: c.mesh,
    draw: (n: number, col: string, arrow = 0, label = "") => c.draw(`${Math.round(n)}${col}${arrow}${label}`, (g) => {
      g.clearRect(0, 0, 640, 220);
      g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(20, 20, 600, 150, 36); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(290, 166); g.lineTo(320, 210); g.lineTo(350, 166); g.fill(); g.stroke();
      g.fillStyle = col; g.font = `900 104px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle";
      const txt = label || "$" + Math.round(n).toLocaleString("en-US"); const w = g.measureText(txt).width; if (w > 470) g.font = `900 ${Math.floor(104 * 470 / w)}px ${FNT}`;
      g.fillText(txt, arrow ? 350 : 320, 98);
      if (arrow) { g.fillStyle = col; g.beginPath(); if (arrow > 0) { g.moveTo(60, 125); g.lineTo(95, 60); g.lineTo(130, 125); } else { g.moveTo(60, 70); g.lineTo(95, 135); g.lineTo(130, 70); } g.fill(); }
    }),
  };
};
export const bb = (o: THREE.Object3D, c: Cam2) => o.lookAt(c.pos[0], o.getWorldPosition(new THREE.Vector3()).y, c.pos[2]);
/** a sheet of paper card (bill, paycheck, text) */
export const sheet = (w: number, dw: number, dh: number) => new Card(w, { dw, dh, ax: dw / 2, ay: dh / 2, res: 1 });
const bill = (g: CanvasRenderingContext2D, title: string, amt: string, col: string) => {
  g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 400, 520); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 390, 510);
  g.fillStyle = col; g.fillRect(5, 5, 390, 110); g.fillStyle = "#ffffff"; g.font = `900 60px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(title, 200, 62);
  g.fillStyle = "#b0aaa0"; for (let i = 0; i < 5; i++) g.fillRect(40, 150 + i * 38, 220 + (i % 2) * 90, 14);
  g.fillStyle = INK; g.font = `900 30px ${FNT}`; g.fillText("AMOUNT DUE", 200, 380); g.fillStyle = RED; g.font = `900 82px ${FNT}`; g.fillText(amt, 200, 450);
};
const BILLS: [string, string, string][] = [["RENT", "$1,200", "#e8403a"], ["PHONE", "$85", "#3a8aff"], ["POWER", "$140", "#ffb020"], ["CAR", "$310", "#2ea86a"], ["WATER", "$60", "#2ab8d8"], ["CARD", "$540", "#a84ad8"]];

// ---------------------------------------------------------------- the classroom
type Seat = { rig: Rig; desk: THREE.Group; tag: ReturnType<typeof tagCard>; plant: ReturnType<typeof growPlant>; x: number; z: number };
export type Room = { root: THREE.Group; seats: Seat[]; you: Seat; quiet: Seat; teacher: Rig; board: Card; door: THREE.Group };
const ROWS = [-0.9, 0.3, 1.5, 2.7], COLS = [-1.65, -0.55, 0.55, 1.65];
export const classroom = (o: { plants?: boolean; tags?: boolean; wall?: string } = {}): Room => {
  const root = new THREE.Group();
  root.add(backdrop("#8ad0ff", "#fff0d0"));
  const wallM = toon(o.wall ?? "#2fb8a8"), floorM = toon("#d8a868");
  const floor = rbox(9, 0.1, 10, floorM, 0.01); floor.position.set(0, -0.05, 0.5); root.add(floor);
  for (let i = 0; i < 9; i++) { const ln = rbox(0.01, 0.002, 10, toon("#c08e54"), 0.001); ln.position.set(-4 + i, 0.001, 0.5); root.add(ln); }
  const BZ = -2.6;
  const back = rbox(9, 3.4, 0.15, wallM, 0.005); back.position.set(0, 1.7, BZ); root.add(back);
  // left wall with windows (daylight + blue sky), right wall with the door and yellow lockers
  for (const [z0, z1] of [[-2.6, -1.8], [-0.4, 0.4], [2.0, 4.5]]) { const w = rbox(0.15, 3.4, z1 - z0, wallM, 0.005); w.position.set(-3.2, 1.7, (z0 + z1) / 2); root.add(w); }
  for (const [z0, z1] of [[-1.8, -0.4], [0.4, 2.0]]) {
    for (const [y0, y1] of [[0, 0.9], [2.6, 3.4]]) { const w = rbox(0.15, y1 - y0, z1 - z0, wallM, 0.005); w.position.set(-3.2, (y0 + y1) / 2, (z0 + z1) / 2); root.add(w); }
    const fr = rbox(0.1, 1.7, 0.05, toon("#ffffff"), 0.01); fr.position.set(-3.18, 1.75, (z0 + z1) / 2); root.add(fr);
  }
  const rw = rbox(0.15, 3.4, 7.2, wallM, 0.005); rw.position.set(3.2, 1.7, 0.9); root.add(rw);
  const door = new THREE.Group(); door.position.set(3.1, 0, -1.6); root.add(door);
  const dm = rbox(0.06, 2.1, 0.95, toon("#3a6ad8"), 0.01); dm.position.set(0, 1.05, 0.475); door.add(dm);
  for (let i = 0; i < 5; i++) { const lk = rbox(0.3, 1.8, 0.4, toon("#ffcf3a"), 0.01); lk.position.set(3.0, 0.9, 0.2 + i * 0.42); root.add(lk); const ln = rbox(0.02, 0.3, 0.02, toon("#c89a1a"), 0.004); ln.position.set(2.84, 1.5, 0.2 + i * 0.42); root.add(ln); }
  const ceil = rbox(9, 0.1, 10, toon("#f4f0e8"), 0.01); ceil.position.set(0, 3.4, 0.5); root.add(ceil);
  for (const z of [-1, 1.5]) for (const x of [-1.5, 1.5]) { const lt = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.3), glow("#fffaf0", 1.3)); lt.position.set(x, 3.33, z); root.add(lt); }
  // the board
  const frame = rbox(3.6, 1.5, 0.06, toon("#8a5a3a"), 0.01); frame.position.set(0, 1.75, BZ + 0.1); root.add(frame);
  const bd = rbox(3.45, 1.36, 0.04, toon("#1f5a48"), 0.005); bd.position.set(0, 1.75, BZ + 0.13); root.add(bd);
  const board = new Card(3.4, { dw: 1700, dh: 660, ax: 850, ay: 330, res: 0.8 }); board.mesh.position.set(0, 1.75, BZ + 0.155); root.add(board.mesh);
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 24), toon("#ffffff")); clock.rotation.x = Math.PI / 2; clock.position.set(2.2, 2.85, BZ + 0.1); root.add(clock);
  const tdesk = rbox(1.3, 0.75, 0.6, toon("#8a5a3a"), 0.02); tdesk.position.set(-2.0, 0.375, -1.7); root.add(tdesk);
  const bk = books(4); bk.position.set(-2.2, 0.75, -1.7); root.add(bk);
  // students
  const seats: Seat[] = []; let k = 0;
  ROWS.forEach((z, ri) => COLS.forEach((x, ci) => {
    const isYou = ri === 2 && ci === 2, isQuiet = ri === 3 && ci === 3;
    const look = isYou ? YOU : isQuiet ? QUIET : KIDS[(k++ * 3 + ri) % KIDS.length];
    const d = sdesk(); d.position.set(x, 0, z - 0.33); root.add(d);
    const ch = schoolChair(); ch.position.set(x, 0, z + 0.05); ch.rotation.y = Math.PI; root.add(ch);
    const rig = makePerson(look); rig.root.position.set(x, 0, z + 0.05); rig.root.rotation.y = Math.PI; root.add(rig.root);
    const tag = tagCard(); tag.mesh.position.set(x, 2.05, z); tag.mesh.visible = !!o.tags; root.add(tag.mesh);
    const pl = growPlant(); pl.group.position.set(x + 0.22, 0.737, z - 0.45); pl.group.visible = !!o.plants; pl.group.scale.setScalar(0.9); root.add(pl.group);
    seats.push({ rig, desk: d, tag, plant: pl, x, z });
  }));
  const teacher = makePerson(TEACHER); teacher.root.position.set(-0.9, 0, -2.0); root.add(teacher.root);
  // light: bright daylight through the windows
  const sun = new THREE.DirectionalLight("#fff4dc", 2.6); sun.position.set(-6, 5, 1); root.add(sun);
  root.add(new THREE.HemisphereLight("#e8f4ff", "#d8b080", 1.15));
  const fill = new THREE.PointLight("#ffffff", 3, 9, 1.2); fill.position.set(1, 2.8, 3.5); root.add(fill);
  return { root, seats, you: seats[10], quiet: seats[15], teacher, board, door };
};
export const seatPose = (s: Seat, T: number, extra: Partial<Pose> = {}) =>
  s.rig.pose({ T, sit: 1, seat: 0.46, nod: 0.08, look: Math.sin(T * 0.7 + s.x * 3) * 0.15, ...extra });
export const chalk = (g: CanvasRenderingContext2D) => { g.clearRect(0, 0, 1700, 660); g.textAlign = "center"; g.textBaseline = "middle"; g.lineCap = "round"; };

// ================================================================ n01 hook: a stack of real bills slams on your desk
export const hookSet = (T0: number, SLAM: number, T1: number): Set2 => {
  const r = classroom();
  const yd = r.you;
  const stack = new THREE.Group(); yd.desk.add(stack); stack.position.set(0, 0.74, 0);
  for (let i = 0; i < 22; i++) { const p = rbox(0.3, 0.008, 0.38, toon(i % 3 ? "#fbfaf4" : ["#e8403a", "#3a8aff", "#ffb020"][i % 3]), 0.002); p.position.set((hash(i, 1) - 0.5) * 0.03, i * 0.009, (hash(i, 2) - 0.5) * 0.03); p.rotation.y = (hash(i, 3) - 0.5) * 0.2; stack.add(p); }
  const fly = BILLS.concat(BILLS).map(([t, a, c], i) => { const s = sheet(0.26, 400, 520); s.draw("b", (g) => bill(g, t, a, c)); r.root.add(s.mesh); return { s, i }; });
  const top = sheet(0.24, 400, 520); top.draw("top", (g) => bill(g, "RENT", "$1,200", "#e8403a")); top.mesh.rotation.x = -Math.PI / 2; top.mesh.position.set(0, 0.95, 0); yd.desk.add(top.mesh);
  return {
    root: r.root, light: "day", bg: "#8ad0ff",
    update: (t, T) => {
      const s = ease(ramp(T, SLAM - 0.35, SLAM));
      stack.position.y = 0.74 + (1 - s) * 0.8; stack.visible = T > SLAM - 0.4; top.mesh.position.y = stack.position.y + 0.21; top.mesh.visible = stack.visible;
      r.seats.forEach((st, i) => seatPose(st, T, st === yd ? { face: T > SLAM ? "shock" : "flat", nod: 0.3, lean: T > SLAM ? -0.15 : 0 } : { look: (st.x - yd.x) * -0.3, face: T > SLAM + 0.2 ? "shock" : "smile" }));
      r.teacher.root.position.set(yd.x - 0.55, 0, yd.z - 0.75); r.teacher.root.rotation.y = 0.6;
      r.teacher.pose({ T, point: ease(ramp(T, SLAM + 0.3, SLAM + 0.7)), talk: 1, face: "grin", nod: 0.15 });
      fly.forEach(({ s: c, i }) => {
        const k = Math.max(0, T - SLAM), a = (i / fly.length) * Math.PI * 2 + hash(i, 4);
        c.mesh.visible = k > 0 && k < 3;
        const sp = 0.9 + hash(i, 5) * 0.8;
        c.mesh.position.set(yd.x + Math.cos(a) * sp * k * 0.9, 0.95 + sp * 2.2 * k - 1.3 * k * k + Math.sin(T * 3 + i) * 0.05, yd.z - 0.33 + Math.sin(a) * sp * k * 0.9);
        c.mesh.rotation.set(T * (1 + hash(i, 6)) * 3, T * 2 + i, T * 1.3);
      });
      const c = T < SLAM - 0.1
        ? camLerp(cam([yd.x + 0.9, 1.35, yd.z + 1.1], [yd.x, 0.9, yd.z - 0.3], 40, 1.4), cam([yd.x + 0.6, 1.15, yd.z + 0.7], [yd.x, 0.95, yd.z - 0.35], 42, 1.0), ease(ramp(T, T0, SLAM)))
        : camLerp(cam([yd.x + 0.35, 0.92, yd.z - 1.0], [yd.x, 1.05, yd.z - 0.1], 50, 0.7, 3), cam([yd.x + 0.25, 0.95, yd.z - 0.85], [yd.x, 1.1, yd.z], 50, 0.6, 3), ease(ramp(T, SLAM, T1)));
      return shake(c, T, SLAM, 0.05, 0.4);
    },
  };
};

// ================================================================ n02 the board: algebra crossed out -> RENT / TAXES / SCAMS
export const boardSet = (T0: number, CROSS: number, T1: number): Set2 => {
  const r = classroom();
  return {
    root: r.root, light: "day", bg: "#8ad0ff",
    update: (t, T) => {
      const x1 = ramp(T, CROSS - 0.2, CROSS + 0.2), w = ramp(T, CROSS + 0.3, T1 - 0.4);
      r.board.draw(`${fq(T)}`, (g) => {
        chalk(g); g.fillStyle = "#e8f4ec"; g.strokeStyle = "#e8f4ec";
        g.font = `800 70px ${FNT}`; g.globalAlpha = 0.9; g.fillText("ALGEBRA", 560, 140); g.fillText("POEMS", 1140, 140);
        g.globalAlpha = 1; g.strokeStyle = RED; g.lineWidth = 20;
        for (const x of [560, 1140]) { g.beginPath(); g.moveTo(x - 200, 150); g.lineTo(x - 200 + 400 * x1, 130); g.stroke(); }
        const items: [string, string][] = [["RENT", GOLD], ["TAXES", GOLD], ["DON'T GET SCAMMED", "#7affb0"]];
        g.font = `900 92px ${FNT}`;
        items.forEach(([s, col], i) => { const k = ramp(w, i / 3, (i + 1) / 3); if (k <= 0) return; g.fillStyle = col; g.globalAlpha = k; g.save(); g.translate(850, 280 + i * 130); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.fillText(s, 0, 0); g.restore(); });
        g.globalAlpha = 1;
      });
      r.seats.forEach((st) => seatPose(st, T, { look: 0, nod: -0.05, face: T > CROSS ? "grin" : "flat" }));
      r.teacher.root.position.set(1.85, 0, -2.0); r.teacher.root.rotation.y = -0.4; r.teacher.pose({ T, point: 1, talk: 1, face: "grin" });
      const MID = (T0 + T1) / 2; // hook rule: a new shot every <= 3 s
      return T < MID
        ? camLerp(cam([0.3, 1.5, 2.9], [0, 1.3, -2.6], 46, 5.4), cam([0.2, 1.52, 2.4], [0, 1.3, -2.6], 46, 5.0), ease(ramp(T, T0, MID)))
        : camLerp(cam([-1.1, 1.45, 0.4], [0.1, 1.55, -2.6], 44, 3.2), cam([-0.9, 1.5, -0.1], [0.1, 1.55, -2.6], 44, 2.7), ease(ramp(T, MID, T1)));
    },
  };
};

// ================================================================ n03 the loop: one kid in the back, the principal at the door
export const quietSet = (T0: number, MID: number, T1: number): Set2 => {
  const r = classroom();
  const pr = makePerson(PRINCIPAL); r.root.add(pr.root);
  const q = r.quiet; q.tag.mesh.visible = true;
  const halo = new THREE.PointLight("#ffd86a", 0, 2.5, 1.5); halo.position.set(q.x, 2.2, q.z); r.root.add(halo);
  return {
    root: r.root, light: "day", bg: "#8ad0ff",
    update: (t, T) => {
      r.seats.forEach((st) => seatPose(st, T, st === q ? { nod: 0.25, type: 0.8, face: "flat" } : { look: 0 }));
      r.teacher.pose({ T, talk: 1 });
      pr.root.position.set(2.6, 0, -1.2 + 0.4 * ease(ramp(T, MID, T1))); pr.root.rotation.y = -1.9; pr.pose({ T, face: "flat", walk: T * 0.6, walkAmt: 0.3 * ramp(T, MID, T1) });
      const k = ease(ramp(T, MID - 0.2, MID + 0.4));
      q.tag.draw(k < 1 ? 0 : 1, GOLD, 0, k < 0.5 ? "?" : "$$$$$$");
      q.tag.mesh.scale.setScalar(0.2 + 0.8 * k); halo.intensity = 2 * k;
      const c = T < MID
        ? camLerp(cam([-0.4, 1.7, -1.6], [q.x, 1.1, q.z], 40, 4.6), cam([0.2, 1.6, -0.6], [q.x, 1.2, q.z], 36, 3.6), ease(ramp(T, T0, MID)))
        : camLerp(cam([q.x - 0.35, 1.35, q.z - 1.05], [q.x, 1.45, q.z], 44, 1.1), cam([q.x - 0.25, 1.3, q.z - 0.85], [q.x, 1.5, q.z], 46, 0.9), ease(ramp(T, MID, T1)));
      bb(q.tag.mesh, c); return c;
    },
  };
};

// ================================================================ n04 Money: the first paycheck, taxes eat a third
export const payCheckSet = (T0: number, EAT: number, SHOCK: number, T1: number): Set2 => {
  const r = classroom({ wall: "#3ab878" });
  const yd = r.you;
  const pc = sheet(0.5, 900, 420); pc.mesh.rotation.x = -1.05; pc.mesh.position.set(0, 0.8, -0.05); yd.desk.add(pc.mesh);
  return {
    root: r.root, light: "day", bg: "#8ad0ff",
    update: (t, T) => {
      const e = ease(ramp(T, EAT, EAT + 0.9)), amt = 1500 - 500 * e;
      pc.draw(`${Math.round(amt)}`, (g) => {
        g.fillStyle = "#e8f8ee"; g.fillRect(0, 0, 900, 420); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 890, 410);
        g.fillStyle = "#2ea86a"; g.fillRect(5, 5, 890, 80); g.fillStyle = "#fff"; g.font = `900 48px ${FNT}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("PAYCHECK", 30, 46);
        g.fillStyle = INK; g.font = `800 34px ${FNT}`; g.fillText("Pay to: YOU", 40, 140);
        g.textAlign = "right"; g.fillStyle = e > 0 ? RED : INK; g.font = `900 120px ${FNT}`; g.fillText("$" + Math.round(amt).toLocaleString("en-US"), 860, 270);
        if (e > 0) { g.save(); g.translate(260, 330); g.rotate(-0.12); g.globalAlpha = Math.min(1, e * 2); g.fillStyle = RED; g.font = `900 64px ${FNT}`; g.textAlign = "center"; g.fillText("- TAXES", 0, 0); g.restore(); }
        // bite marks eat the right edge
        g.fillStyle = "#2fb8a8"; for (let i = 0; i < 6; i++) { const rr = 70 * e; g.beginPath(); g.arc(900, 40 + i * 70, rr, 0, Math.PI * 2); g.fill(); }
      });
      r.seats.forEach((st) => seatPose(st, T, { face: T > SHOCK ? "shock" : "smile", lean: T > SHOCK ? -0.12 : 0, armsUp: st !== yd && T > SHOCK ? 0.35 * ramp(T, SHOCK, SHOCK + 0.3) : 0, look: T > SHOCK ? (st.x - yd.x) * 0.15 : 0 }));
      r.teacher.pose({ T, talk: 1, face: "grin" });
      const c = T < SHOCK
        ? camLerp(cam([yd.x + 0.05, 2.25, yd.z + 0.1], [yd.x, 0.75, yd.z - 0.4], 44, 1.5, 3), cam([yd.x + 0.02, 2.1, yd.z], [yd.x, 0.75, yd.z - 0.4], 44, 1.4, 3), ease(ramp(T, T0, SHOCK)))
        : camLerp(cam([0.0, 1.5, -2.1], [0.4, 1.0, 1.5], 46, 3.0), cam([0.0, 1.45, -1.8], [0.4, 1.0, 1.5], 46, 2.8), ease(ramp(T, SHOCK, T1)));
      return shake(c, T, SHOCK, 0.03, 0.3);
    },
  };
};

// ================================================================ n05 Cooking: burn it, that's your lunch
export const cookSet = (T0: number, BURN: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#ffd8a8", "#fff4e0"));
  const floor = rbox(8, 0.1, 8, toon("#f0f0f0"), 0.01); floor.position.y = -0.05; root.add(floor);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) { const t = rbox(1, 0.004, 1, toon("#e8403a"), 0.001); t.position.set(-3.5 + i, 0.002, -3.5 + j); root.add(t); }
  const wall = rbox(8, 3.2, 0.15, toon("#ffb84a"), 0.005); wall.position.set(0, 1.6, -1.6); root.add(wall);
  for (let i = 0; i < 6; i++) { const tile = rbox(7.6, 0.02, 0.02, toon("#e89a2a"), 0.002); tile.position.set(0, 1.0 + i * 0.25, -1.52); root.add(tile); }
  const counter = rbox(3.2, 0.9, 0.7, toon("#f4f4f4"), 0.02); counter.position.set(0, 0.45, -0.9); root.add(counter);
  const top = rbox(3.3, 0.05, 0.75, toon("#3a3e48"), 0.01); top.position.set(0, 0.925, -0.9); root.add(top);
  const burner = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.015, 8, 24), glow("#ff5a1a", 1.6)); burner.rotation.x = Math.PI / 2; burner.position.set(0.3, 0.955, -0.85); root.add(burner);
  const pan = new THREE.Group(); pan.position.set(0.3, 0.97, -0.85); root.add(pan);
  const pb = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.05, 24), toon("#2a2a30")); pb.position.y = 0.025; pan.add(pb);
  const hd = rbox(0.3, 0.025, 0.04, toon("#2a2a30"), 0.01); hd.position.set(0.3, 0.05, 0); pan.add(hd);
  const food = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 20), toon("#f0c060")); food.position.y = 0.06; pan.add(food);
  const flames: THREE.Mesh[] = []; for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.18, 8), glow(i % 2 ? "#ffb020" : "#ff4a1a", 2.2)); pan.add(f); flames.push(f); }
  const smoke: THREE.Mesh[] = []; for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshToonMaterial({ color: "#5a5a62", transparent: true, opacity: 0.7 })); root.add(s); smoke.push(s); }
  const you = makePerson(YOU); you.root.position.set(0.25, 0, -0.25); you.root.rotation.y = Math.PI; root.add(you.root);
  const kid = makePerson(KIDS[2]); kid.root.position.set(-0.9, 0, -0.3); kid.root.rotation.y = Math.PI + 0.3; root.add(kid.root);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.02, 24), toon("#ffffff")); plate.position.set(-0.4, 0.96, -0.8); root.add(plate);
  const sign = new Card(1.2, { dw: 900, dh: 260, ax: 450, ay: 130, res: 1 }); sign.mesh.position.set(0, 2.25, -1.5); root.add(sign.mesh);
  sign.draw("s", (g) => { g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(10, 10, 880, 240, 30); g.fill(); g.stroke(); g.fillStyle = RED; g.font = `900 92px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BURN IT = LUNCH", 450, 135); });
  const d = new THREE.DirectionalLight("#fff0d8", 2.4); d.position.set(2, 4, 4); root.add(d); root.add(new THREE.HemisphereLight("#fff4e0", "#d8a070", 1.1));
  const fireL = new THREE.PointLight("#ff7a2a", 0, 3, 1.4); fireL.position.set(0.3, 1.2, -0.7); root.add(fireL);
  return {
    root, light: "day", bg: "#ffd8a8",
    update: (t, T) => {
      const b = ramp(T, BURN - 0.3, BURN + 0.3);
      (food.material as THREE.MeshToonMaterial).color.set(b > 0.5 ? "#1a1416" : "#f0c060");
      flames.forEach((f, i) => { const a = (i / 9) * Math.PI * 2; f.position.set(Math.sin(a) * 0.12, 0.12 + Math.sin(T * 20 + i) * 0.02, Math.cos(a) * 0.12); f.scale.setScalar(b * (0.8 + 0.4 * Math.sin(T * 25 + i * 2))); });
      fireL.intensity = 3 * b;
      smoke.forEach((s, i) => { const k = ((T * 0.6 + i / 14) % 1); s.visible = b > 0; s.position.set(0.3 + Math.sin(i * 3 + T) * 0.15 * k, 1.05 + k * 1.6, -0.85 + Math.cos(i * 2) * 0.1 * k); s.scale.setScalar(0.5 + k * 2.2); (s.material as THREE.MeshToonMaterial).opacity = 0.7 * (1 - k) * b; });
      you.pose({ T, reach: 0.8 * (1 - b), face: b > 0.5 ? "shock" : "flat", lean: b > 0.5 ? -0.1 : 0.05, armsUp: b > 0.6 ? 0.25 : 0 });
      kid.pose({ T, face: b > 0.5 ? "grin" : "smile", point: b > 0.6 ? 1 : 0, look: 0.4 });
      return camLerp(cam([1.3, 1.6, -1.4], [0.25, 1.2, -0.4], 46, 1.4), cam([1.1, 1.5, -1.35], [0.25, 1.2, -0.4], 46, 1.2), ease(ramp(T, T0, T1)));
    },
  };
};

// ================================================================ n06 Car class: change a flat, in the rain, under ten minutes
export const carSet = (T0: number, T1: number): Set2 => {
  const root = new THREE.Group(); root.add(backdrop("#5a6a8a", "#9aa8c0"));
  const lot = rbox(30, 0.1, 30, toon("#4a4e58"), 0.01); lot.position.y = -0.05; root.add(lot);
  for (let i = -4; i <= 4; i++) { const l = rbox(0.08, 0.005, 2.4, toon("#f4f0d8"), 0.002); l.position.set(i * 2.6, 0.003, -2); root.add(l); }
  const car = new THREE.Group(); car.position.set(0, 0, -1.8); root.add(car);
  const body = rbox(1.8, 0.55, 3.8, toon("#ff3a5a"), 0.18); body.position.y = 0.6; car.add(body);
  const cab = rbox(1.6, 0.5, 2.0, toon("#ff3a5a"), 0.2); cab.position.set(0, 1.08, -0.2); car.add(cab);
  const glass = rbox(1.62, 0.38, 1.8, toon("#8ac8f0"), 0.15); glass.position.set(0, 1.1, -0.2); car.add(glass);
  const wheels: THREE.Mesh[] = [];
  for (const [x, z] of [[-0.9, 1.2], [0.9, 1.2], [-0.9, -1.25], [0.9, -1.25]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 24), toon("#1a1a1e")); w.rotation.z = Math.PI / 2; w.position.set(x, 0.33, z); car.add(w); const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.25, 16), toon("#c8c8d0")); hub.rotation.z = Math.PI / 2; hub.position.copy(w.position); car.add(hub); wheels.push(w); }
  const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 24), toon("#1a1a1e")); root.add(spare);
  const you = makePerson(YOU); root.add(you.root);
  const timer = new Card(1.0, { dw: 700, dh: 260, ax: 350, ay: 130, res: 1 }); timer.mesh.position.set(0.9, 2.3, -1.0); root.add(timer.mesh);
  const rain: THREE.Mesh[] = []; const rm = glow("#c8d8ff", 1.0);
  for (let i = 0; i < 260; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.28, 0.006), rm); root.add(d); rain.push(d); }
  const d = new THREE.DirectionalLight("#c8d8ff", 1.6); d.position.set(-3, 5, 4); root.add(d); root.add(new THREE.HemisphereLight("#9ab0d8", "#3a3e48", 1.1));
  return {
    root, light: "day", bg: "#5a6a8a", fog: new THREE.Fog("#7a88a4", 8, 40),
    update: (t, T) => {
      const k = ramp(T, T0, T1);
      wheels[1].scale.set(1, 1, 1); wheels[1].visible = k < 0.6; spare.visible = true;
      spare.rotation.z = Math.PI / 2; spare.position.set(k < 0.6 ? 1.6 : 0.9, 0.33, -1.8 + 1.2 + (k < 0.6 ? 0.6 : 0)); (wheels[1].scale as THREE.Vector3).set(1, 1, 0.75);
      you.root.position.set(1.55, -0.35, -0.55); you.root.rotation.y = -1.9;
      you.pose({ T, sit: 0.7, seat: 0.3, reach: 1, type: 0.5 + 0.5 * Math.sin(T * 6), face: "flat", nod: 0.2, lean: 0.25 });
      const left = 600 - (T - T0) * 37; const mm = Math.floor(left / 60), ss = Math.floor(left % 60);
      timer.draw(`${mm}:${ss}`, (g) => { g.clearRect(0, 0, 700, 260); g.fillStyle = INK; g.beginPath(); g.roundRect(10, 10, 680, 240, 30); g.fill(); g.fillStyle = left < 400 ? RED : "#ffcf3a"; g.font = `900 170px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`${mm}:${String(ss).padStart(2, "0")}`, 350, 140); });
      rain.forEach((r, i) => { const y = 4 - (((T * 9 + hash(i, 1) * 4) % 4)); r.position.set((hash(i, 2) - 0.5) * 6 + 1, y, (hash(i, 3) - 0.5) * 6); });
      const c = camLerp(cam([2.3, 1.3, 1.1], [1.2, 0.6, -0.6], 46, 2.0), cam([2.0, 1.1, 0.8], [1.2, 0.6, -0.6], 46, 1.7), ease(k));
      bb(timer.mesh, c); return c;
    },
  };
};

// ================================================================ n07 the refund call: forty minutes of hold music
export const holdSet = (T0: number, T1: number): Set2 => {
  const r = classroom({ wall: "#7a5ad8" });
  const yd = r.you;
  const phone = rbox(0.075, 0.15, 0.012, toon("#1a1a1e"), 0.01); r.you.rig.hand.add(phone); phone.position.set(0.02, -0.06, 0.04);
  const notes = Array.from({ length: 10 }, (_, i) => { const c = new Card(0.16, { dw: 120, dh: 160, ax: 60, ay: 80, res: 1 }); c.draw("n", (g) => { g.fillStyle = i % 2 ? GOLD : "#7affe0"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(40, 125, 30, 22, -0.4, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillRect(62, 20, 10, 105); g.strokeRect(62, 20, 10, 105); g.fillRect(62, 20, 45, 16); }); r.root.add(c.mesh); return c; });
  const clock = new Card(0.7, { dw: 500, dh: 500, ax: 250, ay: 250, res: 1 }); clock.mesh.position.set(yd.x - 0.5, 2.1, yd.z - 0.6); r.root.add(clock.mesh);
  return {
    root: r.root, light: "day", bg: "#8ad0ff",
    update: (t, T) => {
      const k = ramp(T, T0, T1), mins = Math.floor(1 + 39 * k);
      clock.draw(`${mins}`, (g) => {
        g.clearRect(0, 0, 500, 500); g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.arc(250, 250, 230, 0, Math.PI * 2); g.fill(); g.stroke();
        g.save(); g.translate(250, 250); g.rotate(k * Math.PI * 2 * 40 / 60); g.fillStyle = INK; g.fillRect(-7, -190, 14, 190); g.restore();
        g.fillStyle = RED; g.font = `900 92px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`${mins} MIN`, 250, 350);
      });
      r.seats.forEach((st) => seatPose(st, T, st === yd ? { reach: 0, armsUp: 0, cupUp: 0, nod: 0.25 + 0.15 * k, tilt: 0.5 * k, face: "flat", point: 0 } : { look: 0 }));
      yd.rig.pose({ T, sit: 1, seat: 0.46, nod: 0.1 + 0.3 * k, tilt: 0.4 * k, face: "flat", reach: 0 });
      // hold the phone to the ear: bend the right arm up by hand (pose has no "phone" option)
      notes.forEach((c, i) => { const q = ((T * 0.5 + i / 10) % 1); c.mesh.position.set(yd.x - 0.2 + Math.sin(i * 2.3 + q * 4) * 0.3, 1.3 + q * 1.1, yd.z - 0.2); c.mesh.scale.setScalar(Math.sin(q * Math.PI)); });
      const c = camLerp(cam([yd.x - 0.45, 1.3, yd.z - 1.0], [yd.x, 1.25, yd.z], 44, 1.0), cam([yd.x - 0.3, 1.28, yd.z - 0.8], [yd.x, 1.28, yd.z], 44, 0.85), ease(k));
      notes.forEach((n) => bb(n.mesh, c)); bb(clock.mesh, c); return c;
    },
  };
};

// ================================================================ n08 the plants: keep it alive or repeat the grade
export const plantSet = (T0: number, WARN: number, T1: number): Set2 => {
  const r = classroom({ plants: true });
  return {
    root: r.root, light: "day", bg: "#8ad0ff",
    update: (t, T) => {
      const g = ease(ramp(T, T0, T0 + 1.2));
      r.seats.forEach((st, i) => { st.plant.set(0.3 + 0.7 * ramp(T, T0 + i * 0.05, T0 + 0.8 + i * 0.05), T); seatPose(st, T, { face: T > WARN ? "shock" : "smile", nod: 0.2 }); });
      r.board.draw(`${T > WARN ? 1 : 0}`, (gg) => { chalk(gg); gg.fillStyle = "#e8f4ec"; gg.font = `900 120px ${FNT}`; gg.fillText("KEEP IT ALIVE", 850, 230); if (T > WARN) { gg.fillStyle = RED; gg.font = `900 96px ${FNT}`; gg.fillText("...OR REPEAT THE GRADE", 850, 440); } });
      r.teacher.root.position.set(2.1, 0, -2.0); r.teacher.root.rotation.y = -0.4; r.teacher.pose({ T, armsUp: 0.4 * g, talk: 1, face: "grin" });
      const c = T < WARN
        ? camLerp(cam([r.you.x + 0.55, 0.95, r.you.z - 0.85], [r.you.x + 0.22, 0.85, r.you.z - 0.45], 40, 0.5, 3), cam([r.you.x + 0.4, 1.0, r.you.z - 0.75], [r.you.x + 0.22, 0.88, r.you.z - 0.45], 40, 0.4, 3), ease(ramp(T, T0, WARN)))
        : camLerp(cam([0.5, 1.6, 3.6], [0, 1.4, -2.6], 44, 5), cam([0.4, 1.6, 2.8], [0, 1.5, -2.6], 44, 4.5), ease(ramp(T, WARN, T1)));
      return shake(c, T, WARN, 0.03, 0.3);
    },
  };
};

// ================================================================ n09 + n10: no grades, a bank account over every head. Smart grows, dumb shrinks.
export const accountSet = (T0: number, POP: number, SPLIT: number, T1: number): Set2 => {
  const r = classroom({ plants: true, tags: true });
  const card = new Card(0.5, { dw: 400, dh: 520, ax: 200, ay: 260, res: 1 }); r.root.add(card.mesh);
  return {
    root: r.root, light: "day", bg: "#8ad0ff",
    update: (t, T) => {
      const p = ease(ramp(T, POP - 0.1, POP + 0.4));
      // the report card rips in half, then every head gets a balance
      card.draw(`${p > 0 ? 1 : 0}`, (g) => { g.clearRect(0, 0, 400, 520); if (p > 0) return; g.fillStyle = "#fbfaf4"; g.strokeStyle = INK; g.lineWidth = 10; g.fillRect(5, 5, 390, 510); g.strokeRect(5, 5, 390, 510); g.fillStyle = INK; g.font = `900 52px ${FNT}`; g.textAlign = "center"; g.fillText("REPORT CARD", 200, 70); g.fillStyle = RED; g.font = `900 220px ${FNT}`; g.fillText("A+", 200, 330); });
      card.mesh.position.set(r.you.x, 1.45, r.you.z - 0.7); card.mesh.visible = p === 0;
      r.seats.forEach((st, i) => {
        st.plant.set(1, T);
        const dir = i % 2 ? 1 : -1, s = ramp(T, SPLIT, T1);
        const n = 100 * (1 + (dir > 0 ? 1.5 : -0.8) * s * (0.5 + hash(i, 3)));
        st.tag.mesh.visible = p > 0; st.tag.mesh.scale.setScalar(1.1 * p * (0.9 + 0.1 * Math.sin(T * 4 + i)));
        st.tag.draw(n, T < SPLIT ? INK : dir > 0 ? GREEN : RED, T < SPLIT ? 0 : dir);
        seatPose(st, T, { armsUp: T > SPLIT && dir > 0 ? 0.6 * ramp(T, SPLIT, SPLIT + 0.4) : 0, face: T > SPLIT ? (dir > 0 ? "grin" : "shock") : "smile", look: 0.2 * Math.sin(T + i) });
      });
      const c = T < POP
        ? cam([r.you.x + 0.1, 1.5, r.you.z - 1.5], [r.you.x, 1.4, r.you.z - 0.7], 42, 0.8, 3)
        : camLerp(cam([0, 2.7, -2.4], [0, 1.3, 1.4], 58, 3.8), cam([0, 2.6, -2.2], [0, 1.35, 1.5], 58, 3.6), ease(ramp(T, POP, T1)));
      r.seats.forEach((st) => bb(st.tag.mesh, c));
      return shake(c, T, POP, 0.04, 0.3);
    },
  };
};

// ================================================================ n11 sneakers: by October half the class is broke
export const sneakerSet = (T0: number, BROKE: number, T1: number): Set2 => {
  const r = classroom({ plants: true, tags: true, wall: "#ff8a4a" });
  const boxes = r.seats.map((st, i) => { const g = new THREE.Group(); const b = rbox(0.34, 0.14, 0.22, toon(["#ff3a4a", "#3a8aff", "#ffcf3a"][i % 3]), 0.01); b.position.y = 0.07; g.add(b); const lid = rbox(0.36, 0.03, 0.24, toon("#ffffff"), 0.008); lid.position.y = 0.15; g.add(lid); g.position.set(st.x - 0.1, 0.74, st.z - 0.35); g.visible = i % 2 === 0 && i !== 10 && i !== 15; r.root.add(g); return g; });
  const cal = new Card(0.7, { dw: 400, dh: 300, ax: 200, ay: 150, res: 1 }); cal.mesh.position.set(-1.9, 2.4, -2.5); r.root.add(cal.mesh);
  cal.draw("oct", (g) => { g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(5, 5, 390, 290, 20); g.fill(); g.stroke(); g.fillStyle = RED; g.fillRect(5, 5, 390, 80); g.fillStyle = INK; g.font = `900 86px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("OCT", 200, 190); });
  return {
    root: r.root, light: "day", bg: "#8ad0ff",
    update: (t, T) => {
      const b = ramp(T, BROKE - 0.6, BROKE + 0.3);
      r.seats.forEach((st, i) => {
        const broke = boxes[i].visible; st.plant.set(broke ? 1 - 0.5 * b : 1, T);
        st.tag.mesh.visible = true; st.tag.draw(broke ? 250 * (1 - b) : 100 + 40 * b, broke ? RED : INK, broke ? -1 : 0);
        seatPose(st, T, { face: broke ? (b > 0.7 ? "shock" : "grin") : "smile", armsUp: broke && b < 0.5 ? 0.5 : 0, lean: broke && b > 0.7 ? 0.3 : 0, nod: broke && b > 0.7 ? 0.4 : 0.1 });
        boxes[i].rotation.y = Math.sin(T * 2 + i) * 0.1;
      });
      const c = camLerp(cam([-2.4, 1.9, 3.8], [0.3, 0.9, 0.6], 46, 4), cam([-1.8, 1.7, 3.0], [0.3, 1.0, 0.6], 46, 3.4), ease(ramp(T, T0, T1)));
      r.seats.forEach((st) => bb(st.tag.mesh, c)); return c;
    },
  };
};

// ================================================================ n12 the quiet kid invests every week
export const investSet = (T0: number, T1: number): Set2 => {
  const r = classroom({ plants: true, tags: true });
  const q = r.quiet;
  const ph = new Card(0.2, { dw: 300, dh: 560, ax: 150, ay: 280, res: 1 }); ph.mesh.position.set(q.x, 0.95, q.z - 0.15); ph.mesh.rotation.x = -0.9; ph.mesh.rotation.y = Math.PI; r.root.add(ph.mesh);
  return {
    root: r.root, light: "day", bg: "#8ad0ff",
    update: (t, T) => {
      const k = ramp(T, T0, T1);
      ph.draw(`${fq(T)}`, (g) => {
        g.fillStyle = "#101820"; g.beginPath(); g.roundRect(0, 0, 300, 560, 36); g.fill();
        g.strokeStyle = GREEN; g.lineWidth = 12; g.beginPath(); for (let i = 0; i <= 30; i++) { const x = 20 + i * 8.7, y = 470 - i * 12 * k - Math.sin(i * 1.3) * 18; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
        g.fillStyle = GREEN; g.font = `900 64px ${FNT}`; g.textAlign = "center"; g.fillText("+" + Math.round(4 + 120 * k) + "%", 150, 90);
      });
      r.seats.forEach((st, i) => { st.plant.set(st === q ? 1 + 0.6 * k : 1, T); st.tag.mesh.visible = st === q; seatPose(st, T, st === q ? { nod: 0.35, type: 0.5, face: "flat" } : {}); });
      q.tag.draw(100 + 1900 * k * k, GREEN, 1);
      const c = camLerp(cam([q.x - 0.3, 1.32, q.z - 0.95], [q.x, 1.2, q.z - 0.1], 44, 0.9), cam([q.x - 0.2, 1.28, q.z - 0.8], [q.x, 1.2, q.z - 0.15], 46, 0.75), ease(k));
      bb(q.tag.mesh, c); return c;
    },
  };
};

// ================================================================ n13 the final exam: "you just won a free iPhone"... half the school clicks
export const scamSet = (T0: number, TEXT: number, CLICK: number, T1: number): Set2 => {
  const r = classroom({ plants: true, tags: true, wall: "#e84a7a" });
  const phones = r.seats.map((st) => { const c = new Card(0.26, { dw: 300, dh: 560, ax: 150, ay: 280, res: 0.8 }); c.mesh.position.set(st.x, 1.25, st.z - 0.35); r.root.add(c.mesh); return c; });
  const alarm = new THREE.PointLight("#ff2a3a", 0, 12, 1); alarm.position.set(0, 3, 0.5); r.root.add(alarm);
  return {
    root: r.root, light: "day", bg: "#8ad0ff",
    update: (t, T) => {
      const tx = ramp(T, TEXT - 0.1, TEXT + 0.2), cl = T > CLICK;
      r.seats.forEach((st, i) => {
        const fool = i % 2 === 1 && st !== r.quiet && st !== r.you;
        phones[i].draw(`${tx > 0 ? 1 : 0}${cl && fool ? 1 : 0}`, (g) => {
          g.fillStyle = "#101820"; g.beginPath(); g.roundRect(0, 0, 300, 560, 36); g.fill();
          if (tx <= 0) return;
          if (cl && fool) { g.fillStyle = RED; g.fillRect(20, 60, 260, 440); g.fillStyle = "#fff"; g.font = `900 54px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SCAMMED", 150, 280); return; }
          g.fillStyle = "#3ad86a"; g.beginPath(); g.roundRect(20, 90, 260, 260, 26); g.fill();
          g.fillStyle = "#fff"; g.font = `900 40px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("YOU WON A", 150, 160); g.fillText("FREE", 150, 215); g.fillText("iPHONE!", 150, 270);
          g.fillStyle = "#3a8aff"; g.beginPath(); g.roundRect(60, 400, 180, 70, 20); g.fill(); g.fillStyle = "#fff"; g.font = `900 36px ${FNT}`; g.fillText("CLAIM", 150, 436);
        });
        phones[i].mesh.visible = tx > 0;
        st.tag.mesh.visible = true; st.tag.draw(cl && fool ? 0 : 300 + 100 * hash(i, 2), cl && fool ? RED : INK, cl && fool ? -1 : 0);
        seatPose(st, T, { reach: tx * 0.7, face: cl && fool ? "shock" : "flat", armsUp: cl && fool ? 0.5 * ramp(T, CLICK, CLICK + 0.3) : 0 });
      });
      alarm.intensity = cl ? 3 * (0.5 + 0.5 * Math.sin(T * 14)) : 0;
      const c = T < CLICK
        ? camLerp(cam([0.6, 1.4, 4.2], [0.3, 1.1, 0.4], 44, 4), cam([0.5, 1.35, 3.3], [0.3, 1.15, 0.4], 44, 3.2), ease(ramp(T, T0, CLICK)))
        : camLerp(cam([0, 2.4, -2.1], [0.2, 1.1, 1.4], 52, 3.4), cam([0, 2.2, -1.7], [0.2, 1.1, 1.4], 52, 3.0), ease(ramp(T, CLICK, T1)));
      phones.forEach((p) => bb(p.mesh, c)); r.seats.forEach((st) => bb(st.tag.mesh, c));
      return shake(c, T, CLICK, 0.05, 0.4);
    },
  };
};

// ---------------------------------------------------------------- graduation stage (n14, n15, n16)
const stage = () => {
  const root = new THREE.Group(); root.add(backdrop("#3a8aff", "#ffd8a8"));
  const floor = rbox(30, 0.1, 30, toon("#5ab85a"), 0.01); floor.position.y = -0.05; root.add(floor);
  const st = rbox(7, 0.6, 3, toon("#a86a3a"), 0.02); st.position.set(0, 0.3, -2.5); root.add(st);
  const banner = new Card(5, { dw: 1600, dh: 300, ax: 800, ay: 150, res: 0.8 }); banner.mesh.position.set(0, 3.4, -3.8); root.add(banner.mesh);
  banner.draw("b", (g) => { g.fillStyle = "#c8203a"; g.beginPath(); g.roundRect(0, 0, 1600, 300, 30); g.fill(); g.fillStyle = "#ffffff"; g.font = `900 170px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CLASS OF REAL LIFE", 800, 160); });
  for (const s of [-1, 1]) { const p = rbox(0.3, 4, 0.3, toon("#f4f0e8"), 0.02); p.position.set(s * 3.2, 2, -3.8); root.add(p); }
  const d = new THREE.DirectionalLight("#fff0d0", 2.6); d.position.set(3, 6, 5); root.add(d); root.add(new THREE.HemisphereLight("#dcecff", "#8ac870", 1.1));
  return root;
};
const gradLook = (L: Look): Look => ({ ...L, top: "#2a4ad8", jacket: "#2a4ad8", hood: false });
const capHat = (r: Rig) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 16), toon("#1a1a2a")); g.add(b); const t = rbox(0.3, 0.02, 0.3, toon("#1a1a2a"), 0.004); t.position.y = 0.04; g.add(t); const tas = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.1, 0.01), toon(GOLD)); tas.position.set(0.13, -0.01, 0.1); g.add(tas); g.position.y = 0.2; r.head.add(g); return g; };

export const gradSet = (T0: number, TOSS: number, T1: number): Set2 => {
  const root = stage();
  const kids = Array.from({ length: 12 }, (_, i) => { const L = gradLook(i === 5 ? YOU : KIDS[i % KIDS.length]); const r = makePerson(L); r.root.position.set(-2.75 + (i % 6) * 1.1, 0, 0.4 + Math.floor(i / 6) * 1.2); r.root.rotation.y = (hash(i, 1) - 0.5) * 0.3; root.add(r.root); return { r, hat: capHat(r), i }; });
  const props = new THREE.Group(); root.add(props);
  const icons: [string, string][] = [["COOK", "#ffb020"], ["FIX", "#3a8aff"], ["TAXES", GREEN]];
  const tiles = icons.map(([e, col], j) => { const c = new Card(0.8, { dw: 400, dh: 400, ax: 200, ay: 200, res: 1 }); c.draw("t", (g) => { g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.roundRect(10, 10, 380, 380, 60); g.fill(); g.stroke(); g.fillStyle = "#ffffff"; g.font = `900 ${e.length > 4 ? 100 : 120}px ${FNT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(e, 200, 210); g.strokeStyle = "#ffffff"; g.lineWidth = 30; g.lineCap = "round"; g.beginPath(); g.moveTo(140, 300); g.lineTo(185, 345); g.lineTo(265, 260); g.stroke(); }); props.add(c.mesh); return { c, j }; });
  return {
    root, light: "day", bg: "#3a8aff",
    update: (t, T) => {
      const toss = T - TOSS;
      kids.forEach(({ r, hat, i }) => {
        r.pose({ T, armsUp: toss > -0.3 ? 1 : 0, face: "grin", look: Math.sin(T + i) * 0.2 });
        if (toss > 0) { const k = toss; hat.position.set(Math.sin(i) * 0.4 * k, 0.2 + 3 * k - 2.2 * k * k * 0.5, Math.cos(i) * 0.3 * k); hat.rotation.set(k * 5 + i, k * 3, 0); } else { hat.position.set(0, 0.2, 0); hat.rotation.set(0, 0, 0); }
      });
      tiles.forEach(({ c, j }) => { const k = ramp(T, T0 + 0.25 + j * 0.45, T0 + 0.55 + j * 0.45); c.mesh.position.set(-1.15 + j * 1.15, 2.3 + 0.05 * Math.sin(T * 3 + j), -1.4); c.mesh.scale.setScalar(k * (1 + 0.15 * spike(T, T0 + 0.55 + j * 0.45, 0.3))); c.mesh.visible = k > 0 && T < TOSS + 0.2; });
      const c = camLerp(cam([0.3, 1.5, 6.2], [0, 1.9, 0.8], 46, 5.4), cam([0.2, 1.35, 5.0], [0, 1.8, 0.6], 50, 4.6), ease(ramp(T, T0, T1)));
      tiles.forEach(({ c: cc }) => bb(cc.mesh, c)); return c;
    },
  };
};

// ================================================================ n15 the quiet kid on stage: richer than the principal, his plant's a tree
export const richSet = (T0: number, TREE: number, T1: number): Set2 => {
  const root = stage();
  const q = makePerson(gradLook(QUIET)); q.root.position.set(-0.35, 0.6, -2.3); root.add(q.root);
  const pr = makePerson(PRINCIPAL); pr.root.position.set(0.6, 0.6, -2.5); pr.root.rotation.y = -0.5; root.add(pr.root);
  const qt = tagCard(), pt = tagCard(); qt.mesh.position.set(-0.35, 2.75, -2.3); pt.mesh.position.set(0.65, 2.6, -2.5); root.add(qt.mesh, pt.mesh);
  qt.mesh.scale.setScalar(1.7); pt.mesh.scale.setScalar(1.2);
  const tree = growPlant(); tree.group.position.set(-1.25, 0.6, -2.5); tree.group.scale.setScalar(1.9); root.add(tree.group);
  const confetti: THREE.Mesh[] = []; for (let i = 0; i < 120; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.1), new THREE.MeshBasicMaterial({ color: ["#ff3a4a", GOLD, "#3a8aff", GREEN, "#ff8ab0"][i % 5], side: THREE.DoubleSide })); root.add(m); confetti.push(m); }
  return {
    root, light: "day", bg: "#3a8aff",
    update: (t, T) => {
      const k = ease(ramp(T, T0, T0 + 1.2));
      qt.draw(2000 + 998000 * k, GREEN, 1); pt.draw(85000, INK, 0);
      tree.set(1 + 3 * ease(ramp(T, TREE - 0.4, TREE + 0.6)), T);
      q.pose({ T, armsUp: 0.3 + 0.2 * Math.sin(T * 3), face: "grin", nod: -0.05 });
      pr.pose({ T, face: T > T0 + 0.8 ? "shock" : "flat", look: -0.7, lean: -0.1 });
      confetti.forEach((m, i) => { const y = 5 - ((T * 1.2 + hash(i, 1) * 5) % 5); m.position.set((hash(i, 2) - 0.5) * 6, y, -2 + (hash(i, 3) - 0.5) * 4); m.rotation.set(T * 3 + i, T * 2 + i * 2, 0); });
      const c = T < TREE
        ? camLerp(cam([0.3, 1.9, 1.5], [0.1, 1.95, -2.4], 46, 3.9), cam([0.2, 1.9, 1.0], [0.1, 2.0, -2.4], 46, 3.4), ease(ramp(T, T0, TREE)))
        : camLerp(cam([-0.3, 1.9, 1.6], [-0.75, 2.15, -2.4], 48, 4.0), cam([-0.4, 1.85, 1.2], [-0.75, 2.2, -2.4], 48, 3.6), ease(ramp(T, TREE, T1)));
      bb(qt.mesh, c); bb(pt.mesh, c); return c;
    },
  };
};

// ================================================================ n16 the question: you, your diploma and your plant
export const endSet = (T0: number, T1: number): Set2 => {
  const root = stage();
  const you = makePerson(gradLook(YOU)); you.root.position.set(0, 0, 0.5); root.add(you.root); capHat(you);
  const pl = growPlant(); you.hand.add(pl.group); pl.group.position.set(0.02, -0.05, 0.05); pl.group.scale.setScalar(0.9);
  const dip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 12), toon("#fbfaf4")); dip.rotation.z = Math.PI / 2; dip.position.set(-0.3, 1.0, 0.65); root.add(dip);
  return {
    root, light: "day", bg: "#3a8aff",
    update: (t, T) => {
      pl.set(1.3, T);
      you.pose({ T, reach: 0.65, face: "grin", talk: 0, tilt: 0.15 * Math.sin(T * 1.5), nod: -0.05 });
      return camLerp(cam([0.4, 1.5, 3.4], [0, 1.45, 0.5], 40, 2.9), cam([0.25, 1.55, 2.0], [0, 1.55, 0.5], 38, 1.5), ease(ramp(T, T0, T1)));
    },
  };
};
