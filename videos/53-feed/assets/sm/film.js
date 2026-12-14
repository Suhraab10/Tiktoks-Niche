// Video 53 „Gefangen im Feed“ – 2D-Stickman (Engine /stickman), 30 s, nahtlose Schleife: Frame 900 = Frame 1.
// Welt = der Handybildschirm (1080×1920). Jeder Shot ist nur eine Kamera auf diese Welt.
const FONT = '"Lilita One", Arial, sans-serif';
const FY = 1420, HS = .8, HX = 480;                 // Boden = Oberkante der Untertitel-Leiste
const BAR = { x0: 40, x1: 860, y0: 1420, y1: 1530 }; // Untertitel-Leiste
const PB = { x0: 40, x1: 1040, y: 1585 };           // Fortschrittsbalken
const BTN = { x: 900, heart: 960, bub: 1150, arrow: 1340, r: 58 };
const TOP = 150;                                   // Rand zum nächsten Video
const COL = 790;                                   // x der Figur beim Klettern
const LOOP = 2 * Math.PI / 3;                       // Atem-Periode 3 s → 30 s ist ein Vielfaches (Schleife)

// ---------- Helfer ----------
function grad(x, y0, y1, stops, x0 = -2000, x1 = 3100) { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); x.fillStyle = g; x.fillRect(x0, y0, x1 - x0, y1 - y0) }
function txt(x, s, cx, cy, size, col, stroke) { x.font = `${size}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (stroke) { x.lineJoin = 'round'; x.strokeStyle = stroke; x.lineWidth = size * .2; x.strokeText(s, cx, cy) } x.fillStyle = col; x.fillText(s, cx, cy) }
function wrap(x, s, size, maxW) { x.font = `${size}px ${FONT}`; const out = []; let line = ''; for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { out.push(line); line = w } else line = t } out.push(line); return out }
const C = (x, y, z, b = 0) => ({ x, y, z, b: [b, 0] });
const push = (u, a, b) => C(lerp(a[0], b[0], easeIO(u)), lerp(a[1], b[1], easeIO(u)), lerp(a[2], b[2], easeIO(u)), a[3] || 0);
const stand = (s = HS) => standY(FY, s);
const headW = (p) => [p.x + (p.headX || 0) * p.s, p.y + (-HR - 20 + (p.headY || 0)) * p.s];

// ---------- Die Welt ----------
function room(x, t) {
  grad(x, -600, 2600, ['#2A1B52', '#3F2A6A', '#5A2E5E', '#3A1E3E']);
  // nächstes Video hinter dem oberen Rand: Gegenlicht + Katze
  grad(x, -600, TOP, ['#FFB86C', '#FF8F7A'], 0, 1080);
  x.fillStyle = 'rgba(255,240,200,.5)'; x.beginPath(); x.arc(250, -40, 160, 0, 7); x.fill();
  x.fillStyle = '#120A1C'; x.fillRect(-500, TOP - 10, 2100, 22);
  // seitliche „Wände“ = Bildränder
  x.fillStyle = 'rgba(10,6,24,.35)'; x.fillRect(-500, TOP, 520, 2400); x.fillRect(1060, TOP, 600, 2400);
  // Boden unter der Leiste
  x.fillStyle = '#1E1230'; x.fillRect(-500, BAR.y1, 2100, 1000);
}
function cat(x, t, paw) { const bob = Math.sin(t * LOOP * 2) * 8; x.save(); x.beginPath(); x.rect(-500, -800, 2100, TOP - 10 + 800); x.clip();
  x.fillStyle = '#2A1B2E'; x.beginPath(); x.ellipse(760, TOP + 40 + bob, 150, 120, 0, 0, 7); x.fill();
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(760 + s * 120, TOP - 40 + bob); x.lineTo(760 + s * 80, TOP - 160 + bob); x.lineTo(760 + s * 30, TOP - 70 + bob); x.fill() }
  x.fillStyle = '#F6E27A'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(760 + s * 50, TOP - 10 + bob, 20, 26, 0, 0, 7); x.fill() } x.fillStyle = '#120A1C'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(760 + s * 50, TOP - 6 + bob, 6, 18, 0, 0, 7); x.fill() }
  x.restore();
  if (paw > 0) { x.fillStyle = '#2A1B2E'; x.beginPath(); x.roundRect(700, TOP - 60, 70, 60 + paw * 150, 30); x.fill(); x.fillStyle = '#F2B8C6'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(715 + i * 20, TOP + paw * 150 - 10, 7, 0, 7); x.fill() } } }
function buttons(x, t, liked) { const items = [['heart', liked ? '1' : '0'], ['bub', '4'], ['arrow', '12']];
  for (const [k, n] of items) { const y = BTN[k], hot = k == 'heart' && liked; x.fillStyle = 'rgba(10,6,24,.45)'; x.beginPath(); x.arc(BTN.x + 6, y + 8, BTN.r, 0, 7); x.fill(); x.fillStyle = '#ECE6F6'; x.beginPath(); x.arc(BTN.x, y, BTN.r, 0, 7); x.fill();
    x.fillStyle = hot ? '#FF3B5C' : '#4A3A6A'; x.strokeStyle = x.fillStyle; x.lineWidth = 10; x.lineJoin = 'round'; x.lineCap = 'round';
    if (k == 'heart') { x.beginPath(); x.moveTo(BTN.x, y + 30); x.bezierCurveTo(BTN.x - 60, y - 6, BTN.x - 30, y - 46, BTN.x, y - 16); x.bezierCurveTo(BTN.x + 30, y - 46, BTN.x + 60, y - 6, BTN.x, y + 30); x.fill() }
    else if (k == 'bub') { x.beginPath(); x.ellipse(BTN.x, y - 6, 36, 28, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(BTN.x - 18, y + 14); x.lineTo(BTN.x - 30, y + 36); x.lineTo(BTN.x, y + 18); x.fill() }
    else { x.beginPath(); x.moveTo(BTN.x - 30, y + 20); x.quadraticCurveTo(BTN.x - 20, y - 18, BTN.x + 14, y - 18); x.stroke(); x.beginPath(); x.moveTo(BTN.x + 6, y - 40); x.lineTo(BTN.x + 34, y - 18); x.lineTo(BTN.x + 6, y + 4); x.fill() }
    txt(x, n, BTN.x, y + BTN.r + 34, 40, '#fff', '#120A1C') } }
// Untertitel-Leiste: dip > 0 = nach unten gedrückt (federnd)
function bar(x, t, dip = 0) { const mid = (BAR.x0 + BAR.x1) / 2; x.fillStyle = 'rgba(10,6,24,.62)'; x.beginPath(); x.moveTo(BAR.x0, BAR.y0); x.quadraticCurveTo(mid, BAR.y0 + dip * 2, BAR.x1, BAR.y0); x.lineTo(BAR.x1, BAR.y1); x.quadraticCurveTo(mid, BAR.y1 + dip * 2, BAR.x0, BAR.y1); x.closePath(); x.fill();
  txt(x, '@Knobelgedanken · gefangen im feed', mid, (BAR.y0 + BAR.y1) / 2 + dip, 44, '#fff', '#120A1C') }
function progress(x, f) { x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.roundRect(PB.x0, PB.y - 7, PB.x1 - PB.x0, 14, 7); x.fill(); x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(PB.x0, PB.y - 7, Math.max(14, (PB.x1 - PB.x0) * clamp(f)), 14, 7); x.fill(); x.beginPath(); x.arc(PB.x0 + (PB.x1 - PB.x0) * clamp(f), PB.y, 16, 0, 7); x.fill() }
// Glas vor allem (Bildschirmraum, periodisch über 30 s)
function glass(t, k = 1) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); ctx.globalAlpha = .07 * k; ctx.fillStyle = '#FFFFFF'; const o = (t / 30) * 2400;
  for (const [x0, w] of [[-400, 180], [200, 60], [700, 120]]) { const xx = ((x0 + o) % 2400) - 600; ctx.beginPath(); ctx.moveTo(xx, 0); ctx.lineTo(xx + w, 0); ctx.lineTo(xx + w - 700, H); ctx.lineTo(xx - 700, H); ctx.closePath(); ctx.fill() } ctx.restore() }
function note(x, s, cx, cy, a, k) { if (k <= 0) return; x.save(); x.translate(cx, cy); x.rotate(a); const sc = lerp(.3, 1, easeIO(clamp(k * 3))); x.scale(sc, sc); x.font = `46px ${FONT}`; const w = x.measureText(s).width + 60;
  x.fillStyle = 'rgba(10,6,24,.3)'; x.beginPath(); x.roundRect(-w / 2 + 6, -40 + 8, w, 80, 16); x.fill(); x.fillStyle = '#FFF8E8'; x.beginPath(); x.roundRect(-w / 2, -40, w, 80, 16); x.fill(); txt(x, s, 0, 2, 46, '#2A1B52'); x.restore() }

// ---------- Die Figur (eine Zeitachse für alles) ----------
const BL = [3.1, 6.9, 9.3, 13.8, 19.6, 23.4, 26.2];   // Blinzeln (nicht nahe 0/30)
const backW = makeWalk({ pts: [[HX, FY], [430, FY]], t0: 1.7, t1: 2.3, steps: 2, s: HS });
const heartW = makeWalk({ pts: [[430, FY], [770, FY]], t0: 3.45, t1: 4.0, steps: 3, s: HS });
const runW = makeWalk({ pts: [[640, FY], [190, FY]], t0: 15.5, t1: 16.25, steps: 4, s: HS });
const SITY = FY - (TH - 14) * HS;                    // Hüfte auf der Leiste
// Endpose = Startpose (Schleife): Hände flach an der Scheibe neben dem Kopf
const GLASSH = { l: [-165, -70], r: [165, -70] };
function glassPose(t, o = {}) { return Object.assign({ x: HX, y: stand(), s: HS, face: 1, breath: t * LOOP, look: 0, lookY: 0, brow: .5, sad: .45, mouth: .1, mouthW: 20, hands: { l: GLASSH.l.slice(), r: GLASSH.r.slice() }, showH: {}, time: t }, o) }
function hero(t) {
  const base = { s: HS, face: 1, breath: t * LOOP, blink: blinkAt(t, BL), time: t };
  if (t < 1.5) { // 1) Hände an der Scheibe, klopft zweimal
    const kn = Math.max(Math.sin(clamp((t - .3) / .25) * Math.PI), Math.sin(clamp((t - .75) / .25) * Math.PI)); const p = glassPose(t, { open: talk(t, .15, 1.35, 13) * .9 });
    p.hands.r = [165 + kn * 20, -70 - kn * 40]; p._knock = kn; return p }
  if (t < 3.5) { const q = backW.at(t); const p = Object.assign({}, base, { x: q.c[0], y: standY(q.c[1], q.s), look: kf(t, [[1.6, 0], [2.3, -.8], [2.8, .8], [3.2, 0]]), lookY: kf(t, [[1.6, 0], [3.0, 0], [3.3, -.8]]), brow: .8, sad: .6, open: kf(t, [[1.5, 0], [2.0, .3]]), wide: 1 }); return walkPose(p, q) }
  if (t < 5.0) { const q = heartW.at(t); const tap = kf(t, [[4.0, 0], [4.12, 1], [4.4, .6]]); const p = Object.assign({}, base, { x: q.c[0], y: standY(q.c[1], q.s), look: .7, lookY: -.3, brow: t > 4.12 ? 1.3 : .5, wide: t > 4.12 ? 1.5 : .5, open: t > 4.12 ? .7 : 0, mouth: .3 });
    walkPose(p, q); if (!q.moving) { const hw = [BTN.x - BTN.r + 6, BTN.heart]; const rest = [96, 222]; const tgt = w2l(p, hw); p.hands = { r: [lerp(rest[0], tgt[0], tap), lerp(rest[1], tgt[1], tap)] }; p.showH = { r: tap > .3 } } return p }
  if (t < 7.5) { // 4) Plan A: drückt die Leiste runter, sie federt zurück und wirft ihn um
    const cr = kf(t, [[5.0, 0], [5.4, 1], [6.3, 1], [6.4, 0]]), fly = seg(t, 6.35, 7.0), dip = barDip(t);
    const p = Object.assign({}, base, { x: 420, y: stand() + cr * 110 * HS + dip, feet: { l: [-60, STANDY - cr * 110], r: [60, STANDY - cr * 110] }, hands: { l: [-70, 300 - cr * 40], r: [70, 300 - cr * 40] }, showH: { l: cr > .5, r: cr > .5 }, look: 0, lookY: .8 * cr, brow: -.4 * cr, sad: -.6 * cr, mouth: -.4, mouthW: 16 });
    if (t > 6.35) { p.rot = easeIO(fly) * Math.PI / 2; p.y = stand() - Math.sin(fly * Math.PI) * 220; p.x = 420 - fly * 200; p.hands = { l: [-150, -40], r: [150, -60] }; p.showH = {}; p.open = .8; p.wide = 1.5; p.brow = 1; p.sad = .8 } return p }
  if (t < 10.5) { // 5) klettert die Knopf-Säule hoch
    const u = kf(t, [[7.6, 0], [8.2, .3], [8.6, .33], [9.2, .63], [9.6, .66], [10.2, 1]]), sw = Math.sin(t * 9);
    return Object.assign({}, base, { x: COL, y: lerp(stand(), 330, u), face: 1, look: .6, lookY: -.6, brow: .7, mouth: -.2, mouthW: 16, hands: { l: [80, -150 + sw * 60], r: [120, -150 - sw * 60] }, showH: { l: true, r: true }, feet: { l: [-30, STANDY - 70 + sw * 50], r: [40, STANDY - 70 - sw * 50] } }) }
  if (t < 12.5) { // 6) schaut über den Rand, Katze schiebt ihn zurück
    const sl = easeIO(seg(t, 11.55, 12.25)); return Object.assign({}, base, { x: COL, y: lerp(330, stand(), sl), face: 1, look: .2, lookY: -1, brow: sl > 0 ? 1.3 : .2, wide: sl > 0 ? 1.4 : 0, open: sl > 0 ? .7 : 0, mouth: .3, hands: sl > 0 ? { l: [-170, -200], r: [170, -220] } : { l: [60, -230], r: [140, -230] }, showH: { l: true, r: true }, feet: sl > 0 && sl < 1 ? { l: [-30, STANDY - 40], r: [40, STANDY - 70] } : undefined }) }
  if (t < 15.5) { // 7) zieht am Fortschrittsbalken
    const pull = kf(t, [[12.9, 0], [14.5, 1], [14.6, 1], [14.7, 0]]), gx = 680 - pull * 200; const p = Object.assign({}, base, { x: 700, y: stand() + 150 * HS, feet: { l: [-70, STANDY - 150], r: [70, STANDY - 150] }, look: -.5, lookY: .9, brow: t > 14.6 ? 1.3 : .8, wide: t > 14.6 ? 1.4 : 0, open: t > 14.6 ? .6 : 0, mouth: -.3 });
    const hw = [gx, PB.y]; const loc = w2l(p, hw); p.hands = t < 12.9 || t > 14.62 ? { l: [-90, 250], r: [90, 250] } : { l: [loc[0] - 30, loc[1]], r: [loc[0] + 30, loc[1]] }; p.showH = { l: t > 12.9 && t < 14.62, r: t > 12.9 && t < 14.62 }; p._grip = t > 12.9 && t < 14.62 ? hw : null; return p }
  if (t < 18.5) { const q = runW.at(t); const sw = Math.sin(t * 16); const p = Object.assign({}, base, { x: q.c[0], y: standY(q.c[1], q.s), face: -1, look: -.6, lookY: -.3, brow: -.6, sad: -.7, open: .5 + .3 * Math.abs(sw), wide: 1 }); walkPose(p, q);
    if (!q.moving) { p.hands = { l: [-120, lerp(-200, 120, (sw + 1) / 2)], r: [-60, lerp(120, -200, (sw + 1) / 2)] }; p.showH = { l: true, r: true } } return p }
  if (t < 21.0) return Object.assign({}, base, { x: 430, y: stand(), look: kf(t, [[18.5, .6], [20.5, .3]]), lookY: kf(t, [[18.5, -.2], [20.5, -.5]]), brow: kf(t, [[18.5, .8], [20.5, .2]]), sad: .5, mouth: kf(t, [[18.5, -.2], [20.6, .25]]) });
  if (t < 27.5) { // 10/11) sitzt auf der Leiste
    const pt = ease(seg(t, 24.6, 25.0)); const p = Object.assign({}, base, { x: HX, y: SITY, noLegs: true, sit: true, look: kf(t, [[21.0, .5], [22.6, .5], [23.0, 0]]), lookY: kf(t, [[21.0, .9], [22.6, .9], [23.0, 0]]), brow: .4, sad: .7, mouth: kf(t, [[21, .1], [24.6, .1], [25.2, .35]]), mouthW: 20 });
    p.hands = { l: [-110, 230], r: [lerp(110, 60, pt), lerp(230, 40, pt)] }; p.showH = { r: pt > .5 }; p._point = pt; return p }
  // 12) steht auf, Hände an die Scheibe – endet exakt in der Startpose
  const up = easeIO(seg(t, 27.6, 28.3)), hn = easeIO(seg(t, 28.4, 29.2)); const p = glassPose(t, { y: lerp(SITY, stand(), up), noLegs: up < .5, sit: up < .5, blink: 0 });
  p.hands = { l: [lerp(-110, GLASSH.l[0], hn), lerp(230, GLASSH.l[1], hn)], r: [lerp(110, GLASSH.r[0], hn), lerp(230, GLASSH.r[1], hn)] }; return p }
function barDip(t) { if (t < 5.0 || t > 7.5) return 0; const press = kf(t, [[5.4, 0], [6.3, 1]]) * 40; const sp = t > 6.33 ? Math.sin((t - 6.33) * 30) * Math.exp(-(t - 6.33) * 6) * -55 : press; return t > 6.33 ? sp : press }
function drawHero(x, t, cam, p) {
  if (p.rot) { x.save(); const fx = p.x, fy = p.y + (STANDY + 22) * p.s; x.translate(fx, fy); x.rotate(p.rot); x.translate(-fx, -fy) }
  actor(x, 'h', HERO, p, cam);
  if (p.rot) x.restore();
  if (p.sit) for (const s of [-1, 1]) { const hip = [p.x + s * 40 * p.s, FY + 6]; limb(x, hip, [hip[0] + s * 16, FY + 150], 44 * p.s, 34 * p.s, HERO.leg); x.fillStyle = HERO.shoe; x.beginPath(); x.roundRect(hip[0] + s * 16 - 26, FY + 146, 62, 24, 10); x.fill() }
  // Hände an der Scheibe: flache Handflächen
  if (!p.rot && p.hands && p.hands.l && p.hands.l[1] < 0 && !p.showH.l && p.x == HX) for (const k of ['l', 'r']) { const h = h2w(p, k); openHand(x, h[0], h[1] - 20 * p.s, 0, HERO, 1.15 * p.s) }
  if (p._grip) { gripHand(x, p._grip[0] - 24, p._grip[1], 0, HERO, .8); gripHand(x, p._grip[0] + 24, p._grip[1], 0, HERO, .8) }
  if (p._point > .5) { const h = h2w(p, 'r'); x.fillStyle = HERO.hand; x.beginPath(); x.arc(h[0], h[1], 22 * p.s * 1.3, 0, 7); x.fill(); x.strokeStyle = HERO.hand; x.fillStyle = 'rgba(28,26,43,.35)'; x.beginPath(); x.arc(h[0], h[1], 9 * p.s * 1.3, 0, 7); x.fill() }
  return p }

// ---------- Texte (Bildschirmraum, sicherer Bereich) ----------
const TEXTS = [[.1, 1.5, 'Hey. HEY. Du da.'], [1.6, 3.5, 'Ich steck in deinem Handy fest.'], [4.2, 5.0, '…Hab ich mich gerade selbst geliked?'], [5.1, 7.5, 'Okay. Plan A.'], [7.6, 10.5, 'Plan B.'], [12.6, 15.5, 'Plan C: Zeit zurück…'], [15.6, 18.5, 'Wisch. WISCH!'], [21.3, 24.5, 'Ich weiß, wie das läuft.'], [24.7, 27.5, 'Du scrollst gleich weiter, oder?'], [27.7, 30.1, '…Dann schau wenigstens nochmal.']];
function captions(t) { ctx.setTransform(1, 0, 0, 1, 0, 0); for (const [a, b, s] of TEXTS) { if (t < a || t >= b) continue; const k = easeIO(seg(t, a, a + .18)), sc = lerp(1.35, 1, k); const lines = wrap(ctx, s, 78, 780);
  ctx.save(); ctx.translate(430, 330); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 2); lines.forEach((l, i) => txt(ctx, l, 0, (i - (lines.length - 1) / 2) * 88, 78, '#FFFFFF', '#120A1C')); ctx.restore() } }

// ---------- Kameras (je Shot) ----------
const CAM1 = (() => { const p = glassPose(0), h = headW(p); return C(HX, h[1] + 320 / 2, 2.0) })();
const CAMS = [
  [0, (u, t) => C(CAM1.x, CAM1.y, CAM1.z)],
  [1.5, (u) => push(seg(u, 0, .6), [CAM1.x, CAM1.y, CAM1.z], [540, 960, 1.0])],
  [3.5, (u) => push(u, [700, 980, 1.45], [720, 960, 1.5])],
  [5.0, (u) => push(u, [500, 1200, 1.25], [520, 1180, 1.3])],
  [7.5, (u, t) => { const p = hero(t), h = headW(p); return C(700, clamp(h[1] + 250, 560, 1200), 1.45) }],
  [10.5, (u) => push(u, [690, 400, 1.6], [700, 520, 1.45])],
  [12.5, (u) => C(540, 960, 1.0)],
  [15.5, (u, t) => { const sh = t > 16.3 ? Math.sin(t * 40) * 6 : 0; return C(330 + sh, 980, 1.35) }],
  [18.5, (u) => push(u, [640, 900, 1.3], [620, 880, 1.45])],
  [21.0, (u) => { const h = headW(hero(21.5)); return push(u, [HX, h[1] + 300, 1.3], [HX, h[1] + 170, 1.9]) }],
  [24.5, (u) => { const h = headW(hero(25)); return C(HX, h[1] + 170, 2.0) }],
  [27.5, (u) => { const h = headW(hero(27.6)); return push(seg(u, 0, .76), [HX, h[1] + 170, 2.0], [CAM1.x, CAM1.y, CAM1.z]) }],
];

// ---------- Zeichnen ----------
const CUTS = CAMS.map((c) => Math.round(c[0] * FPS)).concat([900]);
FILM = { dur: 30, cuts: CUTS, fadeIn: 0, fadeOut: 0,
  cam(s, u, t) { const c = CAMS[s][1](u, t); return c },
  draw(t, cam, s, u) {
    const x = layer('mid', cam); room(x, t);
    const paw = kf(t, [[11.25, 0], [11.55, 1], [11.9, .4], [12.3, 0]]); cat(x, t, 0);
    if (t > 10.6 && t < 12.5) txt(x, 'Besetzt.', 520, 60, 64, '#FFFFFF', '#120A1C');
    buttons(x, t, t >= 4.12);
    const dip = barDip(t);
    // Rückspul-Geist in Szene 7: er selbst, rückwärts die Säule hinab
    if (t > 13.0 && t < 14.6) { const g = seg(t, 13.0, 14.6), gp = hero(lerp(10.2, 7.6, g)); x.save(); x.globalAlpha = .45; actor(x, 'g', HERO, gp, cam); x.restore() }
    const p = hero(t);
    if (!p.sit) { bar(x, t, dip); drawHero(x, t, cam, p) } else { drawHero(x, t, cam, Object.assign({}, p, { sit: false })); bar(x, t, dip); drawHero(x, t, cam, Object.assign({}, p, { onlyLegs: true })) }
    if (s == 5) cat(x, t, paw);
    // Fortschrittsbalken: füllt sich über 30 s; in Szene 7 zieht er ihn zurück
    const back = t > 12.9 && t < 14.62 ? kf(t, [[12.9, 0], [14.5, .2]]) : 0; progress(x, t / 30 - back);
    // Kommentar-Zettel (Szene 9)
    if (t > 18.5 && t < 21.0) [['lol', 18.7], ['Teil 2?', 19.2], ['bin das ich?', 19.7], ['ich bleib', 20.2]].forEach(([s_, t0], i) => { const k = seg(t, t0, t0 + 1.6); if (k <= 0) return; note(x, s_, lerp(BTN.x - 60, 520 + (i % 2) * 180, easeIO(k)), lerp(BTN.bub, 560 + i * 120, easeIO(k)), (i % 2 ? .08 : -.08) + Math.sin(t * 2 + i) * .03, k) });
    if (t > 13.0 && t < 14.6) { x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); for (const o of [0, 70]) { x.moveTo(330 + o, 760); x.lineTo(270 + o, 800); x.lineTo(330 + o, 840); } x.fill() }
    comp([['mid', 0]]);
    // Rückspulen: Streifen
    if (t > 13.0 && t < 14.6) { ctx.setTransform(1, 0, 0, 1, 0, 0); const r = rng(Math.floor(t * 30)); ctx.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 6; i++) ctx.fillRect(0, r() * H, W, 6 + r() * 20) }
    glass(t, s == 0 || s == 11 ? 1.6 : 1);
    if (p._knock > .3) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = `rgba(255,255,255,${(p._knock - .3) * .6})`; ctx.lineWidth = 4; const h = h2w(p, 'r'), sx = W / 2 + (h[0] - cam.x) * cam.z, sy = H / 2 + (h[1] - cam.y) * cam.z; for (const r of [60, 100]) { ctx.beginPath(); ctx.arc(sx, sy, r * p._knock, 0, 7); ctx.stroke() } }
    captions(t) } };
// Ton-Ereignisse (audio.py liest sie über window.EVENTS)
for (const k of [.3, .75]) say(k, 'knock'); say(4.12, 'plop'); say(5.6, 'creak'); say(6.33, 'boing'); say(6.95, 'thud');
for (const k of [8.15, 8.55, 9.15, 9.55, 10.15]) say(k, 'click'); say(10.95, 'meow'); say(11.55, 'slide'); say(12.25, 'thud');
say(12.95, 'rewind'); say(14.6, 'stop'); for (const k of [16.4, 16.75, 17.1, 17.45, 17.8, 18.15]) say(k, 'swipe');
[18.7, 19.2, 19.7, 20.2].forEach((k, i) => say(k, 'pop', { i })); say(21.05, 'cloth'); say(27.65, 'cloth'); say(24.6, 'breath');
for (const k of [1.75, 2.05, 3.5, 3.68, 3.86, 15.55, 15.75, 15.95, 16.15]) say(k, 'step');

