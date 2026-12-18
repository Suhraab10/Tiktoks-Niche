// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: POV Rom 1656, Pest in der Straße ---
S(0, T.s1, (t) => { gasse(t); screen(); rrect(760, 820, 190, 80, 6, "#7a7266", { lw: 5 }); text("ROMA 1656", 855, 862, 40, { font: "Lilita One", fill: "#2a2018" }); for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(560 + i * 34, 1160); ctx.scale(0.35, 0.35); person(t, 0, LEUTE[i], { seed: i + 3, smile: -0.6, turn: 0.3, pose: (c) => walkPose(c, t + i, 0.5, 0.6) }); ctx.restore(); }
  pestGrade(t); screen(); rect(0, 0, 90, H, "#1a120a", { lw: 0 }); rect(990, 0, 90, H, "#1a120a", { lw: 0 }); rect(0, 0, W, 60, "#1a120a", { lw: 0 }); });
// --- s1: Dreck, Ratten, rote Kreuze ---
S(T.s1, T.s2, (t) => { screen(); ctx.save(); const z = 1.6; ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-300, -1250); gasse(t, { rats: 6 }); ctx.restore(); pestGrade(t); });
// --- s2: Gestalt kommt um die Ecke ---
function D2(t) { gasse(t, { rats: 2 }); const f = ramp(t, T.gestalt - 0.3, T.s3 + 0.2); doktor(t, lerp(600, 560, f), lerp(1040, 1720, f * f), lerp(0.22, 0.95, f * f), { walk: 1, flip: 1, glow: t > T.vogelmaske }); screen(); for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(250 + i * 560, 1500); ctx.scale(0.75, 0.75); person(t, 0, LEUTE[i], { seed: i + 5, smile: -0.9, turn: i ? -0.5 : 0.5, look: [i ? -0.5 : 0.5, -0.2], pose: (c) => { c.browUp = 1; c.armR = { a: 0.4, b: 2.2, h: "open" }; } }); ctx.restore(); } pestGrade(t); }
S(T.s2, T.s3, (t) => D2(t));
// --- s3: Stopp! – Standbild ---
S(T.s3, T.s4, (t) => { D2(T.s3 - 0.02); freeze(t, ramp(t, T.s3, T.s3 + 0.15)); });
// --- s4: Frage – Arzt groß im Profil ---
S(T.s4, T.s5, fq("Warum trugen Pestärzte Vogelmasken?", (t) => { gasse(t, { rats: 3 }); doktor(t, 430, 1850, 1.25, { glow: 1 }); pestGrade(t); }, 4));
// --- s5: niemand kannte Bakterien ---
S(T.s5, T.s6, (t) => { pergament(t, gasse, () => { ell(540, 900, 300, 300, "#e8e8d8", { lw: 12 }); for (let k = 0; k < 9; k++) { ctx.save(); ctx.translate(420 + (k % 3) * 120, 780 + Math.floor(k / 3) * 120); ctx.rotate(k + t * 0.4); rrect(-40, -14, 80, 28, 14, "#5a8a3a", { lw: 4 }); ctx.restore(); } if (t > T.bakterien) { emoji("❓", 820, 620, 160, pop(t, T.bakterien)); } }, (t) => { screen(); ctx.save(); ctx.translate(160, 1900); ctx.scale(0.75, 0.75); doktor(t, 0, 0, 1, {}); ctx.restore(); }); pestGrade(t); });
// --- s6: Miasma – stinkende Luft ---
S(T.s6, T.s7, (t) => { gasse(t, { rats: 2 }); screen(); for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(300 + i * 480, 1600); ctx.scale(0.8, 0.8); person(t, 0, LEUTE[i + 1], { seed: i + 7, smile: -0.9, turn: i ? -0.3 : 0.3, pose: (c) => { c.armR = { a: 0.3, b: 2.5, h: "open" }; c.browUp = 1; } }); ctx.restore(); } miasma(t, ramp(t, T.miasma - 0.5, T.luft6)); pestGrade(t, { tint: "#b8c098" }); screen(); if (t > T.luft6) emoji("🤢", 860, 560, 110, pop(t, T.luft6)); });
// --- s7: Teaser ---
S(T.s7, T.s8, (t) => { gasse(t, { rats: 2 }); doktor(t, 380, 1900, 1.3, { shine: 1, glow: 1 }); pestGrade(t); screen(); emoji("👀", 860, 600, 120, pop(t, T.gleich7)); });
// --- s8: Kräuter im Schnabel ---
S(T.s8, T.s9, (t) => { pergament(t, gasse, () => { shape([[200, 760], [900, 880], [910, 930], [200, 1060]], "#a88a5a", { lw: 10 }); const n = Math.floor(ramp(t, T.schnabel8, T.kampfer + 0.5) * 16); for (let i = 0; i < n; i++) { const x = 260 + (i % 8) * 70, y = 870 + (i > 7 ? 90 : 0); if (i >= 13) kalk(x, y, 1.2); else kraut(x, y, i % 3, 1.5); } }, (t) => { screen(); ctx.save(); ctx.translate(150, 1900); ctx.scale(0.75, 0.75); doktor(t, 0, 0, 1, {}); ctx.restore(); }); pestGrade(t); });
// --- s9: Luft filtern ---
S(T.s9, T.s10, (t) => { pergament(t, gasse, () => { shape([[200, 760], [900, 880], [910, 930], [200, 1060]], "#a88a5a", { lw: 10 }); for (let i = 0; i < 12; i++) kraut(380 + (i % 6) * 70, 870 + (i > 5 ? 80 : 0), i % 3, 1.2); for (let k = 0; k < 5; k++) { const f = (t * 0.6 + k / 5) % 1, x = lerp(980, 140, f); ell(x, 905 + Math.sin(f * 9 + k) * 30, 40, 26, x > 760 ? "#7ab83a" : x < 360 ? "#d8f0ff" : "#a8c88a", { lw: 3 }); } emoji("👃", 140, 905, 110, 1); }, null); pestGrade(t); });
// --- s10: Glasaugen ---
S(T.s10, T.s11, (t) => { gasse(t, { rats: 1 }); screen(); ctx.save(); ctx.translate(540, 960); ctx.scale(2.6, 2.6); ctx.translate(-420, -1080); doktor(t, 400, 1700, 0.9, { glow: t > T.glas }); ctx.restore(); if (t > T.blick) { ctx.save(); ctx.globalAlpha = 0.35 * ramp(t, T.blick, T.blick + 0.5); shape([[600, 790], [1080, 600], [1080, 1050]], "#ff5a3a", { lw: 0 }); ctx.restore(); } pestGrade(t); });
// --- s11: Mantel, Wachs, Handschuhe, Stiefel ---
S(T.s11, T.s12, (t) => { gasse(t, { rats: 2 }); doktor(t, 470, 1860, 1.2, { shine: t > T.wachs }); pestGrade(t); screen();
  const ring = (x, y, r, a) => { if (a > 0) ell(x, y, r * a, r * a, "rgba(0,0,0,0)", { lw: 9, stroke: "#ffe14a" }); }; ring(520, 1420, 230, pop(t, T.mantel) * (t < T.handschuhe ? 1 : 0)); ring(470, 1190, 90, pop(t, T.handschuhe) * (t < T.stiefel ? 1 : 0)); ring(470, 1810, 120, pop(t, T.stiefel)); });
