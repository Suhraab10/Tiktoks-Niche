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
// ===== Video 22: Low-Poly-3D (Three.js) – 1 Milliarde Kopfgeld: Berlin, U-Bahn, Autobahn, Telefonzelle, Wald, Garage =====
import * as THREE from "./lib/three.module.min.js";
await document.fonts.load("900 40px Nunito");
const glc = document.createElement("canvas"); glc.width = 1080; glc.height = 1920;
const R3 = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
R3.setPixelRatio(1); R3.setSize(1080, 1920, false); R3.toneMapping = THREE.ACESFilmicToneMapping; R3.toneMappingExposure = 1.0; R3.outputColorSpace = THREE.SRGBColorSpace;
R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
const SC = new THREE.Scene();
const CAM = new THREE.PerspectiveCamera(62, 1080 / 1920, 0.03, 20000); SC.add(CAM);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (i, s = 1) => { let h = Math.imul(i * 374761393 + s * 668265263, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const MC = new Map();
function MAT(col, o = {}) { const k = col + JSON.stringify(o); if (!MC.has(k)) MC.set(k, new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, metalness: 0, flatShading: true, ...o })); return MC.get(k); }
const EMI = (col, k = 1) => MAT(col, { emissive: col, emissiveIntensity: k });
function BOX(w, h, d, m, x = 0, y = 0, z = 0, par) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; if (par) par.add(o); return o; }
function ctex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.c = c; return t; }
function redraw(tex, draw) { const c = tex.userData.c; draw(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; }
const PLANE = (w, h, m, par, x = 0, y = 0, z = 0, ry = 0, rx = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; if (par) par.add(o); return o; };
// ---------- Licht (bedeckter Wintertag) ----------
const HEMI = new THREE.HemisphereLight("#eef4ff", "#9aa6b4", 1.3); SC.add(HEMI);
const SUNL = new THREE.DirectionalLight("#fff1dc", 1.4); SUNL.castShadow = true; SUNL.shadow.mapSize.set(2048, 2048);
Object.assign(SUNL.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 200 }); SUNL.shadow.bias = -0.0005; SUNL.shadow.normalBias = 0.02; SC.add(SUNL); SC.add(SUNL.target);
// ---------- Himmel ----------
const skyU = { top: { value: new THREE.Color("#8ea6bf") }, hor: { value: new THREE.Color("#e6edf2") }, dark: { value: 0 } };
const skyMat = new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: "uniform vec3 top, hor; uniform float dark; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.); vec3 c = mix(hor, top, pow(h, 0.6)); if (vP.y < 0.) c = mix(hor, vec3(0.55,0.6,0.66), clamp(-vP.y*3.,0.,1.)); c *= 1. - dark; gl_FragColor = vec4(c, 1.); }" });
const SKY = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 16), skyMat); SC.add(SKY);
{ const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), skyMat)); const pm = new THREE.PMREMGenerator(R3); SC.environment = pm.fromScene(es, 0, 0.1, 100).texture; }
const FOG = new THREE.Fog("#dfe6ec", 30, 260); SC.fog = FOG;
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
function person2(i, o = {}) { const p = person(i, o);
  if (o.hat) { BOX(0.33, 0.13, 0.33, MAT(o.hat), 0, 0.2, 0, p.head); BOX(0.34, 0.06, 0.34, MAT(o.hat2 || "#f4f2ee"), 0, 0.12, 0, p.head); BOX(0.09, 0.09, 0.09, MAT(o.hat2 || "#f4f2ee"), 0, 0.3, 0, p.head); }
  if (o.boots) p.legs.forEach((l) => BOX(0.19, 0.14, 0.3, MAT(o.boots), 0, -0.8, 0.04, l));
  if (o.scarf) BOX(0.36, 0.1, 0.32, MAT(o.scarf), 0, 1.5, 0, p.g);
  return p; }
// ---------- Hilfen ----------
const ENV = SC.environment;
const ME_OPT = { top: "#2f5fd0", pants: "#24242c", hair: "#5a3a22", skin: "#e3b08a", boots: "#f4f4f4" };
const MUROPT = { top: "#f4f2ee", pants: "#2a3a5a", hair: "#1d1410", skin: "#b07a52", beard: true, boots: "#1a1a1a" };
const HUNTC = ["#3a3a40", "#5a3a2a", "#2a3a2a", "#4a2a2a", "#1d1d24", "#6a5a3a", "#2a3a5a", "#8a2a2a"];
function withPhone(p, k = 1, glow = "#bfe6ff") { const ph = BOX(0.06, 0.11, 0.015, MAT("#141418"), 0, -0.6, 0.06, p.arms[k]); const sc = BOX(0.05, 0.095, 0.004, MAT(glow, { emissive: glow, emissiveIntensity: 1.3 }), 0, 0, 0.009, ph); p.phone = ph; p.phoneScr = sc; return p; }
// Gesucht-Plakat (Canvas): dein Gesicht + Summe
function wantedDraw(c, w, h, amount = "1.000.000.000 €", flash = 0) {
  c.fillStyle = flash ? "#3a0608" : "#14060a"; c.fillRect(0, 0, w, h); const s = w / 512;
  c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, 92 * s); c.fillStyle = "#fff"; c.font = `900 ${70 * s}px Nunito`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("GESUCHT", w / 2, 50 * s);
  // Gesicht
  c.save(); c.translate(w / 2, h * 0.46); const f = 150 * s; c.fillStyle = "#e3b08a"; c.fillRect(-f, -f, 2 * f, 2 * f); c.fillStyle = "#5a3a22"; c.fillRect(-f * 1.04, -f * 1.08, 2.08 * f, f * 0.55); c.fillRect(-f * 1.04, -f * 0.6, f * 0.22, f * 0.6);
  for (const ex of [-0.45, 0.45]) { c.fillStyle = "#fff"; c.fillRect(ex * f - f * 0.25, -f * 0.12, f * 0.5, f * 0.45); c.fillStyle = "#1a1414"; c.fillRect(ex * f - f * 0.12, -f * 0.02, f * 0.24, f * 0.3); c.fillStyle = "#5a3a22"; c.fillRect(ex * f - f * 0.3, -f * 0.32, f * 0.6, f * 0.12); }
  c.fillStyle = "#6a2a2a"; c.fillRect(-f * 0.3, f * 0.55, f * 0.6, f * 0.12); c.restore();
  c.fillStyle = "#ffd21a"; c.font = `900 ${58 * s}px Nunito`; c.fillText(amount, w / 2, h - 105 * s); c.fillStyle = "#ffffffd0"; c.font = `900 ${34 * s}px Nunito`; c.fillText("TOT ODER LEBENDIG", w / 2, h - 50 * s);
  c.strokeStyle = flash ? "#ff3a3a" : "#e3262b"; c.lineWidth = 14 * s; c.strokeRect(7 * s, 7 * s, w - 14 * s, h - 14 * s); }
