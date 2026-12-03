// ---------- Renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 2000);
// Himmel: Tag ↔ Sturm, mit Blitz-Aufhellung und Wolkenrauschen
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: V(0.3, 0.12, -1).normalize() }, sunCol: { value: new THREE.Color("#ffd2a0") }, storm: { value: 0 }, flash: { value: 0 }, time: { value: 0 } };
scene.add(new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; uniform float storm; uniform float flash; uniform float time; varying vec3 p;
    float h(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){ float hh=clamp(p.y*1.5,0.,1.); vec3 c=mix(hor,top,pow(hh,0.6)); float s=max(dot(p,sunDir),0.); c+=sunCol*(pow(s,600.)*3.+pow(s,12.)*0.35)*(1.-storm);
      vec2 q=p.xz/(p.y+0.15)*2.2+vec2(time*0.25,time*0.08); float cl=n(q)*0.55+n(q*2.3)*0.3+n(q*5.1)*0.15; cl=smoothstep(0.35,0.85,cl)*smoothstep(-0.05,0.25,p.y);
      c=mix(c, mix(vec3(0.03,0.035,0.05), vec3(0.55,0.6,0.75)*flash*1.6+vec3(0.06,0.07,0.1), cl), storm*0.95);
      c+= vec3(0.55,0.6,0.85)*flash*storm*(0.5+cl*0.8); gl_FragColor=vec4(c,1.); }` })));
scene.fog = new THREE.FogExp2("#b8c6d6", 0.0011);
const hemi = new THREE.HemisphereLight("#cfe0ff", "#5a5048", 0.6); scene.add(hemi);
const sun = new THREE.DirectionalLight("#ffd9b0", 3.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { near: 1, far: 400 }); scene.add(sun, sun.target);
function sunFocus(x, y, z, r = 30, dir = V(60, 70, -110)) { sun.target.position.set(x, y, z); sun.position.set(x + dir.x, y + dir.y, z + dir.z); const c = sun.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.updateProjectionMatrix(); }
// Gruseliges Licht von unten vor der Kamera (wie eine Taschenlampe unterm Kinn)
const creep = new THREE.PointLight("#9fb4ff", 0, 40, 1.6); scene.add(creep);
const warmFill = new THREE.PointLight("#ffd29a", 0, 60, 1.4); scene.add(warmFill);
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.35, 0.6, 0.85); composer.addPass(bloom);
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, vig: { value: 0.42 }, dark: { value: 0 }, grain: { value: 0.012 }, time: { value: 0 }, stat: { value: 0 }, rgb: { value: 0 }, tear: { value: 0 }, flash: { value: 0 }, sat: { value: 1 }, cold: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig, dark, grain, time, stat, rgb, tear, flash, sat, cold; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*37.1) * 43758.5453); }
    float hl(float y){ return fract(sin(floor(y)*91.7 + floor(time*24.)*13.1)*43758.5); }
    void main(){ vec2 uv=vUv; float band=hl(uv.y*28.); uv.x += tear*(band>0.72 ? (band-0.72)*1.6-0.2 : 0.)*0.5;
      vec3 c; c.r=texture2D(tDiffuse,uv+vec2(rgb*0.012,0.)).r; c.g=texture2D(tDiffuse,uv).g; c.b=texture2D(tDiffuse,uv-vec2(rgb*0.012,0.)).b;
      float l=dot(c,vec3(0.299,0.587,0.114)); c=mix(vec3(l),c,sat); c=mix(c, c*vec3(0.78,0.9,1.15), cold);
      vec2 d=vUv-.5; d.x*=.62; c*=mix(1.,smoothstep(.8,.2,length(d)),vig);
      float sn=h(floor(vUv*vec2(270.,480.))); float roll=step(0.5, fract(vUv.y*3.-time*1.7))*0.08; c=mix(c, vec3(sn*0.9+roll), stat);
      c += (h(vUv*1000.)-.5)*grain; c*=1.-dark; c+=vec3(0.85,0.9,1.)*flash; gl_FragColor=vec4(c,1.); }` });
composer.addPass(grade); composer.addPass(new OutputPass());
