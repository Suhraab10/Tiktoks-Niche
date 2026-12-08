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
// ===== Video 32: Geld plötzlich nichts wert – Welten, Requisiten, HUD (2D, Ich-Perspektive) =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const view = (x, y, z, shake = 0) => { setCam(x, y, z, 0, shake); applyCam(); };
const SK = "#f0c8a6", SLEEVE = "#5b6f8f", ARM = { sleeve: SLEEVE, skin: SK };
const ARM23 = { sleeve: "#6a5a4a", skin: SK };
CAST.kass = { skin: "#f4d0b4", hair: "#8a4a2a", style: "bun", top: "#c84b5a", topStyle: "tee", pants: "#3a3a3a", shoes: "#2a2a2a", bw: 1.0, lash: true, lips: true, hw: 68 };
CAST.opa = { skin: "#efc6a6", hair: "#d9d6d0", style: "short", top: "#6a7a4a", topStyle: "sweater", pants: "#4a4a52", shoes: "#3a2a2a", bw: 1.15, glasses: true, stache: true, hw: 72 };
CAST.b23 = { skin: "#eec4a2", hair: "#4a3a2a", style: "chef", top: "#f2efe8", topStyle: "tee", pants: "#4a4a4a", shoes: "#2a2a2a", bw: 1.2, stache: true, hw: 74 };
const OLD = Array.from({ length: 8 }, (_, i) => ({ ...EXTRA[i], top: ["#5a4a3a", "#3a3a42", "#6a5a4a", "#4a4a3a", "#7a6a5a", "#3a3430", "#5a5048", "#6a6258"][i], topStyle: "coat", style: i % 3 === 2 ? "bun" : "cap", cap: ["#3a3430", "#4a4038", "#2a2a2a"][i % 3], pants: "#3a3430" }));

// ---------- Requisiten ----------
function note(x, y, s, rot, col = "#9ab89a") { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rect(-60, -30, 120, 60, col, { lw: 3 }); ell(0, 0, 18, 18, shade(col, 0.8), { lw: 2 }); line([[-48, -18], [-30, -18]], { lw: 2 }); line([[30, 18], [48, 18]], { lw: 2 }); ctx.restore(); }
function bundle(x, y, s, rot = 0, col = "#9ab89a") { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rect(-62, -40, 124, 52, shade(col, 0.85), { lw: 3.5 }); rect(-62, -52, 124, 22, col, { lw: 3.5 }); for (let k = 0; k < 4; k++) line([[-58, -30 + k * 10], [58, -30 + k * 10]], { lw: 1.6, stroke: "#3b1d1660" });
  rect(-12, -54, 24, 68, "#e8dcc0", { lw: 3 }); ctx.restore(); }
function bread(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ell(0, 0, 90, 46, "#c98a46", { lw: 5 }); for (let k = -1; k <= 1; k++) line([[k * 36 - 14, -26], [k * 36 + 14, 22]], { lw: 4, stroke: "#8a5428" }); flatEll(-20, -18, 40, 12, "#ffffff", 0.22); ctx.restore(); }
function eggs(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rect(-110, -10, 220, 60, "#b8a78e", { lw: 4 }); for (let k = 0; k < 5; k++) ell(-88 + k * 44, -14, 20, 26, k % 2 ? "#f4ecdc" : "#e8c8a0", { lw: 3.5 }); ctx.restore(); }
function cigs(x, y, s, rot = 0, open = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (open) for (let k = 0; k < 3; k++) { rect(-26 + k * 18, -112, 14, 40, "#f4f2ee", { lw: 2.5 }); rect(-26 + k * 18, -84, 14, 12, "#d9a35a", { lw: 0 }); }
  rect(-48, -80, 96, 140, "#f4f2ee", { lw: 4.5 }); rect(-48, -80, 96, 42, "#c8323a", { lw: 4.5 }); text("ZIG.", 0, 10, 30, { font: "Nunito", weight: "900", fill: "#c8323a" }); ctx.restore(); }
function carton(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rect(-150, -60, 300, 110, "#f4f2ee", { lw: 4.5 }); rect(-150, -60, 300, 34, "#c8323a", { lw: 4.5 }); text("10 × ZIG.", 0, 14, 34, { font: "Nunito", weight: "900", fill: "#c8323a" }); ctx.restore(); }
function bike(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const d of [-130, 130]) { ell(d, 0, 80, 80, null, { lw: 7 }); line([[d, 0], [d, 0]], { lw: 4 }); }
  line([[-130, 0], [-30, -110], [90, -110], [130, 0]], { lw: 8, stroke: "#2a6a9a" }); line([[-30, -110], [0, 0], [90, -110]], { lw: 8, stroke: "#2a6a9a" }); line([[-130, 0], [0, 0]], { lw: 7, stroke: "#2a6a9a" });
  line([[90, -110], [100, -160], [140, -165]], { lw: 7 }); rrect(-60, -140, 70, 18, 8, "#3a2a20", { lw: 4 }); ctx.restore(); }
function chicken(x, y, s, t, k) { const b = Math.sin(t * 6 + k * 2), pk = Math.max(0, Math.sin(t * 3 + k)) ** 8; ctx.save(); ctx.translate(x, y); ctx.scale(s * (k % 2 ? -1 : 1), s);
  line([[-10, 0], [-10, 30]], { lw: 4, stroke: "#d9902a" }); line([[12, 0], [12, 30]], { lw: 4, stroke: "#d9902a" });
  ell(0, -10, 50, 38, k % 3 ? "#f4efe4" : "#b8682e", { lw: 4 }); shape([[-40, -20], [-70, -60], [-48, -8]], k % 3 ? "#f4efe4" : "#b8682e", { lw: 4 });
  ctx.save(); ctx.translate(34, -40 + pk * 30 + b * 2); ell(0, 0, 20, 20, k % 3 ? "#f4efe4" : "#b8682e", { lw: 4 }); shape([[-6, -18], [0, -32], [8, -18]], "#d8323a", { lw: 3 }); shape([[16, -2], [32, 4], [16, 8]], "#f0b030", { lw: 3 }); ell(6, -4, 3.5, 3.5, "#1a0f10", { lw: 0 }); ctx.restore(); ctx.restore(); }

// ---------- Handy ----------
function phone(cx, cy, z, scr, t, rot = 0) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(z, z);
  rrect(-260, -520, 520, 1040, 60, "#15151b", { lw: 8 });
  ctx.save(); ctx.beginPath(); ctx.roundRect(-236, -496, 472, 992, 44); ctx.clip(); scr(t); ctx.restore();
  rrect(-60, -484, 120, 26, 13, "#000", { lw: 0 });
  ctx.restore();
}
const scrLock = (vib) => (t) => { const g = ctx.createLinearGradient(0, -500, 0, 500); g.addColorStop(0, "#3a5a8a"); g.addColorStop(1, "#c8786a"); ctx.fillStyle = g; ctx.fillRect(-240, -500, 480, 1000);
  text("07:14", 0, -300, 120, { font: "Nunito", weight: "900", fill: "#ffffff" }); text("Dienstag, 8. Dezember", 0, -210, 30, { font: "Nunito", weight: "900", fill: "#ffffffc0" });
  if (vib > 0) { ctx.save(); ctx.translate(0, -60 + (1 - eout(clamp(vib * 3))) * -80); ctx.globalAlpha = clamp(vib * 4); rrect(-215, -70, 430, 150, 28, "#f4f4f6", { lw: 0 }); rrect(-195, -48, 60, 60, 14, "#2a8a4a", { lw: 0 }); text("€", -165, -18, 40, { font: "Nunito", weight: "900", fill: "#fff" });
    text("MEINE BANK · jetzt", -120, -32, 24, { font: "Nunito", weight: "900", fill: "#6a6a72", align: "left" }); text("Neue Überweisung erhalten", -120, 6, 28, { font: "Nunito", weight: "900", fill: "#1a1a20", align: "left" }); text("Tippen zum Ansehen", -120, 42, 24, { font: "Nunito", weight: "900", fill: "#6a6a72", align: "left" }); ctx.restore(); } };
