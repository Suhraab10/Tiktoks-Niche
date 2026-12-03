
// =====================================================================
// SEA: stürmische Nacht auf dem Meer. Einheiten Meter, y = oben. Spieler fällt bei (0,0,0) ins Wasser.
// Schiff fährt Richtung −z. Geteiltes Meer: Korridor entlang x bei z = CZ.
// =====================================================================
function LD(o) { o.vertexShader = "#include <common>\n#include <logdepthbuf_pars_vertex>\n" + o.vertexShader; const i = o.vertexShader.lastIndexOf("}"); o.vertexShader = o.vertexShader.slice(0, i) + "\n#include <logdepthbuf_vertex>\n}" + o.vertexShader.slice(i + 1);
  o.fragmentShader = "#include <logdepthbuf_pars_fragment>\n" + o.fragmentShader.replace("void main(){", "void main(){\n#include <logdepthbuf_fragment>\n"); return o; }
const SEA = new THREE.Scene(); SEA.environment = ENV; SEA.environmentIntensity = 0.18;
const FOG_AIR = new THREE.Color("#0b1219"), FOG_UNDER = new THREE.Color("#04222c");
SEA.fog = new THREE.FogExp2(FOG_AIR.clone(), 0.0042);
const CZ = -8, DEPTH = 22, CW = 7;
// ---------- Himmel: Sturmwolken, Blitze, goldenes Licht für Sahur ----------
const skyU = { flash: { value: 0 }, time: { value: 0 }, gold: { value: 0 }, fogC: { value: FOG_AIR.clone() } };
{ const sk = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
    fragmentShader: `uniform float flash, time, gold; uniform vec3 fogC; varying vec3 p;
      float h(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 q){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n(q); q*=2.1; a*=.5; } return s; }
      void main(){ float y=clamp(p.y,0.,1.); vec2 uv=p.xz/(p.y+0.25)*1.6+vec2(time*0.05,time*0.02);
        float c=fbm(uv); vec3 col=mix(vec3(0.05,0.07,0.1), vec3(0.16,0.19,0.24), c); col=mix(col, vec3(0.02,0.03,0.05), smoothstep(0.2,0.9,y));
        col += flash*vec3(0.75,0.82,1.)*(0.5+c);
        float gd=max(dot(p, normalize(vec3(0.15,1.,0.05))),0.); col += gold*vec3(1.6,1.1,0.45)*pow(gd,8.)*(0.6+c);
        col=mix(fogC, col, smoothstep(-0.02,0.18,p.y)); gl_FragColor=vec4(col,1.); }` }));
  sk.frustumCulled = false; SEA.add(sk); }
const sHemi = new THREE.HemisphereLight("#5a6a88", "#05080c", 0.38); SEA.add(sHemi);
const moonL = new THREE.DirectionalLight("#7f93b8", 0.3); moonL.position.set(-200, 400, 100); SEA.add(moonL);
const boltL = new THREE.DirectionalLight("#c8d6ff", 0); boltL.position.set(300, 600, -400); SEA.add(boltL);
const camFill = new THREE.PointLight("#9fb4d6", 0, 12, 1.4); SEA.add(camFill);
const BOLTS = [0.7, 6.8, 19.3, 41.9, 43.4, 44.6, 52.9, 53.75];
const flashAt = (t) => BOLTS.reduce((m, b) => (t >= b ? Math.max(m, Math.exp(-(t - b) * 9) * (0.75 + 0.25 * Math.sin((t - b) * 90))) : m), 0);
// ---------- Wellen (GPU + identische CPU-Version) ----------
const W5 = [[1, 0.3, 62, 1.1], [0.7, 1, 37, 0.7], [-0.4, 1, 21, 0.38], [1, -0.6, 11, 0.18], [0.2, -1, 6.3, 0.09]].map(([x, z, L, A]) => { const l = Math.hypot(x, z); return [x / l, z / l, L, A]; });
const seaU = { uT: { value: 0 }, uOff: { value: new THREE.Vector2() }, uPart: { value: 0 }, uFront: { value: 0 }, uRogue: { value: new THREE.Vector4(1, 0, -999, 0) }, uShip: { value: new THREE.Vector3(0, 0, 0) }, uCalm: { value: 1 } };
const GLSL_H = `uniform float uT, uPart, uFront, uCalm; uniform vec2 uOff; uniform vec4 uRogue; uniform vec3 uShip;
  float Wv(vec2 p, vec2 d, float L, float A){ float k=6.2831/L; float ph=dot(p,d)*k - uT*sqrt(9.8*k); float s=sin(ph)*0.5+0.5; return A*(pow(s,1.6)*2.-1.); }
  float baseH(vec2 p){ float h=0.;
    ${W5.map(([x, z, L, A]) => `h+=Wv(p,vec2(${x.toFixed(4)},${z.toFixed(4)}),${L.toFixed(1)},${A.toFixed(2)});`).join(" ")}
    h*=uCalm; float rd=dot(p,uRogue.xy)-uRogue.z; h+=uRogue.w*exp(-rd*rd/70.); return h; }
  float partM(vec2 p){ return uPart*(1.-smoothstep(${CW.toFixed(1)}, ${(CW + 6.5).toFixed(1)}, abs(p.y-(${CZ.toFixed(1)}))))*(1.-smoothstep(uFront, uFront+40., abs(p.x))); }
  float H(vec2 p){ float m=partM(p); float bulge=uPart*1.8*exp(-pow(abs(p.y-(${CZ.toFixed(1)}))-${(CW + 6).toFixed(1)},2.)/10.)*(1.-smoothstep(uFront, uFront+40., abs(p.x))); return mix(baseH(p)+bulge, -${DEPTH.toFixed(1)}, m); }`;
