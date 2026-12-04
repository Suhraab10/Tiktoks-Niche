// ===== Video 12: 2D-Storytime-Engine (Canvas 2D, handgezeichneter Look) =====
// Alles deterministisch aus der Zeit t. „Linien-Boiling“: Konturen zittern mit 12 fps wie gezeichnet.
import { T, TALK, MOUTH } from "./timing.js";
const W = 1080, H = 1920;
const cv = document.getElementById("film-canvas");
const main = cv.getContext("2d");
const buf = document.createElement("canvas"); buf.width = W; buf.height = H;
let ctx = buf.getContext("2d");
const OUT = "#3b1d16";
let BOIL = 0, SID = 0, TNOW = 0;
const hash = (a, b = 0, c = 0) => { let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x632be5ab, 0xc2b2ae35) ^ Math.imul((c | 0) + 0x27d4eb2f, 0x165667b1); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const sm = (x) => x * x * (3 - 2 * x);
const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i; return (hash(i, s, 7) * (1 - sm(f)) + hash(i + 1, s, 7) * sm(f)) * 2 - 1; };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const eio = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
const eout = (u) => 1 - Math.pow(1 - u, 3);
const back = (u) => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const curScale = () => { const m = ctx.getTransform(); return Math.hypot(m.a, m.b) || 1; };

// Punkte → zitternde, unterteilte Punkte (Amplitude in Bildschirm-Pixeln)
function wob(pts, closed, amp) {
  const sc = curScale(), a = amp / sc, id = SID++, out = [], n = pts.length, segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p = pts[i], q = pts[(i + 1) % n], len = Math.hypot(q[0] - p[0], q[1] - p[1]) * sc;
    const k = Math.max(1, Math.min(14, Math.round(len / 55)));
    for (let j = 0; j < k; j++) {
      const u = j / k, r = i * 16 + j;
      out.push([p[0] + (q[0] - p[0]) * u + (hash(id, r, BOIL) - 0.5) * 2 * a, p[1] + (q[1] - p[1]) * u + (hash(id + 911, r, BOIL) - 0.5) * 2 * a]);
    }
  }
  if (!closed) { const p = pts[n - 1]; out.push([p[0] + (hash(id, 999, BOIL) - 0.5) * a, p[1] + (hash(id, 998, BOIL) - 0.5) * a]); }
  return out;
}
function pathOf(p, closed) {
  const P = new Path2D(), n = p.length;
  if (n < 2) return P;
  if (closed) {
    const m = (i) => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2];
    let s = m(0); P.moveTo(s[0], s[1]);
    for (let i = 1; i <= n; i++) { const c = p[i % n], e = m(i); P.quadraticCurveTo(c[0], c[1], e[0], e[1]); }
    P.closePath();
  } else {
    P.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < n - 1; i++) { const e = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; P.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); }
    P.lineTo(p[n - 1][0], p[n - 1][1]);
  }
  return P;
}
// Grundform: Füllung + dicke, leicht unregelmäßige Kontur
function shape(pts, fill, o = {}) {
  const closed = o.closed !== false, sc = curScale();
  const p = wob(pts, closed, o.wob ?? 1.6), P = pathOf(p, closed);
  if (o.alpha !== undefined) { ctx.save(); ctx.globalAlpha *= o.alpha; }
  if (fill && closed) { ctx.fillStyle = fill; ctx.fill(P); }
  if (o.inner) { ctx.save(); ctx.clip(P); o.inner(); ctx.restore(); }
  if (o.lw !== 0) {
    ctx.strokeStyle = o.stroke || OUT; ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.lineWidth = (o.lw ?? 6) * (0.9 + 0.2 * hash(SID, 5, BOIL)) / sc; ctx.stroke(P);
  }
  if (o.alpha !== undefined) ctx.restore();
  return P;
}
const line = (pts, o = {}) => shape(pts, null, { ...o, closed: false });
const ellPts = (cx, cy, rx, ry, rot = 0, n = 22) => { const c = Math.cos(rot), s = Math.sin(rot), r = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; r.push([cx + x * c - y * s, cy + x * s + y * c]); } return r; };
const ell = (cx, cy, rx, ry, fill, o = {}) => shape(ellPts(cx, cy, rx, ry, o.rot || 0, o.n || 22), fill, o);
const rect = (x, y, w, h, fill, o = {}) => shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
function rrect(x, y, w, h, r, fill, o = {}) {
  const p = [], k = 4;
  const corner = (cx, cy, a0) => { for (let i = 0; i <= k; i++) { const a = a0 + (i / k) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
  return shape(p, fill, o);
}
// Flache Fläche ohne Kontur (Schatten, Lichtflecken)
function flat(pts, fill, alpha = 1) { const P = pathOf(wob(pts, true, 1.2), true); ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = fill; ctx.fill(P); ctx.restore(); }
const flatEll = (cx, cy, rx, ry, fill, alpha = 1) => flat(ellPts(cx, cy, rx, ry), fill, alpha);
// „Schlauch“ entlang einer Polylinie (Arme, Beine) mit runden Enden
function tubePts(pts, w0, w1 = w0) {
  const L = [], R = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = lerp(w0, w1, i / (n - 1)) / 2;
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  const cap = (c, p, q, w, rev) => { const out = [], a0 = Math.atan2(p[1] - c[1], p[0] - c[0]); for (let i = 1; i < 6; i++) { const a = a0 + (rev ? -1 : 1) * (i / 6) * Math.PI; out.push([c[0] + Math.cos(a) * w, c[1] + Math.sin(a) * w]); } return out; };
  const e = pts[n - 1], s = pts[0];
  return [...L, ...cap(e, L[n - 1], R[n - 1], w1 / 2, true), ...R.reverse(), ...cap(s, R[R.length - 1], L[0], w0 / 2, true)];
}
const tube = (pts, w0, w1, fill, o = {}) => shape(tubePts(pts, w0, w1), fill, o);
function text(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
  ctx.font = `${o.weight || ""} ${size}px ${o.font || "PatrickHand"}`; ctx.textAlign = o.align || "center"; ctx.textBaseline = "middle";
  if (o.stroke) { ctx.lineWidth = o.sw || size * 0.16; ctx.strokeStyle = o.stroke; ctx.lineJoin = "round"; ctx.strokeText(str, 0, 0); }
  ctx.fillStyle = o.fill || OUT; ctx.fillText(str, 0, 0); ctx.restore();
}
// ===== Kamera =====
const cam = { x: 0, y: 0, z: 1, r: 0 };
function setCam(x, y, z, r = 0, shake = 0, shk = 0) {
  const t = TNOW;
  cam.x = x + shake * noise(t * 7 + shk, 11) * 18 + 3 * noise(t * 1.3, 12);
  cam.y = y + shake * noise(t * 7 + shk, 13) * 18 + 3 * noise(t * 1.1, 14);
  cam.z = z; cam.r = r + shake * noise(t * 5, 15) * 0.015;
}
function applyCam() { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2, H / 2); ctx.rotate(cam.r); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y); }
const screen = () => ctx.setTransform(1, 0, 0, 1, 0, 0);
// Sprechen: Mund-Hüllkurve, wenn Sprecher `who` (oder Segment k) gerade redet
function talk(who, t, k) {
  for (const w of TALK) if ((k === undefined ? w.who === who : w.k === k) && t >= w.s - 0.03 && t <= w.e + 0.05) return MOUTH[Math.round(t * 30)] || 0;
  return 0;
}
// ===== Figuren-Rig (2D, Front/Dreiviertel) =====
const SKIN = "#f2c9a8", SKIN2 = "#e9b48e", MOUTHC = "#6a1f1a", TONGUE = "#e0727a", IRIS = "#5b86c4";
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(clamp(r * k, 0, 255)); g = Math.round(clamp(g * k, 0, 255)); b = Math.round(clamp(b * k, 0, 255)); return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); };
const superEll = (cx, cy, rx, ry, e = 2.6, n = 26, squash = 0) => { const r = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let y = Math.sign(s) * Math.pow(Math.abs(s), 2 / e) * ry; if (y > 0) y *= 1 - squash; r.push([cx + Math.sign(c) * Math.pow(Math.abs(c), 2 / e) * rx, cy + y]); } return r; };

