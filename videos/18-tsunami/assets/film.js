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
// ===== Video 18: Low-Poly-3D (Three.js) – Kreuzfahrt-Deck, Tsunami =====
// Stil: flach schattierte Low-Poly-Formen, warmes tiefes Sonnenlicht mit langen weichen Schatten, Pastell-Himmel, Dunst, Tilt-Shift (2D-Nachbearbeitung).
import * as THREE from "./lib/three.module.min.js";
await document.fonts.load("900 40px Nunito");
const glc = document.createElement("canvas"); glc.width = 1080; glc.height = 1920;
const R3 = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
R3.setPixelRatio(1); R3.setSize(1080, 1920, false); R3.toneMapping = THREE.ACESFilmicToneMapping; R3.toneMappingExposure = 1.25; R3.outputColorSpace = THREE.SRGBColorSpace;
R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
const SC = new THREE.Scene();
const CAM = new THREE.PerspectiveCamera(62, 1080 / 1920, 0.1, 30000);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (i, s = 1) => { let h = Math.imul(i * 374761393 + s * 668265263, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const MC = new Map();
function MAT(col, o = {}) { const k = col + JSON.stringify(o); if (!MC.has(k)) MC.set(k, new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, metalness: 0, flatShading: true, ...o })); return MC.get(k); }
function BOX(w, h, d, m, x = 0, y = 0, z = 0, par) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; if (par) par.add(o); return o; }
function ctex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const SEA_Y = -22;
// ---------- Licht ----------
const HEMI = new THREE.HemisphereLight("#cfe2ff", "#a07a58", 1.0); SC.add(HEMI);
const SUNL = new THREE.DirectionalLight("#ffe0b0", 2.8); SUNL.castShadow = true; SUNL.shadow.mapSize.set(2048, 2048);
Object.assign(SUNL.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 400 }); SUNL.shadow.bias = -0.0006; SUNL.shadow.normalBias = 0.03; SC.add(SUNL); SC.add(SUNL.target);
const SUNDIR = V3(-0.55, 0.32, 0.77).normalize();
// ---------- Himmel ----------
const skyU = { top: { value: new THREE.Color("#4f9ae8") }, hor: { value: new THREE.Color("#fff3dc") }, dark: { value: 0 } };
const SKY = new THREE.Mesh(new THREE.SphereGeometry(20000, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: "uniform vec3 top, hor; uniform float dark; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.); vec3 c = mix(hor, top, pow(h, 0.55)); c *= 1. - dark; gl_FragColor = vec4(c, 1.); }" }));
SC.add(SKY);
const SC_FOG = new THREE.Fog("#e9e2d4", 400, 14000); SC.fog = SC_FOG;
const CLOUDS = new THREE.Group(); SC.add(CLOUDS);
for (let i = 0; i < 16; i++) { const a = rnd(i, 1) * 6.28, d = 5000 + rnd(i, 2) * 6000; const g = new THREE.Group(); for (let q = 0; q < 5; q++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#fbf6ee", transparent: true, opacity: 0.75, fog: false })); m.scale.set(500 + rnd(i * 7 + q, 3) * 500, 160 + rnd(i * 7 + q, 4) * 120, 300 + rnd(i * 7 + q, 5) * 300); m.position.set((q - 2) * 450, rnd(i * 7 + q, 6) * 120, rnd(i * 7 + q, 8) * 200); g.add(m); }
  g.position.set(Math.cos(a) * d, 900 + rnd(i, 3) * 1200, Math.sin(a) * d); g.lookAt(0, g.position.y, 0); CLOUDS.add(g); }
// ---------- Meer (Low-Poly, bewegt) ----------
const SEAG = new THREE.PlaneGeometry(2400, 2400, 70, 70); SEAG.rotateX(-Math.PI / 2);
const SEA0 = SEAG.attributes.position.array.slice();
const SEAM = new THREE.Mesh(SEAG, new THREE.MeshStandardMaterial({ color: "#2f7894", roughness: 0.35, metalness: 0.05, flatShading: true })); SEAM.position.y = SEA_Y; SEAM.receiveShadow = true; SC.add(SEAM);
const SEAFAR = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000).rotateX(-Math.PI / 2), MAT("#3a7f98", { roughness: 0.5 })); SEAFAR.position.y = SEA_Y - 0.6; SC.add(SEAFAR);
function updateSea(t) { const p = SEAG.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const x = SEA0[i], z = SEA0[i + 2]; let y = Math.sin(x * 0.045 + t * 0.9) * 0.9 + Math.sin(z * 0.06 - t * 1.1 + x * 0.02) * 0.7 + (rnd(i, 9) - 0.5) * 0.5; if (WAVE_STATE.hw > 0) { const d = (x + SEAM.position.x - WAVE_STATE.xw) / (WAVE_STATE.hw * 0.7); y -= WAVE_STATE.hw * 0.07 * Math.exp(-(d + 0.6) * (d + 0.6)) ; y += Math.sin(z * 0.08 + t * 3) * Math.exp(-(d + 0.4) * (d + 0.4)) * 1.5; } p[i + 1] = y; } SEAG.attributes.position.needsUpdate = true; SEAG.computeVertexNormals(); }
// ---------- Schiff ----------
const SHIP = new THREE.Group(); SC.add(SHIP);
// Rumpf (sieht man über die Reling nach unten)
BOX(34, 21, 260, MAT("#f2efe8"), 0, -11, -50, SHIP); BOX(34.4, 2.2, 260.4, MAT("#24426a"), 0, -21.2, -50, SHIP);
for (let k = 0; k < 40; k++) BOX(0.2, 1.1, 2.4, MAT("#2a3644"), 17.05, -4 - (k % 4) * 4, -170 + Math.floor(k / 4) * 24, SHIP), BOX(0.2, 1.1, 2.4, MAT("#2a3644"), -17.05, -4 - (k % 4) * 4, -170 + Math.floor(k / 4) * 24, SHIP);
// Deck: grau + Holzsteg
const plank = ctex(256, 1024, (c, w, h) => { c.fillStyle = "#a8774c"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { c.fillStyle = `hsl(28, 38%, ${36 + (x / 32 % 3) * 3}%)`; c.fillRect(x + 1, 0, 30, h); c.fillStyle = "#5a3a22"; c.fillRect(x, 0, 2, h); } for (let y = 0; y < h; y += 170) { c.fillStyle = "#5a3a2280"; c.fillRect(0, y, w, 2); } });
plank.wrapS = plank.wrapT = THREE.RepeatWrapping; plank.repeat.set(1, 40);
const greyDeck = ctex(256, 256, (c, w, h) => { c.fillStyle = "#bdb7ad"; c.fillRect(0, 0, w, h); c.fillStyle = "#a49e94"; for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 2); });
greyDeck.wrapS = greyDeck.wrapT = THREE.RepeatWrapping; greyDeck.repeat.set(8, 60);
{ const d = new THREE.Mesh(new THREE.PlaneGeometry(32, 250).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: greyDeck, roughness: 0.9 })); d.position.set(0, 0, -50); d.receiveShadow = true; SHIP.add(d);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(5, 250).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: plank, roughness: 0.8 })); w.position.set(1, 0.02, -50); w.receiveShadow = true; SHIP.add(w); }
// Reling (Glas)
for (const sd of [-1, 1]) { BOX(0.12, 0.12, 250, MAT("#f4f2ee"), sd * 16, 1.15, -50, SHIP); const gl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.05, 250), new THREE.MeshStandardMaterial({ color: "#cfe9ee", transparent: true, opacity: 0.22, roughness: 0.1 })); gl.position.set(sd * 16, 0.55, -50); SHIP.add(gl);
  for (let z = -170; z < 75; z += 3) BOX(0.08, 1.15, 0.08, MAT("#e8e6e0"), sd * 16, 0.58, z, SHIP); }
