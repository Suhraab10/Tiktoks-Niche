# Video 38: HUD (Zähler links), Texttafeln (Serif kursiv, Wort für Wort weich), Titel + Schlussfrage
import json
D = json.load(open("tools/_timing.json")); T = D["T"]; CAP = D["CAP"]; E = T["ende"]
open("compositions/hud.html", "w").write('''<template>
  <style>
    @font-face { font-family: "Gara"; src: url("assets/fonts/EBGaramondItalic.ttf"); }
    @font-face { font-family: "Mont"; font-weight: 900; src: url("assets/fonts/Montserrat900.woff2") format("woff2"); }
    #root { position: absolute; inset: 0; pointer-events: none; color: #fff; }
    #hud { position: absolute; left: 96px; top: 800px; text-shadow: 0 0 18px rgba(0,0,0,0.9), 0 0 6px rgba(0,0,0,0.85), 0 2px 2px rgba(0,0,0,0.8); }
    #lab { font-family: "Mont"; font-weight: 900; font-size: 27px; letter-spacing: 4px; opacity: 0.9; }
    #val { font-family: "Gara"; font-size: 96px; line-height: 1.02; margin-top: 4px; font-variant-numeric: tabular-nums; }
    #sub { font-family: "Mont"; font-weight: 900; font-size: 24px; letter-spacing: 3px; opacity: 0.8; margin-top: 6px; }
    #cap { position: absolute; left: 60px; width: 960px; top: 1190px; text-align: center; font-family: "Gara"; font-size: 64px; line-height: 1.15;
      text-shadow: 0 0 22px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.9), 0 2px 3px rgba(0,0,0,0.9); }
    #cap span { display: inline-block; white-space: pre; }
    #title { position: absolute; left: 60px; width: 960px; top: 250px; text-align: center; font-family: "Gara"; text-shadow: 0 4px 22px rgba(0,0,0,0.6), 0 1px 3px rgba(0,0,0,0.7); }
    #title .a { font-size: 84px; } #title .b { font-size: 104px; line-height: 1.05; margin-top: 10px; }
    #endq { position: absolute; left: 70px; width: 940px; top: 1230px; text-align: center; font-family: "Gara"; font-size: 70px; line-height: 1.12; text-shadow: 0 3px 18px rgba(0,0,0,0.8); }
  </style>
  <div id="root" data-composition-id="hud" data-width="1080" data-height="1920">
    <div id="title"><div class="a">Was wäre, wenn</div><div class="b">jeder Mensch gleichzeitig aufhört zu arbeiten?</div></div>
    <div id="hud"><div id="lab"></div><div id="val"></div><div id="sub"></div></div>
    <div id="cap"></div>
    <div id="endq">Was würdest <b>du</b> an diesem Tag machen?</div>
  </div>
  <script>
  (() => {
    const T = ''' + json.dumps(T) + ''', CAP = ''' + json.dumps(CAP, ensure_ascii=False) + ''';
    const $ = (id) => document.querySelector('[data-composition-id="hud"] #' + id);
    const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rp = (t, a, b) => cl((t - a) / (b - a)), eo = (u) => 1 - Math.pow(1 - u, 3);
    const de = (n) => Math.round(n).toLocaleString("de-DE");
    const p2 = (n) => String(Math.floor(n)).padStart(2, "0");
    const hours = (t) => t < T.s10 ? 8 + (t / T.s10) * 11.2 : t < T.s13 ? 11 + (t - T.s10) * 0.05 : 24 - (T.glocke - t) / 3600 + (t > T.glocke ? (t - T.glocke) * 0.02 : 0);
    const hm = (h) => p2(h % 24) + ":" + p2((h * 60) % 60) + " UHR";
    const CAMD = Math.hypot(180, 3010), waveM = (t) => { const R = t < T.welle ? -1 : 60 + Math.pow(rp(t, T.welle, T.s15 + 0.4), 1.35) * (CAMD + 300); return Math.max(0, CAMD - R) * 1.8; };
    function hud(t) {
      if (t < T.s10) { const h = hours(t); return [T.s1, "WELTWIRTSCHAFT · VERLUST", de(Math.max(0, h - 8 - 3.4 / T.s10 * 11.2) * 11.4e9) + " €", hm(h)]; }
      if (t < T.s11) return [T.s10, "APRIL 2020 · LOCKDOWN", de(3.9e9 * eo(rp(t, T.s10 + 0.2, T.s11 - 0.6))), "MENSCHEN BLEIBEN ZU HAUSE"];
      if (t < T.s12) return [T.s11, "APRIL 2020 · AM BODEN", de(16000 * eo(rp(t, T.s11 + 0.2, T.s12 - 0.6))), "PASSAGIERJETS GEPARKT"];
      if (t < T.s13) return [T.s12, "JALANDHAR, INDIEN · 2020", de(2 + 211 * eo(rp(t, T.s12 + 0.4, T.s12 + 3.2))) + " km", "SICHTWEITE BIS ZUM HIMALAYA"];
      if (t < T.welle) { const s = 24 * 3600 - (T.glocke - t); const S = ((s % 86400) + 86400) % 86400; const left = Math.ceil(T.glocke - t);
        return [T.s13, "ORTSZEIT", p2(S / 3600) + ":" + p2((S / 60) % 60) + ":" + p2(S % 60), t < T.glocke ? "ZURÜCK ZUR ARBEIT IN " + left + " s" : "ZURÜCK ZUR ARBEIT"]; }
      if (t < T.s15) { const m = waveM(t); return [T.welle, "DER NEUSTART", m >= 1000 ? (m / 1000).toFixed(1).replace(".", ",") + " km" : de(m) + " m", "KOMMT AUF DICH ZU"]; }
      if (t < T.s16) return [T.s15, "WELTWIRTSCHAFT", de(100 * eo(rp(t, T.s15, T.s16 - 0.8))) + " %", "WIEDER ONLINE"];
      return null;
    }
    let lastCap = -1;
    function draw(t) {
      const ti = $("title"); const a = cl(1 - (t - (T.s1 - 0.45)) / 0.4); ti.style.opacity = a; ti.style.transform = "scale(" + (1 + 0.06 * rp(t, 0, T.s1)) + ")";
      const H = hud(t), hd = $("hud");
      if (!H) hd.style.opacity = 0; else { const lt = t - H[0]; hd.style.opacity = cl(lt / 0.3); hd.style.transform = "translateY(" + (1 - eo(cl(lt / 0.35))) * 18 + "px)"; $("lab").textContent = H[1]; $("val").textContent = H[2]; $("sub").textContent = H[3]; }
      const ci = CAP.findIndex((c) => t >= c[0] && t < c[1]), cap = $("cap");
      if (ci < 0) { cap.style.opacity = 0; } else {
        const [s, e, txt] = CAP[ci];
        if (ci !== lastCap) { cap.innerHTML = txt.split(" ").map((w) => "<span>" + w + " </span>").join(""); lastCap = ci; }
        cap.style.opacity = cl((e - t) / 0.25);
        cap.querySelectorAll("span").forEach((sp, i) => { const u = cl((t - s - i * 0.1) / 0.3); sp.style.opacity = u; sp.style.transform = "translateY(" + (1 - eo(u)) * 14 + "px)"; sp.style.filter = "blur(" + ((1 - u) * 6).toFixed(1) + "px)"; });
      }
      const eq = $("endq"), eu = cl((t - T.s16 - 0.3) / 0.5) * cl((T.s16 + 3.3 - t) / 0.2); eq.style.opacity = eu;
    }
    const tl = gsap.timeline({ paused: true });
    const o = { t: 0 };
    tl.to(o, { t: ''' + str(E) + ''', duration: ''' + str(E) + ''', ease: "none", onUpdate: () => draw(o.t) }, 0);
    draw(0);
    window.__timelines["hud"] = tl;
  })();
  </script>
</template>
''')
print("hud ok")
