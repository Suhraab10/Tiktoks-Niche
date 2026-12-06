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
// ===== Video 20: Low-Poly-3D (Three.js) – Nie wieder duschen: Zimmer, Bad mit Spiegel, Dachparty =====
import * as THREE from "./lib/three.module.min.js";
await document.fonts.load("900 40px Nunito");
const glc = document.createElement("canvas"); glc.width = 1080; glc.height = 1920;
const R3 = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
R3.setPixelRatio(1); R3.setSize(1080, 1920, false); R3.toneMapping = THREE.ACESFilmicToneMapping; R3.toneMappingExposure = 1.2; R3.outputColorSpace = THREE.SRGBColorSpace;
R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
const SC = new THREE.Scene();
const CAM = new THREE.PerspectiveCamera(62, 1080 / 1920, 0.05, 20000); SC.add(CAM);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (i, s = 1) => { let h = Math.imul(i * 374761393 + s * 668265263, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const MC = new Map();
function MAT(col, o = {}) { const k = col + JSON.stringify(o); if (!MC.has(k)) MC.set(k, new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, metalness: 0, flatShading: true, ...o })); return MC.get(k); }
const EMI = (col, k = 1) => MAT(col, { emissive: col, emissiveIntensity: k });
function BOX(w, h, d, m, x = 0, y = 0, z = 0, par) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; if (par) par.add(o); return o; }
function ctex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.c = c; return t; }
function redraw(tex, draw) { const c = tex.userData.c; draw(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; }
const PLANE = (w, h, m, par, x = 0, y = 0, z = 0, ry = 0, rx = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; if (par) par.add(o); return o; };
// ---------- Licht ----------
const HEMI = new THREE.HemisphereLight("#cfe2ff", "#a07a58", 1.0); SC.add(HEMI);
const SUNL = new THREE.DirectionalLight("#ffe0b0", 2.0); SUNL.castShadow = true; SUNL.shadow.mapSize.set(2048, 2048);
Object.assign(SUNL.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 300 }); SUNL.shadow.bias = -0.0006; SUNL.shadow.normalBias = 0.03; SC.add(SUNL); SC.add(SUNL.target);
// ---------- Himmel ----------
const skyU = { top: { value: new THREE.Color("#0b1433") }, hor: { value: new THREE.Color("#6a4a8a") }, dark: { value: 0 } };
const SKY = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: "uniform vec3 top, hor; uniform float dark; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.); vec3 c = mix(hor, top, pow(h, 0.5)); c *= 1. - dark; gl_FragColor = vec4(c, 1.); }" }));
SC.add(SKY);
const STARS = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 4, 3), new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }), 260);
{ const m = new THREE.Matrix4(); for (let i = 0; i < 260; i++) { const a = rnd(i, 1) * 6.283, e = 0.12 + rnd(i, 2) * 1.3; m.compose(V3(Math.cos(a) * Math.cos(e) * 8000, Math.sin(e) * 8000, Math.sin(a) * Math.cos(e) * 8000), new THREE.Quaternion(), V3(1, 1, 1).multiplyScalar(6 + rnd(i, 3) * 10)); STARS.setMatrixAt(i, m); } }
SC.add(STARS);
const FOG = new THREE.Fog("#2a2450", 120, 1600); SC.fog = FOG;
// ---------- Skyline (Fenster-Textur) ----------
function skyTex(night) { return ctex(256, 512, (c, w, h) => { c.fillStyle = night ? "#1c2238" : "#a9b6c6"; c.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 18) for (let x = 6; x < w; x += 14) { const on = night ? rnd(x * 31 + y, 5) < 0.42 : rnd(x * 31 + y, 5) < 0.9; c.fillStyle = night ? (on ? (rnd(x + y, 6) < 0.7 ? "#ffd58a" : "#bfe2ff") : "#141a2c") : on ? "#7e93ab" : "#c8d2de"; c.fillRect(x, y, 8, 10); } }); }
const TEXN = skyTex(true), TEXD = skyTex(false); TEXN.wrapS = TEXN.wrapT = TEXD.wrapS = TEXD.wrapT = THREE.RepeatWrapping;
function skyline(par, cx, cz, r0, r1, n, night, seed) { const g = new THREE.Group(); g.position.set(cx, 0, cz); par.add(g);
  for (let i = 0; i < n; i++) { const a = -Math.PI * 0.95 + (i / n) * Math.PI * 0.9 + rnd(i, seed) * 0.03, d = r0 + rnd(i, seed + 1) * (r1 - r0), hh = 60 + Math.pow(rnd(i, seed + 2), 2) * 320, ww = 30 + rnd(i, seed + 3) * 50;
    const t = (night ? TEXN : TEXD).clone(); t.needsUpdate = true; t.repeat.set(ww / 70, hh / 140);
    const b = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, ww), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, emissive: night ? "#ffffff" : "#000000", emissiveMap: night ? t : null, emissiveIntensity: night ? 0.55 : 0 }));
    b.position.set(Math.cos(a) * d, hh / 2 - 4, Math.sin(a) * d); g.add(b); if (rnd(i, seed + 4) < 0.2 && night) { const l = new THREE.Mesh(new THREE.SphereGeometry(1.4, 6, 4), new THREE.MeshBasicMaterial({ color: "#ff3030" })); l.position.set(b.position.x, hh - 2, b.position.z); g.add(l); } }
  return g; }
// ---------- Menschen (Low-Poly mit einfachem Gesicht) ----------
const SKINS = ["#f2c9a8", "#e3b08a", "#c98f68", "#a8714a", "#7a4e33", "#f6d6be"], CLO = ["#d94a3a", "#2e7fc2", "#2aa36b", "#e6b23a", "#8a5ab0", "#f4f2ee", "#e86a9a", "#2b8a80", "#f08a3a", "#1d1d24"], PANTS = ["#2a3a5a", "#3a3a40", "#c8b89a", "#4a6a8a", "#5a4a3a"], HAIR = ["#2a1d18", "#6b3b22", "#c4562a", "#d8a85a", "#8a8580"];
function person(i, o = {}) { const g = new THREE.Group(), sk = MAT(o.skin || SKINS[i % 6]), top = MAT(o.top || CLO[Math.floor(rnd(i, 2) * 10)]), pa = MAT(o.pants || PANTS[Math.floor(rnd(i, 3) * 5)]), hc = MAT(o.hair || HAIR[Math.floor(rnd(i, 4) * 5)]);
  const legs = [-0.11, 0.11].map((x) => { const p = new THREE.Group(); p.position.set(x, 0.85, 0); BOX(0.17, 0.85, 0.2, pa, 0, -0.42, 0, p); g.add(p); return p; });
  BOX(0.48, 0.62, 0.26, top, 0, 1.16, 0, g); if (o.coat) { BOX(0.52, 0.95, 0.3, MAT("#f4f6f8"), 0, 1.0, 0, g); BOX(0.08, 0.3, 0.02, MAT("#3a4a5a"), 0.12, 1.25, 0.16, g); }
  const arms = [-0.31, 0.31].map((x) => { const p = new THREE.Group(); p.position.set(x, 1.42, 0); BOX(0.13, 0.42, 0.14, o.coat ? MAT("#f4f6f8") : top, 0, -0.2, 0, p); BOX(0.12, 0.2, 0.13, sk, 0, -0.5, 0, p); g.add(p); return p; });
  const head = new THREE.Group(); head.position.set(0, 1.66, 0); g.add(head);
  BOX(0.3, 0.3, 0.3, sk, 0, 0, 0, head);
  const eyes = []; for (const ex of [-0.07, 0.07]) { const e = new THREE.Group(); e.position.set(ex, 0.04, 0.152); head.add(e); BOX(0.08, 0.08, 0.02, MAT("#ffffff"), 0, 0, 0, e); BOX(0.04, 0.05, 0.02, MAT("#1a1414"), 0, -0.005, 0.011, e); eyes.push(e); BOX(0.09, 0.02, 0.02, hc, ex, 0.11, 0.155, head); }
  const mouth = BOX(0.1, 0.025, 0.02, MAT("#6a2a2a"), 0, -0.08, 0.152, head);
  BOX(0.32, 0.1, 0.32, hc, 0, 0.18, 0, head); BOX(0.32, 0.18, 0.06, hc, 0, 0.06, -0.14, head);
  if (o.bun) BOX(0.14, 0.14, 0.14, hc, 0, 0.28, -0.06, head);
  if (o.long) BOX(0.34, 0.36, 0.08, hc, 0, -0.08, -0.15, head);
  if (o.beard) { BOX(0.31, 0.12, 0.04, hc, 0, -0.1, 0.145, head); BOX(0.31, 0.06, 0.04, hc, 0, -0.17, 0.14, head); }
  const tears = []; if (o.tears) for (const ex of [-0.07, 0.07]) { const tr = BOX(0.025, 0.08, 0.01, MAT("#9fd8ff", { emissive: "#6ab8ff", emissiveIntensity: 0.6 }), ex, -0.04, 0.162, head); tr.visible = false; tears.push(tr); }
  return { g, legs, arms, head, eyes, mouth, tears, i }; }
