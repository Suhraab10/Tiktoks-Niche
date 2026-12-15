# Video 55 in 3D (Blender, bpy): „Jeden Tag doppelt so groß“ – Strichmännchen bleibt 1,8 Einheiten groß, die Welt schrumpft (w = 1,8 / Größe).
# Aufruf: /root/blender-venv/bin/python blender/scene.py <start_frame> <end_frame> [res_pct] [samples]
# Bilder → renders/blender/NNNN.png. Zeiten aus tools/_timing.json (wie die 2D-Version).
import bpy, json, math, sys, os, random
from mathutils import Vector, Quaternion

T = json.load(open(os.environ.get("TJ", "tools/_timing.json")))["T"]; FPS = 30; END = T["ende"]
F0, F1 = int(sys.argv[1]), int(sys.argv[2]); PCT = int(sys.argv[3]) if len(sys.argv) > 3 else 100; SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 12
os.makedirs("renders/blender", exist_ok=True)

for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SPP; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 3; sc.render.use_persistent_data = True
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, PCT
sc.render.image_settings.file_format = "PNG"; sc.view_settings.view_transform = "Standard"

def lerp(a, b, k): return a + (b - a) * k
def clamp(v, a=0., b=1.): return max(a, min(b, v))
def seg(t, a, b): return clamp((t - a) / (b - a)) if b > a else float(t >= a)
def ease(k): return k * k * (3 - 2 * k)

# ---------- Materialien ----------
def mat(name, col, emit=0., rough=.6, alpha=1.):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough
    if emit: b.inputs["Emission Color"].default_value = (*col, 1); b.inputs["Emission Strength"].default_value = emit
    if alpha < 1: b.inputs["Alpha"].default_value = alpha
    return m
def hexc(h): h = h.lstrip("#"); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
M = {k: mat(k, hexc(c)) for k, c in dict(crane="#F6B73C", pot="#8A87A0", lake="#2DA0E0", straw="#FFFFFF", moon="#C8C6D0", crater="#A09EAC", hood="#FF6B4E", legs="#3A3048", skin="#F8D2B0", eye="#17141F", grass="#6BBF59", roof="#B04A3A", door="#5A2F2A",
     win="#BFE0F8", stand="#8A87A0", field="#3E9A50", bread="#D89A50", cloudm="#FFFFFF", plane="#F0EEF6", city="#A8A6B4", land="#5BBF6A", sea="#2A6AC8", heli="#E4493F").items()}
M["atmo"] = mat("atmo", hexc("#78BEFF"), emit=1.5, alpha=.25); M["atmo"].blend_method = "BLEND" if hasattr(M["atmo"], "blend_method") else None
HCOL = [mat(f"h{i}", hexc(c)) for i, c in enumerate(["#F2E3C8", "#FFB8A0", "#BFE0F8", "#F6D86A", "#C8E6A0", "#E0C8F0"])]

# ---------- Grundkörper ----------
def coll(name):
    c = bpy.data.collections.new(name); sc.collection.children.link(c); return c
def link(o, c): (c or sc.collection).objects.link(o); return o
_mesh = {}
def prim(kind):
    if kind not in _mesh:
        if kind == "cyl": bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=1, depth=1)
        elif kind == "sph": bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1)
        elif kind == "box": bpy.ops.mesh.primitive_cube_add(size=1)
        elif kind == "cone": bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=.71, depth=1)
        o = bpy.context.active_object; _mesh[kind] = o.data; bpy.data.objects.remove(o)
        for p in _mesh[kind].polygons: p.use_smooth = kind in ("cyl", "sph")
    return _mesh[kind]
def mk(kind, m, c=None, **k):
    o = bpy.data.objects.new(k.pop("name", "o"), prim(kind)); link(o, c)
    if not o.data.materials: o.data.materials.append(None)
    o.material_slots[0].link = "OBJECT"; o.material_slots[0].material = m
    o.location = k.get("loc", (0, 0, 0)); o.scale = k.get("sca", (1, 1, 1)); o.rotation_euler = k.get("rot", (0, 0, 0)); return o
