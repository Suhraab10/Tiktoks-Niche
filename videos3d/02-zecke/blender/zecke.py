# Zecke (Gemeiner Holzbock, Weibchen) als prozedurales Modell im ×10-Maßstab + Makro-Szenen.
# Aufruf: python zecke.py <shot,...> [w h samples]
import sys, os, math, random, time; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."))
from lib import *
import bmesh
from mathutils import noise, Matrix
shots = sys.argv[1].split(","); W, H, S = (int(a) for a in (sys.argv[2:5] or (1080, 1920, 32)))
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../shots")


def blob(name, r, loc, sc=(1, 1, 1), amp=0.08, freq=3.0, sub=5):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc); o = bpy.context.object; o.name = name
    for v in o.data.vertices:
        d = v.co.normalized(); v.co += d * r * (amp * noise.noise(v.co / r * freq) + amp * 0.35 * noise.noise(v.co / r * freq * 4))
    o.scale = sc; bpy.ops.object.shade_smooth(); return o


def tick(E=0.0, pose="walk", loc=(0, 0, 0), rot=0.0, tilt=0.0):
    """Zecke; E = Vollsaugen 0..1 (Körper wächst, wird grau). Gibt Root-Empty zurück. Kopf zeigt nach -Y."""
    root = bpy.data.objects.new("Zecke", None); bpy.context.scene.collection.objects.link(root)
    brown = mat("Zecke Koerper", (0.13 + 0.17 * E, 0.03 + 0.24 * E, 0.02 + 0.25 * E), rough=0.25 - 0.1 * E, bump=0.25, scale=180, sss=0.2 + 0.2 * E)
    brown.node_tree.nodes["Principled BSDF"].inputs["Coat Weight"].default_value = 0.6
    black = mat("Zecke Schild", (0.012, 0.01, 0.01), rough=0.18, bump=0.15, scale=300)
    legm = mat("Zecke Beine", (0.03, 0.022, 0.02), rough=0.3, bump=0.2, scale=400)
    s = 1 + 2.6 * E; parts = []
    bx, by, bz = 0.012 * s, 0.016 * (1 + 2.0 * E), 0.005 * (1 + 4.0 * E)
    body = blob("Leib", 1.0, (0, 0.002 + 0.008 * E, bz), (bx, by, bz), 0.03, 3); put(body, brown); parts.append(body)
    # Falten/Rillen des Hinterleibs als Bump übernimmt das Material; Schild vorn (bleibt klein)
    sc = blob("Schild", 1.0, (0, -0.0085 - 0.004 * E, bz + 0.0012 + 0.003 * E), (0.0085, 0.0072, 0.0035 + 0.002 * E), 0.02, 2); put(sc, black); parts.append(sc)
    cap = blob("Capitulum", 1.0, (0, -0.0175 - 0.004 * E, bz * 0.7), (0.0032, 0.003, 0.0022), 0.02, 2); put(cap, black); parts.append(cap)
    for sx in (-1, 1):  # Taster (Palpen)
        p = blob("Palpe", 1.0, (sx * 0.0018, -0.0215 - 0.004 * E, bz * 0.65), (0.0011, 0.0034, 0.0011), 0.02, 2); put(p, black); parts.append(p)
    hyp = [Vector((0, -0.02 - 0.004 * E - k * 0.0006, bz * 0.6 - k * 0.0002)) for k in range(8)]
    o = tube("Hypostom", hyp, lambda v: 0.0007 * (1 - 0.8 * v), 8); put(o, black); parts.append(o)
    # 4 Beinpaare: Hüfte am Körperrand, Knie hoch, Fuß am Boden
    for i in range(4):
        for sx in (-1, 1):
            ay = -0.011 + i * 0.0045 - 0.004 * E
            hip = Vector((sx * 0.0055, ay, bz * 0.55))
            ang = math.radians(-50 + i * 33) * 1.0
            dirv = Vector((sx * math.cos(ang), math.sin(ang) * (1 if i > 1 else 1), 0))
            reach = 0.0145 + 0.002 * (i in (0, 3))
            knee = hip + dirv * reach * 0.5 + Vector((0, 0, 0.0055))
            foot = hip + dirv * reach + Vector((0, 0, -hip.z + 0.0004))
            if pose == "quest" and i == 0:  # Vorderbeine hoch: Haller'sches Organ sucht
                knee = hip + Vector((sx * 0.006, -0.008, 0.006)); foot = hip + Vector((sx * 0.009, -0.02, 0.016))
            pts = [hip.lerp(knee, t / 6) for t in range(7)] + [knee.lerp(foot, t / 8) for t in range(1, 9)]
            o = tube("Bein", pts, lambda v: 0.0019 * (1 - 0.5 * v) * (1 + 0.18 * math.cos(v * 6 * math.pi) ** 8), 10); put(o, legm); parts.append(o)
    for p_ in parts: p_.parent = root
    root.location = loc; root.rotation_euler = (math.radians(tilt), 0, math.radians(rot))
    return root


