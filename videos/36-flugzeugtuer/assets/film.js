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
// ===== Video 36: Flugzeugtür – Helfer =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const view = (x, y, z, shake = 0) => { setCam(x, y, z, 0, shake); applyCam(); };
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(420, val.length * 48 + 110, lab.length * 21 + 80); rrect(-w / 2, -95, w, 190, 30, "#14080aE0", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 88, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function factCard(t) { for (const [a, b, ic, l1, l2] of FACTS()) { if (t < a || t > b) continue; const u = back(clamp((t - a) / 0.3)), o = 1 - ramp(t, b - 0.25, b); screen(); ctx.save(); ctx.globalAlpha = o; ctx.translate(540, 1470); ctx.scale(u, u);
  rrect(-490, -95, 980, 190, 34, "#14080aE6", { lw: 6 }); rrect(-490, -150, 360, 64, 22, "#ffd21a", { lw: 5 }); text("WUSSTEST DU?", -310, -117, 36, { font: "Nunito", weight: "900", fill: "#1a0f10" });
  ctx.font = '72px "Noto Color Emoji"'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ic, -400, 8); text(l1, 50, -30, 38, { font: "Nunito", weight: "900", fill: "#ffffff" }); text(l2, 50, 34, 38, { font: "Nunito", weight: "900", fill: "#9fd8ff" }); ctx.restore(); } }
