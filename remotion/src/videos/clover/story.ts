// Shot timeline for "What If You Were in Black Clover?" (Crazy Theory #10), voiced. Shot starts come from the voice line starts.
import { Set2 } from "../pirate/sets";
import { captainSet, churchSet, dealSet, devilSet, dreamSet, elfSet, endSet, hookSet, magicSet, saveSet, spadeSet, squadSet, standSet, swordSet, thiefSet, towerSet, trainSet, villainSet } from "./sets";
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
  ["hook", 0, () => hookSet(0, s("n03"))],
  ["church", s("n03"), () => churchSet(s("n03"), s("n04"))],
  ["magic", s("n04"), () => magicSet(s("n04"), at("n04", 0.72), s("n05"))],
  ["dream", s("n05"), () => dreamSet(s("n05"), s("n06"))],
  ["tower", s("n06"), () => towerSet(s("n06"), at("n06", 0.55), at("n06", 0.85), s("n07"))],
  ["thief", s("n07"), () => thiefSet(s("n07"), at("n07", 0.72), s("n08"))],
  ["sword", s("n08"), () => swordSet(s("n08"), at("n08", 0.5), s("n09"))],
  ["squad", s("n09"), () => squadSet(s("n09"), at("n09", 0.6), s("n10"))],
  ["captain", s("n10"), () => captainSet(s("n10"), at("n10", 0.62), s("n11"))],
  ["train", s("n11"), () => trainSet(s("n11"), at("n11", 0.4), s("n12"))],
  ["devil", s("n12"), () => devilSet(s("n12"), at("n12", 0.55), s("n13"))],
  ["elf", s("n13"), () => elfSet(s("n13"), at("n13", 0.6), s("n14"))],
  ["spade", s("n14"), () => spadeSet(s("n14"), at("n14", 0.62), s("n15"))],
  ["deal", s("n15"), () => dealSet(s("n15"), at("n15", 0.6), s("n16"))],
  ["save", s("n16"), () => saveSet(s("n16"), at("n16", 0.55), s("n17"))],
  ["villain", s("n17"), () => villainSet(s("n17"), s("n18"))],
  ["stand", s("n18"), () => standSet(s("n18"), at("n18", 0.58), s("n19"))],
  ["end", s("n19"), () => endSet(s("n19"), s("n19") + 5.5)],
];
export const SHOTS: Shot[] = raw.map(([id, start, build], i) => ({ id, start, end: i + 1 < raw.length ? raw[i + 1][1] : 999, build }));
export const shotAt = (T: number) => SHOTS.find((x) => T >= x.start && T < x.end) ?? null;
export const SPOILER = [s("n02") - 0.1, e("n02") + 0.3] as const;
