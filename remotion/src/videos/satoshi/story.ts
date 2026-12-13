// Shot timeline for "What If You Were Secretly Satoshi Nakamoto?" (Crazy Theory #11), voiced. Shot starts come from the voice line starts.
import { Set2 } from "../pirate/sets";
import { bankSet, blockSet, dustSet, endSet, goneSet, hookSet, huntSet, mineSet, normalSet, pizzaSet, proofSet, richSet, screenSet } from "./sets";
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
  ["hook", 0, () => hookSet(0, s("n02"))],
  ["bank", s("n02"), () => bankSet(s("n02"), at("n02", 0.45), s("n03"))],
  ["paper", s("n03"), () => screenSet("paper", s("n03"), at("n03", 0.86), s("n04"))],
  ["name", s("n04"), () => screenSet("name", s("n04"), at("n04", 0.55), s("n05"))],
  ["block", s("n05"), () => blockSet(s("n05"), at("n05", 0.62), s("n06"))],
  ["pizza", s("n06"), () => pizzaSet(s("n06"), s("n07") + 0.3, s("n08"))],
  ["mine", s("n08"), () => mineSet(s("n08"), s("n09"))],
  ["gone", s("n09"), () => goneSet(s("n09"), at("n09", 0.66), s("n10"))],
  ["dust", s("n10"), () => dustSet(s("n10"), s("n11"))],
  ["rich", s("n11"), () => richSet(s("n11"), s("n12"))],
  ["hunt", s("n12"), () => huntSet(s("n12"), at("n12", 0.55), s("n13"))],
  ["proof", s("n13"), () => proofSet(s("n13"), at("n13", 0.72), s("n14"))],
  ["normal", s("n14"), () => normalSet(s("n14"), s("n15"))],
  ["end", s("n15"), () => endSet(s("n15"), s("n15") + 5.5)],
];
export const SHOTS: Shot[] = raw.map(([id, start, build], i) => ({ id, start, end: i + 1 < raw.length ? raw[i + 1][1] : 999, build }));
export const shotAt = (T: number) => SHOTS.find((x) => T >= x.start && T < x.end) ?? null;
