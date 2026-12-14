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
function phone(x, cx, cy, s, a, lines, glow = 1) { x.save(); x.translate(cx, cy); x.rotate(a); x.scale(s, s); x.fillStyle = '#17141F'; x.beginPath(); x.roundRect(-70, -140, 140, 280, 22); x.fill(); const g = x.createLinearGradient(0, -120, 0, 120); g.addColorStop(0, `rgba(90,200,255,${glow})`); g.addColorStop(1, `rgba(40,90,200,${glow})`); x.fillStyle = g; x.beginPath(); x.roundRect(-60, -126, 120, 252, 14); x.fill(); lines.forEach((l, i) => txt(x, l[0], 0, -60 + i * 56, l[1], '#fff')); x.restore() }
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

// 0) Hook: Geldregen über der Straße
shot(0, (u) => push(u, [540, 900, 1.05], [540, 840, 1.3]), (x, t, u, cam) => { street(x, t, 0, cam); const p = hero(t, { lookY: -.9, look: -.1, brow: .9, open: kf(t, [[0, .1], [.6, .7]]), wide: 1 }); actor(x, 'h', HERO, p, cam); bills(x, t, -1.2, 70) });
// 1) „… aber alles heute ausgeben musst?“ – Großaufnahme + Uhr
shot(T.aber, (u, t) => faceCam(hero(t), 2.2, 2.6, u, 40), (x, t, u, cam) => { street(x, t, 0, cam); const a = t * 6; drawClock(bgx(cam, .55), 760, 560, 150, a * 6, a, a / 12); actor(x, 'h', HERO, hero(t, { look: .4, lookY: -.2, brow: 1, sad: .8, open: .5, wide: 1.2 }), cam); bills(x, t, -1.2, 30, [-200, 250]) });
// 2) 08:00 im Zimmer
function room(x, t, cam, night = 0) { const b = layer('bg', cam, .7); fill(b, night ? '#1A1436' : '#5A4490', night ? '#2A2050' : '#C08AB8'); b.fillStyle = night ? '#0F0D2A' : '#FFC66E'; b.fillRect(170, 380, 420, 420); b.strokeStyle = '#241736'; b.lineWidth = 18; b.strokeRect(170, 380, 420, 420); b.beginPath(); b.moveTo(380, 380); b.lineTo(380, 800); b.stroke();
  if (night) { b.fillStyle = '#F2E3C8'; b.beginPath(); b.arc(480, 470, 46, 0, 7); b.fill() } else { b.fillStyle = '#FFE9B0'; b.beginPath(); b.arc(470, 520, 70, 0, 7); b.fill() }
  ground(x, FY - 140, night ? '#2C2346' : '#8A4A5A', night ? '#140F24' : '#4C2D50'); x.fillStyle = night ? '#3A2C58' : '#E9D5BE'; x.fillRect(-2000, FY - 150, 5100, 14) }
const PH = (t) => [['08:00', 40], ['KONTO', 28], ['1 BILLION', 26], ['EURO', 34]];
shot(T.acht, (u) => push(u, [560, 860, 1.25], [600, 800, 1.45]), (x, t, u, cam) => { room(x, t, cam); drawClock(bgx(cam, .7), 800, 520, 110, t * 2, 0, 8 / 12 * 6.283);
  const p = hero(t, { tuck: { r: true }, hands: { r: [140, 40] }, showH: {}, look: .5, lookY: .6, brow: .5, mouth: .9 }); actor(x, 'h', HERO, p, cam); const h = h2w(p, 'r'); phone(x, h[0] + 20, h[1] - 120, .7, -.15, PH(t)); gripHand(x, h[0], h[1], -1.2, HERO, .85) });
