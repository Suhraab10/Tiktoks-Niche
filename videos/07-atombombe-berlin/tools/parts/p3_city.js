
// =====================================================================
// CITY: Neon-Berlin bei Nacht
// =====================================================================
const CITY = new THREE.Scene(); CITY.environment = ENV; CITY.environmentIntensity = 0.25;
CITY.fog = new THREE.FogExp2("#2a1438", 0.00011);
const skyU = { fire: { value: 0 }, white: { value: 0 }, fdir: { value: V(0, 0.1, -1) }, fogC: { value: new THREE.Color("#2a1438") } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(100000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
  fragmentShader: `uniform float fire, white; uniform vec3 fdir; uniform vec3 fogC; varying vec3 p;
    float h(vec3 q){ return fract(sin(dot(q, vec3(127.1,311.7,74.7)))*43758.5453); }
    void main(){ float y=clamp(p.y,0.,1.); vec3 top=vec3(0.012,0.014,0.05), mid=vec3(0.06,0.03,0.14), hor=vec3(0.32,0.12,0.34);
      vec3 c=mix(hor, mid, smoothstep(0.,0.12,y)); c=mix(c, top, smoothstep(0.1,0.6,y));
      vec3 g=floor(p*420.); float s=step(0.9975,h(g))*smoothstep(0.05,0.3,y)*(1.-fire); c+=vec3(s);
      float f=max(dot(p,normalize(fdir)),0.); c+=fire*(vec3(1.,0.45,0.12)*pow(f,3.)*1.6+vec3(0.5,0.2,0.08)*(1.-y)*0.9);
      c=mix(fogC, c, smoothstep(-0.02,0.3,p.y)); c=mix(c, vec3(1.,0.95,0.88)*3., white); gl_FragColor=vec4(c,1.); }` }));
