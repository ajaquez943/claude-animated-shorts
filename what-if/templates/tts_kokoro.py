"""Narration + word timings for a What If short, with the free Kokoro TTS (runs on CPU).

Usage:
  uv venv -p 3.12 .venv && . .venv/bin/activate
  uv pip install --extra-index-url https://download.pytorch.org/whl/cpu "kokoro>=0.9.4" soundfile torch
  python tts_kokoro.py SCRIPT.md OUT_DIR [--voice am_puck] [--speed 1.27]

Reads the text under the "## Script" heading of SCRIPT.md (one sentence or line per row).
Writes OUT_DIR/voice.wav (48 kHz mono), OUT_DIR/voice.mp3 (preview) and OUT_DIR/words.json:
  [{"w": "If", "start": 0.012, "end": 0.18}, ...]   (seconds, exact, from the TTS itself, so no speech-to-text is needed)
A short beat of silence follows "Here's the catch." for the series catch sting.
Hand-check words.json at a few points before locking the picture to it, as ../SKILL.md step 3 says.
"""
import argparse, json, re, subprocess, sys, warnings
from pathlib import Path

import numpy as np
import soundfile as sf

warnings.filterwarnings("ignore")
SR = 24000
CATCH_PAUSE = 0.35  # s of silence after "Here's the catch."
LINE_GAP = 0.12  # s between script lines (keeps the delivery tight: the format has almost no pauses)


def script_lines(md: str) -> list[str]:
    m = re.search(r"^## Script\n(.*?)(?=^## |\Z)", md, flags=re.S | re.M)
    if not m:
        sys.exit("no '## Script' section found")
    return [l.strip() for l in m.group(1).splitlines() if l.strip()]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("out")
    ap.add_argument("--voice", default="am_puck")
    ap.add_argument("--speed", type=float, default=1.27)
    a = ap.parse_args()
    from kokoro import KPipeline

    pipe = KPipeline(lang_code="a")
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    chunks, words, t = [], [], 0.0
    for line in script_lines(Path(a.script).read_text()):
        for r in pipe(line, voice=a.voice, speed=a.speed):
            audio = r.audio.numpy()
            toks = [k for k in (r.tokens or []) if k.start_ts is not None and re.search(r"\w", k.text)]
            # trim Kokoro's padding: keep 30 ms before the first word and 90 ms after the last
            t0 = max(0.0, toks[0].start_ts - 0.03) if toks else 0.0
            t1 = min(len(audio) / SR, (toks[-1].end_ts or toks[-1].start_ts) + 0.09) if toks else len(audio) / SR
            audio = audio[int(t0 * SR):int(t1 * SR)]
            for tok in toks:
                words.append({"w": tok.text, "start": round(t + tok.start_ts - t0, 3), "end": round(t + (tok.end_ts or tok.start_ts) - t0, 3)})
            chunks.append(audio)
            t += len(audio) / SR
        gap = CATCH_PAUSE if line.lower().startswith("here's the catch") else LINE_GAP
        chunks.append(np.zeros(int(gap * SR), dtype=np.float32))
        t += gap
    audio = np.concatenate(chunks)
    sf.write(out / "voice_24k.wav", audio, SR)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(out / "voice_24k.wav"), "-ar", "48000", str(out / "voice.wav")], check=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(out / "voice.wav"), "-b:a", "160k", str(out / "voice.mp3")], check=True)
    (out / "voice_24k.wav").unlink()
    (out / "words.json").write_text(json.dumps(words, indent=0))
    n = len(words)
    print(f"{n} words, {t:.2f} s, {n / t:.2f} words/s, voice {a.voice} x{a.speed}")


if __name__ == "__main__":
    main()
