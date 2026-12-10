// 3D aura effects that ride on a character card whenever it has an aura:
// crackling lightning ribbons, rising sparks, anime speed lines, a ground ring and (at full power) a light pillar.
// Everything is stateless: a function of time T and aura strength k, so any frame renders the same on its own.
import * as THREE from "three";
import { NOINK } from "../no-pain/ink";

const hash = (a: number, b: number) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const radial = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d")!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.6)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return (t = new THREE.CanvasTexture(c));
  };
})();
const beam = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas"); c.width = 64; c.height = 256;
    const g = c.getContext("2d")!;
    const gx = g.createLinearGradient(0, 0, 64, 0);
    gx.addColorStop(0, "rgba(255,255,255,0)"); gx.addColorStop(0.35, "rgba(255,255,255,0.5)"); gx.addColorStop(0.5, "rgba(255,255,255,1)");
    gx.addColorStop(0.65, "rgba(255,255,255,0.5)"); gx.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gx; g.fillRect(0, 0, 64, 256);
    g.globalCompositeOperation = "destination-in";
    const gy = g.createLinearGradient(0, 0, 0, 256);
    gy.addColorStop(0, "rgba(0,0,0,0)"); gy.addColorStop(0.5, "rgba(0,0,0,0.8)"); gy.addColorStop(1, "rgba(0,0,0,1)");
    g.fillStyle = gy; g.fillRect(0, 0, 64, 256);
    return (t = new THREE.CanvasTexture(c));
  };
})();

const add = (color: THREE.Color, boost: number, map?: THREE.Texture) =>
  new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(boost), map, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });

const BOLTS = 6, SEG = 9, SPARKS = 46, LINES = 14;

