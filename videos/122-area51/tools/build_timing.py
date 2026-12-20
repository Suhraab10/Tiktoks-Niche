# Video 70: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'silbernes': (0, 'Silbernes'), 'hoch': (0, 'hoch'), 'ufo': (1, 'Ufo'), 'hunderte': (1, 'Hunderte'), 'aliens': (2, 'Aliens'), 'mythos': (2, 'Mythos'), 'salzsee': (4, 'Salzsee'), 'cia': (4, 'CIA'), 'flugplatz': (4, 'Flugplatz'), 'zugegeben': (5, 'zugegeben'), 'gleich': (5, 'Gleich'), 'schilder': (6, 'Schilder'), 'sensoren': (6, 'Sensoren'), 'pickups': (6, 'Pick-ups'), 'janet': (7, 'Janet'), 'u2': (8, 'U-2'), 'spion': (8, 'Spionageflugzeug'), 'km20': (8, '20'), 'sechs': (9, 'sechs'), 'dunkel': (9, 'dunkel'), 'glaenzte': (9, 'glänzte'), 'haelfte': (10, 'Hälfte'), 'schwieg': (11, 'schwieg'), 'mythos2': (11, 'Ufo-Mythos'), 'dreieck': (12, 'Dreieck'), 'lazar': (13, 'Lazar'), 'beweise': (13, 'Beweise'), 'millionen': (14, 'Millionen'), 'gekommen': (14, 'Gekommen'), 'tor': (14, 'Tor'), 'kommentare': (15, 'Kommentare'), 'glaenzt': (16, 'glänzt')}
T.update({k: word(a, b) - 0.05 for k, (a, b) in M.items()})
T["ende"] = en(len(S) - 1) + 3.0
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2), "k": k} for k in range(len(S))]
pcm = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", "assets/voice/voice.wav", "-f", "s16le", "-ac", "1", "-ar", "24000", "-"]), dtype=np.int16).astype(np.float32) / 32768
hop = 800; n = int(T["ende"] * 30) + 2; env = []
for i in range(n):
    a = pcm[i * hop:(i + 1) * hop]; env.append(float(np.sqrt(np.mean(a * a))) if len(a) else 0.0)
env = np.array(env); env = np.clip(env / (np.percentile(env[env > 0.005], 90) + 1e-6), 0, 1.2)
MOUTH = [round(float(x), 2) for x in env]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\nexport const MOUTH = " + json.dumps(MOUTH) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
