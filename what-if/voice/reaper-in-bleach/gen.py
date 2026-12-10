import json, sys, time, perth, torch, torchaudio
from chatterbox.tts import ChatterboxTTS
V = {  # ref, exaggeration, cfg
 "N":("am_puck",0.6,0.45),"YOU":("am_puck",0.9,0.3),
 "RUKIA":("af_kore",0.6,0.45),"GIN":("bm_lewis",0.5,0.5),
 "KUKAKU":("bf_isabella",0.9,0.3),"KENPACHI":("am_onyx",0.8,0.35),
 "ZANGETSU":("bm_george",0.4,0.5),"AIZEN":("bm_fable",0.45,0.5)}
torch.manual_seed(7)
m = ChatterboxTTS.from_pretrained(device="cpu")
only = set(sys.argv[1:])
for k, who, text in json.load(open("lines.json")):
    if only and k not in only: continue
    ref, ex, cfg = V[who]; t=time.time()
    w = m.generate(text, audio_prompt_path=f"ref/{ref}.wav", exaggeration=ex, cfg_weight=cfg)
    torchaudio.save(f"lines/{k}.wav", w, m.sr)
    print(k, who, round(w.shape[1]/m.sr,2), "s in", round(time.time()-t,1), flush=True)
