"""Score + sound effects for "What If School Only Taught You What You Actually Need?", synthesised with numpy.

Usage: python scripts/sound_school.py public/school/sound.wav. Cues are timed to src/videos/school/anchors.json (voice line starts).
All original synthesis: no samples, no licences.
"""
import subprocess, sys
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
import json
A = json.load(open("src/videos/school/anchors.json"))
CAPS = json.load(open("src/videos/school/captions.json"))
TOTAL = int((CAPS[-1]["end"] + 1.2) * 30 + 0.999) / 30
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


def cash(at, g=0.4):
    put(at, bell(midi(100), 0.6), g * 0.5); put(at + 0.08, bell(midi(105), 0.8), g * 0.4)
    put(at, hp(noise(0.12), 2500) * np.exp(-t_(0.12) * 30), g * 0.5)


def rain(start, end, g=0.25):
    d = end - start; t = t_(d)
    n = hp(noise(d), 1500) * (0.5 + 0.5 * (rng.random(len(t)) > 0.996)) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4)
    put(start, lp(n, 7000) * 0.5, g)


def alarm(at, n=4, g=0.25):
    for i in range(n):
        put(at + i * 0.3, np.sign(np.sin(2 * np.pi * 880 * t_(0.14))) * np.exp(-t_(0.14) * 4) * 0.25, g)


def ping(at, g=0.2):
    put(at, bell(midi(91), 0.5), g); put(at + 0.09, bell(midi(96), 0.6), g * 0.8)


def holdmusic(start, end, g=0.12):
    """a cheesy, slightly-too-bright hold-music loop, low-passed like a phone speaker"""
    notes = [72, 76, 79, 76, 74, 77, 81, 77]
    d = end - start; buf = np.zeros(int(d * SR) + SR)
    i = 0
    while i * 0.25 < d:
        sig = pluck(midi(notes[i % 8]), 0.3, 0.9); j = int(i * 0.25 * SR)
        buf[j:j + len(sig)] += sig[: len(buf) - j]; i += 1
    put(start, hp(lp(buf[: int(d * SR)], 2800), 400), g)


def cheer(start, d=2.5, g=0.35):
    crowd(start, start + d, g)
    for i in range(16):
        put(start + 0.1 + i * 0.12 + hash01(i) * 0.08, hp(noise(0.05), 1500) * np.exp(-t_(0.05) * 60), 0.18 * g / 0.35, -0.7 + 1.4 * hash01(i + 3))


def confetti(at, g=0.1):
    put(at, crack(0.2), 0.5); sparkle(at + 0.05, 12, g, 86)


def slam(at, g=1.0):
    put(at - 0.12, whoosh(0.2, False), 0.4 * g); put(at, thump(0.2), g); put(at, lp(noise(0.25), 1800) * np.exp(-t_(0.25) * 22), 0.6 * g); put(at, subdrop(0.8), 0.5 * g)


SAD = [(50, 53, 57), (46, 50, 53), (41, 45, 48), (43, 46, 50)]
BRIGHT = [(48, 52, 55), (43, 47, 50), (45, 48, 52), (41, 45, 48)]  # C G Am F
N = lambda i: "n%02d" % i

