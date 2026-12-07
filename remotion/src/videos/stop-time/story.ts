// Shot timeline for "What If You Could Stop Time?", video seconds matched to captions.json (49.8 s).
import { Set2, catchSet, lightningSet, meteorSet, oceanSet, stageSet, streetSet, trainSet, vaultSet } from "./sets";
import caps from "./captions.json";
import { Caption } from "../no-pain/captions";

export const FPS = 30;
export const CAPTIONS = caps as Caption[];
export const TOTAL = Math.ceil((CAPTIONS[CAPTIONS.length - 1].end + 0.6) * FPS);
export type Shot = { id: string; start: number; end: number; build: () => Set2 };
export const SHOTS: Shot[] = [
  { id: "hook", start: 0, end: 3.58, build: () => stageSet("hook") },
  { id: "snap", start: 3.58, end: 7.12, build: () => streetSet("snap") },
  { id: "lightning", start: 7.12, end: 10.1, build: lightningSet },
  { id: "ocean", start: 10.1, end: 13.08, build: oceanSet },
  { id: "vault", start: 13.08, end: 16.84, build: vaultSet },
  { id: "train", start: 16.84, end: 22.2, build: trainSet },
  { id: "meteor", start: 22.2, end: 26.0, build: meteorSet },
  { id: "hero", start: 26.0, end: 28.34, build: () => stageSet("hero") },
  { id: "catch", start: 28.34, end: 30.32, build: catchSet },
  { id: "everything", start: 30.32, end: 32.52, build: () => streetSet("everything") },
  { id: "air", start: 32.52, end: 36.28, build: () => streetSet("air") },
  { id: "light", start: 36.28, end: 39.0, build: () => streetSet("light") },
  { id: "sound", start: 39.0, end: 41.5, build: () => streetSet("sound") },
  { id: "again", start: 41.5, end: 44.56, build: () => stageSet("again") },
  { id: "end", start: 44.56, end: 99, build: () => stageSet("end") },
];
export const shotAt = (T: number) => SHOTS.find((s) => T >= s.start && T < s.end) ?? null;
