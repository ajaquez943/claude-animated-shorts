"""Score + sound effects for "What If You Couldn't Feel Pain?" (captions-only), synthesised with numpy.

Usage: python scripts/sound_no_pain.py public/no-pain/sound.wav
Every cue is timed in video seconds to captions.json / story.ts. All original synthesis: no samples, no licences.
  0.00  near-silence: a low drone breathing in
  2.35  "ANY pain?": sub drop + shimmer (the eyes ignite)
  4.14  the wins: 120 BPM major groove (C G Am F), kick / clap / pluck bass / arpeggio
  32.36 "Here's the catch.": the music cuts, catch sting G4 -> D4 (series cue), 0.4 s of room tone
  34.34 the catch: minor variant (Am F C E), half-time, softer
  51.92 "And one day...": everything drops out
  54.82 "without feeling a thing.": one low hit, long tail
"""
import subprocess, sys
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
TOTAL = 1739 / 30
rng = np.random.default_rng(7)
mix = np.zeros((int(TOTAL * SR) + SR, 2), dtype=np.float64)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, r=0.2, sustain=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    return e * np.exp(-t / r) if sustain is None else e


def put(at, sig, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= len(mix):
        return
    sig = sig[: len(mix) - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    mix[i:i + len(sig), 0] += sig * gain * l * 1.414
    mix[i:i + len(sig), 1] += sig * gain * r * 1.414


def lp(x, cutoff):
    """one-pole low-pass"""
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc; y[i] = acc
    return y


def hp(x, cutoff):
    return x - lp(x, cutoff)


def noise(d):
    return rng.standard_normal(int(d * SR))


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------- instruments
def kick(d=0.35):
    t = t_(d); f = 45 + 110 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def clap(d=0.25):
    n = hp(noise(d), 900) * np.exp(-t_(d) * 22)
    return lp(n, 5000) * 0.9


def hat(d=0.06):
    return hp(noise(d), 7000) * np.exp(-t_(d) * 60) * 0.5


def pluck(f, d=0.35, bright=0.6):
    t = t_(d)
    s = np.sin(2 * np.pi * f * t) + bright * 0.5 * np.sin(4 * np.pi * f * t) + bright * 0.25 * np.sin(6 * np.pi * f * t)
    return s * env(len(t), 0.003, d * 0.35) * 0.5


def bell(f, d=1.2):
    t = t_(d)
    s = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 10)
    return s * env(len(t), 0.002, d * 0.3) * 0.5


def pad(f, d, a=0.4):
    t = t_(d)
    s = sum(np.sin(2 * np.pi * f * k * (1 + 0.002 * j) * t) / k for k in (1, 2, 3) for j in (-1, 1))
    e = np.minimum(1, t / a) * np.minimum(1, (d - t) / a)
    return lp(s, 1800) * e * 0.12


def whoosh(d=0.6, up=True):
    n = noise(d); t = t_(d)
    cut = (300 + 4000 * (t / d if up else 1 - t / d))
    y = np.zeros_like(n); acc = 0.0
    for i, v in enumerate(n):
        a = np.exp(-2 * np.pi * cut[i] / SR); acc = (1 - a) * v + a * acc; y[i] = acc
    return y * np.sin(np.pi * t / d) * 0.8


def subdrop(d=2.2):
    t = t_(d); f = 70 * np.exp(-t * 1.2) + 28
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) * np.minimum(1, t / 0.01)


def boing(d=0.45, f0=300, f1=700):
    t = t_(d); f = f0 + (f1 - f0) * (1 - np.exp(-t * 12)) + 40 * np.sin(2 * np.pi * 18 * t) * np.exp(-t * 5)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * 0.5


def crack(d=0.18):
    return hp(noise(d), 1500) * np.exp(-t_(d) * 40) + kick(d) * 0.3


def thump(d=0.15):
    t = t_(d); return np.sin(2 * np.pi * np.cumsum(90 + 60 * np.exp(-t * 40)) / SR) * np.exp(-t * 25)


def chomp(d=0.16):
    return lp(noise(d), 1200) * np.exp(-t_(d) * 30) + thump(d) * 0.4


def snip(d=0.12):
    a = hp(noise(0.03), 4000) * np.exp(-t_(0.03) * 120)
    s = np.zeros(int(d * SR)); s[: len(a)] += a; s[int(0.06 * SR): int(0.06 * SR) + len(a)] += a * 0.8
    return s


def sizzle(d):
    n = hp(noise(d), 3000) * (0.6 + 0.4 * (rng.random(int(d * SR)) > 0.97))
    return n * np.minimum(1, t_(d) / 0.8) * 0.25


def sniff(d=0.28):
    t = t_(d); return hp(lp(noise(d), 3500), 800) * np.sin(np.pi * t / d) ** 2 * 0.6


def growl(d=1.0):
    t = t_(d); n = lp(noise(d), 400) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
    return n * np.sin(np.pi * np.minimum(1, t / d)) * 1.4


def fizzle(d=0.8):
    t = t_(d); n = hp(noise(d), 2000) * (rng.random(int(d * SR)) > 0.9)
    return n * np.exp(-t * 3) * 0.6 + whoosh(d, False) * 0.2


def zap(d=0.3):
    t = t_(d); f = 1800 * np.exp(-t * 8) + 200
    return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t * 10) * 0.25


def flip(d=0.1):
    return lp(hp(noise(d), 1500), 6000) * np.exp(-t_(d) * 35) * 0.6


# ---------------------------------------------------------------- score
BEAT = 0.5  # 120 BPM