sky.frustumCulled = false; CITY.add(sky);
const hemi = new THREE.HemisphereLight("#6a7cff", "#1a1020", 0.55); CITY.add(hemi);
const moonL = new THREE.DirectionalLight("#8aa0ff", 0.5); moonL.position.set(300, 500, 200); CITY.add(moonL);
const camFill = new THREE.PointLight("#ffd6f0", 0, 30, 1.2); CITY.add(camFill);
const fireL = new THREE.PointLight("#ffe2b0", 0, 0, 0); CITY.add(fireL); // Licht des Feuerballs (ohne Abfall)
const CI = instancer(CITY);
// Boden
const groundM = new THREE.MeshStandardMaterial({ color: "#0b0b14", roughness: 0.55, metalness: 0.2 });
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(240000, 240000), groundM); g.rotation.x = -Math.PI / 2; CITY.add(g); }
const plazaTex = canvasTex(512, 512, (c) => { c.fillStyle = "#262433"; c.fillRect(0, 0, 512, 512); c.strokeStyle = "#3a3850"; c.lineWidth = 2; for (let i = 0; i <= 512; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 512); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(512, i); c.stroke(); } const r = mulberry32(5); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.05})`; c.fillRect(r() * 512, r() * 512, 2, 2); } }, [40, 40]);
const plazaM = new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.6, metalness: 0.15 });
function flat(w, d, m, x, z, y = 0.02) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); CITY.add(p); return p; }
flat(560, 400, plazaM, 40, 20);
const roadM = new THREE.MeshStandardMaterial({ color: "#121218", roughness: 0.4, metalness: 0.3 });
const laneM = NEON("#ffe7a0", 0.8);
function road(x0, z0, x1, z1, w) { const len = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0); const p = flat(len, w, roadM, (x0 + x1) / 2, (z0 + z1) / 2, 0.03); p.rotation.z = -a;
  for (let s = 0; s < len; s += 18) CI.add("lane", UBOX, laneM, V(x0 + Math.cos(a) * s, 0.05, z0 + Math.sin(a) * s), QY(-a), V(7, 0.02, 0.25)); }
// ---------- Fernsehturm ----------
const TOWER = new THREE.Group(); CITY.add(TOWER);
const concrete = M("#6e7280", { roughness: 0.55, metalness: 0.2 });
{ const sh = cyl(4.6, 16, 250, concrete, 32); sh.position.y = 125; TOWER.add(sh);
  for (let y = 20; y < 200; y += 30) { const rg = cyl(16 - y * 0.046 + 0.3, 16 - y * 0.046 + 0.3, 0.8, NEON("#ff2bd6", 1.4), 32); rg.position.y = y; TOWER.add(rg); }
  for (let i = 0; i < 3; i++) { const st = box(1.2, 245, 1.2, NEON("#00e5ff", 1.6)); const a = i * 2.094; st.position.set(Math.cos(a) * 10, 122, Math.sin(a) * 10); st.rotation.set(Math.sin(a) * 0.024, 0, -Math.cos(a) * 0.024); TOWER.add(st); } }
const kugelM = new THREE.MeshStandardMaterial({ color: "#d0d4de", metalness: 0.9, roughness: 0.25, envMapIntensity: 1.2 });
{ const k = sph(16, kugelM, 48); k.position.y = 213; TOWER.add(k);
  const band = cyl(16.25, 16.25, 4, NEON("#ff2bd6", 1.8), 48); band.position.y = 215; TOWER.add(band);
  const band2 = cyl(15.2, 15.2, 1.2, NEON("#ffffff", 1.6), 48); band2.position.y = 205; TOWER.add(band2);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; const p = box(1.2, 5, 0.5, NEON("#ffe7b0", 1.4)); p.position.set(Math.cos(a) * 16.1, 222, Math.sin(a) * 16.1); p.rotation.y = -a + Math.PI / 2; p.scale.set(1, 1, 1); TOWER.add(p); }
  const top = cyl(4.4, 4.6, 40, concrete, 24); top.position.y = 248; TOWER.add(top);
  for (let i = 0; i < 12; i++) { const s = cyl(1.6, 1.6, 10, M(i % 2 ? "#e8e8e8" : "#d01818", { roughness: 0.5 }), 12); s.position.y = 273 + i * 8; s.scale.setScalar(1 - i * 0.06); TOWER.add(s); }
  const tip = glow("#ff2020", 24); tip.position.y = 368; TOWER.add(tip); const mid = glow("#ff2020", 16); mid.position.y = 255; TOWER.add(mid); }
// Pavillon (Faltdächer) am Fuß
for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const g = new THREE.Group(); g.position.set(Math.cos(a) * 34, 0, Math.sin(a) * 34); g.rotation.y = -a;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(20, 14, 4, 1, true), M("#7a7e8c", { roughness: 0.5, side: THREE.DoubleSide })); roof.position.y = 9; roof.rotation.y = Math.PI / 4; g.add(roof);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(20, 14, 4, 1, true)), lineMat("#00e5ff")); edge.position.y = 9; edge.rotation.y = Math.PI / 4; g.add(edge);
  const glass = box(26, 5, 26, M("#1a2440", { emissive: "#ffb870", emissiveIntensity: 0.6, roughness: 0.1, metalness: 0.5 })); glass.position.y = 2.5; g.add(glass); TOWER.add(g); }
// ---------- Weltzeituhr ----------
const WZU = new THREE.Group(); WZU.position.set(95, 0, 60); CITY.add(WZU);
const clockTex = canvasTex(512, 256, () => {}); // wird in drawClock gezeichnet
function drawClock(txt) { const c = clockTex.image.getContext("2d"); c.fillStyle = "#04060c"; c.fillRect(0, 0, 512, 256); c.font = "700 170px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = "#00e5ff"; c.shadowBlur = 30; c.fillStyle = "#bff6ff"; c.fillText(txt, 256, 136); clockTex.needsUpdate = true; }
drawClock("18:42");
{ const col = cyl(0.9, 1.1, 6.5, M("#8a8f98", { metalness: 0.8, roughness: 0.3 }), 16); col.position.y = 3.25; WZU.add(col);
  const base = cyl(4.2, 4.6, 0.5, M("#5a5f6a", { metalness: 0.4 }), 32); base.position.y = 0.25; WZU.add(base);
  const ring = new THREE.Group(); ring.position.y = 8; WZU.add(ring); WZU.userData.ring = ring;
  const drum = cyl(4.4, 4.4, 2.6, M("#202634", { metalness: 0.6, roughness: 0.3 }), 24); ring.add(drum);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; const p = box(1.0, 2.2, 0.1, NEON(NEONC[i % NEONC.length], 0.9)); p.position.set(Math.cos(a) * 4.42, 0, Math.sin(a) * 4.42); p.rotation.y = -a + Math.PI / 2; ring.add(p); }
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.1), new THREE.MeshBasicMaterial({ map: clockTex, toneMapped: false })); disp.position.set(0, 4.6, 1.0); WZU.add(disp); WZU.userData.disp = disp;
  const dispBack = box(4.5, 2.4, 0.3, M("#111")); dispBack.position.set(0, 4.6, 0.8); WZU.add(dispBack);
  const atom = new THREE.Group(); atom.position.y = 11.2; WZU.add(atom); WZU.userData.atom = atom;
  for (let i = 0; i < 3; i++) { const o = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.06, 6, 40), NEON("#ffe14a", 1.5)); o.rotation.set(i * 1.05, i * 0.7, 0); atom.add(o); const b = sph(0.28, NEON("#ff8a00", 1.6), 12); b.position.set(Math.cos(i * 2.1) * 1.8, Math.sin(i * 2.1) * 1.2, 0); atom.add(b); }
  const st = cyl(0.12, 0.12, 2.6, M("#8a8f98", { metalness: 0.8 }), 8); st.position.y = 10.2; WZU.add(st); }
// ---------- Schilder ----------
function signTex(text, col, bg = "#05060c", w = 512, h = 160, font = 110) { return canvasTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.font = `700 ${font}px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = col; c.shadowBlur = 26; c.fillStyle = col; c.fillText(text, w / 2, h / 2 + 6); c.shadowBlur = 0; c.strokeStyle = col; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); }); }
function sign(scene, text, col, w, x, y, z, ry = 0, k = 1.6) { const tex = signTex(text, col); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 160 / 512), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(k, k, k), toneMapped: false })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; }
function uSign(scene, x, y, z, ry = 0) { const t = canvasTex(128, 128, (c) => { c.fillStyle = "#1554c8"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#fff"; c.font = "700 104px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("U", 64, 70); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: new THREE.Color(1.5, 1.5, 1.5) })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); const p = cyl(0.12, 0.12, y, M("#444"), 8); p.position.set(x, y / 2 - 1.2, z - 0.1); scene.add(p); }
function sSign(scene, x, y, z, ry = 0) { const t = canvasTex(128, 128, (c) => { c.fillStyle = "#0a0a0a"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#13a538"; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "700 96px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("S", 64, 70); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: new THREE.Color(1.5, 1.5, 1.5), transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); }
// ---------- Fassaden: Altbau / Platte / Glas / Backstein (jedes Haus anders) ----------
const FAC = { altbau: ["#d9c7a3", "#e8dcc0", "#e6d08a", "#e3b9a8", "#b8c9a3", "#a9b6c2", "#d4a66a", "#f0e6d2", "#c9a3a3", "#9fb8b0"], platte: ["#c9c4b8", "#d8d2c4", "#b8b4aa", "#e0d8c8", "#cfc7b0"], glass: ["#2a4a66", "#1f3b52", "#35506a", "#2b3f4f", "#3a4e5e"], brick: ["#8a3b2a", "#7a3424", "#9a4a32", "#6e3a2e"] };
const facCache = new Map();
function facadeTex(style, seed, cols, rows, lit = 0.45, base) {
  const key = [style, seed, cols, rows, lit, base].join("|"); if (facCache.has(key)) return facCache.get(key);
  const pal = FAC[style]; const col = base || pal[Math.floor(mulberry32(seed * 7 + 3)() * pal.length)];
  const draw = (emi) => (c, w, h) => { const r = mulberry32(seed * 13 + 1); const cw = w / cols, rh = h / rows;
    c.fillStyle = emi ? "#000" : col; c.fillRect(0, 0, w, h); if (emi) { c.globalAlpha = 0.13; c.fillStyle = col; c.fillRect(0, 0, w, h); c.globalAlpha = 1; }
    if (style === "brick" && !emi) { for (let y = 0; y < h; y += 6) for (let x = (y / 6) % 2 ? 0 : 6; x < w; x += 12) { c.fillStyle = `rgba(0,0,0,${r() * 0.18})`; c.fillRect(x, y, 11, 5); } }
    if (style === "platte" && !emi) { c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 2; for (let y = 0; y <= h; y += rh) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = 0; x <= w; x += cw) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }
    if (style === "glass" && !emi) { c.fillStyle = "rgba(160,190,215,.35)"; for (let x = 0; x <= w; x += cw / 2) c.fillRect(x - 1, 0, 2, h); for (let y = 0; y <= h; y += rh) c.fillRect(0, y - 2, w, 4); }
    const balc = ["#d9772e", "#3a8a5a", "#3b6fb0", "#c8b040", "#b04a5a"][seed % 5];
    for (let y = 0; y < rows; y++) { const floorLit = r() < 0.18; if (style === "altbau" && !emi) { c.fillStyle = "rgba(255,255,255,.28)"; c.fillRect(0, y * rh + rh - 4, w, 4); }
      for (let x = 0; x < cols; x++) { const on = r() < lit || (style === "glass" && floorLit); const k = r(), k2 = r();
        const glassCol = on ? (style === "glass" ? `hsl(${200 + k * 20},60%,${78 + k2 * 12}%)` : k < 0.75 ? `hsl(${30 + k2 * 16},85%,${58 + k * 18}%)` : `hsl(${200 + k2 * 30},70%,${70 + k * 15}%)`) : style === "glass" ? "#0e1a26" : "#141822";
        let wx, wy, ww, wh;
        if (style === "altbau" || style === "brick") { ww = cw * 0.42; wh = rh * 0.6; wx = x * cw + (cw - ww) / 2; wy = y * rh + rh * 0.16; if (!emi) { c.fillStyle = "#f4f2ee"; c.fillRect(wx - 3, wy - 3, ww + 6, wh + 6); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(wx - 6, wy - 9, ww + 12, 4); } }
        else if (style === "platte") { ww = cw * 0.62; wh = rh * 0.42; wx = x * cw + (cw - ww) / 2; wy = y * rh + rh * 0.2; if (!emi && x % 3 === 1) { c.fillStyle = balc; c.fillRect(x * cw + 2, wy + wh + 3, cw - 4, rh * 0.22); } }
        else { ww = cw - 3; wh = rh - 5; wx = x * cw + 1.5; wy = y * rh + 2.5; }
        if (emi && !on) continue; c.fillStyle = glassCol; c.fillRect(wx, wy, ww, wh);
        if (!emi && (style === "altbau" || style === "brick")) { c.fillStyle = "#f4f2ee"; c.fillRect(wx + ww / 2 - 1.5, wy, 3, wh); c.fillRect(wx, wy + wh * 0.35, ww, 3); }
        if (on && !emi && style !== "glass" && r() < 0.3) { c.fillStyle = "rgba(120,40,20,.35)"; c.fillRect(wx, wy, ww * 0.3, wh); } } } };
  const out = { map: canvasTex(256, 512, draw(false)), emi: canvasTex(256, 512, draw(true)), col }; facCache.set(key, out); return out;
}
const facMatCache = new Map();
function facadeMat(style, seed, cols, rows, lit, base) { const k = [style, seed, cols, rows, lit, base].join("|"); if (facMatCache.has(k)) return facMatCache.get(k); const f = facadeTex(style, seed, cols, rows, lit, base);
  const m = new THREE.MeshStandardMaterial({ map: f.map, emissiveMap: f.emi, emissive: "#ffffff", emissiveIntensity: 0.6, roughness: style === "glass" ? 0.18 : 0.85, metalness: style === "glass" ? 0.55 : 0, envMapIntensity: style === "glass" ? 1.4 : 0.6 }); m.userData.col = f.col; facMatCache.set(k, m); return m; }
const OBST = []; // Hindernisse für Fußgänger (Kreise: x, z, r)
const nearB = [];
const STY = ["altbau", "altbau", "platte", "glass", "altbau", "brick"];
function building(x, z, w, h, d, seed, o = {}) {
  const style = o.style || STY[seed % STY.length]; const fh = style === "glass" ? 3.8 : style === "platte" ? 2.9 : 3.5; const fl = Math.max(3, Math.round(h / fh)), cols = Math.max(2, Math.round(w / (style === "glass" ? 2.6 : 3.6)));
  const lit = o.lit ?? 0.42; const mf = facadeMat(style, seed % 23, cols, fl, lit, o.col), ms = facadeMat(style, seed % 23, Math.max(2, Math.round(d / 3.6)), fl, lit, mf.userData.col);
  const mr = M(style === "glass" ? "#1a2028" : "#2a2a30", { roughness: 0.9 });
  const b = new THREE.Mesh(UBOX, [ms, ms, mr, mr, mf, mf]); b.scale.set(w, h, d); b.position.set(x, h / 2, z); b.rotation.y = o.ry || 0; CITY.add(b);
  const q = QY(o.ry || 0); const P = (lx, ly, lz) => V(lx, ly, lz).applyQuaternion(q).add(V(x, 0, z));
  if (style === "altbau" || style === "brick") { CI.add("cornice", UBOX, M("#e8e2d6", { roughness: 0.8 }), P(0, h + 0.25, 0), q, V(w + 0.8, 0.5, d + 0.8)); CI.add("mansard", UBOX, M("#3a3d48", { roughness: 0.7, metalness: 0.2 }), P(0, h + 1.9, 0), q, V(w - 1.2, 2.8, d - 1.2));
    if (style === "altbau") CI.add("socle", UBOX, M("#8a8278", { roughness: 0.9 }), P(0, 1.1, 0), q, V(w + 0.15, 2.2, d + 0.15)); }
  if (style === "platte") CI.add("cornice", UBOX, M("#9a968c", { roughness: 0.8 }), P(0, h + 0.4, 0), q, V(w + 0.3, 0.8, d + 0.3));
  const nc = o.neon || (hash(seed, 77) < 0.22 ? NEONC[seed % NEONC.length] : null);
  if (nc) for (const [lx, lz, sx, sz] of [[0, d / 2, w, 0.5], [0, -d / 2, w, 0.5], [w / 2, 0, 0.5, d], [-w / 2, 0, 0.5, d]]) CI.add("roofneon", UBOX, NEON("#ffffff", 2), P(lx, h + (style === "altbau" ? 3.4 : 1.0), lz), q, V(sx + 0.5, 0.4, sz + 0.5), nc);
  if (o.stripes && nc) for (const sx of [-1, 1]) CI.add("roofneon", UBOX, NEON("#ffffff", 2), P(sx * w / 2, h / 2, d / 2 + 0.3), q, V(0.5, h, 0.5), nc);
  OBST.push([x, z, Math.hypot(w, d) / 2 + 1]); nearB.push(b); return b;
}
// Alexanderplatz-Rand
building(215, 20, 40, 125, 30, 11, { style: "glass", neon: "#00e5ff", stripes: true }); // Hotel-Hochhaus
sign(CITY, "HOTEL BERLIN", "#00e5ff", 34, 215, 118, 35.6, 0);
building(110, 185, 150, 32, 46, 12, { style: "platte", neon: "#ff2bd6", col: "#d8d2c4" }); sign(CITY, "KAUFHAUS", "#ff2bd6", 44, 110, 26, 161.6, Math.PI);
building(-40, 210, 90, 28, 40, 13, { style: "altbau" }); sign(CITY, "KINO", "#ffe14a", 16, -40, 20, 189.6, Math.PI);
building(300, 140, 60, 45, 50, 14, { style: "brick" }); building(300, -120, 70, 60, 40, 15, { style: "glass", neon: "#7a5cff", stripes: true });
building(-150, -160, 70, 40, 60, 16, { style: "platte" }); building(60, -200, 120, 36, 40, 17, { style: "altbau" });
building(-170, 30, 50, 22, 60, 18, { style: "brick", col: "#9a4a32" }); // Rathaus-Block
sign(CITY, "CURRYWURST", "#ffe14a", 9, 165, 6, 85, -Math.PI / 2, 1.8);
sign(CITY, "SPÄTI", "#39ff88", 7, 165, 6, 105, -Math.PI / 2, 1.8);
uSign(CITY, 130, 4.2, 95, -Math.PI / 2 + 0.3); sSign(CITY, 150.5, 12, 60, -Math.PI / 2);
// ---------- City Chicken: beiges Altbau-Eckhaus am Platz (Front nach Süden bei z = -10, Ecke bei x = 136) ----------
const CC = { x0: 104, x1: 136, z0: -36, z1: -10, h: 19, g: 4.6 };
const roosterDraw = (c, cx, cy, k) => { c.save(); c.translate(cx, cy); c.scale(k, k); c.fillStyle = "#e0262d";
  c.beginPath(); c.ellipse(0, 10, 34, 26, 0, 0, 7); c.fill(); c.beginPath(); c.arc(26, -18, 15, 0, 7); c.fill(); // Körper + Kopf
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(20 + i * 8, -36 + Math.abs(i - 1) * 3, 6, 0, 7); c.fill(); } // Kamm
  c.beginPath(); c.moveTo(38, -18); c.lineTo(52, -13); c.lineTo(38, -9); c.fill(); // Schnabel
  for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(-36 - i * 4, -14 + i * 12, 20, 7, -0.9 + i * 0.35, 0, 7); c.fill(); } // Schwanz
  c.fillRect(-6, 32, 5, 16); c.fillRect(8, 32, 5, 16); c.fillStyle = "#fff"; c.beginPath(); c.arc(30, -21, 3.5, 0, 7); c.fill(); c.restore(); };
const ccSignTex = canvasTex(256, 256, (c) => { c.fillStyle = "#1d4fa8"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#fff"; c.lineWidth = 8; c.strokeRect(10, 10, 236, 236);
  roosterDraw(c, 120, 100, 1.45); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "700 24px 'Lilita One'"; c.fillText("EST. 1993", 128, 182); c.font = "700 40px 'Lilita One'"; c.fillText("CITY CHICKEN", 128, 226); });
const awnTex = canvasTex(256, 64, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#f4f6fa" : "#7fb6e6"; c.fillRect(i * 16, 0, 16, 64); } });
const valTex = canvasTex(512, 64, (c) => { for (let i = 0; i < 32; i++) { c.fillStyle = i % 2 ? "#f4f6fa" : "#7fb6e6"; c.fillRect(i * 16, 0, 16, 64); } c.fillStyle = "rgba(20,60,140,.85)"; c.fillRect(60, 6, 392, 52); c.fillStyle = "#fff"; c.font = "700 44px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("CITY CHICKEN", 256, 34); });
{ const W = CC.x1 - CC.x0, D = CC.z1 - CC.z0, cx = (CC.x0 + CC.x1) / 2, cz = (CC.z0 + CC.z1) / 2;
  // Obergeschosse: Altbau-Fassade (beige, weiße Fensterrahmen), Erdgeschoss wird extra gebaut
  const up = CC.h - CC.g; const mF = facadeMat("altbau", 501, 8, 4, 0.5, "#dccaa2"), mS = facadeMat("altbau", 502, 7, 4, 0.5, "#dccaa2"), mR = M("#3a3d48", { roughness: 0.7 });
  const body = new THREE.Mesh(UBOX, [mS, mS, mR, mR, mF, mF]); body.scale.set(W, up, D); body.position.set(cx, CC.g + up / 2, cz); CITY.add(body);
  const sock = box(W, CC.g, D, M("#d6c49c", { roughness: 0.85 })); sock.position.set(cx, CC.g / 2, cz); CITY.add(sock);
  const corn = box(W + 0.9, 0.55, D + 0.9, M("#efe6d2", { roughness: 0.8 })); corn.position.set(cx, CC.h + 0.27, cz); CITY.add(corn);
  const band = box(W + 0.4, 0.35, D + 0.4, M("#efe6d2", { roughness: 0.8 })); band.position.set(cx, CC.g + 0.1, cz); CITY.add(band);
  const mans = box(W - 1.4, 3, D - 1.4, M("#3a3d48", { roughness: 0.6, metalness: 0.25 })); mans.position.set(cx, CC.h + 2, cz); CITY.add(mans);
  for (let i = 0; i < 5; i++) { const dm = box(1.6, 1.6, 1.2, M("#efe6d2")); dm.position.set(CC.x0 + 3.5 + i * 6.2, CC.h + 2.2, CC.z1 - 0.5); CITY.add(dm); const dw = box(0.9, 1.0, 0.05, NEON("#ffcf8a", 0.9)); dw.position.set(CC.x0 + 3.5 + i * 6.2, CC.h + 2.1, CC.z1 + 0.12); CITY.add(dw); }
  // Erdgeschoss: Fensterbögen mit roten Rahmen + warmes Licht innen, Markisen, Schriftzug
  const red = M("#b3141c", { roughness: 0.45 }), glassIn = new THREE.MeshStandardMaterial({ color: "#2a1a10", emissive: "#ffcf8a", emissiveIntensity: 0.75, roughness: 0.12, metalness: 0.3 });
  const bays = (n, along) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; const g = new THREE.Group();
      if (along === "x") { g.position.set(CC.x0 + u * W, 0, CC.z1 + 0.02); } else { g.position.set(CC.x1 + 0.02, 0, CC.z0 + u * D); g.rotation.y = Math.PI / 2; }
      const bw = (along === "x" ? W : D) / n - 1.2, door = along === "x" && i === 2;
      const gl = box(bw, door ? 3.0 : 2.6, 0.08, glassIn); gl.position.set(0, door ? 1.5 : 1.9, 0); g.add(gl);
      for (const [w, h, x, y] of [[bw + 0.3, 0.16, 0, door ? 3.05 : 3.25], [bw + 0.3, 0.16, 0, door ? 0.02 : 0.55], [0.16, door ? 3.0 : 2.8, -bw / 2, door ? 1.5 : 1.9], [0.16, door ? 3.0 : 2.8, bw / 2, door ? 1.5 : 1.9], [0.1, door ? 3.0 : 2.7, 0, door ? 1.5 : 1.9]]) { const f = box(w, h, 0.14, red); f.position.set(x, y, 0.04); g.add(f); }
      if (!door) { const ws = box(bw, 0.5, 0.14, M("#d6c49c")); ws.position.set(0, 0.28, 0.02); g.add(ws); }
      // Markise (blau-weiß gestreift, schräg) + Volant
      const aw = new THREE.Mesh(new THREE.PlaneGeometry(bw + 0.6, 1.9), new THREE.MeshStandardMaterial({ map: awnTex, side: THREE.DoubleSide, roughness: 0.7, emissive: "#9fc8ee", emissiveIntensity: 0.12 }));
      aw.position.set(0, 3.9, 0.85); aw.rotation.x = -Math.PI / 2 + 0.55; g.add(aw);
      const va = new THREE.Mesh(new THREE.PlaneGeometry(bw + 0.6, 0.42), new THREE.MeshStandardMaterial({ map: valTex, side: THREE.DoubleSide, roughness: 0.7, emissive: "#ffffff", emissiveMap: valTex, emissiveIntensity: 0.35 }));
      va.position.set(0, 3.27, 1.65); g.add(va);
      CITY.add(g); } };
  bays(5, "x"); bays(4, "z");
  // Leuchtschrift auf der Fassade + Eck-Schild (blau mit rotem Hahn)
  const lt = canvasTex(1024, 128, (c) => { c.font = "700 104px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = "#9fd0ff"; c.shadowBlur = 18; c.fillStyle = "#ffffff"; c.fillText("CITY CHICKEN", 512, 70); });
  const lm = new THREE.MeshBasicMaterial({ map: lt, transparent: true, toneMapped: false, color: new THREE.Color(0.6, 0.6, 0.6) });
  const l1 = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.75), lm); l1.position.set(cx, CC.g - 0.05 + 0.75, CC.z1 + 0.25); l1.scale.setScalar(0.85); CITY.add(l1);
  const l2 = l1.clone(); l2.position.set(CC.x1 + 0.25, CC.g + 0.7, cz); l2.rotation.y = Math.PI / 2; CITY.add(l2);
  const sm = new THREE.MeshBasicMaterial({ map: ccSignTex, toneMapped: false, color: new THREE.Color(1.25, 1.25, 1.25) });
  const sg = new THREE.Group(); sg.position.set(CC.x1 + 0.9, 7.2, CC.z1 + 0.9); sg.rotation.y = Math.PI / 4; CITY.add(sg);
  const sb = box(2.4, 2.4, 0.2, M("#14357a")); sg.add(sb); for (const sd of [1, -1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), sm); pl.position.z = sd * 0.11; pl.rotation.y = sd > 0 ? 0 : Math.PI; sg.add(pl); }
  const arm = box(0.12, 0.12, 1.4, M("#222")); arm.position.set(-0.4, 1.3, -0.55); arm.rotation.y = 0.0; sg.add(arm);
  const sgl = glow("#5a9cff", 6, 0.35); sgl.position.copy(sg.position); CITY.add(sgl);
  const ccL = new THREE.PointLight("#ffd9a8", 3, 16, 1.3); ccL.position.set(120, 3.2, -6.5); CITY.add(ccL);
  const ccL2 = new THREE.PointLight("#ffd9a8", 4, 12, 1.3); ccL2.position.set(108, 3.2, -6.5); CITY.add(ccL2); const ccL3 = ccL2.clone(); ccL3.position.x = 132; CITY.add(ccL3);
  OBST.push([cx, cz, 4]); }
// Holz-Biertische vor dem Laden (lange Seite entlang z), Bänke links/rechts
const CCT = [108, 120, 132], CCZ = -4.5;
const woodM = M("#9a6a3e", { roughness: 0.75 }), woodD = M("#7a4f2c", { roughness: 0.8 });
for (const tx of CCT) { const top = box(0.9, 0.06, 2.3, woodM, 0.01); top.position.set(tx, 0.85, CCZ); CITY.add(top);
  for (const dz of [-1.0, 1.0]) for (const dx of [-0.32, 0.32]) { const l = box(0.06, 0.82, 0.06, woodD); l.position.set(tx + dx, 0.41, CCZ + dz); CITY.add(l); }
  for (const sd of [-1, 1]) { const b = box(0.3, 0.05, 2.3, woodM, 0.01); b.position.set(tx + sd * 0.8, 0.4, CCZ); CITY.add(b); for (const dz of [-1.0, 1.0]) { const l = box(0.05, 0.38, 0.05, woodD); l.position.set(tx + sd * 0.8, 0.19, CCZ + dz); CITY.add(l); } }
  OBST.push([tx, CCZ, 2.2]); }
// Essen auf dem Tablett (vor dem Protagonisten am Tisch 120, Ostseite): halbes Hähnchen, Pommes, Salat, Getränk
const FOOD = new THREE.Group(); CITY.add(FOOD);
function tray(x, z, full) { const g = new THREE.Group(); g.position.set(x, 0.885, z); FOOD.add(g);
  const tr = box(0.4, 0.02, 0.5, M("#c0262d", { roughness: 0.4 }), 0.008); g.add(tr);
  const pap = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.46), new THREE.MeshStandardMaterial({ map: canvasTex(128, 160, (c) => { c.fillStyle = "#f4f0e4"; c.fillRect(0, 0, 128, 160); c.globalAlpha = 0.6; roosterDraw(c, 64, 70, 0.6); c.globalAlpha = 1; c.fillStyle = "#1d4fa8"; c.font = "700 16px 'Lilita One'"; c.textAlign = "center"; c.fillText("CITY CHICKEN", 64, 140); }), roughness: 0.9 }));
  pap.rotation.x = -Math.PI / 2; pap.position.y = 0.012; g.add(pap);
  const skin = M("#c8782a", { roughness: 0.45, metalness: 0.05 }), skinD = M("#a85a1c", { roughness: 0.5 });
  // halbes Hähnchen: Brust + Keule
  const br = box(0.15, 0.07, 0.12, skin, 0.03); br.position.set(-0.04, 0.05, 0.08); br.rotation.y = 0.3; g.add(br);
  for (let i = 0; i < 4; i++) { const sp = box(0.03, 0.012, 0.03, skinD, 0.005); sp.position.set(-0.08 + i * 0.03, 0.086, 0.06 + (i % 2) * 0.03); g.add(sp); }
  const kl = box(0.1, 0.06, 0.07, skin, 0.025); kl.position.set(0.05, 0.04, 0.16); kl.rotation.y = -0.5; g.add(kl); const bone = cyl(0.008, 0.01, 0.06, M("#f4eee0"), 8); bone.rotation.z = Math.PI / 2; bone.rotation.y = -0.5; bone.position.set(0.11, 0.045, 0.2); g.add(bone);
  // Pommes in roter Schale
  const fb = box(0.11, 0.07, 0.09, M("#d81e28", { roughness: 0.5 }), 0.01); fb.position.set(0.1, 0.045, -0.1); g.add(fb); const r = mulberry32(x * 10 | 0);
  for (let i = 0; i < 22; i++) { const f = box(0.012, 0.07 + r() * 0.04, 0.012, M("#f2c14a", { roughness: 0.6, emissive: "#6a4a10", emissiveIntensity: 0.2 })); f.position.set(0.1 + (r() - 0.5) * 0.08, 0.1 + r() * 0.02, -0.1 + (r() - 0.5) * 0.06); f.rotation.set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5); g.add(f); }
  // Salat in weißer Schale
  const bw = cyl(0.07, 0.05, 0.045, M("#f6f6f2", { roughness: 0.3 }), 20); bw.position.set(-0.09, 0.03, -0.11); g.add(bw);
  for (let i = 0; i < 12; i++) { const l = box(0.04, 0.008, 0.03, M(i % 3 ? "#5fae3a" : "#8acb4a", { roughness: 0.7 })); l.position.set(-0.09 + (r() - 0.5) * 0.08, 0.058 + r() * 0.012, -0.11 + (r() - 0.5) * 0.08); l.rotation.set(r(), r() * 3, r()); g.add(l); }
  for (let i = 0; i < 3; i++) { const tm = box(0.022, 0.018, 0.022, M("#e0262d", { roughness: 0.4 }), 0.006); tm.position.set(-0.11 + i * 0.02, 0.068, -0.1 + (i - 1) * 0.025); g.add(tm); }
  for (let i = 0; i < 2; i++) { const cu = cyl(0.018, 0.018, 0.006, M("#cfe8a8"), 12); cu.position.set(-0.07, 0.068, -0.13 + i * 0.04); g.add(cu); }
  if (full) { const cup = cyl(0.04, 0.035, 0.15, M("#f4f2ee", { roughness: 0.5 }), 16); cup.position.set(0.24, 0.075, -0.2); g.add(cup); const lid = cyl(0.042, 0.042, 0.012, M("#1d4fa8"), 16); lid.position.set(0.24, 0.155, -0.2); g.add(lid); const straw = cyl(0.005, 0.005, 0.1, M("#e0262d"), 6); straw.position.set(0.25, 0.2, -0.2); g.add(straw); }
  return g; }