// ===== Video 36: Flugzeugtür – Welt, Figuren, Effekte =====
const SK = "#f0c8a6", SHIRT = { sleeve: "#3a7ad8", skin: SK };
CAST.ich = { skin: SK, hair: "#6b3b22", style: "short", top: "#3a7ad8", topStyle: "tee", pants: "#c8b48a", shoes: "#f2f2f2", bw: 1.05, hw: 70 };
CAST.nachbar = { skin: "#e9b48e", hair: "#3a2418", style: "short", top: "#e8723a", topStyle: "tee", pants: "#3a4a6a", shoes: "#2a2a2a", bw: 1.25, stache: true, hw: 74 };
CAST.stew = { skin: "#f4d0b4", hair: "#2a1d18", style: "bun", top: "#1e2a5a", topStyle: "jacket", pants: "#1e2a5a", shoes: "#1a1a1a", bw: 0.9, lips: true, lash: true, hw: 66 };
CAST.pilot = { skin: "#d9a57e", hair: "#8a8580", style: "short", top: "#f4f4f4", topStyle: "tee", pants: "#1e1e2a", shoes: "#1a1a1a", bw: 1.15, stache: true, hw: 72 };
const mixc = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
function heartIcon(x, y, s, col = "#ff3a4a", a = 1) { screen(); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-90, -30, -40, -100, 0, -50); ctx.bezierCurveTo(40, -100, 90, -30, 0, 30); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#1a0a0a"; ctx.stroke(); ctx.restore(); }
const PAX = Array.from({ length: 24 }, (_, i) => ({ skin: ["#f2c9a8", "#e3b08a", "#c98f68", "#a8714a", "#7a4e33", "#f6d6be"][Math.floor(hash(i, 1, 66) * 6)], hair: ["#2a1d18", "#6b3b22", "#c4562a", "#d8a85a", "#8a8580", "#3a2418", "#1a1a1a"][Math.floor(hash(i, 2, 66) * 7)], empty: hash(i, 3, 66) < 0.12, big: hash(i, 4, 66) }));
// Kabine aus Ich-Perspektive (Bildschirmraum). o: fog, masks (0..1 gefallen), maskOn (Passagiere tragen Masken), panic, red, light
function cabinPOV(t, o = {}) { screen(); const vx = 600, vy = 640, lt = o.light ?? 1;
  ctx.fillStyle = mixc("#3a3c44", "#e6e4de", lt); ctx.fillRect(0, 0, W, H);
  shape([[0, 0], [W, 0], [vx + 120, vy - 140], [vx - 120, vy - 140]], mixc("#2e3038", "#f2f1ec", lt), { lw: 0 }); for (let k = 0; k < 7; k++) { const s = 1 / (1 + k * 0.5); rect(vx - 60 * s - 30, vy - 140 - 420 * s, 120 * s + 60, 18 * s, o.red ? "#ff5a5a" : "#fffbe6", { lw: 0 }); }
  shape([[0, 0], [vx - 120, vy - 140], [vx - 160, vy + 20], [0, 520]], mixc("#34363e", "#dcdad2", lt), { lw: 5 }); shape([[W, 0], [vx + 120, vy - 140], [vx + 160, vy + 20], [W, 520]], mixc("#34363e", "#dcdad2", lt), { lw: 5 });
  for (let k = 0; k < 6; k++) { const s = 1 / (1 + k * 0.45), x = lerp(vx - 160, -40, s), y = lerp(vy + 60, 640, s); rrect(x - 30 * s, y, 60 * s, 90 * s, 30 * s, o.out ? "#bcd4ec" : "#8ec0ea", { lw: 4 * s + 1 }); }
  ctx.fillStyle = mixc("#2a2c34", "#8a8e9a", lt); ctx.fillRect(0, vy + 20, W, H); shape([[vx - 70, vy + 20], [vx + 70, vy + 20], [vx + 330, H], [vx - 330, H]], mixc("#3a2a40", "#6a4a7a", lt), { lw: 0 });
  for (let k = 6; k >= 0; k--) { const s = 1.5 / (1 + k * 0.62), y = vy + 30 + 900 * s * 0.42, jit = (o.panic || 0) * 10 * noise(t * 9 + k, 3);
    for (const side of [-1, 1]) { const cx = vx + side * (90 + 260 * s) + jit; rrect(cx - 250 * s, y, 500 * s, 560 * s, 50 * s, mixc("#1e2a4a", "#2a4a8a", lt), { lw: 5 * s + 1 });
      for (let j = 0; j < 3; j++) { const p = PAX[(k * 6 + (side > 0 ? 3 : 0) + j) % 24]; if (p.empty || k === 0) continue; const hx = cx + (j - 1) * 160 * s + (o.panic ? Math.sin(t * 7 + j + k) * 14 * s : 0), hy = y - 20 * s + (o.brace ? 120 * s : 0) + (o.panic ? Math.abs(Math.sin(t * 5 + j)) * 10 * s : 0);
        ell(hx, hy, 62 * s, 70 * s, p.skin, { lw: 4 * s + 1 }); shape([[hx - 64 * s, hy - 10 * s], [hx - 60 * s, hy - 60 * s], [hx, hy - 82 * s], [hx + 60 * s, hy - 60 * s], [hx + 64 * s, hy - 10 * s]], p.hair, { lw: 4 * s + 1 });
        if (o.maskOn) { ell(hx + 0, hy + 70 * s, 34 * s, 28 * s, "#f0d23a", { lw: 3 * s + 1 }); line([[hx, hy + 50 * s], [hx + 10 * s, y - 500 * s]], { lw: 2 * s + 1, stroke: "#e8e4d8" }); } }
      if (o.masks && !o.maskOn) for (let j = 0; j < 3; j++) { const mx = cx + (j - 1) * 160 * s, drop = (o.masks) * 300 * s, sw = Math.sin(t * 6 + j + k) * 20 * s * (o.masks < 1.5 ? 1 : 0.3); line([[mx, y - 470 * s], [mx + sw, y - 470 * s + drop]], { lw: 2 * s + 1, stroke: "#e8e4d8" }); ell(mx + sw, y - 470 * s + drop + 22 * s, 30 * s, 24 * s, "#f0d23a", { lw: 3 * s + 1 }); } } }
  if (o.fog) fog(t, o.fog); if (o.red) { ctx.save(); ctx.globalAlpha = 0.18 * o.red * (0.7 + 0.3 * Math.sin(t * 8)); ctx.fillStyle = "#ff2a2a"; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
function fog(t, a) { screen(); for (let k = 0; k < 26; k++) { const x = ((hash(k, 1, 7) * 1500 - t * (120 + 200 * hash(k, 2, 7))) % 1500 + 1500) % 1500 - 200, y = hash(k, 3, 7) * 1920; flatEll(x, y, 260 + 120 * hash(k, 4, 7), 140, "#eef2f6", 0.22 * a); } ctx.save(); ctx.globalAlpha = 0.35 * a; ctx.fillStyle = "#eef2f6"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// Blick nach links auf die Tür (Bildschirmraum). open 0..1: Tür weg
function doorView(t, o = {}) { screen(); const op = o.open || 0; ctx.fillStyle = "#d8d6ce"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 9; k++) rect(0, k * 230, W, 6, "#c6c4bc", { lw: 0 });
  rrect(150, 180, 780, 1500, 120, "#bcbab2", { lw: 8 });
  if (op > 0) rrect(190, 220, 700, 1420, 100, "#000", { lw: 0, inner: () => { const g = ctx.createLinearGradient(0, 220, 0, 1640); g.addColorStop(0, "#0e3a8a"); g.addColorStop(1, "#8ec8f0"); ctx.fillStyle = g; ctx.fillRect(150, 200, 800, 1500);
    for (let k = 0; k < 10; k++) flatEll(((k * 170 - t * 1400) % 1200 + 1200) % 1200 - 100, 1300 + (k % 3) * 90, 220, 70, "#f4f6fa", 0.95); } });
  if (op < 1) { ctx.save(); const dx = op * 1400, rot = op * 0.9; ctx.translate(540 - dx, 930 - op * 300); ctx.rotate(-rot); ctx.translate(-540, -930);
    rrect(190, 220, 700, 1420, 100, "#ecebe6", { lw: 7 }); rrect(380, 380, 320, 380, 140, "#8ec0ea", { lw: 7, inner: () => { flatEll(540, 620, 200, 60, "#f4f6fa", 0.9); } });
    const hy = 1050 + (o.pull || 0) * 60; rrect(330, hy - 40, 420, 80, 30, "#d8323a", { lw: 7 }); text("ZIEHEN", 540, hy + 2, 40, { font: "Nunito", weight: "900", fill: "#fff" }); rrect(300, 1300, 480, 90, 16, "#2a9a5a", { lw: 6 }); text("NOTAUSGANG", 540, 1346, 48, { font: "Nunito", weight: "900", fill: "#fff" }); ctx.restore(); }
  if (op > 0) streaks(t, op); }
function streaks(t, a) { screen(); ctx.save(); ctx.globalAlpha = 0.6 * a; ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round"; for (let k = 0; k < 60; k++) { const y = hash(k, 1, 9) * 1920, x = ((hash(k, 2, 9) * 1600 - t * 2600) % 1600 + 1600) % 1600 - 200; ctx.lineWidth = 4 + hash(k, 3, 9) * 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 160 + hash(k, 4, 9) * 200, y + (540 - x) * 0.02); ctx.stroke(); } ctx.restore(); }
// Fliegende Gegenstände Richtung Tür (links)
function debris(t, t0, a = 1) { if (t < t0) return; screen(); const u = t - t0; const items = ["📱", "📄", "🧢", "🥤", "📖", "🧸", "🕶️", "🧦", "📄", "🍫"];
  for (let k = 0; k < 18; k++) { const st = hash(k, 1, 5) * 1.4, v = u - st; if (v < 0) continue; const x = 1150 - v * (900 + 700 * hash(k, 2, 5)), y = 300 + hash(k, 3, 5) * 1300 + Math.sin(v * 6 + k) * 60; if (x < -150) continue;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(v * (4 + k)); ctx.font = `${70 + hash(k, 4, 5) * 60}px "Noto Color Emoji"`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(items[k % items.length], 0, 0); ctx.restore(); } }
// Flugzeug außen (Welt). pitch: Nase runter (rad), y-Verschiebung
function skyOut(t, o = {}) { const g = ctx.createLinearGradient(0, -2600, 0, 1600); g.addColorStop(0, o.deep ? "#0a2a6a" : "#2a6ad0"); g.addColorStop(1, "#cfe8f8"); ctx.fillStyle = g; ctx.fillRect(-6000, -6000, 12000, 12000);
  for (let k = 0; k < 14; k++) { const x = ((k * 520 - t * (o.speed ?? 900)) % 7000 + 7000) % 7000 - 3500, y = 600 + (k % 4) * 140 + (o.cy || 0); cloud(x, y, 4 + (k % 3), "#f6f8fc"); } }
function plane(x, y, s, pitch = 0, hole = 0, t = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(pitch); ctx.scale(s, s);
  shape([[-60, -30], [180, 160], [260, 160], [120, -30]], "#c8ccd4", { lw: 6 }); shape([[-700, -60], [-860, -300], [-760, -300], [-620, -60]], "#d8323a", { lw: 6 });
  rrect(-760, -90, 1500, 180, 90, "#f4f6fa", { lw: 7 }); shape([[700, -90], [820, -40], [840, 10], [700, 90]], "#f4f6fa", { lw: 7 }); shape([[740, -60], [800, -40], [800, -10], [740, -10]], "#2a3a5a", { lw: 4 });
  rect(-760, 10, 1560, 18, "#d8323a", { lw: 0 }); for (let k = 0; k < 18; k++) ell(-560 + k * 66, -28, 12, 16, "#3a5a8a", { lw: 3 });
  if (hole) { rrect(-130, -70, 70, 110, 14, "#111", { lw: 5 }); ctx.save(); ctx.globalAlpha = 0.8 * hole; for (let k = 0; k < 8; k++) { const u = ((t * 2 + k / 8) % 1); flatEll(-95 - u * 500, -20 + Math.sin(k) * 30 + u * 60, 40 + u * 120, 24 + u * 60, "#eef2f6", 1 - u); } ctx.restore(); }
  shape([[-100, 20], [-40, 20], [200, 300], [120, 300]], "#b8bcc6", { lw: 6 }); rrect(40, 120, 140, 60, 30, "#9aa0aa", { lw: 5 }); ctx.restore(); }
// Figuren im Bildschirmraum
function person(t, sp, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0, blinkSeed: o.seed || 1, look: o.look || [0, 0], smile: o.smile ?? 0, brow: o.brow || 0, mo: o.mo || 0, open: o.open ?? 1, teeth: o.teeth || 0, sweat: o.sweat || 0, browUp: o.browUp || 0 }); idle(c, t, o.seed || 1); if (o.pose) o.pose(c); c.noShadow = true; drawChar(c, sp);
  if (o.mask) { const hx = x + (o.turn || 0) * 10 * s, hy = y - 470 * s; ell(hx, hy, 40 * s, 32 * s, "#f0d23a", { lw: 4 }); line([[hx, hy - 30 * s], [hx + 20 * s, hy - 700 * s]], { lw: 3, stroke: "#e8e4d8" }); } return c; }
function zzz(t, x, y) { for (let k = 0; k < 3; k++) { const u = (t * 0.6 + k / 3) % 1; text("z", x + u * 80 + k * 10, y - u * 160, 50 + u * 40, { font: "Nunito", weight: "900", fill: `rgba(255,255,255,${1 - u})`, stroke: "#000", sw: 6 }); } }
function pressureDiagram(t, u) { screen(); ctx.fillStyle = "#14161f"; ctx.fillRect(0, 0, W, H); rect(470, 250, 140, 1100, "#ecebe6", { lw: 7 }); rect(430, 250, 40, 1100, "#9aa0aa", { lw: 6 }); rect(610, 250, 40, 1100, "#9aa0aa", { lw: 6 });
  text("KABINE", 230, 400, 46, { font: "Nunito", weight: "900", fill: "#9fd8ff" }); text("DRAUSSEN", 850, 400, 46, { font: "Nunito", weight: "900", fill: "#ffb03a" }); text("viel Luft", 230, 455, 38, { font: "Nunito", weight: "900", fill: "#ffffffb0" }); text("dünne Luft", 850, 455, 38, { font: "Nunito", weight: "900", fill: "#ffffffb0" });
  for (let k = 0; k < 26; k++) ell(80 + hash(k, 1, 3) * 300 + Math.sin(t * 3 + k) * 10, 450 + hash(k, 2, 3) * 850, 18, 18, "#3a9aff", { lw: 3 }); for (let k = 0; k < 7; k++) ell(700 + hash(k, 3, 3) * 300 + Math.sin(t * 3 + k) * 10, 450 + hash(k, 4, 3) * 850, 18, 18, "#ff8a3a", { lw: 3 });
  for (let k = 0; k < 5; k++) { const y = 480 + k * 190, x = 300 + 60 * u + Math.sin(t * 6 + k) * 8; shape([[x, y - 26], [x + 110, y - 26], [x + 110, y - 52], [x + 170, y], [x + 110, y + 52], [x + 110, y + 26], [x, y + 26]], "#ff4a4a", { lw: 5 }); } }
function newsPhone(t, u) { screen(); ctx.save(); ctx.translate(540, lerp(2200, 980, eout(u))); ctx.rotate(-0.04); rrect(-300, -560, 600, 1120, 70, "#14161c", { lw: 8 }); rrect(-270, -520, 540, 1040, 50, "#f4f4f0", { lw: 0 });
  rect(-270, -440, 540, 80, "#c8323a", { lw: 0 }); text("EILMELDUNG", 0, -400, 44, { font: "Nunito", weight: "900", fill: "#fff" }); text("Januar 2024 · USA", 0, -310, 34, { font: "Nunito", weight: "900", fill: "#7a7a7a" });
  text("Teil der Wand", 0, -220, 52, { font: "Nunito", weight: "900", fill: "#1a1a1a" }); text("fliegt im Steigflug", 0, -160, 52, { font: "Nunito", weight: "900", fill: "#1a1a1a" }); text("aus Flugzeug", 0, -100, 52, { font: "Nunito", weight: "900", fill: "#1a1a1a" });
  rrect(-230, -40, 460, 300, 20, "#8ec0ea", { lw: 5, inner: () => { flatEll(0, 200, 300, 80, "#f4f6fa", 1); rrect(-150, 40, 300, 140, 50, "#f4f6fa", { lw: 5 }); rrect(-20, 70, 40, 70, 8, "#111", { lw: 3 }); } });
  text("Alle Passagiere überleben", 0, 320, 40, { font: "Nunito", weight: "900", fill: "#2a8a4a" }); ctx.restore(); }
function hud(t) { if (t < T.s1 + 0.2 || t > T.s16) return;
  if (t < T.s3) hudBox("FLUGHÖHE", "11.000 m", "#ffffff");
  else if (t > T.s4 && t < T.y1) hudBox("DRUCK AUF DIE TÜR", Math.round(lerp(0, 8, eout(ramp(t, T.kabine4, T.tonnen)))) + " Tonnen", "#ffb03a");
  else if (t > T.s7 && t < T.s8) hudBox("AUSSENTEMPERATUR", t > T.minus - 0.1 ? "−55 °C" : "…", "#9fd8ff");
  else if (t > T.sek - 0.1 && t < T.s10) hudBox("SEKUNDEN BIS BEWUSSTLOS", String(Math.max(0, Math.ceil(30 - (t - T.sek) * 1.6))), "#ff4a4a");
  else if (t > T.s10 && t < T.s13) { const h = lerp(11000, 3000, eio(ramp(t, T.nase, T.ruhe))); hudBox("FLUGHÖHE", fmt(Math.round(h / 10) * 10) + " m", h < 3100 ? "#3effa0" : "#ff8a3a"); }
  if (t > T.s6 && t < T.s14) { screen(); ctx.save(); ctx.globalAlpha = 0.85; text("💭 GEDANKENSPIEL", 540, 368, 34, { font: "Nunito", weight: "900", fill: "#ffffff", stroke: "#000", sw: 8 }); ctx.restore(); }
  factCard(t); }
const FACTS = () => [[T.y1 - 0.2 - 2.6, T.y1 - 0.15, "🇰🇷", "2023, Südkorea: Ein Passagier öffnet die Tür –", "kurz vor der Landung, in rund 200 m Höhe."], [T.s12 + 0.3, T.s13 - 0.15, "🪟", "Flugzeugfenster haben ein winziges Loch –", "für den Druckausgleich."]];
// ===== Shots Video 36: Was passiert, wenn du im Flugzeug in 11 km Höhe die Tür aufmachst? =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, ZM = 1, ROT = 0, HAND = 0.35, BRE = 0;
function head(t, K, shake = 0) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0;
  view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u), shake); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const jolt = (t, t0, d = 0.6, a = 2) => (t >= t0 && t < t0 + d ? a * (1 - (t - t0) / d) : 0);
