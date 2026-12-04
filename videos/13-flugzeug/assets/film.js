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
// ===== Video 13: Flugzeug-Welten (Cockpit, Außenansicht, Kabine, Tower, Fluss) =====
Object.assign(CAST, {
  copilot: { skin: "#e9bb98", hair: "#3a2418", style: "bun", top: "#f2f0ea", topStyle: "sweater", pants: "#24304d", shoes: "#2a2a2a", bw: 0.95, lash: true, lips: true, hw: 68, headset: true, tie: true },
  lotse: { skin: "#c98f68", hair: "#2a1d18", style: "short", top: "#5d7088", topStyle: "sweater", pants: "#3a3a3a", shoes: "#2a2a2a", bw: 1.1, hw: 72, headset: true },
  pilot: { skin: "#eec4a2", hair: "#5a3a22", style: "cap", cap: "#24304d", top: "#f2f0ea", topStyle: "sweater", pants: "#24304d", shoes: "#2a2a2a", bw: 1.12, hw: 72, tie: true, stache: true },
  stewardess: { skin: "#f2c9a8", hair: "#c4562a", style: "bun", top: "#c0453a", topStyle: "jacket", pants: "#24304d", shoes: "#2a2a2a", bw: 0.92, lash: true, lips: true, hw: 66 },
});
// Headset / Krawatte als Extra
function crewExtra(c, sp) {
  const old = c.extra;
  c.extra = (R, AL, AR) => {
    if (sp.tie) { const n = R(c.turn * 8, -436); shape([[n[0] - 10, n[1]], [n[0] + 10, n[1]], [n[0] + 14, n[1] + 120], [n[0], n[1] + 140], [n[0] - 14, n[1] + 120]], "#24304d", { lw: 4 }); for (const s of [-1, 1]) { const p = R(s * 64 * (sp.bw || 1), -428); rect(p[0] - 26, p[1] - 6, 52, 14, "#d9b44a", { lw: 3.5 }); } }
    if (sp.headset && c.vis > 0.5) { const h = R(c.turn * 10, -526); const hx = h[0] + c.hdx, hy = h[1] + c.hdy; line([[hx - 78, hy], [hx - 70, hy - 80], [hx, hy - 104], [hx + 70, hy - 80], [hx + 78, hy]], { lw: 9, stroke: "#2a2a2e" }); ell(hx - 76, hy + 6, 18, 28, "#3a3a40", { lw: 4.5 }); ell(hx + 76, hy + 6, 18, 28, "#3a3a40", { lw: 4.5 }); line([[hx - 76, hy + 30], [hx - 40, hy + 64], [hx - 8 + c.turn * 20, hy + 62]], { lw: 5, stroke: "#2a2a2e" }); }
    if (old) old(R, AL, AR);
  };
  return c;
}
function CC(name, o, who, k) { const c = pose(o); if (who) { const m = talk(who, TNOW, k); if (m > 0) c.mo = Math.max(c.mo, m * 0.85); } crewExtra(c, CAST[name]); drawChar(c, CAST[name]); return c; }

