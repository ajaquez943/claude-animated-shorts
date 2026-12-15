// Shot timeline for "What If AI Took Every Job It's Better At?" (Crazy Theory #14), about 48 s, voiced, full 3D.
// Shot starts come from the voice line starts (anchors.json) and caption starts. Follows what-if/HOOK.md.
// No fade at the end: the last line cuts straight back into the hook, so the Short loops.
import { Set2 } from "../pirate/sets";
import { endSet, hookSet, hospitalSet, jobsSet, lessonSet, listSet, montageSet, raceSet, sinkSet } from "./scenes";
import caps from "./captions.json";
import A from "./anchors.json";
import { Caption } from "../no-pain/captions";

export const FPS = 30;
export const CAPTIONS = caps as Caption[];
export const TOTAL = Math.ceil((CAPTIONS[CAPTIONS.length - 1].end + 0.5) * FPS);
export const FADE_AT = 9999;
export const sceneTime = (T: number) => T;
type L = keyof typeof A;
const s = (k: L) => A[k][0], e = (k: L) => A[k][1], at = (k: L, f: number) => s(k) + (e(k) - s(k)) * f;
/** start of the caption group that begins with these words */
const cs = (txt: string) => { const c = CAPTIONS.find((x) => x.text.startsWith(txt)); if (!c) throw new Error(`no caption: ${txt}`); return c.start; };
export type Shot = { id: string; start: number; end: number; build: () => Set2 };
const raw: [string, number, () => Set2][] = [
  ["hook", 0, () => hookSet(0, cs("it does better"), cs("half the jobs"), s("n02"))],
  ["montage", s("n02"), () => montageSet(s("n02"), cs("driving"), cs("customer service") + 0.3, cs("and it never"), s("n03"))],
  ["list", s("n03"), () => listSet(s("n03"), cs("of jobs AI"), s("n04"))],
  ["hospital", s("n04"), () => hospitalSet(s("n04"), cs("but it can't hold"), s("n05"))],
  ["lesson", s("n05"), () => lessonSet(s("n05"), cs("but it can't tell"), s("n06"))],
  ["sink", s("n06"), () => sinkSet(s("n06"), s("n07"))],
  ["jobs", s("n07"), () => jobsSet(s("n07"), [cs("nurses"), cs("nurses") + 0.55, cs("plumbers"), cs("plumbers") + 0.6], cs("Real people"), s("n08"))],
  ["race", s("n08"), () => raceSet(s("n08"), cs("They're just"), s("n09"))],
  ["end", s("n09"), () => endSet(s("n09"), e("n09") + 0.5)],
];
export const SHOTS: Shot[] = raw.map(([id, start, build], i) => ({ id, start, end: i + 1 < raw.length ? raw[i + 1][1] : 999, build }));
export const shotAt = (T: number) => SHOTS.find((x) => T >= x.start && T < x.end) ?? null;
void at;