const maskPOV = (t) => { screen(); ctx.save(); ctx.globalAlpha = 0.95; ell(540, 2050, 520, 330, "#f0d23a", { lw: 10 }); ell(540, 2080, 400, 240, "#e2c02a", { lw: 6 }); ctx.restore(); const u = (t * 0.9) % 1; flatEll(540, 1760 - u * 60, 200 + u * 60, 50, "#ffffff", 0.25 * (1 - u)); };
function lapBelt(t, click) { screen(); ctx.fillStyle = "#2a4a8a"; ctx.fillRect(0, 1300, W, 620); for (const d of [-1, 1]) tube([[540 + d * 220, 2100], [540 + d * 200, 1450]], 300, 280, "#c8b48a", { lw: 7 });
  const u = eout(ramp(t, click - 0.6, click)); shape([[0, 1560], [lerp(330, 470, u), 1560], [lerp(330, 470, u), 1640], [0, 1640]], "#5a6070", { lw: 5 }); shape([[W, 1560], [610, 1560], [610, 1640], [W, 1640]], "#5a6070", { lw: 5 });
  rrect(lerp(300, 440, u), 1545, 120, 110, 16, "#c8ccd4", { lw: 6 }); rrect(580, 1540, 150, 120, 18, "#d8dce4", { lw: 6 }); povArm(-1, lerp(330, 470, u), 1700, "fist", SHIRT); if (t > click) comic("KLICK ✅", 540, 1220, 90, -0.04, pop(t, click), "#3effa0"); }

