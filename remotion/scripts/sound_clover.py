"""Score + sound effects for "What If You Were in Black Clover?" (Crazy Theory #10), synthesised with numpy.

Usage: python scripts/sound_clover.py public/clover/sound.wav. Cues are timed to src/videos/clover/anchors.json (voice line starts).
All original synthesis: no samples, no licences.
"""
import subprocess, sys
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
import json
A = json.load(open("src/videos/clover/anchors.json"))
CAPS = json.load(open("src/videos/clover/captions.json"))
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



HERO = [(50, 54, 57), (47, 50, 54), (43, 47, 50), (45, 49, 52)]   # D Bm G A
SAD2 = [(47, 50, 54), (43, 47, 50), (50, 54, 57), (45, 49, 52)]   # Bm G D A
EVIL = [(49, 52, 56), (45, 49, 52), (50, 53, 57), (44, 47, 51)]


def slash(at, g=1.0):
    put(at - 0.05, whoosh(0.3, True), 0.7 * g); put(at, crack(0.2), 0.8 * g); put(at, subdrop(0.8), 0.6 * g)


def sparkle(at, n=8, g=0.1, base=84):
    for i in range(n):
        put(at + i * 0.07, bell(midi(base + (i * 5) % 12), 0.8), g, -0.6 + i * 0.15)


# hook: a bright magic-town riff, sparkles, the sword swing
groove(0.0, s("n03"), HERO)
sparkle(0.3, 10, 0.08); slash(1.15, 0.9)
put(s("n02") - 0.1, thump(0.2), 1.0); put(s("n02") - 0.1, crack(0.2), 0.6)
# the church: a quiet music box, wind
put(s("n03"), lp(noise(e("n03") - s("n03") + 0.3), 500) * 0.1, 1.0)
for i in range(int((e("n03") - s("n03")) / 0.42)):
    put(s("n03") + i * 0.42, bell(midi([74, 78, 81, 78, 76, 74, 71, 74][i % 8]), 1.0), 0.09)
put(s("n03"), pad(midi(47), e("n03") - s("n03") + 0.4, 0.5), 0.5)
# magic everywhere, then you: nothing (a sad trombone fall)
groove(s("n04"), at_("n04", 0.7), HERO, fade_from=at_("n04", 0.55))
sparkle(s("n04") + 0.2, 6, 0.08)
F = at_("n04", 0.72)
for i, m in enumerate((55, 54, 53, 50)):
    put(F + i * 0.28, horn(0.4 if i < 3 else 0.9, midi(m)), 0.5)
