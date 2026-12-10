import json, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
out = {}
for k, who, text in json.load(open("lines.json")):
    w, sr = sf.read(f"lines/{k}.wav"); w = w if w.ndim == 1 else w[:, 0]
    _, (a, b) = librosa.effects.trim(w, top_db=38)
    a = max(0, a - int(0.03*sr)); b = min(len(w), b + int(0.08*sr)); w = w[a:b]
    sf.write(f"lines/{k}_t.wav", w, sr)
    a16 = librosa.resample(w.astype(np.float32), orig_sr=sr, target_sr=16000)
    segs, _ = m.transcribe(a16, word_timestamps=True, language="en", initial_prompt="Rukia, Gin, Kukaku, Ganju, Kenpachi, Zangetsu, Bankai, Aizen, Hogyoku, Soul Society")
    words = [(x.word.strip(), round(x.start,2), round(x.end,2)) for s in segs for x in s.words]
    out[k] = {"dur": round(len(w)/sr,2), "words": words}
    print(k, who, out[k]["dur"], "|", " ".join(x[0] for x in words), flush=True)
json.dump(out, open("words.json","w"))