// --- Hook: Flash-Forward ins Chaos ---
S(0, T.s1, (t, lt) => { cabinPOV(t, { fog: 0.8, masks: 1.6, maskOn: 1, panic: 1, red: 1, light: 0.7 }); debris(t, 0, 0.9); screen(); povArm(1, 760 + Math.sin(t * 5) * 30, 1300, "fist", SHIRT); ell(760, 1180, 60, 48, "#f0d23a", { lw: 5 });
  WHITE = flash(t, 0, 0.35, 1); HAND = 2.2; SHAKE = 0.8 + jolt(t, 1.2, 0.5, 1.5) + jolt(t, 2.6, 0.5, 1.5); BRE = 1.6; });
// --- Flug nach Mallorca ---
S(T.s1, T.notaus - 0.1, (t, lt) => { head(t, [[T.s1, -300, 0, 0.42], [T.notaus, 100, 0, 0.5]]); skyOut(t); plane(0, 0, 1, 0.02 * Math.sin(t), 0, t); HAND = 0.4; });
S(T.notaus - 0.1, T.tuer1 - 0.25, (t, lt) => { cabinPOV(t, { light: 1 }); HAND = 0.35; ZM = lerp(1, 1.06, ramp(t, T.notaus, T.tuer1)); });
S(T.tuer1 - 0.25, T.s2, (t, lt) => { doorView(t); HAND = 0.4; ZM = lerp(1.0, 1.05, ramp(t, T.tuer1 - 0.25, T.s2)); });
S(T.s2, T.denkst, (t, lt) => { cabinPOV(t, { light: 0.9 }); screen(); person(t, CAST.nachbar, 700, 2250, 2.3, { turn: -0.5, open: 0, mo: 0.35 + 0.1 * Math.sin(t * 2), smile: 0, look: [-0.3, 0.2], pose: (c) => { c.tilt = -0.2; c.hdx = -10; } }); zzz(t, 580, 620); HAND = 0.35; });
S(T.denkst, T.s3, (t, lt) => { doorView(t); screen(); const r = eout(ramp(t, T.ziehe - 0.9, T.s3)); povArm(-1, lerp(150, 470, r), lerp(2000, 1140, r), "open", SHIRT); ZM = lerp(1.0, 1.18, ramp(t, T.denkst, T.s3)); HAND = 0.6; BRE = 0.8; });
S(T.s3, T.s4, (t, lt) => { const pl = t > T.ziehst - 0.1 ? Math.abs(Math.sin((t - T.ziehst) * 9)) * (t < T.nichts ? 1 : 0.2) : 0; doorView(t, { pull: pl * 0.3 }); screen(); povArm(-1, 470 + pl * 15, 1140 + pl * 40, "fist", SHIRT); ZM = 1.18;
  SHAKE = t > T.ziehst - 0.1 && t < T.nichts ? 0.9 : 0.1; HAND = 0.8; BRE = 1.2; if (t > T.nichts) comic("🔒", 830, 700, 150, 0.08, pop(t, T.nichts)); });
