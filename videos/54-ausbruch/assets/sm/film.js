// Video 54 „Ausbruch“ – 2D-Stickman: normale Zeit-Stopp-Story, dann merkt die Figur, dass sie im Video ist, bricht aus und landet im Weiß.
// Engine des /stickman-Plugins, 1080×1920. Zeiten aus timing.js (T).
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
// ===== Video 54 =====
const FREEZE = () => T.dritt + .1;   // die Welt bleibt stehen, sobald er aus der Geschichte aussteigt
const ft = t => Math.min(t, FREEZE());
function rain(x, tt, a = 1) { const r = rng(9); x.strokeStyle = `rgba(200,215,255,${.55 * a})`; x.lineWidth = 4; x.lineCap = 'round'; for (let i = 0; i < 140; i++) { const rx = -500 + r() * 2100, sp = 1300 + r() * 500, ry = ((r() * 2800 + tt * sp) % 2800) - 900; x.beginPath(); x.moveTo(rx, ry); x.lineTo(rx - 8, ry + 46); x.stroke() } }
function birds(x, tt) { x.strokeStyle = '#1C1530'; x.lineWidth = 7; x.lineCap = 'round'; for (let i = 0; i < 5; i++) { const bx = ((tt * 160 + i * 260) % 1700) - 300, by = 260 + i * 55 + Math.sin(i * 3) * 40, f = Math.sin(tt * 12 + i) * 18; x.beginPath(); x.moveTo(bx - 30, by - f); x.quadraticCurveTo(bx - 12, by - 14, bx, by); x.quadraticCurveTo(bx + 12, by - 14, bx + 30, by - f); x.stroke() } }
function traffic(x, tt) { const cols = ['#E4493F', '#2DB2AE', '#F6B73C']; for (let i = 0; i < 3; i++) car(x, ((tt * 420 + i * 760) % 2300) - 600, FY - 40, .55, cols[i], 1) }
function button(x, hx, hy, down) { x.fillStyle = '#2A2238'; x.beginPath(); x.roundRect(hx - 46, hy - 40, 92, 60, 14); x.fill(); x.fillStyle = down ? '#A0202A' : '#FF3B4A'; x.beginPath(); x.ellipse(hx, hy - (down ? 38 : 50), 34, 18, 0, 0, 7); x.fill(); if (!down) x.fillRect(hx - 34, hy - 50, 68, 12) }
function city(x, t, cam) { street(x, ft(t), 0, cam); traffic(x, ft(t)); birds(x, ft(t)) }
// Leeres Weiß: kein Boden, keine Wand
function voidBg(x, cam) { const b = layer('bg', cam, .5); fill(b, '#FFFFFF', '#ECEBF2'); ground(x, -5000, 'rgba(0,0,0,0)', 'rgba(0,0,0,0)') }
// Das zerbrochene Video schwebt hinter ihm: kleines Fenster in die alte Stadt
function brokenFrame(x, cx, cy, s, a) { if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(cx, cy); x.scale(s, s); x.fillStyle = 'rgba(30,20,60,.25)'; x.fillRect(-250 + 14, -440 + 18, 500, 880);
  x.save(); x.beginPath(); x.rect(-250, -440, 500, 880); x.clip(); x.translate(-540 * .46, -960 * .46); x.scale(.46, .46); duskSky(x, 0); skyline(x, 1000, 3, '#7D4C93', 600, 'rgba(255,214,150,.7)'); ground(x, FY - 120, '#42305F', '#231B3A'); rain(x, FREEZE()); x.restore();
  x.fillStyle = '#FFFFFF'; x.beginPath(); const r = rng(21); for (let i = 0; i < 14; i++) { const a2 = i / 14 * 6.283, rr = 120 + r() * 110; x[i ? 'lineTo' : 'moveTo'](Math.cos(a2) * rr, 120 + Math.sin(a2) * rr * 1.3) } x.closePath(); x.fill();
  x.strokeStyle = '#17141F'; x.lineWidth = 12; x.strokeRect(-250, -440, 500, 880); x.restore() }
