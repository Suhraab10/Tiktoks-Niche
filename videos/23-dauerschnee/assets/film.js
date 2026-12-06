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
// ===== Video 22b: Low-Poly-3D (Three.js) – 1 Milliarde Kopfgeld: durchgehende Verfolgungsjagd durch Berlin =====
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
// Runde Cartoon-Menschen (glatte Kapseln/Kugeln, menschlichere Proportionen, etwas größer)
const SM = new Map();
function MATS(col, o = {}) { const k = col + JSON.stringify(o); if (!SM.has(k)) SM.set(k, new THREE.MeshStandardMaterial({ color: col, roughness: 0.7, metalness: 0, ...o })); return SM.get(k); }
const PG = { sph: new THREE.SphereGeometry(1, 24, 16), hemi: new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), cap: new THREE.CapsuleGeometry(1, 1, 6, 14), cyl: new THREE.CylinderGeometry(1, 1, 1, 18), tor: new THREE.TorusGeometry(1, 0.32, 8, 20) };
function PM(geo, m, sx, sy, sz, x, y, z, par, rx = 0, rz = 0) { const o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; }
const CGC = new Map(); function capGeo(r, mid) { const k = r.toFixed(3) + "/" + mid.toFixed(3); if (!CGC.has(k)) CGC.set(k, new THREE.CapsuleGeometry(r, mid, 6, 14)); return CGC.get(k); }
function capsule(m, r, L, par, x, yTop, z, sx = 1, sz = 1) { const mid = Math.max(0.001, L - 2 * r), o = new THREE.Mesh(capGeo(r, mid), m); o.scale.set(sx, 1, sz); o.position.set(x, yTop - L / 2, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; }
const MOUTHG = new THREE.SphereGeometry(1, 16, 8); MOUTHG.scale(0.04, 0.012, 0.012);
function person(i, o = {}) { const g = new THREE.Group(), sk = MATS(o.skin || SKINS[i % 6]), topC = o.top || CLO[Math.floor(rnd(i, 2) * 10)], top = MATS(topC), topD = MATS(shade(topC, 0.82)), pa = MATS(o.pants || PANTS[Math.floor(rnd(i, 3) * 5)]), hcol = o.hair || HAIR[Math.floor(rnd(i, 4) * 5)], hc = MATS(hcol);
  const bw = 0.92 + rnd(i, 7) * 0.22; // Statur
  // Beine (Pivot an der Hüfte)
  const legs = [-0.12, 0.12].map((x) => { const p = new THREE.Group(); p.position.set(x * bw, 0.95, 0); capsule(pa, 0.105, 0.55, p, 0, 0.06, 0); capsule(pa, 0.085, 0.5, p, 0, -0.42, 0.01); PM(PG.sph, MATS(o.boots || "#3a3a40"), 0.1, 0.075, 0.15, 0, -0.88, 0.05, p); g.add(p); return p; });
  // Becken + Oberkörper (Winterjacke, rundlich)
  PM(PG.sph, pa, 0.2 * bw, 0.13, 0.15, 0, 0.98, 0, g);
  PM(PG.cap, top, 0.2 * bw * 1.15, 0.2, 0.16, 0, 1.27, 0, g); // Kapsel r=1, Länge 1 → skaliert
  PM(PG.sph, top, 0.24 * bw, 0.2, 0.17, 0, 1.42, 0, g); // Schulterpartie
  PM(PG.cyl, topD, 0.012, 0.42, 0.012, 0, 1.25, 0.165, g); // Reißverschluss
  // Arme (Pivot an der Schulter)
  const arms = [-1, 1].map((sd) => { const p = new THREE.Group(); p.position.set(sd * 0.27 * bw, 1.47, 0); capsule(top, 0.075, 0.36, p, 0, 0.04, 0); const lo = new THREE.Group(); lo.position.set(0, -0.28, 0); lo.rotation.x = -0.12; p.add(lo); capsule(top, 0.068, 0.32, lo, 0, 0.02, 0); PM(PG.tor, topD, 0.06, 0.06, 0.06, 0, -0.27, 0, lo, Math.PI / 2); PM(PG.sph, sk, 0.052, 0.06, 0.048, 0, -0.32, 0.01, lo); g.add(p); return p; });
  if (o.coat) PM(PG.cap, MATS("#f4f6f8"), 0.27 * bw, 0.3, 0.19, 0, 1.12, 0, g);
  // Hals + Kopf (rund, etwas groß – Cartoon)
  PM(PG.cyl, sk, 0.065, 0.12, 0.065, 0, 1.57, 0, g);
  const head = new THREE.Group(); head.position.set(0, 1.76, 0); g.add(head);
  PM(PG.sph, sk, 0.165, 0.18, 0.16, 0, 0, 0, head);
  for (const sd of [-1, 1]) PM(PG.sph, sk, 0.03, 0.045, 0.025, sd * 0.163, 0, -0.005, head);
  PM(PG.sph, MATS(shade(o.skin || SKINS[i % 6], 0.93)), 0.03, 0.028, 0.03, 0, -0.01, 0.16, head); // Nase
  const eyes = []; for (const ex of [-0.058, 0.058]) { const e = new THREE.Group(); e.position.set(ex, 0.035, 0.135); head.add(e); PM(PG.sph, MATS("#ffffff", { roughness: 0.3 }), 0.035, 0.042, 0.022, 0, 0, 0, e); PM(PG.sph, MATS("#1a1414", { roughness: 0.2 }), 0.019, 0.024, 0.01, 0, -0.004, 0.017, e); PM(PG.sph, MATS("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.6 }), 0.006, 0.006, 0.004, 0.006, 0.006, 0.026, e); eyes.push(e);
    PM(PG.cap, hc, 0.012, 0.03, 0.012, ex * 1.05, 0.1, 0.145, head, 0, Math.PI / 2 + (ex < 0 ? -0.15 : 0.15)); }
  for (const sd of [-1, 1]) PM(PG.sph, MATS("#e8838a", { transparent: true, opacity: 0.45 }), 0.03, 0.018, 0.01, sd * 0.09, -0.04, 0.138, head);
  const mouth = PM(MOUTHG, MATS("#5a1f1f"), 1, 1, 1, 0, -0.085, 0.14, head);
  // Haare: Kappe über dem Hinterkopf
  PM(PG.hemi, hc, 0.175, 0.19, 0.172, 0, 0.0, -0.012, head, -0.35);
  if (o.bun) PM(PG.sph, hc, 0.07, 0.07, 0.07, 0, 0.17, -0.1, head);
  if (o.long) PM(PG.cap, hc, 0.15, 0.13, 0.07, 0, -0.08, -0.1, head);
  if (o.beard) { PM(PG.hemi, hc, 0.15, 0.09, 0.145, 0, -0.06, 0.012, head, Math.PI); }
  const tears = []; if (o.tears) for (const ex of [-0.058, 0.058]) { const tr = PM(PG.sph, MATS("#9fd8ff", { emissive: "#6ab8ff", emissiveIntensity: 0.6 }), 0.012, 0.035, 0.008, ex, -0.03, 0.15, head); tr.visible = false; tears.push(tr); }
  return { g, legs, arms, head, eyes, mouth, tears, i }; }

function person2(i, o = {}) { const p = person(i, o);
  if (o.hat) { const hm = MATS(o.hat), h2 = MATS(o.hat2 || "#f4f2ee"); PM(PG.hemi, hm, 0.182, 0.2, 0.18, 0, 0.03, -0.005, p.head, -0.12); PM(PG.tor, h2, 0.165, 0.165, 0.11, 0, 0.055, -0.005, p.head, Math.PI / 2 - 0.12); PM(PG.sph, h2, 0.055, 0.055, 0.055, 0, 0.235, -0.03, p.head); }
  if (o.scarf) { const sm = MATS(o.scarf); PM(PG.tor, sm, 0.1, 0.1, 0.12, 0, 1.58, 0, p.g, Math.PI / 2); PM(PG.cap, sm, 0.04, 0.05, 0.015, 0.06, 1.45, 0.15, p.g, 0, 0.12); }
  return p; }

function posePerson(p, t, mode, k = 1) {
  const g = p.g; g.rotation.x = g.rotation.z = 0; p.legs.forEach((l) => l.rotation.set(0, 0, 0)); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0);
  const ph = t * 6 + p.i * 1.7;
  if (mode === "dance") { const b = Math.abs(Math.sin(ph * 0.7)); g.position.y = b * 0.12; p.arms[0].rotation.x = -2.6 - Math.sin(ph) * 0.4; p.arms[1].rotation.x = -2.6 + Math.sin(ph) * 0.4; p.arms[0].rotation.z = -0.3; p.arms[1].rotation.z = 0.3; p.legs[0].rotation.x = b * 0.3; p.head.rotation.x = Math.sin(ph * 0.7) * 0.15; return; }
  if (mode === "swim") { g.position.y = -1.25 + Math.sin(ph * 0.5) * 0.05; p.arms[0].rotation.x = -1.4 + Math.sin(ph) * 0.6; p.arms[1].rotation.x = -1.4 - Math.sin(ph) * 0.6; return; }
  if (mode === "walk" || mode === "run") { const f = mode === "run" ? 1.8 : 1, a = Math.sin(ph * f) * (mode === "run" ? 0.9 : 0.45) * k; p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; g.position.y = Math.abs(Math.cos(ph * f)) * 0.05; return; }
  if (mode === "sit") { p.legs.forEach((l) => (l.rotation.x = -1.5)); g.position.y = -0.4; return; }
  g.position.y = 0; p.arms[0].rotation.z = -0.08 + Math.sin(t * 1.3 + p.i) * 0.04; p.arms[1].rotation.z = 0.08;
}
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
function noiseDraw(c, w, h, t) { const im = c.createImageData(w / 8, h / 8); for (let k = 0; k < im.data.length; k += 4) { const v = rnd(k + Math.floor(t * 30) * 7919, 3) * 255; im.data[k] = v; im.data[k + 1] = v * (rnd(k, 5) < 0.1 ? 0.3 : 1); im.data[k + 2] = v; im.data[k + 3] = 255; } const tmp = document.createElement("canvas"); tmp.width = w / 8; tmp.height = h / 8; tmp.getContext("2d").putImageData(im, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(tmp, 0, 0, w, h); c.fillStyle = "#ff2a2a"; c.fillRect(0, h * ((t * 3) % 1), w, h * 0.06); }
function setScreens(mode, flash, t = 0, list = SCREENS) { for (const S of list) { const st = mode === 3 ? 100 + Math.floor(t * 15) : mode * 2 + (flash ? 1 : 0); if (S.state === st) continue; S.state = st; redraw(S.tex, (c, w, h) => (mode === 3 ? noiseDraw(c, w, h, t + S.i) : mode === 0 ? adDraw(c, w, h, S.i) : wantedDraw(c, w, h, mode === 2 ? "2.000.000.000 €" : "1.000.000.000 €", flash))); if (S.L) S.L.color.set(mode ? "#ff4a3a" : ["#ff3a8a", "#3ad6ff", "#ffd21a"][S.i % 3]); } }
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
// ==================== Welt 23: verschneites Berlin – Platz, Trichter, Hintergrund, Schnee-Ebenen ====================
const CITY = new THREE.Group(); SC.add(CITY);
const SNOWTEX = ctex(512, 512, (c, w, h) => { c.fillStyle = "#eef3fa"; c.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { const v = rnd(i, 1); c.fillStyle = v < 0.45 ? "#dde6f2" : v < 0.92 ? "#fbfdff" : "#c4d2e4"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 2 + rnd(i, 4) * 6, 2 + rnd(i, 5) * 4); } });
SNOWTEX.wrapS = SNOWTEX.wrapT = THREE.RepeatWrapping; SNOWTEX.repeat.set(300, 300);
const SNOWM = new THREE.MeshStandardMaterial({ map: SNOWTEX, color: "#ffffff", roughness: 0.93 });
const SNOWC = MAT("#eef3fa", { roughness: 0.95 });
const FACMS = [];
function facade2(base, seed) { const win = (c, x, y, emiOnly) => { const on = rnd(x * 7 + y + seed, 9) < 0.55, warm = rnd(x + y + seed, 3) < 0.6; if (emiOnly) { if (on) { c.fillStyle = warm ? "#ffae5a" : "#ffd8a0"; c.fillRect(x, y, 24, 22); } return; } c.fillStyle = on ? (warm ? "#ffc070" : "#ffe2b0") : "#1c1e26"; c.fillRect(x, y, 24, 22); c.fillStyle = "#f4f8ff"; c.fillRect(x - 3, y + 22, 30, 4); c.fillStyle = "#ffffff1c"; c.fillRect(x - 2, y - 3, 28, 3); };
  const map = ctex(256, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { c.fillStyle = rnd(i + seed, 1) < 0.5 ? "#00000016" : "#ffffff0d"; c.fillRect(rnd(i + seed, 2) * w, rnd(i + seed, 3) * h, 10, 4); } for (let y = 14; y < h; y += 34) for (let x = 12; x < w; x += 40) win(c, x, y, false); });
  const emi = ctex(256, 512, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); for (let y = 14; y < h; y += 34) for (let x = 12; x < w; x += 40) win(c, x, y, true); });
  for (const t of [map, emi]) t.wrapS = t.wrapT = THREE.RepeatWrapping; return { map, emi }; }
