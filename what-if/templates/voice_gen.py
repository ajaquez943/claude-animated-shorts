# House narrator: Chatterbox cloned from ref/am_puck.wav, exaggeration 0.45, cfg 0.5 (the user picked this calmer take).
# Usage: put lines.json ([key, who, text]) and ref/ next to this; SEED=41 python voice_gen.py n05 n15 to retake single lines.
import json, sys, time, perth, torch, torchaudio
from chatterbox.tts import ChatterboxTTS
V = {"N":("am_puck",0.45,0.5),"MOM":("af_heart",0.85,0.35),"MIKASA":("af_kore",0.45,0.5)}
import os; torch.manual_seed(int(os.environ.get("SEED","11")))
m = ChatterboxTTS.from_pretrained(device="cpu")
only = set(sys.argv[1:])
for k, who, text in json.load(open("lines.json")):
    if only and k not in only: continue
    ref, ex, cfg = V[who]; t=time.time()
    w = m.generate(text, audio_prompt_path=f"ref/{ref}.wav", exaggeration=ex, cfg_weight=cfg)
    torchaudio.save(f"lines/{k}.wav", w, m.sr)
    print(k, who, round(w.shape[1]/m.sr,2), "s in", round(time.time()-t,1), flush=True)
