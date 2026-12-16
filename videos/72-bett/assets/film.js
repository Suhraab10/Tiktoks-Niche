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
// ===== Video 68: Zu viel Wasser – Helfer =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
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
    if (o.pulse) { const p = 0.5 + 0.5 * Math.sin(t * 12); ctx.save(); ctx.globalAlpha = o.pulse * p; for (const d of [-1, 1]) line([[hx + d * 110, hy - 120], [hx + d * 160, hy - 160]], { lw: 10, stroke: "#ff3a3a" }); ctx.restore(); } };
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

// ===== Schlafzimmer bei Nacht (Seitenansicht, Weltkoordinaten) =====
function room(t, o = {}) { const day = o.day || 0, wall = mixc(o.hotel ? "#2a4a5a" : "#1e2a52", o.hotel ? "#e8d8b8" : "#c8d8f0", day);
  ctx.fillStyle = wall; ctx.fillRect(-3000, -3000, 6000, 3200); ground(mixc("#3a2e3a", "#b8987a", day), 0);
  rrect(-760, -1400, 420, 480, 16, mixc("#0e1638", "#a8d8f8", day), { lw: 8, stroke: "#f4efe4" }); line([[-550, -1400], [-550, -920]], { lw: 8, stroke: "#f4efe4" });
  if (day < 0.5) { ell(-650, -1290, 44, 44, "#fff6c8", { lw: 0 }); for (let k = 0; k < 4; k++) ell(-720 + k * 70, -1050 - hash(k, 2) * 200, 5, 5, "#ffffff", { lw: 0 }); }
  if (o.hotel) { emoji("🌴", -450, -1000, 170); emoji("🧳", 660, -110, 200); } else { rect(250, -1350, 260, 330, "#3a6a8a", { lw: 5 }); text("⚽", 380, -1185, 150, {}); } }
// Bett von der Seite; mattress top bei y = -300
function bedSide(x = 0, o = {}) { rect(x - 560, -620, 60, 620, "#8a5a3a", { lw: 6 }); rect(x + 500, -420, 60, 420, "#8a5a3a", { lw: 6 }); rect(x - 520, -300, 1050, 120, "#f4f0e8", { lw: 6 }); rect(x - 520, -180, 1050, 70, "#8a5a3a", { lw: 6 });
  if (o.rail) { rect(x - 500, -560, 1000, 22, "#e8c88a", { lw: 5 }); for (let k = 0; k <= 10; k++) rect(x - 500 + k * 98, -560, 16, 260, "#e8c88a", { lw: 4 }); } }
// liegende Figur: Kopf links; turn = Seitenlage
function sleeper(t, x, y, o = {}) { ctx.save(); ctx.translate(x + 263 * (o.s || 1), y); ctx.rotate(-Math.PI / 2 + (o.rot || 0)); const c = pose({ x: 0, y: 0, s: o.s || 1, turn: 0, blinkSeed: 3, look: [0, 0], open: o.awake ? 1 : 0.08, smile: o.smile ?? 0.3, mo: o.mo || 0, brow: o.brow || 0, browUp: o.browUp || 0, sweat: o.sweat || 0 });
  c.armL = o.armL || { a: -0.15, b: -0.1, h: "open" }; c.armR = o.armR || { a: 0.15, b: 0.1, h: "open" }; if (o.legs) o.legs(c); c.extra = o.extra || null; drawChar(c, o.cast || CAST.ich); ctx.restore();
  if (o.blanket !== false) { ctx.save(); ctx.translate(x, y); shape([[-150 * (o.s || 1), -80], [300 * (o.s || 1), -70], [310 * (o.s || 1), 40], [-160 * (o.s || 1), 40]], o.blanketCol || "#5a7ad8", { lw: 6 }); ctx.restore(); } }
