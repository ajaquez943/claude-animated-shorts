// Look test for the monster episode (no voice yet): street stalk, eye at the window, spines charging.
import { Set2 } from "../pirate/sets";
import { chargeSet, streetSet, windowSet } from "./scenes";
import { Caption } from "../no-pain/captions";

export const FPS = 30;
export const CAPTIONS: Caption[] = [];
export const TOTAL = 5 * FPS;
export const FADE_AT = 99;
export const sceneTime = (T: number) => T;
export type Shot = { id: string; start: number; end: number; build: () => Set2 };
const raw: [string, number, () => Set2][] = [
  ["window", 0, () => windowSet(0, 1.6)],
  ["street", 1.6, () => streetSet(1.6, 3.1)],
  ["charge", 3.1, () => chargeSet(3.1, 5)],
];
export const SHOTS: Shot[] = raw.map(([id, start, build], i) => ({ id, start, end: i + 1 < raw.length ? raw[i + 1][1] : 999, build }));
export const shotAt = (T: number) => SHOTS.find((x) => T >= x.start && T < x.end) ?? null;