function waveH(x, z, t, o = seaState) { let h = 0; for (const [dx, dz, L, A] of W5) { const k = 6.2831 / L; const ph = (x * dx + z * dz) * k - t * Math.sqrt(9.8 * k); const s = Math.sin(ph) * 0.5 + 0.5; h += A * (Math.pow(s, 1.6) * 2 - 1); }
  h *= o.calm; const rd = x * o.rogue[0] + z * o.rogue[1] - o.rogue[2]; h += o.rogue[3] * Math.exp(-rd * rd / 70);
  const m = o.part * (1 - smooth(CW, CW + 6.5, Math.abs(z - CZ))) * (1 - smooth(o.front, o.front + 40, Math.abs(x))); return lerp(h, -DEPTH, m); }
const seaState = { calm: 1, rogue: [1, 0, -999, 0], part: 0, front: 0 };
// Polargitter (fein in der Mitte, grob am Horizont), folgt der Kamera
const oceanGeo = (() => { const R = 260, SG = 512, RMAX = 2600, K = 6; const pos = [0, 0, 0], idx = [];
  for (let i = 1; i <= R; i++) { const r = RMAX * (Math.exp(i / R * K) - 1) / (Math.exp(K) - 1); for (let j = 0; j < SG; j++) { const a = j / SG * 6.28318; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
  for (let j = 0; j < SG; j++) idx.push(0, 1 + (j + 1) % SG, 1 + j);
  for (let i = 1; i < R; i++) for (let j = 0; j < SG; j++) { const a = 1 + (i - 1) * SG + j, b = 1 + (i - 1) * SG + (j + 1) % SG, c = 1 + i * SG + j, d = 1 + i * SG + (j + 1) % SG; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx); return g; })();
const oceanM = new THREE.MeshStandardMaterial({ color: "#0b2a36", roughness: 0.14, metalness: 0.05, envMapIntensity: 0.7, side: THREE.DoubleSide });
oceanM.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, seaU);
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + GLSL_H + "\nvarying float vFoam; varying float vWall; varying vec3 vWp;")
    .replace("#include <beginnormal_vertex>", `vec2 wq=position.xz+uOff; float ee=0.22+length(position.xz)*0.012; vec3 objectNormal=normalize(vec3(H(wq-vec2(ee,0.))-H(wq+vec2(ee,0.)), 2.*ee, H(wq-vec2(0.,ee))-H(wq+vec2(0.,ee))));`)
    .replace("#include <begin_vertex>", `vec2 wp=position.xz+uOff; float hh=H(wp); vec3 transformed=vec3(wp.x, hh, wp.y); float mm=partM(wp); vWall=mm*(1.-mm)*4.;
      float wake=(1.-smoothstep(10.,17.,abs(wp.x-uShip.x)))*step(uShip.y, wp.y)*exp(-(wp.y-uShip.y)/260.)*uShip.z;
      vFoam=clamp((baseH(wp)-1.25)*1.0,0.,1.)*(1.-mm)+wake; vWp=transformed;`);
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vFoam; varying float vWall; varying vec3 vWp; float fh0(vec2 q){ return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); } float fh(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(fh0(i),fh0(i+vec2(1,0)),f.x),mix(fh0(i+vec2(0,1)),fh0(i+vec2(1,1)),f.x),f.y); }")
    .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float fn=fh(vWp.xz*0.9)*0.6+fh(vWp.xz*3.1)*0.4; totalEmissiveRadiance += vec3(0.22,0.27,0.3)*vFoam*smoothstep(0.45,0.85,fn);
      totalEmissiveRadiance += vec3(0.05,0.32,0.45)*vWall*(0.6+0.4*fh(vec2(vWp.x*0.35, vWp.y*0.6)));`); };
const ocean = new THREE.Mesh(oceanGeo, oceanM); ocean.frustumCulled = false; SEA.add(ocean);
// Meeresboden im Korridor (nur nach dem Teilen sichtbar)
const sandTex = canvasTex(512, 512, (c) => { c.fillStyle = "#8a7a5a"; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 10) { c.strokeStyle = `rgba(60,48,30,${0.18 + (y % 30 === 0 ? 0.1 : 0)})`; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= 512; x += 16) c.lineTo(x, y + Math.sin(x * 0.05 + y) * 3); c.stroke(); } const r = mulberry32(5); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${r() > 0.5 ? "255,240,210" : "40,30,20"},${r() * 0.2})`; c.fillRect(r() * 512, r() * 512, 2, 2); } }, [300, 4]);
const SEABED = new THREE.Group(); SEA.add(SEABED); SEABED.visible = false;
{ const sb = new THREE.Mesh(new THREE.PlaneGeometry(3000, (CW + 4) * 2), new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.95 })); sb.rotation.x = -Math.PI / 2; sb.position.set(0, -DEPTH + 0.3, CZ); SEABED.add(sb);
  const r = mulberry32(21); const rockM = M("#3a3a40", { roughness: 0.9 }), weedM = M("#1f6a3a", { roughness: 0.8, emissive: "#0a3018", emissiveIntensity: 0.5 }), starM = M("#e0602a", { roughness: 0.6 }), shellM = M("#e8dcc8", { roughness: 0.4 });
  for (let i = 0; i < 260; i++) { const x = -40 + r() * 600, z = CZ + (r() - 0.5) * (CW * 2 - 1.5); if ((Math.abs(z - CZ) < 1.6 && x < 400) || x < 8) continue; const k = r();
    if (k < 0.35) { const s = 0.3 + r() * 1.2; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), rockM); m.position.set(x, -DEPTH + 0.3 + s * 0.4, z); m.rotation.set(r(), r() * 3, r()); SEABED.add(m); }
    else if (k < 0.7) { const h = 0.6 + r() * 1.8; for (let j = 0; j < 3; j++) { const w = box(0.08, h, 0.04, weedM); w.position.set(x + j * 0.12, -DEPTH + 0.3 + h / 2, z); w.rotation.z = (r() - 0.5) * 0.5; SEABED.add(w); } }
    else if (k < 0.85) { const st = new THREE.Group(); for (let a = 0; a < 5; a++) { const arm = box(0.08, 0.03, 0.28, starM, 0.01); arm.position.set(Math.sin(a * 1.2566) * 0.12, 0, Math.cos(a * 1.2566) * 0.12); arm.rotation.y = a * 1.2566; st.add(arm); } st.position.set(x, -DEPTH + 0.33, z); SEABED.add(st); }
    else { const sh = sph(0.12, shellM, 8); sh.scale.set(1, 0.4, 1); sh.position.set(x, -DEPTH + 0.33, z); SEABED.add(sh); } }
  // Schiffswrack-Anker + Schatztruhe (Easter Egg)
  const an = new THREE.Group(); const am = M("#4a3a30", { metalness: 0.6, roughness: 0.6 }); const sh = box(0.25, 3, 0.25, am); sh.position.y = 1.5; an.add(sh); const cr = box(2.2, 0.25, 0.25, am); cr.position.y = 0.3; an.add(cr); const rg = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.08, 8, 16), am); rg.position.y = 3.2; an.add(rg); an.position.set(38, -DEPTH + 0.3, CZ - 3.5); an.rotation.set(0, 0.4, 0.5); SEABED.add(an);
  const ch = new THREE.Group(); const cb = box(1.2, 0.7, 0.8, M("#6a4220"), 0.05); cb.position.y = 0.35; ch.add(cb); const cl = box(1.22, 0.3, 0.82, M("#6a4220"), 0.05); cl.position.set(0, 0.85, -0.25); cl.rotation.x = -0.7; ch.add(cl); const gd = box(1.0, 0.12, 0.6, NEON("#ffcf6a", 1.1)); gd.position.y = 0.72; ch.add(gd); ch.position.set(70, -DEPTH + 0.3, CZ + 4); ch.rotation.y = -0.5; SEABED.add(ch); }