const scrBank = (amt, sub, o = {}) => (t) => { ctx.fillStyle = "#f2f4f6"; ctx.fillRect(-240, -500, 480, 1000); ctx.fillStyle = "#1f6a3e"; ctx.fillRect(-240, -500, 480, 300);
  text("MEINE BANK", 0, -400, 34, { font: "Nunito", weight: "900", fill: "#ffffffd0" }); text(o.head || "Kontostand", 0, -330, 30, { font: "Nunito", weight: "900", fill: "#ffffffb0" });
  const s = Math.min(72, 760 / Math.max(6, amt.length)); text(amt, 0, -255, s, { font: "Nunito", weight: "900", fill: o.strike ? "#ffb0a0" : "#ffffff" });
  if (o.strike) line([[-200, -255], [200, -255]], { lw: 8, stroke: "#ff3b30" });
  rrect(-210, -150, 420, 250, 26, "#ffffff", { lw: 0 });
  text("Eingang", -180, -105, 26, { font: "Nunito", weight: "900", fill: "#6a6a72", align: "left" }); text("+ 5.000.000.000,00 €", -180, -55, 38, { font: "Nunito", weight: "900", fill: "#1f8a4a", align: "left" });
  text("Verwendungszweck:", -180, 0, 24, { font: "Nunito", weight: "900", fill: "#6a6a72", align: "left" }); text(sub, -180, 40, 32, { font: "Nunito", weight: "900", fill: "#1a1a20", align: "left" });
  for (let k = 0; k < 3; k++) { rrect(-210, 140 + k * 110, 420, 90, 20, "#ffffff", { lw: 0 }); text(["Bäckerei Schmidt", "Supermarkt", "Miete"][k], -180, 185 + k * 110, 26, { font: "Nunito", weight: "900", fill: "#3a3a42", align: "left" }); text(["- 3,49 €", "- 42,10 €", "- 780,00 €"][k], 190, 185 + k * 110, 26, { font: "Nunito", weight: "900", fill: "#c8323a", align: "right" }); } };
function confetti(t, t0, a = 1) { if (t < t0) return; screen(); const u = t - t0; for (let k = 0; k < 70; k++) { const x = hash(k, 1, 31) * 1080 + Math.sin(u * 3 + k) * 40, y = -100 + (hash(k, 2, 31) * 600 + u * (500 + hash(k, 3, 31) * 600)); if (y > 2000) continue;
  ctx.save(); ctx.globalAlpha = a * (1 - ramp(u, 2.5, 3.2)); ctx.translate(x, y); ctx.rotate(u * 6 + k); ctx.fillStyle = ["#ffd21a", "#3ec97a", "#ff5a6a", "#5b8def", "#ffffff"][k % 5]; ctx.fillRect(-10, -5, 20, 10); ctx.restore(); } }
function rainNotes(t, t0, a = 1, n = 40) { if (t < t0) return; const u = t - t0; for (let k = 0; k < n; k++) { const x = -700 + hash(k, 1, 41) * 1400 + Math.sin(u * 1.6 + k) * 90, y = -2200 + ((hash(k, 2, 41) * 2600 + u * (380 + hash(k, 3, 41) * 260)) % 2900);
  ctx.save(); ctx.globalAlpha = a * clamp(u * 2); note(x, y, 1.1 + hash(k, 4, 41) * 0.6, Math.sin(u * 2.4 + k) * 0.8); ctx.restore(); } }

