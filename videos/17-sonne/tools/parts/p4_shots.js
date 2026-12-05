// ===== Shots Video 17: Was passiert, wenn die Sonne explodiert? =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, RED = 0, WHITE = 0, GREY = 0;
// Mehrere Einstellungen pro Szene: [ab lt, x, y, z, roll, dx/s, dz/s, shake]
let CUTI = -1, CUTLT = 9;
function cuts(lt, L) { let i = 0; for (let k = 0; k < L.length; k++) if (lt >= L[k][0]) i = k; const c = L[i], u = lt - c[0]; CUTI = i; CUTLT = u; setCam(c[1] + (c[5] || 0) * u, c[2], c[3] * (1 + (c[6] || 0) * u), c[4] || 0, c[7] || 0); applyCam(); }
// Kopfbewegung: Keyframes [t, x, y, z] mit weichem Übergang
function head(t, K, shake = 0) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / Math.min(0.9, B[0] - A[0]))) : 0;
  setCam(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u), 0, shake); applyCam(); }
// Durchgehende Ich-Perspektive
const KF = () => [
  [0, -100, -250, 1.0], [T.s1 - 0.3, 100, -250, 1.0],
  [T.s1, -1500, -150, 1.0], [T.s2 - 0.3, -1600, -150, 1.0],
  [T.s2, 1250, 50, 1.15], [T.n1 - 0.3, 1250, 80, 1.2], [T.n1, 150, -550, 1.05], [T.s3 - 0.5, 150, -650, 1.25],
  [T.s3 - 0.2, 150, -150, 1.0], [T.s5 - 0.2, 200, -150, 1.0],
  [T.s5 + 0.2, 150, -800, 1.0], [T.null, 150, -900, 1.1],
  [T.null + 0.3, 100, -500, 0.85], [T.s7 - 0.4, -700, -200, 0.95],
  [T.s7, -200, -200, 1.0], [T.s8 - 0.3, -200, -200, 1.0],
  [T.s8, -1200, -100, 1.0], [T.schirm, -1100, 0, 1.3], [T.n3 - 0.3, -1000, 0, 1.3], [T.n3, 300, -250, 1.1], [T.s9 - 0.3, 400, -250, 1.15],
  [T.s9, -200, -150, 1.0], [T.s10 - 0.3, -200, -150, 1.0],
  [T.s10, 900, -350, 1.05], [T.s11 - 0.3, 1000, -350, 1.05],
  [T.s11, 150, -800, 0.75], [T.s12 - 0.3, 150, -700, 0.7],
  [T.s12, 0, -350, 0.8], [T.s13 - 0.3, 0, -350, 0.85],
  [T.s13, 0, -300, 0.9], [T.blast, 0, -300, 0.9]];
const CALLS = () => [[T.s3 - 0.6, T.s5 - 0.1, "angry"], [T.s7 - 0.25, T.s8 - 0.1, "bright"], [T.s9 - 0.25, T.s10 - 0.1, "fire"], [T.n4 - 0.25, T.s11 - 0.1, "fire", 1], [T.s13 - 0.25, T.blast - 0.2, "fired"]];
S(0, T.blast, (t, lt) => {
  const F = fx(t), shake = t > T.s12 ? 1.5 + 2 * ramp(t, T.s12, T.blast) : t > T.s11 ? 0.8 : 0;
  head(t, KF(), shake); beach(t, { gull: t > T.s2 && t < T.s3 ? ramp(t, T.s2 + 0.6, T.n1 - 0.4) : t >= T.s3 ? 1 : 0 });
  myLegs(t, F);
  screen(); if (F.bright > 0) { ctx.fillStyle = `rgba(255,250,225,${0.38 * F.bright * (1 - F.ball * 0.6)})`; ctx.fillRect(0, 0, W, H); }
  if (F.ball > 0) { ctx.fillStyle = `rgba(255,120,30,${0.25 * F.ball})`; ctx.fillRect(0, 0, W, H); }
  // Countdown groß
  if (t > T.drei - 0.05 && t < T.null) { const n = t < T.zwei ? "3" : t < T.eins ? "2" : "1", t0 = t < T.zwei ? T.drei : t < T.eins ? T.zwei : T.eins; screen(); comic(n, 540, 900, 300, 0, pop(t, t0, 0.2), "#ff5a4a"); }
  // zitternde Hände vor dem Gesicht
  if (t > T.s12 && t < T.s13 - 0.2) { const u = eout(ramp(t, T.s12, T.s12 + 0.4)), j = Math.sin(t * 38) * 8; const op = { sleeve: "#f0c8a6", skin: "#f0c8a6" }; screen(); povArm(-1, 330 + j, 2300 - u * 850, "open", op); povArm(1, 750 - j, 2300 - u * 850, "open", op); }
  for (const [a, b, st, cf] of CALLS()) if (t > a && t < b + 0.5) callPhone(t, Math.min(ramp(t, a, a + 0.4), 1 - ramp(t, b, b + 0.4)), { state: st, shake: st === "fire" ? 1 : 0, coffee: cf });
  if (t > T.s5 - 1.0 && t < T.s3) {}
});
// Druckwelle
S(T.blast, T.s14, (t, lt) => { head(t, [[T.blast, 0, -300, 0.9]], 6); beach(t, {}); screen(); ctx.fillStyle = "rgba(255,120,30,0.3)"; ctx.fillRect(0, 0, W, H); sandstorm(t, eout(clamp(lt / 0.35)));
  WHITE = 0.6 * (1 - clamp(lt / 0.25)); if (lt > T.s14 - T.blast - 0.6) BLACK = ramp(lt, T.s14 - T.blast - 0.6, T.s14 - T.blast); });
// Ende
S(T.s14, T.ende + 1, (t, lt) => { embers(t); });

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; RED = 0; BLACK = 0; GREY = 0; WHITE = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1200); g.addColorStop(0, "rgba(255,30,20,0)"); g.addColorStop(1, `rgba(255,30,20,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.4)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  hud(t);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = GREY > 0 ? `grayscale(${GREY})` : "none";
  main.drawImage(buf, 0, 0);
  const cut = lt < 0.1 ? 1 - lt / 0.1 : 0;
  if (cut > 0) { main.filter = "none"; main.globalAlpha = 0.45 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
  main.filter = "none";
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.ready; ready = true; renderAt(pending); })();