S(T.s4, T.y1, (t, lt) => { pressureDiagram(t, ramp(t, T.kabine4, T.tonnen)); HAND = 0.15; if (t > T.autos - 0.1) comic("🚗🚗🚗🚗🚗", 540, 1720, 96, 0, pop(t, T.autos - 0.1)); });
S(T.y1, T.s5, (t, lt) => { cabinPOV(t, { light: 1 }); screen(); person(t, CAST.stew, 620, 1980, 2.0, { turn: 0.15, brow: -0.8, mo: talk("F", t), smile: -0.5, look: [0, 0.1], seed: 9, pose: (c) => { c.armR = { a: 2.0 + 0.25 * Math.sin(t * 7), b: 0.7, h: "point" }; c.armL = { a: -0.6, b: -0.8, h: "open" }; } }); HAND = 0.9; SHAKE = jolt(t, T.y1 + 0.05, 0.4, 1.2); });
// --- Gedankenspiel ---
S(T.s5, T.s6, (t, lt) => { const rat = t > T.trotzdem ? 1 : 0; doorView(t, { pull: rat * Math.abs(Math.sin(t * 30)) * 0.1 }); ZM = lerp(1.0, 1.3, eio(ramp(t, T.s5, T.s6))); HAND = 0.6; BRE = 1.2; SHAKE = rat * 0.4; DARK = 0.15 * ramp(t, T.s5, T.s6); });
S(T.s6, T.luft6, (t, lt) => { const op = eout(ramp(t, T.knall, T.knall + 0.35)); doorView(t, { open: op }); debris(t, T.knall + 0.15); WHITE = flash(t, T.knall, 0.45, 1); SHAKE = t > T.knall ? 2.5 : 0; HAND = 2; BRE = 2; });
S(T.luft6, T.s7, (t, lt) => { cabinPOV(t, { fog: ramp(t, T.luft6, T.s7) * 0.7, panic: 1, light: 0.85 }); debris(t, T.luft6 - 0.6); streaks(t, 0.5); SHAKE = 1.4; HAND = 2; BRE = 2; });
S(T.s7, T.minus - 0.3, (t, lt) => { cabinPOV(t, { fog: 1, panic: 1, light: 0.75, out: 1 }); streaks(t, 0.4); SHAKE = 1; HAND = 1.6; BRE = 2; });
S(T.minus - 0.3, T.s8, (t, lt) => { head(t, [[T.minus - 0.3, -150, -20, 0.9], [T.s8, -120, -20, 1.0]], 0.6); skyOut(t, { deep: 1, speed: 1300 }); plane(0, 0, 1, 0.03 * Math.sin(t * 3), 1, t); HAND = 1; });
S(T.s8, T.s9, (t, lt) => { const m = t < T.plopp - 0.05 ? 0 : Math.min(1.6, 1.6 * eout(ramp(t, T.plopp - 0.05, T.plopp + 0.3))); cabinPOV(t, { fog: 0.8, masks: m, panic: 1, light: 0.7, red: 0.6 }); SHAKE = 1 + jolt(t, T.plopp, 0.4, 1); HAND = 1.6; BRE = 2.2; });
S(T.s9, T.helfen - 0.2, (t, lt) => { cabinPOV(t, { fog: 0.7, masks: 1.6, panic: 1, light: 0.7, red: 0.6 }); screen(); const g = eio(ramp(t, T.s9 + 0.5, T.deine)); povArm(1, lerp(820, 600, g), lerp(1200, 1600, g), "fist", SHIRT); ell(lerp(800, 590, g), lerp(1100, 1500, g), 60, 48, "#f0d23a", { lw: 5 });
  if (t > T.deine) maskPOV(t); SHAKE = 1; HAND = 1.6; BRE = t > T.deine ? 1.2 : 2.4; });
