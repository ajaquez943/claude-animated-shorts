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
TOTAL = 1746 / 30
# voiced cut: cues are written in the original scene time and moved onto the voice timeline
WARP = [(0, 0), (0.84, 1.34), (2.7, 3.44), (4.43, 5.86), (5.87, 8.28), (8.68, 9.86), (10.51, 13.06), (14.22, 15.22), (17.7, 16.56),
        (19.09, 19.24), (20.59, 21.14), (23.27, 24.38), (26.76, 25.72), (28.71, 27.56), (31.38, 31.32), (33.37, 33.16), (36.67, 35.6),
        (37.7, 36.66), (38.76, 38.26), (41.08, 41.7), (42.91, 43.86), (45.43, 46.58), (46.48, 47.8), (51.51, 51.46), (52.25, 52.54),
        (55.36, 54.96), (57.5, 58.76)]


def W(s):
    for (a0, b0), (a1, b1) in zip(WARP, WARP[1:]):
        if s < b1:
            return a0 + (s - b0) / (b1 - b0) * (a1 - a0)
    return WARP[-1][0] + s - WARP[-1][1]

rng = np.random.default_rng(7)
mix = np.zeros((int(TOTAL * SR) + SR, 2), dtype=np.float64)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, r=0.2, sustain=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    return e * np.exp(-t / r) if sustain is None else e


def put(at, sig, gain=1.0, pan=0.0):
    put_raw(W(at), sig, gain, pan)