// Zappelnde Fische im Korridor
const FISH = []; { const r = mulberry32(33); for (let i = 0; i < 14; i++) { const g = new THREE.Group(); const col = ["#d8d8e0", "#f0a040", "#5aa0d8"][i % 3]; const b = box(0.5, 0.18, 0.12, M(col, { metalness: 0.5, roughness: 0.3 }), 0.05); g.add(b); const t = box(0.15, 0.2, 0.03, M(col)); t.position.x = -0.3; g.add(t); g.position.set(4 + r() * 60, -DEPTH + 0.42, CZ + (r() - 0.5) * 10); g.userData.s = r() * 6; SEABED.add(g); FISH.push(g); } }
// ---------- Regen ----------
const RAIN_N = 2600; const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.75, 0.012), new THREE.MeshBasicMaterial({ color: "#a8bcd4", transparent: true, opacity: 0.38, depthWrite: false, fog: false }), RAIN_N); rain.frustumCulled = false; SEA.add(rain);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.18, 0, 0.22)), _s = V(1, 1, 1), _p = V(0, 0, 0), _qi = new THREE.Quaternion();
function updateRain(t, c) { const r = mulberry32(9); for (let i = 0; i < RAIN_N; i++) { const x = c.x + (r() - 0.5) * 44, z = c.z + (r() - 0.5) * 44; const y = c.y + 18 - (((r() * 36 + t * 24) % 36)); _p.set(x + (c.y + 18 - y) * 0.22, y, z - (c.y + 18 - y) * 0.18); _m.compose(_p, _q, _s); rain.setMatrixAt(i, _m); } rain.instanceMatrix.needsUpdate = true; }
// Luftblasen (unter Wasser)
const BUB_N = 160; const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: "#bfefff", transparent: true, opacity: 0.55, depthWrite: false }), BUB_N); bubbles.frustumCulled = false; SEA.add(bubbles); bubbles.visible = false;
function updateBubbles(t, c, fwd) { const r = mulberry32(4); for (let i = 0; i < BUB_N; i++) { const d = 0.5 + r() * 4; const x = c.x + fwd.x * d + (r() - 0.5) * 3, z = c.z + fwd.z * d + (r() - 0.5) * 3; const y = c.y - 2.5 + ((r() * 4 + t * (1 + r() * 2)) % 4.5); _p.set(x + Math.sin(t * 3 + i) * 0.1, y, z); _s.setScalar(0.006 + r() * 0.02); _m.compose(_p, _qi, _s); bubbles.setMatrixAt(i, _m); } _s.set(1, 1, 1); bubbles.instanceMatrix.needsUpdate = true; }
// Gischt-Ring (Aufprall)
const SPL_N = 120; const splash = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshStandardMaterial({ color: "#dfeef6", roughness: 0.3, emissive: "#6a8a9a", emissiveIntensity: 0.6 }), SPL_N); splash.frustumCulled = false; SEA.add(splash); splash.visible = false;
function updateSplash(o, dt, k = 1) { const r = mulberry32(12); for (let i = 0; i < SPL_N; i++) { const a = r() * 6.283, v = (2 + r() * 5) * k, vy = (4 + r() * 7) * k; const tt = dt * (0.7 + r() * 0.5); _p.set(o.x + Math.cos(a) * v * tt, o.y + vy * tt - 9.8 * tt * tt, o.z + Math.sin(a) * v * tt); _s.setScalar(Math.max(0, (0.06 + r() * 0.14) * k * (1 - tt / 1.6))); _m.compose(_p, _qi, _s); splash.setMatrixAt(i, _m); } _s.set(1, 1, 1); splash.instanceMatrix.needsUpdate = true; }
// ---------- Kreuzfahrtschiff ----------
const SHIP = new THREE.Group(); SEA.add(SHIP);
const SHIP_X = -22, FALL_LOCAL = V(17.0, 16, 120);
const shipDist = (u) => (u < 0 ? 10 * u : 250 * (1 - Math.exp(-u / 25)));
const shipZ = (t) => -118 - shipDist(t - 2.8);
const hullTex = (emi) => { const tx = canvasTex(512, 256, (c, w, h) => { c.fillStyle = emi ? "#000" : "#0f1d33"; c.fillRect(0, 0, w, h); if (!emi) { c.fillStyle = "#f2f4f6"; c.fillRect(0, 0, w, h * 0.42); c.fillStyle = "#b8141e"; c.fillRect(0, h * 0.97, w, h * 0.03); }
    c.fillStyle = "#3aa8ff"; c.fillRect(0, h * 0.42, w, 5); const r = mulberry32(emi ? 3 : 3);
    for (const yy of [0.08, 0.2, 0.31]) for (let x = 6; x < w; x += 16) { const on = r() < 0.8; c.fillStyle = on ? (emi ? `hsl(38,90%,${60 + r() * 20}%)` : "#ffe2a8") : "#22304a"; if (emi && !on) continue; c.beginPath(); c.arc(x, yy * h + 6, 4.5, 0, 7); c.fill(); } });
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1 / 60, 1 / 24); tx.offset.set(0, 0); return tx; };
{ const sh = new THREE.Shape(); sh.moveTo(-18, -150); sh.lineTo(18, -150); sh.lineTo(18, 80); sh.quadraticCurveTo(18, 130, 0, 150); sh.quadraticCurveTo(-18, 130, -18, 80); sh.lineTo(-18, -150);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 24, bevelEnabled: false, curveSegments: 16 }); g.rotateX(-Math.PI / 2); g.translate(0, -8, 0);
  const sideM = new THREE.MeshStandardMaterial({ map: hullTex(false), emissiveMap: hullTex(true), emissive: "#ffffff", emissiveIntensity: 1.1, roughness: 0.45, metalness: 0.2 }); sideM.map.rotation = 0;
  const hull = new THREE.Mesh(g, [M("#c8ccd2", { roughness: 0.6 }), sideM]); SHIP.add(hull); }
