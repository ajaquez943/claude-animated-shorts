// Shot timeline for "What If You Were in More Than a Married Couple, But Not Lovers?" (Crazy Theory #7), voiced.
import { Set2 } from "../pirate/sets";
import { aptSet, rainSet, sickSet, yardSet } from "./sets";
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
  ["board", 0, () => yardSet("board", 0, at("n01", 0.55), s("n02"))],
  ["arrive", s("n02"), () => aptSet("arrive", s("n02"), 0, s("n03"))],
  ["akari", s("n03"), () => yardSet("akari", s("n03"), 0, s("n04"))],
  ["crush", s("n04"), () => yardSet("crush", s("n04"), at("n04", 0.48), s("n05"))],
  ["deal", s("n05"), () => aptSet("deal", s("n05"), at("n05", 0.4), s("n06"))],
  ["fake", s("n06"), () => yardSet("fake", s("n06"), 0, s("n07"))],
  ["note", s("n07"), () => aptSet("note", s("n07"), at("n07", 0.45), s("n08"))],
  ["rain", s("n08"), () => rainSet(s("n08"), s("n09"), s("n10"))],
  ["sick", s("n10"), () => sickSet(s("n10"), s("d11"), s("n12"), s("n13"), s("n14"))],
  ["final", s("n14"), () => aptSet("final", s("n14"), s("d15"), s("n16"))],
  ["end", s("n16"), () => aptSet("end", s("n16"), 0, s("n16") + 4)],
];
export const SHOTS: Shot[] = raw.map(([id, start, build], i) => ({ id, start, end: i + 1 < raw.length ? raw[i + 1][1] : 999, build }));
export const shotAt = (T: number) => SHOTS.find((x) => T >= x.start && T < x.end) ?? null;