// Besetzung: feste Designs über das ganze Video
const CAST = {
  guenther: { skin: SKIN, hair: "#6b3b22", style: "short", top: "#7d8b52", topStyle: "hoodie", pants: "#4f6a8f", shoes: "#5a3a2a", bw: 1.22, stache: true, hw: 74 },
  max: { skin: SKIN, hair: "#7a3b20", style: "bowl", top: "#c9733a", topStyle: "sweater", pattern: "sofa", pants: "#6d6a7a", shoes: "#ece4d6", bw: 1.0, hw: 70 },
  emma: { skin: "#f4d0b4", hair: "#d8a85a", style: "long", top: "#8fb7d9", topStyle: "tee", pants: "#3f4f78", shoes: "#f2f0ea", bw: 0.9, lips: true, lash: true, hw: 66 },
  tim: { skin: "#a8714a", hair: "#2a1d18", style: "curly", top: "#8a8a92", topStyle: "hoodie", pants: "#2f3b55", shoes: "#d84a3a", bw: 1.05, hw: 70 },
  lisa: { skin: "#f6d2b8", hair: "#c4562a", style: "pony", top: "#f0c23a", topStyle: "jacket", pants: "#2c2a33", shoes: "#e85d75", bw: 0.92, lash: true, freckles: true, hw: 66 },
  oma: { skin: "#efc6a6", hair: "#c9c4c0", style: "bun", top: "#8a5a8e", topStyle: "coat", pants: "#5a4a5e", shoes: "#3a2a2a", bw: 1.1, lash: true, glasses: true, hw: 70 },
  frau2: { skin: "#d9a57e", hair: "#3a2418", style: "long", top: "#c2655a", topStyle: "tee", pants: "#5d5348", shoes: "#3a2a2a", bw: 1.0, lash: true, lips: true, hw: 68 },
  kalle: { skin: SKIN, hair: "#2f2a26", style: "cap", cap: "#c84b3a", top: "#4a6fa0", topStyle: "tee", pants: "#58534a", shoes: "#ece4d6", bw: 1.15, hw: 72 },
  bernd: { skin: "#c98f68", hair: "#d9b26a", style: "bowl", top: "#a0574a", topStyle: "hoodie", pants: "#3e4a5e", shoes: "#2a2a2a", bw: 1.0, hw: 70 },
  baecker: { skin: SKIN, hair: "#e9e6e0", style: "chef", top: "#f2efe8", topStyle: "tee", pants: "#5a5a5a", shoes: "#3a2a2a", bw: 1.25, stache: true, hw: 74 },
  lehrer: { skin: "#eec4a2", hair: "#8a8580", style: "short", top: "#6b5b4b", topStyle: "jacket", pants: "#4a4a4a", shoes: "#3a2a2a", bw: 1.1, glasses: true, stache: true, hw: 72 },
  flieger: { skin: SKIN, hair: "#4a3020", style: "bowl", top: "#c0453a", topStyle: "tee", pants: "#3a4a6a", shoes: "#2a2a2a", bw: 1.0, hw: 70, cape: "#d6a63a" },
  laser: { skin: "#b07a52", hair: "#1e1714", style: "short", top: "#6a8a8a", topStyle: "jacket", pants: "#3a3a3a", shoes: "#2a2a2a", bw: 1.1, hw: 72 },
  kassierer: { skin: "#f0c8a6", hair: "#a04a2a", style: "curly", top: "#3f8a6a", topStyle: "tee", pants: "#3a3a3a", shoes: "#2a2a2a", bw: 1.0, hw: 70 },
};
// Statisten: zufällige, aber feste Kombinationen
const EXTRA = Array.from({ length: 14 }, (_, i) => {
  const h = (k) => hash(i, k, 77);
  const skins = ["#f2c9a8", "#e3b08a", "#c98f68", "#a8714a", "#7a4e33", "#f6d6be"], hairs = ["#2a1d18", "#6b3b22", "#c4562a", "#d8a85a", "#8a8580", "#3a2418"];
  const tops = ["#7d8b52", "#c2655a", "#5b7fa8", "#c9a24a", "#8a6a9a", "#5a9a8a", "#b87a5a", "#9a9a92"], styles = ["bowl", "short", "long", "curly", "pony", "bun", "cap"];
  return { skin: skins[Math.floor(h(1) * 6)], hair: hairs[Math.floor(h(2) * 6)], style: styles[Math.floor(h(3) * 7)], cap: tops[Math.floor(h(9) * 8)], top: tops[Math.floor(h(4) * 8)], topStyle: ["tee", "hoodie", "jacket", "sweater"][Math.floor(h(5) * 4)], pants: ["#3f4f78", "#5d5348", "#4a4a4a", "#6d6a7a"][Math.floor(h(6) * 4)], shoes: ["#2a2a2a", "#ece4d6", "#8a3a2a"][Math.floor(h(7) * 3)], bw: 0.9 + h(8) * 0.35, lash: h(10) > 0.5, hw: 68 + h(11) * 6 };
});

// Standard-Zustand einer Figur
function pose(o = {}) {
  return Object.assign({ x: 0, y: 0, s: 1, turn: 0, lean: 0, hop: 0, vis: 1, alpha: 1,
    armL: { a: -0.12, b: 0.08, h: "open" }, armR: { a: 0.12, b: -0.08, h: "open" },
    legL: { a: -0.05, b: 0 }, legR: { a: 0.05, b: 0 },
    tilt: 0, hdx: 0, hdy: 0, look: [0, 0], open: 1, eyeS: 1, pupil: 1, brow: 0, browUp: 0, mo: 0, smile: 0.25, mw: 1, teeth: 0, blush: 0, sweat: 0, hairWind: 0, blinkSeed: 0 }, o);
}
// Hilfen für Bewegungen
function walkPose(c, t, speed = 1, amp = 1) {
  const ph = t * 7.5 * speed, s = Math.sin(ph), sd = Math.sign(c.turn || 1);
  c.legL = { a: sd * s * 0.42 * amp, b: -sd * Math.max(0, -s) * 0.55 * amp - 0.05 }; c.legR = { a: -sd * s * 0.42 * amp, b: -sd * Math.max(0, s) * 0.55 * amp - 0.05 };
  c.armL = { a: -sd * s * 0.45 * amp - 0.08, b: 0.25 * amp * sd, h: c.armL?.h || "fist" }; c.armR = { a: sd * s * 0.45 * amp + 0.08, b: 0.25 * amp * sd, h: c.armR?.h || "fist" };
  c.hop = Math.abs(Math.cos(ph)) * 10 * amp; return c;
}
function runPose(c, t, speed = 1) {
  const ph = t * 13 * speed, s = Math.sin(ph), sd = Math.sign(c.turn || 1);
  c.legL = { a: sd * s * 0.9, b: -sd * (0.4 + Math.max(0, -s) * 1.1) }; c.legR = { a: -sd * s * 0.9, b: -sd * (0.4 + Math.max(0, s) * 1.1) };
  c.armL = { a: -sd * s * 0.9 - sd * 0.2, b: sd * 1.5, h: "fist" }; c.armR = { a: sd * s * 0.9 + sd * 0.2, b: sd * 1.5, h: "fist" };
  c.lean = sd * 0.25; c.hop = Math.abs(Math.cos(ph)) * 26; c.hairWind = 1; return c;
}
function idle(c, t, seed = 0) { // Atmen + kleine Kopf-/Armbewegung, damit nichts still steht
  const b = Math.sin(t * 2.2 + seed * 3) ; c.hdy += b * 2.5; c.tilt += noise(t * 0.7, seed + 40) * 0.05; c.lean += noise(t * 0.5, seed + 50) * 0.02;
  c.armL.a += b * 0.02; c.armR.a -= b * 0.02; c.blinkSeed = seed; return c;
}
const blinkAt = (t, seed) => { const p = (t + hash(seed, 3, 3) * 4) % (2.6 + hash(seed, 4, 4) * 2); return p < 0.12 ? 0.08 : 1; };

