"""Score + sound effects for "What If You Were in Attack on Titan?" (Crazy Theory #8), synthesised with numpy.

Usage: python scripts/sound_titan.py public/titan/sound.wav. Cues are timed to src/videos/titan/anchors.json (voice line starts).
All original synthesis: no samples, no licences.
"""
import subprocess, sys
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
import json
A = json.load(open("src/videos/titan/anchors.json"))
CAPS = json.load(open("src/videos/titan/captions.json"))
TOTAL = int((CAPS[-1]["end"] + 0.8) * 30 + 0.999) / 30
s = lambda k: A[k][0]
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


def thunder(d=2.0):
    t = t_(d); return lp(noise(d), 260) * np.exp(-t * 1.6) * (1 + 0.6 * np.sin(t * 23)) * 1.2


def buzz(d):
    t = t_(d); f = 110 + 60 * t / d
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + hp(noise(d), 3000) * 0.4
    return lp(s, 2500) * (t / d) ** 1.5


def horn(d=1.6, f0=82):
    t = t_(d); s = sum(np.sin(2 * np.pi * f0 * k * t) / k for k in (1, 2, 3, 4))
    return lp(s, 900) * np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.3) * 0.35


def chime(at, g=0.12, base=84):
    for i, m in enumerate((base, base + 4, base + 7, base + 12)):
        put(at + i * 0.07, bell(midi(m), 1.2), g, -0.4 + i * 0.25)


def heartbeat(at, n=4, g=0.9):
    for i in range(n):
        put(at + i * 0.85, thump(0.18), g); put(at + i * 0.85, subdrop(0.3), 0.5 * g)
        put(at + i * 0.85 + 0.22, thump(0.15), 0.7 * g)


e = lambda k: A[k][1]
at_ = lambda k, f: s(k) + (e(k) - s(k)) * f
DARK = [(50, 53, 57), (46, 50, 53), (41, 45, 48), (48, 52, 55)]  # Dm Bb F C
SAD = [(50, 53, 57), (45, 48, 52), (46, 50, 53), (43, 46, 50)]   # Dm Am Bb Gm


def stomp(at, g=0.8):
    put(at, subdrop(0.5), 0.7 * g); put(at, thump(0.25), g); put(at, lp(noise(0.3), 300) * np.exp(-t_(0.3) * 12), 0.5 * g)


def boom(at, g=1.0):
    put(at, kick(0.6), g); put(at, subdrop(2.4), g); put(at, lp(noise(1.6), 700) * np.exp(-t_(1.6) * 2.2), 0.9 * g)
    for i in range(8):
        put(at + 0.15 + i * 0.11, crack(0.15), 0.25 * g * (1 - i / 9), -0.6 + i * 0.15)


def stab(at, ch, g=0.6, d=1.4):
    for m in ch:
        put(at, horn(d, midi(m - 12)), g); put(at, pad(midi(m), d, 0.05), g * 0.8)


def choir(at, ch, d, g=0.5):
    for i, m in enumerate(ch):
        put(at, pad(midi(m + 12), d, 0.6), g); put(at, pad(midi(m + 24) * 1.003, d, 0.8), g * 0.35, -0.3 + 0.3 * i)