tray(120.27, -3.85, true); tray(119.73, -3.85, false); tray(108.27, -3.85, false); tray(132.27, -5.15, false);
// Kiosk + Bänke + Bäume auf dem Platz (Hindernisse)
{ const k = box(4, 3, 3, M("#2a2238"), 0.1); k.position.set(140, 1.5, 95); CITY.add(k); OBST.push([140, 95, 3.2]);
  const awn = box(4.6, 0.3, 4, NEON("#ff8a00", 0.8)); awn.position.set(140, 3.2, 95); CITY.add(awn); }
const TREES = [[60, 20], [125, 25], [60, 110], [125, 125], [40, 70]];
for (const [x, z] of TREES) { const tr = cyl(0.3, 0.4, 5, M("#3a2a20"), 8); tr.position.set(x, 2.5, z); CITY.add(tr); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4, 1), M("#1d4a2a", { roughness: 0.9, emissive: "#0a2a10", emissiveIntensity: 0.4 })); l.position.set(x + (hash(i, x) - 0.5) * 2.4, 6.5 + hash(i, z) * 1.6, z + (hash(i + 3, x) - 0.5) * 2.4); CITY.add(l); }
  const ringL = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.08, 6, 32), NEON("#39ff88", 1.2)); ringL.rotation.x = Math.PI / 2; ringL.position.set(x, 0.15, z); CITY.add(ringL); OBST.push([x, z, 1.9]); }