def between(o, a, b, r):
    a, b = Vector(a), Vector(b); d = b - a; o.location = (a + b) / 2; o.scale = (r, r, max(d.length, 1e-4))
    o.rotation_mode = "QUATERNION"; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized() if d.length > 1e-6 else Vector((0, 0, 1)))

# ---------- Strichmännchen ----------
HC = coll("hero")
H = {k: mk("cyl", M["hood" if k in ("torso", "uaL", "uaR", "faL", "faR") else "legs"], HC, name=k) for k in ("torso", "uaL", "uaR", "faL", "faR", "thL", "thR", "shL", "shR")}
J = {k: mk("sph", M["hood" if k[0] in "se" else "legs" if k[0] in "kh" else "skin"], HC, name=k) for k in ("sL", "sR", "eL", "eR", "kL", "kR", "nk", "pv")}
FT = {k: mk("sph", M["legs"], HC, name=k) for k in ("fL", "fR")}
HD = mk("sph", M["skin"], HC, name="head"); EY = [mk("sph", M["eye"], HC, name=f"eye{i}") for i in range(2)]; MO = mk("sph", M["eye"], HC, name="mouth")
HAND = {k: mk("sph", M["skin"], HC, name="hand" + k) for k in "LR"}
RIG = bpy.data.objects.new("rig", None); link(RIG, HC)
for ob in list(HC.objects):
    if ob is not RIG: ob.parent = RIG

def pose(t, o):
    """o: x,y (Bodenpunkt), z, walk (Phase oder None), kneel 0..1, hands {L:(x,y,z),R:...} lokal, look (x,z), smile, wide, mouthO"""
    X, Y, Z = o.get("x", 0), o.get("y", 0), o.get("z", 0); br = math.sin(t * 2.2) * .01; kn = o.get("kneel", 0)
    ph = o.get("walk"); sw = math.sin(ph) if ph is not None else 0
    hip = Vector((X, Y, Z + lerp(.95, .5, kn) + br * .3 + (abs(math.sin(ph)) * .03 if ph is not None else 0)))
    neck = hip + Vector((0, -kn * .25, .5 + br)); head = neck + Vector((0, -kn * .08, .19))
    between(H["torso"], hip, neck, .1); J["pv"].location = hip; J["pv"].scale = (.1,) * 3; J["nk"].location = neck; J["nk"].scale = (.1,) * 3
    HD.location = head; HD.scale = (.15, .14, .155)
    lx, lz = o.get("look", (0, 0)); wd = 1 + o.get("wide", 0) * .4
    for i, s in enumerate((-1, 1)):
        EY[i].location = head + Vector((s * .05 + lx * .02, -.13, .02 + lz * .015)); EY[i].scale = (.022, .012, .004 if o.get("closed") else .028 * wd)
    sm = o.get("smile", 0); mo = o.get("mouthO", .15)
    MO.location = head + Vector((0, -.135, -.06)); MO.scale = (.03 + sm * .02, .01, .008 + mo * .03)
    hands = o.get("hands", {})
    for s, k in ((-1, "L"), (1, "R")):
        sh = neck + Vector((s * .17, 0, -.05)); J["s" + k].location = sh; J["s" + k].scale = (.07,) * 3
        hd = hands.get(k); hand = (hip + Vector(hd)) if hd else sh + Vector((s * .1, -sw * s * .25 * (ph is not None), -.52))
        mid = (sh + hand) / 2; L = (hand - sh).length; bend = math.sqrt(max(0, .28 ** 2 - (L / 2) ** 2)); el = mid + Vector((s * bend * .7, bend * .7, 0))
        between(H["ua" + k], sh, el, .05); between(H["fa" + k], el, hand, .045); J["e" + k].location = el; J["e" + k].scale = (.05,) * 3
        HAND[k].location = hand; HAND[k].scale = (.055,) * 3
        hp = hip + Vector((s * .09, 0, -.02))
        if kn > .3: knee = Vector((X + s * .12, Y - .32 * kn, Z + .07)); foot = Vector((X + s * .12, Y + .25, Z + .05))
        else:
            st = s * sw * .25 if ph is not None else 0; lift = max(0, s * math.cos(ph)) * .08 if ph is not None else 0
            foot = Vector((X + s * .12, Y + st, Z + .05 + lift)); knee = (hp + foot) / 2 + Vector((0, -.04 - lift, 0))
        between(H["th" + k], hp, knee, .06); between(H["sh" + k], knee, foot, .055); J["k" + k].location = knee; J["k" + k].scale = (.06,) * 3
        FT["f" + k].location = foot + Vector((0, -.05, -.02)); FT["f" + k].scale = (.07, .12, .045)
    return dict(head=head, hip=hip, hL=HAND["L"].location.copy(), hR=HAND["R"].location.copy())

