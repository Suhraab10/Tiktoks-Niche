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
const skyU = { top: { value: new THREE.Color("#8ea6bf") }, hor: { value: new THREE.Color("#e6edf2") }, dark: { value: 0 }, sunD: { value: new THREE.Vector3(0, -1, 0) }, sunK: { value: 0 } };
const skyMat = new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: "uniform vec3 top, hor, sunD; uniform float dark, sunK; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.); vec3 c = mix(hor, top, pow(h, 0.6)); float sd = max(dot(normalize(vP), sunD), 0.); c += sunK * (vec3(1.0, 0.85, 0.6) * smoothstep(0.9985, 0.9993, sd) * 2.2 + vec3(1.0, 0.55, 0.25) * pow(sd, 24.) * 0.7 + vec3(1.0, 0.45, 0.3) * pow(sd, 4.) * 0.25); if (vP.y < 0.) c = mix(hor, vec3(0.03,0.04,0.08), clamp(-vP.y*3.,0.,1.)); c *= 1. - dark; gl_FragColor = vec4(c, 1.); }" });
const SKY = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 16), skyMat); SC.add(SKY);
{ const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), skyMat)); const pm = new THREE.PMREMGenerator(R3); SC.environment = pm.fromScene(es, 0, 0.1, 100).texture; }
const FOG = new THREE.Fog("#dfe6ec", 30, 260); SC.fog = FOG;
// ---------- Menschen (Low-Poly mit einfachem Gesicht) ----------
const SKINS = ["#f2c9a8", "#e3b08a", "#c98f68", "#a8714a", "#7a4e33", "#f6d6be"], CLO = ["#d94a3a", "#2e7fc2", "#2aa36b", "#e6b23a", "#8a5ab0", "#f4f2ee", "#e86a9a", "#2b8a80", "#f08a3a", "#1d1d24"], PANTS = ["#2a3a5a", "#3a3a40", "#c8b89a", "#4a6a8a", "#5a4a3a"], HAIR = ["#2a1d18", "#6b3b22", "#c4562a", "#d8a85a", "#8a8580"];
// Runde Cartoon-Menschen (glatte Kapseln/Kugeln, menschlichere Proportionen, etwas größer)
const SM = new Map();
function MATS(col, o = {}) { const k = col + JSON.stringify(o); if (!SM.has(k)) SM.set(k, new THREE.MeshStandardMaterial({ color: col, roughness: 0.7, metalness: 0, ...o })); return SM.get(k); }
const PG = { sph: new THREE.SphereGeometry(1, 14, 10), hemi: new THREE.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.55), cap: new THREE.CapsuleGeometry(1, 1, 4, 10), cyl: new THREE.CylinderGeometry(1, 1, 1, 10), tor: new THREE.TorusGeometry(1, 0.32, 6, 12) };
function PM(geo, m, sx, sy, sz, x, y, z, par, rx = 0, rz = 0) { const o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; }
const CGC = new Map(); function capGeo(r, mid) { const k = r.toFixed(3) + "/" + mid.toFixed(3); if (!CGC.has(k)) CGC.set(k, new THREE.CapsuleGeometry(r, mid, 4, 10)); return CGC.get(k); }
function capsule(m, r, L, par, x, yTop, z, sx = 1, sz = 1) { const mid = Math.max(0.001, L - 2 * r), o = new THREE.Mesh(capGeo(r, mid), m); o.scale.set(sx, 1, sz); o.position.set(x, yTop - L / 2, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; }
const MOUTHG = new THREE.SphereGeometry(1, 10, 6); MOUTHG.scale(0.04, 0.012, 0.012);
function person(i, o = {}) { const g = new THREE.Group(), sk = MATS(o.skin || SKINS[i % 6]), topC = o.top || CLO[Math.floor(rnd(i, 2) * 10)], top = MATS(topC), topD = MATS(shade(topC, 0.82)), pa = MATS(o.pants || PANTS[Math.floor(rnd(i, 3) * 5)]), hcol = o.hair || HAIR[Math.floor(rnd(i, 4) * 5)], hc = MATS(hcol);
  const bw = 0.92 + rnd(i, 7) * 0.22; // Statur
  // Beine (Pivot an der Hüfte)
  const legs = [-0.12, 0.12].map((x) => { const p = new THREE.Group(); p.position.set(x * bw, 0.95, 0); capsule(pa, 0.105, 0.55, p, 0, 0.06, 0); const kn = new THREE.Group(); kn.position.set(0, -0.42, 0.01); p.add(kn); p.knee = kn; capsule(pa, 0.085, 0.5, kn, 0, 0, 0); PM(PG.sph, MATS(o.boots || "#3a3a40"), 0.1, 0.075, 0.15, 0, -0.46, 0.04, kn); g.add(p); return p; });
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
  if (o.guenther) { const hc = MATS(o.hair || "#a9a9a9"), gm = MATS(o.hatC || "#3fa83a"), bd = MATS("#1a1a1a");
    for (const sd of [-1, 1]) PM(PG.sph, hc, 0.08, 0.03, 0.035, sd * 0.05, -0.05, 0.152, p.head, 0, sd * 0.22); // grauer Schnauzer
    for (const sd of [-1, 1]) PM(PG.cap, hc, 0.016, 0.03, 0.014, sd * 0.06, 0.105, 0.148, p.head, 0, Math.PI / 2 + sd * 0.1); // buschige Brauen
    const h = new THREE.Group(); h.position.set(0, 0.13, -0.005); h.rotation.set(-0.08, 0, 0.06); p.head.add(h); p.hatG = h; // grüner Hut
    PM(PG.cyl, gm, 0.29, 0.016, 0.28, 0, 0, 0, h); PM(PG.cyl, gm, 0.168, 0.13, 0.165, 0, 0.07, 0, h); PM(PG.cyl, bd, 0.171, 0.035, 0.168, 0, 0.03, 0, h); PM(PG.cyl, MATS(shade(o.hatC || "#3fa83a", 0.85)), 0.13, 0.012, 0.128, 0, 0.13, 0, h); }
  return p; }
// Günther – wiederkehrender Charakter (Opa, grauer Schnauzer, grüner Hut, schlicht grünes Outfit)
const GUENTHER_OPT = { top: "#4a8a3c", pants: "#3b6c30", hair: "#a9a9a9", skin: "#e8b48e", boots: "#5a3a22", guenther: true };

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
// ==================== Welt 28: Hawaii – Strand, kleine Surferstadt, Mauna Loa, Lava ====================
const CITY = new THREE.Group(); SC.add(CITY);
const SHORE = (x) => 42 + 4 * Math.sin(x * 0.021) + 2 * Math.sin(x * 0.053 + 1);
const VX = 40, VZ = -760, VH = 420, VR = 760, CRR = 60;
const VTOP = VH * Math.pow(1 - CRR / VR, 1.25);
const HEAD = [-100, 24];
const smo = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
function HGT(x, z) { const sh = SHORE(x), d = sh - z; let h;
  if (d < 0) h = Math.max(-16, d * 0.22);
  else if (d < 32) h = d * 0.05;
  else h = 1.6 + Math.max(0, d - 100) * 0.035 + smo((d - 100) / 120) * (noise(x * 0.015, 71) * 0.5 + 0.5) * 9;
  const r = Math.hypot(x - VX, z - VZ);
  if (r < VR) { let hv = VH * Math.pow(1 - r / VR, 1.25); if (r < CRR) hv = VTOP - 34 * smo(1 - r / CRR) + 6 * smo(1 - Math.abs(r - CRR + 4) / 8); const an = Math.atan2(z - VZ, x - VX); hv += (6 * noise(an * 9, 72) + 5 * noise(an * 23 + r * 0.01, 73) + 3 * noise(r * 0.05 + an * 4, 74)) * smo(r / 200) * smo((VR - r) / 200); h = Math.max(h, hv); }
  const rh = Math.hypot(x - HEAD[0], z - HEAD[1]); if (rh < 48) h = Math.max(h, 5.2 * smo(1 - rh / 48) * 1.15 - 0.3);
  return h; }
// ---------- Gelände (ungleichmäßiges Raster: dicht in Stadt/Strand, mittel am Vulkan, grob außen) ----------
function axis(a, b, segs) { const out = []; for (const [s0, s1, st] of segs) { for (let v = s0; v < s1; v += st) out.push(v); } out.push(b); return out.filter((v, i, arr) => i === 0 || v > arr[i - 1] + 0.01); }
const TER = (() => {
  const xs = axis(-2600, 2600, [[-2600, -900, 40], [-900, -280, 6], [-280, 280, 2], [280, 900, 6], [900, 2600, 40]]);
  const zs = axis(-2600, 1800, [[-2600, -1550, 40], [-1550, -280, 6], [-280, 160, 2], [160, 600, 10], [600, 1800, 60]]);
  const nx = xs.length, nz = zs.length, pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), c = new THREE.Color(), c2 = new THREE.Color();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = xs[i], z = zs[j], h = HGT(x, z), k = (j * nx + i) * 3; pos[k] = x; pos[k + 1] = h; pos[k + 2] = z;
    const d = SHORE(x) - z, n = noise(x * 0.11 + z * 0.07, 81) * 0.5 + 0.5, rv = Math.hypot(x - VX, z - VZ), rh = Math.hypot(x - HEAD[0], z - HEAD[1]);
    if (h < -0.2) { c.set("#e9d7a4").lerp(c2.set("#8fb9a8"), clamp(-h / 14)); }
    else if (d < 33 || (rh < 40 && h < 3.2)) { c.set("#e2cc94").lerp(c2.set("#d4b77c"), n * 0.6); if (d < 3) c.lerp(c2.set("#bfa676"), clamp(1 - d / 3) * 0.8); }
    else { c.set("#4d9a3a").lerp(c2.set("#7ab04a"), n); if (d < 40) c.lerp(c2.set("#d9c890"), clamp((40 - d) / 7)); }
    if (rh < 14 && h > 4.6) c.lerp(c2.set("#9ab85a"), 0.5 * clamp((14 - rh) / 6));
    const up = clamp((h - 18) / 90); if (up > 0 && rv < VR) { c.lerp(c2.set("#5a4436"), up * 0.85); }
    const top = clamp((h - 110) / 140); if (top > 0) c.lerp(c2.set("#2e2624"), top * 0.9);
    // alte, dunkle Lavaströme am Hang
    if (rv < VR - 40 && h > 30) { const a = Math.atan2(z - VZ, x - VX); const st = Math.abs(Math.sin(a * 7 + noise(rv * 0.01, 83) * 1.4)); if (st < 0.22) c.lerp(c2.set("#1e1918"), 0.85 * (1 - st / 0.22)); }
    col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; }
  const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, cc = a + nx, dd = cc + 1; idx.push(a, cc, b, b, cc, dd); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 })); m.receiveShadow = true; CITY.add(m); return m; })();
// ---------- Meer ----------
const RIPW = ctex(512, 512, (c, w, h) => { c.fillStyle = "#2f8fb8"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = rnd(i, 801) * w, y = rnd(i, 802) * h, r = 6 + rnd(i, 803) * 30; c.strokeStyle = rnd(i, 804) < 0.5 ? "rgba(255,255,255,0.13)" : "rgba(10,40,70,0.12)"; c.lineWidth = 2 + rnd(i, 805) * 3; c.beginPath(); c.ellipse(x, y, r, r * 0.35, 0, 0, Math.PI * 2); c.stroke(); } });
RIPW.wrapS = RIPW.wrapT = THREE.RepeatWrapping; RIPW.repeat.set(300, 300);
const SEAM = new THREE.MeshStandardMaterial({ map: RIPW, color: "#d8fbff", roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.8, depthWrite: true });
const SEA = PLANE(10000, 10000, SEAM, SC, 0, 0, 0, 0, -Math.PI / 2); SEA.renderOrder = 2;
// Brandung (Schaumstreifen entlang der Küste)
const FOAMU = { uT: { value: 0 }, uK: { value: 1 } };
const FOAM = (() => { const n = 400, pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const x = -420 + i * 840 / n, s = SHORE(x); for (let j = 0; j <= 6; j++) { const v = j / 6; pos.push(x, 0.06, s - 1.5 + v * 9); uv.push(x / 10, v); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const a = i * 7 + j, b = a + 7; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({ uniforms: FOAMU, transparent: true, depthWrite: false, fog: false,
    vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: "uniform float uT, uK; varying vec2 vU; float h1(float x){ return fract(sin(x*91.7)*437.5); } void main(){ float v = vU.y; float w = fract(v*1.2 - uT*0.22 + 0.15*sin(vU.x*1.3 + uT*0.4)); float band = smoothstep(0.0,0.08,w)*smoothstep(0.32,0.12,w); float edge = smoothstep(0.0, 0.12, v) * smoothstep(1.0, 0.55, v); float a = (band*0.75 + smoothstep(0.18,0.0,v)*0.5) * edge * uK; gl_FragColor = vec4(1.,1.,1., a*0.85); }" });
  const o = new THREE.Mesh(g, m); o.renderOrder = 4; SC.add(o); return o; })();
// ---------- Straße entlang der Küste ----------
{ const t = ctex(256, 64, (c, w, h) => { c.fillStyle = "#4a4a50"; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#55555c" : "#424248"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 3, 2); } c.fillStyle = "#f2e6a0"; for (let x = 0; x < w; x += 64) c.fillRect(x, h / 2 - 2, 36, 4); });
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(60, 1);
  const n = 160, pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const x = -60 + i * 260 / n, z = SHORE(x) - 36; for (const v of [0, 1]) { pos.push(x, HGT(x, z) + 0.06, z - 3.5 + v * 7); uv.push(i / n, v); } }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); m.receiveShadow = true; CITY.add(m); }
const ROADZ = (x) => SHORE(x) - 36;
// ---------- Palmen ----------
const PALMS = [];
const FROND = (() => { const g = new THREE.PlaneGeometry(1.1, 4.2, 2, 8); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + 2.1, u = y / 4.2; p.setXYZ(i, x * (1 - u * 0.85) * (1 + 0.25 * Math.sin(u * 3)), y, -u * u * 1.8 + Math.abs(x) * 0.25); } g.computeVertexNormals(); return g; })();
const FRONDM = [MATS("#3f8a2e", { side: THREE.DoubleSide, roughness: 0.8 }), MATS("#5aa23a", { side: THREE.DoubleSide, roughness: 0.8 })];
const TRUNKM = MATS("#8a6a48", { roughness: 0.9 });
function palm(x, z, h = 8, lean = 0.2, ry = 0, coco = false) { const g = new THREE.Group(); g.position.set(x, HGT(x, z) - 0.1, z); g.rotation.y = ry; CITY.add(g);
  const sway = new THREE.Group(); g.add(sway); const n = 6; let px = 0, py = 0; for (let k = 0; k < n; k++) { const a = lean * (k / n) * 1.4, L = h / n, s = new THREE.Mesh(PG.cyl, TRUNKM); s.scale.set(0.24 - k * 0.02, L * 1.02, 0.24 - k * 0.02); s.position.set(px + Math.sin(a) * L / 2, py + Math.cos(a) * L / 2, 0); s.rotation.z = -a; s.castShadow = true; sway.add(s); px += Math.sin(a) * L; py += Math.cos(a) * L; }
  const top = new THREE.Group(); top.position.set(px, py, 0); sway.add(top);
  for (let k = 0; k < 9; k++) { const f = new THREE.Mesh(FROND, FRONDM[k % 2]); f.rotation.order = "YXZ"; f.rotation.set(1.0 + 0.25 * Math.sin(k * 2.3), k * 0.698 + 0.2 * Math.sin(k), 0); f.scale.setScalar(0.85 + 0.25 * rnd(k + x, 41)); f.castShadow = true; top.add(f); }
  const cocos = []; for (let k = 0; k < (coco ? 4 : 3); k++) { const c = PM(PG.sph, MATS("#6a4a26"), 0.17, 0.2, 0.17, Math.cos(k * 2.1) * 0.24, -0.25, Math.sin(k * 2.1) * 0.24, top); cocos.push(c); }
  const P = { g, sway, top, cocos, x, z, h, seed: PALMS.length }; PALMS.push(P); return P; }
