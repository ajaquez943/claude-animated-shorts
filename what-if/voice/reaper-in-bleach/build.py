import json, subprocess, numpy as np, soundfile as sf
L = json.load(open("lines.json")); W = json.load(open("words.json"))
FX = {"KENPACHI": "asetrate=24000*0.88,aresample=24000,atempo=1.08",
      "ZANGETSU": "asetrate=24000*0.94,aresample=24000,aecho=0.8:0.7:60|120:0.35|0.2",
      "AIZEN": "aecho=0.8:0.6:40:0.2", "GIN": "atempo=0.97"}
SHOT = {"n04","n06","n09","n10","n13","n15","n17","n18","n19","n21","n23"}
KEY = {"reaper":"power","Bleach?":"power","Rukia":"power","execute":"alarm","Gin":"alarm","cannon.":"power",
       "Kenpachi":"alarm","Bad.":"alarm","Zangetsu,":"power","Bankai":"power","Aizen.":"alarm",
       "death":"alarm","Hogyoku":"power","different":"alarm","home.":"power","Soul":"power","Society?":"power"}
G = {"n01":"What if you randomly/became the reaper in Bleach?","n02":"Your friend Rukia/gave you her powers./Now she's locked up,/and they're literally/gonna execute her.",
"n04":"So you go to/the Soul Society anyway./And Gin just blocks the gate.","n06":"So Kukaku and Ganju/literally load you/into a cannon.","n08":"And everybody gets split up.",
"n09":"You got to fight reaper/after reaper after reaper.","n10":"Then Kenpachi shows up.","n12":"And you lose./Bad.","n13":"Then you meet Zangetsu,/like, your sword's spirit.",
"n15":"So you train to get Bankai/in like, three days.","n17":"You go to save Rukia,/and it turns out/the whole thing was Aizen.","n18":"He literally faked/his own death,/just to get the Hogyoku/hidden inside her.",
"n19":"Then he takes off his glasses,/and he's like,/a completely different person.","n21":"You save her./But you got to go back home.","n23":"So, would you want to stay/in the Soul Society?"}
SR = 24000; t = 0.12; segs = []; caps = []; anchors = {}
for k, who, text in L:
    src = f"lines/{k}_t.wav"
    if who == "N": FX["N"] = "atempo=1.04"
    if who in FX:
        subprocess.run(["ffmpeg","-loglevel","error","-y","-i",src,"-af",FX[who],f"lines/{k}_fx.wav"],check=True); src = f"lines/{k}_fx.wav"
    w, sr = sf.read(src); w = w if w.ndim == 1 else w[:, 0]
    if caps: t += 0.3 if k in SHOT else (0.12 if who != "N" else 0.2)
    if k == "d16": t += 0.15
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
