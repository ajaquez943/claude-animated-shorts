// Shot timeline for "What If Japan Never Attacked Pearl Harbor?" (Crazy Theory #9), voiced. Shot starts come from the voice line starts.
import { Set2 } from "../pirate/sets";
import { congressSet, cargoSet, crowdSet, dictSet, europeSet, frontSet, harborSet, mapSet, oilSet, profSet } from "./sets";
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
const raw: [string, number, () => Set2][] = [
  ["hook", 0, () => harborSet("hook", 0, at("n01", 0.5), s("n02"))],
  ["oil", s("n02"), () => oilSet(s("n02"), at("n02", 0.55), s("n03"))],
  ["south", s("n03"), () => mapSet("south", s("n03"), 0, s("n04"))],
  ["skip", s("n04"), () => mapSet("skip", s("n04"), at("n04", 0.5), s("n05"))],
  ["crowd", s("n05"), () => crowdSet(s("n05"), s("n06"))],
  ["congress", s("n06"), () => congressSet(s("n06"), at("n06", 0.58), s("n07"))],
  ["cargo", s("n07"), () => cargoSet(s("n07"), at("n07", 0.72), s("n08"))],
  ["dict", s("n08"), () => dictSet(s("n08"), at("n08", 0.45), s("n09"))],
  ["europe", s("n09"), () => europeSet(s("n09"), at("n09", 0.55))],
  ["front", at("n09", 0.55), () => frontSet(at("n09", 0.55), s("n10"))],
  ["phil", s("n10"), () => mapSet("phil", s("n10"), at("n10", 0.4), s("n11"))],
  ["crash", s("n11"), () => mapSet("crash", s("n11"), at("n11", 0.62), s("n12"))],
  ["prof", s("n12"), () => profSet(s("n12"), s("n13"))],
  ["calm", s("n13"), () => harborSet("calm", s("n13"), 0, s("n14"))],
  ["end", s("n14"), () => harborSet("end", s("n14"), 0, s("n14") + 5)],
];
export const SHOTS: Shot[] = raw.map(([id, start, build], i) => ({ id, start, end: i + 1 < raw.length ? raw[i + 1][1] : 999, build }));
export const shotAt = (T: number) => SHOTS.find((x) => T >= x.start && T < x.end) ?? null;