// Balkon-Fassade der Aufbauten
function balconyMat(nx, ny, seed) { const draw = (emi) => (c, w, h) => { const r = mulberry32(seed); const cw = w / 8, rh = h / 4; c.fillStyle = emi ? "#000" : "#eef0f2"; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) { const on = r() < 0.55; const k = r(); const col = k < 0.7 ? `hsl(${34 + r() * 14},90%,${58 + r() * 18}%)` : k < 0.85 ? `hsl(${200 + r() * 20},70%,${70 + r() * 10}%)` : `hsl(${300 + r() * 30},70%,70%)`;
      if (!emi) { c.fillStyle = "#1a2433"; c.fillRect(x * cw + 3, y * rh + 4, cw - 6, rh * 0.72); c.fillStyle = "rgba(200,220,240,.5)"; c.fillRect(x * cw + 2, y * rh + rh * 0.62, cw - 4, 3); }
      if (on) { c.fillStyle = emi ? col : col; c.globalAlpha = emi ? 1 : 0.85; c.fillRect(x * cw + 5, y * rh + 6, cw - 10, rh * 0.55); c.globalAlpha = 1; } } };
  const a = canvasTex(256, 128, draw(false)), b = canvasTex(256, 128, draw(true)); for (const t of [a, b]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(nx, ny); }
  return new THREE.MeshStandardMaterial({ map: a, emissiveMap: b, emissive: "#ffffff", emissiveIntensity: 1.0, roughness: 0.5 }); }
