"""Build voice.wav, captions.json and anchors.json from generated lines (lines.json, words.json, lines/<k>_t.wav).

Copy this next to the episode's lines and edit KEY (highlight words) and G (caption groups split by "/").
The example data is from the Satoshi Nakamoto episode.
"""
import json, subprocess, numpy as np, soundfile as sf
L = json.load(open("lines.json")); W = json.load(open("words.json"))
FX = {}
SHOT = {"n%02d"%i for i in range(2,16)}
P,A_ = "power","alarm"
KEY = {"secretly":P,"Satoshi":P,"Nakamoto?":P,"Nakamoto.":P,"collapsing,":A_,"2008,":P,"Bitcoin.":P,"no":A_,"bank":A_,"real":A_,"name.":A_,
"first":P,"block.":P,"bailed":A_,"out.":A_,"nothing.":A_,"ten":P,"thousand":P,"two":P,"pizzas.":P,"million":P,"bitcoin,":P,"disappear.":A_,
"never":A_,"once.":A_,"billions":P,"richest":P,"crazy":A_,"who":P,"prove":A_,"proof":P,"never":A_,"do.":A_,"nobody":A_,"knows.":A_,
"secret":P,"forever?":P,"world":P,"you?":P,"2009,":P,"2011,":P}
G = {"n01":"What if you were secretly/Satoshi Nakamoto?",
"n02":"So it's 2008,/and the banks are literally collapsing,/and everybody's losing their money.",
"n03":"So you post this/nine-page paper online,/about a new kind of money/that no bank controls./Bitcoin.",
"n04":"But you don't use your real name./You just call yourself/Satoshi Nakamoto.",
"n05":"Then in January 2009,/you mine the very first block./And you hide a newspaper headline/inside it,/about banks getting bailed out.",
"n06":"And back then,/one bitcoin is worth/basically nothing.",
"n07":"Like, one guy literally pays/ten thousand bitcoin/for two pizzas.",
"n08":"But you keep mining,/and people think you end up/with around a million bitcoin,/just sitting on your laptop.",
"n09":"Then in 2011,/you send one last message,/saying you've moved on/to other things./And you just disappear.",
"n10":"And you never touch those coins./Not even once.",
"n11":"Now those coins are worth/tens of billions of dollars./You'd be one of the richest people/on the planet.",
"n12":"And people are going crazy/trying to figure out who you are./Some people even claim to be you,/but they can never prove it.",
"n13":"Because the only real proof/is moving those early coins./And you never do.",
"n14":"So every day,/you just walk around/like a normal person,/and nobody knows.",
"n15":"So, would you keep/the secret forever?/Or would you tell the world/it was you?"}
SR = 24000; t = 0.12; segs = []; caps = []; anchors = {}
for k, who, text in L:
    src = f"lines/{k}_t.wav"
    pass
    if who in FX:
        subprocess.run(["ffmpeg","-loglevel","error","-y","-i",src,"-af",FX[who],f"lines/{k}_fx.wav"],check=True); src = f"lines/{k}_fx.wav"
    w, sr = sf.read(src); w = w if w.ndim == 1 else w[:, 0]
    # HOOK.md rule 6: keep the intro tight, so ~0.3 s pauses before 0:15 (0.15 s sounded choppy)
    if caps: t += 0.3 if t < 15 else (0.45 if k in SHOT else (0.25 if who != "N" else 0.3))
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