def skin_mat(red=0.0):
    m = mat("Haut", (0.78, 0.52, 0.42), rough=0.42, bump=0.35, scale=120, sss=0.35)
    p = m.node_tree.nodes["Principled BSDF"]; p.inputs["Subsurface Radius"].default_value = (1, 0.35, 0.2)
    if red:  # Wanderröte: roter Ring um die Stichstelle
        nt = m.node_tree; tc = nt.nodes.new("ShaderNodeTexCoord"); gr = nt.nodes.new("ShaderNodeTexGradient"); gr.gradient_type = "SPHERICAL"
        mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (8, 8, 8)
        cr = nt.nodes.new("ShaderNodeValToRGB"); el = cr.color_ramp.elements
        el[0].position, el[0].color = 0.0, (0.78, 0.52, 0.42, 1); el[1].position, el[1].color = 0.25, (0.78, 0.52, 0.42, 1)
        for pos, c in ((0.45, (0.75, 0.2, 0.18, 1)), (0.6, (0.7, 0.25, 0.2, 1)), (0.72, (0.66, 0.3, 0.25, 1)), (0.82, (0.78, 0.5, 0.42, 1))):
            e = el.new(pos); e.color = c
        nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], gr.inputs[0]); nt.links.new(gr.outputs[0], cr.inputs[0])
        nt.links.new(cr.outputs[0], p.inputs["Base Color"])
    return m


def skin(size=0.3, hairs=60, red=0.0, seed=1):
    bpy.ops.mesh.primitive_plane_add(size=size); sk = bpy.context.object
    m = sk.modifiers.new("s", "SUBSURF"); m.subdivision_type = "SIMPLE"; m.levels = m.render_levels = 6
    tx = bpy.data.textures.new("hautrelief", "CLOUDS"); tx.noise_scale = 0.03
    d = sk.modifiers.new("d", "DISPLACE"); d.texture = tx; d.strength = 0.0015
    put(sk, skin_mat(red)); bpy.ops.object.shade_smooth()
    rr = random.Random(seed); hm = mat("Haar", (0.06, 0.035, 0.02), rough=0.35)
    for k in range(hairs):
        x, y = rr.uniform(-size / 2, size / 2), rr.uniform(-size / 2, size / 2)
        if abs(x) < 0.03 and abs(y) < 0.03: continue
        a = rr.uniform(0, 6.28); L = rr.uniform(0.03, 0.07)
        pts = [Vector((x + math.cos(a) * L * t, y + math.sin(a) * L * t, 0.0005 + 0.012 * math.sin(t * 1.6) * L / 0.05)) for t in [i / 10 for i in range(11)]]
        put(tube("Haar", pts, lambda v: 0.0007 * (1 - 0.6 * v), 6), hm)
    return sk


def go(name):
    t0 = time.time(); render(f"{OUT}/{name}.png"); print(name, "render s", round(time.time() - t0))


