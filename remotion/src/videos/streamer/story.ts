// Shot timeline for "What If You Were Jynxzi for a Day?" (Crazy Theory #16), ~42 s, voiced, full 3D, loops (no fade).
import { Set2 } from "../pirate/sets";
import { outsideSet, roomSet } from "./scenes";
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
const K = () => ({
  WIDE: cs("in Jynxzi's room"), SMELL: s("n02"), DIRTY: cs("And it's dirty"), CANS: cs("Cans everywhere"), CARRY: cs("But you just carry"),
  N03: s("n03"), RB: cs("Play Rainbow"), HRS: cs("For three hours"), N04: s("n04"), FIFTY: cs("and fifty thousand"), CHESS: cs("to watch you play chess"),
  N05: s("n05"), WINGS: cs("so you DoorDash"), CHAT: cs("Chat literally"), N06: s("n06"), SCREAM: cs("and you scream"), OUT: cs("the whole internet"),
  N07: s("n07"), END: cs("you finally end"), N08: s("n08"), MONEY: cs("twenty thousand"), ONE: cs("From one stream"),
  N09: s("n09"), TUE: cs("like it's a normal"), N10: s("n10"), T1: e("n10") + 0.5,
});
const raw: [string, number, () => Set2][] = [
  ["room", 0, () => roomSet(K())],
  ["outside", cs("the whole internet"), () => outsideSet(cs("the whole internet"), s("n07"))],
  ["room2", s("n07"), () => roomSet(K())],
];
export const SHOTS: Shot[] = raw.map(([id, start, build], i) => ({ id, start, end: i + 1 < raw.length ? raw[i + 1][1] : 999, build }));
export const shotAt = (T: number) => SHOTS.find((x) => T >= x.start && T < x.end) ?? null;
