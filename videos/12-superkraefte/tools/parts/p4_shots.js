// ===== Shots =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
// Kamera so setzen, dass der Kopf (Welt-y hy) auf Bildschirmhöhe sy landet
const camFace = (x, hy, z0, sy = 780, r = 0, sh = 0, sk = 0) => { const z = z0 * 1.3 + Math.max(0, z0 - 1) * 0.6; setCam(x, hy + (960 - sy) / z, z, r, sh, sk); };
const sitY = (seat, s) => seat + 235 * s;
const SPEAK = { G: "guenther", M: "max", C: "emma", K: "tim", L: "lisa", P: "oma" };
// Figur zeichnen; redet automatisch, wenn ihr Sprecher dran ist (who) – Gedanken (C, K-Gedanke) ohne Mund
function C(name, o, who, k) {
  const c = pose(o);
  if (who) { const m = talk(who, TNOW, k); if (m > 0) c.mo = Math.max(c.mo, m * 0.85); }
  drawChar(c, CAST[name] || name); return c;
}
const phone = (x, y, s = 1) => { rrect(x - 22 * s, y - 40 * s, 44 * s, 76 * s, 8 * s, "#2a2a2e", { lw: 4 }); rect(x - 16 * s, y - 32 * s, 32 * s, 56 * s, "#9fd0e6", { lw: 0 }); };
function heart(x, y, s, col = "#e0606a", a = 1) { const p = []; for (let i = 0; i < 24; i++) { const u = (i / 24) * Math.PI * 2; p.push([x + 16 * Math.pow(Math.sin(u), 3) * s, y - (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u)) * s]); } shape(p, col, { lw: 4, alpha: a }); }
function speech(x, y, w, h, str, size, a = 1, tx = 0) {
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a;
  shape([...ellPts(x, y, w / 2, h / 2, 0, 26).slice(0, 5), [x + tx * w * 0.2 + 10, y + h / 2 + 50], ...ellPts(x, y, w / 2, h / 2, 0, 26).slice(5)], "#fbf8f2", { lw: 6 });
  const L = str.split("\n"); L.forEach((l, i) => text(l, x, y + (i - (L.length - 1) / 2) * size * 1.05, size)); ctx.restore();
}
function comic(str, x, y, size, rot, a, col = "#f2c94a") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font: "Nunito", weight: "900", fill: col, stroke: "#3b1d16", sw: size * 0.2, rot }); ctx.restore(); }
function stars(x, y, r, t) { for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.57; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.35, s = 16; shape([[px, py - s], [px + 5, py - 5], [px + s, py], [px + 5, py + 5], [px, py + s], [px - 5, py + 5], [px - s, py], [px - 5, py - 5]], "#f2c94a", { lw: 3.5 }); } }
function toothbrush(x, y, rot, s = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(-10, -120, 20, 150, 8, "#5aa0c8", { lw: 4.5 }); rect(-12, -160, 24, 44, "#f6f3ec", { lw: 4 }); for (let k = 0; k < 4; k++) line([[-12, -152 + k * 10], [-24, -152 + k * 10]], { lw: 3 }); ctx.restore(); }
function croissant(x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape([[-70, 10], [-40, -30], [0, -42], [40, -30], [70, 10], [40, 0], [0, -10], [-40, 0]], "#d99a4a", { lw: 5 }); line([[-20, -36], [-14, -4]], { lw: 3.5 }); line([[20, -36], [14, -4]], { lw: 3.5 }); ctx.restore(); }
function fries(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let k = 0; k < 5; k++) rect(-26 + k * 11, -70 + (k % 2) * 8, 9, 50, "#f2c94a", { lw: 3 }); shape([[-32, -30], [32, -30], [24, 20], [-24, 20]], "#d8483a", { lw: 4.5 }); ctx.restore(); }
function floatingFace(x, y, s, grin, a, t) { // nur Augen + Grinsen (Grinsekatze)
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  for (const sd of [-1, 1]) { ell(sd * 30, -2, 21, 23, "#fbf8f2", { lw: 5.5 }); ctx.fillStyle = IRIS; ctx.beginPath(); ctx.arc(sd * 30 + 3, 2, 10, 0, 7); ctx.fill(); ctx.fillStyle = "#1c1210"; ctx.beginPath(); ctx.arc(sd * 30 + 3, 2, 5, 0, 7); ctx.fill(); line([[sd * 14, -36], [sd * 46, -30 - grin * 8]], { lw: 8, stroke: "#5a3020" }); }
  const w = 30 + grin * 18; shape([[-w, 46], [0, 50], [w, 46], [w * 0.6, 68 + grin * 14], [0, 76 + grin * 18], [-w * 0.6, 68 + grin * 14]], MOUTHC, { lw: 5, inner: () => { ctx.fillStyle = "#fbf8f2"; ctx.fillRect(-w, 40, w * 2, 14); } });
  ctx.restore();
}
// ---------- HOOK ----------
S(0, 1.95, (t, lt) => { // Ego-Perspektive: Spaziergang durch eine Stadt voller Superkräfte
  const bob = Math.sin(t * 7.5) * 10;
  setCam(-40 + lt * 30, -260 + bob, 0.82 + lt * 0.08); applyCam(); bgStreet();
  for (let i = 0; i < 5; i++) C(EXTRA[i], walkPose(pose({ x: -900 + i * 420 + ((lt * 60 * (i % 2 ? 1 : -1)) | 0), y: -10, s: 0.62, turn: i % 2 ? 0.6 : -0.6 }), t + i * 0.3, 0.9));
  const fly = 150 + eout(clamp(lt / 1.6)) * 230;
  C("emma", { x: -260, y: 260 - fly, s: 0.92, smile: 0.9, mo: 0.35, teeth: 1, browUp: 0.8, armL: { a: -0.9, b: -0.6, h: "open" }, armR: { a: 0.9, b: 0.6, h: "open" }, legL: { a: -0.25, b: 0.5 }, legR: { a: 0.2, b: -0.3 }, hairWind: 0.3, noShadow: true });
  flatEll(-260, 270, 80, 14, "#3b1d16", 0.15);
  sparkles(-260, 200 - fly, 120, t, 0.8);
  const lc = pose({ x: 300, y: 420, s: 1.05, turn: -0.3, smile: 0.5, brow: 0.6, look: [-0.6, 0.6], armR: { a: 2.3, b: 0.9, h: "fist" }, armL: { a: -0.15, b: 0.1, h: "open" } });
  lc.extra = (R, AL, AR) => {
    const cx = AR.w[0] - 6, cy = AR.w[1] - 20;
    rect(cx - 26, cy - 60, 52, 64, "#f6f1e6", { lw: 4.5 }); flat([[cx - 20, cy - 56], [cx + 20, cy - 56], [cx + 20, cy - 46], [cx - 20, cy - 46]], "#6a3a22", 1);
    const h = R(-0.3 * 10, -526); for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 40); line([[h[0] + sd * 30 - 6, h[1] - 2], [cx + sd * 8, cy - 56]], { lw: 9, stroke: "#ff4a3a", wob: 2.5 }); line([[h[0] + sd * 30 - 6, h[1] - 2], [cx + sd * 8, cy - 56]], { lw: 3, stroke: "#ffe2c0", wob: 2 }); ctx.restore(); }
    for (let k = 0; k < 3; k++) { const u = (t * 0.8 + k / 3) % 1; line([[cx - 12 + k * 12, cy - 70 - u * 90], [cx - 4 + k * 12 + Math.sin(u * 9) * 10, cy - 110 - u * 90]], { lw: 4, stroke: "#f6f1e6", alpha: 1 - u }); }
  };
  drawChar(lc, CAST.laser);
  povHands(t, { mode: "walk", sleeve: "#6f7f8f" });
});
const flierAt = (t) => ({ x: -1500 + (t - 1.95) * 1500, y: -1150 + Math.sin(t * 3) * 30 });
S(1.95, T.nuetz, (t, lt) => { // Totale: einer fliegt über die Stadt
  const f = flierAt(t);
  setCam(f.x * 0.75 + 150, -650, 0.62, 0, 0.2); applyCam(); bgStreet();
  for (let i = 0; i < 6; i++) { const ex = -700 + i * 280; C(EXTRA[i + 3], { x: ex, y: 180 + (i % 2) * 140, s: 0.7, look: [0.4, -1], browUp: 1, mo: 0.3, smile: 0.4, tilt: -0.15, armR: i % 2 ? { a: 2.6, b: 0.2, h: "point" } : { a: 0.15, b: -0.1, h: "open" } }); }
  ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(Math.PI / 2 - 0.1);
  C("flieger", { x: 0, y: 260, s: 0.8, armL: { a: Math.PI - 0.2, b: 0, h: "fist" }, armR: { a: Math.PI + 0.4, b: -0.5, h: "fist" }, legL: { a: -0.05, b: 0.1 }, legR: { a: 0.1, b: 0.3 }, smile: 1, teeth: 1, mo: 0.2, brow: 0.5, hairWind: 1, noShadow: true, look: [0, -1] });
  ctx.restore();
  for (let k = 0; k < 5; k++) line([[f.x - 260 - k * 70, f.y - 60 + k * 30], [f.x - 450 - k * 70, f.y - 60 + k * 30]], { lw: 6, stroke: "#f6f1e6" });
}, { whip: 1 });
S(T.nuetz, T.g1, (t, lt) => { // … und knallt gegen eine Laterne
  const hit = 0.32, u = clamp(lt / hit);
  setCam(0, -700, 0.95, 0, lt > hit && lt < hit + 0.5 ? 1.6 : 0.15, 3); applyCam(); bgStreet();
  lamp(0, 380, 1500);
  C("oma", { x: 330, y: 560, s: 1.05, turn: -0.4, look: [-0.8, -0.8], smile: lt > 0.8 ? 0.8 : 0, mo: lt > 0.8 ? 0.5 + 0.3 * Math.sin(t * 18) : 0.4, teeth: 1, eyeS: lt > hit ? 1.1 : 1, browUp: 1, armL: { a: 0.2, b: 1.6, h: "fist" }, armR: { a: 0.25, b: 0.6, h: "open" } });
  if (lt < hit) {
    ctx.save(); ctx.translate(lerp(-1200, -70, u), -1000); ctx.rotate(Math.PI / 2 - 0.1);
    C("flieger", { x: 0, y: 260, s: 0.9, armL: { a: Math.PI - 0.2, b: 0, h: "fist" }, armR: { a: Math.PI + 0.4, b: -0.5, h: "fist" }, smile: 1, teeth: 1, hairWind: 1, noShadow: true }); ctx.restore();
    speedLines(t, 540, 760, 10, "#f6f1e6", 0.4, true);
  } else {
    const sl = eio(ramp(lt, hit + 0.35, hit + 1.2)), y = lerp(-960, 380, sl);
    ctx.save(); ctx.translate(-75, y); ctx.scale(1 - 0.25 * (1 - ramp(lt, hit, hit + 0.15)), 1);
    C("flieger", { x: 0, y: 0, s: 0.9, turn: 0, open: 0.4, eyeS: 1.1, mo: 0.25, smile: -0.3, browUp: -0.5, armL: { a: -2.6 + sl * 2.2, b: 0.3, h: "open" }, armR: { a: 2.6 - sl * 2.2, b: -0.3, h: "open" }, legL: { a: -0.4 + sl * 0.3, b: 0.4 }, legR: { a: 0.4 - sl * 0.3, b: -0.4 }, tilt: 0.3 * Math.sin(t * 4), noShadow: sl < 0.9 });
    ctx.restore();
    if (lt > hit + 1.0) stars(-75, y - 640 * 0.9, 90, t);
    comic("BONK!", 220, -1400, 150, -0.15, 1 - ramp(lt, hit + 0.5, hit + 0.8));
  }
});
// ---------- GÜNTHER ----------
S(T.g1, T.spiegel, (t, lt) => { // Schlafzimmer, Wecker
  const ring = lt < 1.1, sit = eio(ramp(lt, 1.0, 1.5));
  setCam(-40, -520, 1.12 + lt * 0.04, 0, ring ? 0.2 : 0); applyCam(); bgBedroom({ ring }); rrect(-560, -440, 220, 100, 36, "#f6f1e6", { lw: 5 });
  ctx.save(); ctx.translate(-200, -370); ctx.rotate(lerp(-Math.PI / 2 + 0.05, -0.05, sit));
  C("guenther", { x: 0, y: 235, s: 0.85, open: sit > 0.3 ? 0.55 : 0.0, mo: lt > 1.4 ? clamp(0.9 - (lt - 1.4) * 0.6, 0, 0.9) : 0, smile: -0.1, armL: { a: lerp(-0.1, -2.8, ramp(lt, 1.3, 1.7)), b: -0.2, h: "fist" }, armR: { a: lerp(0.1, 2.8, ramp(lt, 1.3, 1.7)), b: 0.2, h: "fist" }, noShadow: true });
  ctx.restore();
    shape([[-330, -360 + sit * 200], [240, -350 + sit * 120], [250, -130], [-340, -130]], "#6f8fb5", { lw: 6, inner: () => { for (let k = 0; k < 5; k++) line([[-330 + k * 130, -400], [-320 + k * 130, -120]], { lw: 3, stroke: "#3b1d1630" }); } });
  if (ring) comic("RRRING!", 330, -720 + Math.sin(t * 40) * 6, 100, 0.12, 1);
  nameTag("GÜNTHER", "Unsichtbarkeit", "#7d8b52", lt - 0.3);
});
const mirrorShot = (t, lt, z, extra) => { setCam(0, -950, z, 0, 0.05); applyCam(); bgBath({ mirror: extra }); };
S(T.spiegel, T.g2, (t, lt) => { // Ego-Perspektive vor dem Spiegel: niemand da
  const fall = ramp(lt, 1.05, 1.35);
  mirrorShot(t, lt, 1.05 + eio(ramp(lt, 0.4, 1.3)) * 0.25, () => { if (fall < 1) toothbrush(160 + Math.sin(t * 14) * 14 * (1 - fall), -760 + fall * 400, -0.3 + fall * 1.5, 1.1); });
  screen();
  if (fall < 1) toothbrush(780 + Math.sin(t * 14) * 30 * (1 - fall), 1620 + fall * 500, 0.35 + fall * 2, 3.2);
});
S(T.g2, T.legend, (t, lt) => { // Schock: Zahnbürste fällt ins Becken
  mirrorShot(t, lt, 1.4, null);
  toothbrush(60, -470, 1.45, 1.1);
  comic("?!", 0, -1200 + Math.sin(t * 6) * 10, 260, 0.1, eout(ramp(lt, 0.1, 0.3)));
  screen(); flat([[0, 0], [W, 0], [W, H], [0, H]], "#000", 0.06 * Math.abs(Math.sin(t * 3)));
}, { whip: 1 });
S(T.legend, T.g3, (t, lt) => { // Grinsekatzen-Grinsen im Spiegel
  mirrorShot(t, lt, 1.25 - lt * 0.05, () => { floatingFace(0, -930, 1.5, 1, eout(ramp(lt, 0.0, 0.4)) * (1 - ramp(lt, 0.95, 1.2)), t); sparkles(0, -930, 200, t, ramp(lt, 0.7, 1.0) * (1 - ramp(lt, 1.15, 1.25))); });
  toothbrush(60, -470, 1.45, 1.1);
});
S(T.g3, T.schleicht, (t, lt) => { // Streich im Park: Kappe fliegt, Freunde erschrecken
  const sc = T.erschreckt - T.g3, j = lt > sc ? eout(ramp(lt, sc, sc + 0.2)) * (1 - ramp(lt, sc + 0.5, sc + 0.9)) : 0, scared = lt > sc;
  camFace(0, -245, scared ? 1.22 + 0.05 * j : 1.15, 760, 0, scared ? 1.2 * (1 - ramp(lt, sc + 0.3, sc + 0.9)) : 0); applyCam(); bgPark();
  bench(0, 120, 1.25);
  const capLift = ramp(lt, sc - 0.9, sc - 0.3);
  const kc = pose({ x: -180, y: sitY(32, 0.95) - j * 120, s: 0.95, thigh: 0.3, shin: 0.85, noShadow: true, turn: 0.3, mo: scared ? 0.9 : 0.3 * Math.abs(Math.sin(t * 9)), smile: scared ? -0.4 : 0.6, eyeS: scared ? 1.4 : 1, pupil: scared ? 0.5 : 1, browUp: scared ? 1.2 : 0, armL: scared ? { a: -2.6, b: 0.3, h: "open" } : { a: -0.3, b: 0.8, h: "fist" }, armR: scared ? { a: 2.6, b: -0.3, h: "open" } : { a: 0.5, b: -1.9, h: "fist" } });
  if (!scared) kc.extra = (R, AL, AR) => fries(AR.w[0], AR.w[1] - 10, 0.9);
  drawChar(kc, CAST.kalle);
  C("bernd", { x: 190, y: sitY(32, 0.95) - j * 100, s: 0.95, thigh: 0.3, shin: 0.85, noShadow: true, turn: -0.3, mo: scared ? 0.9 : 0, smile: scared ? -0.4 : 0.4, eyeS: scared ? 1.4 : 1, pupil: scared ? 0.5 : 1, browUp: scared ? 1.2 : 0, look: [-0.5, 0], armL: scared ? { a: -2.5, b: 0.4, h: "open" } : { a: -0.2, b: 0.2, h: "open" }, armR: scared ? { a: 2.5, b: -0.4, h: "open" } : { a: 0.2, b: -0.2, h: "open" } });
  // Kappe schwebt weg (wird unsichtbar getragen)
  const cx = -180 + 10 + capLift * 160 + (scared ? (lt - sc) * 200 : 0), cy = -310 - capLift * 140 + Math.sin(t * 4) * 12;
  if (capLift > 0) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 3) * 0.2); shape([[-80, 10], [-60, -60], [60, -60], [80, 10]], "#c84b3a", { lw: 6 }); shape([[-80, 6], [120, 6], [130, 22], [-80, 20]], shade("#c84b3a", 0.85), { lw: 5 }); ctx.restore(); }
  if (scared) { comic("BUH!", 0, -820, 200, -0.1, eout(ramp(lt, sc, sc + 0.15))); for (let i = 0; i < 6; i++) { const u = lt - sc; fries(-150 + i * 40 - 100 + u * 300 * (i % 2 ? 1 : -1), -150 - u * 500 + u * u * 900, 0.5); } }
});
S(T.schleicht, T.g4, (t, lt) => { // Croissant schwebt aus der Bäckerei
  const cx = -230 + lt * 420;
  camFace(cx * 0.7 - 230, -392, 1.1, 760); applyCam(); bgStreet({ signs: { 0: "BÄCKEREI" } });
  C("baecker", { x: -380, y: 160, s: 1.05, turn: 0.3, look: [0.9, 0], eyeS: 1.2, brow: -0.6, browUp: 0.6, mo: 0.2 + 0.1 * Math.sin(t * 8), armL: { a: 0.6, b: 2.0, h: "fist" }, armR: { a: 0.25, b: -0.1, h: "open" } });
  croissant(cx, -230 + Math.abs(Math.sin(t * 7.5)) * -18, 1.2, Math.sin(t * 7.5) * 0.08);
  for (let k = 0; k < 4; k++) { const px = cx - 120 - k * 120; if (px > -260) flatEll(px, 260 + (k % 2) * 40, 22, 9, "#3b1d16", 0.3 * (1 - k / 4)); }
}, { whip: 1 });
const chairs = () => { for (const x of [320, 680]) { rect(x - 90, -220, 180, 26, "#6b4a3a", { lw: 5 }); rect(x - 100, -40, 200, 24, "#8a5a3a", { lw: 5 }); rect(x - 90, -16, 14, 130, "#4a4440", { lw: 4 }); rect(x + 76, -16, 14, 130, "#4a4440", { lw: 4 }); } };
const cafe = (lt, talking = true) => {
  rect(-170, -170, 340, 26, "#9a6a4a", { lw: 5 }); rect(-14, -150, 28, 150, "#4a4440", { lw: 4.5 });
  rect(-60, -205, 34, 36, "#f6f1e6", { lw: 4 }); rect(30, -205, 34, 36, "#f6f1e6", { lw: 4 });
};
S(T.g4, T.aber, (t, lt) => { // Ego-Perspektive: unsichtbar zum Café schleichen (Ärmel ohne Hände!)
  const z = 0.95 + eio(clamp(lt / 2.3)) * 0.4, bob = Math.abs(Math.sin(t * 4)) * 14;
  camFace(500, -317 + bob, z, 700); applyCam(); bgStreet(); chairs();
  C("frau2", { x: 320, y: sitY(-40, 0.95), s: 0.95, thigh: 0.3, shin: 0.9, noShadow: true, turn: 0.45, look: [0.6, 0], mo: 0.5 * Math.abs(Math.sin(t * 10)), smile: 0.5, armR: { a: 0.6, b: -1.4, h: "open" } });
  C("oma", { x: 680, y: sitY(-40, 0.95), s: 0.95, thigh: 0.3, shin: 0.9, noShadow: true, turn: -0.45, look: [-0.6, 0], mo: 0.15, smile: 0.3, brow: -0.2, browUp: 0.5 });
  ctx.save(); ctx.translate(500, 120); cafe(lt); ctx.restore();
  speech(260, -760, 420, 200, "Psst… hast du\nschon gehört?", 46, eout(ramp(lt, 0.3, 0.6)), 1);
  povHands(t, { mode: "sneak", sleeve: CAST.guenther.top, vis: 0, lift: 60 });
});
const clothes = (o) => C("guenther", Object.assign({ vis: 0 }, o));
S(T.aber, T.klam, (t, lt) => { // Totale: Die Kleidung schwebt hinter den Frauen
  const z = lerp(1.35, 0.78, eio(clamp(lt / 1.3)));
  camFace(400, -340, z, 820); applyCam(); bgStreet(); chairs();
  C("frau2", { x: 320, y: sitY(-40, 0.95), s: 0.95, thigh: 0.3, shin: 0.9, noShadow: true, turn: 0.45, look: [0.6, 0], mo: 0.5 * Math.abs(Math.sin(t * 10)), smile: 0.5, armR: { a: 0.6, b: -1.4, h: "open" } });
  C("oma", { x: 680, y: sitY(-40, 0.95), s: 0.95, thigh: 0.3, shin: 0.9, noShadow: true, turn: -0.45, look: [-0.6, 0], mo: 0.15, smile: 0.3 });
  ctx.save(); ctx.translate(500, 120); cafe(lt); ctx.restore();
  clothes({ x: 80, y: 120, s: 1.0, turn: 0.5, lean: 0.28, armL: { a: 0.9, b: 1.4, h: "open" }, armR: { a: 0.6, b: 2.2, h: "open" }, legL: { a: -0.1, b: 0.1 }, legR: { a: 0.15, b: -0.1 } });
});
S(T.klam, T.p5, (t, lt) => { // Push-in auf die leere Kapuze
  camFace(110, -330, 1.15 + eio(clamp(lt / 1.6)) * 0.5, 820); applyCam(); bgStreet(); chairs();
  clothes({ x: 80, y: 120, s: 1.0, turn: 0.5, lean: 0.28, armL: { a: 0.9, b: 1.4, h: "open" }, armR: { a: 0.6, b: 2.2, h: "open" } });
  comic("!", 200, -600, 140, 0.1, eout(ramp(lt, 0.8, 1.0)), "#f6f1e6");
});
S(T.p5, T.g6, (t, lt) => { // Oma dreht sich um: „Warum schwebt da ein Pulli?“
  const tr = lerp(0.5, -0.35, eout(ramp(lt, 0, 0.35)));
  camFace(560, -317, 1.6 - lt * 0.06, 700, 0, 0.1); applyCam(); bgStreet(); chairs();
  C("oma", { x: 640, y: sitY(-40, 1.0), s: 1.0, thigh: 0.3, shin: 0.9, noShadow: true, turn: tr, look: [-0.9, -0.1], eyeS: 1.25, pupil: 0.6, browUp: 1, smile: -0.3, armR: { a: lt > 0.6 ? -1.6 : 0.2, b: -0.1, h: "point" }, armL: { a: -0.1, b: 0.2, h: "open" } }, "P");
  clothes({ x: 260, y: 220, s: 1.05, turn: 0.5, lean: 0.2 - ramp(lt, 0.5, 0.9) * 0.3, armL: { a: 0.9, b: 1.4, h: "open" }, armR: { a: 0.6, b: 2.2, h: "open" } });
}, { whip: -1 });
const crowd = (t, lt, look = [0, 0]) => {
  const pos = [[-560, -40, 0.85], [-330, -90, 0.8], [520, -60, 0.82], [760, -20, 0.86], [-760, 40, 0.9], [300, -100, 0.78], [-120, -110, 0.76]];
  pos.forEach(([x, y, s], i) => { const ph = i % 3 === 0; const c = pose({ x, y, s, turn: x < 0 ? 0.3 : -0.3, look: [x < 0 ? 0.7 : -0.7, 0.1], eyeS: 1.2, browUp: 0.8, mo: 0.3 + 0.2 * Math.sin(t * 5 + i), smile: 0.1, armR: ph ? { a: 2.2, b: 1.0, h: "fist" } : { a: 0.15, b: -0.1, h: "open" } }); if (ph) c.extra = (R, AL, AR) => { phone(AR.w[0], AR.w[1] - 40, 1.1); if (Math.floor(t * 4 + i) % 5 === 0) flatEll(AR.w[0], AR.w[1] - 50, 70, 70, "#fff", 0.6); }; drawChar(idle(c, t, i), EXTRA[i]); });
};
S(T.g6, T.alle, (t, lt) => { // Menschenmenge in der Fußgängerzone
  setCam(0, -350, 0.78 + lt * 0.05); applyCam(); bgStreet();
  crowd(t, lt);
  clothes({ x: 0, y: 220, s: 1.0, turn: 0, lean: 0, armL: { a: -0.35, b: 0.5, h: "open" }, armR: { a: 0.35, b: -0.5, h: "open" }, hop: Math.abs(Math.sin(t * 3)) * 4 });
  C("oma", { x: 420, y: 300, s: 1.05, turn: -0.5, look: [-0.8, 0], eyeS: 1.2, browUp: 1, smile: -0.2, armR: { a: -1.5, b: -0.1, h: "point" } });
});
S(T.alle, T.peinlich, (t, lt) => { // schneller Schwenk über starrende Gesichter
  const x = lerp(-700, 700, eio(clamp(lt / (T.peinlich - T.alle))));
  camFace(x, -526, 1.7, 780); applyCam(); bgStreet();
  [-700, -350, 0, 350, 700].forEach((px, i) => C(i === 2 ? "baecker" : EXTRA[i + 5], idle(pose({ x: px, y: 0, s: 1.0, look: [0, 0.1], eyeS: 1.35, pupil: 0.55, browUp: 1, mo: 0.15, smile: -0.1, open: 1 }), t, i)));
}, { whip: 1 });
S(T.peinlich, T.m7, (t, lt) => { // Kleidung versteckt das „Gesicht“ und rennt weg
  const run = lt > 0.45, rx = run ? -(lt - 0.45) * 1900 : 0;
  setCam(0, -350, 0.9, 0, 0.1); applyCam(); bgStreet();
  crowd(t, lt);
  const c = pose({ x: rx, y: 220, s: 1.0, vis: 0, turn: run ? -0.7 : 0, armL: { a: 2.6, b: 0.6, h: "open" }, armR: { a: -2.6, b: -0.6, h: "open" } });
  if (run) { runPose(c, t, 1.2); c.armL = { a: 2.4, b: 0.8, h: "open" }; c.armR = { a: -2.4, b: -0.8, h: "open" }; }
  drawChar(c, CAST.guenther);
  if (run) dust(rx + 200, 220, 1.2, 1 - ramp(lt, 0.6, 0.9));
  comic("PEINLICH!", 0, -1250, 120, -0.08, eout(ramp(lt, 0, 0.15)), "#f29a9a");
});
// ---------- MAX ----------
const students = (t, lt, bubbles) => {
  const P = [[-760, 40, 0.92], [-420, -10, 0.88], [420, -20, 0.88], [780, 30, 0.92]];
  const T0 = ["Pizza…", "Mathe?!", "So müde…", "Wo ist\nmein Handy?"];
  P.forEach(([x, y, s], i) => { drawChar(idle(pose({ x, y, s, turn: i % 2 ? -0.3 : 0.3, look: [i % 2 ? -0.4 : 0.4, 0], smile: 0.3, mo: 0 }), t, i + 3), EXTRA[i + 8]); if (bubbles !== undefined) thought(x + (i % 2 ? -60 : 60), y - 760 * s, 300, 170, T0[i], 44, eout(ramp(lt, bubbles + i * 0.15, bubbles + i * 0.15 + 0.25))); });
};
S(T.m7, T.und7, (t, lt) => { // Schulflur, Max läuft, hört plötzlich Gedanken
  const g = T.gedanken - T.m7, stop = ramp(lt, g - 0.2, g + 0.1), mx = -500 + Math.min(lt, g) * 380;
  setCam(mx * 0.6, -330, 1.15 + lt * 0.04); applyCam(); bgHall();
  students(t, lt, g);
  const c = pose({ x: mx, y: 200, s: 1.0, turn: lerp(0.6, 0, stop), smile: lerp(0.4, 0.8, stop), eyeS: lerp(1, 1.25, stop), browUp: stop, look: [0, -0.3 * stop], mo: stop * 0.3 });
  if (stop < 1) walkPose(c, t, 1, 1 - stop); else { c.armL = { a: -2.3, b: -1.9, h: "open" }; c.armR = { a: 2.3, b: 1.9, h: "open" }; }
  drawChar(c, CAST.max);
  nameTag("MAX", "Gedankenlesen", "#c9733a", lt - 0.2);
});
S(T.und7, T.crush, (t, lt) => { // Max grinst und reibt sich die Hände
  camFace(0, -526, 1.75 + lt * 0.08, 760, 0, 0.05); applyCam(); bgHall();
  const r = Math.sin(t * 16) * 0.12;
  C("max", { x: 0, y: 0, s: 1.0, smile: 1, teeth: 1, mo: 0.15, brow: 0.7, look: [0.5, 0], armL: { a: 0.55 + r, b: 1.6, h: "open" }, armR: { a: -0.55 + r, b: -1.6, h: "open" } });
});
const lockers = (x) => { rect(x - 72, -1180, 144, 1180, "#c98f8f", { lw: 5.5 }); };
S(T.crush, T.m8, (t, lt) => { // Reißschwenk zum Crush
  camFace(1500, -466, 1.3 - lt * 0.1, 780); applyCam(); bgHall();
  C("emma", { x: 1500, y: 60, s: 1.0, turn: -0.3, smile: 0.5, look: [-0.3, 0], blush: 0.3, hairWind: 0.2 + 0.2 * Math.sin(t * 3), armR: { a: 2.4, b: 1.4, h: "open" } });
  sparkles(1500, -480, 260, t, 0.9);
  for (let i = 0; i < 6; i++) { const u = (lt * 0.7 + i / 6) % 1; heart(1250 + i * 100 + Math.sin(t * 3 + i) * 30, -200 - u * 700, 1.6 + (i % 3) * 0.6, "#e0606a", 1 - u); }
}, { whip: 1 });
S(T.m8, T.c9, (t, lt) => { // Max lehnt sich „lässig“ an den Spind
  const arrive = eio(ramp(lt, 0, 0.7)), mx = lerp(-200, 330, arrive), lean = ramp(lt, 0.6, 0.9);
  camFace(560, -450, 1.0 + lt * 0.05, 780); applyCam(); bgHall();
  C("emma", { x: 820, y: 60, s: 1.0, turn: -0.4, smile: 0.4, look: [-0.8, 0], brow: -0.2, browUp: 0.3 * lean });
  const c = pose({ x: mx, y: 80, s: 1.0, turn: 0.5, lean: -0.22 * lean, smile: 0.9, teeth: 1, mo: 0.1, browUp: 0.6 + 0.6 * Math.sin(t * 12) * lean, look: [0.8, 0], armL: { a: -2.6 * lean - 0.1, b: -1.5 * lean, h: "open" }, armR: { a: 0.2 + 1.3 * lean, b: 0.2, h: lean > 0.5 ? "gun" : "fist" }, legL: { a: 0.1, b: 0 }, legR: { a: -0.25 * lean, b: 0 } });
  if (arrive < 1) walkPose(c, t, 1, 1 - arrive);
  drawChar(c, CAST.max);
});
S(T.c9, T.m10, (t, lt) => { // Ego-Perspektive Max: Fingerpistolen, ihre Gedanken
  camFace(0, -526, 1.55, 760, 0, 0.05); applyCam(); bgHall();
  C("emma", { x: 0, y: 0, s: 1.0, turn: -0.15, smile: 0.35, look: [lt > 0.4 ? 0.8 : 0, lt > 0.4 ? 0.2 : 0], brow: -0.3 });
  ctx.save(); screen(); thought(540, 330, 940, 330, "Warum steht der eigentlich\nimmer so komisch herum?", 62, eout(ramp(lt, 0.05, 0.35)), [0.1, 1]); ctx.restore();
  povHands(t, { mode: "gun", sleeve: CAST.max.top, pattern: "sofa", lift: 140 });
});
S(T.m10, T.k11, (t, lt) => { // Max: Lächeln zerbricht
  const b = T.besser - T.m10, fall = eio(ramp(lt, 0.15, 0.6));
  camFace(0, -526, lerp(1.9, 1.3, eio(ramp(lt, b, b + 0.9))), 760, 0, lt < 0.25 ? 0.6 : 0); applyCam(); bgHall();
  C("max", { x: 0, y: 0, s: 1.0, smile: lerp(0.95, -0.7, fall), teeth: 1 - fall, mo: 0.1 * fall, brow: -0.8 * fall, browUp: 0.3, open: lerp(1, 0.7, fall), sweat: fall, look: [0, 0.3 * fall], tilt: Math.sin(t * 30) * 0.02 * (1 - fall), armL: { a: -0.1, b: 0.1, h: "open" }, armR: { a: 0.1, b: -0.1, h: "open" }, lean: 0.05 * fall });
  comic("AUTSCH", 0, -830, 120, 0.06, eout(ramp(lt, 0, 0.15)) * (1 - ramp(lt, 0.9, 1.1)), "#f29a9a");
});
S(T.k11, T.k12, (t, lt) => { // Ego-Perspektive Max: Tim mit Daumen hoch
  camFace(0, -526, 1.5, 780, 0, 0.04); applyCam(); bgHall({ lockerCol: "#8ea6a0" });
  C("tim", { x: 0, y: 0, s: 1.0, turn: 0.1, smile: 0.9, teeth: 1, armR: { a: 2.2, b: 1.3, h: "thumb" }, armL: { a: -0.1, b: 0.1, h: "open" } }, "K", 11);
  povHands(t, { mode: "idle", sleeve: CAST.max.top, pattern: "sofa", lift: 80 });
}, { whip: 1 });
function sofa(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape([[-150, -40], [-150, -110], [150, -110], [150, -40]], "#c9733a", { lw: 5, inner: () => pattern("sofa", 0, -70) }); rrect(-170, -60, 340, 70, 20, "#c9733a", { lw: 5, inner: () => pattern("sofa", 0, -20) }); rect(-150, 10, 16, 26, "#5a3a2a", { lw: 4 }); rect(134, 10, 16, 26, "#5a3a2a", { lw: 4 }); ctx.restore(); }
S(T.k12, T.m13, (t, lt) => { // Seine Gedanken: Omas Sofa
  camFace(0, -526, 1.4, 820, 0, 0.04); applyCam(); bgHall({ lockerCol: "#8ea6a0" });
  C("tim", { x: 0, y: 0, s: 1.0, turn: 0.1, smile: 0.9, teeth: 1, armR: { a: 2.2, b: 1.3, h: "thumb" }, armL: { a: -0.1, b: 0.1, h: "open" } });
  const a = eout(ramp(lt, 0.05, 0.35)); ctx.save(); screen(); thought(540, 330, 900, 420, "", 50, a, [0.1, 1]);
  if (a > 0) { ctx.globalAlpha = a; sofa(540, 420, 1.5); text("Omas Sofa?!", 540, 200, 66); } ctx.restore();
  povHands(t, { mode: "idle", sleeve: CAST.max.top, pattern: "sofa", lift: 80 });
});
S(T.m13, T.l14, (t, lt) => { // Max: „Kann man das ausschalten?!“ – Gedanken überall
  camFace(0, -526, 1.05 + lt * 0.18, 860, Math.sin(t * 2) * 0.05, 0.3); applyCam(); bgHall();
  const W0 = ["bla", "Hunger!", "lol", "Mathe…", "?!", "Pizza", "zzz", "Hä?"];
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + t * 0.9, r = 470 + 40 * Math.sin(t * 2 + i); thought(Math.cos(a) * r * 0.85, -560 + Math.sin(a) * r * 0.85, 230, 130, W0[i], 46, eout(ramp(lt, i * 0.08, i * 0.08 + 0.2)), [0, 1]); }
  C("max", { x: 0, y: 0, s: 1.0, eyeS: 1.3, pupil: 0.5, browUp: 1, brow: -0.6, smile: -0.5, armL: { a: -2.75, b: -1.25, h: "open" }, armR: { a: 2.75, b: 1.25, h: "open" }, tilt: Math.sin(t * 9) * 0.06 }, "M");
});
// ---------- LISA ----------
function ghosts(name, c, n, dx, a0 = 0.35) { for (let k = n; k >= 1; k--) { const g = Object.assign({}, c, { x: c.x - dx * k, alpha: a0 * (1 - k / (n + 1)), noShadow: true }); drawChar(pose(g), CAST[name]); } }
S(T.l14, T.haus, (t, lt) => { // Lisa saust ins Bild und bremst
  const u = eout(clamp(lt / 0.45)), x = lerp(-1700, 0, u), moving = lt < 0.45;
  camFace(0, -366, 0.92 + lt * 0.03, 800, 0, moving ? 0.4 : 0); applyCam(); bgStreet();
  const c = pose({ x, y: 160, s: 1.0, turn: moving ? 0.7 : 0, smile: 0.9, teeth: 1, mo: 0, hairWind: moving ? 1 : 0.2 * (1 - ramp(lt, 0.45, 1.2)) });
  if (moving) { runPose(c, t, 1.6); ghosts("lisa", c, 4, 140); } else { c.armL = { a: -0.6, b: 1.9, h: "fist" }; c.armR = { a: 0.6, b: -1.9, h: "fist" }; idle(c, t, 4); }
  drawChar(c, CAST.lisa);
  dust(120, 160, 1.3, moving ? 0 : 1 - ramp(lt, 0.5, 1.4));
  if (moving) speedLines(t, 540, 960, 18, "#f6f1e6", 0.5, true);
  nameTag("LISA", "Superschnell", "#e0a82a", lt - 0.4);
}, { whip: 1 });
S(T.haus, T.rennen, (t, lt) => { // Hausaufgaben in 3 Sekunden
  camFace(0, -851, 1.1, 760, 0, lt < 1.1 ? 0.25 : 0); applyCam(); bgRoom();
  const fast = lt < 1.1, ph = Math.floor(t * 24) % 3;
  const c = pose({ x: 0, y: -325, s: 1.0, noShadow: true, smile: fast ? 0.2 : 0.9, teeth: fast ? 0 : 1, brow: fast ? 0.7 : 0, look: [0, fast ? 0.8 : 0], armL: fast ? { a: [0.6, 1.2, 0.9][ph], b: 1.2, h: "fist" } : { a: -0.4, b: 2.0, h: "fist" }, armR: fast ? { a: [-1.0, -0.6, -1.3][ph], b: -1.0, h: "fist" } : { a: 2.7, b: 0.3, h: "thumb" } });
  drawChar(c, CAST.lisa);
  rect(-640, -560, 1280, 60, "#a8784e", { lw: 6 }); rect(-560, -500, 1120, 500, "#9a6a4a", { lw: 6 });
  const n = Math.min(14, Math.floor(lt * 13)); for (let k = 0; k < n; k++) rect(-460, -580 - k * 10, 240, 14, "#f6f3ec", { lw: 3 });
  if (fast) for (let i = 0; i < 9; i++) { const u = (t * 2 + i / 9) % 1; ctx.save(); ctx.translate((i % 2 ? 1 : -1) * (180 + u * 650), -640 - u * 200 + Math.sin(i * 1.7) * 120); ctx.rotate(u * 6 + i); rect(-60, -80, 120, 160, "#fbf8f2", { lw: 4 }); ctx.restore(); }
  screen(); rrect(700, 160, 300, 130, 20, "#fbf3e3", { lw: 6 }); text(`0:0${Math.min(3, Math.floor(lt * 2.8))}`, 850, 225, 90, { font: "Nunito", weight: "900" });
});
S(T.rennen, T.spaet, (t, lt) => { // Rennen: Lisa ist schon im Ziel
  setCam(lerp(-300, 420, eio(clamp(lt / 1.1))), -520, 0.85, 0, 0.1); applyCam(); bgTrack({ finish: 650, cheer: true });
  for (let i = 0; i < 3; i++) C(EXTRA[i + 1], { x: -700, y: -380 + i * 210, s: 0.75, turn: 0.6, lean: 0.35, eyeS: 1.2, browUp: 1, mo: 0.5, look: [1, 0], legL: { a: 0.6, b: -0.9 }, legR: { a: -0.4, b: -0.3 }, armL: { a: -0.4, b: 0.3, h: "open" }, armR: { a: 0.3, b: 0.4, h: "open" } });
  const c = C("lisa", { x: 820, y: 0, s: 0.9, smile: 1, teeth: 1, mo: 0.2, armL: { a: -2.6, b: -0.3, h: "fist" }, armR: { a: 2.6, b: 0.3, h: "fist" }, hop: Math.abs(Math.sin(t * 8)) * 30 });
  ell(820, -380 - Math.abs(Math.sin(t * 8)) * 30 * 0.9, 34, 34, "#f2c94a", { lw: 5 });
});
S(T.spaet, T.l15, (t, lt) => { // Nie wieder zu spät: Lehrer staunt
  const arr = lt > 0.25, wind = arr ? 1 - ramp(lt, 0.3, 0.9) : 0;
  camFace(150, -470, 1.0, 800); applyCam(); bgHall({ clock: 150 });
  C("lehrer", { x: -150, y: 80, s: 1.05, turn: 0.3, eyeS: arr ? 1.3 : 1, pupil: arr ? 0.6 : 1, browUp: arr ? 1 : 0, mo: arr ? 0.5 : 0, smile: arr ? -0.2 : 0, look: arr ? [1, 0] : [0, 0.6], lean: -0.15 * wind, tilt: -0.2 * wind, armL: { a: 0.9, b: 1.4, h: "fist" } });
  if (arr) C("lisa", { x: 420, y: 100, s: 1.0, turn: -0.3, smile: 0.9, teeth: 1, armR: { a: 2.5, b: 0.6, h: "open" }, hairWind: wind });
  else speedLines(t, 540, 960, 14, "#f6f1e6", 0.5, true);
  dust(520, 100, 1, arr ? 1 - ramp(lt, 0.3, 0.9) : 0);
}, { whip: 1 });
S(T.l15, T.schiesst, (t, lt) => { // Ego-Perspektive: Rennen mit Superspeed
  setCam(-1500 + lt * 3800, -520 + Math.sin(t * 30) * 8, 0.85, Math.sin(t * 9) * 0.02, 0.4); applyCam(); bgStreet({ signs: { 1: "BÄCKEREI" } });
  speedLines(t, 540, 860, 30, "#fbf8f2", 0.75);
  povHands(t, { mode: "run", sleeve: CAST.lisa.top, skin: CAST.lisa.skin, speed: 1.5 });
});
S(T.schiesst, T.einkauf, (t, lt) => { // Sie schießt an der Bäckerei vorbei – hin und her
  const seq = [[0, -1600], [0.35, 1500], [0.9, 1500], [1.2, -1300], [1.7, -1300], [2.0, 460], [2.4, 460]];
  let x = 460; for (let i = 0; i < seq.length - 1; i++) if (lt >= seq[i][0] && lt < seq[i + 1][0]) { const u = (lt - seq[i][0]) / (seq[i + 1][0] - seq[i][0]); x = seq[i][1] === seq[i + 1][1] ? seq[i][1] : lerp(seq[i][1], seq[i + 1][1], eout(u)); }
  const moving = [0, 2, 4].some((i) => lt >= seq[i][0] && lt < seq[i + 1][0]), dir = lt < 0.9 ? 1 : lt < 1.7 ? -1 : 1;
  camFace(460 + (x - 460) * 0.45, -366, 0.78, 820, 0, moving ? 0.3 : 0); applyCam(); bgStreet({ signs: { 1: "BÄCKEREI" } });
  const c = pose({ x, y: 160, s: 1.0, turn: moving ? 0.7 * dir : -0.5 * dir, look: [-dir, 0], eyeS: moving ? 1 : 1.2, browUp: moving ? 0 : 0.8, mo: moving ? 0 : 0.3, smile: moving ? 0.6 : -0.3, hairWind: moving ? 1 : 0 });
  if (moving) { runPose(c, t, 1.6); ghosts("lisa", c, 3, 160 * dir); } else { c.armL = { a: -0.3, b: 0.3, h: "open" }; c.armR = { a: 0.3, b: -0.3, h: "open" }; }
  drawChar(c, CAST.lisa);
  if (!moving) dust(x + 80 * dir, 160, 1, 0.8);
}, { whip: 1 });
S(T.einkauf, T.l16, (t, lt) => { // Supermarkt: der halbe Laden kommt mit
  const zipping = lt > 0.25 && lt < 0.75, back = lt >= 0.75, gone = ramp(lt, 0.3, 0.75) * 0.85;
  camFace(0, -330, 0.75, 840, 0, zipping ? 0.8 : back ? 0.3 : 0.1); applyCam(); bgShop({ gone });
  C("kassierer", { x: -380, y: 140, s: 1.0, turn: back ? Math.sin(t * 14) : 0.3, eyeS: back ? 1.3 : 1, pupil: back ? 0.5 : 1, mo: back ? 0.6 : 0, smile: back ? -0.3 : 0.3, browUp: back ? 1 : 0 });
  if (zipping) { const x = lerp(-1200, 1300, (lt - 0.25) / 0.5); const c = runPose(pose({ x, y: 260, s: 1.0, turn: 0.7, smile: 0.6 }), t, 1.6); ghosts("lisa", c, 4, 180); drawChar(c, CAST.lisa); speedLines(t, 540, 960, 16, "#fbf8f2", 0.5, true); }
  if (back) {
    const u = back ? eout(ramp(lt, 0.75, 1.0)) : 0;
    C("lisa", { x: 220, y: 260, s: 1.0, turn: -0.2, eyeS: 1.2, browUp: 0.7, smile: 0.5, teeth: 1, mo: 0.15, armL: { a: -2.7, b: -0.2, h: "open" }, armR: { a: 2.7, b: 0.2, h: "open" }, hop: Math.sin(t * 9) * 4 });
    for (let k = 0; k < 16; k++) { const c = ["#d0584a", "#e3b34a", "#5a8a7a", "#6a7fb0", "#f2efe6", "#9a6a9a"][k % 6]; rrect(220 - 230 + (k % 4) * 115 + Math.sin(t * 3 + k) * 4, -560 - Math.floor(k / 4) * 120 * u - 120, 105, 110, 8, c, { lw: 4.5 }); }
    for (let k = 0; k < 6; k++) { const ft = (lt * 1.3 + k / 6) % 1; rrect(-100 + k * 110, -900 + ft * 1200, 60, 70, 6, ["#d0584a", "#e3b34a", "#5a8a7a"][k % 3], { lw: 4 }); }
  }
});
S(T.l16, T.a17, (t, lt) => { // Ganz langsam gehen … und weg ist sie
  const m = T.mist - T.l16 - 0.25, gone = lt > m, slow = Math.min(lt, m);
  camFace(-120, -346, 0.95 + lt * 0.03, 800, 0, gone ? 0.5 * (1 - ramp(lt, m, m + 0.6)) : 0); applyCam(); bgStreet();
  if (!gone) {
    const c = pose({ x: -300 + slow * 60 + Math.sin(t * 50) * 4, y: 180, s: 1.0, turn: 0.55, smile: -0.4, teeth: 1, mo: 0.08, brow: 0.6, sweat: 1, eyeS: 1.1 });
    walkPose(c, t, 0.12, 0.6); c.legL.a += Math.sin(t * 60) * 0.05; c.legR.a -= Math.sin(t * 60) * 0.05; drawChar(c, CAST.lisa);
  } else {
    const u = (lt - m) / 0.25; if (u < 1) { const c = runPose(pose({ x: lerp(-100, 1600, u), y: 180, s: 1.0, turn: 0.7, eyeS: 1.3, mo: 0.6, smile: -0.4 }), t, 1.8); ghosts("lisa", c, 4, 180); drawChar(c, CAST.lisa); }
    dust(-60, 180, 1.4, 1 - ramp(lt, m + 0.2, m + 1.3));
    comic("Mist!", 150, -760, 110, 0.12, eout(ramp(lt, m + 0.2, m + 0.4)) * (1 - ramp(lt, m + 1.6, m + 2.0)), "#f6f1e6");
  }
});
// ---------- FINALE ----------
const trio = (t, lt, o = {}) => {
  bench(0, 140, 1.5, "#8a5a3a");
  C("max", Object.assign({ x: -230, y: sitY(35, 1.0), s: 1.0, thigh: 0.3, shin: 0.85, noShadow: true, turn: 0.15, open: 0.75, smile: -0.2, look: [0.3, 0], armL: { a: -0.2, b: 0.6, h: "open" }, armR: { a: 0.3, b: -1.4, h: "fist" } }, o.max || {}), "M");
  clothes(Object.assign({ x: 120, y: sitY(35, 1.0), s: 1.0, thigh: 0.3, shin: 0.85, noShadow: true, turn: -0.1, armL: { a: -0.4, b: 0.9, h: "open" }, armR: { a: 0.4, b: -0.9, h: "open" } }, o.g || {}));
  if (!o.noLisa) C("lisa", Object.assign({ x: 450 + Math.sin(t * 55) * 5, y: 220, s: 1.05, turn: -0.35, smile: -0.1, look: [-0.5, 0], brow: 0.3, armL: { a: -0.5, b: 1.8, h: "fist" }, armR: { a: 0.5, b: -1.8, h: "fist" } }, o.lisa || {}), "L");
};
S(T.a17, T.g18, (t, lt) => { camFace(150, -290, 0.75 + lt * 0.05, 800); applyCam(); bgPark({ evening: true }); trio(t, lt); }, { whip: 1 });
S(T.g18, T.m19, (t, lt) => { // Günthers Kleidung beschwert sich
  const w = Math.sin(t * 9);
  camFace(120, -256, 1.35, 760); applyCam(); bgPark({ evening: true });
  trio(t, lt, { g: { armL: { a: -2.2 + w * 0.4, b: -0.6, h: "open" }, armR: { a: 2.2 - w * 0.4, b: 0.6, h: "open" }, hop: Math.abs(w) * 6 } });
  comic("!!", 160, -700, 130, 0.1, 1, "#f29a9a");
});
S(T.m19, T.l20, (t, lt) => { // Max: nie wieder Gedanken
  camFace(-230, -256, 1.7, 760); applyCam(); bgPark({ evening: true });
  trio(t, lt, { max: { armL: { a: -2.75, b: -1.25, h: "open" }, armR: { a: 2.75, b: 1.25, h: "open" }, open: 0.6, brow: -0.7, smile: -0.5, tilt: -0.1 } });
});
S(T.l20, T.q21, (t, lt) => { // Lisa will normal laufen … weg … zurück
  const z = lt > 1.25 && lt < 1.65;
  camFace(380, -300, 1.25, 780); applyCam(); bgPark({ evening: true });
  trio(t, lt, { noLisa: z, lisa: { mo: 0, brow: 0.6, smile: -0.4, sweat: lt > 1.65 ? 1 : 0, eyeS: lt > 1.65 ? 1.2 : 1 } });
  if (z) dust(520, 220, 1.3, 1);
});
S(T.q21, T.ende, (t, lt) => { // Alle drei schauen in die Kamera – Frage an die Zuschauer
  const dark = ramp(t, T.albtraum - 0.3, T.albtraum + 0.4);
  camFace(110, -290, 0.78 + eio(clamp(lt / 7)) * 0.08, 760, 0, dark * 0.15); applyCam(); bgPark({ evening: true });
  trio(t, lt, { max: { look: [0, 0.1], sweat: dark, smile: 0.4 - dark * 0.8, open: 1 }, g: { armL: { a: -0.5, b: 2.0, h: "open" }, armR: { a: 0.6, b: -1.2, h: "open" } }, lisa: { look: [0, 0.1], sweat: dark, smile: 0.5 - dark * 0.9, eyeS: 1 + dark * 0.2 } });
  screen(); ctx.fillStyle = "#2a1838"; ctx.globalAlpha = dark * 0.45; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
});

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#d9c7b5"; ctx.fillRect(0, 0, W, H);
  let sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  // Vignette (warm, wie gezeichnet)
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(60,30,20,0)"); g.addColorStop(1, "rgba(60,30,20,0.28)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  main.setTransform(1, 0, 0, 1, 0, 0);
  const wp = sh.whip && lt < 0.16 ? (1 - lt / 0.16) : 0;
  if (wp > 0) { main.globalAlpha = 1; main.drawImage(buf, sh.whip * wp * 160, 0); main.globalAlpha = 0.35; for (let k = 1; k <= 5; k++) main.drawImage(buf, sh.whip * wp * (160 - k * 60), 0); main.globalAlpha = 1; }
  else main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.ready; ready = true; renderAt(pending); })();
