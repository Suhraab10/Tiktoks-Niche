// Video 55 „Jeden Tag doppelt so groß“ – 2D-Stickman. Die Figur bleibt gleich groß im Bild, die Welt schrumpft (v = Pixel pro Meter).
// Engine des /stickman-Plugins, 1080×1920. Zeiten aus timing.js (T).
const FY = 1250, HS = .85, HX = 540;               // Bodenlinie, Figurgröße, Standort der Hauptfigur
const FONT = '"Lilita One", Arial, sans-serif';
const BLINKS = []; for (let b = .7; b < 80; b += 2.9 + ((b * 7) % 1.3)) BLINKS.push(b);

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
// ===== Video 55 =====
const HP = 650;                                             // Figurhöhe in Pixel bei HS
const hs = (size, v) => HS * size * v / HP;                 // Figur-Skalierung für Größe (m) bei v px/m
function daySky(x, k = 0) { fill(x, ['#7FC8F0', '#5A9AE0', '#1A2A6A'][k], ['#FFE3A6', '#BFE0F8', '#5A7AC8'][k], -1600, 1300) }
function grass(x) { ground(x, FY, '#6BBF59', '#3E8A3A') }
function house(x, cx, v, col, gy = FY) { const w = 10 * v, h = 4 * v, r = 2.5 * v; x.fillStyle = col; x.fillRect(cx - w / 2, gy - h, w, h); x.fillStyle = '#8A3A3A'; x.beginPath(); x.moveTo(cx - w / 2 - .5 * v, gy - h); x.lineTo(cx, gy - h - r); x.lineTo(cx + w / 2 + .5 * v, gy - h); x.closePath(); x.fill();
  if (v < 6) return; x.fillStyle = '#5A2F2A'; x.fillRect(cx - .5 * v, gy - 2.1 * v, 1 * v, 2.1 * v); x.fillStyle = '#BFE0F8'; for (const s of [-1, 1]) x.fillRect(cx + s * 3 * v - .7 * v, gy - 3.2 * v, 1.4 * v, 1.2 * v) }
