"""Score + sound effects for "What If Japan Never Attacked Pearl Harbor?" (Crazy Theory #9), synthesised with numpy.

Usage: python scripts/sound_pearl.py public/pearl/sound.wav. Cues are timed to src/videos/pearl/anchors.json (voice line starts).
All original synthesis: no samples, no licences.
"""
import subprocess, sys
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
import json
A = json.load(open("src/videos/pearl/anchors.json"))
CAPS = json.load(open("src/videos/pearl/captions.json"))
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



def drone(d, f0=95):
    """a propeller plane: buzzy saw with a beat"""
    t = t_(d); s = sum(np.sin(2 * np.pi * f0 * k * (1 + 0.004 * np.sin(t * 2)) * t) / k for k in (1, 2, 3, 4, 5))
    return lp(s, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 17 * t)) * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6) * 0.3


def beep(d=0.12, f=1400):
    t = t_(d); return np.sign(np.sin(2 * np.pi * f * t)) * np.minimum(1, t / 0.005) * np.minimum(1, (d - t) / 0.01) * 0.18


def gavel(d=0.25):
    t = t_(d); return (np.sin(2 * np.pi * 320 * t) * 0.6 + lp(hp(noise(d), 600), 4000) * 0.8) * np.exp(-t * 30)


def snare(d=0.18):
    return hp(noise(d), 1200) * np.exp(-t_(d) * 25) * 0.7 + thump(d) * 0.3


def stamp(at, g=0.8):
    put(at, thump(0.2), g); put(at, gavel(0.2), 0.6 * g); put(at, whoosh(0.25, False), 0.2 * g)


# 1940s newsreel feel: brassy horns, snare rolls, a walking bass
SWING = [(48, 52, 55), (45, 48, 52), (50, 53, 57), (43, 47, 50)]   # C Am Dm G
TENSE = [(45, 48, 52), (41, 45, 48), (43, 47, 50), (40, 44, 47)]   # Am F G E