// Liegen + Schirme (instanziert)
const CAMPTS = [[1, 34], [1, 26], [6, 22], [12.6, 20], [8, 14], [8, 13], [7, 10], [7, 9], [10, 6], [11, 4], [11, 2], [3, 0], [3, -6], [8, -8], [11, -9], [12, -10], [12.5, -10], [9, -12], [6, -16], [5, -20], [6, -22], [7, -22], [6, -24], [4, -28], [1, -40], [0, -44], [0, -45]];
const LOUNGE = []; { for (let z = -120; z < 60; z += 3.2) for (const x of [-14.2, -12.4, -10.6, -8.8, 5.6, 7.4, 9.2, 11.0, 12.8, 14.4]) { if (x < 0 && z > -27 && z < -3) continue; if (x > 0 && z > -64 && z < -52) continue; if (rnd(Math.round(z * 10 + x * 3), 4) < 0.16) continue; if (CAMPTS.some(([cx, cz]) => Math.hypot(cx - x, cz - z) < 2.0)) continue; if (x > 4 && z > 6 && z < 25) continue; LOUNGE.push([x, z, (rnd(Math.round(z * 7 + x), 5) - 0.5) * 0.25]); } }
const iFrame = new THREE.InstancedMesh(new THREE.BoxGeometry(0.72, 0.12, 1.9), MAT("#eeece6"), LOUNGE.length), iCush = new THREE.InstancedMesh(new THREE.BoxGeometry(0.66, 0.12, 1.25), MAT("#2c4b8c"), LOUNGE.length), iBack = new THREE.InstancedMesh(new THREE.BoxGeometry(0.66, 0.1, 0.75), MAT("#2c4b8c"), LOUNGE.length), iLeg = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 0.32, 0.08), MAT("#dedcd6"), LOUNGE.length * 2);
{ const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V3(1, 1, 1), e = new THREE.Euler();
  LOUNGE.forEach(([x, z, r], i) => { const base = new THREE.Matrix4().compose(V3(x, 0, z), q.setFromEuler(e.set(0, r, 0)), s);
    iFrame.setMatrixAt(i, base.clone().multiply(m.makeTranslation(0, 0.36, 0))); iCush.setMatrixAt(i, base.clone().multiply(m.makeTranslation(0, 0.46, 0.3)));
    iBack.setMatrixAt(i, base.clone().multiply(new THREE.Matrix4().compose(V3(0, 0.66, -0.62), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.75, 0, 0)), s)));
    iLeg.setMatrixAt(i * 2, base.clone().multiply(m.makeTranslation(0, 0.16, 0.8))); iLeg.setMatrixAt(i * 2 + 1, base.clone().multiply(m.makeTranslation(0, 0.16, -0.8))); }); }
for (const o of [iFrame, iCush, iBack, iLeg]) { o.castShadow = o.receiveShadow = true; SHIP.add(o); }
for (let z = -116, k = 0; z < 60; z += 9.6, k++) for (const x of [-11.5, 9.6]) { if (x < 0 && z > -30 && z < -2) continue; if (CAMPTS.some(([cx, cz]) => Math.hypot(cx - x - (k % 2) * 1.5, cz - z) < 4.5)) continue; const g = new THREE.Group(); g.position.set(x + (k % 2) * 1.5, 0, z); BOX(0.1, 2.6, 0.1, MAT("#e8e6e0"), 0, 1.3, 0, g);
  const c = new THREE.Mesh(new THREE.ConeGeometry(2.3, 0.75, 8), MAT(k % 3 === 0 ? "#2b8a80" : "#263e7a")); c.position.y = 2.75; c.castShadow = true; g.add(c); SHIP.add(g); }
// Pool + Rutsche
BOX(9.4, 0.25, 22.4, MAT("#f4f2ee"), -9, 0.05, -15, SHIP);
const POOLW = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 21.4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#46d0dc", roughness: 0.15, emissive: "#1a8a96", emissiveIntensity: 0.35, flatShading: true })); POOLW.position.set(-9, 0.2, -15); SHIP.add(POOLW);
{ const tw = new THREE.Group(); tw.position.set(-12, 0, -33); for (let k = 0; k < 4; k++) BOX(2.2, 0.4, 2.2, MAT(k % 2 ? "#2b8a80" : "#f4f2ee"), 0, 2 + k * 3.2, 0, tw); for (const [dx, dz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) BOX(0.18, 13, 0.18, MAT("#e8e6e0"), dx, 6.5, dz, tw);
  const c = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.4, 6), MAT("#2b8a80")); c.position.y = 14; tw.add(c);
  const pts = []; for (let k = 0; k <= 60; k++) { const a = k / 60 * Math.PI * 5.2; pts.push(V3(Math.cos(a) * 3.2, 12.5 - k / 60 * 12, Math.sin(a) * 3.2)); }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.55, 8), MAT("#33b5aa")); tube.castShadow = true; tw.add(tube); SHIP.add(tw); }
