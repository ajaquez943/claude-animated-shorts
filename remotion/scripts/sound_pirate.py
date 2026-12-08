"""Score + sound effects for "What If You Lived in a Pirate World?" (captions-only), synthesised with numpy.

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
TOTAL = 1590 / 30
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


def thunder(d=2.0):
    t = t_(d); return lp(noise(d), 260) * np.exp(-t * 1.6) * (1 + 0.6 * np.sin(t * 23)) * 1.2


def buzz(d):
    t = t_(d); f = 110 + 60 * t / d
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + hp(noise(d), 3000) * 0.4
    return lp(s, 2500) * (t / d) ** 1.5


def hash01(i):
    x = np.sin(i * 127.1) * 43758.5453
    return float(x - np.floor(x))


def gull(d=0.35):
    t = t_(d); f = 1800 - 900 * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.2


def horn(d=1.6, f0=82):
    t = t_(d); s = sum(np.sin(2 * np.pi * f0 * k * t) / k for k in (1, 2, 3, 4))
    return lp(s, 900) * np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.3) * 0.35


def waves(d, amp=1.0):
    t = t_(d); return lp(noise(d), 500) * (0.55 + 0.45 * np.sin(t * 1.1)) * 0.25 * amp


# harbour at dusk: waves, gulls, a shanty groove fading in (D major, 6/8 feel from the plucks)
put(0.0, waves(4.8), 1.0)
for at in (0.6, 1.9, 3.1):
    put(at, gull(), 0.5, -0.4 + at * 0.2)
SHANTY = [(62, 66, 69), (67, 71, 74), (62, 66, 69), (57, 61, 64)]
groove(0.0, 32.82, SHANTY, fade_from=None)
put(3.5, whoosh(0.3), 0.3); put(3.6, taiko(0.8), 0.8); put(3.6, bell(midi(86), 1.4), 0.12)
# beach: the pearl hums, the touch, the storm
put(4.72, waves(5.4), 0.8)
for i, m in enumerate((86, 90, 93)):
    put(5.6 + i * 0.25, bell(midi(m), 1.2), 0.07)
put(6.75, zap(0.3), 0.3); put(6.75, bell(midi(81), 1.6), 0.12)
put(8.2, whoosh(0.5, True) * 0.6, 0.4)
put(8.65, subdrop(1.6), 0.9); put(8.65, thunder(2.2), 0.8); put(8.65, crack(0.3), 0.6)
for i in range(3):
    put(8.75 + i * 0.25, crack(0.15), 0.4, -0.5 + i * 0.5)
# the tiny boat: wind and spray
put(10.12, hp(noise(4.3), 600) * np.minimum(1, t_(4.3) / 0.3) * 0.18, 1.0)
for i in range(8):
    put(10.4 + i * 0.5, lp(noise(0.3), 2200) * np.exp(-t_(0.3) * 9), 0.3, -0.4 + (i % 3) * 0.4)
put(10.2, whoosh(0.9), 0.5)
# the captain
put(15.0, whoosh(0.35, True), 0.3)
put(15.35, crack(0.3), 0.9); put(15.35, thump(0.25), 0.9); put(15.35, zap(0.4), 0.5); put(15.35, taiko(0.6), 0.8)
put(15.45, boing(0.6, 700, 300), 0.3)
put(16.45, lp(noise(0.8), 1800) * np.exp(-t_(0.8) * 5), 0.7); put(16.45, thump(0.3), 0.5)
put(16.95, taiko(0.8), 0.9); put(16.95, bell(midi(81), 1.2), 0.15); put(17.0, bell(midi(86), 1.2), 0.12)
# the crew: three pops; the parrot squawks
for i, (at, m) in enumerate(((19.45, 74), (20.25, 78), (21.25, 81))):
    put(at, lp(noise(0.3), 1300) * np.exp(-t_(0.3) * 12), 0.4); put(at, pluck(midi(m), 0.4, 0.9), 0.3)
put(21.45, gull(0.25) * 1.4, 0.5); put(21.75, gull(0.2) * 1.4, 0.4)
# the sea monster (storm shot)
put(22.72, hp(noise(3.0), 1500) * 0.09, 1.0); put(22.72, lp(noise(3.0), 350) * 0.3, 1.0)
put(22.75, growl(1.4), 0.9); put(22.75, subdrop(1.4), 0.6); put(23.07, thunder(1.8), 0.4, 0.6)
put(23.52, buzz(1.55), 0.5); put(23.6, whoosh(1.4, True) * 0.5, 0.4)
put(25.07, crack(0.35), 1.0); put(25.07, thunder(1.4), 1.0); put(25.07, subdrop(1.4), 1.0); put(25.07, zap(0.5), 0.6); put(25.07, taiko(0.9), 1.0)
put(25.22, growl(0.9) * np.linspace(1, 0.2, int(0.9 * SR)), 0.6)
# the map
put(25.9, lp(noise(0.6), 3000) * np.exp(-t_(0.6) * 5) * 0.5, 0.5)
for i, m in enumerate((74, 78, 81, 86, 90)):
    put(28.9 + i * 0.06, bell(midi(m), 1.6), 0.1)
put(28.9, subdrop(1.2), 0.4)
# king of the seas
put(30.6, whoosh(0.4), 0.4); put(30.78, subdrop(1.2), 0.9); put(30.78, taiko(0.9), 1.0); put(30.78, bell(midi(86), 1.4), 0.15)
# catch sting
put(32.82, bell(midi(67), 0.6) * 1.2, 0.5); put(32.94, bell(midi(62), 1.6) * 1.2, 0.5); put(32.82, subdrop(1.2), 0.4)
# the dark half: Bm groove, fading out by the calm water
groove(34.7, 44.72, [(59, 62, 66), (55, 59, 62), (54, 57, 61), (59, 62, 66)], minor=True, fade_from=42.0)
put(34.7, waves(3.8), 0.8)
put(35.0, horn(1.8), 0.6); put(36.0, horn(1.4, 73), 0.5, 0.4)
for i in range(4):
    put(36.35 + i * 0.12, whoosh(0.3), 0.25, -0.5 + i * 0.3)
put(39.3, thump(0.25), 1.0); put(39.3, taiko(0.6), 0.8)
for i in range(14):
    put(39.35 + i * 0.05, bell(midi(96 + (i % 4) * 2), 0.3), 0.05, -0.6 + i * 0.09)  # coins
# calm water drains it
put(40.96, waves(3.8, 0.3), 0.6)
put(42.9, fizzle(1.4), 0.5); put(42.9, subdrop(1.8), 0.4)
# overboard, then underwater
put(44.72, waves(2.3), 0.9)
put(46.0, whoosh(0.4), 0.3); put(46.75, lp(noise(0.9), 2000) * np.exp(-t_(0.9) * 4), 0.9); put(46.75, thump(0.3), 0.7)
put(47.0, lp(noise(2.1), 220) * 0.6, 1.0); put(47.0, pad(midi(38), 2.1, 0.3), 0.8)
for i in range(10):
    put(47.1 + i * 0.18, sniff(0.12) * 0.6, 0.3, -0.5 + hash01(i))
# the ending: a quiet night, the shanty returns softly
put(49.04, waves(4.0, 0.6), 0.7)
put(49.04, pad(midi(50), 4.0, 1.0), 0.7); put(49.04, pad(midi(57), 4.0, 1.0), 0.4)
for i, m in enumerate((74, 78, 81, 78, 74, 69)):
    put(49.2 + i * 0.45, pluck(midi(m), 0.6, 0.6), 0.22)
put(51.0, bell(midi(86), 2.2), 0.12)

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