function posePerson(p, t, mode, k = 1) {
  const g = p.g; g.rotation.x = g.rotation.z = 0; p.legs.forEach((l) => l.rotation.set(0, 0, 0)); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0);
  const ph = t * 6 + p.i * 1.7;
  if (mode === "dance") { const b = Math.abs(Math.sin(ph * 0.7)); g.position.y = b * 0.12; p.arms[0].rotation.x = -2.6 - Math.sin(ph) * 0.4; p.arms[1].rotation.x = -2.6 + Math.sin(ph) * 0.4; p.arms[0].rotation.z = -0.3; p.arms[1].rotation.z = 0.3; p.legs[0].rotation.x = b * 0.3; p.head.rotation.x = Math.sin(ph * 0.7) * 0.15; return; }
  if (mode === "swim") { g.position.y = -1.25 + Math.sin(ph * 0.5) * 0.05; p.arms[0].rotation.x = -1.4 + Math.sin(ph) * 0.6; p.arms[1].rotation.x = -1.4 - Math.sin(ph) * 0.6; return; }
  if (mode === "walk" || mode === "run") { const f = mode === "run" ? 1.8 : 1, a = Math.sin(ph * f) * (mode === "run" ? 0.9 : 0.45) * k; p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; g.position.y = Math.abs(Math.cos(ph * f)) * 0.05; return; }
  if (mode === "sit") { p.legs.forEach((l) => (l.rotation.x = -1.5)); g.position.y = -0.4; return; }
  g.position.y = 0; p.arms[0].rotation.z = -0.08 + Math.sin(t * 1.3 + p.i) * 0.04; p.arms[1].rotation.z = 0.08;
}
// ==================== SET 1: Dachparty (Nacht) ====================
const ROOF = new THREE.Group(); SC.add(ROOF);
{ const tile = ctex(256, 256, (c, w, h) => { c.fillStyle = "#cfc6b6"; c.fillRect(0, 0, w, h); c.fillStyle = "#b8ae9c"; for (let k = 0; k < w; k += 64) { c.fillRect(k, 0, 2, h); c.fillRect(0, k, w, 2); } }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(16, 16);
  const fm = new THREE.MeshStandardMaterial({ map: tile, roughness: 0.7 }); PLANE(70, 32, fm, ROOF, 0, 0, 13, 0, -Math.PI / 2); PLANE(70, 20, fm, ROOF, 0, 0, -31, 0, -Math.PI / 2); PLANE(31, 18, fm, ROOF, -19.5, 0, -12, 0, -Math.PI / 2); PLANE(31, 18, fm, ROOF, 19.5, 0, -12, 0, -Math.PI / 2);
  PLANE(8, 18, MAT("#2a8aa8"), ROOF, 0, -1.8, -12, 0, -Math.PI / 2); BOX(0.1, 1.8, 18, MAT("#3ab8d0"), -4, -0.9, -12, ROOF); BOX(0.1, 1.8, 18, MAT("#3ab8d0"), 4, -0.9, -12, ROOF); }
// Pool (Wasser leicht unter dem Rand)
const POOLW = PLANE(8, 18, new THREE.MeshStandardMaterial({ color: "#2fd2e6", roughness: 0.1, emissive: "#18a8c8", emissiveIntensity: 0.45, flatShading: true }), ROOF, 0, -0.25, -12, 0, -Math.PI / 2);
{ const pg = POOLW.geometry; const n = pg.attributes.position.count; POOLW.userData.n = n; }
BOX(9, 0.18, 0.5, MAT("#f2efe8"), 0, 0.02, -2.75, ROOF); BOX(9, 0.18, 0.5, MAT("#f2efe8"), 0, 0.02, -21.25, ROOF); BOX(0.5, 0.18, 19, MAT("#f2efe8"), -4.25, 0.02, -12, ROOF); BOX(0.5, 0.18, 19, MAT("#f2efe8"), 4.25, 0.02, -12, ROOF);
BOX(8, 1.6, 0.1, MAT("#3ab8d0"), 0, -1, -3.0, ROOF); BOX(8, 1.6, 0.1, MAT("#3ab8d0"), 0, -1, -21, ROOF);
// Pool-Licht von unten
const POOLLIGHT = new THREE.PointLight("#3ad6ff", 18, 30, 1.6); const GROUNDL = new THREE.PointLight("#ffd8b0", 0, 8, 1.4); GROUNDL.position.set(0.3, 2.6, -1.4); ROOF.add(GROUNDL); POOLLIGHT.position.set(0, 0.5, -12); ROOF.add(POOLLIGHT);
// Flamingo + Ring
{ const fl = new THREE.Group(); fl.position.set(2, -0.15, -9); const r = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.25, 6, 14), MAT("#ff7ab8")); r.rotation.x = Math.PI / 2; fl.add(r); BOX(0.18, 1.0, 0.18, MAT("#ff7ab8"), 0.5, 0.5, 0, fl); BOX(0.4, 0.2, 0.2, MAT("#ff7ab8"), 0.65, 1.0, 0, fl); ROOF.add(fl); ROOF.userData.fl = fl;
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.2, 6, 14), MAT("#ffe14a")); r2.rotation.x = Math.PI / 2; r2.position.set(-2, -0.15, -15); ROOF.add(r2); }
// Palmen
function palm(par, x, z, h, s) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); let px = 0, py = 0; for (let k = 0; k < 7; k++) { const sg = BOX(0.32 - k * 0.02, h / 7, 0.32 - k * 0.02, MAT(k % 2 ? "#7a5a3a" : "#8a6a48"), px, py + h / 14, 0, g); sg.rotation.z = -k * 0.03; px += Math.sin(k * 0.03) * h / 7 * 0.5; py += h / 7; }
  for (let k = 0; k < 8; k++) { const l = new THREE.Group(); l.position.set(px, py, 0); l.rotation.y = k / 8 * 6.283 + s; const lf = BOX(2.6, 0.04, 0.5, MAT(k % 2 ? "#2f7a46" : "#3a8a52"), 1.3, -0.3, 0, l); lf.rotation.z = -0.35; g.add(l); } return g; }