// Bar-Häuschen
function hut(x, z, label) { const g = new THREE.Group(); g.position.set(x, 0, z); BOX(7, 3, 4.5, MAT("#f1ede4"), 0, 1.5, 0, g); BOX(8.2, 0.35, 5.6, MAT("#2b8a80"), 0, 3.15, 0, g); BOX(5.6, 1.0, 0.1, MAT("#2a3644"), 0, 1.9, 2.27, g); BOX(7.2, 0.9, 1.2, MAT("#c8a070"), 0, 0.45, 2.9, g);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: ctex(256, 64, (c, w, h) => { c.fillStyle = "#f4f2ee"; c.fillRect(0, 0, w, h); c.fillStyle = "#2b8a80"; c.font = "900 44px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, w / 2, h / 2 + 2); }) })); sg.position.set(0, 3.7, 2.3); g.add(sg); SHIP.add(g); return g; }
hut(-10, -42, "BAR"); hut(-10, 30, "BUFFET"); hut(10, -88, "EIS");
// Aufbauten vorne (Hotel-Block)
{ const wt = ctex(512, 512, (c, w, h) => { c.fillStyle = "#f3f0e8"; c.fillRect(0, 0, w, h); for (let y = 30; y < h; y += 64) { c.fillStyle = "#2a3e54"; c.fillRect(0, y, w, 24); c.fillStyle = "#e3ddd0"; for (let x = 0; x < w; x += 64) c.fillRect(x, y, 4, 24); } });
  wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(2, 1.5); const b = new THREE.Mesh(new THREE.BoxGeometry(30, 26, 26), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.8 })); b.position.set(0, 13, -150); b.castShadow = b.receiveShadow = true; SHIP.add(b);
  BOX(10, 9, 12, MAT("#f3f0e8"), 0, 30, -150, SHIP); BOX(6, 10, 8, MAT("#c0392b"), 0, 39, -152, SHIP); BOX(6.2, 1.5, 8.2, MAT("#1f2a3a"), 0, 44, -152, SHIP); }
// Mast mit Lautsprecher (Kapitän)
const MAST = new THREE.Group(); MAST.position.set(2.5, 0, -6); SHIP.add(MAST);
BOX(0.25, 8, 0.25, MAT("#e8e6e0"), 0, 4, 0, MAST); { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.12, 1.0, 10, 1, true), MAT("#8a9098", { side: THREE.DoubleSide })); h.rotation.x = Math.PI / 2 + 0.35; h.position.set(0, 7.4, 0.5); h.castShadow = true; MAST.add(h);
  const h2 = h.clone(); h2.rotation.y = 0; h2.position.set(0, 6.6, -0.5); h2.rotation.x = -Math.PI / 2 - 0.35; MAST.add(h2); }
const MASTLAMP = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: "#ff4040" })); MASTLAMP.position.set(0, 8.15, 0); MAST.add(MASTLAMP);
// ---------- Menschen (Low-Poly) ----------
const SKINS = ["#f2c9a8", "#e3b08a", "#c98f68", "#a8714a", "#7a4e33", "#f6d6be"], CLO = ["#d94a3a", "#2e7fc2", "#2aa36b", "#e6b23a", "#8a5ab0", "#f4f2ee", "#e86a9a", "#2b8a80", "#f08a3a"], PANTS = ["#2a3a5a", "#3a3a40", "#c8b89a", "#4a6a8a", "#5a4a3a"], HAIR = ["#2a1d18", "#6b3b22", "#c4562a", "#d8a85a", "#8a8580"];
function person(i) { const g = new THREE.Group(), sk = MAT(SKINS[i % 6]), top = MAT(CLO[Math.floor(rnd(i, 2) * 9)]), pa = MAT(PANTS[Math.floor(rnd(i, 3) * 5)]);
  const legs = [-0.11, 0.11].map((x) => { const p = new THREE.Group(); p.position.set(x, 0.85, 0); BOX(0.17, 0.85, 0.2, pa, 0, -0.42, 0, p); g.add(p); return p; });
  BOX(0.48, 0.62, 0.26, top, 0, 1.16, 0, g); const arms = [-0.31, 0.31].map((x) => { const p = new THREE.Group(); p.position.set(x, 1.42, 0); BOX(0.13, 0.6, 0.14, sk, 0, -0.3, 0, p); g.add(p); return p; });
  BOX(0.3, 0.3, 0.3, sk, 0, 1.66, 0, g); for (const ex of [-0.07, 0.07]) { BOX(0.08, 0.08, 0.02, MAT("#ffffff"), ex, 1.7, 0.152, g); BOX(0.04, 0.05, 0.02, MAT("#1a1414"), ex, 1.695, 0.163, g); BOX(0.09, 0.02, 0.02, MAT("#3a2a20"), ex, 1.77, 0.155, g); } const mouth = BOX(0.1, 0.025, 0.02, MAT("#6a2a2a"), 0, 1.58, 0.152, g); BOX(0.32, 0.1, 0.32, MAT(HAIR[Math.floor(rnd(i, 4) * 5)]), 0, 1.84, 0, g); g.scale.setScalar(0.92 + rnd(i, 5) * 0.16); SHIP.add(g); return { g, legs, arms, i, mouth }; }
const PEOPLE = [];
for (let i = 0; i < 64; i++) { const p = person(i); const lie = i < 22 && LOUNGE[i * 7 % LOUNGE.length]; if (lie) { const [x, z] = LOUNGE[i * 7 % LOUNGE.length]; p.mode = "lie"; p.x = x; p.z = z; }
  else { p.mode = rnd(i, 6) < 0.45 ? "walk" : "stand"; p.x = (rnd(i, 7) - 0.5) * 26; p.z = -110 + rnd(i, 8) * 160; if (Math.abs(p.x + 9) < 5 && p.z > -27 && p.z < -3) p.x = 2; }
  p.dir = rnd(i, 9) < 0.5 ? 1 : -1; p.sp = 0.9 + rnd(i, 10) * 0.6; PEOPLE.push(p); }