const HCOL = ['#F2E3C8', '#FFB8A0', '#BFE0F8', '#F6D86A', '#C8E6A0', '#E0C8F0'];
function houses(x, v, n = 9, gap = 13) { for (let i = 0; i < n; i++) house(x, 540 + (i - (n - 1) / 2) * gap * v, v, HCOL[i % 6]) }
function tiny(x, cx, gy, v, col) { const h = 1.7 * v; x.fillStyle = col; x.fillRect(cx - h * .14, gy - h * .75, h * .28, h * .45); x.fillRect(cx - h * .1, gy - h * .3, h * .07, h * .3); x.fillRect(cx + h * .03, gy - h * .3, h * .07, h * .3); x.fillStyle = '#F2D8B8'; x.beginPath(); x.arc(cx, gy - h * .87, h * .13, 0, 7); x.fill() }
function stadium(x, v) { const w = 110 * v; x.fillStyle = '#3E9A50'; x.fillRect(540 - w / 2, FY - 6, w, 30); for (const s of [-1, 1]) { const ex = 540 + s * w / 2; for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#8A87A0' : '#6A6880'; x.fillRect(s < 0 ? ex - (i + 1) * 4 * v : ex + i * 4 * v, FY - (i + 1) * 3 * v, 4 * v, (i + 1) * 3 * v) } x.fillStyle = '#2A1838'; x.fillRect(ex + s * 24 * v - 6, FY - 40 * v, 12, 40 * v); x.fillStyle = '#FFF2C8'; x.fillRect(ex + s * 24 * v - 40, FY - 40 * v - 30, 80, 30) } }
function breadPile(x, cx, n, v) { const r = rng(17); for (let i = 0; i < n; i++) { const row = Math.floor(i / 22), bx = cx - 130 + (i % 22) * 12 + (row % 2) * 6 + (r() - .5) * 6, by = FY - 6 - row * 9; x.fillStyle = r() > .5 ? '#D89A50' : '#C88A40'; x.beginPath(); x.ellipse(bx, by, 9, 6, 0, 0, 7); x.fill() } }
function cloud(x, cx, cy, s, a = 1) { x.fillStyle = `rgba(255,255,255,${a})`; for (const [dx, dy, r] of [[-80, 10, 60], [0, -20, 80], [80, 10, 60], [0, 30, 60]]) { x.beginPath(); x.arc(cx + dx * s, cy + dy * s, r * s, 0, 7); x.fill() } }
function cityMap(x, t) { ground(x, FY, '#7AA868', '#4A7A40'); const r = rng(29); for (let i = 0; i < 26; i++) { const cx = -600 + r() * 2300, cy = FY + 10 + r() * 700, w = 30 + r() * 80; x.fillStyle = '#9A98A8'; x.beginPath(); x.ellipse(cx, cy, w, w * .35, 0, 0, 7); x.fill(); x.fillStyle = '#C8C6D0'; x.beginPath(); x.ellipse(cx, cy, w * .5, w * .17, 0, 0, 7); x.fill() } x.strokeStyle = '#B0A890'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(-600, FY + 60 + i * 120); x.lineTo(1700, FY + 20 + i * 140); x.stroke() } }
function space(x, t) { fill(x, '#05040F', '#1A1640'); stars(x, 140) }
function earth(x, cx, cy, r, rot = 0) { x.save(); x.translate(cx, cy); const g = x.createRadialGradient(0, 0, r * .9, 0, 0, r * 1.15); g.addColorStop(0, 'rgba(120,190,255,.5)'); g.addColorStop(1, 'rgba(120,190,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r * 1.15, 0, 7); x.fill();
  x.fillStyle = '#2A6AC8'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.clip(); x.rotate(rot); x.fillStyle = '#5BBF6A'; for (const [a, b, w, h] of [[-.4, -.3, .5, .35], [.3, .1, .4, .5], [-.2, .5, .35, .2], [.5, -.5, .3, .2]]) { x.beginPath(); x.ellipse(a * r, b * r, w * r, h * r, a, 0, 7); x.fill() } x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(0, -r * .9, r * .5, r * .15, 0, 0, 7); x.fill(); x.restore() }
function horizon(x, R) { const cy = FY + R - 260; x.save(); const g = x.createRadialGradient(540, cy, R, 540, cy, R + 120); g.addColorStop(0, 'rgba(120,190,255,.7)'); g.addColorStop(1, 'rgba(120,190,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(540, cy, R + 120, 0, 7); x.fill(); x.fillStyle = '#2A6AC8'; x.beginPath(); x.arc(540, cy, R, 0, 7); x.fill(); x.clip(); x.fillStyle = '#5BBF6A'; x.beginPath(); x.ellipse(300, FY - 200, 500, 140, .1, 0, 7); x.fill(); x.beginPath(); x.ellipse(1000, FY - 150, 300, 90, -.1, 0, 7); x.fill(); x.restore() }
const quake = (t, steps) => steps.reduce((a, k) => a + (t >= k ? Math.exp(-(t - k) * 8) : 0), 0);
const STEPS10 = () => [T.beben + .1, T.beben + .8, T.beben + 1.5];
const giant = (t, o = {}) => hero(t, Object.assign({ x: 540 }, o));

// 0) Hook: er steht klein vor seinem Haus
shot(0, (u) => push(u, [540, 900, .8], [540, 980, 1.25]), (x, t, u, cam) => { const b = layer('bg', cam, .5); daySky(b); grass(x); house(x, 640, 90, '#F2E3C8'); actor(x, 'h', HERO, hero(t, { x: 300, s: hs(1.8, 90), y: standY(FY, hs(1.8, 90)), look: 0, wide: 1, open: .4, brow: .8 }), cam) });
// 1) Tag 1: 1,80 m, alles normal, Hose etwas kurz
shot(T.t1, (u) => push(u, [500, 820, 1.0], [520, 860, 1.1]), (x, t, u, cam) => { const b = layer('bg', cam, .5); daySky(b); grass(x); house(x, 900, 200, '#F2E3C8'); const p = hero(t, { x: 420, look: t > T.hose ? .3 : 0, lookY: t > T.hose ? 1 : 0, mouth: t > T.hose ? -.3 : .8, brow: t > T.hose ? .9 : .2 }); actor(x, 'h', HERO, p, cam); if (t > T.hose) { x.fillStyle = HERO.hand; for (const s of [-1, 1]) x.fillRect(420 + s * 34 - 14, FY - 40, 28, 26) } });
// 2) Tag 2: 3,60 m – auf Knien durch die Tür
shot(T.t2, (u) => push(u, [560, 900, .95], [600, 940, 1.1]), (x, t, u, cam) => { const b = layer('bg', cam, .5); daySky(b); grass(x); house(x, 760, 100, '#F2E3C8'); const k = easeIO(seg(t, T.knie, T.knie + .6)); actor(x, 'h', HERO, hero(t, { x: lerp(360, 560, k), y: standY(FY, HS) + k * 230, noLegs: k > .3, tilt: k * .35, look: .8, brow: 1, sad: .7, mouth: -.4 }), cam) });
// 3) Tag 3: über 7 m – Kopf aus dem Dach, Nachbarn filmen
shot(T.t3, (u) => push(u, [540, 860, .9], [540, 820, 1.0]), (x, t, u, cam) => { const b = layer('bg', cam, .5); daySky(b); grass(x); actor(x, 'h', HERO, hero(t, { x: 540, s: hs(7.4, 88), y: standY(FY, hs(7.4, 88)), look: t > T.filmen ? .8 : 0, lookY: .4, brow: 1, sad: .5, open: .4 }), cam); x.fillStyle = '#F2E3C8'; x.fillRect(540 - 440, FY - 4 * 88, 880, 4 * 88); x.fillStyle = '#8A3A3A'; x.beginPath(); x.moveTo(40, FY - 4 * 88); x.lineTo(540, FY - 6 * 88); x.lineTo(1040, FY - 4 * 88); x.closePath(); x.fill(); x.fillStyle = '#5A2F2A'; x.fillRect(500, FY - 185, 88, 185);
  if (t > T.filmen) [[880, '#3A5C9A'], [990, '#E4493F'], [140, '#7A56A0']].forEach(([cx, c], i) => { tiny(x, cx, FY + 120, 160, c); phone(x, cx + (cx > 540 ? -40 : 40), FY + 120 - 200, .35, 0, [['REC', 20]]) }) });
// 4) Tag 4: 14 m – Stadion, 300 Brötchen
shot(T.t4, (u) => push(u, [540, 900, .85], [540, 900, 1.0]), (x, t, u, cam) => { const b = layer('bg', cam, .5); daySky(b, 1); grass(x); stadium(x, 45); const eat = t > T.broetchen; actor(x, 'h', HERO, hero(t, { x: 540, mouth: eat ? 1 : .2, open: eat ? Math.abs(Math.sin(t * 9)) * .7 : 0, laugh: eat ? 0 : 1, blink: eat ? 0 : 1 }), cam); if (eat) breadPile(x, 820, Math.min(300, Math.floor((t - T.broetchen) * 260)), 45) });
// 5) Abo-Pause
shot(T.abo, (u) => push(u, [540, 860, 1.4], [540, 840, 1.55]), (x, t, u, cam) => { const b = layer('bg', cam, .5); daySky(b, 1); grass(x); stadium(x, 45); const up = ease(seg(t, T.abo + .2, T.abo + .6)); actor(x, 'h', HERO, hero(t, { hands: { r: [lerp(96, 120, up), lerp(222, -150, up)] }, showH: { r: up > .5 }, mouth: 1, brow: .6 }), cam) });
// 6) Tag 5: 29 m – größer als jedes Haus
shot(T.t5, (u) => push(u, [540, 1000, .7], [540, 900, .95]), (x, t, u, cam) => { const b = layer('bg', cam, .5); daySky(b, 1); grass(x);houses(x, 22, 9, 12); actor(x, 'h', HERO, hero(t, { look: Math.sin(t * 1.5) * .6, lookY: .8, brow: .9, open: .3 }), cam);houses(x, 26, 5, 22) });
// 6b) Tag 6: 58 m – Mama bringt das Essen mit dem Kran
function crane(x, cx, top, jx) { x.fillStyle = '#F6B73C'; x.fillRect(cx - 16, top, 32, FY - top); x.strokeStyle = '#C8841C'; x.lineWidth = 4; for (let y = top; y < FY - 30; y += 34) { x.beginPath(); x.moveTo(cx - 16, y); x.lineTo(cx + 16, y + 34); x.stroke() } x.fillRect(jx, top - 6, cx + 90 - jx, 16); x.fillStyle = '#3A3854'; x.fillRect(cx + 40, top - 2, 50, 40); x.fillStyle = '#BFD8EA'; x.fillRect(cx - 30, top + 16, 28, 22) }
function pot(x, cx, cy) { x.fillStyle = '#8A87A0'; x.beginPath(); x.roundRect(cx - 40, cy, 80, 56, 12); x.fill(); x.fillStyle = '#6A6880'; x.fillRect(cx - 50, cy, 100, 10); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 5; for (const d of [-18, 0, 18]) { x.beginPath(); x.moveTo(cx + d, cy - 8); x.quadraticCurveTo(cx + d + 10, cy - 24, cx + d, cy - 40); x.stroke() } }
shot(T.t6, (u) => push(u, [560, 980, .78], [600, 880, .95]), (x, t, u, cam) => { const b = layer('bg', cam, .5); daySky(b, 1); grass(x); houses(x, 11, 13, 12); const p = giant(t, { x: 460, look: t > T.kran ? .7 : 0, lookY: .3, mouth: t > T.kran + 1.4 ? .2 : .6, open: t > T.kran + 1.4 ? .8 : 0, brow: .5 }); const h = headW(p); crane(x, 900, h[1] - 140, h[0] + 60); actor(x, 'h', HERO, p, cam);
  const k = easeIO(seg(t, T.kran + .1, T.kran + 1.5)), py = lerp(FY - 60, h[1] + 60, k); x.strokeStyle = '#2A1838'; x.lineWidth = 3; x.beginPath(); x.moveTo(h[0] + 110, h[1] - 140); x.lineTo(h[0] + 110, py); x.stroke(); pot(x, h[0] + 110, py); tiny(x, 760, FY, 11, '#E4493F') });
// 7) Tag 7: 115 m – Flugzeuge fliegen um ihn herum
shot(T.t7, (u) => push(u, [540, 700, 1.1], [540, 820, .95]), (x, t, u, cam) => { const b = layer('bg', cam, .5); daySky(b, 1); for (let i = 0; i < 4; i++) cloud(b, ((t * 40 + i * 400) % 1600) - 200, 200 + i * 130, .6); grass(x);houses(x, 5.5, 30, 12); const p = giant(t, { look: kf(t, [[T.flug, 0], [T.flug + .4, -.8], [T.flug + 1.4, .8]]), lookY: -.3, wide: t > T.flug ? 1.2 : 0, brow: 1, open: .4 }); actor(x, 'h', HERO, p, cam); const h = headW(p);
  if (t > T.flug - .3) { const k = (t - T.flug + .3); jet(x, 1300 - k * 700, h[1] - 120 + Math.sin(k * 2) * 30, .35, -.1); jet(x, -250 + k * 600, h[1] + 240, .3, .15) } });
// 8) Tag 10: fast 1 km – Wolken im Gesicht, Erdbeben
shot(T.t10, (u, t) => { const q = quake(t, STEPS10()); return C(540 + Math.sin(t * 80) * 20 * q, 860 + Math.cos(t * 70) * 16 * q, .95, [3, 0]) }, (x, t, u, cam) => { const b = layer('bg', cam, .5); daySky(b, 2); grass(x);houses(x, .7, 80, 14); const p = giant(t, { blink: t > T.wolken && t < T.beben ? .6 : 0, brow: .8, sad: .4, mouth: -.3 }); actor(x, 'h', HERO, p, cam); const h = headW(p);
  if (t > T.wolken) { cloud(x, h[0] - 150, h[1] + 50, .8, .9); cloud(x, h[0] + 150, h[1] - 60, .7, .8) } for (const k of STEPS10()) if (t > k && t < k + .8) { const a = 1 - (t - k) / .8; x.fillStyle = `rgba(200,170,120,${a * .6})`; x.beginPath(); x.ellipse(540, FY, 300 + (t - k) * 500, 40 + (t - k) * 40, 0, 0, 7); x.fill() } });
// 8b) Tag 12: fast 4 km – trinkt einen See mit dem Strohhalm
shot(T.t12, (u) => push(u, [540, 900, .85], [580, 860, 1.0]), (x, t, u, cam) => { const b = layer('bg', cam, .5); daySky(b, 1); for (let i = 0; i < 3; i++) cloud(b, 100 + i * 420, 700 + (i % 2) * 120, .4, .8); cityMap(x, t); const lk = 1 - easeIO(seg(t, T.see + .4, T.see + 2.2)); if (lk > 0) { x.fillStyle = '#2DA0E0'; x.beginPath(); x.ellipse(860, FY + 160, 190 * lk + 4, 60 * lk + 2, 0, 0, 7); x.fill() } x.fillStyle = 'rgba(110,90,60,.5)'; x.beginPath(); x.ellipse(860, FY + 160, 194, 62, 0, 0, 7); x.fill();
  const dr = t > T.see; const p = giant(t, { look: dr ? .6 : 0, lookY: dr ? .6 : .2, mouth: dr ? -.2 : .6, brow: dr ? .3 : .6, blink: dr && t < T.see + 2.2 ? .5 : 0, laugh: t > T.see + 2.3 ? 1 : 0 }); actor(x, 'h', HERO, p, cam); const h = headW(p);
  if (dr) { const k = easeIO(seg(t, T.see, T.see + .35)), mx = h[0] + 28 * p.s, my = h[1] + 40 * p.s; x.lineCap = 'round'; x.strokeStyle = '#fff'; x.lineWidth = 16; x.beginPath(); x.moveTo(mx, my); x.lineTo(lerp(mx, 860, k), lerp(my, FY + 160, k)); x.stroke(); x.setLineDash([22, 22]); x.strokeStyle = '#E4493F'; x.stroke(); x.setLineDash([]) } });
// 9) Tag 14: 15 km – über Städte steigen, Armee ratlos
const W14 = makeWalk({ pts: [[300, FY], [780, FY]], t0: T.staedte, t1: T.armee + .3, steps: 3, s: HS });
shot(T.t14, (u) => push(u, [540, 860, .85], [600, 880, .9]), (x, t, u, cam) => { const b = layer('bg', cam, .5); fill(b, '#0E1440', '#7FA8E8', -1600, 1300); cityMap(x, t); const q = W14.at(t); const p = hero(t, { x: q.c[0], y: standY(q.c[1], q.s), look: .6, lookY: .5, brow: .7 }); walkPose(p, q); actor(x, 'h', HERO, p, cam);
  if (t > T.armee) for (let i = 0; i < 4; i++) { const hx = p.x - 300 + i * 190 + Math.sin(t * 2 + i) * 30; heli(x, hx, FY - 300 - i * 60, .18, t + i) } });
// 9b) Tag 17: 118 km – sieht ganz Deutschland
shot(T.t17, (u) => push(u, [540, 860, .95], [540, 820, 1.1]), (x, t, u, cam) => { const b = layer('bg', cam, .5); fill(b, '#0A1030', '#5A8AE0', -1600, 1300); stars(b, 40); horizon(x, 6000); for (let i = 0; i < 5; i++) cloud(x, -100 + i * 300, FY - 230 + (i % 2) * 30, .35, .9); const p = hero(t, { y: standY(FY + 200, HS), hands: { r: [70, -130] }, look: Math.sin(t * 1.1) * .8, lookY: .5, wide: 1, brow: 1, open: .3 }); actor(x, 'h', HERO, p, cam) });
// 10) Tag 20: Kopf im Weltall
shot(T.t20, (u) => push(u, [540, 900, .9], [540, 760, 1.2]), (x, t, u, cam) => { const b = layer('bg', cam, .5); space(b, t); horizon(x, 2600); actor(x, 'h', HERO, hero(t, { y: standY(FY + 300, HS), look: Math.sin(t * 1.3) * .7, lookY: -.3, wide: 1, brow: 1.1, open: .3, mouth: -.2 }), cam) });
// 10b) Tag 22: größer als der Mond – Mond als Kissen
function moon(x, cx, cy, r) { x.fillStyle = '#C8C6D0'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.fillStyle = '#A09EAC'; for (const [a, b, c] of [[-.3, -.2, .22], [.35, .1, .16], [-.05, .45, .12], [.2, -.45, .1]]) { x.beginPath(); x.arc(cx + a * r, cy + b * r, c * r, 0, 7); x.fill() } }
shot(T.t22, (u) => push(u, [540, 860, .9], [560, 760, 1.25]), (x, t, u, cam) => { const b = layer('bg', cam, .5); space(b, t); const sl = t > T.kissen + .3, k = easeIO(seg(t, T.kissen, T.kissen + .6)); const p = hero(t, { y: standY(FY + 100, HS) + Math.sin(t * 1.2) * 10, tilt: k * .3, look: sl ? 0 : .8, lookY: .2, wide: sl ? 0 : 1, blink: sl ? 1 : 0, mouth: sl ? .5 : .3, brow: .4 }); const h = headW(p);
  const mk = easeIO(seg(t, T.t22, T.mond + .6)); moon(x, lerp(1300, h[0] + 170, mk), h[1] + lerp(-200, 40, mk), 120); actor(x, 'h', HERO, p, cam); if (sl) txt(x, 'Z z z', h[0] - 160, h[1] - 170 - (t * 30 % 40), 60, '#fff', '#17141F') });
// 11) Tag 24: größer als die Erde – hält sie wie einen Ball
shot(T.t24, (u) => push(u, [540, 860, .85], [540, 820, 1.0]), (x, t, u, cam) => { const b = layer('bg', cam, .5); space(b, t); const k = easeIO(seg(t, T.ball, T.ball + .8)); const p = hero(t, { y: standY(FY + 100, HS) + Math.sin(t * 1.2) * 10, hands: { l: [lerp(-96, -150, k), lerp(222, 40, k)], r: [lerp(96, 150, k), lerp(222, 40, k)] }, look: 0, lookY: k * .7, mouth: .6, brow: .4, laugh: k > .9 ? 1 : 0 }); actor(x, 'h', HERO, p, cam);
  const ex = lerp(860, 540, k), ey = lerp(560, p.y + 140, k); earth(x, ex, ey, lerp(240, 150, k), t * .2); if (k > .9) for (const s of ['l', 'r']) { const h = h2w(p, s); openHand(x, h[0], h[1], 0, HERO, .9) } });
// 12) Und morgen? – die Erde wird noch kleiner
shot(T.morgen, (u) => push(u, [540, 800, 1.0], [540, 860, .8]), (x, t, u, cam) => { const b = layer('bg', cam, .5); space(b, t); const p = hero(t, { y: standY(FY + 100, HS) + Math.sin(t * 1.2) * 10, hands: { l: [-150, 40], r: [150, 40] }, lookY: .7, brow: 1, sad: .8, mouth: -.3 }); actor(x, 'h', HERO, p, cam); const r = lerp(150, 75, easeIO(seg(t, T.doppelt, T.doppelt + 1))); earth(x, 540, p.y + 140, r, t * .2) });
// 13) Frage + Outro: Blick in die Kamera
shot(T.frage, (u, t) => faceCam(hero(t), 1.6, 1.9, u, 140), (x, t, u, cam) => { const b = layer('bg', cam, .5); space(b, t); const p = hero(t, { look: 0, lookY: 0, mouth: .5, brow: .5 }); actor(x, 'h', HERO, p, cam); earth(x, 700, p.y + 20, 40, t * .2) });

const CUTS = S.map((s) => Math.round(s.t0 * FPS)).concat([Math.round(T.ende * FPS)]);
FILM = { dur: T.ende, cuts: CUTS, fadeIn: 0, fadeOut: 0,
  cam(s, u, t) { return S[s].cam(u, t) },
  draw(t, cam, s, u) { layer('bg', cam, .55); const x = layer('mid', cam); S[s].draw(x, t, u, cam); comp([['bg', cam.b[0]], ['mid', 0]]);
    for (const k of ['t2', 't3', 't4', 't5', 't6', 't7', 't10', 't12', 't14', 't17', 't20', 't22', 't24']) flash(t, T[k], .2, '255,255,255', .4) } };
