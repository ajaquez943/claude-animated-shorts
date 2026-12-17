"""Score + sound effects for "What If You Were Jynxzi for a Day?" (Crazy Theory #16), synthesised with numpy.

Usage: python scripts/sound_streamer.py public/streamer/sound.wav. Cues are timed to src/videos/streamer/anchors.json (voice line starts).
All original synthesis: no samples, no licences.
"""
import subprocess, sys
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
import json
A = json.load(open("src/videos/streamer/anchors.json"))
CAPS = json.load(open("src/videos/streamer/captions.json"))
TOTAL = int((CAPS[-1]["end"] + 0.5) * 30 + 0.999) / 30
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


MINOR = [(45, 48, 52), (41, 45, 48), (43, 47, 50), (40, 44, 47)]   # Am F G E
CYBER = [(45, 48, 52), (48, 52, 55), (43, 47, 50), (41, 45, 48)]   # Am C G F
WARM = [(48, 52, 55), (45, 48, 52), (41, 45, 48), (43, 47, 50)]    # C Am F G


def typing(start, end, g=0.22):
    k = 0; at = start
    while at < end:
        put(at, hp(noise(0.03), 3000) * np.exp(-t_(0.03) * 120), g * (0.7 + 0.3 * hash01(k)), -0.3 + 0.6 * hash01(k + 50))
        at += 0.07 + 0.1 * hash01(k + 9); k += 1


def clink(at, g=0.2, m=96):
    put(at, bell(midi(m), 0.5), g); put(at + 0.03, bell(midi(m + 7) * 1.01, 0.4), g * 0.6)


def tick(at, g=0.25, hi=True):
    put(at, hp(noise(0.02), 2000 if hi else 1200) * np.exp(-t_(0.02) * 200), g)


def drone(start, end, m, g=0.5):
    put(start, pad(midi(m), end - start, 0.8), g); put(start, pad(midi(m + 7) * 1.004, end - start, 1.0), g * 0.4, 0.3)


def crowd(start, end, g=0.3):
    d = end - start
    put(start, lp(hp(noise(d), 300), 1500) * np.minimum(1, t_(d) / 0.6) * np.minimum(1, (d - t_(d)) / 0.6) * 0.5, g)


def beep(at, f=1200, d=0.08, g=0.15, pan=0.0):
    t = t_(d); put(at, np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t * 20) * 0.3, g, pan)


def bleep(at, g=0.12, pan=0.0, i=0):
    for k in range(2): beep(at + k * 0.06, [880, 1320, 1100, 1660][(i + k) % 4], 0.05, g, pan)


def ring(at, g=0.12):
    for k in range(6): put(at + k * 0.05, bell(midi(96 + (k % 2) * 3), 0.15), g)


def buzzer(at, g=0.2):
    t = t_(0.35); put(at, lp(np.sign(np.sin(2 * np.pi * 110 * t)), 1500) * np.exp(-t * 4) * 0.4, g)


def honk(at, g=0.4):
    put(at, horn(0.45, 233), g); put(at, horn(0.45, 294), g * 0.8)


def cheer(start, d=2.5, g=0.35):
    crowd(start, start + d, g)
    for i in range(16):
        put(start + 0.1 + i * 0.12 + hash01(i) * 0.08, hp(noise(0.05), 1500) * np.exp(-t_(0.05) * 60), 0.18 * g / 0.35, -0.7 + 1.4 * hash01(i + 3))


def cs(txt):
    return next(c["start"] for c in CAPS if c["text"].startswith(txt))


BRIGHT = [(48, 52, 55), (43, 47, 50), (45, 48, 52), (41, 45, 48)]  # C G Am F
N = lambda i: "n%02d" % i

def fly(start, end, g=0.05):
    d = end - start; t = t_(d); f = 210 + 25 * np.sin(2 * np.pi * 3.1 * t) + 15 * np.sin(2 * np.pi * 7.3 * t)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t))
    put(start, lp(s, 1800), g, 0.3)


def gun(at, g=0.22):
    put(at, crack(0.12), g); put(at, thump(0.1), g * 0.6)


def ding(at, g=0.25, m=88):
    put(at, bell(midi(m), 0.8), g); put(at + 0.12, bell(midi(m + 5), 1.0), g * 0.9)


def doorbell(at, g=0.3):
    put(at, bell(midi(76), 1.2), g); put(at + 0.45, bell(midi(72), 1.4), g)