// --- s12: Stock – untersuchen ohne anfassen ---
S(T.s12, T.s13, (t) => { gasse(t, { rats: 2 }); kranker(t, 780, 1820, 1.3); doktor(t, 330, 1820, 1.05, { poke: 1 }); pestGrade(t); screen(); if (t > T.abstand) { line([[420, 1880], [640, 1880]], { lw: 8, stroke: "#ffe14a" }); emoji("↔️", 530, 1820, 70, pop(t, T.abstand)); } });
// --- s13: Pest kam nicht aus der Luft ---
S(T.s13, T.s14, (t) => { gasse(t, { rats: 3 }); doktor(t, 400, 1820, 1.0, {}); miasma(t, 1 - ramp(t, T.luft13, T.luft13 + 0.8)); pestGrade(t); screen(); if (t > T.luft13) emoji("❌", 860, 560, 150, pop(t, T.luft13)); });
// --- s14: Flöhe auf Ratten beißen Menschen ---
S(T.s14, T.s15, (t) => { gasse(t, { rats: 0 }); screen(); ctx.save(); ctx.translate(760, 1500); ctx.scale(0.9, 0.9); person(t, 0, LEUTE[1], { seed: 5, smile: -0.6, turn: -0.3, pose: (c) => { if (t > T.gebissen) { c.browUp = 1; c.open = 1; c.armL = { a: -0.4, b: -2.0, h: "open" }; } } }); ctx.restore(); const rx = lerp(-150, 330, ramp(t, T.s14, T.ratten14)); ratte(t, rx, 1620, 1.2); pestGrade(t); screen();
  if (t > T.floehe) for (let k = 0; k < 7; k++) { const f = t > T.gebissen ? ramp(t, T.gebissen - 0.5 + k * 0.08, T.gebissen + k * 0.08) : 0; floh(lerp(rx - 60 + k * 18, 740 + k * 10, f), lerp(1575 - (k % 2) * 10, 1250 - k * 15, f) - Math.sin(f * Math.PI) * 200, 1.1); } if (t > T.gebissen) emoji("💥", 780, 1230, 90, pop(t, T.gebissen)); });
