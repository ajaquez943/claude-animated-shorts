import { auraHQ, drawYouPowered, POWER } from "../templates/mascot";
auraHQ(true);
const PL = "#241726", F = "'Inter Display', Inter, sans-serif";
const C = Object.values(POWER);

const sparks = (g: CanvasRenderingContext2D, W: number, H: number, n: number, seed: number, r0: number) => {
  for (let i = 0; i < n; i++) {
    const h = (k: number) => { const x = Math.sin((i + seed) * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
    const x = h(1) * W, y = h(2) * H, r = r0 * (0.4 + h(3)), c = C[i % C.length];
    g.globalAlpha = 0.25 + 0.5 * h(4);
    g.fillStyle = c; g.beginPath(); g.moveTo(x, y - r * 1.8); g.lineTo(x + r, y); g.lineTo(x, y + r * 1.8); g.lineTo(x - r, y); g.fill();
  }
  g.globalAlpha = 1;
};

/** 800 x 800 profile picture (YouTube shows it as a circle): bust with aura, "CRAZY THEORY" wordmark, power-colour ring */
export const logo = (c: HTMLCanvasElement) => {
  c.width = 800; c.height = 800; const g = c.getContext("2d")!;
  g.save(); g.beginPath(); g.arc(400, 400, 400, 0, Math.PI * 2); g.clip();
  const bg = g.createRadialGradient(400, 300, 40, 400, 400, 520); bg.addColorStop(0, "#1f2a52"); bg.addColorStop(1, "#070912");
  g.fillStyle = bg; g.fillRect(0, 0, 800, 800);
  sparks(g, 800, 800, 26, 3, 7);
  // bust sits high so the wordmark fits underneath
  g.save(); g.translate(400 - 300 * 1.85, 330 - 300 * 1.85); g.scale(1.85, 1.85);
  drawYouPowered(g, "size", 0.62, 1);
  g.restore();
  // dark fade behind the wordmark
  const fade = g.createLinearGradient(0, 480, 0, 640); fade.addColorStop(0, "rgba(7,9,18,0)"); fade.addColorStop(1, "rgba(7,9,18,0.92)");
  g.fillStyle = fade; g.fillRect(0, 480, 800, 320);
  // wordmark: CRAZY (white, tilted a touch) over THEORY (power-colour gradient)
  const word = (txt: string, cy: number, maxW: number, size: number, fill: string | CanvasGradient, rot: number) => {
    g.font = `900 ${size}px ${F}`;
    const w = g.measureText(txt).width; if (w > maxW) size *= maxW / w;
    g.save(); g.translate(400, cy); g.rotate(rot);
    g.font = `900 ${size}px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    g.lineWidth = size * 0.2; g.strokeStyle = PL; g.strokeText(txt, 0, 0);
    g.fillStyle = fill; g.fillText(txt, 0, 0);
    g.restore();
  };
  word("CRAZY", 585, 560, 150, "#ffffff", -0.05);
  const gr = g.createLinearGradient(-215, 0, 215, 0); C.forEach((col, i) => gr.addColorStop(i / (C.length - 1), col));
  word("THEORY", 690, 430, 110, gr, -0.05);
  g.restore();
  // ring in the five power colours
  const ring = g.createConicGradient(-Math.PI / 2, 400, 400);
  C.forEach((col, i) => ring.addColorStop(i / C.length, col)); ring.addColorStop(1, C[0]);
  g.lineWidth = 26; g.strokeStyle = ring; g.beginPath(); g.arc(400, 400, 386, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 6; g.strokeStyle = PL; g.beginPath(); g.arc(400, 400, 371, 0, Math.PI * 2); g.stroke();
};

/** 2560 x 1440 banner; everything that matters sits in the 1546 x 423 safe area in the middle */
export const banner = (c: HTMLCanvasElement, guides = false) => {
  c.width = 2560; c.height = 1440; const g = c.getContext("2d")!;
  const bg = g.createLinearGradient(0, 0, 2560, 0); bg.addColorStop(0, "#080a14"); bg.addColorStop(0.35, "#141b38"); bg.addColorStop(1, "#0a0c18");
  g.fillStyle = bg; g.fillRect(0, 0, 2560, 1440);
  // soft power-colour bands behind
  C.forEach((col, i) => {
    const gr = g.createRadialGradient(300 + i * 500, 720, 0, 300 + i * 500, 720, 520);
    gr.addColorStop(0, col + "30"); gr.addColorStop(1, col + "00"); g.fillStyle = gr; g.fillRect(0, 0, 2560, 1440);
  });
  sparks(g, 2560, 1440, 120, 11, 9);
  // mascot: head + chest inside the safe strip, the rest shows on TV
  g.save(); g.translate(560, 470); g.scale(1.05, 1.05);
  drawYouPowered(g, "size", 1.3, 1);
  g.restore();
  // wordmark
  const x0 = 1090, maxW = 940;
  const fit = (txt: string, size: number) => { g.font = `900 ${size}px ${F}`; const w = g.measureText(txt).width; return w > maxW ? size * maxW / w : size; };
  const word = (txt: string, y: number, size: number, fill: string | CanvasGradient) => {
    g.font = `900 ${size}px ${F}`; g.lineJoin = "round";
    g.lineWidth = size * 0.16; g.strokeStyle = PL; g.strokeText(txt, x0, y);
    g.fillStyle = fill; g.fillText(txt, x0, y);
  };
  const s1 = fit("CRAZY THEORY", 190);
  g.font = `900 ${s1}px ${F}`; const wA = g.measureText("CRAZY ").width;
  word("CRAZY ", 735, s1, "#ffffff");
  const gr = g.createLinearGradient(x0 + wA, 0, x0 + maxW, 0); C.forEach((col, i) => gr.addColorStop(i / (C.length - 1), col));
  const save = x0; (word as any)._x = save;
  g.font = `900 ${s1}px ${F}`; g.lineJoin = "round"; g.lineWidth = s1 * 0.16; g.strokeStyle = PL; g.strokeText("THEORY", x0 + wA, 735); g.fillStyle = gr; g.fillText("THEORY", x0 + wA, 735);
  g.font = `italic 700 64px ${F}`; g.fillStyle = "#dfe6ff"; g.fillText("What if you could…?", x0 + 8, 835);
  if (guides) { g.strokeStyle = "#ff0"; g.lineWidth = 3; g.strokeRect(507, 508, 1546, 423); g.strokeRect(0, 0, 2560, 1440); }
};

const mk = () => document.createElement("canvas");
const L = mk(); logo(L); const B = mk(); banner(B); const BG = mk(); banner(BG, true);
(window as any).out = { logo: L.toDataURL(), banner: B.toDataURL(), guides: BG.toDataURL() };
