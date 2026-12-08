"""Score + sound effects for "What If You Lived in a Ninja World?" (captions-only), synthesised with numpy.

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
TOTAL = 1636 / 30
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
BEAT = 0.5


def groove(start, end, chords, minor=False, fade_from=None):
    n = int((end - start) / BEAT)
    for b in range(n):
        at = start + b * BEAT
        g = 1.0 if fade_from is None or at < fade_from else max(0.0, 1 - (at - fade_from) / (end - fade_from))
        ch = chords[(b // 4) % len(chords)]
        if not minor or b % 2 == 0:
            put(at, kick(), (0.55 if not minor else 0.45) * g)
        if not minor and b % 2 == 1:
            put(at, clap(), 0.22 * g)
        if not minor:
            put(at + BEAT / 2, hat(), 0.18 * g, 0.3)
        put(at, pluck(midi(ch[0] - 12), 0.42, 0.9), 0.35 * g)
        for k in range(2):
            put(at + k * BEAT / 2, pluck(midi(ch[(b * 2 + k) % 3] + 12), 0.3, 0.5), (0.16 if not minor else 0.12) * g, -0.3 + 0.6 * k)
        if b % 4 == 0:
            put(at, pad(midi(ch[0]), 4 * BEAT, 0.3), (0.6 if not minor else 0.8) * g)


def hash01(i):
    x = np.sin(i * 127.1) * 43758.5453
    return float(x - np.floor(x))


def taiko(d=0.5):
    t = t_(d); f = 70 * np.exp(-t * 6) + 45
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) + lp(noise(d), 900) * np.exp(-t * 30) * 0.4) * 0.9


# hook: dusk wind + taiko, energy ignites on "NINJA"
put(0.0, lp(noise(4.8), 500) * 0.08, 1.0, -0.2)
put(0.0, pad(midi(38), 3.4, 0.8), 1.0)
for at in (0.0, 0.75, 1.5, 1.88, 2.25, 3.0):
    put(at, taiko(), 0.7)
put(3.2, whoosh(0.4), 0.4); put(3.3, subdrop(), 0.8); put(3.3, bell(midi(81), 2.0), 0.14, 0.2); put(3.3, taiko(0.8), 0.9)
# wins: D minor, driving (Dm Bb C Am)
WIN = [(62, 65, 69), (58, 62, 65), (60, 64, 67), (57, 60, 64)]
groove(4.82, 26.92, WIN)
for b in range(int((26.92 - 4.82) / 1.0)):
    put(4.82 + b * 1.0, taiko(0.4), 0.35, 0.2)
put(6.9, whoosh(0.3), 0.3)
put(8.6, whoosh(0.45, True) * 0.6, 0.4)
put(9.05, subdrop(1.4), 0.9); put(9.05, crack(0.3), 0.6); put(9.05, thump(0.25), 0.8)
put(10.55, lp(noise(0.9), 1800) * np.minimum(1, t_(0.9) / 0.05) * np.exp(-t_(0.9) * 1.5), 0.6)  # fire roar
put(10.55, whoosh(0.8), 0.4)
put(11.85, crack(0.2), 0.5)
for i, m in enumerate((88, 91, 95, 98)):
    put(11.87 + i * 0.04, bell(midi(m), 1.4), 0.08)  # the waterfall freezes
for i in range(9):
    put(13.55 + i * 0.1, lp(noise(0.25), 1200) * np.exp(-t_(0.25) * 14), 0.25, -0.6 + i * 0.15)  # clone puffs
for i in range(3):
    put(15.35 + i * 0.12, thump(0.2), 0.8); put(15.35 + i * 0.12, crack(0.12), 0.35)
put(17.85, taiko(0.9), 1.0); put(17.85, subdrop(1.5), 0.8)
put(18.4, whoosh(1.0), 0.5); put(18.5, lp(noise(1.5), 400) * 0.25, 1.0)
put(19.35, growl(1.0), 0.8); put(19.35, subdrop(1.2), 0.5)
for i in range(6):
    put(20.5 + i * 0.3, flip(), 0.4)  # footsteps up the wall
for i in range(5):
    put(22.36 + i * 0.25, lp(noise(0.3), 2200) * np.exp(-t_(0.3) * 10), 0.35, -0.4 + i * 0.2)  # splashes
put(25.3, whoosh(0.3), 0.3); put(25.4, bell(midi(86), 1.4), 0.2); put(25.4, subdrop(1.0), 0.5)
for i in range(16):
    put(25.45 + hash01(i) * 1.3, clap(), 0.18, hash01(i + 9) - 0.5)  # the crowd cheers
# the secret: music drops out, a dark drone; the wolf
put(26.92, pad(midi(38), 5.3, 0.6), 1.0); put(26.92, pad(midi(45), 5.3, 0.6), 0.5)
put(29.4, whoosh(0.6), 0.4); put(29.6, growl(1.6), 0.9); put(29.6, subdrop(2.0), 0.9)
put(30.6, zap(0.5), 0.3); put(30.62, bell(midi(74), 1.6), 0.15)
put(32.26, pad(midi(50), 2.3, 0.3), 0.8)
put(33.0, whoosh(0.5), 0.5); put(33.1, subdrop(1.2), 0.9); put(33.1, taiko(0.8), 0.9); put(33.1, bell(midi(86), 1.4), 0.15)
# catch sting
put(34.58, bell(midi(67), 0.6) * 1.2, 0.5); put(34.7, bell(midi(62), 1.6) * 1.2, 0.5); put(34.58, subdrop(1.2), 0.4)
# the dark half: Dm minor groove
groove(36.56, 46.04, [(62, 65, 69), (58, 62, 65), (57, 61, 64), (62, 65, 69)], minor=True, fade_from=45.0)
for i in range(6):
    put(37.95 + i * 0.18, whoosh(0.25), 0.25, -0.5 + i * 0.2)  # rivals land
for i in range(9):
    put(43.3 + i * 0.17, hp(noise(0.2), 2500) * np.exp(-t_(0.2) * 18), 0.25, -0.5 + hash01(i))  # star blades
put(44.95, thump(0.15), 0.8); put(44.95, crack(0.1), 0.5)
# losing control: heartbeat, growl, the wolf takes over
for i in range(7):
    at = 46.04 + i * (0.55 - i * 0.04)
    put(at, thump(0.2), 0.7); put(at + 0.14, thump(0.18), 0.5)
put(46.6, growl(1.8) * np.linspace(0.3, 1, int(1.8 * SR)), 0.8)
put(48.25, subdrop(2.2), 1.0); put(48.25, growl(1.4), 1.0); put(48.25, crack(0.3), 0.6); put(48.25, taiko(0.9), 1.0)
# the end: a quiet night, one bell on "ninja"
put(49.78, pad(midi(50), 4.2, 1.0), 0.8); put(49.78, pad(midi(57), 4.2, 1.0), 0.4)
put(51.6, bell(midi(81), 2.4), 0.14); put(52.4, bell(midi(74), 2.4), 0.1)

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