function deckBlock(w, h, d, x, y, z, seed) { const side = balconyMat(d / 48, h / 12, seed), front = balconyMat(w / 48, h / 12, seed + 1), top = M("#d8dde2", { roughness: 0.7 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, top, front, front]); b.position.set(x, y + h / 2, z); SHIP.add(b); return b; }
deckBlock(30, 30, 230, 0, 16, 25, 11);  // Hauptaufbau (Deck 5–14)
deckBlock(26, 6, 160, 0, 46, 10, 21);   // Pooldeck
deckBlock(20, 5, 40, 0, 52, -60, 31);   // Brücke oben
{ const fm = M("#f2f4f6", { roughness: 0.5 }); const fn = box(12, 16, 26, fm, 1.2); fn.position.set(0, 60, 95); fn.rotation.x = -0.12; SHIP.add(fn); const st = box(12.2, 3, 26.2, NEON("#3aa8ff", 1.2)); st.position.set(0, 64, 95.7); st.rotation.x = -0.12; SHIP.add(st);
  const cap = box(11, 1.2, 24, M("#111")); cap.position.set(0, 68.3, 96.6); cap.rotation.x = -0.12; SHIP.add(cap);
  // Wasserrutsche (bunt) + Lichterketten
  const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 9; pts.push(V(Math.cos(a) * 5 - 6, 62 - i * 0.28, 40 + Math.sin(a) * 5 + i * 0.4)); }
  const sl = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.7, 10), M("#ff3d7a", { roughness: 0.3, emissive: "#ff3d7a", emissiveIntensity: 0.25 })); SHIP.add(sl);
  for (let z = -120; z < 150; z += 3) for (const s of [-1, 1]) { const g = glow(["#ffd9a0", "#9fd0ff", "#ffb0e0"][(z / 3 | 0) % 3 & 3] || "#ffd9a0", 1.6, 0.9); g.position.set(s * 13, 52.5, z * 0.6 + 10); SHIP.add(g); }
  for (let i = 0; i < 12; i++) { const g = glow("#fff2d0", 1.2, 0.8); g.position.set(17.2, 19, -100 + i * 22); SHIP.add(g); }
  const nameT = canvasTex(1024, 128, (c) => { c.font = "700 96px 'Lilita One'"; c.fillStyle = "#0f1d33"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("MS NORDLICHT", 512, 70); });
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(40, 5), new THREE.MeshBasicMaterial({ map: nameT, transparent: true })); nm.position.set(18.05, 12.5, -100); nm.rotation.y = Math.PI / 2; SHIP.add(nm);
  const nm2 = nm.clone(); nm2.position.set(0, 12.5, 150.2); nm2.rotation.y = 0; nm2.scale.setScalar(0.7); SHIP.add(nm2); }