function adDraw(c, w, h, i) { const A = [["SALE", "-70%", "#ff3a8a", "#2a0a3a"], ["KINO", "HEUTE 20 UHR", "#3ad6ff", "#0a1a3a"], ["BURGER", "2 FÜR 1", "#ffd21a", "#3a1a0a"]][i % 3]; const s = w / 512;
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, A[3]); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = A[2]; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 ${120 * s}px Nunito`; c.fillText(A[0], w / 2, h * 0.42); c.fillStyle = "#fff"; c.font = `900 ${50 * s}px Nunito`; c.fillText(A[1], w / 2, h * 0.62); }
const SCREENS = [];
function screenAt(par, w, h, x, y, z, ry, i) { const tex = ctex(512, Math.round(512 * h / w), (c, cw, ch) => adDraw(c, cw, ch, i)); const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; par.add(g); BOX(w + 0.6, h + 0.6, 0.4, MAT("#16161c"), 0, 0, -0.25, g); const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); g.add(pl);
  const L = new THREE.PointLight("#ffffff", 0, 30, 1.6); L.position.set(0, 0, 4); g.add(L); const S = { tex, i, state: -1, L, g }; SCREENS.push(S); return S; }
function setScreens(mode, flash) { for (const S of SCREENS) { const st = mode * 2 + (flash ? 1 : 0); if (S.state === st) continue; S.state = st; redraw(S.tex, (c, w, h) => (mode === 0 ? adDraw(c, w, h, S.i) : wantedDraw(c, w, h, mode === 2 ? "2.000.000.000 €" : "1.000.000.000 €", flash))); S.L.color.set(mode ? "#ff4a3a" : ["#ff3a8a", "#3ad6ff", "#ffd21a"][S.i % 3]); } }
// Fassaden-Textur
function facadeTex(base, lit) { return ctex(256, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let y = 14; y < h; y += 34) for (let x = 12; x < w; x += 40) { const on = rnd(x * 7 + y, 9) < lit; c.fillStyle = on ? (rnd(x + y, 3) < 0.6 ? "#ffcf7a" : "#ffe9c0") : "#2a3040"; c.fillRect(x, y, 24, 22); c.fillStyle = "#00000030"; c.fillRect(x, y + 22, 24, 3); } }); }
const FAC = ["#b8846a", "#8a9ab0", "#c8b89a", "#9a6a5a", "#7a8a7a", "#a89aba", "#c8a07a"].map((b) => { const t = facadeTex(b, 0.55); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
function bldg(par, x, z, w, d, h, k, ry = 0) { const t = FAC[k % FAC.length].clone(); t.needsUpdate = true; t.repeat.set(w / 8, h / 16); const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: "#ffffff", emissiveIntensity: 0.22, roughness: 0.8 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, h / 2, z); b.rotation.y = ry; b.castShadow = b.receiveShadow = true; par.add(b); BOX(w + 0.4, 0.5, d + 0.4, MAT("#4a4a52"), x, h + 0.25, z, par); return b; }
function lampPost(par, x, z, side) { BOX(0.12, 5, 0.12, MAT("#2a2a30"), x, 2.5, z, par); BOX(1.0, 0.1, 0.1, MAT("#2a2a30"), x - side * 0.5, 5, z, par); const b = BOX(0.4, 0.12, 0.25, EMI("#ffe0a0", 2), x - side * 0.95, 4.92, z, par); const l = new THREE.PointLight("#ffcf8a", 6, 14, 1.8); l.position.set(x - side * 0.95, 4.6, z); par.add(l); return l; }
function car(par, x, z, col, ry = 0, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); par.add(g); BOX(1.8, 0.7, 4.2, MAT(col, { roughness: 0.4, metalness: 0.3 }), 0, 0.55, 0, g); BOX(1.6, 0.6, 2.2, MAT("#1a2230", { roughness: 0.1, metalness: 0.5 }), 0, 1.15, -0.2, g);
  for (const [wx, wz] of [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]]) BOX(0.25, 0.6, 0.6, MAT("#111"), wx, 0.3, wz, g); BOX(1.5, 0.15, 0.05, EMI("#fff4d0", 2), 0, 0.65, -2.11, g); BOX(1.5, 0.12, 0.05, EMI("#ff2a2a", 1.5), 0, 0.7, 2.11, g); return g; }
const pineGeo = new THREE.ConeGeometry(1, 1, 7);
function pines(par, list, col = "#1f4a38", snow = null) { const n = list.length, trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.2, 1, 6), MAT("#4a3424"), n), tiers = new THREE.InstancedMesh(pineGeo, MAT(col), n * 3), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  list.forEach(([x, z, h, s], i) => { m.compose(V3(x, h * 0.12, z), q, V3(1, h * 0.24, 1)); trunk.setMatrixAt(i, m); for (let j = 0; j < 3; j++) { const w = h * (0.32 - j * 0.08), y = h * (0.22 + j * 0.24), th = h * 0.38; q.setFromAxisAngle(V3(0, 1, 0), s * 6 + j); m.compose(V3(x, y + th / 2, z), q, V3(w, th, w)); tiers.setMatrixAt(i * 3 + j, m); } });
  for (const im of [trunk, tiers]) { im.castShadow = true; im.receiveShadow = true; par.add(im); } return { trunk, tiers }; }
// ==================== SET 1: Berlin, Abenddämmerung ====================
const CITY = new THREE.Group(); SC.add(CITY);
{ const asph = ctex(512, 512, (c, w, h) => { c.fillStyle = "#3a3a42"; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#44444c" : "#303036"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 3, 3); } c.fillStyle = "#e8e0c0"; c.fillRect(w / 2 - 6, 0, 12, h / 2); }); asph.wrapS = asph.wrapT = THREE.RepeatWrapping; asph.repeat.set(1, 30);
  PLANE(12, 400, new THREE.MeshStandardMaterial({ map: asph, roughness: 0.35, metalness: 0.1 }), CITY, 0, 0, -150, 0, -Math.PI / 2);
  const pave = ctex(256, 256, (c, w, h) => { c.fillStyle = "#8a8478"; c.fillRect(0, 0, w, h); c.fillStyle = "#6a665e"; for (let k = 0; k < w; k += 32) { c.fillRect(k, 0, 2, h); c.fillRect(0, k, w, 2); } }); pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(2, 100);
  for (const sx of [-1, 1]) { const pv = PLANE(11, 400, new THREE.MeshStandardMaterial({ map: pave, roughness: 0.6 }), CITY, sx * 11.6, 0.12, -150, 0, -Math.PI / 2); BOX(0.25, 0.14, 400, MAT("#9a948a"), sx * 6.1, 0.07, -150, CITY); }
  // Gebäude
  for (const sx of [-1, 1]) { let z = 30; let k = sx > 0 ? 3 : 0; while (z > -260) { const d = 14 + rnd(k, 3) * 12, h = 20 + rnd(k, 4) * 26, w = 14; bldg(CITY, sx * (17 + w / 2), z - d / 2, w, d - 0.6, h, k); z -= d; k++; } }
  bldg(CITY, 0, -275, 60, 20, 40, 5);
  // Fernsehturm
  const ft = new THREE.Group(); ft.position.set(-60, 0, -480); CITY.add(ft); const cm = MAT("#d8d4cc", { flatShading: false }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(4, 7, 210, 16), cm); sh.position.y = 105; ft.add(sh);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(16, 24, 16), MAT("#b8bcc8", { metalness: 0.6, roughness: 0.3, flatShading: false })); ball.position.y = 215; ft.add(ball); BOX(34, 3, 34, MAT("#9a9aa4"), 0, 205, 0, ft).scale.set(0.9, 1, 0.9);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 2, 80, 8), MAT("#e8e4dc")); ant.position.y = 270; ft.add(ant); for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.SphereGeometry(1.6, 6, 4), new THREE.MeshBasicMaterial({ color: "#ff3030", fog: false })); r.position.set(0, 240 + k * 18, 2); ft.add(r); } }
// Bildschirme
screenAt(CITY, 14, 8, 16.7, 13, -26, -Math.PI / 2, 0); screenAt(CITY, 12, 7, -16.7, 16, -48, Math.PI / 2, 1); screenAt(CITY, 22, 12, 0, 24, -264.5, 0, 2); screenAt(CITY, 10, 6, 16.7, 10, -64, -Math.PI / 2, 1); screenAt(CITY, 8, 10, -16.7, 9, -12, Math.PI / 2, 0);
const CLAMPS = []; for (let z = 10; z > -200; z -= 16) for (const sx of [-1, 1]) CLAMPS.push(lampPost(CITY, sx * 6.6, z + (sx > 0 ? 8 : 0), sx));
// U-Bahn-Eingang
{ const g = new THREE.Group(); g.position.set(-9.5, 0.12, -12); CITY.add(g); PLANE(1.8, 4.5, MAT("#0a0a0e"), g, 0, 0.01, 0, 0, -Math.PI / 2); for (const sx of [-1, 1]) BOX(0.06, 1.0, 4.5, MAT("#3a6a4a"), sx * 0.95, 0.5, 0, g); BOX(1.95, 1.0, 0.06, MAT("#3a6a4a"), 0, 0.5, -2.25, g);
  BOX(0.12, 3.2, 0.12, MAT("#2a2a30"), 1.3, 1.6, 2.4, g); const u = ctex(128, 128, (c, w, h) => { c.fillStyle = "#1a5ab8"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 100px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("U", w / 2, h / 2 + 6); });
  const um = new THREE.MeshBasicMaterial({ map: u, toneMapped: false }); BOX(0.8, 0.8, 0.12, um, 1.3, 3.5, 2.4, g); }
// Autos + Leute
const CCARS = []; for (let i = 0; i < 14; i++) { const lane = i % 2 ? 2.8 : -2.8; const c = car(CITY, lane, -10 - i * 13, CLO[i % 10], lane > 0 ? Math.PI : 0); c.userData = { lane, z0: -10 - i * 13 + rnd(i, 1) * 5, sp: 6 + rnd(i, 2) * 4 }; CCARS.push(c); }
const CROWD = []; for (let i = 0; i < 64; i++) { const p = withPhone(person2(i + 20, { top: CLO[i % 10] })); const sx = i % 2 ? 1 : -1; let x = sx * (7 + rnd(i, 1) * 9), z = 8 - rnd(i, 2) * 50; if (i < 14) { x = -14 + rnd(i, 4) * 8; z = 3 - rnd(i, 5) * 9; } if (Math.hypot(x + 9, z) < 1.6) x -= 2.5; if (x < -9 && x > -11 && z < -9 && z > -15) x -= 3; if (Math.abs(x + 9.5) < 1.6 && z < 1 && z > -14) x += x > -9.5 ? 2 : -2.5; if (x > -9 && Math.hypot(x + 9, z) < 4) x += 3;
  p.home = V3(x, 0.12, z); p.g.position.copy(p.home); p.walk = rnd(i, 3) < 0.45 ? (rnd(i, 6) < 0.5 ? 1 : -1) : 0; p.phone.visible = false; CITY.add(p.g); CROWD.push(p); }
const SHOUTER = withPhone(person2(7, { top: "#8a2a2a", hair: "#2a1d18", skin: "#c98f68", pants: "#3a3a40" })); CITY.add(SHOUTER.g);
const MEFULL = person2(1, ME_OPT); SC.add(MEFULL.g); MEFULL.g.visible = false; // du (Außensicht)
const COFFEE = new THREE.Group(); { BOX(0.07, 0.11, 0.07, MAT("#f4f2ee"), 0, 0, 0, COFFEE); BOX(0.075, 0.03, 0.075, MAT("#5a3a22"), 0, 0.01, 0, COFFEE); BOX(0.08, 0.012, 0.08, MAT("#f4f2ee"), 0, 0.062, 0, COFFEE); }
// ==================== SET 2: U-Bahn (x = 1000) ====================
const UB = new THREE.Group(); UB.position.set(1000, 0, 0); SC.add(UB);
const PLAT = new THREE.Group(); UB.add(PLAT); // Bahnsteig bewegt sich (Zug fährt)
{ const fl = MAT("#d8d2c8"); PLANE(2.8, 14, MAT("#6a6a70"), UB, 0, 0, 0, 0, -Math.PI / 2); PLANE(2.8, 14, MAT("#f2f0ea"), UB, 0, 2.3, 0, 0, Math.PI / 2);
  const wall = MAT("#f2d23a"); PLANE(14, 2.3, MAT("#e8e2d0"), UB, 1.4, 1.15, 0, -Math.PI / 2); for (const z of [-6, 6]) PLANE(2.8, 2.3, MAT("#e8e2d0"), UB, 0, 1.15, z, z > 0 ? Math.PI : 0);
  // linke Wand mit Türöffnung (z -0.7..0.7) und Fenstern
  for (const [z0, z1] of [[-7, -0.7], [0.7, 7]]) { const zc = (z0 + z1) / 2, L = z1 - z0; PLANE(L, 0.9, MAT("#e8e2d0"), UB, -1.4, 0.45, zc, Math.PI / 2); PLANE(L, 0.35, MAT("#e8e2d0"), UB, -1.4, 2.12, zc, Math.PI / 2); }
  for (let k = 0; k < 6; k++) { const z = -6 + k * 2.4; if (Math.abs(z) < 1.2) continue; BOX(0.08, 0.85, 0.12, MAT("#d8d2c0"), -1.4, 1.35, z, UB); }
  PLANE(1.4, 0.2, MAT("#e8e2d0"), UB, -1.4, 2.2, 0, Math.PI / 2);
  for (let k = -2; k <= 2; k++) { if (k === 0) continue; const z = k * 2.4; BOX(0.5, 0.45, 1.6, MAT("#2a4a9a"), 1.1, 0.45, z, UB); BOX(0.12, 0.5, 1.6, MAT("#2a4a9a"), 1.32, 0.9, z, UB); }
  for (const z of [-3.6, 3.6]) BOX(0.05, 2.3, 0.05, MAT("#f2d23a", { metalness: 0.4, roughness: 0.3 }), 0.2, 1.15, z, UB);
  for (let k = -2; k <= 2; k++) BOX(0.4, 0.04, 1.6, EMI("#fff8e8", 1.4), 0, 2.28, k * 2.6, UB);
  // Bahnsteig
  const tile = ctex(256, 256, (c, w, h) => { c.fillStyle = "#c8c0b0"; c.fillRect(0, 0, w, h); c.fillStyle = "#a8a090"; for (let k = 0; k < w; k += 64) { c.fillRect(k, 0, 3, h); c.fillRect(0, k, w, 3); } }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(2, 40);
  PLANE(6, 200, new THREE.MeshStandardMaterial({ map: tile, roughness: 0.6 }), PLAT, -4.6, 0.05, 0, 0, -Math.PI / 2); PLANE(0.4, 200, MAT("#f2d23a"), PLAT, -1.75, 0.06, 0, 0, -Math.PI / 2);
  const wt = ctex(256, 256, (c, w, h) => { c.fillStyle = "#3a8a6a"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a6a50"; for (let k = 0; k < w; k += 32) { c.fillRect(k, 0, 2, h); c.fillRect(0, k, w, 2); } }); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(40, 2);
  PLANE(200, 4, new THREE.MeshStandardMaterial({ map: wt }), PLAT, -7.6, 2, 0, Math.PI / 2); for (let z = -92; z < 100; z += 8) { BOX(0.5, 4, 0.5, MAT("#5a6a70"), -5.2, 2, z, PLAT); BOX(1.6, 0.04, 0.3, EMI("#f8f4e8", 1.5), -4.6, 3.6, z + 4, PLAT); }
  const nm = ctex(512, 128, (c, w, h) => { c.fillStyle = "#1a5ab8"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 72px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Alexanderplatz", w / 2, h / 2 + 4); });
  for (const z of [-20, 4, 28]) PLANE(3, 0.75, new THREE.MeshBasicMaterial({ map: nm, toneMapped: false }), PLAT, -7.55, 2.6, z, Math.PI / 2);
  PLAT.add(new THREE.AmbientLight("#ffffff", 0)); }
const DOORS = [-1, 1].map((sd) => { const g = new THREE.Group(); UB.add(g); const ym = MAT("#f2d23a"); BOX(0.06, 0.8, 0.7, ym, 0, 0.4, 0, g); BOX(0.06, 0.25, 0.7, ym, 0, 1.88, 0, g); BOX(0.06, 1.0, 0.1, ym, 0, 1.3, -0.3, g); BOX(0.06, 1.0, 0.1, ym, 0, 1.3, 0.3, g); BOX(0.02, 1.0, 0.5, MAT("#9ac4d8", { transparent: true, opacity: 0.18, roughness: 0.05 }), 0, 1.3, 0, g); BOX(0.08, 0.08, 0.04, MAT("#1a1a1a"), 0, 1.0, -sd * 0.34, g); g.userData.sd = sd; return g; });
const UBL = new THREE.PointLight("#fff4e0", 10, 10, 1.5); UBL.position.set(0, 2.1, 0); UB.add(UBL); const UBL2 = new THREE.PointLight("#f8f4ff", 14, 20, 1.5); UBL2.position.set(-4.5, 3.2, 0); PLAT.add(UBL2);
const UBH = []; for (let i = 0; i < 8; i++) { const p = person2(i + 100, { top: HUNTC[i % 8] }); PLAT.add(p.g); UBH.push(p); }
// ==================== SET 3: Autobahn, Morgen (x = 2000) ====================
const HWY = new THREE.Group(); HWY.position.set(2000, 0, 0); SC.add(HWY);
{ const asph = ctex(512, 512, (c, w, h) => { c.fillStyle = "#4a4a50"; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#52525a" : "#404046"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 3, 3); } c.fillStyle = "#f4f4f0"; for (const x of [0.02, 0.98]) c.fillRect(x * w - 4, 0, 8, h); for (const x of [0.34, 0.66]) c.fillRect(x * w - 3, 0, 6, h / 2); }); asph.wrapS = asph.wrapT = THREE.RepeatWrapping; asph.repeat.set(1, 60);
  for (const sx of [-1, 1]) PLANE(11, 1200, new THREE.MeshStandardMaterial({ map: asph, roughness: 0.6 }), HWY, sx * 6.5, 0.02, -300, 0, -Math.PI / 2);
  BOX(0.6, 0.8, 1200, MAT("#c8c8c0"), 0, 0.4, -300, HWY);
  const grass = ctex(512, 512, (c, w, h) => { c.fillStyle = "#6a9a3a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#7aaa48" : "#5a8a32"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 4, 4); } }); grass.wrapS = grass.wrapT = THREE.RepeatWrapping; grass.repeat.set(60, 60);
  PLANE(1600, 1600, new THREE.MeshStandardMaterial({ map: grass, roughness: 0.95 }), HWY, 0, 0, -300, 0, -Math.PI / 2);
  // Felder (Streifen)
  for (let i = 0; i < 16; i++) { const sx = i % 2 ? 1 : -1; PLANE(60 + rnd(i, 1) * 60, 70, MAT(["#c8b04a", "#8aa83a", "#b89a5a", "#6a8a30"][i % 4]), HWY, sx * (60 + rnd(i, 2) * 80), 0.03, -60 - (i >> 1) * 80, rnd(i, 3) * 0.3, -Math.PI / 2); }
  // Brücke
  BOX(4, 0.7, 36, MAT("#b8b4aa"), 0, 6, 0, HWY).rotation.y = Math.PI / 2; for (const sx of [-1, 1]) { BOX(36, 1.0, 0.15, MAT("#9a9a96"), 0, 6.85, sx * 1.9, HWY); for (const px of [-13, 0, 13]) BOX(1.2, 6, 1.2, MAT("#a8a49a"), px, 3, 0, HWY); }
  const tr = []; for (let i = 0; i < 160; i++) { const sx = i % 2 ? 1 : -1; tr.push([sx * (16 + rnd(i, 1) * 60), 40 - rnd(i, 2) * 500, 6 + rnd(i, 3) * 6, rnd(i, 4)]); } pines(HWY, tr, "#2f5a30");
  for (let i = 0; i < 4; i++) { const w = new THREE.Group(); w.position.set((i % 2 ? 1 : -1) * (120 + i * 30), 0, -200 - i * 90); HWY.add(w); BOX(2, 60, 2, MAT("#f4f4f4"), 0, 30, 0, w); const r = new THREE.Group(); r.position.set(0, 60, 1.5); w.add(r); for (let k = 0; k < 3; k++) { const b = BOX(1.2, 22, 0.4, MAT("#f4f4f4"), 0, 11, 0, new THREE.Group()); const a = new THREE.Group(); a.rotation.z = k * 2.094; a.add(b.parent); r.add(a); } w.userData.r = r; HWY.userData["w" + i] = r; } }
const TRUCK = new THREE.Group(); { BOX(2.5, 3.2, 9, MAT("#e8e4dc"), 0, 2.2, 1.2, TRUCK); BOX(2.5, 2.4, 2.4, MAT("#c0392b"), 0, 1.8, -4.6, TRUCK); BOX(2.2, 1.0, 0.05, MAT("#1a2230", { roughness: 0.1 }), 0, 2.4, -5.81, TRUCK); for (const z of [-4.5, 0, 3.5]) for (const sx of [-1, 1]) BOX(0.4, 1.0, 1.0, MAT("#111"), sx * 1.15, 0.5, z, TRUCK);
  const lg = ctex(512, 128, (c, w, h) => { c.fillStyle = "#e8e4dc"; c.fillRect(0, 0, w, h); c.fillStyle = "#c0392b"; c.font = "900 70px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SPEDITION", w / 2, h / 2); }); for (const sx of [-1, 1]) PLANE(7, 1.6, new THREE.MeshStandardMaterial({ map: lg }), TRUCK, sx * 1.26, 2.4, 1.2, sx * Math.PI / 2); }
HWY.add(TRUCK);
const HCARS = []; for (let i = 0; i < 46; i++) { const c = car(HWY, -2.2 - (i % 3) * 3.1 + 2 * 0, 0, HUNTC[i % 8], 0); c.position.x = -1.6 - (i % 3) * 3.4; c.userData = { i, off: 30 + i * 7 + rnd(i, 1) * 5 }; HCARS.push(c); }
const PHONE = new THREE.Group(); { BOX(0.075, 0.15, 0.012, MAT("#141418"), 0, 0, 0, PHONE); } const PHSCR = ctex(256, 512, () => {}); { const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.138), new THREE.MeshBasicMaterial({ map: PHSCR, toneMapped: false })); sc.position.z = 0.007; PHONE.add(sc); } SC.add(PHONE); PHONE.visible = false; const PHONEH = PHONE.clone(); PHONEH.visible = false;
function phoneDraw(mode, t) { redraw(PHSCR, (c, w, h) => { c.fillStyle = "#101418"; c.fillRect(0, 0, w, h); c.textAlign = "center"; c.textBaseline = "middle";
  if (mode === "map") { c.fillStyle = "#dfe6d8"; c.fillRect(0, 60, w, h - 60); c.strokeStyle = "#ffffff"; c.lineWidth = 14; for (const [x0, y0, x1, y1] of [[0, 200, w, 260], [80, 60, w - 60, h], [0, 400, w, 330]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } c.fillStyle = "#9ac46a"; c.fillRect(150, 100, 70, 70);
    const r = 14 + (t * 2 % 1) * 30; c.fillStyle = `rgba(255,60,60,${0.5 - (t * 2 % 1) * 0.5})`; c.beginPath(); c.arc(w / 2, 290, r, 0, 7); c.fill(); c.fillStyle = "#ff3a3a"; c.beginPath(); c.arc(w / 2, 290, 14, 0, 7); c.fill();
    c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, 60); c.fillStyle = "#fff"; c.font = "900 26px Nunito"; c.fillText("STANDORT WIRD GETEILT", w / 2, 32); }
  if (mode === "count") { c.fillStyle = "#e3262b"; c.font = "900 30px Nunito"; c.fillText("TAG 30", w / 2, 140); c.fillStyle = "#fff"; c.font = "900 64px Nunito"; const L = countLeft(t); c.fillText(L <= 0 ? "00:00:00" : "23:59:" + String(clamp(60 - Math.ceil(L), 50, 59)).padStart(2, "0"), w / 2, 250); }
  if (mode === "alert") { c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 36px Nunito"; c.fillText("EILMELDUNG", w / 2, 120); c.font = "900 30px Nunito"; c.fillText("KOPFGELD", w / 2, 220); c.fillStyle = "#ffd21a"; c.font = "900 34px Nunito"; c.fillText("2 MRD €", w / 2, 280); } }); }
// ==================== SET 4: Telefonzelle, Regen-Nacht (x = 3000) ====================
const BOOTH = new THREE.Group(); BOOTH.position.set(3000, 0, 0); SC.add(BOOTH);
{ const wet = new THREE.MeshStandardMaterial({ color: "#2a2a32", roughness: 0.12, metalness: 0.4 }); PLANE(60, 200, wet, BOOTH, 0, 0, -60, 0, -Math.PI / 2); PLANE(10, 200, new THREE.MeshStandardMaterial({ color: "#4a4a50", roughness: 0.2, metalness: 0.3 }), BOOTH, -6, 0.12, -60, 0, -Math.PI / 2);
  for (const sx of [-1, 1]) { let z = 20, k = sx > 0 ? 2 : 5; while (z > -160) { const d = 12 + rnd(k, 3) * 10, h = 14 + rnd(k, 4) * 14; bldg(BOOTH, sx * (sx < 0 ? 18 : 15), z - d / 2, 14, d - 0.5, h, k); z -= d; k++; } }
  const bg = new THREE.Group(); bg.position.set(-8, 0.12, -6); BOOTH.add(bg); BOOTH.userData.b = bg; const fr = MAT("#8a8f96", { metalness: 0.5, roughness: 0.4 });
  for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) BOX(0.08, 2.4, 0.08, fr, x, 1.2, z, bg); BOX(1.2, 0.12, 1.2, fr, 0, 2.42, 0, bg); for (const [x, z, ry] of [[0, -0.55, 0], [-0.55, 0, Math.PI / 2]]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), new THREE.MeshStandardMaterial({ color: "#bfd8e8", transparent: true, opacity: 0.22, roughness: 0.05, side: THREE.DoubleSide })); gl.position.set(x, 1.25, z); gl.rotation.y = ry; bg.add(gl); }
  const sg = ctex(256, 64, (c, w, h) => { c.fillStyle = "#f4f2ea"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a2a30"; c.font = "900 44px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TELEFON", w / 2, h / 2 + 2); }); for (const r of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const p = PLANE(1.1, 0.26, new THREE.MeshBasicMaterial({ map: sg }), bg, Math.sin(r) * 0.61, 2.25, Math.cos(r) * 0.61, r); }
  BOX(0.4, 0.6, 0.2, MAT("#3a3a40"), 0.2, 1.35, -0.44, bg); BOX(0.28, 0.16, 0.02, EMI("#9fe8ff", 0.25), 0.2, 1.5, -0.33, bg); const bl = new THREE.PointLight("#dff0ff", 5, 6, 1.5); bl.position.set(0, 2.2, 0); bg.add(bl);
  for (let z = 10; z > -120; z -= 14) lampPost(BOOTH, -10.2, z, -1); }
const RECEIVER = new THREE.Group(); { BOX(0.07, 0.07, 0.24, MAT("#1a1a1e"), 0, 0, 0, RECEIVER); BOX(0.08, 0.09, 0.07, MAT("#1a1a1e"), 0, -0.03, -0.12, RECEIVER); BOX(0.08, 0.09, 0.07, MAT("#1a1a1e"), 0, -0.03, 0.12, RECEIVER); } BOOTH.userData.b.add(RECEIVER);
const RAINN = 1800, RAING = new THREE.BufferGeometry(); RAING.setAttribute("position", new THREE.BufferAttribute(new Float32Array(RAINN * 6), 3));
const RAIN = new THREE.LineSegments(RAING, new THREE.LineBasicMaterial({ color: "#a8c0d8", transparent: true, opacity: 0.45 })); RAIN.frustumCulled = false; SC.add(RAIN); RAIN.visible = false;
function rainfall(t, c, R = 8) { const P = RAING.attributes.position.array; for (let i = 0; i < RAINN; i++) { let x = c.x + ((rnd(i, 1) * 2 * R - (c.x % (2 * R)) + 4 * R) % (2 * R)) - R, z = c.z + ((rnd(i, 2) * 2 * R - (c.z % (2 * R)) + 4 * R) % (2 * R)) - R, y = (((rnd(i, 3) * 10 - t * 14) % 10) + 10) % 10 - 1;
  P[i * 6] = x; P[i * 6 + 1] = y; P[i * 6 + 2] = z; P[i * 6 + 3] = x + 0.02; P[i * 6 + 4] = y + 0.35; P[i * 6 + 5] = z; } RAING.attributes.position.needsUpdate = true; }
// ==================== SET 5: Wald bei Nacht (x = 4000) ====================
const FOR = new THREE.Group(); FOR.position.set(4000, 0, 0); SC.add(FOR);
const FTREES = []; { const L = []; for (let i = 0; i < 520; i++) { const x = (rnd(i, 1) - 0.5) * 120, z = (rnd(i, 2) - 0.5) * 120; if (Math.hypot(x, z) < 4.5) continue; L.push([x, z, 7 + rnd(i, 3) * 7, rnd(i, 4)]); } FTREES.push(pines(FOR, L, "#1a3a2a")); }
const FGROUND = PLANE(400, 400, MAT("#2a3a24"), FOR, 0, 0, 0, 0, -Math.PI / 2);
for (let i = 0; i < 40; i++) BOX(0.6 + rnd(i, 1), 0.3, 0.6 + rnd(i, 2), MAT("#3a3a34"), (rnd(i, 3) - 0.5) * 30, 0.1, (rnd(i, 4) - 0.5) * 30, FOR);
const DRONE = new THREE.Group(); { BOX(0.5, 0.15, 0.5, MAT("#1a1a1e"), 0, 0, 0, DRONE); for (const [x, z] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) { BOX(0.5, 0.04, 0.06, MAT("#2a2a2e"), x / 2, 0, z / 2, DRONE).rotation.y = Math.atan2(z, x); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.01, 12), MAT("#6a6a70", { transparent: true, opacity: 0.5 })); r.position.set(x, 0.05, z); DRONE.add(r); }
  BOX(0.06, 0.06, 0.06, EMI("#ff2a2a", 3), 0.25, -0.05, 0.25, DRONE); BOX(0.06, 0.06, 0.06, EMI("#3aff6a", 3), -0.25, -0.05, 0.25, DRONE); const sl = new THREE.SpotLight("#e8f4ff", 60, 30, 0.35, 0.5, 1.2); sl.position.set(0, -0.1, 0); DRONE.add(sl); sl.target.position.set(0, -10, 0); DRONE.add(sl.target);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 10, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#dff0ff", transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); cone.position.y = -5; DRONE.add(cone); DRONE.userData.cone = cone; }
FOR.add(DRONE);
const FHUNT = []; for (let i = 0; i < 9; i++) { const p = person2(i + 200, { top: HUNTC[i % 8] }); FOR.add(p.g); BOX(0.08, 0.08, 0.25, EMI("#fff8e0", 2), 0, -0.55, 0.12, p.arms[1]); FHUNT.push(p); }
const MEFOR = person2(1, ME_OPT); FOR.add(MEFOR.g);
const FOIL = ctex(512, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#f8d870"); g.addColorStop(0.5, "#b8862a"); g.addColorStop(1, "#ffe9a0"); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 220; i++) { c.strokeStyle = rnd(i, 1) < 0.5 ? "rgba(255,255,220,0.6)" : "rgba(90,60,10,0.45)"; c.lineWidth = 1 + rnd(i, 2) * 3; c.beginPath(); c.moveTo(rnd(i, 3) * w, rnd(i, 4) * h); c.lineTo(rnd(i, 5) * w, rnd(i, 6) * h); c.stroke(); } });
const BLANKET = new THREE.Group(); CAM.add(BLANKET); BLANKET.visible = false; { const fm = new THREE.MeshStandardMaterial({ map: FOIL, metalness: 0.2, roughness: 0.35, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: FOIL, emissiveIntensity: 0.75 });
  for (let k = 0; k < 12; k++) { const g = new THREE.PlaneGeometry(0.16, 0.16, 6, 6), P = g.attributes.position.array; for (let i = 0; i < P.length; i += 3) P[i + 2] = (rnd(i + k * 100, 7) - 0.5) * 0.03; g.computeVertexNormals(); const m = new THREE.Mesh(g, fm); const a = k / 12 * 6.283; m.position.set(Math.cos(a) * (0.17 + rnd(k, 3) * 0.03), Math.sin(a) * (0.3 + rnd(k, 4) * 0.04), -0.3); m.lookAt(0, 0, 0.3); m.rotateZ(rnd(k, 8)); BLANKET.add(m); } }
// ==================== SET 6: Murats Garage (x = 5000) ====================
const GAR = new THREE.Group(); GAR.position.set(5000, 0, 0); SC.add(GAR);
{ const con = ctex(256, 256, (c, w, h) => { c.fillStyle = "#8a8880"; c.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#7a7870" : "#9a988e"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 3, 3); } }); con.wrapS = con.wrapT = THREE.RepeatWrapping; con.repeat.set(3, 3);
  const cm = new THREE.MeshStandardMaterial({ map: con, roughness: 0.85 }); PLANE(8, 10, cm, GAR, 0, 0, 0, 0, -Math.PI / 2); PLANE(8, 10, MAT("#6a6862"), GAR, 0, 3, 0, 0, Math.PI / 2);
  const brick = ctex(256, 256, (c, w, h) => { c.fillStyle = "#9a5a42"; c.fillRect(0, 0, w, h); c.fillStyle = "#7a4632"; for (let y = 0; y < h; y += 24) { c.fillRect(0, y, w, 3); for (let x = (y / 24 % 2) * 24; x < w; x += 48) c.fillRect(x, y, 3, 24); } }); brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(3, 1.2);
  const bm = new THREE.MeshStandardMaterial({ map: brick, roughness: 0.9 }); PLANE(10, 3, bm, GAR, -4, 1.5, 0, Math.PI / 2); PLANE(10, 3, bm, GAR, 4, 1.5, 0, -Math.PI / 2); PLANE(8, 3, bm, GAR, 0, 1.5, 5, Math.PI);
  PLANE(2, 3, bm, GAR, -3, 1.5, -5); PLANE(2, 3, bm, GAR, 3, 1.5, -5); PLANE(4, 0.5, bm, GAR, 0, 2.75, -5);
  // Sofa, Werkbank, Regal, Matratze
  BOX(2.2, 0.45, 0.9, MAT("#5a3a5a"), -2.6, 0.25, 2.5, GAR).rotation.y = Math.PI / 2; BOX(0.25, 0.6, 2.2, MAT("#5a3a5a"), -3.75, 0.6, 2.5, GAR);
  BOX(2.4, 0.08, 0.7, MAT("#8a6a4a"), 2.6, 0.9, 3.0, GAR).rotation.y = Math.PI / 2; for (let i = 0; i < 8; i++) BOX(0.2 + rnd(i, 1) * 0.3, 0.15 + rnd(i, 2) * 0.3, 0.2 + rnd(i, 3) * 0.2, MAT(CLO[i % 10]), 2.7 + (rnd(i, 4) - 0.5) * 0.4, 1.0 + rnd(i, 5) * 0.1, 2.0 + i * 0.25, GAR);
  BOX(1.4, 0.2, 2.0, MAT("#c8c0b0"), -2.9, 0.1, -1.6, GAR); for (let i = 0; i < 12; i++) BOX(0.3, 0.4, 0.3, MAT(i % 2 ? "#b8a078" : "#a89068"), 3.3, 0.2 + (i % 3) * 0.42, -3.5 + Math.floor(i / 3) * 0.4, GAR); }
const GARTV = ctex(512, 288, (c, w, h) => { c.fillStyle = "#101418"; c.fillRect(0, 0, w, h); }); { BOX(1.7, 1.0, 0.08, MAT("#111"), 0, 1.9, 4.95, GAR); const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshBasicMaterial({ map: GARTV, toneMapped: false })); tv.position.set(0, 1.9, 4.9); tv.rotation.y = Math.PI; GAR.add(tv); }
const ROLL = new THREE.Group(); ROLL.position.set(0, 0, -5); GAR.add(ROLL); { for (let k = 0; k < 14; k++) BOX(4, 0.2, 0.06, MAT(k % 2 ? "#7a8088" : "#6a7078", { metalness: 0.5, roughness: 0.5 }), 0, 0.1 + k * 0.2, 0, ROLL); }
const BULB = new THREE.PointLight("#ffd8a0", 14, 14, 1.4); BULB.position.set(0, 2.7, 1); GAR.add(BULB); BOX(0.12, 0.16, 0.12, EMI("#ffe0a0", 3), 0, 2.82, 1, GAR);
const OUTL = new THREE.SpotLight("#dfe8ff", 0, 25, 0.6, 0.5, 1.2); OUTL.position.set(0, 2.5, -9); OUTL.target.position.set(0, 0.5, 2); GAR.add(OUTL); GAR.add(OUTL.target);
const GHUNT = []; for (let i = 0; i < 10; i++) { const p = withPhone(person2(i + 300, { top: HUNTC[i % 8] })); p.phone.visible = false; GAR.add(p.g); GHUNT.push(p); }
const MURG = withPhone(person2(3, MUROPT), 1, "#9fe8ff"); GAR.add(MURG.g); MURG.phone.visible = false;
const MUROLD = withPhone(person2(3, MUROPT)); SC.add(MUROLD.g); MUROLD.g.visible = false; // Murat am Telefon (Garage, Tag 7)
const RECV2 = RECEIVER.clone(); SC.add(RECV2); RECV2.visible = false;
// Hände an der Kamera (blauer Hoodie)
const HANDS = new THREE.Group(); CAM.add(HANDS); HANDS.visible = false;
const HAND = [-1, 1].map((sd) => { const g = new THREE.Group(); g.position.set(sd * 0.09, -0.17, -0.45); HANDS.add(g); BOX(0.1, 0.09, 0.34, MAT(ME_OPT.top), 0, 0, 0.2, g); BOX(0.085, 0.05, 0.12, MAT(ME_OPT.skin), 0, -0.005, -0.06, g); for (let f = 0; f < 4; f++) BOX(0.018, 0.022, 0.07, MAT(ME_OPT.skin), -0.03 + f * 0.02, -0.01, -0.15, g); BOX(0.02, 0.022, 0.06, MAT(ME_OPT.skin), sd * -0.05, -0.01, -0.08, g).rotation.y = sd * 0.5; return { g }; });
const SETS = { CITY, UB, HWY, BOOTH, FOR, GAR };
function showSet(n) { for (const k in SETS) SETS[k].visible = k === n; }
function render3D() { R3.render(SC, CAM); return glc; }
HAND[1].g.add(COFFEE); COFFEE.position.set(0, 0.05, -0.1); COFFEE.visible = false; HAND[1].g.add(PHONEH); PHONEH.position.set(0, 0.03, -0.12); PHONEH.rotation.x = -1.2; HAND[1].g.add(RECV2); RECV2.position.set(0, 0.05, -0.1);
// Wärmebild: Menschen im Wald auf Ebene 1 (heiß)
const TCOLD = new THREE.MeshLambertMaterial({ color: "#1c0a3c" }), TTREE = new THREE.MeshLambertMaterial({ color: "#4a1a6a" }), THOT = new THREE.MeshBasicMaterial({ color: "#ffe27a" });
FHUNT.forEach((p) => p.g.traverse((o) => o.layers.enable(1))); MEFOR.g.traverse((o) => o.layers.enable(1));
function thermalRender(meHot) { MEFOR.g.traverse((o) => (meHot ? o.layers.enable(1) : o.layers.disable(1))); const bg = SC.background, fog = SC.fog; SC.background = new THREE.Color("#12062a"); SC.fog = null; const sw = []; FOR.traverse((o) => { if (o.isMesh && !o.layers.isEnabled(1) && o !== DRONE.userData.cone) { sw.push([o, o.material]); o.material = o.isInstancedMesh ? TTREE : TCOLD; } }); DRONE.userData.cone.visible = false; R3.render(SC, CAM); sw.forEach(([o, m]) => (o.material = m));
  R3.autoClear = false; R3.clearDepth(); SC.background = null; SC.overrideMaterial = THOT; CAM.layers.set(1); R3.render(SC, CAM); CAM.layers.set(0); R3.autoClear = true; SC.overrideMaterial = null; SC.background = bg; SC.fog = fog; return glc; }
// ===== Video 22: 2D-Nachbearbeitung (Tilt-Shift, Bloom, Grading) + HUD =====
const blurC = document.createElement("canvas"); blurC.width = W; blurC.height = H; const bctx = blurC.getContext("2d");
const bloomC = document.createElement("canvas"); bloomC.width = W / 4; bloomC.height = H / 4; const blctx = bloomC.getContext("2d");
function composite(src, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(src, 0, 0, W, H);
  if ((o.bloom ?? 0) > 0) { blctx.filter = "brightness(0.9) contrast(2.2) blur(10px)"; blctx.clearRect(0, 0, W / 4, H / 4); blctx.drawImage(src, 0, 0, W / 4, H / 4); blctx.filter = "none"; ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = o.bloom; ctx.drawImage(bloomC, 0, 0, W, H); ctx.restore(); }
  bctx.globalCompositeOperation = "source-over"; bctx.clearRect(0, 0, W, H); bctx.filter = `blur(${o.blur ?? 9}px)`; bctx.drawImage(buf, 0, 0, W, H); bctx.filter = "none";
  if ((o.soft ?? 0) > 0) { ctx.save(); ctx.globalAlpha = o.soft; ctx.drawImage(blurC, 0, 0); ctx.restore(); }
  const g = bctx.createLinearGradient(0, 0, 0, H), a0 = o.mid0 ?? 0.3, a1 = o.mid1 ?? 0.74; g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(a0 - 0.14, "rgba(0,0,0,0.85)"); g.addColorStop(a0, "rgba(0,0,0,0)"); g.addColorStop(a1, "rgba(0,0,0,0)"); g.addColorStop(Math.min(1, a1 + 0.14), "rgba(0,0,0,0.85)"); g.addColorStop(1, "rgba(0,0,0,1)");
  bctx.globalCompositeOperation = "destination-in"; bctx.fillStyle = g; bctx.fillRect(0, 0, W, H); bctx.globalCompositeOperation = "source-over";
  ctx.drawImage(blurC, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = o.tint || "rgba(255,200,140,0.18)"; ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, 480, W / 2, H / 2, 1250); v.addColorStop(0, "rgba(10,8,12,0)"); v.addColorStop(1, `rgba(10,8,12,${o.vig ?? 0.3})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
