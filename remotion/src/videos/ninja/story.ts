// Shot timeline for "What If You Lived in a Ninja World?", video seconds matched to captions.json (53.9 s).
import { Set2, academySet, catchSet, cloneSet, elementSet, enemySet, hookSet, missionSet, runSet, secretSet, summonSet } from "./sets";
import caps from "./captions.json";
import { Caption } from "../no-pain/captions";

export const FPS = 30;
export const CAPTIONS = caps as Caption[];
export const TOTAL = Math.ceil((CAPTIONS[CAPTIONS.length - 1].end + 0.6) * FPS);
export type Shot = { id: string; start: number; end: number; build: () => Set2 };
export const SHOTS: Shot[] = [
  { id: "hook", start: 0, end: 4.82, build: () => hookSet("hook") },
  { id: "academy", start: 4.82, end: 10.22, build: academySet },
  { id: "element", start: 10.22, end: 13.2, build: elementSet },
  { id: "clones", start: 13.2, end: 16.96, build: cloneSet },
  { id: "summon", start: 16.96, end: 20.5, build: summonSet },
  { id: "run", start: 20.5, end: 24.0, build: runSet },
  { id: "elite", start: 24.0, end: 26.92, build: () => hookSet("elite") },
  { id: "secret", start: 26.92, end: 32.26, build: () => secretSet("secret") },
  { id: "hero", start: 32.26, end: 34.58, build: () => secretSet("hero") },
  { id: "catch", start: 34.58, end: 36.56, build: catchSet },
  { id: "enemies", start: 36.56, end: 43.28, build: enemySet },
  { id: "mission", start: 43.28, end: 46.04, build: missionSet },
  { id: "control", start: 46.04, end: 49.78, build: () => secretSet("control") },
  { id: "end", start: 49.78, end: 99, build: () => hookSet("end") },
];
export const shotAt = (T: number) => SHOTS.find((s) => T >= s.start && T < s.end) ?? null;