// Promenadendeck mit Reling (Steuerbord, x = +17.6)
const railM = M("#d0d4da", { metalness: 0.8, roughness: 0.3 }), glassM = new THREE.MeshStandardMaterial({ color: "#a8c8e0", transparent: true, opacity: 0.25, roughness: 0.05, metalness: 0.2 });
{ const deck = box(3.2, 0.2, 260, M("#7a5a3e", { roughness: 0.35, metalness: 0.1 })); deck.position.set(16.2, 16.0, 20); SHIP.add(deck);
  const top = box(0.12, 0.12, 260, railM); top.position.set(17.7, 17.1, 20); SHIP.add(top); const gl = box(0.04, 0.95, 260, glassM); gl.position.set(17.7, 16.6, 20); SHIP.add(gl);
  for (let z = -108; z < 150; z += 2.5) { const p = box(0.08, 1.1, 0.08, railM); p.position.set(17.7, 16.6, z); SHIP.add(p); }
  // Heckdeck mit Reling
  const st = box(36, 0.2, 6, M("#7a5a3e", { roughness: 0.35 })); st.position.set(0, 16.0, 146); SHIP.add(st); const sr = box(36, 0.12, 0.12, railM); sr.position.set(0, 17.1, 149.2); SHIP.add(sr); }
const shipLights = [-60, 20, 100].map((z) => { const L = new THREE.PointLight("#ffd9a8", 380, 160, 1.6); L.position.set(22, 22, z); SHIP.add(L); return L; });
const sternL = new THREE.PointLight("#ffe2b8", 300, 120, 1.6); sternL.position.set(0, 24, 158); SHIP.add(sternL);
// Suchscheinwerfer (oben auf der Brücke) + sichtbarer Lichtkegel
const SEARCH = new THREE.SpotLight("#f2f6ff", 2500, 1200, 0.03, 0.35, 1.25); SEA.add(SEARCH, SEARCH.target);
const SEARCH_LOCAL = V(0, 58, -78);
const beamU = { col: { value: new THREE.Color(0.9, 0.95, 1.0) }, op: { value: 0.55 } };
const beamGeo = new THREE.CylinderGeometry(0.6, 1, 1, 24, 1, true); beamGeo.translate(0, -0.5, 0);
const beam = new THREE.Mesh(beamGeo, new THREE.ShaderMaterial(LD({ uniforms: beamU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  vertexShader: "varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY=-position.y; vec4 w=modelMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }",
  fragmentShader: "uniform vec3 col; uniform float op; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float f=pow(abs(dot(normalize(vN),vV)),1.5); gl_FragColor=vec4(col*op*f*(1.-vY)*(0.35+0.65*exp(-vY*3.)),1.); }" })));