function zzz(x, y, t, a = 1) { for (let k = 0; k < 3; k++) { const u = (t * 0.6 + k / 3) % 1; text("Z", x + u * 80, y - u * 160, 40 + u * 40, { font: "Nunito", weight: "900", fill: `rgba(255,255,255,${a * (1 - u)})` }); } }
// Bett von oben (Bildschirmraum)
function bedTop(cx, cy, t, o = {}) { const w = o.w || 480, h = 850; rrect(cx - w / 2 - 30, cy - h / 2 - 60, w + 60, h + 90, 26, "#8a5a3a", { lw: 7 }); rrect(cx - w / 2, cy - h / 2, w, h, 20, "#f4f0e8", { lw: 6 });
  rrect(cx - w / 2 + 40, cy - h / 2 + 20, w - 80, 130, 40, "#ffffff", { lw: 5 });
  const m = o.map || 0; if (m > 0) { ctx.save(); ctx.globalAlpha = m * (o.blur ? 0.35 + 0.2 * Math.sin(t * 3) : 0.85);
    for (const d of [-1, 1]) { const g = ctx.createLinearGradient(cx + d * w / 2, 0, cx + d * (w / 2 - 110), 0); g.addColorStop(0, o.alarm ? "rgba(255,40,40,0.95)" : "rgba(255,90,90,0.8)"); g.addColorStop(1, "rgba(255,90,90,0)"); ctx.fillStyle = g; ctx.fillRect(Math.min(cx + d * w / 2, cx + d * (w / 2 - 110)), cy - h / 2, 110, h); }
    ctx.strokeStyle = "#3ac8ff"; ctx.lineWidth = 3; ctx.setLineDash([14, 12]); for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(cx - w / 2 + k * w / 6, cy - h / 2); ctx.lineTo(cx - w / 2 + k * w / 6, cy + h / 2); ctx.stroke(); }
    for (let k = 1; k < 9; k++) { ctx.beginPath(); ctx.moveTo(cx - w / 2, cy - h / 2 + k * h / 9); ctx.lineTo(cx + w / 2, cy - h / 2 + k * h / 9); ctx.stroke(); } ctx.setLineDash([]); ctx.restore(); } }
function topKid(x, y, ang, t, o = {}) { const s = (o.s || 1) * 0.82; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); rrect(-140, -150, 280, 560, 60, o.col || "#5a7ad8", { lw: 7 });
  line([[-140, -60], [140, -60]], { lw: 6, stroke: "#3a5ab8" }); ell(0, -240, 80, 88, CAST.ich.skin, { lw: 7 }); shape([[-82, -250], [-70, -320], [0, -340], [70, -320], [82, -250], [40, -285], [-40, -285]], CAST.ich.hair, { lw: 6 });
  line([[-34, -225], [-14, -225]], { lw: 5 }); line([[14, -225], [34, -225]], { lw: 5 }); ctx.restore(); }