# ---------- Sets (eine Collection pro Welt-Maßstab) ----------
SETS = {}
def house(c, x, y, w, col):  # w = Welt-Faktor (BU pro Meter)
    mk("box", col, c, loc=(x, y, 2 * w), sca=(10 * w, 8 * w, 4 * w)); r = mk("cone", M["roof"], c, loc=(x, y, 4 * w + 1.25 * w), sca=(10.6 * w * 1.0, 8.6 * w, 2.5 * w), rot=(0, 0, math.pi / 4))
    r.scale = (10.6 * w / 1.414 * 1.414, 8.6 * w, 2.5 * w)
    if w > .05:
        mk("box", M["door"], c, loc=(x, y - 4 * w - .001, 1.05 * w), sca=(1 * w, .02, 2.1 * w))
        for s in (-1, 1): mk("box", M["win"], c, loc=(x + s * 3 * w, y - 4 * w - .001, 2.6 * w), sca=(1.4 * w, .02, 1.2 * w))
def ground(c, m, size=400): mk("box", m, c, loc=(0, 0, -.05), sca=(size, size, .1))
def houses(c, w, n, gap, y0=3, rows=1, skip_center=False):
    k = 0
    for r in range(rows):
        for i in range(n):
            x = (i - (n - 1) / 2) * gap * w
            if skip_center and abs(x) < 1.2 and r == 0: continue
            house(c, x, y0 + r * gap * w * .9, w, HCOL[k % 6]); k += 1
def tinyp(c, x, y, h, m):
    mk("cyl", m, c, loc=(x, y, h * .55), sca=(h * .14, h * .14, h * .5)); mk("sph", M["skin"], c, loc=(x, y, h * .9), sca=(h * .1,) * 3)