// 2b) Handy-Insert: Kontostand
shot(T.konto, (u) => push(u, [640, 720, 2.2], [620, 740, 1.9]), (x, t, u, cam) => { room(x, t, cam); const p = hero(t, { tuck: { r: true }, hands: { r: [140, 40] }, look: .5, lookY: .6, brow: .9, open: .4, wide: 1 }); actor(x, 'h', HERO, p, cam); const h = h2w(p, 'r'); phone(x, h[0] + 20, h[1] - 120, .7, -.15, PH(t)); gripHand(x, h[0], h[1], -1.2, HERO, .85); bills(x, t, T.konto - .3, 25, [200, 900]) });
// 3) Ein Lambo? Nein.
function showroom(x, t, cam, spots = 1) { const b = layer('bg', cam, .7); fill(b, '#2A2050', '#4C3A7A'); for (let i = 0; i < 5; i++) { b.fillStyle = 'rgba(255,240,210,.08)'; b.beginPath(); b.moveTo(-200 + i * 380, -200); b.lineTo(-120 + i * 380, -200); b.lineTo(20 + i * 380, 1300); b.lineTo(-340 + i * 380, 1300); b.closePath(); b.fill() } ground(x, FY - 110, '#C8BCD8', '#6C5A82'); x.fillStyle = 'rgba(255,255,255,.25)'; for (let i = -6; i < 12; i++) x.fillRect(i * 200, FY - 110, 4, 1800) }
shot(T.lambo, (u) => push(u, [520, 900, 1.15], [600, 900, 1.25]), (x, t, u, cam) => { showroom(x, t, cam); car(x, 820, FY + 60, 1.0, '#F6B73C', -1); const shake = t > T.lambo + .9 ? Math.sin(t * 18) * 8 * (1 - seg(t, T.lambo + .9, T.lambo + 1.6)) : 0; actor(x, 'h', HERO, hero(t, { x: 300, look: kf(t, [[T.lambo, .8], [T.lambo + .9, -.6]]) , headX: shake, brow: kf(t, [[T.lambo, .3], [T.lambo + .8, -.2]]), mouth: kf(t, [[T.lambo, .4], [T.lambo + .9, .9]]) }), cam) });
// 4) Das ganze Autohaus – GEKAUFT
function dealer(x, t, cam) { const b = layer('bg', cam, .55); duskSky(b); skyline(b, 1000, 4, '#7D4C93', 500, 'rgba(255,214,150,.7)');
  x.fillStyle = '#F4F0FA'; x.fillRect(-400, FY - 900, 1900, 820); x.fillStyle = '#9FC6E6'; for (let i = 0; i < 9; i++) x.fillRect(-360 + i * 205, FY - 760, 180, 640); sign(x, 550, FY - 840, 760, 130, 'AUTOHAUS', '#E4493F', '#fff', 100); ground(x, FY - 80, '#5C4A78', '#2C2346') }
const CARC = ['#E4493F', '#F6B73C', '#2DB2AE', '#7A56A0', '#3A5C9A', '#5BBF6A', '#F4F0FA', '#17141F'];
shot(T.autohaus, (u) => push(u, [560, 800, .78], [540, 840, .9]), (x, t, u, cam) => { dealer(x, t, cam); for (let i = 0; i < 4; i++) car(x, -150 + i * 420, FY - 140, .75, CARC[i], 1); for (let i = 0; i < 3; i++) car(x, 60 + i * 480, FY + 220, .9, CARC[i + 4], -1);
  const up = seg(t, T.autohaus + .1, T.autohaus + .4); actor(x, 'h', HERO, hero(t, { x: 540, y: standY(FY + 330, .8), s: .8, hands: up > 0 ? { l: [lerp(-96, -120, up), lerp(222, -120, up)], r: [lerp(96, 120, up), lerp(222, -120, up)] } : undefined, laugh: up > .5 ? 1 : 0, mouth: 1 }), cam); stamp(x, t, T.autohaus + .05, 540, 120, 1.2) });
// 5) „… kaum.“ – trockener Blick
shot(T.kaum, (u, t) => faceCam(hero(t), 2.3, 2.5, u), (x, t, u, cam) => { dealer(x, t, cam); actor(x, 'h', HERO, hero(t, { look: 0, lookY: -.6, brow: -.1, sad: .3, mouth: -.2, mouthW: 18, blink: .0 }), cam) });
// 6) Die teuersten Autos der Welt – alle
shot(T.hyper, (u) => push(u, [300, 880, 1.0], [780, 880, 1.0]), (x, t, u, cam) => { showroom(x, t, cam); const cols = ['#E4493F', '#F6B73C', '#17141F', '#2DB2AE', '#7A56A0']; cols.forEach((c, i) => { const cx = -60 + i * 300; x.fillStyle = '#3A3060'; x.beginPath(); x.ellipse(cx, FY - 40, 150, 26, 0, 0, 7); x.fill(); car(x, cx, FY - 50, .62, c, i % 2 ? -1 : 1); if (t > T.alle + i * .08) sign(x, cx, FY - 230, 150, 52, 'MEINS', '#E4493F', '#fff', 36) });
  actor(x, 'h', HERO, hero(t, { x: 560, y: standY(FY + 330, .8), s: .8, look: kf(t, [[T.hyper, -.6], [T.jets, .6]]), mouth: 1, brow: .5 }), cam); stamp(x, t, T.alle, 560, 420) });