// ---------- Welten ----------
// Küche: Wand + Fenster + Uhr, Tisch (Ich-Perspektive nach unten)
function bgKitchen(t, o = {}) {
  ctx.fillStyle = "#e9dcc0"; ctx.fillRect(-3000, -3000, 6000, 3100);
  for (let x = -1500; x < 1500; x += 110) for (let y = -760; y < 0; y += 110) rect(x + ((y / 110) % 2 ? 55 : 0), y, 110, 110, "#f4efe4", { lw: 2.5, wob: 1 });
  windowBox(-520, -1650, 640, 760, "#b9d4e2", "#f4efe4"); flat([[-500, -1050], [100, -1050], [100, -900], [-500, -900]], "#7a9a6a", 0.6);
  for (let k = 0; k < 3; k++) rect(-480 + k * 200, -1240 - k * 40, 150, 340 + k * 40, ["#d0a24a", "#c45a4a", "#6a7fb0"][k], { lw: 4, alpha: 0.7 });
  rect(-560, -1680, 720, 60, "#c45a4a", { lw: 5 });
  // Uhr
  const cx = 480, cy = -1300; ell(cx, cy, 150, 150, "#f4f2ee", { lw: 7 }); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; line([[cx + Math.sin(a) * 120, cy - Math.cos(a) * 120], [cx + Math.sin(a) * 135, cy - Math.cos(a) * 135]], { lw: 4 }); }
  const hr = (o.hour ?? 7.23), ah = hr / 12 * Math.PI * 2, am = (hr % 1) * Math.PI * 2;
  line([[cx, cy], [cx + Math.sin(ah) * 70, cy - Math.cos(ah) * 70]], { lw: 9 }); line([[cx, cy], [cx + Math.sin(am) * 110, cy - Math.cos(am) * 110]], { lw: 6 });
  // Regal mit Pflanze
  rect(250, -800, 500, 30, "#9a6a4a", { lw: 5 }); rrect(300, -940, 120, 140, 14, "#c86a4a", { lw: 5 }); for (let k = 0; k < 5; k++) ell(360 + (k - 2) * 30, -980 - (k % 2) * 30, 26, 46, "#6a9a5a", { lw: 4, rot: (k - 2) * 0.4 });
  // Tisch
  shape([[-1400, 1600], [-900, 0], [900, 0], [1400, 1600]], "#c8945a", { lw: 7 }); for (let k = 0; k < 6; k++) line([[-700 + k * 280, 0], [-1100 + k * 440, 1600]], { lw: 3, stroke: "#8a5a3040" });
  rect(-1400, -14, 2800, 20, "#a8744a", { lw: 0 });
  // Teller + Brötchen, Tasse
  ell(-260, 560, 300, 120, "#f4f2ee", { lw: 6 }); ell(-260, 550, 220, 80, "#e8e4da", { lw: 3 });
  if (!o.noBread) { ell(-300, 520, 110, 64, "#d9a05a", { lw: 5 }); line([[-370, 500], [-230, 500]], { lw: 4, stroke: "#9a6030" }); ell(-140, 560, 70, 34, "#e8c060", { lw: 4 }); }
  ell(330, 330, 120, 46, "#f4f2ee", { lw: 6 }); rect(210, 200, 240, 140, "#e85a4a", { lw: 6 }); ell(330, 200, 120, 34, "#5a3a22", { lw: 5 }); ell(470, 260, 40, 50, null, { lw: 10 });
  for (let q = 0; q < 4; q++) { const u = ((t * 0.5 + q / 4) % 1); flatEll(300 + q * 20 + Math.sin(t * 2 + q) * 30, 150 - u * 380, 34 + u * 40, 34 + u * 40, "#ffffff", 0.45 * (1 - u)); }
}
// Straße von oben aus dem Fenster gesehen, mit jubelnden Nachbarn
function cheerPose(c, t, k, on) { const j = on ? Math.abs(Math.sin(t * 7 + k)) : 0; c.hop = j * 30; c.armL = { a: on ? -2.7 + Math.sin(t * 7 + k) * 0.2 : -0.12, b: 0.3, h: "fist" }; c.armR = { a: on ? 2.5 : 0.12, b: on ? -0.2 : -0.08, h: "open" }; c.mo = on ? 0.8 : 0; c.smile = on ? 1 : 0.25; c.look = [0, -0.6]; return c; }
function neighbors(t, on, phones) {
  const P = [[-620, 260, 0], [-330, 330, 1], [-40, 250, 2], [260, 340, 3], [560, 270, 4], [840, 330, 5], [-880, 330, 6], [120, 470, 7], [-470, 480, 8], [450, 480, 9]];
  P.sort((a, b) => a[1] - b[1]);
  for (const [x, y, k] of P) { const ok = on > hash(k, 3, 9) * 0.9; const c = cheerPose(pose({ x, y, s: 0.95, turn: hash(k, 1, 9) > 0.5 ? 0.3 : -0.3, blinkSeed: k }), t, k, ok); idle(c, t, k); drawChar(c, EXTRA[k % EXTRA.length]);
    if (phones > hash(k, 4, 9) * 0.8) { const px = x + 120 * 0.95, py = y - 600 + (ok ? -c.hop : 0); ctx.save(); ctx.translate(px, py - 120); ctx.globalAlpha = clamp((phones - hash(k, 4, 9) * 0.8) * 4); rrect(-150, -46, 300, 92, 22, "#ffffff", { lw: 4 }); text("+5 Mrd. €", 0, 2, 44, { font: "Nunito", weight: "900", fill: "#1f8a4a" }); ctx.restore(); } }
}
function windowFrame(t) { screen(); const f = "#f4efe4";
  rect(-20, -20, 1120, 250, f, { lw: 7 }); rect(-20, 1600, 1120, 360, "#e6dcc8", { lw: 7 }); rect(-20, -20, 120, 1960, f, { lw: 7 }); rect(980, -20, 120, 1960, f, { lw: 7 }); rect(500, 230, 80, 1370, f, { lw: 6 });
  shape([[90, 230], [300, 230], [230, 1000], [140, 1600], [90, 1600]], "#c45a4a", { lw: 6 }); shape([[990, 230], [780, 230], [850, 1000], [940, 1600], [990, 1600]], "#c45a4a", { lw: 6 });
  rrect(700, 1450, 170, 170, 16, "#c86a4a", { lw: 5 }); for (let k = 0; k < 6; k++) ell(785 + (k - 2.5) * 28, 1400 - (k % 2) * 40, 22, 50, "#6a9a5a", { lw: 4, rot: (k - 2.5) * 0.35 }); }
// Bäckerei (heute oder 1923)
function bgBakery(t, o = {}) {
  const old = !!o.old; ctx.fillStyle = old ? "#d8c8a8" : "#f2e2c4"; ctx.fillRect(-3000, -3000, 6000, 3100);
  if (old) for (let y = -2400; y < 0; y += 90) line([[-1500, y], [1500, y]], { lw: 2.5, stroke: "#3b1d1630" });
  // Regale
  for (let r = 0; r < 3; r++) { const y = -1500 + r * 300; rect(-760, y + 200, 1520, 30, "#9a6a4a", { lw: 5 }); const n = o.loaves ?? 8; for (let k = 0; k < 8; k++) if (k < n) bread(-640 + k * 180, y + 160, 0.85, (k % 3 - 1) * 0.06); }
  // Preistafel
  const bx = 0, by = -1880; rect(bx - 380, by - 150, 760, 300, old ? "#2a2420" : "#26302a", { lw: 8 }); rect(bx - 396, by - 166, 792, 332, null, { lw: 10, stroke: "#9a6a4a" });
  text(old ? "1 Brot" : "BROT", bx, by - 80, 58, { fill: "#f4efe4" });
  const pr = o.price || "3,49 €", ps = Math.min(110, 1300 / Math.max(5, pr.length)); text(pr, bx, by + 40, ps, { fill: "#ffe14a", rot: (o.wob || 0) * Math.sin(t * 9) * 0.02 });
  // Theke
  rect(-1200, -420, 2400, 420, old ? "#7a5a3a" : "#c87a4a", { lw: 7 }); rect(-1200, -440, 2400, 40, old ? "#5a4028" : "#f4efe4", { lw: 6 });
  if (!old) { rect(-700, -720, 1400, 280, "#cfe4ea", { lw: 6, alpha: 0.6 }); for (let k = 0; k < 6; k++) ell(-560 + k * 220, -500, 70, 40, ["#e8b05a", "#c98a46", "#f0d080", "#b8682e"][k % 4], { lw: 4 }); }
  else { rect(560, -640, 300, 220, "#4a4038", { lw: 6 }); text("KASSE", 710, -530, 48, { fill: "#d8c8a8" }); }
}
// Fabrik-Lohnkasse 1923
function bgPay(t) { ctx.fillStyle = "#a86a4a"; ctx.fillRect(-3000, -3000, 6000, 3100); for (let y = -2600; y < 0; y += 70) for (let x = -1600; x < 1600; x += 160) rect(x + ((y / 70) % 2 ? 80 : 0), y, 160, 70, "#b8785a", { lw: 2.5, wob: 1 });
  rect(-560, -1500, 1120, 900, "#3a2a20", { lw: 8 }); rect(-500, -1440, 1000, 780, "#d8c8a0", { lw: 5 }); rect(-640, -1700, 1280, 150, "#2a2420", { lw: 6 }); text("LOHNKASSE", 0, -1625, 90, { fill: "#f4e8c8" });
  for (let k = 0; k < 6; k++) bundle(-380 + k * 150, -760, 1.1, 0); for (let k = 0; k < 5; k++) bundle(-300 + k * 150, -830, 1.1, 0);
  rect(-640, -620, 1280, 90, "#5a4028", { lw: 6 }); ground("#7a6a5a", 0); }
