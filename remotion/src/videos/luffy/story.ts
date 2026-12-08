// Shot timeline for "You Randomly Turned Into Luffy" v2 (Crazy Theory #5), captions only (49.6 s).
// Pirate World shots are reused with a time remap: srcT = src + (T - start) * rate.
import { Set2, boatSet, bowSet, crewSet, fleetSet, sinkSet } from "../pirate/sets";
import { giantSet, throneSet, trainSet } from "./sets";
import { classSet, lunchBeachSet, noteSet, rescueSet } from "./sets2";
import caps from "./captions.json";
import { Caption } from "../no-pain/captions";

export const FPS = 30;
export const CAPTIONS = caps as Caption[];
export const TOTAL = Math.ceil((CAPTIONS[CAPTIONS.length - 1].end + 0.8) * FPS);
export const FADE_AT = CAPTIONS[CAPTIONS.length - 1].end - 0.4;
export type Shot = { id: string; start: number; end: number; build: () => Set2 };
const remap = (build: () => Set2, start: number, src: number, rate = 1) => () => {
  const s = build();
  return { ...s, update: (t: number, T: number) => s.update(t, src + (T - start) * rate) };
};
export const SHOTS: Shot[] = [
  { id: "class", start: 0, end: 2.1, build: () => classSet(2.1) },
  { id: "beach", start: 2.1, end: 10.84, build: () => lunchBeachSet(2.1, 4.3, 8.4, 10.84) },
  { id: "boat", start: 10.84, end: 13.56, build: remap(boatSet, 10.84, 10.6) },
  { id: "crew", start: 13.56, end: 18.7, build: remap(crewSet, 13.56, 18.14, 0.89) },
  { id: "family", start: 18.7, end: 22.24, build: remap(() => bowSet("end"), 18.7, 49.04) },
  { id: "note", start: 22.24, end: 27.22, build: () => noteSet("night", 22.24, 25.3, 27.22) },
  { id: "enemies", start: 27.22, end: 28.82, build: remap(fleetSet, 27.22, 34.9) },
  { id: "lose", start: 28.82, end: 30.66, build: remap(sinkSet, 28.82, 45.55) },
  { id: "rescue", start: 30.66, end: 33.64, build: () => rescueSet(30.66, 33.64) },
  { id: "train", start: 33.64, end: 36.56, build: () => trainSet(33.64, 36.4) },
  { id: "giant", start: 36.56, end: 37.64, build: () => giantSet(35.8) },
  { id: "throne", start: 37.64, end: 39.28, build: () => throneSet(37.2) },
  { id: "king", start: 39.28, end: 42.56, build: remap(() => bowSet("king"), 39.28, 29.96, 0.85) },
  { id: "pocket", start: 42.56, end: 99, build: () => noteSet("sunset", 42.56, 44.0, 49.6) },
];
export const shotAt = (T: number) => SHOTS.find((s) => T >= s.start && T < s.end) ?? null;
