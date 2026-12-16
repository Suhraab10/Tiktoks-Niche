# Zusatzmotive: teller, larve, nadel, magen, pfanne, mass. Aufruf: python extra.py <shot,...> [w h samples]
import sys, os, math, random, time; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."))
from lib import *
import bmesh
from mathutils import noise
shots = sys.argv[1].split(","); W, H, S = (int(a) for a in (sys.argv[2:5] or (1080, 1920, 32)))
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../shots")


def blob(name, r, loc, sc=(1, 1, 1), amp=0.08, freq=3.0, sub=5):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc); o = bpy.context.object; o.name = name
    for v in o.data.vertices:
        d = v.co.normalized(); v.co += d * r * (amp * noise.noise(v.co / r * freq) + amp * 0.35 * noise.noise(v.co / r * freq * 4))
    o.scale = sc; bpy.ops.object.shade_smooth(); return o


def meat_mat():
    m = mat("Rind roh", (0.16, 0.018, 0.02), rough=0.55, bump=0.7, scale=60, sss=0.15)
    m.node_tree.nodes["Principled BSDF"].inputs["Coat Weight"].default_value = 0.25; return m


def cyst_mat():  # Finne: durchscheinende Blase mit weißem Kopfanlage-Punkt
    return mat("Finne", (0.97, 0.95, 0.9), rough=0.1, sss=0.5, alpha=0.75)


def wood():
    return mat("Holz", (0.16, 0.08, 0.04), rough=0.5, bump=0.3, scale=6)


def go(name):
    t0 = time.time(); render(f"{OUT}/{name}.png"); print(name, "render s", round(time.time() - t0))