// Gasse 1923: Kopfsteinpflaster, alte Häuser
function bgOld(t, o = {}) { sky("#cfc4ae", "#e8dcc4", -2600, -600); const W0 = 470;
  for (let i = -7; i <= 7; i++) { const h = 1350 + (hash(i, 1, 23) * 400) | 0, x = i * W0 - W0 / 2, col = ["#b8a488", "#a89a84", "#c4b090", "#9a8a74"][(i + 20) % 4];
    if (o.ruin && hash(i, 5, 23) < 0.6) { const r = h * (0.45 + hash(i, 6, 23) * 0.3); shape([[x, 0], [x, -r], [x + W0 * 0.3, -r - 120], [x + W0 * 0.45, -r + 60], [x + W0 * 0.7, -r - 200], [x + W0 - 6, -r + 30], [x + W0 - 6, 0]], shade(col, 0.85), { lw: 6 }); for (let k = 0; k < 3; k++) windowBox(x + 60 + k * 120, -r + 150, 70, 110, "#2a2420", shade(col, 0.7)); continue; }
    rect(x, -h, W0 - 6, h, col, { lw: 6 }); shape([[x - 20, -h], [x + W0 / 2, -h - 120], [x + W0 + 14, -h]], "#6a4a3a", { lw: 6 });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) windowBox(x + 60 + c * 200, -h + 140 + r * 260, 130, 170, "#7a8a8a", "#e8dcc0");
    rect(x + 40, -340, W0 - 86, 340, shade(col, 0.8), { lw: 5 }); if (o.signs?.[i]) { rect(x + 60, -430, W0 - 126, 76, "#2a2420", { lw: 5 }); text(o.signs[i], x + W0 / 2 - 3, -392, 46, { fill: "#e8dcc0" }); } }
  ground("#8a8070", 0); for (let r = 0; r < 14; r++) for (let k = -30; k < 30; k++) { const y = 30 + r * r * 8, x = k * (60 + r * 12) + (r % 2) * 30; ell(x, y, 24 + r * 5, 10 + r * 2, "#9a9080", { lw: 2.5, wob: 1 }); }
  for (let i = -5; i <= 5; i += 2) { const x = i * 470; rect(x - 10, -640, 20, 640, "#2a2a2a", { lw: 4 }); shape([[x - 50, -640], [x + 50, -640], [x + 30, -720], [x - 30, -720]], "#3a3a3a", { lw: 4 }); flatEll(x, -680, 26, 30, "#f6e0a0", 0.8); }
}
function wheelbarrow(t, shake) { screen(); const b = Math.sin(t * 9) * 8 * shake;
  shape([[160, 1500 + b], [920, 1500 + b], [1010, 1120 + b], [70, 1120 + b]], "#6a5a48", { lw: 8 });
  for (let r = 0; r < 4; r++) for (let k = 0; k < 6 - (r % 2); k++) bundle(200 + k * 140 + (r % 2) * 70 + hash(r, k, 3) * 20, 1170 - r * 60 + b, 1.25, (hash(r, k, 4) - 0.5) * 0.3);
  ell(540, 1080 + b, 70, 70, "#3a3a3a", { lw: 7 }); tube([[60, 2100], [250, 1480 + b]], 50, 40, "#7a5a3a", { lw: 7 }); tube([[1020, 2100], [830, 1480 + b]], 50, 40, "#7a5a3a", { lw: 7 }); }
// Kachelofen mit Feuer
function bgStove(t) { ctx.fillStyle = "#c8b490"; ctx.fillRect(-3000, -3000, 6000, 3100); ground("#7a5a3a", 0);
  rect(-520, -1700, 1040, 1700, "#3a5a5a", { lw: 8 }); for (let y = -1640; y < 0; y += 140) for (let x = -500; x < 500; x += 140) rect(x, y, 130, 130, "#4a6a6a", { lw: 3, wob: 1 });
  rect(-260, -760, 520, 420, "#1a1414", { lw: 8 }); const f = 1 + 0.2 * Math.sin(t * 13);
  for (const [col, w, h] of [["#ff5a1f", 220, 300], ["#ffb020", 150, 210], ["#fff2a0", 70, 110]]) shape([[-w, -350], [-w * 0.5, -350 - h * 0.6 * f], [0, -350 - h * f], [w * 0.5, -350 - h * 0.55 * f], [w, -350]], col, { lw: col === "#ff5a1f" ? 4 : 0 });
  for (let k = 0; k < 4; k++) note(-150 + k * 100, -380, 0.9, (k - 1.5) * 0.4, "#8aa88a");
  flatEll(0, -560, 420, 320, "#ffb040", 0.18 + 0.05 * Math.sin(t * 11)); }
// Supermarkt-Kasse
function bgCheckout(t, o = {}) { bgShop({}); rect(-1500, -900, 3000, 900, "#3a3a42", { lw: 0, alpha: 0 });
  rect(-1300, -520, 2600, 520, "#5a6a7a", { lw: 7 }); rect(-1300, -560, 2600, 60, "#2a2a30", { lw: 6 }); for (let k = 0; k < 16; k++) line([[-1300 + ((k * 170 + t * 120) % 2600), -556], [-1300 + ((k * 170 + t * 120) % 2600), -506]], { lw: 3, stroke: "#5a5a60" });
  rect(420, -900, 360, 340, "#d8d8dc", { lw: 6 }); rect(450, -870, 300, 150, "#1a2a1a", { lw: 5 }); text(o.reg || "0,00 €", 600, -795, 54, { font: "Nunito", weight: "900", fill: "#7aff8a" }); }
function kassierin(t, x, y, s, o = {}) { const tk = talk("K", t), c = pose({ x, y, s, look: [0, 0.15], mo: tk, brow: o.brow ?? 0.4, smile: o.smile ?? -0.15, open: 0.85, blinkSeed: 3 }); idle(c, t, 3);
  if (o.shake) c.tilt += Math.sin(t * 9) * 0.12 * o.shake; if (o.point) { c.armR = { a: 1.4, b: 0.2, h: "point" }; } drawChar(c, CAST.kass); }
// Markt mit Tauschständen
function stall(x, y, kind, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rect(-280, -260, 560, 260, "#9a6a4a", { lw: 6 }); rect(-300, -290, 600, 40, "#c8945a", { lw: 6 });
  line([[-280, -290], [-280, -700]], { lw: 8 }); line([[280, -290], [280, -700]], { lw: 8 }); shape([[-330, -700], [330, -700], [300, -620], [-300, -620]], ["#c45a4a", "#5a8a7a", "#d0a24a"][kind % 3], { lw: 6 });
  if (kind === 0) for (let k = 0; k < 2; k++) eggs(-120 + k * 240, -300, 0.9); else if (kind === 1) for (let k = 0; k < 3; k++) bread(-180 + k * 180, -320, 0.8); else { for (let k = 0; k < 4; k++) cigs(-180 + k * 120, -300, 0.7); }
  rrect(-170, -580, 340, 80, 10, "#f4ecdc", { lw: 5 }); text(kind === 2 ? "ZIGARETTEN" : "TAUSCHE", 0, -540, 48, { fill: "#3b1d16" }); ctx.restore(); }