for (const [x, z, ry] of [[85, 35, 0], [105, 85, Math.PI / 2], [70, 90, 0.4]]) { const b = box(3.2, 0.5, 0.8, M("#5a4a3a")); b.position.set(x, 0.55, z); b.rotation.y = ry; CITY.add(b); const bl = box(3.2, 0.7, 0.12, M("#5a4a3a")); bl.position.set(x - Math.sin(ry) * 0.4, 1.1, z - Math.cos(ry) * 0.4); bl.rotation.y = ry; CITY.add(bl); OBST.push([x, z, 2.0]); }
OBST.push([95, 60, 5.2]); // Weltzeituhr
for (let i = 0; i < 6; i++) OBST.push([Math.cos(i / 6 * 6.283) * 34, Math.sin(i / 6 * 6.283) * 34, 18]);
// Laternen
const LAMPS = [[52, 50], [135, 55], [90, 125], [52, 125], [135, 128]];
for (const [x, z] of LAMPS) { const p = cyl(0.12, 0.16, 6, M("#2a2c30", { metalness: 0.7 }), 8); p.position.set(x, 3, z); CITY.add(p); const h = box(0.8, 0.25, 0.8, NEON("#ffe2b0", 1.4)); h.position.set(x, 6.1, z); CITY.add(h); const g = glow("#ffcf8a", 6, 0.6); g.position.set(x, 6, z); CITY.add(g); OBST.push([x, z, 0.8]); }
// ---------- S-Bahn-Viadukt (entlang z bei x = 152) + Zug ----------
{ const vm = M("#3a2f3a", { roughness: 0.8 }); for (let z = -600; z < 600; z += 20) { const pier = box(3, 8, 12, vm); pier.position.set(152, 4, z); CITY.add(pier); }
  const deck = box(12, 2, 1200, vm); deck.position.set(152, 9, 0); CITY.add(deck); for (const s of [-1, 1]) { const n = box(0.3, 0.3, 1200, NEON("#ff2bd6", 1.2)); n.position.set(152 + s * 6.1, 9.8, 0); CITY.add(n); } }