// ---------- Häuser der Surferstadt ----------
const HOUSES = [];
const HOUSEC = ["#f6d6a8", "#9fd8d2", "#f4a6a0", "#fff2c8", "#b8d8f4", "#f8c478", "#c8e6b0", "#f2b8d8", "#ffffff", "#a8e0f0"], ROOFC = ["#c0392b", "#2a7a8a", "#f4f2ee", "#3a5a8a", "#d8783a", "#5a8a3a"];
const WINT = ctex(256, 128, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.fillStyle = "#00000014"; for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 1);
  for (const x of [30, 150]) { c.fillStyle = "#f8f6f0"; c.fillRect(x - 6, 30, 76, 62); const g = c.createLinearGradient(0, 36, 0, 86); g.addColorStop(0, "#8ec8e8"); g.addColorStop(1, "#2a5a7a"); c.fillStyle = g; c.fillRect(x, 36, 64, 50); c.fillStyle = "#f8f6f0"; c.fillRect(x + 30, 36, 4, 50); c.fillStyle = "#3a6a8a"; c.fillRect(x - 14, 32, 8, 58); c.fillRect(x + 70, 32, 8, 58); }
  c.fillStyle = "#8a5a3a"; c.fillRect(108, 54, 34, 74); });
function sign(txt, bg, fg, w = 512, h = 128) { return ctex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = fg; c.font = `900 ${h * 0.5}px Nunito`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, w / 2, h / 2 + 4); }); }
function house(x, z, ry, k, shop) { const g = new THREE.Group(); const y0 = HGT(x, z); g.position.set(x, y0, z); g.rotation.y = ry; CITY.add(g);
  const w = 6.5 + rnd(k, 51) * 2.5, d = 6 + rnd(k, 52) * 2, hh = 3.2 + (rnd(k, 53) < 0.3 ? 2.8 : 0), col = HOUSEC[k % HOUSEC.length];
  const wt = WINT.clone(); wt.needsUpdate = true; wt.wrapS = THREE.RepeatWrapping; wt.repeat.set(Math.round(w / 4), hh > 4 ? 2 : 1); wt.wrapT = THREE.RepeatWrapping;
  const bm = new THREE.MeshStandardMaterial({ map: wt, color: col, roughness: 0.85 }), body = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), bm); body.position.y = hh / 2 + 0.6; body.castShadow = body.receiveShadow = true; g.add(body);
  BOX(w + 0.6, 0.6, d + 0.6, MAT("#d8d0c0"), 0, 0.3, 0, g);
  const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.7, 0); sh.lineTo(d / 2 + 0.7, 0); sh.lineTo(0, 1.9); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: w + 0.8, bevelEnabled: false }); rg.translate(0, 0, -(w + 0.8) / 2); rg.rotateY(Math.PI / 2);
  const roof = new THREE.Mesh(rg, MAT(ROOFC[k % ROOFC.length])); roof.position.y = hh + 0.6; roof.castShadow = true; g.add(roof);
  // Veranda
  BOX(w * 0.8, 0.15, 2.2, MAT("#b88a5a"), 0, 0.75, d / 2 + 1.1, g); for (const sx of [-1, 1]) BOX(0.14, 2.6, 0.14, MAT("#f4f2ee"), sx * w * 0.38, 2.0, d / 2 + 2.1, g); BOX(w * 0.8, 0.14, 2.3, MAT(ROOFC[(k + 2) % ROOFC.length]), 0, 3.3, d / 2 + 1.1, g);
  if (shop) { const st = sign(shop[0], shop[1], shop[2]); const s = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, w * 0.9 / 4), new THREE.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: "#ffffff", emissiveIntensity: 0.25 })); s.position.set(0, 3.9 + (w * 0.9 / 8), d / 2 + 2.26); g.add(s); }
  const H_ = { g, x, z, y0, w, d, k, burn: 1e9 }; HOUSES.push(H_); return H_; }
const SHOPN = [["SURF SHOP", "#1aa0c8", "#ffffff"], ["SHAVE ICE", "#ff6a9a", "#ffffff"], ["ALOHA CAFÉ", "#ffd21a", "#1a3a5a"], ["POKE BAR", "#2a7a5a", "#fff4d0"], ["TIKI BAR", "#8a4a22", "#ffd27a"], ["BADEMODE", "#f08a3a", "#ffffff"], ["EIS", "#b8e4ff", "#c0392b"], ["SURFSCHULE", "#3a5a8a", "#ffffff"]];
{ let k = 0; for (const [row, zoff] of [[0, -45], [1, -64], [2, -83], [3, -102]]) for (let x = -12; x < 125; x += 11 + rnd(k + row * 7, 55) * 3) { k++; if (row === 1 && Math.abs(x - 50) < 8) continue; if (rnd(k, 56) < 0.12 && row) continue; const z = SHORE(x) + zoff + (rnd(k, 57) - 0.5) * 2; house(x, z, (row % 2 ? Math.PI : 0) + (rnd(k, 58) - 0.5) * 0.12, k, row === 0 ? SHOPN[k % SHOPN.length] : null); } }
// Palmen: Strand, Stadt, Landzunge
for (let k = 0; k < 34; k++) { const x = -70 + k * 6 + (rnd(k, 61) - 0.5) * 4; if (Math.abs(x + 29) < 16) continue; const z = SHORE(x) - 28 - rnd(k, 62) * 6; palm(x, z, 7 + rnd(k, 63) * 4, 0.25 + rnd(k, 64) * 0.35, 0.6 + rnd(k, 65) * 0.6 + (rnd(k, 66) < 0.5 ? 0 : Math.PI)); }
for (let k = 0; k < 26; k++) { const x = -5 + rnd(k, 71) * 130, z = SHORE(x) - 55 - rnd(k, 72) * 60; if (HOUSES.some((h) => Math.abs(h.x - x) < 5 && Math.abs(h.z - z) < 5)) continue; palm(x, z, 8 + rnd(k, 73) * 5, 0.15 + rnd(k, 74) * 0.2, rnd(k, 75) * 6); }
const KPALM = palm(-97.5, 20.5, 7.5, 0.45, 2.6, true);
for (const [x, z, h, l, r] of [[-108, 30, 8.5, 0.5, 0.6], [-92, 12, 9, 0.3, 4], [-114, 14, 7, 0.35, 1.8], [-86, 12, 6.5, 0.5, 5.3]]) palm(x, z, h, l, r);
// Strandkram
const BEACH = new THREE.Group(); CITY.add(BEACH);
function umbrella(x, z, col, k) { const g = new THREE.Group(); g.position.set(x, HGT(x, z), z); g.rotation.z = (rnd(k, 91) - 0.5) * 0.2; BEACH.add(g); PM(PG.cyl, MATS("#f4f2ee"), 0.04, 2.4, 0.04, 0, 1.2, 0, g); const c = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.6, 12, 1, true), MATS(col, { side: THREE.DoubleSide })); c.position.y = 2.35; c.castShadow = true; g.add(c); return g; }
function towel(x, z, col, ry) { const t = BOX(0.9, 0.03, 1.9, MATS(col), x, HGT(x, z) + 0.02, z, BEACH); t.rotation.y = ry; return t; }
function board(x, z, col, ry) { const b = new THREE.Mesh(PG.cap, MATS(col, { roughness: 0.4 })); b.scale.set(0.27, 0.9, 0.05); b.position.set(x, HGT(x, z) + 0.9, z); b.rotation.set(0.1, ry, 0.12); b.castShadow = true; BEACH.add(b); return b; }
const UMBC = ["#ff5a5a", "#ffd21a", "#3ab0ff", "#ff8ad8", "#5adf8a", "#ff9a3a"];
for (let k = 0; k < 16; k++) { const x = 0 + k * 8 + rnd(k, 92) * 4, z = SHORE(x) - 18 + rnd(k, 93) * 8; umbrella(x, z, UMBC[k % 6], k); towel(x + 1.2, z + 1.2, UMBC[(k + 2) % 6], rnd(k, 94)); }
for (let k = 0; k < 9; k++) { const x = 6 + k * 13 + rnd(k, 95) * 3, z = SHORE(x) - 24; board(x, z, ["#ff5a5a", "#ffd21a", "#3ab0ff", "#f4f2ee", "#5adf8a"][k % 5], rnd(k, 96) * 2); }
// Rettungsschwimmer-Turm
{ const x = 62, z = SHORE(62) - 14, g = new THREE.Group(); g.position.set(x, HGT(x, z), z); BEACH.add(g); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) PM(PG.cyl, MATS("#f4f2ee"), 0.08, 2.6, 0.08, a * 0.9, 1.3, b * 0.9, g); BOX(2.4, 1.6, 2.4, MAT("#e3262b"), 0, 3.4, 0, g); BOX(2.8, 0.15, 2.8, MAT("#ffd21a"), 0, 4.3, 0, g); }
// Dein Platz auf der Düne: Handtuch + Kühlbox
const ME_SPOT = [-100.5, 26.5], KU_SPOT = [-98.2, 25.4];
towel(ME_SPOT[0], ME_SPOT[1] - 0.3, "#2e7fc2", 0.35); towel(KU_SPOT[0], KU_SPOT[1] - 0.3, "#ff8a3a", 0.3);
{ const x = -101.8, z = 24.0; BOX(0.6, 0.4, 0.4, MAT("#e3262b"), x, HGT(x, z) + 0.2, z, BEACH); BOX(0.62, 0.08, 0.42, MAT("#f4f2ee"), x, HGT(x, z) + 0.43, z, BEACH); umbrella(-102.5, 27.8, "#ffd21a", 3).rotation.z = -0.25; }
// ---------- Lava (über dem Gelände) ----------
const LPATH = [[40, -702], [33, -620], [18, -520], [4, -420], [-10, -320], [-20, -220], [-27, -130], [-31, -60], [-31, -10], [-29, 20], [-28, 40], [-27, 52], [-26, 64]];
const LS = [0]; for (let i = 1; i < LPATH.length; i++) LS.push(LS[i - 1] + Math.hypot(LPATH[i][0] - LPATH[i - 1][0], LPATH[i][1] - LPATH[i - 1][1]));
const LTOT = LS[LS.length - 1];
function pathAt(s) { s = clamp(s, 0, LTOT); for (let i = 1; i < LS.length; i++) if (s <= LS[i]) { const u = (s - LS[i - 1]) / (LS[i] - LS[i - 1]); return [lerp(LPATH[i - 1][0], LPATH[i][0], u), lerp(LPATH[i - 1][1], LPATH[i][1], u)]; } return LPATH[LPATH.length - 1]; }
const sAtZ = (z) => { for (let i = 1; i < LPATH.length; i++) if (LPATH[i][1] >= z) { const u = (z - LPATH[i - 1][1]) / (LPATH[i][1] - LPATH[i - 1][1]); return lerp(LS[i - 1], LS[i], u); } return LTOT; };
const LWID = (s) => lerp(9, 15, clamp(s / 700));
const DCEN = [-27, SHORE(-27) - 1];
const LAVAT = ctex(512, 512, (c, w, h) => { const im = c.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let v = 0, a = 1, f = 1; for (let o = 0; o < 5; o++) { v += a * (Math.sin(i * 0.031 * f + Math.sin(j * 0.023 * f + o) * 2.2 + o * 1.3) * Math.sin(j * 0.027 * f + Math.sin(i * 0.019 * f) * 2 + o * 2.1)); a *= 0.55; f *= 2.03; } v = v * 0.5 + 0.5; const k = (j * w + i) * 4; im.data[k] = clamp(v) * 255; im.data[k + 1] = clamp(v * v) * 255; im.data[k + 2] = 0; im.data[k + 3] = 255; } c.putImageData(im, 0, 0); });
LAVAT.wrapS = LAVAT.wrapT = THREE.RepeatWrapping; LAVAT.colorSpace = THREE.NoColorSpace;
const LU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uF1: { value: 0 }, uF2: { value: 0 }, uD: { value: 0 }, uCool: { value: 0 }, uGlow: { value: 1 }, uT: { value: 0 }, uSun: { value: V3(0, 1, 0) }, uSunC: { value: new THREE.Color("#ffffff") }, uAmb: { value: new THREE.Color("#666666") }, uP: { value: LPATH.map((p, i) => V3(p[0], p[1], LS[i])) }, uDC: { value: new THREE.Vector2(DCEN[0], DCEN[1]) } }]);
LU.uN = { value: LAVAT };
const LAVAM = new THREE.ShaderMaterial({ uniforms: LU, fog: true, transparent: false,
  vertexShader: "varying vec3 vW; varying vec3 vNn; varying float vSh;\n#include <fog_pars_vertex>\n attribute float sh; void main(){ vec4 wp = modelMatrix * vec4(position,1.); vW = wp.xyz; vSh = sh; vNn = normalize(mat3(modelMatrix)*normal); vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n }",
  fragmentShader: `uniform float uF1, uF2, uD, uCool, uGlow, uT; uniform vec3 uSun, uSunC, uAmb; uniform vec3 uP[${LPATH.length}]; uniform vec2 uDC; uniform sampler2D uN; varying vec3 vW; varying vec3 vNn; varying float vSh;
#include <fog_pars_fragment>
float nz(vec2 p){ return texture2D(uN, p).r; }
void main(){ vec2 p = vW.xz; float best = 1e9, bs = 0.;
  for (int i = 1; i < ${LPATH.length}; i++) { vec2 a = uP[i-1].xy, b = uP[i].xy; vec2 ab = b - a; float u = clamp(dot(p - a, ab) / dot(ab, ab), 0., 1.); float d = length(p - a - ab * u); if (d < best) { best = d; bs = mix(uP[i-1].z, uP[i].z, u); } }
  float n1 = nz(p * 0.013), n2 = nz(p * 0.05 + vec2(0.3, 0.7));
  float w = mix(9., 15., clamp(bs / 700., 0., 1.)) * (0.8 + 0.45 * n1);
  float age = -1.; float chan = 1.; float m1 = step(best, w) * step(bs, uF1 - 6. * n2); if (m1 > 0.) { age = uF1 - bs; chan = smoothstep(0.2, 0.9, best / w); }
  // ganze Stadt (Wochen später)
  float fz = mix(-130., vSh + 10., uF2) - 14. * n1; float m2 = step(-50., p.x) * step(p.x, 130. + 20. * n1) * step(p.y, fz) * step(-150., p.y) * step(0.001, uF2);
  if (m2 > 0. && age < 0.) age = (fz - p.y) * 3.;
  // Delta im Meer
  float dd = length((p - uDC) * vec2(0.8, 1.0)); float m3 = step(dd, uD * (0.85 + 0.3 * n1)) * step(vSh - 3., p.y); if (m3 > 0. && age < 0.) age = (uD - dd) * 4.;
  if (age < 0.) discard;
  float crust = clamp(mix(0.12, 1.0, chan) * smoothstep(5., 70., age) + uCool, 0., 1.);
  vec2 fl = p * 0.02 + vec2(0., -uT * 0.02);
  float hot = nz(fl) * 0.4 + nz(fl * 2.7 + 0.4) * 0.3 + nz(p * 0.13 + vec2(uT * 0.01, 0.)) * 0.3;
  float plates = smoothstep(0.46, 0.64, nz(fl * 1.7 + vec2(0.17, 0.53))) * mix(0.55, 1., smoothstep(2., 14., age));
  vec3 lava = mix(vec3(0.55, 0.035, 0.0), vec3(1.0, 0.33, 0.03), smoothstep(0.3, 0.85, hot)) * 1.8 + vec3(1.0, 0.75, 0.3) * pow(hot, 7.) * 1.4;
  float crack = smoothstep(0.42, 0.5, nz(p * 0.09)) * smoothstep(0.58, 0.5, nz(p * 0.09));
  vec3 rockC = mix(vec3(0.085, 0.08, 0.078), vec3(0.17, 0.15, 0.14), n2);
  float dif = max(dot(normalize(vNn + vec3((n2 - 0.5) * 0.6, 0., (n1 - 0.5) * 0.6)), uSun), 0.);
  vec3 rock = rockC * (uAmb + uSunC * dif * 1.2) + vec3(0.6, 0.5, 0.45) * uSunC * pow(max(dot(reflect(-uSun, vNn), normalize(cameraPosition - vW)), 0.), 24.) * 0.12;
  float sand = uCool * smoothstep(vSh - 2., vSh + 3., p.y);
  rock = mix(rock, vec3(0.05, 0.05, 0.055) * (uAmb * 1.2 + uSunC * dif * 1.4) + vec3(0.5) * step(0.985, nz(p * 1.7)) * uSunC * dif, sand);
  float c2 = max(crust, plates * 0.8);
  float glowCrack = crack * (1. - uCool * 0.85) * uGlow * (1. - sand);
  vec3 col = mix(lava, rock, c2) + vec3(1.0, 0.3, 0.04) * glowCrack * 1.5 * c2 + vec3(0.9, 0.2, 0.02) * (1. - smoothstep(0., 0.12, abs(plates - 0.5))) * (1. - crust) * 0.8;
  float edge = smoothstep(4., 0., age); col = mix(col, vec3(1.0, 0.5, 0.1) * 2.0, edge * 0.3 * (1. - uCool));
  gl_FragColor = vec4(col, 1.);
  #include <fog_fragment>
}` });
const LAVA = (() => { const x0 = -150, x1 = 170, z0 = -790, z1 = 120, st = 2.2, nx = Math.round((x1 - x0) / st) + 1, nz2 = Math.round((z1 - z0) / st) + 1, pos = new Float32Array(nx * nz2 * 3), shv = new Float32Array(nx * nz2);
  for (let j = 0; j < nz2; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * st, z = z0 + j * st, k = j * nx + i, h = HGT(x, z); pos[k * 3] = x; pos[k * 3 + 1] = Math.max(h, 0) + 0.55 + 0.35 * clamp(1 - Math.abs(h) / 4); pos[k * 3 + 2] = z; shv[k] = SHORE(x); }
  const idx = []; for (let j = 0; j < nz2 - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("sh", new THREE.BufferAttribute(shv, 1)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, LAVAM); m.renderOrder = 3; m.frustumCulled = false; SC.add(m); return m; })();
const LAVAL = new THREE.PointLight("#ff6a1a", 0, 120, 1.3); SC.add(LAVAL);
const CRATL = new THREE.PointLight("#ff5a10", 0, 900, 1.2); CRATL.position.set(VX, VTOP + 40, VZ); SC.add(CRATL);
const FIREL = new THREE.PointLight("#ffa040", 0, 12, 1.6); SC.add(FIREL);
// ---------- Glut-Partikel (Lava-Fontäne, Feuer) ----------
const GLOWT = ctex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,250,210,1)"); g.addColorStop(0.25, "rgba(255,200,90,0.95)"); g.addColorStop(0.6, "rgba(255,90,20,0.45)"); g.addColorStop(1, "rgba(255,40,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
const EMB = []; for (let k = 0; k < 420; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); s.visible = false; s.renderOrder = 6; SC.add(s); EMB.push(s); }
// Rauch / Dampf
const PUFFT = ctex(128, 128, (c, w, h) => { for (let i = 0; i < 9; i++) { const x = 64 + (rnd(i, 1) - 0.5) * 46, y = 64 + (rnd(i, 2) - 0.5) * 46, r = 26 + rnd(i, 3) * 26; const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, "rgba(255,255,255,0.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); } });
const PUFFS = []; for (let k = 0; k < 260; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFFT, transparent: true, depthWrite: false, color: "#d8d0c4", fog: true })); s.visible = false; s.renderOrder = 5; SC.add(s); PUFFS.push(s); }
// ---------- Fahrzeuge ----------
const CARC = ["#d94a3a", "#2e7fc2", "#f4f2ee", "#1d1d24", "#e6b23a", "#2aa36b", "#8a8a92", "#e86a9a", "#f08a3a"];
function carR(col) { const g = new THREE.Group(); CITY.add(g); const body = MATS(col, { roughness: 0.35, metalness: 0.3 }), gl = MATS("#1e2a3a", { roughness: 0.08, metalness: 0.6 });
  PM(PG.cap, body, 0.95, 0.75, 0.55, 0, 0.62, 0, g, Math.PI / 2); PM(PG.sph, gl, 0.78, 0.5, 1.15, 0, 1.08, -0.15, g); PM(PG.sph, body, 0.8, 0.38, 1.2, 0, 1.12, -0.15, g).scale.set(0.82, 0.42, 1.05);
  for (const [wx, wz] of [[-0.86, 1.35], [0.86, 1.35], [-0.86, -1.35], [0.86, -1.35]]) PM(PG.cyl, MATS("#141418"), 0.36, 0.26, 0.36, wx, 0.36, wz, g, 0, Math.PI / 2);
  for (const sx of [-0.55, 0.55]) { PM(PG.sph, MATS("#fff6d8", { emissive: "#fff6d8", emissiveIntensity: 0.6 }), 0.16, 0.1, 0.05, sx, 0.72, -2.18, g); PM(PG.sph, MATS("#ff3a2a", { emissive: "#ff2a1a", emissiveIntensity: 0.5 }), 0.15, 0.09, 0.05, sx, 0.78, 2.18, g); } return g; }
