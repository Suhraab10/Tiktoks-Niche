# Roulette-Intro (2D) vor ein fertiges 3D-Video setzen.
# python3 tools/roulette/build.py <video> [preview]   (im Repo-Root)
#   preview: nur Kontaktbogen-Frames nach /tmp-Ordner WORK, kein Encode
# Original (ohne Intro) wird einmalig nach WORK/base_<video>.mp4 gesichert, damit ein zweiter Lauf das Intro nicht doppelt anhängt.
import json, math, os, random, subprocess, sys, urllib.request
R = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(R, "../.."))
WORK = os.environ.get("RW", os.path.expanduser("~/.roulette_work")); os.makedirs(WORK, exist_ok=True)
V = sys.argv[1]; PREVIEW = sys.argv[2:] == ["preview"]
# Pro Video: Titel (weiß, rot), gesprochener Roulette-Satz, passende Optionen (Ähnliches zum Thema) mit Symbol
POOLS = {
    "120-vietnam": (("KRIEGS", "ROULETTE"), "Kriegs-Roulette! Wo landest du heute?",
        [("VIETNAM", "🪖"), ("1. WELTKRIEG", "💣"), ("2. WELTKRIEG", "✈️"), ("KOREAKRIEG", "🎖️"), ("NAPOLEON", "🎩"), ("KREUZZÜGE", "⚔️"),
         ("KALTER KRIEG", "☢️"), ("RÖMER", "🛡️"), ("SAMURAI", "🏯"), ("WIKINGER", "🪓"), ("STALINGRAD", "❄️"), ("TROJA", "🐴")]),
    "121-pyramiden": (("WELTWUNDER", "ROULETTE"), "Weltwunder-Roulette! Wo landest du heute?",
        [("PYRAMIDEN", "🔺"), ("CHINESISCHE MAUER", "🧱"), ("STONEHENGE", "🪨"), ("KOLOSSEUM", "🏛️"), ("EIFFELTURM", "🗼"), ("MACHU PICCHU", "⛰️"),
         ("TAJ MAHAL", "🕌"), ("FREIHEITSSTATUE", "🗽"), ("PETRA", "🏜️"), ("ANGKOR WAT", "🛕"), ("OSTERINSEL", "🗿"), ("BURJ KHALIFA", "🏙️")]),
    "122-area51": (("GEHEIMAKTEN", "ROULETTE"), "Geheimakten-Roulette! Wo landest du heute?",
        [("AREA 51", "👽"), ("BERMUDA", "🌀"), ("ROSWELL", "🛸"), ("ATLANTIS", "🔱"), ("ILLUMINATI", "👁️"), ("MONDLANDUNG", "🌕"),
         ("LOCH NESS", "🦕"), ("BIGFOOT", "🦶"), ("MEN IN BLACK", "🕶️"), ("KORNKREISE", "🌾"), ("MK ULTRA", "💊"), ("BLACK KNIGHT", "🛰️")]),
    "123-tattoo": (("KÖRPER", "ROULETTE"), "Körper-Roulette! Was trifft dich heute?",
        [("TATTOO", "💉"), ("PIERCING", "💍"), ("ZAHNSPANGE", "🦷"), ("HAARE FÄRBEN", "💇"), ("BOTOX", "💋"), ("SONNENBRAND", "☀️"),
         ("AUGENLASERN", "👁️"), ("BLUTSPENDE", "🩸"), ("NARBEN", "🩹"), ("MUTTERMAL", "🔍"), ("IMPFUNG", "🩺"), ("LIPPEN-FILLER", "👄")]),
    "124-zeitstopp": (("SUPERKRAFT", "ROULETTE"), "Superkraft-Roulette! Was kriegst du heute?",
        [("ZEIT STOPPEN", "⏸️"), ("UNSICHTBAR", "👻"), ("FLIEGEN", "🦅"), ("GEDANKEN LESEN", "🧠"), ("TELEPORTIEREN", "🌀"), ("SUPERSTÄRKE", "💪"),
         ("ZEITREISE", "⏳"), ("RÖNTGENBLICK", "👁️"), ("BLITZSCHNELL", "⚡"), ("FEUER", "🔥"), ("EIS", "❄️"), ("KLONEN", "👯")]),
    "125-autobahn-mythos": (("MYTHEN", "ROULETTE"), "Mythen-Roulette! Welcher Mythos fliegt heute auf?",
        [("HITLER & AUTOBAHN", "🛣️"), ("ERDE IST FLACH", "🌍"), ("10 % VOM GEHIRN", "🧠"), ("KAROTTEN & AUGEN", "🥕"), ("GOLDFISCH 3 SEK.", "🐟"), ("BLITZ NIE ZWEIMAL", "⚡"),
         ("MAUER AUS DEM ALL", "🧱"), ("ZUCKER MACHT HYPER", "🍬"), ("MONDLANDUNG FAKE", "🌕"), ("STIER HASST ROT", "🐂"), ("KAUGUMMI 7 JAHRE", "🍬"), ("NASSE HAARE", "🥶")]),
}
CFG = {  # name im Pool, gesprochener Name, Punchline, Orts-/Zeitkarte
    "120-vietnam":   ("VIETNAM", "Vietnam!", "Bro, du bist so cooked.", "Củ Chi · 1967"),
    "121-pyramiden": ("PYRAMIDEN", "Pyramiden!", "Bro, das wird richtig schwer.", "Gizeh · 2560 v. Chr."),
    "122-area51":    ("AREA 51", "Area einundfünfzig!", "Bro, du weißt zu viel.", "Nevada · 1955"),
    "123-tattoo":    ("TATTOO", "Tattoo!", "Bro, das geht unter die Haut.", "Unter deiner Haut"),
    "124-zeitstopp": ("ZEIT STOPPEN", "Zeit stoppen!", "Jetzt gehört die Zeit dir.", "Mathe-Test · 8:15 Uhr"),
    "125-autobahn-mythos": ("HITLER & AUTOBAHN", "Hitler und die Autobahn!", "Mythos-Check. Jetzt.", "Deutschland · 1933", "MYTHOS?"),
}
TITLE, LINE_A, POOL = POOLS[V]
name, say, punch, ort, *rest = CFG[V]; STAMP = rest[0] if rest else "GEZOGEN!"
P = 340

