// =====================================================================
// Video 49 „Die Zahl über meinem Kopf“ – Hass-Zahlen über allen Köpfen, Verdächtige, Passanten
// =====================================================================
NOMEN.visible = false; BOARDM.visible = false; VBAN.visible = false;
const BAECKER = mk({ seed: 910, top: "#f4f2ee", pants: "#3a3a42", skin: "#e8b890", hair: "#3a2416", hairStyle: "short", beard: true, scale: 0.64 }); apron(BAECKER, "#ffffff");
const NACHBAR = mk({ seed: 920, top: "#8a5a2b", pants: "#4a4a52", skin: "#d9a57c", hair: "#9a9a9a", hairStyle: "short", glasses: true, scale: 0.63 });
const FREUND = mk({ seed: 930, top: "#ff7a1a", pants: "#2c3446", skin: "#8d5a3b", hair: "#1a1410", hairStyle: "short", scale: 0.5 }); addStrands(FREUND, { n: 380, len: 0.35, part: 0.0, fringe: 0.6, seed: 31, col: "#1a1410" });
const CROWD = Array.from({ length: 40 }, (_, i) => mk(randomLook(950 + i, { scale: 0.56 + (i % 4) * 0.02 })));
// ---------- Zahlen-Schilder (Sprite, schaut immer zur Kamera) ----------
const TAGS = new Map();
function drawTag(T0, n, glow) { const c = T0.c.getContext("2d"), W = 256, H = 160; c.clearRect(0, 0, W, H);
  const col = n === 0 ? "#39ff88" : "#ff2d3f"; c.shadowColor = col; c.shadowBlur = 26 * glow;
  c.fillStyle = "rgba(12,14,24,.86)"; c.beginPath(); c.roundRect(22, 22, W - 44, H - 44, 40); c.fill(); c.shadowBlur = 0;
  c.lineWidth = 9; c.strokeStyle = col; c.stroke();
  c.font = "700 96px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 12; c.strokeStyle = "#000"; c.strokeText(String(n), W / 2, H / 2 + 6); c.fillStyle = "#ffffff"; c.fillText(String(n), W / 2, H / 2 + 6);
  T0.tex.needsUpdate = true; }
function tagOf(c) { let T0 = TAGS.get(c); if (T0) return T0; const cv = document.createElement("canvas"); cv.width = 256; cv.height = 160;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, toneMapped: false, transparent: true, depthWrite: false })); sp.renderOrder = 5; TOWN.add(sp);
  T0 = { c: cv, tex, sp, k: "" }; TAGS.set(c, T0); return T0; }
// Zahl n über Figur c; pop = 0..1 Aufploppen, glow = Leuchten, flick = Flackern
function numTag(c, n, { pop = 1, glow = 1, size = 1 } = {}) { const T0 = tagOf(c); const k = n + "|" + glow.toFixed(1); if (k !== T0.k) { T0.k = k; drawTag(T0, n, glow); }
  const h = headW(c); const s = c.sc * 1.5 * size * (pop < 1 ? ease.out(pop) * (1 + 0.25 * Math.sin(pop * Math.PI)) : 1);
  T0.sp.visible = pop > 0.01; T0.sp.position.copy(h).add(V(0, c.sc * 1.45, 0)); T0.sp.scale.set(s, s * 0.625, 1); T0.base = s; }
// in der Totalen wachsen die Schilder mit, damit man die Zahlen lesen kann
const tagsForCam = () => TAGS.forEach((T0) => { if (!T0.sp.visible) return; const k = Math.max(1, T0.sp.position.distanceTo(camera.position) / 9); T0.sp.scale.set(T0.base * k, T0.base * k * 0.625, 1); });
const hideTags = () => TAGS.forEach((T0) => (T0.sp.visible = false));
// zufällige, aber feste Zahlen der Passanten
const crowdNum = (i) => [2, 5, 10, 9, 1, 14, 3, 7, 22, 4, 6, 1, 11, 8, 3, 2, 16, 5, 9, 4, 13, 7, 2, 30, 6, 1][i % 26] + (i >= 26 ? 1 : 0);