function market(t, o = {}) { bgStreet({ signs: o.signs }); stall(-760, 250, 0); stall(0, 240, 1); stall(760, 250, 2);
  const P = [[-420, 520, 1], [380, 540, 4], [-1050, 560, 9], [1050, 530, 11]]; for (const [x, y, k] of P) { const c = pose({ x, y, s: 1, turn: x > 0 ? -0.4 : 0.4, blinkSeed: k }); walkPose(c, t + k, 0.0, 0); idle(c, t, k); c.armR = { a: 0.9, b: 0.4, h: "fist" }; drawChar(c, EXTRA[k % EXTRA.length]); } }
// Garten mit Hühnern und Rentner
function garden(t, o = {}) { sky("#a8cde0", "#eef0dc", -2600, -400); cloud(-400, -1500, 1.2); cloud(600, -1700, 1);
  rect(-2000, -900, 4000, 900, "#c4a888", { lw: 0 }); for (let i = -3; i <= 3; i++) { const x = i * 620; shape([[x - 260, 0], [x - 260, -700], [x, -940], [x + 260, -700], [x + 260, 0]], ["#e8c8a0", "#d8b8c8", "#c8d8b8", "#e8dcc0"][(i + 9) % 4], { lw: 6 }); windowBox(x - 160, -620, 120, 150); windowBox(x + 40, -620, 120, 150); rect(x - 60, -260, 120, 260, "#7a5a3a", { lw: 5 }); }
  ground("#8ab85a", 0); for (let k = 0; k < 60; k++) line([[hash(k, 1, 5) * 3000 - 1500, 40 + hash(k, 2, 5) * 900], [hash(k, 1, 5) * 3000 - 1490, 10 + hash(k, 2, 5) * 900]], { lw: 3, stroke: "#5a8a3a" });
  // Stall
  rect(500, -520, 520, 520, "#b86a4a", { lw: 6 }); shape([[460, -520], [760, -760], [1060, -520]], "#7a4a3a", { lw: 6 }); rect(680, -260, 160, 260, "#3a2a20", { lw: 5 }); text("EIER", 760, -400, 60, { fill: "#f4efe4" });
  for (let k = 0; k < 7; k++) chicken(-600 + k * 160 + Math.sin(t * 0.8 + k) * 40, 150 + (k % 3) * 110, 1.1, t, k);
  const c = pose({ x: -80, y: 120, s: 1.15, turn: 0, smile: 0.9, mo: 0, look: [0.4, 0.1], blinkSeed: 5 }); idle(c, t, 5); c.armR = { a: 0.9, b: 0.6, h: "open" }; c.armL = { a: -0.5, b: -0.4, h: "fist" }; drawChar(c, CAST.opa);
  rrect(-760, -250, 420, 150, 12, "#f4ecdc", { lw: 6 }); text("EIER – NUR", -550, -200, 46, { fill: "#3b1d16" }); text("GEGEN TAUSCH!", -550, -145, 46, { fill: "#c8323a" }); line([[-550, -100], [-550, 200]], { lw: 10, stroke: "#7a5a3a" }); }
function fence(t) { screen(); for (let k = 0; k < 9; k++) { const x = 20 + k * 132; shape([[x, 1960], [x, 1640], [x + 50, 1580], [x + 100, 1640], [x + 100, 1960]], "#f4efe4", { lw: 6 }); } rect(-20, 1700, 1120, 50, "#e6e0d4", { lw: 6 }); rect(-20, 1850, 1120, 50, "#e6e0d4", { lw: 6 }); }
// Schlange vor dem Zaun (Leute mit Geldbündeln)
function queue(t, a) { for (let k = 0; k < 5; k++) { const x = 1300 + k * 230, c = pose({ x, y: 380, s: 1.05, turn: -0.5, blinkSeed: k + 20, brow: 0.6, smile: -0.2 }); idle(c, t, k); drawChar(c, EXTRA[(k + 3) % EXTRA.length]); bundle(x - 30, 380 - 300, 1.0, -0.2); } }

// ---------- HUD ----------
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(420, val.length * 48 + 110, lab.length * 21 + 80); rrect(-w / 2, -95, w, 190, 30, "#14080aE0", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 88, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const euro = (n) => fmt(n) + " €";
function hud(t) {
  if (t < T.s1 + 0.3 || t > T.s16 - 0.1) return;
  if (t < T.s4) { const v = t < T.fuenf ? 1243 : 1243 + 5e9 * eout(ramp(t, T.fuenf, T.fuenf + 1.2)); hudBox("KONTOSTAND", euro(v), t > T.fuenf ? "#5dff8a" : "#ffffff", pop(t, T.fuenf, 0.25)); }
  else if (t < T.s5 - 0.1) { const v = t < T.nachbarin ? 1 : t < T.jeder ? lerp(2, 412, ramp(t, T.nachbarin, T.jeder)) : 412 + 83e6 * eout(ramp(t, T.jeder, T.jeder + 1.4)); hudBox("MILLIARDÄRE IN DEUTSCHLAND", fmt(v), "#ffe14a", pop(t, T.jeder, 0.25)); }
  else if (t > T.s6 && t < T.s8 - 0.1) { const p = brotPreis(t); hudBox("BROTPREIS", p.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €", p > 100 ? "#ff5a4a" : "#ffe14a");
    if (t < T.s7) { screen(); ctx.save(); ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 14); text("⏩ ZEITRAFFER ⏩", 540, 368, 38, { font: "Nunito", weight: "900", fill: "#ffffff", stroke: "#000", sw: 8 }); ctx.restore(); } }
  else if (t > T.s8 + 0.3 && t < T.s9 - 0.1) { const u = Math.pow(ramp(t, T.s8 + 0.3, T.mrd + 0.3), 3), v = Math.pow(10, lerp(0, 11.3, u)); hudBox("BROTPREIS · NOV. 1923", (v > 1e9 ? fmt(v / 1e9) + " MRD." : fmt(v)) + " MARK", "#ff5a4a"); }
  else if (t > T.s11 + 0.3 && t < T.s12 - 0.1) { const lost = t > T.nehmen; hudBox(lost ? "KAUFKRAFT" : "KONTOSTAND", lost ? "0 €" : euro(5000001243), lost ? "#ff5a4a" : "#5dff8a", pop(t, T.nehmen, 0.25)); }
  else if (t > T.s14 && t < T.s15 - 0.1) hudBox("NEUER WECHSELKURS", t < T.stange ? "3 🚬 = 1 🍞" : "200 🚬 = 1 🚲", "#ffe14a", pop(t, t < T.stange ? T.s14 : T.stange, 0.25));
  factCard(t);
}
function brotPreis(t) { const u = ramp(t, T.s6 + 0.2, T.s8 - 0.2); return 3.49 * Math.pow(25000 / 3.49, Math.pow(u, 1.6)); }
// Nur zwei „Wusstest du?“-Karten (Bild soll ruhig bleiben)
const FACTS = () => [[T.loehne + 0.2, T.s10 - 0.1, "💵", "Im November 1923 kostete ein", "US-Dollar 4,2 Billionen Mark."], [T.heizen - 0.6, T.s11 - 0.1, "🪙", "Die Rettung kam mit der Rentenmark:", "1 Billion Mark = 1 Rentenmark."]];
function factCard(t) { for (const [a, b, ic, l1, l2] of FACTS()) { if (t < a || t > b) continue; const u = back(clamp((t - a) / 0.3)), o = 1 - ramp(t, b - 0.25, b); screen(); ctx.save(); ctx.globalAlpha = o; ctx.translate(540, 1470); ctx.scale(u, u);
  rrect(-490, -95, 980, 190, 34, "#14080aE6", { lw: 6 }); rrect(-490, -150, 360, 64, 22, "#ffd21a", { lw: 5 }); text("WUSSTEST DU?", -310, -117, 36, { font: "Nunito", weight: "900", fill: "#1a0f10" });
  ctx.font = '72px "Noto Color Emoji"'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ic, -400, 8); text(l1, 50, -30, 38, { font: "Nunito", weight: "900", fill: "#ffffff" }); text(l2, 50, 34, 38, { font: "Nunito", weight: "900", fill: "#9fd8ff" }); ctx.restore(); } }