const FAC2 = ["#8a4e3c", "#a0664a", "#6e4a3e", "#94704f", "#7a5a52", "#5e4a4a", "#b07a56", "#86563e"].map((b, i) => facade2(b, i * 131));
function facMat(k, r1, r2) { const F = FAC2[k % FAC2.length], m = F.map.clone(), e = F.emi.clone(); m.needsUpdate = e.needsUpdate = true; m.repeat.set(r1, r2); e.repeat.set(r1, r2); const M = new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: "#ffffff", emissiveIntensity: 0.85, roughness: 0.85 }); FACMS.push(M); return M; }
const BGM = FAC2.map((F, k) => { const m = F.map.clone(), e = F.emi.clone(); m.needsUpdate = e.needsUpdate = true; m.repeat.set(3, 4); e.repeat.set(3, 4); const M = new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: "#ffffff", emissiveIntensity: 0.85, roughness: 0.85 }); FACMS.push(M); return M; });
function blk(x0, x1, z0, z1, h, k, top = SNOWC, par = CITY) { const w = x1 - x0, d = z0 - z1; const mw = facMat(k, w / 8, h / 16), md = facMat(k + 3, d / 8, h / 16);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [md, md, top, top, mw, mw]); b.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); b.castShadow = b.receiveShadow = true; par.add(b); return b; }
const cornice = (x0, x1, z0, z1, h) => { BOX(x1 - x0 + 0.5, 0.5, z0 - z1 + 0.5, MAT("#3e3a42"), (x0 + x1) / 2, h + 0.25, (z0 + z1) / 2, CITY); BOX(x1 - x0 + 0.3, 0.45, z0 - z1 + 0.3, SNOWC, (x0 + x1) / 2, h + 0.7, (z0 + z1) / 2, CITY); };
function bld(x0, x1, z0, z1, h, k) { blk(x0, x1, z0, z1, h, k); cornice(x0, x1, z0, z1, h); if (rnd(k, 44) < 0.7) for (let c = 0; c < 2; c++) { const cx = lerp(x0 + 2, x1 - 2, rnd(k + c, 45)), cz = lerp(z1 + 2, z0 - 2, rnd(k + c, 46)); BOX(1.0, 2.2, 1.0, MAT("#6a4a3e"), cx, h + 1.6, cz, CITY); BOX(1.25, 0.35, 1.25, SNOWC, cx, h + 2.8, cz, CITY); } }
function bgb(x, z, w, d, h, k) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [BGM[k % 8], BGM[k % 8], SNOWC, SNOWC, BGM[(k + 3) % 8], BGM[(k + 3) % 8]]); b.position.set(x, h / 2, z); CITY.add(b); }
// ---------- Boden + Schneedecke ----------
{ const asph = ctex(256, 256, (c, w, h) => { c.fillStyle = "#3a3840"; c.fillRect(0, 0, w, h); }); PLANE(3000, 3000, new THREE.MeshStandardMaterial({ map: asph, roughness: 0.5 }), CITY, 0, 0, 0, 0, -Math.PI / 2); }
const SNOWP = PLANE(6000, 6000, SNOWM, SC, 0, 0.12, 0, 0, -Math.PI / 2);
// Hang für Tag 50 (Süden tiefer): y = 30 + 0.3·(z + 40)
const slopeY = (z) => 30 + 0.3 * Math.max(0, z + 40);
const SLOPE = (() => { const g = new THREE.PlaneGeometry(120, 110, 24, 22); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + 13; p.setZ(i, z); p.setY(i, slopeY(z) - (z < -40 ? 0.6 : 0) + Math.sin(p.getX(i) * 0.3 + z * 0.2) * 0.25 * (z > -38 ? 1 : 0)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, SNOWM); m.receiveShadow = true; SC.add(m); m.visible = false; return m; })();
const KICK = BOX(7, 1.0, 3.2, SNOWC, 0, slopeY(-38) - 0.1, -38.6, SC); KICK.rotation.x = 0.3; KICK.visible = false;
// ---------- Platz: Gebäude ringsum ----------
for (const sx of [-1, 1]) { let z = 34, k = sx > 0 ? 2 : 0; while (z > -30) { const d = Math.min(z + 30, 12 + rnd(k, 3) * 8), h = 34 + rnd(k, 4) * 26; bld(sx > 0 ? 22 : -42, sx > 0 ? 42 : -22, z, z - d, h, k); z -= d; k++; } }
bld(-42, 42, 50, 34, 46, 4); bld(-24, 24, 80, 58, 96, 6);
bld(-36, -8, -30, -70, 34, 1); bld(8, 36, -30, -70, 40, 5); bld(-8, -2.5, -44, -70, 20, 2); bld(2.5, 8, -44, -70, 18, 6);
for (const sx of [-1, 1]) for (let z = 30; z > -40; z -= 16) bld(Math.min(sx * 60, sx * 90), Math.max(sx * 60, sx * 90), z, z - 15, 30 + rnd(z + sx * 9, 2) * 30, Math.abs(z) + (sx > 0 ? 3 : 0));
// Hintergrund-Stadt (für Drohnenflüge)
{ let k = 0; for (let gx = -320; gx <= 420; gx += 26) for (let gz = -330; gz <= 260; gz += 26) { if (Math.abs(gx) < 100 && gz > -120 && gz < 90) continue; if (Math.hypot(gx - 330, gz + 230) < 40) continue; k++; const w = 14 + rnd(k, 1) * 8, d = 14 + rnd(k, 2) * 8, h = 12 + rnd(k, 3) * 30 + (rnd(k, 4) < 0.08 ? 40 : 0); bgb(gx + rnd(k, 5) * 4, gz + rnd(k, 6) * 4, w, d, h, k); } }
bld(-40, 40, -72, -110, 22, 3);
// Fernsehturm
const FTURM = new THREE.Group(); FTURM.position.set(330, 0, -230); CITY.add(FTURM);
{ const cm = MAT("#d8d4cc", { flatShading: false }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(4, 7, 210, 16), cm); sh.position.y = 105; FTURM.add(sh);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(16, 32, 20), MAT("#b8bcc8", { metalness: 0.6, roughness: 0.3, flatShading: false })); ball.position.y = 215; FTURM.add(ball);
  for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283; BOX(3.0, 2.2, 0.3, MAT("#2a3040", { roughness: 0.1, metalness: 0.6 }), Math.sin(a) * 15.6, 218, Math.cos(a) * 15.6, FTURM).rotation.y = a; }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(10.5, 24, 8, 0, 6.283, 0, 0.9), SNOWC); cap.position.y = 221.5; FTURM.add(cap);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 2, 80, 8), MAT("#e8e4dc")); ant.position.y = 270; FTURM.add(ant); BOX(4.4, 6, 4.4, MAT("#c8c4bc"), 0, 233, 0, FTURM);
  for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.SphereGeometry(1.2, 6, 4), new THREE.MeshBasicMaterial({ color: "#ff3030", fog: false })); r.position.set(0, 245 + k * 16, 1.6); FTURM.add(r); } }
// ---------- Bildschirme (Wetter / Eilmeldung) ----------
function weatherDraw(c, w, h, mode, flash, i) { const s = w / 512; c.textAlign = "center"; c.textBaseline = "middle";
  if (mode === 4) { c.fillStyle = "#06070a"; c.fillRect(0, 0, w, h); return; }
  if (mode === 0) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ["#1a3a7a", "#3a1a5a", "#0a4a5a"][i % 3]); g.addColorStop(1, "#050812"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#ffffff"; c.font = `900 ${110 * s}px Nunito`; c.fillText(["−3°C", "GLÜHWEIN", "SCHNEE!"][i % 3], w / 2, h * 0.42); c.fillStyle = "#9fe8ff"; c.font = `900 ${46 * s}px Nunito`; c.fillText(["BERLIN · SCHNEEFALL", "2 FÜR 1 · HEUTE", "WINTER IN BERLIN"][i % 3], w / 2, h * 0.68); return; }
  c.fillStyle = flash ? "#3a0608" : "#14060a"; c.fillRect(0, 0, w, h); c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, 96 * s); c.fillStyle = "#fff"; c.font = `900 ${66 * s}px Nunito`; c.fillText("EILMELDUNG", w / 2, 52 * s);
  c.font = `900 ${76 * s}px Nunito`; c.fillText("BERLIN", w / 2, h * 0.43); c.fillText("STEHT STILL", w / 2, h * 0.43 + 82 * s); c.fillStyle = "#ffd21a"; c.font = `900 ${40 * s}px Nunito`; c.fillText("BLEIBEN SIE ZUHAUSE", w / 2, h - 50 * s); c.strokeStyle = "#e3262b"; c.lineWidth = 14 * s; c.strokeRect(7 * s, 7 * s, w - 14 * s, h - 14 * s); }
function scr(w, h, x, y, z, ry, i, light = 0) { const tex = ctex(512, Math.round(512 * h / w), (c, cw, ch) => weatherDraw(c, cw, ch, 0, 0, i)); const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; CITY.add(g); BOX(w + 0.7, h + 0.7, 0.4, MAT("#121218"), 0, 0, -0.22, g); BOX(w + 0.9, 0.35, 0.8, SNOWC, 0, h / 2 + 0.5, 0, g); g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m));
  const L = light ? new THREE.PointLight("#ffffff", 0, light, 1.4) : null; if (L) { L.position.set(0, 0, 5); g.add(L); } const S = { tex, i, state: -1, L, g, w, h }; SCREENS.push(S); return S; }
function setScr(mode, flash, list = SCREENS) { for (const S of list) { const st = mode * 2 + (flash ? 1 : 0); if (S.state === st) continue; S.state = st; redraw(S.tex, (c, w, h) => weatherDraw(c, w, h, mode, flash, S.i)); } }
for (const [sx, list] of [[-1, [[16, 9, 14, 12, 40], [10, 16, 31, -10, 0], [9, 6, 24, 22, 0]]], [1, [[18, 10, 16, 2, 40], [12, 15, 34, 18, 0], [14, 8, 44, -16, 0]]]]) list.forEach(([w, h, y, z, li], k) => scr(w, h, sx * 21.7, y, z, -sx * Math.PI / 2, k + (sx > 0 ? 1 : 0), li));
scr(12, 7, -7.7, 24, -52, Math.PI / 2, 1); scr(12, 7, 7.7, 22, -50, -Math.PI / 2, 2);
const NEWS = scr(22, 13, 0, 30, 33.8, Math.PI, 0, 0);
const TICK = [0, 1].map((k) => { const t = ctex(2048, 64, (c, w, h) => { c.fillStyle = k ? "#2a0406" : "#06121e"; c.fillRect(0, 0, w, h); c.fillStyle = k ? "#ff4a3a" : "#7ad8ff"; c.font = "900 44px Nunito"; c.textBaseline = "middle"; const s = k ? "+++ EILMELDUNG +++ BERLIN STEHT STILL +++ ES SCHNEIT WEITER +++ " : "+++ BERLIN 18:42 · −3°C +++ ERSTER SCHNEE +++ GLÜHWEIN AM PLATZ +++ "; let x = 0; while (x < w) { c.fillText(s, x, h / 2 + 2); x += c.measureText(s).width; } }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(2.2, 1); return t; });
const TICKM = new THREE.MeshBasicMaterial({ map: TICK[0], toneMapped: false }); for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.5), TICKM); p.position.set(sx * 21.6, 8.6, 2); p.rotation.y = -sx * Math.PI / 2; CITY.add(p); }
// ---------- Laternen, Kioske, Autos, Schneemänner ----------
const LAMPS = []; for (const [x, z] of [[-12, 18], [12, 18], [-12, -8], [12, -8], [-12, -26], [12, -26], [-6, -42], [6, -42], [-15.5, -2]]) { BOX(0.14, 5.5, 0.14, MAT("#26262c"), x, 2.75, z, CITY); const hd = BOX(0.6, 0.25, 0.6, EMI("#ffe0a0", 2.2), x, 5.5, z, CITY); BOX(0.7, 0.18, 0.7, SNOWC, x, 5.72, z, CITY); LAMPS.push(hd); }
const LAMPM = LAMPS[0].material;
function kiosk(x, z, ry, label, col) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; CITY.add(g); BOX(4, 2.6, 2.6, MAT("#e8e0d0"), 0, 1.3, 0, g); BOX(4.4, 0.25, 3.2, MAT(col), 0, 2.75, 0.2, g); BOX(4.4, 0.3, 3.2, SNOWC, 0, 3.0, 0.2, g); BOX(3.4, 0.9, 0.05, EMI("#ffe9c0", 0.8), 0, 1.6, 1.31, g);
  const t = ctex(256, 64, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 40px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, w / 2, h / 2 + 2); }); BOX(4, 0.9, 0.08, new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), 0, 3.6, 1.2, g); return g; }
const KIOSKS = [kiosk(-15, 12, Math.PI / 2, "GLÜHWEIN", "#d33a2a"), kiosk(15, -14, -Math.PI / 2, "SPÄTI", "#2a6ad3")];
const TAXI = "#efe6c8";
function scar(x, z, col, r) { const g = car(CITY, x, z, col, r); BOX(1.5, 0.16, 2.0, SNOWC, 0, 1.53, -0.2, g); BOX(1.7, 0.1, 1.0, SNOWC, 0, 0.95, -1.6, g); BOX(1.7, 0.1, 0.8, SNOWC, 0, 0.95, 1.7, g); return g; }
const CARS = [[-19, 28, 0], [19, -27, Math.PI], [-19, 4, 0.1], [18.5, 14, Math.PI], [-12.5, -24, 0.5], [9, 25, 2.6], [-7, -18, 1.9]].map(([x, z, r]) => scar(x, z, TAXI, r));
const COVER = scar(2.4, -3.4, TAXI, Math.PI / 2); CARS.push(COVER); { const t = ctex(128, 40, (c, w, h) => { c.fillStyle = "#ffd21a"; c.fillRect(0, 0, w, h); c.fillStyle = "#111"; c.font = "900 30px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TAXI", w / 2, h / 2 + 2); }); BOX(0.7, 0.24, 0.3, new THREE.MeshBasicMaterial({ map: t }), 0, 1.6, 0.4, COVER).rotation.y = Math.PI / 2; }
// Schneehügel über begrabenen Autos
const MOUNDS = CARS.map((g) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, 6.283, 0, Math.PI / 2), SNOWM); m.position.set(g.position.x, 0, g.position.z); m.rotation.y = g.rotation.y; m.scale.set(1.5, 0.6, 2.8); m.visible = false; SC.add(m); return m; });
function snowman(x, z, s, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); CITY.add(g); const sm = MAT("#f6f9ff", { flatShading: false, roughness: 0.9 }); for (const [y, r] of [[0.45, 0.5], [1.15, 0.36], [1.7, 0.25]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), sm); b.position.y = y; b.castShadow = true; g.add(b); }
  const n = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 6), MAT("#ff7a1a")); n.rotation.x = Math.PI / 2; n.position.set(0, 1.7, 0.33); g.add(n); for (const ex of [-0.09, 0.09]) BOX(0.05, 0.05, 0.03, MAT("#111"), ex, 1.78, 0.23, g); BOX(0.32, 0.22, 0.32, MAT("#1d1d24"), 0, 2.0, 0, g); BOX(0.46, 0.04, 0.46, MAT("#1d1d24"), 0, 1.9, 0, g); BOX(0.44, 0.08, 0.4, MAT("#d33a2a"), 0, 1.42, 0, g); return g; }
