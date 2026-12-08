// Shot timeline for "You Randomly Turned Into Luffy" (Crazy Theory #5), matched to the voice-timed captions.json (44.3 s).
// Pirate World shots are reused with a time remap: srcT = src + (T - start) * rate.
import { Set2, beachSet, boatSet, bowSet, crewSet, fleetSet, monsterSet, sinkSet } from "../pirate/sets";
import { giantSet, hallSet, throneSet, trainSet } from "./sets";
import caps from "./captions.json";
import { Caption } from "../no-pain/captions";

export const FPS = 30;
export const CAPTIONS = caps as Caption[];
export const TOTAL = 45 * FPS;
export type Shot = { id: string; start: number; end: number; build: () => Set2 };
const remap = (build: () => Set2, start: number, src: number, rate = 1) => () => {
  const s = build();
  return { ...s, update: (t: number, T: number) => s.update(t, src + (T - start) * rate) };
};
export const SHOTS: Shot[] = [
  { id: "hall", start: 0, end: 4.72, build: () => hallSet(1.2, 4.55) },
  { id: "beach", start: 4.72, end: 9.05, build: remap(beachSet, 4.72, 4.72, 0.45) },
  { id: "boat", start: 9.05, end: 13.03, build: remap(boatSet, 9.05, 10.12) },
  { id: "crew", start: 13.03, end: 19.43, build: remap(crewSet, 13.03, 18.14, 0.72) },
  { id: "friends", start: 19.43, end: 23.65, build: remap(() => bowSet("end"), 19.43, 49.04, 0.95) },
  { id: "enemies", start: 23.65, end: 25.2, build: remap(fleetSet, 23.65, 34.9) },
  { id: "lose", start: 25.2, end: 26.6, build: remap(sinkSet, 25.2, 45.8) },
  { id: "train", start: 26.6, end: 31.4, build: () => trainSet(26.6, 31.2) },
  { id: "stronger", start: 31.4, end: 33.93, build: remap(monsterSet, 31.4, 23.87) },
  { id: "giant", start: 33.93, end: 35.93, build: () => giantSet(33.93) },
  { id: "throne", start: 35.93, end: 37.95, build: () => throneSet(35.93) },
  { id: "king", start: 37.95, end: 99, build: remap(() => bowSet("king"), 37.95, 29.96, 0.85) },
];
export const shotAt = (T: number) => SHOTS.find((s) => T >= s.start && T < s.end) ?? null;