// ---------- Flugzeug von der Seite (Nase rechts) ----------
function planeSide(o = {}) {
  const t = TNOW;
  shape([[-560, -70], [-690, -400], [-590, -405], [-430, -70]], "#c8453a", { lw: 6 });
  text("714", -590, -250, 64, { font: "Nunito", weight: "900", fill: "#f4ecdc", rot: -1.2 });
  shape([[-520, 40], [-700, -10], [-640, 0]], "#c8453a", { lw: 5 });
  // ferner Flügel
  shape([[60, -40], [260, -40], [-80, -170], [-180, -170]], "#8a929c", { lw: 5 });
  shape([[-730, -30], [-660, -95], [590, -100], [690, -84], [758, -34], [770, 10], [712, 66], [600, 98], [-560, 98], [-720, 36]], "#f4f1ea", { lw: 6.5, inner: () => {
    ctx.fillStyle = "#3a6ab0"; ctx.fillRect(-760, 16, 1540, 22);
    flat([[-760, 50], [780, 50], [780, 110], [-760, 110]], "#000", 0.08);
  } });
  for (let i = 0; i < 22; i++) rrect(-480 + i * 44, -54, 22, 30, 8, "#5a7f9c", { lw: 3 });
  rect(-560, -70, 44, 110, null, { lw: 4 }); rect(480, -70, 44, 110, null, { lw: 4 });
  shape([[620, -70], [690, -70], [722, -40], [640, -40]], "#3d5468", { lw: 4.5 });
  text("SKYLINE", -60, 72, 46, { font: "Nunito", weight: "900", fill: "#3a6ab0" });
  // naher Flügel + Triebwerk
  shape([[-140, 40], [180, 40], [-260, 230], [-400, 230]], "#a5adb6", { lw: 6 });
  const shake = o.engShake ? Math.sin(t * 60) * 5 : 0;
  rrect(-170 + shake, 120, 300, 104, 46, "#b9c1ca", { lw: 6 }); ell(118 + shake, 172, 18, 48, "#2a2d33", { lw: 5 }); flat([[-170, 196], [120, 196], [120, 222], [-170, 222]], "#000", 0.1);
  if (o.fire) flames(-170, 172, o.fire, t);
}
function flames(x, y, a, t) {
  for (let k = 0; k < 5; k++) { const L = (90 + 50 * Math.sin(t * 17 + k * 2)) * a; shape([[x, y - 36 + k * 16], [x - L * 0.5, y - 50 + k * 18 + Math.sin(t * 23 + k) * 12], [x - L, y - 20 + k * 10], [x - L * 0.6, y + 10 + k * 8]], k % 2 ? "#f2a33a" : "#e8553a", { lw: 4.5, wob: 2.4 }); }
  ell(x - 10, y, 34 * a, 30 * a, "#f6e27a", { lw: 0 });
}
function smokeTrail(x, y, n, a, t, col = "#5a5a60") { for (let k = 0; k < n; k++) { const u = k / n, r = 40 + k * 18; ell(x - 120 - k * 110 + Math.sin(t * 3 + k) * 14, y - k * 10 + Math.cos(t * 2 + k) * 10, r, r * 0.8, col, { lw: 4, alpha: a * (1 - u) * 0.85 }); } }
function cloudSea(t, y0, spd = 400, col = "#f4f1ea", dark = "#d8dee6") {
  ctx.fillStyle = dark; ctx.fillRect(-8000, y0 + 60, 16000, 4000);
  for (let i = 0; i < 40; i++) { const x = ((i * 397 - t * spd) % 6000 + 6000) % 6000 - 3000, r = 140 + hash(i, 1, 1) * 120; ell(x, y0 + hash(i, 2, 2) * 90, r * 1.4, r * 0.7, col, { lw: 4.5 }); }
}
// ---------- Bodenblick durch die Frontscheibe (einfache Perspektive) ----------
const CITY = Array.from({ length: 90 }, (_, i) => { const side = i % 2 ? 1 : -1, h = (k) => hash(i, k, 13); return { X: side * (380 + h(1) * 1600), Z: 300 + h(2) * 9000, w: 140 + h(3) * 200, bh: 60 + h(4) * 320, col: FACADE[i % FACADE.length] }; });
function groundView(o) { // o: h (Höhe), fwd (Vorwärts), bridgeZ
  const f = 900, h = o.h, P = (X, Y, Z) => { const d = Math.max(20, Z - o.fwd); return [X * f / d, (h - Y) * f / d]; };
  ctx.fillStyle = "#8c9a6e"; ctx.fillRect(-6000, 0, 12000, 6000);
  // Fluss
  const rv = []; for (const Z of [o.fwd + 12000, o.fwd + 120]) { const a = P(-300, 0, Z), b = P(300, 0, Z); rv.push(a, b); }
  shape([rv[0], rv[1], rv[3], rv[2]], "#5f8fb0", { lw: 5, inner: () => { for (let k = 0; k < 14; k++) { const Z = ((k * 400 - o.fwd) % 5600 + 5600) % 5600 + 80; const a = P(-120, 0, Z), b = P(40, 0, Z); line([a, b], { lw: 3, stroke: "#d6e6ef" }); } } });
  const L = CITY.map((b) => ({ ...b, Z: ((b.Z - o.fwd) % 9300 + 9300) % 9300 + 200 })).sort((a, b) => b.Z - a.Z);
  for (const b of L) { const p0 = P(b.X - b.w / 2, 0, b.Z + o.fwd), p1 = P(b.X + b.w / 2, b.bh, b.Z + o.fwd), w = p1[0] - p0[0], hh = p0[1] - p1[1]; rect(p0[0], p1[1], w, hh, b.col, { lw: 3.5, inner: w > 40 ? () => { ctx.fillStyle = "#e9eef2"; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) ctx.fillRect(p0[0] + w * (0.12 + c * 0.3), p1[1] + hh * (0.1 + r * 0.22), w * 0.16, hh * 0.12); } : null }); }
  if (o.bridgeZ && o.bridgeZ - o.fwd > 30) { const Z = o.bridgeZ, a = P(-700, 40, Z), b = P(700, 30, Z), c = P(700, 0, Z); rect(a[0], a[1], b[0] - a[0], (c[1] - a[1]) * 0.35, "#b8604a", { lw: 5 }); for (const X of [-160, 160]) { const t0 = P(X, 120, Z), t1 = P(X, 0, Z); rect(t0[0] - 10 * 900 / (Z - o.fwd), t0[1], 20 * 900 / (Z - o.fwd), t1[1] - t0[1], "#b8604a", { lw: 4 }); } }
}
function outsideView(o) { // innerhalb der Scheiben-Clip-Region, Weltkoordinaten Cockpit
  const t = TNOW;
  ctx.save(); ctx.translate(0, -1120); ctx.rotate(o.bank || 0); ctx.translate(0, o.pitch || 0);
  const g = ctx.createLinearGradient(0, -900, 0, 0); g.addColorStop(0, o.dusk ? "#6f8fc0" : "#5f97cf"); g.addColorStop(1, "#cfe2ee"); ctx.fillStyle = g; ctx.fillRect(-4000, -4000, 8000, 4000);
  if (o.mode === "cruise") { ctx.save(); ctx.scale(0.5, 0.5); cloudSea(t, 60, 300); ctx.restore(); for (let i = 0; i < 4; i++) cloud(((i * 700 - t * 120) % 2800 + 2800) % 2800 - 1400, -500 - i * 90, 1.2); }
  else if (o.mode === "ground") groundView(o);
  else if (o.mode === "water") { ctx.fillStyle = "#5f8fb0"; ctx.fillRect(-4000, 0, 8000, 4000); for (let k = 0; k < 18; k++) { const y = 20 + k * k * 6 + ((t * 300) % 60); line([[-3000, y], [3000, y]], { lw: 3, stroke: "#d6e6ef" }); } }
  ctx.restore();
  if (o.splash) { ctx.save(); ctx.globalAlpha = o.splash; ctx.fillStyle = "#d9ecf4"; ctx.fillRect(-4000, -4000, 8000, 8000); ctx.restore(); }
  if (o.drops) for (let i = 0; i < 26; i++) { const x = -950 + hash(i, 1, 4) * 1900, y = -1500 + ((hash(i, 2, 4) * 900 + t * (60 + hash(i, 3, 4) * 140)) % 900); shape([[x, y - 20], [x + 10, y + 8], [x, y + 16], [x - 10, y + 8]], "#e8f3f8", { lw: 3, alpha: o.drops }); line([[x, y - 20], [x, y - 80]], { lw: 3, stroke: "#e8f3f8", alpha: o.drops * 0.6 }); }
}
const PANES = [[[-1000, -1500], [-70, -1560], [-60, -720], [-980, -730]], [[70, -1560], [1000, -1500], [980, -730], [60, -720]], [[1080, -1440], [1600, -1300], [1600, -760], [1090, -740]]];
function screenBox(x, y, w, h, draw) { rrect(x - 10, y - 10, w + 20, h + 20, 10, "#1e2026", { lw: 5 }); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = "#0e1a26"; ctx.fillRect(x, y, w, h); if (draw) draw(x, y, w, h); ctx.restore(); line([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], { lw: 4 }); }
function pfd(x, y, w, h, o) { // künstlicher Horizont + Höhe
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-(o.bank || 0)); const p = (o.pitch || 0) * 0.3;
  ctx.fillStyle = "#3f7fc4"; ctx.fillRect(-w, -h * 2 + p, w * 2, h * 2); ctx.fillStyle = "#8a5a32"; ctx.fillRect(-w, p, w * 2, h * 2); ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w, p); ctx.lineTo(w, p); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = "#f2c94a"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + w / 2 - 70, y + h / 2); ctx.lineTo(x + w / 2 - 20, y + h / 2); ctx.moveTo(x + w / 2 + 20, y + h / 2); ctx.lineTo(x + w / 2 + 70, y + h / 2); ctx.stroke();
  ctx.fillStyle = "#0e1a26"; ctx.fillRect(x + w - 92, y, 92, h); ctx.fillStyle = o.alt < 300 ? "#ff5a4a" : "#7dff8a"; ctx.font = "900 34px Nunito"; ctx.textAlign = "center"; ctx.fillText(Math.max(0, Math.round(o.alt)) + "", x + w - 46, y + h / 2 + 12);
}
function cockpit(o) {
  const t = TNOW;
  ctx.fillStyle = "#454a54"; ctx.fillRect(-3000, -3000, 6000, 6000);
  shape([[-1700, -3200], [1900, -3200], [1700, -1640], [-1500, -1640]], "#3a3f48", { lw: 6 });
  for (let i = 0; i < 40; i++) { const x = -1100 + (i % 10) * 230, y = -2500 + Math.floor(i / 10) * 200; rrect(x, y, 120, 80, 10, i % 7 === 3 ? "#5a8a6a" : "#5a606a", { lw: 4 }); line([[x + 60, y + 40], [x + 60, y + 6]], { lw: 6, stroke: "#d9d9d9" }); }
  rect(-1200, -1700, 2900, 160, "#3a3f48", { lw: 6 });
  for (const P of PANES) { const path = pathOf(P, true); ctx.save(); ctx.clip(path); outsideView(o); ctx.restore(); shape(P, null, { lw: 9, stroke: "#2a2d33" }); flat([P[0], [lerp(P[0][0], P[1][0], 0.35), lerp(P[0][1], P[1][1], 0.35)], [lerp(P[3][0], P[2][0], 0.12), lerp(P[3][1], P[2][1], 0.12)], P[3]], "#ffffff", 0.07); }
  rect(-70, -1580, 140, 880, "#3a3f48", { lw: 6 });
  // Blendschutz mit Warnlampen + Feuergriffen
  shape([[-1250, -740], [1650, -760], [1650, -600], [-1250, -590]], "#2b2e35", { lw: 6 });
  const flash = o.alarm && Math.floor(t * 4) % 2 === 0;
  for (const x of [-620, 640]) { rrect(x - 70, -720, 140, 80, 12, flash ? "#ff3a2a" : "#6a2a26", { lw: 5 }); text("WARNING", x, -680, 26, { font: "Nunito", weight: "900", fill: flash ? "#fff4e0" : "#c9a09a" }); }
  for (const [x, lab, on] of [[-150, "ENG 1", o.fire1], [150, "ENG 2", o.fire2]]) { const pull = (lab === "ENG 2" ? o.pull2 : 0) || 0; rrect(x - 70, -710 + pull * 40, 140, 60, 10, on && Math.floor(t * 5) % 2 ? "#ff3a2a" : "#b8322a", { lw: 5 }); text(lab + " FIRE", x, -680 + pull * 40, 24, { font: "Nunito", weight: "900", fill: "#fff4e0" }); }
  // Instrumententafel
  shape([[-1250, -600], [1650, -600], [1650, 600], [-1250, 600]], "#3a3e46", { lw: 6 });
  const dead = o.dead || 0;
  screenBox(-760, -560, 330, 300, (x, y, w, h) => { pfd(x, y, w, h, o); if (dead) { ctx.fillStyle = `rgba(14,26,38,${dead})`; ctx.fillRect(x, y, w, h); } });
  screenBox(-400, -560, 330, 300, (x, y, w, h) => { ctx.strokeStyle = "#7dff8a"; ctx.lineWidth = 3; for (const r of [80, 150, 220]) { ctx.beginPath(); ctx.arc(x + w / 2, y + h - 20, r, Math.PI, 2 * Math.PI); ctx.stroke(); } ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(x + w / 2, y + h - 50); ctx.lineTo(x + w / 2 - 14, y + h - 20); ctx.lineTo(x + w / 2 + 14, y + h - 20); ctx.fill(); if (o.airport) { ctx.fillStyle = "#4ad8ff"; ctx.font = "900 26px Nunito"; ctx.fillText("✈ EDDF 38 km", x + w / 2 + 40, y + 40); } });
  screenBox(-40, -560, 330, 300, (x, y, w, h) => { for (const [i, ok] of [[0, !o.fail1], [1, !o.fire2 && !o.off2]]) { const cx = x + 85 + i * 160, cy = y + 120; ctx.strokeStyle = ok ? "#7dff8a" : "#ff5a4a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, 58, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke(); const v = ok ? 0.82 + 0.02 * Math.sin(t * 3 + i) : 0.05; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(Math.PI * (0.8 + 1.4 * v)) * 50, cy + Math.sin(Math.PI * (0.8 + 1.4 * v)) * 50); ctx.stroke(); }
    ctx.font = "900 30px Nunito"; ctx.textAlign = "left"; if (o.fire2 && Math.floor(t * 4) % 2 === 0) { ctx.fillStyle = "#ff5a4a"; ctx.fillText("ENG 2 FIRE", x + 20, y + 230); } if (o.fail1) { ctx.fillStyle = "#ffb03a"; ctx.fillText("ENG 1 FAIL", x + 20, y + 270); } });
  screenBox(330, -560, 330, 300, (x, y, w, h) => pfd(x, y, w, h, o));
  for (let i = 0; i < 18; i++) { const x = -720 + (i % 9) * 150, y = -200 + Math.floor(i / 9) * 110; rrect(x, y, 90, 60, 10, (o.alarm && i % 5 === 0 && flash) ? "#ff7a4a" : "#5a606a", { lw: 4 }); }
  // Schubhebel
  rrect(-160, -10, 320, 400, 20, "#30343b", { lw: 6 });
  for (const i of [0, 1]) { const push = o.throttle || 0; tube([[-60 + i * 120, 300], [-60 + i * 120, 120 - push * 80]], 26, 26, "#2a2a2e", { lw: 4.5 }); rrect(-100 + i * 120, 80 - push * 80, 80, 50, 14, "#d9d9d9", { lw: 4.5 }); }
  // Steuerhorn
  tube([[-420, 900], [-420, -100]], 80, 70, "#2a2a2e", { lw: 6 });
  const yb = o.yoke || 0;
  ctx.save(); ctx.translate(-420, -130 + yb * 60); ctx.scale(1.35, 1.35); ctx.rotate(-(o.bank || 0) * 0.6);
  tube([[-170, -60], [-160, 30], [160, 30], [170, -60]], 64, 64, "#2a2a2e", { lw: 6 }); rrect(-80, -20, 160, 90, 20, "#3a3a40", { lw: 5 }); text("714", 0, 26, 34, { font: "Nunito", weight: "900", fill: "#c9cdd4" });
  if (o.ptt) ell(150, -70, 16, 16, "#ff5a4a", { lw: 4 });
  ctx.restore();
  // Copilotin
  if (!o.noCo) { const c = pose(Object.assign({ x: 640, y: -330, s: 1.65, turn: -0.55, look: [-0.7, 0], smile: 0.3, thigh: 0.3, shin: 0.6, armL: { a: -0.3, b: -0.9, h: "open" }, armR: { a: 0.3, b: -0.4, h: "open" } }, o.co || {})); idle(c, t, 7); CC("copilot", c, "C");
    const top = c.y - 175 * c.s; shape([[c.x - 330 * c.s, top], [c.x + 900, top - 30], [c.x + 900, top + 2000], [c.x - 380 * c.s, top + 2000]], "#30343b", { lw: 6 }); rrect(c.x - 250 * c.s, top + 40, 220, 90, 14, "#5a606a", { lw: 4 }); }
}
// Hände am Steuerhorn (Bildschirmkoordinaten aus Welt berechnen)
function toScreen(x, y) { const p = ctx.getTransform().transformPoint(new DOMPoint(x, y)); return [p.x, p.y]; }
function pilotHands(o = {}) {
  const yb = o.yoke || 0, b = (o.bank || 0) * 0.6;
  const L = o.L || toScreen(-420 - Math.cos(b) * 230, -130 + yb * 60 - 50 + Math.sin(b) * 230);
  const R = o.R || toScreen(-420 + Math.cos(b) * 230, -130 + yb * 60 - 50 - Math.sin(b) * 230);
  screen();
  const sl = { sleeve: "#24304d", cuff: true, vis: 1 };
  if (!o.noL) povArm(-1, L[0], L[1], o.poseL || "fist", sl);
  if (!o.noR) povArm(1, R[0], R[1], o.poseR || "fist", sl);
}
// ---------- Kabine (Blick nach hinten den Gang entlang) ----------
function cabin(o) {
  const t = TNOW;
  ctx.fillStyle = "#e7e1d4"; ctx.fillRect(-3000, -3000, 6000, 6000);
  shape([[-1400, -1700], [1400, -1700], [420, -1000], [-420, -1000]], "#d9d2c2", { lw: 6 });
  for (const s of [-1, 1]) {
    shape([[s * 1400, -1700], [s * 420, -1000], [s * 420, -740], [s * 1400, -1160]], "#ece6da", { lw: 6 });
    for (let k = 0; k < 5; k++) { const u = k / 5; rrect(s * lerp(1250, 470, u) - 30, lerp(-1080, -820, u), 60, 90 - k * 10, 20, "#9fc3d8", { lw: 4 }); }
  }
  shape([[-420, -1000], [420, -1000], [1400, 1200], [-1400, 1200]], "#8a7a9a", { lw: 6 });
  shape([[-90, -1000], [90, -1000], [300, 1200], [-300, 1200]], "#6a5a7a", { lw: 4 });
  const rows = 5;
  for (let r = rows - 1; r >= 0; r--) {
    const sc = 1 - r * 0.15, yb = 520 - r * 300 * (1 - r * 0.06);
    for (const s of [-1, 1]) for (const i of [0, 1]) {
      const x = s * (210 + i * 290) * sc, idx = r * 4 + (s > 0 ? 2 : 0) + i, ex = EXTRA[idx % EXTRA.length];
      rrect(x - 125 * sc, yb - 560 * sc, 250 * sc, 470 * sc, 40 * sc, "#3d5a8a", { lw: 5 });
      rrect(x - 105 * sc, yb - 560 * sc, 210 * sc, 70 * sc, 24 * sc, "#e8e2d4", { lw: 4 });
      const p = pose({ x, y: yb + 60 * sc, s: 0.95 * sc, noShadow: true, thigh: 0.3, shin: 0.6, look: [-x / 2000, 0.2], blinkSeed: idx });
      if (o.mood === "calm") { p.smile = 0.4; p.mo = idx % 3 === 0 ? 0.25 * Math.abs(Math.sin(t * 6 + idx)) : 0; idle(p, t, idx); }
      else if (o.mood === "panic") { p.eyeS = 1.3; p.pupil = 0.5; p.browUp = 1; p.mo = 0.7 + 0.25 * Math.sin(t * 12 + idx); p.smile = -0.5; p.armL = { a: -2.6 - 0.2 * Math.sin(t * 9 + idx), b: -0.4, h: "open" }; p.armR = { a: 2.6 + 0.2 * Math.sin(t * 9 + idx), b: 0.4, h: "open" }; p.hdx = Math.sin(t * 25 + idx) * 6; }
      else if (o.mood === "brace") { p.hdy = 50; p.tilt = 0.1 * s; p.open = 0.1; p.armL = { a: -2.9, b: -1.2, h: "open" }; p.armR = { a: 2.9, b: 1.2, h: "open" }; p.brow = -0.6; }
      else if (o.mood === "up") { p.eyeS = 1.15; p.browUp = 0.8; p.look = [0, -1]; p.mo = 0.15; p.smile = -0.1; }
      else if (o.mood === "joy") { p.smile = 1; p.teeth = 1; p.mo = 0.35 + 0.2 * Math.sin(t * 8 + idx); p.armL = { a: -2.5, b: -0.5, h: "fist" }; p.armR = { a: 2.5 + 0.2 * Math.sin(t * 7 + idx), b: 0.5, h: "fist" }; p.hop = Math.abs(Math.sin(t * 6 + idx)) * 10; }
      drawChar(p, ex);
      rrect(x - 135 * sc, yb - 30 * sc, 270 * sc, 90 * sc, 30 * sc, "#33507e", { lw: 5 });
      if (o.masks) { const sw = Math.sin(t * 3 + idx) * 0.25 * o.masks; const top = yb - 820 * sc, L = 200 * sc * o.masks; ctx.save(); ctx.translate(x + 60 * sc, top); ctx.rotate(sw); line([[0, 0], [0, L]], { lw: 3, stroke: "#f6f1e6" }); ell(0, L + 20 * sc, 28 * sc, 24 * sc, "#f2c94a", { lw: 4 }); ctx.restore(); }
    }
  }
}
// ---------- Tower ----------
function towerRoom(o) {
  const t = TNOW;
  ctx.fillStyle = "#3a4558"; ctx.fillRect(-3000, -3000, 6000, 6000);
  shape([[-1500, -1700], [1500, -1700], [1500, -650], [-1500, -650]], "#a9c6da", { lw: 7, inner: () => {
    for (let i = 0; i < 22; i++) { const x = -1500 + i * 140, hh = 180 + hash(i, 3, 9) * 420; rect(x, -650 - hh, 120, hh, ["#7f93a8", "#8fa0b0", "#6f8296"][i % 3], { lw: 4 }); }
    ctx.fillStyle = "#5f8fb0"; ctx.fillRect(-1500, -740, 3000, 90);
    if (o.plane) { ctx.save(); ctx.translate(400 - (t % 10) * 30, -1200 + (t % 10) * 20); ctx.scale(0.12, 0.12); ctx.rotate(0.15); planeSide({ fire: 1 }); ctx.restore(); }
  } });
  for (const x of [-700, 0, 700]) rect(x - 20, -1700, 40, 1050, "#2c3546", { lw: 5 });
  if (o.mid) o.mid();
  shape([[-1500, -300], [1500, -300], [1500, 1200], [-1500, 1200]], "#4a5262", { lw: 6 });
  screenBox(-480, -600, 520, 300, (x, y, w, h) => { const cx = x + w / 2, cy = y + h / 2; ctx.strokeStyle = "#3dff7a"; ctx.lineWidth = 3; for (const r of [50, 100, 150]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); } const a = t * 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 200, cy + Math.sin(a) * 200); ctx.stroke(); ctx.fillStyle = Math.floor(t * 4) % 2 ? "#ff5a4a" : "#ffd04a"; ctx.beginPath(); ctx.arc(cx + 70, cy - 40, 12, 0, 7); ctx.fill(); ctx.font = "900 26px Nunito"; ctx.fillText("714 SQ7700", cx + 90, cy - 50); });
}
// ---------- Fluss + Stadt (Seitenansicht) ----------
function riverSide(o = {}) {
  const t = TNOW;
  sky("#6fa2d2", "#dfe9ee", -3000, -200);
  cloud(-600, -1500, 1.4); cloud(900, -1300, 1.1);
  for (let i = -14; i <= 14; i++) { const hh = 300 + hash(i, 5, 5) * 700, x = i * 260; rect(x - 110, -150 - hh, 220, hh, ["#9aa8b8", "#b0b9c4", "#8b99aa", "#a8a29a"][(i + 20) % 4], { lw: 5, inner: () => { for (let r = 0; r < hh / 90 - 1; r++) for (let c = 0; c < 3; c++) { ctx.fillStyle = "#e9eef2"; ctx.fillRect(x - 80 + c * 60, -150 - hh + 40 + r * 90, 32, 44); } } }); }
  rect(-5000, -170, 10000, 60, "#7d8b62", { lw: 5 });
  ctx.fillStyle = "#5f8fb0"; ctx.fillRect(-6000, -110, 12000, 4000);
  for (let k = 0; k < 22; k++) { const y = -80 + k * k * 4 + k * 20, x0 = ((k * 233 + t * 40) % 600) - 3000; for (let x = x0; x < 3000; x += 600) line([[x, y], [x + 160, y]], { lw: 4, stroke: "#d6e6ef" }); }
  if (o.bridge !== undefined) { const bx = o.bridge; rect(bx - 1600, -520, 3200, 70, "#b8604a", { lw: 6 }); for (const s of [-700, 700]) { rect(bx + s - 40, -1100, 80, 1000, "#b8604a", { lw: 6 }); for (let k = 1; k < 8; k++) line([[bx + s, -1080], [bx + s + (s > 0 ? -1 : 1) * k * 85, -520]], { lw: 3, stroke: "#5a3a2a" }); } }
}
function splash(x, y, s, u) { // u: 0..1 Fortschritt
  if (u <= 0 || u >= 1) return; const a = 1 - u;
  for (let k = 0; k < 14; k++) { const an = -Math.PI * (0.1 + 0.8 * (k / 13)), r = (200 + 500 * u) * s * (0.6 + hash(k, 1, 6) * 0.6); ell(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.9, (90 + 140 * u) * s, (80 + 110 * u) * s, k % 2 ? "#e8f3f8" : "#b9d8e8", { lw: 5, alpha: a }); }
  for (let k = 0; k < 20; k++) { const an = -Math.PI * hash(k, 2, 6), r = 900 * u * s * (0.5 + hash(k, 3, 6)); ell(x + Math.cos(an) * r, y + Math.sin(an) * r - 300 * u * s * (1 - u), 20 * s, 24 * s, "#e8f3f8", { lw: 3.5, alpha: a }); }
}
function boat(x, y, s, t) { ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + x) * 8); ctx.scale(s, s); shape([[-200, -40], [220, -40], [170, 50], [-170, 50]], "#e06a3a", { lw: 6 }); rect(-90, -130, 180, 90, "#f4f1ea", { lw: 5 }); rect(-60, -110, 50, 40, "#5a7f9c", { lw: 4 }); line([[40, -130], [40, -220]], { lw: 5 }); ell(40, -230, 16, 16, Math.floor(t * 4) % 2 ? "#4ab0ff" : "#ff5a4a", { lw: 4 }); ctx.restore(); }
// ===== Shots Video 13: POV – Dein Flugzeug stürzt ab =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
const camFace = (x, hy, z0, sy = 780, r = 0, sh = 0, sk = 0) => { const z = z0 * 1.3 + Math.max(0, z0 - 1) * 0.6; setCam(x, hy + (960 - sy) / z, z, r, sh, sk); };
let RED = 0; // roter Alarm-Puls (Bildschirm)
// Höhe in Metern über die Zeit (für Höhenmesser)
function ALT(t) {
  const K = [[0, 10000], [T.faellt, 10000], [T.hoehe, 9400], [T.unter, 3200], [T.mayday, 1500], [T.tower, 900], [T.schreien, 520], [T.m300, 300], [T.m100, 100], [T.m50, 50], [T.nase, 30], [T.aufprall, 0]];
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], clamp((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])));
  return 0;
}
// Standard-Cockpit-Kamera (Pilotensitz links)
const cockCam = (o = {}) => { setCam((o.x ?? 0), (o.y ?? -1000), o.z ?? 0.75, o.r || 0, o.shake || 0, 3); applyCam(); };
function cup(x, y, s = 1, tilt = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s); shape([[-30, -50], [30, -50], [24, 20], [-24, 20]], "#f6f3ec", { lw: 5 }); flat([[-28, -40], [28, -40], [27, -30], [-27, -30]], "#6a3a1a", 0.9); line([[30, -36], [48, -30], [46, -6], [26, 0]], { lw: 5 }); if (TNOW < T.knall) for (let k = 0; k < 2; k++) { const u = (TNOW * 0.8 + k * 0.5) % 1; line([[-8 + k * 16, -60 - u * 60], [-2 + k * 16 + Math.sin(u * 9) * 8, -90 - u * 60]], { lw: 3.5, stroke: "#ffffff", alpha: 1 - u }); } ctx.restore(); }
function mic(x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(-34, -150, 68, 150, 26, "#2a2a2e", { lw: 5 }); for (let k = 0; k < 4; k++) line([[-20, -130 + k * 14], [20, -130 + k * 14]], { lw: 3, stroke: "#6a6a70" }); rect(-10, -20, 20, 50, "#2a2a2e", { lw: 4 }); line([[0, 30], [60, 120], [120, 140]], { lw: 6, stroke: "#2a2a2e" }); ctx.restore(); }
function comic(str, x, y, size, rot, a, col = "#f2c94a") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font: "Nunito", weight: "900", fill: col, stroke: "#3b1d16", sw: size * 0.2, rot }); ctx.restore(); }
function boomBurst(x, y, s, u) { if (u <= 0 || u >= 1) return; const a = 1 - u; for (let k = 0; k < 12; k++) { const an = k / 12 * 6.283 + hash(k, 1, 7), r = (60 + 380 * eout(u)) * s; ell(x + Math.cos(an) * r, y + Math.sin(an) * r, (70 + 60 * u) * s, (60 + 50 * u) * s, k % 3 === 0 ? "#f6e27a" : k % 3 === 1 ? "#f2a33a" : "#e8553a", { lw: 5, alpha: a }); } ell(x, y, 160 * s * (1 + u), 150 * s * (1 + u), "#fff6d8", { lw: 0, alpha: a * a }); }
const BASE = { bank: 0, pitch: 0, mode: "cruise", alt: 10000 };
const co = (o) => o; // Lesbarkeit
function flood(level, t) { screen(); if (level <= 0) return; const y0 = H - level * H; ctx.save(); ctx.globalAlpha = 0.72; const p = [[0, H]]; for (let x = 0; x <= W; x += 40) p.push([x, y0 + Math.sin(x * 0.012 + t * 4) * 18 + Math.sin(x * 0.03 - t * 6) * 8]); p.push([W, H]); shape(p, "#4f86a8", { lw: 6, stroke: "#d6e6ef" }); ctx.restore();
  for (let i = 0; i < 4; i++) { const x = 120 + i * 260 + Math.sin(t * 3 + i) * 20, top = 1000 + (i % 2) * 120; ctx.save(); ctx.globalAlpha = 0.6; tube([[x, top], [x + 10, (y0 + top) / 2], [x - 10, y0]], 30 + i * 6, 40, "#8fc0da", { lw: 4, stroke: "#d6e6ef" }); ctx.restore(); }
  for (let i = 0; i < 18; i++) { const x = (i * 97 + t * 40) % W, y = y0 + 40 + ((i * 131 - t * 260) % 400 + 400) % 400; ell(x, y, 10, 10, null, { lw: 3, stroke: "#d6e6ef" }); } }
