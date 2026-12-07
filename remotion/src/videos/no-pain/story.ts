// Shot timeline for "What If You Couldn't Feel Pain?", in video seconds, matched to captions.json (57.4 s).
// Cuts land in the 0.3 s caption breaks, so every caption plays over one shot.
import { SetPiece } from "./kit";
import { antSet, bedroomSet, hookSet } from "./sets";
import caps from "./captions.json";
import { Caption } from "./captions";

export const FPS = 30;
export const CAPTIONS = caps as Caption[];
/** the last caption + 0.6 s of black */
export const TOTAL = Math.ceil((CAPTIONS[CAPTIONS.length - 1].end + 0.6) * FPS);

export type Shot = { id: string; start: number; end: number; build: () => SetPiece };
export const SHOTS: Shot[] = [
  { id: "hook", start: 0, end: 4.14, build: hookSet },
  { id: "wake", start: 4.14, end: 8.52, build: bedroomSet },
  { id: "ant", start: 8.52, end: 11.42, build: antSet },
];
export const shotAt = (T: number) => SHOTS.find((s) => T >= s.start && T < s.end) ?? null;