S(T.helfen - 0.2, T.p1, (t, lt) => { cabinPOV(t, { fog: 0.6, masks: 1.6, panic: 1, light: 0.7, red: 0.5 }); screen(); person(t, CAST.nachbar, 700, 2250, 2.3, { turn: -0.5, open: 1.3, brow: 1, mo: 0.6, sweat: 1, look: [-0.4, 0], mask: ramp(t, T.helfen, T.helfen + 0.6) > 0.99 });
  const g = eio(ramp(t, T.helfen - 0.2, T.helfen + 0.6)); povArm(-1, lerp(200, 640, g), lerp(1500, 1250, g), "fist", SHIRT); if (g < 0.99) ell(lerp(220, 650, g), lerp(1400, 1180, g), 60, 48, "#f0d23a", { lw: 5 }); maskPOV(t); SHAKE = 1; HAND = 1.6; BRE = 1.2; });
// --- Cockpit ---
S(T.p1, T.s10, (t, lt) => { screen(); ctx.fillStyle = "#1e2028"; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(540, 500); ctx.rotate(0.12 * Math.sin(t * 0.8)); const g = ctx.createLinearGradient(0, -500, 0, 400); g.addColorStop(0, "#2a6ad0"); g.addColorStop(1, "#cfe8f8"); ctx.fillStyle = g; ctx.fillRect(-900, -700, 1800, 1300);
  for (let k = 0; k < 6; k++) cloud(((k * 380 - t * 300) % 1800 + 1800) % 1800 - 900, 250 + (k % 2) * 60 + (t - T.p1) * 120, 2.6, "#f6f8fc"); ctx.restore();
  shape([[0, 0], [W, 0], [W, 160], [0, 160]], "#2a2c34", { lw: 0 }); for (const x of [0, 540, 1080]) rect(x - 30, 0, 60, 900, "#2a2c34", { lw: 5 }); rect(0, 860, W, 1060, "#2e3038", { lw: 6 });
  for (let k = 0; k < 6; k++) { rrect(60 + k * 165, 920, 140, 120, 12, "#0a0c10", { lw: 4 }); ell(130 + k * 165, 980, 40, 40, ["#3a9aff", "#3effa0", "#ffb03a"][k % 3], { lw: 3 }); }
  const bl = Math.sin(t * 12) > 0; rrect(300, 740, 480, 90, 16, bl ? "#ff2a2a" : "#5a1a1a", { lw: 5 }); text("CABIN ALTITUDE", 540, 786, 44, { font: "Nunito", weight: "900", fill: "#fff" });
  person(t, CAST.pilot, 540, 2350, 2.1, { turn: 0, brow: 0.8, mo: talk("P", t), look: [0, -0.2], seed: 14, mask: true, pose: (c) => { c.armL = { a: 0.5, b: 1.2, h: "fist" }; c.armR = { a: -0.5, b: -1.2, h: "fist" }; } }); SHAKE = 0.8; HAND = 1; });
