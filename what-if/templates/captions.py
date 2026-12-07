"""Caption timeline for a captions-only What If short (no voice).

Usage: python captions.py SCRIPT.md OUT_DIR

Reads the "## Captions" section of SCRIPT.md: one caption chunk per line (2-5 words reads best).
  *word*        highlight in the power colour
  !word!        highlight in alarm red (the catch, danger words)
  {hold=0.6}    extra seconds to hold this chunk (beats, punchlines)
  ---           a beat of 0.35 s empty screen (scene breaks)
Timing is reading time, not speech: max(MIN, PER_WORD * words + BASE) + hold.
Writes captions.json [{"i","text","start","end","words":[{"t","hl"}]}], captions.srt (for checking or uploading as
YouTube subtitles) and prints the total length. The picture (story.ts) is timed to captions.json the same way the
voice pipeline is timed to words.json.
"""
import json, re, sys
from pathlib import Path

PER_WORD, BASE, MIN, BREAK = 0.26, 0.30, 0.8, 0.3


def chunks(md: str) -> list[str]:
    m = re.search(r"^## Captions\n(.*?)(?=^## |\Z)", md, flags=re.S | re.M)
    if not m:
        sys.exit("no '## Captions' section found")
    return [l.strip() for l in m.group(1).splitlines() if l.strip()]


def srt_time(t: float) -> str:
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"


def main() -> None:
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    t, caps = 0.0, []
    for raw in chunks(src.read_text()):
        if raw == "---":
            t += BREAK
            continue
        hold = 0.0
        mh = re.search(r"\{hold=([\d.]+)\}", raw)
        if mh:
            hold = float(mh.group(1)); raw = raw.replace(mh.group(0), "").strip()
        words = []
        for w in raw.split():
            hl = "power" if re.fullmatch(r"\*.+\*\W*", w) else "alarm" if re.fullmatch(r"!.+!\W*", w) else None
            words.append({"t": w.replace("*", "").replace("!", "", 2) if hl == "alarm" else w.replace("*", ""), "hl": hl})
        n = len(words)
        dur = max(MIN, PER_WORD * n + BASE) + hold
        caps.append({"i": len(caps), "text": " ".join(w["t"] for w in words), "start": round(t, 2), "end": round(t + dur, 2), "words": words})
        t += dur
    (out / "captions.json").write_text(json.dumps(caps, indent=1))
    (out / "captions.srt").write_text("\n".join(f"{c['i'] + 1}\n{srt_time(c['start'])} --> {srt_time(c['end'])}\n{c['text']}\n" for c in caps))
    print(f"{len(caps)} captions, {sum(len(c['words']) for c in caps)} words, {t:.1f} s")


if __name__ == "__main__":
    main()