// Arschbomben-Typ + Buffet-Typ mit Teller
const BOMBER = person(101); const PLATE = person(102); { const pl = new THREE.Group(); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.04, 12), MAT("#f8f8f4")); pl.add(d); for (let k = 0; k < 5; k++) BOX(0.1, 0.08, 0.1, MAT(["#e8a040", "#c0392b", "#6aa84f", "#f0d060", "#8a5a3a"][k]), Math.cos(k) * 0.12, 0.06, Math.sin(k * 2) * 0.12, pl); pl.position.set(0, 1.2, 0.42); PLATE.g.add(pl); }
function posePerson(p, t, mode, k = 1) {
  const g = p.g; g.rotation.set(0, 0, 0); p.legs.forEach((l) => l.rotation.set(0, 0, 0)); p.arms.forEach((a) => a.rotation.set(0, 0, 0));
  if (mode === "lie") { g.rotation.x = -Math.PI / 2 + 0.25; g.position.y = 0.62; return; }
  g.position.y = 0;
  const f = mode === "run" ? 11 : mode === "walk" ? 6 : 0, ph = t * f * p.sp + p.i, a = Math.sin(ph) * (mode === "run" ? 0.9 : 0.45) * k;
  if (f) { p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; g.position.y = Math.abs(Math.cos(ph)) * (mode === "run" ? 0.12 : 0.04); }
  else { p.arms[0].rotation.z = -0.08 + Math.sin(t * 1.3 + p.i) * 0.05; p.arms[1].rotation.z = 0.08; g.rotation.y = Math.sin(t * 0.4 + p.i) * 0.3; }
}
// ---------- Möwen + Flugzeug ----------
const GULLS = []; for (let i = 0; i < 12; i++) { const g = new THREE.Group(); BOX(0.25, 0.2, 0.6, MAT("#f4f2ee"), 0, 0, 0, g); const wl = BOX(1.1, 0.05, 0.35, MAT("#d8dce0"), -0.6, 0, 0, g), wr = BOX(1.1, 0.05, 0.35, MAT("#d8dce0"), 0.6, 0, 0, g); g.userData = { wl, wr, r: 20 + rnd(i, 1) * 40, h: 14 + rnd(i, 2) * 14, s: 0.2 + rnd(i, 3) * 0.2, o: rnd(i, 4) * 6.28, cx: (rnd(i, 5) - 0.5) * 30, cz: -40 + rnd(i, 6) * 60 }; SC.add(g); GULLS.push(g); }
const PLANE = new THREE.Group(); { const m = MAT("#f4f2ee"); const f = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 40, 8), m); f.rotation.z = Math.PI / 2; PLANE.add(f); BOX(10, 0.6, 46, m, 2, 0, 0, PLANE); BOX(4, 7, 0.6, MAT("#c0392b"), -18, 4, 0, PLANE);
  const trail = new THREE.Mesh(new THREE.BoxGeometry(900, 2, 2), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, fog: false })); trail.position.x = -470; PLANE.add(trail); } PLANE.scale.setScalar(3); SC.add(PLANE);
// ---------- Spritzer (Arschbombe) + Blasen + Trümmer ----------
const SPL = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.18, 0), MAT("#e8fbff", { emissive: "#7ac8d8", emissiveIntensity: 0.4 }), 60); SPL.visible = false; SHIP.add(SPL);
const BUB = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#d8fbff", transparent: true, opacity: 0.55, fog: false }), 220); BUB.visible = false; BUB.frustumCulled = false; SC.add(BUB);
const DEB = []; for (let i = 0; i < 14; i++) { const g = new THREE.Group(); if (i % 3 === 0) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.16, 6, 12), MAT("#f07030")); g.add(r); } else if (i % 3 === 1) { BOX(0.72, 0.12, 1.9, MAT("#eeece6"), 0, 0, 0, g); BOX(0.66, 0.12, 1.25, MAT("#2c4b8c"), 0, 0.1, 0.3, g); } else { const c = new THREE.Mesh(new THREE.ConeGeometry(2.0, 0.7, 8), MAT(i % 2 ? "#2b8a80" : "#263e7a")); g.add(c); }
  g.visible = false; SC.add(g); DEB.push(g); }
// ---------- Die Welle (dynamisch: rollt sich ein, bricht ungleichmäßig, Textur fließt die Front hoch) ----------
// Profil quer zur Welle: u = hinter der Front (+) / überhängend (-), v = Höhe (0..1). Zwei Zustände: steile Wand → eingerollte Lippe
const PA = [[1.9, 0], [1.1, 0.33], [0.55, 0.7], [0.24, 0.92], [0.04, 1.0], [-0.08, 0.96], [-0.12, 0.87], [-0.1, 0.77], [-0.06, 0.68], [-0.03, 0.55], [0.0, 0.36], [-0.05, 0.16], [-0.14, 0]];
const PB = [[1.9, 0], [1.1, 0.35], [0.55, 0.76], [0.2, 0.97], [-0.2, 1.03], [-0.55, 0.92], [-0.66, 0.72], [-0.52, 0.58], [-0.28, 0.6], [-0.08, 0.54], [0.0, 0.36], [-0.05, 0.16], [-0.14, 0]];
const NP = 44, NZ = 150, WL = 7000;
function profAt(c) { return new THREE.SplineCurve(PA.map((a, i) => new THREE.Vector2(lerp(a[0], PB[i][0], c), lerp(a[1], PB[i][1], c)))).getSpacedPoints(NP - 1); }
const PROFS = Array.from({ length: 11 }, (_, k) => profAt(k / 10));
const noise1 = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(rnd(i, s), rnd(i + 1, s), u); };
const WAVEG = new THREE.BufferGeometry(); const WPOS = new Float32Array((NZ + 1) * NP * 3);
{ const uv = [], col = [], idx = []; const cBack = new THREE.Color("#10606a"), cDeep = new THREE.Color("#0e5560"), cMid = new THREE.Color("#22b3a2"), cHi = new THREE.Color("#96f2e2"), cFoam = new THREE.Color("#f1fbf8");
  for (let j = 0; j <= NZ; j++) for (let i = 0; i < NP; i++) { const sp = i / (NP - 1); uv.push(j / NZ * 22, sp * 2.2);
    let c; if (sp < 0.3) c = cBack.clone().lerp(cMid, sp / 0.3 * 0.5); else if (sp < 0.42) c = cMid.clone().lerp(cFoam, (sp - 0.3) / 0.12); else if (sp < 0.52) c = cFoam.clone().lerp(cHi, (sp - 0.42) / 0.1); else if (sp < 0.75) c = cHi.clone().lerp(cMid, (sp - 0.52) / 0.23); else c = cMid.clone().lerp(cDeep, (sp - 0.75) / 0.25);
    col.push(c.r, c.g, c.b); }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NP - 1; i++) { const a = j * NP + i, b = a + 1, c = a + NP, d = c + 1; idx.push(a, c, b, b, c, d); }
  WAVEG.setAttribute("position", new THREE.BufferAttribute(WPOS, 3)); WAVEG.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); WAVEG.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); WAVEG.setIndex(idx); }