def groove(start, end, chords, minor=False):
    bar = 4 * BEAT
    n = int((end - start) / BEAT)
    for b in range(n):
        at = start + b * BEAT
        ch = chords[(b // 4) % len(chords)]
        if not minor or b % 2 == 0:
            put(at, kick(), 0.55 if not minor else 0.45)
        if not minor and b % 2 == 1:
            put(at, clap(), 0.22)
        if not minor:
            put(at + BEAT / 2, hat(), 0.18, 0.3)
        put(at, pluck(midi(ch[0] - 12), 0.42, 0.9), 0.35)
        for k in range(2):
            note = ch[(b * 2 + k) % 3] + 12 + (0 if not minor else -0)
            put(at + k * BEAT / 2, pluck(midi(note), 0.3, 0.5), 0.16 if not minor else 0.12, -0.3 + 0.6 * k)
        if b % 4 == 0:
            put(at, pad(midi(ch[0]), bar, 0.3), 0.6 if not minor else 0.8)


# intro drone
put(0.0, pad(midi(33), 2.6, 1.2), 1.4)
put(2.35, subdrop(), 0.9)
put(2.3, whoosh(0.5), 0.35)
put(2.35, bell(midi(81), 2.0), 0.12, 0.2)
put(2.35, pad(midi(45), 1.8, 0.05), 0.8)
# wins: major groove (C G Am F)
groove(4.14, 32.36, [(60, 64, 67), (55, 59, 62), (57, 60, 64), (53, 57, 60)])
# catch sting: music cuts, G4 -> D4, room tone
put(32.36, bell(midi(67), 0.6) * 1.2, 0.5)
put(32.48, bell(midi(62), 1.6) * 1.2, 0.5)
put(32.36, subdrop(1.2), 0.4)
put(32.6, lp(noise(1.6), 300) * 0.02, 1.0)
# catch: minor variant (Am F C E)
groove(34.34, 51.92, [(57, 60, 64), (53, 57, 60), (48, 52, 55), (52, 56, 59)], minor=True)
# ending: silence, then one low hit on the last line
put(54.82, subdrop(3.0), 1.0)
put(54.82, pad(midi(33), 3.1, 0.02) * np.exp(-t_(3.1) * 1.0), 1.2)

# ---------------------------------------------------------------- sound effects (story.ts times)
put(4.42, whoosh(0.4), 0.25)                     # sitting up
put(7.05, whoosh(0.25), 0.3); put(7.08, thump(), 0.4)  # ZERO.
put(8.6, lp(noise(0.7), 2500) * 0.05, 1.0, 0.4)  # ant patter
put(9.35, zap(), 0.5); put(9.43, fizzle(), 0.5)  # sting + the pain spark fizzles
put(10.4, boing(0.4, 500, 380), 0.25)            # ant's "?"
put(11.5, whoosh(0.35), 0.25); put(12.02, crack(), 0.6); put(12.03, thump(), 0.5)  # jump, SNAP
for i in range(4):
    put(12.71 + (i + 1) / 2.2 - 0.04, thump(), 0.45)  # dribbles
put(13.9, whoosh(0.5), 0.3); put(14.5, hp(noise(0.35), 2500) * np.exp(-t_(0.35) * 8) * 0.5, 0.6)  # shot, swish
put(15.25, growl(0.6), 0.55); put(15.55, chomp(), 0.7)
for i in range(6):
    put(15.8 + i * 0.42, growl(0.35), 0.35, -0.3)   # shakes
put(18.4, boing(0.45, 420, 300), 0.3)            # bear gives up
put(21.95, boing(), 0.3)                          # "?" in the hospital
put(24.55, whoosh(0.7), 0.5); put(24.61, subdrop(1.2), 0.7); put(24.61, crack(0.3), 0.3)  # UNBREAKABLE
put(26.25, thump(0.25), 0.7); put(26.25, lp(noise(0.3), 800) * np.exp(-t_(0.3) * 12), 0.6)  # door bang
put(27.3, lp(noise(0.12), 1800) * np.exp(-t_(0.12) * 30) + thump(0.12) * 0.6, 0.9)  # muffled cartoon "pop"
put(29.6, whoosh(0.6, False) * 0.3, 0.4)         # smoke curl
for i in range(6):
    put(34.4 + i * 0.25, bell(midi(88), 0.25), 0.07, 0.5)  # alarm bell ringing
put(35.87, snip(), 0.8); put(35.9, fizzle(0.5), 0.3)
for i in range(4):
    put(38.75 + i * 0.6, chomp(), 0.55)
put(41.7, zap(0.4), 0.35)                         # x-ray flash
for i in range(4):
    put(43.17 + i * 0.22, flip(), 0.6)            # calendar pages
put(44.6, sizzle(3.5), 1.0, -0.2)
put(46.15, sniff(), 0.6, 0.4); put(46.55, sniff(), 0.6, 0.4)
put(47.05, boing(0.3, 700, 900), 0.25)
for at in (48.4, 49.2, 49.95, 50.75):
    put(at, pluck(midi(84), 0.4, 1.0), 0.35); put(at, thump(), 0.3)

# ---------------------------------------------------------------- master
mix = mix[: int(TOTAL * SR)]
mix /= np.max(np.abs(mix)) / 0.89
out = Path(sys.argv[1] if len(sys.argv) > 1 else "public/no-pain/sound.wav")
out.parent.mkdir(parents=True, exist_ok=True)
raw = out.with_suffix(".raw.wav")
sf.write(raw, mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", str(SR), str(out)], check=True)
raw.unlink()
print(f"wrote {out} ({TOTAL:.2f} s)")