const CARS = []; for (let k = 0; k < 12; k++) { const g = carR(CARC[k % 9]); CARS.push({ g, x0: -40 + k * 17 + rnd(k, 141) * 6, lane: k % 2 }); }
// ---------- Menschen ----------
const ALL = [];
const mk = (i, o = {}, sc = 1) => { const p = person2(i, { boots: ["#2a2a30", "#f4f2ee", "#8a3a2a"][i % 3], ...o }); p.g.rotation.order = "YXZ"; p.g.scale.setScalar(sc); CITY.add(p.g); ALL.push(p); p.sc = sc; return p; };
const KUMPEL = mk(77, { top: "#e6b23a", hat: "#2e7fc2", hat2: "#f4f2ee", boots: "#3ab0ff" }); KUMPEL.seed = 77;
const THIEF = mk(92, { ...GUENTHER_OPT, boots: "#ff4fa0" }, 1.05); THIEF.seed = 92;
// Blumenkette (Lei) für Günther
{ const L = new THREE.Group(); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; PM(PG.sph, MATS(["#ff4fa0", "#ffd21a", "#ffffff", "#ff7a3a"][k % 4], { roughness: 0.6 }), 0.045, 0.045, 0.045, Math.sin(a) * 0.2, 1.5 - 0.1 * Math.max(0, Math.cos(a)) - 0.02, Math.cos(a) * 0.15, L); } THIEF.g.add(L); }
// Grillgabel + Wurst (rechte Hand), Kugelgrill
const FORK = new THREE.Group(); { PM(PG.cyl, MATS("#9a9aa2", { metalness: 0.6, roughness: 0.3 }), 0.015, 1.5, 0.015, 0, -0.75, 0, FORK); PM(PG.cyl, MATS("#5a3a22"), 0.03, 0.35, 0.03, 0, -0.1, 0, FORK); }
const WURST = PM(PG.cap, MATS("#c86a4a", { roughness: 0.5 }), 0.06, 0.14, 0.06, 0, -1.55, 0, FORK); THIEF.arms[1].add(FORK); FORK.position.set(0, -0.55, 0.05); FORK.rotation.x = -1.2;
const GRILL = new THREE.Group(); CITY.add(GRILL); { const m = MATS("#1a1a1e", { roughness: 0.4, metalness: 0.4 }); const b = new THREE.Mesh(PG.hemi, m); b.scale.set(0.45, -0.4, 0.45); b.position.y = 0.95; GRILL.add(b); for (let k = 0; k < 3; k++) { const a = k * 2.094; PM(PG.cyl, m, 0.02, 0.95, 0.02, Math.sin(a) * 0.3, 0.47, Math.cos(a) * 0.3, GRILL, 0, 0).rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); } PM(PG.cyl, MATS("#b8b8c0", { metalness: 0.6 }), 0.43, 0.01, 0.43, 0, 0.97, 0, GRILL); for (let k = 0; k < 3; k++) PM(PG.cap, MATS("#b84a32"), 0.045, 0.12, 0.045, -0.15 + k * 0.15, 1.0, 0, GRILL, Math.PI / 2); }
// Sonnenbrille Kumpel + Kokosnuss
const COCO = PM(PG.sph, MATS("#6a4a26"), 0.17, 0.2, 0.17, 0, 0, 0, SC); COCO.visible = false;
// Menschen am Strand
const CROWD = []; for (let k = 0; k < 22; k++) { const p = mk(1000 + k, { top: CLO[(k * 3 + 1) % 10], hat: rnd(k, 471) < 0.35 ? CLO[(k + 6) % 10] : undefined, boots: SKINS[k % 6] }, 0.93 + rnd(k, 473) * 0.12); p.seed = 1000 + k; p.k = k; CROWD.push(p); }
const HIKER = mk(1300, { top: "#e3262b", pants: "#3a3a40", hat: "#f4f2ee", hat2: "#e3262b" }); HIKER.seed = 1300;
// ---------- Nachrichtenstudio (unter der Erde, y = -200) ----------
const STU = new THREE.Group(); STU.position.set(0, -200, 0); SC.add(STU);
BOX(40, 0.2, 40, MAT("#1a2440", { roughness: 0.35 }), 0, -0.1, 0, STU);
{ const tex = ctex(1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#0b3a8a"); g.addColorStop(1, "#06183f"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(140,200,255,0.25)"; c.lineWidth = 3; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(w * 0.22, h * 0.5, 190, 190 * (1 - k / 7), 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(w * 0.22, h * 0.5, 190 * (1 - k / 7), 190, 0, 0, Math.PI * 2); c.stroke(); }
    for (let k = 0; k < 14; k++) { c.fillStyle = `rgba(120,190,255,${0.05 + 0.05 * (k % 3)})`; c.fillRect(w * 0.55 + k * 30, 0, 12, h); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(0, 6, -7); STU.add(m); }
const NRT = new THREE.WebGLRenderTarget(640, 360); NRT.texture.colorSpace = THREE.SRGBColorSpace;
const NCAM = new THREE.PerspectiveCamera(50, 16 / 9, 0.5, 6000);
BOX(6.4, 3.8, 0.2, MAT("#0c0c12"), 0, 2.75, -5.9, STU);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 3.375), new THREE.MeshBasicMaterial({ map: NRT.texture, toneMapped: false })); m.position.set(0, 2.75, -5.78); STU.add(m); }
BOX(3.4, 0.08, 1.2, MAT("#f4f6fa", { roughness: 0.3 }), 0, 0.82, 0.15, STU); BOX(3.2, 0.78, 0.12, MAT("#0b3a8a"), 0, 0.4, 0.7, STU); BOX(3.2, 0.07, 0.13, MAT("#6ab8ff", { emissive: "#6ab8ff", emissiveIntensity: 1.2 }), 0, 0.62, 0.71, STU);
{ const L = new THREE.PointLight("#fff4e8", 40, 30, 1.6); L.position.set(0.5, 4.5, 5); STU.add(L); const L2 = new THREE.PointLight("#9fc8ff", 18, 20, 1.6); L2.position.set(-3, 3, -2); STU.add(L2); }
const ANCHOR = person2(305, { top: "#2c3e66", pants: "#2a2a30", hair: "#7a4228", skin: "#f2c9a8", long: true, boots: "#1a1a1a" }); ANCHOR.g.position.set(0, -0.3, -0.8); ANCHOR.legs.forEach((l) => (l.visible = false)); STU.add(ANCHOR.g);
PM(PG.sph, MATS("#f4f2ee"), 0.09, 0.12, 0.05, 0, 1.4, 0.13, ANCHOR.g);
const MEFULL = person2(1, { ...ME_OPT, top: "#2e7fc2", pants: "#ff8a3a", boots: ME_OPT.skin }); MEFULL.g.rotation.order = "YXZ"; SC.add(MEFULL.g); MEFULL.g.visible = false;
function render3D() { R3.render(SC, CAM); return glc; }
// ==================== Video 28: Sterne, Sonne, Wolken, Globus (Supervulkan) ====================
// Riesige Bodenfläche bis zum Horizont (Farbe = Nebel)
// ---------- Sterne (Nacht + Weltall) ----------
const STARF = new THREE.Group(); SC.add(STARF); const POLE = V3(0, Math.sin(0.916), -Math.cos(0.916)).normalize();
const STARM = []; { const n = 2400, pos = new Float32Array(n * 3), col = new Float32Array(n * 3); for (let k = 0; k < n; k++) { const u = rnd(k, 401) * 2 - 1, a = rnd(k, 402) * 6.283, r = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * r * 6000, u * 6000, Math.sin(a) * r * 6000], k * 3); const b = 0.3 + 0.7 * Math.pow(rnd(k, 403), 2.2), w = rnd(k, 404); col.set([b * (w < 0.15 ? 0.75 : 1), b * (w < 0.15 ? 0.88 : 1), b * (w > 0.85 ? 0.7 : 1)], k * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const st = ctex(32, 32, (c) => { const gr = c.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 32, 32); });
  const m1 = new THREE.PointsMaterial({ size: 6, sizeAttenuation: false, vertexColors: true, map: st, transparent: true, depthWrite: false, fog: false, toneMapped: false }); STARF.add(new THREE.Points(g, m1)); STARM.push(m1);
  const m = 3000, p2 = new Float32Array(m * 3); for (let k = 0; k < m; k++) { const a = rnd(k, 411) * 6.283, d = (rnd(k, 412) + rnd(k, 413) - 1) * 0.16; const v = V3(Math.cos(a), d, Math.sin(a)).normalize().applyAxisAngle(V3(1, 0, 0), 1.1).applyAxisAngle(V3(0, 1, 0), 0.6).multiplyScalar(6000); p2.set([v.x, v.y, v.z], k * 3); }
  const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.BufferAttribute(p2, 3)); const m2 = new THREE.PointsMaterial({ size: 3, sizeAttenuation: false, color: "#9fb0e0", map: st, transparent: true, opacity: 0.55, depthWrite: false, fog: false, toneMapped: false }); STARF.add(new THREE.Points(g2, m2)); STARM.push(m2); }