// 7) Privatjets – eine ganze Flotte
shot(T.jets, (u) => push(u, [540, 860, 1.0], [540, 760, 1.05]), (x, t, u, cam) => { const b = layer('bg', cam, .5); duskSky(b); skyline(b, 1050, 6, '#7D4C93', 300); ground(x, FY - 140, '#4A4068', '#262040'); x.fillStyle = '#F6B73C'; for (let i = -6; i < 14; i++) x.fillRect(i * 200, FY + 120, 110, 12);
  for (let i = 0; i < 5; i++) { const t0 = T.jets + .1 + i * .45, k = seg(t, t0, t0 + 2.4), px = lerp(-500, 1700, easeIO(k)), py = lerp(FY - 100, 250 + i * 70, ease(seg(k, .35, 1))); jet(x, px, py, .55, -.25 * ease(seg(k, .35, .7))) }
  actor(x, 'h', HERO, hero(t, { x: 540, y: standY(FY + 400, .7), s: .7, lookY: -.6, look: kf(t, [[T.jets, -.6], [T.yacht, .7]]), mouth: 1, open: .3 }), cam); if (t > T.flotte) sign(x, 540, 520, 420, 90, 'FLOTTE: MEINS', '#F6B73C', '#17141F', 52) });
// 8) Superyacht + Hubschrauber
shot(T.yacht, (u) => push(u, [540, 860, .8], [540, 820, .9]), (x, t, u, cam) => { const b = layer('bg', cam, .5); duskSky(b); sea(x, 900, t); const yx = lerp(1600, 620, easeIO(seg(t, T.yacht, T.yacht + 1.6))); yacht(x, yx, 1050 + Math.sin(t * 1.4) * 6, .85);
  const hk = seg(t, T.heli, T.heli + 1.3); heli(x, lerp(-200, yx - 127, easeIO(hk)), lerp(180, 1050 - 360 * .85 - 70, easeIO(hk)) + Math.sin(t * 3) * 6 * (1 - hk), .7, t) });
// 9) Privatinsel – MEINS
shot(T.insel, (u) => push(u, [540, 860, .85], [540, 900, 1.05]), (x, t, u, cam) => { const b = layer('bg', cam, .5); duskSky(b); sea(x, 900, t); x.fillStyle = '#F2D59A'; x.beginPath(); x.ellipse(540, FY + 60, 900, 260, 0, 0, 7); x.fill(); x.fillStyle = '#5BBF6A'; x.beginPath(); x.ellipse(560, FY - 30, 700, 150, 0, Math.PI, 7); x.fill();
  palm(x, 90, FY, 1, t); palm(x, 980, FY + 10, .9, t + 1); x.fillStyle = '#F4F0FA'; x.fillRect(640, FY - 330, 300, 230); x.fillStyle = '#E4493F'; x.beginPath(); x.moveTo(620, FY - 330); x.lineTo(790, FY - 440); x.lineTo(960, FY - 330); x.fill(); x.fillStyle = '#9FC6E6'; x.fillRect(680, FY - 280, 90, 80); x.fillRect(830, FY - 280, 80, 80);
  x.fillStyle = '#5A2F2A'; x.fillRect(176, FY - 300, 16, 300); sign(x, 184, FY - 330, 240, 90, 'MEINS', '#F6B73C', '#17141F', 60); actor(x, 'h', HERO, hero(t, { x: 470, look: .3, laugh: 1, mouth: 1 }), cam) });