S(T.s10, T.dreitausend + 0.2, (t, lt) => { const pt = 0.38 * eio(ramp(t, T.s10, T.nase + 0.5)); head(t, [[T.s10, 0, 0, 0.5], [T.dreitausend, 0, 0, 0.62]], 1); skyOut(t, { speed: 1100, cy: -(t - T.s10) * 260 }); plane(0, 0, 1, pt, 1, t); HAND = 1; });
S(T.dreitausend + 0.2, T.s11, (t, lt) => { ROT = -0.12; cabinPOV(t, { maskOn: 1, panic: 1, light: 0.7, red: 0.6, fog: 0.3 }); SHAKE = 1.4; HAND = 1.8; BRE = 1.6; });
S(T.s11, T.s12, (t, lt) => { ROT = -0.14 + 0.06 * Math.sin(t * 2); cabinPOV(t, { maskOn: 1, panic: 1.5, brace: 1, light: 0.6, red: 1, fog: 0.25 }); maskPOV(t);
  SHAKE = 1.4 + jolt(t, T.ruckelt, 0.5, 2) + jolt(t, T.schreien, 0.4, 1.5) + jolt(t, T.herz, 0.5, 1.5); HAND = 2.4; BRE = 2.4; if (t > T.herz) heartIcon(880, 620, 1.2 * (1 + 0.2 * Math.max(0, Math.sin(t * 16)))); });
