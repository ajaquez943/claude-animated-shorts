// Shot timeline for "What If You Became the Reaper in Bleach?" (Crazy Theory #6), captions only.
import { Set2 } from "../pirate/sets";
import { caveSet, cannonSet, cellSet, gateSet, glassesSet, hillSet, homeGateSet, innerSet, roofSet, streetSet } from "./sets";
import caps from "./captions.json";
import { Caption } from "../no-pain/captions";

export const FPS = 30;
export const CAPTIONS = caps as Caption[];
export const TOTAL = Math.ceil((CAPTIONS[CAPTIONS.length - 1].end + 0.7) * FPS);
export const FADE_AT = CAPTIONS[CAPTIONS.length - 1].end - 0.3;
export type Shot = { id: string; start: number; end: number; build: () => Set2 };
export const SHOTS: Shot[] = [
  { id: "roof", start: 0, end: 5.86, build: () => roofSet("night", 0, 1.34, 3.44) },
  { id: "cell", start: 5.86, end: 9.86, build: () => cellSet(5.86, 8.28) },
  { id: "gate", start: 9.86, end: 15.22, build: () => gateSet(9.86, 13.06) },
  { id: "cannon", start: 15.22, end: 21.14, build: () => cannonSet(15.22, 16.56, 19.24) },
  { id: "street", start: 21.14, end: 27.56, build: () => streetSet(21.14, 24.38, 25.72) },
  { id: "inner", start: 27.56, end: 33.16, build: () => innerSet(27.56, 28.9, 31.32) },
  { id: "cave", start: 33.16, end: 36.66, build: () => caveSet(33.16, 35.6) },
  { id: "hill", start: 36.66, end: 46.58, build: () => hillSet(36.66, 38.26, 41.7, 43.86) },
  { id: "glasses", start: 46.58, end: 51.46, build: () => glassesSet(46.58, 47.8) },
  { id: "home", start: 51.46, end: 54.96, build: () => homeGateSet(51.46, 52.54) },
  { id: "end", start: 54.96, end: 99, build: () => roofSet("sunset", 54.96, 0, 0) },
];
export const shotAt = (T: number) => SHOTS.find((s) => T >= s.start && T < s.end) ?? null;