// ===== Shots Video 32: Was passiert, wenn Geld plötzlich nichts mehr wert ist? (fast nur Ich-Perspektive) =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, WHITE = 0, SEPIA = 0, DARK = 0;
// Kamerafahrt zwischen Keyframes [t, x, y, z]
function head(t, K, shake = 0) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0;
  view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u), shake); }
const holdNote = (x, y, k = 0) => bundle(x, y, 1.6, -0.25 + k * 0.5);

// --- Hook (Flash-Forward): Schubkarre voller Geld 1923, dann Kasse heute ---
S(0, 1.45, (t, lt) => { SEPIA = 1; head(t, [[0, -200, -620, 0.62], [1.45, 160, -620, 0.66]], 0.4); bgOld(t, { signs: { "-1": "KOLONIALWAREN", "1": "BÄCKEREI" } });
  for (let k = 0; k < 4; k++) { const c = pose({ x: -700 + k * 420 + lt * 60, y: 250 + (k % 2) * 80, s: 0.9, turn: k % 2 ? 1 : -1, blinkSeed: k }); walkPose(c, t + k, 0.8); drawChar(c, OLD[k]); }
  wheelbarrow(t, 1); povArm(-1, 210, 1560 + Math.sin(t * 9) * 8, "fist", ARM23); povArm(1, 870, 1560 + Math.sin(t * 9) * 8, "fist", ARM23); });
S(1.45, T.s1, (t, lt) => { head(t, [[1.45, 0, -650, 0.9], [T.s1, 0, -650, 0.95]]); bgCheckout(t, { reg: "3,49 €" }); kassierin(t, -120, 0, 1.5, { shake: 1, brow: 0.8 });
  screen(); phone(700, 1380, 0.62, scrBank("5.000.000.000 €", "Geschenk 🎁"), t, 0.12); povArm(1, 790, 1660, "fist", ARM);
  comic("✖", 330, 1100, 260, -0.1, pop(t, 1.9, 0.2), "#ff3b30"); });

// --- Küche: Frühstück, Handy vibriert ---
S(T.s1, T.s2, (t, lt) => { head(t, [[T.s1, 0, -1250, 1.0], [T.morgen + 0.2, 0, -1150, 1.0], [T.fruehst + 0.1, 0, 120, 0.95], [T.s2, 60, 180, 1.0]]);
  bgKitchen(t, { hour: 7.23 }); const vib = t > T.vibr ? t - T.vibr : 0, j = vib > 0 && vib < 1.6 ? Math.sin(t * 70) * 6 : 0;
  ctx.save(); ctx.translate(380 + j, 760); ctx.rotate(-0.35); ctx.scale(1, 0.6); phone(0, 0, 0.42, scrLock(vib), t); ctx.restore();
  if (vib > 0 && vib < 1.6) for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 2; k++) line([[380 + s * (150 + k * 30), 700 - k * 30], [380 + s * (175 + k * 30), 640 - k * 30]], { lw: 6, stroke: "#3b1d16" });
  screen(); povArm(-1, 190, 1800, "open", ARM); povArm(1, 900, 1820, "open", ARM); });
// --- Handy hoch: Überweisung ---
S(T.s2, T.s4, (t, lt) => { head(t, [[T.s2, 60, 180, 1.0], [T.s4, 40, 160, 1.05]], 0); bgKitchen(t, { hour: 7.25 }); screen(); ctx.fillStyle = "rgba(20,12,10,0.25)"; ctx.fillRect(0, 0, W, H);
  const up = eout(ramp(t, T.s2, T.s2 + 0.5)), lo = eout(ramp(t, T.s3 + 0.3, T.s3 + 0.9)), cx = 560, cy = lerp(1900, 1000, up) + lo * 120 + Math.sin(t * 1.7) * 6;
  const scr = t < T.ueber + 0.35 ? scrLock(1) : scrBank(t < T.fuenf ? "1.243,17 €" : "5.000.001.243,17 €", t < T.zweck ? "…" : "Geschenk 🎁");
  phone(cx, cy, lerp(0.8, 1.15, up) - lo * 0.1, scr, t, 0.03); povArm(1, cx + 250, cy + 640, "open", ARM);
  if (t > T.geschenk) comic("🎁", 820, 640, 150, 0.15, pop(t, T.geschenk));
  if (t > T.s3) { const f = eout(ramp(t, T.reich - 0.2, T.reich + 0.2)); povArm(-1, 230, lerp(2300, 1300, f) + Math.sin(t * 12) * 20 * f, "fist", ARM); confetti(t, T.reich - 0.1); }
  if (t > T.zehn - 0.1) { screen(); comic("⏱ 10 SEK.", 540, 520, 96, -0.05, pop(t, T.zehn - 0.1), "#ffffff"); } });
// --- Am Fenster: die ganze Straße jubelt ---
S(T.s4, T.s5, (t, lt) => { head(t, [[T.s4, -250, -330, 0.92], [T.nachbarin, 200, -330, 0.98], [T.jeder, 0, -300, 0.86], [T.s5, 0, -300, 0.9]]);
  bgStreet({ signs: { 0: "BÄCKEREI", 2: "APOTHEKE", "-2": "KIOSK" } }); neighbors(t, ramp(t, T.draussen, T.strasse + 0.6), ramp(t, T.jeder, T.jeder + 1.2));
  windowFrame(t); povArm(-1, 260, 1760, "open", ARM); });
// --- Straße: Geld regnet, Brot bleibt gleich ---
S(T.s5, T.s6, (t, lt) => { head(t, [[T.s5, 0, -520, 0.8], [T.geld5, 0, -700, 0.72], [T.brot5 - 0.2, 0, -700, 0.75], [T.brot5 + 0.4, -60, -230, 1.6], [T.s6, -60, -220, 1.7]]);
  bgStreet({ signs: { 0: "BÄCKEREI", 2: "APOTHEKE", "-2": "KIOSK" } }); for (let k = 0; k < 3; k++) bread(-120 + k * 80, -110, 0.35, 0);
  for (let k = 0; k < 6; k++) { const c = pose({ x: 420 + k * 150, y: 200 + k * 30, s: 0.9, turn: -0.6, blinkSeed: k, look: [0, -0.4] }); idle(c, t, k); c.armL = { a: -0.6, b: -0.9, h: "open" }; drawChar(c, EXTRA[(k + 5) % EXTRA.length]); }
  rainNotes(t, T.geld5 - 0.3, 1 - ramp(t, T.brot5, T.brot5 + 0.3));
  if (t > T.brot5) { screen(); comic("NUR 3 BROTE", 540, 560, 90, -0.04, pop(t, T.brot5 + 0.2), "#ffe14a"); }
  if (t < T.brot5) povHands(t, { mode: "walk", speed: 0.8, ...ARM }); });
