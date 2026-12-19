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
let BASE = [1, 0, 0, 1, 0, 0]; // Beat-Kamera als Vektor-Transform (scharf statt Bild hochskalieren)
function applyCam() { ctx.setTransform(...BASE); ctx.translate(W / 2, H / 2); ctx.rotate(cam.r); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y); }
const screen = () => ctx.setTransform(...BASE);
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
    const gl = sp.glove && side < 0; hand(A.w[0], A.w[1], A.ang, h || "open", gl ? "#f4f4f8" : sp.skin, -side, gl ? 1 : c.vis);
    if (gl) glitter(A.w[0], A.w[1] + 14, 22, 6, 3);
    if (sp.glitter && sp.topStyle !== "tee") for (let k = 1; k < 4; k++) glitter(lerp(A.j[0], A.e[0], k / 3), lerp(A.j[1], A.e[1], k / 3), 22, 3, k);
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
    if (sp.socks) tube([[lerp(L.k[0], L.f[0], 0.72), lerp(L.k[1], L.f[1], 0.72)], L.f], 44, 40, "#fbfbfb", { lw: 5 });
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
  if (sp.glitter) { shape([R(-16 + c.turn * 8, -440), R(16 + c.turn * 8, -440), R(10, -300), R(-10, -300)], "#f4f2ee", { lw: 4 }); for (let k = 0; k < 18; k++) { const p = R((hash(k, 3, 9) - 0.5) * 2 * (hw + 6), -250 - hash(k, 4, 9) * 180); glitter(p[0], p[1], 10, 1, k); } }
  if (sp.chain) { const n = R(c.turn * 8, -436); ctx.save(); ctx.strokeStyle = "#d9dde3"; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(n[0], n[1] - 6, 34 * bw, 46, 0, 0.15, Math.PI - 0.15); ctx.stroke(); ctx.restore(); ell(n[0], n[1] + 42, 7, 8, "#c9ced6", { lw: 3 }); ell(n[0], n[1] + 34, 5, 3, "#c9ced6", { lw: 2.5 }); }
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
  if (c.extra) c.extra(R, AL, AR, hx, hy);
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
    ctx.fillStyle = sp.iris || IRIS; ctx.beginPath(); ctx.arc(ix, iy, 10.5 * c.pupil, 0, 7); ctx.fill();
    ctx.fillStyle = "#1c1210"; ctx.beginPath(); ctx.arc(ix, iy, 5.2 * c.pupil, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ix + 3, iy - 4, 2.6, 0, 7); ctx.fill(); ctx.restore();
    if (sp.lash) line([[x + sd * 14, ey - 18 * es * op], [x + sd * 24, ey - 26 * es * op]], { lw: 4.5 });
    // Brauen: brow > 0 wütend (innen runter), < 0 traurig/besorgt
    const by = ey - 30 * es - c.browUp * 10;
    line([[x - sd * 17, by + c.brow * 9 * 1], [x + sd * 17, by - c.brow * 7 - Math.abs(c.brow) * 0]].map((p) => p), { lw: sp.thickBrow ? 13 : 8, stroke: shade(sp.hair, 0.8) });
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
  if (sp.brush) rect(mx - 13, my - 25, 26, 15, shade(sp.hair, 0.8), { lw: 3.5 });
  if (sp.stache) shape([[mx - 26, my - 14], [mx, my - 20], [mx + 26, my - 14], [mx + 18, my - 6], [mx, my - 10], [mx - 18, my - 6]], shade(sp.hair, 0.85), { lw: 4.5 });
  if (sp.goatee) { line([[mx - 24, my - 15], [mx, my - 19], [mx + 24, my - 15]], { lw: 6, stroke: shade(sp.hair, 1.2) }); flatEll(mx, my + 30 + mo * 26, 13, 7, shade(sp.hair, 1.3), 0.8); }
  if (sp.lips && mo < 0.07) line([[mx - 14 * mw, my - smv * 7], [mx, my + smv * 6], [mx + 14 * mw, my - smv * 7]], { lw: 4, stroke: "#b8484f" });
  if (c.blue > 0) { flatEll(tr * 6, 10, hw * 0.95, hh * 0.95, "#9fb6d0", c.blue * 0.28); flatEll(mx, my + 2, 26 * mw, 11, "#4f6fc4", c.blue * 0.9); }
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
  } else if (sp.style === "sidepart") {
    flatEll(o - hw + 4, -hh * 0.45, 10, hh * 0.35, H, 0.25); flatEll(o + hw - 4, -hh * 0.45, 10, hh * 0.35, H, 0.25);
    shape([[o - hw + 2, -hh * 0.6], [o - hw * 0.65, -hh - 8], [o + hw * 0.5, -hh - 12], [o + hw + 2, -hh * 0.62], [o + hw * 0.3, -hh * 0.72]], H, { lw: 6 });
    shape([[o + hw * 0.32, -hh - 8], [o - hw * 0.2, -hh * 0.75], [o - hw * 0.62, -hh * 0.32], [o - hw * 0.4, -hh * 0.3], [o - hw * 0.05, -hh * 0.58], [o + hw * 0.4, -hh * 0.7]], shade(H, 1.1), { lw: 5 });
  } else if (sp.style === "curly") {
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; ell(o + Math.cos(a) * (hw + 4), -30 + Math.sin(a) * (hh * 0.85), 30, 28, H, { lw: 5.5 }); }
    ell(o, -hh + 10, hw * 0.8, 36, H, { lw: 0 });
  } else if (sp.style === "bun") {
    shape([[o - hw - 6, -6], [o - hw - 8, -50], [o - hw * 0.6, -hh - 6], [o + hw * 0.6, -hh - 6], [o + hw + 8, -50], [o + hw + 6, -6], [o + hw - 14, -46], [o, -58], [o - hw + 14, -46]], H, { lw: 6 });
  } else if (sp.style === "wet") {
    const wv = Math.sin(TNOW * 3) * 2;
    shape([[o - hw - 10, 6], [o - hw - 14, -50], [o - hw * 0.6, -hh - 14], [o + hw * 0.5, -hh - 16], [o + hw + 14, -50], [o + hw + 10, 6], [o + hw - 4, -30], [o + hw * 0.4, -54], [o, -50], [o - hw * 0.45, -56], [o - hw + 4, -30]], H, { lw: 6 });
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) ell(o + sd * (hw + 6 - k * 4), -6 + k * 16 - 30, 14, 12, H, { lw: 4 });
    const fr = [[-0.42, 1], [-0.1, -1], [0.2, 1], [0.48, -1]];
    ctx.save(); ctx.strokeStyle = H; ctx.lineCap = "round";
    for (const [fx, d] of fr) { const x0 = o + fx * hw; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x0, -64); ctx.bezierCurveTo(x0 + d * 14, -56, x0 - d * 10, -50 + wv, x0 + d * 6, -44 + wv); ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x0 + d * 11, -46 + wv, 5, 0.3, Math.PI * 1.4); ctx.stroke(); }
    ctx.restore();
    flatEll(o - hw * 0.3, -hh + 2, 22, 7, "#ffffff", 0.25); flatEll(o + hw * 0.25, -hh + 8, 14, 5, "#ffffff", 0.2);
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