// --- s15: Kräuter nutzlos, Wachsmantel hält Flöhe ab ---
S(T.s15, T.s16, (t) => { gasse(t, { rats: 2 }); doktor(t, 480, 1860, 1.15, { shine: t > T.wachsmantel }); pestGrade(t); screen(); if (t > T.nutzlos && t < T.wachsmantel) { emoji("🌿", 860, 560, 110, 1); emoji("❌", 860, 560, 150, pop(t, T.nutzlos)); }
  if (t > T.wachsmantel) { for (let k = 0; k < 6; k++) { const f = ((t - T.wachsmantel) * 0.9 + k / 6) % 1, sd = k % 2 ? 1 : -1; floh(560 + sd * (lerp(420, 140, Math.min(f * 2, 1)) + Math.max(0, f - 0.5) * 600), 1500 - Math.sin(Math.min(f * 2, 1) * Math.PI * 0.5) * 300 - Math.max(0, f - 0.5) * 200, 2.4); } emoji("🛡️", 860, 560, 120, pop(t, T.wachsmantel)); } });
// --- s16: viele Pestärzte selbst krank – an SEINE Tür kommt das rote Kreuz ---
S(T.s16, T.s17, (t) => { screen(); ctx.fillStyle = "#8a7a62"; ctx.fillRect(0, 0, W, H); for (let r = 0; r < 26; r++) for (let c = 0; c < 7; c++) { const x = c * 170 - (r % 2) * 85, y = r * 80; rrect(x + 4, y + 4, 162, 72, 10, r * 7 + c * 3 & 1 ? "#9a8a70" : "#8f7f66", { lw: 3, stroke: "#5a4a38" }); }
  rect(0, 1720, W, 200, "#3a3026", { lw: 0 }); rrect(110, 560, 480, 1170, 30, "#2a1a10", { lw: 0 }); rect(140, 600, 420, 1130, "#5a3a20", { lw: 8 }); for (let k = 1; k < 5; k++) line([[140 + k * 84, 600], [140 + k * 84, 1730]], { lw: 5, stroke: "#3a2410" }); for (const y of [760, 1500]) rect(140, y, 420, 40, "#3a2a1a", { lw: 5 }); ell(500, 1180, 18, 18, "#c8a050", { lw: 4 });
  rrect(170, 440, 360, 90, 10, "#e8d8b0", { lw: 6, stroke: "#3a2410" }); text("DOTTORE", 350, 487, 56, { font: "Lilita One", fill: "#3a2410" });
  const p = ramp(t, T.krank16 - 0.2, T.krank16 + 0.5), q = ramp(t, T.krank16 + 0.5, T.krank16 + 1.2); ctx.lineCap = "round"; if (p > 0) line([[200, 820], [lerp(200, 500, p), lerp(820, 1400, p)]], { lw: 34, stroke: "#b01818" }); if (q > 0) line([[500, 820], [lerp(500, 200, q), lerp(820, 1400, q)]], { lw: 34, stroke: "#b01818" }); if (q >= 1) for (let k = 0; k < 4; k++) line([[230 + k * 85, 900 + k * 120], [230 + k * 85, 900 + k * 120 + 40 + 60 * ramp(t, T.krank16 + 1.2, T.krank16 + 3)]], { lw: 10, stroke: "#b01818" });
  ell(860, 640, 12, 12, "#2a2a2a", { lw: 0 }); ctx.save(); ctx.translate(860, 640); ctx.rotate(0.06 * Math.sin(t * 1.5)); ctx.beginPath(); ctx.rect(-260, -20, 520, 300); ctx.clip(); doktor(t, -40, 860, 0.95, {}); ctx.restore(); line([[860, 640], [800, 690]], { lw: 4, stroke: "#2a2a2a" });
  line([[960, 1730], [1010, 1080]], { lw: 14, stroke: "#3a2410" }); ell(1010, 1075, 16, 16, "#c8a050", { lw: 3 }); ratte(t, 700 + Math.sin(t * 0.8) * 60, 1780, 0.9, -1);
  pestGrade(t, { tint: "#c8b090" }); });