function hand(px, py, ang, pose, skin, mir, vis) {
  if (vis <= 0.01) return;
  ctx.save(); ctx.translate(px, py); ctx.rotate(-ang); ctx.scale(mir, 1); if (vis < 1) ctx.globalAlpha *= vis;
  const up = [Math.sin(ang) * mir, -Math.cos(ang)];
  if (pose === "open") {
    for (let i = 0; i < 4; i++) { const x = -12 + i * 8.5; tube([[x * 0.8, 22], [x * 1.15, 44 + (i === 1 || i === 2 ? 5 : 0)]], 10, 9, skin, { lw: 4 }); }
    tube([[10, 14], [24, 30]], 11, 10, skin, { lw: 4 });
    ell(0, 18, 20, 19, skin, { lw: 4.5 });
  } else {
    if (pose === "point" || pose === "gun") tube([[-4, 20], [-4, 58]], 11, 10, skin, { lw: 4 });
    ell(0, 18, 20, 20, skin, { lw: 4.5 });
    if (pose === "thumb" || pose === "gun") tube([[6, 12], [6 + up[0] * 26, 12 + up[1] * 26]], 11, 10, skin, { lw: 4 });
    if (pose !== "point" && pose !== "gun") line([[-10, 24], [8, 26]], { lw: 3 });
  }
  ctx.restore();
}
function drawChar(c, sp) {
  const s = c.s, bw = sp.bw || 1, shw = 74 * bw, hw = 42 * bw, sd = Math.sign(c.turn) || 1, at = Math.abs(c.turn);
  ctx.save(); ctx.translate(c.x, c.y); ctx.scale(s, s); if (c.alpha < 1) ctx.globalAlpha *= c.alpha;
  if (!c.noShadow) flatEll(0, 6, 95 * bw, 18, "#3b1d16", 0.18);
  ctx.translate(0, -c.hop);
  const hip = [0, -235], ca = Math.cos(c.lean), sa = Math.sin(c.lean);
  const R = (x, y) => [hip[0] + (x - hip[0]) * ca - (y - hip[1]) * sa, hip[1] + (x - hip[0]) * sa + (y - hip[1]) * ca];
  const sx = 1 - 0.3 * at;
  const shL = R(-shw * sx + c.turn * 8, -420), shR = R(shw * sx + c.turn * 8, -420);
  const arm = (side, A) => { const j = side < 0 ? shL : shR, e = [j[0] + 92 * Math.sin(A.a), j[1] + 92 * Math.cos(A.a)], w = [e[0] + 86 * Math.sin(A.a + A.b), e[1] + 86 * Math.cos(A.a + A.b)]; return { j, e, w, ang: A.a + A.b }; };
  const leg = (side, L) => { const j = [side * hw * (1 - 0.4 * at), -235], k = [j[0] + 118 * (c.thigh ?? 1) * Math.sin(L.a), j[1] + 118 * (c.thigh ?? 1) * Math.cos(L.a)], f = [k[0] + 112 * (c.shin ?? 1) * Math.sin(L.a + L.b), k[1] + 112 * (c.shin ?? 1) * Math.cos(L.a + L.b)]; return { j, k, f }; };
  const AL = arm(-1, c.armL), AR = arm(1, c.armR), LL = leg(-1, c.legL), LR = leg(1, c.legR);
  const sleeve = sp.top, cuffDark = c.vis < 0.6;
  const drawArm = (A, side, h) => {
    if (sp.topStyle === "tee") { tube([A.j, A.e], 56, 50, sleeve, { lw: 5.5 }); if (c.vis > 0.01) { ctx.save(); ctx.globalAlpha *= c.vis; tube([[lerp(A.j[0], A.e[0], 0.55), lerp(A.j[1], A.e[1], 0.55)], A.e, A.w], 36, 32, sp.skin, { lw: 5 }); ctx.restore(); } }
    else {
      tube([A.j, A.e, A.w], 54, 44, sleeve, { lw: 5.5, inner: sp.pattern ? () => pattern(sp.pattern, A.w[0], A.w[1]) : null });
      if (sp.topStyle === "jacket") line([A.j, A.e, [lerp(A.e[0], A.w[0], 0.85), lerp(A.e[1], A.w[1], 0.85)]], { lw: 4, stroke: "#f4f0e6" });
      if (cuffDark) flatEll(A.w[0], A.w[1], 15, 15, "#24120e", 1 - c.vis);
    }
    hand(A.w[0], A.w[1], A.ang, h || "open", sp.skin, -side, c.vis);
  };
  // Haare hinten (lang / Zopf)
  const head = R(c.turn * 10, -526), tilt = c.tilt + c.lean * 0.6;
  const hx = head[0] + c.hdx, hy = head[1] + c.hdy;
  if (c.vis > 0.01) { ctx.save(); ctx.globalAlpha *= c.vis; hairBack(sp, hx, hy, tilt, c); ctx.restore(); }
  if (sp.cape) shape([R(-shw * 0.8, -425), R(shw * 0.8, -425), [shw * 1.3 + c.hairWind * 60, -150 + c.hairWind * 40], [-shw * 1.3 + c.hairWind * 80, -140 + c.hairWind * 60]], sp.cape, { lw: 5.5 });
  const farArmL = c.turn > 0.35, farArmR = c.turn < -0.35;
  if (farArmL) drawArm(AL, -1, c.armL.h); if (farArmR) drawArm(AR, 1, c.armR.h);
  // Beine
  for (const [L, side] of [[LL, -1], [LR, 1]]) {
    tube([L.j, L.k, L.f], 58, 48, sp.pants, { lw: 5.5 });
    const fd = at > 0.35 ? sd : side * 0.5;
    ell(L.f[0] + fd * 16, L.f[1] + 8, 31, 15, sp.shoes, { lw: 5, rot: fd * 0.1 });
  }
  if (sp.topStyle === "coat" || sp.skirt) shape([R(-hw - 14, -262), R(hw + 14, -262), [hw + 34, -150], [-hw - 34, -150]], sp.top, { lw: 5.5 });
  else shape([R(-hw - 16, -268), R(hw + 16, -268), [hw + 22, -214], [-hw - 22, -214]], sp.pants, { lw: 5.5 });
  // Oberkörper
  const tp = [R(-shw * sx + 18 + c.turn * 8, -436), R(-shw * sx - 6 + c.turn * 8, -412), R(-hw - 12, -300), R(-hw - 16, -232), R(hw + 16, -232), R(hw + 12, -300), R(shw * sx + 6 + c.turn * 8, -412), R(shw * sx - 18 + c.turn * 8, -436), R(c.turn * 8, -442)];
  shape(tp, sp.top, { lw: 6, inner: () => {
    if (sp.pattern) pattern(sp.pattern, 0, -330);
    flat([R(-hw - 30, -300), R(hw + 30, -300), R(hw + 30, -220), R(-hw - 30, -220)], "#000", 0.08);
  } });
  if (sp.topStyle === "hoodie") { rrect(...R(-hw * 0.9, -318), hw * 1.8, 52, 14, shade(sp.top, 0.9), { lw: 4.5 }); }
  if (sp.topStyle === "jacket") line([R(c.turn * 8, -438), R(c.turn * 6, -236)], { lw: 4.5 });
  // Hals + Kopfloch
  if (sp.topStyle === "hoodie") { const n = R(c.turn * 8, -438); ell(n[0], n[1] + 2, 60 * bw * sx, 22, shade(sp.top, 0.92), { lw: 5.5 }); }
  if (c.vis < 0.99) { const n = R(c.turn * 8, -440); flatEll(n[0], n[1], 36 * bw, 14, "#24120e", 1 - c.vis); }
  if (sp.topStyle === "hoodie") { const a = R(-14 + c.turn * 8, -430), b = R(14 + c.turn * 8, -430); line([a, [a[0] - 2, a[1] + 60]], { lw: 3.5, stroke: "#f2ece0" }); line([b, [b[0] + 2, b[1] + 60]], { lw: 3.5, stroke: "#f2ece0" }); }
  if (!farArmL) drawArm(AL, -1, c.armL.h); if (!farArmR) drawArm(AR, 1, c.armR.h);
  if (c.vis > 0.01) {
    ctx.save(); ctx.globalAlpha *= c.vis;
    const n0 = R(c.turn * 8, -430); tube([[n0[0], n0[1]], [hx, hy + 50]], 50, 50, sp.skin, { lw: 5 });
    drawHead(sp, c, hx, hy, tilt);
    ctx.restore();
  }
  if (c.extra) c.extra(R, AL, AR);
  ctx.restore();
}
function pattern(kind, ox, oy) {
  if (kind === "sofa") for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    const x = ox + i * 46 + (j % 2) * 23, y = oy + j * 44;
    ctx.fillStyle = "#f1dcae"; for (let k = 0; k < 5; k++) { const a = k * 1.256; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 6, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#8a3a22"; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = "#6f7d3a"; ctx.beginPath(); ctx.ellipse(x + 17, y + 14, 8, 4, 0.6, 0, 7); ctx.fill();
  }
}
function hairBack(sp, hx, hy, tilt, c) {
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt);
  const w = c.hairWind || 0, hwid = sp.hw || 70;
  if (sp.style === "long") shape([[-hwid - 12, -30], [-hwid - 22, 70], [-hwid - 8, 128], [hwid + 8, 128], [hwid + 22, 70], [hwid + 12, -30], [0, -60]], sp.hair, { lw: 5.5 });
  if (sp.style === "pony") { const sw = Math.sin(TNOW * 9) * 0.25 * (1 - w); shape([[hwid - 10, -50], [hwid + 30 + w * 90, -20 + sw * 40 - w * 30], [hwid + 50 + w * 160, 40 + sw * 60 - w * 70], [hwid + 26 + w * 120, 70 - w * 50], [hwid + 4, 0]], sp.hair, { lw: 5.5 }); ell(hwid - 4, -40, 10, 10, "#e85d75", { lw: 4 }); }
  if (sp.style === "bun") ell(0, -100, 34, 28, sp.hair, { lw: 5.5 });
  ctx.restore();
}
function drawHead(sp, c, hx, hy, tilt) {
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt);
  const hw = sp.hw || 70, hh = 84, tr = c.turn, t = TNOW;
  // Ohren
  if (sp.style !== "long") { if (tr < 0.6) ell(-hw + 4 + tr * 14, 8, 13, 19, sp.skin, { lw: 5 }); if (tr > -0.6) ell(hw - 4 + tr * 14, 8, 13, 19, sp.skin, { lw: 5 }); }
  shape(superEll(tr * 6, 0, hw, hh, 2.5, 28, 0.08), sp.skin, { lw: 6.5, inner: () => { flatEll(tr * 6 - hw * 0.25, 70, hw * 0.9, 22, SKIN2, 0.35); } });
  const ex = 30, ey = -2 + (c.eyeY || 0), lk = c.look, op = c.open * blinkAt(t, c.blinkSeed), es = c.eyeS;
  // Wangen
  if (c.blush > 0 || sp.lips) { flatEll(-46 + tr * 14, 40, 15, 9, "#e8838a", 0.35 + c.blush * 0.5); flatEll(46 + tr * 14, 40, 15, 9, "#e8838a", 0.35 + c.blush * 0.5); }
  if (sp.freckles) for (let i = 0; i < 6; i++) { ctx.fillStyle = "#c27a4e"; ctx.beginPath(); ctx.arc((i < 3 ? -1 : 1) * (36 + (i % 3) * 9) + tr * 14, 30 + (i % 2) * 7, 2.6, 0, 7); ctx.fill(); }
  // Augen
  for (const sd of [-1, 1]) {
    const x = sd * ex + tr * 20, sq = 1 - Math.max(0, sd * tr) * 0.25;
    if (op < 0.2) { line([[x - 20 * es, ey + 2], [x, ey + 6], [x + 20 * es, ey + 2]], { lw: 6 }); continue; }
    ell(x, ey, 21 * es * sq, 23 * es * op, "#fbf8f2", { lw: 5.5 });
    const ix = x + lk[0] * 9, iy = ey + lk[1] * 9 * op;
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, ey, 21 * es * sq, 23 * es * op, 0, 0, 7); ctx.clip();
    ctx.fillStyle = IRIS; ctx.beginPath(); ctx.arc(ix, iy, 10.5 * c.pupil, 0, 7); ctx.fill();
    ctx.fillStyle = "#1c1210"; ctx.beginPath(); ctx.arc(ix, iy, 5.2 * c.pupil, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ix + 3, iy - 4, 2.6, 0, 7); ctx.fill(); ctx.restore();
    if (sp.lash) line([[x + sd * 14, ey - 18 * es * op], [x + sd * 24, ey - 26 * es * op]], { lw: 4.5 });
    // Brauen: brow > 0 wütend (innen runter), < 0 traurig/besorgt
    const by = ey - 30 * es - c.browUp * 10;
    line([[x - sd * 17, by + c.brow * 9 * 1], [x + sd * 17, by - c.brow * 7 - Math.abs(c.brow) * 0]].map((p) => p), { lw: 8, stroke: shade(sp.hair, 0.8) });
  }
  if (sp.glasses) { for (const sd of [-1, 1]) ell(sd * ex + tr * 20, ey, 27, 25, null, { lw: 4.5, closed: true }); line([[-6 + tr * 20, ey - 4], [6 + tr * 20, ey - 4]], { lw: 4 }); }
  // Nase
  ell(tr * 30, 27, 8.5, 11, sp.skin, { lw: 4.5 });
  // Mund
  const mx = tr * 24, my = 54, mo = c.mo, smv = c.smile, mw = c.mw;
  if (mo < 0.07) {
    line([[mx - 21 * mw, my - smv * 10], [mx, my + smv * 8], [mx + 21 * mw, my - smv * 10]], { lw: 6 });
  } else {
    const wv = (19 + mo * 7) * mw, top = my - 3 - smv * 4, bot = my + 5 + mo * 30 + smv * 4;
    shape([[mx - wv, my - smv * 8], [mx, top], [mx + wv, my - smv * 8], [mx + wv * 0.5, bot - 4], [mx, bot], [mx - wv * 0.5, bot - 4]], MOUTHC, { lw: 5,
      inner: () => { flatEll(mx, bot, wv * 0.6, 10, TONGUE, 1); if (c.teeth) { ctx.fillStyle = "#fbf8f2"; ctx.fillRect(mx - wv, top - 4, wv * 2, 9 + c.teeth * 4); } } });
  }
  if (sp.stache) shape([[mx - 26, my - 14], [mx, my - 20], [mx + 26, my - 14], [mx + 18, my - 6], [mx, my - 10], [mx - 18, my - 6]], shade(sp.hair, 0.85), { lw: 4.5 });
  if (sp.lips && mo < 0.07) line([[mx - 14 * mw, my - smv * 7], [mx, my + smv * 6], [mx + 14 * mw, my - smv * 7]], { lw: 4, stroke: "#b8484f" });
  // Schweißtropfen
  if (c.sweat > 0) { const k = (TNOW * 1.4) % 1; shape([[hw - 8, -40 + k * 30], [hw + 4, -16 + k * 30], [hw - 8, -6 + k * 30], [hw - 18, -16 + k * 30]], "#bfe3f5", { lw: 4, alpha: c.sweat }); }
  drawHair(sp, c, hw, hh, tr);
  ctx.restore();
}
function drawHair(sp, c, hw, hh, tr) {
  const H = sp.hair, o = tr * 8;
  if (sp.style === "bowl" || sp.style === "pony" || sp.style === "long") {
    const zz = []; const n = 7, y0 = sp.style === "bowl" ? -50 : -54;
    for (let i = 0; i <= n; i++) { const x = o + hw + 6 - (i / n) * (2 * hw + 12); zz.push([x, y0 + (i % 2 ? 14 : 0) + (sp.style === "pony" ? (i / n) * 18 : 0)]); }
    const side = sp.style === "bowl" ? 18 : sp.style === "long" ? 64 : 4;
    shape([[o - hw - 10, side], [o - hw - 16, -40], [o - hw * 0.7, -hh - 6], [o, -hh - 16], [o + hw * 0.7, -hh - 6], [o + hw + 16, -40], [o + hw + 10, side], ...zz], H, { lw: 6 });
  } else if (sp.style === "short" || sp.style === "chef") {
    shape([[o - hw - 6, -10], [o - hw - 6, -50], [o - hw * 0.6, -hh - 8], [o + hw * 0.4, -hh - 12], [o + hw + 6, -50], [o + hw + 6, -10], [o + hw - 10, -36], [o + 10, -60], [o - 20, -52], [o - hw + 8, -36]], H, { lw: 6 });
    if (sp.style === "chef") { shape([[o - hw + 4, -hh + 10], [o - hw - 20, -hh - 70], [o, -hh - 110], [o + hw + 20, -hh - 70], [o + hw - 4, -hh + 10]], "#fbfaf6", { lw: 5.5 }); }
  } else if (sp.style === "curly") {
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; ell(o + Math.cos(a) * (hw + 4), -30 + Math.sin(a) * (hh * 0.85), 30, 28, H, { lw: 5.5 }); }
    ell(o, -hh + 10, hw * 0.8, 36, H, { lw: 0 });
  } else if (sp.style === "bun") {
    shape([[o - hw - 6, -6], [o - hw - 8, -50], [o - hw * 0.6, -hh - 6], [o + hw * 0.6, -hh - 6], [o + hw + 8, -50], [o + hw + 6, -6], [o + hw - 14, -46], [o, -58], [o - hw + 14, -46]], H, { lw: 6 });
  } else if (sp.style === "cap") {
    shape([[o - hw - 8, -26], [o - hw * 0.8, -hh - 8], [o + hw * 0.8, -hh - 8], [o + hw + 8, -26]], sp.cap, { lw: 6 });
    shape([[o - hw - 6, -30], [o + hw + 30 + tr * 30, -30], [o + hw + 40 + tr * 30, -14], [o - hw - 6, -18]], shade(sp.cap, 0.85), { lw: 5.5 });
  }
}
// ===== Ego-Perspektive: Arme vom unteren Bildrand (Bildschirmkoordinaten) =====
function povArm(side, wx, wy, pose, o) {
  const sh = [540 + side * 760, 2250], dir = Math.atan2(wx - sh[0], wy - sh[1]);
  const elb = [lerp(sh[0], wx, 0.55) + side * 40, lerp(sh[1], wy, 0.55) + 30];
  ctx.save(); ctx.translate(0, 0);
  tube([sh, elb, [wx, wy]], 210, 150, o.sleeve, { lw: 8, inner: o.pattern ? () => { ctx.save(); ctx.translate(wx, wy); ctx.scale(2.6, 2.6); pattern(o.pattern, 0, 0); ctx.restore(); } : null });
  if (o.vis < 0.6) flatEll(wx, wy, 52, 46, "#24120e", 1 - o.vis);
  ctx.save(); ctx.translate(wx, wy); ctx.scale(3.3, 3.3);
  hand(0, 0, Math.atan2(wx - elb[0], wy - elb[1]), pose, o.skin || SKIN, -side, o.vis ?? 1);
  ctx.restore(); ctx.restore();
}
function povHands(t, o) {
  screen();
  const m = o.mode || "walk", sp = o.speed || 1;
  let L, R;
  if (m === "walk") { const s = Math.sin(t * 7.5 * sp); L = [270 - s * 20, 1640 + s * 70]; R = [810 - s * 20, 1640 - s * 70]; }
  else if (m === "run") { const s = Math.sin(t * 15 * sp); L = [270 + s * 30, 1650 + s * 170]; R = [810 + s * 30, 1650 - s * 170]; }
  else if (m === "sneak") { const s = Math.sin(t * 4); L = [330, 1600 + s * 20]; R = [750, 1600 - s * 20]; }
  else if (m === "gun") { const s = Math.sin(t * 3); L = [360 + s * 10, 1560 + Math.abs(Math.sin(t * 5)) * -20]; R = [720 - s * 10, 1560 + Math.abs(Math.sin(t * 5 + 1)) * -20]; }
  else if (m === "hold") { L = [260, 1840]; R = [700 + Math.sin(t * 3) * 10, 1600 + Math.sin(t * 2.4) * 14]; }
  else { L = [270, 1760]; R = [810, 1760]; }
  const lift = o.lift || 0; L[1] += lift; R[1] += lift;
  const pose = o.pose || (m === "run" ? "fist" : m === "gun" ? "gun" : m === "walk" ? "fist" : "open");
  if (!o.onlyR) povArm(-1, L[0], L[1], o.poseL || pose, o);
  povArm(1, R[0], R[1], o.poseR || pose, o);
  return { L, R };
}
// ===== Hintergründe (Weltkoordinaten: Boden-/Wandkante bei y = 0, Figuren stehen bei y 0…700) =====
function sky(top, bot, y0 = -3200, y1 = 0) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(-6000, y0 - 2000, 12000, y1 - y0 + 2000);
}
function cloud(x, y, s, col = "#f3efe6") { for (const [dx, dy, r] of [[-60, 10, 50], [0, -15, 65], [65, 8, 48], [20, 22, 50]]) flatEll(x + dx * s, y + dy * s, r * s, r * s * 0.8, col, 0.95); }
function ground(col, y0 = 0, lines = "#00000018") {
  ctx.fillStyle = col; ctx.fillRect(-6000, y0, 12000, 4000);
}
function windowBox(x, y, w, h, glass = "#8ea3ad", frame = "#efe8da") {
  rect(x - 8, y - 8, w + 16, h + 16, frame, { lw: 5 });
  rect(x, y, w, h, glass, { lw: 4.5, inner: () => { flat([[x + w * 0.15, y + h], [x + w * 0.55, y], [x + w * 0.75, y], [x + w * 0.35, y + h]], "#ffffff", 0.18); } });
  line([[x + w / 2, y], [x + w / 2, y + h]], { lw: 4 }); line([[x, y + h * 0.45], [x + w, y + h * 0.45]], { lw: 4 });
}
const FACADE = ["#dcbfa6", "#c9c3a6", "#aab8a2", "#cfa9a2", "#b9c4c9", "#e1d0ae", "#c7b39c", "#b7a9bf"];
const SHOPS = ["CAFÉ", "SCHUHE", "BÄCKEREI", "BLUMEN", "BUCHLADEN", "DÖNER", "OPTIKER", "MODE"];
function building(i, x, w, h, sign) {
  const col = FACADE[i % FACADE.length];
  rect(x, -h, w, h, col, { lw: 6, inner: () => { flat([[x + w * 0.7, -h], [x + w, -h], [x + w, 0], [x + w * 0.7, 0]], "#000", 0.07); } });
  shape([[x - 20, -h], [x + w / 2, -h - 90 - (i % 3) * 30], [x + w + 20, -h]], shade(col, 0.75), { lw: 6 }); // Giebel
  const rows = Math.floor((h - 420) / 230);
  for (let r = 0; r < rows; r++) for (let c = 0; c < 2; c++) windowBox(x + 50 + c * (w - 100) / 2 + 10, -h + 120 + r * 230, (w - 100) / 2 - 40, 140);
  // Laden im Erdgeschoss
  rect(x + 30, -330, w - 60, 330, shade(col, 0.85), { lw: 5 });
  windowBox(x + 55, -250, w * 0.52, 200, "#7f97a2", "#3b1d16");
  rect(x + w * 0.66, -260, w * 0.26, 260, "#6b4a3a", { lw: 5 });
  const aw = ["#c45a4a", "#5a8a7a", "#d0a24a", "#6a7fb0"][i % 4];
  shape([[x + 20, -350], [x + w - 20, -350], [x + w + 10, -280], [x - 10, -280]], aw, { lw: 5.5, inner: () => { for (let k = 0; k < 12; k++) { const sx = x + k * w / 6; flat([[sx, -360], [sx + w / 12, -360], [sx + w / 12 + 8, -270], [sx + 8, -270]], "#f4efe4", 0.85); } } });
  if (sign) { rrect(x + w / 2 - 150, -440, 300, 72, 10, "#f4ecdc", { lw: 5 }); text(sign, x + w / 2, -404, 50, { fill: "#3b1d16", font: "PatrickHand" }); }
}
function lamp(x, y, h = 620) { rect(x - 9, y - h, 18, h, "#4a4440", { lw: 4.5 }); shape([[x - 40, y - h], [x + 40, y - h], [x + 24, y - h - 50], [x - 24, y - h - 50]], "#4a4440", { lw: 4.5 }); flatEll(x, y - h + 6, 26, 10, "#f6e7b8", 0.9); }
function bench(x, y, s = 1, col = "#9a6a4a") {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rect(-150, -150, 300, 26, col, { lw: 5 }); rect(-150, -110, 300, 26, col, { lw: 5 });
  rect(-160, -70, 320, 26, shade(col, 1.1), { lw: 5 }); rect(-140, -44, 16, 44, "#4a4440", { lw: 4 }); rect(124, -44, 16, 44, "#4a4440", { lw: 4 }); ctx.restore();
}
function tree(x, y, s = 1, col = "#8f9e5c") { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); tube([[0, 0], [0, -260]], 40, 30, "#7a5a40", { lw: 5 }); for (const [dx, dy, r] of [[-70, -300, 90], [60, -320, 95], [0, -400, 110], [-10, -280, 80]]) ell(dx, dy, r, r * 0.9, col, { lw: 5.5 }); flatEll(30, -360, 60, 40, "#000", 0.06); ctx.restore(); }
function planter(x, y) { rect(x - 70, y - 90, 140, 90, "#b8a48c", { lw: 5 }); for (let k = 0; k < 4; k++) ell(x - 45 + k * 30, y - 110 - (k % 2) * 20, 36, 30, "#7f9a58", { lw: 4.5 }); }
function pavement(col = "#c3b6a6") {
  ground(col, 0);
  ctx.strokeStyle = "#3b1d1630"; ctx.lineWidth = 3;
  for (let k = 0; k < 14; k++) { const y = 40 + k * k * 9 + k * 30; line([[-4000, y], [4000, y]], { lw: 3, stroke: "#3b1d1638", wob: 2 }); }
  for (let k = -20; k <= 20; k++) line([[k * 160, 0], [k * 260, 2200]], { lw: 3, stroke: "#3b1d1626", wob: 2 });
  line([[-4000, 0], [4000, 0]], { lw: 6 });
}
function bgStreet(o = {}) {
  sky(o.skyTop || "#b9cdd3", o.skyBot || "#e6e1d2", -2600, -600);
  cloud(-500, -1500, 1.4); cloud(420, -1750, 1.1); cloud(1500, -1450, 1.3); cloud(-1600, -1700, 1.2);
  const W0 = 460;
  for (let i = -6; i <= 6; i++) { const h = 1200 + (hash(i, 1, 3) * 400) | 0, sgn = o.signs?.[i] ?? SHOPS[(i + 60) % SHOPS.length]; building(i + 6, i * W0 - W0 / 2, W0 - 6, h, sgn); }
  pavement();
  for (let i = -5; i <= 5; i++) { if (i % 2 === 0) lamp(i * 460 + 230, 40); else planter(i * 460 + 230, 60); }
}
function bgBath(o = {}) {
  ctx.fillStyle = "#cfded6"; ctx.fillRect(-3000, -3000, 6000, 3200);
  for (let x = -1500; x < 1500; x += 120) line([[x, -2400], [x, 0]], { lw: 3, stroke: "#3b1d1630", wob: 1.5 });
  for (let y = -2400; y < 0; y += 120) line([[-1500, y], [1500, y]], { lw: 3, stroke: "#3b1d1630", wob: 1.5 });
  ground("#a59a8c", 0);
  // Waschbecken + Schrank
  rect(-330, -420, 660, 420, "#e9e2d4", { lw: 6 }); rect(-310, -400, 300, 380, "#d8cfbe", { lw: 5 }); rect(10, -400, 300, 380, "#d8cfbe", { lw: 5 });
  shape([[-380, -470], [380, -470], [350, -410], [-350, -410]], "#f6f3ec", { lw: 6 }); ell(0, -455, 150, 22, "#c9d4d6", { lw: 5 });
  rect(-14, -560, 28, 90, "#bfc7c9", { lw: 5 }); rect(-14, -560, 70, 22, "#bfc7c9", { lw: 5 });
  rect(240, -560, 60, 90, "#d77a6a", { lw: 5 });
  // Spiegel
  const mw = 520, mh = 620, mx = -mw / 2, my = -1260;
  rrect(mx - 26, my - 26, mw + 52, mh + 52, 30, "#b88a5a", { lw: 6 });
  rrect(mx, my, mw, mh, 18, "#b7cfd4", { lw: 5, inner: () => {
    ctx.fillStyle = "#a9c3c9"; ctx.fillRect(mx, my, mw, mh);
    for (let x = mx - 40; x < mx + mw; x += 120) line([[x + 40, my], [x + 40, my + mh]], { lw: 3, stroke: "#3b1d1622" });
    rect(mx + 360, my + 160, 140, 260, "#c4b49a", { lw: 4 }); // Tür im Spiegel
    if (o.mirror) o.mirror();
    flat([[mx + 60, my + mh], [mx + 250, my], [mx + 330, my], [mx + 140, my + mh]], "#fff", 0.16);
  } });
  // Handtuch
  rect(520, -1000, 22, 22, "#4a4440", { lw: 4 }); shape([[470, -990], [600, -990], [610, -640], [460, -650]], "#d98a5a", { lw: 5.5 });
}
function bgBedroom(o = {}) {
  ctx.fillStyle = "#dbc6a6"; ctx.fillRect(-3000, -3000, 6000, 3200);
  flat([[-3000, -380], [3000, -380], [3000, 0], [-3000, 0]], "#000", 0.06);
  ground("#a8876a", 0);
  windowBox(-760, -1450, 420, 560, "#f2e6b8", "#f4efe4");
  flat([[-760, -890], [-340, -890], [-100, 200], [-1000, 200]], "#fff4c8", 0.25);
  rect(160, -1380, 300, 380, "#d36b4a", { lw: 5 }); text("ROCK", 310, -1190, 90, { fill: "#f4ecdc" });
  // Bett
  rect(-620, -600, 70, 600, "#8a5a3a", { lw: 6 }); rect(200, -380, 60, 380, "#8a5a3a", { lw: 6 });
  rect(-560, -330, 780, 170, "#efe8da", { lw: 6 });
  // Nachttisch + Wecker
  rect(290, -320, 220, 320, "#9a6a4a", { lw: 6 });
  const sh = o.ring ? Math.sin(TNOW * 60) * 6 : 0;
  ctx.save(); ctx.translate(400 + sh, -330); ell(0, -60, 62, 60, "#d8584a", { lw: 6 }); ell(0, -60, 46, 44, "#f6f1e6", { lw: 4.5 });
  line([[0, -60], [0, -92]], { lw: 5 }); line([[0, -60], [22, -60]], { lw: 5 }); ell(-40, -118, 20, 16, "#d8b04a", { lw: 4.5 }); ell(40, -118, 20, 16, "#d8b04a", { lw: 4.5 });
  if (o.ring) { for (const s of [-1, 1]) { line([[s * 80, -110], [s * 110, -130]], { lw: 5 }); line([[s * 86, -80], [s * 122, -84]], { lw: 5 }); } }
  ctx.restore();
}
function bgPark(o = {}) {
  const ev = o.evening;
  sky(ev ? "#6f5a8a" : "#b6cfd8", ev ? "#f0a56a" : "#e8e3cf", -2600, -500);
  if (ev) flatEll(500, -700, 170, 170, "#f7d27a", 0.95);
  cloud(-400, -1600, 1.3, ev ? "#e6a2a0" : "#f3efe6"); cloud(700, -1400, 1, ev ? "#e6a2a0" : "#f3efe6");
  for (let i = -8; i <= 8; i++) ell(i * 260, -560 - hash(i, 2, 2) * 80, 200, 170, ev ? "#6d6e58" : "#8fa266", { lw: 5.5 });
  ground(ev ? "#8b8a5e" : "#a8b676", -500);
  line([[-5000, -500], [5000, -500]], { lw: 5 });
  shape([[-5000, -120], [5000, -120], [5000, 160], [-5000, 160]], ev ? "#c7a888" : "#dccaa4", { lw: 5 });
  for (let i = -6; i <= 6; i++) { tree(i * 700 + 200, -260, 1.1, ev ? "#6f7a52" : "#8f9e5c"); }
  for (let i = -4; i <= 4; i++) lamp(i * 900 - 300, -140, 700);
  if (ev) { ctx.fillStyle = "#f0a56a"; ctx.globalAlpha = 0.12; ctx.fillRect(-6000, -4000, 12000, 8000); ctx.globalAlpha = 1; }
}
function bgHall(o = {}) {
  ctx.fillStyle = "#ded4bd"; ctx.fillRect(-4000, -3000, 8000, 3200);
  rect(-4000, -1500, 8000, 40, "#b5a78c", { lw: 5 });
  for (let i = -14; i <= 14; i++) {
    const x = i * 150, col = ["#7f97a8", "#8ea6a0", "#a88f86"][Math.abs(i) % 3] ;
    rect(x - 72, -1180, 144, 1180, o.lockerCol || "#7f97a8", { lw: 5.5, inner: () => { for (let k = 0; k < 4; k++) line([[x - 40, -1120 + k * 16], [x + 40, -1120 + k * 16]], { lw: 3.5 }); } });
    rect(x + 36, -640, 14, 60, "#cfd4d2", { lw: 3.5 });
  }
  rect(-3800, -1450, 600, 240, "#f4ecdc", { lw: 5 });
  rrect(500, -1440, 360, 210, 10, "#e8c87a", { lw: 5 }); text("SCHULFEST!", 680, -1335, 62);
  rrect(-560, -1440, 300, 210, 10, "#c9a2b8", { lw: 5 }); text("MATHE-AG", -410, -1335, 54);
  ground("#b9a88f", 0);
  for (let k = 0; k < 8; k++) line([[-4000, 60 + k * k * 18], [4000, 60 + k * k * 18]], { lw: 3, stroke: "#3b1d1628", wob: 2 });
  line([[-4000, 0], [4000, 0]], { lw: 6 });
  if (o.clock) { ell(o.clock, -1620, 70, 70, "#f6f1e6", { lw: 6 }); line([[o.clock, -1620], [o.clock, -1670]], { lw: 6 }); line([[o.clock, -1620], [o.clock + 36, -1620]], { lw: 6 }); }
}
function bgRoom(o = {}) {
  ctx.fillStyle = "#e2cfa8"; ctx.fillRect(-3000, -3000, 6000, 3200);
  windowBox(-700, -1500, 380, 460, "#bcd7e0", "#f4efe4");
  rect(250, -1550, 420, 80, "#9a6a4a", { lw: 5 }); for (let k = 0; k < 6; k++) rect(270 + k * 62, -1700, 50, 150, ["#c45a4a", "#5a8a7a", "#d0a24a", "#6a7fb0", "#8a6a9a", "#7a9a5a"][k], { lw: 4.5 });
  ground("#b0916e", 0);
  rect(-640, -560, 1280, 60, "#a8784e", { lw: 6 }); rect(-600, -500, 60, 500, "#8a5a3a", { lw: 5 }); rect(540, -500, 60, 500, "#8a5a3a", { lw: 5 });
  shape([[380, -560], [430, -760], [470, -760], [450, -560]], "#4a4440", { lw: 5 }); shape([[360, -760], [540, -760], [500, -840], [400, -840]], "#d8b04a", { lw: 5 });
}
function bgTrack(o = {}) {
  sky("#b6cfd8", "#e8e3cf", -2600, -900);
  rect(-5000, -1200, 10000, 450, "#9aa0a8", { lw: 6 });
  for (let i = 0; i < 160; i++) { const x = -3000 + (i % 80) * 75 + (i > 79 ? 37 : 0), y = -1120 + (i > 79 ? 160 : 40); const c = ["#c45a4a", "#5a8a7a", "#d0a24a", "#6a7fb0", "#f4ecdc"][i % 5]; ell(x, y + Math.sin(TNOW * 8 + i) * (o.cheer ? 10 : 2), 26, 28, c, { lw: 3.5 }); }
  ground("#c4705a", -750);
  for (let k = 0; k < 7; k++) line([[-5000, -650 + k * 150], [5000, -650 + k * 150]], { lw: 5, stroke: "#f4efe4" });
  if (o.finish !== undefined) { rect(o.finish - 10, -1200, 20, 500, "#f4efe4", { lw: 4 }); rect(o.finish - 200, -1260, 400, 90, "#f4ecdc", { lw: 5 }); text("ZIEL", o.finish, -1215, 64); for (let k = 0; k < 10; k++) rect(o.finish - 30 + (k % 2) * 30, -750 + k * 90, 30, 90, k % 2 ? "#2a2a2a" : "#f4efe4", { lw: 0 }); }
}
function bgShop(o = {}) {
  ctx.fillStyle = "#e6dfcf"; ctx.fillRect(-4000, -3000, 8000, 3200);
  rrect(-420, -1720, 840, 140, 16, "#c45a4a", { lw: 6 }); text("SUPERMARKT", 0, -1650, 92, { fill: "#f4ecdc" });
  const gone = o.gone || 0;
  for (let s = -3; s <= 3; s++) {
    const x = s * 560;
    rect(x - 250, -1320, 500, 1320, "#b8a78e", { lw: 6 });
    for (let r = 0; r < 5; r++) {
      const y = -1250 + r * 250; rect(x - 240, y + 190, 480, 26, "#8f7a62", { lw: 4.5 });
      for (let k = 0; k < 8; k++) { if (hash(s, r * 8 + k, 5) < gone) continue; const c = ["#d0584a", "#e3b34a", "#5a8a7a", "#6a7fb0", "#f2efe6", "#9a6a9a"][(s * 7 + r * 3 + k) % 6]; rrect(x - 228 + k * 58, y + 70 + (k % 3) * 12, 50, 120 - (k % 3) * 12, 6, c, { lw: 3.5 }); }
    }
  }
  ground("#d7d0c2", 0);
  for (let k = -20; k <= 20; k++) line([[k * 200, 0], [k * 320, 2200]], { lw: 3, stroke: "#3b1d1624", wob: 1.5 });
  for (let k = 0; k < 10; k++) line([[-4000, 50 + k * k * 14], [4000, 50 + k * k * 14]], { lw: 3, stroke: "#3b1d1624", wob: 1.5 });
  line([[-4000, 0], [4000, 0]], { lw: 6 });
}
// ===== Effekte =====
function speedLines(t, cx, cy, n = 26, col = "#f6f1e6", a = 0.8, horiz = false) {
  screen(); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const r = hash(i, Math.floor(t * 20), 9);
    if (horiz) { const y = hash(i, 3, Math.floor(t * 20)) * H, x = hash(i, 4, Math.floor(t * 20)) * W; ctx.lineWidth = 4 + r * 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 200 + r * 300, y); ctx.stroke(); continue; }
    const an = (i / n) * Math.PI * 2 + r * 0.3, r0 = 520 + r * 300, r1 = r0 + 220 + r * 360;
    ctx.lineWidth = 5 + r * 10; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0); ctx.lineTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); ctx.stroke();
  }
  ctx.restore();
}
function dust(x, y, s, a) { if (a <= 0) return; for (let k = 0; k < 6; k++) { const ang = k * 1.05, r = 60 * s; ell(x + Math.cos(ang) * r * 1.4, y + Math.sin(ang) * r * 0.4 - 30 * s, 50 * s * (0.8 + hash(k, 1, 1) * 0.5), 42 * s, "#e9dfcf", { lw: 4.5, alpha: a }); } }
function thought(x, y, w, h, str, size, a = 1, tail = [0, 1]) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= a;
  const pts = []; const n = 14;
  for (let i = 0; i < n; i++) { const an = (i / n) * Math.PI * 2; for (let j = 0; j < 4; j++) { const b = an + (j / 4) * (Math.PI * 2 / n), k = 1 + 0.12 * Math.sin(j / 3 * Math.PI); pts.push([x + Math.cos(b) * w / 2 * k, y + Math.sin(b) * h / 2 * k]); } }
  shape(pts, "#fbf8f2", { lw: 6 });
  ell(x + tail[0] * w * 0.3, y + h * 0.62, 26, 20, "#fbf8f2", { lw: 5 }); ell(x + tail[0] * w * 0.45, y + h * 0.82, 14, 11, "#fbf8f2", { lw: 4.5 });
  if (str) { const lines = str.split("\n"); lines.forEach((l, i) => text(l, x, y + (i - (lines.length - 1) / 2) * size * 1.05, size, { fill: "#3b1d16" })); }
  ctx.restore();
}
function sparkles(x, y, r, t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 9; i++) { const an = i * 0.7 + t * 2, rr = r * (0.4 + hash(i, 2, 2) * 0.8), px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr * 1.2, s = 10 + 14 * Math.abs(Math.sin(t * 6 + i));
    shape([[px, py - s], [px + s * 0.25, py - s * 0.25], [px + s, py], [px + s * 0.25, py + s * 0.25], [px, py + s], [px - s * 0.25, py + s * 0.25], [px - s, py], [px - s * 0.25, py - s * 0.25]], "#fff6c4", { lw: 3.5, wob: 0.6 }); }
  ctx.restore();
}
function nameTag(name, power, col, lt) { // Namensschild, gezeichnet
  if (lt < 0 || lt > 2.6) return;
  screen(); const u = back(clamp(lt / 0.35)), out = ramp(lt, 2.2, 2.6);
  ctx.save(); ctx.translate(540 + (1 - u) * -900 + out * 900, 330); ctx.rotate(-0.04);
  rrect(-300, -95, 600, 190, 22, "#fbf3e3", { lw: 7 }); rrect(-300, -95, 600, 70, 22, col, { lw: 7 });
  text(name, 0, -58, 64, { font: "Nunito", weight: "900", fill: "#fbf3e3" }); text(power, 0, 36, 64, { fill: "#3b1d16" });
  ctx.restore();
}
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
