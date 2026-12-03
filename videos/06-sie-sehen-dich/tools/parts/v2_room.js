// ======================================================================
// Zweite Welt: das echte Jugendzimmer des Zuschauers (realistischer Stil, Ich-Perspektive, Meter)
// ======================================================================
const ROOM = new THREE.Scene(); ROOM.background = new THREE.Color("#05050a");
ROOM.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; ROOM.environmentIntensity = 0.12;
const roomCam = new THREE.PerspectiveCamera(58, W / H, 0.01, 50);
const townRT = new THREE.WebGLRenderTarget(1080, 1920, { samples: 4, type: THREE.HalfFloatType });
const R = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); ROOM.add(o); return o; };
const PM = (o) => new THREE.MeshPhysicalMaterial(o);
// Boden (Holzdielen), Wände, Decke
const plankTex = canvasTex(512, 512, (c) => { const r = mulberry32(11); for (let i = 0; i < 8; i++) { const l = 0.28 + r() * 0.08; c.fillStyle = `hsl(28, 32%, ${l * 100}%)`; c.fillRect(0, i * 64, 512, 63); c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(0, i * 64 + 62, 512, 2); const off = r() * 512; c.fillRect(off, i * 64, 2, 64); for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(40,22,10,${0.05 + r() * 0.1})`; c.fillRect(r() * 512, i * 64 + r() * 60, 30 + r() * 120, 1 + r() * 2); } } }, [3, 3]);
const floor = R(new THREE.PlaneGeometry(5, 5), PM({ map: plankTex, roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.4 }), 0, 0, -0.5); floor.rotation.x = -Math.PI / 2;
const wallM = PM({ color: "#2b2e3d", roughness: 0.85 });
const backWall = R(new THREE.PlaneGeometry(5, 2.6), wallM, 0, 1.3, -1.35);
const leftWall = R(new THREE.PlaneGeometry(4, 2.6), wallM, -1.5, 1.3, -0.4); leftWall.rotation.y = Math.PI / 2;
const rightWall = R(new THREE.PlaneGeometry(4, 2.6), wallM, 1.7, 1.3, -0.4); rightWall.rotation.y = -Math.PI / 2;
const ceil = R(new THREE.PlaneGeometry(5, 4), PM({ color: "#1c1e28", roughness: 0.9 }), 0, 2.55, -0.4); ceil.rotation.x = Math.PI / 2;
// LED-Streifen oben an den Wänden (Segmente, einzeln schaltbar) + farbige Lichter
const ledSegs = [], ledLights = [];
const ledGeo = new THREE.BoxGeometry(0.24, 0.025, 0.025);
for (let i = 0; i < 20; i++) { const m = new THREE.MeshStandardMaterial({ color: "#000", emissive: "#a040ff", emissiveIntensity: 3 }); const s = R(ledGeo, m, -2.3 + i * 0.245, 2.47, -1.32); ledSegs.push(s); }
for (let i = 0; i < 14; i++) { const m = new THREE.MeshStandardMaterial({ color: "#000", emissive: "#a040ff", emissiveIntensity: 3 }); const s = R(ledGeo, m, -1.47, 2.47, 1.2 - i * 0.18); s.rotation.y = Math.PI / 2; s.scale.x = 0.75; ledSegs.push(s); }
for (const [x, y, z] of [[-1.6, 2.3, -1.1], [-0.4, 2.3, -1.15], [0.8, 2.3, -1.15], [-1.3, 2.3, 0.2]]) { const l = new THREE.PointLight("#a040ff", 2.2, 3.6, 1.6); l.position.set(x, y, z); ROOM.add(l); ledLights.push(l); }
const deskLed = R(new THREE.BoxGeometry(1.5, 0.012, 0.012), new THREE.MeshStandardMaterial({ color: "#000", emissive: "#20d0ff", emissiveIntensity: 3 }), 0, 0.71, -1.18); const deskLight = new THREE.PointLight("#20d0ff", 0.8, 1.6, 1.5); deskLight.position.set(0, 0.62, -1.0); ROOM.add(deskLight);
// Schreibtisch
const deskM = PM({ color: "#141418", roughness: 0.35, clearcoat: 0.4 });
R(new THREE.BoxGeometry(1.6, 0.04, 0.72), deskM, 0, 0.75, -0.98);
for (const [x, z] of [[-0.75, -0.66], [0.75, -0.66], [-0.75, -1.3], [0.75, -1.3]]) R(new THREE.BoxGeometry(0.05, 0.75, 0.05), PM({ color: "#222", metalness: 0.8, roughness: 0.3 }), x, 0.375, z);
const padTex = canvasTex(256, 128, (c) => { c.fillStyle = "#101014"; c.fillRect(0, 0, 256, 128); c.strokeStyle = "#ff2a6a"; c.lineWidth = 3; c.strokeRect(2, 2, 252, 124); });
R(new THREE.BoxGeometry(0.9, 0.004, 0.4), PM({ map: padTex, roughness: 0.9 }), -0.05, 0.773, -0.83);
// Monitor (zeigt die Zuschauer-Tafel – gruselig!)
const monStand = R(new THREE.BoxGeometry(0.05, 0.22, 0.05), PM({ color: "#1a1a1e", metalness: 0.7, roughness: 0.3 }), 0, 0.88, -1.18); R(new THREE.BoxGeometry(0.26, 0.012, 0.18), PM({ color: "#1a1a1e", metalness: 0.7, roughness: 0.3 }), 0, 0.776, -1.16);
R(new THREE.BoxGeometry(0.66, 0.39, 0.03), PM({ color: "#0c0c0e", roughness: 0.4 }), 0, 1.15, -1.2);
const monScreen = R(new THREE.PlaneGeometry(0.63, 0.355), new THREE.MeshBasicMaterial({ map: boardTex, toneMapped: true }), 0, 1.15, -1.184);
const monLight = new THREE.PointLight("#8ab0ff", 0.6, 1.6, 1.4); monLight.position.set(0, 1.15, -0.95); ROOM.add(monLight);
// PC mit Glasseite und RGB-Lüftern
const pc = new THREE.Group(); pc.position.set(0.6, 0.77, -1.05); ROOM.add(pc);
pc.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.46, 0.44), PM({ color: "#111114", roughness: 0.3, metalness: 0.5 }))); pc.children[0].position.y = 0.23;
const glassSide = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), PM({ color: "#223", roughness: 0.05, transmission: 0, transparent: true, opacity: 0.35, metalness: 0.2 })); glassSide.position.set(-0.112, 0.23, 0); glassSide.rotation.y = -Math.PI / 2; pc.add(glassSide);
const fans = []; for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.008, 8, 32), new THREE.MeshStandardMaterial({ color: "#000", emissive: "#ff3080", emissiveIntensity: 3 })); f.position.set(-0.09, 0.1 + i * 0.13, 0.12); f.rotation.y = Math.PI / 2; pc.add(f); fans.push(f); }
const pcLight = new THREE.PointLight("#ff3080", 0.6, 1.2, 1.5); pcLight.position.set(0.4, 1.0, -0.95); ROOM.add(pcLight);
// Tastatur (RGB), Maus, Energy-Drink, Pflanze, Headset
const kbTex = canvasTex(512, 160, (c) => { const g = c.createLinearGradient(0, 0, 512, 0); ["#ff2a6a", "#ffb02a", "#3cff7a", "#2ad0ff", "#a040ff"].forEach((col, i) => g.addColorStop(i / 4, col)); c.fillStyle = "#0a0a0c"; c.fillRect(0, 0, 512, 160); c.fillStyle = g; for (let y = 0; y < 5; y++) for (let x = 0; x < 15; x++) c.fillRect(8 + x * 33.5, 8 + y * 30, 27, 24); });
const kb = R(new THREE.BoxGeometry(0.44, 0.022, 0.14), new THREE.MeshStandardMaterial({ color: "#111", emissive: "#ffffff", emissiveMap: kbTex, emissiveIntensity: 0.9, map: kbTex, roughness: 0.5 }), -0.08, 0.787, -0.84);
R(new THREE.BoxGeometry(0.065, 0.03, 0.11), PM({ color: "#18181c", roughness: 0.3, clearcoat: 1 }), 0.28, 0.79, -0.83);
const can = R(new THREE.CylinderGeometry(0.033, 0.033, 0.16, 24), PM({ color: "#1aff6a", metalness: 0.9, roughness: 0.25 }), -0.6, 0.85, -0.9);
const pot = R(new THREE.CylinderGeometry(0.07, 0.055, 0.12, 20), PM({ color: "#e8e2d8", roughness: 0.6 }), -0.68, 0.83, -1.18); for (let i = 0; i < 9; i++) { const r = mulberry32(60 + i); const l = R(new THREE.SphereGeometry(0.06, 12, 8), PM({ color: "#2f7a3a", roughness: 0.7 }), -0.68 + (r() - 0.5) * 0.1, 0.94 + r() * 0.1, -1.18 + (r() - 0.5) * 0.1); l.scale.set(0.6, 1.4, 0.4); l.rotation.z = (r() - 0.5) * 1.4; }
const hs = R(new THREE.TorusGeometry(0.09, 0.015, 10, 30, Math.PI), PM({ color: "#111", roughness: 0.4 }), 0.35, 1.04, -1.18);
// Poster + Regal
function poster(text, sub, c1, c2, x, y, w, h) { const t = canvasTex(256, 360, (c) => { const g = c.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, c1); g.addColorStop(1, c2); c.fillStyle = g; c.fillRect(0, 0, 256, 360); c.fillStyle = "#fff"; c.font = `700 58px "Lilita One"`; c.textAlign = "center"; c.fillText(text, 128, 200); c.font = `700 24px "Lilita One"`; c.fillText(sub, 128, 240); c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 6; c.strokeRect(14, 14, 228, 332); }); R(new THREE.PlaneGeometry(w, h), PM({ map: t, roughness: 0.6 }), x, y, -1.345); }
poster("NEON", "CITY RACER", "#ff2a8a", "#2a0a4a", -0.95, 1.55, 0.42, 0.59); poster("GG", "NO RE", "#20d0ff", "#0a1a3a", 0.98, 1.6, 0.36, 0.5);
R(new THREE.BoxGeometry(0.6, 0.025, 0.2), PM({ color: "#3a2a20", roughness: 0.6 }), -0.2, 1.68, -1.25);
for (let i = 0; i < 4; i++) { const r = mulberry32(80 + i); R(new THREE.BoxGeometry(0.06, 0.09 + r() * 0.05, 0.06), PM({ color: ["#ff4a4a", "#4ab0ff", "#ffd24a", "#7aff8a"][i], roughness: 0.5 }), -0.44 + i * 0.16, 1.74, -1.25); }
// Fenster links (Nacht + Regen)
const winTex = canvasTex(256, 320, (c) => { c.fillStyle = "#0a1224"; c.fillRect(0, 0, 256, 320); const r = mulberry32(9); c.fillStyle = "#ffd28a"; for (let i = 0; i < 14; i++) c.fillRect(r() * 256, 200 + r() * 100, 6, 8); c.strokeStyle = "rgba(160,190,240,.35)"; c.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = r() * 256, y = r() * 320; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y + 16); c.stroke(); } });
const win = R(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshBasicMaterial({ map: winTex }), -1.49, 1.45, -0.5); win.rotation.y = Math.PI / 2;
R(new THREE.BoxGeometry(0.06, 1.2, 0.35), PM({ color: "#3a3550", roughness: 1 }), -1.45, 1.45, -1.05); R(new THREE.BoxGeometry(0.06, 1.2, 0.35), PM({ color: "#3a3550", roughness: 1 }), -1.45, 1.45, 0.05);
// Beine (Jeans) des Zuschauers
const jeansTex = noiseTex("#2c3a56", ["#24314a", "#3a4a6a", "#1f2a40"], 7000, 128, [2, 2]);
const jeans = PM({ map: jeansTex, roughness: 0.95 });
function capBetween(a, b, r, m, parent = ROOM) { const d = b.clone().sub(a); const len = d.length(); const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len), 8, 16), m); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); parent.add(c); return c; }
for (const s of [-1, 1]) { capBetween(V(s * 0.12, 0.55, 0.35), V(s * 0.13, 0.6, -0.12), 0.075, jeans); capBetween(V(s * 0.13, 0.6, -0.14), V(s * 0.14, 0.1, -0.2), 0.06, jeans); }
// Handy + Hand
const phoneR = new THREE.Group(); ROOM.add(phoneR);
const phBody = new THREE.Mesh(new RoundedBoxGeometry(0.074, 0.152, 0.008, 4, 0.0035), PM({ color: "#1a1b1f", metalness: 0.85, roughness: 0.28 })); phoneR.add(phBody);
const screenM = new THREE.MeshBasicMaterial({ map: townRT.texture, toneMapped: true });
const phScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.1209), screenM); phScreen.position.z = 0.00405; phoneR.add(phScreen);
const glassTop = new THREE.Mesh(new THREE.PlaneGeometry(0.071, 0.149), PM({ color: "#000", roughness: 0.05, transparent: true, opacity: 0.08, clearcoat: 1 })); glassTop.position.z = 0.0042; phoneR.add(glassTop);
const phGlow = new THREE.PointLight("#bcd0ff", 0.25, 0.7, 1.5); phGlow.position.set(0, 0, 0.06); phoneR.add(phGlow);
const skinM = PM({ color: "#d6a07c", roughness: 0.48, sheen: 0.5, sheenColor: new THREE.Color("#ffb49a"), sheenRoughness: 0.5, clearcoat: 0.12, clearcoatRoughness: 0.6 });
const nailM = PM({ color: "#f0c8c0", roughness: 0.25, clearcoat: 0.8 });
const hoodM = PM({ color: "#3a3d46", roughness: 1, sheen: 0.4, sheenColor: new THREE.Color("#8a8f9a") });
const hand = new THREE.Group(); phoneR.add(hand);
const palm = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.095, 0.03, 4, 0.012), skinM); palm.position.set(0.042, -0.05, -0.018); palm.rotation.set(0.1, 0.35, -0.22); hand.add(palm);
const thumb = new THREE.Group(); thumb.position.set(0.04, -0.074, 0.002); hand.add(thumb);
capBetween(V(0, 0, 0), V(-0.016, 0.026, 0.008), 0.0105, skinM, thumb); capBetween(V(-0.016, 0.026, 0.008), V(-0.03, 0.05, 0.011), 0.0095, skinM, thumb);
const tnail = new THREE.Mesh(new THREE.CircleGeometry(0.0075, 16), nailM); tnail.position.set(-0.031, 0.051, 0.0205); tnail.scale.set(0.8, 1.2, 1); tnail.rotation.z = 0.55; thumb.add(tnail);
for (let i = 0; i < 4; i++) { const y = 0.03 - i * 0.024, r = 0.0088 - i * 0.0006; const a = V(-0.026, y, -0.013), b = V(-0.041, y - 0.002, -0.004), c2 = V(-0.035, y - 0.004, 0.0055);
  capBetween(a, b, r, skinM, hand); capBetween(b, c2, r * 0.95, skinM, hand); const n = new THREE.Mesh(new THREE.CircleGeometry(r * 0.75, 14), nailM); n.position.set(-0.0335, y - 0.004, 0.0105); n.scale.set(1, 0.8, 1); hand.add(n); }
capBetween(V(0.05, -0.09, -0.02), V(0.075, -0.2, 0.02), 0.026, skinM, hand); // Handgelenk
const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.046, 0.18, 24), hoodM); cuff.position.set(0.085, -0.25, 0.035); cuff.rotation.z = 0.22; cuff.rotation.x = 0.35; hand.add(cuff);
// linke Hand liegt locker auf dem Knie
const lhand = new THREE.Group(); lhand.position.set(-0.17, 0.66, -0.06); ROOM.add(lhand);
lhand.add(new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.025, 0.095, 4, 0.01), skinM)); for (let i = 0; i < 4; i++) capBetween(V(-0.03 + i * 0.019, 0, -0.045), V(-0.032 + i * 0.019, -0.012, -0.09), 0.0085, skinM, lhand);
capBetween(V(0, 0, 0.04), V(0.02, 0.02, 0.2), 0.028, skinM, lhand); const lcuff = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.2, 24), hoodM); lcuff.position.set(0.03, 0.03, 0.28); lcuff.rotation.x = Math.PI / 2 - 0.15; lhand.add(lcuff);
// Handy-Pose (Ich-Perspektive)
const EYE = V(0, 1.22, 0.3), PH = V(0.015, 0.99, -0.07);
function placePhone(t, thumbLift = 0, thumbSwipe = 0) { phoneR.position.copy(PH).add(V(Math.sin(t * 1.3) * 0.002, Math.sin(t * 0.9) * 0.003, 0)); phoneR.lookAt(EYE); phoneR.rotateZ(-0.05 + Math.sin(t * 0.7) * 0.01);
  thumb.rotation.set(-thumbLift * 0.5, thumbLift * 0.25, thumbSwipe * 0.35); thumb.position.z = 0.002 + thumbLift * 0.012; }
function povCam(t, fov = 60, look = V(0, 1.05, -0.45)) { roomCam.position.copy(EYE).add(V(Math.sin(t * 0.8) * 0.004, Math.sin(t * 1.1) * 0.003, 0)); roomCam.up.set(0, 1, 0); roomCam.lookAt(look); roomCam.fov = fov; roomCam.updateProjectionMatrix(); }
// Kamera genau so vor den Bildschirm, dass er das ganze Bild füllt
function screenCam(fov = 50) { phoneR.updateMatrixWorld(true); const c = phScreen.getWorldPosition(V(0, 0, 0)); const n = V(0, 0, 1).applyQuaternion(phoneR.getWorldQuaternion(new THREE.Quaternion())); const up = V(0, 1, 0).applyQuaternion(phoneR.getWorldQuaternion(new THREE.Quaternion()));
  const D = (0.1209 / 2) / Math.tan((fov * Math.PI) / 360); return { pos: c.clone().addScaledVector(n, D), tgt: c, up }; }
function roomCamBlend(u, fovPov = 60) { const s = screenCam(50); const pos = s.pos.clone().lerp(EYE, u); const tgt = s.tgt.clone().lerp(V(0, 1.05, -0.45), u); const up = s.up.clone().lerp(V(0, 1, 0), u).normalize();
  roomCam.position.copy(pos); roomCam.up.copy(up); roomCam.lookAt(tgt); roomCam.fov = lerp(50, fovPov, u); roomCam.updateProjectionMatrix(); }
// Licht im Zimmer (LEDs, Monitor, PC) – lights 0..1, col = LED-Farbe, offFrom = Segmente einzeln aus
const _col = new THREE.Color();
function roomLights(t, lights, mode = "purple") { const n = ledSegs.length; const hue = mode === "red" ? 0.0 : mode === "warm" ? 0.08 : 0.76 + Math.sin(t * 0.8) * 0.05;
  ledSegs.forEach((s, i) => { const on = clamp(lights * n - (n - 1 - i)) ; s.material.emissive.setHSL(hue + i * 0.004, 1, 0.55); s.material.emissiveIntensity = 3 * on; });
  ledLights.forEach((l, i) => { l.color.setHSL(hue, 1, 0.55); l.intensity = 2.2 * clamp(lights * 1.2 - i * 0.05); });
  const dev = clamp(lights * 1.5 - 0.3); deskLed.material.emissiveIntensity = 3 * dev; deskLight.intensity = 0.8 * dev; monScreen.material.color.setScalar(clamp(lights * 1.4 - 0.2)); monLight.intensity = 0.6 * dev;
  fans.forEach((f, i) => { f.material.emissive.setHSL((t * 0.2 + i * 0.15) % 1, 1, 0.5); f.material.emissiveIntensity = 3 * dev; f.rotation.x = t * 3; }); pcLight.intensity = 0.6 * dev; kb.material.emissiveIntensity = 0.9 * dev; }