// --- s17: Angst, wenn er an die Tür klopft ---
S(T.s17, T.s18, (t) => { screen(); ctx.fillStyle = "#2a1e14"; ctx.fillRect(0, 0, W, H); const o = ramp(t, T.klopften, T.klopften + 0.7); ctx.save(); ctx.beginPath(); ctx.rect(240, 300, 600, 1400); ctx.clip(); gasse(t, { rats: 1 }); doktor(t, 470, 1800, 1.15, { glow: 1, flip: 0 }); pestGrade(t); ctx.restore(); ctx.save(); ctx.translate(240, 300); ctx.scale(1 - 0.85 * o, 1); rect(0, 0, 600, 1400, "#4a2e18", { lw: 8 }); for (let k = 0; k < 5; k++) rect(40, 40 + k * 270, 520, 230, "#3a2410", { lw: 4 }); ctx.restore();
  ctx.save(); ctx.translate(980, 1900); ctx.scale(1.0, 1.0); person(t, 0, LEUTE[0], { seed: 3, turn: -0.6, look: [-0.6, -0.2], smile: -1, pose: (c) => { c.browUp = 1; c.open = 1.3; c.armL = { a: -2.2, b: -0.6, h: "open" }; } }); ctx.restore(); if (t > T.klopften && t < T.klopften + 0.8) emoji("✊", 540 + Math.floor((t - T.klopften) * 4) % 2 * 20, 900, 90, 1); if (o > 0.8) emoji("😱", 860, 600, 120, pop(t, T.klopften + 0.7)); });
