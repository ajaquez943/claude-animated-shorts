// Shot timeline for "What If You Could Hear Everyone's Thoughts?" (Crazy Theory #15), about 52 s, voiced, full 3D.
// Shot starts come from voice line starts (anchors.json) and caption starts. Follows what-if/HOOK.md and LOOK.md (no fade: it loops).
import { Set2 } from "../pirate/sets";
import { bedroomSet, hallDay1Set, hallYearSet, workoutSet } from "./scenes";
import caps from "./captions.json";
import A from "./anchors.json";
import { Caption } from "../no-pain/captions";

export const FPS = 30;
export const CAPTIONS = caps as Caption[];
export const TOTAL = Math.ceil((CAPTIONS[CAPTIONS.length - 1].end + 0.5) * FPS);
export const FADE_AT = 9999;
export const sceneTime = (T: number) => T;
type L = keyof typeof A;
const s = (k: L) => A[k][0], e = (k: L) => A[k][1];
const cs = (txt: string) => { const c = CAPTIONS.find((x) => x.text.startsWith(txt)); if (!c) throw new Error(`no caption: ${txt}`); return c.start; };
export type Shot = { id: string; start: number; end: number; build: () => Set2 };
const raw: [string, number, () => Set2][] = [
  ["bedroom", 0, () => bedroomSet(0, cs("and you could"), cs("everyone's thoughts"), s("n02"), cs("Your dog"), s("n03"))],
  ["hall1", s("n03"), () => hallDay1Set(s("n03"), cs("smiles and says hi"), cs("But in her head"), cs("this other girl"), s("n05"), s("n06"))],
  ["workout", s("n06"), () => workoutSet(s("n06"), cs("Every single day"), cs("For a whole year"), s("n07"))],
  ["hall2", s("n07"), () => hallYearSet(s("n07"), cs("stops and thinks"), s("n08"), s("n09"), s("n10"), e("n10") + 0.5)],
];
export const SHOTS: Shot[] = raw.map(([id, start, build], i) => ({ id, start, end: i + 1 < raw.length ? raw[i + 1][1] : 999, build }));
export const shotAt = (T: number) => SHOTS.find((x) => T >= x.start && T < x.end) ?? null;
