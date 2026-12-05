// ===== Video 18: 2D-Nachbearbeitung + HUD =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const blurC = document.createElement("canvas"); blurC.width = W; blurC.height = H; const bctx = blurC.getContext("2d");
// Tilt-Shift: oben/unten unscharf, Mitte scharf + warmes Grading
function composite(src, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(src, 0, 0, W, H);
  bctx.globalCompositeOperation = "source-over"; bctx.clearRect(0, 0, W, H); bctx.filter = `blur(${o.blur ?? 9}px)`; bctx.drawImage(src, 0, 0, W, H); bctx.filter = "none";
  const g = bctx.createLinearGradient(0, 0, 0, H), a0 = o.mid0 ?? 0.36, a1 = o.mid1 ?? 0.72; g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(a0 - 0.14, "rgba(0,0,0,0.85)"); g.addColorStop(a0, "rgba(0,0,0,0)"); g.addColorStop(a1, "rgba(0,0,0,0)"); g.addColorStop(Math.min(1, a1 + 0.14), "rgba(0,0,0,0.85)"); g.addColorStop(1, "rgba(0,0,0,1)");
  bctx.globalCompositeOperation = "destination-in"; bctx.fillStyle = g; bctx.fillRect(0, 0, W, H); bctx.globalCompositeOperation = "source-over";
  ctx.drawImage(blurC, 0, 0);
  // warmes Licht + Vignette
  ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = o.tint || "rgba(255,200,140,0.22)"; ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, 520, W / 2, H / 2, 1250); v.addColorStop(0, "rgba(20,14,10,0)"); v.addColorStop(1, `rgba(20,14,10,${o.vig ?? 0.25})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
// Riss im „Kamera-Glas“
function crack(t, a, cx = 640, cy = 760) { if (a <= 0) return; screen(); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "rgba(235,250,250,0.85)"; ctx.lineCap = "round";
  for (let k = 0; k < 14; k++) { let x = cx, y = cy, ang = k / 14 * 6.283 + hash(k, 1, 3) * 0.4; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x, y); for (let s = 0; s < 6; s++) { ang += (hash(k, s, 4) - 0.5) * 0.6; const L = 50 + hash(k, s, 5) * 90; x += Math.cos(ang) * L; y += Math.sin(ang) * L; ctx.lineTo(x, y); } ctx.stroke(); }
  for (let r = 0; r < 2; r++) { ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k <= 14; k++) { const ang = k / 14 * 6.283, R = 70 + r * 90 + hash(k, r, 6) * 30; const x = cx + Math.cos(ang) * R, y = cy + Math.sin(ang) * R; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.restore(); }
// HUD
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
function hud(t) {
  if (t < T.s1 + 0.2 || t > T.s15) return;
  let lab, val, red = false;
  if (t < T.s2) { lab = "BIS ZUM LAND"; val = "500 km"; }
  else if (t < T.s4) { lab = "MEERESTIEFE"; val = fmt(5100 + Math.sin(t * 2) * 30 + (t - T.s2) * 4) + " m"; }
  else if (t < T.s7) { lab = "TSUNAMI · ENTFERNUNG"; val = fmt(lerp(780, 95, ramp(t, T.s4, T.s7))) + " km"; }
  else if (t < T.hit) { lab = "EINSCHLAG IN"; const r = Math.max(0, T.hit - t); val = "00:" + String(Math.floor(r)).padStart(2, "0") + "," + Math.floor((r % 1) * 10); red = true; }
  else { lab = "EINSCHLAG IN"; val = "00:00,0"; red = true; }
  screen(); ctx.save(); ctx.translate(540, 230); if (lab === "EINSCHLAG IN" && T.hit - t < 5) { const p = 1 + 0.08 * Math.max(0, Math.sin((T.hit - t) * Math.PI * 2)); ctx.scale(p, p); }
  const w = Math.max(420, val.length * 50 + 100); rrect(-w / 2, -95, w, 190, 30, "#14080aD8", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 92, { font: "Nunito", weight: "900", fill: red ? "#ff5a4a" : "#ffe14a" });
  ctx.restore();
}
// Wellen-Höhe und -Entfernung über die Zeit
function waveH(t) { if (t < T.s7) return 0; if (t < T.h100) return lerp(40, 100, ramp(t, T.s7, T.h100)); if (t < T.h200) return lerp(100, 200, eio(ramp(t, T.h100, T.h200))); if (t < T.h300) return lerp(200, 300, eio(ramp(t, T.h200, T.h300))); return lerp(300, 420, ramp(t, T.h300, T.hit)); }
function waveX(t) { if (t < T.s7) return 99999; const A = [[T.s7, 3500], [T.s9, 2200], [T.s12, 750], [T.s14, 560], [T.hit, 240]]; let i = 0; while (i < A.length - 2 && t > A[i + 1][0]) i++; const u = clamp((t - A[i][0]) / (A[i + 1][0] - A[i][0])); return Math.exp(lerp(Math.log(A[i][1]), Math.log(A[i + 1][1]), u)); }