// Sonnenbrille für den Kumpel
const SHADES = new THREE.Group(); { const m = MATS("#101014", { roughness: 0.2, metalness: 0.5 }); for (const sx of [-0.075, 0.075]) BOX(0.11, 0.06, 0.02, m, sx, 0, 0, SHADES); BOX(0.05, 0.015, 0.02, m, 0, 0.015, 0, SHADES); KUMPEL.head.add(SHADES); SHADES.position.set(0, 0.04, 0.2); SHADES.visible = false; }
// ---------- Sonne (Scheibe am Himmel) ----------
const SUNSP = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(255,252,235,1)"); g.addColorStop(0.18, "rgba(255,245,210,1)"); g.addColorStop(0.24, "rgba(255,210,140,0.55)"); g.addColorStop(1, "rgba(255,160,80,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending }));
SUNSP.scale.setScalar(1300); SC.add(SUNSP);
// ---------- Globus im All ----------
const GLO = new THREE.Group(); GLO.position.set(0, 3000, 0); SC.add(GLO); GLO.visible = false; const GR = 40;
const GLOTEX = (() => { const w = 1024, h = 512, c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), im = x.createImageData(w, h);
  const B = [[-100, 45, 30, 17], [-85, 31, 12, 9], [-115, 60, 26, 11], [-72, 50, 11, 9], [-92, 17, 7, 6], [-82, 9, 4, 4], [-150, 64, 12, 6], [-42, 73, 13, 8], [-60, -10, 16, 17], [-66, -33, 8, 14], [-42, -8, 8, 8], [-71, -48, 4, 8],
    [14, 50, 15, 7], [26, 57, 10, 8], [-4, 40, 6, 5], [12, 43, 3, 5], [4, 46, 6, 4], [15, 64, 6, 8], [27, 65, 6, 5], [-2, 53, 3, 4], [-8, 53, 2, 2],
    [18, 9, 22, 14], [25, -14, 13, 14], [4, 16, 16, 8], [30, -27, 8, 6], [47, -19, 2, 6], [38, 8, 8, 7], [90, 52, 46, 15], [100, 30, 26, 12], [78, 20, 8, 10], [104, 13, 6, 8], [46, 25, 11, 8], [140, 62, 22, 10], [138, 37, 3, 6], [112, 0, 9, 5], [140, -5, 8, 4], [55, 40, 12, 8], [35, 39, 8, 4], [134, -25, 17, 10], [146, -40, 3, 3], [172, -42, 2, 5]];
  const n2 = (u, v) => { let s = 0, a = 1, f = 1; for (let o = 0; o < 4; o++) { s += a * (noise(u * f * 0.08 + 3.1 * o, 900 + o) + noise(v * f * 0.09 + 1.7 * o, 950 + o)) * 0.5; a *= 0.5; f *= 2.1; } return s; };
  for (let j = 0; j < h; j++) { const lat = 90 - (j + 0.5) / h * 180; for (let i = 0; i < w; i++) { const lon = (i + 0.5) / w * 360 - 180; let L = -1; for (const [bx, by, rx, ry] of B) { let dx = lon - bx; if (dx > 180) dx -= 360; if (dx < -180) dx += 360; L = Math.max(L, 1 - Math.hypot(dx / rx, (lat - by) / ry)); }
      const nn = n2(lon, lat); L += nn * 0.45; if (lat < -68) L = 1; const k = (j * w + i) * 4; let r, g, b;
      if (L > 0) { const des = clamp(1 - Math.abs(Math.abs(lat) - 23) / 12) * clamp(0.5 + nn * 2) * (lon > -20 && lon < 60 && lat > 0 ? 1.3 : 0.6), ice = clamp((Math.abs(lat) - 66) / 6); r = lerp(lerp(70, 200, des), 245, ice); g = lerp(lerp(140, 172, des), 248, ice); b = lerp(lerp(60, 108, des), 255, ice); const sh = 0.85 + 0.3 * nn; r *= sh; g *= sh; b *= sh; }
      else { const sh = clamp(1 + L * 4); r = lerp(22, 40, sh); g = lerp(70, 120, sh); b = lerp(150, 200, sh); if (Math.abs(lat) > 78) { r = 235; g = 245; b = 255; } }
      im.data[k] = r; im.data[k + 1] = g; im.data[k + 2] = b; im.data[k + 3] = 255; } }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
const GLOU = { map: { value: GLOTEX }, uF: { value: 0 }, uSun: { value: V3(1, 0.2, 0.3).normalize() }, uAmb: { value: 0.1 } };
const GLOM = new THREE.ShaderMaterial({ uniforms: GLOU, fog: false,
  vertexShader: "varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position,1.); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }",
  fragmentShader: "uniform sampler2D map; uniform float uF, uAmb; uniform vec3 uSun; varying vec2 vUv; varying vec3 vN; varying vec3 vV;\n float h1(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }\n void main(){ vec3 c = texture2D(map, vUv).rgb; bool water = c.b > c.r * 1.35 && c.b > c.g * 1.05 && c.r < 0.6; float lat = (vUv.y - 0.5) * 180.; float al = abs(lat);\n float wob = (sin(vUv.x * 40.) + sin(vUv.x * 17. + 2.)) * 1.6; float front = mix(92., 36., uF) + wob; float drain = 36. * uF + wob;\n vec3 deep = vec3(0.02, 0.09, 0.32); if (al > front) { c = mix(deep, vec3(0.05, 0.2, 0.5), 0.3 + 0.2 * sin(vUv.x * 60.)); if (al > 82.) c = mix(c, vec3(0.85,0.9,0.95), 0.6); } else if (water && al < drain) { c = mix(vec3(0.62, 0.5, 0.3), vec3(0.45, 0.33, 0.2), h1(floor(vUv * 300.))); }\n if (abs(al - front) < 1.2 && uF > 0.01 && uF < 0.99) c = mix(c, vec3(0.9, 0.97, 1.0), 0.7);\n vec3 n = normalize(vN); float d = dot(n, uSun); float lit = smoothstep(-0.12, 0.25, d); vec3 col = c * (uAmb + 1.05 * lit); vec3 hv = normalize(uSun + vV); bool w2 = al > front || (water && !(al < drain)); col += (w2 ? 0.5 : 0.08) * pow(max(dot(n, hv), 0.), 40.) * lit; float fr = pow(1. - max(dot(n, vV), 0.), 2.5); col += vec3(0.3, 0.6, 1.0) * fr * (0.15 + 0.85 * lit);\n gl_FragColor = vec4(col, 1.);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }" });
const GLOBE = new THREE.Mesh(new THREE.SphereGeometry(GR, 96, 64), GLOM); GLO.add(GLOBE);
// Atmosphäre (Leuchtrand)
{ const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 96, 128, 128, 128); g.addColorStop(0, "rgba(120,190,255,0.55)"); g.addColorStop(0.35, "rgba(90,160,255,0.25)"); g.addColorStop(1, "rgba(60,120,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(GR * 2.68); s.renderOrder = -1; GLO.add(s); GLO.userData.atm = s; }
const llv = (lat, lon, r = GR) => { const la = lat * Math.PI / 180, lo = lon * Math.PI / 180; return V3(Math.cos(la) * Math.cos(lo) * r, Math.sin(la) * r, -Math.cos(la) * Math.sin(lo) * r); };
// Berlin-Pin
const BPIN = new THREE.Group(); GLOBE.add(BPIN); { const p = llv(44.4, -110.6); BPIN.position.copy(p); BPIN.lookAt(p.clone().multiplyScalar(2)); const m = new THREE.MeshBasicMaterial({ color: "#ff2a2a", toneMapped: false }); const c = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.2, 12), m); c.rotation.x = -Math.PI / 2; c.position.z = 1.1; BPIN.add(c); const b = new THREE.Mesh(new THREE.SphereGeometry(0.9, 14, 10), m); b.position.z = 2.4; BPIN.add(b); }
// Drehpfeil um den Äquator
const SPIN = new THREE.Group(); GLO.add(SPIN); { const m = new THREE.MeshBasicMaterial({ color: "#ffd21a", toneMapped: false, transparent: true, opacity: 0.95 }); for (let k = 0; k < 3; k++) { const a = new THREE.Mesh(new THREE.TorusGeometry(GR * 1.18, 0.55, 8, 40, 1.4), m); a.rotation.set(Math.PI / 2, 0, k * 2.094); SPIN.add(a); const h = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.6, 12), m); const an = k * 2.094 + 1.4; h.position.set(Math.cos(an) * GR * 1.18, 0, -Math.sin(an) * GR * 1.18); h.rotation.set(0, an, Math.PI / 2); h.rotateZ(0); SPIN.add(h); } }
// Hurrikan-Wirbel
const HURT = ctex(256, 256, (c) => { c.translate(128, 128); for (let k = 0; k < 3; k++) { c.rotate(2.094); c.beginPath(); for (let a = 0; a < 7; a += 0.05) { const r = 8 + a * 16; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.strokeStyle = "rgba(255,255,255,0.95)"; c.lineWidth = 26; c.shadowColor = "rgba(20,40,90,0.9)"; c.shadowBlur = 8; c.lineCap = "round"; c.stroke(); } const g = c.createRadialGradient(0, 0, 0, 0, 0, 30); g.addColorStop(0, "rgba(30,60,120,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 30, 0, 7); c.fill(); });
const HURR = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: HURT, transparent: true, depthWrite: false, fog: false })); { const hg = new THREE.Group(); GLOBE.add(hg); const p = llv(22, -62, GR + 0.4); hg.position.copy(p); hg.lookAt(p.clone().multiplyScalar(2)); hg.add(HURR); HURR.scale.setScalar(14); GLO.userData.hurG = hg; }
// Wolkenband (leicht) – dreht mit
// Sonne im All
const SUNSP2 = new THREE.Sprite(SUNSP.material.clone()); SUNSP2.scale.setScalar(260); SC.add(SUNSP2); SUNSP2.visible = false;
// Wellen-Ring (Aufprall am Turm) + Kollisions-Sterne
// Wolken am Himmel (Tag)
const CLOUDT = ctex(256, 128, (c, w, h) => { for (let i = 0; i < 26; i++) { const x = 30 + rnd(i, 821) * 196, y = 50 + rnd(i, 822) * 40, r = 18 + rnd(i, 823) * 26; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } });
const CLOUDS = []; for (let k = 0; k < 14; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: CLOUDT, transparent: true, depthWrite: false, fog: false, opacity: 0.85 })); const a = rnd(k, 831) * 6.283, r = 1500 + rnd(k, 832) * 2500; s.position.set(Math.cos(a) * r, 380 + rnd(k, 833) * 500, Math.sin(a) * r); s.scale.set(900 + rnd(k, 834) * 700, 300 + rnd(k, 835) * 200, 1); SC.add(s); CLOUDS.push(s); }