def newsreel(start, end, chords, g=1.0, drums=True):
    n = int((end - start) / BEAT)
    for b in range(n):
        at = start + b * BEAT; ch = chords[(b // 4) % len(chords)]
        if drums:
            put(at, kick(0.25), 0.35 * g if b % 2 == 0 else 0.0)
            if b % 2 == 1: put(at, snare(), 0.22 * g)
            put(at + BEAT * 2 / 3, hat(), 0.12 * g, 0.3)
        put(at, pluck(midi(ch[b % 3] - 12), 0.45, 0.9), 0.32 * g)
        if b % 4 == 0:
            put(at, horn(4 * BEAT, midi(ch[0])), 0.35 * g); put(at, pad(midi(ch[1] + 12), 4 * BEAT, 0.3), 0.5 * g)


def roll(at, d, g=0.4):
    for i in range(int(d / 0.05)):
        put(at + i * 0.05, snare(0.08), g * (0.4 + 0.6 * i * 0.05 / d))


TURN = at_("n01", 0.5)
# hook: the planes drone in, a snare roll, then they U-turn and the stinger flips to curious
put(0.0, drone(TURN + 1.6, 92), 0.9, -0.3); put(0.0, drone(TURN + 1.6, 97), 0.6, 0.3)
put(0.0, waves(s("n02")), 1.0); roll(0.2, TURN - 0.3, 0.35)
put(TURN, whoosh(0.9, True), 0.6); stab(TURN, TENSE[3], 0.5, 1.2); put(TURN + 0.1, boing(0.4, 500, 250), 0.35)
put(s("n02") - 0.1, thump(0.2), 0.9)
# oil: low tense bass, a padlock clunk at the cutoff, the gauge alarm beeping
CUT = at_("n02", 0.55)
newsreel(s("n02"), s("n03"), TENSE, 0.7)
put(CUT, gavel(0.3), 0.9); put(CUT, subdrop(1.2), 0.6); put(CUT + 0.05, bell(midi(60), 0.5), 0.2)
for i in range(int((s("n03") - CUT - 0.6) / 0.35)):
    put(CUT + 0.6 + i * 0.35, beep(0.12, 1400), 0.6 * min(1, i / 4))
# the map south: page flip, a rising swing
put(s("n03") - 0.1, flip(), 0.6); newsreel(s("n03"), s("n05"), SWING, 0.8)
E1 = at_("n04", 0.5)
put(E1 - 0.2, whoosh(0.6), 0.4); put(E1 + 0.3, boing(0.35, 300, 700), 0.3); chime(e("n04") - 0.3, 0.1, 79)
# the crowd: murmur, a sad horn
put(s("n05"), lp(noise(e("n05") - s("n05") + 0.3), 900) * 0.18, 1.0)
choir(s("n05"), TENSE[0], e("n05") - s("n05") + 0.3, 0.35)
# congress: typing, then a gavel and a NO buzzer
VOTE = at_("n06", 0.58)
newsreel(s("n06"), VOTE, SWING, 0.55, drums=False)
for i in range(int((VOTE - s("n06")) / 0.13)):
    put(s("n06") + 0.3 + i * 0.13 + 0.03 * hash01(i), gavel(0.05), 0.12 * (hash01(i + 9) > 0.3))
put(VOTE - 0.2, whoosh(0.5), 0.4)
for i in range(3): put(VOTE + 0.2 + i * 0.28, gavel(0.25), 0.9)
put(VOTE + 1.2, zap(0.5) * 0.6 + beep(0.5, 140), 0.6)
# cargo: ship horn, crane clank, NO SOLDIERS stamp
put(s("n07") + 0.1, horn(1.8, 70), 0.8); put(s("n07"), waves(e("n07") - s("n07") + 0.4), 0.8)
newsreel(s("n07") + 0.3, s("n08"), SWING, 0.7)
for i in range(3): put(s("n07") + 0.8 + i * 0.5, gull(), 0.4, 0.6 - i * 0.3)
NO = at_("n07", 0.72); stamp(NO, 1.0); put(NO, boing(0.4, 600, 200), 0.3)
# the dictator: a lone clock tick, then a red X slash
D = at_("n08", 0.45)
put(s("n08"), pad(midi(38), e("n08") - s("n08") + 0.3, 0.4), 0.8)
for i in range(int((D - s("n08")) / 0.5)): put(s("n08") + i * 0.5, gavel(0.04), 0.35)
put(D, whoosh(0.3), 0.6); put(D + 0.15, whoosh(0.3), 0.6); stamp(D + 0.3, 0.8); stab(D + 0.3, TENSE[3], 0.4, 1.0)
# alone, way longer: a calendar flipping, a slow sad march in the snow
for i in range(5): put(s("n09") + 0.6 + i * 0.7, flip(), 0.5)
march(s("n09"), s("n10"), TENSE, 0.7, half=True)
put(at_("n09", 0.55), lp(noise(e("n09") - at_("n09", 0.55) + 0.4), 700) * 0.12, 1.0)
# the problem: a tense riser, a ping on the Philippines
P = at_("n10", 0.4)
put(s("n10"), pad(midi(40), e("n10") - s("n10") + 0.3, 0.3), 0.9); put(s("n10"), buzz(P - s("n10")), 0.2)
for i in range(4): put(P + i * 0.6, bell(midi(88), 0.6), 0.12); put(P, beep(0.2, 900), 0.4)
# the crash: drums build to a big hit
C = at_("n11", 0.62)
roll(s("n11"), C - s("n11"), 0.4); newsreel(s("n11"), C, TENSE, 0.8)
boom(C, 1.0); stab(C, TENSE[3], 0.6, 1.6)
# historians: chalk squeaks, a light hopeful pluck line
newsreel(s("n12"), s("n13"), SWING, 0.55, drums=False)
for i in range(4): put(s("n12") + 0.5 + i * 0.75, hp(noise(0.12), 3000) * np.sin(np.pi * t_(0.12) / 0.12) * 0.25, 0.5)
# the calendar: a calm morning, waves and gulls, chimes; the question
put(s("n13"), waves(TOTAL - s("n13")), 1.0)
for i in range(3): put(s("n13") + 0.4 + i * 1.1, gull(), 0.35, -0.5 + i * 0.5)
chime(at_("n13", 0.55), 0.16, 84)
for i in range(int((TOTAL - s("n13")) / 0.75)):
    ch = SWING[(i // 4) % 4]
    put(s("n13") + i * 0.75, pluck(midi(ch[i % 3] + 12), 0.9, 0.3), 0.16 * max(0.0, 1 - i * 0.75 / (TOTAL - s("n13"))))
put(s("n13"), pad(midi(48), TOTAL - s("n13"), 1.0), 0.5)
put(s("n14") + 0.2, horn(2.0, 70), 0.35)

# ---------------------------------------------------------------- master
mix = mix[: int(TOTAL * SR)]
mix /= np.max(np.abs(mix)) / 0.89
out = Path(sys.argv[1] if len(sys.argv) > 1 else "public/pearl/sound.wav")
out.parent.mkdir(parents=True, exist_ok=True)
raw = out.with_suffix(".raw.wav")
sf.write(raw, mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", str(SR), str(out)], check=True)
raw.unlink()
print(f"wrote {out} ({TOTAL:.2f} s)")
