# Video 14: Teaser-Titel „ZUG vs. PRIVATJET“ + Level-Labels pro Szene
import json
T = json.load(open("tools/_timing.json"))["T"]
LV = [("stone", "s2", "LEVEL 1", "Stein 🪨", "#7fd35a"), ("ps5", "p2", "LEVEL 2", "PlayStation 5 🎮", "#3aa0ff"), ("car", "c2", "LEVEL 3", "Auto 🚗", "#ffa21a"), ("jet", "j2", "FINALE", "Privatjet ✈️", "#ff3a3a")]
clips, tl = [], []
d0 = T["freeze"] + 0.5
clips.append(f'''    <div id="tz" class="clip" data-start="0" data-duration="{d0:.2f}" data-track-index="0">
      <div id="t1" class="big">ZUG 🚂</div><div id="vs">VS.</div><div id="t2" class="big">PRIVATJET ✈️</div>
    </div>''')
tl += ['    tl.fromTo("#t1", { x: -900 }, { x: 0, duration: 0.25, ease: "power3.out" }, 0.1);',
       '    tl.fromTo("#vs", { scale: 4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2, ease: "back.out(2)" }, 0.4);',
       '    tl.fromTo("#t2", { x: 900 }, { x: 0, duration: 0.25, ease: "power3.out" }, 0.6);',
       f'    tl.to("#tz", {{ x: 12, duration: 0.04, yoyo: true, repeat: 9, ease: "none" }}, {T["freeze"] - 0.6:.2f});',
       f'    tl.to("#tz", {{ opacity: 0, scale: 1.3, duration: 0.25 }}, {d0 - 0.25:.2f});']
for i, (a, b, lv, name, col) in enumerate(LV):
    s = T[a]; d = T[b] - s
    clips.append(f'''    <div id="l{i}" class="clip lv" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{i + 1}">
      <div class="tag" style="background:{col}">{lv}</div><div class="nm">{name}</div>
    </div>''')
    tl += [f'    tl.fromTo("#l{i} .tag", {{ scale: 3, opacity: 0, rotation: -12 }}, {{ scale: 1, opacity: 1, rotation: -3, duration: 0.25, ease: "back.out(2)" }}, {s + 0.05:.2f});',
           f'    tl.fromTo("#l{i} .nm", {{ y: 50, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.25, ease: "back.out(2)" }}, {s + 0.3:.2f});',
           f'    tl.to("#l{i}", {{ opacity: 0, y: -40, duration: 0.25 }}, {s + d - 0.25:.2f});']
open("compositions/title.html", "w").write('''<template>
  <style>
    @font-face { font-family: "Nunito"; font-weight: 900; src: url("assets/fonts/Nunito900.woff2") format("woff2"); }
    @font-face { font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }
    #root { position: absolute; inset: 0; pointer-events: none; }
    #tz { position: absolute; left: 40px; width: 1000px; top: 230px; text-align: center; font-family: "Nunito", "Emoji", sans-serif; font-weight: 900; }
    #tz .big { font-size: 128px; line-height: 1.05; color: #fff; -webkit-text-stroke: 20px #1a0f10; paint-order: stroke fill; text-shadow: 0 10px 0 #1a0f10; }
    #t2 { color: #ffe11a !important; }
    #vs { display: inline-block; margin: 10px 0; font-size: 80px; color: #fff; background: #e3262b; padding: 0 30px 8px; border: 9px solid #1a0f10; border-radius: 24px; box-shadow: 0 8px 0 #1a0f10; }
    .lv { position: absolute; left: 60px; width: 960px; top: 250px; text-align: center; font-family: "Nunito", "Emoji", sans-serif; font-weight: 900; }
    .tag { display: inline-block; font-size: 64px; color: #fff; padding: 2px 30px 8px; border: 9px solid #1a0f10; border-radius: 24px; box-shadow: 0 8px 0 #1a0f10; -webkit-text-stroke: 8px #1a0f10; paint-order: stroke fill; }
    .nm { margin-top: 22px; font-size: 96px; color: #fff; -webkit-text-stroke: 18px #1a0f10; paint-order: stroke fill; text-shadow: 0 9px 0 #1a0f10; }
  </style>
  <div id="root" data-composition-id="title" data-width="1080" data-height="1920">
''' + "\n".join(clips) + '''
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
''' + "\n".join(tl) + f'''
    tl.to({{}}, {{ duration: 0.01 }}, {T["ende"] - 0.01:.2f});
    window.__timelines["title"] = tl;
  </script>
</template>
''')
print("title ok")