// Asche-Hülle um den Globus (breitet sich vom Supervulkan aus)
const ASHU = { uR: { value: 0 }, uC: { value: llv(44.4, -110.6, 1).normalize() }, uN: { value: LAVAT } };
const ASH = new THREE.Mesh(new THREE.SphereGeometry(GR * 1.015, 96, 64), new THREE.ShaderMaterial({ uniforms: ASHU, transparent: true, depthWrite: false, fog: false,
  vertexShader: "varying vec3 vP; varying vec2 vUv; void main(){ vP = normalize(position); vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: "uniform float uR; uniform vec3 uC; uniform sampler2D uN; varying vec3 vP; varying vec2 vUv; void main(){ float a = acos(clamp(dot(vP, uC), -1., 1.)); float n = texture2D(uN, vUv * vec2(3., 1.5)).r; float n2 = texture2D(uN, vUv * vec2(9., 4.5) + 0.3).r; float e = uR * (0.75 + 0.5 * n); float m = smoothstep(e, e - 0.25, a); float dens = m * (0.55 + 0.4 * n2); vec3 c = mix(vec3(0.42,0.39,0.36), vec3(0.62,0.58,0.54), n2); gl_FragColor = vec4(c, dens * 0.92); }" }));
GLOBE.add(ASH); ASH.visible = false;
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
// HUD
function hudBox(lab, val, col = "#ffe14a", sc = 1, y = 230) { screen(); ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc);
  const w = Math.max(400, val.length * 52 + 110, lab.length * 20 + 80); rrect(-w / 2, -95, w, 190, 30, "#0c1420D8", { lw: 6 });
  text(lab, 0, -50, 32, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 90, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const pop = (t, t0) => 1 + 0.18 * Math.max(0, 1 - (t - t0) / 0.25) * Math.sin(clamp((t - t0) / 0.25) * Math.PI);
function sideHud(t, place, l1, v1, c1, l2, v2, t0) { screen(); ctx.save(); const a = clamp((t - t0) / 0.3); ctx.globalAlpha = a; ctx.translate(70 - (1 - a) * 40, 640); ctx.textAlign = "left"; ctx.shadowColor = "#000000b0"; ctx.shadowBlur = 12;
  const tx = (s, y, size, fill) => { ctx.font = `900 ${size}px Nunito`; ctx.fillStyle = fill; ctx.textBaseline = "middle"; ctx.fillText(s, 0, y); };
  tx(place, 0, 36, "#ffffff"); tx(l1, 46, 22, "#ffffffb0"); tx(v1, 84, 46, c1); tx(l2, 132, 22, "#ffffffb0"); tx(v2, 168, 40, "#ffb36a"); ctx.restore(); }
function clockStr(h) { const d = Math.floor(h / 24) + 1, hh = Math.floor(h % 24), mm = Math.floor((h * 60) % 60), p2 = (x) => String(x).padStart(2, "0"); return `TAG ${d} · ${p2(hh)}:${p2(inZR(TNOW) ? Math.floor(mm / 10) * 10 : mm)}`; }
const S_TOWN = sAtZ(SHORE(-31) - 100);
function hud(t, s) {
  if (t < T.s1 + 0.25 || t > T.s11 - 0.1) return;
  if (s && s.n === "news") { newsLT(t); factCard(t); return; }
  const h = HRS(t), t0 = T.s1 + 0.25, a = back(clamp((t - t0) / 0.25)), zr = inZR(t);
  let tj = 0; for (const [x] of ZR()) if (t > x) tj = x;
  if (!isGlobe(s)) hudBox("UHRZEIT AUF HAWAII", clockStr(h), zr ? "#ffd21a" : "#ffffff", a * (zr ? 1.06 : 1) * pop(t, tj));
  if (zr) { screen(); ctx.save(); ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 14); ctx.shadowColor = "#000"; ctx.shadowBlur = 10; text("⏩ ZEITRAFFER ⏩", 540, 368, 38, { font: "Nunito", weight: "900", fill: "#ffffff" }); ctx.restore(); }
  factCard(t);
  if (isGlobe(s) || s.n === "pov") return;
  const st = t < T.zittert ? "SCHLÄFT 😴" : t < T.reisst ? "WACHT AUF ⚠" : t < T.vorbei ? "BRICHT AUS 🔥" : "BERUHIGT SICH";
  const f = F1(t), dkm = Math.max(0, (S_TOWN - f) * 30 / 1000), dist = t < T.reisst ? "—" : f >= S_TOWN - 1 ? (t < T.meer1 ? "ERREICHT!" : t < T.vorbei ? "IM MEER" : "STADT WEG") : dkm.toFixed(1).replace(".", ",") + " km";
  sideHud(t, "HAWAII 🌴", "VULKAN", st, t < T.zittert ? "#9fffb0" : "#ff7a4a", "LAVA BIS ZUR STADT", dist, t0);
}
// Fakten-Karten („Wusstest du?“)
const FACTS = () => [[T.mauna + 0.1, T.erdb - 0.1, "🌋", "Mauna Loa: der größte aktive Vulkan", "der Erde – vom Meeresgrund 9 km hoch."], [T.aber + 0.1, T.zr - 0.1, "🍯", "Hawaii-Lava ist sehr flüssig –", "darum fließt sie, statt zu explodieren."], [T.wolke + 0.4, T.land - 0.1, "💨", "Die Dampfwolke heißt „Laze“:", "Lava + Haze. Bloß nicht einatmen!"], [T.neues - 0.4, T.vorbei - 0.1, "🏝️", "2018 wuchs Hawaii so um 3,5 km² –", "fast 500 Fußballfelder!"], [T.asche, T.s10 - 0.1, "🌍", "1815 spuckte der Tambora so viel Asche,", "dass Europa 1816 keinen Sommer hatte."]];
function factCard(t) { for (const [a, b, ic, l1, l2] of FACTS()) { if (t < a || t > b) continue; const u = back(clamp((t - a) / 0.3)), o = 1 - ramp(t, b - 0.25, b); screen(); ctx.save(); ctx.globalAlpha = o; ctx.translate(540, 1470); ctx.scale(u, u);
  rrect(-490, -95, 980, 190, 34, "#0c1420E6", { lw: 6, stroke: "#ffd21a" }); rrect(-490, -150, 360, 64, 22, "#ffd21a", { lw: 5, stroke: "#1a0f10" }); text("WUSSTEST DU?", -310, -117, 36, { font: "Nunito", weight: "900", fill: "#1a0f10" });
  ctx.font = '72px "Noto Color Emoji"'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ic, -400, 8); text(l1, 50, -30, 38, { font: "Nunito", weight: "900", fill: "#ffffff" }); text(l2, 50, 34, 38, { font: "Nunito", weight: "900", fill: "#9fd8ff" }); ctx.restore(); } }
// Nachrichten-Bauchbinde (generisch, kein echtes Sender-Logo)
function newsLT(t) { screen(); const t0 = T.n1, a = clamp((t - t0) / 0.3), y = 860;
  ctx.save(); ctx.globalAlpha = a; ctx.textBaseline = "middle"; ctx.textAlign = "left";
  const x0 = 60 - (1 - a) * 300;
  ctx.fillStyle = "#0b2a66"; ctx.fillRect(x0, y - 150, 300, 64); ctx.fillStyle = "#fff"; ctx.font = "900 36px Nunito"; ctx.fillText("NEWS 24 · LIVE", x0 + 22, y - 117);
  ctx.fillStyle = Math.floor(t * 2.5) % 2 ? "#e3262b" : "#ff3b3b"; ctx.fillRect(x0, y - 80, 420, 80); ctx.fillStyle = "#fff"; ctx.font = "900 50px Nunito"; ctx.fillText("EILMELDUNG", x0 + 26, y - 38);
  ctx.fillStyle = "#f4f6fa"; ctx.fillRect(x0, y, 960, 104); ctx.fillStyle = "#0b2a66"; ctx.fillRect(x0, y + 104, 960, 14);
  ctx.fillStyle = "#14213d"; ctx.font = "900 44px Nunito"; ctx.fillText(t > T.gesperrt - 0.6 ? "Alle Strände gesperrt" : "Mauna Loa auf Hawaii bricht aus", x0 + 26, y + 54);
  ctx.restore(); }
// ===== Video 28: Was passiert, wenn auf Hawaii der Vulkan ausbricht? – POV am Strand, Surferstadt, Lava, Günther grillt =====
let BLACK = 0, WHITE = 0, RED = 0;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
const _v = V3(), _w = V3();
const headPos = (p) => p.head.getWorldPosition(_v.set(0, 0, 0)).clone();
const pl = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
const plE = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return lerp(K[i - 1][1], K[i][1], eio((x - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const memo = (f) => { let c = null; return (t) => pl(c || (c = f()), t); };
// ---------- Zeit ----------
const ZR = () => [[T.s1 + 0.05, T.unten - 0.1], [T.zr + 0.05, T.flucht - 0.1], [T.groesser - 0.3, T.vorbei - 0.1], [T.vorbei + 0.05, T.weg - 0.1]];
const inZR = (t) => ZR().some(([a, b]) => t > a && t < b);
const HRS = memo(() => { const [z1, z2, z3, z4] = ZR(); return [[T.s1, 10.0], [z1[0], 10.0], [z1[1], 15.0], [T.beben, 15.1], [T.x1, 15.15], [T.bum, 15.2], [T.n1, 15.3], [T.heiss, 15.6], [z2[0], 16.0], [z2[1], 41.75], [T.d1, 41.9], [T.grill, 42.0], [T.meer, 42.3], [T.land, 42.45], [z3[0], 42.5], [z3[1], 203.0], [z4[0], 203.2], [z4[1], 953.5], [T.super, 953.6], [T.s10, 954.0], [T.ende, 954.3]]; });
const LAT = 19.5 * Math.PI / 180, DEC = 15 * Math.PI / 180;
function sunDir(h) { const Hh = ((h % 24) - 12) * Math.PI / 12; const up = Math.sin(LAT) * Math.sin(DEC) + Math.cos(LAT) * Math.cos(DEC) * Math.cos(Hh), east = -Math.cos(DEC) * Math.sin(Hh), north = Math.cos(LAT) * Math.sin(DEC) - Math.sin(LAT) * Math.cos(DEC) * Math.cos(Hh); return V3(east, up, -north).normalize(); }
// ---------- Lava-Ablauf ----------
const Z_TOWN = SHORE(-31) - 100;
const F1 = memo(() => [[T.reisst, 0], [T.n1, 22], [T.heiss, 34], [T.aber, 42], [T.zr + 0.05, 46], [T.flucht - 0.1, sAtZ(-40)], [T.d1, sAtZ(23)], [T.grill, sAtZ(33)], [T.meer, sAtZ(SHORE(-29) - 3)], [T.meer1, LTOT - 8], [T.zischt, LTOT], [1e9, LTOT]]);
const DR = memo(() => [[T.meer1, 0], [T.wolke, 6], [T.land, 10], [T.groesser - 0.3, 12], [T.vorbei - 0.1, 42], [T.vorbei + 0.05, 44], [T.weg - 0.1, 62], [1e9, 62]]);
const F2 = memo(() => [[T.vorbei + 0.05, 0], [T.weg - 0.1, 1], [1e9, 1]]);
const COOL = memo(() => [[T.land, 0], [T.groesser - 0.3, 0.05], [T.vorbei - 0.1, 0.4], [T.weg - 0.1, 1], [1e9, 1]]);
const FOUNT = (t) => t < T.reisst ? 0 : t < T.lava1 ? 0.35 * ramp(t, T.reisst, T.lava1) + 0.65 * ramp(t, T.lava1 - 0.15, T.lava1) : t < T.zr ? 1 : t < T.meer ? 0.7 : t < T.vorbei ? 0.4 : 0.15;
// Rauschen wie im Shader (Kanal R der LAVAT-Textur, wiederholt)
const LNOISE = (() => { const c = LAVAT.userData.c, d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height; return (u, v) => { const x = ((Math.floor(u * w) % w) + w) % w, y = ((Math.floor((1 - v) * h) % h) + h) % h; return d[(y * w + x) * 4] / 255; }; })();
function inLava(x, z, f1) { let best = 1e9, bs = 0; for (let i = 1; i < LPATH.length; i++) { const a = LPATH[i - 1], b = LPATH[i], ab = [b[0] - a[0], b[1] - a[1]], u = clamp(((x - a[0]) * ab[0] + (z - a[1]) * ab[1]) / (ab[0] * ab[0] + ab[1] * ab[1])), d = Math.hypot(x - a[0] - ab[0] * u, z - a[1] - ab[1] * u); if (d < best) { best = d; bs = lerp(LS[i - 1], LS[i], u); } }
  const n1 = LNOISE(x * 0.013, z * 0.013), w = LWID(bs) * (0.8 + 0.45 * n1); return best < w && bs < f1; }
const edgeX = (z) => { for (let x = -31; x < 20; x += 0.25) if (!inLava(x, z, LTOT)) return x; return 0; };
const G_Z = SHORE(-10) - 17, G_EX = edgeX(G_Z), G_P = [G_EX + 2.2, G_Z];
const GEND = [12, SHORE(12) - 62];
// ---------- Szenen (Endzeit, Name) ----------
const SCN = () => [[T.unten - 0.05, "pov"], [T.hinter - 0.05, "town"], [T.beben, "volc1"], [T.erdb - 0.1, "quake1"], [T.x1, "quake2"], [T.bum, "kumpel"], [T.lava1 - 0.1, "erupt"], [T.n1, "fount"], [T.heiss, "news"], [T.aber - 0.1, "flowc"], [T.zr, "walk"], [T.flucht, "lapse"], [T.nur - 0.1, "flee"], [T.d1, "gstay"], [T.grill, "gclose"], [T.zack - 0.1, "grill1"], [T.latschen - 0.1, "grill2"], [T.meer, "feet"], [T.wolke - 0.1, "sea1"], [T.land, "laze"], [T.vorbei, "land"], [T.weg - 0.15, "weeks"], [T.super, "black"], [T.s10, "globeS"], [T.s11, "gend"], [1e9, "end"]];
let _SCN = null; function sceneAt(t) { const S = _SCN || (_SCN = SCN()); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const CUTS = () => (_SCN || (_SCN = SCN())).slice(0, -1).map((s) => s[0]);
const sceneIn = (s, ...n) => n.includes(s.n);
const isGlobe = (s) => s.n === "globeS";
// ---------- Kamera ----------
const ME_DIR = (() => { const d = [1, 0.1], n = Math.hypot(d[0], d[1]); return [d[0] / n, d[1] / n]; })();
const CRAT = () => V3(VX, VTOP - 20, VZ);
const SEAE = () => [DCEN[0], DCEN[1] + 6];
function camFor(s, t) {
  const u = eio(ramp(t, s.a, s.b)), lu = ramp(t, s.a, s.b), gh = (x, z) => HGT(x, z);
  switch (s.n) {
    case "pov": { const h = headPos(MEFULL); return L(t, h.x - ME_DIR[0] * 0.25, h.y + 0.32, h.z - ME_DIR[1] * 0.25, h.x + ME_DIR[0] * 10, h.y - lerp(1.9, 1.3, u), h.z + ME_DIR[1] * 10 + lerp(0, 2.5, u), 66); }
    case "town": return L(t, lerp(-40, -2, u), lerp(26, 15, u), lerp(78, 66, u), lerp(40, 58, u), 2, lerp(-6, -12, u), 58);
    case "volc1": { const w = eout(clamp((t - s.a) / 0.35)), y0 = yawTo(-88, 44, -30, 90), y1 = yawTo(-88, 44, VX, VZ); const c = L(t, -88, 15, 44, VX, VTOP * 0.5, VZ, lerp(52, 44, u)); c[4] = lerp(y0 + 2 * Math.PI * 0, y1, w); c[5] = lerp(-0.1, c[5], w); return c; }
    case "quake1": return L(t, -100.2 + lerp(0.6, 0.3, u), gh(-100, 25.6) + 0.55, 25.6 + lerp(1.4, 1.0, u), -101.8, gh(-101.8, 24) + 0.3, 24, 58);
    case "quake2": return L(t, lerp(28, 34, u), lerp(4.5, 5.5, u), SHORE(30) - lerp(4, 6, u), lerp(40, 44, u), 30, -200, 58);
    case "kumpel": { const h = headPos(KUMPEL), sit = t > T.x1 + 0.2; return L(t, KU_SPOT[0] + ME_DIR[0] * lerp(2.1, 1.7, u) + 0.6, gh(KU_SPOT[0], KU_SPOT[1]) + lerp(1.0, 1.25, u), KU_SPOT[1] + ME_DIR[1] * lerp(2.1, 1.7, u) + 0.2, h.x, sit ? h.y + 0.05 : h.y + 0.25, h.z, 52); }
    case "erupt": return L(t, lerp(14, 18, u), lerp(16, 18, u), SHORE(16) + lerp(6, 4, u), VX, VTOP + 40, VZ, 40);
    case "fount": { const c = CRAT(); return L(t, c.x + lerp(240, 205, u), c.y + 35, c.z + lerp(190, 160, u), c.x, c.y + 32, c.z, 46); }
    case "news": return L(t, lerp(0.4, 0.15, u), -200 + 1.38, lerp(3.0, 2.3, u), 0, -200 + 1.08, -0.8, 40);
    case "flowc": { const f = F1(t), p = pathAt(f - 2), q = pathAt(f + 30), dx = q[0] - p[0], dz = q[1] - p[1], n = Math.hypot(dx, dz), sd = [dz / n, -dx / n]; const c = [p[0] + dx / n * 12 + sd[0] * 16, p[1] + dz / n * 12 + sd[1] * 16]; return L(t, c[0], gh(c[0], c[1]) + lerp(9, 7.5, u), c[1], p[0], gh(p[0], p[1]) + 0.6, p[1], 54); }
    case "walk": { const f = F1(t), p = pathAt(f), q = pathAt(f + 30), dx = q[0] - p[0], dz = q[1] - p[1], n = Math.hypot(dx, dz), fw = [dx / n, dz / n], sd = [-fw[1], fw[0]]; const c = [p[0] + fw[0] * 14 - sd[0] * 24, p[1] + fw[1] * 14 - sd[1] * 24]; const tg = [p[0] - fw[0] * 4 - sd[0] * 4, p[1] - fw[1] * 4 - sd[1] * 4]; return L(t, c[0], gh(c[0], c[1]) + 9, c[1], tg[0], gh(tg[0], tg[1]) + 1, tg[1], 58); }
    case "lapse": return L(t, lerp(70, 55, lu), lerp(230, 210, lu), lerp(190, 160, lu), lerp(10, 0, lu), 70, -330, 52);
    case "flee": { const x = lerp(32, 28, u); return L(t, x, 3.4 + gh(x, ROADZ(x)), ROADZ(x) + 10, -30, 3, ROADZ(-30) - 4, 60); }
    case "gstay": return L(t, G_P[0] + lerp(5, 3.5, u), HGT(G_P[0], G_P[1]) + lerp(3.6, 2.6, u), G_P[1] + lerp(11, 8, u), G_P[0] - 1.6, HGT(G_P[0], G_P[1]) + 1.2, G_P[1] - 1, 54);
    case "gclose": { const h = headPos(THIEF); return L(t, h.x - lerp(0.4, 0.2, u) + 0.6, h.y + 0.05, h.z + lerp(2.6, 2.0, u), h.x, h.y + 0.12, h.z, 50); }
    case "grill1": { const h = headPos(THIEF); return L(t, G_P[0] + lerp(1.2, 0.6, u), h.y - 0.5, G_P[1] + lerp(5.2, 4.6, u), G_P[0] - 1.6, h.y - 1.1, G_P[1] - 0.4, 54); }
    case "grill2": { const w = WURST.getWorldPosition(_w.set(0, 0, 0)).clone(), h = headPos(THIEF), m = w.clone().add(h).multiplyScalar(0.5), k = lerp(1.0, 0.85, u); return L(t, m.x + 0.9 * k, m.y + 0.45, m.z + 3.9 * k, m.x + 0.55, m.y, m.z, 52); }
    case "feet": { const gp = THIEF.g.position; return L(t, G_P[0] + lerp(2.4, 2.0, u), HGT(G_P[0], G_P[1]) + 0.7, G_P[1] + lerp(2.2, 1.9, u), gp.x, gp.y + 0.35, gp.z + 0.4, 58); }
    case "sea1": { const e = SEAE(); return L(t, e[0] + lerp(34, 28, u), lerp(7, 6, u), e[1] + lerp(44, 36, u), e[0] - 2, 6, e[1] - 6, 56); }
    case "laze": { const e = SEAE(); return L(t, e[0] + lerp(13, 11, u), 3.2, e[1] + lerp(16, 13, u), e[0] - 4, 9, e[1] - 4, 60); }
    case "land": { const e = SEAE(); return L(t, e[0] + lerp(40, 30, lu), lerp(85, 105, lu), e[1] + lerp(80, 70, lu), e[0] + 8, 0, e[1] + 4, 52); }
    case "weeks": return L(t, lerp(120, 110, lu), lerp(130, 120, lu), lerp(160, 150, lu), 40, 0, -40, 54);
    case "black": return L(t, lerp(-92, -84, u), lerp(15, 13, u), lerp(100, 96, u), lerp(-14, -6, u), 0, 40, 54);
    case "globeS": return L(t, 0, 3000 + lerp(38, 30, u), lerp(150, 122, u), 0, 3000 + 6, 0, 44);
    case "gend": { const h = headPos(THIEF); return L(t, GEND[0] + lerp(3.4, 2.6, u), HGT(...GEND) + lerp(2.0, 1.7, u), GEND[1] + lerp(3.6, 2.8, u), h.x - 0.2, h.y - 0.55, h.z, 52); }
    case "end": { const w = eio(ramp(t, s.a, T.ende)), h = headPos(THIEF); return L(t, GEND[0] + lerp(2.6, 40, w), HGT(...GEND) + lerp(1.7, 70, w), GEND[1] + lerp(2.8, 120, w), lerp(h.x, VX, w * w), lerp(h.y - 0.55, 120, w), lerp(h.z, VZ, w * w), lerp(52, 56, w)); }
  }
  return L(t, 10, 5, 20, 0, 0, 0, 60); }
const QUAKE = (t) => (t > T.zittert - 0.1 && t < T.x1 + 0.6 ? 0.7 + 0.3 * Math.sin(t * 3) : 0) + (t > T.reisst - 0.05 && t < T.reisst + 1.2 ? 2.2 * (1 - (t - T.reisst) / 1.2) ** 2 : 0);
function shakeAmp(t, s) { let a = QUAKE(t) * (sceneIn(s, "quake1", "quake2", "kumpel", "erupt", "pov", "volc1") ? 1 : 0.3); if (s.n === "sea1" && t > T.zischt - 0.2 && t < T.zischt + 0.8) a += 0.8; return a; }
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = window.CAMOV ? L(t, ...window.CAMOV) : camFor(s, t), a = shakeAmp(t, s);
  CAM.position.set(x + noise(t * 28, 1) * 0.04 * a, y + noise(t * 28, 2) * 0.04 * a, z); CAM.fov = fov; CAM.near = isGlobe(s) ? 1 : s.n === "pov" ? 0.05 : 0.1; CAM.far = 20000; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + noise(t * 24, 3) * 0.02 * a, -yaw + noise(t * 24, 4) * 0.02 * a, roll + Math.sin(t * 0.45) * 0.006 + noise(t * 20, 5) * 0.03 * a); CAM.updateMatrixWorld(true); }
// ---------- Licht + Himmel ----------
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const mixC = (c, a, b, k) => c.set(a).lerp(_c2.set(b), clamp(k));
function focusOf(t, s) { switch (s.n) { case "pov": case "volc1": case "quake1": case "kumpel": return V3(-99, 5, 24); case "town": case "quake2": case "erupt": case "flee": return V3(30, 2, 10); case "flowc": case "walk": { const p = pathAt(F1(t)); return V3(p[0], HGT(p[0], p[1]), p[1]); } case "gstay": case "gclose": case "grill1": case "grill2": case "feet": return V3(G_P[0], HGT(...G_P), G_P[1]); case "sea1": case "laze": case "land": case "black": return V3(DCEN[0], 0, DCEN[1]); case "gend": case "end": return V3(GEND[0], HGT(...GEND), GEND[1]); case "news": return V3(0, -200, 0); } return V3(20, 0, 0); }
function lights(t, s) {
  const glob = isGlobe(s), h = HRS(t), sd = sunDir(h), e = sd.y, day = clamp((e + 0.05) / 0.3), gold = clamp(1 - Math.abs(e - 0.06) / 0.16), night = clamp(-e / 0.12);
  SKY.visible = !glob; CITY.visible = !glob; SEA.visible = !glob; FOAM.visible = !glob; LAVA.visible = !glob; CLOUDS.forEach((c) => (c.visible = !glob)); GLO.visible = glob; SUNSP.visible = !glob && e > -0.05; SUNSP2.visible = glob;
  mixC(skyU.top.value, "#02050e", "#2a7ad8", day); skyU.top.value.lerp(_c1.set("#3a4a8a"), gold * 0.5);
  mixC(skyU.hor.value, "#121a36", "#bfe8ff", day); skyU.hor.value.lerp(_c1.set("#ffa060"), gold * 0.8);
  const ash = clamp(FOUNT(t)) * (t > T.reisst ? 1 : 0) * 0.25; skyU.hor.value.lerp(_c1.set("#8a7a70"), ash * day);
  skyU.sunD.value.copy(sd); skyU.sunK.value = clamp(e * 8 + 0.6); skyU.dark.value = 0;
  STARM.forEach((m, k) => (m.opacity = glob ? (k ? 0.5 : 1) : clamp(night * 1.2) * (k ? 0.55 : 1))); STARF.visible = glob || night > 0.02;
  SUNSP.position.copy(CAM.position).addScaledVector(sd, 5000); SUNSP.material.opacity = clamp((e + 0.05) * 10);
  CLOUDS.forEach((c) => { c.material.color.set("#ffffff").lerp(_c1.set("#ffb080"), gold * 0.7).lerp(_c2.set("#20263a"), night); });
  FOG.color.copy(skyU.hor.value); FOG.near = 300; FOG.far = 4200; if (sceneIn(s, "laze")) { FOG.color.set("#9a908a").lerp(_c1.set("#5a3a30"), night * 0.6 + gold * 0.3); FOG.near = 10; FOG.far = 160; }
  SC.fog = glob ? null : FOG;
  HEMI.color.set("#d0e4ff").lerp(_c1.set("#ffd0b0"), gold * 0.5); HEMI.groundColor.set("#8a7a5a"); HEMI.intensity = glob ? 0.15 : lerp(0.25, 1.05, day) + 0.15 * gold;
  SUNL.color.set("#fff4e0").lerp(_c1.set("#ffa050"), gold); SUNL.intensity = glob ? 0 : 2.5 * day; R3.toneMappingExposure = glob ? 1.0 : lerp(1.15, 0.95, day);
  if (s.n === "news") { HEMI.intensity = 0.6; SUNL.intensity = 0.6; }
  const F = focusOf(t, s), r = sceneIn(s, "town", "quake2", "erupt", "lapse", "weeks", "land", "end") ? 70 : 24; Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 20, far: 400 }); SUNL.shadow.camera.updateProjectionMatrix();
  const sl = e > 0.03 ? sd : V3(sd.x, 0.03, sd.z).normalize(); SUNL.position.set(F.x + sl.x * 150, F.y + sl.y * 150, F.z + sl.z * 150); SUNL.target.position.copy(F);
  // Meer
  SEAM.color.set("#d8fbff").lerp(_c1.set("#ffd8b0"), gold * 0.5).lerp(_c2.set("#203050"), night * 0.85); RIPW.offset.set(t * 0.002, t * 0.004); FOAMU.uT.value = WSs(t); FOAMU.uK.value = lerp(1, 0.35, night);
  // Lava
  const f1 = F1(t); LU.uF1.value = f1; LU.uF2.value = F2(t); LU.uD.value = DR(t); LU.uCool.value = COOL(t); LU.uT.value = WSs(t) * (inZR(t) ? 0.2 : 1); LU.uGlow.value = sceneIn(s, "gend", "end") ? 0.9 : s.n === "black" ? 0.25 : 1;
  LU.uSun.value.copy(sl); LU.uSunC.value.copy(SUNL.color).multiplyScalar(SUNL.intensity / 2.5); LU.uAmb.value.copy(HEMI.color).multiplyScalar(HEMI.intensity * 0.6);
  const fr = pathAt(Math.max(0, f1 - 8)); LAVAL.position.set(fr[0], HGT(fr[0], fr[1]) + 6, fr[1]); LAVAL.intensity = f1 > 5 && LU.uCool.value < 0.9 ? 60 * (0.4 + 0.6 * night + 0.3 * gold) : 0; LAVAL.distance = 90;
  if (sceneIn(s, "gend", "end")) { LAVAL.position.set(GEND[0], HGT(...GEND) + 3, GEND[1]); LAVAL.intensity = 14; LAVAL.distance = 30; }
  CRATL.intensity = FOUNT(t) * (2500 + 6000 * night);
  if (glob) globeUpdate(t, s); }
const WSs = (t) => t + 29 * ZR().reduce((s, [a, b]) => s + clamp(t - a, 0, b - a), 0);
// ---------- Globus (Supervulkan) ----------
const FACE = (lonRad) => -(Math.PI / 2 + lonRad);
function globeUpdate(t, s) { const lon = -110.6 * Math.PI / 180, spin = FACE(lon) + lerp(0.5, -0.9, eio(ramp(t, s.a, s.b))); GLOBE.rotation.set(0.3, spin, 0); GLOBE.scale.set(1, 1, 1);
  const ar = eio(ramp(t, T.asche - 0.3, T.sommer + 0.6)); ASH.visible = true; ASHU.uR.value = lerp(0, 2.6, ar) + (t > T.supv ? 0.12 * ramp(t, T.supv, T.supv + 0.4) : 0);
  GLOU.uF.value = 0; GLOU.uSun.value.copy(V3(0.55, 0.35, 0.76).normalize()); GLOU.uAmb.value = lerp(0.14, 0.06, ar); SUNSP2.position.copy(GLO.position).addScaledVector(GLOU.uSun.value, 2600); SUNSP2.material.opacity = lerp(1, 0.45, ar);
  SPIN.visible = false; HURR.visible = false; BPIN.visible = true; BPIN.scale.setScalar(1 + 0.3 * Math.abs(Math.sin(t * 5))); }
// 2D-Beschriftungen
function proj(v) { const p = v.clone().project(CAM); return p.z > 1 ? null : [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H]; }
function tag2d(x, y, str, col, sz = 46, bg = "#0c1420E0") { ctx.save(); ctx.font = `900 ${sz}px Nunito`; const w = ctx.measureText(str).width + 44; rrect(x - w / 2, y - sz * 0.75, w, sz * 1.5, 20, bg, { lw: 5, stroke: col }); text(str, x, y + 2, sz, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function tagAt(t, t0, x, y, str, col, sz, bg) { const k = back(clamp((t - t0) / 0.3)); if (k < 0.01) return; screen(); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); tag2d(0, 0, str, col, sz, bg); ctx.restore(); }
function tag3d(t, t0, pos, str, col, sz = 44, dy = -70) { const q = proj(pos); if (!q) return; tagAt(t, t0, clamp(q[0], 260, W - 260), clamp(q[1] + dy, 330, 1300), str, col, sz); }
function labels(t, s) {
  if (s.n === "pov") tagAt(t, s.a + 0.1, 540, 560, "POV: DU AM STRAND 🌴", "#ffffff", 50);
  if (s.n === "volc1") tagAt(t, s.a + 0.35, 540, 560, "🌋 MAUNA LOA", "#ffb36a", 56);
  if (s.n === "quake2") tagAt(t, T.wacht - 0.1, 540, 560, "⚠ VULKAN WACHT AUF", "#ff5a4a", 52);
  if (s.n === "fount") { const c = CRAT(), a = proj(c.clone().add(V3(-28, 0, 0))), b = proj(c.clone().add(V3(-28, 50, 0))); const k = clamp((t - (T.fuenfzig - 0.3)) / 0.35); if (a && b && k > 0) { screen(); ctx.save(); ctx.strokeStyle = "#ffd21a"; ctx.lineWidth = 8; ctx.lineCap = "round"; const yb = lerp(a[1], b[1], eout(k)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], yb); ctx.moveTo(a[0] - 24, a[1]); ctx.lineTo(a[0] + 24, a[1]); ctx.moveTo(b[0] - 24, yb); ctx.lineTo(b[0] + 24, yb); ctx.stroke(); ctx.restore(); tagAt(t, T.fuenfzig - 0.1, a[0] - 150, (a[1] + yb) / 2, "50 m", "#ffd21a", 60); } }
  if (s.n === "flowc") tagAt(t, T.tausend - 0.1, 540, 560, "🔥 1.150 °C", "#ffb36a", 70);
  if (s.n === "walk") tagAt(t, T.gehst - 0.4, 540, 560, "🚶 ≈ 5 km/h", "#ffffff", 64);
  if (s.n === "laze") tagAt(t, T.saeure - 0.15, 540, 560, "⚠ SÄURE + GLASSPLITTER", "#ff5a4a", 52, "#1a0608E8");
  if (s.n === "land" && t > T.groesser - 0.2) { const a = DR(t), km = (Math.PI * a * a * 0.5 * 30 * 30 / 1e6 * 0.9); tagAt(t, T.groesser - 0.2, 540, 560, "🏝️ + " + km.toFixed(1).replace(".", ",") + " km² NEUES LAND", "#9fffb0", 52); }
  if (s.n === "black") tagAt(t, T.schwarz - 0.1, 540, 560, "SCHWARZER SAND 🖤", "#ffffff", 56);
  if (s.n === "globeS") { GLOBE.updateMatrixWorld(true); const bp = BPIN.getWorldPosition(_w.set(0, 0, 0)).clone(); const q = proj(bp); if (q) tagAt(t, s.a + 0.2, clamp(q[0], 220, 860), clamp(q[1] - 80, 420, 1300), "SUPERVULKAN", "#ff5a4a", 40); tagAt(t, T.tausendm - 0.05, 540, 1150, "× 1.000 STÄRKER", "#ffd21a", 70); if (t > T.sommer - 0.2) tagAt(t, T.sommer - 0.2, 540, 560, "❄️ KEIN SOMMER", "#9fd8ff", 66); }
}
// ---------- Partikel ----------
let _pj = 0, _ej = 0;
function emit(t, E_) { const { p, t0, t1, rate, life, size, rise = 1.2, col = "#e8e4de", spread = 0.3, op = 0.75, key = 0, vel = [0, 0, 0] } = E_; const n0 = Math.max(0, Math.floor((t - life - t0) * rate)), n1 = Math.floor((Math.min(t, t1) - t0) * rate);
  for (let n = n0; n <= n1 && _pj < PUFFS.length; n++) { const ts = t0 + n / rate, d = t - ts; if (d < 0 || d > life) continue; const u = d / life, q = p(ts), s = PUFFS[_pj++]; s.visible = true; s.material.color.set(col); s.material.opacity = op * Math.sin(Math.PI * Math.min(1, u * 1.3 + 0.08));
    const a = rnd(n + key, 81) * 6.283, r = spread * rnd(n + key, 82); s.position.set(q[0] + Math.cos(a) * r + d * vel[0], q[1] + d * rise + d * vel[1] - (E_.grav ? 4.9 * d * d : 0), q[2] + Math.sin(a) * r + d * vel[2]); s.scale.setScalar(size * (0.6 + 0.9 * eout(u))); s.material.rotation = rnd(n + key, 83) * 6; } }
// Glut: Fontäne (ballistisch) + Feuer
function ember(x, y, z, sz, op) { if (_ej >= EMB.length) return; const s = EMB[_ej++]; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(sz); s.material.opacity = op; }
function fountain(t, k0, n, A) { if (A <= 0.01) return; const c = CRAT(), Hm = 50 * A, P = 2 * Math.sqrt(2 * Hm / 9.8) + 0.6;
  for (let k = 0; k < n; k++) { const ph = (t / P + k / n) % 1, a = ph * P, v0 = Math.sqrt(2 * 9.8 * Hm) * (0.7 + 0.4 * rnd(k + k0, 501)), an = rnd(k + k0, 502) * 6.283, lat = 2 + 7 * rnd(k + k0, 503); const y = c.y + v0 * a - 4.9 * a * a; if (y < c.y - 30) continue;
    ember(c.x + Math.cos(an) * lat * a, y, c.z + Math.sin(an) * lat * a, (3 + 5 * rnd(k, 504)) * (0.6 + 0.6 * A), clamp(1.2 - a / P)); }
  ember(c.x, c.y + Hm * 0.35, c.z, Hm * 1.3, 0.55 * A); ember(c.x, c.y + 4, c.z, 40 * A, 0.8); }
function fire(t, p, sz, n, key) { for (let k = 0; k < n; k++) { const ph = (t * (1.6 + rnd(k + key, 511)) + rnd(k + key, 512)) % 1; ember(p.x + (rnd(k + key, 513) - 0.5) * sz * 0.6 * (1 - ph), p.y + ph * sz * 1.4, p.z + (rnd(k + key, 514) - 0.5) * sz * 0.6 * (1 - ph), sz * (0.9 - 0.6 * ph) * (0.7 + 0.5 * rnd(k + key, 515)), 1 - ph); } }
function updParticles(t, s) { _pj = 0; _ej = 0; const glob = isGlobe(s); if (glob || s.n === "news") { for (const x of PUFFS) x.visible = false; for (const x of EMB) x.visible = false; return; }
  const c = CRAT(), A = FOUNT(t), ws = WSs(t);
  fountain(ws, 0, sceneIn(s, "fount", "erupt") ? 260 : 140, A);
  // Rauchsäule
  const zr = inZR(t);
  if (t > T.wacht - 1) emit(ws, { p: () => [c.x, c.y + 10, c.z], t0: T.wacht - 1, t1: 1e9, rate: t > T.reisst ? 3.2 : 1.2, life: 18, size: t > T.reisst ? 150 : 70, rise: t > T.reisst ? 22 : 10, col: t > T.reisst ? "#6a625c" : "#dcd8d2", spread: 30, op: t > T.reisst ? 0.75 : 0.45, key: 100, vel: [14, 0, 6] });
  // Dampf am Meer
  if (t > T.meer1 - 0.3) { const e = SEAE(), big = t < T.land ? 1 : 0.6; emit(ws, { p: (ts) => [e[0] + (rnd(Math.floor(ts * 7), 91) - 0.5) * 12, 1, e[1] - 2], t0: T.meer1 - 0.3, t1: 1e9, rate: 12 * big, life: 6, size: 7 * big + 2, rise: 6, col: "#e6e2dc", spread: 9, op: 0.42, key: 300, vel: [1.5, 0, 1] }); }
  // Feuer: Häuser, Wurst, Füße
  for (const h of HOUSES) if (t > h.burn && t < h.burn + 0.6) fire(ws, V3(h.x, h.y0 + 3, h.z), 6, 6, h.k * 7);
  const wb = t > T.zack - 0.05 && t < T.mit; if (wb && sceneIn(s, "grill2", "grill1", "feet")) { const w = WURST.getWorldPosition(_w.set(0, 0, 0)).clone(); fire(t, w.add(V3(0, -0.05, 0)), 0.8, 16, 700); FIREL.position.copy(w); FIREL.intensity = 4; } else FIREL.intensity = 0;
  if (t > T.latschen - 0.2 && t < T.meer + 0.5 && sceneIn(s, "feet", "grill2")) for (const lg of THIEF.legs) { const p = lg.knee.getWorldPosition(_w.set(0, -0.46, 0)).clone(); fire(t, p, 0.22, 4, 800 + lg.id); emit(t, { p: () => [p.x, p.y, p.z], t0: T.latschen - 0.2, t1: T.meer + 0.5, rate: 8, life: 1, size: 0.35, rise: 1.2, col: "#9a948e", spread: 0.1, op: 0.6, key: 900 + lg.id }); }
  if (sceneIn(s, "gend", "end")) for (let k = 0; k < 3; k++) emit(t, { p: () => [GEND[0] - 0.6 + k * 0.3, HGT(...GEND) + 1.0, GEND[1] + 0.5], t0: s.a - 2, t1: 1e9, rate: 3, life: 2.2, size: 0.4, rise: 0.9, col: "#e8e4de", spread: 0.1, op: 0.5, key: 1000 + k * 30 });
  if (s.n === "laze") for (let k = 0; k < 30; k++) { const ph = (t * 0.4 + rnd(k, 531)) % 1, e = SEAE(); ember(e[0] + (rnd(k, 532) - 0.5) * 18, 1 + ph * 12, e[1] - 4 + (rnd(k, 533) - 0.5) * 10, 0.12, (Math.sin(t * 20 + k) * 0.5 + 0.5) * (1 - ph)); }
  for (; _pj < PUFFS.length; _pj++) PUFFS[_pj].visible = false; for (; _ej < EMB.length; _ej++) EMB[_ej].visible = false; }
// ---------- Figuren ----------
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function resetP(p) { p.g.rotation.set(0, 0, 0); p.legs.forEach((l) => { l.rotation.set(0, 0, 0); if (l.knee) l.knee.rotation.set(0, 0, 0); }); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0); p.mouth.scale.y = 1; if (p.eyes) p.eyes.forEach((e) => (e.scale.y = 1)); }
function walkP(p, t, f = 6, amp = 0.45) { const ph = t * f + (p.seed || 0) * 1.7, a = Math.sin(ph) * amp; p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; if (p.legs[0].knee) { p.legs[0].knee.rotation.x = Math.max(0, Math.sin(ph + 1.3)) * 0.8 * amp / 0.45; p.legs[1].knee.rotation.x = Math.max(0, -Math.sin(ph + 1.3)) * 0.8 * amp / 0.45; } p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; return Math.abs(Math.cos(ph)) * 0.04 * amp / 0.45; }
function panic(p, t) { const i = p.seed || 0; p.arms[0].rotation.set(-0.4 + Math.sin(t * 7 + i) * 0.5, 0, -1.2 - Math.sin(t * 5 + i) * 0.3); p.arms[1].rotation.set(-0.4 + Math.sin(t * 6.3 + i) * 0.5, 0, 1.2 + Math.sin(t * 5.5 + i) * 0.3); p.mouth.scale.y = 2.4 + Math.abs(Math.sin(t * 4 + i)); }
const place = (p, x, y, z, yaw) => { p.g.visible = true; p.g.position.set(x, y, z); p.g.rotation.order = "YXZ"; p.g.rotation.y = yaw; };
const faceTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
function lie(p, x, z, yaw) { const dx = Math.sin(yaw), dz = Math.cos(yaw); place(p, x + dx * 0.85, HGT(x, z) + 0.16, z + dz * 0.85, yaw); p.g.rotation.x = -Math.PI / 2; p.arms.forEach((a, k) => a.rotation.set(0, 0, (k ? -1 : 1) * 0.25)); }
function sitGround(p, x, z, yaw) { place(p, x, HGT(x, z) - 0.83, z, yaw); p.legs.forEach((l) => { l.rotation.x = -1.45; if (l.knee) l.knee.rotation.x = 0.15; }); }
// Badekleidung: Unterschenkel + Unterarme in Hautfarbe
function beachwear(p, skin) { const m = MATS(skin); p.legs.forEach((l) => { if (l.knee && l.knee.children[0]) l.knee.children[0].material = m; }); p.arms.forEach((a) => { const lo = a.children.find((c) => c.isGroup); if (lo && lo.children[0]) lo.children[0].material = m; }); }
CROWD.forEach((p, k) => beachwear(p, SKINS[k % 6])); beachwear(MEFULL, ME_OPT.skin); beachwear(KUMPEL, SKINS[1]);
const SURFB = []; for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(PG.cap, MATS(["#ff5a5a", "#ffd21a", "#3ab0ff", "#f4f2ee"][k], { roughness: 0.4 })); b.scale.set(0.3, 1.0, 0.06); b.rotation.order = "YXZ"; b.castShadow = true; SC.add(b); SURFB.push(b); }
const KHEAD = () => { const yaw = faceTo([0, 0], ME_DIR); return [KU_SPOT[0] - Math.sin(yaw) * 0.85, KU_SPOT[1] - Math.cos(yaw) * 0.85]; };
function cocoState(t) { const t0 = T.x1 - 0.45, t1 = T.x1 + 0.08; if (t < t0) return null; KPALM.top.updateMatrixWorld(true); const top = KPALM.top.getWorldPosition(_w.set(0, -0.3, 0)).clone(), kh = KHEAD(), hit = V3(kh[0], HGT(kh[0], kh[1]) + 0.35, kh[1]);
  if (t < t1) { const u = (t - t0) / (t1 - t0); return V3(lerp(top.x, hit.x, u), lerp(top.y, hit.y, u * u), lerp(top.z, hit.z, u)); } const d = t - t1; return V3(hit.x + 0.6 * Math.min(d, 0.5) * 1.4, Math.max(HGT(hit.x, hit.z) + 0.17, hit.y + 2.2 * d - 6 * d * d), hit.z + 0.4 * Math.min(d, 0.5)); }
