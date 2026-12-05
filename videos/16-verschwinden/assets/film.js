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
// ===== Video 16: Alle Menschen verschwinden – Welt, Verfall, Tiere =====
CAST.kevin = { skin: "#f0c8a6", hair: "#5a3a22", style: "bowl", top: "#4a6fa0", topStyle: "hoodie", pants: "#3a3a44", shoes: "#ece4d6", bw: 1.0, hw: 70 };
let GREY = 0;
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const VINE = "#4f8a3a", LEAF = "#6fae4a";

// ---------- Timer (Bildschirm) ----------
function timerHUD(t) {
  if (t < T.s1 + 0.3 || t > T.weg + 0.6) return;
  let rem;
  if (t < T.s6) { const u = clamp((t - T.s1 - 0.3) / (T.s6 - T.s1 - 0.3)); rem = Math.round(7200 * Math.pow(1 - u, 1.6) + 4 * u); }
  else rem = t < T.zwei ? 3 : t < T.eins ? 2 : t < T.weg ? 1 : 0;
  const h = Math.floor(rem / 3600), m = Math.floor(rem / 60) % 60, s = rem % 60, f = (n) => String(n).padStart(2, "0");
  screen(); const urgent = rem <= 3, pulse = urgent ? 1 + 0.08 * Math.sin(t * 20) : 1;
  ctx.save(); ctx.translate(540, 200); ctx.scale(pulse, pulse);
  rrect(-300, -80, 600, 160, 30, "#14080a", { lw: 7 });
  text(`${f(h)}:${f(m)}:${f(s)}`, 0, 6, 112, { font: "Nunito", weight: "900", fill: urgent || rem < 600 ? "#ff3a2a" : "#ffe14a" });
  ctx.restore();
}
// ---------- Handy groß (Bildschirm) ----------
function bigPhone(t, a, o = {}) {
  screen(); ctx.save(); ctx.translate(540 + (o.dx || 0), 980 + (1 - a) * 1400 + Math.sin(t * 40) * (o.buzz || 0) * 6); ctx.rotate(-0.04);
  rrect(-330, -620, 660, 1240, 70, "#1a1a20", { lw: 8 });
  ctx.save(); ctx.beginPath(); ctx.roundRect(-300, -590, 600, 1180, 50); ctx.clip();
  const g = ctx.createLinearGradient(0, -590, 0, 590); g.addColorStop(0, "#3a5a9a"); g.addColorStop(1, "#c45a8a"); ctx.fillStyle = g; ctx.fillRect(-300, -590, 600, 1180);
  text("14:00", 0, -420, 120, { font: "Nunito", weight: "900", fill: "#ffffffd0" });
  const b = pop(t, o.t0 ?? 0, 0.3);
  ctx.save(); ctx.translate(0, -180 + (1 - b) * -300); ctx.globalAlpha *= clamp(b);
  rrect(-270, -130, 540, 330, 36, "#f4f2ee", { lw: 0 });
  rrect(-245, -105, 70, 70, 16, "#e8323e", { lw: 0 }); text("!", -210, -70, 56, { font: "Nunito", weight: "900", fill: "#fff" });
  text("WARNUNG · Regierung", -155, -72, 36, { font: "Nunito", weight: "900", fill: "#2a1d18", align: "left" });
  text("In 2 Stunden wird die", -245, 0, 40, { font: "Nunito", weight: "900", fill: "#2a1d18", align: "left" });
  text("gesamte Menschheit", -245, 52, 40, { font: "Nunito", weight: "900", fill: "#2a1d18", align: "left" });
  text("verschwinden.", -245, 104, 40, { font: "Nunito", weight: "900", fill: "#e8323e", align: "left" });
  ctx.restore(); ctx.restore(); ctx.restore();
}
// viele kleine Handys (Welt-Montage)
function phoneWall(t) {
  ctx.fillStyle = "#1c2233"; ctx.fillRect(-3000, -3000, 6000, 6000);
  for (let k = 0; k < 24; k++) {
    const x = -450 + (k % 4) * 300, y = -1150 + Math.floor(k / 4) * 420, on = t > (k === 5 ? 0.25 : 0.15 + hash(k, 1, 3) * 1.6);
    ctx.save(); ctx.translate(x + (on ? Math.sin(t * 50 + k) * 5 : 0), y); ctx.rotate((hash(k, 2, 3) - 0.5) * 0.3);
    rrect(-95, -170, 190, 340, 26, "#202028", { lw: 5 }); rect(-80, -150, 160, 300, on ? "#f4f2ee" : "#2a3a50", { lw: 0 });
    if (on) { rect(-80, -150, 160, 40, "#e8323e", { lw: 0 }); text("WARNUNG", 0, -130, 26, { font: "Nunito", weight: "900", fill: "#fff" }); for (let q = 0; q < 4; q++) rect(-64, -90 + q * 34, 128 - (q === 3 ? 50 : 0), 14, "#9a9a9a", { lw: 0 }); }
    ctx.restore();
  }
}
// ---------- Stadt ----------
function skyline(t, o) {
  for (let i = -9; i <= 9; i++) {
    const x = i * 330 - 140, h = 1500 + hash(i, 5, 1) * 1300, w = 260 + hash(i, 6, 1) * 60, fall = o.fallIdx?.includes(i) ? (o.fall || 0) : 0, dead = (o.ruin || 0) > hash(i, 7, 1) * 0.9 + 0.1 && !o.fallIdx?.includes(i);
    if (dead) { const hh = h * 0.25; rect(x, -500 - hh, w, hh, "#8a8478", { lw: 5 }); continue; }
    ctx.save(); ctx.translate(x + w, -500); ctx.rotate(fall * 1.2); ctx.translate(-(x + w), 500);
    const col = ["#9aa7b8", "#b8a898", "#a8b8b0", "#c0b0a8", "#8fa0b0"][Math.abs(i) % 5];
    rect(x, -500 - h, w, h, o.decay ? shade(col, 1 - o.decay * 0.3) : col, { lw: 5, inner: () => {
      for (let r = 0; r < h / 90; r++) for (let c = 0; c < 3; c++) { const lit = (o.night || 0) > 0 && hash(i * 31 + c, r, 4) > 0.35 && (o.lightsOff || 0) < hash(i, r, 9); const broken = (o.decay || 0) > hash(i + c, r, 6); rect(x + 25 + c * (w - 40) / 3, -500 - h + 30 + r * 90, (w - 40) / 3 - 18, 50, broken ? "#2a2a2a" : lit ? "#ffe9a0" : "#6f8496", { lw: 0 }); }
    } });
    if (o.vines) vines(x, -500, w, h * o.vines, i);
    ctx.restore();
  }
}
function vines(x, y, w, h, seed) { for (let k = 0; k < 4; k++) { const vx = x + 20 + k * (w - 40) / 3, pts = []; for (let j = 0; j <= 12; j++) pts.push([vx + Math.sin(j * 1.3 + seed + k) * 22, y - (j / 12) * h]); line(pts, { lw: 7, stroke: VINE }); for (let j = 1; j < 12; j++) flatEll(pts[j][0] + (j % 2 ? 16 : -16), pts[j][1], 20, 12, LEAF, 0.95); } }
function car(x, y, col, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(o.s || 1, o.s || 1);
  rrect(-180, -110, 360, 90, 30, o.rust ? shade(col, 0.6) : col, { lw: 6 }); shape([[-110, -110], [-70, -180], [80, -180], [120, -110]], o.rust ? shade(col, 0.6) : col, { lw: 6 });
  rect(-60, -168, 60, 50, o.rust ? "#3a3a3a" : "#bfe0f0", { lw: 4 }); rect(16, -168, 70, 50, o.rust ? "#3a3a3a" : "#bfe0f0", { lw: 4 });
  for (const sd of [-1, 1]) { ell(sd * 110, -18, 38, 38, "#2a2a2a", { lw: 5 }); if (!o.rust) ell(sd * 110, -18, 15, 15, "#bbb", { lw: 3 }); }
  if (o.moss) for (let k = 0; k < 6; k++) flatEll(-140 + k * 55, -116 - (k % 2) * 8, 34, 16, LEAF, 0.9);
  ctx.restore();
}
function grassTuft(x, y, s, col = "#6fae4a") { for (let k = -2; k <= 2; k++) line([[x + k * 8 * s, y], [x + k * 22 * s, y - (40 + Math.abs(k) * -6) * s]], { lw: 5, stroke: col }); }
function city(t, o = {}) {
  const nt = o.night || 0;
  if (o.storm) { sky("#1a1f27", "#4c545c", -3200, -500); for (let k = 0; k < 14; k++) flatEll((hash(k, 1, 4) - 0.5) * 4200, -3000 + hash(k, 2, 4) * 1700, 520 + hash(k, 3, 4) * 400, 150 + hash(k, 4, 4) * 90, k % 2 ? "#2a3038" : "#363d46", 0.85); }
  else sky(nt ? "#0c1430" : "#9cc6e6", nt ? "#2a3060" : "#e8e4d6", -3200, -500);
  if (o.storm) {}
  else if (nt) for (let k = 0; k < 40; k++) flatEll((hash(k, 1, 8) - 0.5) * 3000, -3200 + hash(k, 2, 8) * 1800, 4, 4, "#fff", 0.8);
  else { cloud(-500, -2500, 1.4); cloud(600, -2700, 1.1); }
  skyline(t, o);
  // vordere Häuserzeile
  if (!o.noFront) for (let i = -4; i <= 4; i++) { const h = 1100 + (hash(i, 1, 3) * 300) | 0; ctx.save(); if (o.decay) ctx.globalAlpha *= 1; building(i + 6, i * 460 - 230, 454, h, SHOPS[(i + 60) % SHOPS.length]); if (nt) flat([[i * 460 - 230, -h], [i * 460 + 224, -h], [i * 460 + 224, 0], [i * 460 - 230, 0]], "#0a1030", 0.55 * nt); if (o.vines) vines(i * 460 - 200, 0, 400, h * o.vines * 1.1, i + 20); ctx.restore(); }
  ground(o.grass ? "#8aa070" : "#8b8f94", 0);
  ctx.fillStyle = o.grass ? `rgba(80,130,60,${o.grass})` : "transparent"; ctx.fillRect(-4000, 0, 8000, 3000);
  line([[-4000, 0], [4000, 0]], { lw: 6 });
  for (let k = -6; k <= 6; k++) rect(k * 520 - 90, 330, 180, 26, o.grass ? "#c8c4a0" : "#f2efe6", { lw: 0, alpha: 1 - (o.grass || 0) * 0.7 });
  if (o.cracks) for (let k = 0; k < 14; k++) { const x = (hash(k, 1, 2) - 0.5) * 2400, y = 80 + hash(k, 2, 2) * 900; line([[x, y], [x + 60, y + 40], [x + 30, y + 110]], { lw: 4, stroke: "#3b2a20" }); for (let q = 0; q < 3; q++) grassTuft(x + q * 50, y + 60, 2.6 * o.cracks); }
  if (o.storm) { ctx.fillStyle = "rgba(30,38,46,0.35)"; ctx.fillRect(-4000, 0, 8000, 3000); for (let k = 0; k < 9; k++) { const x = (hash(k, 1, 6) - 0.5) * 2800, y = 140 + hash(k, 2, 6) * 900, w = 140 + hash(k, 3, 6) * 160; flatEll(x, y, w, w * 0.22, "#6a7a88", 0.7); flatEll(x - w * 0.2, y - 4, w * 0.4, w * 0.05, "#c8d4de", 0.5); for (let q = 0; q < 2; q++) { const u = ((TNOW * 1.6 + hash(k, q + 5, 6)) % 1); ctx.save(); ctx.globalAlpha = 0.6 * (1 - u); ctx.strokeStyle = "#dfe8ef"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x + (q - 0.5) * w * 0.8, y, 10 + u * 50, 3 + u * 12, 0, 0, 7); ctx.stroke(); ctx.restore(); } } }
  for (const [x, y, c] of o.cars || []) car(x, y, c, { rust: o.rust, moss: o.moss });
  if (o.trees) for (let k = 0; k < 7; k++) tree(-1500 + k * 480 + hash(k, 3, 3) * 120, 200 + (k % 3) * 160, 0.6 + 1.5 * o.trees, "#5f9a42");
  if (nt) { ctx.fillStyle = `rgba(8,12,40,${0.35 * nt})`; ctx.fillRect(-4000, -4000, 8000, 8000); }
}
// ---------- Tiere ----------
function dog(x, y, s, col, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); if (o.shake) ctx.translate(Math.sin(TNOW * 60) * 3, 0);
  const run = o.run ? Math.sin(TNOW * 14) : 0;
  for (const [lx, ph] of [[-70, 0], [-40, 1], [50, 1], [80, 0]]) tube([[lx, -60], [lx + (ph ? run : -run) * 20, 0]], 22, 18, col, { lw: 4.5 });
  ell(0, -90, 110, 50, col, { lw: 5 }); line([[-105, -100], [-150, -150 + run * 10]], { lw: 12, stroke: col });
  ell(110, -150, 52, 44, col, { lw: 5 }); ell(150, -135, 30, 20, col, { lw: 4.5 }); flatEll(176, -140, 8, 7, "#1c1210");
  shape([[85, -185], [95, -240], [120, -190]], shade(col, 0.8), { lw: 4 });
  ell(118, -160, 9, o.big ? 6 : 11, "#1c1210", { lw: 0 });
  if (o.drool) line([[150, -115], [150, -90]], { lw: 4, stroke: "#bfe3f5" });
  if (o.sweat) flatEll(80, -200, 8, 12, "#bfe3f5", 0.9);
  ctx.restore();
}
function boar(x, y, s, flip, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (flip ? -1 : 1), s); const run = Math.sin(t * 12);
  for (const [lx, ph] of [[-80, 0], [-50, 1], [60, 1], [90, 0]]) tube([[lx, -50], [lx + (ph ? run : -run) * 18, 0]], 24, 20, "#3a2a20", { lw: 4.5 });
  ell(0, -100, 140, 70, "#5a4030", { lw: 5, inner: () => { for (let k = 0; k < 8; k++) line([[-100 + k * 26, -160], [-90 + k * 26, -140]], { lw: 3, stroke: "#2a1a10" }); } });
  ell(140, -100, 60, 50, "#5a4030", { lw: 5 }); rrect(180, -112, 50, 40, 14, "#c98f88", { lw: 4 }); flatEll(195, -92, 5, 6, "#1c1210"); flatEll(214, -92, 5, 6, "#1c1210");
  shape([[175, -80], [190, -120], [168, -86]], "#f4f2ee", { lw: 3.5 }); flatEll(150, -125, 7, 7, "#1c1210"); shape([[110, -140], [120, -175], [138, -142]], "#4a3020", { lw: 4 });
  ctx.restore();
}
function deer(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const lx of [-70, -45, 55, 80]) tube([[lx, -110], [lx, 0]], 16, 12, "#a8714a", { lw: 4 });
  ell(0, -140, 110, 48, "#b87a4a", { lw: 5 }); tube([[90, -160], [130, -260]], 40, 32, "#b87a4a", { lw: 5 });
  ell(150, -280, 44, 32, "#b87a4a", { lw: 5 }); flatEll(185, -276, 7, 6, "#1c1210"); flatEll(150, -290, 7, 7, "#1c1210");
  line([[130, -305], [110, -370], [90, -390]], { lw: 6, stroke: "#6a4a2a" }); line([[115, -350], [140, -380]], { lw: 6, stroke: "#6a4a2a" });
  ctx.restore();
}
function pigeon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, -30, 40, 26, "#9aa3ad", { lw: 4 }); ell(32, -56, 18, 16, "#7a8390", { lw: 4 }); shape([[48, -58], [64, -54], [48, -50]], "#e0a040", { lw: 3 }); flatEll(36, -60, 4, 4, "#1c1210"); ctx.restore(); }
// ---------- U-Bahn ----------
function subway(t, water) {
  ctx.fillStyle = "#2a2622"; ctx.fillRect(-3000, -3000, 6000, 6000);
  shape([[-900, 400], [-900, -900], [-600, -1350], [0, -1500], [600, -1350], [900, -900], [900, 400]], "#5a5650", { lw: 8, inner: () => { for (let k = 0; k < 10; k++) line([[-900, -1300 + k * 160], [900, -1300 + k * 160]], { lw: 3, stroke: "#3a3632" }); } });
  ell(0, -500, 380, 520, "#151312", { lw: 6 });
  for (let k = 0; k < 7; k++) { const y = -50 + k * k * 12 + k * 40; rect(-500 + k * 30, y, 1000 - k * 60, 18 + k * 2, "#6a5a48", { lw: 0 }); }
  line([[-200, -100], [-480, 400]], { lw: 10, stroke: "#9aa3ad" }); line([[200, -100], [480, 400]], { lw: 10, stroke: "#9aa3ad" });
  rrect(-360, -1150, 720, 150, 20, "#2a5ab0", { lw: 6 }); text("U2 · Alexanderplatz", 0, -1075, 62, { font: "Nunito", weight: "900", fill: "#fff" });
  for (let k = 0; k < 4; k++) flatEll(-300 + k * 200, -950, 40, 18, "#ffe9a0", water < 0.5 ? 0.6 : 0.1);
  if (water > 0) { const wy = 400 - water * 1400; ctx.save(); ctx.globalAlpha = 0.82; const pts = [[-1000, 1200]]; for (let i = 0; i <= 40; i++) pts.push([-1000 + i * 50, wy + Math.sin(i * 0.7 + t * 3) * 14]); pts.push([1000, 1200]); shape(pts, "#3f6f7a", { lw: 6, stroke: "#9fd0e0" }); ctx.restore(); for (let k = 0; k < 6; k++) { const u = (t * 0.7 + k / 6) % 1; ell(-500 + k * 200, wy - 20 - u * 40, 10 + u * 12, 10 + u * 12, null, { lw: 3, stroke: "#bfe3f0", alpha: 1 - u }); } }
}
// ---------- Brücke ----------
function bridge(t, rust, fallU) {
  sky("#8fb8d8", "#e8dcc6", -2600, -200); cloud(-400, -1800, 1.3); cloud(500, -2100, 1.0);
  ctx.fillStyle = "#3f7a9a"; ctx.fillRect(-4000, -200, 8000, 3000);
  for (let k = 0; k < 30; k++) line([[(hash(k, 1, 1) - 0.5) * 2400, -100 + hash(k, 2, 1) * 900], [(hash(k, 1, 1) - 0.5) * 2400 + 90, -100 + hash(k, 2, 1) * 900]], { lw: 4, stroke: "#9fd0e0", alpha: 0.6 });
  const col = rust ? "#9a5a34" : "#c04a3a";
  for (const px of [-900, 900]) { rect(px - 70, -1500, 140, 1500, col, { lw: 6 }); ell(px, -60, 160, 50, "#6a6a6a", { lw: 5 }); }
  for (const [x0, x1, seg] of [[-1600, -900, 0], [-900, 900, 1], [900, 1600, 2]]) {
    ctx.save(); if (seg === 1 && fallU > 0) { ctx.translate(0, fallU * fallU * 1600); ctx.rotate(Math.sin(fallU * 2) * 0.08); }
    rect(x0, -520, x1 - x0, 60, col, { lw: 6 }); for (let x = x0; x < x1; x += 120) line([[x, -520], [x + 60, -700 + (seg === 1 ? -Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 300 : 0)]], { lw: 6, stroke: col });
    if (seg === 1) { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push([lerp(x0, x1, u), -1450 + Math.pow(u - 0.5, 2) * 4 * 900]); } line(pts, { lw: 10, stroke: col }); }
    ctx.restore();
  }
  if (fallU > 0.4) { const u = (fallU - 0.4) / 0.6; for (let k = 0; k < 14; k++) ell(-700 + k * 100, -200 - Math.sin(k) * 80 - u * 400 * (0.5 + hash(k, 1, 4)), 40 + u * 60, 50 + u * 80, "#e8f4fa", { lw: 4, alpha: 1 - u * 0.7 }); }
}
// ---------- Pyramiden ----------
function pyramids(t) {
  sky("#f0a860", "#f8e0b0", -2600, -300); flatEll(500, -1500, 220, 220, "#fff2c0", 0.9);
  ctx.fillStyle = "#e0c088"; ctx.fillRect(-4000, -300, 8000, 4000);
  for (let k = 0; k < 4; k++) flatEll(-1200 + k * 800, -280, 700, 90, "#d4b078", 0.8);
  for (const [x, s] of [[-450, 0.8], [250, 1.1], [800, 0.6]]) { shape([[x - 600 * s, -300], [x, -300 - 900 * s], [x + 600 * s, -300]], "#d9b06a", { lw: 7, inner: () => { flat([[x, -300 - 900 * s], [x + 600 * s, -300], [x, -300]], "#000", 0.12); for (let r = 1; r < 9; r++) line([[x - 600 * s * (1 - r / 9), -300 - 900 * s * r / 9], [x + 600 * s * (1 - r / 9), -300 - 900 * s * r / 9]], { lw: 3, stroke: "#a8804a" }); } }); }
  for (let k = 0; k < 12; k++) { const u = (t * 0.2 + k / 12) % 1; flatEll(-1200 + u * 2400, -200 + k * 30, 30, 6, "#f4e0b0", 0.5); }
}
// ---------- Ufo + Alien ----------
function ufo(x, y, s, t, beam) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 20); ctx.scale(s, s);
  if (beam) { ctx.save(); ctx.globalCompositeOperation = "lighter"; shape([[-120, 40], [120, 40], [420, 1500], [-420, 1500]], "rgba(160,255,190,0.18)", { lw: 0 }); ctx.restore(); }
  ell(0, -40, 160, 110, "#bfe3f5", { lw: 6, alpha: 0.9 }); ell(0, 20, 380, 90, "#9aa3ad", { lw: 7 }); for (let k = 0; k < 7; k++) flatEll(-270 + k * 90, 30, 18, 18, ["#ffe14a", "#5ef08a", "#ff6a5a"][(k + Math.floor(t * 6)) % 3]);
  ctx.restore();
}
function alien(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tube([[-30, -200], [-40, 0]], 34, 30, "#7fd35a", { lw: 5 }); tube([[30, -200], [40, 0]], 34, 30, "#7fd35a", { lw: 5 });
  ell(0, -300, 90, 130, "#7fd35a", { lw: 6 }); ell(0, -540, 150, 130, "#7fd35a", { lw: 6 });
  for (const sd of [-1, 1]) { ell(sd * 62, -550, 46, o.shock ? 60 : 34, "#1c1210", { lw: 4, rot: sd * 0.4 }); flatEll(sd * 62 - 10, -566, 10, 10, "#fff"); line([[sd * 40, -650], [sd * 70, -760]], { lw: 6 }); ell(sd * 72, -770, 14, 14, "#ffe14a", { lw: 4 }); }
  if (o.shock) ell(0, -470, 22, 30, "#3b1d16", { lw: 4 }); else line([[-30, -470], [30, -470]], { lw: 6 });
  ctx.restore();
}
function laptop(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(-260, -360, 520, 340, 20, "#2a2d33", { lw: 7 }); rect(-235, -335, 470, 290, o.on ? "#f4f2ee" : "#1a1c22", { lw: 0 });
  if (o.on) { rect(-235, -335, 470, 50, "#4a6fa0", { lw: 0 }); text("Verlauf", -215, -310, 34, { font: "Nunito", weight: "900", fill: "#fff", align: "left" }); for (let q = 0; q < 5; q++) { rect(-215, -265 + q * 44, 300 + (q % 2) * 90, 22, "#1a1a1a", { lw: 0 }); text("ZENSIERT", -60 + (q % 2) * 45, -254 + q * 44, 18, { font: "Nunito", weight: "900", fill: "#e8323e" }); } }
  shape([[-300, -20], [300, -20], [340, 30], [-340, 30]], "#9aa3ad", { lw: 6 });
  ctx.restore();
}
// Kleiderhaufen nach dem Verschwinden
function clothes(x, y, sp, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(-20, -18, 90, 26, sp.pants, { lw: 5 }); ell(20, -38, 80, 30, sp.top, { lw: 5 }); ell(-70, -10, 30, 14, sp.shoes, { lw: 4 }); ell(70, -8, 30, 14, sp.shoes, { lw: 4 }); ctx.restore(); }
function crowd(t, o = {}) {
  const v = o.vanish ?? -1;
  for (let k = 0; k < 9; k++) {
    const sp = EXTRA[k], x = -1100 + k * 270 + hash(k, 2, 5) * 80, y = 80 + (k % 3) * 120, s = 0.78 + (k % 3) * 0.06;
    const lv = v < 0 ? -1 : clamp((v - hash(k, 9, 9) * 0.25) / 0.35);
    if (lv >= 1) { clothes(x, y, sp, s); continue; }
    const dir = hash(k, 4, 5) > 0.5 ? 1 : -1, c = pose({ x: x + (o.run ? dir * ((t * 300) % 400) : 0), y, s, turn: dir * 0.6, smile: -0.8, mo: 0.5 + 0.2 * Math.sin(t * 12 + k), teeth: 1, eyeS: 1.3, pupil: 0.6, browUp: 1, sweat: 1 });
    if (o.run) runPose(c, t + k * 0.3, 0.9); else { c.armL = { a: -2.6, b: -0.3, h: "open" }; c.armR = { a: 2.6, b: 0.3, h: "open" }; }
    if (hash(k, 7, 5) > 0.6) { c.armR = { a: 2.4, b: 2.4, h: "fist" }; c.extra = (R, AL, AR) => { rrect(AR.w[0] - 18, AR.w[1] - 60, 36, 62, 8, "#1a1a20", { lw: 3 }); }; }
    c.alpha = lv > 0 ? 1 - lv : 1; drawChar(c, sp);
    if (lv > 0) { sparkles(c.x, y - 300 * s, 180 * s, t, 1 - lv); clothes(x, y, sp, s * lv); }
  }
}
// ---------- POV: Kevin starrt auf sein Handy ----------
function povPhone(t, o = {}) {
  screen();
  const sx = Math.sin(t * 1.3) * 10 + (o.buzz || 0) * Math.sin(t * 45) * 8, sy = Math.sin(t * 1.7 + 1) * 8, z = 1 + (o.full || 0) * 0.12;
  const cx = 540 + sx, cy = 860 + sy;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.05 + Math.sin(t * 0.9) * 0.015); ctx.scale(z, z);
  rrect(-300, -560, 600, 1120, 64, "#15151b", { lw: 8 });
  ctx.save(); ctx.beginPath(); ctx.roundRect(-272, -532, 544, 1064, 46); ctx.clip();
  ctx.fillStyle = "#0e0e14"; ctx.fillRect(-272, -532, 544, 1064);
  // Feed scrollt
  const sc = o.scroll || 0, PAL = [["#ff7a59", "#ffd166"], ["#5b8def", "#9be7ff"], ["#b06ab3", "#ffb3c7"], ["#3ec97a", "#c9f27a"], ["#ff4f7b", "#ffa94d"]];
  for (let k = -1; k < 6; k++) {
    const idx = k + Math.floor(sc / 330), y = -470 + idx * 330 - sc, p = PAL[((idx % 5) + 5) % 5];
    const g = ctx.createLinearGradient(0, y, 0, y + 290); g.addColorStop(0, p[0]); g.addColorStop(1, p[1]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-250, y, 500, 290, 26); ctx.fill();
    ell(-200, y + 40, 22, 22, "#ffffffc0", { lw: 0 }); rect(-165, y + 30, 140, 16, "#ffffffa0", { lw: 0 });
    text(["😂", "🔥", "🐶", "💀", "🍕"][((idx % 5) + 5) % 5], 0, y + 160, 110, { font: "Noto Color Emoji" });
    text("♥ " + (12 + ((idx * 37) % 90)) + "K", 170, y + 260, 30, { font: "Nunito", weight: "900", fill: "#fff" });
  }
  rect(-272, -532, 544, 56, "#0e0e14e0", { lw: 0 }); text("14:00", -200, -503, 30, { font: "Nunito", weight: "900", fill: "#fff" });
  // Benachrichtigung fällt rein
  if (o.t0 != null) { const b = pop(t, o.t0, 0.3); if (b > 0) {
    ctx.save(); ctx.translate(0, -340 + (1 - b) * -300); ctx.globalAlpha *= clamp(b);
    rrect(-256, -130, 512, 300, 34, "#f4f2ee", { lw: 0 });
    rrect(-232, -108, 64, 64, 14, "#e8323e", { lw: 0 }); text("!", -200, -76, 50, { font: "Nunito", weight: "900", fill: "#fff" });
    text("WARNUNG · Regierung", -150, -78, 33, { font: "Nunito", weight: "900", fill: "#2a1d18", align: "left" });
    text("In 2 Stunden wird die", -232, -8, 37, { font: "Nunito", weight: "900", fill: "#2a1d18", align: "left" });
    text("gesamte Menschheit", -232, 42, 37, { font: "Nunito", weight: "900", fill: "#2a1d18", align: "left" });
    text("verschwinden.", -232, 92, 37, { font: "Nunito", weight: "900", fill: "#e8323e", align: "left" });
    ctx.restore(); } }
  // Vollbild-Warnung
  if (o.full) { ctx.save(); ctx.globalAlpha *= clamp(o.full); ctx.fillStyle = "#b0121c"; ctx.fillRect(-272, -532, 544, 1064);
    ctx.globalAlpha *= 0.5 + 0.5 * (Math.sin(t * 8) > 0 ? 1 : 0.6);
    text("⚠", 0, -300, 190, { font: "Noto Color Emoji" });
    text("NOTFALL-", 0, -90, 74, { font: "Nunito", weight: "900", fill: "#fff" }); text("WARNUNG", 0, -10, 74, { font: "Nunito", weight: "900", fill: "#fff" });
    ctx.globalAlpha = clamp(o.full);
    text("In 2 Stunden wird", 0, 110, 40, { font: "Nunito", weight: "900", fill: "#ffe14a" }); text("die gesamte Menschheit", 0, 160, 40, { font: "Nunito", weight: "900", fill: "#ffe14a" }); text("verschwinden.", 0, 210, 40, { font: "Nunito", weight: "900", fill: "#ffe14a" });
    rrect(-180, 330, 360, 90, 45, "#fff", { lw: 0 }); text("OK", 0, 377, 44, { font: "Nunito", weight: "900", fill: "#b0121c" });
    ctx.restore(); }
  // Glanz
  ctx.save(); ctx.globalAlpha = 0.07; shape([[-272, -532], [40, -532], [-272, 100]], "#fff", { lw: 0 }); ctx.restore();
  ctx.restore(); ctx.restore();
  // Hände (Kevins Hoodie)
  const op = { sleeve: CAST.kevin.top, skin: CAST.kevin.skin };
  povArm(-1, cx - 270 * z, cy + 470 * z, "open", op);
  const th = o.thumb || 0; povArm(1, cx + 250 * z - th * 40, cy + 440 * z - th * 70, "open", op);
}
// ---------- Regen / düstere Stimmung (Bildschirm-Overlay) ----------
let RAIN = 0, FLASH = [];
function rainFX(t, r) {
  screen();
  ctx.fillStyle = `rgba(14,20,30,${0.42 * r})`; ctx.fillRect(0, 0, W, H);
  const fg = ctx.createLinearGradient(0, 700, 0, 1600); fg.addColorStop(0, "rgba(120,132,145,0)"); fg.addColorStop(1, `rgba(120,132,145,${0.28 * r})`); ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.lineCap = "round";
  for (let k = 0; k < 320; k++) {
    const sp = 2200 + hash(k, 3, 9) * 1400, L = 50 + hash(k, 4, 9) * 80, y = ((hash(k, 2, 9) * 2300 + t * sp) % 2300) - 150, x = ((hash(k, 1, 9) * 1400 - y * 0.18) % 1400 + 1400) % 1400 - 160;
    ctx.strokeStyle = `rgba(200,215,235,${(0.18 + hash(k, 5, 9) * 0.3) * r})`; ctx.lineWidth = 1.5 + hash(k, 6, 9) * 2.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - L * 0.18, y + L); ctx.stroke();
  }
  ctx.restore();
  let f = 0; for (const a of FLASH) { const d = t - a; if (d > 0 && d < 0.6) f = Math.max(f, (d < 0.08 ? 1 : d < 0.16 ? 0.3 : d < 0.24 ? 0.8 : 1 - (d - 0.24) / 0.36) * (1 - d / 0.8)); }
  if (f > 0) { ctx.fillStyle = `rgba(215,225,255,${0.55 * f * r})`; ctx.fillRect(0, 0, W, H); }
}
// ===== Shots Video 16: Was passiert, wenn alle Menschen verschwinden? =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, RED = 0, WHITE = 0;
const CARS = [[-700, 520, "#c84b3a"], [350, 700, "#3a6ab0"], [1100, 480, "#e0b03a"]];
// Mehrere Einstellungen pro Szene: [ab lt, x, y, z, roll, dx/s, dz/s, shake]
let CUTI = -1, CUTLT = 9;
function cuts(lt, L) { let i = 0; for (let k = 0; k < L.length; k++) if (lt >= L[k][0]) i = k; const c = L[i], u = lt - c[0]; CUTI = i; CUTLT = u; setCam(c[1] + (c[5] || 0) * u, c[2], c[3] * (1 + (c[6] || 0) * u), c[4] || 0, c[7] || 0); applyCam(); }
function chip(str, t0, t) { const p = pop(t, t0, 0.25); if (p <= 0) return; screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(p, p); ctx.rotate(-0.03); const fs = Math.min(76, 1200 / str.length), cw = Math.max(520, str.length * fs * 0.62 + 80); rrect(-cw / 2, -70, cw, 140, 30, "#14080a", { lw: 7 }); text(str, 0, 4, fs, { font: "Nunito", weight: "900", fill: "#ffe14a" }); ctx.restore(); }
function kevin(o) { const c = pose({ x: 0, y: 0, ...o }); drawChar(c, CAST.kevin); return c; }
function room(t, o = {}) {
  bgBedroom({});
  // Vorhänge
  const cl = o.curtain || 0; for (const sd of [-1, 1]) { const w = lerp(60, 230, cl); rect(sd < 0 ? -790 : -340 - w + 30, -1480, w, 640, "#a8483a", { lw: 5, inner: () => { for (let k = 0; k < 5; k++) line([[(sd < 0 ? -790 : -340 - w + 30) + k * w / 5, -1480], [(sd < 0 ? -790 : -340 - w + 30) + k * w / 5, -840]], { lw: 3, stroke: "#7a2a22" }); } }); }
  if (cl > 0.9) flat([[-3000, -3000], [3000, -3000], [3000, 3000], [-3000, 3000]], "#1a1030", 0.35);
  // Schreibtisch + Laptop
  rect(560, -420, 520, 40, "#8a5a3a", { lw: 6 }); rect(600, -380, 30, 380, "#8a5a3a", { lw: 5 }); rect(1010, -380, 30, 380, "#8a5a3a", { lw: 5 });
  laptop(820, -420, 0.55, t, {}); flatEll(820, -560, 160, 90, "#bfe3f5", 0.25);
}
// A: POV – Kevin scrollt, dann kommt die Warnung; kurzer Schnitt: alle Handys der Welt
function povRoom(t) { setCam(250, -900, 1.25, 0.03); applyCam(); ctx.filter = "blur(14px)"; room(t); ctx.filter = "none"; screen(); ctx.fillStyle = "rgba(10,10,20,0.45)"; ctx.fillRect(0, 0, W, H); }
const NOTE = 0.75;
S(0, T.s1, (t, lt) => {
  if (lt < 2.2) { povRoom(t); const sc = lt < NOTE ? lt * 520 : NOTE * 520 + (1 - Math.exp(-(lt - NOTE) * 6)) * 60; povPhone(t, { scroll: sc, t0: NOTE, buzz: lt > NOTE && lt < NOTE + 0.8 ? 1 : 0, thumb: lt < NOTE ? Math.abs(Math.sin(lt * 9)) : 0 }); }
  else { cuts(lt - 2.2, [[0, 0, -300, 1.0, 0.03, 0, -0.08]]); phoneWall(t); }
});
// B: POV – Warnung im Vollbild
S(T.s1, T.s2, (t, lt) => { povRoom(t); RED = 0.15 * (Math.sin(t * 6) * 0.5 + 0.5); povPhone(t, { scroll: NOTE * 520 + 60, full: eout(clamp(lt / 0.35)), buzz: lt < 0.8 ? 1 : 0 }); });
// C: Panik auf der Straße
S(T.s2, T.s3, (t, lt) => { cuts(lt, [[0, -300, -560, 0.62, 0, 150, 0, 1.2], [1.6, 0, -330, 1.5, -0.08, 60, 0.04, 2], [3.2, 0, -1500, 0.38, 0.03, -40, 0.02, 0.5]]); city(t, { cars: CARS }); crowd(t, { run: true }); });
// D: Kevin schaut aufs Handy
S(T.s3, T.s4, (t, lt) => { cuts(lt, [[0, 150, -600, 0.8, 0, -40, 0.03], [1.1, -200, -470, 2.6, 0.05, 0, 0.05]]); room(t); kevin({ x: -200, turn: 0.15, look: [0.2, 0.7], smile: -0.1, browUp: 0.4, armR: { a: 2.6, b: 1.5, h: "fist" }, extra: (R, AL, AR) => rrect(AR.w[0] - 22, AR.w[1] - 80, 44, 76, 10, "#1a1a20", { lw: 4 }) }); });
// E: „dann goone ich ein letztes Mal“
S(T.s4, T.s5, (t, lt) => { cuts(lt, [[0, -175, -530, 4.2, 0, 0, 0.03], [1.0, -180, -380, 2.0, -0.04, 0, 0.06], [2.0, 700, -600, 1.3, 0.04, -30, 0.03]]); room(t); const k = talk("K", t); kevin({ x: -200, turn: 0.35, look: [0.8, 0.1], smile: 0.35, mo: k, brow: 0.7, eyeS: 0.9, open: 0.75 }); if (t > T.s4 + 1.2) comic("…", 60, -1000, 120, 0, 1, "#fff"); });
// F: Tür zu, Vorhänge zu, Respekt
S(T.s5, T.s6, (t, lt) => {
  if (t < T.vorh - 0.1) { setCam(0, -700, 0.85, 0, lt < 0.3 ? 4 : 0); applyCam(); ctx.fillStyle = "#cdbfa8"; ctx.fillRect(-3000, -3000, 6000, 6000); ground("#8a6a50", 0);
    const sl = eout(clamp(lt / 0.25)); rect(-260, -1150, 520, 1150, "#9a6a4a", { lw: 7 }); ctx.save(); ctx.translate(-260 + (1 - sl) * 0, 0); rect(-240, -1130, 480 * (0.2 + 0.8 * sl), 1130, "#b47a52", { lw: 6 }); ctx.restore(); ell(170, -560, 22, 22, "#e0b03a", { lw: 4 });
    if (sl > 0.9) { rrect(-160, -900, 320, 160, 14, "#f4f2ee", { lw: 5 }); text("BITTE NICHT", 0, -850, 44, { font: "Nunito", weight: "900", fill: "#e8323e" }); text("STÖREN", 0, -790, 52, { font: "Nunito", weight: "900", fill: "#e8323e" }); }
  } else if (t < T.resp - 0.1) { setCam(-560, -1150, 1.4); applyCam(); room(t, { curtain: eout(clamp((t - T.vorh) / 0.5)) }); }
  else { setCam(0, -700, 0.85); applyCam(); ctx.fillStyle = "#cdbfa8"; ctx.fillRect(-3000, -3000, 6000, 6000); ground("#8a6a50", 0); rect(-260, -1150, 520, 1150, "#9a6a4a", { lw: 7 }); rect(-240, -1130, 480, 1130, "#b47a52", { lw: 6 }); rrect(-160, -900, 320, 160, 14, "#f4f2ee", { lw: 5 }); text("BITTE NICHT", 0, -850, 44, { font: "Nunito", weight: "900", fill: "#e8323e" }); text("STÖREN", 0, -790, 52, { font: "Nunito", weight: "900", fill: "#e8323e" }); comic("RESPEKT.", 0, -1300, 140, -0.06, pop(t, T.resp), "#ffe14a"); }
});
// G: 3 – 2 – 1 – weg
S(T.s6, T.s7, (t, lt) => {
  const v = t < T.weg ? -1 : clamp((t - T.weg) / 0.9);
  const sh = t > T.weg && t < T.weg + 0.4 ? 3 : 0; if (t < T.zwei) cuts(lt, [[0, 0, -600, 0.6, 0, 0, 0.03]]); else if (t < T.eins) { setCam(-300, -330, 1.6, 0.06); applyCam(); } else if (t < T.weg) { setCam(-11, -310, 3.6, -0.05); applyCam(); } else { setCam(0, -900, 0.48, 0, sh); applyCam(); } city(t, { cars: CARS }); crowd(t, { vanish: v });
  if (t > T.weg) WHITE = 0.85 * (1 - clamp((t - T.weg) / 0.35));
});
// H: leere Erde – die Frage
S(T.s7, T.s8, (t, lt) => { cuts(lt, [[0, -280, 120, 2.4, 0, 40, 0.03], [2.0, 300, 560, 2.2, 0.04, -30, 0.02], [3.2, 0, -1100, 0.45, 0, 0, -0.03]]); city(t, { cars: CARS }); for (let k = 0; k < 9; k++) clothes(-1100 + k * 270 + hash(k, 2, 5) * 80, 80 + (k % 3) * 120, EXTRA[k], 0.8); pigeon(300, 600, 1.5); pigeon(420, 640, 1.3); });
// I: Strom fällt aus
S(T.s8, T.s9, (t, lt) => { cuts(lt, [[0, 0, -1500, 0.42, 0, 0, 0.02], [T.licht - T.s8 - 0.1, -470, -2500, 1.1, 0.05, 0, 0.03], [T.licht - T.s8 + 1.4, 0, -1700, 0.36, -0.03, 0, -0.02]]); city(t, { night: 1, lightsOff: ramp(t, T.licht - 0.2, T.licht + 1.6) * 1.05, cars: CARS }); chip("NACH EIN PAAR STUNDEN", T.s8 + 0.1, t); });
// J: U-Bahn läuft voll
S(T.s9, T.s10, (t, lt) => { cuts(lt, [[0, 0, -500, 0.85, 0, 0, 0.04], [1.6, 200, -350, 2.0, -0.06, -40, 0.03]]); subway(t, eio(clamp((lt - 0.3) / 2.8)) * 0.7); chip("NACH 2 TAGEN", T.s9 + 0.1, t); });
// K: Haustiere jagen
S(T.s10, T.s11, (t, lt) => {
  if (t < T.kleinen) cuts(lt, [[0, -100, -250, 1.0, 0, 120, 0], [1.6, 0, 300, 2.2, 0.06, 150, 0]]); else cuts(t - T.kleinen, [[0, -150, 260, 2.4, -0.04], [1.0, 240, 470, 3.6, 0.05], [1.8, 0, -150, 1.0, 0]]); city(t, { cars: [], cracks: 0.2 });
  if (t < T.kleinen) { dog(-500 + lt * 260, 560, 1.6, "#8a6a4a", { run: true }); pigeon(150 + lt * 300, 520 - Math.max(0, lt - 1) * 300, 2.0); dog(-800 + lt * 200, 720, 1.2, "#e9e2d4", { run: true }); }
  else { dog(-330, 620, 1.9, "#6a5040", { big: true, drool: true }); dog(300, 640, 0.6, "#d9b88a", { flip: true, shake: true, sweat: true }); comic("…", 60, 100, 110, 0, 1, "#fff"); }
  chip("NACH 1 MONAT", T.s10 + 0.1, t);
});
// L: Gras bricht durch
S(T.s11, T.s12, (t, lt) => { RAIN = 1; GREY = 0.35; cuts(lt, [[0, 50, 300, 3.0, 0.03, 30, 0.04], [1.7, 0, -200, 0.9, -0.02, 0, 0.04]]); city(t, { storm: 1, cars: CARS, cracks: eio(clamp(lt / 2.5)), grass: 0.15 * lt / 3 }); { const u = eio(clamp(lt / 1.6)); line([[-120, 260], [0, 300], [40, 360], [160, 330]], { lw: 7, stroke: "#3b2a20" }); for (let q = 0; q < 5; q++) grassTuft(-80 + q * 50, 320 + (q % 2) * 20, 0.5 + 2.2 * u); } chip("NACH 1 JAHR", T.s11 + 0.1, t); });
// M: Bäume + Wildschweine
S(T.s12, T.s13, (t, lt) => { RAIN = 1; GREY = 0.35; cuts(lt, [[0, 0, -1600, 0.4, 0, 0, 0.04], [1.5, 300, -300, 1.0, 0.04, -50, 0.02], [T.wild - T.s12 - 0.2, -400, 500, 1.3, -0.05, 300, 0, 0.8]]); city(t, { storm: 1, cars: CARS, cracks: 1, grass: 0.5, trees: 0.3 + 0.3 * clamp(lt / 3), rust: true, moss: true, vines: 0.2 }); if (t > T.wild - 0.3) { const u = t - T.wild + 0.3; boar(-1300 + u * 600, 760, 2.2, false, t); boar(-1800 + u * 620, 900, 1.5, false, t + 0.3); boar(-2100 + u * 610, 680, 1.3, false, t + 0.6); } chip("NACH 10 JAHREN", T.s12 + 0.1, t); });
// N: Ranken an Hochhäusern, Holzhäuser eingestürzt
S(T.s13, T.s14, (t, lt) => { RAIN = 1; GREY = 0.35;
  const hz = t > T.holz; if (!hz) { const u = clamp(lt / 2.8); setCam(-470 + u * 40, lerp(-700, -2600, eio(u)), 0.95, 0.04); applyCam(); } else cuts(t - T.holz, [[0, 0, -300, 0.9, -0.03, 40, 0.03], [1.0, 0, -1500, 0.4, 0, 0, 0.02]]);
  city(t, { storm: 1, noFront: hz, cracks: 1, grass: 0.8, trees: 0.7, rust: true, moss: true, vines: 0.25 + 0.6 * clamp(lt / 3.5), decay: 0.4, cars: CARS });
  if (hz) for (let k = -4; k <= 4; k++) { ell(k * 460, -20, 220, 120, "#8a7a6a", { lw: 6, alpha: 1 }); for (let q = 0; q < 3; q++) line([[k * 460 - 150 + q * 100, -60], [k * 460 - 80 + q * 100, -200]], { lw: 10, stroke: "#6a5a4a" }); tree(k * 460 + 60, -60, 0.9, "#5f9a42"); }
  chip("NACH 50 JAHREN", T.s13 + 0.1, t);
});
// O: Brücke stürzt ein
S(T.s14, T.s15, (t, lt) => { RAIN = 1; GREY = 0.35; const bs = lt > 1.6 && lt < 2.6 ? 3 : 0; cuts(lt, [[0, -350, -750, 1.0, 0.05, 60, 0.02], [1.3, 0, -700, 0.5, 0, 0, 0.02, bs], [2.6, 0, -300, 1.1, -0.04, 0, 0.03, 1]]); bridge(t, true, clamp((lt - 1.5) / 1.4)); chip("NACH 100 JAHREN", T.s14 + 0.1, t); });
// P: Hochhäuser fallen → Wald
S(T.s15, T.s16, (t, lt) => { RAIN = 1; GREY = 0.35;
  const wald = t > T.wald - 0.1; if (!wald) cuts(lt, [[0, 300, -900, 0.6, -0.12, 0, 0.03, lt > 0.8 ? 2.5 : 0], [1.6, 0, -1600, 0.36, 0, 0, 0, 2.5]]); else cuts(t - T.wald, [[0, 0, -1200, 0.5, 0, 0, -0.04], [1.4, 0, -700, 1.2, 0.03, -60, 0.02]]);
  city(t, { storm: 1, noFront: true, grass: 1, trees: wald ? 1.0 : 0.8, vines: 0.9, decay: 0.8, ruin: wald ? 0.95 : 0.5, fallIdx: wald ? [] : [-1, 1, 3], fall: eio(clamp((lt - 0.6) / 1.6)), rust: true, moss: true });
  if (!wald && lt > 1.2) for (let k = 0; k < 10; k++) ell(-600 + k * 160, -500 - Math.sin(k) * 100, 120 + lt * 40, 90 + lt * 30, "#c8bca8", { lw: 4, alpha: 0.7 });
  if (wald) for (let k = 0; k < 9; k++) tree(-1800 + k * 450, -480, 2.2 + hash(k, 1, 6), "#4f8a3a");
  chip("NACH 300 JAHREN", T.s15 + 0.1, t);
});
// Q: Pyramiden
S(T.s16, T.s17, (t, lt) => { cuts(lt, [[0, 250, -1200, 1.6, 0.04, -40, 0.02], [1.6, -900, -350, 1.0, 0, 120, 0], [3.0, 0, -700, 0.55, 0, 0, -0.03]]); pyramids(t); chip("NACH 10.000 JAHREN", T.s16 + 0.1, t); });
// R: Aliens – Kevins Browserverlauf
S(T.s17, T.ende + 1, (t, lt) => {
  const br = t > T.browser - 0.15;
  if (!br) { cuts(lt, [[0, 0, -1100, 0.45, 0, 0, 0.02], [1.8, 0, -1900, 1.0, 0.05, 0, 0.04]]); city(t, { noFront: true, grass: 1, trees: 1, vines: 1, decay: 0.9, ruin: 0.95, moss: true, rust: true }); for (let k = 0; k < 9; k++) tree(-1800 + k * 450, -480, 2.2 + hash(k, 1, 6), "#4f8a3a"); ufo(lerp(-1400, 0, eout(clamp(lt / 2))), -2000, 1.2, t, lt > 2); }
  else { cuts(t - T.browser + 0.15, [[0, 260, -170, 2.2, -0.04, 0, 0.04], [0.7, -260, -450, 2.6, 0.05, 0, 0.04], [1.6, 0, -500, 0.95, 0, 0, 0.01]]); ctx.fillStyle = "#1c2a1c"; ctx.fillRect(-3000, -3000, 6000, 6000); ground("#4f7a3a", 0); for (let k = 0; k < 5; k++) tree(-900 + k * 450, -50, 1.6, "#3f7a32");
    ctx.save(); ctx.globalCompositeOperation = "lighter"; shape([[-200, -2000], [200, -2000], [700, 200], [-700, 200]], "rgba(160,255,190,0.14)", { lw: 0 }); ctx.restore();
    alien(-260, 120, 1.0, t, { shock: t > T.browser + 0.4 }); laptop(260, 60, 0.9, t, { on: true }); flatEll(260, -110, 260, 160, "#f4f2ee", 0.15);
    comic("???", -260, -900, 120, -0.1, pop(t, T.browser + 0.6) * (t < T.s18 ? 1 : 0), "#7fd35a"); }
});

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; RED = 0; BLACK = 0; GREY = 0; WHITE = 0; RAIN = 0; FLASH = [T.s12 + 0.15, T.s13 + 2.2, T.s15 + 0.6];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  if (RAIN > 0) rainFX(t, RAIN);
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1200); g.addColorStop(0, "rgba(255,30,20,0)"); g.addColorStop(1, `rgba(255,30,20,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.4)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  timerHUD(t);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = GREY > 0 ? `grayscale(${GREY})` : "none";
  main.drawImage(buf, 0, 0);
  const cut = lt < 0.1 ? 1 - lt / 0.1 : 0;
  if (cut > 0) { main.filter = "none"; main.globalAlpha = 0.45 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
  main.filter = "none";
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.ready; ready = true; renderAt(pending); })();
