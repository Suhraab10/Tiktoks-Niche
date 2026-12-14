// Video 51 „1 Billion an einem Tag“ – 2D-Stickman (Engine des /stickman-Plugins, Hochformat 1080×1920).
// Eine Figur (HERO), jede Szene ist eine Kamera auf ihr Set. Zeiten kommen aus timing.js (T).
const FY = 1250, HS = .85, HX = 540;               // Bodenlinie, Figurgröße, Standort der Hauptfigur
const FONT = '"Lilita One", Arial, sans-serif';
const BLINKS = []; for (let b = .7; b < 62; b += 2.9 + ((b * 7) % 1.3)) BLINKS.push(b);

// ---------- Grundformen ----------
function fill(x, top, bot, y0 = -1600, y1 = 3600) { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot); x.fillStyle = g; x.fillRect(-2000, y0, 5100, y1 - y0) }
function grad(x, y0, y1, stops, x0 = -2000, x1 = 3100) { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); x.fillStyle = g; x.fillRect(x0, y0, x1 - x0, y1 - y0) }
function txt(x, s, cx, cy, size, col, stroke, align = 'center') { x.font = `${size}px ${FONT}`; x.textAlign = align; x.textBaseline = 'middle'; if (stroke) { x.lineJoin = 'round'; x.strokeStyle = stroke; x.lineWidth = size * .18; x.strokeText(s, cx, cy) } x.fillStyle = col; x.fillText(s, cx, cy) }
function sign(x, cx, cy, w, h, s, bg, fg, size) { x.fillStyle = 'rgba(10,6,24,.35)'; x.beginPath(); x.roundRect(cx - w / 2 + 8, cy - h / 2 + 10, w, h, 18); x.fill(); x.fillStyle = bg; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, 18); x.fill(); txt(x, s, cx, cy + 4, size, fg) }
function duskSky(x, k = 0) { fill(x, ['#3F3480', '#2a2350', '#141030'][k], ['#FF9B7A', '#C96BB0', '#2C2358'][k], -1600, 1200) }
function skyline(x, base, seed, col, hmax, win, x0 = -900, x1 = 2000) { const r = rng(seed); let px = x0; while (px < x1) { const bw = 90 + r() * 150, bh = 160 + r() * hmax; x.fillStyle = col; x.fillRect(px, base - bh, bw, bh + 60); for (let j = base - bh + 34; j < base - 30; j += 56) for (let i = px + 18; i < px + bw - 24; i += 42) { const on = r() < .45; if (win && on) { x.fillStyle = win; x.fillRect(i, j, 16, 24) } } px += bw } }
function ground(x, y, top, bot) { grad(x, y, y + 1800, [top, bot]) }
function bills(x, t, t0, n = 60, area = [-200, 1300]) { const r = rng(5); for (let i = 0; i < n; i++) { const bx = area[0] + r() * (area[1] - area[0]), sp = 380 + r() * 300, ph = r() * 6, del = r() * 1.6, y = -300 + (t - t0 - del) * sp; if (y < -280 || y > 2100) continue; x.save(); x.translate(bx + Math.sin(t * 2 + ph) * 40, y); x.rotate(Math.sin(t * 3 + ph) * .6); x.fillStyle = '#5BBF6A'; x.fillRect(-42, -22, 84, 44); x.fillStyle = '#3E9A50'; x.fillRect(-30, -12, 60, 24); x.fillStyle = '#CFEFC8'; x.fillRect(-10, -8, 20, 16); x.restore() } }
// „GEKAUFT!“-Stempel: knallt bei t0 rein
function stamp(x, t, t0, cx, cy, s = 1, word = 'GEKAUFT!') { if (t < t0) return; const k = ease(seg(t, t0, t0 + .18)), sc = s * lerp(2.6, 1, k); x.save(); x.translate(cx, cy); x.rotate(-.16); x.scale(sc, sc); x.globalAlpha = lerp(0, .95, k); x.strokeStyle = '#E4493F'; x.lineWidth = 14; x.beginPath(); x.roundRect(-250, -70, 500, 140, 20); x.stroke(); txt(x, word, 0, 6, 96, '#E4493F'); x.restore() }
function flash(t, t0, dur = .18, col = '255,248,225', k = .55) { if (t < t0 - .02 || t > t0 + dur) return; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(${col},${k * (1 - (t - t0) / dur)})`; ctx.fillRect(0, 0, W, H) }

const bgx = (cam, pf) => { const x = L.bg.getContext('2d'); camT(x, cam, pf); return x };
// ---------- Requisiten ----------
function car(x, cx, gy, s, col, flip = 1) { x.save(); x.translate(cx, gy); x.scale(s * flip, s); softShadow(x, 0, -8, 250, 18, .45);
  x.fillStyle = col; x.beginPath(); x.moveTo(-240, -34); x.quadraticCurveTo(-246, -96, -180, -102); x.lineTo(-96, -110); x.quadraticCurveTo(-30, -172, 58, -166); x.quadraticCurveTo(142, -152, 196, -104); x.quadraticCurveTo(250, -96, 250, -50); x.lineTo(250, -34); x.closePath(); x.fill();
  x.fillStyle = '#BFD8EA'; x.beginPath(); x.moveTo(-62, -112); x.quadraticCurveTo(-8, -156, 56, -153); x.quadraticCurveTo(118, -142, 160, -110); x.closePath(); x.fill(); x.fillStyle = col; x.fillRect(44, -156, 12, 46);
  x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(-240, -62, 490, 12); x.fillStyle = '#FFF2C8'; x.beginPath(); x.roundRect(214, -90, 32, 14, 6); x.fill(); x.fillStyle = '#E4493F'; x.fillRect(-244, -92, 12, 18);
  for (const wx of [-146, 154]) { x.fillStyle = '#14111F'; x.beginPath(); x.arc(wx, -34, 46, 0, 7); x.fill(); x.fillStyle = '#8A87A0'; x.beginPath(); x.arc(wx, -34, 19, 0, 7); x.fill() } x.restore() }
function jet(x, cx, cy, s, a = 0) { x.save(); x.translate(cx, cy); x.rotate(a); x.scale(s, s);
  x.fillStyle = '#C9C3D8'; x.beginPath(); x.moveTo(-40, 10); x.lineTo(90, 10); x.lineTo(-60, 150); x.lineTo(-120, 150); x.closePath(); x.fill();
  x.fillStyle = '#F4F0FA'; x.beginPath(); x.roundRect(-280, -34, 540, 68, 34); x.fill(); x.beginPath(); x.moveTo(250, -34); x.quadraticCurveTo(330, -10, 320, 6); x.lineTo(250, 34); x.fill();
  x.fillStyle = '#F6B73C'; x.fillRect(-280, 6, 560, 10); x.fillStyle = '#F4F0FA'; x.beginPath(); x.moveTo(-270, -30); x.lineTo(-310, -150); x.lineTo(-240, -150); x.lineTo(-190, -30); x.closePath(); x.fill();
  x.fillStyle = '#3A5C9A'; for (let i = 0; i < 8; i++) { x.beginPath(); x.roundRect(-170 + i * 46, -16, 22, 16, 6); x.fill() } x.restore() }
function yacht(x, cx, wy, s) { x.save(); x.translate(cx, wy); x.scale(s, s);
  x.fillStyle = '#F4F0FA'; x.beginPath(); x.moveTo(-520, -110); x.lineTo(560, -110); x.lineTo(470, 40); x.lineTo(-460, 40); x.closePath(); x.fill(); x.fillStyle = '#223A6C'; x.fillRect(-500, -40, 1010, 22);
  for (const [w, y, o] of [[820, -200, -40], [620, -280, -60], [400, -350, -80]]) { x.fillStyle = '#ECE6F4'; x.beginPath(); x.roundRect(-w / 2 + o, y, w, 92, 14); x.fill(); x.fillStyle = '#2A2848'; x.fillRect(-w / 2 + o + 30, y + 26, w - 60, 34) }
  x.fillStyle = '#3A3854'; x.fillRect(-300, -372, 300, 22); x.fillStyle = '#F6B73C'; txt(x, 'H', -150, -384, 40, '#F6B73C'); x.restore() }
function heli(x, cx, cy, s, t) { x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = '#2A1838'; x.fillRect(-6, -78, 12, 30); x.fillRect(-90, 52, 180, 10);
  x.fillStyle = '#E4493F'; x.beginPath(); x.ellipse(0, 0, 110, 64, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(-80, -10); x.lineTo(-260, -20); x.lineTo(-260, 6); x.lineTo(-80, 30); x.fill();
  x.fillStyle = '#BFD8EA'; x.beginPath(); x.ellipse(50, -10, 50, 34, 0, 0, 7); x.fill(); x.fillStyle = '#2A1838'; x.fillRect(-60, 40, 8, 16); x.fillRect(52, 40, 8, 16);
  const w = Math.abs(Math.sin(t * 38)); x.fillStyle = 'rgba(30,20,50,.7)'; x.fillRect(-230 * w - 20, -82, 460 * w + 40, 8); x.fillRect(-270, -40, 14, 50 * w + 10); x.restore() }
function sea(x, y, t, night = 0) { grad(x, y, y + 1500, night ? ['#1E2A5A', '#0C1230'] : ['#2DB2AE', '#18566E']); x.fillStyle = night ? 'rgba(160,180,255,.18)' : 'rgba(230,250,255,.35)'; const r = rng(41); for (let i = 0; i < 70; i++) { const wy = y + 20 + r() * 1300, wx = ((r() * 2400 + t * (30 + wy * .02)) % 2400) - 600, l = 40 + (wy - y) * .08; x.fillRect(wx, wy, l, 5) } }
function palm(x, px, gy, s, t = 0) { x.save(); x.translate(px, gy); x.scale(s, s); x.strokeStyle = '#8A5A3A'; x.lineWidth = 34; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(30, -220, -10, -430); x.stroke();
  x.fillStyle = '#2E9A5A'; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .55 + Math.sin(t * 1.5 + i) * .04; x.save(); x.translate(-10, -430); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(110, -60, 230, 30); x.quadraticCurveTo(110, -10, 0, 18); x.fill(); x.restore() } x.restore() }
function ball(x, cx, cy, r) { x.fillStyle = '#F07A2A'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = '#5A2A10'; x.lineWidth = r * .08; x.beginPath(); x.moveTo(cx - r, cy); x.lineTo(cx + r, cy); x.moveTo(cx, cy - r); x.lineTo(cx, cy + r); x.stroke() }
function jersey(x, cx, cy, s, col, trim, num, name, k) { if (k <= 0) return; x.save(); x.translate(cx, cy); const sc = s * lerp(.2, 1, easeIO(k)); x.scale(sc, sc); x.globalAlpha = clamp(k * 3);
  x.fillStyle = col; x.beginPath(); x.moveTo(-90, -120); x.lineTo(-40, -130); x.quadraticCurveTo(0, -90, 40, -130); x.lineTo(90, -120); x.lineTo(90, 130); x.lineTo(-90, 130); x.closePath(); x.fill();
  x.strokeStyle = trim; x.lineWidth = 12; x.beginPath(); x.moveTo(-40, -128); x.quadraticCurveTo(0, -86, 40, -128); x.stroke(); txt(x, num, 0, 10, 110, trim); txt(x, name, 0, 180, 44, '#fff', '#17141F'); x.restore() }
function shield(x, cx, cy, s, c1, c2, k) { if (k <= 0) return; x.save(); x.translate(cx, cy); x.scale(s * easeIO(k), s * easeIO(k)); x.fillStyle = c1; x.beginPath(); x.moveTo(-50, -60); x.lineTo(50, -60); x.lineTo(50, 10); x.quadraticCurveTo(40, 55, 0, 70); x.quadraticCurveTo(-40, 55, -50, 10); x.closePath(); x.fill(); x.fillStyle = c2; x.fillRect(-14, -60, 28, 120); x.restore() }
function phone(x, cx, cy, s, a, lines, glow = 1) { x.save(); x.translate(cx, cy); x.rotate(a); x.scale(s, s); x.fillStyle = '#17141F'; x.beginPath(); x.roundRect(-70, -140, 140, 280, 22); x.fill(); const g = x.createLinearGradient(0, -120, 0, 120); g.addColorStop(0, `rgba(90,200,255,${glow})`); g.addColorStop(1, `rgba(40,90,200,${glow})`); x.fillStyle = g; x.beginPath(); x.roundRect(-60, -126, 120, 252, 14); x.fill(); lines.forEach((l, i) => txt(x, l[0], 0, (lines.length > 4 ? -95 : -60) + i * (lines.length > 4 ? 46 : 56), l[1], '#fff')); x.restore() }
function tower(x, cx, gy) { x.fillStyle = '#3A5C9A'; x.fillRect(cx - 300, gy - 1500, 600, 1500); x.fillStyle = '#6FA6D8'; for (let j = 0; j < 22; j++) for (let i = 0; i < 6; i++) x.fillRect(cx - 270 + i * 92, gy - 1460 + j * 66, 72, 46);
  x.fillStyle = '#E4493F'; x.beginPath(); x.moveTo(cx, gy - 1010); x.bezierCurveTo(cx + 150, gy - 1110, cx + 220, gy - 900, cx + 120, gy - 790); x.bezierCurveTo(cx + 70, gy - 740, cx + 20, gy - 760, cx, gy - 770); x.bezierCurveTo(cx - 20, gy - 760, cx - 70, gy - 740, cx - 120, gy - 790); x.bezierCurveTo(cx - 220, gy - 900, cx - 150, gy - 1110, cx, gy - 1010); x.fill();
  x.fillStyle = '#3E9A50'; x.beginPath(); x.ellipse(cx + 36, gy - 1060, 22, 50, .6, 0, 7); x.fill(); sign(x, cx, gy - 640, 440, 110, 'APPLE', '#F4F0FA', '#17141F', 80) }
function bench(x, cx, gy, part) { x.fillStyle = '#5A2F2A'; if (part == 'back') { x.fillRect(cx - 300, gy - 330, 600, 30); x.fillRect(cx - 300, gy - 270, 600, 30); x.fillRect(cx - 280, gy - 340, 20, 200); x.fillRect(cx + 260, gy - 340, 20, 200) } else { x.fillStyle = '#7A4234'; x.fillRect(cx - 320, gy - 190, 640, 34); x.fillStyle = '#2A1838'; x.fillRect(cx - 290, gy - 156, 22, 156); x.fillRect(cx + 268, gy - 156, 22, 156) } }
function lamp(x, lx, gy, on) { x.fillStyle = '#2A1838'; x.fillRect(lx - 8, gy - 820, 16, 820); x.fillRect(lx - 8, gy - 820, 90, 12); x.fillStyle = on ? '#FFE3A6' : '#8A87A0'; x.beginPath(); x.moveTo(lx + 40, gy - 808); x.lineTo(lx + 120, gy - 808); x.lineTo(lx + 104, gy - 784); x.lineTo(lx + 56, gy - 784); x.closePath(); x.fill(); if (on) { const g = x.createLinearGradient(0, gy - 784, 0, gy); g.addColorStop(0, 'rgba(255,214,150,.35)'); g.addColorStop(1, 'rgba(255,200,130,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(lx + 56, gy - 784); x.lineTo(lx + 104, gy - 784); x.lineTo(lx + 320, gy); x.lineTo(lx - 160, gy); x.closePath(); x.fill() } }
function stars(x, n = 80) { const r = rng(12); x.fillStyle = 'rgba(255,250,230,.8)'; for (let i = 0; i < n; i++) x.fillRect(-600 + r() * 2300, -900 + r() * 1500, 4, 4) }

// ---------- Hauptfigur ----------
const breath = t => t * 2.2;
function hero(t, o = {}) { return Object.assign({ x: HX, y: standY(FY, HS), s: HS, face: 1, breath: breath(t), blink: blinkAt(t, BLINKS), mouth: .6, look: 0, lookY: .1, brow: .2, time: t }, o) }
function headW(p) { return [p.x + (p.headX || 0) * p.s, p.y + (-HR - 20 + (p.headY || 0)) * p.s] }
const crowd = [GUEST_A, GUEST_B, WOMAN, FRIEND, GUEST_B, WOMAN, GUEST_A];

// ---------- Kamera-Helfer ----------
const C = (x, y, z, b = [3, 0]) => ({ x, y, z, b });
const push = (u, a, b) => C(lerp(a[0], b[0], easeIO(u)), lerp(a[1], b[1], easeIO(u)), lerp(a[2], b[2], easeIO(u)), a[3] || [3, 0]);
const faceCam = (p, z0, z1, u, dy = 70) => { const h = headW(p); return C(h[0], h[1] + dy, lerp(z0, z1, easeIO(u)), [14, 0]) };

// ---------- Szenen ----------
function street(x, t, k = 0, cam) { const b = layer('bg', cam, .55); duskSky(b, k); if (k == 2) stars(b); skyline(b, 1000, 3, k == 2 ? '#241C48' : '#7D4C93', 600, k == 2 ? '#FFD08A' : 'rgba(255,214,150,.7)'); skyline(b, 1080, 8, k == 2 ? '#1A1436' : '#4C2D63', 400, '#FFC87E');
  ground(x, FY - 120, k == 2 ? '#2A2248' : '#42305F', k == 2 ? '#120E24' : '#231B3A'); x.fillStyle = k == 2 ? '#3A3060' : '#6C5A82'; x.fillRect(-2000, FY - 30, 5100, 16); x.fillStyle = 'rgba(255,220,170,.25)'; for (let i = -6; i < 14; i++) x.fillRect(i * 220, FY + 260, 110, 10) }

const S = [];  // [t0, cam(u,t), draw(x,t,u,cam)]
const shot = (t0, cam, draw) => S.push({ t0, cam, draw });
// ===== Video 52 „Jede Nacht 10× länger schlafen“ – ein Zimmer, das sich mit jeder Nacht verändert =====
const BED = { x0: 160, x1: 900, top: FY - 330 };   // Matratzen-Oberkante
const SLX = 330, SLY = BED.top - 92;                // Kopf-/Rumpf-Lage beim Schlafen
const NIGHTS = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7'];
const era = t => { let e = 0; NIGHTS.forEach((k, i) => { if (t >= T[k]) e = i }); return e };

// Fenster: Himmel je nach Zustand (day, night, snow, fire, future, lapse)
function windowView(x, t, mode, wx = 600, wy = 330, ww = 360, wh = 420) { x.save(); x.beginPath(); x.rect(wx, wy, ww, wh); x.clip();
  const lapse = mode == 'lapse' ? (Math.sin(t * 9) > 0 ? 'day' : 'night') : mode;
  const sky = { day: ['#7FC8F0', '#FFE3A6'], night: ['#0E0B26', '#2A2358'], snow: ['#9AA8C8', '#D8E0F0'], fire: ['#0E0B26', '#3A2358'], future: ['#2A1050', '#E46AB0'] }[lapse];
  grad(x, wy, wy + wh, sky, wx, wx + ww); if (lapse == 'night' || lapse == 'fire') { x.fillStyle = '#F2E3C8'; x.beginPath(); x.arc(wx + 260, wy + 90, 34, 0, 7); x.fill() } else if (lapse == 'day') { x.fillStyle = '#FFF0B0'; x.beginPath(); x.arc(wx + 250, wy + 100, 44, 0, 7); x.fill() }
  const fut = mode == 'future'; skyline(x, wy + wh, fut ? 17 : 3, fut ? '#3A1C6A' : lapse == 'day' ? '#8A7AB8' : '#1A1436', fut ? 380 : 120, fut ? '#7DF9FF' : 'rgba(255,214,150,.8)', wx - 50, wx + ww + 50);
  if (fut) for (let i = 0; i < 3; i++) { const fx = ((t * 120 + i * 160) % (ww + 200)) + wx - 100; x.fillStyle = '#7DF9FF'; x.beginPath(); x.roundRect(fx, wy + 120 + i * 70, 70, 22, 11); x.fill() }
  if (lapse == 'snow') { x.fillStyle = '#fff'; const r = rng(4); for (let i = 0; i < 60; i++) { const sx = wx + r() * ww, sy = wy + ((r() * wh + t * (40 + r() * 40)) % wh); x.fillRect(sx, sy, 6, 6) } }
  if (mode == 'fire') { for (let i = 0; i < 3; i++) { const k = ((t * .8 + i * .33) % 1), fx = wx + 80 + i * 100, fy = wy + 200 - k * 60; x.strokeStyle = ['#FF6B5E', '#F6B73C', '#7DF9FF'][i]; x.globalAlpha = 1 - k; x.lineWidth = 5; for (let j = 0; j < 10; j++) { const a = j / 10 * 6.283; x.beginPath(); x.moveTo(fx + Math.cos(a) * k * 20, fy + Math.sin(a) * k * 20); x.lineTo(fx + Math.cos(a) * k * 70, fy + Math.sin(a) * k * 70); x.stroke() } x.globalAlpha = 1 } }
  x.restore(); x.strokeStyle = '#241736'; x.lineWidth = 18; x.strokeRect(wx, wy, ww, wh); x.lineWidth = 9; x.beginPath(); x.moveTo(wx + ww / 2, wy); x.lineTo(wx + ww / 2, wy + wh); x.stroke() }
// Das Zimmer. e = Zustand (0..6), w = Fenster-Modus
function bedroom(x, t, cam, w = 'night', e = 0) { const b = layer('bg', cam, .8); const fut = e >= 5;
  fill(b, fut ? '#E8E4F4' : '#4C3A7A', fut ? '#B8B0D8' : '#6A4A8A'); windowView(b, t, w);
  b.fillStyle = fut ? '#CFC8E8' : '#F2E3C8'; b.beginPath(); b.roundRect(140, 360, 190, 230, 10); b.fill(); txt(b, ['MO', 'DO', 'JAN', 'DEZ', '2036', '2127', '3040'][e], 235, 450, 70, '#E4493F'); txt(b, 'KALENDER', 235, 540, 24, '#17141F');
  if (e >= 2 && e < 5) { b.strokeStyle = 'rgba(240,240,255,.5)'; b.lineWidth = 2; for (let i = 0; i < 6; i++) { b.beginPath(); b.moveTo(0, 0); b.lineTo(80 + i * 26, 120 - i * 14); b.stroke() } }
  if (e == 4) { b.strokeStyle = '#3E9A50'; b.lineWidth = 14; b.lineCap = 'round'; for (let i = 0; i < 5; i++) { b.beginPath(); b.moveTo(i * 230, -50); b.bezierCurveTo(i * 230 + 60, 200, i * 230 - 40, 380, i * 230 + 30, 600 + i * 40); b.stroke() } }
  ground(x, FY - 140, fut ? '#D8D0EC' : '#8A4A5A', fut ? '#9A90C0' : '#4C2D50'); x.fillStyle = fut ? '#FFFFFF' : '#E9D5BE'; x.fillRect(-2000, FY - 150, 5100, 14) }
function bedFrame(x, e = 0) { const fut = e >= 5; x.fillStyle = fut ? '#7DF9FF' : '#5A2F2A'; x.beginPath(); x.roundRect(BED.x0 - 40, BED.top - 260, 50, 260 + 150, 12); x.fill();
  x.fillStyle = fut ? '#F4F0FA' : '#7A4234'; x.fillRect(BED.x0 - 20, BED.top + 40, BED.x1 - BED.x0 + 40, 70); x.fillStyle = fut ? '#9A90C0' : '#3A2030'; x.fillRect(BED.x0, BED.top + 110, 26, 140); x.fillRect(BED.x1 - 26, BED.top + 110, 26, 140);
  x.fillStyle = '#F4F0FA'; x.beginPath(); x.roundRect(BED.x0, BED.top, BED.x1 - BED.x0, 50, 18); x.fill(); x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(BED.x0 + 10, BED.top - 60, 170, 70, 30); x.fill() }
function blanket(x, e = 0) { x.fillStyle = ['#3A5C9A', '#3A5C9A', '#4A5C8A', '#5A6C9A', '#4A7A5A', '#5AC8D8', '#5AC8D8'][e]; x.beginPath(); x.roundRect(SLX + 40, BED.top - 175, BED.x1 - SLX - 20, 235, 40); x.fill(); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(SLX + 40, BED.top - 130, BED.x1 - SLX - 20, 14) }
// Schlafende Figur (liegend, Kopf links). Bart wächst mit e.
function sleeper(x, t, cam, o = {}) { x.save(); x.translate(SLX, SLY); x.rotate(-Math.PI / 2); const p = hero(t, Object.assign({ x: 0, y: 0, noLegs: true, blink: 1, mouth: .2, brow: 0 }, o)); drawPerson(x, HERO, p); x.restore(); report('h', { x: SLX, y: SLY, s: HS }) }
function zzz(x, t, n = 3, sp = 1) { for (let i = 0; i < n; i++) { const k = ((t * .5 * sp + i / n) % 1); txt(x, 'Z', SLX - 160 - k * 60 + Math.sin(t * 2 + i) * 20, SLY - 120 - k * 360, 50 + k * 50, `rgba(255,255,255,${1 - k})`, `rgba(23,20,31,${1 - k})`) } }
function beard(x, p, len) { if (len <= 0) return; const h = headW(p); x.fillStyle = '#5A3A2A'; x.beginPath(); x.moveTo(h[0] - 70 * p.s, h[1] + 30 * p.s); x.quadraticCurveTo(h[0] - 60 * p.s, h[1] + (90 + len) * p.s, h[0], h[1] + (110 + len) * p.s); x.quadraticCurveTo(h[0] + 60 * p.s, h[1] + (90 + len) * p.s, h[0] + 70 * p.s, h[1] + 30 * p.s); x.quadraticCurveTo(h[0], h[1] + 90 * p.s, h[0] - 70 * p.s, h[1] + 30 * p.s); x.fill() }
function alarm(x, cx, cy, t, ring) { const sh = ring ? Math.sin(t * 50) * 8 : 0; x.save(); x.translate(cx + sh, cy); x.fillStyle = '#E4493F'; x.beginPath(); x.arc(0, 0, 54, 0, 7); x.fill(); x.fillStyle = '#F4F0FA'; x.beginPath(); x.arc(0, 0, 42, 0, 7); x.fill(); x.strokeStyle = '#17141F'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -30); x.moveTo(0, 0); x.lineTo(22, 0); x.stroke(); x.fillStyle = '#E4493F'; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * 40, -46, 18, 0, 7); x.fill() } x.restore();
  if (ring) { x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 5; for (const s of [-1, 1]) for (let i = 1; i < 3; i++) { x.beginPath(); x.arc(cx, cy, 60 + i * 22, s > 0 ? -.5 : Math.PI - .5, s > 0 ? .5 : Math.PI + .5); x.stroke() } } }
function nightstand(x, e) { x.fillStyle = e >= 5 ? '#F4F0FA' : '#7A4234'; x.fillRect(930, FY - 330, 140, 190); x.fillStyle = 'rgba(0,0,0,.15)'; x.fillRect(945, FY - 270, 110, 8) }
function fridge(x, t, open, k) { x.fillStyle = '#E4E0EC'; x.beginPath(); x.roundRect(620, FY - 720, 300, 580, 20); x.fill(); if (open) { x.fillStyle = '#5BBF6A'; x.fillRect(640, FY - 700, 260, 540); const b = Math.sin(t * 5) * 10;
  x.fillStyle = '#3E9A50'; x.beginPath(); x.ellipse(770, FY - 430 + b, 110 * k, 140 * k, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; for (const s of [-1, 1]) { x.beginPath(); x.arc(770 + s * 40, FY - 470 + b, 22 * k, 0, 7); x.fill() } x.fillStyle = '#17141F'; for (const s of [-1, 1]) { x.beginPath(); x.arc(770 + s * 40, FY - 466 + b, 10 * k, 0, 7); x.fill() } x.beginPath(); x.ellipse(770, FY - 400 + b, 30 * k, 18 * k, 0, 0, 7); x.fill();
  x.fillStyle = '#C9C3D8'; x.beginPath(); x.moveTo(920, FY - 720); x.lineTo(1060, FY - 760); x.lineTo(1060, FY - 100); x.lineTo(920, FY - 140); x.closePath(); x.fill() } else { x.fillStyle = '#B8B0CC'; x.fillRect(880, FY - 600, 14, 120) } }
function cake(x, cx, gy) { x.fillStyle = '#F4F0FA'; x.beginPath(); x.roundRect(cx - 110, gy - 120, 220, 120, 14); x.fill(); x.fillStyle = '#FF8FB0'; x.fillRect(cx - 110, gy - 120, 220, 26); x.fillStyle = '#C9C3D8'; for (let i = 0; i < 4; i++) x.fillRect(cx - 70 + i * 46, gy - 170, 12, 50); x.fillStyle = 'rgba(200,200,220,.5)'; x.beginPath(); x.ellipse(cx, gy - 128, 140, 12, 0, 0, 7); x.fill() }
function xtree(x, cx, gy) { x.fillStyle = '#8A6A3A'; x.beginPath(); x.moveTo(cx, gy - 520); x.lineTo(cx + 150, gy - 60); x.lineTo(cx - 150, gy - 60); x.closePath(); x.fill(); x.fillStyle = '#5A2F2A'; x.fillRect(cx - 20, gy - 60, 40, 60); x.fillStyle = '#A0804A'; for (let i = 0; i < 9; i++) x.fillRect(cx - 120 + (i * 37) % 240, gy - 30, 18, 6) }
function cups(x, cx, gy, n) { for (let i = 0; i < n; i++) { const row = Math.floor(i / 7), col = i % 7; drawCup(x, cx - 390 + col * 120 + (row % 2) * 50, gy + 40 - row * 50, .6) } }
function robot(x, cx, gy, s, t, ph = 0) { x.save(); x.translate(cx, gy); x.scale(s, s); const b = Math.sin(t * 4 + ph) * 6; x.fillStyle = '#C9C3D8'; x.fillRect(-26, -120, 20, 120); x.fillRect(6, -120, 20, 120); x.beginPath(); x.roundRect(-70, -320 + b, 140, 200, 20); x.fill(); x.beginPath(); x.roundRect(-55, -430 + b, 110, 100, 20); x.fill(); x.fillStyle = '#7DF9FF'; x.fillRect(-36, -395 + b, 72, 22); x.fillStyle = '#9A90C0'; x.fillRect(-100, -300 + b, 30, 140); x.fillRect(70, -300 + b, 30, 140); x.restore() }
function hover(x, cx, cy, s, col) { x.save(); x.translate(cx, cy); x.scale(s, s); const g = x.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, 'rgba(125,249,255,.6)'); g.addColorStop(1, 'rgba(125,249,255,0)'); x.fillStyle = g; x.fillRect(-180, 0, 360, 120); x.restore(); car(x, cx, cy, s, col) }
function museum(x, t, cam) { const b = layer('bg', cam, .7); fill(b, '#E8E4F4', '#B8B0D8'); for (const c of [100, 980]) { b.fillStyle = '#D8D0EC'; b.fillRect(c - 70, 0, 140, 1400) } b.fillStyle = '#9A90C0'; b.fillRect(-500, 120, 2100, 40); ground(x, FY - 140, '#C8BCD8', '#8A80B0'); x.fillStyle = 'rgba(255,255,255,.4)'; for (let i = -6; i < 12; i++) x.fillRect(i * 200, FY - 140, 4, 1800) }
function glassCase(x) { x.fillStyle = 'rgba(190,240,255,.22)'; x.fillRect(BED.x0 - 70, BED.top - 470, BED.x1 - BED.x0 + 140, 720); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 8; x.strokeRect(BED.x0 - 70, BED.top - 470, BED.x1 - BED.x0 + 140, 720); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(BED.x0, BED.top - 450); x.lineTo(BED.x0 + 60, BED.top - 450); x.lineTo(BED.x0 - 20, BED.top + 230); x.lineTo(BED.x0 - 60, BED.top + 230); x.closePath(); x.fill() }
function plaque(x) { sign(x, 540, BED.top - 560, 860, 120, 'DER MANN, DER NICHT AUFWACHT', '#17141F', '#F6B73C', 50) }
const VIS = [GUEST_A, WOMAN, GUEST_B, FRIEND, WOMAN];
function visitors(x, t, cam, front = 1) { VIS.forEach((ch, i) => { const cx = -60 + i * 300; actor(x, 'v' + i, ch, { x: cx, y: standY(FY + 420, .6), s: .6, face: i % 2 ? -1 : 1, breath: t * 2 + i, look: 0, lookY: -.4, mouth: kf(t, [[0, .4], [T.muede, .4], [T.muede + .5, -.4]]), open: i == 2 ? .3 : 0, time: t }, cam) }) }
const CARC = ['#E4493F', '#F6B73C', '#2DB2AE', '#7A56A0', '#3A5C9A', '#5BBF6A', '#F4F0FA', '#17141F'];
const wakeHero = (t, o = {}) => hero(t, Object.assign({ x: 820 }, o));

// ---------- Shots ----------
// 0) Hook: er schläft, Kamera fährt ran
shot(0, (u) => push(u, [540, 900, .95], [480, 860, 1.25]), (x, t, u, cam) => { bedroom(x, t, cam, 'night', 0); bedFrame(x); sleeper(x, t, cam); blanket(x); zzz(x, t); nightstand(x, 0); alarm(x, 1000, FY - 390, t, 0) });
// 1) Nacht 1: Wecker, Kaffee, alles normal
shot(T.n1, (u) => push(u, [560, 860, 1.0], [620, 860, 1.1]), (x, t, u, cam) => { const up = t > T.wecker + .5; bedroom(x, t, cam, 'day', 0); bedFrame(x); if (!up) { sleeper(x, t, cam, { blink: t > T.wecker ? 0 : 1, open: t > T.wecker ? .5 : 0 }); blanket(x) } else { blanket(x); const p = wakeHero(t, { tuck: { r: true }, hands: { r: [70, 70] }, laugh: t > T.normal ? 1 : 0, mouth: 1 }); actor(x, 'h', HERO, p, cam); const h = h2w(p, 'r'); drawCup(x, h[0] + 12, h[1] + 30, .85); cupGrip(x, h[0], h[1], 0, HERO, .85) } nightstand(x, 0); alarm(x, 1000, FY - 390, t, t > T.wecker && t < T.wecker + .9) });
// 2) Nacht 2: Augen auf – Donnerstag
shot(T.n2, (u) => push(u, [480, 900, 1.05], [380, 760, 1.6]), (x, t, u, cam) => { bedroom(x, t, cam, 'day', 1); bedFrame(x); const aw = t > T.donn; sleeper(x, t, cam, { blink: aw ? 0 : 1, wide: aw ? 1.2 : 0, open: aw ? .6 : 0, brow: aw ? 1 : 0 }); blanket(x); if (!aw) zzz(x, t, 3, 2); nightstand(x, 1) });
// 3) 47 verpasste Anrufe – Handy-Insert
shot(T.anrufe, (u) => push(u, [560, 820, 1.6], [560, 800, 1.75]), (x, t, u, cam) => { bedroom(x, t, cam, 'day', 1); const p = hero(t, { x: 400, tuck: { r: true }, hands: { r: [150, 30] }, brow: 1.1, sad: .8, open: .5, wide: 1, look: .6, lookY: .4 }); actor(x, 'h', HERO, p, cam); const h = h2w(p, 'r');
  const L = [['47', 64], ['ANRUFE', 22]]; if (t > T.chef) L.push(['Chef', 26]); if (t > T.mutter) L.push(['Mama', 26]); if (t > T.polizei) L.push(['POLIZEI', 26]); phone(x, h[0] + 60, h[1] - 160, 1.05, -.08, L.map((l, i) => [l[0], l[1]])); gripHand(x, h[0], h[1], -1.2, HERO, .85) });
// 4) Nacht 3: Zeitraffer-Schlaf
shot(T.n3, (u) => push(u, [540, 860, 1.0], [540, 880, .9]), (x, t, u, cam) => { bedroom(x, t, cam, 'lapse', 2); bedFrame(x); sleeper(x, t, cam); blanket(x, 2); zzz(x, t, 4, 3); nightstand(x, 2); });
// 5) Bart, lebender Kühlschrank, gefeuert
shot(T.bart, (u) => push(u, [540, 840, 1.05], [600, 860, 1.0]), (x, t, u, cam) => { bedroom(x, t, cam, 'day', 2); fridge(x, t, t > T.kuehl, ease(seg(t, T.kuehl, T.kuehl + .4))); const p = hero(t, { x: 330, look: t > T.kuehl ? .8 : 0, brow: 1, sad: t > T.gefeuert ? 1.2 : .3, open: t > T.kuehl && t < T.gefeuert ? .6 : 0, mouth: t > T.gefeuert ? -.8 : .3 }); actor(x, 'h', HERO, p, cam); beard(x, p, 240) });
// 6) Abo-Pause
shot(T.abo, (u) => push(u, [540, 860, 1.5], [540, 840, 1.65]), (x, t, u, cam) => { bedroom(x, t, cam, 'day', 2); const up = ease(seg(t, T.abo + .2, T.abo + .6)); const p = hero(t, { hands: { r: [lerp(96, 120, up), lerp(222, -150, up)] }, showH: { r: up > .5 }, mouth: 1, brow: .6 }); actor(x, 'h', HERO, p, cam); beard(x, p, 240) });
// 7) Nacht 4: Schnee, ein Jahr
shot(T.n4, (u) => push(u, [700, 760, 1.4], [540, 880, .95]), (x, t, u, cam) => { bedroom(x, t, cam, 'snow', 3); bedFrame(x); sleeper(x, t, cam); blanket(x, 3); zzz(x, t); nightstand(x, 3) });
// 8) Geburtstag, Weihnachten, Silvester verpennt
shot(T.geb, (u) => push(u, [540, 860, 1.0], [540, 860, 1.1]), (x, t, u, cam) => { bedroom(x, t, cam, t > T.silv ? 'fire' : 'snow', 3); if (t > T.weih) xtree(x, 820, FY - 140); bedFrame(x); blanket(x, 3); const p = hero(t, { x: 420, brow: 1, sad: 1, mouth: -.6, look: t > T.silv ? .4 : t > T.weih ? .6 : -.2 }); actor(x, 'h', HERO, p, cam); cake(x, 180, FY - 60) });
// 9) Wohnung vermietet – er ist ein Möbelstück
shot(T.wohnung, (u) => push(u, [540, 860, .95], [500, 840, 1.1]), (x, t, u, cam) => { bedroom(x, t, cam, 'day', 3); bedFrame(x); sleeper(x, t, cam); blanket(x, 3);
  const fam = [[WOMAN, 700, .7], [GUEST_B, 900, .75], [FRIEND, 1050, .5]]; fam.forEach(([ch, cx, s], i) => actor(x, 'f' + i, ch, { x: cx, y: standY(FY + 180, s), s, face: -1, breath: t * 2 + i, look: -.5, lookY: .3, mouth: .7, time: t }, cam));
  if (t > T.moebel) { const k = ease(seg(t, T.moebel, T.moebel + .3)); x.fillStyle = '#C9C3D8'; x.fillRect(560, BED.top - 220 - (1 - k) * 200, 70, 70); x.fillStyle = '#5BBF6A'; x.beginPath(); x.ellipse(595, BED.top - 250 - (1 - k) * 200, 60, 40, 0, 0, 7); x.fill() } });
// 10) Nacht 5: Efeu wächst, neun Jahre
shot(T.n5, (u) => push(u, [540, 860, 1.0], [540, 820, 1.2]), (x, t, u, cam) => { bedroom(x, t, cam, 'lapse', 4); bedFrame(x); sleeper(x, t, cam); blanket(x, 4); zzz(x, t, 4, 3); nightstand(x, 4) });
// 11) Schwester ist jetzt älter
shot(T.glueck, (u) => push(u, [540, 860, 1.05], [540, 840, 1.15]), (x, t, u, cam) => { bedroom(x, t, cam, 'day', 4); const old = Object.assign({}, WOMAN, { hair: '#D8D0E0' }); const sk = t > T.schwester;
  actor(x, 'h', HERO, hero(t, { x: 330, look: sk ? .7 : 0, brow: sk ? 1.2 : .4, open: sk ? .6 : 0, mouth: .6, wide: sk ? 1 : 0 }), cam); if (sk) actor(x, 's', old, { x: 760, y: standY(FY, HS), s: HS, face: -1, breath: t * 2, look: -.6, mouth: .8, glasses: true, time: t }, cam) });
// 12) Angst, 20 Kaffee, Augen fallen zu
shot(T.angst, (u, t) => t < T.augen ? push(u, [540, 860, 1.1], [540, 820, 1.3]) : faceCam(hero(t), 2.2, 2.6, u), (x, t, u, cam) => { bedroom(x, t, cam, 'night', 4); const tw = t > T.kaffee ? Math.sin(t * 40) * 2 : 0, cl = ease(seg(t, T.augen + .3, T.augen + 1.2));
  const p = hero(t, { headX: tw, wide: 1.4 * (1 - cl), brow: 1.2 * (1 - cl), sad: .5, blink: cl, mouth: cl > .5 ? .2 : -.2, tilt: cl * .25, headY: cl * 10 }); actor(x, 'h', HERO, p, cam); x.fillStyle = '#7A4234'; x.fillRect(80, FY - 220, 920, 40); if (t > T.kaffee) cups(x, 540, FY - 225, Math.min(20, Math.floor((t - T.kaffee) * 14) + 1)) });
// 13) Nacht 6: draußen wächst die Zukunft
shot(T.n6, (u) => push(u, [780, 600, 1.6], [540, 860, .95]), (x, t, u, cam) => { bedroom(x, t, cam, t > T.n6 + 1 ? 'future' : 'lapse', 4); bedFrame(x); sleeper(x, t, cam); blanket(x, 4); zzz(x, t, 4, 3); nightstand(x, 4) });
// 14) Aufwachen in der Zukunft: fliegende Autos, Roboter
shot(T.auf6, (u) => push(u, [540, 840, .9], [540, 860, 1.05]), (x, t, u, cam) => { const b = layer('bg', cam, .5); fill(b, '#2A1050', '#E46AB0', -1600, 1200); skyline(b, 1050, 17, '#3A1C6A', 700, '#7DF9FF'); ground(x, FY - 120, '#5A4A8A', '#2A2050');
  for (let i = 0; i < 4; i++) hover(x, ((t * 260 + i * 420) % 1700) - 300, 250 + i * 120, .5, CARC[i]); if (t > T.robo) for (let i = 0; i < 3; i++) robot(x, 120 + i * 420 + ((t * 40) % 60), FY + 250, .8, t, i);
  actor(x, 'h', HERO, hero(t, { x: 560, look: Math.sin(t * 2) * .7, lookY: -.3, brow: 1, sad: t > T.keiner ? 1 : .2, open: t < T.keiner ? .5 : 0, mouth: -.4, wide: 1 }), cam) });
// 15) Nacht 7: Kamera fährt weit raus, Glas kommt
shot(T.n7, (u) => push(u, [540, 860, 1.2], [540, 760, .7]), (x, t, u, cam) => { museum(x, t, cam); bedFrame(x, 5); sleeper(x, t, cam); blanket(x, 5); zzz(x, t, 3, 1); const k = ease(seg(t, T.n7 + .8, T.museum)); x.globalAlpha = k; glassCase(x); x.globalAlpha = 1 });
// 16) Museum: hinter Glas, Schild
shot(T.museum, (u) => push(u, [540, 760, .8], [540, 700, .9]), (x, t, u, cam) => { museum(x, t, cam); if (t > T.schild) plaque(x); bedFrame(x, 5); blanket(x, 5); const p = hero(t, { x: 560, y: standY(BED.top + 40, .75), s: .75, hands: { l: [-150, 20], r: [150, 20] }, showH: { l: t > T.glas, r: t > T.glas }, brow: 1.2, sad: .8, open: .6, wide: 1.3 }); actor(x, 'h', HERO, p, cam); glassCase(x); visitors(x, t, cam) });
// 17) Eintritt – und er ist schon wieder müde
shot(T.eintritt, (u) => push(u, [540, 820, .9], [480, 780, 1.3]), (x, t, u, cam) => { museum(x, t, cam); plaque(x); sign(x, 540, 1560, 360, 90, 'EINTRITT 20 €', '#E4493F', '#fff', 46); bedFrame(x, 5); const m = t > T.muede; if (!m) { const p = hero(t, { x: 560, y: standY(BED.top + 40, .75), s: .75, mouth: .2, brow: .3, sad: .5 }); actor(x, 'h', HERO, p, cam); blanket(x, 5) } else { sleeper(x, t, cam, { open: kf(t, [[T.muede, .9], [T.muede + .8, 0]]), blink: kf(t, [[T.muede, .5], [T.muede + .8, 1]]) }); blanket(x, 5); zzz(x, t) } glassCase(x); visitors(x, t, cam) });
// 18) Und du? Blick in die Kamera (hinter Glas)
shot(T.frage, (u) => push(u, [560, 640, 1.9], [560, 650, 2.2]), (x, t, u, cam) => { museum(x, t, cam); bedFrame(x, 5); const p = hero(t, { x: 560, y: standY(BED.top + 40, .75), s: .75, mouth: .7, brow: .5, blink: kf(t, [[T.frage, 0], [T.cut - .3, .4]]), tilt: .05 }); actor(x, 'h', HERO, p, cam); glassCase(x) });
// 19) Outro: Totale Museum
shot(T.cut, (u) => push(u, [540, 760, .72], [540, 780, .8]), (x, t, u, cam) => { museum(x, t, cam); plaque(x); bedFrame(x, 5); sleeper(x, t, cam); blanket(x, 5); zzz(x, t); glassCase(x); visitors(x, t, cam) });

const CUTS = S.map((s) => Math.round(s.t0 * FPS)).concat([Math.round(T.ende * FPS)]);
FILM = { dur: T.ende, cuts: CUTS, fadeIn: 0, fadeOut: 0,
  cam(s, u, t) { return S[s].cam(u, t) },
  draw(t, cam, s, u) { layer('bg', cam, .55); const x = layer('mid', cam); S[s].draw(x, t, u, cam); comp([['bg', cam.b[0]], ['mid', 0]]);
    for (const k of NIGHTS.slice(1)) flash(t, T[k], .25, '255,255,255', .5); flash(t, T.polizei, .2, '80,120,255', .4); flash(t, T.gefeuert, .2, '255,40,60', .35); flash(t, T.cut, .15, '255,255,255', .6) } };