for shot in shots:
    setup(W, H, S)
    if shot == "teller":  # Teller mit Tatar + Eigelb, Gabel daneben, Draufsicht schräg
        world((0.04, 0.035, 0.03), 0.6)
        bpy.ops.mesh.primitive_plane_add(size=4); put(bpy.context.object, wood())
        bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.14, depth=0.012, location=(0, 0, 0.006)); pl = bpy.context.object
        bv = pl.modifiers.new("b", "BEVEL"); bv.width = 0.005; bv.segments = 4; bpy.ops.object.shade_smooth(); put(pl, mat("Porzellan", (0.92, 0.92, 0.9), rough=0.08))
        bpy.ops.mesh.primitive_torus_add(major_radius=0.135, minor_radius=0.008, location=(0, 0, 0.014)); bpy.ops.object.shade_smooth(); put(bpy.context.object, mat("Porzellan2", (0.92, 0.92, 0.9), rough=0.08))
        put(blob("Tatar", 0.06, (0, 0, 0.03), (1, 1, 0.42), 0.06, 14, 6), meat_mat())
        put(blob("Eigelb", 0.016, (0.004, -0.004, 0.057), (1, 1, 0.75), 0.02, 2), mat("Eigelb", (0.95, 0.42, 0.03), rough=0.08, sss=0.5))
        rr = random.Random(2); on = mat("Zwiebel", (0.92, 0.9, 0.8), rough=0.2, sss=0.4, alpha=0.9)
        for k in range(26):
            a = rr.uniform(0, 6.28); r = rr.uniform(0.07, 0.11)
            bpy.ops.mesh.primitive_cube_add(size=0.006, location=(math.cos(a) * r, math.sin(a) * r, 0.016), rotation=(rr.random(), rr.random(), rr.random())); put(bpy.context.object, on)
        cam((0.12, -0.32, 0.36), (0, 0, 0.02), 50, 2.8)
        light("AREA", (-0.5, -0.4, 0.8), 14, (1, 0.85, 0.7), 0.8, look=(0, 0, 0)); light("AREA", (0.6, 0.5, 0.4), 5, (0.6, 0.75, 1), 0.6, look=(0, 0, 0))
        go("teller")
    elif shot in ("larve", "nadel"):
        world((0.03, 0.03, 0.035), 0.5)
        if shot == "larve":  # Fleischstück aufgeschnitten, Finne steckt im Muskel (×10 Maßstab)
            put(blob("Fleisch", 0.22, (0, 0, 0), (1.3, 1, 0.8), 0.06, 8, 6), meat_mat())
            put(blob("Finne", 0.035, (0.05, -0.205, 0.06), (1.15, 1, 0.9), 0.03, 2, 4), cyst_mat())
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.009, location=(0.05, -0.222, 0.066)); put(bpy.context.object, mat("Kopfanlage", (1, 1, 0.97), rough=0.3, sss=0.3))
            cam((0.2, -0.75, 0.22), (0.05, -0.2, 0.06), 90, 5.6)
            light("AREA", (-0.4, -0.6, 0.6), 30, (1, 0.9, 0.8), 0.6, look=(0, 0, 0)); light("AREA", (0.6, 0.2, 0.3), 12, (0.6, 0.7, 1), 0.5, look=(0, 0, 0))
        else:  # Larve neben einem Stecknadelkopf auf weißer Fläche
            bpy.ops.mesh.primitive_plane_add(size=4); put(bpy.context.object, mat("Labor", (0.85, 0.87, 0.9), rough=0.35, bump=0.05, scale=8))
            put(blob("Finne", 0.032, (0.05, 0, 0.03), (1.15, 1, 0.9), 0.03, 2, 4), cyst_mat())
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.008, location=(0.05, -0.01, 0.035)); put(bpy.context.object, mat("Kopfanlage", (1, 1, 0.97), rough=0.3, sss=0.3))
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=0.03, location=(-0.06, 0, 0.03)); bpy.ops.object.shade_smooth(); put(bpy.context.object, mat("Nadelkopf", (0.7, 0.03, 0.03), rough=0.05, ior=1.5))
            bpy.ops.mesh.primitive_cylinder_add(radius=0.0035, depth=0.45, location=(-0.29, 0, 0.012), rotation=(0, math.radians(92), 0)); bpy.ops.object.shade_smooth()
            put(bpy.context.object, mat("Nadel", (0.8, 0.8, 0.82), rough=0.15, metal=1))
            cam((0.0, -0.4, 0.2), (-0.005, 0, 0.03), 70, 4.0)
            light("AREA", (-0.3, -0.4, 0.6), 25, (1, 0.95, 0.9), 0.8, look=(0, 0, 0)); light("AREA", (0.4, 0.3, 0.3), 10, (0.7, 0.8, 1), 0.5, look=(0, 0, 0))
        go(shot)
    elif shot == "magen":  # im Magen: Faltenwand, Säuresee mit Blasen, zerfallendes Fleisch, heile Finne
        world((0.02, 0.01, 0.01), 0.3)
        st = grid_mesh("Magen", 160, 120, lambda u, v: (lambda a, b, r: Vector((math.cos(a) * math.sin(b) * r * 1.6, math.sin(a) * math.sin(b) * r, math.cos(b) * r)))(
            u * 6.283, v * 3.1416, 1.0 + 0.07 * noise.noise(Vector((u * 30, v * 4, 0))) + 0.03 * noise.noise(Vector((u * 8, v * 8, 1)))), flip=True)
        put(st, mat("Magenwand", (0.6, 0.18, 0.15), rough=0.25, bump=0.4, scale=6, sss=0.4))
        bpy.ops.mesh.primitive_plane_add(size=4, location=(0, 0, -0.45)); ac = bpy.context.object
        put(ac, mat("Saeure", (0.25, 0.3, 0.05), rough=0.0, metal=0.3, bump=0.08, scale=3, emit=((0.4, 0.5, 0.05), 0.15)))
        rr = random.Random(3); bub = mat("Blase", (0.85, 0.9, 0.6), rough=0.02, alpha=0.4); bub.surface_render_method = "BLENDED"
        for k in range(90):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=rr.uniform(0.004, 0.025), location=(rr.choice((-1, 1)) * rr.uniform(0.12, 0.6), rr.uniform(-0.4, 0.5), -0.45 + rr.uniform(-0.01, 0.06)))
            bpy.ops.object.shade_smooth(); put(bpy.context.object, bub)
        mm = meat_mat()
        for k in range(14):
            put(blob(f"Brocken{k}", rr.uniform(0.02, 0.05), (rr.uniform(-0.25, 0.25), rr.uniform(-0.1, 0.3), -0.44), (1, 1, 0.6), 0.25, 4, 3), mm)
        put(blob("Finne", 0.04, (0.02, 0.05, -0.41), (1.15, 1, 0.9), 0.03, 2, 4), cyst_mat())
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.011, location=(0.02, 0.04, -0.405)); put(bpy.context.object, mat("Kopfanlage", (1, 1, 0.97), rough=0.3, sss=0.3))
        c = cam((0.12, -0.38, -0.27), (0.02, 0.05, -0.42), 40, 5.6)
        light("POINT", (0.1, -0.3, -0.15), 15, (1, 0.9, 0.8), 0.1); light("POINT", (-0.4, 0.5, 0.1), 30, (1, 0.5, 0.4), 0.3)
        go("magen")
        c.location = (0.05, -0.1, -0.36); c.rotation_euler = (Vector((0.02, 0.05, -0.41)) - c.location).to_track_quat("-Z", "Y").to_euler(); c.data.lens = 60
        c.data.dof.focus_distance = (Vector((0.02, 0.05, -0.41)) - c.location).length; go("magen2")
    elif shot == "pfanne":  # Fleisch brät, Thermometer zeigt 70 °C
        world((0.03, 0.03, 0.03), 0.5)
        bpy.ops.mesh.primitive_plane_add(size=4); put(bpy.context.object, mat("Herd", (0.02, 0.02, 0.022), rough=0.15))
        bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.15, depth=0.04, location=(0, 0, 0.02)); pan = bpy.context.object
        sol = pan.modifiers.new("s", "SOLIDIFY"); sol.thickness = 0.004; bpy.ops.object.shade_smooth(); put(pan, mat("Pfanne", (0.05, 0.05, 0.055), rough=0.3, metal=0.8, bump=0.05, scale=50))
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0.28, 0, 0.04)); hd = bpy.context.object; hd.scale = (0.26, 0.025, 0.012); put(hd, mat("Griff", (0.03, 0.03, 0.03), rough=0.5))
        crust = mat("Kruste", (0.09, 0.04, 0.02), rough=0.5, bump=0.8, scale=40)
        put(blob("Steak", 0.085, (0, 0, 0.03), (1.2, 1, 0.25), 0.08, 3), crust)
        bpy.ops.mesh.primitive_cylinder_add(radius=0.003, depth=0.12, location=(0.03, 0, 0.07), rotation=(0, math.radians(35), 0)); put(bpy.context.object, mat("Fuehler", (0.8, 0.8, 0.82), rough=0.15, metal=1))
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0.075, 0, 0.125), rotation=(0, math.radians(35), 0)); bo = bpy.context.object; bo.scale = (0.05, 0.02, 0.09)
        bv = bo.modifiers.new("b", "BEVEL"); bv.width = 0.008; bv.segments = 4; put(bo, mat("Gehaeuse", (0.85, 0.85, 0.83), rough=0.3))
        bpy.ops.object.text_add(location=(0.075, -0.0102, 0.13), rotation=(math.radians(90), math.radians(-35), 0)); tx = bpy.context.object
        tx.data.body = "70°C"; tx.data.size = 0.022; tx.data.align_x = "CENTER"; tx.data.align_y = "CENTER"; put(tx, mat("Display", (0.1, 1, 0.3), emit=((0.2, 1, 0.4), 4)))
        rr = random.Random(5); stm = mat("Dampf", (1, 1, 1), rough=0.5, alpha=0.025); stm.surface_render_method = "BLENDED"
        for k in range(14):
            put(blob(f"D{k}", rr.uniform(0.02, 0.05), (rr.uniform(-0.08, 0.08), rr.uniform(-0.05, 0.05), 0.07 + rr.uniform(0, 0.2)), (1, 1, 1.4), 0.3, 2, 3), stm)
        cam((-0.05, -0.36, 0.24), (0.03, 0, 0.06), 45, 2.8)
        light("AREA", (-0.4, -0.3, 0.5), 30, (1, 0.8, 0.6), 0.6, look=(0, 0, 0))
        light("AREA", (0.4, 0.4, 0.3), 10, (0.6, 0.7, 1), 0.5, look=(0, 0, 0))
        go("pfanne")
    elif shot == "wiese":  # Makro: Grashalme im Morgenlicht, winzige Bandwurm-Eier auf den Halmen
        world((0.5, 0.65, 0.85), 0.8)
        bpy.ops.mesh.primitive_plane_add(size=6); put(bpy.context.object, mat("Erde", (0.12, 0.09, 0.05), rough=0.9, bump=0.5, scale=8))
        rr = random.Random(7); gm = mat("Gras", (0.08, 0.32, 0.03), rough=0.35, sss=0.3, bump=0.1, scale=40)
        egg = mat("Ei", (0.5, 0.38, 0.22), rough=0.4, sss=0.3); blades = []
        for k in range(420):
            x, y = (0.0, 0.0) if k == 0 else (rr.uniform(-0.6, 0.6), rr.uniform(-0.15, 2.0)); hgt = 0.5 if k == 0 else rr.uniform(0.25, 0.6); bend = 0.12 if k == 0 else rr.uniform(-0.25, 0.25); ph = rr.uniform(0, 6.28)
            pts = [Vector((x + bend * (t ** 2) * math.cos(ph), y + bend * (t ** 2) * math.sin(ph), hgt * t)) for t in [i / 20 for i in range(21)]]
            o = tube(f"H{k}", pts, lambda v: 0.006 * (1 - v * 0.95), 8, flat=0.25); put(o, gm); blades.append(pts)
        for k in range(70):
            pts = blades[0 if k < 40 else rr.randrange(1, 40)]; p = pts[rr.randrange(8, 19)]
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=rr.uniform(0.0025, 0.0035), location=p + Vector((rr.uniform(-0.003, 0.003), -0.003, rr.uniform(-0.01, 0.01))))
            put(bpy.context.object, egg)
        c = cam((0.0, -0.32, 0.36), (-0.03, 0.0, 0.34), 70, 8.0)
        light("SUN", (0, 0, 5), 4, (1, 0.9, 0.75), look=(0.5, 2, 0)); light("AREA", (0.3, -0.6, 0.6), 15, (1, 1, 1), 1, look=(0, 0, 0.3))
        go("wiese")
    elif shot == "mass":  # über 20 m: Wurm ausgelegt in einem langen weißen Labor-Flur, Mensch als Maßstab
        world((0.75, 0.8, 0.85), 0.6)
        bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 10, 0)); fl = bpy.context.object; fl.scale = (6, 30, 1); put(fl, mat("Boden", (0.82, 0.84, 0.86), rough=0.2, bump=0.03, scale=3))
        pts = [Vector((0.3 * math.sin(k * 0.3), -1 + k * 0.1, 0.006)) for k in range(221)]
        put(tube("Wurm", pts, lambda v: 0.01 + 0.03 * min(1, v * 6), 12, flat=0.25), mat("Wurm", (0.93, 0.84, 0.66), rough=0.35, sss=0.5))
        b, arm = human(gender=1.0, age=0.45, skin="young_caucasian_male", hair="short02", eyes="brown", brow="eyebrow001", clothes=("male_casualsuit03", "shoes01"))
        arm.location = (0.0, 21.6, 0); arm.rotation_euler = (0, 0, math.radians(180)); bpy.context.view_layer.update()
        bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="POSE")
        for sd, sx in (("R", 1), ("L", -1)):  # Arme locker nach unten (IK zur Hüfte)
            e = bpy.data.objects.new("z" + sd, None); bpy.context.scene.collection.objects.link(e)
            e.location = arm.matrix_world @ Vector((-0.22 * sx, 0.0, 0.85)); c_ = arm.pose.bones["lowerarm02." + sd].constraints.new("IK"); c_.target = e; c_.chain_count = 4
        bpy.ops.object.mode_set(mode="OBJECT")
        cam((0.35, -1.6, 0.35), (0.0, 12, 0.6), 30, 11)
        light("AREA", (0, 8, 3), 900, (1, 1, 1), 6, look=(0, 8, 0)); light("AREA", (0, 18, 3), 700, (1, 1, 1), 6, look=(0, 18, 0)); light("SUN", (0, 0, 5), 2, (1, 0.97, 0.9), look=(0.3, 0.5, 0))
        go("mass")