# the dream: big hopeful swell
choir(s("n05"), HERO[0], e("n05") - s("n05") + 0.4, 0.5); stab(at_("n05", 0.4), HERO[0], 0.45, 1.6); sparkle(at_("n05", 0.45), 10, 0.08, 86)
# the tower: books flutter, a golden chime for the rival, a thud of nothing for you
put(s("n06"), pad(midi(45), e("n06") - s("n06") + 0.3, 0.4), 0.6)
for i in range(8): put(s("n06") + 0.2 + i * 0.25, flip(), 0.3, -0.6 + i * 0.15)
chime(at_("n06", 0.55), 0.18, 84)
put(at_("n06", 0.85), thump(0.2), 0.6); put(at_("n06", 0.85) + 0.3, boing(0.4, 300, 180), 0.3)
# the thief: tense drums, chains, the black book's arrival
march(s("n07"), at_("n07", 0.72), EVIL, 0.8, half=True)
for i in range(5): put(s("n07") + 0.3 + i * 0.4, hp(noise(0.08), 2500) * np.exp(-t_(0.08) * 40), 0.3)
B = at_("n07", 0.72)
put(B - 0.8, whoosh(0.8, True), 0.6); put(B, subdrop(1.6), 1.0); stab(B, EVIL[0], 0.55, 1.6); put(B, hiss(1.5), 0.5)
# anti-magic: a slash, glass shattering
C = at_("n08", 0.5)
put(s("n08"), buzz(C - s("n08")), 0.25); slash(C, 1.2)
for i in range(10): put(C + 0.05 + i * 0.04, hp(noise(0.05), 4000) * np.exp(-t_(0.05) * 60), 0.35, -0.6 + i * 0.12)
stab(C + 0.1, HERO[0], 0.5, 1.2)
# squads say no; the bull says yes
groove(s("n09"), s("n10"), HERO, minor=True)
for i in range(4): put(s("n09") + 0.4 + i * 0.35, thump(0.12), 0.5)
put(at_("n09", 0.6), boing(0.35, 400, 800), 0.35); chime(at_("n09", 0.6) + 0.1, 0.12, 79)
# the captain: menacing low drone, then a big stab on SURPASS YOUR LIMITS
L = at_("n10", 0.62)
put(s("n10"), pad(midi(38), L - s("n10"), 0.3), 0.9); heartbeat(s("n10") + 0.3, 2, 0.5)
stab(L, HERO[0], 0.65, 1.8); put(L, subdrop(1.6), 0.8); put(L, crack(0.2), 0.5)
# training: a steady march; the rival's side glitters
sparkle(s("n11"), 6, 0.07, 88)
march(at_("n11", 0.4), s("n12"), HERO, 0.8)
for i in range(int((s("n12") - at_("n11", 0.4)) / 0.43)): put(at_("n11", 0.4) + i * 0.43, whoosh(0.25, i % 2 == 0), 0.25)
# the devil in the book: creepy low choir and a giggle-ish wobble
choir(s("n12"), EVIL[0], e("n12") - s("n12") + 0.3, 0.45)
O = at_("n12", 0.55); put(O, subdrop(1.2), 0.8); put(O + 0.2, boing(0.5, 700, 400), 0.3); put(O + 0.5, boing(0.4, 600, 900), 0.25)
# elves: ghostly shimmer, eerie bells
put(s("n13"), pad(midi(52), e("n13") - s("n13") + 0.3, 0.6), 0.6)
for i in range(6): put(s("n13") + 0.2 + i * 0.5, bell(midi(88 - i * 2), 1.4), 0.07, -0.5 + i * 0.2)
put(at_("n13", 0.6), whoosh(0.7, False), 0.5); put(at_("n13", 0.6), zap(0.3), 0.3)
# the dark kingdom: heavy drums and a grab
march(s("n14"), s("n15"), EVIL, 1.0)
G = at_("n14", 0.62); put(G, subdrop(1.5), 1.0); stab(G, EVIL[3], 0.6, 1.4); put(G, growl(1.0), 0.5)
# the deal: silence, a fist bump, then the devil-power hit
put(s("n15"), pad(midi(37), at_("n15", 0.6) - s("n15"), 0.3), 0.7)
D = at_("n15", 0.6) + 0.2
put(D - 0.2, thump(0.2), 1.0); put(D, crack(0.3), 1.0); put(D, thunder(2.0), 0.8); put(D, subdrop(2.0), 1.0); stab(D, EVIL[0], 0.6, 1.6); put(D + 0.4, growl(1.0), 0.6)
# the rescue: full battle groove, a big slash
march(s("n16"), s("n17"), HERO, 1.1)
slash(at_("n16", 0.55), 1.3); boom(at_("n16", 0.6), 0.7)
# the real villain: a huge bright choir, bells
choir(s("n17"), (50, 55, 59), e("n17") - s("n17") + 0.4, 0.55); sparkle(s("n17") + 0.4, 12, 0.07, 91)
put(s("n17"), subdrop(2.0), 0.6)
# zero magic, never give up: the hero theme comes back loud
groove(s("n18"), s("n19"), HERO)
W = at_("n18", 0.58); stab(W, HERO[0], 0.7, 1.8); put(W, crack(0.2), 0.5); put(W, subdrop(1.2), 0.6)
# the ending: soft plucks over a sunset pad
for i in range(int((TOTAL - s("n19")) / 0.75)):
    ch = HERO[(i // 4) % 4]
    put(s("n19") + i * 0.75, pluck(midi(ch[i % 3] + 12), 0.9, 0.3), 0.16 * max(0.0, 1 - i * 0.75 / (TOTAL - s("n19"))))
put(s("n19"), pad(midi(50), TOTAL - s("n19"), 1.0), 0.5)

# ---------------------------------------------------------------- master
mix = mix[: int(TOTAL * SR)]
mix /= np.max(np.abs(mix)) / 0.89
out = Path(sys.argv[1] if len(sys.argv) > 1 else "public/clover/sound.wav")
out.parent.mkdir(parents=True, exist_ok=True)
raw = out.with_suffix(".raw.wav")
sf.write(raw, mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", str(SR), str(out)], check=True)
raw.unlink()
print(f"wrote {out} ({TOTAL:.2f} s)")