[[-8, -6, 7], [8, -8, 8], [-9, -18, 6.5], [9, -20, 7.5], [-7, 2, 6], [7.5, 1, 6.8]].forEach(([x, z, h], i) => palm(ROOF, x, z, h, i));
// Lichterketten
const BULBS = []; { const m = new THREE.MeshBasicMaterial({ color: "#ffe0a0" }); const lines = [[[-9, 5, -4], [9, 5, -4]], [[-9, 5.2, -12], [9, 5.2, -12]], [[-9, 5, -20], [9, 5, -20]], [[-8, 5.5, -4], [-8, 5.5, -22]], [[8, 5.5, -4], [8, 5.5, -22]]];
  lines.forEach(([a, b], li) => { for (let k = 0; k <= 24; k++) { const u = k / 24, s = Math.sin(u * Math.PI); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), m); bl.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - s * 0.8, lerp(a[2], b[2], u)); ROOF.add(bl); BULBS.push(bl); } });
  for (const [x, z] of [[-9, -4], [9, -4], [-9, -12], [9, -12], [-9, -20], [9, -20]]) BOX(0.12, 5.6, 0.12, MAT("#3a3a44"), x, 2.8, z, ROOF);
  for (const [x, z] of [[-4, -8], [4, -16], [0, -4]]) { const l = new THREE.PointLight("#ffc880", 14, 16, 1.6); l.position.set(x, 4.5, z); ROOF.add(l); } }
// DJ-Pult + Laser + Lounge
{ BOX(3, 1.1, 1, MAT("#1a1a22"), 0, 0.55, -24, ROOF); BOX(3.1, 0.12, 1.1, EMI("#ff3aa0", 1.6), 0, 1.12, -24, ROOF); BOX(4, 3, 0.2, EMI("#ff5ab4", 0.6), 0, 2.4, -25.2, ROOF); }
const LASERS = []; for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 60, 0.08), new THREE.MeshBasicMaterial({ color: k % 2 ? "#7a6aff" : "#ff5ab4", transparent: true, opacity: 0.55, fog: false })); l.geometry.translate(0, 30, 0); l.position.set(-1.5 + k, 1.2, -24.5); ROOF.add(l); LASERS.push(l); }
for (let k = 0; k < 6; k++) { const x = k < 3 ? -6.5 : 6.5, z = -6 - (k % 3) * 5; BOX(0.9, 0.35, 1.9, MAT("#f2efe8"), x, 0.3, z, ROOF); BOX(0.85, 0.12, 1.3, MAT(k % 2 ? "#2c4b8c" : "#e86a9a"), x, 0.53, z + 0.2, ROOF); }
// Partyvolk
const CROWD = []; for (let i = 0; i < 46; i++) { const p = person(i + 10); let x, z, mode;
  if (i < 9) { x = -3 + rnd(i, 1) * 6; z = -5 - rnd(i, 2) * 14; mode = "swim"; } else { const side = i % 2 ? 1 : -1; x = side * (5.2 + rnd(i, 3) * 3.5); z = -3 - rnd(i, 4) * 20; mode = rnd(i, 5) < 0.75 ? "dance" : "stand"; if (i > 38) { x = -4 + rnd(i, 6) * 8; z = -22.5 - rnd(i, 7) * 1.2; mode = "dance"; } }
  p.g.position.set(x, 0, z); p.g.rotation.y = Math.atan2(-x, 4 - z) + (rnd(i, 8) - 0.5); p.mode = mode; ROOF.add(p.g); CROWD.push(p); }
POOLW.material.side = THREE.DoubleSide;
// ---------- Hilfen: Gestank-Wolken, Fliegen, Dreck ----------
const FUMES = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ color: "#9adf3a", transparent: true, opacity: 0.2, depthWrite: false, fog: false }), 90); FUMES.frustumCulled = false; SC.add(FUMES);
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V3(1, 1, 1), _p = V3(), _e = new THREE.Euler();
// srcs: [[x,y,z,stärke,radius]] in Weltkoordinaten
function fumes(t, srcs, col = "#9adf3a") { FUMES.material.color.set(col); let k = 0; for (const [x, y, z, a, r] of srcs) { const n = Math.round(30 * a); for (let i = 0; i < n && k < 90; i++, k++) { const u = (t * (0.25 + rnd(i, 3) * 0.2) + rnd(i, 4)) % 1;
  _p.set(x + (rnd(i, 1) - 0.5) * r + Math.sin(t * 1.3 + i) * 0.1 * r, y + u * r * 1.4, z + (rnd(i, 2) - 0.5) * r + Math.cos(t * 1.1 + i) * 0.1 * r); _s.setScalar(r * (0.12 + u * 0.3) * Math.sin(u * Math.PI)); _q.identity(); _m4.compose(_p, _q, _s); FUMES.setMatrixAt(k, _m4); } }
  for (; k < 90; k++) { _m4.makeScale(0, 0, 0); FUMES.setMatrixAt(k, _m4); } FUMES.instanceMatrix.needsUpdate = true; }
const FLIES = []; for (let i = 0; i < 8; i++) { const g = new THREE.Group(); BOX(0.03, 0.025, 0.045, MAT("#111"), 0, 0, 0, g); const wl = BOX(0.04, 0.004, 0.025, MAT("#dfe8ee", { transparent: true, opacity: 0.7 }), -0.025, 0.012, 0, g), wr = BOX(0.04, 0.004, 0.025, MAT("#dfe8ee", { transparent: true, opacity: 0.7 }), 0.025, 0.012, 0, g); g.userData = { wl, wr }; g.visible = false; SC.add(g); FLIES.push(g); }
function flies(t, c, n, r = 0.45) { FLIES.forEach((f, i) => { f.visible = i < n; if (!f.visible) return; const a = t * (2 + rnd(i, 1) * 2) * (i % 2 ? 1 : -1) + i, rr = r * (0.6 + rnd(i, 2) * 0.6);
  f.position.set(c.x + Math.cos(a) * rr, c.y + Math.sin(t * 3 + i) * 0.15 * r + (rnd(i, 3) - 0.5) * r * 0.6, c.z + Math.sin(a) * rr); f.rotation.y = -a; const fl = Math.sin(t * 90 + i) * 0.6; f.userData.wl.rotation.z = fl; f.userData.wr.rotation.z = -fl; }); }
// Dreck-Flecken (Krusten) + Pilz-Punkte auf einer Figur
function dirtify(p, seed) { const crust = [], fung = []; const add = (par, n, w, h, z0, list, col, s) => { for (let i = 0; i < n; i++) { const b = BOX(w * (0.5 + rnd(i, s) * 0.8), h * (0.5 + rnd(i, s + 1) * 0.8), 0.012, MAT(col), (rnd(i, s + 2) - 0.5) * 0.24, (rnd(i, s + 3) - 0.5) * 0.26, z0, par); b.visible = false; list.push(b); } };
  add(p.head, 6, 0.06, 0.05, 0.156, crust, "#6a4a2a", seed); p.arms.forEach((a, k) => { for (let i = 0; i < 4; i++) { const b = BOX(0.135, 0.05 + rnd(i, seed + k) * 0.05, 0.145, MAT(i % 2 ? "#5a3e22" : "#7a5a34"), 0, -0.45 + rnd(i, seed + 7 + k) * 0.25, 0, a); b.scale.set(1.02, 1, 1.02); b.visible = false; crust.push(b); } });
  add(p.head, 5, 0.025, 0.025, 0.158, fung, "#c8d84a", seed + 30); p.dirt = { crust, fung }; return p; }
