// Shot timeline for "What If School Only Taught You What You Actually Need in Life?" (Crazy Theory #13), voiced, full 3D.
// Shot starts come from the voice line starts (anchors.json). Follows what-if/HOOK.md: stakes in line 1, a cut every <= 3 s early on.
import { Set2 } from "../pirate/sets";
import {
  accountSet, boardSet, carSet, cookSet, endSet, gradSet, holdSet, hookSet, investSet, payCheckSet, plantSet, quietSet, richSet, scamSet, sneakerSet,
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
  ["hook", 0, () => hookSet(0, at("n01", 0.55), s("n02"))],
  ["board", s("n02"), () => boardSet(s("n02"), at("n02", 0.3), s("n03"))],
  ["quiet", s("n03"), () => quietSet(s("n03"), at("n03", 0.55), s("n04"))],
  ["pay", s("n04"), () => payCheckSet(s("n04"), at("n04", 0.3), at("n04", 0.68), s("n05"))],
  ["cook", s("n05"), () => cookSet(s("n05"), at("n05", 0.55), s("n06"))],
  ["car", s("n06"), () => carSet(s("n06"), s("n07"))],
  ["hold", s("n07"), () => holdSet(s("n07"), s("n08"))],
  ["plant", s("n08"), () => plantSet(s("n08"), at("n08", 0.55), s("n09"))],
  ["account", s("n09"), () => accountSet(s("n09"), at("n09", 0.6), s("n10"), s("n11"))],
  ["sneaker", s("n11"), () => sneakerSet(s("n11"), at("n11", 0.75), s("n12"))],
  ["invest", s("n12"), () => investSet(s("n12"), s("n13"))],
  ["scam", s("n13"), () => scamSet(s("n13"), at("n13", 0.15), at("n13", 0.7), s("n14"))],
  ["grad", s("n14"), () => gradSet(s("n14"), at("n14", 0.85), s("n15"))],
  ["rich", s("n15"), () => richSet(s("n15"), at("n15", 0.55), s("n16"))],
  ["end", s("n16"), () => endSet(s("n16"), e("n16") + 1.5)],
];
export const SHOTS: Shot[] = raw.map(([id, start, build], i) => ({ id, start, end: i + 1 < raw.length ? raw[i + 1][1] : 999, build }));
export const shotAt = (T: number) => SHOTS.find((x) => T >= x.start && T < x.end) ?? null;