beam.frustumCulled = false; SEA.add(beam); const beamGlow = glow("#eaf2ff", 6, 0.7);
const spotDisc = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ map: glowTex, color: "#e4eeff", transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); spotDisc.rotation.x = -Math.PI / 2; SEA.add(spotDisc); SEA.add(beamGlow);
const _a = V(0, 0, 0), _b = V(0, 0, 0);
function updateSearch(t, P) { const src = SHIP.localToWorld(SEARCH_LOCAL.clone()); SEARCH.position.copy(src); beamGlow.position.copy(src);
  // kreist um das Heck / sucht – kommt dem Spieler bei „findet“ ganz nah, trifft ihn aber nie
  const sternW = SHIP.localToWorld(V(0, 0, 150)); const R = lerp(60, 15, smooth(T.licht, T.findet + 0.2, t)) + 35 * smooth(T.findet + 0.8, T.ring + 2, t);
  const a = t * 0.62 + 2.1; const tp = V(P.x + Math.cos(a) * R, 0, P.z + Math.sin(a) * R); const ts = V(sternW.x + Math.cos(t * 0.7) * 50, 0, sternW.z + 45 + Math.sin(t * 0.7) * 40);
  const tgt = ts.lerp(tp, smooth(T.splash + 1, T.schiff, t));
  const dd = Math.hypot(tgt.x - P.x, tgt.z - P.z); if (dd < 13) { tgt.x = P.x + (tgt.x - P.x) / dd * 13; tgt.z = P.z + (tgt.z - P.z) / dd * 13; }
  SEARCH.target.position.copy(tgt); SEARCH.target.updateMatrixWorld(); spotDisc.position.set(tgt.x, waveH(tgt.x, tgt.z, t) + 0.6, tgt.z);
  spotDisc.scale.setScalar(src.distanceTo(tgt) * Math.tan(0.03) * 1.2); const L = src.distanceTo(tgt); beam.position.copy(src); beam.scale.set(L * Math.tan(0.03) * 1.15, L, L * Math.tan(0.03) * 1.15); beam.quaternion.setFromUnitVectors(V(0, -1, 0), tgt.clone().sub(src).normalize()); }
// Crew-Mitglied am Heck (wirft den Ring)
const CREW = makeBlock(randomLook(77, { top: "#d8ff2a", print: "txt:CREW", printCol: "#111111", hat: "cap", hatCol: "#0f1d33", pants: "#0f1d33", scale: 0.62, neon: "#d8ff2a" }), SEA);
// Rettungsring
const RING = new THREE.Group(); SEA.add(RING); RING.visible = false;
{ const tx = canvasTex(256, 16, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#f4f4f2" : "#ff5a14"; c.fillRect(i * 32, 0, 32, 16); } });
  const tr = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 12, 32), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.5, emissive: "#ff5a14", emissiveIntensity: 0.35 })); tr.rotation.x = Math.PI / 2; RING.add(tr);
  const gl = glow("#ff8a40", 2.2, 0.45); RING.add(gl); }
