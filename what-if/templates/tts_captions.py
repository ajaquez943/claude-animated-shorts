"""Voice a captions-only What If short after the fact: one Kokoro line per caption, placed at that caption's start.

Usage: python tts_captions.py captions.json OUT_DIR [--voice am_puck] [--speed 1.15] [--say "500 MILLION=five hundred million"]
Each caption is spoken from its start; when a line would run past the next caption's start it is re-synthesised
faster (up to x1.6). Writes OUT_DIR/voice.wav (48 kHz mono, the full length) and OUT_DIR/lines.json (timings).
"""
import argparse, json, re, subprocess, warnings
from pathlib import Path
import numpy as np
import soundfile as sf

warnings.filterwarnings("ignore")
SR = 24000


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("captions"); ap.add_argument("out")
    ap.add_argument("--voice", default="am_puck"); ap.add_argument("--speed", type=float, default=1.15)
    ap.add_argument("--say", action="append", default=[])
    ap.add_argument("--total", type=float, default=0)
    ap.add_argument("--retime", action="store_true", help="voice-first: lay lines back to back and retime the captions to the voice")
    ap.add_argument("--gap", type=float, default=0.22)
    a = ap.parse_args()
    from kokoro import KPipeline
    pipe = KPipeline(lang_code="a")
    caps = json.loads(Path(a.captions).read_text())
    subs = [s.split("=", 1) for s in a.say]
    total = a.total or caps[-1]["end"] + 0.6
    track = np.zeros(int(total * SR) + SR, dtype=np.float32)
    info = []

    def synth(text: str, speed: float) -> np.ndarray:
        parts = []
        for r in pipe(text, voice=a.voice, speed=speed):
            au = r.audio.numpy(); toks = [k for k in (r.tokens or []) if k.start_ts is not None and re.search(r"\w", k.text)]
            t0 = max(0.0, toks[0].start_ts - 0.02) if toks else 0.0
            t1 = min(len(au) / SR, (toks[-1].end_ts or toks[-1].start_ts) + 0.08) if toks else len(au) / SR
            parts.append(au[int(t0 * SR):int(t1 * SR)])
        return np.concatenate(parts) if parts else np.zeros(1, np.float32)

    # one phrase per caption group (captions that follow each other with no break)
    groups = []
    for c in caps:
        if groups and c["start"] - groups[-1][-1]["end"] < 0.05: groups[-1].append(c)
        else: groups.append([c])
    if a.retime:
        out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
        t, lines, new = 0.0, [], []
        for gi, g in enumerate(groups):
            text = " ".join(x["text"] for x in g)
            for k, v in subs: text = text.replace(k, v)
            au = synth(text.replace("...", ",").strip(), a.speed); d = len(au) / SR
            lines.append((t, au))
            w = [max(3, len(x["text"])) for x in g]; acc = t
            for x, wi in zip(g, w):
                y = dict(x); y["start"] = round(acc, 2); acc += d * wi / sum(w); y["end"] = round(acc, 2); new.append(y)
            hold = (groups[gi + 1][0]["start"] - g[-1]["end"] - 0.3) if gi + 1 < len(groups) else 0.6
            new[-1]["end"] = round(t + d + max(0.0, hold) + a.gap * 0.6, 2)
            print(f"{t:6.2f}  {d:4.2f}  {text}")
            t += d + a.gap + max(0.0, hold)
        total = a.total or t + 0.8
        track = np.zeros(int(total * SR) + SR, dtype=np.float32)
        for s0, au in lines: s = int(s0 * SR); track[s:s + len(au)] += au[: len(track) - s]
        track = track[: int(total * SR)]
        sf.write(out / "voice_24k.wav", track, SR)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(out / "voice_24k.wav"), "-ar", "48000", str(out / "voice.wav")], check=True)
        (out / "voice_24k.wav").unlink()
        (out / "captions.json").write_text(json.dumps(new, indent=1))
        print(f"total {total:.2f} s")
        return
    caps = [{"i": g[0]["i"], "start": g[0]["start"], "end": g[-1]["end"], "text": " ".join(x["text"] for x in g)} for g in groups]
    for i, c in enumerate(caps):
        text = c["text"]
        for k, v in subs: text = text.replace(k, v)
        text = text.replace("...", ",").strip()
        slot = (caps[i + 1]["start"] if i + 1 < len(caps) else total) - c["start"] - 0.06
        sp = a.speed
        au = synth(text, sp)
        while len(au) / SR > slot and sp < 1.6:
            sp = min(1.6, sp * max(1.05, (len(au) / SR) / slot)); au = synth(text, sp)
        s = int(c["start"] * SR); track[s:s + len(au)] += au[: len(track) - s]
        info.append({"i": c["i"], "text": text, "start": c["start"], "dur": round(len(au) / SR, 3), "slot": round(slot, 3), "speed": round(sp, 3)})
        print(f'{c["start"]:6.2f}  x{sp:.2f}  {len(au) / SR:4.2f}/{slot:4.2f}  {text}')
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    track = track[: int(total * SR)]
    sf.write(out / "voice_24k.wav", track, SR)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(out / "voice_24k.wav"), "-ar", "48000", str(out / "voice.wav")], check=True)
    (out / "voice_24k.wav").unlink()
    (out / "lines.json").write_text(json.dumps(info, indent=1))


if __name__ == "__main__":
    main()
