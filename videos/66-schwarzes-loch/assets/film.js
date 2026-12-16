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
  if (sp.brush) rect(mx - 13, my - 25, 26, 15, shade(sp.hair, 0.8), { lw: 3.5 });
  if (sp.stache) shape([[mx - 26, my - 14], [mx, my - 20], [mx + 26, my - 14], [mx + 18, my - 6], [mx, my - 10], [mx - 18, my - 6]], shade(sp.hair, 0.85), { lw: 4.5 });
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
// ===== Video 66: Schwarzes Loch – Helfer =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const view = (x, y, z, shake = 0) => { setCam(x, y, z, 0, shake); applyCam(); };
const mixc = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(420, val.length * 48 + 110, lab.length * 21 + 80); rrect(-w / 2, -95, w, 190, 30, "#0a0c1aE0", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 88, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function emoji(ch, x, y, size, a = 1, rot = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px "Noto Color Emoji"`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ch, 0, 0); ctx.restore(); }

// ===== Weltall (Bildschirmraum) =====
function space(t, o = {}) { screen(); const g = ctx.createLinearGradient(0, 0, W * 0.3, H); g.addColorStop(0, o.top || "#0b0f2e"); g.addColorStop(0.55, o.mid || "#1a1446"); g.addColorStop(1, o.bot || "#2a0f3a"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Nebel-Wolken
  ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let k = 0; k < 6; k++) { const x = hash(k, 1, 66) * W, y = hash(k, 2, 66) * H, r = 300 + hash(k, 3, 66) * 400; const gg = ctx.createRadialGradient(x, y, 0, x, y, r);
    gg.addColorStop(0, ["#5a2a8a33", "#2a5a9a33", "#8a2a6a2a"][k % 3]); gg.addColorStop(1, "#00000000"); ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore();
  const sp = o.speed || 0, dir = o.dir || [-1, 0];
  for (let k = 0; k < 220; k++) { const z = 0.3 + hash(k, 5, 9) * 0.7; let x = (hash(k, 1, 9) * (W + 400) + dir[0] * t * sp * 900 * z) % (W + 400); if (x < 0) x += W + 400; x -= 200;
    let y = (hash(k, 2, 9) * (H + 400) + dir[1] * t * sp * 900 * z) % (H + 400); if (y < 0) y += H + 400; y -= 200;
    const tw = 0.6 + 0.4 * Math.sin(t * 3 + k), r = (1.2 + z * 2.6) * tw; ctx.fillStyle = k % 9 ? "#ffffff" : "#ffd9a0";
    if (sp > 0.3) { ctx.save(); ctx.strokeStyle = ctx.fillStyle; ctx.globalAlpha = 0.8; ctx.lineWidth = r * 1.3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dir[0] * sp * 60 * z, y - dir[1] * sp * 60 * z); ctx.stroke(); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } } }
// Warp-Streifen von der Mitte nach außen
function warp(t, cx, cy, a = 1) { if (a <= 0) return; screen(); ctx.save(); ctx.globalAlpha = a; ctx.lineCap = "round";
  for (let k = 0; k < 90; k++) { const ang = hash(k, 1, 31) * 6.283, u = (t * (0.8 + hash(k, 2, 31)) + hash(k, 3, 31)) % 1, r0 = 80 + u * u * 1400, r1 = r0 + 40 + u * 220;
    ctx.strokeStyle = k % 5 ? "#dfe8ff" : "#ffd28a"; ctx.lineWidth = 2 + u * 6; ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1); ctx.stroke(); } ctx.restore(); }

// Schwarzes Loch mit Akkretionsscheibe und Lichtring (gelinste Scheibe oben drüber). r = Radius des Schattens
function bhole(x, y, r, t, o = {}) { ctx.save(); ctx.translate(x, y); const spin = t * (o.spin || 1.2), tilt = o.tilt ?? 0.28, hot = o.hot ?? 1;
  // Glühen
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const gl = ctx.createRadialGradient(0, 0, r * 0.9, 0, 0, r * 3.4); gl.addColorStop(0, `rgba(255,170,60,${0.35 * hot})`); gl.addColorStop(1, "rgba(255,120,40,0)"); ctx.fillStyle = gl; ctx.fillRect(-r * 3.4, -r * 3.4, r * 6.8, r * 6.8); ctx.restore();
  const disk = (front) => { for (let k = 0; k < 7; k++) { const rr = r * (1.35 + k * 0.28), col = ["#fff6d0", "#ffe08a", "#ffc04a", "#ff9a3a", "#f06a2a", "#c8422a", "#8a2a3a"][k];
      ctx.save(); ctx.scale(1, tilt); ctx.beginPath(); if (front) ctx.arc(0, 0, rr, 0, Math.PI); else ctx.arc(0, 0, rr, Math.PI, 2 * Math.PI); ctx.lineWidth = r * 0.3; ctx.strokeStyle = col; ctx.globalAlpha = 0.95 - k * 0.06; ctx.stroke(); ctx.restore(); }
    // Wirbel-Striche
    ctx.save(); ctx.scale(1, tilt); ctx.lineCap = "round"; for (let k = 0; k < 26; k++) { const rr = r * (1.4 + hash(k, 1, 5) * 1.6), a0 = hash(k, 2, 5) * 6.283 + spin * (2.2 - rr / r * 0.5), len = 0.35;
      const inFront = Math.sin(a0 + len / 2) > 0; if (inFront !== front) continue; ctx.beginPath(); ctx.arc(0, 0, rr, a0, a0 + len); ctx.lineWidth = r * 0.05; ctx.strokeStyle = "#fffbe8"; ctx.globalAlpha = 0.55; ctx.stroke(); } ctx.restore(); };
  disk(false);
  // gelinster Bogen über dem Loch (Licht der Rückseite)
  ctx.save(); ctx.lineCap = "round"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(0, -r * 0.08, r * (1.2 + k * 0.16), r * (1.05 + k * 0.14), 0, Math.PI * 1.08, Math.PI * 1.92); ctx.lineWidth = r * 0.16; ctx.strokeStyle = ["#fff2c0", "#ffcc66", "#ff9a3a", "#d85a2a"][k]; ctx.globalAlpha = 0.85 - k * 0.15; ctx.stroke(); } ctx.restore();
  // Photonenring + Schatten
  ctx.beginPath(); ctx.arc(0, 0, r * 1.04, 0, 7); ctx.lineWidth = r * 0.07; ctx.strokeStyle = "#fff3c8"; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "#000000"; ctx.fill();
  disk(true); ctx.restore(); }

// Raumschiff (Seitenansicht nach rechts), Kollegin im Fenster
function ship(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  if (o.flame) { const f = 1 + 0.25 * Math.sin(t * 40); shape([[-430, -60], [-430 - 260 * f * o.flame, 0], [-430, 60]], "#ff9a2a", { lw: 6 }); shape([[-430, -30], [-430 - 150 * f * o.flame, 0], [-430, 30]], "#fff2a0", { lw: 4 }); }
  shape([[-300, -150], [-470, -260], [-380, -120]], "#d8433a", { lw: 7 }); shape([[-300, 150], [-470, 260], [-380, 120]], "#d8433a", { lw: 7 });
  rrect(-440, -80, 90, 160, 20, "#5a6070", { lw: 7 });
  shape([[-380, -150], [180, -150], [380, -70], [440, 0], [380, 70], [180, 150], [-380, 150]], "#eef1f6", { lw: 8 });
  rect(-330, -40, 460, 34, "#d8433a", { lw: 5 }); text("KNOBEL-1", -120, 70, 46, { font: "Nunito", weight: "900", fill: "#3a4a6a" });
  ell(250, -30, 78, 66, "#9fd4ff", { lw: 7 }); if (o.crew) { ctx.save(); ctx.beginPath(); ctx.ellipse(250, -30, 72, 60, 0, 0, 7); ctx.clip(); o.crew(); ctx.restore(); }
  flat(ellPts(225, -55, 22, 14), "#ffffff", 0.7);
  for (const k of [0, 1, 2]) ell(-260 + k * 90, -95, 16, 16, "#9fd4ff", { lw: 4 });
  ctx.restore(); }

// Astronaut: Ich im Raumanzug (Weltkoordinaten, Füße bei y)
CAST.ich = { skin: "#f0c8a6", hair: "#6b3b22", style: "short", top: "#eef0f5", topStyle: "jacket", pants: "#e2e5ec", shoes: "#8a90a0", bw: 1.18, hw: 70 };
CAST.kollegin = { ...CAST.emma, top: "#eef0f5", topStyle: "jacket", pants: "#e2e5ec", shoes: "#8a90a0" };
function helmet(hx, hy, glow = 0) { ctx.save(); ctx.beginPath(); ctx.arc(hx, hy + 6, 128, 0, 7); ctx.fillStyle = glow ? `rgba(255,140,80,${0.25 * glow})` : "rgba(170,215,255,0.18)"; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.beginPath(); ctx.arc(hx, hy + 6, 112, Math.PI * 1.15, Math.PI * 1.55); ctx.lineWidth = 14; ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineCap = "round"; ctx.stroke();
  rrect(hx - 120, hy + 104, 240, 46, 20, "#c8ccd6", { lw: 6 }); ctx.restore(); }
function astro(t, x, y, s, o = {}) { const sp = o.sp || CAST.ich; const cy0 = y - 260 * s; ctx.save(); ctx.translate(x, cy0); ctx.rotate(o.rot || 0); ctx.translate(-x, -cy0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(-115 + (o.turn || 0) * 30, -470, 230, 260, 40, "#b8bcc8", { lw: 7 }); if (o.jet) { const f = 1 + 0.3 * Math.sin(t * 45); for (const d of [-1, 1]) { shape([[d * 70 - 30, -210], [d * 70, -210 + 170 * f * o.jet], [d * 70 + 30, -210]], "#ff9a2a", { lw: 5 }); } }
  if (o.puff) for (let k = 0; k < 3; k++) flatEll(-60 + k * 60, -190 + o.puff * 80 - k * 20, 40 + o.puff * 30, 30 + o.puff * 20, "#c8ccd6", 0.8 * (1 - o.puff)); ctx.restore();
  const c = pose({ x, y, s, turn: o.turn ?? 0, blinkSeed: 5, look: o.look || [0, 0], smile: o.smile ?? 0.3, brow: o.brow || 0, browUp: o.browUp || 0, mo: o.mo || 0, open: o.open ?? 1, sweat: o.sweat || 0, blush: o.blush || 0, teeth: o.teeth || 0, noShadow: true });
  c.armL = { a: -0.6, b: 0.4, h: "open" }; c.armR = { a: 0.6, b: -0.4, h: "open" }; c.legL = { a: -0.2, b: 0.25 }; c.legR = { a: 0.25, b: -0.1 }; idle(c, t, 5); c.lean = o.lean || 0; c.tilt = o.tilt || 0;
  if (o.pose) o.pose(c); c.extra = (R, AL, AR, hx, hy) => helmet(hx, hy, o.glow || 0); drawChar(c, sp); ctx.restore(); return c; }
const thumbs = (c) => { c.armR = { a: 1.2, b: 1.7, h: "thumb" }; };
const point = (c) => { c.armR = { a: 1.6, b: 0.2, h: "point" }; };
const panic = (c) => { c.armL = { a: -2.5, b: -0.4, h: "open" }; c.armR = { a: 2.5, b: 0.4, h: "open" }; c.legL = { a: -0.5, b: 0.6 }; c.legR = { a: 0.5, b: -0.6 }; };

// Raumschiff-Innenraum (Bildschirmraum)
function cabin(t, o = {}) { screen(); ctx.fillStyle = "#3a4258"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 6; k++) rect(0, 180 + k * 320, W, 10, "#2e3548", { lw: 0 });
  ell(540, 760, 380, 380, "#1a1f30", { lw: 12 }); ctx.save(); ctx.beginPath(); ctx.arc(540, 760, 360, 0, 7); ctx.clip(); o.window ? o.window() : space(t); ctx.restore();
  ctx.beginPath(); ctx.arc(540, 760, 372, 0, 7); ctx.lineWidth = 26; ctx.strokeStyle = "#8a92a8"; ctx.stroke(); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; ell(540 + Math.cos(a) * 372, 760 + Math.sin(a) * 372, 9, 9, "#c8ccd8", { lw: 3 }); }
  rect(0, 1320, W, 600, "#2a3042", { lw: 6 }); for (let k = 0; k < 8; k++) ell(110 + k * 125, 1420, 26, 26, ["#ff4a4a", "#4aff8a", "#ffd24a", "#4ab8ff"][k % 4], { lw: 4 }); }
// Uhr am Handgelenk (Bildschirmraum)
function watch(x, y, s, t, rate = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(-70, -130, 140, 260, 30, "#3a3e4a", { lw: 6 }); ell(0, 0, 100, 100, "#f4f2ec", { lw: 8 });
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; line([[Math.sin(a) * 78, -Math.cos(a) * 78], [Math.sin(a) * 90, -Math.cos(a) * 90]], { lw: 5 }); }
  const a = t * rate * 6.283 / 6; line([[0, 0], [Math.sin(a) * 80, -Math.cos(a) * 80]], { lw: 6, stroke: "#d8433a" }); line([[0, 0], [Math.sin(a / 12) * 50, -Math.cos(a / 12) * 50]], { lw: 9 }); ell(0, 0, 10, 10, OUT, { lw: 0 }); ctx.restore(); }
// Erde mit Gesicht
function earth(x, y, r, t, o = {}) { ctx.save(); ctx.translate(x, y); ell(0, 0, r, r, "#3a8ad8", { lw: 8 }); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip();
  for (const [a, b, rx, ry] of [[-0.4, -0.3, 0.45, 0.3], [0.35, 0.1, 0.35, 0.45], [-0.2, 0.55, 0.3, 0.18]]) flatEll(a * r + Math.sin(t * 0.3) * r * 0.1, b * r, rx * r, ry * r, "#4ab86a", 1); ctx.restore();
  const sm = o.smile ?? 0.6; ell(-r * 0.3, -r * 0.1, r * 0.11, r * 0.14, "#ffffff", { lw: 5 }); ell(r * 0.3, -r * 0.1, r * 0.11, r * 0.14, "#ffffff", { lw: 5 }); ell(-r * 0.28, -r * 0.08, r * 0.05, r * 0.06, OUT, { lw: 0 }); ell(r * 0.32, -r * 0.08, r * 0.05, r * 0.06, OUT, { lw: 0 });
  line([[-r * 0.25, r * 0.25], [0, r * 0.25 + sm * r * 0.18], [r * 0.25, r * 0.25]], { lw: 7 }); ctx.restore(); }
// Kollegin am Fenster (für ship crew)
function kollegin(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0.3, blinkSeed: 9, look: o.look || [0.4, 0], smile: o.smile ?? 0.2, brow: o.brow || 0, open: o.open ?? 1, mo: o.mo || 0 }); idle(c, t, 9); if (o.pose) o.pose(c); drawChar(c, CAST.kollegin); return c; }
// Abo-Pause-Overlay
function aboCard(t, t0) { screen(); const a = pop(t, t0 + 0.4), b = pop(t, t0 + 0.8); ctx.save(); ctx.translate(540, 1500); ctx.scale(a, a); rrect(-360, -80, 720, 160, 40, "#e3262b", { lw: 8 }); text("🔔 ABONNIEREN", 0, 4, 76, { font: "Nunito", weight: "900", fill: "#fff" }); ctx.restore();
  ctx.save(); ctx.translate(540, 1690); ctx.scale(b, b); rrect(-220, -70, 440, 140, 40, "#ffffff", { lw: 8 }); text("❤️ LIKE", 0, 4, 70, { font: "Nunito", weight: "900", fill: "#e3262b" }); ctx.restore(); }

function hud(t) { if (t < T.s1 + 0.15 || t > T.s20) return;
  if (t < T.s2) hudBox("ENTFERNUNG", fmt(lerp(26000, 0, eio(ramp(t, T.s1 + 0.2, T.s2 + 0.1)))) + " Lichtjahre", "#9fd8ff");
  else if (t < T.s4) hudBox("MASSE", t > T.mio ? "4.000.000 × ☀️" : "???", "#ffd24a");
  else if (t < T.s5) hudBox("TEMPERATUR", t > T.grad ? "MILLIONEN °C" : "…", "#ff8a4a");
  else if (t >= T.s6 && t < T.s7) hudBox("TEMPO", fmt(lerp(10, 90000, Math.pow(ramp(t, T.s6, T.s7), 2))) + " km/s", "#ff5a6a");
  else if (t >= T.s9 && t < T.s10) hudBox("DEINE ZEIT · VON AUSSEN", (lerp(1, 0.02, ramp(t, T.s9, T.stehen))).toFixed(2) + " ×", "#ff8a8a");
  else if (t >= T.s10 && t < T.s11) hudBox("DEINE ZEIT · FÜR DICH", "1,00 ×", "#4aff9a");
  else if (t >= T.s11 && t < T.s12) hudBox("WEG ZURÜCK", t > T.zurueck ? "UNMÖGLICH" : "…", "#ff4a5a");
  else if (t >= T.s18 && t < T.s19) hudBox("NÄCHSTES SCHWARZES LOCH", t > T.lj2 ? "Hunderte Lichtjahre" : "…", "#4aff9a"); }
// ===== Shots Video 66: Was passiert, wenn du in ein Schwarzes Loch fällst? =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K, shake = 0) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0;
  view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u), shake); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const GLOVE = { sleeve: "#eef0f5", skin: "#e2e5ec" };
const floaty = (t, k = 0) => Math.sin(t * 1.6 + k) * 18;
const crewIn = (t, o = {}) => () => { ctx.save(); ctx.translate(250, 30); ctx.scale(0.28, 0.28); kollegin(t, 0, 300, 1, o); ctx.restore(); };

// --- Hook: Flash-Forward – du fällst direkt aufs Loch zu ---
S(0, T.s1, (t) => { space(t); screen(); bhole(540, 820, 230 + 60 * t, t, { spin: 2 }); warp(t, 540, 820, 0.7); screen();
  povArm(-1, 330 + Math.sin(t * 7) * 25, 1450, "open", GLOVE); povArm(1, 750 - Math.sin(t * 7) * 25, 1450, "open", GLOVE); SHAKE = 0.4; });
// --- s1: Flug zum Zentrum der Milchstraße ---
S(T.s1, T.s2, (t) => { const u = ramp(t, T.s1, T.s2); space(t, { speed: 1.3 }); screen(); ctx.save(); ctx.translate(540, 760); ctx.rotate(t * 0.15); ctx.scale(0.6 + u * 1.4, (0.6 + u * 1.4) * 0.45);
    for (let k = 0; k < 2; k++) { ctx.save(); ctx.rotate(k * Math.PI); ctx.beginPath(); for (let i = 0; i < 60; i++) { const a = i / 60 * 7, r = 40 + i * 9; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.lineWidth = 60; ctx.strokeStyle = "rgba(200,190,255,0.35)"; ctx.lineCap = "round"; ctx.stroke(); ctx.restore(); }
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 160); g.addColorStop(0, "#fff6d8"); g.addColorStop(1, "rgba(255,220,160,0)"); ctx.fillStyle = g; ctx.fillRect(-160, -160, 320, 320); ctx.restore();
  screen(); ship(540 + Math.sin(t * 2) * 20, 1250 + floaty(t), 1.0, t, { flame: 1, rot: -0.05, crew: crewIn(t, { smile: 0.7 }) });
  if (t > T.lj) comic("🌌 26.000 Lichtjahre", 540, 1600, 74, -0.04, pop(t, T.lj));
  if (t > T.lj + 0.7) { cabin(t, { window: () => { space(t, { speed: 1.3 }); } }); screen(); kollegin(t, 250, 1850, 1.3, { turn: 0.4, look: [0.5, -0.3], smile: 0.8 });
    astro(t, 800, 1850, 1.3, { turn: -0.3, look: [-0.4, -0.3], smile: 0.9, teeth: 1, pose: thumbs }); comic("NOCH 26.000 LJ", 540, 1000, 70, -0.03, pop(t, T.lj + 0.7), "#9fd8ff"); } });
// --- s2: Sagittarius A* taucht auf ---
S(T.s2, T.s3, (t) => { space(t); const z = lerp(0.55, 1, eout(ramp(t, T.s2, T.loch + 0.8))); screen(); bhole(540, 900, 240 * z, t); screen(); ship(220, 1500, 0.35, t, { flame: 0.5 });
  if (t > T.s2 + 0.2) comic("SAGITTARIUS A*", 540, 470, 80, -0.03, pop(t, T.s2 + 0.2), "#ffd24a");
  if (t > T.mio) { comic("× 4.000.000", 560, 1420, 96, 0.04, pop(t, T.mio), "#ffffff"); } if (t > T.sonne) emoji("☀️", 880, 1300, 110, pop(t, T.sonne));
  if (t > T.mio + 0.2) for (let k = 0; k < 14; k++) { const u = clamp((t - T.mio - 0.2 - k * 0.08) / 1.4); if (u <= 0 || u >= 1) continue; const a = k * 2.4 + u * 5, r = 620 * (1 - u); emoji("☀️", 540 + Math.cos(a) * r, 900 + Math.sin(a) * r * 0.6, 90 * (1 - u * 0.7), 1); } });
// --- s3: nicht mal Licht entkommt ---
S(T.s3, T.s4, (t) => { space(t); screen(); bhole(700, 820, 200, t); screen(); ship(170, 1350, 0.4, t, { rot: -0.4 });
  const u = ramp(t, T.licht - 0.4, T.s4 - 0.2), pts = []; for (let i = 0; i <= 30; i++) { const v = i / 30 * u, x = lerp(260, 700, v), y = lerp(1250, 820, v) + Math.sin(v * Math.PI) * -260 * v; pts.push([x, y]); }
  if (pts.length > 1) { ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = "#fff6a8"; ctx.lineWidth = 26; ctx.globalAlpha = 0.85; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore(); }
  if (t > T.s4 - 0.6) comic("💡 WEG!", 760, 1260, 90, 0.05, pop(t, T.s4 - 0.6), "#ff5a6a"); });
// --- s4: glühendes Gas ---
S(T.s4, T.s5, (t) => { space(t, { top: "#1a0a14", bot: "#3a1208" }); screen(); bhole(540, 980, 330, t * 2.2, { tilt: 0.42, spin: 2.5, hot: 1.4 }); if (t > T.grad) comic("🔥 MILLIONEN °C", 540, 1580, 90, -0.04, pop(t, T.grad), "#ffb03a"); SHAKE = 0.15; });
// --- s5: Weltraumspaziergang, Triebwerk fällt aus ---
S(T.s5, T.s6, (t) => { head(t, [[T.s5, 0, -260, 0.8], [T.kein, 40, -300, 1.0], [T.s6, 40, -300, 1.05]]); space(t); screen(); bhole(880, 420, 140, t); applyCam();
  ship(-560, -320, 0.9, t, { crew: crewIn(t) }); const off = t > T.aus; const p = off ? clamp((t - T.aus) / 0.8) : 0;
  astro(t, 60, 220 + floaty(t), 1, { jet: off ? 0 : 1, puff: off && p < 1 ? p : 0, turn: 0.2, smile: t > T.kein ? 0.8 : 0.2, brow: off && t < T.kein ? 0.6 : 0, look: [0.3, 0], pose: t > T.kein ? thumbs : null });
  if (off) comic("PUFF", 260, -120, 90, 0.1, pop(t, T.aus), "#c8ccd6"); if (t > T.kein) emoji("👍", -200, -700, 120, pop(t, T.kein)); });
// --- s6: Doch! Problem – du wirst angezogen ---
S(T.s6, T.s7, (t) => { const u = ramp(t, T.s6, T.s7); space(t, { speed: 0.3 + u * 1.5, dir: [-0.8, -0.6] }); screen(); bhole(760, 760, 220 + u * 160, t, { spin: 1.6 }); screen();
  ctx.save(); ctx.translate(lerp(250, 420, u), lerp(1450, 1150, u)); ctx.rotate(-0.6 + Math.sin(t * 3) * 0.2); astro(t, 0, 300, 0.75, { pose: panic, brow: 1, open: 1.3, mo: 0.8, smile: -0.8, sweat: 1, look: [0.6, -0.5] }); ctx.restore();
  if (t > T.problem) comic("PROBLEM!", 540, 1680, 110, -0.05, pop(t, T.problem), "#ff4a5a"); SHAKE = 0.2 + u * 0.6; });
// --- s7: Abo-Pause: Bild friert ein, du drehst dich zur Kamera ---
S(T.s7, T.s8, (t) => { const fr = T.s7 - 0.01; space(fr); screen(); bhole(760, 760, 380, fr); GRAY = 1 - ramp(t, T.weiter - 0.2, T.weiter + 0.1); screen();
  astro(t, 540, 1500, 1.25, { turn: 0, smile: 0.9, teeth: 1, look: [0, 0.1], pose: (c) => { c.armR = { a: 1.1, b: 1.2, h: "point" }; c.armL = { a: -0.5, b: 0.3, h: "open" }; } }); aboCard(t, T.s7);
  WHITE = flash(t, T.s7, 0.3, 0.9) + flash(t, T.weiter, 0.3, 0.8); });
// --- s8: Kollegin schaut aus dem Fenster ---
S(T.s8, T.s9, (t) => { cabin(t, { window: () => { space(t); screen(); bhole(620, 700, 150, t); screen(); ctx.save(); ctx.translate(560, 900); ctx.scale(0.18, 0.18); astro(t, 0, 0, 1, { pose: panic }); ctx.restore(); } }); screen();
  kollegin(t, 300, 1820, 1.5, { turn: 0.5, look: [0.6, -0.3], brow: 0.6, smile: -0.4, pose: (c) => { c.armR = { a: 2.3, b: 0.6, h: "open" }; } }); });
// --- s9: Von außen: du wirst langsam, rot, dunkel, bleibst stehen ---
S(T.s9, T.s10, (t) => { space(t); screen(); bhole(540, 760, 330, t); const red = ramp(t, T.rot - 0.2, T.dunkel), dk = ramp(t, T.dunkel - 0.1, T.stehen + 0.3), slow = 1 - eout(ramp(t, T.s9, T.stehen));
  const yy = lerp(1350, 1120, 1 - Math.pow(1 - ramp(t, T.s9, T.stehen + 0.4), 3)); ctx.save(); ctx.translate(540, yy); ctx.scale(0.75, 0.75); ctx.globalAlpha = 1 - dk * 0.6; astro(t * slow + T.s9 * (1 - slow), 0, 0, 1, { glow: red, pose: panic, look: [0, -0.5] }); ctx.restore();
  if (red > 0) { ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = red * 0.6 * (1 - dk); ctx.fillStyle = "#ff3a2a"; ctx.beginPath(); ctx.arc(540, yy - 160, 170, 0, 7); ctx.fill(); ctx.restore(); }
  if (t > T.stehen) emoji("⏸️", 860, 1420, 120, pop(t, T.stehen)); comic("SO SIEHT ES DEINE KOLLEGIN", 540, 1640, 52, -0.02, pop(t, T.s9 + 0.1), "#9fd8ff"); });
// --- s10: Deine Sicht: alles normal, Uhr tickt ---
S(T.s10, T.s11, (t) => { space(t); screen(); bhole(540, 600, 280 + 40 * ramp(t, T.s10, T.s11), t); screen(); povArm(-1, 300, 1500, "open", GLOVE); povArm(1, 780, 1380, "fist", GLOVE);
  watch(780, 1220, 1.3 + 0.2 * ramp(t, T.uhr - 0.3, T.uhr + 0.3), t, 1); if (t > T.uhr) comic("TICK TACK", 760, 950, 70, 0.06, pop(t, T.uhr), "#4aff9a"); });
// --- s11: Ereignishorizont ---
S(T.s11, T.s12, (t) => { const u = ramp(t, T.s11, T.zurueck); space(t); screen(); bhole(540, 900, lerp(330, 1400, eio(u)), t, { spin: 1.4 }); screen();
  astro(t, 540, 1700 + floaty(t), 0.9, { turn: 0, look: [0, -0.8], brow: 0.5, jet: t > T.trieb ? 1 : 0, pose: panic });
  if (t > T.horiz) comic("EREIGNISHORIZONT", 540, 640, 62, -0.03, pop(t, T.horiz), "#ffd24a"); if (t > T.zurueck) comic("⛔ KEIN ZURÜCK", 540, 790, 70, 0.03, pop(t, T.zurueck), "#ff4a5a");
  if (t > T.trieb) comic("…nützt nix", 800, 1420, 66, -0.05, pop(t, T.trieb + 0.4), "#c8ccd6"); });
// --- s12: drinnen – du spürst fast nichts ---
S(T.s12, T.s13, (t) => { screen(); const g = ctx.createRadialGradient(540, 900, 50, 540, 900, 1300); g.addColorStop(0, "#1a0e2a"); g.addColorStop(1, "#000000"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.5; for (let k = 0; k < 40; k++) { const a = hash(k, 1, 8) * 6.283 + t * 0.3, r = 500 + hash(k, 2, 8) * 500; ell(540 + Math.cos(a) * r, 900 + Math.sin(a) * r * 0.6, 4, 4, "#ffc88a", { lw: 0 }); } ctx.restore();
  astro(t, 540, 1350 + floaty(t), 1.1, { smile: 0.9, look: [0.2, 0], pose: (c) => { thumbs(c); c.armL = { a: -0.9, b: -0.8, h: "open" }; c.legL = { a: -0.4, b: 0.8 }; } });
  if (t > T.fast) comic("😌 FAST NICHTS", 540, 520, 90, -0.04, pop(t, T.fast), "#9fd8ff"); });
// --- s13: kleines Schwarzes Loch ---
S(T.s13, T.s14, (t) => { space(t); screen(); bhole(300, 720, 220, t); text("RIESE", 300, 420, 60, { font: "Nunito", weight: "900", fill: "#ffd24a", stroke: "#000", sw: 10 });
  const a = pop(t, T.klein); ctx.save(); ctx.translate(800, 1150); ctx.scale(a, a); bhole(0, 0, 60, t * 3, { spin: 4 }); ctx.restore(); if (t > T.klein) comic("KLEIN", 800, 960, 70, 0.05, a, "#ff8a8a");
  if (t > T.klein + 0.5) comic("⚠️ GEFÄHRLICHER", 540, 1550, 84, -0.04, pop(t, T.klein + 0.5), "#ff4a5a"); });
// --- s14: Füße werden stärker gezogen als der Kopf ---
S(T.s14, T.s15, (t) => { space(t); screen(); bhole(540, 1750, 90, t * 3, { spin: 4 }); astro(t, 540, 1250, 1, { pose: panic, brow: 0.9, look: [0, 0.6], smile: -0.6 });
  const fa = pop(t, T.fuss), ka = pop(t, T.kopf); ctx.save(); ctx.globalAlpha = 1; if (fa > 0) { ctx.save(); ctx.translate(540, 1420); ctx.scale(fa, fa); shape([[-50, -60], [50, -60], [50, 60], [100, 60], [0, 200], [-100, 60], [-50, 60]], "#ff4a5a", { lw: 7 }); ctx.restore(); text("STARK", 780, 1480, 64, { font: "Nunito", weight: "900", fill: "#ff4a5a", stroke: "#000", sw: 10 }); }
  if (ka > 0) { ctx.save(); ctx.translate(540, 520); ctx.scale(ka, ka); shape([[-25, -40], [25, -40], [25, 30], [50, 30], [0, 100], [-50, 30], [-25, 30]], "#9fd8ff", { lw: 6 }); ctx.restore(); text("SCHWACH", 780, 560, 58, { font: "Nunito", weight: "900", fill: "#9fd8ff", stroke: "#000", sw: 10 }); } ctx.restore(); });
// --- s15: Spaghettifizierung (lustig) ---
S(T.s15, T.s16, (t) => { space(t, { speed: 0.6, dir: [0, 1] }); screen(); bhole(540, 1800, 110, t * 3, { spin: 4 }); const st = lerp(1, 2.5, eio(ramp(t, T.nudel - 0.4, T.spag)));
  ctx.save(); ctx.translate(540, 1640); ctx.rotate(Math.sin(t * 5) * 0.08); ctx.scale(1 / Math.sqrt(st), st); astro(t, 0, 0, 0.9, { smile: 0.5, teeth: 1, brow: -0.3, look: [0, 0.4] }); ctx.restore();
  if (t > T.nudel) emoji("🍝", 850, 700, 150, pop(t, T.nudel), 0.2); if (t > T.spag) comic("SPAGHETTIFIZIERUNG", 540, 190, 74, -0.03, pop(t, T.spag), "#ffd24a"); });
// --- s16: im Riesen erst tief drinnen ---
S(T.s16, T.s17, (t) => { screen(); ctx.fillStyle = "#06040c"; ctx.fillRect(0, 0, W, H); const d = ramp(t, T.s16, T.s17);
  for (let k = 0; k < 14; k++) { const r = ((k / 14 + t * 0.25) % 1); ctx.beginPath(); ctx.arc(540, 960, r * 900, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(160,120,255,${0.35 * (1 - r)})`; ctx.stroke(); }
  ell(540, 960, 18, 18, "#ffffff", { lw: 0 }); ctx.save(); ctx.translate(540, lerp(300, 760, d)); ctx.scale(lerp(0.7, 0.35, d), lerp(0.7, 0.35, d) * lerp(1, 1.8, ramp(t, T.tief, T.s17))); astro(t, 0, 0, 1, { look: [0, 0.6], brow: 0.6, smile: -0.3 }); ctx.restore();
  if (t > T.tief) comic("⬇️ GANZ TIEF DRINNEN", 540, 1550, 80, -0.03, pop(t, T.tief), "#c8a8ff"); });