const WTEX = ctex(512, 1024, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h);
  for (let k = 0; k < 12; k++) { const y = rnd(k, 31) * h, bh = 40 + rnd(k, 32) * 90; const g = c.createLinearGradient(0, y - bh, 0, y + bh); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, `rgba(255,255,255,${0.18 + rnd(k, 33) * 0.2})`); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, y - bh, w, bh * 2); }
  for (let k = 0; k < 110; k++) { const x = rnd(k, 1) * w, y = rnd(k, 2) * h, L = 120 + rnd(k, 3) * 420, wd = 6 + rnd(k, 4) * 24; const light = rnd(k, 5) < 0.6; c.fillStyle = light ? `rgba(255,255,255,${0.12 + rnd(k, 6) * 0.22})` : `rgba(0,40,50,${0.08 + rnd(k, 6) * 0.14})`; for (const dy of [0, -h]) { c.beginPath(); c.ellipse(x, y + dy + L / 2, wd / 2, L / 2, 0, 0, 7); c.fill(); } }
  for (let k = 0; k < 40; k++) { const x = rnd(k, 7) * w, y = rnd(k, 8) * h; c.fillStyle = `rgba(255,255,255,${0.3 + rnd(k, 9) * 0.3})`; c.beginPath(); c.ellipse(x, y, 10 + rnd(k, 10) * 30, 4 + rnd(k, 11) * 8, 0, 0, 7); c.fill(); }
  const g = c.getImageData(0, 0, w, h); for (let i = 0; i < g.data.length; i += 4) { const v = Math.max(195, g.data[i]); g.data[i] = g.data[i + 1] = g.data[i + 2] = v; } c.putImageData(g, 0, 0); });