function dirtLevel(p, c, f) { p.dirt.crust.forEach((b, i) => (b.visible = i / p.dirt.crust.length < c)); p.dirt.fung.forEach((b, i) => (b.visible = i / p.dirt.fung.length < f)); }
// Hauptfigur (du): oranger Hoodie
const MEOPT = { top: "#f08a3a", pants: "#2a3a5a", hair: "#5a3a22", skin: "#e3b08a" };
// Murat (wie Video 19)
const MUROPT = { top: "#f4f2ee", pants: "#2a3a5a", hair: "#1d1410", skin: "#b07a52", beard: true };
// Hände an der Kamera (Ich-Perspektive)
const HANDS = new THREE.Group(); CAM.add(HANDS); HANDS.visible = false;
const HAND = [-1, 1].map((sd, k) => { const g = new THREE.Group(); g.position.set(sd * 0.17, -0.2, -0.38); HANDS.add(g); BOX(0.1, 0.09, 0.32, MAT(MEOPT.top), 0, 0, 0.22, g); const fa = BOX(0.085, 0.075, 0.26, MAT(MEOPT.skin), 0, 0, -0.06, g); BOX(0.09, 0.04, 0.1, MAT(MEOPT.skin), 0, -0.005, -0.23, g);
  const cr = []; for (let i = 0; i < 6; i++) { const b = BOX(0.03 + rnd(i, k + 3) * 0.035, 0.004, 0.03 + rnd(i, k + 5) * 0.04, MAT(i % 2 ? "#5a3e22" : "#7a5a34"), (rnd(i, k + 1) - 0.5) * 0.06, 0.04, -0.2 + rnd(i, k + 2) * 0.24, g); b.visible = false; cr.push(b); }
  const fg = []; for (let i = 0; i < 5; i++) { const b = BOX(0.014, 0.004, 0.014, MAT("#c8d84a"), (rnd(i, k + 8) - 0.5) * 0.06, 0.041, -0.15 + rnd(i, k + 9) * 0.2, g); b.visible = false; fg.push(b); }
  return { g, cr, fg }; });

// ==================== Party (ROOF): Murat + Mädchen ====================
const MURP = person(3, MUROPT); ROOF.add(MURP.g); const GIRL = person(60, { top: "#e86a9a", pants: "#2a3a5a", hair: "#c4562a", skin: "#f2c9a8", long: true }); ROOF.add(GIRL.g);
const UFOG = new THREE.Fog("#3a6a3a", 0.5, 9);