def march(start, end, chords, g=1.0, half=False):
    n = int((end - start) / BEAT)
    for b in range(n):
        at = start + b * BEAT
        ch = chords[(b // 4) % len(chords)]
        if not half or b % 2 == 0:
            put(at, taiko(), 0.55 * g)
        if b % 4 == 3 and not half:
            put(at + BEAT / 2, taiko(0.3), 0.3 * g)
        for k in range(4 if not half else 2):
            put(at + k * BEAT / (4 if not half else 2), pluck(midi(ch[k % 3] + 12), 0.22, 0.8), 0.12 * g, -0.4 + 0.25 * k)
        if b % 4 == 0:
            put(at, horn(4 * BEAT, midi(ch[0] - 12)), 0.5 * g); put(at, pad(midi(ch[0]), 4 * BEAT, 0.2), 0.6 * g)


def hiss(d):
    return hp(noise(d), 2500) * np.minimum(1, t_(d) / 0.3) * np.exp(-t_(d) * 1.2) * 0.4


# hook: a drone, then a big stinger as the face rises over the wall; the spoiler stamp
put(0.0, pad(midi(38), 3.2, 0.5), 0.8)
put(0.9, boing(0.3, 300, 800), 0.4); put(1.0, whoosh(0.6, True), 0.4)
stab(2.0, DARK[0], 0.5, 1.2); put(2.0, subdrop(1.6), 0.7)
put(s("n02") - 0.1, thump(0.2), 1.0); put(s("n02") - 0.1, crack(0.2), 0.6)
# the walls: ominous choir, titan footsteps
choir(s("n03"), DARK[0], e("n03") - s("n03") + 0.4, 0.4)
for i in range(6):
    stomp(s("n03") + 0.6 + i * 0.9, 0.5)
# dad's key: a music-box chime, then he's gone
put(s("n04") - 0.15, whoosh(0.3), 0.3); chime(at_("n04", 0.3), 0.16, 81)
for i in range(6):
    put(s("n04") + i * 0.45, bell(midi([74, 77, 81, 79, 77, 74][i]), 1.0), 0.08)
put(s("n04"), pad(midi(45), e("n04") - s("n04") + 0.4, 0.4), 0.5)
# lightning, then the giant face and the kick
T0 = s("n05")
put(T0, lp(noise(e("n06") - T0), 400) * 0.12, 1.0)  # wind
for h in (T0 + 0.5, T0 + 1.3, T0 + 1.9, T0 + 2.6, s("n06") - 0.15):
    put(h, crack(0.25), 0.9); put(h + 0.05, thunder(2.2), 0.8)
put(s("n06"), subdrop(2.2), 1.0); stab(s("n06"), DARK[1], 0.6, 2.0); put(s("n06"), hiss(3.0), 0.6)
boom(at_("n06", 0.62), 1.2)
# your mom: sad strings, a heartbeat, a hit when the titan comes down
choir(s("n07"), SAD[0], s("n09") - s("n07"), 0.45)
heartbeat(s("d08") + 0.2, 3, 0.6)
for i in range(4):
    stomp(s("n09") - 1.5 + i * 0.5, 0.6)
put(s("n09") + 0.55, subdrop(2.0), 1.0); stab(s("n09") + 0.55, SAD[1], 0.6, 2.4); put(s("n09") + 0.55, crack(0.3), 0.5)
# the Survey Corps: the march kicks in; cable zips when you fly
march(s("n10"), s("n11"), DARK)
for i in range(5):
    put(at_("n10", 0.5) + i * 0.32, zap(0.2), 0.25, -0.5 + i * 0.25)
put(at_("n10", 0.5), whoosh(0.8, True), 0.6)
# you turn into a titan: lightning on you, roar
HIT = at_("n11", 0.45)
put(s("n11"), pad(midi(38), HIT - s("n11"), 0.2), 0.7); put(s("n11"), buzz(HIT - s("n11")), 0.25)
put(HIT, crack(0.3), 1.0); put(HIT, thunder(2.5), 1.0); put(HIT, subdrop(2.4), 1.0); put(HIT, hiss(2.0), 0.6)
put(HIT + 1.1, growl(1.4), 0.9); stab(HIT + 1.1, DARK[0], 0.6, 1.4)
# the crazier titans: running footsteps, then a heavy beast thud
march(s("n12"), s("n13") - 0.2, SAD, 0.8, half=True)
for i in range(int((at_("n12", 0.55) - s("n12")) / 0.31)):
    put(s("n12") + i * 0.31, thump(0.2), 0.6); put(s("n12") + i * 0.31, subdrop(0.3), 0.3)
stomp(at_("n12", 0.55), 1.0); put(at_("n12", 0.6), growl(1.0), 0.5)
# the basement: quiet, the door, a reveal chime
put(s("n13") - 0.1, whoosh(0.4), 0.2); put(s("n13"), pad(midi(45), e("n13") - s("n13") + 0.4, 0.4), 0.4)
put(at_("n13", 0.5) - 0.3, fizzle(0.8), 0.4); chime(at_("n13", 0.5) + 0.3, 0.18, 77)
# a whole world: a wide swell; the world hates you: horns and drums
choir(s("n14"), (53, 57, 60), e("n14") - s("n14") + 0.4, 0.5)
for i in range(6):
    put(s("n14") + 0.4 + i * 0.5, bell(midi(81 + (i % 3) * 4), 1.2), 0.07, -0.5 + i * 0.2)
march(s("n15"), s("n16"), SAD, 0.9, half=True)
# your brother: a low uneasy drone
put(s("n16"), pad(midi(37), e("n16") - s("n16") + 0.4, 0.5), 0.9); put(s("n16"), pad(midi(44), e("n16") - s("n16") + 0.4, 0.5), 0.4)
for i in range(4):
    put(s("n16") + 0.5 + i * 1.0, bell(midi(62 - i), 1.4), 0.08)
# the founding power: bright choir and a hit
choir(s("n17"), (50, 54, 57), e("n17") - s("n17") + 0.4, 0.5)
put(at_("n17", 0.55), subdrop(2.0), 1.0); put(at_("n17", 0.55), crack(0.3), 0.5); chime(at_("n17", 0.55), 0.18, 86)
# the Rumbling: heavy drums, every step a stomp
march(s("n18"), s("n19"), DARK, 1.1)
for i in range(int((s("n19") - s("n18")) / 0.7)):
    stomp(s("n18") + i * 0.7, 0.9)
# your friends stop you; goodbye
choir(s("n19"), SAD[2], e("n19") - s("n19") + 0.3, 0.45)
put(s("d20") - 0.1, subdrop(1.0), 0.4)
for i, m in enumerate((74, 72, 69, 67)):
    put(s("d20") + i * 0.5, pluck(midi(m), 1.2, 0.3), 0.22)
# the ending: gentle piano over a pad, fade
for i in range(int((TOTAL - s("n21")) / 0.75)):
    ch = SAD[(i // 4) % 4]
    put(s("n21") + i * 0.75, pluck(midi(ch[i % 3] + 12), 0.9, 0.3), 0.16 * max(0.0, 1 - i * 0.75 / (TOTAL - s("n21"))))
put(s("n21"), pad(midi(50), TOTAL - s("n21"), 1.0), 0.5)

# ---------------------------------------------------------------- master
mix = mix[: int(TOTAL * SR)]
mix /= np.max(np.abs(mix)) / 0.89
out = Path(sys.argv[1] if len(sys.argv) > 1 else "public/titan/sound.wav")
out.parent.mkdir(parents=True, exist_ok=True)
raw = out.with_suffix(".raw.wav")
sf.write(raw, mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", str(SR), str(out)], check=True)
raw.unlink()
print(f"wrote {out} ({TOTAL:.2f} s)")