def build():
    s = SETS
    c = s["s0"] = coll("s0"); ground(c, M["grass"]); house(c, 3.2, 5, 1, HCOL[0])                       # Hook + Tag 1 (1,8 m)
    c = s["s2"] = coll("s2"); ground(c, M["grass"]); house(c, 2.2, 2.6, .5, HCOL[0])                     # Tag 2
    c = s["s3"] = coll("s3"); ground(c, M["grass"]); house(c, 0, 0.55, .2, HCOL[1])                     # Tag 3: Haus vor ihm, Kopf überm Dach
    for x, y, m in ((1.6, -1.2, M["win"]), (2.0, -.9, M["heli"]), (-1.7, -1.0, M["roof"])): tinyp(c, x, y, .42, m)
    c = s["s4"] = coll("s4"); ground(c, M["grass"]); mk("box", M["field"], c, loc=(0, 0, .005), sca=(13.7, 8.7, .01))   # Stadion (w=.125)
    for i in range(6): mk("box", M["stand"] if i % 2 else HCOL[2], c, loc=(0, 3.2 + i * .45, (i + 1) * .16), sca=(16, .45, (i + 1) * .32))
    for sx in (-1, 1): mk("cyl", M["stand"], c, loc=(sx * 3.2, 4.5, 1.6), sca=(.04, .04, 3.2)); mk("box", M["win"], c, loc=(sx * 3.2, 4.4, 3.25), sca=(.6, .05, .3))
    for i in range(70): mk("sph", M["bread"], c, name=f"bread{i}", loc=(1.0 + (i % 10) * .08 + (i // 10 % 2) * .04, -.3 + (i // 10) * .02, .04 + (i // 10) * .06), sca=(.05, .04, .03))
    c = s["s5"] = coll("s5"); ground(c, M["grass"]); houses(c, .0625, 9, 14, y0=1.6, rows=3)               # Tag 5
    c = s["s7"] = coll("s7"); ground(c, M["grass"]); houses(c, .0156, 25, 14, y0=.3, rows=8, skip_center=True)  # Tag 7
    c = s["s10"] = coll("s10"); ground(c, M["grass"])                                                    # Tag 10: Stadt winzig, Wolken
    rnd = random.Random(3)
    for i in range(140): mk("box", M["city"], c, loc=(rnd.uniform(-4, 4), rnd.uniform(-1, 6), .01), sca=(.05, .05, rnd.uniform(.01, .05)))
    for k, (x, z) in enumerate(((-.5, 1.62), (.55, 1.72), (-1.4, 1.9), (1.5, 1.5), (0, 2.1))):
        for j in range(4): mk("sph", M["cloudm"], c, loc=(x + (j - 1.5) * .14, -.3 - k * .05, z + math.sin(j * 2) * .04), sca=(.16, .12, .1), name=f"cl{k}{j}")
    c = s["s14"] = coll("s14"); ground(c, M["land"])                                                     # Tag 14: Landkarte mit Städten
    for i in range(70): mk("cyl", M["city"], c, loc=(rnd.uniform(-8, 8), rnd.uniform(-2, 12), .005), sca=(rnd.uniform(.05, .25), rnd.uniform(.05, .2), .01))
    for i in range(4): mk("box", M["heli"], c, loc=(0, 0, 0), sca=(.04, .02, .02), name=f"heli{i}")
    c = s["s20"] = coll("s20"); R = 12.2; mk("sph", M["sea"], c, loc=(0, 0, -R), sca=(R,) * 3)            # Tag 20: Kopf im All
    for i in range(16): mk("sph", M["land"], c, loc=(rnd.uniform(-6, 6), rnd.uniform(-2, 8), 0), sca=(rnd.uniform(.8, 2.5), rnd.uniform(.8, 2.5), .02)).location.z = -R + math.sqrt(max(0, R * R - 0))
    mk("sph", M["atmo"], c, loc=(0, 0, -R), sca=(R + .9,) * 3)
    c = s["s24"] = coll("s24"); E = mk("sph", M["sea"], c, name="earth", sca=(.76,) * 3)                  # Tag 24: Erde in der Hand
    for i in range(6):
        l = mk("sph", M["land"], c, name=f"land{i}"); l.parent = E; a, b = rnd.uniform(0, 6.28), rnd.uniform(-1, 1)
        l.location = (math.cos(a) * math.sqrt(1 - b * b) * .93, math.sin(a) * math.sqrt(1 - b * b) * .93, b * .93); l.scale = (.35, .35, .2); l.rotation_mode = "QUATERNION"; l.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector(l.location))
    c = s["s6"] = coll("s6"); ground(c, M["grass"]); houses(c, .031, 15, 14, y0=.9, rows=4)              # Tag 6: Kran bringt Essen
    mk("cyl", M["crane"], c, loc=(.75, .25, 1.05), sca=(.035, .035, 2.1)); mk("box", M["crane"], c, loc=(.42, .25, 2.08), sca=(.95, .05, .05))
    mk("cyl", M["pot"], c, name="pot", sca=(.09, .09, .08)); mk("cyl", M["eye"], c, name="cable", sca=(.004, .004, 1))
    tinyp(c, .5, -.6, .05, M["heli"])
    c = s["s12"] = coll("s12"); ground(c, M["land"])                                                     # Tag 12: See mit Strohhalm leer trinken
    for i in range(60): mk("cyl", M["city"], c, loc=(rnd.uniform(-6, 6), rnd.uniform(-2, 10), .005), sca=(rnd.uniform(.03, .15), rnd.uniform(.03, .12), .01))
    mk("cyl", M["lake"], c, name="lake", loc=(.75, -.55, .006), sca=(.45, .3, .006)); mk("cyl", M["straw"], c, name="straw")
    c = s["s17"] = coll("s17"); R2 = 60; mk("sph", M["sea"], c, loc=(0, 0, -R2), sca=(R2,) * 3)           # Tag 17: ganz Deutschland
    for x, y, a, b in ((0, 6, 5, 9), (-6, 14, 6, 5), (7, 18, 7, 6), (-2, 25, 12, 6)): mk("sph", M["land"], c, loc=(x, y, -R2 + math.sqrt(R2 * R2 - x * x - y * y)), sca=(a, b, .05))
    for i in range(25): mk("sph", M["cloudm"], c, loc=(rnd.uniform(-4, 4), rnd.uniform(-1, 9), .08), sca=(rnd.uniform(.1, .3), rnd.uniform(.1, .2), .03))
    c = s["s22"] = coll("s22"); mo = mk("sph", M["moon"], c, name="moon", sca=(.72,) * 3)                 # Tag 22: Mond als Kissen
    for i, (a, b, r) in enumerate(((-.5, .3, .2), (.4, -.2, .15), (.1, .6, .12), (-.2, -.6, .1), (.7, .4, .1))):
        cr = mk("sph", M["crater"], c, name=f"cr{i}"); cr.parent = mo; cr.location = (a, -math.sqrt(max(0, 1 - a * a - b * b)) * .97, b); cr.scale = (r, .05, r)
    # Flugzeuge (Tag 7)
    c = SETS["s7"]
    for i in range(2):
        mk("cyl", M["plane"], c, name=f"jet{i}", rot=(0, math.pi / 2, 0), sca=(.025, .025, .3))
        mk("box", M["plane"], c, name=f"wing{i}", sca=(.08, .32, .008))
build()
for c in SETS.values(): c.hide_render = True

# ---------- Welt / Licht ----------
W = bpy.data.worlds.new("w"); sc.world = W; W.use_nodes = True
nt = W.node_tree; bg = nt.nodes["Background"]
tc = nt.nodes.new("ShaderNodeTexCoord"); vo = nt.nodes.new("ShaderNodeTexVoronoi"); vo.inputs["Scale"].default_value = 260
lt = nt.nodes.new("ShaderNodeMath"); lt.operation = "LESS_THAN"; lt.inputs[1].default_value = .045
mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"
nt.links.new(tc.outputs["Window"], vo.inputs["Vector"]); nt.links.new(vo.outputs["Distance"], lt.inputs[0])
nt.links.new(lt.outputs[0], mx.inputs["Factor"]); mx.inputs["B"].default_value = (3, 3, 3, 1); nt.links.new(mx.outputs["Result"], bg.inputs["Color"])
def world(col, stars=False): mx.inputs["A"].default_value = (*col, 1); lt.inputs[1].default_value = .045 if stars else -1; bg.inputs["Strength"].default_value = 1
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); link(sun, None); sun.data.energy = 4.5; sun.data.angle = .15; sun.rotation_euler = (math.radians(50), math.radians(15), math.radians(-30))
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); link(cam, None); sc.camera = cam; cam.data.lens = 35
tgt = bpy.data.objects.new("tgt", None); link(tgt, None); tr = cam.constraints.new("TRACK_TO"); tr.target = tgt; tr.track_axis = "TRACK_NEGATIVE_Z"; tr.up_axis = "UP_Y"
def camera(pos, look, lens=35): cam.location = pos; tgt.location = look; cam.data.lens = lens
def path(u, *pts):  # Catmull-Rom-ähnlich: weich durch mehrere Punkte
    n = len(pts) - 1; f = min(u * n, n - 1e-6); i = int(f); k = ease(f - i); a, b = Vector(pts[i]), Vector(pts[i + 1]); return tuple(a.lerp(b, k))