// ---------- 0: Titel – Flugzeug stürzt durch die Wolken ----------
S(0, T.t1, (t, lt) => {
  setCam(80, -60, 0.55, 0, 1.4, 1); applyCam();
  sky("#3d4f73", "#9aa9bd", -3000, 2000);
  for (let i = 0; i < 9; i++) { const y = ((i * 520 - t * 1600) % 4200 + 4200) % 4200 - 2100; cloud(-1400 + hash(i, 1, 2) * 2800, y, 3 + hash(i, 2, 2) * 2, "#d7dde6"); }
  ctx.save(); ctx.translate(0, 0); ctx.rotate(0.38 + Math.sin(t * 5) * 0.02);
  smokeTrail(-170, 172, 12, 1, t, "#3a3a40"); planeSide({ fire: 1, engShake: true });
  ctx.restore();
  speedLines && null;
  for (let i = 0; i < 14; i++) { const x = -900 + hash(i, 3, 3) * 1800, y = ((i * 300 - t * 3000) % 3400 + 3400) % 3400 - 1700; line([[x, y], [x, y + 260]], { lw: 4, stroke: "#ffffff", alpha: 0.4 }); }
  RED = 0.25 * (0.5 + 0.5 * Math.sin(t * 12));
});
// ---------- 1: Cockpit, alles ruhig ----------
S(T.t1, T.pass, (t, lt) => {
  cockCam({ x: -60 + lt * 20, z: 0.74 + lt * 0.01 });
  cockpit({ ...BASE, co: { smile: 0.5, look: [-0.8, 0.1] } }); pilotHands({});
});
// ---------- 2: Kabine ruhig ----------
S(T.pass, T.hoch, (t, lt) => { setCam(0, -520, 0.78 + lt * 0.03); applyCam(); cabin({ mood: "calm" }); }, { whip: 1 });
// ---------- 3: Außen – über den Wolken ----------
S(T.hoch, T.ruhig, (t, lt) => {
  setCam(lt * 40, -100, 0.62 + lt * 0.02); applyCam();
  sky("#4f8fd0", "#dcebf3", -3000, 600); cloudSea(t, 500, 500);
  ctx.save(); ctx.translate(0, Math.sin(t * 1.5) * 12); planeSide({}); ctx.restore();
}, { whip: -1 });
// ---------- 4: Cockpit – Kaffee ----------
S(T.ruhig, T.knall, (t, lt) => {
  camFace(600, -1150, 1.05 - lt * 0.02, 760); applyCam();
  cockpit({ ...BASE, co: { x: 600, y: -300, s: 1.6, turn: -0.5, smile: 0.8, teeth: 1, look: [-0.6, 0.1], armL: { a: -0.5, b: -1.4, h: "open" }, extra: (R, AL) => cup(AL.w[0] - 10, AL.w[1] - 30, 1) } });
});
// ---------- 5: Knall – Triebwerk explodiert ----------
S(T.knall, T.zittert, (t, lt) => {
  setCam(-60, 140, 1.05 - lt * 0.15, 0, 3, 5); applyCam();
  sky("#4f8fd0", "#dcebf3", -3000, 600); cloudSea(t, 500, 500);
  const f = clamp(lt / 0.25);
  smokeTrail(-170, 172, 10, f, t, "#3a3a40"); planeSide({ fire: f, engShake: true }); boomBurst(-20, 172, 1.4, lt / 0.7);
  comic("BUMM!", 260, -330, 150, -0.1, eout(clamp(lt / 0.12)) * (1 - ramp(lt, 0.6, 0.8)), "#ffd04a");
  screen(); ctx.fillStyle = "#fff6d8"; ctx.globalAlpha = (1 - clamp(lt / 0.18)) * 0.9; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
});
// ---------- 6: Cockpit zittert, Alarm ----------
S(T.zittert, T.brennt, (t, lt) => {
  cockCam({ x: -40, z: 0.78, shake: 3.5, r: Math.sin(t * 9) * 0.02 });
  cockpit({ ...BASE, bank: 0.08 * Math.sin(t * 4), alarm: true, fire2: true, co: { smile: -0.6, eyeS: 1.3, browUp: 1, mo: 0.4, look: [-0.5, -0.2], armL: { a: -0.5, b: -1.2, h: "open" }, armR: { a: 0.6, b: 0.4, h: "open" } } });
  pilotHands({ bank: 0.08 * Math.sin(t * 4) });
  RED = 0.35 * (Math.floor(t * 4) % 2 ? 1 : 0.2);
});
// ---------- 7: Copilotin – Triebwerk zwei brennt ----------
S(T.brennt, T.hebel, (t, lt) => {
  camFace(600, -1150, 1.25, 760, 0, 1.6, 2); applyCam();
  cockpit({ ...BASE, alarm: true, fire2: true, co: { x: 600, y: -300, s: 1.6, turn: -0.35, mo: 0.6 + 0.2 * Math.sin(t * 14), smile: -0.8, teeth: 1, eyeS: 1.35, pupil: 0.6, browUp: 1, sweat: 1, look: [-0.5, 0], armL: { a: -2.0, b: -0.2, h: "point" } } });
  RED = 0.3 * (Math.floor(t * 4) % 2 ? 1 : 0.2);
}, { whip: 1 });
// ---------- 8: Feuerhebel ziehen (POV) ----------
S(T.hebel, T.ruhe, (t, lt) => {
  setCam(150, -690, 1.9 - lt * 0.06, 0, 1.2, 4); applyCam();
  const pull = eio(ramp(lt, 0.5, 1.0));
  cockpit({ ...BASE, alarm: lt < 1.3, fire2: lt < 1.3, pull2: pull, noCo: true });
  const p = toScreen(150, -680 + pull * 40);
  screen(); povArm(1, p[0] + 30, p[1] + 60 + pull * 60, "fist", { sleeve: "#24304d" });
  comic("ZIEH!", 540, 520, 110, 0.08, eout(ramp(lt, 0.5, 0.65)) * (1 - ramp(lt, 1.3, 1.6)), "#f6f1e6");
  RED = lt < 1.3 ? 0.3 * (Math.floor(t * 4) % 2 ? 1 : 0.2) : 0;
});
// ---------- 9: Kurz Ruhe … dann fällt Triebwerk eins aus ----------
S(T.ruhe, T.faellt, (t, lt) => {
  const late = t > T.dann;
  setCam(lerp(-200, 120, eio(clamp(lt / 2))), lerp(-880, -470, eio(clamp(lt / 2))), lerp(0.85, 1.6, eio(clamp(lt / 2)))); applyCam();
  cockpit({ ...BASE, off2: true, fail1: t > T.dann + 0.35, co: { smile: -0.3, look: [-0.3, 0.3], open: 0.8 } });
  if (lt < 1.4) pilotHands({});
});
// ---------- 10: Außen – Triebwerk eins stirbt, Nase sinkt ----------
S(T.faellt, T.hoehe, (t, lt) => {
  setCam(0, -60, 0.6, 0, 1.2, 2); applyCam();
  sky("#4f8fd0", "#dcebf3", -3000, 600);
  const dive = eio(clamp(lt / 1.6)) * 0.3;
  ctx.save(); ctx.translate(0, -lt * 30); cloudSea(t, 500 - lt * 120, 500); ctx.restore();
  ctx.save(); ctx.rotate(dive); smokeTrail(-170, 172, 10, 0.6, t, "#5a5a60"); planeSide({}); ctx.restore();
  comic("STILLE.", 0, -620, 120, -0.05, eout(ramp(lt, 0.3, 0.5)), "#f6f1e6");
}, { whip: -1 });
// ---------- 11: Wir verlieren Höhe ----------
S(T.hoehe, T.schub, (t, lt) => {
  cockCam({ x: 220, y: -900, z: 0.95, shake: 2.2, r: -0.03 });
  const alt = ALT(t);
  cockpit({ ...BASE, pitch: -140, bank: -0.06, alt, alarm: true, fail1: true, off2: true, dead: 0, co: { mo: 0.5, smile: -0.7, teeth: 1, eyeS: 1.3, browUp: 1, sweat: 1, look: [-0.5, 0], armL: { a: -0.9, b: -1.4, h: "open" }, armR: { a: 0.9, b: 1.4, h: "open" } } });
  pilotHands({ bank: -0.06 });
  RED = 0.28 * (Math.floor(t * 4) % 2 ? 1 : 0.2);
});
// ---------- 12: Kein Schub, kein Flughafen (Bildschirme) ----------
S(T.schub, T.unter, (t, lt) => {
  const z = lt < 1.2 ? 0 : 1;
  if (!z) setCam(125, -410, 2.4 - lt * 0.1, 0, 0.6, 1); else setCam(-235, -410, 2.4 - (lt - 1.2) * 0.1, 0, 0.6, 1);
  applyCam();
  cockpit({ ...BASE, alt: ALT(t), fail1: true, off2: true, airport: true, noCo: true });
  if (z) { screen(); const a = eout(ramp(lt, 1.4, 1.6)); comic("✕", 640, 760, 260, 0, a, "#ff4a3a"); comic("ZU WEIT!", 540, 1000, 110, -0.06, a, "#f6f1e6"); }
}, { whip: 1 });
// ---------- 13: Unter dir: Stadt + Fluss (durch die Scheibe) ----------
S(T.unter, T.mayday, (t, lt) => {
  cockCam({ x: 0, y: -1150, z: 1.05 + lt * 0.04, shake: 1.2 });
  cockpit({ ...BASE, mode: "ground", h: 520 - lt * 40, fwd: lt * 300, pitch: 80, bank: 0.05, alt: ALT(t), fail1: true, off2: true, co: { look: [0.2, 0.6], smile: -0.4, eyeS: 1.2 } });
  pilotHands({ bank: 0.05 });
}, { whip: -1 });
// ---------- 14: Mayday! (POV, Funkknopf) ----------
S(T.mayday, T.landen, (t, lt) => {
  cockCam({ x: -150, y: -900, z: 0.9, shake: 2.2 });
  const o = { ...BASE, mode: "ground", h: 470 - lt * 40, fwd: 1200 + lt * 300, pitch: 60, bank: 0.04 * Math.sin(t * 2), alt: ALT(t), alarm: true, fail1: true, off2: true, ptt: true, co: { look: [-0.7, 0], smile: -0.5, eyeS: 1.2, browUp: 0.6 } };
  cockpit(o); pilotHands({ bank: o.bank, poseL: "fist", poseR: "point" });
  RED = 0.22 * (Math.floor(t * 4) % 2 ? 1 : 0.2);
  screen(); comic("MAYDAY!", 540, 330, 120, -0.05, eout(ramp(lt, 0.05, 0.2)) * (1 - ramp(lt, 2.0, 2.4)), "#ff5a4a");
});
// ---------- 15: Wir landen auf dem Fluss (Blick nach vorn) ----------
S(T.landen, T.tower, (t, lt) => {
  cockCam({ x: 0, y: -1150, z: 1.25 + lt * 0.08, shake: 1.6 });
  cockpit({ ...BASE, mode: "ground", h: 330 - lt * 30, fwd: 2300 + lt * 400, pitch: 40, alt: ALT(t), fail1: true, off2: true, noCo: true });
  pilotHands({});
}, { whip: 1 });
// ---------- 16: Tower ----------
S(T.tower, T.zeit, (t, lt) => {
  camFace(250, -1150, 1.1 + lt * 0.08, 760, 0, 0.6, 2); applyCam();
  towerRoom({ plane: true, mid: () => CC("lotse", { x: 250, y: -150, s: 1.45, turn: -0.2, smile: -0.6, teeth: 1, eyeS: 1.35, pupil: 0.6, browUp: 1, sweat: 1, look: [-0.3, 0.1], armL: { a: -2.4, b: -1.0, h: "open" }, armR: { a: 0.3, b: -0.3, h: "open" } }, "T") });
}, { whip: -1 });
// ---------- 17: Mikrofon für die Kabine ----------
S(T.zeit, T.mikro, (t, lt) => {
  cockCam({ x: -150, y: -900, z: 0.9, shake: 1.2 });
  cockpit({ ...BASE, mode: "ground", h: 300 - lt * 20, fwd: 3200 + lt * 300, pitch: 40, alt: ALT(t), fail1: true, off2: true, co: { look: [-0.6, 0.2], smile: -0.4, eyeS: 1.2 } });
  const grab = eio(ramp(lt, 0.4, 1.2));
  pilotHands({ noR: true });
  screen(); const x = lerp(1060, 760, grab), y = lerp(1760, 1280, grab); povArm(1, x, y, "fist", { sleeve: "#24304d" }); mic(x - 10, y - 40, 2.2, -0.3);
});
// ---------- 18: Kabine – der Kapitän spricht ----------
S(T.mikro, T.fest, (t, lt) => { setCam(0, -520, 0.8 + lt * 0.04, 0, 1, 2); applyCam(); cabin({ mood: "up" }); screen(); comic("FESTHALTEN!", 540, 420, 120, -0.05, eout(ramp(lt, 0.6, 0.8)), "#ff5a4a"); }, { whip: 1 });
S(T.fest, T.schreien, (t, lt) => { setCam(0, -520, 0.9, 0, 2.5, 2); applyCam(); cabin({ mood: "brace", masks: clamp(lt / 0.4) }); RED = 0.15; });
// ---------- 19: Passagiere schreien ----------
S(T.schreien, T.naeher, (t, lt) => { setCam(0, -560, 1.0 + lt * 0.05, 0.03 * Math.sin(t * 3), 3, 2); applyCam(); cabin({ mood: "panic", masks: 1 }); RED = 0.18 * (Math.floor(t * 4) % 2 ? 1 : 0.3); }, { whip: -1 });
// ---------- 20: Außen – tief über dem Fluss ----------
S(T.naeher, T.m300, (t, lt) => {
  setCam(lt * 160, -500, 0.5, 0, 1, 2); applyCam();
  riverSide({ bridge: 900 });
  ctx.save(); ctx.translate(-300 + lt * 420, -900 + lt * 60); ctx.scale(0.55, 0.55); ctx.rotate(0.06); smokeTrail(-170, 172, 8, 0.5, t, "#6a6a70"); planeSide({}); ctx.restore();
}, { whip: 1 });
// ---------- 21: 300 … 100 … 50 ----------
S(T.m300, T.m100, (t, lt) => {
  cockCam({ x: 0, y: -1100, z: 1.0 + lt * 0.12, shake: 1.6 });
  cockpit({ ...BASE, mode: "ground", h: 190 - lt * 90, fwd: 4400 + lt * 500, pitch: 30, alt: ALT(t), fail1: true, off2: true, noCo: true }); pilotHands({});
  RED = 0.18 * (Math.floor(t * 4) % 2 ? 1 : 0.3);
});
S(T.m100, T.m50, (t, lt) => {
  setCam(495, -410, 2.8 + lt * 0.2, 0, 1.2, 2); applyCam();
  cockpit({ ...BASE, mode: "water", pitch: 20, alt: ALT(t), alarm: true, fail1: true, off2: true, noCo: true });
  RED = 0.22 * (Math.floor(t * 4) % 2 ? 1 : 0.3);
}, { whip: -1 });
S(T.m50, T.nase, (t, lt) => {
  cockCam({ x: 0, y: -1150, z: 1.2 + lt * 0.2, shake: 2.2 });
  cockpit({ ...BASE, mode: "water", pitch: -40, alt: ALT(t), alarm: true, fail1: true, off2: true, noCo: true }); pilotHands({});
  RED = 0.25 * (Math.floor(t * 4) % 2 ? 1 : 0.3);
}, { whip: 1 });
// ---------- 22: Nase hoch … ganz ruhig (Zeitlupe, Hände ziehen) ----------
S(T.nase, T.aufprall, (t, lt) => {
  const u = eio(clamp(lt / 1.8));
  cockCam({ x: -250, y: -760, z: 0.95 + u * 0.15, shake: 0.6 });
  cockpit({ ...BASE, mode: "water", pitch: lerp(-40, 260, u), yoke: u * 1.6, alt: ALT(t), fail1: true, off2: true, co: { look: [0, 0.4], smile: -0.3, eyeS: 1.1, open: 0.9 } });
  pilotHands({ yoke: u * 1.6 });
  screen(); const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1100); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.5)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
});
// ---------- 23: Aufprall (außen) ----------
S(T.aufprall, T.wasser, (t, lt) => {
  setCam(80, -300, 0.62, 0, 4, 3); applyCam();
  riverSide({});
  ctx.save(); ctx.translate(0, -180); ctx.scale(0.7, 0.7); ctx.rotate(-0.12 + lt * 0.15); planeSide({}); ctx.restore();
  splash(-60, -130, 1.3, lt / 0.9); splash(420, -130, 1.0, (lt - 0.1) / 0.8);
  comic("PLATSCH!", 0, -900, 140, -0.08, eout(clamp(lt / 0.12)), "#f6f1e6");
});
S(T.wasser, T.stille, (t, lt) => {
  cockCam({ x: 0, y: -1050, z: 0.9, shake: 3 * (1 - clamp(lt / 1.2)), r: 0.04 * Math.sin(t * 5) * (1 - clamp(lt / 1.2)) });
  cockpit({ ...BASE, mode: "water", pitch: 120, splash: 1 - clamp(lt / 0.9), drops: 1, alt: 0, fail1: true, off2: true, co: { look: [-0.2, 0.4], smile: -0.5, eyeS: 1.25, open: 1, hdy: 10 } });
  pilotHands({}); flood(ramp(lt, 0.5, 2.4) * 0.14, t);
}, { whip: 1 });
// ---------- 24: Stille ----------
S(T.stille, T.um, (t, lt) => {
  cockCam({ x: -100, y: -950, z: 0.85 + lt * 0.03 });
  cockpit({ ...BASE, mode: "water", pitch: 140, drops: 0.7, alt: 0, dead: 0.6, fail1: true, off2: true, co: { look: [0, 0.6], smile: -0.2, open: 0.6 } });
  pilotHands({ poseL: "open", poseR: "open" }); flood(0.14 + ramp(lt, 0, 2.6) * 0.06, t);
  screen(); ctx.fillStyle = "#0a1220"; ctx.globalAlpha = 0.35; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
});
// ---------- 25: Du drehst dich um … alle leben ----------
S(T.um, T.co, (t, lt) => {
  const swing = 1 - eout(clamp(lt / 0.35));
  setCam(swing * -900, -520, 0.82 + lt * 0.02, 0, 0.5, 2); applyCam();
  cabin({ mood: t < T.alle ? "up" : "joy", masks: 1 });
  if (t > T.alle) { screen(); comic("180 / 180", 540, 360, 120, -0.05, eout(ramp(t, T.alle + 0.3, T.alle + 0.5)), "#7dff8a"); }
}, { whip: -1 });
// ---------- 26: Copilotin – geschafft ----------
S(T.co, T.frage, (t, lt) => {
  camFace(600, -1150, 1.3 + lt * 0.05, 760); applyCam();
  cockpit({ ...BASE, mode: "water", pitch: 140, drops: 0.4, alt: 0, dead: 0.6, fail1: true, off2: true, co: { x: 600, y: -300, s: 1.6, turn: -0.45, smile: 0.9, teeth: 1, look: [-0.7, 0.1], brow: -0.3, blush: 0.6, armL: { a: -1.1, b: -0.6, h: "thumb" } } });
}, { whip: 1 });
// ---------- 27: Finale – Flugzeug auf dem Fluss, Rettungsboote ----------
S(T.frage, T.ende, (t, lt) => {
  setCam(120, -300, 0.72 - eio(clamp(lt / 6)) * 0.12); applyCam();
  riverSide({});
  ctx.save(); ctx.translate(0, -70 + Math.sin(t * 1.5) * 6); ctx.scale(0.85, 0.85); planeSide({});
  for (let i = 0; i < 7; i++) { const c = pose({ x: -420 + i * 85, y: 150 + (i % 2) * 20, s: 0.3, turn: (i % 3 - 1) * 0.4, smile: 0.8, armL: { a: -2.6, b: -0.3, h: "open" }, armR: { a: 2.6 + 0.3 * Math.sin(t * 6 + i), b: 0.3, h: "open" }, noShadow: true }); drawChar(c, EXTRA[i]); }
  ctx.restore();
  boat(-820, 60, 0.9, t); boat(820, 20, 0.9, t + 1); boat(380, 330, 1.0, t + 2);
});

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; RED = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  let sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 350, W / 2, H / 2, 1200); g.addColorStop(0, "rgba(255,40,30,0)"); g.addColorStop(1, `rgba(255,40,30,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(20,15,20,0)"); g.addColorStop(1, "rgba(20,15,20,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  main.setTransform(1, 0, 0, 1, 0, 0);
  const wp = sh.whip && lt < 0.16 ? (1 - lt / 0.16) : 0;
  if (wp > 0) { main.globalAlpha = 1; main.drawImage(buf, sh.whip * wp * 160, 0); main.globalAlpha = 0.35; for (let k = 1; k <= 5; k++) main.drawImage(buf, sh.whip * wp * (160 - k * 60), 0); main.globalAlpha = 1; }
  else main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.ready; ready = true; renderAt(pending); })();
