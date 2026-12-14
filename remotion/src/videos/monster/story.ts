// Look test for the monster episode (no voice yet): street stalk, eye at the window, spines charging.
import { Set2 } from "../pirate/sets";
import { chargeSet, streetSet, windowSet } from "./scenes";
import { Caption } from "../no-pain/captions";

export const FPS = 30;
export const CAPTIONS: Caption[] = [];
export const TOTAL = 9 * FPS;
export const FADE_AT = 99;
export const sceneTime = (T: number) => T;
export type Shot = { id: string; start: number; end: number; build: () => Set2 };
const raw: [string, number, () => Set2][] = [
  ["street", 0, () => streetSet(0, 3)],
  ["window", 3, () => windowSet(3, 6)],
  ["charge", 6, () => chargeSet(6, 9)],
];
export const SHOTS: Shot[] = raw.map(([id, start, build], i) => ({ id, start, end: i + 1 < raw.length ? raw[i + 1][1] : 999, build }));
export const shotAt = (T: number) => SHOTS.find((x) => T >= x.start && T < x.end) ?? null;