// --- s17: niemand weiß es ---
S(T.s17, T.s18, (t) => { space(t); screen(); bhole(540, 760, 260, t); comic("?", 540, 770, 300 + 20 * Math.sin(t * 6), 0.05 * Math.sin(t * 3), pop(t, T.s17 + 0.1), "#ffffff");
  if (t > T.niemand) { for (const [x, k] of [[260, 0], [820, 1]]) { const c = pose({ x, y: 1880, s: 1.05, turn: k ? -0.3 : 0.3, blinkSeed: 20 + k, look: [k ? -0.3 : 0.3, 0], brow: 0.5, browUp: 1, smile: 0, mo: 0.3 }); c.armL = { a: -1.9, b: -1.6, h: "open" }; c.armR = { a: 1.9, b: 1.6, h: "open" }; drawChar(c, k ? CAST.lehrer : CAST.oma); }
    comic("🤷 NIEMAND WEISS ES", 540, 1180, 80, -0.03, pop(t, T.niemand), "#ffd24a"); } });
// --- s18: nächstes Schwarzes Loch weit weg ---
S(T.s18, T.s19, (t) => { space(t); screen(); earth(260, 1300, 170, t, { smile: 0.4 + 0.5 * ramp(t, T.lj2, T.lj2 + 0.5) }); ctx.save(); ctx.translate(880, 480); ctx.scale(0.45, 0.45); bhole(0, 0, 120, t); ctx.restore();
  ctx.setLineDash([24, 20]); line([[400, 1180], [820, 560]], { lw: 7, stroke: "#9fd8ff" }); ctx.setLineDash([]); if (t > T.lj2) comic("HUNDERTE LICHTJAHRE", 600, 900, 64, -0.95, pop(t, T.lj2), "#9fd8ff"); });
