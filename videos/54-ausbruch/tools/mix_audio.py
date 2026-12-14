# Mischt die Tonspur eines HyperFrames-Projekts neu (Sprecher immer klar vorne) und ersetzt sie im fertigen Video.
# Aufruf im Projektordner: python3 tools/mix_audio.py <video.mp4> <ausgabe.mp4> [abstand_db=12]
# - liest alle <audio>-Clips aus index.html (Start, Dauer, Volume, Media-Start, Fades, Playback-Rate)
# - normalisiert jede SFX-/Musikdatei vorab auf -24 LUFS (data-volume 0.5 = neutral)
# - Hintergrund-Bus: sanfte Kompression + Ducking (Sidechain) unter der Stimme
# - kalibriert automatisch: Median-Abstand Stimme ↔ Hintergrund in den Sprechfenstern = abstand_db
# - Endmix auf -15 LUFS, True Peak -1.5 dB
import re, sys, json, math, subprocess, statistics, os, tempfile

ZIEL = -24.0
src_video, out_video = sys.argv[1], sys.argv[2]
ABSTAND = float(sys.argv[3]) if len(sys.argv) > 3 else 24.0  # Creator (Video 08): SFX extrem leise
SPITZE = 12.0  # kein Effekt-Knall (400 ms) darf lauter sein als Stimme − SPITZE dB
idx = open("index.html").read()
clips = []
for tag in re.findall(r"<audio [^>]*></audio>", idx):
    a = dict(re.findall(r'([\w-]+)="([^"]*)"', tag))
    clips.append({"id": a["id"], "src": a["src"], "start": float(a.get("data-start", 0)), "dur": float(a.get("data-duration", 0)), "vol": float(a.get("data-volume", 1)),
                  "ms": float(a.get("data-media-start", 0)), "fi": float(a.get("data-fade-in", 0)), "fo": float(a.get("data-fade-out", 0)), "rate": float(a.get("data-playback-rate", 1))})
total = float(re.search(r'id="root"[^>]*data-duration="([\d.]+)"', idx).group(1))
def lufs(f, ss=None, t=None):
    cmd = ["ffmpeg", "-nostats"] + (["-ss", str(ss), "-t", str(t)] if ss is not None else []) + ["-i", f, "-af", "ebur128", "-f", "null", "-"]
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(cmd, capture_output=True, text=True).stderr); return float(m[-1]) if m else -70.0
cache = {}
def build(bus_gain_db, fixes=()):
    inputs, parts, voice_lbl, bus = [], [], None, []
    for i, c in enumerate(clips):
        inputs += ["-i", c["src"]]
        f = [f"atrim=start={c['ms']}:duration={c['dur'] * c['rate']:.3f}", "asetpts=PTS-STARTPTS"]
        if c["rate"] != 1: f.append(f"atempo={c['rate']}")
        f.append("aresample=44100,aformat=channel_layouts=stereo")
        if c["id"] != "voice":
            if c["src"] not in cache: cache[c["src"]] = lufs(c["src"])
            f.append(f"volume={ZIEL - cache[c['src']] + 20 * math.log10(max(c['vol'], 1e-3) / 0.5):.2f}dB")
        if c["fi"]: f.append(f"afade=t=in:st=0:d={c['fi']}")
        if c["fo"]: f.append(f"afade=t=out:st={max(0, c['dur'] - c['fo']):.3f}:d={c['fo']}")
        f.append(f"adelay={int(c['start'] * 1000)}|{int(c['start'] * 1000)}")
        if c["id"] == "voice": f.append(f"apad=whole_dur={total}")  # sonst kappt der Sidechain den Hintergrund am Stimmen-Ende
        lbl = f"c{i}"; parts.append(f"[{i}:a]{','.join(f)}[{lbl}]")
        if c["id"] == "voice": voice_lbl = lbl
        else: bus.append(lbl)
    g = ";".join(parts)
    g += f";{''.join('[' + b + ']' for b in bus)}amix=inputs={len(bus)}:normalize=0:duration=longest,acompressor=threshold=0.12:ratio=3:attack=10:release=250,volume={bus_gain_db:.2f}dB" + "".join(f",volume={d:.2f}dB:enable='between(t,{a:.2f},{b:.2f})'" for a, b, d in fixes) + "[bus]"
    g += f";[{voice_lbl}]asplit=2[v1][vkey];[bus][vkey]sidechaincompress=threshold=0.04:ratio=3:attack=20:release=400[ducked]"
    return inputs, g
