// Shot timeline for "What If You Were Secretly Satoshi Nakamoto?" v2 (Crazy Theory #11), voiced, full 3D.
// Shot starts come from the voice line starts (anchors.json). Follows what-if/HOOK.md: stakes in line 1, a cut every <= 3 s early on.
import { Set2 } from "../pirate/sets";
import {
  bankSet, blockSet, dustSet, endSet, goneSet, hookSet, huntSet, mineSet, nameSet, paperSet, pizzaSet, proofSet, richSet, statueSet, walkSet,
} from "./scenes";
import caps from "./captions.json";
import A from "./anchors.json";
import { Caption } from "../no-pain/captions";

export const FPS = 30;
export const CAPTIONS = caps as Caption[];
export const TOTAL = Math.ceil((CAPTIONS[CAPTIONS.length - 1].end + 1.2) * FPS);
export const FADE_AT = CAPTIONS[CAPTIONS.length - 1].end;
export const sceneTime = (T: number) => T;
type L = keyof typeof A;
const s = (k: L) => A[k][0], e = (k: L) => A[k][1], at = (k: L, f: number) => s(k) + (e(k) - s(k)) * f;
export type Shot = { id: string; start: number; end: number; build: () => Set2 };
const raw: [string, number, () => Set2][] = [
  ["hook", 0, () => hookSet(0, at("n01", 0.42), at("n01", 0.74), s("n02"))],
  ["bank", s("n02"), () => bankSet(s("n02"), at("n02", 0.62), s("n03"))],
  ["paper", s("n03"), () => paperSet(s("n03"), at("n03", 0.38), at("n03", 0.86), s("n04"))],
  ["name", s("n04"), () => nameSet(s("n04"), at("n04", 0.5), s("n05"))],
  ["block", s("n05"), () => blockSet(s("n05"), at("n05", 0.42), at("n05", 0.72), s("n06"))],
  ["pizza", s("n06"), () => pizzaSet(s("n06"), at("n06", 0.45), s("n07"))],
  ["mine", s("n07"), () => mineSet(s("n07"), at("n07", 0.5), s("n08"))],
  ["gone", s("n08"), () => goneSet(s("n08"), at("n08", 0.22), at("n08", 0.7), s("n09"))],
  ["dust", s("n09"), () => dustSet(s("n09"), s("n10"))],
  ["rich", s("n10"), () => richSet(s("n10"), s("n11"))],
  ["hunt", s("n11"), () => huntSet(s("n11"), at("n11", 0.42), at("n11", 0.86), s("n12"))],
  ["proof", s("n12"), () => proofSet(s("n12"), at("n12", 0.62), s("n13"))],
  ["statue", s("n13"), () => statueSet(s("n13"), at("n13", 0.5), s("n14"))],
  ["walk", s("n14"), () => walkSet(s("n14"), at("n14", 0.5), s("n15"))],
  ["end", s("n15"), () => endSet(s("n15"), at("n15", 0.45), e("n15") + 1.5)],
];
export const SHOTS: Shot[] = raw.map(([id, start, build], i) => ({ id, start, end: i + 1 < raw.length ? raw[i + 1][1] : 999, build }));
export const shotAt = (T: number) => SHOTS.find((x) => T >= x.start && T < x.end) ?? null;