def orbit(c, r, ang, z): return (c[0] + math.sin(ang) * r, c[1] - math.cos(ang) * r, z)

# ---------- Shots ----------
KEYS = ["t1", "t2", "t3", "t4", "abo", "t5", "t6", "t7", "t10", "t12", "t14", "t17", "t20", "t22", "t24", "morgen", "frage"]
def shot_at(t):
    s = "hook"
    for k in KEYS:
        if t >= T[k]: s = k
    return s
SETOF = {"hook": "s0", "t1": "s0", "t2": "s2", "t3": "s3", "t4": "s4", "abo": "s4", "t5": "s5", "t6": "s6", "t12": "s12", "t17": "s17", "t22": "s22", "t7": "s7", "t10": "s10", "t14": "s14", "t20": "s20", "t24": "s24", "morgen": "s24", "frage": "s24"}
SKY = {"s0": (.45, .7, .95), "s2": (.45, .7, .95), "s3": (.45, .7, .95), "s4": (.35, .55, .9), "s5": (.35, .55, .9), "s6": (.35, .55, .9), "s7": (.3, .5, .9), "s12": (.15, .25, .6), "s17": (.03, .05, .25), "s22": (0, 0, .005), "s10": (.2, .32, .7), "s14": (.06, .1, .35), "s20": (0, 0, .005), "s24": (0, 0, .005)}
def U(t, s): a = T[s] if s != "hook" else 0; i = KEYS.index(s) + 1 if s in KEYS else 0; b = T[KEYS[i]] if i < len(KEYS) else END; return clamp((t - a) / (b - a))

