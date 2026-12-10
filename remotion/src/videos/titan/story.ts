// Shot timeline for "What If You Were in Attack on Titan?" (Crazy Theory #8), voiced. Shot starts come from the voice line starts.
import { getInputProps } from "remotion";
import { Set2 } from "../pirate/sets";
import { anomalySet, basementSet, castSet, corpsSet, endSet, founderSet, hateSet, hookSet, keySet, momSet, rumbleSet, shiftSet, stopSet, stormSet, wallsSet, worldSet, zekeSet } from "./sets";
import caps from "./captions.json";
import A from "./anchors.json";
import { Caption } from "../no-pain/captions";

export const FPS = 30;
export const CAPTIONS = caps as Caption[];
export const TOTAL = Math.ceil((CAPTIONS[CAPTIONS.length - 1].end + 0.8) * FPS);
export const FADE_AT = CAPTIONS[CAPTIONS.length - 1].end - 0.2;
export const sceneTime = (T: number) => T;
type L = keyof typeof A;
const s = (k: L) => A[k][0], e = (k: L) => A[k][1], at = (k: L, f: number) => s(k) + (e(k) - s(k)) * f;
export type Shot = { id: string; start: number; end: number; build: () => Set2 };
const raw: [string, number, () => Set2][] = (getInputProps() as { cast?: boolean }).cast ? [["cast", 0, castSet]] : [
  ["hook", 0, () => hookSet(0, s("n03"))],
  ["walls", s("n03"), () => wallsSet(s("n03"), s("n04"))],
  ["key", s("n04"), () => keySet(s("n04"), at("n04", 0.3), at("n04", 0.62), s("n05"))],
  ["storm", s("n05"), () => stormSet(s("n05"), s("n06"), at("n06", 0.62), s("n07"))],
  ["mom", s("n07"), () => momSet(s("n07"), s("d08"), s("n09"), s("n10"))],
  ["corps", s("n10"), () => corpsSet(s("n10"), at("n10", 0.5), s("n11"))],
  ["shift", s("n11"), () => shiftSet(s("n11"), at("n11", 0.45), s("n12"))],
  ["anomaly", s("n12"), () => anomalySet(s("n12"), at("n12", 0.55), s("n13"))],
  ["basement", s("n13"), () => basementSet(s("n13"), at("n13", 0.5), s("n14"))],
  ["world", s("n14"), () => worldSet(s("n14"), s("n15"))],
  ["hate", s("n15"), () => hateSet(s("n15"), s("n16"))],
  ["zeke", s("n16"), () => zekeSet(s("n16"), s("n17"))],
  ["founder", s("n17"), () => founderSet(s("n17"), at("n17", 0.55), s("n18"))],
  ["rumble", s("n18"), () => rumbleSet(s("n18"), s("n19"))],
  ["stop", s("n19"), () => stopSet(s("n19"), s("d20") - 0.1, s("n21"))],
  ["end", s("n21"), () => endSet(s("n21"), s("n21") + 5.5)],
];
export const SHOTS: Shot[] = raw.map(([id, start, build], i) => ({ id, start, end: i + 1 < raw.length ? raw[i + 1][1] : 999, build }));
export const shotAt = (T: number) => SHOTS.find((x) => T >= x.start && T < x.end) ?? null;
export const SPOILER = [s("n02") - 0.1, e("n02") + 0.3] as const;
