"""Check a finished short against the first-10-seconds rules in what-if/HOOK.md.

Usage: python what-if/templates/hook_check.py <video.mp4> <captions.json> [anchors.json]
Prints PASS/FAIL per rule and exits 1 if any rule fails. Run it before delivering every episode.
"""
import json, re, subprocess, sys

import numpy as np

video, caps_path = sys.argv[1], sys.argv[2]
anchors = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else None
caps = json.load(open(caps_path))
fails = 0


def report(ok, rule, detail):
    global fails
    fails += not ok
    print(f"{'PASS' if ok else 'FAIL'}  {rule}: {detail}")


def frames(t0, t1, w=54, h=96, fps=10):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", str(t0), "-t", str(t1 - t0), "-i", video,
                          "-vf", f"fps={fps},scale={w}:{h},format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)


# 1. frame 1 is bright and already moving
f = frames(0, 1.0)
luma, motion = f[0].mean(), np.abs(f[min(5, len(f) - 1)] - f[0]).mean()
report(luma > 35, "Frame 1 is not dark", f"mean brightness {luma:.0f}/255 (need > 35)")
report(motion > 4, "Something moves in the first 0.5 s", f"change {motion:.1f} (need > 4)")

# 2. the first sentence carries the stakes: "What if you ___, and ___?"
first_end = anchors["n01"][1] if anchors else None
first = " ".join(c["text"] for c in caps if first_end is None or c["start"] < first_end) if first_end else caps[0]["text"]
report(bool(re.search(r",?\s(and|but)\s", first, re.I)), "First line names the stakes", f'"{first}"')
if first_end:
    report(first_end <= 6.0, "First line ends by 0:06", f"{first_end:.1f} s")

# 3. no spoken spoiler warning
sp = [c["text"] for c in caps if re.search(r"spoiler", c["text"], re.I)]
report(not sp, "No spoken spoiler warning", "none" if not sp else f'"{sp[0]}" (put a SPOILERS tag on screen instead)')

# 5. a new shot at least every 3 s until 0:15
f = frames(0, 15.5)
d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))
cuts = [0.0] + [round((i + 1) / 10, 1) for i in np.where(d > 18)[0]] + [15.0]
gaps = np.diff(cuts)
worst = int(np.argmax(gaps))
report(gaps.max() <= 3.2, "A new shot every <= 3 s before 0:15",
       f"{len(cuts) - 2} cuts; longest hold {gaps.max():.1f} s at {cuts[worst]:.1f}-{cuts[worst + 1]:.1f} s")

# 6. tight voice in the intro
if anchors:
    ks = sorted(anchors)
    g = [(b, anchors[b][0] - anchors[a][1]) for a, b in zip(ks, ks[1:]) if anchors[b][0] < 15]
    bad = [f"{k} {x:.2f}s" for k, x in g if x > 0.35]
    report(not bad, "Voice gaps <= 0.35 s before 0:15", "ok" if not bad else ", ".join(bad))

# 9. captions from frame 0
report(caps[0]["start"] <= 0.1, "Captions on screen from frame 0", f"first caption at {caps[0]['start']} s")

print("\nHOOK CHECK:", "PASS" if not fails else f"{fails} FAIL(S): fix before delivering (see what-if/HOOK.md)")
sys.exit(1 if fails else 0)