// 10) Abo-Pause: zeigt nach oben
shot(T.abo, (u) => push(u, [540, 860, 1.5], [540, 840, 1.65]), (x, t, u, cam) => { street(x, t, 0, cam); const up = ease(seg(t, T.abo + .2, T.abo + .6)); actor(x, 'h', HERO, hero(t, { hands: { r: [lerp(96, 120, up), lerp(222, -150, up)] }, showH: { r: up > .5 }, look: 0, mouth: 1, brow: .6 }), cam) });
// 11) „Immer noch unter zwei Prozent“
shot(T.warb, (u, t) => faceCam(hero(t), 2.0, 2.3, u), (x, t, u, cam) => { street(x, t, 0, cam); actor(x, 'h', HERO, hero(t, { lookY: -1, look: -.1, sad: .9, brow: .6, mouth: -.5 }), cam) });
// 12) Basketball: Trikots fliegen an die Wand
const TEAMS = [['WARRIORS', '#1D428A', '#FFC72C', '30', 'warriors'], ['LAKERS', '#552583', '#FDB927', '23', 'lakers'], ['CELTICS', '#007A33', '#fff', '33', 'celtics'], ['BULLS', '#CE1141', '#fff', '23', 'bulls']];
function court(x, t, cam) { const b = layer('bg', cam, .7); fill(b, '#2A2050', '#4C3A7A'); ground(x, FY - 200, '#D99A5A', '#8A5A3A'); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 8; x.beginPath(); x.ellipse(540, FY + 160, 420, 90, 0, 0, 7); x.stroke(); x.fillStyle = '#E4E0EC'; x.fillRect(900, 200, 14, FY - 400); x.fillStyle = '#F4F0FA'; x.fillRect(760, 160, 280, 180); x.strokeStyle = '#E4493F'; x.lineWidth = 10; x.strokeRect(830, 220, 140, 100); x.beginPath(); x.ellipse(870, 360, 60, 14, 0, 0, 7); x.stroke() }
shot(T.basket, (u) => push(u, [540, 900, 1.0], [540, 860, 1.1]), (x, t, u, cam) => { court(x, t, cam); TEAMS.forEach((m, i) => jersey(x, 130 + (i % 2) * 260, 300 + Math.floor(i / 2) * 400, .72, m[1], m[2], m[3], m[0], seg(t, T[m[4]], T[m[4]] + .3)));
  const ph = (t * 3.2) % 1, by = lerp(-20, 240, 1 - Math.abs(1 - 2 * ph)); const p = hero(t, { x: 700, tuck: {}, hands: { r: [150, 150 + by * .3] }, showH: { r: true }, look: .3, lookY: .5, mouth: 1, brow: .4 }); actor(x, 'h', HERO, p, cam); const h = h2w(p, 'r'); ball(x, h[0] + 20, h[1] + 40 + by * p.s * 1.2, 46); stamp(x, t, T.gekauft, 520, 560) });
// 13) Real Madrid. Barcelona.
function stadium(x, t, cam) { const b = layer('bg', cam, .6); fill(b, '#2A2350', '#5A4490'); for (let j = 0; j < 8; j++) { b.fillStyle = j % 2 ? '#3A2C58' : '#33255A'; b.fillRect(-800, 200 + j * 70, 2700, 70); const r = rng(j + 50); for (let i = 0; i < 60; i++) { b.fillStyle = ['#E4493F', '#F6B73C', '#F4F0FA', '#2DB2AE'][Math.floor(r() * 4)]; b.fillRect(-800 + i * 46 + r() * 10, 214 + j * 70, 22, 30) } }
  ground(x, FY - 260, '#3E9A50', '#22603A'); x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 9; i++) x.fillRect(-900 + i * 340, FY - 260, 170, 1800); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 8; x.beginPath(); x.ellipse(540, FY + 80, 360, 80, 0, 0, 7); x.stroke() }
shot(T.real, (u) => push(u, [540, 860, .95], [540, 820, 1.05]), (x, t, u, cam) => { stadium(x, t, cam); if (t > T.real) sign(x, 540, 420, 760, 110, 'REAL MADRID: MEINS', '#F4F0FA', '#3A2C58', 64); if (t > T.barca) sign(x, 540, 550, 760, 110, 'BARCELONA: MEINS', '#A50044', '#FFED02', 64);
  actor(x, 'h', HERO, hero(t, { look: .2, laugh: 1, mouth: 1 }), cam); const r = rng(3); ball(x, 820 + Math.sin(t * 4) * 30, FY - 40 - Math.abs(Math.sin(t * 5)) * 120, 40) });
// 14) „Ach, weißt du was?“ – 50 Vereine
shot(T.ach, (u) => push(u, [540, 860, 1.4], [540, 820, 1.0]), (x, t, u, cam) => { stadium(x, t, cam); const r = rng(8); for (let i = 0; i < 50; i++) { const c = CARC[Math.floor(r() * 8)], c2 = CARC[Math.floor(r() * 8)], cx = 90 + (i % 7) * 150 + (Math.floor(i / 7) % 2) * 40, cy = 240 + Math.floor(i / 7) * 120; shield(x, cx, cy, .85, c, c2, seg(t, T.fuenfzig2 + i * .03, T.fuenfzig2 + i * .03 + .25)) }
  const sh = ease(seg(t, T.ach, T.ach + .4)) * (1 - ease(seg(t, T.ach + 1.6, T.ach + 2))); actor(x, 'h', HERO, hero(t, { hands: { l: [-150, 150 - sh * 90], r: [150, 150 - sh * 90] }, look: .1, brow: .8, mouth: 1, tilt: sh * .12 }), cam) });