function gState(t) { // Günther: Position + Modus
  if (t > T.s10 - 0.5) return { p: GEND, mode: "end" };
  if (t < T.flucht - 0.5 || t > T.meer + 0.6) return null;
  if (t < T.mit - 0.35) return { p: G_P, mode: t < T.grill ? (t < T.d1 ? "stand" : "shout") : t < T.latschen - 0.1 ? "fork" : "hot" };
  const d = t - (T.mit - 0.35); return { p: [G_P[0] + d * 1.2, G_P[1] + d * 5.5], mode: "run", d }; }
function updatePeople(t, s) {
  ALL.forEach((p) => (p.g.visible = false)); MEFULL.g.visible = false; SHADES.visible = false; COCO.visible = false; SURFB.forEach((b) => (b.visible = false)); GRILL.visible = false;
  const ws = WSs(t), glob = isGlobe(s), news = s.n === "news"; if (glob || news) return;
  const life = t < T.hauen, flee = t >= T.reisst && t < T.nur;
  // Menschen am Strand / in der Stadt
  CROWD.forEach((p, k) => { resetP(p);
    if (life && t < T.reisst) { if (k < 8) { const x = 1.2 + k * 16 + rnd(k, 92) * 4, z = SHORE(x) - 17 + rnd(k, 93) * 8; lie(p, x + 1.2, z + 1.2, 2.6 + rnd(k, 641)); if (t > T.zittert) { resetP(p); sitGround(p, x + 1.2, z + 1.2, Math.PI + 0.4 * Math.sin(k)); p.head.rotation.x = -0.15; if (t > T.erdb) panic(p, t); } return; }
      if (k < 14) { const Lp = 120, q = ((k % 2 ? 1 : -1) * 1.2 * ws + rnd(k, 651) * Lp + 1000 * Lp) % Lp, x = -10 + q, z = SHORE(x) - 8 - (k % 3) * 2.5; place(p, x, HGT(x, z), z, k % 2 ? Math.PI / 2 : -Math.PI / 2); if (k % 2 === 0) p.g.position.x = -10 + Lp - q; p.g.position.y += walkP(p, ws); if (t > T.erdb) { p.g.rotation.y = Math.PI; panic(p, t); } return; }
      if (k < 18) { const j = k - 14, x = 10 + j * 22 + 4 * Math.sin(ws * 0.3 + j), z = SHORE(x) + 16 + 6 * Math.sin(ws * 0.2 + j * 2), by = 0.08 + 0.12 * Math.sin(ws * 1.7 + j); const b = SURFB[j]; b.visible = true; b.position.set(x, by, z); b.rotation.set(Math.PI / 2, 1.2 + j, 0); place(p, x, by + 0.03, z, 1.2 + j + Math.PI / 2); p.legs[0].rotation.set(-0.3, 0, -0.35); p.legs[1].rotation.set(0.3, 0, 0.35); p.arms[0].rotation.z = -1.1; p.arms[1].rotation.z = 1.1; p.g.rotation.z = 0.08 * Math.sin(ws * 1.7 + j); return; }
      const j = k - 18, Lp = 140, q = ((j % 2 ? 1 : -1) * 1.3 * ws + rnd(k, 661) * Lp + 1000 * Lp) % Lp, x = -10 + q, z = ROADZ(x) - 5 - j % 2; place(p, x, HGT(x, z), z, j % 2 ? Math.PI / 2 : -Math.PI / 2); p.g.position.y += walkP(p, ws); return; }
    if (flee) { const st = sceneIn(s, "flee") ? T.flucht - 1.2 : T.reisst, d = t - st, x0 = -6 + rnd(k, 671) * 40, x = x0 + d * (4.5 + rnd(k, 672) * 2), z = (sceneIn(s, "flee") ? ROADZ(x) + 2 + (k % 4) * 1.2 : SHORE(x0) - 12 - (k % 6) * 3); if (k >= 14 && k < 18 && !sceneIn(s, "flee")) return; place(p, x, HGT(x, z), z, Math.PI / 2); p.g.position.y += walkP(p, ws * 1.8 + k, 8, 0.9); p.arms[0].rotation.x = -1.2 + Math.sin(ws * 14 + k) * 0.6; p.mouth.scale.y = 2.2; return; } });
  // Wanderer neben der Lava
  if (s.n === "walk") { const p = HIKER; resetP(p); const f = F1(t), pp = pathAt(f), q = pathAt(f + 20), dx = q[0] - pp[0], dz = q[1] - pp[1], n = Math.hypot(dx, dz), fw = [dx / n, dz / n], sd = [-fw[1], fw[0]], w = LWID(f) + 6; const x = pp[0] - sd[0] * w + fw[0] * 1, z = pp[1] - sd[1] * w + fw[1] * 1; place(p, x, HGT(x, z), z, Math.atan2(fw[0], fw[1])); p.g.position.y += walkP(p, t, 5.5, 0.45); p.head.rotation.y = 0.5; }
  // Du + Kumpel auf der Düne
  if (t < T.bum || sceneIn(s, "volc1")) { const yaw = faceTo([0, 0], ME_DIR); { const M = MEFULL; resetP(M); lie(M, ME_SPOT[0], ME_SPOT[1], yaw); M.g.rotation.x = -Math.PI / 2 + 0.3; M.g.position.y += 0.05; M.arms.forEach((a, k) => a.rotation.set(0.5, 0, (k ? -1 : 1) * 0.35)); M.legs[0].rotation.y = 0.08; const legsOnly = s.n === "pov"; M.g.children.forEach((c) => (c.visible = !legsOnly || M.legs.includes(c))); }
    { const p = KUMPEL; resetP(p); SHADES.visible = true; const hit = T.x1 + 0.08;
      if (t < hit) { lie(p, KU_SPOT[0], KU_SPOT[1], yaw); p.arms[1].rotation.set(-2.9, 0, -0.2); p.arms[0].rotation.set(-2.9, 0, 0.2); }
      else { const u = eout(clamp((t - hit) / 0.35)); sitGround(p, KU_SPOT[0] - Math.sin(yaw) * 0.0, KU_SPOT[1], yaw); p.g.rotation.x = -Math.PI / 2 * (1 - u); p.g.position.y = HGT(KU_SPOT[0], KU_SPOT[1]) + lerp(0.16, -0.83, u); p.legs.forEach((l) => (l.rotation.x = -1.45 * u)); p.arms[1].rotation.set(-2.6 - 0.2 * Math.sin(t * 9), 0, -0.6); p.arms[0].rotation.set(-0.9 + 0.5 * Math.sin(t * 7), 0, 0.4); p.head.rotation.set(-0.15, 0.25 * Math.sin(t * 2.2), 0.12 * Math.sin(t * 5)); p.g.rotation.y = yaw + 0.5 + 0.2 * Math.sin(t * 1.4); p.mouth.scale.y = talkM(t, T.x1, T.bum - 0.1, 3.4) * 1.3; } }
    const cp = cocoState(t); if (cp && t < T.bum + 0.5) { COCO.visible = true; COCO.position.copy(cp); COCO.rotation.set(t * 9, t * 5, 0); } }
  // Günther
  { const p = THIEF, g = gState(t); resetP(p); FORK.visible = false; WURST.visible = true; WURST.material = MATS("#c86a4a", { roughness: 0.5 });
    if (g) { const gy = sceneIn(s, "gend", "end") ? HGT(...g.p) + 0.78 : HGT(...g.p); const yaw = g.mode === "run" ? faceTo([0, 0], [0.2, 1]) : g.mode === "end" ? -0.6 : -Math.PI / 2 + 0.35; place(p, g.p[0], gy, g.p[1], yaw);
      GRILL.visible = g.mode !== "end"; GRILL.position.set(G_P[0] + 0.9, HGT(...G_P), G_P[1] - 0.9); GRILL.rotation.y = 0.4;
      if (g.mode === "stand") { p.arms[1].rotation.set(-0.9, 0, 0.3); FORK.visible = true; FORK.rotation.x = 0.6; p.head.rotation.y = -0.4 + 0.3 * Math.sin(t * 1.3); p.g.rotation.y = -0.3; }
      else if (g.mode === "shout") { p.g.rotation.y = 0.25; p.arms[0].rotation.set(-2.5 + 0.3 * Math.sin(t * 8), 0, -0.4); p.arms[1].rotation.set(-1.0, 0, 0.3); FORK.visible = true; FORK.rotation.x = 0.7; p.head.rotation.x = -0.2; p.mouth.scale.y = talkM(t, T.d1, T.grill - 0.15, 3.2) * 1.3; }
      else if (g.mode === "fork" || g.mode === "hot") { FORK.visible = true; FORK.rotation.x = 0.05; p.arms[1].rotation.set(-1.15, 0, 0.1); p.arms[0].rotation.set(-0.4, 0, -0.3); p.g.rotation.x = 0.12; const burnt = t > T.brennt - 0.1; if (burnt) WURST.material = MATS("#1a1210", { roughness: 0.9 }); if (g.mode === "hot" || t > T.zack) { p.eyes.forEach((e) => (e.scale.y = 1.5)); p.mouth.scale.y = 2.6; p.head.rotation.x = 0.1; }
        if (g.mode === "hot" && t > T.latschen) { const j = Math.abs(Math.sin(t * 14)); p.g.position.y += j * 0.25; p.legs[0].rotation.x = -0.6 * j; p.legs[1].rotation.x = -0.6 * (1 - j); p.arms[0].rotation.set(-2.6, 0, -0.6); p.mouth.scale.y = 3; } }
      else if (g.mode === "run") { p.g.position.y += walkP(p, t, 14, 1.0) * 2; p.arms[0].rotation.set(-2.8, 0, -0.5); p.arms[1].rotation.set(-2.8, 0, 0.5); p.mouth.scale.y = 3; FORK.visible = false; const wd = HGT(p.g.position.x, p.g.position.z); if (wd < 0) p.g.position.y = wd * 0.6; }
      else if (g.mode === "end") { FORK.visible = true; FORK.rotation.x = 0.25; p.arms[1].rotation.set(-1.1, 0, 0.2); p.arms[0].rotation.set(-2.7 + 0.25 * Math.sin(t * 6), 0, -0.3); p.head.rotation.z = 0.15 * Math.sin(t * 2); p.mouth.scale.y = t > T.kohle - 0.2 ? 2.4 : 1.3; WURST.material = MATS("#a8502e"); }
      // Füße (Badelatschen schmelzen)
      const melt = ramp(t, T.latschen - 0.1, T.mit); p.legs.forEach((l) => { const f = l.knee && l.knee.children[1]; if (f) { f.scale.y = 0.075 * (1 - 0.7 * melt); f.material = MATS(melt > 0.4 ? "#c83a7a" : "#ff4fa0"); } }); } }
  { const p = THIEF; if (p.g.visible && sceneIn(s, "gend", "end")) { RACK.visible = true; RACK.position.set(GEND[0] - 0.75, HGT(...GEND) + 0.82, GEND[1] + 0.55); } else RACK.visible = false; }
  { const on = false; STARS.forEach((st, k) => { st.visible = on; if (!on) return; const hh = headPos(KUMPEL), a = t * 7 + k * Math.PI * 2 / STARS.length; st.position.set(hh.x + Math.cos(a) * 0.32, hh.y + 0.42 + 0.04 * Math.sin(a * 2), hh.z + Math.sin(a) * 0.32); st.rotation.set(t * 5, t * 3 + k, 0); st.scale.setScalar(0.07); }); }
}
// Grillrost direkt auf der Lava (Ende)
const RACK = new THREE.Group(); SC.add(RACK); RACK.visible = false; { const m = MATS("#9a9aa2", { metalness: 0.6, roughness: 0.35 }); for (let k = 0; k < 7; k++) PM(PG.cyl, m, 0.012, 0.9, 0.012, -0.35 + k * 0.12, 0, 0, RACK, Math.PI / 2); for (const z of [-0.42, 0.42]) PM(PG.cyl, m, 0.015, 0.84, 0.015, 0.01, 0, z, RACK, 0, Math.PI / 2); for (let k = 0; k < 4; k++) PM(PG.cap, MATS(k % 2 ? "#b8502e" : "#c86a4a"), 0.05, 0.13, 0.05, -0.25 + k * 0.17, 0.04, 0, RACK, Math.PI / 2); }
// ---------- Welt-Update ----------
function updateWorld(t, s) { const ws = WSs(t), glob = isGlobe(s); if (glob) return;
  // Palmen: Wind + Beben
  const q = QUAKE(t); PALMS.forEach((P, k) => { P.sway.rotation.z = 0.03 * Math.sin(ws * 1.1 + k) + q * 0.06 * Math.sin(t * 17 + k); P.sway.rotation.x = 0.02 * Math.sin(ws * 0.9 + k * 2) + q * 0.04 * Math.sin(t * 13 + k * 3); P.top.rotation.y = 0.05 * Math.sin(ws * 1.4 + k); });
  if (KPALM.cocos[0]) KPALM.cocos[0].visible = t < T.x1 - 0.45;
  // Lava frisst Häuser/Palmen/Strandkram (Wochen später)
  const f2 = F2(t), fzAt = (x) => lerp(-130, SHORE(x) + 10, f2) - 14 * LNOISE(x * 0.013, 0);
  const [za, zb] = ZR()[3];
  for (const h of HOUSES) { if (h.tc == null) { const f2c = (h.z + 2 + 14 * LNOISE(h.x * 0.013, 0) + 130) / (SHORE(h.x) + 10 + 130); h.tc = lerp(za, zb, clamp(f2c)); h.burn = h.tc; }
    const k = clamp((t - h.tc) / 0.25); h.g.visible = t < h.tc + 0.25; h.g.position.y = h.y0 - k * 2; }
  for (const P of PALMS) { const lav = (f2 > 0 && P.x > -50 && fzAt(P.x) > P.z) || inLava(P.x, P.z, F1(t)); P.g.visible = !lav; }
  BEACH.visible = f2 <= 0; BEACH.children.forEach((c) => { c.visible = !inLava(c.position.x, c.position.z, F1(t)); });
  // Autos
  CARS.forEach((c, k) => { const fl = t > T.reisst, on = t < T.nur && (!fl || sceneIn(s, "flee", "erupt")); c.g.visible = on; if (!on) return; const dir = fl ? 1 : (c.lane ? 1 : -1), x = fl ? c.x0 + (t - T.reisst) * 14 : -40 + (((c.x0 + 40 + dir * ws * 8) % 200) + 200) % 200, z = ROADZ(x) + (c.lane ? -1.8 : 1.8); c.g.position.set(x, HGT(x, z) + 0.05, z); c.g.rotation.set(0, -dir * Math.PI / 2, 0); });
  updParticles(t, s);
  { const A = ANCHOR; resetP(A); A.arms.forEach((a, k) => { a.rotation.x = -0.75; a.rotation.z = (k ? -1 : 1) * 0.12; }); A.mouth.scale.y = talkM(t, T.n1 + 0.05, T.heiss - 0.15, 2.2); A.head.rotation.x = 0.05 * Math.sin(t * 2.2); A.head.rotation.y = 0.06 * Math.sin(t * 1.3); }
}
// ---------- Rendern ----------
let ready = false, pending = 0, HOOKF = 0, HOOKW = 0;
const HOOKC = [0.76, 1.52];
function hookMap(t) { if (t >= T.s1) return null; if (t < 0.76) return lerp(T.fuenfzig - 0.4, T.fuenfzig + 0.4, t / 0.76); if (t < 1.52) return lerp(T.brennt - 0.35, T.brennt + 0.45, (t - 0.76) / 0.76); return lerp(T.zischt - 0.5, T.zischt + 0.35, (t - 1.52) / (T.s1 - 1.52)); }
const HOOKS = () => [[0, "fount", T.lava1 - 0.1, T.n1], [0.76, "grill2", T.zack - 0.1, T.latschen - 0.1], [1.52, "sea1", T.meer, T.wolke - 0.1]];
function renderAt(t) { const hm = hookMap(t); if (hm != null) { HOOKF = 1; HOOKW = Math.max(0, 1 - Math.min(...HOOKC.map((c) => Math.abs(t - c))) / 0.09) * 0.8; const H_ = HOOKS().filter((x) => t >= x[0]).pop(); renderCore(hm, { n: H_[1], a: H_[2], b: H_[3] }); HOOKF = 0; return; } renderCore(t); }
function renderCore(t, sOver) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  const s = sOver || sceneAt(t); updatePeople(t, s); setupCamera(t, s); updatePeople(t, s); updateWorld(t, s); lights(t, s); CAM.updateMatrixWorld(true);
  R3.setClearColor(0x000000, 1);
  if (s.n === "news") { NCAM.position.set(60, 40, 90); NCAM.lookAt(VX, VTOP + 30, VZ); R3.setRenderTarget(NRT); R3.render(SC, NCAM); R3.setRenderTarget(null); }
  const src = render3D();
  const lava = sceneIn(s, "fount", "flowc", "walk", "gstay", "gclose", "grill1", "grill2", "feet", "sea1", "laze", "gend");
  composite(src, { tint: s.n === "laze" ? "rgba(255,120,60,0.2)" : isGlobe(s) ? "rgba(140,170,255,0.08)" : lava ? "rgba(255,140,80,0.16)" : "rgba(255,200,140,0.12)", vig: 0.4, soft: s.n === "laze" ? 0.2 : 0.06, bloom: s.n === "news" ? 0.2 : lava ? 0.55 : 0.36, blur: 7, mid0: 0.22, mid1: 0.8, speed: inZR(t) ? 0.35 : 0 });
  screen();
  for (const [t0, k, d] of [[T.reisst, 0.75, 0.35], [T.s1, 0.5, 0.2], [T.zischt - 0.1, 0.4, 0.25]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  if (!HOOKF) for (const c of CUTS()) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  if (HOOKF) WHITE = Math.max(WHITE, HOOKW);
  if (WHITE > 0) { ctx.fillStyle = s.n === "erupt" ? "#ffd8a0" : "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  if (!HOOKF) labels(t, s);
  if (!HOOKF) hud(t, s);
  if (s.n === "kumpel") { const d = t - (T.x1 + 0.08); if (d > -0.01 && d < 0.6) comicBurst(d, "BONK!", "#ffe11a", { pos: headPos(KUMPEL).add(V3(0, 0.7, 0)) }); }
  if (s.n === "grill2") { const d = t - (T.zack + 0.05); if (d > -0.01 && d < 0.6) comicBurst(d, "ZISCH!", "#ff7a2a", { pos: WURST.getWorldPosition(_w.set(0, 0, 0)).clone() }); }
  if (s.n === "feet") { const d = t - (T.mit - 0.3); if (d > -0.01 && d < 0.6) comicBurst(d, "AUA!", "#ff4a4a", THIEF); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.CAMOV = null; window.DBG2 = () => ({ G_P, G_EX, G_Z, w: WURST.getWorldPosition(V3()).toArray(), th: THIEF.g.position.toArray(), vis: THIEF.g.visible, cam: CAM.position.toArray() }); window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); try { await document.fonts.load('40px "Noto Color Emoji"', "🌋🌴🔥🚶🏝️🖤❄️💨🌍⚠"); } catch (e) {} await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
// Comic-Treffer + Schwindel-Sterne
const STARS = []; { const g = new THREE.OctahedronGeometry(1, 0); for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(g, MATS("#ffd21a", { emissive: "#ffb400", emissiveIntensity: 0.9 })); m.visible = false; SC.add(m); STARS.push(m); } }
function comicBurst(d, word, col, P) { const h = (P.pos ? P.pos.clone() : headPos(P)).project(CAM); if (h.z > 1) return; const x = clamp((h.x * 0.5 + 0.5) * W, 300, W - 300), y = clamp((-h.y * 0.5 + 0.5) * H, 420, 900) - 60, sc = (d < 0.12 ? back(d / 0.12) : 1) * (1 + 0.08 * d) * (word.length > 5 ? 0.8 : 1);
  screen(); ctx.save(); ctx.globalAlpha = 1 - ramp(d, 0.4, 0.55); ctx.translate(x, y); ctx.rotate(-0.15); ctx.scale(sc, sc);
  ctx.beginPath(); for (let k = 0; k < 28; k++) { const r = k % 2 ? 120 : 200 + 20 * Math.sin(k * 7.3), an = k / 28 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r * (word.length > 5 ? 1.5 : 1.15), Math.sin(an) * r * 0.8); } ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#1a0f10"; ctx.lineWidth = 14; ctx.lineJoin = "round"; ctx.stroke(); ctx.fill();
  ctx.font = "900 118px Nunito"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 18; ctx.strokeText(word, 0, 6); ctx.fillStyle = col; ctx.fillText(word, 0, 6); ctx.restore(); }