S(T.s12, T.s13, (t, lt) => { const c = ramp(t, T.s12, T.ruhe + 0.4); ROT = -0.06 * (1 - c); cabinPOV(t, { maskOn: 1, panic: 0.3 * (1 - c), light: lerp(0.7, 1, c), red: 0.5 * (1 - c) }); screen();
  person(t, CAST.nachbar, 720, 2250, 2.3, { turn: -0.5, open: 1, smile: t > T.leben ? 0.9 : 0.2, brow: 0.3, look: [-0.4, 0], mask: true, pose: t > T.leben ? (cc) => { cc.armL = { a: -2.0, b: -0.6, h: "thumb" }; } : null }); SHAKE = 0.3 * (1 - c); HAND = lerp(1.2, 0.5, c); BRE = lerp(1.6, 0.6, c); });
S(T.s13, T.s14, (t, lt) => { cabinPOV(t, { light: 0.85 }); DARK = 0.3; newsPhone(t, ramp(t, T.s13, T.s13 + 0.8)); screen(); povArm(-1, 290, 1640, "open", SHIRT); povArm(1, 790, 1640, "open", SHIRT); HAND = 0.4;
  if (t > T.handys) comic("📱💨", 820, 420, 110, 0.06, pop(t, T.handys)); if (t > T.ueberlebt) comic("✅", 250, 420, 120, -0.06, pop(t, T.ueberlebt)); });
// --- Zurück in der Realität ---
S(T.s14, T.gurt - 0.7, (t, lt) => { doorView(t); WHITE = flash(t, T.s14, 0.5, 1); screen(); povArm(-1, 470, 1140, "open", SHIRT); ZM = 1.18; HAND = 0.35; const r = eio(ramp(t, T.real, T.gurt - 0.8)); if (r > 0) { screen(); ctx.save(); ctx.globalAlpha = 0; ctx.restore(); } });
S(T.gurt - 0.7, T.x2, (t, lt) => { cabinPOV(t, { light: 1 }); lapBelt(t, T.gurt); HAND = 0.3; });
S(T.x2, T.s16, (t, lt) => { cabinPOV(t, { light: 1 }); screen(); person(t, CAST.nachbar, 700, 2250, 2.3, { turn: -0.5, open: 0.6, mo: talk("K", t), smile: 0.1, brow: 0.4, browUp: 0.5, look: [-0.4, 0], pose: (c) => { c.armR = { a: -2.6, b: 0.3, h: "fist" }; } }); HAND = 0.3; });
// --- Outro ---
S(T.s16, T.ende + 1, (t, lt) => { head(t, [[T.s16, -200, 100, 0.45], [T.ende, 200, 100, 0.4]]); skyOut(t, { speed: 600 }); plane(0, 0, 0.9, -0.03, 0, t); HAND = 0.3; });

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; DARK = 0; SHAKE = 0; WOB = 0; HUE = 0; TUN = 0; ZM = 1; ROT = 0; HAND = 0.35; BRE = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (TUN > 0) { const r0 = lerp(1300, 80, TUN), tg = ctx.createRadialGradient(W / 2, H / 2, r0 * 0.4, W / 2, H / 2, r0); tg.addColorStop(0, "rgba(0,0,0,0)"); tg.addColorStop(1, "rgba(0,0,0,1)"); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H); }
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = Math.min(1, WHITE); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = "#000"; main.fillRect(0, 0, W, H); main.filter = HUE > 0 ? `hue-rotate(${Math.round(HUE * 160 * (0.6 + 0.4 * Math.sin(t * 2)))}deg) saturate(${1 + HUE * 0.6})` : WOB > 0 ? `blur(${(WOB * 2.5 * (0.5 + 0.5 * Math.sin(t * 3))).toFixed(1)}px)` : "none";
  { const hx = HAND * (noise(t * 1.9, 41) * 16 + noise(t * 6.5, 43) * 5), hy = HAND * (noise(t * 1.7, 47) * 16 + noise(t * 6.1, 53) * 5) + BRE * 10 * Math.sin(t * 2 * Math.PI * (0.45 + 0.25 * BRE)), z = ZM * (1.02 + 0.02 * Math.min(1, HAND) + BRE * 0.008 * Math.sin(t * 2 * Math.PI * (0.45 + 0.25 * BRE)));
    main.translate(W / 2 + hx, H / 2 + hy); main.rotate(ROT + HAND * 0.006 * noise(t * 1.3, 59)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
  if (WOB > 0) { const z = 1.06 + 0.03 * Math.sin(t * 1.7); main.translate(W / 2, H / 2); main.rotate(WOB * 0.05 * Math.sin(t * 1.3)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const cut = lt < 0.1 ? 1 - lt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