// ==================== SET 2: Zimmer (x = 1000) ====================
const ROOM = new THREE.Group(); ROOM.position.set(1000, 0, 0); SC.add(ROOM);
{ const wood = ctex(256, 256, (c, w, h) => { c.fillStyle = "#b8895a"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { c.fillStyle = `hsl(30, 40%, ${40 + (y / 32 % 3) * 4}%)`; c.fillRect(0, y + 1, w, 30); c.fillStyle = "#6a4a2a"; c.fillRect(0, y, w, 2); c.fillRect((y * 7) % w, y, 2, 32); } }); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(3, 3);
  PLANE(6, 6, new THREE.MeshStandardMaterial({ map: wood, roughness: 0.7 }), ROOM, 0, 0, 0, 0, -Math.PI / 2); PLANE(6, 6, MAT("#f2f0ea"), ROOM, 0, 2.7, 0, 0, Math.PI / 2);
  const wm = MAT("#a8c4b8"); PLANE(6, 2.7, wm, ROOM, 0, 1.35, 3, Math.PI); PLANE(6, 2.7, wm, ROOM, -3, 1.35, 0, Math.PI / 2); PLANE(6, 2.7, wm, ROOM, 3, 1.35, 0, -Math.PI / 2);
  // Rückwand mit Fenster (x -1.9..-0.3) und Tür (x 1.2..2.2)
  PLANE(1.1, 2.7, wm, ROOM, -2.45, 1.35, -3); PLANE(1.5, 2.7, wm, ROOM, 0.45, 1.35, -3); PLANE(0.8, 2.7, wm, ROOM, 2.6, 1.35, -3); PLANE(1.6, 0.9, wm, ROOM, -1.1, 0.45, -3); PLANE(1.6, 0.5, wm, ROOM, -1.1, 2.45, -3); PLANE(1.0, 0.5, wm, ROOM, 1.7, 2.45, -3);
  for (const [x, y, w, h] of [[-1.1, 0.92, 1.7, 0.08], [-1.1, 2.18, 1.7, 0.08], [-1.9, 1.55, 0.08, 1.3], [-0.3, 1.55, 0.08, 1.3], [-1.1, 1.55, 0.06, 1.3]]) BOX(w, h, 0.12, MAT("#f4f4f0"), x, y, -3, ROOM);
  for (const [x, y, w, h] of [[1.2, 1.1, 0.08, 2.2], [2.2, 1.1, 0.08, 2.2], [1.7, 2.2, 1.08, 0.08]]) BOX(w, h, 0.14, MAT("#f4f4f0"), x, y, -3, ROOM);
  PLANE(1.0, 2.2, MAT("#6a7078"), ROOM, 1.7, 1.1, -4.2); PLANE(1.0, 2.6, MAT("#c8c0b0"), ROOM, 1.7, 1.3, -5.2); PLANE(1.0, 2.6, MAT("#c8c0b0"), ROOM, 1.2, 1.3, -4.1, Math.PI / 2); PLANE(1.0, 2.6, MAT("#c8c0b0"), ROOM, 2.2, 1.3, -4.1, -Math.PI / 2);
  // Bett, Schreibtisch, Poster, Klamottenhaufen
  BOX(1.0, 0.45, 2.1, MAT("#f2efe8"), -2.4, 0.22, 1.6, ROOM); BOX(1.0, 0.12, 1.6, MAT("#3a6aa8"), -2.4, 0.5, 1.85, ROOM); BOX(0.7, 0.14, 0.4, MAT("#f4f4f0"), -2.4, 0.52, 0.75, ROOM);
  BOX(0.7, 0.05, 1.6, MAT("#8a6a4a"), 2.6, 0.75, 1.0, ROOM); for (const z of [0.3, 1.7]) BOX(0.6, 0.73, 0.05, MAT("#6a4e36"), 2.6, 0.37, z, ROOM);
  BOX(0.05, 0.4, 0.65, MAT("#1a1a22"), 2.85, 1.05, 1.0, ROOM); BOX(0.02, 0.34, 0.58, EMI("#3a8aff", 0.6), 2.82, 1.05, 1.0, ROOM);
  const pst = (txt, col, x, y, z, ry) => { const tx = ctex(256, 360, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 54px Nunito"; c.textAlign = "center"; txt.split("|").forEach((s, k) => c.fillText(s, w / 2, 150 + k * 60)); }); PLANE(0.6, 0.84, new THREE.MeshStandardMaterial({ map: tx }), ROOM, x, y, z, ry); };
  pst("GYM|MODE", "#c0392b", -2.98, 1.7, 0.2, Math.PI / 2); pst("NO|PAIN", "#2a3a5a", 2.98, 1.75, -0.6, -Math.PI / 2); pst("HAMBURG", "#2b8a80", -2.98, 1.7, 2.2, Math.PI / 2);
  for (let i = 0; i < 9; i++) BOX(0.3 + rnd(i, 1) * 0.3, 0.06, 0.25 + rnd(i, 2) * 0.2, MAT(CLO[i % 10]), -1.4 + rnd(i, 3) * 0.8, 0.03 + i * 0.04, 2.3 + rnd(i, 4) * 0.4, ROOM).rotation.y = rnd(i, 5) * 3; }
const RSKY = skyline(ROOM, -1, -3, 300, 800, 50, false, 33);
const ROOML = new THREE.PointLight("#fff2dc", 16, 10, 1.4); ROOML.position.set(0, 2.4, 0.5); ROOM.add(ROOML);
const MURR = person(3, MUROPT); ROOM.add(MURR.g); const MOM = person(40, { top: "#e8c8e8", pants: "#4a4a5a", hair: "#2a1d18", skin: "#e3b08a", bun: true }); ROOM.add(MOM.g);
// dein Körper (ohne Kopf) zum Runterschauen auf die Füße
const MEBODY = person(1, MEOPT); MEBODY.head.visible = false; ROOM.add(MEBODY.g); const SOCKS = [-0.13, 0.13].map((x) => BOX(0.18, 0.1, 0.34, MAT("#e8e0a0"), x, 0.05, 0.14, MEBODY.g));

// ==================== SET 3: Bad (x = 2000) ====================
const BATH = new THREE.Group(); BATH.position.set(2000, 0, 0); SC.add(BATH);
const TILE = ctex(256, 256, (c, w, h) => { c.fillStyle = "#e8f0f2"; c.fillRect(0, 0, w, h); c.fillStyle = "#b8c8cc"; for (let k = 0; k < w; k += 64) { c.fillRect(k, 0, 3, h); c.fillRect(0, k, w, 3); } }); TILE.wrapS = TILE.wrapT = THREE.RepeatWrapping; TILE.repeat.set(4, 3);
{ const tm = new THREE.MeshStandardMaterial({ map: TILE, roughness: 0.4 }); const fl = ctex(256, 256, (c, w, h) => { c.fillStyle = "#5a6a78"; c.fillRect(0, 0, w, h); c.fillStyle = "#4a5866"; for (let k = 0; k < w; k += 64) { c.fillRect(k, 0, 3, h); c.fillRect(0, k, w, 3); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(3, 3);
  for (const zz of [0, -3.0]) { PLANE(3, 3, new THREE.MeshStandardMaterial({ map: fl, roughness: 0.5 }), BATH, 0, 0, zz, 0, -Math.PI / 2); PLANE(3, 3, MAT("#f4f6f8"), BATH, 0, 2.6, zz, 0, Math.PI / 2); PLANE(3, 2.6, tm, BATH, -1.5, 1.3, zz, Math.PI / 2); PLANE(3, 2.6, tm, BATH, 1.5, 1.3, zz, -Math.PI / 2); }
  PLANE(3, 2.6, tm, BATH, 0, 1.3, 1.5, Math.PI); PLANE(3, 2.6, tm, BATH, 0, 1.3, -4.5);
  // Spiegelwand bei z = -1.5 mit Loch (Spiegel x -1.05..-0.15, y 1.0..2.1)
  for (const [x, y, w, h] of [[-1.275, 1.3, 0.45, 2.6], [0.675, 1.3, 1.65, 2.6], [-0.6, 0.5, 0.9, 1.0], [-0.6, 2.35, 0.9, 0.5]]) for (const ry of [0, Math.PI]) PLANE(w, h, tm, BATH, x, y, -1.5 + (ry ? -0.01 : 0.01), ry);
  BOX(0.98, 0.05, 0.05, MAT("#c8ccd0"), -0.6, 2.1, -1.49, BATH); BOX(0.98, 0.05, 0.05, MAT("#c8ccd0"), -0.6, 1.0, -1.49, BATH); BOX(0.05, 1.15, 0.05, MAT("#c8ccd0"), -1.07, 1.55, -1.49, BATH); BOX(0.05, 1.15, 0.05, MAT("#c8ccd0"), -0.13, 1.55, -1.49, BATH);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshStandardMaterial({ color: "#dff4ff", transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0.4 })); gl.position.set(-0.6, 1.55, -1.5); BATH.add(gl);
  // Waschbecken (vorne + gespiegelt)
  for (const s of [1, -1]) { BOX(0.7, 0.15, 0.45, MAT("#f8f8f8"), -0.6, 0.85, -1.5 + s * 0.25, BATH); BOX(0.08, 0.2, 0.08, MAT("#c8ccd0"), -0.6, 1.0, -1.5 + s * 0.42, BATH); BOX(0.2, 0.8, 0.2, MAT("#f0f0f0"), -0.6, 0.4, -1.5 + s * 0.2, BATH); }
  // Dusche vorne rechts (x 0.5..1.5, z -1.45..-0.4): Wanne, Brause, Glastür (dreht sich zu)
  BOX(1.0, 0.08, 1.05, MAT("#f4f6f8"), 1.0, 0.04, -0.92, BATH); BOX(0.04, 0.9, 0.04, MAT("#c8ccd0"), 1.4, 1.75, -1.35, BATH); BOX(0.2, 0.03, 0.2, MAT("#c8ccd0"), 1.32, 2.2, -1.28, BATH);
  for (const [x, z, w, d] of [[0.5, -0.92, 0.04, 1.05]]) BOX(w, 2.0, d, MAT("#d8eef4", { transparent: true, opacity: 0.25, roughness: 0.05 }), x, 1.04, z, BATH);
  BATH.userData.door = new THREE.Group(); BATH.userData.door.position.set(0.5, 0, -0.4); BATH.add(BATH.userData.door); BOX(1.0, 2.0, 0.03, MAT("#d8eef4", { transparent: true, opacity: 0.3, roughness: 0.05 }), 0.5, 1.04, 0, BATH.userData.door); BOX(0.04, 0.3, 0.06, MAT("#c8ccd0"), 0.9, 1.1, 0.03, BATH.userData.door); for (const [x, y, w, h] of [[0.02, 1.04, 0.04, 2.0], [0.98, 1.04, 0.04, 2.0], [0.5, 2.03, 1.0, 0.04], [0.5, 0.05, 1.0, 0.04]]) BOX(w, h, 0.05, MAT("#b8c0c8", { metalness: 0.5, roughness: 0.3 }), x, y, 0, BATH.userData.door);
  BOX(0.3, 0.06, 0.15, MAT("#f4c430"), 1.25, 1.2, -1.42, BATH); BOX(0.1, 0.22, 0.08, MAT("#3a8acc"), 1.2, 1.34, -1.42, BATH); }
const BATHL = new THREE.PointLight("#fff8ee", 10, 8, 1.4); BATHL.position.set(-0.3, 2.3, 0); BATH.add(BATHL); const BATHL2 = new THREE.PointLight("#fff8ee", 8, 8, 1.4); BATHL2.position.set(-0.6, 2.3, -3); BATH.add(BATHL2);
// Spiegelbild (du)
const ME = dirtify(person(1, MEOPT), 5); ME.g.position.set(-0.6, 0, -2.3); BATH.add(ME.g);
const SETS = { ROOF, ROOM, BATH };
function showSet(n) { for (const k in SETS) SETS[k].visible = k === n; }
function render3D() { R3.render(SC, CAM); return glc; }
// ===== Video 19: 2D-Nachbearbeitung (Tilt-Shift, Grading, Augenlider) + HUD =====
const blurC = document.createElement("canvas"); blurC.width = W; blurC.height = H; const bctx = blurC.getContext("2d");
const lidC = document.createElement("canvas"); lidC.width = W; lidC.height = H; const lctx = lidC.getContext("2d");
function composite(src, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(src, 0, 0, W, H);
  bctx.globalCompositeOperation = "source-over"; bctx.clearRect(0, 0, W, H); bctx.filter = `blur(${o.blur ?? 9}px)`; bctx.drawImage(src, 0, 0, W, H); bctx.filter = "none";
  if ((o.soft ?? 0) > 0) { ctx.save(); ctx.globalAlpha = o.soft; ctx.drawImage(blurC, 0, 0); ctx.restore(); }
  const g = bctx.createLinearGradient(0, 0, 0, H), a0 = o.mid0 ?? 0.3, a1 = o.mid1 ?? 0.74; g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(a0 - 0.14, "rgba(0,0,0,0.85)"); g.addColorStop(a0, "rgba(0,0,0,0)"); g.addColorStop(a1, "rgba(0,0,0,0)"); g.addColorStop(Math.min(1, a1 + 0.14), "rgba(0,0,0,0.85)"); g.addColorStop(1, "rgba(0,0,0,1)");
  bctx.globalCompositeOperation = "destination-in"; bctx.fillStyle = g; bctx.fillRect(0, 0, W, H); bctx.globalCompositeOperation = "source-over";
  ctx.drawImage(blurC, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = o.tint || "rgba(255,200,140,0.18)"; ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, 480, W / 2, H / 2, 1250); v.addColorStop(0, "rgba(10,8,12,0)"); v.addColorStop(1, `rgba(10,8,12,${o.vig ?? 0.3})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
// Augenlider: open 0 = zu (schwarz), 1 = ganz offen
function lids(open) { if (open >= 0.999) return; screen(); lctx.globalCompositeOperation = "source-over"; lctx.clearRect(0, 0, W, H); lctx.fillStyle = "#000"; lctx.fillRect(0, 0, W, H);
  if (open > 0.005) { lctx.globalCompositeOperation = "destination-out"; lctx.save(); lctx.translate(W / 2, H * 0.48); const ry = Math.max(0.02, open) * 1.25; lctx.scale(1, ry);
    const g = lctx.createRadialGradient(0, 0, 0, 0, 0, 1000); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.72, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); lctx.fillStyle = g; lctx.beginPath(); lctx.arc(0, 0, 1000, 0, 7); lctx.fill(); lctx.restore(); }
  ctx.drawImage(lidC, 0, 0); }
// HUD (oben mittig, wie Video 18)
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(400, val.length * 48 + 110); rrect(-w / 2, -95, w, 190, 30, "#0c0a12D8", { lw: 6 });
  text(lab, 0, -50, 32, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 90, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function hud(t) {
  if (t < T.k1 + 1.0 || t > T.s13 + 0.6) return;
  if (t < T.s1) return hudBox("DIE WETTE", "30 TAGE", "#ffe14a");
  const P = [[T.s1, "TAG 1", 0.04], [T.s4, "TAG 3", 0.22], [T.s5, "WOCHE 1", 0.48], [T.s6, "WOCHE 2", 0.78], [T.s9, "TAG 30", 1.0]];
  let v = P[0][1], t0 = P[0][0], st = 0, i0 = 0; P.forEach(([a, b, c], i) => { if (t >= a) { v = b; t0 = a; st = c; i0 = i; } });
  const prev = i0 ? P[i0 - 1][2] : 0, sv = lerp(prev, st, eout(clamp((t - t0) / 0.8)));
  const pp = 1 + 0.18 * Math.max(0, 1 - (t - t0) / 0.25) * Math.sin(clamp((t - t0) / 0.25) * Math.PI);
  hudBox("OHNE DUSCHE", v, "#ffffff", pp);
  // Gestank-Meter
  screen(); ctx.save(); ctx.translate(540, 370); rrect(-240, -34, 520, 68, 30, "#0c0a12D8", { lw: 5 }); text("GESTANK", -150, 2, 26, { font: "Nunito", weight: "900", fill: "#ffffffc0" });
  const bw = 250, col = sv < 0.4 ? "#7ad84a" : sv < 0.75 ? "#e6c23a" : "#ff5a3a"; ctx.fillStyle = "#ffffff22"; ctx.fillRect(-70, -12, bw, 24); ctx.fillStyle = col; ctx.fillRect(-70, -12, bw * sv, 24);
  text(Math.round(sv * 100) + "%", 222, 2, 24, { font: "Nunito", weight: "900", fill: col }); ctx.restore();
  if (t > T.s7 + 1.0 && t < T.s8) { const u = back(clamp((t - T.s7 - 1.0) / 0.25)); screen(); ctx.save(); ctx.translate(540, 720); ctx.scale(u, u); rrect(-330, -95, 660, 190, 34, "#1a0e06E0", { lw: 6 }); text("DIAGNOSE", 0, -42, 32, { font: "Nunito", weight: "900", fill: "#ffffffb0" }); text("Dermatitis neglecta", 0, 26, 64, { font: "Nunito", weight: "900", fill: "#e6a23a" }); ctx.restore(); }
}
// ===== Video 20: Szenenablauf, Kamera (Ich-Perspektive), Rendern =====
let BLACK = 0, WHITE = 0;
const SCN = () => [[T.s1, "bet"], [T.s2, "shower"], [T.m1, "mirror"], [T.s5, "momdoor"], [T.s6, "feet"], [T.s9, "arms"], [T.s10, "mirror2"], [T.s12, "party"], [1e9, "pool"]];
function sceneAt(t) { const L = SCN(); for (let i = 0; i < L.length; i++) if (t < L[i][0]) return { n: L[i][1], a: i ? L[i - 1][0] : 0, b: L[i][0] }; }
function kf(K, t) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => lerp(v, B[k], u)); }
const E = 1.65;
function camFor(s, t) {
  switch (s.n) {
    case "bet": return kf([[0, 0, E, 0.9, 0.0, -0.08, 58], [T.k1 + 2.2, 0, E, 0.6, 0.05, -0.12, 56], [s.b, 0, E, 0.5, 0.0, -0.18, 56]], t);
    case "shower": return kf([[s.a, -0.3, E, 0.9, 0.6, -0.15, 62], [T.zu + 0.8, -0.2, E, 0.7, 0.62, -0.15, 62], [s.b, -0.3, E, 0.6, 0.2, -0.1, 62]], t);
    case "mirror": return kf([[s.a, -0.6, E, -0.55, 0, -0.06, 50], [T.s4, -0.6, E, -0.62, 0, -0.04, 46], [s.b, -0.6, E, -0.68, 0, -0.02, 42]], t);
    case "momdoor": return kf([[s.a, -0.2, E, 0.8, 0.4, -0.02, 58], [s.b, -0.2, E, 0.8, 0.46, 0.0, 52]], t);
    case "feet": return kf([[s.a, 0, E, 0.58, 0, -1.3, 64], [T.k2 - 0.4, 0, E, 0.58, 0.05, -1.25, 64], [T.k2 + 0.3, 0, E, 0.3, 0.1, -0.08, 60], [s.b, 0, E, 0.4, 0.1, -0.06, 60]], t);
    case "arms": return kf([[s.a, 0, E, 0.6, 0, -0.4, 60], [T.s8, 0, E, 0.6, 0.05, -0.45, 56], [s.b, 0, E, 0.6, 0.0, -0.45, 52]], t);
    case "mirror2": return kf([[s.a, -0.6, E, -0.6, 0, -0.04, 46], [s.b, -0.6, E, -0.7, 0, -0.02, 40]], t);
    case "party": return kf([[s.a, 0, E, 4.0, 0, -0.08, 62], [T.still - 0.3, 0, E, 1.4, 0, -0.1, 62], [T.g1, 0, E, 1.0, 0.18, -0.04, 58], [T.k3 + 0.2, 0, E, 0.95, -0.35, -0.02, 58], [T.s11 + 0.4, 0, E, 0.8, 0.3, -0.08, 64], [s.b, 0, E, 0.7, 0.0, -0.1, 64]], t);
    case "pool": {
      if (t < T.spring + 0.3) return kf([[s.a, 0, E, 0.7, 0, -0.15, 64], [T.spring + 0.3, 0, E, -2.2, 0, -0.3, 66]], t);
      if (t < T.raus + 0.3) { const u = clamp((t - T.spring - 0.3) / 0.5); const y = u < 1 ? E + 0.6 * u - 3.15 * u * u : -0.9 - 0.15 * Math.sin((t - T.spring - 0.8) * 2); return [0, 0, y, lerp(-2.2, -5.5, eout(u)), 0, lerp(-0.3, -0.6, u), 70]; }
      return kf([[T.raus + 0.3, 0, -0.9, -5.5, 0, 0.4, 70], [T.raus + 0.7, 0, 0.0, -5.5, 0.6, 0.05, 66], [T.raus + 1.6, 0, 0.0, -5.5, -0.7, 0.05, 66], [T.k4 - 0.2, 0, 0.0, -5.5, 1.6, 0.15, 62], [T.k4 + 0.4, 0, 0.0, -5.4, 2.87, 0.38, 60], [s.b, 0, 0.0, -5.4, 2.87, 0.36, 58]], t); }
  }
}
const SETOF = { bet: "ROOM", momdoor: "ROOM", feet: "ROOM", arms: "ROOM", shower: "BATH", mirror: "BATH", mirror2: "BATH", party: "ROOF", pool: "ROOF" };
function setupCamera(t, s) {
  const [, x, y, z, yaw, pitch, fov] = camFor(s, t), set = SETS[SETOF[s.n]];
  const walk = (s.n === "party" && t < T.still) || (s.n === "pool" && t < T.spring + 0.3) ? 1 : 0, bob = walk * Math.sin(t * 9) * 0.04;
  CAM.position.set(set.position.x + x, y + bob + Math.sin(t * 1.3) * 0.004, set.position.z + z); CAM.fov = fov; CAM.updateProjectionMatrix();
  CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch, -yaw, Math.sin(t * 0.45) * 0.008 + walk * Math.sin(t * 4.5) * 0.01);
}
// ---------- Szene pro Zeitpunkt ----------
const _col = new THREE.Color();
const GREASE = BOX(0.33, 0.11, 0.33, MAT("#3a2410", { roughness: 0.08, metalness: 0.55, emissive: "#2a1a08", emissiveIntensity: 0.2 }), 0, 0.185, 0, ME.head); GREASE.visible = false;
function lightsFor(s) {
  SC.background = null; SKY.visible = STARS.visible = true; SC.fog = FOG; R3.toneMappingExposure = 1.15; SUNL.intensity = 0; HEMI.intensity = 0.6;
  if (s.n === "party" || s.n === "pool") { skyU.top.value.set("#0b1433"); skyU.hor.value.set("#6a4a8a"); FOG.color.set("#2a2450"); FOG.near = 120; FOG.far = 1600; HEMI.color.set("#8a9aff"); HEMI.groundColor.set("#3a2a40"); HEMI.intensity = 1.0;
    SUNL.intensity = 0.8; SUNL.color.set("#b8c4ff"); SUNL.position.set(CAM.position.x + 20, 40, CAM.position.z + 10); SUNL.target.position.set(CAM.position.x, 0, CAM.position.z - 10); R3.toneMappingExposure = 1.3;
    if (CAM.position.y < -0.25) { SC.fog = UFOG; SC.background = _col.set("#2a5a3a"); SKY.visible = STARS.visible = false; } return; }
  STARS.visible = false; skyU.top.value.set("#6aa8f0"); skyU.hor.value.set("#fff3e2"); FOG.color.set("#e8eef4"); FOG.near = 200; FOG.far = 1500; HEMI.color.set("#f4f0ff"); HEMI.groundColor.set("#8a7a6a"); HEMI.intensity = 0.95;
  SUNL.intensity = 1.6; SUNL.color.set("#fff0d8"); SUNL.position.set(ROOM.position.x - 10, 12, -14); SUNL.target.position.set(ROOM.position.x, 0, 0); R3.toneMappingExposure = 1.15;
  if (SETOF[s.n] === "BATH") { SKY.visible = false; SC.background = _col.set("#dfe8ec"); SUNL.intensity = 0; HEMI.intensity = 1.1; }
}
function placeP(p, x, z, mode, t) { posePerson(p, t, mode); p.g.position.x = x; p.g.position.z = z; p.g.rotation.x = 0; p.g.visible = true; }
function face(p, x, z) { p.g.rotation.y = Math.atan2(x - p.g.position.x, z - p.g.position.z); }
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function holdNose(p) { p.arms[1].rotation.x = -2.75; p.arms[1].rotation.z = -0.4; p.head.rotation.x = -0.15; }
function updateScene(t, s) {
  showSet(SETOF[s.n]); lightsFor(s); HANDS.visible = false; FLIES.forEach((f) => (f.visible = false)); fumes(t, []);
  const cx = CAM.position.x, cz = CAM.position.z;
  // --- Zimmer ---
  if (SETS.ROOM.visible) { MURR.g.visible = MOM.g.visible = MEBODY.g.visible = false; const R = ROOM.position.x;
    if (s.n === "bet") { placeP(MURR, 0.3, -1.3, "stand", t); face(MURR, 0, 0.9); MURR.mouth.scale.y = talkM(t, T.k1, T.s1, 2.5) * (t < T.k1 ? 1.8 : 1); MURR.arms[1].rotation.x = t > T.k1 + 1.4 ? -1.35 : 0; MURR.head.rotation.x = Math.sin(t * 8) * 0.05;
      HANDS.visible = t > T.k1 + 1.6; HAND[0].g.visible = false; HAND[1].g.visible = true; const u = ramp(t, T.k1 + 1.6, T.k1 + 2.4); HAND[1].g.position.set(0.07, -0.22 + u * 0.06, -0.45 - u * 0.25); HAND[1].g.rotation.set(0, 0.2, -1.4 * u + Math.sin(t * 14) * 0.08 * u); }
    if (s.n === "momdoor") { placeP(MOM, 1.7, -2.6, "stand", t); face(MOM, -0.2, 0.8); holdNose(MOM); MOM.mouth.scale.y = talkM(t, T.m1, T.s5, 2.5); MOM.g.rotation.x = -0.12; MOM.arms[0].rotation.x = -0.8;
      fumes(t, [[R - 0.2, 0.6, 0.3, 0.5, 1.4]]); flies(t, V3(cx + Math.sin(t) * 0.2, CAM.position.y - 0.1, cz - 0.8), 2, 0.4); }
    if (s.n === "feet") { placeP(MEBODY, 0, 0.75, "stand", t); MEBODY.g.rotation.y = Math.PI; MEBODY.arms.forEach((a) => (a.rotation.x = 0)); MEBODY.g.position.y = 0;
      fumes(t, [[R, 0.05, 0.38, ramp(t, s.a, T.kaese) * 0.9 + 0.2, 0.5]], "#e8d84a");
      if (t > T.k2 - 1.0) { placeP(MURR, 0.25, -0.5 - ramp(t, T.k2, T.k2 + 1.2) * 0.8, t > T.k2 && t < T.k2 + 1.2 ? "walk" : "stand", t); face(MURR, 0, 0.3); holdNose(MURR); MURR.g.rotation.x = -0.15; MURR.mouth.scale.y = talkM(t, T.k2, T.s6, 3); }
      flies(t, V3(R, 0.25, 0.38), 3, 0.3); }
    if (s.n === "arms") { HANDS.visible = true; HAND.forEach((h, k) => { h.g.visible = true; const sc = t > T.s8 ? ramp(t, T.s8, T.s8 + 0.4) : 0, ph = Math.sin(t * 16 + k * 3);
        h.g.position.set((k ? 1 : -1) * (0.085 - sc * 0.03), -0.17 + (k ? sc * 0.03 : 0), -0.5 + (k ? ph * 0.04 * sc : 0)); h.g.rotation.set(0.15, (k ? -1 : 1) * (0.35 + sc * 0.4), (k ? 1 : -1) * 0.2);
        h.cr.forEach((b, i) => (b.visible = i / 6 < ramp(t, T.krust - 0.2, T.krust + 1.6))); h.fg.forEach((b, i) => (b.visible = i / 5 < ramp(t, T.pilz - 0.1, T.pilz + 1.0))); });
      fumes(t, [[cx, CAM.position.y - 0.9, cz - 0.6, 0.35, 0.7]]); flies(t, V3(cx, CAM.position.y - 0.25, cz - 0.42), t > T.s8 ? 5 : 2, 0.3); }
  }
  // --- Bad ---
  if (SETS.BATH.visible) { const d = BATH.userData.door; d.rotation.y = s.n === "shower" ? -1.3 * (1 - ramp(t, T.zu - 0.1, T.zu + 0.5)) : 0;
    ME.g.visible = s.n !== "shower"; GREASE.visible = false; dirtLevel(ME, 0, 0); ME.mouth.scale.y = 1; ME.eyes.forEach((e) => (e.scale.y = 1));
    if (s.n === "shower") { HANDS.visible = t > T.zu - 0.7 && t < T.zu + 0.7; HAND[0].g.visible = false; HAND[1].g.visible = true; const u = Math.sin(clamp((t - T.zu + 0.7) / 1.4) * Math.PI); HAND[1].g.position.set(0.15 + u * 0.05, -0.25 + u * 0.1, -0.38 - u * 0.3); HAND[1].g.rotation.set(0, -0.2, -1.2); }
    if (s.n === "mirror" || s.n === "mirror2") { posePerson(ME, t, "stand"); ME.g.position.set(-0.6, 0, -2.3 - (-0.55 - (CAM.position.z - BATH.position.z)) * 0); ME.g.rotation.set(0, Math.sin(t * 0.4) * 0.05, 0);
      ME.g.position.z = -1.5 - (CAM.position.z - BATH.position.z + 1.5) - 0.15; const B = BATH.position.x;
      if (s.n === "mirror") { const sniff = t > T.s2 + 0.6 && t < T.s3 + 0.8; if (sniff) { ME.arms[1].rotation.x = -2.8; ME.arms[1].rotation.z = 0.4; ME.head.rotation.set(0.25, 0.6, 0); }
        const bac = ramp(t, T.bak - 0.6, T.bak + 0.8); fumes(t, [[B - 0.45, 1.25, ME.g.position.z, 0.15 + bac * 0.5, 0.35]], "#b8f04a");
        if (t > T.s4) { GREASE.visible = true; ME.arms[0].rotation.x = t < T.s4 + 2.5 ? -2.9 + Math.sin(t * 14) * 0.15 : 0; ME.mouth.scale.y = 0.6; } }
      else { dirtLevel(ME, 1, 1); GREASE.visible = true; ME.mouth.scale.y = 3.5; ME.arms[0].rotation.x = ME.arms[1].rotation.x = -2.6 + Math.sin(t * 6) * 0.2; ME.arms[0].rotation.z = -0.3; ME.arms[1].rotation.z = 0.3;
        fumes(t, [[B - 0.6, 1.0, ME.g.position.z, 1.0, 0.8]]); flies(t, V3(B - 0.6, 1.75, ME.g.position.z), 6, 0.35); } }
  }
  // --- Party + Pool ---
  if (SETS.ROOF.visible) { const still = ramp(t, T.still, T.still + 0.4), away = ramp(t, T.s11, T.s12 + 0.5), out = ramp(t, T.raus, T.raus + 2.2);
    CROWD.forEach((p, i) => { const sw = p.mode === "swim"; let mode = still > 0.5 && !sw ? "stand" : p.mode;
      if (!p.home) p.home = p.g.position.clone(); let x = p.home.x, z = p.home.z;
      if (still > 0.5 && !sw) { face(p, cx, cz); }
      if (away > 0 && !sw) { const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz) || 1; x += dx / d * away * 2.5; z += dz / d * away * 2.5; mode = away < 1 && t < T.s12 + 0.5 ? "walk" : "stand"; }
      if (out > 0 && sw) { const side = x > 0 ? 1 : -1; x = lerp(p.home.x, side * 4.9, out); mode = out < 0.7 ? "swim" : "stand"; }
      posePerson(p, t, mode); if (sw && out > 0.7) p.g.position.y = 0;
      p.g.position.x = x; p.g.position.z = z; if (out > 0.7 && sw) face(p, cx, cz);
      if (still > 0.5 && !sw) { holdNose(p); p.mouth.scale.y = 2; if (i % 9 === 4 && t > T.wuerg) { p.g.rotation.x = 0.7; p.arms[1].rotation.x = -0.6; } } else p.mouth.scale.y = p.mode === "dance" ? 2 + Math.sin(t * 8 + p.i) : 1; });
    LASERS.forEach((l, k) => { l.rotation.z = Math.sin(t * 0.8 + k * 1.3) * 0.6; l.rotation.x = -0.3 + Math.cos(t * 0.6 + k) * 0.3; l.visible = still < 0.5; });
    ROOF.userData.fl.rotation.y = t * 0.2;
    // Wasser wird trüb
    const murk = ramp(t, T.raus, T.k4); POOLW.material.color.set(_col.set("#2fd2e6").lerp(new THREE.Color("#7a8a3a"), murk)); POOLW.material.emissive.set(_col.set("#18a8c8").lerp(new THREE.Color("#3a4a10"), murk)); POOLLIGHT.color.set(_col.set("#3ad6ff").lerp(new THREE.Color("#a0b040"), murk));
    // Mädchen + Murat
    GIRL.g.visible = s.n === "party" && t > T.still - 0.5; MURP.g.visible = true;
    if (GIRL.g.visible) { placeP(GIRL, 0.35, -0.6 - away * 1.6, away > 0 && away < 1 ? "walk" : "stand", t); face(GIRL, cx, cz); holdNose(GIRL); GIRL.mouth.scale.y = talkM(t, T.g1, T.k3, 3); GIRL.g.rotation.x = -0.12; }
    if (s.n === "party") { placeP(MURP, -0.6, -0.7 - away * 1.8, away > 0 && away < 1 ? "walk" : "stand", t); face(MURP, cx, cz); if (still > 0.5) holdNose(MURP); MURP.mouth.scale.y = talkM(t, T.k3, T.s11, 3); }
    else { placeP(MURP, 0.7, -2.85, "stand", t); face(MURP, cx, cz); holdNose(MURP); MURP.g.rotation.x = 0.35; MURP.mouth.scale.y = talkM(t, T.k4, T.s13, 2.5); }
    if (s.n === "party") { fumes(t, [[cx, 0.0, cz - 2.2, 0.35, 1.0]]); flies(t, V3(cx, CAM.position.y - 0.35, cz - 1.3), 4, 0.35); }
    if (s.n === "pool" && t > T.raus) fumes(t, [[cx, -0.2, cz - 2.2, 0.4, 1.0]], "#a0b040");
  }
}
// ---------- Rendern ----------
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0;
  const s = sceneAt(t); setupCamera(t, s); updateScene(t, s); CAM.updateMatrixWorld(true);
  const src = render3D(); const under = CAM.position.y < -0.25 && SETS.ROOF.visible;
  const stink = s.n === "party" ? 0.16 : s.n === "arms" || s.n === "mirror2" ? 0.1 : 0;
  composite(src, { tint: under ? "rgba(80,160,60,0.35)" : stink ? `rgba(150,220,60,${stink})` : undefined, vig: under ? 0.6 : 0.3, soft: under ? 0.5 : 0, blur: under ? 6 : 9 });
  screen();
  for (const c of [[T.s1, 0.3], [T.s2, 0.25], [T.m1, 0.25], [T.s5, 0.25], [T.s6, 0.25], [T.s9, 0.25], [T.s10, 0.3]]) if (t > c[0] - c[1] && t < c[0] + c[1]) BLACK = Math.max(BLACK, 1 - Math.abs(t - c[0]) / c[1]);
  if (t > T.spring + 0.75 && t < T.spring + 1.1) WHITE = 0.6 * (1 - (t - T.spring - 0.75) / 0.35);
  if (t > T.s13 + 0.4) BLACK = Math.max(BLACK, 0.55 * ramp(t, T.s13 + 0.4, T.s13 + 1.0));
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  hud(t);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
