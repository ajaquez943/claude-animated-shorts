// Shot timeline for "What If You Lived in a Pirate World?", video seconds matched to captions.json (52.4 s).
import { Set2, beachSet, boatSet, bountySet, bowSet, cabinSet, calmSet, captainSet, catchSet, crewSet, fleetSet, monsterSet, portSet, sinkSet } from "./sets";
import caps from "./captions.json";
import { Caption } from "../no-pain/captions";

export const FPS = 30;
export const CAPTIONS = caps as Caption[];
export const TOTAL = Math.ceil((CAPTIONS[CAPTIONS.length - 1].end + 0.6) * FPS);
export type Shot = { id: string; start: number; end: number; build: () => Set2 };
export const SHOTS: Shot[] = [
  { id: "port", start: 0, end: 4.72, build: portSet },
  { id: "beach", start: 4.72, end: 10.12, build: beachSet },
  { id: "boat", start: 10.12, end: 14.44, build: boatSet },
  { id: "captain", start: 14.44, end: 18.14, build: captainSet },
  { id: "crew", start: 18.14, end: 22.72, build: crewSet },
  { id: "monster", start: 22.72, end: 25.74, build: monsterSet },
  { id: "cabin", start: 25.74, end: 29.96, build: cabinSet },
  { id: "king", start: 29.96, end: 32.82, build: () => bowSet("king") },
  { id: "catch", start: 32.82, end: 34.7, build: catchSet },
  { id: "fleet", start: 34.7, end: 38.46, build: fleetSet },
  { id: "bounty", start: 38.46, end: 40.96, build: bountySet },
  { id: "calm", start: 40.96, end: 44.72, build: calmSet },
  { id: "sink", start: 44.72, end: 49.04, build: sinkSet },
  { id: "end", start: 49.04, end: 99, build: () => bowSet("end") },
];
export const shotAt = (T: number) => SHOTS.find((s) => T >= s.start && T < s.end) ?? null;