// --- Bäckerei: Preise steigen (Zeitraffer) ---
const priceStr = (p) => p.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €";
S(T.s6, T.s8, (t, lt) => { const K = [[T.s6, 0, -1400, 0.82], [T.preise - 0.3, 0, -1420, 0.85], [T.preise, 0, -1650, 1.25], [T.bisschen + 0.2, 0, -1680, 1.3], [T.stunde - 0.3, 0, -1400, 0.8], [T.hyper, 0, -1300, 0.9], [T.deutsch, 0, -1800, 1.5], [T.s8, 0, -1880, 2.4]];
  head(t, K, t > T.hyper ? 0.6 : 0); bgBakery(t, { price: priceStr(brotPreis(t)), loaves: Math.round(lerp(8, 1, ramp(t, T.s6, T.s7))), wob: t > T.stunde ? 1 : 0 });
  const c = pose({ x: 380, y: -300, s: 1.05, turn: -0.3, smile: -0.1, brow: 0.5, blinkSeed: 7 }); idle(c, t, 7); c.armR = { a: -2.4 + Math.sin(t * 8) * 0.25, b: -0.5, h: "fist" }; c.look = [-0.6, -0.5]; drawChar(c, CAST.baecker);
  screen(); povArm(-1, 200, 1760, "open", ARM); holdNote(200, 1700); povArm(1, 880, 1780, "open", ARM);
  if (t > T.hyper) comic("HYPERINFLATION", 540, 700, 112, -0.05, pop(t, T.hyper) * (1 - ramp(t, T.deutsch, T.deutsch + 0.3)), "#ff5a4a");
  SEPIA = ramp(t, T.deutsch, T.s8 - 0.1); if (t > T.s8 - 0.35) WHITE = 0.6 * ramp(t, T.s8 - 0.35, T.s8); });
// --- Berlin 1923: Bäckerei ---
S(T.s8, T.s9, (t, lt) => { SEPIA = 1; head(t, [[T.s8, 0, -1450, 0.95], [T.brot8 - 0.3, 0, -1480, 0.95], [T.mrd, 0, -1850, 1.35], [T.s9, 0, -1830, 1.4]]);
  const u = Math.pow(ramp(t, T.s8 + 0.3, T.mrd + 0.3), 3), v = Math.pow(10, lerp(0, 11.3, u)); bgBakery(t, { old: true, loaves: 3, price: fmt(v) + " Mark" });
  const c = pose({ x: 0, y: -300, s: 1.05, turn: 0.1, smile: 0, blinkSeed: 9, look: [0.3, 0.2] }); idle(c, t, 9); drawChar(c, CAST.b23);
  screen(); povArm(-1, 260, 1700, "open", ARM23); for (let k = 0; k < 3; k++) bundle(250, 1640 - k * 50, 1.7, -0.2); povArm(1, 840, 1700, "open", ARM23); for (let k = 0; k < 3; k++) bundle(840, 1640 - k * 50, 1.7, 0.2);
  WHITE = Math.max(WHITE, 0.6 * (1 - clamp(lt / 0.3))); });
// --- Lohnkasse, dann rennen ---
S(T.s9, T.rennen - 0.15, (t, lt) => { SEPIA = 1; head(t, [[T.s9, 0, -1050, 0.9], [T.rennen, 0, -1000, 0.95]]); bgPay(t);
  const c = pose({ x: 0, y: -620, s: 1.0, blinkSeed: 11, smile: -0.1 }); idle(c, t, 11); c.armL = { a: -1.0, b: -0.3, h: "open" }; c.armR = { a: 1.0, b: 0.3, h: "open" }; drawChar(c, OLD[2]);
  const g1 = eout(ramp(t, T.loehne, T.loehne + 0.5)), g2 = eout(ramp(t, T.zweimal + 0.3, T.zweimal + 0.8)); screen();
  povArm(-1, 330, lerp(2200, 1450, g1), "open", ARM23); bundle(330, lerp(2200, 1400, g1), 1.8, -0.1);
  povArm(1, 760, lerp(2200, 1450, g2), "open", ARM23); bundle(760, lerp(2200, 1400, g2), 1.8, 0.1);
  if (t > T.zweimal) comic("2× AM TAG", 540, 560, 104, -0.05, pop(t, T.zweimal), "#ffe14a"); });
S(T.rennen - 0.15, T.s10, (t, lt) => { SEPIA = 1; view(-400 + lt * 900, -560, 0.7, 1.4); bgOld(t, { signs: { "0": "KOLONIALWAREN", "2": "BÄCKEREI" } });
  for (let k = 0; k < 5; k++) { const c = pose({ x: -200 + k * 330 + lt * 700, y: 200 + (k % 2) * 90, s: 0.95, turn: 1, blinkSeed: k }); runPose(c, t + k * 0.3, 0.9); drawChar(c, OLD[(k + 3) % OLD.length]); bundle(c.x + 60, c.y - 380, 0.9, 0.2); }
  const h = povHands(t, { mode: "run", ...ARM23 }); bundle(h.L[0], h.L[1] - 30, 1.7, -0.3); bundle(h.R[0], h.R[1] - 30, 1.7, 0.3); });
// --- Schubkarre, dann mit Geld heizen ---
S(T.s10, T.heizen - 0.15, (t, lt) => { SEPIA = 1; view(-900 + lt * 140, -620, 0.64, 0.5); bgOld(t, { signs: { "-2": "BÄCKEREI", "0": "FLEISCHER", "1": "KOLONIALWAREN" } });
  for (let k = 0; k < 4; k++) { const c = pose({ x: -600 + k * 420, y: 260 + (k % 2) * 80, s: 0.9, turn: k % 2 ? 1 : -1, blinkSeed: k + 4 }); walkPose(c, t + k, 0.7); drawChar(c, OLD[(k + 1) % OLD.length]); }
  wheelbarrow(t, 1); povArm(-1, 210, 1560 + Math.sin(t * 9) * 8, "fist", ARM23); povArm(1, 870, 1560 + Math.sin(t * 9) * 8, "fist", ARM23); });
S(T.heizen - 0.15, T.s11, (t, lt) => { SEPIA = 1; head(t, [[T.heizen - 0.15, 0, -650, 0.85], [T.s11, 0, -600, 0.95]]); bgStove(t);
  const k = (lt * 0.9) % 1, x = lerp(360, 470, eio(k)), y = lerp(1750, 1300, Math.sin(k * Math.PI)); screen(); povArm(-1, x, y, "open", ARM23); note(x + 20, y - 60, 1.6, -0.4); povArm(1, 860, 1500 + Math.sin(t * 2) * 10, "open", ARM23);
  if (t > T.holz - 0.2) comic("BILLIGER ALS HOLZ", 540, 560, 84, -0.05, pop(t, T.holz - 0.2), "#ffe14a"); });