for shot in shots:
    setup(W, H, S)
    if shot in ("haut_krabbeln", "haut_krabbeln2", "stich", "tag1", "tag3", "tag3b", "tag7", "tag10", "erbse", "rot", "vergleich", "pinzette_weit"):
        world((0.08, 0.07, 0.065), 0.6); skin(red=1.0 if shot == "rot" else 0.0)
        E = {"tag3": 0.45, "tag3b": 0.45, "tag7": 1.0, "tag10": 1.0, "erbse": 1.0, "vergleich": 1.0, "tag1": 0.08}.get(shot, 0.0)
        if shot.startswith("haut_krabbeln"): tick(0, "walk", (0.0, 0.0, 0.0012), rot=25)
        elif shot == "vergleich":
            tick(1.0, "feed", (0.035, 0.0, 0.004), rot=20, tilt=-10); tick(0, "walk", (-0.05, 0.0, 0.0012), rot=20)
        elif shot != "rot": tick(E, "feed", (0, 0.0, 0.0012 + 0.004 * E - (0.004 if E < 0.2 else 0)), rot=20, tilt=-28 + 18 * E)
        if shot == "erbse":
            put(blob("Erbse", 0.045, (-0.085, 0.02, 0.043), (1, 1, 1), 0.03, 2), mat("Erbse", (0.18, 0.42, 0.06), rough=0.3, sss=0.3))
        if shot == "rot":
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.003, location=(0, 0, 0.0005)); put(bpy.context.object, mat("Punkt", (0.35, 0.05, 0.05), rough=0.4))
        far = {"tag7": 0.22, "tag10": 0.16, "erbse": 0.3, "rot": 0.32, "tag3": 0.17, "tag3b": 0.1, "vergleich": 0.3, "pinzette_weit": 0.4, "haut_krabbeln2": 0.1}.get(shot, 0.13)
        side = {"haut_krabbeln2": -1.4, "tag3b": 1.2, "tag10": -1.0, "stich": 0.9}.get(shot, 0.35)
        cam((far * side, -far, far * (0.35 if shot in ("haut_krabbeln2", "stich", "tag3b") else 0.6)), (-0.01 if shot == "vergleich" else 0, 0.0, 0.006 + 0.01 * E), 60, 4.0)
        light("AREA", (-0.3, -0.3, 0.5), 7, (1, 0.92, 0.85), 0.5, look=(0, 0, 0)); light("AREA", (0.4, 0.3, 0.2), 2.5, (0.6, 0.75, 1), 0.4, look=(0, 0, 0))
        go(shot)
    elif shot in ("halm", "haller", "haller2", "wald", "abstreifen"):  # Zecke auf Grashalmspitze, Vorderbeine hoch (lauert)
        world((0.55, 0.7, 0.9), 0.8)
        rr = random.Random(4); gm = mat("Gras", (0.08, 0.32, 0.03), rough=0.35, sss=0.3, bump=0.1, scale=40)
        hero = [Vector((0.0, 0.0, -0.4 + 0.42 * t)) + Vector((0.01 * t * t, 0, 0)) for t in [i / 20 for i in range(21)]]
        put(tube("Halm", hero, lambda v: 0.006 * (1 - 0.7 * v), 10, flat=0.35), gm)
        for k in range(200):
            x, y = rr.uniform(-0.8, 0.8), rr.uniform(0.05, 2.5); h = rr.uniform(0.2, 0.6); b = rr.uniform(-0.2, 0.2)
            pts = [Vector((x + b * t * t, y, -0.45 + h * t)) for t in [i / 12 for i in range(13)]]
            put(tube("G", pts, lambda v: 0.007 * (1 - 0.9 * v), 6, flat=0.3), gm)
        tick(0, "quest", (0.0105, -0.007, 0.012), rot=0, tilt=-70)
        if shot == "wald":  # Baumstämme weit hinten: Zecken sitzen unten im Gras, nicht oben in Bäumen
            bk = mat("Rinde", (0.12, 0.08, 0.05), rough=0.8, bump=0.8, scale=20)
            for k, (x, y) in enumerate(((-0.6, 2.5), (0.3, 3.5), (1.1, 2.8), (-1.4, 4.0))):
                bpy.ops.mesh.primitive_cylinder_add(radius=0.18, depth=8, location=(x, y, 3.5)); put(bpy.context.object, bk)
        if shot == "abstreifen":  # Hosenbein streift den Halm
            bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.09, depth=1.5, location=(0.1, 0.012 + 0.09, 0.2)); put(bpy.context.object, mat("Jeans", (0.08, 0.12, 0.22), rough=0.8, bump=0.6, scale=220))
        if shot in ("haller", "haller2"):  # Wärme-/Duftwellen, die das Organ erreichen
            wv = mat("Waerme", (1, 0.6, 0.2), emit=((1, 0.55, 0.2), 2.5), alpha=0.35); wv.surface_render_method = "BLENDED"
            for k in range(4):
                bpy.ops.mesh.primitive_torus_add(major_radius=0.02 + k * 0.012, minor_radius=0.0008, location=(0.012, -0.06 + k * 0.004, 0.04), rotation=(math.radians(90), 0, 0))
                put(bpy.context.object, wv)
            if shot == "haller2": cam((0.03, -0.05, 0.045), (0.012, -0.016, 0.034), 90, 5.6)
            else: cam((0.05, -0.08, 0.05), (0.01, -0.012, 0.035), 70, 5.6)
        elif shot == "wald": cam((0.06, -0.22, -0.02), (0.01, 0, 0.05), 35, 8.0)
        elif shot == "abstreifen": cam((-0.1, -0.14, 0.05), (0.02, 0.0, 0.02), 50, 5.6)
        else:
            cam((0.09, -0.16, 0.04), (0.008, 0, 0.02), 60, 4.0)
        light("SUN", (0, 0, 5), 4, (1, 0.92, 0.8), look=(0.4, 2, 0)); light("AREA", (0.2, -0.3, 0.2), 6, (1, 1, 1), 0.4, look=(0, 0, 0.02))
        go(shot)
    elif shot in ("schnitt", "haken", "zement", "speichel", "blut", "blut2", "borrelien", "fsme"):  # Hautschnitt: Schichten, Gefäße, Stechrüssel mit Widerhaken
        world((0.02, 0.02, 0.025), 0.5)
        layers = [("Oberhaut", (0.85, 0.62, 0.52), 0.006, 0.0), ("Lederhaut", (0.8, 0.38, 0.35), 0.05, -0.006), ("Fett", (0.92, 0.78, 0.4), 0.06, -0.056)]
        for n, c, th, z in layers:
            bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.06, z - th / 2)); b_ = bpy.context.object; b_.scale = (0.3, 0.12, th)
            put(b_, mat(n, c, rough=0.45, bump=0.6, scale=90, sss=0.5))
        vm = mat("Gefaess", (0.5, 0.02, 0.03), rough=0.25, sss=0.5)
        for k, (x, z, r) in enumerate(((-0.08, -0.03, 0.006), (0.05, -0.038, 0.008), (0.0, -0.022, 0.004))):
            put(tube("Gefaess", [Vector((x, -0.0 + t * 0.12, z)) for t in [i / 10 for i in range(11)]], r, 16), vm)
        root = tick(0.25 if shot in ("blut", "blut2", "borrelien") else 0.0, "feed", (0, -0.004, -0.001), rot=0, tilt=-35)
        # Stechrüssel in der Haut, mit Widerhaken (×3 vergrößert dargestellt)
        bk = mat("Ruessel", (0.05, 0.03, 0.02), rough=0.3)
        bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.0025, radius2=0.0004, depth=0.022, location=(0, -0.006, -0.009), rotation=(math.radians(180), 0, 0)); hy = bpy.context.object; put(hy, bk)
        for k in range(8):
            for sx in (-1, 1):
                z = -0.002 - k * 0.0024; x = sx * (0.0022 - k * 0.00022)
                bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.0006, radius2=0.0, depth=0.0022, location=(x, -0.006, z), rotation=(0, sx * math.radians(-120), 0)); put(bpy.context.object, bk)
        if shot in ("zement", "speichel", "blut", "blut2", "borrelien", "fsme"):
            put(blob("Zement", 0.007, (0, -0.001, -0.002), (1, 1, 1.2), 0.15, 4, 4), mat("Zement", (0.92, 0.9, 0.8), rough=0.5, sss=0.4))
        if shot in ("speichel", "fsme", "blut2"):
            sm = mat("Speichel", (0.3, 0.8, 1.0), emit=((0.3, 0.8, 1.0), 3), alpha=0.35); sm.surface_render_method = "BLENDED"
            put(blob("Speichelwolke", 0.02, (0, -0.006, -0.02), (1.4, 1, 0.8), 0.3, 3, 4), sm)
        if shot == "fsme":  # Viren: winzige Kugeln mit Stacheln im Speichel
            vm_ = mat("Virus", (1, 0.35, 0.6), emit=((1, 0.3, 0.6), 4)); rr = random.Random(8)
            for k in range(40):
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.0009, location=(rr.uniform(-0.02, 0.02), rr.uniform(-0.012, 0.0), rr.uniform(-0.035, -0.008))); put(bpy.context.object, vm_)
        if shot in ("blut", "blut2", "borrelien"):
            rb = mat("Blutzelle", (0.6, 0.02, 0.03), rough=0.3, sss=0.4); rr = random.Random(2)
            for k in range(60):
                t = rr.random(); bpy.ops.mesh.primitive_torus_add(major_radius=0.0012, minor_radius=0.0007, location=(rr.uniform(-0.004, 0.004), -0.004 - t * 0.004, -0.025 + t * 0.02 + rr.uniform(-0.003, 0.003)))
                put(bpy.context.object, rb)
        if shot == "borrelien":  # Korkenzieher-Bakterien wandern aus der Zecke in die Haut
            bm_ = mat("Borrelie", (0.4, 1.0, 0.5), emit=((0.3, 1.0, 0.4), 4)); rr = random.Random(5)
            for k in range(14):
                c0 = Vector((rr.uniform(-0.03, 0.03), rr.uniform(-0.02, 0.0), rr.uniform(-0.035, -0.008))); ax = Vector((rr.uniform(-1, 1), 0, rr.uniform(-1, 1))).normalized()
                pts = [c0 + ax * (t * 0.012) + Vector((0, math.cos(t * 30) * 0.0008, math.sin(t * 30) * 0.0008)) for t in [i / 40 for i in range(41)]]
                put(tube("Borrelie", pts, 0.00035, 6), bm_)
        if shot == "haken": cam((0.012, -0.075, -0.003), (0.0, -0.006, -0.012), 60, 22.0)
        elif shot == "blut2": cam((-0.05, -0.12, -0.02), (0.0, -0.004, -0.018), 60, 8.0)
        else: cam((0.03, -0.2, 0.0), (0.0, 0.0, -0.012), 50, 8.0)
        light("AREA", (-0.2, -0.3, 0.3), 9, (1, 0.93, 0.85), 0.5, look=(0, 0, -0.01)); light("AREA", (0.3, -0.2, -0.1), 3, (0.6, 0.75, 1), 0.4, look=(0, 0, -0.01))
        go(shot)
    elif shot == "gras_beine":  # Wanderer geht durchs hohe Gras (Untersicht zwischen den Halmen)
        world((0.55, 0.7, 0.9), 1.0)
        bpy.ops.mesh.primitive_plane_add(size=20); put(bpy.context.object, mat("Erde", (0.1, 0.08, 0.04), rough=0.9, bump=0.4, scale=4))
        rr = random.Random(6); gm = mat("Gras", (0.09, 0.3, 0.04), rough=0.4, sss=0.3, bump=0.1, scale=40)
        for k in range(900):
            x, y = rr.uniform(-1.5, 1.5), rr.uniform(-0.6, 3.0); h = rr.uniform(0.35, 0.85); b = rr.uniform(-0.15, 0.15)
            pts = [Vector((x + b * t * t, y + b * 0.5 * t * t, h * t)) for t in [i / 10 for i in range(11)]]
            put(tube("G", pts, lambda v: 0.008 * (1 - 0.9 * v), 6, flat=0.3), gm)
        b, arm = human(gender=1.0, age=0.45, skin="young_caucasian_male", hair="short02", eyes="brown", brow="eyebrow001", clothes=("male_casualsuit03", "shoes01"))
        arm.location = (0.15, 0.9, 0); bpy.context.view_layer.update()
        bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="POSE")
        for sd, sx in (("R", 1), ("L", -1)):
            e = bpy.data.objects.new("z" + sd, None); bpy.context.scene.collection.objects.link(e)
            e.location = arm.matrix_world @ Vector((-0.22 * sx, 0.0, 0.85)); c_ = arm.pose.bones["lowerarm02." + sd].constraints.new("IK"); c_.target = e; c_.chain_count = 4
        pose(arm, "upperleg01.R", -25, 0, 0) if "upperleg01.R" in arm.pose.bones else None
        pose(arm, "upperleg01.L", 18, 0, 0) if "upperleg01.L" in arm.pose.bones else None
        bpy.ops.object.mode_set(mode="OBJECT")
        cam((-0.25, -0.9, 0.25), (0.1, 0.9, 0.55), 28, 5.6)
        light("SUN", (0, 0, 5), 4, (1, 0.93, 0.8), look=(0.6, 1.5, 0))
        go(shot)
    elif shot == "lineal":  # Zecke auf einem Millimeter-Lineal (×10: 1 mm = 1 cm)
        world((0.08, 0.07, 0.065), 0.6)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.002)); r_ = bpy.context.object; r_.scale = (0.5, 0.12, 0.004); put(r_, mat("Lineal", (0.92, 0.88, 0.7), rough=0.3))
        tk_ = mat("Strich", (0.02, 0.02, 0.02), rough=0.5)
        for k in range(-20, 21):
            L = 0.04 if k % 10 == 0 else (0.028 if k % 5 == 0 else 0.018)
            bpy.ops.mesh.primitive_cube_add(size=1, location=(k * 0.01, -0.06 + L / 2, 0.0002)); m_ = bpy.context.object; m_.scale = (0.0012, L, 0.0004); put(m_, tk_)
        tick(0, "walk", (0.0, 0.02, 0.0005), rot=90)
        cam((0.03, -0.16, 0.16), (0.0, 0.0, 0.0), 55, 5.6)
        light("AREA", (-0.3, -0.3, 0.5), 7, (1, 0.92, 0.85), 0.5, look=(0, 0, 0)); light("AREA", (0.4, 0.3, 0.2), 2.5, (0.6, 0.75, 1), 0.4, look=(0, 0, 0))
        go(shot)
    elif shot == "pinzette":  # Pinzette greift die Zecke direkt über der Haut und zieht gerade nach oben
        world((0.08, 0.07, 0.065), 0.6); skin()
        tick(0.15, "feed", (0, 0.0, 0.0018), rot=20, tilt=-25)
        steel = mat("Stahl", (0.75, 0.75, 0.77), rough=0.18, metal=1.0, bump=0.02, scale=300)
        for sx in (-1, 1):  # zwei Arme, Spitzen links/rechts am Kopf (Capitulum) der Zecke
            pts = [Vector((sx * (0.0028 + 0.02 * t * t), -0.012 - 0.03 * t, 0.003 + 0.17 * t)) for t in [i / 20 for i in range(21)]]
            put(tube("Pinzette", pts, lambda v: 0.0012 + 0.0025 * v, 10, flat=0.45), steel)
        cam((0.09, -0.16, 0.07), (0, -0.01, 0.02), 55, 5.6)
        light("AREA", (-0.3, -0.3, 0.5), 7, (1, 0.92, 0.85), 0.5, look=(0, 0, 0)); light("AREA", (0.4, 0.3, 0.2), 2.5, (0.6, 0.75, 1), 0.4, look=(0, 0, 0))
        go(shot)
    elif shot in ("boden", "eier", "larven", "tot"):  # Waldboden: vollgesogene Zecke, Eiklumpen, geschlüpfte Larven
        world((0.1, 0.1, 0.08), 0.6)
        bpy.ops.mesh.primitive_plane_add(size=1); put(bpy.context.object, mat("Erde", (0.08, 0.05, 0.03), rough=0.85, bump=0.6, scale=30))
        rr = random.Random(3); lm = mat("Laub", (0.3, 0.16, 0.05), rough=0.6, bump=0.3, scale=40, sss=0.2)
        for k in range(18):
            put(blob(f"Blatt{k}", 0.05, (rr.uniform(-0.3, 0.3), rr.uniform(-0.1, 0.4), 0.002), (1, 0.55, 0.04), 0.1, 2, 3), lm)
            bpy.context.object.rotation_euler = (0, 0, rr.uniform(0, 3.14))
        if shot in ("boden", "eier"): tick(1.0, "walk", (0.02, 0.02, 0.0), rot=200)
        if shot == "tot":  # auf dem Rücken, Beine angezogen
            t_ = tick(0.7, "walk", (0.0, 0.0, 0.03), rot=30); t_.rotation_euler = (0, math.radians(180), math.radians(30))
        if shot in ("eier", "larven"):
            em = mat("Zeckenei", (0.45, 0.16, 0.05), rough=0.15, sss=0.5); bm = bmesh.new()
            for k in range(900 if shot == "eier" else 250):
                r = 0.025 * rr.random() ** 0.5; a = rr.uniform(0, 6.28)
                bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.0016, matrix=Matrix.Translation((-0.04 + math.cos(a) * r, -0.01 + math.sin(a) * r, 0.0015 + 0.012 * (1 - r / 0.025) * rr.random())))
            me = bpy.data.meshes.new("Eier"); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("Eier", me); bpy.context.scene.collection.objects.link(o); put(o, em)
        if shot == "larven":
            for k in range(14):
                tk = tick(0, "walk", (rr.uniform(-0.1, 0.06), rr.uniform(-0.05, 0.05), 0), rot=rr.uniform(0, 360)); tk.scale = (0.25, 0.25, 0.25)
        if shot == "tot": cam((0.1, -0.22, 0.13), (0.0, 0.0, 0.015), 60, 5.6)
        else: cam((0.0, -0.17, 0.11), (-0.01, 0.0, 0.0), 50, 4.0)
        light("AREA", (-0.3, -0.3, 0.5), 9, (1, 0.9, 0.75), 0.6, look=(0, 0, 0)); light("AREA", (0.3, 0.4, 0.3), 3, (0.6, 0.75, 1), 0.5, look=(0, 0, 0))
        go(shot)