// Glitzer: funkelnde Sternchen (n Stück im Radius r)
function glitter(x, y, r, n, seed) {
  for (let k = 0; k < n; k++) { const ph = (TNOW * 2.2 + hash(seed, k, 5)) % 1, a = Math.sin(ph * Math.PI); if (a < 0.15) continue;
    const px = x + (hash(seed, k, 6) - 0.5) * 2 * r, py = y + (hash(seed, k, 7) - 0.5) * 2 * r, z = 3 + a * 6;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(px, py - z); ctx.lineTo(px + z * 0.3, py); ctx.lineTo(px, py + z); ctx.lineTo(px - z * 0.3, py); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(px - z, py); ctx.lineTo(px, py + z * 0.3); ctx.lineTo(px + z, py); ctx.lineTo(px, py - z * 0.3); ctx.closePath(); ctx.fill(); ctx.restore(); }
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
// ===== Video 70: Kaugummi – Helfer =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); if ([...str].length > 3) size = Math.min(size, 80); ctx.font = `900 ${size}px ${font}`; { const w = ctx.measureText(str).width * 1.15; if (w > 880) size *= 880 / w; } ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const view = (x, y, z, shake = 0) => { setCam(x, y, z, 0, shake); applyCam(); };
const mixc = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(420, val.length * 48 + 110, lab.length * 21 + 80); rrect(-w / 2, -95, w, 190, 30, "#0a0c1aE0", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 88, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function emoji(ch, x, y, size, a = 1, rot = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px "Noto Color Emoji"`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ch, 0, 0); ctx.restore(); }
// Abo-Pause-Overlay
function aboCard(t, t0) { screen(); const a = pop(t, t0 + 0.4), b = pop(t, t0 + 0.8); ctx.save(); ctx.translate(540, 1500); ctx.scale(a, a); rrect(-360, -80, 720, 160, 40, "#e3262b", { lw: 8 }); text("🔔 ABONNIEREN", 0, 4, 76, { font: "Nunito", weight: "900", fill: "#fff" }); ctx.restore();
  ctx.save(); ctx.translate(540, 1690); ctx.scale(b, b); rrect(-220, -70, 440, 140, 40, "#ffffff", { lw: 8 }); text("❤️ LIKE", 0, 4, 70, { font: "Nunito", weight: "900", fill: "#e3262b" }); ctx.restore(); }

// ===== Küche (Welt: Boden y=0) =====
CAST.ich = { ...CAST.max, top: "#3f86d8", topStyle: "hoodie", pattern: null, pants: "#3a4a6a" };
CAST.arzt = { ...CAST.lehrer, top: "#f4f6f8", topStyle: "jacket" };
CAST.laeufer = { ...CAST.tim, top: "#f2c94a", topStyle: "tee", pants: "#2a3a5a" };
function kitchen(t) { ctx.fillStyle = "#bfe3f5"; ctx.fillRect(-3000, -3000, 6000, 3200);
  for (let x = -1500; x < 1500; x += 110) for (let y = -1100; y < -600; y += 110) rect(x + 4, y + 4, 102, 102, (Math.floor(x / 110) + Math.floor(y / 110)) % 2 ? "#e9f6fb" : "#d6eef8", { lw: 2.5 });
  windowBox(-640, -1650, 420, 480, "#9fd8f0", "#ffffff"); ell(-430, -1560, 60, 60, "#ffe27a", { lw: 0 }); cloud(-520, -1400, 0.5, "#ffffff");
  rrect(380, -1500, 340, 1500, 30, "#f4f7fa", { lw: 6 }); line([[400, -900], [700, -900]], { lw: 5 }); rect(660, -1250, 20, 160, "#9aa6b2", { lw: 3 }); rect(660, -820, 20, 160, "#9aa6b2", { lw: 3 });
  ground("#e8c99a", 0); }
function table(x, w = 900) { rect(x - w / 2, -340, w, 44, "#b8784a", { lw: 6 }); rect(x - w / 2 + 30, -296, 40, 296, "#9a6038", { lw: 5 }); rect(x + w / 2 - 70, -296, 40, 296, "#9a6038", { lw: 5 }); }
function bottle(x, y, s = 1, lvl = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(-42, -230, 84, 230, 26, "#dff3ff", { lw: 5 }); ctx.save(); ctx.beginPath(); ctx.rect(-40, -230 * lvl, 80, 230 * lvl); ctx.clip(); rrect(-40, -228, 80, 226, 24, "#5ab8f0", { lw: 0 }); ctx.restore();
  rect(-44, -150, 88, 56, "#3a8ad8", { lw: 4 }); text("💧", 0, -122, 34, {}); rect(-18, -268, 36, 40, "#2a6ab8", { lw: 4 }); ctx.restore(); }
function glass(x, y, s = 1, lvl = 0.7) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape([[-50, -140], [50, -140], [40, 0], [-40, 0]], "#e8f6ff", { lw: 5 });
  ctx.save(); ctx.beginPath(); ctx.rect(-60, -140 * lvl, 120, 140 * lvl); ctx.clip(); shape([[-48, -138], [48, -138], [39, -2], [-39, -2]], "#5ab8f0", { lw: 0 }); ctx.restore(); ctx.restore(); }
// Kind; o.drink 0..1 = Flasche am Mund, o.dizzy = Schwindel
function kid(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0.25, blinkSeed: 3, look: o.look || [0.2, 0], smile: o.smile ?? 0.4, brow: o.brow || 0, browUp: o.browUp || 0, open: o.open ?? 1, mo: o.mo || 0, teeth: o.teeth || 0, sweat: o.sweat || 0, blush: o.blush || 0 });
  idle(c, t, 3); if (o.drink) { const d = o.drink; c.armR = { a: lerp(0.3, 2.3, d), b: lerp(0.2, 1.9, d), h: "fist" }; c.tilt -= 0.25 * d; c.look = [0.3, -0.6 * d]; c.mo = 0.5; }
  if (o.dizzy) { c.tilt += Math.sin(t * 5) * 0.12 * o.dizzy; c.lean += Math.sin(t * 3.3) * 0.08 * o.dizzy; }
  if (o.pose) o.pose(c);
  c.extra = (R, AL, AR, hx, hy) => { if (o.drink || o.hold) bottle(AR.w[0], AR.w[1] + 40, 0.55, o.lvl ?? 0.6, o.drink ? lerp(0, 2.3, o.drink) : 0);
    if (o.dizzy) for (let k = 0; k < 3; k++) { const a = t * 4 + k * 2.1; emoji("💫", hx + Math.cos(a) * 150, hy - 150 + Math.sin(a) * 40, 60, o.dizzy); }
    if (o.green) { ctx.save(); ctx.globalAlpha = 0.35 * o.green; ell(hx, hy + 10, 95, 105, "#7ac85a", { lw: 0 }); ctx.restore(); }
    if (o.lamp) { const on = Math.sin(t * 14) > 0; ell(hx, hy - 175, 34, 34, on ? "#ff4a3a" : "#7a2a2a", { lw: 5 }); if (on) { ctx.save(); ctx.globalAlpha = 0.35; ell(hx, hy - 175, 70, 70, "#ff4a3a", { lw: 0 }); ctx.restore(); } }
    if (o.pulse) { const p = 0.5 + 0.5 * Math.sin(t * 12); ctx.save(); ctx.globalAlpha = o.pulse * p; for (const d of [-1, 1]) line([[hx + d * 110, hy - 120], [hx + d * 160, hy - 160]], { lw: 10, stroke: "#ff3a3a" }); ctx.restore(); } if (o.extra) o.extra(R, AL, AR, hx, hy); };
  drawChar(c, CAST.ich); return c; }

// ===== Körper-Innenwelt (Bildschirmraum) =====
function kidney(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 6); ctx.scale(s * (o.flip ? -1 : 1), s);
  shape([[-60, -150], [40, -160], [100, -90], [95, 40], [50, 150], [-50, 150], [-100, 60], [-40, 10], [-40, -30], [-100, -70]], "#c8504a", { lw: 7 });
  ctx.scale(o.flip ? -1 : 1, 1); const sw = o.sweat || 0;
  for (const d of [-1, 1]) { ell(d * 30, -40, 20, 24, "#fff", { lw: 4 }); ell(d * 30 + 4, -36, 9, 11, "#1a0f10", { lw: 0 }); line([[d * 50, -80 - sw * 10], [d * 12, -72 + sw * 12 * (d)]], { lw: 5 }); }
  if (sw > 0.3) line([[-25, 30], [0, 18], [25, 30]], { lw: 6 }); else line([[-25, 20], [0, 36], [25, 20]], { lw: 6 });
  if (sw > 0) for (let k = 0; k < 3; k++) { const u = (t * 1.5 + k / 3) % 1; ell(70 + k * 10, -110 + u * 120, 10, 14, "#8fd8ff", { lw: 3 }); }
  ctx.restore(); }
function blood(t, dil = 0) { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc("#b8323a", "#d88a96", dil)); g.addColorStop(1, mixc("#7a1a24", "#b8687a", dil)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let k = 0; k < 18; k++) { const x = ((hash(k, 1) * W + t * (120 + hash(k, 2) * 160)) % (W + 300)) - 150, y = hash(k, 3) * H; ctx.save(); ctx.globalAlpha = 0.85; ell(x, y, 70, 30, "#e2464e", { lw: 5, rot: hash(k, 4) * 3 }); ell(x, y, 34, 12, "#b8323a", { lw: 0, rot: hash(k, 4) * 3 }); ctx.restore(); } }
function salt(x, y, s, sad = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.15); rrect(-50, -50, 100, 100, 14, "#ffffff", { lw: 6 });
  ell(-18, -10, 8, 10, "#1a0f10", { lw: 0 }); ell(18, -10, 8, 10, "#1a0f10", { lw: 0 }); if (sad) line([[-16, 28], [0, 18], [16, 28]], { lw: 5 }); else line([[-16, 18], [0, 28], [16, 18]], { lw: 5 }); ctx.restore(); }
function drop(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape([[0, -60], [30, -10], [34, 20], [0, 45], [-34, 20], [-30, -10]], "#6ac4f4", { lw: 5 }); ell(-10, 0, 8, 14, "#ffffff", { lw: 0 }); ctx.restore(); }
function cell(x, y, r, t, o = {}) { ctx.save(); ctx.translate(x, y); const w = 1 + 0.03 * Math.sin(t * 4 + x);
  ell(0, 0, r * w, r / w, o.col || "#f2a0b4", { lw: 7 }); ell(r * 0.25, -r * 0.2, r * 0.28, r * 0.26, "#c8607a", { lw: 4 });
  for (const d of [-1, 1]) { ell(d * r * 0.25 - r * 0.1, r * 0.1, 12, 15, "#1a0f10", { lw: 0 }); } if (o.worried) ell(-r * 0.1, r * 0.4, 14, 10, "#1a0f10", { lw: 0 }); else line([[-r * 0.3, r * 0.35], [-r * 0.1, r * 0.45], [r * 0.1, r * 0.35]], { lw: 5 });
  ctx.restore(); }
function brain(x, y, s, t, o = {}) { const sw = o.swell || 0; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 330, 290, "#f2ead8", { lw: 10 }); ell(0, 0, 300, 262, "#e0d4bc", { lw: 0 });
  const k = 0.72 + 0.28 * sw + (sw > 0.6 ? 0.015 * Math.sin(t * 20) : 0); ctx.save(); ctx.scale(k * 1.05, k);
  ell(0, 0, 280, 240, "#f4a0b0", { lw: 7 }); line([[0, -240], [0, 240]], { lw: 6 });
  for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 120 + (i % 3) * 40; line([[Math.cos(a) * r, Math.sin(a) * r * 0.8], [Math.cos(a + 0.4) * (r - 50), Math.sin(a + 0.4) * (r - 50) * 0.8], [Math.cos(a + 0.8) * r, Math.sin(a + 0.8) * r * 0.8]], { lw: 5, stroke: "#c8607a" }); }
  for (const d of [-1, 1]) { ell(d * 80, -20, 30, 36, "#fff", { lw: 5 }); ell(d * 80, -14, 14, 18, "#1a0f10", { lw: 0 }); line([[d * 120, -80 - sw * 20], [d * 45, -70 + sw * 15]], { lw: 6 }); }
  if (sw > 0.5) ell(0, 90, 30, 24, "#1a0f10", { lw: 0 }); else line([[-40, 80], [0, 100], [40, 80]], { lw: 6 }); ctx.restore();
  if (sw > 0.85) { ctx.save(); ctx.globalAlpha = 0.6; for (const d of [-1, 1]) line([[d * 300, -80], [d * 340, -130]], { lw: 8, stroke: "#ff3a3a" }); ctx.restore(); }
  ctx.restore(); }


// ===== Röntgen-Körper (Bildschirmraum) =====
const XR = { bg: "#071a2e", line: "#7fe8ff", fill: "rgba(127,232,255,0.10)", bone: "rgba(220,240,255,0.55)" };
// Weg des Kaugummis: Mund → Speiseröhre → Magen → Dünndarm (Knäuel) → Dickdarm → raus
const GUM = (() => { const P = [[540, 330], [540, 520], [545, 760], [560, 880], [640, 960], [700, 1000], [600, 1070], [540, 1110]];
  for (let k = 0; k <= 60; k++) { const a = k / 60 * 6.28 * 3.2, r = 30 + k * 2.2; P.push([540 + Math.cos(a) * r, 1280 + Math.sin(a) * r * 0.75]); }
  P.push([760, 1500], [780, 1300], [770, 1080], [540, 1050], [310, 1080], [300, 1300], [320, 1500], [480, 1560], [540, 1680], [540, 1800]); return P; })();
const GLEN = (() => { const L = [0]; for (let i = 1; i < GUM.length; i++) L.push(L[i - 1] + Math.hypot(GUM[i][0] - GUM[i - 1][0], GUM[i][1] - GUM[i - 1][1])); return L; })();
const gumAt = (u) => { const d = clamp(u) * GLEN[GLEN.length - 1]; let i = 1; while (i < GLEN.length - 1 && GLEN[i] < d) i++; const f = (d - GLEN[i - 1]) / (GLEN[i] - GLEN[i - 1] || 1); return [lerp(GUM[i - 1][0], GUM[i][0], f), lerp(GUM[i - 1][1], GUM[i][1], f)]; };
// Wegmarken (Anteil am Pfad)
const U = { mund: 0, roehre: 0.06, magen: 0.11, ausgang: 0.135, duenn: 0.15, dick: 0.80, raus: 1 };
(() => { const near = (x, y) => { let best = 0, bd = 1e9; for (let i = 0; i < GUM.length; i++) { const d = Math.hypot(GUM[i][0] - x, GUM[i][1] - y); if (d < bd) { bd = d; best = i; } } return GLEN[best] / GLEN[GLEN.length - 1]; };
  U.roehre = near(540, 520); U.magen = near(640, 960); U.ausgang = near(540, 1110); U.duenn = near(570, 1280); U.dick = near(760, 1500); U.after = near(310, 1080); U.raus = near(540, 1800); })();
function glow(fn, col = XR.line, blur = 18) { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = blur; fn(); ctx.restore(); }
function xstroke(pts, w = 6, col = XR.line, close = false) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (close) ctx.closePath(); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineJoin = ctx.lineCap = "round"; ctx.stroke(); }
function xray(t, o = {}) { screen(); ctx.fillStyle = XR.bg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.12; for (let x = 0; x < W; x += 60) xstroke([[x, 0], [x, H]], 1.5, "#4aa8d8"); for (let y = 0; y < H; y += 60) xstroke([[0, y], [W, y]], 1.5, "#4aa8d8"); ctx.restore();
  // Körperumriss
  glow(() => { ctx.beginPath(); ctx.ellipse(540, 220, 150, 175, 0, 0, 7); ctx.fillStyle = XR.fill; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = XR.line; ctx.stroke();
    xstroke([[470, 390], [470, 440], [250, 500], [190, 1100], [230, 1700], [850, 1700], [890, 1100], [830, 500], [610, 440], [610, 390]], 6); });
  // Knochen
  ctx.save(); ctx.globalAlpha = 0.5; for (let y = 470; y < 1650; y += 46) rrect(522, y, 36, 34, 8, XR.bone, { lw: 0 });
  for (let k = 0; k < 6; k++) { const y = 560 + k * 70; for (const d of [-1, 1]) xstroke([[540 + d * 30, y], [540 + d * 200, y + 30], [540 + d * 250, y + 90]], 14, XR.bone); }
  ell(540, 1600, 260, 90, "rgba(220,240,255,0.25)", { lw: 0 }); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.6; ell(490, 210, 36, 30, "#0a2440", { lw: 0 }); ell(590, 210, 36, 30, "#0a2440", { lw: 0 }); ctx.restore();
  // Organe
  const sq = o.knead ? 1 + 0.08 * Math.sin(t * 9) : 1, hi = o.hi || "";
  const org = (name, fn) => { ctx.save(); if (hi && hi !== name) ctx.globalAlpha = 0.35; glow(fn, hi === name ? "#ffe14a" : XR.line, hi === name ? 28 : 14); ctx.restore(); };
  org("roehre", () => { const wv = o.wave != null ? o.wave : -1; const L = []; for (let y = 330; y <= 900; y += 10) L.push(y); ctx.beginPath(); L.forEach((y, i) => { const b = wv >= 0 ? 14 * Math.exp(-((y - wv) ** 2) / 1500) : 0; ctx[i ? "lineTo" : "moveTo"](522 - b, y); }); ctx.lineWidth = 6; ctx.strokeStyle = XR.line; ctx.stroke(); ctx.beginPath(); L.forEach((y, i) => { const b = wv >= 0 ? 14 * Math.exp(-((y - wv) ** 2) / 1500) : 0; ctx[i ? "lineTo" : "moveTo"](558 + b, y); }); ctx.stroke(); });
  org("magen", () => { ctx.save(); ctx.translate(640, 980); ctx.scale(sq, 2 - sq); ctx.beginPath(); ctx.ellipse(0, 0, 150, 110, -0.4, 0, 7); ctx.fillStyle = o.acid ? "rgba(140,255,120,0.25)" : XR.fill; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = hi === "magen" ? "#ffe14a" : XR.line; ctx.stroke(); ctx.restore();
    if (o.acid) for (let k = 0; k < 7; k++) { const u = (t * 0.7 + k / 7) % 1; ell(560 + k * 26, 1060 - u * 140, 9, 9, "#9aff7a", { lw: 0 }); } });
  org("duenn", () => { const P = GUM.slice(8, 69); xstroke(P, 34, "rgba(127,232,255,0.16)"); xstroke(P, 4, hi === "duenn" ? "#ffe14a" : XR.line); });
  org("dick", () => { xstroke([[760, 1500], [780, 1300], [770, 1080], [540, 1050], [310, 1080], [300, 1300], [320, 1500], [480, 1560]], 60, "rgba(127,232,255,0.14)"); xstroke([[760, 1500], [780, 1300], [770, 1080], [540, 1050], [310, 1080], [300, 1300], [320, 1500], [480, 1560]], 5, hi === "dick" ? "#ffe14a" : XR.line); });
  if (o.scan != null) { const y = o.scan * H; ctx.save(); ctx.globalAlpha = 0.8; const g = ctx.createLinearGradient(0, y - 60, 0, y + 10); g.addColorStop(0, "rgba(127,232,255,0)"); g.addColorStop(1, "rgba(127,232,255,0.9)"); ctx.fillStyle = g; ctx.fillRect(0, y - 60, W, 70); ctx.restore(); } }
// Kaugummi als kleine rosa Figur
function gum(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.sx || 1), s * (o.sy || 1)); glow(() => {
  shape([[-50, -30], [-20, -48], [25, -44], [52, -18], [48, 24], [18, 46], [-26, 44], [-52, 14]], o.pale ? "#e8c8d4" : "#ff7ab8", { lw: 6 }); }, "#ff7ab8", o.glow ? 26 : 0);
  ell(-16, -8, 9, 11, "#fff", { lw: 3 }); ell(16, -8, 9, 11, "#fff", { lw: 3 }); ell(-15, -5, 4, 6, "#1a0f10", { lw: 0 }); ell(17, -5, 4, 6, "#1a0f10", { lw: 0 });
  if (o.scared) ell(0, 20, 10, 8, "#1a0f10", { lw: 0 }); else line([[-14, 16], [0, 24], [14, 16]], { lw: 4 }); ctx.restore(); }
function gumOnPath(t, u, s = 1, o = {}) { const [x, y] = gumAt(u); gum(x, y, s * 0.55, t, { glow: 1, ...o }); return [x, y]; }

const yawnPose = (u) => (c) => { c.mo = 1.25 * u; c.mw = 1 - 0.25 * u; c.open = lerp(1, 0.08, u); c.brow = -0.3 * u; c.smile = lerp(c.smile, -0.2, u); c.tilt -= 0.12 * u; c.hdy -= 10 * u;
  c.armL = { a: lerp(-0.15, -2.75, u), b: lerp(-0.1, -0.5, u), h: "fist" }; c.armR = { a: lerp(0.15, 2.75, u), b: lerp(0.1, 0.5, u), h: "fist" }; };
// Gähn-Verlauf: 0 → 1 → 0 über d Sekunden ab t0
const yawnU = (t, t0, d = 1.6) => { const u = clamp((t - t0) / d); return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI) ** 0.7; };
function person(t, x, cast, o = {}) { const c = pose({ x, y: o.y || 0, s: o.s || 1, turn: o.turn ?? 0, blinkSeed: o.seed || 5, look: o.look || [0, 0.1], smile: o.smile ?? 0.4 }); idle(c, t, o.seed || 5); if (o.yawn) yawnPose(o.yawn)(c); if (o.pose) o.pose(c); drawChar(c, cast); return c; }
// ===== Gruppenchat =====
const FR8 = [["Mia", "#ff7a9a"], ["Ben", "#3a8ae8"], ["Tim", "#e89a1a"], ["Lea", "#3aa85a"], ["Jonas", "#9a6aef"], ["Emma", "#e8603a"], ["Paul", "#1aa89a"]];
const LUK = "#7a7a8a";
function softBg(t, top = "#ffd9a8", bot = "#ff9a8a") { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { ctx.save(); ctx.globalAlpha = 0.18; ell(hash(i, 1) * W, (hash(i, 2) * H + t * 20 * (0.5 + hash(i, 3))) % H, 60 + 80 * hash(i, 4), 60 + 80 * hash(i, 4), "#ffffff", { lw: 0 }); ctx.restore(); } }
function ava(x, y, r, col, ch) { ell(x, y, r, r, col, { lw: 4 }); text(ch, x, y + 2, r * 1.1, { font: "Nunito", weight: 900, fill: "#ffffff" }); }
// Handy im Bildschirmraum; draw() zeichnet in lokalen Koordinaten (Display: x -270..270, y -440..500)
function phone(x, y, s, draw, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
  rrect(-300, -580, 600, 1160, 80, "#1c1c26", { lw: 9 }); rrect(-272, -548, 544, 1100, 56, o.scr || "#efe7dd", { lw: 0 });
  ctx.save(); ctx.beginPath(); ctx.roundRect(-272, -548, 544, 1100, 56); ctx.clip(); if (draw) draw();
  if (o.title !== undefined) { rect(-272, -548, 544, 130, o.bar || "#2f6f5a", { lw: 0 }); text("‹", -235, -470, 60, { font: "Nunito", weight: 900, fill: "#ffffff" }); ava(-165, -470, 38, o.barAva || "#ffb43a", o.barCh || "🎉");
    text(o.title, -110, -490, 36, { font: "Nunito", weight: 900, fill: "#ffffff", align: "left" }); text(o.sub || "", -110, -446, 24, { font: "Nunito", weight: 700, fill: "#d8f0e6", align: "left" }); }
  ctx.restore(); rrect(-70, -540, 140, 30, 15, "#1c1c26", { lw: 0 }); ctx.restore(); }
// Sprechblase im Handy (lokal). a = Einblend-Faktor
function bub(name, col, str, y, a = 1, me = false, size = 34) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = `800 ${size}px Nunito`; { const mw = ctx.measureText(str).width + 50; if (mw > 440) size *= 440 / mw; ctx.font = `800 ${size}px Nunito`; } const w = Math.min(450, ctx.measureText(str).width + 50), h = name ? size * 2.3 : size * 1.6;
  const x = me ? 250 - w : -180; ctx.translate(0, (1 - clamp(a)) * 40);
  if (!me) ava(-225, y + h / 2 - 22, 30, col, name[0]);
  rrect(x, y, w, h, 24, me ? "#d6f7c4" : "#ffffff", { lw: 4 });
  if (name) text(name, x + 25, y + size * 0.6, size * 0.72, { font: "Nunito", weight: 900, fill: col, align: "left" });
  text(str, x + 25, y + h - size * 0.75, size, { font: "Nunito", weight: 800, fill: "#2a2228", align: "left" }); ctx.restore(); }
// Umfrage-Karte: n Stimmen (0..7), lukas = Fragezeichen-Status
function poll(y, n, t, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); rrect(-240, y, 480, 330, 28, "#ffffff", { lw: 4 });
  text("📊 Samstag zusammen los?", -210, y + 50, 32, { font: "Nunito", weight: 900, fill: "#2a2228", align: "left" });
  rrect(-210, y + 95, 420, 46, 23, "#e6e0da", { lw: 0 }); if (n > 0) rrect(-210, y + 95, 420 * n / 8, 46, 23, "#3ac06a", { lw: 0 });
  text(`✅ ${Math.floor(n)} von 8 haben abgestimmt`, -210, y + 175, 28, { font: "Nunito", weight: 800, fill: "#2a2228", align: "left" });
  for (let k = 0; k < 8; k++) { const ax = -190 + k * 55, ay = y + 260; if (k < 7) { if (k < n) ava(ax, ay, 22, FR8[k][1], FR8[k][0][0]); else ell(ax, ay, 22, 22, "#e6e0da", { lw: 3 }); } else { ava(ax, ay, 22, LUK, "L"); emoji("❓", ax + 4, ay - 42, 40, 1, Math.sin(t * 6) * 0.2); } }
  ctx.restore(); }
// beide Hände halten das Handy (Ego-Perspektive)
function egoPhone(t, draw, o = {}) { screen(); ctx.save(); const by = Math.sin(t * 1.3) * 6; ctx.translate(0, by); phone(540, o.y || 1060, o.s || 1.3, draw, o); egoArm(-60, 2250, 220, 1720, {}); egoArm(1140, 2250, 860, 1720, {}); ctx.restore(); }
// Lukas als Figur
const LUKAS = { ...CAST.tim, top: "#6a6a7a" };
function lukas(t, x, o = {}) { return person(t, x, o.cast || LUKAS, { s: o.s || 1, turn: o.turn ?? 0, look: o.look || [0, 0.1], smile: o.smile ?? 0.4, seed: 9, pose: o.pose, y: o.y }); }
function bedroomN(t, dark = 0.6) { bgBedroom({}); screen(); ctx.fillStyle = `rgba(10,14,40,${dark})`; ctx.fillRect(0, 0, W, H); }
function city(t, sig = 0) { nightBg2(t, "#0a0e24", "#1a2050"); moonD(800, 380, 90); if (sig > 0) { ctx.save(); ctx.globalAlpha = 0.35 * sig; shape([[540, 1900], [380, 520], [700, 520]], "#fff6c0", { lw: 0 }); ctx.restore(); ctx.save(); ctx.globalAlpha = sig; ell(540, 480, 150, 90, "#fff6c0", { lw: 6 }); text("L", 540, 486, 120, { font: "Nunito", weight: 900, fill: "#1a1a24" }); ctx.restore(); }
  for (let i = 0; i < 9; i++) { const x = i * 130 - 40, h = 380 + 320 * hash(i, 5); rect(x, 1920 - h, 120, h, "#141832", { lw: 4, stroke: "#05060f" }); for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) if (hash(i, r, c) > 0.55) rect(x + 18 + c * 34, 1920 - h + 30 + r * 46, 18, 24, "#ffd86a", { lw: 0 }); } }
function lukasMask(c) { c.extra = (R, AL, AR, hx, hy) => { rrect(hx - 82, hy - 42, 164, 46, 22, "#1a1a24", { lw: 4 }); ell(hx - 32, hy - 19, 16, 11, "#ffffff", { lw: 0 }); ell(hx + 32, hy - 19, 16, 11, "#ffffff", { lw: 0 }); }; }
function spiral(x, y, r, t, col = "#7affea") { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2); const p = []; for (let k = 0; k < 120; k++) { const a = k * 0.25, rr = r * k / 120; p.push([Math.cos(a) * rr, Math.sin(a) * rr]); } line(p, { lw: 10, stroke: col }); ctx.restore(); }
function badge(x, y, n, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 70, 56, "#ff3a4a", { lw: 6 }); text(n, 0, 3, 54, { font: "Nunito", weight: 900, fill: "#ffffff" }); ctx.restore(); }
function voiceMsg(y, a, len) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); rrect(-180, y, 360, 80, 24, "#ffffff", { lw: 4 }); text("▶", -145, y + 42, 34, { font: "Nunito", weight: 900, fill: "#3a8ae8" }); for (let k = 0; k < 16; k++) { const hh = 10 + 40 * hash(k, Math.round(y)); rect(-110 + k * 14, y + 40 - hh / 2, 8, hh, "#9ab0c8", { lw: 0 }); } text(len, 140, y + 42, 26, { font: "Nunito", weight: 800, fill: "#7a7a8a" }); ctx.restore(); }
function hud(t) {}
function moonD(x, y, r, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; const g = ctx.createRadialGradient(x, y, r, x, y, r * 2.6); g.addColorStop(0, "rgba(230,240,255,0.5)"); g.addColorStop(1, "rgba(230,240,255,0)"); ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); ell(x, y, r, r, "#f4f2e4", { lw: 6 }); ell(x - r * 0.3, y - r * 0.2, r * 0.2, r * 0.16, "#d8d4c0", { lw: 0 }); ell(x + r * 0.35, y + r * 0.25, r * 0.25, r * 0.18, "#d8d4c0", { lw: 0 }); ctx.restore(); }
function nightBg2(t, top = "#0e1430", bot = "#2a3460") { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 80; i++) { const r = 2 + 3 * hash(i, 3); ctx.save(); ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); ell(hash(i, 1) * W, hash(i, 2) * H * 0.7, r, r, "#fff8e0", { lw: 0 }); ctx.restore(); } }
// ===== Sprachnachricht: Lena =====
const LENA = { ...CAST.lisa, top: "#ff8ab8" };
const MCH = (sub) => ({ title: "Lena 🌸", sub, barAva: "#ff7a9a", barCh: "L", bar: "#2f6f5a" });
function lena(t, x, y, s, talk = 0, o = {}) { return person(t, x, LENA, { s, y, turn: o.turn ?? 0, look: o.look || [0, 0.1], smile: o.smile ?? 0.6, seed: 11, pose: (c) => { if (talk) c.mo = 0.25 + 0.55 * Math.abs(Math.sin(t * 11)); c.armR = { a: 0.9 + 0.3 * Math.sin(t * 3), b: 1.2, h: "open" }; if (o.pose) o.pose(c); } }); }
function words(t, t0, list, col, y0 = 1000) { for (let k = 0; k < list.length; k++) { const a = ((t - t0) * 0.7 + k / list.length) % 1; ctx.save(); ctx.globalAlpha = Math.sin(a * Math.PI); text(list[k], 200 + 680 * hash(k, 5), y0 - a * 600, 44, { font: "Nunito", weight: 900, fill: col }); ctx.restore(); } }
function pow(x, y, s, a = 1, str = "POW!") { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * a, s * a); const p = []; for (let k = 0; k < 24; k++) { const r = k % 2 ? 90 : 150; p.push([Math.cos(k / 24 * Math.PI * 2) * r, Math.sin(k / 24 * Math.PI * 2) * r]); } shape(p, "#ffe14a", { lw: 7 }); text(str, 0, 6, 60, { font: "Nunito", weight: 900, fill: "#e8303a" }); ctx.restore(); }
function stamp(str, x, y, a, col = "#e8303a", rot = -0.2) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(2 - a, 2 - a); rrect(-260, -70, 520, 140, 16, "rgba(0,0,0,0)", { lw: 12, stroke: col }); text(str, 0, 8, 80, { font: "Nunito", weight: 900, fill: col }); ctx.restore(); }
function ebub(x, y, w, h, a, tx, ty, draw) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.scale(0.6 + 0.4 * clamp(a), 0.6 + 0.4 * clamp(a)); shape([[-30, h / 2 - 10], [30, h / 2 - 10], [tx, ty]], "#ffffff", { lw: 6 }); rrect(-w / 2, -h / 2, w, h, 40, "#ffffff", { lw: 6 }); draw(); ctx.restore(); }
function room2(t) { view(0, -560, 1.0); bgRoom({}); }
function meter(x, y, r, v, t) { ctx.save(); ctx.translate(x, y); for (let k = 0; k < 10; k++) { const a = Math.PI + k / 10 * Math.PI; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a, a + Math.PI / 10); ctx.closePath(); ctx.fillStyle = `hsl(${120 - k * 12},75%,55%)`; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#1a0f10"; ctx.stroke(); text(String(k + 1), Math.cos(a + 0.16) * r * 0.8, Math.sin(a + 0.16) * r * 0.8 + 10, 34, { font: "Nunito", weight: 900, fill: "#1a0f10" }); }
  const na = Math.PI + v * Math.PI; line([[0, 0], [Math.cos(na) * r * 0.9, Math.sin(na) * r * 0.9]], { lw: 12, stroke: "#1a0f10" }); ell(0, 0, 26, 26, "#1a0f10", { lw: 0 }); ctx.restore(); }
// Zimmer mit Tafel: Diagramm auf der Tafel, beide schauen zu (Szene nie leer)
// Tafel/Bildschirm mit Diagramm vor einem Hintergrund (bg zeichnet die Szene, people die Zuschauer)
function tafel(t, bg, draw, people, o = {}) { bg(t); if (people) people(t); screen(); const y0 = o.y0 || 180, h = o.h || 880; rrect(110, y0, 860, h, 26, "#2f4a3a", { lw: 12, stroke: o.frame || "#8a5a3a" }); ctx.save(); ctx.beginPath(); ctx.rect(122, y0 + 12, 836, h - 24); ctx.clip(); ctx.fillStyle = o.fill || "#fdfbf4"; ctx.fillRect(122, y0 + 12, 836, h - 24); ctx.translate(540, y0 + h / 2); ctx.scale(0.62, 0.62); ctx.translate(-540, -900); draw(); ctx.restore(); }
function beach(t, sun = 1) { screen(); const g = ctx.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, "#4aa8f0"); g.addColorStop(1, "#bfe6ff"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = sun; const sg = ctx.createRadialGradient(860, 260, 60, 860, 260, 260); sg.addColorStop(0, "rgba(255,240,150,0.9)"); sg.addColorStop(1, "rgba(255,240,150,0)"); ctx.fillStyle = sg; ctx.fillRect(560, 0, 520, 560); ell(860, 260, 90, 90, "#ffe14a", { lw: 6 }); ctx.restore();
  cloud(200, 230, 0.6, "#ffffff"); rect(0, 820, W, 160, "#2a8ad8", { lw: 0 }); for (let k = 0; k < 8; k++) line([[((k * 150 + t * 40) % 1200) - 60, 860 + (k % 3) * 35], [((k * 150 + t * 40) % 1200) + 30, 860 + (k % 3) * 35]], { lw: 6, stroke: "#bfe6ff" });
  rect(0, 960, W, H - 960, "#f4d89a", { lw: 0 }); for (let k = 0; k < 50; k++) ell(hash(k, 1) * W, 1000 + hash(k, 2) * 900, 4, 3, "#d8b870", { lw: 0 });
  line([[140, 1350], [230, 820]], { lw: 12, stroke: "#8a6a4a" }); shape([[40, 900], [230, 780], [420, 900]], "#e8303a", { lw: 6 }); shape([[130, 845], [230, 780], [330, 845]], "#ffffff", { lw: 0 });
  ctx.save(); ctx.translate(820, 1480); ctx.rotate(-0.08); rrect(-200, -60, 400, 120, 10, "#3a8ae8", { lw: 5 }); for (let k = 0; k < 4; k++) rect(-200 + k * 100, -60, 50, 120, "#ffffff", { lw: 0 }); ctx.restore(); }
// ===== Meer =====
const PIC = { ...CAST["kalle"], top: "#ff8a1a" };
const ICH = CAST["tim"];
function wasser(t, y = 1250, col = "#2a8ad8") { screen(); ctx.save(); ctx.globalAlpha = 0.88; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.02 + t * 3) * 14); ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); ctx.restore(); line(Array.from({ length: 37 }, (_, i) => [i * 30, y + Math.sin(i * 30 * 0.02 + t * 3) * 14]), { lw: 6, stroke: "#bfe6ff" }); }
function meerBg(t) { screen(); const g = ctx.createLinearGradient(0, 0, 0, 960); g.addColorStop(0, "#4aa8f0"); g.addColorStop(1, "#bfe6ff"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ell(860, 260, 90, 90, "#ffe14a", { lw: 6 }); cloud(200, 230, 0.6, "#ffffff"); cloud(640, 420, 0.4, "#ffffff"); line([[0, 960], [W, 960]], { lw: 1 }); rect(0, 960, W, H - 960, "#3a9ae8", { lw: 0 }); for (let k = 0; k < 10; k++) line([[((k * 130 + t * 30) % 1200) - 60, 1000 + k * 70], [((k * 130 + t * 30) % 1200) + 40, 1000 + k * 70]], { lw: 5, stroke: "#bfe6ff" }); }
const FLUSS = [[430, 860], [580, 980], [420, 1120], [620, 1260], [540, 1420]];
function flussPt(u) { const n = FLUSS.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i; return [lerp(FLUSS[i][0], FLUSS[i + 1][0], f), lerp(FLUSS[i][1], FLUSS[i + 1][1], f)]; }
function landschaft(t, o = {}) { screen(); const g = ctx.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, "#4aa8f0"); g.addColorStop(1, "#bfe6ff"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ell(900, 180, 80, 80, "#ffe14a", { lw: 6 });
  shape([[-50, 960], [180, 420], [330, 640], [480, 360], [700, 760], [860, 540], [1130, 960]], "#8a8a9a", { lw: 6 }); shape([[150, 490], [180, 420], [215, 500]], "#ffffff", { lw: 0 }); shape([[445, 440], [480, 360], [520, 450]], "#ffffff", { lw: 0 });
  rect(0, 900, W, 520, "#6ac85a", { lw: 0 }); for (let k = 0; k < 9; k++) { const x = 80 + k * 120 + (k % 2) * 30, y = 960 + (k % 3) * 140; if (Math.abs(x - flussPt(((y - 860) / 560))[0]) > 110) { line([[x, y + 40], [x, y]], { lw: 10, stroke: "#7a5a3a" }); ell(x, y - 20, 40, 46, "#3a9a4a", { lw: 4 }); } }
  line(FLUSS, { lw: 46, stroke: "#1a0f10" }); line(FLUSS, { lw: 36, stroke: "#5ab8f0" });
  rect(0, 1400, W, H - 1400, o.sea || "#2a7ad0", { lw: 0 }); line([[0, 1400], [W, 1400]], { lw: 8, stroke: "#bfe6ff" }); if (o.salt) for (let i = 0; i < o.salt; i++) ell(hash(i, 51) * W, 1440 + hash(i, 52) * 460, 7, 7, "#ffffff", { lw: 2, stroke: "#9ab8d8" }); }
function salzKorn(x, y, s = 1) { rect(x - 8 * s, y - 8 * s, 16 * s, 16 * s, "#ffffff", { lw: 3 * s, stroke: "#8aa8c8" }); }
function regen(t, x0, x1, y0, y1, a = 1, col = "#5ab8f0") { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 40; i++) { const x = lerp(x0, x1, hash(i, 61)), f = (t * 1.6 + hash(i, 62)) % 1, y = lerp(y0, y1, f); line([[x, y], [x - 6, y + 34]], { lw: 5, stroke: col }); } ctx.restore(); }
function wolke(x, y, s, col = "#ffffff") { cloud(x, y, s, col); }
function dampf(t, x0, x1, y0, y1, a = 1) { if (a <= 0) return; for (let i = 0; i < 14; i++) { const x = lerp(x0, x1, hash(i, 71)), f = (t * 0.5 + hash(i, 72)) % 1; ctx.save(); ctx.globalAlpha = a * (1 - f) * 0.7; line([[x, y0 - f * (y0 - y1)], [x + 14, y0 - f * (y0 - y1) - 30], [x, y0 - f * (y0 - y1) - 60]], { lw: 6, stroke: "#ffffff" }); ctx.restore(); } }
function fisch(t, x, y, s = 1, col = "#ff8a1a", flip = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); const w = Math.sin(t * 8) * 0.2; shape([[-70, 0], [-110, -30 + w * 40], [-110, 30 + w * 40]], col, { lw: 4 }); ell(0, 0, 80, 46, col, { lw: 5 }); ell(40, -10, 12, 12, "#ffffff", { lw: 3 }); ell(43, -10, 6, 6, "#1a0f10", { lw: 0 }); ctx.restore(); }
function unterwasser(t) { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#3a9ae8"); g.addColorStop(1, "#0a2a5a"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 6; k++) { ctx.save(); ctx.globalAlpha = 0.12; shape([[k * 200, 0], [k * 200 + 80, 0], [k * 200 + 300, H], [k * 200 + 150, H]], "#ffffff", { lw: 0 }); ctx.restore(); } rect(0, 1650, W, 270, "#c8a870", { lw: 0 }); for (let i = 0; i < 12; i++) { const f = (t * 0.3 + hash(i, 81)) % 1; ell(hash(i, 82) * W, H - f * H, 8, 8, "rgba(255,255,255,0.4)", { lw: 2, stroke: "#ffffff" }); } }
function schwimmer(t, x, cast, o = {}) { view(0, -560, 1.0); person(t, x, cast, { y: o.y ?? 120, turn: o.turn ?? 0, look: o.look, smile: o.smile ?? 0.4, teeth: o.teeth, seed: o.seed || 3, pose: (c) => { c.armL = { a: -1.6 + 0.3 * Math.sin(t * 3), b: -0.6, h: "open" }; c.armR = { a: 1.6 - 0.3 * Math.sin(t * 3), b: 0.6, h: "open" }; if (o.pose) o.pose(c); } }); }
function lying(t, x, y, cast, o = {}) { ctx.save(); ctx.translate(x + 130, y + 70); ctx.rotate(-Math.PI / 2); ctx.scale(0.72, 0.72); ctx.translate(-x, 0); person(t, x, cast, { turn: 0, look: o.look || [0, -0.3], smile: o.smile ?? 0, seed: o.seed || 2, pose: o.pose }); ctx.restore(); }
// Frage der Folge als bunte Schrift oben im Bild (Vorgabe: Frage steht da, während sie gesprochen wird)
function frageBanner(t, txt, t0) { if (t < t0) return; ctx.save(); const F = "84px 'Lilita One'"; ctx.font = F; const words = txt.split(" "), lines = []; let cur = [];
  for (const w of words) { const n = [...cur, w].join(" "); if (ctx.measureText(n).width > 940 && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); } lines.push(cur);
  const COLS = [["#fff36a", "#ffb31a"], ["#7ae8ff", "#2a9aff"], ["#ff9ad0", "#ff4a8a"], ["#9aff7a", "#2ac85a"]]; let wi = 0; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  lines.forEach((ln, li) => { const y = 270 + li * 100, lw = ctx.measureText(ln.join(" ")).width; let x = 540 - lw / 2; const [c1, c2] = COLS[li % COLS.length];
    ln.forEach((w) => { const ww = ctx.measureText(w).width, a = ramp(t, t0 + wi * 0.06, t0 + wi * 0.06 + 0.25), s = a < 1 ? 0.6 + 0.4 * a + 0.12 * Math.sin(a * Math.PI) : 1; if (a > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, a * 2); ctx.translate(x + ww / 2, y); ctx.rotate(-0.04 + 0.02 * Math.sin(wi * 1.7)); ctx.scale(s, s); ctx.font = F;
      ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillText(w, -ww / 2 + 6, 8); ctx.lineWidth = 16; ctx.strokeStyle = "#1a0f10"; ctx.strokeText(w, -ww / 2, 0); const g = ctx.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillText(w, -ww / 2, 0); ctx.restore(); }
      x += ww + ctx.measureText(" ").width; wi++; }); }); ctx.restore(); }
const fq = (txt, fn) => (t) => { fn(t); screen(); frageBanner(t, txt, T.s2 + 0.1); };
const KUMPEL = { ...CAST["max"], top: "#3a8ae8" };
function eis(x, y, s = 1, n = 3, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape([[-40, 0], [40, 0], [0, 130]], "#e8b86a", { lw: 5 }); for (let k = 0; k < 3; k++) line([[-30 + k * 22, 8], [-6 + k * 12, 90]], { lw: 3, stroke: "#c8904a" }); const C = ["#ff9ac8", "#9af0c8", "#8a5a3a"]; for (let k = 0; k < n; k++) ell(0, -30 - k * 55, 52, 44, C[k], { lw: 5 }); ctx.restore(); }
function park(t) { screen(); const g = ctx.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, "#4aaaf0"); g.addColorStop(1, "#d0f0ff"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ell(900, 200, 80, 80, "#fff3a0", { lw: 0 }); wolke(240 + Math.sin(t * 0.2) * 20, 240, 1);
  for (let k = 0; k < 8; k++) ell(k * 160 - 30, 900, 120, 150, k % 2 ? "#4aa84a" : "#3a983a", { lw: 5 }); rect(0, 900, W, H - 900, "#7ac85a", { lw: 0 }); rect(0, 1300, W, 120, "#e0d0b0", { lw: 0 });
  rect(560, 560, 440, 420, "#fff6ea", { lw: 6 }); for (let k = 0; k < 8; k++) shape([[540 + k * 60, 560], [600 + k * 60, 560], [600 + k * 60, 620], [570 + k * 60, 650], [540 + k * 60, 620]], k % 2 ? "#ffffff" : "#ff7ab0", { lw: 4 }); rrect(600, 440, 360, 90, 14, "#ff7ab0", { lw: 6 }); text("EISDIELE", 780, 487, 56, { font: "Lilita One", fill: "#ffffff" }); rect(600, 700, 360, 160, "#9ad8f0", { lw: 5 }); for (let k = 0; k < 5; k++) ell(640 + k * 70, 790, 26, 22, ["#ff9ac8", "#9af0c8", "#8a5a3a", "#fff08a", "#ff6a5a"][k], { lw: 3 }); }
function kopf(t, o = {}) { const sk = "#ffd2b0";
  ctx.beginPath(); ctx.moveTo(420, 1500); ctx.lineTo(380, 1080); ctx.bezierCurveTo(170, 900, 160, 380, 480, 330); ctx.bezierCurveTo(720, 300, 830, 430, 840, 600); ctx.lineTo(850, 720); ctx.lineTo(930, 840); ctx.lineTo(860, 880); ctx.lineTo(870, 980); ctx.lineTo(860, 1060); ctx.bezierCurveTo(840, 1140, 780, 1160, 700, 1150); ctx.lineTo(680, 1500); ctx.closePath(); ctx.fillStyle = sk; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = "#2a2a2a"; ctx.stroke();
  ell(500, 600, 250, 190, "#f4a8b8", { lw: 6 }); for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(360 + k * 55, 600 + Math.sin(k * 2) * 60, 40, 0.3, 2.6); ctx.lineWidth = 5; ctx.strokeStyle = "#c86a8a"; ctx.stroke(); }
  ell(700, 1010, 160, 55, "#7a1a2a", { lw: 6 }); const pc = o.kalt ? `rgb(${lerp(230, 120, o.kalt)},${lerp(140, 190, o.kalt)},${lerp(150, 255, o.kalt)})` : "#e68c96"; rrect(540, 935, 330, 30, 14, pc, { lw: 5 });
  if (o.zunge !== undefined) ell(720, lerp(1040, 985, o.zunge), 130, 38, "#ff7a8a", { lw: 5 }); if (o.eis) rrect(730, 975, 90, 60, 12, "#bfeaff", { lw: 5, stroke: "#3a8ad8" });
  if (o.gef !== undefined) { const w = 6 + 14 * o.gef; line([[860, 920], [700, 915], [560, 900], [470, 780]], { lw: w + 6, stroke: "#5a0a10" }); line([[860, 920], [700, 915], [560, 900], [470, 780]], { lw: w, stroke: "#e8303a" }); if (o.flow) for (let k = 0; k < 5; k++) { const f = (t * o.flow + k / 5) % 1; const [x, y] = f < 0.5 ? [lerp(560, 860, 1 - f * 2), 905] : [lerp(560, 470, (f - 0.5) * 2), lerp(900, 780, (f - 0.5) * 2)]; ell(x, y, w * 0.5 + 4, w * 0.5 + 4, "#ff8a8a", { lw: 0 }); } }
  if (o.nerv) { ctx.save(); ctx.globalAlpha = o.nerv; const br = o.ast ? [[[660, 900], [720, 720], [790, 560]], [[660, 900], [820, 800]], [[660, 900], [800, 1080]], [[660, 900], [760, 680], [640, 500]]] : [[[660, 900], [720, 720], [790, 560]]]; for (const p of br) { line(p, { lw: 14, stroke: "#5a4a00" }); line(p, { lw: 8, stroke: "#ffe14a" }); } ctx.restore(); }
  if (o.stirn) { ctx.save(); ctx.globalAlpha = o.stirn * (0.7 + 0.3 * Math.sin(t * 12)); const g = ctx.createRadialGradient(790, 540, 10, 790, 540, 170); g.addColorStop(0, "rgba(255,40,40,0.9)"); g.addColorStop(1, "rgba(255,40,40,0)"); ctx.fillStyle = g; ctx.fillRect(560, 340, 460, 400); ctx.restore(); } }
function weltall(t) { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#03040c"); g.addColorStop(1, "#101640"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); sterneF(t, 0, 0, W, H, 150); }
function sterneF(t, x0, y0, w, h, n) { for (let i = 0; i < n; i++) { const r = 1.5 + 2.5 * hash(i, 7); ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.5 + i * 1.3)); ell(x0 + hash(i, 8) * w, y0 + hash(i, 9) * h, r, r, "#ffffff", { lw: 0 }); ctx.restore(); } }
function erde(x, y, r, rot = 0, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(o.sx || 1, o.sy || 1); ctx.rotate(o.tilt || 0);
  const g = ctx.createRadialGradient(0, 0, r * 0.9, 0, 0, r * 1.3); g.addColorStop(0, "rgba(120,190,255,0.55)"); g.addColorStop(1, "rgba(120,190,255,0)"); ctx.fillStyle = g; ctx.fillRect(-r * 1.4, -r * 1.4, r * 2.8, r * 2.8);
  ell(0, 0, r, r, o.hot ? `rgb(${lerp(42, 230, o.hot)},${lerp(122, 80, o.hot)},${lerp(216, 30, o.hot)})` : "#2a7ad8", { lw: Math.max(3, r * 0.035) });
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, Math.PI * 2); ctx.clip();
  const L = [[-0.35, -0.35, 0.32, 0.22], [-0.2, 0.2, 0.2, 0.36], [0.45, -0.25, 0.32, 0.24], [0.55, 0.3, 0.2, 0.16], [1.1, 0.05, 0.25, 0.3], [-0.95, -0.1, 0.22, 0.28]];
  const land = o.hot ? `rgb(${lerp(70, 140, o.hot)},${lerp(170, 50, o.hot)},${lerp(80, 20, o.hot)})` : "#4ab84a";
  for (const [lx, ly, rx, ry] of L) { const xx = (((lx + rot) % 2.8) + 4.2) % 2.8 - 1.4; const f = Math.sqrt(Math.max(0, 1 - xx * xx)); if (f <= 0.05) continue; ell(xx * r, ly * r, rx * r * f, ry * r, land, { lw: Math.max(2, r * 0.02) }); }
  if (o.flood) { ctx.save(); ctx.globalAlpha = 0.85 * o.flood; rect(-r, -r * 0.28, 2 * r, r * 0.56, "#2a7ad8", { lw: 0 }); ctx.restore(); }
  const cap = o.newland ? "#9a8a5a" : "#ffffff"; const cs = 1 + (o.newland || 0) * 0.8; ell(0, -r, r * 0.6 * cs, r * 0.2 * cs, cap, { lw: Math.max(2, r * 0.02) }); ell(0, r, r * 0.6 * cs, r * 0.2 * cs, cap, { lw: Math.max(2, r * 0.02) });
  if (o.shade !== 0) { const sg = ctx.createLinearGradient(-r, 0, r, 0); sg.addColorStop(0, "rgba(0,0,30,0)"); sg.addColorStop(0.55, "rgba(0,0,30,0)"); sg.addColorStop(1, `rgba(0,0,30,${o.shade ?? 0.45})`); ctx.fillStyle = sg; ctx.fillRect(-r, -r, 2 * r, 2 * r); }
  ctx.restore(); ell(0, 0, r, r, "rgba(0,0,0,0)", { lw: Math.max(3, r * 0.035) });
  if (o.face) { const s = r / 100, f = o.face; ell(-30 * s, -15 * s, 14 * s, 18 * s, "#ffffff", { lw: 3 * s }); ell(30 * s, -15 * s, 14 * s, 18 * s, "#ffffff", { lw: 3 * s }); ell(-30 * s, -12 * s, 7 * s, 9 * s, "#1a0f10", { lw: 0 }); ell(30 * s, -12 * s, 7 * s, 9 * s, "#1a0f10", { lw: 0 });
    if (f === "angst") ell(0, 35 * s, 18 * s, 22 * s, "#5a0a10", { lw: 3 * s }); else { ctx.beginPath(); ctx.arc(0, 15 * s, 30 * s, 0.2, Math.PI - 0.2); ctx.lineWidth = 6 * s; ctx.strokeStyle = "#1a0f10"; ctx.stroke(); } }
  ctx.restore(); }
function sonne(x, y, r, t, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; const g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 1.7); g.addColorStop(0, "rgba(255,190,60,0.75)"); g.addColorStop(1, "rgba(255,120,20,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, 7); ctx.fill();
  const g2 = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.05, x, y, r); g2.addColorStop(0, "#fffbd0"); g2.addColorStop(0.55, "#ffc83a"); g2.addColorStop(1, "#ff7a1a"); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.lineWidth = Math.max(3, r * 0.025); ctx.strokeStyle = "#c84a0a"; ctx.stroke();
  for (let k = 0; k < 7; k++) { const a2 = hash(k, 31) * 6.28 + t * 0.05, d = r * 0.6 * hash(k, 32); ctx.save(); ctx.globalAlpha *= 0.25; ell(x + Math.cos(a2) * d, y + Math.sin(a2) * d, r * 0.12, r * 0.08, "#ff9a2a", { lw: 0 }); ctx.restore(); } ctx.restore(); }
function mond(x, y, r, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ell(x, y, r, r, "#cfcbbf", { lw: Math.max(3, r * 0.05) }); ell(x - r * 0.3, y - r * 0.2, r * 0.22, r * 0.18, "#a8a496", { lw: 0 }); ell(x + r * 0.35, y + r * 0.25, r * 0.25, r * 0.2, "#a8a496", { lw: 0 }); ell(x + r * 0.1, y - r * 0.5, r * 0.12, r * 0.1, "#a8a496", { lw: 0 }); ctx.restore(); }
function knopf(x, y, s = 1, p = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(-120, 0, 240, 180, 18, "#5a5e6e", { lw: 6 }); for (let k = 0; k < 6; k++) shape([[-120 + k * 40, 130], [-100 + k * 40, 130], [-120 + k * 40 + 40, 180], [-120 + k * 40 + 20, 180]], "#ffd21a", { lw: 0 }); const d = p * 22; rect(-90, -40 + d, 180, 40 - d, "#b81a2a", { lw: 6 }); ell(0, -40 + d, 90, 30, "#ff4a4a", { lw: 6 }); ell(-30, -46 + d, 26, 8, "rgba(255,255,255,0.6)", { lw: 0 }); ctx.restore(); }
function nachtPark(t, m = 1) { nightBg2(t, "#070a22", "#1a2458"); if (m) moonD(800, 380, 90); for (let k = 0; k < 8; k++) ell(k * 160 - 30, 920, 120, 150, k % 2 ? "#1a4a3a" : "#14402f", { lw: 5 }); rect(0, 920, W, H - 920, "#24583a", { lw: 0 }); rect(0, 1320, W, 110, "#5a5a6a", { lw: 0 }); rect(140, 600, 16, 720, "#2a2a34", { lw: 0 }); ell(148, 590, 40, 26, "#fff3a0", { lw: 5 }); ctx.save(); ctx.globalAlpha = 0.18; shape([[148, 600], [40, 1320], [256, 1320]], "#fff3a0", { lw: 0 }); ctx.restore(); }
function station(t, o = {}) { screen(); rect(0, 0, W, H, "#c4c8d6", { lw: 0 }); for (let k = 0; k < 5; k++) line([[k * 260 + 20, 0], [k * 260 + 20, 1500]], { lw: 5, stroke: "#9a9eb0" }); for (let k = 0; k < 4; k++) line([[0, 200 + k * 330], [W, 200 + k * 330]], { lw: 5, stroke: "#9a9eb0" });
  rect(0, 1500, W, 420, "#7a7e92", { lw: 0 }); for (let k = 0; k < 9; k++) line([[k * 140, 1500], [k * 140 - 80, H]], { lw: 4, stroke: "#5a5e70" }); rect(0, 120, W, 40, "#e8eaf2", { lw: 4 });
  ell(270, 560, 170, 170, "#4a4e60", { lw: 8 }); ctx.save(); ctx.beginPath(); ctx.arc(270, 560, 140, 0, 7); ctx.clip(); ctx.fillStyle = "#03040c"; ctx.fillRect(100, 400, 340, 340); sterneF(t, 100, 400, 340, 340, 30); erde(330, 700, 140, t * 0.03); ctx.restore(); ell(270, 560, 140, 140, "rgba(0,0,0,0)", { lw: 8, stroke: "#2a2e3a" });
  const op = o.open || 0; rrect(600, 380, 420, 1140, 30, "#5a5e70", { lw: 8 }); ctx.save(); ctx.beginPath(); ctx.rect(640, 420, 340, 1080); ctx.clip(); ctx.fillStyle = "#03040c"; ctx.fillRect(640, 420, 340, 1080); sterneF(t, 640, 420, 340, 1080, 40); erde(900, 1400, 260, t * 0.03);
  ctx.translate(0, -op * 1080); rect(640, 420, 340, 1080, "#9aa0b4", { lw: 6 }); for (let k = 0; k < 7; k++) shape([[640 + k * 50, 1440], [665 + k * 50, 1440], [640 + k * 50 + 50, 1500], [640 + k * 50 + 25, 1500]], "#ffd21a", { lw: 0 }); ell(810, 760, 70, 70, "#6a7084", { lw: 6 }); line([[760, 760], [860, 760]], { lw: 10, stroke: "#3a3e4a" }); text("LUFTSCHLEUSE", 810, 560, 36, { font: "Lilita One", fill: "#2a2e3a" }); ctx.restore();
  if (o.alarm) { ctx.save(); ctx.globalAlpha = 0.25 * (0.5 + 0.5 * Math.sin(t * 12)) * o.alarm; ctx.fillStyle = "#ff2030"; ctx.fillRect(0, 0, W, H); ctx.restore(); ell(810, 330, 34, 22, "#ff3040", { lw: 5 }); }
  if (o.sog) for (let i = 0; i < 18; i++) { const f = (t * 1.4 + hash(i, 41)) % 1, x = lerp(80, 760, f), y = 500 + hash(i, 42) * 1000; ctx.save(); ctx.globalAlpha = o.sog * Math.sin(f * Math.PI) * 0.8; line([[x, y], [x + 60, y]], { lw: 5, stroke: "#ffffff" }); ctx.restore(); } }
function thermo(x, y, f, lbl, col = "#e8303a") { rrect(x - 40, y - 380, 80, 420, 40, "#ffffff", { lw: 7 }); ell(x, y + 60, 70, 70, col, { lw: 7 }); const h = 360 * clamp(f); rrect(x - 22, y + 20 - h, 44, h + 30, 22, col, { lw: 0 }); for (let k = 0; k < 6; k++) line([[x + 40, y - 330 + k * 60], [x + 70, y - 330 + k * 60]], { lw: 5 }); if (lbl) text(lbl, x, y - 440, 70, { font: "Lilita One", fill: col, stroke: "#1a0f10", sw: 10 }); }
const tafS = (t, draw, o = {}) => tafel(t, weltall, () => { sterneF(t, -140, 210, 1360, 1380, 90); draw(); }, null, { fill: "#0c1434", frame: "#6a7a9a", ...o });
const LBL = (s, x, y, size = 70, col = "#ffffff") => text(s, x, y, size, { font: "Lilita One", fill: col, stroke: "#1a0f10", sw: size * 0.18 });
function noten(t, cx, cy, r, n = 6, a = 1) { for (let k = 0; k < n; k++) { const an = t * 1.5 + k / n * Math.PI * 2; ctx.save(); ctx.globalAlpha = a; emoji(k % 2 ? "🎵" : "🎶", cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.5, 70); ctx.restore(); } }
function disco(t) { view(0, -560, 1); bgBedroom({}); screen(); ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = "#1a0a3a"; ctx.fillRect(0, 0, W, H); ctx.restore(); const C = ["#ff4aa8", "#4ad8ff", "#ffe14a", "#7aff5a"]; for (let k = 0; k < 4; k++) { const a = Math.sin(t * 2 + k * 1.6) * 0.5; ctx.save(); ctx.globalAlpha = 0.25; ctx.translate(540, 120); ctx.rotate(a); shape([[0, 0], [-160, 1500], [160, 1500]], C[k], { lw: 0 }); ctx.restore(); } ell(540, 120, 60, 60, "#d8d8e8", { lw: 6 }); for (let k = 0; k < 8; k++) rect(500 + (k % 4) * 20, 80 + Math.floor(k / 4) * 30, 16, 16, "#ffffff", { lw: 2 }); }
function tanz(c, t) { const b = t * 7.6; c.armL = { a: -1.6 - 1.0 * Math.max(0, Math.sin(b)), b: -1.2, h: "open" }; c.armR = { a: 1.6 + 1.0 * Math.max(0, -Math.sin(b)), b: 1.2, h: "open" }; c.legL = { a: -0.15 + 0.25 * Math.sin(b), b: 0.3 }; c.legR = { a: 0.15 + 0.25 * Math.sin(b), b: 0.3 }; c.lean = 0.12 * Math.sin(b / 2); c.tilt = 0.15 * Math.sin(b / 2); }
// ===== 113 Tanzwut: Mittelalter-Straßburg =====
const TROF = { ...CAST["frau2"], hair: "#5a3a22", top: "#8a3a3a", topStyle: "coat", pants: "#5a3a2a", shoes: "#3a2a1a" };
const HERR = { ...CAST["lehrer"], top: "#3a2a5a", topStyle: "coat", pants: "#2a2a3a" };
const MA = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => ({ ...EXTRA[k], topStyle: k % 2 ? "coat" : "tee", top: ["#8a5a3a", "#6a7a4a", "#7a3a3a", "#4a5a7a", "#9a7a4a", "#5a4a6a", "#8a6a5a", "#6a4a3a"][k], pants: "#4a3a2a", shoes: "#2a1a12", style: ["bowl", "long", "short", "bun", "curly", "long", "short", "bun"][k] }));
function himmel(t, nacht = 0) { screen(); const g = ctx.createLinearGradient(0, 0, 0, 1300); const d = clamp(nacht); g.addColorStop(0, d > 0.5 ? "#0e1430" : "#5ab0f0"); g.addColorStop(1, d > 0.5 ? "#2a3460" : "#cfe8f8"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); if (d > 0.5) { moonD(820, 260, 70); for (let k = 0; k < 30; k++) ell(hash(k, 1, 3) * W, hash(k, 2, 3) * 700, 3, 3, "#ffffff", { lw: 0 }); } else { ell(200, 240, 80, 80, "#ffe14a", { lw: 0 }); cloud(700 + Math.sin(t * 0.2) * 40, 260, 1.1); cloud(300 + Math.sin(t * 0.15) * 30, 420, 0.8); } }
function fachwerk(x, y, w, h, col, k) { rect(x, y, w, h, col, { lw: 6 }); for (let i = 0; i <= 3; i++) line([[x + i * w / 3, y], [x + i * w / 3, y + h]], { lw: 9, stroke: "#4a2e1e" }); line([[x, y + h / 2], [x + w, y + h / 2]], { lw: 9, stroke: "#4a2e1e" }); line([[x, y + h / 2], [x + w / 3, y]], { lw: 7, stroke: "#4a2e1e" }); line([[x + w, y + h / 2], [x + 2 * w / 3, y]], { lw: 7, stroke: "#4a2e1e" }); shape([[x - 20, y], [x + w / 2, y - h * 0.7], [x + w + 20, y]], k % 2 ? "#b8503a" : "#9a3a2a", { lw: 6 }); for (const fx of [x + w / 6, x + w / 2, x + 5 * w / 6]) rect(fx - 22, y + h * 0.62, 44, 54, "#ffe9a8", { lw: 5 }); }
function strasse(t, o = {}) { const n = o.nacht || 0; himmel(t, n); screen();
  // Münsterturm
  shape([[470, 1100], [470, 380], [500, 330], [540, 120], [580, 330], [610, 380], [610, 1100]], "#c48a7a", { lw: 7 }); for (let k = 0; k < 6; k++) rect(515, 420 + k * 110, 50, 70, "#6a3a3a", { lw: 4 });
  const cols = ["#f2e2c0", "#e8d0a8", "#f4dcc8", "#e2d6b0", "#f0d8b8"]; [[-40, 700], [210, 760], [640, 720], [880, 680]].forEach(([x, y], k) => fachwerk(x, y, 230, 420, cols[k], k));
  rect(0, 1120, W, 800, "#9a8a7a", { lw: 0 }); for (let r = 0; r < 14; r++) for (let c = 0; c < 12; c++) ell(c * 96 + (r % 2) * 48, 1150 + r * 56, 42, 22, r % 3 ? "#b0a090" : "#a89888", { lw: 3, stroke: "#7a6a5a" });
  if (n > 0.5) { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = "#0a0e24"; ctx.fillRect(0, 0, W, H); ctx.restore(); for (const fx of [120, 880]) { ell(fx, 1000, 30, 40, "#ffb84a", { lw: 4 }); flatEll(fx, 1000, 120, 120, "#ffb84a", 0.25); } }
}
function tanzP(c, t, k) { tanz(c, t * (0.85 + 0.3 * hash(k, 3, 5)) + k * 0.7); }
function menge(t, n, z = 0.55, y0 = 0, muede = 0) { view(0, -560, z); for (let k = n - 1; k >= 0; k--) { const row = Math.floor(k / 7), x = ((k % 7) - 3) * 300 + (row % 2) * 150 + (hash(k, 9, 1) - 0.5) * 60; person(t, x, MA[k % 8], { seed: k + 10, y: y0 - row * 260 - Math.abs(Math.sin(t * 7 + k)) * 20, s: 1 - row * 0.08, smile: muede ? -0.6 : 0.4, look: [hash(k, 2, 2) - 0.5, -0.2], pose: (c) => { tanzP(c, t, k); if (muede) { c.sweat = 1; c.eyeS = 0.5; } } }); } }
function chronik(t, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(-220, -280, 440, 560, 18, "#f2e2b8", { lw: 7, stroke: "#8a6a3a" }); ell(0, -280, 230, 26, "#e0c890", { lw: 6, stroke: "#8a6a3a" }); ell(0, 280, 230, 26, "#e0c890", { lw: 6, stroke: "#8a6a3a" }); text("Anno 1518", 0, -190, 64, { font: "Lilita One", fill: "#6a3a1a" }); const k = clamp(t * 0.8); for (let i = 0; i < 7; i++) line([[-170, -110 + i * 52], [-170 + 340 * clamp(k * 7 - i), -110 + i * 52]], { lw: 6, stroke: "#5a4a3a" }); ctx.restore(); }
function buehne(t) { screen(); rect(140, 1180, 800, 70, "#a0703a", { lw: 7 }); for (let k = 0; k < 5; k++) rect(160 + k * 180, 1250, 30, 140, "#7a5028", { lw: 5 }); shape([[140, 1180], [180, 1110], [900, 1110], [940, 1180]], "#c08a4a", { lw: 6 }); for (let k = 0; k < 7; k++) { const x = 160 + k * 125; shape([[x, 700], [x + 125, 700], [x + 62, 790]], k % 2 ? "#e8303a" : "#ffe14a", { lw: 4 }); } line([[140, 700], [940, 700]], { lw: 6 }); }
function berge(t) { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#7ac0f0"); g.addColorStop(1, "#e8f4fa"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); shape([[-100, 1200], [250, 520], [520, 1000], [780, 420], [1180, 1200]], "#7a8a9a", { lw: 7 }); shape([[180, 650], [250, 520], [320, 650], [280, 630], [250, 660]], "#ffffff", { lw: 5 }); shape([[700, 560], [780, 420], [860, 560], [810, 540], [780, 575]], "#ffffff", { lw: 5 }); rect(0, 1150, W, 800, "#6aa84a", { lw: 0 }); for (let k = 0; k < 8; k++) shape([[k * 150 + 40, 1160], [k * 150 + 80, 1060], [k * 150 + 120, 1160]], "#3a7a3a", { lw: 4 }); }
function kapelle(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rect(-140, -180, 280, 180, "#f2ead8", { lw: 7 }); shape([[-170, -180], [0, -320], [170, -180]], "#9a3a2a", { lw: 7 }); rect(-30, -420, 60, 120, "#f2ead8", { lw: 6 }); shape([[-45, -420], [0, -500], [45, -420]], "#9a3a2a", { lw: 6 }); line([[0, -500], [0, -560]], { lw: 6 }); line([[-20, -540], [20, -540]], { lw: 6 }); rrect(-40, -110, 80, 110, 40, "#6a4028", { lw: 5 }); ctx.restore(); }
function sorgen(t, x, y, em, lbl, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); rrect(x - 140, y - 140, 280, 300, 30, "#ffffff", { lw: 7 }); emoji(em, x, y - 20, 130); text(lbl, x, y + 110, 52, { font: "Lilita One", fill: "#2a2a2a" }); ctx.restore(); }
function brot(x, y, s = 1, korn = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 220, 120, "#d8a058", { lw: 8 }); for (let k = 0; k < 3; k++) line([[-120 + k * 90, -60], [-80 + k * 90, 40]], { lw: 7, stroke: "#a8702a" }); if (korn > 0) for (let k = 0; k < 9; k++) { ctx.save(); ctx.globalAlpha = korn; ctx.translate((hash(k, 1, 4) - 0.5) * 300, (hash(k, 2, 4) - 0.5) * 150); ctx.rotate(hash(k, 3, 4) * 3); rrect(-8, -26, 16, 52, 8, "#2a1a2a", { lw: 3 }); ctx.restore(); } ctx.restore(); }

const thumbs = (c) => { c.armR = { a: 1.2, b: 1.7, h: "thumb" }; };
// ===== Ego-Perspektive (Bildschirmkoordinaten): eigener Arm von unten ins Bild =====
function egoArm(x0, y0, hx, hy, o = {}) { const sl = o.sleeve || "#3f86d8", sk = o.skin || "#f2c4a4", ang = Math.atan2(hy - y0, hx - x0), bare = o.bare || 0;
  const mx = lerp(x0, hx, 1 - bare), my = lerp(y0, hy, 1 - bare), wx = hx - Math.cos(ang) * 90, wy = hy - Math.sin(ang) * 90;
  if (bare > 0) { line([[x0, y0], [wx, wy]], { lw: 150, stroke: "#1a0f10" }); line([[x0, y0], [wx, wy]], { lw: 136, stroke: sk });
    const n = 26, up = o.hair || 0; for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, px = lerp(mx, wx, u) + (hash(k, 7) - 0.5) * 90 * Math.sin(ang), py = lerp(my, wy, u) - (hash(k, 7) - 0.5) * 90 * Math.cos(ang);
      if (up > 0) ell(px, py, 13 * up, 11 * up, "#f8d8c0", { lw: 3, stroke: "#d89a7a" }); const ha = ang + Math.PI - lerp(0.15, 1.3, up), L = 26 + 8 * up; line([[px, py], [px + Math.cos(ha) * L, py + Math.sin(ha) * L]], { lw: 3, stroke: "#7a4a2a" }); } }
  if (bare < 1) { line([[x0, y0], [mx, my]], { lw: 172, stroke: "#1a0f10" }); line([[x0, y0], [mx, my]], { lw: 158, stroke: sl }); }
  ell(hx, hy, 95, 80, sk, { lw: 7, rot: ang }); for (let f = -1; f <= 1; f++) ell(hx + Math.cos(ang) * 80 + Math.sin(ang) * f * 40, hy + Math.sin(ang) * 80 - Math.cos(ang) * f * 40, 32, 22, sk, { lw: 5, rot: ang }); }
const bob = (t, a = 1) => { ctx.translate(Math.sin(t * 2.1) * 8 * a, Math.sin(t * 3.3) * 6 * a); };
// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: wahre Geschichte, Straßburg 1518 ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const PICp = (t, x, o = {}) => P(t, x, PIC, { seed: 4, ...o });
const trof = (t, x = 0, o = {}) => P(t, x, TROF, { seed: 6, y: -Math.abs(Math.sin(t * 7.6)) * 24, smile: o.smile ?? 0.3, look: [Math.sin(t * 2) * 0.4, -0.1], pose: (c) => { tanz(c, t); if (o.muede) { c.sweat = 1; c.eyeS = 0.6; } } });
S(0, T.s1, (t) => { strasse(t); view(0, -560, 1); trof(t); screen(); if (t > T.wahre) stamp("WAHR!", 540, 1480, pop(t, T.wahre), "#e8303a", -0.15); if (t > T.strassburg) LBL("Straßburg 1518", 540, 660, 90, "#ffe14a"); if (t > T.jahre) LBL("vor 500 Jahren", 540, 1700, 80, "#ffffff"); });
// --- s1: tagelang ---
S(T.s1, T.s2, (t) => { const n = t > T.tagelang ? Math.floor((t - T.tagelang) * 2) % 2 : 0; strasse(t, { nacht: n }); view(0, -560, 1.15); trof(t, 0, { muede: t > T.tagelang }); screen(); const tag = t > T.tagelang ? 1 + Math.floor((t - T.tagelang) * 2) : 1; LBL("Tag " + tag, 540, 420, 110, "#ffe14a"); });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Was war los bei der Tanzwut von 1518?", (t) => { strasse(t); view(0, -560, 0.9); trof(t); }));
// --- s3: Frau Troffea, Chronik ---
S(T.s3, T.s4, (t) => { strasse(t); view(0, -560, 1); trof(t, -230); screen(); if (t > T.troffea) LBL("Frau Troffea", 320, 520, 80, "#ffe14a"); if (t > T.aufgeschrieben) chronik(t - T.aufgeschrieben, 780, 900, 0.75 * pop(t, T.aufgeschrieben)); if (t > T.allein) emoji("👀", 780, 1460, 110, pop(t, T.allein)); });
// --- s4: über dreißig ---
S(T.s4, T.s5, (t) => { strasse(t); menge(t, t > T.dreissig ? 14 : 4, 0.6); screen(); if (t > T.dreissig) LBL("30+", 540, 420, 160, "#ffe14a"); });
// --- s5: vierhundert ---
S(T.s5, T.s6, (t) => { strasse(t); menge(t, 28, 0.42, 120); screen(); if (t > T.vierhundert) LBL("bis zu 400", 540, 420, 130, "#e8303a"); });
// --- s6: Teaser – schlechteste Idee ---
S(T.s6, T.s7, (t) => { strasse(t); view(0, -560, 1.2); P(t, 0, HERR, { seed: 8, look: [0.3, -0.2], smile: 0.6, pose: (c) => { c.armR = { a: 2.8, b: 1.6, h: "point" }; c.browUp = 1; } }); screen(); if (t > T.schlechteste) { emoji("🤦", 820, 560, 150, pop(t, T.schlechteste)); LBL("schlechteste Idee", 540, 380, 84, "#e8303a"); } });
// --- s7: müde tanzen ---
S(T.s7, T.s8, (t) => { strasse(t); view(0, -560, 1.1); P(t, -180, HERR, { seed: 8, turn: 0.3, look: [0.5, -0.2], smile: 0.8, pose: (c) => { c.armR = { a: 2.9, b: 1.4, h: "thumb" }; } }); trof(t, 260, { muede: 1 }); screen(); emoji("💡", 360, 420, 120, pop(t, T.s7 + 0.2)); if (t > T.muede) LBL("„Einfach müde tanzen!“", 540, 600, 70, "#ffffff"); });
// --- s8: Bühne, Musiker, Tänzer ---
S(T.s8, T.s9, (t) => { strasse(t); buehne(t); menge(t, 7, 0.5, -80); screen(); if (t > T.buehne) LBL("Bühne", 540, 620, 90, "#ffe14a"); if (t > T.musiker) { emoji("🥁", 240, 960, 120, pop(t, T.musiker)); emoji("🪈", 840, 960, 120, pop(t, T.musiker + 0.15)); } if (t > T.taenzer) emoji("💰", 540, 420, 130, pop(t, T.taenzer)); });
// --- s9: Tag und Nacht ---
S(T.s9, T.s10, (t) => { const n = t > T.nacht ? Math.floor((t - T.nacht) * 2.5) % 2 : 0; strasse(t, { nacht: n }); buehne(t); menge(t, 7, 0.5, -80); screen(); noten(t, 540, 820, 380, 6); if (t > T.trommeln) emoji("🥁", 220, 520, 110, pop(t, T.trommeln)); });
// --- s10: nur schlimmer ---
S(T.s10, T.s11, (t) => { strasse(t); const n = Math.round(lerp(10, 28, ramp(t, T.schlimmer, T.s11))); menge(t, n, 0.42, 120); screen(); if (t > T.schlimmer) emoji("📈", 860, 480, 140, pop(t, T.schlimmer)); });
// --- s11: Erschöpfung ---
S(T.s11, T.s12, (t) => { strasse(t, { nacht: 1 }); menge(t, 10, 0.55, 0, 1); screen(); if (t > T.zusammen) emoji("😵", 260, 480, 130, pop(t, T.zusammen)); if (t > T.toten) emoji("🕯️", 820, 480, 130, pop(t, T.toten)); });
// --- s12: verboten ---
S(T.s12, T.s13, (t) => { strasse(t); view(0, -560, 1); P(t, 0, HERR, { seed: 8, look: [0, 0], smile: -0.6, pose: (c) => { c.brow = 1; c.armL = { a: -2.6, b: -0.6, h: "open" }; c.armR = { a: 2.6, b: 0.6, h: "open" }; } }); screen(); if (t > T.verboten) { stamp("VERBOTEN", 540, 420, pop(t, T.verboten)); emoji("🎵", 300, 640, 100); emoji("🚫", 300, 640, 150, pop(t, T.verboten + 0.2)); emoji("💃", 780, 640, 100); emoji("🚫", 780, 640, 150, pop(t, T.verboten + 0.3)); } });
// --- s13: Kapelle in den Bergen ---
S(T.s13, T.s14, (t) => { berge(t); screen(); kapelle(780, 1160, 0.9); view(0, -560, 0.5); for (let k = 0; k < 5; k++) person(t, -700 + k * 220 + (t - T.s13) * 120, MA[k], { seed: k + 20, turn: 0.8, s: 0.9, look: [0.6, 0], pose: (c) => walkPose(c, t + k) }); screen(); if (t > T.kapelle) LBL("Kapelle St. Veit", 540, 420, 84, "#ffe14a"); if (t > T.berge) emoji("⛰️", 220, 620, 110, pop(t, T.berge)); });
// --- s14: abgeklungen ---
S(T.s14, T.s15, (t) => { berge(t); screen(); kapelle(820, 1160, 0.8); view(0, -560, 1); P(t, -120, TROF, { seed: 6, look: [0, -0.1], smile: 0.8, pose: (c) => { c.eyeS = 0.3; } }); screen(); if (t > T.abgeklungen) { emoji("😮‍💨", 300, 520, 130, pop(t, T.abgeklungen)); LBL("Ruhe", 760, 420, 110, "#3aa85a"); } });
// --- s15: Hunger, Krankheiten, Angst ---
S(T.s15, T.s16, (t) => { strasse(t, { nacht: 1 }); screen(); sorgen(t, 220, 900, "🍞", "Hunger", t > T.hunger ? pop(t, T.hunger) : 0); sorgen(t, 540, 900, "🤒", "Krankheit", t > T.krankheiten ? pop(t, T.krankheiten) : 0); sorgen(t, 860, 900, "😨", "Angst", t > T.angst ? pop(t, T.angst) : 0); LBL("Warum?", 540, 480, 120, "#ffe14a"); });
// --- s16: Massenhysterie, Trance ---
S(T.s16, T.s17, (t) => { softBg(t, "#2a1a4a", "#5a2a6a"); if (t > T.trance) { ctx.save(); ctx.globalAlpha = 0.6; spiral(540, 900, 700, t, "#b88aff"); ctx.restore(); } menge(t, 7, 0.55, 0); screen(); if (t > T.massenhysterie) LBL("Massenhysterie", 540, 420, 100, "#ffe14a"); if (t > T.trance) LBL("Trance", 540, 1700, 100, "#b88aff"); });
// --- s17: Mutterkorn ---
S(T.s17, T.s18, (t) => { softBg(t, "#ffe9c8", "#f2c898"); screen(); brot(540, 900, 1.6, t > T.mutterkorn ? ramp(t, T.mutterkorn, T.mutterkorn + 0.6) : 0); if (t > T.mutterkorn) LBL("Mutterkorn 🍄", 540, 480, 96, "#7a3aef"); if (t > T.unwahrscheinlich) stamp("EHER NICHT", 540, 1380, pop(t, T.unwahrscheinlich)); });
// --- s18: Piç und die Hausaufgaben ---
S(T.s18, T.s19, (t) => { view(0, -560, 1); bgRoom({}); const hw = t > T.hausaufgaben; PICp(t, -120, { y: hw ? -Math.abs(Math.sin(t * 7.6)) * 24 : 0, smile: hw ? 1 : 0.3, teeth: hw ? 1 : 0, look: [hw ? -0.4 : 0.6, 0], pose: (c) => { if (hw) tanz(c, t); } }); screen(); rrect(640, 1150, 380, 60, 10, "#a0703a", { lw: 6 }); rect(680, 1210, 30, 300, "#7a5028", { lw: 5 }); rect(950, 1210, 30, 300, "#7a5028", { lw: 5 }); if (hw) { emoji("📚", 830, 1090, 120, pop(t, T.hausaufgaben)); emoji("😏", 260, 480, 120, pop(t, T.hausaufgaben + 0.2)); noten(t, 420, 700, 260, 5); } });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { strasse(t); menge(t, 7, 0.5, 0); view(0, -560, 0.9); PICp(t, 0, { y: -Math.abs(Math.sin(t * 7.6)) * 24, smile: 1, teeth: 1, pose: (c) => tanz(c, t) }); });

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