// --- s19: Erde sicher – und du hoffentlich auch (Gag: Nudel-Astronaut winkt) ---
S(T.s19, T.s20, (t) => { space(t); screen(); earth(540, 1150, 330, t, { smile: 1 }); if (t > T.hoff) { const a = pop(t, T.hoff); ctx.save(); ctx.translate(840, 640); ctx.scale(a / 1.6, a * 1.6); astro(t, 0, 150, 0.45, { smile: 1, teeth: 1, pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); ctx.restore(); emoji("👋", 960, 480, 80, a); } });
// --- s20: Outro ---
S(T.s20, T.ende + 1, (t) => { space(t); screen(); bhole(540, 1550, 200, t); });
const FOC = [[540, 820], [540, 1250], [540, 900], [520, 1000], [540, 980], [540, 900], [420, 1200], [540, 1100], [420, 1150], [540, 1100], [780, 1200], [540, 1300], [540, 1050], [800, 1150], [540, 1000], [540, 900], [540, 700], [540, 1250], [540, 900], [700, 900], [540, 1300]];
SHOTS.forEach((sh, i) => (sh.f = FOC[i]));
// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; DARK = 0; SHAKE = 0; WOB = 0; HUE = 0; TUN = 0; GRAY = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  // Bildwechsel alle ~1,8 s: neuer Ausschnitt (Zoom/Schwenk um den Fokus) + leichte Fahrt – als Vektor-Transform
  const BD = (sh.b - sh.a) / Math.max(1, Math.round((sh.b - sh.a) / 1.8)), bk = Math.floor(lt / BD), bu = (lt - bk * BD) / BD, [fx, fy] = sh.f || [540, 900];
  const FR = [[1, 0], [1.22, -0.02], [1.08, 0.015], [1.32, 0]][bk % 4], bz = FR[0] * (1 + 0.05 * bu), ca = bz * Math.cos(FR[1]), sa = bz * Math.sin(FR[1]);
  BASE = [ca, sa, -sa, ca, fx - ca * fx + sa * fy, fy - sa * fx - ca * fy];
  ctx.save(); screen(); sh.fn(t, lt, sh.b - sh.a); ctx.restore(); BASE = [1, 0, 0, 1, 0, 0];
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (TUN > 0) { const r0 = lerp(1300, 80, TUN), tg = ctx.createRadialGradient(W / 2, H / 2, r0 * 0.4, W / 2, H / 2, r0); tg.addColorStop(0, "rgba(0,0,0,0)"); tg.addColorStop(1, "rgba(0,0,0,1)"); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H); }
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = Math.min(1, WHITE); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = "#000"; main.fillRect(0, 0, W, H); main.filter = GRAY > 0 ? `grayscale(${GRAY.toFixed(2)})` : HUE > 0 ? `hue-rotate(${Math.round(HUE * 160 * (0.6 + 0.4 * Math.sin(t * 2)))}deg) saturate(${1 + HUE * 0.6})` : WOB > 0 ? `blur(${(WOB * 2.5 * (0.5 + 0.5 * Math.sin(t * 3))).toFixed(1)}px)` : "none";
  if (WOB > 0) { const z = 1.06 + 0.03 * Math.sin(t * 1.7); main.translate(W / 2, H / 2); main.rotate(WOB * 0.05 * Math.sin(t * 1.3)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const blt = lt - bk * BD, cut = blt < 0.1 ? 1 - blt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
