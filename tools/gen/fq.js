// Frage der Folge als Text oben im Bild (Vorgabe: Frage steht da, während sie gesprochen wird)
function frageBanner(t, txt, t0) { const a = ramp(t, t0, t0 + 0.35), s = 0.85 + 0.15 * a; if (a <= 0) return; ctx.save(); ctx.font = "900 70px Nunito"; const words = txt.split(" "), lines = []; let cur = "";
  for (const w of words) { const n = cur ? cur + " " + w : w; if (ctx.measureText(n).width > 860 && cur) { lines.push(cur); cur = w; } else cur = n; } lines.push(cur);
  const h = lines.length * 88 + 60, y0 = 230; ctx.globalAlpha = a; ctx.translate(540, y0 + h / 2); ctx.scale(s, s); ctx.rotate(-0.02); rrect(-500, -h / 2, 1000, h, 36, "#ffe14a", { lw: 10, stroke: "#2a2228" });
  lines.forEach((l, i) => text(l, 0, -h / 2 + 30 + 44 + i * 88, 70, { font: "Nunito", weight: 900, fill: "#2a2228" })); ctx.restore(); }
const fq = (txt, fn) => (t) => { fn(t); screen(); frageBanner(t, txt, T.s2 + 0.1); };
