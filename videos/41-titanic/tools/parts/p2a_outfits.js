// ---------- Outfit-Details: Prints, Ketten, Hosen-Streifen, Risse, Sohlen, Rucksack, Kopfhörer ----------
const printCache = new Map();
function printTex(kind, base, acc) {
  const key = kind + base + acc; if (printCache.has(key)) return printCache.get(key);
  const t = canvasTex(256, 272, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h); c.fillStyle = acc; c.strokeStyle = acc; c.lineWidth = 10; c.textAlign = "center"; c.textBaseline = "middle";
    const txt = (s, size, y = 140) => { c.font = `700 ${size}px "Lilita One"`; c.fillText(s, 128, y); };
    if (kind === "smile") { c.beginPath(); c.arc(128, 140, 62, 0, 7); c.fill(); c.fillStyle = base; c.fillRect(102, 112, 14, 22); c.fillRect(140, 112, 14, 22); c.lineWidth = 9; c.strokeStyle = base; c.beginPath(); c.arc(128, 145, 32, 0.25, Math.PI - 0.25); c.stroke(); }
    if (kind === "flame") { for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(70 + i * 29, 220); c.quadraticCurveTo(60 + i * 29, 150 - (i % 2) * 40, 84 + i * 29, 70 + (i % 2) * 30); c.quadraticCurveTo(100 + i * 29, 160, 98 + i * 29, 220); c.fill(); } }
    if (kind === "bolt") { c.beginPath(); c.moveTo(150, 50); c.lineTo(85, 150); c.lineTo(125, 150); c.lineTo(100, 235); c.lineTo(175, 120); c.lineTo(135, 120); c.closePath(); c.fill(); }
    if (kind === "star") { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 30 : 72, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(128 + Math.cos(a) * r, 140 + Math.sin(a) * r); } c.fill(); }
    if (kind === "heart") { c.beginPath(); c.moveTo(128, 210); c.bezierCurveTo(30, 140, 70, 60, 128, 110); c.bezierCurveTo(186, 60, 226, 140, 128, 210); c.fill(); }
    if (kind === "ghost") { c.beginPath(); c.arc(128, 120, 55, Math.PI, 0); c.lineTo(183, 210); for (let i = 0; i < 4; i++) c.lineTo(183 - (i + 0.5) * 27.5, i % 2 ? 210 : 190); c.lineTo(73, 210); c.fill(); c.fillStyle = base; c.fillRect(103, 105, 14, 22); c.fillRect(139, 105, 14, 22); }
    if (kind === "stripes") { for (let y = 0; y < h; y += 46) c.fillRect(0, y, w, 20); }
    if (kind === "check") { for (let y = 0; y < h; y += 34) for (let x = 0; x < w; x += 34) if (((x + y) / 34) % 2 === 0) c.fillRect(x, y, 34, 34); }
    if (kind === "argyle") { c.globalAlpha = 0.55; for (let y = -40; y < h; y += 80) for (let x = 0; x < w + 64; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 32, y + 40); c.lineTo(x, y + 80); c.lineTo(x - 32, y + 40); c.fill(); } c.globalAlpha = 1; c.fillStyle = "#e8e0d0"; for (let i = 0; i < 4; i++) c.fillRect(124, 40 + i * 60, 8, 8); }
    if (kind === "floral") { const r = mulberry32(3); for (let i = 0; i < 16; i++) { const x = r() * w, y = r() * h; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.26) * 10, y + Math.sin(k * 1.26) * 10, 8, 0, 7); c.fill(); } c.fillStyle = "#ffe26a"; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.fillStyle = acc; } }
    if (kind === "raincoat") { c.fillStyle = "#cfd6dc"; c.fillRect(0, 150, w, 22); c.fillStyle = "#e0b200"; c.fillRect(124, 0, 8, h); c.fillStyle = "#333"; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(146, 40 + i * 60, 7, 0, 7); c.fill(); } }
    if (kind === "post") { c.fillStyle = "#1f2a44"; c.beginPath(); c.arc(128, 115, 48, 0, 7); c.fill(); c.fillStyle = base; c.beginPath(); c.arc(128, 115, 34, 0, 7); c.fill(); c.fillStyle = "#1f2a44"; c.fillRect(100, 108, 56, 14); txt("POST", 46, 205); }
    if (kind === "brot") { c.fillStyle = "#c8873e"; c.beginPath(); c.ellipse(128, 120, 70, 38, 0, 0, 7); c.fill(); c.strokeStyle = "#8a5a22"; c.lineWidth = 6; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(108 + i * 30, 100); c.lineTo(122 + i * 30, 140); c.stroke(); } c.fillStyle = "#3b2a20"; txt("BROT", 44, 205); c.fillStyle = "rgba(255,255,255,.5)"; const r = mulberry32(8); for (let i = 0; i < 60; i++) c.fillRect(r() * w, r() * h, 4, 4); }
    if (kind.startsWith("txt:")) { const s = kind.slice(4); txt(s, s.length > 6 ? 40 : s.length > 3 ? 64 : 96); }
    if (kind.startsWith("num:")) { txt(kind.slice(4), 120, 150); }
  });
  printCache.set(key, t); return t;
}
function addOutfit(o, root, legs, top) {
  if (o.lifevest) { const vm = M("#efe9dc", { roughness: 0.9 }); for (const z of [0.31, -0.31]) for (let i = 0; i < 3; i++) { const b = box(0.32, 0.3, 0.12, vm, 0.04); b.position.set((i - 1) * 0.34, 1.72, z); root.add(b); } const sb = box(1.08, 0.06, 0.62, M("#c8b89a"), 0.01); sb.position.y = 1.52; root.add(sb); }
  if (o.blanket) { const bm = M(o.blanket, { roughness: 1 }); const b = box(1.3, 1.25, 0.8, bm, 0.12); b.position.y = 1.6; root.add(b); }
  if (o.print) { const pt = printTex(o.print, o.top || "#3a6ea5", o.printCol || "#ffffff"); const m = new THREE.MeshStandardMaterial({ map: pt, emissiveMap: pt, emissive: "#ffffff", emissiveIntensity: o.printGlow ?? 0.35, roughness: 0.75 }); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.04), m); p.position.set(0, 1.56, o.coatLen ? 0.316 : 0.283); root.add(p); if (o.printBack !== false) { const b = p.clone(); b.position.z = -(o.coatLen ? 0.316 : 0.283); b.rotation.y = Math.PI; root.add(b); } }
  if (o.chain) { const gm = new THREE.MeshStandardMaterial({ color: o.chain, metalness: 1, roughness: 0.22 }); for (let i = 0; i <= 10; i++) { const u = i / 10, x = (u - 0.5) * 0.56, y = 2.08 - Math.sin(u * Math.PI) * 0.36; const l = box(0.07, 0.045, 0.03, gm, 0.01); l.position.set(x, y, 0.3); l.rotation.z = (u - 0.5) * 1.6; root.add(l); } const pd = box(0.12, 0.14, 0.035, gm, 0.02); pd.position.set(0, 1.64, 0.31); root.add(pd); }
  if (o.pearls) { const pm = new THREE.MeshStandardMaterial({ color: "#f4f0e6", roughness: 0.15, metalness: 0.1 }); for (let i = 0; i <= 12; i++) { const u = i / 12; const s = sph(0.03, pm, 10); s.position.set((u - 0.5) * 0.5, 2.09 - Math.sin(u * Math.PI) * 0.2, 0.3); root.add(s); } }
  if (o.bowtie) { const bm = M(o.bowtie); for (const s of [-1, 1]) { const b = box(0.12, 0.1, 0.04, bm, 0.02); b.position.set(s * 0.07, 2.04, 0.3); root.add(b); } }
  legs.forEach((g, i) => { const s = i ? 1 : -1;
    if (o.stripes) { const st = box(0.03, 0.78, 0.12, M(o.stripes), 0.01); st.position.set(s * 0.245, -0.34, 0); g.add(st); }
    if (o.rips) { const rp = box(0.2, 0.09, 0.02, M(o.skin || "#f2c9a0"), 0.01); rp.position.set(0, -0.36 + (i ? 0.08 : 0), 0.256); g.add(rp); const fr = box(0.24, 0.02, 0.02, M("#e8e8e8"), 0.005); fr.position.set(0, -0.31 + (i ? 0.08 : 0), 0.257); g.add(fr); }
    if (o.sole) { const so = box(0.52, 0.06, 0.64, o.soleGlow ? NEON(o.sole, 1.4) : M(o.sole), 0.02); so.position.set(0, -0.99, 0.04); g.add(so); } });
  if (o.belt) { const b = box(1.06, 0.08, 0.58, M("#1c1410"), 0.02); b.position.y = 1.04; root.add(b); const bk = box(0.12, 0.09, 0.02, new THREE.MeshStandardMaterial({ color: "#d8c070", metalness: 1, roughness: 0.3 }), 0.01); bk.position.set(0, 1.04, 0.3); root.add(bk); }
  if (o.backpack) { const bp = box(0.72, 0.8, 0.3, M(o.backpack), 0.08); bp.position.set(0, 1.62, -0.43); root.add(bp); for (const s of [-1, 1]) { const st = box(0.1, 0.9, 0.04, M(o.backpack), 0.01); st.position.set(s * 0.3, 1.66, 0.29); root.add(st); } }
  if (o.suit) { const sh = box(0.34, 0.56, 0.02, M("#f4f2ee", { roughness: 0.5 }), 0.01); sh.position.set(0, 1.83, 0.285); root.add(sh); const ti = box(0.1, 0.48, 0.02, M(o.tie || "#111114", { roughness: 0.4 }), 0.01); ti.position.set(0, 1.78, 0.298); root.add(ti);
    for (const s of [-1, 1]) { const la = box(0.14, 0.62, 0.02, M(o.top || "#111"), 0.01); la.position.set(s * 0.2, 1.82, 0.292); la.rotation.z = s * 0.28; root.add(la); } }
  if (o.scarf) { const sc = box(1.1, 0.2, 0.66, M(o.scarf), 0.06); sc.position.y = 2.1; root.add(sc); const en = box(0.2, 0.5, 0.06, M(o.scarf), 0.03); en.position.set(0.22, 1.82, 0.32); root.add(en); }
}
function addHeadGear(o, add) {
  if (o.topHat) { const hm = M(o.topHat, { roughness: 0.5 }); add(1.2, 0.06, 1.2, hm, 0, 0.9, 0, 0.02); add(0.8, 0.62, 0.8, hm, 0, 1.22, 0, 0.04); add(0.82, 0.1, 0.82, M("#5a1a1a"), 0, 0.98, 0, 0.02); }
  if (o.flatCap) { const cm = M(o.flatCap, { roughness: 0.9 }); add(0.98, 0.2, 1.0, cm, 0, 0.96, 0.02, 0.06); add(0.8, 0.06, 0.36, cm, 0, 0.88, 0.58, 0.03); }
  if (o.officerCap) { const cm = M("#141a2e", { roughness: 0.6 }); add(1.02, 0.28, 1.02, M("#f4f2ee", { roughness: 0.5 }), 0, 1.0, 0, 0.06); add(0.96, 0.12, 0.96, cm, 0, 0.9, 0, 0.03); add(0.72, 0.05, 0.36, M("#0a0a0a", { roughness: 0.2 }), 0, 0.86, 0.56, 0.02); add(0.18, 0.12, 0.03, M("#d8c070", { metalness: 1, roughness: 0.3 }), 0, 0.92, 0.5, 0.01); }
  if (o.bonnet) { const bm = M(o.bonnet, { roughness: 0.8 }); add(1.3, 0.06, 1.3, bm, 0, 0.92, 0, 0.02); add(0.9, 0.3, 0.9, bm, 0, 1.08, -0.02, 0.1); add(0.3, 0.14, 0.3, M(o.bonnetFlower || "#f4f2ee"), 0.3, 1.1, 0.3, 0.05); }
  if (o.lifevest) {} 
  if (o.headphones) { const hm = M(o.headphones, { roughness: 0.4 }); add(1.0, 0.07, 0.14, hm, 0, 0.98, 0, 0.03); for (const s of [-1, 1]) add(0.12, 0.3, 0.3, hm, s * 0.5, 0.48, 0, 0.05); }
  if (o.stripeCap) { const cm = M(o.stripeCap, { roughness: 0.8 }); add(0.95, 0.27, 0.95, cm, 0, 0.98, 0); add(0.72, 0.06, 0.48, cm, 0, 0.87, 0.6); // Cap mit grün-rot-grünem Streifen (ohne Logo)
    add(0.97, 0.13, 0.97, M("#1f7a3a", { roughness: 0.7 }), 0, 0.93, 0); add(0.975, 0.045, 0.975, M("#c0262d", { roughness: 0.7 }), 0, 0.93, 0); add(0.12, 0.29, 0.97, M("#1f7a3a"), 0, 0.99, 0.0); add(0.05, 0.3, 0.98, M("#c0262d"), 0, 0.99, 0.0); }
  if (o.shades) { add(0.76, 0.15, 0.04, M("#050507", { roughness: 0.08, metalness: 0.7 }), 0, 0.5, 0.47, 0.02); add(0.06, 0.05, 0.5, M("#050507"), 0.42, 0.52, 0.22, 0.01); add(0.06, 0.05, 0.5, M("#050507"), -0.42, 0.52, 0.22, 0.01); }
  if (o.earpiece) { add(0.07, 0.13, 0.09, M("#e0e0e0", { roughness: 0.3 }), -0.46, 0.44, 0.04, 0.02); add(0.025, 0.36, 0.025, M("#e0e0e0"), -0.47, 0.22, -0.02, 0.005); }
  if (o.capBack) { add(0.94, 0.22, 0.94, M(o.capBack), 0, 0.96, 0); add(0.6, 0.05, 0.36, M(o.capBack), 0, 0.88, -0.6); }
}