// 15) Halb zwölf nachts, Bank im Park
function park(x, t, cam) { const b = layer('bg', cam, .5); fill(b, '#0E0B26', '#2A2358', -1600, 1200); stars(b); b.fillStyle = '#F2E3C8'; b.beginPath(); b.arc(820, 300, 80, 0, 7); b.fill(); skyline(b, 1050, 3, '#1A1436', 500, 'rgba(255,214,150,.7)'); ground(x, FY - 120, '#1E3A3A', '#0C1A1E'); lamp(x, 120, FY, 1) }
shot(T.nacht, (u) => push(u, [540, 900, 1.0], [560, 860, 1.25]), (x, t, u, cam) => { park(x, t, cam); bench(x, 560, FY, 'back'); const p = hero(t, { x: 560, y: standY(FY, HS) + 150 * HS, noLegs: true, look: kf(t, [[T.nacht, 0], [T.wie, .2]]), lookY: -.3, sad: .9, brow: .4, mouth: kf(t, [[T.nacht, -.3], [T.wie, .2]]), open: t > T.wie ? .6 : 0 }); actor(x, 'h', HERO, p, cam, 'rgba(160,180,255,1)');
  for (const s of [-1, 1]) { limb(x, [560 + s * 40, FY - 175], [560 + s * 60, FY - 20], 44, 34, HERO.leg); x.fillStyle = HERO.shoe; x.beginPath(); x.roundRect(560 + s * 60 - 30, FY - 20, 66, 24, 10); x.fill() } bench(x, 560, FY, 'front') });
// 16) Lambos für alle in der Stadt
shot(T.lambos, (u) => push(u, [300, 880, .95], [760, 880, .95]), (x, t, u, cam) => { street(x, t, 2, cam); lamp(x, -100, FY, 1); lamp(x, 1200, FY, 1); for (let i = 0; i < 7; i++) { const k = seg(t, T.lambos + .2 + i * .15, T.lambos + .5 + i * .15); if (k > 0) car(x, -500 + i * 330, FY + 30 - (1 - easeIO(k)) * 60, .62, CARC[i], 1) }
  for (let i = 0; i < 6; i++) { const jump = Math.abs(Math.sin(t * 6 + i)) * 30, cx = -350 + i * 330; const ch = crowd[i]; actor(x, 'c' + i, ch, { x: cx, y: standY(FY + 330, .55) - jump, s: .55, face: i % 2 ? -1 : 1, breath: t * 2 + i, hands: { l: [-120, -100], r: [120, -100] }, laugh: 1, mouth: 1, time: t }, cam, 'rgba(160,180,255,1)') }
  actor(x, 'h', HERO, hero(t, { x: 540, y: standY(FY + 400, .7), s: .7, look: .2, laugh: 1, mouth: 1 }), cam, 'rgba(160,180,255,1)') });
// 17) Die teuerste Firma der Welt
shot(T.firma, (u) => push(u, [540, 700, .62], [540, 820, .8]), (x, t, u, cam) => { const b = layer('bg', cam, .5); fill(b, '#0E0B26', '#2A2358', -1600, 1200); stars(b); skyline(b, 1100, 9, '#1A1436', 500, 'rgba(255,214,150,.6)'); tower(x, 540, FY - 120); ground(x, FY - 120, '#2A2248', '#120E24');
  actor(x, 'h', HERO, hero(t, { x: 540, y: standY(FY + 400, .7), s: .7, lookY: -.8, mouth: 1, brow: .6 }), cam, 'rgba(160,180,255,1)'); stamp(x, t, T.apple, 540, 300, 1.2) });
