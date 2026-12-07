// Shot timeline for "What If You Couldn't Feel Pain?", in video seconds, matched to captions.json (57.4 s).
// Cuts land in the 0.3 s caption breaks, so every caption plays over one shot.
import { SetPiece } from "./kit";
import { antSet, bedroomSet, endSet, heroSet, hookSet } from "./sets";
import { alarmSet, catchSet, legSet, stoveSet, surpriseSet, tongueSet } from "./sets3";
import { bankSet, campSet, courtSet, hospitalSet } from "./sets2";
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
  { id: "court", start: 11.42, end: 15.22, build: courtSet },
  { id: "camp", start: 15.22, end: 19.02, build: campSet },
  { id: "hospital", start: 19.02, end: 23.86, build: hospitalSet },
  { id: "hero", start: 23.86, end: 26.18, build: heroSet },
  { id: "bank", start: 26.18, end: 32.36, build: bankSet },
  { id: "catch", start: 32.36, end: 34.34, build: catchSet },
  { id: "alarm", start: 34.34, end: 38.66, build: alarmSet },
  { id: "tongue", start: 38.66, end: 41.38, build: tongueSet },
  { id: "leg", start: 41.38, end: 44.36, build: legSet },
  { id: "stove", start: 44.36, end: 48.12, build: stoveSet },
  { id: "surprise", start: 48.12, end: 51.92, build: surpriseSet },
  { id: "end", start: 51.92, end: 99, build: endSet },
];
export const shotAt = (T: number) => SHOTS.find((s) => T >= s.start && T < s.end) ?? null;