# 1) Kalibrieren: Stimme und Hintergrund getrennt rendern und in den Sprechfenstern messen
tmp = tempfile.mkdtemp(); vo, bo = os.path.join(tmp, "vo.wav"), os.path.join(tmp, "bo.wav")
inputs, g = build(0.0)
subprocess.run(["ffmpeg", "-v", "error", "-y"] + inputs + ["-filter_complex", g + f";[v1]atrim=0:{total}[vo];[ducked]atrim=0:{total}[bo]", "-map", "[vo]", vo, "-map", "[bo]", bo], check=True)
W = [w for w in json.load(open("assets/voice/words.json")) if not w.get("silent")]  # stumme Zitat-Lücken nicht messen
wins, cur = [], [W[0]]
for w in W[1:]:
    if w["s"] - cur[-1]["e"] > 0.5 or w["s"] - cur[0]["s"] > 3.0: wins.append((cur[0]["s"], cur[-1]["e"])); cur = [w]
    else: cur.append(w)
wins.append((cur[0]["s"], cur[-1]["e"]))
gaps = [lufs(vo, a, max(0.5, b - a)) - lufs(bo, a, max(0.5, b - a)) for a, b in wins if b - a > 0.6]
gain = statistics.median(gaps) - ABSTAND
def momentary(f):
    err = subprocess.run(["ffmpeg", "-nostats", "-loglevel", "verbose", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return [float(x) for x in re.findall(r"M:\s*(-?[\d.]+)", err)]
mb = sorted(momentary(bo)); spitze_bo = mb[int(len(mb) * 0.99)] if mb else -70
voice_i = lufs(vo); extra = min(0.0, (voice_i - SPITZE) - (spitze_bo + gain))
print(f"Effekt-Spitzen (99 %) {spitze_bo + gain:.1f} LUFS vs. Stimme {voice_i:.1f} LUFS → zusätzlich {extra:+.1f} dB"); gain += extra
print(f"Median-Abstand vorher {statistics.median(gaps):.1f} dB → Hintergrund {gain:+.1f} dB")
# 1b) Fenster unter MIN dB gezielt nachregeln (nur dort Hintergrund leiser)
MIN = 20.0; fixes = []
LW = [w for w in wins if w[1] - w[0] > 0.6]
for _ in range(3):
    inputs, g = build(gain, fixes)
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + inputs + ["-filter_complex", g + f";[v1]atrim=0:{total}[vo];[ducked]atrim=0:{total}[bo]", "-map", "[vo]", vo, "-map", "[bo]", bo], check=True)
    neu = [(a - 0.3, b + 0.3, (lufs(vo, a, max(0.5, b - a)) - lufs(bo, a, max(0.5, b - a))) - MIN) for a, b in LW]
    neu = [(a, b, d - 0.5) for a, b, d in neu if d < 0]
    if not neu: break
    fixes += neu; print("nachgeregelt:", ", ".join(f"{a:.1f}–{b:.1f} s {d:+.1f} dB" for a, b, d in neu))
# 2) Endmix
inputs, g = build(gain, fixes)
g += f";[v1][ducked]amix=inputs=2:normalize=0:duration=longest,atrim=0:{total},loudnorm=I=-15:TP=-1.5:LRA=9,alimiter=limit=0.84:attack=3:release=60:level=disabled[mix]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src_video] + inputs + ["-filter_complex", g, "-map", "0:v", "-map", "[mix]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", out_video], check=True)
# 3) Kontrolle
inputs, g = build(gain, fixes)
subprocess.run(["ffmpeg", "-v", "error", "-y"] + inputs + ["-filter_complex", g + f";[v1]atrim=0:{total}[vo];[ducked]atrim=0:{total}[bo]", "-map", "[vo]", vo, "-map", "[bo]", bo], check=True)
gaps2 = [lufs(vo, a, max(0.5, b - a)) - lufs(bo, a, max(0.5, b - a)) for a, b in wins if b - a > 0.6]
for (a, b), g_ in zip([w for w in wins if w[1] - w[0] > 0.6], gaps2):
    if g_ < 12: print(f"  schwach: {a:.2f}–{b:.2f} s → {g_:.1f} dB")
print(f"Kontrolle: Abstand Stimme ↔ Hintergrund in {len(gaps2)} Sprechfenstern: min {min(gaps2):.1f} / median {statistics.median(gaps2):.1f} / max {max(gaps2):.1f} dB")
print("fertig:", out_video)