const SNOWMEN = [snowman(-9, -1, 1, 0.4), snowman(10, 6, 1.1, -0.6), snowman(-6, 14, 0.9, 0.2), snowman(14, -20, 1.2, -1.2), snowman(-15, -16, 1, 1.0)];
// Feuertonnen (Tag 20)
const FIRES = [[-5, -1], [7, -11], [-9, -19]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z); SC.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.9, 12), MAT("#4a3a34", { metalness: 0.5 })); b.position.y = 0.45; g.add(b); const fl = []; for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.6, 6), new THREE.MeshBasicMaterial({ color: k % 2 ? "#ffb02a" : "#ff6a1a", toneMapped: false })); f.position.set((k - 2) * 0.12, 1.1, (k % 2) * 0.12 - 0.06); g.add(f); fl.push(f); } const L = new THREE.PointLight("#ff8a3a", 0, 14, 1.4); L.position.y = 1.8; g.add(L); g.userData = { fl, L }; g.visible = false; return g; });
// Hilfspakete
const CRATET = ctex(128, 128, (c, w, h) => { c.fillStyle = "#c8a46a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8a6a3a"; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = "#fff"; c.fillRect(34, 34, 60, 60); c.fillStyle = "#e3262b"; c.fillRect(54, 40, 20, 48); c.fillRect(40, 54, 48, 20); });
const CRATEM = new THREE.MeshStandardMaterial({ map: CRATET, roughness: 0.8 });
function crate() { const g = new THREE.Group(); SC.add(g); const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.6), CRATEM); b.position.y = 0.3; b.castShadow = true; g.add(b); const lid = BOX(0.86, 0.06, 0.66, MAT("#a8844a"), 0, 0.63, 0, g);
  const ch = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 6, 0, 6.283, 0, 1.2), MAT(rnd(SC.children.length, 3) < 0.5 ? "#ff7a2a" : "#f4f4f4", { side: THREE.DoubleSide })); ch.position.y = 3.6; ch.scale.y = 0.7; g.add(ch); const st = []; for (const [a, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = BOX(0.02, 2.6, 0.02, MAT("#e8e8e8"), a * 0.62, 2.1, b2 * 0.5, g); l.rotation.z = -a * 0.25; l.rotation.x = b2 * 0.2; st.push(l); }
  g.userData = { ch, st, lid, b }; g.visible = false; return g; }
const CRATES = [0, 1, 2, 3, 4].map(crate);
// ---------- Flur (unterirdisch, y = -200) mit Haustür ----------
const ROOM = new THREE.Group(); ROOM.position.set(0, -200, 0); SC.add(ROOM);
const DOORG = new THREE.Group(); DOORG.position.set(-0.5, 0, -3.5); ROOM.add(DOORG);
{ const wp = ctex(256, 256, (c, w, h) => { c.fillStyle = "#d9c9a8"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { c.fillStyle = "#c8b48e"; c.fillRect(x, 0, 8, h); } }); wp.wrapS = wp.wrapT = THREE.RepeatWrapping; wp.repeat.set(3, 2);
  const wm = new THREE.MeshStandardMaterial({ map: wp, side: THREE.BackSide, roughness: 0.9 }), fm = MAT("#7a5034", { side: THREE.BackSide }), cm = MAT("#f2eee6", { side: THREE.BackSide });
  const room = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 7.2), [wm, wm, cm, fm, wm, wm]); room.position.set(0, 1.4, 0); ROOM.add(room);
  BOX(1.02, 2.12, 0.05, MAT("#5a3a24"), 0.51, 1.06, 0, DOORG); BOX(0.1, 0.05, 0.12, MAT("#c8b070", { metalness: 0.7 }), 0.88, 1.0, 0.06, DOORG); BOX(0.6, 0.5, 0.02, MAT("#8a6a4a"), 0.51, 1.5, 0.04, DOORG);
  const sw = new THREE.MeshStandardMaterial({ map: SNOWTEX.clone(), roughness: 0.95 }); sw.map.repeat.set(1, 2); sw.map.needsUpdate = true; BOX(2.0, 2.3, 0.4, sw, 0, 1.1, -3.82, ROOM);
  BOX(1.24, 0.1, 0.1, MAT("#3a2a1c"), 0, 2.17, -3.56, ROOM); for (const sx of [-1, 1]) BOX(0.08, 2.2, 0.1, MAT("#3a2a1c"), sx * 0.58, 1.1, -3.56, ROOM);
  for (let k = 0; k < 3; k++) BOX(0.3, 0.12, 0.12, MAT(["#2a2a30", "#c0392b", "#3a5a8a"][k]), -0.9, 0.06, -1 - k * 0.45, ROOM); BOX(0.08, 1.8, 0.08, MAT("#3a2a1c"), 1.1, 0.9, -2.4, ROOM); BOX(0.5, 0.9, 0.2, MAT("#2a4a6a"), 1.05, 1.3, -2.4, ROOM);
  BOX(0.35, 0.08, 0.35, EMI("#fff0c8", 2.5), 0, 2.76, -1.5, ROOM); const L = new THREE.PointLight("#ffd8a0", 9, 10, 1.4); L.position.set(0, 2.4, -1.5); ROOM.add(L); }
const DCRUMB = []; for (let k = 0; k < 14; k++) DCRUMB.push(BOX(0.06 + rnd(k, 1) * 0.08, 0.06 + rnd(k, 2) * 0.06, 0.06, SNOWC, 0, 0, 0, ROOM));
// Fensterrahmen (Fassade links, z = 6)
const WINZ = 6, WINX = -22;
const WINF = new THREE.Group(); SC.add(WINF);
{ const fm = MAT("#efe8da"); BOX(0.55, 0.14, 1.6, fm, WINX - 0.22, 0, 0, WINF); BOX(0.55, 0.14, 1.6, fm, WINX - 0.22, 1.9, 0, WINF); BOX(0.55, 2.0, 0.14, fm, WINX - 0.22, 0.95, -0.8, WINF); BOX(0.55, 2.0, 0.14, fm, WINX - 0.22, 0.95, 0.8, WINF);
  const gl = BOX(0.05, 1.75, 0.72, MAT("#9ab8d0", { transparent: true, opacity: 0.35, roughness: 0.05 }), WINX + 0.05, 0.95, 0.75, WINF); gl.rotation.y = -1.2; BOX(0.6, 0.12, 1.5, SNOWC, WINX + 0.25, 0.08, 0, WINF);
  const wm = MAT("#5a4a42"); BOX(0.05, 3, 7, wm, WINX - 0.47, 3.47, 0, WINF); BOX(0.05, 3, 7, wm, WINX - 0.47, -1.57, 0, WINF); for (const sz of [-1, 1]) BOX(0.05, 2.1, 2.6, wm, WINX - 0.47, 0.95, sz * 2.13, WINF); const im = MAT("#c8b89a"); BOX(5, 0.05, 7, MAT("#6a4a32"), WINX - 3.0, -0.03, 0, WINF); BOX(5, 0.05, 7, MAT("#efe8da"), WINX - 3.0, 2.9, 0, WINF); for (const sz of [-1, 1]) BOX(5, 3, 0.05, im, WINX - 3.0, 1.4, sz * 3.4, WINF); BOX(0.7, 0.9, 0.5, MAT("#3a5a7a"), WINX - 1.4, 0.45, -2.6, WINF); BOX(1.0, 0.08, 0.6, MAT("#7a5034"), WINX - 1.6, 0.75, 2.4, WINF); }