// --- s18: Piç mit Karotten-Schnabel ---
S(T.s18, T.s19, (t) => { gasse(t, { rats: 2 }); screen(); ctx.save(); ctx.translate(560, 1800); ctx.scale(1.15, 1.15); person(t, 0, PIC, { seed: 4, turn: 0.4, look: [0.6, 0], smile: 0.9, teeth: 1, pose: (c) => { c.armR = { a: 2.4, b: 0.6, h: "open" }; } }); if (t > T.s18 + 0.8) { ctx.translate(-10, -170); shape([[40, -330], [210, -300], [40, -290]], "#ff8a1a", { lw: 5 }); for (let k = 0; k < 3; k++) line([[70 + k * 40, -318 + k * 4], [70 + k * 40, -298]], { lw: 3, stroke: "#c85a0a" }); line([[40, -312], [20, -350]], { lw: 6, stroke: "#3ac06a" }); } ctx.restore(); pestGrade(t); screen(); emoji("🥕", 860, 560, 110, pop(t, T.karotte)); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { gasse(t, { rats: 2 }); screen(); ctx.save(); ctx.translate(540, 1800); ctx.scale(1.1, 1.1); kid(t, 0, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); ctx.restore(); doktor(t, 860, 1500, 0.55, { flip: 1, walk: 1 }); pestGrade(t); });

const FOC = [[540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000]];
SHOTS.forEach((sh, i) => (sh.f = FOC[i]));
// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; DARK = 0; SHAKE = 0; WOB = 0; HUE = 0; TUN = 0; GRAY = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  // Bildwechsel alle ~1,8 s: neuer Ausschnitt (Zoom/Schwenk um den Fokus) + leichte Fahrt – als Vektor-Transform
  const BD = sh.b - sh.a, bk = Math.floor(lt / BD), bu = (lt - bk * BD) / BD, [fx, fy] = sh.f || [540, 900];
  const FR = [[1, 0, 0, 0], [1.04, 0, 0, 0]][(bk + SHOTS.indexOf(sh)) % 2], bz = FR[0] * (1 + 0.02 * bu), pnx = (bu - 0.5) * FR[2], pny = (bu - 0.5) * FR[3], ca = bz * Math.cos(FR[1]), sa = bz * Math.sin(FR[1]);
  BASE = [ca, sa, -sa, ca, fx - ca * fx + sa * fy + pnx, fy - sa * fx - ca * fy + pny];
  ctx.save(); screen(); sh.fn(t, lt, sh.b - sh.a); ctx.restore(); BASE = [1, 0, 0, 1, 0, 0];
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (TUN > 0) { const r0 = lerp(1300, 80, TUN), tg = ctx.createRadialGradient(W / 2, H / 2, r0 * 0.4, W / 2, H / 2, r0); tg.addColorStop(0, "rgba(0,0,0,0)"); tg.addColorStop(1, "rgba(0,0,0,1)"); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H); }
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = Math.min(1, WHITE); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = "#000"; main.fillRect(0, 0, W, H); main.filter = GRAY > 0 ? `grayscale(${GRAY.toFixed(2)})` : HUE > 0 ? `hue-rotate(${Math.round(HUE * 160 * (0.6 + 0.4 * Math.sin(t * 2)))}deg) saturate(${1 + HUE * 0.6})` : WOB > 0 ? `blur(${(WOB * 2.5 * (0.5 + 0.5 * Math.sin(t * 3))).toFixed(1)}px)` : "none";
  if (WOB > 0) { const z = 1.06 + 0.03 * Math.sin(t * 1.7); main.translate(W / 2, H / 2); main.rotate(WOB * 0.05 * Math.sin(t * 1.3)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
    { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { const tz = 1.05 - 0.05 * te, tr = 0; main.translate(W / 2, H / 2); main.rotate(tr); main.scale(tz, tz); main.translate(-W / 2, -H / 2); } }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); // Übergang am Shot-Anfang: Wischer / Zoom-Stoß / Dreh / Kran – im Wechsel
  { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { main.save(); main.globalAlpha = 0.12; for (const k of [-1, 1]) { if (ty === 0) main.drawImage(buf, k * 70 * (1 - te), 0); else if (ty === 3) main.drawImage(buf, 0, k * 90 * (1 - te)); else { const z = 1 + k * 0.05 * (1 - te); main.drawImage(buf, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); } } main.restore(); } } main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const blt = lt - bk * BD, cut = blt < 0.1 ? 1 - blt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.15 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.load("40px 'Lilita One'"); await document.fonts.ready; ready = true; renderAt(pending); })();