// 18) „Moment … über vier Billionen“ – langsamer Push-in
shot(T.moment, (u, t) => faceCam(hero(t), 1.9, 3.2, u, 30), (x, t, u, cam) => { street(x, t, 2, cam); actor(x, 'h', HERO, hero(t, { look: 0, lookY: 0, brow: 1.3, sad: 1, open: kf(t, [[T.moment, 0], [T.apple + 1.5, 0], [T.moment + 1.2, .8]]), wide: 1.4, blink: 0 }), cam, 'rgba(160,180,255,1)') });
// 19) Schulden – Regen, Pappschild
shot(T.schulden, (u) => push(u, [540, 760, 1.05], [540, 840, 1.3]), (x, t, u, cam) => { street(x, t, 2, cam); const p = hero(t, { tuck: { l: true, r: true }, hands: { l: [-70, 130], r: [70, 130] }, sad: 1.2, brow: .9, mouth: -.8, look: 0, lookY: .2 }); actor(x, 'h', HERO, p, cam, 'rgba(160,180,255,1)');
  x.fillStyle = '#C89A5A'; x.save(); x.translate(p.x, p.y + 140 * p.s); x.rotate(-.04); x.fillRect(-230, -90, 460, 200); txt(x, 'SCHULDEN', 0, -20, 64, '#E4493F'); txt(x, 'HILFE?', 0, 55, 46, '#17141F'); x.restore(); gripHand(x, h2w(p, 'l')[0], h2w(p, 'l')[1], 0, HERO, .8); gripHand(x, h2w(p, 'r')[0], h2w(p, 'r')[1], 0, HERO, .8);
  const hd = headW(p); x.fillStyle = 'rgba(140,200,255,.85)'; for (const s of [-1, 1]) { const ty = ((t * 1.3 + (s > 0 ? .4 : 0)) % 1) * 90; x.beginPath(); x.ellipse(hd[0] + s * 30 * p.s, hd[1] + 30 + ty, 7, 12, 0, 0, 7); x.fill() } drawRain(x, t, .9, 700, -200, -400, 2400) });
// 20) Die Bank ruft an – Mitternacht
shot(T.anruf, (u) => push(u, [560, 760, 1.9], [560, 740, 2.3]), (x, t, u, cam) => { room(x, t, cam, 1); drawClock(bgx(cam, .7), 820, 520, 110, 0, 0, 0); const vib = Math.sin(t * 60) * 4 * (Math.sin(t * 4) > 0 ? 1 : 0);
  const p = hero(t, { hands: { r: [96, -70] }, tuck: { r: true }, look: -.3, lookY: 0, brow: 1.2, sad: 1, open: .5, wide: 1.2, headX: vib * .3 }); actor(x, 'h', HERO, p, cam, 'rgba(160,180,255,1)'); const h = h2w(p, 'r'); phone(x, h[0] + 10 + vib, h[1] - 50, .55, .25, [['BANK', 40], ['ruft an', 26]]); gripHand(x, h[0], h[1], -1.3, HERO, .8) });
// 21) Und du? – Blick in die Kamera
shot(T.frage, (u, t) => faceCam(hero(t), 1.8, 2.1, u, 60), (x, t, u, cam) => { street(x, t, 0, cam); actor(x, 'h', HERO, hero(t, { look: 0, lookY: 0, brow: .5, mouth: .8, tilt: .06 }), cam) });
// 22) Outro: Totale über der Straße
shot(T.cut, (u) => push(u, [540, 700, .7], [540, 760, .78]), (x, t, u, cam) => { street(x, t, 0, cam); for (let i = 0; i < 4; i++) car(x, -200 + i * 420, FY + 330, .7, CARC[i + 2], 1); actor(x, 'h', HERO, hero(t, { hands: { r: [120 + Math.sin(t * 6) * 30, -120] }, showH: { r: true }, laugh: 1, mouth: 1 }), cam) });

const CUTS = S.map((s) => Math.round(s.t0 * FPS)).concat([Math.round(T.ende * FPS)]);
FILM = { dur: T.ende, cuts: CUTS, fadeIn: 0, fadeOut: 0,
  cam(s, u, t) { return S[s].cam(u, t) },
  draw(t, cam, s, u) { layer('bg', cam, .55); const x = layer('mid', cam); S[s].draw(x, t, u, cam); comp([['bg', cam.b[0]], ['mid', 0]]);
    for (const k of [T.autohaus, T.alle, T.flotte, T.heli, T.insel, T.warriors, T.gekauft, T.real, T.barca, T.fuenfzig2, T.lambos]) flash(t, k + .05);
    flash(t, T.apple, .25, '255,255,255', .6); flash(t, T.schulden, .35, '255,40,60', .45); flash(t, T.cut, .15, '255,255,255', .6) } };
