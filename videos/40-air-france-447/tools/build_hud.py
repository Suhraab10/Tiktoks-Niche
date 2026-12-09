# Video 40: HUD (Zähler links), Texttafeln (Serif kursiv, Wort für Wort weich), Titel + Schlussfrage
import json
D = json.load(open("tools/_timing.json")); T = D["T"]; CAP = D["CAP"]; PK = D["PK"]; E = T["ende"]
open("compositions/hud.html", "w").write('''<template>
  <style>
    @font-face { font-family: "Gara"; src: url("assets/fonts/EBGaramondItalic.ttf"); }
    @font-face { font-family: "Mont"; font-weight: 900; src: url("assets/fonts/Montserrat900.woff2") format("woff2"); }
    #root { position: absolute; inset: 0; pointer-events: none; color: #fff; }
    #hud { position: absolute; left: 96px; top: 800px; text-shadow: 0 0 18px rgba(0,0,0,0.9), 0 0 6px rgba(0,0,0,0.85), 0 2px 2px rgba(0,0,0,0.8); }
    #lab { font-family: "Mont"; font-weight: 900; font-size: 27px; letter-spacing: 4px; -webkit-text-stroke: 5px #000; paint-order: stroke fill; }
    #val { font-family: "Gara"; font-size: 96px; -webkit-text-stroke: 8px #000; paint-order: stroke fill; line-height: 1.02; margin-top: 4px; font-variant-numeric: tabular-nums; }
    #sub { font-family: "Mont"; font-weight: 900; font-size: 24px; letter-spacing: 3px; margin-top: 6px; -webkit-text-stroke: 5px #000; paint-order: stroke fill; }
    #cap { position: absolute; left: 60px; width: 960px; top: 1190px; text-align: center; font-family: "Gara"; font-size: 66px; line-height: 1.15; -webkit-text-stroke: 9px #000; paint-order: stroke fill;
      text-shadow: 0 0 22px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.9), 0 2px 3px rgba(0,0,0,0.9); }
    #cap span { display: inline-block; white-space: pre; }
    #title { position: absolute; left: 60px; width: 960px; top: 250px; text-align: center; font-family: "Gara"; -webkit-text-stroke: 10px #000; paint-order: stroke fill; text-shadow: 0 4px 22px rgba(0,0,0,0.6), 0 1px 3px rgba(0,0,0,0.7); }
    #title .a { font-size: 70px; } #mem { font-size: 40px; margin-top: 26px; -webkit-text-stroke: 6px #000; opacity: 0.92; } #title .b { font-size: 104px; line-height: 1.05; margin-top: 10px; }
    #endq { position: absolute; left: 70px; width: 940px; top: 1230px; text-align: center; font-family: "Gara"; font-size: 70px; line-height: 1.12; -webkit-text-stroke: 9px #000; paint-order: stroke fill; text-shadow: 0 3px 18px rgba(0,0,0,0.8); }
  </style>
  <div id="root" data-composition-id="hud" data-width="1080" data-height="1920">
    <div id="title"><div class="a">1. Juni 2009 · Atlantik</div><div class="b">Der Absturz von Air France 447</div></div>
    <div id="hud"><div id="lab"></div><div id="val"></div><div id="sub"></div></div>
    <div id="cap"></div>
    <div id="endq">Hättest <b>du</b> erkannt, was los ist?<div id="mem">In Gedenken an die 228 Opfer von Flug AF 447</div></div>
  </div>
  <script>
  (() => {
    const T = ''' + json.dumps(T) + ''', CAP = ''' + json.dumps(CAP, ensure_ascii=False) + ''';
    const $ = (id) => document.querySelector('[data-composition-id="hud"] #' + id);
    const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rp = (t, a, b) => cl((t - a) / (b - a)), eo = (u) => 1 - Math.pow(1 - u, 3);
    const de = (n) => Math.round(n).toLocaleString("de-DE");
    const p2 = (n) => String(Math.floor(n)).padStart(2, "0");
    const PK = ''' + json.dumps(PK) + ''';
    const her = (t, idx) => { if (t <= PK[0][0]) return PK[0][idx]; if (t >= PK[PK.length - 1][0]) return PK[PK.length - 1][idx]; let i = 0; while (i < PK.length - 2 && t > PK[i + 1][0]) i++;
      const t0 = PK[i][0], t1 = PK[i + 1][0], p0 = PK[i][idx], p1 = PK[i + 1][idx]; const sl = (j) => { const a = PK[Math.max(0, j - 1)], b = PK[Math.min(PK.length - 1, j + 1)]; return (b[idx] - a[idx]) / (b[0] - a[0]); };
      const h = t1 - t0, u = (t - t0) / h, m0 = sl(i) * h, m1 = sl(i + 1) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * m1; };
    const altM = (y) => (y > 1750 ? 10670 + (y - 1750) * 8.667 : y * 6.097);
    const ht = (t) => (t < T.s1 ? t + T.ff : t);
    const alt = (t) => altM(Math.max(0, her(ht(t), 2)));
    const kmh = (t) => { const v = (her(ht(t) - 0.05, 2) - her(ht(t) + 0.05, 2)) * 10; return Math.round(Math.max(0, Math.min(200, v * 2.05)) / 5) * 5; };
    const clk = (t) => { const s = 7805 + (ht(t) - T.apoff) * 7.9; return "0" + Math.floor(s / 3600) + ":" + p2(Math.floor(s / 60) % 60) + ":" + p2(s % 60); };
    function hud(t) {
      if (t < T.s1) return [0, "1. JUNI 2009 · HÖHE", de(alt(t)) + " m", "SINKRATE " + kmh(t) + " KM/H"];
      if (t < T.apoff) return [T.s1, "AF 447 · HÖHE", de(alt(t)) + " m", clk(t) + " UTC · 228 AN BORD"];
      if (t < T.stall) return [T.apoff, "AUTOPILOT: AUS", de(alt(t)) + " m", clk(t) + " UTC"];
      if (t < T.impact) return [T.stall, "STRÖMUNGSABRISS", de(alt(t)) + " m", "SINKRATE " + kmh(t) + " KM/H · " + clk(t)];
      if (t < T.s13) return null;
      if (t < T.s14) { const s = 263 * eo(rp(t, T.s13 + 0.3, T.s13 + 2)); return [T.s13, "AUTOPILOT AUS → AUFPRALL", Math.floor(s / 60) + ":" + p2(s % 60) + " Min", "02:10:05 – 02:14:28 UTC"]; }
      if (t < T.s15) return [T.s14, "TIEFE", de(3900 * eo(rp(t, T.s14 + 0.2, T.s14 + 2.2))) + " m", "WRACK GEFUNDEN: APRIL 2011"];
      if (t < T.s15b) return [T.s15, "URSACHE", "Pitot-Sonden", "VEREIST · STALL NICHT ERKANNT"];
      if (t < T.s16) return [T.s15b, "SEITDEM", "Pflicht", "STALL-TRAINING FÜR PILOTEN"];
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
