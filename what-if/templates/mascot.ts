// "You": the recurring What If mascot. The viewer's stand-in in every short, always in the same outfit.
// Copy this file next to toon.ts (src/videos/<name>/). It only uses the optional Outfit fields
// (beanie / pom / glow / glasses / vest), so the bridge cast is unaffected.
//
// Signature, so it reads at thumbnail size:
//   - tomato knit beanie with a cream pom-pom. The pom GLOWS in the power's colour while the power is on,
//     flickers at "Here's the catch", and goes dark when the catch lands.
//   - round mustard-gold glasses (eyes stay the house deadpan lidded eyes behind them)
//   - mustard puffer vest over a cream long-sleeve, navy jeans, white sneakers
//   - skin is a normal SKINS tone: a person, never a silhouette
import { bodyFront, bodySide, FrontOpts, Outfit, Pen, SideOpts, SKINS } from "./toon";

export const YOU: Outfit = {
  jacket: "#efe6d2", // cream long-sleeve (sleeves + centre strip)
  vest: "#f2b23e",
  pants: "#2f3c6e",
  boots: "#f4f1ea",
  hat: "beanie",
  cap: "#e0473c",
  pom: "#f4efe2",
  glasses: "#c9962a",
  skin: SKINS[1],
};

/** one colour per power family; the pom glows in it and fx cards (bursts, rings) reuse it */
export const POWER = {
  size: "#7fe0ff", // shrink / grow
  mind: "#c89bff", // read minds, perfect memory, genius
  time: "#ffd166", // pause, rewind, never sleep
  body: "#8cf08c", // strength, speed, never hungry
  world: "#ff8fb1", // everyone else changes, rules of physics change
} as const;
export type PowerKind = keyof typeof POWER;

/** YOU with the power state applied. glow: 0 off .. 1 full. flicker: pass the frame to strobe it (the catch beat). */
export const you = (power: PowerKind | null, glow = 1, flickerFrame?: number): Outfit => {
  if (!power) return YOU;
  let g = glow;
  if (flickerFrame !== undefined) g *= [1, 0.15, 0.9, 0, 0.7, 0.1][flickerFrame % 6];
  return { ...YOU, pom: POWER[power], glow: g };
};

export const drawYou = (p: Pen, o: Outfit, opts: FrontOpts) => bodyFront(p, o, { seed: 42, ...opts });
export const drawYouSide = (p: Pen, o: Outfit, opts: SideOpts) => bodySide(p, o, { seed: 42, ...opts });
