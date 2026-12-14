# 5-second monster teaser sound: rain bed, breathing growl at the window, a stomp, the charge hum, the roar.
# Usage: python scripts/sound_monster_teaser.py public/monster/teaser.wav
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR, DUR = 48000, 5.0
t = np.arange(int(SR * DUR)) / SR
rng = np.random.default_rng(7)
def lp(x, f, o=4): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=4): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)
def bp(x, a, b, o=4): return sosfilt(butter(o, [a, b], "band", fs=SR, output="sos"), x)
def env(a, b, att=0.02, rel=0.2):
    e = np.clip((t - a) / att, 0, 1) * np.clip((b - t) / rel, 0, 1); e[t < a] = 0; e[t > b] = 0; return e
out = np.zeros_like(t)
# rain: steady hiss + a few droplets
out += 0.05 * hp(lp(rng.standard_normal(t.size), 9000), 900)
# window (0-1.6): slow heavy breathing, a low growl
br = 0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * t - 1.5)
growl = lp(rng.standard_normal(t.size), 180) * (1 + 0.6 * np.sin(2 * np.pi * 23 * t))
out += 0.9 * growl * br * env(0.0, 1.65, 0.3, 0.15)
# stomps in the street shot (Blender walk plants at 1.733 s and 2.733 s): sub thump + debris
STOMPS = ((1.733, 0.75), (2.733, 1.0))
for at, g in STOMPS:
    k = t - at; m = k >= 0
    thump = np.where(m, np.sin(2 * np.pi * (38 + 25 * np.exp(-k * 9)) * k) * np.exp(-k * 4.5), 0)
    debris = np.where(m, bp(rng.standard_normal(t.size), 300, 3000) * np.exp(-np.maximum(k, 0) * 6), 0)
    out += g * (1.1 * thump + 0.25 * debris)
# cut to the charge at 3.1: rising electric hum with crackle
ROAR = 3.1 + 1.9 * 0.55
f = 80 + 500 * np.clip((t - 3.2) / (ROAR - 3.2), 0, 1) ** 2
ph = 2 * np.pi * np.cumsum(f) / SR
crack = (rng.random(t.size) < 0.004) * rng.standard_normal(t.size)
out += env(3.15, ROAR + 0.15, 0.2, 0.2) * (0.25 * np.sign(np.sin(ph)) * 0.5 + 0.35 * hp(crack, 2000))
# roar: low saw sweep + noisy throat + a metallic screech on top
k = np.clip(t - ROAR, 0, None)
f0 = 95 + 55 * np.sin(np.pi * np.clip(k / 0.85, 0, 1)) + 6 * np.sin(2 * np.pi * 9 * k)
ph0 = 2 * np.pi * np.cumsum(f0) / SR
saw = 2 * ((ph0 / (2 * np.pi)) % 1) - 1
throat = bp(rng.standard_normal(t.size), 150, 1600) * (1 + 0.5 * np.sin(ph0))
screech = np.sin(ph0 * 7.3 + 2 * np.sin(ph0 * 0.5)) * bp(rng.standard_normal(t.size), 1500, 5000) * 0.6
roar = np.tanh(2.2 * (0.7 * lp(saw, 1800) + 0.8 * throat + 0.5 * screech))
out += 0.9 * roar * env(ROAR, 5.0, 0.06, 0.05)
# master: gentle limiter, peak -1 dB
out = np.tanh(out * 1.2); out *= 0.89 / np.max(np.abs(out))
sf.write(sys.argv[1], np.stack([out, out], 1).astype(np.float32), SR)
print("wrote", sys.argv[1], round(len(out) / SR, 2), "s")
