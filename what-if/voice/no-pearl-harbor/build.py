import json, subprocess, numpy as np, soundfile as sf
L = json.load(open("lines.json")); W = json.load(open("words.json"))
FX = {}
SHOT = {"n02","n03","n04","n05","n06","n07","n08","n09","n10","n11","n12","n13","n14"}
P,A_ = "power","alarm"
KEY = {"Pearl":P,"Harbor?":P,"oil,":A_,"cut":A_,"Dutch":P,"East":P,"Indies.":P,"oil,":P,"alone.":P,"not":A_,"war.":A_,"Congress":P,"vote":P,
"weapons":P,"ships":P,"soldiers.":A_,"Hitler":A_,"never":P,"own,":A_,"longer.":A_,"Philippines":P,"America,":P,"crash":A_,"later.":P,"December":P,"7th,":P,"normal":P,"forever?":P}
G = {"n01":"What if Japan never attacked/Pearl Harbor?","n02":"So it's 1941,/and Japan is literally/running out of oil,/because America cut them off.",
"n03":"And the closest oil/is down south,/in the Dutch East Indies.","n04":"So instead of bombing Pearl Harbor,/Japan just goes straight for the oil,/and leaves America alone.",
"n05":"And back then,/most Americans did not want/to fight another war.","n06":"So the President wants to help,/but he can't just declare war./Congress has to vote on it.",
"n07":"So America keeps sending/weapons and ships to Britain./But no soldiers.","n08":"And Hitler never declares war/on America either.",
"n09":"So Britain and the Soviet Union/are basically fighting/on their own, way longer.","n10":"But there's a problem./The Philippines belongs to America,/and it's right next to/Japan's oil route.",
"n11":"So sooner or later,/Japan and America probably/still crash into each other.","n12":"Some historians think/America still ends up in the war,/just a lot later.",
"n13":"And that calendar date,/December 7th,/would just be a normal day.","n14":"So, do you think America/would've stayed out/of the war forever?"}
SR = 24000; t = 0.12; segs = []; caps = []; anchors = {}
for k, who, text in L:
    src = f"lines/{k}_t.wav"
    pass
    if who in FX:
        subprocess.run(["ffmpeg","-loglevel","error","-y","-i",src,"-af",FX[who],f"lines/{k}_fx.wav"],check=True); src = f"lines/{k}_fx.wav"
    w, sr = sf.read(src); w = w if w.ndim == 1 else w[:, 0]
    if caps: t += 0.45 if k in SHOT else (0.25 if who != "N" else 0.3)
    dur = len(w) / SR; segs.append((t, w)); anchors[k] = [round(t,3), round(t+dur,3)]
    toks = text.split()
    if who != "N":
        caps.append({"text": f"“{text}”", "start": t, "end": t+dur+0.1, "words": [{"t": x, "hl": "power"} for x in (["“"+toks[0]] + toks[1:-1] + [toks[-1]+"”"] if len(toks)>1 else ["“"+toks[0]+"”"])]})
    else:
        ws = W[k]["words"]; scale = dur / W[k]["dur"]
        cw = np.cumsum([0] + [len(x[0]) for x in ws]); cw = cw / cw[-1]
        parts = G[k].split("/"); tot = len(G[k].replace("/", " ")); pos = 0
        for p in parts:
            f = pos / tot; j = int(np.argmin(np.abs(cw[:-1] - f))); pos += len(p) + 1
            caps.append({"text": p, "start": t + ws[j][1] * scale, "end": None, "words": [{"t": x, "hl": KEY.get(x)} for x in p.split()]})
        caps[-1]["end"] = t + dur + 0.1
    t += dur
for i, c in enumerate(caps):
    c["i"] = i; c["start"] = round(c["start"], 2)
    if c["end"] is None: c["end"] = caps[i+1]["start"] if False else None
for i, c in enumerate(caps):
    if c["end"] is None: c["end"] = round(min(caps[i+1]["start"] if i+1 < len(caps) else c["start"]+2, c["start"]+3), 2)
    c["end"] = round(min(c["end"], caps[i+1]["start"]) if i+1 < len(caps) else c["end"], 2)
caps[0]["start"] = 0.0
total = t + 0.3
out = np.zeros(int((total + 2) * SR))
for s, w in segs: a = int(s*SR); out[a:a+len(w)] += w
out = out[:int(total*SR)]; out /= np.abs(out).max() / 0.9
sf.write("voice_raw.wav", out, SR)
subprocess.run(["ffmpeg","-loglevel","error","-y","-i","voice_raw.wav","-af","highpass=f=80,equalizer=f=3500:t=q:w=1:g=2.5,acompressor=threshold=0.1:ratio=3:attack=5:release=120","voice.wav"],check=True)
json.dump([{"i":c["i"],"text":c["text"],"start":c["start"],"end":c["end"],"words":c["words"]} for c in caps], open("captions.json","w"), ensure_ascii=False, indent=0)
json.dump(anchors, open("anchors.json","w"))
print("voice", round(total,2), "s,", len(caps), "captions")
for c in caps: print(c["start"], c["end"], c["text"])
