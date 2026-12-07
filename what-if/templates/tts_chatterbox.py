"""Expressive narration for a What If short with Chatterbox (open source, voice cloning, "exaggeration" control),
checked line by line with faster-whisper, plus word timings for the picture.

Setup (CPU is fine):
  uv venv -p 3.12 .venv && . .venv/bin/activate
  uv pip install --extra-index-url https://download.pytorch.org/whl/cpu chatterbox-tts faster-whisper "setuptools<81"

Usage:
  python tts_chatterbox.py SCRIPT.md OUT_DIR --ref voice_ref.wav [--hook-wav hook.wav] [--intense "phrase" ...]

- --ref: ~10 s of the house voice (we use a Kokoro am_puck clip), cloned for every line.
- --hook-wav: an approved take of line 1 (the hook) to use as-is instead of generating it.
- Styles: body lines (exaggeration 0.55, cfg 0.4); "Here's the catch." and any line containing an --intense phrase
  (0.9, cfg 0.3). The hook style when generated: (1.2, cfg 0.2), with ellipsis pauses; --chill lines use it too.
- Every line is transcribed with faster-whisper and regenerated (new seed, up to 4 tries) if the words don't match.
- If the total is longer than --target seconds, body lines are sped up (pitch kept) to fit; the hook is never touched.
Writes OUT_DIR/voice.wav (48 kHz), voice.mp3, words.json [{"w","start","end","line"}] and lines.json (per-line QA).
"""
import argparse, difflib, json, re, subprocess, sys, tempfile, warnings
from pathlib import Path

import numpy as np
import soundfile as sf

warnings.filterwarnings("ignore")
GAP, CATCH_PAUSE = 0.12, 0.35
BODY, INTENSE, HOOK = (0.55, 0.4), (0.9, 0.3), (1.2, 0.2)


def script_lines(md: str) -> list[str]:
    m = re.search(r"^## Script\n(.*?)(?=^## |\Z)", md, flags=re.S | re.M)
    if not m:
        sys.exit("no '## Script' section found")
    return [l.strip() for l in m.group(1).splitlines() if l.strip()]


def norm(s: str) -> list[str]:
    return re.sub(r"[^a-z0-9' ]+", " ", s.lower().replace("-", " ")).split()


def load(path: str, sr: int) -> np.ndarray:
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", path, "-ac", "1", "-ar", str(sr), f.name], check=True)
        a, _ = sf.read(f.name, dtype="float32")
    return a


def tempo(a: np.ndarray, sr: int, k: float) -> np.ndarray:
    if abs(k - 1) < 0.005:
        return a
    with tempfile.TemporaryDirectory() as d:
        sf.write(f"{d}/i.wav", a, sr)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{d}/i.wav", "-af", f"rubberband=tempo={k:.4f}", f"{d}/o.wav"], check=True)
        o, _ = sf.read(f"{d}/o.wav", dtype="float32")
    return o


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("script"); ap.add_argument("out")
    ap.add_argument("--ref", required=True)
    ap.add_argument("--hook-wav")
    ap.add_argument("--intense", nargs="*", default=[])
    ap.add_argument("--chill", nargs="*", default=[], help="phrases whose lines get the hushed hook style and keep their pace")
    ap.add_argument("--target", type=float, default=68.0)
    a = ap.parse_args()
    import torch
    from chatterbox.tts import ChatterboxTTS
    from faster_whisper import WhisperModel

    tts = ChatterboxTTS.from_pretrained(device="cpu")
    asr = WhisperModel("small.en", device="cpu", compute_type="int8")
    SR = tts.sr
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)

    import torchaudio.functional as AF

    def transcribe(audio: np.ndarray):
        # hand faster-whisper a 16 kHz array (avoids its PyAV file decoding, which breaks on newer PyAV)
        a16 = AF.resample(torch.from_numpy(np.ascontiguousarray(audio, dtype=np.float32)), SR, 16000).numpy()
        segs, _ = asr.transcribe(a16, word_timestamps=True, language="en", beam_size=5)
        return [w for s in segs for w in (s.words or [])]

    lines = script_lines(Path(a.script).read_text())
    clips, qa = [], []
    for i, line in enumerate(lines):
        is_hook, is_catch = i == 0, line.lower().startswith("here's the catch")
        is_chill = any(p.lower() in line.lower() for p in a.chill)
        style = HOOK if (is_hook or is_chill) else INTENSE if (is_catch or any(p.lower() in line.lower() for p in a.intense)) else BODY
        best = None
        for attempt in range(4):
            if is_hook and a.hook_wav:
                audio = load(a.hook_wav, SR)
            else:
                text = line.replace(" if you", "... if you") if is_hook else line
                torch.manual_seed(1000 * i + attempt)
                audio = tts.generate(text, audio_prompt_path=a.ref, exaggeration=style[0], cfg_weight=style[1]).squeeze(0).numpy()
            words = transcribe(audio)
            score = difflib.SequenceMatcher(None, norm(line), norm(" ".join(w.word for w in words))).ratio()
            if best is None or score > best[0]:
                best = (score, audio, words, attempt)
            if score >= 0.92 or (is_hook and a.hook_wav):
                break
        score, audio, words, attempt = best
        # trim to the spoken part (30 ms before the first word, 120 ms after the last)
        if words:
            s0, s1 = max(0.0, words[0].start - 0.03), min(len(audio) / SR, words[-1].end + 0.12)
            audio = audio[int(s0 * SR):int(s1 * SR)]
        clips.append((audio, is_hook or is_chill, is_catch))
        qa.append({"line": i, "text": line, "heard": " ".join(w.word.strip() for w in words), "match": round(score, 3), "tries": attempt + 1})
        print(f"[{i:02d}] match {score:.2f} tries {attempt + 1}: {line[:60]}", flush=True)

    total = sum(len(c[0]) for c in clips) / SR + GAP * len(clips) + CATCH_PAUSE
    body = sum(len(c[0]) for c in clips if not c[1]) / SR
    k = max(1.0, body / max(1.0, body - (total - a.target))) if total > a.target else 1.0
    if k > 1:
        print(f"total {total:.1f}s > target {a.target}s: speeding body lines x{k:.3f}")
    parts = []
    for audio, is_hook, is_catch in clips:
        parts.append(audio if is_hook else tempo(audio, SR, k))
        parts.append(np.zeros(int((CATCH_PAUSE if is_catch else GAP) * SR), dtype=np.float32))
    full = np.concatenate(parts)
    peak = np.max(np.abs(full)) or 1.0
    full = full * (0.89 / peak)
    sf.write(out / "voice_raw.wav", full, SR)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(out / "voice_raw.wav"), "-af", "loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", "48000", str(out / "voice.wav")], check=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(out / "voice.wav"), "-b:a", "160k", str(out / "voice.mp3")], check=True)
    (out / "voice_raw.wav").unlink()

    # word timings on the final file (one pass, so times are exact for the delivered audio)
    final = load(str(out / "voice.wav"), SR)
    words = transcribe(final)
    wj = [{"w": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)} for w in words]
    (out / "words.json").write_text(json.dumps(wj, indent=0))
    (out / "lines.json").write_text(json.dumps(qa, indent=1))
    dur = len(final) / SR
    print(f"{len(wj)} words, {dur:.2f} s, {len(wj) / dur:.2f} words/s; min line match {min(q['match'] for q in qa):.2f}")


if __name__ == "__main__":
    main()