const TRAIN = new THREE.Group(); CITY.add(TRAIN);
for (let i = 0; i < 4; i++) { const car = box(3, 3.6, 17.5, M("#b5121b", { roughness: 0.4 }), 0.3); car.position.set(0, 0, i * 18); TRAIN.add(car); const up = box(3.05, 1.2, 17.5, M("#f2c400", { roughness: 0.4 }), 0.2); up.position.set(0, 1.4, i * 18); TRAIN.add(up);
  for (const s of [-1, 1]) { const w = box(0.05, 1, 15, NEON("#fff1c8", 1.3)); w.position.set(s * 1.53, 0.7, i * 18); TRAIN.add(w); } }
function updateTrain(t) { TRAIN.position.set(152, 11.8, -300 + ((t * 14) % 700)); }
// Tram
const TRAM = new THREE.Group(); CITY.add(TRAM);
for (let i = 0; i < 3; i++) { const car = box(10, 3.3, 2.6, M("#f2c400", { roughness: 0.4 }), 0.3); car.position.set(i * 10.4, 1.9, 0); TRAM.add(car); for (const s of [-1, 1]) { const w = box(8.5, 1.1, 0.05, NEON("#fff1c8", 1.2)); w.position.set(i * 10.4, 2.3, s * 1.32); TRAM.add(w); } }
road(-150, 140, 600, 140, 14);
function updateTram(t) { TRAM.position.set(260 - t * 7, 0, 140); }
// ---------- Unter den Linden + Brandenburger Tor (Westen) ----------
road(-150, 150, -2600, 150, 22); road(500, -20, 3800, -20, 30);
const LINDEN = [];
const TRUNKG = new THREE.CylinderGeometry(0.25, 0.35, 1, 6), LEAFG = new THREE.IcosahedronGeometry(1, 1), lleafM = M("#1f4a2e", { roughness: 0.9, emissive: "#0c2a14", emissiveIntensity: 0.5 });
const lbodyTex = windowTex(31, 14, 7, 0.75, 0.55), lbodyM = new THREE.MeshStandardMaterial({ color: "#20212e", map: lbodyTex, emissiveMap: lbodyTex, emissive: "#ffffff", emissiveIntensity: 1.2, roughness: 0.6 });
for (let x = -200; x > -2240; x -= 16) for (const s of [-1, 1]) { const z = 150 + s * 15; CI.add("ltrunk", TRUNKG, M("#2a1e18"), V(x, 2.5, z), null, V(1, 5, 1)); CI.add("lleaf", LEAFG, lleafM, V(x, 6.5, z), null, V(3.4, 2.8, 3.4)); LINDEN.push([x, z]); }
const LBM = [0, 1, 2, 3, 4].map((k) => facadeMat(k === 3 ? "glass" : "altbau", 60 + k, 18, 6, 0.45));
for (let x = -260; x > -2200; x -= 70) for (const s of [-1, 1]) { const h = 20 + hash(x, s) * 8; const k = Math.floor(hash(x, s + 9) * 5); CI.add("lbody" + k, UBOX, LBM[k], V(x, h / 2, 150 + s * 46), null, V(64, h, 26)); CI.add("cornice", UBOX, M("#e8e2d6", { roughness: 0.8 }), V(x, h + 0.25, 150 + s * 46), null, V(64.6, 0.5, 26.6)); }
// Tor (zerlegbar in Teile)
const TOR = new THREE.Group(); TOR.position.set(-2300, 0, 150); CITY.add(TOR);
const sand = new THREE.MeshStandardMaterial({ color: "#d9c9a3", roughness: 0.7, emissive: "#ffb060", emissiveIntensity: 0.25 });
const torParts = [];
function torPart(m, x, y, z) { m.position.set(x, y, z); TOR.add(m); torParts.push({ m, p0: m.position.clone(), r0: m.rotation.clone() }); return m; }
for (const zc of [-27.5, -16.5, -5.5, 5.5, 16.5, 27.5]) for (const xc of [-4.5, 4.5]) torPart(cyl(0.95, 1.05, 14, sand, 16), xc, 7.4, zc);
for (const zc of [-30, -18, -6, 6, 18, 30]) torPart(box(11, 2.6, 12, sand), 0, 15.7, zc);
for (const zc of [-22, -11, 0, 11, 22]) torPart(box(10, 3.2, 11, sand), 0, 18.6, zc);
torPart(box(9, 2.4, 14, sand), 0, 21.4, 0);
const quad = new THREE.Group(); { const qm = M("#3f6f5a", { metalness: 0.6, roughness: 0.4 }); for (let i = 0; i < 4; i++) { const h = box(1.2, 2.2, 3.4, qm, 0.2); h.position.set(-1.5, 1.4, -3 + i * 2); quad.add(h); const hd = box(1.4, 1.2, 0.8, qm, 0.2); hd.position.set(-2.6, 2.8, -3 + i * 2); quad.add(hd); } const wag = box(2, 1.4, 4, qm, 0.2); wag.position.set(0.8, 1.2, 0); quad.add(wag); const vic = box(0.8, 3.4, 0.8, qm, 0.2); vic.position.set(0.8, 3.6, 0); quad.add(vic); const ar = box(0.3, 1.8, 2.2, qm, 0.1); ar.position.set(0.8, 5.6, 0); quad.add(ar); }
torPart(quad, 0, 22.6, 0);
for (const s of [-1, 1]) torPart(box(10, 9, 12, sand), 0, 4.5, s * 40);
const torLight = new THREE.PointLight("#ffc27a", 3, 90, 1.2); torLight.position.set(-2330, 12, 150); CITY.add(torLight);
const torGlow = glow("#ffb060", 70, 0.35); torGlow.position.set(-2304, 14, 150); CITY.add(torGlow);
// ---------- Karl-Marx-Allee (Osten): lange Plattenbauten ----------
for (let x = 650; x < 3700; x += 140) for (const s of [-1, 1]) building(x, -20 + s * 42, 120, 32 + hash(x, s) * 10, 22, 40 + (x / 140 | 0) * 2 + (s > 0 ? 1 : 0), { style: hash(x, s + 3) < 0.7 ? "altbau" : "platte", col: hash(x, s + 3) < 0.7 ? ["#efe6d2", "#e6dcc4", "#f2ead8"][(x / 140 | 0) % 3] : undefined, lit: 0.5 });
// ---------- Kiez in 9 km Entfernung (Süden, z = 9000) ----------
const KZ = 9000;
road(0, KZ - 400, 0, KZ + 250, 12);
for (let z = KZ - 380; z < KZ + 240; z += 34) for (const s of [-1, 1]) building(s * 24, z, 18, 15 + hash(z, s) * 4, 30, 200 + (z - KZ + 400) / 34 * 2 + (s > 0 ? 1 : 0), { ry: 0, style: hash(z, s + 1) < 0.8 ? "altbau" : "brick", lit: 0.55 });
const KTREES = []; for (let z = KZ - 360; z < KZ + 230; z += 17) for (const s of [-1, 1]) { const x = s * 11.5 + (hash(z, s) - 0.5) * 0.4; const tr = cyl(0.22, 0.32, 4.4, M("#3a2a20"), 8); tr.position.set(x, 2.2, z); CITY.add(tr);
  const leaves = []; for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), new THREE.MeshStandardMaterial({ color: "#1f4a2e", roughness: 0.9, emissive: "#ff6a1a", emissiveIntensity: 0 })); l.position.set(x + (hash(i, z) - 0.5) * 1.8, 5.6 + hash(i, s + z) * 1.2, z + (hash(i + 3, z) - 0.5) * 1.8); CITY.add(l); leaves.push(l); }
  KTREES.push({ x, z, leaves }); }
