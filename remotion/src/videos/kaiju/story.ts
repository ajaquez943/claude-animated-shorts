// Test timeline for the kaiju look (no voice): street stomp, then the beam.
import { Set2 } from "../pirate/sets";
import { beamSet, streetSet } from "./sets";
import { Caption } from "../no-pain/captions";

export const FPS = 30;
export const CAPTIONS: Caption[] = [];
export const TOTAL = 9 * FPS;
export const FADE_AT = 99;
export const sceneTime = (T: number) => T;
export type Shot = { id: string; start: number; end: number; build: () => Set2 };
const raw: [string, number, () => Set2][] = [
  ["street", 0, () => streetSet(0, 4.5)],
  ["beam", 4.5, () => beamSet(4.5, 9)],
];
export const SHOTS: Shot[] = raw.map(([id, start, build], i) => ({ id, start, end: i + 1 < raw.length ? raw[i + 1][1] : 999, build }));
export const shotAt = (T: number) => SHOTS.find((x) => T >= x.start && T < x.end) ?? null;