// ---------- Lawine ----------
const AVA = new THREE.Group(); SC.add(AVA); AVA.visible = false;
const AVAB = []; { const gm = new THREE.DodecahedronGeometry(1, 0); for (let k = 0; k < 120; k++) { const m = new THREE.Mesh(gm, MAT("#cdd8ea")); m.castShadow = true; const s = 1.8 + rnd(k, 1) * 4.2; m.userData = { x: -26 + rnd(k, 2) * 52, dz: rnd(k, 3) * 12, s, y: rnd(k, 4) * 4, r: rnd(k, 5) * 6 }; m.scale.setScalar(s); AVA.add(m); AVAB.push(m); } }
const PUFFT = ctex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.5, "rgba(240,246,255,0.6)"); g.addColorStop(1, "rgba(240,246,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const AVAC = []; for (let k = 0; k < 46; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFFT, transparent: true, depthWrite: false, opacity: 0.55 })); s.userData = { x: -28 + rnd(k, 7) * 56, dz: 3 + rnd(k, 8) * 14, y: 6 + rnd(k, 9) * 14, s: 7 + rnd(k, 10) * 9 }; AVA.add(s); AVAC.push(s); }
// ---------- Hubschrauber (Rettung) ----------
const HELI = new THREE.Group(); SC.add(HELI);
{ const hb = MAT("#c8302a", { roughness: 0.4, metalness: 0.3 }); BOX(2.3, 1.9, 4.4, hb, 0, 0, 0, HELI); BOX(2.0, 1.2, 1.4, MAT("#2a3a50", { roughness: 0.05, metalness: 0.7 }), 0, 0.2, -2.6, HELI); BOX(0.5, 0.5, 5.2, hb, 0, 0.3, 4.6, HELI); BOX(0.1, 1.4, 1.0, hb, 0, 0.9, 7.0, HELI);
  for (const sx of [-1, 1]) { BOX(0.1, 0.1, 3.6, MAT("#1a1a1e"), sx * 0.9, -1.35, 0, HELI); BOX(0.08, 0.5, 0.08, MAT("#1a1a1e"), sx * 0.9, -1.1, -1, HELI); BOX(0.08, 0.5, 0.08, MAT("#1a1a1e"), sx * 0.9, -1.1, 1, HELI); }
  const pt = ctex(256, 64, (c, w, h) => { c.fillStyle = "#c8302a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 42px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("RETTUNG", w / 2, h / 2 + 2); }); for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: pt })); p.position.set(sx * 1.16, -0.2, 0.6); p.rotation.y = sx * Math.PI / 2; HELI.add(p); }
  const rot = new THREE.Group(); rot.position.y = 1.15; HELI.add(rot); BOX(11, 0.05, 0.32, MAT("#111114"), 0, 0, 0, rot); BOX(0.32, 0.05, 11, MAT("#111114"), 0, 0, 0, rot); HELI.userData.rot = rot;
  const tr = new THREE.Group(); tr.position.set(0.3, 0.9, 7.0); HELI.add(tr); BOX(0.04, 1.6, 0.15, MAT("#111114"), 0, 0, 0, tr); HELI.userData.tr = tr;
  BOX(0.2, 0.2, 0.2, EMI("#ff3030", 3), 0, -0.9, 2.2, HELI); BOX(0.35, 0.35, 0.35, EMI("#f4f8ff", 4), 0, -1.1, -1.8, HELI); }
const HSPOT = new THREE.SpotLight("#eef4ff", 0, 70, 0.3, 0.45, 1.0); SC.add(HSPOT); SC.add(HSPOT.target);
// ---------- Schneefall ----------
const FLAKE = ctex(32, 32, (c, w, h) => { const g = c.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(255,255,255,0.7)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
function flakeLayer(n, box, size, op) { const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), B = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) B[i] = rnd(i, 71) * box; g.setAttribute("position", new THREE.BufferAttribute(P, 3)); const m = new THREE.PointsMaterial({ size, map: FLAKE, transparent: true, opacity: op, depthWrite: false, sizeAttenuation: true, color: "#ffffff" }); const o = new THREE.Points(g, m); o.frustumCulled = false; SC.add(o); return { o, B, P, box, n, g }; }
const FLN = flakeLayer(9000, 26, 0.075, 0.95), FLF = flakeLayer(5000, 220, 0.5, 0.85);
function updFlakes(L, t, c, fall, wind) { const b = L.box, P = L.P, B = L.B; for (let i = 0; i < L.n; i++) { const k = i * 3, sp = 0.75 + rnd(i, 74) * 0.5; const x = B[k] + wind * t * sp + Math.sin(t * 0.9 + i) * 0.35, y = B[k + 1] - fall * t * sp, z = B[k + 2] + wind * 0.35 * t + Math.cos(t * 0.7 + i * 1.3) * 0.35;
    P[k] = c.x + ((((x - c.x) % b) + b) % b) - b / 2; P[k + 1] = c.y + ((((y - c.y) % b) + b) % b) - b / 2; P[k + 2] = c.z + ((((z - c.z) % b) + b) % b) - b / 2; } L.g.attributes.position.needsUpdate = true; }
// ---------- Schneebälle + Puder-Wolken ----------
const BALLM = MAT("#f8fbff", { flatShading: false, roughness: 0.8 });
const BALLS = []; for (let k = 0; k < 70; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), BALLM); m.visible = false; SC.add(m); BALLS.push(m); }
const PUFFS = []; for (let k = 0; k < 40; k++) { const g = new THREE.Group(); for (let j = 0; j < 9; j++) BOX(0.07, 0.07, 0.07, BALLM, 0, 0, 0, g); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFFT, transparent: true, depthWrite: false })); g.add(sp); g.visible = false; SC.add(g); PUFFS.push(g); }
// ---------- Menschen (Winterkleidung) ----------
const ALL = [];
const HATS = ["#c0392b", "#2e7fc2", "#2aa36b", "#e6b23a", "#1d1d24", "#8a5ab0", "#f4f2ee", "#e86a9a"];
const mk = (i, o = {}, sc = 1) => { const w = rnd(i, 61); const p = person2(i, { hat: w < 0.65 ? HATS[i % 8] : undefined, hat2: "#f4f2ee", scarf: rnd(i, 62) < 0.6 ? HATS[(i + 3) % 8] : undefined, boots: "#2a2a30", ...o }); p.g.rotation.order = "YXZ"; p.g.scale.setScalar(sc); CITY.add(p.g); ALL.push(p); p.sc = sc; return p; };
// Gegner vor dir (Bogen), Hintergrund-Teams, Kinder
const FOES = []; for (let j = 0; j < 26; j++) { const a = -0.95 + (j / 25) * 1.9 + (rnd(j, 1) - 0.5) * 0.08, r = 7.5 + rnd(j, 2) * 6.5; const p = mk(600 + j, { top: CLO[(j * 3) % 10] }, 0.95 + rnd(j, 3) * 0.12); p.home = V3(Math.sin(a) * r, 0, -Math.cos(a) * r - 1.0); p.seed = 600 + j; FOES.push(p); }
const SHOUT = mk(77, { top: "#e6b23a", hat: "#2e7fc2" }); SHOUT.home = V3(-1.4, 0, -6.5); SHOUT.seed = 77;
const GIANT = mk(91, { top: "#2a6a3a", pants: "#1d1d24", hair: "#1d1410", skin: "#c98f68", beard: true, hat: "#1d1d24", hat2: "#c0392b" }, 1.15); GIANT.seed = 91;
const BG = []; { let n = 0, i = 0; while (n < 84) { i++; const x = -19 + rnd(i, 21) * 38, z = -27 + rnd(i, 22) * 52; if (Math.hypot(x, z + 4) < 15 && z < 3 && Math.abs(x) < 12) continue; if (Math.hypot(x, z) < 4) continue; const kid = rnd(i, 23) < 0.25; const p = mk(700 + i, { top: CLO[i % 10] }, kid ? 0.68 : 0.95 + rnd(i, 24) * 0.1); p.home = V3(x, 0, z); p.seed = 700 + i; p.kid = kid; BG.push(p); n++; } }
BG.forEach((p, k) => { p.team = p.home.x < 0 ? 0 : 1; p.walk = rnd(k, 25) < 0.25; });
const DFIGHT = mk(92, { top: "#1d1d24", pants: "#2a2a30", hair: "#1d1410", skin: "#e3b08a", beard: true, hat: "#3a3a40", hat2: "#3a3a40" }, 1.12); DFIGHT.seed = 92;
const MEFULL = person2(1, { ...ME_OPT, hat: "#c0392b", hat2: "#f4f2ee", scarf: "#f4f2ee" }); MEFULL.g.rotation.order = "YXZ"; SC.add(MEFULL.g); MEFULL.g.visible = false;
const MELID = BOX(0.86, 0.06, 0.66, MAT("#a8844a"), 0, 0, 0, SC); MELID.visible = false;
// ---------- Hände (blauer Hoodie, rote Fäustlinge) ----------
const MITT = "#c0392b";
const HANDS = new THREE.Group(); HANDS.scale.setScalar(0.85); CAM.add(HANDS);
const HAND = [-1, 1].map((sd) => { const g = new THREE.Group(); HANDS.add(g); const sl = new THREE.Mesh(capGeo(0.055, 0.34), MATS(ME_OPT.top)); sl.rotation.x = Math.PI / 2; sl.position.set(0, 0, 0.26); g.add(sl); PM(PG.tor, MATS("#f4f2ee"), 0.056, 0.056, 0.07, 0, 0, 0.05, g); PM(PG.sph, MATS(MITT), 0.052, 0.042, 0.075, 0, -0.004, -0.04, g); PM(PG.sph, MATS(MITT), 0.02, 0.02, 0.035, sd * -0.048, 0.004, -0.04, g).rotation.y = sd * 0.5; return { g, sd }; });
const HBALL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), BALLM); HBALL.position.set(0, 0.02, -0.2); HAND[1].g.add(HBALL);
const BIGB = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), BALLM); BIGB.position.set(0, -0.32, -0.75); CAM.add(BIGB);
const HCRATE = new THREE.Group(); CAM.add(HCRATE); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.6), CRATEM); HCRATE.add(b); BOX(0.86, 0.06, 0.66, MAT("#a8844a"), 0, 0.33, 0, HCRATE); } HCRATE.position.set(0, -0.62, -0.75);
const HLID = BOX(0.86, 0.06, 0.66, MAT("#a8844a"), 0, -0.48, -0.55, CAM); HLID.rotation.x = 0.9;
function render3D() { R3.render(SC, CAM); return glc; }
// ===== Video 22: 2D-Nachbearbeitung (Tilt-Shift, Bloom, Grading) + HUD =====
const blurC = document.createElement("canvas"); blurC.width = W; blurC.height = H; const bctx = blurC.getContext("2d");
const bloomC = document.createElement("canvas"); bloomC.width = W / 4; bloomC.height = H / 4; const blctx = bloomC.getContext("2d");
function composite(src, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); if (o.gray) ctx.filter = "grayscale(0.85) contrast(1.2) brightness(1.05)"; ctx.drawImage(src, 0, 0, W, H); ctx.filter = "none";
  if ((o.speed ?? 0) > 0.01) { ctx.save(); for (const [k, a] of [[1.022, 0.28], [1.05, 0.17], [1.085, 0.09]]) { ctx.globalAlpha = a * Math.min(1, o.speed); ctx.drawImage(src, W / 2 - W * k / 2, H * 0.46 - H * k * 0.46, W * k, H * k); } ctx.restore(); }
  if ((o.bloom ?? 0) > 0) { blctx.filter = "brightness(0.9) contrast(2.2) blur(10px)"; blctx.clearRect(0, 0, W / 4, H / 4); blctx.drawImage(src, 0, 0, W / 4, H / 4); blctx.filter = "none"; ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = o.bloom; ctx.drawImage(bloomC, 0, 0, W, H); ctx.restore(); }
  bctx.globalCompositeOperation = "source-over"; bctx.clearRect(0, 0, W, H); bctx.filter = `blur(${o.blur ?? 9}px)`; bctx.drawImage(buf, 0, 0, W, H); bctx.filter = "none";
  if ((o.soft ?? 0) > 0) { ctx.save(); ctx.globalAlpha = o.soft; ctx.drawImage(blurC, 0, 0); ctx.restore(); }
  const g = bctx.createLinearGradient(0, 0, 0, H), a0 = o.mid0 ?? 0.3, a1 = o.mid1 ?? 0.74; g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(a0 - 0.14, "rgba(0,0,0,0.85)"); g.addColorStop(a0, "rgba(0,0,0,0)"); g.addColorStop(a1, "rgba(0,0,0,0)"); g.addColorStop(Math.min(1, a1 + 0.14), "rgba(0,0,0,0.85)"); g.addColorStop(1, "rgba(0,0,0,1)");
  bctx.globalCompositeOperation = "destination-in"; bctx.fillStyle = g; bctx.fillRect(0, 0, W, H); bctx.globalCompositeOperation = "source-over";
  ctx.drawImage(blurC, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = o.tint || "rgba(255,200,140,0.18)"; ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, 480, W / 2, H / 2, 1250); v.addColorStop(0, "rgba(10,8,12,0)"); v.addColorStop(1, `rgba(10,8,12,${o.vig ?? 0.3})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
// Schnee im Gesicht (Treffer) – wird mit der Hand weggewischt
function splatHud(t) { const t0 = T.mitten; if (t < t0 || t > T.okay + 0.45) return; screen(); ctx.save(); const wipe = ramp(t, T.okay, T.okay + 0.34), a = Math.min(1, (t - t0) / 0.05);
  ctx.beginPath(); ctx.rect(0, 0, W * (1 - wipe), H); ctx.clip(); ctx.globalAlpha = a;
  for (let k = 0; k < 26; k++) { const x = W * (0.2 + rnd(k, 1) * 0.6), y = H * (0.25 + rnd(k, 2) * 0.45), r = 90 + rnd(k, 3) * 210, dr = (t - t0) * (30 + rnd(k, 4) * 60);
    const g = ctx.createRadialGradient(x, y + dr, r * 0.2, x, y + dr, r); g.addColorStop(0, "rgba(250,252,255,0.97)"); g.addColorStop(0.7, "rgba(236,242,250,0.9)"); g.addColorStop(1, "rgba(220,230,245,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y + dr, r, r * (0.8 + rnd(k, 5) * 0.4), rnd(k, 6) * 3, 0, 6.283); ctx.fill(); }
  ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// HUD
function hudBox(lab, val, col = "#ffe14a", sc = 1, y = 230) { screen(); ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc);
  const w = Math.max(400, val.length * 52 + 110); rrect(-w / 2, -95, w, 190, 30, "#0c1420D8", { lw: 6 });
  text(lab, 0, -50, 32, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 90, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const pop = (t, t0) => 1 + 0.18 * Math.max(0, 1 - (t - t0) / 0.25) * Math.sin(clamp((t - t0) / 0.25) * Math.PI);
function sideHud(t, place, day, amount, acol, t0) { screen(); ctx.save(); const a = clamp((t - t0) / 0.3); ctx.globalAlpha = a; ctx.translate(70 - (1 - a) * 40, 640); ctx.textAlign = "left"; ctx.shadowColor = "#000000b0"; ctx.shadowBlur = 12;
  const tx = (s, y, size, fill) => { ctx.font = `900 ${size}px Nunito`; ctx.fillStyle = fill; ctx.textBaseline = "middle"; ctx.fillText(s, 0, y); };
  tx(place, 0, 40, "#ffffff"); tx("TAG", 46, 22, "#ffffffb0"); tx(day, 84, 46, "#ffffff"); tx("SCHNEEHÖHE", 132, 22, "#ffffffb0"); tx(amount, 168, 40, acol); ctx.restore(); }
const snowTxt = (h) => (h < 1 ? Math.round(h * 100) + " cm" : h.toFixed(h < 10 ? 1 : 0).replace(".", ",") + " m");
function dayAt(t) { if (t < T.s5) return 1; if (t < T.s6) return 1 + Math.floor(6 * ramp(t, T.s5 + 0.2, T.n1 + 1.8)); if (t < T.s8) return 7; if (t < T.s11) return 20; if (t < T.s14) return 50; return 365; }
function hud(t, s) {
  if (t < T.s1 + 0.25 || t > T.s15 - 0.1) return;
  const d = dayAt(t), h = SN(t);
  sideHud(t, "BERLIN", String(d), snowTxt(h), h > 20 ? "#ff4a4a" : h > 3 ? "#ffd21a" : "#9fe8ff", T.s1 + 0.25);
  for (const [t0, lab, val] of [[T.s1 + 0.3, "TAG", "1"], [T.s6 + 0.05, "TAG", "7"], [T.s8 + 0.05, "TAG", "20"], [T.s11 + 0.05, "TAG", "50"], [T.s14 + 0.05, "1 JAHR SPÄTER", "TAG 365"]]) if (t > t0 && t < t0 + 1.5) { const u = back(clamp((t - t0) / 0.25)) * (1 - ramp(t, t0 + 1.25, t0 + 1.5)); hudBox(lab, val, "#ffffff", u * pop(t, t0)); }
  if (s.n === "lapse") hudBox("ZEITRAFFER", "TAG " + d, "#9fe8ff", pop(t, T.s5 + 0.2 + (d - 1) / 6 * (T.n1 + 1.6 - T.s5)));
}
// ===== Video 23: Dauerschnee – Ego-Perspektive, Schneeballschlacht, Zeitsprünge, Lawine =====
let BLACK = 0, WHITE = 0, RED = 0;
const E = 1.65;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
function kf(K, t, yi = 4) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => { let w = B[k]; if (k === yi) { while (w - v > Math.PI) w -= 2 * Math.PI; while (w - v < -Math.PI) w += 2 * Math.PI; } return lerp(v, w, u); }); }
function unwrapK(K, yi) { for (let i = 1; i < K.length; i++) { while (K[i][yi] - K[i - 1][yi] > Math.PI) K[i][yi] -= 2 * Math.PI; while (K[i][yi] - K[i - 1][yi] < -Math.PI) K[i][yi] += 2 * Math.PI; } return K; }
const bump = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const pulse = (t, t0, a, b) => (t < t0 ? ramp(t, t0 - a, t0) : 1 - ramp(t, t0, t0 + b));
const _v = V3();
const headPos = (p) => p.head.getWorldPosition(_v.set(0, 0, 0)).clone();
// ---------- Zeitpunkte ----------
const TC = () => T.ab + 0.6;                       // hinter dem Taxi
const RA = () => T.werfen + 0.05, RB = 12.85, RC = 13.12, RG = 14.25, RBIG = () => T.krieg - 0.18; // Würfe (Loslassen)
const W0 = () => T.also + 0.35, W1 = () => W0() + 1.3;  // aus dem Fenster
const LAND0 = 36.85, GRAB = 37.15, DROP = 39.35, UI_ = () => T.haust + 0.18;
const LID0 = 47.88, HOP = 48.2, SL = 48.45;
const SLOWS = 13.45;
// ---------- Schneehöhe ----------
function SN(t) { if (t < T.s5) return 0.12; if (t < T.s6) return lerp(0.12, 4.3, eio(ramp(t, T.s5 + 0.2, T.n1 + 1.8))); if (t < T.s8) return 4.3; if (t < T.s11) return 8.5; if (t < T.s14) return 30; return 205; }
const tag50 = (t) => t >= T.s11 && t < T.s14;
const gY = (t, z) => (tag50(t) ? slopeY(z) : SN(t));
// ---------- Wo bist du? [x, Fußhöhe, z] ----------
function meAt(t) {
  if (t < T.s5) { if (t < T.ab) return [0, 0.05, 0]; const u = eio(ramp(t, T.ab, TC())); let z = lerp(0, -0.2, u); z += 0.4 * eout(ramp(t, T.mitten, T.mitten + 0.35)); return [lerp(0, 2.2, u), 0.05, z]; }
  if (t < T.s8) { const s = SN(t); if (t < W1()) { const u = eio(ramp(t, W0(), W1())); return [lerp(-26.3, -21.1, u), s + 0.3 * (1 - ramp(t, W1() - 0.3, W1())), WINZ - 0.05]; } const u = ramp(t, W1(), T.s8); return [lerp(-21.1, -17.8, u), s - 0.2, lerp(WINZ, 2.6, u)]; }
  if (t < T.s11) { const s = SN(t) - 0.15; if (t < T.dann) return [0, s, lerp(6, 3.2, ramp(t, T.s8, T.dann))]; if (t < T.renn - 0.1) return [0, s, 3.2]; return [0, s, lerp(3.2, -3.1, eio(ramp(t, T.renn - 0.1, LAND0 + 0.1)))]; }
  if (t < T.s14) { if (t < SL) { const z = t < T.groll ? lerp(20, 10, ramp(t, T.s11, T.groll)) : 10; const hop = Math.sin(clamp((t - HOP) / 0.25) * Math.PI) * 0.45 * (t > HOP ? 1 : 0); return [0, slopeY(z) + hop + (t > HOP + 0.2 ? 0.1 : 0), z - 1.2 * ramp(t, HOP, SL)]; }
    const ab = T.absprung; if (t < ab) { const u = ramp(t, SL, ab); const z = 8.8 - 46.8 * Math.pow(u, 1.6); return [3.2 * Math.sin(u * Math.PI * 2.2) * (1 - u * 0.8), slopeY(z) + 0.1, z]; }
    const d = t - ab; const z = -38 - d * 15; return [0, slopeY(-38) + 0.3 + d * 7 - d * d * 4.9, z]; }
  return [0, 205, 0];
}
const heading = (t) => { const a = meAt(t), b = meAt(t + 0.12); return Math.hypot(b[0] - a[0], b[2] - a[2]) < 1e-4 ? 0 : yawTo(a[0], a[2], b[0], b[2]); };
// Gegner-Riese (Schneeballschlacht)
function gPos(t) { const a = eio(ramp(t, 12.75, 13.95)); return [lerp(-4.2, 0.8, a), lerp(-13.5, -7.6, a)]; }
// ---------- Szenen ----------
const SCN = () => [[4.3, "drone"], [SLOWS, "pov1"], [T.mitten - 0.02, "slow"], [T.s5, "pov1"], [T.n1, "lapse"], [T.s6, "news"], [W0(), "room"], [T.s8, "pov7"], [T.s11, "pov20"], [T.du50 - 0.1, "drone50"], [T.absprung + 0.08, "pov50"], [T.s14, "jump"], [1e9, "year"]];
function sceneAt(t) { const S = SCN(); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const isPov = (s) => s.n.startsWith("pov") || s.n === "room";
let _K = null; function KEYS() { if (_K) return _K; const yS = yawTo(0, 0, SHOUT.home.x, SHOUT.home.z), cB = [2.2, -0.2], yB = yawTo(...cB, FOES[8].home.x, FOES[8].home.z), yC = yawTo(...cB, FOES[18].home.x, FOES[18].home.z), yG = yawTo(2.2, 0.2, 0.8, -7.6);
  _K = { pov1: unwrapK([[4.3, 0, -0.06, 62], [5.0, -0.65, -0.1, 62], [5.7, 0.55, -0.06, 62], [6.15, yS, 0.0, 56], [7.35, yS, 0.02, 54], [7.7, 0.7, 0.0, 66], [8.15, -0.55, 0.0, 66], [8.55, 0, 0.0, 66], [9.55, 0, 0.02, 66], [9.8, 0.05, 0.3, 68], [10.05, 0, -0.6, 62], [10.5, 0, -0.55, 62], [10.66, yS, -0.02, 62], [11.45, yS, 0.02, 58], [11.75, 0.95, -0.12, 72], [12.2, 0.2, -0.05, 66], [12.75, 0.12, 0.06, 64], [12.88, yB, 0.0, 62], [13.1, yC, 0.0, 62], [13.45, yC, 0.0, 62],
      [14.91, yG, 0.0, 62], [15.6, yG, 0.04, 62], [16.35, yG, 0.0, 60], [16.75, yG - 0.05, -0.6, 64], [17.12, yG, -0.1, 62], [17.45, yG, 0.0, 60], [18.2, yG, -0.02, 56]], 1),
    pov7: unwrapK([[W0(), Math.PI / 2, -0.06, 58], [W0() + 0.7, Math.PI / 2, -0.25, 62], [W1(), Math.PI / 2, -0.05, 66], [28.95, 1.1, -0.45, 64], [29.55, 0.95, -0.15, 64], [30.0, 0.55, -0.1, 62], [30.7, 0.5, -0.06, 60], [31.1, 0.65, 0.0, 60]], 1),
    pov20: unwrapK([[T.s8, 0, -0.05, 64], [32.0, -0.75, 0.02, 64], [32.9, 0.55, 0.2, 64], [33.7, 0.15, 0.08, 64], [36.0, 0.0, -0.05, 66], [36.85, 0, -0.55, 66], [37.15, 0, -0.6, 64], [37.45, 0, -0.05, 60], [39.4, 0, -0.08, 60], [41.9, 0, -0.08, 60], [42.3, 0, -0.5, 62]], 1),
    pov50: unwrapK([[T.du50 - 0.1, 0, -0.18, 64], [45.9, 0.4, -0.1, 64], [46.6, -0.3, -0.08, 64], [47.0, Math.PI, 0.14, 62], [47.55, Math.PI, 0.16, 60], [47.85, 0, -0.45, 66], [48.2, 0, -0.55, 66], [48.5, 0, -0.22, 72], [49.45, 0, -0.18, 74], [49.72, Math.PI - 0.25, 0.02, 74], [50.0, 0.05, -0.15, 76], [50.69, 0, -0.08, 78], [50.8, 0, 0.18, 78]], 1) }; return _K; }
// ---------- Wackeln / Laufen ----------
function shakeAmp(t) { let a = 0; const imp = [[T.mitten, 2.0, 0.6], [UI_(), 1.3, 0.5], [40.75, 0.6, 0.3], [HOP + 0.22, 0.9, 0.35], [T.groll, 0.8, 1.2], [LAND0, 0.3, 0.3]];
  for (const [t0, k, d] of imp) if (t > t0 && t < t0 + d) a += k * (1 - (t - t0) / d) ** 2;
  if (t > T.groll && t < T.absprung) a += 0.35 + 0.4 * ramp(t, 49.0, 50.6); if (t > 37.9 && t < DROP) a += 0.45; if (t > 33.9 && t < 35.8) a += 0.2; return a; }
function runK(t) { if (t > T.ab && t < TC() - 0.05) return 1; if (t > T.renn - 0.1 && t < LAND0) return 1; if (t > W1() && t < T.s8) return 0.35; if (t > T.s8 && t < T.dann) return 0.3; if (t > T.du50 - 0.1 && t < T.groll) return 0.35; return 0; }
// ---------- Kamera ----------
function camFor(s, t) {
  const m = meAt(t);
  switch (s.n) {
    case "drone": return kf([L(T.s1, 12, 60, 26, 0, 6, -14, 54), L(3.35, 6, 24, 14, 0, 3, -12, 56), L(4.3, 0.15, 1.7, 0.4, 0, 1.6, -10, 62)], t);
    case "slow": { const g = gPos(t), gh = [g[0], 2.0, g[1]]; if (t < 14.1) { const u = ramp(t, s.a, 14.1); return L(t, 1.6 - u * 0.3, 0.75, -4.6 + u * 0.3, gh[0], gh[1], gh[2], 50); } const u = eio(ramp(t, 14.1, 14.35)), w = ramp(t, 14.25, 14.9); const tx = lerp(g[0], lerp(1.2, 2.2, w), u), ty = lerp(2.0, 1.6, u), tz = lerp(g[1], lerp(-6, -0.2, w), u); return L(t, lerp(1.6, g[0] - 1.3, u), lerp(0.8, 2.7, u), lerp(-4.3, g[1] - 3.4, u), tx, ty, tz, lerp(50, 40, u)); }
    case "lapse": { const u = ramp(t, s.a, s.b), a = lerp(0.7, -0.5, u); return L(t, Math.sin(a) * 34, 30 + u * 4, -4 + Math.cos(a) * 34, 0, SN(t) + 2, -6, 56); }
    case "news": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(-3, 1.5, u), SN(t) + 2.2 + u * 1.2, lerp(4, 13, u), 0, 29, 33.8, 58); }
    case "room": { const u = eio(ramp(t, s.a, T.haus - 0.1)); const yaw = 0.06 * Math.sin(t * 1.3) + 0.9 * eio(ramp(t, T.also + 0.05, s.b)); let pitch = -0.05 - 0.1 * bump(t, 26.1, 26.3, 27.0, 27.2); const a = shakeDoor(t);
      return [t, 0.12 + noise(t * 26, 1) * 0.02 * a, -200 + 1.62 + Math.abs(Math.sin(t * 9)) * 0.03 * (1 - ramp(t, T.haus - 0.3, T.haus)), lerp(1.0, -1.95, u), yaw + noise(t * 22, 4) * 0.03 * a, pitch + noise(t * 22, 3) * 0.02 * a, 64, noise(t * 20, 5) * 0.03 * a]; }
    case "drone50": { const u = ramp(t, s.a, s.b); return kf([L(s.a, 46, 98, 72, 0, 40, 4, 54), L(s.b, 5, 54, 23, 0, 46.8, 13, 58)], t); }
    case "jump": { const tj = T.absprung + 0.08 + (t - s.a) * 0.22, mj = meAt(tj), u = t - s.a; return L(t, mj[0] + 6.5 - u * 2, mj[1] + 0.2 + u, mj[2] - 8.5, mj[0], mj[1] + 1.6, mj[2] + 2.5, 54); }
    case "year": { const c = FTURM.position; return kf([L(s.a, c.x + 120, 238, c.z + 150, c.x, 222, c.z, 52), L(56.1, c.x + 52, 224, c.z + 64, c.x, 225, c.z, 52), L(60.7, c.x + 28, 226, c.z + 62, c.x, 232, c.z, 56)], t); }
  }
  // ---- Ego-Perspektive ----
  let yaw = 0, pitch = 0, fov = 64, eye = E, roll = 0;
  if (s.n === "pov1") { [, yaw, pitch, fov] = kf(KEYS().pov1, t, 1);
    eye -= 0.8 * bump(t, 9.55, 9.72, 9.95, 10.1) + 0.45 * bump(t, 10.0, 10.15, 10.45, 10.6) + 0.6 * bump(t, 12.05, 12.25, 12.65, 12.78) + 0.45 * bump(t, 16.65, 16.8, 17.0, 17.15);
    const h = pulse(t, T.mitten, 0.02, 0.9); pitch += 0.5 * h; roll += 0.3 * h; eye -= 0.15 * h; }
  if (s.n === "pov7") { [, yaw, pitch, fov] = kf(KEYS().pov7, t, 1); if (t < W1()) eye = lerp(0.95, 1.55, eio(ramp(t, W0() + 0.8, W1()))); }
  if (s.n === "pov20") { [, yaw, pitch, fov] = kf(KEYS().pov20, t, 1);
    const wH = bump(t, 33.8, 34.25, 35.7, 36.05); if (wH > 0) { const h = HELI.position, c = V3(m[0], m[1] + eye, m[2]); let yH = yawTo(c.x, c.z, h.x, h.z); while (yH - yaw > Math.PI) yH -= 2 * Math.PI; while (yH - yaw < -Math.PI) yH += 2 * Math.PI; yaw = lerp(yaw, yH, wH); pitch = lerp(pitch, pitTo(c.x, c.y, c.z, h.x, h.y - 1, h.z), wH); fov = lerp(fov, 58, wH); }
    eye -= 0.55 * bump(t, 40.4, 40.6, 40.95, 41.15) + 0.35 * bump(t, 36.85, 37.0, 37.1, 37.3); }
  if (s.n === "pov50") { [, yaw, pitch, fov] = kf(KEYS().pov50, t, 1); if (t > SL) { eye = 1.3; roll += Math.sin((t - SL) * 5.2) * 0.12; yaw += -Math.cos((t - SL) * 5.2) * 0.06; } if (t > HOP && t < SL) eye -= 0.25 * bump(t, HOP, HOP + 0.05, HOP + 0.2, SL); }
  const rk = runK(t), ph = t * Math.PI * 2 * (rk > 0.5 ? 2.7 : 1.7); eye += (Math.abs(Math.sin(ph)) * 0.07 - 0.035) * rk; roll += Math.sin(ph) * 0.025 * rk; pitch += Math.abs(Math.cos(ph)) * 0.015 * rk; fov += 5 * rk + (s.n === "pov50" && t > SL ? 8 * ramp(t, SL, 50.5) : 0);
  yaw += Math.sin(t * 0.9) * 0.01; pitch += Math.sin(t * 1.3) * 0.008;
  const a = shakeAmp(t); yaw += noise(t * 24, 4) * 0.03 * a; pitch += noise(t * 24, 3) * 0.03 * a; roll += noise(t * 20, 5) * 0.04 * a;
  return [t, m[0] + noise(t * 28, 1) * 0.035 * a, m[1] + eye + noise(t * 28, 2) * 0.035 * a, m[2], yaw, pitch, fov, roll];
}
const shakeDoor = (t) => 0.7 * bump(t, 26.15, 26.25, 26.4, 26.5) + 1.2 * bump(t, 26.55, 26.62, 26.85, 27.0) + 0.15;
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = camFor(s, t); CAM.position.set(x, y, z); CAM.fov = fov; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch, -yaw, roll + (isPov(s) ? 0 : Math.sin(t * 0.45) * 0.006)); CAM.updateMatrixWorld(true); }
// ---------- Licht / Stimmung ----------
const LOOKS = {
  night: { top: "#16224a", hor: "#b49ab8", fog: "#8a8fb0", fn: 25, ff: 280, hc: "#b8c8ff", hg: "#4a4a6a", hi: 0.95, sc: "#ffb070", si: 1.3, ex: 1.08, win: 0.95, lamp: 2.4 },
  day: { top: "#8ea6bf", hor: "#e6edf2", fog: "#dfe6ec", fn: 25, ff: 240, hc: "#eef4ff", hg: "#9aa6b4", hi: 1.35, sc: "#fff1dc", si: 1.6, ex: 1.0, win: 0.3, lamp: 1.4 },
  gray: { top: "#6a7a96", hor: "#c8d0dc", fog: "#b8c2d0", fn: 20, ff: 220, hc: "#dfe8f6", hg: "#8a94a4", hi: 1.15, sc: "#f4f0ea", si: 0.9, ex: 1.0, win: 0.55, lamp: 1.8 },
  dusk: { top: "#3a4866", hor: "#8a94a8", fog: "#6c7688", fn: 15, ff: 170, hc: "#aab8d0", hg: "#3a3a4a", hi: 0.8, sc: "#c8d0e0", si: 0.45, ex: 1.05, win: 0.0, lamp: 0.0, ck: 0.32 },
  sun: { top: "#2f5fb0", hor: "#d8e6f4", fog: "#d0dcea", fn: 80, ff: 700, hc: "#eef4ff", hg: "#9aaabc", hi: 1.15, sc: "#fff4e0", si: 2.8, ex: 0.95, win: 0.0, lamp: 0.0 },
  white: { top: "#9aa8bc", hor: "#e8eef4", fog: "#dde4ec", fn: 60, ff: 560, hc: "#eef4ff", hg: "#aab4c4", hi: 1.35, sc: "#fff8f0", si: 1.1, ex: 1.0, win: 0.0, lamp: 0.0 } };
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
function mixLook(A, B, u) { const o = {}; for (const k in A) { if (typeof A[k] === "number") o[k] = lerp(A[k], B[k], u); else o[k] = "#" + _c1.set(A[k]).lerp(_c2.set(B[k]), u).getHexString(); } return o; }
function lookAt(t, s) { if (t < T.s5) return LOOKS.night; if (s.n === "lapse") { const d = 0.5 + 0.5 * Math.sin((t - T.s5) * 5.5 - 1.6); return mixLook(LOOKS.night, LOOKS.day, d); } if (t < T.s6) return LOOKS.gray; if (t < T.s8) return LOOKS.day; if (t < T.s11) return LOOKS.dusk; if (t < T.s14) return LOOKS.sun; return LOOKS.white; }
function lights(t, s) { const Lk = lookAt(t, s); const m = meAt(t), F = isPov(s) ? CAM.position : s.n === "year" ? V3(330, 205, -230) : s.n === "drone50" ? V3(0, 46, 12) : s.n === "lapse" || s.n === "news" ? V3(0, SN(t), 0) : s.n === "slow" ? V3(1.5, 0, -4) : V3(m[0], m[1], m[2]); const wide = !isPov(s);
  skyU.top.value.set(Lk.top); skyU.hor.value.set(Lk.hor); FOG.color.set(Lk.fog); FOG.near = Lk.fn; FOG.far = Lk.ff; SC.fog = FOG; HEMI.color.set(Lk.hc); HEMI.groundColor.set(Lk.hg); HEMI.intensity = Lk.hi; SUNL.color.set(Lk.sc); SUNL.intensity = Lk.si; R3.toneMappingExposure = Lk.ex;
  for (const M of FACMS) { M.emissiveIntensity = Lk.win; M.color.setScalar(Lk.ck ?? 1); } LAMPM.emissiveIntensity = Lk.lamp;
  const r = wide ? 40 : 16; Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); SUNL.shadow.camera.updateProjectionMatrix();
  SUNL.position.set(F.x - 34, F.y + 40, F.z + 30); SUNL.target.position.set(F.x, F.y, F.z); }
// ---------- Schneebälle (Plan) ----------
let THROWS = null, PUFFL = null;
function buildThrows() { THROWS = []; PUFFL = [];
  const add = (a, f, to, o = {}) => { const d = o.d ?? Math.max(0.22, Math.hypot(to[0] - f[0], to[1] - f[1], to[2] - f[2]) / (o.v ?? 15)); const th = { a, b: a + d, f, to, h: o.h ?? 9.8 * d * d / 8 * 0.7, who: o.who, tgt: o.tgt, big: o.big }; THROWS.push(th); if (o.who) (o.who.thr ||= []).push(a); if (o.tgt) (o.tgt.hit ||= []).push(th.b); if (o.puff !== false) PUFFL.push({ b: th.b, p: to, s: o.big ? 3 : 1 }); return th; };
  const hand = (p, tx, tz) => { const h = p.home, d = Math.hypot(tx - h.x, tz - h.z) || 1, fx = (tx - h.x) / d, fz = (tz - h.z) / d; return [h.x + fx * 0.25 - fz * 0.3, 1.95 * (p.sc || 1), h.z + fz * 0.25 + fx * 0.3]; };
  const viaMe = (f, mx, mz, side, y, k = 1) => { const P = [mx + side, y, mz], dx = P[0] - f[0], dy = P[1] - f[1], dz = P[2] - f[2], s = (mz + 4 - f[2]) / dz; return [f[0] + dx * s, f[1] + dy * s + 0.0, f[2] + dz * s]; };
  FOES.forEach((p, j) => { const r = (k) => rnd(j, 30 + k);
    { const a = 7.7 + r(1) * 1.25; const f = hand(p, 0, 0); add(a, f, viaMe(f, 0, 0, (r(2) < 0.5 ? -1 : 1) * (0.55 + r(3) * 0.9), 1.2 + r(4) * 0.8), { who: p, puff: false }); }
    { const f = hand(p, 0, 0), to = viaMe(f, 0, 0, (r(5) - 0.5) * 1.0, 1.6 + r(6) * 0.35), d = Math.hypot(to[0] - f[0], to[2] - f[2]) / 15, dm = Math.hypot(f[0], f[2]) / 15; add(9.72 + r(7) * 0.35 - dm, f, to, { who: p, puff: false, d }); }
    if (j % 2) { const to = [(r(8) < 0.5 ? -1 : 1) * (0.6 + r(9) * 1.0), 0.12, -0.4 - r(10) * 1.3], f = hand(p, to[0], to[2]); add(10.1 + r(11) * 0.45 - Math.hypot(f[0] - to[0], f[2] - to[2]) / 15, f, to, { who: p }); }
    { const to = [0.6 + r(12) * 3.6, 0.9 + r(13) * 0.55, -4.32], f = hand(p, to[0], to[2]); add(12.12 + r(14) * 0.6 - Math.hypot(f[0] - to[0], f[2] - to[2]) / 15, f, to, { who: p }); }
    if (j % 3 === 0 && j !== 18) { const f = hand(p, 2.2, -0.2); add(12.95 + r(15) * 0.4, f, viaMe(f, 2.2, -0.2, (r(16) < 0.5 ? -1 : 1) * (0.6 + r(17) * 0.6), 1.3 + r(18) * 0.6), { who: p, puff: false }); }
    if (j % 4 === 1) { const to = [2.2 + (r(19) - 0.5) * 3, 0.12, -0.6 - r(20) * 1.4], f = hand(p, to[0], to[2]); add(15.4 + r(21) * 1.6, f, to, { who: p }); } });
  // deine Würfe
  add(RA(), [0.25, 1.45, -0.4], [SHOUT.home.x, 1.72, SHOUT.home.z], { tgt: SHOUT, d: T.voll - RA() });
  for (const [a, p] of [[RB, FOES[8]], [RC, FOES[18]]]) add(a, [2.45, 1.45, -0.6], [p.home.x, 1.75 * p.sc, p.home.z], { tgt: p, d: 0.3 });
  { const g = gPos(RG); add(RG, [g[0] + 0.3, 2.2, g[1] + 0.3], [2.2, 1.62, -0.15], { who: GIANT, puff: false, d: T.mitten - RG }); }
  { const g = gPos(18); add(RBIG(), [2.2, 1.5, 0.0], [g[0], 1.95, g[1]], { tgt: GIANT, big: true, d: 0.38 }); }
  // Hintergrund-Teams
  const adults = BG.filter((p) => !p.kid);
  adults.forEach((p, k) => { const opp = adults.filter((q) => q.team !== p.team); if (!opp.length) return; let a = 4.4 + rnd(k, 40) * 1.8; let n = 0; while (a < 17.6 && n < 9) { const q = opp[Math.floor(rnd(k * 13 + n, 41) * opp.length)]; const miss = rnd(k * 7 + n, 42) < 0.5; const to = miss ? [q.home.x + (rnd(k + n, 43) - 0.5) * 2, 0.12, q.home.z + (rnd(k + n, 44) - 0.5) * 2] : [q.home.x, 1.7 * q.sc, q.home.z]; add(a, hand(p, q.home.x, q.home.z), to, { who: p, tgt: miss ? undefined : q }); a += 1.6 + rnd(k * 5 + n, 45) * 1.8; n++; } });
  // Sonder-Puder: Riese fällt, Kämpfer fällt, Kisten, Deckel
  PUFFL.push({ b: RBIG() + 0.38 + 0.45, p: [gPos(18)[0], 0.3, gPos(18)[1] - 1.3], s: 4 }); PUFFL.push({ b: UI_() + 0.4, p: [0.15, 8.6, -5.6], s: 5 }); PUFFL.push({ b: LID0 + 0.3, p: [0, slopeY(8.8) + 0.1, 8.8], s: 2.2 });
  CRATEP.forEach((c) => PUFFL.push({ b: c.tl, p: [c.x, 8.6, c.z], s: 2.5 }));
  PUFFL.sort((a, b) => a.b - b.b); }
const CRATEP = [[0.25, -4.0, LAND0], [-6, -12, 36.6], [5, -15, 36.75], [-3, -20, 37.0], [8, -7, 36.9]].map(([x, z, tl], k) => ({ x, z, tl, td: 35.2 + k * 0.09 }));
function ballPos(th, t) { const u = clamp((t - th.a) / (th.b - th.a)); return [lerp(th.f[0], th.to[0], u), lerp(th.f[1], th.to[1], u) + th.h * 4 * u * (1 - u), lerp(th.f[2], th.to[2], u)]; }
function updBalls(t) { let k = 0; for (const th of THROWS) { if (t < th.a || t >= th.b) continue; if (k >= BALLS.length) break; const b = BALLS[k++], p = ballPos(th, t); b.visible = true; b.position.set(p[0], p[1], p[2]); b.scale.setScalar(th.big ? 2.6 : 1); }
  for (; k < BALLS.length; k++) BALLS[k].visible = false;
  let j = 0; for (const P of PUFFL) { if (t < P.b || t > P.b + 0.6) continue; if (j >= PUFFS.length) break; const g = PUFFS[j++], u = (t - P.b) / 0.6; g.visible = true; g.position.set(P.p[0], P.p[1], P.p[2]); g.scale.setScalar(P.s);
    g.children.forEach((c, i) => { if (c.isSprite) { c.scale.setScalar(0.25 + u * 0.9); c.material.opacity = 0.85 * (1 - u); return; } const a = i * 2.4 + P.b * 3, r = (0.15 + rnd(i, 50) * 0.3) * eout(u) * 1.6; c.position.set(Math.cos(a) * r, 0.05 + (0.6 + rnd(i, 51) * 0.5) * u - 1.6 * u * u, Math.sin(a) * r); c.scale.setScalar(1 - u * 0.6); }); }
  for (; j < PUFFS.length; j++) PUFFS[j].visible = false; }
// ---------- Hände ----------
function hp(k, x, y, z, rx, ry = 0, rz = 0) { const h = HAND[k].g; h.visible = true; h.position.set(x, y, z); h.rotation.set(rx, ry, rz); }
const P_IDLE = (k, t) => { const sd = k ? 1 : -1; hp(k, sd * 0.17, -0.31 + Math.sin(t * 2.5 + k) * 0.006, -0.42, 0.25, -sd * 0.15, sd * 0.1); };
const P_GUARD = (k, t, lo = 0) => { const sd = k ? 1 : -1; hp(k, sd * 0.12, -0.19 - lo + Math.sin(t * 3 + k) * 0.008, -0.4, 1.0, -sd * 0.1, -sd * 0.2); };
const P_RUN = (k, t) => { const sd = k ? 1 : -1, ph = Math.sin(t * Math.PI * 2 * 2.7 + k * Math.PI); hp(k, sd * 0.15, -0.28 + ph * 0.06, -0.42 + ph * 0.1, 0.55 + ph * 0.35, 0, sd * 0.25); };
const P_PUNCH = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * 0.15 * (1 - e), -0.25 + 0.17 * e, -0.38 - 0.3 * e, 0.15 + 0.1 * e, -sd * 0.15 * e, 0); };
const P_UPPER = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * 0.12 * (1 - e) + sd * 0.02, -0.32 + 0.3 * e, -0.4 - 0.18 * e, 0.2 + 1.0 * e, 0, 0); };
const P_PLANT = (k) => { const sd = k ? 1 : -1; hp(k, sd * 0.2, -0.36, -0.5, -0.35, 0, sd * 0.15); };
const P_SCOOP = (k, t) => { const sd = k ? 1 : -1, w = Math.sin(t * 16 + k * Math.PI) * 0.03; hp(k, sd * (0.1 + w), -0.3 + Math.abs(w), -0.52, 0.5, -sd * 0.5, sd * 0.3); };
const P_COVER = (k, t) => { const sd = k ? 1 : -1; hp(k, sd * 0.09, -0.06 + Math.sin(t * 14 + k) * 0.02, -0.3, 1.45, sd * 0.3, -sd * 0.3); };
// Wurf: e < 0 Ausholen (−0.35…0), e > 0 Durchziehen (0…0.3)
function P_THROW(t, r) { if (t < r) { const u = eio(clamp(1 - (r - t) / 0.3)); hp(1, lerp(0.15, 0.3, u), lerp(-0.25, -0.02, u), lerp(-0.42, -0.2, u), lerp(0.5, 1.9, u), -0.4 * u, -0.3 * u); hp(0, -0.12 + 0.05 * u, -0.2, -0.45 - 0.08 * u, 1.0, 0.3 * u, 0.2); return 1; } const e = eout(clamp((t - r) / 0.25)); hp(1, lerp(0.3, 0.02, e), lerp(-0.02, -0.18, e), lerp(-0.2, -0.62, e), lerp(1.9, 0.35, e), lerp(-0.4, 0.3, e), 0); hp(0, -0.16, -0.3, -0.42, 0.4, 0, -0.1); return 0; }
function hands(t, s) { HAND.forEach((h) => (h.g.visible = false)); HBALL.visible = false; BIGB.visible = false; HCRATE.visible = false; HLID.visible = false; HANDS.visible = isPov(s) && s.n !== "room" || (s.n === "room" && t > 26.0 && t < 27.1); if (!HANDS.visible) return;
  const both = (f) => { f(0); f(1); };
  if (s.n === "room") { const e = 0.6 + 0.4 * bump(t, 26.5, 26.6, 26.85, 27.0); both((k) => { const sd = k ? 1 : -1; hp(k, sd * 0.16, -0.12, -0.38 - 0.05 * e, 1.35, -sd * 0.2, 0); }); return; }
  if (s.n === "pov1") {
    if (t < 7.6) return both((k) => P_IDLE(k, t));
    if (t < 9.55) { P_GUARD(0, t); P_GUARD(1, t); return; }
    if (t < 10.0) return both((k) => P_GUARD(k, t, 0.12));
    if (t < 10.42) { HBALL.visible = t > 10.25; return both((k) => P_SCOOP(k, t)); }
    if (t < RA() + 0.3) { HBALL.visible = t < RA(); P_THROW(t, RA()); return; }
    if (t < T.ab) return both((k) => P_GUARD(k, t));
    if (t < TC()) return both((k) => P_RUN(k, t));
    if (t < 12.6) { HBALL.visible = true; return both((k) => P_GUARD(k, t, 0.1)); }
    if (t < SLOWS) { const r = t < RB + 0.12 ? RB : RC; HBALL.visible = t < r; P_THROW(t, r); return; }
    if (t < 15.4) return;
    if (t < T.okay) return both((k) => P_IDLE(k, t));
    if (t < 16.72) { const w = eio(ramp(t, T.okay, 16.72)); hp(0, lerp(0.3, -0.35, w), -0.02, -0.2, 1.45, 0.4, -0.2); P_IDLE(1, t); return; }
    if (t < 17.12) { BIGB.visible = true; const g = ramp(t, 16.72, 17.1); BIGB.scale.setScalar(0.35 + 0.65 * g); BIGB.position.set(0, -0.3, -0.72); both((k) => { const sd = k ? 1 : -1; hp(k, sd * (0.12 + 0.18 * g), -0.3, -0.62, 0.1, -sd * 0.5, sd * 0.4); }); return; }
    if (t < RBIG()) { BIGB.visible = true; BIGB.scale.setScalar(1); const u = eio(ramp(t, 17.12, RBIG())); BIGB.position.set(0, lerp(-0.34, -0.22, u), -0.8); both((k) => { const sd = k ? 1 : -1; hp(k, sd * 0.31, lerp(-0.34, -0.22, u), -0.72, 0.3, -sd * 0.6, sd * 0.5); }); return; }
    if (t < RBIG() + 0.4) { const e = eout(ramp(t, RBIG(), RBIG() + 0.25)); both((k) => { const sd = k ? 1 : -1; hp(k, sd * lerp(0.3, 0.12, e), lerp(-0.05, -0.15, e), lerp(-0.5, -0.65, e), lerp(0.3, 0.6, e), 0, 0); }); return; }
    return both((k) => P_GUARD(k, t)); }
  if (s.n === "pov7") { if (t < W1() - 0.1) return both((k) => P_PLANT(k)); return both((k) => P_IDLE(k, t)); }
  if (s.n === "pov20") {
    if (t < T.renn - 0.1) return both((k) => P_IDLE(k, t));
    if (t < LAND0) return both((k) => P_RUN(k, t));
    if (t < GRAB) return both((k) => P_SCOOP(k, t));
    if (t < DROP) { HCRATE.visible = true; const j = t > 37.9 ? noise(t * 10, 9) * 0.06 : 0; HCRATE.position.set(j, -0.62 + 0.12 * ramp(t, GRAB, GRAB + 0.3), -0.78 - Math.abs(j)); HCRATE.rotation.set(0, j * 2, 0); both((k) => { const sd = k ? 1 : -1; hp(k, sd * 0.42 + j, -0.5 + 0.12 * ramp(t, GRAB, GRAB + 0.3), -0.76, 0.2, -sd * 0.9, 0); }); return; }
    if (t < 41.3) return both((k) => P_GUARD(k, t, t > 40.4 && t < 41.0 ? 0.06 : 0));
    if (t < 41.95) { P_GUARD(0, t); P_UPPER(1, pulse(t, UI_(), 0.18, 0.35)); return; }
    return both((k) => P_GUARD(k, t)); }
  if (s.n === "pov50") {
    if (t < LID0) { HLID.visible = true; HLID.position.set(0, -0.66, -0.55); HLID.rotation.set(1.25, 0, 0); both((k) => { const sd = k ? 1 : -1; hp(k, sd * 0.42, -0.62, -0.55, 0.95, -sd * 0.9, 0); }); return; }
    if (t < HOP) { const e = eout(ramp(t, LID0, LID0 + 0.2)); both((k) => { const sd = k ? 1 : -1; hp(k, sd * 0.25, lerp(-0.5, -0.4, e), lerp(-0.58, -0.66, e), lerp(0.95, -0.2, e), 0, 0); }); return; }
    if (t < SL) return both((k) => { const sd = k ? 1 : -1; hp(k, sd * 0.3, -0.22, -0.42, 0.7, 0, sd * 0.4); });
    return both((k) => { const sd = k ? 1 : -1, w = Math.sin((t - SL) * 5.2 + k) * 0.05; hp(k, sd * (0.34 + w), -0.2 - sd * Math.sin((t - SL) * 5.2) * 0.06, -0.42, 0.45, 0, sd * 0.6); }); }
}
// ---------- Figuren ----------
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function place(p, x, y, z, mode, t) { posePerson(p, t, mode); p.g.position.x = x; p.g.position.z = z; p.g.position.y += y; p.g.visible = true; }
function face(p, x, z) { p.g.rotation.y = Math.atan2(x - p.g.position.x, z - p.g.position.z); }
// Wurf-Animation einer Figur (Ausholen 0,35 s, Durchziehen 0,3 s), Ducken/Formen dazwischen
function throwAnim(p, t) { if (!p.thr) return false; for (const a of p.thr) { if (t > a - 0.38 && t < a + 0.3) { const ar = p.arms[1]; if (t < a) { const u = eio(ramp(t, a - 0.38, a)); ar.rotation.x = lerp(0, -3.6, u); ar.rotation.z = 0.2 * u; } else { const e = eout(ramp(t, a, a + 0.25)); ar.rotation.x = lerp(-3.6, -1.1, e); } p.arms[0].rotation.x = -1.2; return true; }
    if (t > a - 1.2 && t < a - 0.45) { const u = bump(t, a - 1.2, a - 1.05, a - 0.6, a - 0.45); p.g.rotation.x = 0.75 * u; p.arms.forEach((ar) => (ar.rotation.x = -0.9 * u)); return true; } } return false; }
function hitAnim(p, t) { if (!p.hit) return 0; for (const b of p.hit) if (t > b && t < b + 0.5) { const e = 1 - (t - b) / 0.5; p.head.rotation.x = -0.5 * e; p.arms.forEach((ar, k) => { ar.rotation.x = -2.2 * e; ar.rotation.z = (k ? 1 : -1) * 0.4 * e; }); p.mouth.scale.y = 3; return e; } return 0; }
function fallBack(p, t0, t, k = 1.45) { const e = eout(ramp(t, t0, t0 + 0.55)); if (t <= t0) return; p.head.rotation.x = -0.6 * Math.min(1, (t - t0) / 0.08); p.g.rotation.x = -k * e; p.arms.forEach((a, i) => { a.rotation.x = lerp(-1.2, -2.9, e); a.rotation.z = (i ? 1 : -1) * 0.6 * e; }); p.mouth.scale.y = 2.4; }
function updatePeople(t, s) {
  const cam = CAM.position, me = meAt(t); ALL.forEach((p) => (p.g.visible = false)); DFIGHT.g.visible = false;
  const fight = t < T.s5 && (s.n === "drone" || s.n === "pov1" || s.n === "slow");
  if (fight) { const sn = SN(t), dr = t < 4.3;
    [...FOES, SHOUT].forEach((p) => { const i = p.seed, h = p.home; let x = h.x + Math.sin(t * 0.8 + i) * 0.15, z = h.z; place(p, x, 0.02, z, "stand", t + i); face(p, me[0], me[2]); p.mouth.scale.y = 1.6 + Math.abs(Math.sin(t * 7 + i)) * 1.2;
      if (t < T.alle - 0.3 + rnd(i, 3) * 0.4) { if (p !== SHOUT) { p.g.rotation.y = rnd(i, 4) * 6.28; p.g.rotation.x = rnd(i, 5) < 0.3 ? 0.6 : 0; p.arms.forEach((a) => (a.rotation.x = rnd(i, 5) < 0.3 ? -0.9 : 0)); p.mouth.scale.y = 1.4; } }
      throwAnim(p, t); hitAnim(p, t);
      if (p === SHOUT) { p.mouth.scale.y = talkM(t, T.x1, T.s2, 3.2); if (t > T.x1 - 0.2 && t < T.alle + 0.6 && !p.thr?.some((a) => Math.abs(t - a) < 0.4)) { p.arms[1].rotation.x = -1.6; p.arms[0].rotation.x = -2.8 * bump(t, T.alle - 0.1, T.alle + 0.1, T.alle + 0.4, T.alle + 0.6); } fallBack(p, T.voll, t); }
      if (p === FOES[8]) fallBack(p, RB + 0.3, t, 1.0); if (p === FOES[18]) fallBack(p, RC + 0.3, t, 1.0); });
    { const p = GIANT, g = gPos(t), slow = s.n === "slow"; place(p, g[0], 0.02, g[1], t > 12.75 && t < 13.95 ? "run" : "stand", slow ? 12.75 + (t - 12.75) * 0.45 : t); face(p, 2.2, -0.2); p.mouth.scale.y = talkM(t, T.g1, T.s4, 3.4) * 1.3;
      if (t > 13.95 && t < RG + 0.4) { const ar = p.arms[1]; if (t < RG) { const u = eio(ramp(t, 13.95, RG)); ar.rotation.x = lerp(-1.0, -3.7, u); } else { ar.rotation.x = lerp(-3.7, -1.0, eout(ramp(t, RG, RG + 0.3))); } p.arms[0].rotation.x = -1.3; }
      if (t > T.mitten && t < RBIG() + 0.38) { p.mouth.scale.y = 3.2; p.arms.forEach((a, k) => (a.rotation.x = -2.6 + Math.sin(t * 9 + k * 3) * 0.3)); p.g.position.y += Math.abs(Math.sin(t * 6)) * 0.12; }
      fallBack(p, RBIG() + 0.38, t, 1.5); if (t > RBIG() + 0.38) p.g.position.y -= 0.35 * ramp(t, RBIG() + 0.6, RBIG() + 0.9); }
    BG.forEach((p, i) => { const h = p.home; let x = h.x, z = h.z, mode = "stand"; if (p.walk && !p.thr) { const q = ((t * 1.1 + i * 3) % 10) - 5; x = clamp(h.x + q, -20, 20); mode = "walk"; } place(p, x, 0.02, z, mode, t + i);
      if (p.kid) { const sm = SNOWMEN[i % SNOWMEN.length].position; face(p, sm.x, sm.z); p.g.rotation.x = 0.4 + Math.sin(t * 3 + i) * 0.2; p.arms.forEach((a, k) => (a.rotation.x = -1.2 + Math.sin(t * 4 + k + i) * 0.4)); p.mouth.scale.y = 2; return; }
      if (mode === "walk") p.g.rotation.y = Math.PI / 2 * ((Math.floor((t * 1.1 + i * 3) / 10) % 2) ? -1 : 1); else { const op = BG.find((q, j) => j !== i && q.team !== p.team && Math.abs(q.home.z - h.z) < 8); face(p, op ? op.home.x : 0, op ? op.home.z : 0); }
      p.mouth.scale.y = 1.5 + Math.abs(Math.sin(t * 6 + i)) * 1.5; throwAnim(p, t); hitAnim(p, t); });
  }
  // Tag 7: Leute auf der Schneedecke
  if (t >= T.s6 && t < T.s8 && s.n === "pov7") { const sn = SN(t) - 0.25; BG.slice(0, 16).forEach((p, i) => { const a = rnd(i, 80) * 6.28, r = 5 + rnd(i, 81) * 14; let x = 2 + Math.cos(a) * r * 0.8, z = -2 + Math.sin(a) * r * 1.2; const wk = i % 3 !== 0; if (wk) { x += Math.cos(a + 1.57) * (t - 28) * 0.9; z += Math.sin(a + 1.57) * (t - 28) * 0.9; } x = clamp(x, -12, 20); z = clamp(z, -26, 30);
      place(p, x, sn, z, wk ? "walk" : "stand", t + i); if (wk) p.g.rotation.y = Math.atan2(Math.cos(a + 1.57), Math.sin(a + 1.57)); else { p.g.rotation.x = 0.5; p.arms.forEach((ar) => (ar.rotation.x = -1.0 + Math.sin(t * 4 + i) * 0.5)); } p.mouth.scale.y = 1.3; }); }
  // Tag 20: Menge, Feuer, Kisten, Kämpfer
  if (t >= T.s8 && t < T.s11 && s.n === "pov20") { const sn = SN(t) - 0.2;
    BG.slice(0, 44).forEach((p, i) => { const fi = FIRES[i % 3].position; const a = i * 2.39, r = 1.3 + (i % 4) * 0.25; let x = fi.x + Math.cos(a) * r, z = fi.z + Math.sin(a) * r; if (i >= 15) { x = -17 + rnd(i, 82) * 34; z = -24 + rnd(i, 83) * 40; if (Math.hypot(x, z - 1) < 4) x += 5; } let mode = "stand";
      const tg = T.renn + rnd(i, 84) * 0.5; if (t > tg) { const c = CRATEP[1 + (i % 4)], u = clamp((t - tg) * 4.2 / (Math.hypot(c.x - x, c.z - z) || 1)); const ox = x, oz = z; x = lerp(x, c.x + Math.cos(a) * (0.9 + (i % 3) * 0.4), u); z = lerp(z, c.z + Math.sin(a) * (0.9 + (i % 3) * 0.4), u); mode = u < 1 ? "run" : "stand"; place(p, x, sn, z, mode, t + i); if (u < 1) face(p, c.x, c.z); else { face(p, c.x, c.z); p.arms.forEach((ar, k) => (ar.rotation.x = -1.6 + Math.sin(t * 9 + i + k * 2) * 0.6)); p.g.rotation.x = 0.25; } p.mouth.scale.y = 2.6; return; }
      place(p, x, sn, z, mode, t + i); if (i < 15) { face(p, fi.x, fi.z); p.arms.forEach((ar) => (ar.rotation.x = -1.3)); p.head.rotation.x = 0.2; } if (t > 33.9) { p.head.rotation.x = -0.6; } p.mouth.scale.y = 1.2; });
    { const p = DFIGHT; if (t > 36.6) { const c = Math.min(1, (t - 36.6) / 0.9); const x = lerp(-4.5, 0.15, eio(c)), z = lerp(-6.5, -4.75, eio(c)); place(p, x, sn, z, c < 1 ? "run" : "stand", t); face(p, me[0], me[2]); p.mouth.scale.y = talkM(t, T.d1, T.s10, 3.4) * 1.3;
        if (t > GRAB && t < DROP) { p.arms.forEach((a, k) => { a.rotation.x = -1.45 + noise(t * 10, k) * 0.15; a.rotation.z = (k ? -1 : 1) * 0.35; }); p.g.rotation.x = -0.15 + noise(t * 10, 7) * 0.08; }
        if (t > DROP) { p.arms.forEach((a, k) => { a.rotation.x = -1.2 + Math.sin(t * 4 + k) * 0.08; a.rotation.z = (k ? -1 : 1) * 0.15; }); }
        const wu = ramp(t, 39.95, 40.4), sw = eio(ramp(t, 40.4, 40.8)), rc = ramp(t, 40.8, 41.4); if (t > 39.95 && t < 41.4) { const a = p.arms[1]; a.rotation.x = lerp(lerp(-1.2, 0.55, wu), -1.6, sw); a.rotation.z = lerp(-0.9 * wu, 0.85, sw); if (rc > 0) { a.rotation.x = lerp(-1.6, -1.2, rc); a.rotation.z = lerp(0.85, -0.15, rc); } p.g.rotation.y += 0.35 * wu - 0.8 * sw + 0.45 * rc; }
        fallBack(p, UI_(), t); if (t > UI_()) { p.g.position.z -= 0.6 * eout(ramp(t, UI_(), UI_() + 0.5)); p.g.position.y -= 0.45 * ramp(t, UI_() + 0.35, UI_() + 0.7); } } } }
  // Kameraabstand
  if (isPov(s)) for (const p of ALL) { if (!p.g.visible || p === DFIGHT) continue; const dx = p.g.position.x - cam.x, dz = p.g.position.z - cam.z, d = Math.hypot(dx, dz); if (Math.abs(p.g.position.y - (cam.y - E)) < 1.4 && d < 0.8) { if (d < 0.01) p.g.position.x += 0.8; else { p.g.position.x = cam.x + dx / d * 0.8; p.g.position.z = cam.z + dz / d * 0.8; } } }
  // Du (Außensicht)
  const M = MEFULL; M.g.visible = s.n === "drone" || s.n === "slow" || s.n === "drone50" || s.n === "jump"; MELID.visible = false; if (!M.g.visible) { if (s.n === "pov50" && t > LID0) { MELID.visible = true; const lp = t < HOP + 0.15 ? [0, slopeY(8.8) + 0.04 + 0.5 * (1 - eout(ramp(t, LID0, LID0 + 0.3))), 8.8] : [me[0], me[1] - 0.06, me[2]]; MELID.position.set(...lp); MELID.rotation.set(0, t > SL ? -Math.cos((t - SL) * 5.2) * 0.3 : 0, 0); } return; }
  M.g.rotation.set(0, 0, 0);
  if (s.n === "drone") { place(M, 0, 0.02, 0, "stand", t); M.g.rotation.y = Math.PI; }
  if (s.n === "slow") { place(M, 2.2, 0.02, -0.2, "stand", t); face(M, gPos(t)[0], gPos(t)[1]); M.arms[1].rotation.x = t < 14.1 ? -1.1 : -2.4; M.arms[0].rotation.x = -1.3; M.head.rotation.x = 0.1; M.mouth.scale.y = 1.8; if (t > T.mitten - 0.25) M.g.rotation.x = -0.15; }
  if (s.n === "drone50") { const z = lerp(20, 14, ramp(t, T.s11, T.du50)); place(M, 0, slopeY(z), z, "walk", t); M.g.rotation.y = Math.PI; M.arms.forEach((a) => (a.rotation.x = -1.2)); MELID.visible = true; MELID.position.set(0, slopeY(z) + 1.05, z - 0.42); MELID.rotation.set(1.3, 0, 0); }
  if (s.n === "jump") { const tj = T.absprung + 0.08 + (t - s.a) * 0.22, mj = meAt(tj); place(M, mj[0], mj[1], mj[2], "stand", tj); M.g.rotation.y = Math.PI / 2; M.legs[0].rotation.x = -0.6; M.legs[1].rotation.x = 0.4; M.arms[0].rotation.z = -1.2; M.arms[1].rotation.z = 1.2; M.arms.forEach((a) => (a.rotation.x = -0.3)); M.g.rotation.x = 0.0; M.g.rotation.z = 0.15; M.mouth.scale.y = 3; MELID.visible = true; MELID.position.set(mj[0], mj[1] - 0.04, mj[2]); MELID.rotation.set(0.2, 0, 0.15); }
}
// ---------- Welt-Update ----------
function avaFront(t) { return kf([[46.8, 52], [48.45, 34], [49.65, 3], [50.7, -30], [51.5, -48]], t, -1)[1]; }
function updateWorld(t, s) {
  const sn = SN(t), t50 = tag50(t); SNOWP.position.y = sn; SLOPE.visible = t50; KICK.visible = t50; SNOWP.visible = true;
  CARS.forEach((g, i) => { const bur = sn > 1.4; g.visible = !bur; MOUNDS[i].visible = bur && sn < 6; MOUNDS[i].position.y = sn - 0.15; });
  SNOWMEN.forEach((g) => (g.visible = sn < 1.5)); KIOSKS.forEach((g) => (g.visible = sn < 3));
  WINF.visible = s.n === "pov7"; WINF.position.set(0, sn + 0.3, WINZ);
  ROOM.visible = s.n === "room"; DOORG.rotation.y = 0.32 * ramp(t, 26.2, 26.45) + 0.04 * bump(t, 26.55, 26.62, 26.85, 27.0);
  DCRUMB.forEach((c, k) => { const t0 = 26.3 + rnd(k, 1) * 0.8, u = clamp((t - t0) / 0.6); c.visible = t > t0 && s.n === "room"; c.position.set(0.35 + rnd(k, 2) * 0.12, Math.max(0.03, 1.0 + rnd(k, 3) * 1.0 - 4.9 * u * u * 0.36 * 3), -3.55 + u * 0.25); });
  // Bildschirme
  const off = t >= T.s8 && t < T.s14; if (off) setScr(4, 0); else if (t < T.s5) setScr(0, 0); else setScr(1, Math.floor(t * 2) % 2 === 0); SCREENS.forEach((S) => { if (S.L) S.L.intensity = off ? 0 : 5; });
  TICKM.map = t > T.s5 ? TICK[1] : TICK[0]; TICK[0].offset.x = TICK[1].offset.x = t * 0.06; TICKM.color.set(off ? "#000000" : "#ffffff");
  FIRES.forEach((g, k) => { g.visible = t >= T.s8 && t < T.s11; g.position.y = sn - 0.3; const fl = g.userData.fl; fl.forEach((f, i) => { f.scale.y = 0.8 + Math.abs(Math.sin(t * 13 + i * 2 + k)) * 0.7; f.rotation.z = Math.sin(t * 9 + i) * 0.2; }); g.userData.L.intensity = 14 + Math.sin(t * 17 + k) * 3; });
  // Kisten am Fallschirm
  CRATES.forEach((g, k) => { const c = CRATEP[k]; g.visible = t > c.td && t < T.s11 && !(k === 0 && t > GRAB && t < DROP); if (!g.visible) return; const ud = g.userData; const hp0 = heliAt(c.td);
    if (k === 0 && t > DROP) { g.position.set(0.7, 8.5, -3.9); g.rotation.set(0, 0.5, 0); ud.ch.visible = false; ud.st.forEach((l) => (l.visible = false)); return; }
    const u = clamp((t - c.td) / (c.tl - c.td)), y = lerp(hp0.y - 2, 8.5, 1 - Math.pow(1 - u, 1.25)); g.position.set(lerp(hp0.x, c.x, eout(u)), y, lerp(hp0.z, c.z, eout(u))); g.rotation.set(Math.sin(t * 2 + k) * 0.1 * (1 - u), k, Math.cos(t * 2.3 + k) * 0.1 * (1 - u)); const open = ramp(t, c.td + 0.1, c.td + 0.45); ud.ch.visible = u < 1; ud.st.forEach((l) => (l.visible = u < 1)); ud.ch.scale.set(open, 0.7 * open, open); });
  // Hubschrauber
  HELI.visible = t > 33.5 && t < 39.5; HSPOT.intensity = 0; if (HELI.visible) { const p = heliAt(t), q = heliAt(t + 0.2); HELI.position.copy(p); HELI.lookAt(V3(q.x, p.y, q.z).add(V3(0.001, 0, 0))); HELI.rotateY(Math.PI); HELI.rotation.x += 0.0; HELI.userData.rot.rotation.y = t * 31; HELI.userData.tr.rotation.x = t * 43; }
  // Lawine
  AVA.visible = (s.n === "pov50" && t > 46.7) || s.n === "jump"; if (AVA.visible) { const tt = s.n === "jump" ? T.absprung + 0.08 + (t - s.a) * 0.22 : t, zf = avaFront(tt);
    AVAB.forEach((m, k) => { const u = m.userData, z = zf + u.dz; m.position.set(u.x, slopeY(z) + u.y * 1.6 + Math.abs(Math.sin(tt * 3 + k)) * 1.5 - 1, z); m.rotation.set(tt * 2 + u.r, tt * 1.3 + k, 0); });
    AVAC.forEach((sp, k) => { const u = sp.userData, z = zf + u.dz; sp.position.set(u.x, slopeY(z) + u.y, z); sp.scale.setScalar(u.s * (1 + 0.2 * Math.sin(tt * 2 + k))); }); }
  // Schneefall
  const pov = isPov(s), fall = s.n === "lapse" ? 9 : s.n === "jump" ? 0.6 : 1.8, wind = s.n === "lapse" ? 3 : 0.7, tt = s.n === "lapse" ? t * 1.0 : t;
  FLN.o.visible = (pov && s.n !== "room") || s.n === "slow"; FLF.o.visible = !pov || s.n === "pov50"; FLN.o.material.opacity = t50 ? 0.55 : 0.95; FLF.o.material.size = s.n === "pov50" ? 0.25 : 0.5;
  if (FLN.o.visible) updFlakes(FLN, tt, CAM.position, fall, wind); if (FLF.o.visible) updFlakes(FLF, tt, CAM.position, fall * 2.2, wind * 2);
  updBalls(t);
}
function heliAt(t) { const K = [[33.4, -14, 46, 64], [35.0, 0, 30, -4], [35.75, 0, 29.5, -8], [36.6, 6, 32, -16], [39.6, 50, 48, -70]]; const k = kf(K.map((r) => [r[0], r[1], r[2], r[3]]), t, -1); return V3(k[1], k[2], k[3]); }
// ---------- Rendern ----------
let ready = false, pending = 0;
// Hook: 0 s bis s1 = Schnellschnitt-Vorschau der krassesten Momente (Flash-Forward), dann Drohne
let HOOKF = 0, HOOKW = 0;
function hookMap(t) { if (t >= T.s1) return null;
  if (t < 0.42) return lerp(13.7, 14.1, t / 0.42); if (t < 0.8) return lerp(T.mitten - 0.04, T.mitten + 0.3, (t - 0.42) / 0.38);
  if (t < 1.5) return lerp(40.6, 41.85, (t - 0.8) / 0.7); return lerp(56.2, 57.4, (t - 1.5) / (T.s1 - 1.5)); }
function renderAt(t) { const hm = hookMap(t); if (hm) { HOOKF = 1; HOOKW = Math.max(0, 1 - Math.min(...[0.8, 1.5].map((c) => Math.abs(t - c))) / 0.09) * 0.8; renderCore(hm); HOOKF = 0; return; } renderCore(t); }
function renderCore(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  if (!THROWS) buildThrows();
  const s = sceneAt(t); updatePeople(t, s); updateWorld(t, s); setupCamera(t, s); lights(t, s); updateWorld(t, s); updatePeople(t, s); hands(t, s); CAM.updateMatrixWorld(true);
  const src = render3D();
  const spd = isPov(s) ? runK(t) * 0.5 + (s.n === "pov50" && t > SL ? 0.4 + 0.5 * ramp(t, SL, 50.4) : 0) : s.n === "lapse" ? 0.25 : 0;
  const tint = t < T.s5 ? "rgba(150,170,255,0.16)" : s.n === "pov20" ? "rgba(140,160,200,0.2)" : s.n === "room" ? "rgba(255,190,120,0.18)" : "rgba(200,220,255,0.12)";
  composite(src, { tint, vig: s.n === "slow" || s.n === "jump" ? 0.6 : 0.42, soft: 0.1, bloom: t < T.s5 ? 0.42 : 0.3, blur: 9, mid0: 0.28, mid1: 0.78, speed: spd });
  screen(); splatHud(t);
  for (const [t0, k, d] of [[UI_(), 0.55, 0.18], [T.voll, 0.25, 0.15], [RBIG() + 0.38, 0.35, 0.2], [T.s6 - 0.1, 0.9, 0.5], [T.s8 - 0.1, 0.9, 0.5], [T.s11 - 0.1, 0.9, 0.5], [T.s14 - 0.05, 1.0, 0.7]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  for (const t0 of [T.s6, T.s8, T.s11, T.s14]) WHITE = Math.max(WHITE, ramp(t, t0 - 0.35, t0 - 0.1) * (t < t0 ? 0.9 : 0));
  for (const c of [4.3, SLOWS, T.mitten - 0.02, T.s5, T.n1, T.du50 - 0.1, T.absprung + 0.08]) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  RED = Math.max(0.4 * pulse(t, UI_(), 0.02, 0.5), 0.3 * pulse(t, 40.75, 0.02, 0.4), 0.3 * ramp(t, 49.4, 50.6) * (t < T.absprung + 0.08 ? 1 : 0));
  if (HOOKF) WHITE = Math.max(WHITE, HOOKW);
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 1150); g.addColorStop(0, "rgba(255,0,0,0)"); g.addColorStop(1, `rgba(200,0,0,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  if (!HOOKF) hud(t, s);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
