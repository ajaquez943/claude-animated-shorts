// "You": the recurring What If mascot. The viewer's stand-in in every short, always in the same outfit.
// Copy this file next to toon.ts (src/videos/<name>/). It only uses optional Outfit fields
// (hat "spiky" / hair / shirt / eyeGlow / glow), so the bridge cast is unaffected.
//
// Signature (an original "cool anime lead" design, not any existing character):
//   - messy midnight-navy hair with irregular swept spikes and a jagged fringe
//   - EYES GLOW in the power's colour while the power is on (the power meter): they ignite on the power word,
//     flicker at "Here's the catch", dim through the explanation
//   - dark slate open jacket over a white tee, charcoal jeans, white sneakers
//   - skin is a normal SKINS tone, the house bean head and deadpan lidded eyes
import { bodyFront, bodySide, FrontOpts, Outfit, Pen, SideOpts, SKINS } from "./toon";

export const YOU: Outfit = {
  jacket: "#33384f", // slate open jacket (sleeves + front panels)
  shirt: "#f3f1ec", // white tee
  pants: "#2a2c36",
  boots: "#f4f1ea",
  hat: "spiky",
  hair: "#1d1b2b",
  skin: SKINS[0],
};

/** one colour per power family; the eyes glow in it and fx cards (bursts, rings) reuse it */
export const POWER = {
  size: "#5fd6ff", // shrink / grow
  mind: "#b78cff", // read minds, perfect memory, genius
  time: "#ffc94d", // pause, rewind, never sleep
  body: "#6cf08a", // strength, speed, senses
  world: "#ff6f9c", // everyone else changes, rules of physics change
} as const;
export type PowerKind = keyof typeof POWER;

/** YOU with the power state applied. glow: 0 off .. 1 full. flicker: pass the frame to strobe it (the catch beat). */
export const you = (power: PowerKind | null, glow = 1, flickerFrame?: number): Outfit => {
  if (!power) return YOU;
  let g = glow;
  if (flickerFrame !== undefined) g *= [1, 0.15, 0.9, 0, 0.7, 0.1][flickerFrame % 6];
  return { ...YOU, eyeGlow: POWER[power], glow: g };
};

export const drawYou = (p: Pen, o: Outfit, opts: FrontOpts) => bodyFront(p, o, { seed: 42, ...opts });
export const drawYouSide = (p: Pen, o: Outfit, opts: SideOpts) => bodySide(p, o, { seed: 42, ...opts });
