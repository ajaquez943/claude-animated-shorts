import json, subprocess, numpy as np, soundfile as sf
L = json.load(open("lines.json")); W = json.load(open("words.json"))
FX = {}
SHOT = {"n03","n04","n05","n06","n07","n08","n09","n10","n11","n12","n13","n14","n15","n16","n17","n18","n19"}
P,A_ = "power","alarm"
KEY = {"randomly":P,"Black":P,"Clover?":P,"Spoiler":A_,"warning,":A_,"Asta,":P,"Yuno.":P,"everybody":P,"magic.":P,"Except":A_,"you.":A_,"Wizard":P,"King,":P,
"four-leaf":P,"clover.":P,"nothing.":A_,"thief":A_,"black":P,"grimoire":P,"five":P,"leaves":P,"sword":P,"Anti-magic.":P,"Black":P,"Bulls.":P,"worst":A_,
"Yami,":P,"terrifying.":A_,"surpass":P,"limits.":P,"best":P,"training,":P,"devil":A_,"elves":P,"dead,":A_,"Spade":A_,"Kingdom":A_,"kidnap":A_,"deal":A_,"Liebe,":P,
"partners.":P,"save":P,"Yami,":P,"devils.":A_,"villain":A_,"whole":P,"world":P,"zero":A_,"giving":P,"up":P,"demon":P,"Yuno?":P}
G = {"n01":"What if you randomly woke up/in Black Clover?","n02":"Spoiler warning,/by the way.",
"n03":"So you're Asta,/and you got left at a church/as a baby,/on the same night/as another kid, Yuno.",
"n04":"And in this world,/literally everybody has magic./Except you.",
"n05":"But you both want to become/the Wizard King,/the strongest wizard/in the whole kingdom.",
"n06":"So at fifteen,/everybody gets a grimoire,/like a magic book./Yuno gets a four-leaf clover./And you get... nothing.",
"n07":"Then a thief attacks Yuno,/and right when you're about to lose,/a dirty black grimoire/with five leaves/flies straight to you.",
"n08":"And it gives you a giant sword/that cancels any magic it touches./Anti-magic.",
"n09":"So you try out for the Magic Knights,/but only one squad takes you./The Black Bulls./Basically the worst squad/in the kingdom.",
"n10":"And your captain, Yami,/is literally terrifying./But he tells you/to surpass your limits.",
"n11":"Meanwhile Yuno joins/the best squad./So you just keep training,/because you got no magic/to fall back on.",
"n12":"Then you find out/there's a devil living/inside your grimoire.","n13":"And these ancient elves/come back from the dead,/and take over people's bodies.",
"n14":"Then the Spade Kingdom attacks,/and three devil hosts/kidnap your captain.","n15":"So you make a deal/with the devil in your book,/Liebe,/and you become partners.",
"n16":"And together,/you go save Yami,/and beat the devils.","n17":"But then the real villain shows up,/and he wants to remake/the whole world his way.",
"n18":"And you got to stop him,/with zero magic./Because not giving up/is your magic.",
"n19":"So, would you rather have/zero magic and a demon sword,/or a four-leaf clover/like Yuno?"}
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