// Wärmebild-Overlay (Drohne)
function thermalHud(t, lost) { screen(); ctx.save(); ctx.strokeStyle = "#ffffffd0"; ctx.lineWidth = 5; const m = 90, l = 80;
  for (const [x, y, sx, sy] of [[m, 330, 1, 1], [W - m, 330, -1, 1], [m, H - 420, 1, -1], [W - m, H - 420, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + sy * l); ctx.lineTo(x, y); ctx.lineTo(x + sx * l, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(W / 2 - 40, H / 2 - 120); ctx.lineTo(W / 2 + 40, H / 2 - 120); ctx.moveTo(W / 2, H / 2 - 160); ctx.lineTo(W / 2, H / 2 - 80); ctx.stroke();
  text("WÄRMEBILD  x40", 300, 380, 34, { font: "Nunito", weight: "900", fill: "#ffffffd8" }); if (Math.floor(t * 2) % 2 === 0) text("● LIVE", W - 220, 380, 34, { font: "Nunito", weight: "900", fill: "#ff4a4a" });
  if (lost) { const u = ramp(t, T.sieht + 0.3, T.sieht + 0.6); ctx.globalAlpha = u; rrect(W / 2 - 280, 820, 560, 110, 26, "#1a0606D8", { lw: 5 }); text("KEIN SIGNAL", W / 2, 878, 64, { font: "Nunito", weight: "900", fill: "#ff4a4a" }); }
  ctx.restore(); }
// HUD links (Ort · Tag · Kopfgeld) wie im Referenzstil, aber eigene Schrift
function hudBox(lab, val, col = "#ffe14a", sc = 1, y = 230) { screen(); ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc);
  const w = Math.max(400, val.length * 48 + 110); rrect(-w / 2, -95, w, 190, 30, "#0c1420D8", { lw: 6 });
  text(lab, 0, -50, 32, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 90, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const pop = (t, t0) => 1 + 0.18 * Math.max(0, 1 - (t - t0) / 0.25) * Math.sin(clamp((t - t0) / 0.25) * Math.PI);
function sideHud(t, place, day, amount, acol, t0) { screen(); ctx.save(); const a = clamp((t - t0) / 0.3); ctx.globalAlpha = a; ctx.translate(70 - (1 - a) * 40, 640); ctx.textAlign = "left"; ctx.shadowColor = "#000000b0"; ctx.shadowBlur = 12;
  const tx = (s, y, size, fill) => { ctx.font = `900 ${size}px Nunito`; ctx.fillStyle = fill; ctx.textBaseline = "middle"; ctx.fillText(s, 0, y); };
  tx(place, 0, 40, "#ffffff"); tx("TAG", 46, 22, "#ffffffb0"); tx(day, 84, 46, "#ffffff"); tx("KOPFGELD", 132, 22, "#ffffffb0"); tx(amount, 168, 40, acol); ctx.restore(); }
function hud(t, s) {
  if (t < T.s1 - 0.1 || t > T.s12 + 0.25) { if (t > T.a1 + 0.2 && t < T.s1) { const u = back(clamp((t - T.eil - 0.1) / 0.25)); if (t > T.eil + 0.1) hudBox("EILMELDUNG", "1.000.000.000 €", "#ffd21a", u * pop(t, T.eil + 0.1)); } return; }
  const n = SETOF[s.n]; if (s.n === "thermal" || s.n === "thermal2") return;
  const P = { CITY: ["BERLIN", "1 / 30"], UB: ["BERLIN", "1 / 30"], HWY: ["A10 · BRANDENBURG", "2 / 30"], BOOTH: ["LEIPZIG", "7 / 30"], FOR: ["HARZ", "18 / 30"], GAR: ["HAMBURG", s.n === "murat" ? "7 / 30" : "30 / 30"] }[n];
  let amt = "1.000.000.000 €", col = "#ffd21a";
  if (t > T.ueber && t < T.a2) { amt = "ÜBERLEBT ✓"; col = "#5dff8a"; }
  if (t > T.zwei2) { amt = "2.000.000.000 €"; col = "#ff4a4a"; P[1] = "1 / 30"; }
  const t0 = { CITY: T.s1, UB: T.tueren, HWY: T.s3, BOOTH: T.s5, FOR: T.decke, GAR: s.n === "murat" ? T.k1 : T.s9 }[n];
  sideHud(t, P[0], P[1], amt, col, s.n === "twist" && t > T.zwei2 ? T.zwei2 : t0);
  // Countdown
  if (t > T.noch - 0.2 && t < T.ueber) { const L = countLeft(t), v = L <= 0 ? "00:00" : "00:" + String(Math.ceil(L)).padStart(2, "0"); hudBox("NOCH", v, L <= 3 ? "#ff4a4a" : "#ffffff", back(clamp((t - T.noch + 0.2) / 0.25)) * (L <= 3 ? pop(t, [T.drei, T.zwei, T.eins].filter((x) => x <= t).pop() || 0) : 1)); }
  if (t > T.zwei2 - 0.1 && t < T.auf + 0.3) { const u = back(clamp((t - T.zwei2 + 0.1) / 0.25)); hudBox("NEUES KOPFGELD", "2.000.000.000 €", "#ff4a4a", u * pop(t, T.zwei2)); }
}
// ===== Video 22: Szenenablauf, Kamera, Rendern =====
let BLACK = 0, WHITE = 0, THERM = 0;
const SCN = () => [[T.a1, "hook"], [T.s1, "alarm"], [T.x1, "face"], [T.s2, "shout"], [T.tueren - 0.1, "run"], [T.s3, "train"], [T.wirf, "phone"], [T.wirf + 1.6, "throw"], [T.s5, "chase"], [T.k1, "booth"], [T.s7, "murat"], [T.decke, "thermal"], [T.sieht, "blanket"], [T.s9, "thermal2"], [T.s11, "garage"], [T.a2, "won"], [1e9, "twist"]];
function sceneAt(t) { const L = SCN(); for (let i = 0; i < L.length; i++) if (t < L[i][0]) return { n: L[i][1], a: i ? L[i - 1][0] : 0, b: L[i][0] }; }
function kf(K, t) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => { let w = B[k]; if (k === 4) { while (w - v > Math.PI) w -= 2 * Math.PI; while (w - v < -Math.PI) w += 2 * Math.PI; } return lerp(v, w, u); }); }
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
const E = 1.77; // Augenhöhe (Gehweg 0,12)
const SETOF = { hook: "CITY", alarm: "CITY", face: "CITY", shout: "CITY", run: "CITY", train: "UB", phone: "HWY", throw: "HWY", chase: "HWY", booth: "BOOTH", murat: "GAR", thermal: "FOR", blanket: "FOR", thermal2: "FOR", garage: "GAR", won: "GAR", twist: "GAR" };
function countLeft(t) { if (t < T.noch) return 10; if (t < T.drei) return lerp(10, 3, (t - T.noch) / (T.drei - T.noch)); if (t < T.zwei) return lerp(3, 2, (t - T.drei) / (T.zwei - T.drei)); if (t < T.eins) return lerp(2, 1, (t - T.zwei) / (T.eins - T.zwei)); return Math.max(0, 1 - (t - T.eins) / 0.7); }
const T0 = () => T.wirf + 0.85; // Lkw unter der Brücke
const truckZ = (t) => -(t - T0()) * 20;
function camFor(s, t) {
  switch (s.n) {
    case "hook": return kf([L(0, 3, 46, 50, 0, 10, -60, 52), L(s.b, -5, 7, 10, -6, 6, -30, 56)], t);
    case "alarm": { const yS = yawTo(-9, 0, -16.7, -12), pS = pitTo(-9, E, 0, -16.7, 9, -12); return kf([[s.a, -9, E, 0, 0.05, -0.12, 60], [T.eil + 0.3, -9, E, 0, 0.0, -0.08, 60], [T.eil + 1.4, -9, E, 0, yS, pS, 56], [s.b, -9, E, 0.2, yS, pS, 50]], t); }
    case "face": { const a = lerp(0.7, 2.1, eio(ramp(t, s.a, s.b))), r = lerp(3.2, 2.4, ramp(t, s.a, s.b)); return L(t, -9 + Math.sin(a) * r, lerp(0.5, 1.1, ramp(t, s.a, s.b)), Math.cos(a) * r, -9, 1.55, 0, 52); }
    case "shout": return kf([[s.a, -9, E, 0, yawTo(-9, 0, -8.2, -2.2), -0.05, 58], [s.b, -9, E, 0.1, yawTo(-9, 0, -8.2, -2.2) + 0.2, -0.02, 60]], t);
    case "run": { const u = ramp(t, s.a, s.b), x = lerp(-9, -9.8, u), z = lerp(0, -7.5, eio(u) * 0.9 + u * 0.1); return [t, x, E - ramp(t, s.b - 0.3, s.b) * 0.5, z, yawTo(-9, 0, -10, -12) + Math.sin(t * 2) * 0.05, -0.15 - ramp(t, s.b - 0.6, s.b) * 0.3, 66]; }
    case "train": return kf([[s.a, 0.9, 1.5, 1.9, yawTo(0.9, 1.9, -1.4, -0.3), -0.03, 66], [T.schaff - 0.2, 0.9, 1.5, 1.7, yawTo(0.9, 1.7, -1.4, -0.1), -0.03, 62], [s.b, 1.0, 1.45, 1.6, yawTo(1.0, 1.6, -1.4, 0.3), -0.02, 58]], t);
    case "phone": return kf([[s.a, 4, 8.0, 1.0, Math.PI, -0.75, 56], [T.handy + 1.0, 4, 8.0, 1.0, Math.PI, -0.85, 52], [T.handy + 2.6, 4, 8.0, 1.2, Math.PI + 0.1, -0.35, 58], [s.b, 4, 8.0, 1.2, Math.PI - 0.05, -0.55, 60]], t);
    case "throw": return kf([[s.a, 4, 8.0, 1.2, Math.PI - 0.05, -0.55, 60], [s.a + 0.5, 4.1, 8.1, 1.3, Math.PI - 0.1, -0.7, 60], [s.b, 4, 8.0, 0.9, -0.1, -0.95, 60]], t);
    case "chase": { const tz = truckZ(t), k = ramp(t, s.a, s.b); return L(t, lerp(9, 22, k), lerp(12, 34, k), tz + lerp(30, 60, k), 4, 1, tz + lerp(5, -10, k), 54); }
    case "booth": return kf([[s.a, -9.2, E, 3.0, yawTo(-9.2, 3, -8, -6), -0.02, 58], [T.murat - 0.2, -8.2, E, -4.6, yawTo(-8.2, -4.6, -7.8, -6.5), -0.1, 58], [T.murat + 0.7, -8.0, E, -5.7, 0.75, -0.02, 62], [s.b, -8.0, E, -5.8, 0.9, 0.0, 60]], t);
    case "murat": return kf([L(s.a, 0.6, 1.4, -1.8, 0.45, 1.7, 1.2, 50), L(T.s6 - 0.3, 0.7, 1.45, -1.2, 0.5, 1.7, 1.4, 46), L(s.b, 0.8, 1.5, -0.7, 0.6, 1.7, 1.6, 40)], t);
    case "thermal": case "thermal2": { const a = t * 0.06; return [t, Math.sin(a) * 1.5, 42 - ramp(t, s.a, s.b) * 4, Math.cos(a) * 1.5, a * 2, -1.5, 34]; }
    case "blanket": return kf([[s.a, 0, 0.55, 0, 0.3, 1.2, 70], [T.s8 + 2.6, 0, 0.5, 0, 0.6, 1.36, 66], [s.b, 0, 0.5, 0, 0.9, 1.4, 64]], t);
    case "garage": return kf([[s.a, 0.5, E - 0.12, 2.6, 0.05, -0.2, 58], [T.noch + 0.3, 0.5, E - 0.12, 2.6, 0.0, -0.55, 56], [T.x3 - 0.3, 0.5, E - 0.12, 2.6, 0.0, -0.1, 60], [T.k2, 0.5, E - 0.12, 2.8, -0.05, -0.05, 62], [T.drei, 0.5, E - 0.12, 2.9, 0, -0.02, 58], [s.b, 0.5, E - 0.12, 2.9, 0, -0.02, 50]], t);
    case "won": { const a = lerp(-0.7, 0.7, eio(ramp(t, s.a, s.b))); return L(t, 0.2 + Math.sin(a) * 2.2, 0.5, 2.3 + Math.cos(a) * 2.2, 0.2, 1.3, 1.6, 54); }
    case "twist": { if (t < T.auf - 0.2) return kf([L(s.a, 0.4, 2.1, -1.8, 0.3, 1.7, 4.9, 50), L(T.zwei2 + 0.3, 0.3, 2.1, -0.8, 0.3, 1.6, 4.9, 44), L(T.auf - 0.2, 0.3, 2.0, -0.2, 0.3, 1.7, 4.9, 40)], t);
      return kf([[T.auf - 0.2, 0.5, E - 0.12, 2.7, 0, -0.05, 60], [T.ende, 0.5, E - 0.12, 3.4, 0, -0.03, 54]], t); }
  }
}
function setupCamera(t, s) {
  const [, x, y, z, yaw, pitch, fov] = camFor(s, t), set = SETS[SETOF[s.n]];
  const walk = s.n === "run" ? 2 : s.n === "booth" ? ramp(t, s.a, s.a + 0.3) * (1 - ramp(t, T.murat - 0.4, T.murat)) : 0, bob = walk * Math.sin(t * (s.n === "run" ? 14 : 8)) * 0.03;
  const shk = (s.n === "train" && t > T.schaff - 0.3 && t < T.schaff + 0.4 ? 0.02 : 0) + (s.n === "garage" && t > T.x3 - 0.1 && t < T.x3 + 0.6 ? 0.03 : 0);
  CAM.position.set(set.position.x + x + noise(t * 30, 1) * shk, y + bob + noise(t * 30, 2) * shk, set.position.z + z); CAM.fov = fov; CAM.updateProjectionMatrix();
  CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + noise(t * 25, 3) * shk, -yaw, Math.sin(t * 0.45) * 0.008 + walk * Math.sin(t * 7) * 0.012); CAM.updateMatrixWorld(true);
}
const _col = new THREE.Color(), _v = V3();
function lightsFor(s, t) {
  const n = SETOF[s.n]; SC.background = null; SKY.visible = true; SC.fog = FOG; SC.environment = ENV; R3.toneMappingExposure = 1.05; RAIN.visible = false; SUNL.castShadow = true;
  const sun = (dx, dy, dz) => { SUNL.position.set(CAM.position.x + dx, dy, CAM.position.z + dz); SUNL.target.position.set(CAM.position.x, 0, CAM.position.z - 6); };
  if (n === "CITY") { skyU.top.value.set("#2a3a72"); skyU.hor.value.set("#ff9a5a"); FOG.color.set("#b8786a"); FOG.near = 60; FOG.far = 520; HEMI.color.set("#ffc8a0"); HEMI.groundColor.set("#3a3050"); HEMI.intensity = 0.85; SUNL.color.set("#ff9a50"); SUNL.intensity = 2.4; sun(-30, 18, -60); R3.toneMappingExposure = 1.1; }
  if (n === "UB") { SKY.visible = false; SC.background = _col.set("#1a1a1e"); SC.environment = null; HEMI.color.set("#fff8f0"); HEMI.groundColor.set("#5a5a60"); HEMI.intensity = 1.0; SUNL.intensity = 0; SC.fog = null; }
  if (n === "HWY") { skyU.top.value.set("#4a8ae0"); skyU.hor.value.set("#ffd8a8"); FOG.color.set("#e8d8c8"); FOG.near = 120; FOG.far = 900; HEMI.color.set("#e8f0ff"); HEMI.groundColor.set("#6a7a4a"); HEMI.intensity = 1.0; SUNL.color.set("#ffe0b0"); SUNL.intensity = 2.4; SUNL.shadow.camera.left = SUNL.shadow.camera.bottom = -40; SUNL.shadow.camera.right = SUNL.shadow.camera.top = 40; SUNL.shadow.camera.updateProjectionMatrix(); sun(40, 30, -20); }
  else { SUNL.shadow.camera.left = SUNL.shadow.camera.bottom = -14; SUNL.shadow.camera.right = SUNL.shadow.camera.top = 14; SUNL.shadow.camera.updateProjectionMatrix(); }
  if (n === "BOOTH") { skyU.top.value.set("#04060c"); skyU.hor.value.set("#1a2232"); FOG.color.set("#141a26"); FOG.near = 8; FOG.far = 90; HEMI.color.set("#8aa0c8"); HEMI.groundColor.set("#1a1a22"); HEMI.intensity = 0.35; SUNL.intensity = 0; SC.environment = null; RAIN.visible = true; R3.toneMappingExposure = 1.25; }
  if (n === "FOR") { skyU.top.value.set("#08101e"); skyU.hor.value.set("#1a2a48"); FOG.color.set("#0a1222"); FOG.near = 4; FOG.far = 70; HEMI.color.set("#6a8aff"); HEMI.groundColor.set("#0a0a12"); HEMI.intensity = 0.25; SUNL.intensity = 0; SC.environment = null; R3.toneMappingExposure = 1.3; }
  if (n === "GAR") { SKY.visible = false; SC.background = _col.set("#05070c"); SC.environment = null; SC.fog = null; HEMI.color.set("#ffe8d0"); HEMI.groundColor.set("#3a3028"); HEMI.intensity = 0.45; SUNL.intensity = 0; }
}
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function placeP(p, x, z, mode, t, y = 0) { posePerson(p, t, mode); p.g.position.x = x; p.g.position.z = z; p.g.position.y += y; p.g.rotation.x = 0; p.g.visible = true; }
function face(p, x, z) { p.g.rotation.y = Math.atan2(x - p.g.position.x, z - p.g.position.z); }
function updateScene(t, s) {
  const n = SETOF[s.n]; showSet(n); lightsFor(s, t); HANDS.visible = false; HAND.forEach((h) => (h.g.visible = false)); COFFEE.visible = PHONEH.visible = RECV2.visible = false; MEFULL.g.visible = MUROLD.g.visible = false; PHONE.visible = false; BLANKET.visible = false;
  const cx = CAM.position.x, cz = CAM.position.z;
  // ----- Berlin -----
  if (n === "CITY") { setScreens(t < T.eil ? 0 : 1, t > T.eil && Math.floor(t * 3) % 2 === 0);
    SCREENS.forEach((S) => (S.L.intensity = t < T.eil ? 3 : 6 + Math.sin(t * 18) * 2));
    CCARS.forEach((c) => { const u = c.userData, d = t < T.x1 ? t * u.sp : T.x1 * u.sp + (t - T.x1) * u.sp * 0.2; c.position.z = u.lane > 0 ? ((u.z0 + d + 200) % 220) - 200 : ((u.z0 - d) % 220 + 220) % 220 - 200; });
    const turn = ramp(t, T.jaeger, T.jaeger + 1.6), chase = ramp(t, T.s2, T.s2 + 1.2), meX = s.n === "run" ? cx : -9, meZ = s.n === "run" ? cz : 0;
    CROWD.forEach((p, i) => { const d0 = Math.hypot(p.home.x - meX, p.home.z - meZ); let x = p.home.x, z = p.home.z, mode = "stand";
      if (p.walk && t < T.eil + 0.5) { z = p.home.z + ((p.walk * t * 1.2 + 60) % 30) - 15; mode = "walk"; p.g.rotation.y = p.walk > 0 ? 0 : Math.PI; }
      const close = d0 < 14, gx = meX, gz = meZ + (s.n === "run" ? 2.5 : 0); if (t > T.x1 && close) { const k = ramp(t, T.x1 + 0.2 + rnd(i, 7) * 0.6, T.s2 + 3); const dx = gx - x, dz = gz - z, dd = Math.hypot(dx, dz) || 1; const step = Math.min(dd - 1.2, k * 9); x += dx / dd * step; z += dz / dd * step; mode = k > 0 && k < 1 ? (t > T.s2 ? "run" : "walk") : "stand"; }
      if (s.n === "run" && p.home.z < cz) { x = p.home.x; z = p.home.z; mode = "stand"; } placeP(p, x, z, mode, t, 0.12); if (Math.hypot(x - cx, z - cz) < 1.1) p.g.visible = false; if (!(p.walk && t < T.eil + 0.5) || t > T.eil + 0.5) { if (t > T.eil) face(p, t > T.jaeger + rnd(i, 4) * 1.2 ? meX : x + 0.3, t > T.jaeger + rnd(i, 4) * 1.2 ? meZ : z + 1); }
      p.phone.visible = t > T.eil + rnd(i, 5) * 0.6; if (p.phone.visible && mode !== "run") { p.arms[1].rotation.x = t > T.jaeger + 0.5 + rnd(i, 4) && i % 3 === 0 ? -1.5 : -1.1; p.head.rotation.x = t < T.jaeger + rnd(i, 4) * 1.2 ? 0.35 : 0; }
      p.mouth.scale.y = t > T.x1 && close ? 1.5 + Math.abs(Math.sin(t * 9 + i)) : 1; });
    SHOUTER.g.visible = t > T.s1; if (SHOUTER.g.visible) { const k = ramp(t, T.s2, T.s2 + 1); placeP(SHOUTER, lerp(-8.2, -9.6, k), lerp(-2.2, -1, k), t > T.s2 ? "run" : "stand", t, 0.12); face(SHOUTER, -9, 0); SHOUTER.arms[0].rotation.x = t > T.x1 ? -1.6 : 0; SHOUTER.mouth.scale.y = talkM(t, T.x1, T.s2, 3.5); SHOUTER.phone.visible = true; SHOUTER.arms[1].rotation.x = -1.0; }
    if (s.n === "face") CROWD.forEach((p) => { if (p.g.position.x > -9.6 && Math.hypot(p.g.position.x + 9, p.g.position.z) < 3.6) p.g.visible = false; });
    if (s.n === "hook" || s.n === "face") { MEFULL.g.visible = true; posePerson(MEFULL, t, "stand"); MEFULL.g.position.set(-9, 0.12, 0); MEFULL.g.rotation.y = s.n === "face" ? Math.PI * 0.6 : Math.PI; MEFULL.head.rotation.x = s.n === "face" ? -0.35 + ramp(t, T.jaeger, T.jaeger + 0.8) * 0.35 : 0; MEFULL.head.rotation.y = s.n === "face" ? ramp(t, T.jaeger, T.jaeger + 1) * 0.6 * Math.sin(t * 2) : 0; MEFULL.arms[1].rotation.x = -0.8; }
    if (s.n === "alarm" || s.n === "shout") { HANDS.visible = true; HAND[1].g.visible = true; COFFEE.visible = true; HAND[1].g.position.set(0.1, -0.19 + (s.n === "shout" ? 0.02 : 0), -0.5); HAND[1].g.rotation.set(0.25, -0.15, 0); }
    if (s.n === "run") { HANDS.visible = true; HAND.forEach((h, k) => { h.g.visible = true; const ph = Math.sin(t * 14 + k * Math.PI); h.g.position.set((k ? 1 : -1) * 0.12, -0.25 + ph * 0.06, -0.45 + ph * 0.08); h.g.rotation.set(0.6 + ph * 0.3, 0, (k ? 1 : -1) * 0.3); }); }
  }
  // ----- U-Bahn -----
  if (n === "UB") { const cl = eio(ramp(t, T.schaff - 0.65, T.schaff - 0.2)); DOORS.forEach((d) => d.position.set(-1.4, 0, d.userData.sd * lerp(1.06, 0.355, cl)));
    const go = Math.max(0, t - T.schaff - 0.2); PLAT.position.z = go * go * 2.4;
    UBH.forEach((p, i) => { const arr = T.schaff - 0.3 + i * 0.25, k = ramp(t, s.a - 0.2, arr); const z0 = -14 - i * 2.2, zt = [0, -0.35, 0.35, -1.4, 1.4, -2.6, 2.6, -0.2][i]; placeP(p, lerp(-4.5 + (i % 2) * 1.5, -2.0 - (i % 2) * 0.6, k), lerp(z0, zt, k), k < 1 ? "run" : "stand", t + i, 0.05); face(p, 0, zt + PLAT.position.z * 0);
      if (k >= 1) { p.arms.forEach((a, j) => { a.rotation.x = -1.6 + Math.sin(t * 12 + j + i) * 0.4 * (t < T.schaff + 1.5 ? 1 : 0); }); p.mouth.scale.y = 2.5 + Math.sin(t * 9 + i); } }); }
  // ----- Autobahn -----
  if (n === "HWY") { const tz = truckZ(t); TRUCK.position.set(4.2, 0, tz + 1); for (let i = 0; i < 4; i++) HWY.userData["w" + i].rotation.z = t * 0.8 + i;
    HCARS.forEach((c, i) => { const u = c.userData, st = T.tausend - 1.2; c.visible = t > st - 3; c.position.x = 1.8 + (i % 3) * 3.3; const z = t < st ? 400 : tz + 7 + i * 2.6 + 300 * Math.max(0, 1 - (t - st) / 2.6) ** 2; c.position.z = z; c.position.y = Math.abs(Math.sin(t * 14 + i)) * 0.03; });
    const held = s.n === "phone" || (s.n === "throw" && t < s.a + 0.45);
    if (held) { HANDS.visible = true; HAND[1].g.visible = true; PHONEH.visible = true; phoneDraw("map", t); const u = s.n === "throw" ? ramp(t, s.a, s.a + 0.45) : 0; HAND[1].g.position.set(0.06 + u * 0.08, -0.13 + u * 0.1, -0.36 - u * 0.15); HAND[1].g.rotation.set(0.9 - u * 1.4, -0.1, 0); }
    if (s.n === "throw" && t >= s.a + 0.45 || s.n === "chase") { PHONE.visible = true; const t0 = T.wirf + 0.45, u = clamp((t - t0) / 0.5), land = V3(HWY.position.x + 4.2, 3.8 + 0.02, truckZ(t0 + 0.5) + 1.5); _v.set(HWY.position.x + 4.05, 7.9, 0.85);
      if (u < 1) { PHONE.position.set(lerp(_v.x, land.x, u), lerp(_v.y, land.y, u) + Math.sin(u * Math.PI) * 0.5, lerp(_v.z, land.z, u)); PHONE.rotation.set(t * 9, t * 5, 0); } else { PHONE.position.set(land.x, 3.83, truckZ(t) + 1 + 0.5); PHONE.rotation.set(-Math.PI / 2, 0, 0.4); }
      phoneDraw("map", t); PHONE.scale.setScalar(s.n === "chase" ? 6 : 1); } }
  // ----- Telefonzelle -----
  if (n === "BOOTH") { rainfall(t, CAM.position); const B = BOOTH.userData.b; const lift = t > T.murat - 0.1; RECEIVER.visible = !lift; RECEIVER.position.set(0.2, 1.3 + (!lift && t > T.klingel ? Math.abs(Math.sin(t * 40)) * 0.006 : 0), -0.4); RECEIVER.rotation.set(0, 0, Math.PI / 2);
    if (lift) { HANDS.visible = true; HAND[1].g.visible = true; RECV2.visible = true; const u = eout(ramp(t, T.murat - 0.1, T.murat + 0.4)); HAND[1].g.position.set(lerp(0.05, 0.2, u), lerp(-0.1, -0.02, u), lerp(-0.45, -0.22, u)); HAND[1].g.rotation.set(0.3 + u * 0.6, -0.4 * u, 1.2 * u); } }
  // ----- Murat am Telefon (Garage, Tag 7) -----
  if (s.n === "murat") { MUROLD.g.visible = true; posePerson(MUROLD, t, "stand"); MUROLD.g.position.set(GAR.position.x + 0.75, 0, 1.2); MUROLD.g.rotation.y = Math.PI + 0.15; MUROLD.arms[1].rotation.x = -2.6; MUROLD.arms[1].rotation.z = 0.5; MUROLD.mouth.scale.y = talkM(t, T.k1, T.s6, 2.5);
    const look = ramp(t, T.s6 + 0.6, T.s6 + 1.2); MUROLD.head.rotation.y = -look * 1.1; MUROLD.eyes.forEach((e) => (e.position.x = (e.position.x > 0 ? 0.07 : -0.07) - look * 0.02));
    redraw(GARTV, (c, w, h) => wantedDraw(c, w, h)); ROLLP(0); GHUNT.forEach((p) => (p.g.visible = false)); MURG.g.visible = false; BULB.intensity = 6; OUTL.intensity = 0; }
  // ----- Wald -----
  if (n === "FOR") { const dr = s.n === "blanket" ? V3(Math.sin(t * 0.5) * 2 + 1.5, 20, -3 + Math.cos(t * 0.4) * 1.5) : V3(Math.sin(t * 0.3) * 4, 18, Math.cos(t * 0.3) * 4); DRONE.position.copy(dr); DRONE.rotation.y = t * 0.3; DRONE.userData.cone.visible = s.n === "blanket";
    FHUNT.forEach((p, i) => { const a = i / 9 * 6.283 + t * 0.03 * (i % 2 ? 1 : -1), r = s.n === "thermal2" ? 7 + i * 1.2 + (t - T.sieht) * 1.2 : 5 + i * 1.4 - ramp(t, T.s7, T.decke) * 2; placeP(p, Math.cos(a) * r, Math.sin(a) * r, "walk", t * 0.6 + i); p.g.rotation.y = a + Math.PI / 2 * (i % 2 ? 1 : -1); p.arms[1].rotation.x = -1.2; });
    MEFOR.g.visible = s.n !== "blanket"; if (MEFOR.g.visible) { posePerson(MEFOR, t, "sit"); MEFOR.g.position.set(0, -0.4, 0); MEFOR.g.rotation.y = 0.5; }
    if (s.n === "blanket") { BLANKET.visible = true; BLANKET.rotation.z = Math.sin(t * 0.7) * 0.05; } }
  // ----- Garage Tag 30 -----
  if (n === "GAR" && s.n !== "murat") { const open = ramp(t, T.x3 - 0.15, T.x3 + 0.25); ROLLP(open); OUTL.intensity = open * 70; BULB.intensity = 7 + (t > T.x3 ? Math.sin(t * 30) * 2 * (t < T.x3 + 0.8 ? 1 : 0) : 0);
    const tv = t > T.a2 ? 2 : t > T.s11 + 1.5 ? 3 : 1; redraw(GARTV, (c, w, h) => (tv === 3 ? (c.fillStyle = "#0a3a1a", c.fillRect(0, 0, w, h), c.fillStyle = "#5dff8a", c.font = "900 60px Nunito", c.textAlign = "center", c.textBaseline = "middle", c.fillText("ÜBERLEBT", w / 2, h / 2)) : wantedDraw(c, w, h, tv === 2 ? "2.000.000.000 €" : "1.000.000.000 €", tv === 2 && Math.floor(t * 3) % 2 === 0)));
    const freeze = t > T.eins + 0.65, buzz = t > T.s11 - 0.1;
    GHUNT.forEach((p, i) => { const st = T.x3 + 0.1 + i * 0.12, k = ramp(t, st, st + 1.3), slow = t > T.drei ? 0.25 : 1; const tx = -1.6 + (i % 5) * 0.75, tz = 0.3 + Math.floor(i / 5) * -1.1;
      p.g.visible = t > T.x3; if (!p.g.visible) return; const kk = freeze ? ramp(T.eins + 0.65, st, st + 1.3) : k; placeP(p, lerp(tx * 1.6, tx, kk), lerp(-9 - i * 0.4, tz, kk), kk < 1 && !freeze ? "run" : "stand", t * (t > T.drei ? 0.3 : 1) + i); face(p, 0.5, 2.6);
      if (!freeze) { p.arms[1].rotation.x = -1.5; p.arms[0].rotation.x = -1.3 * kk; p.mouth.scale.y = 2.5; p.phone.visible = false; }
      if (buzz) { p.phone.visible = true; const look = t < T.auf ? 1 : 1 - ramp(t, T.auf - 0.2, T.auf + 0.6); p.arms[1].rotation.x = -1.2 * Math.min(1, ramp(t, T.s11 - 0.1 + i * 0.04, T.s11 + 0.4) * 1.2); p.arms[0].rotation.x = 0; p.head.rotation.x = 0.4 * look; p.phone.rotation.z = Math.sin(t * 60) * 0.06 * (t < T.s11 + 1.8 || (t > T.a2 && t < T.a2 + 1.5) ? 1 : 0); p.mouth.scale.y = t > T.a2 + 0.8 ? 2.2 : 1;
        if (t > T.auf) { p.g.position.z += ramp(t, T.auf, T.ende) * 0.6; p.arms[0].rotation.x = -1.3 * ramp(t, T.auf + 0.5, T.auf + 1.5); } }
      p.phoneScr.material.color.set(t > T.a2 ? (Math.floor(t * 3) % 2 ? "#ff2a2a" : "#ff8a8a") : "#bfe6ff"); p.phoneScr.material.emissive.copy(p.phoneScr.material.color); });
    // Murat
    MURG.g.visible = true; const step = ramp(t, T.k2 - 0.1, T.k2 + 0.4); placeP(MURG, lerp(-0.7, 0.45, step), lerp(1.9, 1.5, step), step > 0 && step < 1 ? "walk" : "stand", t); MURG.g.rotation.y = lerp(Math.PI * 0.85, Math.PI, step);
    MURG.mouth.scale.y = talkM(t, T.k2, T.s10, 3); if (step > 0.5 && t < T.s11) MURG.arms.forEach((a, k) => { a.rotation.z = (k ? 1 : -1) * 1.3; });
    if (s.n === "won") { face(MURG, 0.2, 2.3); MURG.arms.forEach((a, k) => { a.rotation.x = -2.8 + Math.sin(t * 8 + k) * 0.2; a.rotation.z = (k ? 1 : -1) * 0.3; }); MURG.g.position.y = Math.abs(Math.sin(t * 6)) * 0.12; MURG.mouth.scale.y = 3; }
    if (t > T.a2) { MURG.phone.visible = true; MURG.arms[1].rotation.x = -1.2; MURG.head.rotation.x = t < T.zwei2 + 0.8 ? 0.4 : 0; if (t > T.zwei2 + 0.8) face(MURG, 0.5, 2.6); }
    if (s.n === "won" || (s.n === "twist" && t < T.auf - 0.2)) { MEFULL.g.visible = true; posePerson(MEFULL, t, "stand"); MEFULL.g.position.set(GAR.position.x + 0.2, 0, 2.3); MEFULL.g.rotation.y = s.n === "won" ? 0.3 : Math.PI; if (s.n === "won") { MEFULL.arms.forEach((a, k) => { a.rotation.x = -2.9; a.rotation.z = (k ? 1 : -1) * 0.4; }); MEFULL.g.position.y = Math.abs(Math.sin(t * 6 + 1)) * 0.1; MEFULL.mouth.scale.y = 3; } else { MEFULL.head.rotation.x = 0; } }
    if (s.n === "garage" && t < T.x3 + 0.5) { HANDS.visible = true; HAND[1].g.visible = true; PHONEH.visible = true; phoneDraw("count", t); HAND[1].g.position.set(0.05, -0.15, -0.38); HAND[1].g.rotation.set(0.95, -0.05, 0); }
    if (s.n === "garage" && t > T.x3 + 0.5) { HANDS.visible = true; HAND.forEach((h, k) => { h.g.visible = true; h.g.position.set((k ? 1 : -1) * 0.1, -0.2, -0.5); h.g.rotation.set(1.1, 0, (k ? 1 : -1) * 0.2); }); } }
}
function ROLLP(u) { ROLL.position.y = u * 2.75; ROLL.visible = u < 0.99; }
// ---------- Rendern ----------
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0;
  const s = sceneAt(t); setupCamera(t, s); updateScene(t, s); CAM.updateMatrixWorld(true);
  THERM = s.n === "thermal" || s.n === "thermal2" ? 1 : 0; if (THERM) HEMI.intensity = 1.3;
  const src = THERM ? thermalRender(s.n === "thermal") : render3D(); const n = SETOF[s.n];
  const tint = THERM ? "rgba(140,60,255,0.25)" : n === "CITY" ? "rgba(255,150,80,0.22)" : n === "HWY" ? "rgba(255,210,150,0.18)" : n === "BOOTH" || n === "FOR" ? "rgba(80,120,255,0.2)" : "rgba(255,190,120,0.2)";
  composite(src, { tint, vig: THERM ? 0.6 : 0.42, soft: THERM ? 0.35 : 0.12, bloom: THERM ? 0.5 : n === "CITY" || n === "BOOTH" ? 0.35 : 0.2, blur: 9, mid0: 0.3, mid1: 0.75 });
  screen(); if (THERM) { thermalHud(t, s.n === "thermal2"); if (s.n === "thermal") { const v = MEFOR.g.getWorldPosition(V3()).project(CAM), x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H, r = 70 + Math.sin(t * 8) * 6; ctx.save(); ctx.strokeStyle = "#ff3a3a"; ctx.lineWidth = 6; ctx.strokeRect(x - r, y - r, 2 * r, 2 * r); text("ZIEL?", x, y - r - 30, 34, { font: "Nunito", weight: "900", fill: "#ff3a3a" }); ctx.restore(); } }
  for (const c of [[T.s1, 0.2], [T.tueren - 0.1, 0.2], [T.s3, 0.35], [T.s5, 0.35], [T.s7, 0.35], [T.decke, 0.2], [T.sieht, 0.2], [T.s9, 0.35], [T.a2, 0.2]]) if (t > c[0] - c[1] && t < c[0] + c[1]) BLACK = Math.max(BLACK, 1 - Math.abs(t - c[0]) / c[1]);
  if (t > T.eil && t < T.eil + 0.25) WHITE = 0.35 * (1 - (t - T.eil) / 0.25);
  if (t > T.x3 - 0.1 && t < T.x3 + 0.3) WHITE = Math.max(WHITE, 0.5 * (1 - Math.abs(t - T.x3 - 0.1) / 0.2));
  if (t > T.eins + 0.65 && t < T.eins + 1.0) WHITE = Math.max(WHITE, 0.6 * (1 - (t - T.eins - 0.65) / 0.35));
  if (t > T.s12 + 0.3) BLACK = Math.max(BLACK, 0.55 * ramp(t, T.s12 + 0.3, T.s12 + 0.9));
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  hud(t, s);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
