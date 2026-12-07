// Burned-in captions for captions-only What If shorts (Crazy Theory house style).
// Big bold white words with a thick plum stroke, highlights in the power colour or alarm red, a quick pop on entry.
// Placement: centre at 60 % of the frame height, inside the area Shorts' UI leaves clear (bottom ~20 % and the right
// edge hold YouTube's buttons and title). Draw it last, over the composited frame (a 2D overlay canvas in Remotion).
export type CapWord = { t: string; hl: null | "power" | "alarm" };
export type Caption = { i: number; text: string; start: number; end: number; words: CapWord[] };

const PLUM = "#241726", WHITE = "#ffffff", ALARM = "#ff4d4d";
const FONT = "'Inter Display', Inter, sans-serif";

/** the caption on screen at time t (seconds), or null */
export const captionAt = (caps: Caption[], t: number) => caps.find((c) => t >= c.start && t < c.end) ?? null;

/** draw caption c at time t onto a W x H canvas; power = the episode's power colour (POWER[kind]) */
export const drawCaption = (g: CanvasRenderingContext2D, c: Caption, t: number, W: number, H: number, power: string) => {
  const u = W / 1080, maxW = 940 * u, age = t - c.start, left = c.end - t;
  let size = 120 * u;
  g.save();
  g.font = `900 ${size}px ${FONT}`;
  // wrap into at most 2 lines, shrinking if a word run is still too wide
  const lay = () => {
    const lines: CapWord[][] = [[]];
    let w = 0;
    const space = g.measureText(" ").width;
    for (const word of c.words) {
      const ww = g.measureText(word.t).width;
      if (lines[lines.length - 1].length && w + space + ww > maxW) { lines.push([]); w = 0; }
      w += (lines[lines.length - 1].length ? space : 0) + ww;
      lines[lines.length - 1].push(word);
    }
    return lines;
  };
  let lines = lay();
  while (lines.length > 2 && size > 56 * u) { size *= 0.92; g.font = `900 ${size}px ${FONT}`; lines = lay(); }
  // pop: 0.82 -> 1.06 -> 1.0 over ~5 frames; fade out over the last 3 frames
  const pop = age < 0.1 ? 0.82 + 2.4 * age : age < 0.17 ? 1.06 - (age - 0.1) * 0.85 : 1;
  const alpha = Math.min(1, left / 0.1);
  const cx = W / 2, cy = H * 0.6, lh = size * 1.08;
  g.translate(cx, cy); g.scale(pop, pop); g.globalAlpha = Math.max(0, alpha);
  g.textBaseline = "middle"; g.lineJoin = "round";
  const space = g.measureText(" ").width;
  lines.forEach((line, li) => {
    const widths = line.map((w) => g.measureText(w.t).width);
    const total = widths.reduce((a, b) => a + b, 0) + space * (line.length - 1);
    let x = -total / 2;
    const y = (li - (lines.length - 1) / 2) * lh;
    line.forEach((w, wi) => {
      const fill = w.hl === "power" ? power : w.hl === "alarm" ? ALARM : WHITE;
      g.lineWidth = size * 0.2; g.strokeStyle = PLUM; g.strokeText(w.t, x, y);
      if (w.hl) { g.shadowColor = fill; g.shadowBlur = size * 0.35; }
      g.fillStyle = fill; g.fillText(w.t, x, y); g.shadowBlur = 0;
      x += widths[wi] + space;
    });
  });
  g.restore();
};