# n01 hook: a record-scratch whoosh, then the stack of bills SLAMS on the desk
put(0.0, whoosh(0.35, True), 0.5); put(0.0, crack(0.2), 0.4)
SLAM = at_(N(1), 0.55); slam(SLAM, 1.0); for_ = [put(SLAM + 0.08 + i * 0.05, flip(), 0.35, -0.4 + i * 0.2) for i in range(5)]
drone(0.0, s(N(2)), 48, 0.35)
# n02 board: chalk squeaks, two crosses, a bright groove kicks in
groove(s(N(2)), e(N(3)), BRIGHT)
for i in range(3): put(at_(N(2), 0.3) + i * 0.22, hp(noise(0.15), 3500) * np.sin(np.pi * t_(0.15) / 0.15) * 0.4, 0.35)
# n03 quiet kid: a little sparkle teaser
sparkle(at_(N(3), 0.55), 8, 0.07, 88)
# n04 paycheck: cash register, then a chomp as taxes eat it, a sad "wah"
groove(s(N(4)), e(N(4)), BRIGHT, minor=True)
cash(at_(N(4), 0.3), 0.5); EAT = at_(N(4), 0.55); put(EAT, chomp(), 0.8); put(EAT + 0.18, chomp(), 0.6)
SH = at_(N(4), 0.68); put(SH, boing(0.5, 400, 180), 0.35); put(SH, pad(midi(45), e(N(4)) - SH, 0.2), 0.4)
# n05 cooking: sizzle, then smoke alarm
put(s(N(5)), sizzle(e(N(5)) - s(N(5)) + 0.2), 0.8); alarm(at_(N(5), 0.55), 4, 0.25)
groove(s(N(5)), e(N(5)), BRIGHT, minor=True)
# n06 car: rain, a wrench, a timer ticking
rain(s(N(6)), e(N(6)) + 0.2, 0.3)
for i in range(int((e(N(6)) - s(N(6))) / 0.5)): tick(s(N(6)) + i * 0.5, 0.18, i % 2 == 0)
for i in range(3): clink(at_(N(6), 0.4) + i * 0.3, 0.12, 84)
# n07 customer service: phone ring, then cheesy hold music
for i in range(2): put(s(N(7)) + 0.1 + i * 0.12, bell(midi(88), 0.2), 0.12)
holdmusic(at_(N(7), 0.35), e(N(7)) + 0.1, 0.35)
# n08 houseplant: a soft warm pad, a "boop" sprout, an ominous low note on "repeat the grade"
groove(s(N(8)), e(N(8)), WARM, minor=True)
put(at_(N(8), 0.3), boing(0.35, 500, 900), 0.25); W = at_(N(8), 0.55); put(W, subdrop(0.9), 0.5); put(W, pad(midi(38), e(N(8)) - W, 0.2), 0.5)
# n09-10 the bank account: a hit, a chime on "grows", a deflate on "shrinks"
POP = at_(N(9), 0.6); put(POP - 0.1, whoosh(0.3, True), 0.5); put(POP, thump(0.2), 0.7); chime(POP + 0.05, 0.1, 79)
drone(s(N(9)), at_(N(9), 0.6), 45, 0.4)
groove(s(N(10)), e(N(10)), BRIGHT)
put(s(N(10)) + 0.2, boing(0.5, 300, 900), 0.3); cash(s(N(10)) + 0.3, 0.3)
put(at_(N(10), 0.6), boing(0.6, 600, 150), 0.35)
# n11 sneakers: cash registers going off, then a sad trombone-ish fall
groove(s(N(11)), e(N(11)), BRIGHT)
for i in range(4): cash(s(N(11)) + 0.3 + i * 0.4, 0.2)
BR = at_(N(11), 0.75)
for i, m in enumerate((67, 66, 65, 60)): put(BR + i * 0.25, horn(0.35 if i < 3 else 0.8, midi(m)), 0.5)
# n12 the quiet kid invests: steady clinks building
march(s(N(12)), e(N(12)), WARM, 0.6, half=True)
for i in range(int((e(N(12)) - s(N(12))) / 0.5)): clink(s(N(12)) + i * 0.5, 0.05 + 0.08 * i / 12, 91 + (i * 2) % 12)
# n13 scam: a ping, tense pulse, the CLICK, a crash of alarms
TX = at_(N(13), 0.15); ping(TX, 0.25)
heartbeat(TX + 0.4, 3, 0.4)
CL = at_(N(13), 0.7); tick(CL, 0.6); slam(CL + 0.1, 0.8); alarm(CL + 0.2, 5, 0.22); stab(CL + 0.1, MINOR[0], 0.4, 1.2)
# n14 graduation: a big bright groove, cheers, cap toss whoosh + confetti
groove(s(N(14)), e(N(15)), BRIGHT)
TOSS = at_(N(14), 0.85); put(TOSS - 0.3, whoosh(0.5, True), 0.6); cheer(TOSS - 0.2, 2.2, 0.35); confetti(TOSS + 0.2)
for i in range(3): put(at_(N(14), 0.2) + i * (e(N(14)) - s(N(14))) * 0.2, bell(midi(84 + 4 * i), 0.7), 0.12)
# n15 quiet kid richer than the principal: a swell; the plant-tree grows
TR = at_(N(15), 0.55); choir(TR, WARM[0], e(N(15)) - TR + 0.4, 0.4); put(TR - 0.1, whoosh(0.8, True), 0.4); sparkle(TR, 10, 0.08, 91)
# n16 ending: music box over a warm pad
for i in range(int((TOTAL - s(N(16))) / 0.4)):
    put(s(N(16)) + i * 0.4, bell(midi([76, 79, 84, 79, 77, 81, 84, 81][i % 8]), 1.0), 0.1 * max(0.0, 1 - i * 0.4 / (TOTAL - s(N(16)) + 0.5)))
put(s(N(16)), pad(midi(48), TOTAL - s(N(16)), 1.0), 0.5); chime(TOTAL - 1.4, 0.08, 84)

# ---------------------------------------------------------------- master
mix = mix[: int(TOTAL * SR)]
mix /= np.max(np.abs(mix)) / 0.89
out = Path(sys.argv[1] if len(sys.argv) > 1 else "public/school/sound.wav")
out.parent.mkdir(parents=True, exist_ok=True)
raw = out.with_suffix(".raw.wav")
sf.write(raw, mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", str(SR), str(out)], check=True)
raw.unlink()
print(f"wrote {out} ({TOTAL:.2f} s)")
