import json, subprocess, numpy as np, soundfile as sf
L = json.load(open("lines.json")); W = json.load(open("words.json"))
FX = {"MIKASA": "atempo=0.95"}
SHOT = {"n03","n04","n05","n07","n10","n11","n12","n13","n14","n15","n16","n17","n18","n19","n21"}
P,A_ = "power","alarm"
KEY = {"randomly":P,"Titan?":P,"Spoiler":A_,"warning,":A_,"giant":P,"walls,":P,"eat":A_,"key":P,"basement.":P,"disappears.":A_,"lightning":P,"taller":P,"hole":A_,
"mom":A_,"eats":A_,"Survey":P,"Corps":P,"Mikasa":P,"Armin.":P,"titan":P,"too.":P,"crazier":P,"female":P,"beast.":P,"key.":P,"whole":P,"world":P,"island.":P,
"hates":A_,"Zeke":P,"kids":A_,"trick":P,"Founding":P,"Titan.":P,"Rumbling.":A_,"Millions":A_,"friends":P,"stop":A_,"Rumbling":A_,"island?":P}
G = {"n01":"What if you randomly woke up/in Attack on Titan?","n02":"Spoiler warning,/by the way.",
"n03":"So you live inside/these giant walls,/because outside,/there's literally titans/that eat people.",
"n04":"And your dad gives you/a key to the basement./And then he just disappears.",
"n05":"Then one day,/lightning just starts/striking outside the wall.","n06":"And a titan taller than the wall/kicks a hole right through it.",
"n07":"Your mom gets stuck/under your house.","n09":"And a titan literally eats her./Right in front of you.",
"n10":"So you join the Survey Corps/with Mikasa and Armin.","n11":"And you find out,/you can turn into a titan too.",
"n12":"Then even crazier titans show up./Like a female one,/and one that looks like a beast.","n13":"So you finally open the basement/with your dad's key.",
"n14":"And it turns out/there's a whole world out there./And you're just on an island.","n15":"And the whole world hates you,/because your people/can turn into titans.",
"n16":"Then your brother Zeke/tries to use you,/so nobody on the island/can ever have kids again.","n17":"But you trick him,/and you get the power/of the Founding Titan.",
"n18":"And you start the Rumbling./Millions of titans,/just walking across the world.","n19":"So your own friends/have to stop you.",
"n21":"So, would you start the Rumbling/to save your friends?/Or let the world/wipe out the island?"}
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