export class AuraRig {
  readonly group = new THREE.Group();
  private bolts: { geo: THREE.BufferGeometry; mat: THREE.MeshBasicMaterial; core: THREE.MeshBasicMaterial }[] = [];
  private sparks: THREE.Mesh[] = [];
  private lines: THREE.Mesh[] = [];
  private ring: THREE.Mesh;
  private ring2: THREE.Mesh;
  private pillar: THREE.Mesh;
  private pillarCore: THREE.Mesh;
  constructor(color: string, private height = 1.6) {
    const c = new THREE.Color(color), hot = c.clone().lerp(new THREE.Color("#ffffff"), 0.7);
    for (let i = 0; i < BOLTS; i++) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SEG * 2 * 3), 3));
      const idx: number[] = []; for (let s = 0; s < SEG - 1; s++) { const a = s * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      geo.setIndex(idx);
      const mat = add(c, 3.2), core = add(hot, 4);
      const glow = new THREE.Mesh(geo, mat), m2 = new THREE.Mesh(geo, core);
      m2.scale.set(1, 1, 1); glow.renderOrder = m2.renderOrder = 4;
      glow.frustumCulled = m2.frustumCulled = false;
      this.group.add(glow, m2);
      this.bolts.push({ geo, mat, core });
    }
    for (let i = 0; i < SPARKS; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), add(i % 3 ? c : hot, 2.6, radial()));
      m.renderOrder = 4; this.sparks.push(m); this.group.add(m);
    }
    for (let i = 0; i < LINES; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), add(hot, 1.6, beam()));
      m.renderOrder = 0; this.lines.push(m); this.group.add(m);
    }
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.6, 48), add(c, 2.4));
    this.ring.rotation.x = -Math.PI / 2; this.ring.position.y = 0.02;
    this.ring2 = new THREE.Mesh(new THREE.CircleGeometry(0.9, 48), add(c, 1.2, radial()));
    this.ring2.rotation.x = -Math.PI / 2; this.ring2.position.y = 0.015;
    // behind the body (drawn first; the opaque card covers it)
    this.pillar = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 14), add(c, 2.2, beam()));
    this.pillar.position.set(0, 7, -0.6); this.pillar.renderOrder = 0;
    this.pillarCore = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 14), add(hot, 3, beam()));
    this.pillarCore.position.set(0, 7, -0.59); this.pillarCore.renderOrder = 0;
    this.group.add(this.ring, this.ring2, this.pillar, this.pillarCore);
    this.group.traverse((o) => o.layers.set(NOINK));
  }

  /** k: aura strength 0..1 (from the scene), T: scene time */
  update(T: number, k: number) {
    const on = k > 0.02;
    this.group.visible = on;
    if (!on) return;
    const H = this.height, f = Math.floor(T * 15);
    // lightning: jagged ribbons that re-strike every couple of frames, more and brighter as k rises
    const nb = Math.round(ss(0.15, 0.9, k) * BOLTS);
    this.bolts.forEach((b, i) => {
      const live = i < nb && hash(i, f) < 0.75;
      const p = b.geo.getAttribute("position") as THREE.BufferAttribute;
      const side = hash(i, f + 0.5) < 0.5 ? -1 : 1;
      const y0 = 0.15 + hash(i, f + 1) * H * 0.75, len = 0.5 + hash(i, f + 2) * 0.7;
      const x0 = side * (0.22 + hash(i, f + 3) * 0.2), z = (hash(i, f + 4) - 0.5) * 0.3;
      const w = 0.012 + 0.016 * k;
      for (let s = 0; s < SEG; s++) {
        const u = s / (SEG - 1);
        const x = x0 + side * (u * len * 0.45 + (hash(i * 31 + s, f) - 0.5) * 0.16);
        const y = y0 + u * len * (hash(i, f + 5) < 0.5 ? 1 : -0.6) + (hash(i * 17 + s, f + 9) - 0.5) * 0.1;
        p.setXYZ(s * 2, x - w, y, z); p.setXYZ(s * 2 + 1, x + w, y, z);
      }
      p.needsUpdate = true;
      b.mat.opacity = live ? 0.55 * k : 0; b.core.opacity = live ? 0.9 * k : 0;
    });
    // sparks: rise from a ring at the feet, swirl, fade near the top
    this.sparks.forEach((m, i) => {
      const per = 0.9 + hash(i, 1) * 0.8, ph = ((T / per + hash(i, 2)) % 1 + 1) % 1;
      const a = hash(i, 3) * Math.PI * 2 + T * (1.2 + hash(i, 4));
      const r = 0.3 + hash(i, 5) * 0.35 + ph * 0.15;
      m.position.set(Math.cos(a) * r, ph * (H + 0.8), Math.sin(a) * r * 0.6);
      const s = (0.04 + hash(i, 6) * 0.07) * (1 - ph * 0.5) * (0.6 + 0.6 * k);
      m.scale.set(s, s * (1.6 + 2.5 * k), 1);
      (m.material as THREE.MeshBasicMaterial).opacity = (i < SPARKS * (0.35 + 0.65 * k) ? 1 : 0) * Math.sin(ph * Math.PI) * k;
    });
    // speed lines: thin streaks rushing up behind and around the body
    this.lines.forEach((m, i) => {
      const per = 0.35 + hash(i, 7) * 0.3, ph = ((T / per + hash(i, 8)) % 1 + 1) % 1;
      const x = (hash(i, 9) - 0.5) * 1.3, h = 0.8 + hash(i, 10) * 1.2;
      m.position.set(x, -0.4 + ph * (H + 1.6), -0.25 - hash(i, 11) * 0.3);
      m.scale.set(0.025 + 0.02 * hash(i, 12), h, 1);
      (m.material as THREE.MeshBasicMaterial).opacity = ss(0.3, 0.8, k) * Math.sin(ph * Math.PI) * 0.8;
    });
    // ground ring + glow pool, pulsing
    const pulse = 1 + 0.12 * Math.sin(T * 14);
    this.ring.scale.setScalar((0.8 + 0.5 * k) * pulse);
    (this.ring.material as THREE.MeshBasicMaterial).opacity = 0.7 * k;
    this.ring2.scale.setScalar(0.8 + 0.6 * k);
    (this.ring2.material as THREE.MeshBasicMaterial).opacity = 0.6 * k;
    // light pillar only at full power, flickering
    const pk = ss(0.6, 0.95, k) * (0.85 + 0.15 * Math.sin(T * 31));
    this.pillar.scale.x = 0.7 + 0.5 * pk;
    (this.pillar.material as THREE.MeshBasicMaterial).opacity = 0.45 * pk;
    (this.pillarCore.material as THREE.MeshBasicMaterial).opacity = 0.65 * pk;
  }
}