def put_raw(at, sig, gain=1.0, pan=0.0):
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
    start, end = W(start), min(W(end), TOTAL)
    fade_from = None if fade_from is None else W(fade_from)
    n = int((end - start) / BEAT)
    for b in range(n):
        at = start + b * BEAT
        g = 1.0 if fade_from is None or at < fade_from else max(0.0, 1 - (at - fade_from) / (end - fade_from))
        ch = chords[(b // 4) % len(chords)]
        if not minor or b % 2 == 0:
            put_raw(at, kick(), (0.55 if not minor else 0.45) * g)
        if not minor and b % 2 == 1:
            put_raw(at, clap(), 0.22 * g)
        if not minor:
            put_raw(at + BEAT / 2, hat(), 0.18 * g, 0.3)
        put_raw(at, pluck(midi(ch[0] - 12), 0.42, 0.9), 0.35 * g)
        for k in range(2):
            put_raw(at + k * BEAT / 2, pluck(midi(ch[(b * 2 + k) % 3] + 12), 0.3, 0.5), (0.16 if not minor else 0.12) * g, -0.3 + 0.6 * k)
        if b % 4 == 0:
            put_raw(at, pad(midi(ch[0]), 4 * BEAT, 0.3), (0.6 if not minor else 0.8) * g)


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
MAJOR = [(62, 66, 69), (67, 71, 74), (62, 66, 69), (57, 61, 64)]
MINOR = [(57, 60, 64), (53, 57, 60), (55, 59, 62), (52, 56, 59)]
def hit(at, g=1.0, pan=0.0):
    put(at, crack(0.25), 0.8 * g, pan); put(at, thump(0.2), 0.8 * g, pan); put(at, taiko(0.5), 0.8 * g, pan)
# night rooftop: you become a reaper
put(0.0, pad(midi(45), 5.9, 1.0), 0.5); put(0.0, pad(midi(52), 5.9, 1.0), 0.3)
put(1.0, whoosh(0.4, True), 0.4); put(1.34, zap(0.5), 0.6); hit(1.34); put(1.34, subdrop(1.4), 0.9); put(1.34, bell(midi(81), 1.6), 0.15)
for i, m in enumerate((76, 81, 84)):
    put(3.5 + i * 0.2, bell(midi(m), 1.4), 0.1)
# the cell
put(5.86, pad(midi(40), 4.0, 0.6), 0.8); put(5.86, lp(noise(4.0), 300) * 0.25, 1.0)
put(8.28, subdrop(1.6), 1.0); put(8.28, horn(1.4, 55), 0.7); put(8.28, bell(midi(57), 1.4), 0.3); put(8.28, thump(0.4), 0.9)
# the gate, the captain
groove(9.86, 24.38, MINOR, minor=True)
put(13.06, lp(noise(0.5), 1500) * np.exp(-t_(0.5) * 8), 0.6); put(13.06, bell(midi(64), 0.8), 0.25)
put(14.16, thump(0.4), 1.0); put(14.16, crack(0.3), 0.6); put(14.16, subdrop(0.8), 0.6)
# the cannon
put(16.2, whoosh(0.4, True), 0.4); put(16.56, thunder(1.4), 0.8); put(16.56, subdrop(1.6), 1.0); hit(16.56, 1.2)
put(16.7, hp(noise(2.5), 900) * np.linspace(1, 0, int(2.5 * SR)) * 0.3, 1.0)
for i in range(4):
    put(19.24 + i * 0.08, zap(0.35), 0.4, -0.6 + i * 0.4)
put(19.24, whoosh(0.8), 0.5)
# reaper after reaper
for i, at in enumerate((21.64, 22.39, 23.14, 23.84)):
    put(at - 0.15, whoosh(0.2), 0.3, (-1) ** i * 0.4); hit(at, 1.0, (-1) ** i * 0.3)
# the brute
put(24.38, horn(1.4, 49), 0.8); put(24.6, growl(1.0), 0.6)
put(25.6, whoosh(0.2), 0.5); put(25.72, crack(0.4), 1.2); put(25.72, subdrop(1.8), 1.2); put(25.72, thunder(1.6), 0.8); put(25.72, thump(0.5), 1.0)
# inner world: your sword's spirit
put(27.56, pad(midi(50), 5.6, 1.6), 0.6); put(27.56, pad(midi(57), 5.6, 1.6), 0.4); put(27.56, pad(midi(62), 5.6, 1.6), 0.25)
for i, m in enumerate((74, 78, 81, 86, 81, 78)):
    put(28.0 + i * 0.5, bell(midi(m), 1.6), 0.08)
put(31.0, whoosh(0.4, True), 0.4); put(31.32, subdrop(1.2), 0.8); put(31.32, bell(midi(86), 2.0), 0.15); put(31.36, bell(midi(90), 2.0), 0.12)
# training: three days to the final form
groove(33.16, 36.66, MINOR, minor=True)
for n in range(9):
    at = 33.16 + n / 3.4
    if at < 35.5: put(at, taiko(0.4) if n % 2 == 0 else thump(0.15), 0.4 + 0.05 * n)
put(35.3, whoosh(0.4, True), 0.5); put(35.6, thunder(1.4), 1.0); put(35.6, subdrop(1.4), 1.2); put(35.6, zap(0.5), 0.6); hit(35.6, 1.3)
# the hill: landing, the twist, the fake death, the orb
put(36.66, whoosh(0.7), 0.6); hit(37.36, 1.1); put(37.36, subdrop(1.0), 0.8)
put(38.26, bell(midi(62), 1.6), 0.35); put(38.32, bell(midi(61), 1.6), 0.3); put(38.26, pad(midi(38), 3.4, 0.4), 0.8)
put(41.7, pad(midi(45), 2.2, 0.6), 0.5); put(42.4, fizzle(1.4), 0.5)
for i in range(10):
    put(42.4 + i * 0.12, bell(midi(93 + (i % 3) * 2), 0.4), 0.04, -0.5 + i * 0.1)
put(43.86, buzz(2.6), 0.35); put(43.86, pad(midi(41), 2.7, 0.5), 0.7)
# he takes off his glasses
put(46.58, pad(midi(38), 4.9, 0.8), 0.9); put(46.58, pad(midi(44), 4.9, 0.8), 0.5)
put(47.5, whoosh(0.3), 0.3); put(47.8, subdrop(1.8), 1.0); put(47.8, bell(midi(50), 2.4), 0.35); put(47.8, growl(1.2), 0.4)
# going home
groove(51.46, TOTAL, MAJOR, fade_from=57.4)
for i, m in enumerate((81, 86, 90)):
    put(52.54 + i * 0.18, bell(midi(m), 2.0), 0.12)
put(54.96, pad(midi(50), 4.6, 1.5), 0.4)

# ---------------------------------------------------------------- master
mix = mix[: int(TOTAL * SR)]
mix /= np.max(np.abs(mix)) / 0.89
out = Path(sys.argv[1] if len(sys.argv) > 1 else "public/reaper/sound_voiced.wav")
out.parent.mkdir(parents=True, exist_ok=True)
raw = out.with_suffix(".raw.wav")
sf.write(raw, mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", str(SR), str(out)], check=True)
raw.unlink()
print(f"wrote {out} ({TOTAL:.2f} s)")