def sh(*a): return subprocess.check_output(a).decode()
def dur(f): return float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f))

def tts(text, f):  # VoiceStudio, Profil des Creators, Stille vorn/hinten weg
    if os.path.exists(f): return f
    form = {"text": text, "language": "German", "profile_id": "baa264b6", "speed": "1.35", "num_step": "32", "seed": "31"}
    bnd = "----rl"; data = "".join(f'--{bnd}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n' for k, v in form.items()) + f"--{bnd}--\r\n"
    req = urllib.request.Request("http://127.0.0.1:3900/generate", data=data.encode(), headers={"Content-Type": f"multipart/form-data; boundary={bnd}"})
    open(f + ".raw.wav", "wb").write(urllib.request.urlopen(req, timeout=3600).read())
    tr = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f + ".raw.wav", "-af", f"{tr},areverse,{tr},areverse", "-ar", "44100", "-ac", "2", f], check=True)
    return f

FAKE = os.environ.get("FAKE")  # nur Vorschau ohne Stimme
if FAKE: dur = lambda f: 1.0
else: fa = tts(LINE_A, f"{WORK}/lineA_{V}.wav"); fn = tts(say, f"{WORK}/name_{V}.wav"); fp = tts(punch, f"{WORK}/punch_{V}.wav")
if FAKE: fa = fn = fp = ""
dA, dN, dP = dur(fa), dur(fn), dur(fp)
tA = 0.1; ts = max(4.3, tA + dA + 0.6); tb = ts + 0.55; tName = tb + 0.75
tPunch = tName + dN + 0.12; tOrt = tPunch + dP + 0.05; D = tOrt + 0.85
pool = POOL[:]; random.Random(V).shuffle(pool); idx = [n for n, _ in pool].index(name)
K = 2 * len(pool) + idx; strip = [{"n": n, "e": e} for n, e in (pool * 4)[:K + 5]]
cfg = dict(strip=strip, K=K, ts=ts, tName=tName, tPunch=tPunch, tPunchE=tPunch + dP * 0.8, tOrt=tOrt, dur=D,
           title=TITLE, name=name + "!", punch=punch, ort=ort, stamp=STAMP)