const KCARS = []; for (let z = KZ - 340; z < KZ + 200; z += 13) for (const s of [-1, 1]) { if (hash(z, s + 5) < 0.35) continue; const g = new THREE.Group(); const col = TOPC[(z / 13 + s + 20 | 0) % TOPC.length]; const b = box(1.9, 0.9, 4.3, M(col, { metalness: 0.6, roughness: 0.35 }), 0.2); b.position.y = 0.75; g.add(b); const c = box(1.7, 0.7, 2.3, M("#0d1018", { roughness: 0.1, metalness: 0.6 }), 0.2); c.position.set(0, 1.5, -0.2); g.add(c);
  for (const wz of [-1.4, 1.4]) for (const wx of [-0.9, 0.9]) { const w = cyl(0.36, 0.36, 0.25, M("#111"), 12); w.rotation.z = Math.PI / 2; w.position.set(wx, 0.36, wz); g.add(w); }
  g.position.set(s * 7.3, 0, z); CITY.add(g); KCARS.push(g); }
// Straßenlaternen im Kiez
for (let z = KZ - 370; z < KZ + 240; z += 30) for (const s of [-1, 1]) { const p = cyl(0.1, 0.14, 7, M("#2a2c30", { metalness: 0.7 }), 8); p.position.set(s * 9, 3.5, z + 15); CITY.add(p); const h = box(0.6, 0.2, 1.4, NEON("#ffd9a0", 1.5)); h.position.set(s * 8.4, 7, z + 15); CITY.add(h); }
sign(CITY, "SPÄTI", "#39ff88", 6, 14.6, 4.5, KZ + 20, -Math.PI / 2, 1.8); sign(CITY, "DÖNER", "#ff8a00", 6, -14.6, 4.5, KZ - 40, Math.PI / 2, 1.8); sign(CITY, "BÄCKEREI", "#ffe14a", 7, 14.6, 4.5, KZ - 90, -Math.PI / 2, 1.8);
// ---------- Ferne Stadt (instanziert) ----------
const FARM = [["altbau", 1], ["altbau", 2], ["altbau", 3], ["platte", 4], ["platte", 5], ["glass", 6], ["glass", 7], ["brick", 8]].map(([st, k]) => { const m = facadeMat(st, 90 + k, 8, 12, 0.3).clone(); m.emissiveIntensity = 0.4; return m; });
const farB = [];
function blockedFar(x, z, r) {
  if (Math.hypot(x, z) < 320) return true;
  if (x < -120 && x > -2700 && Math.abs(z - 150) < 70 + r) return true;            // Unter den Linden
  if (x > 450 && x < 3900 && Math.abs(z + 20) < 110 + r) return true;             // Karl-Marx-Allee
  if (Math.abs(x) < 60 + r && z > KZ - 450 && z < KZ + 300) return true;          // Kiez
  if (Math.abs(x) < 40 + r && z > 1500 && z < KZ - 400) return true;                // Sichtachse Kiez → Zentrum
  if (x < -1800 && x > -3400 && Math.abs(z - 150) < 600) return true;              // Tiergarten
  return false;
}
{ const r = mulberry32(99); let n = 0; while (n < 5200) { const rad = 300 * Math.exp(r() * Math.log(60)), a = r() * 6.283; const x = Math.cos(a) * rad, z = Math.sin(a) * rad; const s = 30 + rad * 0.012 + r() * 30; if (blockedFar(x, z, s)) continue;
  const h = (rad < 2500 ? 22 + r() * 40 : 16 + r() * 22) * (r() > 0.96 ? 2.6 : 1); const ry = r() * 0.4; const fk = h > 50 ? 5 + Math.floor(r() * 2) : Math.floor(r() * FARM.length); CI.add("far" + fk, UBOX, FARM[fk], V(x, h / 2, z), QY(ry), V(s, h, s * (0.6 + r() * 0.6)), null); farB.push([x, z, h, s]);
  if (rad < 6000 && r() > 0.9) CI.add("roofneon", UBOX, NEON("#ffffff", 2), V(x, h + 0.4, z), QY(ry), V(s + 0.6, 0.8, 0.8), NEONC[n % NEONC.length]); n++; } }
// Tiergarten (Bäume westlich vom Tor)
{ const r = mulberry32(5); for (let i = 0; i < 900; i++) { const x = -2380 - r() * 1000, z = 150 + (r() - 0.5) * 1100; if (Math.abs(z - 150) < 14) continue; const s = 3 + r() * 3; CI.add("tleaf", LEAFG, M("#1a3d24", { roughness: 0.9, emissive: "#081a0c", emissiveIntensity: 0.4 }), V(x, s * 1.6, z), null, V(s, s * 0.9, s)); } }
const CIM = CI.flush();