WTEX.wrapS = WTEX.wrapT = THREE.RepeatWrapping;
const WAVE = new THREE.Mesh(WAVEG, new THREE.MeshStandardMaterial({ vertexColors: true, map: WTEX, flatShading: true, roughness: 0.22, metalness: 0.12, emissive: "#14807a", emissiveIntensity: 0.4, side: THREE.DoubleSide })); WAVE.visible = false; WAVE.frustumCulled = false; SC.add(WAVE);
function buildWave(t, curl) {
  for (let j = 0; j <= NZ; j++) { const z = -WL / 2 + (j / NZ) * WL, n1 = noise1(z / 260 + t * 0.15, 3), n2 = noise1(z / 90 - t * 0.4, 4);
    const cj = clamp(curl + (n1 - 0.5) * 0.7 + Math.sin(z / 400 + t * 0.6) * 0.12), hj = 1 + (n1 - 0.5) * 0.16 + (n2 - 0.5) * 0.05;
    const P = PROFS[Math.round(cj * 10)];
    for (let i = 0; i < NP; i++) { const k = (j * NP + i) * 3, sp = i / (NP - 1); const rip = sp > 0.45 ? (Math.sin(sp * 34 - t * 6 + z * 0.015) * 0.025 + Math.sin(sp * 90 - t * 11 + z * 0.05) * 0.006) * (1.2 - sp) : 0;
      WPOS[k] = P[i].x + rip + (n2 - 0.5) * 0.04 * P[i].y; WPOS[k + 1] = P[i].y * hj + (sp < 0.5 && sp > 0.3 ? (n2 - 0.5) * 0.05 : 0); WPOS[k + 2] = z; } }
  WAVEG.attributes.position.needsUpdate = true; WAVEG.computeBoundingSphere();
}
// Gischt an der Lippe, Sprühnebel, Schaum am Fuß
const SPRAY = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: "#f4fbfa" }), 420); SPRAY.frustumCulled = false; SC.add(SPRAY);
const MIST = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#eaf7f4", transparent: true, opacity: 0.28, depthWrite: false }), 70); MIST.frustumCulled = false; SC.add(MIST);
const FOAM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#eef8f5", flatShading: true, roughness: 0.6, emissive: "#8ab8b0", emissiveIntensity: 0.4 }), 360); FOAM.frustumCulled = false; SC.add(FOAM);
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V3(1, 1, 1), _p = V3(), _e = new THREE.Euler();
let WAVE_STATE = { xw: 99999, hw: 0 };
function updateWave(t, xw, hw, curl = 0.3) {
  WAVE_STATE = { xw, hw }; WAVE.visible = SPRAY.visible = MIST.visible = FOAM.visible = hw > 0; if (!hw) return;
  buildWave(t, curl); WAVE.position.set(xw, SEA_Y - 1, -50); WAVE.scale.set(hw * 0.85, hw, 1); WTEX.offset.set(t * 0.05, -t * 0.35);
  const lipX = (z) => xw + hw * 0.85 * lerp(-0.08, -0.45, curl), lipY = SEA_Y + hw * 0.95;
  for (let i = 0; i < 420; i++) { const z = -50 + (rnd(i, 1) - 0.5) * 3200, u = ((t * (0.5 + rnd(i, 2) * 0.5) + rnd(i, 3)) % 1);
    _p.set(lipX(z) - u * hw * (0.15 + rnd(i, 4) * 0.25), lipY + u * hw * (0.12 + rnd(i, 5) * 0.12) - u * u * hw * 0.3, z + (rnd(i, 6) - 0.5) * 30); _s.setScalar(hw * (0.006 + rnd(i, 7) * 0.012) * (1 - u * 0.6)); _q.setFromEuler(_e.set(u * 5 + i, i, 0)); _m4.compose(_p, _q, _s); SPRAY.setMatrixAt(i, _m4); }
  for (let i = 0; i < 70; i++) { const z = -50 + (rnd(i, 11) - 0.5) * 3200, u = ((t * 0.18 + rnd(i, 12)) % 1); _p.set(lipX(z) + hw * (0.1 - u * 0.3), lipY + hw * (0.05 + u * 0.15), z); _s.set(hw * (0.12 + u * 0.15), hw * (0.06 + u * 0.08), hw * (0.2 + rnd(i, 13) * 0.2)); _q.identity(); _m4.compose(_p, _q, _s); MIST.setMatrixAt(i, _m4); }
  for (let i = 0; i < 360; i++) { const z = -50 + (rnd(i, 21) - 0.5) * 3200, ch = Math.sin(t * 3 + i) * 0.5 + 0.5; _p.set(xw - hw * (0.12 + rnd(i, 22) * 0.12), SEA_Y + hw * (0.01 + ch * 0.03), z); { const k = hw * (0.03 + rnd(i, 23) * 0.04) * (0.7 + ch * 0.5); _s.set(k * 1.8, k * 0.45, k * 1.8); } _q.setFromEuler(_e.set(0, i, 0)); _m4.compose(_p, _q, _s); FOAM.setMatrixAt(i, _m4); }
  _s.set(1, 1, 1); SPRAY.instanceMatrix.needsUpdate = MIST.instanceMatrix.needsUpdate = FOAM.instanceMatrix.needsUpdate = true;
}
function render3D() { R3.render(SC, CAM); return glc; }
// ===== Video 18: 2D-Nachbearbeitung + HUD =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const blurC = document.createElement("canvas"); blurC.width = W; blurC.height = H; const bctx = blurC.getContext("2d");
// Tilt-Shift: oben/unten unscharf, Mitte scharf + warmes Grading
function composite(src, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(src, 0, 0, W, H);
  bctx.globalCompositeOperation = "source-over"; bctx.clearRect(0, 0, W, H); bctx.filter = `blur(${o.blur ?? 9}px)`; bctx.drawImage(src, 0, 0, W, H); bctx.filter = "none";
  const g = bctx.createLinearGradient(0, 0, 0, H), a0 = o.mid0 ?? 0.36, a1 = o.mid1 ?? 0.72; g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(a0 - 0.14, "rgba(0,0,0,0.85)"); g.addColorStop(a0, "rgba(0,0,0,0)"); g.addColorStop(a1, "rgba(0,0,0,0)"); g.addColorStop(Math.min(1, a1 + 0.14), "rgba(0,0,0,0.85)"); g.addColorStop(1, "rgba(0,0,0,1)");
  bctx.globalCompositeOperation = "destination-in"; bctx.fillStyle = g; bctx.fillRect(0, 0, W, H); bctx.globalCompositeOperation = "source-over";
  ctx.drawImage(blurC, 0, 0);
  // warmes Licht + Vignette
  ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = o.tint || "rgba(255,200,140,0.22)"; ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, 520, W / 2, H / 2, 1250); v.addColorStop(0, "rgba(20,14,10,0)"); v.addColorStop(1, `rgba(20,14,10,${o.vig ?? 0.25})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
// Riss im „Kamera-Glas“
function crack(t, a, cx = 640, cy = 760) { if (a <= 0) return; screen(); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "rgba(235,250,250,0.85)"; ctx.lineCap = "round";
  for (let k = 0; k < 14; k++) { let x = cx, y = cy, ang = k / 14 * 6.283 + hash(k, 1, 3) * 0.4; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x, y); for (let s = 0; s < 6; s++) { ang += (hash(k, s, 4) - 0.5) * 0.6; const L = 50 + hash(k, s, 5) * 90; x += Math.cos(ang) * L; y += Math.sin(ang) * L; ctx.lineTo(x, y); } ctx.stroke(); }
  for (let r = 0; r < 2; r++) { ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k <= 14; k++) { const ang = k / 14 * 6.283, R = 70 + r * 90 + hash(k, r, 6) * 30; const x = cx + Math.cos(ang) * R, y = cy + Math.sin(ang) * R; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.restore(); }
// HUD
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
function hud(t) {
  if (t < T.s1 + 0.2 || t > T.s15) return;
  let lab, val, red = false;
  if (t < T.s2) { lab = "BIS ZUM LAND"; val = "500 km"; }
  else if (t < T.s4) { lab = "MEERESTIEFE"; val = fmt(5100 + Math.sin(t * 2) * 30 + (t - T.s2) * 4) + " m"; }
  else if (t < T.s7) { lab = "TSUNAMI · ENTFERNUNG"; val = fmt(lerp(780, 95, ramp(t, T.s4, T.s7))) + " km"; }
  else if (t < T.hit) { lab = "EINSCHLAG IN"; const r = Math.max(0, T.hit - t); val = "00:" + String(Math.floor(r)).padStart(2, "0") + "," + Math.floor((r % 1) * 10); red = true; }
  else { lab = "EINSCHLAG IN"; val = "00:00,0"; red = true; }
  screen(); ctx.save(); ctx.translate(540, 230); if (lab === "EINSCHLAG IN" && T.hit - t < 5) { const p = 1 + 0.08 * Math.max(0, Math.sin((T.hit - t) * Math.PI * 2)); ctx.scale(p, p); }
  const w = Math.max(420, val.length * 50 + 100); rrect(-w / 2, -95, w, 190, 30, "#14080aD8", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 92, { font: "Nunito", weight: "900", fill: red ? "#ff5a4a" : "#ffe14a" });
  ctx.restore();
}
// Wellen-Höhe und -Entfernung über die Zeit
function waveH(t) { if (t < T.s7) return 0; if (t < T.h100) return lerp(40, 100, ramp(t, T.s7, T.h100)); if (t < T.h200) return lerp(100, 200, eio(ramp(t, T.h100, T.h200))); if (t < T.h300) return lerp(200, 300, eio(ramp(t, T.h200, T.h300))); return lerp(300, 420, ramp(t, T.h300, T.hit)); }
function waveX(t) { if (t < T.s7) return 99999; const A = [[T.s7, 3500], [T.s9, 2200], [T.s12, 750], [T.s14, 560], [T.hit, 240]]; let i = 0; while (i < A.length - 2 && t > A[i + 1][0]) i++; const u = clamp((t - A[i][0]) / (A[i + 1][0] - A[i][0])); return Math.exp(lerp(Math.log(A[i][1]), Math.log(A[i + 1][1]), u)); }
// ===== Video 18: Kamera (Ich-Perspektive) + Szenen-Update =====
let BLACK = 0, RED = 0, WHITE = 0, GREY = 0;
// Keyframes: [t, x, z, yaw, pitch, fov] – yaw 0 = Blick nach vorn (-z), +π/2 = zur Seite, von der die Welle kommt
const KF = () => [
  [0, 1, 34, 0.0, 0.02, 62], [T.s1, 1, 26, 0.05, 0.0, 62],
  [T.s2 - 0.3, 6, 22, 1.25, -0.05, 62], [T.n1 - 0.4, 13, 20, 1.5, -0.22, 60],
  [T.arsch - 0.6, 8, 14, -0.55, -0.08, 58], [T.s3 - 0.3, 8, 13, -0.6, -0.1, 58],
  [T.s3 + 0.6, 7, 10, -0.3, 0.42, 52], [T.s4 - 0.3, 7, 9, -0.27, 0.36, 52],
  [T.s4 + 0.6, 10, 6, 1.45, 0.02, 60], [T.s5 + 0.3, 11, 4, 1.3, 0.3, 60], [T.s6, 11, 2, 1.15, 0.2, 60],
  [T.s6 + 0.8, 3, 0, 0.15, 0.0, 62], [T.s7 - 0.2, 3, -6, 0.3, 0.0, 62],
  [T.s7 + 0.5, 8, -8, 1.5, 0.05, 55], [T.s8 + 1.0, 11, -9, 1.55, 0.06, 44], [T.s9, 12, -10, 1.55, 0.08, 52], [T.s10 - 0.2, 12.5, -10, 1.55, 0.22, 62],
  [T.s10 + 0.5, 9, -12, -0.4, 0.0, 64], [T.n2 + 0.5, 6, -16, -0.9, -0.05, 62], [T.s11, 5, -20, -0.5, 0.05, 62],
  [T.s12 - 0.2, 6, -22, 0.8, 0.2, 64], [T.s12 + 0.6, 7, -22, 1.45, 0.62, 80], [T.n3, 7, -22, 1.3, 0.55, 80], [T.n3 + 1.0, 6, -24, 0.4, 0.1, 66],
  [T.s13, 4, -28, 0.0, 0.0, 66], [T.s13 + 1.6, 1, -40, -0.1, 0.0, 66], [T.s14, 0, -44, 2.2, 0.6, 80], [T.hit, 0, -45, 1.75, 0.85, 82]];
function camAt(t) { const K = KF(); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1]; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => lerp(v, B[k], u)); }
const walking = (t) => (t < T.s1 ? 1 : t > T.s6 + 0.8 && t < T.s7 - 0.2 ? 1 : 0), running = (t) => (t > T.s10 + 0.5 && t < T.s11 ? 0.6 : t > T.s13 && t < T.s14 + 0.3 ? 1 : 0);
function setupCamera(t) {
  const [, x, z, yaw, pitch, fov] = camAt(t), w = walking(t), r = running(t);
  const bob = w * Math.sin(t * 9) * 0.05 + r * Math.sin(t * 15) * 0.12, sway = w * Math.sin(t * 4.5) * 0.012 + r * Math.sin(t * 7.5) * 0.04;
  const heel = t > T.s11 && t < T.n3 ? Math.sin((t - T.s11) * 2.2) * 0.06 : 0, quake = t > T.s12 ? 0.004 * Math.sin(t * 37) * (1 + 2 * ramp(t, T.s13, T.hit)) : 0;
  CAM.position.set(x, 1.65 + bob, z); CAM.fov = fov; CAM.updateProjectionMatrix();
  CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + quake, -yaw, sway + heel + Math.sin(t * 0.5) * 0.006);
  return { x, z };
}
// ---------- Szene pro Zeitpunkt ----------
const _v = V3(0, 0, 0);
function updateScene(t, cp) {
  const under = t >= T.hit;
  updateSea(t); SEAM.position.x = Math.round(cp.x / 34) * 34; SEAM.position.z = Math.round(cp.z / 34) * 34;
  // Licht (Schatten der Welle)
  const shade = Math.max(ramp(t, T.n3 - 0.2, T.n3 + 1.2), 0.5 * ramp(t, T.s12, T.n3));
  SUNL.position.copy(V3(cp.x, 0, cp.z).addScaledVector(SUNDIR, 150)); SUNL.target.position.set(cp.x, 0, cp.z);
  SUNL.intensity = lerp(2.8, 0.6, shade); HEMI.intensity = lerp(1.0, 0.7, shade); skyU.dark.value = 0.35 * shade; R3.toneMappingExposure = lerp(1.05, 0.9, shade);
  // Möwen
  for (const g of GULLS) { const d = g.userData, a = d.o + t * d.s; g.position.set(d.cx + Math.cos(a) * d.r, d.h + Math.sin(t * 0.7 + d.o) * 1.5, d.cz + Math.sin(a) * d.r); g.rotation.y = -a; const f = Math.sin(t * 7 + d.o) * 0.5; d.wl.rotation.z = f; d.wr.rotation.z = -f; g.visible = !under && t < T.s12; }
  // Flugzeug
  PLANE.visible = t > T.s5 - 0.6 && t < T.s6 + 1.2; if (PLANE.visible) { const u = ramp(t, T.s5 - 0.6, T.s6 + 1.2); PLANE.position.set(1700, 650, lerp(2600, -2600, u)); PLANE.rotation.y = Math.PI / 2; }
  // Menschen
  const panic = t > T.s10 + 0.3;
  for (const p of PEOPLE) { let mode = p.mode, x = p.x, z = p.z;
    if (panic) { const tt = t - T.s10 - 0.3; mode = "run"; if (p.mode === "lie") { x = p.x - 1.2; } z = p.z - tt * 5.2 * p.sp; x += -Math.sign(p.x || 1) * Math.min(4, tt * 1.2); p.g.rotation.y = Math.PI; }
    else if (mode === "walk") { z = -110 + ((p.z + 110 + p.dir * t * 1.3 * p.sp) % 160 + 160) % 160; }
    posePerson(p, t, mode); p.mouth.scale.y = panic ? 4 : 1; if (panic) p.g.rotation.y = Math.PI; else if (mode === "walk") p.g.rotation.y = p.dir > 0 ? 0 : Math.PI;
    p.g.position.x = x; p.g.position.z = z; p.g.visible = !under && z > -140; }
  // Arschbombe
  { const a = T.arsch - 0.45, b = T.arsch + 0.15; BOMBER.g.visible = t < b && !under;
    if (t < a) { posePerson(BOMBER, t, "stand"); BOMBER.g.position.set(-3.6, 0.25, -12); BOMBER.g.rotation.y = -Math.PI / 2; }
    else if (t < b) { const u = (t - a) / (b - a); BOMBER.g.position.set(lerp(-3.6, -9, u), 0.25 + Math.sin(u * Math.PI) * 2.6 - u * 1.2, lerp(-12, -13, u)); BOMBER.legs.forEach((l) => (l.rotation.x = -1.6)); BOMBER.arms.forEach((l) => (l.rotation.x = -1.2)); BOMBER.g.rotation.set(0.4 * u, -Math.PI / 2, 0); }
    SPL.visible = t > b && t < b + 1.4 && !under; if (SPL.visible) { const dt = t - b; for (let i = 0; i < 60; i++) { const ang = rnd(i, 1) * 6.28, v = 1 + rnd(i, 2) * 2.4, vy = 3 + rnd(i, 3) * 5; _p.set(-9 + Math.cos(ang) * v * dt, 0.2 + vy * dt - 4.9 * dt * dt, -13 + Math.sin(ang) * v * dt); _s.setScalar(Math.max(0, (0.6 + rnd(i, 4)) * (1 - dt / 1.4))); _m4.compose(_p, _q, _s); SPL.setMatrixAt(i, _m4); } _s.set(1, 1, 1); SPL.instanceMatrix.needsUpdate = true; } }
  // Buffet-Typ mit Teller
  { const a = T.n2 - 0.4, b = T.n2 + 2.8; PLATE.g.visible = false; if (PLATE.g.visible) { const u = (t - a) / (b - a); posePerson(PLATE, t, "run"); PLATE.arms.forEach((l) => (l.rotation.x = -1.3)); PLATE.g.position.set(lerp(6, -7, u), PLATE.g.position.y, lerp(-27, -17, u)); PLATE.g.rotation.y = Math.atan2(-13, 10); } }
  // Welle
  const hw = under ? 0 : waveH(t), xw = waveX(t); updateWave(t, xw, hw, 0.15 + 0.85 * ramp(t, T.s9, T.s14));
  SHIP.position.y = t > T.s12 && !under ? Math.sin(t * 1.4) * 0.6 * ramp(t, T.s12, T.hit) : 0;
  // Unterwasser
  SKY.visible = SEAM.visible = SEAFAR.visible = CLOUDS.visible = !under; BUB.visible = under;
  for (const d of DEB) d.visible = under;
  if (under) { const u = t - T.hit; SC.fog = UNDERFOG; SC.background = UCOL; HEMI.intensity = 0.9; HEMI.color.set("#9fe8e0"); SUNL.intensity = 0.6;
    CAM.position.set(0, -2 - u * 0.6, -45); CAM.rotation.set(0.25 + Math.sin(u * 0.8) * 0.15, -1.75 + u * 0.12, Math.sin(u * 0.6) * 0.25); CAM.fov = 70; CAM.updateProjectionMatrix();
    for (let i = 0; i < 220; i++) { const y = -10 + ((rnd(i, 3) * 14 + u * (1.2 + rnd(i, 4) * 2.5)) % 14); _p.set(CAM.position.x + (rnd(i, 1) - 0.5) * 16 + Math.sin(u * 2 + i) * 0.2, CAM.position.y + y, CAM.position.z + (rnd(i, 2) - 0.5) * 16); _s.setScalar(0.03 + rnd(i, 5) * 0.12); _m4.compose(_p, _q, _s); BUB.setMatrixAt(i, _m4); } _s.set(1, 1, 1); BUB.instanceMatrix.needsUpdate = true;
    DEB.forEach((d, i) => { d.position.set(CAM.position.x + 5 * Math.cos(i * 1.3) + Math.sin(u * 0.5 + i) * 1.5, CAM.position.y + (rnd(i, 7) - 0.5) * 8 + u * (0.3 - rnd(i, 8) * 0.6), CAM.position.z + 5 * Math.sin(i * 1.3) - 3); d.rotation.set(u * (0.5 + rnd(i, 9)), u * 0.7 + i, u * 0.3); }); }
  else { SC.fog = SC_FOG; SC.background = null; HEMI.color.set("#cfe2ff"); }
}
const UNDERFOG = new THREE.Fog("#0e4f55", 1, 45), UCOL = new THREE.Color("#0e4f55");
// ---------- Rendern ----------
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; RED = 0; BLACK = 0; GREY = 0; WHITE = 0;
  const cp = setupCamera(t); updateScene(t, cp); CAM.updateMatrixWorld(true);
  const src = render3D();
  const under = t >= T.hit;
  composite(src, under ? { tint: "rgba(60,200,190,0.25)", vig: 0.6, blur: 6 } : {});
  if (t > T.hit - 0.05 && t < T.hit + 0.5) WHITE = 0.9 * (1 - clamp((t - T.hit) / 0.5));
  if (under) crack(t, ramp(t, T.hit + 0.9, T.hit + 1.0));
  if (t > T.s15 - 0.3) BLACK = 0.55 * ramp(t, T.s15 - 0.3, T.s15 + 0.6);
  screen();
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  hud(t);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov, n: SC.children.length, sky: SKY.visible, ship: SHIP.position.toArray() });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