C = lambda txt: cs(txt)
# n01 hook: a hit on frame 1, a lazy wake-up chime, the RGB hum
put(0.0, thump(0.25), 0.7); put(0.0, whoosh(0.4, True), 0.3); chime(0.1, 0.09, 79)
drone(0.0, s(N(3)), 38, 0.25)
W_ = C("in Jynxzi's room"); put(W_, subdrop(1.2), 0.6); stab(W_, CYBER[0], 0.35, 1.0); sparkle(W_ + 0.1, 8, 0.07, 90)
# n02 the mess: flies, a gross squish, cans clattering, a shrug boing
fly(s(N(2)), s(N(3)), 0.05)
put(s(N(2)) + 0.1, boing(0.4, 600, 180), 0.3); put(C("And it's dirty"), growl(0.6), 0.2)
K_ = C("Cans everywhere")
for i in range(10): clink(K_ + i * 0.07 + hash01(i) * 0.03, 0.12, 88 + (i * 5) % 12)
put(C("But you just carry"), boing(0.35, 300, 700), 0.25)
# n03 three hours of gaming: a game groove and gunfire
groove(s(N(3)), s(N(4)), CYBER)
for i in range(int((s(N(4)) - s(N(3))) / 0.16)):
    at = s(N(3)) + 0.3 + i * 0.16
    if hash01(i) > 0.35: gun(at, 0.12)
for i in range(16): tick(C("For three hours") + i * 0.1, 0.12, i % 2 == 0)
# n04 go live: click, a bright ding, the chat swells, viewer ticks, a chess piece
put(s(N(4)) + 0.15, flip(0.08), 0.5); ding(s(N(4)) + 0.6, 0.25)
crowd(s(N(4)) + 0.7, s(N(5)), 0.18)
for i in range(18): put(C("and fifty thousand") + i * 0.12, bell(midi(96 + (i % 3) * 2), 0.15), 0.05)
put(C("to watch you play chess") + 0.6, thump(0.12), 0.6)
groove(s(N(4)), s(N(6)), BRIGHT)
# n05 wings: stomach growl, doorbell, door, chomps
put(s(N(5)) + 0.2, growl(0.9), 0.35); doorbell(C("so you DoorDash") - 0.2, 0.28); put(C("so you DoorDash") + 0.1, whoosh(0.5, False), 0.3)
for i in range(int((s(N(6)) - C("Chat literally")) / 0.5)): put(C("Chat literally") + 0.2 + i * 0.5, chomp(0.16), 0.5)
# n06 back to the game, the scream, the whole street hears it
for i in range(int((C("and you scream") - s(N(6))) / 0.14)): gun(s(N(6)) + 0.1 + i * 0.14, 0.14)
SC = C("and you scream"); put(SC, subdrop(2.0), 1.0); put(SC, crack(0.3), 0.6); stab(SC, MINOR[0], 0.5, 1.4); put(SC, growl(1.2), 0.4)
O_ = C("the whole internet"); put(O_, thunder(1.8), 0.4); put(O_ - 0.1, whoosh(0.5, True), 0.5)
for i in range(5): put(O_ + 0.1 + i * 0.25, horn(0.4, midi(60 - i)), 0.07)
# n07 eight hours later: fast clock, the end-stream click, power down
for i in range(int((C("you finally end") - s(N(7))) / 0.08)): tick(s(N(7)) + i * 0.08, 0.14, i % 2 == 0)
put(C("you finally end") + 0.2, flip(0.08), 0.5); put(C("you finally end") + 0.4, whoosh(0.7, False), 0.4); put(C("you finally end") + 0.4, pad(midi(45), 1.6, 0.4), 0.3)
# n08 the money: a counting run of coins and a ka-ching
M_ = C("twenty thousand")
for i in range(18): put(M_ - 0.3 + i * 0.09, bell(midi(98 + (i % 4)), 0.12), 0.07)
put(C("From one stream") - 0.05, bell(midi(91), 1.0), 0.3); put(C("From one stream"), bell(midi(96), 1.2), 0.25); sparkle(C("From one stream"), 12, 0.09, 91)
# n09 + n10 bed time: a soft pad and a music box; the headset light blinks (beeps); no fade (loops)
put(s(N(9)), pad(midi(48), TOTAL - s(N(9)), 0.5), 0.5)
for i in range(int((TOTAL - s(N(9))) / 0.4)): put(s(N(9)) + i * 0.4, bell(midi([72, 76, 79, 84, 79, 76, 74, 77][i % 8]), 0.9), 0.09)
for i in range(3): beep(s(N(10)) + 1.25 + i * 0.9, 1760, 0.06, 0.06)
# ---------------------------------------------------------------- master
mix = mix[: int(TOTAL * SR)]
mix /= np.max(np.abs(mix)) / 0.89
out = Path(sys.argv[1] if len(sys.argv) > 1 else "public/streamer/sound.wav")
out.parent.mkdir(parents=True, exist_ok=True)
raw = out.with_suffix(".raw.wav")
sf.write(raw, mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", str(SR), str(out)], check=True)
raw.unlink()
print(f"wrote {out} ({TOTAL:.2f} s)")
