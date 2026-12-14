# Trim each generated line (60 ms pre-roll, 12 ms fades so no first syllable is clipped), then check it with faster-whisper.
# Writes lines/<k>_t.wav and words.json for build_voice.py.
import json, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
out = {}
for k, who, text in json.load(open("lines.json")):
    w, sr = sf.read(f"lines/{k}.wav"); w = w if w.ndim == 1 else w[:, 0]
    _, (a, b) = librosa.effects.trim(w, top_db=38)
    a = max(0, a - int(0.06*sr)); b = min(len(w), b + int(0.1*sr)); w = w[a:b].copy()
    nf = int(0.012*sr); w[:nf] *= np.linspace(0, 1, nf); w[-nf:] *= np.linspace(1, 0, nf)
    if a == 0: w = np.concatenate([np.zeros(int(0.04*sr)), w])
    sf.write(f"lines/{k}_t.wav", w, sr)
    a16 = librosa.resample(w.astype(np.float32), orig_sr=sr, target_sr=16000)
    segs, _ = m.transcribe(a16, word_timestamps=True, language="en", initial_prompt="Satoshi Nakamoto, Bitcoin, 2008, 2009, 2011")
    words = [(x.word.strip(), round(x.start,2), round(x.end,2)) for s in segs for x in s.words]
    out[k] = {"dur": round(len(w)/sr,2), "words": words}
    print(k, who, out[k]["dur"], "|", " ".join(x[0] for x in words), flush=True)
json.dump(out, open("words.json","w"))