function hud(t) { if (t < T.s1 + 0.2 || t > T.s13) return; if (t >= T.s6 && t < T.s7) return;
  const u = clamp((t - T.s1) / (T.s13 - T.s1)), m = Math.round(22 * 60 + u * 8 * 60), hh = Math.floor(m / 60) % 24, mm = m % 60;
  hudBox("🌙 NACHT", String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0") + "   🔄 " + Math.round(u * 36) + "×", "#bfd8ff"); }
const thumbs = (c) => { c.armR = { a: 1.2, b: 1.7, h: "thumb" }; };
// ===== Shots Video 72: Warum fällst du nachts nicht aus dem Bett? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const nightBg = (t, c1 = "#141c3a", c2 = "#2a2a5a") => { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
// Rollen von oben: x-Versatz + Drehwinkel, wackelt dabei
const roll = (u) => [Math.sin(u * Math.PI) * 0, 0];
// Seitenansicht: schlafendes Kind im Bett, flip = auf die andere Seite gedreht
function bedScene(t, o = {}) { room(t, o); bedSide(0, o); const f = o.flip ?? 1; ctx.save(); ctx.scale(f, 1); sleeper(t, -10, -360, o); ctx.restore(); if (!o.awake) zzz(-330 * f, -520, t, o.zz ?? 1); }
const sensDots = (t, a) => { if (a <= 0) return; const J = [[-200, -390], [-120, -400], [-40, -380], [80, -370], [190, -365], [-150, -330]]; ctx.save(); ctx.globalAlpha = a;
  for (const [k, [x, y]] of J.entries()) { const b = 0.5 + 0.5 * Math.sin(t * 8 + k); ell(x, y, 16 + 8 * b, 16 + 8 * b, "#3ae8ff", { lw: 4, stroke: "#ffffff" }); } ctx.restore(); };
const signals = (t, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; for (const [k, [x, y]] of [[-120, -400], [-40, -380], [80, -370], [190, -365]].entries()) { for (let j = 0; j < 3; j++) { const u = (t * 1.2 + j / 3 + k * 0.2) % 1; ell(lerp(x, -330, u), lerp(y, -420, u), 9, 9, "#ffe14a", { lw: 0 }); } } ctx.restore(); };

// --- s0 Hook: von oben, Kind rollt zur Kante und stoppt ---
S(0, T.s1, (t) => { nightBg(t); const u = ramp(t, 0.2, 1.8), back = ramp(t, 2.6, T.s1); bedTop(540, 1120, t); topKid(540 + 190 * eio(u) - 140 * eio(back), 1200, 0.25 * Math.sin(u * Math.PI) , t);
  comic("🛏️ WARUM NICHT RUNTER?", 540, 570, 70, -0.03, pop(t, 0.3), "#ffe14a"); if (t > 1.8 && t < 2.9) comic("?!", 900, 850, 140, 0.1, pop(t, 1.8), "#ff5a5a"); });
// --- s1: 8 Stunden, dutzende Male gedreht ---
S(T.s1, T.s2, (t) => { head(t, [[T.s1, 0, -600, 0.85], [T.s2, 0, -480, 1.05]]); const k = Math.floor(Math.max(0, t - T.dutz) * 1.6); bedScene(t, { flip: k % 2 ? -1 : 1 });
  screen(); comic("⏰ 8 STUNDEN", 540, 640, 90, -0.04, pop(t, T.acht), "#bfd8ff"); if (t > T.dutz) comic("🔄 DUTZENDE MALE", 540, 1540, 84, 0.03, pop(t, T.dutz), "#ffe14a"); });
// --- s2: sieht nichts, denkt nichts – morgens nie am Boden ---
S(T.s2, T.s3, (t) => { if (t < T.boden - 0.2) { view(-330, -440, 2.0); bedScene(t, { zz: 1 }); screen(); comic("👀 ❌   💭 ❌", 540, 660, 90, -0.03, pop(t, T.nichts), "#ffffff"); }
  else { head(t, [[T.boden, 0, -560, 0.9], [T.s3, 0, -520, 1.0]]); bedScene(t, { day: 1, awake: true, smile: 0.9, zz: 0 }); screen(); comic("☀️ MORGENS: NOCH DRIN ✔", 540, 660, 64, -0.03, pop(t, T.boden), "#3a8a3a"); } });
// --- s3: Bett nicht so breit ---
S(T.s3, T.s4, (t) => { nightBg(t); bedTop(540, 1120, t); topKid(540, 1200, 0, t); comic("WIE GEHT DAS? 🤔", 540, 600, 70, -0.03, pop(t, T.s3 + 0.1), "#ffffff");
  if (t > T.breit - 0.4) { const a = pop(t, T.breit - 0.4); ctx.save(); ctx.globalAlpha = a; line([[300, 1560], [780, 1560]], { lw: 8, stroke: "#ffe14a" }); shape([[300, 1560], [340, 1535], [340, 1585]], "#ffe14a", { lw: 0 }); shape([[780, 1560], [740, 1535], [740, 1585]], "#ffe14a", { lw: 0 }); ctx.restore(); comic("NUR SO BREIT!", 540, 1650, 80, 0.02, a, "#ffe14a"); } });
// --- s4: ein Sinn, von dem kaum jemand weiß; die 5 Sinne ---
S(T.s4, T.s5, (t) => { nightBg(t, "#1a1430", "#3a2a5a"); const E = ["👁️", "👂", "👃", "👅", "✋"], L = ["SEHEN", "HÖREN", "RIECHEN", "SCHMECKEN", "FÜHLEN"];
  E.forEach((e, k) => { const t0 = lerp(T.sehen, T.fuehlen, k / 4), a = pop(t, t0); const x = 540 + (k - 2) * 170; emoji(e, x, 1000, 130, a); if (a > 0) text(L[k], x, 1110, 30, { font: "Nunito", weight: "900", fill: "#ffffff" }); });
  comic("EIN GEHEIMER SINN 🤫", 540, 640, 64, -0.03, pop(t, T.sinn), "#ffe14a"); if (t > T.fuehlen + 0.6) comic("+ NR. 6 ❓", 540, 1420, 120, 0.04, pop(t, T.fuehlen + 0.6), "#3ae8ff"); });
// --- s5: Propriozeption – Körper weiß, wo er ist ---
S(T.s5, T.s6, (t) => { if (t < T.weiss - 0.2) { nightBg(t, "#1a1430", "#3a2a5a"); comic("PROPRIO-", 540, 820, 140, -0.03, pop(t, T.proprio), "#3ae8ff"); comic("ZEPTION", 540, 980, 140, -0.03, pop(t, T.proprio + 0.25), "#3ae8ff"); }
  else { view(-150, -560, 1.25); room(t, { day: 1 }); const k = ramp(t, T.weiss, T.weiss + 1.0); kid(t, -150, 0, 1, { open: 0.08, smile: 0.6, turn: 0, pose: (c) => { c.armR = { a: lerp(0.15, 0.9, k), b: lerp(0.1, 2.6, k), h: "point" }; } });
    screen(); comic("AUGEN ZU – FINGER AUF DIE NASE 👃", 540, 660, 44, -0.03, pop(t, T.weiss), "#ffe14a"); if (t > T.weiss + 1.2) comic("TRIFFT! ✔", 540, 1540, 100, 0.03, pop(t, T.weiss + 1.2), "#3a8a3a"); } });
// --- s6: Abo-Pause ---
S(T.s6, T.s7, (t) => { head(t, [[T.s6, 0, -560, 0.9], [T.s7, 0, -520, 1.25]]); bedScene(t); screen(); emoji("👶", 540, 440, 170, pop(t, T.teaser), Math.sin(t * 4) * 0.15); comic("KINDER?! 😱", 540, 640, 96, -0.04, pop(t, T.teaser), "#ff7ab8"); comic("GLEICH 👀", 540, 1540, 90, 0.04, pop(t, T.teaser + 0.8), "#ffe14a"); WHITE = flash(t, T.s6, 0.3, 0.6); });
// --- s7: Sensoren in Muskeln + Gelenken melden ans Gehirn ---
S(T.s7, T.s8, (t) => { head(t, [[T.s7, 0, -420, 1.5], [T.s8, -100, -420, 1.7]]); bedScene(t, { blanket: false, zz: 0 }); sensDots(t, ramp(t, T.sensor - 0.2, T.sensor + 0.3)); signals(t, ramp(t, T.melden, T.melden + 0.3));
  screen(); comic("📡 WINZIGE SENSOREN", 540, 660, 80, -0.03, pop(t, T.sensor), "#3ae8ff"); if (t > T.melden) { emoji("🧠", 160, 820, 120, pop(t, T.melden)); comic("„SO LIEGST DU!“", 540, 1540, 84, 0.03, pop(t, T.melden + 0.3), "#ffe14a"); } });
// --- s8: arbeiten auch im Schlaf ---
S(T.s8, T.s9, (t) => { head(t, [[T.s8, 0, -560, 0.95], [T.s9, 0, -480, 1.15]]); bedScene(t, { zz: 1, blanket: false }); sensDots(t, 1); signals(t, 1);
  screen(); comic("DAS BESTE:", 540, 640, 80, -0.03, pop(t, T.beste), "#ffffff"); if (t > T.schlaefst) comic("AUCH IM SCHLAF 💤 ✔", 540, 1540, 80, 0.03, pop(t, T.schlaefst), "#3ae8ff"); });
// --- s9: unsichtbare Karte der Bettkante ---
S(T.s9, T.s10, (t) => { nightBg(t); bedTop(540, 1120, t, { map: ramp(t, T.kante - 0.2, T.kante + 0.8) }); topKid(540, 1200, 0, t); comic("🔬 FORSCHER VERMUTEN…", 540, 570, 64, -0.03, pop(t, T.s9 + 0.1), "#ffffff");
  if (t > T.kante) emoji("🧠", 900, 560, 120, pop(t, T.kante)); if (t > T.karte) comic("🗺️ UNSICHTBARE KARTE", 540, 1660, 74, 0.03, pop(t, T.karte), "#3ae8ff"); });
// --- s10: zu weit gerollt → leiser Alarm → zurück ---
S(T.s10, T.s11, (t) => { nightBg(t); const go = eio(ramp(t, T.rollst, T.alarm)), bk = eio(ramp(t, T.zurueck - 0.3, T.zurueck + 0.8)), al = t > T.alarm && t < T.zurueck + 0.6;
  bedTop(540, 1120, t, { map: 1, alarm: al && Math.sin(t * 18) > 0 }); topKid(540 + 200 * go - 200 * bk, 1200, 0.3 * Math.sin(go * Math.PI) - 0.3 * Math.sin(bk * Math.PI), t);
  if (al) { comic("🚨 KANTE!", 540, 570, 110, -0.04, pop(t, T.alarm), "#ff5a5a"); } else if (t > T.zurueck) comic("ZURÜCK – OHNE AUFZUWACHEN 😴", 540, 570, 54, -0.03, pop(t, T.zurueck), "#3ae8ff"); else comic("ROLL… ROLL…", 540, 570, 74, -0.03, pop(t, T.rollst), "#ffffff"); });
// --- s11: zweiter Trick: Muskeln fast aus ---
S(T.s11, T.s12, (t) => { head(t, [[T.s11, 0, -500, 1.2], [T.s12, 0, -420, 1.4]]); bedScene(t, { blanket: false, zz: 1 }); const a = ramp(t, T.aus - 0.2, T.aus + 0.4);
  if (a > 0) for (const [k, [x, y]] of [[-120, -400], [80, -370], [190, -365], [-40, -380]].entries()) emoji("🔒", x, y - 40, 70, pop(t, T.aus + k * 0.15));
  screen(); comic("TRICK NR. 2", 540, 640, 90, -0.03, pop(t, T.trick), "#ffe14a"); if (t > T.aus) comic("MUSKELN: AUS 🔌", 540, 1540, 90, 0.03, pop(t, T.aus), "#ff7ab8"); });
// --- s12: Traum Fußball – aber kein Tritt ---
S(T.s12, T.s13, (t) => { view(0, -620, 0.95); bedScene(t, { zz: 0 }); screen(); thought(620, 560, 600, 570, "", 10, pop(t, T.traeumst));
  if (t > T.fussball) { ctx.save(); ctx.beginPath(); ctx.ellipse(620, 560, 270, 160, 0, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = "#6ac85a"; ctx.fillRect(300, 570, 640, 360); const u = (t * 1.3) % 1; emoji("⚽", 520 + u * 260, 600 - Math.sin(u * Math.PI) * 120, 80); emoji("🥅", 820, 580, 120); ctx.restore(); }
  if (t > T.treten) comic("ECHTES BEIN: 🔒 BLEIBT LIEGEN", 540, 1540, 58, 0.03, pop(t, T.treten), "#ffe14a"); else comic("IM TRAUM ⚽", 540, 1540, 84, 0.03, pop(t, T.traeumst), "#ffffff"); });
// --- s13: warum fallen Kinder raus? ---
S(T.s13, T.s14, (t) => { view(150, -480, 0.95); room(t, {}); bedSide(0); const f = ramp(t, T.kinder - 0.3, T.kinder + 0.5);
  if (f <= 0) { sleeper(t, 150, -340, { s: 0.7, blanketCol: "#e85a8a" }); } else { const x = 150 + f * 300, y = -340 + f * f * 300; sleeper(t, x, y, { s: 0.7, blanket: false, awake: f > 0.9, browUp: 1, mo: 0.6 }); }
  if (f >= 1) { SHAKE = flash(t, T.kinder + 0.5, 0.4, 0.6); screen(); comic("PLUMPS!", 700, 1080, 100, 0.08, pop(t, T.kinder + 0.5), "#ff7ab8"); }
  screen(); comic("ABER WARUM KINDER? 🤔", 540, 640, 62, -0.03, pop(t, T.s13 + 0.1), "#ffffff"); });
// --- s14: Körpersinn noch im Training, Karte unscharf ---
S(T.s14, T.s15, (t) => { nightBg(t); bedTop(540, 1120, t, { map: 1, blur: 1, w: 400 }); topKid(540 + 60 * Math.sin(t * 1.5), 1200, 0.2 * Math.sin(t), t, { s: 0.7, col: "#e85a8a" });
  comic("🏋️ NOCH IM TRAINING", 540, 570, 74, -0.03, pop(t, T.trainiert - 0.3), "#ffe14a"); if (t > T.schlechter) comic("KARTE UNSCHARF 🌫️", 540, 1660, 80, 0.03, pop(t, T.schlechter), "#ff7ab8"); });
// --- s15: Kinder bewegen sich mehr – einmal im Kreis ---
S(T.s15, T.s16, (t) => { nightBg(t); bedTop(540, 1120, t, { w: 400 }); const r = eio(ramp(t, T.kreis - 0.2, T.s16 - 0.2)) * Math.PI * 2; topKid(540 + 40 * Math.sin(t * 3), 1140, r + (t < T.kreis ? 0.4 * Math.sin(t * 4) : 0), t, { s: 0.7, col: "#e85a8a" });
  comic("VIEL MEHR BEWEGUNG", 540, 570, 64, -0.03, pop(t, T.mehr), "#ffffff"); if (t > T.kreis) comic("🔄 360°!", 540, 1660, 110, 0.03, pop(t, T.kreis), "#ffe14a"); });
// --- s16: Kinderbett mit Gitter ---
S(T.s16, T.s17, (t) => { view(0, -560, 0.9); room(t, {}); const f = ramp(t, T.gitter - 0.6, T.gitter); bedSide(0, {}); sleeper(t, 150 + f * 200, -340, { s: 0.7, blanketCol: "#e85a8a" }); bedSide(0, { rail: 1 });
  screen(); if (t > T.gitter) { comic("BONK! 😄", 760, 1250, 80, 0.08, pop(t, T.gitter), "#ff7ab8"); comic("GITTER ✔", 540, 640, 110, -0.04, pop(t, T.gitter + 0.2), "#3a8a3a"); } });
// --- s17: Erwachsene im fremden Bett im Urlaub ---
S(T.s17, T.s18, (t) => { view(150, -500, 0.9); room(t, { hotel: 1, day: 0.15 }); bedSide(0); const f = ramp(t, T.urlaub - 0.9, T.urlaub - 0.2);
  if (f <= 0) sleeper(t, -10, -360, { cast: CAST.lehrer, blanketCol: "#e8e0c8" }); else { const x = -10 + f * 420, y = -360 + f * f * 310; sleeper(t, x, y, { cast: CAST.lehrer, blanket: false, awake: f > 0.9, browUp: 1, mo: 0.7 }); }
  screen(); comic("🏨 FREMDES BETT", 540, 640, 90, -0.03, pop(t, T.fremd), "#ffe14a"); if (f >= 1) { comic("PLUMPS!", 760, 1080, 100, 0.08, pop(t, T.urlaub - 0.2), "#ff7ab8"); SHAKE = flash(t, T.urlaub - 0.2, 0.4, 0.6); } });
// --- s18: Gehirn kennt die Karte noch nicht ---
S(T.s18, T.s19, (t) => { nightBg(t, "#1a1430", "#3a2a5a"); emoji("🧠", 540, 760, 240, pop(t, T.s18)); thought(540, 1250, 520, 570, "", 10, pop(t, T.kennt - 0.3));
  if (t > T.kennt) { emoji("🗺️", 480, 1250, 150, pop(t, T.kennt)); comic("❓", 650, 1230, 140, 0.1, pop(t, T.kennt + 0.3), "#ff5a5a"); } comic("NEUES BETT = KEINE KARTE", 540, 480, 64, -0.03, pop(t, T.s18 + 0.2), "#ffe14a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-60, -520, 1.0); room(t, { day: 1 }); bedSide(300); kid(t, -300, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });
const FOC = [[540, 1050], [540, 900], [540, 900], [540, 1050], [540, 1000], [540, 900], [540, 900], [540, 900], [540, 900], [540, 1050], [540, 1050], [540, 900], [540, 900], [540, 900], [540, 1050], [540, 1050], [540, 900], [540, 900], [540, 900], [450, 900]];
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
  const FR = [[1, 0, 0, 0], [1.24, -0.035, 70, 0], [1.1, 0.03, 0, -60], [1.34, 0, -70, 20], [1.16, -0.025, 0, 50]][(bk + SHOTS.indexOf(sh)) % 5], bz = FR[0] * (1 + 0.06 * bu), pnx = (bu - 0.5) * FR[2], pny = (bu - 0.5) * FR[3], ca = bz * Math.cos(FR[1]), sa = bz * Math.sin(FR[1]);
  BASE = [ca, sa, -sa, ca, fx - ca * fx + sa * fy + pnx, fy - sa * fx - ca * fy + pny];
  ctx.save(); screen(); sh.fn(t, lt, sh.b - sh.a); ctx.restore(); BASE = [1, 0, 0, 1, 0, 0];
  WHITE = Math.max(WHITE, flash(t, 0, 0.25, 0.7)); SHAKE = Math.max(SHAKE, flash(t, 0.05, 0.4, 0.6)); // Hook-Punch
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 570, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (TUN > 0) { const r0 = lerp(1300, 80, TUN), tg = ctx.createRadialGradient(W / 2, H / 2, r0 * 0.4, W / 2, H / 2, r0); tg.addColorStop(0, "rgba(0,0,0,0)"); tg.addColorStop(1, "rgba(0,0,0,1)"); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H); }
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = Math.min(1, WHITE); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = "#000"; main.fillRect(0, 0, W, H); main.filter = GRAY > 0 ? `grayscale(${GRAY.toFixed(2)})` : HUE > 0 ? `hue-rotate(${Math.round(HUE * 160 * (0.6 + 0.4 * Math.sin(t * 2)))}deg) saturate(${1 + HUE * 0.6})` : WOB > 0 ? `blur(${(WOB * 2.5 * (0.5 + 0.5 * Math.sin(t * 3))).toFixed(1)}px)` : "none";
  if (WOB > 0) { const z = 1.06 + 0.03 * Math.sin(t * 1.7); main.translate(W / 2, H / 2); main.rotate(WOB * 0.05 * Math.sin(t * 1.3)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
    { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { const tz = ty === 1 ? 1.4 - 0.4 * te : ty === 2 ? 1.45 - 0.45 * te : 1.2 - 0.2 * te, tr = ty === 2 ? (1 - te) * 0.22 * (si % 8 < 4 ? 1 : -1) : 0; main.translate(W / 2, H / 2); main.rotate(tr); main.scale(tz, tz); main.translate(-W / 2, -H / 2); } }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); // Übergang am Shot-Anfang: Wischer / Zoom-Stoß / Dreh / Kran – im Wechsel
  { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { main.save(); main.globalAlpha = 0.3; for (const k of [-2, -1, 1, 2]) { if (ty === 0) main.drawImage(buf, k * 70 * (1 - te), 0); else if (ty === 3) main.drawImage(buf, 0, k * 90 * (1 - te)); else { const z = 1 + k * 0.05 * (1 - te); main.drawImage(buf, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); } } main.restore(); } } main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const blt = lt - bk * BD, cut = blt < 0.1 ? 1 - blt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