json.dump(cfg, open(f"{WORK}/cfg_{V}.json", "w"), ensure_ascii=False)

def off(t):  # = off() in intro.html
    u = min(1, max(0, t / ts)); w = min(1, max(0, (u - 0.8) / 0.2))
    return K * P * (1 - (1 - u) ** 3.5) + 0.46 * P * math.sin(math.pi * w) * (1 - w * 0.3)
ticks, last, lt = [], None, -1
for i in range(int(ts * 240) + 1):
    t = i / 240; c = math.floor((off(t) + P / 2) / P)
    if last is not None and c != last and t - lt > 0.045: ticks.append(t); lt = t
    last = c

fr = f"{WORK}/fr_{V}"; subprocess.run(["rm", "-rf", fr])
if PREVIEW:
    tt = [0.5, ts * 0.6, ts - 0.3, ts + 0.3, tb + 0.15, tb + 0.6, tPunch + dP * 0.6, tOrt + 0.5]
    subprocess.run(["node", f"{R}/capture.js", f"{WORK}/cfg_{V}.json", fr] + [str(x) for x in tt], check=True); print(fr, cfg["dur"]); sys.exit()
subprocess.run(["node", f"{R}/capture.js", f"{WORK}/cfg_{V}.json", fr], check=True)

A = f"{R}/assets"
ev = [(f"{A}/riser.mp3", 0.0, 0.35), (f"{A}/stamp.mp3", ts + 0.1, 0.9), (f"{A}/crack.mp3", tb, 0.45), (f"{A}/boom.mp3", tb, 0.4), (f"{A}/scream.mp3", tb - 0.05, 0.9),
      (f"{A}/whoosh2.mp3", tb - 0.3, 0.35), (f"{A}/swoosh.mp3", tOrt - 0.05, 0.5)] + [(f"{A}/tick.mp3", t, 0.45) for t in ticks]
ins, fl = ["-i", fa, "-i", fn, "-i", fp], []
for k, (f, t, vol) in enumerate([(None, tA, 1.6), (None, tName, 1.8), (None, tPunch, 1.6)] + ev):
    if f: ins += ["-i", f]
    fl.append(f"[{k + 1}:a]aresample=44100,aformat=channel_layouts=stereo,volume={vol},adelay={int(t * 1000)}:all=1[a{k}]")
n = 3 + len(ev)
fl.append("".join(f"[a{k}]" for k in range(n)) + f"amix=inputs={n}:normalize=0:duration=longest,atrim=0:{D},apad=whole_dur={D},loudnorm=I=-15:TP=-1.5:LRA=11[a]")
intro = f"{WORK}/intro_{V}.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{fr}/f_%04d.png"] + ins + ["-filter_complex", ";".join(fl),
                "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-shortest", intro], check=True)
dl = f"{ROOT}/downloads/{V}.mp4"; base = f"{WORK}/base_{V}.mp4"
# neuer Render (downloads jünger als Sicherung) → Sicherung erneuern; nach dem Anhängen wird die Sicherung wieder jünger gestempelt
if not os.path.exists(base) or os.path.getmtime(dl) > os.path.getmtime(base): subprocess.run(["cp", dl, base], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", intro, "-i", base, "-filter_complex",
                "[0:v]fps=30,setsar=1[v0];[1:v]fps=30,scale=1080:1920,setsar=1[v1];[1:a]aresample=44100,aformat=channel_layouts=stereo[a1];[v0][0:a][v1][a1]concat=n=2:v=1:a=1[v][a]",
                "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "21", "-maxrate", "9M", "-bufsize", "18M", "-preset", "medium",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", dl], check=True)
subprocess.run(["rm", "-rf", fr]); print(V, "Intro", round(D, 2), "s · gesamt", round(dur(dl), 2), "s ·", os.path.getsize(dl) >> 20, "MB")
os.utime(base)