// --- Zurück ins Heute: Supermarktkasse ---
S(T.s11, T.kass, (t, lt) => { WHITE = 0.7 * (1 - clamp(lt / 0.3)); head(t, [[T.s11, 0, -760, 0.78], [T.kasse, 0, -700, 0.9], [T.kass, 0, -700, 1.0]]); bgCheckout(t, { reg: "3,49 €" }); kassierin(t, -100, 0, 1.45, {});
  const up = eout(ramp(t, T.konto - 0.4, T.konto + 0.2)); screen(); phone(700, lerp(2200, 1300, up), 0.62, scrBank("5.000.001.243,17 €", "Geschenk 🎁"), t, 0.1); povArm(1, 790, lerp(2200, 1300, up) + 320, "fist", ARM);
  bread(260, 1500, 1.3, 0.1); povArm(-1, 230, 1700, "open", ARM); });
S(T.kass, T.s12, (t, lt) => { head(t, [[T.kass, -120, -730, 1.35], [T.s12, -120, -740, 1.45]]); bgCheckout(t, { reg: "3,49 €" }); kassierin(t, -100, 0, 1.45, { shake: t > T.nehmen - 0.1 && t < T.eier - 0.2 ? 1 : 0, brow: 0.7, point: t > T.eier - 0.1 });
  screen(); phone(870, 1500, 0.48, scrBank("5.000.001.243,17 €", "Geschenk 🎁", { strike: t > T.nehmen }), t, 0.1); povArm(1, 940, 1760, "fist", ARM);
  if (t > T.eier) comic("🥚?", 300, 760, 150, -0.1, pop(t, T.eier)); });
// --- Tauschmarkt heute ---
S(T.s12, T.s13, (t, lt) => { head(t, [[T.s12, 0, -500, 0.62], [T.essen - 0.2, 0, -450, 0.66], [T.essen + 0.3, 0, -230, 1.2], [T.ziga - 0.2, 0, -230, 1.2], [T.ziga + 0.3, 740, -230, 1.2], [T.s13, 760, -230, 1.25]]);
  market(t, { signs: { "-2": "BANK – GESCHLOSSEN", "2": "KIOSK" } }); const h = povHands(t, { mode: "hold", ...ARM }); screen(); eggs(h.L[0] + 20, h.L[1] - 90, 1.5); cigs(h.R[0] - 10, h.R[1] - 120, 1.4, 0.15); });
// --- 1945–48: Zigaretten-Währung ---
S(T.s13, T.s14, (t, lt) => { SEPIA = 1; head(t, [[T.s13, -200, -640, 0.7], [T.s14, 200, -600, 0.76]]); bgOld(t, { ruin: true });
  const A = pose({ x: -240, y: 280, s: 1.05, turn: 1, blinkSeed: 2, smile: 0.4 }), B = pose({ x: 240, y: 280, s: 1.05, turn: -1, blinkSeed: 6, smile: 0.3 }); idle(A, t, 2); idle(B, t, 6);
  A.armR = { a: 1.3, b: 0.2, h: "open" }; B.armL = { a: -1.3, b: -0.2, h: "open" }; drawChar(A, OLD[4]); drawChar(B, OLD[5]); cigs(-20, -330, 0.8, 0.2, 1); bread(150, -320, 0.7, 0);
  for (let k = 0; k < 4; k++) { const c = pose({ x: -900 + k * 600, y: 520, s: 1.1, turn: k % 2 ? 1 : -1, blinkSeed: k + 30 }); walkPose(c, t + k, 0.6); drawChar(c, OLD[(k + 6) % OLD.length]); }
  if (t < T.waehr + 0.6) { screen(); comic("1945 – 1948", 540, 560, 110, -0.04, pop(t, T.s13 + 0.2), "#e8dcc0"); }
  WHITE = 0.6 * (1 - clamp(lt / 0.3)); });
// --- Tauschen: Zigaretten gegen Brot / Stange gegen Fahrrad ---
S(T.s14, T.s15, (t, lt) => { WHITE = 0.6 * (1 - clamp(lt / 0.3)); const bk = t > T.stange - 0.1; head(t, bk ? [[T.stange, 300, -620, 0.95], [T.s15, 300, -600, 1.0]] : [[T.s14, 0, -560, 1.05], [T.stange, 0, -560, 1.1]]);
  market(t, {}); if (bk) { const c = pose({ x: 600, y: 300, s: 1.05, turn: -0.5, smile: 0.6, blinkSeed: 8 }); idle(c, t, 8); drawChar(c, EXTRA[8]); bike(250, 300, 1.25); }
  screen(); if (!bk) { const g = eout(ramp(t, T.s14 + 0.2, T.brot14)); povArm(-1, lerp(260, 420, g), lerp(1700, 1350, g), "open", ARM); for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(lerp(260, 420, g) + (k - 1) * 30, lerp(1640, 1290, g)); ctx.rotate(-0.3 + k * 0.3); rect(-12, -70, 24, 140, "#f4f2ee", { lw: 4 }); rect(-12, 30, 24, 40, "#d9a35a", { lw: 3 }); ctx.restore(); }
      const r = eout(ramp(t, T.brot14, T.brot14 + 0.5)); povArm(1, 820, lerp(2200, 1550, r), "open", ARM); bread(820, lerp(2200, 1550, r) - 80, 1.6, 0.2); }
  else { const r = eout(ramp(t, T.stange, T.stange + 0.4)); povArm(-1, 360, lerp(2200, 1500, r), "open", ARM); povArm(1, 720, lerp(2200, 1500, r), "open", ARM); carton(540, lerp(2100, 1400, r), 2.2); } });
// --- Pointe: der Rentner mit den Hühnern ---
S(T.s15, T.ende + 1, (t, lt) => { head(t, [[T.s15, 1500, -300, 0.8], [T.reichste + 0.3, 1200, -300, 0.8], [T.rentner - 0.1, 0, -280, 0.9], [T.huehner, -100, -150, 1.05], [T.s16, -100, -200, 1.0], [T.ende, -100, -300, 0.85]]);
  garden(t); queue(t, 1); fence(t); screen(); povArm(-1, 240, 1780, "open", ARM); bundle(240, 1700, 1.7, -0.2);
  if (t > T.rentner) comic("👑", 450, 520, 150, 0.1, pop(t, T.rentner) * (1 - ramp(t, T.s16, T.s16 + 0.3)));
  DARK = 0.45 * ramp(t, T.s16, T.s16 + 0.5); });

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; SEPIA = 0; DARK = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, `rgba(10,10,14,${0.35 + SEPIA * 0.2})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = SEPIA > 0 ? `sepia(${0.85 * SEPIA}) contrast(${1 + 0.06 * SEPIA}) brightness(${1 - 0.05 * SEPIA})` : "none";
  main.drawImage(buf, 0, 0); main.filter = "none";
  // HUD ohne Sepia
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const cut = lt < 0.1 ? 1 - lt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