def frame(t):
    s = shot_at(t); st = SETOF[s]; u = ease(U(t, s))
    for k, c in SETS.items(): c.hide_render = k != st
    world(SKY[st], st in ("s20", "s22", "s24")); HC.hide_render = False; RIG.rotation_euler = (0, 0, 0); post = None
    o = {"look": (0, 0), "smile": 0, "mouthO": .15}
    if s == "hook":
        o.update(x=-1.2, wide=1, mouthO=.4); camera(path(U(t, s), (0, -6, 40), (1.5, -14, 9), (.4, -8, 2.2)), path(U(t, s), (0, 2, 0), (0, 2, 1.2), (-.6, 0, 1.2)))  # Einstieg von oben, Sturzflug runter zu ihm
    elif s == "t1":
        o.update(x=-.3, look=(0, -1) if t > T["hose"] else (0, 0), smile=0 if t > T["hose"] else .6); camera((.2, lerp(-4.4, -2.6, u), 1.4 if t < T["hose"] else .6), (-.3, 0, 1.45 if t < T["hose"] else .25), 40)  # Push-in aufs Gesicht, dann Schwenk auf die kurze Hose
    elif s == "t2":
        k = ease(seg(t, T["knie"], T["knie"] + .6)); o.update(x=lerp(.5, 2.0, k), y=lerp(0, .25, k), kneel=k, mouthO=.3); camera(path(U(t, s), (-1.5, -3.2, .5), (1.2, -3.6, .6), (3.0, -2.2, .8)), (lerp(.5, 2.0, k), .3, .8), 28)  # Tracking von der Seite, tief
    elif s == "t3":
        o.update(y=1.1, look=(.8, -.3) if t > T["filmen"] else (0, 0), wide=.5); camera(orbit((0, -.3), 2.3, lerp(-.5, .35, U(t, s)), .2), (0, .8, 1.35), 30)  # Froschperspektive aus Nachbar-Höhe
    elif s in ("t4", "abo"):
        eat = s == "t4" and t > T["broetchen"]; nb = int(clamp((t - T["broetchen"]) * 50, 0, 70)) if eat else (70 if s == "abo" else 0)
        for i in range(70): bpy.data.objects[f"bread{i}"].hide_render = i >= nb
        o.update(smile=.8 if not eat else 0, mouthO=abs(math.sin(t * 9)) * .5 if eat else .15)
        if s == "abo": up = ease(seg(t, T["abo"] + .2, T["abo"] + .6)); o["hands"] = {"R": (lerp(.25, .32, up), -.05, lerp(-.05, 1.05, up))}; o["smile"] = .8
        if s == "abo": camera((0, lerp(-3.6, -3.0, u), 1.5), (0, 0, 1.4))
        elif t < T["broetchen"]: camera(path(seg(t, T["t4"], T["broetchen"]), (0, -3, 9), (1.5, -6, 3.5), (.6, -5, 1.6)), (0, 1, .9))  # Kran ins Stadion
        else: camera((.9, -1.9, 1.45), (.4, 0, 1.4), 40)  # Nah: er frisst Brötchen
    elif s == "t5":
        o.update(look=(math.sin(t * 1.5) * .7, -.6)); camera(orbit((0, 0), 1.5, lerp(-.8, .8, U(t, s)), .05), (0, 0, 1.25), 16)  # Ganz tief zwischen den Häusern, Orbit
    elif s == "t7":
        o.update(look=(math.sin(t * 2) * .8, .2), wide=1 if t > T["flug"] else 0); camera(orbit((0, 0), 2.4, lerp(.9, -.6, U(t, s)), 1.55), (0, 0, 1.5), 26)  # Orbit auf Kopfhöhe, Jets fliegen durchs Bild
        for i, (d, z) in enumerate(((1, 1.55), (-1, 1.3))):
            k = t - T["flug"]; x = d * (2.5 - k * 1.6); jet = bpy.data.objects[f"jet{i}"]; wing = bpy.data.objects[f"wing{i}"]
            jet.location = (x, -.6 - i * .3, z); wing.location = (x, -.6 - i * .3, z)
    elif s == "t10":
        q = sum(math.exp(-(t - k) * 8) for k in (T["beben"] + .1, T["beben"] + .8, T["beben"] + 1.5) if t >= k)
        o.update(wide=0, mouthO=.05); camera((.45 + math.sin(t * 80) * .06 * q, lerp(-1.5, -1.2, u), .04 + math.cos(t * 70) * .03 * q), (0, 0, 1.5), 14)  # Bodenkamera, Blick hoch in die Wolken
    elif s == "t14":
        ph = (t - T["staedte"]) * 7 if t > T["staedte"] else None; xx = lerp(-1, 1.2, seg(t, T["staedte"], T["armee"] + .3))
        o.update(x=xx, walk=ph, look=(0, -.7)); camera((xx - .7, -1.1, .1), (xx, 0, .9), 16)  # Tracking neben den Beinen, Hubschrauber vor der Linse
        for i in range(4):
            h = bpy.data.objects[f"heli{i}"]; a = t * 1.5 + i * 1.57; h.location = (xx + math.cos(a) * .5, math.sin(a) * .5 - .2, .7 + i * .12) if t > T["armee"] else (0, 0, -5)
    elif s == "t6":
        k = ease(seg(t, T["kran"] + .1, T["kran"] + 1.5)); pz = lerp(.05, 1.4, k); P = bpy.data.objects["pot"]; P.location = (.18, -.28, pz)
        between(bpy.data.objects["cable"], (.18, -.28, pz + .08), (.18, -.28, 2.06), .004)
        o.update(look=(.5, -.3) if t > T["kran"] else (0, .3), mouthO=.6 if k > .9 else .15, smile=.6 if k > .9 else 0)
        camera(orbit((0, 0), 2.6, lerp(.7, -.2, U(t, s)), .25), (.1, 0, 1.25), 18)  # Froschperspektive, Kran im Bild
    elif s == "t12":
        lk = 1 - ease(seg(t, T["see"] + .4, T["see"] + 2.2)); L = bpy.data.objects["lake"]; L.scale = (.45 * lk + .01, .3 * lk + .01, .006)
        dr = t > T["see"]; o.update(look=(.5, -.8) if dr else (0, 0), mouthO=.05 if dr else .15, closed=dr and t < T["see"] + 2.2, smile=.7 if t > T["see"] + 2.3 else 0)
        def post(P, t=t, dr=dr):
            m = P["head"] + Vector((.03, -.14, -.06)); k = ease(seg(t, T["see"], T["see"] + .35)); tip = m.lerp(Vector((.75, -.55, .01)), k)
            S = bpy.data.objects["straw"]; between(S, m, tip, .018 if dr else 0)
        camera(path(U(t, s), (2.8, -3.2, 2.6), (1.8, -3.6, 1.9)), (.35, -.2, .9), 28)  # hohe Schräge, Dolly
    elif s == "t17":
        o.update(hands={"R": (.1, -.17, .72)}, look=(math.sin(t * 1.1) * .8, -.3), wide=1)
        camera(path(U(t, s), (1.3, 2.2, 2.5), (1.0, 1.6, 2.2)), (-.4, -5, -.3), 24)  # über die Schulter auf Deutschland
    elif s == "t22":
        mk_ = ease(seg(t, T["t22"], T["mond"] + .6)); lean = ease(seg(t, T["kissen"], T["kissen"] + .7)); MN = bpy.data.objects["moon"]
        MN.location = (lerp(3.5, 0, mk_), lerp(1.6, 1.55, mk_), lerp(2.6, 1.35, mk_)); MN.rotation_euler = (0, 0, t * .2)
        RIG.rotation_euler = (-.5 * lean, 0, 0); o.update(look=(.8, 0) if lean < .5 else (0, 0), wide=1 if lean < .5 else 0, closed=t > T["kissen"] + .5, smile=.7 if lean > .5 else 0)
        camera(orbit((0, .6), 3.6, lerp(-1.1, -.6, U(t, s)), 1.3), (0, .6, 1.2), 30)  # seitlicher Orbit
    elif s == "t20":
        o.update(look=(math.sin(t * 1.3) * .7, .3), wide=1, mouthO=.05); camera(path(U(t, s), (0, -1.2, 4.5), (0, -2.5, 2.6), (0, -6, 1.2)), (0, 0, lerp(1.6, .6, U(t, s))))  # Aus dem All auf seinen Kopf, dann zurück
    elif s in ("t24", "morgen", "frage"):
        k = ease(seg(t, T["ball"], T["ball"] + .8)) if s == "t24" else 1.
        r = .76 if s != "morgen" and s != "frage" else lerp(.76, .38, ease(seg(t, T["doppelt"], T["doppelt"] + 1))) if s == "morgen" else .38
        E = bpy.data.objects["earth"]; ec = Vector((lerp(1.6, 0, k), lerp(.6, -.85, k), lerp(1.6, .38, k))); E.location = ec; E.scale = (r,) * 3; E.rotation_euler = (0, 0, t * .3)
        hip = Vector((0, 0, .95)); hx = r + .03
        o.update(hands={"L": tuple(Vector((-hx * k - .25 * (1 - k), lerp(0, -.75, k), lerp(-.05, -.45, k)))), "R": tuple(Vector((hx * k + .25 * (1 - k), lerp(0, -.75, k), lerp(-.05, -.45, k))))},
                 smile=.7 if s == "t24" else 0, look=(0, -.6 * k) if s != "frage" else (0, 0), wide=.6 if s == "morgen" else 0, z=math.sin(t * 1.2) * .03)
        if s == "frage": camera((0, lerp(-2.6, -1.5, u), 1.6), (0, 0, 1.55), 50)
        elif s == "morgen": camera((0, lerp(-3.2, -9, ease(seg(t, T["doppelt"], T["doppelt"] + 1.2))), 1.2), (0, 0, 1.0))  # schneller Rückzug
        else: camera(orbit((0, 0), 3.6, lerp(-.9, .4, U(t, s)), 1.1), (0, 0, .9))  # Orbit um ihn und die Erde
    t0 = T[s] if s != "hook" else 0
    if t0 > 0:
        w = 1 - ease(seg(t, t0, t0 + .3)); d = 1 if KEYS.index(s) % 2 else -1
        cam.location = (cam.location[0] + d * w * 1.6, cam.location[1], cam.location[2] + w * .3)
    P = pose(t, o)
    if post: post(P)
    elif "straw" in bpy.data.objects: bpy.data.objects["straw"].scale = (0, 0, 0)

FR = [int(x) for x in os.environ["FRAMES"].split(",")] if os.environ.get("FRAMES") else range(F0, min(F1, int(END * FPS)))
for f in [f for f in FR if not os.path.exists(f"renders/blender/{f:04d}.png")]:  # Fortsetzen nach Abbruch
    frame(f / FPS); sc.render.filepath = f"renders/blender/{f:04d}.png"; bpy.ops.render.render(write_still=True)
print("DONE", F0, F1)
