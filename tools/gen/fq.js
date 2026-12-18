// Frage der Folge als bunte Schrift oben im Bild (Vorgabe: Frage steht da, während sie gesprochen wird)
function frageBanner(t, txt, t0) { if (t < t0) return; ctx.save(); const F = "84px 'Lilita One'"; ctx.font = F; const words = txt.split(" "), lines = []; let cur = [];
  for (const w of words) { const n = [...cur, w].join(" "); if (ctx.measureText(n).width > 940 && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); } lines.push(cur);
  const COLS = [["#fff36a", "#ffb31a"], ["#7ae8ff", "#2a9aff"], ["#ff9ad0", "#ff4a8a"], ["#9aff7a", "#2ac85a"]]; let wi = 0; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  lines.forEach((ln, li) => { const y = 270 + li * 100, lw = ctx.measureText(ln.join(" ")).width; let x = 540 - lw / 2; const [c1, c2] = COLS[li % COLS.length];
    ln.forEach((w) => { const ww = ctx.measureText(w).width, a = ramp(t, t0 + wi * 0.06, t0 + wi * 0.06 + 0.25), s = a < 1 ? 0.6 + 0.4 * a + 0.12 * Math.sin(a * Math.PI) : 1; if (a > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, a * 2); ctx.translate(x + ww / 2, y); ctx.rotate(-0.04 + 0.02 * Math.sin(wi * 1.7)); ctx.scale(s, s); ctx.font = F;
      ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillText(w, -ww / 2 + 6, 8); ctx.lineWidth = 16; ctx.strokeStyle = "#1a0f10"; ctx.strokeText(w, -ww / 2, 0); const g = ctx.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillText(w, -ww / 2, 0); ctx.restore(); }
      x += ww + ctx.measureText(" ").width; wi++; }); }); ctx.restore(); }
const fq = (txt, fn) => (t) => { fn(t); screen(); frageBanner(t, txt, T.s2 + 0.1); };