// ---------- Tung Tung Tung Sahur (Holzstamm mit Glupschaugen, dünnen Armen/Beinen, Schläger) ----------
const woodTex = canvasTex(256, 512, (c, w, h) => { c.fillStyle = "#a8643c"; c.fillRect(0, 0, w, h); const r = mulberry32(4);
  for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(${r() > 0.5 ? "70,35,18" : "200,130,90"},${0.12 + r() * 0.2})`; c.lineWidth = 1 + r() * 2.5; c.beginPath(); let x = r() * w; c.moveTo(x, 0); for (let y = 0; y <= h; y += 16) { x += (r() - 0.5) * 5; c.lineTo(x, y); } c.stroke(); }
  for (let i = 0; i < 6; i++) { const cx = r() * w, cy = r() * h; c.strokeStyle = "rgba(70,35,18,.3)"; c.lineWidth = 2; for (let k = 1; k < 6; k++) { c.beginPath(); c.ellipse(cx, cy, k * 6, k * 16, 0, 0, 7); c.stroke(); } } });
function makeTung(scene) { const g = new THREE.Group(); scene.add(g); const wood = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.65 }), dark = M("#6e3a1e", { roughness: 0.7 }), limb = M("#a86a44", { roughness: 0.6 });
  const body = cyl(0.5, 0.5, 3.0, wood, 32); body.position.y = 2.6; g.add(body); const top = sph(0.5, wood, 32); top.scale.y = 0.16; top.position.y = 4.1; g.add(top);
  const face = new THREE.Group(); face.position.set(0, 3.3, 0); g.add(face);
  const eyeM = M("#f8f8f4", { roughness: 0.2 }), pupM = M("#0a0a0a", { roughness: 0.15 }); const pupils = [];
  for (const s of [-1, 1]) { const so = sph(0.2, dark, 20); so.scale.set(1, 1, 0.45); so.position.set(s * 0.2, 0.05, 0.4); face.add(so); const e = sph(0.165, eyeM, 24); e.scale.z = 0.75; e.position.set(s * 0.2, 0.05, 0.47); face.add(e);
    const p = sph(0.085, pupM, 16); p.scale.z = 0.6; p.position.set(s * 0.2, 0.05, 0.585); face.add(p); pupils.push(p); const hl = sph(0.022, NEON("#ffffff", 1.2), 8); hl.position.set(0.03, 0.03, 0.05); p.add(hl);
    const br = box(0.28, 0.06, 0.1, dark, 0.02); br.position.set(s * 0.2, 0.27, 0.46); br.rotation.z = -s * 0.18; face.add(br); }
  const nose = sph(0.08, wood, 16); nose.scale.set(1, 1.3, 0.9); nose.position.set(0, -0.14, 0.5); face.add(nose);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 6, 20, Math.PI * 0.75), dark); smile.position.set(0, -0.24, 0.47); smile.rotation.z = Math.PI + Math.PI * 0.125; face.add(smile);
  for (const s of [-1, 1]) { const ch = sph(0.08, wood, 12); ch.scale.set(1, 0.7, 0.5); ch.position.set(s * 0.27, -0.2, 0.43); face.add(ch); }
  const seg = (len, r, m) => { const c = cyl(r, r * 0.85, len, m, 12); c.geometry.translate(0, -len / 2, 0); return c; };
  const arms = [-1, 1].map((s) => { const sh = new THREE.Group(); sh.position.set(s * 0.55, 2.95, 0); g.add(sh); sh.add(seg(0.62, 0.075, limb)); const el = new THREE.Group(); el.position.y = -0.62; sh.add(el); el.add(seg(0.55, 0.065, limb));
    const hd = new THREE.Group(); hd.position.y = -0.58; el.add(hd); const palm = box(0.13, 0.16, 0.08, limb, 0.03); hd.add(palm); for (let f = 0; f < 4; f++) { const fi = box(0.025, 0.1, 0.03, limb, 0.01); fi.position.set(-0.045 + f * 0.03, -0.12, 0.01); hd.add(fi); } return { sh, el, hd }; });
  const legs = [-1, 1].map((s) => { const hp = new THREE.Group(); hp.position.set(s * 0.2, 1.15, 0); g.add(hp); hp.add(seg(0.52, 0.085, limb)); const kn = new THREE.Group(); kn.position.y = -0.52; hp.add(kn); kn.add(seg(0.55, 0.075, limb));
    const ft = box(0.22, 0.09, 0.38, limb, 0.04); ft.position.set(0, -0.58, 0.1); kn.add(ft); for (let k = 0; k < 5; k++) { const toe = sph(0.032, limb, 8); toe.position.set(-0.08 + k * 0.04, -0.58, 0.3); kn.add(toe); } return { hp, kn }; });
  const bat = new THREE.Group(); const bb = cyl(0.11, 0.035, 1.9, M("#c98a5a", { roughness: 0.5 }), 16); bb.position.y = -0.95; bat.add(bb); const knob = cyl(0.05, 0.05, 0.04, M("#c98a5a"), 12); knob.position.y = 0.02; bat.add(knob); arms[1].hd.add(bat); bat.position.set(0, -0.08, 0.04);
  const aura = glow("#ffcf6a", 9, 0.35); aura.position.y = 2.4; g.add(aura); const L = new THREE.PointLight("#ffd28a", 0, 45, 1.3); L.position.set(0, 3.5, 5); g.add(L);
  return { g, face, pupils, arms, legs, bat, aura, L }; }
const TUNG = makeTung(SEA); TUNG.g.visible = false; const TS = 1.45;
// Riesiger Baseballschläger (Geschenk)
const GIFT = new THREE.Group(); SEA.add(GIFT); { const b = cyl(0.17, 0.05, 2.6, M("#d8a070", { roughness: 0.45, emissive: "#6a3a10", emissiveIntensity: 0.3 }), 20); b.position.y = -1.3; GIFT.add(b); const gl = glow("#ffd28a", 4, 0.35); gl.position.y = -1.8; GIFT.add(gl); } GIFT.visible = false;
// ---------- Spieler (Klötzchen, orange Signatur-Puffer-Hoodie) ----------
const PL = makeBlock(randomLook(808, { top: "#ff7a1a", print: null, coatLen: undefined, pants: "#2c3446", hairStyle: "short", hair: "#3a2214", skin: "#e8b896", hat: undefined, headphones: undefined, glasses: undefined, backpack: undefined, scarf: undefined, bag: undefined, chain: undefined, beard: false, mustache: false, neon: "#ff9a3a", scale: 0.62, stripes: "#f4f2ee", sole: "#ff9a3a", soleGlow: true }), SEA);