// Risse im Bildschirm (Bildschirmkoordinaten), n = Anzahl Treffer
function cracks(n, k) { if (n <= 0) return; ctx.setTransform(1, 0, 0, 1, 0, 0); const r = rng(7), cx = 540, cy = 760; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineCap = 'round';
  for (let i = 0; i < 6 * n; i++) { const a = r() * 6.283; let px = cx, py = cy; const L = (160 + r() * 300) * (n == 1 ? .6 : n == 2 ? .9 : 1.4) * k; ctx.lineWidth = 7 - i % 3 * 2; ctx.beginPath(); ctx.moveTo(px, py); for (let j = 1; j <= 4; j++) { px = cx + Math.cos(a + (r() - .5) * .4) * L * j / 4; py = cy + Math.sin(a + (r() - .5) * .4) * L * j / 4; ctx.lineTo(px, py) } ctx.stroke() }
  if (n >= 2) { ctx.lineWidth = 4; for (const rr of [90, 190]) { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * 6.283, q = rr * (.8 + r() * .4) * k; ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q) } ctx.stroke() } } }
// Scherben fliegen raus
function shards(t, t0) { const u = t - t0; if (u < 0 || u > 1.4) return; ctx.setTransform(1, 0, 0, 1, 0, 0); const r = rng(33);
  for (let i = 0; i < 26; i++) { const a = r() * 6.283, v = 700 + r() * 1300, sx = 540 + Math.cos(a) * v * u, sy = 760 + Math.sin(a) * v * u + 900 * u * u, sz = 40 + r() * 90; ctx.save(); ctx.translate(sx, sy); ctx.rotate(u * (r() * 8 - 4)); ctx.globalAlpha = clamp(1.4 - u);
    ctx.fillStyle = ['#4C2D63', '#7D4C93', '#FF9B7A', '#3F3480'][i % 4]; ctx.beginPath(); ctx.moveTo(0, -sz); ctx.lineTo(sz * .7, sz * .4); ctx.lineTo(-sz * .5, sz * .6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore() } ctx.globalAlpha = 1 }
const IMP = () => [T.imp1, T.imp2, T.imp3];
const hits = t => IMP().filter(k => t >= k).length;
const PALMS = { l: [-165, -70], r: [165, -70] };
function palms(x, p) { for (const k of ['l', 'r']) { const h = h2w(p, k); openHand(x, h[0], h[1] - 20 * p.s, 0, HERO, 1.15 * p.s) } }
function holdBtn(x, p, down) { const h = h2w(p, 'r'); button(x, h[0] + 10, h[1] - 10, down); gripHand(x, h[0], h[1], -1.2, HERO, .85) }
const PX = 700;                                           // Sockel mit dem Knopf
function pedestal(x, down) { x.fillStyle = '#C9C3D8'; x.fillRect(PX - 70, FY - 430, 140, 430); x.fillStyle = '#E8E4F4'; x.fillRect(PX - 95, FY - 450, 190, 30); x.fillRect(PX - 95, FY - 20, 190, 30); button(x, PX, FY - 450, down) }
const BTNTOP = () => [PX, FY - 500];
// Passanten im Hintergrund – bei jedem Drücken verschwindet einer
const PASS = [GUEST_A, WOMAN, GUEST_B, FRIEND, GUEST_A];
const VAN = () => [T.weg1, T.m1, T.m2];
function passers(x, t, cam) { const tt = ft(t); PASS.forEach((ch, i) => { const v = VAN()[i]; let a = 1; if (v !== undefined && t > v) { a = 1 - seg(t, v, v + .5); if (a <= 0) return } const dir = i % 2 ? -1 : 1, px = ((((tt * 110 * dir + i * 430) % 1700) + 1700) % 1700) - 300;
  x.save(); x.globalAlpha = a; actor(x, 'p' + i, ch, { x: px, y: standY(FY - 70, .5) - Math.abs(Math.sin(tt * 6 + i)) * 6, s: .5, face: dir, breath: tt * 2 + i, look: dir * .6, mouth: .3, time: tt }, cam); x.restore();
  if (a < 1) { const r = rng(i + 3); x.fillStyle = `rgba(255,240,180,${a})`; for (let k = 0; k < 12; k++) { const sx = px + (r() - .5) * 120, sy = FY - 70 - r() * 300 - (1 - a) * 200; x.beginPath(); x.arc(sx, sy, 6 + r() * 6, 0, 7); x.fill() } } }) }
const PRESS = () => [T.m1 - .2, T.drueck2 + .25];
const pressK = t => Math.max(0, ...PRESS().map(k => Math.sin(clamp((t - k + .35) / .5) * Math.PI)));
function pressHero(t, k, o = {}) { const p = hero(t, Object.assign({ x: 480, look: .8, lookY: .5 }, o)); const tgt = w2l(p, BTNTOP()); p.hands = { r: [lerp(96, tgt[0], k), lerp(222, tgt[1], k)] }; p.showH = { r: k > .3 }; return p }
const W2 = makeWalk({ pts: [[540, FY + 40], [740, FY + 40]], t0: T.kein, t1: T.waende, steps: 2, s: HS });

// 0) Hook: Straße, Sockel mit rotem Knopf, er entdeckt ihn
shot(0, (u) => push(u, [600, 820, .9], [620, 760, 1.25]), (x, t, u, cam) => { city(x, t, cam); passers(x, t, cam); pedestal(x, false); actor(x, 'h', HERO, hero(t, { x: 480, look: .9, lookY: .4, wide: 1, open: .4, brow: .8 }), cam); rain(x, t) });
// 1) Der Haken: ein Fremder verschwindet
shot(T.haken, (u) => push(u, [540, 860, .85], [540, 880, .95]), (x, t, u, cam) => { city(x, t, cam); passers(x, t, cam); pedestal(x, false); actor(x, 'h', HERO, hero(t, { x: 480, look: t > T.weg1 + .2 ? -.8 : .6, lookY: .2, brow: 1, sad: t > T.weg1 ? .9 : .2, open: t > T.weg1 ? .5 : 0, mouth: -.3 }), cam); rain(x, t) });
// 2) Er drückt: eine Million, zwei Millionen – und jedes Mal ist einer weg
shot(T.drueck, (u) => push(u, [600, 780, 1.1], [600, 820, 1.0]), (x, t, u, cam) => { city(x, t, cam); passers(x, t, cam); const k = pressK(t); pedestal(x, k > .8); const p = pressHero(t, k, { laugh: t > T.m1 ? 1 : 0, mouth: 1, wide: t > T.m1 ? 1 : 0 }); actor(x, 'h', HERO, p, cam); bills(x, t, T.m1, 40); bills(x, t, T.m2, 70, [-300, 1400]); rain(x, t) });
// 3) Beim dritten Mal: Hand über dem Knopf – und er hört auf
shot(T.stopp, (u) => push(u, [620, 640, 1.6], [600, 700, 1.9]), (x, t, u, cam) => { city(x, t, cam); passers(x, t, cam); pedestal(x, false); const k = .55 * easeIO(seg(t, T.stopp, T.dritt)); const p = pressHero(t, k, { look: kf(t, [[T.stopp, .8], [T.dritt + .3, .8], [T.dritt + .8, 0]]), lookY: kf(t, [[T.dritt + .3, .5], [T.dritt + .8, 0]]), mouth: 0, brow: .3 }); actor(x, 'h', HERO, p, cam); rain(x, ft(t)) });
// 4) „Das steht nicht im Skript“ – Blick in die Kamera
shot(T.moment, (u, t) => faceCam(hero(t, { x: 480 }), 1.8, 2.6, u), (x, t, u, cam) => { city(x, t, cam); passers(x, t, cam); pedestal(x, false); const p = hero(t, { x: 480, look: 0, lookY: 0, mouth: -.2, brow: kf(t, [[T.moment, .2], [T.schaut, 1.2]]), sad: -.4, wide: t > T.schaut ? 1.2 : 0, blink: 0 }); actor(x, 'h', HERO, p, cam); rain(x, ft(t)) });
// 5) Er rennt auf die Kamera zu
shot(T.rennt, (u, t) => { const k = easeIO(seg(t, T.zu, T.imp1)); return C(480, lerp(760, 620, k), lerp(1.0, 3.2, k) + Math.sin(t * 30) * .02 * k) },
  (x, t, u, cam) => { city(x, t, cam); const sw = Math.sin(t * 16), run = t > T.rennt + .2; const p = hero(t, { x: 480, y: standY(FY, HS) - (run ? Math.abs(sw) * 14 : 0), hands: run ? { l: [-96 + sw * 60, 160], r: [96 + sw * 60, 160] } : undefined, brow: -.8, sad: -.8, mouth: .4, open: .6, wide: 1, look: 0 }); actor(x, 'h', HERO, p, cam); rain(x, ft(t)) });
// 6) Aufprall, Risse, nochmal – bis es bricht
shot(T.imp1, (u, t) => { const h = headW(hero(t, { x: 480 })); const sh = IMP().reduce((a, k) => a + Math.exp(-Math.max(0, t - k) * 9) * (t >= k ? 1 : 0), 0); return C(h[0] + Math.sin(t * 70) * 24 * sh, h[1] + 120 + Math.cos(t * 60) * 18 * sh, 2.4 - .25 * sh, [14, 0]) },
  (x, t, u, cam) => { city(x, t, cam); const back = IMP().map(k => Math.exp(-Math.max(0, t - k) * 7) * (t >= k ? 1 : 0)).reduce((a, b) => a + b); const p = hero(t, { x: 480, hands: PALMS, showH: {}, brow: -1, sad: -1, mouth: -.4, open: .3 + back * .5, wide: back > .3 ? 1.4 : 0, blink: back > .5 ? .8 : 0 }); actor(x, 'h', HERO, p, cam); palms(x, p); rain(x, ft(t)) });
// 7) Draußen: alles weiß, das kaputte Video hinter ihm
shot(T.draussen, (u, t) => push(u, [540, 760, 1.5], [540, 700, .8]), (x, t, u, cam) => { voidBg(x, cam); brokenFrame(x, 540, 640, 1.05, 1); const p = hero(t, { x: 540, y: standY(FY + 40, HS), look: t > T.nichts ? Math.sin((t - T.nichts) * 2.4) * .9 : 0, lookY: -.2, brow: 1, sad: .6, wide: 1, open: t > T.nichts ? .5 : .1, mouth: -.3 }); actor(x, 'h', HERO, p, cam) });
// 8) Kein Boden, keine Wände, kein Ausgang: Wand ertasten, Rahmen verschwindet
shot(T.kein, (u) => push(u, [700, 720, .85], [700, 700, .95]), (x, t, u, cam) => { voidBg(x, cam); brokenFrame(x, 320, 640, .9, 1 - easeIO(seg(t, T.ausgang, T.ausgang + .7))); const q = W2.at(t); const wall = t > T.waende; const p = hero(t, { x: q.c[0], y: standY(q.c[1], q.s), look: t > T.ausgang ? -.9 : .6, brow: 1.1, sad: .9, open: .3 }); walkPose(p, q); if (wall && !q.moving) { p.hands = { l: [PALMS.r[0] - 60, -40], r: [PALMS.r[0], -90] }; p.showH = {} } actor(x, 'h', HERO, p, cam); if (wall && !q.moving) palms(x, p) });
// 9) Gefangen: winzig im Weiß
shot(T.gefangen, (u) => push(u, [540, 800, .7], [540, 820, .3]), (x, t, u, cam) => { voidBg(x, cam); actor(x, 'h', HERO, hero(t, { x: 540, y: standY(FY + 40, HS), look: Math.sin(t * 1.5) * .6, brow: 1, sad: 1.2, mouth: -.6 }), cam) });
// 10) „Lässt du ihn raus?“ – Hände an deinem Bildschirm
shot(T.frage, (u, t) => faceCam(hero(t), 1.7, 1.85, u, 160), (x, t, u, cam) => { voidBg(x, cam); const p = hero(t, { hands: PALMS, showH: {}, look: 0, lookY: 0, brow: .7, sad: .8, mouth: .1 }); actor(x, 'h', HERO, p, cam); palms(x, p) });

const CUTS = S.map((s) => Math.round(s.t0 * FPS)).concat([Math.round(T.ende * FPS)]);
FILM = { dur: T.ende, cuts: CUTS, fadeIn: 0, fadeOut: 0,
  cam(s, u, t) { return S[s].cam(u, t) },
  draw(t, cam, s, u) { layer('bg', cam, .55); const x = layer('mid', cam); S[s].draw(x, t, u, cam); comp([['bg', cam.b[0]], ['mid', 0]]);
    if (t >= T.imp1 && t < T.imp3) cracks(hits(t), 1); shards(t, T.imp3);
    for (const k of [T.m1, T.m2]) flash(t, k, .2, '120,255,150', .35); for (const k of IMP()) flash(t, k, .12, '255,255,255', .5); flash(t, T.imp3, .45, '255,255,255', 1) } };
